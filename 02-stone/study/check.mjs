import assert from 'node:assert/strict';
import {platforms} from './platforms.mjs';
import {hill as hillHeight} from './landform.mjs';
import {getCharts,pages} from './charts.mjs';
import {DoubleSide,Box3, PerspectiveCamera, Raycaster, Spherical, Vector3} from 'three';
import {formStudy,applyOcclusion} from './model.mjs';
import {bakeOcclusion} from './occlusion.mjs';
import {approach} from './architecture.mjs';
import {inspectionLens} from './inspection.mjs';
import {frames,views} from './frames.mjs';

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
  assert(gap>0&&gap<(i>6?10.6:7.7),'Lower path contact at flight '+i);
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
const guard=inspectionLens(site);
const orbitCentre=new Vector3(),direction=new Vector3(),offset=new Spherical();
let probes=0;
for(const mesh of site.children)mesh.material.side=DoubleSide;
for(const v of views) {
  orbitCentre.fromArray(v.at);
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
    ray.set(point.copy(orbitCentre).addScaledVector(direction,440),direction.negate());
    const hit=ray.intersectObjects(site.children,false)[0];
    assert(!hit||distance-(440-hit.distance)>camera.near,'Camera inside model at '+v.name);
    probes++;
  }
}
console.log('Checked',probes,'close views against the model surface.');
console.log('Dimensions, framing, route samples, terrace supports, UVs and tangent frames passed.');

