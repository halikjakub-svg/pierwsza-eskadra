'use strict';
// September 1939 on the coast: two stages between Warsaw and Radomsko. Loaded after kresy-1939.js.
// III  WESTERPLATTE, 2 September. A PZL P.11c over the Danzig harbour mouth. At the end the Ju 87s
//      come for the guardhouses of the Military Transit Depot: each Stuka shows its target with a ring
//      and has to be shot down before it lets go; He 111s cross the peninsula with a stick of bombs
//      (a dashed line warns where). In the port canal the battleship Schleswig-Holstein fires
//      salvos: the impact points are marked first, and bombs (B) on its two turrets silence it.
//      Every guardhouse still standing is a bonus.
// IV   HEL, 3 September. Over the Hel Peninsula to the naval harbour, where the destroyer ORP Wicher
//      and the minelayer ORP Gryf lie at the quay. The raid goes for the ships; their own AA guns
//      fire with you. Every ship still afloat is a bonus.
// History and fiction: the Westerplatte garrison (some 200 men under Maj. Henryk Sucharski) held
// from 1 to 7 September 1939 under fire from the Schleswig-Holstein and two great Stuka raids on
// 2 September; Polish aircraft never flew over it. On 3 September German aircraft sank ORP Wicher
// and ORP Gryf at Hel, which surrendered only on 2 October. The defending fighter, the guardhouse and
// ship bonuses and every placement are arcade inventions; the ground is in the spirit of the places.
const STAGE_WESTERPLATTE=9.75,STAGE_HEL=10.125;
const WP_POSTS=[[455,190],[300,300],[404,428],[532,560],[318,655]],WP_POST_HP=2,WP_POST_BONUS=800,WP_RAID=10,
  WP_SHIP={x:171,y:290,len:300},WP_TURRET_HP=4,WP_SALVO=5.5,WP_WARN=1.7,
  HEL_SHIPS=[{name:'WICHER',x:90,y:465,len:270},{name:'GRYF',x:162,y:470,len:240}],HEL_SHIP_HP=4,HEL_SHIP_BONUS=2500,HEL_RAID=16,
  COAST_WARN=1.3,COAST_STUKA_HP=5,COAST_HE_HP=8,COAST_RELEASE_MIN=200;
let coastBombs=[],coastShells=[],coastTracers=[],coastSent=0,coastAA=0,coastSupply=0;
for(const [n,id,date,boss,fin] of [[STAGE_WESTERPLATTE,'westerplatte-1939','1939-09-02','wp-raid','Westerplatte'],[STAGE_HEL,'hel-1939','1939-09-03','hel-raid','Port wojenny Hel']])
  battles[n-1]={id,date,player:'pzl-p11c',boss,finale:fin,bossEntrySeconds:45,balance:{bossHealth:100,bombDamage:0,weakpointDamage:0,targetBossSeconds:[35,70]}};
STAGE_INFO[STAGE_WESTERPLATTE]={roman:'III',title:'WESTERPLATTE',date:'2 WRZEŚNIA 1939',sub:'WOJSKOWA SKŁADNICA TRANZYTOWA · STUKASY I PANCERNIK'};
STAGE_INFO[STAGE_HEL]={roman:'IV',title:'HEL',date:'3 WRZEŚNIA 1939',sub:'PORT WOJENNY · ORP WICHER I ORP GRYF'};
// the coast comes after Warsaw, so the later stages move down two places
STAGE_INFO[STAGE_RADOMSKO].roman='V';STAGE_INFO[STAGE_BRZESKO].roman='VI';STAGE_INFO[STAGE_BZURA].roman='VII';STAGE_INFO[STAGE_KRESY].roman='VIII';
ZONES_1920[STAGE_WESTERPLATTE]=[[0,'NOWY PORT','NABRZEŻA · DŹWIGI · PAROWCE'],[16,'WISŁOUJŚCIE','TWIERDZA · KANAŁ PORTOWY'],[34,'WESTERPLATTE','WARTOWNIE · SCENERIA INSPIROWANA MIEJSCEM']];
ZONES_1920[STAGE_HEL]=[[0,'MIERZEJA HELSKA','WIEŚ RYBACKA · ZATOKA PUCKA'],[16,'LASY NA MIERZEI','BUNKRY · WYDMY'],[34,'HEL','PORT WOJENNY · SCENERIA INSPIROWANA MIEJSCEM']];
scenes1920[STAGE_WESTERPLATTE]=paintedScene('assets/westerplatte-1939-v1.jpg',-60,null);
scenes1920[STAGE_HEL]=paintedScene('assets/hel-1939-v1.jpg',-60,null);
const shipArt={schleswig:artSprite('assets/schleswig-holstein-topdown-v1.png'),wicher:artSprite('assets/orp-wicher-topdown-v1.png'),gryf:artSprite('assets/orp-gryf-topdown-v1.png')};
// Wizna (wizna-1939.js) joins this set: the same raid, other ground.
const COAST_STAGES=new Set([STAGE_WESTERPLATTE,STAGE_HEL]);
const isCoast=()=>COAST_STAGES.has(stage);
let coastExtraHud=b=>'';
const coastFoe=spriteSources.foe;
spriteSources.foe=()=>isCoast()&&bf109Art.sprite?[bf109Art.sprite,aircraftPixelSpan('bf-109')]:coastFoe();

// ---------- stage order: Warszawa -> Westerplatte -> Hel -> Radomsko
CAMPAIGNS[1].sub='KRAKÓW → WARSZAWA → WESTERPLATTE → HEL → RADOMSKO → BRZESKO → BZURA → KRESY · OSIEM ETAPÓW';
const COAST_NEXT={[STAGE_WARSZAWA]:STAGE_WESTERPLATTE,[STAGE_WESTERPLATTE]:STAGE_HEL,[STAGE_HEL]:STAGE_RADOMSKO};
const coastNext=nextStageId;
nextStageId=function(n){return COAST_NEXT[n]??coastNext(n)};
const coastAdvance=advanceStage;
advanceStage=function(){
  const to=COAST_NEXT[stage];if(to===undefined)return coastAdvance();
  beginVictoryFlight(()=>{state='play';startStage(to)});return true;
};
const coastStage=startStage;
// Anchored to the water on the bay side of the scrolling peninsula.
const helStations=[[48,2170],[65,1530],[46,1030]],helHold=2.25,helRadius=58;
let helBoats=[],helSaved=0;
function helBoatY(boat){return boat.y+coastDy()}
function helRescueTick(dt){
  if(stage!==STAGE_HEL||paused||boss||finale||dt<=0||!scenes1920[stage].ready)return;
  for(const boat of helBoats){
    const y=helBoatY(boat);
    if(boat.saved||y<115||y>730)continue;
    const inside=Math.hypot(player.x-boat.x,player.y-y)<=helRadius;
    boat.progress=clamp(boat.progress+dt*(inside?1:-.45),0,helHold);
    if(boat.progress<helHold-1e-8)continue;
    boat.saved=true;helSaved++;score+=500;
    label(164,clamp(y-50,135,675),'URATOWANO '+helSaved+'/'+helBoats.length+'  +500','#adffbc');
    sound(880,.18,'triangle',.05);
    if(helSaved===helBoats.length&&typeof award==='function'&&!inPractice())award('angel');
  }
}
function drawHelRescue(){
  if(stage!==STAGE_HEL||boss||finale||!scenes1920[stage].ready)return;
  for(const boat of helBoats){
    const y=helBoatY(boat);
    if(boat.saved||y<115||y>730)continue;
    const k=boat.progress/helHold,pulse=typeof scoutStill!=='undefined'&&scoutStill?0:Math.sin(t*4);
    ctx.save();ctx.translate(boat.x,y);
    ctx.beginPath();ctx.arc(0,0,helRadius,0,Math.PI*2);
    ctx.fillStyle='#47d78b18';ctx.fill();ctx.strokeStyle='#8ffcaaac';ctx.lineWidth=2+.6*pulse;ctx.stroke();
    ctx.beginPath();ctx.arc(0,0,helRadius-4,-Math.PI/2,Math.PI*(2*k-.5));
    ctx.strokeStyle='#bcff8c';ctx.lineWidth=5;ctx.stroke();
    ctx.save();ctx.rotate(.12*pulse);
    ellipseDetail(2,3,11,20,'#08221cab');ellipseDetail(0,0,10,19,'#ede2b5');
    ellipseDetail(0,0,8,16,'#754a2a');ellipseDetail(0,0,6,9,'#ff912a');
    ellipseDetail(0,-2,4,4,'#35241d');ellipseDetail(0,-3,3,3,'#f1bd86');ctx.restore();
    const caption=k?'RATUNEK  '+Math.floor(k*100)+'%':'ROZBITEK  ·  '+(helSaved)+'/'+helBoats.length;
    ctx.fillStyle='#08231df0';ctx.fillRect(66,-13,130,26);
    ctx.fillStyle='#bcffba';ctx.font='bold 13px Arial';ctx.textAlign='center';ctx.fillText(caption,131,5);
    ctx.restore();
  }
}
startStage=function(n){
  helSaved=0;helBoats=n===STAGE_HEL?helStations.map(([x,y])=>({x,y,progress:0,saved:false})):[];
  coastStage(n);coastBombs=[];coastShells=[];coastTracers=[];coastAA=0;coastSupply=0;if(!isCoast())return;
  hull=Math.min(100,hull+40);ammo=Math.max(ammo,8);if(n!==STAGE_WESTERPLATTE&&n!==STAGE_HEL)return;
  label(300,520,n===STAGE_HEL?'PZL P.11c · 3 WRZEŚNIA 1939':'PZL P.11c · 2 WRZEŚNIA 1939');
  statusEl.textContent=n===STAGE_HEL?'HEL 1939 · Broń okrętów w porcie: Heinkle przelatują nad nabrzeżem, Stukasy nurkują na Wichra i Gryfa':
    'WESTERPLATTE 1939 · Broń wartowni przed Stukasami, bombami (B) ucisz wieże pancernika w kanale';
};
const coastWave=spawnWave;
spawnWave=function(){
  const first=foes.length;coastWave();if(!isCoast())return;
  for(const e of foes.slice(first))if(!e.kind&&!e.role){e.speed*=1.12;e.fire=Math.max(.6,e.fire*.75)}
};
// Everything below scrolls in with the ground and stands still from t=45, when the finale is on screen.
function coastDy(){const s=scenes1920[stage];if(!s)return 0;return Math.min(0,(H-s.height+Math.min(t,45)*s.speed)-(H-s.height+45*s.speed))}

// ---------- what the raid is after: guardhouses, or ships
const coastRaidOn=()=>boss&&boss.kind==='coastraid';
function coastTargets(){
  if(!coastRaidOn())return[];
  return boss.targets;
}
const coastAlive=()=>foes.filter(e=>(e.role==='cl'||e.role==='cd')&&e.hp>0&&e.y>-900).length;
function coastResolved(){if(!coastRaidOn())return;boss.done=boss.sent-coastAlive()}
function coastPickTarget(){const live=coastTargets().filter(g=>g.hp>0);const all=live.length?live:coastTargets();return all[Math.floor(rand(0,all.length))]}

// He 111: comes across the screen low over a target and drops a stick of three over it.
function coastLevelMove(e,dt){
  if(e.phase==='warn'){e.clock-=dt;if(e.clock<=0)e.phase='run';e.base=e.x;return}
  e.x+=e.dir*108*dt;e.base=e.x;
  if(e.stick===undefined)e.stick=0;
  while(e.stick<3){const p=e.tx+e.dir*(-40+e.stick*40);if(e.dir*(e.x-p)<0)break;coastBombs.push({x:p,y:e.y+rand(-6,6),clock:.6});if(e.stick===0)bombWhistle(e.tx,.8,.04);e.stick++;e.dropped=true}
  e.gun-=dt;if(e.gun<=0&&e.x>30&&e.x<570){e.gun=rand(.9,1.4);const a=Math.atan2(player.y-e.y,player.x-e.x);shots.push({x:e.x,y:e.y,vx:Math.cos(a)*165,vy:Math.sin(a)*165})}
  if(e.dir>0?e.x>680:e.x<-80){e.hp=0;e.y=-999;coastResolved()}
}
function coastLevel(){if(coastRaidOn())boss.sent++;
  const g=coastPickTarget(),id='cohe'+(++coastSent),dir=stage===STAGE_HEL?(coastSent%2?1:-1):(Math.random()<.5?1:-1),y=clamp(g.y+rand(-g.hh*.55,g.hh*.55),150,700);groups[id]={remaining:1,missed:true};planesSent++;
  foes.push({role:'cl',x:dir>0?-70:670,base:0,y,hp:COAST_HE_HP,age:0,fire:Infinity,group:id,speed:0,dir,tx:g.x,phase:'warn',clock:COAST_WARN,gun:1,dropped:false,move:coastLevelMove});
  noiseVoice({duration:COAST_WARN,volume:.04,frequency:300,kind:'lowpass',pan:-dir*.8,rate:.9});
}
// Ju 87: dives on one target, its ring pulsing on it from the start; it lets go low enough to be seen.
const coastRelease=e=>Math.min(e.ty-40,Math.max(e.ty-165,COAST_RELEASE_MIN));
function coastDiveMove(e,dt){
  if(e.phase==='dive'){const d=Math.hypot(e.tx-e.x,e.ty-e.y)||1;e.v=Math.min(e.flank?150:225,e.v+80*dt);e.x+=(e.tx-e.x)/d*e.v*dt;e.y+=(e.ty-e.y)/d*e.v*dt;
    if(e.flank?d<70:e.y>=coastRelease(e)){e.phase='out';e.side=e.x<300?-1:1;coastBombs.push({x:e.tx,y:e.ty,clock:1});bombWhistle(e.tx,1,.045)}}
  else{e.x+=e.side*230*dt;e.y-=70*dt;if(e.x<-60||e.x>660){e.hp=0;e.y=-999;coastResolved()}
    e.gun-=dt;if(e.gun<=0&&e.rounds>0&&e.x>30&&e.x<570){e.gun=.14;e.rounds--;const a=Math.atan2(player.y-e.y,player.x-e.x)+rand(-.08,.08);shots.push({x:e.x,y:e.y,vx:Math.cos(a)*175,vy:Math.sin(a)*175})}}
  e.base=e.x;
}
function coastDive(){if(coastRaidOn())boss.sent++;
  const g=coastPickTarget(),id='coju'+(++coastSent),ty=g.y+rand(-g.hh*.5,g.hh*.5),tx=g.x+rand(-4,4),
    side=ty-170<COAST_RELEASE_MIN,x=side?(tx<300?650:-50):rand(70,530),y0=side?Math.max(110,ty-230):-60;groups[id]={remaining:1,missed:true};planesSent++;
  foes.push({role:'cd',x,base:x,y:y0,hp:COAST_STUKA_HP,age:0,fire:Infinity,group:id,speed:0,phase:'dive',v:115,tx,ty,side:1,flank:side,gun:.25,rounds:3,move:coastDiveMove});
  if(typeof stukaSiren==='function')stukaSiren(x);
}

// ---------- the raid
function spawnCoastRaid(){
  const wp=stage===STAGE_WESTERPLATTE;
  boss={x:-500,y:0,hp:100,max:100,fire:1,aircraft:false,kind:'coastraid',name:wp?'NALOT NA WESTERPLATTE':'NALOT NA PORT HEL',reward:wp?9000:10000,age:0,done:0,sent:0,clock:.45,
    total:wp?WP_RAID:HEL_RAID,scars:[],salvo:2.5,turn:0,
    targets:wp?WP_POSTS.map(([x,y],k)=>({x,y,hw:16,hh:14,hp:WP_POST_HP,max:WP_POST_HP,name:'WARTOWNIA '+(k+1)})):HEL_SHIPS.map(s=>({x:s.x,y:s.y,hw:s.name==='GRYF'?20:16,hh:s.len/2-10,hp:HEL_SHIP_HP,max:HEL_SHIP_HP,name:'ORP '+s.name,ship:s})),
    turrets:wp?[{x:WP_SHIP.x,y:WP_SHIP.y-WP_SHIP.len*.33,hp:WP_TURRET_HP,flash:0},{x:WP_SHIP.x,y:WP_SHIP.y+WP_SHIP.len*.34,hp:WP_TURRET_HP,flash:0}]:[]};
  label(300,330,wp?'STUKASY NAD WESTERPLATTE · BROŃ WARTOWNI':'NALOT NA PORT · BROŃ WICHRA I GRYFA');sound(120,.6,'sawtooth');
  if(wp)label(300,360,'PANCERNIK W KANALE · BOMBY (B) NA WIEŻE','#ffd27a');
}
const turretsLeft=b=>b.turrets.filter(q=>q.hp>0).length;
function tickCoastRaid(b,dt){
  b.age+=dt;b.clock-=dt;
  if(b.sent<b.total){
    const active=coastAlive();
    if(b.sent&&!active)b.clock=Math.min(b.clock,.45);
    if(b.clock<=0&&active<3){
      const k=b.sent+1,hel=stage===STAGE_HEL;
      (k%3===1?coastLevel:coastDive)();
      b.clock=(hel?2.25:2.5)-.65*k/b.total+(k%4===0?.35:0);
    }
  }
  coastResolved();
  const raidPart=Math.max(0,1-b.done/b.total);
  if(b.turrets.length){
    const thp=b.turrets.reduce((s,q)=>s+Math.max(0,q.hp),0)/(b.turrets.length*WP_TURRET_HP);b.hp=Math.max(0,100*(raidPart*.5+thp*.5));
    for(const q of b.turrets)q.flash=Math.max(0,q.flash-dt);
    b.salvo-=dt;if(b.salvo<=0&&turretsLeft(b)){b.salvo=WP_SALVO*(turretsLeft(b)>1?1:1.35);battleshipSalvo(b)}
    // a pilot out of bombs gets a supply drop: the turrets can always be reached
    coastSupply-=dt;if(ammo<2&&turretsLeft(b)&&coastSupply<=0){coastSupply=10;item(clamp(player.x+rand(-80,80),60,540),200,'ammo');label(300,300,'ZRZUT AMUNICJI · BOMBY NA PANCERNIK','#ffd27a')}
    if(b.done>=b.total&&turretsLeft(b)&&!b.nagged){b.nagged=true;label(300,330,'NALOT ODPARTY · TERAZ PANCERNIK: BOMBY (B) NA WIEŻE','#ffd27a')}
  }else b.hp=100*raidPart;
  if(b.done>=b.total&&!turretsLeft(b))endCoastRaid(b);
}
function endCoastRaid(b){
  const wp=stage===STAGE_WESTERPLATTE,whole=b.targets.filter(g=>g.hp>0),bonus=whole.length*(wp?WP_POST_BONUS:HEL_SHIP_BONUS);
  score+=b.reward+bonus;boss=null;hazards=[];shots=[];coastBombs=[];coastShells=[];
  finale={phase:'tally',age:0,rows:tallyRows()};
  label(300,200,(wp?'WESTERPLATTE BRONI SIĘ DALEJ +':'NALOT ODPARTY +')+b.reward);
  label(300,230,wp?(whole.length?'WARTOWNIE CAŁE: '+whole.length+' · +'+bonus:'WARTOWNIE ROZBITE'):(whole.length?'OKRĘTY NA WODZIE: '+whole.map(g=>g.ship.name).join(', ')+' · +'+bonus:'OKRĘTY ZATOPIONE'),'#a7e0b0');
}
// The Schleswig-Holstein: one turret fires three shells at a guardhouse or at you; where they fall
// is marked by a line from the turret and a closing ring before they land.
function battleshipSalvo(b){
  const live=b.turrets.filter(q=>q.hp>0),q=live[b.turn++%live.length],posts=b.targets.filter(g=>g.hp>0);
  const atPlayer=!posts.length||Math.random()<.4,tx=atPlayer?player.x:posts[Math.floor(rand(0,posts.length))].x,ty=atPlayer?player.y:posts[Math.floor(rand(0,posts.length))].y;
  const aim=atPlayer?{x:tx,y:ty}:posts.reduce((a,g)=>Math.hypot(g.x-tx,g.y-ty)<Math.hypot(a.x-tx,a.y-ty)?g:a,posts[0]);
  for(let k=0;k<3;k++)coastShells.push({fx:q.x,fy:q.y,x:aim.x+rand(-32,32),y:aim.y+rand(-26,26),clock:WP_WARN+k*.14,life:WP_WARN+k*.14});
  q.flash=.25;q.aim=Math.atan2(aim.y-q.y,aim.x-q.x);sound(55,.5,'sawtooth',.06);shake=Math.max(shake,3);
}
function tickCoastFire(dt){
  for(const bm of coastBombs){bm.clock-=dt;if(bm.clock>0)continue;bm.done=true;coastImpact(bm.x,bm.y,38,'BOMBA')}
  coastBombs=coastBombs.filter(bm=>!bm.done);
  for(const s of coastShells){s.clock-=dt;if(s.clock>0)continue;s.done=true;coastImpact(s.x,s.y,42,'POCISK')}
  coastShells=coastShells.filter(s=>!s.done);
  for(const tr of coastTracers)tr.life-=dt;coastTracers=coastTracers.filter(tr=>tr.life>0);
}
function coastImpact(x,y,r,what){
  groundBlast=true;explode(x,y,r,'ground');groundBlast=false;shake=Math.max(shake,6);blastRings.push({x,y,r:6,life:.45});
  if(coastRaidOn()){const b=boss;b.scars.push({x,y});
    for(const g of b.targets){if(g.hp<=0||Math.abs(x-g.x)>g.hw+10||Math.abs(y-g.y)>g.hh+10)continue;g.hp--;
      label(g.x+(g.ship?70:0),g.y-24,g.words?g.name+' '+g.words[g.hp>0?0:1]:g.ship?(g.hp>0?g.name+' TRAFIONY':g.name+' TONIE'):(g.hp>0?g.name+' TRAFIONA':g.name+' ZBURZONA'),'#ff9a7a');break}}
  if(evade<=0&&!finale&&Math.hypot(x-player.x,y-player.y)<44)hurt();
}
// A bomb of yours on a turret of the battleship.
const coastDetonate=detonate;
detonate=function(x,y,radius,damageBoss=false,source='bomb'){
  coastDetonate(x,y,radius,damageBoss,source);
  if(stage!==STAGE_WESTERPLATTE||!coastRaidOn()||source!=='bomb')return;
  for(const q of boss.turrets){if(q.hp<=0||Math.hypot(q.x-x,q.y-y)>34)continue;q.hp--;q.flash=.2;
    if(q.hp>0){score+=250;label(q.x+70,q.y,'WIEŻA TRAFIONA +250','#ffba70')}else{score+=1500;label(q.x+70,q.y,'WIEŻA UCISZONA +1500','#a7e0b0');explode(q.x,q.y,40,'ground')}}
};
// The ships at Hel fire their own AA at whatever comes over the harbour.
function tickShipAA(dt){
  if(stage!==STAGE_HEL||!coastRaidOn())return;coastAA-=dt;if(coastAA>0)return;coastAA=.4;
  for(const g of boss.targets){if(g.hp<=0)continue;const e=foes.find(f=>(f.role==='cl'||f.role==='cd')&&f.hp>0&&Math.hypot(f.x-g.x,f.y-g.y)<240);if(!e)continue;
    coastTracers.push({x:g.x,y:g.y-g.hh*.3,tx:e.x+rand(-14,14),ty:e.y+rand(-14,14),life:.12});
    if(Math.random()<.16){e.hp--;e.flash=.1;if(e.hp<=0){burst(e.x,e.y);downFoe(e);label(e.x,e.y-20,'ZESTRZELONY PRZEZ OKRĘT','#a7e0b0')}}}
  if(coastTracers.length)sound(900,.02,'square',.008);
}
const coastDownFoe=downFoe;
downFoe=function(e){coastDownFoe(e);
  if(e.role==='cl'){score+=500*(double>0?2:1);label(clamp(e.x,70,530),e.y,e.dropped?'HEINKEL +600':'HEINKEL PRZED ZRZUTEM +600','#ffba70');if(coastSent%4===0)item(clamp(e.x,60,540),e.y,'repair');coastResolved()}
  if(e.role==='cd'){score+=300*(double>0?2:1);label(e.x,e.y,e.phase==='dive'?'STUKAS PRZED ZRZUTEM +400':'STUKAS +400','#ffba70');if(coastSent%5===0)item(e.x,e.y);coastResolved()}};
const coastDrawFoe=drawFoe;
drawFoe=function(e){
  if(e.role==='cl'){if(e.phase==='warn')return;const b=bakedFor('he111');if(b){drawBaked(b,e.x,e.y,e.dir>0?Math.PI/2:-Math.PI/2,{flash:e.flash>0?.75:0,shadow:[14,20]});return}}
  if(e.role==='cd'){const b=bakedFor('stuka');if(b){const out=e.phase==='out';drawBaked(b,e.x,e.y,out?e.side*Math.PI*.6:Math.PI-Math.atan2(e.tx-e.x,e.ty-e.y),{flash:e.flash>0?.75:0,shadow:[12,17]});return}}
  coastDrawFoe(e);
};
const coastBoss=spawnBoss,coastTick=tickBoss,coastBattery=drawBattery;
spawnBoss=function(){if(isCoast())spawnCoastRaid();else coastBoss()};
tickBoss=function(b,dt){if(b.kind==='coastraid')tickCoastRaid(b,dt);else coastTick(b,dt)};
drawBattery=function(b){if(b.kind!=='coastraid')coastBattery(b)};

// ---------- drawing: guardhouses, ships, warnings
function drawCoastShip(art,x,y,len,state){
  const s=art.sprite;if(!s)return;const w=len*s.w/s.h;
  ctx.save();if(state==='sunk'){ctx.globalAlpha=.45}
  ctx.fillStyle='rgba(8,16,22,.3)';ctx.beginPath();ctx.ellipse(x+5,y+7,w*.42,len*.47,0,0,7);ctx.fill();
  ctx.drawImage(s.image,x-w/2,y-len/2,w,len);ctx.restore();
  // a wake of still harbour water along the hull
  ctx.strokeStyle='rgba(230,240,245,.22)';ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(x,y,w/2+4,len/2+5,0,0,7);ctx.stroke();
}
function drawGuardhouse(x,y,hp){
  ctx.save();ctx.translate(x,y);
  ctx.fillStyle='rgba(0,0,0,.35)';ctx.fillRect(-12,-9,30,24);
  if(hp<=0){ctx.fillStyle='#4a463e';for(const [a,b,r] of [[-8,-4,7],[4,2,8],[-2,7,6],[8,-6,5]]){ctx.beginPath();ctx.arc(a,b,r,0,7);ctx.fill()}
    ctx.restore();drawBlob(BLOB.fire,x,y,7+Math.sin(t*13+x)*2,.85,true);drawBlob(BLOB.smoke,x+4,y-12,18,.7);return}
  ctx.fillStyle='#b9b4a6';ctx.fillRect(-15,-12,30,24);ctx.fillStyle='#d6d1c3';ctx.fillRect(-15,-12,30,4);ctx.fillStyle='#8f8a7d';ctx.fillRect(-15,8,30,4);
  ctx.fillStyle='#2b2a26';for(const ex of [-9,0,9])ctx.fillRect(ex-2.5,-13,5,2.5);
  ctx.strokeStyle='#6f6a5f';ctx.lineWidth=1;ctx.strokeRect(-15,-12,30,24);
  if(hp<WP_POST_HP){ctx.fillStyle='rgba(30,24,18,.6)';ctx.beginPath();ctx.arc(6,3,7,0,7);ctx.fill();ctx.restore();drawBlob(BLOB.smoke,x+6,y-10,12,.5);return}
  ctx.restore();
}
function drawCoastGround(){
  if(!isCoast()||state!=='play')return;const dy=coastDy(),b=coastRaidOn()?boss:null;
  if(b&&stage!==STAGE_HEL)for(const sc of b.scars)ellipseDetail(sc.x,sc.y+dy,12,8,'#14110cbb');
  if(stage===STAGE_WESTERPLATTE){
    drawCoastShip(shipArt.schleswig,WP_SHIP.x,WP_SHIP.y+dy,WP_SHIP.len,'afloat');
    const turrets=b?b.turrets:[{x:WP_SHIP.x,y:WP_SHIP.y-WP_SHIP.len*.33,hp:1},{x:WP_SHIP.x,y:WP_SHIP.y+WP_SHIP.len*.34,hp:1}];
    for(const q of turrets){const y=q.y+dy;
      if(q.hp<=0){ctx.fillStyle='rgba(20,16,12,.75)';ctx.beginPath();ctx.arc(q.x,y,15,0,7);ctx.fill();drawBlob(BLOB.smoke,q.x+3,y-12,16,.7);continue}
      if(q.flash>0){ctx.fillStyle='rgba(255,220,140,'+Math.min(1,q.flash*4)+')';const a=q.aim||0;ctx.beginPath();ctx.arc(q.x+Math.cos(a)*30,y+Math.sin(a)*30,14,0,7);ctx.fill()}
      if(b){ctx.globalAlpha=.75;ctx.strokeStyle='#ffb070';ctx.lineWidth=1.4;ctx.setLineDash?.([4,5]);ctx.beginPath();ctx.arc(q.x,y,26,0,7);ctx.stroke();ctx.setLineDash?.([]);ctx.globalAlpha=1}}
    const posts=b?b.targets:WP_POSTS.map(([x,y])=>({x,y,hp:WP_POST_HP}));for(const g of posts)drawGuardhouse(g.x,g.y+dy,g.hp);
  }else if(stage===STAGE_HEL){
    const ships=b?b.targets:HEL_SHIPS.map(s=>({ship:s,hp:HEL_SHIP_HP}));
    for(const g of ships){const s=g.ship,y=s.y+dy;drawCoastShip(s.name==='GRYF'?shipArt.gryf:shipArt.wicher,s.x,y,s.len,g.hp>0?'afloat':'sunk');
      if(g.hp<HEL_SHIP_HP){const n=HEL_SHIP_HP-g.hp;for(let k=0;k<n;k++){const sy=y-s.len*.3+k*s.len*.2;drawBlob(BLOB.smoke,s.x+3,sy-10,g.hp>0?13:20,g.hp>0?.55:.8);
        if(g.hp<=1)drawBlob(BLOB.fire,s.x+(k%2?3:-3),sy,(g.hp>0?7:5)+Math.sin(t*14+k*2)*2,g.hp>0?.9:.6,true)}}}
  }
}
function drawCoastMarks(){
  for(const e of foes){
    if(e.role==='cl'&&e.hp>0&&!e.dropped){const warn=e.phase==='warn';ctx.save();ctx.strokeStyle='#ff5a3c';ctx.fillStyle='#ff5a3c';ctx.globalAlpha=warn?.3+.5*Math.abs(Math.sin(t*12)):.3;ctx.lineWidth=1.2;ctx.setLineDash?.([8,8]);
      ctx.beginPath();ctx.moveTo(0,e.y);ctx.lineTo(600,e.y);ctx.stroke();ctx.setLineDash?.([]);
      if(warn){const x=e.dir>0?6:594;ctx.beginPath();ctx.moveTo(x,e.y-10);ctx.lineTo(x,e.y+10);ctx.lineTo(x+e.dir*14,e.y);ctx.closePath();ctx.fill()}ctx.restore()}
    if(e.role==='cd'&&e.hp>0&&e.phase==='dive'){ctx.save();ctx.strokeStyle='#ff5a3c';ctx.globalAlpha=.45;ctx.lineWidth=1.2;ctx.setLineDash?.([7,7]);ctx.beginPath();ctx.moveTo(e.x,e.y+22);ctx.lineTo(e.tx,e.ty);ctx.stroke();ctx.setLineDash?.([]);
      ctx.globalAlpha=.45+.4*Math.abs(Math.sin(t*9));ctx.lineWidth=2;ctx.beginPath();ctx.arc(e.tx,e.ty,30,0,7);ctx.stroke();
      if(e.y<90){ctx.fillStyle='#ff5a3c';ctx.beginPath();ctx.moveTo(e.x,96);ctx.lineTo(e.x-9,110);ctx.lineTo(e.x+9,110);ctx.closePath();ctx.fill()}ctx.restore()}}
  for(const bm of coastBombs){ctx.strokeStyle='#ff5a3c';ctx.globalAlpha=.9;ctx.lineWidth=2;ctx.beginPath();ctx.arc(bm.x,bm.y,40*(.45+.55*clamp(1-bm.clock,0,1)),0,7);ctx.stroke();ctx.globalAlpha=1;ellipseDetail(bm.x,bm.y-bm.clock*150,2+2*bm.clock,4+4*bm.clock,'#1b1d17')}
  for(const s of coastShells){const k=clamp(1-s.clock/s.life,0,1);ctx.save();ctx.strokeStyle='#ffa05a';ctx.globalAlpha=.25+.35*k;ctx.lineWidth=1;ctx.setLineDash?.([3,7]);ctx.beginPath();ctx.moveTo(s.fx,s.fy);ctx.lineTo(s.x,s.y);ctx.stroke();ctx.setLineDash?.([]);
    ctx.globalAlpha=.5+.45*k;ctx.lineWidth=1.5+1.5*k;ctx.beginPath();ctx.arc(s.x,s.y,44*(1.5-.5*k),0,7);ctx.stroke();ctx.fillStyle='rgba(255,160,90,'+(.3+.5*k)+')';ctx.beginPath();ctx.arc(s.x,s.y,3,0,7);ctx.fill();ctx.restore()}
  for(const tr of coastTracers){ctx.strokeStyle='rgba(255,220,140,.9)';ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(tr.x,tr.y);ctx.lineTo(tr.tx,tr.ty);ctx.stroke()}
}

// ---------- per-frame glue
const coastUpdate=update;
update=function(dt){
  coastUpdate(dt);
  if(!isCoast()||state!=='play'||!player)return;
  // water and the defenders' own ground: nothing of the enemy's is dug in here
  if(typeof ground!=='undefined'){ground.length=0;if(typeof troops!=='undefined'){troops.length=0;trenches.length=0}}
  tickCoastFire(dt);tickShipAA(dt);helRescueTick(dt);
};
const coastBackground=background;
background=function(){coastBackground();if(state!=='play'||!isCoast())return;
  ctx.save();ctx.beginPath();ctx.rect(0,86,W,674);ctx.clip();drawCoastGround();drawHelRescue();ctx.restore()};
const coastDraw=draw;
draw=function(){
  coastDraw();
  if(state==='play'&&!paused&&player&&isCoast()){
    ctx.save();ctx.beginPath();ctx.rect(0,86,W,674);ctx.clip();drawCoastMarks();ctx.restore();
    if(coastRaidOn()){const b=boss;ctx.save();ctx.textAlign='right';ctx.font='10px monospace';
      const whole=b.targets.every(g=>g.hp===g.max);ctx.fillStyle=whole?'#a7e0b0':'#f0a27d';
      const text=stage===STAGE_WESTERPLATTE?'WARTOWNIE: '+b.targets.map(g=>g.hp===g.max?'■':g.hp>0?'▣':'□').join('')+' · WIEŻE: '+turretsLeft(b):
        stage!==STAGE_HEL?coastExtraHud(b):b.targets.map(g=>g.ship.name+' '+'■'.repeat(Math.max(0,g.hp))+'□'.repeat(g.max-Math.max(0,g.hp))).join(' · ');
      ctx.fillText(text,584,152);ctx.restore()}}
};
