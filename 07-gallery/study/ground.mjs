// All distances in site metres. A broad phase over X/Z keeps the height of
// each triangle, so an arch, stair or balcony can be walked under and over.
import {poolY} from './garden.mjs';
import {reservoirLevel,summitBath} from './platforms.mjs';

export const body={radius:.251,eye:1.695,height:1.838,step:.348,drop:.685};
const {sqrt,abs,min,max,floor,hypot}=Math;
const stride=2**21,pad=body.radius+.01;
const tile=x=>floor(x/2.5);
const key=(u,v)=>u*10000+v;
const empty=[];

// Clip one face to a vertical interval before testing the player's circle.
// This accounts for a sloping soffit, angled nosing or the side of a cliff
// without approximating the full object as an axis-aligned box.
const polygon=new Float64Array(14);
function clipped(ax,ay,az,bx,by,bz,cx,cy,cz,lo,hi){
  let n=0;
  for(let i=0;i<3;i++){
    if(ay>=lo&&ay<=hi){polygon[n++]=ax;polygon[n++]=az}
    if(ay!==by){
      const a=ay<by?lo:hi,b=ay<by?hi:lo;
      if((ay<a&&by>a)||(ay>a&&by<a)){
        const t=(a-ay)/(by-ay);polygon[n++]=ax+(bx-ax)*t;polygon[n++]=az+(bz-az)*t;
      }
      if((ay<b&&by>b)||(ay>b&&by<b)){
        const t=(b-ay)/(by-ay);polygon[n++]=ax+(bx-ax)*t;polygon[n++]=az+(bz-az)*t;
      }
    }
    const x=ax,y=ay,z=az;
    ax=bx;ay=by;az=bz;bx=cx;by=cy;bz=cz;cx=x;cy=y;cz=z;
  }
  return n;
}

export function groundIndex(study,court,plain,woods=[],contents=[]){
  const grid=new Map(),trees=new Map(),sources=[];
  function insert(table,x0,z0,x1,z1,value){
    for(let i=tile(x0-pad);i<=tile(x1+pad);i++)for(let j=tile(z0-pad);j<=tile(z1+pad);j++){
      const k=key(i,j),bucket=table.get(k);
      if(bucket)bucket.push(value);else table.set(k,[value]);
    }
  }
  const plants=new Set();
  for(const root of woods){
    root.traverse(obj=>{
      if(!obj.isInstancedMesh||plants.has(obj))return;
      plants.add(obj);
      const m=obj.instanceMatrix.array;
      for(let i=0;i<obj.count*16;i+=16){
        const h=m[i+5];
        if(h<3)continue;
        const x=m[i+12],y=m[i+13],z=m[i+14];
        const radius=min(.48,hypot(m[i],m[i+2])*.021);
        insert(trees,x-radius,z-radius,x+radius,z+radius,{x,y,z,h,radius});
      }
    });
  }
  function include(obj,water=false){
    const g=obj.geometry,p=g.attributes.position.array,idx=g.index?.array;
    const count=(idx?.length??p.length/3)/3;
    const id=sources.length*stride,box=new Float32Array(count*6);
    sources.push({name:obj.name,p,idx,box,water,kind:obj.userData.surface??obj.userData.layer});
    for(let f=0;f<count;f++){
      const a=idx?3*idx[3*f]:9*f,b=idx?3*idx[3*f+1]:a+3,c=idx?3*idx[3*f+2]:a+6;
      const x0=min(p[a],p[b],p[c]),x1=max(p[a],p[b],p[c]);
      const y0=min(p[a+1],p[b+1],p[c+1]),y1=max(p[a+1],p[b+1],p[c+1]);
      const z0=min(p[a+2],p[b+2],p[c+2]),z1=max(p[a+2],p[b+2],p[c+2]);
      if(water&&(y1-y0>.0002||min(abs(y1-poolY),abs(y1-summitBath.level))>.0005))continue;
      const k=6*f;
      box[k]=x0;box[k+1]=x1;box[k+2]=z0;box[k+3]=z1;box[k+4]=y0;box[k+5]=y1;
      insert(grid,x0,z0,x1,z1,id+f);
    }
  }
  for(const [i,obj] of study.children.entries())include(obj,i===7);
  for(const obj of court.children){
    if(obj.isMesh&&obj.userData.surface&&obj.userData.surface!=='pads')include(obj,obj.userData.surface==='water');
  }
  for(const root of woods)for(const obj of root.children){
    if(obj.isMesh&&obj.userData.surface==='carved'&&obj.userData.layer==='base')include(obj);
  }
  for(const obj of contents)include(obj);
  // Release the expandable lists after construction. The scene meshes own
  // the actual coordinates and no duplicate render geometry is necessary.
  for(const [k,list] of grid)grid.set(k,Uint32Array.from(list));
  const result={y:0,soleX:0,soleZ:0,water:0,ground:'',hit:'',nx:0,nz:0,depth:0};
  const find=(x,z)=>key(tile(x),tile(z));

  function floorAt(x,z,limit,r=.074){
    const dist=hypot(x,z);
    let y=dist>=154&&dist<plain.extent?plain.groundAt(x,z):-Infinity;
    if(y>limit)y=-Infinity;
    let surface='plain',level=reservoirLevel,soleX=x,soleZ=z;
    const list=grid.get(find(x,z))||empty;
    for(let j=0;j<list.length;j++){
      const token=list[j],s=sources[token>>>21],f=token%stride,m=f*6;
      const box=s.box;
      if((box[m+5]<y&&!s.water)||box[m+4]>limit+.6||
        box[m]>x+r||box[m+1]<x-r||box[m+2]>z+r||box[m+3]<z-r)continue;
      const {p,idx}=s;
      const a=idx?3*idx[f*3]:9*f,b=idx?3*idx[f*3+1]:a+3,c=idx?3*idx[f*3+2]:a+6;
      const ux=p[b]-p[a],uz=p[b+2]-p[a+2],vx=p[c]-p[a],vz=p[c+2]-p[a+2];
      const det=uz*vx-ux*vz;
      if(det<1e-10)continue;
      const ay=p[a+1],uy=p[b+1]-ay,vy=p[c+1]-ay;
      const dx=uy*vz-vy*uz,dz=vy*ux-uy*vx;
      if(dx*dx+dz*dz>det*det*1.52)continue;
      // A small sole spans the gaps between planks and paving stones.
      const count=s.water||r===0?1:5;
      for(let i=0;i<count;i++){
        const sx=x+(i===1?r:i===2?-r:0),sz=z+(i===3?r:i===4?-r:0);
        if(sx<box[m]||sx>box[m+1]||sz<box[m+2]||sz>box[m+3])continue;
        const px=sx-p[a],pz=sz-p[a+2];
        const u=(pz*vx-px*vz)/det,v=(px*uz-pz*ux)/det;
        if(u< -1e-8||v< -1e-8||u+v>1.00000001)continue;
        const h=ay+uy*u+vy*v;
        if(s.water){if(h<=limit+.6)level=max(level,h);continue}
        if(h<=limit+.00001&&h>y){y=h;surface=s.name;soleX=sx;soleZ=sz}
        if(uy===0&&vy===0)break;
      }
    }
    result.ground=surface;result.water=level;result.y=y;
    result.soleX=soleX;result.soleZ=soleZ;
    return y;
  }
  function contact(x,z,feet,clearance=body.height){
    const low=feet+body.step+.001,high=feet+clearance,r=body.radius;
    const cell=find(x,z),list=grid.get(cell)||empty;
    let depth=0,nx=0,nz=0,hit='';
    for(const t of trees.get(cell)||empty){
      if(t.y>high||t.y+t.h<low)continue;
      const d=hypot(x-t.x,z-t.z);
      if(t.radius+r-d>depth){
        depth=t.radius+r-d;nx=(x-t.x)/(d||1);nz=(z-t.z)/(d||1);hit='Trunk';
      }
    }
    for(let j=0;j<list.length;j++){
      const token=list[j],s=sources[token>>>21],f=token%stride,m=f*6;
      const box=s.box;
      if(s.water||box[m+4]>high||box[m+5]<low||box[m]>x+r||box[m+1]<x-r||
        box[m+2]>z+r||box[m+3]<z-r)continue;
      const {p,idx}=s;
      const a=idx?3*idx[f*3]:9*f,b=idx?3*idx[f*3+1]:a+3,c=idx?3*idx[f*3+2]:a+6;
      // A narrower shin clears the next riser while the torso still
      // collides with the rails, lintels, tree trunks and other tall faces.
      const radius=min(r,.081+(box[m+5]-low)*.68);
      const n=clipped(p[a]-x,p[a+1],p[a+2]-z,p[b]-x,p[b+1],p[b+2]-z,
        p[c]-x,p[c+1],p[c+2]-z,low,high);
      if(!n)continue;
      let d2=Infinity,bestX=0,bestZ=0,neg=false,pos=false;
      for(let i=0,k=n-2;i<n;k=i,i+=2){
        const u=polygon[k],v=polygon[k+1],dx=polygon[i]-u,dz=polygon[i+1]-v;
        const side=u*dz-v*dx;
        if(side< -1e-10)neg=true;if(side>1e-10)pos=true;
        const den=dx*dx+dz*dz;
        const t=den>0?max(0,min(1,-(u*dx+v*dz)/den)):0;
        const qx=u+t*dx,qz=v+t*dz,l2=qx*qx+qz*qz;
        if(l2<d2){d2=l2;bestX=-qx;bestZ=-qz}
      }
      if(pos!==neg&&n>=6)d2=0;
      const d=sqrt(d2);
      if(radius-d>depth){
        depth=radius-d;nx=bestX/(d||1);nz=bestZ/(d||1);hit=s.name;
      }
    }
    result.hit=hit;result.nx=nx;result.nz=nz;result.depth=depth;
    return depth>1e-6;
  }
  return {floorAt,contact,result};
}
