// Orthographic depth maps from a Fibonacci hemisphere approximate diffuse sky
// visibility. Run at build time only. Store a byte per vertex in the viewer.
export function bakeOcclusion(root, samples=80, size=824) {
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
  const px=(size-4)/526;
  for(let k=0;k<samples;k++) {
    depth.fill(-Infinity);
    const az=k*2.39996323,u=Math.cos(az),v=Math.sin(az),h=(k+0.5)/samples;
    const r=Math.sqrt(1-h*h),dx=r*u,dy=h,dz=r*v;
    for(let i=0;i<count;i++) {
      const a=pos[i*3],b=pos[i*3+1]-65,c=pos[i*3+2];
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
      total[i]+=dot;
      const front=depth[Math.round(y[i])*size+Math.round(x[i])];
      if(front-z[i]<0.39/Math.max(0.13,dot)+0.04)open[i]+=dot;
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
