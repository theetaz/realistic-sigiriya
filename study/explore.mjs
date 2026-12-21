import {walkMemory} from './play.mjs';
import {tr} from './language.mjs';
import {PerspectiveCamera} from 'three';
import {Walker,clamp} from './walker.mjs';
import {places,poseAt,firstPlace,district,mapBox} from './places.mjs';
import {directions,summitWalk} from './trail.mjs';
import {galleryView} from './gallery.mjs';
import {restingPose} from './rest.mjs';
import {soundscape} from './sound.mjs';

const $=id=>document.getElementById(id);
const {abs,min,max,hypot,PI}=Math;
const percent=u=>clamp(u*100,.9,99.1)+'%';
const focus=node=>node.focus({preventScroll:true});

// Only the map and its compass arrow know about the trail. The player
// samples triangles anywhere in the world, even in the middle of a jump.
function atlas(route,visit){
  const marks=[],buttons=[],leaders=[];
  // Separate nearby markers without moving their geographic endpoints.
  const callouts={gallery:[-89,3],paintings:[-88,-41],island:[-558,-53],pavilion:[-547,56],grove:[-477,41],
    lotus:[-621,-56],shallows:[-608,58],shore:[-683,-61],
    seat:[-27,39],hall:[26,-55],palace:[-32,-64],pool:[24,3],
    overlook:[-78,-108],mane:[39,-111],lion:[-8,-150]};
  function project(node,x,z){
    node.style.left=percent((x-mapBox.x)/mapBox.w);
    node.style.top=percent((z-mapBox.z)/mapBox.d);
  }
  const d=route.map(([x,,z],i)=>(i?'L':'M')+(x-mapBox.x).toFixed(2)+' '+(z-mapBox.z).toFixed(2)).join('');
  for(const name of ['wayUnder','wayOver'])$(name).setAttribute('d',d);
  for(const [i,[slug,name,x,,z]] of places.entries()){
    const mark=document.createElement('button'),link=document.createElement('button');
    mark.className='pin';
    mark.tabIndex=-1;mark.textContent=i+1;
    const pos=callouts[slug];
    let leader;
    if(pos){
      leader=document.createElementNS('http://www.w3.org/2000/svg','path');
      leader.setAttribute('d','M'+(x-mapBox.x)+' '+(z-mapBox.z)+' L'+(pos[0]-mapBox.x)+' '+(pos[1]-mapBox.z));
      leader.classList.add('leader');
      $('track').append(leader);
    }
    leaders.push(leader);
    project(mark,...(pos??[x,z]));
    link.dataset.place=slug;
    const number=document.createElement('i');
    number.textContent=String(i+1).padStart(2,'0');
    link.append(number,document.createTextNode(''));
    for(const node of [link,mark]){
      const other=node===link?mark:link;
      node.onfocus=node.onpointerenter=()=>other.classList.add('lit');
      node.onblur=node.onpointerleave=()=>other.classList.remove('lit');
      node.onclick=()=>{other.classList.remove('lit');visit(i)};
    }
    $('chart').append(mark);$('places').append(link);
    marks.push(mark);buttons.push(link);
  }
  function localize(){
    for(const [i,[,name]]of places.entries()){
      const value=tr(name);
      marks[i].title=value;marks[i].setAttribute('aria-label',value);
      buttons[i].lastChild.data=value;
    }
  }
  localize();
  return {localize,locate(actor){
    const {x,z,y,yaw}=actor;
    const outside=x<mapBox.x||x>mapBox.x+mapBox.w||z<mapBox.z||z>mapBox.z+mapBox.d;
    $('atText').textContent=tr(outside?'Beyond map':district(actor))+' · '+Math.round(y)+' '+tr('m');
    project($('mapSelf'),x,z);
    $('mapSelf').firstElementChild.style.transform='rotate('+(yaw+PI/2)+'rad)';
    let distance=10,current=-1;
    for(const [i,[,,px,py,pz]]of places.entries()){
      const d=hypot(px-x,py-y,pz-z);
      if(d<distance){current=i;distance=d}
    }
    for(const [i,mark] of marks.entries()){
      const near=i===current;
      mark.hidden=near;
      if(leaders[i])leaders[i].style.visibility=near?'hidden':'';
      if(near)buttons[i].setAttribute('aria-current','location');
      else buttons[i].removeAttribute('aria-current');
    }
  }};
}

function compass(){
  const ruler=$('ruler'),labels=['N','NE','E','SE','S','SW','W','NW'];
  for(let i=-12;i<=60;i++){
    const tick=document.createElement('span');
    tick.style.left=(i*13)+'px';
    if(i%6===0){
      const label=document.createElement('b');
      label.dataset.bearing=labels[(i/6+8)%8];tick.append(label);tick.className='major';
    }
    ruler.append(tick);
  }
  function localize(){
    for(const label of ruler.querySelectorAll('b'))label.textContent=tr(label.dataset.bearing);
  }
  localize();
  return {localize,turn(yaw){
    const f=(yaw/(2*PI)+1.25)%1;
    ruler.style.transform='translateX('+(-624*(f<0?f+1:f))+'px)';
  }};
}

export function explore(world,trail,motion,{draw,onMode,onSheet,chambers,orbitLabel,toss,canToss,daylight}){
  const frame=$('stage'),canvas=$('scene'),walkUI=$('walkUI'),status=$('walkStatus');
  const actor=new Walker(world);
  const gallery=galleryView(trail,canvas,motion,draw,()=>sheet(null));
  const seat=restingPose(actor,$('rest'),motion,queue,()=>sceneFocus());
  const camera=new PerspectiveCamera(52,1,.064,7800),sound=soundscape($('sound'),chambers);
  const keys=new Set(),tapped=new Set(),bearing=compass(),stick=$('stick'),thumb=$('thumb');
  const locked=()=>document.pointerLockElement===canvas;
  const canLock=Boolean(canvas.requestPointerLock)&&window.self===window.top;
  const coarse=matchMedia('(pointer:coarse)');
  const chosen=places.findIndex(([slug])=>location.hash==='#walk-'+slug);
  let home=chosen<0?firstPlace:chosen;
  let storage;
  try{storage=localStorage}catch{}
  const preference=$('remember');
  const memory=walkMemory(storage,places,location.hash,()=>{preference.hidden=true});
  const save=(settled=true)=>memory.remember(actor,home,daylight.get(),performance.now(),settled);
  function reflectPreference(){
    preference.setAttribute('aria-checked',String(memory.enabled));
  }
  preference.onclick=()=>{
    memory.setEnabled(!memory.enabled);
    if(memory.enabled)save();
    reflectPreference();
  };
  reflectPreference();
  window.addEventListener('pagehide',memory.flush);
  let active=false,open=null,enabled=true,raf=0,previous=0,looking=false;
  let dx=0,dy=0,stickId=null,drag=null,boost=false,zoom=0,sharp=false;
  let message=0,lastText='',moved=0,edgeTime=0,notice='';
  const track=summitWalk(trail),map=atlas(track,relocate),point=directions(track);
  let guided=false,reverse=false;
  function showDirection(){
    const toggle=$('directions'),indicator=$('waypoint');
    if(!guided){
      reverse=actor.y>145&&actor.z>=-75;
      toggle.textContent=tr(reverse?'Guide to west gate':'Guide to summit');
    }
    if(indicator.hidden===guided)indicator.hidden=!guided;
    if(toggle.getAttribute('aria-pressed')!==String(guided))toggle.setAttribute('aria-pressed',String(guided));
    if(!guided)return;
    const hint=point(actor,reverse);
    if(hint.arrived){
      // Resetting the guide prepares the opposite destination for next
      // time. Announce the trip that just finished before changing it.
      announce(hint.arrival,3000);
      guided=false;showDirection();
      return;
    }
    $('wayArrow').style.transform='rotate('+(hint.yaw-actor.yaw)+'rad)';
    const text=tr(hint.label)+' · '+Math.max(1,Math.round(hint.metres))+' '+tr('m');
    if($('wayText').textContent!==text)$('wayText').textContent=text;
    if(toggle.textContent!==tr('Stop directions'))toggle.textContent=tr('Stop directions');
  }
  function toggleGuide(){
    guided=!guided;
    showDirection();
    if(open)sheet(null);
  }
  $('directions').onclick=toggleGuide;
  const sceneFocus=()=>focus(canvas);

  function announce(s,ms=1750){
    clearTimeout(message);
    status.hidden=!s;
    notice=s;
    if(s){status.textContent=tr(s);message=setTimeout(()=>{status.hidden=true},ms)}
  }
  function resize(){
    camera.aspect=canvas.clientWidth/canvas.clientHeight;
    // Keep room for the skyline on a tall screen and for peripheral motion
    // on a wide one. Holding C narrows the lens without shifting the eye.
    const vertical=clamp(54+(1.42-camera.aspect)*16,48,72);
    camera.fov=vertical*(1-.397*zoom);
    // Keep the entire near plane inside the walker's collision radius, even
    // in landscape. A longer near distance preserves far stair and paving depth.
    const half=Math.tan(camera.fov*Math.PI/360);
    camera.near=.207/Math.hypot(1,half,half*camera.aspect);
    camera.updateProjectionMatrix();
    gallery.frameShot();
  }
  function pose(){
    actor.pose(camera,motion.matches);seat.pose(camera);
    const name=tr(district(actor));
    if(lastText!==name){lastText=name;$('district').textContent=name}
    bearing.turn(actor.yaw);
    if(guided)showDirection();
    return gallery.show(actor)??camera;
  }
  function stopStick(){
    stickId=null;dx=dy=0;boost=false;
    thumb.style.transform='';stick.classList.remove('running');
  }
  function unlock(){if(locked())document.exitPointerLock()}
  function stop(){
    memory.flush();
    stopStick();keys.clear();tapped.clear();actor.stop();drag=null;
    sharp=looking=false;
    if(zoom){zoom=0;resize()}
    if(raf)cancelAnimationFrame(raf);
    raf=0;previous=0;
    sound.pause();
  }
  function reset(){
    stop();moved=0;edgeTime=0;guided=false;
    if(!actor.place(...poseAt(home)))throw Error('Landmark lacks clearance. '+places[home][1]);
    frame.removeAttribute('data-moving');
    seat.reset();showDirection();announce('');
  }
  reset();
  const restored=memory.restore(actor);
  if(restored){
    home=restored.index;
    daylight.set(restored.hour);
    showDirection();
  }

  function canvasLabel(){
    canvas.setAttribute('aria-label',tr(active?
      'Walk with W A S D. Drag or use arrows to look. M opens the map. H shows controls.':orbitLabel));
  }
  function switchMode(value){
    if(value===active)return;
    if(open)sheet(null);
    stop();active=value;
    unlock();announce('');
    frame.toggleAttribute('data-walk',value);
    frame.removeAttribute('data-clean');
    frame.removeAttribute('data-moving');moved=0;
    walkUI.hidden=!value;
    canvasLabel();
    if(value){
      resize();if(enabled)sound.resume(actor);
    }
    onMode(value);
    sceneFocus();
    if(value&&!actor.grounded)queue();
  }
  function sheet(next){
    const before=open,leaving=gallery.active;
    if(leaving)gallery.end();
    frame.toggleAttribute('data-art',next==='galleryView');
    if(before){before.hidden=true;open=null}
    if(next){
      stop();unlock();announce('');
      frame.removeAttribute('data-clean');
      open=$(next);open.hidden=false;
      if(next==='atlas'){map.locate(actor);showDirection()}
      if(next==='instructions')$('walkExpand').textContent=tr(document.fullscreenElement?'Exit full screen':'Full screen');
    }
    for(const item of walkUI.children)if(item!==$('veil'))item.inert=!!open;
    canvas.inert=!!open;
    $('veil').hidden=!open;
    onSheet(Boolean(open));
    if(next==='galleryView')gallery.begin(actor);
    else if(leaving)draw(0,false);
    if(open){
      open.scrollTop=0;focus(open);
    }else if(active){
      if(enabled)sound.resume(actor);
      sceneFocus();queue();
    }
  }
  function relocate(index){
    home=index;reset();save();sheet(null);
    draw(0,false);
  }
  function queue(){
    if(!raf&&active&&enabled&&!open&&!document.hidden)raf=requestAnimationFrame(simulate);
  }
  // A brief press and release between two frames should still move once.
  const down=k=>keys.has(k)||tapped.has(k)?1:0;
  let changed=false;
  function simulate(now){
    raf=0;
    if(!active||!enabled||open||document.hidden)return;
    const elapsed=previous?(now-previous)/1000:1/60;
    const dt=min(.12,elapsed);
    previous=now;
    const turn=down('ArrowRight')-down('ArrowLeft'),rise=down('ArrowUp')-down('ArrowDown');
    if(turn||rise)actor.look(dt*turn*1.72,dt*rise*1.35);
    const focusTarget=sharp||down('KeyC')?1:0;
    if(focusTarget!==zoom){
      zoom=motion.matches?focusTarget:zoom+clamp(focusTarget-zoom,-dt*5,dt*5);resize();
    }
    const forward=down('KeyW')-down('KeyS')+dy,right=down('KeyD')-down('KeyA')+dx;
    const sprint=boost||down('ShiftLeft')||down('ShiftRight');
    tapped.clear();
    const before=actor.distance;
    seat.tick(dt,forward||right);
    if(!prompted&&seat.crouched){
      prompted=canToss();
      if(prompted)announce(coarse.matches?'Tap the water to toss a pebble':'Toss a pebble · Click the water or press F',3500);
      else if(notice!=='Resume motion to toss a pebble')announce('Resume motion to toss a pebble',3000);
    }
    if(!seat.engaged)actor.tick(dt,forward,right,sprint);
    sound.tick(actor);
    if(turn||rise||looking||actor.distance>before||!actor.grounded)changed=true;
    moved+=actor.distance-before;
    if(moved>1.3||locked())frame.setAttribute('data-moving','');
    if((forward||right)&&actor.speed<.14&&['Deep water','Steep edge'].includes(actor.blocked)){
      if(!edgeTime)edgeTime=now;
      else if(now-edgeTime>360){
        const waterTip=actor.surface==='plain'?'Deep water · Head back to shore':'Deep water · Stay in the shallows';
        announce(actor.blocked==='Deep water'?waterTip:'Steep drop · Find another way');
        edgeTime=Infinity;
      }
    }else edgeTime=0;
    // A drag needs the same temporal filtering as an arrow-key turn. Leave
    // one final stationary frame to settle the view when the pointer stops.
    if(looking||seat.changing||forward||right||turn||rise||actor.vx||actor.vz||!actor.grounded||
       actor.stride>.008||abs(actor.eyeBase-actor.y)>.0005||zoom!==focusTarget)queue();
    looking=false;
    if(!raf){previous=0;actor.stride=0;actor.eyeBase=actor.y}
    if(changed&&actor.grounded){
      save(!raf);
      if(!raf)changed=false;
    }
    draw(dt,!!raf,elapsed);
  }
  function look(mx,my,touch){
    if(!mx&&!my)return;
    looking=true;
    const gain=(touch?2.54/min(canvas.clientWidth,canvas.clientHeight):.0031)*(1-.37*zoom);
    actor.look(mx*gain,-my*gain);
    queue();
  }
  function hint(){
    const s=locked()?'Esc to release':canLock?'Drag to look · Click to capture':'Drag to look';
    $('lookHint').textContent=tr(s);
    if(canLock)$('pointerTip').textContent=tr('Drag or arrows · Click to capture · Esc to release');
  }
  hint();
  let prompted=false;
  function castAt(e){
    let u=0,v=0;
    if(e&&!locked()){
      const r=canvas.getBoundingClientRect();
      u=2*(e.clientX-r.left)/r.width-1;
      v=1-2*(e.clientY-r.top)/r.height;
    }
    const result=toss(actor,camera,u,v);
    if(result==='miss')announce('Aim at nearby water');
    if(result==='paused')announce('Resume motion to toss a pebble');
    if(result==='cast'){announce('');queue()}
  }
  canvas.addEventListener('pointerdown',e=>{
    if(!active||open||drag)return;
    if(locked()){if(seat.crouched&&e.button===0)castAt();return}
    if(e.button===2){sharp=true;queue();return}
    if(e.button!==0)return;
    sceneFocus();
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,length:0};
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove',e=>{
    if(!active||open||locked()||drag?.id!==e.pointerId)return;
    const u=e.clientX-drag.x,v=e.clientY-drag.y;
    drag.x=e.clientX;drag.y=e.clientY;drag.length+=hypot(u,v);
    look(u,v,e.pointerType!=='mouse');
  });
  const denied=()=>announce('Drag the scene to look around');
  canvas.addEventListener('pointerup',e=>{
    if(drag?.id!==e.pointerId)return;
    const d=drag;drag=null;
    if(e.button!==0||d.length>=4||!active||open)return;
    if(seat.crouched){castAt(e);return}
    if(e.pointerType==='mouse'&&canLock){
      try{canvas.requestPointerLock()?.catch(denied)}catch{denied()}
    }
  });
  canvas.addEventListener('lostpointercapture',e=>{
    if(drag?.id===e.pointerId)drag=null;
  });
  document.addEventListener('pointerup',e=>{if(e.button===2&&sharp){sharp=false;queue()}});
  canvas.addEventListener('contextmenu',e=>{if(active)e.preventDefault()});
  document.addEventListener('mousemove',e=>{
    if(locked()&&active&&!open)look(e.movementX,e.movementY,false);
  });
  document.addEventListener('pointerlockchange',()=>{
    frame.toggleAttribute('data-lock',locked());
    if(!active||open){unlock();return}
    drag=null;hint();
    if(locked())announce('Esc to release the mouse');
    else{keys.clear();tapped.clear();sharp=false;frame.removeAttribute('data-moving');moved=0;queue()}
  });
  document.addEventListener('pointerlockerror',denied);

  function steer(e){
    if(e.pointerId!==stickId)return;
    const rect=stick.getBoundingClientRect(),r=rect.width*.36;
    const x=(e.clientX-rect.x-rect.width*.5)/r,y=(e.clientY-rect.y-rect.height*.5)/r;
    const length=hypot(x,y),u=x/max(length,1),v=y/max(length,1);
    thumb.style.transform='translate('+r*u+'px,'+r*v+'px)';
    const scale=length<.115?0:min(1,(length-.115)*1.6)/length;
    dx=x*scale;dy=-y*scale;boost=length>=1.09;
    stick.classList.toggle('running',boost);
    queue();
  }
  stick.addEventListener('pointerdown',e=>{
    if(stickId!==null)return;
    stickId=e.pointerId;stick.setPointerCapture(e.pointerId);steer(e);
  });
  stick.addEventListener('pointermove',steer);
  for(const type of ['pointercancel','lostpointercapture','pointerup'])
    stick.addEventListener(type,e=>{if(e.pointerId===stickId){stopStick();queue()}});
  const jump=()=>{if(seat.engaged)seat.rise();else actor.jump();queue()};
  $('leap').onpointerdown=e=>{e.preventDefault();jump()};
  $('leap').onclick=e=>{if(!e.detail)jump()};
  $('inspect').onclick=()=>{if(gallery.near(actor))sheet('galleryView')};
  $('openAtlas').onclick=()=>sheet('atlas');
  $('help').onclick=()=>sheet('instructions');
  $('veil').onclick=e=>{if(e.target===$('veil')||e.target.closest('.dismiss'))sheet(null)};
  $('return').onclick=()=>relocate(home);
  $('timeOfDay').onclick=()=>$('mood').click();
  $('walkMotion').onclick=()=>$('play').click();
  $('walkExpand').hidden=!document.fullscreenEnabled;
  $('walkExpand').onclick=()=>{$('expand').click();sheet(null)};
  $('toWalk').onclick=()=>switchMode(true);
  $('toOrbit').onclick=()=>switchMode(false);
  $('sound').onclick=()=>{sound.toggle(actor);sceneFocus()};
  for(const id of ['timeOfDay','walkMotion'])$(id).addEventListener('click',sceneFocus);

  const direction=/^(?:Key[WASDC]|ShiftLeft|ShiftRight|ArrowUp|ArrowDown|ArrowLeft|ArrowRight)$/;
  document.addEventListener('keydown',e=>{
    if(e.metaKey||e.ctrlKey||e.altKey||!enabled)return;
    if(!active){if(e.code==='KeyO'&&!e.repeat)switchMode(true);return}
    if(e.code==='Tab'&&open){
      const options=[...open.querySelectorAll('button:not([hidden]):not([tabindex="-1"]),details summary,a[href]')].filter(el=>el.getClientRects().length);
      const first=options[0],last=options.at(-1),el=document.activeElement;
      if(e.shiftKey&&(el===first||el===open)){e.preventDefault();focus(last)}
      else if(!e.shiftKey&&el===last){e.preventDefault();focus(first)}
      return;
    }
    if(gallery.keys(e))return;
    if(e.code==='Escape'){
      if(open)sheet(null);else{if(seat.engaged)seat.rise();frame.removeAttribute('data-clean');unlock()}
      return;
    }
    if(e.code==='KeyM'||e.code==='KeyH'||e.key==='?'){
      if(!e.repeat){const id=e.code==='KeyM'?'atlas':'instructions';sheet(open?.id===id?null:id)}
      return;
    }
    if(e.code==='KeyP'&&!e.repeat&&(!open||open.id==='atlas')){
      if(!guided)showDirection();
      toggleGuide();return;
    }
    if(open)return;
    if(direction.test(e.code)){
      e.preventDefault();keys.add(e.code);tapped.add(e.code);queue();return;
    }
    if(e.code==='Space'&&!(e.target instanceof HTMLButtonElement)){
      e.preventDefault();if(!e.repeat)jump();return;
    }
    if(e.repeat)return;
    if(e.code==='KeyF'&&seat.crouched){e.preventDefault();castAt();return}
    if(e.code==='KeyE'){
      if(gallery.near(actor))sheet('galleryView');else seat.toggle();
    }
    if(e.code==='KeyL'&&!$('lionModel').hidden)$('lionModel').click();
    if(e.code==='KeyR')relocate(home);
    if(e.code==='KeyT')$('timeOfDay').click();
    if(e.code==='KeyO')switchMode(false);
    if(e.code==='KeyG'&&!coarse.matches)frame.toggleAttribute('data-clean');
  });
  document.addEventListener('keyup',e=>{
    if(keys.delete(e.code))queue();
  });
  function suspend(){
    if(!active)return;
    stop();unlock();draw(0,false);
  }
  function resume(){
    if(active&&enabled&&!open&&!document.hidden){sound.resume(actor);queue()}
  }
  window.addEventListener('blur',suspend);
  window.addEventListener('focus',resume);
  document.addEventListener('visibilitychange',()=>document.hidden?suspend():resume());
  return {
    actor,pose,resize,switchMode,save,
    welcome(){if(restored)announce('Walk resumed',2600)},
    get observer(){
      const {x,y,z,speed}=actor;
      return {x,y,z,speed,crouched:seat.crouched};
    },
    waterSound:(...args)=>sound.nearby(actor,...args),
    localize(){
      lastText='';
      map.localize();bearing.localize();canvasLabel();sound.localize();hint();
      if(open?.id==='atlas')map.locate(actor);
      if(gallery.active)gallery.labels();
      if(!status.hidden)status.textContent=tr(notice);
      showDirection();
    },
    setEnabled(flag){enabled=flag;if(!flag){stop();unlock()}else resume()},
    get active(){return active},
    get walking(){return active&&!!raf},
    get modal(){return Boolean(open)}
  };
}
