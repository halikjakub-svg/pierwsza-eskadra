'use strict';
// Two missions after London in the campaign "Na Zachodzie". Loaded after dyw303.js, before home.js.
// IV  NAD DIEPPE, 19 VIII 1942. A Spitfire of the Polish Wing over the Channel guarding the landing
//     fleet: Fw 190s in the sky, Do 217s going for the ships below. A red ring marks the ship a
//     bomber is lining up on: shoot it before it drops. At the end the fleet withdraws and the
//     Luftwaffe throws three vics of Dorniers at it.
// V   CYRK SKALSKIEGO, IV 1943. The Polish Fighting Team over Tunisia: a free hunt over the desert,
//     Bf 109s about, Ju 87s diving on our tanks and guns. At the end a big Stuka raid.
// History and fiction: at Dieppe (operation Jubilee) the Polish squadrons covered the landing and
// 303 claimed more victories that day than any other RAF squadron. The Polish Fighting Team, fifteen
// pilots under Stanisław Skalski, flew Spitfires with 145 Squadron RAF over Tunisia from March to
// May 1943. Three ships, three positions, the raids and every number are arcade inventions.
const STAGE_DIEPPE=20.625,STAGE_TUNIS=20.75,GUARD_HP=3,GUARD_BONUS=2000,RAIDER_SAVE=500,FINAL_42=9;
let guards=[],raid42Clock=6,drops42=[],guardsLost=0,guardsSaved=0,group42=0;
const newGroup42=n=>{const id='g42_'+(++group42);groups[id]={remaining:n,missed:false};return id};
Object.assign(aircraftCatalog,{
  'spitfire-ix':{name:'Supermarine Spitfire',wingspanMeters:11.23,lengthMeters:9.47,art:'assets/spitfire-topdown-v1.png',service:'Royal Air Force',verification:'Generated plan view of the type; markings are an artistic interpretation'},
  'fw-190':{name:'Focke-Wulf Fw 190',wingspanMeters:10.51,lengthMeters:8.95,art:'assets/fw-190-topdown-v1.png',service:'Germany',verification:'Generated plan view of the type; markings left out'},
  'do-217':{name:'Dornier Do 217',wingspanMeters:19,lengthMeters:17.3,art:'assets/do-217-topdown-v2.png',service:'Germany',verification:'Generated plan view of the type; markings left out'}});
const spitArt=artSprite(aircraftCatalog['spitfire-ix'].art),fw190Art=artSprite(aircraftCatalog['fw-190'].art),do217Art=artSprite(aircraftCatalog['do-217'].art);
spriteSources.do217=()=>do217Art.sprite?[do217Art.sprite,aircraftPixelSpan('do-217')*.8]:spriteSources.do17();
spriteSources.ju87=()=>stukaArt.sprite?[stukaArt.sprite,aircraftPixelSpan('ju-87b')*.8]:spriteSources.foe();
for(const [n,id,date,boss,fin] of [[STAGE_DIEPPE,'dieppe-1942','1942-08-19','raid','Dieppe'],[STAGE_TUNIS,'tunezja-1943','1943-04','stukas','Tunezja']])
  battles[n-1]={id,date,player:'spitfire-ix',boss,finale:fin,bossEntrySeconds:45,balance:{bossHealth:100,bombDamage:0,weakpointDamage:0,targetBossSeconds:[35,60]}};
STAGE_INFO[STAGE_DIEPPE]={roman:'IV',title:'NAD DIEPPE',date:'19 SIERPNIA 1942',sub:'POLSKIE SKRZYDŁO · OSŁONA DESANTU'};
STAGE_INFO[STAGE_TUNIS]={roman:'V',title:'CYRK SKALSKIEGO',date:'KWIECIEŃ 1943',sub:'POLSKI ZESPÓŁ MYŚLIWSKI · TUNEZJA'};
ZONES_1920[STAGE_DIEPPE]=[[0,'LA MANCHE','FLOTA DESANTOWA'],[16,'NAD KANAŁEM','OSŁONA OKRĘTÓW'],[34,'DIEPPE','WYBRZEŻE FRANCJI · SCENERIA WYMYŚLONA']];
ZONES_1920[STAGE_TUNIS]=[[0,'TUNEZJA','POLOWE LOTNISKO'],[16,'NAD WADI','WOLNE POLOWANIE'],[34,'NAD FRONTEM','NASZE STANOWISKA · SCENERIA WYMYŚLONA']];
scenes1920[STAGE_DIEPPE]=paintedScene('assets/dieppe-1942-v1.jpg',-150,null);
scenes1920[STAGE_TUNIS]=paintedScene('assets/tunezja-1943-v1.jpg',-150,null);
// men from the sunk craft, in three dinghies between the ships (the rescue itself is in wybrzeze-1939.js)
RESCUE_AT[STAGE_DIEPPE]=[[70,1200],[385,830],[230,640]];
const is42=()=>stage===STAGE_DIEPPE||stage===STAGE_TUNIS;
const w42Player=spriteSources.player,w42Foe=spriteSources.foe;
spriteSources.player=()=>is42()&&spitArt.sprite?[spitArt.sprite,68]:w42Player();
spriteSources.foe=()=>stage===STAGE_DIEPPE&&fw190Art.sprite?[fw190Art.sprite,aircraftPixelSpan('fw-190')]:stage===STAGE_TUNIS&&bf109Art.sprite?[bf109Art.sprite,aircraftPixelSpan('bf-109')]:w42Foe();

// ---------- the campaign goes on after London
const west42=CAMPAIGNS.find(c=>c.id==='1940');if(west42){west42.last=STAGE_TUNIS;west42.sub='DYWIZJON 303 · DIEPPE · TUNEZJA'}
const w42Next=nextStageId;
nextStageId=function(n){return n===STAGE_LONDYN?STAGE_DIEPPE:n===STAGE_DIEPPE?STAGE_TUNIS:w42Next(n)};
const w42Advance=advanceStage;
advanceStage=function(){
  if(stage!==STAGE_LONDYN&&stage!==STAGE_DIEPPE)return w42Advance();
  const to=nextStageId(stage);beginVictoryFlight(()=>{state='play';startStage(to)});return true;
};

// ---------- what is guarded: three ships (Dieppe) or three positions (Tunisia), low on the screen
function placeGuards(n){
  const sea=n===STAGE_DIEPPE;
  guards=[0,1,2].map(k=>({k,x:[150,300,450][k],y:[700,672,706][k],hp:GUARD_HP,kind:sea?(k===1?'destroyer':'lct'):(k===1?'guns':'tanks'),flash:0,hunted:null,smoke:0}));
  raid42Clock=sea?7:6;drops42=[];guardsLost=0;guardsSaved=0;
}
const guardsUp=()=>guards.filter(g=>g.hp>0);
// a raider: Do 217 (level bombing run) or Ju 87 (dive), heading for a guarded target
function spawnRaider42(target,x,y,group){
  const up=guardsUp().filter(g=>!g.hunted);const g=target||up[Math.floor(Math.random()*up.length)]||guardsUp()[0];if(!g)return null;
  const sea=stage===STAGE_DIEPPE,sx=x!==undefined?x:g.x+(Math.random()<.5?-1:1)*rand(60,140);
  const e={role:'raider42',group:group||newGroup42(1),x:sx,y:y!==undefined?y:-70,hp:sea?9:6,age:0,fire:Infinity,speed:0,target:g,v:sea?70:95,dropped:false,dive:0,heading:Math.PI,gun:rand(1,2),move:raider42Move,sprite:sea?'do217':'ju87'};
  if(!g.hunted)g.hunted=e;foes.push(e);planesSent++;
  if(!target)label(g.x,g.y-60,sea?'DORNIER IDZIE NA OKRĘT!':'STUKA NAD STANOWISKIEM!','#ff9a7a');
  return e;
}
function raider42Move(e,dt){
  const g=e.target,sea=e.sprite==='do217';
  if(!e.dropped&&g&&g.hp>0){
    const aimY=g.y-(sea?210:170),dx=g.x-e.x;e.x+=Math.sign(dx)*Math.min(Math.abs(dx),40*dt);
    if(!sea&&e.y>aimY-150){e.dive=Math.min(1,e.dive+dt*1.4)}
    e.y+=e.v*(1+e.dive*1.6)*dt;
    if(e.y>=aimY){e.dropped=true;drops42.push({x:e.x,y:e.y,tx:g.x+rand(-8,8),ty:g.y,age:0,life:sea?1.3:.8,target:g});if(g.hunted===e)g.hunted=null;sound(180,.12,'triangle',.02)}
  }else{e.y+=e.v*dt*(e.dropped&&!sea?.6:1);if(!sea&&e.dropped){e.dive=Math.max(0,e.dive-dt);e.x+=(e.x<300?-1:1)*90*dt}}
  e.gun-=dt;if(e.gun<=0&&e.y>40&&e.y<640){e.gun=rand(1.6,2.4);const a=Math.atan2(player.y-e.y,player.x-e.x);shots.push({x:e.x,y:e.y+14,vx:Math.cos(a)*150,vy:Math.sin(a)*150})}
  if(e.y>860||e.x<-120||e.x>720){e.hp=0;e.y=-999}
}
function hitGuard(g){
  g.hp--;g.flash=.3;g.smoke=Math.max(g.smoke,1);burst(g.x,g.y,22);
  if(g.hp<=0){guardsLost++;label(g.x,g.y-40,stage===STAGE_DIEPPE?(g.kind==='destroyer'?'NISZCZYCIEL ZATOPIONY':'BARKA ZATOPIONA'):'STANOWISKO ZNISZCZONE','#ff9a7a');sound(70,.6,'sawtooth',.05)}
  else label(g.x,g.y-40,'TRAFIONY!','#ff9a7a');
}
function guardsTick(dt){
  for(const g of guards){g.flash=Math.max(0,g.flash-dt);if(g.hunted&&(g.hunted.hp<=0||g.hunted.y<-900||g.hunted.dropped))g.hunted=null}
  for(const d of drops42){d.age+=dt;if(d.age>=d.life&&!d.done){d.done=true;const g=d.target;if(g&&g.hp>0&&Math.abs(d.tx-g.x)<40)hitGuard(g);else burst(d.tx,d.ty,10)}}
  drops42=drops42.filter(d=>d.age<d.life+.6);
  if(!boss&&!(typeof finale!=='undefined'&&finale)&&t<(currentBattle.bossEntrySeconds-3)){raid42Clock-=dt;if(raid42Clock<=0&&guardsUp().length){raid42Clock=stage===STAGE_DIEPPE?rand(7,10):rand(5.5,8);spawnRaider42()}}
}

// ---------- the endings: the last raid on the fleet (IV), the Stuka raid (V)
function spawnFinal42(){
  const sea=stage===STAGE_DIEPPE;
  boss={x:-500,y:0,hp:100,max:100,fire:1,aircraft:false,kind:'final42',name:sea?'NALOT NA WYCOFUJĄCĄ SIĘ FLOTĘ':'WYPRAWA STUK',reward:9000,age:0,sent:0,clock:.5};
  label(300,330,sea?'FLOTA SIĘ WYCOFUJE · DORNIERY NADLATUJĄ':'WIELKA WYPRAWA JU 87 · BROŃ STANOWISK');sound(120,.6,'sawtooth');
}
function tickFinal42(b,dt){
  b.age+=dt;b.clock-=dt;
  if(b.sent<FINAL_42&&b.clock<=0&&guardsUp().length){b.clock=stage===STAGE_DIEPPE?6:5;const vg=newGroup42(3),up=guardsUp(),g=up[(b.sent/3)%up.length|0],x=clamp(g.x+rand(-60,60),120,480);
    for(const [dx,dy] of LD_VIC){const e=spawnRaider42(g,x+dx*.8,-70+dy,vg);if(e){e.final42=true;planesSent--}}b.sent+=3;planesSent+=3}
  const alive=foes.filter(e=>e.final42&&e.hp>0&&e.y>-900).length,done=b.sent-alive;b.hp=Math.max(0,100*(1-done/FINAL_42));
  if((b.sent>=FINAL_42||!guardsUp().length)&&!alive&&!drops42.some(d=>!d.done))endMission42(b);
}
function endMission42(b){
  const up=guardsUp().length,bonus=up*GUARD_BONUS,sea=stage===STAGE_DIEPPE;score+=b.reward+bonus;boss=null;hazards=[];shots=[];
  finale={phase:'tally',age:0,rows:tallyRows().concat([[(sea?'OKRĘTY CAŁE ×':'STANOWISKA CAŁE ×')+up,bonus],['ODPARTE NALOTY ×'+guardsSaved,0]])};
  label(300,200,(sea?'FLOTA OSŁONIĘTA':'STUKI ODPARTE')+' +'+b.reward);if(up)label(300,230,(sea?'OKRĘTY CAŁE +':'STANOWISKA CAŁE +')+bonus,'#a7e0b0');
}

// ---------- hooks
const w42Stage=startStage;
startStage=function(n){
  w42Stage(n);if(!is42()){guards=[];drops42=[];return}
  placeGuards(n);
  label(300,520,n===STAGE_DIEPPE?'SUPERMARINE SPITFIRE · POLSKIE SKRZYDŁO':'SUPERMARINE SPITFIRE · CYRK SKALSKIEGO');
  statusEl.textContent=n===STAGE_DIEPPE?'19 VIII 1942 · Osłaniaj flotę pod Dieppe — czerwony krąg to okręt, na który idzie bombowiec; zielony krąg to rozbitkowie':'IV 1943 · Tunezja — Stuki nurkują na nasze stanowiska, zestrzel je przed zrzutem';
};
const w42Start=start;
start=function(){guards=[];drops42=[];w42Start()};
const w42Update=update;
update=function(dt){
  w42Update(dt);if(!is42()||state!=='play'||paused||(typeof briefing!=='undefined'&&briefing)||(typeof intro!=='undefined'&&intro))return;
  if(stage===STAGE_DIEPPE){ground.length=0;if(typeof troops!=='undefined'){troops.length=0;trenches.length=0}}
  if(!(typeof finale!=='undefined'&&finale))guardsTick(dt);
};
const w42Down=downFoe;
downFoe=function(e){w42Down(e);
  if(e.role==='raider42'){const pts=e.dropped?300:RAIDER_SAVE;score+=pts*(double>0?2:1);if(!e.dropped){guardsSaved++;if(e.target&&e.target.hunted===e)e.target.hunted=null}
    label(e.x,e.y,(e.sprite==='do217'?'DORNIER':'STUKA')+(e.dropped?' +':' · ZRZUT UDAREMNIONY +')+pts,'#ffba70')}};
const w42Boss=spawnBoss,w42Tick=tickBoss,w42Battery=drawBattery;
spawnBoss=function(){if(is42())spawnFinal42();else w42Boss()};
tickBoss=function(b,dt){if(b.kind==='final42')tickFinal42(b,dt);else w42Tick(b,dt)};
drawBattery=function(b){if(b.kind!=='final42')w42Battery(b)};
const w42DrawFoe=drawFoe;
drawFoe=function(e){
  if(e.role==='raider42'){const b=bakedFor(e.sprite);if(b){drawBaked(b,e.x,e.y,Math.PI,{flash:e.flash>0?.75:0,shadow:[14-e.dive*8,20-e.dive*12],scale:1-e.dive*.18,prop:e.sprite==='ju87'?8:0});return}}
  w42DrawFoe(e);
};

// The ships and positions sit on the ground layer, under the aircraft.
function drawShip(g){
  const L=g.kind==='destroyer'?118:70,Wd=g.kind==='destroyer'?20:24,x=g.x,y=g.y;
  ctx.save();ctx.translate(x,y);
  // wake
  // wake: foam behind the stern and two arms opening out, flickering a little
  ctx.fillStyle='rgba(235,245,245,.3)';ctx.beginPath();ctx.moveTo(-Wd/2+2,L/2);ctx.lineTo(Wd/2-2,L/2);ctx.lineTo(Wd*.25,L/2+70);ctx.lineTo(-Wd*.25,L/2+70);ctx.closePath();ctx.fill();
  ctx.lineWidth=1.6;for(const sd of [-1,1])for(let k=0;k<6;k++){ctx.strokeStyle=`rgba(235,245,245,${.5-k*.08})`;ctx.beginPath();ctx.moveTo(sd*(Wd/2+k*13),L/2-10+k*9+Math.sin(t*5+k)*1.2);ctx.lineTo(sd*(Wd/2+(k+1)*13),L/2-10+(k+1)*9+Math.sin(t*5+k+1)*1.2);ctx.stroke()}
  ctx.globalAlpha=1;ctx.fillStyle='rgba(235,245,245,.35)';ctx.beginPath();ctx.ellipse(0,-L/2-2,Wd*.45,5,0,0,7);ctx.fill();
  ctx.fillStyle=g.flash>0?'#d8d0c0':'#6e7676';ctx.strokeStyle='#2c3232';ctx.lineWidth=1.2;ctx.beginPath();
  if(g.kind==='destroyer'){ctx.moveTo(0,-L/2);ctx.quadraticCurveTo(Wd/2,-L/4,Wd/2,L/3);ctx.lineTo(Wd/2-3,L/2);ctx.lineTo(-Wd/2+3,L/2);ctx.lineTo(-Wd/2,L/3);ctx.quadraticCurveTo(-Wd/2,-L/4,0,-L/2)}
  else{ctx.moveTo(-Wd/2,-L/2+4);ctx.lineTo(Wd/2,-L/2+4);ctx.lineTo(Wd/2,L/2);ctx.lineTo(-Wd/2,L/2);ctx.closePath()}
  ctx.fill();ctx.stroke();
  if(g.kind==='destroyer'){ctx.fillStyle='#4d5555';ctx.fillRect(-6,-18,12,26);ctx.fillStyle='#3a3f3f';ctx.beginPath();ctx.arc(0,-34,5,0,7);ctx.arc(0,30,5,0,7);ctx.fill();ctx.fillStyle='#2a2a2a';ctx.fillRect(-3,10,6,8)}
  else{ctx.fillStyle='#4e5a4a';ctx.fillRect(-Wd/2+4,-L/2+10,Wd-8,L-22);ctx.fillStyle='#3d4a37';for(const yy of [-18,4])ctx.fillRect(-6,yy,12,14);ctx.fillStyle='#575f5f';ctx.fillRect(-Wd/2,-L/2,Wd,5)}
  ctx.restore();
}
function drawPosition(g){
  const x=g.x,y=g.y;ctx.save();ctx.translate(x,y);
  ctx.strokeStyle='#8a7550';ctx.lineWidth=7;ctx.beginPath();ctx.arc(0,0,34,0,7);ctx.stroke();ctx.strokeStyle='#b49a6a';ctx.lineWidth=2;ctx.setLineDash&&ctx.setLineDash([5,3]);ctx.beginPath();ctx.arc(0,0,34,0,7);ctx.stroke();ctx.setLineDash&&ctx.setLineDash([]);
  ctx.fillStyle=g.flash>0?'#e8dcc0':'#5d5a3a';
  if(g.kind==='tanks'){for(const [dx,dy] of [[-12,-6],[12,6]]){ctx.save();ctx.translate(dx,dy);ctx.fillRect(-7,-11,14,22);ctx.fillStyle='#3e3c27';ctx.beginPath();ctx.arc(0,1,5,0,7);ctx.fill();ctx.fillRect(-1,-14,2,12);ctx.restore();ctx.fillStyle=g.flash>0?'#e8dcc0':'#5d5a3a'}}
  else{for(const dx of [-12,12]){ctx.save();ctx.translate(dx,4);ctx.fillRect(-5,-4,10,8);ctx.fillStyle='#3e3c27';ctx.fillRect(-1.2,-18,2.4,16);ctx.restore();ctx.fillStyle=g.flash>0?'#e8dcc0':'#5d5a3a'}}
  ctx.restore();
}
const w42Background=background;
background=function(){
  w42Background();if(!is42()||state!=='play'||!guards.length)return;
  for(const g of guards){
    if(g.hp<=0){ctx.save();ctx.globalAlpha=.75;ctx.fillStyle=stage===STAGE_DIEPPE?'rgba(30,40,40,.55)':'rgba(30,25,15,.6)';ctx.beginPath();ctx.ellipse(g.x,g.y,26,16,0,0,7);ctx.fill();ctx.restore()}
    else if(stage===STAGE_DIEPPE)drawShip(g);else drawPosition(g);
    if(g.hp>0&&g.hp<GUARD_HP){for(let i=0;i<4;i++){const a=(t*.8+i*.25)%1;ctx.fillStyle=`rgba(40,38,36,${.35*(1-a)})`;ctx.beginPath();ctx.arc(g.x+8+a*30,g.y-10-a*60,6+a*14,0,7);ctx.fill()}}
  }
  // bombs falling: a dark shape closing on its shadow, then a splash or a burst of sand
  for(const d of drops42){const a=clamp(d.age/d.life,0,1);
    if(a<1){const x=d.x+(d.tx-d.x)*a,y=d.y+(d.ty-d.y)*a;ctx.fillStyle='rgba(20,20,20,.35)';ctx.beginPath();ctx.ellipse(d.tx,d.ty,4+a*3,2+a*2,0,0,7);ctx.fill();ctx.fillStyle='#262626';ctx.beginPath();ctx.ellipse(x,y,3.2-a,5-a*2,0,0,7);ctx.fill()}
    else{const s=(d.age-d.life)/.6;ctx.strokeStyle=stage===STAGE_DIEPPE?`rgba(240,250,250,${1-s})`:`rgba(210,180,130,${1-s})`;ctx.lineWidth=3;ctx.beginPath();ctx.arc(d.tx,d.ty,6+s*26,0,7);ctx.stroke()}}
};
const w42Draw=draw;
draw=function(){
  w42Draw();
  if(!is42()||state!=='play'||!guards.length||(typeof briefing!=='undefined'&&briefing)||(typeof intro!=='undefined'&&intro))return;
  for(const g of guards){if(g.hp<=0)continue;
    ctx.save();ctx.fillStyle='#0c1713aa';ctx.fillRect(g.x-18,g.y+44,36,4);ctx.fillStyle=g.hp>1?'#83ba8c':'#dc7957';ctx.fillRect(g.x-18,g.y+44,36*g.hp/GUARD_HP,4);
    if(g.hunted&&g.hunted.hp>0){const p=.5+.5*Math.sin(t*9);ctx.strokeStyle='#ff5a3c';ctx.globalAlpha=.5+.5*p;ctx.lineWidth=2.5;ctx.setLineDash&&ctx.setLineDash([6,5]);ctx.beginPath();ctx.arc(g.x,g.y,48+4*p,0,7);ctx.stroke();ctx.setLineDash&&ctx.setLineDash([]);
      ctx.globalAlpha=1;ctx.fillStyle='#ff5a3c';ctx.font='bold 16px Georgia';ctx.textAlign='center';ctx.fillText('!',g.x,g.y-54)}
    ctx.restore()}
  ctx.save();ctx.textAlign='right';ctx.font='10px monospace';ctx.fillStyle=guardsLost?'#f0a27d':'#a7e0b0';
  ctx.fillText((stage===STAGE_DIEPPE?'FLOTA: ':'STANOWISKA: ')+guardsUp().length+' / 3',584,boss?152:138);ctx.restore();
};
// the card under the score entry when the campaign ends in Tunisia
const w42Card=draw;
draw=function(){w42Card();
  if(!paused&&state==='scoreentry'&&typeof flightBossCleared!=='undefined'&&flightBossCleared&&stage===STAGE_TUNIS){
    ctx.fillStyle='#101d18';ctx.fillRect(60,520,480,100);centerText('NA ZACHODZIE 1940–1945',545,13,'#b6c4a6');centerText('DIEPPE 1942 · TUNEZJA 1943',577,14,'#e7cc8b');centerText('Pięć misji ukończonych · dalsze w przygotowaniu',605,13,'#b6c4a6')}
};
