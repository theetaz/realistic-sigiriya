import {BufferGeometry,Float32BufferAttribute,Vector3} from 'three';

const {sin,cos,min,max,PI,hypot}=Math;
const golden=2.39996323;
const V=(x,y,z)=>new Vector3(x,y,z);
const axis=(a,r,y)=>V(r*sin(a),y,r*cos(a));
const lerp=(a,b,t)=>a.clone().lerp(b,t);

// The skeleton and major leaf clusters use the same seed at every distance.
// Extra rings, twig tips and leaves are filled in with a separate sequence.
// In this coordinate system one unit represents the height of the tree.
export function branches(id,detail,sequence){
  const background=detail===3,high=detail===2,low=detail===0||background;
  const rand=sequence(436399+id*53867),grain=sequence(255791+10093*id);
  const scatter=()=>rand()+rand()-1;
  const points=[],uv=[],normals=[],colour=[],indices=[];
  const put=(p,n,u,v,r,g,b)=>{
    points.push(p.x,p.y,p.z);normals.push(n.x,n.y,n.z);
    uv.push(u,v);colour.push(r,g,b);
  };
  const palm=id>11,shrub=id>=6&&!palm,wide=id===2||id===5;
  const angle=rand()*6.283;
  const forkAt=[.307,.415,.187,.267,.397,.163,.16,.135,.101][id];
  const bark=[1.11,.94,1.34,.834,1.41,.84,.96,1.2,.9,1,1,1,1.53,1.31][id];
  const hue=[1.04,.93,.95,1.12,.84,1.09,.92,.886,1.13,1,1,1,1.01,1.03][id];
  // Transport a local frame along the line of growth. Fluted stems and
  // exposed lateral roots have continuous sides, even on a sharp bend.
  const timber=[.237,.175,.119];
  function pipe(knots,sides,level=1,flare=0,dye=timber){
    // Beyond the middle belt the twigs are thinner than a pixel. Keep
    // the same branch anchors and leaf bearings, with the larger trunks.
    if(background&&knots.length<3)return;
    // Ease the changes of direction at crotches. Ring centres stay on
    // either side of the junction so secondary limbs remain attached.
    if(high&&!palm&&sides>=4&&knots.length>2){
      const curve=[knots[0]];
      for(let j=1;j<knots.length-1;j++){
        const [p,r]=knots[j],[a,s]=knots[j-1],[b,t]=knots[j+1];
        const f=min(.312,r*2.85/p.distanceTo(a)),g=min(.312,r*2.85/p.distanceTo(b));
        const start=lerp(p,a,f),end=lerp(p,b,g);
        curve.push([start,r+f*(s-r)],[lerp(p,lerp(start,end,.5),.413),r*1.038],
          [end,r+g*(t-r)]);
      }
      curve.push(knots.at(-1));knots=curve;
    }
    const from=points.length/3,twist=grain()*6.28;
    let u,reach=0;
    for(let i=0;i<knots.length;i++){
      const [p,r,tone=1]=knots[i],prev=knots[max(i-1,0)][0],next=knots[min(i+1,knots.length-1)][0];
      const dir=next.clone().sub(prev).normalize();
      if(!u)u=V(.31,.03,1).cross(dir).normalize();
      else u.addScaledVector(dir,-u.dot(dir)).normalize();
      const v=dir.clone().cross(u);
      reach+=i?p.distanceTo(prev):0;
      for(let j=0;j<=sides;j++){
        const a=j*PI*2/sides;
        const n=u.clone().multiplyScalar(cos(a)).addScaledVector(v,sin(a));
        const rib=.49*sin(5*a+twist+.97*reach)+.31*cos(3*a-twist)+.2*sin(8*a+twist);
        const shape=1+rib*(.094+flare*max(.0,1-p.y*8));
        const q=p.clone().addScaledVector(n,shape*r);
        const k=bark*tone*level*(.79+.2*grain()+.15*rib)*(.63+.37*min(1,max(0,p.y*11)));
        // The atlas is twice as tall as it is wide. Fit the full stem
        // inside its opaque 21-pixel square and leave room for filtering.
        put(q,n,.0017+.016*j/sides,.00125+.0075*min(1,reach),dye[0]*k,dye[1]*k,dye[2]*k);
        if(i>0&&j<sides){
          const c=from+(i-1)*(sides+1)+j,d=c+sides+1;
          indices.push(c,c+1,d,c+1,d+1,d);
        }
      }
    }
  }

  // Bent sprays on the final twigs. Smooth normals approximate light entering
  // the lobe as a whole, with different exposure at its edge and centre.
  function spray(p,a,incline,length,width,cell,tone,heart,roll,arc,n){
    const forward=axis(a,cos(incline),sin(incline));
    const across=axis(a+PI/2,1,0).applyAxisAngle(forward,roll);
    const up=forward.clone().cross(across).normalize();
    const start=points.length/3,left=cell%2*.5,top=(cell>>1)*.25;
    const flip=grain()<.5?1:-1;
    const columns=high&&n>1?2:1;
    for(let j=0;j<=n;j++)for(let i=0;i<=columns;i++){
      const t=j/n,r=i/columns-.5;
      const bend=arc*t*(1.-t)+.083*(.38-3*r*r);
      const q=p.clone().addScaledVector(forward,length*(t-.023))
        .addScaledVector(across,width*(r+.097*sin(4*t+angle)*t))
        .addScaledVector(up,bend*length);
      const normal=q.clone().sub(heart).multiplyScalar(1.48/length);
      normal.addScaledVector(q.clone().sub(V(0,shrub?.34:.53,0)),1.42);
      normal.y+=.36+grain()*.28;
      normal.addScaledVector(across,.63*r).normalize();
      const k=tone*(.51+.61*t+.21*grain())*(.53+.48*min(1,max(0,q.y)));
      put(q,normal,left+.25+flip*r*.481,top+.247-.233*t,k*.91*hue,k,k*.917);
      if(i<columns&&j<n){
        const c=start+j*(columns+1)+i,d=c+columns+1;
        indices.push(c,d,c+1,d,d+1,c+1);
      }
    }
  }

  // Near the eye the silhouette of a growing shoot is made of individual
  // folded leaves. Each pair is displaced from the previous pair in a
  // different plane, so the spray stays visible when viewed end on.
  const bud=sequence(458958+id*24539);
  function youngLeaves(p,a,length,drop=0){
    const t=bud()*1.1-.55;
    const point=u=>p.clone().add(axis(a+t*u,u*length,length*u*(.48-.548*u-drop)));
    const main=point(.54),tip=point(1);
    pipe([[p,.00135],[main,.00079],[tip,.00035]],3,.919);
    for(let i=0;i<9;i++){
      const u=.187+.096*i;
      const side=i%2?1:-1;
      const root=u<.54?lerp(p,main,u/.54):lerp(main,tip,(u-.54)/.46);
      const dir=a+t*u+side*(1.34-.82*u+.31*bud());
      const axis0=axis(dir,1,.75*bud()-.29-drop*.64).normalize();
      const across=axis(dir+PI*.5,1,0).applyAxisAngle(axis0,bud()*1.26-.63);
      const up=axis0.clone().cross(across).normalize();
      const l=(.021+bud()*.014)*(shrub?2.16:.826)*(1.12-.336*u);
      const w=l*(.17+.112*bud());
      const k=(.38+.211*bud()+.39*u)*hue;
      const b=points.length/3;
      function blade(v,h,shade){
        const q=root.clone().addScaledVector(axis0,l*v).addScaledVector(across,w*h);
        q.y+=.179*l*sin(v*PI)-.12*l*v*v+.284*w*Math.abs(h);
        const normal=up.clone().addScaledVector(across,-.4*h).addScaledVector(axis0,.66*(v-.5)).normalize();
        put(q,normal,.985,.008,.173*k*shade,.337*k*shade,.052*k*shade);
      }
      blade(0,0,.62);blade(.46,-1,.904);blade(.475,0,1.173);blade(.45,1,.94);blade(1,0,1.31);
      indices.push(b,b+2,b+1,b,b+3,b+2,b+1,b+2,b+4,b+2,b+3,b+4);
    }
  }

  function grow(){
    const thickness=[.021,.016,.026,.018,.019,.022,.014,.017,.013][id];
    const radius=[.327,.269,.392,.321,.25,.387,.345,.317,.386][id];
    const crown=[.695,.722,.602,.626,.743,.607,.392,.47,.461][id];
    const lean=[.032,.046,.048,.077,.034,.054,.042,.054,.039][id];
    const foot=V(0,-.041,0),ankle=V(0,.019,0);
    const knee=axis(angle-.58,lean*.23,forkAt*.42);
    const fork=axis(angle,lean,forkAt);
    const leader=axis(angle+1.673,lean*1.52,crown-.031);
    const bend=lerp(fork,leader,.46).add(axis(angle-.473,.052,.011));
    const trunk=[[foot,1.74],[ankle,1.36],[knee,1.045],[fork,.938],[bend,.702],[leader,.292]];
    if(!shrub){
      const size=high?13:low?4:6;
      if(high){
        trunk.splice(2,0,[lerp(ankle,knee,.381).add(axis(angle+.53,.004,0)),1.134]);
        trunk.splice(4,0,[lerp(knee,fork,.526).add(axis(angle-.93,.009,0)),1.026]);
      }
      pipe(trunk.map(([p,r])=>[p,r*thickness]),size,1.22,.42);
      if(high)for(let i=0;i<7;i++){
        const a=angle+i*golden+grain()*.226;
        const d=.053+.073*grain(),h=.026+.06*grain(),r=thickness*(.23+.251*grain());
        const heel=lerp(ankle,knee,.54).add(axis(a,.008,0));heel.y=h;
        const bow=axis(a,.029,.017+grain()*.015);
        const toe=axis(a+grain()*.46-.23,d*.662,.003);
        pipe([[heel,r*.55],[bow,r],[toe,r*.51],[axis(a+.297,d,-.023),.0014]],5,1.12,.22);
      }
    }else pipe([[foot,thickness*1.6],[fork,thickness],[leader,.005]],3,1);

    const arms=shrub?5:wide?8:7;
    for(let i=0;i<arms;i++){
      const a=i*golden+angle+.52*scatter(),top=i===arms-1;
      const vertical=(i+rand()*.31)/arms;
      const height=top?(shrub?.645:.862):crown+.163*scatter()+.32*(vertical-.57);
      const r=top?.067:radius*(.68+rand()*.45)*(1-.23*vertical);
      const end=axis(a,r,height).addScaledVector(leader,.015);
      const start=shrub?lerp(foot,fork,rand()*.63):
        i===0?lerp(knee,fork,.73):vertical<.55?lerp(fork,bend,1.59*vertical):
        lerp(bend,leader,(vertical-.55)*1.8);
      const elbow=lerp(start,end,.493).add(axis(a+1.5,.098*scatter(),-(wide?.064:.041)+.094*scatter()));
      const rad=thickness*(.778-.194*vertical+.096*scatter());
      const bough=[[start,rad]];
      if(high||(!shrub&&!low))bough.push([elbow,rad*.66]);
      if(high)bough.push([lerp(elbow,end,.56).add(axis(a-1.42,grain()*.063,.022)),rad*.417]);
      bough.push([end,shrub?.0023:.0034]);
      pipe(bough,high?shrub?4:6:low||shrub?3:4,1.09);
      const forks=shrub?1:top?3:i%3===1?2:3;
      for(let k=0;k<forks;k++){
        const b=a+golden*k+.61*scatter(),lower=k===2&&!top&&!shrub;
        const base=lower?lerp(elbow,end,.44):end;
        const tip=base.clone().add(axis(b,(.061+.071*rand())*(shrub?.53:1),
          lower?.041*scatter()-.026:.036+.087*scatter()));
        const alt=lerp(base,tip,.45).add(axis(b-.94,.019,.027));
        if(high)pipe([[base,rad*.41],[alt,.0035],[tip,.0017]],4);
        else if(!shrub)pipe([[lower&&!low?elbow:end,.005],[tip,.0025]],3);
        const size=(shrub?.373:wide?.259:.242)*(.83+rand()*.293)*(top?.927:1);
        const k0=(lower?.811:1)*(.782+.365*rand())*(i===0?.89:1);
        const count=shrub?6:8;
        for(let l=0;l<count;l++){
          const bearing=b+golden*l+.71*scatter();
          const elevation=l===0?1.39:l===1?-.427+.37*scatter():
            .612+.823*scatter()-(wide?.163:0);
          const length=size*(.81+.34*rand());
          const width=size*(.883+.51*rand())*(wide?1.121:1);
          const roll=scatter()*1.14,arc=.48+rand()*.672;
          const root=tip.clone().add(axis(bearing,.042*scatter(),size*(.28*scatter()-.053)));
          const brightness=k0*(.872+rand()*.36);
          const leaf=shrub?2:(id+l*2+i)%3;
          if(!low||l<(background?shrub?3:4:shrub?4:5))spray(root,bearing,elevation,length*(background?1.14:low?1.09:1),
            width*(background?1.21:low?1.12:1),leaf,brightness,tip,roll,arc,high||(!shrub&&!low&&l%2===0)?2:1);
          if(high&&(l%2===1||shrub)){
            // Smaller peripheral branches produce a lace edge against the sky.
            const p=lerp(root,tip,.45).add(axis(bearing,length*(.118+grain()*.26),length*(grain()-.34)*.6));
            if(!shrub&&l===3)pipe([[tip,.0023],[p,.00095]],3);
            spray(p,bearing-.51,Math.min(1.44,elevation-.23+grain()*.28),
              length*.747,width*.55,3,brightness*1.115,tip,roll+.46,arc*.81,2);
          }
        }
        if(high&&(shrub||lower)){
          for(let l=0;l<3;l++)youngLeaves(tip,b+l*golden,(shrub?.204:.113)*(.61+bud()*.52),.209*bud());
        }
        if(high&&!shrub&&k===0&&i!==arms-1){
          // A hanging lateral with a visible, bent stalk below the crown.
          const side=lerp(start,elbow,.755);
          const b0=side.clone().add(axis(a-1.14,.097,-.031));
          const end0=b0.clone().add(axis(a-.61,.109,.043*grain()));
          pipe([[side,.0058],[b0,.0034],[end0,.001]],4);
          for(let j=0;j<3;j++)youngLeaves(end0,a+j*golden,.052+.052*bud(),.31*bud());
          for(let l=0;l<4;l++)spray(end0,a+l*golden,.126+grain()-.45,
            .174,.168,3,k0*.791,end0,grain()-.5,.52,2);
        }
      }
    }
  }

  function growPalm(){
    const fan=id===13,r=fan?.016:.0116;
    const trunk=[],n=high?37:11;
    const bend=t=>axis(angle+.32*t,(fan?.063:.226)*t*t*(2.5-1.6*t),.827*t);
    for(let i=0;i<=n;++i){
      const t=i===0?-.051:(i-.61)/(n-.61);
      const radius=r*(1.055+.59*max(0,1-t*6)+.023*sin(i*2.7)-.258*t);
      const tone=1.+.117*sin(i*3.92)+.14*sin(23*t);
      trunk.push([bend(t),radius,tone]);
      if(high&&i&&i<n){
        // Narrow, uneven rings mark each former leaf base.
        trunk.push([bend(t+.077/n),radius*1.025,tone*1.23],
          [bend(t+.155/n),radius*.949,tone*.483],
          [bend(t+.309/n),radius*.981,tone*.847]);
      }
    }
    pipe(trunk,high?13:7,1.23,.24,[.268,.252,.214]);
    const head=bend(1);
    const leaf=(p,normal,k,dry)=>{
      const x=k*(dry?1.43:.63),y=k*(dry?.726:1.);
      put(p,normal,.985,.008,.274*x,.369*y,(dry?.058:.071)*k);
    };
    // The stalks meet a collar of clasping, weathered leaf bases. Carry
    // the stem into the crown so it stays connected from directly below.
    const tip=head.clone().add(V(0,.039,0));
    pipe([[bend(.912),r*1.04],[head,r*1.59],[tip,r*.413]],high?11:6,.76);
    const scar=sequence(88023+id);
    for(let i=0;i<24;i++){
      const t=i/24,a=angle+i*golden,spread=.019+.011*scar();
      const p=bend(.884+.116*t);
      const base=p.clone().add(axis(a-.19,r*.53,-.006));
      const heel=p.clone().add(axis(a,r*1.05,.011));
      const cut=p.clone().add(axis(a+.135,r+spread,.013+.021*scar()));
      const w=(.47+.31*scar())*r;
      const sheath=[.314,.192+.056*t,.085];
      pipe(high?[[base,w],[heel,w*1.13],[cut,w*.52]]:[[base,w],[cut,w*.46]],high?5:3,.75+scar()*.88,0,sheath);
      if(high&&i<19){
        const stub=cut.clone().add(axis(a+.15,spread*.79,-.014*scar()));
        const fibre=stub.clone().add(axis(a+.22,spread*.21,-.022*scar()));
        pipe([[cut,w*.38],[stub,w*.251],[fibre,.0004]],3,.98+scar()*.58);
      }
    }
    // Each fan starts as a single pleated blade. It separates into ribs
    // of different lengths, with a folded midline and tips bent by gravity.
    // Keep the splits tied to the palm, independent of the detail setting.
    function frond(i,a,t,start,side,k,dry){
      const shape=sequence(83011+i*193),fold=sequence(77057+i*97);
      const age=t*t;
      const inclination=1.531-2.27*t+(shape()-.5)*.242;
      const to=axis(a,cos(inclination),sin(inclination));
      const span=.121+shape()*.054;
      const end=start.clone().addScaledVector(to,span);
      const mid=lerp(start,end,.56);mid.y+=.008+.015*age;
      const neck=end.clone().addScaledVector(to,-.012);
      const sap=dry?[.373,.236,.065]:[.244+.081*t,.393-t*.1,.068];
      pipe([[start,.0086,.66],[mid,.0046,1.07],[neck,.0027],[end,.0051,.86]],high?6:3,1.39,0,sap);
      const lift=inclination-.109-.52*age;
      const stem=axis(a,cos(lift),sin(lift));
      const ridge=side.clone().applyAxisAngle(stem,(shape()-.5)*.64);
      const normal=stem.clone().cross(ridge);
      const spread=2.51+shape()*.847;
      const radius=(.127+shape()*.049)*(dry?.847:1.);
      const count=high?39:low?14:19;
      const segment=spread/count,swirl=shape()*6.28;
      const tilt=(.003+.007*shape())*sin(a*8);
      for(let j=0;j<count;j++){
        const f=(j+.5)/count-.5,phi=f*spread;
        const outward=stem.clone().multiplyScalar(cos(phi)).addScaledVector(ridge,sin(phi));
        const along=stem.clone().multiplyScalar(-sin(phi)).addScaledVector(ridge,cos(phi));
        const vein=normal.clone().addScaledVector(ridge,.54*f).normalize();
        const length=radius*(1.-1.16*f*f);
        const intact=fold()>(dry?.164:.039);
        const reach=(.799+.172*fold()+.039*cos(8*phi+swirl))*(intact?1.:.63);
        const drop=(dry?.029:.006)+.038*age+.016*fold()+.009*sin(7.*phi);
        const twist=tilt+(.014+.014*age)*(fold()-.5);
        const light=k*(.731+.595*fold())*(.93+.13*sin(phi*6.53+swirl));
        const strip=(u,w,curve)=>{
          const s=u*length;
          const centre=end.clone().addScaledVector(outward,s)
            .addScaledVector(along,twist*u*u).addScaledVector(normal,.009*sin(u*3.1)+s*f*f*.39);
          centre.y-=drop*u*u*(.48+u*.64);
          const breadth=segment*s*w;
          const direction=vein.clone().addScaledVector(outward,curve);
          const value=light*(.95+.21*(1.-u)+.14*sin(PI*u));
          for(let l=-1;l<=1;l+=high?1:2){
            const pt=centre.clone().addScaledVector(along,l*breadth)
              .addScaledVector(normal,l===0?breadth*.63:0);
            const n=direction.clone().addScaledVector(along,.67*l).normalize();
            leaf(pt,n,value*(l===0?1.32:l>0?.723:1.04),dry);
          }
        };
        const root=points.length/3,steps=high?3:2,c=high?3:2;
        strip(.018,.58,-.34);
        strip(.278,.544,-.154);
        if(high)strip(min(.573,reach*.716),.427,.052);
        strip(reach*.928,.112+.112*fold(),.467);
        for(let l=0;l<steps;l++)for(let m=0;m<c-1;m++){
          const b=root+l*c+m;
          indices.push(b,b+c,b+1,b+1,b+c,b+c+1);
        }
        const apex=points.length/3,edge=apex-c;
        const tip=end.clone().addScaledVector(outward,length*reach)
          .addScaledVector(along,twist*reach*reach).addScaledVector(normal,length*reach*f*f*.39);
        tip.y-=drop*reach*reach*1.14+.005*fold();
        leaf(tip,vein.clone().addScaledVector(outward,.851).normalize(),light*(dry?.9:1.274),dry);
        for(let l=0;l<c-1;l++)indices.push(edge+l,apex,edge+l+1);
      }
    }
    const number=fan?26:17;
    for(let i=0;i<number;i++){
      const a=i*golden+angle+scatter()*.31,t=i/number;
      const front=axis(a,1,0),side=axis(a+PI/2,1,0);
      const dry=i>number-4,k=(.66+.41*rand())*(1.-t*.32);
      const start=head.clone().add(axis(a,.008,fan?.028-t*.062:.033*(1.-t)));
      if(fan){
        frond(i,a,t,start,side,k,dry);
      }else{
        const incline=1.47-t*1.61,span=.324+.12*rand();
        const point=u=>start.clone()
          .addScaledVector(front,span*u*(.55+.48*cos(incline)+.213*u*sin(incline)))
          .add(V(0,span*u*(sin(incline)-.617*u),0)).addScaledVector(side,.017*sin(u*4));
        const ribs=[];
        for(let l=0;l<7;l++)ribs.push([point(l/6),.0042*(1-l*.142)]);
        pipe(ribs,3,1.31,0,dry?[.296,.217,.078]:[.211,.299,.064]);
        for(const s of [-1,1]){
          const leaflets=high?39:19;
          for(let l=0;l<leaflets;l++){
            const u=.104+l/leaflets*.878;
            const size=(.32+.67*sin(u*3.07)**.66)*(.076+.041*grain());
            const right=point(u),left=point(u+.81/leaflets);
            const fold=(.35+.68*grain())*size;
            const end=right.clone().addScaledVector(side,s*size).addScaledVector(front,.34*size);
            end.y-=fold;
            const mid=lerp(right,end,.53);mid.y+=size*.218;
            const normal=axis(a+s*1.57,.79,1.12-.72*u).normalize();
            const b=points.length/3;
            leaf(right,normal,k*.67,dry);leaf(left,normal,k*.7,dry);
            leaf(mid,normal,k,dry);
            const q=mid.clone().addScaledVector(left.clone().sub(right),.82);
            leaf(q,normal,k*1.1,dry);leaf(end,normal,k*1.23,dry);
            indices.push(b,b+2,b+1,b+1,b+2,b+3,b+2,b+4,b+3);
          }
        }
      }
    }
  }

  if(palm)growPalm();else grow();
  const g=new BufferGeometry();
  for(const [key,data,size] of [['position',points,3],['normal',normals,3],['color',colour,3],['uv',uv,2]]){
    g.setAttribute(key,new Float32BufferAttribute(data,size));
  }
  g.setIndex(indices);g.computeBoundingSphere();
  return g;
}
