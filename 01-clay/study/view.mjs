import {
  WebGLRenderer, PerspectiveCamera, Scene, DirectionalLight, HemisphereLight,
  PCFShadowMap, ShadowMaterial, PlaneGeometry, Mesh, Vector3, MathUtils,
  CanvasTexture, MeshBasicMaterial, Spherical
} from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {frames} from './frames.mjs';
import {formStudy,applyOcclusion} from './model.mjs';

const $=id=>document.getElementById(id);
const canvas=$('scene'), frame=$('stage');
const views=[
  {name:'From the northeast',from:[302,326,-574],at:[0,93,-16],span:282,
   caption:'Looking across the Lion Plateau toward the summit. The blue rectangle marks the pool. The roofs are a fifth-century interpretation.'},
  {name:'From the west',from:[-617,17,0],at:[0,91,0],span:259,
   caption:'The highest point is on the left. From the garden axis, the Lion Gate sits around the corner. The garden itself is outside this rock study.'},
  {name:'Northwest',from:[-414,303,-446],at:[0,87,-18],span:290,
   caption:'Follow the gallery along the west face to the northern terrace. The projecting cap and the hollow underneath it are part of the mesh.'},
  {name:'Northern terrace',from:[-17,178,-247],at:[0,142,-108],span:116,
   caption:'The 64 × 32 m terrace projects north. The surviving paws guide the scale. The entrance above them and the upper stair are interpretive.'},
  {name:'Summit plan',from:[0,615,25],at:[0,165,-5],span:265,
   caption:'North is up. The high residence occupies the northwest. The muted blue rectangle marks the lower pool, east of the central path.'},
  {name:'Eastern slope',from:[480,219,179],at:[0,86,-10],span:291,
   caption:'This side is absent from both supplied images. Its profile and boulder groups are estimates. Check how the lower eastern ledge meets the high western ridge.'},
];
function boot() {
  const renderer=new WebGLRenderer({canvas,alpha:true,antialias:true});
  renderer.setClearColor(0,0);
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=PCFShadowMap;
  renderer.shadowMap.autoUpdate=false;
  renderer.info.autoReset=true;
  const scene=new Scene(),camera=new PerspectiveCamera(28,1,1,3200);
  const study=formStudy();
  const skyLight=Uint8Array.from(atob('~occlusion~'),v=>v.charCodeAt(0));
  const cleanLight=Uint8Array.from(atob('~terrainShading~'),v=>v.charCodeAt(0));
  const terrain=study.children.filter(o=>['rock','base'].includes(o.userData.layer));
  const baseColors=terrain.map(o=>o.geometry.attributes.color.array.slice());
  applyOcclusion(study,skyLight);
  function shadeTerrain(built) {
    let count=0;
    for(const [i,m] of terrain.entries()) {
      const col=m.geometry.attributes.color;
      col.array.set(baseColors[i]);count+=col.count;
    }
    applyOcclusion({children:terrain},built?skyLight.subarray(0,count):cleanLight);
    terrain.forEach(obj=>obj.geometry.attributes.color.needsUpdate=true);
  }
  const lines=new MeshBasicMaterial({wireframe:true,color:0x372a22,transparent:true,opacity:0.38,depthWrite:false});
  const wireMeshes=study.children.map(o=>{
    const mesh=new Mesh(o.geometry,lines);
    mesh.visible=false;mesh.renderOrder=2;
    scene.add(mesh);return mesh;
  });
  scene.add(study);
  const sky=new HemisphereLight(0xf3f7ff,0xd4c2b9,1.14);
  const sun=new DirectionalLight(0xfff3e7,2.35);
  sun.position.set(-300,328,-315);sun.target.position.set(0,66,-16);
  sun.castShadow=true;
  Object.assign(sun.shadow.camera,{left:-245,right:245,top:222,bottom:-236,near:100,far:1060});
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.mapSize.set(2048,2048);
  sun.shadow.normalBias=0.16;
  sun.shadow.bias=-0.00007;
  sun.shadow.radius=2;
  const edgeLight=new DirectionalLight(0xd3e1ff,0.42);
  edgeLight.position.set(175,144,-254);
  scene.add(sky,sun,sun.target,edgeLight);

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
  const controls=new OrbitControls(camera,canvas);
  controls.enableDamping=false;
  controls.minDistance=24;controls.maxDistance=2300;
  controls.maxPolarAngle=Math.PI*0.55;controls.minPolarAngle=0.014;
  controls.zoomSpeed=1.1;controls.rotateSpeed=0.65;
  const nav=[...document.querySelectorAll('button[data-view]')];
  let view=0,free=false,resetting=false,active=true;
  const layers={remains:true,palace:true,wire:false};
  let reverseLight=false,guide=false;
  const axes=new Vector3();
  function render() {
    if(!active)return;
    const rect=canvas.getBoundingClientRect();
    renderer.render(scene,camera);
    const rot=MathUtils.radToDeg(controls.getAzimuthalAngle());
    $('north').setAttribute('transform','rotate('+rot+' 36 36)');
    $('northText').setAttribute('transform','rotate('+(-rot)+' 36 8)');
    const ppm=(guide?1024/camera.view.height:1)*rect.height/(2*camera.position.distanceTo(controls.target)*Math.tan(camera.fov*Math.PI/360));
    const maxPixels=Math.min(108,rect.width*0.22);
    const scale=[0.1,0.2,0.5,1,2,5,10,20,25,50,100,200,500].filter(d=>d*ppm<=maxPixels).at(-1)||0.1;
    $('scaleLabel').textContent='≈ '+scale+' m';
    $('scaleBar').style.width=(scale*ppm)+'px';
    const triangles=study.children.reduce((sum,o)=>sum+(o.visible?(o.geometry.index?.count??o.geometry.attributes.position.count)/3:0),0);
    $('stats').textContent=triangles.toLocaleString('en-US')+' triangles · '+study.children.filter(o=>o.visible).length+' meshes';
  }
  const tips=document.querySelector('.facts .tips'),hint=tips.textContent;
  function labels() {
    tips.textContent=guide?'Choose Aerial or Gardens · Switch off Outline to orbit':hint;
    const v=views[view];
    $('viewIndex').textContent=guide?'Image guide':free?'Orbit view':'0'+(view+1)+' / 06';
    $('viewName').textContent=guide?frames[view].name:free?'Free orbit':v.name;
    nav.forEach((b,i)=>b.setAttribute('aria-pressed',String(!free&&i===view)));
    let note=v.caption;
    if(!layers.palace&&view===0)note='The roof study is hidden. Compare the upper platforms with the lower garden and the pool on the east side.';
    if(free)note='Explore the same model from any side. Reset returns to the last selected view. The scale bar applies at the orbit centre.';
    if(!layers.remains)note='Bare rock and hill. Look for the upper overhang, the recessed west face and the lower shoulder supporting the Lion Plateau.';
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
      const span=v.span*Math.max(1,(view===4?0.98:view===3?1.27:1.55)/aspect);
      camera.fov=MathUtils.radToDeg(2*Math.atan(span/(2*camera.position.distanceTo(controls.target))));
    }
    camera.updateProjectionMatrix();
    controls.update();resetting=false;
    labels();render();
  }
  function display() {
    for(const [i,obj] of study.children.entries()) {
      const t=obj.userData.layer;
      obj.visible=(t==='remains'?layers.remains:t==='palace'?layers.palace&&layers.remains:true);
      wireMeshes[i].visible=obj.visible&&layers.wire;
      obj.material.polygonOffset=layers.wire;
      obj.material.polygonOffsetFactor=1;
      obj.material.polygonOffsetUnits=1;
    }
    $('palace').disabled=!layers.remains;
    for(const id of Object.keys(layers)) {
      $(id).setAttribute('aria-pressed',String(layers[id]&&(id!=='palace'||layers.remains)));
    }
    labels();
    shadeTerrain(layers.remains);
    plane.visible=foot.visible=!layers.wire;
    renderer.shadowMap.needsUpdate=true;
    render();
  }
  function size() {
    if(!canvas.clientWidth||!canvas.clientHeight)return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2,2600/Math.max(canvas.clientWidth,canvas.clientHeight)));
    renderer.setSize(canvas.clientWidth,canvas.clientHeight,false);
    camera.aspect=canvas.clientWidth/canvas.clientHeight;
    camera.updateProjectionMatrix();
    if(free)render();else preset(view);
  }
  controls.addEventListener('change',()=>{
    if(resetting)return;
    if(!free){free=true;labels()}
    render();
  });
  for (const id of Object.keys(layers)) $(id).onclick=()=>{layers[id]=!layers[id];display()};
  nav.forEach((b,i)=>b.onclick=()=>preset(i));
  $('reset').onclick=()=>{guide=false;preset(view)};
  $('guide').onclick=()=>{guide=!guide;preset(view>1?0:view)};
  $('sun').onclick=()=>{
    reverseLight=!reverseLight;
    $('sun').setAttribute('aria-pressed',String(reverseLight));
    sun.position.set(...(reverseLight?[-212,356,409]:[-300,328,-315]));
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
    if(e.key>='1'&&e.key<='6'&&e.key.length===1)preset(Number(e.key)-1);
    if(e.key.toLowerCase()==='r'){guide=false;preset(view)}
    if(guide||document.activeElement!==canvas||!e.key.startsWith('Arrow'))return;
    e.preventDefault();
    const sph=new Spherical().setFromVector3(axes.copy(camera.position).sub(controls.target));
    sph.theta+=0.1*((e.key==='ArrowRight')-(e.key==='ArrowLeft'));
    sph.phi+=0.06*((e.key==='ArrowDown')-(e.key==='ArrowUp'));
    camera.position.setFromSpherical(sph).add(controls.target);controls.update();
  });
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();active=false;$('unavailable').hidden=false});
  canvas.addEventListener('webglcontextrestored',()=>{active=true;$('unavailable').hidden=true;display()});
  new ResizeObserver(size).observe(frame);
  size();display();
  frame.dataset.ready='true';
}
if (!canvas.getContext('webgl2',{alpha:true,antialias:true})) {
  $('unavailable').hidden=false;
  document.querySelectorAll('button').forEach(button=>button.disabled=true);
} else {
  boot();
}
