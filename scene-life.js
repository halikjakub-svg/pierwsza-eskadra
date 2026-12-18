'use strict';
// Life on the painted maps: smoke from village chimneys, cows grazing on the meadows (they run off
// from a nearby blast) and, at Gorlice, wooden oil derricks that catch fire when shot or bombed —
// the Gorlice basin was the cradle of the Polish oil industry. Positions are in the art's own pixels.
// Loaded before clouds.js so the low cloud layer still passes over all of it.
const SCENE_LIFE={
  1:{w:724,chimneys:[[432,556],[262,676],[228,740],[360,800],[437,795],[410,820],[522,765],[471,857],[486,859],[432,887],[435,915],[350,885],[665,905],[170,997],[237,1042],[270,1045],[318,1064],[157,1080],[285,922],[340,940],[242,972],[405,952],[425,1070]],
    cows:[[300,1830,.3],[322,1850,2.1],[280,1862,-.6],[560,1480,1.2],[582,1502,2.6],[418,505,.1]],
    derricks:[[390,1430],[442,1462],[250,1790],[420,1772],[600,1250],[300,1120]]},
  2:{w:1024,chimneys:[[709,1979],[540,2102],[465,2200],[351,2235],[325,2333],[281,2394],[685,2159],[760,2135],[672,2232],[772,2276],[630,2327],[666,2393],[417,2317],[815,2555],[856,2429]],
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

// ---------- herds everywhere else: cows on the meadows, sheep in the mountains
// No hand-placed list here: as fresh ground scrolls in at the top, the painted map is sampled and a
// herd is set down only where it is meadow green — never on water, sand, snow, roads or roofs, and
// not at night. They drift with the map, graze, and bolt from a nearby blast; they are never targets.
const HERD_SHEEP=()=>typeof STAGE_RIESE!=='undefined'&&(stage===STAGE_RIESE||stage===STAGE_GOLD)||typeof STAGE_KRESY!=='undefined'&&stage===STAGE_KRESY;
const herds={stage:-1,last:0,clock:1,beasts:[]};
// The screen is never read with getImageData: Chrome counts such readbacks and moves a canvas read often
// enough off the graphics card for good, and the whole game then crawled (the sea of Dieppe, with no meadow,
// asked the most). Instead one small patch is copied into a probe canvas made for reading, once per try.
const herdProbe={c:null,g:null,d:null,x:0,y:0,w:0,h:0};
function herdSample(x0,y0,x1,y1){
  herdProbe.d=null;if(typeof document==='undefined'||!document.createElement)return false;
  try{if(!herdProbe.c){const c=document.createElement('canvas');const g=c.getContext&&c.getContext('2d',{willReadFrequently:true});if(!g)return false;herdProbe.c=c;herdProbe.g=g}
    const m=ctx.getTransform(),ax=Math.floor(m.a*x0+m.e)-5,ay=Math.floor(m.d*y0+m.f)-5,w=Math.ceil(m.a*(x1-x0))+11,h=Math.ceil(m.d*(y1-y0))+11;
    if(herdProbe.c.width<w)herdProbe.c.width=w;if(herdProbe.c.height<h)herdProbe.c.height=h;
    herdProbe.g.clearRect(0,0,w,h);herdProbe.g.drawImage(ctx.canvas,ax,ay,w,h,0,0,w,h);
    Object.assign(herdProbe,{d:herdProbe.g.getImageData(0,0,w,h).data,x:ax,y:ay,w,h,m});return true}catch{return false}
}
function meadowAt(x,y){
  const p=herdProbe;if(!p.d)return false;const m=p.m,px=Math.round(m.a*x+m.c*y+m.e)-p.x,py=Math.round(m.b*x+m.d*y+m.f)-p.y;
  if(px<5||py<5||px+5>p.w||py+5>p.h)return false;let r=0,g=0,b=0,l=0,l2=0,n=0;
  for(let yy=py-5;yy<py+5;yy++)for(let xx=px-5;xx<px+5;xx++){const i=(yy*p.w+xx)*4,R=p.d[i],G=p.d[i+1],B=p.d[i+2];r+=R;g+=G;b+=B;const v=(R+G+B)/3;l+=v;l2+=v*v;n++}
  r/=n;g/=n;b/=n;l/=n;const sd=Math.sqrt(Math.max(0,l2/n-l*l));
  // grass or stubble: mid-bright, warm or green, not grey, not red roofs, not sand, and even in tone
  return l>68&&l<170&&r<178&&b<g*.78&&g>r*.85&&sd<16
}
function herdSpawn(){
  const top=Math.max(fieldTop()+30,112),x=rand(70,530),y=top+rand(0,16),sheep=HERD_SHEEP(),spread=sheep?30:24;
  if(!herdSample(x-spread,y-4,x+spread,y+14))return;
  if(![[0,0],[-spread,4],[spread,-4],[0,14]].every(([dx,dy])=>meadowAt(x+dx,y+dy)))return;
  if(herds.beasts.some(c=>Math.hypot(c.x-x,c.y-y)<120))return;
  const n=sheep?rand(6,10)|0:rand(3,6)|0,a0=rand(0,6.28);
  const herd=[],gap=sheep?7:11;
  for(let i=0;i<n;i++)for(let k=0;k<8;k++){const bx=x+rand(-spread,spread),by=y+rand(-8,16);
    if(herd.every(o=>Math.hypot(o.x-bx,o.y-by)>gap)){herd.push({x:bx,y:by,a:a0+rand(-1.2,1.2),phase:rand(0,9),run:0,vx:0,vy:0,born:t,sheep});break}}
  herds.beasts.push(...herd);
}
function drawSheep(c){
  ctx.save();ctx.translate(c.x,c.y);ctx.rotate(c.a);
  const head=c.run>0?0:Math.sin(t*1.9+c.phase)*.3;
  ctx.fillStyle='#1d221850';ctx.beginPath();ctx.ellipse(1,1.2,3.6,2.3,0,0,7);ctx.fill();
  ctx.fillStyle=c.phase%3>2.4?'#5a4d40':'#ece6d6';for(const [dx,dy,r] of [[-1.4,-.6,1.7],[-1.2,.8,1.6],[.6,-.7,1.7],[.8,.8,1.6],[-.3,0,1.9]]){ctx.beginPath();ctx.arc(dx,dy,r,0,7);ctx.fill()}
  ctx.save();ctx.translate(2.8,0);ctx.rotate(head);ctx.fillStyle='#2e2924';ctx.beginPath();ctx.ellipse(1,0,1.4,.95,0,0,7);ctx.fill();ctx.restore();
  ctx.restore();
}
const herdBackground=background;
background=function(){
  herdBackground();
  if(state!=='play'||!player||SCENE_LIFE[stage]){return}
  if(herds.stage!==stage||t<herds.last){herds.stage=stage;herds.beasts=[];herds.clock=1}
  const dt=clamp(t-herds.last,0,.1);herds.last=t;
  const drift=environmentDelta(t,dt);
  herds.clock-=dt;if(herds.clock<=0){herds.clock=rand(.9,1.6);if(drift>0&&t<40&&!boss&&herds.beasts.length<18)herdSpawn()}
  ctx.save();ctx.beginPath();ctx.rect(0,fieldTop(),W,H-fieldTop());ctx.clip();
  for(const c of herds.beasts){c.y+=drift;
    if(c.run>0){c.run-=dt;c.x+=c.vx*dt;c.y+=c.vy*dt;c.vx*=1-dt*1.2;c.vy*=1-dt*1.2}
    else c.a+=Math.sin(t*.4+c.phase)*dt*.15;
    c.sx=c.x;c.sy=c.y;
    ctx.globalAlpha=clamp((t-c.born)*.9,0,1);if(c.sheep)drawSheep(c);else drawCow(c,c.x,c.y)}
  ctx.globalAlpha=1;ctx.restore();
  herds.beasts=herds.beasts.filter(c=>c.y<H+20&&c.x>-30&&c.x<W+30);
};
const herdBurst=burst;
burst=function(x,y,n=18){
  herdBurst(x,y,n);
  for(const c of herds.beasts){const dx=c.x-x,dy=c.y-y,d=Math.hypot(dx,dy);
    if(d<90&&d>0){const sp=40+(90-d)*.6;c.vx=dx/d*sp;c.vy=dy/d*sp;c.run=1.6;c.a=Math.atan2(dy,dx)}}
};
