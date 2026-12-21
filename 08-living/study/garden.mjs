import {portalCarvings} from './relief-carving.mjs';
import {gardenRock,easternBaths} from './boulders.mjs';
import {Group,Mesh,MeshStandardMaterial,DoubleSide,ShapeUtils,Vector2} from 'three';
import {Masonry,hall} from './architecture.mjs';
import {sequence} from './trees.mjs';

// The broad sequence and four-way crossings follow the western precinct.
// Distances here are working dimensions for the two cameras, in site metres.
export const island=-558;
export const poolY=0.48;
export const pathY=1.28;
export const lampRows=[-595.95,-589.2,-581.24,-573.2,-558,-543.5,-531,-513,-492,
  -472,-446,-419,-387,-350,-325,-290,-262,-230];
export const lampOffset=1.933,wickY=2.265;
export const falls={x:-573.74,y:1.689,z:[-11.49,11.49],width:1.162,speed:1.435};
export const fallDuration=Math.sqrt((falls.y-poolY)/4.905);
export const fountains=[
  [-578,-5.14],[-578,5.14],[-534,-7.7],[-534,7.7],
  [-436,-9],[-436,9],[-380,-9],[-380,9]
];
// The illustrated high jets belong to the island. Four smaller pressure
// stones in the long pools have their own launch points and impact radii.
export const pressureStone={height:.565,perforations:4,offset:.253,radius:.036,edge:.619};
export const opening=(i)=>{
  const a=(i+.5)*Math.PI*2/pressureStone.perforations;
  return [pressureStone.offset*Math.cos(a),pressureStone.offset*Math.sin(a)];
};
export const impactRadius=i=>i<4?1.54:.815;
const warm=[0.99,0.82,0.61],light=[1,0.96,0.87];
const deep=[0.54,0.41,0.29],iron=[0.18,0.113,0.075];
const scale=(k,f)=>k.map(v=>v*f);
export function garden(){
  const rand=sequence(20260423);
  const court=new Group();
  court.name='Western water gardens';
  const foundations=new Masonry(),walls=new Masonry(),roofs=new Masonry();
  const flags=new Masonry();
  const path=new Masonry(),curbs=new Masonry(),basins=new Masonry(),pottery=new Masonry();
  const lawn=new Masonry(),canal=new Masonry(),timber=new Masonry();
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
  function gate(x,h,span,opening,triple=false){
    for(const side of [-1,1]){
      const z=side*(opening+1.4);
      wall(x,z,5.45,2.88,h-1.6);
      if(!triple)wall(x,z+side*2.35,4.27,2.01,h-2.75);
      const limit=triple?9.174:5.915;
      wall(x,side*(span*.5+limit)*.5,2.3,span*.5-limit+.13,h*.41);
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
    // A recessed timber frame inside each masonry portal. Keep the
    // opening free for the centreline view along the causeway.
    for(const dir of [-1,1]){
      const tx=x+dir*2.83;
      for(const side of [-1,1]){
        const end=side*(opening+.321);
        curbs.box(tx+dir*.218,end,.209,.356,pathY+.317,h-2.249,[.692,.63,.54]);
        curbs.box(tx+dir*.172,end,.318,.706,pathY+.614,pathY+.903,light);
        curbs.box(tx+dir*.182,end,.361,.72,h-2.873,h-2.545,deep);
        walls.box(tx-dir*.279,side*(opening+.027),.466,.285,pathY-.04,h-2.084,[.226,.141,.083]);
        walls.box(tx-dir*.054,side*(opening+.044),.131,.326,h-2.721,h-2.28,[.34,.174,.095]);
        curbs.box(tx-.232*dir,side*(opening+1.903),.587,.745,pathY-.13,h-2.37,.696);
        curbs.box(tx-.167*dir,side*(opening+1.903),.78,.945,h-2.49,h-2.104,light);
        curbs.turn(tx-dir*.16,side*(opening+1.902),[[.354,h-2.121],[.314,h-1.817],
          [.233,h-1.72],[.263,h-1.65],[.149,h-1.43],[.042,h-1.29]],.83,10);
      }
      walls.box(tx-dir*.232,0,.454,2*opening+.477,h-2.57,h-2.281,[.263,.144,.069]);
      curbs.box(tx+.119*dir,0,.51,2*opening+1.974,h-2.109,h-1.844,light);
      curbs.box(tx+dir*.104,0,.413,2*opening+2.446,h-1.67,h-1.469,.65);
      curbs.box(tx-dir*.139,0,.528,2*opening+3.066,h-.292,h-.095,.789);
      for(let j=-5;j<=5;j++){
        curbs.box(tx-dir*.02,j*(opening+.43)/5,.243,.23,h-.603,h-.259,[.77,.68,.513]);
      }
    }
    walls.box(x,0,5.34,2*opening+2,h-2.37,h-1.96,iron);
    foundations.box(x,0,5.5,2*opening+4.16,h-1.98,h+0.06,0.87);
    curbs.box(x,0,5.8,2*opening+4.4,h-1.66,h-1.44,1);
    curbs.box(x,0,5.8,2*opening+4.4,h-0.38,h-0.12,0.88);
    foundations.box(x,0,4.9,2*opening+2,h,h+0.92,0.89);
    curbs.box(x,0,5,2*opening+2.35,h+0.91,h+1.09,0.93);
    portalCarvings(flags,timber,pottery,x,h,opening,triple);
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
    const x=island+(dir<0?3.09:.63),z=dir*(dir<0?14.79:19.67);
    const w=dir<0?3.36:7.39,d=dir<0?3.51:9.24;
    frame(x,z,w+4.19,d+4.1,1.38);
    hall(walls,roofs,x,z,w,d,1.38,dir<0?2.79:3.64,dir<0?2:1,true);
    frame(island+11.64,dir*12.01,4.36,4.47,1.36);
    curbs.box(island+11.64,dir*12.01,3.54,3.6,1.29,1.76,deep);
    curbs.box(island+11.64,dir*12.01,3.72,3.82,1.69,1.88,.93);
    for(const side of [-1,1]){
      const xx=island+side*24;
      // Submerged courses at the shallow shores read through the water.
      for(let step=0;step<8;step++)curbs.box(xx,dir*(53.65-step*0.45),7.32,0.58,-.785,.85-step*.164,.82);
    }
  }
  // Carved landings face the four arms of the bath. The last course
  // continues below the surface. Narrow beds flank the open route.
  for(const a of [-1,1])for(const b of [-1,1]){
    const x=island+a*isle;
    const z=b*7.52;
    for(let i=0;i<11;i++){
      const t=1.179-i*0.153,px=x+a*(0.25+0.451*i);
      curbs.box(px,z,0.462,4.52,-.783,t,[0.94,0.9,0.82]);
      for(const end of [-1,1])curbs.box(px,z+end*2.39,0.495,0.32,-.78,t+.26,0.91);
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
      edge(x,3*s,w,2.09,1.111);
      ground(x,s*25.8,w+3,15.77,0.63,0x7d8445);
      edge(x,s*34,w+4,1.23,1.15);
    }
    for(const x of [-457,-342]){
      pool(x,s*59,49,32);
      frame(x,s*59,17,13,1.52);
      frame(x-15,s*59,19,3.12,1.18);
      hall(walls,roofs,x,s*59,12.42,8,1.52,4.4,1,true);
      // The western arm runs all the way up to the open veranda.
      for(let j=0;j<4;j++)curbs.box(x-7.03-j*.367,s*59,.381,2.03,1.41,2.061-j*.136,.928);
    }
    wall(-386,s*89,225,2.01,2.12);
    wall(-234.04,s*39,49.58,1.91,2.7);
    ground(-234,s*20,71,34,0.65,0x646e39);
    for(const x of [-487,-406,-324,-269]){
      frame(x,s*9.49,4.98,14.95,1.116);
      for(let j=0;j<4;j++)path.box(x,s*(17.177+j*.442),.405+4.08,.46,-.26,.905-j*.218,.92);
      curbs.box(x,s*8,2.85,2.8,1.04,1.36,0.82);
    }
  }
  easternBaths({walls,roofs,path,curbs,foundations,basins,waterY:poolY,frame,pool,wall});
  gate(-501,6.93,190,2.084);
  gate(-618,10.48,186,2.5,true);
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
    bank(-627.5,s*60.92,8,104.25,2.81);
    wall(-627.5,s*60.92,2.39,104.84,4.67);
    for(let i=0;i<8;i++){
      const x=-626+i*52.1;
      wall(x,s*113.8,5.1,4.38,4.94);
      curbs.box(x,s*113.8,5.37,4.57,4.98,5.34,.83);
    }
    for(const z of [10.33,43.2,78.2]){
      wall(-627.63,z*s,4.26,4.7,z<11?6.6:5.07);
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
    for(const dir of [-1,1]){
      const end=dir<0?-431.28:-367.72;
      frame((-406+end)/2,s*39,Math.abs(end+406),2.52,1.063);
      frame(-406+dir*4.68,s*22.87,5.67,2.48,.875);
    }
    for(const x of [-485.36,-327.62])frame(x,s*25.26,2.21,4.36,.304);
    // Flank stairs release the traveller into the shade beside the last gate.
    for(let i=0;i<4;i++)path.box(-205.15,s*(2.24+i*.347),2.91,.37,.11,1.209-i*.156,.937);
    frame(-197.71,s*24.28,2.38,4.91,.476);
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
  // A low timber deck across the moat. Stone abutments take the stringers.
  // Three portals share the limestone landing. The total width and rise
  // are estimated to fit the eastern return above the main pool coping.
  const west=-618,landing=3.56;
  frame(-667,0,21.32,6.1,1.265);
  // Ground-level steps at the outer threshold and cross walks.
  for(let i=0;i<7;i++)path.box(-677.93-i*.442,0,.465,5.86,-.38,1.078-.182*i,.86);
  frame(-630,0,6.8,6.1,1.234);
  frame(west,0,8.48,19.84,landing);
  for(const s of [-1,1]){
    foundations.box(west,s*9.144,9.78,2.4,-.14,6.28,.88);
    wall(west,s*9.113,5.48,2.67,8.037);
    curbs.box(west,s*9.113,5.63,2.82,7.317,7.512,.971);
    const z=s*6.58;
    foundations.box(west,z,4.84,4.3,6.94,8.39,.9);
    curbs.box(west,z,5.14,4.73,7.811,8.021,.97);
    curbs.box(west,z,5.16,4.78,8.22,8.458,.84);
    curbs.box(west,z,4.17,3.98,8.451,8.791,.79);
    for(const dir of [-1,1]){
      const x=west+2.42*dir;
      for(const side of [-1,1]){
        const end=z+side*1.299;
        curbs.box(x,end,.501,.491,landing-.1,6.958,light);
        curbs.box(x,end,.656,.693,landing-.1,4.113,.97);
        curbs.box(x,end,.649,.72,6.421,6.78,.94);
        timber.box(x-dir*.27,end,.41,.615,landing-.02,7.12,[.38,.191,.082]);
      }
      timber.box(x-dir*.1,z,.45,3.41,6.713,6.999,[.35,.181,.081]);
      curbs.box(x,z,.533,3.686,6.958,7.247,light);
    }
    const direction=s;
    const steps=13,length=5.01,dx=length/steps;
    for(let i=0;i<steps;i++){
      const x=west+direction*(4.24+(i+.5)*dx);
      const top=landing-(i+1)*(landing-pathY)/steps;
      const span=s<0?15.29:7.01;
      foundations.box(x,0,dx+.007,span,-.16,top-.12,.94);
      for(let j=0;j<7;j++){
        const w=span/7;
        path.box(x,(j-3)*w,dx+.027,w-.011,top-.17,top,[.92+.076*Math.sin(i+3*j),.94,.97]);
      }
      for(const dir of [-1,1]){
        const z=dir*(span*.5+.32);
        foundations.box(x,z,dx+.004,.73,-.22,top+.51,.77);
        curbs.box(x,z,dx+.01,.78,top+.49,top+.61,.89);
      }
    }
    frame(-627.79,s*5.41,2.14,5.89,1.312);
    frame(-657.66,s*2.15,2.13,1.74,1.54);
    for(let i=0;i<=8;i++){
      const x=-656.36+3.16*i;
      timber.box(x,s*2.33,.249,.23,.49,2.215,.71);
      timber.box(x,s*2.33,.327,.313,2.202,2.286,.91);
      timber.prism(timber.rect(x,s*2.33,.31,.31,2.28),timber.rect(x,s*2.33,.11,.11,2.43),.89);
      if(i<8){
        const edge=s*2.31;
        timber.beam([x,1.961,edge],[x+3.16,2.005,edge],.151,.149,.92);
        timber.beam([x,1.618,edge],[x+3.16,1.608,edge],.094,.096,.76);
      }
    }
  }
  for(const dir of [-1,1]){
    for(const z of [5.26,7.88]){
      curbs.turn(-622.1,z*dir,[[.39,3.55],[.39,3.79],[.29,3.89],[.29,4.164],[.35,4.239],[.23,4.36],[.067,4.62]],1.03,12);
    }
    // A lower return takes each outer passage to the north or south walk.
    frame(-612.95,6.531*dir,2,5.51,landing-.068);
    for(let i=0;i<13;i++){
      const h=landing-.23-.18*i;
      curbs.box(-612.86,(9.31+i*.435)*dir,2.15,.454,0,h,.88);
    }
    frame(-613.03,34.8*dir,2.01,40.93,1.105);
  }
  for(const z of [-2.26,-1.23,0,1.23,2.26])timber.box(-644, z,26.8,.26,.666,1.116,.61);
  for(let i=0;i<86;i++){
    const x=-656.7+i*.305,top=1.293+.007*Math.sin(i*1.72);
    timber.box(x,0,.298,5.07,1.079,top,.786+.19*Math.sin(i*4.725));
    for(const s of [-1,1])if(i%2===0){
      pottery.box(x,1.974*s,.054,.05,top-.01,top+.009,iron);
    }
  }
  // Carve the top arris of each nearby block. Independent corner chips
  // stop a joint from looking like a line painted over the surface.
  const wear=sequence(27466);
  function paver(batch,x,z,w,d,b,y,k){
    if(w<.26||d<.23){
      batch.box(x,z,w,d,b,y,k);
      return;
    }
    const tone=typeof k==='number'?[k,k,k]:k;
    const inset=.011+wear()*.015;
    const start=batch.positions.length/3;
    const corners=[[-1,-1],[1,-1],[1,1],[-1,1]];
    const upper=[],lower=[],bottom=[];
    for(const [i,[a,c]] of corners.entries()){
      const cut=.012+.092*wear()**2;
      for(let dir=0;dir<2;dir++){
        const side=(dir+i)%2;
        const u=(w/2-side*cut),v=(d/2-(1-side)*cut);
        const t=inset*(.57+wear()*.91);
        upper.push([x+a*(u-t),y,z+c*(v-t)]);
        lower.push([x+a*u,y-inset*(.94+.55*wear()),z+c*v]);
        bottom.push([x+a*u,b,z+c*v]);
      }
    }
    for(let i=0;i<8;i++){
      const j=(i+1)%8;
      batch.face(bottom[i],lower[i],lower[j],bottom[j],scale(tone,.384));
      batch.face(lower[i],upper[i],upper[j],lower[j],scale(tone,.734+.223*wear()));
      batch.face(upper[i],[x,y,z],upper[j],null,tone);
      // The centre is worn smooth and catches more light than the edges.
      for(let j=0;j<3;j++){
        batch.colors[batch.colors.length-9+j]*=.886;
        batch.colors[batch.colors.length-3+j]*=.886;
      }
    }
    batch.slabs.push([start,batch.positions.length/3,x,z,wear()*6.283,wear(),wear()]);
  }

  // Independent seam lines on the two halves of the causeway keep the
  // joint rhythm irregular. A narrow central channel is recessed between them.
  foundations.box(-416.89,0,441.78,4.15,-0.52,1.068,0.68);
  canal.box(-416.89,0,441.78,.208,1.05,1.261,.83);
  for(const side of [-1,1]){
    flags.box(-415.675,side*.961,435.35,1.722,1.067,1.224,[.232,.196,.157]);
    for(let i=0;i<2;i++){
      let x=-633.35;
      while(x<-198){
        const len=minEnd(x,.78+rand()*(x< -519?.844:1.22));
        const tone=.699+.327*rand();
        const c=scale([1,.999-.125*rand(),.953-.185*rand()],tone);
        if(len>.029)paver(flags,x+len/2,side*(.531+i*.845),len-.014,.828,1.126,pathY+.009*rand(),c);
        x+=len;
      }
    }
    let x=-633.35;
    while(x<-198){
      const len=minEnd(x,.842+rand()*1.214);
      if(len<.032)break;
      flags.box(x+len/2,side*0.127,len-0.012,0.085,1.108,1.287,0.806);
      paver(flags,x+len/2,side*1.899,len-0.023,0.338,1.05,1.418+0.012*rand(),0.73+0.25*rand());
      flags.box(x+len/2,side*2.015,len-0.018,0.151,0.66,1.17,0.74);
      x+=len;
    }
  }
  function minEnd(x,d){return Math.min(d,-198-x)}
  // Lotus mouldings around a turned stone shaft. The bronze dish folds
  // back down on the inside, leaving a dark pool of oil around the wick.
  for(const x of lampRows){
    for(const side of [-1,1]){
      const z=side*lampOffset,b=1.413,near=x<-548;
      const stone=[.91,.854,.771],gold=[1,.977,.61],lip=[.69,.526,.343];
      const count=near?28:12;
      paver(curbs,x,z,.563,.563,b-.137,b+.055,stone);
      curbs.prism(curbs.rect(x,z,.481,.481,b+.052),
        curbs.rect(x,z,.39,.39,b+.124),.84);
      const rings=[[.197,.12],[.206,.148],[.203,.163],[.167,.184],
        [.163,.207],[.132,.222],[.127,.254],[.10,.291],[.093,.439],
        [.106,.465],[.124,.473],[.124,.492],[.107,.495],[.12,.523],
        [.148,.552],[.193,.577],[.22,.615],[.22,.642],[.199,.656]];
      const profile=near?rings:rings.filter((_,i)=>[0,2,5,7,8,11,14,16,18].includes(i));
      curbs.turn(x,z,profile.map(([r,y])=>[r,b+y]),stone,near?16:9);
      if(near){
        // Raised petals catch the grazing light from either side.
        for(let i=0;i<14;i++){
          const a=i*Math.PI/7;
          const point=(angle,r,y)=>[x+r*Math.cos(angle),b+y,z+r*Math.sin(angle)];
          const base=point(a,.104,.501),tip=point(a,.219,.618);
          const left=point(a-.194,.18,.558),right=point(a+.194,.18,.558);
          const rib=point(a,.207,.551);
          curbs.face(base,left,rib,null,.78);
          curbs.face(left,tip,rib,null,1);
          curbs.face(rib,tip,right,null,.96);
          curbs.face(rib,right,base,null,.76);
        }
      }
      const band=(profile,col)=>pottery.turn(x,z,profile.map(([r,y])=>[r,b+y]),col,count);
      band([[.106,.652],[.126,.666],[.124,.686],[.099,.692],[.097,.715]],gold);
      band([[.076,.705],[.113,.713],[.157,.732],[.191,.758],[.21,.793],
        [.214,.816],[.228,.829],[.226,.841],[.208,.843],[.197,.809],[.181,.791]],warm);
      if(near){
        // Narrow bands have no closing disk so the inside remains hollow.
        pottery.turn(x,z,[[.206,b+.785],[.215,b+.79],[.216,b+.797],[.213,b+.80]],lip,count,false);
        pottery.turn(x,z,[[.222,b+.827],[.231,b+.834],[.229,b+.846],[.207,b+.846],[.205,b+.837]],gold,count,false);
      }
      band([[.186,.782],[.19,.8]],iron);
      band([[.018,.8],[.013,.852]],[.118,.073,.043]);
    }
  }
  for(const [i,[x,z]] of fountains.entries()){
    if(i<4){
      curbs.turn(x,z,[[.87,.0],[.86,.52],[.89,.54],[.88,.65],[.72,.66],[.60,.74]],.8,24);
      pottery.turn(x,z,[[.29,.74],[.24,.79],[.19,.8]],.96,18);
      pottery.turn(x,z,[[.119,.8],[.111,.822],[.053,.819],[.05,.814]],.61,18);
      pottery.turn(x,z,[[.05,.813],[.05,.815]],iron,12);
      continue;
    }
    const {edge,height:h,perforations,radius}=pressureStone;
    const ring=(u,v,r,n)=>Array.from({length:n},(_,j)=>{
      const a=j*2*Math.PI/n;
      return new Vector2(u+r*Math.sin(a),v-r*Math.cos(a));
    });
    const rim=ring(0,0,edge,52);
    const holes=Array.from({length:perforations},(_,j)=>ring(...opening(j),radius,14).reverse());
    const all=[...rim,...holes.flat()];
    const pt=(v,y=h)=>[x+v.x,y,z+v.y];
    for(const [a,b,c] of ShapeUtils.triangulateShape(rim,holes)){
      curbs.face(pt(all[a]),pt(all[c]),pt(all[b]),null,[.967,.947,.882]);
    }
    curbs.turn(x,z,[[.642,.07],[.645,.478],[.659,.531],[edge,h]],.94,52,false);
    for(const wall of holes)for(const [j,a] of wall.entries()){
      const b=wall[(j+1)%wall.length];
      curbs.face(pt(a,h-.098),pt(a),pt(b),pt(b,h-.098),.29);
    }
    // A projecting surround feeds a narrow channel into the deeper pool.
    for(const dir of [-1,1]){
      const zz=z+dir*1.617;
      foundations.box(x,zz,3.98,.368,-.17,.668,.88);
      curbs.box(x,zz,4.08,.389,.639,.773,.72);
      for(const side of [-1,1]){
        curbs.box(x+side*1.79,z+dir*1.077,.392,.722,.284,.689,.84);
      }
    }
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
  add('Boulder garden and bathing rock',gardenRock(),0xd3c5b7,'carved','base');
  add('Timber bridge and side portals',timber.finish('plaster'),0x8e5a36,'timber');
  add('Ramparts and foundations',foundations.finish(true),0xe3c7ac,'masonry');
  add('Sandstone causeway',path.finish('stone'),0xfff0d7,'road');
  add('Causeway flagstones',flags.finish('stone'),0xffefda,'slab');
  add('Carved coping and steps',curbs.finish('stone'),0xedd7b8,'road');
  add('Pavilion timbers and columns',walls.finish('plaster'),0xffffff,'plaster','palace');
  add('Pavilion roof tiles',roofs.finish('tile'),0xffffff,'tile','palace');
  const pots=add('Lamp bowls and spouts',pottery.finish(),0x956a44,'bronze');
  pots.material.roughness=0.43;pots.material.metalness=0.42;
  add('Runnel',canal.finish(),0x566354,'runnel').material.roughness=0.38;
  add('Garden lawns',lawn.finish('lawn'),0x98a75f,'grass');
  const water=add('Garden water',basins.finish(),0x436a68,'water');
  water.material.side=DoubleSide;water.material.roughness=0.25;
  return court;
}
