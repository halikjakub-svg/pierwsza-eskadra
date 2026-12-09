'use strict';
// The old arcade favourite: a pickup that brings two wingmen alongside. They fire with
// the leader, loop with the leader, and can be shot away one by one.
// Pure arcade convention — no claim that such formations flew these sorties.
const WING_OFFSET=[[-46,16],[46,16]],WING_HP=3,WING_SCALE=.64;
let wingmen=[],wingFire=0,wingGiven=false;
function wingAlive(){return wingmen.filter(w=>w.hp>0)}
function callWingmen(i){
  const fresh=wingAlive().length<2;
  wingmen=WING_OFFSET.map(([dx,dy],k)=>{const old=wingmen[k];return old&&old.hp>0?Object.assign(old,{hp:WING_HP}):{dx,dy,x:player.x+dx*3.2,y:player.y+190,hp:WING_HP,flash:0,joined:0}});
  if(fresh){label(i.x,i.y,'SKRZYDŁOWI DOŁĄCZYLI','#cfe6ff');noiseVoice({duration:1.1,volume:.07,frequency:520,kind:'bandpass',rate:.6})}
  else{score+=500;label(i.x,i.y,'SKRZYDŁOWI W KOMPLECIE +500','#cfe6ff')}
}
function loseWingman(w){
  w.hp=0;burst(w.x,w.y,22);label(w.x,w.y-18,'SKRZYDŁOWY STRACONY','#ff9a7a');
  wrecks.push({x:w.x,y:w.y,vx:rand(-40,40),vy:70,rot:0,spin:rand(1.2,3)*(Math.random()<.5?-1:1),age:0,life:1.6,smoke:0});
}
// The canister: a random drop now and then, and one sure delivery early in every stage.
const wingItem=item;
item=function(x,y,type){
  if(type===undefined&&state==='play'&&wingAlive().length<2&&Math.random()<.16)type='wing';
  wingItem(x,y,type);
};
const wingDrawItem=drawItem;
drawItem=function(i){
  if(i.type!=='wing'){wingDrawItem(i);return}
  // Same parachute and disc as the others, with a little aircraft instead of a letter.
  const x=i.x+Math.sin(t*2.2+i.x)*2,y=i.y;
  ctx.save();if(i.life<3&&Math.floor(i.life*8)%2)ctx.globalAlpha=.45;
  ellipseDetail(i.x+11,i.y+16,15,11,'#0c140e3d');
  for(let k=0;k<10;k++){ctx.fillStyle=k%2?'#ece2c4':'#cfc29a';ctx.beginPath();ctx.moveTo(x,y);ctx.arc(x,y,17,k*.6283,(k+1)*.6283+.02);ctx.closePath();ctx.fill()}
  ctx.strokeStyle='#7d704e';ctx.lineWidth=1;ctx.beginPath();ctx.arc(x,y,17,0,7);ctx.stroke();
  ellipseDetail(x,y,9.5,9.5,'#2c4763');ctx.strokeStyle='#d6e8ff';ctx.lineWidth=1.2;ctx.beginPath();ctx.arc(x,y,9.5,0,7);ctx.stroke();
  ctx.fillStyle='#d6e8ff';ctx.fillRect(x-6.5,y-2.6,13,2.6);ctx.fillRect(x-1.1,y-5.5,2.2,10.5);ctx.fillRect(x-3,y+3.4,6,1.6);
  ctx.restore();
};
const wingStart=start;
start=function(){const before=credits;wingStart();if(credits<before){wingmen=[];wingGiven=false}};
const wingStage=startStage;
startStage=function(n){wingStage(n);wingGiven=false;for(const w of wingmen)if(w.hp>0){w.x=player.x+w.dx;w.y=player.y+w.dy}};

const wingUpdate=update;
update=function(dt){
  const livesBefore=hp;
  if(state==='play'&&player&&!finale)for(const i of items){if(i.type!=='wing'||i.life<=0||Math.hypot(i.x-player.x,i.y+55/60-player.y)>=32)continue;callWingmen(i)}
  wingUpdate(dt);
  if(state!=='play'||!player){if(state==='over')wingmen=[];return}
  if(!wingGiven&&t>=13&&!boss){wingGiven=true;item(clamp(player.x<300?420:180,60,540),120,'wing')}
  // Losing the leader's aircraft breaks up the flight.
  if(hp<livesBefore)for(const w of wingAlive())loseWingman(w);
  wingmen=wingmen.filter(w=>w.hp>0);if(!wingmen.length)return;
  const firing=(keys[' ']||pointer)&&evade<=0&&!finale;wingFire-=dt;
  if(firing&&wingFire<=0){wingFire=.21;for(const w of wingmen)if(w.joined>=1)bullets.push({x:w.x,y:w.y-18,vx:0,seen:true,wing:true})}
  for(const w of wingmen){
    w.joined=Math.min(1,w.joined+dt*1.4);w.flash=Math.max(0,w.flash-dt);
    const tx=clamp(player.x+w.dx,14,586),ty=player.y+w.dy,k=Math.min(1,dt*(w.joined<1?3.2:9));w.x+=(tx-w.x)*k;w.y+=(ty-w.y)*k;
    if(evade>0||finale||w.joined<1)continue;
    for(const s of shots){if(Math.abs(s.x-w.x)>11||Math.abs(s.y-w.y)>12)continue;s.y=9999;w.hp--;w.flash=.12;hitSpark(w.x,w.y);if(w.hp<=0){loseWingman(w);break}}
    if(w.hp<=0)continue;
    for(const e of foes){if(e.hp<=0||e.kind==='balloon'||Math.hypot(e.x-w.x,e.y-w.y)>24)continue;e.hp-=2;e.flash=.1;loseWingman(w);break}
  }
  wingmen=wingmen.filter(w=>w.hp>0);
};
const wingPlane=plane;
plane=function(x,y,enemy=false){
  wingPlane(x,y,enemy);
  if(enemy||state!=='play'||!player||x!==player.x||!wingmen.length)return;
  const b=typeof bakedFor==='function'?bakedFor('player'):null;
  let scale=WING_SCALE,sy=1,shadow=[8,12];
  if(evade>0){const k=1-evade/LOOP_TIME,lift=Math.sin(Math.PI*k);scale*=1+.4*lift;sy=Math.cos(2*Math.PI*k);if(Math.abs(sy)<.12)sy=.12;shadow=[8+20*lift,12+28*lift]}
  for(const w of wingmen){if(w.hp<=0)continue;
    if(b)drawBaked(b,w.x,w.y,bank*.1,{squash:1-Math.abs(bank)*.15,scale,sy,shadow,prop:7,flash:w.flash>0?.7:0});
    else{ctx.fillStyle='#dfd0a6';ctx.fillRect(w.x-18,w.y-3,36,6);ctx.fillRect(w.x-3,w.y-14,6,28)}
    if(w.hp===1&&Math.random()<.25)smokePuff(w.x,w.y+8,3,.8,.3)}
};
