'use strict';
// September 1939, stage VI and the last of the campaign: 17 September, the Soviet invasion.
// A PZL P.11c over the south-east of Poland, where the last Polish air units stood. On the way
// in: slow R-5 reconnaissance biplanes and I-16 / I-153 fighters. At the end three SB bombers
// in formation make runs over a small railway station (after Tarnowica Leśna): they fly down
// the track, bomb the station, go round and come again until they are shot down. The bar is
// what is left of the three; every run that reaches the station costs the station bonus.
// After it the campaign ends with the order to fly over to Romania.
// History and fiction: the invasion on 17 September, air fights with Soviet aircraft that day,
// a lone P.11 shooting down two of three SBs over the station at Tarnowica Leśna (pilot never
// identified) and the order to evacuate the air force to Romania are real. Three SBs downed by
// the player, their repeated runs, the bonus and every placement are arcade inventions; the
// ground is an invented layout in the spirit of the place.
const STAGE_KRESY=12.5,KR_TRACK=300,KR_STATION=[360,580],KR_SB_HP=20,KR_RUN_SPEED=74,KR_STATION_BONUS=700,KR_STATION_MAX=6;
let krBombs=[],krSent=0;
Object.assign(aircraftCatalog,{
  'sb':{name:'Tupolew SB',wingspanMeters:20.3,lengthMeters:12.6,art:'assets/sb-topdown-v1.png',service:'Soviet Union',verification:'Generated plan view of the type; drawn at 0.7x true scale so that a formation of three fits the screen'},
  'i-16':{name:'Polikarpow I-16',wingspanMeters:9.0,lengthMeters:6.1,art:'assets/i-16-topdown-v1.png',service:'Soviet Union',verification:'Generated plan view of the type; variant details are an artistic interpretation'},
  'i-153':{name:'Polikarpow I-153',wingspanMeters:10.0,lengthMeters:6.2,art:'assets/i-153-topdown-v1.png',service:'Soviet Union',verification:'Generated plan view of the type; variant details are an artistic interpretation'},
  'r-5':{name:'Polikarpow R-5',wingspanMeters:15.5,lengthMeters:10.6,art:'assets/r-5-topdown-v1.png',service:'Soviet Union',verification:'Generated plan view of the type; drawn at 0.8x true scale'}});
battles[STAGE_KRESY-1]={id:'kresy-1939',date:'1939-09-17',player:'pzl-p11c',boss:'sb-flight',finale:'Stacja na Pokuciu',bossEntrySeconds:45,
  balance:{bossHealth:100,bombDamage:0,weakpointDamage:0,targetBossSeconds:[30,60]}};
STAGE_INFO[STAGE_KRESY]={roman:'VI',title:'KRESY',date:'17 WRZEŚNIA 1939',sub:'NAJAZD SOWIECKI · STACJA NA POKUCIU'};
ZONES_1920[STAGE_KRESY]=[[0,'PODGÓRZE KARPAT','LASY · WIEŚ · CERKIEW'],[16,'POKUCIE','POLA I SADY'],[34,'TARNOWICA LEŚNA','STACJA KOLEJOWA · SCENERIA INSPIROWANA MIEJSCEM']];
scenes1920[STAGE_KRESY]=paintedScene('assets/kresy-station-v1.jpg',-150,null);
const sbArt=artSprite(aircraftCatalog['sb'].art),i16Art=artSprite(aircraftCatalog['i-16'].art),i153Art=artSprite(aircraftCatalog['i-153'].art),r5Art=artSprite(aircraftCatalog['r-5'].art);
const krFoe=spriteSources.foe;
spriteSources.foe=()=>stage===STAGE_KRESY&&i16Art.sprite?[i16Art.sprite,aircraftPixelSpan('i-16')]:krFoe();
spriteSources.i153=()=>i153Art.sprite?[i153Art.sprite,aircraftPixelSpan('i-153')]:spriteSources.foe();
spriteSources.r5=()=>r5Art.sprite?[r5Art.sprite,aircraftPixelSpan('r-5')*.8]:spriteSources.foe();
spriteSources.sb=()=>sbArt.sprite?[sbArt.sprite,aircraftPixelSpan('sb')*.7]:spriteSources.foe();

// ---------- stage order: Bzura -> Kresy, the last stage of the campaign
CAMPAIGNS[1].sub='KRAKÓW → WARSZAWA → RADOMSKO → BRZESKO → BZURA → KRESY';
const krNext=nextStageId;
nextStageId=function(n){return n===STAGE_BZURA?STAGE_KRESY:krNext(n)};
const krAdvance=advanceStage;
advanceStage=function(){
  if(stage!==STAGE_BZURA)return krAdvance();
  beginVictoryFlight(()=>{state='play';startStage(STAGE_KRESY)});return true;
};
const krStage=startStage;
startStage=function(n){
  krStage(n);krBombs=[];if(n!==STAGE_KRESY)return;
  hull=Math.min(100,hull+40);
  label(300,520,'PZL P.11c · 17 WRZEŚNIA 1939');statusEl.textContent='KRESY 1939 · Czerwone gwiazdy od wschodu: zwiad R-5, myśliwce I-16 i I-153, na koniec trzy SB nad stacją';
};
// Every other wave is I-153 biplanes; now and then a pair of slow R-5s comes in among them.
const krWave=spawnWave;
spawnWave=function(){
  const first=foes.length;krWave();if(stage!==STAGE_KRESY)return;krSent++;
  for(const e of foes.slice(first))if(!e.kind&&!e.role){if(krSent%2===0)e.chaika=true;else e.speed*=1.15;e.fire=Math.max(.6,e.fire*.75)}
  if(krSent%3===0&&!boss)spawnRecon();
};
function krTop(){const s=scenes1920[STAGE_KRESY];return H-s.height+Math.min(t,45)*s.speed}

// ---------- R-5 reconnaissance: slow, straight on, a rear gunner
function reconMove(e,dt){
  e.y+=58*dt;e.x=e.base+Math.sin(e.age*.9+e.phase)*36;e.gun-=dt;
  if(e.gun<=0&&e.y>60&&e.y<720){e.gun=rand(1,1.6);const a=Math.atan2(player.y-e.y,player.x-e.x)+rand(-.1,.1);shots.push({x:e.x,y:e.y,vx:Math.cos(a)*160,vy:Math.sin(a)*160})}
  if(e.y>820){e.hp=0;e.y=-999}
}
function spawnRecon(){
  const id='krr'+krSent;groups[id]={remaining:2,missed:true};planesSent+=2;
  for(const x of [rand(120,250),rand(350,480)])foes.push({role:'recon',x,base:x,y:-60-rand(0,60),hp:4,age:0,fire:Infinity,group:id,speed:0,phase:rand(0,6),gun:rand(.6,1.4),move:reconMove});
}

// ---------- the SB flight
const SB_SLOTS=[[-78,-46],[0,0],[78,-46]];
const sbFlight=()=>boss&&boss.kind==='sbflight';
function sbMove(e,dt){
  const b=sbFlight()?boss:null;
  if(e.wait>0){e.wait-=dt;e.y=-150;return}
  e.y+=KR_RUN_SPEED*dt;e.x=KR_TRACK+e.slot[0]+Math.sin(e.age*.7)*14;e.base=e.x;
  // The bombs go down as the formation comes over the station.
  // Released well ahead, so the blasts land in front of the formation and never hide it.
  if(!e.dropped&&e.y>KR_STATION[0]-200){e.dropped=true;for(let j=0;j<2;j++)krBombs.push({x:e.x+rand(-12,12),y:e.y+200+j*60,clock:1+j*.2});bombWhistle(e.x,1.1,.035)}
  e.gun-=dt;if(e.gun<=0&&e.y>40&&e.y<760){e.gun=rand(1,1.5);const a=Math.atan2(player.y-e.y,player.x-e.x)+rand(-.06,.06);shots.push({x:e.x,y:e.y+20,vx:Math.cos(a)*170,vy:Math.sin(a)*170})}
  // Past the bottom: round again for another run.
  if(e.y>790){e.y=-150+e.slot[1];e.dropped=false;e.wait=2.2;if(b)b.runs++}
}
function spawnSbFlight(){
  boss={x:-500,y:0,hp:100,max:100,fire:1,aircraft:false,kind:'sbflight',name:'TRZY BOMBOWCE SB',reward:12000,age:0,runs:0,hits:0,escort:7};
  const id='krsb';groups[id]={remaining:3,missed:true};planesSent+=3;
  SB_SLOTS.forEach((slot,k)=>foes.push({role:'sb',slot,x:KR_TRACK+slot[0],base:KR_TRACK+slot[0],y:-120+slot[1],hp:KR_SB_HP,age:0,fire:Infinity,group:id,speed:0,gun:1+k*.4,dropped:false,wait:0,move:sbMove}));
  label(300,330,'TRZY SB NAD STACJĄ · ZESTRZEL WSZYSTKIE');sound(120,.6,'sawtooth');
}
function tickSbFlight(b,dt){
  b.age+=dt;const sbs=foes.filter(e=>e.role==='sb'&&e.hp>0);b.hp=100*sbs.reduce((s,e)=>s+e.hp,0)/(3*KR_SB_HP);
  b.escort-=dt;if(b.escort<=0&&typeof spawnEscorts==='function'){b.escortTurn=(b.escortTurn||0)+1;b.escort=b.escortTurn%3===0?14:8.5;if(foes.filter(e=>e.hp>0).length<10)spawnEscorts()}
  if(!sbs.length){const kept=Math.max(0,KR_STATION_MAX-b.hits),bonus=kept*KR_STATION_BONUS;score+=b.reward+bonus;boss=null;hazards=[];shots=[];
    finale={phase:'tally',age:0,rows:tallyRows()};label(300,200,'BOMBOWCE ZESTRZELONE +'+b.reward);label(300,230,bonus?'STACJA OCALAŁA +'+bonus:'STACJA ZNISZCZONA','#a7e0b0')}
}
function tickKrBombs(dt){
  for(const bm of krBombs){bm.clock-=dt;if(bm.clock>0)continue;bm.done=true;
    groundBlast=true;explode(bm.x,bm.y,36,'ground');groundBlast=false;shake=Math.max(shake,5);blastRings.push({x:bm.x,y:bm.y,r:6,life:.45});
    if(sbFlight()&&Math.abs(bm.x-KR_TRACK)<110&&bm.y>KR_STATION[0]&&bm.y<KR_STATION[1]){boss.hits++;boss.scars=(boss.scars||[]).concat([{x:bm.x,y:bm.y}]);label(bm.x+60,bm.y,'STACJA TRAFIONA','#ff9a7a')}
    if(evade<=0&&!finale&&Math.hypot(bm.x-player.x,bm.y-player.y)<42)hurt()}
  krBombs=krBombs.filter(bm=>!bm.done);
}
const krDownFoe=downFoe;
downFoe=function(e){krDownFoe(e);
  if(e.role==='recon'){score+=200*(double>0?2:1);label(e.x,e.y,'R-5 +300','#ffba70')}
  if(e.role==='sb'){score+=1500*(double>0?2:1);label(e.x,e.y,'SB ZESTRZELONY +1500','#ffba70');item(e.x,e.y,'repair')}};
const krDrawFoe=drawFoe;
drawFoe=function(e){
  if(stage===STAGE_KRESY){
    if(e.role==='sb'){if(e.wait>0)return;const b=bakedFor('sb');if(b){drawBaked(b,e.x,e.y,Math.PI,{flash:e.flash>0?.75:0,shadow:[16,24]});return}}
    if(e.role==='recon'){const b=bakedFor('r5');if(b){drawBaked(b,e.x,e.y,Math.PI,{flash:e.flash>0?.75:0,shadow:[10,15],prop:9});return}}
    if(e.chaika){const b=bakedFor('i153');if(b){drawBaked(b,e.x,e.y,Math.PI,{flash:e.flash>0?.75:0,shadow:[8,12],prop:9});return}}}
  krDrawFoe(e);
};
function drawKrMarks(){
  for(const bm of krBombs){ctx.strokeStyle='#ff5a3c';ctx.globalAlpha=.9;ctx.lineWidth=2;ctx.beginPath();ctx.arc(bm.x,bm.y,38*(.45+.55*clamp(1-bm.clock,0,1)),0,7);ctx.stroke();ctx.globalAlpha=1;ellipseDetail(bm.x,bm.y-bm.clock*150,2+2*bm.clock,4+4*bm.clock,'#1b1d17')}
}
function drawStationScars(){
  if(stage!==STAGE_KRESY||!sbFlight()||!boss.scars)return;for(const s of boss.scars){ellipseDetail(s.x,s.y,13,9,'#14110cbb');drawBlob(BLOB.smoke,s.x+3,s.y-8,12,.5)}
}
const krBoss=spawnBoss,krTick=tickBoss,krBattery=drawBattery;
spawnBoss=function(){if(stage===STAGE_KRESY)spawnSbFlight();else krBoss()};
tickBoss=function(b,dt){if(b.kind==='sbflight')tickSbFlight(b,dt);else krTick(b,dt)};
drawBattery=function(b){if(b.kind!=='sbflight')krBattery(b)};

// ---------- per-frame glue
const krUpdate=update;
update=function(dt){
  krUpdate(dt);
  if(stage!==STAGE_KRESY||state!=='play'||!player)return;
  tickKrBombs(dt);
  for(const g of ground){if(g.placedKr)continue;g.placedKr=true;if(Math.abs(g.x-KR_TRACK)<110)g.x+=g.x<KR_TRACK?-130:130}
};
const krBackground=background;
background=function(){krBackground();if(state!=='play'||stage!==STAGE_KRESY)return;ctx.save();ctx.beginPath();ctx.rect(0,fieldTop(),W,800-fieldTop());ctx.clip();drawStationScars();ctx.restore()};
const krDraw=draw;
draw=function(){
  krDraw();
  if(state==='play'&&!paused&&player&&stage===STAGE_KRESY){
    ctx.save();ctx.beginPath();ctx.rect(0,fieldTop(),W,800-fieldTop());ctx.clip();drawKrMarks();ctx.restore();
    if(sbFlight()){ctx.save();ctx.textAlign='right';ctx.font='10px monospace';const left=Math.max(0,KR_STATION_MAX-boss.hits);ctx.fillStyle=left===KR_STATION_MAX?'#a7e0b0':'#f0a27d';ctx.fillText('STACJA: '+'■'.repeat(left)+'□'.repeat(KR_STATION_MAX-left),584,152);ctx.restore()}
    return}
  if(paused)return;
  // The end of the campaign: the order to fly over to Romania.
  if(state==='scoreentry'&&flightBossCleared&&stage===STAGE_KRESY){
    ctx.fillStyle='#101d18';ctx.fillRect(60,510,480,112);centerText('WOJNA OBRONNA 1939 · KAMPANIA UKOŃCZONA',536,13,'#b6c4a6');centerText('17 WRZEŚNIA · ROZKAZ: PRZELOT DO RUMUNII',566,14,'#e7cc8b');
    centerText('Polscy lotnicy walczyli dalej: we Francji i w Wielkiej Brytanii.',596,12,'#b6c4a6')}
};
