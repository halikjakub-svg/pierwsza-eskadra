'use strict';
// Alternative playable direction. Placements and combat remain game abstractions.
currentBattle.balance.bossHealth=80;
currentBattle.balance.bombDamage=20;
currentBattle.balance.weakpointDamage=20;
spawnWave=function(){
  const id=++wave;groups[id]={remaining:1,missed:false};
  const x=wave%2?170:430;
  foes.push({x,base:x,y:-60,hp:2,age:0,fire:Infinity,group:id,speed:83});
  nextWave=t+13;
};
const previewPlane=plane;
plane=function(x,y,enemy=false){
  if(!enemy){previewPlane(x,y,false);return}
  // Schematic Morane G: low monoplane wing, wire bracing, Russian roundels.
  ctx.save();ctx.translate(x,y);ctx.rotate(Math.PI);
  ellipseDetail(7,11,29,13,'#0003');
  ctx.fillStyle='#b49b70';ctx.beginPath();ctx.moveTo(-4,-23);ctx.lineTo(4,-23);ctx.lineTo(2,27);ctx.lineTo(-2,27);ctx.closePath();ctx.fill();
  ctx.fillStyle='#d5c9a5';ctx.fillRect(-29,-9,58,11);ctx.fillRect(-12,21,24,7);
  ctx.strokeStyle='#66553c';ctx.lineWidth=.6;
  for(let xx=-25;xx<28;xx+=5){ctx.beginPath();ctx.moveTo(xx,-8);ctx.lineTo(xx,1);ctx.stroke()}
  for(const xx of [-23,23]){ctx.beginPath();ctx.moveTo(0,-16);ctx.lineTo(xx,0);ctx.lineTo(0,16);ctx.stroke();for(const [r,c]of [[4.5,'#b04b3d'],[3.1,'#335477'],[1.6,'#eee8d7']])ellipseDetail(xx,-3,r,r,c)}
  ellipseDetail(0,6,3,4,'#352f25');ellipseDetail(0,-23,14,1.4,'#e4d7b677');ctx.restore();
};
const previewUpdate=update;
update=function(dt){
  // Existing shared loop handles movement, pickups and bombing.
  const existing=boss;
  if(existing&&!existing.aircraft)hazardClock=Infinity;
  previewUpdate(dt);
  if(boss&&!boss.previewBattery){
    boss.aircraft=false;boss.previewBattery=true;boss.x=300;boss.y=168;
    boss.ai=null;ammo=Math.max(ammo,6);hazards=[];hazardClock=Infinity;
    texts=texts.filter(tx=>!tx.s.includes('MORANE'));
    label(300,250,'WZGÓRZE 357 · BATERIA ROSYJSKA');
  }
};
const previewBossTick=tickBoss;
tickBoss=function(b,dt){
  if(!b.previewBattery){previewBossTick(b,dt);return}
  b.y=168;b.flash=Math.max(0,(b.flash||0)-dt);
  // Field guns fire towards the ground battle, not fans of airborne bullets.
  b.fire-=dt;if(b.fire<=0){b.flash=.2;b.fire=5;blastSound(b.x,.35)}
};
const previewBatteryDraw=drawBattery;
drawBattery=function(b){if(b.previewBattery)groundBatteryRenderer(b);else previewBatteryDraw(b)};
const previewDraw=draw;
draw=function(){previewDraw();if(state==='play'&&!paused){
  if(boss){ctx.fillStyle='#101913f2';ctx.fillRect(60,90,480,19);ctx.fillStyle='#ead8b0';ctx.font='bold 11px monospace';ctx.textAlign='left';ctx.fillText('BATERIA ROSYJSKA · WZGÓRZE 357',72,104);ctx.textAlign='right';ctx.fillText(Math.ceil(clamp(boss.hp/boss.max,0,1)*100)+'%',528,104)}
  ctx.fillStyle='#101913dc';ctx.fillRect(125,730,350,21);ctx.fillStyle='#d9c79e';ctx.font='10px monospace';ctx.textAlign='center';ctx.fillText('PODGLĄD · OSTRZAŁ ALBATROSA UMOWNY',300,744);
}};
document.querySelector('#status').textContent='Podgląd historyczny · rzadkie przeloty · finał naziemny';
