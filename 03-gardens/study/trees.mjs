import {
  BufferGeometry,Float32BufferAttribute,Vector3,Matrix4,Color,DoubleSide,
  MeshStandardMaterial,InstancedMesh,Group
} from 'three';

export function sequence(state) {
  return ()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296};
}
const {sin,cos,min,max,PI}=Math;
const golden=2.39996323;
const V=(x,y,z)=>new Vector3(x,y,z);
const axis=(a,r,y)=>V(r*sin(a),y,r*cos(a));

// A prototype is built in units of tree height. Limbs taper and fork before
// reaching the crowns. The same leaflets can be seen end-on and from above.
export function treeShape(id,lightweight=false) {
  const rand=sequence(15937+21377*id),scatter=()=>rand()+rand()-1;
  const points=[],uv=[],normals=[],colour=[],indices=[];
  const put=(p,n,u,v,r,g,b)=>{
    points.push(p.x,p.y,p.z);normals.push(n.x,n.y,n.z);
    uv.push(u,v);colour.push(r,g,b);
  };
  const shrub=id>=6&&id<9, outer=id>=9, cheap=lightweight||shrub||outer;
  const tall=id===1||id===4||id===10;
  const wide=id===2||id===5||id===11||shrub;
  const breadth=wide?1.17:tall?0.86:1.04;
  const bush=shrub?0.7:1;
  const level=wide?0.29:tall?0.48:0.36;
  // A small opaque patch in the same texture is used for the wood.
  function limb(a,b,r,s,n=4,k=1){
    const from=points.length/3,dir=b.clone().sub(a).normalize();
    const u=V(0.35,0,1).cross(dir).normalize();
    const v=dir.clone().cross(u);
    for(let i=0;i<n;++i){
      const theta=2*PI*i/n;
      const normal=u.clone().multiplyScalar(cos(theta)).addScaledVector(v,sin(theta));
      const tone=k*(0.7+0.40*rand());
      const c=a.clone().addScaledVector(normal,r);
      const d=b.clone().addScaledVector(normal,s);
      put(c,normal,0.008,0.008,0.184*tone,0.125*tone,0.081*tone);
      put(d,normal,0.008,0.008,0.263*tone,0.193*tone,0.119*tone);
      const l=from+2*i,h=from+2*((i+1)%n);
      indices.push(l,h,l+1,h,h+1,l+1);
    }
  }
  // Light follows the volume of each crown, independent of which side of a
  // leaf is visible. A curved patch carries just one terminal spray of leaves.
  const centre=V(0,bush*(wide?0.70:0.73),0);
  function shoot(root,angle,tilt,span,width,k,cell,divisions) {
    const direction=axis(angle,cos(tilt),sin(tilt));
    const across=axis(angle+PI/2,1,scatter()*0.43);
    const base=points.length/3,d=divisions;
    const flip=rand()<0.5;
    const bow=0.19+0.1*rand();
    const side=axis(angle,0.21,0.18);
    const lo=cell%2*0.5,top=(cell>>1)*0.5;
    for(let j=0;j<=d;++j)for(let i=0;i<=d;++i) {
      const t=j/d,u=i/d-0.5;
      const pitch=(t-0.07)/0.86;
      const p=root.clone().addScaledVector(direction,pitch*span).addScaledVector(across,width*u);
      p.y+=span*(bow*(1-4*(t-0.5)**2)-0.47*(u*u)+0.13*scatter());
      const n=p.clone().sub(centre).multiplyScalar(3.2);
      n.y+=0.47+0.39*(t-0.45);
      n.add(side).addScaledVector(across,u*1.6).normalize();
      const f=0.37+0.56*t+0.29*scatter();
      const e=k*f*(0.59+0.49*min(1.05,max(0,p.y/bush)));
      const a=lo+0.023+0.454*(flip?0.5-u:0.5+u);
      const b=top+0.477-0.454*t;
      put(p,n,a,b,e*0.91,e*.945,e*1.034);
      if(i<d&&j<d){
        const l=base+j*(d+1)+i;
        indices.push(l,l+1,l+d+1,l+1,l+d+2,l+d+1);
      }
    }
  }
  const theta=rand()*6.28;
  const root=V(0,-0.13,0);
  const waist=axis(theta,0.014+0.012*rand(),level*0.42*bush);
  const fork=axis(theta+scatter(),0.05,level*bush);
  const stout=(0.017+0.009*rand())*breadth;
  if(outer&&lightweight){
    limb(root,fork,stout*1.72,stout*.73,3);
  }else{
    limb(root,waist,stout*1.62,stout,cheap?3:6);
    limb(waist,fork,stout*1.11,stout*0.77,cheap?3:6);
  }
  if(!cheap){
    for(let i=0;i<5;i++){
      const a=theta+golden*i;
      limb(axis(a,0.082,-0.035),waist,0.028,0.012,4,0.74);
    }
  }
  const limbs=outer?(lightweight?3:5):shrub?5:lightweight?7:12+id%3;
  for(let j=0;j<limbs;j++) {
    const a=theta+j*golden+0.52*scatter();
    const top=j===limbs-1;
    const r=(top?0.05:(0.16+0.149*rand()))*breadth;
    const y=(top?0.79:level+0.094+0.29*rand())*bush;
    const start=fork.clone().lerp(waist,rand()*0.64);
    const p=fork.clone().add(axis(a-0.4*scatter(),r*0.39,-fork.y+y*0.83));
    const extension=axis(a,r,y).addScaledVector(fork,0.035);
    const baseK=0.81+rand()*0.28+(top?0.18:0);
    if(!cheap){
      limb(start,p,stout*0.63,0.009,4);
      limb(p,extension,0.0105,0.0048,3);
      if(j%2===0)limb(p,p.clone().add(axis(a+1.4,0.086,0.10)),0.0058,0.002,3);
    }else if(!outer)limb(start,extension,stout*0.49,0.004,3);
    const fans=outer?(lightweight?2:3):shrub?3:lightweight?4:8;
    const scale=(outer?1.49:shrub?1.37:lightweight?1.24:0.87)*(top?0.85:1.04);
    for(let k=0;k<fans;k++){
      const phi=a+k*golden+scatter()*0.6;
      const tilt=(k===0?1.26:0.39+1.23*scatter())+(tall?0.18:0);
      const w=(0.30+rand()*0.168)*scale*breadth;
      const h=(0.216+rand()*0.161)*scale*(shrub?0.87:1);
      const cell=(k+j+id+(rand()>0.6?1:0))%4;
      const base=cheap?extension:extension.clone().add(axis(phi,.116*rand(),.122*scatter()));
      shoot(base,phi,tilt,h,w,baseK*(0.74+0.54*rand()),cell,cheap?1:2);
    }
  }
  const g=new BufferGeometry();
  for(const [key,data,size] of [['position',points,3],['normal',normals,3],['color',colour,3],['uv',uv,2]]){
    g.setAttribute(key,new Float32BufferAttribute(data,size));
  }
  g.setIndex(indices);g.computeBoundingSphere();
  return g;
}

export function leafyMaterial(texture) {
  const mat=new MeshStandardMaterial({map:texture||null,vertexColors:true,
    side:DoubleSide,roughness:0.96,metalness:0,alphaTest:0.38});
  mat.name='Leaves and branches';
  // Shallow back lighting, using the incident sun. The distribution of
  // normals belongs to the branch mass, so it remains stable while orbiting.
  mat.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader
      .replace('#include <normal_fragment_begin>',`#include <normal_fragment_begin>
        if (vMapUv.x>0.02||vMapUv.y>0.02) normal*=faceDirection;`)
      .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
        #if NUM_DIR_LIGHTS > 0
          if(vMapUv.x>0.02||vMapUv.y>0.02){
            float thin=max(0.,-dot(directionalLights[0].direction,normal));
            float glow=pow(max(0.,dot(-normalize(vViewPosition),directionalLights[0].direction)),3.);
            reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(1.06,1.04,0.56)*(0.18+glow*0.28)*thin;
          }
        #endif`);
  };
  mat.customProgramCacheKey=()=> 'branch-light-1';
  return mat;
}

// Sort by tree type once. Orientation and tint are independent at every root.
export function woodland(records,mat,compact=false) {
  const group=new Group(),m=new Matrix4(),tint=new Color();
  group.name='Woodland';
  const byType=new Map();
  for(const p of records){
    if(!byType.has(p.id))byType.set(p.id,[]);
    byType.get(p.id).push(p);
  }
  for(const [id,items] of byType){
    const mesh=new InstancedMesh(treeShape(id,compact),mat,items.length);
    mesh.name='Crown '+String(id+1).padStart(2,'0');
    mesh.castShadow=mesh.receiveShadow=true;
    items.forEach(({x,y,z,h,theta,wide,colour},i)=>{
      m.makeRotationY(theta);
      m.scale(V(h*wide,h,h*wide)).setPosition(x,y,z);
      mesh.setMatrixAt(i,m);
      mesh.setColorAt(i,tint.fromArray(colour));
    });
    mesh.computeBoundingSphere();
    group.add(mesh);
  }
  return group;
}
