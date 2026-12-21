import {distanceIndices} from './distance-bake.mjs';
import {lampDepth,roomOcclusion} from './lamp-bake.mjs';
import {paintedMap} from './paint.mjs';
import {interiors} from './interiors.mjs';
import {gardenFloor,groundPlants} from './ground-plants.mjs';
import {groundIndex} from './ground.mjs';
import {planImage} from './cartography.mjs';
import {readFileSync,writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js';
import {Mesh,MeshStandardMaterial,Uint8BufferAttribute} from 'three';
import * as MikkTSpace from 'three/addons/libs/mikktspace.module.js';
import {computeMikkTSpaceTangents,mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js';
import {Masonry} from './architecture.mjs';
import {garden} from './garden.mjs';
import {lilies} from './lotus.mjs';
import {gardenTrees} from './garden-light.mjs';
import {plantings} from './planting.mjs';
import {leafyMaterial,woodland} from './trees.mjs';
import {makeCanopy} from './canopy-map.mjs';
import {guardian} from './guardian.mjs';
import {paintedPlaster} from './fresco-map.mjs';
import {bakeOcclusion,bakeCourt,bakeGuardian,bakeSite} from './occlusion.mjs';
import {formStudy,applyOcclusion,surfaceTypes,masonry} from './model.mjs';
import {bakePage,stoneSources,closeDetail,makeMasonry,buildingMaps,closeNatureMaps,workshopMaps} from './bake.mjs';

process.chdir(fileURLToPath(new URL('.',import.meta.url)));
const out=resolve(process.argv[2]||'..');
const bundle=execFileSync('node_modules/.bin/esbuild',['view.mjs','--bundle','--minify','--format=iife','--target=es2022','--legal-comments=none'],{maxBuffer:4e6, encoding:'utf8'});
const license=readFileSync('node_modules/three/LICENSE','utf8');
const site=formStudy();
const sky=bakeSite(site);
const bare=bakeOcclusion({children:site.children.filter(m=>['rock','base'].includes(m.userData.layer))});
applyOcclusion(site,sky);

const sources=await stoneSources();
const images={...await buildingMaps(),...await workshopMaps(),...await closeNatureMaps(),leaves:await makeCanopy(),pigment:await paintedMap(),
  detail:await closeDetail(),...await makeMasonry(),sky:readFileSync('textures/kloofendal_48d_sky.jpg')};
const byMaterial=new Map();
for(const [i,{key,strength}] of surfaceTypes.entries()) {
  const mesh=site.children[i];
  const maps=await bakePage(key,mesh.geometry,sources);
  byMaterial.set(mesh.material,{...maps,key,strength});
  mesh.material.color.setHex(0xffffff);
  images[key]=maps.albedo;images[key+'Normal']=maps.normal;
}

images.fresco=await paintedPlaster();
site.children[14].material.color.setHex(0xffffff);
byMaterial.set(site.children[14].material,{key:'fresco',albedo:images.fresco});

const sheets={};
for(const key of ['masonry','carved','plaster','tile','road','slab','timber','weave','pigment','grass']){
  sheets[key]={key,repeat:true,albedo:images[key],normal:images[key+'Normal'],
    strength:key==='tile'?.69:key==='carved'?.64:.84};
}
sheets.leaves={key:'leaves',mime:'image/png',albedo:images.leaves};
for(const [i,tint] of masonry.entries()){
  const material=site.children[i+3].material;
  material.color.setHex(tint);
  byMaterial.set(material,sheets.masonry);
}
for(const [i,key] of [[8,'plaster'],[9,'tile'],[11,'carved'],[12,'slab'],[13,'plaster']]){
  site.children[i].material.color.setHex(i===11?0xffefe0:0xffffff);
  byMaterial.set(site.children[i].material,sheets[key]);
}

// The editor model includes the near landscape. Keep the distant valley
// and sky out of its bounds so that framing the whole model remains useful.
const gardenModel=garden();
const courtyard=bakeCourt(gardenModel);
applyOcclusion(gardenModel,courtyard);
const pads=lilies();pads.geometry.deleteAttribute('lily');
gardenModel.add(pads);
for(const part of gardenModel.children){
  const sheet=sheets[part.userData.surface];
  if(sheet)byMaterial.set(part.material,sheet);
}
const bank=new Masonry();
const bounds={x:-437,z:0,w:510,d:298};
bank.box(bounds.x,bounds.z,bounds.w,bounds.d,-6.8,-0.035,[.82,.81,.89]);
const soil=new Mesh(bank.finish('lawn'),new MeshStandardMaterial({
  color:0x9ca66a,roughness:.98,vertexColors:true
}));
soil.name=soil.material.name='Garden ground';
byMaterial.set(soil.material,sheets.grass);
gardenModel.add(soil);
const plants=plantings(site).concat(gardenTrees(gardenModel.children.find(part=>part.userData.layer==='base')));
const chart=await planImage(site,gardenModel,plants);
const canopy=leafyMaterial(null);
byMaterial.set(canopy,sheets.leaves);
const forest=woodland(plants,canopy);
const patchWorld=groundIndex(site,gardenModel,{extent:695,groundAt:()=>-.035});
const undergrowth=groundPlants(gardenFloor(patchWorld,plants,bounds),null,true);
// The live shader reads vein coordinates. In the static model the leaves
// use their vertex tints alone, so omit the unused texture coordinates.
for(const patch of undergrowth.children)patch.geometry.deleteAttribute('uv');
const rooms=interiors(site,gardenModel);
images.flameDepth=await lampDepth(rooms);
const interiorsAO=roomOcclusion(rooms);
rooms.group.traverse(o=>{
  const sheet=sheets[o.userData.surface];
  if(sheet)byMaterial.set(o.material,sheet);
});
const head=guardian(),faceLight=bakeGuardian(head,site);
const distant=await distanceIndices(site,head);
applyOcclusion({children:[head]},faceLight);
byMaterial.set(head.material,sheets.plaster);
site.add(gardenModel,forest,undergrowth,rooms.group,head);
site.traverse(mesh=>{
  if(!mesh.geometry)return;
  const g=mesh.geometry;
  if(byMaterial.get(mesh.material)?.normal&&!g.hasAttribute('tangent')){
    computeMikkTSpaceTangents(g,MikkTSpace);
    const t=g.attributes.tangent;
    for(let i=0;i<t.count;++i){
      const length=Math.hypot(t.getX(i),t.getY(i),t.getZ(i));
      if(!(Math.abs(1-length)<1e-4&&Math.abs(t.getW(i))===1)){
        throw Error('Invalid tangent on '+mesh.name+' at vertex '+i);
      }
    }
  }
  // Store bounded vertex colours as normalized unsigned bytes. Alpha makes
  // a four-byte stride. Merge repeated corners only where all attributes
  // match, so sharp edges, UV seams and independent face colours survive.
  const colour=g.attributes.color;
  const rgba=new Uint8ClampedArray(colour.count*4);
  for(let i=0;i<colour.count;++i){
    for(let k=0;k<3;++k)rgba[i*4+k]=255*colour.array[i*3+k];
    rgba[i*4+3]=255;
  }
  g.setAttribute('color',new Uint8BufferAttribute(rgba,4,true));
  if(!g.index)mesh.geometry=mergeVertices(g,1e-6);
  if(mesh.instanceColor){
    const tints=mesh.instanceColor.array;
    for(let i=0;i<tints.length;i++)tints[i]=Math.min(1,Math.max(0,tints[i]));
  }
});

const page=readFileSync('view.html','utf8').replace('/*BUNDLE*/',()=> '/*!\n'+license+'\n*/\n'+bundle.replaceAll('</script','<\\/script'));
const encoded=Object.fromEntries(Object.entries(images).map(([k,b])=>[k,b.toString('base64')]));
const html=page.replace('~sinhala~',readFileSync('fonts/NotoSansSinhala.woff2').toString('base64'))
  .replace('~license~',()=>readFileSync('fonts/OFL.txt','utf8'))
  .replace('~graffiti~',readFileSync('textures/gallery/wall.jpg').toString('base64'))
  .replace('~plan~',chart.toString('base64')).replace('~occlusion~',Buffer.from(sky).toString('base64'))
  .replace('~guardianAO~',faceLight.toString('base64')).replace('~distant~',distant)
  .replace('~roomAO~',interiorsAO.toString('base64'))
  .replace('~courtShading~',Buffer.from(courtyard).toString('base64'))
  .replace('~terrainShading~',Buffer.from(bare).toString('base64')).replace('~textures~',JSON.stringify(encoded));

// Node supplies Blobs, while GLTFExporter expects the asynchronous FileReader API.
globalThis.FileReader ??= class {
  async readAsArrayBuffer(blob) {
    this.result=await blob.arrayBuffer();
    this.onloadend?.();
  }
};

// Add the already-encoded JPEG and PNG files through the glTF writer. This keeps both versions
// byte-identical without a DOM, a canvas or a second round of JPEG compression.
const exporter=new GLTFExporter();
exporter.register(writer=>({
  async writeMaterialAsync(material,def) {
    const maps=byMaterial.get(material);
    if(!maps)return;
    const json=writer.json;
    json.images??=[];json.textures??=[];
    json.samplers??=[{magFilter:9729,minFilter:9987,wrapS:33071,wrapT:33071},{magFilter:9729,minFilter:9987,wrapS:10497,wrapT:10497}];
    const attach=async kind=>{
      const bufferView=await writer.processBufferViewImage(new Blob([maps[kind]]));
      const source=json.images.push({bufferView,mimeType:maps.mime??'image/jpeg',name:maps.key+' '+kind})-1;
      return json.textures.push({sampler:maps.repeat?1:0,source})-1;
    };
    maps.index??=await attach('albedo');
    def.pbrMetallicRoughness.baseColorTexture={index:maps.index};
    if(maps.normal){
      maps.normalIndex??=await attach('normal');
      def.normalTexture={index:maps.normalIndex,scale:maps.strength};
    }
  }
}));
const binary=await exporter.parseAsync(site,{binary:true});
writeFileSync(resolve(out,'Sigiriya.html'),html);
writeFileSync(resolve(out,'Sigiriya.glb'),new Uint8Array(binary));
console.log('Study exported to '+out);
