import {BufferGeometry,Float32BufferAttribute,DoubleSide,Mesh,MeshStandardMaterial} from 'three';
import {sequence} from './trees.mjs';
import {octagon} from './boulders.mjs';
import {fountains,poolY} from './garden.mjs';

// The pads, petioles and petals are separate 3D surfaces. Fewer segments are
// needed in the distant parts of the garden. Geometry stays still between draws.
export function lilies(){
  const random=sequence(1425941);
  const pts=[],col=[],index=[],veins=[];
  const {sin,cos,hypot}=Math;
  const shade=(c,k)=>c.map(x=>Math.max(0,Math.min(1,x*k)));
  function vertex(x,y,z,c,u=0,v=0,kind=0){
    pts.push(x,y,z);col.push(...c);veins.push(u,v,kind);
    return pts.length/3-1;
  }
  function leaf(x,z,r,high,detail){
    const phi=random()*6.28,tilt=(random()*.33+.28)*high;
    const rise=high>0?.163+.32*random():.012+.009*random();
    const y=poolY+rise,lean=high*random()*0.06;
    const light=0.76+random()*0.42;
    const old=random()>0.86;
    const tone=shade(old?[.274,.183,.062]:[.073+random()*.063,.154+random()*.085,.027+random()*.032],light);
    const c=vertex(x,y,z,shade(tone,.58),0,0,1);
    const n=detail?(high?22:14):8;
    for(let i=0;i<=n;i++){
      const a=i*(high>0?6.28:5.82)/n,u=a+phi;
      const radius=r*(.92+random()*.11);
      const ox=cos(u)*radius,oz=sin(u)*radius;
      // Slightly corrugated margins and a cupped blade on raised leaves.
      const dy=tilt*radius*cos(a-1.6)+r*(.054+.151*high+.066*cos(3*u)+.071*random());
      const k=vertex(x+ox,y+dy,z+oz,shade(tone,.823+.174*(i%2)+.202*random()),cos(a),sin(a),1);
      if(high){
        vertex(x+ox*.58,y+dy*.43+r*.038*sin(2*a),z+oz*.58,shade(tone,.66+(i%2)*.31),cos(a)*.58,sin(a)*.58,1);
        if(i)index.push(c,k+1,k-1,k+1,k,k-2,k+1,k-2,k-1);
      }else if(i)index.push(c,k,k-1);
    }
    if(high>0)stem(x,z,x+lean,z+lean,y);
  }
  function stem(x,z,bx,bz,y){
    const shade=[0.060,0.119,0.027];
    const a=vertex(bx-0.007,poolY-0.04,bz,shade);
    vertex(bx+0.007,poolY-0.04,bz+0.008,shade);
    vertex(x+0.005,y,z+0.008,shade);vertex(x-0.005,y,z,shade);
    index.push(a,a+2,a+1,a,a+3,a+2);
  }
  function flower(x,z,detail){
    const y=poolY+.072+random()**1.55*(detail?.374:.22);
    const dx=random()*.1,dz=random()*.1;
    const scale=(detail?.084:.071)+random()*.054;
    const ivory=random()>0.26;
    stem(x,z,x+dx,z+dz,y);
    const base=vertex(x,y,z,[0.84,0.49,.051]);
    const n=detail?15:8;
    for(let i=0;i<n;++i){
      const theta=i*2.39996323;
      const r=scale*(0.4+0.72*(1-i/n)),h=scale*(0.46+0.65*i/n);
      const tint=ivory?[.98,.93,.789]:[1,.51+random()*.39,.53+random()*.3];
      const p=vertex(x+r*.68*cos(theta-.45),y+h*.42,z+r*.68*sin(theta-.45),shade(tint,0.9));
      vertex(x+r*.64*cos(theta+.46),y+h*.41,z+r*.64*sin(theta+.46),shade(tint,0.73));
      vertex(x+r*cos(theta),y+h,z+r*sin(theta),tint);
      if(detail){
        // Fold the petals along the midrib. The far flowers keep two faces.
        const u=cos(theta),v=sin(theta);
        vertex(x+r*.71*u,y+h*.32,z+r*.71*v,shade(tint,1.046));
        vertex(x+r*(u*.902-v*.179),y+h*.761,z+r*(v*.902+u*.179),shade(tint,.956));
        vertex(x+r*(u*.902+v*.179),y+h*.761,z+r*(v*.902-u*.179),shade(tint,.989));
        index.push(base,p+3,p,base,p+1,p+3,p,p+3,p+5,p+3,p+1,p+4,p+5,p+3,p+2,p+3,p+4,p+2);
      }else index.push(base,p+1,p,p,p+1,p+2);
    }
    const a=vertex(x,y+.76*scale,z,[1,.43,.01]);
    for(let i=0;i<=6;i++){
      const t=i*Math.PI/3;
      const b=vertex(x+.39*scale*cos(t),y+.54*scale,z+.39*scale*sin(t),[1,.61,.077]);
      if(i)index.push(a,b,b-1);
    }
  }
  // Flower heads at the water's edge can fill the lens. Model the
  // overlapping whorls, folded petals and seed head individually.
  const budRandom=sequence(9137);
  function openLotus(x,z){
    const y=poolY+.173+budRandom()*.488,r=.086+budRandom()*.066;
    const rose=budRandom()<.32,phase=budRandom()*6.28;
    stem(x,z,x+.071*budRandom(),z+.055*budRandom(),y);
    const cup=.637+.468*budRandom();
    for(let i=0;i<20;i++){
      const a=i*2.39996323+phase,f=i/20;
      const span=r*(1.213-.648*f)*(.895+.217*budRandom());
      const height=r*cup*(.298+.73*f)*(1.12-.211*budRandom());
      const w=r*(.363-.193*f);
      const petal=(t,side)=>{
        const lift=.118*side*side+.054*sin(t*3.14);
        const radial=(t+.08*sin(t*3.14))*span;
        const across=w*side*(.015+.98*sin(t*3.14159)**.681);
        const h=height*(t*.672+.33*t*t)+lift*r;
        const tint=rose?[1,.854-.491*t,.706-.176*t]:[.981,.779+.203*t,.59+.342*t];
        return vertex(x+radial*cos(a)-across*sin(a),y+h,z+radial*sin(a)+across*cos(a),
          shade(tint,.762+.148*t+.077*side),side,t,2);
      };
      for(let j=0;j<=4;j++){
        const s=j/4,l=petal(s,-1);
        petal(s,0);petal(s,1);
        if(j)index.push(l-3,l,l-2,l,l+1,l-2,l-2,l+1,l-1,l+1,l+2,l-1);
      }
    }
    const core=vertex(x,y+.448*r,z,[.982,.414,.033]);
    for(let i=0;i<=16;i++){
      const a=i*Math.PI/8,dx=r*.239*cos(a),dz=r*.239*sin(a);
      const k=vertex(x+dx,y+.395*r,z+dz,[1,.559,.031]);
      vertex(x+dx*1.35,y+.253*r,z+dz*1.35,[.921,.367,.022]);
      if(i)index.push(core,k,k-2,k-1,k-2,k,k,k+1,k-1);
    }
  }
  const occupied=new Map(),cell=(x,z)=>Math.floor(x)*2048+Math.floor(z);
  function patch(cx,cz,count,spread,detail=true,near=false){
    for(let i=0;i<count;i++){
      const a=random()*6.283,r=spread*random()**.65,x=cx+cos(a)*r,z=cz+sin(a)*r*.69;
      const size=(.083+random()**.91*(detail?.164:.153))*(near?1.26:1);
      const u=Math.abs(x+558),v=Math.abs(z);
      if(Math.abs(u-16)<2.54&&(Math.abs(v-7.5)<2.9||Math.abs(v-11.5)<1.02))continue;
      if(u<=2.4||u>=53.68||v<2.32||v>=53.2||u<15.26&&v<15.26)continue;
      if(u<9&&v<26||v>51.4)continue;
      if(fountains.some(([fx,fz])=>hypot(fx-x,fz-z)<2.06))continue;
      const k=cell(x,z);let blocked=false;
      for(let m=-1;m<=1;++m)for(let j=-1;j<=1;j++){
        for(const p of occupied.get(k+j*2048+m)??[]){
          if((p.x-x)**2+(p.z-z)**2<(.88*(size+p.r))**2)blocked=true;
        }
      }
      if(blocked)continue;
      if(!occupied.has(k))occupied.set(k,[]);
      occupied.get(k).push({x,z,r:size});
      const raised=detail&&random()<(near?.362:.137);
      leaf(x,z,size,raised?1:0,detail);
      if(near){
        if(!raised&&random()<.312)openLotus(x+size*.61,z+size*.43);
      }else if(random()<(detail?.239:.047))flower(x+size*.51,z+size*.37,detail);
    }
  }
  for(const s of [-1,1]){
    for(const [x,z,r] of [[-593.7,2.83,1.86],[-592.7,3.98,1.1],[-590.48,5,1.33],[-588.91,3.1,1.44],[-587.92,6.62,1.39],[-585,6.65,1.07],[-583.2,3.72,1.54],[-580.12,8.94,1.82],[-578,5.9,1.57],[-576.9,10.6,2.4]]){
      patch(x+(random()-.37)*1.24,z*s,Math.round(46*r),r);
    }
  }
  // Keep the immediate foreground alive but leave a clear reflection of
  // the rooflines and the spillways across each basin.
  for(const [x,z,r]of [
    [-600,-3.35,1.58],[-597.92,-3.26,1.57],[-596.77,-4.78,1.29],
    [-595.74,-2.79,1.48],[-595.89,-5.64,.961],[-598.04,3.44,1.67],
    [-596.45,3.931,1.36],[-595.801,2.822,.918],[-595.021,5.202,1.178],
    [-575.82,4.173,1.087],[-539.22,-3.711,1.729],[-536.176,4.076,1.448],
    [-520.68,-3.29,1.871],[-513.913,3.148,1.339]
  ])patch(x,z,73,r,true,true);
  for(const s of [-1,1]){
    for(let i=0;i<55;i++){
      const x=-607+random()*99,z=s*(random()<.58?4+random()*19:23+random()*30);
      patch(x,z,13+random()*38,1.05+random()*2.9,false);
    }
  }
  // Tapered grass and sedge blades bend along a short arch. Keep the
  // clumps at the water's edge or in the planted beds beside the causeway.
  function tuft(x,y,z,height,count){
    const warm=random();
    const tone=[.083+.093*warm,.167+.046*warm,.021+.032*warm];
    for(let i=0;i<count;i++){
      const a=i*2.39996323+random()*.8,dx=cos(a),dz=sin(a);
      const h=height*(.55+random()*.59),r=height*(.21+random()*.78);
      const w=.009+random()*.015,k=.73+random()*.38;
      const bx=x+dx*r*.17,bz=z+dz*r*.17;
      const o=vertex(bx+dz*w,y-.032,bz-dx*w,shade(tone,.32*k));
      vertex(bx-dz*w,y-.032,bz+dx*w,shade(tone,.38*k));
      vertex(bx+dx*r*.23+dz*w*.72,y+h*.69,bz+dz*r*.23-dx*w*.72,shade(tone,.81*k));
      vertex(bx+dx*r*.23-dz*w*.72,y+h*.69,bz+dz*r*.23+dx*w*.72,shade(tone,.94*k));
      vertex(bx+dx*r,y+h*(1.07-r*.54),bz+dz*r,shade(tone,1.58*k));
      index.push(o,o+2,o+1,o+2,o+3,o+1,o+2,o+4,o+3);
    }
  }
  for(const s of [-1,1]){
    for(const [x,z,r] of [[-586.84,2.24,1.1],[-575.11,2.23,.7],[-573.18,13.43,.57],[-573.22,3.54,.72]]){
      for(let j=0;j<14;j++){
        const d=(random()-.5)*r,outer=z>3;
        tuft(x+(outer?-.39*random():d),poolY,s*(z+(outer?d:random()*.3)),.19+random()*.32,7+Math.floor(random()*9));
      }
    }
    for(const side of [-1,1]){
      const x=-558+8.13*side,z=s*6.19;
      for(let j=0;j<75;j++){
        const a=random()*6.28;
        const shrink=.84+.15*random();
        const t=shrink/Math.max(Math.abs(cos(a)),Math.abs(sin(a)));
        tuft(x+2.09*t*cos(a),1.55,z+2.59*t*sin(a),.31+random()*.38,10+Math.floor(random()*8));
      }
    }
  }
  // Pads collect in a few sheltered corners, leaving the central bath
  // free. Sample the octagon in site coordinates so none grows on a step.
  for(const [a,b,size] of [[-9.6,-7.2,2.4],[-11.3,-4.7,1.54],[-5.7,-10.9,1.94],
    [1.71,-12.1,1.65],[-9.3,8.24,2.52],[2,11.38,1.6],[7.28,-9.6,1.53]]){
    const patch=[];
    for(let i=0;i<83;i++){
      const angle=random()*6.2831,t=size*random()**.68;
      const u=a+t*sin(angle),v=b+t*cos(angle),r=.067+random()*.156;
      const edge=Math.max(Math.abs(u),Math.abs(v),.70711*(Math.abs(u)+Math.abs(v)));
      if(edge>octagon.apothem-r-.32||patch.some(p=>hypot(p.u-u,p.v-v)<(p.r+r)*.869))continue;
      patch.push({u,v,r});
      const x=octagon.x+u,z=octagon.z+v;
      leaf(x,z,r,random()<.062?1:0,true);
      if(random()<.157)flower(x+.48*r,z-.37*r,true);
      if(edge>13.7)tuft(x,poolY,z,.233+random()*.23,9);
    }
  }
  for(const d of [-1,1]){
    for(let j=0;j<90;j++){
      const z=d*(13+j*.78+.62*random());
      tuft(-629.36+random()*.48,2.809,z,.22+.38*random(),6);
    }
    for(let i=0;i<62;i++)tuft(-632.38-random()*.12,poolY,d*(5+random()*32),.25+random()*.513,9);
  }
  const geometry=new BufferGeometry();
  geometry.setAttribute('position',new Float32BufferAttribute(pts,3));
  geometry.setAttribute('color',new Float32BufferAttribute(col,3));
  geometry.setAttribute('lily',new Float32BufferAttribute(veins,3));
  geometry.setIndex(index);geometry.computeVertexNormals();
  const mesh=new Mesh(geometry,new MeshStandardMaterial({
    roughness:0.54,vertexColors:true,side:DoubleSide
  }));
  mesh.material.onBeforeCompile=shader=>{
    shader.vertexShader=shader.vertexShader
      .replace('#include <common>','#include <common>\nattribute vec3 lily; varying vec3 bladeCoord;')
      .replace('#include <begin_vertex>','#include <begin_vertex>\nbladeCoord=lily;');
    shader.fragmentShader=shader.fragmentShader
      .replace('#include <common>','#include <common>\nvarying vec3 bladeCoord;')
      .replace('#include <color_fragment>',`#include <color_fragment>
        float bright=0.;
        if(bladeCoord.z>.5){
          vec2 uv=bladeCoord.xy;
          float closeUp=1.-smoothstep(3.,16.,length(vViewPosition));
          if(bladeCoord.z<1.5){
            float radius=length(uv),angle=atan(uv.y,uv.x+.0002);
            float ray=angle*8.+.236*sin(6.*radius+angle);
            float ribs=abs(sin(ray))*radius;
            float midrib=1.-smoothstep(.0,.029,ribs);
            float tiny=sin(99.*radius+5.73*ribs);
            float fray=smoothstep(.86,1.,radius)*(.55+.55*sin(angle*14.));
            bright=closeUp*(midrib*.4+tiny*.05+fray*.539);
            diffuseColor.rgb*=1.+bright;
            diffuseColor.rgb+=closeUp*vec3(.123,.101,.038)*(midrib+fray);
          }else{
            float stria=sin(34.5*uv.x+sin(uv.y*4.)*.83);
            diffuseColor.rgb*=1.+.096*stria*closeUp;
          }
        }`)
      .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor-.18*bright,.236,.74);');
  };
  mesh.material.customProgramCacheKey=()=> 'floating-leaves';
  mesh.name=mesh.material.name='Water lilies and bank grasses';
  mesh.userData={surface:'pads',layer:'remains'};
  mesh.castShadow=mesh.receiveShadow=true;
  return mesh;
}
