'use strict';
// Lwów consistency layer, loaded after victory-flight.js.
// Brings stage III in line with stages I-II: graded terrain, air patrols and
// formations, one observation balloon, a multi-part boss (armoured train),
// burning wreck finale, soft steam and the shared HUD on the fly-away.
// The armoured train, the air patrols and all placements are arcade fiction
// inspired by the August 1920 fighting, not a documented sortie.

const LWOW=3,RAIL_X=494.5,LWOW_SCROLL=2000/45,TRAIN_HOLD=300,PART_HP=135;
const lwowBattle=battles[LWOW-1];
lwowBattle.boss='armoured-train';lwowBattle.bossEntrySeconds=45;
lwowBattle.balance.bossHealth=PART_HP*4;lwowBattle.balance.bombDamage=0; // bombs are scored per wagon below
let lwowBalloon=false,trainWreck=null;
const STEAM_BLOB=blob([[0,'#f2f0e2d8'],[.5,'#dedccb80'],[1,'#d2d0bf00']]);

// ---------- terrain: soften the flat fields toward the painted look of stages I-II
(function gradeLwowMap(){
  const soft=sheet(600,2800),sg=soft.getContext('2d');sg.filter='blur(1.3px)';sg.drawImage(lwowMap,0,0);
  lg.save();lg.setTransform(1,0,0,1,0,0);
  lg.globalAlpha=.6;lg.drawImage(soft,0,0);
  let seed=1920;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
  // Broad uneven light: darker hollows, paler dry patches.
  for(let i=0;i<300;i++){const x=rnd()*600,y=rnd()*2800,r=45+rnd()*120;lg.globalAlpha=.05+rnd()*.08;lg.drawImage(i%3?BLOB.smoke:BLOB.dust,x-r,y-r*.7,r*2,r*1.4)}
  // Common grade: the same muted olive key as the Gorlice and San paintings.
  lg.globalAlpha=1;lg.globalCompositeOperation='multiply';lg.fillStyle='#c9c6ad';lg.fillRect(0,0,600,2800);
  lg.globalCompositeOperation='source-over';lg.globalAlpha=.07;lg.fillStyle='#1f3a2c';lg.fillRect(0,0,600,2800);
  lg.restore();
})();
// Painted terrain (same pipeline as the San valley). The rail in the painting is a straight
// vertical line at 72.8% of its width; the picture is shifted so it lies under RAIL_X.
const lwowScene={image:new Image(),ready:false,height:2700,speed:(2700-H)/45,x:RAIL_X-.728*900};
lwowScene.image.onload=()=>{lwowScene.height=900*lwowScene.image.naturalHeight/lwowScene.image.naturalWidth;lwowScene.speed=Math.max(0,(lwowScene.height-H)/45);lwowScene.ready=true};
lwowScene.image.onerror=()=>{lwowScene.ready=false};
lazyScene(lwowScene,'assets/lwow-fields-v1.jpg');
// Painted Balilla and armoured train; the drawn versions remain as fallbacks.
let balillaArt=null,trainArt=null,trainDark=null;
const balillaImage=new Image(),trainImage=new Image();
balillaImage.onload=()=>{balillaArt={image:balillaImage,x:0,y:0,w:balillaImage.naturalWidth,h:balillaImage.naturalHeight}};
balillaImage.onerror=()=>{balillaArt=null};balillaImage.src='assets/balilla-topdown-v1.png';
trainImage.onload=()=>{trainArt=trainImage;trainDark=sheet(900,340);const g=trainDark.getContext('2d');g.drawImage(trainImage,0,0);g.globalCompositeOperation='source-atop';g.globalAlpha=.74;g.fillStyle='#0b0c0a';g.fillRect(0,0,900,340)};
trainImage.onerror=()=>{trainArt=null};trainImage.src='assets/armoured-train-v1.png';
// In 1920 the opponent flies under red stars: the same Morane with its roundels painted over.
let redStarArt=null;const redStarImage=new Image();
redStarImage.onload=()=>{redStarArt={image:redStarImage,x:0,y:0,w:redStarImage.naturalWidth,h:redStarImage.naturalHeight}};
redStarImage.onerror=()=>{redStarArt=null};redStarImage.src='assets/morane-l-red-star-v1.png';
const roundelFoe=spriteSources.foe;
spriteSources.foe=()=>stage===LWOW&&redStarArt?[redStarArt,aircraftPixelSpan('morane-l')]:roundelFoe();
const drawnBalilla=spriteSources.player;
spriteSources.player=()=>stage===LWOW&&balillaArt?[balillaArt,66]:drawnBalilla();
// Atlas layout: four 150x340 hull cells (gun, engine, MG, gun) and a 290x290 turret at x=605,y=25.
const TRAIN_CELL=[0,1,2,3],TURRET_DY=[3.8,0,0,-2.2],HULL_W=27,HULL_H=61.2,TURRET_SIZE=52;
const luxTerrain=drawStageTerrain,luxSpeed=stageScrollSpeed;
drawStageTerrain=function(){
  if(stage!==LWOW)return luxTerrain();
  lwowScene.load();if(lwowScene.ready)ctx.drawImage(lwowScene.image,lwowScene.x,H-lwowScene.height+Math.min(t,45)*lwowScene.speed,900,lwowScene.height);
  else ctx.drawImage(lwowMap,0,H-2800+Math.min(t,45)*LWOW_SCROLL);
  if(trainWreck)drawArmouredTrain(trainWreck);
  drawSupplyTrain();return true;
};
stageScrollSpeed=function(){return stage!==LWOW?luxSpeed():lwowScene.ready?lwowScene.speed:LWOW_SCROLL};

// ---------- the Balilla: shaded like the raster aircraft instead of flat fills
(function shadeBalilla(){
  bc.save();bc.globalCompositeOperation='source-atop';
  const g=bc.createLinearGradient?.(0,-36,0,36);
  if(g){g.addColorStop(0,'#fff4d02e');g.addColorStop(.45,'#00000000');g.addColorStop(1,'#1a140c38');bc.fillStyle=g;bc.fillRect(-45,-40,90,80)}
  // Trailing-edge shade and a soft roll of light along the fuselage.
  for(const [w,y]of [[66,-12],[58,1],[25,25]]){bc.fillStyle='#2a1f1230';bc.fillRect(-w/2,y+5.6,w,2.4);bc.fillStyle='#fff6dc24';bc.fillRect(-w/2,y+.4,w,1.4)}
  bc.fillStyle='#fff0cc30';bc.fillRect(-2.2,-12,1.4,40);bc.fillStyle='#1c150d33';bc.fillRect(2.6,-12,2.2,40);
  bc.restore();delete baked.player;
})();

// ---------- patrols: the same formations as before, but thinner — the ground is the main target here
const luxWave=spawnWave;
spawnWave=function(){
  if(stage!==LWOW){luxWave();return}
  const first=foes.length;preLwowWave();
  // Last stage: the Balilla out-guns the Albatros, so the opposition is tougher and quicker on the trigger.
  for(const e of foes.slice(first)){e.hp+=1;e.speed*=1.15;e.fire=Math.max(.6,e.fire*.65)}nextWave=t+4.2;
};
const luxStage=startStage;
startStage=function(n){luxStage(n);lwowBalloon=false;trainWreck=null};
const luxStart=start;
start=function(){const before=credits;luxStart();if(credits<before){lwowBalloon=false;trainWreck=null}};

// ---------- boss: armoured train guarding the crossing — two gun wagons, engine, MG wagon
const TRAIN_PARTS=[['gun',-90,'WAGON ARTYLERYJSKI',1000],['loco',-30,'PAROWÓZ PANCERNY',1500],['mg',30,'WAGON SZTURMOWY',1000],['gun',90,'WAGON ARTYLERYJSKI',1000]];
const luxBoss=spawnBoss;
spawnBoss=function(){
  if(stage!==LWOW){luxBoss();return}
  supplyTrain=null; // the line is cleared for the armoured train
  boss={x:RAIL_X,y:-150,hp:PART_HP*4,max:PART_HP*4,aircraft:true,kind:'armoured-train',name:'POCIĄG PANCERNY',reward:7000,fire:1,flash:0,hit:0,age:0,holdAge:0,inPosition:false,dying:0,pop:0,
    parts:TRAIN_PARTS.map(([type,dy,name,points],i)=>({type,dy,name,points,hp:PART_HP,flash:0,fire:0,aim:Math.PI/2,clock:1.4+i*.6,smoke:0})),
    mgBurst:0,mgTick:0,mgClock:2.2,escortClock:10,steam:0,drone:0};
  ammo=Math.max(ammo,6);label(300,250,'POCIĄG PANCERNY · OSŁONA PRZEPRAWY');sound(120,.6,'sawtooth');
};
function trainPartDown(b,p){
  const y=b.y+p.dy,downed=b.parts.filter(o=>o.hp<=0).length;
  groundBlast=true;burst(b.x,y,45);groundBlast=false;
  score+=p.points*(double>0?2:1);label(b.x-95,y,p.name+' +'+p.points,'#ffba70');item(b.x-45,y,downed%2?'repair':'ammo');
}
function damageTrainPart(b,p,amount){if(p.hp<=0)return;p.hp=Math.max(0,p.hp-amount);p.flash=.08;if(p.hp<=0)trainPartDown(b,p)}
function syncTrain(b){b.hp=b.parts.reduce((sum,p)=>sum+p.hp,0);if(b.hp<=0&&!b.dying)bossDown()}
function trainHits(b){
  if(b.dying)return;
  for(const s of bullets){if(s.y<-20)continue;
    for(const p of b.parts){if(p.hp<=0||Math.abs(s.x-b.x)>13||Math.abs(s.y-(b.y+p.dy))>27)continue;hitSpark(s.x,s.y);s.y=-100;damageTrainPart(b,p,1);break}}
  syncTrain(b);
}
function tickTrain(b,dt){
  b.age+=dt;b.hit=Math.max(0,b.hit-dt);
  for(const p of b.parts){p.flash=Math.max(0,p.flash-dt);p.fire=Math.max(0,p.fire-dt);
    if(p.hp<=0){p.smoke-=dt;if(p.smoke<=0){p.smoke=.12;smokePuff(b.x+rand(-4,4),b.y+p.dy,7,1.9,.45)}}}
  if(b.dying){
    b.dying-=dt;b.pop-=dt;shots=[];
    if(b.pop<=0){b.pop=.2;groundBlast=true;burst(b.x+rand(-10,10),b.y+rand(-115,115),b.dying<.5?45:18);groundBlast=false}
    if(b.dying<=0){trainWreck={x:b.x,y:b.y,age:b.age,parts:b.parts,wreck:true};boss=null;finale={phase:'tally',age:0,rows:tallyRows()};label(300,200,'PRZEPRAWA OCALONA')}
    return;
  }
  const loco=b.parts[1],dead=b.parts.filter(p=>p.hp<=0).length,rate=1+dead*.22;
  if(loco.hp>0){b.steam-=dt;if(b.steam<=0){b.steam=b.inPosition?.22:.09;fx.push({type:'steam',x:b.x,y:b.y+loco.dy+14,vx:rand(-22,-8),vy:rand(-20,-8),r:5,gr:17,age:0,life:1.7,a:.5})}}
  if(!b.inPosition){b.y=Math.min(TRAIN_HOLD,b.y+(b.y<TRAIN_HOLD-130?160:70)*dt);if(b.y>=TRAIN_HOLD)b.inPosition=true;return}
  // While the engine lives the train shunts along the line; knock it out and the wagons are sitting targets.
  if(loco.hp>0){b.holdAge+=dt;b.y=TRAIN_HOLD+Math.sin(b.holdAge*.5)*70}
  const live=()=>shots.filter(s=>s.battery).length;
  for(const [i,p]of b.parts.entries()){if(p.hp<=0)continue;const px=b.x,py=b.y+p.dy+(p.type==='gun'&&trainArt?TURRET_DY[i]:0),reach=trainArt?26:19,want=Math.atan2(player.y-py,player.x-px);
    if(p.type==='gun'){
      // Turrets track slowly, so a moving aircraft is led badly; the muzzle glints before each round.
      const diff=Math.atan2(Math.sin(want-p.aim),Math.cos(want-p.aim));p.aim+=clamp(diff,-1.5*dt,1.5*dt);
      p.clock-=dt*rate;
      if(p.clock<=0){p.clock=3.7;if(live()<8){const mx=px+Math.cos(p.aim)*reach,my=py+Math.sin(p.aim)*reach;shots.push({x:mx,y:my,vx:Math.cos(p.aim)*135,vy:Math.sin(p.aim)*135,battery:true,ground:true,shell:true});p.fire=.13;smokePuff(mx,my,5,.9,.4);shake=Math.max(shake,2)}}
    }else if(p.type==='mg'){
      b.mgClock-=dt*rate;if(b.mgClock<=0){b.mgBurst=3;b.mgTick=0;b.mgClock=3.4;p.aim=want}
      if(b.mgBurst>0){b.mgTick-=dt;if(b.mgTick<=0){b.mgBurst--;b.mgTick=.11;
        if(live()<8){const a=p.aim+rand(-.06,.06);shots.push({x:px-9,y:py,vx:Math.cos(a)*172,vy:Math.sin(a)*172,battery:true,ground:true});p.fire=.07}}}
    }}
  b.escortClock-=dt;if(b.escortClock<=0&&foes.length<3){b.escortClock=12;spawnEscorts();/* keep the escort off the line the player bombs along */const pair=foes.slice(-2);[110,310].forEach((x,i)=>{if(pair[i])pair[i].x=pair[i].base=x})}
}
function drawArmouredTrain(b){
  ctx.save();ctx.translate(b.x,b.y);
  ctx.fillStyle='#0c140e4d';ctx.beginPath();ctx.roundRect(-8,-113,26,238,4);ctx.fill();
  ctx.fillStyle='#20251e';ctx.fillRect(-1.5,-116,3,232);
  for(const [i,p]of b.parts.entries()){
    ctx.save();ctx.translate(0,p.dy);
    if(trainArt){
      const dead=p.hp<=0,cell=()=>ctx.drawImage(dead?trainDark:trainArt,TRAIN_CELL[i]*150,0,150,340,-HULL_W/2,-HULL_H/2,HULL_W,HULL_H);
      const turret=()=>{if(p.type!=='gun')return;ctx.save();ctx.translate(0,TURRET_DY[i]);ctx.rotate(p.aim+Math.PI/2);ctx.drawImage(dead?trainDark:trainArt,605,25,290,290,-TURRET_SIZE/2,-TURRET_SIZE/2,TURRET_SIZE,TURRET_SIZE);ctx.restore()};
      cell();turret();
      if(p.flash>0&&!dead){ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.55;cell();turret();ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over'}
      ctx.restore();continue;
    }
    if(p.hp<=0){
      ctx.fillStyle='#1d1f1a';ctx.beginPath();ctx.roundRect(-12,-27,24,54,3);ctx.fill();
      ctx.fillStyle='#34332b';ctx.fillRect(-9,-22,11,19);ctx.fillRect(-2,3,10,18);ctx.strokeStyle='#0f110e';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-11,-18);ctx.lineTo(9,-2);ctx.lineTo(-7,21);ctx.stroke();
      ctx.strokeStyle='#6e6654';ctx.lineWidth=.8;ctx.beginPath();ctx.moveTo(-12,-27);ctx.lineTo(-12,27);ctx.stroke();
      ctx.restore();continue;
    }
    // Hull: riveted plate, two-tone camouflage, a lit left edge and a shaded right one.
    ctx.fillStyle='#262b23';for(const y of [-20,-6,8,21])ctx.fillRect(-14,y-2.5,28,5);
    ctx.fillStyle='#454d3c';ctx.beginPath();ctx.roundRect(-12,-27,24,54,3);ctx.fill();
    ctx.fillStyle='#5b5a41';ctx.beginPath();ctx.ellipse(-4,-13,7,10,.5,0,7);ctx.ellipse(5,14,6,11,-.4,0,7);ctx.fill();
    ctx.fillStyle='#333b30';ctx.beginPath();ctx.ellipse(6,-17,5,7,0,0,7);ctx.ellipse(-6,12,4,8,.2,0,7);ctx.fill();
    ctx.fillStyle='#8f927a66';ctx.fillRect(-12,-25,1.6,50);ctx.fillStyle='#15191455';ctx.fillRect(9,-25,3,50);
    ctx.fillStyle='#1a1f1988';for(let y=-23;y<=23;y+=5.75){ctx.fillRect(-9.6,y,1,1);ctx.fillRect(7.6,y,1,1)}
    if(p.type==='loco'){
      ctx.fillStyle='#252b25';ctx.beginPath();ctx.roundRect(-8,-24,16,33,6);ctx.fill();
      ctx.strokeStyle='#666b58';ctx.lineWidth=1;for(const y of [-15,-6,3]){ctx.beginPath();ctx.moveTo(-7.5,y);ctx.lineTo(7.5,y);ctx.stroke()}
      ctx.fillStyle='#8a8d76aa';ctx.fillRect(-6,-22,1.4,29);
      ellipseDetail(0,14,5,5,'#11150f');ellipseDetail(0,14,3,3,'#3d3f35');ellipseDetail(0,-1,2.6,2.6,'#77796a');
      ctx.fillStyle='#39413a';ctx.fillRect(-10,-27,20,7);ctx.fillStyle='#c9aa64';ctx.fillRect(-3,24,6,1.6);
    }else if(p.type==='gun'){
      ellipseDetail(1.5,2,10.5,10.5,'#0c100c66');ellipseDetail(0,0,9.5,9.5,'#4f5846');ellipseDetail(-1.5,-1.5,6.5,6.5,'#677058');
      ctx.strokeStyle='#8f927a';ctx.lineWidth=.9;ctx.beginPath();ctx.arc(0,0,9.5,0,7);ctx.stroke();
      ctx.save();ctx.rotate(p.aim);ctx.fillStyle='#191d18';ctx.fillRect(4,-1.9,16,3.8);ctx.fillStyle='#6d705f';ctx.fillRect(4,-1.9,16,1);ctx.fillStyle='#2b302a';ctx.fillRect(1,-3.4,6,6.8);ctx.restore();
      ctx.fillStyle='#2a3029';ctx.fillRect(-8,-24,16,5);ctx.fillRect(-8,19,16,5);
    }else{
      ctx.fillStyle='#39413a';ctx.fillRect(-8,-22,16,44);ctx.fillStyle='#565d4b';ctx.fillRect(-8,-22,2,44);
      ctx.fillStyle='#12160f';for(const y of [-15,-4,7,18]){ctx.fillRect(-12.5,y-1.2,4,2.4);ctx.fillRect(8.5,y-1.2,4,2.4)}
      for(const y of [-11,11]){ellipseDetail(.8,y+.8,5,5,'#0c100c66');ellipseDetail(0,y,4.3,4.3,'#59624e');ellipseDetail(-1,y-1,2.4,2.4,'#737b63')}
    }
    if(p.flash>0){ctx.globalAlpha=.6;ctx.fillStyle='#fff6dc';ctx.beginPath();ctx.roundRect(-12,-27,24,54,3);ctx.fill();ctx.globalAlpha=1}
    ctx.restore();
  }
  ctx.restore();
  // Fire, muzzle flashes and the glint that warns of a shell.
  for(const p of b.parts){const x=b.x,y=b.y+p.dy;
    if(p.hp<=0){drawBlob(BLOB.smoke,x,y,15,.8);drawBlob(BLOB.fire,x+Math.sin(p.dy)*3,y+2,(b.wreck?7:9)+Math.sin(t*36+p.dy)*2,.9,true);continue}
    if(p.type==='gun'){const ty=y+(trainArt?TURRET_DY[b.parts.indexOf(p)]:0),reach=trainArt?27:20,mx=x+Math.cos(p.aim)*reach,my=ty+Math.sin(p.aim)*reach;
      if(p.fire>0)drawBlob(BLOB.flash,mx,my,15,p.fire/.13,true);
      else if(b.inPosition&&p.clock<.6)drawBlob(BLOB.flash,mx,my,3+(.6-p.clock)*10,.75,true)}
    else if(p.type==='mg'&&p.fire>0)drawBlob(BLOB.flash,x-10,y,7,.9,true);
  }
}
const luxTick=tickBoss,luxBattery=drawBattery,luxDown=bossDown,luxDetonate=detonate;
tickBoss=function(b,dt){if(b.kind==='armoured-train')tickTrain(b,dt);else luxTick(b,dt)};
drawBattery=function(b){if(b.kind==='armoured-train')drawArmouredTrain(b);else luxBattery(b)};
bossDown=function(){
  if(!boss||boss.kind!=='armoured-train'){luxDown();return}
  if(boss.dying)return;
  // A ground target cannot fall away: it burns out in a chain of secondary blasts, then the tally.
  const b=boss;b.dying=2.8;b.pop=0;b.hp=0;for(const p of b.parts)p.hp=0;shots=[];hazards=[];
  score+=b.reward;label(300,150,'POCIĄG PANCERNY ZNISZCZONY +'+b.reward);sound(90,.7,'sawtooth');
};
detonate=function(x,y,radius,damageBoss=false,source='bomb'){
  // Wreckage on the line throws earth and dust like any other ground hit.
  if(stage===LWOW&&source==='bomb')groundBlast=true;
  try{luxDetonate(x,y,radius,damageBoss,source)}finally{groundBlast=false}
  const b=boss;if(!b||b.kind!=='armoured-train'||b.dying||!damageBoss)return;
  // A bomb wrecks the wagon it lands on and shakes its neighbours.
  for(const p of b.parts){const d=Math.hypot(x-b.x,y-(b.y+p.dy));if(d<radius*.9)damageTrainPart(b,p,Math.round(46*(1-d/(radius*.9))))}
  syncTrain(b);
};

// ---------- per-frame glue
const luxUpdate=update;
update=function(dt){
  // The base game treats a boss as one box at its centre, which would swallow rounds meant for the
  // wagons beyond it. Rounds crossing that box are stepped aside for the base pass and put back after.
  const train=boss&&boss.kind==='armoured-train'&&state==='play'?boss:null;
  if(train){trainHits(train);for(const s of bullets)if(Math.abs(s.x-train.x)<27&&Math.abs(s.y-train.y)<34){s.x+=5000;s.parked=true}}
  luxUpdate(dt);
  if(train)for(const s of bullets)if(s.parked){s.x-=5000;s.parked=false}
  if(stage!==LWOW||state!=='play')return;
  // Emplacements that would come to rest in the river are placed on the near bank instead.
  if(lwowScene.ready)for(const g of ground){if(g.placed)continue;g.placed=true;const rest=g.y+(45-Math.min(t,45))*lwowScene.speed;if(rest>300&&rest<450)g.y-=rest-285}
  // One tethered balloon over the fields, as in the earlier stages.
  if(!lwowBalloon&&t>=20&&t<30){lwowBalloon=true;spawnBalloon();const e=foes[foes.length-1];e.x=e.base=150}
};
// Pale steam is a particle type of its own, drawn under the fire and smoke of the shared effects.
function drawSteam(){for(const p of fx){if(p.type!=='steam'||p.age<0)continue;const k=p.age/p.life;drawBlob(STEAM_BLOB,p.x,p.y,p.r+p.gr*k,p.a*(k<.15?k/.15:1-(k-.15)/.85))}}
const luxDraw=draw;
draw=function(){
  luxDraw();if(state!=='play'||paused||stage!==LWOW)return;
  ctx.save();ctx.beginPath();ctx.rect(0,fieldTop(),W,800-fieldTop());ctx.clip();drawSteam();ctx.restore();
};
statusEl.textContent='Kampania: Gorlice → San → Lwów 1920';

// ---------- supply train: painted rolling stock (engine, tender, box wagon, crates, tarpaulin)
let supplyArt=null,supplyDark=null;const supplyImage=new Image();
supplyImage.onload=()=>{supplyArt=supplyImage;supplyDark=sheet(750,340);const g=supplyDark.getContext('2d');g.drawImage(supplyImage,0,0);g.globalCompositeOperation='source-atop';g.globalAlpha=.74;g.fillStyle='#0b0c0a';g.fillRect(0,0,750,340)};
supplyImage.onerror=()=>{supplyArt=null};supplyImage.src='assets/supply-train-v1.png';
const drawnSupplyTrain=drawSupplyTrain;
drawSupplyTrain=function(){
  if(!supplyArt){drawnSupplyTrain();return}
  if(supplyTrain){const tr=supplyTrain;
    ctx.save();ctx.translate(RAIL_X,tr.y);
    ctx.fillStyle='#0c140e4d';ctx.beginPath();ctx.roundRect(-7,-252,24,280,4);ctx.fill();
    ctx.fillStyle='#20251e';ctx.fillRect(-1.2,-250,2.4,270);
    // The sprite's engine faces up the sheet; the train runs down the screen, so each cell is turned round.
    for(const [i,car]of tr.cars.entries()){ctx.save();ctx.translate(0,car.offset);ctx.rotate(Math.PI);ctx.drawImage(car.dead?supplyDark:supplyArt,Math.min(i,4)*150,0,150,340,-12.2,-27.6,24.4,55.2);ctx.restore()}
    ctx.restore();
    for(const car of tr.cars)if(car.dead){const y=tr.y+car.offset;drawBlob(BLOB.smoke,RAIL_X,y,13,.75);drawBlob(BLOB.fire,RAIL_X,y+1,6+Math.sin(t*34+car.offset)*1.6,.85,true)}
  }
  for(const s of railSteam){const k=s.age/s.life;drawBlob(STEAM_BLOB,s.x,s.y,6+k*19,(1-k)*.55)}
};

// ---------- sound for stage III, built from the same voices as the rest of the mix
function railPan(){return clamp((RAIL_X/600-.5)*1.5,-1,1)}
function railNear(y){return player?clamp(1.15-Math.hypot(RAIL_X-player.x,y-player.y)/520,.25,1):.6}
const railSound={chuff:0,clack:0,trainSeen:false,arrived:false,glint:[false,false,false,false]};
function chuff(y,level=1){noiseVoice({duration:.12,volume:.05*level*railNear(y),frequency:620,kind:'bandpass',pan:railPan(),rate:.8});toneVoice(74,.1,.03*level*railNear(y),railPan(),0,52)}
function whistle(y){for(const hz of [523,659])toneVoice(hz,.85,.035*railNear(y),railPan(),0,hz*.97);noiseVoice({duration:.85,volume:.02,frequency:3200,kind:'highpass',pan:railPan()})}
function tickRailSound(dt){
  const tr=supplyTrain,b=boss&&boss.kind==='armoured-train'?boss:null;
  if(!tr)railSound.trainSeen=false;
  if(tr&&!railSound.trainSeen&&tr.y>60){railSound.trainSeen=true;whistle(tr.y)}
  if(!b){railSound.arrived=false;railSound.glint.fill(false)}
  let pace=0,y=300,level=1;
  if(tr&&!tr.stopped&&tr.y>-40&&tr.y<1000){pace=.2;y=tr.y}
  if(b&&!b.dying&&b.parts[1].hp>0){y=b.y;level=1.25;pace=b.inPosition?.2+.5*(1-Math.abs(Math.cos(b.holdAge*.5))):.15}
  if(pace){railSound.chuff-=dt;if(railSound.chuff<=0){railSound.chuff=pace;chuff(y,level)}
    // Wheels over the rail joints: paired low knocks.
    railSound.clack-=dt;if(railSound.clack<=0){railSound.clack=pace*2.4;for(const delay of [0,.07])noiseVoice({duration:.04,volume:.03*level*railNear(y),frequency:260,pan:railPan(),delay})}}
  if(b){
    if(b.inPosition&&!railSound.arrived){railSound.arrived=true;toneVoice(1900,.9,.03,railPan(),0,1250);noiseVoice({duration:1.1,volume:.06,frequency:4800,kind:'highpass',pan:railPan()})}
    // The breech clacks shut a moment before each shell — the audible half of the muzzle glint.
    b.parts.forEach((p,i)=>{const armed=p.type==='gun'&&p.hp>0&&b.inPosition&&p.clock<.6;if(armed&&!railSound.glint[i])toneVoice(1250,.05,.03,railPan(),0,820);railSound.glint[i]=armed});
  }
}
const quietPartDown=trainPartDown;
trainPartDown=function(b,p){
  quietPartDown(b,p);const pan=railPan();
  // Plate tearing, then either the boiler letting go or ready ammunition cooking off.
  toneVoice(240,.6,.07,pan,.05,70);noiseVoice({duration:.5,volume:.08,frequency:1800,kind:'bandpass',pan,delay:.05,rate:.7});
  if(p.type==='loco')noiseVoice({duration:2.6,volume:.1,frequency:5200,kind:'highpass',pan,delay:.15});
  else for(let i=0;i<4;i++)noiseVoice({duration:.06,volume:.05,frequency:rand(1500,3200),kind:'bandpass',pan,delay:.3+i*rand(.12,.3)});
};
const soundUpdate=update;
update=function(dt){soundUpdate(dt);if(stage===LWOW&&state==='play'&&!muted)tickRailSound(dt)};
// The Balilla's engine runs a touch higher than the Albatros'; the fly-away gets a pass-by wash.
const soundTick=arcadeTick;let departureHeard=false;
arcadeTick=function(dt){
  soundTick(dt);
  if(state==='departure'){if(!departureHeard&&!muted){departureHeard=true;noiseVoice({duration:2.4,volume:.08,frequency:700,kind:'bandpass',rate:.5});toneVoice(120,2.2,.04,0,0,86)}return}
  departureHeard=false;
  if(stage!==LWOW||state!=='play'||paused||muted)return;
  const engine=typeof sampleAudio!=='undefined'&&sampleAudio.tracks?sampleAudio.tracks.engine:null;
  if(engine&&!engine.paused)engine.playbackRate=clamp(engine.playbackRate*1.09,.7,1.5);
};
