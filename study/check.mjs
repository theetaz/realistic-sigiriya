import assert from 'node:assert/strict';
import {checkHeritage} from './heritage-check.mjs';
import {stretches} from './stretches.mjs';
import {places} from './places.mjs';
import {sinhala} from './sinhala.mjs';
import {stops as galleryStops} from './gallery.mjs';
import {platforms,summitBath} from './platforms.mjs';
import {hill as hillHeight} from './landform.mjs';
import {getCharts,pages} from './charts.mjs';
import {DirectionalLight,Matrix4,DoubleSide,Box3, PerspectiveCamera, Raycaster, Spherical, Vector3} from 'three';
import {formStudy,applyOcclusion} from './model.mjs';
import {bakeOcclusion} from './occlusion.mjs';
import {approach} from './architecture.mjs';
import {inspectionLens,setOrbitCentre} from './inspection.mjs';
import {frames,views,routes} from './frames.mjs';

import {plantings,skinIndex} from './planting.mjs';
import {leafyMaterial,woodland} from './trees.mjs';
import {valleyHeight,valley} from './valley.mjs';
import {treeVisibility} from './tree-visibility.mjs';
import {octagon,southBath} from './boulders.mjs';
import {garden,fountains,pathY,poolY,falls,fallDuration,island,impactRadius,
  lampRows,lampOffset,wickY,pressureStone,opening} from './garden.mjs';
import {gardenTrees} from './garden-light.mjs';
import {lilies} from './lotus.mjs';

const site=formStudy();
const [cliff,hill,boulders,,gate,,,,,roofs]=site.children;
const point=new Vector3(),cap=new Box3();
const shaded=bakeOcclusion(site);
applyOcclusion(site,shaded);
let count=0;
for (const m of site.children) {
  const {position,normal,color}=m.geometry.attributes;
  assert.equal(position.count,normal.count);
  assert.equal(position.count,color.count);
  for (let i=0;i<position.count;i++) {
    point.fromBufferAttribute(position,i);
    assert(Number.isFinite(point.lengthSq()),m.name);
    if(m===cliff&&point.y>=113)cap.expandByPoint(point);
    assert(Math.abs(point.fromBufferAttribute(normal,i).lengthSq()-1)<0.001,m.name);
  }
  assert(color.array.every(c=>c>=0&&c<=1),m.name);
  const index=m.geometry.index;
  if(index) assert(index.array.every(i=>i<position.count),m.name);
  count+=(index?.count??position.count)/3;
}
assert(Number.isInteger(count));
const span=cap.getSize(new Vector3());
console.log('Study meshes',site.children.length,'triangles',count);
console.log('Cap above +113 m, width E–W / length N–S / peak (m)',span.x,span.z,cap.max.y);
assert(Math.abs(span.x-120)<6 && Math.abs(span.z-200)<6);
assert(Math.abs(cap.max.y-180)<0.1);
const sizing=new Box3().setFromObject(gate).getSize(new Vector3());
assert(Math.abs(sizing.x-32)<0.5&&Math.abs(sizing.z-64)<0.5);

// The cap spans and topmost roof height are camera inputs. Project a separate
// point for the southwest gatehouse. This measures a discrepancy, not accuracy.
const camera=new PerspectiveCamera(35,1.5,1,3200);
function extent(mesh,threshold) {
  const a=mesh.geometry.attributes.position, b=new Box3();
  for(let i=0;i<a.count;i++) {
    if(a.getY(i)<threshold)continue;
    b.expandByPoint(point.fromBufferAttribute(a,i).project(camera));
  }
  return [(1+b.min.x)*768,(1+b.max.x)*768,(1-b.max.y)*512];
}
for(const f of frames) {
  camera.position.fromArray(f.from);
  camera.lookAt(...f.at);camera.fov=f.fov;
  camera.updateProjectionMatrix();camera.updateMatrixWorld();
  const [left,right]=extent(cliff,113),roof=extent(roofs,0)[2];
  const measured=[left,right,roof];
  assert(measured.every((value,i)=>Math.abs(value-f.box[i])<1.0));
  const top=point.set(-65,82.05,47).project(camera);
  console.log(f.name,'framing',measured.map(Math.round),'gatehouse top',
    [Math.round((1+top.x)*768),Math.round((1-top.y)*512)],'marked landing',f.gate);
}

// Sample along the principal routes only. These checks cover support depth
// and centreline clearance. They do not prove accessibility or walkability.
const ray=new Raycaster(),down=new Vector3(0,-1,0),inward=new Vector3(0,0,1);
const {path,gallery,ascent}=approach(cliff).centrelines;
function sample(points,test) {
  for(let i=1;i<points.length;i++){
    const a=points[i-1],b=points[i];
    for(let j=0;j<=8;j++)test(new Vector3(...a).lerp(new Vector3(...b),j/8),a,b,i);
  }
}
sample(path,(p,a,b,i)=>{
  ray.set(new Vector3(p.x,230,p.z),down);
  const surface=ray.intersectObjects([hill,boulders,cliff])[0];
  const gap=p.y-surface.point.y;
  assert(gap>0&&gap<(i>path.length-3?10.6:7.7),'Lower path contact at flight '+i);
});
sample(gallery,(p,a,b,i)=>{
  ray.set(p.add(new Vector3(0,-1.6,0)),new Vector3(a[2]-b[2],0,b[0]-a[0]).normalize());
  const anchor=ray.intersectObjects([cliff,boulders])[0];
  assert(anchor && anchor.distance<9,'Gallery anchor near section '+i);
});
sample(ascent.slice(0,-3),(p,a,b,i)=>{
  ray.set(new Vector3(p.x,p.y,-300),inward);
  const gap=ray.intersectObject(cliff)[0]?.point.z-p.z;
  assert(gap>0&&gap<9.6,'Upper stair and rock at flight '+i);
});

// The same shell must carry anchors, keep the gallery floor free and give the
// benches room to meet the rock. Include the terrace corners and edge midpoints.
for(const [i,[cx,cz,w,d,h,depth]] of platforms.entries()){
  if(i===1){
    const deck=platforms[0];
    assert(h-depth<=deck[4]&&h>deck[4],'Northwest inner dais misses its platform');
    continue;
  }
  for(const u of [-0.5,-0.25,0,0.25,0.5])for(const v of [-0.5,0,0.5]){
    const x=cx+u*w,z=cz+v*d;
    ray.set(point.set(x,230,z),down);
    const y=ray.intersectObject(cliff)[0]?.point.y;
    assert(y>=h-depth&&y<h,'Foundation '+i+' misses rock at '+[x,z]+', rock '+y+' m, bed '+(h-depth)+' m, top '+h+' m');
  }
}

// Test overhead clearance separately from the wall anchor. Ground is a single
// elevation, but the overhanging cliff requires intersections from both sides.
const up=new Vector3(0,1,0);
for(const mesh of [cliff,hill,boulders])mesh.material.side=DoubleSide;
let minHeadroom=Infinity;
sample(gallery,(p,a,b,i)=>{
  ray.set(point.set(p.x,230,p.z),down);
  const height=ray.intersectObject(hill)[0]?.point.y;
  assert(height<p.y,'Hill through gallery floor, section '+i);
  ray.set(point.set(p.x,p.y+0.01,p.z),up);
  const hit=ray.intersectObjects([cliff,boulders])[0];
  if(!hit)return;
  assert(hit.face.normal.y<0,'Gallery inside the rock, section '+i);
  assert(hit.distance>2.3,'Gallery obstructed, section '+i);
  minHeadroom=Math.min(minHeadroom,hit.distance);
});
console.log('Sampled gallery, minimum overhead clearance (m)',minHeadroom.toFixed(2));

for(const mesh of [cliff,hill,boulders]){
  const g=mesh.geometry,{position,normal,tangent,uv}=g.attributes;
  assert.equal(uv.count,position.count);
  assert.equal(tangent.count,position.count);
  assert(uv.array.every(v=>Number.isFinite(v)&&v>=0&&v<=1),'Texture coordinates outside page');
  const normalVector=new Vector3();
  for(let i=0;i<position.count;i++){
    normalVector.fromBufferAttribute(normal,i);
    point.fromBufferAttribute(tangent,i);
    assert(Math.abs(point.dot(normalVector))<0.0001&&Math.abs(point.lengthSq()-1)<0.0001,'Invalid tangent basis');
    assert(Math.abs(tangent.getW(i))===1);
  }
  for(const {start,n,m} of getCharts(g)??[]){
    for(let j=1;j<=m;j++){
      const left=start+j*(n+1),right=left+n;
      for(const field of [position,normal,tangent]){
        assert(point.fromBufferAttribute(field,left).equals(normalVector.fromBufferAttribute(field,right)),'Discontinuous seam');
      }
    }
  }
}

// Each detached outcrop must cross the grade. Test against the same analytic
// hill used in construction. This is independent of overlaps between outcrops.
const stones=getCharts(boulders.geometry);
const points=boulders.geometry.attributes.position;
const [sheetWidth,sheetHeight]=pages.shoulder;
for(const [i,{start,n,m,x,y,w,h}] of stones.entries()){
  let min=Infinity,max=-Infinity;
  for(let k=start;k<start+(n+1)*(m+2);k++){
    const dy=points.getY(k)-hillHeight(points.getX(k),points.getZ(k));
    min=Math.min(min,dy);max=Math.max(max,dy);
  }
  assert(min<0&&max>0,'Outcrop '+i+' misses the hillside');
  assert(x>=0&&y>=0&&x+w<=sheetWidth&&y+h<=sheetHeight,'Atlas extent '+i);
  for(let j=0;j<i;j++){
    const b=stones[j];
    assert(x>=b.x+b.w||b.x>=x+w||y>=b.y+b.h||b.y>=y+h,'Overlapping atlas cells '+i+' and '+j);
  }
}
console.log('Checked',stones.length,'outcrops for ground contact and disjoint texture regions.');
// Check the lens against actual triangles, independently of its vertex samples.
const guard=inspectionLens(site),hillBounds=new Box3().setFromObject(site);
const orbitCentre=new Vector3(),direction=new Vector3(),offset=new Spherical();
let probes=0;
for(const mesh of site.children)mesh.material.side=DoubleSide;
for(const v of views) {
  orbitCentre.fromArray(v.at);
  setOrbitCentre(v,camera.position.fromArray(v.from),orbitCentre);
  offset.setFromVector3(direction.fromArray(v.from).sub(orbitCentre));
  offset.phi=Math.min(offset.phi,0.55*Math.PI);
  camera.position.copy(orbitCentre).add(direction.setFromSpherical(offset));
  assert.equal(guard(camera,orbitCentre),camera,'Camera moved at preset '+v.name);
  for(const angle of [offset.phi,0.55*Math.PI])for(let i=0;i<8;i++){
    direction.setFromSphericalCoords(1,angle,offset.theta+i*Math.PI/4);
    camera.position.copy(orbitCentre).addScaledVector(direction,24);
    const eye=guard(camera,orbitCentre);
    const distance=eye.position.distanceTo(orbitCentre);
    assert(Math.abs(distance/eye.zoom-24)<1e-4,'Zoom scale changed at '+v.name);
    if(!hillBounds.containsPoint(orbitCentre)){
      // The mountain is behind some exterior orbits. Check the actual
      // eye-to-pivot segment and require the entire orbit to stay outside.
      assert.equal(eye,camera,'Exterior orbit must not jump over the hill');
      assert(hillBounds.distanceToPoint(eye.position)>camera.near);
      ray.set(eye.position,direction.negate());
      const hit=ray.intersectObjects(site.children,false)[0];
      assert(!hit||hit.distance>distance+camera.near,'Blocked exterior orbit at '+v.name);
    }else{
      ray.set(point.copy(orbitCentre).addScaledVector(direction,440),direction.negate());
      const hit=ray.intersectObjects(site.children,false)[0];
      assert(!hit||distance-(440-hit.distance)>camera.near,'Camera inside model at '+v.name);
    }
    probes++;
  }
}
console.log('Checked',probes,'close views against the model surface.');
console.log('Dimensions, framing, route samples, terrace supports, UVs and tangent frames passed.');


// The close garden pivots on the causeway. The camera has the same line
// of sight toward the cap as the original long-range composition.
const gardenView=views.find(view=>view.orbitDistance);
const eyePoint=new Vector3(...gardenView.from),aim=new Vector3(...gardenView.at);
const forward=aim.clone().sub(eyePoint).normalize();
setOrbitCentre(gardenView,eyePoint,aim);
assert(Math.abs(eyePoint.distanceTo(aim)-gardenView.orbitDistance)<1e-6);
assert(aim.clone().sub(eyePoint).normalize().dot(forward)>.999999);
assert(Math.abs(eyePoint.y-pathY-1.73)<.001);
for(const r of [2.45,gardenView.orbitDistance,48])for(let i=0;i<16;++i){
  camera.position.copy(aim).add(direction.setFromSphericalCoords(r,Math.PI*.48,Math.PI*i/8));
  assert.equal(guard(camera,aim),camera,'Garden orbit pulled toward hill');
}

// Root positions must be supported by the final visible geometry. The
// contacts on the hill use the same upward triangles as the exported mesh.
const roots=plantings(site),support=skinIndex(site);
for(const p of roots){
  const at=support(p.x,p.z);
  if(p.bed!==undefined){
    assert(at.layer===6&&Math.abs(at.y-platforms[p.bed][4]-.239)<.002,'Unsupported terrace root');
  }else assert(at.layer>=0&&at.layer<3,'Unsupported hillside root');
  assert(Math.abs(at.y-p.y)<1e-5,'Root slipped off its surface');
  assert(p.h>0&&p.wide>0&&p.colour.every(Number.isFinite));
}
const court=garden(),gardenRocks=court.children.find(m=>m.userData.layer==='base');
const gardenRoots=gardenTrees(gardenRocks);
for(const p of gardenRoots){
  ray.set(point.set(p.x,46,p.z),down);
  const surface=ray.intersectObjects(court.children)[0];
  const y=surface?.point.y??valleyHeight(p.x,p.z);
  if(p.onBoulder)assert.equal(surface?.object,gardenRocks,'Missing rock pocket');
  else assert(!surface||surface.object.userData.surface==='grass','Root inside '+surface?.object.name+' at '+p.x+', '+p.z);
  assert(Math.abs(y-p.y)<.05,'Unsupported garden root');
}
for(const compact of [false,true]){
  const forest=woodland([...roots,...gardenRoots],leafyMaterial(null),compact);
  assert.deepEqual(forest.children.map(o=>o.treeId).sort((a,b)=>a-b),Array.from({length:14},(_,i)=>i));
  assert.equal(forest.children.reduce((sum,o)=>sum+o.count,0),roots.length+gardenRoots.length);
  for(const tree of forest.children){
    assert(tree.isInstancedMesh);
    assert.equal(tree.count,tree.instanceColor.count);
    assert(tree.instanceMatrix.array.every(Number.isFinite));
    assert(tree.geometry.attributes.normal.array.every(Number.isFinite));
  }
  // A shadow refresh after two different crops must put back every caster
  // with the same transform and tint, even if it is behind the camera.
  const before=forest.children.map(t=>[t.instanceMatrix.array.slice(),t.instanceColor.array.slice()]);
  const select=treeVisibility(forest);
  for(const v of [views[7],views[3]]){
    camera.position.fromArray(v.from);camera.lookAt(...v.at);camera.updateMatrixWorld();
    select(camera,false);
    const shown=forest.children.reduce((sum,t)=>sum+t.count,0);
    assert(shown>0&&shown<roots.length+gardenRoots.length,'Tree visibility '+v.name);
  }
  select(camera,true);
  for(const [i,t] of forest.children.entries()){
    assert.equal(t.count,t.instanceMatrix.count);
    assert.deepEqual(t.instanceMatrix.array,before[i][0]);
    assert.deepEqual(t.instanceColor.array,before[i][1]);
  }

  // A shadow refresh may coincide with a pool reflection. Every root still
  // casts its shadow, but the colour pass must select exactly the same trees
  // in the same order as when the shadow map is reused.
  const instance=(m,c,i)=>[...m.subarray(16*i,16*i+16),...c.subarray(3*i,3*i+3)].join(',');
  const batch=t=>Array.from({length:t.count},(_,i)=>
    instance(t.instanceMatrix.array,t.instanceColor.array,i));
  const all=forest.children.map(t=>batch(t).sort());
  camera.position.fromArray(views[7].from);
  camera.lookAt(...views[7].at);camera.updateMatrixWorld();
  select(camera,false,false,true);
  const mirror=forest.children.map(batch);
  const reflected=mirror.reduce((n,a)=>n+a.length,0);
  assert(reflected>0&&reflected<roots.length+gardenRoots.length,'Expected a filtered reflection');
  select(camera,true,false,true);
  for(const [i,t] of forest.children.entries()){
    assert.deepEqual(batch(t).sort(),all[i],'Missing or duplicate shadow caster');
    t.onBeforeRender();
    assert.deepEqual(batch(t),mirror[i],'Pool changed during shadow refresh');
  }
  select(camera,true);
  for(const [i,t] of forest.children.entries()){
    t.onBeforeRender();
    assert.equal(t.count,t.instanceMatrix.count);
    assert.deepEqual(t.instanceMatrix.array,before[i][0]);
    assert.deepEqual(t.instanceColor.array,before[i][1]);
  }

  // Check roots against the rendered triangles on both valley meshes,
  // including the outer belt where the terrain sampling is coarsest.
  const sun=new DirectionalLight();
  sun.position.set(-296,215,412);
  const outside=valley({grass:null,detail:null},leafyMaterial(null),compact,sun);
  const terrain=outside.children[0];
  const transform=new Matrix4();
  let checked=0;
  for(const group of outside.children.slice(2))for(const batch of group.children){
    for(let i=0;i<10;i++){
      batch.getMatrixAt(Math.floor((i+.5)*batch.count/10),transform);
      const [x,y,z]=transform.elements.slice(12,15);
      ray.set(point.set(x,240,z),down);
      const root=ray.intersectObject(terrain,false)[0];
      assert(root&&Math.abs(root.point.y-y)<.005,'Detached valley tree at '+[x,y,z]);
      checked++;
    }
  }
  assert.equal(checked,60);

  // Every original valley cell must be partitioned exactly once. Check in
  // plan, where vertical offsets and shading cannot hide overlapping faces.
  const g=terrain.geometry,original=g.index.array;
  const lakes=outside.getObjectByName('Reservoirs'),wet=lakes.geometry;
  assert.equal(terrain.position.y,lakes.position.y);
  const columns=terrain.segmentsPerRing,cells=terrain.cellOffsets;
  assert.equal(cells[0],0);
  assert.equal(cells.at(-1),original.length);
  const area=(p,i,j,k)=>(p.getZ(j)-p.getZ(i))*(p.getX(k)-p.getX(i))-
    (p.getX(j)-p.getX(i))*(p.getZ(k)-p.getZ(i));
  const grid=g.attributes.position;
  let footprint=0,display=0;
  for(let i=0;i<cells.length-1;i++){
    assert(cells[i+1]>=cells[i]&&(cells[i+1]-cells[i])%3===0);
    const j=i%columns===columns-1?i+1-columns:i+1;
    footprint+=area(grid,i,i+columns,j)+area(grid,j,i+columns,j+columns);
    // Any new vertex ON the outer perimeter is rounded to float32. Include
    // that tiny wedge in the expected area. Interior edges cancel exactly.
    if(i+columns>=cells.length-1){
      const a=i+columns,b=j+columns,h=grid.getY(a),k=grid.getY(b);
      if(h*k<0){
        const x=grid.getX(a),z=grid.getZ(a),dx=grid.getX(b)-x,dz=grid.getZ(b)-z;
        const t=h/(h-k);
        footprint+=(Math.fround(z+t*dz)-z)*dx-(Math.fround(x+t*dx)-x)*dz;
      }
    }
  }
  const banks=new Set(),rim=terrain.shoreline;
  const id=(x,z)=>x+','+z;
  for(let i=0;i<rim.length;i+=4)banks.add(id(rim[i],rim[i+1])+' '+id(rim[i+2],rim[i+3]));
  assert(banks.size>5000);
  for(const geo of [g,wet]){
    const {position:p,bedDepth}=geo.attributes,idx=geo.index.array;
    const at=i=>id(p.getX(i),p.getZ(i)),shared=new Set();
    if(geo===wet)for(let i=0;i<p.count;i++){
      assert.equal(p.getY(i),0);
      assert(bedDepth.getX(i)>=0);
      const ground=terrain.groundAt(p.getX(i),p.getZ(i));
      assert(Math.abs(ground+bedDepth.getX(i)-lakes.position.y)<.0005,'Incorrect lake bed');
    }
    for(let i=0;i<idx.length;i+=3){
      const size=area(p,idx[i],idx[i+1],idx[i+2]);
      assert(size>0,'Reversed or collapsed basin triangle');
      display+=size;
      for(let j=0;j<3;j++){
        const a=idx[i+j],b=idx[i+(j+1)%3];
        assert(p.getY(a)>=0,'Submerged triangle still in land pass');
        if(geo===wet?bedDepth.getX(a)||bedDepth.getX(b):p.getY(a)||p.getY(b))continue;
        const key=at(a)+' '+at(b),opposite=at(b)+' '+at(a);
        // A short chord may form an internal edge in a shallow triangle.
        if(shared.has(opposite))shared.delete(opposite);else shared.add(key);
      }
    }
    assert.equal(shared.size,banks.size);
    for(const segment of shared)assert(banks.has(segment)||banks.has(segment.split(' ').reverse().join(' ')),'Lake seam');
  }
  assert(Math.abs(display-footprint)<.001,'Overlap or gap in valley');
  console.log(compact?'Compact':'Full',banks.size,'shoreline segments,',wet.index.count/3,'water triangles.');

  // The angular split may skip off-screen patches only. Reconstruct the
  // exact collection of ordered triangles, including every partly dry cell.
  const cropValley=stretches([terrain]);
  const reordered=g.index.array,covered=new Set();
  const face=(src,i)=>(src[i]*grid.count+src[i+1])*grid.count+src[i+2];
  assert(Number.isSafeInteger(grid.count**3));
  assert.equal(reordered.length,original.length);
  for(let i=0;i<original.length;i+=3)covered.add(face(original,i));
  assert.equal(covered.size,original.length/3);
  for(let i=0;i<reordered.length;i+=3)assert(covered.delete(face(reordered,i)),'Unknown or duplicate valley triangle');
  assert.equal(covered.size,0,'Missing valley triangle');
  const eye=new PerspectiveCamera(55,1.66,.15,7800);
  for(const [x,y,z,lookX,lookZ] of [[-603,3,0,1,0],[0,184,6,0,-1],[177,8,14,0,1]]){
    eye.position.set(x,y,z);eye.lookAt(x+lookX,y, z+lookZ);eye.updateMatrixWorld();
    cropValley(eye,false);
    const drawn=new Uint8Array(reordered.length/3);
    for(const {start,count} of g.groups)drawn.fill(1,start/3,(start+count)/3);
    const total=drawn.reduce((a,b)=>a+b,0);
    assert(total>0&&total<drawn.length,'No valley culling');
    for(let i=0;i<drawn.length;i++){
      if(drawn[i])continue;
      for(const k of [0,1,2]){
        point.fromBufferAttribute(g.attributes.position,reordered[i*3+k]).applyMatrix4(terrain.matrixWorld).project(eye);
        assert(Math.max(Math.abs(point.x),Math.abs(point.y),Math.abs(point.z))>1,'Visible terrain clipped');
      }
    }
  }
  console.log(compact?'Compact':'Full','tree culling, shadow restore and',checked,'valley contacts passed.');
}
console.log('Plant contacts',roots.length,'on the hill,',gardenRoots.length,'in the garden.');

court.add(lilies());
for(const part of court.children){
  const {attributes,index}=part.geometry;
  assert(attributes.position.array.every(Number.isFinite),part.name);
  assert(attributes.color.array.every(c=>c>=0&&c<=1),part.name);
  assert(attributes.normal.count===attributes.position.count);
  if(index)assert(index.array.every(i=>i<attributes.position.count),part.name);
  for(let i=0;i<attributes.normal.count;i++){
    assert(Math.abs(point.fromBufferAttribute(attributes.normal,i).lengthSq()-1)<.001,'Invalid normal in '+part.name);
  }
}
const ponds=court.children.find(part=>part.userData.surface==='water');
function waterLevel(x,z){
  ray.set(point.set(x,5,z),down);
  return ray.intersectObject(ponds,false)[0]?.point.y;
}
for(const dir of [-1,1])for(const side of [-1,1]){
  for(const [x,z] of [[24,8],[8,24],[29,34]]){
    assert(Math.abs(waterLevel(island+dir*x,side*z)-poolY)<1e-5);
  }
}
for(const [x,z] of [[island,0],[island+7,11],[island-30,0],[island,26]]){
  assert.equal(waterLevel(x,z),undefined,'Dry crossing or island flooded');
}
for(const [k,[x,z]] of fountains.entries())for(let i=0;i<8;i++){
  const angle=i*Math.PI/4;
  assert(Math.abs(waterLevel(x+impactRadius(k)*Math.cos(angle),z+impactRadius(k)*Math.sin(angle))-poolY)<1e-5);
}
for(const z of falls.z){
  const impact=falls.x-falls.speed*fallDuration;
  assert(Math.abs(waterLevel(impact-.05,z)-poolY)<1e-5);
  assert(Math.abs(waterLevel(falls.x+.12,z)-falls.y)<1e-5);
  assert(Math.abs(falls.y-4.905*fallDuration**2-poolY)<1e-5);
}
console.log('Four L-shaped ponds, dry crossings, both spillways and',fountains.length,'fountain impact areas passed.');

// Test the eastern baths separately. Reflecting the northern pool in the
// axis would incorrectly flood both of these dry corners in the south.
for(let i=0;i<8;i++){
  const a=i*Math.PI/4;
  const sample=r=>waterLevel(octagon.x+Math.cos(a)*r,octagon.z+Math.sin(a)*r);
  assert(Math.abs(sample(octagon.apothem-.46)-poolY)<1e-5);
  assert.equal(sample(octagon.apothem+1),undefined,'Octagon overflows side '+i);
}
assert(Math.abs(waterLevel(southBath.x,southBath.z)-poolY)<1e-6);
for(const s of [-1,1])assert.equal(waterLevel(southBath.x+13.8*s,southBath.z),undefined);
const bowls=court.children.find(part=>part.userData.surface==='bronze');
const coping=court.getObjectByName('Carved coping and steps');
function heightAt(mesh,x,z,y=5){
  ray.set(point.set(x,y,z),down);
  return ray.intersectObject(mesh,false)[0]?.point.y;
}
for(const x of lampRows)for(const z of [-lampOffset,lampOffset]){
  assert(Math.abs(heightAt(bowls,x,z)-wickY)<.001,'Off-centre lamp at '+[x,z]);
}
for(const [x,z] of fountains.slice(4)){
  assert(Math.abs(heightAt(coping,x,z)-pressureStone.height)<1e-5);
  for(let i=0;i<pressureStone.perforations;i++){
    const [dx,dz]=opening(i);
    const y=heightAt(coping,x+dx,z+dz);
    assert(y==null||y<poolY,'Fountain stone blocks jet '+[x,z,i]);
  }
}
const eastward=new Vector3(1,0,0);
for(const z of [0,-6.58,6.58]){
  ray.set(point.set(-624,4.48,z),eastward);
  const passage=ray.intersectObjects(court.children,false)[0];
  assert(!passage||passage.distance>9.2,'Blocked western portal at '+z);
  ray.set(point.set(-618,5,z),down);
  const threshold=ray.intersectObjects(court.children,false)[0];
  assert(Math.abs(threshold.point.y-3.56)<.001,'No western landing at '+z);
}
let archHits=0,least=Infinity;
gardenRocks.material.side=DoubleSide;
for(let x=-177;x<=-165;x+=.5){
  ray.set(point.set(x,8.2+.525*(x+178)+.4,(x+178)/2.4),up);
  const ceiling=ray.intersectObject(gardenRocks,false)[0];
  if(!ceiling)continue;
  assert(ceiling.face.normal.y<0&&ceiling.distance>2.3,'Boulder arch obstructed at '+x);
  archHits++;least=Math.min(least,ceiling.distance);
}
assert(archHits>=8,'Rocks no longer span the stair');
console.log('Eastern baths,',lampRows.length*2,'lamps, drilled fountains and three portals passed. Minimum sampled arch clearance (m)',least.toFixed(2));

// Subviews may use optical zoom near the cap. Confirm that the corrected
// eye still looks down the authored sightline and never crosses the surface.
const names=new Set();
for(const [id,{stops}] of Object.entries(routes)){
  assert(stops.includes(views[id]));
  for(const v of stops){
    assert(!names.has(v.name));names.add(v.name);
    orbitCentre.fromArray(v.at);
    setOrbitCentre(v,camera.position.fromArray(v.from),orbitCentre);
    const length=camera.position.distanceTo(orbitCentre);
    assert(v.span>0&&length>=(v.orbitDistance?2.45:24));
    const adjusted=guard(camera,orbitCentre,id==='7');
    assert(Math.abs(adjusted.position.distanceTo(orbitCentre)/adjusted.zoom-length)<1e-4);
    assert(adjusted.position.y>poolY);
    const axis=point.subVectors(camera.position,orbitCentre).normalize();
    assert(direction.subVectors(adjusted.position,orbitCentre).normalize().dot(axis)>.99999);
  }
}
assert.equal(names.size,19);
const bath=site.children[7];
assert(Math.abs(heightAt(bath,summitBath.x,summitBath.z,240)-summitBath.level)<.0001);
console.log(names.size,'route views and summit pool elevation passed.');
checkHeritage(site);

// Catch missing names, lost placeholders and accidental English fallbacks.
const words=[
  'Performance mode','Lower the 3D resolution for smoother movement.',
  'Crouch','Stand up','Toss a pebble · Click the water or press F','Tap the water to toss a pebble',
  'Aim at nearby water','Resume motion to toss a pebble','Pause water, wildlife, wind and flames',
  'Play water, wildlife, wind and flames',
  ...places.map(p=>p[1]),...galleryStops.flatMap(([,name,note])=>[name,note]),
  ...[...frames,...views,...Object.values(routes).flatMap(r=>r.stops)]
    .flatMap(v=>[v.name,v.note,v.caption]).filter(Boolean)
];
for(const text of new Set(words))assert(Object.hasOwn(sinhala,text),'Missing Sinhala for '+text);
const slots=s=>s.match(/\{[0-9]+\}/g)?.sort()??[];
for(const [text,si] of Object.entries(sinhala)){
  assert(/[\u0d80-\u0dff]/u.test(si),'Missing Sinhala text for '+text);
  assert.deepEqual(slots(text),slots(si),text);
}
console.log('Checked',Object.keys(sinhala).length,'Sinhala entries including the map, gallery and orbit guide.');
