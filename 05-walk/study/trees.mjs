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
      const u1=.006+.009*i/(n-1);
      put(c,normal,u1,.008,.182*tone,.113*tone,.075*tone);
      put(d,normal,u1,.002,.246*tone,.174*tone,.12*tone);
      const l=from+2*i,h=from+2*((i+1)%n);
      indices.push(l,h,l+1,h,h+1,l+1);
    }
  }
  // A tree has a rising interior and several distinct lobes along the limbs.
  // Patch normals follow the twig cluster as well as the entire tree. This
  // keeps backlit leaves translucent without lighting each card like a wall.
  const crownHeight=shrub?.45:wide?.653:tall?.766:.616;
  const theta=rand()*6.28;
  const centre=axis(theta,.044,crownHeight);
  const hue=rand()*.16+.91;
  function spray(base,a,tilt,span,width,k,cell,lobe,segments=1) {
    const length=axis(a,cos(tilt),sin(tilt));
    const across=axis(a+PI/2,1,0).applyAxisAngle(length,scatter()*(outer?.28:.74));
    const bend=axis(a,sin(tilt),.82*cos(tilt));
    const start=points.length/3,flip=rand()<.5;
    const left=cell%2*.5,top=(cell>>1)*.25;
    const bow=span*(.136+rand()*.173);
    const skew=.094*scatter();
    const local=outer?.08:shrub?.43:.47;
    if(!outer){
      // Each fan overlaps its twig even when a low limb points downward.
      const arm=base.clone().addScaledVector(length,span*.331).sub(lobe);
      if(arm.length()>.407*span)base.addScaledVector(arm,.407*span/arm.length()-1);
    }
    for(let i=0;i<=segments;i++)for(let j=0;j<=1;j++){
      const u=i/segments-.5,t=j+skew*u;
      const p=base.clone().addScaledVector(length,(t-.091)*span*1.026)
        .addScaledVector(across,width*u)
        .addScaledVector(bend,bow*(.55-3*u*u)*(.62+.38*t));
      const n=p.clone().sub(centre).multiplyScalar((1-local)*3);
      n.addScaledVector(p.clone().sub(lobe),local*2.7/span);
      n.y+=.247+.142*scatter();
      n.addScaledVector(across,.36*u).normalize();
      const depth=min(1.,max(.0,p.y/(shrub?.76:1.04)));
      const v=k*(.46+.47*depth)*(.59+j*.45+.17*scatter());
      put(p,n,left+.014+.472*(flip?.5-u:.5+u),top+.243-.236*j,
        v*hue*.821,v*.883,v*.965);
      if(i<segments&&j===0){
        const l=start+2*i;
        indices.push(l,l+1,l+2,l+1,l+3,l+2);
      }
    }
  }

  const root=V(0,-.077,0);
  const waist=axis(theta,.012+.028*rand(),level*.39*bush);
  const fork=axis(theta+scatter()*.59,.034+.043*rand(),level*bush);
  const stout=(.0116+.007*rand())*breadth;
  if(outer||shrub){
    limb(root,fork.clone().multiplyScalar(1.24),stout*1.45,stout*.732,3);
  }else{
    limb(root,waist,stout*1.46,stout,cheap?4:7);
    limb(waist,fork,stout*1.09,stout*.74,cheap?4:7);
    if(!cheap){
      for(let i=0;i<5;i++){
        const a=theta+golden*i;
        const toe=axis(a,.037+.023*rand(),-.037);
        const heel=waist.clone().multiplyScalar(.38+.043*cos(a));
        heel.add(axis(a,stout*.691,0));
        limb(toe,heel,.013,.008,4,.71);
      }
    }
  }
  if(outer){
    // Larger leaf clusters and a horizontal crown near the top keep the
    // forest closed in oblique and overhead views without adding full trees.
    const count=lightweight?5:7;
    for(let j=0;j<count;j++){
      const a=theta+golden*j,top=j>=count-2;
      const base=top?
        axis(a,-.207*breadth,crownHeight-.107+.045*scatter()):
        fork.clone().add(axis(a,.033,-.079+.092*scatter()));
      const cell=4+(j+id)%4;
      spray(base,a,top?.321+.134*scatter():1.345+.179*scatter(),
        top?.732*breadth:1.18-level,(top?.738:.94)*breadth,.834+scatter()*.23,cell,
        centre,lightweight&&top?1:2);
    }
    if(!lightweight)for(let i=0;i<2;++i){
      limb(fork,axis(theta+golden*i,.221,crownHeight),.011,.004,3,.84);
    }
  }else{
    // Five to seven primary branches divide into smaller elevated clusters.
    // The highest lobe sits over the trunk. Other tips spread off-axis,
    // with an uneven skirt below the fork on the denser varieties.
    const count=shrub?5:cheap?8:5+id%3;
    const spread=[1,.94,1.16,.93,.87,1.11,1.13,.91,1.08][id];
    for(let j=0;j<count;j++){
      const a=theta+j*golden+scatter()*.45;
      const top=j===count-1;
      const y=top?(shrub?.528:wide?.727:.819):crownHeight+.163*scatter()-(tall?.066:.044);
      const r=top?.026:spread*(.171+.126*rand());
      const branch=axis(a,r,y).addScaledVector(fork,.077);
      const start=fork.clone().lerp(waist,.51*rand());
      if(!cheap){
        const turn=axis(a+.46*scatter(),r*.52,level+(y-level)*(.36+.2*rand()));
        turn.addScaledVector(fork,.06);
        limb(start,turn,stout*(top?1.12:.76),.011,5);
        limb(turn,branch,.011,.006,4);
      }else limb(start,branch,stout*.54,.003,3);
      const branches=cheap?1:top?3:(j%2?2:3);
      for(let l=0;l<branches;l++){
        const phi=a+2.18*l+scatter()*.59;
        const tip=branch.clone();
        if(!cheap){
          tip.add(axis(phi,(top?.055:.085)+.054*rand(),.095*scatter()+(l===0?-.036:.025)));
          limb(branch,tip,.006,.003,3);
        }
        const fans=shrub?5:cheap?6:9;
        const scale=(shrub?.508:cheap?.419:.291)*(.78+.46*rand())*(top?.97:1);
        const warm=.85+rand()*.29+(top?.05:0);
        const choice=Math.floor(rand()*4);
        for(let i=0;i<fans;++i){
          const bearing=phi+i*golden+scatter()*.31;
          const tilt=i===0?1.42:i===1?-.27+scatter()*.63:
            .866+.768*scatter()+(wide?-.131:tall?.13:0);
          const base=tip.clone().add(axis(bearing,scale*rand()*.169,
            scale*(.26*scatter()-(i===1?.013:.269))));
          const width=scale*(1.042+.54*rand())*spread,span=scale*(.78+.24*rand());
          const shade=warm*(.786+.463*rand())*(tilt<.11?.87:1);
          spray(base,bearing,tilt,span,width,shade,(i%3?choice:(i+j)%4),tip,cheap?1:2);
        }
      }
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
    side:DoubleSide,roughness:0.96,metalness:0,alphaTest:.427});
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
            reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(1.08,.97,.45)
              *min(1.15,directionalLights[0].color.g*.28)*(.131+glow*.42)*thin;
          }
        #endif`);
  };
  mat.customProgramCacheKey=()=> 'branch-light-2';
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
    mesh.treeId=id;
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

// The distant belt uses small clusters. When you reach it on foot, a second
// representation supplies individual limbs and leaves at each original root.
// Create it after collision indexing. A trunk has exactly one physical body.
export function nearbyTrees(scene,compact){
  const distant=[],shapes=[];
  scene.traverse(obj=>{
    if(obj.isInstancedMesh&&obj.treeId>=9)distant.push(obj);
  });
  for(const low of distant){
    const type=low.treeId-9;
    const high=new InstancedMesh(shapes[type]??=treeShape(type,compact),low.material,low.count);
    high.name='Nearby '+low.name;
    high.instanceMatrix.copy(low.instanceMatrix);
    high.instanceColor=low.instanceColor.clone();
    high.receiveShadow=high.castShadow=true;
    high.computeBoundingSphere();
    high.nearForm=true;low.nearForm=false;
    low.parent.add(high);
  }
}
