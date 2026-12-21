import {tr} from './language.mjs';
import {fountains,falls} from './garden.mjs';
import {sequence} from './trees.mjs';

// Fade the exterior over the depth of a doorway. Use the same walls and
// mat outlines as the room meshes, excluding the open-sided stone seat.
export function acoustics(rooms,p){
  for(const room of rooms){
    const {x,z,half,depth,base,rug}=room;
    if(!rug||Math.abs(base-p.y)>1.1)continue;
    const edge=Math.min(half-Math.abs(x-p.x),depth-Math.abs(z-p.z));
    if(edge<=-.81)continue;
    const a=Math.min(1,(edge+.81)/1.87);
    const carpet=Math.abs(p.x-rug.x)<rug.w*.5&&Math.abs(p.z-rug.z)<rug.d*.5;
    return {room,shelter:a*a*(3-2*a),carpet};
  }
  return {shelter:0,carpet:false};
}

// Optional synthesised sound. No downloads, microphone or automatic playback.
export function soundscape(button,rooms){
  const Engine=window.AudioContext||window.webkitAudioContext;
  if(!Engine)button.hidden=true;
  const rand=sequence(19235),near=[...fountains,...falls.z.map(z=>[falls.x,z])];
  let ctx,bus,noise,water,wind,pan,outside,step=0,running=false,muted=true;
  function gain(out,volume=1){
    const g=ctx.createGain();g.gain.value=volume;g.connect(out);return g;
  }
  function filter(out,type,freq,q){
    const b=ctx.createBiquadFilter();b.type=type;
    b.frequency.value=freq;b.Q.value=q;if(out)b.connect(out);return b;
  }
  function rustle(out,rate=1,seconds=0){
    const s=ctx.createBufferSource();
    s.buffer=noise;s.loop=!seconds;s.playbackRate.value=rate;s.connect(out);
    if(seconds)s.start(0,rand()*3,seconds);
    else s.start(0,rand()*4);
  }
  function create(){
    ctx=new Engine();
    noise=ctx.createBuffer(1,Math.floor(ctx.sampleRate*5.31),ctx.sampleRate);
    const data=noise.getChannelData(0);
    for(let i=0;i<data.length;i++)data[i]=rand()*2-1;
    bus=gain(ctx.destination,0);
    outside=filter(bus,'lowpass',12100,.648);
    wind=gain(outside,.064);
    const gust=filter(wind,'lowpass',474,.86);
    rustle(gust,.78);
    const wobble=ctx.createOscillator();
    wobble.frequency.value=.13;
    wobble.connect(gain(gust.frequency,156));wobble.start();
    rustle(filter(gain(outside,.014),'bandpass',2246,.54),.44);
    pan=ctx.createStereoPanner();pan.connect(outside);
    water=gain(pan,0);
    rustle(filter(water,'bandpass',1552,.64),.91);
    rustle(filter(water,'lowpass',631,1.18),1.04);
  }
  // Four first reflections. Mirror the foot at each wall and subtract the
  // direct foot-to-ear path. Sample once at impact to avoid pitch slides.
  function reflections(source,p,{room,shelter,carpet}){
    if(!room||shelter<.05)return;
    const {x,z,depth,half}=room;
    const scatter=filter(null,'lowpass',carpet?812:2710,.62);
    source.connect(scatter);
    for(const sign of [-1,1]){
      const tap=(distance,side)=>{
        const travel=Math.hypot(2*distance,1.58);
        const delay=ctx.createDelay(.13),place=ctx.createStereoPanner();
        delay.delayTime.value=(travel-1.58)/343;
        place.pan.value=.787*side;
        scatter.connect(delay);delay.connect(place);
        place.connect(gain(bus,shelter*(carpet?.28:.64)/(1+travel*.65)));
      };
      tap(half+sign*(x-p.x),-sign*Math.sin(p.yaw));
      tap(depth+sign*(z-p.z),sign*Math.cos(p.yaw));
    }
  }
  function foot(p,space){
    const wet=p.wet>.025,soft=['Garden lawns','plain','02 · Hill'].includes(p.surface);
    const hollow=p.surface==='Timber bridge and side portals';
    const felt=space.carpet;
    const clock=ctx.currentTime,volume=wet?.137:felt?.066:soft?.082:.112;
    const g=gain(bus,.0001);
    reflections(g,p,space);
    g.gain.setValueAtTime(.0001,clock);
    g.gain.exponentialRampToValueAtTime(volume*p.impact,clock+(felt?.022:.013));
    g.gain.exponentialRampToValueAtTime(.0001,clock+(wet?.36:felt?.142:.198));
    rustle(filter(g,'lowpass',wet?1689:felt?342:soft?945:536+rand()*172,.84),.87+rand()*.16,.47);
    const toe=ctx.createOscillator();toe.frequency.value=wet?155:hollow?178:93+12*rand();
    toe.frequency.setValueAtTime(toe.frequency.value,clock);
    toe.frequency.exponentialRampToValueAtTime(47,clock+.093);
    toe.connect(gain(g,felt?.079:soft?.127:hollow?.387:.264));toe.start();toe.stop(clock+.202);
    rustle(filter(gain(g,felt?.162:soft?.494:.27),'bandpass',wet?3310:felt?1104:soft?3204:1893,.74),1,.21);
  }
  function nearby(p,x,z,power,wing=false){
    if(!running)return;
    const d=Math.hypot(x-p.x,z-p.z),strength=power/(1+.24*d*d);
    if(strength<.013||Math.abs(p.y)>8)return;
    const clock=ctx.currentTime,side=ctx.createStereoPanner();
    side.connect(bus);side.pan.value=.85*Math.sin(Math.atan2(z-p.z,x-p.x)-p.yaw);
    const g=gain(side,.0001);
    if(wing){
      const f=794+rand()*177;
      const band=filter(g,'bandpass',f,.57);
      band.frequency.exponentialRampToValueAtTime(f*.51,clock+.144);
      g.gain.exponentialRampToValueAtTime(.28*strength,clock+.036);
      g.gain.exponentialRampToValueAtTime(.0001,clock+.185);
      rustle(band,.85+rand()*.228,.214);
      rustle(filter(gain(g,.124),'highpass',2138,.73),1.25,.148);
      return;
    }
    g.gain.exponentialRampToValueAtTime(.124*strength,clock+.012);
    g.gain.exponentialRampToValueAtTime(.0001,clock+.266);
    rustle(filter(g,'bandpass',2247,.653),1.19,.281);
    // Air bubbles contract and rise in pitch as the cavity closes.
    for(let i=0;i<5;i++){
      const tone=ctx.createOscillator(),level=gain(side,.0001),freq=450+rand()*1230;
      const at=clock+.018+i*.038;
      tone.frequency.setValueAtTime(freq,at);
      tone.frequency.exponentialRampToValueAtTime(freq*1.87,at+.039);
      level.gain.setValueAtTime(.0001,at);
      level.gain.exponentialRampToValueAtTime(.039*strength/(1+i),at+.004);
      level.gain.exponentialRampToValueAtTime(.0001,at+.055);
      tone.connect(level);tone.start(at);tone.stop(at+.063);
    }
  }
  function tick(p){
    if(!running)return;
    const clock=ctx.currentTime;
    let dist=1e5,u=0;
    for(const [x,z]of near){
      const d=Math.hypot(x-p.x,z-p.z,p.y-1);
      if(d<dist){
        dist=d;u=Math.sin(Math.atan2(z-p.z,x-p.x)-p.yaw);
      }
    }
    const space=acoustics(rooms,p);
    const quiet=1-.78*space.shelter;
    outside.frequency.setTargetAtTime(12100*Math.pow(.074,space.shelter),clock,.103);
    pan.pan.setTargetAtTime(.74*u,clock,.082);
    water.gain.setTargetAtTime(quiet*.109/(1+dist*dist*.017),clock,.132);
    wind.gain.setTargetAtTime(quiet*(.072+.063*Math.min(1,p.y/180)),clock,.175);
    if(p.steps!==step){step=p.steps;foot(p,space)}
  }
  function pause(){
    if(!ctx||!running)return;
    running=false;
    bus.gain.setTargetAtTime(0,ctx.currentTime,.022);
    ctx.suspend().catch(()=>{});
  }
  function resume(p){
    if(muted||!ctx||running)return;
    running=true;step=p.steps;
    ctx.resume().catch(()=>{});
    bus.gain.setTargetAtTime(.62,ctx.currentTime,.22);tick(p);
  }
  function toggle(p){
    if(!ctx)create();
    muted=!muted;
    if(muted)pause();else resume(p);
    localize();
  }
  function localize(){
    button.title=tr(muted?'Enable sound':'Mute sound');
    button.setAttribute('aria-label',button.title);
    button.setAttribute('aria-pressed',String(!muted));
    document.getElementById('listen').setAttribute('d',muted?
      'm16 10 5 5m0-5-5 5':'M16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14');
  }
  return {toggle,pause,resume,tick,nearby,localize};
}
