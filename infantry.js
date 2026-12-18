'use strict';
// Life on the ground: marching columns, skirmish lines and (in 1920) horsemen.
// They are scenery that reacts — men scatter and go to ground near a bomb, drop flat
// under machine-gun fire — and are never a target worth points.
// Figures are drawn in batches of plain shapes, a handful of canvas calls for everyone.
const TROOP_LIMIT=80,TROOP_SCALE=1.5; // figures are built at 1:1 and drawn half as large again so they read from the cockpit
let troops=[],trenches=[],troopClock=2,troopScan=0;
// A short zigzag of trench with its garrison standing to: heads and shoulders above the parapet.
function trenchGroup(x,y){
  const bays=rand(4,6)|0,pts=[];for(let i=0;i<=bays;i++)pts.push([(i-bays/2)*24,(i%2?7:-7)+rand(-2,2)]);
  trenches.push({x,y,pts});
  for(let i=0;i<bays&&troops.length<TROOP_LIMIT;i++)for(const k of [.3,.72]){if(Math.random()<.2)continue;
    const [ax,ay]=pts[i],[bx,by]=pts[i+1],face=Math.PI/2+rand(-.25,.25);
    troops.push({x:x+ax+(bx-ax)*k,y:y+ay+(by-ay)*k+1.5,vx:0,vy:0,heading:face,face,kind:'trench',mounted:false,phase:rand(0,6),state:'walk',clock:0,tone:Math.random()})}
}
function troopGroup(kind,x,y,heading){
  const n=kind==='column'?rand(8,13)|0:kind==='line'?rand(6,10)|0:rand(4,7)|0,speed=kind==='cavalry'?26:kind==='column'?11:7,c=Math.cos(heading),s=Math.sin(heading);
  for(let i=0;i<n&&troops.length<TROOP_LIMIT;i++){
    // Columns trail back in pairs, lines spread across the direction of advance, horsemen ride loose.
    let ox,oy;
    if(kind==='column'){const back=Math.floor(i/2)*7,side=(i%2?3:-3);ox=-c*back-s*side;oy=-s*back+c*side}
    else if(kind==='line'){const side=(i-(n-1)/2)*11+rand(-2,2);ox=-s*side+c*rand(-3,3);oy=c*side+s*rand(-3,3)}
    else{ox=rand(-22,22);oy=rand(-16,16)}
    troops.push({x:x+ox,y:y+oy,vx:c*speed,vy:s*speed,heading,kind,mounted:kind==='cavalry',phase:rand(0,6),state:'walk',clock:0,tone:Math.random()});
  }
}
function spawnTroops(){
  const y=-28,later=currentBattle.date&&currentBattle.date.startsWith('1920'),roll=Math.random();
  if(Math.random()<.3){trenchGroup(rand(110,490),y-10);return}
  const kind=later&&roll<.3?'cavalry':roll<.68?'column':'line',x=rand(70,530);
  // Mostly marching across or down the map; never back up the screen faster than it scrolls.
  const heading=kind==='line'?Math.PI/2+rand(-.5,.5):[rand(-.3,.3),Math.PI+rand(-.3,.3),Math.PI/2+rand(-.7,.7)][Math.floor(rand(0,3))];
  troopGroup(kind,x,y,heading);
}
function scatterTroops(x,y,radius){
  for(const m of troops){if(m.state==='down')continue;const d=Math.hypot(m.x-x,m.y-y);
    if(d<radius*.8){m.state='down';m.heading=rand(0,6.28);continue}
    if(d<radius*3.2&&m.kind==='trench'){m.state='prone';m.clock=rand(2,3.5);continue}
    if(d<radius*3.2){const a=Math.atan2(m.y-y,m.x-x)+rand(-.5,.5),run=m.mounted?70:34;m.state='run';m.clock=rand(.8,1.5);m.heading=a;m.rx=Math.cos(a)*run;m.ry=Math.sin(a)*run}}
}
const troopStage=startStage;
startStage=function(n){troopStage(n);troops=[];trenches=[];troopClock=2;troopScan=0};
const troopDetonate=detonate;
detonate=function(x,y,radius,damageBoss=false,source='bomb'){troopDetonate(x,y,radius,damageBoss,source);if(source==='bomb')scatterTroops(x,y,radius)};
const troopUpdate=update;
update=function(dt){
  troopUpdate(dt);
  if(state!=='play'||!player)return;
  const drift=environmentDelta(t,dt);
  // New groups only while there is map left for them to march off; nothing arrives for the boss fight.
  troopClock-=dt;if(troopClock<=0&&t<31&&!boss){troopClock=rand(2.6,4.4);if(troops.length<TROOP_LIMIT-12)spawnTroops()}
  troopScan-=dt;const scan=troopScan<=0;if(scan)troopScan=.1;
  for(const tr of trenches)tr.y+=drift;trenches=trenches.filter(tr=>tr.y<840);
  for(const m of troops){
    m.y+=drift;
    if(m.state==='down')continue;
    if(m.state==='run'){m.x+=m.rx*dt;m.y+=m.ry*dt;m.phase+=dt*(m.mounted?16:20);m.clock-=dt;if(m.clock<=0){m.state=m.mounted?'walk':'prone';m.clock=rand(1.6,2.8);if(m.mounted)m.heading=Math.atan2(m.vy,m.vx)}continue}
    if(m.state==='prone'){m.clock-=dt;if(m.clock<=0){m.state='walk';m.heading=m.face??Math.atan2(m.vy,m.vx)}continue}
    m.x+=m.vx*dt;m.y+=m.vy*dt;m.phase+=dt*(m.mounted?11:9);
    // Rounds passing close overhead put men on their faces.
    if(scan&&!m.mounted&&m.y>90&&m.y<760)for(const b of bullets){if(Math.abs(b.x-m.x)<12&&Math.abs(b.y-m.y)<34){m.state='prone';m.clock=rand(1.2,2);break}}
  }
  troops=troops.filter(m=>m.y<830&&m.x>-60&&m.x<660);
};
// Painted horsemen: four gallop frames (assets/cavalry-gallop-v1.png, a row of equal cells,
// horse's head up), baked once into small canvases in a bay and a dark-horse set.
const RIDER_LENGTH=35,riderArt={frames:null,dark:null,w:0,h:0};
if(typeof Image!=='undefined'){const im=new Image();
  im.onload=()=>{try{const n=4,cw=im.naturalWidth/n,ch=im.naturalHeight;if(!(cw>0&&ch>0)||typeof sheet!=='function')return;
    const h=RIDER_LENGTH,w=h*cw/ch,bake=tint=>Array.from({length:n},(_,i)=>{const c=sheet(w*SS*1.5,h*SS*1.5),g=c.getContext('2d');g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.filter='brightness(1.18) contrast(1.08)';g.drawImage(im,i*cw,0,cw,ch,0,0,c.width,c.height);g.filter='none';
      if(tint){g.globalCompositeOperation='source-atop';g.fillStyle=tint;g.fillRect(0,0,c.width,c.height)}return c});
    riderArt.frames=bake(null);riderArt.dark=bake('#15110c80');riderArt.w=w;riderArt.h=h}catch{riderArt.frames=null}};
  im.onerror=()=>{riderArt.frames=null};im.src='assets/cavalry-gallop-v1.png'}
function drawRiders(){
  ctx.save();ctx.beginPath();ctx.rect(0,fieldTop(),W,800-fieldTop());ctx.clip();
  const {w,h}=riderArt;
  for(const m of troops){if(!m.mounted||m.y<60||m.y>790)continue;
    const down=m.state==='down',set=m.tone<.5?riderArt.frames:riderArt.dark,frame=Math.floor(m.phase/1.5708)%4;
    // Unhorsed: the rider lies where he fell, the horse gallops off without him.
    if(down){drawFallenRider(m);drawLooseHorse(m);continue}
    ctx.save();ctx.translate(m.x,m.y);
    ctx.globalAlpha=.3;ctx.fillStyle='#0b100a';ctx.beginPath();ctx.ellipse(4,6,h*.42,w*.3,m.heading,0,7);ctx.fill();ctx.globalAlpha=1;
    ctx.rotate(m.heading+Math.PI/2);
    ctx.drawImage(set[frame<0?0:frame],-w/2,-h/2,w,h);
    // every fifth man carries a lance with a red pennant; the others a sabre that catches the light
    if(m.tone*10%2<.4){ctx.strokeStyle='#4a3a28';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(3,2);ctx.lineTo(7,-h*.62);ctx.stroke();
      ctx.fillStyle='#c8322b';ctx.beginPath();ctx.moveTo(7,-h*.62);ctx.lineTo(13+Math.sin(t*14+m.phase)*1.5,-h*.58);ctx.lineTo(7,-h*.52);ctx.fill()}
    else if(Math.sin(t*3+m.phase*2)>.6){ctx.strokeStyle='#e9eef0';ctx.lineWidth=1.1;ctx.beginPath();ctx.moveTo(4,-1);ctx.lineTo(10,-8);ctx.stroke()}
    ctx.restore()}
  ctx.restore();
}
function drawFallenRider(m){
  const x=m.fx??m.x,y=m.fy??m.y,a=m.fallA??0;ctx.save();ctx.translate(x,y);ctx.rotate(a);
  ctx.fillStyle='#10140c55';ctx.beginPath();ctx.ellipse(1.5,1.5,7,3,0,0,7);ctx.fill();
  ctx.fillStyle=m.tone<.5?'#5b5642':'#4a4536';ctx.beginPath();ctx.ellipse(0,0,6,2.6,0,0,7);ctx.fill();
  ctx.fillStyle='#d1b291';ctx.beginPath();ctx.arc(6.6,0,1.7,0,7);ctx.fill();ctx.fillStyle='#6c6a5c';ctx.beginPath();ctx.arc(7.4,0,1.4,-1.6,1.6);ctx.fill();
  ctx.strokeStyle='#c9d0d2';ctx.lineWidth=.9;ctx.beginPath();ctx.moveTo(-2,3.5);ctx.lineTo(-9,6);ctx.stroke();ctx.restore();
}
function drawLooseHorse(m){
  if(m.x<-40||m.x>640)return;const a=Math.atan2(m.by??1,m.bx??0),g=Math.sin(m.phase*1.6),coat=m.tone<.5?'#6b4529':'#3a2e24';
  ctx.save();ctx.translate(m.x,m.y);ctx.fillStyle='#0b100a44';ctx.beginPath();ctx.ellipse(4,6,14,6,a,0,7);ctx.fill();ctx.rotate(a);
  ctx.strokeStyle=coat;ctx.lineWidth=2.2;ctx.lineCap='round';ctx.beginPath();
  for(const [lx,sy] of [[7,1],[7,-1],[-7,1],[-7,-1]]){const sw=(lx>0?g:-g)*4;ctx.moveTo(lx,sy*3.5);ctx.lineTo(lx+sw,sy*6.5)}ctx.stroke();
  ctx.fillStyle=coat;ctx.beginPath();ctx.ellipse(0,0,11,4.6,0,0,7);ctx.fill();ctx.beginPath();ctx.ellipse(13,0,5,2.4,g*.15,0,7);ctx.fill();
  ctx.fillStyle='#1d1712';ctx.beginPath();ctx.ellipse(-12,0,4,1.4,g*.4,0,7);ctx.fill();ctx.fillRect(9,-1.2,6,2.4);
  ctx.fillStyle='#6a4b2c';ctx.fillRect(-3,-4,6,8);ctx.strokeStyle='#2b2016';ctx.lineWidth=.8;ctx.beginPath();ctx.moveTo(0,-4.2);ctx.lineTo(0,-7+g);ctx.moveTo(0,4.2);ctx.lineTo(0,7-g);ctx.stroke();
  ctx.restore();
}
// A downed horseman keeps moving in a sense: his horse bolts and leaves the field.
const unhorseUpdate=update;
update=function(dt){
  unhorseUpdate(dt);
  if(state!=='play'||!player)return;const drift=environmentDelta(t,dt);
  for(const m of troops){if(!m.mounted||m.state!=='down')continue;
    if(!m.unhorsed){m.unhorsed=true;m.fx=m.x;m.fy=m.y;m.fallA=rand(0,6.28);const a=m.heading,sp=rand(70,95);m.bx=Math.cos(a)*sp;m.by=Math.sin(a)*sp}
    else m.fy+=drift;
    m.x+=m.bx*dt;m.y+=m.by*dt;m.phase+=dt*16}
};
// One closed oval as its own subpath.
function oval(path,x,y,rx,ry,rot){path.moveTo(x+rx*Math.cos(rot),y+rx*Math.sin(rot));path.ellipse(x,y,rx,ry,rot,0,7)}
function drawTroops(){
  if(!troops.length&&!trenches.length)return;
  const painted=!!riderArt.frames;
  const later=currentBattle.date&&currentBattle.date.startsWith('1920');
  const shade=new Path2D(),coat=new Path2D(),coatB=new Path2D(),head=new Path2D(),kit=new Path2D(),fallen=new Path2D(),horse=new Path2D(),horseB=new Path2D();
  const K=TROOP_SCALE,rifles=new Path2D(),cut=new Path2D(),bank=new Path2D();
  for(const tr of trenches){if(tr.y<60||tr.y>790)continue;tr.pts.forEach(([dx,dy],i)=>{cut[i?'lineTo':'moveTo']((tr.x+dx)/K,(tr.y+dy)/K);bank[i?'lineTo':'moveTo']((tr.x+dx)/K,(tr.y+dy-5)/K)})}
  for(const m of troops){
    if(m.y<70||m.y>780)continue;
    const c=Math.cos(m.heading),s=Math.sin(m.heading),x=m.x/K,y=m.y/K;
    if(painted&&m.mounted)continue;
    if(m.state==='down'){oval(fallen,x,y,3.6,1.5,m.heading);continue}
    if(m.kind==='trench'){
      // Ducked: only the top of a cap shows. Standing to: shoulders, cap, rifle laid on the parapet.
      if(m.state==='prone'){kit.rect(x-.9,y-.9,1.8,1.8);continue}
      const sway=Math.sin(m.phase*.35)*.4;oval((m.tone<.5?coat:coatB),x+sway,y,2.4,1.5,0);head.rect(x+sway-1,y-.6,2,2);rifles.moveTo(x+sway+1.6,y);rifles.lineTo(x+sway+1.6+c*5,y+s*5);continue}
    if(m.mounted){
      const bob=Math.sin(m.phase)*.6;
      oval(shade,x+3,y+4,6.5,2.6,m.heading);
      oval((m.tone<.5?horse:horseB),x+c*bob,y+s*bob,6.2,2.5,m.heading);
      oval((m.tone<.5?horse:horseB),x+c*(6.4+bob),y+s*(6.4+bob),2.3,1.4,m.heading);
      oval(coat,x-c*.8,y-s*.8,2,2.3,m.heading);head.rect(x-c*.2-1,y-s*.2-1,2,2);continue}
    if(m.state==='prone'){oval(shade,x+1.5,y+2,4,1.8,m.heading);oval((m.tone<.5?coat:coatB),x,y,3.6,1.5,m.heading);head.rect(x+c*3.2-1,y+s*3.2-1,2,2);rifles.moveTo(x+c*3,y+s*3);rifles.lineTo(x+c*7,y+s*7);continue}
    // Upright: a foreshortened body, a cap, a pack, and legs that swap as he walks.
    const step=Math.sin(m.phase)*1.5;
    oval(shade,x+2.4,y+3.2,2.6,1.4,.5);
    kit.rect(x+c*step-s*1-.6,y+s*step+c*1-.6,1.3,1.3);kit.rect(x-c*step+s*1-.6,y-s*step-c*1-.6,1.3,1.3);
    oval((m.tone<.5?coat:coatB),x,y,2.5,1.7,m.heading+Math.PI/2);
    head.rect(x+c*.7-.8,y+s*.7-.8,1.6,1.6);
    rifles.moveTo(x-s*2.2-c*1.5,y+c*2.2-s*1.5);rifles.lineTo(x-s*2.2+c*3.2,y+c*2.2+s*3.2);
  }
  ctx.save();ctx.beginPath();ctx.rect(0,fieldTop(),W,800-fieldTop());ctx.clip();ctx.scale(K,K);
  ctx.lineJoin='round';ctx.lineCap='round';ctx.strokeStyle='#b6a577b0';ctx.lineWidth=2.4;ctx.stroke(bank);ctx.strokeStyle='#3b2f1fd8';ctx.lineWidth=4.6;ctx.stroke(cut);ctx.strokeStyle='#5a4a30';ctx.lineWidth=2.2;ctx.stroke(cut);
  ctx.fillStyle='#0b100a66';ctx.fill(shade);
  ctx.fillStyle='#2a2418';ctx.fill(kit);
  ctx.fillStyle='#4a3524';ctx.fill(horse);ctx.fillStyle='#2f2a25';ctx.fill(horseB);
  ctx.strokeStyle='#1c191199';ctx.lineWidth=.4;
  ctx.fillStyle=later?'#8a8156':'#85845c';ctx.fill(coat);ctx.stroke(coat);ctx.fillStyle=later?'#736c49':'#6f7052';ctx.fill(coatB);ctx.stroke(coatB);
  ctx.fillStyle=later?'#ad9f78':'#a9a682';ctx.fill(head);
  ctx.fillStyle='#3b3526b0';ctx.fill(fallen);
  ctx.strokeStyle='#241f16';ctx.lineWidth=.8;ctx.stroke(rifles);
  ctx.restore();
  if(painted)drawRiders();
}
const troopBackground=background;
background=function(){troopBackground();if(state==='play'&&typeof Path2D!=='undefined')drawTroops()};
