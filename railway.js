'use strict';
// Occasional supply trains on the existing Lwow railway. Fictional placements.
let supplyTrain=null,nextTrainAt=7,railSteam=[];
const railStart=startStage;
startStage=function(n){railStart(n);supplyTrain=null;nextTrainAt=7;railSteam=[]};
const railReset=start;
start=function(){const before=credits;railReset();if(credits<before){supplyTrain=null;nextTrainAt=7;railSteam=[]}};
function spawnSupplyTrain(){
  supplyTrain={y:-45,speed:94,steamClock:0,stopped:false,age:0,cars:Array.from({length:5},(_,i)=>({offset:-i*57,dead:false,engine:i===0}))};
  nextTrainAt=t+22;label(470,155,'POCIĄG ZAOPATRZENIA','#d8c69b');
}
const railUpdate=update;
update=function(dt){
  railUpdate(dt);
  if(stage!==3||state!=='play'||paused||finale)return;
  if(!supplyTrain&&t>=nextTrainAt&&t<43)spawnSupplyTrain();
  if(supplyTrain){const tr=supplyTrain;tr.age+=dt;tr.y+=tr.stopped?environmentDelta(t,dt):tr.speed*dt;
    tr.steamClock-=dt;if(!tr.stopped&&tr.steamClock<=0){tr.steamClock=.13;railSteam.push({x:494.5,y:tr.y+15,age:0,life:1.9})}
    if(tr.y-4*57>860||(tr.stopped&&tr.age>18))supplyTrain=null;
  }
  for(const s of railSteam){s.age+=dt;s.x-=11*dt;s.y-=15*dt}railSteam=railSteam.filter(s=>s.age<s.life).slice(-24);
};
const railDetonate=detonate;
detonate=function(x,y,radius,damageBoss=false,source='bomb'){
  railDetonate(x,y,radius,damageBoss,source);
  if(stage!==3||!supplyTrain||source!=='bomb')return;
  const tr=supplyTrain;
  for(const car of tr.cars){const cy=tr.y+car.offset;if(car.dead||Math.hypot(x-494.5,y-cy)>=radius+15)continue;
    car.dead=true;score+=car.engine?1200:400;bombedTargets++;burst(494.5,cy,car.engine?45:24);
    item(470,cy,car.engine?'repair':'ammo');label(440,cy,car.engine?'LOKOMOTYWA +1200':'WAGON +400','#edcc8c');
    if(car.engine){tr.stopped=true;tr.age=0}
  }
};
function drawSupplyTrain(){
  if(!supplyTrain)return;const tr=supplyTrain;
  ctx.save();ctx.translate(494.5,tr.y);
  for(const car of [...tr.cars].reverse()){
    ctx.save();ctx.translate(0,car.offset);
    if(car.dead){ellipseDetail(0,0,16,24,'#25271f');ctx.fillStyle='#504b3a';ctx.fillRect(-10,-19,20,37);ctx.strokeStyle='#282c24';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-10,-18);ctx.lineTo(9,18);ctx.stroke();ctx.restore();continue}
    ctx.fillStyle='#17201955';ctx.fillRect(-9,-20,29,53);
    ctx.fillStyle='#242b24';for(const x of [-12,9])for(const y of [-16,8])ctx.fillRect(x,y,4,10);
    ctx.fillStyle='#564b37';ctx.fillRect(-1,-30,2,60);
    if(car.engine){
      ctx.fillStyle='#252e28';ctx.fillRect(-11,-22,22,44);ctx.fillStyle='#465044';ctx.fillRect(-10,-21,20,16);
      ctx.fillStyle='#242d27';ctx.beginPath();ctx.roundRect(-8,-3,16,27,5);ctx.fill();
      ctx.strokeStyle='#727462';ctx.lineWidth=1;for(const y of [2,11,20]){ctx.beginPath();ctx.moveTo(-7,y);ctx.lineTo(7,y);ctx.stroke()}
      ellipseDetail(0,17,5,5,'#161e1a');ellipseDetail(0,6,3,3,'#777765');ctx.fillStyle='#a6946b';ctx.fillRect(-6,-18,12,4);
    }else{
      ctx.fillStyle=car.offset===-57?'#363e30':'#745e3e';ctx.fillRect(-11,-23,22,46);
      if(car.offset===-57){ctx.fillStyle='#252c24';for(let i=0;i<18;i++)ctx.fillRect(-8+(i*7)%16,-19+(i*13)%37,4,4)}
      else{ctx.strokeStyle='#a08a60';ctx.lineWidth=1;for(let y=-20;y<23;y+=5){ctx.beginPath();ctx.moveTo(-10,y);ctx.lineTo(10,y);ctx.stroke()}ctx.fillStyle='#b8aa85';ctx.fillRect(-8,-13,16,21);ctx.strokeStyle='#746448';ctx.strokeRect(-8,-13,16,21)}
    }
    ctx.restore();
  }
  ctx.restore();
  for(const s of railSteam){const k=s.age/s.life;if(typeof STEAM_BLOB!=='undefined')drawBlob(STEAM_BLOB,s.x,s.y,6+k*19,(1-k)*.55);else{ctx.globalAlpha=(1-k)*.4;ellipseDetail(s.x,s.y,5+k*16,7+k*19,'#c9c8b2');ctx.globalAlpha=1}}
}
const railTerrain=drawStageTerrain;
drawStageTerrain=function(){const result=railTerrain();if(stage===3)drawSupplyTrain();return result};
