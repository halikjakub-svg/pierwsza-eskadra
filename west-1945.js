'use strict';
// After Warsaw: the last mission of "Na Zachodzie" and a bonus legend. Loaded after west-1944.js.
// X   DREZNO, 13/14 II 1945. A Lancaster of 300 Squadron in the bomber stream at night. The game is
//     getting there and back: night fighters from behind (the tail gunner answers) and from below
//     ("Schräge Musik": a shadow under you, then a burst upwards; corkscrew with X or break away),
//     flak batteries on the ground (their shells are seen coming; a bomb silences a battery). Over the target the Pathfinders' markers burn: the load goes on them.
//     Points are for the markers and for coming home, never for the city.
// LEGENDA, Antarctica. A bonus mission opened once the campaign is finished, and marked as legend:
//     a U-boat said to have slipped away south at the end of the war surfaces among the ice floes,
//     a wake gives it away a moment before; depth charges (B) only hurt it on the surface. Glowing
//     "foo fighters" shadow the aircraft: bullets pass through them, and close by they jam the guns.
// History and fiction: 300 Squadron's Lancasters were in the Dresden raid of 13/14 February 1945, in
// which about 25,000 people died; the raid is still argued over. Allied pilots did report glowing
// "foo fighters" in 1944–45; U-530 and U-977 did surrender in Argentina in the summer of 1945. A
// U-boat base in Antarctica is a legend with no evidence behind it, and this mission says so.
const STAGE_DRESDEN=20.984375,STAGE_LEGEND=20.9921875,MARK_PTS=700,MARK_R=46,DRESDEN_SETS=3,MARK_BURN=10,HOME_SECS=24,LAND_SECS=9,HOME_KM=1000,UBOAT_HP=5,FOO_JAM=1.6;
// Flak batteries: each shows where its salvo will burst a moment before it does
const FLAK_PTS=400,FLAK_R=34,FLAK_SALVO=3.6,FLAK_WARN=1.05,FLAK_HIT=26;
let flak45=[],fbClock=3,flakHit=0;
let marks45=[],bombs45=[],onMark=0,offMark=0,smClock=9,homeLeg=null,foos=[],uboat=null,jam45=0,wakeClock=6,legendSightings=0;
Object.assign(aircraftCatalog,{
  'lancaster':{name:'Avro Lancaster',wingspanMeters:31.09,lengthMeters:21.11,art:'assets/lancaster-topdown-v2.png',service:'Royal Air Force',verification:'Generated plan view of the type; markings left out'}});
const lancArt=artSprite(aircraftCatalog['lancaster'].art),ubootArt=artSprite('assets/uboot-topdown-v1.png');
spriteSources.lancaster=()=>lancArt.sprite?[lancArt.sprite,150]:spriteSources.foe();
spriteSources.uboot=()=>ubootArt.sprite?[ubootArt.sprite,24]:spriteSources.foe();
for(const [n,id,date,fin,pl] of [[STAGE_DRESDEN,'drezno-1945','1945-02-13','Drezno','lancaster'],[STAGE_LEGEND,'antarktyda-legenda','1946','Legenda','mustang-iii']])
  battles[n-1]={id,date,player:pl,boss:'final45',finale:fin,bossEntrySeconds:45,balance:{bossHealth:100,bombDamage:0,weakpointDamage:0,targetBossSeconds:[35,60]}};
STAGE_INFO[STAGE_DRESDEN]={roman:'X',title:'DREZNO',date:'13/14 LUTEGO 1945',sub:'300 DYWIZJON · LANCASTER · STRUMIEŃ BOMBOWCÓW'};
STAGE_INFO[STAGE_LEGEND]={roman:'★',title:'LEGENDA',date:'ANTARKTYDA · 1946?',sub:'MISJA BONUSOWA · U-BOOT I FOO FIGHTERS · TO NIE JEST HISTORIA'};
ZONES_1920[STAGE_DRESDEN]=[[0,'NAD RZESZĄ','STRUMIEŃ BOMBOWCÓW · NOC'],[16,'NAD SAKSONIĄ','NOCNE MYŚLIWCE'],[34,'NAD CELEM','ZIELONE ZNACZNIKI PATHFINDERÓW · SCENERIA WYMYŚLONA']];
ZONES_1920[STAGE_LEGEND]=[[0,'OCEAN POŁUDNIOWY','KRA I SZCZELINY'],[16,'NAD LODEM','ŚWIATŁA BEZ ŹRÓDŁA'],[34,'LODOWIEC SZELFOWY','LEGENDA · SCENERIA WYMYŚLONA']];
scenes1920[STAGE_DRESDEN]=paintedScene('assets/drezno-1945-v2.jpg',-150,null);
scenes1920[STAGE_LEGEND]=paintedScene('assets/antarktyda-legenda-v1.jpg',-150,null);
// castaways among the floes: part of the legend, like everything else here
RESCUE_AT[STAGE_LEGEND]=[[430,1180],[170,930],[350,680]];
const is45=()=>stage===STAGE_DRESDEN||stage===STAGE_LEGEND;
const w45Player=spriteSources.player,w45Foe=spriteSources.foe;
spriteSources.player=()=>stage===STAGE_DRESDEN&&lancArt.sprite?spriteSources.lancaster():stage===STAGE_LEGEND&&mustangArt.sprite?spriteSources.mustang():w45Player();
spriteSources.foe=()=>stage===STAGE_DRESDEN?spriteSources.bf110():w45Foe();

// ---------- the campaign: Warsaw -> Dresden; the legend is a bonus after it
const west45=CAMPAIGNS.find(c=>c.id==='1940');if(west45){west45.last=STAGE_DRESDEN;west45.sub='DYWIZJON 303 · DIEPPE · TUNEZJA · 1944 · DREZNO'}
const w45Next=nextStageId;
nextStageId=function(n){return n===STAGE_WAW44?STAGE_DRESDEN:n===STAGE_DRESDEN?STAGE_LEGEND:w45Next(n)};
const w45Advance=advanceStage;
advanceStage=function(){
  if(stage===STAGE_LEGEND)return false;
  if(stage!==STAGE_WAW44)return w45Advance();
  beginVictoryFlight(()=>{state='play';startStage(STAGE_DRESDEN)});return true;
};
// The legend joins the campaign's list of missions once the campaign is finished (home.js builds the
// list later, so this runs from the draw loop); clearing it never moves the campaign's "finished" mark.
function legendInList(){
  if(!west45||typeof campaignDone!=='function')return;const i=CAMPAIGNS.indexOf(west45);
  if(campaignDone(i)&&!west45.stages.includes(STAGE_LEGEND))west45.stages.push(STAGE_LEGEND);
  if(typeof markCleared==='function'&&!markCleared.legendSafe){const mc=markCleared,w=function(i,s){if(s===STAGE_LEGEND)return;mc(i,s)};w.bonusESafe=!!mc.bonusESafe;w.legendSafe=true;markCleared=w}
}

// ================= Dresden
const scroll45=dt=>typeof environmentDelta==='function'?environmentDelta(t,dt):65*dt;
// Pathfinders' markers: a cluster of green flares burning on the aiming point, one at a time. (The painted
// ground has no flares of its own any more: what burns green is the target, nothing else is.)
let markX=300;
function spawnMark(){markX=clamp(markX+(markX<220?1:markX>380?-1:Math.random()<.5?1:-1)*rand(100,190),110,490);const m={x:markX,y:rand(290,490),age:0,burn:MARK_BURN,hit:false,col:'#7dff8a'};marks45.push(m);return m}
const markLive=m=>!m.hit&&!m.missed;
const markUnder=(x,y)=>marks45.find(m=>markLive(m)&&Math.hypot(m.x-x,m.y-y)<MARK_R);
const flakUnder=(x,y)=>flak45.find(g=>!g.dead&&Math.hypot(g.x-x,g.y-y)<FLAK_R);
// The bomb falls where the sight ahead of the nose lies (drawDropSight in west-1944.js).
function bomb45(x,y,fx=x,fy=y-30){bombs45.push({x,y,fx,fy,age:0,life:1.2});sound(120,.18,'triangle',.04)}
// "Schräge Musik": a fighter slides in under the bomber; its shadow shows, then it fires straight up
function spawnUnder(){
  const e={role:'sm45',group:'sm45',x:player.x+rand(-60,60),y:player.y+80,hp:4,age:0,fire:Infinity,speed:0,clock:2.2,move:underMove,sprite:'bf110'};
  groups.sm45=groups.sm45||{remaining:99,missed:true};foes.push(e);planesSent++;label(player.x,player.y+90,'POD TOBĄ! — KORKOCIĄG (X) LUB ODEJDŹ','#ff9a7a');return e;
}
function underMove(e,dt){
  e.clock-=dt;
  if(e.clock>0){e.x+=(player.x-e.x)*Math.min(1,dt*1.3);e.y+=(player.y+46-e.y)*Math.min(1,dt*2)}
  else if(!e.fired){e.fired=true;tracers44.push({x:e.x,y:e.y,tx:e.x,ty:e.y-90,life:.25});tracers44.push({x:e.x+6,y:e.y,tx:e.x+6,ty:e.y-90,life:.25});sound(700,.06,'square',.03);
    if(Math.abs(e.x-player.x)<34&&Math.abs(e.y-player.y)<70&&(typeof evade==='undefined'||evade<=0)){hurt();hurt();label(player.x,player.y-60,'OGIEŃ Z DOŁU!','#ff9a7a')}
    else{label(player.x,player.y-60,'UNIK! +300','#a7e0b0');score+=300}}
  else{e.y+=140*dt;e.x+=(e.x<300?-60:60)*dt;if(e.y>880){e.hp=0;e.y=-999}}
}
// Ground flak: a battery rolls in under the stream and fires box salvos where the bomber is heading.
// The bursts are marked on the sky first, so a change of course gets you out; a bomb ends the battery.
function flakTick(dt,dy){
  for(const g of flak45){g.y+=dy;g.flash=Math.max(0,g.flash-dt);if(g.dead)continue;
    g.aim=Math.atan2(player.y-g.y,player.x-g.x);
    if(g.y>40&&g.y<player.y+60){g.clock-=dt;if(g.clock<=0){g.clock=FLAK_SALVO*rand(.85,1.15);g.flash=.18;
      flakBox(g);
      sound(90,.22,'sawtooth',.05)}}}
  flak45=flak45.filter(g=>g.y<900);
  if(!boss&&!finale){fbClock-=dt;if(fbClock<=0){fbClock=rand(6.5,8.5);flak45.push({x:rand(70,530),y:-40,clock:rand(.6,1.4),flash:0,aim:Math.PI/2,dead:false})}}
}
function flakBox(g){const lead=(keys.d||keys.ArrowRight?44:0)-(keys.a||keys.ArrowLeft?44:0),cx=clamp(player.x+lead,40,560),cy=player.y-rand(10,40);
      const ox=rand(-30,30),oy=rand(-20,20);for(let k=0;k<4;k++)flak44.push({x:cx+ox+rand(-62,62),y:cy+oy+rand(-46,46),age:0,life:FLAK_WARN+k*.12,from:g})}
// the flight engineer patches the hull; the pilot gets his breath back for the next corkscrew
const patch45=n=>{hull=Math.min(100,hull+n)},CORK_REST=11;let corkRest=0;
function dresdenTick(dt){
  if(loops<3&&evade<=0){corkRest+=dt;if(corkRest>=CORK_REST){corkRest=0;loops++;label(clamp(player.x,120,480),player.y-84,'KORKOCIĄG GOTOWY','#a7e0b0')}}
  nightSkyTick(dt);beams.length=0;caught=0;const dy=scroll45(dt);
  for(const m of marks45){m.y+=dy;m.age+=dt;if(markLive(m)&&!bombs45.some(b=>!b.done)&&(m.burn-=dt)<=0){m.missed=true;label(clamp(m.x,120,480),m.y-20,'ZNACZNIK ZGASŁ','#ff9a7a')}}
  for(const b of bombs45){b.age+=dt;b.y+=dy;
    if(b.age>=b.life&&!b.done){b.done=true;const m=markUnder(b.x,b.y),fb=!m&&flakUnder(b.x,b.y);
      if(m){m.hit=true;onMark++;shake=Math.max(shake,4);const p=MARK_PTS*(double>0?2:1);score+=p;label(b.x,b.y-20,'NA ZNACZNIK +'+p,'#a7e0b0')}
      else if(fb){fb.dead=true;flakHit++;score+=FLAK_PTS;explode(fb.x,fb.y,40,'ground');shake=Math.max(shake,5);patch45(12);label(fb.x,fb.y-24,'BATERIA FLAK UCISZONA +'+FLAK_PTS,'#ffba70')}else{offMark++;label(b.x,b.y-20,'OBOK ZNACZNIKÓW','#b6c4a6')}}}
  bombs45=bombs45.filter(b=>b.age<b.life+.8&&b.y<860);marks45=marks45.filter(m=>m.y<900&&!m.missed);
  flakTick(dt,dy);
  if(!boss&&!finale&&t<currentBattle.bossEntrySeconds-3){
    nfClock-=dt;if(nfClock<=0){nfClock=rand(12,15);spawnNightFighter()}
    smClock-=dt;if(smClock<=0){smClock=rand(12,15);spawnUnder()}}
}
function spawnTarget(){boss={x:-500,y:0,hp:100,max:100,fire:1,aircraft:false,kind:'final45',name:'NALOT · BOMBY NA ZIELONE ZNACZNIKI',gauge:'0 / '+DRESDEN_SETS,reward:8000,age:0,phase:'target',total:DRESDEN_SETS,sent:0,clock:1.2,salvo:3};
  markX=300;flak45=flak45.filter(g=>g.dead);if(ammo<DRESDEN_SETS+3)ammo=DRESDEN_SETS+3;label(300,330,'ZIELONY ZNACZNIK TO CEL · CELOWNIK NA NIEGO I B');sound(120,.6,'sawtooth')}
// The way home: the stream turns for England, the night fighters follow, the last of them an ace; then
// cloud, dawn over Lincolnshire and the runway at Faldingworth.
const homeArt={image:new Image(),ready:false};homeArt.image.onload=()=>{homeArt.ready=true};
const HOME_PLAN=[[1.5,'nf'],[6,'sm'],[10.5,'nf'],[14.5,'sm'],[16,'ace']];
function startHome(b){
  b.phase='home';b.clock=HOME_SECS;b.name='POWRÓT DO ANGLII';b.plan=0;b.since=0;loops=3;corkRest=0;patch45(50);marks45=[];if(!homeArt.image.src)homeArt.image.src='assets/faldingworth-1945-v1.jpg';
  label(300,330,'BOMBY ZRZUCONE · KURS NA ANGLIĘ');label(300,356,'MECHANIK POKŁADOWY ŁATA KADŁUB','#a7e0b0');}
function homeTick45(b,dt){
  b.since+=dt;b.clock=Math.max(0,b.clock-dt);const ace=foes.some(e=>e.ace&&e.hp>0);
  while(b.plan<HOME_PLAN.length&&b.since>=HOME_PLAN[b.plan][0]){const what=HOME_PLAN[b.plan++][1];
    if(what==='sm')spawnUnder();else{const e=spawnNightFighter();if(what==='ace'){e.ace=true;e.hp=7;texts.pop();label(300,700,'AS NOCNYCH MYŚLIWCÓW NA OGONIE!','#ff9a7a')}}}
  // the bar is the road; the ace is the last thing on it
  if(ace&&b.clock<2)b.clock=2;b.hp=Math.max(.5,100*b.clock/HOME_SECS);b.gauge='DO BAZY '+Math.ceil(b.clock/HOME_SECS*HOME_KM/10)*10+' KM';
  if(b.clock<=0){b.phase='dawn';b.age=0;b.name='FALDINGWORTH';b.gauge='W CHMURACH'}
}
// 'dawn': cloud closes in and opens again over the airfield. 'land': hold the runway lights, touch down, roll out.
let home45=null;
const landing45=()=>home45&&stage===STAGE_DRESDEN?{scale:1-.26*home45.low,shadow:[12-9*home45.low,17-13*home45.low]}:null;
function landTick45(b,dt){
  if(b.phase==='dawn'){b.hp=.5;
    if(b.age<1.6)return;
    foes=[];shots=[];bullets=[];flak44=[];tracers44=[];bombs45=[];wrecks=[];craters=[];beams=[];
    home45={age:0,off:H-1609,speed:120,low:0,fog:1,down:false,miss:0,wind:Math.random()<.5?-1:1};player.x=clamp(300+home45.wind*130,60,540);b.phase='land';b.gauge='LĄDOWANIE';label(300,330,'ŚWIT NAD ANGLIĄ · WYRÓWNAJ DO ŚWIATEŁ PASA');return}
  const h=home45;h.age+=dt;h.fog=Math.max(0,1-h.age/1.8);b.hp=Math.max(.5,100*(1-h.age/LAND_SECS));
  h.low=clamp((h.age-1)/4,0,1);player.y+=(590-player.y)*Math.min(1,dt*1.5);
  if(!h.down){player.x=clamp(player.x+h.wind*9*dt,60,540);
    if(h.low>=1){h.down=true;h.miss=Math.abs(player.x-300);const good=h.miss<22,ok=h.miss<46,p=good?1500:ok?700:0;h.points=p;score+=p;
      label(300,470,good?'WZOROWE LĄDOWANIE +1500':ok?'LĄDOWANIE +700':'TWARDE LĄDOWANIE OBOK PASA',good?'#ffe09a':ok?'#a7e0b0':'#ff9a7a');shake=Math.max(shake,ok?2:7);
      for(const side of [-1,1])for(let i=0;i<3;i++)smokePuff(player.x+side*16,player.y+8,6,1,.4);sound(ok?220:90,.25,'triangle',.05)}}
  else h.speed=Math.max(0,h.speed-34*dt);
  h.off=Math.min(0,h.off+h.speed*dt);
  if(h.down&&h.speed<=0&&h.age>LAND_SECS)endMission45(b);
}
// once the fog has closed, the ground under the aircraft is the airfield at home
const w45Terrain=drawStageTerrain;
drawStageTerrain=function(){
  if(stage!==STAGE_DRESDEN||!home45)return w45Terrain();
  if(homeArt.ready)ctx.drawImage(homeArt.image,-150,home45.off,900,1609);else{ctx.fillStyle='#4a5550';ctx.fillRect(0,0,W,H);ctx.fillStyle='#8f8b86';ctx.fillRect(252,0,96,H)}
  return true;
};
function drawHomeFog(){
  const a=home45?home45.fog:boss&&boss.phase==='dawn'?clamp(boss.age/1.5,0,1):0;if(a<=0)return;
  const top=typeof fieldTop==='function'?fieldTop():0;ctx.save();ctx.beginPath();ctx.rect(0,top,W,H-top);ctx.clip();
  const age=home45?home45.age+1.6:boss.age;
  if(typeof cloudArt!=='undefined')for(let k=0;k<10&&cloudArt.length;k++){const c=cloudArt[k%cloudArt.length].lit,s=2+.5*(k%3),x=(k*173)%640-20,y=((k*211+age*240)%1250)-250;ctx.globalAlpha=Math.min(1,a*1.2)*.8;ctx.drawImage(c.c,x-c.w*s/2,y-c.h*s/2,c.w*s,c.h*s)}
  ctx.globalAlpha=a*a;ctx.fillStyle='#b9c0ca';ctx.fillRect(0,top,W,H-top);ctx.restore();
}
function drawRunwayCue(){
  const h=home45;if(!h||h.down||h.fog>.6||finale)return;const d=300-player.x,ok=Math.abs(d)<22,col=ok?'#9dffb0':'#ffd98a';ctx.save();
  ctx.strokeStyle=col;ctx.globalAlpha=.8;ctx.lineWidth=2;ctx.setLineDash&&ctx.setLineDash([10,9]);for(const s of [-1,1]){ctx.beginPath();ctx.moveTo(300+s*22,player.y-70);ctx.lineTo(300+s*22,200);ctx.stroke()}ctx.setLineDash&&ctx.setLineDash([]);
  ctx.globalAlpha=1;ctx.font='bold 14px Georgia';ctx.textAlign='center';ctx.lineWidth=3;ctx.strokeStyle='#0a120ecc';const s=ok?'NA KURSIE — TRZYMAJ':d>0?'W PRAWO  ▶':'◀  W LEWO';ctx.strokeText(s,clamp(player.x,110,490),player.y+78);ctx.fillStyle=col;ctx.fillText(s,clamp(player.x,110,490),player.y+78);ctx.restore();
}

// ================= the legend
function spawnFoo(){
  const side=Math.random()<.5?-1:1;foos.push({x:player.x+side*rand(90,150),y:player.y-rand(40,140),ox:side*rand(80,140),oy:-rand(30,130),age:0,life:rand(14,22),phase:rand(0,6),hue:rand(0,1)<.5?'#ffb35c':'#9fe6ff'});
  if(foos.length===1)label(300,300,'ŚWIATŁA BEZ ŹRÓDŁA… FOO FIGHTERS?','#ffe09a');
}
function fooTick(dt){
  for(const f of foos){f.age+=dt;
    // they keep station on the aircraft like a reflection, with a lag and a slow weave
    const tx=player.x+f.ox+Math.sin(f.age*1.7+f.phase)*20,ty=player.y+f.oy+Math.cos(f.age*1.3+f.phase)*16;f.x+=(tx-f.x)*Math.min(1,dt*2.2);f.y+=(ty-f.y)*Math.min(1,dt*2.2);
    if(f.age>f.life-1.2){f.y-=(f.age-(f.life-1.2))*600*dt}
    if(Math.hypot(f.x-player.x,f.y-player.y)<64&&jam45<=0){jam45=FOO_JAM;label(player.x,player.y-60,'KARABINY ZACIĘTE · KOMPAS WARIUJE','#9fe6ff');sound(1200,.3,'sine',.03)}}
  foos=foos.filter(f=>f.age<f.life);
  // bullets pass straight through them
  for(const b of bullets)for(const f of foos)if(!b.fooSeen&&Math.hypot(b.x-f.x,b.y-f.y)<16){b.fooSeen=true;if(!f.told){f.told=true;label(f.x,f.y-24,'POCISKI PRZECHODZĄ NA WYLOT','#9fe6ff')}}
}
function newUboat(){uboat={x:rand(140,460),y:rand(260,520),state:'deep',clock:rand(2,4),hp:UBOAT_HP,flash:0,heading:rand(-.3,.3),alpha:0};}
function uboatTick(dt){
  const u=uboat;if(!u)return;const dy=scroll45(dt);u.flash=Math.max(0,u.flash-dt);u.clock-=dt;u.y+=dy*.6;
  if(u.state==='deep'&&u.clock<=0){u.state='wake';u.clock=1.6;u.x=clamp(player.x+rand(-200,200),110,490);u.y=clamp(player.y-rand(220,380),200,560);u.heading=rand(-.4,.4);label(u.x,u.y-50,'KILWATER POD WODĄ!','#9fe6ff')}
  else if(u.state==='wake'&&u.clock<=0){u.state='up';u.clock=boss?4.2:3;sound(90,.5,'sawtooth',.03);legendSightings++}
  else if(u.state==='up'){u.alpha=Math.min(1,u.alpha+dt*2);u.x+=Math.sin(u.heading)*22*dt;u.y-=Math.cos(u.heading)*22*dt;
    // its flak answers while it is up
    u.gun=(u.gun??.8)-dt;if(u.gun<=0){u.gun=1.1;const a=Math.atan2(player.y-u.y,player.x-u.x);shots.push({x:u.x,y:u.y,vx:Math.cos(a)*170,vy:Math.sin(a)*170})}
    if(u.clock<=0){u.state='diving';u.clock=1}}
  else if(u.state==='diving'){u.alpha=Math.max(0,u.alpha-dt);if(u.clock<=0){u.state='deep';u.clock=boss?rand(2.5,4):rand(5,8)}}
}
// depth charges: only a U-boat on the surface (or just diving) is hurt
const w45Detonate=detonate;
detonate=function(x,y,radius,damageBoss,source){w45Detonate(x,y,radius,damageBoss,source);
  if(stage!==STAGE_LEGEND||rocketBlasting||!uboat||(uboat.state!=='up'&&uboat.state!=='diving'))return;
  if(Math.abs(x-uboat.x)<40&&Math.abs(y-uboat.y)<95){uboat.hp--;uboat.flash=.3;burst(uboat.x,uboat.y,30);
    if(boss){label(uboat.x,uboat.y-60,uboat.hp>0?'U-BOOT TRAFIONY · '+Math.ceil(uboat.hp)+' DO ZATOPIENIA':'U-BOOT TONIE','#ffe09a')}
    else{uboat.hp=Math.max(1,uboat.hp);score+=400;label(uboat.x,uboat.y-60,'TRAFIONY! ZANURZA SIĘ +400','#ffe09a');uboat.state='diving';uboat.clock=.8}}};
// Rockets burst on the hull while it shows; three of them do the work of one depth charge.
const UBOAT_ROCKET=.34,onUboat=(x,y,m=0)=>stage===STAGE_LEGEND&&!finale&&uboat&&(uboat.state==='up'||uboat.state==='diving')&&Math.abs(x-uboat.x)<18+m&&Math.abs(y-uboat.y)<80+m;
const w45Stop=rocketStop,w45Rocket=rocketGround;
rocketStop=(x,y)=>onUboat(x,y)||w45Stop(x,y);
rocketGround=function(x,y){w45Rocket(x,y);if(!onUboat(x,y,16))return;uboat.flash=.3;
  if(boss){uboat.hp-=UBOAT_ROCKET;if(uboat.hp<.01)uboat.hp=0;label(uboat.x,uboat.y-60,uboat.hp>0?'RAKIETA W U-BOOT!':'U-BOOT TONIE','#ffe09a')}
  else if(uboat.state==='up'){score+=400;label(uboat.x,uboat.y-60,'TRAFIONY! ZANURZA SIĘ +400','#ffe09a');uboat.state='diving';uboat.clock=.8}};
function legendTick(dt){
  jam45=Math.max(0,jam45-dt);if(jam45>0)fireClock=Math.max(fireClock,.1);
  fooTick(dt);uboatTick(dt);
  if(!boss&&!finale){wakeClock-=dt;if(wakeClock<=0&&foos.length<3){wakeClock=rand(7,10);spawnFoo()}}
}
function spawnLegendBoss(){
  boss={x:-500,y:0,hp:100,max:100,fire:1,aircraft:false,kind:'final45',name:'U-BOOT POD LODEM',reward:9000,age:0,phase:'uboat',total:UBOAT_HP};
  if(!uboat)newUboat();uboat.hp=UBOAT_HP;uboat.state='deep';uboat.clock=1.5;if(ammo<8)ammo=8;
  for(let k=0;k<2;k++)spawnFoo();label(300,330,'U-BOOT WYNURZA SIĘ W SZCZELINACH · BOMBY (B) I RAKIETY (R)');sound(120,.6,'sawtooth');
}

// ================= the final phases and the tally
function tickFinal45(b,dt){
  b.age+=dt;
  if(stage===STAGE_DRESDEN){
    if(b.phase==='target'){b.clock-=dt;b.salvo-=dt;const live=marks45.some(markLive);b.hp=Math.max(.5,100*(1-onMark/b.total));b.gauge='TRAFIONE '+onMark+' / '+b.total;
      if(b.salvo<=0){b.salvo=rand(3.2,4.2);flakBox({});sound(90,.22,'sawtooth',.05)}
      if(b.sent<b.total&&!live&&b.clock<=0){spawnMark();b.sent++;b.clock=.8}
      else if(b.sent>=b.total&&!live&&!bombs45.some(x=>!x.done))startHome(b)}
    else if(b.phase==='home')homeTick45(b,dt);else landTick45(b,dt)}
  else{if(!uboat)return;b.hp=Math.max(0,100*uboat.hp/UBOAT_HP);if(uboat.hp<=0)endMission45(b)}
}
function endMission45(b){
  boss=null;hazards=[];shots=[];let rows=tallyRows(),bonus=0,head;
  if(stage===STAGE_DRESDEN){bonus=hp*500;rows=rows.concat([['ZRZUT NA ZNACZNIKI '+onMark+' / '+DRESDEN_SETS,0],['BATERIE FLAK UCISZONE ×'+flakHit,0],[home45&&home45.miss<46?'LĄDOWANIE NA PASIE':'LĄDOWANIE OBOK PASA',0],['ZAŁOGA W DOMU',bonus]]);head='ZAŁOGA W DOMU'}
  else{const u=uboat;if(u){burst(u.x,u.y,60);u.state='sunk'}foos.forEach(f=>f.life=Math.min(f.life,f.age+1.3));
    rows=rows.concat([['U-BOOT ZATOPIONY',0],['FOO FIGHTERS: NIEWYJAŚNIONE',0]]);head='LEGENDA ZAMKNIĘTA'}
  score+=b.reward+bonus;finale={phase:'tally',age:0,rows};label(300,200,head+' +'+b.reward);
}

// ================= hooks
function reset45(){home45=null;corkWas=0;corkRest=0;flak45=[];fbClock=3;flakHit=0;marks45=[];bombs45=[];onMark=0;offMark=0;smClock=9;foos=[];uboat=null;jam45=0;wakeClock=4;legendSightings=0}
const w45Stage=startStage;
startStage=function(n){
  w45Stage(n);reset45();if(!is45())return;
  if(n===STAGE_DRESDEN){ammo=Math.max(ammo,12);nfClock=6;zoneX=300;if(typeof rocketsOff!=='undefined'&&rocketsWere===null){rocketsWere=rocketsOff;rocketsOff=true}}
  if(n===STAGE_LEGEND){ammo=Math.max(ammo,8);newUboat();uboat.clock=8}
  label(300,520,n===STAGE_DRESDEN?'AVRO LANCASTER · 300 DYWIZJON':'NORTH AMERICAN MUSTANG III · MISJA BONUSOWA');
  statusEl.textContent=n===STAGE_DRESDEN?'13/14 II 1945 · Lancaster w strumieniu — omijaj wybuchy flaku, bombą (B) ucisz baterie, nad celem bomby na zielone znaczniki, korkociąg (X) przed ogniem z dołu, na końcu lądowanie':'Legenda · Antarktyda — U-boot wynurza się między krą; bomby głębinowe (B), gdy jest na powierzchni';
};
const w45Start=start;
start=function(){reset45();w45Start()};
const w45Wave=spawnWave;
spawnWave=function(){if(stage===STAGE_DRESDEN||stage===STAGE_LEGEND)return;w45Wave()};
let pos45=null;
const w45Update=update;
update=function(dt){
  const busy=!is45()||state!=='play'||paused||(typeof briefing!=='undefined'&&briefing)||(typeof intro!=='undefined'&&intro);
  if(!busy)pos45={x:player.x,y:player.y};
  const drops=typeof dropped!=='undefined'?dropped.length:0;
  w45Update(dt);if(busy||state!=='play')return;
  if(typeof ground!=='undefined'){ground.length=0;if(typeof troops!=='undefined'){troops.length=0;trenches.length=0}}
  if(stage===STAGE_DRESDEN){
    if(pos45){player.x=clamp(pos45.x+(player.x-pos45.x)*HEAVY_44+corkStep(),40,560);player.y=Math.max(400,pos45.y+(player.y-pos45.y)*HEAVY_44)}
    if(home45||(boss&&boss.phase==='dawn')){fireClock=.2;bombCooldown=.2;evade=0;if(typeof clouds!=='undefined')clouds=[]}
    if(typeof dropped!=='undefined'&&dropped.length>drops)for(const d of dropped.splice(drops)){const s=sight44();bomb45(s.x,s.y,d.x,d.y)}
    if(!finale&&!home45)dresdenTick(dt);
  }
  if(stage===STAGE_LEGEND&&!finale)legendTick(dt);
};
const w45Down=downFoe;
downFoe=function(e){w45Down(e);if(e.ace){score+=1500;label(300,640,'AS STRĄCONY +1500','#ffe09a')}if(e.role==='sm45'){score+=600;label(e.x,e.y,'JU 88 POD SKRZYDŁEM ZESTRZELONY +600','#ffba70')}};
const w45Boss=spawnBoss,w45Tick=tickBoss,w45Battery=drawBattery;
spawnBoss=function(){if(stage===STAGE_DRESDEN)spawnTarget();else if(stage===STAGE_LEGEND)spawnLegendBoss();else w45Boss()};
tickBoss=function(b,dt){if(b.kind==='final45')tickFinal45(b,dt);else w45Tick(b,dt)};
drawBattery=function(b){if(b.kind!=='final45')w45Battery(b)};
const w45DrawFoe=drawFoe;
drawFoe=function(e){
  if(e.role==='sm45'){const b=bakedFor('bf110');if(b){ctx.save();ctx.globalAlpha=e.fired?.8:.55;drawBaked(b,e.x,e.y,0,{scale:.85,shadow:[4,6]});ctx.restore();
      if(!e.fired){ctx.save();ctx.strokeStyle='#ff5a3c';ctx.globalAlpha=.5+.5*Math.sin(t*12);ctx.lineWidth=2;ctx.beginPath();ctx.arc(e.x,e.y,36+e.clock*8,0,7);ctx.stroke();ctx.restore()}return}}
  w45DrawFoe(e);
};
const w45Background=background;
background=function(){
  w45Background();if(!is45()||state!=='play')return;
  if(stage===STAGE_DRESDEN){
    for(const m of marks45){if(m.hit)continue;// target indicators: a cluster of burning flares with a glow
      for(let k=0;k<7;k++){const a=k*.9+m.age*.4,r=k?12+k*3:0,x=m.x+Math.cos(a)*r,y=m.y+Math.sin(a)*r,f=.7+.3*Math.sin(t*16+k);
        ctx.fillStyle=m.col;ctx.globalAlpha=.85*f;ctx.beginPath();ctx.arc(x,y,3+f,0,7);ctx.fill();ctx.globalAlpha=.12;ctx.beginPath();ctx.arc(x,y,14,0,7);ctx.fill()}
      ctx.globalAlpha=1;ctx.strokeStyle=m.burn<3?'#ff7a50':m.col;ctx.lineWidth=4;ctx.beginPath();ctx.arc(m.x,m.y,MARK_R+7,-Math.PI/2,-Math.PI/2+Math.PI*2*clamp(m.burn/MARK_BURN,0,1));ctx.stroke();
      ctx.globalAlpha=.6;ctx.strokeStyle=m.col;ctx.lineWidth=1.5;ctx.setLineDash&&ctx.setLineDash([5,6]);ctx.beginPath();ctx.arc(m.x,m.y,MARK_R,0,7);ctx.stroke();ctx.setLineDash&&ctx.setLineDash([]);ctx.globalAlpha=1}
    for(const b of bombs45){const a=clamp(b.age/b.life,0,1);if(a<1){ctx.fillStyle='#1c1c1c';ctx.beginPath();ctx.ellipse(b.fx+(b.x-b.fx)*a,b.fy+(b.y-b.fy)*a,3.6-a,8-a*3,0,0,7);ctx.fill()}
      else{const s=(b.age-b.life)/.8;ctx.fillStyle=`rgba(255,190,110,${.6*(1-s)})`;ctx.beginPath();ctx.arc(b.x,b.y,8+s*22,0,7);ctx.fill()}}
  }
  if(stage===STAGE_LEGEND&&uboat){const u=uboat;
    if(u.state==='wake'){ctx.strokeStyle='rgba(220,240,250,.6)';ctx.lineWidth=2;for(let k=0;k<4;k++){const o=(t*30+k*18)%70;ctx.globalAlpha=.7-o/100;ctx.beginPath();ctx.moveTo(u.x-6-o*.4,u.y+20+o);ctx.lineTo(u.x,u.y+10);ctx.lineTo(u.x+6+o*.4,u.y+20+o);ctx.stroke()}ctx.globalAlpha=1;
      ctx.fillStyle='rgba(30,40,45,.5)';ctx.fillRect(u.x-1.5,u.y,3,8)}
    if((u.state==='up'||u.state==='diving')&&u.alpha>0){const b=bakedFor('uboot');ctx.save();ctx.globalAlpha=u.alpha;
      ctx.fillStyle='rgba(230,245,250,.4)';ctx.beginPath();ctx.ellipse(u.x,u.y,20,96,u.heading,0,7);ctx.fill();
      if(b)drawBaked(b,u.x,u.y,u.heading,{flash:u.flash>0?.7:0,shadow:[2,3]});else{ctx.fillStyle='#55605f';ctx.beginPath();ctx.ellipse(u.x,u.y,10,80,u.heading,0,7);ctx.fill()}ctx.restore()}}
};
const w45Draw=draw;
draw=function(){
  legendInList();
  w45Draw();
  if(!is45()||state!=='play'||(typeof briefing!=='undefined'&&briefing)||(typeof intro!=='undefined'&&intro))return;
  ctx.save();
  if(stage===STAGE_DRESDEN){if(!home45)drawNightSky();
    if(!home45)for(const g of flak45){// sandbagged 8.8 cm emplacement; a dashed ring says a bomb can reach it
      ctx.save();ctx.translate(g.x,g.y);
      if(g.dead){ctx.fillStyle='rgba(20,16,12,.85)';ctx.beginPath();ctx.arc(0,0,20,0,7);ctx.fill();ctx.fillStyle='rgba(255,120,40,'+(.35+.25*Math.sin(t*9+g.x))+')';ctx.beginPath();ctx.arc(2,-2,7,0,7);ctx.fill();ctx.restore();continue}
      ctx.fillStyle='rgba(255,150,70,.18)';ctx.beginPath();ctx.arc(0,0,30,0,7);ctx.fill();ctx.fillStyle='#6b5e40';ctx.beginPath();ctx.arc(0,0,19,0,7);ctx.fill();
      ctx.strokeStyle='#a8966a';ctx.lineWidth=4;ctx.setLineDash&&ctx.setLineDash([5,3]);ctx.beginPath();ctx.arc(0,0,17,0,7);ctx.stroke();ctx.setLineDash&&ctx.setLineDash([]);
      ctx.fillStyle='#2a2a22';ctx.beginPath();ctx.arc(0,0,8,0,7);ctx.fill();
      ctx.rotate(g.aim);ctx.fillStyle='#d8cfb0';ctx.fillRect(0,-2.4,25,4.8);ctx.fillStyle='#3a3a30';ctx.fillRect(0,-1.2,25,2.4);
      if(g.flash>0){ctx.fillStyle='rgba(255,220,140,'+(g.flash/.18)+')';ctx.beginPath();ctx.arc(27,0,8,0,7);ctx.fill()}
      ctx.restore();
      ctx.globalAlpha=.7;ctx.strokeStyle='#ffb070';ctx.lineWidth=1.3;ctx.setLineDash&&ctx.setLineDash([4,5]);ctx.beginPath();ctx.arc(g.x,g.y,FLAK_R,0,7);ctx.stroke();ctx.setLineDash&&ctx.setLineDash([]);ctx.globalAlpha=1}
    for(const f of flak44){if(!f.from||f.age>=f.life)continue;const k=f.age/f.life;ctx.strokeStyle='rgba(255,150,80,'+(.35+.55*k)+')';ctx.lineWidth=1.5+k*1.5;ctx.beginPath();ctx.arc(f.x,f.y,FLAK_HIT*(1.6-.6*k),0,7);ctx.stroke();
      ctx.fillStyle='rgba(255,150,80,'+(.5+.5*Math.sin(t*20))*k+')';ctx.beginPath();ctx.arc(f.x,f.y,3,0,7);ctx.fill()}
    const aim=sight44();if(!finale&&!home45&&(!boss||boss.phase==='target'))drawDropSight(aim,!bombs45.some(b=>!b.done&&Math.hypot(b.x-aim.x,b.y-aim.y)<FLAK_R)&&!!(markUnder(aim.x,aim.y)||flakUnder(aim.x,aim.y)),'BRAK BOMB');
    drawHomeFog();drawRunwayCue()}
  if(stage===STAGE_LEGEND){
    for(const f of foos){const p=.75+.25*Math.sin(t*9+f.phase);const g=ctx.createRadialGradient?ctx.createRadialGradient(f.x,f.y,0,f.x,f.y,26):null;
      if(g){g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(.25,f.hue);g.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=g}else ctx.fillStyle=f.hue;
      ctx.globalAlpha=p;ctx.beginPath();ctx.arc(f.x,f.y,26,0,7);ctx.fill()}
    ctx.globalAlpha=1;
    if(jam45>0){ctx.fillStyle='rgba(159,230,255,.08)';ctx.fillRect(0,0,W,H);ctx.fillStyle='#9fe6ff';ctx.font='bold 12px monospace';ctx.textAlign='center';ctx.fillText('ZACIĘCIE · '+jam45.toFixed(1)+' s',player.x,player.y+56)}
  }
  ctx.textAlign='right';ctx.font='10px monospace';ctx.fillStyle='#a7e0b0';
  ctx.fillText(stage===STAGE_DRESDEN?(home45?'FALDINGWORTH · ŚWIT':'BOMBY: '+ammo+' · KORKOCIĄGI: '+loops):'U-BOOT: '+(uboat?(uboat.state==='up'?'NA POWIERZCHNI':uboat.state==='wake'?'KILWATER':'POD WODĄ'):'?'),584,boss?152:138);
  ctx.restore();
};
// the card under the score entry when the campaign ends over Dresden
const w45Card=draw;
draw=function(){w45Card();
  if(!paused&&state==='scoreentry'&&typeof flightBossCleared!=='undefined'&&flightBossCleared&&stage===STAGE_DRESDEN){
    ctx.fillStyle='#101d18';ctx.fillRect(60,520,480,100);centerText('NA ZACHODZIE 1940–1945',545,13,'#b6c4a6');centerText('OD BITWY O ANGLIĘ DO DREZNA',577,14,'#e7cc8b');centerText('Dziesięć misji · na liście czeka misja bonusowa ★ LEGENDA',605,13,'#b6c4a6')}
};
