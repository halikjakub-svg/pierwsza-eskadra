'use strict';
const fieldImage=new Image(),hillImage=new Image(),fallbackField=background;let hillReady=false;hillImage.onload=()=>hillReady=true;hillImage.onerror=()=>hillReady=false;hillImage.src='assets/hill-357-v1.jpg';
let fieldReady=false,fieldHeight=2700,battlefieldSpeed=(2700-800)/45,smokePuffs=[],fieldLastTime=0;
fieldImage.onload=()=>{fieldHeight=900*fieldImage.naturalHeight/fieldImage.naturalWidth;battlefieldSpeed=Math.max(0,(fieldHeight-H)/45);fieldReady=true};
fieldImage.onerror=()=>{fieldReady=false};fieldImage.src='assets/gorlice-valley-v1.jpg';
function environmentDelta(time,dt){return (Math.min(time,45)-Math.min(Math.max(0,time-dt),45))*(typeof stageScrollSpeed==='function'?stageScrollSpeed():battlefieldSpeed)}
function zoneInfo(){return t<14?[0,'ROPICA POLSKA','SCENERIA INSPIROWANA TERENEM']:t<36?[14,'GORLICE · DOLINA ROPY','SCENERIA INSPIROWANA TERENEM']:[36,'GÓRA CMENTARNA · 357','WZGÓRZE KORCZAK · 2 V 1915']}
function groundSmoke(x,y,count=5){for(let i=0;i<count;i++)smokePuffs.push({x:x+rand(-9,9),y:y+rand(-5,5),age:0,life:rand(1.3,2.8),r:rand(7,15),vx:rand(5,13),vy:rand(-14,-7)});if(smokePuffs.length>110)smokePuffs.splice(0,smokePuffs.length-110)}
const fieldBurst=burst;
burst=function(x,y,n=18){fieldBurst(x,y,n);groundSmoke(x,y,n>=40?10:4)};
const fieldUpdate=update;
update=function(dt){if(t<fieldLastTime)smokePuffs=[];const previousShots=shots.length;fieldUpdate(dt);fieldLastTime=t;
  if(shots.length>previousShots){const shot=shots[shots.length-1];noiseVoice({duration:boss?.19:.09,volume:boss?.065:.025,frequency:boss?650:2200,pan:(shot.x/600-.5)*1.3});}
  for(const s of smokePuffs){s.age+=dt;s.x+=s.vx*dt;s.y+=s.vy*dt;s.r+=dt*8}smokePuffs=smokePuffs.filter(s=>s.age<s.life);
};
function sandbags(x,y,rx,ry){for(let i=0;i<16;i++){const a=i/16*Math.PI*2;ctx.save();ctx.translate(x+Math.cos(a)*rx,y+Math.sin(a)*ry);ctx.rotate(a+Math.PI/2);ctx.fillStyle=i%2?'#b4a078':'#95815f';ctx.strokeStyle='#645940';ctx.lineWidth=.6;ctx.beginPath();ctx.roundRect(-5,-2.8,10,5.6,2);ctx.fill();ctx.stroke();ctx.restore()}}
function crate(x,y,size=9){ctx.fillStyle='#8c6b42';ctx.fillRect(x,y,size,size);ctx.strokeStyle='#c1a06b';ctx.lineWidth=1;ctx.strokeRect(x,y,size,size);ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+size,y+size);ctx.moveTo(x+size,y);ctx.lineTo(x,y+size);ctx.stroke()}
function artillery(x,y,angle=0){ctx.save();ctx.translate(x,y);ctx.rotate(angle);ellipseDetail(5,5,21,12,'#151c1855');ctx.fillStyle='#4b5143';ctx.fillRect(-6,-3,12,24);ctx.strokeStyle='#30372d';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-2,10);ctx.lineTo(-9,24);ctx.moveTo(2,10);ctx.lineTo(9,24);ctx.stroke();for(const xx of [-10,10]){ellipseDetail(xx,4,3,9,'#292e28');ctx.strokeStyle='#988566';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(xx,0);ctx.lineTo(xx,9);ctx.stroke()}ctx.fillStyle='#747a60';ctx.fillRect(-10,-8,20,10);ctx.fillStyle='#343d32';ctx.fillRect(-2,-30,4,30);ctx.fillStyle='#818972';ctx.fillRect(-2,-30,1,29);ctx.restore()}
function timberDugout(){
  ellipseDetail(3,5,39,28,'#222c2080');ctx.fillStyle='#504b35';ctx.fillRect(-28,-20,56,39);
  for(let i=0;i<9;i++){ctx.fillStyle=i%2?'#8f7650':'#76613e';ctx.fillRect(-27,-20+i*4,54,3.8);ellipseDetail(-27,-18+i*4,2,2,'#b29768');ellipseDetail(27,-18+i*4,2,2,'#b29768')}
  ellipseDetail(-6,-9,24,12,'#727247bb');ellipseDetail(16,-3,14,12,'#62683fd0');ctx.fillStyle='#292d22';ctx.fillRect(-12,10,24,13);ctx.fillStyle='#ab8d5c';ctx.fillRect(-15,8,4,17);ctx.fillRect(11,8,4,17);ctx.fillRect(-15,7,30,4);sandbags(0,0,33,25);
}
function drawMaxim(aim=0){ctx.save();ctx.rotate(aim);ellipseDetail(0,5,15,12,'#2b332688');ctx.fillStyle='#394536';ctx.fillRect(-7,-8,14,13);ctx.fillStyle='#57634a';ctx.fillRect(-8,1,16,6);ctx.fillStyle='#253026';ctx.fillRect(-2,3,4,22);ctx.fillStyle='#707c61';ctx.fillRect(-3,6,6,12);for(const xx of [-7,7])ellipseDetail(xx,-3,2.4,5,'#292d24');crate(11,-5,7);ctx.restore()}
function firingCue(g){if(g.flash>0){ctx.save();ctx.rotate(g.aim||0);ellipseDetail(0,26,8,5,'#ffe7a4');ctx.restore()}else if(g.fire<.55){ctx.strokeStyle='#e7b36b';ctx.lineWidth=1;ctx.beginPath();ctx.arc(0,0,19,-.1,Math.PI+.1);ctx.stroke()}}
// A zigzag fire trench seen from above: the thrown-up parapet, the dark cut with its duckboards,
// a line of sandbags on the enemy side and the helmets of the men inside.
const FIRE_TRENCH_LINE=[[-50,-2],[-34,-11],[-18,-2],[-4,-11],[10,-2],[26,-11],[42,-2],[52,-8]];
function fireTrenchPath(dy=0){ctx.beginPath();FIRE_TRENCH_LINE.forEach(([x,y],i)=>i?ctx.lineTo(x,y+dy):ctx.moveTo(x,y+dy))}
function drawFireTrench(g){
  ctx.lineJoin='round';ctx.lineCap='round';
  fireTrenchPath(3);ctx.strokeStyle='#1d221852';ctx.lineWidth=17;ctx.stroke();
  fireTrenchPath();ctx.strokeStyle='#8f7a55';ctx.lineWidth=15;ctx.stroke();
  fireTrenchPath();ctx.strokeStyle='#5d4c33';ctx.lineWidth=9;ctx.stroke();
  fireTrenchPath(1);ctx.strokeStyle='#241e15';ctx.lineWidth=6;ctx.stroke();
  ctx.setLineDash([2,2.5]);fireTrenchPath(1);ctx.strokeStyle='#7a6444';ctx.lineWidth=2;ctx.stroke();ctx.setLineDash([]);
  for(let i=0;i<FIRE_TRENCH_LINE.length-1;i++){const [x0,y0]=FIRE_TRENCH_LINE[i],[x1,y1]=FIRE_TRENCH_LINE[i+1];
    for(let k=0;k<3;k++){const f=(k+.5)/3,x=x0+(x1-x0)*f,y=y0+(y1-y0)*f+7.5;ctx.fillStyle=(i+k)%2?'#b4a078':'#9b8662';ctx.beginPath();ctx.roundRect(x-3,y-1.8,6,3.6,1.4);ctx.fill()}}
  for(const [j,i] of [1,3,5,6].entries()){const [x0,y0]=FIRE_TRENCH_LINE[i],[x1,y1]=FIRE_TRENCH_LINE[i+1];
    const bob=Math.sin(t*2.2+j*1.9+g.x)*.6,x=(x0+x1)/2+Math.sin(t*.7+j)*1.5,y=(y0+y1)/2+1+bob;
    ctx.fillStyle='#2f3326';ctx.beginPath();ctx.arc(x,y,2.4,0,7);ctx.fill();ctx.fillStyle='#5b6249';ctx.beginPath();ctx.arc(x-.6,y-.6,1.3,0,7);ctx.fill()}
}
// A position that was knocked out: soft scorch around a dark pit, burst sandbags and charred timbers;
// for a while embers glow in it and grey smoke drifts off. Cheap on purpose: a few flat shapes and
// cached soft sprites (no per-frame gradients), and the smoke is gone after twenty seconds. The layout is
// drawn from a seed fixed at the moment of the hit: taken from the position, it changed as the map scrolled
// and the debris spun on the spot.
const wreckSprite=(stops)=>{if(typeof document==='undefined'||!document.createElement)return null;const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext&&c.getContext('2d');if(!g||!g.createRadialGradient)return null;
  const gr=g.createRadialGradient(32,32,0,32,32,32);for(const [o,col] of stops)gr.addColorStop(o,col);g.fillStyle=gr;g.fillRect(0,0,64,64);return c};
const WRECK={scorch:wreckSprite([[0,'#0d0c09e6'],[.45,'#15130ea8'],[1,'#1a171200']]),smoke:wreckSprite([[0,'#5f5c55d8'],[.5,'#6a675f80'],[1,'#6c695f00']])};
function wreckBlob(c,x,y,r,a){if(!c||a<=0)return;ctx.globalAlpha=Math.min(1,a);ctx.drawImage(c,x-r,y-r,r*2,r*2);ctx.globalAlpha=1}
function drawWreckedPosition(g){
  if(g.deadT==null){g.deadT=t;g.wreckSeed=Math.random()*6.283}const age=Math.max(0,t-g.deadT),seed=g.wreckSeed??1.7;
  for(let i=0;i<3;i++)wreckBlob(WRECK.scorch,Math.sin(seed+i*2.1)*12,Math.cos(seed+i*2.1)*8,30+i*5,.8);
  ellipseDetail(0,0,19,13,'#0f0f0b');ellipseDetail(-2,-2,14,9,'#191812');
  for(let i=0;i<8;i++){ctx.save();ctx.translate(Math.sin(i*17+seed)*(20+i%3*5),Math.cos(i*13+seed)*(14+i%3*4));ctx.rotate(i+seed);ctx.fillStyle=i%3===0?'#2b2519':i%2?'#8a795b':'#4d4838';ctx.fillRect(-4,-2,8,4);ctx.restore()}
  ctx.fillStyle='#1f1a12';for(let i=0;i<3;i++){ctx.save();ctx.translate(Math.sin(i*2.4+seed)*10,Math.cos(i*1.7+seed)*6);ctx.rotate(seed+i*1.1);ctx.fillRect(-10,-1.5,20,3);ctx.restore()}
  if(age<12){const glow=1-age/12;for(let i=0;i<4;i++){const f=.55+.45*Math.sin(t*(7+i*2.3)+i*5+seed);ctx.globalAlpha=glow*f;ctx.fillStyle=i%2?'#ff8a32':'#ffc35a';
    ctx.beginPath();ctx.arc(Math.sin(i*2.1+seed)*10,Math.cos(i*1.6+seed)*6,1.5+f,0,7);ctx.fill()}ctx.globalAlpha=1}
  if(age<20){const fade=Math.min(1,age*2,(20-age)/6);
    for(let k=0;k<3;k++){const ph=(t*.3+k/3+seed)%1;wreckBlob(WRECK.smoke,3+ph*16,-4-ph*38,6+ph*16,(1-ph)*.75*fade)}}
}
function drawGroundTarget(g){ctx.save();ctx.translate(g.x,g.y);
  if(g.dead){drawWreckedPosition(g);ctx.restore();return}
  ellipseDetail(3,5,39,29,'#25301c55');
  if(g.kind==='bunker'||g.kind==='dugout'){timberDugout();if(g.kind==='bunker')drawMaxim(g.aim||0);firingCue(g)}
  else if(g.kind==='mg'){drawFireTrench(g);sandbags(0,0,25,19);drawMaxim(g.aim||0);firingCue(g)}
  else if(g.kind==='gun'){sandbags(0,0,34,27);artillery(0,-2,(g.aim||0)+Math.PI);crate(29,12,10);firingCue(g)}
  else{ctx.fillStyle='#b1a17f';ctx.fillRect(-24,-19,48,38);ctx.fillStyle='#48392b';ctx.fillRect(-26,-21,52,39);ctx.fillStyle='#8e6243';ctx.beginPath();ctx.moveTo(-27,-22);ctx.lineTo(0,-29);ctx.lineTo(27,-22);ctx.lineTo(27,13);ctx.lineTo(0,20);ctx.lineTo(-27,13);ctx.closePath();ctx.fill();ctx.fillStyle='#a37851';ctx.beginPath();ctx.moveTo(-27,-22);ctx.lineTo(0,-29);ctx.lineTo(0,20);ctx.lineTo(-27,13);ctx.closePath();ctx.fill();ctx.strokeStyle='#573f30';ctx.lineWidth=1;for(let yy=-17;yy<15;yy+=5){ctx.beginPath();ctx.moveTo(-25,yy);ctx.lineTo(0,yy-6);ctx.lineTo(25,yy);ctx.stroke()}crate(29,0,9);crate(31,13,9);crate(-36,10,8)}
  // Restrained amber corner marks distinguish destructible props from scenery.
  ctx.strokeStyle='#ebcc8d';ctx.lineWidth=1.5;for(const sx of [-1,1])for(const sy of [-1,1]){ctx.beginPath();ctx.moveTo(sx*36,sy*21);ctx.lineTo(sx*36,sy*29);ctx.lineTo(sx*28,sy*29);ctx.stroke()}
  ctx.restore();
}
function drawBattery(b){ctx.save();ctx.translate(b.x,b.y);ellipseDetail(8,10,88,58,'#17221866');ellipseDetail(0,0,82,52,'#746a4d');sandbags(-40,0,32,30);sandbags(40,0,32,30);artillery(-40,0,Math.PI);artillery(40,0,Math.PI);ctx.fillStyle='#424a39';ctx.fillRect(-18,-38,36,49);ctx.fillStyle='#8a7955';ctx.fillRect(-15,-35,30,40);crate(-10,-28,13);crate(-6,-10,13);ctx.fillStyle='#8a4332';ctx.fillRect(6,-25,4,4);
  if((b.flash||0)>0){ctx.globalAlpha=.5;ellipseDetail(-40,35,10,6,'#ffd48a');ellipseDetail(40,35,10,6,'#ffd48a');ctx.globalAlpha=1}
  ctx.restore()}
background=function(){
  if(typeof drawStageTerrain==='function'&&drawStageTerrain()){}else{
  if(!fieldReady){fallbackField();return}
  const y=H-fieldHeight+Math.min(t,45)*battlefieldSpeed;
  ctx.drawImage(fieldImage,-150,y,900,fieldHeight);
  if(hillReady&&t>=36){const blend=clamp((t-36)/7,0,1);ctx.save();ctx.globalAlpha=blend;ctx.drawImage(hillImage,0,-60*(1-blend),600,800);ctx.restore()}}
  // Baked scenery is static; only the destructible targets and effects are live.
  for(const g of ground)drawGroundTarget(g);
  for(const s of smokePuffs){const k=s.age/s.life;ctx.globalAlpha=(1-k)*.25;ellipseDetail(s.x,s.y,s.r,s.r*.75,k<.2?'#b7a481':'#454b40');ctx.globalAlpha=1}
  // Slow cloud shadows sit below aircraft and bullets.
  for(let i=0;i<3;i++){let x=(i*257+t*9)%1000-180,yy=140+i*260+Math.sin(t*.06+i)*40;ellipseDetail(x,yy,125,32,'#17281f0b')}
  ctx.fillStyle='#13211910';ctx.fillRect(0,57,W,H-84);
  // Place name appears briefly on entering each part of the valley, then clears the view.
  const zone=zoneInfo(),zoneAge=t-zone[0],zoneAlpha=clamp(Math.min(zoneAge/.5,5-zoneAge),0,1);if(zoneAlpha<=0)return;ctx.globalAlpha=zoneAlpha;
  ctx.fillStyle='#13201bd9';ctx.fillRect(12,86,190,43);ctx.textAlign='left';ctx.fillStyle='#e2cc9c';ctx.font='bold 14px Georgia';ctx.fillText(zone[1],22,104);ctx.fillStyle='#aeb8a4';ctx.font='10px monospace';ctx.fillText(zone[2],22,120);ctx.globalAlpha=1;
};
const fieldDraw=draw;
draw=function(){fieldDraw();if(state!=='play'||paused)return;
  if((keys[' ']||pointer)&&fireClock>(rapid>0?.065:.16-(typeof weaponPower==='number'?weaponPower-1:0)*.025)){ctx.save();ctx.globalAlpha=.7;ctx.fillStyle='#fff0b0';ctx.beginPath();ctx.moveTo(player.x,player.y-33);ctx.lineTo(player.x-4,player.y-24);ctx.lineTo(player.x,player.y-27);ctx.lineTo(player.x+4,player.y-24);ctx.closePath();ctx.fill();ctx.restore()}
};
