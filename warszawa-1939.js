'use strict';
// September 1939, stage II: Warsaw, the afternoon of 1 September. A PZL P.11c of the Pursuit
// Brigade from the field strip at Zielonka against a raid coming in over Nieporęt. This stage
// is about what gets past: single He 111s push through on the way in, and every one that
// leaves the bottom of the screen bombs the city and is taken off the bonus for covering it.
// At the end a formation of five He 111s holds station while one at a time breaks out and
// dives for the city; a bomber that has left the formation takes double damage.
// A notch above Kraków: Bf 110s for escorts, tougher and quicker on the trigger.
// History and fiction: the Pursuit Brigade (Brygada Pościgowa), its field strips at Zielonka
// and Poniatów, the interception of He 111s escorted by Bf 110s near Nieporęt on 1 September
// are real. One aircraft against a whole raid, bombs under a P.11c, the break-out rule, the
// city bonus and every placement are arcade inventions; the ground is an invented layout.
const STAGE_WARSZAWA=9.5,HE_HP=86,HE_SLOTS=[[300,150],[185,192],[415,192],[75,238],[525,238]],BREAK_GAP=8,BREAK_WARN=1.3,BREAK_SPEED=165,BREAK_COST=800,RAID_COST=400,RAIDER_HP=10,WAW_BONUS=6000;
let wawCity=WAW_BONUS,raidClock=9,raidersSent=0,raidersThrough=0;
Object.assign(aircraftCatalog,{
  'he-111':{name:'Heinkel He 111',wingspanMeters:22.6,lengthMeters:16.4,art:'assets/he-111-topdown-v1.png',service:'Germany',verification:'Generated plan view of the type; drawn at 0.72x true scale so that a formation of five fits the screen'},
  'bf-110':{name:'Messerschmitt Bf 110',wingspanMeters:16.25,lengthMeters:12.1,art:'assets/bf-110-topdown-v1.png',service:'Germany',verification:'Generated plan view of the type; drawn at 0.7x true scale so that formations fit the screen'}});
battles[STAGE_WARSZAWA-1]={id:'warszawa-1939',date:'1939-09-01',player:'pzl-p11c',boss:'he-111',finale:'Warszawa',bossEntrySeconds:45,
  balance:{bossHealth:HE_HP*5,bombDamage:0,weakpointDamage:0,targetBossSeconds:[35,50]}};
STAGE_INFO[STAGE_WARSZAWA]={roman:'II',title:'WARSZAWA',date:'1 WRZEŚNIA 1939',sub:'BRYGADA POŚCIGOWA · WYPRAWA BOMBOWA NAD NIEPORĘTEM'};
ZONES_1920[STAGE_WARSZAWA]=[[0,'ZIELONKA','LOTNISKO POLOWE BRYGADY POŚCIGOWEJ'],[16,'NAREW · NIEPORĘT','MOST · FORT · PRZEDMIEŚCIA'],[34,'WARSZAWA','WISŁA · MOSTY · SCENERIA INSPIROWANA TERENEM']];
scenes1920[STAGE_WARSZAWA]=paintedScene('assets/warszawa-1939-v1.jpg',-150,null);
const he111Art=artSprite(aircraftCatalog['he-111'].art),bf110Art=artSprite(aircraftCatalog['bf-110'].art);
const wawFoe=spriteSources.foe;
spriteSources.foe=()=>stage===STAGE_WARSZAWA&&bf110Art.sprite?[bf110Art.sprite,aircraftPixelSpan('bf-110')*.7]:wawFoe();
spriteSources.he111=()=>he111Art.sprite?[he111Art.sprite,aircraftPixelSpan('he-111')*.72]:spriteSources.foe();

// ---------- stage order: Kraków -> Warszawa, and the campaign's row in the list
CAMPAIGNS[1].sub='KRAKÓW → WARSZAWA · DWA ETAPY';
const wawNext=nextStageId;
nextStageId=function(n){return n===STAGE_KRAKOW?STAGE_WARSZAWA:wawNext(n)};
const wawAdvance=advanceStage;
advanceStage=function(){
  if(stage!==STAGE_KRAKOW)return wawAdvance();
  beginVictoryFlight(()=>{state='play';startStage(STAGE_WARSZAWA)});return true;
};
const wawStage=startStage;
startStage=function(n){
  wawStage(n);if(n!==STAGE_WARSZAWA)return;
  wawCity=WAW_BONUS;raidClock=9;raidersThrough=0;hull=Math.min(100,hull+40);
  label(300,520,'PZL P.11c · BRYGADA POŚCIGOWA');statusEl.textContent='WARSZAWA 1939 · Nie przepuść Heinkli: każdy, który przejdzie, bombarduje miasto';
};
const wawWave=spawnWave;
spawnWave=function(){
  const first=foes.length;wawWave();if(stage!==STAGE_WARSZAWA)return;
  // Bf 110s: one more hit to bring down than the Stukas, and quicker on the trigger.
  for(const e of foes.slice(first))if(!e.kind){e.hp+=1;e.fire=Math.max(.55,e.fire*.72)}
};

// ---------- He 111s pushing through on the way in
function cityHit(x,y,cost,note){wawCity=Math.max(0,wawCity-cost);label(clamp(x,120,480),y,note+' −'+cost,'#ff9a7a')}
function raiderMove(e,dt){
  e.y+=e.speed*dt;e.x=e.base+Math.sin(e.age*.8)*16;
  if(e.y>770&&!e.through){e.through=true;raidersThrough++;cityHit(e.x,700,RAID_COST,'BOMBY NA WARSZAWĘ');bombWhistle(e.x,1.4,.04)}
}
function spawnRaider(){
  const id='raid'+(++raidersSent),x=rand(90,510);groups[id]={remaining:1,missed:true};planesSent++;
  foes.push({role:'raider',x,base:x,y:-70,hp:RAIDER_HP,age:0,fire:rand(1.2,2),group:id,speed:88,move:raiderMove});
}
const wawDownFoe=downFoe;
downFoe=function(e){wawDownFoe(e);if(e.role==='raider'){score+=500*(double>0?2:1);label(e.x,e.y,'HEINKEL +600','#ffba70');explode(e.x,e.y,40,'air');if(raidersSent%2===0)item(e.x,e.y,'ammo')}};
const wawDrawFoe=drawFoe;
drawFoe=function(e){
  const b=e.role==='raider'?bakedFor('he111'):null;if(!b){wawDrawFoe(e);return}
  drawBaked(b,e.x,e.y,Math.PI,{flash:e.flash>0?.75:0,shadow:[16,24]});
};

// ---------- boss: five He 111s, one at a time breaking out for the city
function spawnHeinkels(){
  const total=currentBattle.balance.bossHealth;
  // The boss record sits off-screen: the base game's single hit box must not swallow rounds.
  boss={x:-500,y:0,hp:total,max:total,fire:1,aircraft:true,kind:'heinkels',name:'WYPRAWA BOMBOWA',sprite:'he111',reward:10000,downLabel:'WYPRAWA ROZBITA',fallTime:3,age:0,breakClock:5,turn:0,broke:0,escortClock:14,
    planes:HE_SLOTS.map(([x,y],slot)=>({slot,x,y:y-340-slot*18,hp:HE_HP,flash:0,fire:1.4+slot*.5,burst:0,burstTick:0,smoke:0,mode:'form',clock:0,muzzle:0,bombed:false,wx:x,y0:0,inv:0}))};
  planesSent+=5;label(300,300,'WYPRAWA BOMBOWA · NIE PUŚĆ ICH NAD MIASTO');sound(120,.6,'sawtooth');
}
function heinkelDown(b,p){
  p.hp=0;const left=b.planes.filter(o=>o.hp>0).length;if(p.mode!=='form')b.breakClock=BREAK_GAP*.75;
  if(!left){b.x=p.x;b.y=p.y;b.hp=0;const saved=wawCity;bossDown();
    if(saved>0){score+=saved;label(300,250,'WARSZAWA OSŁONIONA +'+saved,'#a7e0b0')}else label(300,250,'BOMBY SPADŁY NA MIASTO','#f0a27d');return}
  explode(p.x,p.y,50,'air');burst(p.x,p.y,45);score+=2000*(double>0?2:1);label(p.x,p.y,'HEINKEL ZESTRZELONY +2000','#ffba70');item(p.x,p.y,left%2?'repair':'ammo');kills++;
  wrecks.push({x:p.x,y:p.y,vx:rand(-40,40),vy:80,rot:Math.PI,spin:rand(.8,1.8)*(Math.random()<.5?-1:1),age:0,life:1.9,smoke:0});
  if(typeof streakKill==='function')streakKill();
}
function heinkelHits(b){
  for(const s of bullets){if(s.y<-20)continue;
    for(const p of b.planes){if(p.hp<=0||p.y<70||Math.abs(s.x-p.x)>40||Math.abs(s.y-p.y)>26)continue;
      hitSpark(s.x,s.y);s.y=-100;p.hp-=p.mode==='break'?2:1;p.flash=.08;
      if(p.hp<=0)heinkelDown(b,p);break}
    if(!boss||boss.kind!=='heinkels'||boss.hp<=0)return}
  b.hp=b.planes.reduce((sum,p)=>sum+Math.max(0,p.hp),0);
}
function tickHeinkels(b,dt){
  b.age+=dt;const alive=b.planes.filter(p=>p.hp>0),rate=1+(5-alive.length)*.15,live=()=>shots.filter(s=>s.battery).length;
  if(b.age>3&&!alive.some(p=>p.mode!=='form')){b.breakClock-=dt;
    if(b.breakClock<=0){const ready=alive.filter(p=>p.y>100);
      if(ready.length){const p=ready[b.turn++%ready.length];p.mode='warn';p.clock=BREAK_WARN;label(clamp(p.x,130,470),p.y+58,'WYŁAMUJE SIĘ NA MIASTO · DOBIJ','#ff9a7a');sound(170,.35,'sawtooth',.04)}}}
  for(const p of alive){
    p.flash=Math.max(0,p.flash-dt);p.muzzle=Math.max(0,p.muzzle-dt);
    if(p.mode==='warn'){p.clock-=dt;if(p.clock<=0){p.mode='break';p.bombed=false;p.wx=p.x;p.y0=p.y}}
    if(p.mode==='break'){
      p.y+=BREAK_SPEED*dt;p.x=clamp(p.wx+Math.sin((p.y-p.y0)*.012)*46,50,550);
      if(p.y>560&&!p.bombed){p.bombed=true;b.broke++;cityHit(p.x,640,BREAK_COST,'BOMBY NA WARSZAWĘ');bombWhistle(p.x,1,.045);
        for(let i=0;i<3;i++)sticks.push({x:p.x+rand(-12,12),y:p.y+20,to:p.y+100+i*45,delay:i*.12,age:0})}
      if(p.y>850){p.mode='form';p.y=-150;p.x=HE_SLOTS[p.slot][0];b.breakClock=BREAK_GAP}
    }else{
      const steady=p.mode==='warn'?.2:1,[sx,sy]=HE_SLOTS[p.slot],tx=sx+Math.sin(b.age*.55+p.slot)*26*steady,ty=sy+Math.cos(b.age*.5+p.slot*2)*14*steady,dx=tx-p.x,dy=ty-p.y,dist=Math.hypot(dx,dy)||1,step=Math.min(dist,150*dt);
      p.x+=dx/dist*step;p.y+=dy/dist*step;
      // Dorsal gunners: short aimed bursts from the aircraft still in formation.
      if(p.mode==='form'){p.fire-=dt*rate;if(p.fire<=0&&p.y>80){p.fire=2.7;p.burst=2;p.burstTick=0}}
      if(p.burst>0){p.burstTick-=dt;if(p.burstTick<=0){p.burstTick=.13;p.burst--;if(live()<14){const a=Math.atan2(player.y-p.y,player.x-p.x)+rand(-.06,.06);shots.push({x:p.x,y:p.y+18,vx:Math.cos(a)*180,vy:Math.sin(a)*180,battery:true});p.muzzle=.07}}}
    }
    if(p.hp<HE_HP*.45){p.smoke-=dt;if(p.smoke<=0){p.smoke=.08;smokePuff(p.x+(p.slot%2?20:-20),p.y-4,6,1.4,.42)}}
    if(evade<=0&&Math.hypot(p.x-player.x,p.y-player.y)<38)hurt();
  }
  b.escortClock-=dt;if(b.escortClock<=0&&foes.length<3&&typeof spawnEscorts==='function'){b.escortClock=16;spawnEscorts()}
}
function drawHeinkels(b){
  const sprite=bakedFor('he111');
  for(const p of b.planes){if(p.hp<=0)continue;
    if(p.mode!=='form'){ // the way down to the city, and the mark of a bomber out of formation
      const hot=p.mode==='break';ctx.save();ctx.strokeStyle='#ff5a3c';ctx.globalAlpha=hot?.5:.25+.25*Math.sin(t*16);ctx.lineWidth=1.2;ctx.setLineDash?.([8,8]);
      ctx.beginPath();ctx.moveTo(p.x,p.y+34);ctx.lineTo(p.x,760);ctx.stroke();ctx.setLineDash?.([]);
      ctx.lineWidth=hot?2.6:1.8;ctx.globalAlpha=hot?.7+.3*Math.sin(t*18):.5+.4*Math.sin(t*16);ctx.beginPath();ctx.arc(p.x,p.y,50,0,7);ctx.stroke();
      if(hot){ctx.globalAlpha=1;ctx.textAlign='center';ctx.font='bold 10px monospace';ctx.fillStyle='#ffd0a8';ctx.fillText('×2',p.x+58,p.y+4)}
      ctx.restore()}
    if(sprite)drawBaked(sprite,p.x,p.y,Math.PI,{flash:p.flash>0?.7:0,shadow:[16,24]});else plane(p.x,p.y,true);
    if(p.muzzle>0)drawBlob(BLOB.flash,p.x,p.y+14,7,.9,true);
  }
}
const wawBoss=spawnBoss,wawTick=tickBoss,wawBattery=drawBattery;
spawnBoss=function(){if(stage===STAGE_WARSZAWA)spawnHeinkels();else wawBoss()};
tickBoss=function(b,dt){if(b.kind==='heinkels')tickHeinkels(b,dt);else wawTick(b,dt)};
drawBattery=function(b){if(b.kind==='heinkels')drawHeinkels(b);else wawBattery(b)};

// ---------- per-frame glue
const wawUpdate=update;
update=function(dt){
  if(stage===STAGE_WARSZAWA&&state==='play'&&player&&boss&&boss.kind==='heinkels')heinkelHits(boss);
  wawUpdate(dt);
  if(stage!==STAGE_WARSZAWA||state!=='play'||!player)return;
  if(!boss&&!finale&&t>8&&t<38){raidClock-=dt;if(raidClock<=0){raidClock=rand(6,7.5);spawnRaider()}}
};
const wawDraw=draw;
draw=function(){
  wawDraw();
  if(state==='play'&&!paused&&player&&stage===STAGE_WARSZAWA){
    ctx.save();
    // Where a raider on its way through will leave the screen.
    for(const e of foes){if(e.role!=='raider'||e.hp<=0||e.y<120||e.through)continue;const k=clamp((e.y-120)/650,0,1);
      ctx.fillStyle='#ff5a3c';ctx.globalAlpha=.25+.55*k*(.7+.3*Math.sin(t*12));ctx.beginPath();ctx.moveTo(e.x-9,744);ctx.lineTo(e.x+9,744);ctx.lineTo(e.x,756);ctx.closePath();ctx.fill()}
    ctx.globalAlpha=1;ctx.textAlign='right';ctx.font='10px monospace';ctx.fillStyle=wawCity>0?'#a7e0b0':'#f0a27d';ctx.fillText('WARSZAWA: PREMIA '+wawCity,584,138);
    ctx.restore();return}
  if(paused)return;
  if(state==='scoreentry'&&flightBossCleared&&stage===STAGE_WARSZAWA){
    ctx.fillStyle='#101d18';ctx.fillRect(60,520,480,100);centerText('KAMPANIA 1939',545,13,'#b6c4a6');centerText('WARSZAWA · 1 WRZEŚNIA',577,14,'#e7cc8b');centerText('Dwa etapy ukończone · ciąg dalszy nastąpi',605,14,'#b6c4a6')}
};
showCampaign();
statusEl.textContent='Kampanie: 1915–1920 (dziewięć etapów) i wrzesień 1939 (Kraków, Warszawa) · wybór na ekranie tytułowym';
