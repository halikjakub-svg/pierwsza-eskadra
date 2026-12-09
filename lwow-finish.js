'use strict';
// Presentation pass: period-inspired scenery, not a traced historical map.
// Everything static is painted once; only the train, smoke and combat animate.
let terrainSeed=1920;
const terrainRandom=()=>{terrainSeed=(Math.imul(terrainSeed,1664525)+1013904223)>>>0;return terrainSeed/4294967296};
const localTree=(x,y,r)=>{
  lg.fillStyle='#192e2240';lg.beginPath();lg.ellipse(x+8,y+10,r*1.1,r*.8,0,0,7);lg.fill();
  for(let i=0;i<5;i++){lg.fillStyle=['#354b2c','#465c35','#52663a','#627344','#475c32'][i];lg.beginPath();lg.ellipse(x+Math.sin(i*2.7)*r*.35,y+Math.cos(i*2.7)*r*.35,r*.65,r*.6,0,0,7);lg.fill()}
};
function villageRoof(x,y,w,h,tile=false){
  lg.fillStyle='#1d251b44';lg.fillRect(x+6,y+9,w+5,h+2);lg.fillStyle='#b9a17c';lg.fillRect(x,y,w,h);
  lg.fillStyle=tile?'#795540':'#6d6c51';lg.fillRect(x-2,y-2,w/2+2,h+4);lg.fillStyle=tile?'#98694a':'#898568';lg.fillRect(x+w/2,y-2,w/2+2,h+4);
  lg.strokeStyle=tile?'#533f32':'#625c46';lg.lineWidth=.6;for(let yy=3;yy<h;yy+=4){lg.beginPath();lg.moveTo(x,yy+y);lg.lineTo(x+w,yy+y);lg.stroke()}
  lg.fillStyle='#4d4637';lg.fillRect(x+w/2-1,y-3,2,h+6);lg.fillStyle='#aa9776';lg.fillRect(x+5,y+5,4,7);lg.fillStyle='#373c2d';lg.fillRect(x+5,y+5,4,2);
}
// Break up the flat farmland with soil flecks, furrows and irregular boundaries.
for(let i=0;i<42000;i++){const x=terrainRandom()*600,y=terrainRandom()*2800;lg.fillStyle=i%3?'#d9c99914':'#1f352314';lg.fillRect(x,y,.8+terrainRandom()*2,1+terrainRandom()*3)}
for(let i=0;i<74;i++){const y=80+i*37,x=terrainRandom()*180;lg.strokeStyle='#4c623a44';lg.lineWidth=1+terrainRandom()*2;lg.beginPath();lg.moveTo(x,y);lg.lineTo(x+65+terrainRandom()*70,y+terrainRandom()*17);lg.stroke()}
for(let i=0;i<95;i++){const y=710+terrainRandom()*1950,x=i%2?40+terrainRandom()*95:380+terrainRandom()*65;localTree(x,y,5+terrainRandom()*9)}
for(let i=0;i<12;i++){const x=i%2?352:195,y=1050+i*83;villageRoof(x,y,20+i%3*3,29+i%4*3,i%3===0);lg.strokeStyle='#b6a17b66';lg.lineWidth=4;lg.beginPath();lg.moveTo(x+12,y+20);lg.lineTo(300,y+30);lg.stroke()}
// Lineside ballast, steel rails and telegraph poles.
lg.fillStyle='#7d7a6488';lg.fillRect(478,0,33,2800);
for(let i=0;i<3500;i++){lg.fillStyle=i%2?'#b6ad8c66':'#343e2c66';lg.fillRect(479+terrainRandom()*31,terrainRandom()*2800,1.3,1.3)}
for(let y=0;y<2800;y+=9){lg.fillStyle='#554b35';lg.fillRect(484,y,21,3);lg.fillStyle='#9b8b65';lg.fillRect(485,y,19,.7)}
for(const x of [490,499]){lg.fillStyle='#333e34';lg.fillRect(x,0,2,2800);lg.fillStyle='#c2baa0';lg.fillRect(x+.7,0,.7,2800)}
for(let y=50;y<2800;y+=150){lg.fillStyle='#1d2b2255';lg.fillRect(533,y+9,4,25);lg.strokeStyle='#c4b38e';lg.lineWidth=2;lg.beginPath();lg.moveTo(522,y);lg.lineTo(522,y+17);lg.moveTo(515,y);lg.lineTo(529,y);lg.stroke();lg.fillStyle='#d3ccb0';lg.fillRect(515,y-1,2,3);lg.fillRect(527,y-1,2,3)}
// Small loading station and sidings; no modern railway infrastructure.
lg.fillStyle='#a99a78';lg.fillRect(448,1700,28,192);villageRoof(394,1740,44,74,true);
lg.fillStyle='#796444';for(let i=0;i<9;i++){lg.fillRect(453+i%2*10,1720+Math.floor(i/2)*15,8,11);lg.strokeStyle='#baa079';lg.strokeRect(453+i%2*10,1720+Math.floor(i/2)*15,8,11)}
lg.strokeStyle='#736d55';lg.lineWidth=1;lg.beginPath();lg.moveTo(462,1640);lg.lineTo(462,1900);lg.stroke();
// Railway bridge over the stream: stone abutments and a timber deck.
lg.fillStyle='#696d58';lg.fillRect(477,552,35,13);lg.fillRect(477,617,35,13);lg.fillStyle='#7d7054';lg.fillRect(480,561,29,60);
for(let y=563;y<621;y+=5){lg.fillStyle='#b0a07b';lg.fillRect(481,y,27,2)}
for(const x of [482,507]){lg.strokeStyle='#4d5745';lg.lineWidth=2;lg.beginPath();lg.moveTo(x,553);lg.lineTo(x,630);lg.stroke()}
for(const x of [490,499]){lg.fillStyle='#c0b69a';lg.fillRect(x,550,1.6,81)}
for(let i=0;i<60;i++){const x=terrainRandom()*450,y=550+Math.sin(x/90)*9+terrainRandom()*20;lg.strokeStyle='#b2c2aa33';lg.lineWidth=.6;lg.beginPath();lg.moveTo(x,y);lg.lineTo(x+6,y-1);lg.stroke()}

const unfinishedTrain=drawSupplyTrain;
drawSupplyTrain=function(){
  unfinishedTrain();if(!supplyTrain)return;const tr=supplyTrain;
  ctx.save();ctx.translate(494.5,tr.y);
  for(const car of tr.cars){if(car.dead)continue;ctx.save();ctx.translate(0,car.offset);
    // Couplings, buffer beams, running gear and narrow roof highlights.
    ctx.fillStyle='#20281f';ctx.fillRect(-8,24,16,2);ctx.fillRect(-7,-27,14,2);ctx.fillStyle='#a99875';ctx.fillRect(-9,-21,1,39);
    ctx.strokeStyle='#99947b';ctx.lineWidth=.75;
    if(car.engine){for(const x of [-12,12]){ctx.beginPath();ctx.moveTo(x,-12);ctx.lineTo(x,17);ctx.stroke();for(const y of [-12,1,14]){ellipseDetail(x,y,2,3,'#454e3d');ellipseDetail(x,y,1,1,'#a4a083')}}
      ctx.fillStyle='#8c8a6c';ctx.fillRect(-4,-5,8,2);ellipseDetail(0,7,3.8,2.4,'#58604b');ctx.fillStyle='#d0b77b';ctx.fillRect(-2,23,4,2);
    }else if(car.offset!==-57){ctx.strokeStyle='#463d2c';ctx.beginPath();ctx.moveTo(-8,-20);ctx.lineTo(8,20);ctx.moveTo(8,-20);ctx.lineTo(-8,20);ctx.stroke();ctx.fillStyle='#ad9a6f';ctx.fillRect(-4,-3,8,5)}
    ctx.restore();
  }
  ctx.restore();
  // Only the engine gets subtle target corners: wagons remain visually uncluttered.
  if(!tr.cars[0].dead&&tr.y>100&&tr.y<730){ctx.strokeStyle='#e7c78399';ctx.lineWidth=1;for(const x of [-1,1])for(const y of [-1,1]){ctx.beginPath();ctx.moveTo(494.5+x*18,tr.y+y*24);ctx.lineTo(494.5+x*18,tr.y+y*30);ctx.lineTo(494.5+x*12,tr.y+y*30);ctx.stroke()}}
};
// Add restrained linen detail, radiator lines and the two gun breeches to the fighter.
bc.strokeStyle='#e4cf9c88';bc.lineWidth=.35;for(let x=-27;x<28;x+=4){bc.beginPath();bc.moveTo(x,-11);bc.lineTo(x,-5);bc.stroke()}
bc.fillStyle='#34382e';bc.fillRect(-3,-21,1.2,12);bc.fillRect(2,-21,1.2,12);bc.strokeStyle='#a6aa96';for(let y=-30;y<-17;y+=2){bc.beginPath();bc.moveTo(-4,y);bc.lineTo(4,y);bc.stroke()}
delete baked.player;

const finishedStageStart=startStage;
startStage=function(n){finishedStageStart(n);if(n===3){statusEl.textContent='LWÓW 1920 · Tabory, pociąg, osłona przeprawy';if(typeof warTrack!=='undefined'&&warTrack)warTrack.currentTime=0}};
