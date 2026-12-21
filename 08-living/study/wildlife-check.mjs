import assert from 'node:assert/strict';
import {Group,PerspectiveCamera} from 'three';
import {Walker} from './walker.mjs';
import {places,poseAt} from './places.mjs';
import {newShoals,startle,swim,watchShoal} from './shoals.mjs';
import {restingPose} from './rest.mjs';
import {pebbles,cast,altitude} from './pebbles.mjs';
import {feedingSites,newWader,advanceBird,fly} from './waders.mjs';
import {egretShape} from './egret.mjs';

const {abs,min,hypot,cos,sin}=Math;
const pose=id=>poseAt(places.findIndex(p=>p[0]===id));
function watertight(world,school){
  const {x,z,rx,rz,water}=school;
  let least=Infinity;
  // Include half a fish beyond the boundary and test the entire rim.
  for(let i=0;i<720;i++){
    const angle=i*2.39996323,r=min(1,Math.sqrt(i/525));
    const u=x+cos(angle)*r*(rx+.072),v=z+sin(angle)*r*(rz+.072);
    const bed=world.floorAt(u,v,2,0);
    assert(Number.isFinite(bed)&&abs(world.result.water-water)<.001,'Missing water at '+[u,v]);
    least=min(least,water-bed);
  }
  assert(least>.209,'School crosses a step or bank at '+[x,z]);
  return least;
}
function darts(s,depth){
  let fastest=0;
  for(let i=0;i<60*15;i++){
    if(i%120===23)startle(s,s.x+.44*sin(4.4*i),s.z+.7*cos(i*9.4));
    swim(s,1/60);
    for(const f of s.fish){
      assert(hypot((f.x-s.x)/s.rx,(f.z-s.z)/s.rz)<=1.00001,'School left its basin');
      assert(f.depth>.03&&f.depth+.026<depth,'Fish exposed to air or below pool bed');
      assert(Number.isFinite(f.phase+f.turn+f.yaw+f.speed));
      fastest=Math.max(fastest,f.speed);
      for(const q of s.fish)if(f!==q){
        assert(hypot(f.x-q.x,f.z-q.z,f.depth-q.depth)>.027,'Fish centres overlap');
      }
    }
  }
  assert(fastest>.58,'No response to a splash');
  for(let i=0;i<240;i++)swim(s,1/60);
  assert(s.fish.every(f=>!f.burst&&f.speed<.31),'Startle failed to decay');
}

function checkThrow(world){
  const actor=new Walker(world),camera=new PerspectiveCamera(55,1.51,.1,70);
  const action={hidden:true,lastElementChild:{textContent:''}},motion={matches:false};
  const rest=restingPose(actor,action,motion,()=>{},()=>{});
  assert(actor.place(...pose('shallows')));
  const start=[actor.x,actor.y,actor.z,actor.yaw,actor.pitch];
  assert(actor.wet>.24&&watchShoal(actor));
  rest.toggle();
  for(let i=0;i<38;i++)rest.tick(1/60,false);
  actor.pose(camera);rest.pose(camera);
  assert(rest.crouched&&abs(camera.position.y-actor.y-.936)<1e-5);
  assert.equal(action.lastElementChild.textContent,'Stand up');
  const arc=cast(actor,camera);
  assert(arc&&abs(arc.level-(actor.y+actor.wet))<1e-6);
  assert(abs(altitude(arc,1)-arc.level)<1e-6);
  assert(altitude(arc,.3)>altitude(arc,0),'Stone fails to rise');
  let hits=0;
  const time={value:0},group=new Group();
  const stones=pebbles(group,time,(x,z,level)=>{
    hits++;assert(hypot(x-arc.x,z-arc.z,level-arc.level)<1e-6,'Splash misses the pick ray');
  });
  assert.equal(stones.toss(actor,camera,0,0),'cast');
  assert.equal(stones.toss(actor,camera,0,0),'busy');
  time.value=.92*arc.duration;stones.update();
  assert(group.children[0].visible&&hits===0);
  const p=group.children[0].position.clone();
  for(let i=0;i<22;i++)stones.update();
  assert(p.equals(group.children[0].position)&&hits===0,'Moving while paused');
  time.value+=.22;stones.update();stones.update();
  assert(hits===1&&!group.children[0].visible);
  actor.look(0,1.65);actor.pose(camera);rest.pose(camera);
  assert.equal(stones.toss(actor,camera,0,0),'miss','Sky accepted a throw');
  actor.look(0,-1.65);
  for(let i=0;i<39;i++)rest.tick(1/60,true);
  assert(!rest.engaged);
  for(const [i,n]of [actor.x,actor.y,actor.z,actor.yaw,actor.pitch].entries()){
    assert(abs(n-start[i])<1e-5,'Crouching moved the walker');
  }
  motion.matches=true;rest.toggle();rest.tick(1/90,false);
  assert(rest.crouched,'Reduced motion still requires a transition');
  rest.reset();
  assert(actor.place(...pose('lotus')));
  assert.equal(cast(actor,camera),undefined,'Dry land accepted a throw');
  rest.toggle();assert(!rest.engaged,'Seat action on dry paving');
}

function checkFlight(world){
  const pairs=feedingSites(world);
  const {pose,shape}=egretShape();
  const tip=pose({dip:1,water:.066});
  assert(tip.y<.066&&tip.y>.038,'Bill misses the water');
  let contacts=0;
  for(const [id,pair]of pairs.entries()){
    for(const a of pair.slice(0,2)){
      assert(a.level-a.y<.135,'Bird trying to stand in deep water');
      for(let j=0;j<20;j++){
        const f=world.floorAt(a.x+.073*sin(j),a.z+.073*cos(j),3,0);
        assert(abs(f-a.y)<.022,'Unsupported toes at '+[a.x,a.z]);
      }
    }
    const w=newWader(pair,id),home=pair[0],away=pair[1];
    let wet=0,flight=0;
    const splash=()=>wet++;
    const quiet={x:w.x+1.66,y:w.y,z:w.z,speed:0,crouched:true};
    for(let i=0;i<120;i++)advanceBird(w,1/60,quiet,splash);
    assert.equal(w.leap,null,'Fled from a still observer');
    w.startled=true;
    for(let i=0;i<440;i++){
      advanceBird(w,1/60,quiet,splash);
      if(w.pose.air>.01){
        flight++;
        if(i%13===0){
          pose(w.pose);
          for(const name of ['position','normal'])assert(shape.attributes[name].array.every(Number.isFinite));
        }
      }
    }
    assert(flight>80&&w.leap===null&&w.side===1);
    assert(hypot(w.x-away.x,w.y-away.y,w.z-away.z)<.001,'Missed landing');
    if(home.y<home.level)assert(wet>0,'Missing splash at launch');
    for(let i=0;i<1880;i++)advanceBird(w,1/60,null,splash);
    assert(w.leap===null&&w.side===0,'Egret failed to return');
    for(const side of [0,1]){
      w.side=side;
      for(let i=0;i<=180;i++){
        fly(w,i*w.duration/180);
        const f=world.floorAt(w.x,w.z,9,0);
        assert(w.y+.027>f,'Flight crosses masonry at '+[w.x,w.z]);
        contacts++;
      }
    }
  }
  return contacts;
}

export function checkWildlife(world,label){
  const all=newShoals();
  let total=0;
  for(const school of all){
    const depth=watertight(world,school);
    darts(school,depth);
    total+=school.fish.length;
  }
  checkThrow(world);
  console.log(label,all.length,'shoals,',total,'fish, crouch and pebble contact,',
    checkFlight(world),'bird flight samples passed.');
}
