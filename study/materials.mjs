import {DataTexture,RedFormat,LinearFilter,ShaderMaterial,Mesh,SphereGeometry,BackSide,Texture,RepeatWrapping,SRGBColorSpace} from 'three';
import {compactWidth} from './map-sizes.mjs';
import {surfaceTypes,masonry} from './model.mjs';

// Each texel stores two components of a slope plus neutral mineral grain.
// Use world coordinates so neighbouring slabs share a fixed physical scale.
// Mipmaps filter this layer to its mean as it becomes subpixel.
export function mineralDetail(mat,packed,lowRocks=false){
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
        #ifdef BATHING_ROCK
          // Broad vertical runoff stains, fresh fractures and dark recesses
          // cut across the fine mineral grain on the freestanding boulders.
          float crossSlope=point.z+.64*point.x;
          vec3 track=texture2D(mineral,vec2(crossSlope*1.76+.07*grain,point.y*.237)).rgb-.502;
          float waterCourse=track.b+.33*yz.b+.22*fx.b;
          float steep=1.-smoothstep(.41,.77,basis.y);
          float seam=sin(dot(bedrockP,vec3(-.337,1.47,.485))+.62*yz.b+.47*xy.b);
          float parting=(1.-smoothstep(.025,.124,abs(seam)))*smoothstep(.007,.31,track.y+.184);
          float drip=smoothstep(.027,.198,waterCourse)*steep;
          float lichen=smoothstep(.133,.324,.19*basis.y+fy.b-.61*track.b);
          vec3 pigment=diffuseColor.rgb;
          pigment=mix(pigment,pigment*vec3(.371,.43,.476),drip*.867);
          pigment=mix(pigment,vec3(.069,.076,.031),lichen*.404);
          pigment*=vec3(.892,.946,1.03)*(.767+.257*smoothstep(-.4,.225,basis.y));
          pigment*=1.-.52*parting;
          diffuseColor.rgb=pigment*clamp(1.06+1.57*grain,.40,1.61);
        #else
          diffuseColor.rgb*=clamp(1.0+2.25*grain,0.30,1.87);
        #endif`)
      .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
        roughnessFactor=clamp(roughnessFactor+0.29*grain-0.18*(1.0-smoothstep(0.01,0.15,diffuseColor.g)),0.5,0.99);`)
      .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
        slope-=basis*dot(slope,basis);
        normal=normalize(normal+1.76*mat3(viewMatrix)*slope);`);
  };
  if(lowRocks)mat.defines={...mat.defines,BATHING_ROCK:1};
  mat.customProgramCacheKey=()=> 'sigiriya-weathering-3-'+lowRocks;
}

// A thin skim of lime carries the colour. Use a much finer, lower relief
// grain than the exposed gneiss. This texture also works without shaders
// in the exported scene.
function limeGround(mat,detail){
  mat.customProgramCacheKey=()=> 'sigiriya-lime-ground';
  mat.onBeforeCompile=shader=>{
    shader.uniforms.pitting={value:detail};
    shader.fragmentShader=shader.fragmentShader
      .replace('#include <common>','#include <common>\nuniform sampler2D pitting;')
      .replace('#include <map_fragment>',`#include <map_fragment>
        vec3 p=cameraPosition-vViewPosition*mat3(viewMatrix);
        vec3 grain=texture2D(pitting,p.zy*vec2(.385,-.385)).rgb-.502;
        grain+=.36*(texture2D(pitting,p.zy*vec2(1.47,-1.47)).rgb-.502);
        diffuseColor.rgb*=1.+grain.b*.316;`)
      .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
        normal=normalize(normal+mat3(viewMatrix)*vec3(0.,grain.y*.129,grain.x*.129));`);
  };
}

export async function unpack(renderer,compact,report){
  const node=document.getElementById('maps');
  const raw=JSON.parse(node.textContent);
  node.remove();
  const maxAnisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
  const textures={};
  const upgrades=[];
  const weight=entry=>entry.size??entry.length;
  const total=Object.values(raw).reduce((sum,entry)=>sum+weight(entry),0);
  let loaded=0;
  async function decode(name,entry){
    const image=new Image();
    image.src=entry.url??'data:image/'+(name==='leaves'||name==='flameDepth'?'png':'jpeg')+';base64,'+entry;
    await image.decode();
    if(name==='flameDepth'){
      // Keep exactly one byte per depth sample, including after context
      // restoration. This atlas is data and must never be rescaled.
      const canvas=document.createElement('canvas');
      const w=canvas.width=image.width,h=canvas.height=image.height;
      const ctx=canvas.getContext('2d',{alpha:false});
      ctx.drawImage(image,0,0);
      const rgba=ctx.getImageData(0,0,w,h).data,red=new Uint8Array(w*h);
      for(let i=0;i<red.length;++i)red[i]=rgba[4*i];
      const tex=new DataTexture(red,w,h,RedFormat);
      tex.minFilter=tex.magFilter=LinearFilter;tex.needsUpdate=true;
      textures[name]=tex;
      return;
    }
    // Hold on to the original high-frequency grain. On a small touch screen
    // use at most 2K for the cliff and sky, and halve the peripheral maps.
    const limit=Math.min(renderer.capabilities.maxTextureSize,
      compact?compactWidth(name):4096);
    let source=image;
    if(image.width>limit){
      const canvas=document.createElement('canvas');
      canvas.width=limit;canvas.height=Math.round(image.height*limit/image.width);
      const ctx=canvas.getContext('2d',{alpha:name==='leaves'});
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
    if(['masonry','masonryNormal','carved','carvedNormal','road','roadNormal','tile','tileNormal','plaster','plasterNormal','timber','timberNormal','slab','slabNormal','weave','weaveNormal','pigment','grass','litter','litterNormal','bark','barkNormal'].includes(name))tex.wrapS=tex.wrapT=RepeatWrapping;
    tex.needsUpdate=true;
    textures[name]=tex;
    if(!compact&&entry.full&&entry.width<=limit)upgrades.push({tex,url:entry.full});
  }
  // Stagger the large input images on touch devices. Once resized, only
  // the smaller canvas has to stay alive for a future WebGL context restore.
  const queue=Object.keys(raw).sort((a,b)=>weight(raw[b])-weight(raw[a]));
  async function loadNext(){
    while(queue.length){
      const name=queue.shift(),bytes=raw[name];
      delete raw[name];
      try{await decode(name,bytes)}catch(error){
        queue.length=0;
        throw error;
      }
      loaded+=weight(bytes);
      report(12+48*loaded/total,'Loading stone and foliage');
    }
  }
  await Promise.all(Array.from({length:compact?3:6},loadNext));
  // The smaller set is playable on its own. Refine in pairs after the
  // first frame, keeping the previous image if an optional request fails.
  async function refine(redraw){
    let failed=0;
    async function next(){
      while(upgrades.length){
        const {tex,url}=upgrades.shift();
        const image=new Image();
        image.fetchPriority='low';
        image.src=url;
        try{await image.decode()}catch{failed++;continue}
        await new Promise(resolve=>requestAnimationFrame(resolve));
        // WebGL allocates immutable storage per size. Release it before
        // replacing the image shared by the stone and reflection passes.
        tex.dispose();
        tex.image=image;tex.needsUpdate=true;
        redraw();
      }
    }
    await Promise.all([next(),next()]);
    return failed;
  }
  return {maps:textures,refine};
}

export function stoneLayers(site,scene,maps) {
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
    stone.map=maps.masonry;stone.normalMap=maps.masonryNormal;
    stone.normalScale.setScalar(.84);
    items.push({mesh,clay,stone});
  }
  for(const [i,key] of [[8,'plaster'],[9,'tile'],[11,'carved'],[12,'slab'],[13,'plaster'],[14,'fresco']]){
    const mesh=site.children[i],clay=mesh.material;
    const stone=clay.clone();
    stone.color.setHex(i===11?0xffefe0:0xffffff);stone.map=maps[key];
    if(key==='fresco'){
      stone.roughness=.92;
      limeGround(stone,maps.detail);
    }
    if(maps[key+'Normal']) {stone.normalMap=maps[key+'Normal'];stone.normalScale.setScalar(key==='tile'?.69:.64);}
    items.push({mesh,clay,stone});
  }
  const sky=hemisphere();
  scene.add(sky);
  const weather=weathered=>{
    sky.visible=weathered;
    for(const {mesh,clay,stone} of items)mesh.material=weathered?stone:clay;
  };
  return weather;
}

// A cropped sky hemisphere provides a continuous horizon in upward views.
// The lower hemisphere fades into the neutral study backdrop.
function hemisphere(){
  const material=new ShaderMaterial({
    name:'Sky',
    vertexShader:`
      varying vec3 direction;
      void main(){
        direction=position;
        vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.0);
        gl_Position=p.xyww;
      }`,
    fragmentShader:`
      varying vec3 direction;
      void main(){
        vec3 d=normalize(direction);
        vec3 color=develop(skyColour(d));
        vec3 paper=mix(vec3(0.668,0.621,0.523),vec3(0.885,0.852,0.776),smoothstep(-1.0,-0.01,d.y));
        gl_FragColor=vec4(mix(paper,color,smoothstep(-0.21,-.019,d.y)),1.0);
        #include <colorspace_fragment>
      }`,
    depthTest:true,depthWrite:false,side:BackSide
  });
  const shell=new Mesh(new SphereGeometry(1,32,16),material);
  shell.frustumCulled=false;
  shell.renderOrder=1;
  return shell;
}
