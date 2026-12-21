import {DynamicDrawUsage,Frustum,Matrix4,Sphere} from 'three';

// Static transforms make it possible to cache one conservative sphere per
// plant. Draw the compacted prefix in its original order, in the same batch.
// No geometries or materials are duplicated. The GLB keeps the full arrays.
export function treeVisibility(root){
  const frustum=new Frustum(),matrix=new Matrix4(),sphere=new Sphere();
  const batches=[];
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
      centres[4*i+3]=sphere.radius+.02;
    }
    transform.setUsage(DynamicDrawUsage);
    colour.setUsage(DynamicDrawUsage);

    function select(all){
      if(all&&obj.count===count)return;
      let end=0,dirty=false;
      for(let i=0;i<count;i++){
        if(!all){
          sphere.center.fromArray(centres,4*i);
          sphere.radius=centres[4*i+3];
          if(!frustum.intersectsSphere(sphere))continue;
        }
        if(active[end]!==i){
          active[end]=i;
          for(let k=0;k<16;k++)transform.array[end*16+k]=matrices[i*16+k];
          for(let k=0;k<3;k++)colour.array[end*3+k]=tints[i*3+k];
          dirty=true;
        }
        end++;
      }
      obj.count=end;
      if(dirty)transform.needsUpdate=colour.needsUpdate=true;
    }
    batches.push({obj,select});
  });
  return function prepare(camera,shadows){
    // A cached water-only draw has no tree layer. Changing the tree arrays
    // there would throw away the benefit of the static colour/depth image.
    if(!camera.layers.isEnabled(0))return;
    matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
    frustum.setFromProjectionMatrix(matrix);
    for(const {obj,select} of batches){
      // A tree behind the camera can still shade a visible building.
      select(shadows&&obj.castShadow);
    }
  };
}
