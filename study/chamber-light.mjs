import {DataTexture,Vector3,Vector4,RGBAFormat,LinearFilter} from 'three';
import {cubeSize,cubesAcross,flameHeight,depthScale} from './lamp-projection.mjs';
import {overlook} from './interiors.mjs';

const size=256;
function contactMap(room){
  // Oriented to the masonry grid and sampled only at the supporting
  // surface. Draw soft footprints beneath individual feet and cushions.
  const data=new Uint8Array(size*size*4).fill(255);
  const sx=.5*size/room.half,sz=.5*size/room.depth;
  const {min,max,round,exp}=Math;
  for(const [x,z,width,depth,blur,dark,band]of room.shadows){
    const u=size/2+(x-room.x)*sx,v=size/2+(z-room.z)*sz;
    const w=width*.5,h=depth*.5;
    const l=max(0,round(u-(w+2*blur)*sx)),r=min(size,round(u+(w+2*blur)*sx));
    const t=max(0,round(v-(h+2*blur)*sz)),b=min(size,round(v+(h+2*blur)*sz));
    for(let i=l;i<r;i++)for(let j=t;j<b;j++){
      const dx=max(0,Math.abs(i+.5-u)/sx-w*.82);
      const dz=max(0,Math.abs(j+.5-v)/sz-h*.82);
      const k=exp(-2.87*(dx*dx+dz*dz)/(blur*blur));
      const pixel=(j*size+i)*4+band;
      data[pixel]=round(data[pixel]*(1-dark*k));
    }
  }
  return data;
}

const chamber=/* glsl */`
  uniform sampler2D underFoot,grainDetail,flameDepth;
  float wickVisibility(vec3 D,float id){
    vec3 a=abs(D);
    vec3 p=a.x>=max(a.y,a.z)?D.xyz:(a.y>=a.z?D.yzx:D.zxy);
    float axis=a.x>=max(a.y,a.z)?0.:(a.y>=a.z?1.:2.);
    float d=max(.0001,abs(p.x));
    vec2 cell=vec2(2.*mod(id,${cubesAcross}.)+step(0.,p.x),3.*floor(id/${cubesAcross}.)+axis);
    vec2 uv=clamp(.5+.5*p.yz/d,vec2(.014),vec2(.986));
    vec2 texel=1./vec2(textureSize(flameDepth,0));
    vec2 center=(cell+uv)*${cubeSize}.*texel;
    float receiver=${depthScale}*sqrt(max(0.,d*.991-.017));
    vec2 dx=vec2(1.34,.463)*texel,dy=vec2(-.463,1.34)*texel;
    vec4 depths=vec4(texture2D(flameDepth,center+dx).r,texture2D(flameDepth,center-dx).r,
      texture2D(flameDepth,center+dy).r,texture2D(flameDepth,center-dy).r);
    vec4 lit=smoothstep(vec4(receiver-.0046),vec4(receiver+.001),depths);
    float middle=smoothstep(receiver-.0046,receiver+.001,texture2D(flameDepth,center).r);
    return min(1.,.181+dot(lit,vec4(.155))+.199*middle);
  }
  uniform vec3 roomOrigin,roomSize;
  uniform vec4 flames[4];
  uniform float roomWeight,screenWidth,roomIsOpen;
  // Diffuse and glossy lobes use the same local light direction. Broad
  // openings create a wide highlight, tiny flames a much sharper one.
  vec3 localLight(vec3 ray,vec3 N,vec3 V,vec3 base,vec3 gloss,float power,float width){
    float d2=max(.0001,dot(ray,ray));
    vec3 L=ray*inversesqrt(d2);
    float facing=dot(N,L);
    float diffuse=max(0.,(facing+width)/(1.+width));
    float ndh=max(.0,dot(N,normalize(L+V)));
    float shine=pow(ndh,power);
    return (base*(width*.226+diffuse)+gloss*shine*max(.0,facing*.53+.47));
  }
  vec3 roomLight(vec3 p,vec3 N,vec3 V,vec3 rgb,float metal,float rough,vec3 grain){
    float strength=mix(.73,1.3,1.-rough);
    vec3 gloss=mix(vec3(.085),rgb*1.18,metal)*strength;
    vec3 direct=vec3(0.);
    vec3 q=p-roomOrigin;
    // Reflected daylight from the two banks of screened windows and the
    // pair of doors. Warm floor bounce varies with surface orientation.
    float eyeH=clamp(q.y,.94,min(2.36,roomSize.y-.73));
    float bay=screenWidth;
    float offset=.5*bay-mod(q.z+roomSize.z,bay);
    float power=mix(6.,78.,(1.-rough)*(1.-rough));
    for(int i=0;i<2;++i){
      float s=i==0?-1.:1.;
      vec3 side=vec3(roomSize.x*s-q.x,eyeH+.23-q.y,offset*.589);
      vec3 end=vec3(-q.x,1.85-q.y,roomSize.z*s-q.z);
      float sideLight=.065+.341/(1.+.456*dot(side,side));
      float endLight=.017+.48/(1.+.456*dot(end,end));
      vec3 glow=localLight(side,N,V,rgb,gloss,power,.44)*sideLight;
      glow+=localLight(end,N,V,rgb,gloss,power,.31)*endLight;
      direct+=glow*mix(vec3(1.,.809,.624),vec3(.748,.884,1.),.3+.7*lightHeight);
    }
    direct*=mix(.654,.159,blueHour)*(1.-roomIsOpen);
    direct+=rgb*vec3(.061,.032,.014)*(1.-N.y)*(.76-.42*blueHour);
    // Sources are limited to four and change only when the camera moves
    // to another room. No point shadow maps or per-frame CPU ray casts.
    for(int i=0;i<4;i++){
      if(flames[i].w>0.){
        vec3 L=flames[i].xyz-p;
        float d2=dot(L,L);
        vec3 spec=gloss*mix(6.23,.57,rough);
        float exponent=mix(15.,101.,1.-rough);
        vec3 light=localLight(L,N,V,rgb,spec,exponent,.201);
        float visibility=wickVisibility(-L,flames[i].w-1.);
        float spill=visibility*(1.119+.741*blueHour)/(.351+d2);
        light+=rgb*(.052+.035*blueHour);
        direct+=light*spill*vec3(1.,.459,.137);
      }
    }
    float fresnel=pow(1.-max(0.,dot(V,N)),3.);
    vec3 R=reflect(-V,N);
    float horizon=smoothstep(-.11,.16,R.y);
    float band=mix(.14,.41,horizon)+.38*exp(-abs(R.y-.234)*9.);
    float sky=pow(abs(R.x),7.)*exp(-abs(R.y-.148)*3.);
    float high=pow(abs(R.z),8.)*exp(-abs(R.y-.08)*5.);
    vec3 sheen=mix(vec3(.964,.87,.72),vec3(.41,.669,1.),blueHour);
    direct+=sheen*(band+sky*1.27+high*1.1)*gloss*(.77+.32*fresnel)*(1.-rough*.96);
    return direct*(1.+grain.b*.293);
  }
`;

// One set of world-space parameters covers the active room. Other rooms
// keep baked occlusion, directional sun and sky. Blend away the local pass
// across the colonnade, before selection can switch to a different room.
export function chamberLighting(scene,house,maps){
  const map=new DataTexture(new Uint8Array(size*size*4).fill(255),size,size,RGBAFormat);
  map.minFilter=map.magFilter=LinearFilter;map.needsUpdate=true;
  const flames=Array.from({length:4},()=>new Vector4(0,0,0,0));
  const u={flameDepth:{value:maps.flameDepth},underFoot:{value:map},grainDetail:{value:maps.detail},
    roomOrigin:{value:new Vector3()},roomSize:{value:new Vector3(1,1,1)},
    roomWeight:{value:0},screenWidth:{value:1},flames:{value:flames},roomIsOpen:{value:0}};
  const visited=new Set();
  scene.traverse(obj=>{
    const mat=obj.material;
    if(!mat||visited.has(mat)||!mat.isMeshStandardMaterial)return;
    const item=obj.userData.interior;
    if(!item&&!obj.geometry.chambers&&!obj.name.startsWith('07 ·'))return;
    visited.add(mat);
    const previous=mat.onBeforeCompile,key=mat.customProgramCacheKey();
    mat.customProgramCacheKey=()=>key+'-shelter-'+(item?'contents':'walls');
    mat.onBeforeCompile=function(s,r){
      previous.call(this,s,r);
      Object.assign(s.uniforms,u);
      s.fragmentShader=s.fragmentShader
        .replace('void main() {',chamber+'\nvoid main() {')
        .replace('#include <aomap_fragment>',`#include <aomap_fragment>
        {
          vec3 point=cameraPosition-vViewPosition*mat3(viewMatrix);
          vec3 q=point-roomOrigin;
          vec3 clearance=vec3(roomSize.x-abs(q.x),min(q.y,roomSize.y-q.y),roomSize.z-abs(q.z));
          float edge=min(clearance.x,clearance.z);
          float amt=roomWeight*smoothstep(-1.51,-.08,edge)*smoothstep(-.37,-.04,clearance.y);
          if(amt>.001){
            vec3 N=normal*mat3(viewMatrix);
            vec3 V=normalize(cameraPosition-point);
            vec2 coords=point.xz+point.y*vec2(.781,-.943);
            vec3 grain=texture2D(grainDetail,coords*2.7).rgb-.506;
            grain+=.635*(texture2D(grainDetail,coords*9.161).rgb-.506);
            vec4 occlusion=texture2D(underFoot,.5+.5*q.xz/roomSize.xz);
            float contact=occlusion.r;
            float access=1.-.352*(1.-smoothstep(.0,.56,abs(edge)))*(1.-smoothstep(.12,1.98,q.y));
            access*=mix(contact,1.,smoothstep(.042,.323,q.y));
            access*=mix(occlusion.g,1.,smoothstep(.038,.104,abs(q.y-.504)));
            access*=mix(occlusion.b,1.,smoothstep(.04,.129,abs(q.y-.681)));
            access*=mix(occlusion.a,1.,smoothstep(.05,.116,abs(q.y-.914)));
            access*=1.-.33*(1.-smoothstep(.0,.47,roomSize.y-q.y))*(1.-roomIsOpen);
            float fine=1.+grain.b*${item?'.425':'.092'};
            vec3 base=diffuseColor.rgb*fine;
            totalEmissiveRadiance+=amt*access*roomLight(point,N,V,base,metalnessFactor,roughnessFactor,grain);
            reflectedLight.indirectDiffuse*=mix(1.,access*fine,amt);
            reflectedLight.directDiffuse*=mix(1.,fine*(.76+.24*access),amt);
          }
        }`);
    };
  });
  let active;
  return function update(p){
    let best,distance=14,second=Infinity;
    if(house.group.visible)for(const r of house.rooms){
      if(!r.unit.visible)continue;
      const d=Math.hypot(Math.max(0,Math.abs(p.x-r.x)-r.half),
        Math.max(0,Math.abs(p.z-r.z)-r.depth),Math.max(0,r.base-p.y,p.y-r.top));
      if(d<distance){second=distance;distance=d;best=r}
      else if(d<second)second=d;
    }
    const a=Math.max(0,Math.min(1,(14-distance)/9.3));
    // The depth atlas tracks the nearest room. Fade its contribution to
    // zero at a tie so neither room pops on when crossing a courtyard.
    const blend=Math.min(1,(second-distance)/3.7);
    u.roomWeight.value=a*a*(3-2*a)*blend*blend*(3-2*blend);
    if(!best||best===active)return;
    active=best;
    const {x,z,base,top,half,depth,lamps}=best;
    u.roomOrigin.value.set(x,base,z);
    u.roomSize.value.set(half,top-base,depth);
    u.roomIsOpen.value=base===overlook.base?1:0;
    u.screenWidth.value=depth*2/Math.max(1,Math.floor(depth*.72));
    for(const [i,v]of flames.entries()){
      const light=lamps[i];
      if(light)v.set(light[0],light[1]+flameHeight,light[2],best.lampStart+i+1);
      else v.set(0,0,0,0);
    }
    map.image.data=best.footprint??=contactMap(best);
    map.needsUpdate=true;
  };
}
