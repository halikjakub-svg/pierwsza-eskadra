'use strict';
// Playable interpretation of the defence of Lwow; no claim to a specific sortie.
aircraftCatalog.balilla={name:'Ansaldo A.1 Balilla',wingspanMeters:7.68,lengthMeters:6.84,service:'Poland',verification:'Schematic drawing; generic Polish markings, not an identified serial'};
battles.push({id:'lwow-1920',date:'1920-08',player:'balilla',boss:'ground-position',finale:'Przeprawa na przedpolach Lwowa',bossEntrySeconds:48,balance:{bossHealth:180,bombDamage:24,weakpointDamage:16,targetBossSeconds:[25,35]}});
STAGE_INFO[3]={roman:'III',title:'LWÓW 1920',date:'SIERPIEŃ 1920',sub:'7. ESKADRA KOŚCIUSZKOWSKA · ANSALDO BALILLA'};

// A distinct, reusable plan-view sprite. Drawn large, baked once by the shared renderer.
const balillaSheet=sheet(300,280),bc=balillaSheet.getContext('2d');
bc.translate(150,140);bc.scale(3.5,3.5);
bc.fillStyle='#956b40';bc.beginPath();bc.moveTo(-5,-33);bc.lineTo(5,-33);bc.lineTo(7,-8);bc.lineTo(2,30);bc.lineTo(-2,30);bc.lineTo(-7,-8);bc.closePath();bc.fill();
for(const [width,y]of [[66,-12],[58,1],[25,25]]){bc.fillStyle='#c9b181';bc.strokeStyle='#725537';bc.lineWidth=.6;bc.beginPath();bc.roundRect(-width/2,y,width,8,2);bc.fill();bc.stroke();for(let x=-width/2+3;x<width/2;x+=4){bc.beginPath();bc.moveTo(x,y+1);bc.lineTo(x,y+7);bc.stroke()}}
bc.strokeStyle='#68513b';for(const x of [-23,23]){bc.beginPath();bc.moveTo(x,-11);bc.lineTo(-x,7);bc.moveTo(x,-11);bc.lineTo(x,7);bc.stroke()}
bc.fillStyle='#aaa995';bc.fillRect(-5,-32,10,17);bc.fillStyle='#35382c';bc.fillRect(-3,-29,6,12);bc.fillStyle='#332f24';bc.beginPath();bc.ellipse(0,8,3,5,0,0,7);bc.fill();
bc.fillStyle='#dbc298';bc.fillRect(-13,-35,26,2);bc.fillStyle='#865b39';bc.fillRect(-1,23,2,13);
for(const x of [-26,26]){bc.fillStyle='#eee4ca';bc.fillRect(x-4,-12,8,8);bc.fillStyle='#a53b32';bc.fillRect(x-4,-12,4,4);bc.fillRect(x,-8,4,4)}
const balillaSprite={image:balillaSheet,x:0,y:0,w:300,h:280},oldPlayerSource=spriteSources.player;
spriteSources.player=()=>stage===3?[balillaSprite,66]:oldPlayerSource();

// Deterministic scenery inspired by the region, not a reconstruction of a map.
const lwowMap=sheet(600,2800),lg=lwowMap.getContext('2d');
lg.fillStyle='#6c7850';lg.fillRect(0,0,600,2800);
for(let y=0;y<2800;y+=140)for(let x=0;x<600;x+=100){lg.fillStyle=['#a69b64','#7d8855','#657a4b','#b0a16b'][(x/100+y/140)%4];lg.fillRect(x+2,y+2,96,136);lg.strokeStyle='#d2bc762f';for(let i=8;i<96;i+=8){lg.beginPath();lg.moveTo(x+i,y+3);lg.lineTo(x+i,y+135);lg.stroke()}}
lg.strokeStyle='#b9a17a';lg.lineWidth=28;lg.beginPath();lg.moveTo(290,2800);lg.bezierCurveTo(450,2000,180,1200,310,0);lg.stroke();
lg.strokeStyle='#5e7973';lg.lineWidth=44;lg.beginPath();lg.moveTo(0,570);lg.bezierCurveTo(170,680,360,470,600,610);lg.stroke();
lg.fillStyle='#8c7757';lg.fillRect(270,520,75,64);lg.strokeStyle='#4b4534';lg.lineWidth=2;for(let y=523;y<584;y+=6){lg.beginPath();lg.moveTo(270,y);lg.lineTo(345,y);lg.stroke()}
for(let i=0;i<34;i++){const x=50+(i*137)%500,y=800+(i*173)%1700;lg.fillStyle='#344a2e';lg.beginPath();lg.ellipse(x,y,12,17,.3,0,7);lg.fill()}
for(let i=0;i<16;i++){const x=i%2?375:210,y=1050+i*65;lg.fillStyle='#413c2e55';lg.fillRect(x+5,y+5,28,40);lg.fillStyle='#bba582';lg.fillRect(x,y,25,36);lg.fillStyle=i%3?'#76543d':'#505446';lg.fillRect(x-3,y+3,31,25)}
for(const x of [490,499]){lg.strokeStyle='#4e4c3b';lg.lineWidth=2;lg.beginPath();lg.moveTo(x,0);lg.lineTo(x,2800);lg.stroke()}lg.fillStyle='#62533c';for(let y=0;y<2800;y+=9)lg.fillRect(485,y,20,2);
const preLwowTerrain=drawStageTerrain,preLwowSpeed=stageScrollSpeed,preLwowZone=zoneInfo;
drawStageTerrain=function(){if(stage!==3)return preLwowTerrain();ctx.drawImage(lwowMap,0,H-2800+Math.min(t,48)*2000/48);return true};
stageScrollSpeed=function(){return stage===3?2000/48:preLwowSpeed()};
zoneInfo=function(){if(stage!==3)return preLwowZone();return t<16?[0,'PRZEDPOLA LWOWA','SIERPIEŃ 1920']:t<34?[16,'DROGA ZAOPATRZENIA','OSŁONA OBRONY MIASTA']:[34,'PRZEPRAWA','SCENARIUSZ INSPIROWANY HISTORIĄ']};
const preLwowStart=startStage;
startStage=function(n){preLwowStart(n);if(n===3){hull=100;weaponPower=Math.max(2,weaponPower);ammo=Math.max(8,ammo);balloonsSent=2;label(300,520,'NOWA MASZYNA · ANSALDO BALILLA')}const name=document.querySelector('h1');if(name)name.textContent=n===3?'ANSALDO BALILLA':'ALBATROS B.I'};
const preLwowWave=spawnWave;
spawnWave=function(){if(stage!==3){preLwowWave();return}nextWave=t+10};
const preLwowBoss=spawnBoss,preLwowBossTick=tickBoss,preLwowBattery=drawBattery,preLwowDown=bossDown;
spawnBoss=function(){if(stage!==3){preLwowBoss();return}boss={x:305,y:190,hp:180,max:180,aircraft:false,kind:'lwow-position',name:'OSŁONA PRZEPRAWY',fire:2,flash:0};hazardClock=Infinity;ammo=Math.max(ammo,6);label(300,270,'ZATRZYMAJ OSTRZAŁ PRZEPRAWY')};
tickBoss=function(b,dt){if(b.kind!=='lwow-position'){preLwowBossTick(b,dt);return}b.flash=Math.max(0,b.flash-dt);b.fire-=dt;if(b.fire<=0){b.fire=3;b.flash=.15;const a=Math.atan2(player.y-b.y,player.x-b.x);for(let i=0;i<3;i++)shots.push({x:b.x-40,y:b.y+20,vx:Math.cos(a+(i-1)*.04)*145,vy:Math.sin(a+(i-1)*.04)*145,ground:true,battery:true})}};
drawBattery=function(b){if(b.kind==='lwow-position')groundBatteryRenderer(b);else preLwowBattery(b)};
bossDown=function(){if(stage!==3){preLwowDown();return}burst(boss.x,boss.y,75);score+=7000;boss=null;shots=[];hazards=[];finale={phase:'tally',age:0,rows:tallyRows()};label(300,330,'PRZEPRAWA OCALONA')};
const preLwowUpdate=update;
update=function(dt){if(stage===3){hazardClock=Infinity;balloonsSent=2;const dx=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0),dy=(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0),len=Math.hypot(dx,dy)||1;if(!finale){player.x=clamp(player.x+dx/len*45*dt,25,575);player.y=clamp(player.y+dy/len*45*dt,flyTop(),flyBottom())}}preLwowUpdate(dt)};
const preLwowTarget=drawGroundTarget;
drawGroundTarget=function(g){
  if(stage!==3||g.kind!=='depot'||g.dead){preLwowTarget(g);return}
  ctx.save();ctx.translate(g.x,g.y);ellipseDetail(8,8,35,25,'#14201755');
  for(const x of [-21,20]){ctx.fillStyle='#775b38';ctx.fillRect(x-9,-14,18,31);ctx.fillStyle='#b7a077';ctx.fillRect(x-8,-12,16,24);ctx.strokeStyle='#59452d';ctx.lineWidth=1;for(let y=-10;y<12;y+=5){ctx.beginPath();ctx.moveTo(x-8,y);ctx.lineTo(x+8,y);ctx.stroke()}ctx.fillStyle='#2c3025';for(const side of [-1,1])ctx.fillRect(x+side*10-2,-7,4,22);ctx.strokeStyle='#876c45';ctx.beginPath();ctx.moveTo(x,-14);ctx.lineTo(x,-30);ctx.stroke()}
  ctx.restore();
};
statusEl.textContent='Kampania: Gorlice → San → Lwów 1920';

