import sharp from 'sharp';
import {mapBox} from './places.mjs';
import {relief} from './relief.mjs';
import {sequence} from './trees.mjs';

// Produce a north-up shaded plan once per build. Every roof, outcrop and
// planting comes from the same world coordinates as the walkable scene.
export async function planImage(site,court,plants){
  const scale=3,width=mapBox.w*scale,height=mapBox.d*scale;
  const {level,id,paint}=relief(mapBox,width,height,-.04),rand=sequence(187);
  const {max,min,sqrt,cos,sin,abs}=Math;
  const surfaces={carved:1,timber:9,masonry:4,road:3,plaster:9,tile:6,bronze:6,grass:2,water:5};
  for(const [i,obj]of site.children.entries())paint(obj.geometry,[1,2,1,3,4,3,4,5,4,6,1,3][i]);
  for(const obj of court.children)if(surfaces[obj.userData.surface])paint(obj.geometry,surfaces[obj.userData.surface]);
  // Crowns are low-relief discs with individual highlights, with less detail
  // than the underlying plan so the main walls and walkways remain legible.
  for(const {x,y,z,h,wide}of plants){
    const cx=(x-mapBox.x)*scale,cz=(z-mapBox.z)*scale;
    const r=h*wide*scale*(.245+.081*rand());
    const hue=7+Math.round(rand()),a=rand()*6.28;
    for(let j=max(0,Math.floor(cz-r));j<=min(height-1,cz+r);j++)
    for(let i=max(0,Math.floor(cx-r));i<=min(width-1,cx+r);i++){
      const u=(i-cx)/r,v=(j-cz)/r,q=1-u*u-v*v+.113*sin(5*u+a)*cos(7*v+a);
      if(q<=0)continue;
      const k=j*width+i,top=y+h*(.62+.36*sqrt(q));
      if(top<=level[k])continue;
      level[k]=top;id[k]=hue;
    }
  }
  const colours=[[198,194,144],[180,156,122],[166,173,116],[243,213,164],[207,165,117],
    [78,140,132],[180,91,47],[83,109,66],[118,135,79],[162,108,66]];
  const raster=Buffer.alloc(width*height*3);
  const saturate=v=>max(0,min(1,v));
  for(let i=0;i<level.length;i++){
    const u=i%width,v=(i-u)/width,k=id[i],h=level[i];
    const l=level[i-(u>1?2:0)],r=level[i+(u<width-2?2:0)];
    const f=level[i-(v>1?2*width:0)],b=level[i+(v<height-2?2*width:0)];
    const slope=(r-l)*.63+(b-f)*.59;
    const diffuse=.974+.236*slope/sqrt(.86+slope*slope);
    const crevice=saturate((max(l,r,f,b)-h)*.59);
    const contour=k===2||k===1?saturate(1.0-abs(h%8-7.5)*1.17):0;
    let occlusion=0;
    for(const step of [3,7,13,22,32,51,78,109,168,240,371]){
      if(v<step||u<step)break;
      const excess=level[i-step*(width+1)]-h;
      occlusion=max(occlusion,saturate(excess*1.52/step-.49));
    }
    const tone=diffuse*(1-.175*crevice-.287*occlusion-.162*contour);
    const grain=(rand()-.5)*12+3*sin(.061*u+.047*v)+2*cos(.012*u-.072*v);
    const colour=colours[k];
    for(let j=0;j<3;j++)raster[3*i+j]=min(255,max(0,colour[j]*tone+grain));
  }
  return sharp(raster,{raw:{width,height,channels:3}})
    .resize(mapBox.w*2).jpeg({quality:89,chromaSubsampling:'4:4:4'}).toBuffer();
}
