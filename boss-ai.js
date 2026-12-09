'use strict';
// Readable tracking, a locked shot, a fan, then a breather.
// The flying boss cruises clear of the HUD and its health bar.
const BOSS_CRUISE_Y=195;
function tickBoss(b,dt){
  if(b.aircraft){b.flightAge=(b.flightAge||0)+dt;if(!b.inPosition){b.y=Math.min(BOSS_CRUISE_Y,b.y+45*dt);if(b.y>=BOSS_CRUISE_Y)b.inPosition=true}else b.y=BOSS_CRUISE_Y+Math.sin(b.flightAge*.7)*22;const target=clamp(300+Math.sin(b.flightAge*.75)*130+(player.x-300)*.12,125,475);b.x+=clamp(target-b.x,-55*dt,55*dt)}else b.y=Math.min(155,b.y+45*dt);b.flash=Math.max(0,(b.flash||0)-dt);
  if(b.y<110)return;
  b.ai??={timer:1.2,cycle:0,lock:null,mode:'aim',gun:0};const ai=b.ai;ai.timer-=dt;b.fire=ai.timer;
  if(ai.timer<=.65&&!ai.lock){
    ai.mode=ai.cycle%2===0?'aim':'fan';ai.gun=ai.mode==='aim'?(player.x<b.x?-(b.aircraft?8:40):(b.aircraft?8:40)):0;
    ai.lock={x:clamp(player.x,40,560),y:clamp(player.y,b.y+120,720)};
    label(b.x,b.y-58,ai.mode==='aim'?'NAMIERZANIE':'SERIA ROZPROSZONA','#e5b675');
  }
  if(ai.timer<=0&&ai.lock){
    const origin={x:b.x+ai.gun,y:b.y+25};const aim=Math.atan2(ai.lock.y-origin.y,ai.lock.x-origin.x);
    const offsets=ai.mode==='aim'?[-.07,0,.07]:[-.48,-.24,0,.24,.48];
    // At most eight battery bullets alive; old volleys must leave room for the next.
    if(shots.filter(s=>s.battery).length+offsets.length<=8){
      for(const offset of offsets){const angle=clamp(aim+offset,.25,Math.PI-.25);shots.push({x:origin.x,y:origin.y,vx:Math.cos(angle)*155,vy:Math.sin(angle)*155,battery:true})}
      b.flash=.16;
    }
    ai.cycle++;ai.lock=null;ai.timer=ai.cycle%2===0?2.1:1.45;
  }
}
const plainBattery=drawBattery;
drawBattery=function(b){plainBattery(b);drawBossTelegraph(b)};
function drawBossTelegraph(b){const ai=b.ai;if(!ai?.lock)return;
  ctx.save();ctx.strokeStyle=ai.mode==='aim'?'#f0bd7488':'#d7c58a55';ctx.lineWidth=1;ctx.setLineDash([5,8]);
  const sx=b.x+ai.gun,sy=b.y+25;ctx.beginPath();ctx.moveTo(sx,sy);ctx.lineTo(ai.lock.x,ai.lock.y);ctx.stroke();ctx.setLineDash([]);
  if(ai.mode==='aim'){ctx.beginPath();ctx.arc(ai.lock.x,ai.lock.y,14,0,Math.PI*2);ctx.stroke();ctx.beginPath();ctx.moveTo(ai.lock.x-20,ai.lock.y);ctx.lineTo(ai.lock.x-10,ai.lock.y);ctx.moveTo(ai.lock.x+10,ai.lock.y);ctx.lineTo(ai.lock.x+20,ai.lock.y);ctx.stroke()}
  ctx.restore();
};
