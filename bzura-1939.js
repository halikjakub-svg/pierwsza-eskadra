'use strict';
// September 1939, stage IV: the Bzura, mid-September. A PZL P.11c of the Poznań Army's fighter
// squadron covering a river crossing. This is the escort stage: nothing has to be destroyed.
// On the way in Hs 123 ground-attack biplanes cross the screen from the side, low and
// shooting ahead of themselves. At the end a column goes over a pontoon bridge while Ju 87s
// dive on it one after another: the bar is the part of the column still to cross, a bomb on
// the bridge halts it and costs a span, and the fight is over when the column is across.
// History and fiction: the battle of the Bzura (9-18 September, Armies Poznań and Pomorze
// under Gen. Kutrzeba), the Poznań Army's III/3 fighter squadron and the massed Luftwaffe
// attacks on the crossings in the last days of the battle are real. One aircraft covering
// a bridge, the bridge itself, the bonus and every placement are arcade inventions; the
// ground is an invented layout.
const STAGE_BZURA=11.5,BZ_X=300,BZ_BRIDGE_Y=445,BZ_RIVER=50,BRIDGE_SPANS=6,SPAN_BONUS=800,CROSS_TIME=34,HALT_TIME=3,STUKA_HP=5,STRAFER_HP=3,STRAFE_COST=200,STRAFE_WARN=1.1;
let bzBombs=[],strafeClock=9,strafersSent=0,bzDivers=0,bzBonus=0;
Object.assign(aircraftCatalog,{
  'hs-123':{name:'Henschel Hs 123',wingspanMeters:10.5,lengthMeters:8.33,art:'assets/hs-123-topdown-v1.png',service:'Germany',verification:'Generated plan view of the type; variant details are an artistic interpretation'}});
battles[STAGE_BZURA-1]={id:'bzura-1939',date:'1939-09-16',player:'pzl-p11c',boss:'crossing',finale:'Przeprawa na Bzurze',bossEntrySeconds:45,
  balance:{bossHealth:100,bombDamage:0,weakpointDamage:0,targetBossSeconds:[34,55]}};
STAGE_INFO[STAGE_BZURA]={roman:'IV',title:'BZURA',date:'16 WRZEŚNIA 1939',sub:'ARMIA „POZNAŃ” · OSŁONA PRZEPRAWY'};
ZONES_1920[STAGE_BZURA]=[[0,'PUSZCZA KAMPINOSKA','LEŚNE DROGI'],[16,'POLA NAD BZURĄ','SPALONA WIEŚ · LEJE'],[34,'BZURA','MOST PONTONOWY · SCENERIA INSPIROWANA TERENEM']];
scenes1920[STAGE_BZURA]=paintedScene('assets/bzura-crossing-v1.jpg',-150,null);
const hs123Art=artSprite(aircraftCatalog['hs-123'].art);
const bzFoe=spriteSources.foe;
spriteSources.foe=()=>stage===STAGE_BZURA&&bf109Art.sprite?[bf109Art.sprite,aircraftPixelSpan('bf-109')]:bzFoe();
spriteSources.hs123=()=>hs123Art.sprite?[hs123Art.sprite,aircraftPixelSpan('hs-123')]:spriteSources.foe();
spriteSources.stuka=()=>stukaArt.sprite?[stukaArt.sprite,aircraftPixelSpan('ju-87b')*.8]:spriteSources.foe();
function bzTop(){const s=scenes1920[STAGE_BZURA];return H-s.height+Math.min(t,45)*s.speed}

// ---------- stage order: Radomsko -> Bzura
CAMPAIGNS[1].sub='KRAKÓW → WARSZAWA → RADOMSKO → BZURA · CZTERY ETAPY';
const bzNext=nextStageId;
nextStageId=function(n){return n===STAGE_RADOMSKO?STAGE_BZURA:bzNext(n)};
const bzAdvance=advanceStage;
advanceStage=function(){
  if(stage!==STAGE_RADOMSKO)return bzAdvance();
  beginVictoryFlight(()=>{state='play';startStage(STAGE_BZURA)});return true;
};
const bzStage=startStage;
startStage=function(n){
  bzStage(n);bzBombs=[];if(n!==STAGE_BZURA)return;
  strafeClock=9;hull=Math.min(100,hull+40);
  label(300,520,'PZL P.11c · III/3 DYWIZJON MYŚLIWSKI');statusEl.textContent='BZURA 1939 · Osłaniaj przeprawę: szturmowce z boku, Stukasy na most';
};
const bzWave=spawnWave;
spawnWave=function(){
  const first=foes.length;bzWave();if(stage!==STAGE_BZURA)return;
  for(const e of foes.slice(first))if(!e.kind){e.speed*=1.18;e.fire=Math.max(.55,e.fire*.7)}
};

// ---------- Hs 123s crossing low from the side
function straferMove(e,dt){
  if(e.phase==='warn'){e.clock-=dt;if(e.clock<=0)e.phase='run';e.base=e.x;return}
  e.x+=e.dir*205*dt;e.base=e.x;e.shot-=dt;
  if(e.shot<=0&&e.x>20&&e.x<580){e.shot=.42;shots.push({x:e.x+e.dir*26,y:e.y+rand(-5,5),vx:e.dir*345,vy:0})}
  if(e.dir>0?e.x>650:e.x<-50){e.hp=0;e.y=-999;bzBonus=Math.max(0,bzBonus-STRAFE_COST);label(e.dir>0?520:80,e.row,'PRZEPRAWA OSTRZELANA −'+STRAFE_COST,'#ff9a7a')}
}
function spawnStrafer(){
  const id='low'+(++strafersSent),dir=Math.random()<.5?1:-1,y=clamp(player.y+rand(-150,60),210,600);groups[id]={remaining:1,missed:true};planesSent++;
  foes.push({role:'strafer',x:dir>0?-44:644,base:0,y,row:y,hp:STRAFER_HP,age:0,fire:Infinity,group:id,speed:0,dir,phase:'warn',clock:STRAFE_WARN,shot:.2,move:straferMove});
  noiseVoice({duration:STRAFE_WARN,volume:.045,frequency:520,kind:'bandpass',pan:-dir*.8,rate:1.3});
}

// ---------- Ju 87s on the bridge
function bridgeDiverMove(e,dt){
  if(e.phase==='dive'){const d=Math.hypot(e.tx-e.x,e.ty-e.y)||1;e.v=Math.min(225,e.v+80*dt);e.x+=(e.tx-e.x)/d*e.v*dt;e.y+=(e.ty-e.y)/d*e.v*dt;
    if(e.y>=e.ty-170){e.phase='out';e.side=e.x<BZ_X?-1:1;bzBombs.push({x:e.tx,y:e.ty,clock:1});bombWhistle(e.tx,1,.045)}}
  else{e.x+=e.side*230*dt;e.y-=70*dt;if(e.x<-60||e.x>660){e.hp=0;e.y=-999}
    // The rear gunner sends a parting burst on the way out.
    e.gun-=dt;if(e.gun<=0&&e.rounds>0&&e.x>30&&e.x<570){e.gun=.14;e.rounds--;const a=Math.atan2(player.y-e.y,player.x-e.x)+rand(-.08,.08);shots.push({x:e.x,y:e.y,vx:Math.cos(a)*175,vy:Math.sin(a)*175})}}
  e.base=e.x;
}
function spawnBridgeDiver(){
  const id='brd'+(++bzDivers),x=rand(70,530);groups[id]={remaining:1,missed:true};planesSent++;
  foes.push({role:'bomber',x,base:x,y:-60,hp:STUKA_HP,age:0,fire:Infinity,group:id,speed:0,phase:'dive',v:115,tx:BZ_X+rand(-10,10),ty:BZ_BRIDGE_Y+rand(-BZ_RIVER*.6,BZ_RIVER*.6),side:1,gun:.25,rounds:3,move:bridgeDiverMove});
  if(typeof stukaSiren==='function')stukaSiren(x);
}
function tickBridgeBombs(dt){
  for(const b of bzBombs){b.clock-=dt;if(b.clock>0)continue;b.done=true;
    groundBlast=true;explode(b.x,b.y,42,'ground');groundBlast=false;shake=Math.max(shake,7);blastRings.push({x:b.x,y:b.y,r:6,life:.45});
    // A hit halts the column and costs a span, but not while it is already halted or has only just moved off;
    // with the bridge gone the column fords the river, slower, and bombs no longer stop it. The fight cannot stall.
    if(boss&&boss.kind==='crossing'&&boss.bridge>0&&boss.halt<=0&&boss.guard<=0){boss.halt=HALT_TIME;boss.guard=HALT_TIME+2.5;boss.bridge--;boss.scars.push({x:b.x,y:b.y});label(BZ_X,b.y-34,boss.bridge>0?'MOST TRAFIONY · KOLUMNA STOI':'MOST ROZBITY · PRZEPRAWA BRODEM','#ff9a7a')}
    if(evade<=0&&!finale&&Math.hypot(b.x-player.x,b.y-player.y)<46)hurt()}
  bzBombs=bzBombs.filter(b=>!b.done);
}
const bzDownFoe=downFoe;
downFoe=function(e){bzDownFoe(e);
  if(e.role==='strafer'){score+=300*(double>0?2:1);label(clamp(e.x,70,530),e.y,'SZTURMOWIEC +400','#ffba70');if(strafersSent%3===0)item(clamp(e.x,60,540),e.y,'repair')}
  if(e.role==='bomber'){score+=300*(double>0?2:1);label(e.x,e.y,e.phase==='dive'?'STUKAS PRZED ZRZUTEM +400':'STUKAS +400','#ffba70');if(bzDivers%5===0)item(e.x,e.y)}};
const bzDrawFoe=drawFoe;
drawFoe=function(e){
  if(e.role==='strafer'){const b=bakedFor('hs123');if(e.phase==='warn')return;if(b){drawBaked(b,e.x,e.y,e.dir>0?Math.PI/2:-Math.PI/2,{flash:e.flash>0?.75:0,shadow:[7,10],prop:9});return}}
  if(e.role==='bomber'){const b=bakedFor('stuka');if(b){const out=e.phase==='out';drawBaked(b,e.x,e.y,out?e.side*Math.PI*.6:Math.PI-Math.atan2(e.tx-e.x,e.ty-e.y),{flash:e.flash>0?.75:0,shadow:[12,17]});return}}
  bzDrawFoe(e);
};

// ---------- the crossing itself
function spawnCrossing(){
  boss={x:-500,y:0,hp:100,max:100,fire:1,aircraft:false,kind:'crossing',name:'KOLUMNA PRZED MOSTEM',reward:9000,age:0,halt:0,bridge:BRIDGE_SPANS,scars:[],guard:0,diveClock:2.5,strafe:6,escort:9,planes:[]};
  label(300,330,'OSŁANIAJ MOST · KOLUMNA MUSI PRZEJŚĆ');sound(120,.6,'sawtooth');
}
function tickCrossing(b,dt){
  b.age+=dt;b.halt=Math.max(0,b.halt-dt);b.guard=Math.max(0,b.guard-dt);
  if(b.halt<=0)b.hp=Math.max(0,b.hp-100/CROSS_TIME*(b.bridge>0?1:.5)*dt);
  if(b.hp<=0){const saved=b.bridge*SPAN_BONUS+bzBonus;score+=b.reward+saved;boss=null;hazards=[];shots=[];for(const e of foes)if(e.role==='bomber'&&e.phase==='dive'){e.phase='out';e.side=e.x<BZ_X?-1:1}
    finale={phase:'tally',age:0,rows:tallyRows()};label(300,200,'KOLUMNA PRZESZŁA +'+b.reward);label(300,230,saved>0?'MOST I PRZEPRAWA +'+saved:'MOST ROZBITY','#a7e0b0');return}
  // The dives come faster as the column nears the far bank.
  b.diveClock-=dt;if(b.diveClock<=0){b.diveClock=b.age%18<4?4.6:1.9+1.0*b.hp/100;spawnBridgeDiver()}
  b.strafe-=dt;if(b.strafe<=0){b.strafe=b.age%18<4?10:6.5;spawnStrafer()}
  b.escort-=dt;if(b.escort<=0&&typeof spawnEscorts==='function'){b.escort=foes.filter(e=>e.hp>0).length<10?11:3;if(foes.filter(e=>e.hp>0).length<10)spawnEscorts()}
}
function drawCrossing(){
  if(stage!==STAGE_BZURA)return;const by=BZ_BRIDGE_Y+bzTop(),b=boss&&boss.kind==='crossing'?boss:null;if(by<0)return;
  if(b){for(const s of b.scars){ellipseDetail(s.x,s.y,13,9,'#14110ccc');drawBlob(BLOB.smoke,s.x+2,s.y-5,13,.6)}
    // The column: wagons and riders on the road, over the bridge and away on the far bank.
    const p=(100-b.hp)/100,n=16,gap=36,span=760-150+n*gap;
    for(let i=0;i<n;i++){const y=770+i*gap-p*span;if(y<120||y>765)continue;const x=BZ_X+(i%2?3:-3);
      if(i%3===0){ellipseDetail(x-3,y-11,2.2,4.5,'#4f3722');ellipseDetail(x+3,y-11,2.2,4.5,'#5c4129');ctx.fillStyle='#6d6946';ctx.fillRect(x-4,y-5,8,13);ctx.fillStyle='#8a865c';ctx.fillRect(x-3,y-3,6,8)}
      else{ellipseDetail(x-3,y,2.3,4.8,'#4f3722');ellipseDetail(x+3,y+3,2.3,4.8,'#5c4129');ellipseDetail(x-3,y+.5,1.4,1.8,'#77744b');ellipseDetail(x+3,y+3.5,1.4,1.8,'#77744b')}}
    if(b.halt>0){ctx.save();ctx.textAlign='center';ctx.font='bold 11px Georgia';ctx.fillStyle='#ff9a7a';ctx.globalAlpha=.6+.4*Math.sin(t*12);ctx.fillText('KOLUMNA STOI',BZ_X+70,by+BZ_RIVER+18);ctx.restore()}}
}
function drawBzuraMarks(){
  for(const e of foes){
    if(e.role==='strafer'&&e.hp>0){const warn=e.phase==='warn';ctx.save();ctx.strokeStyle='#ff5a3c';ctx.fillStyle='#ff5a3c';ctx.globalAlpha=warn?.3+.5*Math.abs(Math.sin(t*12)):.3;ctx.lineWidth=1.2;ctx.setLineDash?.([8,8]);
      ctx.beginPath();ctx.moveTo(0,e.y);ctx.lineTo(600,e.y);ctx.stroke();ctx.setLineDash?.([]);
      if(warn){const x=e.dir>0?6:594;ctx.beginPath();ctx.moveTo(x,e.y-10);ctx.lineTo(x,e.y+10);ctx.lineTo(x+e.dir*14,e.y);ctx.closePath();ctx.fill()}ctx.restore()}
    if(e.role==='bomber'&&e.hp>0&&e.phase==='dive'){ctx.save();ctx.strokeStyle='#ff5a3c';ctx.globalAlpha=.45;ctx.lineWidth=1.2;ctx.setLineDash?.([7,7]);ctx.beginPath();ctx.moveTo(e.x,e.y+22);ctx.lineTo(e.tx,e.ty);ctx.stroke();ctx.setLineDash?.([]);ctx.restore()}}
  for(const b of bzBombs){ctx.strokeStyle='#ff5a3c';ctx.globalAlpha=.9;ctx.lineWidth=2.2;ctx.beginPath();ctx.arc(b.x,b.y,46*(.45+.55*clamp(1-b.clock,0,1)),0,7);ctx.stroke();ctx.globalAlpha=1;ellipseDetail(b.x,b.y-b.clock*150,2+2*b.clock,4+4*b.clock,'#1b1d17')}
}
const bzBoss=spawnBoss,bzTick=tickBoss,bzBattery=drawBattery;
spawnBoss=function(){if(stage===STAGE_BZURA)spawnCrossing();else bzBoss()};
tickBoss=function(b,dt){if(b.kind==='crossing')tickCrossing(b,dt);else bzTick(b,dt)};
drawBattery=function(b){if(b.kind!=='crossing')bzBattery(b)}; // drawn with the ground

// ---------- per-frame glue
const bzUpdate=update;
update=function(dt){
  bzUpdate(dt);
  if(stage!==STAGE_BZURA||state!=='play'||!player)return;
  tickBridgeBombs(dt);
  if(!boss&&!finale&&t>8&&t<41){strafeClock-=dt;if(strafeClock<=0){strafeClock=rand(4.6,6);spawnStrafer()}}
  // Nothing is dug in on the road or on the river.
  const by=BZ_BRIDGE_Y+bzTop();
  for(const g of ground){if(g.placedB)continue;g.placedB=true;if(Math.abs(g.x-BZ_X)<50)g.x+=g.x<BZ_X?-70:70;if(Math.abs(g.y-by)<BZ_RIVER+20)g.y=by-BZ_RIVER-40}
};
const bzBackground=background;
background=function(){bzBackground();if(state!=='play'||stage!==STAGE_BZURA)return;
  ctx.save();ctx.beginPath();ctx.rect(0,fieldTop(),W,800-fieldTop());ctx.clip();drawCrossing();ctx.restore()};
const bzDraw=draw;
draw=function(){
  bzDraw();
  if(state==='play'&&!paused&&player&&stage===STAGE_BZURA){
    ctx.save();ctx.beginPath();ctx.rect(0,fieldTop(),W,800-fieldTop());ctx.clip();drawBzuraMarks();ctx.restore();
    if(boss&&boss.kind==='crossing'){ctx.save();ctx.textAlign='right';ctx.font='10px monospace';ctx.fillStyle=boss.bridge>0?'#a7e0b0':'#f0a27d';ctx.fillText('MOST: '+'■'.repeat(boss.bridge)+'□'.repeat(BRIDGE_SPANS-boss.bridge),584,138);ctx.restore()}
    return}
  if(paused)return;
  if(state==='scoreentry'&&flightBossCleared&&stage===STAGE_BZURA){
    ctx.fillStyle='#101d18';ctx.fillRect(60,520,480,100);centerText('KAMPANIA 1939',545,13,'#b6c4a6');centerText('BZURA · 16 WRZEŚNIA',577,14,'#e7cc8b');centerText('Wszystkie etapy ukończone · ciąg dalszy nastąpi',605,14,'#b6c4a6')}
};
