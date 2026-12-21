import sharp from 'sharp';
import {makeCanopy} from './canopy-map.mjs';
import {interiors} from './interiors.mjs';
import {northWicks} from './architecture.mjs';
import {acoustics} from './sound.mjs';
import {guardian} from './guardian.mjs';
import {banks} from './banks.mjs';
import {reservoirLevel} from './platforms.mjs';
import {gardenFloor,wildFloor,groundPlants} from './ground-plants.mjs';
import {checkWildlife} from './wildlife-check.mjs';
import {footfalls} from './footfalls.mjs';
import assert from 'node:assert/strict';
import {DirectionalLight,PerspectiveCamera,Vector3,Raycaster,DoubleSide} from 'three';
import {formStudy} from './model.mjs';
import {garden,fountains} from './garden.mjs';
import {gardenTrees} from './garden-light.mjs';
import {plantings} from './planting.mjs';
import {valley} from './valley.mjs';
import {woodland,leafyMaterial,nearbyTrees} from './trees.mjs';
import {treeVisibility} from './tree-visibility.mjs';
import {Walker,pace,eyeHeight} from './walker.mjs';
import {groundIndex,body} from './ground.mjs';
import {places,poseAt,firstPlace,district} from './places.mjs';
import {directions,summitWalk} from './trail.mjs';
import {bathBeds} from './shallows.mjs';

const site=formStudy(),court=garden(),sun=new DirectionalLight(),canopy=leafyMaterial(null);
sun.position.set(-296,215,412);
const inside=interiors(site,court);
const allRoots=plantings(site).concat(gardenTrees(court.children[0]));
// Move only with ordinary controller inputs along a few chosen lines.
// Intermediate points change the bearing. No player position is assigned
// again, even on switchbacks or when returning down the stairs.
const climb=summitWalk(site.trail);
const landmark=slug=>places.find(p=>p[0]===slug).slice(2,5);
const branches=[
  ['upper flight to the rear view of the lion',[
    ...site.trail.ascent.slice(0,4),[-12.477,137.101,-98.43],landmark('mane')
  ]],
  ['summit landing to the reservoir view',[
    climb.at(-1),[-20.903,180.7,-73.25],landmark('overlook')
  ]],
  ['north forecourt to limestone flight',[
    [1,120.15,-135],[1,120.74,-128.25],[1,120.15,-125],[1,120.15,-119.596],
    ...site.trail.foreStair
  ]],
  ...[-1,1].map(s=>['lateral approach '+s,[
    [1,120.15,-126],[1,120.15,-122.615],[1+3.46*s,120.15,-122.615],
    [1+6.07*s,120.738,-122.615],[1+6.072*s,120.738,-127.6]
  ]]),
  ['western gate to the reservoir',[
    [-665,1.27,0],[-690,-.04,0],[-714,-1.56,-20],[-722.85,-2.83,-20]
  ]],
  ['forest threshold',[
    [-690,-0.04,0],
    [-684,-0.04,0],
    [-680.82,-0.03,0],
    [-677.74,1.173,0],
    [-669,1.265,0]
  ]],
  ['island north crossing',[
    [-557.37,1.268,0],
    [-557.37,1.3,-9.6],
    [-558.83,1.38,-17],
    [-558.8,1.19,-53.3]
  ]],
  ['island wading',[
    [-570.81,1.28,0],
    [-570.81,1.248,7.52],
    [-573,1.18,7.52],
    [-575.61,0.408,7.52],
    [-576.28,0.261,7.52]
  ]],
  ['octagon path',[
    [-261.13,1.28,0],
    [-261.13,1.578,-42.48],
    [-261.13,1.58,-46.16]
  ]],
  ['fountain crosswalk',[
    [-406,1.28,0],
    [-406,1.13,-38],
    [-406,1.13,-69]
  ]],
  ['residence landing',[
    [-19,180.7,-73.25],
    [-22.75,180.7,-73.25],
    [-22.75,182,-70],
    [-22.75,182,-67.35]
  ]],
  ['east court descent',[
    [-19,180.7,-73.25],
    [5.53,180.7,-73.25],
    [5.53,180.7,-67.62],
    [7.92,180.7,-67.62],
    [7.92,180.7,-66],
    [8,174.78,-55],
    [8.27,174.78,-52.7],
    [9.4,167.9,-42],
    [9.4,167.9,-40.3],
    [13.2,167.9,-40.3],
    [13.2,167.9,-38.82],
    [13.2,165.1,-34.24],
    [12.15,165.1,-29],
    [12.81,165.1,-18.48],
    [15.31,165.1,-18.48],
    [15.31,165.1,-16.91],
    [15.31,162.8,-13.21],
    [15.31,162.8,-0.23],
    [9.52,162.8,0.31],
    [9.52,162.8,2.17],
    [9.52,161.45,5.08],
    [9.52,161.45,5.53],
    [4,161.44,5.53],
    [2.87,161.441,5.55],
    [2.87,160.714,8.68]
  ]],
  ['shaded lawn',[
    [-406,1.28,0],
    [-406,1.13,22.87],
    [-410.7,0.875,22.87],
    [-414,0.63,22.87],
    [-452,0.63,23.25]
  ]],
  ['northwest summer house',[
    [-406,1.28,0],
    [-406,1.13,-38.99],
    [-480,1.227,-39],
    [-480,1.22,-59],
    [-465,1.52,-59],
    [-457,2.2,-59]
  ]],
  ['southeast summer house',[
    [-406,1.28,0],
    [-406,1.13,39],
    [-365,1.23,39],
    [-365,1.22,59],
    [-350,1.52,59],
    [-342,2.2,59]
  ]],
  ['pressure stone',[
    [-438.25,1.28,0],
    [-438.25,1.111,-3.31]
  ]],
  ['south gate steps',[
    [-205.15,1.28,0],
    [-205.15,0.65,24.28],
    [-197.71,0.476,24.28],
    [-195.5,0.51,24.28]
  ]],
  ['octagon treads',[
    [-261.13,1.34,-46.16],
    [-265.05,1.34,-49.16],
    [-267.04,1.34,-59],
    [-264.67,0.41,-59]
  ]],
  ['outer lawn',[
    [-487,1.28,0],
    [-487,0.01,25.26],
    [-485.36,0.304,25.26],
    [-481.75,0.63,25.26]
  ]],
  ['north gate steps',[
    [-205.15,1.28,0],
    [-205.15,0.65,-24.28],
    [-197.71,0.476,-24.28],
    [-195.5,0.51,-24.28]
  ]],
  ['bathing pavilion',[
    [-261.13,1.34,-46.16],
    [-257.55,1.34,-42.25],
    [-245.25,1.34,-42.25],
    [-240.53,1.46,-46.39],
    [-240.53,1.46,-51.67],
    [-240.53,2.19,-54.08],
    [-240.53,2.19,-59],
    [-242.27,2.19,-59],
    [-245.93,0.74,-59],
    [-246.84,0.24,-59]
  ]],
  ['island chamber',[
    [-557.37,1.28,0],
    [-557.37,1.38,12.7],
    [-557.37,1.88,15.11],
    [-557.37,1.88,19.67],
    [-557.37,1.88,24.34],
    [-557.37,1.38,26.06],
    [-557.37,1.19,41.53]
  ]],
  ['upper residence',[
    [-22.75,182,-70],
    [-14,182,-70],
    [-14,182.68,-67.16],
    [-14,182.68,-58],
    [-14,182.68,-48.12],
    [-14,182,-46.14]
  ]],
  ['west terraces',[
    [-19,180.7,-73.25],
    [-22.75,180.7,-73.25],
    [-22.75,182,-70],
    [-22.75,182,-46.13],
    [-13,182,-46.13],
    [-13,182,-44.845],
    [-13,180.7,-42.33],
    [-13,180.7,-40.06],
    [-5.48,180.7,-40.06],
    [-5.48,180.7,-38.09],
    [-5.48,176.8,-31.12],
    [-5.48,176.8,-14.34],
    [-5.48,173.7,-8.51],
    [-5.48,173.7,-3.59],
    [-9.32,173.7,-1.11],
    [-9.32,173.7,7.16],
    [-9.32,170.8,12.58],
    [-9.32,170.8,15.73],
    [-9.32,167.1,22.58],
    [-10.15,167.1,44.72],
    [-10.15,163.3,52.13],
    [-10.1,163.3,63.61],
    [-10.1,156.5,73.24],
    [-6.3,148.5,82.08]
  ]],
  ['connecting stair',[
    [-9.32,170.8,14.01],
    [-4.9,170.8,14.01],
    [-4.9,170.8,15.48],
    [-4.9,165.48,22.64],
    [-4.9,165.48,23.58],
    [-4.9,160.72,29.47]
  ]],
  ['lower courts',[
    [3.04,161.44,5.54],
    [1.68,161.44,5.54],
    [1.68,161.03,4.05],
    [-2.81,161.19,4.62],
    [-2.81,161.19,27.47],
    [-0.23,161.03,28.05],
    [-0.23,160.7,29.67],
    [-0.23,156.4,37.46],
    [-0.17,156.4,46.67],
    [-0.17,154.1,50.77],
    [-1.61,154.1,51.83],
    [-1.61,154.1,60.13],
    [12.21,154.1,60.13],
    [12.21,154.1,61.67],
    [12.21,151.2,66.84],
    [12.21,151.2,73.18],
    [-3.72,151.2,73.18],
    [-3.72,151.2,75.16],
    [-3.72,148.5,80.15]
  ]]
];
// Every chamber must keep a public passage through both shutters, even
// after changes to the loose furniture or the size of the front steps.
assert.equal(inside.rooms.length,12);
assert.equal(inside.lamps.length,21);
let interiorFaces=0;
const A=new Vector3(),B=new Vector3(),C=new Vector3();
for(const room of inside.rooms){
  const {x,z,base,depth,unit,lamps}=room;
  const at=(u,v)=>acoustics(inside.rooms,{x:x+u,y:base,z:z+v});
  if(lamps.length){
    assert(at(0,0).carpet&&at(0,0).room===room);
    assert(at(0,0).shelter>.92&&at(0,depth).shelter>0);
    assert(!at(0,depth-.08).carpet&&at(0,depth+.86).shelter===0);
    branches.push([unit.name+' through both doors',[
      [x,base,z-depth-.53],[x,base,z],[x,base,z+depth+.53]
    ]]);
  }
  if(!lamps.length)assert.equal(at(0,0).shelter,0);
  for(const part of unit.children){
    const {position:p,normal:n,...other}=part.geometry.attributes;
    for(const attr of [p,n,...Object.values(other)]){
      assert.equal(attr.count,p.count,part.name+' vertex count');
      assert(attr.array.every(Number.isFinite),part.name+' finite attributes');
    }
    for(let i=0;i<p.count;i+=3){
      A.fromBufferAttribute(p,i);B.fromBufferAttribute(p,i+1);C.fromBufferAttribute(p,i+2);
      assert(B.sub(A).cross(C.sub(A)).lengthSq()>1e-20,part.name+' degenerate triangle '+i/3);
      for(let j=i;j<i+3;j++)assert(Math.abs(A.fromBufferAttribute(n,j).lengthSq()-1)<.00001,
        part.name+' invalid normal '+j);
      interiorFaces++;
    }
  }
}
branches.push(['seat to the lower stair',[
  [-5.713,170.8,12.076],[-4.31,170.8,12.08],[-4.31,170.8,14.01],[-4.9,170.8,15.48]
]]);
console.log(inside.rooms.length-1,'chambers, canopy,',inside.lamps.length,'oil lamps and',interiorFaces,'interior faces passed.');
function checkTriangles(part){
  const {attributes,index}=part.geometry;
  const {position:p,normal:n}=attributes;
  for(const a of Object.values(attributes)){
    assert.equal(a.count,p.count);
    assert(a.array.every(Number.isFinite),part.name+' vertex data');
  }
  for(let i=0;i<n.count;i++){
    assert(Math.abs(A.fromBufferAttribute(n,i).lengthSq()-1)<.00001,part.name+' normal');
  }
  const corner=i=>index?index.array[i]:i;
  for(let i=0;i<(index?.count??p.count);i+=3){
    A.fromBufferAttribute(p,corner(i));B.fromBufferAttribute(p,corner(i+1));
    C.fromBufferAttribute(p,corner(i+2));
    assert(B.sub(A).cross(C.sub(A)).lengthSq()>1e-20,part.name+' leaf or branch '+i/3);
  }
}

// The canopy combines masked foliage with opaque bark. Classify whole
// triangles here because the corner of a wide leaf card can have a small
// UV of its own. Sample all four neighbours used by bilinear filtering.
const atlas=await sharp(await makeCanopy()).ensureAlpha().raw().toBuffer({resolveWithObject:true});
function checkBark(mesh){
  const {data,info:{width,height}}=atlas;
  const {index,attributes:{uv}}=mesh.geometry,used=new Set();
  for(let i=0;i<index.count;i+=3){
    const a=index.getX(i),b=index.getX(i+1),c=index.getX(i+2);
    if(Math.max(uv.getX(a),uv.getX(b),uv.getX(c))<.05){
      used.add(a);used.add(b);used.add(c);
    }
  }
  assert(used.size>0,mesh.name+' has no woody branches');
  for(const i of used){
    const x=Math.floor(uv.getX(i)*width-.5),y=Math.floor(uv.getY(i)*height-.5);
    for(const j of [y,y+1])for(const k of [x,x+1])
      assert(data[4*(j*width+k)+3]>250,mesh.name+' bark crosses a transparent texel at '+k+', '+j);
  }
  return used.size;
}

function checkFoliage(part){
  checkTriangles(part);
  assert(part.instanceMatrix.array.every(Number.isFinite),part.name+' transforms');
  assert(part.instanceColor.array.every(Number.isFinite),part.name+' tints');
}

// The optional head must never cut into the jump envelope on the
// existing stair, including the full width between its stone railings.
const face=guardian(),vertical=new Raycaster(),up=new Vector3(0,1,0);
face.material.side=DoubleSide;
checkTriangles(face);
// Each shaped section of the mane and the vault is closed, including
// the undersides seen on the return trip. Pair each edge with its reverse.
{
  const open=new Set(),{index,attributes}=face.geometry,n=attributes.position.count;
  for(let i=0;i<index.count;i+=3)for(let k=0;k<3;k++){
    const a=index.getX(i+k),b=index.getX(i+(k+1)%3);
    if(!open.delete(b*n+a)){
      assert(!open.has(a*n+b),'Reversed or repeated lion facet');
      open.add(a*n+b);
    }
  }
  assert.equal(open.size,0,'Uncapped lion sections');
}
// Both sides of the rear arch must bear on the existing brick cheeks.
for(const x of [1-1.58,1+1.58]){
  vertical.set(A.set(x,140,-104.05),B.set(0,-1,0));
  const top=vertical.intersectObject(site.children[4])[0];
  const base=vertical.intersectObject(face).at(-1);
  assert(top&&base&&base.point.y<=top.point.y&&top.point.y-base.point.y<.3,
    'Lion pier detached from its brick footing');
}
const pawMesh=site.children[13];
for(const part of [site.children[4],site.children[12],pawMesh])checkTriangles(part);
let headroom=Infinity;
for(let i=0;i<241;i++){
  const z=-118+i/15;
  for(let j=-5;j<=5;j++){
    const x=1+.172*j;
    // Measure against the built treads, including the landings. An
    // interpolated ramp would miss the nosing of the highest riser.
    vertical.set(A.set(x,136,z),B.set(0,-1,0));
    const step=vertical.intersectObject(pawMesh)[0];
    assert(step,'Missing limestone tread at '+[x,z]);
    vertical.set(step.point,up);
    const hit=vertical.intersectObject(face)[0];
    if(z>=-109&&z<=-104)assert(hit,'Gap in the vault over the rear stair at '+[x,z]);
    if(hit)headroom=Math.min(headroom,hit.distance);
  }
}
assert(Number.isFinite(headroom)&&headroom>body.height+pace.lift**2/(2*pace.gravity));
console.log('Lion stair clearance under the removable head',headroom.toFixed(3),'m.');
assert.equal(northWicks.length,30);
for(const [x,y,z]of northWicks){
  vertical.set(A.set(x,y+.3,z),B.set(0,-1,0));
  const top=vertical.intersectObject(site.children[11])[0];
  assert(top&&Math.abs(top.point.y-y)<.0001,'unseated wick on the north terrace');
}

function checkGallery(world){
  const g=site.children[11].geometry,points=g.attributes.position;
  const slabs=g.gallerySlabs;
  let tested=0;
  assert.equal(slabs.length,305*3);
  for(const [i,[,end]] of slabs.entries()){
    const top=end-6;
    for(const u of [.035,.5,.965])for(const v of [.035,.5,.965]){
      const corner=q=>A.fromBufferAttribute(points,top+q).clone();
      const p=corner(0).lerp(corner(1),u).lerp(corner(5).lerp(corner(2),u),v);
      const h=world.floorAt(p.x,p.z,p.y+.793,0);
      // The innermost returns actually run under the cliff.
      if(i%3===2&&world.result.ground==='01 · Upper rock')continue;
      assert(Math.abs(h-p.y)<.003,'Gallery support through slab '+i+' at '+p.toArray()+' surface '+world.result.ground+' height '+h);
      tested++;
    }
  }
  console.log('Gallery stone joints',slabs.length,'slabs,',tested,'tread contacts passed.');
}

const camera=new PerspectiveCamera(55,1.4,.064,7800),look=new Vector3();
for(const compact of [false,true]){
  const outer=valley({grass:null,detail:null},canopy,compact,sun);
  const wood=woodland(allRoots,canopy,compact);
  const world=groundIndex(site,court,outer.children[0],[wood,outer],inside.solids);
  checkWildlife(world,compact?'Compact':'Full');
  if(!compact)checkGallery(world);
  const actor=new Walker(world);
  const start=p=>assert(actor.place(...p),'Cannot stand at '+p);
  const label=compact?'Compact':'Full';
  function valid(){
    const {x,y,z,soleX,soleZ}=actor;
    assert(Number.isFinite(x+y+z)&&!world.contact(x,z,y),'Body intersects '+world.result.hit+' at '+[x,y,z]);
    assert(actor.wet<=.4951,'Deep water at '+[x,y,z]);
    if(actor.grounded){
      assert(Math.hypot(x-soleX,z-soleZ)<=body.radius+.00001,'Foot reach');
      const support=world.floorAt(soleX,soleZ,y+.001,0);
      assert(Math.abs(support-y)<.002,'Ground contact at '+[x,y,z]+' height '+support);
    }
  }
  for(const [i,[slug]]of places.entries()){
    start(poseAt(i));valid();actor.pose(camera,true);
    assert(Math.abs(camera.position.y-actor.y-eyeHeight)<.001,'Eye height '+slug);
    camera.getWorldDirection(look);
    assert(Math.abs(look.y-Math.sin(actor.pitch))<.00001);
    assert(Math.abs(look.x-Math.cos(actor.pitch)*Math.cos(actor.yaw))<.00001);
  }
  // Run the same stride from unrelated RAF timestamps. At exact multiples
  // of 1/90 s, timestamp subtraction must not add a collision substep.
  const overlook=places.findIndex(([id])=>id==='overlook');
  for(const hz of [30,45,60,90]){
    const stride=origin=>{
      const player=new Walker(world);
      const [x,y,z]=poseAt(overlook);
      assert(player.place(x,y,z,Math.PI,-.319));
      const samples=[];
      let previous=origin;
      for(let i=1;i<=2*hz;i++){
        const now=origin+1000*i/hz;
        player.tick((now-previous)/1000,i<=hz?1:0);
        player.pose(camera);
        samples.push(camera.position.clone());
        previous=now;
      }
      assert(player.distance>1.8);
      return samples;
    };
    const reference=stride(0);
    for(const origin of [1710,31862.7,312405.417]){
      const repeated=stride(origin);
      const drift=Math.max(...repeated.map((v,i)=>v.distanceTo(reference[i])));
      assert(drift<1e-8,'Camera drift at '+hz+' Hz after a clock offset: '+drift+' m');
    }
  }
  console.log(label,'matched camera paths at 30, 45, 60 and 90 Hz with shifted timestamps.');
  for(const [x,z,y] of [[-12.31,-58.156,182.68],[-17.92,-59.42,182.68],[-6.84,12.02,170.8]]){
    assert(world.contact(x,z,y)&&world.result.hit.endsWith('furnishings'),'Missing furniture collision');
  }
  for(const [x,y,z]of inside.lamps){
    const p=inside.rooms.find(r=>r.lamps.some(l=>l[0]===x&&l[2]===z));
    const level=world.floorAt(x,z,p.base+.14);
    assert(Math.abs(level-p.base)<.023,'Unsupported lamp');
    assert(world.contact(x,z,level)&&world.result.hit.endsWith('furnishings'),'Walked into lamp');
  }
  let frames=0;
  function walk(title,steps,dt,run){
    start(steps[0]);
    for(const [x,y,z] of steps.slice(1)){
      const range=()=>Math.hypot(x-actor.x,z-actor.z);
      let left=range()/(dt*1.1)+120;
      while(range()>Math.max(.112,dt*pace.run)&&left-->0){
        actor.yaw=Math.atan2(z-actor.z,x-actor.x);
        actor.tick(dt,1,0,run);frames++;
        if(frames%17===0)valid();
      }
      const at=[actor.x,actor.y,actor.z].map(v=>v.toFixed(2));
      assert(range()<.235&&Math.abs(actor.y-y)<.62,title+' stalled at '+at+
        ' heading for '+[x,y,z]+' against '+actor.blocked);
    }
    valid();
  }
  for(const [dt,run]of [[1/60,false],[1/30,true]]){
    walk('ascent',climb,dt,run);
    walk('descent',[...climb].reverse(),dt,run);
  }
  for(const [title,route]of branches){
    walk(title,route,1/60,false);
    walk(title+' return',[...route].reverse(),1/30,true);
  }
  // Following the optional arrow should independently reach both ends.
  // This also checks which lane is selected when flights overlap in plan.
  const bearing=directions(climb);
  for(const reverse of [false,true])for(const run of [false,true]){
    const [x,y,z]=reverse?climb.at(-1):climb[0];
    start([x+(reverse?.38:0),y,z+(reverse?0:-.43)]);
    const dt=run?1/30:1/60;
    let guide=bearing(actor,reverse);
    for(let i=0;i<600/dt&&!guide.arrived;i++){
      actor.yaw=guide.yaw;
      actor.tick(dt,1,0,run);
      guide=bearing(actor,reverse);
      if(i%41===0)valid();
    }
    assert.equal(guide.arrival,reverse?'Western gate reached':'Summit reached');
    const [u,v,w]=reverse?climb[0]:climb.at(-1);
    assert(guide.arrived&&Math.hypot(actor.x-u,actor.y-v,actor.z-w)<2.1,'Wrong turn on summit path');
  }
  console.log(label,'Bearings led to both destinations at walking and running speeds.');
  // With the initial orientation, holding forward clears the entire axis.
  start(poseAt(firstPlace));
  for(let i=0;i<60*82;i++)actor.tick(1/60,1,0,true);
  assert(actor.x> -190&&Math.abs(actor.z)<.1,'Straight path from the opening view');
  const before=actor.x;
  assert(!actor.place(-578,.48,-6.8));
  assert.equal(actor.x,before,'A rejected teleport must leave the player in place');
  for(const [x,z]of fountains)assert(!actor.place(x,45,z),'Unsafe air placement');
  start(poseAt(2));actor.yaw=-Math.PI;
  const clock={value:0},waves=footfalls(clock);
  for(let i=0;i<300;i++){
    actor.tick(1/60,1);
    clock.value+=1/60;
    waves.update(actor,true);
  }
  assert(actor.wet>.18&&actor.blocked==='Deep water');valid();
  const rings=waves.uniforms.footprints.value.filter(p=>p.w>0);
  assert(rings.length>0&&rings.every(p=>p.x< -574&&p.x> -578&&Math.abs(p.y-7.52)<.24),'Wake position');
  const settled=waves.uniforms.wetStep.value;
  for(let i=0;i<120;i++){actor.tick(1/60);clock.value+=1/60;waves.update(actor,true)}
  assert.equal(waves.uniforms.wetStep.value,settled,'Stationary player should not splash');
  actor.jump();
  for(let i=0;i<71;i++){actor.tick(1/60);clock.value+=1/60;waves.update(actor,true)}
  assert(waves.uniforms.wetStep.value>settled+1,'Landing in water should splash');
  const landing=waves.uniforms.wetStep.value;
  for(let i=0;i<93;i++){actor.tick(1/60,-1);clock.value+=1/60;waves.update(actor,false)}
  assert.equal(waves.uniforms.wetStep.value,landing,'Paused water');
  const beds=bathBeds(site,court,compact);
  const bytes=beds.image.data,n=beds.image.width;
  assert.equal(bytes.length,n*n);
  assert(Math.abs(Math.max(...Array.from(bytes.subarray(0,200)))-255)<1);
  const sample=(x,z)=>bytes[Math.floor((x+614)/112*n*.75)+Math.floor((z+56)/112*n*.75)*n]*1.53/255;
  for(let i=5;i<10;i++){
    const depth=sample(-558-14.85-(.25+.451*i),7.52);
    assert(Math.abs(depth-(.48-1.179+.153*i))<.012,'Bath tread '+i);
  }
  assert(sample(-593,23)>1.5,'Open water clearance');
  console.log(label,places.length,'landmarks, continuous ascent and descent at both speeds,',
    branches.length,'out-and-back walks, grounding and water depths passed in',frames,'route frames.');

  // Match the waterline in the navigable terrain, planting and optical
  // depth map. Walk into the shallows, stop at the deep edge and walk out.
  const land=outer.children[0],shore=banks(land,compact);
  assert.equal(outer.getObjectByName('Reservoirs').position.y,reservoirLevel);
  assert(!shore.refresh(A.set(-565,3,3)));
  start([-714,land.groundAt(-714,-20),-20,Math.PI,0]);
  for(let i=0;i<620;i++)actor.tick(1/60,1);
  valid();
  assert(actor.wet>.4&&actor.blocked==='Deep water','Reservoir margin');
  assert.equal(district(actor),'Reservoir shore');
  assert.equal(district({x:312,y:171,z:-103}),'Outer forest');
  actor.pose(camera,true);
  assert(shore.refresh(camera.position));
  const {width,data}=shore.texture.image;
  const cell=shore.span/width;
  for(let j=0;j<width;j+=3)for(let i=0;i<width;i+=5){
    const x=shore.origin.x+cell*(i+.5)-shore.span/2;
    const z=shore.origin.y+cell*(j+.5)-shore.span/2;
    const h=land.groundAt(x,z),d=reservoirLevel-h;
    if(d>.0&&d<1.9)assert(Math.abs(d-(data[j*width+i]-19)/123)<.0041,'Shore depth');
  }
  for(let i=0;i<256;i++)actor.tick(1/60,-1);
  valid();assert.equal(actor.wet,0);

  const local=gardenFloor(world,allRoots),wild=wildFloor(world,outer.canopyRoots);
  const patches=local.concat(wild,shore.plants);
  for(const {x,y,z} of patches){
    assert(Math.abs(y-world.floorAt(x,z,212,0))<.002,'Detached plant at '+[x,y,z]);
  }
  for(const {y,id} of shore.plants)if(id===6){
    assert(y>=reservoirLevel-.323&&y<=reservoirLevel+.23,'Reed depth');
  }
  const plants=groundPlants(patches,{value:0},compact);
  assert.equal(plants.children.length,7);
  nearbyTrees(wood,compact);
  assert.equal(wood.children.filter(m=>m.name.startsWith('Fine ')).length,14);
  for(const part of [...wood.children,...plants.children])checkFoliage(part);
  const barkCount=wood.children.reduce((sum,part)=>sum+checkBark(part),0);
  console.log(label,barkCount,'branch vertices mapped to opaque bark.');
  // A move across a cell boundary must retain exactly the same instance
  // order as a direct per-root distance test, including the shadow pass.
  const snapshots=plants.children.map(m=>m.instanceMatrix.array.slice());
  const cull=treeVisibility(plants);
  camera.layers.set(0);
  for(const [x,y,z]of [[-407,3,48],[-391,3,49],[-612,3,-50],[-720,0,-23],[5,164,1],[-407,3,48]]){
    camera.position.set(x,y,z);camera.updateMatrixWorld();cull(camera,true);
    for(const [k,obj] of plants.children.entries()){
      const src=snapshots[k],dst=obj.instanceMatrix.array;
      let seen=0;
      for(let j=0;j<src.length;j+=16){
        const dist=Math.hypot(src[j+12]-x,src[j+13]-y,src[j+14]-z);
        if(dist>=obj.endAt*(1+(j/16*17%39)*.0069))continue;
        for(let l=0;l<16;l++)assert.equal(src[j+l],dst[seen*16+l]);
        seen++;
      }
      assert.equal(obj.count,seen,'Local plant coverage');
    }
  }
  console.log(label,local.length,'garden plants,',wild.length,'wild plants,',shore.plants.length,
    'shore plants, foliage geometry and reservoir wading passed.');

  // Nearby crowns and the static remainder must recover every visible
  // instance exactly once, in both full and compact geometry.
  nearbyTrees(outer,compact);
  const prepare=treeVisibility(outer);
  const collect=()=>{
    const set=new Set();
    outer.traverse(o=>{
      if(!o.isInstancedMesh)return;
      const m=o.instanceMatrix.array;
      for(let j=0;j<o.count;j++){
        const key=m[16*j+12]+','+m[16*j+14];
        assert(!set.has(key),'Duplicate LOD at '+key);set.add(key);
      }
    });
    return set;
  };
  camera.position.set(-696,2,-9);
  camera.lookAt(-696,3,-260);camera.updateMatrixWorld();camera.layers.set(0);
  prepare(camera,false);const full=collect();
  prepare(camera,false,true);const fixed=collect();
  camera.layers.set(3);prepare(camera,false);
  const wind=collect();camera.layers.set(0);
  assert(full.size>0&&wind.size>0&&fixed.size>0);
  assert.equal(wind.size+fixed.size,full.size);
  assert.deepEqual(new Set([...wind,...fixed]),full);
  console.log(label,'forest split',fixed.size,'fixed and',wind.size,'in the breeze');

  if(compact)continue;
  // Sweep a jump towards obstacles, step edges and corners. Include a small
  // strafe to catch diagonal contacts and assert a hard bound on each stride.
  let attempts=0,stopped=new Set();
  for(let i=0;i<places.length;i++)for(let f=0;f<56;f++){
    start(poseAt(i));actor.yaw=f*Math.PI/28;
    const dt=1/(f%2?34:26);
    for(let n=0;n<220;n++){
      const {x,z}=actor;
      if(n%53===14)actor.jump();
      actor.tick(dt,1,n%43>30?.35:0,f%5>1);
      assert(Math.hypot(actor.x-x,actor.z-z)<=dt*pace.run+.0001,'Horizontal snap');
      valid();attempts++;
      if(actor.blocked)stopped.add(actor.blocked);
    }
    for(let j=0;j<60;j++)actor.tick(1/30);
    assert(actor.grounded,'Jump failed to settle');valid();
  }
  for(const s of ['Deep water','Steep edge','Ramparts and foundations','Lamp bowls and spouts'])
    assert(stopped.has(s),'No blocking test for '+s);
  console.log('Checked',attempts,'individual frames of jump, edge and obstacle contacts.');
}
