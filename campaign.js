'use strict';
// Campaign layer, loaded last: stage flow, stage II over the San with the
// Ilya Muromets, parachute pickups, one consistent HUD and stage title cards.
// The San encounter and all placements are arcade fiction, not a documented sortie.

let stage=1,stageCard=0,escortsSent=0;
const STAGE_INFO={
  1:{roman:'I',title:'GORLICE',date:'2 MAJA 1915',sub:'DOLINA ROPY · WZGÓRZE 357'},
  2:{roman:'II',title:'NAD SANEM',date:'3 CZERWCA 1915',sub:'TWIERDZA PRZEMYŚL · MOST NA SANIE'}
};

// ---------- stage II scenery
const sanScene={image:new Image(),ready:false,height:2700,speed:(2700-H)/45};
sanScene.image.onload=()=>{sanScene.height=900*sanScene.image.naturalHeight/sanScene.image.naturalWidth;sanScene.speed=Math.max(0,(sanScene.height-H)/45);sanScene.ready=true};
sanScene.image.onerror=()=>{sanScene.ready=false};
lazyScene(sanScene,'assets/san-valley-v1.jpg');
function drawStageTerrain(){if(stage!==2)return false;sanScene.load();if(!sanScene.ready)return false;ctx.drawImage(sanScene.image,-150,H-sanScene.height+Math.min(t,45)*sanScene.speed,900,sanScene.height);return true}
function stageScrollSpeed(){return stage===2&&sanScene.ready?sanScene.speed:battlefieldSpeed}
const gorliceZone=zoneInfo;
zoneInfo=function(){
  if(state!=='play')return [-99,'',''];
  if(stage!==2)return gorliceZone();
  return t<15?[0,'DOLINA SANU','POŚCIG · CZERWIEC 1915']:t<34?[15,'FORT TWIERDZY PRZEMYŚL','RUINY PIERŚCIENIA FORTÓW']:[34,'SAN · MOST KOLEJOWY','SCENERIA INSPIROWANA TERENEM'];
};

// ---------- stage flow
function startStage(n){
  stage=n;currentBattle=battles[n-1];t=0;bullets=[];foes=[];shots=[];items=[];texts=[];groups={};wave=0;nextWave=4;boss=null;bossSpawned=false;
  ground=[];dropped=[];hazards=[];blastRings=[];groundClock=5;hazardClock=2;wrecks=[];craters=[];kills=planesSent=balloonsSent=escortsSent=0;
  loops=3;ammo=Math.min(BOMB_MAX,ammo+3);player.x=300;player.y=680;invul=2;stageCard=4;
}
function advanceStage(){if(stage>=battles.length)return false;startStage(stage+1);return true}
const campaignStart=start;
start=function(){const before=credits;campaignStart();if(credits<before){stage=1;currentBattle=battles[0];stageCard=4;escortsSent=0}};
const campaignSpawn=spawnWave;
spawnWave=function(){
  const first=foes.length;campaignSpawn();if(stage!==2)return;
  // The pursuit is flown against a more alert enemy.
  for(const e of foes.slice(first)){e.speed*=1.12;e.fire=Math.max(.7,e.fire*.75)}nextWave=t+3.5;
};

// ---------- Ilya Muromets: four engines to knock out, gunners, escorts
// Drawn at 1.25x true scale so the engines are separate targets.
const MUROMETS_SPAN=aircraftPixelSpan('ilya-muromets')*1.25,murometsImage=new Image();
let murometsSprite=null;
murometsImage.onload=()=>{murometsSprite={image:murometsImage,x:0,y:0,w:murometsImage.naturalWidth,h:murometsImage.naturalHeight}};
murometsImage.onerror=()=>{murometsSprite=null};
murometsImage.src=aircraftCatalog['ilya-muromets'].art;
spriteSources.muromets=()=>[murometsSprite,MUROMETS_SPAN];
// Engine offsets measured on the sprite (fractions of span), mirrored because the bomber flies down the screen.
const ENGINE_X=[-.2007,-.1006,.103,.2017].map(f=>-f*MUROMETS_SPAN),ENGINE_Y=.034*MUROMETS_SPAN,ENGINE_HP=40;
const campaignBoss=spawnBoss;
spawnBoss=function(){
  if(stage!==2){campaignBoss();return}
  const hpTotal=currentBattle.balance.bossHealth;
  boss={x:300,y:-130,hp:hpTotal,max:hpTotal,fire:1,aircraft:true,kind:'muromets',name:'ILJA MUROMIEC',sprite:'muromets',reward:10000,downLabel:'ILJA MUROMIEC ZESTRZELONY',fallTime:3.6,
    engines:ENGINE_X.map(dx=>({dx,dy:ENGINE_Y,hp:ENGINE_HP,flash:0,smoke:0})),gunClock:1.6,gunSide:1,burst:0,burstClock:0,fanClock:3.6,escortClock:8,drone:0,flightAge:0};
  label(300,250,'ILJA MUROMIEC · OLBRZYM NAD SANEM');sound(120,.6,'sawtooth');
};
function spawnEscorts(){
  const id='escort'+(++escortsSent);groups[id]={remaining:2,missed:false};planesSent+=2;
  for(const x of [95,505])foes.push({x,base:x,y:-50,hp:2,age:0,fire:rand(1,2),group:id,speed:98});
}
function murometsHits(b){
  for(const s of bullets){if(s.y<-20)continue;
    for(const e of b.engines){if(e.hp<=0||Math.abs(s.x-(b.x+e.dx))>8.5||Math.abs(s.y-(b.y+e.dy))>14)continue;
      hitSpark(s.x,s.y);s.y=-100;e.hp--;e.flash=.08;b.hp--;
      if(e.hp<=0){const ex=b.x+e.dx,ey=b.y+e.dy;burst(ex,ey,45);score+=1000*(double>0?2:1);label(ex,ey+34,'SILNIK ZNISZCZONY +1000','#ffba70');b.hp-=40;item(ex,ey+24,b.engines.filter(o=>o.hp<=0).length%2?'ammo':'repair')}
      break}}
  if(b.hp<=0||b.engines.every(e=>e.hp<=0)){b.hp=0;bossDown()}
}
function tickMuromets(b,dt){
  b.flightAge+=dt;b.hit=Math.max(0,(b.hit||0)-dt);b.flash=Math.max(0,(b.flash||0)-dt);
  for(const e of b.engines){e.flash=Math.max(0,e.flash-dt);if(e.hp<=0){e.smoke-=dt;if(e.smoke<=0){e.smoke=.07;smokePuff(b.x+e.dx,b.y+e.dy-8,6,1.5,.5)}}}
  b.drone-=dt;if(b.drone<=0){b.drone=.9;noiseVoice({duration:1.3,volume:.05,frequency:150,pan:clamp(b.x/300-1,-1,1),rate:.45})}
  if(!b.inPosition){b.y=Math.min(205,b.y+38*dt);if(b.y>=205)b.inPosition=true;return}
  const dead=b.engines.filter(e=>e.hp<=0).length,pace=40+dead*9,rate=1+dead*.18;
  b.y=205+Math.sin(b.flightAge*.5)*16;
  const target=clamp(300+Math.sin(b.flightAge*.42)*150+(player.x-300)*.1,115,485);b.x+=clamp(target-b.x,-pace*dt,pace*dt);
  const live=()=>shots.filter(s=>s.battery).length;
  // Waist gunners: short aimed bursts, alternating sides.
  b.gunClock-=dt*rate;if(b.gunClock<=0){b.gunSide=-b.gunSide;b.burst=3;b.burstClock=0;b.gunClock=1.75}
  if(b.burst>0){b.burstClock-=dt;if(b.burstClock<=0){b.burst--;b.burstClock=.12;
    if(live()<12){const ox=b.x+b.gunSide*11,oy=b.y+26,a=Math.atan2(player.y-oy,player.x-ox)+rand(-.05,.05);shots.push({x:ox,y:oy,vx:Math.cos(a)*170,vy:Math.sin(a)*170,battery:true});b.flash=.08;b.flashX=b.gunSide*11}}}
  // Nose gunner: a slow fan, announced by a glint a moment earlier.
  b.fanClock-=dt*rate;
  if(b.fanClock<=0){b.fanClock=4.6;if(live()<=6)for(let i=-3;i<=3;i++)shots.push({x:b.x,y:b.y+44,vx:Math.sin(i*.22)*125,vy:Math.cos(i*.22)*125,battery:true})}
  b.escortClock-=dt;if(b.escortClock<=0&&foes.length<3){b.escortClock=11;spawnEscorts()}
}
function drawMuromets(b){
  const sprite=bakedFor('muromets'),rot=Math.PI+Math.sin(b.flightAge*.5)*.03;
  if(sprite)drawBaked(sprite,b.x,b.y,rot,{flash:b.hit>0?.4:0,shadow:[24,36]});
  else{ctx.fillStyle='#ded0a7';ctx.fillRect(b.x-MUROMETS_SPAN/2,b.y-8,MUROMETS_SPAN,22);ctx.fillStyle='#aa8051';ctx.fillRect(b.x-6,b.y-52,12,104)}
  for(const e of b.engines){const x=b.x+e.dx,y=b.y+e.dy;
    if(e.hp>0){ctx.fillStyle='#e7d2a230';ctx.beginPath();ctx.ellipse(x,y+7,8.5,1.8,0,0,7);ctx.fill();if(e.flash>0)drawBlob(BLOB.flash,x,y,9,.8,true)}
    else{drawBlob(BLOB.smoke,x,y,11,.85);drawBlob(BLOB.fire,x,y+2,6+Math.sin(t*38+e.dx)*1.6,.9,true)}}
  if(b.flash>0)drawBlob(BLOB.flash,b.x+(b.flashX||0),b.y+27,7,.9,true);
  if(b.inPosition&&b.fanClock<.7)drawBlob(BLOB.flash,b.x,b.y+44,5+(.7-b.fanClock)*9,.7,true);
}
const campaignTickBoss=tickBoss;
tickBoss=function(b,dt){if(b.kind==='muromets')tickMuromets(b,dt);else campaignTickBoss(b,dt)};
const campaignBattery=drawBattery;
drawBattery=function(b){if(b.kind==='muromets')drawMuromets(b);else campaignBattery(b)};
const campaignUpdate=update;
update=function(dt){
  stageCard=Math.max(0,stageCard-dt);
  if(boss&&boss.kind==='muromets'&&state==='play')murometsHits(boss);
  campaignUpdate(dt);
};

// ---------- pickups come down under small parachutes; boss charges read as falling bombs
const ITEM_STYLE={repair:['#2f5a3d','#d7efce'],ammo:['#5d4a26','#f3d38c'],rapid:['#6d3a25','#ffd9a0'],double:['#3a4066','#e1e5ff'],shield:['#245a57','#cdf5ec']};
function drawItem(i){
  const x=i.x+Math.sin(t*2.2+i.x)*2,y=i.y,[bg,fg]=ITEM_STYLE[i.type]||ITEM_STYLE.ammo;
  ctx.save();if(i.life<3&&Math.floor(i.life*8)%2)ctx.globalAlpha=.45;
  ellipseDetail(i.x+11,i.y+16,15,11,'#0c140e3d');
  for(let k=0;k<10;k++){ctx.fillStyle=k%2?'#ece2c4':'#cfc29a';ctx.beginPath();ctx.moveTo(x,y);ctx.arc(x,y,17,k*.6283,(k+1)*.6283+.02);ctx.closePath();ctx.fill()}
  ctx.strokeStyle='#7d704e';ctx.lineWidth=1;ctx.beginPath();ctx.arc(x,y,17,0,7);ctx.stroke();
  ellipseDetail(x,y,9.5,9.5,bg);ctx.strokeStyle=fg;ctx.lineWidth=1.2;ctx.beginPath();ctx.arc(x,y,9.5,0,7);ctx.stroke();ctx.fillStyle=fg;ctx.strokeStyle=fg;
  if(i.type==='repair'){ctx.fillRect(x-5.5,y-1.8,11,3.6);ctx.fillRect(x-1.8,y-5.5,3.6,11)}
  else if(i.type==='ammo'){ctx.beginPath();ctx.ellipse(x,y+.5,2.8,5.2,0,0,7);ctx.fill();ctx.fillRect(x-4,y-6.5,8,1.8)}
  else if(i.type==='rapid'){ctx.lineWidth=1.8;ctx.lineCap='round';for(const dy of [-1.5,3.5]){ctx.beginPath();ctx.moveTo(x-4,y+dy);ctx.lineTo(x,y+dy-4);ctx.lineTo(x+4,y+dy);ctx.stroke()}}
  else{ctx.font='bold 11px Georgia';ctx.textAlign='center';ctx.fillText(i.type==='double'?'×2':'★',x,y+4)}
  ctx.restore();
}
function drawHazard(h){
  ctx.save();ctx.translate(h.x,h.y);ellipseDetail(10,14,6,10,'#0c140e40');ellipseDetail(0,0,5.5,12,'#2c322b');ellipseDetail(-1.5,-2,2,7,'#5c6452');
  ctx.fillStyle='#3b4038';ctx.fillRect(-7,-14,14,3);ctx.fillRect(-1,-18,2,8);
  ctx.strokeStyle='#ffbd69';ctx.globalAlpha=.45+.35*Math.sin(t*8);ctx.lineWidth=1.3;ctx.beginPath();ctx.arc(0,0,17,0,7);ctx.stroke();ctx.restore();
}

// ---------- presentation: attract scroll, vignette, stage card, single HUD
function drawHud(){
  const info=STAGE_INFO[stage]||STAGE_INFO[1];
  const clear=clearHud();ctx.save();
  if(clear){const g=ctx.createLinearGradient(0,0,0,96);g.addColorStop(0,'rgba(10,18,14,.62)');g.addColorStop(.75,'rgba(10,18,14,.42)');g.addColorStop(1,'rgba(10,18,14,0)');ctx.fillStyle=g;ctx.fillRect(0,0,W,96);ctx.shadowColor='#000';ctx.shadowBlur=8}
  else{ctx.fillStyle='#0f1a14';ctx.fillRect(0,0,W,86);ctx.fillStyle='#b69a5a66';ctx.fillRect(0,85,W,1);ctx.fillStyle='#b69a5a22';ctx.fillRect(0,51,W,1)}
  ctx.textAlign='left';ctx.fillStyle='#b6a274';ctx.font='10px monospace';ctx.fillText('ETAP '+info.roman+' · '+info.date,16,18);
  ctx.fillStyle='#e8d8ae';ctx.font='bold 19px Georgia';ctx.fillText(info.title,16,41,226);
  ctx.textAlign='center';ctx.fillStyle='#8e9b84';ctx.font='10px monospace';ctx.fillText('WYNIK',300,18);
  ctx.fillStyle='#ffe09a';ctx.font='bold 24px monospace';ctx.fillText(String(score).padStart(7,'0'),300,43);
  ctx.textAlign='right';ctx.fillStyle='#8e9b84';ctx.font='10px monospace';ctx.fillText('KREDYTY '+credits,584,18);
  // on a computer the lives stand in the left panel beside the game, so the bar leaves them out
  const sidePanels=typeof document!=='undefined'&&document.body&&document.body.classList&&document.body.classList.contains('dfly');
  const icon=sidePanels?null:bakedFor('player');
  if(sidePanels){}else if(icon)for(let i=0;i<Math.max(0,hp);i++)drawBaked(icon,572-i*27,35,0,{scale:.34,shadow:false});
  else{ctx.fillStyle='#e8d8ae';ctx.font='bold 14px Georgia';ctx.fillText('ŻYCIA '+Math.max(0,hp),584,41)}
  ctx.textAlign='left';ctx.font='10px monospace';ctx.fillStyle='#b6a274';ctx.fillText('KADŁUB',16,72);
  ctx.fillStyle='#27312a';ctx.beginPath();ctx.roundRect(66,63,150,10,3);ctx.fill();
  if(hull>0){ctx.fillStyle=hull>60?'#83ba8c':hull>30?'#d9b866':'#dc7957';ctx.beginPath();ctx.roundRect(67,64,148*hull/100,8,2);ctx.fill()}
  ctx.fillStyle='#e4d6b1';ctx.fillText(hull+'%',224,72);
  ctx.fillStyle='#b6a274';ctx.fillText('MOC',272,72);for(let i=0;i<3;i++){ctx.fillStyle=i<weaponPower?'#e4bc6c':'#333d30';ctx.beginPath();ctx.roundRect(300+i*22,63,18,10,2);ctx.fill()}
  ctx.fillStyle='#b6a274';ctx.fillText('TARCZA',384,72);ctx.strokeStyle=shield>0?'#9ed7d0':'#56635a';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(436,68,5,0,7);ctx.stroke();if(shield>0)ellipseDetail(436,68,3,3,'#9ed7d0');
  ctx.textAlign='right';ctx.fillStyle='#ffe09a';ctx.fillText([rapid>0?'» '+Math.ceil(rapid)+'s':'',double>0?'×2 '+Math.ceil(double)+'s':''].filter(Boolean).join('   '),584,72);ctx.restore();
}
const campaignDraw=draw;
draw=function(){
  // Title screen: the valley drifts slowly behind the panel.
  if(state==='title'){const real=t;t=22+Math.sin(performance.now()/11000)*20;try{campaignDraw()}finally{t=real}return}
  campaignDraw();if(state!=='play'||paused)return;
  const shade=ctx.createRadialGradient?.(300,430,280,300,430,560);if(shade){shade.addColorStop(0,'#0a100c00');shade.addColorStop(1,'#0a100c66');ctx.fillStyle=shade;ctx.fillRect(0,fieldTop(),W,800-fieldTop())}
  if(stageCard>0){const info=STAGE_INFO[stage]||STAGE_INFO[1];ctx.globalAlpha=clamp(Math.min((4-stageCard)/.5,stageCard/.8),0,1);
    ctx.fillStyle='#0c1713c4';ctx.fillRect(0,296,W,128);ctx.fillStyle='#b69a5a';ctx.fillRect(170,310,260,1);ctx.fillRect(170,410,260,1);
    centerText('ETAP '+info.roman+' · '+info.date,336,13,'#c9b680');centerText(info.title,377,34,'#f0deaa');centerText(info.sub,400,11,'#9fae96');ctx.globalAlpha=1}
  if(!clearHud())drawHud(); // the clear bar is drawn last of all, in desktop.js
};
statusEl.textContent='Etap I: Gorlice · Etap II: nad Sanem';
