// Sample an upward-facing, potentially overlapping set of real site triangles.
// Heights are taken at pixel centres. Reused for the printed map and bath beds.
export function relief({x,z,w,d},width,height,base=-Infinity){
  const count=width*height,sx=width/w,sz=height/d;
  const level=new Float32Array(count).fill(base),id=new Uint8Array(count);
  const {min,max,ceil,floor}=Math;
  function paint(geometry,material,ceiling=Infinity){
    const p=geometry.attributes.position.array,i=geometry.index?.array;
    const end=i?i.length:p.length/3;
    for(let n=0;n<end;n+=3){
      const a=i?3*i[n]:3*n,b=i?3*i[n+1]:a+3,c=i?3*i[n+2]:a+6;
      if(min(p[a+1],p[b+1],p[c+1])>ceiling)continue;
      const ax=(p[a]-x)*sx-.5,az=(p[a+2]-z)*sz-.5;
      const bx=(p[b]-x)*sx-.5,bz=(p[b+2]-z)*sz-.5;
      const cx=(p[c]-x)*sx-.5,cz=(p[c+2]-z)*sz-.5;
      const ux=bx-ax,uz=bz-az,vx=cx-ax,vz=cz-az;
      const det=uz*vx-ux*vz;
      if(det<1e-8)continue;
      const left=max(0,ceil(min(ax,bx,cx))),right=min(width-1,floor(max(ax,bx,cx)));
      const top=max(0,ceil(min(az,bz,cz))),bottom=min(height-1,floor(max(az,bz,cz)));
      const ay=p[a+1],uy=p[b+1]-ay,vy=p[c+1]-ay;
      for(let row=top;row<=bottom;row++)for(let col=left;col<=right;col++){
        const dx=col-ax,dz=row-az;
        const u=(dz*vx-dx*vz)/det,v=(dx*uz-dz*ux)/det;
        if(u<-.00001||v<-.00001||u+v>1.00001)continue;
        const j=row*width+col,h=ay+uy*u+vy*v;
        if(h<=ceiling&&h>level[j]){level[j]=h;id[j]=material}
      }
    }
  }
  return {level,id,paint};
}
