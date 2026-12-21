// Local metres. +x east, +y up, -z north. Plan directions use the garden axes.
// See PLAN.md §1. These are control points for a study, not surveyed vertices.
import {pockets} from './pictures.mjs';
import {excavatedSummit} from './platforms.mjs';
import { BufferGeometry, Float32BufferAttribute, CatmullRomCurve3, Vector3 } from 'three';

const TAU = Math.PI * 2;
const {sin, cos, exp, pow, hypot, min, max, abs} = Math;
const mix = (a,b,t) => a+(b-a)*t;
const clamp = x => Math.min(1,Math.max(0,x));
const smooth = (a,b,x) => {const t=clamp((x-a)/(b-a)); return t*t*(3-2*t)};
const bell = d => exp(-d*d);
const gauss = (x,z,rx,rz) => exp(-((x/rx)**2+(z/rz)**2));

// Smooth, reproducible value noise. Work in metres to avoid changes with mesh density.
function lattice(x,z) {
  let n = Math.imul(x,0x1f1f1f1f) ^ Math.imul(z,0xa0f2ec75);
  n = Math.imul(n ^ (n>>>15),0x2c1b3c6d);
  n = Math.imul(n ^ (n>>>12),0x297a2d39);
  return ((n ^ (n>>>15))>>>0)/2147483648-1;
}
function noise(x,z) {
  const a=Math.floor(x),b=Math.floor(z),u=smooth(0,1,x-a),v=smooth(0,1,z-b);
  return mix(mix(lattice(a,b),lattice(a+1,b),u),mix(lattice(a,b+1),lattice(a+1,b+1),u),v);
}

// A closed stack of rings. Sampling across the seam shares vertices and normals.
function solid(rings, top, bottom) {
  const n = rings[0].length, vertices=[], indices=[], colors=[];
  function append([x,h,z,k=1]) {
    vertices.push(x,h,z);
    colors.push(k,k,k);
  }
  rings.forEach((ring,j) => {
    ring.forEach((p,i) => {
      append(p);
      if (j === 0) return;
      const a=(j-1)*n+i, b=(j-1)*n+(i+1)%n;
      indices.push(a,a+n,b, b,a+n,b+n);
    });
  });
  const a=(rings.length-1)*n, c=rings.length*n;
  append(top); append(bottom);
  for(let i=0;i<n;++i) {
    const b=(i+1)%n;
    indices.push(a+i,c,a+b, i,b,c+1);
  }
  const g=new BufferGeometry();
  g.setAttribute('position',new Float32BufferAttribute(vertices,3));
  g.setAttribute('color',new Float32BufferAttribute(colors,3));
  g.setIndex(indices); g.computeVertexNormals();
  g.userData.grid={columns:n,rows:rings.length};
  return g;
}

// The northern end is relatively square, the west wall is straighter and the
// southeast rolls inward to a tapered toe. Cooray, figs 2.30, 5.9 & 5.26.
const footprint = [
  [-29,-96],[-23,-99],[-8,-99.7],[5,-99],[19,-94],[25,-89],[35,-82],
  [41,-74],[50,-63],[54,-49],[57,-37],[58,-20],[59,-8],[58,4],
  [55,19],[51,31],[45,45],[40,52],[35,63],[32,76],[27,85],[21,91],
  [15,94],[11,97],[6,96.2],[-2,97.5],[-14,99.5],[-23,97],[-31,91],
  [-40,81],[-46,72],[-50,57],[-51.8,43],[-52,31],[-55.5,20],
  [-55.3,9],[-55,-4],[-54.4,-13],[-57.5,-25],[-58.6,-40],[-60,-51],
  [-58,-65],[-52,-73],[-40,-82],[-34,-87]
];
const edge = new CatmullRomCurve3(footprint.map(([x,z])=>new Vector3(x,0,z)),true);
edge.arcLengthDivisions=1200;
const perimeter=edge.getLength();

// The summit's natural contours are explicitly conjectural in Fig. 5.9.
// A high western ridge, diagonal bank and lower eastern garden, all falling south.
export function summit(x,z) {
  const divide = -4 - 0.159*z;
  const bank = smooth(-6,7,x-divide);
  const upper = 178.4 - 0.137*(z+58) - 0.0029*(x+16)**2
      - 0.12*max(0,z-51) - 0.011*max(0,-61-z)**2
      - 0.0026*max(0,-x-25)**2 + 1.65*gauss(x+15,z+58,16,24);
  const lower = 160.7 - 0.126*(z+11) - 0.0033*max(0,x-23)**2
      - 0.003*max(0,-50-z)**2 - 0.11*max(0,z-62);
  return min(180, mix(upper,lower,bank) + 0.49*noise(x/17,z/16));
}

// Broad irregular recesses, narrow persistent joints, and changes of section.
// The medial belt erodes further along the western gallery than on the east.
const joints=[
  // distance around perimeter, width, depth, peak height, vertical span, lean
  [7,2.4,2.6,141,25,0.07],[33,1.9,3.8,133,30,-0.1],[47,3,2,110,24,0.12],
  [79,4,4,116,43,0.14],[99,1.7,2.7,128,60,-0.09],[137,2.4,4.2,139,36,0.04],
  [144,1.5,3.1,117,43,0.07],[163,2.7,4.5,122,43,-0.07],[185,5,4,113,36,0.18],
  [215,1.9,3.2,126,37,0.1],[223,4,3.7,110,58,0.12],[246,2,4.8,136,35,0],
  [274,1.6,3,127,33,0.08],[290,2.6,4.6,130,38,0.1],[306,3.4,3,96,39,-0.14],
  [326,2,3,99,36,0.12],[346,3,5.5,114,52,0.17],[375,2,3.9,141,43,-0.1],
  [395,1.6,3.6,128,50,0.1],[411,2.5,5.8,140,44,0.06],[427,2.2,5.3,149,38,-0.08],
  [447,2.3,5,113,52,0.13],[457,3,5.6,138,39,0.04],[479,1.6,3,123,49,0.09],
  [489,2.6,4.6,147,32,-0.13],[506,3.4,4.8,118,36,-0.08]
];
function station(u) {
  const {x,z}=edge.getPointAt(u);
  const {x:tx,z:tz}=edge.getTangentAt(u);
  const n = new Vector3(x/62+tz*0.32,0,z/99-tx*0.32).normalize();
  return {x,z,nx:n.x,nz:n.z,high:summit(x*0.92,z*0.92),s:u*perimeter};
}
// The long step under the crown runs below the upper staining. On the west
// it shelters the gallery. The facet above it is worn smooth in places.
export function shelfHeight(x,z) {
  return 119 + 0.045*x - 0.07*z + 5.9*noise(x*0.031+2,z*0.033)
    + 3.8*gauss(x+56,z+18,18,25)-3.4*gauss(x+57,z+58,16,24);
}

// Turn the exposed gallery bed into a shallow, sheltered concavity. Blend
// along the same slope as the gallery. The cliff itself backs the plaster
// in both the game and the static model, including with structures hidden.
function westernFace(x,y,z){
  const above=y-(82.785-.2425*z);
  if(x> -17||z>4||z< -49||above< -2||above>25)return x;
  const weight=smooth(-2,.28,above)*(1-smooth(15,25,above))*
    smooth(-49,-39,z)*(1-smooth(-12,4,z))*smooth(-17,-28,x);
  const ledge=-49.739-.124*(z+39)-.39*sin(z*.241)+.37*noise(z*.39,y*.386);
  let surface=ledge-.114*above-.144*noise(y*.877,z*.487);
  for(const p of pockets){
    const u=(z-p.z)/(p.width*.55),v=(y-p.y-p.tilt*(z-p.z))/(p.height*.619);
    const r=Math.pow(u**4+v**4,.25);
    const a=1-smooth(.73,1.63,r);
    const hollow=-49.47-.133*(z+37)-.209*above+.64*(1-r*r)
      +.117*noise(y*.79,z*.941);
    surface=mix(surface,hollow,a);
  }
  return mix(x,surface,weight);
}

function face(p,y) {
  const {x,z,nx,nz,high,s}=p;
  const west=smooth(-15,-50,x), north=smooth(-55,-90,z);
  const lip=shelfHeight(x,z), level=y-lip;
  const crown=smooth(-2,3,level);
  const rise=1-smooth(63,98,y);
  const cap=1-smooth(high-19,high+3,y);
  const top=smooth(high-13-3*noise(x/14,z/12),high+1,y);
  const a=x + 2.7*sin(y*0.046+z/78)+1.2*sin(y*0.094+x/28);
  const b=z + 1.8*sin(y*0.068+x/26) + 0.28*sin(y*0.22+z/14);
  const w=a*0.67+b*0.72;
  const slip=0.55*noise((x+z)/4.3,y/7)+0.26*noise((x-z)/2.4,y/3);
  let joint=0;
  for (const [pos,width,depth,at,span,lean] of joints) {
    const d0=s-pos-(y-at)*lean-0.82*sin(y*0.11+pos)-slip;
    const d=min(abs(d0),abs(d0+perimeter),abs(d0-perimeter));
    if(d>width*3) continue;
    // A flared, asymmetric fracture with a narrow central slot.
    joint += depth*(0.6*bell(d/(width*1.28))+0.4*bell(d/(width*0.37)))*bell((y-at)/span);
  }

  // Distinct western shoulders, a high right-hand hollow and a projecting
  // northwestern rib. This changes the actual section, including the soffit.
  const westStep=west*(1-smooth(1,63,z));
  const overhang=(1.4+westStep*3.0)*bell((level-9)/17)*smooth(-3.9,1.3,level);
  const recess=(2.8+westStep*5.45)*bell((level+10)/12.1)*(1-smooth(-5.4,1.2,level));
  const pockets=west*(7.3*gauss(z+19,y-106,32,14)+4.8*gauss(z-3,y-98,22,10)
                    +4.6*gauss(z+53,y-102,12,8)+3.6*gauss(z+31,y-113,10,5.6));
  const cheek=west*(3.8*gauss(z+57,y-130,13,28)+2.2*gauss(z-44,y-120,14,24)
                    -2.35*gauss(z+3,y-150,12,22)-2.4*gauss(z+18,y-104,6,9));
  // Discontinuous bedding in the sheltered layer, where the crest no longer
  // protects the rock from lateral erosion. Keep strata out of the upper planes.
  const bed=level+1.6*noise(w/9,y/10)+0.45*noise(w/4,y/5)+0.33*slip;
  const shelved=bell((bed+12)/14)*westStep;
  const ledges=shelved*(1.15*noise(b/25,bed/2.2)+0.5*noise(b/7,bed/0.85)
                -1.65*bell((bed+6)/0.82)-1.9*bell((bed+17)/1.15));
  const fluting=2.5*noise(a/19+b/10,y/34)+2.34*noise(b/30-a/24,y/33)
      +1.25*noise((b-a*0.6)/8.6,y/39);
  const flanks=0.85*noise(w/4.6+y/71,y/24)+0.62*noise((b-a*0.58)/2.9,y/16)
              +0.3*noise((b+a*0.71)/1.6,y/9);
  // A few deep fractures separate slabs. The secondary fracture network in the
  // normal map follows the same beds and the same direction of movement.
  const jointSlope=y+0.38*z-130+2.7*noise(a/13,b/7)+slip;
  const diagonal = y-0.72*z-119+3.1*noise(a/8,b/17)+slip;
  const fractures=1.1*bell((level+0.9*slip)/0.95)+2.2*bell(jointSlope/0.91)*bell((z+34)/47)
      + 1.95*bell(diagonal/1.26)*bell((z-10)/26)
      +1.75*bell((y+0.46*z-102+4*noise(x/9,z/14))/1.32);
  const grain=0.26*noise(a/2.5+b/2.8,y/2.25)+0.15*noise(a/1.18-b/1.1,y/1.44);
  // Blocks between the fissures lose slabs along diagonal and subhorizontal
  // planes. A small rock shelter breaks the lower line of the main ledge.
  const parting=0.36*noise(w/3,y/4)+0.24*noise(w,y/1.53);
  const a1=noise(a/8+b/6,y/12)+parting*0.43;
  const a2=noise(b/16-y/19,a/14+y/23);
  const split=1.46*(0.36-abs(a1))+1.16*(0.36-abs(a2))
    -0.84*bell(a2/0.125)*smooth(0.1,0.7,flanks+0.41);
  const shelf=3.0*max(0,1-abs(bed+2.7)/2.3)*bell((z+38)/20)
             +1.8*max(0,1-abs(bed+7.5)/1.9)*bell((z+23)/22);
  const shelter=5.1*smooth(1.05,0.5,hypot((z+24)/9.6,(y+1.6*parting-108-0.09*z)/4.2));
  const slabs=westStep*(5.2*bell((z+51)/14)*bell((y-124)/22)
             -4.1*bell((z+41+0.14*(y-120))/6)*bell((y-134)/17)
             -shelf-shelter+1.2*parting)*smooth(96,118,y+6);
  const surface=(flanks*(0.4+0.4*crown)+fluting-0.90*joint+ledges*1.6-fractures+grain+slabs
              +split*(0.26+0.7*west)*smooth(88,108,y));
  const radial= -2.24+rise*12 + overhang-recess-pockets+cheek-top*4.6
    +surface*(0.63+0.37*cap)
    +1.54*north*sin(x/9+y/21);
  const py=y+.29*noise(x/5-z/4,y/12),pz=(z+radial*nz)*.9927;
  return [westernFace((x+radial*nx)*.942,py,pz),py,pz,
    min(1,0.986+0.022*noise(w/12,y/39)-0.02*fractures
      -0.024*joint-0.004*pockets-0.041*shelved-0.1*rise)];
}

export function mainRock() {
  const n=536, rows=119, rings=[];
  const profile=Array.from({length:n},(_,i)=>station(i/n));
  for(let j=0;j<=rows;j++) {
    rings.push(profile.map(p=>{
      // Put more samples on the exposed upper part.
      const t=j/rows;
      return face(p,mix(18,p.high-1.6,t*(1.55-0.55*t)));
    }));
  }
  const last=rings.at(-1);
  const ringsAbove=40;
  for(let j=0;j<ringsAbove;j++) {
    const r=1-(j+0.5)/ringsAbove;
    rings.push(last.map(([x,h,z,c])=>{
      const y=excavatedSummit(x*r,z*r,summit(x*r,z*r));
      return [x*r,mix(h,y,smooth(0,2.5,j+0.5)),z*r,mix(c,0.96,smooth(0,5,j))];
    }));
  }
  return solid(rings,[0,excavatedSummit(0,0,summit(0,0)),0],[0,18,0]);
}

// The shoulder is intentionally separate from the main cliff. Index the same
// surface for terrace foundations, the approach path and the boulder groups.
export function hill(x,z) {
  const d=hypot((x+5)/202,(z+6)/225);
  const toe=1-smooth(0.74,1,d);
  const warp=0.075*noise(x/32,z/41)+0.036*noise((x+16)/15,z/15);
  const body=77*(1-smooth(0.21,1.03,d+warp*0.8));
  const neck=93*gauss(x-1,z+114,49,78);
  const flank=67*gauss(x+5,z+81,84,66);
  const shelf=74*gauss(x+23,z-60,73,71);
  const ridge=59*gauss(x+61,z-47,63,105);
  const base=max(body,shelf,ridge,flank);
  const largest=max(base,neck) + max(0,12-abs(base-neck))**2/48;
  const noiseHeight=5.5*noise(x/22,z/26)+2.9*noise(x/9,z/9)+1.14*noise(x/4,z/5);
  // The western path cuts into the soil before the gallery clears the hill.
  const approachCut=5.1*gauss(x+60,z-27.4,8.7,13.3);
  const ramp=(largest+2.7+noiseHeight-approachCut)*toe;
  // Flat core of the northern terrace amidst an irregular ridge.
  const pad=max(0,abs(x-1)-13),end=max(0,abs(z+123)-27);
  const crown=106.4-0.058*(pad*pad+end*end)+noiseHeight;
  return max(0.05,ramp,crown);
}

export function skirt() {
  const n=196, rings=[];
  for(const [radius,y] of [[0.993,-6.8],[1,-5.5],[1,-0.6]]) {
    rings.push(Array.from({length:n},(_,i)=>{
      const a=i/n*TAU;
      return [-5+(223+6*sin(3*a))*sin(a)*radius,y,-6-249*cos(a)*radius,0.79];
    }));
  }
  for(let j=0;j<74;j++) {
    const r=1-j/74;
    rings.push(Array.from({length:n},(_,i)=>{
      const a=i/n*TAU;
      const x=-5+(223+6*sin(3*a))*sin(a)*r,z=-6-249*cos(a)*r;
      const y=hill(x,z);
      return [x,y,z,0.96-0.17*smooth(0,53,y)+0.035*noise(x/9,z/14)];
    }));
  }
  return solid(rings,[-5,hill(-5,-6),-6],[-5,-6.8,-6]);
}

// A fractured block is the intersection of several tilted faces. Radial
// sampling retains a closed mesh with rounded edges, rather than a sphere.
export function outcrop(x,z,rx,ry,rz,rot,seed,y0=hill(x,z)-ry*0.21,n=27) {
  const rings=[];
  const phase=3.302*seed, tilt=0.29*sin(phase*3);
  const rs=cos(rot), sn=sin(rot);
  const planes=[];
  const sides=5+(seed%3);
  const table=(seed%3)!==1;
  const stoneHeight=ry*(table?0.86:1.04+0.09*sin(phase));
  const surfaceY=hill(x,z);
  for (let i=0;i<sides;i++) {
    const a=TAU*(i+0.18*noise(seed,i))/sides+phase;
    const k=1.08+0.14*noise(seed+22,i);
    planes.push([sin(a)*k,0.25*noise(i,seed),cos(a)*k]);
    const q=a+0.22*sin(phase+i);
    planes.push([sin(q)*0.78,(table?0.52:0.66)+0.16*noise(i,seed+7),cos(q)*0.78]);
  }
  planes.push([0.35*sin(phase),1.06,0.25*cos(phase)],[0.18,-1,0.13]);
  function surface(a,lat) {
    const vx=sin(a)*cos(lat),vy=sin(lat),vz=-cos(a)*cos(lat);
    let extent=0.84;
    for(const [i,j,k] of planes) extent=max(extent,i*vx+j*vy+k*vz);
    const drift=0.027*noise(vx*4+vz*7,vy*5+phase);
    const seam=0.083*bell((vx*0.85+vz*0.44+vy*0.15-0.37+drift)/0.052)
             +0.05*bell((vx*0.28+vz*0.71-vy*0.15+0.15+drift)/0.057)
             +0.071*bell((vx*0.24+vy+vz*0.11-0.33*sin(phase)+drift)/0.046);
    const rough=0.045*noise(vx*3.1+phase+vz*4,vy*2.5)+drift-1.42*seam
       +0.019*noise(phase+vz*11-vx*7,vy*6)-0.055*smooth(0.6,0.95,vy);
    const r=(1+rough)/extent;
    const dx=rx*r*(vx+tilt*vy),dz=rz*r*(vz+vy*0.21*sin(phase+2));
    const X=x+dx*rs-dz*sn,Z=z+dx*sn+dz*rs;
    // Keep the high face intact. Pull lower flanks down to meet the slope
    // instead of exposing a rounded underside over a steep fall in terrain.
    const delta=min(0,hill(X,Z)-surfaceY);
    const fall=(0.17+0.8*smooth(0.3,-0.75,vy))*delta;
    const blockY=y0+stoneHeight*r*(vy+0.06*vx*sin(phase))+fall;
    return [X,max(-4.6,blockY),Z,min(1,0.9+0.093*vy+rough*0.72)];
  }
  const levels=n>=40?23:14;
  for(let j=1;j<levels;j++) rings.push(Array.from({length:n},(_,i)=>surface(i/n*TAU,Math.PI*(j/levels-0.5))));
  return solid(rings,surface(0,Math.PI/2),surface(0,-Math.PI/2));
}

// Exposed, broken rock directly below the northern terrace. The narrower top
// supports the brickwork. Slanted ribs widen into the foot of the hill.
export function northRidge() {
  const count=170, rows=63, rings=[];
  for(let j=0;j<=rows;j++) {
    const t=j/rows, h=-1.9+120.8*t, roll=smooth(0.7,1,t);
    const rx=51-21*t-11*roll, rz=63-17*t-11*roll;
    const cz=-130+4*t;
    const layer=[];
    for(let i=0;i<count;i++) {
      const a=i/count*TAU;
      const vx=sin(a), vz=-cos(a), power=3.7+5*roll;
      const p=pow(abs(vx),power)+pow(abs(vz),power);
      const r=1/pow(p,1/power);
      const lean=0.15*sin(3*a+0.8)+0.06*sin(8*a);
      const x=rx*vx*r, z=rz*vz*r;
      const folds=1.6*noise((x+z)/8+t*4,h/26)+1.2*noise((x-z)/4+t*3,h/13)
        +0.74*noise((x-z)/2,h/5.6)+0.36*noise(x/1.1,h/2+z/2.5);
      const crack=3.1*pow(max(0,1-abs(sin(a*9+0.026*h+lean*4+0.11*folds))*3.4),1.2)
        +2.6*bell((h+z*0.32-x*0.38+folds-79)/1.8);
      const bulge=2.9*sin(a*6+t*3)+1.7*cos(a*8-t*5);
      const wear=(folds-crack+bulge)*(1-0.8*roll);
      const taper=1+lean*(1-roll);
      layer.push([1+x*taper+vx*wear+7*(1-t),h+(1-roll)*1.3*sin(a*4+t),
        cz+z*taper+vz*wear,0.9+0.029*wear-0.028*crack]);
    }
    rings.push(layer);
  }
  return solid(rings,[1,118.9,-126],[8,-1.9,-130]);
}


// A continuous dome beside the southwest gatehouse. The plunging joint on
// the west side runs from the change of slope to the edge of the hill.
function southwestButtress() {
  const count=109,rows=54,rings=[];
  for(let j=0;j<=rows;j++){
    const t=j/rows,h=5+91*t,round=1-Math.sqrt(1-t*t);
    const rx=47-13*t-32*round,rz=53-17*t-34*round;
    const ring=[];
    for(let i=0;i<count;i++){
      const a=i/count*TAU,vx=sin(a),vz=-cos(a);
      const x=rx*vx,z=rz*vz;
      const X=-57+10*t+0.97*x-0.21*z,Z=105-23*t+0.21*x+0.97*z;
      const fold=noise((x+z)/14,h/28)*3.2+noise((z-x)/5,h/18)*1.3;
      const slip=noise((x-z)/4,h/8)*0.63+noise((x+z)/1.9,h/3.2)*0.45;
      const fracture=4.4*bell((Z-107+0.21*h+fold*0.28+slip)/1.6)
          +2.6*bell((Z-60-0.17*h+slip)/1.7)
          +1.66*bell((X+45+0.35*h+slip)/1.42)
          +2.8*bell((h-98+0.36*Z+0.28*X+slip)/1.48);
      const movement=fold+slip-fracture+0.85*noise(x/3,z/6+h/9);
      const radius=movement*(1-smooth(0.75,1,t));
      const y=h+(-0.15*z+0.12*x+0.6*slip)*smooth(0,0.6,t);
      ring.push([X+vx*radius,y,Z+vz*radius,0.87-0.034*fracture+0.013*fold]);
    }
    rings.push(ring);
  }
  return solid(rings,[-47,96.31,82],[-57,5,105]);
}

export function boulderGarden() {
  // Clustered sheets and shoulders, including a large natural plinth north of the rock.
  const blocks=[
    [-29,-112,25,42,37,0.35,66], [26,-118,20,45,43,-0.2,73],
    [-22,-145,20,43,29,0.38,60], [17,-151,29,48,31,-0.13,65],
    [-2,-161,30,44,32,0.2,47], [44,-103,19,32,28,0.46,63],
    [-50,-91,28,34,41,0.52,49],[-72,-83,24,17,32,0.45,48],
    [-95,-60,14,16,30,0.58,42], [-115,-55,16,21,24,0.7,28],
    [-75,-47,19,23,29,0.37,57],[-84,-28,28,18,32,0.84,55],
    [-86,3,17,18,17,-0.51,67],[-105,0,24,16,18,0.26,43],
    [-136,-20,17,14,24,0.8,22],[-154,41,16,10,9,1.2,12],
    [-57,78,27,51,31,0.74,53],[-83,96,23,25,38,-0.68,38],
    [-93,113,15,17,20,0.9,28],[-27,98,32,31,37,-0.7,49],
    [-18,116,31,37,29,0.29,47],[10,122,20,25,26,0.55,45],
    [33,92,20,31,32,0.55,48],[55,69,25,24,28,0.27,50],
    [61,25,19,28,38,0.04,59],[68,-38,22,29,37,-0.21,56],
    [96,-72,23,26,32,-0.4,37],[59,-115,18,26,36,-0.41,40]
  ];
  const result=blocks.map(([x,z,rx,ry,rz,a,h],i)=>i===16?southwestButtress():outcrop(x,z,rx,ry,rz,a,i+1,Math.min(h,hill(x,z)+0.06*ry),48));
  result.push(northRidge());
  // Small satellite blocks share each outcrop's grain and settle into the slope.
  blocks.forEach(([x,z,rx,ry,rz,a],i)=>{
    const dx=x+Math.sign(x)*rx*0.97, dz=z+Math.sign(z)*rz*0.55;
    if (dx < -68 && dz > 8 && dz < 65) return;
    if (hill(dx,dz)>6) result.push(outcrop(dx,dz,rx*0.56,ry*0.44,rz*0.61,a-0.18,101+i,hill(dx,dz)-ry*0.23));
  });
  // Lower, broken ledges step down into the soil at each end of the face.
  for(const [x,z,r,h,d,t] of [
    [-105,-96,21,11,13,0.9],[-124,-89,9,10,14,0.6],[-128,-47,20,13,17,1.1],
    [-123,-38,11,8,7,0.88],[-119,-14,9,13,20,0.42],[-97,-9,14,18,13,0.55],
    [-113,76,15,12,10,0.8],[-87,108,16,14,18,-0.7],[-87,68,21,21,14,-0.38],
    [-57,111,14,23,20,-0.36],[-48,134,25,12,18,-0.25],[25,146,17,17,21,0.25],
    [78,84,11,16,14,-0.42],[76,52,15,13,17,-0.5],[84,-68,23,12,15,0.63],
    [68,-104,17,18,18,0.19]
  ]) result.push(outcrop(x,z,r,h,d,t,230+result.length,hill(x,z)-h*0.44,28));
  return result;
}

// Shared analytic fields for the offline stone bake.
export {noise,lattice,clamp,smooth,mix,bell,perimeter,station};
