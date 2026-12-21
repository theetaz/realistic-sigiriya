import {
  AdditiveBlending,BufferGeometry,DoubleSide,Float32BufferAttribute,Group,
  Mesh,ShaderMaterial
} from 'three';
import {lampRows,lampOffset,wickY} from './garden.mjs';

// The flame and halo share an individual rhythm. Only the upper tongue
// bends. The wick and average light cast onto the room stay in place.
const dance=`
  attribute float phase;
  uniform float wickTime;
  vec3 draft(){
    float t=wickTime*9.1+phase;
    float strength=1.-smoothstep(8.,20.,distance(cameraPosition,position));
    float lean=.48*sin(t*1.061)+.38*sin(t*1.917)+.14*sin(t*4.137);
    float pulse=.51*sin(t+phase)+.35*sin(t*2.317)+.14*sin(t*3.13);
    return strength*vec3(lean,pulse,.73*sin(t*.71)+.27*sin(t*2.15));
  }`;
export function lamps(clock,sources=lampRows.flatMap(x=>[-1,1].map(s=>[x,wickY,s*lampOffset]))){
  const group=new Group(),positions=[],tones=[],faces=[],glare=[],offsets=[],index=[];
  const firePhase=[],haloPhase=[];
  group.name='Light along the causeway';
  group.wicks=sources;
  const n=9;
  for(const [id,[x,y,z]] of sources.entries()){
    const side=Math.sign(z),phase=30*Math.sin(x*13.591+z*2.081);
    const h=.169+.025*Math.cos(2.9*x+side*3.93);
    const radii=[.012,.037,.031,.013,.0011],steps=[0,.25,.5,.75,1];
    const start=positions.length/3;
    for(const [j,f] of steps.entries()){
      for(let i=0;i<n;++i){
        const a=i*2*Math.PI/n;
        const bend=f*f*(.034+.016*Math.sin(id+side));
        positions.push(x+.6*bend+radii[j]*Math.sin(a),y-.003+f*h,z-bend+radii[j]*Math.cos(a));
        tones.push(f);firePhase.push(phase);
        if(!j)continue;
        const k=start+j*n+i,t=start+j*n+(i+1)%n;
        faces.push(k-n,t-n,k,k,t-n,t);
      }
    }
    const b=glare.length/3;
    for(let i=0;i<4;i++){
      glare.push(x,y+h*.41,z-.005);haloPhase.push(phase);
      offsets.push(i%2*2-1,Math.floor(i/2)*2-1);
    }
    index.push(b,b+1,b+3,b,b+3,b+2);
  }
  const fire=new BufferGeometry();
  fire.setAttribute('position',new Float32BufferAttribute(positions,3));
  fire.setAttribute('height',new Float32BufferAttribute(tones,1));
  fire.setAttribute('phase',new Float32BufferAttribute(firePhase,1));
  fire.setIndex(faces);
  const flame=new Mesh(fire,new ShaderMaterial({
    side:DoubleSide,uniforms:{wickTime:clock},
    vertexShader:`
      ${dance}
      attribute float height;
      varying float t;
      void main(){
        vec3 movement=draft();
        t=height*(1.-.091*movement.y);
        vec3 p=position+movement*height*height*vec3(.034,.031,.021);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
    fragmentShader:`
      varying float t;
      void main(){
        float core=1.-smoothstep(.42,.93,t);
        gl_FragColor=vec4(1.,.51+core*.48,.074+core*.52,1.);
        #include <colorspace_fragment>
      }`
  }));
  const haze=new BufferGeometry();
  haze.setAttribute('position',new Float32BufferAttribute(glare,3));
  haze.setAttribute('offset',new Float32BufferAttribute(offsets,2));
  haze.setAttribute('phase',new Float32BufferAttribute(haloPhase,1));
  haze.setIndex(index);
  const halo=new Mesh(haze,new ShaderMaterial({
    transparent:true,blending:AdditiveBlending,depthWrite:false,uniforms:{wickTime:clock},
    vertexShader:`
      ${dance}
      attribute vec2 offset;
      varying vec2 coord;
      varying float reach;
      void main(){
        vec3 movement=draft();
        vec4 p=modelViewMatrix*vec4(position+.008*movement,1.);
        float d=-p.z;
        coord=offset;
        reach=(1.+.139*movement.y)*(1.-.86*smoothstep(82.,900.,d));
        p.xy+=offset*(.54+.0019*d);
        gl_Position=projectionMatrix*p;
      }`,
    fragmentShader:`
      varying vec2 coord;
      varying float reach;
      void main(){
        vec2 st=coord*vec2(1.09,.93);
        float r=length(st);
        float w=.477*exp(-r*8.7)+.084*exp(-r*3.29)+.479*exp(-r*r*163.);
        gl_FragColor=vec4(1.,.216,.024,reach*w*(1.-smoothstep(.59,1.,r)));
        #include <colorspace_fragment>
      }`
  }));
  halo.renderOrder=3;
  group.add(flame,halo);
  return group;
}

// Only the closest bowl on each side casts a pool of warm light. Evaluate
// these two sources locally instead of passing 36 lights to every shader.
const distances=lampRows.map(x=>'{ float q=('+x.toFixed(3)+')-p.x; if(abs(q)<abs(dx))dx=q; }').join('\n');
export const lamplight=`
  vec3 bowlLight(vec3 ray,vec3 N,vec3 V,vec3 albedo,float metal){
    float d2=max(.001,dot(ray,ray));
    vec3 L=ray*inversesqrt(d2);
    float diffuse=max(.0,dot(L,N));
    float specular=pow(max(0.,dot(N,normalize(L+V))),mix(19.,48.,metal));
    vec3 glow=vec3(1.71,.535,.121)/(.284+d2);
    return glow*(albedo*(.082+.87*diffuse)+specular*mix(.018,.39,metal));
  }
  vec3 lampLight(vec3 p,vec3 N,vec3 V,vec3 albedo,float metal){
    if(abs(p.z)>6.4||p.y>4.1)return vec3(0.);
    float dx=12.;
    ${distances}
    if(abs(dx)>5.5)return vec3(0.);
    vec3 delta=vec3(dx,${wickY+.071}-p.y,${lampOffset}-p.z);
    vec3 rgb=bowlLight(delta,N,V,albedo,metal);
    delta.z=-${lampOffset}-p.z;
    rgb+=bowlLight(delta,N,V,albedo,metal);
    return rgb*(1.-smoothstep(3.,5.5,abs(dx)))*(1.-smoothstep(4.,6.4,abs(p.z)));
  }
`;

// A wick may cover less than a mirror texel. Follow the reflected ray
// through the plane of the flames and integrate its footprint analytically.
export const reflectedLamps=`
  vec3 flameSparkle(vec3 pos,vec3 ray,float distanceToEye){
    if(abs(pos.z)>24.||pos.x > -304.||pos.x < -614.||ray.y<.03)return vec3(0.);
    float reach=(${wickY+.076}-pos.y)/ray.y;
    vec3 p=pos+reach*ray;
    float dz=abs(p.z)-${lampOffset};
    if(abs(dz)>1.38)return vec3(0.);
    float dx=12.;
    ${distances}
    vec2 delta=vec2(dx,-dz*sign(p.z));
    float spread=.072+.012*reach;
    float along=dot(delta,ray.xz);
    float area=max(.0,dot(delta,delta)-along*along*.916)/pow(spread,2.);
    float beam=exp(-2.39*area)*.52+exp(-.38*area)*.071;
    return vec3(1.,.317,.060)*beam*(1.-smoothstep(6.,39.,distanceToEye))/
      (.69+.003*reach*reach);
  }
`;
