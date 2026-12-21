import {Box3,BufferAttribute,Frustum,Matrix4,Vector3} from 'three';

// Each source ring of the valley spans a full turn. Batch adjacent sectors
// so a horizontal view can skip the landscape behind the viewer. Keep the
// source grid for contact and shore queries. Only the renderer uses groups.
function sectors(obj){
  const n=obj.segmentsPerRing,step=n/24,g=obj.geometry,cells=obj.cellOffsets;
  // A clipped cell can have zero, one or several land triangles.
  const length=cells.length-1;
  const src=g.index.array,index=new src.constructor(src.length),pos=g.attributes.position;
  const patches=[],v=new Vector3();
  let end=0;
  for(let a=0;a<n;a+=step){
    for(let b=0;b<length;b+=24*n){
      const start=end,box=new Box3();
      for(let ring=b;ring<Math.min(length,b+24*n);ring+=n){
        for(let i=cells[ring+a];i<cells[ring+a+step];i++){
          const j=src[i];
          index[end++]=j;
          box.expandByPoint(v.fromBufferAttribute(pos,j));
        }
      }
      if(end>start)patches.push({start,end,box:box.applyMatrix4(obj.matrixWorld)});
    }
  }
  g.setIndex(new BufferAttribute(index,1));
  obj.material=[obj.material];
  return frustum=>{
    g.clearGroups();
    let last;
    for(const patch of patches){
      if(!frustum.intersectsBox(patch.box))continue;
      if(last&&patch.start-last.start-last.count<6*24*step)last.count=patch.end-last.start;
      else{
        g.addGroup(patch.start,patch.end-patch.start,0);
        last=g.groups.at(-1);
      }
    }
  };
}

// The cliff, gardens and terrain span hundreds of metres per draw. Skip runs
// outside the frustum without reordering or uploading vertices during travel.
// Retain all off-camera casters for shadow updates and full topology for wire.
export function stretches(meshes){
  const frustum=new Frustum(),matrix=new Matrix4(),v=new Vector3(),batches=[];
  const span=144*3,land=[];
  for(const obj of meshes){
    if(!obj.isMesh||obj.isInstancedMesh||obj.geometry.isInstancedBufferGeometry)continue;
    if(obj.segmentsPerRing){
      land.push(sectors(obj));continue;
    }
    const g=obj.geometry,pos=g.attributes.position,src=g.index?.array;
    const count=src?.length??pos.count;
    if(count<27000||g.groups.length||!obj.frustumCulled)continue;
    const bounds=[];
    for(let i=0;i<count;i+=span){
      const end=Math.min(count,i+span),box=new Box3();
      for(let j=i;j<end;j++){
        box.expandByPoint(v.fromBufferAttribute(pos,src?src[j]:j));
      }
      bounds.push(box.expandByScalar(.35).applyMatrix4(obj.matrixWorld));
    }
    batches.push({g,count,bounds});
  }
  return (camera,all)=>{
    if(!camera.layers.isEnabled(0))return;
    frustum.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
    // The valley receives shadows but casts none.
    for(const update of land)update(frustum);
    for(const {g,count,bounds}of batches){
      let start=0,end=bounds.length;
      if(!all){
        while(start<end&&!frustum.intersectsBox(bounds[start]))start++;
        while(end>start&&!frustum.intersectsBox(bounds[end-1]))end--;
      }
      g.setDrawRange(start*span,Math.max(0,Math.min(count,end*span)-start*span));
    }
  };
}
