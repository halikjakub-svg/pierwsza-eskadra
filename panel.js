'use strict';
// Side panel: icons for the legend and two icon toggles for sound and music. Loaded last.
// Pickup icons are drawn by the game's own drawItem, so the panel shows exactly what falls
// from the sky; the field signs (flak ring, balloon, dump flag, rules) are small drawings here.
// The page holds <i data-icon> placeholders: a <canvas> in the panel would come before the game's
// own canvas, which the game finds with querySelector('canvas'). They become canvases here.
document.querySelectorAll('i[data-icon]').forEach(i=>{const c=document.createElement('canvas');c.dataset.icon=i.dataset.icon;c.className='icon';i.replaceWith(c)});
const PANEL_ITEMS={repair:{type:'repair'},ammo:{type:'ammo'},weapon:{type:'weapon',life:12},double:{type:'double'},shield:{type:'shield'},rocket:{type:'rocket'},wing:{type:'wing'}};
let panelIconsDone=false;
function panelCanvas(c){const k=2,size=34;c.width=size*k;c.height=size*k;const g=c.getContext('2d');g.setTransform(k,0,0,k,0,0);return g}
// Pickups: drawn on the game canvas in a cleared corner, copied out, and the frame drawn again.
function panelItemIcons(){
  const list=[...document.querySelectorAll('canvas[data-icon]')].filter(c=>PANEL_ITEMS[c.dataset.icon]);
  ctx.save();ctx.setTransform(SS,0,0,SS,0,0);
  for(const c of list){
    const g=panelCanvas(c);ctx.clearRect(0,0,60,60);
    try{drawItem({x:30,y:30,life:9,vy:0,...PANEL_ITEMS[c.dataset.icon]})}catch(e){}
    g.clearRect(0,0,34,34);g.drawImage(canvas,8*SS,8*SS,44*SS,44*SS,0,0,34,34);
  }
  ctx.restore();
}
function panelSign(c){
  const g=panelCanvas(c),kind=c.dataset.icon;g.lineCap='round';g.lineJoin='round';
  if(kind==='flak'){g.strokeStyle='#e0533c';g.lineWidth=2.2;g.setLineDash([4,3]);g.beginPath();g.arc(17,17,11,0,7);g.stroke();g.setLineDash([]);g.fillStyle='#e0533c';g.beginPath();g.arc(17,17,3,0,7);g.fill();g.lineWidth=1.4;for(let a=0;a<4;a++){const r=a*Math.PI/2+.78;g.beginPath();g.moveTo(17+Math.cos(r)*13.5,17+Math.sin(r)*13.5);g.lineTo(17+Math.cos(r)*16,17+Math.sin(r)*16);g.stroke()}}
  else if(kind==='balloon'){g.fillStyle='#cdbf96';g.strokeStyle='#6f6447';g.lineWidth=1.2;g.beginPath();g.ellipse(17,13,7,10,0,0,7);g.fill();g.stroke();g.fillStyle='#b4a67c';g.beginPath();g.moveTo(12,20);g.lineTo(9,25);g.lineTo(14,22);g.fill();g.beginPath();g.moveTo(22,20);g.lineTo(25,25);g.lineTo(20,22);g.fill();g.strokeStyle='#8e9b84';g.beginPath();g.moveTo(17,23);g.lineTo(17,29);g.stroke();g.fillStyle='#6f6447';g.fillRect(14.5,28,5,3.5);g.fillStyle='#e05a4a';g.fillRect(15.5,6,3,9);g.fillRect(12.5,9,9,3)}
  else if(kind==='flag'){g.fillStyle='#5b4a2c';g.strokeStyle='#2c2416';g.lineWidth=1;g.fillRect(6,20,16,10);g.strokeRect(6,20,16,10);g.beginPath();g.moveTo(6,25);g.lineTo(22,25);g.moveTo(14,20);g.lineTo(14,30);g.stroke();g.strokeStyle='#d8cfb4';g.lineWidth=1.4;g.beginPath();g.moveTo(25,30);g.lineTo(25,5);g.stroke();g.fillStyle='#d8382c';g.beginPath();g.moveTo(25,5);g.lineTo(33,9);g.lineTo(25,13);g.closePath();g.fill()}
  else if(kind==='formation'){g.fillStyle='#c9b680';for(const [x,y] of [[17,9],[9,20],[25,20]]){g.beginPath();g.moveTo(x,y-5);g.lineTo(x+6,y+3);g.lineTo(x,y+1);g.lineTo(x-6,y+3);g.closePath();g.fill()}g.strokeStyle='#ffe09a';g.lineWidth=1.2;g.setLineDash([2,2]);g.beginPath();g.arc(17,16,14,0,7);g.stroke();g.setLineDash([])}
  else if(kind==='streak'){g.fillStyle='#ffe09a';g.font='bold 15px Georgia';g.textAlign='center';g.fillText('×4',17,22);g.strokeStyle='#c8553c';g.lineWidth=1.6;g.beginPath();g.arc(17,17,14,-2.6,.4);g.stroke();g.beginPath();g.moveTo(31,19);g.lineTo(30,13);g.lineTo(26,17);g.stroke()}
  else if(kind==='loop'){g.strokeStyle='#c9b680';g.lineWidth=1.8;g.beginPath();g.arc(17,12,7,Math.PI*.6,Math.PI*2.4);g.stroke();g.beginPath();g.moveTo(19,18);g.lineTo(23,14);g.stroke();g.fillStyle='#e8dfc7';g.beginPath();g.ellipse(17,25,2.6,4.5,0,0,7);g.fill();g.strokeStyle='#ffd36b';g.lineWidth=1.2;g.beginPath();g.arc(17,25,7,0,7);g.stroke()}
}
document.querySelectorAll('canvas[data-icon]').forEach(c=>{if(!PANEL_ITEMS[c.dataset.icon])panelSign(c)});
const panelDraw=draw;
draw=function(){panelDraw();if(panelIconsDone)return;panelIconsDone=true;try{panelItemIcons()}catch(e){}panelDraw()};

// Sound and music as icon toggles. The original text buttons stay in the page (other scripts
// write their state into them) but are hidden; the icons click through to the same actions.
const SPEAKER='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path class="on" d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path class="off" d="M16 9l6 6M22 9l-6 6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
const NOTE='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 17.5V5.5l10-2v12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><ellipse cx="6.5" cy="17.5" rx="2.8" ry="2.2" fill="currentColor"/><ellipse cx="16.5" cy="15.5" rx="2.8" ry="2.2" fill="currentColor"/><path class="off" d="M4 4l16 16" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
const audioRow=document.querySelector('#audio-panel .row');
function iconToggle(html,label,act){const b=document.createElement('button');b.type='button';b.className='icon-toggle';b.innerHTML=html+'<span></span>';b.title=label;b.setAttribute('aria-label',label);b.onclick=()=>{act();panelAudioSync();b.blur()};audioRow?.appendChild(b);return b}
const soundIcon=audioRow?iconToggle(SPEAKER,'Dźwięk (M)',()=>{if(muted||(typeof sampleAudio!=='undefined'&&sampleAudio.blocked.size))document.querySelector('#enable-audio')?.click();else{setGameMuted(true);if(typeof updateAudioStatus==='function')updateAudioStatus()}}):null;
const musicIcon=audioRow?iconToggle(NOTE,'Muzyka (N)',()=>{if(typeof toggleWarMusic==='function')toggleWarMusic()}):null;
function panelAudioSync(){
  if(soundIcon){const on=!muted;soundIcon.classList.toggle('is-off',!on);soundIcon.setAttribute('aria-pressed',on);soundIcon.lastChild.textContent=on?'DŹWIĘK':'CISZA'}
  if(musicIcon){const on=typeof musicMuted!=='undefined'&&!musicMuted&&!muted;musicIcon.classList.toggle('is-off',!on);musicIcon.setAttribute('aria-pressed',on);musicIcon.lastChild.textContent=on?'MUZYKA':'BEZ MUZYKI'}
}
panelAudioSync();setInterval(panelAudioSync,300);
