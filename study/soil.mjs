import {
  DataTexture,RedFormat,LinearFilter,Vector2,MeshStandardMaterial,
  InstancedBufferGeometry,Float32BufferAttribute,InstancedBufferAttribute,DoubleSide,
  DynamicDrawUsage,Mesh
} from 'three';
import {sequence} from './trees.mjs';

const {floor,max,min,cos,sin,abs}=Math;
const key=(x,z)=>floor(x/9)*8192+floor(z/9);

// A small travelling contact map follows the camera. Projected shadows
// describe direct sunlight. This map captures the loss of ambient light
// beneath roots, saplings and ferns, including objects in the shade.
export function soilContact(trees,herbs,compact){
  const n=compact?288:432,metres=54,scale=n/metres;
  const data=new Uint8Array(n*n);
  const texture=new DataTexture(data,n,n,RedFormat);
  texture.magFilter=texture.minFilter=LinearFilter;texture.name='Root contact';
  const origin=new Vector2(),table=new Map();
  for(const collection of [trees,herbs]){
    for(const {x,y,z,h,wide} of collection){
      const k=key(x,z);
      if(!table.has(k))table.set(k,[]);
      const tall=collection===trees&&h>2.9;
      table.get(k).push(x,y,z,tall?h*.132*wide:.64*h*wide,tall?1:.66);
    }
  }
  let ox,oz;
  function paint(x,z,radius,shade){
    const l=max(0,floor(x-radius)),r=min(n,floor(x+radius)+1);
    const front=max(0,floor(z-radius)),back=min(n,floor(z+radius)+1);
    const sq=1/(radius*radius);
    for(let j=front;j<back;j++)for(let i=l;i<r;i++){
      const d=((i+.5-x)**2+(j+.5-z)**2)*sq;
      if(d>=1)continue;
      const weight=(1.-d)**2;
      const f=j*n+i;
      data[f]=min(255,data[f]+(255-data[f])*shade*weight);
    }
  }
  function update(eye){
    const cx=floor(eye.x/9+.5)*9,cz=floor(eye.z/9+.5)*9;
    if(ox===cx&&oz===cz)return;
    ox=cx;oz=cz;origin.set(cx-metres*.5,cz-metres*.5);
    data.fill(0);
    const start=key(cx,cz);
    for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++){
      const row=table.get(start+i*8192+j);
      if(!row)continue;
      for(let k=0;k<row.length;k+=5){
        const x=(row[k]-origin.x)*scale,z=(row[k+2]-origin.y)*scale;
        const r=max(1,row[k+3]*scale);
        paint(x,z,r,row[k+4]);
        if(row[k+4]===1)paint(x,z,r*2.39,.337);
      }
    }
    texture.needsUpdate=true;
  }
  function attach(mat,role){
    const before=mat.onBeforeCompile,prior=mat.customProgramCacheKey();
    mat.customProgramCacheKey=()=>prior+'-roots-'+role;
    mat.onBeforeCompile=function(shader,renderer){
      before.call(this,shader,renderer);
      shader.uniforms.contactField={value:texture};shader.uniforms.contactFrom={value:origin};
      shader.fragmentShader=shader.fragmentShader
        .replace('#include <common>','#include <common>\nuniform sampler2D contactField; uniform vec2 contactFrom;')
        .replace('#include <aomap_fragment>',`#include <aomap_fragment>
          vec3 pointOnGround=cameraPosition-vViewPosition*mat3(viewMatrix);
          vec2 offset=(pointOnGround.xz-contactFrom)/54.;
          float dropped=texture2D(contactField,offset).r*(1.-smoothstep(14.,21.,length(vViewPosition)));
          reflectedLight.indirectDiffuse*=1.-dropped*${role==='soil'?'.71':'.39'};
          reflectedLight.directDiffuse*=1.-dropped*${role==='soil'?'.31':'.16'};
          reflectedLight.indirectSpecular*=1.-dropped*.29;`);
    };
  }
  return {update,attach,at(x,z){
    const i=floor((x-origin.x)*scale),j=floor((z-origin.y)*scale);
    return i<0||i>=n||j<0||j>=n?0:data[j*n+i]/255;
  }};
}

// Curved fallen leaves rest on the actual terrain. These are stationary
// and can stay in the depth cache.
export function fallen(world,contacts,compact){
  const limit=compact?950:2480;
  const seed=new InstancedBufferAttribute(new Float32Array(limit*4),4).setUsage(DynamicDrawUsage);
  const size=new InstancedBufferAttribute(new Float32Array(limit*3),3).setUsage(DynamicDrawUsage);
  const g=new InstancedBufferGeometry(),pos=[],col=[],nor=[],tri=[];
  for(let i=0;i<5;i++){
    const t=i*.25,w=.219*sin(t*Math.PI)**.83;
    for(const s of [-1,0,1]){
      pos.push(t-.5,.028+.077*t*t+w*abs(s)*.26,w*s);
      col.push(.549+.21*t,.212+t*.111,.039);
      nor.push(-t*.16,.867,-s*.44);
      const a=i*3+s+1;
      if(s!==1&&i!==4)tri.push(a,a+1,a+3,a+1,a+4,a+3);
    }
  }
  for(const [name,values]of [['position',pos],['color',col],['normal',nor]])
    g.setAttribute(name,new Float32BufferAttribute(values,3));
  g.setIndex(tri);g.setAttribute('fallenRoot',seed);g.setAttribute('scaleTint',size);
  g.instanceCount=0;
  const mat=new MeshStandardMaterial({roughness:.837,vertexColors:true,side:DoubleSide});
  mat.onBeforeCompile=shader=>{
    shader.vertexShader=shader.vertexShader
      .replace('#include <common>','#include <common>\nattribute vec4 fallenRoot; attribute vec3 scaleTint;')
      .replace('#include <color_vertex>',`#include <color_vertex>
        vColor.rgb*=mix(vec3(.274,.402,.431),vec3(.874,1.31,1.12),scaleTint.z);`)
      .replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>
        float a=fallenRoot.w;
        mat2 spin=mat2(cos(a),sin(a),-sin(a),cos(a));objectNormal.xz=spin*objectNormal.xz;`)
      .replace('#include <begin_vertex>',`#include <begin_vertex>
        float proximity=1.-smoothstep(5.,10.,distance(fallenRoot.xyz,cameraPosition));
        transformed.xz=spin*(transformed.xz*vec2(1.,scaleTint.y));
        transformed=fallenRoot.xyz+transformed*proximity*scaleTint.x;`);
  };
  mat.customProgramCacheKey=()=> 'fallen-leaf';
  const mesh=new Mesh(g,mat);
  mesh.frustumCulled=false;mesh.name='Fallen leaves';mesh.receiveShadow=true;
  let lastX,lastZ,lastY;
  function update(eye){
    const x0=floor(eye.x/5),z0=floor(eye.z/5),y0=floor(eye.y/6);
    mesh.visible=eye.y<63&&g.instanceCount>0;
    if(eye.y>=63)return;
    if(x0===lastX&&z0===lastZ&&lastY===y0)return;
    lastX=x0;lastZ=z0;lastY=y0;
    let count=0;
    for(let i=x0-2;i<=x0+2;i++)for(let j=z0-2;j<=z0+2;j++){
      const rand=sequence(Math.imul(i,8161327)^Math.imul(j,27793)^1907);
      for(let l=0;l<(compact?38:98);l++){
        const x=(i+rand())*5,z=(j+rand())*5,a=rand()*6.283;
        const keep=rand(),length=.067+.143*rand(),width=.58+.69*rand(),tone=rand();
        const shelter=contacts.at(x,z);
        if(keep>.023+shelter*1.141)continue;
        const y=world.floorAt(x,z,212,0),site=world.result;
        if(!Number.isFinite(y)||site.water>y-.009)continue;
        if(!['Garden lawns','plain','Sandstone causeway','Causeway flagstones','Carved coping and steps'].includes(site.ground))continue;
        const y1=world.floorAt(x+length*.46*cos(a),z+length*.46*sin(a),212,0);
        const y2=world.floorAt(x-length*.46*cos(a),z-length*.46*sin(a),212,0);
        if(max(abs(y1-y),abs(y2-y))>.009)continue;
        seed.setXYZW(count,x,y+.002,z,a);size.setXYZ(count++,length,width,tone);
      }
    }
    mesh.visible=count>0;
    g.instanceCount=count;
    for(const attr of [seed,size]){attr.clearUpdateRanges();attr.addUpdateRange(0,count*attr.itemSize);attr.needsUpdate=true}
  }
  return {mesh,update};
}
