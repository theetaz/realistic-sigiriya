// All inputs are in metres. Only the baked result is shipped to the viewer.
// Weathering is independent of the light, camera and the ambient visibility bake.
import {noise as n,lattice,clamp,smooth,mix,bell} from './landform.mjs';

const {max,min,abs,sqrt}=Math;
const sq=x=>x*x;
const base=new Float32Array(4), broken=new Float32Array(4), rind=new Float32Array(4);

// Weighted world projection. Three independent planes keep the texture scale
// stable even on the underside of the gallery ledge and over spherical boulders.
function project(out,src,x,y,z,wx,wy,wz) {
  const {size,rgb,depth}=src;
  const mask=size-1;
  x=Math.floor(x*size); y=Math.floor(-y*size); z=Math.floor(z*size);
  const a=3*((z&mask)+(y&mask)*size);
  const b=3*((x&mask)+((z+37)&mask)*size);
  const c=3*(((x+61)&mask)+((y+197)&mask)*size);
  out[0]=wx*rgb[a]+wy*rgb[b]+wz*rgb[c];
  out[1]=wx*rgb[a+1]+wy*rgb[b+1]+wz*rgb[c+1];
  out[2]=wx*rgb[a+2]+wy*rgb[b+2]+wz*rgb[c+2];
  out[3]=depth?wx*depth[a/3]+wy*depth[b/3]+wz*depth[c/3]:0;
}

// A layer of old, diffuse weathering is crossed by younger fans. Channels
// narrow with distance from the rim, break up at the lip and leave iron-coloured
// margins. Falling water sweeps slightly along the tilted western slabs.
function streak(s,drop,grain,west) {
  const wind=0.046*drop*n(s/22,87)+0.87*n(s/15+21,drop/19)+0.31*n(s/4,drop/11);
  const q=s+wind+0.12*grain+0.015*drop*west;
  const shoulder=west*(0.39*bell((s-460)/32)+0.17*bell((s-420)/11)
                   -0.21*bell((s-381)/17)+0.12*bell((s-329)/14));
  const fan=0.52*n(q/10+1,drop/46)+0.31*n(q/22+12,drop/86);
  const rivulets=0.47*n(q/3.3+71,drop/82+11)+0.30*n(q/1.36,drop/52+64)
                +0.16*n(q/0.61,drop/33+22)+0.09*n(q/0.24,drop/12+7);
  const threads=0.31*bell(n(q/2+131,drop/32)/0.139);
  const hair=n(q/0.43+51,drop/30+4);
  const runs=0.31*bell((n(q/3.15+44,drop/47+107)+0.13*hair)/0.146);
  return 1.13*fan+1.23*rivulets+threads+shoulder+0.083*grain+runs-0.09;
}

// A broken joint affects the surface normal as well as pigment. Isolated
// fine cracks cross weather stains. Broad bands tend to follow the bedding.
function joint(across,along,spacing,width,seed) {
  const block=Math.floor(across/spacing);
  const x=(block+0.5+0.31*lattice(block,seed))*spacing;
  const d=across-x;
  if(abs(d)>width*4)return 0;
  const l=n(block+seed+0.34,along/18+seed);
  const taper=smooth(-0.2,0.41,l);
  const distance=d/(width*(0.78+0.46*l));
  return taper*(0.62*bell(distance)+0.38*bell(distance*0.39));
}
function cracks(s,y,band,warp,grain) {
  const a=s+0.68*warp+0.15*grain;
  const b=y+0.53*warp+0.09*grain;
  const split=joint(a+0.19*b+1.23*n(s/14,y/19),b,13.2,0.155,7);
  const shear=joint(a*0.58-b*0.83+0.63*n(s/13,y/14),s,19.5,0.13,32);
  const thin=joint(a*0.25+b*0.82,s,11.7,0.079,93);
  const seam=joint(band+0.13*a+0.34*warp+0.093*grain,s,3.54,0.123,71);
  const rake=joint(a-b*0.52+0.32*n(s/11,y/12),b,25.9,0.26,52);
  const streak=joint(a+0.047*b+0.05*warp,b,9.3,0.132,113);
  return min(1.08,split+1.12*shear+0.76*thin+0.95*seam*bell((band+11)/11)
    +0.63*rake+0.70*streak);
}

export function paintStone(out,maps,x,y,z,nx,ny,nz,s,high,lip,wrap,perimeter,cliff) {
  let wx=sq(sq(nx)),wy=sq(sq(ny)),wz=sq(sq(nz));
  const inv=1/max(1e-10,wx+wy+wz);
  wx*=inv;wy*=inv;wz*=inv;
  const h=x*0.67+z*0.88;
  const flow=n((x+z)/9,(y+0.32*z)/16);
  const warp=0.6*n((z-x)/5.5,y/8)+0.4*n(h/2.7,y/4);
  const chip=n((x-z*0.72)*2.1,y*2.7+z*0.88);
  const grain=0.55*n(h*1.1,y*1.8-z/2)+0.45*chip;
  const px=x+0.98*flow+0.24*warp, pz=z+1.36*flow-0.44*warp;
  const py=y+0.62*flow+0.16*warp;
  project(base,maps.rock,px/31,py/28,pz/31,wx,wy,wz);
  project(broken,maps.pitted,(x-0.15*y)/16,(y+0.045*h)/16,(z+0.11*y)/16,wx,wy,wz);
  project(rind,maps.lichen,(px+0.2*z)/18,y/17,(pz-0.2*x)/18,wx,wy,wz);

  const western=cliff?smooth(-15,-45,x):0;
  const drop=max(-2,high-y);
  const band=y-lip+0.62*flow+0.61*warp+0.17*grain;
  const drip=7.6*n(h/9+11,y/18)+4.8*flow+1.7*(warp+grain);
  const skirt=smooth(-9.8,2.4,band+drip+3.8*warp+1.55*flow);
  const low=bell((band+14)/13)*western;
  const broad=n(x/32+z/20,y/26-0.012*z);
  const skin=n((x*0.75-z)/6+8,y/11)+0.46*n((h+y*0.23)/3,y/4.2)+0.26*grain;
  const rim=cliff?smooth(-3.9,6.6,drop+5.7*(0.63*warp+0.31*broad+0.21*grain)):1;
  const terrace=smooth(0.17,0.91,ny+0.33*warp+0.21*grain+0.15*flow);
  let deposit=streak(s,drop,grain,western);
  let fissure=cracks(s,y,band,warp,grain);
  if(wrap>0){
    deposit=mix(deposit,streak(s-perimeter,drop,grain,western),wrap);
    fissure=mix(fissure,cracks(s-perimeter,y,band,warp,grain),wrap);
  }
  const ridge=cliff?0.36*bell((drop-2)/11)+0.11*bell((drop-11)/12):0.05;
  const hanging=0.26*bell((band-1)/2.3)*western;
  const age=cliff?0.09+0.13*broad+0.22*western*bell((z+49)/18)-0.25*western*bell((z-35)/34):-0.08;
  const runoff=deposit+ridge+hanging+age-min(0.31,drop*0.0048)+0.186*skin+0.075*grain;
  const edge=(broken[1]-96)/94+(base[1]-104)/68;
  const dark=clamp(smooth(-0.045,0.27,runoff-0.074*edge)*0.82
    +0.18*smooth(-0.36,0.75,deposit+0.22*skin));
  const film=dark*(cliff?mix(0.18,1,skirt)+0.035*(1-western):0.56)*(1-0.72*terrace)*(0.4+0.6*rim);
  const oxide=clamp(0.12+0.41*n(h/12+1,y/18)+0.17*skin+0.25*broad+
              0.41*bell((runoff+0.2)/0.19)+0.46*low);
  const layer=bell((band+8)/16)*western;
  const exfoliation=n(h/22,(band+warp)/2.9)+0.55*n(h/5,band/1.09);
  const bright=0.88+0.13*broad+0.11*flow+0.09*skin+0.12*layer*exfoliation+
             0.052*n((h-y*0.4)/16,(y+x*0.08-z*0.07)/2.3);
  const tone=(cliff?1.12:0.96)*bright;
  const plainR=172+18*oxide, plainG=153-25*oxide, plainB=131-47*oxide;
  const crystal=0.86*(base[1]-104)+0.44*(broken[1]-97)+9*grain;
  const patina=0.63+0.37*bright;
  const soot=smooth(0.12,0.78,runoff);
  let r=mix(plainR*tone,patina*(72-36*soot),film);
  let g=mix(plainG*tone,patina*(65-33*soot),film);
  let b=mix(plainB*tone,patina*(62-34*soot),film);
  const exposed=1-0.37*film;
  const chips=crystal*exposed;
  r+=chips+(base[0]-base[1]-26)*0.62;
  g+=chips;
  b+=chips+(base[2]-base[1]+24)*0.59;
  const growth=clamp(0.7*terrace+0.31*skin+0.15*grain+0.28*flow+
                 0.2*(cliff?0.1:0.77)+(rind[1]-rind[0]+4)/49);
  const cover=smooth(0.39,0.92,growth)*(cliff?0.52:0.75);
  // Pale veins left in shallow scars break across both washed and stained
  // rock. Their long axes run obliquely to the iron channels.
  const lamina=abs(n((x+z*0.63+y*0.45)/13,(y-0.74*h+0.24*flow+0.084*grain)/3.2));
  const scar=smooth(0.137,0.009,lamina)*smooth(-0.3,0.38,broad+0.55*flow+0.48*skin);
  const quartz=scar*(14+11*oxide);
  r+=quartz;g+=quartz*0.95;b+=quartz*0.83;
  const light=clamp(1-0.78*fissure-0.119*bell((band+0.5)/1.1));
  out[0]=mix(r,rind[0]*0.89,cover)*light;
  out[1]=mix(g,rind[1]*0.96,cover)*light;
  out[2]=mix(b,rind[2]*0.77,cover)*light;
  const flake=abs(n(h/3+y/7,(x-z)/7+y/2.5)+0.25*warp);
  const relief=0.091*warp+0.048*grain-0.32*flake+0.019*scar
    +0.17*(1.0+0.35*warp)*layer*exfoliation-0.317*fissure;
  out[3]=(base[3]-146)*0.00114+(broken[3]-161)*0.00081+relief*(cliff?0.74:0.93);
}

export function paintGround(out,maps,x,z) {
  const broad=n(x/34,z/21);
  const warp=n(x/12,z/9);
  const grain=0.68*n(x/3,z/4)+0.45*n(x/1.6,z/1.3)+0.34*n(x*3.1,z*2.8);
  const q=x+3.4*warp+0.32*grain,t=z+3.2*broad+0.41*grain;
  project(base,maps.earth,q/41,0,t/41,0,1,0);
  project(rind,maps.sward,(q+0.32*z)/54,0,(t-0.32*x)/54,0,1,0);
  project(broken,maps.lichen,x/21,0,z/21,0,1,0);
  const exposed=smooth(-0.4,0.64,broad+0.72*warp+0.47*grain+0.22);
  const track=bell((z-22-21*Math.sin((x+130)/45))/48);
  const earth=clamp(0.06+0.48*exposed+0.2*track+(rind[2]-46)*0.005);
  const variation=0.81+0.15*broad+0.13*warp+0.111*grain;
  const detail=(broken[0]-108)*0.47+grain*11;
  out[0]=variation*mix(rind[0]*0.87,base[0]*0.995,earth)+detail;
  out[1]=variation*mix(rind[1]*1.09,base[1]*0.92,earth)+detail;
  out[2]=variation*mix(rind[2]*0.86+15,base[2]*0.78,earth)+detail;
  out[3]=0.057*grain+0.001*(base[1]-104)+0.0006*(broken[0]-108);
}
