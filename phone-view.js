'use strict';
// The flight on a tall phone screen fills the whole screen. The game stays 600 x 800 inside;
// only the view changes:
// - The canvas is scaled to the screen's height (planes about 1.6 times larger than before) and
//   slides sideways after the pilot's plane, like a camera; the canvas's own pointer mapping
//   (getBoundingClientRect) keeps working, as the slid canvas is where the finger touches.
// - The top bar (stage, score, hull, power) is copied every frame into a strip across the top of
//   the screen, at its old full width, so nothing of it is cut off.
// - The finger flies the plane by dragging anywhere: the plane moves as far as the finger does
//   (instead of jumping under it), so the right thumb steers wherever it rests.
// - The bomb, dodge and rocket buttons sit on the left edge of the screen, under the left thumb.
// - Enemies outside the view show as small red marks on the edge where they are.
// - A victory tally or a stage still loading zooms back out to the whole width.
// Wide screens (a computer, a phone held sideways) keep the old view. Loaded last.
const VIEW={on:false,k:1,x:0,t:0,anchor:null};
const HUD_H=86,TOUCH_HOME={bomb:[...TOUCH.bomb],loop:[...TOUCH.loop],rocket:[...TOUCH_ROCKET],pause:PAUSE_BTN.x};
const tallScreen=()=>typeof innerWidth!=='undefined'&&innerWidth<=850&&innerHeight/innerWidth>1.35;
let hudCanvas=null,hudCtx=null;
if(typeof document!=='undefined'&&document.body&&document.body.appendChild&&document.createElement){
  hudCanvas=document.createElement('canvas');hudCanvas.id='hudstrip';hudCanvas.width=W*SS;hudCanvas.height=HUD_H*SS;
  hudCanvas.style.cssText='position:fixed;left:0;top:0;width:100vw;display:none;z-index:6;pointer-events:none';
  document.body.appendChild(hudCanvas);hudCtx=hudCanvas.getContext('2d');
}
function viewLayout(){
  const fly=tallScreen()&&state==='play'&&!(typeof briefing!=='undefined'&&briefing);
  if(!fly){
    if(VIEW.on){VIEW.on=false;VIEW.anchor=null;if(canvas.style)canvas.style.cssText='';if(hudCanvas)hudCanvas.style.display='none';
      TOUCH.bomb.splice(0,2,...TOUCH_HOME.bomb);TOUCH.loop.splice(0,2,...TOUCH_HOME.loop);TOUCH_ROCKET.splice(0,2,...TOUCH_HOME.rocket);PAUSE_BTN.x=TOUCH_HOME.pause}
    return;
  }
  const now=typeof performance!=='undefined'?performance.now()/1000:0,dt=VIEW.on?Math.min(.1,now-VIEW.t):1;VIEW.t=now;
  const sw=innerWidth,sh=innerHeight,hudCss=HUD_H*sw/W;
  const wide=(typeof finale!=='undefined'&&finale)||(typeof stageWait!=='undefined'&&stageWait);
  const kFit=sw/W,kFly=(sh-hudCss)/(H-HUD_H),kWant=wide?kFit:kFly;
  if(!VIEW.on){VIEW.on=true;VIEW.k=kWant;VIEW.x=clamp(player.x-sw/kWant/2,0,W-sw/kWant);if(hudCanvas)hudCanvas.style.display='block'}
  VIEW.k+=(kWant-VIEW.k)*Math.min(1,dt*8);
  const k=VIEW.k,vw=sw/k,want=wide?(W-vw)/2:clamp(player.x-vw/2,0,W-vw);
  VIEW.x+=(want-VIEW.x)*Math.min(1,dt*7);VIEW.x=clamp(VIEW.x,Math.min(0,(W-vw)/2),Math.max(0,W-vw));
  canvas.style.cssText=`position:fixed;z-index:5;max-width:none;max-height:none;margin:0;border:0;aspect-ratio:auto;width:${W*k}px;height:${H*k}px;left:${-VIEW.x*k}px;top:${hudCss-HUD_H*k}px`;
  if(hudCanvas)hudCanvas.style.height=hudCss+'px';
  // thumb buttons on the left edge of what is seen, the pause button on the right
  const left=VIEW.x+Math.max(46,40/k);
  TOUCH.bomb.splice(0,2,left,TOUCH_HOME.bomb[1]);TOUCH.loop.splice(0,2,left,TOUCH_HOME.loop[1]);TOUCH_ROCKET.splice(0,2,left,TOUCH_HOME.rocket[1]);
  PAUSE_BTN.x=VIEW.x+vw-Math.max(34,30/k);
}

// ---------- drawing: lay out first, then the frame, then edge marks and the copied top bar
const viewDraw=draw;
draw=function(){
  viewLayout();
  viewDraw();
  if(!VIEW.on)return;
  const vw=innerWidth/VIEW.k,x0=VIEW.x,x1=VIEW.x+vw;
  ctx.save();ctx.fillStyle='#ff5a3c';ctx.globalAlpha=.85;
  for(const e of foes){if(e.y<HUD_H+10||e.y>H-50||(e.x>=x0-10&&e.x<=x1+10))continue;
    const L=e.x<x0,ex=L?x0+4:x1-4,y=e.y;ctx.beginPath();ctx.moveTo(ex,y-8);ctx.lineTo(L?ex+10:ex-10,y);ctx.lineTo(ex,y+8);ctx.closePath();ctx.fill()}
  ctx.restore();
  if(hudCtx){hudCtx.clearRect(0,0,hudCanvas.width,hudCanvas.height);hudCtx.drawImage(canvas,0,0,W*SS,HUD_H*SS,0,0,hudCanvas.width,hudCanvas.height)}
};

// ---------- the finger: drag anywhere, the plane follows the finger's movement
const viewPoint=point;
point=function(e){
  if(!VIEW.on){viewPoint(e);return}
  if(e.type==='pointerdown'||!VIEW.anchor||VIEW.anchor.id!==e.pointerId){VIEW.anchor={id:e.pointerId,cx:e.clientX,cy:e.clientY,px:player.x,py:player.y};return}
  const a=VIEW.anchor,u=1.25/VIEW.k;
  player.x=clamp(a.px+(e.clientX-a.cx)*u,25,575);player.y=clamp(a.py+(e.clientY-a.cy)*u,flyTop(),flyBottom());
  // keep the anchor in step when the plane meets an edge, so turning back answers at once
  if(player.x===25||player.x===575){a.px=player.x;a.cx=e.clientX}
  if(player.y===flyTop()||player.y===flyBottom()){a.py=player.y;a.cy=e.clientY}
};
