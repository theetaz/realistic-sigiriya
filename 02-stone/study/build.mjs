import {readFileSync,writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js';
import {bakeOcclusion} from './occlusion.mjs';
import {formStudy,applyOcclusion,surfaceTypes,masonry} from './model.mjs';
import {bakePage,stoneSources,closeDetail,makeMasonry} from './bake.mjs';

process.chdir(fileURLToPath(new URL('.',import.meta.url)));
const out=resolve(process.argv[2]||'..');
const bundle=execFileSync('node_modules/.bin/esbuild',['view.mjs','--bundle','--minify','--format=iife','--target=es2022','--legal-comments=none'],{maxBuffer:4e6, encoding:'utf8'});
const license=readFileSync('node_modules/three/LICENSE','utf8');
const site=formStudy();
const sky=bakeOcclusion(site);
const bare=bakeOcclusion({children:site.children.filter(m=>['rock','base'].includes(m.userData.layer))});
applyOcclusion(site,sky);

const sources=await stoneSources();
const images={detail:await closeDetail(),masonry:await makeMasonry(),sky:readFileSync('textures/kloofendal_48d_sky.jpg')};
const byMaterial=new Map();
for(const [i,{key,strength}] of surfaceTypes.entries()) {
  const mesh=site.children[i];
  const maps=await bakePage(key,mesh.geometry,sources);
  byMaterial.set(mesh.material,{...maps,key,strength});
  mesh.material.color.setHex(0xffffff);
  images[key]=maps.albedo;images[key+'Normal']=maps.normal;
}

const stonework={albedo:images.masonry,key:'masonry'};
for(const [i,tint] of masonry.entries()){
  const material=site.children[i+3].material;
  material.color.setHex(tint);
  byMaterial.set(material,stonework);
}

const page=readFileSync('view.html','utf8').replace('/*BUNDLE*/',()=> '/*!\n'+license+'\n*/\n'+bundle.replaceAll('</script','<\\/script'));
const encoded=Object.fromEntries(Object.entries(images).map(([k,b])=>[k,b.toString('base64')]));
const html=page.replace('~occlusion~',Buffer.from(sky).toString('base64'))
  .replace('~terrainShading~',Buffer.from(bare).toString('base64')).replace('~textures~',JSON.stringify(encoded));

// Node supplies Blobs, while GLTFExporter expects the asynchronous FileReader API.
globalThis.FileReader ??= class {
  async readAsArrayBuffer(blob) {
    this.result=await blob.arrayBuffer();
    this.onloadend?.();
  }
};

// Add already-encoded JPEGs through the glTF writer. This keeps both versions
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
      const source=json.images.push({bufferView,mimeType:'image/jpeg',name:maps.key+' '+kind})-1;
      return json.textures.push({sampler:maps===stonework?1:0,source})-1;
    };
    maps.index??=await attach('albedo');
    def.pbrMetallicRoughness.baseColorTexture={index:maps.index};
    if(maps.normal)def.normalTexture={index:await attach('normal'),scale:maps.strength};
  }
}));
const binary=await exporter.parseAsync(site,{binary:true});
writeFileSync(resolve(out,'Sigiriya.html'),html);
writeFileSync(resolve(out,'Sigiriya.glb'),new Uint8Array(binary));
console.log('Study exported to '+out);
