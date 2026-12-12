'use strict';
// The game's own front page. The game is "Pierwsza Eskadra"; Gorlice, Kraków and the rest are
// stages inside campaigns. The title screen shows one tile per campaign (ground, the aircraft
// flown, years, number of stages, open / closed / finished), and under the tiles the chosen
// campaign's stages and its own high scores. Left and right, or a click on a tile, choose;
// a coin starts. Scores are kept per campaign: the first campaign keeps the list saved so far.
// A new campaign is one more entry in CAMPAIGNS with the fields added below.
// A single stage can be flown alone as practice: up / down or a click in the stage list.
// Loaded last.
const GAME_TITLE='PIERWSZA ESKADRA';
// The official site presents the first three Scouts missions; local development keeps the full game.
const PUBLIC_DEMO=typeof location!=='undefined'&&['pierwsza-eskadra.pl','www.pierwsza-eskadra.pl'].includes(location.hostname.toLowerCase());
const PUBLIC_DEMO_STAGES=[1,STAGE_PRZEMYSL,2];
Object.assign(CAMPAIGNS[0],{id:'1915',name:'ZWIADOWCY',years:'1915–1920',title:'ZWIADOWCY 1915–1920',last:7,bg:'assets/gorlice-valley-v1.jpg',bgAt:.5,plane:'assets/albatros-topdown-v1.png'});
Object.assign(CAMPAIGNS[1],{id:'1939',name:'WOJNA OBRONNA',years:'1–16 IX 1939',title:'WOJNA OBRONNA 1939',last:STAGE_KRESY,key:'UKOŃCZ KAMPANIĘ „ZWIADOWCY”',bg:'assets/warszawa-1939-v1.jpg',bgAt:.1,plane:'assets/pzl-p11c-topdown-v1.png'});
if(PUBLIC_DEMO){Object.assign(CAMPAIGNS[0],{last:2,years:'1915 · DEMO',title:'ZWIADOWCY · WERSJA DEMONSTRACYJNA'});for(const c of CAMPAIGNS.slice(1)){c.open=()=>false;c.key='WKRÓTCE · POZA WERSJĄ DEMO'}}
for(const c of CAMPAIGNS){
  c.stages=[];for(let s=c.first,guard=0;guard<40;guard++){c.stages.push(s);if(s===c.last)break;s=nextStageId(s)}
  c.bgArt=artSprite(c.bg,true);c.planeArt=artSprite(c.plane);
}
const campaignOfStage=n=>Math.max(0,CAMPAIGNS.findIndex(c=>c.stages.includes(n)));

// ---------- scores and "finished" marks, one set per campaign
const recordKey=i=>i===0?'gunbus1915.records':'gunbus1915.records.'+CAMPAIGNS[i].id;
const recordLists=CAMPAIGNS.map((c,i)=>{
  if(i===0)return records;let list=[];
  try{const saved=JSON.parse(localStorage.getItem(recordKey(i))||'[]');if(Array.isArray(saved))list=saved.filter(r=>r&&/^[A-Z]{3}$/.test(r.name)&&Number.isFinite(r.score)&&r.score>=0).slice(0,5)}catch{}
  return list});
// What is remembered is the last stage that was cleared, so a campaign that later grows a stage is open again.
const finished=CAMPAIGNS.map((c,i)=>{try{const v=localStorage.getItem('gunbus1915.done.'+c.id);if(v!==null)return +v}catch{}return i===0&&unlocked39?c.last:0});
const campaignDone=i=>finished[i]===CAMPAIGNS[i].last;
// Progress inside a campaign: each stage cleared in a campaign run moves the mark on (never back).
const clearedCount=i=>CAMPAIGNS[i].stages.indexOf(finished[i])+1;
function markCleared(i,s){const k=CAMPAIGNS[i].stages.indexOf(s);if(k<0||k+1<=clearedCount(i))return;finished[i]=s;try{localStorage.setItem('gunbus1915.done.'+CAMPAIGNS[i].id,String(s))}catch{}}
// The campaign map (campaign-map.js) switches these on; in the test sandbox they stay off.
let mapOn=false,mapOpen=false;
function markDone(i){if(campaignDone(i))return;finished[i]=CAMPAIGNS[i].last;try{localStorage.setItem('gunbus1915.done.'+CAMPAIGNS[i].id,String(finished[i]))}catch{}}
// ---------- single stages: pick a row in the stage list to fly that stage alone ("trening").
// A practice flight starts on the chosen stage, ends after it (won or lost) and goes back to
// the title page with its score shown; it does not enter the high scores or the finished marks.
let stagePick=-1,practice=null,practiceResult=null;
const homeStartStage=startStage;
startStage=function(n){if(PUBLIC_DEMO&&!PUBLIC_DEMO_STAGES.includes(n))return false;return homeStartStage(n)};
const homeStart=start;
start=function(){const before=credits,c=CAMPAIGNS[campaignPick],n=stagePick>=0?c.stages[stagePick]:null;homeStart();
  if(credits<before){practice=n!==null?n:null;practiceResult=null;if(practice!==null&&stage!==practice)startStage(practice)}};
const homeAdvance=advanceStage;
advanceStage=function(){if(practice!==null)return false;markCleared(campaignOfStage(stage),stage);if(PUBLIC_DEMO&&stage===2)return false;return homeAdvance()};
const homeEnterRecord=enterRecord;
enterRecord=function(){if(practice===null){homeEnterRecord();return}
  practiceResult={stage:practice,score,won:state==='win'};recordSaved=true;practice=null;state='gameover';paused=false;pointer=false};
function playStage(k){const c=CAMPAIGNS[campaignPick];if(!c.open()||k<0||k>=c.stages.length)return false;stagePick=k;if(credits<1)coin();start();return true}
saveRecord=function(){
  if(recordSaved)return;recordSaved=true;const i=campaignOfStage(stage),list=recordLists[i];
  list.push({name:initials,score});list.sort((a,b)=>b.score-a.score);list.length=Math.min(5,list.length);
  try{localStorage.setItem(recordKey(i),JSON.stringify(list))}catch{}
  records=list;state='gameover';
};
const homePick=pickCampaign;
pickCampaign=function(i,force){const was=campaignPick,ok=homePick(i,force);if(campaignPick!==was)stagePick=-1;records=recordLists[campaignPick];return ok};

// ---------- the side panel says which game this is, and in flight where the aircraft is
const whereEl=document.querySelector('#where'),blurbEl=document.querySelector('#blurb'),nameEl=document.querySelector('h1');
function headerSync(){
  if(onMenu()){
    if(whereEl)whereEl.textContent='KAMPANIE LOTNICZE · 1915–1945';if(nameEl)nameEl.textContent=GAME_TITLE;
    if(blurbEl)blurbEl.textContent='Jedna eskadra, kolejne wojny. Wybierz kampanię na ekranie tytułowym.';return}
  if(state!=='play')return;
  const i=campaignOfStage(stage),c=CAMPAIGNS[i],info=STAGE_INFO[stage]||{};
  if(whereEl)whereEl.textContent=(info.title||'')+(info.date?' · '+info.date:'');
  if(blurbEl)blurbEl.textContent=(practice!==null?'Trening · ':'')+'Kampania „'+c.name+'” · etap '+(c.stages.indexOf(stage)+1)+' z '+c.stages.length;
}
const homeTick=arcadeTick;
arcadeTick=function(dt){
  if(state==='win'&&practice===null){const i=campaignOfStage(stage);if(stage===CAMPAIGNS[i].last)markDone(i)}
  homeTick(dt);const now=state+'|'+stage;if(now!==headerSync.last){headerSync.last=now;headerSync()}
};

// ---------- choosing: left / right, or a click on a tile
const TILE_Y=178,TILE_H=186,TILE_GAP=18,tileW=()=>(530-(CAMPAIGNS.length-1)*TILE_GAP)/CAMPAIGNS.length,tileX=i=>35+i*(tileW()+TILE_GAP);
addEventListener('keydown',e=>{if(!onMenu()||e.repeat||mapOpen)return;const k=e.key.toLowerCase(),step=k==='arrowright'||k==='d'?1:k==='arrowleft'||k==='a'?-1:0;
  if(step&&campaignPick+step>=0&&campaignPick+step<CAMPAIGNS.length)pickCampaign(campaignPick+step);
  const v=k==='arrowdown'||k==='s'?1:k==='arrowup'||k==='w'?-1:0,n=CAMPAIGNS[campaignPick].stages.length;
  if(v&&mapOn){e.preventDefault?.();openCampaignMap();return}
  if(v){e.preventDefault?.();stagePick=clamp(stagePick+v,-1,n-1);sound(440,.05,'triangle',.03)}});
const STAGE_LIST={y:()=>TILE_Y+TILE_H+18+46,row:()=>Math.min(19,(214-44)/Math.max(1,CAMPAIGNS[campaignPick].stages.length))};
canvas.onpointerdown=e=>{
  if(onMenu()&&!mapOpen&&canvas.getBoundingClientRect){const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)*W/r.width,y=(e.clientY-r.top)*H/r.height;
    if(y>=TILE_Y&&y<=TILE_Y+TILE_H)for(let i=0;i<CAMPAIGNS.length;i++)if(x>=tileX(i)&&x<=tileX(i)+tileW()){pickCampaign(i);return}
    // A row of the stage list: the first click chooses it, a second click on it flies it.
    const k=Math.floor((y-STAGE_LIST.y()+14)/STAGE_LIST.row());
    if(x>=40&&x<=380&&k>=0&&k<CAMPAIGNS[campaignPick].stages.length){if(mapOn){openCampaignMap(k);return}if(k===stagePick)playStage(k);else{stagePick=k;sound(440,.05,'triangle',.03)}return}}
  krkPointer(e);
};
const stageWord=n=>n===1?'ETAP':n%10>=2&&n%10<=4&&(n%100<12||n%100>14)?'ETAPY':'ETAPÓW';
function drawTile(c,i){
  const x=tileX(i),w=tileW(),y=TILE_Y,h=TILE_H,open=c.open(),on=i===campaignPick,bg=c.bgArt.sprite,pl=c.planeArt.sprite;
  ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();
  ctx.fillStyle='#1b2a21';ctx.fillRect(x,y,w,h);
  if(bg){const sw=bg.w,sh=sw*h/w,sy=clamp(bg.h*c.bgAt,0,Math.max(0,bg.h-sh));ctx.drawImage(bg.image,0,sy,sw,Math.min(sh,bg.h),x,y,w,h)}
  ctx.fillStyle='#0c1713';ctx.globalAlpha=on?.12:.38;ctx.fillRect(x,y,w,h);ctx.globalAlpha=1;
  if(pl){const pw=Math.min(118,w*.5),ph=pw*pl.h/pl.w,cx=x+w/2,cy=y+(h-58)/2+4;
    ctx.globalAlpha=.3;ctx.fillStyle='#000';ctx.beginPath();ctx.ellipse(cx+12,cy+16,pw*.46,ph*.3,0,0,7);ctx.fill();ctx.globalAlpha=1;
    ctx.drawImage(pl.image,cx-pw/2,cy-ph/2,pw,ph)}
  ctx.fillStyle='#0c1713';ctx.globalAlpha=.86;ctx.fillRect(x,y+h-58,w,58);ctx.globalAlpha=1;
  // The name shrinks to fit beside the dates (WOJNA OBRONNA is longer than ZWIADOWCY).
  ctx.font='10px monospace';const tw=s=>(ctx.measureText(s)||{}).width||0,room=w-36-tw(c.years);let size=17;ctx.font='bold 17px Georgia';while(size>14&&tw(c.name)>room){size--;ctx.font='bold '+size+'px Georgia'}const above=tw(c.name)>room;if(above){while(size>11&&tw(c.name)>w-24){size--;ctx.font='bold '+size+'px Georgia'}}
  ctx.textAlign='left';ctx.fillStyle=on?'#ffe09a':'#c9b680';ctx.fillText(c.name,x+12,above?y+h-31:y+h-35);
  ctx.textAlign='right';ctx.font='10px monospace';ctx.fillStyle='#9fae96';ctx.fillText(c.years,x+w-12,above?y+h-47:y+h-37);
  ctx.textAlign='left';ctx.fillText(c.stages.length+' '+stageWord(c.stages.length),x+12,y+h-15);
  ctx.textAlign='right';const done=campaignDone(i);ctx.fillStyle=!open?'#d99a72':done?'#a7e0b0':'#e7cc8b';ctx.fillText(!open?'ZAMKNIĘTA':done?'UKOŃCZONA ✓':'OTWARTA',x+w-12,y+h-15);
  if(!open){ctx.fillStyle='#0c1713';ctx.globalAlpha=.62;ctx.fillRect(x,y,w,h-58);ctx.globalAlpha=1;ctx.textAlign='center';ctx.font='bold 13px Georgia';ctx.fillStyle='#e8dfc7';ctx.fillText('ZAMKNIĘTA',x+w/2,y+58);ctx.font='10px monospace';ctx.fillStyle='#d99a72';ctx.fillText(c.key,x+w/2,y+78)}
  ctx.restore();
  ctx.strokeStyle=on?'#e7cc8b':'#3c4a3f';ctx.lineWidth=on?2.4:1;ctx.strokeRect(x+.5,y+.5,w-1,h-1);
}
drawCampaignMenu=function(){
  ctx.fillStyle='#0c1713';ctx.fillRect(0,57,600,743);ctx.fillStyle='#142019';ctx.fillRect(0,0,395,57); // the name is said once, large
  centerText(GAME_TITLE,116,40,'#e1bd6d');
  const pr=state==='gameover'&&practiceResult;
  centerText(pr?'TRENING · '+(STAGE_INFO[pr.stage]||{}).title+(pr.won?' · MISJA WYKONANA':' · ZESTRZELONY')+' · WYNIK '+String(pr.score).padStart(7,'0'):state==='gameover'?'KONIEC LOTU · WYNIK '+String(score).padStart(7,'0'):'KAMPANIE LOTNICZE 1915–1945  ·  1 KREDYT · 3 ŻYCIA',146,13,state==='gameover'?'#f0c9a0':'#b6c4a6');
  CAMPAIGNS.forEach(drawTile);
  // The chosen campaign: its stages on the left, its own scores on the right.
  const c=CAMPAIGNS[campaignPick],py=TILE_Y+TILE_H+18,ph=214,list=recordLists[campaignPick];
  ctx.fillStyle='#13211a';ctx.fillRect(35,py,530,ph);ctx.strokeStyle='#3c4a3f';ctx.lineWidth=1;ctx.strokeRect(35.5,py+.5,529,ph-1);
  ctx.textAlign='left';ctx.font='bold 13px Georgia';ctx.fillStyle='#e1bd6d';ctx.fillText('ETAPY · '+c.name,50,py+24);ctx.fillText('REKORDY',400,py+24);
  const row=Math.min(19,(ph-44)/Math.max(1,c.stages.length));
  if(stagePick>=0){ctx.fillStyle='#3a4a2c';ctx.fillRect(40,py+46+stagePick*row-13,340,row-1);ctx.fillStyle='#ffe09a';ctx.font='11px monospace';ctx.textAlign='left';ctx.fillText('▸',41,py+46+stagePick*row)}
  ctx.textAlign='right';ctx.font='10px monospace';ctx.fillStyle='#7d8a74';ctx.fillText(mapOn?clearedCount(campaignPick)+' / '+c.stages.length+' MISJI':stagePick>=0?'TRENING':'↑↓ TRENING',378,py+24);
  c.stages.forEach((s,k)=>{const info=STAGE_INFO[s]||{},y=py+46+k*row;ctx.font='11px monospace';ctx.textAlign='left';ctx.fillStyle='#8e9b84';ctx.fillText(info.roman||String(k+1),50,y);ctx.fillStyle='#e8dfc7';ctx.fillText(info.title||'',84,y);ctx.fillStyle='#8e9b84';ctx.fillText(info.date||'',205,y);if(mapOn&&k<clearedCount(campaignPick)){ctx.fillStyle='#a7e0b0';ctx.textAlign='right';ctx.fillText('✓',372,y)}});
  ctx.strokeStyle='#2c3a30';ctx.beginPath();ctx.moveTo(384.5,py+12);ctx.lineTo(384.5,py+ph-12);ctx.stroke();
  ctx.font='12px monospace';ctx.textAlign='left';
  if(!list.length){ctx.fillStyle='#8e9b84';ctx.fillText('Twój wynik',400,py+50);ctx.fillText('może być pierwszy.',400,py+68)}
  list.forEach((r,k)=>{ctx.fillStyle=k?'#e8dfc7':'#ffe09a';ctx.fillText(`${k+1}. ${r.name}  ${String(r.score).padStart(7,'0')}`,400,py+50+k*24)});
  const y=py+ph+44;
  if(!c.open())centerText('KAMPANIA ZAMKNIĘTA · '+c.key,y,15,'#d99a72');
  else if(stagePick>=0){const info=STAGE_INFO[c.stages[stagePick]]||{};centerText('TRENING · ETAP '+(info.roman||'')+' · '+(info.title||''),y,20,'#ffe09a');centerText((credits>0?'ENTER':'5, POTEM ENTER')+' — LEĆ  ·  bez zapisu rekordu  ·  ↑ CAŁA KAMPANIA',y+25,12,'#b6c4a6')}
  else if(mapOn){centerText(credits>0?'ENTER — MAPA KAMPANII':'5 — WRZUĆ MONETĘ',y,22,'#ffe09a');centerText(credits>0?'wybierz misję i leć':'albo ENTER — mapa kampanii',y+27,13,'#b6c4a6')}
  else{centerText('5 — WRZUĆ MONETĘ',y,22,'#ffe09a');if(credits>0)centerText('ENTER — START',y+27,16)}
  centerText(mapOn?'← →  KAMPANIA  ·  ENTER / ↑ ↓  MAPA MISJI  ·  SPACJA: OGIEŃ · B: BOMBA':'← →  KAMPANIA  ·  ↑ ↓  ETAP DO TRENINGU (lub kliknij)  ·  SPACJA: OGIEŃ · B: BOMBA',742,11,'#8e9b84');
};
records=recordLists[campaignPick];showCampaign();headerSync();
if(typeof document.title==='string')document.title='Pierwsza Eskadra';
statusEl.textContent='Pierwsza Eskadra · kampanie: Zwiadowcy 1915–1920 (dziewięć etapów), Wojna Obronna 1939 (dziewięć etapów) i Na Zachodzie 1940–1945 (Bitwa o Anglię)';
