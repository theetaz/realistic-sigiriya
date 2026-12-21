import {shafts} from './air.mjs';
import {
  ShaderChunk,Color,Vector3,Vector2,DataTexture,RedFormat,LinearFilter,MathUtils
} from 'three';
import {lamplight} from './lamps.mjs';
import {noise,smooth} from './landform.mjs';

// Ease the transition into the next anisotropic mip on the fine chiselling.
// Unresolved normal slopes cause more sparkle than the same albedo detail.
const relief=ShaderChunk.normal_fragment_maps.replaceAll(
  'texture2D( normalMap, vNormalMapUv )',
  'textureGrad(normalMap,vNormalMapUv,dFdx(vNormalMapUv)*1.76,dFdy(vNormalMapUv)*1.76)'
);
const stoneColour=ShaderChunk.map_fragment.replace(
  'texture2D( map, vMapUv )',
  'textureGrad(map,vMapUv,dFdx(vMapUv)*1.29,dFdy(vMapUv)*1.29)'
);

// A fixed five-tap disk is stable when the same edge crosses screen pixels.
// Fade the outer texels of the camera-following shadow maps at their borders.
const shadow=ShaderChunk.shadowmap_pars_fragment
  .replace('interleavedGradientNoise( gl_FragCoord.xy ) * PI2','0.37')
  .replace('if ( frustumTest ) {',`
      if(onFoot>.5 && shadowRadius<1.6){
        float range=length(vViewPosition);
        shadowIntensity*=1.-(shadowRadius<1.25?smoothstep(3.,7.4,range):smoothstep(27.,41.,range));
      }
      if(frustumTest && shadowIntensity>0.){`)
  .replace('return mix( 1.0, shadow, shadowIntensity );',`
    vec2 inset=min(shadowCoord.xy,1.-shadowCoord.xy);
    float edge=smoothstep(.002,.124,min(inset.x,inset.y));
    // Both moving maps reach zero before their old and new footprints
    // separate. The broad sun map remains fixed over the whole rock.
    if(onFoot>.5 && shadowRadius<1.6)edge=1.;
    return mix(1.,shadow,shadowIntensity*edge);`);

// Site-relative lighting studies, not astronomical dates. Intensities here
// are linear. The sky, the mirrored camera and the spray share this state.
export const hours=[
  {name:'Late sun',angle:23.5,direct:5.15,sun:0xffe0b7,sky:0xc2dcff,bounce:0xffcca1,
    fill:.69,rim:.18,air:0xa7c7d7,density:.186,cloud:.39,water:0xfff7ed},
  {name:'Daylight',angle:54,direct:4.19,sun:0xfff7e7,sky:0xd9ecff,bounce:0xffdfc1,
    fill:.94,rim:.19,air:0xa0c6dc,density:.173,cloud:.32,water:0xf2fcff},
  {name:'Dusk',angle:8.7,direct:1.55,sun:0xffa164,sky:0x91b7fc,bounce:0xa1b6e0,
    fill:.43,rim:.16,air:0x6a83a8,density:.242,cloud:.22,water:0x8ba9d5}
];

// One lookup adds broad overlapping shadows on the plain. The projection
// follows the light through the treetops and up the rock face.
function brokenLight(){
  const n=384,field=new Uint8Array(n*n);
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const x=(i/n-.5)*8.6,y=(j/n-.5)*13.2;
    const k=noise(x,y)+.53*noise(x*2.17,y*2.05)+.26*noise(4.09*y,x*4.32)
      +.15*noise(x*8.01,y*9.3)+.09*noise(x*16,y*17);
    field[j*n+i]=Math.round(255*smooth(-.32,.68,k));
  }
  const map=new DataTexture(field,n,n,RedFormat);
  map.name='Cloud cover';
  map.magFilter=map.minFilter=LinearFilter;
  map.needsUpdate=true;
  return map;
}

// One conversion from local radiance to display colour, after scattering.
// Keep the mirror linear so a reflection never receives a second curve.
const response=`
  uniform vec3 sunlight,airTint,waterLight;
  uniform vec2 inverseSize;
  uniform float lightHeight,blueHour,mirrorPass,onFoot;
  vec3 develop(vec3 x){
    x=max(x,vec3(0.));
    if(mirrorPass>.5)return x;
    vec2 uv=gl_FragCoord.xy*inverseSize-.5;
    float edge=dot(uv,uv);
    x*=1.24-.31*edge;
    vec3 film=x*(1.9*x+.44)/(x*(1.9*x+.75)+.68);
    float gray=dot(film,vec3(.2126,.7152,.0722));
    return mix(film,vec3(gray),.076)+vec3(.0019,.00265,.004)*(1.-gray);
  }
`;

// Use a single directional sky function both on the sphere and for the
// unmirrored reflection of distant lakes. The horizon is joined to the haze.
// The zenith stays at the same point while the clouds follow the sun.
const firmament=`
  uniform sampler2D cloudSky;
  vec3 skyColour(vec3 d){
    float facing=clamp(dot(d,sunlight),0.,1.);
    float angle=atan(d.z,d.x)-atan(sunlight.z,sunlight.x);
    float elevation=asin(clamp(d.y,0.,1.));
    float polar=elevation/1.57079633;
    float rate=mix(1.31,.951,lightHeight);
    float v=polar*(1.+(rate-1.)*(1.-polar));
    float u=.591+angle*.15915494;
    // At the longitude seam adjacent pixels have angles just below pi
    // and just above -pi. Wrap the derivatives before choosing a mip.
    vec2 sampleAt=vec2(u,1.-v),sx=dFdx(sampleAt),sy=dFdy(sampleAt);
    sx.x-=round(sx.x);sy.x-=round(sy.x);
    vec3 image=textureGrad(cloudSky,sampleAt,sx,sy).rgb;
    // A wide band of fine distant clouds below the first bank. Keep the
    // horizon continuous around the azimuth seam and fade before zenith.
    vec3 high=texture2D(cloudSky,vec2(.278+u*2.,.955-2.86*polar)).rgb;
    float veil=smoothstep(.02,.42,high.r-.649*(high.b-high.r))
      *(1.-smoothstep(.024,.218,polar));
    float lower=1.-smoothstep(.0,.56,elevation);
    float luminance=dot(image,vec3(.239,.65,.111));
    float clouds=smoothstep(.0,.399,luminance-.80*(image.b-image.r));
    vec3 sky=mix(vec3(.582,.727,.852),vec3(.059,.157,.298),smoothstep(-.05,.598,elevation));
    float heat=pow(facing,4.);
    vec3 cloudColour=vec3(.997,.895,.795)*(.267+1.12*luminance);
    vec3 shade=mix(sky*.83+image*.231,cloudColour,.811*clouds);
    shade=mix(shade,vec3(.87,.774,.702)*(.53+high.r),.26*veil);
    shade+=vec3(.087,.054,.023)*lower*max(0.,cos(angle));
    shade+=vec3(.091,.077,.06)*smoothstep(.0,.92,lower)*clouds;
    shade+=vec3(1.,.836,.63)*(.43*heat+.91*pow(facing,40.));
    vec3 night=mix(vec3(.082,.154,.301),vec3(.016,.043,.115),smoothstep(0.,.61,elevation));
    night=mix(night,vec3(.251,.252,.336)*(.39+luminance),clouds);
    night=mix(night,vec3(.262,.212,.233)*(.63+high.r),.21*veil);
    night+=vec3(.835,.243,.075)*lower*(.196+heat*1.72)*(.48+clouds*.53)
      +vec3(.98,.467,.23)*pow(facing,36.)*.79;
    night+=vec3(.134,.039,.013)*lower*(.41+.66*clouds);
    shade=mix(shade,night,blueHour);
    vec3 horizon=airTint*(1.36-.19*blueHour)+vec3(.26,.133,.071)*heat;
    shade=mix(horizon,shade,smoothstep(-.042,.125,d.y));
    shade+=vec3(1.,.774,.481)*(1.-.86*blueHour)*smoothstep(.999976,.999996,facing)*9.;
    return shade;
  }
`;

const atmosphere=`
  uniform float density,landscape,shadowStrength,leafCoverage;
  uniform sampler2D cloudMap;
  float sunCover(vec3 p){
    vec2 point=p.xz-sunlight.xz*(p.y-95.)/sunlight.y;
    float mask=texture2D(cloudMap,point/4610.+vec2(.507,.489)).r;
    return 1.-shadowStrength*mask;
  }

`;

export function daylight(scene,sun,sky,rim,maps,compact,walking){
  const air=shafts(compact);
  const u={
    sunlight:{value:new Vector3()},waterLight:{value:new Color()},airTint:{value:new Color()},
    landscape:{value:1},lightHeight:{value:0},blueHour:{value:0},mirrorPass:{value:0},
    inverseSize:{value:new Vector2()},cloudMap:{value:brokenLight()},cloudSky:{value:maps.sky},
    leafCoverage:{value:0},density:{value:0},shadowStrength:{value:0},onFoot:{value:0}
  };
  scene.onBeforeRender=renderer=>{
    const dst=renderer.getRenderTarget(),canvas=renderer.domElement;
    u.onFoot.value=walking()?1:0;
    u.leafCoverage.value=u.onFoot.value&&dst?.samples>1?1:0;
    u.mirrorPass.value=dst?.texture.name==='Pool reflection'||dst?.texture.name==='Gallery reflection'?1:0;
    u.inverseSize.value.set(1/(dst?.width??canvas.width),1/(dst?.height??canvas.height));
  };
  // Chain the local surface effects, keeping their material cache keys.
  const visited=new Set();
  scene.traverse(obj=>{
    const mat=obj.material;
    if(!mat||visited.has(mat))return;
    visited.add(mat);
    if(mat.isShaderMaterial){
      Object.assign(mat.uniforms,u);
      if(mat.name==='Sky')mat.fragmentShader=response+firmament+mat.fragmentShader;
      return;
    }
    if(!mat.isMeshStandardMaterial)return;
    const previous=mat.onBeforeCompile,key=mat.customProgramCacheKey();
    const type=obj.userData.surface;
    const north=['05 ·','12 ·','13 ·','14 ·','06 ·','Lion Gate ·'].some(n=>obj.name.startsWith(n));
    const nightPool=['plaster','road','slab','runnel','masonry','bronze'].includes(type);
    const windows=obj.userData.layer==='palace'&&mat.map===maps.plaster;
    const metal=type==='bronze'&&!obj.userData.interior;
    mat.customProgramCacheKey=()=>key+'-daylight-2-'+type+'-'+windows+'-'+metal+'-'+north;
    mat.onBeforeCompile=function(shader,renderer){
      previous.call(this,shader,renderer);
      Object.assign(shader.uniforms,u);
      if(mat.normalMap){
        shader.fragmentShader=shader.fragmentShader
          .replace('#include <normal_fragment_maps>',relief)
          .replace('#include <map_fragment>',stoneColour);
      }
      const isWater=shader.fragmentShader.includes('#define POOL_KIND');
      shader.fragmentShader=shader.fragmentShader
        .replace('#include <shadowmap_pars_fragment>',shadow)
        .replace('#include <common>','#include <common>\n'+response+atmosphere+(isWater?firmament:'')+(nightPool?lamplight:''))
        .replace('#include <aomap_fragment>',`#include <aomap_fragment>
          vec3 sitePoint=cameraPosition-(vViewPosition*mat3(viewMatrix));
          float cover=sunCover(sitePoint);
          reflectedLight.directDiffuse*=cover;
          reflectedLight.directSpecular*=cover;
          ${north?`
          // Cool light from the open side of the plateau and a lower warm
          // return from the brick paving. The rock screens the southern sky.
          if(sitePoint.z< -95. && sitePoint.y>110.){
            vec3 gn=normal*mat3(viewMatrix);
            vec3 q=sitePoint-vec3(1.,125.,-118.);
            float opening=(1.-smoothstep(14.,21.,abs(q.x)))*(1.-smoothstep(11.,25.,abs(q.y)));
            opening*=smoothstep(94.,109.,-sitePoint.z)*(1.-smoothstep(154.,171.,-sitePoint.z));
            float skyward=max(0.,dot(gn,vec3(-.551,.759,-.351)));
            float returnLight=max(.0,dot(gn,vec3(.21,-.673,-.703)));
            vec3 reflected=vec3(.108,.133,.151)*skyward+vec3(.134,.097,.063)*returnLight;
            float daylight=1.-.622*blueHour;
            reflectedLight.indirectDiffuse+=diffuseColor.rgb*opening*daylight*(reflected+.021);
            if(blueHour>.5){
              float z=-131.+clamp(floor((sitePoint.z+131.)/10.+.5),-2.,0.)*10.;
              vec3 wick=vec3(1.,121.54,z);
              for(int k=0;k<2;k++){
                vec3 ray=wick+vec3(k==0?-8.54:8.54,0.,0.)-sitePoint;
                float attenuation=1./(.298+dot(ray,ray));
                float cosine=max(0.,dot(gn,normalize(ray)));
                totalEmissiveRadiance+=opening*vec3(3.21,1.15,.236)*diffuseColor.rgb*attenuation*(.11+cosine);
              }
            }
          }
          `:''}
          ${nightPool?`
          vec3 worldN=normal*mat3(viewMatrix);
          vec3 viewDir=normalize(cameraPosition-sitePoint);
          if(blueHour>.5){
            totalEmissiveRadiance+=lampLight(sitePoint,worldN,viewDir,diffuseColor.rgb,${metal?'1.':'0.'});
          }`:''}
          ${windows?`
          if(vColor.r<.057){
            float hatch=(.54+.28*sin(sitePoint.x*7.+sitePoint.z*3.764))
              *(.72+.24*sin(sitePoint.y*3.2));
            if(sitePoint.y<10.)hatch*=.48+.38*smoothstep(.35,.68,sin((sitePoint.x+sitePoint.z)*42.46));
            totalEmissiveRadiance+=blueHour*vec3(.99,.31,.069)*hatch;
          }`:''}
          ${metal?`
          vec3 r=reflect(-viewDir,worldN);
          float sky=.26+.74*smoothstep(-.04,.24,r.y);
          float trim=pow(1.-clamp(dot(viewDir,worldN),.0,1.),2.);
          reflectedLight.indirectSpecular+=sky*waterLight*(diffuseColor.rgb*(.25+.32*trim)+.015*trim);
          `:''}
          ${type==='runnel'?`
          float current=sin(sitePoint.x*9.7)*.006+sin(2.37*sitePoint.x)*.009;
          reflectedLight.indirectSpecular+=waterLight*vec3(.034+current,.044+current,.046+current);
          `:''}`)
        .replace('void main() {',air+'\nvoid main() {')
        .replace('#include <tonemapping_fragment>',`
          gl_FragColor.rgb=develop(aerialPerspective(gl_FragColor.rgb,sitePoint));`);
    };
  });
  return function setLighting(hour,x,z,stone,landscape){
    const l=hours[hour];
    const a=MathUtils.degToRad(l.angle);
    const dir=u.sunlight.value.set(x,0,z).normalize().multiplyScalar(Math.cos(a));
    dir.y=Math.sin(a);
    sun.position.copy(sun.target.position).addScaledVector(dir,520);
    sky.color.setHex(stone?l.sky:0xd1e8ff);
    sky.groundColor.setHex(stone?l.bounce:0xffd0ad);
    sky.intensity=stone?l.fill:.83;
    sun.color.setHex(stone?l.sun:0xffecd4);
    sun.intensity=stone?l.direct:4.42;
    rim.position.set(-dir.x,.53,-dir.z);
    rim.intensity=stone?l.rim:.27;
    u.density.value=l.density;
    u.landscape.value=landscape?1:0;
    u.shadowStrength.value=landscape?l.cloud:0;
    u.lightHeight.value=hour===1?1:0;
    u.blueHour.value=hour===2?1:0;
    u.airTint.value.setHex(l.air);
    u.waterLight.value.setHex(l.water);
  };
}
