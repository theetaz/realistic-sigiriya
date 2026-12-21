import {BufferGeometry,Float32BufferAttribute,Points,ShaderMaterial,Vector4} from 'three';

// Short, dispersive wave packets. Each footprint is anchored to the site,
// so looking around or stepping backwards never drags the ripples along.
const slots=6;
export function footfalls(clock){
  const steps=Array.from({length:slots},()=>new Vector4(0,0,-10,0));
  const recent={value:-10};
  const motion=steps.map(()=>new Vector4());
  let last=0,cursor=0;
  function hit(x,z,y,power,vx=0,vz=0,scale=1){
    const i=cursor++%slots;
    recent.value=clock.value;
    motion[i].set(y,vx,vz,scale);
    return steps[i].set(x,z,clock.value,power);
  }
  function update(p,animate){
    if(last===p.steps)return;
    last=p.steps;
    if(!animate||p.wet<=.025||!p.grounded||!p.impact)return;
    const side=last%2?-.111:.111;
    const x=p.x-Math.sin(p.yaw)*side,z=p.z+Math.cos(p.yaw)*side;
    return hit(x,z,p.y+p.wet,p.impact*(.75+Math.min(.4,p.wet)),p.vx,p.vz);
  }
  return {update,hit,uniforms:{footprints:{value:steps},splashes:{value:motion},wetStep:recent}};
}

export const wakes=`
  if(d<15.&&time-wetStep<2.8){
    for(int k=0;k<${slots};k++){
      vec4 foot=footprints[k];
      vec4 stroke=splashes[k];
      if(abs(poolWorld.y-stroke.x)>.01)continue;
      float elapsed=time-foot.z;
      vec2 offset=p-foot.xy;
      if(elapsed<0.||elapsed>=2.8||dot(offset,offset)>13.)continue;
      float radius=length(offset);
      float lead=radius-(.085+1.153*elapsed)*(.56+.44*stroke.w)+.026*sw.b;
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
export const wakeUniforms=`uniform vec4 footprints[${slots}],splashes[${slots}]; uniform float wetStep;`;

// Integrate the main slope into a few millimetres of height at a pad.
// Reuse the footprint's position, speed, scale and decaying envelope.
export const heave=`
  if(breeze-wetStep<2.8&&distance(position,cameraPosition)<16.){
    for(int k=0;k<${slots};k++){
      vec4 foot=footprints[k],stroke=splashes[k];
      float age=breeze-foot.z;
      vec2 delta=position.xz-foot.xy;
      if(age<0.||age>=2.8||abs(stroke.x-.48)>.015||dot(delta,delta)>13.)continue;
      float radius=length(delta);
      float lead=radius-(.085+1.153*age)*(.56+.44*stroke.w);
      float wave=lead/(.075+.148*age);
      float envelope=onTop*foot.w*exp(-wave*wave)*(1.-smoothstep(.0,2.8,age));
      float phase=lead*31.5+age*2.9;
      transformed.y+=.0076*sin(phase)*envelope;
      transformed.xz+=.0052*cos(phase)*envelope*delta/max(radius,.001);
    }
  }`;

// Short-lived drops use the exact same contact, velocity and clock as the
// wave packet. Each bead completes its arc at the original water level.
export function droplets(time,events,compact){
  const g=new BufferGeometry(),params=[];
  const count=compact?43:79;
  for(let i=0;i<slots;i++)for(let j=0;j<count;j++){
    params.push(i,j*2.399963+i*1.378,(j*29%79)/79,(j*43%81)/81);
  }
  g.setAttribute('position',new Float32BufferAttribute(new Float32Array(params.length/4*3),3));
  g.setAttribute('seed',new Float32BufferAttribute(params,4));
  const size={value:1};
  const m=new ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:{time,screen:size,...events.uniforms},
    vertexShader:`
      attribute vec4 seed;
      uniform float time,screen;
      ${wakeUniforms}
      varying vec3 bead;
      void main(){
        int slot=int(seed.x);
        vec4 fall=footprints[slot],boot=splashes[slot];
        float age=time-fall.z-.049*seed.z;
        float speed=(.55+seed.z*1.64)*sqrt(fall.w)*boot.w;
        float duration=speed/4.905;
        if(age<0.||age>=duration||fall.w<.04){
          gl_Position=vec4(3.,3.,3.,1.);gl_PointSize=1.;return;
        }
        vec2 radial=vec2(cos(seed.y),sin(seed.y));
        vec2 drift=radial*(.45+seed.w*1.44)*(.47+fall.w*.51)+boot.yz*.29;
        vec2 p=fall.xy+radial*.062*boot.w+age*drift;
        vec4 eye=viewMatrix*vec4(p.x,boot.x+age*(speed-4.905*age),p.y,1.);
        gl_Position=projectionMatrix*eye;
        float h=abs(speed-9.81*age);
        float extent=screen*projectionMatrix[1][1]*(.0023+.0053*seed.w)*sqrt(boot.w)/max(.08,-eye.z);
        gl_PointSize=clamp(extent*(1.+.18*h),1.,22.);
        bead=vec3(seed.w,h,min(1.,extent)*smoothstep(0.,.016,age)*(1.-smoothstep(.85,1.,age/duration)));
      }`,
    fragmentShader:`
      varying vec3 bead;
      uniform vec3 waterLight;
      void main(){
        vec2 p=gl_PointCoord*2.-1.;
        p.x*=1.+bead.y*.24;
        float rim=dot(p,p);
        float a=(1.-smoothstep(.53,1.,rim))*bead.z;
        if(a<.018)discard;
        float spec=1.-smoothstep(.04,.44,length(p+vec2(.24,.38)));
        vec3 hue=mix(vec3(.056,.123,.123),vec3(.69,.789,.781),smoothstep(.11,.76,rim));
        hue+=vec3(.99,.88,.72)*(spec*1.96+.38*bead.x);
        gl_FragColor=vec4(hue*waterLight,a*(.48+.38*bead.x));
        #include <colorspace_fragment>
      }`
  });
  const drops=new Points(g,m);
  drops.frustumCulled=false;drops.name='Splashes';
  drops.layers.enable(3);
  drops.onBeforeRender=r=>{size.value=(r.getRenderTarget()?.height??r.domElement.height)*.5};
  return drops;
}

