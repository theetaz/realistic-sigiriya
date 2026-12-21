import assert from 'node:assert/strict';
import {Box3, PerspectiveCamera, Raycaster, Vector3} from 'three';
import {formStudy,applyOcclusion} from './model.mjs';
import {bakeOcclusion} from './occlusion.mjs';
import {approach} from './architecture.mjs';
import {frames} from './frames.mjs';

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
console.log('Dimensions, model attributes, framing and sampled route contacts passed.');
