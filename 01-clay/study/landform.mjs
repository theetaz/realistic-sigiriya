// Local metres. +x east, +y up, -z north. Plan directions use the garden axes.
// See PLAN.md §1. These are control points for a study, not surveyed vertices.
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
  const n = new Vector3(x/62+tz*0.52,0,z/99-tx*0.52).normalize();
  return {x,z,nx:n.x,nz:n.z,high:summit(x*0.92,z*0.92),s:u*perimeter};
}
function face(p,y) {
  const {x,z,nx,nz,high,s}=p;
  const west=smooth(-15,-50,x), north=smooth(-55,-90,z);
  const lip=114+0.048*x - 0.081*z + 8.4*noise(x*0.031+2,z*0.033);
  const crown=smooth(lip-4,lip+4,y);
  const collar=bell((y-(lip-10))/12);
  const rise=1-smooth(63,98,y);
  const top=smooth(high-14-4*noise(x/14,z/12),high+1,y);
  const a=x + 3.2*sin(y*0.046+z/78)+1.2*sin(y*0.094+x/28);
  const b=z + 2.6*sin(y*0.068+x/26) + 0.3*sin(y*0.22+z/14);
  const w = a*0.67+b*0.42;
  let joint=0;
  for (const [pos,width,depth,at,span,lean] of joints) {
    const d0=s-pos-(y-at)*lean-0.84*sin(y*0.13+pos);
    const d=min(abs(d0),abs(d0+perimeter),abs(d0-perimeter));
    joint += depth*bell(d/width)*bell((y-at)/span);
  }
  const pockets = west*(10.8*gauss(z+19,y-105,29,13)+4.8*gauss(z-3,y-97,22,10)
                 +3.8*gauss(z+52,y-103,14,10));
  // Vertical seams are interrupted by joints and a harder lip. Avoid one
  // repeated frequency smearing over the entire elevation.
  const grooves = 1.15*noise(w/4.6+y/71,y/24) + 0.83*noise((b-a*0.58)/2.5,y/15)
                + 0.65*noise((b+a*0.71)/1.5,y/7.8);
  const fluting = 2.85*noise(a/15+b/8,y/30) + 2.8*noise(b/25-a/22,y/27);
  const lips = (2.6*bell((y-lip-11)/13) - (2.4+west*2.7)*collar)*(1-0.84*smooth(0,60,z));
  const fault=1.65*bell((y-lip+1.6*sin(s/6.4))/1.18)*smooth(-0.2,0.5,sin(s/18))
    + 2.1*bell((y-142+z*0.27+4*noise(s/12,y/11))/1.42)*bell((z+30)/58)
    + 1.65*bell((y+0.46*z-102+4*noise(x/9,z/14))/1.54);
  const fractures= 1.2*pow(max(0,1-abs(noise(a/5+b/4,y/18))*5.6),2)+fault;
  const grain=0.46*noise(a/2.5+b/2.8,y/2.25)+0.26*noise(a/1.18-b/1.1,y/1.44);
  const radial= -2.35+rise*12 + lips - pockets - top*5.2
    + (grooves*(0.62+crown*0.57)+fluting-joint-fractures+grain)*(1-0.44*top)
    + 1.8*north*sin(x/9+y/21);
  return [x+radial*nx, y+0.36*noise(x/5-z/4,y/12), z+radial*nz,
    min(1,0.964+0.033*noise(w/12,y/39)-0.025*fractures
      -0.035*joint-0.01*pockets-0.075*collar-0.16*rise)];
}

export function mainRock() {
  const n=384, rows=92, rings=[];
  const profile=Array.from({length:n},(_,i)=>station(i/n));
  for(let j=0;j<=rows;j++) {
    rings.push(profile.map(p=>{
      // Put more samples on the exposed upper part.
      const t=j/rows;
      return face(p,mix(18,p.high-1.6,t*(1.55-0.55*t)));
    }));
  }
  const last=rings.at(-1);
  for(let j=0;j<25;j++) {
    const r=1-(j+0.5)/25;
    rings.push(last.map(([x,h,z,c])=>{
      const y=summit(x*r,z*r);
      return [x*r,mix(h,y,smooth(0,2.5,j+0.5)),z*r,mix(c,0.96,smooth(0,5,j))];
    }));
  }
  return solid(rings,[0,summit(0,0),0],[0,18,0]);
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
  const ramp=(largest+2.7+noiseHeight)*toe;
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
  const phase=3.302*seed, tilt=0.27*sin(phase*3);
  const rs=cos(rot), sn=sin(rot);
  const planes=[];
  const sides=5+(seed%3);
  for (let i=0;i<sides;i++) {
    const a=TAU*(i+0.18*noise(seed,i))/sides+phase;
    const k=1.08+0.14*noise(seed+22,i);
    planes.push([sin(a)*k,0.25*noise(i,seed),cos(a)*k]);
    const q=a+0.22*sin(phase+i);
    planes.push([sin(q)*0.82,0.73+0.21*noise(i,seed+7),cos(q)*0.82]);
  }
  planes.push([0.24*sin(phase),1.04,0.3*cos(phase)],[0.18,-1,0.13]);
  function surface(a,lat) {
    const vx=sin(a)*cos(lat),vy=sin(lat),vz=-cos(a)*cos(lat);
    let extent=0.8;
    for(const [i,j,k] of planes) extent=max(extent,i*vx+j*vy+k*vz);
    const seam=0.14*bell((vx*0.85+vz*0.44+vy*0.15-0.37)/0.07)
             +0.084*bell((vx*0.28+vz*0.71-vy*0.15+0.15)/0.08);
    const rough=0.07*noise(vx*3.1+phase+vz*4,vy*2.5)-seam;
    const r=(1+rough)/extent;
    const dx=rx*r*(vx+tilt*vy),dz=rz*r*(vz+vy*0.21*sin(phase+2));
    return [x+dx*rs-dz*sn,max(-4.6,y0+ry*r*(vy+0.11*vx*sin(phase))),z+dx*sn+dz*rs,
       min(1,0.91+0.098*vy+rough*0.72)];
  }
  for(let j=1;j<17;j++) rings.push(Array.from({length:n},(_,i)=>surface(i/n*TAU,Math.PI*(j/17-0.5))));
  return solid(rings,surface(0,Math.PI/2),surface(0,-Math.PI/2));
}

// Exposed, broken rock directly below the northern terrace. The narrower top
// supports the brickwork. Slanted ribs widen into the foot of the hill.
export function northRidge() {
  const count=152, rows=53, rings=[];
  for(let j=0;j<=rows;j++) {
    const t=j/rows, h=-1.9+120.8*t, roll=smooth(0.7,1,t);
    const rx=52-22*t-11*roll, rz=69-21*t-13*roll;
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
      const crack=2.7*pow(max(0,1-abs(sin(a*11+0.05*h+lean*3))*3),1.2);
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

export function boulderGarden() {
  // Clustered sheets and shoulders, including a large natural plinth north of the rock.
  const blocks=[
    [-34,-113,23,45,38,0.35,71], [26,-118,20,45,43,-0.2,73],
    [-26,-151,19,47,29,0.38,61], [17,-151,29,48,31,-0.13,65],
    [-2,-161,30,44,32,0.2,47], [44,-103,19,32,28,0.46,63],
    [-52,-90,27,42,41,0.67,50],[-77,-78,19,24,30,0.58,47],
    [-95,-60,14,16,30,0.58,42], [-115,-55,16,21,24,0.7,28],
    [-60,-44,17,21,24,0.54,64],[-80,-25,24,23,24,0.88,61],
    [-64,4,16,19,23,-0.6,65],[-103,4,19,24,17,0.18,49],
    [-136,-20,17,14,24,0.8,22],[-154,41,16,10,9,1.2,12],
    [-57,75,18,27,25,0.52,47],[-73,88,18,22,29,-0.68,37],
    [-93,113,15,17,20,0.9,28],[-42,95,28,31,38,-0.54,44],
    [-19,118,32,37,30,0.29,43],[10,122,20,25,26,0.55,45],
    [33,92,20,31,32,0.55,48],[55,69,25,24,28,0.27,50],
    [61,25,19,28,38,0.04,59],[68,-38,22,29,37,-0.21,56],
    [96,-72,23,26,32,-0.4,37],[59,-115,18,26,36,-0.41,40]
  ];
  const result=blocks.map(([x,z,rx,ry,rz,a,h],i)=>outcrop(x,z,rx,ry,rz,a,i+1,Math.min(h,hill(x,z)+0.06*ry),39));
  result.push(northRidge());
  // Small satellite blocks share each outcrop's grain and settle into the slope.
  blocks.forEach(([x,z,rx,ry,rz,a],i)=>{
    const dx=x+Math.sign(x)*rx*0.97, dz=z+Math.sign(z)*rz*0.55;
    if (dx < -68 && dz > 8 && dz < 65) return;
    if (hill(dx,dz)>6) result.push(outcrop(dx,dz,rx*0.56,ry*0.44,rz*0.61,a-0.18,101+i,hill(dx,dz)-ry*0.23));
  });
  return result;
}
