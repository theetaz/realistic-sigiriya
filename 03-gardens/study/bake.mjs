// Offline, deterministic atlases. There are no downloads or per-fragment noise
// loops at runtime. Input photographs and their scales are in textures/SOURCES.md.
import sharp from 'sharp';
import {pages,getCharts,groundSize} from './charts.mjs';
import {smooth,station,perimeter,shelfHeight} from './landform.mjs';
import {paintStone,paintGround} from './stone.mjs';
import {fileURLToPath} from 'node:url';

const path=name=>fileURLToPath(new URL('./textures/'+name+'.jpg',import.meta.url));
const {min,max,sqrt,floor,round}=Math;
const channel=x=>max(0,min(255,round(x)));
async function input(name,size,bump=false) {
  const rgb=await sharp(path(name)).resize(size,size).removeAlpha().raw().toBuffer();
  const depth=bump?await sharp(path(name+'_disp')).resize(size,size).greyscale().raw().toBuffer():null;
  if(rgb.length!==size*size*3||depth&&depth.length!==size*size)throw Error('Unexpected image format '+name);
  return {rgb,depth,size};
}

export async function stoneSources() {
  const [rock,pitted,lichen,earth,sward]=await Promise.all([
    input('rock_face_03',256,true),input('rock_06',128,true),
    input('mossy_rock',128),input('aerial_ground_rock',128),input('aerial_grass_rock',128)
  ]);
  return {rock,pitted,lichen,earth,sward};
}

function measure(g,cell) {
  const {start,n,m}=cell, p=g.attributes.position.array;
  let high=-Infinity, circumference=0;
  for(let j=0;j<=m+1;j++){
    let length=0;
    for(let i=0;i<n;i++){
      const a=3*(start+j*(n+1)+i);
      length+=sqrt((p[a]-p[a+3])**2+(p[a+1]-p[a+4])**2+(p[a+2]-p[a+5])**2);
      high=max(high,p[a+1]);
    }
    circumference=max(circumference,length);
  }
  return {high,circumference};
}

// Interpolate over the same pair of triangles as in the actual mesh.
function at(arr,a,b,c,wb,wc) {
  return arr[a]+(arr[b]-arr[a])*wb+(arr[c]-arr[a])*wc;
}
function raster(surface,g,cell,id,maps,isCliff) {
  const {pixels,depth,world,width,scale}=surface;
  const {start,n,m,x,y,w,h,pad}=cell;
  const ox=round((x+pad)*scale),oy=round((y+pad)*scale);
  const sx=round((w-pad*2)*scale)-1,sy=round((h-pad*2)*scale)-1;
  const p=g.attributes.position.array,normal=g.attributes.normal.array;
  const {high,circumference}=measure(g,cell),arc=isCliff?perimeter:circumference*0.84;
  const val=new Float64Array(4);
  const cols=Array.from({length:sx+1},(_,i)=>{
    const u=i/sx;
    const edge=isCliff?station(u):null;
    const s=u*arc+(isCliff?0:271*id);
    return {s,high:edge?edge.high:high,lip:edge?shelfHeight(edge.x,edge.z):0,
      wrap:smooth(0.94,1,u)};
  });
  for(let j=0;j<=sy;j++){
    const v=(1-j/sy)*(m+1), cj=min(m,floor(v)),t=v-cj;
    for(let i=0;i<=sx;i++){
      const u=i/sx*n,ci=min(n-1,floor(u)),k=u-ci;
      let a=start+cj*(n+1)+ci,b=a+1,c=a+n+1;
      const flip=k+t>1||cj===0;
      if(flip)a+=n+2;
      if(cj===0)b=c-n;
      if(cj===m&&flip)c=b+n;
      const f=flip?1-t:k,r=flip?1-k:t;
      a*=3;b*=3;c*=3;
      const X=at(p,a,b,c,f,r),Y=at(p,a+1,b+1,c+1,f,r),Z=at(p,a+2,b+2,c+2,f,r);
      const nx=at(normal,a,b,c,f,r),ny=at(normal,a+1,b+1,c+1,f,r),nz=at(normal,a+2,b+2,c+2,f,r);
      const col=cols[i];
      paintStone(val,maps,X,Y,Z,nx,ny,nz,col.s,col.high,col.lip,col.wrap,arc,isCliff);
      const index=(oy+j)*width+ox+i;
      depth[index]=val[3];
      world[3*index]=X;world[3*index+1]=Y;world[3*index+2]=Z;
      for(let d=0;d<3;d++)pixels[3*index+d]=channel(val[d]);
    }
  }
  deriveNormal(surface,ox,oy,sx,sy,round(pad*scale));
}
function ground(surface,maps){
  const {pixels,depth,world,width,height}=surface,val=new Float64Array(4);
  for(let j=0;j<height;j++)for(let i=0;i<width;i++){
    const x=((i+0.5)/width-0.5)*groundSize-5,z=((j+0.5)/height-0.5)*groundSize-6;
    paintGround(val,maps,x,z);
    const index=j*width+i;
    depth[index]=val[3];world[3*index]=x;world[3*index+2]=z;
    for(let d=0;d<3;d++)pixels[3*index+d]=channel(val[d]);
  }
  deriveNormal(surface,0,0,width-1,height-1,0);
}

function distance(world,a,b){
  a*=3;b*=3;
  return sqrt((world[a]-world[b])**2+(world[a+1]-world[b+1])**2+(world[a+2]-world[b+2])**2);
}

// Height gradients use distances on the actual mesh, so an oblique shelf or a
// long boulder does not inflate small-scale relief. Dilate each separate chart.
function deriveNormal({pixels,normals,depth,world,width,scale},ox,oy,sx,sy,gutter) {
  for(let j=0;j<=sy;j++)for(let i=0;i<=sx;i++){
    const k=(j+oy)*width+i+ox;
    const l=i?k-1:k,r=i<sx?k+1:k,a=j?k-width:k,b=j<sy?k+width:k;
    const dx=(depth[l]-depth[r])/max(0.105/scale,distance(world,l,r));
    const dy=(depth[b]-depth[a])/max(0.105/scale,distance(world,a,b));
    const inv=1/sqrt(dx*dx+dy*dy+1);
    normals[3*k]=channel(127.5*(1+dx*inv));
    normals[3*k+1]=channel(127.5*(1+dy*inv));
    normals[3*k+2]=channel(127.5*(1+inv));
  }
  for(let j=-gutter;j<=sy+gutter;j++)for(let i=-gutter;i<=sx+gutter;i++) {
    if(j>=0&&j<=sy&&i>=0&&i<=sx)continue;
    const dst=3*((j+oy)*width+i+ox);
    const src=3*((min(sy,max(0,j))+oy)*width+min(sx,max(0,i))+ox);
    for(let c=0;c<3;c++){
      pixels[dst+c]=pixels[src+c]; normals[dst+c]=normals[src+c];
    }
  }
}

export async function bakePage(key,g,maps,scale=1) {
  const [width,height]=pages[key].map(v=>round(v*scale));
  const size=width*height;
  const pixels=Buffer.alloc(size*3,98),normals=Buffer.alloc(size*3);
  normals.fill(Buffer.from([128,128,255]));
  const surface={pixels,normals,width,height,scale,world:new Float32Array(size*3),depth:new Float32Array(size)};
  if(key==='ground')ground(surface,maps);
  else getCharts(g).forEach((cell,i)=>raster(surface,g,cell,i,maps,key==='rock'));
  if(!surface.depth.every(Number.isFinite))throw Error('Invalid surface depth in '+key);
  const encode=(data,quality,chromaSubsampling)=>sharp(data,{raw:{width,height,channels:3}})
    .jpeg({quality,chromaSubsampling}).toBuffer();
  return {
    albedo:await encode(pixels,key==='rock'?88:83,'4:2:0'),
    normal:await encode(normals,key==='rock'?89:83,'4:4:4')
  };
}

export async function closeDetail() {
  const [a,n]=await Promise.all([
    sharp(path('rock_face_03')).greyscale().raw().toBuffer(),
    sharp(path('rock_face_03_nor_gl')).raw().toBuffer()
  ]);
  const pixels=Buffer.alloc(1024*1024*3);
  for(let i=0;i<a.length;i++){
    pixels[3*i]=channel(128+1.25*(n[3*i]-129));
    pixels[3*i+1]=channel(128+1.25*(n[3*i+1]-127));
    pixels[3*i+2]=channel(128+(a[i]-109)*1.71);
  }
  return sharp(pixels,{raw:{width:1024,height:1024,channels:3}})
    .jpeg({quality:87,chromaSubsampling:'4:4:4'}).toBuffer();
}

// A single repeatable masonry page gives the parapet and stair a scale cue.
// The roof blocks, portal and paved landings are still interpretive massing.
export async function makeMasonry() {
  const tile=await sharp(path('red_bricks_02')).raw().toBuffer();
  const weather=await sharp(path('rock_face_03')).raw().toBuffer();
  const surface=Buffer.alloc(tile.length);
  for(let i=0;i<tile.length;i+=3){
    const lime=smooth(88,137,weather[i+1]);
    const grain=(weather[i+1]-108)*0.63;
    const value=tile[i+1]-116;
    surface[i]=channel(166+value*0.99+grain+lime*31+0.36*(tile[i]-tile[i+1]));
    surface[i+1]=channel(149+value*1.04+grain+lime*37);
    surface[i+2]=channel(131+value+grain+lime*43-0.18*(tile[i+1]-tile[i+2]));
  }
  return sharp(surface,{raw:{width:1024,height:1024,channels:3}})
    .jpeg({quality:79}).toBuffer();
}

// Worn red sandstone, limewash and clay tiles. Keep the unmodified normal
// maps in the local source folder and use them in both deliverables.
export async function buildingMaps() {
  const [stone,roof,grain,ash]=await Promise.all(
    ['red_sandstone_pavement','clay_roof_tiles_02','rock_face_03','rock_06']
      .map(name=>sharp(path(name)).removeAlpha().raw().toBuffer()));
  const tile=Buffer.alloc(roof.length),plaster=Buffer.alloc(roof.length),road=Buffer.alloc(roof.length);
  for(let i=0;i<stone.length;i+=3){
    const moss=smooth(87,116,ash[i+1]);
    const weather=(grain[i+1]-105)*0.63+0.38*(ash[i+1]-93);
    const hue=stone[i]-stone[i+1]-13;
    const chisel=(stone[i+1]-89)*1.88+weather-7*moss;
    road[i]=channel(179+chisel+1.6*hue);
    road[i+1]=channel(142+chisel*0.94);
    road[i+2]=channel(106+chisel*0.83-hue);
    const ageing=weather*0.84+0.23*(stone[i+1]-89)-12*moss;
    plaster[i]=channel(229+ageing);
    plaster[i+1]=channel(214+ageing*1.1);
    plaster[i+2]=channel(182+ageing*1.3);
    const patina=0.27*weather-7*moss;
    tile[i]=channel(0.9*roof[i]+patina+27);
    tile[i+1]=channel(1.05*roof[i+1]+patina+14);
    tile[i+2]=channel(1.14*roof[i+2]+patina+9);
  }
  const jpg=(data,q)=>sharp(data,{raw:{width:1024,height:1024,channels:3}})
    .jpeg({quality:q}).toBuffer();
  const normal=async name=>sharp(path(name+'_nor_gl')).jpeg({quality:86,chromaSubsampling:'4:4:4'}).toBuffer();
  const grass=await sharp(path('aerial_grass_rock')).raw().toBuffer();
  for(let i=0;i<grass.length;i+=3){
    const v=(grass[i+1]-86)*1.61+(grain[i+1]-107)*.79;
    grass[i]=channel(171+v);grass[i+1]=channel(181+v);grass[i+2]=channel(139+v);
  }
  return {grass:await jpg(grass,75),road:await jpg(road,89),roadNormal:await normal('red_sandstone_pavement'),
    tile:await jpg(tile,84),tileNormal:await normal('clay_roof_tiles_02'),plaster:await jpg(plaster,82)};
}
