import {Vector4} from 'three';

// Short, dispersive wave packets. Each footprint is anchored to the site,
// so looking around or stepping backwards never drags the ripples along.
const slots=6;
export function footfalls(clock){
  const steps=Array.from({length:slots},()=>new Vector4(0,0,-10,0));
  const recent={value:-10};
  let last=0;
  function update(p,animate){
    if(last===p.steps)return;
    last=p.steps;
    if(!animate||p.wet<=.025||!p.grounded||!p.impact)return;
    const side=last%2?-.111:.111;
    const x=p.x-Math.sin(p.yaw)*side,z=p.z+Math.cos(p.yaw)*side;
    recent.value=clock.value;
    steps[last%slots].set(x,z,clock.value,p.impact*(.75+Math.min(.4,p.wet)));
  }
  return {update,uniforms:{footprints:{value:steps},wetStep:recent}};
}

export const wakes=`
  if(d<15.&&time-wetStep<2.8){
    for(int k=0;k<${slots};k++){
      vec4 foot=footprints[k];
      float elapsed=time-foot.z;
      vec2 offset=p-foot.xy;
      if(elapsed<0.||elapsed>=2.8||dot(offset,offset)>13.)continue;
      float radius=length(offset);
      float lead=radius-.085-1.153*elapsed+.026*sw.b;
      float width=.075+.148*elapsed;
      float wave=lead/width;
      float fade=foot.w*(1.-smoothstep(.0,2.8,elapsed));
      float amp=exp(-wave*wave)*fade*smoothstep(.011,.082,radius);
      float ring=cos(lead*31.5+elapsed*2.9)+.343*sin(lead*47.7-elapsed*1.6);
      slope+=.177*amp*ring*offset/max(radius,.001);
      foam+=smoothstep(.054,.206,sw.z+ripple.b)*amp*.064
        +fade*exp(-48.*radius*radius-8.6*elapsed)*(.26+.36*ripple.x);
    }
  }`;
export const wakeUniforms=`uniform vec4 footprints[${slots}]; uniform float wetStep;`;
