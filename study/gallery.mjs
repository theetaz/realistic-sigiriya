import {PerspectiveCamera,Vector3} from 'three';
import {tr} from './language.mjs';

const $=id=>document.getElementById(id);
export const stops=[
  ['tray','The offering tray','One figure holds the tray as her companion reaches across. Their faces turn towards one another.'],
  ['lotus','Lotus buds','A hand gathers closed buds. Behind it, a second figure carries a dish of open flowers.'],
  ['flowers','A stem in bloom','Follow the fine red outlines from the fingers to the flowers and the plume above her hair.'],
  ['blossoms','Gold and green','A figure in the upper recess holds a small cluster of flowers. The green strands at her waist are still visible.'],
  ['attendant','The pendant','A patterned pendant hangs below a double strand of beads. One hand extends beyond this fragment.'],
  ['mirror','The Mirror Wall','Polished lime plaster catches a soft reflection of the opposite rock. Traces of paint also survive on the outer face.'],
  ['verses','Verses on the wall','From the 7th to the 13th century, visitors inscribed verses in Sinhala. This modern photograph also shows recent scratches.'],
  ['budal','A visitor named Budal','Budal came with a crowd to see Sigiriya. So many people had written poems already, he wrote, that he would leave none.']
];

// The six views of the rock and parapet use the actual lit scene. Only the
// seventh entry uses a photograph. The last presents a published reading.
export function galleryView(trail,canvas,motion,draw,leave){
  const view=$('galleryView'),lens=new PerspectiveCamera(55,1,.075,7800);
  const target=new Vector3(),out=new Vector3();
  let active=false,page=0,frame=0,amount=1,close=false,touch,panX=0,panY=0;
  const near=actor=>actor.grounded&&actor.x< -42&&actor.x> -64&&actor.y>78&&actor.y<99&&actor.z<4&&actor.z> -49;
  const prompt=$('inspect').querySelector('span').firstChild;
  const mirror=stops.findIndex(([key])=>key==='mirror');
  function facingWall(actor){
    // Within this straight part of the western path, z decreases on ascent.
    const line=trail.gallery,i=line.findIndex(p=>p[2]<=actor.z);
    const a=line[i-1],b=line[i];
    const x=a[2]-b[2],z=b[0]-a[0];
    return x*Math.cos(actor.yaw)+z*Math.sin(actor.yaw)<-.55*Math.hypot(x,z);
  }
  function show(actor){
    const value=near(actor);
    if($('inspect').hidden===value)$('inspect').hidden=!value;
    if(value){
      const label=tr(facingWall(actor)?'See the reflection':'View the frescoes');
      if(prompt.data!==label)prompt.data=label;
    }
    if(active)return lens;
  }
  function frameShot(){
    const width=canvas.clientWidth,height=canvas.clientHeight,aspect=width/height;
    if(!active||!width||!height)return;
    const [key]=stops[page],shot=trail.motifs.find(item=>item.key===key);
    lens.aspect=aspect;
    if(shot){
      const distance=3.23;
      target.fromArray(shot.at);out.fromArray(shot.normal).normalize();
      const size=Math.max(shot.h*(height<440?1.47:1.185),shot.w/aspect*1.04);
      // A very tall viewport can fit the whole figure by moving back. A
      // wider lens here would distort the top of the recess.
      const reach=Math.max(distance,size*.58)*(1+.065*(1-amount));
      lens.position.copy(target).addScaledVector(out,reach);
      lens.fov=Math.atan(size*(close?.634:1)/(2*Math.max(distance,size*.58)))*360/Math.PI;
      lens.lookAt(target);
      lens.setViewOffset(width,height,panX*width,height*(close?panY:height<440?.062:.051),width,height);
    }else{
      // Look up from the parapet towards the reflected pigments.
      lens.setViewOffset(width,height,panX*width,panY*height,width,height);
      lens.position.set(-55.331,89.343,-22.62);
      lens.fov=(aspect<.85?68:48)*(close?.7:1);
      lens.rotation.set(.526,-Math.PI/2-3.105,0,'YXZ');
    }
    if(key==='verses'){
      // Keep later marks on their own photograph. At phone widths the
      // fine incisions can be hard to see even with a full-width image.
      const pane=$('wallRecord').firstElementChild,photo=pane.firstElementChild;
      if(close){
        const aspect=pane.clientWidth/Math.max(1,pane.clientHeight);
        const cap=value=>Math.max(0,(2.15*Math.min(value,1)-1)/2);
        // Only allow enough travel to reach the actual edge of the
        // photograph. The letterboxing switches axes in portrait.
        const x=cap(4/3/aspect),y=cap(aspect*3/4);
        panX=Math.max(-x,Math.min(x,panX));
        panY=Math.max(-y,Math.min(y,panY));
      }
      photo.style.transform=close?'translate('+(-panX*100)+'%,'+(-panY*100)+'%) scale(2.15)':'';
    }
    lens.updateProjectionMatrix();lens.updateMatrixWorld();
  }
  function labels(){
    const [key,title,copy]=stops[page],photo=key==='verses',poem=key==='budal';
    $('plate').textContent=String(page+1).padStart(2,'0')+' / '+String(stops.length).padStart(2,'0');
    $('galleryBand').textContent=tr(photo||poem?'Later inscriptions':key==='mirror'?'Western path':'Sigiriya frescoes');
    $('plateTitle').textContent=tr(title);
    $('plateCopy').textContent=tr(close?'Drag to explore. Tap to zoom out.':copy);
    $('wallRecord').hidden=!photo;
    $('reading').hidden=!poem;
    $('artZoom').hidden=poem;
    $('artZoom').setAttribute('aria-pressed',String(close));
    $('artZoom').title=tr(close?'Zoom out':'Look closer');
    $('artZoom').setAttribute('aria-label',$('artZoom').title);
    view.toggleAttribute('data-detail',close);
    view.toggleAttribute('data-record',photo||poem);
  }
  function paint(now,start){
    if(!active)return;
    amount=1-(1-Math.min(1,(now-start)/645))**3;
    frameShot();
    frame=amount<1?requestAnimationFrame(t=>paint(t,start)):0;
    draw(0,!!frame);
  }
  function select(index){
    cancelAnimationFrame(frame);frame=0;
    page=(index+stops.length)%stops.length;close=false;panX=panY=0;touch=null;
    labels();
    const t=performance.now();
    paint(t,motion.matches||page>4?t-646:t);
  }
  function zoom(){
    if(page===stops.length-1)return;
    cancelAnimationFrame(frame);frame=0;amount=1;
    close=!close;panX=panY=0;touch=null;
    labels();frameShot();draw(0,false);
  }
  function pan(x,y){
    const limit=stops[page][0]==='verses'?.575:stops[page][0]==='mirror'?.212:.288;
    panX=Math.max(-limit,Math.min(limit,x));
    panY=Math.max(-limit,Math.min(limit,y));
    if(!frame)frame=requestAnimationFrame(()=>{
      frame=0;frameShot();
      if(stops[page][0]!=='verses')draw(0,false);
    });
  }
  function keys(e){
    if(!active)return false;
    if(close&&/^Key[WASD]$/.test(e.code)){
      e.preventDefault();
      pan(panX+.08*((e.code==='KeyD')-(e.code==='KeyA')),panY+.08*((e.code==='KeyS')-(e.code==='KeyW')));
      return true;
    }
    switch(e.code){
      case 'KeyE':if(!e.repeat)leave();break;
      case 'ArrowRight':if(!e.repeat)select(page+1);break;
      case 'ArrowLeft':if(!e.repeat)select(page-1);break;
      case 'KeyC':if(!e.repeat)zoom();break;
      default:return false;
    }
    e.preventDefault();return true;
  }
  $('artPrev').onclick=()=>select(page-1);
  $('artNext').onclick=()=>select(page+1);
  $('artZoom').onclick=zoom;
  view.addEventListener('pointerdown',e=>{
    if(e.target.closest('button,a')||!e.isPrimary||e.button!==0)return;
    touch={id:e.pointerId,x:e.clientX,y:e.clientY,panX,panY};
    view.setPointerCapture(e.pointerId);
  });
  view.addEventListener('pointermove',e=>{
    if(!close||touch?.id!==e.pointerId)return;
    const dx=e.clientX-touch.x,dy=e.clientY-touch.y;
    if(!touch.drag&&Math.hypot(dx,dy)<6)return;
    touch.drag=true;
    const bounds=stops[page][0]==='verses'?$('wallRecord').firstElementChild:view;
    pan(touch.panX-dx/bounds.clientWidth,touch.panY-dy/bounds.clientHeight);
  });
  view.addEventListener('pointerup',e=>{
    if(touch?.id!==e.pointerId)return;
    const x=e.clientX-touch.x,y=e.clientY-touch.y;
    if(!close&&Math.abs(x)>39&&Math.abs(x)>Math.abs(y)*1.3)select(page+(x>0?-1:1));
    else if(!touch.drag&&Math.hypot(x,y)<6)zoom();
    touch=null;
  });
  view.addEventListener('lostpointercapture',()=>touch=null);
  return {near,show,keys,frameShot,labels,
    begin(actor){active=true;select(facingWall(actor)?mirror:0)},
    end(){active=false;cancelAnimationFrame(frame);frame=0;touch=null},
    get active(){return active}
  };
}
