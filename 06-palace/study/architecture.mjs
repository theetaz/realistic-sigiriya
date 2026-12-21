// Plan-derived placement guides. Architecture above surviving footings is interpretive.
import {BufferGeometry, Float32BufferAttribute, Vector3, Vector2, ShapeUtils, Raycaster} from 'three';
import {platforms,beds,summitBath} from './platforms.mjs';
import {hill} from './landform.mjs';

const lampRows=[-150,-139,-128];
const northBowls=lampRows.flatMap(z=>[-1,1].map(s=>[1+3.54*s,z]));
export const northWicks=northBowls.flatMap(([x,z])=>
  Array.from({length:5},(_,i)=>{
    const a=2*Math.PI*i/5;
    return [x+.552*Math.sin(a),122.688,z-.552*Math.cos(a)];
  }));

const mix=(a,b,t)=>a+(b-a)*t;
const blend=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t));

// Batch hard-edged components by purpose. Dimensions and coordinates are metres.
export class Masonry {
  positions=[];
  colors=[];
  rounded=[];
  burnished=[];
  slabs=[];
  chambers=[];
  face(a,b,c,d,shade=1) {
    const tri=(p,q,r)=>{
      this.positions.push(...p,...q,...r);
      const c=typeof shade==='number'?[shade,shade,shade]:shade;
      for(let i=0;i<3;i++) this.colors.push(...c);
    };
    tri(a,b,c);
    if (d) tri(a,c,d);
  }
  prism(base,top,k=1) {
    for(let i=0;i<4;i++) {
      let j=(i+1)%4;
      this.face(base[i],top[i],top[j],base[j],k);
    }
    this.face(...base,typeof k==='number'?k*0.82:k.map(v=>v*0.82));
    this.face(top[0],top[3],top[2],top[1],k);
  }
  rect(x,z,w,d,y) {
    return [[x-w/2,y,z-d/2],[x+w/2,y,z-d/2],[x+w/2,y,z+d/2],[x-w/2,y,z+d/2]];
  }
  box(x,z,w,d,base,top,k=1) {
    this.prism(this.rect(x,z,w,d,base),this.rect(x,z,w,d,top),k);
  }
  beam(a,b,w,thickness,k=1,sideOffset=0,up=0) {
    const dx=b[0]-a[0], dz=b[2]-a[2], d=Math.hypot(dx,dz);
    if(d<1e-5) return;
    const v=(p,side,h)=>[p[0]-(sideOffset+side*w*0.5)*dz/d,p[1]+h+up,p[2]+(sideOffset+side*w*0.5)*dx/d];
    const corners=h=>[v(a,-1,h),v(b,-1,h),v(b,1,h),v(a,1,h)];
    this.prism(corners(-thickness),corners(0),k);
  }
  // Ashlar cap with a projecting, chamfered nose. The front sits past
  // the brick riser so both can be seen even at a grazing angle.
  stepCap(a,b,width,tint,up=.021){
    const len=Math.hypot(b[0]-a[0],b[2]-a[2]);
    if(len<.09)return;
    const dx=(b[0]-a[0])/len,dz=(b[2]-a[2])/len;
    const lip=.029+.003*Math.sin(a[1]*9.317);
    const profile=[[len-.004,-.109],[len-.004,0],[-lip+.017,0],
      [-lip,-.014],[-lip,-.098],[-lip+.014,-.109]];
    const edge=side=>profile.map(([u,h])=>[a[0]+u*dx-side*dz,a[1]+h+up,a[2]+u*dz+side*dx]);
    const l=edge(-width*.5),r=edge(width*.5);
    const tone=.95+.074*Math.sin(a[1]*11.45+a[0]*2.05);
    const colour=tint.map(c=>c*tone);
    for(let i=0;i<profile.length;i++){
      const j=(i+1)%profile.length;
      this.face(l[i],l[j],r[j],r[i],colour);
    }
    for(let i=2;i<profile.length;i++){
      this.face(l[0],l[i],l[i-1],null,colour);
      this.face(r[0],r[i-1],r[i],null,colour);
    }
  }
  rim(x,z,w,d,y,t,h,k=1) {
    for(const s of [-1,1]) {
      this.box(x,z+s*(d-t)/2,w,t,y,y+h,k);
      this.box(x+s*(w-t)/2,z,t,d-2*t,y,y+h,k);
    }
  }
  terrace(x,z,w,d,h,depth=7) {
    this.box(x,z,w,d,h-depth,h-0.42,0.84);
    this.box(x,z,w+0.32,d+0.32,h-0.58,h,1.04);
  }
  // A sequence of half-ellipses along the axis of the stair. Each profile
  // gives the distance along the paw, half-width, height and lateral drift.
  // The cut ends and the hidden sole have their own flat normals.
  arch(x,y,z,sections,tone){
    const n=20,begin=this.positions.length/3,rows=[];
    for(let i=0;i<sections.length-1;i++){
      const a=sections[Math.max(i-1,0)],b=sections[i],c=sections[i+1];
      const d=sections[Math.min(i+2,sections.length-1)];
      for(let j=0;j<3;j++){
        const t=j/3;
        rows.push(b.map((v,q)=>q===0?mix(v,c[q],t):
          v+.5*t*(c[q]-a[q]+t*(2*a[q]-5*v+4*c[q]-d[q]+t*(3*(v-c[q])+d[q]-a[q])))));
      }
    }
    rows.push(sections.at(-1));
    const point=(row,i)=>{
      const [dz,w,h,dx]=row,a=i*Math.PI/n;
      return [x+dx+w*Math.cos(a),y+h*Math.sin(a),z+dz];
    };
    for(let j=0;j<rows.length-1;j++){
      const a=rows[j],b=rows[j+1];
      for(let i=0;i<n;i++){
        const k=(.54+.46*Math.sqrt(Math.sin((i+.5)*Math.PI/n)))*a[4];
        this.face(point(a,i),point(a,i+1),point(b,i+1),point(b,i),tone.map(v=>v*k));
      }
    }
    this.rounded.push([begin,this.positions.length/3]);
    for(let j=0;j<rows.length-1;j++){
      const a=rows[j],b=rows[j+1];
      this.face(point(a,n),point(a,0),point(b,0),point(b,n),tone);
    }
    for(const dir of [-1,1]){
      const row=dir<0?rows[0]:rows.at(-1),center=[x+row[3],y,z+row[0]];
      for(let i=0;i<n;i++){
        const a=point(row,i),b=point(row,i+1);
        this.face(center,dir<0?b:a,dir<0?a:b,null,tone.map(v=>v*.74*row[4]));
      }
    }
  }
  paw(x,z,sign) {
    const y=120.463;
    const ash=[1.168,.997,.754],claw=[.638,.426,.235];
    this.box(x,z+3.89,6.73,10.43,120.129,y-.092,[.54,.45,.377]);
    this.box(x,z+3.89,6.82,10.42,y-.102,y+.014,[.861,.785,.689]);
    // The upper pad slopes into the wall behind the three toes.
    this.arch(x,y,z,[[1.59,2.733,1.552,0,.65],[2.167,2.97,2.034,0,.77],
      [3.62,3.126,3.038,0,.948],[4.82,3.219,3.792,.057*sign,1],
      [6.12,3.147,4.217,.088*sign,.918],[7.34,2.94,4.346,.156*sign,.871],
      [8.6,2.523,4.029,.13*sign,.78],[9.18,2.077,3.85,.13*sign,.71]],ash);
    for(let j=-1;j<=1;j++){
      const tx=x+2.041*j,tz=z+.304*j*j;
      const s=1-.065*j*j;
      this.arch(tx,y,tz,[[0,.889,1.512*s,0,.84],[.117,.99,1.63*s,0,.97],
        [.418,1.06,1.793*s,0,1.12],[1.046,1.075,1.902*s,0,.982],
        [1.73,1.053,1.923*s,-.033*j,.966],[2.21,1.032,2.19*s,-.042*j,.941],
        [3.24,1.047,2.795*s,-.172*j,1.02],[4.43,1.059,3.39*s,-.267*j,.91],
        [5.47,.969,3.56*s,-.329*j,.9]],ash);
      // A pointed curved claw emerges from a pair of rolled rims.
      this.arch(tx,y,tz,[[-1.041,.039,.037,.276*sign,.723],[-.851,.233,.333,.21*sign,.94],
        [-.58,.409,.756,.102*sign,1.14],[-.307,.541,1.097,.046*sign,1],
        [-.183,.612,1.207,0,.861],[-.154,.632,1.222,0,.54],
        [-.131,.644,1.274,0,1.41],[-.085,.711,1.304,0,.85],
        [-.074,.75,1.362,0,1.53],[-.022,.818,1.411,0,1.04],[.026,.851,1.493,0,.83]],claw);
    }
    this.arch(x+sign*2.9,y,z,[[3.64,.225,.84,0,.69],[4.47,.718,1.706,-.124*sign,.88],
      [5.33,.79,2.244,-.119*sign,1.06],[6.76,.66,2.77,-.172*sign,.88],
      [7.78,.74,2.96,-.421*sign,.72]],ash);
  }
  // Radii and heights run from bottom to top. Useful for the shaft of a
  // column as well as a vessel or the small stone caps at a gateway.
  turn(x,z,rings,k=1,n=10,cap=true){
    const at=(i,[radius,y])=>[x+radius*Math.sin(i*2*Math.PI/n),y,z-radius*Math.cos(i*2*Math.PI/n)];
    for(let i=0;i<n;i++) {
      for(let j=1;j<rings.length;j++){
        this.face(at(i,rings[j-1]),at(i,rings[j]),at(i+1,rings[j]),at(i+1,rings[j-1]),k);
      }
      const top=rings.at(-1);
      if(cap)this.face(at(i,top),[x,top[1],z],at(i+1,top),null,k);
    }
  }
  finish(textured=false){
    const geo=new BufferGeometry();
    if(this.burnished.length){
      geo.burnished=this.burnished;
      geo.gallerySlabs=this.slabs;
    }
    if(this.rounded.length)geo.curves=this.rounded;
    if(this.chambers.length)geo.chambers=this.chambers;
    geo.setAttribute('position',new Float32BufferAttribute(this.positions,3));
    geo.setAttribute('color',new Float32BufferAttribute(this.colors,3));
    geo.computeVertexNormals();
    if(textured){
      const {normal,position}=geo.attributes,uv=new Float32Array(position.count*2);
      for(let i=0;i<position.count;i++){
        const x=position.getX(i),z=position.getZ(i);
        const ny=Math.abs(normal.getY(i)),faceX=Math.abs(normal.getX(i))>Math.abs(normal.getZ(i));
        const horizontal=ny>0.67;
        if(textured==='lawn'){
          const rise=horizontal?0:position.getY(i);
          uv[2*i]=(x+rise*.62)/16.73;uv[2*i+1]=(z+rise*.82)/16.73;
          continue;
        }
        if(textured==='tile'){
          uv[2*i]=(faceX?z:x)/3.18;
          uv[2*i+1]=ny<0.98?-position.getY(i)/1.52:(faceX?x:z)/3.2;
          continue;
        }
        if(textured==='stone'||textured==='plaster'){
          const span=textured==='stone'?2.9:4.7;
          uv[2*i]=(horizontal?z:faceX?z:x)/span;
          uv[2*i+1]=(horizontal?x:-position.getY(i))/span;
          continue;
        }
        uv[2*i]=(horizontal?x:faceX?z:x)/6.7;
        uv[2*i+1]=(horizontal?z:-position.getY(i))/4.7;
      }
      // Shift and rotate the grain about each stone's centre, keeping a
      // constant physical scale on the bed and its bevelled edge.
      for(const [begin,end,x,z,angle,u,v] of this.slabs){
        const c=Math.cos(angle)/2.16,s=Math.sin(angle)/2.16;
        for(let i=begin;i<end;i++){
          const dx=position.getX(i)-x,dz=position.getZ(i)-z;
          const side=Math.abs(normal.getY(i))<.61;
          if(side){
            const along=Math.abs(normal.getX(i))>Math.abs(normal.getZ(i))?dz:dx;
            uv[2*i]=along/2.16+u;
            uv[2*i+1]=(position.getY(begin)-position.getY(i))/2.16+v;
          }else{
            uv[2*i]=dx*c-dz*s+u;
            uv[2*i+1]=dz*c+dx*s+v;
          }
        }
      }
      geo.setAttribute('uv',new Float32BufferAttribute(uv,2));
    }
    for(const [a,b] of this.rounded){
      const {normal,position}=geo.attributes,groups=new Map();
      for(let i=a;i<b;++i){
        const p=position.getX(i)+','+position.getY(i)+','+position.getZ(i);
        if(!groups.has(p))groups.set(p,[]);
        groups.get(p).push(i);
      }
      const sum=new Vector3(),v=new Vector3();
      for(const vertices of groups.values()){
        sum.set(0,0,0);
        for(const i of vertices)sum.add(v.fromBufferAttribute(normal,i));
        sum.normalize();
        for(const i of vertices)normal.setXYZ(i,sum.x,sum.y,sum.z);
      }
    }
    return geo;
  }
}

const cypress=[0.178,0.091,0.049],shadow=[0.048,0.026,0.017],wood=[0.29,0.156,0.078];
const plaster=[0.98,0.93,0.81],ochre=[0.69,0.41,0.19],sand=[0.74,0.59,0.43];

// A shaded, through-going chamber with real apertures. The small screens
// admit side lighting while leaving the north and south doors unobstructed.
function chamber(walls,x,z,w,d,base,top,garden){
  const half=w*(garden?.216:.322),depth=d*(garden?.245:.303);
  const woodwork=[.265,.122,.052],band=[.61,.337,.17];
  const opening=Math.min(1.14,w*.104),lintel=base+Math.min(3.13,top-base-.391);
  walls.chambers.push({x,z,half,depth,base,top,opening,lintel,garden});
  for(const s of [-1,1]){
    const face=z+s*depth;
    for(const dir of [-1,1]){
      const span=half-opening,cx=x+dir*(opening+span*.5);
      walls.box(cx,face,span,.297,base-.023,top,plaster);
      walls.box(cx,face,span,.454,base-.013,base+.303,sand);
      walls.box(cx,face,span,.527,base+.292,base+.356,ochre);
      const jamb=x+dir*opening;
      walls.box(jamb,face,.158,.466,base-.028,lintel+.07,cypress);
      walls.box(jamb,face,.237,.528,base-.02,base+.297,woodwork);
      walls.box(jamb,face,.244,.546,lintel-.22,lintel+.064,band);
      walls.box(jamb+dir*.127,face,.076,.428,base+.302,lintel-.203,woodwork);
      // The leaves are folded flat against the inside walls.
      if(span>opening+.29){
        const door=jamb+dir*(opening*.5+.114);
        for(let i=0;i<6;i++)walls.box(door+dir*(i-2.5)*opening/6,face-s*.219,
          opening/6-.011,.104,base+.039,lintel-.024,i%2?woodwork:wood);
        for(const y of [.23,.37,lintel-base-.34])walls.box(door,face-s*.294,opening,.061,base+y,base+y+.075,band);
      }
    }
    walls.box(x,face,opening*2,.294,lintel,top,plaster);
    walls.box(x,face,2*opening+.649,.542,lintel-.104,lintel+.114,woodwork);
    walls.box(x,face,2*opening+.861,.593,lintel+.10,lintel+.21,ochre);
    walls.box(x,face,2*opening+.094,.5,base,base+.063,wood);

    const wall=x+s*half,h=base+Math.min(2.62,top-base-.452);
    const count=Math.max(1,Math.floor(depth*.72)),bay=depth*2/count;
    const foot=base+.83,gap=Math.min(1.42,bay*.67);
    walls.box(wall,z,.3,depth*2,base-.025,foot,plaster);
    walls.box(wall,z,.437,depth*2,base,base+.32,sand);
    walls.box(wall,z,.31,depth*2,h,top,plaster);
    for(let i=0;i<count;i++){
      const cz=z+bay*(i+.5)-depth;
      for(const dir of [-1,1]){
        walls.box(wall,cz+dir*(bay+gap)*.25,.303,(bay-gap)*.5,foot,h,plaster);
        walls.box(wall,cz+dir*gap*.5,.402,.132,foot,h,cypress);
      }
      walls.box(wall,cz,.485,gap+.272,foot-.1,foot+.094,woodwork);
      walls.box(wall,cz,.474,gap+.416,h-.064,h+.131,woodwork);
      for(let j=-2;j<=2;j++)walls.box(wall,cz+j*gap/6,.066,.059,foot,h,wood);
    }
    walls.box(x,face,half*2+.36,.43,top-.264,top-.05,cypress);
    walls.box(wall,z,.467,depth*2,top-.298,top-.12,wood);
  }
  for(let n=-2;n<=2;n++)walls.box(x,z+depth*n*.392,2*half,.155,top-.174,top,cypress);
  // A low inlaid border in the plaster floor.
  walls.rim(x,z,half*1.52,depth*1.56,base+.001,.137,.016,woodwork);
  walls.rim(x,z,half*1.52-.435,depth*1.56-.435,base+.002,.059,.009,sand);
}

export function hall(walls,roofs,x,z,w,d,y,h,tiers=1,open=false) {
  const xw=w*.49,zd=d*.49;
  const variation=.805+.16*Math.sin(x*31+z*79);
  const garden=open&&x< -500,small=garden&&w<4.2;
  const enter=garden?!small:!open&&w>=7.8&&d>=6&&h>=3.48;
  const trim=[.57,.289,.112],slate=[.118,.071,.047];
  const height=y+h,platform=y+(garden?.50:.68);
  walls.box(x,z,w+1.24,d+1.24,y-.09,platform-.32,sand);
  walls.box(x,z,w+1.01,d+1.01,platform-.34,platform-.13,plaster);
  walls.box(x,z,w+1.26,d+1.26,platform-.14,platform,ochre);
  if(garden){
    walls.rim(x,z,w+1.14,d+1.14,platform-.303,.21,.062,trim);
    for(const dir of [-1,1]){
      const tx=x+dir*(w*.5+.65);
      for(let j=0;j<3;j++){
        walls.box(tx+dir*(.13+.266*j),z,.306,1.54,y-.04,platform-(j+1)*.123,sand);
      }
    }
  }
  if(enter){
    chamber(walls,x,z,w,d,platform,height,garden);
    const n=garden?3:4;
    for(const dir of [-1,1]){
      for(let i=0;i<n;i++){
        const tz=z+dir*(d*.5+.63+.291*(i+.5)),top=platform-(i+1)*(platform-y)/(n+1);
        walls.box(x,tz,garden?1.69:2.33,.307,y-.05,top,sand);
        walls.box(x,tz,garden?1.77:2.37,.324,top-.111,top+.011,ochre);
      }
    }
  }else if(!open||garden){
    const coreX=(garden?.43:.66)*w,coreZ=(garden?.487:.61)*d;
    const px=x+(garden?.081*w:0);
    walls.box(px,z,coreX,coreZ,platform-.04,height,plaster);
    walls.box(px,z,coreX+.29,coreZ+.29,platform-.02,platform+.37,sand);
    walls.rim(px,z,coreX+.23,coreZ+.23,platform+.36,.18,.087,ochre);
    for(const axis of [0,1])for(const dir of [-1,1]){
      const breadth=axis?coreX:coreZ,depth=axis?coreZ:coreX;
      const n=Math.max(1,Math.floor(breadth/2.54));
      for(let j=0;j<n;j++){
        const along=breadth*((j+.5)/n-.5);
        const door=j===Math.floor(n/2);
        const low=door?platform+.005:platform+.73;
        const top=height-(garden?.285:.54);
        const width=Math.min(door?1.27:.984,breadth/n*.62);
        const part=(offset,q,thick,span,a,b,col)=>{
          const away=dir*(depth*.5+q);
          const cx=px+(axis?along+offset:away),cz=z+(axis?away:along+offset);
          walls.box(cx,cz,axis?span:thick,axis?thick:span,a,b,col);
        };
        part(0,.082,.214,width+.205,low,top+.139,cypress);
        part(0,.192,.032,width,low+.042,top-.017,shadow);
        part(0,.127,.271,width+.38,top+.101,top+.194,trim);
        for(const s of [-1,1])part(s*width*.53,.184,.131,.103,low,top+.084,wood);
        if(door){
          part(0,.211,.039,.078,low,top,wood);
          part(0,.206,.041,width,low,low+.498,cypress);
          part(0,.22,.07,width+.12,low+.476,low+.538,trim);
        }else{
          part(0,.153,.213,width+.33,low-.065,low+.057,sand);
          if(garden)for(let k=-2;k<=2;k++)part(k*width*.172,.217,.049,.043,low,top,cypress);
        }
      }
    }
  }
  function pier(a,b){
    const span=open?.28:.307;
    const base=platform+.32;
    walls.box(a,b,span+.27,span+.27,platform-.04,platform+.13,sand);
    walls.prism(walls.rect(a,b,span+.213,span+.213,platform+.113),
      walls.rect(a,b,span+.084,span+.084,base),ochre);
    if(garden){
      // A faceted stone shaft on a square foot and a broad timber bracket.
      walls.turn(a,b,[[.207,base-.027],[.213,base+.048],[.176,base+.089],
        [.163,base+.161],[.142,height-.532],[.164,height-.48],[.184,height-.457],
        [.181,height-.409],[.228,height-.344]],sand,8);
      walls.box(a,b,.352,.352,base+.089,base+.15,trim);
      walls.box(a,b,.388,.388,height-.453,height-.416,cypress);
      walls.box(a,b,.474,.474,height-.36,height-.289,wood);
      walls.box(a,b,.603,.603,height-.29,height-.19,ochre);
      for(const s of [-1,1]){
        walls.beam([a,height-.28,b],[a+.485*s,height+.011,b],.158,.085,cypress);
        walls.beam([a,height-.28,b],[a,height+.011,b+.485*s],.158,.085,cypress);
      }
    }else{
      walls.box(a,b,span,span,base-.03,height-.244,open?sand:cypress);
      walls.box(a,b,span+.086,span+.086,base+.06,base+.19,ochre);
      walls.box(a,b,span+.145,span+.145,height-.41,height-.282,wood);
      walls.box(a,b,span+.256,span+.256,height-.291,height-.17,ochre);
    }
    walls.box(a,b,span+.514,span+.514,height-.195,height-.011,wood);
  }
  const nx=enter?2*Math.max(1,Math.round((w/2.86-1)*.5))+1:Math.max(2,Math.round(w/2.8)),nz=small?1:Math.max(2,Math.round(d/2.8));
  for (const dir of [-1,1]) {
    for(let i=0;i<=nx;i++)pier(x+xw*(2*i/nx-1),z+dir*zd);
    for(let j=1;j<nz;j++)pier(x+dir*xw,z+zd*(2*j/nz-1));
    if(!open){
      walls.box(x+dir*xw,z,.19,d,y+1.31,y+1.47,wood);
      if(enter){
        const run=(w-2.18)*.5;
        for(const s of [-1,1]){
          walls.box(x+s*(1.09+run*.5),z+dir*zd,run,.19,y+1.31,y+1.47,wood);
          walls.box(x+s*1.09,z+dir*zd,.17,.19,platform,y+1.53,cypress);
        }
      }else walls.box(x,z+dir*zd,w,.19,y+1.31,y+1.47,wood);
      for(let i=1;i<2*nz;i+=2){
        walls.box(x+dir*xw,z+d*(i/(2*nz)-.5),.138,.138,platform,y+1.37,wood);
      }
    }
    walls.box(x+dir*xw,z,.354,d+1.38,height-.129,height+.087,cypress);
    walls.box(x,z+dir*zd,w+1.38,.354,height-.129,height+.087,cypress);
    walls.box(x+dir*xw,z,.427,d+1.44,height+.055,height+.131,trim);
    walls.box(x,z+dir*zd,w+1.44,.427,height+.055,height+.131,trim);
  }
  let u=height+.23;
  for(let i=0;i<tiers;++i) {
    const eave=i===0?(garden?2.16:2.54):(small?.986:1.75);
    const spanX=w+eave,spanZ=d+eave;
    const hip=Math.min(spanX,spanZ)*(i===tiers-1?.485:small?.383:.258);
    const rise=(i===tiers-1?(garden?.431:.56):small?.39:.46)*hip;
    const capX=spanX-2*hip,capZ=spanZ-2*hip;
    walls.box(x,z,spanX-.37,spanZ-.37,u-.24,u-.09,slate);
    walls.box(x,z,spanX,spanZ,u-.10,u+.01,wood);
    walls.rim(x,z,spanX+.024,spanZ+.024,u-.067,.062,.047,trim);
    roofs.prism(roofs.rect(x,z,spanX,spanZ,u),roofs.rect(x,z,capX,capZ,u+rise),variation);
    for(const a of [-1,1])for(const b of [-1,1]) {
      const lo=[x+a*spanX*.5,u+.085,z+b*spanZ*.5];
      const hi=[x+a*capX*.5,u+rise+.09,z+b*capZ*.5];
      walls.beam(lo,hi,.218,.153,trim);
      walls.beam(lo,hi,.094,.084,ochre,0,.052);
    }
    if(garden){
      // Projecting rafter ends and rounded tile edges break the eave line.
      for(const dir of [-1,1])for(const axis of [0,1]){
        const edge=axis?spanX:spanZ;
        const count=Math.floor(edge/.246);
        for(let j=0;j<count;j++){
          const run=(j+.5)/count-.5;
          const point=(step,lift)=>{
            const away=dir*((axis?spanZ:spanX)*.5-step);
            return [x+(axis?edge*run:away),u+lift,z+(axis?away:edge*run)];
          };
          const stop=Math.min(hip-.018,(.5-Math.abs(run))*edge);
          if(j%2===0&&stop>.232){
            walls.beam(point(.636,-.103),point(.054,-.168),.115,.102,cypress);
            walls.beam(point(.177,-.168),point(.036,-.176),.079,.057,ochre);
          }
          if(stop>.094)walls.beam(point(-.034,.029),point(stop,stop*rise/hip+.035),
            .069,.051,j%3?trim:wood);
        }
      }
    }
    if(i===tiers-1) {
      walls.box(x,z,capX+.43,capZ+.43,u+rise-.045,u+rise+.13,wood);
      walls.box(x,z,capX+.25,capZ+.25,u+rise+.125,u+rise+.25,ochre);
      const top=u+rise+.25;
      const ends=Math.max(capX,capZ)>2.1?[-1,1]:[0];
      if(tiers>1||open)for(const e of ends) {
        const a=x+(capX>capZ?e*capX*.46:0),b=z+(capX>capZ?0:e*capZ*.46);
        const scale=garden?.62:1;
        walls.turn(a,b,[[.17,0],[.128,.134],[.182,.23],[.181,.31],
          [.102,.46],[.059,.64],[.022,.851]].map(([r,v])=>[r*scale,top+scale*v]),ochre,9);
      }
    }else{
      w=capX;d=capZ;
      const gap=small?.487:.89;
      walls.box(x,z,w,d,u+rise-.36,u+rise+gap-.074,plaster);
      walls.rim(x,z,w+.095,d+.095,u+rise+.102,.127,gap*.41,cypress);
      for(const dir of [-1,1]){
        for(let j=1;j<Math.ceil(w/.631);j++){
          walls.box(x+w*(j/Math.ceil(w/.631)-.5),z+dir*d/2,.095,.186,u+rise,u+rise+gap,wood);
        }
      }
      u+=rise+gap;
    }
  }
}

export function stairs(batch,points,w=3,rail=0.72,depth=1.6,treads=null) {
  for(let i=0;i<points.length-1;i++) {
    const a=points[i], b=points[i+1], dy=b[1]-a[1];
    const d=Math.hypot(b[0]-a[0],b[2]-a[2]);
    const n=Math.max(1,Math.min(Math.ceil(Math.abs(dy)/0.207),Math.floor(d/0.22)));
    batch.beam(a,b,w+0.34,depth,0.78,0,-0.16);
    for(let j=0;j<n;j++) {
      const p=blend(a,b,j/n),q=blend(a,b,(j+1)/n);
      p[1]=q[1]=Math.max(p[1],q[1]);
      batch.beam(p,q,w,0.48+Math.abs(dy)/n,1);
      if(treads&&Math.abs(dy)>.21)treads.stepCap(dy>0?p:q,dy>0?q:p,w-.076,sand);
    }
    if(rail) for(const side of [-1,1]) {
      const off=side*(w+0.12)*0.5;
      batch.beam(a,b,0.32,rail+0.5,0.9,off,rail);
      batch.beam(a,b,0.4,0.13,1.12,off,rail+0.06);
    }
    // Close only the outside wedge of a turn. A full-width block here
    // would cut across the last few treads of the preceding flight.
    if(i>0){
      const l=points[i-1],len=Math.hypot(a[0]-l[0],a[2]-l[2]);
      const turn=(a[0]-l[0])*(b[2]-a[2])-(a[2]-l[2])*(b[0]-a[0]);
      if(Math.abs(turn)>.0001){
        const off=-Math.sign(turn)*w*.5;
        const u=[a[0]-off*(a[2]-l[2])/len,a[1],a[2]+off*(a[0]-l[0])/len];
        const v=[a[0]-off*(b[2]-a[2])/d,a[1],a[2]+off*(b[0]-a[0])/d];
        const [p,q]=turn>0?[v,u]:[u,v];
        batch.face(a,p,q,null,.96);
        batch.face(p,[p[0],p[1]-depth,p[2]],[q[0],q[1]-depth,q[2]],q,.76);
      }
    }
  }
}

function summitLayout(trim) {
  const foundations=new Masonry(),walls=new Masonry(),roofs=new Masonry(),pool=new Masonry();
  for (const [i,p] of platforms.entries()){
    const [x,z,w,d,h]=p;
    if(i===10){
      // Cut through the platform. A full terrace here would put the player
      // on a stone floor only 28 cm below the middle of the water.
      const bw=summitBath.width,bd=summitBath.depth;
      for(const dir of [-1,1]){
        foundations.box(x+dir*(w+bw)*.25,z,(w-bw)*.5,d,h-10,h,.948);
        foundations.box(x,z+dir*(d+bd)*.25,bw,(d-bd)*.5,h-10,h,.958);
      }
      foundations.box(x,z,bw,bd,h-10,159.704,.43);
    }else foundations.terrace(...p);
    foundations.rim(x,z,w+0.63,d+0.63,h-1.42,0.64,0.21,1.17);
    foundations.rim(x,z,w+0.4,d+0.4,h-0.79,0.43,0.16,0.72);
    // A projecting cornice catches the low sun on the retaining faces.
    trim.rim(x,z,w+.59,d+.59,h-.515,.425,.175,[.77,.632,.49]);
    if(i===1||i===10||i===15)continue;
    const sign=x<0?-1:1;
    const n=Math.round(d/4),edge=x+sign*(w/2-0.24);
    foundations.box(edge,z,0.45,d,h-0.04,h+0.54,0.96);
    foundations.box(edge,z,0.59,d,h+0.53,h+0.67,1.16);
    for(let k=0;k<=n;k++){
      const cz=z+(k/n-0.5)*(d-0.6);
      foundations.box(edge,cz,0.65,0.64,h-0.05,h+0.95,0.8);
      foundations.box(edge,cz,0.83,0.82,h+0.92,h+1.09,1.23);
    }
  }
  foundations.terrace(-15,-13,10,6,176.3,9);
  foundations.terrace(-21,7.4,11,6,173.52,10);
  // A break in the northern parapet receives the top flight.
  foundations.box(-32.51,-56.5,.48,35.54,180.7,181.5);
  for(const [a,b] of [[-74.72,-69.19],[-66.13,-38.47]])
    foundations.box(6.51,(a+b)*.5,.48,b-a,180.7,181.5);
  for(const [a,b] of [[-32.75,-7.11],[-3.85,6.75]])
    foundations.box((a+b)*.5,-38.49,b-a,.48,180.7,181.5);
  for(const [a,b] of [[-32.75,-20.47],[-17.53,6.75]])
    foundations.box((a+b)*.5,-74.51,b-a,.48,180.7,181.5);
  foundations.box(-13,-37,32,3.8,170,178.1);
  foundations.box(-14,-15,28,5,167,174.8);
  foundations.box(22.14,1.25,20.72,.5,162.8,163.45);
  foundations.box(7.75,-7.42,.5,16.3,162.8,163.45);
  for(const s of [-1,1]){
    foundations.box(11+s*15.716,39,.57,13.07,156.4,157.16);
    for(const [a,b] of [[-5,-1.62],[1.27,27]])
      foundations.box((a+b)*.5,39+s*6.723,b-a,.57,156.4,157.16);
  }
  // The cut pool carries a static material for export and the same
  // wind and sky lighting as the other water surfaces in the viewer.
  foundations.rim(13,16,30.5,22,160.7,1.1,0.65);
  const bath=summitBath;
  const [a,b,c,d]=pool.rect(bath.x,bath.z,bath.width,bath.depth,bath.level);
  pool.face(a,d,c,b);
  foundations.rim(13,16,31.86,23.42,160.7,.677,.511,.893);
  trim.rim(13,16,34.02,25.5,160.647,.53,.229,[.67,.556,.42]);
  foundations.rim(13,16,33,24.5,160.7,0.63,0.27);
  // Light limestone coping over dark construction below the waterline.
  trim.rim(13,16,30.63,22.12,161.302,1.157,.143,[.82,.724,.561]);
  trim.rim(13,16,33.08,24.56,160.911,.722,.123,[.532,.419,.298]);
  for(let i=0;i<10;i++){
    const y=161.441-.147*i;
    trim.box(2.87,6.17+.491*i,3.91,.537,159.578,y,[.73,.659,.571]);
    trim.box(26.99-i*.506,19.72,.542,4.47,159.575,y,[.684,.612,.499]);
  }
  for(const a of [-1,1])for(const b of [-1,1]){
    const x=13+a*14.77,z=16+b*10.48;
    trim.box(x,z,1.46,1.45,161.411,161.66,[.757,.627,.549]);
    trim.turn(x,z,[[.463,161.63],[.462,161.813],[.376,161.86],[.351,162.17],
      [.56,162.38],[.52,162.48],[.407,162.405]],ochre,10);
  }
  // Narrow grass beds and curb courses break up the open courts.
  for(const [id,x,z,w,d] of beds){
    const y=platforms[id][4];
    foundations.box(x,z,w,d,y-.06,y+.239,[.289,.55,.171]);
    foundations.rim(x,z,w+.4,d+.4,y-.018,.23,.39,.86);
    trim.rim(x,z,w+.5,d+.5,y+.328,.26,.12,[.80,.704,.565]);
  }
  const flight=(points,width,rail,depth)=>stairs(foundations,points,width,rail,depth,trim);
  // Lateral stairs link the raised western residence to the lower courts.
  flight([[-22.75,180.7,-72.78],[-22.75,182,-71.04]],2.71,.55,2.7);
  foundations.terrace(7.92,-67.63,3.13,3.42,180.7,16);
  foundations.terrace(9.48,-40.58,3.88,2.94,167.9,10);
  flight([[7.92,180.7,-66],[8,174.78,-55],[8.27,174.78,-52.7],[9.4,167.9,-42]],2.16,.52,15);
  flight([[2.6,176.8,-33.15],[4.51,171.06,-24.063],[6.71,171.06,-24.063],[10.49,165.1,-33.8]],2.08,.44,11);
  flight([[13.2,167.9,-38.82],[13.2,165.1,-34.24]],2.23,.37,4);
  flight([[15.31,165.1,-16.91],[15.31,162.8,-13.21]],2.36,.42,4);
  flight([[9.52,162.8,2.17],[9.52,161.449,5.08]],2.43,.44,4);
  // Outer walks remain clear of the occupied rooms. Place every descending
  // flight beyond its upper bench so the nosings are exposed and reversible.
  flight([[-13,182,-44.845],[-13,180.7,-42.33]],3.06,.38,3.8);
  flight([[-5.48,180.7,-38.09],[-5.48,176.8,-31.12]],2.56,.38,5.08);
  flight([[-5.48,176.8,-14.34],[-5.48,173.7,-8.51]],2.57,.412,4.27);
  flight([[-9.32,173.7,7.16],[-9.32,170.8,12.58]],2.63,.37,8.65);
  foundations.terrace(-10.44,14.01,5.28,3.14,170.8,8.35);
  flight([[-9.32,170.8,15.73],[-9.32,167.1,22.58]],2.62,.39,9);
  foundations.terrace(-9.86,33.48,5.39,22.11,167.1,12.18);
  foundations.terrace(-13.54,33.78,4.86,3.72,167.1,6.42);
  flight([[-10.15,167.1,44.72],[-10.15,163.3,52.13]],2.52,.41,12);
  foundations.terrace(-11.82,57.78,6.11,11.38,163.3,12.65);
  flight([[-10.1,163.3,63.61],[-10.1,156.5,73.24],[-6.3,148.5,82.08]],2.66,.47,8);

  // The return stair runs south of the bath and meets the open audience hall.
  flight([[-.23,160.7,29.67],[-.23,156.4,37.46]],1.82,.4,8);
  flight([[-.17,156.4,46.67],[-.17,154.1,50.77]],2.16,.41,4.51);
  flight([[12.21,154.1,61.67],[12.21,151.2,66.84]],2.56,.4,6);
  flight([[-3.72,151.2,75.16],[-3.72,148.5,80.15]],2.14,.42,5);
  // Back the west promenade with stepped masonry down to bedrock.
  // Descend alongside the pool so both flights can have usable treads.
  for(const [x,z,w,d,y] of [
    [-9.24,17.92,6.32,22.94,166.73],[-9.12,12.85,6.23,12.93,168.23],
    [-9.23,9.8,6.22,6.38,170.63],[-5.15,9.35,2.55,5.03,170.66]
  ]){
    foundations.terrace(x,z,w,d,y,y-155.4);
    trim.rim(x,z,w+.413,d+.413,y-.43,.368,.13,[.71,.602,.495]);
  }
  for(const z of [8.68,13.2,17.9,22.6,27.56]){
    const y=z<13?170.32:z<21?167.94:166.78;
    foundations.box(-6.11,z,.55,.72,159,y,.92);
    trim.box(-6.06,z,.674,.91,y-.42,y-.103,[.707,.595,.482]);
  }
  // Support the corner where the high court meets the first landing.
  foundations.terrace(-4.95,5.88,2.67,3.24,163.82,8.93);
  foundations.box(-.04,1.95,5.04,.43,162.66,163.41,.88);
  trim.box(-.04,1.95,5.22,.55,163.39,163.56,[.761,.65,.496]);
  foundations.terrace(-6.19,14.01,5.36,2.63,170.8,10.05);
  // Extend the overlook north of the walking line, between the two
  // flights. The stone seat and canopy occupy this recess.
  foundations.box(-5.76,11.382,4.27,2.72,160.61,170.38);
  foundations.box(-5.76,11.2975,4.47,2.475,170.32,170.8);
  foundations.box(-5.78,10.27,4.36,.41,170.8,171.45);
  flight([[-4.9,170.8,15.48],[-4.9,165.48,22.64],
    [-4.9,165.48,23.58],[-4.9,160.72,29.47]],1.89,.401,12.83);
  for(const p of [
    [-14,-58,15,19,182,5.9,2],[-28,-58,5.7,21,180.74,4.1],
    [1,-58,6,17,180.74,3.7],[-8.02,-69.83,7.97,1.74,182.02,2.69,1,true],
    [-17,-27,18,11,176.8,4.7],[-20,-4,12,11,173.72,4.4,2],
    [-24,18,13,14,170.82,4.1],[-25,42,11,12,167.13,4.9],
    [-23,61,8,10,163.3,4.1],[20,-50,10,14,167.9,4.7],
    [23,-24,14,6,165.12,3.5],[21,-7,8,7,162.8,3.7],
    [7,55,15,6,154.1,3.6],[2,78,7,5,148.5,3.2],
    [-15,-13,7.6,3.6,176.3,2.9],[-21,7.4,8.4,3.8,173.52,3.3],
    [11,38,19,7,156.4,4.1,1,true]
  ]) hall(walls,roofs,...p);
  return {foundations:foundations.finish(true),walls:walls.finish('plaster'),roofs:roofs.finish('tile'),pool:pool.finish()};
}

export function approach(rock,carved=new Masonry()) {
  const route=new Masonry(),lion=new Masonry(),stairsAbove=new Masonry();
  const ray=new Raycaster();
  const hit=(p,v)=>{
    ray.set(new Vector3(...p),new Vector3(...v));
    const hits=ray.intersectObject(rock,false);
    if(!hits.length) throw Error('Route missed the rock at '+p);
    return hits[0].point;
  };
  const path=[
    [-198,1.3,0],[-178,8.2,0],[-154,20.8,10],[-133,32.4,25],
    [-115,43.7,32],[-100,58.4,40],[-79,67.8,43],[-71,69.4,47],[-64,70.4,47]
  ];
  for (const p of path) p[1]=Math.max(hill(p[0],p[2])+1.35,p[1]);
  // Three flights clear the slope at the foot of the rock. The landings
  // correspond to a series of low walled terraces among leaning blocks.
  path[0][1]=1.297;path[path.length-2][1]=70.4;
  path.splice(1,0,[-193.39,3.54,0],[-190.74,3.54,0],[-186.28,5.759,0],[-183.02,5.759,0]);
  stairs(route,path,4,0.75,7.7,carved);
  for (let i=path.length-3;i<path.length-1;i++)route.beam(path[i],path[i+1],4.15,10.6,.77,0,-.51);
  for(const [x,y,z,half] of [[-198,1.31,0,8.52],[-193.43,3.58,0,10.63],
    [-186.33,5.81,0,9.82],[-178.26,8.19,0,11.31]]){
    for(const dir of [-1,1]){
      const arm=half-2.27;
      route.box(x+1.24,z+dir*(2.27+arm*.5),2.73,arm,y-4.1,y-.2,.73);
      carved.box(x+1.23,z+dir*(2.27+arm*.5),2.85,arm+.21,y-.217,y-.066,[.73,.63,.54]);
      for(let j=0;j<4;j++){
        const w=arm/4;
        const x1=x-.22+j*.011;
        const zz=z+dir*(2.29+w*(j+.5));
        carved.box(x1,zz,.52,w-.01,y-1.42,y-.27,[.426,.378,.333]);
        carved.box(x1,zz,.72,w+.017,y-.29,y+.127,[.68,.64,.59]);
      }
    }
  }
  route.terrace(-65,47,10,10,70.4,11);
  for(const s of [-1,1]) {
    route.box(-65,47+3.45*s,5.1,2.8,70.4,77.9);
    route.box(-65,47+3.51*s,5.6,3,70.4,71.93,0.89);
    route.box(-65,47+3.45*s,5.5,3.15,76.8,77.34,1.08);
  }
  route.box(-65,47,5.5,10,77.73,78.66);
  route.box(-65,47,5.7,10.28,78.6,79.18,1.1);
  route.box(-65,47,4.75,9.1,79.1,80.58,0.92);
  route.prism(route.rect(-65,47,5.4,10.1,80.55),route.rect(-65,47,2.8,7.5,82.05),0.94);
  // Along the approach, divide the broad masonry into capped piers and
  // a slightly recessed entrance. Leave the centreline clear.
  for(const s of [-1,1]) {
    const z=47+s*2.15;
    route.box(-67.58,z,0.72,0.73,70.45,77.69,[0.88,0.78,0.64]);
    route.box(-67.59,z,0.98,0.95,70.44,71.64,0.84);
    route.box(-67.59,z,1.03,1.13,76.66,77.22,1.28);
    route.box(-67.5,z+s*1.95,0.56,0.98,71.66,76.86,0.67);
    route.box(-67.9,z+s*1.85,0.89,1.2,77.03,77.47,1.31);
    route.turn(-66.73,47+4.31*s,[[0.44,79],[0.33,80.03],[0.48,80.17],[0.18,80.61],[0.04,81.29]],1.24,8);
  }
  route.box(-67.75,47,0.74,5.52,77.01,77.8,0.84);
  route.box(-67.77,47,0.92,5.71,77.8,78.02,1.19);
  // The posts follow the stair slope. Wider corner buttresses pick out
  // changes in direction among the boulders when seen from the garden.
  for(let i=1;i<path.length-1;i++){
    const a=path[i-1],b=path[i];
    const dx=b[0]-a[0],dz=b[2]-a[2],len=Math.hypot(dx,dz);
    const count=Math.max(1,Math.round(len/6.1));
    for(let j=0;j<count;j++){
      const [x,y,z]=blend(a,b,j/count);
      const w=j?.568:.934;
      for(const s of [-1,1]){
        const px=x-s*dz*2.174/len,pz=z+s*dx*2.174/len;
        route.box(px,pz,w,w,y-1.6,y+1.12,[.74,.64,.48]);
        carved.box(px,pz,w+.19,w+.19,y+.929,y+1.102,sand);
        carved.box(px,pz,w+.066,w+.066,y+1.094,y+1.301,plaster);
        if(!j)carved.prism(carved.rect(px,pz,w,w,y+1.293),
          carved.rect(px,pz,w*.58,w*.58,y+1.678),sand);
      }
    }
  }
  for(const s of [-1,1]){
    const z=47+s*2.413;
    carved.box(-67.994,z,.275,.45,71.59,76.73,sand);
    carved.box(-68.029,z,.38,.84,71.24,71.83,plaster);
    carved.box(-68.02,z,.34,.81,76.33,76.695,ochre);
    carved.box(-68.146,z,.44,1.144,76.68,77.06,sand);
    carved.box(-68,z+s*1.72,.56,.47,71.46,77.16,wood);
  }
  carved.box(-68.154,47,.424,5.84,77.388,77.69,cypress);
  carved.box(-68.08,47,.336,6.21,77.683,77.925,plaster);
  for(let j=-4;j<=4;j++)carved.box(-67.98,47+j*.643,.33,.31,77.91,78.271,sand);
  // Follow the rock itself. Keep the unexcavated parts of the boulder trail schematic.
  const gallery=[[-60.85,70.453,46.94]];
  for(let i=0;i<=26;i++) {
    const z=42-i*4, h=72.6+i*0.97;
    const px=Math.min(...[-1,0,1.8].map(t=>hit([-160,h+t,z],[1,0,0]).x));
    gallery.push([px-2.82,h,z]);
  }
  for(const [z,h] of [[-66,99.2],[-70,101],[-74,103],[-78,105.5],[-82,108],[-86,110]]) {
    gallery.push([hit([-160,h,z],[1,0,0]).x-2.75,h,z]);
  }
  // A fan of inward rays fits the changing normal at the northwest corner.
  // Check two elevations above the tread so a projecting lip cannot cut into it.
  for(const [h,theta] of [[112,0.37],[114,0.61],[115.5,0.83],[116.8,1.04],[118.3,1.3],[119.3,1.58]]){
    const dx=Math.cos(theta),dz=Math.sin(theta);
    const reach=Math.max(...[0,1.3,2.4].map(dy=>{
      const p=hit([-20-dx*60,h+dy,-85-dz*60],[dx,0,dz]);
      return Math.hypot(p.x+20,p.z+85);
    }));
    gallery.push([-20-dx*(reach+2.28),h,-85-dz*(reach+2.28)]);
  }
  gallery.push([-14.5,120.17,-99.5]);
  const smooth=gallery.map((p,i)=>{
    if(i===0||i===gallery.length-1)return p;
    const [x,y,z]=blend(p,blend(gallery[i-1],gallery[i+1],0.5),0.65);
    return [i>=34?x:Math.min(x,p[0]),y,z];
  });
  // An integrated retaining course and continuous coping cross the northwest turn.
  // Local right is the exposed side of this northbound, then eastbound path.
  const sides=smooth.map((p,i)=>{
    // The final joint lands square against the straight terrace edge.
    if(i===smooth.length-1)return [0,-1];
    const a=smooth[Math.max(0,i-1)], b=smooth[Math.min(i+1,smooth.length-1)];
    const dx=b[0]-a[0],dz=b[2]-a[2],d=Math.hypot(dx,dz);
    return [dz/d,-dx/d];
  });
  for(let i=1;i<smooth.length;i++) {
    const point=(j,w,h)=>[smooth[j][0]+w*sides[j][0],smooth[j][1]+h,smooth[j][2]+w*sides[j][1]];
    const start=(w,h)=>i===1?blend(point(0,w,h),point(1,w,h),.37):point(i-1,w,h);
    const slab=(lo,hi,width,inner,k)=>{
      const row=h=>[inner>0?start(width,h):point(i-1,width,h),point(i,width,h),
        point(i,inner,h),inner>0?start(inner,h):point(i-1,inner,h)];
      route.prism(row(lo),row(hi),k);
    };
    // In the northwest bend the inward normals converge. A single
    // diagonal spanning the whole support can pierce the flight above.
    // Keep the deep anchor low and divide the deck at each riser.
    slab(-5.4,-1.34,1.61,i>=32?-6.65:-9,.62);
    slab(-1.59,-.832,1.62,-3.32,.741);
    slab(-1.236,-.894,1.82,-3.34,.83);
    // Fitted slabs sit on the sloping structural bed. Both edges follow
    // the same turn as the parapet so adjoining flights meet on a mitre.
    const bottom=smooth[i-1][1],rise=smooth[i][1]-bottom;
    const steps=Math.max(1,Math.ceil(rise/.173));
    for(let j=0;j<steps;j++){
      const rowAt=(q,h)=>[1.82,-3.314].map(u=>blend(point(i-1,u,h),point(i,u,h),q));
      const layer=h=>{
        const a=rowAt(j/steps,h),b=rowAt((j+1)/steps,h);
        return [a[0],b[0],b[1],a[1]];
      };
      route.prism(layer(-.921),layer(-.028),.676);
      const section=i*23+j;
      const seams=[1.17,.029+.281*Math.sin(section*10.48),-1.39+.231*Math.sin(section*4.622),-3.27];
      const y=bottom+rise*(j+1)/steps+.018;
      for(let k=0;k<3;k++){
        const w=seams[k]-.006,inset=seams[k+1]+.006;
        const t=(j+.008)/steps,end=(j+.993)/steps;
        const at=(u,ratio,h)=>{
          const a=blend(point(i-1,u,0),point(i,u,0),ratio);
          return [a[0],h,a[2]];
        };
        const before=carved.positions.length/3;
        const level=y+.002*Math.sin(section+k*1.632);
        const row=(dy,lip=0)=>[at(w-lip,t+.031*lip,level+dy),at(w-lip,end-.031*lip,level+dy),
          at(inset+lip,end-.031*lip,level+dy),at(inset+lip,t+.031*lip,level+dy)];
        const c=.758+.121*Math.sin(k*2.813+section*13.486);
        const tone=[c,c*.848,c*.665];
        carved.prism(row(-rise/steps-.048),row(-.014),tone.map(v=>v*.691));
        carved.prism(row(-.017),row(0,.012),tone);
        const u=(w+inset)*.5;
        const [cx,,cz]=at(u,(t+end)*.5,0);
        carved.slabs.push([before,carved.positions.length/3,cx,cz,
          section*3.1+k*.734,k*7.31,section*.372]);
      }
    }
    slab(-.13,2.137,1.76,1.18,[1.03,.93,.66]);
    slab(2.07,2.194,1.86,1.174,1.12);
    slab(-1.037,-.834,1.854,-2.14,.86);
    // The warm plaster turns over the lip in a continuous quarter
    // round. Only the reverse side of the wall exposes the brickwork.
    const begin=carved.positions.length/3;
    const lime=[.986,.639,.289];
    const bands=[[1.155,-.027],[1.155,.187],[1.147,.21],[1.139,.237],
      [1.146,.267],[1.146,1.963],[1.137,1.979],[1.137,2.015],
      [1.109,2.031],[1.1,2.048],[1.102,2.158],[1.109,2.189],
      [1.131,2.224],[1.173,2.248],[1.214,2.256],[1.824,2.256],
      [1.877,2.23],[1.896,2.196],[1.896,2.133]];
    for(let k=1;k<bands.length;k++){
      const [u,h]=bands[k-1],[v,t]=bands[k];
      const tint=k===1?[.65,.304,.104]:k===4||k===6?[.741,.379,.096]:
        k===7?[.847,.429,.106]:lime;
      carved.face(start(u,h),point(i,u,h),point(i,v,t),start(v,t),tint);
    }
    carved.burnished.push([begin,bands.map(([,h])=>h)]);
    if(i===1||i===smooth.length-1){
      const cap=i===1?start:(w,h)=>point(i,w,h);
      // The lip overhangs its base. Triangulate the concave end profile
      // in the plane of the cut so every fold has a proper end face.
      const profile=[...bands,[1.76,2.117],[1.76,-.027]];
      const section=profile.map(([u,h])=>new Vector2(u,h));
      for(const [a,b,c] of ShapeUtils.triangulateShape(section,[])){
        const l=i===1?c:b,r=i===1?b:c;
        carved.face(cap(...profile[a]),cap(...profile[l]),cap(...profile[r]),null,[.844,.512,.227]);
      }
    }
    if(i%2===0&&i!==smooth.length-1){
      const [x,y,z]=point(i,1.71,0);
      route.box(x,z,.58,.574,y-2.25,y+1.98,.758);
      carved.box(x,z,.636,.632,y+2.01,y+2.327,plaster);
    }
  }

  // The forepaws survive. The opening, cornices and stair are interpretive.
  lion.terrace(1,-125.6,32,64,120.15,10.8);
  for(const x of [-14.75,16.75]) lion.box(x,-130,0.55,55.3,120.15,121.06);
  lion.box(1,-157.3,32,0.55,120.15,121.06);
  // Return the parapet along the open edge at the back of the terrace.
  lion.box(1,-93.83,31.9,.61,120.08,121.11);
  for(let i=0;i<17;i++){
    const x=1+(i-8)*1.878;
    carved.box(x,-93.83,1.869,.716,121.089,121.22,[.79,.673,.512]);
    if(i%4===0){
      lion.box(x,-93.83,.744,.864,120.164,121.54,.927);
      carved.box(x,-93.83,.857,.977,121.53,121.684,plaster);
    }
  }
  for (const s of [-1,1]) {
    const x=1+s*6.6;
    lion.prism(lion.rect(x,-104.65,10,8.7,120.1),lion.rect(x,-104.12,8,7.23,128.8),0.89);
    lion.box(1+s*3.4,-104.6,3.6,7.8,120.15,133.7,0.94);
    carved.paw(1+s*5.312,-115.89,s);
  }
  lion.box(1,-104.7,10.5,8.1,131.7,134.5);
  lion.box(1,-104.6,11,8.8,134.5,135.02,1.09);
  // Inlaid approach across the terrace. Stagger block joints in alternating
  // rows and break up the repeating wall texture along the low parapets.
  for(let i=0;i<19;++i){
    const zz=-155.6+i*1.98;
    for(let j=0;j<3;j++){
      const tone=.78+.12*Math.sin(i*42.18+j*9.5);
      const warm=[tone,tone*.94,tone*.79];
      lion.box(1+(j-1)*1.48,zz,1.464,1.966,120.13,120.217,warm);
    }
    for(const dir of [-1,1]){
      lion.box(1+dir*2.39,zz,.33,1.966,120.13,120.26,[.71,.56,.45]);
    }
  }
  for(const s of [-1,1]){
    for(let i=0;i<9;i++){
      const zz=-156.63+i*6.38;
      const x=1+s*15.46;
      lion.box(x,zz,1.13,1.35,120.08,121.31,.86);
      lion.box(x,zz,1.32,1.59,121.29,121.5,1.14);
    }
    for(const z of lampRows){
      lion.box(1+s*11.35,z,3.8,6.52,120.1,120.59,.66);
      lion.box(1+s*11.35,z,3.29,6.03,120.55,120.76,.92);
      lion.box(1+s*11.35,z,2.52,5.23,120.74,120.94,.76);
      const x=1+s*3.54;
      lion.box(x,z,1.04,1.06,120.07,120.52,.98);
      carved.turn(x,z,[[.47,120.48],[.468,120.639],[.438,120.67],[.29,120.773],
        [.307,120.794],[.306,120.83],[.27,120.854],[.214,121.269],[.256,121.298],
        [.251,121.343],[.209,121.359],[.249,121.534],[.337,121.659],[.441,121.724],
        [.487,121.852],[.489,121.895],[.33,121.99],[.53,122.11],[.527,122.139],
        [.456,122.162],[.59,122.303],[.578,122.33]],.95,20);
      for(let j=0;j<16;j++){
        const a=j*Math.PI/8;
        const leaf=(angle,r,y)=>[x+r*Math.cos(angle),y,z+r*Math.sin(angle)];
        const tip=leaf(a,.49,121.869),toe=leaf(a,.248,121.532);
        const left=leaf(a-.18,.442,121.72),right=leaf(a+.18,.442,121.72);
        const ridge=leaf(a,.531,121.736);
        carved.face(toe,left,ridge,null,.82);
        carved.face(left,tip,ridge,null,1.116);
        carved.face(ridge,tip,right,null,1.03);
        carved.face(ridge,right,toe,null,.84);
      }
    }
    const x=1+s*2.48;
    lion.prism(lion.rect(x,-108.15,2.088,2.624,120.13),lion.rect(x,-108.37,1.67,1.82,125.45),.709);
    carved.box(x,-108.44,1.805,1.954,124.82,125.22,sand);
    lion.box(x,-108.53,1.53,1.24,124.91,131.55,.76);
    lion.box(x,-108.86,1.17,.71,125.23,130.75,[.94,.85,.67]);
    lion.box(x,-108.8,1.67,1.24,130.65,131.16,1.27);
    lion.box(x,-108.67,1.99,1.59,131.15,131.64,.88);
    lion.box(1+s*4.74,-106.14,1.68,6.4,125.94,132.54,.8);
    lion.prism(lion.rect(1+s*4.74,-107.38,2.1,4.4,122.91),
      lion.rect(1+s*4.74,-106.33,1.996,6.39,126.58),.83);
    carved.box(1+s*4.74,-106.35,1.95,6.39,126.23,126.77,sand);
    lion.box(1+s*4.74,-106.16,1.99,6.68,132.46,132.91,1.09);
    lion.turn(1+s*4.28,-106.6,[[.866,134.56],[.83,135.37],[.61,135.61],
      [.57,135.97],[.7,136.09],[.65,136.27],[.29,136.93],[.14,137.51]],1.15,12);
  }
  lion.box(1,-108.44,7.44,2.16,131.47,132.05,.68);
  lion.box(1,-108.56,7.92,2.36,131.98,132.43,[.97,.91,.77]);
  lion.box(1,-108.48,7.55,1.89,132.44,133.91,.92);
  for(let i=-4;i<=4;++i){
    lion.box(1+i*.84,-109.51,.49,.43,133.02,133.61,1.14);
  }
  lion.box(1,-108.1,11.44,3.46,133.91,134.37,1.07);
  lion.box(1,-105,10.36,8.35,135.01,135.44,.76);
  lion.prism(lion.rect(1,-105.9,8.52,6.91,135.38),lion.rect(1,-105.2,6.73,5.08,136.73),.88);
  lion.box(1,-105.2,6.91,5.31,136.65,137.05,1.15);

  for(const dir of [-1,1]){
    const x=1+dir*2.39;
    carved.box(x,-109.271,.444,.244,125.58,130.877,sand);
    carved.box(x,-109.232,.784,.436,125.46,125.848,plaster);
    carved.box(x,-109.242,.801,.43,130.404,130.722,ochre);
    carved.box(x,-109.228,1.483,.467,130.704,131.066,sand);
    carved.box(1+dir*4.74,-109.39,1.102,.218,128.75,132.14,wood);
    carved.box(1+dir*4.74,-109.488,.68,.119,129.122,131.854,cypress);
  }
  // Wick cups sit on the rim, clear of the line of sight from below.
  for(const [x,z]of northBowls){
    carved.turn(x,z,[[.448,122.33],[.488,122.41],[.529,122.438],[.554,122.481],
      [.625,122.562],[.64,122.597],[.631,122.628],[.552,122.645],
      [.503,122.614],[.434,122.51]],ochre,25);
    carved.turn(x,z,[[.475,122.544],[.483,122.58]],[.129,.068,.024],25);
    carved.turn(x,z,[[.625,122.565],[.647,122.585],[.645,122.61],[.626,122.621]],
      [1,.703,.29],25,false);
  }
  for(const [x,y,z]of northWicks){
    carved.turn(x,z,[[.039,y-.068],[.073,y-.032],[.074,y-.026],[.061,y-.028]],ochre,9);
    carved.turn(x,z,[[.021,y-.032],[.015,y]],[.084,.044,.023],7);
  }
  carved.box(1,-109.571,7.83,.412,131.78,131.975,wood);
  carved.box(1,-109.682,8.29,.34,132.19,132.535,plaster);
  carved.box(1,-109.595,9.43,.433,133.711,133.906,sand);

  const foreStair=[[1,120.2,-117.8],[1,126,-106.5],[1,127.6,-102]];
  stairs(lion,foreStair,2.75,.76,5);
  for(const side of [-1,1]){
    for(let i=1;i<foreStair.length;i++)carved.beam(foreStair[i-1],foreStair[i],.406,.156,
      [.78,.74,.671],side*1.435,.841);
  }
  for(let i=1;i<foreStair.length;i++){
    const a=foreStair[i-1],b=foreStair[i];
    const n=Math.ceil((b[1]-a[1])/.207);
    for(let j=0;j<n;j++){
      const p=blend(a,b,j/n),q=blend(a,b,(j+1)/n);
      p[1]=q[1]=q[1]+.027;
      carved.stepCap(p,q,2.62,[.772,.689,.583],0);
    }
  }
  // Three transverse flights occupy two distinct lanes. The landings,
  // brackets and guard rails leave room to turn in front of the rock.
  const ascent=[
    [1,127.6,-102],[1,128.81,-99.62],[1,128.81,-98.43],[-.17,128.81,-98.43],
    [-20.18,141.9,-98.43],[-21.45,141.9,-98.43],[-21.45,141.9,-101.27],
    [-20.18,141.9,-101.27],[7.38,156.5,-101.27],[8.65,156.5,-101.27],
    [8.65,156.5,-98.53],[7.38,156.5,-98.53],[-17.77,171.14,-98.53],
    [-19,171.14,-98.53],[-19,171.14,-94.5],[-19,176.8,-84.8],
    [-19,180.7,-76.05],[-19,180.7,-73.25]
  ];
  const pale=[.816,.705,.538],woodTone=[.328,.176,.092];
  function balustrade(a,b,side){
    const len=Math.hypot(a[0]-b[0],a[2]-b[2]),n=Math.max(1,Math.ceil(len/2.02));
    stairsAbove.beam(a,b,.284,.584,.89,side,.342);
    carved.beam(a,b,.301,.104,pale,side,.401);
    carved.beam(a,b,.169,.158,woodTone,side,1.076);
    for(let i=0;i<=n;i++){
      const [x,y,z]=blend(a,b,i/n);
      const px=x-side*(b[2]-a[2])/len,pz=z+side*(b[0]-a[0])/len;
      stairsAbove.box(px,pz,.218,.221,y+.369,y+1.123,.92);
      carved.box(px,pz,.296,.294,y+1.077,y+1.203,pale);
      carved.box(px,pz,.251,.248,y+.46,y+.535,pale);
    }
  }
  for(const [i,j] of [[0,1],[3,4],[7,8],[11,12],[14,15],[15,16]]){
    const a=ascent[i],b=ascent[j];
    const d=Math.hypot(b[0]-a[0],b[2]-a[2]);
    const n=Math.max(1,Math.ceil((b[1]-a[1])/.193));
    stairsAbove.beam(a,b,2.58,1.09,.75,0,-.081);
    stairsAbove.beam(a,b,2.71,.14,1.08,0,-.79);
    for(let k=0;k<n;k++){
      const l=blend(a,b,k/n),r=blend(a,b,(k+1)/n);
      l[1]=r[1];
      stairsAbove.beam(l,r,2.26,.473,.87);
      carved.stepCap(l,r,2.174,pale,.013);
    }
    for(const dir of [-1,1])balustrade(a,b,dir*1.122);
    // Individual corbels anchor the flight to the cliff on its south side.
    if(a[0]!==b[0]){
      const slots=Math.ceil(d/2.77);
      for(let k=0;k<slots;k++){
        const [x,y,z]=blend(a,b,(k+.5)/slots);
        // The returning lane clears the approaching flight below. Its first
        // two brackets bear on the outside stringer beside the landing.
        const back=i===7&&k<2?-100.02:hit([x,y-1.6,-190],[0,0,1]).z+1;
        const beam=[x,y-1.17,z-1.31],end=[x,y-1.17,back];
        stairsAbove.beam(beam,end,.49,.5,.75);
        carved.beam(beam,end,.527,.17,pale,0,-.15);
        stairsAbove.beam([x,y-1.68,z-.83],[x,y-4.1,back],.56,.663,.8);
      }
    }
  }
  function platform(x,z,w,d,y){
    stairsAbove.box(x,z,w,d,y-1.336,y-.08,.804);
    stairsAbove.box(x,z,w+.14,d+.09,y-.746,y-.55,1.16);
    carved.box(x,z,w+.05,d+.05,y-.147,y,pale);
  }
  platform(1,-98.48,2.57,2.52,128.81);
  platform(-21.51,-99.85,2.67,5.51,141.9);
  platform(8.7,-99.9,2.68,5.48,156.5);
  platform(-19,-97.16,2.59,5.4,171.14);
  platform(-19,-74.7,2.61,2.83,180.7);
  for(const [x,z,z1,y,over] of [[-21.51,-102.4,-97.29,141.9,-1],[8.7,-102.4,-97.4,156.5,1]]){
    balustrade([x+over*1.16,y,z],[x+over*1.16,y,z1],0);
    for(const depth of [z,z1])balustrade([x+over*1.16,y,depth],[x-over*1.2,y,depth],0);
    const rear=hit([x,y-1,-190],[0,0,1]).z+1;
    for(const dir of [-1,1]){
      const u=x+dir*.903;
      stairsAbove.beam([u,y-1.331,z],[u,y-1.331,rear],.62,.45,.73);
      stairsAbove.beam([u,y-1.64,z+.39],[u,y-5.01,rear],.58,.78,.84);
    }
  }
  balustrade([2.112,128.81,-99.62],[2.112,128.81,-97.31],0);
  balustrade([2.112,128.81,-97.31],[-.17,128.81,-97.31],0);
  balustrade([-20.122,171.14,-99.65],[-17.77,171.14,-99.65],0);
  balustrade([-20.122,171.14,-99.65],[-20.122,171.14,-94.5],0);
  balustrade([-17.878,171.14,-97.41],[-17.878,171.14,-94.5],0);
  return {path:route.finish(true),gate:lion.finish(true),upper:stairsAbove.finish(true),carvings:carved.finish('plaster'),centrelines:{ascent,path,gallery:smooth}};
}

export function architecture(rock) {
  const trim=new Masonry();
  return {...summitLayout(trim),...approach(rock,trim)};
}
