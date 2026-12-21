import {
  BufferGeometry,Float32BufferAttribute,Vector3,Matrix4,InstancedMesh,Color,
  DoubleSide,Group,MeshStandardMaterial
} from 'three';
import {sequence} from './trees.mjs';
import {beds,platforms} from './platforms.mjs';
import {island} from './garden.mjs';
import {noise} from './landform.mjs';

const {cos,sin,abs,max,min,PI}=Math,turn=2.39996323;
const V=(x,y,z)=>new Vector3(x,y,z),ray=(a,r,y)=>V(r*cos(a),y,r*sin(a));
const names=['Pinnate ferns','Shade leaves','Flower spikes','White blooms','Sedges','New shoots','Lakeside reeds'];

// The leaf is folded about its midrib. Length, twist, arch and the curl of
// the two margins vary independently. Leaflets grow from the curved rachis.
export function herb(id,compact=false){
  const pos=[],nor=[],col=[],uv=[],tri=[];
  const rand=sequence(936126+4293*id),jitter=()=>rand()+rand()-1;
  const put=(p,n,tint,k,u,v)=>{
    pos.push(p.x,p.y,p.z);nor.push(n.x,n.y,n.z);
    col.push(k*tint[0],k*tint[1],k*tint[2]);uv.push(u,v);
  };
  const centre=V(0,-.045,0);
  const blade=[.116,.267,.049],emerald=[.068,.217,.092],young=[.205,.352,.044];
  const stem=[.174,.237,.048],old=[.353,.197,.052];
  const ivory=[.98,.852,.614],pollen=[1.,.52,.04],red=[.728,.065,.016];
  function ribbon(fn,side,up,tint,width,steps,k,fold,leaf=true){
    const first=pos.length/3,cols=fold?3:2;
    const curl=jitter()*.25,edge=rand()*.32+.26;
    for(let i=0;i<=steps;i++){
      const t=i/steps,p=fn(t);
      const envelope=leaf?.021+.975*sin(PI*t)**.68*(1.17-.43*t):1.-.531*t;
      const tilt=(.86-t)*curl;
      for(let j=0;j<cols;j++){
        const s=j*2/(cols-1)-1;
        const q=p.clone().addScaledVector(side,width*s*envelope)
          .addScaledVector(up,width*envelope*(tilt*s-fold*abs(s)*edge));
        const n=up.clone().addScaledVector(side,(s*fold*.525-tilt));
        n.y+=.32+.25*(1.-t);
        n.normalize();
        put(q,n,tint,k*(.626+.45*t)*(1.+s*.081)*(i===0&&!leaf?.51:1),
          leaf?s*.5+.5:0,leaf?t:-1);
        if(i>0&&j+1<cols){
          const a=first+(i-1)*cols+j,b=a+cols;
          tri.push(a,b,a+1,a+1,b,b+1);
        }
      }
    }
  }
  function leaf(p,a,l,h,w,c,k,incline=.38,steps=compact?4:6){
    const dir=ray(a,1,0),side=ray(a+PI/2,1,0);
    const swing=jitter()*.146;
    function fn(t){
      const offset=dir.clone().multiplyScalar(l*t).addScaledVector(side,t*t*l*swing);
      offset.y=h*t+l*incline*sin(PI*t);
      return offset.add(p);
    }
    ribbon(fn,side,ray(a,-h*.67,max(.08,l)),c,w,steps,k,1);
  }
  function stalk(p,q,a,w,k,count=3){
    const middle=p.clone().lerp(q,.51).add(ray(a,.032,0));
    const at=t=>p.clone().lerp(middle,t).lerp(middle.clone().lerp(q,t),t);
    ribbon(at,ray(a+1.57,1,0),ray(a,1,0),stem,w,count,k,0,false);
    if(!compact)ribbon(at,ray(a,1,0),ray(a+1.57,1,0),stem,w*.847,count,k,0,false);
    return at;
  }
  if(id===0){
    for(let j=0;j<(compact?5:7);j++){
      const a=j*turn+rand()*.236,s=.579+.443*rand(),spread=.63+.42*jitter();
      const p=ray(a,.032,-.041);
      const curve=t=>ray(a,spread*s*t*t**.22,s*t*(1.395-spread*t)).add(p);
      const k=.74+.48*rand();
      ribbon(curve,ray(a+PI*.5,1,0),V(0,1,0),stem,.008,6,k,0,false);
      const n=compact?8:12;
      for(let l=0;l<n;l++)for(const side of [-1,1]){
        const t=.121+.84*(l+(side>0?.31:0))/n;
        const length=s*(.038+.151*sin(t*PI)**.81)*(.921+.19*rand());
        const dir=a+side*(1.17-.472*t+rand()*.201);
        const u=curve(t),up=ray(a,-.52+1.01*t,.8);
        const end=ray(dir,length,(1.-t)*length*.499);
        const fn=t=>u.clone().addScaledVector(end,t).addScaledVector(up,length*sin(PI*t)*.143);
        ribbon(fn,ray(dir+PI/2,1,0),up,j%3===0?young:blade,s*(compact?.043:.029),
          2,k*(.82+.37*t),0);
      }
    }
  }else if(id===6){
    for(let j=0;j<11;j++){
      const a=j*turn+rand()*.24;
      const plant=ray(a,rand()*.131,-.027);
      const h=.51+rand()*.741;
      leaf(plant,a,.154+rand()*.321,h*.842,.012+.017*rand(),j%3===0?old:blade,
        .93+rand()*.221,.23,4);
      if(j%4===0){
        const top=ray(a,.197+rand()*.104,h);
        stalk(plant,top,a,.0054,.98,3);
        for(let l=0;l<3;l++)leaf(top,a+l*2.094,.042,.137,.0156,[.413,.211,.061],.97,.016,2);
      }
    }
  }else if(id===1||id===2||id===4){
    const count=id===1?10:id===2?9:17;
    for(let j=0;j<count;j++){
      const a=j*turn+rand()*.328;
      const h=.373+rand()*.552,inclination=.44+rand()*.55;
      const tall=j===0,offset=tall?.046:.147+.21*rand();
      const scale=.75+rand()*.5;
      if(id===4){
        leaf(centre,a,.148+rand()*.44,h*inclination,.022+.016*rand(),
          j%7===1?old:j%2?young:blade,scale*.891,.36,4);
        continue;
      }
      const root=ray(a,offset,h*(tall?.84:id===2?.37:.69));
      stalk(centre,root,a,.0096,scale);
      const l=.323+rand()*.291;
      leaf(root,a,l,tall?.27:(h-.664)*.79,id===1?.121+.087*rand():.073+.057*rand(),
        j%4===0?blade:emerald,(.58+root.y*.787)*scale,.223,compact?4:7);
    }
    if(id===2)for(let f=0;f<3;f++){
      const a=turn*f+.34,p=ray(a,.064+rand()*.188,.711+.261*rand());
      stalk(centre,p,a,.014,.93,4);
      for(let i=0;i<10;i++){
        const tip=p.clone();tip.y+=i*.019;
        leaf(tip,i*turn+a,.063-i*.004,.065+rand()*.035,.036,
          i<7?red:[.93,.27,.026],.836+i*.036,.116,3);
      }
    }
  }else{
    for(let s=0;s<(id===3?6:4);s++){
      const a=turn*s+.33*jitter(),tip=ray(a,.153+rand()*.23,.463+rand()*.482);
      const path=stalk(centre,tip,a,.011,.833);
      for(let j=0;j<7;j++){
        const t=.335+.092*j;
        leaf(path(t),a+turn*j,.196+rand()*.116,.11+jitter()*.125,.053+rand()*.032,
          id===5&&j>=5?[.416,.269,.064]:j>=5?young:blade,.623+.46*t,.146,3);
      }
      if(id===3)for(let p=0;p<2;p++){
        const q=tip.clone().add(ray(a+p*2,.021*p,p*.023));
        for(let l=0;l<5;l++)leaf(q,a+l*PI*.4,.057,.019+jitter()*.035,.021,ivory,1.,.27,3);
        leaf(q,a,.016,.034,.019,pollen,1.1,.11,2);
      }
    }
  }
  const geo=new BufferGeometry();
  for(const [key,data,size] of [['position',pos,3],['normal',nor,3],['color',col,3],['uv',uv,2]]){
    geo.setAttribute(key,new Float32BufferAttribute(data,size));
  }
  geo.setIndex(tri);geo.computeBoundingSphere();
  return geo;
}

// Populate the banks and the floor beneath a sample of the larger trees.
// A topmost-surface test excludes paths, displaced rock, steps and the pools.
// The seed sequence is identical in a standalone game and in the editor model.
export function gardenFloor(world,trees,bank=null){
  const rand=sequence(29247986),dapple=()=>rand()+rand()-1;
  const records=[];
  function seed(x,z,h,id,base=null){
    const y=world.floorAt(x,z,212,0),site=world.result;
    if(!Number.isFinite(y)||site.water>y-.021)return;
    const lawn=site.ground==='Garden lawns';
    if(base!==null){
      if(abs(y-base)>.004||site.ground!=='07 · Summit terraces')return;
    }else if(!lawn&&site.ground!=='plain'&&site.ground!=='02 · Hill')return;
    const sun=.83+rand()*.291+.233*noise(x/7,z/6),warm=.89+.36*dapple();
    const patch={x,y,z,h,id,theta:rand()*PI*2,wide:.78+.42*rand(),
      colour:[min(1,sun*warm),min(1,sun),min(1,sun*(.83+.139*rand()))]};
    // The exported model stops at the lawn and the hill. Discard only
    // roots that require the viewer's valley, after consuming their seed.
    if(bank&&site.ground==='plain'&&(abs(x-bank.x)>bank.w/2||abs(z-bank.z)>bank.d/2))return;
    records.push(patch);
  }
  for(const p of trees){
    if(p.bed!==undefined||p.h<3.7||p.y>119||abs(p.z)>180||p.x>87)continue;
    const garden=p.x< -198&&p.x> -647,thicket=!garden||p.id>11;
    const runs=p.x< -647?6:3;
    for(let i=0;i<runs;i++){
      const a=rand()*6.283,r=.37+rand()**1.5*(garden?2.45:4.15);
      const x=p.x+r*cos(a),z=p.z+r*sin(a);
      const species=rand(),type=species<.33?0:species<.56?1:species<.62?3:species<.81?4:5;
      const scale=(garden?.856:1.329)*(.393+rand()*.668)*(type===5?1.52:1);
      const count=3+rand()*(thicket?6:3);
      for(let j=0;j<count;j++){
        const d=(j===0?0:rand())*(thicket?1.44:.949),u=j*turn+a;
        const id=j%4===2?4:type;
        seed(x+d*cos(u),z+d*sin(u),scale*(1.17-.26*d+.33*dapple()),id);
      }
    }
  }
  // Denser, low plantings inside the four flower beds on the royal island.
  for(const s of [-1,1])for(const t of [-1,1]){
    for(let j=0;j<57;j++){
      const x=island+8.13*s+(rand()-.5)*4.08,z=6.19*t+(rand()-.5)*4.88;
      const type=[0,1,1,4,0,2,4,3,1,3,4][j%11];
      seed(x,z,(type===2?.741:.562)+.539*rand(),type);
    }
  }
  for(const [id,x,z,w,d] of beds){
    const base=platforms[id][4]+.239;
    for(let j=0;j<w*d*.821;j++){
      const k=[0,1,1,4,5,3,2][j%7];
      seed(x+(rand()-.5)*(w-.72),z+(rand()-.5)*(d-.72),.561+rand()*.551,k,base);
    }
  }
  // Groups, open stretches of turf, then groups again. Keep the wide
  // sightline along the main axis entirely free of terrestrial plants.
  for(let i=0;i<960;i++){
    const x=-646+rand()*441,z=(i%2?1:-1)*(12+rand()*94.81);
    const patch=noise(x*.121,z*.126)+.55*noise(x*.043,z*.073);
    if(patch<.07)continue;
    const type=[0,0,4,4,4,3,5,1][i%8];
    for(let j=0;j<6;j++){
      const r=rand()**.862*1.72;
      seed(x+r*cos(turn*j),z+r*sin(turn*j),(.23+.571*rand())*min(1.48,.634+patch),type);
    }
  }
  return records;
}

// Further out the valley supplies its own root coordinates. Keep the primary
// scatter in the exported precinct independent of the valley's resolution.
export function wildFloor(world,trees){
  const rand=sequence(430977),plants=[];
  for(const p of trees){
    const range=Math.hypot(p.x,p.z);
    if(range>1120||rand()>(range<582?.86:.385))continue;
    const species=[0,1,5,4,0,5][Math.floor(rand()*6)];
    for(let i=0;i<8;i++){
      const a=i*turn+p.theta+rand()*.7,r=p.wide*(.6+rand()**1.18*6);
      const x=p.x+r*cos(a),z=p.z+r*sin(a);
      const y=world.floorAt(x,z,212,0);
      if(world.result.ground!=='plain'||y< -2.52||Math.abs(y-p.y)>3.6)continue;
      const t=.741+rand()*.21;
      const id=i%3?species:4;
      plants.push({x,y,z,h:(.551+rand()*.951)*(id===5?1.5:1),id,
        theta:a,wide:.93+rand()*.24,colour:[t*.96,t,t*.89]});
    }
  }
  return plants;
}

function botanyMaterial(clock,reach){
  const mat=new MeshStandardMaterial({name:'Leaf blades and wildflowers',
    vertexColors:true,side:DoubleSide,roughness:.753});
  if(!clock)return mat;
  mat.onBeforeCompile=shader=>{
    shader.uniforms.breeze=clock;
    shader.vertexShader=shader.vertexShader
      .replace('#include <common>',`#include <common>
        uniform float breeze; varying vec2 vein;`)
      .replace('#include <begin_vertex>',`#include <begin_vertex>
        vein=uv;
        vec3 root=instanceMatrix[3].xyz;
        vec3 blade=(instanceMatrix*vec4(position,1.)).xyz;
        float range=distance(root,cameraPosition);
        float front=dot(blade.xz,vec2(.332,-.174))-1.63*breeze;
        float wobble=sin(front)+.344*sin(3.2*front+1.23*breeze+position.y*4.);
        mat2 spin=mat2(normalize(instanceMatrix[0].xz),normalize(instanceMatrix[2].xz));
        transformed.xz+=vec2(.05,-.023)*spin*pow(max(0.,position.y),1.81)*wobble;
        transformed.y+=.007*position.y*sin(front*2.7+blade.z*3.1);
        transformed*=1.-smoothstep(${reach-16}.,${reach}.,range);`);
    shader.fragmentShader=shader.fragmentShader
      .replace('#include <common>','#include <common>\nvarying vec2 vein;')
      .replace('#include <color_fragment>',`#include <color_fragment>
        float centre=abs(vein.x-.5);
        float h=vein.y+centre*.145;
        float ridges=sin(h*93.+.56*sin(h*12.))*(1.-smoothstep(.013,.05,fwidth(h)));
        float closeLeaf=(1.-smoothstep(.72,7.3,length(vViewPosition)))*step(.0,vein.y);
        float seam=1.-smoothstep(.0,.043,centre);
        diffuseColor.rgb*=1.+closeLeaf*(.362*seam+.064*ridges);
        diffuseColor.rgb+=closeLeaf*seam*vec3(.029,.033,.004);`)
      .replace('#include <normal_fragment_begin>',`#include <normal_fragment_begin>
        normal=normalize(normal*faceDirection+closeLeaf*ridges*vec3(.047,-.058,.01));`)
      .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
        #if NUM_DIR_LIGHTS > 0
          float backLit=max(0.,-dot(directionalLights[0].direction,normal));
          float glowing=max(0.,dot(-normalize(vViewPosition),directionalLights[0].direction));
          reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(1.,.89,.442)
            *min(1.12,directionalLights[0].color.g*.283)*(.071+pow(glowing,3.)*.496)*backLit;
        #endif`);
  };
  mat.customProgramCacheKey=()=> 'forest-floor-'+reach;
  return mat;
}

export function groundPlants(items,clock=null,compact=false){
  const group=new Group(),matrix=new Matrix4(),tint=new Color(),size=V(1,1,1);
  group.name='Garden undergrowth';
  const reach=compact?33:51;
  const mat=botanyMaterial(clock,reach);
  for(const [id,name] of names.entries()){
    const patches=items.filter(p=>p.id===id);
    if(!patches.length)continue;
    const mesh=new InstancedMesh(herb(id,compact),mat,patches.length);
    mesh.name=name;mesh.receiveShadow=mesh.castShadow=true;
    mesh.endAt=reach;mesh.layers.enable(3);
    for(const [i,{x,y,z,h,theta,wide,colour}] of patches.entries()){
      matrix.makeRotationY(theta).scale(size.set(h*wide,h,h*wide)).setPosition(x,y,z);
      mesh.setMatrixAt(i,matrix);
      mesh.setColorAt(i,tint.fromArray(colour));
    }
    mesh.computeBoundingSphere();group.add(mesh);
  }
  return group;
}
