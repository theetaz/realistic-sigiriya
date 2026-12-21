import {inStone,octagon,gardenRock} from './boulders.mjs';
import {DirectionalLight,Mesh,Raycaster,ShaderChunk,Vector3} from 'three';
import {island} from './garden.mjs';
import {leafyMaterial,woodland,sequence} from './trees.mjs';

// The palace, garden and near bowls share a sun direction with three
// different shadow footprints. Two zero-intensity lights provide the
// smaller maps. Reuse the renderer's directional samples for the combined
// mask so the near foliage never has to filter all three maps a second time.
const lighting=ShaderChunk.lights_fragment_begin;
// The directional array contains the sun, two zero-intensity shadow
// projectors, then the rim. Keep both local shadow samples but avoid two
// complete BRDF evaluations whose incident radiance is exactly zero.
const direct=lighting.indexOf('RE_Direct(',lighting.indexOf('directionalLight = directionalLights'));
if(direct<0)throw Error('Missing directional lighting');
const end=lighting.indexOf(';',direct)+1;
const courtLight=(lighting.slice(0,direct)+`
        #if NUM_DIR_LIGHT_SHADOWS != 3 || UNROLLED_LOOP_INDEX == 0 || UNROLLED_LOOP_INDEX > 2
          ${lighting.slice(direct,end)}
        #endif
      `+lighting.slice(end)).replace(
  /directLight\.color \*= ([^;]*getShadow\( directionalShadowMap[^;]+);/,
  'footprint=$1; courtMask*=footprint; directLight.color*=footprint;'
);
if(!courtLight.includes('courtMask*='))throw new Error('Missing directional shadow calculation');
export function receiveGardenShadows(mat){
  const before=mat.onBeforeCompile,key=mat.customProgramCacheKey();
  mat.customProgramCacheKey=()=>key+'-water-court-2';
  mat.onBeforeCompile=function(shader,renderer){
    before.call(this,shader,renderer);
    shader.fragmentShader=shader.fragmentShader
      .replace('#include <lights_fragment_begin>',`float footprint, courtMask=1.0;
        ${courtLight}`)
      .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
        reflectedLight.directDiffuse*=courtMask;
        reflectedLight.directSpecular*=courtMask;`);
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
        float b=texture2D(pitting,st*.782+vec2(.3,.2),.48).b-.50;
        vec3 pore=texture2D(pitting,st*3.1,.94).rgb-.50;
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

export function gardenTrees(rock=new Mesh(gardenRock())){
  const rand=sequence(6824),plants=[];
  function tree(x,z,h,id=Math.floor(rand()*6),y=0){
    const c=0.61+rand()*.45;
    // Keep an irregular treeline below the southern shoulder from the west.
    if(x>=-497&&x< -489&&h>5){
      const offset=Math.min(1,Math.abs(z)/58);
      h*=.485+.29*offset*offset+.087*Math.sin(1.47*z);
    }
    if(x> -489&&x< -364&&Math.abs(z)<31)h*=.76;
    plants.push({x,y,z,h,id,theta:rand()*6.28,wide:0.91+rand()*0.29,
      colour:[(0.69+0.44*rand())*c,c*(.907+.084*Math.cos(z)),c*.80]});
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
  // Keep the low shore cover off the tops of the moat walls and paths.
  for(const side of [-1,1]){
    for(let i=0;i<80;i++){
      const x=-607+rand()*99;
      const z=side*(57.61+rand()*5.76);
      if(Math.sin(x*.31)*.4+rand()>.42)tree(x,z,.6+rand()*1.7,6+Math.floor(rand()*3),.74);
    }
    for(let i=0;i<52;i++){
      const x=-471+rand()*99;
      tree(x,side*(99+rand()*8.35),1.01+rand()*2.9,6+Math.floor(rand()*3));
    }
    for(let i=0;i<144;i++){
      const a=rand()*6.28,r=rand()**.59*5.4;
      const x=-677+Math.sin(a)*r;
      const z=side*(12+(i%11)*10.68+r*Math.cos(a));
      tree(x,z,.9+rand()*2.4,6+Math.floor(rand()*3));
    }
  }
  for(let i=0;i<144;i++){
    const a=rand()*6.283,r=22.3+rand()*7.2;
    const x=octagon.x+r*Math.sin(a),z=octagon.z+r*Math.cos(a);
    if(z< -41.7&&x< -237.4&&x> -280.2){
      tree(x,z,.58+rand()*1.79,6+Math.floor(rand()*3));
    }
  }
  // Keep the open pool in view and soften the outer edge of the lawn.
  for(let i=0;i<42;++i){
    const x=-288+rand()*53,z=-100+rand()*19;
    if(z> -94&&x< -273.8)continue;
    tree(x,z,rand()<.52?1+rand()*2.49:6.4+rand()*6.08,Math.floor(rand()*6));
  }
  for(const s of [-1,1]){
    for(let i=0;i<42;i++){
      const z=13+rand()*87;
      if(Math.abs(z-43.2)>2.7&&Math.abs(z-78.2)>2.7){
        tree(-629.24+rand()*.31,s*z,.67+rand()*1.04,6+Math.floor(rand()*3),2.81);
      }
    }
  }
  const grounded=plants.filter(({x,z,h})=>{
    if(inStone(x,z,.43)||Math.abs(x+261.13)<2.57&&Math.abs(z)<47)return false;
    if(z< -41&&x>-276&&x< -220){
      const dx=Math.abs(x-octagon.x),dz=Math.abs(z-octagon.z);
      if(Math.max(dx,dz,(dx+dz)*.707)<(h<4?19.9:22.3))return false;
    }
    if(x> -271.42&&x< -232&&z>=40&&z<72.45)return false;
    return true;
  });
  // Plant in selected natural pockets. Project each stem onto the final
  // rock so changing a fracture cannot leave the plant hovering in space.
  const ray=new Raycaster(new Vector3(),new Vector3(0,-1,0));
  for(const [x,z,height] of [
    [-187.17,4.81,1.14],[-182.06,4.89,1.24],[-179.04,6.75,1.81],
    [-190.96,-5.37,1.32],[-189.72,-8.63,2.77],[-183.72,-7.68,1.93],
    [-180.59,-5.45,1.98],[-191.58,4.43,1.29],[-183.27,-8.26,1.43],
    [-194.6,-4.91,2.18],[-176.04,5.87,1.68],[-184.48,8.41,1.53],
    [-234.8,-43.27,3.98],[-234.77,-45.78,1.71],[-237.27,-73.82,1.81],
    [-235.97,-70.97,1.33],[-236.15,-68.22,2.1],[-235.59,-78.01,2.41],
    [-234.27,-74.15,4.62],[-227.24,-79.88,2.44],[-225.99,-75.97,1.57]
  ]){
    ray.ray.origin.set(x,45,z);
    const anchor=ray.intersectObject(rock,false)[0];
    if(!anchor||anchor.face.normal.y<.46||anchor.point.y<3)continue;
    tree(x,z,height,(height<3?6:1)+Math.floor(rand()*3),anchor.point.y);
    const plant=plants.pop();
    plant.onBoulder=true;
    grounded.push(plant);
  }
  // Keep the taller feather and fan palms off the rock's outline. They grow
  // in small uneven groups on the banks, away from the central prospect.
  for(const [x,z,y,h,id] of [
    [-582,-60,.74,15.8,12],[-570,63,.74,12.7,13],[-535,59.7,.74,16.9,12],
    [-474,-27,.63,14.8,12],[-472,23,.63,9.3,13],[-419,22,.63,12.1,13],
    [-359,-27,.63,15.6,12],[-306,22,.63,13.3,12],[-277,-26,.63,10.4,13],
    [-256,28,2.04,8.7,13],[-674,23,-.035,17.4,12],[-679,36,-.035,15.7,13]
  ]){
    grounded.push({x,y,z,h,id,theta:rand()*6.283,wide:.93+rand()*.227,colour:[.89,.94,.83]});
  }
  return grounded;
}
export function courtyardLighting(scene,court,maps,sun,compact,plain,planted){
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
  // A small footprint resolves the oil bowls and their shadows on the paving.
  const contact=new DirectionalLight(0xffecd4,0);
  contact.target.position.set(-582.2,2.1,0);
  contact.castShadow=true;
  const nearSize=compact?1024:1792;
  contact.shadow.mapSize.set(nearSize,nearSize);
  Object.assign(contact.shadow.camera,{left:-26,right:26,bottom:-19,top:19,near:435,far:618});
  contact.shadow.camera.updateProjectionMatrix();
  contact.shadow.normalBias=.0075;
  contact.shadow.bias=-.000022;
  contact.shadow.radius=1.13;
  scene.add(contact,contact.target);
  // Keep the same world point on the same shadow texel across a grid change.
  // Three constructs the view axes from light-target and camera up.
  const up=new Vector3(0,1,0),right=new Vector3(),vertical=new Vector3();
  function align(light){
    const {camera,mapSize}=light.shadow;
    const origin=light.target.position;
    const axis=light.position.copy(sun.position).sub(sun.target.position);
    right.crossVectors(up,axis).normalize();vertical.crossVectors(axis,right).normalize();
    const snap=(v,unit)=>{
      const x=origin.dot(v);
      origin.addScaledVector(v,Math.round(x/unit)*unit-x);
    };
    snap(right,(camera.right-camera.left)/mapSize.x);
    snap(vertical,(camera.top-camera.bottom)/mapSize.y);
    light.position.add(origin);
  }
  let key,walking=false;
  function sync(target,force=false){
    // Track on foot in metre increments larger than a few strides. A margin
    // around the inner camera keeps the map stable while the head turns.
    if(target&&typeof target.grounded==='boolean'){
      if(!force&&walking&&Math.abs(target.x-contact.target.position.x)<6.7&&
         Math.abs(target.z-contact.target.position.z)<6.7&&
         Math.abs(target.y+1-contact.target.position.y)<4.8)return false;
      contact.target.position.set(Math.round(target.x/8)*8,Math.round((target.y+1)/6)*6,Math.round(target.z/8)*8);
      if(!walking||force||local.target.position.distanceTo(contact.target.position)>24)
        local.target.position.copy(contact.target.position);
      align(local);align(contact);
      walking=true;
      return true;
    }
    if(walking){walking=false;force=true}
    const x=target?.x??-582;
    const position=x> -359&&x< -150?x< -207?1:2:x< -620?3:x< -360&&x> -534?4:0;
    if(!force&&position===key)return false;
    key=position;
    const [cx,cz]=[[-582.2,0],[-248,-58],[-181,1],[-632,0],[-433,-7]][key];
    local.target.position.set([ -551,-245,-227,-599,-416 ][key],4,cz*.39);
    contact.target.position.set(cx,key===2?10:2.1,cz);
    align(local);align(contact);
    return true;
  }
  sync();
  scene.add(local,local.target);
  receiveGardenShadows(plain.material);
  for(const obj of court.children){
    receiveGardenShadows(obj.material);
    const type=obj.userData.surface;
    if(['road','slab','masonry','plaster','bronze','tile'].includes(type))patina(obj.material,maps.detail,type);
  }
  const canopy=leafyMaterial(maps.leaves);
  receiveGardenShadows(canopy);
  const rock=court.children.find(part=>part.userData.layer==='base');
  // Potted plants are supported by the terrace masonry. Hide them with it.
  const gardenRoots=gardenTrees(rock);
  const trees=woodland(gardenRoots.concat(planted),canopy,compact);
  trees.gardenRoots=gardenRoots;
  court.add(trees);
  return sync;
}
