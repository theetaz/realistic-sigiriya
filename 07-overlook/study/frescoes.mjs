import {BufferGeometry,Float32BufferAttribute} from 'three';
import {noise,smooth,clamp} from './landform.mjs';
import {pockets,pictures} from './pictures.mjs';

const {min,max,abs}=Math;

// Intersect the actual triangles, after chart seams have been split.
// An analytic approximation of this surface can differ by centimetres.
// A sparse YZ index keeps the cost local to the two hollows.
export function westSurface(cliff){
  const pos=cliff.attributes.position.array,indices=cliff.index.array;
  const cells=new Map(),cell=(y,z)=>Math.floor(y)*128+Math.floor(z);
  for(let i=0;i<indices.length;i+=3){
    const a=indices[i]*3,b=indices[i+1]*3,c=indices[i+2]*3;
    if(pos[a]>-25||pos[a+1]<83||pos[a+1]>109||pos[a+2]<-43||pos[a+2]>-10)continue;
    const x=pos[a],y=pos[a+1],z=pos[a+2];
    const by=pos[b+1]-y,bz=pos[b+2]-z,cy=pos[c+1]-y,cz=pos[c+2]-z;
    const d=by*cz-bz*cy;
    if(abs(d)<1e-10)continue;
    const item={x,y,z,by,bz,cy,cz,dx:pos[b]-x,ex:pos[c]-x,id:1/d};
    for(let j=Math.floor(y+min(0,by,cy));j<=y+max(0,by,cy);j++){
      for(let k=Math.floor(z+min(0,bz,cz));k<=z+max(0,bz,cz);k++){
        const key=cell(j,k);
        if(!cells.has(key))cells.set(key,[]);
        cells.get(key).push(item);
      }
    }
  }
  return (y,z)=>{
    let x=Infinity;
    for(const a of cells.get(cell(y,z))??[]){
      const dy=y-a.y,dz=z-a.z;
      const u=(dy*a.cz-dz*a.cy)*a.id,v=(dz*a.by-dy*a.bz)*a.id;
      if(u>=-1e-6&&v>=-1e-6&&u+v<=1.000001)x=min(x,a.x+u*a.dx+v*a.ex);
    }
    if(!Number.isFinite(x))throw Error('Missing western cliff at '+y+', '+z);
    return x;
  };
}

export function paintedHollows(cliff){
  const rock=westSurface(cliff);
  const position=[],color=[],uv=[],index=[];
  for(const p of pockets){
    const offset=position.length/3,cols=Math.ceil(p.width*14),rows=Math.ceil(p.height*14);
    const [left,top,w,h]=p.rect;
    for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
      const s=i*2/cols-1,t=j*2/rows-1;
      const u=s*(1-.107*t**6);
      const v=t*(1-.219*s**6);
      const z=p.z+u*p.width*.5,y=p.y+p.tilt*(z-p.z)+v*p.height*.5;
      const edge=min((1-abs(s))*p.width*.5,(1-abs(t))*p.height*.5);
      const wear=noise(z*1.48,y*1.29)*.24+noise(z*3.13,y*3.59)*.13+noise(z*7.26,y*6.13)*.049;
      const intact=smooth(.032,.19,edge+wear*smooth(0,.15,edge)-.083);
      const x=rock(y,z)+.038-intact*(.111+noise(z*2.7,y*2.81)*.009);
      position.push(x,y,z);
      const shade=.326+.674*smooth(.115,.528,edge+wear);
      color.push(shade,shade,shade);
      uv.push((left+1+(w-2)*clamp((u+1)*.5))/4096,(top+1+(h-2)*clamp((1-v)*.5))/2048);
      if(i<cols&&j<rows){
        const a=offset+j*(cols+1)+i,b=a+cols+1;
        index.push(a,a+1,b,b,a+1,b+1);
      }
    }
  }
  const g=new BufferGeometry();
  for(const [name,values] of Object.entries({position,color,uv}))
    g.setAttribute(name,new Float32BufferAttribute(values,name==='uv'?2:3));
  g.setIndex(index);
  g.computeVertexNormals();
  // Stand just outside the fitted surface, facing its local normal. The
  // detail camera uses these coordinates even on a narrow portrait screen.
  g.motifs=pictures.map(item=>{
    const p=pockets[item.pocket],z=p.z+item.x,y=p.y+item.rise+p.tilt*item.x;
    const dy=(rock(y+.55,z)-rock(y-.55,z))/1.1;
    const dz=(rock(y,z+.55)-rock(y,z-.55))/1.1;
    return {...item,at:[rock(y,z)-.071,y,z],normal:[-1,dy,dz]};
  });
  return g;
}
