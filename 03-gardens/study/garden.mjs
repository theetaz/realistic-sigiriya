import {Group,Mesh,MeshStandardMaterial,DoubleSide} from 'three';
import {Masonry,hall} from './architecture.mjs';
import {sequence} from './trees.mjs';

// The broad sequence and four-way crossings follow the western precinct.
// Distances here are working dimensions for the two cameras, in site metres.
export const island=-558;
export const poolY=0.48;
export const pathY=1.28;
export const falls={x:-573.74,y:1.689,z:[-11.49,11.49],width:1.162,speed:1.435};
export const fallDuration=Math.sqrt((falls.y-poolY)/4.905);
export const fountains=[
  [-578,-6.48],[-578,6.48],[-534,-7.7],[-534,7.7],
  [-436,-9],[-436,9],[-380,-9],[-380,9]
];
const warm=[0.99,0.82,0.61],light=[1,0.96,0.87];
const deep=[0.54,0.41,0.29],iron=[0.18,0.113,0.075];
const scale=(k,f)=>k.map(v=>v*f);
export function garden(){
  const rand=sequence(20260423);
  const court=new Group();
  court.name='Western water gardens';
  const foundations=new Masonry(),walls=new Masonry(),roofs=new Masonry();
  const path=new Masonry(),curbs=new Masonry(),basins=new Masonry(),pottery=new Masonry();
  const lawn=new Masonry(),canal=new Masonry();
  const ground=(x,z,w,d,y,k)=>lawn.box(x,z,w,d,-0.65,y,k===0x7d8445?1:0.72);
  function wall(x,z,w,d,h,top=0.73){
    foundations.box(x,z,w,d,-0.6,h,0.9);
    foundations.box(x,z,w+0.29,d+0.29,h-0.42,h-0.3,1.18);
    curbs.box(x,z,w+0.23,d+0.23,h-0.16,h,0.9);
    curbs.box(x,z,w+0.08,d+0.08,h,h+0.13,top);
  }
  function frame(x,z,w,d,top){
    foundations.box(x,z,w,d,-0.7,top-0.37,0.77);
    curbs.box(x,z,w+0.24,d+0.24,top-0.38,top-0.2,0.71);
    path.box(x,z,w+0.06,d+0.06,top-0.2,top,0.91);
  }
  // Adjacent rectangles have exactly the same surface height. They share a
  // reflection in the viewer. Keep the centre of each pool free of masonry.
  function pond(x,z,w,d){
    const y=poolY,a=x-w/2,b=x+w/2,p=z-d/2,q=z+d/2;
    basins.face([a,y,p],[a,y,q],[b,y,q],[b,y,p],1);
  }
  function edge(x,z,w,d,y=0.95){
    foundations.box(x,z,w,d,-0.38,y-0.1,0.75);
    curbs.box(x,z,w+0.21,d+0.21,y-0.2,y,1);
  }
  function pool(x,z,w,d){
    pond(x,z,w,d);
    for(const dir of [-1,1]){
      edge(x+dir*(w/2+0.43),z,0.96,d+1.6);
      edge(x,z+dir*(d/2+0.43),w,0.96);
    }
  }

  // A low gate with a recessed timber lintel, projecting stone courses,
  // flanking buttresses and a clear passage down the main axis.
  function gate(x,h,span,opening){
    for(const side of [-1,1]){
      const z=side*(opening+1.4);
      wall(x,z,5.45,2.88,h-1.6);
      wall(x,z+side*2.35,4.27,2.01,h-2.75);
      wall(x,side*(span*0.25+3.03),2.3,span*0.5-5.77,h*0.41);
      for(const d of [-1,1]){
        curbs.box(x+d*2.73,side*(opening+0.32),0.66,0.57,pathY,h-1.9,light);
        curbs.box(x+d*2.73,side*(opening+0.34),1.04,0.92,h-2.67,h-2.14,0.97);
        curbs.box(x+d*2.75,side*(opening+0.34),1.03,0.93,pathY,pathY+1.1,0.85);
      }
      for(let j=10;j<span*0.48;j+=11.5){
        wall(x,side*j,3.01,2.42,h*0.49);
        curbs.box(x,side*j,3.13,2.5,h*0.49+0.12,h*0.49+0.32,1);
      }
      wall(x,side*(opening+1.34),4.6,2.53,h+0.28);
      curbs.turn(x,side*(opening+1.34),[[0.4,h+0.29],[0.37,h+0.7],[0.53,h+0.8],[0.31,h+1.17],[0.076,h+1.47]],0.92,8);
    }
    walls.box(x,0,5.34,2*opening+2,h-2.37,h-1.96,iron);
    foundations.box(x,0,5.5,2*opening+4.16,h-1.98,h+0.06,0.87);
    curbs.box(x,0,5.8,2*opening+4.4,h-1.66,h-1.44,1);
    curbs.box(x,0,5.8,2*opening+4.4,h-0.38,h-0.12,0.88);
    foundations.box(x,0,4.9,2*opening+2,h,h+0.92,0.89);
    curbs.box(x,0,5,2*opening+2.35,h+0.91,h+1.09,0.93);
  }

  // West to east, the four arms around the square island form four L pools.
  const half=54,isle=14.85;
  for(const a of [-1,1])for(const b of [-1,1]){
    pond(island+a*(half+isle)/2,b*(half+2.0)/2,half-isle,half-2.0);
    pond(island+a*(isle+2)/2,b*(half+isle)/2,isle-2,half-isle);
  }
  frame(island,0,isle*2,isle*2,1.226);
  frame(island,0,3.98,108.36,1.19);
  for(const dir of [-1,1]){
    edge(island+dir*54.43,0,1.0,110);
    edge(island,dir*54.43,108,0.95);
    frame(island+dir*11.74,0,4.12,30,1.248);
    frame(island,dir*11.76,30.23,4.47,1.245);
    pool(island,dir*76.5,94,23);
    ground(island,dir*60.1,118,10.48,0.74,0x697446);
    wall(island,dir*94,120,1.96,3.31);
    wall(island,dir*55.94,108,1.27,1.78);
    const x=island+(dir<0?2.45:-1.6),z=dir*(dir<0?16.3:19.1);
    const w=dir<0?3.7:8.1,d=dir<0?3.9:9.55;
    frame(x,z,w+4.19,d+4.1,1.38);
    hall(walls,roofs,x,z,w,d,1.38,dir<0?3.37:4.44,dir<0?2:1,true);
    frame(island+11.64,dir*12.01,4.36,4.47,1.36);
    curbs.box(island+11.64,dir*12.01,3.54,3.6,1.29,1.76,deep);
    curbs.box(island+11.64,dir*12.01,3.72,3.82,1.69,1.88,.93);
    for(const side of [-1,1]){
      const xx=island+side*24;
      // Submerged courses at the shallow shores read through the water.
      for(let step=0;step<4;step++)curbs.box(xx,dir*(53.65-step*0.45),7.32,0.58,0.02,0.85-step*0.2,0.82);
    }
  }
  // Carved landings face the four arms of the bath. The last course
  // continues below the surface. Narrow beds flank the open route.
  for(const a of [-1,1])for(const b of [-1,1]){
    const x=island+a*isle;
    const z=b*7.52;
    for(let i=0;i<6;i++){
      const t=1.179-i*0.153,px=x+a*(0.25+0.451*i);
      curbs.box(px,z,0.462,4.52,0.045,t,[0.94,0.9,0.82]);
      for(const end of [-1,1])curbs.box(px,z+end*2.39,0.495,0.32,0.05,t+.26,0.91);
    }
    for(const [u,w] of [[3.71,2.77],[12.52,4.62]]){
      const offset=b*u;
      curbs.box(x,offset,0.51,w,1.08,1.47,0.75);
      curbs.box(x,offset,0.61,w+0.14,1.46,1.555,0.92);
      for(const side of [-1,1]){
        const v=offset+side*(w/2-0.18);
        curbs.box(x,v,0.72,0.72,1.21,1.73,0.81);
        curbs.box(x,v,0.86,0.84,1.71,1.87,1.05);
      }
    }
    const bx=island+8.13*a,bz=6.19*b;
    curbs.box(bx,bz,4.81,5.78,1.12,1.54,0.71);
    curbs.rim(bx,bz,5.07,6.04,1.525,0.36,0.145,0.92);
    ground(bx,bz,4.37,5.35,1.55,0x697446);
    // Burnished vessels have rolled lips above a narrow neck.
    for(const [u,v,scale] of [[2.62,10.43,0.95],[0.69,3.98,0.72],[4.23,9.96,0.6]]){
      const px=x-a*u,pz=b*v;
      const base=Math.abs(px-island)>9.7?1.248:1.226;
      const rings=[[.235,0],[.282,.065],[.229,.122],[.32,.164],[.474,.355],
        [.503,.531],[.477,.641],[.36,.74],[.207,.798],[.199,.866],
        [.274,.901],[.281,.952],[.211,.97]];
      pottery.turn(px,pz,rings.map(([r,y])=>[r*scale,base+y*scale]),[.74,.65,.59],16);
      pottery.turn(px,pz,[[.207*scale,base+.966*scale],[.18*scale,base+.974*scale]],iron,16);
    }
  }
  // A pair of spillways in the island coping. The stream falls from a
  // level lip. Gravity and the outlet speed determine its reach in the pool.
  for(const z of falls.z){
    const {x,y,width,speed}=falls;
    const dx=1.94;
    curbs.box(x+dx/2,z,dx,width+.65,1.43,y-.03,[.82,.76,.64]);
    for(const dir of [-1,1]){
      const zz=z+dir*(width/2+.088);
      curbs.box(x+dx/2,zz,dx+.02,.196,y-.07,y+.165,.952);
      curbs.box(x+.76,zz,.77,.24,1.04,y-.074,.89);
    }
    curbs.box(x+1.05,z,1.22,width+.54,1.18,1.66,.77);
    const point=(i,j)=>{
      const t=i/14*fallDuration;
      const a=j/12-.5;
      const waviness=.02*Math.sin(j*2.7+t*3.1)+.012*Math.cos(j*4.01+t*2.6);
      return [x-(speed+waviness)*t,y-4.905*t*t,z+width*a*(1-.18*t)];
    };
    basins.face([x,y,z-width/2],[x,y,z+width/2],[x+dx,y,z+width/2],[x+dx,y,z-width/2],[.52,.68,.71]);
    for(let i=0;i<14;i++)for(let j=0;j<12;j++){
      basins.face(point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1),[.87,.99,1]);
    }
  }

  // Further east, a pair of long basins and a sequence of smaller pools.
  for(const s of [-1,1]){
    for(const [x,w] of [[-448,70],[-365,70],[-295,40]]){
      pool(x,10.4*s,w,13.2);
      edge(x,3*s,w,2.09,1.04);
      ground(x,s*25.8,w+3,15.77,0.63,0x7d8445);
      edge(x,s*34,w+4,1.23,1.15);
    }
    for(const x of [-457,-342]){
      pool(x,s*59,49,32);
      frame(x,s*59,17,13,1.52);
      frame(x-15,s*59,19,3.12,1.18);
      hall(walls,roofs,x,s*59,12.42,8,1.52,4.4,1,true);
    }
    wall(-386,s*89,225,2.01,2.12);
    wall(-236,s*39,54,1.91,2.7);
    ground(-234,s*20,71,34,0.65,0x646e39);
    for(const x of [-487,-406,-324,-269]){
      frame(x,s*9.5,4.98,12.8,1.05);
      curbs.box(x,s*8,2.85,2.8,1.04,1.36,0.82);
    }
  }
  gate(-501,9.3,190,2.24);
  gate(-618,8.1,186,2.5);
  gate(-211,9.1,85,2.25);

  // A low western embankment, crossed by a timber bridge. The long
  // returning arms describe the enclosure in the wide aerial view.
  function bank(x,z,w,d,h){
    const base=lawn.rect(x,z,w,d,-.5);
    const top=lawn.rect(x,z,w>10?w-3.1:w*.59,d>10?d-3.1:d*.59,h);
    lawn.prism(base,top,.88);
  }
  pond(-644,0,24,269);
  edge(-656.36,0,1.14,270,.78);
  edge(-631.68,0,.98,270,1.46);
  for(const s of [-1,1]){
    pond(-445.5,s*126.5,373,16);
    edge(-445,s*134.8,374,1.21,.86);
    edge(-445,s*118.08,374,1.41,1.14);
    edge(-258.9,s*126.51,1.2,17.4,1.13);
    bank(-445,s*113.8,373,8.5,2.38);
    bank(-445,s*138.1,375,7.18,1.33);
    wall(-445,s*113.8,372,2.11,4.27);
    bank(-660,s*69.7,8.7,131,1.88);
    bank(-627.5,s*58.2,8,109.8,2.81);
    wall(-627.5,s*58.2,2.39,110.6,4.67);
    for(let i=0;i<8;i++){
      const x=-626+i*52.1;
      wall(x,s*113.8,5.1,4.38,4.94);
      curbs.box(x,s*113.8,5.37,4.57,4.98,5.34,.83);
    }
    for(const z of [8.8,43.2,78.2]){
      wall(-627.63,z*s,4.26,4.7,z<9?6.6:5.07);
    }
    // Gardens between the axial channel and the summer houses.
    for(const x of [-457,-342]){
      frame(x-23,s*39,3.8,7.75,1.24);
      frame(x,s*39,51.58,2.97,1.02);
      frame(x-23,s*51.7,3.8,20.23,1.219);
      for(const delta of [-1,1]){
        curbs.box(x-23+1.7*delta,51.7*s,.37,21,1.13,1.426,.88);
      }
    }
    frame(-406,s*44,4.03,54.32,1.131);
    for(const b of [-1,1]){
      const x=-406+8.7*b;
      ground(x,s*53.7,11.3,25.9,.53,0x7d8445);
      foundations.rim(x,s*53.7,11.73,26.42,.19,.53,.57,.99);
      path.rim(x,s*53.7,11.9,26.63,.69,.66,.23,.95);
    }
    // Stagger the small retaining terraces toward the boulder garden.
    for(let j=0;j<3;j++){
      const x=-270+j*17.84;
      frame(x,27*s,12.31,13.07,1.19+.45*j);
      foundations.rim(x,27*s,10.27,11.28,1.14+j*.45,.67,.91,.94);
      ground(x,27*s,9.6,10.2,1.59+j*.45,0x7d8445);
    }
  }
  frame(-667,0,21.32,6.1,1.265);
  frame(-630,0,6.8,6.1,1.234);
  for(let i=0;i<59;i++){
    const x=-656.64+i*.442;
    path.box(x,0,.421,5.04,1.012,1.272,[.59,.48,.41]);
  }
  for(const side of [-1,1]){
    for(let i=0;i<9;i++){
      const x=-656.43+3.16*i;
      foundations.box(x,side*2.35,.43,.42,-.49,2.09,.61);
      curbs.box(x,side*2.35,.48,.46,2.01,2.28,.88);
    }
    foundations.box(-644,side*2.35,25.21,.29,1.82,1.99,.65);
  }

  // Independent seam lines on the two halves of the causeway keep the
  // joint rhythm irregular. A narrow central channel is recessed between them.
  foundations.box(-416.89,0,441.78,4.15,-0.52,1.068,0.68);
  canal.box(-416.89,0,441.78,0.218,1.05,1.142,0.85);
  for(const side of [-1,1]){
    for(let i=0;i<2;i++){
      let x=-633.35;
      while(x<-198){
        const len=minEnd(x,(x< -519?0.6:1.98)+rand()*(x< -519?0.92:2.1));
        const tone=0.86+0.24*rand();
        const c=scale([1,0.995-0.07*rand(),0.985-0.14*rand()],tone);
        path.box(x+len/2,side*(0.531+i*0.845),len-0.011,0.838,1.055,pathY+0.009*rand(),c);
        x+=len;
      }
    }
    let x=-633.35;
    while(x<-198){
      const len=minEnd(x,x< -519?1.13+rand()*1.04:3.98+rand());
      curbs.box(x+len/2,side*0.127,len-0.012,0.085,1.108,1.287,0.91);
      curbs.box(x+len/2,side*1.899,len-0.023,0.338,1.05,1.418+0.012*rand(),0.83+0.22*rand());
      curbs.box(x+len/2,side*2.015,len-0.018,0.151,0.66,1.17,0.74);
      x+=len;
    }
  }
  function minEnd(x,d){return Math.min(d,-198-x)}
  // Stone lamp pedestals, with burnished bowls and a dark lip.
  for(const x of [-597.87,-590.2,-582.6,-573.2,-558,-543.5,-531,-513,-492,-472,-446,-419,-387,-350,-325,-290,-262,-230]){
    for(const side of [-1,1]){
      const z=side*1.944,b=1.402;
      curbs.box(x,z,0.59,0.59,b-0.2,b+0.083,light);
      curbs.box(x,z,0.45,0.45,b+0.074,b+0.165,0.84);
      curbs.turn(x,z,[[0.204,b+0.16],[0.209,b+0.22],[0.134,b+0.27],[0.093,b+0.48],[0.141,b+0.55],[0.22,b+0.61],[0.221,b+0.674]],0.86,10);
      pottery.turn(x,z,[[0.10,b+0.67],[0.131,b+0.699],[0.132,b+0.718],
        [0.127,b+0.726],[0.171,b+0.751],[0.205,b+0.792],[0.214,b+0.813],
        [0.232,b+0.82],[0.228,b+0.85],[0.216,b+.852]],warm,20);
      pottery.turn(x,z,[[0.215,b+0.85],[0.20,b+0.856]],iron,20);
    }
  }
  for(const [x,z] of fountains) {
    curbs.turn(x,z,[[0.87,0.0],[0.86,0.52],[0.89,0.54],[0.88,0.65],[0.72,0.66],[0.60,0.74]],0.8,18);
    pottery.turn(x,z,[[0.29,0.74],[0.24,0.79],[0.19,0.8]],0.96,14);
  }

  function add(name,geo,tint,key,layer='remains'){
    const mat=new MeshStandardMaterial({color:tint,vertexColors:true,roughness:0.91,metalness:0});
    const c=geo.attributes.color.array;
    for(let i=0;i<c.length;i++)c[i]=Math.min(1,c[i]);
    const mesh=new Mesh(geo,mat);
    mesh.name=mat.name=name;
    mesh.userData={surface:key,layer};
    mesh.castShadow=key!=='water';mesh.receiveShadow=true;
    court.add(mesh);
    return mesh;
  }
  add('Ramparts and foundations',foundations.finish(true),0xe5bd96,'masonry');
  add('Sandstone causeway',path.finish('stone'),0xfff0d7,'road');
  add('Carved coping and steps',curbs.finish('stone'),0xedd7b8,'road');
  add('Pavilion timbers and columns',walls.finish('plaster'),0xffffff,'plaster','palace');
  add('Pavilion roof tiles',roofs.finish('tile'),0xffffff,'tile','palace');
  const pots=add('Lamp bowls and spouts',pottery.finish(),0x98633c,'bronze');
  pots.material.roughness=0.43;pots.material.metalness=0.42;
  add('Runnel',canal.finish(),0x566354,'runnel').material.roughness=0.38;
  add('Garden lawns',lawn.finish('lawn'),0x98a75f,'grass');
  const water=add('Garden water',basins.finish(),0x436a68,'water');
  water.material.side=DoubleSide;water.material.roughness=0.25;
  return court;
}
