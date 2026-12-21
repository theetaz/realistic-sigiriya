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
  geometry.setAttribute('border',new BufferAttribute(values,4));
}

function finish(mesh,detail,type){
  dimensions(mesh.geometry);
  const mat=mesh.material,before=mat.onBeforeCompile,key=mat.customProgramCacheKey();
  const joinery=['plaster','timber','carvings'].includes(type);
  mat.customProgramCacheKey=()=>key+'-wear-'+type;
  mat.onBeforeCompile=function(shader,renderer){
    before.call(this,shader,renderer);
    shader.uniforms.quartz={value:detail};
    shader.vertexShader=shader.vertexShader
      .replace('#include <common>','#include <common>\nattribute vec4 border; varying vec4 margin;')
      .replace('#include <begin_vertex>','#include <begin_vertex>\nmargin=border/256.;');
    shader.fragmentShader=shader.fragmentShader
      .replace('#include <common>',`#include <common>
        varying vec4 margin;
        uniform sampler2D quartz;`)
      .replace('#include <color_fragment>',`#include <color_fragment>
        vec3 surfaceP=cameraPosition-vViewPosition*mat3(viewMatrix);
        float closeBy=1.-smoothstep(10.,39.,length(vViewPosition));
        vec2 halfSpan=margin.xy+margin.zw;
        vec2 distal=min(margin.xy,margin.zw);
        float distanceToLip=min(distal.x,distal.y);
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
          vec3 smallGrain=texture2D(quartz,mat2(1.59,2.13,-2.13,1.59)*coords).rgb-.506;
          vec3 grit=texture2D(quartz,coords*6.834).rgb-.506;
          broad=mineralGrain.b+.64*smallGrain.b;
          fine=.84*smallGrain.b+grit.b;
          flake=smallGrain.rg*.43+grit.rg*.62;
          float width=clamp(.015+broad*.022+fine*.017,.004,.035);
          lip=(1.-smoothstep(.0,width,distanceToLip))*closeBy;
          float borderStain=1.-smoothstep(.01,.195,distanceToLip+.084*broad);
          float stains=smoothstep(.103,.304,broad+fine*.49+.084*borderStain);
          float erosion=smoothstep(.05,.286,-fine-.57*broad);
          float wearField=smoothstep(.03,.38,min(max(distal.x,distal.y),distanceToLip*4.));
          float mould=smoothstep(.105,.36,broad+fine*.517)*borderStain;
          polish=crown*wearField*(.73+.24*mineralGrain.b)*closeBy;
          vec3 pigment=diffuseColor.rgb;
          vec3 cutStone=pigment*clamp(1.052+.57*fine+.42*broad-.23*erosion,.46,1.55);
          cutStone*=1.+.041*polish-.11*borderStain;
          cutStone=mix(cutStone,cutStone*vec3(.62,.705,.46),mould*.91);
          cutStone=mix(cutStone,cutStone*vec3(1.164,1.115,1.067),stains*.71);
          ${joinery?`
          // A rail's long side carries the grain, even on a sloping flight.
          float hardwood=${type==='timber'?'1.':'1.-smoothstep(.264,.344,vColor.b/max(.003,vColor.r))'};
          ${type==='carvings'?`
          if(surfaceP.x< -23.&&surfaceP.y>70.5&&surfaceP.y<120.&&
             surfaceP.z<47.&&vColor.g>vColor.r*.653&&vColor.b<vColor.r*.42){
            // Warm polished lime facing on the inside of the gallery.
            silk=closeBy;
            cutStone=mix(pigment,vec3(.79,.526,.235)*vColor.r,.495)*(1.+.31*broad+.13*fine);
            hardwood=0.;
          }`:''}
          if(hardwood>.01){
            vec2 grainUV=halfSpan.x>halfSpan.y?margin.yx:margin.xy;
            grainUV+=.031*halfSpan+vec2(.00039*surfaceP.z,.0077*surfaceP.x);
            vec3 fibre=texture2D(quartz,grainUV*vec2(.98,.081)).rgb-.506;
            grainUV.x+=.006*fibre.b+.0016*broad;
            vec3 split=texture2D(quartz,grainUV*vec2(3.83,.237)).rgb-.506;
            float dark=smoothstep(.03,.243,-split.b-fibre.b);
            vec3 resin=pigment*vec3(1.26,1.14,1.04)*clamp(1.+fibre.b*1.67+split.b*1.19
              -.168*dark+.34*broad+.196*fine,.32,1.68);
            cutStone=mix(cutStone,resin,hardwood);
            flake=mix(flake,fibre.rg*.253+split.rg*.419,hardwood);
            polish=max(.731*hardwood*closeBy,polish);
          }`:''}
          diffuseColor.rgb=mix(pigment,cutStone,closeBy);
          diffuseColor.rgb*=1.+lip*(.37+.613*fine);
        }`)
      .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
        roughnessFactor=clamp(roughnessFactor-.21*polish-.22*lip+.38*fine*closeBy,.244,1.);
        roughnessFactor=mix(roughnessFactor,.204+broad*.192,silk);`)
      .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
        normal=normalize(mix(normal,faceNormal,.887*silk)-.719*lip*inward
          +closeBy*(1.-.84*silk)*mat3(viewMatrix)*vec3(flake.x,flake.y,.567*flake.y-.496*flake.x));`);
  };
}

export function wear(study,court,detail){
  for(const i of [3,4,5,6,8,11]){
    finish(study.children[i],detail,i===8?'plaster':i===11?'carvings':'masonry');
  }
  for(const mesh of court.children){
    const type=mesh.userData.surface;
    if(['road','masonry','timber','plaster'].includes(type))finish(mesh,detail,type);
  }
}
