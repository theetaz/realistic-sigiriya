import {spillways} from './cascade.mjs';
import {waders,waderLight,waderUniforms} from './reed-light.mjs';
import {pebbles} from './pebbles.mjs';
import {poolFish,fishLight,fishUniforms} from './fish-light.mjs';
import {footfalls,wakes,wakeUniforms,droplets} from './footfalls.mjs';
import {bathBeds,refraction} from './shallows.mjs';
import {reflectedLamps} from './lamps.mjs';
import {summitBath} from './platforms.mjs';
import {octagon} from './boulders.mjs';
import {
  Group,WebGLRenderTarget,PerspectiveCamera,Plane,Frustum,Box3,Matrix4,Vector3,Vector4,DataTexture,DepthTexture,SRGBColorSpace,
  LinearFilter,LinearMipmapLinearFilter,RepeatWrapping
} from 'three';
import {poolY,fountains,falls,fallDuration,impactRadius} from './garden.mjs';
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

// The summit and garden share a single reflection target. Its plane is
// picked from the current viewpoint. Distant lakes only need the sky.
export function poolOptics(renderer,scene,court,summit,lakes,sun,compact,site,maps,shore,world){
  const beds=bathBeds(site,court,compact);
  const ponds=court.children.find(o=>o.userData.surface==='water');
  const target=new WebGLRenderTarget(compact?640:1088,compact?448:704);
  target.texture.name='Pool reflection';
  target.texture.colorSpace=SRGBColorSpace;
  target.depthTexture=new DepthTexture(target.width,target.height);
  target.texture.generateMipmaps=true;
  target.texture.minFilter=LinearMipmapLinearFilter;
  const inverse=new Matrix4();
  const mirror=new PerspectiveCamera(),proj=new Matrix4(),eye=new Vector3();
  const plane=new Plane(),cut=new Vector4(),farCorner=new Vector4();
  const up=new Vector3(0,1,0),aim=new Vector3(),view=new Matrix4(),frustum=new Frustum();
  const bounds=new Box3(new Vector3(-657,0,-135),new Vector3(-219,1.78,135));
  const highBounds=new Box3().setFromCenterAndSize(
    new Vector3(summitBath.x,summitBath.level,summitBath.z),
    new Vector3(summitBath.width,.01,summitBath.depth)
  );
  const mirrorImage={value:target.texture},reflectDepth={value:target.depthTexture};
  const wind=waveField();
  const time={value:0},direction={value:new Vector3()},active={value:0};
  const fallsMesh=spillways(ponds,time,wind,direction,maps.road);
  const walk=footfalls(time),fish=poolFish(renderer,compact,time,direction,wind);
  const activity=new Group(),drops=droplets(time,walk,compact);
  activity.add(drops,fallsMesh);court.add(activity);
  let audio;
  const flock=waders(renderer,world,scene,activity,compact,time,impact,(x,z,power)=>audio?.(x,z,power,true));
  const stones=pebbles(activity,time,(x,z,...rest)=>{
    flock.startle(x,z);impact(x,z,...rest);
  });
  function impact(x,z,y,power,vx,vz,scale){
    walk.hit(x,z,y,power,vx,vz,scale);
    fish.scatter(x,z,power*1.41);
    audio?.(x,z,power);
  }
  const sourcePositions=fountains.map(([x,z],i)=>
    '{ vec2 q=p-vec2('+x.toFixed(2)+','+z.toFixed(2)+'); if(dot(q,q)<dot(radial,radial)){radial=q;radiusOfWake='+impactRadius(i).toFixed(3)+';} }').join('\n');
  function finish(mat,mode){
    const base=mat.onBeforeCompile;
    mat.customProgramCacheKey=()=> 'polished-water-'+mode;
    mat.onBeforeCompile=(shader,context)=>{
      base.call(mat,shader,context);
      Object.assign(shader.uniforms,{
        time,...walk.uniforms,...fish.uniforms,...flock.uniforms,wind:{value:wind},bathDepth:{value:beds},bedrockMap:{value:maps.road},mirrorImage,mirrorMatrix:{value:proj},
        lakeBed:{value:shore.texture},lakeOrigin:{value:shore.origin},
        sunVector:direction,mirrorReady:active,reflectDepth,mirrorInverse:{value:inverse}
      });
      shader.vertexShader=shader.vertexShader
        .replace('#include <common>',`#include <common>
          varying vec3 poolWorld; uniform float time;
          #if ${mode} == 2
            attribute float bedDepth; varying float basinDepth;
          #endif`)
        .replace('#include <begin_vertex>',`#include <begin_vertex>
          #if ${mode} == 2
            basinDepth=bedDepth;
          #endif
          poolWorld=(modelMatrix*vec4(transformed,1.0)).xyz;`);
      shader.fragmentShader=shader.fragmentShader
        .replace('#include <common>',`#include <common>
          #define POOL_KIND ${mode}
          varying vec3 poolWorld;
          uniform float time;
          uniform sampler2D wind,mirrorImage,reflectDepth;
          uniform mat4 mirrorMatrix,mirrorInverse;
          uniform vec3 sunVector;
          uniform float mirrorReady;
          #if POOL_KIND == 2
            varying float basinDepth;
            uniform sampler2D lakeBed;
            uniform vec2 lakeOrigin;
          #endif
          ${mode!==3?fishUniforms+waderUniforms:''}
          ${wakeUniforms}
          ${refraction(mode)}
          ${mode===1?reflectedLamps:''}`)
        .replace('#include <opaque_fragment>',`
          vec2 p=poolWorld.xz;
          vec3 toEye=cameraPosition-poolWorld;
          float d=length(toEye);
          vec3 v=toEye/max(0.01,d);
          vec2 u=(p+vec2(time*.31,time*.079))/7.13;
          vec2 dx=dFdx(p),dy=dFdy(p);
          float span=sqrt(max(dot(dx,dx),dot(dy,dy)));
          vec3 sw=texture2D(wind,u,.35).rgb-0.502;
          vec2 u2=mat2(0.748,0.664,-0.664,0.748)*p/3.07+vec2(-.076,.05)*time;
          vec3 ripple=texture2D(wind,u2,.68).rgb-0.502;
          vec3 broad=texture2D(wind,p/28.1+vec2(time*.007,0.)).rgb-0.502;
          vec2 slope=sw.xy*.102+ripple.xy*(.073-.035*smoothstep(.012,.065,span))+broad.xy*.065;
          float foam=0.;
          float edge=1.;
          #if POOL_KIND == 1
            vec2 radial=vec2(999.); float radiusOfWake=1.54;
            ${sourcePositions}
            float r=length(radial);
            float attenuation=exp(-.56*abs(r-radiusOfWake))*smoothstep(.51*radiusOfWake,.94*radiusOfWake,r);
            attenuation*=1.-smoothstep(1.0,4.4,21.4*fwidth(r));
            float band=21.4*(r-radiusOfWake-.02)-time*17.2+sw.z*0.92;
            slope+=normalize(radial+0.001)*attenuation*(.056*cos(band)+.023*sin(band*1.63+time*3.1));
            foam=exp(-pow(abs(r-radiusOfWake+sw.z*.48)/.239,2.))*clamp(.055+sw.z*1.43+ripple.y*1.31,0.,.71);
            // The shallows cling to both arms of the bath and to all
            // eight edges of the eastern pool, including the stone stair.
            vec2 quadrant=abs(p-vec2(-558.,0.));
            float bank=abs(p.y)-2.;
            if(max(quadrant.x,quadrant.y)<54.7){
              bank=min(min(quadrant.x,quadrant.y)-2.,54.-max(quadrant.x,quadrant.y));
              bank=min(bank,max(quadrant.x,quadrant.y)-14.85);
            }
            vec2 q=abs(p-vec2(${octagon.x}.0,${octagon.z}.0));
            float radius=max(max(q.x,q.y),dot(q,vec2(.70710678)));
            if(radius<15.1){
              bank=${octagon.apothem}-radius;
              if(p.x>${octagon.x}.&&q.y<6.2)bank=min(bank,(q.y<2.6?4.8:7.13)-q.x);
            }
            if(abs(p.x+644.)<=12.02)bank=min(12.-abs(p.x+644.),134.5-abs(p.y));
            edge=smoothstep(.06,1.69,bank+.21*sw.z);
            slope*=.68+.32*smoothstep(-.05,.8,bank);
            vec2 mouth=vec2(p.x-(${(falls.x-falls.speed*fallDuration).toFixed(4)}),abs(p.y)-${falls.z[1]});
            vec2 wake=vec2(mouth.x,sign(p.y)*sign(mouth.y)*max(0.,abs(mouth.y)-.45));
            float impact=length(wake+vec2(broad.r*.07,sw.b*.15));
            float fringe=1.-smoothstep(.043,.207,span);
            slope+=normalize(wake+vec2(.0001))*.082*cos(19.2*impact-16.*time)*exp(-impact*1.14)*fringe;
            if(impact<1.6){
              vec2 frothUV=vec2(impact-.37*time,p.y+.026*time)+sw.xy*.426;
              vec3 churn=texture2D(wind,frothUV*.513,.3).rgb-.502;
              vec3 froth=texture2D(wind,frothUV*1.44+churn.xy*.19,.39).rgb-.502;
              float bubbles=clamp(.476+sw.z*1.411+ripple.x*1.42+churn.y*1.97+froth.b*1.69,0.,1.);
              float ragged=impact+.132*churn.x+.065*froth.z;
              foam+=exp(-9.1*ragged*ragged)*(.31+.6*bubbles)
                +exp(-2.39*impact*impact)*max(0.,bubbles-.78);
              slope+=(churn.zy*.25+froth.yx*.187)*exp(-6.21*impact*impact);
            }

          #endif
          ${wakes}
          vec3 normalW=normalize(vec3(-slope.x,1.,-slope.y));
          vec3 ref=reflect(-v,normalW);
          float theta=clamp(dot(normalW,v),0.,1.);
          float fresnel=0.034+0.966*pow(1.-theta,4.35);
          float luma=clamp(dot(outgoingLight,vec3(2.4,6.,1.4)),0.,1.);
          float backdrop=144.;
          vec3 reflected=skyColour(ref);
          vec3 pond=vec3(.039,.093,.069)*(.72+.42*luma+.43*broad.z);
          if(mirrorReady==float(POOL_KIND)){
              // The depth of the flat reflection gives the distance to the
              // bank or a tree. Reproject the *tilted* reflection to that depth
              // in world space, so ripples stay aligned when orbiting the pools.
              vec4 st=mirrorMatrix*vec4(poolWorld,1.);
              vec2 sm=st.xy/st.w*.5+.5;
              float depth=texture2D(reflectDepth,clamp(sm,.001,.999)).x;
              vec4 hit=mirrorInverse*vec4(sm*2.-1.,depth*2.-1.,1.);
              float reach=clamp(length(hit.xyz/max(.00001,hit.w)-poolWorld),.04,143.);
              backdrop=reach;
              vec4 shifted=mirrorMatrix*vec4(poolWorld+ref*reach,1.);
              vec2 waveUV=.5+.5*shifted.xy/max(.01,shifted.w);
              // Sample the area swept by a reflected pixel. Across ripples
              // neighbouring rays often span several texels, especially
              // when the eye is level with the far bank.
              vec2 imageSize=vec2(textureSize(mirrorImage,0));
              vec2 du=dFdx(waveUV)*imageSize,dv=dFdy(waveUV)*imageSize;
              float footprint=max(dot(du,du),dot(dv,dv));
              float rough=clamp(.24+length(slope)*14.+d*.005,.13,2.1);
              float scale=imageSize.x/1280.;
              float blur=min(3.63+log2(scale),log2(1.+scale*175.*span*reach/(d+reach)));
              float mip=clamp(.5*log2(max(.01,footprint))-.72,max(rough,blur-.45),max(rough,blur+.54));
              vec2 streak=dot(du,du)>dot(dv,dv)?du:dv;
              streak*=min(.228,.56*exp2(mip)*inversesqrt(max(.01,footprint)));
              vec3 mirrored=.5*(textureLod(mirrorImage,waveUV-streak/imageSize,mip).rgb+
                                 textureLod(mirrorImage,waveUV+streak/imageSize,mip).rgb);
              float margin=min(min(waveUV.x,waveUV.y),min(1.-waveUV.x,1.-waveUV.y));
              reflected=mix(reflected,mirrored,smoothstep(-.012,.025,margin));
          }
          #if POOL_KIND == 1
            float bed=(.48+.38*sw.b+.23*broad.z);
            pond=mix(vec3(.171,.121,.046)*bed,pond,edge)*(.39+.61*luma);
            pond+=vec3(.029,.032,.009)*(1.-edge)*smoothstep(.07,.17,sw.r+sw.b+.14*ripple.z);
            vec3 pollen=texture2D(wind,p/51.).rgb-.5;
            float variegation=texture2D(wind,p/18.3).g-.5;
            float farBank=smoothstep(128.,390.,d);
            float fleck=smoothstep(.15,.43,pollen.b+variegation*.74);
            pond=mix(pond,vec3(.034,.083,.061)*(.48+.48*luma)
                +vec3(.012,.029,.031)*pollen.b+vec3(.051,.044,.008)*fleck,farBank);
            reflected*=mix(vec3(1.),vec3(.54,.614,.57)+pollen.r*.21+variegation*.12,farBank);
            pond+=vec3(.015,.021,.014)*sin(3.1*sw.z+5.*broad.y);
            fresnel=clamp(.095+fresnel*.815+abs(slope.x)*.34,0.,1.);
          #elif POOL_KIND == 2
            vec3 slow=texture2D(wind,p*.0027).rgb-.5;
            pond=vec3(.036,.079,.084)*(.76+.26*slow.g+.36*broad.z);
            float farWater=smoothstep(22.,132.,d);
            reflected*=mix(.919,.619,farWater)+.44*slow.b+.18*slow.g;
            fresnel=.099+.794*fresnel;
            // Keep the first metre of shallows darker at long range. Use
            // interpolated depth, never an aliased screen-space edge lookup.
            float shallows=farWater*(1.-smoothstep(.0,1.21,basinDepth));
            pond=mix(pond,vec3(.064,.061,.033)*(.69+.26*slow.g),shallows);
            reflected*=1.-.56*shallows;
            fresnel*=1.-.31*shallows;
            // A depth field sampled from the valley mesh follows the observer.
            // At the margin the moving water reveals wet earth and mineral grit.
            vec2 bedPoint=p-lakeOrigin;
            // The local map can retain its last position after leaving a
            // bank. Never project that patch into a distant summit view.
            float zone=(1.-smoothstep(29.,44.,length(bedPoint)))*(1.-smoothstep(33.,65.,d));
            if(zone>.0){
              vec2 uv=.5+(bedPoint+.094*ripple.xy)/${shore.span}.;
              float depth=(texture2D(lakeBed,uv).r*255.-19.)/123.;
              float shallow=(1.-smoothstep(.058,1.18,depth))*zone;
              vec2 offset=p*1.73+.119*sw.xy+.083*ripple.xy;
              float grain=texture2D(wind,offset).g-.50;
              float beam=smoothstep(.16,.33,sw.g+ripple.b-.39*broad.r);
              vec3 sediment=vec3(.118,.089,.047)*clamp(.94+.59*broad.g+.88*sw.b+1.57*grain,.32,1.55);
              pond=mix(pond,sediment+vec3(.033,.035,.012)*beam,shallow);
              float foamEdge=1.-smoothstep(.005,.105,abs(depth-.039+.092*ripple.x));
              foam+=shallow*foamEdge*clamp(.042+grain*.481+sw.b*.371,.0,.186);
              fresnel*=1.-.36*shallow;
            }
          #else
            pond=vec3(.021,.071,.061)*(.48+.64*luma+.12*broad.z+.072*sw.g);
            fresnel=.073+.83*fresnel;
          #endif
          #if POOL_KIND == 1 || POOL_KIND == 3
            if(d<50.&&theta>.036){
              vec3 transmitted=refract(-v,normalW,.7504);
              pond=underwater(pond,p,transmitted,luma,d);
            }
          #endif
          ${mode!==3?fishLight+waderLight:''}
          float gloss=660./(1.+smoothstep(.006,.078,span)*.87);
          float glint=pow(clamp(dot(ref,sunVector),0.,1.),gloss)*(gloss/660.);
          outgoingLight=mix(pond*waterLight,reflected*vec3(.90,.95,1.),fresnel)+waterLight*vec3(1.,.86,.65)*glint*3.6*luma;
          outgoingLight+=waterLight*vec3(.78,.88,.86)*foam;
          #if POOL_KIND == 1
            if(blueHour>.5)outgoingLight+=flameSparkle(poolWorld,ref,d);
          #endif

          #include <opaque_fragment>`);
    };
  }
  finish(ponds.material,1);finish(lakes.material,2);finish(summit.material,3);

  // Depth-correct reprojection already samples the previous image in world
  // space. A short stride needs a fresh mirror only after parallax matters.
  // Never reuse it for a stopped camera, a light change or a new waterline.
  const lastEye=new Vector3(),lastAim=new Vector3();
  let focal=0;
  function refresh(camera,high=false,walking=false){
    direction.value.copy(sun.position).sub(sun.target.position).normalize();
    const last=active.value;
    active.value=0;
    camera.updateMatrixWorld();
    frustum.setFromProjectionMatrix(view.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
    const inView=frustum.intersectsBox(high?highBounds:bounds);
    const coast=!high&&shore.refresh(camera.position)&&(!inView||camera.position.y<1.78);
    const level=coast?lakes.position.y:high?summitBath.level:poolY;
    const source=coast?lakes:high?summit:ponds;
    if(!court.visible||!source.visible||camera.position.y<=level+.01||
       camera.position.y>(high?285:141)||(!coast&&!inView))return;
    const mode=coast?2:high?3:1;
    camera.getWorldDirection(aim);
    const lens=camera.projectionMatrix.elements[5];
    if(walking&&last===mode&&!renderer.shadowMap.needsUpdate&&lens===focal&&
       camera.position.distanceToSquared(lastEye)<.042&&Math.abs(camera.position.y-lastEye.y)<.091&&
       lastAim.dot(aim)>.9993){
      active.value=last;
      return;
    }
    lastEye.copy(camera.position);lastAim.copy(aim);focal=lens;
    // Reflect the view about the selected waterline. The oblique near plane
    // excludes geometry below it.
    eye.copy(camera.position);eye.y=2*level-eye.y;
    mirror.position.copy(eye);
    aim.reflect(up);
    mirror.up.set(0,1,0).applyQuaternion(camera.quaternion).reflect(up);
    mirror.lookAt(aim.add(eye));
    mirror.far=camera.far;
    mirror.updateMatrixWorld();
    mirror.projectionMatrix.copy(camera.projectionMatrix);
    // Overscan keeps displaced reflection samples inside the image.
    mirror.projectionMatrix.elements[0]*=0.83;
    mirror.projectionMatrix.elements[5]*=0.83;
    proj.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse);
    plane.set(up,-level+0.012).applyMatrix4(mirror.matrixWorldInverse);
    const normal=plane.normal;
    cut.set(normal.x,normal.y,normal.z,plane.constant);
    const m=mirror.projectionMatrix.elements;
    farCorner.set((Math.sign(cut.x)+m[8])/m[0],(Math.sign(cut.y)+m[9])/m[5],-1,(1+m[10])/m[14]);
    cut.multiplyScalar(2/cut.dot(farCorner));
    m[2]=cut.x;m[6]=cut.y;m[10]=cut.z+1;m[14]=cut.w;
    mirror.projectionMatrixInverse.copy(mirror.projectionMatrix).invert();
    inverse.multiplyMatrices(mirror.matrixWorld,mirror.projectionMatrixInverse);
    const previous=renderer.getRenderTarget();
    source.visible=activity.visible=false;
    // If the other pool is also in frame it must not sample this target.
    mirrorImage.value=reflectDepth.value=null;
    try{
      renderer.setRenderTarget(target);renderer.render(scene,mirror);
      active.value=mode;
    }finally{
      renderer.setRenderTarget(previous);source.visible=activity.visible=true;
      mirrorImage.value=target.texture;reflectDepth.value=target.depthTexture;
    }
  }
  function footstep(actor,animate){
    const splash=walk.update(actor,animate);
    if(splash)fish.scatter(splash.x,splash.y,1.35*splash.w);
  }
  function life(camera,walker){
    stones.update();
    flock.update(camera,active.value,mirror,walker,court.visible);
    drops.visible=time.value-walk.uniforms.wetStep.value<.69;
    fish.update(camera,court.visible&&(active.value===1||active.value===2));
  }
  return {
    refresh,time,footstep,life,activity,toss:stones.toss,footprints:walk.uniforms,
    setAudio(fn){audio=fn},
    nearby:()=>active.value===1||active.value===3,
    closeAction:()=>stones.inAir||flock.flying||fish.close||drops.visible
  };
}
