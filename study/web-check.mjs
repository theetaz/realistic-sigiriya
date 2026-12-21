import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {gunzipSync} from 'node:zlib';
import {setInterval} from 'node:timers/promises';
import sharp from 'sharp';
import {assetLimit} from './web-build.mjs';
import {compactWidth} from './map-sizes.mjs';

const root=fileURLToPath(new URL('../dist/',import.meta.url));
const file=name=>readFileSync(join(root,name));
const html=file('index.html').toString();
assert.deepEqual(readdirSync(root).sort(),['_headers','assets','index.html']);
assert(!html.match(/~[A-Za-z]+~|data:[^;]+;base64,/),'Unfinished template or large inline data');
assert(Buffer.byteLength(html)<100*1024,'Initial document exceeds 100 KiB');
const paths=new Set([...html.matchAll(/\.\/assets\/[\w.-]+/g)].map(m=>m[0]));
const assets=readdirSync(join(root,'assets')).map(x=>'./assets/'+x);
assert.deepEqual(new Set(assets),paths,'Every asset must be published and referenced');
let largest=0;
for(const name of assets){
  const [,digest,ext]=name.match(/\/[-\w]+\.([a-f0-9]{20})\.(\w+)$/)??[];
  assert(['webp','jpg','png','woff2','svg','js','bin'].includes(ext),name);
  const bytes=file(name);
  assert.equal(digest,createHash('sha256').update(bytes).digest('hex').slice(0,20),name);
  assert(bytes.length>0&&bytes.length<=assetLimit,name);
  largest=Math.max(largest,bytes.length);
}
const data=id=>JSON.parse(html.split('id="'+id+'">')[1].split('</script>')[0]);
const baked=data('baked'),raw=gunzipSync(file(baked.url));
assert.deepEqual(Object.keys(baked.light),['site','terrain','court','rooms','lion']);
assert.deepEqual(baked.levels.map(l=>l.id),[0,14,-1]);
let end=0;
for(const [offset,length] of [...Object.values(baked.light),...baked.levels.map(l=>l.data)]){
  assert(offset>=end&&offset%4===0&&length>0);
  end=offset+length;
}
assert.equal(raw.length,end);
const maps=data('maps');
assert.equal(Object.keys(maps).length,33);
let initial=0,detail=0;
for(const [name,{url,size,width,full}] of Object.entries(maps)){
  const bytes=file(url);
  assert.equal(bytes.length,size,name);
  initial+=size;
  const image=await sharp(bytes).metadata();
  if(full){
    const high=await sharp(file(full)).metadata();
    assert.equal(high.width,width);
    assert.equal(image.width,compactWidth(name));
    assert(Math.abs(image.height-image.width*high.height/high.width)<=1);
    assert(width>image.width&&size<file(full).length);
    detail++;
  }
  if(name==='leaves'||name==='flameDepth')assert.equal(image.format,'png');
}
assert(initial<8*1024*1024,'Mobile texture budget exceeded');
assert(detail>=20);
assert.match(file('_headers').toString(),/\/assets\/\*\s+Cache-Control: public, max-age=31536000, immutable/);
assert(!html.includes('as="fetch"'),'Avoid a duplicate terrain download in WebKit');
assert.equal((html.match(/<script defer src="\.\/assets\/walk\./g)??[]).length,1);
console.log(assets.length,'fingerprinted assets, largest',largest,'bytes,',initial,'initial texture bytes,',detail,'optional detail maps');

// Run on the same host that baked the assets. The compressed bytes can
// differ between build platforms even when the underlying maps agree.
if(process.argv[2]){
  const origin=new URL(process.argv[2]);
  const previous=process.argv[3]&&readFileSync(process.argv[3]);
  function get(path){
    return fetch(new URL(path,origin),{
      redirect:'error',signal:AbortSignal.timeout(30000),
      headers:{'User-Agent':'Sigiriya-host-verification/1.0','Cache-Control':'no-cache'}
    });
  }
  async function check(path){
    const response=await get(path);
    assert.equal(response.status,200,path);
    const bytes=Buffer.from(await response.arrayBuffer());
    const expected=file(path==='/'?'index.html':path);
    if(!bytes.equals(expected)){
      // Only a byte-for-byte match to the outgoing page is a rollout in
      // progress. An unknown page or a broken asset fails immediately.
      if(path==='/'&&previous&&bytes.equals(previous))return false;
      assert.fail('Published bytes differ at '+path);
    }
    const cache=response.headers.get('cache-control')??'';
    if(path==='/')assert.match(cache,/\bno-cache\b/);
    else {
      assert.match(cache,/\bimmutable\b/,path);
      assert.match(cache,/\bmax-age=31536000\b/,path);
    }
    assert.equal(response.headers.get('x-content-type-options'),'nosniff',path);
    return true;
  }
  if(!await check('/')){
    console.log('The previous homepage is still live. Checking for the new release.');
    const deadline=Date.now()+60000;
    for await(const tick of setInterval(1000)){
      assert(Date.now()<deadline,'Previous homepage still served after one minute');
      if(await check('/'))break;
    }
  }
  for(let i=0;i<assets.length;i+=5)await Promise.all(assets.slice(i,i+5).map(check));
  for(const path of ['_headers','study/package.json','Sigiriya.glb','Walkthrough.mp4','missing.bin']){
    const response=await get(path);
    await response.body?.cancel();
    assert.equal(response.status,404,path);
  }
  console.log(assets.length+1,'files verified at',origin.origin,'with expected headers and missing-file handling.');
}
