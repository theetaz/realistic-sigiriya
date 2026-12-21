import {movingImage} from './resolve.mjs';
import {
  DepthTexture,Mesh,PlaneGeometry,Scene,ShaderMaterial,SRGBColorSpace,WebGLRenderTarget
} from 'three';

// Cache static colour AND depth when the eye stops. Draw the near foliage,
// blades, lily pads, spray and water over it, preserving occlusion by walls,
// handrails, people-sized doorways and the upper edges of the steps.
export function waterFrame(renderer,scene,court,compact,summit,grass,lakes,activity) {
  const garden=[court.children.find(obj=>obj.userData.surface==='water'),court.children.find(obj=>obj.isPoints)];
  const breeze=[court.children.find(obj=>obj.userData.surface==='pads'),grass,activity];
  for(const item of garden)item.layers.enable(1);
  summit.layers.enable(2);lakes.layers.enable(4);
  const lamps=[],burning=[];
  scene.traverse(obj=>{
    if(obj.isLight)for(const layer of [1,2,3,4,5])obj.layers.enable(layer);
    if(obj.wicks)lamps.push(obj);
  });
  // Leave distant wicks in the still image. For a nearby fixture draw
  // both its solid core and its additive glow over the same cached depth.
  function firelight(p){
    burning.length=0;
    for(const group of lamps){
      let visible=true;
      for(let o=group;o;o=o.parent)if(!o.visible){visible=false;break}
      const flicker=visible&&group.wicks.some(([x,y,z])=>
        (p.x-x)**2+(p.y-y)**2+(p.z-z)**2<21*21);
      for(const part of group.children){
        if(flicker)part.layers.enable(3);
        else part.layers.disable(3);
      }
      if(flicker)burning.push(group);
    }
  }
  const copy=new Scene(),uniforms={colour:{value:null},depth:{value:null}};
  const quad=new Mesh(new PlaneGeometry(2,2),new ShaderMaterial({
    uniforms,
    vertexShader:`
      varying vec2 coord;
      void main(){
        coord=uv;
        gl_Position=vec4(position.xy,0.,1.);
      }`,
    fragmentShader:`
      varying vec2 coord;
      uniform sampler2D colour,depth;
      void main(){
        gl_FragDepth=texture2D(depth,coord).x;
        // The opaque sky already fills the background. Multisample
        // foliage alpha encodes coverage, not transparency to the page.
        gl_FragColor=vec4(texture2D(colour,coord).rgb,1.);
        #include <colorspace_fragment>
      }`
  }));
  quad.frustumCulled=false;copy.add(quad);
  const track=movingImage(renderer);
  let fixed=null,dirty=true;
  function invalidate(release=false,keepTarget=false){
    dirty=true;
    if(release)track.reset(true);
    if(release&&!keepTarget&&fixed){
      fixed.dispose();fixed=null;
      uniforms.colour.value=uniforms.depth.value=null;
    }
  }
  function allocate(){
    const {width,height}=renderer.domElement;
    if(fixed&&(width!==fixed.width||height!==fixed.height))invalidate(true);
    if(!fixed){
      fixed=new WebGLRenderTarget(width,height,{
        depthTexture:new DepthTexture(width,height),colorSpace:SRGBColorSpace,
        samples:Math.min(2,renderer.capabilities.maxSamples)
      });
      fixed.texture.name='Still landscape';
      uniforms.colour.value=fixed.texture;
      uniforms.depth.value=fixed.depthTexture;
    }
  }
  function frame(camera,moving,onFoot){
    dirty=true;
    if(!moving)track.reset();
    if(!onFoot){
      renderer.render(scene,camera);
      return;
    }
    // A stopped walk and a moving walk must use the same coverage, depth
    // and colour resolve. Switching to canvas MSAA on key-up makes tree
    // silhouettes and shallow banks jump even with an identical camera.
    allocate();
    fixed.texture.name='Walking';
    renderer.setRenderTarget(fixed);
    try{renderer.render(scene,camera)}finally{renderer.setRenderTarget(null)}
    if(moving)track.show(fixed,camera);
    else renderer.render(copy,camera);
  }
  function cache(camera,basin,shore){
    const moving=[...breeze,...burning,...(basin===2?[summit]:basin===1?garden:[])].filter(o=>o.visible);
    if(shore&&lakes.visible)moving.push(lakes);
    allocate();
    fixed.texture.name='Still landscape';
    const previous=renderer.getRenderTarget();
    for(const obj of moving)obj.visible=false;
    try{
      renderer.setRenderTarget(fixed);
      renderer.render(scene,camera);
      dirty=false;
    }finally{
      renderer.setRenderTarget(previous);
      for(const obj of moving)obj.visible=true;
    }
  }
  function draw(camera,basin,shore=false){
    if(dirty)cache(camera,basin,shore);
    renderer.render(copy,camera);
    const mask=camera.layers.mask,clear=renderer.autoClear;
    try{
      renderer.autoClear=false;
      camera.layers.set(3);
      if(basin)camera.layers.enable(basin);
      if(shore)camera.layers.enable(4);
      renderer.render(scene,camera);
    }finally{
      renderer.autoClear=clear;
      camera.layers.mask=mask;
    }
  }
  return {frame,draw,invalidate,firelight,nearFire:()=>burning.length>0};
}
