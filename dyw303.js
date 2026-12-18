'use strict';
// Dywizjon 303: two missions before the London raid of 15 September, so the campaign "Na
// Zachodzie" opens with the squadron's own story. Loaded after anglia-1940.js, before home.js.
// I  PIERWSZE ZWYCIĘSTWO, 30 VIII 1940. A training flight over Hertfordshire with three Blenheims
//    playing the bombers to be guarded. A German raid comes the other way: Bf 110s go for the
//    Blenheims, the odd Do 17 slips through. At the end the Bf 110s close into a defensive circle
//    (the Lufbery circle they used in 1940), each covering the tail of the one in front.
// II OSŁONA KOLEGÓW, 6 IX 1940. Over Kent three Hurricanes of the squadron go at the bombers in
//    front of the player; Bf 109s drop onto their tails. A red ring marks the threatened friend: shoot
//    the Messerschmitt away before it shoots him down. At the end the raid itself, three vics of
//    Do 17s, with the hunting continuing. Every friend still flying at the end is a bonus.
// London (20.5) becomes mission III.
// History and fiction: 30 August 1940 — on a training flight with Blenheims F/O Ludwik Paszkiewicz
// broke formation and shot down a Bf 110; the next day the squadron was declared operational.
// 6 September 1940 — 303 attacked a big raid over Kent, several of its Hurricanes were shot down
// and the commander, Maj. Zdzisław Krasnodębski, was badly burned. One player against the raid,
// the friends' names left out, the numbers and every placement are arcade inventions.
const STAGE_303A=20.25,STAGE_303B=20.375,FRIEND_HP=6,HUNT_SAVE=600,FRIEND_BONUS=2000,CIRCLE_N=5,RAID_303=9;
let friends=[],huntClock=6,friendsLost=0,friendsSaved=0,group303=0;
const newGroup=n=>{const id='g303_'+(++group303);groups[id]={remaining:n,missed:false};return id};
Object.assign(aircraftCatalog,{
  'blenheim':{name:'Bristol Blenheim Mk IV',wingspanMeters:17.7,lengthMeters:12.98,art:'assets/blenheim-topdown-v1.png',service:'Royal Air Force',verification:'Generated plan view of the type; markings are an artistic interpretation'}});
// the Bf 110 sprite is the one of the Warsaw stage (warszawa-1939.js)
const blenheimArt=artSprite(aircraftCatalog['blenheim'].art);
spriteSources.bf110=()=>bf110Art.sprite?[bf110Art.sprite,aircraftPixelSpan('bf-110')*.7]:spriteSources.foe();
spriteSources.blenheim=()=>blenheimArt.sprite?[blenheimArt.sprite,aircraftPixelSpan('blenheim')]:spriteSources.player();
for(const [n,id,date,boss] of [[STAGE_303A,'dyw303-paszkiewicz','1940-08-30','bf110-circle'],[STAGE_303B,'dyw303-kent','1940-09-06','raid']])
  battles[n-1]={id,date,player:'hurricane',boss,finale:n===STAGE_303A?'Hertfordshire':'Kent',bossEntrySeconds:45,balance:{bossHealth:100,bombDamage:0,weakpointDamage:0,targetBossSeconds:[35,60]}};
STAGE_INFO[STAGE_303A]={roman:'I',title:'PIERWSZY BÓJ',date:'30 SIERPNIA 1940',sub:'DYWIZJON 303 · LOT ĆWICZEBNY Z BLENHEIMAMI'};
STAGE_INFO[STAGE_303B]={roman:'II',title:'OSŁONA KOLEGÓW',date:'6 WRZEŚNIA 1940',sub:'DYWIZJON 303 · NAD HRABSTWEM KENT'};
STAGE_INFO[STAGE_LONDYN]=Object.assign({},STAGE_INFO[STAGE_LONDYN],{roman:'III'});
ZONES_1920[STAGE_303A]=[[0,'NORTHOLT','LOTNISKO DYWIZJONU 303'],[16,'HERTFORDSHIRE','POLA NA PÓŁNOC OD LONDYNU'],[34,'NAD WSIĄ','SCENERIA WYMYŚLONA']];
ZONES_1920[STAGE_303B]=[[0,'KENT','SADY I SUSZARNIE CHMIELU'],[16,'NAD SADAMI','ŚLADY PORANNEJ WALKI'],[34,'SEVENOAKS','DROGA NA LONDYN · SCENERIA WYMYŚLONA']];
scenes1920[STAGE_303A]=paintedScene('assets/hertford-1940-v1.jpg',-150,null);
scenes1920[STAGE_303B]=paintedScene('assets/kent-1940-v1.jpg',-150,null);
const is303=()=>stage===STAGE_303A||stage===STAGE_303B;
const d3Player=spriteSources.player,d3Foe=spriteSources.foe;
spriteSources.player=()=>is303()&&hurricaneArt.sprite?[hurricaneArt.sprite,72]:d3Player();
spriteSources.foe=()=>stage===STAGE_303A?spriteSources.bf110():stage===STAGE_303B&&bf109Art.sprite?[bf109Art.sprite,aircraftPixelSpan('bf-109')]:d3Foe();

// ---------- the campaign now starts with 303's first victory
const west303=CAMPAIGNS.find(c=>c.id==='1940');if(west303){west303.first=STAGE_303A;west303.sub='DYWIZJON 303 · BITWA O ANGLIĘ'}
const d3Next=nextStageId;
nextStageId=function(n){return n===STAGE_303A?STAGE_303B:n===STAGE_303B?STAGE_LONDYN:d3Next(n)};
const d3Advance=advanceStage;
advanceStage=function(){
  if(!is303())return d3Advance();
  const to=nextStageId(stage);beginVictoryFlight(()=>{state='play';startStage(to)});return true;
};

// ---------- friends: Blenheims (I) or Hurricanes of the squadron (II), flying ahead of the player
function placeFriends(n){
  const bl=n===STAGE_303A;friends=[0,1,2].map(k=>({k,x:[190,300,410][k],y:bl?470:400+(k===1?-30:0),hp:FRIEND_HP,kind:bl?'blenheim':'hurricane',flash:0,gun:rand(0,.3),phase:rand(0,6),down:0,hunted:null}));
  huntClock=bl?9:6;friendsLost=0;friendsSaved=0;
}
const friendsUp=()=>friends.filter(f=>f.hp>0);
function loseFriend(f){
  f.hp=0;f.down=2.2;friendsLost++;burst(f.x,f.y,20);sound(90,.5,'sawtooth',.05);
  label(f.x,f.y-24,f.kind==='blenheim'?'BLENHEIM ZESTRZELONY':'KOLEGA ZESTRZELONY — SKOCZYŁ ZE SPADOCHRONEM','#ff9a7a');
  if(typeof wrecks!=='undefined')wrecks.push({x:f.x,y:f.y,vx:rand(-30,30),vy:60,rot:0,spin:rand(1,2.4)*(Math.random()<.5?-1:1),age:0,life:1.8,smoke:0});
}
// a hunter: comes in from the top, swings round and settles behind (below) a friend, firing at him
function spawnHunter(){
  const up=friendsUp().filter(f=>!f.hunted);if(!up.length)return;const f=up[Math.floor(Math.random()*up.length)];
  const bl=stage===STAGE_303A,x=f.x+(Math.random()<.5?-1:1)*rand(120,200);
  const e={role:'hunter',group:newGroup(1),x,base:x,y:-60,hp:bl?7:5,age:0,fire:Infinity,speed:0,target:f,gun:2.2,heading:Math.PI,move:huntMove,sprite:bl?'bf110':'foe'};
  f.hunted=e;foes.push(e);planesSent++;
  label(f.x,f.y-34,bl?'BF 110 IDZIE NA BLENHEIMA!':'MESSERSCHMITT NA OGONIE KOLEGI!','#ff9a7a');sound(660,.08,'square',.03);
}
function huntMove(e,dt){
  const f=e.target;
  if(!f||f.hp<=0){e.y+=150*dt;e.heading=Math.PI;if(e.y>860)e.hp=0,e.y=-999;return}
  const tx=f.x+Math.sin(e.age*1.3)*16,ty=f.y+78,dx=tx-e.x,dy=ty-e.y,d=Math.hypot(dx,dy),sp=e.age<3?260:200;
  if(d>6){e.x+=dx/d*Math.min(d,sp*dt);e.y+=dy/d*Math.min(d,sp*dt)}
  const want=d>60?Math.atan2(dx,-dy):0;e.heading+=((want-e.heading+Math.PI*3)%(Math.PI*2)-Math.PI)*Math.min(1,dt*4);
  if(d<40){e.gun-=dt;if(e.gun<=0){e.gun=rand(1.3,1.8);for(const s of [-5,5])shots.push({x:e.x+s,y:e.y-20,vx:(f.x-e.x)*.6,vy:-240,atFriend:true});sound(330,.03,'square',.012)}}
}
function friendsTick(dt){
  for(const f of friends){
    if(f.hp<=0){f.down=Math.max(0,f.down-dt);continue}
    f.phase+=dt;f.x+=Math.sin(f.phase*.7)*10*dt;f.flash=Math.max(0,f.flash-dt);
    if(f.hunted&&(f.hunted.hp<=0||f.hunted.y<-900)){f.hunted=null}
    // the Hurricanes fire at what is in front of them
    if(f.kind==='hurricane'){f.gun-=dt;if(f.gun<=0){const aim=foes.some(e=>e.hp>0&&Math.abs(e.x-f.x)<40&&e.y<f.y&&e.y>0);f.gun=aim?.2:.6;if(aim)bullets.push({x:f.x,y:f.y-26,friend:true})}}
  }
  // enemy fire meets the friends too
  for(const s of shots){if(s.gone||!s.atFriend)continue;for(const f of friends){if(f.hp<=0)continue;if(Math.abs(s.x-f.x)<20&&Math.abs(s.y-f.y)<16){s.gone=true;s.y=-999;f.hp--;f.flash=.15;if(f.hp<=0)loseFriend(f);break}}}
  huntClock-=dt;if(huntClock<=0&&friendsUp().length){huntClock=stage===STAGE_303A?rand(8,11):rand(6,9);spawnHunter()}
}

// ---------- the endings: the Bf 110 circle (I), the raid (II)
function spawnCircle(){
  boss={x:-500,y:0,hp:100,max:100,fire:1,aircraft:false,kind:'circle303',name:'KRĄG OBRONNY BF 110',reward:9000,age:0,cx:300,cy:-120,ang:0,n:CIRCLE_N};
  const cg=newGroup(CIRCLE_N);for(let k=0;k<CIRCLE_N;k++)foes.push({role:'circler',group:cg,slot:k,x:300,y:-200,hp:14,age:0,fire:Infinity,speed:0,gun:rand(1,2.4),heading:0,move:circleMove,sprite:'bf110'});
  planesSent+=CIRCLE_N;label(300,330,'KRĄG OBRONNY BF 110 · ROZBIJ GO');sound(120,.6,'sawtooth');
}
function circleMove(e,dt){
  const b=boss&&boss.kind==='circle303'?boss:null;if(!b){e.y+=120*dt;return}
  const a=b.ang+e.slot*Math.PI*2/CIRCLE_N,r=120;e.x=b.cx+Math.cos(a)*r;e.y=b.cy+Math.sin(a)*r*.62;e.heading=a+Math.PI;
  e.gun-=dt;if(e.gun<=0&&e.y>40){e.gun=rand(1.6,2.6);const g=Math.atan2(player.y-e.y,player.x-e.x);shots.push({x:e.x,y:e.y,vx:Math.cos(g)*170,vy:Math.sin(g)*170})}
}
function tickCircle(b,dt){
  b.age+=dt;b.ang+=dt*.75;b.cy=Math.min(250,b.cy+dt*60);b.cx=300+Math.sin(b.age*.35)*90;
  const left=foes.filter(e=>e.role==='circler'&&e.hp>0&&e.y>-900).length;b.hp=100*left/CIRCLE_N;
  if(!left)endMission(b,'KRĄG ROZBITY');
}
function spawnRaid303(){
  boss={x:-500,y:0,hp:100,max:100,fire:1,aircraft:false,kind:'raid303',name:'WYPRAWA NAD KENTEM',reward:9000,age:0,sent:0,clock:.5};
  label(300,330,'DORNIERY NAD KENTEM · OSŁANIAJ KOLEGÓW');sound(120,.6,'sawtooth');
}
function raidMove(e,dt){
  e.y+=e.v*dt;e.x=e.base+Math.sin(e.age*.6+e.phase)*16;
  e.gun-=dt;if(e.gun<=0&&e.y>40&&e.y<700){e.gun=rand(1.3,2);const tg=Math.random()<.5&&friendsUp().length?friendsUp()[0]:player,g=Math.atan2(tg.y-e.y,tg.x-e.x);shots.push({x:e.x,y:e.y+14,vx:Math.cos(g)*160,vy:Math.sin(g)*160,atFriend:tg!==player})}
  if(e.y>830){e.hp=0;e.y=-999}
}
function tickRaid303(b,dt){
  b.age+=dt;b.clock-=dt;
  if(b.sent<RAID_303&&b.clock<=0){b.clock=6;const x=rand(160,440),vg=newGroup(3);for(const [dx,dy] of LD_VIC){foes.push({role:'do17',raid303:true,group:vg,x:x+dx,base:x+dx,y:-70+dy,hp:LD_DO_HP,age:0,fire:Infinity,speed:0,v:50,phase:rand(0,6),gun:rand(1,2),move:raidMove})}b.sent+=3;planesSent+=3}
  const alive=foes.filter(e=>e.raid303&&e.hp>0&&e.y>-900).length,done=b.sent-alive;b.hp=Math.max(0,100*(1-done/RAID_303));
  if(b.sent>=RAID_303&&!alive)endMission(b,'WYPRAWA ROZBITA');
}
function endMission(b,what){
  const up=friendsUp().length,bonus=up*FRIEND_BONUS;score+=b.reward+bonus;boss=null;hazards=[];shots=[];
  for(const e of foes)if(e.role==='hunter'){e.target=null}
  finale={phase:'tally',age:0,rows:tallyRows().concat([[(stage===STAGE_303A?'BLENHEIMY CAŁE ×':'KOLEDZY W POWIETRZU ×')+up,bonus],['URATOWANI ×'+friendsSaved,0]])};
  label(300,200,what+' +'+b.reward);label(300,230,up?(stage===STAGE_303A?'BLENHEIMY OSŁONIĘTE +':'KOLEDZY CALI +')+bonus:'NIKT NIE WRÓCIŁ','#a7e0b0');
}

// ---------- hooks
const d3Stage=startStage;
startStage=function(n){
  d3Stage(n);if(n!==STAGE_303A&&n!==STAGE_303B){friends=[];return}
  placeFriends(n);
  label(300,520,'HAWKER HURRICANE · DYWIZJON 303');
  statusEl.textContent=n===STAGE_303A?'30 VIII 1940 · Lot ćwiczebny z Blenheimami — osłoń je przed Bf 110':'6 IX 1940 · Messerschmitty siadają kolegom na ogon — czerwony krąg to kolega w opałach';
};
const d3Start=start;
start=function(){friends=[];d3Start()};
const d3Update=update;
update=function(dt){
  d3Update(dt);if(!is303()||state!=='play'||paused||(typeof briefing!=='undefined'&&briefing))return;
  if(!(typeof finale!=='undefined'&&finale))friendsTick(dt);
};
const d3Down=downFoe;
downFoe=function(e){d3Down(e);
  if(e.role==='hunter'&&e.target&&e.target.hp>0){friendsSaved++;score+=HUNT_SAVE*(double>0?2:1);label(e.x,e.y,stage===STAGE_303A?'BLENHEIM URATOWANY +'+HUNT_SAVE:'KOLEGA URATOWANY +'+HUNT_SAVE,'#a7e0b0');e.target.hunted=null}
  if(e.role==='circler'){score+=600;label(e.x,e.y,'BF 110 +600','#ffba70')}
  if(e.raid303){score+=400;label(e.x,e.y,'DORNIER +400','#ffba70')}};
const d3Boss=spawnBoss,d3Tick=tickBoss,d3Battery=drawBattery;
spawnBoss=function(){if(stage===STAGE_303A)spawnCircle();else if(stage===STAGE_303B)spawnRaid303();else d3Boss()};
tickBoss=function(b,dt){if(b.kind==='circle303')tickCircle(b,dt);else if(b.kind==='raid303')tickRaid303(b,dt);else d3Tick(b,dt)};
drawBattery=function(b){if(b.kind!=='circle303'&&b.kind!=='raid303')d3Battery(b)};
const d3DrawFoe=drawFoe;
drawFoe=function(e){
  if(e.role==='hunter'||e.role==='circler'){const b=bakedFor(e.sprite||'foe');if(b){drawBaked(b,e.x,e.y,e.heading,{flash:e.flash>0?.75:0,shadow:[12,18],prop:e.sprite==='bf110'?0:9});return}}
  if(e.raid303){const b=bakedFor('do17');if(b){drawBaked(b,e.x,e.y,Math.PI,{flash:e.flash>0?.75:0,shadow:[14,20]});return}}
  d3DrawFoe(e);
};
const d3Draw=draw;
draw=function(){
  d3Draw();
  // the after-flight report covers the field: the escorted planes stay under it, not on top of the tiles
  if(!is303()||state!=='play'||!friends.length||typeof finale!=='undefined'&&finale&&finale.phase==='tally')return;
  for(const f of friends){
    if(f.hp<=0)continue;const b=bakedFor(f.kind==='blenheim'?'blenheim':'player');
    if(b)drawBaked(b,f.x,f.y,0,{scale:f.kind==='blenheim'?1.25:.9,flash:f.flash>0?.6:0,shadow:[10,15],prop:f.kind==='blenheim'?0:9});
    else{ctx.fillStyle='#cfe6ff';ctx.fillRect(f.x-14,f.y-3,28,6)}
    // health and the warning ring
    ctx.save();ctx.fillStyle='#0c1713aa';ctx.fillRect(f.x-16,f.y+26,32,4);ctx.fillStyle=f.hp>2?'#83ba8c':'#dc7957';ctx.fillRect(f.x-16,f.y+26,32*f.hp/FRIEND_HP,4);
    if(f.hunted&&f.hunted.hp>0){const p=.5+.5*Math.sin(t*9);ctx.strokeStyle='#ff5a3c';ctx.globalAlpha=.5+.5*p;ctx.lineWidth=2.5;ctx.setLineDash&&ctx.setLineDash([6,5]);ctx.beginPath();ctx.arc(f.x,f.y,34+4*p,0,7);ctx.stroke();ctx.setLineDash&&ctx.setLineDash([]);
      ctx.globalAlpha=1;ctx.fillStyle='#ff5a3c';ctx.font='bold 16px Georgia';ctx.textAlign='center';ctx.fillText('!',f.x,f.y-38)}
    ctx.restore();
  }
  ctx.save();ctx.textAlign='right';ctx.font='10px monospace';ctx.fillStyle=friendsLost?'#f0a27d':'#a7e0b0';
  ctx.fillText((stage===STAGE_303A?'BLENHEIMY: ':'KOLEDZY: ')+friendsUp().length+' / 3',584,boss?152:138);ctx.restore();
};
