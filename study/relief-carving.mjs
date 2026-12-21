// The same low-relief petals are cut into gateway bands and interior panels.
// Faces are specified in a right-handed local frame. U runs across the
// surface, V runs upwards and D measures projection from the backing slab.
const {sin,cos,PI}=Math;
const tint=(k,n)=>k.map(v=>v*n);
export function panel(mesh,x,y,z,nx,nz){
  const pt=(u,v,d)=>[x+nz*u+nx*d,y+v,z-nx*u+nz*d];
  function face(a,b,c,d,colour){
    mesh.face(pt(...a),pt(...b),pt(...c),d?pt(...d):null,colour);
  }
  function strip(u,v,w,h,d,lip,pigment,bev=.008){
    const l=u-w/2,r=u+w/2,b=v-h/2,t=v+h/2;
    const block=(k,q)=>[[l+k,b+k,q],[r-k,b+k,q],[r-k,t-k,q],[l+k,t-k,q]];
    const a=block(0,d),e=block(0,lip-bev),f=block(bev,lip);
    for(let i=0;i<4;i++){
      const j=(i+1)%4;
      face(a[i],a[j],e[j],e[i],tint(pigment,.73));
      if(bev>0)face(e[i],e[j],f[j],f[i],tint(pigment,1.079));
    }
    face(...f,pigment);
  }
  function boss(u,v,d,r,h,col,steps=14){
    const point=(i,k,a)=>[u+cos(i*PI*2/steps)*k*r,v+sin(i*PI*2/steps)*k*r,d+h*a];
    for(let i=0;i<steps;i++){
      const a=point(i,1,0),b=point(i+1,1,0),c=point(i+1,.79,.67),e=point(i,.79,.67);
      face(a,b,c,e,tint(col,.81));face(e,c,[u,v,d+h],null,col);
    }
  }
  function ring(u,v,d,r,w,height,col,n=32){
    const arc=(i,k,h)=>[u+cos(i*2*PI/n)*k,v+sin(i*2*PI/n)*k,d+h];
    for(let i=0;i<n;i++){
      const a=arc(i,r,height),b=arc(i+1,r,height);
      face(arc(i,r+w,0),arc(i+1,r+w,0),b,a,col);
      face(a,b,arc(i+1,r-w,0),arc(i,r-w,0),tint(col,.73));
    }
  }
  function flower(u,v,d,r,col,n=8){
    const peak=r*.202;
    for(let i=0;i<n;i++){
      const dir=i*PI*2/n;
      const q=(a,t,h)=>[u+cos(dir+a)*r*t,v+sin(dir+a)*r*t,d+peak*h];
      const width=PI*.77/n;
      const l=q(-width,.607,.018),a=q(0,.134,.05),b=q(0,.967,.178);
      const e=q(width,.607,.018),middle=q(0,.593,1.);
      face(a,l,middle,null,tint(col,.803));
      face(l,b,middle,null,tint(col,1.04));
      face(middle,b,e,null,tint(col,.93));
      face(e,a,middle,null,tint(col,.722));
    }
    boss(u,v,d-.003,r*.241,peak*1.28,col,10);
  }
  return {pt,face,strip,boss,ring,flower};
}

const ivory=[.966,.88,.713],buff=[.824,.657,.418],rust=[.487,.228,.102];
const clay=[.738,.382,.206],iron=[.169,.102,.056],gold=[.945,.703,.266];

export function portalCarvings(stone,wood,metal,x,h,opening,triple){
  const base=triple?3.56:1.291;
  for(const s of [-1,1]){
    const axis=panel(stone,x+s*2.75,h-1.014,0,s,0);
    const length=opening*2+3.548;
    axis.strip(0,0,length,.758,-.033,.042,rust);
    for(const dir of [-1,1]){
      axis.strip(0,.339*dir,length+.21,.079,.014,.134,buff,.016);
      axis.strip(0,.261*dir,length+.064,.045,.038,.094,clay);
    }
    // A row of hand-cut, four-lobed tiles flanks the central medallion.
    const count=Math.floor(length*.97),space=(length*.5-.483)/count;
    for(const dir of [-1,1])for(let i=0;i<count;i++){
      const u=dir*(.465+(i+.5)*space);
      const k=.844+.139*sin(i*9.17+h);
      axis.strip(u,0,space-.019,.452,.037,.087,tint(clay,k),.022);
      axis.flower(u,0,.088,.211,tint(buff,k),i%2===0?8:4);
      if(i%2!==0)for(const a of [-1,1])for(const b of [-1,1]){
        axis.boss(u+.137*a,.137*b,.084,.031,.023,ivory,6);
      }
    }
    axis.boss(0,0,.032,.466,.071,rust,32);
    axis.ring(0,0,.104,.38,.037,.04,ivory,36);
    axis.flower(0,0,.109,.359,ivory,12);
    axis.boss(0,0,.189,.067,.039,buff);
    for(const sign of [-1,1]){
      const tx=x+3.152*s,u=sign*(opening+.321);
      const start=Math.max(base+.28,2.411),top=h-2.885;
      const pier=panel(stone,tx,start,u,s,0);
      pier.strip(0,(top-start)/2,.281,top-start,-.02,.022,rust,.008);
      for(const d of [-1,1])pier.strip(d*.127,(top-start)*.5,.047,top-start,.014,.066,buff,.009);
      const items=Math.max(2,Math.floor((top-start)/.334)),step=(top-start)/items;
      for(let j=0;j<items;j++){
        const v=step*(j+.5);
        pier.flower(0,v,.023,.102,j%2?buff:ivory,6);
        if(j>0)pier.boss(0,v-step*.5,.014,.027,.037,clay,6);
      }
      const pilaster=panel(stone,x+s*2.892,base,sign*(opening+1.903),s,0);
      const height=h-base-2.49;
      for(const edge of [-1,1]){
        pilaster.strip(edge*.292,height*.49,.073,height*.923,-.012,.076,buff,.019);
        pilaster.strip(edge*.21,height*.49,.028,height*.923,-.013,.028,rust,.006);
      }
      for(const v of [.205,height-.279]){
        pilaster.strip(0,v,.773,.31,-.045,.075,buff,.019);
        for(let l=-1;l<=1;l++)pilaster.flower(l*.239,v,.077,.107,clay,6);
      }
      const cy=height*.51;
      pilaster.ring(0,cy,.011,.182,.027,.042,clay,20);
      pilaster.flower(0,cy,.011,.16,buff,10);
    }

    // One timber door on each side folds back into the shadow of the gate.
    const z=s*(opening-.146),width=opening-.079,height=h-base-2.704;
    const towardWest=x-2.264;
    for(let i=0;i<9;i++){
      const k=.82+.17*cos(i*17.09+h);
      wood.box(towardWest+width*(i+.5)/9,z,width/9-.008,.151,
        base+.053,base+height,tint([.593,.402,.277],k));
    }
    const hardware=panel(metal,towardWest+width*.5,base,z-s*.076,0,-s);
    for(const v of [.276,height*.49,height-.238]){
      hardware.strip(0,v,width-.02,.11,-.023,.024,iron,.008);
      for(let j=-4;j<=4;j++)hardware.boss(j*width/9,v,.023,.031,.029,gold,7);
    }
    const latch=width*.32*s;
    hardware.boss(latch,1.31,0,.116,.034,gold);
    hardware.boss(latch,1.31,.029,.048,.057,iron);
    hardware.ring(latch,1.201,.066,.123,.021,.028,gold,22);
  }
  // Alternate rafters span the full width of the reveal.
  for(let i=-3;i<=3;i++){
    wood.box(x+i*.606,0,.151,opening*2-.052,h-2.558,h-2.337,[.423,.286,.147]);
    for(const s of [-1,1]){
      wood.box(x+i*.606,s*(opening-.142),.216,.36,h-2.761,h-2.53,[.59,.398,.224]);
      wood.box(x+i*.606,s*(opening-.29),.159,.418,h-2.622,h-2.547,[.741,.473,.284]);
    }
  }
}
