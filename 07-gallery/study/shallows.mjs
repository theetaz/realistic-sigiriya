import {DataTexture,RedFormat,LinearFilter} from 'three';
import {relief} from './relief.mjs';
import {summitBath} from './platforms.mjs';
import {island,poolY} from './garden.mjs';
import {southBath,octagon} from './boulders.mjs';

// Each rectangle gets its own metre-to-texel transform. Store actual tread
// depths in one R8 texture. Open water is the last code, dry masonry zero.
// Reuse this static bathymetry from any viewpoint, including a wading eye.
const fields=[
  [island,0,112,112,0,0,1536,1536],
  [octagon.x,octagon.z,36,36,1536,0,512,512],
  [southBath.x,southBath.z,36,36,1536,512,512,512],
  [-380,0,232,44,0,1536,2048,512],
  [summitBath.x,summitBath.z,34,26,1536,1024,512,512]
];
const depthRange=1.53;
export function bathBeds(site,court,compact){
  const scale=compact?.5:1,size=2048*scale;
  const bytes=new Uint8Array(size*size).fill(255);
  const shore=court.children.filter(m=>['road','masonry'].includes(m.userData.surface));
  for(const [i,[cx,cz,w,d,u,v,cols,rows]]of fields.entries()){
    const width=cols*scale,height=rows*scale;
    const high=i===fields.length-1,water=high?summitBath.level:poolY;
    const grid=relief({x:cx-w/2,z:cz-d/2,w,d},width,height);
    for(const obj of high?[site.children[6],site.children[11]]:shore)grid.paint(obj.geometry,1);
    for(let j=0;j<height;j++)for(let k=0;k<width;k++){
      const delta=water-grid.level[k+j*width];
      bytes[(v*scale+j)*size+u*scale+k]=Math.round(255*Math.min(1,Math.max(0,delta/depthRange)));
    }
  }
  const t=new DataTexture(bytes,size,size,RedFormat);
  t.name='Pool floors and stone treads';
  t.minFilter=t.magFilter=LinearFilter;t.needsUpdate=true;
  return t;
}

function patch([x,z,w,d,u,v,a,b]){
  const pair=(p,q)=>'vec2('+p.toFixed(8)+','+q.toFixed(8)+')';
  return `{
    vec2 loc=p-${pair(x,z)};
    if(all(lessThan(abs(loc),${pair(w*.5-1.42,d*.5-1.42)}))){
      uv=${pair((u+a*.5)/2048,(v+b*.5)/2048)}+loc*${pair(a/(2048*w),b/(2048*d))};
      units=${pair(a/(2048*w),b/(2048*d))};
    }
  }`;
}
export const refraction=mode=>mode===2?'':`
  uniform sampler2D bathDepth,bedrockMap;
  float floorDepth(vec2 uv){return ${depthRange}*textureLod(bathDepth,uv,0.).x;}
  vec3 underwater(vec3 base,vec2 p,vec3 ray,float light,float range){
    vec2 uv=vec2(0.),units=vec2(0.);
    ${(mode===1?fields.slice(0,-1):fields.slice(-1)).map(patch).join('\n')}
    if(range>50.||units.x==0.)return base;
    // Travel below the rippled plane following Snell's law. Walk a short
    // distance along the transmitted ray and refine the first solid hit.
    vec2 drift=ray.xz/max(.38,-ray.y),delta=drift*units;
    float low=0.,high=${depthRange};
    float below=floorDepth(uv);
    if(below>1.514&&floorDepth(uv+delta*.54)>1.514&&floorDepth(uv+delta*1.12)>1.514)return base;
    for(int k=1;k<=7;k++){
      float stepDepth=float(k)*.212;
      below=floorDepth(uv+delta*stepDepth);
      if(below<=stepDepth){high=stepDepth;break;}
      low=stepDepth;
    }
    for(int k=0;k<4;k++){
      float mid=(low+high)*.5;
      if(floorDepth(uv+delta*mid)<=mid)high=mid;else low=mid;
    }
    float travel=.5*(low+high);
    if(travel>=1.472)return base;
    vec2 hit=p+drift*travel;
    vec2 spot=uv+delta*travel;
    vec2 du=units*vec2(.068,0.),dv=units*vec2(0.,.068);
    vec2 reliefSlope=vec2(floorDepth(spot+du)-floorDepth(spot-du),
                          floorDepth(spot+dv)-floorDepth(spot-dv));
    float face=smoothstep(.058,.148,length(reliefSlope));
    float ledge=clamp(dot(reliefSlope,sunVector.xz)*3.2,-.37,.32);
    float path=travel/max(.38,-ray.y);
    // Sunlight refracts toward the pool floor. Superpose two moving
    // gradients to form fine, broken caustics along the submerged nosings.
    vec2 lightUV=(hit+sunVector.xz*travel*.62)/3.03;
    vec3 ca=texture2D(wind,lightUV+vec2(time*.061,.0)).xyz-.502;
    vec3 cb=texture2D(wind,lightUV.yx*.63-vec2(.026,.033)*time).xyz-.502;
    float web=1.-smoothstep(.007,.048,abs(ca.z+cb.b*.76+ca.x*cb.x));
    float sunPool=(.45+.7*light)*(1.+(.415*web+.62*ca.z+.41*cb.y)*light);
    vec3 stone=texture2D(bedrockMap,hit.yx/2.9).rgb;
    float scale=dot(stone,vec3(.275,.63,.095));
    stone=mix(stone,vec3(.48,.362,.225)*(.5+scale),.35)*vec3(.756,.783,.648);
    stone*=sunPool*(1.-.41*face+ledge)*(.82+.26*ca.y+.19*cb.z);
    vec3 transmittance=exp(-vec3(2.55,1.30,1.02)*path);
    vec3 floorLight=stone*transmittance+base*(1.-transmittance);
    float weight=(1.-smoothstep(20.,50.,range))*(1.-smoothstep(1.13,1.49,travel));
    return mix(base,floorLight,weight);
  }`;
