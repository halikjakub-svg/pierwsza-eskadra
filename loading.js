'use strict';
// Loaded first. Counts the pictures the page asks for while it starts and shows a real loading
// bar over the game until they are in (pictures done / pictures asked for), with the number of
// files and kilobytes. Stage terrains are not in this count: they load when their stage starts
// (see lazyScene below and the stage gate in mobile.js), with their own bar in kilobytes.
const LOAD={asked:0,done:0,bytes:0,shown:false,finished:false,start:typeof performance!=='undefined'?performance.now():0};
(function(){
  if(typeof HTMLImageElement==='undefined'||typeof document==='undefined')return;
  const d=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,'src');if(!d||!d.set)return;
  Object.defineProperty(HTMLImageElement.prototype,'src',{configurable:true,enumerable:d.enumerable,get(){return d.get.call(this)},
    set(v){if(!LOAD.finished&&!this.__counted&&typeof v==='string'&&!v.startsWith('blob:')&&!v.startsWith('data:')){this.__counted=true;LOAD.asked++;
      const done=()=>{LOAD.done++;try{const e=performance.getEntriesByName(this.src)[0];if(e)LOAD.bytes+=e.encodedBodySize||e.transferSize||0}catch{}loadingPaint()};
      this.addEventListener('load',done,{once:true});this.addEventListener('error',done,{once:true})}
      d.set.call(this,typeof imageAsset==='function'?imageAsset(v):v)}});
  // the overlay
  const css=document.createElement('style');css.textContent=
    '#loading{position:fixed;inset:0;z-index:50;display:flex;text-align:center;padding:0 18px;box-sizing:border-box;flex-direction:column;align-items:center;justify-content:center;gap:14px;background:radial-gradient(ellipse at 50% 35%,#24382b 0,#0c1713 70%);color:#e8dfc7;font-family:Georgia,serif;transition:opacity .5s}'+
    '#loading.gone{opacity:0;pointer-events:none}#loading img{width:min(34vw,150px);height:auto;border-radius:22%;box-shadow:0 10px 40px #0009}'+
    '#loading h2{margin:6px 0 0;font-size:min(7vw,40px);letter-spacing:2px;line-height:1.15;color:#e1bd6d}#loading small{color:#b6c4a6;letter-spacing:2px;font-size:12px}'+
    '#loading .bar{width:min(72vw,340px);height:10px;border:1px solid #b69a5a;border-radius:6px;overflow:hidden;background:#13211a}#loading .bar i{display:block;height:100%;width:0;background:linear-gradient(90deg,#b69a5a,#ffe09a);transition:width .2s}'+
    '#loading .n{font:12px monospace;color:#b6c4a6}#loading button{width:auto;margin-top:6px;visibility:hidden;background:none;border:1px solid #b69a5a;color:#e7cc8b;padding:9px 16px;font:13px Georgia}';
  document.head.appendChild(css);
  const box=document.createElement('div');box.id='loading';
  box.innerHTML='<img src="assets/icons/icon-192.png" alt=""><h2>PIERWSZA ESKADRA</h2><small>KAMPANIE LOTNICZE · 1915–1945</small><div class="bar"><i></i></div><div class="n">ładowanie…</div><button type="button">GRAJ BEZ CZEKANIA</button>';
  const mount=()=>{document.body.appendChild(box);LOAD.shown=true;loadingPaint()};
  if(document.body)mount();else document.addEventListener('DOMContentLoaded',mount,{once:true});
  box.querySelector('button').onclick=()=>loadingDone();
  // A slow line: after a while the player may go in and let the rest arrive while flying.
  setTimeout(()=>{if(!LOAD.finished)box.querySelector('button').style.visibility='visible'},9000);
  addEventListener('load',()=>setTimeout(loadingPaint,50));
})();
function loadingPaint(){
  if(typeof document==='undefined')return;const box=document.getElementById('loading');if(!box||LOAD.finished)return;
  const k=LOAD.asked?LOAD.done/LOAD.asked:0;box.querySelector('.bar i').style.width=(100*k).toFixed(1)+'%';
  box.querySelector('.n').textContent=Math.round(100*k)+'%  ·  '+LOAD.done+' / '+LOAD.asked+' plików  ·  '+Math.round(LOAD.bytes/1024)+' KB';
  if(LOAD.asked&&LOAD.done>=LOAD.asked&&document.readyState==='complete')loadingDone();
}
function loadingDone(){
  if(LOAD.finished)return;LOAD.finished=true;if(typeof document==='undefined')return;
  const box=document.getElementById('loading');if(!box)return;box.querySelector('.bar i').style.width='100%';
  setTimeout(()=>{box.classList.add('gone');setTimeout(()=>box.remove(),600)},150);
}

// ---------- terrains that load when their stage starts, with progress in bytes
// fetch streams the file (so the bar is real), then the picture is made from it; without fetch
// (file:// or the test sandbox) the image is simply given its address.
function lazyScene(s,src){
  s.src=src;s.got=0;s.total=0;s.failed=false;
  s.load=()=>{
    if(s.started)return s;s.started=true;
    const direct=()=>{s.image.src=src};
    if(typeof fetch!=='function'||typeof location==='undefined'||!/^https?:$/.test(location.protocol)||typeof URL==='undefined'||!URL.createObjectURL){direct();return s}
    fetch(src).then(async r=>{
      if(!r.ok||!r.body)throw Error('http '+r.status);
      s.total=+r.headers.get('content-length')||0;const reader=r.body.getReader(),parts=[];
      for(;;){const {done,value}=await reader.read();if(done)break;parts.push(value);s.got+=value.length}
      s.image.src=URL.createObjectURL(new Blob(parts,{type:r.headers.get('content-type')||'image/jpeg'}));
    }).catch(direct);
    return s};
  return s;
}
const sceneProgress=s=>!s?1:s.ready?1:s.total?Math.min(.98,s.got/s.total):0;

// Warm only the next visible screen, once startup downloads have finished.
const warmImages=new Map();
function warmImage(src,priority='low'){
  if(typeof Image==='undefined'||warmImages.has(src))return;
  const image=new Image();warmImages.set(src,image);image.fetchPriority=priority;image.decoding='async';image.src=src;
}
const queuedWarmImages=new Set();
function warmImageLater(src){
  if(typeof document==='undefined'||queuedWarmImages.has(src))return;queuedWarmImages.add(src);
  const run=()=>{if(!LOAD.finished){setTimeout(run,250);return}if(typeof requestIdleCallback==='function')requestIdleCallback(()=>warmImage(src),{timeout:3000});else setTimeout(()=>warmImage(src),500)};
  if(document.readyState==='complete')run();else addEventListener('load',run,{once:true});
}
