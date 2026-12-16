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
  // the finger's hint: at the start of a flight and in a pause, over the open field, so it covers no aircraft
  const hint=paused||t<8;ctx.save();ctx.shadowColor='#000';ctx.shadowBlur=6;
  if(!hint){}
  else if(typeof VIEW!=='undefined'&&VIEW.on){ // the full-screen phone view: short words, in the middle of what is seen
    ctx.textAlign='center';ctx.font='12px Georgia';ctx.fillStyle='#e7cc8b';ctx.fillText(paused?'STUKNIJ, ABY WRÓCIĆ DO LOTU':'PRZESUWAJ PALCEM — STRZELA SAM',VIEW.x+innerWidth/VIEW.k/2,785)}
  else centerText(paused?'STUKNIJ, ABY WRÓCIĆ DO LOTU':'⟵  PRZECIĄGNIJ PALCEM, ABY LECIEĆ — SAMOLOT STRZELA SAM  ⟶',785,12,'#e7cc8b');
  ctx.restore();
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
    // A paused flight resumes on any tap or click, even where the phone was not recognised as a touch screen.
    const deskDialog=(typeof deskAsk!=='undefined'&&deskAsk)||(typeof deskSettings!=='undefined'&&deskSettings);
    if(paused&&state==='play'&&!deskDialog&&!(typeof briefing!=='undefined'&&briefing)){paused=false;return}
    if(state==='play'&&touchUsed&&!(typeof briefing!=='undefined'&&briefing)){
      if(Math.hypot(x-PAUSE_BTN.x,y-PAUSE_BTN.y)<PAUSE_BTN.r+14){paused=true;pointer=false;return}}
    if(homeFooter()){
      if(inside(GO_BTN)){launchMission(nextMission(campaignPick));return}
      if(inside(MAP_LINK)){openCampaignMap();return}}
  }
  mobilePointer(e);
};

// ---------- a stage's terrain loads when the stage starts; the next stage's follows in the background
const sceneFor=n=>typeof scenes1920!=='undefined'&&scenes1920[n]?scenes1920[n]:n===2&&typeof sanScene!=='undefined'?sanScene:n===3&&typeof lwowScene!=='undefined'?lwowScene:null;
let stageWait=null,stageNext=null;
// Whatever way a stage begins (a new game, the next stage, a mission from the map), the first
// update on it asks for its terrain.
let stageSeen=null;
function stageAssets(n){
  stageSeen=n;const s=sceneFor(n);
  if(s&&s.load){if(!s.watched){s.watched=true;const was=s.image.onerror;s.image.onerror=e=>{s.failed=true;if(was)was(e)}}s.load();stageWait=s.ready||s.failed?null:s}else stageWait=null;
  const next=typeof nextStageId==='function'?sceneFor(nextStageId(n)):null;stageNext=next&&next.load?next:null;
}
const mobileStage=startStage;
startStage=function(n){mobileStage(n);stageAssets(stage)};
// While the terrain is still coming the flight waits (the order card may play meanwhile).
const mobileUpdate=update;
update=function(dt){
  if(typeof stage!=='undefined'&&stage!==stageSeen&&state==='play')stageAssets(stage);
  if(stageWait&&(stageWait.ready||stageWait.failed))stageWait=null;
  if(stageNext&&!stageWait){stageNext.load();stageNext=null}
  if(stageWait&&state==='play'&&!(typeof briefing!=='undefined'&&briefing))return;
  mobileUpdate(dt);
};
const stageDraw=draw;
draw=function(){
  stageDraw();
  if(!stageWait||state!=='play'||(typeof briefing!=='undefined'&&briefing))return;
  const s=stageWait,k=sceneProgress(s),info=STAGE_INFO[stage]||{};
  ctx.fillStyle='#0c1713';ctx.fillRect(0,57,W,H-57);
  centerText('ŁADOWANIE ETAPU',330,13,'#8e9b84');centerText(info.title||'',372,32,'#e1bd6d');centerText(info.date||'',400,13,'#b6c4a6');
  ctx.strokeStyle='#b69a5a';ctx.lineWidth=1;ctx.strokeRect(150.5,440.5,300,10);ctx.fillStyle='#e1bd6d';ctx.fillRect(152,442,296*k,7);
  centerText(Math.round(100*k)+'%'+(s.total?'  ·  '+Math.round(s.got/1024)+' / '+Math.round(s.total/1024)+' KB':''),478,12,'#b6c4a6');
};

// ---------- installable, and playable offline
if(typeof navigator!=='undefined'&&'serviceWorker' in navigator&&typeof location!=='undefined'&&/^https?:$/.test(location.protocol))
  addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
