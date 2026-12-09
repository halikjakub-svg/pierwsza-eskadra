'use strict';
// The game on a phone. Loaded after campaign-map.js, so its pointer handler runs first.
// - A touch screen is known from the start (no need to touch it once first): the thumb
//   buttons for bomb, dodge and rockets show at once, and a pause button sits top right.
// - In flight the keyboard strip at the bottom gives way to a one-line hint for the finger.
// - The title page gets a large KONTYNUUJ button that flies the campaign's next mission
//   (a credit is added as for the map), a progress bar and a link to the campaign map.
// - The page registers a service worker (sw.js) so the game installs and runs offline.
const touchDevice=typeof matchMedia==='function'&&(matchMedia('(pointer:coarse)').matches||matchMedia('(hover:none)').matches);
if(touchDevice)touchUsed=true;
const PAUSE_BTN={x:562,y:112,r:20},GO_BTN={x:110,y:628,w:380,h:50},MAP_LINK={x:200,y:704,w:200,h:26};
const nextMission=i=>{const c=CAMPAIGNS[i];return campaignDone(i)?0:Math.min(clearedCount(i),c.stages.length-1)};
const goLabel=i=>campaignDone(i)?'ZAGRAJ OD NOWA':clearedCount(i)>0?'KONTYNUUJ':'ROZPOCZNIJ KAMPANIĘ';
const homeFooter=()=>mapOn&&onMenu()&&!mapOpen&&stagePick<0&&CAMPAIGNS[campaignPick].open();

// ---------- drawing
const mobileMenu=drawCampaignMenu;
drawCampaignMenu=function(){
  mobileMenu();if(!homeFooter())return;
  const i=campaignPick,c=CAMPAIGNS[i],n=c.stages.length,done=campaignDone(i)?n:clearedCount(i),k=nextMission(i),info=STAGE_INFO[c.stages[k]]||{},b=GO_BTN;
  ctx.fillStyle='#0c1713';ctx.fillRect(0,598,600,162);
  // progress: one segment per mission
  const seg=(b.w-70)/n;for(let s=0;s<n;s++){ctx.fillStyle=s<done?'#e1bd6d':'#2c3a30';ctx.fillRect(b.x+s*seg,610,seg-3,6)}
  ctx.textAlign='right';ctx.font='11px monospace';ctx.fillStyle='#b6c4a6';ctx.fillText(done+' / '+n+' MISJI',b.x+b.w,617);
  // the button
  const pulse=.5+.5*Math.sin((typeof performance!=='undefined'?performance.now():0)/260);
  ctx.save();ctx.shadowColor='#000a';ctx.shadowBlur=14;ctx.shadowOffsetY=4;ctx.fillStyle='#c9aa64';ctx.beginPath();ctx.roundRect?ctx.roundRect(b.x,b.y,b.w,b.h,10):ctx.rect(b.x,b.y,b.w,b.h);ctx.fill();ctx.restore();
  ctx.strokeStyle='#ffe09a';ctx.globalAlpha=.4+.5*pulse;ctx.lineWidth=2;ctx.beginPath();ctx.roundRect?ctx.roundRect(b.x+1,b.y+1,b.w-2,b.h-2,9):ctx.rect(b.x+1,b.y+1,b.w-2,b.h-2);ctx.stroke();ctx.globalAlpha=1;
  ctx.fillStyle='#192017';ctx.beginPath();ctx.moveTo(b.x+34,b.y+14);ctx.lineTo(b.x+52,b.y+25);ctx.lineTo(b.x+34,b.y+36);ctx.closePath();ctx.fill();
  ctx.textAlign='center';ctx.font='bold 22px Georgia';ctx.fillText(goLabel(i),b.x+b.w/2+12,b.y+33);
  centerText('NASTĘPNA MISJA · '+(info.roman||'')+' · '+(info.title||'')+(info.date?' · '+info.date:''),b.y+b.h+20,12,'#e7cc8b');
  ctx.font='12px Georgia';ctx.fillStyle='#b6c4a6';ctx.textAlign='center';ctx.fillText('mapa kampanii ›',300,MAP_LINK.y+17);ctx.fillRect(255,MAP_LINK.y+21,90,1);
  ctx.fillStyle='#0c1713';ctx.fillRect(0,730,600,24);
  centerText(touchUsed?'stuknij kafelek — kampania  ·  stuknij etap — mapa misji':'← →  KAMPANIA  ·  ENTER  MAPA MISJI  ·  SPACJA: OGIEŃ · B: BOMBA · X: PĘTLA',742,11,'#8e9b84');
};
const mobileDraw=draw;
draw=function(){
  mobileDraw();
  if(state!=='play'||!touchUsed||(typeof briefing!=='undefined'&&briefing))return;
  // the finger's hint in place of the keyboard strip
  ctx.fillStyle='#111f18';ctx.fillRect(0,760,600,40);
  centerText(paused?'STUKNIJ, ABY WRÓCIĆ DO LOTU':'⟵  PRZECIĄGNIJ PALCEM, ABY LECIEĆ — SAMOLOT STRZELA SAM  ⟶',785,12,'#e7cc8b');
  // pause
  const p=PAUSE_BTN;ctx.save();ctx.globalAlpha=.85;ctx.fillStyle='#101d18';ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,7);ctx.fill();ctx.strokeStyle='#e1bd6d';ctx.lineWidth=1.5;ctx.stroke();
  ctx.fillStyle='#ffe09a';if(paused){ctx.beginPath();ctx.moveTo(p.x-5,p.y-8);ctx.lineTo(p.x+8,p.y);ctx.lineTo(p.x-5,p.y+8);ctx.closePath();ctx.fill()}else{ctx.fillRect(p.x-7,p.y-8,5,16);ctx.fillRect(p.x+2,p.y-8,5,16)}ctx.restore();
};

// ---------- words for the finger: keyboard prompts on screen read as taps
const TOUCH_WORDS=[[/^SPACJA — /,'STUKNIJ — '],[/^▶  ENTER — /,'▶  '],[/^ENTER — od razu do maszyn$/,''],[/^↑ ↓  MISJA .*kliknij punkt na mapie$/,'stuknij punkt na mapie · potem przycisk lotu']];
if(ctx&&ctx.fillText){const fill=ctx.fillText.bind(ctx);ctx.fillText=function(text,...rest){if(touchUsed&&typeof text==='string')for(const [re,to]of TOUCH_WORDS)text=text.replace(re,to);return fill(text,...rest)}}

// ---------- touch and clicks
const mobilePointer=canvas.onpointerdown;
canvas.onpointerdown=e=>{
  if(e.pointerType==='touch')touchUsed=true;
  if(canvas.getBoundingClientRect){
    const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)*W/r.width,y=(e.clientY-r.top)*H/r.height,inside=b=>x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h;
    if(state==='play'&&touchUsed&&!(typeof briefing!=='undefined'&&briefing)){
      if(paused){paused=false;return}
      if(Math.hypot(x-PAUSE_BTN.x,y-PAUSE_BTN.y)<PAUSE_BTN.r+14){paused=true;pointer=false;return}}
    if(homeFooter()){
      if(inside(GO_BTN)){launchMission(nextMission(campaignPick));return}
      if(inside(MAP_LINK)){openCampaignMap();return}}
  }
  mobilePointer(e);
};

// ---------- installable, and playable offline
if(typeof navigator!=='undefined'&&'serviceWorker' in navigator&&typeof location!=='undefined'&&/^https?:$/.test(location.protocol))
  addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
