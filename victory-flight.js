'use strict';
// Shared, non-interactive victory fly-away before the next stage or score entry.
let victoryFlight=null;
function beginVictoryFlight(next){
  if(victoryFlight)return;
  victoryFlight={age:0,x:player?.x||300,y:player?.y||680,next};
  state='departure';paused=false;pointer=false;keys[' ']=false;shots=[];bullets=[];hazards=[];
  statusEl.textContent='Zwycięstwo! Samolot odlatuje do kolejnej misji.';
}
const departureTick=arcadeTick;
arcadeTick=function(dt){
  if(state==='win'&&!victoryFlight)beginVictoryFlight(()=>{state='win';departureTick(0)});
  if(state==='departure'&&victoryFlight){
    if(document.hidden)return;
    victoryFlight.age+=dt;
    if(victoryFlight.age>=5.5){const next=victoryFlight.next;victoryFlight=null;next()}
    return;
  }
  departureTick(dt);
};
if(typeof advanceStage==='function'){
  const nextCampaignStage=advanceStage;
  advanceStage=function(){
    if(stage>=battles.length)return false;
    beginVictoryFlight(()=>{state='play';nextCampaignStage()});return true;
  };
}
const departureDraw=draw;
draw=function(){
  if(state!=='departure'||!victoryFlight){departureDraw();return}
  // Same picture as in flight: terrain, shared effects, vignette, HUD and a card styled like the stage card.
  const f=victoryFlight,k=clamp((f.age-.7)/3.8,0,1),ease=k*k*(3-2*k),info=typeof STAGE_INFO!=='undefined'?STAGE_INFO:null;
  background();
  ctx.save();ctx.beginPath();ctx.rect(0,fieldTop(),W,800-fieldTop());ctx.clip();
  const x=f.x+(300-f.x)*Math.min(1,f.age/1.1)+Math.sin(k*Math.PI)*34,y=f.y+(-130-f.y)*ease,sprite=typeof bakedFor==='function'?bakedFor('player'):null;
  // The aircraft climbs away: it grows slightly and its shadow slides off, as in the loop.
  const down=typeof landing45==='function'?landing45():null;
  if(sprite&&down)drawBaked(sprite,f.x,f.y,0,{scale:down.scale,shadow:down.shadow});
  else if(sprite)drawBaked(sprite,x,y,Math.sin(k*Math.PI)*.12,{scale:1+k*.22,shadow:[12+k*30,17+k*42],prop:11});
  else{ctx.translate(x,y);ctx.rotate(Math.sin(k*Math.PI)*.12);plane(0,0,false)}
  ctx.restore();
  if(typeof drawFx==='function'){ctx.save();ctx.beginPath();ctx.rect(0,fieldTop(),W,800-fieldTop());ctx.clip();drawFx();ctx.restore()}
  const shade=ctx.createRadialGradient?.(300,430,280,300,430,560);if(shade){shade.addColorStop(0,'#0a100c00');shade.addColorStop(1,'#0a100c66');ctx.fillStyle=shade;ctx.fillRect(0,fieldTop(),W,800-fieldTop())}
  if(typeof drawHud==='function'){if(!clearHud())drawHud()}
  else{ctx.fillStyle='#102018ee';ctx.fillRect(0,0,W,86);ctx.fillStyle='#e7d3a0';ctx.font='bold 22px Georgia';ctx.textAlign='center';ctx.fillText('ZWYCIĘSTWO',300,36)}
  const campaignEnd=typeof CAMPAIGNS!=='undefined'&&typeof campaignPick!=='undefined'&&CAMPAIGNS[campaignPick]&&stage===CAMPAIGNS[campaignPick].last;
  const alone=typeof practice!=='undefined'&&practice!==null; // a practice flight ends after its one stage
  const here=info?info[stage]:null,next=campaignEnd||alone?null:info?info[typeof nextStageId==='function'?nextStageId(stage):stage+1]:null;
  ctx.save();ctx.globalAlpha=clamp(f.age/.5,0,1)*clamp((5.5-f.age)/.6,0,1);
  ctx.fillStyle='#0c1713c4';ctx.fillRect(0,296,W,144);ctx.fillStyle='#b69a5a';ctx.fillRect(170,310,260,1);ctx.fillRect(170,428,260,1);
  ctx.textAlign='center';ctx.fillStyle='#c9b680';ctx.font='12px Georgia';ctx.fillText(here?'ETAP '+here.roman+' · '+here.title:'',300,330);
  ctx.fillStyle='#f0deaa';ctx.font='bold 34px Georgia';ctx.fillText(next||alone?'MISJA WYKONANA':'KAMPANIA UKOŃCZONA',300,368);
  ctx.fillStyle='#ffe09a';ctx.font='italic 16px Georgia';ctx.fillText('— dobra robota! —',300,391);
  ctx.fillStyle='#9fae96';ctx.font='10px Georgia';ctx.fillText(next?'KURS: '+next.title+' · '+next.date:alone?'TRENING · POWRÓT NA LOTNISKO':down?'ZAŁOGA W DOMU · FALDINGWORTH':'ZAŁOGA WRACA NA LOTNISKO',300,410);
  ctx.restore();
};
// Smoke and fire keep drifting while the aircraft leaves.
const departureFxTick=arcadeTick;
arcadeTick=function(dt){departureFxTick(dt);if(state==='departure'&&typeof tickFx==='function')tickFx(dt)};
