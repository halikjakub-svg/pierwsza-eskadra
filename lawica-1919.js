'use strict';
// Ławica, 9 January 1919: the reprisal raid of the Greater Poland insurgents, flown between
// the 1915 stages and the campaign of 1920. Winter, a captured two-seater with red-and-white
// chessboards, and a boss that is an aerodrome: aircraft parked on the aprons go up in pairs
// and take a piece of their hangar with them, others are rolled out and try to get away down
// the runway. Burn the three hangars and the raid is done.
// History and fiction: the insurgents took the Ławica air station on 6 January 1919 with its
// stock of aircraft, and the raid on the aerodrome at Frankfurt an der Oder by LVG C.V crews
// on 9 January is told in Polish accounts (German confirmation is lacking, and some historians
// doubt it). The aerodrome's layout, its defences, the Fokkers in the air and every placement
// here are arcade inventions.
// Numbered 2.5 internally, so the stage rules written for stages 3-7 keep their numbers.
const STAGE_LAWICA=2.5,LF_X=300,LF_Y=300,LF_SPAN=440;
// Hangars, aprons, runway, gun pits and fuel store as painted on the sprite (offsets from its centre).
const LF_HANGARS=[[-135,-43],[0,-43],[136,-43]],LF_HW=53,LF_HH=58,LF_APRON_Y=58,LF_RUN_Y=114,LF_RUN_X=172,LF_PITS=[[-195,114],[194,114]],LF_FUEL=[35,-116];
const HANGAR_HP=240,HANGAR_ROUND=.5,PARKED_BLAST=20,APRON_BLAST=30,PARKED_HP=2,SCRAMBLE_HP=3,PIT_HP=14,TAXI_TIME=1.8,RUN_TIME=2.3;
Object.assign(aircraftCatalog,{
  'lvg-cv':{name:'LVG C.V',wingspanMeters:13.62,lengthMeters:8.07,art:'assets/lvg-cv-topdown-v1.png',service:'Greater Poland insurgent aviation',verification:'Generated plan view of the type; chessboard placement is an artistic interpretation, no identified aircraft'},
  'fokker-dvii':{name:'Fokker D.VII',wingspanMeters:8.9,lengthMeters:6.95,art:'assets/fokker-dvii-topdown-v1.png',service:'Germany',verification:'Generated plan view of the type; its presence over Frankfurt in January 1919 is invented'}});
battles[STAGE_LAWICA-1]={id:'lawica-1919',date:'1919-01-09',player:'lvg-cv',boss:'fliegerstation',finale:'Lotnisko we Frankfurcie nad Odrą',bossEntrySeconds:45,
  balance:{bossHealth:HANGAR_HP*3,bombDamage:0,weakpointDamage:0,targetBossSeconds:[30,45]}};
STAGE_INFO[STAGE_LAWICA]={roman:'IV',title:'ŁAWICA',date:'9 STYCZNIA 1919',sub:'POWSTANIE WIELKOPOLSKIE · ODWET NA LOTNISKO WE FRANKFURCIE'};
['V','VI','VII','VIII','IX'].forEach((roman,i)=>{if(STAGE_INFO[i+3])STAGE_INFO[i+3].roman=roman});
ZONES_1920[STAGE_LAWICA]=[[0,'ZA LINIĄ FRONTU','WSIE POD ŚNIEGIEM'],[16,'LASY NAD ODRĄ','TOR KOLEJOWY · MOST'],[34,'FRANKFURT NAD ODRĄ','LOTNISKO · SCENERIA INSPIROWANA TERENEM']];
scenes1920[STAGE_LAWICA]=paintedScene('assets/lawica-oder-v1.jpg',-150,null);
const lawFieldArt=artSprite('assets/frankfurt-airfield-v2.png'),lvgArt=artSprite(aircraftCatalog['lvg-cv'].art),fokkerArt=artSprite(aircraftCatalog['fokker-dvii'].art);
function lawTop(){const s=scenes1920[STAGE_LAWICA];return H-s.height+Math.min(t,45)*s.speed}
function lawFieldY(){return LF_Y+lawTop()}
// The Fokker is drawn at 1.2x true scale and lightened: at 43 px in its dark lozenge it vanished over the forest.
const lawPlayer=spriteSources.player,lawFoe=spriteSources.foe;
spriteSources.player=()=>stage===STAGE_LAWICA&&lvgArt.sprite?[lvgArt.sprite,66]:lawPlayer();
spriteSources.foe=()=>stage===STAGE_LAWICA&&fokkerArt.sprite?[fokkerArt.sprite,aircraftPixelSpan('fokker-dvii')*1.2]:lawFoe();

// ---------- stage order: ... the San -> Ławica -> Brody ...
const lawNext=nextStageId;
nextStageId=function(n){return n===2?STAGE_LAWICA:n===STAGE_LAWICA?3:lawNext(n)};
const lawAdvance=advanceStage;
advanceStage=function(){
  if(stage!==2&&stage!==STAGE_LAWICA)return lawAdvance();
  const next=nextStageId(stage);beginVictoryFlight(()=>{state='play';startStage(next)});return true;
};
let lawField=null;
const lawStage=startStage,lawStart=start;
function lawName(){const name=document.querySelector('h1');if(name)name.textContent=stage===STAGE_LAWICA?'LVG C.V':stage<3?'ALBATROS B.I':'ANSALDO BALILLA'}
startStage=function(n){
  lawStage(n);lawField=null;lawName();
  if(n===STAGE_LAWICA){dumpClock=4;ammo=Math.max(ammo,8);label(300,520,'ZDOBYCZNY LVG C.V · SZACHOWNICE NA SKRZYDŁACH');statusEl.textContent='ŁAWICA 1919 · Zima, Fokkery, lotnisko we Frankfurcie'}
};
start=function(){lawStart();lawField=null;lawName()};

// ---------- boss: the aerodrome
function spawnAirfield(){
  const total=currentBattle.balance.bossHealth;
  boss={x:-500,y:0,hp:total,max:total,fire:1,aircraft:false,kind:'airfield',name:'FLIEGERSTATION FRANKFURT',reward:6000,age:0,dying:0,pop:0,scrambleClock:3.2,blocked:0,wreck:null,flakClock:2.6,flakSide:0,mgClock:3.4,burst:0,tick:0,mgFrom:0,movers:[],
    hangars:LF_HANGARS.map(([dx,dy])=>({dx,dy,hp:HANGAR_HP,flash:0,smoke:0,doors:0})),
    parked:LF_HANGARS.flatMap(([dx],h)=>[-27,27].map((off,k)=>({h,dx:dx+off,dy:LF_APRON_Y+10,hp:PARKED_HP,flash:0,fuse:0,rot:Math.PI+(k?-.16:.16)}))),
    pits:LF_PITS.map(([dx,dy])=>({dx,dy,hp:PIT_HP,flash:0,muzzle:0})),fuel:{hp:1}};
  lawField=boss;ammo=Math.max(ammo,5);rockets=Math.max(rockets,2);
  label(300,500,'LOTNISKO · NISZCZ MASZYNY PRZED HANGARAMI');sound(120,.6,'sawtooth');
}
function lawSync(b){b.hp=Math.ceil(b.hangars.reduce((s,h)=>s+h.hp,0))}
function lawFuelBlast(b){
  if(b.fuel.hp<=0)return;b.fuel.hp=0;const x=LF_X+LF_FUEL[0],y=lawFieldY()+LF_FUEL[1];
  explode(x,y,62,'ground');fx.push({type:'flash',x,y,r:44,gr:96,age:0,life:.12,a:.9});shake=Math.max(shake,10);blastRings.push({x,y,r:8,life:.6});chainBoom(x,3);
  score+=800*(double>0?2:1);label(x,y-20,'SKŁAD PALIWA +800','#ffb46a');
  b.hangars.forEach((h,i)=>lawHurtHangar(b,h,i===1?60:25));
}
function lawHangarDown(b,h){
  const i=b.hangars.indexOf(h),x=LF_X+h.dx,y=lawFieldY()+h.dy;groundBlast=true;burst(x,y,45);groundBlast=false;
  explode(x,y,50,'ground');shake=Math.max(shake,8);chainBoom(x,2);
  score+=1500*(double>0?2:1);label(x,y-30,'HANGAR SPŁONĄŁ +1500','#ffba70');item(x,y+LF_HH+70,b.hangars.filter(o=>o.hp<=0).length%2?'ammo':'repair');
  if(typeof streakKill==='function')streakKill();
  for(const p of b.parked)if(p.h===i&&!p.gone&&p.fuse<=0)p.fuse=.25;
  for(const m of b.movers)if(m.h===i&&m.phase==='taxi'&&m.k<.4)m.hp=0;
  if(i===1)lawFuelBlast(b);
}
function lawHurtHangar(b,h,amount){
  if(h.hp<=0||b.dying)return;h.hp=Math.max(0,h.hp-amount);h.flash=.08;
  if(h.hp<=0)lawHangarDown(b,h);
  lawSync(b);
  if(!b.dying&&b.hangars.every(o=>o.hp<=0)){b.hp=0;b.dying=3;b.pop=0;shots=[];for(const p of b.parked)if(!p.gone&&p.fuse<=0)p.fuse=rand(.2,.9);for(const m of b.movers)m.hp=0}
}
// An aircraft full of petrol in front of its hangar: the blast is shared with the building.
function lawParkedBlast(b,p){
  const x=LF_X+p.dx,y=lawFieldY()+p.dy;p.gone=true;
  explode(x,y,36,'ground');fx.push({type:'flash',x,y,r:24,gr:60,age:0,life:.1,a:.85});shake=Math.max(shake,6);blastRings.push({x,y,r:5,life:.45});chainBoom(x,1);
  craters.push({x,y,r:rand(10,13)});if(craters.length>24)craters.shift();
  score+=250*(double>0?2:1);label(x,y-18,'MASZYNA NA PŁYCIE +250','#f2ca78');
  for(const o of b.parked)if(o!==p&&o.h===p.h&&!o.gone&&o.fuse<=0)o.fuse=.22;
  lawHurtHangar(b,b.hangars[p.h],PARKED_BLAST);
}
function lawMoverPos(b,m){
  const fy=lawFieldY(),hx=LF_X+LF_HANGARS[m.h][0];
  if(m.phase==='taxi')return [hx,fy+18+(LF_RUN_Y-18)*clamp(m.k,0,1)];
  return [hx+(LF_X+m.dir*LF_RUN_X-hx)*m.k*m.k,fy+LF_RUN_Y];
}
function lawMoverDown(b,m){
  const [x,y]=lawMoverPos(b,m),onApron=m.phase==='taxi'&&y<lawFieldY()+LF_APRON_Y+30;m.gone=true;planesSent++;kills++;
  explode(x,y,34,'ground');shake=Math.max(shake,6);blastRings.push({x,y,r:5,life:.45});chainBoom(x,1);
  if(typeof streakKill==='function')streakKill();
  if(onApron){score+=400*(double>0?2:1);label(x,y-18,'SPALONY PRZED HANGAREM +400','#ffe9a8');lawHurtHangar(b,b.hangars[m.h],APRON_BLAST)}
  else{score+=300*(double>0?2:1);b.blocked=6;b.wreck={x,y};label(x,y-18,'WRAK NA PASIE · STARTY WSTRZYMANE +300','#f2ca78')}
}
function lawPitDown(b,p){
  const x=LF_X+p.dx,y=lawFieldY()+p.dy;p.hp=0;explode(x,y,30,'ground');shake=Math.max(shake,5);
  score+=600*(double>0?2:1);label(x,y-18,'DZIAŁKO ZNISZCZONE +600','#ffba70');
}
function lawHits(b){
  const fy=lawFieldY();
  for(const s of bullets){if(s.y<-20)continue;
    const m=b.movers.find(o=>{if(o.gone)return false;const [x,y]=lawMoverPos(b,o);return Math.abs(s.x-x)<16&&Math.abs(s.y-y)<15});
    if(m){hitSpark(s.x,s.y);s.y=-100;m.hp--;m.flash=.08;if(m.hp<=0)lawMoverDown(b,m);continue}
    const p=b.parked.find(o=>!o.gone&&Math.abs(s.x-(LF_X+o.dx))<15&&Math.abs(s.y-(fy+o.dy))<14);
    if(p){hitSpark(s.x,s.y);s.y=-100;p.hp--;p.flash=.08;if(p.hp<=0)lawParkedBlast(b,p);continue}
    const pit=b.pits.find(o=>o.hp>0&&Math.abs(s.x-(LF_X+o.dx))<16&&Math.abs(s.y-(fy+o.dy))<15);
    if(pit){hitSpark(s.x,s.y);s.y=-100;pit.hp--;pit.flash=.08;if(pit.hp<=0)lawPitDown(b,pit);continue}
    const h=b.hangars.find(o=>o.hp>0&&Math.abs(s.x-(LF_X+o.dx))<LF_HW&&Math.abs(s.y-(fy+o.dy))<LF_HH);
    if(h){hitSpark(s.x,s.y);s.y=-100;lawHurtHangar(b,h,HANGAR_ROUND)} // timber and tarred felt soak up rifle-calibre fire; petrol does the work
    if(b.dying)break;
  }
  b.movers=b.movers.filter(m=>!m.gone);b.parked=b.parked.filter(p=>!p.gone);
}
function tickAirfield(b,dt){
  b.age+=dt;const fy=lawFieldY();
  for(const h of b.hangars){h.flash=Math.max(0,h.flash-dt);h.doors=Math.max(0,h.doors-dt);
    if(h.hp<=0){h.smoke-=dt;if(h.smoke<=0){h.smoke=.16;smokePuff(LF_X+h.dx+rand(-30,30),fy+h.dy+rand(-30,30),10,2.2,.45)}}}
  for(const p of b.pits){p.flash=Math.max(0,p.flash-dt);p.muzzle=Math.max(0,p.muzzle-dt)}
  for(const p of b.parked){p.flash=Math.max(0,p.flash-dt);if(p.fuse>0){p.fuse-=dt;if(p.fuse<=0)lawParkedBlast(b,p)}}
  b.parked=b.parked.filter(p=>!p.gone);
  for(const m of b.movers)if(!m.gone&&m.hp<=0)lawMoverDown(b,m);
  b.movers=b.movers.filter(m=>!m.gone);
  if(b.dying){b.dying-=dt;b.pop-=dt;shots=[];
    if(b.pop<=0){b.pop=.22;const big=b.dying<.6;groundBlast=true;burst(LF_X+rand(-190,190),fy+rand(-90,110),big?45:20);groundBlast=false;if(!big)cookCrackle(LF_X)}
    if(b.dying<=0){score+=b.reward;boss=null;hazards=[];finale={phase:'tally',age:0,rows:tallyRows()};label(300,200,'LOTNISKO W OGNIU · ODWET WYKONANY +'+b.reward)}
    return}
  for(const g of ground)if(!g.dead&&typeof g.fire==='number')g.fire+=dt*.5;
  const live=b.hangars.filter(h=>h.hp>0);
  // Alarm start: a standing hangar rolls a fighter out; it taxies to the runway and runs for the far end.
  b.blocked=Math.max(0,b.blocked-dt);if(b.blocked<=0)b.wreck=null;
  b.scrambleClock-=dt;
  if(b.scrambleClock<=0&&b.blocked<=0&&b.movers.length<2&&live.length){b.scrambleClock=5.4;
    const h=live[Math.floor(rand(0,live.length))],i=b.hangars.indexOf(h);h.doors=1.2;
    b.movers.push({h:i,phase:'taxi',k:0,hp:SCRAMBLE_HP,flash:0,dir:i===0?1:i===2?-1:Math.random()<.5?1:-1});
    noiseVoice({duration:.5,volume:.07,frequency:700,kind:'bandpass',pan:clamp(h.dx/150,-1,1),rate:.9})}
  for(const m of b.movers){m.flash=Math.max(0,m.flash-dt);
    if(m.phase==='taxi'){m.k+=dt/TAXI_TIME;if(m.k>=1){m.phase='run';m.k=0}}
    else{m.k+=dt/RUN_TIME;if(m.k>=1){m.gone=true;
      const id='alarm'+(++escortsSent),x=m.dir>0?505:95;groups[id]={remaining:1,missed:false};planesSent++;
      foes.push({x,base:x,y:-50,hp:2,age:0,fire:rand(.8,1.5),group:id,speed:104});
      label(LF_X+m.dir*(LF_RUN_X-30),fy+LF_RUN_Y-18,'WYSTARTOWAŁ!','#ff9a7a')}}}
  b.movers=b.movers.filter(m=>!m.gone);
  // The gun pits at the ends of the runway put a warned burst where the aircraft is going.
  const guns=b.pits.filter(p=>p.hp>0);
  b.flakClock-=dt;if(b.flakClock<=0&&guns.length){b.flakClock=guns.length>1?2.9:4.2;b.flakSide^=1;const p=guns[b.flakSide%guns.length];p.muzzle=.16;
    if(flak.length<4)flak.push({x:clamp(player.x+(typeof bank==='number'?bank*40:0)+rand(-30,30),30,570),y:clamp(player.y+rand(-32,24),110,740),age:0});
    noiseVoice({duration:.2,volume:.11,frequency:460,pan:clamp(p.dx/200,-1,1),rate:.65})}
  // A machine gun in a hangar doorway keeps up short aimed bursts.
  b.mgClock-=dt;if(b.mgClock<=0&&live.length){b.mgClock=4.4;b.burst=2;b.tick=0;b.mgFrom=b.hangars.indexOf(live[Math.floor(rand(0,live.length))])}
  if(b.burst>0){b.tick-=dt;if(b.tick<=0){b.tick=.12;b.burst--;const h=b.hangars[b.mgFrom],mx=LF_X+h.dx-30,my=fy+h.dy+LF_HH;
    if(h.hp>0&&shots.filter(s=>s.battery).length<12){const a=Math.atan2(player.y-my,player.x-mx)+rand(-.07,.07);shots.push({x:mx,y:my,vx:Math.cos(a)*160,vy:Math.sin(a)*160,battery:true});h.muzzle=.07}}}
  for(const h of b.hangars)h.muzzle=Math.max(0,(h.muzzle||0)-dt);
}
function drawFieldPlane(x,y,rot,o){
  const sprite=bakedFor('foe');
  if(sprite)drawBaked(sprite,x,y,rot,o);else{ctx.save();ctx.translate(x,y);ctx.rotate(rot+Math.PI);plane(0,0,true);ctx.restore()}
}
const LF_IDLE={hangars:LF_HANGARS.map(([dx,dy])=>({dx,dy,hp:1,flash:0,doors:0})),parked:LF_HANGARS.flatMap(([dx],h)=>[-27,27].map((off,k)=>({h,dx:dx+off,dy:LF_APRON_Y+10,flash:0,rot:Math.PI+(k?-.16:.16)}))),pits:LF_PITS.map(([dx,dy])=>({dx,dy,hp:1,muzzle:0,flash:0})),fuel:{hp:1},movers:[],wreck:null};
function drawAirfield(){
  const fy=lawFieldY();if(fy<-170||stage!==STAGE_LAWICA)return;
  const sprite=lawFieldArt.sprite,b=lawField||LF_IDLE;
  if(sprite){const w=LF_SPAN,h=w*sprite.h/sprite.w;ctx.drawImage(sprite.image,LF_X-w/2,fy-h/2,w,h)}
  else{ctx.fillStyle='#cfd6da';ctx.fillRect(LF_X-210,fy+92,420,44);ctx.fillStyle='#4a4038';for(const [dx,dy]of LF_HANGARS)ctx.fillRect(LF_X+dx-LF_HW,fy+dy-LF_HH,LF_HW*2,LF_HH*2)}
  if(b.fuel.hp<=0){const x=LF_X+LF_FUEL[0],y=fy+LF_FUEL[1];ellipseDetail(x,y,30,17,'#14110cdd');drawBlob(BLOB.smoke,x+4,y-8,24,.8);drawBlob(BLOB.fire,x,y,13+Math.sin(t*29)*3,.95,true)}
  b.hangars.forEach(h=>{const x=LF_X+h.dx,y=fy+h.dy;
    if(h.hp<=0){ // burnt out: charred frame, embers and smoke
      ctx.fillStyle='#15120ddd';ctx.fillRect(x-LF_HW-2,y-LF_HH+4,LF_HW*2+4,LF_HH*2-2);ctx.strokeStyle='#3d2e1e';ctx.lineWidth=2;
      for(let k=-2;k<=2;k++){ctx.beginPath();ctx.moveTo(x+k*21,y-LF_HH+8);ctx.lineTo(x+k*21+(k%2?5:-4),y+LF_HH-4);ctx.stroke()}
      ctx.strokeStyle='#2a2118';ctx.beginPath();ctx.moveTo(x-LF_HW,y-8);ctx.lineTo(x+LF_HW,y+6);ctx.stroke();
      drawBlob(BLOB.smoke,x+6,y-12,40,.7);if(boss||finale)for(const [ex,ey,ph]of [[-24,10,0],[20,-16,2],[4,26,4]])drawBlob(BLOB.fire,x+ex,y+ey,11+Math.sin(t*27+ph)*3,.9,true);return}
    if(h.flash>0){ctx.fillStyle='#f1e6c466';ctx.fillRect(x-LF_HW,y-LF_HH,LF_HW*2,LF_HH*2)}
    if(h.doors>0){ctx.fillStyle='#0d0b08';ctx.globalAlpha=clamp(h.doors,0,1)*.85;ctx.fillRect(x-26,y+LF_HH-22,52,20);ctx.globalAlpha=1}
    if(h.muzzle>0)drawBlob(BLOB.flash,x-30,y+LF_HH,7,.9,true);
    if(lawField&&h.hp<HANGAR_HP*.5)drawBlob(BLOB.fire,x+22,y-6,9+Math.sin(t*31+h.dx)*2,.85,true)});
  // stove pipes on the end hangars: the mechanics keep warm in January
  if(sprite)for(const [i,px,py] of [[0,295,150],[2,970,135]]){if(b.hangars[i].hp<=0)continue;const k=LF_SPAN/1100,x=LF_X+(px-550)*k,y=fy+(py-358.5)*k;
    for(let j=0;j<6;j++){const f=(t*.28+j/6+i*.31)%1;ctx.fillStyle=`rgba(150,150,154,${.5*(1-f)*Math.min(1,f*5)})`;ctx.beginPath();ctx.arc(x+f*24+Math.sin(t+j)*2*f,y-f*20,2+f*7,0,7);ctx.fill()}}
  for(const p of b.parked){const x=LF_X+p.dx,y=fy+p.dy;drawFieldPlane(x,y,p.rot,{scale:.82,shadow:[3,4],flash:p.flash>0?.7:0});
    if(lawField&&boss===lawField){ctx.strokeStyle='#ff8a4a';ctx.globalAlpha=.4+.2*Math.sin(t*5+p.dx);ctx.lineWidth=1.3;ctx.beginPath();ctx.arc(x,y,17,0,7);ctx.stroke();ctx.globalAlpha=1}}
  if(b.wreck){drawBlob(BLOB.smoke,b.wreck.x+4,b.wreck.y-8,20,.7);drawBlob(BLOB.fire,b.wreck.x,b.wreck.y,10+Math.sin(t*33)*2.5,.9,true)}
  for(const m of b.movers){const [x,y]=lawMoverPos(b,m),run=m.phase==='run';
    drawFieldPlane(x,y,run?m.dir*Math.PI/2:Math.PI,{scale:run?.86+.14*m.k:.86,shadow:run?[3+9*m.k*m.k,4+13*m.k*m.k]:[3,4],flash:m.flash>0?.7:0,prop:7});
    // White ring while it is still in front of its hangar — the moment that also costs the building.
    const hot=!run&&y<fy+LF_APRON_Y+30;ctx.strokeStyle=hot?'#fff0b8':'#ff8a4a';ctx.globalAlpha=hot?.6+.4*Math.sin(t*22):.6;ctx.lineWidth=hot?2.2:1.5;ctx.beginPath();ctx.arc(x,y,hot?19:21,0,7);ctx.stroke();ctx.globalAlpha=1}
  for(const p of b.pits){const x=LF_X+p.dx,y=fy+p.dy;
    if(p.hp<=0){ellipseDetail(x,y,19,15,'#14110ccc');drawBlob(BLOB.smoke,x,y-4,14,.75);continue}
    if(p.flash>0)ellipseDetail(x,y,15,13,'#f1e6c488');
    if(p.muzzle>0)drawBlob(BLOB.flash,x+(p.dx<0?6:-6),y-12,13,.95,true)}
}
const lawBoss=spawnBoss,lawTick=tickBoss,lawBattery=drawBattery,lawDetonate=detonate;
spawnBoss=function(){if(stage===STAGE_LAWICA)spawnAirfield();else lawBoss()};
tickBoss=function(b,dt){if(b.kind==='airfield')tickAirfield(b,dt);else lawTick(b,dt)};
drawBattery=function(b){if(b.kind!=='airfield')lawBattery(b)}; // drawn with the ground
detonate=function(x,y,radius,damageBoss=false,source='bomb'){
  lawDetonate(x,y,radius,damageBoss,source);
  const b=boss;if(source!=='bomb'||!b||b.kind!=='airfield'||b.dying)return;
  const fy=lawFieldY(),reach=radius*.9+12;
  for(const p of b.parked)if(!p.gone&&Math.hypot(LF_X+p.dx-x,fy+p.dy-y)<reach)lawParkedBlast(b,p);
  for(const m of b.movers){if(m.gone)continue;const [mx,my]=lawMoverPos(b,m);if(Math.hypot(mx-x,my-y)<reach)lawMoverDown(b,m)}
  b.movers=b.movers.filter(m=>!m.gone);b.parked=b.parked.filter(p=>!p.gone);
  for(const p of b.pits)if(p.hp>0&&Math.hypot(LF_X+p.dx-x,fy+p.dy-y)<reach)lawPitDown(b,p);
  // A bomb through the roof: distance is measured to the building, not to its middle.
  for(const h of b.hangars){if(h.hp<=0)continue;const d=Math.hypot(Math.max(0,Math.abs(LF_X+h.dx-x)-LF_HW*.6),Math.max(0,Math.abs(fy+h.dy-y)-LF_HH*.6));if(d<reach)lawHurtHangar(b,h,Math.max(10,Math.round(40*(1-d/reach))))}
  if(!b.dying&&Math.hypot(LF_X+LF_FUEL[0]-x,fy+LF_FUEL[1]-y)<reach)lawFuelBlast(b);
};
const lawUpdate=update;
update=function(dt){
  if(stage===STAGE_LAWICA&&state==='play'&&boss&&boss.kind==='airfield'&&!boss.dying)lawHits(boss);
  lawUpdate(dt);
  if(stage!==STAGE_LAWICA||state!=='play'||!player)return;
  // Nothing is dug in on the aerodrome itself.
  const fy=lawFieldY();
  for(const g of ground){if(g.placedL)continue;g.placedL=true;if(Math.abs(g.x-LF_X)<LF_SPAN/2+12&&Math.abs(g.y-fy)<160)g.y=fy+185+rand(0,30)}
};
const lawBackground=background;
background=function(){lawBackground();if(state!=='play'||stage!==STAGE_LAWICA)return;
  ctx.save();ctx.beginPath();ctx.rect(0,fieldTop(),W,800-fieldTop());ctx.clip();drawAirfield();ctx.restore()};
statusEl.textContent='Kampanie: 1915 Gorlice · Przemyśl · San — 1919 Ławica — 1920 Brody · Lwów · Wkra · Komarów · Niemen';
