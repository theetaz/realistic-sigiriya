import {fileURLToPath} from 'node:url';
import sharp from 'sharp';

// Four original patterns for the reconstruction. A floor textile and an
// upright flowering vine occupy the first two panels. The last two strips
// repeat along ceiling beams, door surrounds, canopies and cloth hems.
const {abs}=Math;
const umber='#442722',red='#9d4331',deep='#702d27';
const rust='#bd6241',clay='#d68652',gold='#e4b468',white='#efdbac';
const indigo='#2c5055',green='#55663e',sage='#93915a';
const rect=(x,y,w,h,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`;
const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const path=(d,c='none',s='none',w=1)=>`<path d="${d}" fill="${c}" stroke="${s}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const group=(tf,body)=>'<g transform="'+tf+'">'+body+'</g>';
const at=(x,y,k,body,angle=0)=>group('translate('+x+' '+y+') rotate('+angle+') scale('+k+')',body);

function lotus(petals,a,b,c){
  const outer=path('M0 0 Q-38 -50 0 -99 Q39 -56 0 0',a,umber,2.4)
    +path('M0 -29 Q-17 -46 0 -82 Q21 -48 0 -29',b)
    +path('M0 -21 Q-3 -50 0 -66',c,c,3);
  const rotate=(r,i)=>group('rotate('+r*i+')',outer);
  return dot(0,0,103,umber)+dot(0,0,100,b)
    +repeat(petals,i=>rotate(360/petals,i))
    +at(0,0,.625,repeat(petals,i=>rotate(360/petals,i+.5)))
    +dot(0,0,23,umber)+dot(0,0,18,c)+dot(0,0,10,a);
}

// Layers of paired petals, with a central seedpod and fine ribs.
function openFlower(){
  let s=path('M-54 9 Q0 48 54 9 Q0 19 -54 9',green,umber,2);
  for(const a of [-71,71,-44,44,-26,26,0]){
    const f=path('M0 0 Q-43 -38 -3 -99 Q40 -49 0 0',white,deep,3)
      +path('M0 -4 Q-34 -51 -5 -89 Q8 -41 0 -4',clay)
      +path('M0 -4 Q-16 -46 -4 -87', 'none',red,2);
    s+=at(0,3,1-.003*Math.abs(a),f,a);
  }
  return s+path('M-47 -9 C-28 3 21 3 47 -9 C37 22 -36 21 -47 -9',gold,umber,2)
    +repeat(9,i=>dot(-31+i*7.75,-1+4*Math.sin(i*.4),2.3,deep));
}
const whorl='M0 0 C56 -23 155 -106 293 -47 C430 18 372 167 250 155 C154 145 177 40 242 41 C308 41 291 110 256 94';
const leaf=path('M0 0 C4 -40 39 -66 103 -67 C69 -50 84 1 0 0',green,umber,2.4)
  +path('M0 0 C33 -36 58 -46 90 -59 C56 -51 61 -28 0 0',sage)
  +path('M0 0 Q37 -37 86 -59','none',gold,2.5);
const vine=path(whorl,'none',umber,16)+path(whorl,'none',sage,10)+path(whorl,'none',gold,2.6)
  +at(83,-45,1.04,leaf,-56)+at(119,-56,.83,leaf,36)+at(277,-51,.853,leaf,2)
  +at(198,107,.69,leaf,-144)+at(257,90,.32,lotus(7,gold,red,white));
const herb=path('M0 0 Q-41 -122 0 -248','none',umber,17)
  +path('M0 0 Q-41 -122 0 -248','none',sage,9)
  +at(-18,-105,.92,leaf,28)+group('translate(-15 -65) scale(-1 1)',at(0,0,.795,leaf,-15))
  +at(0,-243,1,openFlower());

function rug(){
  let body=rect(0,0,1024,1536,deep);
  for(const [w,c] of [[11,gold],[19,umber],[34,rust],[49,indigo],[121,gold],[129,umber],[138,clay],[151,deep],[164,gold],[170,red]]){
    body+=rect(w,w,1024-w*2,1536-w*2,c);
  }
  const sprig=lotus(8,gold,red,white);
  for(const z of [0,1]){
    body+=repeat(11,i=>at(85+85.4*i,z?1451:85,.314,sprig));
    body+=repeat(15,i=>at(z?939:85,170+85.419*i,.315,sprig));
  }
  const diamond=(x,y,r,c,b)=>path('M'+x+' '+(y-r)+'l'+r+' '+r+' -'+r+' '+r+' -'+r+' -'+r+'Z',c,b,5);
  for(let i=0;i<6;i++)for(let j=0;j<11;j++){
    const x=246+106.4*i,y=244+104.8*j;
    body+=diamond(x,y,38,deep,clay)+diamond(x,y,17,gold,umber)+dot(x,y,6,indigo);
  }
  for(const s of [-1,1]){
    for(const t of [-1,1]){
      body+=group('translate(512 768) scale('+s+' '+t+')',
        path('M337 587 L83 587 L105 535 Q174 517 156 443 Q222 460 219 363 Q295 371 337 319Z',indigo,clay,10)
        +at(296,536,.676,openFlower(),-42));
    }
    body+=at(512,768+349*s,.89,sprig);
  }
  body+=diamond(512,768,333,indigo,gold);
  body+=dot(512,768,246,umber)+dot(512,768,239,clay)+dot(512,768,227,indigo);
  body+=at(512,768,2.097,lotus(12,gold,red,white));
  return body;
}

function mural(){
  let body=rect(0,0,1024,1536,umber)+rect(13,13,998,1510,gold)
    +rect(28,28,968,1480,red)+rect(40,40,944,1456,indigo)+rect(78,78,868,1380,clay)
    +rect(96,96,832,1344,'#d7a966');
  body+=repeat(24,i=>dot(59,82+i*59.4,8,gold)+dot(965,82+i*59.4,8,gold));
  for(const s of [-1,1]){
    body+=group('translate(512 0) scale('+s+' 1)',
      at(2,979,.96,vine,-16)+at(0,546,.811,vine,-20)+at(32,1094,1.195,leaf)
      +at(264,1099,.666,herb,36)+at(79,448,.886,herb,16)
      +at(15,794,1.073,herb,29)+at(233,671,.893,herb,35)
      +at(158,254,.763,leaf,-3)+at(74,358,.67,leaf,15));
  }
  body+=path('M509 1166 Q563 938 500 759 T517 342','none',umber,21)
    +path('M509 1166 Q563 938 500 759 T517 342','none',green,14)
    +at(517,355,1.53,openFlower())+at(514,772,.98,lotus(10,white,rust,gold))
    +at(544,852,1.141,leaf,-23);
  body+=at(510,1238,1.6,path('M-110 -69 L110 -69 Q80 -42 132 1 Q140 62 66 81 L84 98 L-84 98 L-66 81 Q-140 62 -132 1 Q-80 -42 -110 -69Z',indigo,umber,5)
    +rect(-114,-70,228,19,red)+rect(-109,-61,218,5,gold)+rect(-89,87,178,11,red)
    +repeat(5,i=>at(-86+43*i,18,.197,lotus(6,gold,rust,white))));
  return body;
}

function strip(upper){
  const bg=upper?deep:indigo;
  let body=rect(0,0,2048,256,bg);
  for(const y of [10,236])body+=rect(0,y,2048,10,gold);
  body+=repeat(64,i=>dot(i*32+16,33,5.1,clay)+dot(i*32+16,223,5.1,clay));
  if(upper){
    const motif=group('translate(0 122) scale(.884 .528)',vine)+at(0,116,.596,openFlower());
    body+=repeat(8,i=>group('translate('+((i-1)*2048/6)+' 0)',motif));
  }else{
    const rose=lotus(7,white,red,gold);
    body+=repeat(12,i=>at(i*170.6667+85.33,128,.746,rose));
  }
  return body;
}

export async function paintedMap(){
  const n=2048;
  const svg='<svg xmlns="http://www.w3.org/2000/svg" width="2048" height="2048">'
    +rug()+group('translate(1024 0)',mural())
    +group('translate(0 1536)',strip(true))+group('translate(0 1792)',strip(false))+'</svg>';
  const rgb=await sharp(Buffer.from(svg)).removeAlpha().raw().toBuffer();
  const surface=async name=>sharp(fileURLToPath(new URL('./textures/'+name+'.jpg',import.meta.url)))
    .greyscale().raw().toBuffer();
  const [lime,linen,quartz]=await Promise.all(
    ['white_plaster_rough_01','rough_linen','rock_face_03'].map(surface));
  const result=Buffer.alloc(n*n*3);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const p=(x&1023)+(y&1023)*1024;
    const k=3*(y*n+x),paint=x>=1024&&y<1536||y>=1536&&y<1792;
    const u=(x*3&1023)+(y*3&1023)*1024;
    const l=lime[p]-113,r=quartz[u]-110;
    const thread=linen[p]-168;
    const stain=paint?.81*l+.35*r:.3*l+.97*thread;
    const wear=paint?Math.min(.912,.000013*Math.max(0,abs(l+r)-20)**3):.087;
    const grain=(i,j)=>(y+Math.max(-2,Math.min(2,j))&2047)*n+(x+Math.max(-2,Math.min(2,i))&2047);
    const src=paint&&x>3&&x<n-4&&y>3&&y<n-4?3*grain(Math.round(l*.046),Math.round(r*.05)):k;
    for(let i=0;i<3;i++){
      const colour=rgb[src+i]+stain;
      const tint=[211,170,113][i];
      result[k+i]=Math.min(255,Math.max(0,Math.round(colour+(tint-colour)*wear)));
    }
  }
  return sharp(result,{raw:{width:n,height:n,channels:3}})
    .jpeg({quality:89,chromaSubsampling:'4:4:4'}).toBuffer();
}
