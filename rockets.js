'use strict';
// Second weapon and something worth aiming the gun at, loaded after every stage layer.
//  1. Le Prieur rockets: a rippled salvo of four from the wing struts on R (or V). A small
//     stock, topped up by a pickup. Each one bursts on what it meets, or at the end of its run.
//  2. Ammunition and fuel dumps beside the emplacements: the only ground targets machine-gun
//     fire can set off. One goes up, the next follows a moment later, and the blast takes
//     nearby emplacements and low aircraft with it.
// Le Prieur rockets are real (1916, fired at balloons); carrying them on these sorties,
// their punch and the neat rows of dumps are arcade inventions.
const ROCKET_MAX=10,ROCKET_START=4,ROCKET_RANGE=430,ROCKET_RADIUS=40,ROCKET_FRAGS=12,ROCKET_PODS=[[-23,-30],[-15,-10],[15,10],[23,30]];
const DUMP_HP=5,CHAIN_RADIUS=84,CHAIN_DELAY=.24,TOUCH_ROCKET=[548,532];
// A later campaign can take the rockets off the aircraft altogether (the Allied fronts from 1940).
let rocketsOff=false;
let rockets=ROCKET_START,rocketCooldown=0,rocketQueue=[],cookOffs=[],dumpClock=5,chainLinkNow=0,chainGift=0,rocketsFired=0,chainsSet=0;
function resetRockets(){inFlight=[];rocketCooldown=0;rocketQueue=[];cookOffs=[];dumpClock=5;chainLinkNow=0;chainGift=0}
const rkStart=start,rkStage=startStage,rkAction=arcadeAction;
start=function(){const before=credits;rkStart();if(credits<before){rockets=ROCKET_START;resetRockets()}};
startStage=function(n){rkStage(n);rockets=Math.max(rockets,ROCKET_START);resetRockets()};
arcadeAction=function(){const before=state;rkAction();if(before==='continue'&&state==='play'){rockets=Math.max(rockets,ROCKET_START);resetRockets()}};

// ---------- sound: noise and short thumps only, nothing sustained
function rocketPan(x){return clamp((x/600-.5)*1.4,-1,1)}
function rocketWhoosh(x){const pan=rocketPan(x);noiseVoice({duration:.42,volume:.1,frequency:1500,kind:'bandpass',pan,rate:1.5});noiseVoice({duration:.3,volume:.05,frequency:5200,kind:'highpass',pan,delay:.03})}
function rocketBang(x){const pan=rocketPan(x);noiseVoice({duration:.05,volume:.16,frequency:3400,kind:'highpass',pan});noiseVoice({duration:.45,volume:.15,frequency:280,pan,rate:.55});toneVoice(92,.3,.1,pan*.5,0,38)}
function chainBoom(x,link){
  const pan=rocketPan(x),big=Math.min(1.5,1+link*.12);
  noiseVoice({duration:.07,volume:.2,frequency:3000,kind:'highpass',pan});
  noiseVoice({duration:1.1,volume:.2*big,frequency:190,pan,delay:.02,rate:.42});toneVoice(64,1,.22*big,pan*.4,0,24);
  for(let i=0;i<6;i++)noiseVoice({duration:rand(.03,.07),volume:rand(.03,.06),frequency:rand(1800,4800),kind:'highpass',pan:clamp(pan+rand(-.4,.4),-1,1),delay:rand(.25,1.3)});
  if(typeof film!=='undefined')film.duck=Math.min(film.duck,.35);
}
function cookCrackle(x){noiseVoice({duration:.035,volume:rand(.05,.09),frequency:rand(2400,4600),kind:'highpass',pan:rocketPan(x)})}

// ---------- 1. rockets
function fireRockets(){
  if(rocketsOff||state!=='play'||paused||!player||rockets<=0||rocketCooldown>0||evade>0||finale)return false;
  rockets--;rocketsFired++;rocketCooldown=1.2;
  ROCKET_PODS.forEach(([dx,vx],i)=>rocketQueue.push({delay:i*.07,dx,vx}));return true;
}
// Fragments are ordinary rounds that live for two frames: every target the gun can hurt,
// including the multi-part bosses, takes blast damage through its own hit code.
function fragments(x,y,count,spread){for(let i=0;i<count;i++){const a=rand(0,6.283),d=i<count*.45?rand(0,5):rand(0,spread);bullets.push({x:x+Math.cos(a)*d,y:y+9+Math.sin(a)*d,vx:0,seen:true,frag:true,age:0})}}
// Ground targets a stage keeps in lists of its own: what stops a rocket there, and what the blast does to it.
let rocketStop=(x,y)=>false,rocketGround=(x,y)=>{};
function rocketBurst(b,x,y){
  b.done=true;b.y=-100;
  explode(x,y,30,'air');shake=Math.max(shake,4.5);blastRings.push({x,y,r:4,life:.4});rocketBang(x);
  shots=shots.filter(s=>s.battery&&s.shell||Math.hypot(s.x-x,s.y-y)>ROCKET_RADIUS);
  fragments(x,y,ROCKET_FRAGS,26);
  for(const e of foes)if(e.hp>0&&Math.hypot(e.x-x,e.y-y)<ROCKET_RADIUS)for(let i=0;i<4;i++)bullets.push({x:e.x,y:e.y+9,vx:0,seen:true,frag:true,age:0});
  // Against the ground it is a small bomb. While a boss is up the blast stays with the
  // emplacements, so the boss is worn down by fragments rather than by four bombs at once.
  if(boss){if(ground.some(g=>!g.dead&&Math.hypot(g.x-x,g.y-y)<ROCKET_RADIUS))detonate(x,y,ROCKET_RADIUS,false,'rocket')}
  else{const quiet=typeof soundPlus!=='undefined'&&!soundPlus.inBomb;if(quiet){soundPlus.inBomb=true;soundPlus.bombHeard=true}
    rocketBlasting=true;try{detonate(x,y,ROCKET_RADIUS,false,'bomb')}finally{rocketBlasting=false;if(quiet)soundPlus.inBomb=false}}
  rocketGround(x,y);
}
let rocketBlasting=false,inFlight=[];
function tickRockets(dt){
  rocketCooldown=Math.max(0,rocketCooldown-dt);
  for(const q of rocketQueue){q.delay-=dt;if(q.delay>0||q.gone)continue;q.gone=true;
    bullets.push({x:player.x+q.dx,y:player.y-8,vx:q.vx,seen:true,rocket:true,age:0,from:player.y,trail:0,lx:player.x+q.dx,ly:player.y-8});rocketWhoosh(player.x);fx.push({type:'flash',x:player.x+q.dx,y:player.y-4,r:10,gr:60,age:0,life:.1,a:.8})}
  rocketQueue=rocketQueue.filter(q=>!q.gone);
}
function steerRockets(dt){
  // The game drops a spent round from its list, so rockets in flight are tracked here as well.
  for(const b of inFlight){if(b.done)continue;
    // Something took the round: it was a hit, so it bursts where it was.
    if(b.y<=-90){rocketBurst(b,b.lx,b.ly-16);continue}
    b.age+=dt;b.y-=Math.min(300,b.age*620)*dt;b.vx*=1-Math.min(1,1.6*dt);
    b.trail-=dt;if(b.trail<=0){b.trail=.022;fx.push({type:'smoke',x:b.x+rand(-1.5,1.5),y:b.y+24,vx:rand(-6,6),vy:rand(20,50),r:4,gr:11,age:0,life:.85,a:.55})}
    const g=ground.find(q=>!q.dead&&q.y>86&&Math.abs(q.x-b.x)<26&&Math.abs(q.y-b.y)<22);
    if(g)rocketBurst(b,b.x,g.y);
    else if(b.y>86&&rocketStop(b.x,b.y))rocketBurst(b,b.x,b.y);
    else if(b.from-b.y>ROCKET_RANGE||b.y<98)rocketBurst(b,b.x,Math.max(b.y,98));
    else{b.lx=b.x;b.ly=b.y}}
  inFlight=inFlight.filter(b=>!b.done);
}
const rkProjectiles=drawProjectiles;
drawProjectiles=function(){
  rkProjectiles();
  for(const b of bullets){if(!b.rocket||b.done||b.y<86)continue;
    drawBlob(BLOB.fire,b.x,b.y+25,13+Math.sin(t*60+b.x)*3,1,true);drawBlob(BLOB.fire,b.x,b.y+19,7,1,true);
    ctx.save();ctx.translate(b.x,b.y);ctx.rotate((b.vx||0)*.004);ctx.scale(1.7,1.7);ctx.fillStyle='#2a2b25';ctx.fillRect(-1.4,-2,2.8,13);ctx.fillStyle='#b8522f';ctx.beginPath();ctx.moveTo(0,-7);ctx.lineTo(2.2,-1.5);ctx.lineTo(-2.2,-1.5);ctx.closePath();ctx.fill();
    ctx.strokeStyle='#8c7a55';ctx.lineWidth=.8;ctx.beginPath();ctx.moveTo(0,11);ctx.lineTo(0,19);ctx.stroke();ctx.restore()}
};

// ---------- the rocket pickup
const rkItem=item;
item=function(x,y,type){
  if(type===undefined&&!rocketsOff&&state==='play'&&rockets<ROCKET_MAX&&Math.random()<.2)type='rocket';
  rkItem(x,y,type);
};
const rkDrawItem=drawItem;
drawItem=function(i){
  if(i.type!=='rocket'){rkDrawItem(i);return}
  const x=i.x+Math.sin(t*2.2+i.x)*2,y=i.y;
  ctx.save();if(i.life<3&&Math.floor(i.life*8)%2)ctx.globalAlpha=.45;
  ellipseDetail(i.x+11,i.y+16,15,11,'#0c140e3d');
  for(let k=0;k<10;k++){ctx.fillStyle=k%2?'#ece2c4':'#cfc29a';ctx.beginPath();ctx.moveTo(x,y);ctx.arc(x,y,17,k*.6283,(k+1)*.6283+.02);ctx.closePath();ctx.fill()}
  ctx.strokeStyle='#7d704e';ctx.lineWidth=1;ctx.beginPath();ctx.arc(x,y,17,0,7);ctx.stroke();
  ellipseDetail(x,y,9.5,9.5,'#6a2a1c');ctx.strokeStyle='#ffd7a8';ctx.lineWidth=1.2;ctx.beginPath();ctx.arc(x,y,9.5,0,7);ctx.stroke();
  ctx.fillStyle='#ffe2bd';for(const dx of [-3.2,3.2]){ctx.fillRect(x+dx-1,y-3.5,2,8);ctx.beginPath();ctx.moveTo(x+dx,y-7);ctx.lineTo(x+dx+1.8,y-3.5);ctx.lineTo(x+dx-1.8,y-3.5);ctx.closePath();ctx.fill()}
  ctx.restore();
};

// ---------- 2. dumps and the chain
function spawnDumps(anchor){
  const dir=anchor.x<300?1:-1,n=Math.random()<.35?4:3,fuel=Math.random()<.35;
  for(let i=0;i<n;i++)ground.push({x:clamp(anchor.x+dir*(62+i*56),40,560),y:anchor.y+rand(-10,10)-i*rand(4,16),kind:'dump',dead:false,hp:DUMP_HP,flash:0,fuel,seenR:true,row:i});
}
function cookOff(g,link){
  if(g.cooking)return;g.cooking=true;if(link===1)chainsSet++;
  // One canister per chain is plenty: the dump's own drop is withdrawn unless it is a repair.
  for(const i of items)if(i.life>0&&i.x===g.x&&i.y===g.y&&i.type!=='repair')i.life=0;
  const bonus=(link-1)*200*(double>0?2:1);score+=bonus;
  const tx=texts.find(q=>q.x===g.x&&q.s.startsWith('CEL ZNISZCZONY'));
  if(tx){tx.s=link>1?'ŁAŃCUCH ×'+link+' +'+(400+bonus):(g.fuel?'SKŁAD PALIWA +400':'SKŁAD AMUNICJI +400');tx.color=link>1?'#ffb46a':'#f8dc83'}
  cookOffs.push({g,link,clock:CHAIN_DELAY,burn:g.fuel?3.4:2.4,pop:0,blown:false});
}
function chainBlast(c){
  const x=c.g.x,y=c.g.y;c.blown=true;
  explode(x,y,58,'ground');fx.push({type:'flash',x,y,r:40,gr:90,age:0,life:.12,a:.9});shake=Math.max(shake,9);
  blastRings.push({x,y,r:8,life:.55});craters.push({x,y,r:rand(17,22)});if(craters.length>24)craters.shift();chainBoom(x,c.link);
  shots=shots.filter(s=>Math.hypot(s.x-x,s.y-y)>CHAIN_RADIUS);
  // Low aircraft caught over the dump are thrown down; anything else the gun can hurt takes fragments.
  for(const e of foes)if(e.hp>0&&Math.hypot(e.x-x,e.y-y)<CHAIN_RADIUS+8)for(let i=0;i<3;i++)bullets.push({x:e.x,y:e.y+9,vx:0,seen:true,frag:true,age:0});
  fragments(x,y,8,50);
  if(typeof scatterTroops==='function')scatterTroops(x,y,CHAIN_RADIUS);
  const before=cookOffs.length;chainLinkNow=c.link;
  try{detonate(x,y,CHAIN_RADIUS,false,'chain')}finally{chainLinkNow=0}
  // The last link of a long chain leaves a canister of rockets in the smoke.
  if(cookOffs.length===before&&c.link>=3&&chainGift<=0){chainGift=6;item(x,y+18,rocketsOff?'ammo':'rocket')}
}
function tickDumps(dt){
  dumpClock-=dt;chainGift=Math.max(0,chainGift-dt);
  for(const g of ground){if(g.seenR)continue;g.seenR=true;
    if(g.kind==='tachanka'||g.kind==='dump'||g.y>0||boss||t>36||dumpClock>0)continue;dumpClock=rand(7,10);spawnDumps(g)}
  // Machine-gun rounds: dumps are the one ground target they can set off.
  for(const g of ground){if(g.kind!=='dump'||g.dead||g.y<90)continue;
    for(const b of bullets){if(b.y<-20||Math.abs(b.x-g.x)>19||Math.abs(b.y-g.y)>16)continue;
      hitSpark(b.x,b.y);if(b.rocket&&!b.done)rocketBurst(b,b.x,b.y);else b.y=-100;
      if(g.dead)break;g.hp--;g.flash=.09;
      if(g.hp<=0){chainLinkNow=0;detonate(g.x,g.y,22,false,'chain');break}}}
  for(const c of cookOffs){
    c.clock-=dt;if(!c.blown&&c.clock<=0)chainBlast(c);
    if(!c.blown)continue;c.burn-=dt;c.pop-=dt;
    if(c.pop<=0&&c.burn>.4){c.pop=rand(.1,.32);const px=c.g.x+rand(-16,16),py=c.g.y+rand(-12,12);
      if(c.g.fuel)smokePuff(px,py,9,2,.5);else{explode(px,py,9,'hit');cookCrackle(px)}}}
  cookOffs=cookOffs.filter(c=>c.burn>0&&c.g.y<860);
}
const rkDetonate=detonate;
detonate=function(x,y,radius,damageBoss=false,source='bomb'){
  const live=ground.filter(g=>g.kind==='dump'&&!g.dead),link=source==='chain'?chainLinkNow+1:1;
  rkDetonate(x,y,radius,damageBoss,source);
  for(const g of live)if(g.dead)cookOff(g,link);
};
const rkGroundTarget=drawGroundTarget;
drawGroundTarget=function(g){
  if(g.kind!=='dump'||g.dead){rkGroundTarget(g);return}
  ctx.save();ctx.translate(g.x,g.y);
  ellipseDetail(4,6,27,19,'#1a23164d');
  if(g.fuel){ // drums on their ends, a few lying, a hand pump
    for(const [x,y]of [[-12,-7],[-2,-8],[8,-6],[-9,3],[2,2],[12,4]]){ellipseDetail(x,y,5,5,'#3a4136');ellipseDetail(x,y,3.6,3.6,g.flash>0?'#f1e6c4':'#5d6756');ellipseDetail(x-1,y-1,1.2,1.2,'#a8b09b')}
    ctx.fillStyle='#4c5346';ctx.fillRect(-16,10,14,5);ctx.fillRect(2,11,13,5);ctx.fillStyle='#8a2f22';ctx.fillRect(-18,-15,5,3)}
  else{ // crates under a tarpaulin and shells laid out in rows
    ctx.fillStyle=g.flash>0?'#f1e6c4':'#59603f';ctx.beginPath();ctx.moveTo(-19,-13);ctx.lineTo(3,-15);ctx.lineTo(6,2);ctx.lineTo(-17,4);ctx.closePath();ctx.fill();
    ctx.strokeStyle='#3e452c';ctx.lineWidth=.8;ctx.beginPath();ctx.moveTo(-8,-14);ctx.lineTo(-6,3);ctx.stroke();
    crate(8,-13,9);crate(8,-3,9);crate(-18,6,8);
    for(let i=0;i<6;i++){ellipseDetail(-6+i*4.4,11,1.5,4.2,'#b89a55');ellipseDetail(-6+i*4.4,7.6,1.3,1.3,'#5a4a2c')}}
  // A red pennant marks what the gun can set off.
  ctx.strokeStyle='#2a261c';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(19,8);ctx.lineTo(19,-14);ctx.stroke();
  ctx.fillStyle='#c23a26';ctx.beginPath();ctx.moveTo(19,-14);ctx.lineTo(28+Math.sin(t*7+g.x)*1.5,-11);ctx.lineTo(19,-8);ctx.closePath();ctx.fill();
  ctx.strokeStyle='#e8643c';ctx.globalAlpha=.5+.25*Math.sin(t*5+g.row);ctx.lineWidth=1.4;for(const sx of [-1,1])for(const sy of [-1,1]){ctx.beginPath();ctx.moveTo(sx*25,sy*12);ctx.lineTo(sx*25,sy*19);ctx.lineTo(sx*18,sy*19);ctx.stroke()}
  ctx.restore();
};

// ---------- per-frame glue
const rkUpdate=update;
update=function(dt){
  if(state==='play'&&player){
    for(const b of bullets)if(b.frag&&b.age++>=2)b.y=-100;
    if(keys.r||keys.v){keys.r=keys.v=false;fireRockets()}
    if(!finale)for(const i of items){if(i.type!=='rocket'||i.life<=0||Math.hypot(i.x-player.x,i.y+55/60-player.y)>=32)continue;
      const got=Math.min(3,ROCKET_MAX-rockets);rockets+=got;if(got)label(i.x,i.y,'RAKIETY +'+got,'#ffc9a0');else{score+=300;label(i.x,i.y,'RAKIETY W KOMPLECIE +300','#ffc9a0')}i.type='taken'}
    tickRockets(dt);
    for(const b of bullets)if(b.rocket&&!b.done&&!b.tracked){b.tracked=true;inFlight.push(b)}
  }
  rkUpdate(dt);
  if(state!=='play'||!player)return;
  steerRockets(dt);
  if(finale){cookOffs=[];return}
  tickDumps(dt);
};
const rkDraw=draw;
draw=function(){
  rkDraw();if(state!=='play'||paused||!player)return;
  ctx.save();ctx.beginPath();ctx.rect(0,fieldTop(),W,800-fieldTop());ctx.clip();
  for(const c of cookOffs){if(!c.blown||c.g.y<60)continue;const k=clamp(c.burn/1.2,0,1);drawBlob(BLOB.smoke,c.g.x+4,c.g.y-10,20,.5*k);drawBlob(BLOB.fire,c.g.x,c.g.y,(c.g.fuel?17:11)+Math.sin(t*31+c.g.x)*2.5,.9*k,true)}
  ctx.restore();
  if(rocketsOff)return;
  keyCap(166,768,26,'R','RAKIETY ×'+rockets);
  if(rocketCooldown>0&&!openField()){ctx.fillStyle='#111f18aa';ctx.fillRect(166,768,26*clamp(rocketCooldown/1.2,0,1),25)}
  if(touchUsed)touchButton(...TOUCH_ROCKET,'RAKIETY',rockets,rockets<=0);
};
const rkPointer=canvas.onpointerdown;
canvas.onpointerdown=e=>{
  if(state==='play'&&!paused&&!rocketsOff&&touchUsed&&canvas.getBoundingClientRect){const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)*W/r.width,y=(e.clientY-r.top)*H/r.height;
    if(Math.hypot(x-TOUCH_ROCKET[0],y-TOUCH_ROCKET[1])<44){fireRockets();return}}
  rkPointer(e);
};
statusEl.textContent='R — rakiety · składy z czerwoną chorągiewką wybuchają od karabinu, jeden po drugim';
