import {
  BufferGeometry,Float32BufferAttribute,Points,ShaderMaterial
} from 'three';
import {fountains,poolY,falls,fallDuration} from './garden.mjs';
import {sequence} from './trees.mjs';

// Each droplet starts at a stone nozzle. Vertical speed and gravity give the
// time of flight. Horizontal speed is chosen for the same annulus as the wake.
export function fountainSpray(time,compact){
  const rand=sequence(23207),base=[],motion=[],params=[];
  const h=0.799,gravity=9.81;
  for(const [index,[x,z]] of fountains.entries()){
    const n=(index<2?3900:1270)*(compact?0.57:1);
    for(let i=0;i<n;++i){
      const theta=rand()*6.283185307,core=rand()<.78;
      const bubble=rand()<.13;
      const k=rand();
      const speed=(index<4?7.78:5.64)*(.93+.085*rand())*(bubble?.14:core?.87+.13*k:.48+.23*k);
      const y=bubble?poolY:h;
      const period=(speed+Math.sqrt(speed*speed+2*gravity*(y-poolY)))/gravity;
      const r=1.54+(rand()+rand()-1)*.26;
      const start=bubble?r:0.009+0.029*rand();
      // The centre plume separates into fine drops near the crest.
      const end=bubble?r+0.07+0.21*rand():core?.047+rand()**3*.47:r;
      base.push(x+Math.cos(theta)*start,y,z+Math.sin(theta)*start);
      motion.push((end-start)*Math.cos(theta),speed,(end-start)*Math.sin(theta),period);
      params.push(rand(),(0.008+rand()**1.5*.033)*(compact?1.26:1),core&&!bubble?1:0,rand());
    }
  }
  for(const z of falls.z){
    for(let i=0;i<(compact?210:415);i++){
      const lateral=(rand()-.5)*falls.width;
      const speed=falls.speed*(.92+rand()*.31);
      base.push(falls.x,falls.y,z+lateral);
      motion.push(-speed*fallDuration,0,(rand()-.5)*.24,fallDuration);
      params.push(rand(),.008+.017*rand(),0,rand());
    }
    for(let i=0;i<(compact?260:470);i++){
      const dx=rand()-.5,j=rand()-.5;
      const speed=.45+1.58*rand();
      const period=2*speed/gravity;
      const hitX=falls.x-falls.speed*fallDuration;
      base.push(hitX+dx*.185,poolY,z+j*falls.width);
      motion.push(-.068-.253*rand()+dx*.48,speed,(rand()-.5)*.51,period);
      params.push(rand(),.014+.021*rand(),0,rand());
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
        vec3 p=position+vec3(motion.x*phase,motion.y*t-4.905*t*t,motion.z*phase);
        vec4 mv=modelViewMatrix*vec4(p,1.0);
        gl_Position=projectionMatrix*mv;
        float size=screen*projectionMatrix[1][1]*params.y/max(0.12,-mv.z);
        float vertical=abs(motion.y-9.81*t);
        gl_PointSize=clamp(size*(1.0+vertical*.14),1.0,12.);
        droplet=vec3(params.w,vertical,min(1.,size)*smoothstep(0.,0.025,phase)*(1.+params.z*.33));
      }`,
    fragmentShader:`
      varying vec3 droplet;
      void main(){
        vec2 q=gl_PointCoord*2.0-1.0;
        q.x*=1.+droplet.y*.14;
        float a=(1.-smoothstep(.19,.984,dot(q,q)))*droplet.z;
        if(a<.009)discard;
        vec3 hue=mix(vec3(.39,.55,.57),vec3(1.,1.,.98),droplet.x);
        gl_FragColor=vec4(hue,a*(.21+.53*droplet.x));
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
