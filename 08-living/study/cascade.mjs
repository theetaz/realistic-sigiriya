import {Mesh,BufferGeometry} from 'three';
import {receiveGardenShadows} from './garden-light.mjs';
import {falls,poolY,fallDuration} from './garden.mjs';

// The runnel on the island leads into a gravity-driven sheet. Use time
// since passing the lip as a material coordinate. It is negative on the
// horizontal runnel, then grows as sqrt(drop), stretching the same ripple
// into a longer filament without stretching the paving behind it.
const cascade=`
    float drop=max(0.,${falls.y}-poolWorld.y);
    float flight=sqrt(drop/4.905);
    float travel=flight+min(0.,(${falls.x}-poolWorld.x)/${falls.speed});
    float fall=clamp(flight/${fallDuration.toFixed(7)},0.,1.);
    float centre=sign(p.y)*${falls.z[1]};
    float side=(p.y-centre)/(1.-.18*flight);
    float edge=abs(side)*${(2/falls.width).toFixed(6)};
    float contact=smoothstep(.57,1.,fall);
    float stream=travel-time;
    // The lip controls the broad channels. Smaller folds change velocity
    // and drag bubbles along with the water, including at the edges.
    vec3 fold=texture2D(wind,vec2(side*.179+centre*.7,stream*.057+side*.019)).rgb-.502;
    vec3 surge=texture2D(wind,vec2(side*.091+stream*.012,stream*.112)).rgb-.502;
    float width=side+.091*fold.r+.052*surge.b*fall;
    vec3 veil=texture2D(wind,vec2(width*.57,stream*.18+.032*surge.y),.16).rgb-.502;
    vec3 beads=texture2D(wind,vec2(width*1.38+.112*fold.y,stream*.233+.062*veil.b),.42).rgb-.502;
    float turbulent=.45*veil.r+.34*surge.z+.25*beads.y+.47*fold.b;
    vec3 tangent=normalize(vec3(-9.81*flight,${falls.speed},0.));
    vec3 face=normalize(tangent+vec3(tangent.y,-tangent.x,0.)*
        (.842*surge.x+.691*veil.y+.46*beads.x)+
        vec3(0.,0.,1.)*(fold.x+1.94*veil.r+.68*surge.z+.728*beads.y));
    vec3 ray=reflect(-v,face);
    float light=clamp(dot(outgoingLight,vec3(2.4,6.,1.4)),0.,1.);
    float fresnel=pow(1.-min(1.,abs(dot(v,face))),3.7);
    float across=clamp(.153+.767*fresnel+.24*fold.z,0.,1.);
    float bright=pow(max(0.,dot(ray,sunVector)),72.);
    float top=1.-smoothstep(-.01,.082,travel);
    // Warm abutment through the thin falling water and the darker wet
    // course as the sheet leaves the stone. No static stripe up the channel.
    vec2 backdrop=mix(vec2(p.y,poolWorld.y),p.yx,top)+
      vec2(.37*face.z+.164*fold.y,.268*face.y+.32*surge.x);
    vec3 substrate=texture2D(bedrockMap,backdrop*.427).rgb*vec3(.69,.85,.85);
    float wet=.52+.26*surge.x+.11*veil.b;
    vec3 behind=mix(substrate,vec3(.028,.057,.058),wet);
    vec3 bank=vec3(.089,.122,.091)+vec3(.077,.059,.022)*(fold.y+surge.b);
    vec3 reflection=mix(bank,skyColour(ray),smoothstep(-.09,.34,ray.y));
    vec3 glass=mix(behind*waterLight,reflection,across)*(.76+.337*light);
    // Air is entrained progressively. Narrow silver ridges turn into
    // broken spray near the pool. Fade very fine flecks at a distance.
    float fringe=smoothstep(.61,.99,edge);
    float aerated=clamp(fall*.196+contact*.229+fringe*.11-.149+fold.z*.79+surge.r*.54,0.,.85);
    float ridge=1.-smoothstep(.006,.109,abs(veil.b+.413*fold.x+.242*beads.r));
    float foam=smoothstep(.033,.673,aerated+turbulent+.33*beads.z);
    float clearBand=1.-smoothstep(.0,.11,abs(.29*surge.y+fold.y-.134));
    float whitening=clamp((.22+.22*contact)*aerated+.51*foam+.213*ridge*(.28+fall)+
      .086*clearBand*fall+.027*(1.-top),.0,.83);
    vec3 milk=vec3(.812,.903,.921)*(.67+.33*light+beads.x*.24);
    outgoingLight=mix(glass,waterLight*milk,whitening);
    outgoingLight+=waterLight*(vec3(2.8,2.24,1.66)*bright*light+
      vec3(.32,.33,.31)*smoothstep(.16,.444,beads.g+veil.b)*(.17+.83*fall));
    float tear=fringe*.47+.19*fall+.21*contact+turbulent+.62*surge.x+.213*beads.r;
    float holes=smoothstep(.647,.956,tear+.135*fringe)*smoothstep(.15,.55,fall);
    float dense=.31+.185*top+.287*fresnel+.264*ridge+.136*fall+.638*whitening;
    diffuseColor.a=clamp(dense,.097,.96)*(1.-.94*holes);
`;

const folds=`
            if(transformed.y<${falls.y-.00001}){
              float fall=sqrt(max(0.,(${falls.y}-transformed.y)/4.905));
              float strand=sin((fall-time)*9.+transformed.z*16.);
              transformed.x+=fall*(.012*strand+.031*sin((fall-time)*11.+transformed.z*31.));
              transformed.z+=fall*(.024*strand+.032*cos((fall-time)*8.+transformed.z*11.));
            }
`;

// Separate just the two falling sheets. Opaque pools keep their depth
// writes, so steps, lilies and foot splashes retain the same occlusion.
// Keep the original buffers for the ground index, which is already built.
export function spillways(pool,clock,noise,sun,stone){
  const g=pool.geometry,points=g.attributes.position;
  const flat=[],sheet=[];
  for(let i=0;i<points.count;i+=3){
    const high=Math.max(points.getY(i),points.getY(i+1),points.getY(i+2));
    (high>poolY+.003?sheet:flat).push(i,i+1,i+2);
  }
  g.setIndex(flat);
  const channel=new BufferGeometry();
  for(const [name,attribute] of Object.entries(g.attributes))channel.setAttribute(name,attribute);
  channel.setIndex(sheet);
  const mat=pool.material.clone();
  mat.depthWrite=false;mat.transparent=true;mat.forceSinglePass=true;
  mat.customProgramCacheKey=()=> 'island-stream';
  mat.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,{time:clock,sunVector:sun,wind:{value:noise},bedrockMap:{value:stone}});
    shader.vertexShader=shader.vertexShader
      .replace('#include <common>','#include <common>\nvarying vec3 poolWorld; uniform float time;')
      .replace('#include <begin_vertex>','#include <begin_vertex>\n'+folds+
        'poolWorld=(modelMatrix*vec4(transformed,1.)).xyz;');
    shader.fragmentShader=shader.fragmentShader
      .replace('#include <common>',`#include <common>
        #define POOL_KIND 4
        varying vec3 poolWorld;
        uniform sampler2D wind,bedrockMap;
        uniform float time;
        uniform vec3 sunVector;`)
      .replace('#include <opaque_fragment>',`
        vec2 p=poolWorld.xz;
        vec3 v=normalize(cameraPosition-poolWorld);
        ${cascade}
        #include <opaque_fragment>`);
  };
  receiveGardenShadows(mat);
  const mesh=new Mesh(channel,mat);
  mesh.name='Island spillways';mesh.receiveShadow=true;
  mesh.layers.enable(3);mesh.renderOrder=-.1;
  return mesh;
}
