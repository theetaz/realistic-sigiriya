import sharp from 'sharp';
import {bakeOcclusion} from './occlusion.mjs';
import {applyOcclusion} from './model.mjs';

// Store a depth cube per wick in a single grayscale PNG. All six faces
// use the same cyclic axis order as chamber-light.mjs. The six frusta
// see both sides of textiles and open pots. Light fixtures never move.
import {cubeSize as size,cubesAcross as across,flameHeight,depthScale} from './lamp-projection.mjs';
const near=.018,scale=size/2;
const {floor,ceil,min,max,sqrt}=Math;
const src=new Float64Array(9),clip=new Float64Array(12);
function triangle(depth,i,j,k){
  const az=1/clip[i+2],bz=1/clip[j+2],cz=1/clip[k+2];
  const ax=(1+clip[i]*az)*scale-.5,ay=(1+clip[i+1]*az)*scale-.5;
  const bx=(1+clip[j]*bz)*scale-.5,by=(1+clip[j+1]*bz)*scale-.5;
  const cx=(1+clip[k]*cz)*scale-.5,cy=(1+clip[k+1]*cz)*scale-.5;
  const left=max(0,ceil(min(ax,bx,cx))),right=min(size-1,floor(max(ax,bx,cx)));
  const top=max(0,ceil(min(ay,by,cy))),bottom=min(size-1,floor(max(ay,by,cy)));
  if(left>right||top>bottom)return;
  const ux=bx-ax,uy=by-ay,vx=cx-ax,vy=cy-ay;
  const area=ux*vy-vx*uy;
  if(Math.abs(area)<1e-8)return;
  const su=vy/area,sv=-vx/area,tu=-uy/area,tv=ux/area;
  for(let y=top;y<=bottom;++y){
    const row=y*size,s0=sv*(y-ay),t0=tv*(y-ay);
    for(let x=left;x<=right;++x){
      const s=su*(x-ax)+s0,t=tu*(x-ax)+t0;
      if(s<0||t<0||s+t>1)continue;
      const d=az+s*(bz-az)+t*(cz-az);
      if(d>depth[row+x])depth[row+x]=d;
    }
  }
}

function raster(mesh,center,axis,side,depth){
  const p=mesh.geometry.attributes.position.array;
  const u=(axis+1)%3,v=(axis+2)%3;
  for(let j=0;j<p.length;j+=9){
    let outside=31;
    for(let i=0;i<9;i+=3){
      const a=src[i]=p[j+i+u]-center[u];
      const b=src[i+1]=p[j+i+v]-center[v];
      const d=src[i+2]=side*(p[j+i+axis]-center[axis]);
      outside&=(d<near?1:0)|(a< -d?2:0)|(a>d?4:0)|(b< -d?8:0)|(b>d?16:0);
    }
    if(outside)continue;
    let n=0;
    for(let i=0;i<9;i+=3){
      const k=(i+3)%9,d=src[i+2],e=src[k+2];
      if(d>=near){clip[n++]=src[i];clip[n++]=src[i+1];clip[n++]=d}
      if((d>=near)===(e>=near))continue;
      const f=(near-d)/(e-d);
      clip[n++]=src[i]+f*(src[k]-src[i]);
      clip[n++]=src[i+1]+f*(src[k+1]-src[i+1]);
      clip[n++]=near;
    }
    if(n>=9)triangle(depth,0,3,6);
    if(n===12)triangle(depth,0,6,9);
  }
}

export async function lampDepth(house){
  const rows=ceil(house.lamps.length/across);
  const width=across*size*2,height=rows*size*3;
  const sheet=Buffer.alloc(width*height,255);
  const depth=new Float32Array(size*size);
  let frame=0;
  for(const {unit,lamps} of house.rooms)for(const [x,y,z]of lamps){
    const center=[x,y+flameHeight,z];
    for(let axis=0;axis<3;++axis)for(let side=0;side<2;++side){
      depth.fill(0);
      for(const mesh of unit.children)raster(mesh,center,axis,side*2-1,depth);
      const ox=(frame%across*2+side)*size,oy=(floor(frame/across)*3+axis)*size;
      for(let i=0;i<size*size;++i)if(depth[i]>0){
        const index=(oy+floor(i/size))*width+ox+i%size;
        sheet[index]=min(255,Math.round(255*depthScale*sqrt(1/depth[i])));
      }
    }
    frame++;
  }
  return sharp(sheet,{raw:{width,height,channels:1}}).toColourspace('b-w').png({compressionLevel:9}).toBuffer();
}

// A separate, tightly framed sky bake resolves objects smaller than one
// pixel in the landscape bake. Keep some light from the indoor bounce.
export function roomOcclusion(house){
  const result=[];
  for(const {unit,x,z,half,depth,base}of house.rooms){
    const extent=max(5.96,2.067*max(half,depth)+.65);
    const vis=bakeOcclusion(unit,40,576,[x,base+1.69,z],extent);
    const data=vis.map(v=>Math.round(255*Math.pow(v/255,.778)));
    applyOcclusion(unit,data);
    result.push(data);
  }
  return Buffer.concat(result);
}
