'use strict';
// Life on the painted maps: smoke from village chimneys, cows grazing on the meadows (they run off
// from a nearby blast) and, at Gorlice, wooden oil derricks that catch fire when shot or bombed —
// the Gorlice basin was the cradle of the Polish oil industry. Positions are in the art's own pixels.
// Loaded before clouds.js so the low cloud layer still passes over all of it.
const SCENE_LIFE={
  1:{w:724,chimneys:[[420,560],[258,680],[232,742],[343,800],[425,800],[472,866],[520,742],[300,905],[214,1043],[680,905]],
    cows:[[300,1830,.3],[322,1850,2.1],[280,1862,-.6],[560,1480,1.2],[582,1502,2.6],[418,505,.1]],
    derricks:[[390,1430],[442,1462],[250,1790],[420,1772],[600,1250],[300,1120]]},
  2:{w:1024,chimneys:[[724,1997],[554,2118],[479,2219],[369,2252],[343,2350],[685,2344],[787,2396],[832,2572],[295,2411]],
    cows:[[360,1980,.4],[395,1996,2.4],[430,1968,-.8],[342,2012,1.6],[302,2690,.2],[333,2706,2.9],[318,2668,-1.9]]}
};
const sceneLife={stage:-1,last:0,cows:[],derricks:[]};
function sceneLifeMap(){
  const s=SCENE_LIFE[stage];if(!s)return null;
  // Gorlice: the hill close-up takes over the screen from 36 s
  if(stage===1){if(!fieldReady||t>=36)return null;
    return {k:900/s.w,y:H-fieldHeight+Math.min(t,45)*battlefieldSpeed}}
  if(stage===2){if(!sanScene.ready)return null;return {k:900/s.w,y:H-sanScene.height+Math.min(t,45)*sanScene.speed}}
  return null;
}
function sceneLifeReset(){
  const s=SCENE_LIFE[stage];sceneLife.stage=stage;
  sceneLife.cows=(s&&s.cows||[]).map(([x,y,a])=>({x,y,a,ox:0,oy:0,vx:0,vy:0,phase:Math.random()*9}));
  sceneLife.derricks=(s&&s.derricks||[]).map(([x,y])=>({x,y,hp:4,fire:0,sx:-99,sy:-99}));
}
function drawChimneySmoke(x,y,seed){
  for(let i=0;i<7;i++){const k=(t*.3+i/7+seed*.37)%1,r=2.6+k*9,wob=Math.sin(t*1.3+i*2+seed)*2.5*k;
    ctx.fillStyle=`rgba(178,178,182,${.55*(1-k)*Math.min(1,k*5)})`;ctx.beginPath();ctx.arc(x+k*30+wob,y-k*24,r,0,7);ctx.fill()}
}
function drawCow(c,x,y){
  ctx.save();ctx.translate(x,y);ctx.rotate(c.a);
  const graze=Math.sin(t*1.7+c.phase),head=c.run>0?0:graze*.25;
  ctx.fillStyle='#1d221859';ctx.beginPath();ctx.ellipse(1.2,1.4,4.6,2.6,0,0,7);ctx.fill();
  ctx.fillStyle=c.phase%2>1?'#7a5134':'#efe9dc';ctx.beginPath();ctx.ellipse(0,0,4.4,2.4,0,0,7);ctx.fill();
  if(c.phase%2<=1){ctx.fillStyle='#2b2622';ctx.beginPath();ctx.ellipse(-1.2,-.6,1.4,1,.4,0,7);ctx.ellipse(1.8,.8,1.1,.8,0,0,7);ctx.fill()}
  ctx.save();ctx.translate(4.2,0);ctx.rotate(head);ctx.fillStyle=c.phase%2>1?'#5f3d26':'#3a332c';ctx.beginPath();ctx.ellipse(1.4,0,1.7,1.2,0,0,7);ctx.fill();ctx.restore();
  ctx.strokeStyle='#3a332c';ctx.lineWidth=.6;ctx.beginPath();ctx.moveTo(-4.3,0);ctx.lineTo(-5.6,Math.sin(t*3+c.phase)*1.2);ctx.stroke();
  ctx.restore();
}
function drawDerrick(d,x,y){
  ctx.save();ctx.translate(x,y);ctx.scale(1.5,1.5);
  // a tall timber tower: its long shadow tells the height
  ctx.fillStyle='#1b201655';ctx.beginPath();ctx.moveTo(-5,-5);ctx.lineTo(5,-5);ctx.lineTo(30,12);ctx.lineTo(24,18);ctx.closePath();ctx.fill();
  if(d.hp<=0){ctx.fillStyle='#211c16';ctx.fillRect(-7,-7,14,14);for(let i=0;i<5;i++){ctx.save();ctx.rotate(i*1.3);ctx.fillStyle='#3c2f21';ctx.fillRect(2,-1,9,2);ctx.restore()}ctx.restore();return}
  ctx.fillStyle='#6b5232';ctx.fillRect(-7,-7,14,14);ctx.strokeStyle='#a5845a';ctx.lineWidth=1.3;ctx.strokeRect(-7,-7,14,14);
  ctx.strokeStyle='#8c6c44';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(-7,-7);ctx.lineTo(7,7);ctx.moveTo(7,-7);ctx.lineTo(-7,7);ctx.stroke();
  // the legs lean in to a small crown block at the top
  ctx.strokeStyle='#b8946200';ctx.strokeStyle='#c49c66';ctx.lineWidth=.8;ctx.beginPath();for(const [px,py] of [[-7,-7],[7,-7],[7,7],[-7,7]]){ctx.moveTo(px,py);ctx.lineTo(px*.25,py*.25)}ctx.stroke();
  for(const k of [.72,.48]){ctx.strokeStyle='#9a7a4e';ctx.strokeRect(-7*k,-7*k,14*k,14*k)}
  ctx.fillStyle='#4a3a26';ctx.fillRect(-2.5,-2.5,5,5);ctx.fillStyle='#c9a46c';ctx.fillRect(-1,-1,2,2);
  // the plank shed and the oil tank beside it
  ctx.fillStyle='#5b4a33';ctx.fillRect(8,-4,9,8);ctx.fillStyle='#2e2a24';ctx.beginPath();ctx.arc(-12,6,4.2,0,7);ctx.fill();ctx.strokeStyle='#5e574a';ctx.stroke();
  ctx.restore();
}
function drawDerrickFire(d,x,y){
  const age=t-d.fire;
  drawBlob(BLOB.fire,x+Math.sin(t*23)*1.5,y,9+Math.sin(t*31+x)*2.5,.95,true);
  drawBlob(BLOB.fire,x+3,y-5,6+Math.sin(t*27)*2,.8,true);
  for(let i=0;i<7;i++){const k=(t*.45+i/7)%1;drawBlob(BLOB.smoke,x+k*34+Math.sin(t+i)*3,y-k*46,5+k*16,.8*(1-k)*Math.min(1,age*2))}
}
const sceneLifeBackground=background;
background=function(){
  sceneLifeBackground();
  if(state!=='play'||!SCENE_LIFE[stage])return;
  if(sceneLife.stage!==stage||t<sceneLife.last)sceneLifeReset();
  const dt=clamp(t-sceneLife.last,0,.1);sceneLife.last=t;
  const m=sceneLifeMap();if(!m)return;const s=SCENE_LIFE[stage],X=ix=>-150+ix*m.k,Y=iy=>m.y+iy*m.k;
  for(const c of sceneLife.cows){
    if(c.run>0){c.run-=dt;c.ox+=c.vx*dt;c.oy+=c.vy*dt;c.vx*=1-dt*1.2;c.vy*=1-dt*1.2}
    const x=X(c.x)+c.ox,y=Y(c.y)+c.oy;c.sx=x;c.sy=y;if(y>-10&&y<H+10)drawCow(c,x,y)}
  for(const d of sceneLife.derricks){const x=X(d.x),y=Y(d.y);d.sx=x;d.sy=y;if(y<-60||y>H+30)continue;drawDerrick(d,x,y);if(d.hp<=0)drawDerrickFire(d,x,y)}
  for(const [i,[cx,cy]] of (s.chimneys||[]).entries()){const x=X(cx),y=Y(cy);if(y>-30&&y<H+10)drawChimneySmoke(x,y,i)}
  // a derrick takes four rounds; each one that hits is spent
  if(sceneLife.derricks.length)for(const b of bullets){if(b.rocket||b.dead)continue;
    for(const d of sceneLife.derricks)if(d.hp>0&&Math.abs(b.x-d.sx)<9&&Math.abs(b.y-d.sy)<9){b.y=-999;d.hp--;if(d.hp<=0)derrickIgnite(d)}}
};
function derrickIgnite(d){d.hp=0;d.fire=t;score+=100*(double>0?2:1);label(d.sx,d.sy-16,'SZYB NAFTOWY +100','#ffba70');fieldBurstOnly(d.sx,d.sy)}
function fieldBurstOnly(x,y){sceneLifeBurst(x,y,26)}
// a blast scatters the cows nearby and sets close derricks alight
const sceneLifeBurst=burst;
burst=function(x,y,n=18){
  sceneLifeBurst(x,y,n);
  if(state!=='play'||!SCENE_LIFE[stage])return;
  for(const c of sceneLife.cows){const dx=c.sx-x,dy=c.sy-y,d=Math.hypot(dx,dy);
    if(d<90&&d>0){const sp=40+(90-d)*.6;c.vx=dx/d*sp;c.vy=dy/d*sp;c.run=1.6;c.a=Math.atan2(dy,dx)}}
  if(n>=24)for(const d of sceneLife.derricks)if(d.hp>0&&Math.hypot(d.sx-x,d.sy-y)<34)derrickIgnite(d);
};
