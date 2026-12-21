// Fine surface layers are faded out before the original aerial mapping
// becomes useful. Work in site metres for a consistent scale across batches.
function litter(material,maps,lawn){
  const before=material.onBeforeCompile,key=material.customProgramCacheKey();
  material.customProgramCacheKey=()=>key+'-leaf-litter-'+lawn;
  material.onBeforeCompile=function(shader,renderer){
    before.call(this,shader,renderer);
    shader.uniforms.leafLitter={value:maps.litter};
    shader.uniforms.leafBump={value:maps.litterNormal};
    shader.fragmentShader=shader.fragmentShader
      .replace('#include <common>','#include <common>\nuniform sampler2D leafLitter,leafBump;')
      .replace('#include <color_fragment>',`#include <color_fragment>
        vec3 soil=cameraPosition-vViewPosition*mat3(viewMatrix);
        float coverage=(1.-smoothstep(24.,101.,length(vViewPosition)));
        vec2 leafCoord=soil.xz/3.82+vec2(.107,.73)*soil.y;
        if(coverage>.001){
          vec3 loose=texture2D(leafLitter,leafCoord).rgb;
          vec3 other=texture2D(leafLitter,mat2(.8,.6,-.6,.8)*leafCoord*.583).rgb;
          float shade=dot(other,vec3(.243,.654,.103));
          float dry=smoothstep(.011,.21,loose.r-loose.g*.74);
          vec3 lit=mix(loose,other,.27)*(1.+.83*(shade-.25));
          vec3 green=lit*vec3(${lawn?'.77,.905,.69':'.96,1.05,.906'});
          green=mix(green*vec3(.66,.92,.49),green*vec3(1.,.844,.63),dry);
          vec3 earth=diffuseColor.rgb;
          vec3 tint=mix(earth*clamp(vec3(.32)+lit*3.13,.37,2.24),green,${lawn?'.437':'.303'});
          diffuseColor.rgb=mix(earth,tint,coverage);
        }`)
      .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
        if(coverage>.001){
          vec2 grooves=texture2D(leafBump,leafCoord).rg-.5;
          normal=normalize(normal+mat3(viewMatrix)*vec3(grooves.x,0.,-grooves.y)*coverage*1.04);
        }`);
  };
}

function bark(material,maps){
  const before=material.onBeforeCompile,key=material.customProgramCacheKey();
  material.customProgramCacheKey=()=>key+'-furrows';
  material.onBeforeCompile=function(shader,renderer){
    before.call(this,shader,renderer);
    shader.uniforms.trunk={value:maps.bark};
    shader.uniforms.trunkBump={value:maps.barkNormal};
    shader.vertexShader=shader.vertexShader
      .replace('#include <common>','#include <common>\nvarying vec3 woody;')
      .replace('#include <begin_vertex>',`#include <begin_vertex>
        woody=vec3((uv.x-.0017)*62.5,position.y*instanceMatrix[1].y,
          (uv.y-.00125)/.0075*instanceMatrix[1].y);`);
    shader.fragmentShader=shader.fragmentShader
      .replace('#include <common>','#include <common>\nvarying vec3 woody; uniform sampler2D trunk,trunkBump;')
      .replace('#include <color_fragment>',`#include <color_fragment>
        float depthFade=1.-smoothstep(18.,66.,length(vViewPosition));
        float treeWood=1.-step(.02,max(vMapUv.x,vMapUv.y));
        vec2 cut=vec2(woody.x,-.637*woody.z);
        cut.y+=.019*sin(6.283*cut.x+woody.z);
        cut.x+=.04*sin(woody.y*1.76)+.033*woody.y;
        if(treeWood*depthFade>.001){
          vec3 surface=texture2D(trunk,cut).rgb;
          vec3 ridges=texture2D(trunk,vec2(cut.y,-cut.x)*2.37).rgb;
          vec3 tint=clamp(.337+surface*10.4+ridges*2.64,vec3(.35),vec3(3.21));
          float moss=(1.-smoothstep(.15,.83,woody.y+surface.g*1.29));
          diffuseColor.rgb*=mix(vec3(1.),tint,depthFade);
          diffuseColor.rgb*=mix(vec3(1.),vec3(.53,.73,.407),moss*depthFade);
        }`)
      .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
        if(treeWood*depthFade>.001){
          vec2 ridges=texture2D(trunkBump,cut).rg-.502;
          vec3 up=vec3(viewMatrix[1].xyz);
          vec3 side=cross(up,normal);
          normal=normalize(normal+depthFade*(side*ridges.x-up*ridges.y)*1.31);
        }`);
  };
}

export function understory(scene,court,plain,maps){
  litter(court.children.find(o=>o.userData.surface==='grass').material,maps,true);
  litter(plain.material,maps,false);
  const shaded=new Set();
  scene.traverse(obj=>{
    if(!obj.isInstancedMesh||shaded.has(obj.material))return;
    bark(obj.material,maps);
    shaded.add(obj.material);
  });
}
