import {IcosahedronGeometry,Mesh,MeshStandardMaterial,Vector3} from 'three';

const {abs,min,max,sin,cos,hypot}=Math;

// Intersect the actual pick ray with the current waterline. The eye may
// be zoomed and the shore may slope, so the centre of the screen and a
// fixed horizontal distance are not interchangeable.
export function cast(actor,camera,u=0,v=0){
  if(!actor.grounded||actor.wet<=.025)return;
  const level=actor.y+actor.wet,eye=camera.position;
  const ray=new Vector3(u,v,.5).unproject(camera).sub(eye).normalize();
  if(ray.y>=-.025)return;
  const t=(level-eye.y)/ray.y;
  const x=eye.x+t*ray.x,z=eye.z+t*ray.z;
  const dist=hypot(x-actor.x,z-actor.z);
  if(dist<.22||dist>5.5)return;
  const world=actor.world;
  const bed=world.floorAt(x,z,level+2.2,0);
  if(!Number.isFinite(bed)||bed>=level-.018||abs(world.result.water-level)>.005)return;
  const c=cos(actor.yaw),s=sin(actor.yaw);
  const x0=actor.x+.134*c-.206*s,z0=actor.z+.134*s+.206*c;
  const h0=max(.13,eye.y-level-.313),duration=.255+.101*dist;
  const arc={x,z,level,x0,z0,h0,duration};
  // Reject throws across the coping, steps and fountain drums. Test both
  // the line of sight and the lower part of the parabolic flight.
  const n=Math.ceil(dist/.086);
  for(let i=0;i<n;i++){
    const a=i/n,b=1-a;
    if(world.floorAt(x0*b+x*a,z0*b+z*a,level+2.2,0)>altitude(arc,a)-.012||
       world.floorAt(eye.x*b+x*a,eye.z*b+z*a,level+2.2,0)>eye.y*b+level*a)return;
  }
  return arc;
}

export const altitude=({level,h0,duration},a)=>level+(1-a)*(h0+4.905*duration*duration*a);

export function pebbles(activity,clock,onHit){
  const stone=new Mesh(new IcosahedronGeometry(.021,1),new MeshStandardMaterial({
    roughness:.74,color:0xb5865b,flatShading:true
  }));
  stone.name='Pebble';stone.scale.set(1.11,.676,.896);
  stone.visible=false;stone.layers.enable(3);activity.add(stone);
  let launch=-5,arc;
  function toss(actor,camera,u,v){
    if(arc||clock.value-launch<.45)return 'busy';
    const target=cast(actor,camera,u,v);
    if(!target)return 'miss';
    arc=target;launch=clock.value;
    return 'cast';
  }
  function update(){
    if(!arc)return;
    const {x,z,level,x0,z0,duration}=arc;
    const t=clock.value-launch;
    if(t>=duration){
      onHit(x,z,level,.954,(x-x0)/duration,(z-z0)/duration,.89);
      arc=null;stone.visible=false;
      return;
    }
    const a=min(1,max(0,t/duration));
    stone.visible=true;
    stone.position.set(x0+(x-x0)*a,altitude(arc,a),z0+(z-z0)*a);
    stone.rotation.set(.82+t*13,.16+t*4.6,-.91+t*22);
  }
  return {toss,update,get inAir(){return Boolean(arc)}};
}
