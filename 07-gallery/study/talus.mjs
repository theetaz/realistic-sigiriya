// Secondary fractured stone gathers immediately downslope of exposed blocks.
// The distribution works on actual hill triangles so each foot is embedded.
// One indexed batch keeps all chips in a single draw and carries no texture.
import {BufferGeometry, Float32BufferAttribute} from 'three';
import {noise,smooth,clamp} from './landform.mjs';

const {min,max,floor,ceil,abs,hypot,sin,cos,sqrt}=Math;
const dim=256;
function coverHeight(parts) {
  const top=new Float32Array(dim*dim);
  for(const g of parts){
    const p=g.attributes.position.array,id=g.index.array;
    for(let i=0;i<id.length;i+=3){
      const a=3*id[i],b=3*id[i+1],c=3*id[i+2];
      const x=p[a]/2+128,z=p[a+2]/2+128;
      const dx=p[b]/2+128-x,dz=p[b+2]/2+128-z;
      const ex=p[c]/2+128-x,ez=p[c+2]/2+128-z;
      const det=dx*ez-ex*dz;
      if(det>=-1e-6)continue;
      const endX=floor(x+max(0,dx,ex)),endZ=floor(z+max(0,dz,ez));
      for(let v=ceil(z+min(0,dz,ez));v<=endZ;v++)for(let u=ceil(x+min(0,dx,ex));u<=endX;u++){
        const s=((u-x)*ez-(v-z)*ex)/det,t=(dx*(v-z)-dz*(u-x))/det;
        if(s<0||t<0||s+t>1)continue;
        const h=p[a+1]+s*(p[b+1]-p[a+1])+t*(p[c+1]-p[a+1]);
        top[v*dim+u]=max(h,top[v*dim+u]);
      }
    }
  }
  return (x,z)=>top[(128+Math.round(z/2))*dim+128+Math.round(x/2)]||0;
}

export function talus(ground,cliff,outcrops) {
  const cover=coverHeight([cliff,outcrops]);
  let seed=381171;
  const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
  const pos=[],colors=[],indices=[];
  function append(x,y,z,k) {
    pos.push(x,y,z);
    colors.push(k,k,k);
  }
  function chip(x,y,z,r,dx,dz) {
    const n=random()>0.68?6:5,phase=random()*6.283;
    const start=pos.length/3,lean=0.25+random()*0.43;
    const k=0.47+random()*0.52,ht=r*(0.39+0.58*random());
    const slope=0.38*(random()-0.5);
    const heading=Math.atan2(dz,dx)+1.4+random()-0.5;
    const h=cos(heading),v=sin(heading);
    for(let j=0;j<n;j++){
      const a=phase+6.283*(j+0.36*random())/n;
      const wide=r*(0.74+0.44*random()),u=wide*cos(a),w=wide*lean*sin(a);
      const ox=u*h-w*v,oz=u*v+w*h;
      const wy=y+0.83*(ox*dx+oz*dz);
      append(x+ox,wy-ht*0.84,z+oz,0.52*k);
      const f=0.58+0.38*random();
      append(x+f*ox,y+(wy-y)*f+ht*(0.57+0.42*random())+u*slope,z+f*oz,k);
      const a0=start+j*2,b0=start+((j+1)%n)*2;
      indices.push(a0,a0+1,b0,b0,a0+1,b0+1);
    }
    for(let j=1;j<n-1;j++){
      const a=start+2*j;
      indices.push(start,a,a+2,start+1,a+3,a+1);
    }
  }
  const p=ground.attributes.position.array,id=ground.index.array;
  for(let i=0;i<id.length;i+=3) {
    const a=3*id[i],b=3*id[i+1],c=3*id[i+2];
    const x=(p[a]+p[b]+p[c])/3,y=(p[a+1]+p[b+1]+p[c+1])/3,z=(p[a+2]+p[b+2]+p[c+2])/3;
    if(y<3||y>86||cover(x,z)>y+1.6)continue;
    const bx=p[b]-p[a],by=p[b+1]-p[a+1],bz=p[b+2]-p[a+2];
    const cx=p[c]-p[a],cy=p[c+1]-p[a+1],cz=p[c+2]-p[a+2];
    const det=bx*cz-bz*cx;
    if(det>=-0.1)continue;
    const dx=(by*cz-cy*bz)/det,dz=(bx*cy-cx*by)/det;
    const steep=hypot(dx,dz);
    if(steep>1.3) continue;
    const high=max(cover(x-8,z),cover(x+8,z),cover(x,z-8),cover(x,z+8));
    const atFoot=smooth(2,14,high-y);
    const seam=noise(x/21,z/21)+0.76*noise(x/8+17,z/8)+0.34*noise(z/3,x/3);
    const bank=clamp(smooth(0.13,0.74,seam)+atFoot*0.77);
    const intensity=bank*(0.18+0.54*atFoot+0.68*smooth(0.2,0.72,steep))*smooth(3,20,y);
    const count=floor(random()+abs(det)*intensity*0.067);
    for(let j=0;j<count;j++){
      const u=sqrt(random()),s=u*random(),t=u-s;
      const X=p[a]+s*bx+t*cx,Y=p[a+1]+s*by+t*cy,Z=p[a+2]+s*bz+t*cz;
      if(cover(X,Z)>Y+0.6)continue;
      // Preserve the western stair corridor, gallery and the gatehouse.
      if(X< -40&&Z> -7&&Z<58) {
        const pathZ=X< -178?0:X< -100?(X+178)*0.51:40+(X+100)*0.2;
        if(abs(Z-pathZ)<10||(X> -70&&Z<56))continue;
      }
      const size=(0.22+1.92*random()**3.8)*(0.72+0.5*atFoot);
      chip(X,Y-0.05*size,Z,size,dx,dz);
    }
  }
  const g=new BufferGeometry();
  g.setAttribute('position',new Float32BufferAttribute(pos,3));
  g.setAttribute('color',new Float32BufferAttribute(colors,3));
  g.setIndex(indices);g.computeVertexNormals();
  return g;
}
