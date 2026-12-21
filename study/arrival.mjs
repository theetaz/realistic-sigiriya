import {gunzipSync} from 'three/addons/libs/fflate.module.js';
import {tr} from './language.mjs';

const $=id=>document.getElementById(id);
export function arrival(){
  const loader=$('loading'),bar=$('progress'),label=$('progressLabel');
  let status='Preparing the landscape',failed=false;
  function paint(){
    label.textContent=tr(status);
    bar.setAttribute('aria-label',tr(status));
  }
  function report(amount,message){
    if(failed)return;
    const value=Math.round(amount);
    bar.value=value;
    $('percent').textContent=value+'%';
    if(message)status=message;
    paint();
  }
  report(2);
  return {
    paint,report,
    // Let the browser paint the last milestone before another geometry pass.
    async stage(value,text){
      report(value,text);
      await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
    },
    complete(){
      report(100,'Ready to explore');
      loader.remove();
    },
    failed(){
      failed=true;
      $('percent').hidden=true;
      status='The landscape could not load. Check your connection and try again.';
      paint();
      $('progressRow').hidden=true;
      $('retryLoad').hidden=false;
    }
  };
}

export async function landscape(){
  const node=$('baked'),{light,levels,url}=JSON.parse(node.textContent);
  node.remove();
  let buffer;
  if(url){
    const response=await fetch(url);
    if(!response.ok)throw Error('Missing landscape ('+response.status+')');
    buffer=gunzipSync(new Uint8Array(await response.arrayBuffer()));
  }
  function read(range){
    if(!buffer)return Uint8Array.from(atob(range),v=>v.charCodeAt(0));
    const [offset,length]=range;
    if(offset+length>buffer.byteLength)throw Error('Truncated landscape');
    return buffer.subarray(offset,offset+length);
  }
  for(const name of Object.keys(light))light[name]=read(light[name]);
  for(const level of levels)level.data=read(level.data);
  return {light,levels};
}
