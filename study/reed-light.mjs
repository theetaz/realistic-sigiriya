import {
  Mesh,MeshStandardMaterial,DoubleSide,PlaneGeometry,ShaderMaterial,
  Vector4,Matrix4,Sphere,Frustum,WebGLRenderTarget,SRGBColorSpace,LinearMipmapLinearFilter
} from 'three';
import {receiveGardenShadows} from './garden-light.mjs';
import {feedingSites,newWader,advanceBird} from './waders.mjs';
import {egretShape} from './egret.mjs';

const {max,min,sin,cos,hypot}=Math;
const reflections=5;
const contactGeometry=new PlaneGeometry(.899,.281).rotateX(-Math.PI/2);
const contact=new ShaderMaterial({
  transparent:true,depthWrite:false,
  vertexShader:`
    varying vec2 coord;
    void main(){
      coord=uv-.5;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
  fragmentShader:`
    varying vec2 coord;
    void main(){
      vec2 u=coord*vec2(4.2,3.8);
      float body=exp(-dot(u,u)*1.6);
      float feet=exp(-91.*coord.y*coord.y-67.*coord.x*coord.x);
      gl_FragColor=vec4(.023,.01,.004,.23*body+.39*feet);
      #include <colorspace_fragment>
    }`
});

// The background reflection is cached during a short stride and at rest.
// Project the live birds separately so a moving wing never leaves a white
// silhouette behind. They share the original camera's oblique water clip.
export function waders(renderer,world,scene,activity,compact,time,onHit,onFlap){
  const plumage=new MeshStandardMaterial({roughness:.773,vertexColors:true,side:DoubleSide});
  receiveGardenShadows(plumage);
  const birds=feedingSites(world).map((sites,id)=>{
    const state=newWader(sites,id),{shape,pose}=egretShape();
    const bird=new Mesh(shape,plumage),shadow=new Mesh(contactGeometry,contact);
    bird.name='Little egret '+(id+1);bird.receiveShadow=true;
    bird.layers.enable(3);bird.layers.enable(reflections);
    shadow.name='Egret contact';shadow.layers.enable(3);
    shadow.visible=bird.visible=false;
    activity.add(bird,shadow);
    return {state,pose,bird,shadow,lastPose:-30};
  });
  const matrix=new Matrix4(),frustum=new Frustum(),sphere=new Sphere();
  const live=new WebGLRenderTarget(compact?352:576,compact?256:408,{
    colorSpace:SRGBColorSpace,generateMipmaps:true,minFilter:LinearMipmapLinearFilter
  });
  live.texture.name='Pool reflection';
  const nearby=[],locations=[new Vector4(),new Vector4()];
  const uniforms={flightImage:{value:null},wader:{value:locations},flock:{value:0}};
  let previous=0,flyingNow=false;
  function startle(x,z){
    for(const {state:w} of birds)if(w.leap===null&&hypot(w.x-x,w.z-z)<2.06)w.startled=true;
  }
  function update(camera,mode,mirror,walker,visible){
    const t=time.value,dt=min(.125,max(0,t-previous));
    previous=t;flyingNow=false;
    uniforms.flock.value=nearby.length=0;
    frustum.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
    for(const unit of birds){
      const {bird,pose,state:w,shadow}=unit;
      const d=camera.position.distanceTo(w);
      if(!visible||d>68){
        if(w.leap!==null||w.side)Object.assign(w,newWader(w.pair,w.id));
        bird.visible=shadow.visible=false;unit.lastPose=-30;continue;
      }
      const flying=w.leap!==null,previousBeat=w.pose.beat;
      advanceBird(w,dt,walker,onHit);
      if(flying&&d<14&&previousBeat>=.49&&w.pose.beat<.49&&w.pose.spread>.69)
        onFlap(w.x,w.z,w.pose.spread);
      sphere.center.set(w.x,w.y+.283,w.z);sphere.radius=flying?.724:.472;
      const inFrame=frustum.intersectsSphere(sphere);
      // A reflection is possible just below the lower edge of the view.
      sphere.center.y=w.level*2-w.y-.28;
      const reflect=d<31&&mode===(w.level<0?2:1)&&frustum.intersectsSphere(sphere);
      if(!inFrame&&!reflect){
        bird.visible=shadow.visible=false;unit.lastPose=-30;continue;
      }
      if((flying||w.pose.dip>0)&&d<23)flyingNow=true;
      bird.visible=true;
      bird.position.set(w.x,w.y,w.z);
      bird.rotation.y=-w.yaw;
      const dry=w.y>w.level+.012;
      shadow.visible=dry&&!flying&&d<26;
      shadow.position.set(w.x,w.y+.006,w.z);
      const interval=flying||w.pose.dip>0||d<5?.014:d>23?.19:d>10?.089:.039;
      if(t<unit.lastPose||t-unit.lastPose>=interval){
        const bill=pose(w.pose);
        if(!flying){
          if(!w.seen&&w.pose.dip>.5&&w.y+bill.y<=w.level+.002){
            w.seen=true;
            const c=cos(w.yaw),s=sin(w.yaw);
            onHit(w.x+c*bill.x-s*bill.z,w.z+s*bill.x+c*bill.z,w.level,.392,.11*c,.11*s,.458);
          }
          if(w.pose.dip<.2)w.seen=false;
        }
        unit.lastPose=t;
      }
      if(reflect){unit.distance=d;nearby.push(unit)}
    }
    if(!nearby.length)return;
    nearby.sort((a,b)=>a.distance-b.distance);
    for(let i=0;i<min(2,nearby.length);i++){
      const {x,y,z}=nearby[i].state;
      locations[i].set(x,y+.284,z,min(1,(31-nearby[i].distance)*.189));
      uniforms.flock.value++;
    }
    const before=renderer.getRenderTarget(),mask=mirror.layers.mask;
    try{
      mirror.layers.set(reflections);renderer.setRenderTarget(live);
      renderer.render(scene,mirror);uniforms.flightImage.value=live.texture;
    }finally{
      mirror.layers.mask=mask;
      renderer.setRenderTarget(before);
    }
  }
  return {update,uniforms,startle,get flying(){return flyingNow}};
}

export const waderUniforms=`
  uniform sampler2D flightImage;
  uniform vec4 wader[2];
  uniform int flock;
`;

// Use a separate ray distance for the moving reflection. The far bank
// may be tens of metres behind the bird, especially on the reservoir.
export const waderLight=`
  if(flock>0 && mirrorReady==float(POOL_KIND) && d<33.){
    vec4 closest=wader[0];
    if(flock>1 && distance(p,wader[1].xz)<distance(p,closest.xz))closest=wader[1];
    vec3 toBird=closest.xyz-poolWorld;
    float birdRange=max(.02,dot(toBird,ref));
    vec3 separation=toBird-ref*birdRange;
    float halo=dot(separation,separation);
    if(halo<.792){
      vec4 birdRay=mirrorMatrix*vec4(poolWorld+ref*birdRange,1.);
      vec2 q=.5+.5*birdRay.xy/max(.01,birdRay.w);
      float mip=clamp(.238+length(slope)*14.+d*.018,.14,2.);
      vec4 bird=textureLod(flightImage,clamp(q,.0,1.),mip);
      float border=min(min(q.x,q.y),min(1.-q.x,1.-q.y));
      float a=closest.w*(1.-smoothstep(.425,.792,halo))*smoothstep(.0,.017,border);
      a*=1.-smoothstep(.16,.42,birdRange-backdrop);
      reflected=reflected*(1.-a*bird.a)+a*bird.rgb;
    }
    vec2 under=toBird.xz-toBird.y*sunVector.xz/max(sunVector.y,.23);
    float h=max(0.,toBird.y-.3);
    pond*=1.-.422*closest.w*exp(-dot(under,under)/(.029+.11*h)-2.4*h);
  }
`;
