'use strict';
// September 1939, stage III: Radomsko, 3 September. A PZL.23 Karaś of the Bomber Brigade
// against an armoured column on the highway. This is the bombing stage: the rack reloads by
// itself, tanks can only be hurt by bombs, a fuel bowser takes its neighbours with it, and
// the fighters come from behind - Bf 109s that sit on the tail, where only the observer's
// gun reaches them (it fires by itself at anything astern and close).
// At the end the head of the column is halted in a town: six tanks on the road with fuel
// bowsers between them and flak half-tracks beside it.
// History and fiction: the Bomber Brigade's Karaś attacks of 2-3 September on the columns
// of the 1st and 4th Panzer Divisions around Radomsko and Częstochowa are real, and so were
// the losses to fighters and flak. One aircraft against a column, a rack that reloads in
// the air, an observer who never misses and every placement are arcade inventions; the
// ground is an invented layout.
// Vehicles stand at fixed places on the painted road: a world height `wy` in the 2700 px
// strip, which the scroll brings down the screen.
const STAGE_RADOMSKO=10.5,ROAD_X=300,BOMB_STOCK=8,BOMB_RELOAD=1.8,TANK_HP=220,COLUMN_TANK_HP=90,TANK_BOMB=75,TANK_ROCKET=30,FLAKV_HP=10,TRUCK_HP=4,FUEL_HP=2,FUEL_REACH=78,FUEL_HURT=60,CHASE_HP=10,CHASE_TIME=4.5,GUNNER_REACH=200,GUNNER_CONE=115;
const RD_KIND={tank:{hp:TANK_HP,pts:500,name:'CZOŁG',len:29,wide:12.5},truck:{hp:TRUCK_HP,pts:150,name:'CIĘŻARÓWKA',len:33,wide:11},fuel:{hp:FUEL_HP,pts:300,name:'CYSTERNA',len:36,wide:11},flak:{hp:FLAKV_HP,pts:350,name:'DZIAŁKO PLOT.',len:31,wide:11.5}};
// The head of the column, as halted in the town: [kind, x, wy, turned onto the side street]. The crossroads is painted at wy 356.
const RD_HEAD=[['tank',286,140],['tank',314,208],['fuel',286,280],['tank',222,356,1],['tank',378,356,1],['fuel',314,432],['tank',286,504],['tank',314,574],['flak',140,356,1],['flak',460,356,1],['flak',286,655]];
// The column on the way in: [wy of its first vehicle, kinds], 70 px apart, the first of them already in sight at the start.
const RD_GROUPS=[[2060,['truck','truck','truck']],[1820,['truck','fuel','truck']],[1580,['tank','truck','flak']],[1340,['truck','truck','fuel']],[1100,['tank','flak','truck']],[860,['fuel','tank','truck']]];
let convoy=[],convoyTotal=0,convoyKilled=0,bombClock=0,chaseClock=10,chasersSent=0,gunnerClock=0,gunnerLine=null,armourNote=0,tailNote=false;
Object.assign(aircraftCatalog,{
  'pzl-p23':{name:'PZL.23 Karaś',wingspanMeters:13.95,lengthMeters:9.68,art:'assets/pzl-p23-topdown-v1.png',service:'Poland',verification:'Generated plan view of the type; no identified aircraft'},
  'bf-109':{name:'Messerschmitt Bf 109',wingspanMeters:9.87,lengthMeters:8.64,art:'assets/bf-109-topdown-v1.png',service:'Germany',verification:'Generated plan view of the type; variant details are an artistic interpretation'}});
battles[STAGE_RADOMSKO-1]={id:'radomsko-1939',date:'1939-09-03',player:'pzl-p23',boss:'spearhead',finale:'Szosa pod Radomskiem',bossEntrySeconds:45,
  balance:{bossHealth:TANK_HP*6,bombDamage:0,weakpointDamage:0,targetBossSeconds:[30,45]}};
STAGE_INFO[STAGE_RADOMSKO]={roman:'III',title:'RADOMSKO',date:'3 WRZEŚNIA 1939',sub:'BRYGADA BOMBOWA · KOLUMNA PANCERNA NA SZOSIE'};
ZONES_1920[STAGE_RADOMSKO]=[[0,'SZOSA NA RADOMSKO','ŚCIERNISKA · TOPOLE'],[16,'PRZEPRAWA','MOST · WIEŚ · PRZEJAZD KOLEJOWY'],[34,'RADOMSKO','RYNEK · SCENERIA INSPIROWANA TERENEM']];
scenes1920[STAGE_RADOMSKO]=paintedScene('assets/radomsko-road-v1.jpg',-150,null);
const karasArt=artSprite(aircraftCatalog['pzl-p23'].art),bf109Art=artSprite(aircraftCatalog['bf-109'].art);
const rdArt={tank:artSprite('assets/panzer-topdown-v1.png'),truck:artSprite('assets/lorry-topdown-v1.png'),fuel:artSprite('assets/bowser-topdown-v1.png'),flak:artSprite('assets/flak-halftrack-topdown-v1.png')};
for(const k in rdArt)spriteSources['rd_'+k]=()=>[rdArt[k].sprite,RD_KIND[k].wide*2];
const rdPlayer=spriteSources.player,rdFoe=spriteSources.foe;
spriteSources.player=()=>stage===STAGE_RADOMSKO&&karasArt.sprite?[karasArt.sprite,80]:rdPlayer();
spriteSources.foe=()=>stage===STAGE_RADOMSKO&&bf109Art.sprite?[bf109Art.sprite,aircraftPixelSpan('bf-109')]:rdFoe();
function rdTop(){const s=scenes1920[STAGE_RADOMSKO];return H-s.height+Math.min(t,45)*s.speed}
const rdY=v=>v.wy+rdTop();

// ---------- stage order: Warszawa -> Radomsko
CAMPAIGNS[1].sub='KRAKÓW → WARSZAWA → RADOMSKO · TRZY ETAPY';
const rdNext=nextStageId;
nextStageId=function(n){return n===STAGE_WARSZAWA?STAGE_RADOMSKO:rdNext(n)};
const rdAdvance=advanceStage;
advanceStage=function(){
  if(stage!==STAGE_WARSZAWA)return rdAdvance();
  beginVictoryFlight(()=>{state='play';startStage(STAGE_RADOMSKO)});return true;
};
function rdUnit(kind,x,wy,head,side){const k=RD_KIND[kind];return {kind,x,wy,hp:kind==='tank'&&!head?COLUMN_TANK_HP:k.hp,flash:0,muzzle:0,fire:rand(1.5,3),head,dead:false,smoke:0,rot:side?Math.PI/2:0,hw:side?k.len:k.wide,hh:side?k.wide:k.len}}
const rdStage=startStage;
startStage=function(n){
  rdStage(n);convoy=[];gunnerLine=null;if(n!==STAGE_RADOMSKO)return;
  RD_GROUPS.forEach(([wy,kinds],i)=>kinds.forEach((kind,k)=>convoy.push(rdUnit(kind,ROAD_X+((i+k)%2?14:-14),wy-k*78,false))));
  for(const [kind,x,wy,side]of RD_HEAD)convoy.push(rdUnit(kind,x,wy,true,side));
  convoyTotal=convoy.filter(v=>!v.head).length;convoyKilled=0;ammo=BOMB_STOCK;bombClock=BOMB_RELOAD;chaseClock=10;armourNote=0;tailNote=false;hull=Math.min(100,hull+40);
  label(300,520,'PZL.23 KARAŚ · BRYGADA BOMBOWA');statusEl.textContent='RADOMSKO 1939 · Bomby na kolumnę: czołgi bombą albo rakietą, cysterna zabiera sąsiadów, strzelec pilnuje ogona';
  const name=document.querySelector('h1');if(name)name.textContent='PZL.23 KARAŚ';
};
const rdWave=spawnWave;
spawnWave=function(){
  const first=foes.length;rdWave();if(stage!==STAGE_RADOMSKO)return;
  // Bf 109s: fast and quick on the trigger.
  for(const e of foes.slice(first))if(!e.kind){e.speed*=1.18;e.fire=Math.max(.55,e.fire*.72)}
};

// ---------- the column
function rdSync(b){b.hp=Math.ceil(convoy.reduce((s,v)=>s+(v.head&&v.kind==='tank'&&!v.dead?Math.max(0,v.hp):0),0));if(b.hp<=0&&!b.dying){b.hp=0;b.dying=3;b.pop=0;shots=[]}}
function rdKill(v){
  if(v.dead)return;v.dead=true;v.hp=0;const x=v.x,y=rdY(v),k=RD_KIND[v.kind];
  groundBlast=true;explode(x,y,v.kind==='tank'?44:v.kind==='fuel'?56:34,'ground');groundBlast=false;shake=Math.max(shake,v.kind==='fuel'?9:5);
  craters.push({x,y,r:rand(10,14)});if(craters.length>24)craters.shift();
  score+=k.pts*(double>0?2:1);label(x+(v.x<ROAD_X?-46:46),y,k.name+' +'+k.pts,'#ffba70');kills++;planesSent++;
  if(!v.head){convoyKilled++;if(convoyKilled%6===0)item(x,y,'repair');else if(convoyKilled%4===0)item(x,y,'double')}
  if(typeof streakKill==='function')streakKill();
  if(v.kind==='fuel'){ // burning petrol across the road
    fx.push({type:'flash',x,y,r:40,gr:90,age:0,life:.12,a:.9});blastRings.push({x,y,r:8,life:.55});if(typeof chainBoom==='function')chainBoom(x,2);
    for(const o of convoy)if(!o.dead&&Math.hypot(o.x-v.x,o.wy-v.wy)<FUEL_REACH)rdHurt(o,o.kind==='tank'?FUEL_HURT:99)}
  if(boss&&boss.kind==='spearhead')rdSync(boss);
}
function rdHurt(v,amount){if(v.dead)return;v.hp-=amount;v.flash=.08;if(v.hp<=0)rdKill(v);else if(boss&&boss.kind==='spearhead')rdSync(boss)}
function rdHits(){
  for(const s of bullets){if(s.y<86||s.y>760)continue;
    const v=convoy.find(o=>!o.dead&&Math.abs(s.x-o.x)<o.hw+3&&Math.abs(s.y-rdY(o))<o.hh);if(!v)continue;
    hitSpark(s.x,s.y);s.y=-100;
    if(v.kind==='tank'){v.flash=.05;if(armourNote<=0&&!s.rocket&&!s.frag){armourNote=6;label(v.x,rdY(v)-26,'PANCERZ · BOMBY ALBO RAKIETY','#d8dcc8')}}else rdHurt(v,1)}
}
const rdDetonate=detonate;
detonate=function(x,y,radius,damageBoss=false,source='bomb'){
  rdDetonate(x,y,radius,damageBoss,source);
  if(source!=='bomb'||rocketBlasting||stage!==STAGE_RADOMSKO||(boss&&boss.dying))return;
  const reach=radius*.9+12;
  for(const v of convoy){if(v.dead)continue;const d=Math.hypot(v.x-x,rdY(v)-y);if(d>=reach)continue;
    if(v.kind==='tank')rdHurt(v,Math.max(12,Math.round(TANK_BOMB*(1-d/reach))));else if(d<reach*.7)rdKill(v);else rdHurt(v,2)}
};
// A rocket is worth less than half a bomb on armour; it wrecks the soft vehicle it meets.
const rdRocket=rocketGround;
rocketGround=function(x,y){
  rdRocket(x,y);if(stage!==STAGE_RADOMSKO||(boss&&boss.dying))return;
  for(const v of convoy){if(v.dead||Math.abs(v.x-x)>v.hw+14||Math.abs(rdY(v)-y)>v.hh+18)continue;
    if(v.kind==='tank')rdHurt(v,TANK_ROCKET);else rdKill(v)}
};
function tickConvoy(dt){
  armourNote=Math.max(0,armourNote-dt);const fight=boss&&boss.kind==='spearhead'&&!boss.dying;
  for(const v of convoy){v.flash=Math.max(0,v.flash-dt);v.muzzle=Math.max(0,v.muzzle-dt);const y=rdY(v);
    if(v.dead){if(y>60&&y<780){v.smoke-=dt;if(v.smoke<=0){v.smoke=.3;smokePuff(v.x+rand(-4,4),y-4,7,1.8,.4)}}continue}
    if(v.kind!=='flak'||y<100||y>560||finale||(boss&&boss.dying))continue;
    v.fire-=dt;if(v.fire>0)continue;v.muzzle=.14;
    if(fight){v.fire=rand(3,3.8);if(flak.length<4)flak.push({x:clamp(player.x+(typeof bank==='number'?bank*40:0)+rand(-30,30),30,570),y:clamp(player.y+rand(-32,24),110,740),age:0});
      noiseVoice({duration:.2,volume:.1,frequency:480,pan:clamp((v.x-300)/200,-1,1),rate:.65})}
    else{v.fire=2.6;if(shots.filter(s=>s.battery).length<10){const a=Math.atan2(player.y-y,player.x-v.x)+rand(-.08,.08);shots.push({x:v.x,y,vx:Math.cos(a)*165,vy:Math.sin(a)*165,battery:true})}}
  }
}

// ---------- Bf 109s on the tail, and the observer's gun
function chaserMove(e,dt){
  // Astern of the aircraft and still on the screen; if the aircraft hugs the bottom edge it sits off the wing instead.
  const hold=Math.min(player.y+115,738),beside=hold-player.y<70,aimX=beside?clamp(player.x+(e.x<player.x?-62:62),30,570):player.x;
  if(e.phase==='in'){e.y-=230*dt;e.x+=clamp(player.x-e.x,-90*dt,90*dt);if(e.y<=hold){e.phase='tail';e.clock=CHASE_TIME}}
  else if(e.phase==='tail'){
    e.x+=clamp(aimX-e.x,-125*dt,125*dt);e.y+=clamp(hold-e.y,-170*dt,170*dt);e.clock-=dt;e.shot-=dt;
    if(e.shot<=0){e.shot=1.05;const a=Math.atan2(player.y-e.y,player.x-e.x)+rand(-.12,.12);shots.push({x:e.x,y:e.y-16,vx:Math.cos(a)*195,vy:Math.sin(a)*195})}
    if(e.clock<=0){e.phase='out';e.side=e.x<player.x?-1:1}
  }else{e.y-=340*dt;e.x+=e.side*70*dt;if(e.y<-50){e.hp=0;e.y=-999}}
  e.base=e.x;
}
function spawnChaser(){
  const id='tail'+(++chasersSent),x=clamp(player.x+rand(-130,130),50,550);groups[id]={remaining:1,missed:true};planesSent++;
  foes.push({role:'chaser',x,base:x,y:846,hp:CHASE_HP,age:0,fire:Infinity,group:id,speed:0,phase:'in',clock:0,shot:.7,side:1,move:chaserMove});
  if(!tailNote){tailNote=true;label(300,600,'MESSERSCHMITT NA OGONIE · STRZELEC GO TRZYMA','#ff9a7a')}
  noiseVoice({duration:.5,volume:.05,frequency:900,kind:'bandpass',pan:clamp((x-300)/250,-1,1),rate:1.2});
}
function tickGunner(dt){
  if(gunnerLine){gunnerLine.life-=dt;if(gunnerLine.life<=0)gunnerLine=null}
  gunnerClock-=dt;if(gunnerClock>0||evade>0||finale)return;
  let best=null,bd=GUNNER_REACH;
  for(const e of foes){if(e.hp<=0||e.kind||(e.role==='chaser'?e.y<player.y-10:e.y<player.y+28)||Math.abs(e.x-player.x)>GUNNER_CONE)continue;const d=Math.hypot(e.x-player.x,e.y-player.y);if(d<bd){bd=d;best=e}}
  if(!best)return;gunnerClock=.3;best.hp--;best.flash=.1;hitSpark(best.x+rand(-8,8),best.y-10);
  gunnerLine={x:best.x+rand(-5,5),y:best.y-8,life:.06};
  noiseVoice({duration:.045,volume:.05,frequency:2600,kind:'highpass',pan:clamp((player.x-300)/300,-1,1)});toneVoice(150,.04,.025,0,0,70);
  if(best.hp<=0){burst(best.x,best.y);downFoe(best);score+=300*(double>0?2:1);label(best.x,Math.min(best.y,740),'STRZELEC +300','#a7e0b0');const g=groups[best.group];if(g)g.remaining--}
}
const rdDrawFoe=drawFoe;
drawFoe=function(e){
  const b=e.role==='chaser'?bakedFor('foe'):null;if(!b){rdDrawFoe(e);return}
  drawBaked(b,e.x,e.y,0,{flash:e.flash>0?.75:0,shadow:[10,15],prop:9});
};

// ---------- boss: the head of the column, halted in the town
function spawnSpearhead(){
  const total=currentBattle.balance.bossHealth;
  boss={x:-500,y:0,hp:total,max:total,fire:1,aircraft:false,kind:'spearhead',name:'CZOŁÓWKA PANCERNA',reward:9000,age:0,dying:0,pop:0,mgClock:3,burst:0,tick:0,from:null,chase:8};
  rdSync(boss);label(300,560,'CZOŁÓWKA STOI W MIEŚCIE · BOMBY NA CZOŁGI');sound(120,.6,'sawtooth');
}
function tickSpearhead(b,dt){
  b.age+=dt;
  if(b.dying){b.dying-=dt;b.pop-=dt;shots=[];
    if(b.pop<=0){b.pop=.22;const big=b.dying<.6;groundBlast=true;burst(ROAD_X+rand(-70,70),rand(140,540),big?45:20);groundBlast=false;if(!big&&typeof cookCrackle==='function')cookCrackle(ROAD_X)}
    if(b.dying<=0){const extra=convoyKilled*100;score+=b.reward+extra;boss=null;hazards=[];finale={phase:'tally',age:0,rows:tallyRows()};
      label(300,200,'CZOŁÓWKA ROZBITA +'+b.reward);label(300,230,'KOLUMNA '+convoyKilled+'/'+convoyTotal+' +'+extra,'#a7e0b0')}
    return}
  // Hull machine guns: short aimed bursts from one tank at a time.
  const tanks=convoy.filter(v=>v.head&&v.kind==='tank'&&!v.dead);
  b.mgClock-=dt;if(b.mgClock<=0&&tanks.length){b.mgClock=b.age%16<4?4.4:2.8;b.burst=2;b.tick=0;b.from=tanks[Math.floor(rand(0,tanks.length))]}
  if(b.burst>0){b.tick-=dt;if(b.tick<=0){b.tick=.12;b.burst--;const v=b.from;
    if(v&&!v.dead&&shots.filter(s=>s.battery).length<12){const y=rdY(v),a=Math.atan2(player.y-y,player.x-v.x)+rand(-.07,.07);shots.push({x:v.x,y,vx:Math.cos(a)*165,vy:Math.sin(a)*165,battery:true});v.muzzle=.07}}}
  b.chase-=dt;if(b.chase<=0&&!foes.some(e=>e.role==='chaser')){b.chase=9;spawnChaser()}
}
function drawConvoy(){
  const top=rdTop();
  for(const v of convoy){const y=v.wy+top;if(y<50||y>800)continue;const k=RD_KIND[v.kind],sprite=bakedFor('rd_'+v.kind);
    if(v.dead){ellipseDetail(v.x,y,v.hw+5,v.hh+3,'#14110c88');if(sprite)drawBaked(sprite,v.x,y,v.rot,{dark:.72,shadow:false});drawBlob(BLOB.smoke,v.x+3,y-6,16,.7);if(boss||finale||v.kind==='fuel')drawBlob(BLOB.fire,v.x,y,7+Math.sin(t*30+v.wy)*2,.9,true);continue}
    if(sprite)drawBaked(sprite,v.x,y,v.rot,{flash:v.flash>0?.7:0,shadow:[3,4]});else{ctx.fillStyle=v.kind==='tank'?'#3f4640':v.kind==='fuel'?'#5a5448':'#4c5148';ctx.fillRect(v.x-v.hw,y-v.hh,v.hw*2,v.hh*2)}
    if(v.muzzle>0)drawBlob(BLOB.flash,v.x,y-(v.kind==='flak'?4:v.hh),v.kind==='flak'?12:6,.95,true);
    if(v.head&&boss&&boss.kind==='spearhead'&&!boss.dying&&v.kind==='tank'){ // what is left of each tank
      const w=22,f=clamp(v.hp/TANK_HP,0,1);ctx.fillStyle='#1a120ecc';ctx.fillRect(v.x-w/2-1,y+v.hh+3,w+2,5);ctx.fillStyle=f>.5?'#d8c070':'#e0734a';ctx.fillRect(v.x-w/2,y+v.hh+4,w*f,3)}
  }
}
const rdBoss=spawnBoss,rdTick=tickBoss,rdBattery=drawBattery;
spawnBoss=function(){if(stage===STAGE_RADOMSKO)spawnSpearhead();else rdBoss()};
tickBoss=function(b,dt){if(b.kind==='spearhead')tickSpearhead(b,dt);else rdTick(b,dt)};
drawBattery=function(b){if(b.kind!=='spearhead')rdBattery(b)}; // drawn with the ground

// ---------- per-frame glue
const rdUpdate=update;
update=function(dt){
  if(stage===STAGE_RADOMSKO&&state==='play'&&player&&!(boss&&boss.dying))rdHits();
  rdUpdate(dt);
  if(stage!==STAGE_RADOMSKO||state!=='play'||!player)return;
  // The rack reloads in the air: this aircraft lives by its bombs.
  if(ammo<BOMB_STOCK){bombClock-=dt;if(bombClock<=0){ammo++;bombClock=BOMB_RELOAD}}else bombClock=BOMB_RELOAD;
  tickConvoy(dt);tickGunner(dt);
  if(!boss&&!finale&&t>9&&t<40){chaseClock-=dt;if(chaseClock<=0){chaseClock=rand(6.5,8);if(!foes.some(e=>e.role==='chaser'&&e.hp>0))spawnChaser()}}
  // Nothing is dug in on the highway itself.
  for(const g of ground){if(g.placedR)continue;g.placedR=true;if(Math.abs(g.x-ROAD_X)<52)g.x+=g.x<ROAD_X?-70:70}
};
const rdBackground=background;
background=function(){rdBackground();if(state!=='play'||stage!==STAGE_RADOMSKO)return;
  ctx.save();ctx.beginPath();ctx.rect(0,fieldTop(),W,800-fieldTop());ctx.clip();drawConvoy();ctx.restore()};
const rdDraw=draw;
draw=function(){
  rdDraw();
  if(state==='play'&&!paused&&player&&stage===STAGE_RADOMSKO){
    ctx.save();
    if(gunnerLine){ctx.strokeStyle='#fff4c8';ctx.globalAlpha=.85;ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(player.x,player.y+14);ctx.lineTo(gunnerLine.x,gunnerLine.y);ctx.stroke();ctx.globalAlpha=1}
    // A fighter astern and below the edge of the screen is marked where it sits.
    for(const e of foes){if(e.role!=='chaser'||e.hp<=0||e.y<(openField()?806:752)||e.phase==='out')continue;
      ctx.fillStyle='#ff5a3c';ctx.globalAlpha=.6+.4*Math.sin(t*14);ctx.beginPath();ctx.moveTo(e.x-9,756);ctx.lineTo(e.x+9,756);ctx.lineTo(e.x,744);ctx.closePath();ctx.fill()}
    ctx.globalAlpha=1;ctx.textAlign='right';ctx.font='10px monospace';ctx.fillStyle='#a7e0b0';ctx.fillText('KOLUMNA: '+convoyKilled+'/'+convoyTotal,584,138);
    ctx.restore();return}
  if(paused)return;
  if(state==='scoreentry'&&flightBossCleared&&stage===STAGE_RADOMSKO){
    ctx.fillStyle='#101d18';ctx.fillRect(60,520,480,100);centerText('KAMPANIA 1939',545,13,'#b6c4a6');centerText('RADOMSKO · 3 WRZEŚNIA',577,14,'#e7cc8b');centerText('Trzy etapy ukończone · ciąg dalszy nastąpi',605,14,'#b6c4a6')}
};
