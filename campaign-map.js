'use strict';
// The campaign map: between the title page and the flight, a schematic map of the chosen
// campaign with its missions joined by a route. Cleared missions carry a tick, the next one
// glows, the ones after it are locked. Under the map a card tells the chosen mission: where,
// when, the goal (from briefing.js), and what ENTER does:
//   the next mission      -> the campaign flies on from there (scores count, as in a full run);
//   a cleared mission     -> the same: flown again, and the campaign goes on from it;
//   a locked mission      -> nothing; clear the one before it first.
// Progress is the "cleared" mark kept by home.js. ENTER or a coin on the title page opens the
// map, ESC (or the arrow in the corner) goes back. The map is a sketch for orientation, like
// the briefing maps. Loaded after briefing.js. In the test sandbox it stays off unless switched on.
mapOn=typeof navigator!=='undefined';
let mapPick=0,mapAge=0,mapLaunching=false,coinOnly=false;
const MAP_RECT={x:30,y:112,w:540,h:404};
// Where each mission sits; the San mission is drawn up the river from Przemyśl so the two do not overlap.
const MISSION_AT={2:[22.55,50.32]};
Object.assign(MISSION_AT,{[STAGE_303A]:[-0.08,51.8],[STAGE_303B]:[0.19,51.27],[STAGE_LONDYN]:[-0.12,51.5],[STAGE_DIEPPE]:[1.08,49.93],[STAGE_TUNIS]:[7.2,48.9],[STAGE_NORM]:[-0.6,49.2],[STAGE_V1]:[0.55,51.2],[STAGE_FAL]:[0.05,48.75],[STAGE_WAW44]:[9.0,52.4],[STAGE_DRESDEN]:[9.0,50.9],[STAGE_LEGEND]:[8.6,47.95]}); // 303: Hertfordshire, Kent, London
const missionAt=s=>MISSION_AT[s]||(BRIEFS[s]&&BRIEFS[s].at)||[20,52];
// Label beside each mark: [dx, dy, align]; right of the mark unless it would crowd a neighbour.
const MISSION_LABEL={[STAGE_CZER]:[-20,4,'right'],[STAGE_MOS]:[-20,4,'right'],1:[-20,4,'right'],[STAGE_PRZEMYSL]:[-8,34,'right'],2:[-20,-6,'right'],[STAGE_LAWICA]:[20,4,'left'],3:[0,-26,'center'],[STAGE_LWOW]:[-22,34,'left'],
  [STAGE_WKRA]:[20,4,'left'],[STAGE_KOMAROW]:[-16,-14,'right'],[STAGE_NIEMEN]:[20,4,'left'],
  [STAGE_KRAKOW]:[-20,4,'right'],[STAGE_BRZESKO]:[20,4,'left'],[STAGE_WESTERPLATTE]:[-20,4,'right'],[STAGE_HEL]:[20,-4,'left'],[STAGE_WIZNA]:[20,-4,'left'],[STAGE_KRESY]:[-20,4,'right'],[STAGE_LONDYN]:[-20,4,'right'],[STAGE_303A]:[20,-6,'left'],[STAGE_303B]:[20,10,'left'],[STAGE_DIEPPE]:[20,6,'left'],[STAGE_TUNIS]:[-20,-10,'right'],[STAGE_NORM]:[-20,4,'right'],[STAGE_V1]:[20,10,'left'],[STAGE_FAL]:[20,8,'left'],[STAGE_WAW44]:[-20,4,'right'],[STAGE_DRESDEN]:[-20,4,'right'],[STAGE_LEGEND]:[-20,-8,'right'],[STAGE_WARSZAWA]:[20,4,'left'],[STAGE_RADOMSKO]:[20,4,'left'],[STAGE_BZURA]:[-20,4,'right']};
// Rivers, hand-simplified: enough to tell the Vistula from the San.
const MAP_RIVERS=[
  [[18.95,49.65],[19.4,50.0],[19.94,50.05],[20.6,50.25],[21.4,50.5],[21.8,50.75],[21.85,51.3],[21.6,51.75],[21.2,52.05],[21.0,52.25],[20.6,52.4],[20.1,52.45],[19.5,52.6],[19.0,52.95],[18.6,53.05],[18.5,53.35],[18.8,53.75],[18.9,54.35]],
  [[22.75,49.05],[22.6,49.4],[22.77,49.78],[22.7,50.05],[22.4,50.35],[22.0,50.55],[21.85,50.7]],
  [[24.3,49.9],[24.2,50.4],[24.0,50.9],[23.7,51.5],[23.6,52.05],[23.1,52.3],[22.5,52.45],[21.6,52.55],[21.1,52.45]],
  [[20.3,53.2],[20.4,52.9],[20.65,52.6],[20.75,52.42]],
  [[26.0,53.4],[25.0,53.55],[24.3,53.6],[23.85,53.68],[23.97,54.02],[23.9,54.6],[23.9,54.95]],
  [[19.2,50.7],[18.9,51.3],[18.4,51.75],[17.6,52.05],[17.0,52.25],[16.93,52.41],[16.6,52.6],[15.8,52.7],[15.0,52.6],[14.6,52.6]],
  [[19.95,52.0],[19.7,52.15],[19.9,52.3],[20.2,52.35]]];
const MAP_TOWNS=[[21.01,52.23,'Warszawa'],[19.94,50.06,'Kraków'],[16.93,52.41,'Poznań'],[19.46,51.76,'Łódź'],[24.03,49.84,'Lwów'],[25.28,54.69,'Wilno'],[18.53,54.52,'Gdynia'],[22.57,51.25,'Lublin'],[23.83,53.68,'Grodno'],[18.0,53.12,'Bydgoszcz']];
// One projection per campaign: the missions with a margin, at least a fixed span, east-west
// shortened by the cosine of the latitude so Poland keeps its shape.
function mapFrame(c){
  if(c.mapFrame)return c.mapFrame;const pts=c.mapView?[[c.mapView[0],c.mapView[2]],[c.mapView[1],c.mapView[3]]]:c.stages.map(missionAt),lons=pts.map(p=>p[0]),lats=pts.map(p=>p[1]),squash=.62;
  const cx=(Math.min(...lons)+Math.max(...lons))/2,cy=(Math.min(...lats)+Math.max(...lats))/2;
  const spanX=Math.max(7,Math.max(...lons)-Math.min(...lons)+1.9)*squash,spanY=Math.max(4.2,Math.max(...lats)-Math.min(...lats)+1.1);
  const k=Math.min(MAP_RECT.w/spanX,MAP_RECT.h/spanY);
  return c.mapFrame={xy:([lon,lat])=>[MAP_RECT.x+MAP_RECT.w/2+(lon-cx)*k*squash,MAP_RECT.y+MAP_RECT.h/2+(cy-lat)*k]};
}
// bonus missions (listed in a campaign's bonus) all open together once the campaign is finished
const missionState=(i,k)=>{const n=clearedCount(i),c=CAMPAIGNS[i];if(k>=n&&c.bonus&&c.bonus.includes(c.stages[k])&&campaignDone(i))return (typeof bonusDone==='function'&&bonusDone(c.stages[k]))?'done':'next';return k<n?(freshMission(c.stages[k])?'next':'done'):k===n?'next':'locked'};
function openCampaignMap(k){
  const c=CAMPAIGNS[campaignPick];if(!c.open())return false;
  mapOpen=true;mapAge=0;mapPick=k!==undefined&&k>=0?k:Math.min(clearedCount(campaignPick),c.stages.length-1);sound(520,.07,'triangle',.03);return true;
}
function closeCampaignMap(){mapOpen=false;sound(300,.06,'triangle',.03)}
// Fly the chosen mission. Returns false for a locked one.
function launchMission(k){
  const i=campaignPick,c=CAMPAIGNS[i];if(!c||!c.open()||!Number.isInteger(k)||k<0||k>=c.stages.length)return false;const st=missionState(i,k);if(st==='locked'){sound(140,.12,'square',.03);return false}
  const alone=false;mapOpen=false;mapLaunching=true;
  try{if(credits<1)credits++;stagePick=alone?k:-1;start();if(!alone&&k>0&&state==='play')startStage(c.stages[k])}finally{mapLaunching=false;stagePick=-1}
  return true;
}
// ENTER, a coin and a click on the title page all end in arcadeAction: there they open the map;
// on the map ENTER flies, a coin only adds a credit.
const mapAction=arcadeAction;
arcadeAction=function(){
  if(!mapOn||mapLaunching||!onMenu())return mapAction();
  if(mapOpen){if(!coinOnly)launchMission(mapPick);return}
  if(!openCampaignMap())mapAction();
};
const mapCoin=coin;
coin=function(){coinOnly=true;try{mapCoin()}finally{coinOnly=false}};
if(document.querySelector('#start'))document.querySelector('#start').onclick=()=>coin();
addEventListener('keydown',e=>{
  if(!mapOpen||e.repeat)return;const k=e.key.toLowerCase(),n=CAMPAIGNS[campaignPick].stages.length;
  if(k==='escape'||k==='backspace'){e.preventDefault?.();closeCampaignMap();return}
  const v=k==='arrowdown'||k==='arrowright'||k==='s'||k==='d'?1:k==='arrowup'||k==='arrowleft'||k==='w'||k==='a'?-1:0;
  if(v){e.preventDefault?.();const was=mapPick;mapPick=clamp(mapPick+v,0,n-1);if(mapPick!==was){mapAge=Math.min(mapAge,.3);sound(440,.05,'triangle',.03)}}
});
const MAP_BACK={x:30,y:66,w:44,h:34},MAP_GO={x:110,y:690,w:380,h:42};
const mapPointer=canvas.onpointerdown;
canvas.onpointerdown=e=>{
  if(!mapOpen||!canvas.getBoundingClientRect)return mapPointer(e);
  const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)*W/r.width,y=(e.clientY-r.top)*H/r.height,inside=(b)=>x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h;
  if(inside(MAP_BACK)){closeCampaignMap();return}
  if(inside(MAP_GO)){launchMission(mapPick);return}
  const c=CAMPAIGNS[campaignPick],f=mapFrame(c);
  for(let k=0;k<c.stages.length;k++){const [mx,my]=f.xy(missionAt(c.stages[k]));if(Math.hypot(x-mx,y-my)<24){if(k===mapPick)launchMission(k);else{mapPick=k;mapAge=Math.min(mapAge,.3);sound(440,.05,'triangle',.03)}return}}
};
const mapTick=arcadeTick;
arcadeTick=function(dt){mapTick(dt);if(mapOpen&&!onMenu())mapOpen=false;if(mapOpen)mapAge+=dt};

// ---------- drawing
function mapLine(f,pts,close){ctx.beginPath();pts.forEach((p,j)=>{const [x,y]=f.xy(p);j?ctx.lineTo(x,y):ctx.moveTo(x,y)});if(close)ctx.closePath()}
function mapTick2(x,y,s){ctx.beginPath();ctx.moveTo(x-s*.55,y);ctx.lineTo(x-s*.15,y+s*.42);ctx.lineTo(x+s*.6,y-s*.45);ctx.stroke()}
function mapLock(x,y){ctx.strokeStyle='#8e9b84';ctx.lineWidth=1.6;ctx.beginPath();ctx.arc(x,y-3,3.6,Math.PI,0);ctx.stroke();ctx.fillStyle='#8e9b84';ctx.fillRect(x-5,y-2,10,7.5)}
function drawCampaignMap(){
  const i=campaignPick,c=CAMPAIGNS[i],f=mapFrame(c),n=c.stages.length,done=clearedCount(i),bg=c.bgArt&&c.bgArt.sprite,R=MAP_RECT,now=typeof performance!=='undefined'?performance.now()/1000:mapAge;
  ctx.fillStyle='#0c1713';ctx.fillRect(0,57,600,743);
  // header: back arrow, campaign name, years, progress
  ctx.strokeStyle='#e1bd6d';ctx.lineWidth=1.5;ctx.strokeRect(MAP_BACK.x+.5,MAP_BACK.y+.5,MAP_BACK.w,MAP_BACK.h);
  ctx.beginPath();ctx.moveTo(MAP_BACK.x+30,MAP_BACK.y+17);ctx.lineTo(MAP_BACK.x+13,MAP_BACK.y+17);ctx.moveTo(MAP_BACK.x+20,MAP_BACK.y+10);ctx.lineTo(MAP_BACK.x+13,MAP_BACK.y+17);ctx.lineTo(MAP_BACK.x+20,MAP_BACK.y+24);ctx.stroke();
  centerText(c.name,90,26,'#ffe09a');ctx.font='11px monospace';ctx.textAlign='center';ctx.fillStyle='#b6c4a6';ctx.fillText('— '+c.years+' —',300,106);
  ctx.textAlign='right';ctx.fillStyle=done===n?'#a7e0b0':'#e7cc8b';ctx.fillText(done+' / '+n+' MISJI',568,80);
  for(let k=0;k<n;k++){ctx.fillStyle=k<done?'#e1bd6d':'#2c3a30';ctx.fillRect(568-n*13+k*13,88,10,4)}
  // the map
  ctx.save();ctx.beginPath();ctx.rect(R.x,R.y,R.w,R.h);ctx.clip();ctx.fillStyle='#101d16';ctx.fillRect(R.x,R.y,R.w,R.h);
  if(bg){const sw=bg.w,sh=Math.min(bg.h,sw*R.h/R.w),sy=clamp(bg.h*c.bgAt-sh/2,0,Math.max(0,bg.h-sh));ctx.globalAlpha=.16;ctx.drawImage(bg.image,0,sy,sw,sh,R.x,R.y,R.w,R.h);ctx.globalAlpha=1}
  for(const land of c.mapLand||[PL39]){mapLine(f,land,true);ctx.fillStyle='rgba(31,48,37,.55)';ctx.fill();ctx.strokeStyle='rgba(182,154,90,.45)';ctx.lineWidth=1.4;ctx.setLineDash([]);ctx.stroke()}
  for(const ln of c.mapLines||[]){mapLine(f,ln);ctx.strokeStyle='rgba(182,154,90,.45)';ctx.lineWidth=1.4;ctx.stroke()}
  ctx.strokeStyle='rgba(98,140,150,.55)';ctx.lineWidth=1.6;ctx.lineJoin='round';for(const rv of c.mapRivers||MAP_RIVERS){mapLine(f,rv);ctx.stroke()}
  const marks=c.stages.map(s=>f.xy(missionAt(s)));
  ctx.font='10px Georgia';ctx.textAlign='left';
  for(const [lon,lat,name] of c.mapTowns||MAP_TOWNS){const [x,y]=f.xy([lon,lat]);if(marks.some(([mx,my])=>Math.hypot(mx-x,my-y)<40))continue;ctx.fillStyle='rgba(200,190,160,.55)';ctx.fillRect(x-1.5,y-1.5,3,3);ctx.fillStyle='rgba(200,190,160,.5)';ctx.fillText(name,x+5,y+3)}
  // the route: flown legs solid gold, the rest dashed; each leg a gentle curve
  for(let k=1;k<n;k++){const [x0,y0]=marks[k-1],[x1,y1]=marks[k],mx=(x0+x1)/2,my=(y0+y1)/2,len=Math.hypot(x1-x0,y1-y0)||1,bend=Math.min(40,len*.18),qx=mx-(y1-y0)/len*bend,qy=my+(x1-x0)/len*bend;
    const flown=k<=done;ctx.strokeStyle=flown?'rgba(225,189,109,.9)':'rgba(160,170,150,.55)';ctx.lineWidth=flown?2.6:1.8;ctx.setLineDash(flown?[]:[6,6]);
    ctx.beginPath();ctx.moveTo(x0,y0);ctx.quadraticCurveTo(qx,qy,x1,y1);ctx.stroke()}
  ctx.setLineDash([]);
  // the marks and their labels
  c.stages.forEach((s,k)=>{const [x,y]=marks[k],st=missionState(i,k),sel=k===mapPick,info=STAGE_INFO[s]||{};
    if(st==='next'){const p=.5+.5*Math.sin(now*3.4);ctx.fillStyle='rgba(255,214,120,'+(.16+.16*p)+')';ctx.beginPath();ctx.arc(x,y,19+4*p,0,7);ctx.fill()}
    ctx.beginPath();ctx.arc(x,y,12,0,7);ctx.fillStyle=st==='done'?'#1f5a35':st==='next'?'#e1bd6d':'#26322a';ctx.fill();
    ctx.lineWidth=2;ctx.strokeStyle=st==='done'?'#a7e0b0':st==='next'?'#ffe09a':'#5b6a5c';ctx.stroke();
    if(st==='done'){ctx.strokeStyle='#f2fff4';ctx.lineWidth=2.4;mapTick2(x,y,11)}else if(st==='next'){ctx.fillStyle='#fff3c4';ctx.beginPath();ctx.arc(x,y,4.5,0,7);ctx.fill()}else mapLock(x,y);
    if(sel){ctx.strokeStyle='#ffffff';ctx.lineWidth=1.5;ctx.setLineDash([4,3]);ctx.beginPath();ctx.arc(x,y,17,now*1.2,now*1.2+6.3);ctx.stroke();ctx.setLineDash([])}
    const [dx,dy,al]=MISSION_LABEL[s]||[20,4,'left'],lx=x+dx,ly=y+dy,t1='MISJA '+String(k+1).padStart(2,'0'),t2=info.title||'';
    ctx.font='bold 12px Georgia';const tw=s=>(ctx.measureText(s)||{}).width||0,w=Math.max(tw(t2),58)+14,bx=al==='left'?lx-4:al==='right'?lx-w+4:lx-w/2;
    ctx.fillStyle=sel?'rgba(58,74,44,.92)':'rgba(12,23,19,.78)';ctx.fillRect(bx,ly-17,w,31);ctx.strokeStyle=sel?'#e7cc8b':st==='next'?'rgba(231,204,139,.6)':'rgba(60,74,63,.9)';ctx.lineWidth=1;ctx.strokeRect(bx+.5,ly-16.5,w-1,30);
    ctx.textAlign='left';ctx.font='9px monospace';ctx.fillStyle=st==='locked'?'#7d8a74':'#e1bd6d';ctx.fillText(t1,bx+7,ly-5);
    ctx.font='bold 12px Georgia';ctx.fillStyle=st==='locked'?'#9aa491':'#f0e8d4';ctx.fillText(t2,bx+7,ly+9)});
  ctx.restore();ctx.strokeStyle='#3c4a3f';ctx.lineWidth=1;ctx.strokeRect(R.x+.5,R.y+.5,R.w-1,R.h-1);
  ctx.font='9px monospace';ctx.textAlign='right';ctx.fillStyle='#5f6d5c';ctx.fillText('mapa poglądowa',R.x+R.w-6,R.y+R.h-6);
  // the card of the chosen mission
  const s=c.stages[mapPick],info=STAGE_INFO[s]||{},goal=GOALS[s]||[],st=missionState(i,mapPick),cy=530;
  ctx.fillStyle='#13211a';ctx.fillRect(30,cy,540,222);ctx.strokeStyle='#e1bd6d';ctx.globalAlpha=.55;ctx.strokeRect(30.5,cy+.5,539,221);ctx.globalAlpha=1;
  ctx.textAlign='left';ctx.font='bold 12px monospace';ctx.fillStyle='#e1bd6d';ctx.fillText('MISJA '+String(mapPick+1).padStart(2,'0')+(info.roman?'  ·  ETAP '+info.roman:''),48,cy+26);
  ctx.textAlign='right';ctx.font='11px monospace';ctx.fillStyle=st==='done'?'#a7e0b0':st==='next'?'#ffe09a':'#d99a72';ctx.fillText(st==='done'?'WYKONANA ✓':st==='next'?(mapPick===0?'PIERWSZA MISJA':'NASTĘPNA MISJA'):'ZABLOKOWANA',552,cy+26);
  ctx.textAlign='left';ctx.font='bold 28px Georgia';ctx.fillStyle='#f0e8d4';ctx.fillText((info.title||'').toUpperCase(),46,cy+60);
  ctx.font='12px monospace';ctx.fillStyle='#b6c4a6';ctx.fillText(info.date||'',48,cy+80);
  ctx.strokeStyle='#2c3a30';ctx.beginPath();ctx.moveTo(48,cy+92);ctx.lineTo(552,cy+92);ctx.stroke();
  if(goal[0]){ctx.font='bold 12px Georgia';ctx.fillStyle='#ffe09a';ctx.fillText('CEL: '+goal[0],48,cy+111)}
  ctx.font='11px monospace';ctx.fillStyle='#c9c2ad';goal.slice(1,3).forEach((g,j)=>ctx.fillText('·  '+g,48,cy+129+j*16));
  // the action
  const B=MAP_GO,lock=st==='locked',label=lock?'ZABLOKOWANA · NAJPIERW MISJA '+String(clearedCount(i)+1).padStart(2,'0'):st==='done'?'▶  ENTER — LEĆ PONOWNIE':'▶  ENTER — '+(mapPick===0?'ROZPOCZNIJ KAMPANIĘ':'ROZPOCZNIJ LOT');
  ctx.fillStyle=lock?'#26322a':'#c9a24f';ctx.fillRect(B.x,B.y,B.w,B.h);ctx.fillStyle=lock?'transparent':'#f2d27e';if(!lock)ctx.fillRect(B.x,B.y,B.w,3);
  ctx.strokeStyle=lock?'#5b6a5c':'#ffe09a';ctx.strokeRect(B.x+.5,B.y+.5,B.w-1,B.h-1);
  ctx.textAlign='center';ctx.font='bold 17px Georgia';ctx.fillStyle=lock?'#9aa491':'#1a1408';ctx.fillText(label,300,B.y+27);
  ctx.font='10px monospace';ctx.fillStyle='#8e9b84';
  ctx.fillText(st!=='locked'&&mapPick>0?'kampania leci dalej od tej misji':lock?'':'cała kampania od początku',300,B.y+B.h+14);
  centerText('↑ ↓  MISJA  ·  ENTER  LOT  ·  ESC  POWRÓT  ·  albo kliknij punkt na mapie',780,11,'#8e9b84');
}
const mapMenu=drawCampaignMenu;
drawCampaignMenu=function(){if(mapOpen)drawCampaignMap();else mapMenu()};
// The bonus missions join their lists at once, not with the first frame drawn: the desktop page
// shows the menu without drawing, and a finished campaign looked as if its legends were locked.
if(typeof bonusEInList==='function')bonusEInList();
if(typeof legendInList==='function')legendInList();
