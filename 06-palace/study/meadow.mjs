import {
  CanvasTexture,Mesh,MeshStandardMaterial,DoubleSide,DynamicDrawUsage,
  InstancedBufferGeometry,Float32BufferAttribute,InstancedBufferAttribute
} from 'three';
import {sequence} from './trees.mjs';
import {noise} from './landform.mjs';

const {floor,sin,cos,max,min,abs}=Math;


// Ragged clumps fill the gaps below the individual bent blades. The leaf
// profiles have a taper and curl. Keep the roots clear of the atlas edge.
function fineSward(){
  const image=document.createElement('canvas');
  image.width=1024;image.height=512;
  const ctx=image.getContext('2d'),rand=sequence(286618);
  ctx.fillStyle='#fff';ctx.fillRect(0,0,9,9);
  for(let n=0;n<4;n++){
    ctx.save();ctx.translate(n%2*512,(n>>1)*256);
    for(let i=0;i<228;i++){
      const group=i%31;
      const foot=83+group*11.42+(rand()-.5)*27;
      const family=.79+.11*sin(n*34+group*.43);
      const h=(33+rand()**1.28*201)*family*(1-abs(foot-256)/391);
      const rake=(rand()+rand()-1)*.84+(foot-256)*.0019;
      const lean=h*rake;
      const y=243-rand()*12,width=1.4+rand()*3.92;
      const tone=Math.round(131+rand()*124);
      const ramp=ctx.createLinearGradient(0,y-h,0,y);
      const g=rand()>.864||n===2?.79:1;
      ramp.addColorStop(0,'rgb('+tone+','+tone*g+','+tone*.903+')');
      ramp.addColorStop(.58,'rgb('+tone*.846+','+tone*g*.79+','+tone*.71+')');
      ramp.addColorStop(1,'#575543');ctx.fillStyle=ramp;
      ctx.beginPath();ctx.moveTo(foot-width,y+9);
      ctx.quadraticCurveTo(foot+lean*.24-width,y-.71*h,foot+lean,y-h);
      ctx.quadraticCurveTo(foot+lean*.24+width*.52,y-.68*h,foot+width,y+9);
      ctx.closePath();ctx.fill();
    }
    ctx.restore();
  }
  const tex=new CanvasTexture(image);
  tex.name='Grasses and seed heads';tex.flipY=false;tex.anisotropy=2;
  return tex;
}

// A small repeating geometry supplies a fan of real, tapered blades. Each
// root, size, bearing and tint is stable as its tile leaves and re-enters.
function clump(compact){
  const blades=new InstancedBufferGeometry(),rand=sequence(9756);
  const pos=[],col=[],nor=[],tri=[],uv=[];
  const point=(x,y,z,dir,k)=>{
    pos.push(x,y,z);
    col.push(k*.131,k*.204,k*.034);
    nor.push(.45*cos(dir),.89,.45*sin(dir));uv.push(.004,.007);
  };
  for(let i=0;i<(compact?3:6);i++){
    const a=2.399963*i+rand()*.45,x=cos(a),z=sin(a);
    const scale=.53+.56*rand(),width=.034+.037*rand();
    const spread=.24+.76*rand(),lean=spread*.37;
    const k=.74+rand()*.62;
    const b=pos.length/3,px=x*rand()*.43,pz=z*rand()*.43;
    for(const dir of [-1,1])point(px-dir*z*width,-.06,pz+dir*x*width,a,.23*k);
    for(const dir of [-1,1])point(px+x*lean-dir*z*width*.63,scale*.65,pz+z*lean+dir*x*width*.63,a,.93*k);
    point(px+x*spread,scale*(1.-spread*.23),pz+z*spread,a,1.42*k);
    tri.push(b,b+2,b+1,b+1,b+2,b+3,b+2,b+4,b+3);
  }
  for(let k=0;k<(compact?3:4);k++){
    const a=2.399963*k+.01,x=cos(a),z=sin(a),b=pos.length/3,lean=rand()*.46-.23;
    const spread=1.32+rand()*.54,scale=.938+rand()*.44;
    for(const dir of [-1,1])for(const up of [0,1]){
      const r=dir*spread+lean*up;
      pos.push(r*x+z*.178,-.068+up*scale,r*z-x*.178);
      col.push(.192*(1.+up*.43),.29*(1.+up*.42),.074*(1.+up*.39));
      nor.push(z*.329,.943,-x*.329);
      uv.push((k%2+(dir===1?.99:.01))*.5,((k>>1)+(up?.01:.99))*.5);
    }
    tri.push(b,b+1,b+2,b+1,b+3,b+2);
  }
  blades.setAttribute('uv',new Float32BufferAttribute(uv,2));
  for(const [tag,data]of [['position',pos],['color',col],['normal',nor]])
    blades.setAttribute(tag,new Float32BufferAttribute(data,3));
  blades.setIndex(tri);
  return blades;
}

export function meadow(world,clock,compact){
  const capacity=compact?7500:16700,span=5,rows=compact?4:5;
  const roots=new InstancedBufferAttribute(new Float32Array(4*capacity),4).setUsage(DynamicDrawUsage);
  const looks=new InstancedBufferAttribute(new Float32Array(3*capacity),3).setUsage(DynamicDrawUsage);
  const blades=clump(compact);
  blades.setAttribute('rootAngle',roots);
  blades.setAttribute('pigment',looks);
  blades.instanceCount=0;
  const mat=new MeshStandardMaterial({map:fineSward(),alphaTest:.427,roughness:.827,vertexColors:true,side:DoubleSide});
  const reach=compact?15:20;
  mat.onBeforeCompile=shader=>{
    shader.uniforms.breeze=clock;
    shader.vertexShader=shader.vertexShader
      .replace('#include <common>',`#include <common>
        uniform float breeze;
        attribute vec4 rootAngle;
        attribute vec3 pigment;`)
      .replace('#include <color_vertex>',`#include <color_vertex>
        vColor.rgb*=mix(vec3(.594,.81,.47),vec3(1.34,1.,1.02),pigment.y)*pigment.z;`)
      .replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>
        float a=rootAngle.w;
        mat2 spin=mat2(cos(a),sin(a),-sin(a),cos(a));
        objectNormal.xz=spin*objectNormal.xz;`)
      .replace('#include <begin_vertex>',`#include <begin_vertex>
        float range=length(rootAngle.xyz-cameraPosition);
        float visible=1.-smoothstep(5.,${reach}.,range);
        float windFront=dot(rootAngle.xz,vec2(.332,-.174))-1.63*breeze;
        float gust=sin(windFront)+.42*sin(2.46*windFront+1.3*breeze);
        transformed.xz=spin*position.xz;
        transformed.xz+=position.y*position.y*vec2(.242,-.086)*gust;
        transformed.y*=visible;
        transformed=transformed*pigment.x+rootAngle.xyz;
        if(visible<.003)transformed=rootAngle.xyz-vec3(0.,.062,0.);`);
    shader.fragmentShader=shader.fragmentShader
      .replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal*=faceDirection;');
  };
  mat.customProgramCacheKey=()=> 'fine-grass-'+reach;
  const mesh=new Mesh(blades,mat);
  mesh.name='Valley grasses';mesh.frustumCulled=false;mesh.receiveShadow=true;
  mesh.layers.enable(3);
  let u=null,v=null,cache=new Map();
  function tile(i,j){
    const rand=sequence(Math.imul(i,1697381)^Math.imul(j,719227)^1379);
    const items=[];
    for(let n=0;n<(compact?98:142);n++){
      const x=(i+rand())*span,z=(j+rand())*span;
      const a=rand()*6.283,h=rand(),k=rand(),f=rand();
      const broad=.55+.65*noise(x*.31,z*.31)+.21*noise(x*1.17,z*1.17);
      if(f>broad+.34)continue;
      const y=world.floorAt(x,z,212,0),site=world.result;
      if(!Number.isFinite(y)||site.water>y-.016)continue;
      const lawn=site.ground==='Garden lawns';
      if(!lawn&&site.ground!=='plain'&&(site.ground!=='02 · Hill'||y>53))continue;
      const height=(lawn?.21:.316)*(.57+.65*h)*min(1.38,max(.48,.41+broad));
      items.push(x,y-.009,z,a,height,k,.73+f*.42);
    }
    return items;
  }
  function update(eye){
    const a=floor(eye.x/span),b=floor(eye.z/span);
    if(eye.y>220){mesh.visible=false;return false}
    if(a!==u||b!==v){
      let count=0;
      const next=new Map();
      for(let i=a-rows;i<=a+rows;i++)for(let j=b-rows;j<=b+rows;j++){
        const key=i*8192+j;
        const data=cache.get(key)??tile(i,j);
        next.set(key,data);
        for(let l=0;l<data.length&&count<capacity;l+=7){
          roots.setXYZW(count,data[l],data[l+1],data[l+2],data[l+3]);
          looks.setXYZ(count++,data[l+4],data[l+5],data[l+6]);
        }
      }
      cache=next;u=a;v=b;
      blades.instanceCount=count;
      for(const attr of [roots,looks]){
        attr.clearUpdateRanges();
        if(count){attr.addUpdateRange(0,count*attr.itemSize);attr.needsUpdate=true}
      }
    }
    mesh.visible=blades.instanceCount>0;
    return mesh.visible;
  }
  return {mesh,update};
}
