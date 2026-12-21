import {
  WebGLRenderTarget,LinearMipmapLinearFilter,PerspectiveCamera,Matrix4,
  SRGBColorSpace,Vector3,Float32BufferAttribute
} from 'three';

// A wide, soft reflection of the opposing cliff on the curved lime plaster.
// The small camera looks inwards from the parapet. Reproject the reflected
// direction per fragment rather than treating the entire path as one plane.
export function galleryLight(renderer,scene,site,compact){
  const film=new WebGLRenderTarget(compact?320:640,compact?256:512);
  film.texture.name='Gallery reflection';
  film.texture.colorSpace=SRGBColorSpace;
  film.texture.generateMipmaps=true;
  film.texture.minFilter=LinearMipmapLinearFilter;
  const camera=new PerspectiveCamera(120,1.25,.082,18.6);
  const clip=new Matrix4(),look=new Vector3();
  const last=new Vector3(1e6,0,0);
  const field={value:null},ready={value:0};
  const geometry=site.children[11].geometry;
  const heights=new Float32Array(geometry.attributes.position.count).fill(-1);
  // Use the same smoothly turning normal for the long polished face and
  // its reflection camera. A normal per flight splits reflected figures at
  // each bend. The rolled crest and the basal course keep their hard edges.
  const line=site.trail.gallery;
  const axes=line.map((p,i)=>{
    const a=line[Math.max(0,i-1)],b=line[Math.min(i+1,line.length-1)];
    return new Vector3(a[2]-b[2],0,b[0]-a[0]).normalize();
  });
  for(const [segment,[start,levels,crest]] of geometry.burnished.entries()){
    for(let i=1,j=start;i<levels.length;i++,j+=6){
      // -1 is bare stone. Reserve a separate range for the matte return.
      const a=i<crest?levels[i-1]:-3-levels[i-1],b=i<crest?levels[i]:-3-levels[i];
      heights.set([a,a,b,a,b,b],j);
      if(i<crest&&b-a>1){
        for(const [n,end] of [0,1,1,0,1,0].entries()){
          const u=axes[segment+end];
          geometry.attributes.normal.setXYZ(j+n,u.x,0,u.z);
        }
      }
    }
  }
  geometry.setAttribute('wallHeight',new Float32BufferAttribute(heights,1));
  function refresh(eye,enabled){
    ready.value=0;
    if(!enabled||eye.y<68||eye.y>123||eye.x> -10||eye.x< -85||eye.z< -115||eye.z>56)return;
    let distance=9*9;
    for(let i=1;i<line.length;i++){
      const [x,y,z]=line[i-1],b=line[i];
      const dx=b[0]-x,dy=b[1]-y,dz=b[2]-z;
      const t=Math.max(0,Math.min(1,((eye.x-x)*dx+(eye.z-z)*dz)/(dx*dx+dz*dz)));
      const cx=x+t*dx,cy=y+t*dy+1.36,cz=z+t*dz;
      const d=(eye.x-cx)**2+(eye.y-cy)**2+(eye.z-cz)**2;
      if(d<distance){
        distance=d;
        look.lerpVectors(axes[i-1],axes[i],t).normalize();
        camera.position.set(cx,cy,cz).addScaledVector(look,-.957);
      }
    }
    if(distance>=9*9)return;
    ready.value=1-Math.max(0,(Math.sqrt(distance)-3.5)/5.5);
    if(!renderer.shadowMap.needsUpdate&&camera.position.distanceToSquared(last)<.0121)return;
    last.copy(camera.position);
    look.y=.422;
    camera.lookAt(look.add(camera.position));camera.updateMatrixWorld();
    clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
    const previous=renderer.getRenderTarget();
    const strength=ready.value;
    field.value=null;ready.value=0;
    try{
      renderer.setRenderTarget(film);
      renderer.render(scene,camera);
    }finally{
      renderer.setRenderTarget(previous);
      field.value=film.texture;ready.value=strength;
    }
  }
  return {refresh,uniforms:{galleryField:field,galleryClip:{value:clip},galleryActive:ready}};
}

export const polish=`
  if(silk>.001){
    vec3 n=normalize(mix(normalize(vNormal),normal,.065)*mat3(viewMatrix));
    vec3 v=normalize(cameraPosition-surfaceP);
    float tilt=1.-clamp(dot(n,v),0.,1.);
    float shine=.284+.431*pow(tilt,3.68);
    vec3 ray=reflect(-v,n);
    float exposure=.464+.426*max(n.y,0.);
    float dusk=1.-.56*blueHour;
    vec3 light=vec3(.716,.664,.549)*(.136+exposure*max(ray.y,0.))*dusk;
    if(galleryActive>.0){
      float depth=min(12.,4.16/max(.18,dot(n,ray)));
      vec4 uvw=galleryClip*vec4(surfaceP+ray*depth,1.);
      vec2 st=.5+.5*uvw.xy/max(.01,uvw.w);
      float limit=max(abs(st.x-.5),abs(st.y-.5));
      float border=(1.-smoothstep(.392,.495,limit))*smoothstep(.07,.37,uvw.w);
      vec3 colour=textureLod(galleryField,clamp(st,.01,.99),.924+.46*broad+fine*.242).rgb;
      light=mix(light,colour,galleryActive*border);
    }
    float damp=smoothstep(.03,.46,glazeHeight+.183*fine);
    reflectedLight.indirectSpecular+=light*shine*silk*(.48+.65*damp)*vec3(1.,.914,.799);
    reflectedLight.indirectDiffuse+=diffuseColor.rgb*silk*dusk*(.042+.061*damp);
  }`;
