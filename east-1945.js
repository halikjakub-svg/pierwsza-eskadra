'use strict';
// "Legendy Wschodu": three bonus missions of the East campaign, opened together once Studzianki is
// done. Loaded after east-1942.js. Each one stands on a real place and a real event, and plays the
// legend that grew around it; the briefings tell the two apart.
// ★ WILCZY SZANIEC, I 1945. Hitler's headquarters in the Masurian forest, left and blown up as the
//   Red Army came. Bunkers hide under the trees and show only when the Jak flies close; a bomb
//   cracks one. At the end the last Ju 52s climb away from the forest strip, one with crates the
//   legend says were the Amber Room.
// ★ RIESE, IV 1945. Tunnels in the Owl Mountains, dug by prisoners for a purpose nobody knows.
//   Tunnel mouths take a bomb each; lights with no source jam the guns. At the end "Die Glocke",
//   the Bell of the legend, rises from a shaft: it can be hit only while it opens and glows.
// ★ ZŁOTY POCIĄG, V 1945. The train said to have vanished in a tunnel near Wałbrzych with gold.
//   It climbs the line up the screen towards the tunnel; bombs on the locomotive stop it.
const STAGE_WOLF=22.9375,STAGE_RIESE=22.96875,STAGE_GOLD=22.984375,BONUS_E=[STAGE_WOLF,STAGE_RIESE,STAGE_GOLD];
const isBonusE=()=>BONUS_E.includes(stage),SEE_R=150,LIGHT_JAM=1.4,TRACK_X=340,TUNNEL_Y=150;
let bunkers45=0,found45=0,bunkerClock=2,amberDown=false,escaped45=0,stopped45=0,aditClock=2,adits45=0,lights=[],lightClock=6,jamE=0,
  bell=null,train=null,flakClock=4,bellWaves=[];
EAST.push(...BONUS_E);
Object.assign(VEH_PTS,{bunker:600,adit:500,wagon:400});
for(const [n,id,date,fin] of [[STAGE_WOLF,'wilczy-szaniec-1945','1945-01-24','Wilczy Szaniec'],[STAGE_RIESE,'riese-1945','1945-04','Riese'],[STAGE_GOLD,'zloty-pociag-1945','1945-05','Złoty pociąg']])
  battles[n-1]={id,date,player:'jak-1',boss:'bonusE',finale:fin,bossEntrySeconds:45,balance:{bossHealth:100,bombDamage:0,weakpointDamage:0,targetBossSeconds:[35,60]}};
STAGE_INFO[STAGE_WOLF]={roman:'★',title:'WILCZY SZANIEC',date:'STYCZEŃ 1945',sub:'MISJA BONUSOWA · BUNKRY W LESIE · BURSZTYNOWA KOMNATA?'};
STAGE_INFO[STAGE_RIESE]={roman:'★',title:'RIESE',date:'KWIECIEŃ 1945',sub:'MISJA BONUSOWA · SZTOLNIE GÓR SOWICH · DZWON?'};
STAGE_INFO[STAGE_GOLD]={roman:'★',title:'ZŁOTY POCIĄG',date:'MAJ 1945',sub:'MISJA BONUSOWA · TUNEL POD WAŁBRZYCHEM · LEGENDA'};
ZONES_1920[STAGE_WOLF]=[[0,'PUSZCZA MAZURSKA','ŚNIEG I ŚWIERKI'],[16,'GIERŁOŻ','BUNKRY POD SIATKAMI'],[34,'WILCZY SZANIEC','HISTORIA I LEGENDA · SCENERIA WYMYŚLONA']];
ZONES_1920[STAGE_RIESE]=[[0,'GÓRY SOWIE','LAS I MGŁA'],[16,'SZTOLNIE','HAŁDY I WĄSKIE TORY'],[34,'SZYB','LEGENDA · SCENERIA WYMYŚLONA']];
ZONES_1920[STAGE_GOLD]=[[0,'DOLINA','KOPALNIE I HAŁDY'],[16,'LINIA KOLEJOWA','WAŁBRZYCH'],[34,'TUNEL','LEGENDA · SCENERIA WYMYŚLONA']];
scenes1920[STAGE_WOLF]=paintedScene('assets/wilczy-szaniec-1945-v1.jpg',-150,null);
scenes1920[STAGE_RIESE]=paintedScene('assets/riese-1945-v1.jpg',-150,null);
scenes1920[STAGE_GOLD]=paintedScene('assets/zloty-pociag-1945-v1.jpg',-150,null);

// ---------- the bonus missions join the East list once Studzianki is done; they open together
const eastC=CAMPAIGNS.find(c=>c.id==='1942');
if(eastC){eastC.bonus=BONUS_E;eastC.mapView=[14.8,46,46.5,56.3]}
const bonusKey=s=>'gunbus1915.bonus.'+s;
function bonusDone(s){try{return localStorage.getItem(bonusKey(s))==='1'}catch{return false}}
function bonusEInList(){
  if(!eastC||typeof campaignDone!=='function')return;const i=CAMPAIGNS.indexOf(eastC);
  if(campaignDone(i))for(const s of BONUS_E)if(!eastC.stages.includes(s))eastC.stages.push(s);
  if(typeof markCleared==='function'&&!markCleared.bonusESafe){const mc=markCleared,w=function(i,s){if(BONUS_E.includes(s))return;mc(i,s)};w.legendSafe=!!mc.legendSafe;w.bonusESafe=true;markCleared=w}
}
const e45Advance=advanceStage;
advanceStage=function(){if(isBonusE())return false;return e45Advance()};

// ================= Wilczy Szaniec
function spawnBunker(y){const flak=Math.random()<.35;bunkers45++;
  return addVehicle('bunker',rand(70,530),y??-40,0,0,{enemyE:false,armored:true,hp:2,seen:false,flak,fire:rand(1.5,2.5)})}
function wolfTick(dt){
  for(const v of vehicles){if(v.dead||v.kind!=='bunker')continue;
    if(!v.seen&&Math.hypot(v.x-player.x,v.y-player.y)<SEE_R){v.seen=true;found45++;score+=100;label(v.x,v.y-24,'BUNKIER POD SIATKĄ +100','#e8f2ff');sound(700,.08,'triangle',.03)}
    // a revealed flak bunker fires back
    if(v.seen&&v.flak&&v.y>60&&v.y<640){v.fire-=dt;if(v.fire<=0){v.fire=2.2;const a=Math.atan2(player.y-v.y,player.x-v.x);shots.push({x:v.x,y:v.y,vx:Math.cos(a)*170,vy:Math.sin(a)*170,ground:true});v.flash=.12}}}
  if(!boss&&!finale&&t<currentBattle.bossEntrySeconds-3){bunkerClock-=dt;if(bunkerClock<=0){bunkerClock=rand(2.6,3.6);spawnBunker()}}
}
function spawnEscape(x,amber){
  const e={role:'escE',group:newGroup44(1),x,y:845,hp:amber?10:7,age:0,fire:Infinity,speed:0,move:escapeMove,sprite:'ju52',amber:!!amber};
  if(amber&&boss)boss.crates=e;
  foes.push(e);planesSent++;return e;
}
function escapeMove(e,dt){
  e.y-=(e.amber?48:56)*dt;e.x+=Math.sin(e.age*.6)*10*dt;
  if(e.y<-70){escaped45++;label(e.x,40,e.amber?'SKRZYNIE ODLECIAŁY W NIEZNANE':'JU 52 UCIEKŁ','#ff9a7a');e.y=900;e.hp=0}
}
function spawnWolfBoss(){
  boss={x:-500,y:0,hp:100,max:100,fire:1,aircraft:false,kind:'bonusE',name:'OSTATNI LOT Z GIERŁOŻY',reward:7000,age:0,total:5,sent:0,clock:.5};
  label(300,330,'JU 52 STARTUJĄ Z LEŚNEGO LĄDOWISKA · JEDEN WIEZIE SKRZYNIE');sound(120,.6,'sawtooth');
}

// ================= Riese
function spawnAdit(){adits45++;return addVehicle('adit',rand(80,520),-40,0,0,{enemyE:false,armored:true,hp:2})}
function spawnLight(){lights.push({x:rand(60,540),y:-30,vx:rand(-40,40),vy:rand(60,90),age:0,r:rand(5,8)})}
function lightsTick(dt){
  for(const f of lights){f.age+=dt;f.x+=f.vx*dt+Math.sin(f.age*2.3)*40*dt;f.y+=f.vy*dt;
    // drawn to the aircraft once close; touching it jams the guns
    const dx=player.x-f.x,dy=player.y-f.y,d=Math.hypot(dx,dy);if(d<200){f.x+=dx/d*40*dt;f.y+=dy/d*30*dt}
    if(d<48&&jamE<=0){jamE=LIGHT_JAM;label(player.x,player.y-60,'KARABINY ZACIĘTE · ŚWIATŁO BEZ ŹRÓDŁA','#c8ffd8');sound(1300,.3,'sine',.03)}}
  lights=lights.filter(f=>f.y<860&&f.x>-60&&f.x<660);
}
function rieseTick(dt){
  lightsTick(dt);
  if(!boss&&!finale&&t<currentBattle.bossEntrySeconds-3){
    aditClock-=dt;if(aditClock<=0){aditClock=rand(3,4);spawnAdit()}
    lightClock-=dt;if(lightClock<=0){lightClock=rand(5,7);for(let i=0;i<3;i++)spawnLight();label(300,110,'ŚWIATŁA NAD GÓRAMI','#c8ffd8')}}
}
function spawnBell(){
  bell={x:300,y:330,rise:0,state:'closed',clock:3,hp:30,max:30,glow:0,pulse:0,flash:0};
  boss={x:-500,y:0,hp:100,max:100,fire:1,aircraft:false,kind:'bonusE',name:'DZWON · DIE GLOCKE',reward:9000,age:0};
  label(300,250,'Z SZYBU WYNURZA SIĘ DZWON · STRZELAJ, GDY SIĘ OTWIERA');sound(90,.9,'sine',.05);
}
function bellTick(b,dt){
  const g=bell;g.flash=Math.max(0,g.flash-dt);g.rise=Math.min(1,g.rise+dt*.5);g.clock-=dt;g.pulse+=dt;
  if(g.state==='closed'){// the hum: rings go out, and near the Bell the guns jam
    if(g.clock<=0){g.state='open';g.clock=2.6;sound(220,.4,'sine',.04)}
    if(Math.random()<dt*.9)bellWaves.push({r:30,age:0});
    if(Math.hypot(player.x-g.x,player.y-g.y)<170&&jamE<=0){jamE=1;label(player.x,player.y-60,'DZWON BUCZY · KARABINY ZACIĘTE','#c8ffd8')}}
  else{if(g.clock<=0){g.state='closed';g.clock=rand(3,3.8);for(let i=0;i<3;i++)spawnLight()}
    for(const u of bullets){if(Math.abs(u.x-g.x)<34&&Math.abs(u.y-g.y)<40){u.y=-999;g.hp--;g.flash=.08}}}
  for(const w of bellWaves){w.age+=dt;w.r+=150*dt;if(!w.hit&&Math.abs(Math.hypot(player.x-g.x,player.y-g.y)-w.r)<10&&g.rise>=1){w.hit=true;hurt()}}
  bellWaves=bellWaves.filter(w=>w.age<2.4);lightsTick(dt);
  b.hp=100*Math.max(0,g.hp)/g.max;if(g.hp<=0){burst(g.x,g.y,50);burst(g.x,g.y-20,30);label(g.x,g.y-60,'DZWON ZAMILKŁ','#c8ffd8');endBonus(b)}
}

// ================= the gold train
function spawnTrain(){
  train={y:900,speed:24,loco:6,max:6,stopped:false,gone:false,wagons:[{kind:'flak',hp:2,fire:2},{kind:'gold',hp:2,open:''},{kind:'gold',hp:2,open:''},{kind:'gold',hp:2,open:''}],flash:0,steam:[]};
  boss={x:-500,y:0,hp:100,max:100,fire:1,aircraft:false,kind:'bonusE',name:'ZŁOTY POCIĄG',reward:9000,age:0};
  if(ammo<8)ammo=8;label(300,330,'POCIĄG PANCERNY JEDZIE DO TUNELU · BOMBY NA PAROWÓZ');sound(110,.7,'sawtooth');
}
const wagonY=i=>train.y+46+i*46;
function trainTick(b,dt){
  const tr=train;tr.flash=Math.max(0,tr.flash-dt);
  if(!tr.stopped&&!tr.gone){tr.y-=tr.speed*dt;if(Math.random()<dt*6)tr.steam.push({x:TRACK_X+rand(-3,3),y:tr.y-15,age:0})}
  for(const s of tr.steam){s.age+=dt;s.y+=dt*30;s.x+=dt*12}tr.steam=tr.steam.filter(s=>s.age<1.6);
  // the guns scratch the locomotive; the flak wagon fires at the Jak
  for(const u of bullets){if(Math.abs(u.x-TRACK_X)<14&&Math.abs(u.y-tr.y)<26&&!tr.stopped){u.y=-999;tr.chip=(tr.chip||0)+1;if(tr.chip>=14){tr.chip=0;tr.loco--;tr.flash=.12}}}
  const f=tr.wagons[0];if(f.hp>0&&!tr.gone){f.fire-=dt;const y=wagonY(0);if(f.fire<=0&&y>60&&y<700){f.fire=1.7;const a=Math.atan2(player.y-y,player.x-TRACK_X);for(let i=0;i<2;i++)shots.push({x:TRACK_X,y,vx:Math.cos(a+(i-.5)*.1)*180,vy:Math.sin(a+(i-.5)*.1)*180,ground:true})}}
  if(tr.loco<=0&&!tr.stopped){tr.stopped=true;stopped45=1;burst(TRACK_X,tr.y,40);label(TRACK_X,tr.y-40,'PAROWÓZ STANĄŁ!','#ffe09a');b.endAt=b.age+3}
  if(!tr.stopped&&tr.y<TUNNEL_Y+10&&!tr.gone){tr.gone=true;label(300,TUNNEL_Y+60,'POCIĄG ZNIKNĄŁ W TUNELU · JAK W LEGENDZIE','#ff9a7a');b.endAt=b.age+2.5}
  if(tr.gone)tr.y-=tr.speed*dt;
  b.hp=100*Math.max(0,tr.loco)/tr.max;if(b.endAt!==undefined&&b.age>=b.endAt)endBonus(b);
}
function bombTrain(x,y,r){
  const tr=train;if(!tr||tr.gone)return;const reach=(r||60)+12;
  if(!tr.stopped&&Math.hypot(x-TRACK_X,y-tr.y)<reach){tr.loco-=2;tr.flash=.2;burst(TRACK_X,tr.y,18);if(tr.loco>0)label(TRACK_X,tr.y-30,'PAROWÓZ TRAFIONY · JESZCZE!','#ffe09a')}
  tr.wagons.forEach((w,i)=>{const wy=wagonY(i);if(w.hp<=0||Math.hypot(x-TRACK_X,y-wy)>reach)return;w.hp-=2;burst(TRACK_X,wy,14);
    if(w.hp<=0){if(w.kind==='flak'){score+=VEH_PTS.wagon;label(TRACK_X,wy-20,'WAGON PLOT ROZBITY +'+VEH_PTS.wagon,'#ffba70')}
      else{const what=['SKRZYNIE Z KAMIENIAMI','PUSTE SKRZYNIE','STARE AKTA I PAPIERY'][i%3];w.open=what;label(TRACK_X,wy-20,'WAGON ROZBITY: '+what,'#e8f2ff')}}});
}

// ================= the end of a bonus mission and its tally
function tickBonus(b,dt){
  b.age+=dt;
  if(stage===STAGE_WOLF){b.clock-=dt;if(b.sent<b.total&&b.clock<=0){b.clock=rand(1.6,2.4);spawnEscape(rand(140,460),b.sent===2);b.sent++}
    const up=foes.filter(e=>e.role==='escE'&&e.hp>0).length;b.hp=100*(b.total-b.sent+up)/b.total;if(b.sent>=b.total&&!up)endBonus(b)}
  else if(stage===STAGE_RIESE){if(bell)bellTick(b,dt)}
  else if(train)trainTick(b,dt);
}
function endBonus(b){
  if(finale)return;boss=null;hazards=[];shots=[];let rows=tallyRows(),bonus=0,head='LEGENDA SPRAWDZONA';
  // a rammed Ju 52 goes down without downFoe; one that got away is parked at y 900
  if(stage===STAGE_WOLF){if(b.crates&&b.crates.hp<=0&&b.crates.y<850)amberDown=true;const shot=5-escaped45;bonus=found45*150+shot*500;rows=rows.concat([['BUNKRY ODNALEZIONE ×'+found45,found45*150],['JU 52 ZATRZYMANE '+shot+' / 5',shot*500],['BURSZTYNOWA KOMNATA: '+(amberDown?'SKRZYNIE W JEZIORZE':'NIE WIADOMO GDZIE'),0]]);head='WILCZY SZANIEC OPUSZCZONY'}
  else if(stage===STAGE_RIESE){bonus=adits45Closed*300;rows=rows.concat([['SZTOLNIE ZASYPANE ×'+adits45Closed,bonus],['DZWON: NIGDY GO NIE ODNALEZIONO',0]]);head='GÓRY SOWIE MILCZĄ'}
  else{const st=!!(train&&train.stopped);bonus=st?5000:0;const opened=train?train.wagons.filter(w=>w.open).map(w=>w.open):[];
    rows=rows.concat([[st?'POCIĄG ZATRZYMANY PRZED TUNELEM':'POCIĄG ZNIKNĄŁ W TUNELU',bonus],['ZŁOTO W WAGONACH: '+(opened.length?'NIE ZNALEZIONO':'NIE SPRAWDZONO'),0]]);head=st?'ZŁOTY POCIĄG ZATRZYMANY':'LEGENDA TRWA'}
  score+=b.reward+bonus;finale={phase:'tally',age:0,rows};label(300,200,head+' +'+b.reward);
  try{localStorage.setItem(bonusKey(stage),'1')}catch{}
}
let adits45Closed=0;

// ================= hooks
function reset45E(){bunkers45=0;found45=0;bunkerClock=1.5;amberDown=false;escaped45=0;stopped45=0;aditClock=1.5;adits45=0;adits45Closed=0;lights=[];lightClock=5;jamE=0;bell=null;train=null;flakClock=4;bellWaves=[]}
const e45Stage=startStage;
startStage=function(n){
  e45Stage(n);if(!BONUS_E.includes(n))return;reset45E();
  ammo=n===STAGE_WOLF?6:n===STAGE_RIESE?6:5;
  if(n===STAGE_WOLF)for(let i=0;i<3;i++)spawnBunker(120+i*160);
  statusEl.textContent=({[STAGE_WOLF]:'Wilczy Szaniec 1945 · bunkry widać dopiero z bliska — leć nisko nad lasem, B kruszy beton',
    [STAGE_RIESE]:'Riese 1945 · B zasypuje sztolnie, światła zacinają karabiny — na końcu Dzwon, strzelaj, gdy się otwiera',
    [STAGE_GOLD]:'Złoty pociąg 1945 · pociąg jedzie do tunelu — bomby (B) na parowóz, zanim zniknie w górach'})[n];
};
const e45Start=start;
start=function(){reset45E();e45Start()};
const e45Update=update;
update=function(dt){
  e45Update(dt);
  if(!isBonusE()||state!=='play'||paused||(typeof briefing!=='undefined'&&briefing)||(typeof intro!=='undefined'&&intro))return;
  jamE=Math.max(0,jamE-dt);if(jamE>0)fireClock=Math.max(fireClock,.1);
  if(finale)return;
  if(stage===STAGE_WOLF)wolfTick(dt);
  if(stage===STAGE_RIESE&&!bell)rieseTick(dt);
  if(stage===STAGE_GOLD&&!boss&&t<currentBattle.bossEntrySeconds-3){flakClock-=dt;if(flakClock<=0){flakClock=rand(4,6);addVehicle('flak',rand(70,530),-40,0,0,{})}}
};
const e45Detonate=detonate;
detonate=function(x,y,radius,damageBoss,source){
  // what a bomb does to the bonus targets is settled here, before the East rules see them
  if(isBonusE()){for(const v of vehicles)if(!v.dead&&(v.kind==='bunker'||v.kind==='adit')&&Math.hypot(v.x-x,v.y-y)<(radius||60)+10){v.hp=0;vehicleDown(v,'bomb')}
    if(stage===STAGE_GOLD)bombTrain(x,y,radius)}
  e45Detonate(x,y,radius,damageBoss,source);
};
const e45VehDown=vehicleDown;
vehicleDown=function(v,how){
  if(v.kind==='bunker'||v.kind==='adit'){if(v.dead)return;v.dead=true;const pts=VEH_PTS[v.kind];score+=pts*(double>0?2:1);burst(v.x,v.y,22);wrecks44.push({x:v.x,y:v.y,age:0,kind:v.kind});
    if(v.kind==='adit')adits45Closed++;else if(!v.seen){v.seen=true;found45++}
    label(v.x,v.y-18,(v.kind==='adit'?'SZTOLNIA ZASYPANA':'BUNKIER ZNISZCZONY')+' +'+pts,'#ffba70');return}
  e45VehDown(v,how);
};
const e45Down=downFoe;
downFoe=function(e){e45Down(e);if(e.role==='escE'){score+=500;if(e.amber){amberDown=true;label(e.x,e.y,'JU 52 ZE SKRZYNIAMI SPADA DO JEZIORA +500','#ffe09a')}else label(e.x,e.y,'JU 52 ZESTRZELONY +500','#ffba70')}};
const e45Boss=spawnBoss,e45Tick=tickBoss,e45Battery=drawBattery;
spawnBoss=function(){if(!isBonusE()){e45Boss();return}if(stage===STAGE_WOLF)spawnWolfBoss();else if(stage===STAGE_RIESE)spawnBell();else spawnTrain()};
tickBoss=function(b,dt){if(b.kind==='bonusE')tickBonus(b,dt);else e45Tick(b,dt)};
drawBattery=function(b){if(b.kind!=='bonusE')e45Battery(b)};
const e45DrawFoe=drawFoe;
drawFoe=function(e){if(e.role==='escE'){const b=bakedFor('ju52');if(b){drawBaked(b,e.x,e.y,0,{flash:e.flash>0?.75:0,shadow:[12,18],prop:9});
  if(e.amber){ctx.font='bold 10px Georgia';ctx.textAlign='center';ctx.fillStyle='#ffd36e';ctx.fillText('SKRZYNIE?',e.x,e.y+52)}return}}e45DrawFoe(e)};

// ---------- drawing
const e45DrawVehicle=drawVehicle;
drawVehicle=function(v){
  if(v.kind==='bunker'){const d=Math.hypot(v.x-player.x,v.y-player.y),a=v.seen?1:clamp(1-(d-SEE_R)/110,.12,1);ctx.save();ctx.globalAlpha=a;ctx.translate(v.x,v.y);
    ctx.fillStyle='rgba(0,0,0,.35)';ctx.fillRect(-13,-9,30,24);ctx.fillStyle=v.flash>0?'#eee':'#8d8f88';ctx.strokeStyle='#2a2b27';ctx.lineWidth=1.5;ctx.fillRect(-15,-12,30,24);ctx.strokeRect(-15,-12,30,24);
    ctx.fillStyle='#3e403a';ctx.fillRect(-9,-3,18,4);if(!v.seen){ctx.strokeStyle='rgba(60,80,55,.8)';for(let i=-14;i<15;i+=5){ctx.beginPath();ctx.moveTo(i,-13);ctx.lineTo(i+6,13);ctx.stroke()}}
    if(v.flak&&v.seen){ctx.fillStyle='#2a2b27';ctx.fillRect(-1.5,-20,3,10)}ctx.restore();return}
  if(v.kind==='adit'){drawAditE(v);return}
  e45DrawVehicle(v);
};
// camouflage blotches on an armoured plate, the same each frame
function camoE(x,y,w,h,seed){ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();
  for(let i=0;i<7;i++){const r=Math.sin(seed*12.9+i*78.2)*43758.5,q=r-Math.floor(r),q2=(r*7.3)-Math.floor(r*7.3);
    ctx.fillStyle=i%3===0?'#6e5a3a':i%3===1?'#2f3527':'#7c7b55';ctx.beginPath();ctx.ellipse(x+q*w,y+q2*h,4+q*5,6+q2*6,q*3,0,7);ctx.fill()}ctx.restore()}
function plateE(x,y,w,h,base,seed,dead){ctx.fillStyle=dead?'#2b2824':base;ctx.strokeStyle='#14130f';ctx.lineWidth=1.5;ctx.fillRect(x,y,w,h);if(!dead)camoE(x,y,w,h,seed);ctx.strokeRect(x,y,w,h);
  ctx.fillStyle='rgba(15,15,12,.7)';for(let yy=y+4;yy<y+h;yy+=6){ctx.fillRect(x+2,yy,1.4,1.4);ctx.fillRect(x+w-3.4,yy,1.4,1.4)}}
// the stone portal the line runs into, towers either side and blossom in the trees, as in the briefing film
function drawTunnelE(){
  const x=TRACK_X,y=TUNNEL_Y;
  ctx.fillStyle='#3f4a2e';ctx.beginPath();ctx.ellipse(x,y-26,120,44,0,0,7);ctx.fill();ctx.fillStyle='#5a5a4e';ctx.beginPath();ctx.ellipse(x,y-20,92,30,0,0,7);ctx.fill();
  ctx.fillStyle='rgba(0,0,0,.35)';ctx.fillRect(x-56,y-14,116,26);
  ctx.fillStyle='#8f8676';ctx.strokeStyle='#3c372f';ctx.lineWidth=1.5;ctx.fillRect(x-58,y-18,116,26);ctx.strokeRect(x-58,y-18,116,26);
  ctx.strokeStyle='rgba(60,55,47,.6)';ctx.lineWidth=1;for(let yy=y-12;yy<y+8;yy+=6){ctx.beginPath();ctx.moveTo(x-58,yy);ctx.lineTo(x+58,yy);ctx.stroke()}
  for(let i=0;i<9;i++){ctx.fillStyle='#a39a88';ctx.fillRect(x-56+i*13,y-23,8,6)}
  for(const s of [-1,1]){const tx=x+s*62;ctx.fillStyle='rgba(0,0,0,.35)';ctx.beginPath();ctx.arc(tx+3,y-3,15,0,7);ctx.fill();ctx.fillStyle='#968c7a';ctx.strokeStyle='#3c372f';ctx.beginPath();ctx.arc(tx,y-6,14,0,7);ctx.fill();ctx.stroke();
    ctx.fillStyle='#7d7465';ctx.beginPath();ctx.arc(tx,y-6,9,0,7);ctx.fill();for(let k=0;k<8;k++){const a=k/8*Math.PI*2;ctx.fillStyle='#a8a08e';ctx.fillRect(tx+Math.cos(a)*12-2,y-6+Math.sin(a)*12-2,4,4)}}
  const gr=ctx.createLinearGradient(0,y-12,0,y+10);gr.addColorStop(0,'#000');gr.addColorStop(1,'#1a1814');ctx.fillStyle=gr;
  ctx.beginPath();ctx.moveTo(x-22,y+8);ctx.lineTo(x-22,y-2);ctx.arc(x,y-2,22,Math.PI,0);ctx.lineTo(x+22,y+8);ctx.closePath();ctx.fill();ctx.strokeStyle='#b4ab97';ctx.lineWidth=2.5;ctx.stroke();
  for(const [bx,by,r] of [[x-96,y+10,14],[x-84,y-4,11],[x+92,y+14,13],[x+102,y,10],[x-104,y+26,9]]){ctx.fillStyle='#3e5a2c';ctx.beginPath();ctx.arc(bx,by,r,0,7);ctx.fill();
    ctx.fillStyle='rgba(250,235,240,.9)';for(let k=0;k<7;k++){const a=k*2.4;ctx.beginPath();ctx.arc(bx+Math.cos(a)*r*.6,by+Math.sin(a)*r*.6,2.2,0,7);ctx.fill()}}
}
function drawTrainE(){
  const tr=train;if(!tr)return;
  if(stage===STAGE_GOLD)drawTunnelE();
  const X=TRACK_X;ctx.save();ctx.beginPath();ctx.rect(0,tr.gone?TUNNEL_Y+8:0,600,800);ctx.clip();
  tr.wagons.forEach((w,i)=>{const y=wagonY(i),dead=w.hp<=0;
    ctx.fillStyle='rgba(0,0,0,.35)';ctx.fillRect(X-10,y-17,27,42);ctx.fillStyle='#1b1a17';ctx.fillRect(X-2,y-24,4,6);
    plateE(X-13,y-20,26,40,w.kind==='flak'?'#59604a':'#5e5a42',i*3+1,dead);
    if(w.kind==='flak'){ctx.fillStyle=dead?'#1d1b18':'#3a3c30';ctx.fillRect(X-9,y-13,18,26);
      if(!dead){ctx.fillStyle='#b8a478';for(const [sx,sy] of [[-8,-11],[8,-11],[-8,11],[8,11],[-8,0],[8,0]]){ctx.beginPath();ctx.ellipse(X+sx,y+sy,3,2.2,0,0,7);ctx.fill()}
        const a=Math.atan2(player.y-y,player.x-X);ctx.save();ctx.translate(X,y);ctx.rotate(a);ctx.fillStyle='#1f211b';ctx.beginPath();ctx.arc(0,0,6,0,7);ctx.fill();ctx.fillStyle='#14150f';for(const o of [-4,-1.5,1.5,4])ctx.fillRect(4,o-.8,13,1.6);ctx.restore()}}
    else if(!dead){ctx.fillStyle='#4a4733';ctx.fillRect(X-1.5,y-19,3,38);ctx.fillStyle='#2a2820';ctx.fillRect(X-8,y-6,5,12);ctx.fillRect(X+3,y-6,5,12);
      ctx.fillStyle='#c9a24f';ctx.font='bold 11px Georgia';ctx.textAlign='center';ctx.fillText('?',X,y-9)}
    else{ctx.fillStyle='#111';ctx.fillRect(X-10,y-16,20,32);if(w.open){ctx.fillStyle='#7a5a34';ctx.strokeStyle='#2a1d10';ctx.lineWidth=1;for(const [cx,cy] of [[-7,-12],[1,-10],[-6,0],[2,3],[-5,9]]){ctx.fillRect(X+cx,y+cy,7,6);ctx.strokeRect(X+cx,y+cy,7,6)}}
      ctx.fillStyle='rgba(40,38,35,.5)';ctx.beginPath();ctx.arc(X+4,y-6,9,0,7);ctx.fill()}});
  // the armoured locomotive: plated boiler, stack and dome forward, cab aft, lamps on the buffer beam
  const y=tr.y,fl=tr.flash>0;ctx.fillStyle='rgba(0,0,0,.35)';ctx.fillRect(X-11,y-24,29,56);
  if(fl){ctx.fillStyle='#ddd';ctx.fillRect(X-14,y-26,28,54)}else{plateE(X-14,y-26,28,54,'#545a40',7,false)}
  ctx.fillStyle=fl?'#eee':'#3b4030';ctx.strokeStyle='#14130f';ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(X-9,y-24);ctx.lineTo(X+9,y-24);ctx.lineTo(X+10,y+8);ctx.lineTo(X-10,y+8);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.fillStyle='#22251c';ctx.beginPath();ctx.arc(X,y-15,5.5,0,7);ctx.fill();ctx.fillStyle='#0a0a08';ctx.beginPath();ctx.arc(X,y-15,3.2,0,7);ctx.fill();
  ctx.fillStyle='#4b5038';ctx.beginPath();ctx.arc(X,y-3,4.5,0,7);ctx.fill();ctx.strokeStyle='#1c1e16';ctx.stroke();
  ctx.fillStyle=fl?'#eee':'#2c3024';ctx.fillRect(X-13,y+10,26,15);ctx.strokeStyle='#14130f';ctx.strokeRect(X-13,y+10,26,15);ctx.fillStyle='#11120e';ctx.fillRect(X-9,y+13,6,4);ctx.fillRect(X+3,y+13,6,4);
  ctx.fillStyle='#2a1a12';ctx.fillRect(X-14,y-29,28,4);ctx.fillStyle=tr.stopped?'#4a4436':'#ffe7a0';for(const s of [-8,8]){ctx.beginPath();ctx.arc(X+s,y-27,2,0,7);ctx.fill()}
  ctx.restore();
  for(const s of tr.steam){const k=s.age/1.6;ctx.fillStyle=`rgba(${60+k*120},${60+k*118},${58+k*115},${.6*(1-k)})`;ctx.beginPath();ctx.arc(s.x,s.y,5+s.age*13,0,7);ctx.fill()}
}
// A tunnel mouth cut into a spoil heap: concrete portal, timber props, rails and a mine cart, as in the briefing film
function drawAditE(v){
  ctx.save();ctx.translate(v.x,v.y);ctx.scale(1.25,1.25);const f=v.flash>0;
  ctx.fillStyle='rgba(0,0,0,.32)';ctx.beginPath();ctx.ellipse(5,8,40,18,0,0,7);ctx.fill();
  const hg=ctx.createLinearGradient(-30,-36,24,10);hg.addColorStop(0,'#8a857a');hg.addColorStop(.6,'#5f5a51');hg.addColorStop(1,'#3d3a34');ctx.fillStyle=hg;ctx.strokeStyle='#2c2924';ctx.lineWidth=1.2;
  ctx.beginPath();ctx.moveTo(-38,8);ctx.lineTo(-30,-10);ctx.lineTo(-18,-26);ctx.lineTo(-4,-34);ctx.lineTo(12,-30);ctx.lineTo(26,-18);ctx.lineTo(36,-2);ctx.lineTo(38,8);ctx.closePath();ctx.fill();ctx.stroke();
  for(const [x,y,r] of [[-26,-4,3],[-14,-20,2.5],[2,-26,3],[18,-20,2.2],[28,-4,2.8],[-32,4,2],[30,4,2.4],[8,-14,2],[-6,-12,1.8]]){ctx.fillStyle='#4a463f';ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();ctx.fillStyle='rgba(210,205,190,.5)';ctx.beginPath();ctx.arc(x-.7,y-.7,r*.45,0,7);ctx.fill()}
  ctx.fillStyle='rgba(240,244,248,.6)';for(const [x,y,w] of [[-12,-28,6],[10,-28,5],[-26,-14,4]]){ctx.beginPath();ctx.ellipse(x,y,w,1.8,.25,0,7);ctx.fill()}
  ctx.fillStyle=f?'#d8d2c4':'#a79f8e';ctx.strokeStyle='#4a453c';ctx.lineWidth=1.5;ctx.fillRect(-19,-16,38,24);ctx.strokeRect(-19,-16,38,24);
  ctx.fillStyle='#8f8878';ctx.fillRect(-19,-16,38,4);
  const gr=ctx.createLinearGradient(0,-10,0,8);gr.addColorStop(0,'#000');gr.addColorStop(1,'#1d1a16');ctx.fillStyle=gr;
  ctx.beginPath();ctx.moveTo(-11,8);ctx.lineTo(-11,-4);ctx.arc(0,-4,11,Math.PI,0);ctx.lineTo(11,8);ctx.closePath();ctx.fill();
  ctx.strokeStyle='#6b4a2a';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-12,8);ctx.lineTo(-12,-9);ctx.lineTo(12,-9);ctx.lineTo(12,8);ctx.stroke();
  ctx.strokeStyle='#4a3a2a';ctx.lineWidth=1.5;for(const x of [-5,5]){ctx.beginPath();ctx.moveTo(x,8);ctx.lineTo(x*1.8,30);ctx.stroke()}
  ctx.strokeStyle='#5a4632';for(let y=11;y<30;y+=5){ctx.beginPath();ctx.moveTo(-7-(y-8)*.18,y);ctx.lineTo(7+(y-8)*.18,y);ctx.stroke()}
  ctx.fillStyle='#5a3d27';ctx.strokeStyle='#22180f';ctx.lineWidth=1;ctx.fillRect(-7,15,14,9);ctx.strokeRect(-7,15,14,9);ctx.fillStyle='#3a332b';ctx.fillRect(-5,16,10,3);
  ctx.fillStyle='#b9ab88';for(const [x,y] of [[-26,4],[-24,9],[-29,9],[24,6],[27,10]]){ctx.beginPath();ctx.ellipse(x,y,4,2.4,0,0,7);ctx.fill()}
  ctx.restore()}
function rivetsE(y,w,n){ctx.fillStyle='rgba(20,20,18,.75)';for(let i=0;i<n;i++){const t=-1+2*(i+.5)/n;ctx.beginPath();ctx.arc(t*w,y+Math.abs(t)*-2,1.3,0,7);ctx.fill()}}
// Die Glocke: a riveted bell hung from a timber gantry over a shaft in a ring of concrete pillars, green light leaking out
function drawBellE(){
  const g=bell;if(!g)return;const k=g.rise,open=g.state==='open',t=g.pulse;
  const glow=open?.65+.3*Math.sin(t*14):.18+.08*Math.sin(t*4);
  ctx.save();ctx.translate(g.x,g.y+34);
  ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.ellipse(6,8,112,48,0,0,7);ctx.fill();
  ctx.fillStyle='#77746b';ctx.beginPath();ctx.ellipse(0,0,104,42,0,0,7);ctx.fill();ctx.fillStyle='#5c5a53';ctx.beginPath();ctx.ellipse(0,0,86,33,0,0,7);ctx.fill();
  ctx.fillStyle='#050605';ctx.beginPath();ctx.ellipse(0,0,62,22,0,0,7);ctx.fill();
  let gr=ctx.createRadialGradient(0,0,4,0,0,62);gr.addColorStop(0,`rgba(140,255,190,${.25+glow*.6})`);gr.addColorStop(1,'rgba(140,255,190,0)');ctx.fillStyle=gr;ctx.beginPath();ctx.ellipse(0,0,62,22,0,0,7);ctx.fill();
  const pillars=[];for(let i=0;i<12;i++){const a=i/12*Math.PI*2;pillars.push([Math.cos(a)*96,Math.sin(a)*38])}
  const pil=(x,y)=>{ctx.fillStyle='rgba(0,0,0,.35)';ctx.fillRect(x-4,y-14,11,18);ctx.fillStyle='#a39e90';ctx.fillRect(x-6,y-22,12,24);ctx.fillStyle='#c4bfb1';ctx.fillRect(x-6,y-22,12,4);ctx.strokeStyle='#4d4a43';ctx.lineWidth=1;ctx.strokeRect(x-6,y-22,12,24)};
  for(const [x,y] of pillars)if(y<0)pil(x,y);
  ctx.restore();
  for(const w of bellWaves){ctx.strokeStyle=`rgba(170,255,200,${.45*(1-w.age/2.4)})`;ctx.lineWidth=3;ctx.beginPath();ctx.arc(g.x,g.y,w.r,0,7);ctx.stroke()}
  // the gantry legs and beam
  ctx.save();ctx.translate(g.x,g.y);
  // green haze
  for(let i=0;i<6;i++){const a=t*.4+i*1.05,x=Math.cos(a)*46,y=30+Math.sin(a*1.3)*10;const h=ctx.createRadialGradient(x,y,2,x,y,34);h.addColorStop(0,`rgba(120,230,170,${.12+glow*.12})`);h.addColorStop(1,'rgba(120,230,170,0)');ctx.fillStyle=h;ctx.beginPath();ctx.arc(x,y,34,0,7);ctx.fill()}
  for(const [w,c] of [[8,'#1c140b'],[5,'#6a4a2c']]){ctx.strokeStyle=c;ctx.lineWidth=w;for(const s of [-1,1]){ctx.beginPath();ctx.moveTo(s*80,52);ctx.lineTo(s*56,-64);ctx.lineTo(s*36,52);ctx.stroke();ctx.beginPath();ctx.moveTo(s*72,14);ctx.lineTo(s*44,14);ctx.stroke()}}
  ctx.fillStyle='#6a4a2c';ctx.strokeStyle='#1c140b';ctx.lineWidth=2;ctx.fillRect(-66,-72,132,11);ctx.strokeRect(-66,-72,132,11);ctx.fillStyle='rgba(255,230,190,.18)';ctx.fillRect(-66,-72,132,3);
  const by=36-k*44+(open?-6:0);// the bell climbs out of the shaft
  ctx.save();ctx.beginPath();ctx.rect(-130,-140,260,178);ctx.clip();
  ctx.strokeStyle='#2a2925';ctx.lineWidth=2;for(const s of [-1,0,1]){ctx.beginPath();ctx.moveTo(s*26,-60);ctx.lineTo(s*14,by-40);ctx.stroke()}
  gr=ctx.createRadialGradient(0,by+10,6,0,by+10,90);gr.addColorStop(0,`rgba(170,255,205,${glow*.8})`);gr.addColorStop(1,'rgba(170,255,205,0)');ctx.fillStyle=gr;ctx.beginPath();ctx.arc(0,by+10,90,0,7);ctx.fill();
  const body=ctx.createLinearGradient(-38,0,38,0);
  if(g.flash>0){body.addColorStop(0,'#fff');body.addColorStop(1,'#ddd')}else{body.addColorStop(0,'#1d2023');body.addColorStop(.35,'#4c5157');body.addColorStop(.55,'#3a3e43');body.addColorStop(1,'#15171a')}
  ctx.fillStyle=body;ctx.strokeStyle='#0c0d0e';ctx.lineWidth=2;
  ctx.beginPath();ctx.moveTo(-13,by-44);ctx.quadraticCurveTo(-30,by-38,-33,by+2);ctx.quadraticCurveTo(-36,by+18,-40,by+24);ctx.lineTo(40,by+24);ctx.quadraticCurveTo(36,by+18,33,by+2);ctx.quadraticCurveTo(30,by-38,13,by-44);ctx.closePath();ctx.fill();ctx.stroke();
  if(g.flash<=0){ctx.strokeStyle='rgba(200,215,230,.28)';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-8,by-40);ctx.quadraticCurveTo(-20,by-20,-22,by+18);ctx.stroke()}
  ctx.fillStyle='#2b2e32';ctx.beginPath();ctx.ellipse(0,by-45,13,5,0,0,7);ctx.fill();ctx.fillStyle='#16181a';ctx.fillRect(-4,by-54,8,9);
  ctx.save();ctx.translate(0,by);rivetsE(-30,19,7);rivetsE(-14,26,9);rivetsE(12,34,11);ctx.restore();
  ctx.strokeStyle=`rgba(190,255,215,${.35+glow*.65})`;ctx.lineWidth=open?4:2.5;ctx.beginPath();ctx.moveTo(-32,by-2);ctx.quadraticCurveTo(0,by+5,32,by-2);ctx.stroke();
  ctx.fillStyle='#0b0c0d';ctx.beginPath();ctx.ellipse(0,by+24,40,7,0,0,7);ctx.fill();
  if(open){ctx.fillStyle=`rgba(205,255,225,${.55+.35*Math.sin(t*14)})`;ctx.beginPath();ctx.ellipse(0,by+24,34,5,0,0,7);ctx.fill()}
  ctx.restore();
  // the front pillars stand before the bell
  ctx.translate(0,34);for(const [x,y] of pillars)if(y>=0){ctx.fillStyle='rgba(0,0,0,.35)';ctx.fillRect(x-4,y-14,11,18);ctx.fillStyle='#a39e90';ctx.fillRect(x-6,y-22,12,24);ctx.fillStyle='#c4bfb1';ctx.fillRect(x-6,y-22,12,4);ctx.strokeStyle='#4d4a43';ctx.lineWidth=1;ctx.strokeRect(x-6,y-22,12,24)}
  ctx.restore();
}
const e45Background=background;
background=function(){e45Background();if(!isBonusE()||state!=='play')return;if(stage===STAGE_GOLD)drawTrainE();if(stage===STAGE_RIESE)drawBellE()};
const e45Draw=draw;
draw=function(){
  bonusEInList();e45Draw();
  if(!isBonusE()||state!=='play'||(typeof briefing!=='undefined'&&briefing)||(typeof intro!=='undefined'&&intro))return;
  ctx.save();
  for(const f of lights){const a=.6+.4*Math.sin(f.age*9);ctx.fillStyle=`rgba(200,255,220,${.25*a})`;ctx.beginPath();ctx.arc(f.x,f.y,f.r*3,0,7);ctx.fill();ctx.fillStyle=`rgba(235,255,240,${a})`;ctx.beginPath();ctx.arc(f.x,f.y,f.r,0,7);ctx.fill()}
  if(jamE>0){ctx.fillStyle='rgba(200,255,220,.07)';ctx.fillRect(0,0,600,800);ctx.fillStyle='#c8ffd8';ctx.font='bold 12px monospace';ctx.textAlign='center';ctx.fillText('ZACIĘCIE · '+jamE.toFixed(1)+' s',player.x,player.y+56)}
  ctx.textAlign='right';ctx.font='10px monospace';ctx.fillStyle='#e8dfc7';
  ctx.fillText(stage===STAGE_WOLF?'BUNKRY ODNALEZIONE: '+found45:stage===STAGE_RIESE?'SZTOLNIE ZASYPANE: '+adits45Closed:train?'PAROWÓZ: '+Math.max(0,train.loco)+' / '+train.max:'BOMBY: '+ammo,584,boss?152:138);
  ctx.restore();
};
