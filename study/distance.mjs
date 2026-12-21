import {BufferAttribute} from 'three';

// Select an index list for the colour pass only. Shadows, raycasts,
// the sculpture's near depth pass and the orbit inspector use the source.
export function distantStone(site,head,levels,onFoot){
  for(const {id,from,vertices,data} of levels){
    const mesh=id<0?head:site.children[id],g=mesh.geometry;
    const fine=g.index;
    if(g.attributes.position.count!==vertices)throw Error('Mismatched cliff detail');
    if(!g.boundingBox)g.computeBoundingBox();
    const Index=fine.array.constructor;
    const far=new BufferAttribute(new Index(data.buffer,data.byteOffset,data.byteLength/Index.BYTES_PER_ELEMENT),1);
    let start,count;
    const before=mesh.onBeforeRender,after=mesh.onAfterRender;
    mesh.onBeforeRender=function(renderer,scene,camera){
      before.apply(this,arguments);
      if(!onFoot()||!g.drawRange.count)return;
      const lens=Math.max(1,camera.projectionMatrix.elements[5]/2.08);
      if(g.boundingBox.distanceToPoint(camera.position)<from*lens)return;
      start=g.drawRange.start;count=g.drawRange.count;
      g.setIndex(far);g.setDrawRange(0,far.count);
    };
    mesh.onAfterRender=function(){
      if(g.index===far){
        g.setIndex(fine);g.setDrawRange(start,count);
      }
      after.apply(this,arguments);
    };
  }
}
