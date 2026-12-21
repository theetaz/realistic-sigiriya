// Orthographic depth maps from a Fibonacci hemisphere approximate diffuse sky
// visibility. Run at build time only. Store a byte per vertex in the viewer.
export function bakeOcclusion(root, samples=80, size=824, focus=[0,65,0], extent=526) {
  const pos=[], norm=[], triangles=[];
  for(const {geometry:g} of root.children) {
    const start=pos.length/3, p=g.attributes.position;
    for(const v of p.array)pos.push(v);
    for(const n of g.attributes.normal.array)norm.push(n);
    if(g.index) for(const i of g.index.array) triangles.push(start+i);
    else for(let j=0;j<p.count;j++)triangles.push(start+j);
  }
  const count=pos.length/3,depth=new Float32Array(size*size);
  const x=new Float32Array(count),y=new Float32Array(count),z=new Float32Array(count);
  const total=new Float32Array(count),open=new Float32Array(count);
  const px=(size-4)/extent;
  const [ox,oy,oz]=focus;
  const bias=extent===526?1:1.559/px;
  for(let k=0;k<samples;k++) {
    depth.fill(-Infinity);
    const az=k*2.39996323,u=Math.cos(az),v=Math.sin(az),h=(k+0.5)/samples;
    const r=Math.sqrt(1-h*h),dx=r*u,dy=h,dz=r*v;
    for(let i=0;i<count;i++) {
      const a=pos[i*3]-ox,b=pos[i*3+1]-oy,c=pos[i*3+2]-oz;
      x[i]=(v*a-u*c)*px+size/2;
      y[i]=(-h*u*a+r*b-h*v*c)*px+size/2;
      z[i]=dx*a+dy*b+dz*c;
    }
    for(let j=0;j<triangles.length;j+=3) {
      const ia=triangles[j],ib=triangles[j+1],ic=triangles[j+2];
      const ax=x[ia],ay=y[ia],bx=x[ib],by=y[ib],cx=x[ic],cy=y[ic];
      const ux=bx-ax,uy=by-ay,vx=cx-ax,vy=cy-ay,area=ux*vy-uy*vx;
      if(area<=1e-6)continue;
      const x0=Math.max(0,Math.ceil(Math.min(ax,bx,cx))),x1=Math.min(size-1,Math.floor(Math.max(ax,bx,cx)));
      const y0=Math.max(0,Math.ceil(Math.min(ay,by,cy))),y1=Math.min(size-1,Math.floor(Math.max(ay,by,cy)));
      const a=z[ia],b=(z[ib]-a)/area,c=(z[ic]-a)/area;
      for(let py=y0;py<=y1;py++) {
        const row=py*size,rx=(py-ay)*vx,ry=(py-ay)*ux;
        for(let ix=x0;ix<=x1;ix++){
          const s=(ix-ax)*vy-rx;
          if(s<0)continue;
          const t=ry-(ix-ax)*uy;
          if(t<0||s+t>area)continue;
          const d=a+s*b+t*c;
          if(d>depth[row+ix])depth[row+ix]=d;
        }
      }
    }
    for(let i=0;i<count;i++) {
      const dot=dx*norm[3*i]+dy*norm[3*i+1]+dz*norm[3*i+2];
      if(dot<=0)continue;
      const col=Math.round(x[i]),row=Math.round(y[i]);
      if(col<0||col>=size||row<0||row>=size)continue;
      total[i]+=dot;
      const front=depth[row*size+col];
      if(front-z[i]<bias*(.39/Math.max(.13,dot)+.04))open[i]+=dot;
    }
  }
  const values=new Uint8Array(count);
  let ofs=0;
  for(const obj of root.children) {
    const n=obj.geometry.attributes.position.count;
    const relief=['rock','base'].includes(obj.userData.layer);
    for(let j=0;j<n;j++,ofs++) {
      const vis=open[ofs]/Math.max(total[ofs],1.2);
      const k=relief?0.21+0.79*Math.pow(vis,1.35):0.50+0.50*vis;
      values[ofs]=Math.round(255*k);
    }
  }
  return values;
}

// Two tighter bakes resolve cornices, lamp feet, steps and roof overhangs.
// Give the edge of each bake a soft falloff in world space. Outside it the
// ordinary sun shadows suffice. Moving surfaces are added after this step.
export function bakeCourt(court,samples=42,size=1040){
  let bytes;
  for(const [x,y,z,extent] of [[-567,3,0,222],[-230,8,-17,174]]){
    const coefficients=bakeOcclusion(court,samples,size,[x,y,z],extent);
    bytes??=new Uint8Array(coefficients.length).fill(255);
    let at=0;
    for(const obj of court.children){
      const p=obj.geometry.attributes.position;
      const key=obj.userData.surface;
      const amount=key==='water'?0:key==='carved'?.65:key==='grass'?.58:.93;
      for(let i=0;i<p.count;i++,at++){
        const d=Math.hypot(p.getX(i)-x,p.getY(i)-y,p.getZ(i)-z)/extent;
        const w=Math.min(1,Math.max(0,(.487-d)/.132))*amount;
        bytes[at]=Math.round(bytes[at]+(coefficients[at]-bytes[at])*w);
      }
    }
  }
  return bytes;
}

// Fine powder accumulates under the projecting toes and at the base of
// the retaining wall. A second, tightly framed visibility bake resolves
// those contacts without changing the open-air illumination elsewhere.
export function bakeSite(site,samples=80){
  const values=bakeOcclusion(site,samples);
  const local=[4,5,11,12,13,0].map(i=>site.children[i]);
  const offsets=new Map();
  let total=0;
  for(const mesh of site.children){
    offsets.set(mesh,total);
    total+=mesh.geometry.attributes.position.count;
  }
  const tight=bakeOcclusion({children:local},Math.min(samples,52),920,[1,123,-115],39);
  let p=0;
  for(const mesh of local.slice(0,-1)){
    const pos=mesh.geometry.attributes.position,first=offsets.get(mesh);
    for(let i=0;i<pos.count;i++,p++){
      const d=Math.hypot(pos.getX(i)-1,pos.getY(i)-123,pos.getZ(i)+115);
      const w=Math.min(1,Math.max(0,(18.7-d)/3.7));
      const extra=Math.min(1,(tight[p]/255+.036)**1.41);
      values[first+i]=Math.round(values[first+i]*(1-w+w*extra));
    }
  }
  return values;
}

// The proposal can be removed entirely. Bake the recesses of the head
// separately to keep the surface under it intact in the comparison.
export function bakeGuardian(head,site){
  const count=head.geometry.attributes.position.count;
  const bytes=bakeOcclusion({children:[head,site.children[4],site.children[13]]},68,928,[1,128,-110.9],23);
  return Buffer.from(bytes.subarray(0,count));
}
