import {Matrix4,Vector2,Vector3,Mesh,PlaneGeometry,Scene,ShaderMaterial,WebGLRenderTarget} from 'three';

// A surface's colour should follow the same stone or leaf across pixels.
// Reproject directly between the two clip spaces. Combining matrices on the
// CPU avoids subtracting two long positions on the ground in a shader.
export function movingImage(renderer){
  const A=new Scene(),B=new Scene();
  const vertexShader=`
    varying vec2 uv0;
    void main(){ uv0=uv; gl_Position=vec4(position.xy,0.,1.); }`;
  const u={
    project:{value:new Matrix4()},stepSize:{value:new Vector2()},
    strength:{value:0},inverseZ:{value:new Vector2()},
    image:{value:null},depth:{value:null},latest:{value:null}
  };
  const publish={value:null};
  const quad=new PlaneGeometry(2,2);
  function screen(dst,uniforms,fragmentShader){
    const plane=new Mesh(quad,new ShaderMaterial({uniforms,vertexShader,fragmentShader,depthTest:false,depthWrite:false}));
    plane.frustumCulled=false;dst.add(plane);
  }
  screen(A,u,`
    varying vec2 uv0;
    uniform mat4 project;
    uniform vec2 stepSize,inverseZ;
    uniform float strength;
    uniform sampler2D image,latest,depth;
    vec3 pixel(vec2 p){return sqrt(texture2D(image,p).rgb);}
    void main(){
      vec3 value=pixel(uv0);
      float z=texture2D(depth,uv0).r*2.-1.;
      vec4 clip=project*vec4(uv0*2.-1.,z,1.);
      float inv=max(1.e-6,dot(inverseZ,vec2(z,1.)));
      float level=(4.-log2(inv))/17.;
      vec2 p=clip.xy/max(.0001,clip.w)*.5+.5;
      if(strength>0. && clip.w>.002 && all(greaterThan(p,vec2(0.))) && all(lessThan(p,vec2(1.)))){
        vec4 old=texture2D(latest,p);
        float previous=level+log2(max(.001,clip.w))/17.;
        float validity=1.-smoothstep(.0021,.0081,abs(previous-old.a));
        // Constrain the old sample to colours still visible in a small cross.
        // Leave newly revealed surfaces, spray and fast glints to this frame.
        vec3 a=pixel(uv0+stepSize.xy*vec2(1.,0.)),b=pixel(uv0-stepSize.xy*vec2(1.,0.));
        vec3 c=pixel(uv0+stepSize.xy*vec2(0.,1.)),d=pixel(uv0-stepSize.xy*vec2(0.,1.));
        vec3 lower=min(value,min(min(a,b),min(c,d))),upper=max(value,max(max(a,b),max(c,d)));
        vec3 local=clamp(old.rgb,lower-.006,upper+.006);
        float difference=abs(dot(value-local,vec3(.25,.65,.1)));
        // On distant banks and crowns the view can move less than a
        // pixel per stride. Prefer their reprojected colour when the
        // depth still agrees. Ease out for a fast turn or close object.
        vec2 shift=(p-uv0)/stepSize;
        float farStill=(1.-smoothstep(.003,.0078,inv))*(1.-smoothstep(.0625,5.76,dot(shift,shift)));
        float weight=mix(strength,.782,farStill)*validity*
          (1.-mix(.84,.24,farStill)*smoothstep(.081,.315,difference));
        // Counter some of the bilinear fall-off without creating a halo.
        vec3 detail=value-(a+b+c+d)*.25;
        value=clamp(mix(value,local,weight)+.235*weight*detail,lower,upper);
      }
      gl_FragColor=vec4(value,level);
    }`);
  screen(B,{result:publish},`
    varying vec2 uv0;
    uniform sampler2D result;
    void main(){
      vec3 rgb=texture2D(result,uv0).rgb;
      gl_FragColor=vec4(rgb*rgb,1.);
      #include <colorspace_fragment>
    }`);

  const matrix=new Matrix4(),eye=new Vector3();
  let active=false,old,buffer;
  function reset(release=false){
    active=false;
    if(release&&old){
      buffer.dispose();old.dispose();
      buffer=old=null;
      publish.value=u.latest.value=u.image.value=u.depth.value=null;
    }
  }
  function show(source,camera){
    const {width,height}=source;
    if(!old||old.width!==width||old.height!==height){
      reset(true);
      old=new WebGLRenderTarget(width,height,{depthBuffer:false});
      buffer=old.clone();u.stepSize.value.set(1/width,1/height);
    }
    const inv=camera.projectionMatrixInverse;
    u.strength.value=active&&eye.distanceToSquared(camera.position)<1 ? .493 : 0;
    u.project.value.copy(matrix).multiply(camera.matrixWorld).multiply(inv);
    u.inverseZ.value.set(inv.elements[11],inv.elements[15]);
    u.image.value=source.texture;u.depth.value=source.depthTexture;
    u.latest.value=old.texture;publish.value=buffer.texture;
    renderer.setRenderTarget(buffer);
    try{renderer.render(A,camera)}finally{renderer.setRenderTarget(null)}
    renderer.render(B,camera);
    [buffer,old]=[old,buffer];
    matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
    eye.copy(camera.position);active=true;
  }
  return {show,reset};
}
