'use strict';
// Stage VI: Komarów, 31 August 1920 — the great cavalry battle near Zamość in which
// Budyonny's Konarmia was beaten. A ground stage: charging lavas of horsemen are targets
// here, the air is nearly empty, and the boss is a column of armoured cars.
// History and fiction: the battle, the place names and hill 255 are real, and the Konarmia
// did field Austin-Putilov armoured cars. The "staff column" as a single objective, every
// placement and the outcome of each encounter are arcade inventions.
const STAGE_KOMAROW=6,CAR_HP=135,CAR_LANES=[235,315,395];
battles.push({id:'komarow-1920',date:'1920-08-31',player:'balilla',boss:'armoured-column',finale:'Wzgórze 255',bossEntrySeconds:45,balance:{bossHealth:CAR_HP*3,bombDamage:0,weakpointDamage:0,targetBossSeconds:[30,45]}});
STAGE_INFO[6]={roman:'VI',title:'KOMARÓW',date:'31 SIERPNIA 1920',sub:'ZAMOJSZCZYZNA · ARMIA KONNA · KOLUMNA PANCERNA'};
ZONES_1920[6]=[[0,'ZAMOJSZCZYZNA','RŻYSKA I WĄWOZY'],[16,'WOLICA ŚNIATYCKA','LAWY ARMII KONNEJ'],[34,'WZGÓRZE 255','SCENERIA INSPIROWANA TERENEM']];
scenes1920[6]=paintedScene('assets/komarow-fields-v1.jpg',-150,null);
const carArt=artSprite('assets/armoured-car-v1.png');
// Drawn about a third over true scale: as the finale the cars have to read from the cockpit.
spriteSources.armouredCar=()=>[carArt.sprite,26];
const komarowFoe=spriteSources.foe;
spriteSources.foe=()=>stage===STAGE_KOMAROW&&nieuportArt.sprite?[nieuportArt.sprite,aircraftPixelSpan('nieuport-24bis')]:komarowFoe();

// ---------- stage flow
let lavas={},lavaSeq=0,lavaClock=5,lavaScan=0;
const komarowStage=startStage;
startStage=function(n){
  komarowStage(n);lavas={};lavaClock=5;lavaScan=0;
  if(n===STAGE_KOMAROW)statusEl.textContent='KOMARÓW 1920 · Lawy konnicy, taczanki, kolumna pancerna';
};
const komarowWave=spawnWave;
spawnWave=function(){const before=wave;komarowWave();if(stage===STAGE_KOMAROW&&wave!==before)nextWave=t+7.5}; // the sky is nearly empty here

// ---------- charging cavalry: scenery everywhere else, a target at Komarów
function spawnLava(){
  const id='lava'+(++lavaSeq),first=troops.length,x=rand(110,490),heading=Math.PI/2+(x<300?1:-1)*rand(.1,.55);
  troopGroup('cavalry',x-26,-34,heading);troopGroup('cavalry',x+26,-52,heading);
  const riders=troops.slice(first);for(const m of riders){m.charge=id;m.vx=Math.cos(heading)*40;m.vy=Math.sin(heading)*40}
  lavas[id]={total:riders.length,down:0,done:false};
}
function riderDown(m,points){
  const l=lavas[m.charge];if(!l)return;l.down++;score+=points*(double>0?2:1);
  if(!l.done&&l.down>=Math.ceil(l.total*.6)){l.done=true;score+=800*(double>0?2:1);bombedTargets++;label(m.x,m.y-16,'LAWA ROZBITA +800','#ffba70');if(typeof streakKill==='function')streakKill()}
}

// ---------- boss: three armoured cars working the road below hill 255, tachankas in support
function spawnColumn(){
  const total=CAR_HP*3;
  // The boss record is parked off-screen so the base game's single hit box never swallows a round.
  boss={x:-500,y:0,hp:total,max:total,fire:1,aircraft:false,kind:'column',name:'KOLUMNA PANCERNA',reward:6000,age:0,dying:0,escortClock:5,
    cars:CAR_LANES.map((y,i)=>({x:i%2?680+i*40:-80-i*40,y,dir:i%2?-1:1,speed:[46,54,40][i],hp:CAR_HP,flash:0,aim:Math.PI/2,clock:2+i*.8,burst:0,tick:0,dust:0,smoke:0,muzzle:0}))};
  ammo=Math.max(ammo,6);label(300,250,'KOLUMNA PANCERNA · AUSTIN-PUTIŁOW');sound(120,.6,'sawtooth');
}
function carDown(b,c){
  c.hp=0;groundBlast=true;burst(c.x,c.y,45);groundBlast=false;craters.push({x:c.x,y:c.y+4,r:13});
  score+=2500*(double>0?2:1);label(c.x,c.y-22,'SAMOCHÓD PANCERNY +2500','#ffba70');item(c.x,c.y+20,b.cars.filter(o=>o.hp<=0).length%2?'ammo':'repair');
  if(typeof streakKill==='function')streakKill();
}
function damageCar(b,c,amount){if(c.hp<=0||b.dying)return;c.hp=Math.max(0,c.hp-amount);c.flash=.08;if(c.hp<=0)carDown(b,c);
  b.hp=b.cars.reduce((sum,o)=>sum+o.hp,0);if(b.hp<=0&&!b.dying){b.dying=1.8;shots=[];for(const g of ground)if(g.kind==='tachanka')g.fire=99}}
function columnHits(b){
  for(const s of bullets){if(s.y<-20)continue;
    for(const c of b.cars){if(c.hp<=0||Math.abs(s.x-c.x)>32||Math.abs(s.y-c.y)>14)continue;hitSpark(s.x,s.y);s.y=-100;damageCar(b,c,1);break}}
}
function tickColumn(b,dt){
  b.age+=dt;
  if(b.dying){b.dying-=dt;shots=[];
    if(b.dying<=0){score+=b.reward;columnWreck=b.cars;boss=null;hazards=[];finale={phase:'tally',age:0,rows:tallyRows()};label(300,200,'ARMIA KONNA W ODWROCIE +'+b.reward)}
    return}
  const dead=b.cars.filter(c=>c.hp<=0).length,rate=1+dead*.35,live=()=>shots.filter(s=>s.battery).length;
  for(const c of b.cars){
    c.flash=Math.max(0,c.flash-dt);c.muzzle=Math.max(0,c.muzzle-dt);
    if(c.hp<=0){c.smoke-=dt;if(c.smoke<=0){c.smoke=.13;smokePuff(c.x+rand(-5,5),c.y,7,1.8,.45)}continue}
    // Survivors drive harder. Each car runs its own stretch of road and turns at the verge.
    c.x+=c.dir*c.speed*(1+dead*.25)*dt;if(c.x>515&&c.dir>0)c.dir=-1;else if(c.x<85&&c.dir<0)c.dir=1;
    c.dust-=dt;if(c.dust<=0){c.dust=.11;smokePuff(c.x-c.dir*34,c.y+3,5,.8,.16)}
    const want=Math.atan2(player.y-c.y,player.x-c.x),diff=Math.atan2(Math.sin(want-c.aim),Math.cos(want-c.aim));c.aim+=clamp(diff,-2.2*dt,2.2*dt);
    if(c.x<40||c.x>560)continue;
    // Twin turrets: aimed bursts, a glint on the muzzles just before each one.
    c.clock-=dt*rate;if(c.clock<=0){c.clock=2.1;c.burst=4;c.tick=0}
    if(c.burst>0){c.tick-=dt;if(c.tick<=0){c.tick=.12;c.burst--;
      if(live()<12){const a=c.aim+rand(-.06,.06);shots.push({x:c.x+Math.cos(c.aim)*12,y:c.y+Math.sin(c.aim)*12,vx:Math.cos(a)*165,vy:Math.sin(a)*165,battery:true});c.muzzle=.07}}}
  }
  b.escortClock-=dt;if(b.escortClock<=0){b.escortClock=9;if(ground.filter(g=>g.kind==='tachanka'&&!g.dead).length<2&&typeof spawnTachanka==='function')spawnTachanka()}
}
let columnWreck=null;
function drawCar(c){
  const sprite=typeof bakedFor==='function'?bakedFor('armouredCar'):null,rot=c.dir>0?Math.PI/2:-Math.PI/2,dead=c.hp<=0;
  if(sprite)drawBaked(sprite,c.x,c.y,rot,{flash:c.flash>0?.7:0,shadow:[5,8],alpha:1});
  else{ctx.save();ctx.translate(c.x,c.y);if(c.dir<0)ctx.scale(-1,1);ellipseDetail(3,6,22,9,'#0f150d55');
    ctx.fillStyle='#1d1c17';for(const [x,y]of [[-12,-9],[-12,9],[12,-9],[12,9]])ctx.fillRect(x-4,y-1.5,8,3);
    ctx.fillStyle=c.flash>0?'#f4ecd0':'#4b5139';ctx.beginPath();ctx.roundRect(-19,-8,38,16,3);ctx.fill();ctx.fillStyle='#3c422e';ctx.fillRect(6,-6.5,12,13);
    ellipseDetail(-6,-3.6,5,5,'#5a6045');ellipseDetail(-1,3.6,5,5,'#5a6045');ctx.restore()}
  if(dead){ctx.save();ctx.globalAlpha=.55;ellipseDetail(c.x,c.y,32,13,'#14110c');ctx.restore();drawBlob(BLOB.smoke,c.x,c.y,12,.8);drawBlob(BLOB.fire,c.x-c.dir*4,c.y,6+Math.sin(t*36+c.y)*1.5,.9,true);return}
  // Turret guns follow the aircraft.
  ctx.strokeStyle='#15170f';ctx.lineWidth=1.7;ctx.lineCap='round';ctx.beginPath();
  for(const [ox,oy]of [[-c.dir*4.5,-c.dir*5.2],[-c.dir*9.7,c.dir*4.5]]){ctx.moveTo(c.x+ox,c.y+oy);ctx.lineTo(c.x+ox+Math.cos(c.aim)*12,c.y+oy+Math.sin(c.aim)*12)}ctx.stroke();
  if(c.muzzle>0)drawBlob(BLOB.flash,c.x+Math.cos(c.aim)*13,c.y+Math.sin(c.aim)*13,6,.9,true);
  else if(c.clock<.4&&c.burst<=0)drawBlob(BLOB.flash,c.x+Math.cos(c.aim)*12,c.y+Math.sin(c.aim)*12,2+(.4-c.clock)*7,.7,true);
}
const komarowBoss=spawnBoss,komarowTick=tickBoss,komarowBattery=drawBattery,komarowDetonate=detonate;
spawnBoss=function(){if(stage===STAGE_KOMAROW)spawnColumn();else komarowBoss()};
tickBoss=function(b,dt){if(b.kind==='column')tickColumn(b,dt);else komarowTick(b,dt)};
drawBattery=function(b){if(b.kind==='column'){for(const c of b.cars)drawCar(c)}else komarowBattery(b)};
detonate=function(x,y,radius,damageBoss=false,source='bomb'){
  const riders=source==='bomb'&&stage===STAGE_KOMAROW?troops.filter(m=>m.charge&&m.state!=='down'):[];
  komarowDetonate(x,y,radius,damageBoss,source);
  let fell=0,last=null;for(const m of riders)if(m.state==='down'){fell++;last=m;riderDown(m,60)}
  if(fell)label(last.x,last.y+14,'SZARŻA ZŁAMANA +'+fell*60,'#f2ca78');
  if(source==='bomb'&&boss&&boss.kind==='column'&&!boss.dying)for(const c of boss.cars){const reach=radius*.9+12,d=Math.hypot(c.x-x,c.y-y);if(c.hp>0&&d<reach)damageCar(boss,c,Math.max(8,Math.round(40*(1-d/reach))))}
};
const komarowUpdate=update;
update=function(dt){
  if(stage===STAGE_KOMAROW&&state==='play'&&boss&&boss.kind==='column'&&!boss.dying)columnHits(boss);
  komarowUpdate(dt);
  if(stage!==STAGE_KOMAROW||state!=='play'||!player)return;
  if(columnWreck)for(const c of columnWreck){c.smoke-=dt;if(c.smoke<=0){c.smoke=.16;smokePuff(c.x+rand(-5,5),c.y,7,1.8,.4)}}
  lavaClock-=dt;if(lavaClock<=0&&t<38&&!boss){lavaClock=rand(4.2,6);if(troops.length<TROOP_LIMIT-16)spawnLava()}
  // Machine-gun fire cuts riders down as it passes; the rounds carry on.
  lavaScan-=dt;if(lavaScan<=0){lavaScan=.05;
    for(const m of troops){if(!m.charge||m.state==='down'||m.y<90||m.y>760)continue;
      for(const b of bullets){if(Math.abs(b.x-m.x)<7&&Math.abs(b.y-m.y)<10){m.state='down';riderDown(m,40);hitSpark(m.x,m.y);break}}}}
};
const komarowBackground=background;
background=function(){komarowBackground();if(columnWreck&&state==='play'&&stage===STAGE_KOMAROW)for(const c of columnWreck)drawCar(c)};
const komarowReset=startStage;
startStage=function(n){komarowReset(n);columnWreck=null};
statusEl.textContent='Kampanie: 1915 Gorlice · San — 1920 Brody · Lwów · Wkra · Komarów';
