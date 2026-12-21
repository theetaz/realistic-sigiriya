import {DataTexture,RedFormat,LinearFilter,Vector2} from 'three';
import {sequence} from './trees.mjs';
import {noise} from './landform.mjs';
import {reservoirLevel as level} from './platforms.mjs';

const {floor,ceil,hypot,sin,cos,min,max}=Math;
const box=(x,z)=>floor(x/52)*32768+floor(z/52);

// The same shoreline edges used to draw the water also place reeds and
// control when to activate a reflected lake view.
export function banks(land,compact){
  const rim=land.shoreline;
  const rand=sequence(320558),coast=new Map(),plants=[],radius=compact?1134:1587;
  const cells=compact?96:160,span=96;
  for(let f=0;f<rim.length;f+=4){
    const x0=rim[f],z0=rim[f+1];
    if(x0*x0+z0*z0>radius*radius)continue;
    const dx=rim[f+2]-x0,dz=rim[f+3]-z0;
    const length=hypot(dx,dz),steps=ceil(length*.298);
    for(let i=0;i<steps;i++){
      const t=(i+rand())/steps,x=x0+t*dx,z=z0+t*dz;
      const index=box(x,z);
      if(!coast.has(index))coast.set(index,[]);
      coast.get(index).push(x,z);
      const cover=noise(x*.072,z*.071)+.37*noise(x*.241,z*.187);
      if(rand()>.618+.72*cover)continue;
      const h=.78+rand()*.83;
      const count=3+rand()*(compact?6:9);
      for(let j=0;j<count;j++){
        const angle=rand()*6.283,r=j===0?.003:rand()**1.19*4.27;
        const u=x+r*cos(angle),v=z+r*sin(angle),y=land.groundAt(u,v);
        if(y<level-.323||y>level+1.23)continue;
        const wet=y<level+.23;
        const k=.74+.29*rand(),late=rand()>.72;
        const id=wet&&rand()<.673?6:!wet&&rand()<.2?1:4;
        plants.push({x:u,y,z:v,id,h:h*(.517+.605*rand())*(id===6?1.029:.733),
          wide:.76+rand()*.593,theta:angle,colour:[k*(late?1.05:.856),k*(late?.694:.919),k*.584]});
      }
    }
  }

  // A small depth map follows the camera only at the shore. Its samples
  // come from the rendered triangles and line up with the player's feet.
  const data=new Uint8Array(cells*cells),origin=new Vector2(1e6,1e6);
  const texture=new DataTexture(data,cells,cells,RedFormat);
  texture.name='River silt';texture.needsUpdate=true;
  texture.minFilter=texture.magFilter=LinearFilter;
  function refresh(p){
    if(p.y>9||p.y<level||p.x> -660&&p.x< -198&&Math.abs(p.z)<148)return false;
    let near=false;
    for(let i=-1;i<=1&&!near;i++)for(let j=-1;j<=1&&!near;j++){
      const edge=coast.get(box(p.x+i*52,p.z+j*52));
      if(!edge)continue;
      for(let k=0;k<edge.length;k+=2)if((edge[k]-p.x)**2+(edge[k+1]-p.z)**2<43*43){near=true;break}
    }
    if(!near)return false;
    const x=Math.round(p.x/18)*18,z=Math.round(p.z/18)*18;
    if(x===origin.x&&z===origin.y)return true;
    origin.set(x,z);
    for(let j=0;j<cells;j++)for(let i=0;i<cells;i++){
      const u=x+((i+.5)/cells-.5)*span,v=z+((j+.5)/cells-.5)*span;
      data[j*cells+i]=max(0,min(255,Math.round((level-land.groundAt(u,v))*123)+19));
    }
    texture.needsUpdate=true;
    return true;
  }
  return {plants,origin,texture,refresh,span};
}

