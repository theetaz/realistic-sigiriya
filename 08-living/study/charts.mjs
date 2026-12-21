import {BufferGeometry,Float32BufferAttribute} from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// Use the same parameterization for baking, the interactive study and the GLB.
// V increases down the image. No runtime unwrapping or spherical projection.
export const pages={
  rock: [4096,1536],
  shoulder: [3072,2048],
  ground: [1536,1536]
};
const gutter=8;
const charts=new WeakMap();
export const getCharts=g=>charts.get(g);
export const groundSize=516;

// Duplicate only the material seam and poles. The lighting normals were computed
// before this cut, so both sides of the seam shade identically.
function cut(g,page,rect,offset) {
  const {columns:n,rows:m}=g.userData.grid;
  const [width,height]=pages[page];
  const [x,y,w,h]=rect;
  const data={start:offset,n,m,x,y,w,h,pad:gutter};
  const source=g.attributes, stride=n+1;
  const count=(m+2)*stride, uv=new Float32Array(count*2), indices=[];
  const cutMesh=new BufferGeometry();
  for(const key of ['position','normal','color']){
    const b=new Float32Array(count*3);
    const input=source[key].array;
    for(let j=0;j<=m+1;j++) {
      for(let i=0;i<=n;i++) {
        const a=3*(j===0?n*m+1:j===m+1?n*m:(j-1)*n+i%n);
        const dst=3*(j*stride+i);
        b[dst]=input[a];b[dst+1]=input[a+1];b[dst+2]=input[a+2];
      }
    }
    cutMesh.setAttribute(key,new Float32BufferAttribute(b,3));
  }
  for(let j=0;j<=m+1;j++)for(let i=0;i<=n;i++) {
    const k=j*stride+i;
    uv[k*2]=(x+gutter+0.5+(w-2*gutter-1)*(i/n))/width;
    uv[k*2+1]=(y+gutter+0.5+(h-2*gutter-1)*(1-j/(m+1)))/height;
    if(j>m||i===n) continue;
    if(j>0)indices.push(k,k+stride,k+1);
    if(j<m)indices.push(k+1,k+stride,k+stride+1);
  }
  cutMesh.setAttribute('uv',new Float32BufferAttribute(uv,2));
  cutMesh.setIndex(indices);
  charts.set(cutMesh,[data]);
  return cutMesh;
}

export function unwrapCliff(g) {
  return cut(g,'rock',[0,0,...pages.rock],0);
}

export function unwrapGround(g) {
  const {position:p}=g.attributes,u=new Float32Array(p.count*2);
  for(let i=0;i<p.count;i++){
    u[i*2]=0.5+(p.getX(i)+5)/groundSize;
    u[i*2+1]=0.5+(p.getZ(i)+6)/groundSize;
  }
  g.setAttribute('uv',new Float32BufferAttribute(u,2));
  return g;
}

export function unwrapShoulder(parts) {
  const cells=[];
  let offset=0;
  // The spur has its own large chart. Each principal slab has a separate strip.
  const surfaces=parts.map((g,i)=>{
    const k=i-29;
    const rect=i===16?[2048,512,1024,256]:i===17?[2560,1024,512,256]:i<28?[512*(i%6),256*Math.floor(i/6),512,256]
      :i===28?[0,1280,1280,768]
      :[1280+256*(k%7),1280+128*Math.floor(k/7),256,128];
    if(rect[1]+rect[3]>pages.shoulder[1])throw Error('No atlas space for block '+i);
    const piece=cut(g,'shoulder',rect,offset);
    cells.push(...getCharts(piece));
    offset+=piece.attributes.position.count;
    return piece;
  });
  const result=mergeGeometries(surfaces);
  charts.set(result,cells);
  return result;
}

// Bake an explicit glTF tangent frame. The normal texture's green channel points
// up the sheet, opposite the image V axis. Seam copies use the same neighbours.
export function surfaceTangents(g) {
  const pos=g.attributes.position.array,norm=g.attributes.normal.array;
  const tangent=new Float32Array(g.attributes.position.count*4);
  function put(i,x,y,z,sign) {
    const j=3*i,nx=norm[j],ny=norm[j+1],nz=norm[j+2];
    const d=x*nx+y*ny+z*nz;
    x-=d*nx;y-=d*ny;z-=d*nz;
    let length=Math.hypot(x,y,z);
    if(length<1e-6) {
      if(Math.abs(nz)<0.98){x=ny;y=-nx;z=0}
      else {x=nz;y=0;z=-nx}
      length=Math.hypot(x,y,z);
    }
    const a=4*i;
    tangent[a]=x/length;tangent[a+1]=y/length;tangent[a+2]=z/length;tangent[a+3]=sign;
  }
  if(getCharts(g)){
    for(const {start,n,m} of getCharts(g)){
      for(let j=0;j<=m+1;j++){
        const row=start+(n+1)*Math.max(1,Math.min(m,j));
        for(let i=0;i<=n;i++){
          const a=3*(row+(i+n-1)%n),b=3*(row+(i+1)%n);
          put(start+(n+1)*j+i,pos[b]-pos[a],pos[b+1]-pos[a+1],pos[b+2]-pos[a+2],-1);
        }
      }
    }
  } else {
    for(let i=0;i<pos.length/3;i++) put(i,1,0,0,1);
  }
  g.setAttribute('tangent',new Float32BufferAttribute(tangent,4));
}
