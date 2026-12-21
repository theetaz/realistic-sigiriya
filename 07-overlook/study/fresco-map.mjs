import sharp from 'sharp';
import {fileURLToPath} from 'node:url';
import {pockets,pictures} from './pictures.mjs';
import {mix,smooth,noise} from './landform.mjs';

const {round,min,max,abs,sin}=Math;
const channel=x=>max(0,min(255,round(x)));
const path=name=>fileURLToPath(new URL('./textures/'+name+'.jpg',import.meta.url));

// Traces around the motifs, in a small reference grid. Keep the rock outside
// these contours in one continuous field. The different photographs were
// made in very different light. Neutral points come from bare plaster.
const borders={
  tray:[296,222,[155,150,146],1.226,[56,80,74,32,93,26,111,40,111,85,134,104,144,107,152,99,150,74,125,23,151,5,179,39,201,57,224,80,236,133,227,175,160,177,142,170,57,165]],
  flowers:[296,394,[193,153,149],1.334,[37,348,4,284,50,239,67,211,111,196,97,119,164,45,190,57,171,157,213,204,174,336,82,372]],
  lotus:[296,222,[126,126,122],1.485,[0,133,38,124,69,147,30,68,33,26,103,54,143,130,209,127,170,44,218,49,267,101,300,160,300,237,0,236]],
  attendant:[296,394,[183,153,151],1.27,[-2,178,65,215,73,170,91,157,55,43,78,-11,123,-11,151,38,185,158,240,201,287,389,134,368,124,284,84,290,-2,222]],
  blossoms:[222,296,[161,160,163],1.19,[1,137,42,146,40,184,55,193,78,129,43,69,70,7,111,14,144,89,201,107,225,182,225,298,80,296,73,258,45,246,1,215]]
};

async function motif(key,sx,sy){
  const [w,h,light,gain,loop]=borders[key];
  const mask=Buffer.alloc(sx*sy);
  for(let row=0;row<sy;row++){
    const y=h*row/sy,cuts=[];
    for(let i=0,j=loop.length-2;i<loop.length;j=i,i+=2){
      const a=loop[i+1],b=loop[j+1];
      if((a<y)!==(b<y))
        cuts.push(round(sx/w*(loop[i]+(loop[j]-loop[i])*(y-a)/(b-a))));
    }
    cuts.sort((a,b)=>a-b);
    for(let i=0;i<cuts.length;i+=2)
      mask.fill(255,row*sx+max(0,cuts[i]),row*sx+min(sx,cuts[i+1]));
  }
  const cover=await sharp(mask,{raw:{width:sx,height:sy,channels:1}})
    .blur(min(sx,sy)*.045).greyscale().raw().toBuffer();
  return {cover,light,gain};
}

// Place the photographic records on a single page in metres. Only the
// margins of the photographs cross-fade into the reconstructed ground.
// The figures, details of hands, jewellery and old losses are photographic.
export async function paintedPlaster(){
  const width=4096,height=2048;
  const output=Buffer.alloc(width*height*3);
  const chalk=await sharp(path('white_plaster_rough_01')).resize(1024,1024).greyscale().raw().toBuffer();
  const patina=await sharp(path('rock_06')).resize(1024,1024).greyscale().raw().toBuffer();
  for(const [index,p]of pockets.entries()){
    const [left,top,w,h]=p.rect;
    const layers=await Promise.all(pictures.filter(x=>x.pocket===index).map(async item=>{
      const sx=round(w*item.w/p.width),sy=round(h*item.h/p.height);
      const ox=round(w*(.5+item.x/p.width)-sx/2),oy=round(h*(.5-item.rise/p.height)-sy/2);
      const pixels=await sharp(path('gallery/'+item.key)).rotate().removeAlpha().toColourspace('srgb')
        .resize(sx,sy,{fit:'fill'}).raw().toBuffer();
      return {sx,sy,ox,oy,pixels,key:item.key,...await motif(item.key,sx,sy)};
    }));
    for(let i=0;i<h;i++)for(let j=0;j<w;j++){
      const x=(j/w-.5)*p.width,y=(.5-i/h)*p.height;
      const k=(i&1023)*1024+(j&1023);
      const grain=(chalk[k]-204)*.52+(patina[k]-117)*.216;
      const cloud=noise(x*1.78,y*1.51),vein=noise(x*6.37,y*8.46),chip=noise(x*30.4,y*34.8);
      const broken=cloud*.12+vein*.082+chip*.037+.002*grain;
      const mottling=grain+cloud*16+vein*10+chip*6;
      let r=214+mottling,g=175+.89*mottling,b=137+.83*mottling;
      // Fragments of the red cloud edge below the waists.
      const ripple=abs(sin(x*2.91+.732*sin(x*4.316)+.181*vein));
      const band=y+1.36-.146*ripple+.05*sin(x*6.91)+broken*.294;
      const earth=(1-smooth(.013,.081,abs(band)+broken*.27))+
        (1-smooth(.035,.106,abs(band+.113)+broken*.381))*.473;
      const pigment=earth*smooth(-.397,.208,vein*.21+cloud+.016)*.82;
      r-=48*pigment;g-=101*pigment;b-=78*pigment;
      for(const {sx,sy,ox,oy,pixels,key,cover,light,gain} of layers){
        const u=(j-ox)/sx,v=(i-oy)/sy;
        if(u<0||u>=1||v<0||v>=1)continue;
        const inset=min(u,v,1-u,1-v);
        const ix=(i-oy)*sx+j-ox;
        const a=cover[ix]/255;
        const f=smooth(0,.037,inset)*smooth(.005,.093,inset+broken*.197)
          *smooth(.04,.711,a+broken*.776);
        const l=ix*3;
        const slope=key==='tray'?40*(u-.458)+8*(.64-v):key==='flowers'?30*(.51-u):0;
        const colour=c=>{
          const value=pixels[l+c]-light[c]-slope;
          return value*(value>0?.73:gain);
        };
        const grit=(grain*.228+vein*4.8+cloud*12)*(1.23-a*.51);
        r=mix(r,202+colour(0)+grit,f);
        g=mix(g,171+colour(1)+grit,f);
        b=mix(b,136+colour(2)+grit,f);
      }
      const at=((top+i)*width+left+j)*3;
      output[at]=channel(r);output[at+1]=channel(g);output[at+2]=channel(b);
    }
  }
  return sharp(output,{raw:{width,height,channels:3}})
    .jpeg({quality:93,chromaSubsampling:'4:4:4'}).toBuffer();
}
