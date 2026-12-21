// The canopy texture contains leafy branch tips, never whole trees. Draw twigs
// from the centre out, with alternating lanceolate leaves and a brighter upper
// surface. The irregular margins are important against the sky.
import sharp from 'sharp';

export async function makeCanopy() {
  const size=2048,half=size/2,rgba=Buffer.alloc(size*size*8);
  const {min,max,cos,sin,abs,floor,sqrt,hypot}=Math;
  let seed=8662703;
  const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
  const scatter=()=>rand()+rand()-1;
  for(let cell=0;cell<8;cell++){
    const id=cell%4,distant=cell>=4;
    const ox=half*(id%2),oy=half*(cell>>1);
    // Axis along the midrib. Fading the width near either end forms the tip.
    function folio(x,y,dx,dy,w,r,g,b,twig=false) {
      const t=dx*dx+dy*dy;if(t<0.08)return;
      const left=max(8,floor(min(x,x+dx)-w)),right=min(half-9,max(x,x+dx)+w);
      const top=max(8,floor(min(y,y+dy)-w)),bottom=min(half-9,max(y,y+dy)+w);
      const inv=1/sqrt(t);
      for(let j=top;j<=bottom;j++){
        for(let i=left;i<=right;i++){
          const u=((i-x)*dx+(j-y)*dy)/t;
          if(u<0||u>1)continue;
          const v=((i-x)*dy-(j-y)*dx)*inv;
          if(abs(v)>w*(twig?1-0.44*u:(4*u*(1-u))*(1.12-0.38*u)))continue;
          const shade=twig?1:v>0?1.13-0.19*u:0.91-0.16*u;
          const k=4*((oy+j)*size+ox+i);
          rgba[k]=min(255,r*shade);rgba[k+1]=min(255,g*shade);rgba[k+2]=min(255,b*shade);rgba[k+3]=255;
        }
      }
    }
    function wood(x,y,tx,ty,w) {
      const a=0.75+0.29*rand();
      folio(x,y,tx-x,ty-y,w,95*a,77*a,49*a,true);
    }
    const ends=[];
    // On the two lower rows a dozen overlapping clumps form a crown.
    // These are for the remote belt, where a single twig is sub-pixel.
    if(distant){
      const offset=rand()*6.28,spread=[.99,.92,1.03,.86][id];
      const count=[24,19,21,23][id];
      for(let j=0;j<count;j++){
        const a=offset+j*2.39996323+scatter()*.31;
        const t=Math.sqrt((j+.3)/count);
        const radial=(277+66*scatter())*t;
        const cx=512+cos(a)*radial*spread,cy=495+sin(a)*radial*(id===2?.75:.96);
        const q=115+83*rand(),depth=.53*rand()+.42*(1.-t)+.28;
        const k=.74+.25*depth+.47*(1-cy/565)+scatter()*.32;
        wood(513,877,cx,cy,8.5);
        for(let l=0;l<11;++l){
          const phi=a+2.42*l+scatter()*.35;
          const d=Math.sqrt((l+.1)/11)*q*.75;
          const x=cx+cos(phi)*d,y=cy+sin(phi)*d*.89;
          wood(cx,cy,x,y,2.4);
          ends.push({x,y,a:phi,z:depth+scatter()*.19,
            shade:k*(.99+.43*(cy-y)/q+.25*scatter())});
        }
      }
    }else{
    const width=[0.91,0.86,0.82,0.93][id],rise=[0.71,0.85,0.81,0.65][id];
    const starts=10+id;
    for(let i=0;i<starts;i++){
      const phi=(i*2.39996323+scatter()*0.22+id*0.52);
      const dist=(i<2?0.12:0.19+0.149*rand())*half;
      const cx=512+cos(phi)*dist*width,cy=487+sin(phi)*dist*rise;
      const fork=rand()*0.41+0.32;
      const bx=512+(cx-512)*fork+scatter()*41,by=812+(cy-812)*fork;
      wood(510,709,bx,by,2.4);
      wood(bx,by,cx,cy,3.25);
      const shoots=id===2?4:5;
      for(let j=0;j<shoots;j++){
        const a=phi+j*2.37+scatter()*0.4;
        const x=cx+cos(a)*(36+rand()*56),y=cy+sin(a)*(36+rand()*50);
        wood(cx,cy,x,y,2.4);
        ends.push({x,y,a,z:rand(),shade:1.04+0.33*scatter()+0.26*(1-y/512)});
      }
    }
    }
    ends.sort((a,b)=>a.z-b.z);
    const hue=[1.002,0.842,1.112,0.954][id];
    for(const {x,y,a,z,shade} of ends){
      const twigCount=distant?6:id===2?7:11;
      const k=shade*(.66+.48*z)+(id===3?.065:0);
      for(let j=0;j<twigCount;j++){
        const ang=a+2.4*j+scatter()*0.7;
        const l=(0.45+rand()*0.75)*(distant?52:id===2?106:86);
        const dx=cos(ang)*l,dy=sin(ang)*l*0.83-17;
        const rx=x+scatter()*20,ry=y+scatter()*18;
        wood(rx,ry,rx+dx,ry+dy,1.45);
        const count=(distant?7:11)+floor(6*rand());
        const bright=k*(0.93+0.29*scatter());
        for(let r=1;r<=count;r++){
          const t=r/count,side=r%2?1:-1;
          const angle=ang+side*(0.45+rand()*1.04)+0.4*scatter();
          const len=(distant?18:id===3?33:id===2?32:25)*(0.42+rand()*0.85)*(1.13-t*0.31);
          const cx=rx+dx*t+scatter()*3,cy=ry+dy*t+scatter()*4;
          if(cx<59||cy<61||cx>967||cy>963)continue;
          const lw=(0.121+rand()*(id===2?0.161:0.265))*len;
          const b=bright*(0.94+0.39*scatter()+0.18*t),ochre=rand();
          folio(cx,cy,cos(angle)*len,(sin(angle)+0.075)*len,lw,
            (100+49*ochre)*b*hue,(135+16*ochre)*b,(55+21*rand())*b);
        }
      }
    }
  }
  // A streak of bark in the margin keeps trunk and leaves in one draw.
  for(let j=0;j<42;j++)for(let i=0;i<42;i++){
    const k=4*(j*size+i);
    const grain=198+24*sin(i*1.41+.8*sin(j*.285))+28*sin(i*.783+.15*j)+23*scatter();
    rgba[k]=rgba[k+1]=rgba[k+2]=min(255,grain);rgba[k+3]=255;
  }
  const pixels=await sharp(rgba,{raw:{width:size,height:size*2,channels:4}}).resize(1024,2048).raw().toBuffer();
  // Pad colour without changing coverage. This prevents a black halo at the
  // cutout edges when the GPU filters several leaves down to a single texel.
  for(let i=0;i<pixels.length;i+=4){
    if(pixels[i+3]===0){pixels[i]=88;pixels[i+1]=102;pixels[i+2]=48;}
  }
  return sharp(pixels,{raw:{width:1024,height:2048,channels:4}})
    .png({palette:true,colours:224,dither:0,effort:3}).toBuffer();
}
