import {adaptiveResolution} from './play.mjs';
import {arrival,landscape} from './arrival.mjs';
import {languages,tr} from './language.mjs';
import {northWicks} from './architecture.mjs';
import {guardian} from './guardian.mjs';
import {banks} from './banks.mjs';
import {chamberLighting} from './chamber-light.mjs';
import {interiors} from './interiors.mjs';
import {gardenFloor,groundPlants,wildFloor} from './ground-plants.mjs';
import {soilContact,fallen} from './soil.mjs';
import {galleryLight} from './lustre.mjs';
import {wear} from './wear.mjs';
import {understory} from './understory.mjs';
import {meadow} from './meadow.mjs';
import {wind,windRange} from './wind.mjs';
import {groundIndex} from './ground.mjs';
import {explore} from './explore.mjs';
import {
  WebGLRenderer, PerspectiveCamera, Scene, DirectionalLight, HemisphereLight,
  PCFShadowMap, ShadowMaterial, PlaneGeometry, Mesh, Vector3, MathUtils,
  CanvasTexture, MeshBasicMaterial, Spherical
} from 'three';
import {stretches} from './stretches.mjs';
import {treeVisibility} from './tree-visibility.mjs';
import {lamps} from './lamps.mjs';
import {daylight,hours} from './lighting.mjs';
import {distantStone} from './distance.mjs';
import {waterFrame} from './water-frame.mjs';
import {lilies} from './lotus.mjs';
import {fountainSpray} from './spray.mjs';
import {poolOptics} from './pond.mjs';
import {courtyardLighting,receiveGardenShadows} from './garden-light.mjs';
import {garden} from './garden.mjs';
import {valley} from './valley.mjs';
import {plantings} from './planting.mjs';
import {leafyMaterial,woodland,nearbyTrees} from './trees.mjs';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {inspectionLens,setOrbitCentre} from './inspection.mjs';
import {unpack,stoneLayers,mineralDetail} from './materials.mjs';
import {frames as calibration,views,routes} from './frames.mjs';
import {formStudy,applyOcclusion} from './model.mjs';

const $=id=>document.getElementById(id);
const canvas=$('scene'), frame=$('stage');
const language=languages(),opening=arrival();
language.onChange(opening.paint);
const frames=[calibration[1],calibration[0]];
const orbitStart=['#orbit','#west','#gardens'].includes(location.hash);
frame.toggleAttribute('data-walk',!orbitStart);
async function boot() {
  const compact=frame.hasAttribute('data-compact')||navigator.connection?.saveData===true||
    (matchMedia('(pointer:coarse)').matches&&Math.min(innerWidth,innerHeight)<900);
  frame.dataset.profile=compact?'compact':'full';
  const {light:baked,levels}=await landscape();
  await opening.stage(7,'Shaping Lion Rock');
  const renderer=new WebGLRenderer({canvas,alpha:true,antialias:true});
  renderer.setClearColor(0,0);
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=PCFShadowMap;
  renderer.shadowMap.autoUpdate=false;
  renderer.info.autoReset=true;
  const scene=new Scene(),camera=new PerspectiveCamera(28,1,0.65,7800);
  // Begin decoding the heaviest textures while the rock is being built.
  const textures=unpack(renderer,compact,opening.report);
  const study=formStudy();
  const inspection=inspectionLens(study);
  const skyLight=baked.site;
  const cleanLight=baked.terrain;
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
  opening.report(12,'Loading stone and foliage');
  const {maps,refine}=await textures;
  const weather=stoneLayers(study,scene,maps);
  await opening.stage(61,'Planting the gardens');
  weather(true);
  const foliage=leafyMaterial(maps.leaves);
  receiveGardenShadows(foliage);
  const roots=plantings(study);
  const grove=woodland(roots.filter(p=>p.bed===undefined),foliage,compact);
  const planted=roots.filter(p=>p.bed!==undefined);
  const beyond=valley(maps,foliage,compact,sun);
  const court=garden();
  applyOcclusion(court,baked.court);
  court.add(lilies());
  for(const part of court.children){
    const key=part.userData.surface;
    if(maps[key])part.material.map=maps[key];
    if(key==='carved')mineralDetail(part.material,maps.detail,true);
    if(maps[key+'Normal']){
      part.material.normalMap=maps[key+'Normal'];
      part.material.normalScale.setScalar(key==='tile'?0.71:0.84);
    }
  }
  const syncGarden=courtyardLighting(scene,court,maps,sun,compact,beyond.children[0],planted);
  // The natural arch and backing stone remain when structures are hidden.
  beyond.add(court.children.find(m=>m.userData.layer==='base'));
  const rooms=interiors(study,court,maps);
  applyOcclusion({children:rooms.rooms.flatMap(r=>r.unit.children)},
    baked.rooms);
  for(const material of rooms.materials)receiveGardenShadows(material);
  const head=guardian(maps);
  applyOcclusion({children:[head]},baked.lion);
  receiveGardenShadows(head.material);
  scene.add(grove,beyond,court,rooms.group,head);
  // Capture full trunk transforms before the first visibility pass compacts
  // any plant buffers. Decorative leaves and lotus pads remain permeable.
  await opening.stage(72,'Opening the paths');
  const world=groundIndex(study,court,beyond.children[0],[grove,beyond,court],rooms.solids);
  let roam;
  const marker=study.children[7],flatPool=marker.material,water=flatPool.clone();
  marker.material=water;
  const lakes=beyond.getObjectByName('Reservoirs');
  const shore=banks(beyond.children[0],compact);
  const optics=poolOptics(renderer,scene,court,marker,lakes,sun,compact,study,maps,shore,world);
  court.add(fountainSpray(optics.time,compact));
  for(const {unit,lamps:wicks}of rooms.rooms)if(wicks.length){
    const fires=lamps(optics.time,wicks);fires.name='Palace lamps';unit.add(fires);
  }
  const oilLights=lamps(optics.time);court.add(oilLights);
  const brazier=lamps(optics.time,northWicks);
  brazier.name='Lion terrace lamps';scene.add(brazier);
  nearbyTrees(scene,compact);
  understory(scene,court,beyond.children[0],maps);
  const lustre=galleryLight(renderer,scene,study,compact);
  wear(study,court,maps,lustre);
  wind(scene,optics.time,optics.footprints);
  const habitat=roots.concat(court.children.find(part=>part.gardenRoots).gardenRoots);
  await opening.stage(82,'Filling the pools');
  const lower=gardenFloor(world,habitat).concat(wildFloor(world,beyond.canopyRoots),shore.plants);
  const lowLeaves=groundPlants(lower,optics.time,compact);
  receiveGardenShadows(lowLeaves.children[0].material);
  court.add(lowLeaves);
  const grass=meadow(world,optics.time,compact);
  beyond.add(grass.mesh);
  receiveGardenShadows(grass.mesh.material);
  const contacts=soilContact(habitat.concat(beyond.canopyRoots),lower,compact);
  const litter=fallen(world,contacts,compact);
  beyond.add(litter.mesh);
  receiveGardenShadows(litter.mesh.material);
  for(const mat of [court.children.find(obj=>obj.userData.surface==='grass').material,
    beyond.children[0].material,study.children[1].material])contacts.attach(mat,'soil');
  contacts.attach(grass.mesh.material,'grass');contacts.attach(litter.mesh.material,'litter');
  // Extend the small shadow camera over the stonework as the player climbs.
  for(const i of [3,4,5,6,8,11,12,13,14])receiveGardenShadows(study.children[i].material);
  // Depth from the stonework hides whole sprays of alpha-tested leaves.
  // Submit the closest shrubs first and keep the sky as the final opaque draw.
  scene.traverse(obj=>{
    if(obj.isMesh&&obj.material.alphaTest>0)
      obj.renderOrder=obj.endAt<=windRange ? .1 : obj.startAt<=windRange ? .2 : .3;
  });
  // Resolve the banks and stepping stones before the large sheets of
  // water, and both before the valley floor that lies under the gardens.
  for(const part of court.children){
    if(part.userData.surface==='water')part.renderOrder=.031;
    else if(part.userData.surface==='pads')part.renderOrder=.017;
    else if(part.userData.surface==='grass')part.renderOrder=.021;
  }
  lakes.renderOrder=.059;
  beyond.children[0].renderOrder=.064;
  const animationFrame=waterFrame(renderer,scene,court,compact,marker,grass.mesh,lakes,optics.activity);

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
  let view=location.hash==='#west'?0:7;
  const firstStop=i=>routes[i]?.stops.indexOf(views[i])??0;
  let stop=firstStop(view);
  const viewpoint=()=>routes[view]?.stops[stop]??views[view];
  let free=false,resetting=false,active=true;
  const layers={stone:true,remains:true,palace:true,wire:false,land:true};
  let lightIndex=1,hour=0,guide=false,showLion=true;
  // Keep the sun fixed in site coordinates as the inspection camera moves.
  const lightAngles=[
    ['SW','southwest',-296,412],['NW','northwest',-378,-297],
    ['NE','northeast',239,-392],['SE','southeast',244,380]
  ];
  const lighting=daylight(scene,sun,sky,edgeLight,maps,compact,()=>roam?.active);
  const roomLight=chamberLighting(scene,rooms,maps);
  const cull=treeVisibility(scene),updateLight=scene.onBeforeRender;
  // Up close, one pixel can cover several overlapping courses of the mane.
  // Draw only their depth first, so buried layers skip plaster and lighting.
  // Share the exact triangles, including the arch opening and its draw range.
  // A small positive offset keeps the colour pass in front on other GPUs.
  const lionDepth=new Mesh(head.geometry,new MeshBasicMaterial({
    colorWrite:false,polygonOffset:true,polygonOffsetUnits:1
  }));
  lionDepth.renderOrder=-2;
  head.add(lionDepth);
  const groupFaces=stretches([...study.children,...court.children,...beyond.children,head]);
  distantStone(study,head,levels,()=>roam?.active);
  let nearTrees=0;
  scene.onBeforeRender=(renderer,scene,eye,target)=>{
    updateLight(renderer,scene,eye,target);
    if(eye.layers.isEnabled(5))return;
    groupFaces(eye,layers.wire||renderer.shadowMap.needsUpdate);
    const pass=renderer.getRenderTarget();
    // Only the close walk benefits. Skip the extra draw for reflections,
    // the valley, orbit views, and idle overlays on the cached landscape.
    lionDepth.visible=roam?.active&&eye.layers.isEnabled(0)&&
      (pass?.texture.name==='Walking'||pass?.texture.name==='Still landscape')&&
      eye.position.distanceToSquared(head.geometry.boundingSphere.center)<42*42;
    if(!grove.visible)return;
    const near=cull(eye,renderer.shadowMap.needsUpdate,pass?.texture.name==='Still landscape',pass?.texture.name==='Pool reflection');
    if((!pass||pass.texture.name==='Walking')&&eye.layers.isEnabled(0))nearTrees=near;
  };
  const hourIcons=[
    'M1 14h18M4 17h12M5 14a5 5 0 0 1 10 0M10 3V1M2.4 6l1.5 1.5m12.2 0L17.6 6',
    'M10 1v2m0 14v2M1 10h2m14 0h2M3.6 3.6 5 5m10 10 1.4 1.4M3.6 16.4 5 15M15 5l1.4-1.4M14.4 10a4.4 4.4 0 1 1-8.8 0 4.4 4.4 0 1 1 8.8 0',
    'M9 2a8 8 0 1 0 9 10A7.7 7.7 0 0 1 9 2ZM15 2v5m-2.5-2.5h5'
  ];
  const focal=()=>roam?.active?roam.actor:view===7?controls.target:null;
  const upper=()=>roam?.active?roam.actor.y>148:view===4;
  function lightLabels(){
    const [label,from]=lightAngles[lightIndex];
    $('bearing').textContent=tr(label);
    const description=tr('Sun from the {0}. Change to {1}.',tr(from),tr(lightAngles[(lightIndex+1)%lightAngles.length][1]));
    $('sun').title=description;
    $('sun').setAttribute('aria-label',description);
    const button=$('mood');
    const current=hours[hour].name,next=hours[(hour+1)%hours.length].name;
    $('hourIcon').setAttribute('d',hourIcons[hour]);
    $('hourLabel').textContent=tr(current);
    button.title=tr('{0}. Switch to {1} (T)',tr(current),tr(next));
    button.setAttribute('aria-label',button.title);
    $('timeOfDay').title=button.title;
    $('timeOfDay').setAttribute('aria-label',button.title);
  }
  function light(){
    const [,,x,z]=lightAngles[lightIndex];
    lightLabels();
    lighting(hour,x,z,layers.stone,grove.visible);syncGarden(focal(),true);
    oilLights.visible=hour===2;
    brazier.visible=hour===2&&layers.remains&&layers.stone&&!layers.wire;
    renderer.shadowMap.needsUpdate=true;
  }
  light();
  const axes=new Vector3();
  let pending=0;
  // The wind and nearest pool share a clock. A pose or lighting change
  // invalidates both the static backdrop and the mirror.
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const play=$('play');
  let waterMotion=!motion.matches&&!frame.hasAttribute('data-paused'),seen=true,moving=false,animation=0;
  let lastFrame=0,nextFrame=0,renderCamera;
  const atShore=()=>roam?.active&&roam.actor.y<2.8&&
    (roam.actor.x< -669||roam.actor.x>267||Math.abs(roam.actor.z)>165);
  function tick(now){
    animation=requestAnimationFrame(tick);
    if(now<nextFrame||pending)return;
    const dt=lastFrame?Math.min(0.08,(now-lastFrame)/1000):0;
    lastFrame=now;
    // Near the water a bill strike may last only a few frames. Use
    // the faster cadence just for that action and close observations.
    const hz=optics.closeAction()?(compact||lighter?30:60):24;
    nextFrame=Math.max(nextFrame+1000/hz,now+1);
    if(dt>0){
      optics.time.value+=dt;
      optics.life(renderCamera,roam?.active?roam.observer:null);
      animationFrame.draw(renderCamera,optics.nearby()?upper()?2:1:0,atShore());
    }
  }
  function motionState(){
    const natural=grove.visible&&(atShore()||nearTrees||grass.mesh.visible||court.visible&&optics.nearby());
    // Terrain-only inspection retains a still surface for silhouette checks.
    const available=roam?.active?natural||animationFrame.nearFire():natural&&court.visible&&(view===7||view===4);
    play.hidden=!available;
    if(!active||!seen||document.hidden)animationFrame.invalidate(true);
    else if((!available||!waterMotion)&&!moving)animationFrame.invalidate(true,roam?.active);
    const label=tr(waterMotion?'Pause water':'Play water');
    if(play.title!==label||!$('walkMotion').title){
      const action=tr(waterMotion?'Pause water, wildlife, wind and flames':'Play water, wildlife, wind and flames');
      $('walkMotion').title=action;
      $('walkMotion').setAttribute('aria-label',action);
      play.title=label;
      play.setAttribute('aria-label',label);
      $('playIcon').setAttribute('d',waterMotion?'M6 4v12M14 4v12':'M5 3l11 7L5 17Z');
    }
    const running=active&&available&&waterMotion&&seen&&!document.hidden&&!moving&&!roam?.modal;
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
    const current=roam?.active?roam.pose():inspection(camera,controls.target,view===7);
    if(roam?.active){
      const {x,y,z,yaw}=roam.actor;
      const towards=(1-x)*Math.cos(yaw)+(-111-z)*Math.sin(yaw);
      const courtSide=y>119&&y<123&&Math.abs(x-1)<16.2&&z< -118&&z> -158;
      const stairSide=y>127&&y<145&&Math.abs(x-1)<21&&z> -103&&z< -96;
      const nearGate=(courtSide||stairSide)&&towards>5.1;
      if($('lionModel').hidden===nearGate)$('lionModel').hidden=$('gateNote').hidden=!nearGate;
    }
    if(grove.visible){
      contacts.update(current.position);
      grass.update(current.position);
      litter.update(current.position);
    }
    for(const {unit,x,z,base,garden}of rooms.rooms){
      unit.visible=(!garden||court.visible)&&current.position.distanceToSquared({x,y:base+2,z})<160*160;
    }
    roomLight(current.position);
    animationFrame.firelight(current.position);
    if(syncGarden(focal()))renderer.shadowMap.needsUpdate=true;
    lustre.refresh(current.position,layers.stone&&layers.remains&&!layers.wire);
    optics.refresh(current,upper(),roam?.active&&moving);
    optics.life(current,roam?.active?roam.observer:null);
    animationFrame.frame(current,roam?.active&&moving,roam?.active);
    renderCamera=current;motionState();
    if(roam?.active)return;
    const rot=MathUtils.radToDeg(controls.getAzimuthalAngle());
    $('north').setAttribute('transform','rotate('+rot+' 36 36)');
    $('northText').setAttribute('transform','rotate('+(-rot)+' 36 8)');
    const ppm=(guide?1024/camera.view.height:1)*rect.height/(2*camera.position.distanceTo(controls.target)*Math.tan(camera.fov*Math.PI/360));
    const maxPixels=Math.min(108,rect.width*0.22);
    const scale=[0.1,0.2,0.5,1,2,5,10,20,25,50,100,200,500].filter(d=>d*ppm<=maxPixels).at(-1)||0.1;
    $('scaleLabel').textContent='≈ '+scale+' '+tr('m');
    $('scaleBar').style.width=(scale*ppm)+'px';
    const triangles=study.children.reduce((sum,o)=>sum+(o.visible?(o.geometry.index?.count??o.geometry.attributes.position.count)/3:0),0);
    $('stats').textContent=tr('{0} rock model triangles · {1} meshes',triangles.toLocaleString('en-US'),study.children.filter(o=>o.visible).length);
  }
  const tips=document.querySelector('.facts .tips');
  const hint=matchMedia('(pointer:coarse)').matches?'Drag to orbit · Pinch to zoom · Two fingers to pan · Tap the time to change the light':language.original(tips);
  function labels() {
    tips.textContent=tr(guide?'Choose Aerial or West · Switch off Outline to orbit':hint);
    const v=viewpoint(),route=routes[view];
    $('viewIndex').textContent=guide?tr('Image guide'):free?tr('Orbit view'):route?tr(route.title)+' · '+(stop+1)+' / '+route.stops.length:'0'+(view+1)+' / 08';
    $('viewName').textContent=tr(guide?frames[view].name:free?'Free orbit':v.name);
    const onRoute=route&&(view===7?court.visible:layers.remains);
    $('route').hidden=!onRoute;
    $('lionOrbit').hidden=!(view===3&&layers.remains&&layers.stone&&!layers.wire);
    if(onRoute){
      for(const [id,d] of [['previousStop',-1],['nextStop',1]]){
        const name=route.stops[stepIndex(d)].name;
        $(id).title=tr(d<0?'Previous view. {0}':'Next view. {0}',tr(name));
        $(id).setAttribute('aria-label',$(id).title);
      }
    }
    nav.forEach((b,i)=>b.setAttribute('aria-pressed',String(!free&&i===view)));
    let note=v.caption;
    if(!layers.palace&&view===1)note='The proposed buildings are hidden. Compare the causeway with the terrace levels at the summit.';
    if(free)note='Explore the same model from any side. Reset returns to the last selected view. The scale bar applies at the orbit centre.';
    if(!layers.stone)note='Clay view of the revised mesh. Toggle Stone to see the weathering. Use the sun control to test how the ledges cast shadows.';
    if(!layers.remains)note='The structures are hidden. Look for the upper overhang and the shoulder supporting the Lion Plateau. Turn off Nature for bare rock.';
    if(view===7&&!court.visible)note='Select Gardens again to restore the water, landscape and structures.';
    if(guide)note=layers.remains?frames[view].note:'The solid line follows the reference skyline. The dotted line traces the climb in the image. Turn on Structures to see the proposed route.';
    $('caption').textContent=tr(note);
  }
  // Keep the palace below the view label on narrow screens. Only tilt the
  // approach if a projected roof would actually meet the label. The eye,
  // field of view, comparison cameras and desktop framing stay fixed.
  function clearTitle(){
    const label=$('viewLabel'),w=canvas.clientWidth,h=canvas.clientHeight;
    const edge=label.offsetLeft+label.offsetWidth+8;
    if(edge<w*.30||!label.offsetHeight)return;
    const limit=1-2*(label.offsetTop+label.offsetHeight+10)/h;
    const roofs=study.children[9].geometry.attributes.position;
    camera.lookAt(controls.target);
    camera.updateProjectionMatrix();camera.updateMatrixWorld();
    let top=limit;
    for(let i=0;i<roofs.count;i++){
      axes.fromBufferAttribute(roofs,i).project(camera);
      if((axes.x+1)*w*.5<edge)top=Math.max(top,axes.y);
    }
    if(top<=limit)return;
    const t=Math.tan(MathUtils.degToRad(camera.fov)*.5);
    const shift=Math.atan(top*t)-Math.atan(limit*t);
    const reach=axes.subVectors(controls.target,camera.position);
    const d=Math.hypot(reach.x,reach.z);
    controls.target.y=camera.position.y+d*Math.tan(Math.atan2(reach.y,d)+shift);
  }
  function preset(i) {
    resetting=true; view=i; free=false;
    if(i>1)guide=false;
    const v=guide?frames[i]:viewpoint();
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
    labels();
    if(v===views[7])clearTitle();
    setOrbitCentre(v,camera.position,controls.target);
    controls.minDistance=v.orbitDistance?2.45:24;
    controls.maxDistance=v.orbitDistance?255:2300;
    camera.updateProjectionMatrix();
    controls.update();resetting=false;
    render();
  }
  let terrainHasStructures=true;
  function display(skip=false) {
    weather(layers.stone);
    head.visible=showLion&&layers.stone&&layers.remains&&!layers.wire;
    marker.material=layers.stone?water:flatPool;
    grove.visible=beyond.visible=layers.stone&&layers.land&&!layers.wire;
    court.visible=grove.visible&&layers.remains;
    rooms.group.visible=layers.stone&&layers.remains&&layers.palace&&!layers.wire;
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
    light();
    if(!skip)render();
  }
  const preference='sigiriya.performance',adaptive=adaptiveResolution();
  const modes=[...document.querySelectorAll('#quality button')];
  let quality='auto';
  try{
    const stored=localStorage.getItem(preference);
    if(stored==='on'||stored==='off')quality=stored;
  }catch{}
  let lighter=quality==='on';
  function qualityLabel(){
    for(const button of modes)button.setAttribute('aria-pressed',String(button.dataset.mode===quality));
    frame.dataset.quality=quality;
    const hint=quality==='auto'?'Adjust resolution when walking slows down.':
      lighter?'Lower the 3D resolution for smoother movement.':'Keep the full resolution while walking.';
    $('performanceHint').textContent=tr(hint);
  }
  qualityLabel();
  for(const button of modes)button.onclick=()=>{
    quality=button.dataset.mode;
    lighter=quality==='on';
    adaptive.reset();qualityLabel();
    try{localStorage.setItem(preference,quality)}catch{}
    size();
  };
  function resolution(){
    const base=Math.min(window.devicePixelRatio||1,compact?1.7:2,2600/Math.max(lastWidth,lastHeight));
    const scale=lighter?.72:quality==='auto'&&roam?.active?adaptive.scale:1;
    frame.dataset.resolution=String(scale);
    renderer.setPixelRatio(base*scale);
  }
  function size() {
    if(!canvas.clientWidth||!canvas.clientHeight)return;
    const resized=lastWidth!==canvas.clientWidth||lastHeight!==canvas.clientHeight;
    lastWidth=canvas.clientWidth;lastHeight=canvas.clientHeight;
    if(resized)adaptive.reset();
    resolution();
    renderer.setSize(lastWidth,lastHeight,false);
    camera.aspect=canvas.clientWidth/canvas.clientHeight;
    camera.updateProjectionMatrix();
    if(roam?.active){roam.resize();render()}
    else if(free)render();else preset(view);
  }
  controls.addEventListener('change',()=>{
    if(resetting||roam?.active)return;
    const ground=view===7?Math.min(viewpoint().from[1],2.6):2.6;
    if(grove.visible&&camera.position.y<ground){
      camera.position.y=ground;camera.lookAt(controls.target);
    }
    if(!free){free=true;labels()}
    invalidate();
  });
  for (const id of Object.keys(layers)) $(id).onclick=()=>{layers[id]=!layers[id];display()};
  function stepIndex(d){const n=routes[view].stops.length;return (stop+d+n)%n}
  function go(d){if(!$('route').hidden){stop=stepIndex(d);preset(view)}}
  $('previousStop').onclick=()=>go(-1);
  $('nextStop').onclick=()=>go(1);
  function selectView(i){
    stop=firstStop(i);
    if(i===7&&!court.visible){
      Object.assign(layers,{stone:true,land:true,remains:true,wire:false});
      display();
    }
    preset(i);
  }
  nav.forEach((b,i)=>b.onclick=()=>selectView(i));
  function lionLabel(){
    const label=tr(showLion?'See masonry':'Show lion');
    $('gateNote').textContent=$('gateInfo').textContent=tr(showLion?'Proposed head and mane':'Paws and stair');
    $('lionOrbit').textContent=$('lionLabel').textContent=label;
  }
  function compareLion(){
    showLion=!showLion;
    lionLabel();
    display();
    canvas.focus({preventScroll:true});
  }
  $('lionOrbit').onclick=$('lionModel').onclick=compareLion;
  $('reset').onclick=()=>{guide=false;preset(view)};
  $('guide').onclick=()=>{guide=!guide;preset(view>1?0:view)};
  $('sun').onclick=()=>{
    lightIndex=(lightIndex+1)%lightAngles.length;
    light();render();
  };
  $('mood').onclick=()=>{
    hour=(hour+1)%hours.length;
    if(roam?.active)roam.save();
    light();render();
  };
  $('expand').hidden=!document.fullscreenEnabled;
  if(!document.fullscreenEnabled) $('expand').style.display='none';
  $('expand').onclick=async()=>{
    if(document.fullscreenElement) await document.exitFullscreen();
    else await frame.requestFullscreen();
  };
  function fullscreenLabel(){
    const label=tr(document.fullscreenElement?'Exit full screen':'Full screen');
    $('walkExpand').textContent=label;
    $('expand').title=label;$('expand').setAttribute('aria-label',label);
  }
  document.addEventListener('fullscreenchange',fullscreenLabel);
  document.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey||roam?.active)return;
    if(e.key>='1'&&e.key<='8'&&e.key.length===1)selectView(Number(e.key)-1);
    if(e.key===']'||e.key==='[')go(e.key==='['?-1:1);
    if(e.code==='KeyL'&&!e.repeat&&!$('lionOrbit').hidden)compareLion();
    if(e.key.toLowerCase()==='t'&&!e.repeat)$('mood').click();
    if(e.key.toLowerCase()==='r'){guide=false;preset(view)}
    if(guide||document.activeElement!==canvas||!e.key.startsWith('Arrow'))return;
    e.preventDefault();
    const sph=new Spherical().setFromVector3(axes.copy(camera.position).sub(controls.target));
    sph.theta+=0.1*((e.key==='ArrowRight')-(e.key==='ArrowLeft'));
    sph.phi+=0.06*((e.key==='ArrowDown')-(e.key==='ArrowUp'));
    camera.position.setFromSpherical(sph).add(controls.target);controls.update();
  });
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();active=false;roam?.setEnabled(false);motionState();$('unavailable').hidden=false});
  canvas.addEventListener('webglcontextrestored',()=>{active=true;$('unavailable').hidden=true;roam?.setEnabled(true);display()});
  let lastWidth=0,lastHeight=0;
  new ResizeObserver(()=>{
    if(canvas.clientWidth!==lastWidth||canvas.clientHeight!==lastHeight)size();
  }).observe(frame);
  renderer.shadowMap.needsUpdate=true;
  frame.dataset.stone='true';
  $('stone').setAttribute('aria-pressed','true');
  await opening.stage(94,'Lighting the palace');
  roam=explore(world,study.trail,motion,{
    chambers:rooms.rooms,orbitLabel:language.original(canvas),
    daylight:{get:()=>hour,set:value=>{hour=value;light()}},
    canToss:()=>waterMotion,
    toss:(...args)=>waterMotion?optics.toss(...args):'paused',
    draw(dt,inMotion,elapsed=dt){
      moving=inMotion;
      if(quality==='auto'&&adaptive.sample(elapsed,inMotion))resolution();
      if(waterMotion&&seen&&!document.hidden)optics.time.value+=dt;
      optics.footstep(roam.actor,waterMotion);
      render();
    },
    onMode(foot){
      moving=false;
      controls.enabled=!foot&&!guide;
      if(foot){
        // Physical barriers should never be invisible in first person.
        Object.assign(layers,{stone:true,remains:true,palace:true,wire:false,land:true});
        display(true);
      }
      size();
    },
    onSheet(open){
      if(open){moving=false;adaptive.sample(0,false)}
      motionState();
    }
  });
  optics.setAudio(roam.waterSound);
  language.onChange(()=>{
    labels();lionLabel();lightLabels();fullscreenLabel();qualityLabel();
    $('walkMotion').title='';
    roam.localize();
    render();
  });
  if(orbitStart)size();
  else roam.switchMode(true);
  frame.dataset.ready='true';
  opening.complete();
  if(roam.active)roam.welcome();
  frame.dataset.detail='loading';
  const missed=await refine(invalidate);
  frame.dataset.detail=missed?'partial':'ready';
}
if (!canvas.getContext('webgl2',{alpha:true,antialias:true})) {
  $('loading').hidden=true;
  $('unavailable').hidden=false;
  document.querySelectorAll('button').forEach(button=>button.disabled=true);
} else {
  boot().catch(err=>{console.error(err);opening.failed()});
}
