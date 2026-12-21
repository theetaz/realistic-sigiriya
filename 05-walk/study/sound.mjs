import {fountains,falls} from './garden.mjs';
import {sequence} from './trees.mjs';

// Optional synthesised sound. No downloads, microphone or automatic playback.
export function soundscape(button){
  const Engine=window.AudioContext||window.webkitAudioContext;
  if(!Engine)button.hidden=true;
  const rand=sequence(19235),near=[...fountains,...falls.z.map(z=>[falls.x,z])];
  let ctx,bus,noise,water,wind,pan,step=0,running=false,muted=true;
  function gain(out,volume=1){
    const g=ctx.createGain();g.gain.value=volume;g.connect(out);return g;
  }
  function filter(out,type,freq,q){
    const b=ctx.createBiquadFilter();b.type=type;
    b.frequency.value=freq;b.Q.value=q;b.connect(out);return b;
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
    wind=gain(bus,.064);
    const gust=filter(wind,'lowpass',474,.86);
    rustle(gust,.78);
    const wobble=ctx.createOscillator();
    wobble.frequency.value=.13;
    wobble.connect(gain(gust.frequency,156));wobble.start();
    rustle(filter(gain(bus,.014),'bandpass',2246,.54),.44);
    pan=ctx.createStereoPanner();pan.connect(bus);
    water=gain(pan,0);
    rustle(filter(water,'bandpass',1552,.64),.91);
    rustle(filter(water,'lowpass',631,1.18),1.04);
  }
  function foot(p){
    const wet=p.wet>.025,soft=['Garden lawns','plain','02 · Hill'].includes(p.surface);
    const hollow=p.surface==='Timber bridge and side portals';
    const clock=ctx.currentTime,volume=wet?.137:soft?.082:.112;
    const g=gain(bus,.0001);
    g.gain.exponentialRampToValueAtTime(volume*p.impact,clock+.013);
    g.gain.exponentialRampToValueAtTime(.0001,clock+(wet?.36:.198));
    rustle(filter(g,'lowpass',wet?1689:soft?945:536+rand()*172,.84),.87+rand()*.16,.47);
    const toe=ctx.createOscillator();toe.frequency.value=wet?155:hollow?178:93+12*rand();
    toe.frequency.exponentialRampToValueAtTime(47,clock+.093);
    toe.connect(gain(g,soft?.127:hollow?.387:.264));toe.start();toe.stop(clock+.202);
    rustle(filter(gain(g,soft?.494:.27),'bandpass',wet?3310:soft?3204:1893,.74),1,.21);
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
    pan.pan.setTargetAtTime(.74*u,clock,.082);
    water.gain.setTargetAtTime(.109/(1+dist*dist*.017),clock,.132);
    wind.gain.setTargetAtTime(.072+.063*Math.min(1,p.y/180),clock,.175);
    if(p.steps!==step){step=p.steps;foot(p)}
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
    button.title=muted?'Enable sound':'Mute sound';
    button.setAttribute('aria-label',button.title);
    button.setAttribute('aria-pressed',String(!muted));
    document.getElementById('listen').setAttribute('d',muted?
      'm16 10 5 5m0-5-5 5':'M16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14');
  }
  return {toggle,pause,resume,tick};
}
