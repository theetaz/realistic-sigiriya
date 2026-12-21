// Measure continuous traversal only. A map opening, a long background
// pause or the 24 Hz water loop must never trigger a resolution change.
export function adaptiveResolution(){
  const scales=[1,.86,.72];
  let step=0;
  let frames=0,elapsed=0,slow=0,fast=0;
  function clear(){
    frames=elapsed=slow=fast=0;
  }
  return {
    get scale(){return scales[step]},
    reset(){step=0;clear()},
    sample(dt,moving){
      if(!moving||dt<=0||dt>.5){clear();return false}
      frames++;
      elapsed+=dt;
      if(elapsed<1-1e-9)return false;
      const fps=frames/elapsed;
      frames=elapsed=0;
      slow=fps<43?slow+1:0;
      fast=fps>56?fast+1:0;
      if(slow>=2&&step<scales.length-1)step++;
      else if(fast>=7&&step>0)step--;
      else return false;
      clear();
      return true;
    }
  };
}

const key='sigiriya.walk.v1';
export function walkMemory(storage,places,hash,onUnavailable=()=>{}){
  let enabled=true,saved,last='',pending='',lastWrite=0;
  function unavailable(){
    enabled=false;
    onUnavailable();
  }
  let value;
  try{
    value=storage.getItem(key);
  }catch{unavailable()}
  if(value==='off')enabled=false;
  if(enabled&&value&&!hash){
    try{saved=JSON.parse(value)}catch{} // Replace a damaged save on the next walk.
  }
  function flush(){
    if(!enabled||!pending)return;
    try{storage.setItem(key,pending);last=pending}catch{unavailable()}
    pending='';
  }
  return {
    get enabled(){return enabled},
    setEnabled(flag){
      pending=last='';
      try{
        if(flag)storage.removeItem(key);
        else storage.setItem(key,'off');
        enabled=flag;
      }catch{unavailable()}
    },
    restore(actor){
      if(!saved||!Array.isArray(saved.pose)||saved.pose.length!==5)return null;
      const {pose,home,hour}=saved;
      const index=places.findIndex(([slug])=>slug===home);
      const [x,y,z,yaw,pitch]=pose;
      if(index<0||!pose.every(Number.isFinite)||Math.hypot(x,z)>6300||Math.abs(y)>500||
         Math.abs(yaw)>Math.PI*2||pitch< -1.47||pitch>1.48||![0,1,2].includes(hour))return null;
      // Check clearance, floor height and depth against the current scene.
      if(!actor.place(...pose))return null;
      last=JSON.stringify(saved);
      return {index,hour};
    },
    remember(actor,home,hour,now,settled){
      if(!enabled||!actor.grounded)return;
      const {x,y,z,yaw,pitch}=actor;
      const record=JSON.stringify({pose:[x,y,z,yaw%(2*Math.PI),pitch],home:places[home][0],hour});
      pending=record===last?'':record;
      if(settled||now-lastWrite>=5000){flush();lastWrite=now}
    },
    flush
  };
}
