// A continuous landscape beyond the hill. All features are in metres, with
// the same world axes as the rock. The reservoirs and hills are illustrative.
import {
  BufferGeometry,Float32BufferAttribute,Group,Mesh,MeshStandardMaterial,Color,
  DoubleSide,DataTexture,RedFormat,LinearFilter,LinearMipmapLinearFilter,RepeatWrapping
} from 'three';
import {reservoirLevel} from './platforms.mjs';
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
  const basin=smooth(450,1440,x);
  const upland=35*n(x/670,z/540)+43*n(x/342,z/427)+18*n(x/123,z/162);
  const range=0.46+0.36*n(x/840,z/816)+0.31*n(x/295,z/527);
  const water=27*mound(a-885,b+579,366,199)
    +27*mound(a-1330,b-235,563,295)+23*mound(a-256,b-854,483,202)
    +20*mound(a-2150,b-831,727,253)+18*mound(a-2436,b+114,405,229)
    +19*mound(a+623,b+708,337,230)+16*mound(a+1096,b-470,353,245);
  const peaks=inselberg(x-87,z+1067,239,214,178)
    +inselberg(x-1935,z+474,233,193,101)
    +inselberg(x-2291,z+1036,252,174,47)+inselberg(x-2622,z-338,242,358,37)+inselberg(x+1202,z-567,201,294,127)
    +inselberg(x-1123,z-748,117,185,69);
  const relief=pow(max(0,range),1.49)*smooth(1560,3850,r)*214*(1.-.91*basin);
  const h=7+fold+upland*smooth(938,2418,r)*(1.-.83*basin)+relief+peaks-water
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

// Cut once at the waterline, in the same local coordinates for both meshes.
// A full sheet of water passing through the landscape loses the depth test
// unpredictably at 1–4 km. Each triangle here owns just its side of the
// shoreline. Neighbours share the exact same crossing, even across sectors.
// The original grid stays at the start of pos for foot and lake-bed queries.
export function divideBasins(pos,col,uv,cover,tri){
  const dry=[],wet=[],rim=[],water=[],depth=[],edge=new Map(),flat=new Map();
  const cells=new Uint32Array(tri.length/6+1),n=pos.length/3;
  const height=a=>pos[3*a+1];
  function crossing(a,b){
    if(height(a)===0)return a;
    if(height(b)===0)return b;
    const key=Math.min(a,b)*n+Math.max(a,b);
    if(edge.has(key))return edge.get(key);
    const t=height(a)/(height(a)-height(b)),i=pos.length/3;
    const x=mix(pos[3*a],pos[3*b],t),z=mix(pos[3*a+2],pos[3*b+2],t);
    pos.push(x,0,z);uv.push(x/61,z/61);
    for(let k=0;k<3;k++)col.push(mix(col[3*a+k],col[3*b+k],t));
    cover.push(mix(cover[a],cover[b],t));
    edge.set(key,i);return i;
  }
  function surface(i){
    if(flat.has(i))return flat.get(i);
    const j=water.length/3;
    water.push(pos[3*i],0,pos[3*i+2]);
    depth.push(-height(i));
    flat.set(i,j);return j;
  }
  function face(submerged,a,b,c){
    if(a===b||a===c||b===c)return;
    if(submerged)wet.push(surface(a),surface(b),surface(c));
    else dry.push(a,b,c);
  }
  for(let i=0;i<tri.length;i+=3){
    if(i%6===0)cells[i/6]=dry.length;
    let a=tri[i],b=tri[i+1],c=tri[i+2];
    const A=height(a)<0,B=height(b)<0,C=height(c)<0;
    if(A===B&&B===C){face(A,a,b,c);continue}
    // Rotate, preserving winding, so that a is the solitary vertex.
    if(A===B)[a,b,c]=[c,a,b];
    else if(A===C)[a,b,c]=[b,c,a];
    const left=crossing(a,b),right=crossing(a,c),below=height(a)<0;
    face(below,a,left,right);
    face(!below,left,b,c);
    face(!below,left,c,right);
    if(left!==right)rim.push(pos[3*left],pos[3*left+2],pos[3*right],pos[3*right+2]);
  }
  cells[cells.length-1]=dry.length;
  const geometry=new BufferGeometry();
  geometry.setAttribute('position',new Float32BufferAttribute(water,3));
  geometry.setAttribute('bedDepth',new Float32BufferAttribute(depth,1));
  geometry.setIndex(wet);geometry.computeVertexNormals();
  return {geometry,cells,dry,rim:new Float32Array(rim)};
}

function relief(compact,grain,sward,coverMap){
  const pos=[],col=[],uv=[],tri=[],trees=[];
  const polar=compact?312:432;
  const ramp=[154,186,202,218,237,248];
  for(let r=254;r<6300;r+=r<560?6:r<1400?10:r<2800?25:68)ramp.push(r);
  const tone=new Color();
  for(const [j,r] of ramp.entries()){
    for(let i=0;i<polar;i++){
      const angle=Math.PI*2*i/polar;
      const x=r*sin(angle),z=r*cos(angle);
      const h=valleyHeight(x,z);
      const cover=woodlandCover(x,z,h),grove=cover*smooth(938,1380,r);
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
      const cliff=smooth(45,99,h)*(0.72+0.28*dapple);
      red=mix(red,146,cliff);g=mix(g,124,cliff);b=mix(b,99,cliff);
      const v=brightness*(1-0.24*cover-0.24*smooth(-1,-3,h));
      tone.setRGB(red*v/255,g*v/255,b*v/255,'srgb');
      col.push(tone.r,tone.g,tone.b);
      trees.push(grove*smooth(112,47,h));
      // Intersect the actual stored endpoints, including far perimeter cells.
      pos.push(Math.fround(x),Math.fround(h+crown-reservoirLevel),Math.fround(z));
      uv.push(x/61,z/61);
      if(j){
        const a=(j-1)*polar+i,c=(j-1)*polar+(i+1)%polar;
        tri.push(a,a+polar,c,c,a+polar,c+polar);
      }
    }
  }
  const basin=divideBasins(pos,col,uv,trees,tri);
  const geo=new BufferGeometry();
  geo.setAttribute('position',new Float32BufferAttribute(pos,3));
  geo.setAttribute('color',new Float32BufferAttribute(col,3));
  geo.setAttribute('uv',new Float32BufferAttribute(uv,2));
  geo.setAttribute('grove',new Float32BufferAttribute(trees,1));
  geo.setIndex(basin.dry);geo.computeVertexNormals();
  const mat=new MeshStandardMaterial({roughness:0.98,vertexColors:true});
  const canopyField=crownField();
  mat.onBeforeCompile=shader=>{
    shader.uniforms.crowns={value:canopyField};
    shader.uniforms.landCover={value:grain};
    shader.uniforms.meadow={value:sward};
    shader.uniforms.understorey={value:coverMap.texture};
    shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nattribute float grove; varying float underTree; varying vec2 landPoint;')
      .replace('#include <begin_vertex>','#include <begin_vertex>\nlandPoint=uv;underTree=grove;');
    shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>
        uniform sampler2D landCover,meadow,understorey,crowns;
        varying float underTree;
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
        float shore=1.-smoothstep(17.,20.95,max(abs(p.x),abs(p.y)));
        diffuseColor.rgb*=meadowTone*variation*(.85+.43*canopyShade)*mix(1.,canopy,shore);
        // Dark wet silt and a thin, uneven band of ochre just above water.
        vec3 surface=cameraPosition-vViewPosition*mat3(viewMatrix);
        float above=surface.y-(${reservoirLevel});
        float grit=texture2D(landCover,p*13.8).b-.5;
        float mud=1.-smoothstep(.0,.63,above+a*.581+h*.409+grit*.312);
        float wet=1.-smoothstep(.0,.217,above+grit*.13);
        vec3 bank=vec3(.143,.099,.056)*clamp(.922+grit*1.63+2.*h+a,.286,1.52);
        diffuseColor.rgb=mix(diffuseColor.rgb,bank,mud*.831)*(1.-wet*.614);
        vec2 st=p*.0973+vec2(b,a)*.57;
        float h0=texture2D(crowns,st).r;
        float h1=texture2D(crowns,st+.0046*sunlight.xz).r;
        float heightShade=clamp(.19+h0*.98+(h0-h1)*1.44,.115,1.64);
        diffuseColor.rgb*=mix(vec3(1.),vec3(.86,.95,.83)*heightShade,underTree);
        diffuseColor.rgb*=1.-.43*exp(-abs(length(p)-15.)*.4)*underTree;`);
  };
  mat.customProgramCacheKey=()=> 'dry-valley-1';
  const land=new Mesh(geo,mat);
  land.name='Distant plain and ranges';
  land.receiveShadow=true;
  // Evaluate the actual triangulation beneath an outer tree. The analytic
  // height field has smaller features than the mesh, especially by the lakes.
  function heightAt(x,z){
    const step=2*Math.PI/polar;
    const i=Math.floor((Math.atan2(x,z)+2*Math.PI)/step)%polar;
    const a=step*i,b=a+step;
    const u=(x*cos(a)-z*sin(a))/sin(step);
    const v=(z*sin(b)-x*cos(b))/sin(step);
    const r=u+v;
    let lo=0,hi=ramp.length-1;
    while(hi-lo>1){
      const mid=(lo+hi)>>1;
      if(ramp[mid]>r)hi=mid;
      else lo=mid;
    }
    const w=clamp((r-ramp[lo])/(ramp[hi]-ramp[lo]));
    const coords=geo.attributes.position;
    const h=(level,offset)=>reservoirLevel+coords.getY(level*polar+(i+offset)%polar);
    if(u/ramp[lo]<=1-w){
      return mix(h(lo,0),h(hi,0),w)+u/ramp[lo]*(h(lo,1)-h(lo,0));
    }
    return mix(h(lo,1),h(hi,1),w)+v/ramp[hi]*(h(hi,0)-h(hi,1));
  }
  land.position.y=reservoirLevel;
  land.cellOffsets=basin.cells;
  land.shoreline=basin.rim;
  land.segmentsPerRing=polar;
  land.groundAt=heightAt;
  land.extent=ramp.at(-1)*Math.cos(2*Math.PI/polar);
  return {land,heightAt,surface:basin.geometry};
}

// Small crown relief past the last full trees. Encode an overhead height
// field once. The same texture projects the lit margin and the shaded side.
function crownField(){
  const side=512,field=new Uint8Array(side*side),rand=sequence(48143);
  for(let i=0;i<3110;++i){
    const x=rand()*side,z=rand()*side,h=132+rand()*123;
    const r=2.3+rand()*4.41;
    for(let b=0;b<5;b++){
      const radius=r*(.47+rand()*.65);
      const cx=x+.56*r*sin(b*2.39),cz=z+.56*r*cos(b*2.39);
      for(let j=Math.floor(cz-radius);j<=cz+radius;j++){
        for(let l=Math.floor(cx-radius);l<=cx+radius;l++){
          const d=((l-cx)**2+(j-cz)**2)/(radius*radius);
          if(d>=1)continue;
          const index=(j&511)*side+(l&511);
          field[index]=max(field[index],h*(1-.64*d)*(.87+rand()*.13));
        }
      }
    }
  }
  const map=new DataTexture(field,side,side,RedFormat);
  map.wrapS=map.wrapT=RepeatWrapping;
  map.generateMipmaps=true;
  map.minFilter=LinearMipmapLinearFilter;map.magFilter=LinearFilter;
  map.name='Distant crowns';
  map.needsUpdate=true;
  return map;
}


function belt(dense,compact,heightAt) {
  const trees=[],rand=sequence(dense?33118:33009);
  const step=dense?(compact?13.5:11.4):(compact?21:17.2);
  const rmax=dense?555:1680;
  for(let u=-rmax;u<rmax;u+=step)for(let v=-rmax;v<rmax;v+=step) {
    const x=u+rand()*step,z=v+rand()*step;
    const r=hypot(x,z);if(r>rmax||(!dense&&r<=555))continue;
    if(x<-195&&x>-688&&abs(z)<147)continue;
    if(hypot((x+5)/218,(z+6)/241)<0.93)continue;
    const y=heightAt(x,z);
    const density=woodlandCover(x,z,y);
    const edge=abs(z)>145&&abs(z)<178&&x< -220&&x> -660;
    const fade=dense?1:smooth(1680,919,r);
    const breakUp=.91+.38*n(x/124,z/82)+.23*n(x/42,z/37);
    if(rand()>(density*1.27+(edge?.62:.024))*fade*breakUp||y<-.74||y>93)continue;
    const h=(7.1+rand()*11.3+3.1*n(x/56,z/47))*(dense?1.14:1.19)*(.65+.35*fade);
    const pigment=.49+.46*rand()+.24*n(x/71,z/54);
    const hue=.745+.4*rand()+.17*n(x/34,z/31);
    trees.push({x,y,z,h,id:9+Math.floor(rand()*3),
      theta:rand()*6.28318,wide:1.07+rand()*0.52,
      colour:[hue*pigment,pigment*.926,pigment*.82]});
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
  let lastX=NaN,lastY=NaN,lastZ=NaN;
  function refresh(){
    const {x,y,z}=sun.position;
    if(lastX===x&&lastY===y&&lastZ===z)return;
    lastX=x;lastY=y;lastZ=z;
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
  const cover={};
  const {land,heightAt,surface}=relief(compact,maps.detail,maps.grass,cover);
  const near=belt(true,compact,heightAt),far=belt(false,compact,heightAt);
  outside.canopyRoots=near.concat(far);
  Object.assign(cover,treeCover(outside.canopyRoots,sun,compact));
  land.onBeforeRender=cover.refresh;
  outside.add(land);
  const lakes=new Mesh(surface,
    new MeshStandardMaterial({color:0x728a92,roughness:0.57,metalness:0.07,side:DoubleSide}));
  lakes.name='Reservoirs';
  lakes.position.y=reservoirLevel;
  outside.add(lakes);
  for(const [trees,lite] of [[near,compact],[far,true]]){
    const surround=woodland(trees,foliage,lite);
    for(const tree of surround.children)tree.castShadow=false;
    outside.add(surround);
  }
  outside.updateMatrixWorld(true);
  return outside;
}
