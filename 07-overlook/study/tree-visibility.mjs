import {windRange} from './wind.mjs';
import {DynamicDrawUsage,Frustum,Matrix4,Sphere} from 'three';

// Short-range meshes share one index per batch. Only the current cell
// and its eight neighbours can contribute. Retain the original draw order
// when crossing a cell or switching to the mirrored camera.
function spatialIndex(matrices,reach){
  const cells=new Map(),ids=[];
  const step=Math.ceil(1.27*reach),key=(x,z)=>Math.floor(x/step)*16384+Math.floor(z/step);
  for(let i=0;i<matrices.length;i+=16){
    const c=key(matrices[i+12],matrices[i+14]);
    if(!cells.has(c))cells.set(c,[]);
    cells.get(c).push(i/16);
  }
  let previous;
  return eye=>{
    const current=key(eye.x,eye.z);
    if(current===previous)return ids;
    previous=current;ids.length=0;
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
      const group=cells.get(current+i*16384+j);
      if(group)for(const id of group)ids.push(id);
    }
    return ids.sort((a,b)=>a-b);
  };
}

// A mesh outside the render layers can have an upload pending. Retain
// its longest dirty prefix until Three.js actually submits the buffer.
function upload(attribute,count){
  const pending=attribute.updateRanges[0];
  const size=count*attribute.itemSize;
  if(pending)pending.count=Math.max(pending.count,size);
  else attribute.addUpdateRange(0,size);
  attribute.needsUpdate=true;
}

// Static transforms make it possible to cache one conservative sphere per
// plant. Draw the compacted prefix in its original order, in the same batch.
// No geometries or materials are duplicated. The GLB keeps the full arrays.
export function treeVisibility(root){
  const frustum=new Frustum(),matrix=new Matrix4(),sphere=new Sphere();
  const batches=[];
  let phase=0,eye,near=0,reflection=false;
  root.updateMatrixWorld(true);
  root.traverse(obj=>{
    if(!obj.isInstancedMesh||!obj.instanceColor)return;
    const count=obj.count;
    const transform=obj.instanceMatrix,colour=obj.instanceColor;
    const matrices=transform.array.slice(),tints=colour.array.slice();
    const active=new Int32Array(count);
    const centres=new Float32Array(count*4);
    if(!obj.geometry.boundingSphere)obj.geometry.computeBoundingSphere();
    for(let i=0;i<count;i++){
      active[i]=i;
      obj.getMatrixAt(i,matrix);
      matrix.premultiply(obj.matrixWorld);
      sphere.copy(obj.geometry.boundingSphere).applyMatrix4(matrix);
      sphere.center.toArray(centres,4*i);
      centres[4*i+3]=sphere.radius*1.065+.04;
    }
    transform.setUsage(DynamicDrawUsage);
    colour.setUsage(DynamicDrawUsage);

    const local=obj.endAt&&count>768?spatialIndex(matrices,obj.endAt):null;
    // A shadow refresh needs off-screen casters. During a pool reflection,
    // put them after the visible trees. Three renders all shadow maps before
    // onBeforeRender, where the mirror can use its usual, shorter prefix.
    const extra=obj.castShadow?new Int32Array(count):null;
    let visible=-1;
    if(extra){
      const before=obj.onBeforeRender;
      obj.onBeforeRender=function(){
        if(visible>=0)obj.count=visible;
        before.apply(this,arguments);
      };
    }
    function select(all){
      const ids=local?.(eye);
      const n=ids?ids.length:count;
      let end=0,dirty=false,hidden=0;
      function append(i){
        if(active[end]!==i){
          active[end]=i;
          for(let k=0;k<16;k++)transform.array[end*16+k]=matrices[i*16+k];
          for(let k=0;k<3;k++)colour.array[end*3+k]=tints[i*3+k];
          dirty=true;
        }
        end++;
      }
      for(let cursor=0;cursor<n;cursor++){
        const i=ids?ids[cursor]:cursor;
        const x=matrices[16*i+12]-eye.x,y=matrices[16*i+13]-eye.y,z=matrices[16*i+14]-eye.z;
        const d2=x*x+y*y+z*z;
        // A slightly different transition per root avoids a visible ring.
        const spread=1+(i*17%39)*.0069;
        if(obj.startAt!==undefined&&d2<(obj.startAt*spread)**2)continue;
        if(obj.endAt!==undefined&&d2>=(obj.endAt*spread)**2)continue;
        const moves=d2<windRange*windRange;
        if((phase===1&&moves)||(phase===2&&!moves))continue;
        if(!all||reflection){
          sphere.center.fromArray(centres,4*i);
          sphere.radius=centres[4*i+3];
          // The mirror filters details below this angular size. Apply the
          // same cutoff whether a shadow map is refreshed or reused.
          if((reflection&&sphere.radius**2<d2*.000062)||!frustum.intersectsSphere(sphere)){
            if(all)extra[hidden++]=i;
            continue;
          }
        }
        if(moves)near++;
        append(i);
      }
      visible=hidden?end:-1;
      for(let j=0;j<hidden;j++)append(extra[j]);
      obj.count=end;
      if(dirty){upload(transform,end);upload(colour,end)}
    }
    batches.push({obj,select});
  });
  return function prepare(camera,shadows,still=false,mirror=false){
    // A cached frame draws distant trees once. The second pass then keeps
    // just the near crowns in each instance buffer until the viewer moves.
    const breeze=camera.layers.isEnabled(3)&&!camera.layers.isEnabled(0);
    if(!camera.layers.isEnabled(0)&&!breeze)return 0;
    if(breeze&&phase===2)return near;
    phase=still?1:breeze?2:0;reflection=mirror;
    eye=camera.position;near=0;
    matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
    frustum.setFromProjectionMatrix(matrix);
    for(const {obj,select} of batches)select(!phase&&shadows&&obj.castShadow);
    return near;
  };
}
