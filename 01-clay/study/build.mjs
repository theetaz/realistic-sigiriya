import {readFileSync,writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js';
import {bakeOcclusion} from './occlusion.mjs';
import {formStudy,applyOcclusion} from './model.mjs';

process.chdir(fileURLToPath(new URL('.',import.meta.url)));
const out=resolve(process.argv[2]||'..');
const bundle=execFileSync('node_modules/.bin/esbuild',['view.mjs','--bundle','--minify','--format=iife','--target=es2022','--legal-comments=none'],{maxBuffer:4e6, encoding:'utf8'});
const license=readFileSync('node_modules/three/LICENSE','utf8');
const site=formStudy();
const sky=bakeOcclusion(site);
const bare=bakeOcclusion({children:site.children.filter(m=>['rock','base'].includes(m.userData.layer))});
applyOcclusion(site,sky);
const page=readFileSync('view.html','utf8').replace('/*BUNDLE*/',()=> '/*!\n'+license+'\n*/\n'+bundle.replaceAll('</script','<\\/script'));
writeFileSync(resolve(out,'Sigiriya.html'),page.replace('~occlusion~',Buffer.from(sky).toString('base64')).replace('~terrainShading~',Buffer.from(bare).toString('base64')));

// A file-backed DOM is unnecessary for the all-mesh model. GLTFExporter only
// needs the asynchronous Blob-to-ArrayBuffer part of the browser FileReader API.
globalThis.FileReader ??= class {
  async readAsArrayBuffer(blob) {
    this.result=await blob.arrayBuffer();
    this.onloadend?.();
  }
};
const binary=await new GLTFExporter().parseAsync(site,{binary:true});
writeFileSync(resolve(out,'Sigiriya.glb'),new Uint8Array(binary));
console.log('Study exported to '+out);
