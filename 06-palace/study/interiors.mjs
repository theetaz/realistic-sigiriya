import {Group,Mesh,MeshStandardMaterial,DoubleSide} from 'three';
import {Masonry} from './architecture.mjs';
import {panel} from './relief-carving.mjs';
import {Fabric,finishWalls,rug,valance,pad} from './textiles.mjs';
import {divan,table,chest,jars,lamp,vessel} from './furnishings.mjs';

const warm=[.466,.058,.031],lake=[.041,.182,.176],ochre=[.687,.297,.051];
const ivory=[.926,.811,.642],leaf=[.203,.292,.137];
const titles=['High residence','Council chamber','Writing room','Garden hall','Rest pavilion',
  'Small chamber','East residence','Upper stores','Bath pavilion','South hall','Island pavilion'];
const palette=[warm,lake,ochre,leaf,warm,leaf,lake,warm,ochre,lake,ochre];
const both=[-1,1],{sin,PI}=Math;

// The reconstruction shares the measured room boundaries and thresholds
// used to build the shells. All the loose furniture is conjectural.
function furnish(kit,room,id){
  const {x,z,base:y,half:a,depth:b,garden}=room;
  const col=palette[id],royal=id===0;
  finishWalls(kit,room,royal,col);
  if(garden){
    rug(kit,x,y,z,1.336,3.349,[.714,.89,.913]);
    table(kit,x+.965,y,z+.064,.421,.956,'drinks');
    lamp(kit,x-.972,y,z-.881,1.32);
    jars(kit,x-.983,y,z+.672,.829,1);
    pad(kit,x-.966,y+.007,z-.065,.551,.649,.142,lake,true);
    return;
  }
  const width=Math.min(a*1.036,b*1.156,3.577);
  const length=Math.min(b*1.593,width*1.92);
  const colours=[[1,.966,.951],[.56,.86,.968],[1,.894,.569],[.78,.91,.65]];
  rug(kit,x,y,z,width,length,colours[id%4]);
  if(royal){
    divan(kit,x+3.32,y,z,1.835,3.979,col,true);
    table(kit,x+1.654,y,z-.124,.73,1.473,'feast');
    chest(kit,x-3.898,y,z-1.355,.884,1.783,1);
    table(kit,x-2.855,y,z+1.212,.749,1.412,'writing');
    pad(kit,x-3.777,y+.014,z+1.166,.703,1.114,.207,lake,true);
    kit.contact(x-3.79,z+1.166,.622,1.042,.206,.576);
    jars(kit,x-3.726,y,z+3.833,1.33);
    jars(kit,x+3.856,y,z-4.181,1.12,1);
    lamp(kit,x+2.564,y,z-2.717,1.475);
    lamp(kit,x+2.564,y,z+2.717,1.475);
    lamp(kit,x-2.934,y,z-.214,1.369);
    lamp(kit,x-3.764,y,z-3.782,1.147);
    return;
  }
  if(id===1||id===3||id===4||id===6){
    const len=Math.min(3.477,b*1.051);
    divan(kit,x+a-1.223,y,z,1.376,len,col,id===1);
    if(a>=4.1)table(kit,x+a-2.608,y,z+.058,.68,1.354,'feast');
    else jars(kit,x+a-.761,y,z-2.579,.894,1);
    lamp(kit,x+a-1.83,y,z+len*.5+.572,1.388);
    if(id===1){
      for(const u of [-2.349,-3.39,-4.402])for(const v of [-1.189,1.189]){
        pad(kit,x+u,y+.012,z+v,.71,.779,.157,v<0?leaf:warm,true);
        kit.contact(x+u,z+v,.61,.697,.156,.68);
      }
      table(kit,x-3.387,y,z,.69,1.203,'writing');
    }else{
      chest(kit,x-a+.848,y,z+.238,.803,1.607,1);
      jars(kit,x-a+.977,y,z+2.237,1.077,id%2);
    }
    lamp(kit,x-a+1.661,y,z-1.744,1.165);
  }else{
    const low=b<2.5;
    const span=Math.min(.893,a*.307);
    const left=x-a+span*.5+.412,right=x+a-span*.5-.428;
    const k=low?.261:.711;
    if(id!==7)table(kit,right,y,z-k,span,1.192,id===8?'drinks':'writing');
    else chest(kit,right,y,z-k,span,1.268,-1);
    if(id===2||id===5)jars(kit,right,y,z+1.289,1.128,1);
    if(id===8||id===5)jars(kit,left,y,z+.534,1.218,0);
    else chest(kit,left,y,z+k,span,1.397,1);
    lamp(kit,left+.187,y,z-(low?.911:1.021),1.322);
    if(a>3.1)lamp(kit,right-.74,y,z+(low?.89:1.273),1.393);
  }
}

// A garden-facing seat below the upper residence. The post holes recorded
// at Sigiriya suggest a cover. The fabric, proportions and details here are
// a proposed design. The adjoining stair landing stays clear.
export const overlook={x:-6.414,z:12.017,base:170.8,half:1.53,depth:1.523,top:173.634};
function seat(kit){
  const {x,z,base:y}=overlook;
  const {stone,paint,cloth,timber,brass}=kit;
  const rock=[.816,.763,.645],wood=[.41,.173,.07],bronze=[.752,.417,.093];
  stone.box(x-.312,z,1.282,2.117,y-.013,y+.121,rock);
  stone.prism(stone.rect(x-.421,z,1.027,1.913,y+.12),stone.rect(x-.421,z,.974,1.877,y+.469),rock);
  stone.prism(stone.rect(x-.739,z,.349,1.884,y+.448),stone.rect(x-.812,z,.213,1.791,y+1.215),rock);
  kit.block(x-.411,y,z,1.027,1.906,.471);
  kit.block(x-.745,y,z,.319,1.862,1.21);
  const front=panel(stone,x+.098,y,z,1,0);
  for(const s of [-1,0,1])front.flower(.579*s,.282,.003,.138,[.765,.611,.419],8);
  const h=2.686;
  for(const i of both)for(const j of both){
    const u=x+i*1.168,v=z+j*1.299;
    timber.turn(u,v,[[.124,y],[.114,y+.342],[.086,y+.428],[.075,y+h-.452],
      [.123,y+h-.327],[.101,y+h-.197],[.154,y+h-.116],[.151,y+h]],wood,12);
    for(const t of [.311,h-.356,h-.11])brass.turn(u,v,[[.135,y+t],[.139,y+t+.038]],bronze,12,false);
    kit.block(u,y,v,.206,.206,h,true);
  }
  timber.rim(x,z,2.603,2.807,y+h-.068,.164,.174,wood);
  const roof=(u,v)=>{
    const a=2*u-1,b=2*v-1,drip=.04*sin(PI*u*20)+.038*sin(PI*v*18);
    return [x+a*1.591,y+h+.063+.59*(1-Math.max(Math.abs(a),Math.abs(b)))+drip*.34,z+b*1.718];
  };
  cloth.patch(roof,ivory,[0,0,4096,4096],18,18);
  timber.box(x,z,.113,2.683,y+h,y+h+.113,wood);
  timber.turn(x,z,[[.06,y+h],[.055,y+h+.549],[.107,y+h+.661]],wood,12);
  brass.turn(x,z,[[.111,y+h+.655],[.135,y+h+.711],[.048,y+h+.81],[.012,y+h+.96]],bronze,14);
  for(const s of both){
    valance(kit,x+s*1.591,y+h+.065,z,s,0,3.44,.38,warm,4);
    valance(kit,x,y+h+.065,z+s*1.718,0,s,3.183,.38,warm,4);
  }
  vessel(kit,x+.853,y,z-.966,.762,1,lake);
  kit.block(x+.853,y,z-.966,.267,.267,.583,true);
}

export function interiors(site,court,maps={}){
  const chambers=[...site.children,...court.children].flatMap(o=>o.geometry?.chambers??[]);
  const group=new Group(),solids=[],sources=[],rooms=[],materials={};
  group.name='Residence and island interiors';
  // Several chambers share the same five materials. Each has a compact
  // bounding box for visibility and shadow culling at walking height.
  const surfaces={
    timber:['Joinery','timber',.579,.0,.363],
    paint:['Mineral pigments','pigment',.849,0,0],
    woven:['Textiles','weave',.952,0,.543],
    brass:['Metalwork','bronze',.36,.71,0],
    ceramic:['Pottery and fruit','ware',.516,.03,0],
    stone:['Rock seat','carved',.849,0,.392]
  };
  for(const [key,[name,surface,roughness,metalness,bump]]of Object.entries(surfaces)){
    const mat=new MeshStandardMaterial({roughness,metalness,vertexColors:true,side:DoubleSide});
    mat.name=name;
    if(maps[surface])mat.map=maps[surface];
    if(maps[surface+'Normal']){
      mat.normalMap=maps[surface+'Normal'];
      mat.normalScale.setScalar(bump);
    }
    materials[key]=mat;
  }
  for(const [id,room] of [...chambers,overlook].entries()){
    const unit=new Group(),lamps=[],shadows=[],blockers=new Masonry();
    unit.name=room===overlook?'Canopied rock seat':titles[id];
    const kit={timber:new Masonry(),paint:new Fabric(),woven:new Masonry(),cloth:new Fabric(),
      brass:new Masonry(),ceramic:new Masonry(),stone:new Masonry(),lamps,
      contact(x,z,w,d,blur,strength,band=0){
        shadows.push([x,z,w,d,blur,strength,band]);
      },
      block(x,y,z,w,d,h,round=false){
        if(round)blockers.turn(x,z,[[w/2,y-.027],[w/2,y+h]],1,10);
        else blockers.box(x,z,w,d,y-.026,y+h);
        this.contact(x,z,w*.94,d*.94,Math.min(w,d)*.51,round?.625:.603);
      }
    };
    if(room===overlook)seat(kit);
    else furnish(kit,room,id);
    group.add(unit);
    rooms.push({...room,unit,lamps,shadows,rug:kit.rug,lampStart:sources.length});
    sources.push(...lamps);
    solids.push({name:unit.name+' furnishings',userData:{surface:'furniture'},geometry:blockers.finish()});
    // Folded cloth and the cushions share a material and draw call. UVs
    // are explicit on cloth, world-projected on joinery and soft goods.
    for(const [key,[name,surface]]of Object.entries(surfaces)){
      const src=kit[key];
      const folds=key==='woven'&&kit.cloth.positions.length;
      if(!src.positions.length&&!folds)continue;
      const tex=key==='stone'||key==='timber'||key==='woven';
      const geo=src.positions.length?src.finish(tex?'stone':false):kit.cloth.finish();
      if(tex&&key!=='stone'&&src.positions.length){
        const uv=geo.attributes.uv.array,scale=key==='woven'?3.951:1.441;
        for(let i=0;i<uv.length;i++)uv[i]*=scale;
      }
      if(folds&&src.positions.length){
        const folded=kit.cloth.finish();
        for(const [k,a]of Object.entries(geo.attributes)){
          const data=new Float32Array(a.array.length+folded.attributes[k].array.length);
          data.set(a.array);data.set(folded.attributes[k].array,a.array.length);
          geo.setAttribute(k,new a.constructor(data,a.itemSize));
        }
      }
      const mesh=new Mesh(geo,materials[key]);
      mesh.name=unit.name+' · '+name;
      mesh.userData={surface,interior:true,layer:'palace'};
      mesh.castShadow=mesh.receiveShadow=true;
      unit.add(mesh);
    }
  }
  return {group,rooms,solids,lamps:sources,materials:Object.values(materials)};
}

