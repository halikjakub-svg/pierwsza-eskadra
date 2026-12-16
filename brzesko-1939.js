'use strict';
// September 1939, stage IV: Słotwina-Brzesko, 5 September. A PZL P.11c over the railway station
// where an evacuation train from Silesia stands at the platform. This is a defence stage:
// the raid is the enemy, the train is what must survive.
// On the way in: the town of Brzesko, the Okocim brewery, the Uszwica valley, with the usual
// fighters. At the station He 111s cross the train low from the side and drop a stick of bombs
// over the track (a dashed line warns where), and Ju 87s dive on single carriages. The bar is
// the raid still in the air; the fight is over when the raid is spent, shot down or gone.
// Every carriage still whole at the end is a bonus.
// History and fiction: the German raids on the Słotwina-Brzesko junction on 4 and 5 September
// 1939 and the bombing of an evacuation train full of civilians on 5 September, with some
// 200–300 dead, are real. No Polish fighter defended the station: the defence, the bonus and
// every placement are arcade inventions; the ground is an invented layout in the spirit of the place.
const STAGE_BRZESKO=11.25,BRZ_TRACK=338,BRZ_TRAIN_TOP=150,BRZ_TRAIN_LEN=430,BRZ_CARS=6,BRZ_RAID=14,BRZ_CAR_BONUS=900,BRZ_HE_HP=8,BRZ_STUKA_HP=5,BRZ_WARN=1.3;
let brzBombs=[],brzSent=0;
battles[STAGE_BRZESKO-1]={id:'brzesko-1939',date:'1939-09-05',player:'pzl-p11c',boss:'raid',finale:'Stacja Słotwina-Brzesko',bossEntrySeconds:45,
  balance:{bossHealth:100,bombDamage:0,weakpointDamage:0,targetBossSeconds:[35,60]}};
STAGE_INFO[STAGE_BRZESKO]={roman:'IV',title:'BRZESKO',date:'5 WRZEŚNIA 1939',sub:'STACJA SŁOTWINA · POCIĄG EWAKUACYJNY'};
STAGE_INFO[STAGE_BZURA].roman='V';
ZONES_1920[STAGE_BRZESKO]=[[0,'BOCHENIEC','WLOT NAD BRZESKO'],[5,'BRZESKO','RYNEK · KOŚCIÓŁ ŚW. JAKUBA'],[16,'OKOCIM','DOLINA USZWICY'],[34,'SŁOTWINA','STACJA KOLEJOWA · SCENERIA INSPIROWANA MIEJSCEM']];
scenes1920[STAGE_BRZESKO]=paintedScene('assets/brzesko-slotwina-v4.webp',-150,null);
const evacTrainArt=artSprite('assets/evacuation-train-topdown-v1.png');
const brzFoe=spriteSources.foe;
spriteSources.foe=()=>stage===STAGE_BRZESKO&&bf109Art.sprite?[bf109Art.sprite,aircraftPixelSpan('bf-109')]:brzFoe();

// ---------- stage order: Radomsko -> Brzesko -> Bzura
CAMPAIGNS[1].sub='KRAKÓW → WARSZAWA → RADOMSKO → BRZESKO → BZURA · PIĘĆ ETAPÓW';
const brzNext=nextStageId;
nextStageId=function(n){return n===STAGE_RADOMSKO?STAGE_BRZESKO:n===STAGE_BRZESKO?STAGE_BZURA:brzNext(n)};
const brzAdvance=advanceStage;
advanceStage=function(){
  if(stage!==STAGE_RADOMSKO&&stage!==STAGE_BRZESKO)return brzAdvance();
  const to=stage===STAGE_RADOMSKO?STAGE_BRZESKO:STAGE_BZURA;beginVictoryFlight(()=>{state='play';startStage(to)});return true;
};
const brzStage=startStage;
startStage=function(n){
  brzStage(n);brzBombs=[];if(n!==STAGE_BRZESKO)return;
  hull=Math.min(100,hull+40);
  label(300,520,'PZL P.11c · LOTNICTWO ARMII „KRAKÓW”');statusEl.textContent='BRZESKO 1939 · Broń stacji: Heinkle przelatują nad torem, Stukasy nurkują na wagony';
};
const brzWave=spawnWave;
spawnWave=function(){
  const first=foes.length;brzWave();if(stage!==STAGE_BRZESKO)return;
  for(const e of foes.slice(first))if(!e.kind){e.speed*=1.12;e.fire=Math.max(.6,e.fire*.75)}
};
function brzTop(){const s=scenes1920[STAGE_BRZESKO];return H-s.height+Math.min(t,45)*s.speed}
// Carriage k (0 is the locomotive) on screen, once the station has scrolled in.
const carY=k=>BRZ_TRAIN_TOP+(k+.5)*BRZ_TRAIN_LEN/BRZ_CARS;
const raidOn=()=>boss&&boss.kind==='raid';

// ---------- the raid
// The raid is counted from what is still in the air, so a plane gone any way at all (shot, rammed,
// caught in a bomb blast, flown off) is spent: the fight can never hang one plane short.
const raidAlive=()=>foes.filter(e=>(e.role==='level'||e.role==='diver')&&e.hp>0&&e.y>-900).length;
function raidResolved(){if(!raidOn())return;boss.done=boss.sent-raidAlive();boss.hp=Math.max(0,100*(1-boss.done/BRZ_RAID))}
function levelMove(e,dt){
  if(e.phase==='warn'){e.clock-=dt;if(e.clock<=0)e.phase='run';e.base=e.x;return}
  e.x+=e.dir*108*dt;e.base=e.x;
  // The stick goes down as the aircraft comes over the track: three bombs across it.
  // Each bomb leaves as the aircraft passes over its point and bursts behind it, never under it.
  if(e.stick===undefined)e.stick=0;
  while(e.stick<3){const p=BRZ_TRACK+e.dir*(-45+e.stick*45);if(e.dir*(e.x-p)<0)break;brzBombs.push({x:p,y:e.y+rand(-8,8),clock:.6});if(e.stick===0)bombWhistle(BRZ_TRACK,.8,.04);e.stick++;e.dropped=true}
  e.gun-=dt;if(e.gun<=0&&e.x>30&&e.x<570){e.gun=rand(.9,1.4);const a=Math.atan2(player.y-e.y,player.x-e.x);shots.push({x:e.x,y:e.y,vx:Math.cos(a)*165,vy:Math.sin(a)*165})}
  if(e.dir>0?e.x>680:e.x<-80){e.hp=0;e.y=-999;raidResolved()}
}
function spawnLevel(){if(raidOn())boss.sent++;
  const id='brzhe'+(++brzSent),dir=brzSent%2?1:-1,k=Math.floor(rand(0,BRZ_CARS)),y=carY(k);groups[id]={remaining:1,missed:true};planesSent++;
  foes.push({role:'level',x:dir>0?-70:670,base:0,y,row:y,hp:BRZ_HE_HP,age:0,fire:Infinity,group:id,speed:0,dir,phase:'warn',clock:BRZ_WARN,gun:1,dropped:false,move:levelMove});
  noiseVoice({duration:BRZ_WARN,volume:.04,frequency:300,kind:'lowpass',pan:-dir*.8,rate:.9});
}
// The release point is always well inside the view, below the top bar, so the Stuka can be seen
// and shot before it lets go: for the front carriages it comes lower, closer over its target.
const BRZ_RELEASE_MIN=210,diveRelease=e=>Math.min(e.ty-40,Math.max(e.ty-170,BRZ_RELEASE_MIN));
function diveMove(e,dt){
  if(e.phase==='dive'){const d=Math.hypot(e.tx-e.x,e.ty-e.y)||1;e.v=Math.min(e.flank?150:225,e.v+80*dt);e.x+=(e.tx-e.x)/d*e.v*dt;e.y+=(e.ty-e.y)/d*e.v*dt;
    if(e.flank?d<70:e.y>=diveRelease(e)){e.phase='out';e.side=e.x<BRZ_TRACK?-1:1;brzBombs.push({x:e.tx,y:e.ty,clock:1});bombWhistle(e.tx,1,.045)}}
  else{e.x+=e.side*230*dt;e.y-=70*dt;if(e.x<-60||e.x>660){e.hp=0;e.y=-999;raidResolved()}
    e.gun-=dt;if(e.gun<=0&&e.rounds>0&&e.x>30&&e.x<570){e.gun=.14;e.rounds--;const a=Math.atan2(player.y-e.y,player.x-e.x)+rand(-.08,.08);shots.push({x:e.x,y:e.y,vx:Math.cos(a)*175,vy:Math.sin(a)*175})}}
  e.base=e.x;
}
function spawnDive(){if(raidOn())boss.sent++;
  const id='brzju'+(++brzSent),k=Math.floor(rand(0,BRZ_CARS)),ty0=carY(k),
    // over the front carriages a dive from straight above would happen behind the top bar: those come in from the side
    side=ty0-170<BRZ_RELEASE_MIN,x=side?(Math.random()<.5?-50:650):rand(70,530),y0=side?Math.max(110,ty0-230):-60;groups[id]={remaining:1,missed:true};planesSent++;
  foes.push({role:'diver',x,base:x,y:y0,hp:BRZ_STUKA_HP,age:0,fire:Infinity,group:id,speed:0,phase:'dive',v:115,tx:BRZ_TRACK+rand(-6,6),ty:ty0+rand(-10,10),side:1,flank:side,gun:.25,rounds:3,move:diveMove});
  if(typeof stukaSiren==='function')stukaSiren(x);
}
function spawnRaid(){
  boss={x:-500,y:0,hp:100,max:100,fire:1,aircraft:false,kind:'raid',name:'NALOT NA STACJĘ',reward:9000,age:0,done:0,sent:0,clock:1.5,
    cars:Array.from({length:BRZ_CARS},()=>({hp:2,fire:0})),scars:[]};
  label(300,330,'BROŃ POCIĄGU · NALOT NADCIĄGA');sound(120,.6,'sawtooth');
}
function tickRaid(b,dt){
  b.age+=dt;b.clock-=dt;
  if(b.sent<BRZ_RAID&&b.clock<=0){const k=b.sent+1;(k%4===1||k%4===0?spawnDive:spawnLevel)();b.clock=k%4===0?4.4:k%4===2?1.6:2.0}
  raidResolved();
  if(b.done>=BRZ_RAID){const whole=b.cars.filter(c=>c.hp===2).length,bonus=whole*BRZ_CAR_BONUS;score+=b.reward+bonus;boss=null;hazards=[];shots=[];
    finale={phase:'tally',age:0,rows:tallyRows()};label(300,200,'NALOT ODPARTY +'+b.reward);label(300,230,whole?'CAŁE WAGONY: '+whole+' · +'+bonus:'POCIĄG ROZBITY','#a7e0b0')}
}
function tickBrzBombs(dt){
  for(const bm of brzBombs){bm.clock-=dt;if(bm.clock>0)continue;bm.done=true;
    groundBlast=true;explode(bm.x,bm.y,38,'ground');groundBlast=false;shake=Math.max(shake,6);blastRings.push({x:bm.x,y:bm.y,r:6,life:.45});
    if(raidOn()){const b=boss;b.scars.push({x:bm.x,y:bm.y});
      if(Math.abs(bm.x-BRZ_TRACK)<24&&bm.y>BRZ_TRAIN_TOP-10&&bm.y<BRZ_TRAIN_TOP+BRZ_TRAIN_LEN+10){const k=clamp(Math.floor((bm.y-BRZ_TRAIN_TOP)/(BRZ_TRAIN_LEN/BRZ_CARS)),0,BRZ_CARS-1),c=b.cars[k];
        if(c.hp>0){c.hp--;c.fire=1;label(BRZ_TRACK+90,bm.y,c.hp>0?(k?'WAGON TRAFIONY':'PAROWÓZ TRAFIONY'):(k?'WAGON W OGNIU':'PAROWÓZ W OGNIU'),'#ff9a7a')}}}
    if(evade<=0&&!finale&&Math.hypot(bm.x-player.x,bm.y-player.y)<44)hurt()}
  brzBombs=brzBombs.filter(bm=>!bm.done);
}
const brzDownFoe=downFoe;
downFoe=function(e){brzDownFoe(e);
  if(e.role==='level'){score+=500*(double>0?2:1);label(clamp(e.x,70,530),e.y,e.dropped?'HEINKEL +600':'HEINKEL PRZED ZRZUTEM +600','#ffba70');if(brzSent%4===0)item(clamp(e.x,60,540),e.y,'repair');raidResolved()}
  if(e.role==='diver'){score+=300*(double>0?2:1);label(e.x,e.y,e.phase==='dive'?'STUKAS PRZED ZRZUTEM +400':'STUKAS +400','#ffba70');if(brzSent%5===0)item(e.x,e.y);raidResolved()}};
const brzDrawFoe=drawFoe;
drawFoe=function(e){
  if(e.role==='level'){if(e.phase==='warn')return;const b=bakedFor('he111');if(b){drawBaked(b,e.x,e.y,e.dir>0?Math.PI/2:-Math.PI/2,{flash:e.flash>0?.75:0,shadow:[14,20]});return}}
  if(e.role==='diver'){const b=bakedFor('stuka');if(b){const out=e.phase==='out';drawBaked(b,e.x,e.y,out?e.side*Math.PI*.6:Math.PI-Math.atan2(e.tx-e.x,e.ty-e.y),{flash:e.flash>0?.75:0,shadow:[12,17]});return}}
  brzDrawFoe(e);
};

// ---------- the train at the platform
function drawTrain(){
  if(stage!==STAGE_BRZESKO)return;const top=brzTop(); // the train scrolls in with the station and stands still from t=45
  const approach=typeof scoutStill!=='undefined'&&!scoutStill&&!raidOn()?44*clamp((45-t)/10,0,1)**2:0;
  const dy=Math.min(0,top-(H-scenes1920[STAGE_BRZESKO].height+45*scenes1920[STAGE_BRZESKO].speed)),y0=BRZ_TRAIN_TOP+dy+approach;if(y0+BRZ_TRAIN_LEN<86)return;
  const s=evacTrainArt.sprite,b=raidOn()?boss:null,cars=b?b.cars:null,seg=BRZ_TRAIN_LEN/BRZ_CARS;
  if(b)for(const sc of b.scars){ellipseDetail(sc.x,sc.y+dy,12,8,'#14110cbb')}
  if(s){const w=BRZ_TRAIN_LEN*s.w/s.h;ctx.globalAlpha=.35;ctx.fillStyle='#000';ctx.fillRect(BRZ_TRACK-w/2+6,y0+8,w,BRZ_TRAIN_LEN);ctx.globalAlpha=1;ctx.drawImage(s.image,BRZ_TRACK-w/2,y0,w,BRZ_TRAIN_LEN)}
  else for(let k=0;k<BRZ_CARS;k++){ctx.fillStyle=k?'#3f5a3c':'#22201c';ctx.fillRect(BRZ_TRACK-11,y0+k*seg+3,22,seg-6);ctx.fillStyle=k?'#8d918a':'#3a3732';ctx.fillRect(BRZ_TRACK-8,y0+k*seg+6,16,seg-12)}
  if(cars)cars.forEach((c,k)=>{if(c.hp===2)return;const cy=y0+(k+.5)*seg;
    ctx.fillStyle=c.hp===0?'rgba(20,14,10,.72)':'rgba(30,20,12,.45)';ctx.fillRect(BRZ_TRACK-12,cy-seg/2+4,24,seg-8);
    if(c.hp===0){const f=.6+.4*Math.sin(t*14+k*2);ctx.fillStyle='rgba(255,140,40,'+(.55*f)+')';ctx.beginPath();ctx.ellipse(BRZ_TRACK,cy,9,seg*.3,0,0,7);ctx.fill()}
    drawBlob(BLOB.smoke,BRZ_TRACK+4,cy-10,c.hp===0?20:12,c.hp===0?.75:.5)});
}
function drawBrzMarks(){
  for(const e of foes){
    if(e.role==='level'&&e.hp>0&&!e.dropped){const warn=e.phase==='warn';ctx.save();ctx.strokeStyle='#ff5a3c';ctx.fillStyle='#ff5a3c';ctx.globalAlpha=warn?.3+.5*Math.abs(Math.sin(t*12)):.3;ctx.lineWidth=1.2;ctx.setLineDash?.([8,8]);
      ctx.beginPath();ctx.moveTo(0,e.y);ctx.lineTo(600,e.y);ctx.stroke();ctx.setLineDash?.([]);
      if(warn){const x=e.dir>0?6:594;ctx.beginPath();ctx.moveTo(x,e.y-10);ctx.lineTo(x,e.y+10);ctx.lineTo(x+e.dir*14,e.y);ctx.closePath();ctx.fill()}ctx.restore()}
    if(e.role==='diver'&&e.hp>0&&e.phase==='dive'){ctx.save();ctx.strokeStyle='#ff5a3c';ctx.globalAlpha=.45;ctx.lineWidth=1.2;ctx.setLineDash?.([7,7]);ctx.beginPath();ctx.moveTo(e.x,e.y+22);ctx.lineTo(e.tx,e.ty);ctx.stroke();ctx.setLineDash?.([]);
      // the carriage it is diving on: a pulsing ring from the moment the dive begins, even before the Stuka is in sight
      ctx.globalAlpha=.45+.4*Math.abs(Math.sin(t*9));ctx.lineWidth=2;ctx.beginPath();ctx.arc(e.tx,e.ty,30,0,7);ctx.stroke();
      if(e.y<(clearHud()?-10:90)){ctx.fillStyle='#ff5a3c';ctx.beginPath();ctx.moveTo(e.x,96);ctx.lineTo(e.x-9,110);ctx.lineTo(e.x+9,110);ctx.closePath();ctx.fill()}ctx.restore()}}
  for(const bm of brzBombs){ctx.strokeStyle='#ff5a3c';ctx.globalAlpha=.9;ctx.lineWidth=2;ctx.beginPath();ctx.arc(bm.x,bm.y,40*(.45+.55*clamp(1-bm.clock,0,1)),0,7);ctx.stroke();ctx.globalAlpha=1;ellipseDetail(bm.x,bm.y-bm.clock*150,2+2*bm.clock,4+4*bm.clock,'#1b1d17')}
}
const brzBoss=spawnBoss,brzTick=tickBoss,brzBattery=drawBattery;
spawnBoss=function(){if(stage===STAGE_BRZESKO)spawnRaid();else brzBoss()};
tickBoss=function(b,dt){if(b.kind==='raid')tickRaid(b,dt);else brzTick(b,dt)};
drawBattery=function(b){if(b.kind!=='raid')brzBattery(b)}; // drawn with the ground

// ---------- per-frame glue
const brzUpdate=update;
update=function(dt){
  brzUpdate(dt);
  if(stage!==STAGE_BRZESKO||state!=='play'||!player)return;
  tickBrzBombs(dt);
  // Nothing is dug in on the track or the platform.
  for(const g of ground){if(g.placedBr)continue;g.placedBr=true;if(Math.abs(g.x-BRZ_TRACK)<110)g.x+=g.x<BRZ_TRACK?-130:120}
};
const brzBackground=background;
background=function(){brzBackground();if(state!=='play'||stage!==STAGE_BRZESKO)return;
  ctx.save();ctx.beginPath();ctx.rect(0,fieldTop(),W,800-fieldTop());ctx.clip();
  if(scenes1920[stage].ready&&typeof scoutStill!=='undefined'&&!scoutStill){
    const y=brzTop()+954;
    if(y>70&&y<890)for(let i=0;i<16;i++){
      const k=(i/16+t*.31)%1;
      drawBlob(BLOB.smoke,452+54*k+5*k*Math.sin(t*2+k*8),y-84*k,6+24*k,.31*(1-k));
    }
  }
  drawTrain();ctx.restore()};
const brzDraw=draw;
draw=function(){
  brzDraw();
  if(state==='play'&&!paused&&player&&stage===STAGE_BRZESKO){
    ctx.save();ctx.beginPath();ctx.rect(0,fieldTop(),W,800-fieldTop());ctx.clip();drawBrzMarks();ctx.restore();
    if(raidOn()){const c=boss.cars;ctx.save();ctx.textAlign='right';ctx.font='10px monospace';ctx.fillStyle=c.every(x=>x.hp===2)?'#a7e0b0':'#f0a27d';ctx.fillText('POCIĄG: '+c.map(x=>x.hp===2?'■':x.hp===1?'▣':'□').join(''),584,152);ctx.restore()}}
};
