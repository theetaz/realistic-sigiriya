// Plan-derived placement guides. Architecture above surviving footings is interpretive.
import {BufferGeometry, Float32BufferAttribute, Vector3, Raycaster} from 'three';
import {platforms} from './platforms.mjs';
import {hill} from './landform.mjs';

const mix=(a,b,t)=>a+(b-a)*t;
const blend=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t));

// Batch hard-edged components by purpose. Dimensions and coordinates are metres.
class Masonry {
  positions=[];
  colors=[];
  face(a,b,c,d,shade=1) {
    const tri=(p,q,r)=>{
      this.positions.push(...p,...q,...r);
      for(let i=0;i<3;i++) this.colors.push(shade,shade,shade);
    };
    tri(a,b,c);
    if (d) tri(a,c,d);
  }
  prism(base,top,k=1) {
    for(let i=0;i<4;i++) {
      let j=(i+1)%4;
      this.face(base[i],top[i],top[j],base[j],k);
    }
    this.face(...base,k*0.82);
    this.face(top[0],top[3],top[2],top[1],k);
  }
  rect(x,z,w,d,y) {
    return [[x-w/2,y,z-d/2],[x+w/2,y,z-d/2],[x+w/2,y,z+d/2],[x-w/2,y,z+d/2]];
  }
  box(x,z,w,d,base,top,k=1) {
    this.prism(this.rect(x,z,w,d,base),this.rect(x,z,w,d,top),k);
  }
  beam(a,b,w,thickness,k=1,sideOffset=0,up=0) {
    const dx=b[0]-a[0], dz=b[2]-a[2], d=Math.hypot(dx,dz);
    if(d<1e-5) return;
    const v=(p,side,h)=>[p[0]-(sideOffset+side*w*0.5)*dz/d,p[1]+h+up,p[2]+(sideOffset+side*w*0.5)*dx/d];
    const corners=h=>[v(a,-1,h),v(b,-1,h),v(b,1,h),v(a,1,h)];
    this.prism(corners(-thickness),corners(0),k);
  }
  rim(x,z,w,d,y,t,h,k=1) {
    for(const s of [-1,1]) {
      this.box(x,z+s*(d-t)/2,w,t,y,y+h,k);
      this.box(x+s*(w-t)/2,z,t,d-2*t,y,y+h,k);
    }
  }
  terrace(x,z,w,d,h,depth=7) {
    this.box(x,z,w,d,h-depth,h-0.42,0.84);
    this.box(x,z,w+0.32,d+0.32,h-0.58,h,1.04);
  }
  // Rounded masses for the surviving forepaws. The claws taper toward the stair.
  paw(x,z,rows,k=1) {
    const n=20;
    const ring=([h,w,d,offset],i)=>{
      const u=i*2*Math.PI/n;
      return [x+w*Math.sin(u),h,z+offset-d*Math.cos(u)];
    };
    for(let i=0;i<n;i++) {
      for(let j=0;j<rows.length-1;j++) {
        this.face(ring(rows[j],i),ring(rows[j+1],i),ring(rows[j+1],i+1),ring(rows[j],i+1),k);
      }
      const top=rows.at(-1),bot=rows[0];
      this.face(ring(top,i),[x,top[0],z+top[3]],ring(top,i+1),null,k);
      this.face(ring(bot,i),ring(bot,i+1),[x,bot[0],z+bot[3]],null,k);
    }
  }
  finish(textured=false){
    const geo=new BufferGeometry();
    geo.setAttribute('position',new Float32BufferAttribute(this.positions,3));
    geo.setAttribute('color',new Float32BufferAttribute(this.colors,3));
    geo.computeVertexNormals();
    if(textured){
      const {normal,position}=geo.attributes,uv=new Float32Array(position.count*2);
      for(let i=0;i<position.count;i++){
        const x=position.getX(i),z=position.getZ(i);
        const ny=Math.abs(normal.getY(i)),faceX=Math.abs(normal.getX(i))>Math.abs(normal.getZ(i));
        const horizontal=ny>0.67;
        uv[2*i]=(horizontal?x:faceX?z:x)/6.7;
        uv[2*i+1]=(horizontal?z:-position.getY(i))/4.7;
      }
      geo.setAttribute('uv',new Float32BufferAttribute(uv,2));
    }
    return geo;
  }
}

function hall(walls,roofs,x,z,w,d,y,h,tiers=1) {
  walls.box(x,z,w+1,d+1,y-0.09,y+0.48);
  walls.box(x,z,w*0.68,d*0.65,y+0.48,y+h,0.87);
  for (const [a,b] of [[-1,-1],[-1,1],[1,-1],[1,1]]) {
    walls.box(x+a*(w*0.5-0.4),z+b*(d*0.5-0.4),0.42,0.42,y+0.44,y+h,1.03);
  }
  const nx=Math.ceil(w/3.2),nz=Math.ceil(d/3.2);
  for (let i=1;i<nx;i++) for (const s of [-1,1])
    walls.box(x+(w-0.8)*(i/nx-0.5),z+s*(d*0.5-0.4),0.34,0.34,y+0.45,y+h);
  for (let i=1;i<nz;i++) for (const s of [-1,1])
    walls.box(x+s*(w*0.5-0.4),z+(d-0.8)*(i/nz-0.5),0.36,0.36,y+0.45,y+h);
  let u=y+h;
  for(let i=0;i<tiers;++i) {
    const spanX=w+2.3,spanZ=d+2.3;
    const hip=Math.min(spanX,spanZ)*(i===tiers-1 ? 0.486 : 0.265);
    const rise=0.46*hip;
    roofs.box(x,z,spanX,spanZ,u-0.21,u+0.02,0.72);
    roofs.prism(roofs.rect(x,z,spanX,spanZ,u),roofs.rect(x,z,spanX-hip*2,spanZ-hip*2,u+rise));
    if(i===tiers-1) {
      roofs.box(x,z,spanX-hip*2+0.32,spanZ-hip*2+0.32,u+rise-0.07,u+rise+0.25,1.14);
    } else {
      w=spanX-2*hip;d=spanZ-2*hip;
      walls.box(x,z,w,d,u+rise-0.25,u+rise+0.91);
      u+=rise+0.9;
    }
  }
}

function stairs(batch,points,w=3,rail=0.72,depth=1.6) {
  for(let i=0;i<points.length-1;i++) {
    const a=points[i], b=points[i+1], dy=b[1]-a[1];
    const d=Math.hypot(b[0]-a[0],b[2]-a[2]);
    const n=Math.max(1,Math.min(Math.ceil(Math.abs(dy)/0.28),Math.floor(d/0.22)));
    batch.beam(a,b,w+0.34,depth,0.78,0,-0.16);
    for(let j=0;j<n;j++) {
      const p=blend(a,b,j/n),q=blend(a,b,(j+1)/n);
      p[1]=q[1]=Math.max(p[1],q[1]);
      batch.beam(p,q,w,0.48+Math.abs(dy)/n,1);
    }
    if(rail) for(const side of [-1,1]) {
      const off=side*(w+0.12)*0.5;
      batch.beam(a,b,0.32,rail+0.5,0.9,off,rail);
      batch.beam(a,b,0.4,0.13,1.12,off,rail+0.06);
    }
    // A small overlapping landing closes the mitre where the route bends.
    if(i>0) batch.box(a[0],a[2],w,w,a[1]-depth,a[1]-0.02,0.96);
  }
}

function summitLayout() {
  const foundations=new Masonry(),walls=new Masonry(),roofs=new Masonry(),pool=new Masonry();
  for (const p of platforms) foundations.terrace(...p);
  foundations.rim(-13,-56.5,39.5,36.5,180.7,0.48,0.8);
  foundations.box(-13,-37,32,3.8,170,178.1);
  foundations.box(-14,-15,28,5,167,174.8);
  foundations.rim(20,-7,25,17,162.8,0.5,0.65);
  foundations.rim(11,39,32,14,156.4,0.57,0.76);
  // A solid-colour plane marks the water surface. There is no water shader here.
  foundations.rim(13,16,30.5,22,160.7,1.1,0.65);
  pool.box(13,16,28.32,19.82,160.69,160.98);
  foundations.rim(13,16,33,24.5,160.7,0.63,0.27);
  stairs(foundations,[[-4,178.2,-43],[-4,176.85,-36],[-4,176.85,-21],[-5,173.8,-13],[-5,173.8,-7],[-8,171,0],[-8,170.7,12],[-9,167.4,28],[-10,167.25,39],[-13,163.6,53],[-13,163.6,64],[-10,156.5,73],[-6,148.6,82]],2.6,0.3,7);
  stairs(foundations,[[-13,182.1,-44],[-13,180.8,-40],[-13,176.9,-34]],4,0.38,4);
  stairs(foundations,[[-8,170.8,15],[-3,161.4,15]],2.4,0.5,5);
  for(const p of [
    [-14,-58,13,17,182,5.6,2],[-28,-58,6,17,180.74,3.8],
    [1,-58,6,17,180.74,3.7],[-9,-71.1,10,5,180.72,3.6],
    [-17,-28,16,8,176.8,4.4],[-20,-1,12,9,173.72,4.2],
    [-24,19,10,12,170.82,4.2],[-25,43,9,13,167.13,3.9],
    [-23,61,8,9,163.3,3.7],[20,-50,10,14,167.9,4.7],
    [23,-24,14,6,165.12,3.5],[21,-7,8,7,162.8,3.7],
    [7,55,15,6,154.1,3.6],[2,78,7,5,148.5,3.2]
  ]) hall(walls,roofs,...p);
  return {foundations:foundations.finish(true),walls:walls.finish(),roofs:roofs.finish(),pool:pool.finish()};
}

export function approach(rock) {
  const route=new Masonry(),lion=new Masonry(),stairsAbove=new Masonry();
  const ray=new Raycaster();
  const hit=(p,v)=>{
    ray.set(new Vector3(...p),new Vector3(...v));
    const hits=ray.intersectObject(rock,false);
    if(!hits.length) throw Error('Route missed the rock at '+p);
    return hits[0].point;
  };
  const path=[
    [-198,1.3,0],[-178,8.2,0],[-154,20.8,10],[-133,32.4,25],
    [-115,43.7,32],[-100,58.4,40],[-79,67.8,43],[-71,69.4,47],[-64,70.4,47]
  ];
  for (const p of path) p[1]=Math.max(hill(p[0],p[2])+1.35,p[1]);
  stairs(route,path,4,0.75,7.7);
  for (let i=6;i<8;i++) route.beam(path[i],path[i+1],4.15,10.6,0.77,0,-0.51);
  route.terrace(-65,47,10,10,70.4,11);
  for(const s of [-1,1]) {
    route.box(-65,47+3.45*s,5.1,2.8,70.4,77.9);
    route.box(-65,47+3.51*s,5.6,3,70.4,71.93,0.89);
    route.box(-65,47+3.45*s,5.5,3.15,76.8,77.34,1.08);
  }
  route.box(-65,47,5.5,10,77.73,78.66);
  route.box(-65,47,5.7,10.28,78.6,79.18,1.1);
  route.box(-65,47,4.75,9.1,79.1,80.58,0.92);
  route.prism(route.rect(-65,47,5.4,10.1,80.55),route.rect(-65,47,2.8,7.5,82.05),0.94);
  // Follow the rock itself. Keep the unexcavated parts of the boulder trail schematic.
  const gallery=[[-64,70.56,46]];
  for(let i=0;i<=26;i++) {
    const z=42-i*4, h=72.6+i*0.97;
    const px=Math.min(...[-1,0,1.8].map(t=>hit([-160,h+t,z],[1,0,0]).x));
    gallery.push([px-2.82,h,z]);
  }
  for(const [z,h] of [[-66,99.2],[-70,101],[-74,103],[-78,105.5],[-82,108],[-86,110]]) {
    gallery.push([hit([-160,h,z],[1,0,0]).x-2.75,h,z]);
  }
  // A fan of inward rays fits the changing normal at the northwest corner.
  // Check two elevations above the tread so a projecting lip cannot cut into it.
  for(const [h,theta] of [[112,0.37],[114,0.61],[115.5,0.83],[116.8,1.04],[118.3,1.3],[119.3,1.58]]){
    const dx=Math.cos(theta),dz=Math.sin(theta);
    const reach=Math.max(...[0,1.3,2.4].map(dy=>{
      const p=hit([-20-dx*60,h+dy,-85-dz*60],[dx,0,dz]);
      return Math.hypot(p.x+20,p.z+85);
    }));
    gallery.push([-20-dx*(reach+2.28),h,-85-dz*(reach+2.28)]);
  }
  gallery.push([-14.5,120.17,-99.5]);
  const smooth=gallery.map((p,i)=>{
    if(i===0||i===gallery.length-1)return p;
    const [x,y,z]=blend(p,blend(gallery[i-1],gallery[i+1],0.5),0.65);
    return [i>=34?x:Math.min(x,p[0]),y,z];
  });
  // An integrated retaining course and continuous coping cross the northwest turn.
  // Local right is the exposed side of this northbound, then eastbound path.
  const sides=smooth.map((p,i)=>{
    const a=smooth[Math.max(0,i-1)], b=smooth[Math.min(i+1,smooth.length-1)];
    const dx=b[0]-a[0],dz=b[2]-a[2],d=Math.hypot(dx,dz);
    return [dz/d,-dx/d];
  });
  for(let i=1;i<smooth.length;i++) {
    const point=(j,w,h)=>[smooth[j][0]+w*sides[j][0],smooth[j][1]+h,smooth[j][2]+w*sides[j][1]];
    const slab=(lo,hi,width,inner,k)=>{
      const row=h=>[point(i-1,width,h),point(i,width,h),point(i,inner,h),point(i-1,inner,h)];
      route.prism(row(lo),row(hi),k);
    };
    slab(-5.4,-0.23,1.61,-9,0.62);
    slab(-0.4,0,1.83,-3.3,0.96);
    slab(-0.13,2.1,1.76,1.18,0.91);
    slab(2.07,2.27,1.86,1.10,1.12);
    slab(-1.04,-0.83,1.77,-2.14,0.86);
    slab(1.81,1.96,1.80,1.16,0.73);
  }

  // The actual forepaws survive. The portal mass and rise are placeholders.
  lion.terrace(1,-125.6,32,64,120.15,10.8);
  for(const x of [-14.75,16.75]) lion.box(x,-130,0.55,55.3,120.15,121.06);
  lion.box(1,-157.3,32,0.55,120.15,121.06);
  for (const s of [-1,1]) {
    const x=1+s*6.6;
    lion.prism(lion.rect(x,-102.5,10,13,120.1),lion.rect(x,-101.5,8,11,128.8),0.89);
    lion.box(1+s*3.4,-104,3.6,9,120.15,133.7,0.94);
    const footX=1+s*5.2;
    lion.paw(footX,-110.1,[[120.07,3.8,4.8,0],[121.8,3.68,4.6,0.4],[123.5,3.1,3.85,0.69],[125.3,2.95,3.1,1.96],[127.9,2.72,2.6,3.14],[128.4,2.4,2.38,3.5]],1.02);
    for (let j=-1;j<=1;j++){
      const tx=footX+j*1.94;
      const toeZ=-114.23+0.5*j*j;
      const drop=0.28*j*j;
      lion.paw(tx,toeZ,[[120.09,0.99,2.18,0],[120.58,1.0,2.23,0.04],[121.79-drop,0.93,2.08,0.36],[122.52-drop,0.73,1.7,0.86],[122.92-drop,0.4,1.08,1.14]],1.05);
      lion.paw(tx,toeZ-1.42,[[120.12,0.68,1.12,-0.1],[120.65,0.68,0.99,-0.04],[121.48-drop,0.51,0.81,0.28],[121.92-drop,0.28,0.46,0.66]],1.14);
    }
  }
  lion.box(1,-104,10.5,9.5,131.7,134.5);
  lion.box(1,-104,11,10,134.5,135.02,1.09);
  stairs(lion,[[1,120.2,-117.8],[1,126,-106.5],[1,127.6,-102]],2.75,0.76,5);
  const ascent=[[1,127.6,-102]];
  for(const [x,h] of [[-8,134],[-15,139],[-7,145.5],[2,151.5],[3,153.3],[-7,160],[-16,166.5],[-19,169]]) {
    const p=hit([x,h,-190],[0,0,1]);
    ascent.push([x,h,p.z-2.1]);
    stairsAbove.box(x,p.z,3.7,6,h-5,h-0.1,0.86);
  }
  ascent.push([-19,176.4,-86],[-19,181.6,-74.5],[-19,180.8,-72.6]);
  // Embed the inner half of each flight in the face. The guard wall and
  // treads remain a simple proposal for scale, not a reconstruction drawing.
  for(let i=0;i<ascent.length-3;i++) {
    let a=ascent[i],b=ascent[i+1];
    if(a[0]>b[0])[a,b]=[b,a];
    const section=h=>[[a[0],a[1]+h,a[2]-0.45],[b[0],b[1]+h,b[2]-0.45],
      [b[0],b[1]+h,b[2]+9.6],[a[0],a[1]+h,a[2]+9.6]];
    stairsAbove.prism(section(-4.6),section(-0.2),0.84);
  }
  stairs(stairsAbove,ascent,2.75,1.02,4.6);
  return {path:route.finish(true),gate:lion.finish(true),upper:stairsAbove.finish(true),centrelines:{ascent,path,gallery:smooth}};
}

export function architecture(rock) {
  return {...summitLayout(),...approach(rock)};
}
