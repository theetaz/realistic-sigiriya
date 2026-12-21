import assert from 'node:assert/strict';
import {Raycaster,Vector3} from 'three';
import {eyeHeight} from './walker.mjs';
import {places} from './places.mjs';
import {westSurface} from './frescoes.mjs';
import {pockets} from './pictures.mjs';

export function checkHeritage(site){
  const [cliff,trim,art]=[0,11,14].map(i=>site.children[i]);
  const ray=new Raycaster(),a=new Vector3(),b=new Vector3(),c=new Vector3();
  const surface=westSurface(cliff.geometry);
  assert.equal(site.trail.motifs.length,5);
  assert.equal(pockets.length,2);
  assert(art.userData.credit.includes('CC BY 2.0'));
  assert(art.geometry.attributes.uv.array.every(v=>v>=0&&v<=1));
  assert.equal(trim.geometry.burnished.length,site.trail.gallery.length-1);
  const position=art.geometry.attributes.position;
  let joins=0;
  for(let i=0;i<position.count;i++){
    a.fromBufferAttribute(position,i);
    const relief=surface(a.y,a.z)-a.x;
    assert(relief<.083&&relief>=-.039,'Plaster too far from the cliff');
    if(relief<0)joins++;
  }
  assert(joins>0,'Plaster margins must return into the cliff');
  const [,,x,y,z]=places.find(([id])=>id==='paintings');
  let seen=0;
  function painted(eye,target){
    ray.set(eye,c.subVectors(target,eye).normalize());
    return ray.intersectObjects([art,cliff,trim],false)[0]?.object===art;
  }
  for(const shot of site.trail.motifs){
    const target=new Vector3().fromArray(shot.at);
    a.fromArray(shot.normal).setLength(3.23).add(target);
    for(const dy of [-.26,0,.26])for(const dz of [-.27,0,.27]){
      b.copy(target);b.y+=dy*shot.h;b.z+=dz*shot.w;
      assert(painted(a,b),'Obscured painting, '+shot.key);
    }
    const foot=shot.pocket?[ -54,90.88+eyeHeight,-33.5 ]:[ x,y+eyeHeight,z ];
    assert(painted(a.fromArray(foot),target),'Out of sight from the path, '+shot.key);
    seen++;
  }
  console.log('Painted groups visible from the path and detail cameras',seen);
}
