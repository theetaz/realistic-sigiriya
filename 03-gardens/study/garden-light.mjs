import {DirectionalLight} from 'three';
import {island} from './garden.mjs';
import {leafyMaterial,woodland,sequence} from './trees.mjs';

// The rock and the western courtyard are 550 m apart. A second shadow
// frustum gives the near coping and slender columns enough texel density.
// Its zero intensity adds no light. Both cameras follow the same sun vector.
function receiveGardenShadows(mat){
  const before=mat.onBeforeCompile,key=mat.customProgramCacheKey();
  mat.customProgramCacheKey=()=>key+'-water-court-1';
  mat.onBeforeCompile=function(shader,renderer){
    before.call(this,shader,renderer);
    shader.fragmentShader=shader.fragmentShader
      .replace('#include <shadowmap_pars_fragment>',`#include <shadowmap_pars_fragment>
        #include <shadowmask_pars_fragment>`)
      .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
        float shade=getShadowMask();
        reflectedLight.directDiffuse*=shade;
        reflectedLight.directSpecular*=shade;`);
  };
}

// Mineral discoloration runs up a short distance from the waterline.
// Extra wear in the runnel and along the curbs is evaluated in site metres.
function patina(mat,detail,type){
  const before=mat.onBeforeCompile,key=mat.customProgramCacheKey();
  mat.customProgramCacheKey=()=>key+'-patina-'+type;
  mat.onBeforeCompile=function(shader,renderer){
    before.call(this,shader,renderer);
    shader.uniforms.pitting={value:detail};
    shader.vertexShader=shader.vertexShader
      .replace('#include <common>','#include <common>\nvarying vec3 gardenPoint;')
      .replace('#include <begin_vertex>',`#include <begin_vertex>
        gardenPoint=(modelMatrix*vec4(transformed,1.)).xyz;`);
    shader.fragmentShader=shader.fragmentShader
      .replace('#include <common>',`#include <common>
        varying vec3 gardenPoint;
        uniform sampler2D pitting;
        #define METAL_VESSEL ${type==='bronze'?1:0}`)
      .replace('#include <map_fragment>',`#include <map_fragment>
        vec3 p=gardenPoint;
        vec2 st=p.xz+vec2(.73,.41)*p.y;
        float a=texture2D(pitting,st*.102).b-.50;
        float b=texture2D(pitting,st*.782+vec2(.3,.2)).b-.50;
        vec3 pore=texture2D(pitting,st*3.1).rgb-.50;
        float grunge=2.8*a+1.6*b+.83*pore.b;
        float wet=(1.-smoothstep(.555,.956,p.y+grunge*.51));
        float nearCurb=abs(abs(p.z)-1.73);
        float groove=(1.-smoothstep(.02,.33,min(nearCurb,abs(p.z)-.09)))
          *(1.-smoothstep(1.37,1.58,p.y));
        float crust=smoothstep(.04,.31,grunge)*smoothstep(.48,.724,p.y)
          *(1.-smoothstep(.73,1.3,p.y));
        #if METAL_VESSEL
          diffuseColor.rgb*=clamp(.99+grunge*1.35,.42,1.23);
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.072,.103,.057),
            .58*smoothstep(.13,.41,grunge));
        #else
          diffuseColor.rgb*=clamp(.984+.93*grunge,.51,1.48)*(1.-.52*wet)*(1.-groove*(.36+1.1*b));
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.035,.058,.017),crust*.85);
        #endif`)
      .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
        roughnessFactor=clamp(roughnessFactor-.39*wet-.31*groove+grunge*.37,.275,.994);`)
      .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
        normal=normalize(normal+mat3(viewMatrix)*vec3(pore.r*.55,pore.g*.27,pore.g*.61));`);
  };
}

export function gardenTrees(){
  const rand=sequence(6824),plants=[];
  function tree(x,z,h,id=Math.floor(rand()*6),y=0){
    const c=0.52+rand()*0.44;
    plants.push({x,y,z,h,id,theta:rand()*6.28,wide:0.91+rand()*0.29,
      colour:[(0.8+0.19*rand())*c,c*0.98,c*0.76]});
  }
  for(const s of [-1,1]){
    for(let i=0;i<15;i++){
      const x=-607+6.85*i+rand()*2.2;
      if(Math.abs(x+558)>5)tree(x,s*(60+rand()*2),7.5+rand()*6.2,Math.floor(rand()*6),0.73);
    }
    for(let i=0;i<21;i++){
      const x=-482+i*10+rand()*3;
      if(Math.abs(x+406)>5&&Math.abs(x+324)>5) tree(x,s*(24+rand()*6),8.2+rand()*7,Math.floor(rand()*6),0.64);
    }
    for(let i=0;i<28;i++){
      tree(-683+rand()*17,s*(11+rand()*100),7.1+rand()*9,9+Math.floor(rand()*3));
      tree(-497+rand()*7,s*(11+rand()*71),8.1+rand()*9);
    }
    for(let i=0;i<44;i++){
      const x=-271+rand()*57;
      const z=15+rand()*62;
      if(Math.abs(z-39)>2.6&&(z<20||z>34)&&!(x< -262&&z>29&&z<35))tree(x,s*z,7.6+rand()*11,Math.floor(rand()*6),x>=-269&&z<36.9?0.63:0);
    }
    for(let i=0;i<29;i++){
      const x=-490+rand()*210;
      tree(x,s*(79+rand()*8),6.4+rand()*11);
    }
    for(let i=0;i<12;i++){
      tree(-497+rand()*6,s*(7+rand()*35),2.3+rand()*3,6+Math.floor(rand()*3));
    }
  }
  for(const side of [-1,1]){
    for(let i=0;i<53;i++){
      const x=-614+6.78*i+rand()*2.9;
      tree(x,side*(99+rand()*8.5),6.1+rand()*7.8,9+Math.floor(rand()*3));
    }
    for(let j=0;j<3;j++){
      const x=-270+j*17.84;
      tree(x,27*side,6.94+rand()*4.21,Math.floor(rand()*6),1.59+j*.45);
    }
    for(const b of [-1,1])for(let i=0;i<16;++i){
      tree(-406+8.7*b+rand()*8.27-4.1,side*(43+rand()*21.41),1.04+rand()*1.28,6+Math.floor(rand()*3),.53);
    }
  }
  for(const a of [-1,1])for(const b of [-1,1]){
    const x=island+a*8.13,z=b*6.19;
    const low=0.67+rand()*.41;
    for(let i=0;i<26;i++){
      tree(x+3.77*(rand()-.5),z+4.72*(rand()-.5),low*(.38+.85*rand()),6+Math.floor(rand()*3),1.55);
    }
    tree(x+a*.54,z+b*1.22,a>0?3.9+b*.85:1.63-b*.43,b>0?3:2,1.55);
  }
  return plants;
}
export function courtyardLighting(scene,court,maps,sun,compact,plain){
  const local=new DirectionalLight(0xffecd4,0);
  local.target.position.set(-551,3,0);
  local.castShadow=true;
  const span=compact?1536:2304;
  local.shadow.mapSize.set(span,span);
  Object.assign(local.shadow.camera,{left:-105,right:105,bottom:-77,top:77,near:270,far:760});
  local.shadow.camera.updateProjectionMatrix();
  local.shadow.normalBias=0.031;
  local.shadow.bias=-0.000039;
  local.shadow.radius=1.38;
  const sync=()=>local.position.copy(sun.position).sub(sun.target.position).add(local.target.position);
  sync();
  scene.add(local,local.target);
  receiveGardenShadows(plain.material);
  for(const obj of court.children){
    receiveGardenShadows(obj.material);
    const type=obj.userData.surface;
    if(['road','masonry','plaster','bronze','tile'].includes(type))patina(obj.material,maps.detail,type);
  }
  const canopy=leafyMaterial(maps.leaves);
  receiveGardenShadows(canopy);
  const trees=woodland(gardenTrees(),canopy,compact);
  court.add(trees);
  return sync;
}
