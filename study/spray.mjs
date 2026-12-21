import {
  BufferGeometry,Float32BufferAttribute,Points,ShaderMaterial
} from 'three';
import {fountains,poolY,falls,fallDuration,opening,pressureStone,impactRadius} from './garden.mjs';
import {sequence} from './trees.mjs';

// Each droplet starts at a stone nozzle. Vertical speed and gravity give the
// time of flight. Horizontal speed is chosen for the same annulus as the wake.
export function fountainSpray(time,compact){
  const rand=sequence(23207),base=[],motion=[],params=[];
  const h=.817,gravity=9.81;
  for(const [index,[x,z]] of fountains.entries()){
    if(index>=4){
      // Low jets rise from four drilled holes. The fan angle disperses
      // the stream into beads as it falls beyond the submerged rim.
      for(let j=0;j<pressureStone.perforations;j++){
        const [u,v]=opening(j);
        for(let k=0;k<(compact?286:460);++k){
          const x0=u+(rand()-.5)*.032,z0=v+(rand()-.5)*.032;
          const speed=(2.058+.541*rand())*(1+.092*Math.cos(j*2.7));
          const rim=rand()<.44,top=pressureStone.height;
          const duration=(speed+Math.sqrt(speed*speed+2*gravity*(top-poolY)))/gravity;
          const a=Math.atan2(v,u)+(rand()-.5)*(rim?1.38:.48);
          const r=rim?impactRadius(index)+.27*(rand()-.5):pressureStone.offset+.23*rand();
          base.push(x+x0,top,z+z0);
          motion.push(r*Math.cos(a)-x0,speed,r*Math.sin(a)-z0,duration);
          params.push(rand(),(.007+.015*rand())*(compact?1.17:1),rim?0:.73,rand());
        }
      }
      continue;
    }
    const n=(index<2?3900:1270)*(compact?.57:1);
    for(let i=0;i<n;++i){
      const phi=rand()*6.283185307,core=rand()<.78;
      const theta=core?i%9*.698132+.092*Math.cos(phi):phi;
      const bubble=rand()<.13;
      const k=rand();
      const speed=7.78*(.93+.085*rand())*(bubble?.14:core?.87+.13*k:.48+.23*k);
      const y=bubble?poolY:h;
      const period=(speed+Math.sqrt(speed*speed+2*gravity*(y-poolY)))/gravity;
      const r=impactRadius(index)+(rand()+rand()-1)*.26;
      const start=bubble?r:0.009+0.029*rand();
      // The centre plume separates into fine drops near the crest.
      const end=bubble?r+0.07+0.21*rand():core?.061+rand()**3*.53:r;
      base.push(x+Math.cos(theta)*start,y,z+Math.sin(theta)*start);
      motion.push((end-start)*Math.cos(theta),speed,(end-start)*Math.sin(theta),period);
      params.push(rand(),(0.0062+rand()**1.48*.025)*(compact?1.26:1),core&&!bubble?1:0,rand());
    }
  }
  for(const z of falls.z){
    for(let i=0;i<(compact?210:415);i++){
      const lateral=(rand()-.5)*falls.width;
      const speed=falls.speed*(.92+rand()*.31);
      base.push(falls.x,falls.y,z+lateral);
      motion.push(-speed*fallDuration,0,(rand()-.5)*.24,fallDuration);
      params.push(rand(),.006+.012*rand(),0,rand());
    }
    for(let i=0;i<(compact?260:470);i++){
      const dx=rand()-.5,j=rand()-.5;
      const speed=.45+1.58*rand();
      const period=2*speed/gravity;
      const hitX=falls.x-falls.speed*fallDuration;
      base.push(hitX+dx*.185,poolY,z+j*falls.width);
      motion.push(-.068-.253*rand()+dx*.48,speed,(rand()-.5)*.51,period);
      params.push(rand(),.007+.016*rand(),0,rand());
    }
  }
  const geo=new BufferGeometry();
  geo.setAttribute('position',new Float32BufferAttribute(base,3));
  geo.setAttribute('motion',new Float32BufferAttribute(motion,4));
  geo.setAttribute('params',new Float32BufferAttribute(params,4));
  const mat=new ShaderMaterial({
    transparent:true,depthWrite:false,
    uniforms:{time,screen:{value:670}},
    vertexShader:`
      attribute vec4 motion,params;
      uniform float time,screen;
      varying vec3 droplet;
      void main(){
        float phase=fract(time/motion.w+params.x);
        float t=phase*motion.w;
        // Constrain the core into nine slender jets. The weak cross-wind
        // bends the crest and separates the strands into returning drops.
        float lift=motion.y*t-4.905*t*t;
        float spread=mix(phase,phase*(.163+smoothstep(.16,.76,phase)*.837),params.z);
        vec3 p=position+vec3(motion.x*spread,lift,motion.z*spread);
        p.xz+=params.z*lift*vec2(.019,.007)*(.49+.3*sin(time*3.1+motion.y));
        p.z+=params.z*.011*sin((time-t)*15.2+phase*6.)*lift;
        vec4 mv=modelViewMatrix*vec4(p,1.0);
        gl_Position=projectionMatrix*mv;
        float size=screen*projectionMatrix[1][1]*params.y/max(0.12,-mv.z);
        float vertical=abs(motion.y-9.81*t);
        gl_PointSize=clamp(size*(1.0+vertical*.14),1.0,12.);
        droplet=vec3(params.w,vertical,min(1.,size)*smoothstep(0.,0.025,phase)*(1.+params.z*(.44+.61*(1.-smoothstep(.0,.48,phase)))));
      }`,
    fragmentShader:`
      varying vec3 droplet;
      uniform vec3 waterLight;
      void main(){
        vec2 q=gl_PointCoord*2.0-1.0;
        q.x*=1.+droplet.y*.14;
        float a=(1.-smoothstep(.19,.984,dot(q,q)))*droplet.z;
        if(a<.009)discard;
        float highlight=1.-smoothstep(.055,.417,length(q+vec2(.24,.336)));
        vec3 hue=mix(vec3(.268,.396,.424),vec3(.917,.979,.948),droplet.x);
        hue+=vec3(.44,.401,.376)*highlight;
        gl_FragColor=vec4(hue*waterLight,a*min(.883,.227+.465*droplet.x));
        #include <colorspace_fragment>
      }`
  });
  const jets=new Points(geo,mat);
  jets.name='Gravity fountain spray';
  jets.onBeforeRender=(renderer)=>{
    mat.uniforms.screen.value=(renderer.getRenderTarget()?.height??renderer.domElement.height)*.5;
  };
  return jets;
}
