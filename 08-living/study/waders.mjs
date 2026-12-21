import {poolY} from './garden.mjs';
import {reservoirLevel} from './platforms.mjs';

const {sin,cos,hypot,PI,min,max,atan2,abs}=Math;
const clamp=t=>max(0,min(1,t));
const ease=t=>{t=clamp(t);return t*t*(3-2*t)};
const wrap=x=>atan2(sin(x),cos(x));
const turn=(a,b,t)=>a+wrap(b-a)*t;
const mix=(a,b,t)=>a+t*(b-a);

// Pairs of real footholds. The third number is the facing direction.
// The arc bows over the water so a departure never follows the walker.
export function feedingSites(world){
  function sill(x,z,yaw){
    const y=world.floorAt(x,z,2.52,0);
    return {x,y,z,yaw,level:poolY};
  }
  function shore(z,yaw){
    // Use the surface of the actual valley mesh. The contour shifts by
    // almost a metre between the two terrain resolutions.
    let lo=-735,hi=-714;
    for(let i=0;i<18;i++){
      const x=(lo+hi)*.5;
      if(world.floorAt(x,z,0,0)<reservoirLevel-.077)lo=x;else hi=x;
    }
    const p=sill((lo+hi)*.5,z,yaw);
    p.level=reservoirLevel;return p;
  }
  return [
    [sill(-598.34,1.907,1.96),sill(-588.74,1.914,1.201),3.7],
    [sill(-575.331,8.981,3.728),sill(-584.377,1.906,1.032),-2.85],
    [sill(-575.329,-6.186,-2.16),sill(-589.998,-1.906,-1.14),4.91],
    [sill(-443.84,-4.019,-.814),sill(-431.15,-4.016,-2.418),-3.09],
    [sill(-260.113,-48.304,-.879),sill(-264.995,-56.78,.212),2.79],
    [sill(-261.85,54.835,.27),sill(-251.235,46.533,2.035),3.12],
    [shore(-18.407,-2.572),shore(-31.64,2.596),-3.2]
  ];
}

export function newWader(pair,id){
  const [a,b]=pair;
  const length=hypot(a.x-b.x,a.z-b.z);
  const duration=length/5.79+.483;
  return {pair,id,side:0,age:id*1.593,calm:0,alarm:0,dip:0,seen:false,
    startled:false,leap:null,pose:{},...a,length,duration,
    beats:Math.round(3.43*duration+1),bend:pair[2]};
}

// A compression and upstroke precede lift-off. Angular velocity at the
// wrists lags the shoulder. Feet open again before they meet the water.
export function fly(w,t){
  const {pair,side,bend,duration,beats,length}=w;
  const a=pair[side],b=pair[1-side],p=w.pose;
  const x=b.x-a.x,z=b.z-a.z,sign=side?-1:1;
  const k=clamp(t/duration),u=.397*k+.603*ease(k),arc=4*u*(1-u),swing=sign*bend/length;
  const slope=4*(1-2*u)*swing;
  const course=atan2(z+x*slope,x-z*slope);
  const l=t/duration;
  const forward=ease((t+.355)/.406),land=ease((t-duration+.049)/.478);
  w.yaw=turn(turn(a.yaw,course,forward),b.yaw,land);
  w.x=a.x+u*x-z*swing*arc;w.z=a.z+u*z+x*swing*arc;
  const flap=(t+.08)/(duration+.194)*beats*2*PI;
  const height=1.043+.078*length;
  const arcY=4*k*(1-k);
  w.y=mix(a.y,b.y,ease(k))+height*arcY-.037*sin(flap)*arcY;
  p.air=ease(t/.45)*ease((duration-t)/.442);
  p.spread=ease((t+.213)/.269)*ease((duration+.317-t)/.326);
  p.squat=.79*ease((t+.276)/.173)*ease((.057-t)/.165)+
    .67*ease((t-duration+.086)/.164)*ease((duration+.266-t)/.19);
  p.lean=.293*sin(2*PI*clamp(l))+.34*ease((t-duration+.55)/.49)*ease((duration+.34-t)/.34);
  p.alert=.416*(1-p.air)*ease((duration+.52-t)/.436);
  p.turn=.03*sin(l*PI);p.dip=0;
  p.beat=.22+.836*sin(flap)*(.76+.24*cos(PI*k)**2)+.32*(1-p.air);
  p.flex=-.35*cos(flap)+.053;p.bank=.178*arcY*Math.sign(swing);
  return t>=duration+.54;
}

export function advanceBird(w,dt,player,onHit){
  w.age+=dt;
  const p=w.pose,a=w.pair[w.side];
  p.t=w.age;
  p.water=w.level-a.y;
  if(w.leap!==null){
    const old=w.leap;
    w.leap+=dt;
    const finished=fly(w,w.leap);
    if((old<0&&w.leap>=0)||(old<w.duration&&w.leap>=w.duration)){
      const foot=w.pair[old<0?w.side:1-w.side];
      if(w.level-foot.y>-.025)onHit(foot.x,foot.z,w.level,.52,0,0,.68);
    }
    if(finished){
      w.side=1-w.side;Object.assign(w,w.pair[w.side]);
      w.leap=null;w.calm=w.alarm=0;w.startled=false;
    }
    return;
  }
  const d=player?hypot(w.x-player.x,w.z-player.z,max(0,abs(w.y-player.y)-1)):100;
  const risk=player?.crouched?1.08:player?.speed>2.2?4.7:a.y>w.level?3.24:2.046;
  const threat=player&&d<risk&&(player.speed>.2||d<1.01);
  w.calm+=dt;
  const home=w.pair[0];
  const returning=w.side===1&&w.calm>19&&(!player||hypot(player.x-home.x,player.z-home.z)>4.65);
  w.alarm+=((threat||w.startled?1:ease((4.8-d)*.36)*.661)-w.alarm)*min(1,dt*11);
  const alert=w.alarm;
  const period=8.278+(w.id%4)*1.363;
  const phase=(w.age+period-.536)%period;
  const strike=phase-2.58;
  const diving=p.water>.01&&p.water<.159&&w.calm>.825;
  const dip=diving?ease((strike+.36)/.331)*ease((.508-strike)/.457):0;
  p.dip=dip;
  p.alert=(1-p.dip)*(alert+.236*ease(.5+.5*sin(w.age*1.314))*(1-alert));
  const idle=.254*sin(w.age*1.58)+.166*sin(w.age*3.07+.538);
  const gaze=player?wrap(atan2(player.z-w.z,player.x-w.x)-w.yaw):0;
  p.turn=(1-p.dip)*mix(idle,max(-.78,min(.78,gaze)),alert);
  p.air=p.beat=p.spread=p.flex=p.bank=p.squat=p.lean=0;
  if(dt>0&&(w.startled||threat||returning)&&w.calm>.35&&p.dip<.2){
    w.leap=-.376;
    w.startled=false;
  }
}
