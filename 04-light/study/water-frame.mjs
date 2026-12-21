import {
  DepthTexture,Mesh,PlaneGeometry,Scene,ShaderMaterial,SRGBColorSpace,WebGLRenderTarget
} from 'three';

// A still camera needs two or three draws as time changes. Store colour AND
// depth so that petals, rims, steps and columns can hide the surface and spray.
// Recreate the buffer after resize, and release it on leaving the water.
export function waterFrame(renderer,scene,court,compact,summit) {
  const garden=[court.children.find(obj=>obj.userData.surface==='water'),court.children.find(obj=>obj.isPoints)];
  for(const item of garden)item.layers.enable(1);
  summit.layers.enable(2);
  scene.traverse(obj=>{if(obj.isLight){obj.layers.enable(1);obj.layers.enable(2)}});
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
  function cache(camera,high){
    const moving=high?[summit]:garden;
    const {width,height}=renderer.domElement;
    if(fixed&&(width!==fixed.width||height!==fixed.height))invalidate(true);
    if(!fixed){
      fixed=new WebGLRenderTarget(width,height,{
        depthTexture:new DepthTexture(width,height),colorSpace:SRGBColorSpace,
        samples:Math.min(compact?2:4,renderer.capabilities.maxSamples)
      });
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
  function draw(camera,high){
    if(dirty)cache(camera,high);
    renderer.render(copy,camera);
    const mask=camera.layers.mask,clear=renderer.autoClear;
    try{
      renderer.autoClear=false;
      camera.layers.set(high?2:1);
      renderer.render(scene,camera);
    }finally{
      renderer.autoClear=clear;
      camera.layers.mask=mask;
    }
  }
  return {draw,invalidate};
}
