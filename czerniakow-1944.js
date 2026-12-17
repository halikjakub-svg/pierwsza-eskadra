'use strict';
// "Na Wschodzie", mission VI: CZERNIAKÓW, September 1944 (Po-2). Loaded after moskwa-1941.js.
// Night supply drops to the bridgehead in burning Warsaw. The whole mission is one trade: noise
// against height. With the engine on the Po-2 climbs and the searchlights hear it; X cuts the
// engine, the lamps lose it, and it glides down in silence. There are no parachutes: a sack let go
// above 100 m bursts on the cobbles, so each drop needs a glide. At 20 m the engine starts by itself.
// Real: the Polish 2nd Night Bomber Regiment "Kraków" dropped food, arms and ammunition without
// parachutes, from 100 down to 20 m, from 13 to 22 September; the bridgehead fell on the 23rd.
// Arcade: the fire crosses, the numbers, the gliding approach on these very sorties (a known habit
// of Po-2 night crews, not confirmed for these flights), the observer shooting out searchlights.
const STAGE_CZER=22.90625,CZ_TOP=150,CZ_SAFE=100,CZ_LOW=50,CZ_FLOOR=20,CZ_SINK=25,CZ_CLIMB=27,CZ_R=40,CZ_HEAR=340,CZ_GAP=118,CZ_LOST=560,CZ_FINAL=8,CZ_BURN=12,CZ_REACH=215,CZ_FALL=.75;
let altC=CZ_TOP,glideC=false,signsC=[],sacksC=[],boatsC=[],tracersC=[],litC=0,heardC={x:300,y:600},aheadC=0,signX=300,savedC=0,brokenC=0,lostC=0,streakC=0,lampsOutC=0,gunC=0;
const onCzer=()=>stage===STAGE_CZER;
Object.assign(aircraftCatalog,{'po-2':{name:'Polikarpow Po-2',wingspanMeters:11.4,lengthMeters:8.17,art:'assets/po2-topdown-v1.png',service:'2 Pułk Nocnych Bombowców „Kraków”',verification:'Generated plan view of the type; markings left out'}});
const po2Art=artSprite(aircraftCatalog['po-2'].art);
spriteSources.po2=()=>po2Art.sprite?[po2Art.sprite,74]:spriteSources.foe();
const czPlayer=spriteSources.player;
spriteSources.player=()=>onCzer()&&po2Art.sprite?spriteSources.po2():czPlayer();
battles[STAGE_CZER-1]={id:'czerniakow-1944',date:'1944-09-21',player:'po-2',boss:'czerniakow',finale:'Czerniaków',bossEntrySeconds:45,balance:{bossHealth:100,bombDamage:0,weakpointDamage:0,targetBossSeconds:[35,60]}};
STAGE_INFO[STAGE_CZER]={roman:'VI',title:'CZERNIAKÓW',date:'WRZESIEŃ 1944',sub:'PO-2 · NOCNE ZRZUTY DLA WARSZAWY'};
ZONES_1920[STAGE_CZER]=[[0,'NAD WISŁĄ','PRZEPRAWA Z PRAGI'],[14,'CZERNIAKÓW','ZNAKI POWSTAŃCÓW'],[34,'PRZYCZÓŁEK','OSTATNIE ZRZUTY · SCENERIA WYMYŚLONA']];
scenes1920[STAGE_CZER]=paintedScene('assets/czerniakow-1944-v1.jpg',-150,null);

// ---------- the campaign: one mission longer. Whoever had finished it stays finished (and keeps the
// bonus missions); the new one is marked as still to be flown.
const CZER_KEY='gunbus1915.czer';
if(eastC){eastC.last=STAGE_CZER;eastC.sub='MOSKWA · STALINGRAD · KURSK · LENINO · STUDZIANKI · CZERNIAKÓW';
  try{if(localStorage.getItem(CZER_KEY)===null){const done='gunbus1915.done.'+eastC.id,old=+localStorage.getItem(done)===STAGE_STUD;if(old)localStorage.setItem(done,String(STAGE_CZER));localStorage.setItem(CZER_KEY,old?'new':'1')}}catch{}}
const freshMission=s=>{try{return s===STAGE_CZER&&localStorage.getItem(CZER_KEY)==='new'}catch{return false}};
const czNext=nextStageId;
nextStageId=function(n){return n===STAGE_STUD?STAGE_CZER:czNext(n)};
const czAdvance=advanceStage;
advanceStage=function(){if(stage!==STAGE_STUD)return czAdvance();beginVictoryFlight(()=>{state='play';startStage(STAGE_CZER)});return true};

// ---------- engine off, engine on
function toggleGlide(){
  if(state!=='play'||paused||finale||!player)return;
  if(glideC){glideC=false;label(player.x,player.y+62,'SILNIK PRACUJE','#ffe09a');sound(95,.25,'sawtooth',.04);return}
  if(altC<CZ_LOW){label(player.x,player.y+62,'ZA NISKO — NABIERZ WYSOKOŚCI','#ff9a7a');sound(150,.1,'square',.03);return}
  glideC=true;label(player.x,player.y+62,'CISZA','#a7d0ff');sound(160,.2,'sine',.03);
}
const czLoop=startLoop;
startLoop=function(){if(onCzer())toggleGlide();else czLoop()};
// words for the panel and the thumb buttons
const bombWord=()=>onCzer()?'WORKI':stage===STAGE_MOS?'FLARY':'BOMBY';
const loopWord=()=>onCzer()?'SILNIK':'UNIK';
const loopState=()=>onCzer()?(glideC?'CISZA':'PRACUJE'):null;
const gunTargetC=()=>{let best=null,bd=CZ_REACH;for(const l of lamps41){const d=Math.hypot(l.x-player.x,l.y-player.y);if(l.hp>0&&l.y>96&&l.y<790&&d<bd){bd=d;best=l}}return best};
const gunsCold=()=>onCzer()&&(!player||!gunTargetC());

// ---------- the searchlights: they listen, then look
function addLampC(x,y){const l={x,y,sx:x,sy:y-150,a:rand(0,6.28),speed:rand(.8,1.25),hold:null,held:0,rest:0,hp:6,gun:rand(1.2,2),flash:0};lamps41.push(l);return l}
function tickLampsC(dt){
  const dy=scrollE(dt),near=l=>Math.hypot(player.x-l.x,player.y-l.y)<CZ_HEAR;
  if(!glideC)heardC={x:player.x,y:player.y};
  for(const l of lamps41){
    l.y+=dy;l.a+=l.speed*dt;l.flash=Math.max(0,l.flash-dt);
    const loud=!glideC&&near(l);l.alert=loud?1.2:Math.max(0,(l.alert||0)-dt);l.hold=loud?player:null;
    // hearing the engine it closes in on it; in silence it lingers where it last heard something, then roams
    const tx=l.alert>0?heardC.x:clamp(l.x+Math.sin(l.a)*190,20,580),ty=l.alert>0?heardC.y:l.y-Math.cos(l.a*1.4)*150-40,k=Math.min(1,(loud?2:1.15)*dt);
    l.sx+=(tx-l.sx)*k;l.sy+=(ty-l.sy)*k;
  }
  const lit=light41(player.x,player.y)>.45;litC=lit?litC+dt:Math.max(0,litC-dt*2);
  for(const l of lamps41){l.gun-=dt;if(litC>.3&&l.gun<=0&&l.y<800&&Math.hypot(player.x-l.x,player.y-l.y)<430){
    l.gun=rand(1.2,1.8);const a=Math.atan2(player.y-l.y,player.x-l.x);for(const o of boss?[-.1,.1]:[0])shots.push({x:l.x,y:l.y,vx:Math.cos(a+o)*165,vy:Math.sin(a+o)*165});sound(210,.06,'square',.02)}}
  lamps41=lamps41.filter(l=>l.y<900&&l.hp>0);
  if(!boss&&!finale&&t<41)while(lamps41.length<(t<14?3:4)){const top=Math.min(300,...lamps41.map(l=>l.y));addLampC(Math.random()<.5?rand(45,190):rand(410,555),Math.min(-20,top-rand(110,190)))}
}
// the observer in the rear seat shoots at the nearest lamp within reach
function tickGunC(dt){
  gunC-=dt;for(const q of tracersC)q.life-=dt;tracersC=tracersC.filter(q=>q.life>0);
  if(gunC>0||!(keys[' ']||pointer))return;const l=gunTargetC();if(!l)return;gunC=.13;
  tracersC.push({x:player.x,y:player.y+8,tx:l.x+rand(-9,9),ty:l.y+rand(-9,9),life:.09});
  if(Math.random()<.5){l.hp--;l.flash=.12;if(l.hp<=0){lampsOutC++;score+=400;burst(l.x,l.y,18);label(l.x,l.y-18,'REFLEKTOR ZGASZONY +400','#ffba70');if(Math.random()<.35)item(l.x,l.y)}}
}

// ---------- the fire crosses and the sacks
const leadC=()=>34+altC*.62;
const sightC=()=>({x:player.x,y:Math.max(110,player.y-leadC())});
const signLive=z=>!z.hit&&!z.missed;
const signUnder=(x,y)=>signsC.filter(z=>signLive(z)&&Math.hypot(z.x-x,z.y-y)<CZ_R).sort((p,q)=>Math.hypot(p.x-x,p.y-y)-Math.hypot(q.x-x,q.y-y))[0];
function addSign(y,final){const side=signX<230?1:signX>370?-1:Math.random()<.5?1:-1;signX=clamp(signX+side*rand(95,180),95,505);const z={x:signX,y,final:!!final,burn:CZ_BURN,cheer:0};signsC.push(z);return z}
function letGoC(x,y){sacksC.push({x,y,fx:player.x,fy:player.y+10,alt:altC,age:0,spin:rand(-5,5)});sound(230,.1,'triangle',.03)}
function landSack(s){
  s.done=true;const z=signUnder(s.x,s.y),high=s.alt>CZ_SAFE;
  if(high){brokenC++;streakC=0;s.broken=true;label(clamp(s.x,120,480),s.y-20,'ZA WYSOKO — WOREK ROZBITY','#ff9a7a');sound(120,.15,'sawtooth',.03);return}
  if(!z){lostC++;streakC=0;label(clamp(s.x,120,480),s.y-20,'POZA ZNAKIEM','#ff9a7a');return}
  z.hit=true;savedC++;streakC++;const low=s.alt<=CZ_LOW,p=(500+(low?300:0)+Math.min(5,streakC-1)*100)*(double>0?2:1);score+=p;
  label(clamp(s.x,140,460),s.y-26,(low?'TUŻ NAD DACHAMI +':'ZRZUT DLA CZERNIAKOWA +')+p,low?'#ffe09a':'#a7e0b0');if(streakC>1)label(clamp(s.x,140,460),s.y-5,'SERIA ×'+streakC,'#ffe09a');sound(low?880:660,.16,'triangle',.05);
}
function tickSignsC(dt){
  const dy=scrollE(dt);aheadC+=dy;
  if(!boss&&!finale)while(aheadC>-70&&aheadC+(45-t)*stageScrollSpeed()>240){addSign(aheadC);aheadC-=CZ_GAP}
  for(const z of signsC){z.y+=dy;if(z.hit)z.cheer+=dt;if(!signLive(z))continue;
    if(z.final){z.burn-=dt;if(z.burn<=0&&!sacksC.some(s=>!s.done)){z.missed=true;lostC++;streakC=0;label(clamp(z.x,120,480),z.y-10,'OGNISKA ZGASŁY','#ff9a7a')}}
    else if(z.y>CZ_LOST){z.missed=true;streakC=0;label(clamp(z.x,120,480),CZ_LOST-12,'ZNAK MINIĘTY','#ff9a7a')}}
  signsC=signsC.filter(z=>z.y<880&&!z.missed);
  for(const s of sacksC){s.age+=dt;s.y+=dy;if(s.age>=CZ_FALL&&!s.done)landSack(s)}sacksC=sacksC.filter(s=>s.age<CZ_FALL+2.2&&s.y<860);
  for(const b of boatsC){b.y+=dy-7*dt;b.x+=Math.sin(t*.8+b.a)*2*dt}boatsC=boatsC.filter(b=>b.y<860&&b.y>riverC());
}
const riverC=()=>270+Math.min(t,45)*18; // where the far bank lies on the screen

// ---------- the finale: the bridgehead shrinks, eight last crosses, two at a time
function spawnCzer(){
  boss={x:-500,y:0,hp:100,max:100,fire:1,aircraft:false,kind:'czerniakow',name:'OSTATNIE ZRZUTY NA PRZYCZÓŁEK',gauge:'ZNAKI '+CZ_FINAL,reward:4000,age:0,sent:0,clock:.6};
  for(const z of signsC)if(signLive(z))z.missed=true;signsC=signsC.filter(z=>z.hit);
  lamps41=lamps41.filter(l=>l.y>130&&l.y<700).slice(0,2);while(lamps41.length<4)lampBackC();
  if(ammo<CZ_FINAL+4)ammo=CZ_FINAL+4;label(300,330,'PRZYCZÓŁEK SIĘ KURCZY · ZNAKI PALĄ SIĘ KRÓTKO');sound(120,.6,'sawtooth');
}
// a lamp shot out is replaced from the far blocks after a while
function lampBackC(){const spots=[[60,240],[540,330],[300,140],[70,560],[535,610]].sort((p,q)=>Math.min(...lamps41.map(l=>Math.hypot(l.x-q[0],l.y-q[1])),999)-Math.min(...lamps41.map(l=>Math.hypot(l.x-p[0],l.y-p[1])),999));addLampC(...spots[0])}
function tickCzer(b,dt){
  b.age+=dt;b.clock-=dt;if(lamps41.length<4){b.lamp=(b.lamp??7)-dt;if(b.lamp<=0){b.lamp=7;lampBackC()}}const live=signsC.filter(z=>z.final&&signLive(z)).length;
  if(b.sent<CZ_FINAL&&live<2&&b.clock<=0){addSign(rand(210,440),true);b.sent++;b.clock=b.sent%2?1.2:6}
  const left=CZ_FINAL-b.sent+live;b.gauge='ZNAKI '+left;b.hp=Math.max(.5,100*left/CZ_FINAL);
  if(b.sent>=CZ_FINAL&&!live&&!sacksC.some(s=>!s.done)){
    boss=null;hazards=[];shots=[];glideC=false;try{localStorage.setItem(CZER_KEY,'1')}catch{}
    const bonus=savedC*500;finale={phase:'tally',age:0,rows:tallyRows().concat([['WORKI DLA CZERNIAKOWA ×'+savedC,bonus],['ROZBITE ×'+brokenC,0],['POZA ZNAKIEM ×'+lostC,0],['REFLEKTORY ×'+lampsOutC,0]])};
    score+=b.reward+bonus;label(300,200,'POWRÓT ZA WISŁĘ +'+b.reward);
  }
}

// ---------- hooks
function resetCzer(){altC=CZ_TOP;glideC=false;signsC=[];sacksC=[];boatsC=[];tracersC=[];litC=gunC=0;signX=300;aheadC=120;savedC=brokenC=lostC=streakC=lampsOutC=0}
const czStage=startStage;
startStage=function(n){
  const r=czStage(n);if(n!==STAGE_CZER)return r;resetCzer();resetMos();vehicles=[];wrecks44=[];ammo=18;nextWave=Infinity;balloonsSent=9;loops=1;
  if(typeof rocketsOff!=='undefined'){if(rocketsWere===null)rocketsWere=rocketsOff;rocketsOff=true}
  addLampC(85,150);addLampC(520,30);addLampC(150,-110);
  for(const [x,y] of [[110,440],[205,350],[320,470],[440,380],[515,500]])boatsC.push({x,y,a:x});
  label(300,520,'PO-2 · „KUKURUŹNIK”');statusEl.textContent='Czerniaków 1944 · X wyłącza silnik: lecisz w ciszy i tracisz wysokość — worek zrzucaj (B) poniżej 100 m, wyżej się rozbije';return r;
};
const czStart=start;
start=function(){resetCzer();czStart()};
const czUpdate=update;
update=function(dt){
  const busy=!onCzer()||state!=='play'||paused||(typeof briefing!=='undefined'&&briefing)||(typeof intro!=='undefined'&&intro);
  if(busy){czUpdate(dt);return}
  const drops=dropped.length,was={x:player.x,y:player.y};nextWave=Infinity;balloonsSent=9;hazardClock=Infinity;loops=1;
  fireClock=.05; // no guns in the nose: the observer does the shooting
  czUpdate(dt);if(!onCzer()||state!=='play')return;
  if(typeof clouds!=='undefined')clouds.length=0;
  ground.length=0;if(typeof troops!=='undefined'){troops.length=0;trenches.length=0}
  player.x=was.x+(player.x-was.x)*.86;player.y=was.y+(player.y-was.y)*.86; // the Po-2 was slow
  if(dropped.length>drops){dropped.splice(drops);if(!finale){const s=sightC();letGoC(s.x,s.y)}}
  if(finale){glideC=false;altC=Math.min(CZ_TOP,altC+CZ_CLIMB*dt);return}
  altC=clamp(altC+(glideC?-CZ_SINK:CZ_CLIMB)*dt,CZ_FLOOR,CZ_TOP);
  if(glideC&&altC<=CZ_FLOOR){glideC=false;label(player.x,player.y+62,'DACHY! SILNIK NA PEŁNY GAZ','#ff9a7a');sound(95,.3,'sawtooth',.05)}
  tickLampsC(dt);tickGunC(dt);tickSignsC(dt);
};
const czBoss=spawnBoss,czTick=tickBoss,czBattery=drawBattery;
spawnBoss=function(){if(onCzer())spawnCzer();else czBoss()};
tickBoss=function(b,dt){if(b.kind==='czerniakow')tickCzer(b,dt);else czTick(b,dt)};
drawBattery=function(b){if(b.kind!=='czerniakow')czBattery(b)};
// the engine itself: gone in the glide, only the wind in the wires is left
const czSound=arcadeTick;
arcadeTick=function(dt){czSound(dt);if(!onCzer()||!glideC||state!=='play'||typeof sampleAudio==='undefined')return;
  const {engine,wind}=sampleAudio.tracks;if(engine&&!engine.paused)engine.volume*=.04;if(wind&&!wind.paused)wind.volume=clamp(wind.volume*3.2,0,.4)};

// ---------- drawing
// height shows in the aircraft: lower is a little smaller, with its shadow close under it
const czPlane=plane;
plane=function(x,y,enemy=false){
  const b=!enemy&&onCzer()&&state==='play'?bakedFor('player'):null;if(!b||!po2Art.sprite||!player||x!==player.x||y!==player.y){czPlane(x,y,enemy);return}
  const k=altC/CZ_TOP,s=.9+.14*k;drawBaked(b,x,y,bank*.1,{squash:1-Math.abs(bank)*.15,scale:s,shadow:[4+15*k,6+23*k],prop:glideC?0:10});
  if(glideC){const a=t*2.2,w=Math.cos(a)*10;ctx.strokeStyle='#b98a55';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x-w,y-b.h*s/2+2);ctx.lineTo(x+w,y-b.h*s/2+2);ctx.stroke()} // the idle blade
};
const czBackground=background;
background=function(){
  czBackground();if(!onCzer()||state!=='play')return;
  for(const b of boatsC){ctx.save();ctx.translate(b.x,b.y);ctx.fillStyle='rgba(150,180,215,.16)';ctx.beginPath();ctx.moveTo(0,-16);ctx.lineTo(-13,30);ctx.lineTo(13,30);ctx.fill();
    ctx.fillStyle='#4a4436';ctx.strokeStyle='#15140f';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(0,-17);ctx.quadraticCurveTo(9,-8,7,14);ctx.lineTo(-7,14);ctx.quadraticCurveTo(-9,-8,0,-17);ctx.fill();ctx.stroke();
    for(let k=0;k<6;k++){ctx.fillStyle='#75805c';ctx.beginPath();ctx.arc(k%2?3:-3,-6+Math.floor(k/2)*7,2.3,0,7);ctx.fill()}ctx.restore()}
  for(const z of signsC){
    if(z.hit){const k=Math.min(1,z.cheer/.7);ctx.fillStyle='rgba(167,224,176,.22)';ctx.beginPath();ctx.arc(z.x,z.y,CZ_R*.6,0,7);ctx.fill();if(k<1){ctx.strokeStyle=`rgba(190,255,200,${1-k})`;ctx.lineWidth=3;ctx.beginPath();ctx.arc(z.x,z.y,CZ_R*(.5+k),0,7);ctx.stroke()}continue}
    for(const [dx,dy] of [[0,0],[-20,0],[20,0],[0,-20],[0,20]]){const f=.7+.3*Math.sin(t*14+dx+dy*2);glow41(z.x+dx,z.y+dy,15,'255,160,60',.3*f);ctx.fillStyle=`rgba(255,${150+40*f|0},60,${.9*f})`;ctx.beginPath();ctx.arc(z.x+dx,z.y+dy,3.4+1.8*f,0,7);ctx.fill()}
    ctx.strokeStyle='rgba(255,224,154,.4)';ctx.lineWidth=1.5;ctx.setLineDash&&ctx.setLineDash([5,6]);ctx.beginPath();ctx.arc(z.x,z.y,CZ_R,0,7);ctx.stroke();ctx.setLineDash&&ctx.setLineDash([]);
    if(z.final){const k=clamp(z.burn/CZ_BURN,0,1);ctx.strokeStyle=k<.35?'#ff7a50':'#ffe09a';ctx.lineWidth=4;ctx.beginPath();ctx.arc(z.x,z.y,CZ_R+7,-Math.PI/2,-Math.PI/2+Math.PI*2*k);ctx.stroke()}}
  for(const s of sacksC){const a=clamp(s.age/CZ_FALL,0,1);
    if(a<1){const x=s.fx+(s.x-s.fx)*a,y=s.fy+(s.y-s.fy)*a;ctx.save();ctx.translate(x,y);ctx.rotate(s.spin*a);ctx.scale(1.35-.5*a,1.35-.5*a);ctx.fillStyle='#b9a67e';ctx.strokeStyle='#3b3222';ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(0,1,6,7.5,0,0,7);ctx.fill();ctx.stroke();ctx.beginPath();ctx.moveTo(-3,-6);ctx.lineTo(0,-10);ctx.lineTo(3,-6);ctx.fill();ctx.stroke();ctx.restore()}
    else if(s.broken){ctx.globalAlpha=clamp((CZ_FALL+2.2-s.age)/1.2,0,1);for(let k=0;k<9;k++){ctx.fillStyle=k%3?'#cbb98f':'#8b7a55';ctx.fillRect(s.x+Math.cos(k*2.4)*(4+k*2.1)-1.5,s.y+Math.sin(k*2.4)*(4+k*1.7)-1.5,3,3)}ctx.globalAlpha=1}
    else{ctx.fillStyle='#a08d66';ctx.beginPath();ctx.ellipse(s.x,s.y,5,4,0,0,7);ctx.fill()}}
  drawLamps41();
  for(const l of lamps41){ctx.save();ctx.translate(l.x,l.y);ctx.fillStyle=l.flash>0?'#fff':'#39413a';ctx.strokeStyle='#0c100d';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(0,0,10,0,7);ctx.fill();ctx.stroke();ctx.fillStyle='#f3f7ff';ctx.beginPath();ctx.arc(0,0,5.5,0,7);ctx.fill();ctx.restore()}
  for(const q of tracersC){ctx.strokeStyle='rgba(255,225,150,.9)';ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(q.x,q.y);ctx.lineTo(q.tx,q.ty);ctx.stroke()}
  if(player)glow41(player.x,player.y,66,'150,180,225',.34);
};
const czDraw=draw;
draw=function(){
  czDraw();if(!onCzer()||state!=='play'||!player||(typeof briefing!=='undefined'&&briefing)||(typeof intro!=='undefined'&&intro))return;
  ctx.save();
  if(!finale){
    const s=sightC(),z=signUnder(s.x,s.y),low=altC<=CZ_SAFE;drawDropSight(s,!!z&&low&&!sacksC.some(q=>!q.done&&Math.hypot(q.x-z.x,q.y-z.y)<CZ_R),'BRAK WORKÓW');
    if(z&&!low&&ammo>0){ctx.textAlign='center';ctx.font='bold 12px Arial';ctx.fillStyle='#ff9a7a';ctx.fillText(glideC?'JESZCZE NIŻEJ':'ZA WYSOKO · '+(touchUsed?'SILNIK':'X'),s.x,s.y-34)}
    // the altimeter stands by the wing: green is where a sack survives the fall
    const h=62,x=player.x+(player.x>520?-56:50),y=player.y-30,at=v=>y+h*(1-v/CZ_TOP),col=glideC?'#a7d0ff':'#ffd98a';
    ctx.fillStyle='rgba(8,19,14,.75)';ctx.fillRect(x-1,y-1,8,h+2);ctx.fillStyle='rgba(120,215,140,.75)';ctx.fillRect(x,at(CZ_SAFE),6,at(CZ_FLOOR)-at(CZ_SAFE));ctx.fillStyle='rgba(230,90,60,.8)';ctx.fillRect(x,at(CZ_FLOOR),6,y+h-at(CZ_FLOOR));
    ctx.fillStyle='#fff6dc';ctx.fillRect(x-4,at(altC)-1.5,14,3);ctx.textAlign=player.x>520?'right':'left';ctx.font='bold 11px monospace';ctx.fillStyle=low?'#9dffb0':col;ctx.fillText(Math.round(altC/5)*5+' m',player.x>520?x-7:x+13,at(altC)+4);
    ctx.textAlign='center';ctx.font='bold 10px monospace';ctx.fillStyle=litC>.2?'#ffe9a8':col;ctx.fillText(litC>.2?(glideC?'W ŚWIETLE — UCIEKAJ':'SŁYSZĄ CIĘ I WIDZĄ'):glideC?'CISZA':'SILNIK',clamp(player.x,70,530),player.y+50);
  }
  ctx.textAlign='right';ctx.font='10px monospace';ctx.fillStyle=brokenC+lostC>savedC?'#f0a27d':'#a7e0b0';ctx.fillText('DOTARŁO: '+savedC+' · WORKI: '+ammo,584,boss?152:138);
  ctx.restore();
};
