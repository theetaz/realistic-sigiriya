import {ShaderMaterial,Vector3,Mesh,SphereGeometry,BackSide,Texture,RepeatWrapping,SRGBColorSpace} from 'three';
import {surfaceTypes,masonry} from './model.mjs';

// Each texel stores two components of a slope plus neutral mineral grain.
// Use world coordinates so neighbouring slabs share a fixed physical scale.
// Mipmaps filter this layer to its mean as it becomes subpixel.
function mineralDetail(mat,packed){
  mat.onBeforeCompile=shader=>{
    shader.uniforms.mineral={value:packed};
    shader.vertexShader=shader.vertexShader
      .replace('#include <common>','#include <common>\nvarying vec3 bedrockP;\nvarying vec3 bedrockN;')
      .replace('#include <begin_vertex>',`#include <begin_vertex>
        bedrockP=(modelMatrix*vec4(transformed,1.0)).xyz;
        bedrockN=mat3(modelMatrix)*objectNormal;`);
    shader.fragmentShader=shader.fragmentShader
      .replace('#include <common>',`#include <common>
        varying vec3 bedrockP;
        varying vec3 bedrockN;
        uniform sampler2D mineral;`)
      .replace('#include <map_fragment>',`#include <map_fragment>
        vec3 basis=normalize(bedrockN);
        vec3 w=pow(abs(basis),vec3(5.0));
        w/=max(0.0001,dot(w,vec3(1.0)));
        vec3 point=bedrockP/23.7;
        vec3 yz=texture2D(mineral,vec2(point.z,-point.y)).rgb-vec3(0.502);
        vec3 xz=texture2D(mineral,vec2(point.x,point.z)+0.23).rgb-vec3(0.502);
        vec3 xy=texture2D(mineral,vec2(point.x,-point.y)+0.61).rgb-vec3(0.502);
        float grain=dot(w,vec3(yz.b,xz.b,xy.b));
        vec3 slope=vec3(0.0,yz.y,yz.x)*w.x + vec3(xz.x,0.0,-xz.y)*w.y + vec3(xy.x,xy.y,0.0)*w.z;
        vec3 fine=point*5.09 + vec3(0.03*point.y,0.12*point.z,-0.15*point.x);
        vec3 fx=texture2D(mineral,vec2(fine.z,-fine.y)+0.75).rgb-vec3(0.502);
        vec3 fy=texture2D(mineral,vec2(fine.x,fine.z)+0.40).rgb-vec3(0.502);
        vec3 fz=texture2D(mineral,vec2(fine.x,-fine.y)+0.21).rgb-vec3(0.502);
        slope+=0.7*(vec3(0.0,fx.y,fx.x)*w.x + vec3(fy.x,0.0,-fy.y)*w.y + vec3(fz.x,fz.y,0.0)*w.z);
        grain+=0.82*dot(w,vec3(fx.b,fy.b,fz.b));
        diffuseColor.rgb*=clamp(1.0+2.25*grain,0.30,1.87);`)
      .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
        roughnessFactor=clamp(roughnessFactor+0.29*grain-0.18*(1.0-smoothstep(0.01,0.15,diffuseColor.g)),0.5,0.99);`)
      .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
        slope-=basis*dot(slope,basis);
        normal=normalize(normal+1.76*mat3(viewMatrix)*slope);`);
  };
  mat.customProgramCacheKey=()=> 'sigiriya-weathering-2';
}

async function unpack(renderer,compact){
  const node=document.getElementById('maps');
  const raw=JSON.parse(node.textContent);
  node.remove();
  const maxAnisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
  const textures={};
  const mobileSize={
    rock:2048,rockNormal:2048,sky:2048,shoulder:1536,shoulderNormal:1536,
    ground:768,groundNormal:768,grass:512,plaster:512,tile:512,tileNormal:512,
    roadNormal:768,masonry:768
  };
  await Promise.all(Object.entries(raw).map(async([name,b64])=>{
    const image=new Image();
    image.src='data:image/'+(name==='leaves'?'png':'jpeg')+';base64,'+b64;
    await image.decode();
    // Hold on to the original high-frequency grain. On a small touch screen
    // use at most 2K for the cliff and sky, and halve the peripheral maps.
    const limit=Math.min(renderer.capabilities.maxTextureSize,
      compact?(mobileSize[name]??1024):4096);
    let source=image;
    if(image.width>limit){
      const canvas=document.createElement('canvas');
      canvas.width=limit;canvas.height=Math.round(image.height*limit/image.width);
      const ctx=canvas.getContext('2d',{alpha:false});
      ctx.imageSmoothingQuality='high';
      ctx.drawImage(image,0,0,canvas.width,canvas.height);
      source=canvas;
    }
    const tex=new Texture(source);
    tex.name=name;
    tex.flipY=false;
    tex.anisotropy=maxAnisotropy;
    if(name==='detail')tex.wrapS=tex.wrapT=RepeatWrapping;
    else if(!name.endsWith('Normal'))tex.colorSpace=SRGBColorSpace;
    if(name==='sky'||name==='masonry')tex.wrapS=RepeatWrapping;
    if(['masonry','road','roadNormal','tile','tileNormal','plaster','grass'].includes(name))tex.wrapS=tex.wrapT=RepeatWrapping;
    tex.needsUpdate=true;
    textures[name]=tex;
  }));
  return textures;
}

export async function stoneLayers(site,renderer,scene,sun,compact) {
  const maps=await unpack(renderer,compact);
  const items=surfaceTypes.map(({key,strength},i)=>{
    const mesh=site.children[i],clay=mesh.material;
    const stone=clay.clone();
    stone.color.setHex(0xffffff);
    stone.map=maps[key];
    stone.normalMap=maps[key+'Normal'];
    stone.normalScale.set(strength,strength);
    mineralDetail(stone,maps.detail);
    return {mesh,clay,stone};
  });
  for(const [i,tint] of masonry.entries()){
    const mesh=site.children[i+3],clay=mesh.material;
    const stone=clay.clone();
    stone.color.setHex(tint);
    stone.map=maps.masonry;
    items.push({mesh,clay,stone});
  }
  for(const [i,key] of [[8,'plaster'],[9,'tile']]){
    const mesh=site.children[i],clay=mesh.material;
    const stone=clay.clone();
    stone.color.setHex(0xffffff);stone.map=maps[key];
    if(key==='tile') {stone.normalMap=maps.tileNormal;stone.normalScale.setScalar(0.69);}
    items.push({mesh,clay,stone});
  }
  const sky=hemisphere(maps.sky);
  sky.onBeforeRender=()=>{
    sky.material.uniforms.lightDirection.value.copy(sun.position).sub(sun.target.position).normalize();
  };
  scene.add(sky);
  const weather=weathered=>{
    sky.visible=weathered;
    for(const {mesh,clay,stone} of items)mesh.material=weathered?stone:clay;
  };
  return {weather,maps};
}

// A cropped sky hemisphere provides a continuous horizon in upward views.
// The lower hemisphere fades into the neutral study backdrop.
function hemisphere(texture){
  const material=new ShaderMaterial({
    uniforms:{clouds:{value:texture},lightDirection:{value:new Vector3()}},
    vertexShader:`
      varying vec3 direction;
      void main(){
        direction=position;
        vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.0);
        gl_Position=p.xyww;
      }`,
    fragmentShader:`
      varying vec3 direction;
      uniform sampler2D clouds;
      uniform vec3 lightDirection;
      void main(){
        vec3 d=normalize(direction);
        float angle=atan(d.z,d.x)-atan(lightDirection.z,lightDirection.x);
        float altitude=asin(clamp(d.y,0.0,1.0));
        float rate=0.84/max(0.25,asin(lightDirection.y));
        vec2 uv=vec2(0.591+angle*0.15915494,1.0-0.63661977*altitude*rate);
        vec3 sky=texture2D(clouds,uv).rgb;
        float l=dot(sky,vec3(0.22,0.69,0.09));
        vec3 shade=mix(vec3(l),sky,0.78);
        vec3 blue=mix(vec3(0.84,0.866,0.85),vec3(0.156,0.38,0.56),smoothstep(0.0,0.6,altitude));
        vec3 color=mix(blue,shade,smoothstep(-0.018,0.24,altitude)*0.72);
        vec3 paper=mix(vec3(0.668,0.621,0.523),vec3(0.885,0.852,0.776),smoothstep(-1.0,-0.01,d.y));
        gl_FragColor=vec4(mix(paper,color,smoothstep(-0.19,0.11,d.y)),1.0);
        #include <colorspace_fragment>
      }`,
    depthTest:true,depthWrite:false,side:BackSide
  });
  const shell=new Mesh(new SphereGeometry(1,32,16),material);
  shell.frustumCulled=false;
  shell.renderOrder=1;
  return shell;
}
