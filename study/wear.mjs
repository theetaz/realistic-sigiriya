import {polish} from './lustre.mjs';
import {BufferAttribute} from 'three';

// Each hard face in Masonry is a pair of triangles (a,b,c) (a,c,d).
// Measure across the face in metres, not across the whole texture atlas.
// Vertex colour already carries occlusion. Keep this viewer-only attribute
// separate so the export, colliders and ambient light bake are unaffected.
function dimensions(geometry){
  const pos=geometry.attributes.position;
  const values=new Uint16Array(pos.count*4);
  const same=(a,b)=>pos.getX(a)===pos.getX(b)&&pos.getY(a)===pos.getY(b)&&pos.getZ(a)===pos.getZ(b);
  const span=(a,b)=>Math.hypot(pos.getX(a)-pos.getX(b),pos.getY(a)-pos.getY(b),pos.getZ(a)-pos.getZ(b));
  const set=(i,u,v,w,h)=>{
    values[4*i]=u;values[4*i+1]=v;values[4*i+2]=w-u;values[4*i+3]=h-v;
  };
  values.fill(65535);
  for(let i=0;i<pos.count;){
    if(i+5>=pos.count||!same(i,i+3)||!same(i+2,i+4)){i+=3;continue}
    const w=Math.min(65534,Math.round(128*(span(i,i+1)+span(i+5,i+2))));
    const h=Math.min(65534,Math.round(128*(span(i,i+5)+span(i+1,i+2))));
    set(i,0,0,w,h);set(i+1,w,0,w,h);set(i+2,w,h,w,h);
    set(i+3,0,0,w,h);set(i+4,w,h,w,h);set(i+5,0,h,w,h);
    i+=6;
  }
  // Rounded stucco courses meet continuously, without cut block edges.
  for(const [a,b] of geometry.curves??[])values.fill(65535,4*a,4*b);
  geometry.setAttribute('border',new BufferAttribute(values,4));
}

function finish(mesh,maps,type,lustre){
  dimensions(mesh.geometry);
  const mat=mesh.material,before=mat.onBeforeCompile,key=mat.customProgramCacheKey();
  const joinery=['plaster','timber','carvings'].includes(type);
  mat.customProgramCacheKey=()=>key+'-wear-'+type;
  mat.onBeforeCompile=function(shader,renderer){
    before.call(this,shader,renderer);
    shader.uniforms.quartz={value:maps.detail};
    if(joinery){
      shader.uniforms.hardwoodPage={value:maps.timber};
      shader.uniforms.hardwoodNormal={value:maps.timberNormal};
    }
    shader.vertexShader=shader.vertexShader
      .replace('#include <common>','#include <common>\nattribute vec4 border; varying vec4 margin;')
      .replace('#include <begin_vertex>','#include <begin_vertex>\nmargin=border/256.;');
    shader.fragmentShader=shader.fragmentShader
      .replace('#include <common>',`#include <common>
        varying vec4 margin;
        uniform sampler2D quartz;
        ${joinery?'uniform sampler2D hardwoodPage,hardwoodNormal;':''}`)
      .replace('#include <color_fragment>',`#include <color_fragment>
        vec3 surfaceP=cameraPosition-vViewPosition*mat3(viewMatrix);
        float closeBy=1.-smoothstep(10.,39.,length(vViewPosition));
        vec2 halfSpan=margin.xy+margin.zw;
        vec2 distal=min(margin.xy,margin.zw);
        float distanceToLip=min(distal.x,distal.y);
        float pixel=max(.00001,.5*fwidth(distanceToLip));
        vec3 along=dFdx(-vViewPosition),down=dFdy(-vViewPosition);
        vec3 faceNormal=normalize(cross(along,down));
        // Recover the gradient of edge distance in the plane of this face.
        vec3 inward=dFdx(distanceToLip)*cross(down,faceNormal)
          +dFdy(distanceToLip)*cross(faceNormal,along);
        inward*=inversesqrt(max(dot(inward,inward),1.e-14));
        float crown=max(0.,dot(faceNormal,viewMatrix[1].xyz));
        float broad=0.,lip=0.,silk=0.,fine=0.,polish=0.;
        vec2 flake=vec2(0.);
        if(closeBy>0.){
          vec2 coords=surfaceP.xz+surfaceP.y*vec2(.842,-.597);
          vec3 mineralGrain=texture2D(quartz,coords*.466).rgb-.506;
          vec3 smallGrain=texture2D(quartz,mat2(1.59,2.13,-2.13,1.59)*coords,.66).rgb-.506;
          vec3 grit=texture2D(quartz,coords*6.834,.92).rgb-.506;
          broad=mineralGrain.b+.64*smallGrain.b;
          fine=.84*smallGrain.b+grit.b;
          flake=smallGrain.rg*.43+grit.rg*.62;
          float width=clamp(.015+broad*.022+fine*.017,.004,.035);
          lip=(1.-smoothstep(-pixel,width+pixel,distanceToLip))*closeBy
            *min(1.,width/pixel);
          float borderStain=1.-smoothstep(.01,.195,distanceToLip+.084*broad);
          float stains=smoothstep(.103,.304,broad+fine*.49+.084*borderStain);
          float erosion=smoothstep(.05,.286,-fine-.57*broad);
          float wearField=smoothstep(.03,.38,min(max(distal.x,distal.y),distanceToLip*4.));
          float mould=smoothstep(.105,.36,broad+fine*.517)*borderStain;
          polish=crown*wearField*(.73+.24*mineralGrain.b)*closeBy;
          vec3 pigment=diffuseColor.rgb;
          vec3 cutStone=pigment*clamp(1.052+.57*fine+.42*broad-.23*erosion,.46,1.55);
          cutStone*=1.+.041*polish-.11*borderStain;
          ${type==='limestone'||type==='gate'?`
          // Rain follows the long vertical faces, leaving a broken skirt
          // of dark residue at the line where lime and brick meet the earth.
          vec2 washUV=vec2(surfaceP.x+.723*surfaceP.z,surfaceP.y);
          float runoff=texture2D(quartz,washUV*vec2(.64,.098)+broad*.19,.39).b-.5;
          float cloud=texture2D(quartz,coords*.167).b-.5;
          float worn=runoff+.84*broad+.278*fine+.71*cloud;
          float toe=1.-smoothstep(120.31,120.83,surfaceP.y+.7*worn);
          cutStone*=clamp(.992+cloud*.62+runoff*.427-.214*toe,.472,1.3);
          cutStone=mix(cutStone,cutStone*vec3(.39,.42,.338),smoothstep(.213,.442,worn)*.77);
          cutStone=mix(cutStone,vec3(.56,.51,.389)*vColor.rgb,smoothstep(.198,.414,-worn)*.63);
          `:''}
          cutStone=mix(cutStone,cutStone*vec3(.62,.705,.46),mould*.91);
          cutStone=mix(cutStone,cutStone*vec3(1.164,1.115,1.067),stains*.71);
          ${joinery?`
          // A rail's long side carries the grain, even on a sloping flight.
          float hardwood=${type==='timber'?'1.':'1.-smoothstep(.264,.344,vColor.b/max(.003,vColor.r))'};
          ${type==='carvings'?`
          if(glazeHeight>-.5){
            // Burnished lime varies from red ochre at foot level to amber
            // along the rounded crest. Thin vertical runs of rain catch light.
            silk=closeBy;
            vec2 wash=vec2(surfaceP.z*.78+surfaceP.x*.66,surfaceP.y*.069);
            float run=texture2D(quartz,wash).b-.5;
            float stain=clamp(broad*.8+.69*fine+.464*run,-.43,.37);
            float fading=smoothstep(.011,.839,glazeHeight+.293*stain);
            float line=1.-smoothstep(.0,.13,abs(glazeHeight-1.42+.163*stain));
            vec3 clay=vec3(.751,.514,.247)*vColor.rgb;
            clay*=mix(vec3(.71,.44,.33),vec3(1.,1.,.945),fading);
            cutStone=clay*(1.131+.642*stain+.119*run-.125*line);
            hardwood=lip=0.;
          }else if(glazeHeight< -1.5){
            float h=-glazeHeight-3.;
            float wash=texture2D(quartz,vec2(surfaceP.z*.21+surfaceP.x*.133,surfaceP.y*.267)).b-.5;
            float loss=smoothstep(.115,.311,wash+.343*broad+.287*fine);
            cutStone=mix(pigment,vec3(.788,.591,.402)*vColor.rgb,.71);
            cutStone=mix(cutStone,cutStone*vec3(.681,.244,.191),loss*.68);
            cutStone*=.916+.327*broad+.173*fine+.14*smoothstep(-.05,.8,h);
            hardwood=lip=0.;
          }`:''}
          if(hardwood>.01){
            vec2 grainUV=halfSpan.x>halfSpan.y?margin.yx:margin.xy;
            grainUV+=.031*halfSpan+vec2(.00039*surfaceP.z,.0077*surfaceP.x);
            vec3 fibre=texture2D(quartz,grainUV*vec2(.98,.081)).rgb-.506;
            grainUV.x+=.006*fibre.b+.0016*broad;
            vec3 split=texture2D(quartz,grainUV*vec2(3.83,.237)).rgb-.506;
            float dark=smoothstep(.045,.243,-split.b-fibre.b);
            vec2 planks=grainUV*vec2(.639,.468);
            vec3 sampled=texture2D(hardwoodPage,planks).rgb;
            vec2 pores=texture2D(hardwoodNormal,planks).rg-.5;
            vec3 woodTone=clamp(sampled*vec3(1.665,1.946,2.77)+vec3(.39,.36,.33),.409,2.);
            vec3 resin=pigment*woodTone*clamp(1.13+fibre.b+split.b*.613
              -.168*dark+.221*broad+.213*fine,.43,1.62);
            cutStone=mix(cutStone,resin,hardwood);
            flake=mix(flake,pores*1.16+split.rg*.21,hardwood);
            polish=max(.731*hardwood*closeBy,polish);
          }`:''}
          diffuseColor.rgb=mix(pigment,cutStone,closeBy);
          diffuseColor.rgb*=1.+lip*(.37+.613*fine);
        }`)
      .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
        roughnessFactor=clamp(roughnessFactor-.21*polish-.22*lip+.38*fine*closeBy,.244,1.);
        roughnessFactor=mix(roughnessFactor,.216+broad*.049,silk);`)
      .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
        normal=normalize(mix(normal,normalize(vNormal),.956*silk)-.719*lip*inward
          +closeBy*(1.-.935*silk)*mat3(viewMatrix)*vec3(flake.x,flake.y,.567*flake.y-.496*flake.x));`);
    if(type==='carvings'){
      Object.assign(shader.uniforms,lustre.uniforms);
      shader.vertexShader=shader.vertexShader
        .replace('#include <common>','#include <common>\nattribute float wallHeight; varying float glazeHeight;')
        .replace('#include <begin_vertex>','#include <begin_vertex>\nglazeHeight=wallHeight;');
      shader.fragmentShader=shader.fragmentShader
        .replace('#include <common>',`#include <common>
          varying float glazeHeight;
          uniform float galleryActive;
          uniform sampler2D galleryField;
          uniform mat4 galleryClip;`)
        .replace('#include <aomap_fragment>','#include <aomap_fragment>\n'+polish);
    }
  };
}

export function wear(study,court,maps,lustre){
  for(const i of [3,4,5,6,8,11,13]){
    finish(study.children[i],maps,i===8?'plaster':i===11?'carvings':i===13?'limestone':i===4?'gate':'masonry',lustre);
  }
  for(const mesh of court.children){
    const type=mesh.userData.surface;
    if(['road','slab','masonry','timber','plaster'].includes(type))finish(mesh,maps,type);
  }
}
