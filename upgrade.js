'use strict';
// Additional terrain, aircraft details and tactical bombing layer.
const BOMB_MAX=24,BOMB_START=8;
let ground=[],dropped=[],hazards=[],blastRings=[],ammo=BOMB_START,bombCooldown=0,groundClock=1,hazardClock=2;
const originalStart=start,originalUpdate=update,originalDraw=draw,originalPlane=plane;
start=function(){originalStart();ground=[];dropped=[];hazards=[];blastRings=[];ammo=BOMB_START;bombCooldown=0;groundClock=3;hazardClock=2;};
document.querySelector('#start').onclick=()=>start();
function killBoss(damage){if(!boss)return;boss.hp-=damage;if(boss.hp<=0)bossDown()}
function detonate(x,y,radius,damageBoss=false,source='bomb'){burst(x,y,45);blastRings.push({x,y,r:5,life:.55});shots=shots.filter(s=>Math.hypot(s.x-x,s.y-y)>radius);for(const g of ground){if(!g.dead&&Math.hypot(g.x-x,g.y-y)<radius){g.dead=true;score+=400*(double>0?2:1);burst(g.x,g.y,20);item(g.x,g.y,['bunker','dugout','mg'].includes(g.kind)?'shield':'ammo');label(g.x,g.y,'CEL ZNISZCZONY +400')}}if(damageBoss&&boss&&Math.hypot(boss.x-x,boss.y-y)<190)killBoss(source==='weakpoint'?currentBattle.balance.weakpointDamage:currentBattle.balance.bombDamage)}
update=function(dt){originalUpdate(dt);if(state!=='play')return;bombCooldown-=dt;groundClock-=dt;hazardClock-=dt;
if(groundClock<=0&&t<39){ground.push({x:[155,265,430][Math.floor(rand(0,3))],y:-50,kind:['mg','depot','dugout','gun'][Math.floor(t/4.5)%4],dead:false,fire:1.6,flash:0,aim:0});groundClock=4.5}
if((keys.b||keys.shift)&&ammo>0&&bombCooldown<=0){ammo--;bombCooldown=.45;dropped.push({x:player.x,y:player.y-15,age:0});sound(100,.16,'triangle');}
for(const g of ground){g.y+=(typeof environmentDelta==='function'?environmentDelta(t,dt):65*dt);g.flash=Math.max(0,(g.flash||0)-dt);if(!g.dead&&['mg','gun','bunker'].includes(g.kind)&&g.y>90&&g.y<600){g.fire=(g.fire??1.6)-dt;g.aim=Math.atan2(player.y-g.y,player.x-g.x)-Math.PI/2;if(g.fire<=0){g.fire=g.kind==='gun'?4.8:3.8;if(shots.filter(s=>s.ground).length<9){const aim=g.aim+Math.PI/2;for(let i=0;i<(g.kind==='gun'?1:3);i++){const angle=aim+(g.kind==='gun'?0:i-1)*.07;shots.push({x:g.x,y:g.y+12,vx:Math.cos(angle)*(g.kind==='gun'?120:145),vy:Math.sin(angle)*(g.kind==='gun'?120:145),ground:true,shell:g.kind==='gun'});}g.flash=.14;}}}}
for(const b of dropped){b.age+=dt;b.y-=78*dt;if(b.age>=1&&!b.dead){b.dead=true;detonate(b.x,b.y,100,true)}}
if(boss&&boss.y>80&&hazardClock<=0){hazards.push({x:boss.x+rand(-40,40),y:boss.y+50,age:0,dead:false});hazardClock=2.8;if(!boss.warned){boss.warned=true;label(boss.x,boss.y+80,'ZESTRZEL ŁADUNEK!','#ffba70')}}
for(const h of hazards){h.y+=55*dt;h.age+=dt;for(const b of bullets){if(!h.dead&&b.y>-20&&Math.abs(b.x-h.x)<20&&Math.abs(b.y-h.y)<25){b.y=-100;h.dead=true;detonate(h.x,h.y,140,true,'weakpoint');score+=250;label(h.x,h.y,'DETONACJA +250')}}}
for(const i of items){if(i.type==='ammo'&&Math.hypot(i.x-player.x,i.y-player.y)<34){i.life=0;ammo=Math.min(BOMB_MAX,ammo+3);rapid=Math.max(rapid,7);label(i.x,i.y,'AMUNICJA +3 BOMBY');sound(900,.2,'sine')}}
for(const r of blastRings){r.life-=dt;r.r+=220*dt}blastRings=blastRings.filter(r=>r.life>0);ground=ground.filter(g=>g.y<860);dropped=dropped.filter(b=>!b.dead);hazards=hazards.filter(h=>!h.dead&&h.y<850);
};
// Preserve the base pickup handling while allowing ammunition collection before removal.
const baseItem=item;item=function(x,y,type){baseItem(x,y,type);};
plane=function(x,y,enemy=false){ctx.save();ctx.translate(x,y);if(enemy)ctx.rotate(Math.PI);ctx.fillStyle='#0003';ctx.beginPath();ctx.ellipse(7,12,32,12,0,0,7);ctx.fill();ctx.restore();originalPlane(x,y,enemy);ctx.save();ctx.translate(x,y);if(enemy)ctx.rotate(Math.PI);
ctx.lineWidth=.65;for(let xx=-25;xx<=25;xx+=5){ctx.strokeStyle='#695b3d88';ctx.beginPath();ctx.moveTo(xx,-12);ctx.lineTo(xx,-4);ctx.moveTo(xx,1);ctx.lineTo(xx,6);ctx.stroke()}
ctx.strokeStyle='#f6e5bb88';ctx.beginPath();ctx.moveTo(-27,-11);ctx.lineTo(27,-11);ctx.stroke();ctx.strokeStyle='#4b4534';for(const xx of [-19,19]){ctx.beginPath();ctx.moveTo(xx,-11);ctx.lineTo(xx,6);ctx.moveTo(xx,-10);ctx.lineTo(-xx,5);ctx.stroke()}
if(!enemy){ellipseDetail(0,-14,2,2,'#b49a7c');ellipseDetail(0,-4,2,2,'#b49a7c');ctx.fillStyle='#3b3e38';ctx.fillRect(-1,-27,2,14);ctx.fillRect(-5,9,10,4);ctx.strokeStyle='#cfb37b';ctx.beginPath();let spin=Math.sin(t*90)*16;ctx.moveTo(-spin,16);ctx.lineTo(spin,16);ctx.stroke();ellipseDetail(0,16,16,2,'#e4d3a733');}else{ctx.fillStyle='#4e5646';ctx.fillRect(-3,-22,6,9);ellipseDetail(0,-25,14,2,'#e4d3a755');}ctx.restore()};
function ellipseDetail(x,y,rx,ry,c){ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,7);ctx.fill()}
const terrain=document.createElement('canvas');terrain.width=600;terrain.height=2400;const tc=terrain.getContext('2d');
function makeTerrain(){let seed=1915;const rng=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};tc.fillStyle='#67714c';tc.fillRect(0,0,600,2400);
for(let y=0;y<2400;y+=160)for(let x=0;x<600;x+=120){tc.fillStyle=['#7b8052','#666f49','#91825b','#586c49','#727447'][Math.floor(rng()*5)];tc.fillRect(x+2,y+2,116,156);tc.strokeStyle='#b3a47733';for(let i=0;i<14;i++){tc.beginPath();tc.moveTo(x+i*8,y+5);tc.lineTo(x+i*8+9,y+154);tc.stroke()}}
for(const [color,width,offset]of [['#b4a57b',23,375],['#454e3b',48,510],['#6b8e8b',34,510],['#c4d2bf66',2,501]]){tc.strokeStyle=color;tc.lineWidth=width;tc.beginPath();for(let y=0;y<=2400;y+=12){let x=offset+Math.sin(y/180)*25;y?tc.lineTo(x,y):tc.moveTo(x,y)}tc.stroke()}
for(let i=0;i<15000;i++){tc.fillStyle=i%2?'#d8ca9922':'#172d2422';tc.fillRect(rng()*600,rng()*2400,1+rng()*3,1+rng()*2)}
for(let side=0;side<2;side++){tc.lineJoin='round';tc.strokeStyle='#95815b';tc.lineWidth=21;tc.beginPath();for(let y=0;y<=2400;y+=18){let x=70+side*220+Math.sin(y/65)*18+(Math.floor(y/36)%2)*13;y?tc.lineTo(x,y):tc.moveTo(x,y)}tc.stroke();tc.strokeStyle='#34392b';tc.lineWidth=8;tc.stroke();for(let y=0;y<2400;y+=8){let x=70+side*220+Math.sin(y/65)*18+(Math.floor(y/36)%2)*13;tc.fillStyle='#beaa7b';tc.fillRect(x-13,y,6,5);tc.fillRect(x+8,y,6,5)}}
for(let i=0;i<130;i++){let x=rng()*350,y=rng()*2400,r=3+rng()*11;tc.fillStyle='#303c2c77';tc.beginPath();tc.ellipse(x,y,r+3,r*.75,0,0,7);tc.fill();tc.strokeStyle='#b0a07855';tc.stroke()}
for(let i=0;i<160;i++){let x=rng()*450,y=rng()*2400;tc.fillStyle='#152a2433';tc.beginPath();tc.ellipse(x+7,y+6,10,7,0,0,7);tc.fill();for(let j=0;j<4;j++){tc.fillStyle=['#344b35','#40573a','#4e603b','#5b6d42'][j];tc.beginPath();tc.arc(x+(j%2)*6,y+Math.floor(j/2)*5,5+rng()*4,0,7);tc.fill()}}
for(let i=0;i<12;i++){let x=390+(i%2)*35,y=i*193+40;tc.fillStyle='#1d282650';tc.fillRect(x+7,y+8,26,34);tc.fillStyle='#b5aa86';tc.fillRect(x,y,25,32);tc.fillStyle=i%3?'#765944':'#484b3d';tc.fillRect(x-3,y+3,31,24);tc.fillStyle='#302e27';tc.fillRect(x+12,y+5,2,20);tc.fillRect(x+2,y+28,5,4)}
for(let y=420;y<2400;y+=810){tc.fillStyle='#a79874';tc.fillRect(465,y,85,22);tc.strokeStyle='#534d3a';for(let x=465;x<550;x+=6){tc.beginPath();tc.moveTo(x,y);tc.lineTo(x,y+22);tc.stroke()}}
}makeTerrain();
background=function(){const scroll=(t*65)%2400;ctx.drawImage(terrain,0,scroll);ctx.drawImage(terrain,0,scroll-2400);
for(const g of ground){ctx.save();ctx.translate(g.x,g.y);if(g.dead){ellipseDetail(0,0,30,22,'#30342c');for(let i=0;i<6;i++)ellipseDetail(i*7-20,Math.sin(i)*10,5,3,'#9b8967');ctx.restore();continue}ctx.fillStyle='#0004';ctx.fillRect(-20,-14,51,43);ctx.fillStyle=g.kind==='bunker'?'#9b997d':'#bbab88';ctx.fillRect(-27,-22,54,44);ctx.strokeStyle='#e3c88e';ctx.lineWidth=2;ctx.strokeRect(-27,-22,54,44);ctx.fillStyle=g.kind==='bunker'?'#565b48':'#70503b';ctx.fillRect(-29,-20,58,32);ctx.fillStyle='#282f27';ctx.fillRect(-17,9,34,6);ctx.fillStyle='#f3c474';ctx.font='11px monospace';ctx.textAlign='center';ctx.fillText('CEL',0,-30);ctx.restore()}}
draw=function(){originalDraw();if(state!=='play'||paused)return;
for(const h of hazards){if(typeof drawHazard==='function'){drawHazard(h);continue}ctx.save();ctx.translate(h.x,h.y);ellipseDetail(0,0,11,17,'#333b31');ctx.strokeStyle='#ffbd69';ctx.lineWidth=2;ctx.strokeRect(-9,-12,18,24);ctx.fillStyle='#ffcd82';ctx.textAlign='center';ctx.font='bold 17px Georgia';ctx.fillText('!',0,6);ctx.restore()}
for(const b of dropped){const scale=1-b.age*.45;ellipseDetail(b.x,b.y,5*scale,11*scale,'#272e29');ctx.strokeStyle='#edcd83';ctx.lineWidth=1;ctx.beginPath();ctx.arc(b.x,b.y,22*(1-b.age)+5,0,7);ctx.stroke()}
for(const r of blastRings){ctx.globalAlpha=Math.max(0,r.life/.55)*.3;ctx.strokeStyle='#f1ead6';ctx.lineWidth=2;ctx.beginPath();ctx.arc(r.x,r.y,r.r,0,7);ctx.stroke();ctx.globalAlpha=1}
if(typeof drawItem!=='function')for(const i of items)if(i.type==='ammo'){ellipseDetail(i.x,i.y,15,15,'#d7ad59');ctx.fillStyle='#222b22';ctx.font='bold 14px monospace';ctx.textAlign='center';ctx.fillText('A',i.x,i.y+5)}
if(openField())return;
ctx.fillStyle='#142019';ctx.fillRect(0,773,600,27);ctx.fillStyle='#ead393';ctx.font='12px monospace';ctx.textAlign='left';ctx.fillText('B / SHIFT: BOMBA '+ammo+'   '+(shield>0?'TARCZA GOTOWA':'')+(rapid>0?'  SZYBKI OSTRZAŁ':''),12,791);ctx.textAlign='right';ctx.fillText(Math.floor(t)+'s',583,791)
};
canvas.addEventListener('contextmenu',e=>{e.preventDefault();keys.b=true;setTimeout(()=>keys.b=false,100)});

statusEl.textContent='Bombarduj cele naziemne: amunicja i tarcze';
