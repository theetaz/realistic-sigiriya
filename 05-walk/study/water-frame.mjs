import {
  DepthTexture,Mesh,PlaneGeometry,Scene,ShaderMaterial,SRGBColorSpace,WebGLRenderTarget
} from 'three';

// Cache static colour AND depth when the eye stops. Draw the near foliage,
// blades, lily pads, spray and water over it, preserving occlusion by walls,
// handrails, people-sized doorways and the upper edges of the steps.
export function waterFrame(renderer,scene,court,compact,summit,grass,lakes) {
  const garden=[court.children.find(obj=>obj.userData.surface==='water'),court.children.find(obj=>obj.isPoints)];
  const breeze=[court.children.find(obj=>obj.userData.surface==='pads'),grass];
  for(const item of garden)item.layers.enable(1);
  summit.layers.enable(2);lakes.layers.enable(4);
  scene.traverse(obj=>{if(obj.isLight){obj.layers.enable(1);obj.layers.enable(2);obj.layers.enable(3);obj.layers.enable(4)}});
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
        gl_FragColor=texture2D(colour,coord);
        #include <colorspace_fragment>
      }`
  }));
  quad.frustumCulled=false;copy.add(quad);
  let fixed=null,dirty=true;
  function invalidate(release=false){
    dirty=true;
    if(release&&fixed){
      fixed.dispose();fixed=null;
      uniforms.colour.value=uniforms.depth.value=null;
    }
  }
  function cache(camera,basin,shore){
    const moving=[...breeze,...(basin===2?[summit]:basin===1?garden:[])].filter(o=>o.visible);
    if(shore&&lakes.visible)moving.push(lakes);
    const {width,height}=renderer.domElement;
    if(fixed&&(width!==fixed.width||height!==fixed.height))invalidate(true);
    if(!fixed){
      fixed=new WebGLRenderTarget(width,height,{
        depthTexture:new DepthTexture(width,height),colorSpace:SRGBColorSpace,
        samples:Math.min(compact?2:4,renderer.capabilities.maxSamples)
      });
      fixed.texture.name='Still landscape';
      uniforms.colour.value=fixed.texture;
      uniforms.depth.value=fixed.depthTexture;
    }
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
  return {draw,invalidate};
}
