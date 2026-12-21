import {branches} from './branches.mjs';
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

// Closed leaf masses for the far belt. The nearer forms share a root and
// reach but use individual limbs and smaller leaflets.
export function treeShape(id,lightweight=false) {
  if(id<9||id>=12)return branches(id,lightweight?0:1,sequence);
  const rand=sequence(15937+21377*id),scatter=()=>rand()+rand()-1;
  const points=[],uv=[],normals=[],colour=[],indices=[];
  const put=(p,n,u,v,r,g,b)=>{
    points.push(p.x,p.y,p.z);normals.push(n.x,n.y,n.z);
    uv.push(u,v);colour.push(r,g,b);
  };
  const tall=id===10,wide=id===11;
  const breadth=wide?1.17:tall?.86:1.04;
  const level=wide?.29:tall?.48:.36;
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

  const crownHeight=wide?.653:tall?.766:.616;
  const theta=rand()*6.28;
  const centre=axis(theta,.044,crownHeight);
  const hue=rand()*.16+.91;
  function spray(base,a,tilt,span,width,k,cell,segments=1) {
    const length=axis(a,cos(tilt),sin(tilt));
    const across=axis(a+PI/2,1,0).applyAxisAngle(length,scatter()*.28);
    const bend=axis(a,sin(tilt),.82*cos(tilt));
    const start=points.length/3,flip=rand()<.5;
    const left=cell%2*.5,top=(cell>>1)*.25;
    const bow=span*(.136+rand()*.173);
    const skew=.094*scatter();

    const local=.08;
    for(let i=0;i<=segments;i++)for(let j=0;j<=1;j++){
      const u=i/segments-.5,t=j+skew*u;
      const p=base.clone().addScaledVector(length,(t-.091)*span*1.026)
        .addScaledVector(across,width*u)
        .addScaledVector(bend,bow*(.55-3*u*u)*(.62+.38*t));
      const n=p.clone().sub(centre).multiplyScalar((1-local)*3);
      n.addScaledVector(p.clone().sub(centre),local*2.7/span);
      n.y+=.247+.142*scatter();
      n.addScaledVector(across,.36*u).normalize();
      const depth=min(1.,max(.0,p.y/1.04));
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
  const waist=axis(theta,.012+.028*rand(),level*.39);
  const fork=axis(theta+scatter()*.59,.034+.043*rand(),level);
  const stout=(.0116+.007*rand())*breadth;

  limb(root,fork.clone().multiplyScalar(1.24),stout*1.45,stout*.732,3);
  {    // Larger leaf clusters and a horizontal crown near the top keep the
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
        lightweight&&top?1:2);
    }
    if(!lightweight)for(let i=0;i<2;++i){
      limb(fork,axis(theta+golden*i,.221,crownHeight),.011,.004,3,.84);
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
    side:DoubleSide,roughness:0.96,metalness:0,alphaTest:.427,alphaToCoverage:true});
  mat.name='Leaves and branches';
  // Shallow back lighting, using the incident sun. The distribution of
  // normals belongs to the branch mass, so it remains stable while orbiting.
  mat.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader
      .replace('#include <alphatest_fragment>',`
        // Resolve leaf edges across available samples. Keep bark opaque and
        // use the ordinary cutout in single-sample depth and reflection passes.
        float width=clamp(fwidth(diffuseColor.a)*1.24,.15,.8);
        // Wind-driven crowns return to the canvas in the idle pass.
        // Leave those near leaves on the same cutout in both passes.
        if(leafCoverage>.5 && dot(vViewPosition,vViewPosition)>8100.) {
          float range=smoothstep(90.,128.,length(vViewPosition));
          diffuseColor.a=mix(step(alphaTest,diffuseColor.a),
            smoothstep(alphaTest-.5*width,alphaTest+.5*width,diffuseColor.a),range);
          if(diffuseColor.a<.001)discard;
        }else{
          if(diffuseColor.a<alphaTest)discard;
          diffuseColor.a=1.;
        }`)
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

// Allocate the near batch after the collision index has captured the trunks.
// The visibility pass selects one representation at each original root.
export function nearbyTrees(scene,compact){
  const distant=[],shapes=new Map();
  scene.traverse(obj=>{
    if(obj.isInstancedMesh&&obj.treeId!==undefined)distant.push(obj);
  });
  const shape=(type,level)=>{
    const key=type*3+level;
    if(!shapes.has(key))shapes.set(key,branches(type,level,sequence));
    return shapes.get(key);
  };
  for(const low of distant){
    const far=low.treeId>=9&&low.treeId<12;
    const type=far?low.treeId-9:low.treeId;
    const shrub=type>=6&&type<=8;
    const radius=shrub?(compact?13:24):compact?39:73;
    const copy=(level,title)=>{
      const mesh=new InstancedMesh(shape(type,level),low.material,low.count);
      mesh.name=title+' '+low.name;
      mesh.instanceMatrix.copy(low.instanceMatrix);
      mesh.instanceColor=low.instanceColor.clone();
      mesh.receiveShadow=mesh.castShadow=true;
      mesh.computeBoundingSphere();
      low.parent.add(mesh);
      return mesh;
    };
    const middle=far?copy(compact?0:1,'Nearby'):low;
    if(far){low.startAt=123;middle.endAt=123}
    else if(!compact&&type<9){
      // At the garden entrance even a whole shrub on the rock is only a
      // handful of pixels tall. Retain its exact root, tint and branch axes.
      const background=copy(0,'Distant');
      background.startAt=middle.endAt=shrub?152:276;
      background.castShadow=low.castShadow;
    }
    middle.startAt=radius;
    const close=copy(2,'Fine');
    close.endAt=radius;
  }
}
