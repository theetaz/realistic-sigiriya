import {BufferGeometry,Float32BufferAttribute,DoubleSide,Mesh,MeshStandardMaterial} from 'three';
import {sequence} from './trees.mjs';
import {fountains,poolY} from './garden.mjs';

// The pads, petioles and petals are separate 3D surfaces. Fewer segments are
// needed in the distant parts of the garden. Geometry stays still between draws.
export function lilies(){
  const random=sequence(1425941);
  const pts=[],col=[],index=[];
  const {sin,cos,hypot}=Math;
  const shade=(c,k)=>c.map(x=>Math.max(0,Math.min(1,x*k)));
  function vertex(x,y,z,c){pts.push(x,y,z);col.push(...c);return pts.length/3-1}
  function leaf(x,z,r,high,detail){
    const phi=random()*6.28,tilt=(random()*.32+.26)*high;
    const rise=high>0?0.27+0.39*random():0.017+0.013*random();
    const y=poolY+rise,lean=high*random()*0.06;
    const light=0.76+random()*0.42;
    const old=random()>0.86;
    const tone=shade(old?[.274,.183,.062]:[.073+random()*.063,.154+random()*.085,.027+random()*.032],light);
    const c=vertex(x,y,z,shade(tone,.53));
    const n=detail?16:9;
    for(let i=0;i<=n;i++){
      const a=i*(high>0?6.28:5.82)/n,u=a+phi;
      const radius=r*(.92+random()*.11);
      const ox=cos(u)*radius,oz=sin(u)*radius;
      const dy=tilt*radius*cos(a-1.6)+r*(0.084+0.17*high+0.05*cos(3*u)+.085*random());
      const k=vertex(x+ox,y+dy,z+oz,shade(tone,0.87+0.13*(i%2)+.18*random()));
      if(i)index.push(c,k,k-1);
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
    const y=poolY+0.11+random()**1.3*(detail?0.53:0.31);
    const dx=random()*.1,dz=random()*.1;
    const scale=(detail?.097:.076)+random()*.072;
    const ivory=random()>0.26;
    stem(x,z,x+dx,z+dz,y);
    const base=vertex(x,y,z,[0.84,0.49,.051]);
    const n=detail?19:8;
    for(let i=0;i<n;++i){
      const theta=i*2.39996323;
      const r=scale*(0.4+0.72*(1-i/n)),h=scale*(0.46+0.65*i/n);
      const tint=ivory?[.98,.93,.789]:[1,.51+random()*.39,.53+random()*.3];
      const p=vertex(x+r*.68*cos(theta-.45),y+h*.42,z+r*.68*sin(theta-.45),shade(tint,0.9));
      vertex(x+r*.64*cos(theta+.46),y+h*.41,z+r*.64*sin(theta+.46),shade(tint,0.73));
      vertex(x+r*cos(theta),y+h,z+r*sin(theta),tint);
      index.push(base,p+1,p,p,p+1,p+2);
    }
    const a=vertex(x,y+.76*scale,z,[1,.43,.01]);
    for(let i=0;i<=6;i++){
      const t=i*Math.PI/3;
      const b=vertex(x+.39*scale*cos(t),y+.54*scale,z+.39*scale*sin(t),[1,.61,.077]);
      if(i)index.push(a,b,b-1);
    }
  }
  const occupied=new Map(),cell=(x,z)=>Math.floor(x)*2048+Math.floor(z);
  function patch(cx,cz,count,spread,detail=true){
    for(let i=0;i<count;i++){
      const a=random()*6.283,r=spread*random()**.65,x=cx+cos(a)*r,z=cz+sin(a)*r*.69;
      const size=.088+random()**.91*(detail?.209:.179);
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
      const raised=detail&&random()<0.166;
      leaf(x,z,size,raised?1:0,detail);
      if(random()<(detail?.239:.047))flower(x+size*.51,z+size*.37,detail);
    }
  }
  for(const s of [-1,1]){
    for(const [x,z,r] of [[-593.7,2.83,1.86],[-592.7,3.98,1.1],[-590.48,5,1.33],[-588.91,3.1,1.44],[-587.92,6.62,1.39],[-585,6.65,1.07],[-583.2,3.72,1.54],[-580.12,8.94,1.82],[-578,5.9,1.57],[-576.9,10.6,2.4]]){
      patch(x+(random()-.37)*1.24,z*s,Math.round(46*r),r);
    }
    }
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
  const geometry=new BufferGeometry();
  geometry.setAttribute('position',new Float32BufferAttribute(pts,3));
  geometry.setAttribute('color',new Float32BufferAttribute(col,3));
  geometry.setIndex(index);geometry.computeVertexNormals();
  const mesh=new Mesh(geometry,new MeshStandardMaterial({
    roughness:0.54,vertexColors:true,side:DoubleSide
  }));
  mesh.name=mesh.material.name='Water lilies and bank grasses';
  mesh.userData={surface:'pads',layer:'remains'};
  mesh.castShadow=mesh.receiveShadow=true;
  return mesh;
}
