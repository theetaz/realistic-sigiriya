import {
  WebGLRenderer, PerspectiveCamera, Scene, DirectionalLight, HemisphereLight,
  PCFShadowMap, ShadowMaterial, PlaneGeometry, Mesh, Vector3, MathUtils,
  CanvasTexture, MeshBasicMaterial, Spherical, FogExp2
} from 'three';
import {waterFrame} from './water-frame.mjs';
import {lilies} from './lotus.mjs';
import {fountainSpray} from './spray.mjs';
import {poolOptics} from './pond.mjs';
import {courtyardLighting} from './garden-light.mjs';
import {garden} from './garden.mjs';
import {valley} from './valley.mjs';
import {plantings} from './planting.mjs';
import {leafyMaterial,woodland} from './trees.mjs';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {inspectionLens,setOrbitCentre} from './inspection.mjs';
import {stoneLayers} from './materials.mjs';
import {frames as calibration,views} from './frames.mjs';
import {formStudy,applyOcclusion} from './model.mjs';

const $=id=>document.getElementById(id);
const canvas=$('scene'), frame=$('stage');
const frames=[calibration[1],calibration[0]];
async function boot() {
  const compact=frame.hasAttribute('data-compact')||matchMedia('(pointer:coarse)').matches&&Math.min(innerWidth,innerHeight)<800;
  const renderer=new WebGLRenderer({canvas,alpha:true,antialias:true});
  renderer.setClearColor(0,0);
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=PCFShadowMap;
  renderer.shadowMap.autoUpdate=false;
  renderer.info.autoReset=true;
  const scene=new Scene(),camera=new PerspectiveCamera(28,1,0.65,7800);
  const haze=new FogExp2(0xc2d0d5,0.000361);
  scene.fog=haze;
  const study=formStudy();
  const inspection=inspectionLens(study);
  const skyLight=Uint8Array.from(atob('~occlusion~'),v=>v.charCodeAt(0));
  const cleanLight=Uint8Array.from(atob('~terrainShading~'),v=>v.charCodeAt(0));
  const terrain=study.children.filter(o=>['rock','base'].includes(o.userData.layer));
  const baseColors=terrain.map(o=>o.geometry.attributes.color.array.slice());
  // Geometry is ordered for export. The talus follows the architectural
  // layers, so collect visible-ground coefficients by mesh, not by prefix.
  const terrainLight=new Uint8Array(cleanLight.length);
  let src=0,dst=0;
  for(const item of study.children) {
    const n=item.geometry.attributes.position.count;
    if(terrain.includes(item)) {
      terrainLight.set(skyLight.subarray(src,src+n),dst);dst+=n;
    }
    src+=n;
  }
  applyOcclusion(study,skyLight);
  function shadeTerrain(built) {
    for(const [i,m] of terrain.entries()) {
      const col=m.geometry.attributes.color;
      col.array.set(baseColors[i]);
    }
    applyOcclusion({children:terrain},built?terrainLight:cleanLight);
    terrain.forEach(obj=>obj.geometry.attributes.color.needsUpdate=true);
  }
  const lines=new MeshBasicMaterial({wireframe:true,color:0x372a22,transparent:true,opacity:0.38,depthWrite:false});
  const wireMeshes=study.children.map(o=>{
    const mesh=new Mesh(o.geometry,lines);
    mesh.visible=false;mesh.renderOrder=2;
    scene.add(mesh);return mesh;
  });
  scene.add(study);
  const sky=new HemisphereLight(0xd1e8ff,0xffd0ad,0.65);
  const sun=new DirectionalLight(0xffecd4,4.52);
  sun.position.set(-208,332,415);sun.target.position.set(0,66,-16);
  sun.castShadow=true;
  Object.assign(sun.shadow.camera,{left:-245,right:245,top:222,bottom:-236,near:100,far:1060});
  sun.shadow.camera.updateProjectionMatrix();
  const shadowSize=compact?1536:3072;
  sun.shadow.mapSize.set(shadowSize,shadowSize);
  sun.shadow.normalBias=0.109;
  sun.shadow.bias=-0.00007;
  sun.shadow.radius=2.35;
  const edgeLight=new DirectionalLight(0xe1ecff,0.27);
  edgeLight.position.set(175,144,-254);
  scene.add(sky,sun,sun.target,edgeLight);
  const {weather,maps}=await stoneLayers(study,renderer,scene,sun,compact);
  weather(true);
  const foliage=leafyMaterial(maps.leaves);
  const grove=woodland(plantings(study),foliage,compact);
  const beyond=valley(maps,foliage,compact,sun);
  const court=garden();
  court.add(lilies());
  for(const part of court.children){
    const key=part.userData.surface;
    if(maps[key])part.material.map=maps[key];
    if(maps[key+'Normal']){
      part.material.normalMap=maps[key+'Normal'];
      part.material.normalScale.setScalar(key==='tile'?0.71:0.84);
    }
  }
  const syncGarden=courtyardLighting(scene,court,maps,sun,compact,beyond.children[0]);
  scene.add(grove,beyond,court);
  const marker=study.children[7],flatPool=marker.material,water=flatPool.clone();
  const optics=poolOptics(renderer,scene,court,water,beyond.getObjectByName('Reservoirs'),maps,sun,compact);
  marker.material=water;
  court.add(fountainSpray(optics.time,compact));
  const animationFrame=waterFrame(renderer,scene,court,compact);

  const plane=new Mesh(new PlaneGeometry(1400,1400),new ShadowMaterial({color:0x49392a,opacity:0.19}));
  plane.position.y=-6.93;plane.rotation.x=-Math.PI/2;plane.receiveShadow=true;
  scene.add(plane);
  const disk=document.createElement('canvas'); disk.width=disk.height=256;
  const ctx=disk.getContext('2d'),shadow=ctx.createRadialGradient(128,128,0,128,128,128);
  shadow.addColorStop(0,'rgba(73,57,38,0.41)');
  shadow.addColorStop(0.74,'rgba(73,57,38,0.22)');
  shadow.addColorStop(1,'rgba(73,57,38,0)');
  ctx.fillStyle=shadow;ctx.fillRect(0,0,256,256);
  const foot=new Mesh(new PlaneGeometry(548,600),new MeshBasicMaterial({map:new CanvasTexture(disk),transparent:true,depthWrite:false}));
  foot.rotation.x=-Math.PI/2;foot.position.set(1,-6.91,-7);scene.add(foot);
  plane.visible=foot.visible=false;
  const controls=new OrbitControls(camera,canvas);
  controls.enableDamping=false;
  controls.minDistance=24;controls.maxDistance=2300;
  controls.maxPolarAngle=Math.PI*0.55;controls.minPolarAngle=0.014;
  controls.zoomSpeed=1.1;controls.rotateSpeed=0.65;
  const nav=[...document.querySelectorAll('button[data-view]')];
  let view=frame.dataset.start==='gardens'||location.hash==='#gardens'?7:0;
  let free=false,resetting=false,active=true;
  const layers={stone:true,remains:true,palace:true,wire:false,land:true};
  let lightIndex=0,guide=false;
  // Keep the sun fixed in site coordinates as the inspection camera moves.
  const lightAngles=[
    ['SW','southwest',-208,415],['NW','northwest',-241,-392],
    ['NE','northeast',239,-392],['SE','southeast',244,380]
  ];
  const axes=new Vector3();
  let pending=0;
  // Only the nearby garden animates. Changing layers, light or pose rebuilds
  // the reflected view. The wave clock can advance without repeating that pass.
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const play=$('play');
  let waterMotion=!motion.matches,seen=true,moving=false,animation=0;
  let lastFrame=0,nextFrame=0,renderCamera;
  function tick(now){
    animation=requestAnimationFrame(tick);
    if(now<nextFrame||pending)return;
    const dt=lastFrame?Math.min(0.08,(now-lastFrame)/1000):0;
    lastFrame=now;
    nextFrame=Math.max(nextFrame+1000/24,now+1);
    if(dt>0){
      optics.time.value+=dt;
      animationFrame.draw(renderCamera);
    }
  }
  function motionState(){
    const available=view===7&&court.visible&&optics.nearby();
    play.hidden=!available;
    if(!available||!active||!waterMotion||!seen||document.hidden)animationFrame.invalidate(true);
    const label=waterMotion?'Pause water':'Play water';
    if(play.title!==label){
      play.title=label;
      play.setAttribute('aria-label',label);
      $('playIcon').setAttribute('d',waterMotion?'M6 4v12M14 4v12':'M5 3l11 7L5 17Z');
    }
    const running=active&&available&&waterMotion&&seen&&!document.hidden&&!moving;
    if(running&&!animation){
      lastFrame=0;nextFrame=performance.now();animation=requestAnimationFrame(tick);
    }else if(!running&&animation){
      cancelAnimationFrame(animation);animation=0;
    }
  }
  play.onclick=()=>{waterMotion=!waterMotion;motionState()};
  motion.addEventListener('change',()=>{waterMotion=!motion.matches;motionState()});
  document.addEventListener('visibilitychange',motionState);
  new IntersectionObserver(([entry])=>{seen=entry.isIntersecting;motionState()}).observe(frame);
  controls.addEventListener('start',()=>{moving=true;motionState()});
  controls.addEventListener('end',()=>{moving=false;motionState()});
  function invalidate(){
    if(!pending)pending=requestAnimationFrame(()=>{pending=0;render()});
  }
  function render() {
    if(!active)return;
    const rect=canvas.getBoundingClientRect();
    const current=inspection(camera,controls.target);
    optics.refresh(current);
    renderer.render(scene,current);
    animationFrame.invalidate();
    renderCamera=current;motionState();
    const rot=MathUtils.radToDeg(controls.getAzimuthalAngle());
    $('north').setAttribute('transform','rotate('+rot+' 36 36)');
    $('northText').setAttribute('transform','rotate('+(-rot)+' 36 8)');
    const ppm=(guide?1024/camera.view.height:1)*rect.height/(2*camera.position.distanceTo(controls.target)*Math.tan(camera.fov*Math.PI/360));
    const maxPixels=Math.min(108,rect.width*0.22);
    const scale=[0.1,0.2,0.5,1,2,5,10,20,25,50,100,200,500].filter(d=>d*ppm<=maxPixels).at(-1)||0.1;
    $('scaleLabel').textContent='≈ '+scale+' m';
    $('scaleBar').style.width=(scale*ppm)+'px';
    const triangles=study.children.reduce((sum,o)=>sum+(o.visible?(o.geometry.index?.count??o.geometry.attributes.position.count)/3:0),0);
    $('stats').textContent=triangles.toLocaleString('en-US')+' rock model triangles · '+study.children.filter(o=>o.visible).length+' meshes';
  }
  const tips=document.querySelector('.facts .tips');
  const hint=matchMedia('(pointer:coarse)').matches?'Drag to orbit · Pinch to zoom · Two fingers to pan · Sun changes the light':tips.textContent;
  function labels() {
    tips.textContent=guide?'Choose Aerial or West · Switch off Outline to orbit':hint;
    const v=views[view];
    $('viewIndex').textContent=guide?'Image guide':free?'Orbit view':'0'+(view+1)+' / 08';
    $('viewName').textContent=guide?frames[view].name:free?'Free orbit':v.name;
    nav.forEach((b,i)=>b.setAttribute('aria-pressed',String(!free&&i===view)));
    let note=v.caption;
    if(!layers.palace&&view===1)note='The proposed buildings are hidden. Compare the causeway with the terrace levels at the summit.';
    if(free)note='Explore the same model from any side. Reset returns to the last selected view. The scale bar applies at the orbit centre.';
    if(!layers.stone)note='Clay view of the revised mesh. Toggle Stone to see the weathering. Use the sun control to test how the ledges cast shadows.';
    if(!layers.remains)note='The structures are hidden. Look for the upper overhang and the shoulder supporting the Lion Plateau. Turn off Nature for bare rock.';
    if(view===7&&!court.visible)note='Select Gardens again to restore the water, landscape and structures.';
    if(guide)note=layers.remains?frames[view].note:'The solid line follows the reference skyline. The dotted line traces the climb in the image. Turn on Structures to see the proposed route.';
    $('caption').textContent=note;
  }
  function preset(i) {
    resetting=true; view=i; free=false;
    if(i>1)guide=false;
    const v=guide?frames[i]:views[i];
    camera.clearViewOffset();
    const aspect=canvas.clientWidth/canvas.clientHeight;
    camera.aspect=aspect;
    camera.position.fromArray(v.from);controls.target.fromArray(v.at);
    $('guide').setAttribute('aria-pressed',String(guide));
    $('guideLayer').toggleAttribute('hidden',!guide);
    frame.dataset.guide=String(guide);
    controls.enabled=!guide;
    if(guide) {
      const bh=Math.max(v.height,v.width/aspect),bw=bh*aspect;
      const left=v.focus[0]-bw*0.5,top=v.focus[1]-bh*0.5;
      camera.fov=v.fov;
      camera.setViewOffset(1536,1024,left,top,bw,bh);
      $('guideLayer').setAttribute('viewBox',[left,top,bw,bh].join(' '));
      $('silhouette').setAttribute('d',v.silhouette);
      $('refGate').setAttribute('d',v.refGate);
      $('landing').setAttribute('cx',v.gate[0]);$('landing').setAttribute('cy',v.gate[1]);
    } else {
      const span=v.span*Math.max(1,(view===7?1.259:view===4?0.98:view===3?1.27:1.55)/aspect);
      camera.fov=MathUtils.radToDeg(2*Math.atan(span/(2*camera.position.distanceTo(controls.target))));
    }
    setOrbitCentre(v,camera.position,controls.target);
    controls.minDistance=v.orbitDistance?2.45:24;
    controls.maxDistance=v.orbitDistance?255:2300;
    camera.updateProjectionMatrix();
    controls.update();resetting=false;
    labels();render();
  }
  let terrainHasStructures=true;
  function display() {
    weather(layers.stone);
    marker.material=layers.stone?water:flatPool;
    grove.visible=beyond.visible=layers.stone&&layers.land&&!layers.wire;
    court.visible=grove.visible&&layers.remains;
    court.children.forEach(o=>{o.visible=o.userData.layer!=='palace'||layers.palace});
    frame.dataset.stone=String(layers.stone);
    for(const [i,obj] of study.children.entries()) {
      const t=obj.userData.layer;
      obj.visible=(t==='remains'?layers.remains:t==='palace'?layers.palace&&layers.remains:true);
      wireMeshes[i].visible=obj.visible&&layers.wire;
      obj.material.polygonOffset=layers.wire;
      obj.material.polygonOffsetFactor=1;
      obj.material.polygonOffsetUnits=1;
    }
    $('palace').disabled=!layers.remains;
    $('land').disabled=!layers.stone||layers.wire;
    for(const id of Object.keys(layers)) {
      $(id).setAttribute('aria-pressed',String(layers[id]&&!$(id).disabled));
    }
    labels();
    if(terrainHasStructures!==layers.remains)shadeTerrain(layers.remains);
    terrainHasStructures=layers.remains;
    plane.visible=foot.visible=!layers.wire&&!grove.visible;
    scene.fog=grove.visible?haze:null;
    renderer.shadowMap.needsUpdate=true;
    render();
  }
  function size() {
    if(!canvas.clientWidth||!canvas.clientHeight)return;
    lastWidth=canvas.clientWidth;lastHeight=canvas.clientHeight;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,compact?1.7:2,2600/Math.max(canvas.clientWidth,canvas.clientHeight)));
    renderer.setSize(canvas.clientWidth,canvas.clientHeight,false);
    camera.aspect=canvas.clientWidth/canvas.clientHeight;
    camera.updateProjectionMatrix();
    if(free)render();else preset(view);
  }
  controls.addEventListener('change',()=>{
    if(resetting)return;
    if(grove.visible&&camera.position.y<2.6){
      camera.position.y=2.6;camera.lookAt(controls.target);
    }
    if(!free){free=true;labels()}
    invalidate();
  });
  for (const id of Object.keys(layers)) $(id).onclick=()=>{layers[id]=!layers[id];display()};
  function selectView(i){
    if(i===7&&!court.visible){
      Object.assign(layers,{stone:true,land:true,remains:true,wire:false});
      display();
    }
    preset(i);
  }
  nav.forEach((b,i)=>b.onclick=()=>selectView(i));
  $('reset').onclick=()=>{guide=false;preset(view)};
  $('guide').onclick=()=>{guide=!guide;preset(view>1?0:view)};
  $('sun').onclick=()=>{
    lightIndex=(lightIndex+1)%lightAngles.length;
    const [label,from,x,z]=lightAngles[lightIndex],next=lightAngles[(lightIndex+1)%lightAngles.length][1];
    $('bearing').textContent=label;
    const description='Sun from the '+from+'. Change to '+next+'.';
    $('sun').title=description;
    $('sun').setAttribute('aria-label',description);
    sun.position.set(x,332,z);syncGarden();
    renderer.shadowMap.needsUpdate=true;render();
  };
  $('expand').hidden=!document.fullscreenEnabled;
  if(!document.fullscreenEnabled) $('expand').style.display='none';
  $('expand').onclick=async()=>{
    if(document.fullscreenElement) await document.exitFullscreen();
    else await frame.requestFullscreen();
  };
  document.addEventListener('fullscreenchange',()=>{
    const label=document.fullscreenElement?'Exit full screen':'Full screen';
    $('expand').title=label;$('expand').setAttribute('aria-label',label);
  });
  document.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey)return;
    if(e.key>='1'&&e.key<='8'&&e.key.length===1)selectView(Number(e.key)-1);
    if(e.key.toLowerCase()==='r'){guide=false;preset(view)}
    if(guide||document.activeElement!==canvas||!e.key.startsWith('Arrow'))return;
    e.preventDefault();
    const sph=new Spherical().setFromVector3(axes.copy(camera.position).sub(controls.target));
    sph.theta+=0.1*((e.key==='ArrowRight')-(e.key==='ArrowLeft'));
    sph.phi+=0.06*((e.key==='ArrowDown')-(e.key==='ArrowUp'));
    camera.position.setFromSpherical(sph).add(controls.target);controls.update();
  });
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();active=false;motionState();$('unavailable').hidden=false});
  canvas.addEventListener('webglcontextrestored',()=>{active=true;$('unavailable').hidden=true;display()});
  let lastWidth=0,lastHeight=0;
  new ResizeObserver(()=>{
    if(canvas.clientWidth!==lastWidth||canvas.clientHeight!==lastHeight)size();
  }).observe(frame);
  renderer.shadowMap.needsUpdate=true;
  frame.dataset.stone='true';
  $('stone').setAttribute('aria-pressed','true');
  size();
  $('loading').hidden=true;
  frame.dataset.ready='true';
}
if (!canvas.getContext('webgl2',{alpha:true,antialias:true})) {
  $('loading').hidden=true;
  $('unavailable').hidden=false;
  document.querySelectorAll('button').forEach(button=>button.disabled=true);
} else {
  boot().catch(err=>{console.error(err);$('loading').hidden=true;$('unavailable').hidden=false;});
}
