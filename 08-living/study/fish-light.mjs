import {
  WebGLRenderTarget,Scene,ShaderMaterial,Mesh,Frustum,Matrix4,Vector4,Sphere,DoubleSide
} from 'three';
import {barb} from './barb.mjs';
import {newShoals,startle,swim} from './shoals.mjs';

const vertexShader=`
  attribute vec4 centre,swimState,tint;
  attribute float kind;
  uniform vec3 lightDir;
  uniform float level;
  uniform vec4 crop;
  varying vec4 part;
  varying vec3 localN,eyeRay,traits;
  varying vec2 sunPatch;
  void main(){
    vec3 p=position;
    float wave=swimState.z+p.x*6.4;
    float bend=.62-smoothstep(-.525,.29,p.x)*.62;
    float wag=sin(wave)*tint.x;
    float curl=clamp(swimState.w*.027,-.13,.13);
    float slope=(6.4*tint.x*cos(wave)*bend+.9*curl-1.08*wag)*smoothstep(.0,.41,bend);
    vec3 n=normal;
    n.x-=slope*n.z;
    p.z+=wag*bend+curl*min(0.,p.x);
    mat2 yaw=mat2(swimState.x,swimState.y,-swimState.y,swimState.x);
    n.xz=yaw*n.xz;p.xz=yaw*p.xz;
    float roll=clamp(swimState.w*.026,-.25,.25)+.054*sin(wave);
    n.y+=normal.z*roll;
    vec3 point=centre.xyz+p*centre.w;
    float depth=level-point.y;
    if(kind>4.5){
      depth=tint.w;
      point.xz-=lightDir.xz*(depth-(level-centre.y))*.56;
    }
    vec3 delta=point-cameraPosition;
    // At a flat air-water boundary the ray bends towards the vertical.
    // Solve the apparent vertical depth while retaining true horizontal
    // parallax. The water material adds the local surface disturbance.
    float h=max(.01,cameraPosition.y-level);
    float apparent=.75*depth;
    for(int i=0;i<3;i++){
      float q=h+apparent;
      apparent=depth*inversesqrt(1.776+.776*dot(delta.xz,delta.xz)/(q*q));
    }
    delta.y=-h-apparent;
    gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*delta,1.);
    gl_Position.xy=gl_Position.xy*crop.xy+gl_Position.w*crop.zw;
    localN=n;
    eyeRay=-delta;
    traits=vec3(tint.y,tint.z,depth);
    sunPatch=point.xz+.6*lightDir.xz*depth;
    part=vec4(position,kind);
  }
`;
const fragmentShader=`
  varying vec4 part;
  varying vec3 localN,eyeRay,traits;
  varying vec2 sunPatch;
  uniform vec3 lightDir;
  uniform float time;
  uniform sampler2D waves;
  void main(){
    vec3 p=part.xyz;
    float id=part.w;
    vec3 n=normalize(localN),v=normalize(eyeRay);
    float coverage=traits.y;
    if(id>4.5){
      float a=1.-smoothstep(.05,1.,length(p.xz*vec2(1.55,4.76)));
      gl_FragColor=vec4(vec3(.006,.009,.005),1.)*(coverage*.46*a);
      return;
    }
    vec3 olive=mix(vec3(.105,.113,.054),vec3(.256,.283,.116),traits.x);
    vec3 silver=mix(vec3(.653,.586,.431),vec3(.821,.796,.713),traits.x);
    float fineness=1.-smoothstep(.009,.051,fwidth(p.x));
    float side=1.-smoothstep(-.013,.105,p.y);
    vec3 c=mix(olive,silver,side);
    float shine=.118;
    if(id<.5){
      vec2 uv=vec2(31.*p.x,34.*p.y);
      uv.x+=.5*mod(floor(uv.y),2.);
      float edge=length(fract(uv)-.5);
      float rim=smoothstep(.31,.52,edge);
      float gill=1.-smoothstep(.003,.018,abs(p.x-.264-1.9*p.y*p.y));
      float flash=sin(uv.x*3.1+floor(uv.y)*11.);
      c*=1.+fineness*(.19*flash-.17*rim)-.27*gill;
      c+=vec3(.064,.046,.006)*(1.-smoothstep(.005,.033,abs(p.y-.01)));
      float spot=length((p.xy-vec2(-.18,.012))*vec2(18.,30.));
      c=mix(vec3(.003,.007,.008),c,smoothstep(.68,1.08,spot));
      float crest=1.-smoothstep(.012,.036,abs(p.z));
      c*=1.-.25*crest*smoothstep(.031,.088,p.y);
      c+=vec3(.122,.144,.111)*smoothstep(.036,.09,p.y)*(1.-crest);
      shine=.49+.24*flash*fineness;
    }else if(id<1.5)c=vec3(.817,.593,.128);
    else if(id<2.5)c=vec3(.003,.008,.006);
    else if(id<3.5)c=vec3(.984,.916,.63);
    else {
      float rib=sin(530.*(p.y+abs(p.x)*.53));
      c=mix(vec3(.226,.211,.106),vec3(.41,.164,.063),smoothstep(.087,.132,abs(p.y)));
      c*=.93+rib*.155*fineness;
      coverage*=.64;
    }
    vec3 q=texture2D(waves,sunPatch*.57+time*vec2(.042,-.067)).xyz-.502;
    float caustic=.45*max(0.,1.-abs(q.x+.52*q.z)*24.);
    vec3 sheen=vec3(.92,.923,.698)*pow(max(0.,dot(n,normalize(v+lightDir))),16.)*shine;
    float light=.31+.22*n.y+.61*max(dot(n,lightDir),0.);
    c=c*(light+caustic)+sheen;
    vec3 beer=exp(-vec3(3.2,1.96,1.66)*traits.z);
    c=mix(vec3(.035,.075,.059),c,beer);
    gl_FragColor=vec4(c,1.)*coverage;
  }
`;

// One small school pass for all the fish in view. No new depth buffer
// or draws are needed at distant viewpoints. The fish layer never sees
// the mirrored camera, so a fish cannot reflect above the waterline.
export function poolFish(renderer,compact,time,lightDir,waves){
  const schools=newShoals(),active=[];
  const order=new Scene(),capacity=schools.reduce((n,s)=>n+s.fish.length,0);
  const target=new WebGLRenderTarget(compact?464:856,compact?400:604,{
    samples:compact?0:Math.min(2,renderer.capabilities.maxSamples)
  });
  const crop={value:new Vector4()},projected=new Vector4(),zoom=new Matrix4();
  target.texture.name='Transmitted light';
  const geometry=barb(capacity);
  const layer={value:-20},lens={value:new Matrix4()},image={value:null};
  const paint=new ShaderMaterial({vertexShader,fragmentShader,side:DoubleSide,
    uniforms:{time,lightDir,waves:{value:waves},level:layer,crop}});
  const school=new Mesh(geometry,paint);
  school.frustumCulled=false;
  order.add(school);
  const frustum=new Frustum(),sphere=new Sphere();
  let elapsed=0,previous=0,close=false;
  function scatter(x,z,power){
    for(const s of schools)startle(s,x,z,power);
  }
  function update(camera,enabled){
    layer.value=-20;close=false;
    const dt=time.value-previous;
    previous=time.value;
    active.length=0;
    if(!enabled||camera.position.y>10)return;
    for(const s of schools){
      const d=(s.x-camera.position.x)**2+(s.z-camera.position.z)**2;
      if(d<145&&camera.position.y>s.water+.02)active.push(s);
    }
    if(!active.length)return;
    elapsed+=Math.min(.125,Math.max(0,dt));
    while(elapsed>=1/60-1e-10){
      for(const s of active)swim(s,1/60);
      elapsed-=1/60;
    }
    lens.value.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
    frustum.setFromProjectionMatrix(lens.value);
    const {centre,swimState,tint}=geometry.attributes;
    let count=0,xmin=1,xmax=-1,ymin=1,ymax=-1;
    const focal=camera.projectionMatrix.elements;
    for(const s of active){
      sphere.center.set(s.x,s.water-.08,s.z);
      sphere.radius=Math.max(s.rx,s.rz)+.19;
      if(!frustum.intersectsSphere(sphere))continue;
      for(const f of s.fish){
        const dist=Math.hypot(camera.position.x-f.x,camera.position.y-s.water,camera.position.z-f.z);
        if(dist>=7.4)continue;
        sphere.center.set(f.x,s.water-.08,f.z);sphere.radius=.325;
        if(!frustum.intersectsSphere(sphere))continue;
        // Bound both the refracted image and the soft cast shadow.
        projected.set(f.x,s.water-.13,f.z,1).applyMatrix4(lens.value);
        const w=Math.max(.001,projected.w);
        const x=projected.x/w,y=projected.y/w,extent=.297/Math.max(.001,w-.297);
        const rx=extent*(focal[0]+Math.abs(x)),ry=extent*(focal[5]+Math.abs(y));
        xmin=Math.min(xmin,x-rx);xmax=Math.max(xmax,x+rx);
        ymin=Math.min(ymin,y-ry);ymax=Math.max(ymax,y+ry);
        layer.value=s.water;
        if(dist<2.893)close=true;
        const fade=Math.min(1,(7.4-dist)/3.2);
        centre.setXYZW(count,f.x,s.water-f.depth,f.z,f.length);
        swimState.setXYZW(count,Math.cos(f.yaw),Math.sin(f.yaw),f.phase,f.turn);
        tint.setXYZW(count,.105+.11*Math.min(1,f.speed),f.seed/6.28,fade,.33+f.base);
        count++;
      }
    }
    geometry.instanceCount=count;
    if(!count)return;
    for(const a of [centre,swimState,tint])a.needsUpdate=true;
    const {width,height}=renderer.domElement;
    // Centre a fixed-size tile on visible fish at up to native density.
    // Quantise translation to whole texels so a small turn doesn't cause
    // subpixel jitter. Never rebuild a target when the camera moves.
    xmin=Math.max(-1.04,xmin);xmax=Math.min(1.04,xmax);
    ymin=Math.max(-1.04,ymin);ymax=Math.min(1.04,ymax);
    const sx=Math.min(width/target.width,2/Math.max(.04,xmax-xmin));
    const sy=Math.min(height/target.height,2/Math.max(.04,ymax-ymin));
    const tx=-2*Math.round((xmin+xmax)*sx*target.width*.25)/target.width;
    const ty=-2*Math.round((ymin+ymax)*sy*target.height*.25)/target.height;
    crop.value.set(sx,sy,tx,ty);
    zoom.set(sx,0,0,tx,0,sy,0,ty,0,0,1,0,0,0,0,1);
    lens.value.premultiply(zoom);
    const prior=renderer.getRenderTarget();
    try{
      renderer.setRenderTarget(target);renderer.render(order,camera);
      image.value=target.texture;
    }finally{renderer.setRenderTarget(prior)}
  }
  return {scatter,update,get close(){return close},uniforms:{fishLevel:layer,fishLens:lens,fishImage:image}};
}

export const fishUniforms=`
  uniform float fishLevel;
  uniform sampler2D fishImage;
  uniform mat4 fishLens;
`;

// Back-trace the difference between the flat and rippling refractions.
// Keep the original bed where a fish is hidden by the edge of a dry step.
// The surface reflection, foam and glints are composited afterwards.
export const fishLight=`
  if(abs(poolWorld.y-fishLevel)<.003&&d<7.7&&theta>.036){
    vec3 a=refract(-v,normalW,.7504),b=refract(-v,vec3(0.,1.,0.),.7504);
    vec2 shift=(a.xz/max(.38,-a.y)-b.xz/max(.38,-b.y))*.115;
    vec4 clip=fishLens*vec4(poolWorld+vec3(shift.x,0.,shift.y),1.);
    vec2 q=.5+.5*clip.xy/max(.01,clip.w);
    vec4 fish=textureLod(fishImage,clamp(q,0.,1.),0.);
    if(all(greaterThan(q,vec2(0.)))&&all(lessThan(q,vec2(1.))))
      pond=pond*(1.-fish.a)+fish.rgb*(.25+.75*luma);
  }
`;
