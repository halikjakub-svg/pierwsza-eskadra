'use strict';
// The 1920 campaign: Brody (stage III, armoured train) -> defence of Lwów (IV, an Ilya
// Muromets of the Red air fleet) -> the Wkra (V, three aces). Loaded after lwow-lux.js.
// Aircraft types are ones the Red Air Fleet did fly in 1920 (Nieuport 24bis, Sopwith
// 1 1/2 Strutter, SPAD VII, Ilya Muromets); every encounter, the aces and all
// placements are arcade fiction, and the stage order follows the design brief rather
// than the calendar (the Wkra fighting slightly precedes the crisis at Lwów).

const STAGE_LWOW=4,STAGE_WKRA=5;
Object.assign(aircraftCatalog,{
  'nieuport-24bis':{name:'Nieuport 24bis',wingspanMeters:8.21,lengthMeters:5.87,art:'assets/nieuport-24bis-topdown-v2.png',service:'Soviet Russia',verification:'Generated plan view of the type; plain red stars, no identified aircraft'},
  'sopwith-strutter':{name:'Sopwith 1½ Strutter',wingspanMeters:10.21,lengthMeters:7.7,art:'assets/sopwith-strutter-topdown-v2.png',service:'Soviet Russia',verification:'Generated plan view of the type; plain red stars, no identified aircraft'},
  'spad-vii':{name:'SPAD VII',wingspanMeters:7.82,lengthMeters:6.08,art:'assets/spad-vii-topdown-v2.png',service:'Soviet Russia',verification:'Generated plan view of the type; the red leader markings and the three-aircraft ace flight are invented'}
});
battles[2].id='brody-1920';battles[2].finale='Linia kolejowa pod Brodami';
battles.push(
  {id:'lwow-1920',date:'1920-08-17',player:'balilla',boss:'ilya-muromets',finale:'Rogatki Lwowa',bossEntrySeconds:45,balance:{bossHealth:380,bombDamage:10,weakpointDamage:14,targetBossSeconds:[30,45]}},
  {id:'wkra-1920',date:'1920-08-16',player:'balilla',boss:'spad-vii',finale:'Przeprawy na Wkrze',bossEntrySeconds:45,balance:{bossHealth:186,bombDamage:0,weakpointDamage:0,targetBossSeconds:[30,45]}});
STAGE_INFO[3]={roman:'III',title:'BRODY',date:'SIERPIEŃ 1920',sub:'KAMPANIA 1920 · ARMIA KONNA · POCIĄG PANCERNY'};
STAGE_INFO[4]={roman:'IV',title:'OBRONA LWOWA',date:'16–18 SIERPNIA 1920',sub:'PRZEDMIEŚCIA · BATERIE · ILJA MUROMIEC'};
STAGE_INFO[5]={roman:'V',title:'NAD WKRĄ',date:'SIERPIEŃ 1920',sub:'BITWA WARSZAWSKA · PRZEPRAWY · ESKADRA ASÓW'};
const ZONES_1920={
  3:[[0,'POLA POD BRODAMI','SIERPIEŃ 1920'],[16,'TABORY ARMII KONNEJ','LINIA ZAOPATRZENIA'],[34,'MOST KOLEJOWY','SCENERIA INSPIROWANA TERENEM']],
  4:[[0,'PRZEDPOLA LWOWA','BATERIE I OKOPY'],[16,'PRZEDMIEŚCIE','CEGIELNIA · OGRODY'],[34,'ROGATKI MIASTA','SCENERIA INSPIROWANA TERENEM']],
  5:[[0,'MAZOWSZE','PIASKI I SOSNY'],[16,'SZTAB POLOWY','NAMIOTY PRZY DWORZE'],[34,'WKRA','MOSTY PONTONOWE']]};

// ---------- painted terrain for stages IV and V (same pipeline as the San and Brody strips)
function paintedScene(src,ox,water){const s={image:new Image(),ready:false,height:2700,speed:(2700-H)/45,ox,water};
  s.image.onload=()=>{const h=900*s.image.naturalHeight/s.image.naturalWidth;if(h>H){s.height=h;s.speed=(h-H)/45}s.ready=true};
  s.image.onerror=()=>{s.ready=false;s.failed=true};return lazyScene(s,src)}
// `water` is the band of the final screen (y from, y to) that is river: emplacements are kept out of it.
// The strips are 900 wide; `ox` picks which 600 of them is on screen (Lwów: the cathedral, Wkra: both bridges).
const scenes1920={4:paintedScene('assets/lwow-city-v1.jpg',-190,null),5:paintedScene('assets/wkra-valley-v1.jpg',-90,[275,480])};
const terrain1920=drawStageTerrain,speed1920=stageScrollSpeed,zone1920=zoneInfo;
drawStageTerrain=function(){
  const s=scenes1920[stage];if(!s)return terrain1920();if(s.load)s.load();
  if(s.ready)ctx.drawImage(s.image,s.ox,H-s.height+Math.min(t,45)*s.speed,900,s.height);
  else{ctx.fillStyle=stage===STAGE_LWOW?'#6f6f58':'#7d7a55';ctx.fillRect(0,0,W,H)}
  return true;
};
stageScrollSpeed=function(){const s=scenes1920[stage];return s?(s.ready?s.speed:(2700-H)/45):speed1920()};
zoneInfo=function(){
  if(state!=='play')return [-99,'',''];
  const z=ZONES_1920[stage];if(!z)return zone1920();
  return t<16?z[0]:t<34?z[1]:z[2];
};

// ---------- aircraft of the Red Air Fleet
function artSprite(src,lazy=false){const o={sprite:null},im=new Image();let started=false,sprite=null;im.onload=()=>{sprite={image:im,x:0,y:0,w:im.naturalWidth,h:im.naturalHeight};if(!lazy)o.sprite=sprite};im.onerror=()=>{sprite=null;if(!lazy)o.sprite=null};o.load=()=>{if(!started){started=true;im.src=src}return o};if(lazy)Object.defineProperty(o,'sprite',{get(){o.load();return sprite}});else o.load();return o}
const nieuportArt=artSprite(aircraftCatalog['nieuport-24bis'].art),strutterArt=artSprite(aircraftCatalog['sopwith-strutter'].art),
  spadArt=artSprite(aircraftCatalog['spad-vii'].art),redMurometsArt=artSprite('assets/muromets-red-star-v2.png');
const foe1920=spriteSources.foe,muromets1920=spriteSources.muromets;
spriteSources.foe=()=>{
  if(stage===STAGE_LWOW&&strutterArt.sprite)return [strutterArt.sprite,aircraftPixelSpan('sopwith-strutter')];
  if((stage===3||stage===STAGE_WKRA)&&nieuportArt.sprite)return [nieuportArt.sprite,aircraftPixelSpan('nieuport-24bis')];
  return foe1920()};
spriteSources.muromets=()=>stage===STAGE_LWOW&&redMurometsArt.sprite?[redMurometsArt.sprite,MUROMETS_SPAN]:muromets1920();
const player1920=spriteSources.player;
// Stages IV and V keep the Balilla taken over at Brody.
spriteSources.player=()=>{if(stage<=3)return player1920();const real=stage;stage=3;try{return player1920()}finally{stage=real}};
spriteSources.spad=()=>spadArt.sprite?[spadArt.sprite,aircraftPixelSpan('spad-vii')]:spriteSources.foe();

// ---------- stage flow
const stage1920=startStage;
startStage=function(n){
  stage1920(n);
  if(n>3){balloonsSent=2;statusEl.textContent=n===STAGE_LWOW?'LWÓW 1920 · Baterie, Sopwithy, Ilja Muromiec':'WKRA 1920 · Przeprawy, myśliwce, eskadra asów'}
  const name=document.querySelector('h1');if(name&&n>=3)name.textContent='ANSALDO BALILLA';
};
const wave1920=spawnWave;
spawnWave=function(){
  const first=foes.length,before=wave;wave1920();if(wave===before||stage<STAGE_LWOW)return;
  const squad=foes.slice(first).filter(e=>!e.kind);
  // Lwów: two-seaters — slower and sturdier, with an observer who shoots back sooner.
  if(stage===STAGE_LWOW)for(const e of squad){e.hp+=1;e.speed*=.84;e.fire*=.8}
  // Wkra: massed fighters — fragile, fast, one wave on the heels of the last.
  else{for(const e of squad){e.hp=Math.max(2,e.hp-1);e.speed*=1.22;if(e.vy)e.vy*=1.2}nextWave=Math.min(nextWave,t+3.5)}
};

// ---------- stage IV boss: an Ilya Muromets of the Red air fleet — tougher engines and a tail gunner
const boss1920=spawnBoss,tick1920=tickBoss,battery1920=drawBattery;
spawnBoss=function(){
  if(stage===STAGE_LWOW){
    const total=currentBattle.balance.bossHealth;
    boss={x:300,y:-130,hp:total,max:total,fire:1,aircraft:true,kind:'muromets',red:true,name:'ILJA MUROMIEC',sprite:'muromets',reward:12000,downLabel:'ILJA MUROMIEC ZESTRZELONY',fallTime:3.6,
      engines:ENGINE_X.map(dx=>({dx,dy:ENGINE_Y,hp:55,flash:0,smoke:0})),gunClock:1.4,gunSide:1,burst:0,burstClock:0,fanClock:3.2,escortClock:8,drone:0,flightAge:0,tailClock:5,sweep:0,sweepTick:0,sweepDir:1};
    label(300,250,'ILJA MUROMIEC · NAD ROGATKAMI LWOWA');sound(120,.6,'sawtooth');return}
  if(stage===STAGE_WKRA){spawnAces();return}
  boss1920();
};
function tickTailGunner(b,dt){
  if(!b.inPosition)return;
  b.tailClock-=dt;
  if(b.tailClock<=0&&b.sweep<=0){b.tailClock=5.4;b.sweep=7;b.sweepTick=0;b.sweepDir=player.x<b.x?-1:1}
  if(b.sweep>0){b.sweepTick-=dt;if(b.sweepTick<=0){b.sweepTick=.09;b.sweep--;
    // The tail gunner walks his fire across the sky from one side to the other.
    const a=Math.PI/2+b.sweepDir*(3-b.sweep)*.2;if(shots.filter(s=>s.battery).length<14)shots.push({x:b.x,y:b.y-46,vx:Math.cos(a)*150,vy:Math.sin(a)*150,battery:true})}}
}

// ---------- stage V boss: three aces flying as one — line abreast, a crossing attack, a loop to re-form
const ACE_HP=62,ACE_SLOT_Y=175;
function spawnAces(){
  const total=currentBattle.balance.bossHealth;
  // The boss record sits off-screen: the base game's single hit box must not swallow rounds.
  boss={x:-500,y:0,hp:total,max:total,fire:1,aircraft:true,kind:'aces',name:'ESKADRA ASÓW',sprite:'spad',reward:15000,downLabel:'ESKADRA ASÓW ROZBITA',fallTime:2.6,age:0,mode:'enter',modeClock:2.2,cycle:0,
    planes:[0,1,2].map(i=>({slot:i,x:150+i*150,y:-70-Math.abs(i-1)*45,vx:0,vy:0,hp:ACE_HP,flash:0,rot:Math.PI,fire:1+i*.5,burst:0,burstTick:0,inv:0,smoke:0,dir:1}))};
  planesSent+=3;label(300,250,'ESKADRA ASÓW · TRZY MASZYNY, JEDEN MANEWR');sound(120,.6,'sawtooth');
}
function aceDown(b,p){
  p.hp=0;const left=b.planes.filter(o=>o.hp>0).length;
  if(!left){b.x=p.x;b.y=p.y;b.hp=0;bossDown();return}
  burst(p.x,p.y,45);score+=2000*(double>0?2:1);label(p.x,p.y,'AS ZESTRZELONY +2000','#ffba70');item(p.x,p.y,left===1?'repair':'ammo');kills++;
  wrecks.push({x:p.x,y:p.y,vx:rand(-45,45),vy:90,rot:p.rot,spin:rand(1.2,3)*(Math.random()<.5?-1:1),age:0,life:1.7,smoke:0});
  if(typeof streakKill==='function')streakKill();
}
function acesHits(b){
  for(const s of bullets){if(s.y<-20)continue;
    for(const p of b.planes){if(p.hp<=0||p.inv>0||p.y<60||Math.abs(s.x-p.x)>23||Math.abs(s.y-p.y)>20)continue;
      hitSpark(s.x,s.y);s.y=-100;p.hp--;p.flash=.08;if(p.hp<=0)aceDown(b,p);break}
    if(!boss||boss.kind!=='aces'||boss.hp<=0)return}
  b.hp=b.planes.reduce((sum,p)=>sum+Math.max(0,p.hp),0);
}
function tickAces(b,dt){
  b.age+=dt;b.modeClock-=dt;
  const alive=b.planes.filter(p=>p.hp>0),rate=1+(3-alive.length)*.3,live=()=>shots.filter(s=>s.battery).length;
  if(b.modeClock<=0){
    if(b.mode==='enter'||b.mode==='loop'){b.mode='line';b.modeClock=6/rate}
    else if(b.mode==='line'){b.mode='cross';b.modeClock=5;b.cycle++;alive.forEach((p,i)=>{p.dir=(i+b.cycle)%2?1:-1;p.role=alive.length>1&&i===Math.floor(alive.length/2)&&alive.length!==2?'dive':'sweep';p.lane=i})}
    else{b.mode='loop';b.modeClock=LOOP_TIME+.3;for(const p of alive){p.inv=LOOP_TIME;p.slot=(p.slot+1)%3}noiseVoice({duration:1,volume:.08,frequency:900,kind:'bandpass',rate:.8})}
  }
  for(const p of alive){
    p.flash=Math.max(0,p.flash-dt);p.inv=Math.max(0,p.inv-dt);
    let tx,ty,pace=230;
    if(b.mode==='cross'){
      if(p.role==='dive'){const k=1-b.modeClock/5;tx=clamp(player.x,80,520);ty=ACE_SLOT_Y+Math.sin(Math.PI*k)*250;pace=300}
      // Sweepers cross the whole screen and back, raking straight down as they go.
      else{const k=1-b.modeClock/5,phase=k<.5?k*2:2-k*2;tx=p.dir>0?60+480*phase:540-480*phase;ty=250+p.lane*55;pace=330;
        p.fire-=dt*rate;if(p.fire<=0&&p.x>50&&p.x<550){p.fire=.44;if(live()<14)shots.push({x:p.x,y:p.y+18,vx:0,vy:165,battery:true});p.muzzle=.07}}
    }else{
      tx=150+p.slot*150+Math.sin(b.age*.8+p.slot)*55;ty=ACE_SLOT_Y+Math.cos(b.age*.6+p.slot*2)*22;
      if(b.mode==='line'){p.fire-=dt*rate;if(p.fire<=0){p.fire=1.7;p.burst=2;p.burstTick=0}
        if(p.burst>0){p.burstTick-=dt;if(p.burstTick<=0){p.burstTick=.13;p.burst--;if(live()<14){const a=Math.atan2(player.y-p.y,player.x-p.x)+rand(-.05,.05);shots.push({x:p.x,y:p.y+16,vx:Math.cos(a)*170,vy:Math.sin(a)*170,battery:true});p.muzzle=.07}}}}
    }
    const dx=tx-p.x,dy=ty-p.y,dist=Math.hypot(dx,dy)||1,step=Math.min(dist,pace*dt);
    p.vx=dx/dist*step/Math.max(dt,1e-4);p.vy=dy/dist*step/Math.max(dt,1e-4);p.x+=dx/dist*step;p.y+=dy/dist*step;
    // Nose follows the flight path when moving fast, otherwise points at the player's side of the sky.
    const speed=Math.hypot(p.vx,p.vy),want=speed>90?Math.atan2(p.vx,-p.vy):Math.PI,turn=Math.atan2(Math.sin(want-p.rot),Math.cos(want-p.rot));p.rot+=turn*Math.min(1,dt*6);
    p.muzzle=Math.max(0,(p.muzzle||0)-dt);
    if(p.hp<ACE_HP*.45){p.smoke-=dt;if(p.smoke<=0){p.smoke=.08;smokePuff(p.x,p.y,5,1.2,.4)}}
    if(p.inv<=0&&evade<=0&&Math.hypot(p.x-player.x,p.y-player.y)<30)hurt();
  }
}
function drawAces(b){
  const sprite=bakedFor('spad');
  for(const p of b.planes){if(p.hp<=0)continue;
    let scale=1,sy=1,shadow=[10,15];
    if(p.inv>0){const k=1-p.inv/LOOP_TIME,lift=Math.sin(Math.PI*k);scale=1+.4*lift;sy=Math.cos(2*Math.PI*k);if(Math.abs(sy)<.12)sy=.12;shadow=[10+28*lift,15+38*lift]}
    if(sprite)drawBaked(sprite,p.x,p.y,p.rot,{flash:p.flash>0?.7:0,scale,sy,shadow,prop:9,alpha:p.inv>0?.85:1});
    else plane(p.x,p.y,true);
    if(p.muzzle>0)drawBlob(BLOB.flash,p.x-Math.sin(p.rot)*-20,p.y+Math.cos(p.rot)*-20,7,.9,true);
  }
}
tickBoss=function(b,dt){if(b.kind==='aces'){tickAces(b,dt);return}tick1920(b,dt);if(b.kind==='muromets'&&b.red&&boss===b)tickTailGunner(b,dt)};
drawBattery=function(b){
  if(b.kind==='aces'){drawAces(b);return}
  battery1920(b);
  if(b.kind==='muromets'&&b.red&&b.inPosition&&(b.sweep>0||b.tailClock<.6))drawBlob(BLOB.flash,b.x,b.y-46,b.sweep>0?8:4+(.6-b.tailClock)*9,.8,true);
};

// ---------- per-frame glue for stages IV and V
let balloon1920=false;
const update1920=update;
update=function(dt){
  if(stage>3&&state==='play'&&player){
    balloonsSent=2;
    // The Balilla's extra turn of speed, as in stage III.
    const dx=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0),dy=(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0),len=Math.hypot(dx,dy)||1;
    if(!finale){player.x=clamp(player.x+dx/len*45*dt,25,575);player.y=clamp(player.y+dy/len*45*dt,flyTop(),flyBottom())}
    if(boss&&boss.kind==='aces')acesHits(boss);
  }
  update1920(dt);
  if(stage<=3||state!=='play')return;
  // Emplacements that would come to rest in the river are placed on the near bank instead.
  const s=scenes1920[stage];
  if(s&&s.water)for(const g of ground){if(g.placed||g.kind==='tachanka')continue;g.placed=true;const rest=g.y+(45-Math.min(t,45))*stageScrollSpeed();if(rest>s.water[0]&&rest<s.water[1])g.y+=s.water[1]+25-rest}
};
statusEl.textContent='Kampanie: 1915 Gorlice · San — 1920 Brody · Lwów · Wkra';
