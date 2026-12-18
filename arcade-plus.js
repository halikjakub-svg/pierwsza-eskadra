'use strict';
// Arcade depth layer, loaded last. Five mechanics on top of every stage:
//  1. low-level bombing: a bomb released out of a loop (or dead on a ground target) is a precision hit
//  2. ace streak: kills in quick succession raise a score multiplier up to x4
//  3. three weapon pickups that cycle S / W / Z (rapid, spread, incendiary)
//  4. telegraphed fire: flak bursts are announced by a red ring; enemy rounds get a dark halo
//  5. enemy archetypes: scouts in a V, pursuit fighters from the flank, tachankas, guarded balloons
// All of it is arcade abstraction, not a model of period tactics.

const STREAK_WINDOW=2.5,PRECISION_WINDOW=1.5,FLAK_FUSE=.8,FLAK_RADIUS=40,WEAPON_TIME=10;
const WEAPON_LETTERS=['S','W','Z'],WEAPON_COLOR={S:'#6d3a25',W:'#2c4a66',Z:'#7c2a1c'},WEAPON_NAME={wide:'ROZRZUT',fire:'ZAPALAJĄCE'};
let streak={chain:0,mult:1,clock:0},weaponMode='',weaponClock=0,sinceLoop=99,flak=[],tachankaClock=6,precisionFlash=0;
function resetPlus(){streak={chain:0,mult:1,clock:0};weaponMode='';weaponBanner=null;weaponClock=0;sinceLoop=99;flak=[];tachankaClock=6;precisionFlash=0}
const plusStart=start,plusStage=startStage;
start=function(){const before=credits;plusStart();if(credits<before)resetPlus()};
startStage=function(n){plusStage(n);flak=[];tachankaClock=6;sinceLoop=99};

// ---------- 2. ace streak
function streakKill(){streak.chain++;streak.mult=Math.min(4,streak.chain);streak.clock=STREAK_WINDOW;if(streak.chain>1&&streak.chain<=4&&player)label(player.x,player.y-48,'SERIA ×'+streak.mult,'#ffe9a8')}
const plusDownFoe=downFoe;
downFoe=function(e){plusDownFoe(e);streakKill()};
if(typeof trainPartDown==='function'){const plusPartDown=trainPartDown;trainPartDown=function(b,p){plusPartDown(b,p);streakKill()}}

// ---------- 1. low-level bombing
const plusDetonate=detonate;
detonate=function(x,y,radius,damageBoss=false,source='bomb'){
  if(source!=='bomb'||(typeof rocketBlasting!=='undefined'&&rocketBlasting)){plusDetonate(x,y,radius,damageBoss,source);return} // rockets are never a precision release
  const bomb=dropped.find(b=>b.dead&&b.x===x&&b.y===y),direct=ground.some(g=>!g.dead&&Math.hypot(g.x-x,g.y-y)<20);
  const precise=(bomb&&bomb.precise)||direct,scoreBefore=score,targetsBefore=bombedTargets,hadBoss=boss,bossHp=boss?boss.hp:0;
  plusDetonate(x,y,precise?radius*1.35:radius,damageBoss,source);
  if(!precise)return;
  plusDetonate(x,y,radius*1.35,damageBoss,source); // the second half of the doubled blast
  if(bombedTargets>targetsBefore||score>scoreBefore||(hadBoss&&(!boss||boss.hp<bossHp))){score+=500;precisionFlash=.5;label(x,y-34,'PRECYZYJNE TRAFIENIE! +500','#ffe9a8')}
};

// ---------- 3. weapon pickups: the canister cycles S / W / Z while it falls
const plusItem=item;
item=function(x,y,type){plusItem(x,y,type);const i=items[items.length-1];if(i&&i.type==='rapid')i.type='weapon'};
// The letter cycles S, W, Z every 1.5 s, but freezes once the plane is close: you get the letter you flew at.
const WEAPON_LOCK=95;let weaponBanner=null;
function weaponLetter(i){if(i.lock)return i.lock;const l=WEAPON_LETTERS[Math.floor((12-i.life)/1.5)%3];
  if(player&&state==='play'&&i.life>0&&Math.hypot(i.x-player.x,i.y-player.y)<WEAPON_LOCK)i.lock=l;return l}
function takeWeapons(){
  for(const i of items){if(i.type!=='weapon'||i.life<=0||Math.hypot(i.x-player.x,i.y+55/60-player.y)>=32)continue;
    const letter=weaponLetter(i);
    if(letter==='S'){i.type='rapid';weaponBanner={text:'SZYBKI OGIEŃ',sub:'więcej pocisków na sekundę',color:'#ffe09a',age:0};continue} // the base game handles the rapid-fire pickup
    gainPower(i);weaponMode=letter==='W'?'wide':'fire';weaponClock=WEAPON_TIME;label(i.x,i.y,letter==='W'?'ROZRZUT · 3 WIĄZKI':'POCISKI ZAPALAJĄCE');i.type='taken';i.life=0;
    weaponBanner=letter==='W'?{text:'ROZRZUT',sub:'3 wiązki przez '+WEAPON_TIME+' s',color:'#bfe0ff',age:0}:{text:'POCISKI ZAPALAJĄCE',sub:'trafiony wróg płonie · '+WEAPON_TIME+' s',color:'#ffb27a',age:0}}
}
const plusDrawItem=drawItem;
drawItem=function(i){
  if(i.type!=='weapon'){plusDrawItem(i);return}
  plusDrawItem({...i,type:'ammo'});const letter=weaponLetter(i),x=i.x+Math.sin(t*2.2+i.x)*2;
  ctx.save();if(i.life<3&&Math.floor(i.life*8)%2)ctx.globalAlpha=.45;
  ellipseDetail(x,i.y,9.5,9.5,WEAPON_COLOR[letter]);ctx.strokeStyle='#ffe2a6';ctx.lineWidth=1.2;ctx.beginPath();ctx.arc(x,i.y,9.5,0,7);ctx.stroke();
  ctx.fillStyle='#ffe9bd';ctx.font='bold 12px Georgia';ctx.textAlign='center';ctx.fillText(letter,x,i.y+4.3);
  if(i.lock){ctx.strokeStyle='#ffd36b';ctx.lineWidth=1.6;ctx.globalAlpha=.6+.4*Math.sin(t*14);ctx.beginPath();ctx.arc(x,i.y,13.5,0,7);ctx.stroke()}ctx.restore();
};

// ---------- 4. telegraphed flak and readable enemy rounds
function tickFlak(dt){
  // Field guns no longer throw a single aimed shell: they burst a shrapnel round where the aircraft is heading.
  for(const s of shots){if(!s.shell||!s.ground||s.battery||s.y>=900)continue;s.y=999;
    if(flak.length<3)flak.push({x:clamp(player.x+bank*45+rand(-26,26),30,570),y:clamp(player.y+rand(-30,24),110,740),age:0})}
  for(const f of flak){f.age+=dt;if(f.age<FLAK_FUSE)continue;f.done=true;burst(f.x,f.y,18);
    if(evade<=0&&Math.hypot(f.x-player.x,f.y-player.y)<FLAK_RADIUS)hurt()}
  flak=flak.filter(f=>!f.done);
}
function drawFlak(){
  for(const f of flak){const k=f.age/FLAK_FUSE,r=FLAK_RADIUS*(1.7-.7*k);
    ctx.save();ctx.translate(f.x,f.y);ctx.strokeStyle='#ff5a3c';ctx.globalAlpha=.45+.5*k;ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,r,0,7);ctx.stroke();
    ctx.globalAlpha=.25+.3*k;ctx.fillStyle='#ff5a3c';ctx.beginPath();ctx.arc(0,0,FLAK_RADIUS,0,7);ctx.fill();
    ctx.globalAlpha=.9;ctx.lineWidth=1.4;ctx.beginPath();for(const [ax,ay]of [[1,0],[-1,0],[0,1],[0,-1]]){ctx.moveTo(ax*6,ay*6);ctx.lineTo(ax*15,ay*15)}ctx.stroke();ctx.restore()}
}
const plusProjectiles=drawProjectiles;
drawProjectiles=function(){
  // A dark halo keeps tracers legible over pale stubble, water and smoke alike.
  for(const s of shots)if(!s.shell)drawBlob(BLOB.smoke,s.x,s.y,10,.6);
  plusProjectiles();
  if(weaponMode==='fire')for(const b of bullets)if(!b.burn)drawBlob(BLOB.fire,b.x,b.y+6,6,.7,true);
  // the spread's side rounds carry a pale blue glow so they read over snow as well as forest
  ctx.save();ctx.globalCompositeOperation='lighter';for(const b of bullets)if(b.wide){const g=ctx.createRadialGradient(b.x,b.y+3,0,b.x,b.y+3,8);g.addColorStop(0,'#cfe8ffcc');g.addColorStop(1,'#cfe8ff00');ctx.fillStyle=g;ctx.fillRect(b.x-8,b.y-5,16,16)}ctx.restore();
};

// ---------- 5. archetypes
const plusWave=spawnWave;
spawnWave=function(){
  const first=foes.length,before=wave;plusWave();if(wave===before)return;
  const squad=foes.slice(first).filter(e=>!e.kind),mid=(squad.length-1)/2;
  if(wave%4===1)squad.forEach((e,i)=>{ // scouts: slow, tidy V — the formation bonus on offer
    e.role='scout';e.speed*=.72;e.base=e.x=300+(i-mid)*74;e.y=-60-Math.abs(i-mid)*40;e.fire=Math.max(e.fire,2.6)});
  else if(wave%4===3)squad.forEach((e,i)=>{ // pursuit: in from the flank, three seconds lining up, then away
    const dir=i%2?-1:1;e.role='hunter';e.x=e.base=dir>0?-45:645;e.y=135+i*44;e.hunt=3;e.fire=1.4;e.vy=40;
    e.move=(f,dt)=>{
      if(f.age<1.1){f.x+=dir*175*dt;f.y+=18*dt}
      else if(f.hunt>0){f.hunt-=dt;f.x+=clamp(player.x-f.x,-125*dt,125*dt);f.y+=14*dt;f.fire=Math.min(f.fire,1.15)}
      else{f.vy=Math.min(250,f.vy+230*dt);f.y+=f.vy*dt}
      f.base=f.x}});
};
function spawnTachanka(){const left=Math.random()<.5;ground.push({x:left?-34:634,y:rand(300,480),kind:'tachanka',dead:false,vx:left?54:-54,fire:1.4,flash:0,aim:0,dust:0})}
function tickGroundMovers(dt){
  // Tachankas belong to 1920; in 1915 the roads stay empty.
  if(typeof stage!=='undefined'&&String(currentBattle.date||'').startsWith('1920')){tachankaClock-=dt;if(tachankaClock<=0&&t<38){tachankaClock=8.5;spawnTachanka()}}
  for(const g of ground){if(g.kind!=='tachanka'||g.dead)continue;
    g.x+=g.vx*dt;if(g.x<-60||g.x>660){g.y=900;continue}
    g.dust-=dt;if(g.dust<=0){g.dust=.16;fx.push({type:'dust',x:g.x-Math.sign(g.vx)*16,y:g.y+rand(-4,4),vx:-g.vx*.2,vy:rand(-6,2),r:4,gr:9,age:0,life:.9,a:.4})}
    g.fire-=dt;g.aim=Math.atan2(player.y-g.y,player.x-g.x);
    if(g.fire<=0&&g.x>40&&g.x<560&&g.y>90&&g.y<620){g.fire=2.8;if(shots.filter(s=>s.ground).length<9){for(let i=-1;i<=1;i++){const a=g.aim+i*.08;shots.push({x:g.x,y:g.y,vx:Math.cos(a)*150,vy:Math.sin(a)*150,ground:true})}g.flash=.14}}}
  // While a boss is up the emplacements fire at half pace, so its own pattern stays readable.
  if(boss)for(const g of ground)if(!g.dead&&typeof g.fire==='number')g.fire+=dt*.5;
  // Every balloon gets a machine-gun nest by its winch.
  for(const e of foes){if(e.kind!=='balloon'||e.guarded||e.age<.05)continue;e.guarded=true;ground.push({x:clamp(e.x+(e.x>300?-46:46),50,550),y:e.y+62,kind:'mg',dead:false,fire:2.2,flash:0,aim:0})}
}
const plusGroundTarget=drawGroundTarget;
drawGroundTarget=function(g){
  if(g.kind!=='tachanka'||g.dead){plusGroundTarget(g);return}
  ctx.save();ctx.translate(g.x,g.y);if(g.vx<0)ctx.scale(-1,1);
  ellipseDetail(2,6,30,12,'#1b24184d');
  // Two horses in harness, the sprung cart, the Maxim over the tail.
  for(const y of [-5,5]){const bob=Math.sin(t*14+y)*.8;ellipseDetail(17+bob,y,8.5,3.4,'#5a4330');ellipseDetail(26+bob,y,3.2,2.2,'#49362a');ellipseDetail(11+bob,y,2,3,'#2f2620')}
  ctx.strokeStyle='#2c261d';ctx.lineWidth=.9;ctx.beginPath();ctx.moveTo(8,0);ctx.lineTo(28,0);ctx.stroke();
  ctx.fillStyle='#1d1c17';for(const [x,y]of [[-13,-7.5],[-13,7.5],[1,-7.5],[1,7.5]])ctx.fillRect(x-3,y-1.2,6,2.4);
  ctx.fillStyle='#6d5637';ctx.beginPath();ctx.roundRect(-17,-6,24,12,2);ctx.fill();ctx.fillStyle='#8b7048';ctx.fillRect(-16,-5,22,2);ctx.fillStyle='#3a3023';ctx.fillRect(-17,4,24,2);
  ellipseDetail(1,0,2.4,2.4,'#7c7a5f');ellipseDetail(-7,-2.5,2.2,2.2,'#77755c');ellipseDetail(-7,2.5,2.2,2.2,'#6f6d55');
  ctx.save();ctx.translate(-12,0);ctx.rotate((g.vx<0?Math.PI-g.aim:g.aim));ctx.fillStyle='#22271f';ctx.fillRect(0,-1.3,12,2.6);ctx.fillStyle='#4c5644';ctx.fillRect(-3,-3,6,6);
  if(g.flash>0)ellipseDetail(15,0,6,3.5,'#ffe7a4');ctx.restore();
  ctx.restore();
  ctx.save();ctx.translate(g.x,g.y);ctx.strokeStyle='#ebcc8d';ctx.lineWidth=1.5;for(const sx of [-1,1])for(const sy of [-1,1]){ctx.beginPath();ctx.moveTo(sx*34,sy*10);ctx.lineTo(sx*34,sy*17);ctx.lineTo(sx*27,sy*17);ctx.stroke()}ctx.restore();
};

// ---------- per-frame glue
const plusUpdate=update;
update=function(dt){
  const scoreBefore=score,hullBefore=hull,livesBefore=hp,targetsBefore=bombedTargets,inFinale=!!finale,looping=evade>0;
  for(const b of bullets)b.seen=true;for(const b of dropped)b.seen=true;for(const e of foes)e.hpBefore=e.hp;
  if(state==='play'&&player)takeWeapons();
  plusUpdate(dt);
  if(state!=='play'||!player)return;
  // streak bookkeeping; the multiplier applies to everything scored this frame except the end-of-patrol tally
  for(let i=targetsBefore;i<bombedTargets;i++)streakKill();
  if(hull<hullBefore||hp<livesBefore)streak={chain:0,mult:1,clock:0};
  if(streak.clock>0){streak.clock-=dt;if(streak.clock<=0)streak={chain:0,mult:1,clock:0}}
  if(score>scoreBefore&&streak.mult>1&&!inFinale&&!finale)score+=(score-scoreBefore)*(streak.mult-1);
  // low-level window opens as the loop ends
  if(evade>0)sinceLoop=0;else sinceLoop+=dt;if(looping&&evade<=0)sinceLoop=0;
  for(const b of dropped)if(!b.seen){b.seen=true;b.precise=sinceLoop<PRECISION_WINDOW}
  precisionFlash=Math.max(0,precisionFlash-dt);
  // weapon modes
  weaponClock=Math.max(0,weaponClock-dt);if(weaponClock<=0)weaponMode='';if(weaponBanner&&(weaponBanner.age+=dt)>1.9)weaponBanner=null;
  if(weaponMode==='wide')for(const b of bullets.slice()){if(b.seen)continue;b.seen=true;bullets.push({x:b.x,y:b.y,vx:b.x<player.x?-215:215,seen:true,wide:true})}
  for(const e of foes){
    if(weaponMode==='fire'&&e.hp>0&&e.hp<e.hpBefore){if(e.burnHit)e.burnHit=false;else e.burn=e.kind==='balloon'?4.5:2.4}
    if(!(e.burn>0))continue;e.burn-=dt;e.burnTick=(e.burnTick||0)-dt;
    if(e.burnTick<=0){e.burnTick=e.kind==='balloon'?.25:.45;e.burnHit=true;bullets.push({x:e.x,y:e.y+8,vx:0,seen:true,burn:true});smokePuff(e.x,e.y,5,1,.4)}}
  if(!finale){tickFlak(dt);tickGroundMovers(dt)}else flak=[];
};
const plusDraw=draw;
draw=function(){
  plusDraw();if(state!=='play'||paused||!player)return;
  ctx.save();ctx.beginPath();ctx.rect(0,fieldTop(),W,800-fieldTop());ctx.clip();
  for(const e of foes)if(e.burn>0)drawBlob(BLOB.fire,e.x,e.y,9+Math.sin(t*40+e.x)*2,.9,true);
  drawFlak();
  // the bomb sight glows while a precision release is on
  if(sinceLoop<PRECISION_WINDOW&&ammo>0&&!finale&&!heavyPlane()){const sx=player.x,sy=player.y-93,k=1-sinceLoop/PRECISION_WINDOW;ctx.strokeStyle='#ffd36b';ctx.globalAlpha=.5+.5*k;ctx.lineWidth=2.2;ctx.beginPath();ctx.arc(sx,sy,14+4*Math.sin(t*18),0,7);ctx.stroke();
    ctx.fillStyle='#ffe9a8';ctx.font='bold 10px monospace';ctx.textAlign='center';ctx.fillText('LOT KOSZĄCY',sx,sy-24);ctx.globalAlpha=1}
  if(precisionFlash>0){ctx.globalAlpha=precisionFlash*.35;ctx.fillStyle='#ffe9a8';ctx.fillRect(0,fieldTop(),W,800-fieldTop());ctx.globalAlpha=1}
  // streak and weapon read-outs, tucked under the boss bar
  let y=152;ctx.textAlign='left';
  if(streak.mult>1){ctx.fillStyle='#0f1a14c8';ctx.beginPath();ctx.roundRect(10,y-16,96,30,4);ctx.fill();ctx.fillStyle='#ffe09a';ctx.font='bold 15px Georgia';ctx.fillText('SERIA ×'+streak.mult,18,y+1);
    ctx.fillStyle='#3a4034';ctx.fillRect(18,y+6,80,3);ctx.fillStyle='#e4bc6c';ctx.fillRect(18,y+6,80*clamp(streak.clock/STREAK_WINDOW,0,1),3);y+=36}
  if(weaponBanner){const wb=weaponBanner,a=clamp(Math.min(wb.age/.15,(1.9-wb.age)/.4),0,1);ctx.globalAlpha=a;ctx.textAlign='center';
    ctx.fillStyle='#0f1a14d0';ctx.beginPath();ctx.roundRect(W/2-150,236,300,54,8);ctx.fill();ctx.strokeStyle=wb.color;ctx.lineWidth=1.2;ctx.stroke();
    ctx.fillStyle=wb.color;ctx.font='bold 22px Georgia';ctx.fillText(wb.text,W/2,260);ctx.fillStyle='#e8dfc7';ctx.font='12px Georgia';ctx.fillText(wb.sub,W/2,280);ctx.globalAlpha=1;ctx.textAlign='left'}
  if(weaponMode){ctx.fillStyle='#0f1a14c8';ctx.beginPath();ctx.roundRect(10,y-16,128,24,4);ctx.fill();ctx.fillStyle=weaponMode==='fire'?'#ffb27a':'#bfe0ff';ctx.font='bold 11px monospace';ctx.fillText(WEAPON_NAME[weaponMode]+' '+Math.ceil(weaponClock)+'s',18,y)}
  ctx.restore();
};
statusEl.textContent='Seria zestrzeleń mnoży punkty · bomba po pętli = precyzyjne trafienie';
