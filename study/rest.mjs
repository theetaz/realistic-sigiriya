import {eyeHeight} from './walker.mjs';
import {watchShoal} from './shoals.mjs';
import {tr} from './language.mjs';
import {overlook} from './interiors.mjs';

// The same E action lowers the eyes at a wet tread or the reservoir.
// Keep the standing pose on solid ground so the return point always has
// headroom. The eyes move to the seat as the player turns towards the pool.
// The approach is from the open side, clear of the posts and the jar.
export function restingPose(actor,button,motion,queue,focus){
  const {x,z,base}=overlook;
  const eye={x:x-.23,y:base+1.286,z};
  const curve=t=>t*t*(3-2*t);
  let progress=0,sitting=false,turn=0,tilt=0,crouch=false;
  const wading=()=>actor.grounded&&actor.wet>.025;
  const within=()=>actor.grounded&&Math.abs(actor.y-base)<.045&&
    actor.x>x+.404&&actor.x<x+2.69&&Math.abs(actor.z-z)<.897;
  function show(){
    const available=sitting||progress>0||within()||wading();
    if(button.hidden===available)button.hidden=!available;
    const label=tr(sitting?'Stand up':wading()?'Crouch':'Sit down');
    if(button.lastElementChild.textContent!==label)button.lastElementChild.textContent=label;
  }
  function rise(){
    sitting=false;
    if(!crouch)turn=tilt=0;
    show();queue();
  }
  function toggle(){
    if(sitting||progress>0){rise();return}
    crouch=wading();
    if(!crouch&&!within())return;
    actor.stop();sitting=true;
    const diff=.012-actor.yaw;
    const view=crouch&&watchShoal(actor);
    turn=crouch?(view?.turn??0):Math.atan2(Math.sin(diff),Math.cos(diff));
    // Without a shoal, hold the patch of water already under the
    // observer's gaze as the eye descends.
    const gaze=Math.atan(Math.tan(actor.pitch)*(.936-actor.wet)/(eyeHeight-actor.wet));
    tilt=(crouch?(view?.pitch??Math.min(-.221,gaze)):-.241)-actor.pitch;
    show();queue();focus();
  }
  button.onclick=()=>{toggle();focus()};
  return {
    toggle,rise,
    get engaged(){return sitting||progress>0},
    get changing(){return progress!==(sitting?1:0)},
    get crouched(){return crouch&&sitting&&progress===1},
    reset(){crouch=sitting=false;progress=turn=tilt=0;show()},
    tick(dt,moving){
      if(moving&&sitting)rise();
      if(!this.changing)return;
      const before=curve(progress);
      const delta=motion.matches?1:dt/(crouch?.594:sitting?1.248:.742);
      progress=sitting?Math.min(1,progress+delta):Math.max(0,progress-delta);
      const change=curve(progress)-before;
      if(sitting||crouch)actor.look(change*turn,change*tilt);
    },
    pose(camera){
      show();
      if(!progress)return;
      const t=curve(progress);
      const p=camera.position;
      if(crouch){
        // Do not move the body across a waterline or into the next tread.
        p.y+=(actor.y+.936-p.y)*t;
      }else{
        p.x+=(eye.x-p.x)*t;p.z+=(eye.z-p.z)*t;
        p.y+=(eye.y-p.y)*curve(Math.max(0,(progress-.407)/.593));
      }
      camera.updateMatrixWorld();
    }
  };
}
