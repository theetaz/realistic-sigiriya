import assert from 'node:assert/strict';
import {adaptiveResolution,walkMemory} from './play.mjs';
import {places} from './places.mjs';
import {sinhala} from './sinhala.mjs';

const quality=adaptiveResolution();
function walk(fps,count,moving=true){
  let changes=0;
  for(let i=0;i<count;i++)if(quality.sample(1/fps,moving))changes++;
  return changes;
}
assert.equal(walk(24,240,false),0);
assert.equal(walk(30,40),0);
quality.sample(0,false);
assert.equal(walk(30,60),1);
assert.equal(quality.scale,.86);
assert.equal(walk(30,60),1);
assert.equal(quality.scale,.72);
assert.equal(walk(30,120),0);
assert.equal(walk(60,300),0);
assert.equal(walk(45,180),0);
assert.equal(walk(60,419),0);
assert.equal(walk(60,1),1);
assert.equal(quality.scale,.86);
assert.equal(walk(60,419),0);
assert.equal(walk(60,1),1);
assert.equal(quality.scale,1);
assert.equal(walk(30,45),0);
quality.sample(1.7,true);
assert.equal(walk(30,20),0);
assert.equal(quality.scale,1);
quality.reset();
assert.equal(walk(6,12),1);
quality.reset();
console.log('Adaptive resolution held during idle and brief dips, stepped down and recovered.');

let raw=null;
const storage={getItem:()=>raw,setItem:(_,s)=>raw=s,removeItem:()=>raw=null};
const load=(hash='')=>walkMemory(storage,places,hash);
const actor={x:1,y:120.17,z:-135,yaw:7,pitch:.17,grounded:true};
const book=load();
book.remember(actor,8,2,500,false);
assert.equal(raw,null);
book.flush();
const first=raw;
assert.equal(load('#walk-shore').restore({}),null);
assert.equal(load('#orbit').restore({}),null);
assert.equal(load().restore({place:()=>false}),null);
const stand={place:(...values)=>{
  assert.deepEqual(values,[1,120.17,-135,7%(2*Math.PI),.17]);
  return true;
}};
assert.deepEqual(load().restore(stand),{index:8,hour:2});
book.remember({...actor,y:121,grounded:false},8,0,5000,true);
assert.equal(first,raw);
book.remember({...actor,x:1.55},8,1,5500,false);
assert.equal(JSON.parse(raw).pose[0],1.55);
book.setEnabled(false);
book.remember(actor,8,1,6500,true);
assert.equal(load().enabled,false);
assert.equal(raw,'off');
book.setEnabled(true);
assert.equal(raw,null);
for(raw of ['{','null','false',...[
  {home:'missing'},{hour:7},{pose:[0,0,0]},{pose:[0,0,0,1,null]},
  {pose:[10000,0,0,1,0]},{pose:[1,0,0,0,-8]}
].map(x=>JSON.stringify({...JSON.parse(first),...x}))]){
  assert.equal(load().restore(stand),null);
}
const denied=walkMemory(null,places,'');
assert.equal(denied.enabled,false);
denied.remember(actor,8,1,500,true);
let unavailable=0;
const locked=walkMemory({getItem(){throw Error('Blocked')}},places,'',()=>unavailable++);
assert.equal(locked.enabled,false);
const quota=walkMemory({getItem:()=>null,setItem(){throw Error('Storage full')}},places,'',()=>unavailable++);
quota.remember(actor,8,1,500,true);
assert.equal(quota.enabled,false);
assert.equal(unavailable,2);
console.log('Walk restoration, deep links, invalid positions, jumps, opt-out and denied storage passed.');
for(const key of [
  'Auto','Full detail','Walk resumed','Remember my place','Try again','Graphics quality',
  'Keep the full resolution while walking.','Adjust resolution when walking slows down.',
  'Resume on this device. Turn off to clear your saved walk.',
  'The landscape could not load. Check your connection and try again.',
  'Sri Lanka · 5th century','Shaping Lion Rock','Loading stone and foliage',
  'Opening the paths','Filling the pools','Lighting the palace','Ready to explore'
])assert(Object.hasOwn(sinhala,key),key);
