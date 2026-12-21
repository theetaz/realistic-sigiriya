import {Float32BufferAttribute} from 'three';
import {Masonry} from './architecture.mjs';
import {panel} from './relief-carving.mjs';

// UVs follow the unrolled fabric, so painted borders and warp threads fold
// with the cloth. The shared atlas has a small margin around each design.
const {sin,cos,PI,exp,abs,pow}=Math;
const lotus=[4,4,1020,1532],flowering=[1028,4,2044,1532];
const vine=[0,1540,2048,1788],hem=[0,1796,2048,2044];
const flax=[.91,.735,.418],bronze=[.77,.426,.116],cedar=[.435,.185,.092];
const tone=(c,k)=>typeof c==='number'?c*k:c.map(n=>n*k);

export class Fabric extends Masonry{
  coords=[];
  patch(at,colour,region,n=1,m=1,repeat=1,shade=null){
    const first=this.positions.length/3;
    const [l,t,r,b]=region;
    const uv=(u,v)=>[(l+u*repeat*(r-l))/2048,(t+v*(b-t))/2048];
    for(let i=0;i<n;++i)for(let j=0;j<m;++j){
      const u=i/n,v=j/m,x=(i+1)/n,y=(j+1)/m;
      this.face(at(u,v),at(u,y),at(x,y),at(x,v),shade?tone(colour,shade((u+x)/2,(v+y)/2)):colour);
      const tl=uv(u,v),bl=uv(u,y),br=uv(x,y),tr=uv(x,v);
      this.coords.push(...tl,...bl,...br,...tl,...br,...tr);
    }
    if(n*m>1)this.rounded.push([first,this.positions.length/3]);
  }
  finish(){
    const geo=super.finish();
    geo.setAttribute('uv',new Float32BufferAttribute(this.coords,2));
    return geo;
  }
}

export function rug(kit,x,y,z,w,d,tint=1){
  const {paint,woven}=kit;
  kit.rug={x,z,w,d};
  const level=y+.024;
  const edge=(u,v)=>.0047*sin(u*39+v)*sin(v*16.3+u)*(.27+.67*(u+v-1)**2);
  paint.patch((u,v)=>[x+w*(u-.5),level+edge(u,v),z+(v-.5)*d],tint,lotus,10,14,1,
    (u,v)=>1-.059*(.5+.5*cos(u*63.3+v*1.35))-.032*abs(2*v-1));
  // Narrow weft stripes and irregular tufts at the end of the mat.
  const count=Math.floor(w*27);
  for(const s of [-1,1]){
    const end=z+s*d/2;
    for(let i=0;i<count;i++){
      const tx=x+w*((i+.5)/count-.5);
      const l=.084+.029*sin(x+.952*i)+.013*sin(i*1.37);
      const tw=(s===1?1:-1)*.026*(1+.18*sin(i*23.012));
      woven.face([tx+.5*tw,level+.001,end-s*.004],[tx+.35*tw,y+.021,end+s*l],
        [tx-.36*tw,y+.02,end+s*(l+.01)],[tx-.5*tw,level+.001,end-s*.004],tone(flax,.65+.21*cos(i*83.1)));
    }
  }
}

export function mural(paint,x,y,z,nx,nz,w,h,kind,tint=1){
  const area=kind==='vine'?vine:kind==='hem'?hem:flowering;
  const span=area===flowering?1:w/(8*h);
  paint.patch((u,v)=>[x+(u-.5)*nz*w,y+(1-v)*h,z-(u-.5)*nx*w],tint,area,1,1,span);
}

// Two ends of the cloth are held at the beam. The scallop, folds and
// weighted hem use the same deformation so there are no open seams.
export function valance({cloth,paint},x,y,z,nx,nz,w,h,c,spans=3){
  const point=(u,v)=>{
    const scallop=.5-.5*cos(u*spans*PI*2);
    const fold=sin(u*spans*PI*9+.31*cos(v*PI));
    const a=w*(u-.5),b=(.024+.036*fold+.041*scallop)*(.82+.16*v);
    return [x+a*nz+b*nx,y-v*h*(.66+.39*scallop)+.005*fold,z-a*nx+b*nz];
  };
  cloth.patch((u,v)=>point(u,v*.7),c,[0,0,w*2250,h*1590],spans*20,3);
  paint.patch((u,v)=>point(u,.7+v*.30),1,hem,spans*20,1,w/(h*2.35));
}

// A curtain gathered just below waist height. Its width and axial offset
// change separately, leaving the central doorway completely unobstructed.
export function hanging({paint,cloth,brass},x,y,z,nx,nz,w,h,side,c){
  const gather=.609,curve=t=>exp(-pow(abs(t-gather)*4.08,1.32));
  const point=(u,v)=>{
    const f=curve(v),q=sin(PI*v),p=u*PI*10+q*1.07+v;
    const width=w*(.94-.77*f+.04*cos(v*PI*2));
    const a=side*w*(.193*f-.093*q)+(u-.5)*width;
    const b=.077+.066*q-.056*f+(.016+.051*(1-f))*(sin(p)+.21*sin(p*2.17));
    return [x+a*nz+b*nx,y-h*v+(sin(p+.75)+.68*sin(p*.3))*.014*v,z-a*nx+b*nz];
  };
  const n=28;
  cloth.patch((u,v)=>point(u,v*.93),c,[0,0,w*2150,h*1950],n,16,1,
    (u,v)=>.84+.11*sin(10*PI*u+sin(v*PI)*1.07+v)+.05*cos(v*5.7));
  paint.patch((u,v)=>point(u,.93+.07*v),.96,hem,n,2,w/(h*.63));
  const [a,b,d]=point(.5,gather);
  const tie=.141*w+.035;
  brass.turn(a,d,[[tie*.91,b-.034],[tie,b-.027],[tie,b+.026],[tie*.93,b+.03]],bronze,14,false);
  const tx=a+nx*(tie+.002),tz=d+nz*(tie+.002);
  brass.turn(tx,tz,[[.036,b-.255],[.014,b-.172],[.024,b-.153],[.009,b-.13],[.009,b+.013]],bronze,10);
}

// Closed, slightly slumped cushions with a narrow sewn edge. The profile
// expands around a rounded rectangle before flattening at the top.
export function pad({woven,brass},x,y,z,w,d,h,c,trim=false){
  const n=28,first=woven.positions.length/3;
  const rings=[[.71,.003],[.938,.06],[1,.34],[1,.58],[.946,.83],[.797,.955],[.56,1],[.154,.941]];
  const edge=t=>abs(t)<1e-8?0:Math.sign(t)*pow(abs(t),.322);
  function p(i,[f,a]){
    const t=i*PI*2/n;
    return [x+edge(sin(t))*w*f*.5,y+h*(a+(.017*cos(t*5)+.013*sin(t*13))*f),z-edge(cos(t))*d*f*.5];
  }
  for(let i=0;i<n;++i){
    for(let j=1;j<rings.length;j++){
      const a=rings[j-1],b=rings[j];
      woven.face(p(i,a),p(i,b),p(i+1,b),p(i+1,a),tone(c,.57+.42*b[1]));
    }
    woven.face(p(i,rings.at(-1)),[x,y+h*.94,z],p(i+1,rings.at(-1)),null,c);
    if(trim){
      const a=[1.007,.414],b=[1.007,.49];
      brass.face(p(i,a),p(i,b),p(i+1,b),p(i+1,a),bronze);
    }
  }
  woven.rounded.push([first,woven.positions.length/3]);
}

export function finishWalls(kit,room,royal,tint){
  const {paint,timber,brass}=kit;
  const {x,z,half,depth,base,top,opening,lintel,garden}=room;
  const span=half-opening,h=top-base,high=top-.354;
  const height=Math.min(.48,(h-2.77)*.42+.137);
  for(const side of [-1,1]){
    const end=z+side*depth;
    for(const dir of [-1,1]){
      const folded=dir<0&&span>opening+.29;
      const outset=folded?opening+.228:.266;
      const width=Math.min(1.74,span-outset-.273,(h-.97-height)/1.52);
      const at=end+side*dir*.154;
      // The end walls carry a matched pair of plant motifs. Leave enough
      // room for the open shutters and the band below the eaves.
      if(width>.52)for(const edge of [-1,1]){
        const mid=x+edge*(opening+outset+(span-outset-.149)/2);
        const bottom=base+.406+(high-height-base-.406-width*1.5)*.454;
        mural(paint,mid,bottom,at,0,side*dir,width,width*1.5,'flower',dir<0?.837:.756);
      }
      if(high-height>lintel+.222){
        mural(paint,x,high-height,at,0,side*dir,2*half-.32,height,'vine',.91);
      }else if(h>3.32){
        for(const e of [-1,1])if(span>1.3)mural(paint,x+e*(half+opening+.211)*.5,high-height,at,0,side*dir,span-.614,height,'vine',.9);
      }
      const lintelFace=end+side*dir*.299;
      mural(paint,x,lintel+.109,lintelFace,0,side*dir,opening*2+.793,.095,'hem');
    }
    if(h>3.6){
      for(const dir of [-1,1])mural(paint,x+side*(half+.161*dir),high-height,z,dir*side,0,depth*2-.38,height,'vine',.893);
    }
    for(const edge of [-1,1]){
      if(span<=opening+.29)continue;
      const shutter=x+edge*(opening*1.5+.114);
      const mount=panel(brass,shutter,base,end-side*.277,0,-side);
      const pull=.306*opening*-edge*-side;
      mount.boss(pull,1.269,.012,.066,.029,bronze);
      mount.ring(pull,1.198,.038,.068,.011,.012,bronze,14);
      for(const mark of [-.38,0,.38])for(const offset of [.265,lintel-base-.299])
        mount.boss(opening*mark,offset,.046,.026,.016,bronze,8);
      if(royal)mount.flower(0,lintel-base-.794,0,.213,bronze);
    }
    if(royal||h>3.86||garden){
      const bottom=lintel+.081;
      timber.box(x,end+.351*side,opening*2+1.18,.091,bottom,bottom+.084,cedar);
      valance(kit,x,bottom,end+.415*side,0,side,opening*2+1.14,.36,tint,3);
      if(!garden)for(const edge of [-1,1]){
        const s=royal?.8:.59;
        hanging(kit,x+edge*(opening+.277),bottom,end+.347*side,0,side,s,bottom-base-.127,edge*side,tint);
      }
    }
  }
}
