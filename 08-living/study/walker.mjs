import {body} from './ground.mjs';

const {cos,sin,min,max,abs,hypot,exp}=Math;
export const clamp=(n,lo,hi)=>max(lo,min(hi,n));
export const pace={walk:1.93,run:5.12,lift:3.34,gravity:10.1};
export const eyeHeight=body.eye;

// The simulation never consults a route or preset during motion. Ground,
// headroom and sliding are resolved against the same geometry the eye sees.
export class Walker{
  constructor(world){
    this.world=world;
    this.x=this.y=this.z=this.pitch=this.yaw=0;
    this.distance=this.gait=this.stride=this.speed=0;
    this.steps=0;this.impact=0;
    this.blocked='';this.grounded=true;
    this.stop();
  }
  stop(){this.vx=this.vz=0;this.speed=0;this.stride=0}
  place(x,y,z,yaw=0,pitch=0){
    const w=this.world,h=w.floorAt(x,z,y+.31);
    if(!Number.isFinite(h)||abs(h-y)>.62||w.result.water-h>.495||w.contact(x,z,h))return false;
    this.x=x;this.z=z;this.y=this.eyeBase=this.launch=h;
    this.gait=0;this.impact=0;this.surface=w.result.ground;
    this.yaw=yaw;this.pitch=pitch;this.blocked='';
    this.soleX=w.result.soleX;this.soleZ=w.result.soleZ;
    this.grounded=true;this.vy=0;this.wet=max(0,w.result.water-h);
    this.stop();
    return true;
  }
  look(dx,dy){
    this.yaw+=dx;this.pitch=clamp(this.pitch+dy,-1.47,1.48);
  }
  takeOff(lift){
    this.launch=this.y;this.support=this.y;
    this.vy=lift;this.grounded=false;
  }
  jump(){
    if(!this.grounded)return;
    this.takeOff(pace.lift);
  }
  // Returns false without changing position if the cylinder cannot fit.
  attempt(dx,dz){
    const w=this.world,r=w.result,x=this.x+dx,z=this.z+dz;
    const limit=this.y+(this.grounded?body.step:.055);
    let floor=w.floorAt(x,z,limit);
    const water=r.water;
    if(water-floor>.495||floor<(this.grounded?this.y-body.drop:this.launch-1.08)){
      this.blocked=water-floor>.495?'Deep water':'Steep edge';
      this.nx=this.nz=0;
      return false;
    }
    // Reserve a landing under every point of the flight. At a ledge the
    // toes or trailing heel may still be supported, even when the centre
    // has cleared it. Test in the direction of the actual contact normal.
    if(w.contact(x,z,floor)){
      const {nx,nz,hit}=r;
      const lip=w.floorAt(x-nx*body.radius,z-nz*body.radius,limit,0);
      if(!(lip>floor&&lip<=limit+.00001)||w.contact(x,z,lip)){
        this.nx=nx;this.nz=nz;this.blocked=hit;
        return false;
      }
      floor=lip;
    }
    const landing=floor>=this.y-.342&&this.grounded;
    const y=landing?floor:max(floor,this.y);
    if(y>floor&&w.contact(x,z,floor,body.height+(y-floor))){
      this.nx=r.nx;this.nz=r.nz;this.blocked=r.hit;
      return false;
    }
    if(this.grounded&&!landing)this.takeOff(0);
    this.support=floor;this.soleX=r.soleX;this.soleZ=r.soleZ;
    this.x=x;this.z=z;this.y=y;this.wet=max(0,water-y);this.surface=r.ground;
    return true;
  }
  move(dx,dz){
    this.blocked='';
    if(!this.attempt(dx,dz)){
      const u=this.nx,v=this.nz,t=dx*u+dz*v;
      if(t<0&&abs(u*dz-v*dx)>.00001&&this.attempt(dx-t*u,dz-t*v))return;
      // Slide parallel to an unguarded drop or the end of a wall.
      if(abs(dx)>.00002&&abs(dz)>.00002){
        if(abs(dx)>abs(dz)){if(!this.attempt(dx,0))this.attempt(0,dz)}
        else if(!this.attempt(0,dz))this.attempt(dx,0);
      }
    }
  }
  fall(dt){
    if(this.grounded)return;
    const w=this.world;
    this.vy-=pace.gravity*dt;
    const y=this.y+this.vy*dt;
    const floor=this.support;
    if(this.vy<=0&&y<=floor){
      this.y=floor;this.grounded=true;this.vy=0;
    }else if(this.vy>0&&w.contact(this.x,this.z,y)){
      this.vy=0; // A low lintel stops the head, not lateral movement.
    }else this.y=y;
    w.floorAt(this.x,this.z,this.y+.001,0);
    this.wet=max(0,w.result.water-this.y);
  }
  tick(seconds,forward=0,right=0,run=false){
    const elapsed=clamp(seconds,0,.125);
    if(!elapsed)return;
    const splashing=this.wet>.025,airborne=!this.grounded;
    const speed=(run?pace.run:pace.walk)*(splashing?.61:1);
    const scale=speed/max(1,hypot(forward,right));
    const c=cos(this.yaw),s=sin(this.yaw);
    const vx=(c*forward-s*right)*scale,vz=(s*forward+c*right)*scale;
    // At 30, 45 or 90 Hz, subtracting two RAF timestamps can put the
    // duration just above an exact tick. Ignore one nanosecond of roundoff
    // only when counting substeps. Integrate the full interval below.
    const n=max(1,Math.ceil((elapsed-1e-9)*90)),dt=elapsed/n;
    let travel=0;
    for(let i=0;i<n;i++){
      const damping=1-exp(-dt*(this.grounded?(forward||right?13:21):5.8));
      this.vx+=(vx-this.vx)*damping;this.vz+=(vz-this.vz)*damping;
      if(hypot(this.vx,this.vz)<.004)this.vx=this.vz=0;
      const x=this.x,z=this.z;
      if(this.vx||this.vz)this.move(this.vx*dt,this.vz*dt);
      this.fall(dt);
      travel+=hypot(this.x-x,this.z-z);
      const smooth=1-exp(-dt*(this.grounded?15:31));
      this.eyeBase+=clamp((this.y-this.eyeBase)*smooth,-dt*7,dt*7);
      this.eyeBase=clamp(this.eyeBase,this.y-.31,this.y+.23);
    }
    this.distance+=travel;this.speed=travel/elapsed;
    // The pair of footsteps, the optical wake and the vertical bob use
    // one stride clock. A short sole contact also marks the first wet step.
    const beat=Math.floor(this.gait/Math.PI);
    if(this.grounded)this.gait+=Math.PI*travel/(splashing?.646:run?1.36:.829);
    const entered=!splashing&&this.wet>.025;
    if(this.grounded&&(airborne||entered||Math.floor(this.gait/Math.PI)>beat)){
      this.steps++;
      this.impact=airborne?1.3:entered?1.09:clamp(.65+.127*this.speed,.64,1.26);
    }
    const amplitude=this.grounded?clamp(this.speed/pace.walk,0,1.36):0;
    this.stride+=(amplitude-this.stride)*(1-exp(-elapsed*13));
  }
  pose(camera,noBob=false){
    const k=noBob?0:this.stride;
    const lateral=.015*sin(this.gait)*k;
    camera.position.set(this.x-lateral*sin(this.yaw),
      this.eyeBase+eyeHeight+.016*sin(2*this.gait)*k,this.z+lateral*cos(this.yaw));
    camera.rotation.set(this.pitch,-Math.PI/2-this.yaw,-.00165*k*sin(this.gait),'YXZ');
    camera.updateMatrixWorld();
  }
}
