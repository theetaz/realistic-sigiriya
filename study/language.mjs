import {sinhala} from './sinhala.mjs';

const key='sigiriya.language';
let selected='en';
try{if(globalThis.localStorage?.getItem(key)==='si')selected='si'}catch{}

export function tr(english,...values){
  const words=selected==='si'?(sinhala[english]??english):english;
  if(!values.length)return words;
  return words.replace(/\{(\d+)\}/g,(_,n)=>values[n]);
}

// Store the original nodes once, before the game starts changing captions.
// The drawing canvas and controls keep their identity and keyboard focus.
// Mixed phrases retain their inline SVG, keycaps and the inscription itself.
export function languages(){
  const nodes=[],root=document.documentElement;
  // The web opening can already be in Sinhala, even with storage blocked.
  const initial=document.getElementById('loading')?.dataset.language;
  if(initial)selected=initial;
  const switches=document.querySelectorAll('button.language');
  const originals=new WeakMap();
  const scan=document.createTreeWalker(document.querySelector('main'),NodeFilter.SHOW_TEXT);
  const title=document.title;
  let refresh=()=>{};
  for(let n=scan.nextNode();n;n=scan.nextNode()){
    if(n.parentElement.closest('kbd,script,noscript,main [lang]'))continue;
    const value=n.parentElement.dataset.english??n.data;
    const text=value.trim(),source=text.replace(/\s+/g,' ');
    if(!Object.hasOwn(sinhala,source))continue;
    originals.set(n.parentElement,source);
    nodes.push(()=>{n.data=selected==='si'?value.replace(text,tr(source)):value});
  }
  for(const node of document.querySelectorAll('main [title],main [alt],main [aria-label]')){
    for(const attr of ['title','alt','aria-label']){
      const english=node.getAttribute(attr);
      if(!english)continue;
      if(attr==='aria-label'&&node.tagName==='CANVAS')originals.set(node,english);
      nodes.push(()=>node.setAttribute(attr,tr(english)));
    }
  }
  function apply(){
    root.lang=selected;
    document.title=tr(title);
    for(const render of nodes)render();
    const si=selected==='si';
    for(const button of switches){
      button.lang=si?'en':'si';
      button.textContent=si?'English':'සිංහල';
      button.title=si?'Switch to English':'සිංහලට මාරු වන්න';
      button.setAttribute('aria-label',button.title);
    }
    refresh();
  }
  for(const button of switches)button.onclick=()=>{
    selected=selected==='si'?'en':'si';
    // Opaque file origins, private modes and sandboxed embeds may deny
    // storage. The current view must keep working in those environments.
    try{localStorage.setItem(key,selected)}catch{}
    apply();
  };
  apply();
  return {original:node=>originals.get(node),onChange:fn=>{refresh=fn}};
}
