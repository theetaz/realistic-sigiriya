import {beds,platforms} from './platforms.mjs';
import {inStone} from './boulders.mjs';
// Root placement is resolved against the same triangles that are exported.
// The spatial index is released as soon as the roots have been placed.
import {noise,smooth} from './landform.mjs';
import {sequence} from './trees.mjs';

const {min,max,sqrt,cos,sin,abs,hypot,floor}=Math;
export function skinIndex(site) {
  const size=128,cell=v=>floor(v/4)+64;
  const bins=Array.from({length:size*size},()=>[]),source=[];
  for(const [layer,mesh] of site.children.entries()) {
    if(layer>9)continue;
    const g=mesh.geometry,p=g.attributes.position.array,id=g.index?.array;
    source.push({p,id});
    const count=id?id.length:p.length/3;
    for(let i=0;i<count;i+=3){
      const a=3*(id?id[i]:i),b=3*(id?id[i+1]:i+1),c=3*(id?id[i+2]:i+2);
      const x=p[a],z=p[a+2],x1=p[b],z1=p[b+2],x2=p[c],z2=p[c+2];
      if((x1-x)*(z2-z)-(z1-z)*(x2-x)>=-1e-8)continue;
      const endX=cell(max(x,x1,x2)),endZ=cell(max(z,z1,z2));
      for(let j=cell(min(z,z1,z2));j<=endZ;j++)for(let k=cell(min(x,x1,x2));k<=endX;k++){
        bins[j*size+k].push(i*16+layer);
      }
    }
  }
  return (x,z)=>{
    const bin=bins[cell(z)*size+cell(x)];
    let y=-Infinity,layer=-1,up=0;
    for(const entry of bin??[]){
      const l=entry%16,i=entry>>4;
      const {p,id}=source[l];
      const a=3*(id?id[i]:i),b=3*(id?id[i+1]:i+1),c=3*(id?id[i+2]:i+2);
      const u=p[b]-p[a],v=p[c]-p[a],s=p[b+2]-p[a+2],t=p[c+2]-p[a+2];
      const dx=x-p[a],dz=z-p[a+2],div=1/(u*t-v*s);
      const m=(dx*t-dz*v)*div,n=(dz*u-dx*s)*div;
      if(m<0||n<0||m+n>1)continue;
      const by=p[b+1]-p[a+1],cy=p[c+1]-p[a+1];
      const h=p[a+1]+m*by+n*cy;
      if(h<=y)continue;
      y=h;layer=l;
      up=1/sqrt(1+((by*t-cy*s)*div)**2+((cy*u-by*v)*div)**2);
    }
    return {y,layer,up};
  };
}

export function plantings(site) {
  const surface=skinIndex(site),rand=sequence(11220917);
  const scatter=()=>rand()+rand()-1;
  const list=[],bins=new Map(),index=(x,z)=>floor(z/12)*256+floor(x/12);
  function close(x,z,radius,low){
    const start=index(x,z);
    for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++){
      for(const q of bins.get(start+a+b*256)??[]){
        const gap=(q.r+radius)*(low!==q.low?0.28:low?0.78:0.66);
        if((x-q.x)**2+(z-q.z)**2<gap*gap)return true;
      }
    }
    return false;
  }
  function plant(x,z,h,id=-1){
    const {y,layer,up}=surface(x,z);
    const low=h<4.2,summit=y>130;
    if(layer<0||layer>2||up<(low?0.34:0.53)||y<0)return;
    if(x<-169&&abs(z)<12)return;
    if(x> -23&&x<25&&z< -92&&z> -165&&y>=108)return;
    if(!low&&layer===0&&y<130)return;
    if(layer===2&&y>65&&h>10.9)return;
    const width=0.9+rand()*0.37;
    const r=h*width*(low?0.49:0.43);
    if(close(x,z,r,low))return;
    // Keep room for the crown at the scale of that particular tree. Clear
    // both the roofs and the path, including the notches of the gallery.
    for(let i=0;i<8;i++){
      const d=max(0.7,r*0.84);
      const q=surface(x+cos(i*Math.PI/4)*d,z+sin(i*Math.PI/4)*d);
      if(q.layer>=3&&q.y>y-h*0.48)return;
      if(q.y>y+h*0.91+1.1)return;
    }
    if(id===-1)id=low?6+floor(rand()*3):floor(rand()*6);
    const tint=0.75+0.21*noise(x/36,z/32)+0.28*scatter();
    const dry=rand()*0.24+0.16*noise((x+y)/15,z/22)+0.07;
    const warm=0.69+0.18*rand()+dry;
    const c=tint*(summit?1.03:1);
    const colour=[c*warm,c*(0.94-0.18*dry),c*(0.86-0.64*dry)];
    const p={x,y,z,h,id,theta:rand()*6.283185307,wide:width,colour};
    const key=index(x,z);
    if(!bins.has(key))bins.set(key,[]);
    bins.get(key).push({x,z,r,low});
    list.push(p);
  }
  // Design a few emergent trees at the crest and on the shoulders first.
  for(const [x,z,h] of [
    [-33,-70,10.6],[-37,-62,9.8],[-44,-67,7],[-48,-43,7.8],[-39,-17,9],
    [-41,10,5.6],[-34,28,8.2],[-39,53,6.1],[-28,72,8.7],[-20,79,6],
    [0,90,7.5],[21,64,5.6],[38,27,6.1],[39,-50,8.3],[6,-82,8.5],
    [-78,94,9.2],[-78,66,8.4],[-87,23,11],[-74,-73,12.4],[-47,-125,11],
    [-33,-164,13],[25,-150,8.5],[-78,-25,8.5],[-61,-81,7],[-66,12,8]
  ])plant(x,z,h);
  for(let i=0;i<320;i++){
    const x=rand()*114-57,z=rand()*192-96;
    if(surface(x,z).y>133)plant(x,z,i<55?5.4+rand()*3.8:0.96+rand()*3);
  }
  for(let i=0;i<2450;i++){
    const x=-187+rand()*320,z=-163+rand()*323;
    const {layer,y}=surface(x,z);
    if(y<13||y>103||layer===0||layer>2)continue;
    const pocket=noise(x/13,z/9)+0.43*noise(x/5,z/6)+0.33*noise(z/30,x/24);
    if(pocket<0.24||layer===2&&rand()<0.5)continue;
    plant(x,z,(3.4+rand()*6.8)*(layer===1?1.13:0.64));
  }
  for(let pass=0;pass<2;pass++){
    const count=pass?8500:8000;
    for(let i=0;i<count;i++){
      const x=-5+(rand()-0.5)*443,z=-6+(rand()-0.5)*490;
      const radius=hypot((x+5)/221,(z+6)/247);
      if(radius>=0.978)continue;
      const {y,up,layer}=surface(x,z);
      if(y<0||layer<0||layer>2||y>131)continue;
      const low=smooth(63,7,y);
      const wet=0.7*noise(x/29+13,z/19)+0.54*noise(z/16,x/12)+0.32*noise(z/6,x/7);
      const wall=layer===1?0.2:-0.18;
      const bias=low*0.42+wet+up*0.35+wall;
      if(!pass){
        if(bias<0.31+0.63*rand())continue;
        const h=(8.6+low*5.4+9.1*rand()+3.6*scatter())*(layer===2?0.62:1);
        plant(x,z,h,radius>0.73&&rand()<0.69?9+floor(rand()*3):-1);
      }else{
        if(bias<0.29+rand()*0.65)continue;
        plant(x,z,1.24+rand()**0.82*2.85);
      }
    }
  }
  // Young plants share favourable pockets of soil and the foot of larger trees.
  for(const item of list.slice()){
    if(item.y<18||item.y>136||item.h<2.1||rand()<0.26)continue;
    for(let i=0;i<8;i++){
      const a=rand()*6.283,r=1.2+rand()*item.h*0.67;
      plant(item.x+r*cos(a),item.z+r*sin(a),0.7+rand()*2.9);
    }
  }
  // Lower ground cover runs up the shoulder in patches, with a clear
  // strip beside each retaining wall. Add a few wind-exposed crest trees.
  for(const [x,z,h] of [
    [-38,-65,11.4],[-39,-57,9],[-39,-48,10.6],[-37,-31,10],
    [-40,-12,9],[-41,2,10.4],[-38,26,8.7],[-40,38,10.4],[-37,61,9.3],
    [13,-71,9.1],[8,-35,7.3],[37,1,6.8],[36,19,7.6]
  ])plant(x,z,h);
  for(let i=0;i<1930;i++){
    const x=-171+rand()*127,z=-115+rand()*234;
    const {layer,y}=surface(x,z);
    if(layer!==1&&layer!==2||y<11||y>86)continue;
    const patch=noise(x/18,z/19)+.65*noise(x/7,z/6);
    if(patch<.23||layer===2&&rand()<.58)continue;
    plant(x,z,.81+rand()*3.22);
  }
  for(const p of list){
    if(p.y>135&&p.h>=4.2&&p.x<-29&&p.z>=-72){
      p.h=Math.min(11.9,p.h*1.41);
      p.wide*=.88;
    }
    // Leave open sightlines immediately below the parapet and on the stair.
    if(p.x<-47&&p.z>=-66&&p.z<44&&p.y>59&&p.h>4.1) {
      const room=1.6+0.12*(79-p.y)+0.87*Math.abs(p.z+21)/14;
      p.h=Math.min(p.h,Math.max(1.7,room));
      if(p.h<4.2)p.id=6+Math.floor(rand()*3);
    }
    const route=p.x<-154?(p.x+178)*0.4:p.x<-133?10+(p.x+154)*0.7:25+(p.x+133)*0.47;
    if(p.x<-92&&p.z>0&&p.z<49&&p.h>5.5&&abs(p.z-route)<11) p.h*=0.49;
  }
  const gardens=sequence(961);
  for(const [id,x,z,w,d,h] of beds){
    const top=platforms[id][4]+.239;
    const rooted=(x,z,height,tree)=>{
      const p=surface(x,z);
      if(p.layer!==6||Math.abs(p.y-top)>.002)return;
      const light=.67+gardens()*.41;
      list.push({x,y:p.y,z,h:height,id:tree,wide:.84+gardens()*.21,theta:gardens()*6.28,bed:id,
        colour:[light*(.67+gardens()*.31),light,light*.74]});
    };
    if(h)rooted(x,z,h,Math.floor(gardens()*6));
    for(let i=0;i<w*d*.38;++i){
      const u=(gardens()-.5)*(w-.51),v=(gardens()-.5)*(d-.51);
      rooted(x+u,z+v,.38+gardens()*.67,6+Math.floor(gardens()*3));
    }
  }
  return list.filter(p=>!inStone(p.x,p.z,.47));
}
