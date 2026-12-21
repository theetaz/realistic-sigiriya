// The site plan is north up with the gate on its centre line. See Cooray,
// figures 2.26, 2.28, 3.6–7 and 5.37. The profiles are fitted to photographs.
// Heights and the interior behind the visible flights remain estimates.
const {sin,cos,PI,abs}=Math;
const base=120.15,axis=1;
const marble=[.98,.916,.796],warm=[.816,.691,.535],soil=[.783,.547,.36];
const tint=(colour,s)=>colour.map(v=>v*s);
const rows=[-151,-141,-131];
export const lampOffset=8.54;
const bowls=rows.flatMap(z=>[-1,1].map(side=>[axis+lampOffset*side,z]));
export const northWicks=bowls.flatMap(([x,z])=>
  Array.from({length:5},(_,i)=>{
    const a=2*PI*i/5;
    return [x+.352*sin(a),121.464,z-.352*cos(a)];
  }));

export const foreStair=[
  [axis,120.234,-118],[axis,121.899,-115.31],[axis,121.899,-114.49],
  [axis,124.179,-110.824],[axis,124.179,-110.24],[axis,126.214,-106.642],
  [axis,126.214,-105.93],[axis,127.6,-102]
];

function terrace(brick,earth,trim){
  brick.terrace(axis,-125.6,32,64,base-.052,10.8);
  // A warm trodden surface with lower contrast away from the stairs.
  const tone=(x,z)=>{
    const k=sin(x*1.77+z*.44)*sin(z*.72)-.71*cos(z*.41-x*.79);
    const path=Math.min(1,Math.hypot(x-axis,Math.max(0,z+114))*.133);
    return tint(soil,.995+.089*k+.263*(1-path));
  };
  for(let i=0;i<32;i++)for(let j=0;j<64;j++){
    const x=i-15,z=-157.6+j;
    const a=[x,base,z],b=[x,base,z+1],c=[x+1,base,z+1],d=[x+1,base,z];
    earth.face(a,b,c,d);
    const colours=[...tone(x,z),...tone(x,z+1),...tone(x+1,z+1),...tone(x,z),...tone(x+1,z+1),...tone(x+1,z)];
    for(let i=0;i<18;i++)earth.colors[earth.colors.length-18+i]=colours[i];
  }
  for(const s of [-1,1]){
    const x=axis+15.73*s;
    brick.box(x,-129.96,.546,55.25,120.05,120.996);
    for(let i=0;i<30;i++){
      const z=-156.674+i*1.841;
      trim.box(x,z,.647,1.836,120.969,121.102,tint(warm,.83+.14*sin(i*7)));
    }
  }
  for(const z of [-157.347,-93.83]){
    brick.box(axis,z,31.6,.55,120.05,121.033);
    for(let i=0;i<18;i++){
      trim.box(axis+(i-8.5)*1.744,z,1.735,.662,121.004,121.13,warm);
    }
  }
  // Conjectural light sources sit well to the sides, outside the U.
  for(const [x,z]of bowls){
    brick.box(x,z,.897,.897,120.107,120.476,.856);
    trim.turn(x,z,[[.472,120.462],[.46,120.538],[.31,120.593],[.294,120.641],
      [.179,120.715],[.181,120.951],[.223,121.014],[.221,121.065],[.325,121.137],
      [.358,121.213],[.313,121.24]],warm,18);
    trim.turn(x,z,[[.262,121.226],[.347,121.293],[.401,121.372],[.419,121.403],
      [.351,121.423],[.274,121.349]],[.646,.401,.21],26);
    trim.turn(x,z,[[.312,121.358],[.318,121.38]],[.129,.068,.024],22);
  }
  for(const [x,y,z]of northWicks){
    trim.turn(x,z,[[.027,y-.058],[.041,y-.031],[.043,y-.021],[.033,y-.018]],[.566,.313,.163],9);
    trim.turn(x,z,[[.02,y-.02],[.017,y]],[.087,.049,.026],9);
  }
}

// A raised U-shaped brick foundation, open on the lion side. Three sets
// of small steps lead up from the court as in the overhead view in fig. 3.7.
function enclosure(brick,lime){
  const level=120.738;
  const wall=(x,z,w,d)=>{
    brick.box(x,z,w,d,120.106,level-.099,.945);
    brick.box(x,z,w+.041,d+.041,level-.131,level-.061,1.076);
    const along=w>d,long=along?w:d,n=Math.ceil(long/.68);
    for(let i=0;i<n;++i){
      const offset=long*((i+.5)/n-.5);
      brick.box(x+(along?offset:0),z+(along?0:offset),along?long/n-.007:w,
        along?d:long/n-.007,level-.077,level+.005*sin(4*i),.76+.113*sin(i*2.83));
    }
  };
  const entry=(x,z,dx,dz,both=false)=>{
    for(const dir of both?[-1,1]:[1]){
      for(let j=0;j<3;j++){
        const d=dir*(.904+j*.312),y=level-.196*j;
        lime.box(x+dx*d,z+dz*d,dx?.309:1.415,dz?.309:1.415,base-.022,y,tint(warm,.753+.08*j));
      }
      for(const s of [-1,1]){
        const u=x+s*.837*dz,v=z+s*.837*dx;
        brick.beam([u+.702*dir*dx,level+.21,v+.702*dir*dz],[u+1.768*dir*dx,base+.231,v+1.768*dir*dz],.246,.828,.819);
      }
    }
  };
  for(const s of [-1,1]){
    const x=axis+s*6.129;
    wall(x,-124.386,1.48,6.182);
    wall(axis+3.915*s,-128.245,5.91,1.526);
    entry(x,-122.615,-s,0);
  }
  wall(axis,-128.245,1.901,1.526);
  entry(axis,-128.245,0,1,true);
}

// Each toe flows into the larger knuckled mass. A projecting, pointed claw
// returns into two narrow plaster rolls. The outer joint fades into the haunch.
function paw(lime,side){
  const x=axis+side*3.505,y=120.437,z=-115.862;
  const stucco=[.882,.731,.53],nail=[.51,.376,.26];
  lime.box(x,-113.67,4.291,4.802,120.036,y-.081,[.487,.365,.274]);
  for(let i=0;i<4;i++)lime.box(x+(i-1.5)*1.084,-113.673,1.08,4.836,
    y-.094,y+.008,tint(warm,.852+.048*cos(i*3.15)));
  const skin=(cx,cz,sections,colour)=>lime.arch(cx,y,cz,
    sections.map(([d,w,h,dx,k])=>[d,w,h,dx*side,k]),colour);
  skin(x,z,[[1.066,1.478,.716,0,.61],[1.637,1.793,1.288,.018,.76],
    [2.223,1.911,1.832,.044,.899],[2.948,1.998,2.336,.066,1.001],
    [3.586,1.908,2.727,.042,1.019],[4.04,1.704,2.932,-.012,1.017],
    [4.625,1.373,2.961,-.129,.956],[5.344,1.129,2.628,-.14,.86]],stucco);
  for(let j=-1;j<=1;j++){
    const t=x+side*j*1.319,front=z+.101*j*j+.024*j;
    const k=1-.056*j*j-.021*j;
    // The grooves below the two rolls stay dark even in diffuse light.
    skin(t,front,[[0,.039,.037,-.121,.424],[.034,.095,.173,-.113,.786],
      [.105,.147,.374,-.087,.968],[.192,.21,.576,-.055,1.083],
      [.343,.265,.721,-.034,1.078],[.52,.331,.839,-.017,.827],
      [.604,.372,.871,-.01,.537],[.666,.404,.891,0,.389],
      [.75,.449,.91,0,.537],[.833,.48,.929,0,.727]].map(
        ([d,w,h,dx,a])=>[d,w,h*k,dx-j*d*.031,a]),nail);
    skin(t,front,[[.662,.383,.852,0,.293],[.653,.433,.938,0,.531],
      [.638,.469,.972,0,.884],[.653,.497,1.012,0,.784],
      [.693,.519,1.026,0,.452],[.657,.558,1.061,0,.778],
      [.591,.607,1.106,0,.947],[.654,.648,1.174,0,1.072],
      [1.223,.696,1.339,0,1.093],[1.655,.714,1.59,0,1.068],
      [2.042,.723,1.776,0,.943],[2.501,.747,2.084,0,1.002],
      [2.985,.774,2.328,.017,1.036],[3.507,.814,2.48,.027,.93],
      [4.071,.729,2.538,.033,.913],[4.38,.644,2.417,.025,.78]].map(
        ([d,w,h,dx,a])=>[d,w,h*k,dx-j*d*(.019+.013*d),a]),stucco);
  }
  skin(x+side*1.872,z,[[2.139,.101,.371,.12,.646],[2.57,.246,.713,.082,.92],
    [3.19,.429,1.041,-.028,.897],[3.698,.503,1.298,-.17,.944],
    [4.169,.611,1.355,-.361,.833]],stucco);
}

// Ruled sections around the curved breast of the stair house. Each row
// follows an offset brick course back towards the rock. The two sides
// leave an uninterrupted passage even under the proposed reconstruction.
function retainingWall(brick,side){
  const plan=[
    [1.923,-112.719,4.29],[2.369,-112.548,4.275],[3.26,-112.474,4.214],
    [4.123,-112.427,4.103],[4.934,-112.216,3.951],[5.59,-112.009,3.694],
    [6.369,-111.79,3.497],[6.901,-111.501,3.321],[7.344,-111.093,3.19],
    [7.651,-110.654,3.018],[7.917,-110.119,2.913],[8.166,-109.72,2.809],
    [8.52,-109.376,2.731],[8.959,-109.122,2.662],[9.461,-108.94,2.563],
    [10.011,-108.849,2.499],[11.253,-108.851,2.363],[12.177,-108.84,2.314]
  ];
  const surface=(k,t)=>{
    const [x,z,h]=plan[k];
    const adjust=.026*sin(3.21*x+t*9.1);
    const y=base+h*(1-Math.pow(1-t,2.05))+.79*t+adjust;
    const retreat=(.104*t+.479*t*t+.196*t*t*t)*(1+x*.053);
    return [axis+side*x,y-.147,z+retreat];
  };
  const face=(a,b,c,d,k)=>side>0?brick.face(a,b,c,d,k):d?brick.face(d,c,b,a,k):brick.face(c,b,a,null,k);
  for(let i=0;i<plan.length-1;i++){
    for(let j=0;j<12;j++){
      const left=surface(i,j/12),right=surface(i+1,j/12);
      const upper=surface(i,(j+1)/12),outer=surface(i+1,(j+1)/12);
      face(left,upper,outer,right,.938-.135*(1-j/12)**2+.036*cos(j*.64+.7*i));
    }
    const rear=k=>[axis+side*plan[k][0],126.77-plan[k][0]*.138,-100.041];
    const top=surface(i,1),next=surface(i+1,1);
    face(top,rear(i),rear(i+1),next,.821);
    const a=rear(i),b=rear(i+1);
    face(a,[a[0],120.034,a[2]],[b[0],120.034,b[2]],b,.701);
  }
  for(const i of [0,plan.length-1]){
    const x=axis+side*plan[i][0],heel=[x,120.012,-100.041];
    const cap=[x,126.77-plan[i][0]*.138,-100.041];
    const rim=[...Array.from({length:13},(_,j)=>surface(i,j/12)),cap];
    for(let j=1;j<rim.length;j++){
      const [a,b]=i!==0?[rim[j-1],rim[j]]:[rim[j],rim[j-1]];
      face(heel,a,b,null,.837);
    }
  }
}

// Slender inboard cheek walls widen towards the forepaws. The near
// ends are battered on two axes and rounded over above the first landing.
function cheek(brick,side){
  const inner=.868;
  const front=[
    [120.112,2.035,-115.31],[121.258,2.018,-115.31],[121.95,1.947,-115.23],
    [122.777,1.905,-115.113],[123.761,1.833,-114.939],[124.679,1.746,-114.737],
    [125.615,1.593,-114.497],[126.043,1.483,-114.337],[126.218,1.436,-114.192],
    [126.306,1.362,-113.991]
  ];
  const section=([y,w,z])=>[
    [inner,-102.054],[inner,z+.069],[inner+.089,z],
    [w-.168,z+.007],[w-.054,z+.093],[w,z+.285],
    [w+.157,z+.85],[w+.39,z+1.328],[w+.577,z+2.06],
    [w+.832,z+2.356],[w+1.013,z+3.508],[w+.926,-102.046]
  ].map(([x,depth],i)=>[axis+side*x,y+(i>=9?Math.max(0,y-124)*.037*(i-9):0),depth]);
  const face=(a,b,c,d,k)=>side>0?brick.face(a,b,c,d,k):d?brick.face(d,c,b,a,k):brick.face(c,b,a,null,k);
  let high=section(front[0]);
  for(let i=1;i<front.length;i++){
    const low=high;high=section(front[i]);
    for(let j=0;j<low.length;j++){
      const n=(j+1)%low.length;
      face(low[j],high[j],high[n],low[n],j===0?.825:.938+.037*sin(i*.66+j*.77));
    }
  }
  for(let i=2;i<high.length-1;i++)face(high[0],high[i+1],high[i],null,.949);
  face(high[0],high[2],high[1],null,1);
  // Raised back section kept below the first turn of the upper stair.
  brick.box(axis+side*1.582,-105.776,1.433,7.525,125.76,128.452,.9);
  brick.prism(brick.rect(axis+side*1.605,-109.954,1.477,1.013,126.041),
              brick.rect(axis+side*1.582,-109.411,1.403,.376,128.452),.868);
}

function stair(brick,lime){
  // The small curved stone before the first riser.
  const point=(i,y)=>[axis+.924*cos(i*PI/28),y,-117.976-.619*sin(i*PI/28)];
  const centre=[axis,120.234,-117.969];
  for(let i=0;i<28;i++){
    const a=point(i,120.234),b=point(i+1,120.234);
    lime.face(centre,a,b,null,warm);
    lime.face(a,point(i,120.073),point(i+1,120.073),b,tint(warm,.728));
  }
  for(let i=1;i<foreStair.length;i++){
    const [x,a,start]=foreStair[i-1],[,b,end]=foreStair[i];
    const n=[0,9,1,12,1,11,1,7][i],d=(end-start)/n;
    brick.box(x,(start+end)/2,1.853,end-start,120.094,a-.086+(i===1?.027:0),.715);
    for(let j=0;j<n;j++){
      const z=start+j*d,y=a+(b-a)*(j+1)/n;
      const shade=.91+.047*sin(i*1.991+j*2.445);
      const width=i===1?1.879:1.757;
      // Seat the final nose under the first transverse stringer.
      const bed=d+(i===foreStair.length-1&&j===n-1?.068:0);
      lime.box(x,z+bed*.5,width,bed-.003,a-.101,y-.06,tint(marble,shade*.812));
      lime.stepCap([x,y,z],[x,y,z+bed],width,tint(marble,shade),0);
    }
  }
  for(const s of [-1,1]){
    const x=axis+s*1.124;
    const a=[x,120.612,-118.175],b=[x,122.04,-115.214];
    brick.beam(a,b,.451,1.95,.888);
    lime.beam(a,b,.412,.218,warm,0,.056);
    lime.box(x,-118.004,.418,.341,120.103,120.641,tint(warm,.79));
    lime.arch(x,120.633,-118.172,[[0,.186,.08,0,.854],[.043,.207,.142,0,.951],
      [.127,.207,.184,0,1.033],[.316,.206,.161,0,1],[.438,.204,.123,0,.934]],warm);
    brick.box(axis+s*1.441,-116.234,.29,2.222,120.101,120.445,.781);
  }
}

export function staircaseHouse(brick,trim,earth,lime){
  terrace(brick,earth,trim);
  enclosure(brick,lime);
  for(const side of [-1,1]){
    retainingWall(brick,side);
    cheek(brick,side);
    paw(lime,side);
  }
  stair(brick,lime);
}
