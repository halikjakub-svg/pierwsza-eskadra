'use strict';
// Stage VII: the Niemen, September 1920 — the last great battle of the war, fought around
// Grodno. Forest, a wide river with barges to bomb, and a fort of the Grodno fortress as
// the first stationary, multi-part boss: knock out the shoulder guns to open the casemate.
// History and fiction: the battle, Grodno and its ring of forts are real. An air assault
// reducing a fort gun by gun, the river traffic and every placement are arcade inventions.
const STAGE_NIEMEN=7,FORT_X=350,FORT_Y=300,FORT_SPAN=330;
// The river as painted: a band of the terrain strip in strip pixels (strip is 900 x 2700).
const NIEMEN_RIVER=[795,1000];
// Fort works, offsets from the centre of the fort. `core` is sealed until both shoulder guns are out.
const FORT_PARTS=[
  {type:'gun',dx:-104,dy:-15,hp:95,name:'DZIAŁO LEWE',points:1500},
  {type:'gun',dx:104,dy:-15,hp:95,name:'DZIAŁO PRAWE',points:1500},
  {type:'mg',dx:-40,dy:49,hp:55,name:'GNIAZDO KM',points:800},
  {type:'mg',dx:40,dy:49,hp:55,name:'GNIAZDO KM',points:800},
  {type:'core',dx:1,dy:-8,hp:150,name:'KOPUŁA PANCERNA',points:3000}];
battles.push({id:'niemen-1920',date:'1920-09-23',player:'balilla',boss:'grodno-fort',finale:'Fort twierdzy Grodno',bossEntrySeconds:45,balance:{bossHealth:FORT_PARTS.reduce((s,p)=>s+p.hp,0),bombDamage:0,weakpointDamage:0,targetBossSeconds:[30,45]}});
STAGE_INFO[7]={roman:'VII',title:'NAD NIEMNEM',date:'WRZESIEŃ 1920',sub:'PUSZCZA · PRZEPRAWY · FORT GRODNA'};
ZONES_1920[7]=[[0,'PUSZCZA','LASY NAD NIEMNEM'],[16,'NIEMEN','PRZEPRAWY I BARKI'],[34,'GRODNO','FORT TWIERDZY']];
scenes1920[7]=paintedScene('assets/niemen-grodno-v1.jpg',-100,null);
const fortArt=artSprite('assets/grodno-fort-v1.png');
const niemenFoe=spriteSources.foe;
spriteSources.foe=()=>stage===STAGE_NIEMEN&&nieuportArt.sprite?[nieuportArt.sprite,aircraftPixelSpan('nieuport-24bis')]:niemenFoe();
function stripTop(){const s=scenes1920[STAGE_NIEMEN];return H-s.height+Math.min(t,45)*s.speed}

// ---------- river traffic: barges are bomb targets, worth more than an emplacement
let barges=[],bargeClock=0,fortParts=null;
function spawnBarge(){
  const left=Math.random()<.5,lane=NIEMEN_RIVER[0]+rand(.28,.72)*(NIEMEN_RIVER[1]-NIEMEN_RIVER[0]);
  barges.push({x:left?-50:650,iy:lane,y:lane+stripTop(),vx:left?24:-24,hp:12,flash:0,sunk:0,wake:0});
}
function sinkBarge(b,how){
  b.hp=0;b.sunk=.01;groundBlast=true;burst(b.x,b.y,30);groundBlast=false;
  score+=600*(double>0?2:1);bombedTargets++;label(b.x,b.y-18,'BARKA ZATOPIONA +600','#ffba70');if(Math.random()<.35)item(b.x,b.y+10,'ammo');
  if(typeof streakKill==='function')streakKill();
}
function drawBarge(b){
  ctx.save();ctx.translate(b.x,b.y);if(b.vx<0)ctx.scale(-1,1);
  if(b.sunk>0){ctx.globalAlpha=clamp(1-b.sunk/2.6,0,1)}
  // Wake, hull, plank deck, cargo under tarpaulins, a small deckhouse aft.
  if(!b.sunk){ctx.strokeStyle='#dfe9e055';ctx.lineWidth=1.2;for(const s of [-1,1]){ctx.beginPath();ctx.moveTo(-28,s*6);ctx.lineTo(-52-Math.sin(t*3+b.iy)*3,s*13);ctx.stroke()}}
  ctx.fillStyle='#10150f55';ctx.beginPath();ctx.ellipse(2,4,34,11,0,0,7);ctx.fill();
  ctx.fillStyle=b.flash>0?'#f1e6c4':'#4a3a26';ctx.beginPath();ctx.moveTo(-30,-9);ctx.lineTo(22,-9);ctx.lineTo(34,0);ctx.lineTo(22,9);ctx.lineTo(-30,9);ctx.closePath();ctx.fill();
  ctx.fillStyle='#7b6541';ctx.fillRect(-27,-6.5,48,13);ctx.strokeStyle='#5d4b30';ctx.lineWidth=.6;for(let x=-22;x<20;x+=6){ctx.beginPath();ctx.moveTo(x,-6.5);ctx.lineTo(x,6.5);ctx.stroke()}
  ctx.fillStyle='#59603f';ctx.fillRect(-8,-5,12,10);ctx.fillStyle='#6a6f4a';ctx.fillRect(6,-5,11,10);ctx.fillStyle='#3a3226';ctx.fillRect(-25,-4.5,11,9);ctx.fillStyle='#8a7a55';ctx.fillRect(-23,-3,7,6);
  ctx.restore();
  if(b.sunk>0&&b.sunk<1.4){drawBlob(BLOB.smoke,b.x,b.y,13,.6);ctx.strokeStyle='#e9f2ea88';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(b.x,b.y,10+b.sunk*26,0,7);ctx.stroke()}
}

// ---------- boss: a fort of the Grodno fortress
function fortY(){return FORT_Y+stripTop()}
function spawnFort(){
  const total=currentBattle.balance.bossHealth;
  boss={x:-500,y:0,hp:total,max:total,fire:1,aircraft:false,kind:'fort',name:'FORT GRODNA',reward:8000,age:0,dying:0,pop:0,escortClock:9,fanClock:3,open:false,
    fort:FORT_PARTS.map((p,i)=>Object.assign({},p,{max:p.hp,flash:0,aim:Math.PI/2,clock:1.6+i*.7,burst:0,tick:0,smoke:0,muzzle:0,ping:0}))};
  fortParts=boss.fort;ammo=Math.max(ammo,6);label(300,470,'FORT GRODNA · NAJPIERW DZIAŁA NA BARKACH');sound(120,.6,'sawtooth');
}
function fortPartDown(b,p){
  const x=FORT_X+p.dx,y=fortY()+p.dy;groundBlast=true;burst(x,y,45);groundBlast=false;
  score+=p.points*(double>0?2:1);label(x,y-24,p.name+' +'+p.points,'#ffba70');
  if(p.type!=='core')item(x,y+26,b.fort.filter(o=>o.hp<=0).length%2?'ammo':'repair');
  if(typeof streakKill==='function')streakKill();
  if(!b.open&&b.fort.filter(o=>o.type==='gun').every(o=>o.hp<=0)){b.open=true;label(300,fortY()-58,'KOPUŁA ODSŁONIĘTA','#ffe9a8');sound(240,.4,'triangle')}
}
function damageFort(b,p,amount){
  if(p.hp<=0||b.dying)return false;
  // The cupola shrugs everything off while the shoulder guns still cover it.
  if(p.type==='core'&&!b.open){if(p.ping<=0){p.ping=.5;label(FORT_X,fortY()+p.dy-20,'PANCERZ','#c9d2c0')}return false}
  p.hp=Math.max(0,p.hp-amount);p.flash=.08;if(p.hp<=0)fortPartDown(b,p);
  b.hp=b.fort.reduce((s,o)=>s+o.hp,0);
  if(b.fort.find(o=>o.type==='core').hp<=0&&!b.dying){for(const o of b.fort)o.hp=0;b.hp=0;b.dying=2.6;shots=[]}
  return true;
}
function fortHits(b){
  const fy=fortY();
  for(const s of bullets){if(s.y<-20)continue;
    for(const p of b.fort){const r=p.type==='mg'?13:19;if(p.hp<=0||Math.abs(s.x-(FORT_X+p.dx))>r||Math.abs(s.y-(fy+p.dy))>r)continue;hitSpark(s.x,s.y);s.y=-100;damageFort(b,p,1);break}}
}
function tickFort(b,dt){
  b.age+=dt;const fy=fortY();
  for(const p of b.fort){p.flash=Math.max(0,p.flash-dt);p.muzzle=Math.max(0,p.muzzle-dt);p.ping=Math.max(0,p.ping-dt);
    if(p.hp<=0){p.smoke-=dt;if(p.smoke<=0){p.smoke=.14;smokePuff(FORT_X+p.dx+rand(-5,5),fy+p.dy,8,2,.45)}}}
  if(b.dying){b.dying-=dt;b.pop-=dt;shots=[];
    if(b.pop<=0){b.pop=.22;groundBlast=true;burst(FORT_X+rand(-130,130),fy+rand(-50,60),b.dying<.5?45:20);groundBlast=false}
    if(b.dying<=0){score+=b.reward;boss=null;hazards=[];finale={phase:'tally',age:0,rows:tallyRows()};label(300,200,'FORT ZDOBYTY · NIEMEN WOLNY +'+b.reward)}
    return}
  // The fort does the shooting here: field emplacements around it hold their fire.
  for(const g of ground)if(!g.dead&&typeof g.fire==='number')g.fire+=dt*.5;
  const dead=b.fort.filter(p=>p.hp<=0).length,rate=1+dead*.2,live=()=>shots.filter(s=>s.battery).length;
  for(const p of b.fort){if(p.hp<=0)continue;const px=FORT_X+p.dx,py=fy+p.dy,want=Math.atan2(player.y-py,player.x-px);
    if(p.type==='gun'){
      // Fortress guns traverse slowly and throw heavy, slow shells; the muzzle glints first.
      const diff=Math.atan2(Math.sin(want-p.aim),Math.cos(want-p.aim));p.aim+=clamp(diff,-1.3*dt,1.3*dt);
      p.clock-=dt*rate;if(p.clock<=0){p.clock=5;if(live()<9){shots.push({x:px+Math.cos(p.aim)*20,y:py+Math.sin(p.aim)*20,vx:Math.cos(p.aim)*138,vy:Math.sin(p.aim)*138,battery:true,shell:true});p.muzzle=.14}}
    }else if(p.type==='mg'){
      p.aim=want;p.clock-=dt*rate;if(p.clock<=0){p.clock=3.6;p.burst=2;p.tick=0}
      if(p.burst>0){p.tick-=dt;if(p.tick<=0){p.tick=.12;p.burst--;if(live()<12){const a=want+rand(-.06,.06);shots.push({x:px,y:py,vx:Math.cos(a)*168,vy:Math.sin(a)*168,battery:true});p.muzzle=.07}}}
    }else if(b.open){
      // The opened casemate answers with a slow fan from its embrasures.
      p.aim=Math.PI/2;b.fanClock-=dt*rate;if(b.fanClock<=0){b.fanClock=4.2;if(live()<=6)for(let i=-2;i<=2;i++)shots.push({x:px,y:py+14,vx:Math.sin(i*.3)*128,vy:Math.cos(i*.3)*128,battery:true});p.muzzle=.12}
    }}
  b.escortClock-=dt;if(b.escortClock<=0&&foes.length<3&&typeof spawnEscorts==='function'){b.escortClock=16;spawnEscorts()}
}
function drawFort(){
  const fy=fortY();if(fy<-130||stage!==STAGE_NIEMEN)return;
  const sprite=fortArt.sprite,parts=fortParts;
  if(sprite){const w=FORT_SPAN,h=w*sprite.h/sprite.w;ctx.drawImage(sprite.image,FORT_X-w/2,fy-h/2,w,h)}
  else{ctx.fillStyle='#5f6a45';ctx.beginPath();ctx.moveTo(FORT_X-160,fy-40);ctx.lineTo(FORT_X+160,fy-40);ctx.lineTo(FORT_X+140,fy+50);ctx.lineTo(FORT_X,fy+85);ctx.lineTo(FORT_X-140,fy+50);ctx.closePath();ctx.fill();ctx.fillStyle='#8a7c5c';ctx.fillRect(FORT_X-40,fy-30,80,56)}
  for(const def of FORT_PARTS.map((d,i)=>parts?parts[i]:Object.assign({hp:d.hp,flash:0,aim:Math.PI/2,muzzle:0,clock:9},d))){
    const x=FORT_X+def.dx,y=fy+def.dy;
    if(def.hp<=0){ellipseDetail(x,y,def.type==='mg'?11:17,def.type==='mg'?9:14,'#14110ccc');drawBlob(BLOB.smoke,x,y,def.type==='mg'?9:13,.8);if(boss)drawBlob(BLOB.fire,x,y+2,5+Math.sin(t*36+def.dx)*1.4,.9,true);continue}
    if(def.type==='gun'){
      ctx.save();ctx.translate(x,y);ctx.rotate(def.aim);ctx.fillStyle='#1b1d16';ctx.fillRect(0,-2.6,24,5.2);ctx.fillStyle='#2e3326';ctx.fillRect(-9,-6,16,12);ctx.fillStyle='#454b38';ctx.fillRect(-6,-9,5,18);ctx.restore();
      if(def.flash>0)drawBlob(BLOB.flash,x,y,12,.7,true);
      if(def.muzzle>0)drawBlob(BLOB.flash,x+Math.cos(def.aim)*26,y+Math.sin(def.aim)*26,11,.9,true);
      else if(boss&&def.clock<.5)drawBlob(BLOB.flash,x+Math.cos(def.aim)*25,y+Math.sin(def.aim)*25,3+(.5-def.clock)*9,.7,true);
    }else if(def.type==='mg'){
      ctx.save();ctx.translate(x,y);ctx.rotate(def.aim);ctx.fillStyle='#1b1d16';ctx.fillRect(0,-1.2,12,2.4);ctx.fillStyle='#3b4130';ctx.fillRect(-4,-3.5,7,7);ctx.restore();
      if(def.flash>0)drawBlob(BLOB.flash,x,y,8,.7,true);if(def.muzzle>0)drawBlob(BLOB.flash,x+Math.cos(def.aim)*14,y+Math.sin(def.aim)*14,6,.9,true);
    }else{
      // Cupola: sealed and dull until the shoulders fall, then a lit ring marks it as the target.
      const open=boss&&boss.open;ellipseDetail(x,y,15,15,def.flash>0?'#f1e6c4':open?'#6d7262':'#4d5247');ellipseDetail(x-3,y-3,8,8,open?'#8b917f':'#62685b');
      if(open){ctx.strokeStyle='#ffd98a';ctx.lineWidth=1.6;ctx.globalAlpha=.55+.35*Math.sin(t*6);ctx.beginPath();ctx.arc(x,y,20,0,7);ctx.stroke();ctx.globalAlpha=1}
      if(def.muzzle>0)drawBlob(BLOB.flash,x,y+16,9,.9,true);
    }}
}
const niemenBoss=spawnBoss,niemenTick=tickBoss,niemenBattery=drawBattery,niemenDetonate=detonate;
spawnBoss=function(){if(stage===STAGE_NIEMEN)spawnFort();else niemenBoss()};
tickBoss=function(b,dt){if(b.kind==='fort')tickFort(b,dt);else niemenTick(b,dt)};
drawBattery=function(b){if(b.kind!=='fort')niemenBattery(b)}; // the fort is drawn with the ground
detonate=function(x,y,radius,damageBoss=false,source='bomb'){
  niemenDetonate(x,y,radius,damageBoss,source);
  if(source!=='bomb'||stage!==STAGE_NIEMEN)return;
  for(const b of barges)if(b.hp>0&&Math.hypot(b.x-x,b.y-y)<radius*.8+16)sinkBarge(b);
  if(boss&&boss.kind==='fort'&&!boss.dying){const fy=fortY(),reach=radius*.9+12;
    for(const p of boss.fort){const d=Math.hypot(FORT_X+p.dx-x,fy+p.dy-y);if(p.hp>0&&d<reach)damageFort(boss,p,Math.max(8,Math.round(40*(1-d/reach))))}}
};
const niemenStage=startStage;
startStage=function(n){
  niemenStage(n);barges=[];bargeClock=0;fortParts=null;
  if(n===STAGE_NIEMEN)statusEl.textContent='NIEMEN 1920 · Puszcza, barki na rzece, fort Grodna';
};
const niemenUpdate=update;
update=function(dt){
  if(stage===STAGE_NIEMEN&&state==='play'&&boss&&boss.kind==='fort'&&!boss.dying)fortHits(boss);
  niemenUpdate(dt);
  if(stage!==STAGE_NIEMEN||state!=='play'||!player)return;
  const top=stripTop(),river=[NIEMEN_RIVER[0]+top,NIEMEN_RIVER[1]+top];
  // Nothing is dug in on the water or inside the fort: such emplacements move to the near bank or the glacis.
  for(const g of ground){if(g.placed7)continue;g.placed7=true;
    if(g.y>river[0]-8&&g.y<river[1]+8)g.y=river[0]-22;
    const fy=fortY();if(Math.abs(g.x-FORT_X)<FORT_SPAN/2+10&&Math.abs(g.y-fy)<105)g.y=fy+125}
  bargeClock-=dt;
  if(bargeClock<=0&&river[1]>60&&river[0]<640&&!boss&&barges.filter(b=>b.hp>0).length<2){bargeClock=rand(3.2,5);spawnBarge()}
  for(const b of barges){b.y=b.iy+top;b.flash=Math.max(0,b.flash-dt);
    if(b.sunk>0){b.sunk+=dt;continue}
    b.x+=b.vx*dt;
    for(const s of bullets){if(s.y<-20||Math.abs(s.x-b.x)>32||Math.abs(s.y-b.y)>10)continue;hitSpark(s.x,s.y);s.y=-100;b.hp--;b.flash=.08;if(b.hp<=0){sinkBarge(b);break}}}
  barges=barges.filter(b=>b.sunk<2.6&&b.x>-70&&b.x<670&&b.y<840);
};
const niemenBackground=background;
background=function(){niemenBackground();if(state!=='play'||stage!==STAGE_NIEMEN)return;
  ctx.save();ctx.beginPath();ctx.rect(0,fieldTop(),W,800-fieldTop());ctx.clip();
  const waterY=stripTop()+835;
  if(scenes1920[stage].ready&&waterY<760&&waterY>5&&typeof scoutStill!=='undefined'&&!scoutStill){
    ctx.save();ctx.fillStyle='#ffedbe';
    for(let i=0;i<85;i++){
      const x=55+(i*137+t*(5+i%5))%560,y=waterY+i*31%78;
      const wave=(1+Math.sin(t*2.7+i*19))*.5;
      ctx.globalAlpha=.35*wave*wave;
      ctx.fillRect(x,y+Math.sin(i+t)*1.5,2+9*wave,1.2);
    }
    ctx.restore();
  }
  for(const b of barges)drawBarge(b);drawFort();ctx.restore()};
statusEl.textContent='Kampanie: 1915 Gorlice · San — 1920 Brody · Lwów · Wkra · Komarów · Niemen';
