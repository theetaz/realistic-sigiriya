import {
  WebGLRenderTarget,PerspectiveCamera,Plane,Frustum,Box3,Matrix4,Vector3,Vector4,DataTexture,
  LinearFilter,LinearMipmapLinearFilter,RepeatWrapping
} from 'three';
import {poolY,fountains,falls,fallDuration} from './garden.mjs';
import {sequence} from './trees.mjs';

// Tabulate the slopes of a periodic superposition of short wind waves. Integer
// frequency pairs make opposite edges meet. Filtering the slope field with
// mipmaps lets small wavelets disappear gradually at the far bank.
function waveField(){
  const n=384,field=new Float32Array(n*n*4),rand=sequence(57739);
  const inverse=2*Math.PI/n;
  for(let mode=0;mode<38;mode++){
    const angle=(rand()-0.5)*(mode<24?1.67:5.86);
    const scale=3+rand()**1.8*62;
    const fx=Math.round(Math.cos(angle)*scale),fz=Math.round(Math.sin(angle)*scale);
    const weight=0.46+rand()*0.54,phase=rand()*6.28;
    const a=fx*weight/scale,b=fz*weight/scale;
    const wave=Float32Array.from({length:n},(_,i)=>Math.sin(i*inverse+phase));
    for(let j=0;j<n;j++){
      let row=(j*fz+n*n)%n;
      for(let i=0;i<n;i++){
        const k=(i+j*n)*4,v=wave[row];
        field[k]+=a*v;field[k+1]+=b*v;
        field[k+2]+=weight*wave[(row+n/4)%n];
        row=(row+fx+n)%n;
      }
    }
  }
  const bytes=new Uint8Array(field.length);
  for(let k=0;k<field.length;k++){
    bytes[k]=k%4===3?255:Math.max(0,Math.min(255,128+field[k]*14.6));
  }
  const tex=new DataTexture(bytes,n,n);
  tex.name='Wind wave slopes';tex.wrapS=tex.wrapT=RepeatWrapping;
  tex.magFilter=LinearFilter;tex.minFilter=LinearMipmapLinearFilter;
  tex.generateMipmaps=true;tex.needsUpdate=true;
  return tex;
}

// These planes share their slope texture. Only the close garden needs a
// mirrored render. Higher and more distant water uses sky and shoreline tint.
export function poolOptics(renderer,scene,court,summit,lakes,maps,sun,compact){
  const ponds=court.children.find(o=>o.userData.surface==='water');
  const target=new WebGLRenderTarget(compact?640:1280,compact?448:832);
  target.texture.name='Western water reflection';
  const mirror=new PerspectiveCamera(),proj=new Matrix4(),eye=new Vector3();
  const plane=new Plane(),cut=new Vector4(),farCorner=new Vector4();
  const up=new Vector3(0,1,0),aim=new Vector3(),view=new Matrix4(),frustum=new Frustum();
  const bounds=new Box3(new Vector3(-657,0,-135),new Vector3(-258,1.1,135));
  const wind=waveField();
  const time={value:0},direction={value:new Vector3()},active={value:0};
  const sourcePositions=fountains.map(([x,z])=>
    '{ vec2 q=p-vec2('+x.toFixed(2)+','+z.toFixed(2)+'); if(dot(q,q)<dot(radial,radial))radial=q; }').join('\n');
  function finish(mat,mode){
    const base=mat.onBeforeCompile;
    mat.customProgramCacheKey=()=> 'polished-water-'+mode;
    mat.onBeforeCompile=(shader,context)=>{
      base.call(mat,shader,context);
      Object.assign(shader.uniforms,{
        time,wind:{value:wind},mirrorImage:{value:target.texture},mirrorMatrix:{value:proj},
        sunVector:direction,mirrorReady:active,clouds:{value:maps.sky}
      });
      shader.vertexShader=shader.vertexShader
        .replace('#include <common>','#include <common>\nvarying vec3 poolWorld;')
        .replace('#include <begin_vertex>',`#include <begin_vertex>
          poolWorld=(modelMatrix*vec4(transformed,1.0)).xyz;`);
      shader.fragmentShader=shader.fragmentShader
        .replace('#include <common>',`#include <common>
          #define POOL_KIND ${mode}
          varying vec3 poolWorld;
          uniform float time;
          uniform sampler2D wind,mirrorImage,clouds;
          uniform mat4 mirrorMatrix;
          uniform vec3 sunVector;
          uniform float mirrorReady;`)
        .replace('#include <opaque_fragment>',`
          vec2 p=poolWorld.xz;
          vec3 toEye=cameraPosition-poolWorld;
          float d=length(toEye);
          vec3 v=toEye/max(0.01,d);
          vec2 u=(p+vec2(time*.31,time*.079))/7.13;
          vec3 sw=texture2D(wind,u).rgb-0.502;
          vec2 u2=mat2(0.748,0.664,-0.664,0.748)*p/3.07+vec2(-.076,.05)*time;
          vec3 ripple=texture2D(wind,u2).rgb-0.502;
          vec3 broad=texture2D(wind,p/28.1+vec2(time*.007,0.)).rgb-0.502;
          vec2 slope=sw.xy*.16+ripple.xy*.116+broad.xy*.078;
          float foam=0.;
          float edge=1.;
          #if POOL_KIND == 1
            vec2 radial=vec2(999.);
            ${sourcePositions}
            float r=length(radial);
            float attenuation=exp(-0.49*abs(r-1.6))*smoothstep(.85,1.39,r);
            float band=21.4*(r-1.56)-time*17.2+sw.z*0.92;
            slope+=normalize(radial+0.001)*attenuation*(.056*cos(band)+.023*sin(band*1.63+time*3.1));
            foam=exp(-pow(abs(r-1.54+sw.z*.45)/.22,2.))*clamp(.17+sw.z*1.8+ripple.y*1.6,0.,.93);
            edge=smoothstep(.04,1.27,abs(p.y)-2.);
            vec2 mouth=vec2(p.x-(${(falls.x-falls.speed*fallDuration).toFixed(4)}),abs(p.y)-${falls.z[1]});
            vec2 wake=vec2(mouth.x,sign(p.y)*sign(mouth.y)*max(0.,abs(mouth.y)-.45));
            float impact=length(wake);
            slope+=normalize(wake+vec2(.0001))*.082*cos(19.2*impact-16.*time)*exp(-impact*1.14);
            foam+=exp(-6.3*impact*impact)*clamp(.65+sw.z*1.6+ripple.x*1.21,.06,.86);

          #endif
          vec3 normalW=normalize(vec3(-slope.x,1.,-slope.y));
          vec3 ref=reflect(-v,normalW);
          float theta=clamp(dot(normalW,v),0.,1.);
          float fresnel=0.034+0.966*pow(1.-theta,4.35);
          float luma=clamp(dot(outgoingLight,vec3(2.4,6.,1.4)),0.,1.);
          float skyU=(atan(ref.z,ref.x)-atan(sunVector.z,sunVector.x))*.159155+.591;
          float skyV=1.-asin(clamp(ref.y,0.,1.))*.802;
          vec3 reflected=mix(vec3(.50,.621,.665),texture2D(clouds,vec2(skyU,skyV)).rgb,.6);
          vec3 pond=vec3(.039,.093,.069)*(.72+.42*luma+.43*broad.z);
          #if POOL_KIND == 1
            vec4 st=mirrorMatrix*vec4(poolWorld,1.);
            vec2 sm=st.xy/st.w*.5+.5;
            vec2 shift=vec2(slope.y,-slope.x)*(0.38+2.6/max(4.0,d));
            shift*=min(1.,25./d+.47);
            vec3 mirrored=texture2D(mirrorImage,clamp(sm+shift,.001,.999)).rgb;
            float margin=min(min(sm.x,sm.y),min(1.-sm.x,1.-sm.y));
            reflected=mix(reflected,mirrored,mirrorReady*smoothstep(-.012,.025,margin));
            pond=mix(vec3(.135,.102,.049),pond,edge)*(.55+.57*luma);
            vec3 pollen=texture2D(wind,p/51.).rgb-.5;
            float variegation=texture2D(wind,p/18.3).g-.5;
            float farBank=smoothstep(128.,390.,d);
            float fleck=smoothstep(.15,.43,pollen.b+variegation*.74);
            pond=mix(pond,vec3(.034,.083,.061)*(.48+.48*luma)
                +vec3(.012,.029,.031)*pollen.b+vec3(.051,.044,.008)*fleck,farBank);
            reflected*=mix(vec3(1.),vec3(.54,.614,.57)+pollen.r*.21+variegation*.12,farBank);
            pond+=vec3(.015,.021,.014)*sin(3.1*sw.z+5.*broad.y);
            fresnel=clamp(.10+fresnel*.87+abs(slope.x)*.42,0.,1.);
          #elif POOL_KIND == 2
            vec3 slow=texture2D(wind,p*.0027).rgb-.5;
            pond=vec3(.041,.094,.108)*(.76+.26*slow.g+.36*broad.z);
            reflected*=.69+.51*slow.b+.2*slow.g;
            fresnel=.14+.74*fresnel;
          #else
            pond=vec3(.025,.077,.064)*(.76+.36*luma);
            fresnel=.108+.48*fresnel;
          #endif
          float glint=pow(max(0.,dot(ref,sunVector)),660.);
          outgoingLight=mix(pond,reflected*vec3(.90,.95,1.),fresnel)+vec3(1.,.86,.65)*glint*3.6*luma;
          outgoingLight+=vec3(.78,.88,.86)*foam;
          #if POOL_KIND == 1
            if(poolWorld.y>${poolY+.003}){
              float drop=max(0.,${falls.y}-poolWorld.y);
              float age=sqrt(drop/4.905);
              // A thin sheet stretches, beads and breaks as it accelerates.
              float phase=age-time;
              vec2 streak=vec2(p.y*.369,phase*.112);
              vec3 spray=texture2D(wind,vec2(phase*.381,p.y*1.81)).rgb-.5;
              vec3 stream=texture2D(wind,streak+spray.xy*.018*age).rgb-.5;
              float veil=stream.x+.81*spray.r+.45*spray.g;
              float light=.081+.29*age+veil*1.26+stream.g*.58;
              float bubbles=smoothstep(.161,.446,stream.b+spray.z+veil*.48);
              vec3 flow=mix(vec3(.108,.083,.061),vec3(.69,.748,.738),clamp(light,0.,1.));
              float sheen=pow(max(0.,dot(normalize(vec3(-.72,.46,stream.g)),v)),5.);
              outgoingLight=mix(flow,vec3(.78,.88,.86),bubbles*(.32+.94*age))*(.47+.48*luma);
              outgoingLight+=vec3(.044,.067,.088)*sheen+vec3(.12)*max(0.,stream.z);
              if(age>.215&&veil<-.347+age*.21)discard;
            }
          #endif

          #include <opaque_fragment>`);
    };
  }
  finish(ponds.material,1);finish(lakes.material,2);finish(summit,3);

  function refresh(camera){
    direction.value.copy(sun.position).sub(sun.target.position).normalize();
    active.value=0;
    camera.updateMatrixWorld();
    frustum.setFromProjectionMatrix(view.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
    if(!court.visible||camera.position.y<=poolY||camera.position.y>141||!frustum.intersectsBox(bounds))return;
    // Reflect the eye, forward and up about y = poolY. The near clip plane
    // excludes the submerged world from the reflection pass.
    eye.copy(camera.position);eye.y=2*poolY-eye.y;
    mirror.position.copy(eye);
    camera.getWorldDirection(aim).reflect(up);
    mirror.up.set(0,1,0).applyQuaternion(camera.quaternion).reflect(up);
    mirror.lookAt(aim.add(eye));
    mirror.far=camera.far;
    mirror.updateMatrixWorld();
    mirror.projectionMatrix.copy(camera.projectionMatrix);
    // Overscan keeps displaced reflection samples inside the image.
    mirror.projectionMatrix.elements[0]*=0.83;
    mirror.projectionMatrix.elements[5]*=0.83;
    proj.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse);
    plane.set(up,-poolY+0.012).applyMatrix4(mirror.matrixWorldInverse);
    const normal=plane.normal;
    cut.set(normal.x,normal.y,normal.z,plane.constant);
    const m=mirror.projectionMatrix.elements;
    farCorner.set((Math.sign(cut.x)+m[8])/m[0],(Math.sign(cut.y)+m[9])/m[5],-1,(1+m[10])/m[14]);
    cut.multiplyScalar(2/cut.dot(farCorner));
    m[2]=cut.x;m[6]=cut.y;m[10]=cut.z+1;m[14]=cut.w;
    mirror.projectionMatrixInverse.copy(mirror.projectionMatrix).invert();
    const previous=renderer.getRenderTarget();
    ponds.visible=false;
    try{
      renderer.setRenderTarget(target);renderer.render(scene,mirror);
      active.value=1;
    }finally{
      renderer.setRenderTarget(previous);ponds.visible=true;
    }
  }
  return {refresh,time,nearby:()=>active.value===1};
}
