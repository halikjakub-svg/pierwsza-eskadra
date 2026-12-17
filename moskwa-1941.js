'use strict';
// "Na Wschodzie", mission I: MOSKWA, November 1941 (Jak-1). Loaded after east-1945.js.
// The month with the most air-raid alarms over Moscow. A night fight with one rule: you shoot only
// what you can see. He 111s come down the screen in the dark, showing nothing but the glow of their
// exhausts. Searchlights sweep the sky, and one that finds a bomber holds on to it. B hangs a
// parachute flare that lights a wide patch of sky. The light shows the Jak to their gunners as well.
// Barrage balloons hang over the roofs: do not fly into them. Flying into a bomber that is already
// damaged is a "taran": it goes down, and the Jak pays for it.
// Real: the raids, the searchlights, the Jak-1 in the 6th Fighter Air Corps of the city's defence.
// Arcade: the numbers, the pilot (an invented Pole), and the flares dropped by a fighter.
const MOS_LAMPS=4,MOS_REACH=330,MOS_SPOT=64,MOS_FLARE=150,MOS_FLARES=3,MOS_FLARE_BACK=11;
let lamps41=[],flares41=[],balloons41=[],fires41=[],kills41=0,passed41=0,rams41=0,raid41Clock=2,flareClock=MOS_FLARE_BACK,balloonClock=6,flakPuff=1;
const onMos=()=>stage===STAGE_MOS;
battles[STAGE_MOS-1]={id:'moskwa-1941',date:'1941-11-12',player:'jak-1',boss:'raid41',finale:'Moskwa',bossEntrySeconds:45,balance:{bossHealth:100,bombDamage:0,weakpointDamage:0,targetBossSeconds:[35,60]}};
STAGE_INFO[STAGE_MOS]={roman:'I',title:'MOSKWA',date:'LISTOPAD 1941',sub:'JAK-1 · NOCNA OBRONA MIASTA'};
[STAGE_STAL,STAGE_KURSK,STAGE_LENINO,STAGE_STUD].forEach((s,i)=>{STAGE_INFO[s].roman=['II','III','IV','V'][i]});
ZONES_1920[STAGE_MOS]=[[0,'PRZEDMIEŚCIA','ZACIEMNIENIE'],[16,'ULICE MOSKWY','REFLEKTORY I BALONY'],[34,'KREML','MIASTO BEZ ŚWIATEŁ · SCENERIA WYMYŚLONA']];
scenes1920[STAGE_MOS]=paintedScene('assets/moskwa-1941-v1.jpg',-150,null);
// the new first mission of the campaign
if(eastC)Object.assign(eastC,{first:STAGE_MOS,title:'NA WSCHODZIE 1941–1944',sub:'MOSKWA · STALINGRAD · KURSK · LENINO · STUDZIANKI',years:'1941–1944'});
const mosPlayer=spriteSources.player,mosFoe=spriteSources.foe;
spriteSources.player=()=>onMos()&&jakArt.sprite?spriteSources.jak():mosPlayer();
spriteSources.foe=()=>onMos()?spriteSources.he111():mosFoe();
const mosNext=nextStageId;
nextStageId=function(n){return n===STAGE_MOS?STAGE_STAL:mosNext(n)};
const mosAdvance=advanceStage;
advanceStage=function(){if(!onMos())return mosAdvance();beginVictoryFlight(()=>{state='play';startStage(STAGE_STAL)});return true};

// ---------- the lights
function addLamp(x,y){const l={x,y,sx:x,sy:y-210,a:rand(0,6.28),speed:rand(.45,.75),hold:null,held:0,rest:0};lamps41.push(l);return l}
const bomber41=e=>e.role==='raid41'&&e.hp>0;
function tickLamps(dt){
  const dy=scrollE(dt);
  for(const l of lamps41){
    l.y+=dy;l.a+=l.speed*dt;l.rest=Math.max(0,l.rest-dt);
    if(l.hold&&(l.hold.hp<=0||l.held>5.5||Math.hypot(l.hold.x-l.x,l.hold.y-l.y)>MOS_REACH||l.hold.y>l.y-30)){l.hold=null;l.rest=1.6}
    if(!l.hold&&!l.rest){const f=foes.find(e=>bomber41(e)&&e.y>60&&e.y<l.y-60&&Math.hypot(e.x-l.sx,e.y-l.sy)<MOS_SPOT+6&&!lamps41.some(o=>o!==l&&o.hold===e));if(f){l.hold=f;l.held=0;sound(880,.07,'sine',.02)}}
    const tx=l.hold?l.hold.x:clamp(l.x+Math.sin(l.a)*185,20,580),ty=l.hold?l.hold.y:l.y-215-Math.cos(l.a*1.7)*75,k=Math.min(1,(l.hold?6:2.2)*dt);
    l.sx+=(tx-l.sx)*k;l.sy+=(ty-l.sy)*k;if(l.hold)l.held+=dt;
  }
  lamps41=lamps41.filter(l=>l.y<960);
  // The streets roll by until the finale; a lamp that falls behind is replaced by one ahead.
  while(lamps41.length<MOS_LAMPS)addLamp(rand(60,540),Math.min(260,...lamps41.map(l=>l.y))-rand(150,220));
}
// How brightly a spot in the sky is lit, 0 to 1: by a lamp, along its beam, by a flare.
function light41(x,y){
  let v=0;
  for(const l of lamps41){
    v=Math.max(v,1.6*(1-Math.hypot(x-l.sx,y-l.sy)/MOS_SPOT));
    const bx=l.sx-l.x,by=l.sy-l.y,len=Math.hypot(bx,by)||1,u=((x-l.x)*bx+(y-l.y)*by)/(len*len);
    if(u>.25&&u<1){const off=Math.abs((x-l.x)*by-(y-l.y)*bx)/len;if(off<MOS_SPOT*u*.8)v=Math.max(v,.75)}
  }
  for(const f of flares41)v=Math.max(v,1.5*(1-Math.hypot(x-f.x,y-f.y)/MOS_FLARE)*Math.min(1,f.life));
  return clamp(v,0,1);
}
const seen41=e=>Math.max(light41(e.x,e.y),e.flash>0?.8:0,clamp(1.25-Math.hypot(e.x-player.x,e.y-player.y)/120,0,.85));

// ---------- the raid
function spawnHe41(x,y,lead){
  const hp=lead?20:5,e={role:'raid41',group:newGroup44(1),x,y,x0:x,hp,max:hp,age:rand(0,3),fire:Infinity,gun:rand(1,2.4),speed:60,vy:lead?38:rand(50,60),move:he41Move,sprite:'he111',lead:!!lead};
  foes.push(e);planesSent++;return e;
}
function he41Move(e,dt){
  e.y+=e.vy*dt;e.x=clamp(e.x0+Math.sin(e.age*.55)*(e.lead?120:22),40,560);
  // the leader circles over the centre; left alone too long, it flies on and bombs the city
  if(e.lead){e.over=(e.over||0)+dt;if(e.over>42)e.vy=55;else if(e.y>215){e.y=215;e.vy=0}}
  // gunners fire at what they see: close by, or a Jak caught in the light
  e.gun-=dt;const d=Math.hypot(player.x-e.x,player.y-e.y);
  if(e.gun<=0&&e.y>30&&player.y>e.y+70&&d<(light41(player.x,player.y)>.3?340:e.lead?320:165)){
    e.gun=e.lead?rand(1.5,2.1):rand(2.2,3.2);const a=Math.atan2(player.y-e.y,player.x-e.x);
    for(const o of e.lead?[-.2,0,.2]:[0])shots.push({x:e.x,y:e.y+12,vx:Math.cos(a+o)*150,vy:Math.sin(a+o)*150})}
  if(e.y>806){passed41++;fires41.push({x:e.x,y:770,age:0});if(fires41.length>8)fires41.shift();label(clamp(e.x,120,480),742,'BOMBY SPADŁY NA MIASTO','#ff9a7a');sound(70,.35,'sawtooth',.04);e.y=900}
}
function wave41(n){const x0=rand(120,480);for(let i=0;i<n;i++)spawnHe41(clamp(x0+(i-(n-1)/2)*105,50,550),-50-Math.abs(i-(n-1)/2)*55)}
function ramCheck(){
  if(evade>0||invul>0)return;
  for(const e of foes)if(bomber41(e)&&e.hp<=e.max/2&&Math.hypot(e.x-player.x,e.y-player.y)<34){
    e.hp=0;rams41++;burst(e.x,e.y,26);downFoe(e);score+=1500;label(e.x,e.y-26,'TARAN! +1500','#ffe09a');hurt();return}
}
function tickMos(dt){
  tickLamps(dt);const dy=Math.max(scrollE(dt),12*dt);
  for(const f of flares41){f.life-=dt;f.y+=9*dt;f.x+=Math.sin(f.life*1.3)*5*dt}flares41=flares41.filter(f=>f.life>0);
  for(const f of fires41){f.age+=dt;f.y+=scrollE(dt)*.6}fires41=fires41.filter(f=>f.y<880);
  if(ammo<MOS_FLARES){flareClock-=dt;if(flareClock<=0){flareClock=MOS_FLARE_BACK;ammo++;label(player.x,player.y+46,'FLARA +1','#ffe09a')}}else flareClock=MOS_FLARE_BACK;
  for(const b of balloons41){b.y+=dy;b.x+=Math.sin(t*.7+b.a)*6*dt;
    if(!b.gone&&evade<=0&&Math.hypot(b.x-player.x,b.y-player.y)<27){b.gone=true;burst(b.x,b.y,16);if(invul<=0&&shield<=0)label(b.x,b.y-24,'BALON ZAPOROWY!','#ff9a7a');hurt()}}
  balloons41=balloons41.filter(b=>!b.gone&&b.y<850);
  flakPuff-=dt;if(flakPuff<=0){flakPuff=rand(.5,1.3);fx.push({type:'flash',x:rand(20,580),y:rand(90,420),r:5,gr:9,age:0,life:.16,a:.45})}
  if(!finale&&!boss){balloonClock-=dt;if(balloonClock<=0){balloonClock=rand(5,7.5);let x=rand(50,550);if(Math.abs(x-player.x)<70)x=x<300?x+160:x-160;balloons41.push({x,y:-40,a:rand(0,6)})}}
  if(!boss&&!finale&&t<currentBattle.bossEntrySeconds-3){raid41Clock-=dt;if(raid41Clock<=0){raid41Clock=t<14?5:rand(4.6,5.6);wave41(t<8?1:t<24?2:3);if(t<8)label(300,110,'WARKOT SILNIKÓW · HE 111 W CIEMNOŚCI','#ffba70')}}
}
function spawnRaid41(){
  boss={x:-500,y:0,hp:100,max:100,fire:1,aircraft:false,kind:'raid41',name:'NALOT NA CENTRUM',gauge:'BOMBOWCE 10',reward:8000,age:0,sent:0,total:10,clock:.4};
  // the ground stands still now: two fresh searchlights make sure the middle of the sky is covered
  lamps41=lamps41.filter(l=>l.y>120&&l.y<780).slice(0,3);addLamp(170,500);addLamp(440,520);
  if(ammo<MOS_FLARES)ammo=MOS_FLARES;label(300,330,'WIELKA FALA NAD KREMLEM · NA KOŃCU PROWADZĄCY');sound(120,.6,'sawtooth');
}
function tickRaid41(b,dt){
  b.age+=dt;b.clock-=dt;const up=foes.filter(bomber41).length;
  if(b.sent<9&&b.clock<=0&&(b.clock<-9||up<3)){wave41(3);b.sent+=3;b.clock=3.2}
  else if(b.sent===9&&!up){b.sent=10;spawnHe41(300,-60,true);label(300,250,'HE 111 PROWADZĄCY · DOBIJ GO','#ffba70')}
  const left=b.total-b.sent+foes.filter(bomber41).length;b.hp=Math.max(.5,100*left/b.total);b.gauge='BOMBOWCE '+left;
  if(b.sent>=b.total&&!left){
    boss=null;hazards=[];shots=[];const saved=Math.max(0,5000-passed41*500);
    finale={phase:'tally',age:0,rows:tallyRows().concat([['HE 111 ZESTRZELONE ×'+kills41,0]],rams41?[['TARANY ×'+rams41,0]]:[],[['PRZEDARŁY SIĘ ×'+passed41,0],['MIASTO OCALONE',saved]])};
    score+=b.reward+saved;label(300,200,'ODWOŁANIE ALARMU +'+b.reward);
  }
}

// ---------- hooks
function resetMos(){lamps41=[];flares41=[];balloons41=[];fires41=[];kills41=passed41=rams41=0;raid41Clock=1.6;flareClock=MOS_FLARE_BACK;balloonClock=6;flakPuff=1}
const mosStage=startStage;
startStage=function(n){
  mosStage(n);if(n!==STAGE_MOS)return;resetMos();vehicles=[];wrecks44=[];ammo=MOS_FLARES;nextWave=Infinity;balloonsSent=9;
  [[110,700],[480,560],[250,380],[400,190]].forEach(([x,y])=>addLamp(x,y));
  label(300,520,'JAK-1 · POLSKI PILOT');statusEl.textContent='Moskwa 1941 · bombowce widać w świetle reflektorów — B zawiesza flarę, uważaj na balony zaporowe';
};
const mosStart=start;
start=function(){resetMos();mosStart()};
const mosUpdate=update;
update=function(dt){
  const busy=!onMos()||state!=='play'||paused||(typeof briefing!=='undefined'&&briefing)||(typeof intro!=='undefined'&&intro);
  if(busy){mosUpdate(dt);return}
  const drops=dropped.length;nextWave=Infinity;balloonsSent=9;hazardClock=Infinity;if(!finale)ramCheck();
  mosUpdate(dt);if(!onMos()||state!=='play')return;
  if(typeof clouds!=='undefined')clouds.length=0; // white summer clouds do not belong in this night
  ground.length=0;if(typeof troops!=='undefined'){troops.length=0;trenches.length=0}
  if(dropped.length>drops)for(const d of dropped.splice(drops)){flares41.push({x:d.x,y:clamp(d.y-165,120,640),life:6});sound(620,.25,'sine',.03)}
  if(!finale)tickMos(dt);
};
const mosDown=downFoe;
downFoe=function(e){mosDown(e);if(e.role==='raid41'){kills41++;const p=e.lead?2000:500;score+=p;label(e.x,e.y,(e.lead?'PROWADZĄCY':'HE 111')+' ZESTRZELONY +'+p,'#ffba70');if(!e.lead&&Math.random()<.16)item(e.x,e.y)}};
const mosBoss=spawnBoss,mosTickBoss=tickBoss,mosBattery=drawBattery,mosDrawFoe=drawFoe;
spawnBoss=function(){if(onMos())spawnRaid41();else mosBoss()};
tickBoss=function(b,dt){if(b.kind==='raid41')tickRaid41(b,dt);else mosTickBoss(b,dt)};
drawBattery=function(b){if(b.kind!=='raid41')mosBattery(b)};
drawFoe=function(e){
  if(e.role!=='raid41'){mosDrawFoe(e);return}
  const b=bakedFor('he111'),v=seen41(e),s=e.lead?1.18:1;if(!b)return;
  drawBaked(b,e.x,e.y,Math.PI,{alpha:.1+.9*v,dark:.75*(1-v),flash:e.flash>0?.75:0,shadow:false,scale:s});
  // exhaust glow: the only thing the dark gives away
  const g=.5+.3*Math.sin(t*23+e.x);for(const side of [-1,1]){ctx.fillStyle=`rgba(255,150,70,${g*(1-.6*v)})`;ctx.beginPath();ctx.arc(e.x+side*b.w*.17*s,e.y-b.h*.1*s,2,0,7);ctx.fill()}
};
// ---------- the night: lamps, beams, flares and fires over the streets, balloons above them
function glow41(x,y,r,color,a){if(!ctx.createRadialGradient)return;const g=ctx.createRadialGradient(x,y,0,x,y,r);if(!g)return;g.addColorStop(0,`rgba(${color},${a})`);g.addColorStop(.55,`rgba(${color},${a*.5})`);g.addColorStop(1,`rgba(${color},0)`);ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill()}
function drawLamps41(){
  ctx.save();ctx.globalCompositeOperation='lighter';
  for(const l of lamps41){
    const dx=l.sx-l.x,dy=l.sy-l.y,len=Math.hypot(dx,dy)||1,nx=-dy/len,ny=dx/len,w=MOS_SPOT*.8,warm=l.hold?'225,236,255':'170,195,235',k=l.hold?.34:.22;
    const g=ctx.createLinearGradient?ctx.createLinearGradient(l.x,l.y,l.sx,l.sy):null;if(g){g.addColorStop(0,`rgba(${warm},${k*1.5})`);g.addColorStop(1,`rgba(${warm},${k*.45})`);ctx.fillStyle=g}else ctx.fillStyle=`rgba(${warm},${k})`;
    ctx.beginPath();ctx.moveTo(l.x-nx*4,l.y-ny*4);ctx.lineTo(l.sx-nx*w,l.sy-ny*w);ctx.lineTo(l.sx+nx*w,l.sy+ny*w);ctx.lineTo(l.x+nx*4,l.y+ny*4);ctx.fill();
    glow41(l.sx,l.sy,MOS_SPOT*1.15,warm,k*1.7);glow41(l.x,l.y,16,'235,242,255',.9)}
  ctx.restore();
}
const mosBackground=background;
background=function(){
  mosBackground();if(!onMos()||state!=='play')return;
  ctx.save();ctx.globalCompositeOperation='lighter';
  for(const f of fires41)glow41(f.x,f.y,52+6*Math.sin(t*9+f.x),'255,120,40',.5);
  drawLamps41();
  glow41(player.x,player.y,62,'150,180,225',.3); // a little moonlight, so the Jak is never lost
  for(const f of flares41)glow41(f.x,f.y,MOS_FLARE,'255,226,170',.42*Math.min(1,f.life));
  ctx.restore();
  for(const f of flares41){ctx.strokeStyle='rgba(240,230,205,.6)';ctx.lineWidth=1;ctx.beginPath();ctx.arc(f.x,f.y-16,8,Math.PI,0);ctx.moveTo(f.x-8,f.y-16);ctx.lineTo(f.x,f.y);ctx.lineTo(f.x+8,f.y-16);ctx.stroke();ctx.fillStyle='#fff6d8';ctx.beginPath();ctx.arc(f.x,f.y,3.4+Math.sin(t*31),0,7);ctx.fill()}
  for(const b of balloons41){const v=light41(b.x,b.y),c=Math.round(105+110*v);ctx.save();ctx.translate(b.x,b.y);
    ctx.strokeStyle='rgba(190,200,215,.35)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(0,16);ctx.lineTo(10,62);ctx.stroke();
    ctx.fillStyle=`rgb(${c-12},${c-4},${c+8})`;ctx.strokeStyle='rgba(15,20,32,.8)';ctx.lineWidth=1.3;
    for(const s of [-1,1]){ctx.beginPath();ctx.ellipse(s*9,17,7,4.5,s*.7,0,7);ctx.fill();ctx.stroke()}
    ctx.beginPath();ctx.ellipse(0,0,12,21,0,0,7);ctx.fill();ctx.stroke();ctx.fillStyle='rgba(255,255,255,.22)';ctx.beginPath();ctx.ellipse(-4,-5,3.4,11,0,0,7);ctx.fill();ctx.restore()}
};
const mosDraw=draw;
draw=function(){
  mosDraw();if(!onMos()||state!=='play'||(typeof briefing!=='undefined'&&briefing)||(typeof intro!=='undefined'&&intro))return;
  ctx.save();ctx.textAlign='right';ctx.font='10px monospace';ctx.fillStyle=passed41>3?'#f0a27d':'#a7e0b0';
  ctx.fillText('PRZEDARŁY SIĘ: '+passed41+' · FLARY: '+ammo,584,boss?152:138);
  if(!finale&&light41(player.x,player.y)>.3){ctx.textAlign='center';ctx.fillStyle='rgba(255,240,200,.85)';ctx.fillText('WIDZĄ CIĘ',player.x,player.y+46)}
  ctx.restore();
};
