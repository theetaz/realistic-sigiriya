// Plan-derived placement guides. Architecture above surviving footings is interpretive.
import {BufferGeometry, Float32BufferAttribute, Vector3, Raycaster} from 'three';
import {platforms} from './platforms.mjs';
import {hill} from './landform.mjs';

const mix=(a,b,t)=>a+(b-a)*t;
const blend=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t));

// Batch hard-edged components by purpose. Dimensions and coordinates are metres.
export class Masonry {
  positions=[];
  colors=[];
  face(a,b,c,d,shade=1) {
    const tri=(p,q,r)=>{
      this.positions.push(...p,...q,...r);
      const c=typeof shade==='number'?[shade,shade,shade]:shade;
      for(let i=0;i<3;i++) this.colors.push(...c);
    };
    tri(a,b,c);
    if (d) tri(a,c,d);
  }
  prism(base,top,k=1) {
    for(let i=0;i<4;i++) {
      let j=(i+1)%4;
      this.face(base[i],top[i],top[j],base[j],k);
    }
    this.face(...base,typeof k==='number'?k*0.82:k.map(v=>v*0.82));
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
  // Radii and heights run from bottom to top. Useful for the shaft of a
  // column as well as a vessel or the small stone caps at a gateway.
  turn(x,z,rings,k=1,n=10){
    const at=(i,[radius,y])=>[x+radius*Math.sin(i*2*Math.PI/n),y,z-radius*Math.cos(i*2*Math.PI/n)];
    for(let i=0;i<n;i++) {
      for(let j=1;j<rings.length;j++){
        this.face(at(i,rings[j-1]),at(i,rings[j]),at(i+1,rings[j]),at(i+1,rings[j-1]),k);
      }
      const top=rings.at(-1);
      this.face(at(i,top),[x,top[1],z],at(i+1,top),null,k);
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
        if(textured==='lawn'){
          uv[2*i]=x/26.75;uv[2*i+1]=z/26.75;
          continue;
        }
        if(textured==='tile'){
          uv[2*i]=(faceX?z:x)/3.18;
          uv[2*i+1]=ny<0.98?-position.getY(i)/1.52:(faceX?x:z)/3.2;
          continue;
        }
        if(textured==='stone'||textured==='plaster'){
          const span=textured==='stone'?2.9:4.7;
          uv[2*i]=(horizontal?z:faceX?z:x)/span;
          uv[2*i+1]=(horizontal?x:-position.getY(i))/span;
          continue;
        }
        uv[2*i]=(horizontal?x:faceX?z:x)/6.7;
        uv[2*i+1]=(horizontal?z:-position.getY(i))/4.7;
      }
      geo.setAttribute('uv',new Float32BufferAttribute(uv,2));
    }
    return geo;
  }
}

const cypress=[0.178,0.091,0.049],shadow=[0.048,0.026,0.017],wood=[0.29,0.156,0.078];
const plaster=[0.98,0.93,0.81],ochre=[0.69,0.41,0.19],sand=[0.74,0.59,0.43];

export function hall(walls,roofs,x,z,w,d,y,h,tiers=1,open=false) {
  const xw=w*0.49,zd=d*0.49,ex=xw+0.38,ez=zd+0.38;
  const variation=0.82+0.16*Math.sin(x*31+z*79);
  walls.box(x,z,w+1.22,d+1.22,y-0.09,y+0.26,sand);
  walls.box(x,z,w+0.97,d+0.97,y+0.25,y+0.54,plaster);
  walls.box(x,z,w+1.17,d+1.17,y+0.53,y+0.68,ochre);
  const height=y+h;
  const coreX=0.66*w,coreZ=0.61*d;
  if(!open) {
    walls.box(x,z,coreX,coreZ,y+0.6,height,plaster);
    walls.box(x,z,coreX+0.36,coreZ+0.36,y+0.66,y+1.1,sand);
    // Recesses in the limewashed core are protected by a shaded colonnade.
    for(const dir of [-1,1]){
      const n=Math.max(1,Math.floor(coreZ/2.5));
      for(let j=0;j<n;j++){
        const a=z+coreZ*((j+0.5)/n-0.5),b=x+dir*coreX*0.5;
        const t=j===Math.floor(n/2)?y+0.7:y+1.48;
        walls.box(b,a,0.18,1.31,t,height-0.35,cypress);
        walls.box(b+dir*0.092,a,0.1,1.03,t+0.13,height-0.53,shadow);
      }
      walls.box(x,z+dir*coreZ/2,1.56,0.19,y+0.74,height-0.54,cypress);
      walls.box(x,z+dir*(coreZ/2+0.094),1.25,0.08,y+0.74,height-0.76,shadow);
    }
  }
  const pier=(a,b)=>{
    const span=open?0.31:0.35;
    walls.box(a,b,span+0.28,span+0.28,y+0.64,y+0.91,sand);
    walls.box(a,b,span+0.11,span+0.11,y+0.89,y+1.06,ochre);
    walls.box(a,b,span,span,y+1.03,height-0.24,open?sand:cypress);
    walls.box(a,b,span+0.22,span+0.22,height-0.37,height-0.17,ochre);
    walls.box(a,b,span+0.51,span+0.51,height-0.19,height+0.02,wood);
  };
  const nx=Math.max(2,Math.round(w/2.8)),nz=Math.max(2,Math.round(d/2.8));
  for (const dir of [-1,1]) {
    for(let i=0;i<=nx;i++)pier(x+xw*(2*i/nx-1),z+dir*zd);
    for(let j=1;j<nz;j++)pier(x+dir*xw,z+zd*(2*j/nz-1));
    if(!open){
      walls.box(x+dir*xw,z,0.23,d,y+1.31,y+1.46,wood);
      walls.box(x,z+dir*zd,w,0.23,y+1.31,y+1.46,wood);
    }
    walls.box(x+dir*xw,z,0.41,d+1.45,height-0.14,height+0.15,cypress);
    walls.box(x,z+dir*zd,w+1.45,0.41,height-0.14,height+0.15,cypress);
  }
  // Layer the eaves so the underside reads as a deep, continuous shadow.
  let u=height+0.23;
  for(let i=0;i<tiers;++i) {
    const spanX=w+(i===0?2.54:1.75),spanZ=d+(i===0?2.54:1.75);
    const hip=Math.min(spanX,spanZ)*(i===tiers-1?0.485:0.258);
    const rise=(i===tiers-1?0.56:0.46)*hip;
    walls.box(x,z,spanX-0.37,spanZ-0.37,u-0.24,u-0.09,cypress);
    walls.box(x,z,spanX,spanZ,u-0.1,u+0.01,wood);
    roofs.prism(roofs.rect(x,z,spanX,spanZ,u),roofs.rect(x,z,spanX-hip*2,spanZ-hip*2,u+rise),variation);
    const capX=spanX-2*hip,capZ=spanZ-2*hip;
    for(const a of [-1,1])for(const b of [-1,1]) {
      const lo=[x+a*spanX*0.5,u+0.085,z+b*spanZ*0.5];
      const hi=[x+a*capX*0.5,u+rise+0.09,z+b*capZ*0.5];
      walls.beam(lo,hi,0.205,0.15,[0.65,0.28,0.117]);
    }
    if(i===tiers-1) {
      walls.box(x,z,capX+0.43,capZ+0.43,u+rise-0.045,u+rise+0.13,wood);
      walls.box(x,z,capX+0.25,capZ+0.25,u+rise+0.125,u+rise+0.25,ochre);
      const top=u+rise+0.25;
      const ends=Math.max(capX,capZ)>2.1?[-1,1]:[0];
      if(tiers>1||open)for(const e of ends) {
        const a=x+(capX>capZ?e*capX*0.46:0),b=z+(capX>capZ?0:e*capZ*0.46);
        walls.turn(a,b,[[0.19,top],[0.12,top+0.17],[0.21,top+0.3],[0.1,top+0.49],[0.023,top+0.87]],ochre,8);
      }
    } else {
      w=capX;d=capZ;
      walls.box(x,z,w,d,u+rise-0.36,u+rise+0.8,plaster);
      walls.box(x,z,w+0.13,d+0.13,u+rise+0.13,u+rise+0.56,cypress);
      u+=rise+0.89;
    }
  }
}

export function stairs(batch,points,w=3,rail=0.72,depth=1.6) {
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
  for (const [i,p] of platforms.entries()){
    foundations.terrace(...p);
    const [x,z,w,d,h]=p;
    foundations.rim(x,z,w+0.63,d+0.63,h-1.42,0.64,0.21,1.17);
    foundations.rim(x,z,w+0.4,d+0.4,h-0.79,0.43,0.16,0.72);
    if(i===1||i===10)continue;
    const sign=x<0?-1:1;
    const n=Math.round(d/4),edge=x+sign*(w/2-0.24);
    foundations.box(edge,z,0.45,d,h-0.04,h+0.54,0.96);
    foundations.box(edge,z,0.59,d,h+0.53,h+0.67,1.16);
    for(let k=0;k<=n;k++){
      const cz=z+(k/n-0.5)*(d-0.6);
      foundations.box(edge,cz,0.65,0.64,h-0.05,h+0.95,0.8);
      foundations.box(edge,cz,0.83,0.82,h+0.92,h+1.09,1.23);
    }
  }
  foundations.terrace(-15,-13,10,6,176.3,9);
  foundations.terrace(-21,7.4,11,6,173.52,10);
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
    [-14,-58,15,19,182,5.9,2],[-28,-58,5.7,21,180.74,4.1],
    [1,-58,6,17,180.74,3.7],[-9,-71.1,10,5,180.72,3.6],
    [-17,-27,18,11,176.8,4.7],[-20,-4,12,11,173.72,4.4,2],
    [-24,18,13,14,170.82,4.1],[-25,42,11,12,167.13,4.9],
    [-23,61,8,10,163.3,4.1],[20,-50,10,14,167.9,4.7],
    [23,-24,14,6,165.12,3.5],[21,-7,8,7,162.8,3.7],
    [7,55,15,6,154.1,3.6],[2,78,7,5,148.5,3.2],
    [-15,-13,7.6,3.6,176.3,2.9],[-21,7.4,8.4,3.8,173.52,3.3],
    [11,38,19,7,156.4,4.1,1,true]
  ]) hall(walls,roofs,...p);
  return {foundations:foundations.finish(true),walls:walls.finish('plaster'),roofs:roofs.finish('tile'),pool:pool.finish()};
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
  // Along the approach, divide the broad masonry into capped piers and
  // a slightly recessed entrance. Leave the centreline clear.
  for(const s of [-1,1]) {
    const z=47+s*2.15;
    route.box(-67.58,z,0.72,0.73,70.45,77.69,[0.88,0.78,0.64]);
    route.box(-67.59,z,0.98,0.95,70.44,71.64,0.84);
    route.box(-67.59,z,1.03,1.13,76.66,77.22,1.28);
    route.box(-67.5,z+s*1.95,0.56,0.98,71.66,76.86,0.67);
    route.box(-67.9,z+s*1.85,0.89,1.2,77.03,77.47,1.31);
    route.turn(-66.73,47+4.31*s,[[0.44,79],[0.33,80.03],[0.48,80.17],[0.18,80.61],[0.04,81.29]],1.24,8);
  }
  route.box(-67.75,47,0.74,5.52,77.01,77.8,0.84);
  route.box(-67.77,47,0.92,5.71,77.8,78.02,1.19);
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
    slab(-0.13,2.1,1.76,1.18,[1.03,0.93,0.66]);
    slab(2.07,2.27,1.86,1.10,1.12);
    slab(-1.04,-0.83,1.77,-2.14,0.86);
    slab(1.81,1.96,1.80,1.16,0.73);
  }

  // The forepaws survive. The opening, cornices and stair are interpretive.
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
      lion.paw(tx,toeZ-1.42,[[120.12,0.68,1.12,-0.1],[120.65,0.68,0.99,-0.04],[121.48-drop,0.51,0.81,0.28],[121.92-drop,0.28,0.46,0.66]],[1.37,1.56,1.73]);
    }
  }
  lion.box(1,-104,10.5,9.5,131.7,134.5);
  lion.box(1,-104,11,10,134.5,135.02,1.09);
  // Inlaid approach across the terrace. Stagger block joints in alternating
  // rows and break up the repeating wall texture along the low parapets.
  for(let i=0;i<19;++i){
    const zz=-155.6+i*1.98;
    for(let j=0;j<3;j++){
      const tone=.78+.12*Math.sin(i*42.18+j*9.5);
      const warm=[tone,tone*.94,tone*.79];
      lion.box(1+(j-1)*1.48,zz,1.464,1.966,120.13,120.217,warm);
    }
    for(const dir of [-1,1]){
      lion.box(1+dir*2.39,zz,.33,1.966,120.13,120.26,[.71,.56,.45]);
    }
  }
  for(const s of [-1,1]){
    for(let i=0;i<9;i++){
      const zz=-156.63+i*6.38;
      const x=1+s*15.46;
      lion.box(x,zz,1.13,1.35,120.08,121.31,.86);
      lion.box(x,zz,1.32,1.59,121.29,121.5,1.14);
    }
    for(const z of [-150,-139,-128]){
      lion.box(1+s*11.35,z,3.8,6.52,120.1,120.59,.66);
      lion.box(1+s*11.35,z,3.29,6.03,120.55,120.76,.92);
      lion.box(1+s*11.35,z,2.52,5.23,120.74,120.94,.76);
      const x=1+s*3.54;
      lion.box(x,z,1.04,1.06,120.07,120.52,.98);
      lion.turn(x,z,[[.47,120.48],[.46,120.65],[.28,120.81],[.22,121.31],
        [.26,121.54],[.45,121.69],[.51,121.87],[.33,121.99],[.53,122.11],[.59,122.33]],.95,10);
    }
    const x=1+s*2.48;
    lion.box(x,-108.53,1.53,1.24,124.91,131.55,.76);
    lion.box(x,-108.86,1.17,.71,125.23,130.75,[.94,.85,.67]);
    lion.box(x,-108.8,1.67,1.24,130.65,131.16,1.27);
    lion.box(x,-108.67,1.99,1.59,131.15,131.64,.88);
    lion.box(1+s*4.74,-106.14,1.68,6.4,128.31,132.54,.8);
    lion.box(1+s*4.74,-106.16,1.99,6.68,132.46,132.91,1.09);
    lion.turn(1+s*4.28,-106.6,[[.866,134.56],[.83,135.37],[.61,135.61],
      [.57,135.97],[.7,136.09],[.65,136.27],[.29,136.93],[.14,137.51]],1.15,12);
  }
  lion.box(1,-108.44,7.44,2.16,131.47,132.05,.68);
  lion.box(1,-108.56,7.92,2.36,131.98,132.43,[.97,.91,.77]);
  lion.box(1,-108.48,7.55,1.89,132.44,133.91,.92);
  for(let i=-4;i<=4;++i){
    lion.box(1+i*.84,-109.51,.49,.43,133.02,133.61,1.14);
  }
  lion.box(1,-108.1,11.44,3.46,133.91,134.37,1.07);
  lion.box(1,-105,10.36,8.35,135.01,135.44,.76);
  lion.prism(lion.rect(1,-105.9,8.52,6.91,135.38),lion.rect(1,-105.2,6.73,5.08,136.73),.88);
  lion.box(1,-105.2,6.91,5.31,136.65,137.05,1.15);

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
    stairsAbove.prism(section(-3.1),section(-0.2),0.71);
    // Recessed bed, pale edge courses and brackets under the outer string.
    const across=b[0]-a[0];
    const off=across>0?-1.49:1.49;
    stairsAbove.beam(a,b,.44,.28,1.17,off,-.27);
    stairsAbove.beam(a,b,.39,.33,.79,off,-2.14);
    for(let j=0;j<3;j++){
      const [x,y,z]=blend(a,b,(j+.47)/3);
      stairsAbove.box(x,z-1.11,.58,1.45,y-.58,y+1.23,.86);
      stairsAbove.box(x,z-1.11,.75,1.56,y+1.19,y+1.39,1.12);
      stairsAbove.prism(stairsAbove.rect(x,z+.69,.72,3.41,y-3.82),
        stairsAbove.rect(x,z+.12,1.17,4.03,y-.47),.78);
    }
  }
  stairs(stairsAbove,ascent,2.75,1.02,2.14);
  return {path:route.finish(true),gate:lion.finish(true),upper:stairsAbove.finish(true),centrelines:{ascent,path,gallery:smooth}};
}

export function architecture(rock) {
  return {...summitLayout(),...approach(rock)};
}
