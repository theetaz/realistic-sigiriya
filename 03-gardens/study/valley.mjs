// A continuous landscape beyond the hill. All features are in metres, with
// the same world axes as the rock. The reservoirs and hills are illustrative.
import {
  BufferGeometry,Float32BufferAttribute,Group,Mesh,MeshStandardMaterial,Color,
  PlaneGeometry,DoubleSide,DataTexture,RedFormat,LinearFilter
} from 'three';
import {sequence,woodland} from './trees.mjs';
import {noise as n,clamp,smooth,bell,mix} from './landform.mjs';

const {sin,cos,hypot,max,min,abs,pow,exp}=Math;
const mound=(x,z,a,b)=>bell(x/a)*bell(z/b);
function inselberg(x,z,a,b,h) {
  const d=(x/a)**2+(z/b)**2;
  if(d>10)return 0;
  const cut=d+0.058*n(x/30,z/26)+0.029*n(x/9,z/14);
  return h*(0.43*exp(-1.3*d)+0.57*smooth(0.52,0.07,cut));
}
export function valleyHeight(x,z) {
  const r=hypot(x,z);
  if(r<248)return -0.035;
  const phase=smooth(248,410,r);
  const a=x+61*n(x/99,z/198)+18*n(x/53,z/43);
  const b=z+42*n(z/135,x/148)+17*n(x/37,z/64);
  const fold=11*n(x/420,z/576)+3.5*n(z/181,x/151);
  const upland=35*n(x/670,z/540)+43*n(x/342,z/427)+18*n(x/123,z/162);
  const range=0.46+0.36*n(x/840,z/816)+0.31*n(x/295,z/527);
  const water=27*mound(a-885,b+579,366,199)
    +27*mound(a-1330,b-235,563,295)+23*mound(a-256,b-854,483,202)
    +19*mound(a+623,b+708,337,230)+16*mound(a+1096,b-470,353,245);
  const peaks=inselberg(x-87,z+1067,239,214,178)
    +inselberg(x-1597,z+1214,341,190,224)+inselberg(x+1202,z-567,201,294,127)
    +inselberg(x-1123,z-748,117,185,69);
  const relief=pow(max(0,range),1.49)*smooth(1560,3850,r)*247;
  const h=7+fold+upland*smooth(938,2418,r)+relief+peaks-water
    +(1.7+r*0.0015+peaks*0.022)*n(x/41,z/33)+1.2*n(x/13,z/16);
  const garden=smooth(-739,-692,x)*smooth(-179,-201,x)*smooth(170,147,abs(z));
  return -0.035+phase*h*(1-garden);
}

function woodlandCover(x,z,h) {
  const edge=(x<-196&&x>-691)?smooth(148,185,abs(z)):1;
  const forest=0.44+0.6*n(x/160,z/124)+0.41*n(x/55,z/80)+0.23*n(x/26,z/27);
  const flank=1-smooth(285,613,hypot(x,z));
  return smooth(-2.2,3.8,h)*smooth(0.07,0.63,forest+0.45*flank)*edge;
}

function relief(compact,grain,sward,coverMap){
  const pos=[],col=[],uv=[],tri=[];
  const polar=compact?312:432;
  const ramp=[154,186,202,218,237,248];
  for(let r=254;r<6300;r+=r<560?6:r<1400?10:r<2800?25:68)ramp.push(r);
  const tone=new Color();
  for(const [j,r] of ramp.entries()){
    for(let i=0;i<polar;i++){
      const angle=Math.PI*2*i/polar;
      const x=r*sin(angle),z=r*cos(angle);
      const h=valleyHeight(x,z);
      const cover=woodlandCover(x,z,h),grove=cover*smooth(410,850,r);
      const grain=n(x/6,z/8),breaks=n(z/33,x/26);
      const dapple=0.59*grain+0.41*breaks;
      const crown=grove*(8+3.4*breaks+4*grain)*smooth(159,79,h);
      const green=smooth(-0.2,0.54,n(x/93,z/115)+0.43*breaks);
      const brightness=0.89+0.36*dapple+0.26*n(x/345,z/437);
      const ochre=smooth(0.04,-0.75,dapple+0.42*cover);
      const soil=0.83*ochre+0.37*(1-green);
      const mask=clamp(cover*0.96);
      let red=mix(103+33*soil,66+23*green,mask);
      let g=mix(103+13*soil+22*green,79+23*green,mask);
      let b=mix(51+17*soil,42+11*green,mask);
      const cliff=smooth(82,154,h)*(0.72+0.28*dapple);
      red=mix(red,146,cliff);g=mix(g,124,cliff);b=mix(b,99,cliff);
      const v=brightness*(1-0.24*cover-0.24*smooth(-1,-3,h));
      tone.setRGB(red*v/255,g*v/255,b*v/255,'srgb');
      col.push(tone.r,tone.g,tone.b);
      pos.push(x,h+crown,z);uv.push(x/61,z/61);
      if(j){
        const a=(j-1)*polar+i,c=(j-1)*polar+(i+1)%polar;
        tri.push(a,a+polar,c,c,a+polar,c+polar);
      }
    }
  }
  const geo=new BufferGeometry();
  geo.setAttribute('position',new Float32BufferAttribute(pos,3));
  geo.setAttribute('color',new Float32BufferAttribute(col,3));
  geo.setAttribute('uv',new Float32BufferAttribute(uv,2));
  geo.setIndex(tri);geo.computeVertexNormals();
  const mat=new MeshStandardMaterial({roughness:0.98,vertexColors:true});
  mat.onBeforeCompile=shader=>{
    shader.uniforms.landCover={value:grain};
    shader.uniforms.meadow={value:sward};
    shader.uniforms.understorey={value:coverMap.texture};
    shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 landPoint;')
      .replace('#include <begin_vertex>','#include <begin_vertex>\nlandPoint=uv;');
    shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>
        uniform sampler2D landCover,meadow,understorey;
        varying vec2 landPoint;`)
      .replace('#include <map_fragment>',`#include <map_fragment>
        vec2 p=landPoint;
        float a=texture2D(landCover,p*0.48).b-0.50;
        float b=texture2D(landCover,mat2(0.85,0.54,-0.54,0.85)*p*0.146).b-0.50;
        float h=texture2D(landCover,p*2.35).b-0.50;
        vec3 hue=texture2D(meadow,p*0.94+vec2(a,b)*.24).rgb;
        float meadowTone=clamp(.36+1.56*hue.g,.4,1.7);
        float canopyShade=texture2D(landCover,p*.059).b;
        float variation=clamp(.95+a*1.96+b*1.7+h*1.9,.26,1.72);
        float canopy=texture2D(understorey,p*(61./2560.)+.5).r;
        diffuseColor.rgb*=meadowTone*variation*(.85+.43*canopyShade)*canopy;`);
  };
  mat.customProgramCacheKey=()=> 'dry-valley-1';
  const land=new Mesh(geo,mat);
  land.name='Distant plain and ranges';
  land.receiveShadow=true;land.onBeforeRender=coverMap.refresh;
  return land;
}

function belt(dense,compact) {
  const trees=[],rand=sequence(dense?33118:33009);
  const step=dense?(compact?13.5:11.4):(compact?21:17.2);
  const rmax=dense?555:1220;
  for(let u=-rmax;u<rmax;u+=step)for(let v=-rmax;v<rmax;v+=step) {
    const x=u+rand()*step,z=v+rand()*step;
    const r=hypot(x,z);if(r>rmax||(!dense&&r<=555))continue;
    if(x<-195&&x>-688&&abs(z)<147)continue;
    if(hypot((x+5)/218,(z+6)/241)<0.93)continue;
    const y=valleyHeight(x,z);
    const density=woodlandCover(x,z,y);
    const edge=abs(z)>145&&abs(z)<178&&x< -220&&x> -660;
    if(rand()>density*1.36+(edge?.74:.035)||y< -1.4||y>93)continue;
    const h=(8.5+rand()*12+4.6*n(x/56,z/47))*(dense?1.08:1.28);
    const pigment=0.51+0.32*rand()+0.18*n(x/71,z/54);
    const hue=0.78+0.3*rand();
    trees.push({x,y:y-0.75,z,h,id:9+Math.floor(rand()*3),
      theta:rand()*6.28318,wide:1.12+rand()*0.37,
      colour:[hue*pigment,pigment*0.95,pigment*0.76]});
  }
  return trees;
}

// The outer forest extends beyond the two high-resolution shadow cameras.
// Project its crowns onto the plain once per sun position. A single filtered
// channel gives soft contact shadows even on the simplified distant trees.
function treeCover(records,sun,compact){
  const n=compact?768:1280,perMetre=n/2560;
  const bytes=new Uint8Array(n*n);
  const texture=new DataTexture(bytes,n,n,RedFormat);
  texture.magFilter=texture.minFilter=LinearFilter;
  texture.name='Light under the tree canopy';
  let azimuth=NaN;
  function refresh(){
    if(azimuth===sun.position.x)return;
    azimuth=sun.position.x;
    const dx=sun.target.position.x-sun.position.x;
    const dz=sun.target.position.z-sun.position.z;
    const r=1/hypot(dx,dz),u=r*dx,v=r*dz;
    const cast=1/(sun.position.y-sun.target.position.y);
    bytes.fill(255);
    for(const {x,z,h,wide} of records){
      const size=h*wide*perMetre*.68;
      const xx=x*perMetre+n/2,zz=z*perMetre+n/2;
      const cx=xx+dx*cast*h*perMetre*.57,cz=zz+dz*cast*h*perMetre*.57;
      const range=size*1.52;
      for(let j=max(0,Math.floor(cz-range));j<min(n,cz+range);j++){
        for(let i=max(0,Math.floor(cx-range));i<min(n,cx+range);i++){
          const a=i+.5-cx,b=j+.5-cz;
          const along=(a*u+b*v)*.68,across=(b*u-a*v);
          const shade=max(0,1-(along*along+across*across)/(size*size));
          const radial=((i-xx)**2+(j-zz)**2)/(size*size);
          const contact=max(0,1-1.42*radial);
          const k=j*n+i;
          const cover=.68*shade+.29*contact;
          bytes[k]=max(59,bytes[k]*(1-cover));
        }
      }
    }
    texture.needsUpdate=true;
    return texture;
  }
  refresh();
  return {texture,refresh};
}

export function valley(maps,foliage,compact,sun){
  const outside=new Group();
  outside.name='Beyond the hill';
  const near=belt(true,compact),far=belt(false,compact);
  const cover=treeCover(near.concat(far),sun,compact);
  outside.add(relief(compact,maps.detail,maps.grass,cover));
  const lakes=new Mesh(new PlaneGeometry(4000,4000),
    new MeshStandardMaterial({color:0x728a92,roughness:0.57,metalness:0.07,side:DoubleSide}));
  lakes.name='Reservoirs';
  lakes.position.y=-2.7;lakes.rotation.x=-Math.PI/2;
  outside.add(lakes);
  for(const [trees,lite] of [[near,compact],[far,true]]){
    const surround=woodland(trees,foliage,lite);
    for(const tree of surround.children)tree.castShadow=false;
    outside.add(surround);
  }
  return outside;
}
