import {
  BufferGeometry,Float32BufferAttribute,DynamicDrawUsage,Sphere,Vector3
} from 'three';

const {cos,sin,PI,abs,min,max,sqrt,hypot}=Math;
const ivory=[.82,.819,.786],white=[.954,.938,.876],ash=[.554,.581,.585];
const black=[.008,.011,.014],slate=[.023,.031,.033],gold=[.768,.53,.066];
const mix=(a,b,t)=>a+(b-a)*t;
const blend=(a,b,t)=>a.map((c,i)=>mix(c,b[i],t));

// One indexed surface per bird. Resting feathers are swept back over the
// flanks. In flight the same vanes open into a fan from elbow to wrist.
// The neck and legs have their own joints, independent of the wingbeat.
// Local +X is the bill, +Y is up. Units are metres.
export function egretShape(){
  const pos=[],rgb=[],index=[],open=[],calls=[];
  function vertex(x,y,z,c,k=1){
    pos.push(x,y,z);rgb.push(c[0]*k,c[1]*k,c[2]*k);
  }
  function grid(n,m,point,ring=false){
    const base=pos.length/3,cols=ring?m:m+1;
    for(let i=0;i<=n;i++)for(let j=0;j<cols;j++){
      point(i/n,j/m,i,j);
      if(i===n||j===m)continue;
      const a=base+i*cols+j,b=base+i*cols+(j+1)%cols;
      index.push(a,b,b+cols,a,b+cols,a+cols);
    }
  }
  // Loft cross sections along the spine. The colour falloff under the
  // belly also shades the overlap of the folded scapular feathers.
  function loft(rows,m=14){
    const n=rows.length-1,interval=m>12?3:1;
    grid(n*interval,m,(_,s,i)=>{
      const k=min(n-1,Math.floor(i/interval)),t=i/interval-k;
      const a=rows[max(k-1,0)],b=rows[k],d=rows[k+1],e=rows[min(k+2,n)];
      const h=j=>b[j]+.5*t*(d[j]-a[j]+t*(2*a[j]-5*b[j]+4*d[j]-e[j]+t*(-a[j]+3*b[j]-3*d[j]+e[j])));
      const x=h(0),y=h(1),ry=h(2),rz=h(3),c=blend(b[4],d[4],t),z=b[5]||0,u=cos(2*PI*s);
      vertex(x,y+ry*u,z+rz*sin(2*PI*s),c,.902+.098*u);
    },true);
  }
  function pearl(x,y,z,rx,ry,rz,c,n=8){
    grid(n,n+4,(u,v)=>{
      const r=sin(u*PI),a=v*2*PI;
      vertex(x-rx*cos(PI*u),y+ry*cos(a)*r,z+rz*sin(a)*r,c);
    },true);
  }
  function vane(from,to,width,arch,c,dy=0){
    grid(6,4,(t,u)=>{
      const a=u*2-1,w=width*(.19+.81*sin(PI*t*.84))*(t===1?.06:1);
      const h=sin(PI*t);
      vertex(mix(from[0],to[0],t),mix(from[1],to[1],t)+h*arch-w*a*a*.14+dy*a*w,
        mix(from[2],to[2],t)+a*w,c,(.925+.075*(1-abs(a)))*(.83+t*.17));
    });
  }
  // Nose, breast keel, mantle, rump and layered tail.
  loft([
    [-.2,-.019,.001,.001,ash],[-.182,-.022,.025,.032,ash],
    [-.134,-.026,.047,.049,ivory],[-.091,-.021,.067,.067,ivory],
    [-.034,-.012,.073,.071,white],[.014,-.006,.076,.067,white],
    [.058,-.006,.064,.057,white],[.09,-.014,.048,.045,ivory],
    [.111,-.024,.034,.032,white],[.119,-.021,.001,.001,ivory]
  ],22);
  for(let i=-5;i<=5;i++){
    const u=i/5;
    vane([-.103,-.015,.026*u],[-.249+.033*u*u,-.046+.014*u*u,.05*u],
      .012,.013,blend(ash,ivory,.82-.42*u*u));
  }
  for(const s of [-1,1])for(let i=0;i<8;i++){
    const t=i/7;
    vane([.031,.057-.036*t,.041*s*t],[-.214+.024*t,.001-.021*t,.045*s*t],
      .015,.03-.009*t,blend(ivory,white,(i%3)*.33),-s*t*.55);
  }
  const bodyEnd=pos.length;
  // Eyes have a dark rim, yellow iris, pupil and catchlight. The lower
  // mandible meets the narrow dark ridge of the upper bill at the tip.
  loft([
    [-.041,-.005,.002,.003,ivory],[-.034,.001,.015,.017,ivory],
    [-.018,.004,.024,.024,white],[.002,.003,.026,.0253,white],
    [.017,.001,.0217,.021,white],[.026,-.003,.014,.015,ivory],
    [.032,-.004,.008,.01,ivory],[.034,-.004,0,0,ivory]
  ],18);
  loft([
    [.019,-.002,.008,.012,slate],[.03,-.001,.009,.0095,slate],
    [.053,-.003,.006,.0074,black],[.106,-.006,.003,.003,black],
    [.13,-.008,.0003,.0003,black]
  ],10);
  loft([
    [.012,-.012,.002,.012,ash],[.03,-.011,.0046,.009,slate],
    [.067,-.01,.0031,.006,slate],[.124,-.0088,.00034,.0006,black]
  ],8);
  for(const s of [-1,1]){
    loft([[.003,-.002,.003,.003,ash,.022*s],[.012,0,.0078,.004,[.406,.426,.122],.02*s],
      [.025,-.003,.008,.003,[.341,.364,.103],.014*s],[.035,-.004,.002,.001,slate,.009*s]],8);
    pearl(.009,.001,.0235*s,.00548,.0056,.0023,slate,6);
    pearl(.009,.001,.0244*s,.00476,.00479,.00235,gold,6);
    pearl(.0096,.001,.0262*s,.00227,.00236,.0011,black,6);
    pearl(.0104,.00224,.0272*s,.00072,.00076,.00035,white,4);
    // Two fine nape plumes trail beyond the crown.
    vane([-.019,.02,s*.004],[-.137,-.006,s*.015],.0024,.006,ivory,.16*s);
    vane([-.014,.019,s*.006],[-.112,-.013,s*.015],.0014,.005,white,.43*s);
  }
  const headEnd=pos.length;
  for(const side of [-1,1]){
    function wing(u,v,layer,arch,a,shade){
      u=max(0,min(1,u));
      const root=sin(PI*u),tip=sin(PI*v);
      // A low camber on the leading surface and overlapping, ribbed
      // secondaries behind it. The outer primaries spread at the tips.
      const lx=.044-.026*sin(2*PI*u)+.04*u,tx=-.181-.037*sin(PI*u*1.19)+.2*u**4;
      const lz=.021+.322*u,tz=.038+.486*sin(1.46*u);
      const x=mix(lx,tx,v),z=mix(lz,tz,v);
      const y=.038-.035*v+.019*tip+.012*root+layer*.0034+arch;
      open.push(x,y,side*z);
      const bx=mix(.082-.233*u,.026-.278*u,v);
      const by=mix(.037+.014*root-.034*u,-.071+.046*u,v)+.007*root;
      const bz=.032+.034*root+.011*sin(.92*PI*v)-.022*u*u+.0028*layer+arch;
      const light=.837+.083*(1-abs(a))+.074*shade+.025*v;
      vertex(bx,by+layer*.004+arch,side*bz,blend(ivory,white,.34+.53*shade),light);
    }
    grid(22,5,(s,t)=>wing(s,t*.41,0,-.0045,0,.03));
    function row(n,start,end,layer){
      for(let i=0;i<n;i++){
        const tint=(i*17%11)/11;
        grid(layer===1?7:4,4,(v,r)=>{
          const a=r*2-1;
          const root=(i+.5)/n;
          const span=(.721+.15*root)*(.785+.215*sin(PI*v));
          const u=root+a*span/n*(v===1?.55:1);
          const edge=end-(.021+.011*root)*a*a-.024*sin(75*root);
          const arc=(1-a*a)*.0032+.0021*sin(PI*v);
          wing(u,mix(start,edge,v),layer,arc,a,tint);
        });
      }
    }
    row(22,.032,1,1);row(16,.011,.635,2);row(13,0,.423,3);row(9,0,.224,4);
  }
  const wingEnd=pos.length;
  // The throat is a continuous sweep through the changing S-curve.
  const rings=26,sides=13;
  grid(rings,sides,(u,v)=>{
    const shade=.95+.029*cos(4*PI*v)+.02*sin(11*PI*u);
    vertex(0,0,0,blend(ivory,white,u),shade);
  },true);
  
  // Store every bone in a local cylindrical frame. A unit of length
  // stretches only along the bone, never across its diameter.
  function limb(side,from,to,rows,m=7){
    const start=pos.length;
    grid(rows.length-1,m,(_,v,i)=>{
      const [q,r,c]=rows[i];
      vertex(q,r*cos(v*2*PI),r*sin(v*2*PI),c);
    },true);
    calls.push({start,stop:pos.length,side,from,to});
  }
  const toeLengths=[.047,.063,.051,.033],toeAngles=[-.66,0,.71,PI-.16];
  for(const s of [-1,1]){
    limb(s,0,1,[[0,.013,ash],[.5,.018,ivory],[1,.013,ivory]],9);
    limb(s,1,2,[[0,.012,ivory],[.235,.009,ash],[.39,.0048,ash],[.42,.004,slate],
      [.79,.00345,black],[.95,.005,slate],[1.02,.004,slate]],9);
    limb(s,2,3,[[-.024,.0039,black],[0,.0048,slate],[.165,.00334,black],
      [.77,.00316,slate],[.954,.0045,slate],[1.02,.0038,gold]],8);
    for(let toe=0;toe<4;toe++){
      limb(s,3,4+toe,[[0,.0036,gold],[.38,.00294,gold],[.49,.00242,[.366,.247,.043]],
        [.63,.00237,gold],[.87,.002,gold],[.94,.0017,slate],[1,.00023,black]],6);
    }
  }
  const shape=new BufferGeometry();
  const bind=new Float32Array(pos);
  shape.setIndex(index);
  for(const name of ['position','normal'])shape.setAttribute(name,
    new Float32BufferAttribute(new Float32Array(pos.length),3).setUsage(DynamicDrawUsage));
  shape.setAttribute('color',new Float32BufferAttribute(rgb,3));
  shape.boundingSphere=new Sphere(new Vector3(0,.325,0),.67);
  const out=shape.attributes.position.array;
  // Accumulate indexed face normals directly. Flying birds can change
  // all their normals each frame, even when the scenery is cached.
  const normals=shape.attributes.normal.array,faces=shape.index.array;
  function refreshNormals(){
    normals.fill(0);
    for(let i=0;i<faces.length;i+=3){
      const a=3*faces[i],b=3*faces[i+1],c=3*faces[i+2];
      const x=out[b]-out[a],y=out[b+1]-out[a+1],z=out[b+2]-out[a+2];
      const u=out[c]-out[a],v=out[c+1]-out[a+1],w=out[c+2]-out[a+2];
      const nx=y*w-z*v,ny=z*u-x*w,nz=x*v-y*u;
      normals[a]+=nx;normals[a+1]+=ny;normals[a+2]+=nz;
      normals[b]+=nx;normals[b+1]+=ny;normals[b+2]+=nz;
      normals[c]+=nx;normals[c+1]+=ny;normals[c+2]+=nz;
    }
    for(let i=0;i<normals.length;i+=3){
      const x=normals[i],y=normals[i+1],z=normals[i+2],len=sqrt(x*x+y*y+z*z);
      if(len>0){
        normals[i]=x/len;normals[i+1]=y/len;normals[i+2]=z/len;
      }
    }
    shape.attributes.normal.needsUpdate=true;
  }
  const joints=Array.from({length:2},()=>Array.from({length:8},()=>new Vector3()));
  const curve=Array.from({length:rings+1},()=>[0,0,0,0]);
  const point=new Vector3(),tip=new Vector3();
  function neck(knots){
    // Catmull-Rom interpolation through the throat, bend and nape.
    for(let i=0;i<=rings;i++){
      const n=knots.length-1,k=i*n/rings,j=min(n-1,Math.floor(k)),u=k-j;
      const a=knots[max(j-1,0)],b=knots[j],c=knots[j+1],d=knots[min(j+2,n)];
      for(let v=0;v<4;v++)curve[i][v]=b[v]+.5*u*(c[v]-a[v]+u*(2*a[v]-5*b[v]+4*c[v]-d[v]+u*(-a[v]+3*b[v]-3*c[v]+d[v])));
    }
    let off=wingEnd;
    for(let i=0;i<=rings;i++){
      const [x,y,z,r]=curve[i],a=curve[max(0,i-1)],b=curve[min(rings,i+1)];
      const dx=b[0]-a[0],dy=b[1]-a[1],d=max(.00001,hypot(dx,dy));
      for(let j=0;j<sides;j++){
        const phi=j*(2*PI/sides),w=cos(phi)*r;
        out[off++]=x-w*dy/d;out[off++]=y+w*dx/d;out[off++]=z+sin(phi)*r*.951;
      }
    }
  }
  function legs(h,air){
    for(const side of [-1,1]){
      const group=joints[side>0?1:0];
      const hip=group[0],knee=group[1],hock=group[2],foot=group[3];
      const width=.023*side;
      hip.set(-.038,h-.033,width);
      knee.set(.015-.043*air,h-.076,width);
      const fx=(.029*side-.014)*(1-air),fz=width*(1.17-.59*air);
      const fy=.0041;
      // The visible backward joint is the hock. Resolve its two bones
      // against planted toes before sweeping both legs behind the tail.
      const dx=fx-knee.x,dy=fy-knee.y,d=hypot(dx,dy);
      const a=.118,b=.131;
      const along=(a*a-b*b+d*d)/(2*d),across=sqrt(max(0,a*a-along*along));
      const first=Math.atan2(dx*along+dy*across,-dy*along+dx*across);
      const second=Math.atan2(dx*(d-along)-dy*across,-dy*(d-along)-dx*across);
      const thigh=mix(first,-1.534+side*.053,air);
      const ankle=mix(second,-1.44+side*.04,air);
      hock.set(knee.x+sin(thigh)*a,knee.y-cos(thigh)*a,width);
      foot.set(hock.x+sin(ankle)*b,hock.y-cos(ankle)*b,fz);
      for(let i=0;i<4;i++){
        const theta=toeAngles[i],r=toeLengths[i],sweep=air*PI;
        const u=r*cos(theta*(1-.79*air));
        group[4+i].set(foot.x+u*cos(sweep),foot.y-u*sin(sweep)-.0027,
          foot.z+side*r*sin(theta)*(1-.91*air));
      }
    }
    for(const {start,stop,side,from,to}of calls){
      const bones=joints[side>0?1:0],a=bones[from],b=bones[to];
      const x=b.x-a.x,y=b.y-a.y,z=b.z-a.z;
      const d=max(1e-6,hypot(x,y,z)),u=max(1e-6,hypot(x,y));
      const px=-y/u,py=x/u,qx=-z*py/d,qy=z*px/d,qz=u/d;
      for(let i=start;i<stop;i+=3){
        const s=bind[i],v=bind[i+1],w=bind[i+2];
        out[i]=a.x+x*s+v*px+w*qx;out[i+1]=a.y+y*s+v*py+w*qy;
        out[i+2]=a.z+z*s+w*qz;
      }
    }
  }
  function pose({t=0,alert=0,dip=0,turn=0,water=.066,air=0,spread=0,
                 lean=0,beat=0,flex=0,bank=0,squat=0}={}){
    const calm=(1-air)*(1-dip);
    const breath=.0024*sin(3.2*t)*calm;
    const h=.292+breath-.034*dip+.022*alert-.04*squat+.014*air;
    const inclination=lean;
    for(let i=0;i<bodyEnd;i+=3){
      out[i]=bind[i];out[i+1]=bind[i+1]+h+inclination*bind[i];out[i+2]=bind[i+2];
    }
    legs(h,air);
    const tilt=mix(mix(-.404+.082*alert+.045*sin(t*1.76),-.033,air),-1.11,dip);
    const ct=cos(tilt),st=sin(tilt),c=cos(turn),s=sin(turn);
    const hx=mix(mix(.183-.06*alert+.009*cos(t*.81),.165,air),.261,dip);
    const hy=mix(mix(h+.117+.111*alert+.007*sin(t*1.319),h+.04,air),
      water-.128*st+.008*ct-.012,dip);
    const hz=sin(turn)*.064;
    function skull(x,y,z){
      const u=x*ct-y*st;
      return point.set(hx+c*u-s*z,hy+x*st+y*ct,hz+s*u+c*z);
    }
    for(let i=bodyEnd;i<headEnd;i+=3)skull(bind[i],bind[i+1],bind[i+2]).toArray(out,i);
    tip.copy(skull(.13,-.008,0));
    const joint=skull(-.021,-.007,0);
    neck([
      [.034,h-.015,.0,.042],
      [.089,h-.025+.019*air+.011*alert,hz*.05,.042],
      [.134+.02*dip-.022*alert-.012*air,h-.008+.018*air+.049*alert-.022*dip,hz*.14,.0291],
      [mix(.154-.072*alert-.031*air,.195,dip),mix(h+.032+.077*alert-.013*air,hy*.421+h*.593,dip),hz*.36,.0211],
      [mix(.14-.077*alert-.026*air,.229,dip),mix(h+.079+.086*alert-.053*air,hy+.014,dip),hz*.61,.0176],
      [joint.x-.008*c,joint.y-.012*(1-dip)+.004*dip,joint.z-.008*s,.0169],
      [joint.x,joint.y,joint.z,.018],
      [hx,hy,hz,.014]
    ]);
    const lift=sin(beat),span=cos(beat),outer=sin(beat+flex),outspan=cos(beat+flex);
    for(let i=headEnd;i<wingEnd;i+=3){
      const j=i-headEnd;
      const z=abs(open[j+2]),side=Math.sign(open[j+2]);
      const a=min(.23,z-.02),b=max(0,z-.25);
      const sweep=side*(.02+a*span+b*outspan);
      const rise=a*lift+b*outer+open[j+1]+sweep*bank;
      const x=open[j]-.048*flex*b*3;
      out[i]=mix(bind[i],x,spread);
      out[i+1]=h+mix(bind[i+1],rise,spread)+inclination*out[i];
      out[i+2]=mix(bind[i+2],sweep,spread);
    }
    shape.attributes.position.needsUpdate=true;
    refreshNormals();
    return tip;
  }
  pose();
  return {shape,pose};
}
