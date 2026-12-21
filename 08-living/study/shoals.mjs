import {poolY} from './garden.mjs';
import {reservoirLevel} from './platforms.mjs';
import {sequence} from './trees.mjs';

const {min,max,sin,cos,hypot,atan2,abs,PI}=Math;

// The long axes run between submerged treads, clear of the dry risers,
// fountain drums, planters and the raised bed of the island causeway.
// x, z, half width, half depth, school size. Units are metres.
const pools=[
  [-577.42,7.63,1.31,1.17,16],[-577.55,-7.59,1.39,1.2,12],
  [-538.51,7.52,1.42,1.21,12],[-538.57,-7.52,1.36,1.22,10],
  [-599.86,3.54,1.42,.95,13],[-592.57,-3.63,1.64,.98,14],
  [-587.36,3.93,1.45,1.23,11],[-526.88,-3.61,1.58,.99,12],
  [-451.5,5.51,1.45,1.17,13],[-436.8,-5.7,1.59,1.17,12],
  [-479.3,15.11,1.48,1.36,11],[-477.7,-14.53,1.78,1.29,11],
  [-582,50.77,1.32,1,13],[-534,-50.82,1.46,1.07,12],
  [-262.61,-58.72,1.29,1.8,14],[-259.4,-50.54,.99,1.16,16],
  [-251.41,-47.27,1.47,1.08,11],[-259.22,55.94,1.26,1.25,14],
  [-726.32,-19.58,1.11,1.3,15]
];

// Suggest a view only when the walker is already facing into a shoal's
// patch. Never track a moving animal or override the controls afterwards.
export function watchShoal(actor){
  let nearest=3.35,view;
  for(const [x,z] of pools){
    const dx=x-actor.x,dz=z-actor.z,d=hypot(dx,dz);
    const bearing=atan2(dz,dx)-actor.yaw,turn=atan2(sin(bearing),cos(bearing));
    if(abs(turn)>1.16||d<.39||d>=nearest)continue;
    nearest=d;
    view={turn,pitch:-atan2(1.02-actor.wet,d)-.076};
  }
  return view;
}

export function newShoals(){
  return pools.map(([x,z,rx,rz,count],id)=>{
    const random=sequence(663485+id*173);
    const water=x< -680?reservoirLevel:poolY;
    const fish=Array.from({length:count},(_,i)=>{
      const phi=i*2.39996+id*1.73,r=.16+.55*Math.sqrt(i/count);
      const yaw=.73+id*2.06+random()*1.25;
      const length=.085+.042*random(),depth=.076+.049*random();
      return {x:x+cos(phi)*r*rx*.84,z:z+sin(phi)*r*rz*.83,
        length,depth,base:depth,seed:random()*6.28,turn:0,
        phase:random()*6.28,yaw,speed:.139,burst:0,dx:0,dz:0};
    });
    return {x,z,rx,rz,water,fish,age:0,seed:id*2.51};
  });
}

// A step sends the closest fish away first. The stimulus decays in time,
// then each member turns back towards its own patch of the shoal.
export function startle(s,x,z,strength=1){
  if((x-s.x)**2+(z-s.z)**2>21)return;
  for(const f of s.fish){
    const dx=f.x-x,dz=f.z-z,r=hypot(dx,dz);
    const push=min(1.34,max(0,1.28-r*.599)*strength);
    if(push<=f.burst)continue;
    const a=atan2(dz,dx)+sin(f.seed*3.1)*.36;
    f.burst=push;f.dx=cos(a);f.dz=sin(a);
  }
}

export function swim(s,dt){
  s.age+=dt;
  const t=s.age,k=s.seed;
  const hx=s.x+s.rx*(.27*sin(k+.37*t)+.104*cos(k+.79*t));
  const hz=s.z+s.rz*(.33*cos(.27*t-k)+.13*sin(1.31*k+.56*t));
  for(const f of s.fish){
    const p=f.seed;
    let u=hx-f.x+.35*sin(p+.41*t)+.117*cos(t*.81-p);
    let v=hz-f.z+.325*cos(p+.52*t)+.13*sin(t*.73+p);
    for(const g of s.fish){
      if(g===f)continue;
      const dx=f.x-g.x,dz=f.z-g.z,d2=dx*dx+dz*dz;
      if(d2<.041){
        const repel=(.041-d2)*.82/(.002+d2);
        u+=dx*repel;v+=dz*repel;
      }
    }
    const rush=f.burst;
    u+=f.dx*3.3*rush;v+=f.dz*3.3*rush;
    // Turn inward before reaching the edge, including after a fast dart.
    let x=(f.x-s.x)/s.rx,z=(f.z-s.z)/s.rz;
    const rim=max(0,x*x+z*z-.496)*22;
    u-=rim*x/s.rx;v-=rim*z/s.rz;
    const diff=atan2(v,u)-f.yaw;
    const limit=2.61+13.8*rush+rim;
    const turn=max(-limit,min(limit,atan2(sin(diff),cos(diff))*(3.74+16*rush)));
    f.turn+=(turn-f.turn)*min(1,dt*13);
    f.yaw+=turn*dt;
    const speed=.053+.052*(1+sin(1.73*t+.81*p))+.073*min(1,hypot(u,v))+.913*rush;
    f.speed+=(speed-f.speed)*min(1,dt*(rush>.1?23:6.25));
    f.depth+=(f.base+.018*sin(p+t*1.25)+.045*rush-f.depth)*min(1,dt*3.4);
    f.phase+=dt*(8.1+f.speed*29);
    f.burst=max(0,rush-dt*(.33+.92*rush));
    x+=cos(f.yaw)*f.speed*dt/s.rx;
    z+=sin(f.yaw)*f.speed*dt/s.rz;
    const stretch=max(1,hypot(x,z));
    f.x=s.x+s.rx*x/stretch;
    f.z=s.z+s.rz*z/stretch;
    if(abs(f.yaw)>8*PI)f.yaw-=Math.sign(f.yaw)*8*PI;
  }
  // Heading alone cannot resolve a head-on encounter during a dart.
  // Separate nearby bodies in the horizontal plane. Fish swimming at
  // different depths can still cross above one another.
  for(let i=1;i<s.fish.length;i++)for(let j=0;j<i;j++){
    const a=s.fish[i],b=s.fish[j];
    const x=a.x-b.x,z=a.z-b.z,h=a.depth-b.depth,d=x*x+z*z;
    const target=.33*(a.length+b.length),clearance=target*target-h*h*2.7;
    if(d>=clearance)continue;
    const gain=.505*(Math.sqrt(clearance/max(d,1e-10))-1);
    a.x+=x*gain;a.z+=z*gain;b.x-=x*gain;b.z-=z*gain;
  }
  for(const f of s.fish){
    const x=f.x-s.x,z=f.z-s.z;
    const stretch=hypot(x/s.rx,z/s.rz);
    if(stretch>1){f.x=s.x+x/stretch;f.z=s.z+z/stretch}
  }
}
