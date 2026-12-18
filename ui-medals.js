'use strict';
// Brass medallions for the interface: a 4×4 sheet (assets/ui-icons-v1.png) in the style of the
// after-flight report. They take the place of the line icons in the side panels, the mission
// card and the tool buttons; the line icons stay wherever a medallion would be too small to read.
// Loaded after desktop.js (D_ICON) and mobile-home.js (ICON); both tables are filled in place.
const UI_MEDALS=['bomb','loop','rocket','sack','engine','clock','cup','lock','map','gear','snd','mute','brief','hangar','prop','star'];
const uiMedalUrl=(typeof IMAGE_ASSETS!=='undefined'&&IMAGE_ASSETS['assets/ui-icons-v1.png'])||'assets/ui-icons-v1.png';
function uiMedal(key){
  const i=UI_MEDALS.indexOf(key),x=(i%4)*100/3,y=Math.floor(i/4)*100/3;
  return `<i class="uim" style="background-position:${x.toFixed(3)}% ${y.toFixed(3)}%"></i>`;
}
(()=>{
  if(typeof document==='undefined'||!document.createElement)return;
  const css=document.createElement('style');
  css.textContent=`.uim{display:block;width:100%;height:100%;background:url(${uiMedalUrl}) 0 0/400% 400% no-repeat;filter:drop-shadow(0 1px 2px #0009)}
#dnav .tools button .uim{width:100%;height:100%;margin:0;background:url(${uiMedalUrl}) 0 0/400% 400% no-repeat}
#rpanel .card .h span{width:42px;height:42px}#rpanel .rows span{width:32px;height:32px}
#dhome .chips span,#dhome .foot .best span{width:30px;height:30px}#dnav .tools button{padding:5px}`;
  (document.head||document.documentElement)?.appendChild?.(css);
})();
if(typeof D_ICON!=='undefined'){
  for(const k of ['rocket','clock','cup','lock','map','gear','snd','mute'])D_ICON[k]=uiMedal(k);
  // the drop sack over Czerniaków, the engine switch of the Po-2
  Object.defineProperty(D_ICON,'bomb',{configurable:true,enumerable:true,get:()=>uiMedal(typeof onCzer==='function'&&onCzer()?'sack':'bomb')});
  Object.defineProperty(D_ICON,'loop',{configurable:true,enumerable:true,get:()=>uiMedal(typeof onCzer==='function'&&onCzer()?'engine':'loop')});
}
if(typeof ICON!=='undefined')for(const k of ['clock','cup','lock','map','gear'])ICON[k]=uiMedal(k);
