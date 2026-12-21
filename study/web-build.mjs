import {gzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {mkdirSync,readFileSync,rmSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import sharp from 'sharp';
import {compactWidth} from './map-sizes.mjs';
import {sinhala} from './sinhala.mjs';

export const assetLimit=25*1024*1024;

// Pack occlusion bytes and distant index buffers together. The viewer can
// address each range in the response without making a second copy.
function pack(lighting,distant,asset){
  const blocks=[];
  let offset=0;
  function append(data){
    const padding=(4-offset%4)%4;
    blocks.push(Buffer.alloc(padding),data);
    const start=offset+padding;
    offset=start+data.length;
    return [start,data.length];
  }
  const light=Object.fromEntries(Object.entries(lighting).map(([name,data])=>[name,append(data)]));
  const levels=distant.map(({data,...level})=>({...level,data:append(Buffer.from(data,'base64'))}));
  const url=asset('terrain','bin',gzipSync(Buffer.concat(blocks),{level:9}));
  return {url,light,levels};
}

export async function publishWeb({template,script,images,lighting,distant,plan,wall,font,cover}){
  const dir='../dist';
  rmSync(dir,{recursive:true,force:true});
  mkdirSync(join(dir,'assets'),{recursive:true});
  function write(name,data){
    if(Buffer.byteLength(data)>assetLimit)throw Error('Asset exceeds 25 MiB: '+name);
    writeFileSync(join(dir,name),data);
  }
  function asset(name,ext,data){
    const hash=createHash('sha256').update(data).digest('hex').slice(0,20);
    const path='assets/'+name+'.'+hash+'.'+ext;
    write(path,data);
    return './'+path;
  }
  const maps={};
  for(const [name,data] of Object.entries(images)){
    const info=await sharp(data).metadata();
    const full=asset(name,info.format==='png'?'png':'jpg',data);
    const width=compactWidth(name);
    // Keep the depth atlas and leaf cutouts lossless. The desktop
    // renderer can refine the other maps once the walk has started.
    if(info.width>width){
      const small=await sharp(data).resize({width}).webp({quality:90,smartSubsample:true}).toBuffer();
      if(small.length<data.length){
        maps[name]={url:asset(name+'-small','webp',small),size:small.length,full,width:info.width};
        continue;
      }
    }
    maps[name]={url:full,size:data.length};
  }
  const baked=pack(lighting,distant,asset);
  const code=asset('walk','js',script);
  const hero=asset('dusk','webp',cover);
  const emblem=template.match(/<g id="summitEmblem"[^]*?<\/g>/)[0];
  const icon=asset('lion-rock','svg','<svg xmlns="http://www.w3.org/2000/svg" viewBox="-4 -7 64 64" color="#ffdb93"><rect x="-4" y="-7" width="64" height="64" rx="14" fill="#152720"/>'+emblem+'</svg>');
  // This fallback still works if the language switch and loader never arrive.
  const failure='The landscape could not load. Check your connection and try again.';
  const runtime=`<script defer src="${code}" onerror="
    const pane=document.getElementById('loading');
    pane.querySelector('.language').remove();
    document.getElementById('percent').remove();
    document.getElementById('progressRow').remove();
    document.getElementById('progressLabel').innerText='${failure}\\n${sinhala[failure]}';
    const retry=document.getElementById('retryLoad');
    retry.textContent+=' · ${sinhala['Try again']}';
    retry.hidden=false;
  "></script>`;
  // WebKit can download a preload with as="fetch" again on the real fetch.
  // Start the large images in parallel with the script instead.
  const early=['leaves','detail','rock'].map(key=>'<link rel="preload" as="image" fetchpriority="low" href="'+maps[key].url+'">');
  const html=template
    .replace('~preloads~','<link rel="icon" type="image/svg+xml" href="'+icon+'">\n'+
      '<link rel="preload" as="image" href="'+hero+'">\n'+
      '<link rel="preload" as="script" fetchpriority="high" href="'+code+'">\n'+
      early.join('\n'))
    .replace('~cover~',hero)
    .replace('~font~',asset('sinhala','woff2',font))
    .replace('~plan~',asset('map','jpg',plan))
    .replace('~graffiti~',asset('inscription','jpg',wall))
    .replace('~baked~',JSON.stringify(baked))
    .replace('~textures~',JSON.stringify(maps))
    .replace('~runtime~',runtime);
  write('index.html',html);
  write('_headers',readFileSync('web-headers.txt','utf8'));
  const total=Object.values(maps).reduce((n,x)=>n+x.size,0);
  console.log('Web build in dist · '+Object.keys(maps).length+' maps · '+total+' initial texture bytes');
}
