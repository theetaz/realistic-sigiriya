import {Float32BufferAttribute} from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {outcrop,noise,smooth,bell,hill} from './landform.mjs';
import {hall} from './architecture.mjs';

// The eastern end of the western garden loses its bilateral symmetry.
// Distances here describe an interpretation of Cooray, figs 2.15 and 5.45.
export const octagon={x:-251,z:-59,apothem:14.45};
export const southBath={x:-250,z:56,w:26,d:18.5};
const {sin,cos,max,sqrt,abs,PI}=Math;

// position, radii, heading, centre height, fracture pattern, angular samples
const slabs=[
  [-225.1,-58.72,12.7,21.4,15.2,.18,9.3,211,76],
  [-231.5,-72.6,8.7,9.4,10.6,.47,3.8,372,45],
  [-224.2,-44.3,11.3,12.1,7.23,-.14,2.7,194,44],
  [-233.5,-47.6,4.35,5.1,6.43,.28,2.2,514,34],
  [-236.42,-75.16,4.77,3.1,4.22,.19,.63,319,25],
  [-233.6,51.57,5.46,6.9,7.36,.63,2.16,289,33],
  [-231.8,62.4,7,9.67,7.9,.26,3.28,247,43],
  [-242.8,70.6,6.27,5.6,4.9,.66,1.63,338,35],
  [-235.35,71.62,3.73,3.44,4.86,.13,1.32,330,24],
  [-219.62,65.61,8.19,7.29,6.29,-.53,2.1,773,32],
  [-291.84,82.33,10.5,9.72,6.65,-.19,2.28,883,30],
  [-302.9,79.8,6.52,4.72,5.16,.11,1.31,219,23],
  [-306.8,-59.61,10.78,15.64,7.41,.84,4.27,217,41],
  [-312.44,-46.71,5.82,5.47,6.49,-.41,1.4,319,30],
  [-312.6,-53.67,3.88,4.35,6.99,.23,.69,81,22],
];
const arch=[
  [-170.9,-4.99,7.93,11.54,10.81,-.14,14.01,229,64],
  [-170.36,11.68,8.18,13.07,9.43,.17,14.34,687,64],
  [-182.4,-12.1,8.38,7.18,7.43,.58,5.88,301,35],
  [-192.5,10.9,8.83,6.58,7.88,.17,3.74,524,41],
  [-195.97,16,5.73,7.3,5.94,.76,2.39,163,36],
  [-185.75,16.33,8.62,10.11,8.35,.27,5.29,424,43],
  [-180.49,8.47,5.1,5.59,4.56,-.56,6.49,76,34],
  [-194.38,-9.6,5.58,5.46,6.98,-.19,3.37,296,34],
  [-199.17,-14.5,3.69,3.23,4.87,.38,1.29,64,26],
  [-197.53,7.4,3.1,2.12,3.46,.21,1.22,255,25],
  [-201.61,9.6,2.34,2.21,3.14,-.17,.71,153,23]
];

export function inStone(x,z,extra=0){
  if(x < -327 || x > -154 || abs(z)>100)return false;
  const nearby=([a,b,w,,d,rot])=>{
    const dx=x-a,dz=z-b;
    const u=dx*cos(rot)+dz*sin(rot),v=dz*cos(rot)-dx*sin(rot);
    return (u/(w*1.3+extra))**2+(v/(d*1.3+extra))**2<1;
  };
  return slabs.some(nearby)||arch.some(nearby);
}

// Use the same fractured solids as the hill. Cut two opposing faces back
// along the stair, leaving the tilted upper ledges leaning into each other.
// Broad pigment bands and wet staining are baked into the vertex colours.
export function gardenRock(){
  const blocks=[];
  function make(desc,cut=0){
    const [cx,cz,rx,ry,rz,rot,y0,seed,nSides]=desc;
    const g=outcrop(cx,cz,rx,ry,rz,rot,seed,y0,nSides);
    const p=g.attributes.position,c=g.attributes.color;
    for(let i=0;i<p.count;++i){
      let x=p.getX(i),y=p.getY(i),z=p.getZ(i);
      if(cut){
        const route=max(0,(x+178)/2.4);
        const h=8.2+(x+178)*.525;
        const above=y-h;
        const close=smooth(2.6,6.25,above+.52*sin(.65*x)+.52*noise(x,y/3));
        const shape=2.89+.44*noise(x/4,y/7)+.09*noise(x,y);
        const gap=shape-close*(cut===1?4.7:4.08);
        const a=cut*(z-route);
        z=route+cut*(.5*(gap+a+sqrt((gap-a)**2+.81)));
      }
      if(desc===slabs[0]){
        // The large slab falls over the east end of the pool. Recess
        // the toe to take the roof of the waterside shelter.
        const lean=smooth(2.,11.,y)*smooth(27.,15.,y);
        x+=smooth(-224,-233,x)*(1.78-2.37*lean+.36*noise(z/6,y/5));
      }
      p.setXYZ(i,x,y,z);
    }
    g.computeVertexNormals();
    const normals=g.attributes.normal;
    for(let i=0;i<p.count;++i){
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
      const h=y-hill(x,z),up=normals.getY(i);
      const wash=noise((x*.41+z)/2.63,y/12)+.73*noise(x*.51+z*.91,y*.18);
      const chip=noise(z/1.53,x/1.44+.36*y);
      const band=bell((y+.34*z+.11*x+44+chip*.52)*.69);
      const moss=smooth(.03,.58,.42*wash+.66*up+chip*.21);
      const k=c.getX(i)*(.31+.58*smooth(-.62,2.42,h+.53*chip))
        *(.894+.21*wash+.14*chip-.31*band)*(.71+.31*smooth(-.6,.04,up));
      c.setXYZ(i,k*(1.-.52*moss),k*(.942-.421*moss),k*(.887-.62*moss));
    }
    // Keep the polar seam behind the main face, with duplicate UVs only
    // where the sheet wraps. The normals remain continuous across it.
    const {columns:n,rows:m}=g.userData.grid;
    const ids=[],idx=[],uv=[],w=2*PI*sqrt((rx*rx+rz*rz)/2)/6.7;
    for(let j=0;j<=m+1;++j)for(let i=0;i<=n;++i){
      const from=j===0?n*m+1:j===m+1?n*m:(j-1)*n+i%n;
      const a=ids.length,b=a+n+1;
      ids.push(from);
      uv.push(w*i/n,(1-j/(m+1))*ry/2.95);
      if(i===n||j===m+1)continue;
      if(j>0)idx.push(a,b,a+1);
      if(j<m)idx.push(a+1,b,b+1);
    }
    for(const [name,v] of Object.entries(g.attributes)){
      const data=new Float32Array(ids.length*3);
      ids.forEach((source,j)=>data.set(v.array.subarray(source*3,source*3+3),j*3));
      g.setAttribute(name,new Float32BufferAttribute(data,3));
    }
    g.setIndex(idx);g.setAttribute('uv',new Float32BufferAttribute(uv,2));
    blocks.push(g);
  }
  slabs.forEach(d=>make(d));
  arch.forEach((d,i)=>make(d,i===0?-1:i===1?1:0));
  return mergeGeometries(blocks);
}

export function easternBaths({walls,roofs,path,curbs,foundations,basins,waterY,frame,pool,wall}){
  const {x,z,apothem:r}=octagon;
  const point=(i,d,y)=>[x+d*cos((i-.5)*PI/4)/cos(PI/8),y,z+d*sin((i-.5)*PI/4)/cos(PI/8)];
  for(let i=0;i<8;i++){
    const a=point(i,r+.12,waterY),b=point(i+1,r+.12,waterY);
    basins.face(a,[x,waterY,z],b,null);
    // Each course runs to a mitre. The three lower courses are wet steps.
    const course=(batch,inner,outer,base,top,k,parts=1)=>{
      const section=(t,d,y)=>{
        const u=point(i,d,y),v=point(i+1,d,y);
        return u.map((val,j)=>val+(v[j]-val)*t);
      };
      const slice=(a,b,y)=>[section(a,inner,y),section(a,outer,y),section(b,outer,y),section(b,inner,y)];
      for(let j=0;j<parts;j++){
        const f=j/parts+.00059,g=(j+1)/parts-.00059;
        const tone=k*(.961+.06*sin(j*77.42+i*31.814));
        batch.prism(slice(f,g,base),slice(f,g,top),tone);
      }
    };
    course(foundations,r+1.29,r+3.46,-.38,1.19,.67);
    for(let j=-4;j<4;j++)course(curbs,r-.24+j*.42,r+.23+j*.42,-.67,.566+j*(j<0?.153:.21),.92,9);
    course(path,r+1.39,r+3.47,1.17,1.34,.997,11);
    course(foundations,r+3.48,r+4.37,-.35,1.42,.84);
    if(i!==3&&i!==2&&i!==4)course(foundations,r+3.48,r+4.37,1.41,2.12,.93);
    const h=(i===3||i===2||i===4)?1.42:2.12;
    course(curbs,r+3.39,r+4.44,h-.06,h+.158,1.,9);
    if(i!==0){
      const [px,,pz]=point(i,r+3.94,0);
      curbs.turn(px,pz,[[.45,h],[.45,h+.22],[.36,h+.29],[.332,h+.49],[.15,h+.633]],.89,8);
    }
  }
  // An open timber shelter on the rectangular stone podium. The canopy
  // is a hypothesis and belongs to the switchable buildings layer.
  frame(x+11.87,z,9.49,12.48,1.509);
  hall(walls,roofs,x+12.07,z,6.37,9.18,1.509,3.96,1,true);
  // A return along the boulder joins the podium to the dry perimeter.
  frame(x+10.67,z+9.36,3.38,7.44,1.467);
  for(let i=0;i<4;i++)curbs.box(x+10.47,z+5.372+i*.349,1.947,.372,1.369,2.053-.136*i,.917);
  for(let j=0;j<14;j++){
    const top=2.19-j*.181;
    curbs.box(x+8.41-j*.396,z,.436,4.34,-.94,top,1);
    for(const dir of [-1,1])foundations.box(x+8.41-j*.396,z+dir*2.39,.45,.48,-.95,top+.342,.77);
  }
  // The paths break through the wall between the raised planting beds.
  for(const side of [-1,1])frame(-261.13,side*23.93,3.94,43.6,1.241);
  for(const s of [-1,1]){
    for(let i=0;i<5;i++){
      const tx=-261.13+1.917*s;
      curbs.box(tx,z+16+i*.9,.292,.842,1.15,1.46,.93);
    }
  }
  pool(southBath.x,southBath.z,southBath.w,southBath.d);
  for(let i=0;i<9;i++)curbs.box(-262.87+.34*i,56,.41,4.47,-.766,.884-i*.14,.91);
  wall(-270.2,56.2,1.17,29.24,2.26);
  wall(-256.1,71.2,29.33,1.45,2.24);
}
