import {MeshoptSimplifier} from 'three/addons/libs/meshopt_simplifier.module.js';

// Reuse the full-resolution vertices, UVs and baked lighting at distance.
// This runs when building the standalone file. No WASM loader in the game.
export async function distanceIndices(site,head){
  const simplifier=MeshoptSimplifier;
  await simplifier.ready;
  const levels=[];
  for(const [id,error,from] of [[0,.151,315],[14,.016,104],[-1,.077,195]]){
    const g=(id<0?head:site.children[id]).geometry;
    const {position,normal}=g.attributes;
    const [indices,actual]=simplifier.simplifyWithAttributes(
      g.index.array,position.array,3,normal.array,3,[.045,.045,.045],null,
      0,error,['ErrorAbsolute','LockBorder']);
    if(!indices.length||indices.length%3||indices.length>=g.index.count||actual>error+.0001||
        indices.some(i=>i>=position.count))throw Error('Invalid distant geometry '+id);
    const bytes=Buffer.from(indices.buffer,indices.byteOffset,indices.byteLength);
    levels.push({id,from,vertices:position.count,data:bytes.toString('base64')});
  }
  return JSON.stringify(levels);
}
