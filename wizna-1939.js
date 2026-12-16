'use strict';
// VII  WIZNA, 7–10 September 1939. Loaded after wybrzeze-1939.js and uses its raid engine.
//      Over Podlasie to the hills above the Narew, where Capt. Władysław Raginis holds the concrete
//      bunkers of the Wizna position against Guderian's armour. The Ju 87s dive on the bunkers (each
//      shows its target with a ring), the German guns beyond the river shell them (the impact points are
//      marked first), and German engineers lay pontoon bridges over the Narew: once one stands, tanks come
//      across and fire on the bunkers. Bombs (B) break the bridges and the tanks on them; three broken
//      crossings and the raid spent stop the assault. Every bunker still standing is a bonus.
// History and fiction: some 720 men held the Wizna position from 7 to 10 September 1939 against the
// German XIX Army Corps; it is often called "40 to 1" or the Polish Thermopylae. The position fell on
// 10 September and Raginis died in his last bunker. No Polish fighter flew over Wizna: the fighter,
// the bonuses and every placement are arcade inventions; the ground is in the spirit of the place.
const STAGE_WIZNA=11.375;
const WZ_BUNKERS=[[96,497],[307,601],[483,638],[532,496],[200,690]],WZ_BUNKER_HP=3,WZ_BUNKER_BONUS=900,WZ_RAID=12,
  WZ_RIVER=[200,295],WZ_CROSS=[150,455],WZ_BUILD=9,WZ_REBUILD=7,WZ_HALT=392,WZ_TANK_GAP=4.0,WZ_TANK_SPEED=26,WZ_GUN=4.5,WZ_ART=5.5,WZ_BREAK=3,
  WZ_TANK_ROT=Math.PI; // the sprite's gun points up; these drive south
let wzCross=[],wzTanks=[],wzBroken=0,wzArt=0,wzFloat=[];
COAST_STAGES.add(STAGE_WIZNA);
battles[STAGE_WIZNA-1]={id:'wizna-1939',date:'1939-09-08',player:'pzl-p11c',boss:'wz-assault',finale:'Wizna',bossEntrySeconds:45,balance:{bossHealth:100,bombDamage:0,weakpointDamage:0,targetBossSeconds:[40,80]}};
STAGE_INFO[STAGE_WIZNA]={roman:'VII',title:'WIZNA',date:'7–10 WRZEŚNIA 1939',sub:'SCHRONY KPT. RAGINISA · PRZEPRAWY NA NARWI'};
STAGE_INFO[STAGE_BZURA].roman='VIII';STAGE_INFO[STAGE_KRESY].roman='IX';
ZONES_1920[STAGE_WIZNA]=[[0,'PODLASIE','WSIE · POLA · SZOSA NA WIZNĘ'],[16,'WIZNA','KOŚCIÓŁ · LASY NAD NARWIĄ'],[34,'GÓRA STRĘKOWA','SCHRONY NAD NARWIĄ · SCENERIA INSPIROWANA MIEJSCEM']];
scenes1920[STAGE_WIZNA]=paintedScene('assets/wizna-1939-v1.jpg',-150,null);

// ---------- stage order: Brzesko -> Wizna -> Bzura
CAMPAIGNS[1].sub='KRAKÓW → WARSZAWA → WESTERPLATTE → HEL → RADOMSKO → BRZESKO → WIZNA → BZURA → KRESY · DZIEWIĘĆ ETAPÓW';
const WZ_NEXT={[STAGE_BRZESKO]:STAGE_WIZNA,[STAGE_WIZNA]:STAGE_BZURA};
const wzNext=nextStageId;
nextStageId=function(n){return WZ_NEXT[n]??wzNext(n)};
const wzAdvance=advanceStage;
advanceStage=function(){
  const to=WZ_NEXT[stage];if(to===undefined)return wzAdvance();
  beginVictoryFlight(()=>{state='play';startStage(to)});return true;
};
const wzStage=startStage;
startStage=function(n){
  wzStage(n);wzCross=[];wzTanks=[];wzBroken=0;wzArt=0;wzFloat=[];if(n!==STAGE_WIZNA)return;
  label(300,520,'PZL P.11c · 8 WRZEŚNIA 1939');
  statusEl.textContent='WIZNA 1939 · Broń schronów kpt. Raginisa: Stukasy nurkują na schrony, bombami (B) zrywaj mosty pontonowe na Narwi';
};

// ---------- the assault: the coast raid with bunkers for targets, plus the guns and the crossings
const wzSpawnRaid=spawnCoastRaid;
spawnCoastRaid=function(){
  if(stage!==STAGE_WIZNA)return wzSpawnRaid();
  boss={x:-500,y:0,hp:100,max:100,fire:1,aircraft:false,kind:'coastraid',name:'NATARCIE NA WIZNĘ',reward:11000,age:0,done:0,sent:0,clock:2,
    total:WZ_RAID,scars:[],salvo:0,turn:0,turrets:[],
    targets:WZ_BUNKERS.map(([x,y],k)=>({x,y,hw:15,hh:13,hp:WZ_BUNKER_HP,max:WZ_BUNKER_HP,name:'SCHRON '+(k+1),words:['TRAFIONY','ZNISZCZONY']}))};
  wzCross=WZ_CROSS.map((x,k)=>({x,state:'build',p:k?-.4:0,clock:0,tank:WZ_TANK_GAP*(k?1.4:.5)}));wzTanks=[];wzBroken=0;wzArt=4;
  label(300,330,'GUDERIAN NAD NARWIĄ · BROŃ SCHRONÓW');label(300,360,'MOSTY PONTONOWE · BOMBY (B) NA PRZEPRAWY','#ffd27a');sound(120,.6,'sawtooth');
};
const wzTickRaid=tickCoastRaid;
tickCoastRaid=function(b,dt){
  if(stage!==STAGE_WIZNA)return wzTickRaid(b,dt);
  b.age+=dt;b.clock-=dt;
  if(b.sent<b.total&&b.clock<=0){const k=b.sent+1;(k%4===0?coastLevel:coastDive)();b.clock=k%4===0?4.4:k%3===0?1.7:2.1}
  coastResolved();tickCrossings(dt);tickTanks(b,dt);
  wzArt-=dt;if(wzArt<=0){wzArt=WZ_ART;artillerySalvo(b)}
  // out of bombs with bridges still to break: a supply drop
  coastSupply-=dt;if(ammo<2&&wzBroken<WZ_BREAK&&coastSupply<=0){coastSupply=9;item(clamp(player.x+rand(-80,80),60,540),200,'ammo');label(300,300,'ZRZUT AMUNICJI · BOMBY NA PRZEPRAWY','#ffd27a')}
  const raidPart=Math.max(0,1-b.done/b.total),crossPart=Math.max(0,1-wzBroken/WZ_BREAK);b.hp=100*(raidPart*.5+crossPart*.5);
  if(b.done>=b.total&&wzBroken<WZ_BREAK&&!b.nagged){b.nagged=true;label(300,330,'NALOT ODPARTY · TERAZ PRZEPRAWY: BOMBY (B) NA MOSTY','#ffd27a')}
  if(b.done>=b.total&&wzBroken>=WZ_BREAK)wzEnd(b);
};
function wzEnd(b){
  const whole=b.targets.filter(g=>g.hp>0),bonus=whole.length*WZ_BUNKER_BONUS;
  score+=b.reward+bonus;boss=null;hazards=[];shots=[];coastBombs=[];coastShells=[];
  for(const k of wzTanks)if(k.hp>0)k.retreat=true;
  finale={phase:'tally',age:0,rows:tallyRows()};
  label(300,200,'NATARCIE WSTRZYMANE +'+b.reward);
  label(300,230,whole.length?'SCHRONY CAŁE: '+whole.length+' · +'+bonus:'SCHRONY ROZBITE','#a7e0b0');
}
// German engineers lay a bridge from the far bank; once it reaches ours, tanks come over it.
function tickCrossings(dt){
  for(const c of wzCross){
    if(c.state==='build'){c.p+=dt/WZ_BUILD;if(c.p>=1){c.p=1;c.state='ready';label(c.x,WZ_RIVER[0]-16,'MOST GOTOWY · CZOŁGI!','#ff9a7a');sound(90,.4,'square',.03)}}
    else if(c.state==='ready'){c.tank-=dt;if(c.tank<=0&&wzTanks.filter(k=>k.hp>0).length<3){c.tank=WZ_TANK_GAP;
      wzTanks.push({x:c.x,y:96,hp:2,gun:WZ_GUN*.6,flash:0,muzzle:0,cross:c,dead:0,tx:c.x+rand(-55,55),halt:WZ_HALT+rand(-10,24)})}}
    else if(c.state==='gone'){c.clock-=dt;if(c.clock<=0&&wzBroken<WZ_BREAK){c.state='build';c.p=0}}
  }
  for(const f of wzFloat){f.life-=dt;f.y+=f.vy*dt;f.x+=f.vx*dt}wzFloat=wzFloat.filter(f=>f.life>0);
}
const wzOnRiver=y=>y>WZ_RIVER[0]-6&&y<WZ_RIVER[1]+6;
function tickTanks(b,dt){
  for(const k of wzTanks){
    if(k.hp<=0){k.dead+=dt;continue}
    k.flash=Math.max(0,k.flash-dt);k.muzzle=Math.max(0,k.muzzle-dt);
    if(wzOnRiver(k.y)&&k.cross.state!=='ready'){k.hp=0;k.sunk=true;score+=600;label(k.x+50,k.y,'CZOŁG W NARWI +600','#a7e0b0');explode(k.x,k.y,22,'ground');continue}
    if(k.y<k.halt){k.y+=WZ_TANK_SPEED*dt;if(k.y>WZ_RIVER[1]+12)k.x+=(k.tx-k.x)*Math.min(1,dt*.9);continue}
    k.gun-=dt;if(k.gun>0)continue;k.gun=WZ_GUN;
    const live=b.targets.filter(g=>g.hp>0);if(!live.length)continue;
    const g=live.reduce((a,q)=>Math.hypot(q.x-k.x,q.y-k.y)<Math.hypot(a.x-k.x,a.y-k.y)?q:a);
    k.aim=Math.atan2(g.y-k.y,g.x-k.x);k.muzzle=.12;sound(70,.25,'sawtooth',.04);
    coastShells.push({fx:k.x,fy:k.y,x:g.x+rand(-24,24),y:g.y+rand(-20,20),clock:1.2,life:1.2});
  }
  wzTanks=wzTanks.filter(k=>k.hp>0||k.dead<14);
}
// The German batteries beyond the Narew: three shells on a bunker or on you, marked before they land.
function artillerySalvo(b){
  const live=b.targets.filter(g=>g.hp>0),atPlayer=!live.length||Math.random()<.35,aim=atPlayer?{x:player.x,y:player.y}:live[Math.floor(rand(0,live.length))];
  for(let k=0;k<3;k++)coastShells.push({fx:clamp(aim.x+rand(-70,70),20,580),fy:88,x:aim.x+rand(-34,34),y:aim.y+rand(-26,26),clock:1.7+k*.16,life:1.7+k*.16});
  sound(48,.45,'sawtooth',.035);
}
// Your bombs: on a crossing (built or still building) and on the tanks.
const wzDetonate=detonate;
detonate=function(x,y,radius,damageBoss=false,source='bomb'){
  wzDetonate(x,y,radius,damageBoss,source);
  if(stage!==STAGE_WIZNA||!coastRaidOn()||source!=='bomb')return;
  const mid=(WZ_RIVER[0]+WZ_RIVER[1])/2;
  for(const c of wzCross){
    if(c.state==='gone'||(c.state==='build'&&c.p<.08)||Math.abs(x-c.x)>30||y<WZ_RIVER[0]-16||y>WZ_RIVER[1]+16)continue;
    const built=c.state==='ready',pts=built?1200:700;c.state='gone';c.clock=WZ_REBUILD;wzBroken++;score+=pts;
    for(let i=0;i<7;i++)wzFloat.push({x:c.x+rand(-14,14),y:WZ_RIVER[0]+rand(0,(WZ_RIVER[1]-WZ_RIVER[0])*Math.max(.2,c.p)),vx:rand(-6,6),vy:rand(-3,3),r:rand(0,3),life:rand(5,9)});
    c.p=0;explode(c.x,mid,34,'ground');
    label(c.x+(c.x<300?90:-90),mid,(built?'MOST ZERWANY +':'BUDOWA PRZERWANA +')+pts+' · '+Math.min(wzBroken,WZ_BREAK)+'/'+WZ_BREAK,'#a7e0b0');
  }
  for(const k of wzTanks){if(k.hp<=0||Math.hypot(k.x-x,k.y-y)>32)continue;k.hp--;k.flash=.2;
    if(k.hp<=0){score+=800;label(k.x+60,k.y,'CZOŁG ZNISZCZONY +800','#a7e0b0');explode(k.x,k.y,28,'ground')}else{score+=200;label(k.x+60,k.y,'CZOŁG TRAFIONY +200','#ffba70')}}
};
// Rockets stop the tanks as well, two to a tank; the bridges take a bomb.
const wzLive=(x,y)=>stage===STAGE_WIZNA&&coastRaidOn()?wzTanks.find(k=>k.hp>0&&Math.abs(k.x-x)<20&&Math.abs(k.y-y)<24):undefined;
const wzStop=rocketStop,wzRocket=rocketGround;
rocketStop=(x,y)=>!!wzLive(x,y)||wzStop(x,y);
rocketGround=function(x,y){
  wzRocket(x,y);const k=wzLive(x,y);if(!k)return;k.hp--;k.flash=.2;
  if(k.hp<=0){score+=800;label(k.x+60,k.y,'CZOŁG ZNISZCZONY +800','#a7e0b0');explode(k.x,k.y,28,'ground')}else{score+=200;label(k.x+60,k.y,'CZOŁG TRAFIONY +200','#ffba70')}
};
coastExtraHud=b=>'SCHRONY: '+b.targets.map(g=>g.hp===g.max?'■':g.hp>0?'▣':'□').join('')+' · MOSTY ZERWANE: '+Math.min(wzBroken,WZ_BREAK)+'/'+WZ_BREAK;

// ---------- drawing: bunkers, bridges, tanks
function drawBunker(x,y,hp){
  ctx.save();ctx.translate(x,y);
  ctx.fillStyle='rgba(0,0,0,.32)';ctx.beginPath();ctx.ellipse(4,5,17,14,0,0,7);ctx.fill();
  if(hp<=0){ctx.fillStyle='#55524a';for(const [a,b,r] of [[-7,-3,8],[5,3,8],[-1,7,6],[7,-6,6]]){ctx.beginPath();ctx.arc(a,b,r,0,7);ctx.fill()}
    ctx.restore();drawBlob(BLOB.fire,x,y,6+Math.sin(t*13+x)*2,.85,true);drawBlob(BLOB.smoke,x+4,y-12,18,.7);return}
  ctx.fillStyle='#a9a69c';ctx.beginPath();ctx.roundRect?ctx.roundRect(-15,-12,30,25,6):ctx.rect(-15,-12,30,25);ctx.fill();
  ctx.fillStyle='#c4c1b6';ctx.fillRect(-11,-8,22,15);ctx.strokeStyle='#6f6c63';ctx.lineWidth=1;ctx.strokeRect(-11,-8,22,15);
  ctx.fillStyle='#1f1e1a';ctx.fillRect(-7,-13,14,3); // the embrasure looks north, over the river
  if(hp<WZ_BUNKER_HP){ctx.strokeStyle='#4a463e';ctx.beginPath();ctx.moveTo(-9,-4);ctx.lineTo(-2,2);ctx.lineTo(4,-1);ctx.stroke();
    if(hp<WZ_BUNKER_HP-1){ctx.fillStyle='rgba(30,24,18,.55)';ctx.beginPath();ctx.arc(5,4,7,0,7);ctx.fill()}
    ctx.restore();drawBlob(BLOB.smoke,x+5,y-11,hp<WZ_BUNKER_HP-1?15:10,.5);return}
  ctx.restore();
}
function drawPontoon(c){
  if(c.state==='gone'||c.p<=0)return;const y0=WZ_RIVER[0]-4,len=(WZ_RIVER[1]-WZ_RIVER[0]+8)*c.p;
  ctx.save();ctx.fillStyle='#3f4a48';for(let y=y0+6;y<y0+len;y+=15){ctx.beginPath();ctx.ellipse(c.x-12,y,4,6,0,0,7);ctx.ellipse(c.x+12,y,4,6,0,0,7);ctx.fill()}
  ctx.fillStyle='#7a6648';ctx.fillRect(c.x-11,y0,22,len);ctx.strokeStyle='#4f402c';ctx.lineWidth=1;
  for(let y=y0+4;y<y0+len;y+=5){ctx.beginPath();ctx.moveTo(c.x-11,y);ctx.lineTo(c.x+11,y);ctx.stroke()}
  if(c.state==='build'){const ty=y0+len;ctx.fillStyle='#46514d';ctx.beginPath();ctx.ellipse(c.x,ty+7,9,6,0,0,7);ctx.fill();ctx.fillStyle='#2c2f2a';for(const dx of [-4,0,4]){ctx.beginPath();ctx.arc(c.x+dx,ty+7,1.8,0,7);ctx.fill()}
    ctx.strokeStyle='rgba(230,240,245,.35)';ctx.beginPath();ctx.ellipse(c.x,ty+8,13,9,0,0,7);ctx.stroke()}
  ctx.restore();
}
function drawTank(k){
  const s=bakedFor('rd_tank');
  if(k.hp<=0){if(k.sunk){if(k.dead<3){ctx.strokeStyle='rgba(230,240,245,'+(.5*(1-k.dead/3))+')';ctx.lineWidth=2;ctx.beginPath();ctx.arc(k.x,k.y,10+k.dead*8,0,7);ctx.stroke()}return}
    ellipseDetail(k.x,k.y,17,13,'#14110c88');if(s)drawBaked(s,k.x,k.y,WZ_TANK_ROT,{dark:.72,shadow:false});drawBlob(BLOB.smoke,k.x+3,k.y-7,15,.7);drawBlob(BLOB.fire,k.x,k.y,6+Math.sin(t*30+k.x)*2,.9,true);return}
  if(s)drawBaked(s,k.x,k.y,WZ_TANK_ROT,{flash:k.flash>0?.7:0,shadow:[3,4]});else{ctx.fillStyle='#3f4640';ctx.fillRect(k.x-9,k.y-13,18,26)}
  if(k.muzzle>0&&k.aim!==undefined)drawBlob(BLOB.flash,k.x+Math.cos(k.aim)*16,k.y+Math.sin(k.aim)*16,7,.95,true);
}
function drawWiznaGround(){
  if(stage!==STAGE_WIZNA||state!=='play')return;const dy=coastDy(),b=coastRaidOn()?boss:null;
  ctx.save();ctx.beginPath();ctx.rect(0,fieldTop(),W,800-fieldTop());ctx.clip();
  for(const c of wzCross)drawPontoon(c);
  for(const f of wzFloat){ctx.save();ctx.translate(f.x,f.y);ctx.rotate(f.r);ctx.globalAlpha=Math.min(1,f.life/2);ctx.fillStyle='#6a5840';ctx.fillRect(-8,-2,16,4);ctx.restore()}
  const bunkers=b?b.targets:WZ_BUNKERS.map(([x,y])=>({x,y,hp:WZ_BUNKER_HP}));for(const g of bunkers)drawBunker(g.x,g.y+dy,g.hp);
  for(const k of wzTanks)drawTank(k);
  ctx.restore();
}
const wzBackground=background;
background=function(){wzBackground();drawWiznaGround()};
