'use strict';
let hull=100,weaponPower=1,bombedTargets=0;
const healthStart=start,healthAction=arcadeAction,lifeLoss=hurt,healthDetonate=detonate,healthDraw=draw;
start=function(){const before=credits;healthStart();if(credits<before){hull=100;weaponPower=1;bombedTargets=0}};
arcadeAction=function(){const before=state;healthAction();if(before==='continue'&&state==='play'){hull=100;weaponPower=1}};
function collectRepair(i){const amount=Math.min(35,100-hull);hull=Math.min(100,hull+35);if(amount)label(i.x,i.y,'NAPRAWA +'+amount+'%','#a7e0b0');else{score+=250;label(i.x,i.y,'ZDROWIE PEŁNE +250','#a7e0b0')}}
function gainPower(i){if(weaponPower<3){weaponPower++;label(i.x,i.y+23,'MOC '+weaponPower+'/3','#f2ca78')}}
hurt=function(){
  if(invul>0||state!=='play')return;
  if(shield>0){lifeLoss();return}
  hull=Math.max(0,hull-40);weaponPower=Math.max(1,weaponPower-1);
  if(hull>0){invul=.7;burst(player.x,player.y,8);label(player.x,player.y+35,'USZKODZENIE · '+hull+'%','#f0a27d');return}
  lifeLoss();weaponPower=1;if(hp>0)hull=100;
};
detonate=function(x,y,radius,damageBoss=false,source='bomb'){
  const targets=ground.filter(g=>!g.dead&&Math.hypot(g.x-x,g.y-y)<radius);
  healthDetonate(x,y,radius,damageBoss,source);
  for(const g of targets)if(g.dead){bombedTargets++;if(bombedTargets%3===1){const reward=items.find(i=>i.life>0&&i.x===g.x&&i.y===g.y);if(reward)reward.type='repair';else item(g.x,g.y,'repair')}}
};
function keyCap(x,y,w,key,labelText){if(y===768&&openField())return;ctx.fillStyle='#b89b60';ctx.strokeStyle='#e7d19a';ctx.lineWidth=1;ctx.beginPath();ctx.roundRect(x,y,w,25,4);ctx.fill();ctx.stroke();ctx.fillStyle='#152119';ctx.font='bold 14px monospace';ctx.textAlign='center';ctx.fillText(key,x+w/2,y+18);ctx.textAlign='left';ctx.fillStyle='#e8dab7';ctx.font='bold 13px Georgia';ctx.fillText(labelText,x+w+10,y+18)}
draw=function(){healthDraw();
  if(state==='play'&&!paused){
    if(!clearHud()){
    ctx.fillStyle='#142019f5';ctx.fillRect(0,57,600,29);ctx.font='10px monospace';ctx.textAlign='left';ctx.fillStyle='#d3c6a5';ctx.fillText('ZDROWIE',12,75);ctx.fillStyle='#323a2a';ctx.fillRect(67,66,133,10);ctx.fillStyle=hull>60?'#83ba8c':hull>30?'#d9b866':'#dc7957';ctx.fillRect(68,67,131*hull/100,8);ctx.fillStyle='#e4d6b1';ctx.fillText(hull+'%',207,75);
    ctx.fillText('MOC',256,75);for(let i=0;i<3;i++){ctx.fillStyle=i<weaponPower?'#e4bc6c':'#394332';ctx.fillRect(287+i*23,66,19,10)}ctx.fillStyle=shield>0?'#9ed7d0':'#87957d';ctx.fillText(shield>0?'TARCZA GOTOWA':'TARCZA —',388,75);ctx.textAlign='right';ctx.fillText(Math.floor(t)+'s',583,75);
    }
    if(boss){
      const remaining=clamp(boss.hp/boss.max,0,1);
      ctx.save();ctx.fillStyle='#101913f2';ctx.fillRect(60,90,480,43);
      ctx.font='bold 11px monospace';ctx.textAlign='left';ctx.fillStyle='#ead8b0';ctx.fillText((boss.gauge?'':'BOSS · ')+(boss.name||'MORANE-SAULNIER L'),72,104);
      ctx.textAlign='right';ctx.fillText(boss.gauge||'ZDROWIE '+Math.ceil(remaining*100)+'%',528,104);
      ctx.fillStyle='#3d2923';ctx.fillRect(72,111,456,13);
      ctx.fillStyle=remaining>.5?'#d9b469':remaining>.25?'#dc8b45':'#e15a48';ctx.fillRect(72,111,456*remaining,13);
      ctx.strokeStyle='#c6ad79';ctx.lineWidth=1;ctx.strokeRect(72,111,456,13);ctx.restore();
    }
    // Repair icon is drawn over the older generic pickup layer.
    if(typeof drawItem!=='function')for(const i of items)if(i.type==='repair'){ellipseDetail(i.x,i.y,17,17,'#284b34');ctx.strokeStyle='#a1d9a8';ctx.lineWidth=2;ctx.beginPath();ctx.arc(i.x,i.y,17,0,Math.PI*2);ctx.stroke();ctx.fillStyle='#d7efce';ctx.fillRect(i.x-9,i.y-3,18,6);ctx.fillRect(i.x-3,i.y-9,6,18)}
    if(!openField()){ctx.fillStyle='#111f18f5';ctx.fillRect(0,760,600,40)}keyCap(15,768,76,'SPACJA','STRZAŁ');keyCap(298,768,34,'B','BOMBY ×'+ammo);
  }else if(state==='title'||state==='gameover'){
    ctx.fillStyle='#101d18';ctx.fillRect(60,580,480,135);keyCap(82,597,90,'SPACJA','STRZAŁ');keyCap(330,597,36,'B','BOMBY');centerText('WASD / STRZAŁKI — RUCH',664,15);centerText('Apteczki za bombardowanie odnawiają zdrowie.',694,14,'#9cc1a0');
  }
};
