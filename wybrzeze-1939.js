'use strict';
// September 1939 on the coast: two stages between Warsaw and Radomsko. Loaded after kresy-1939.js.
// III  WESTERPLATTE, 2 September. A PZL P.11c over the Danzig harbour mouth. At the end three waves
//      of Ju 87s come for the guardhouses of the Military Transit Depot, in pairs and then in vics: each
//      Stuka shows its target with a ring and has to be shot down before it lets go; He 111s cross the
//      peninsula with a stick of bombs (a dashed line warns where), Bf 109s fly cover, and the garrison's
//      machine guns fire along. The raid alone decides the stage. The battleship Schleswig-Holstein in
//      the canal is the extra: its salvos are marked first, and three bombs anywhere on the hull (or
//      rockets) silence it for a bonus. Every guardhouse still standing is a bonus too.
// IV   HEL, 3 September. Over the Hel Peninsula to the naval harbour, where the destroyer ORP Wicher
//      and the minelayer ORP Gryf lie at the quay. The raid goes for the ships; their own AA guns
//      fire with you. Every ship still afloat is a bonus.
// History and fiction: the Westerplatte garrison (some 200 men under Maj. Henryk Sucharski) held
// from 1 to 7 September 1939 under fire from the Schleswig-Holstein and two great Stuka raids on
// 2 September; Polish aircraft never flew over it. On 3 September German aircraft sank ORP Wicher
// and ORP Gryf at Hel, which surrendered only on 2 October. The defending fighter, the guardhouse and
// ship bonuses and every placement are arcade inventions; the ground is in the spirit of the places.
const STAGE_WESTERPLATTE=9.75,STAGE_HEL=10.125;
const WP_POSTS=[[455,190],[300,300],[404,428],[532,560],[318,655]],WP_POST_HP=4,WP_POST_BONUS=800,WP_CLEAN=1000,WP_REST=3.2,
  // one wave: each entry is what comes together, d a Stuka and l a Heinkel; cover is a flight of Bf 109s
  WP_WAVES=[{gap:2.5,groups:['dd','dd','dd']},{gap:2.9,cover:true,groups:['l','dd','l','dd','l']},{gap:3.3,cover:true,groups:['ddd','l','ddd','ddd']}],
  WP_RAID=WP_WAVES.reduce((s,w)=>s+w.groups.join('').length,0),
  WP_SHIP={x:171,y:338,len:366},WP_GUNS=[-.33,.34],WP_SHIP_HP=12,WP_BOMB=4,WP_SHIP_BONUS=3000,WP_SALVO=6.5,WP_WARN=1.7,
  HEL_SHIPS=[{name:'WICHER',x:90,y:465,len:270},{name:'GRYF',x:162,y:470,len:240}],HEL_SHIP_HP=5,HEL_SHIP_BONUS=2500,
  // Hel is a short, quick raid: what comes together (d a Stuka, l a Heinkel), faster than elsewhere on the coast
  HEL_GROUPS=['l','dd','ld','dd','ll','dd','ld','dd'],HEL_RAID=HEL_GROUPS.join('').length,HEL_GAP=2.6,HEL_PACE=1.45,
  COAST_WARN=1.3,COAST_STUKA_HP=5,COAST_HE_HP=8,COAST_RELEASE_MIN=200;
const coastPace=()=>stage===STAGE_HEL?HEL_PACE:1;
let coastBombs=[],coastShells=[],coastTracers=[],coastSent=0,coastAA=0,coastSupply=0,wpLast=null;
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
// Other missions over water put their own three places here: x, and y on the painted strip 900 wide.
const RESCUE_AT={[STAGE_HEL]:[[48,2170],[65,1530],[46,1030]]},helHold=2.25,helRadius=58;
let helBoats=[],helSaved=0;
function helBoatY(boat){return boat.y+coastDy()}
function helRescueTick(dt){
  if(!helBoats.length||paused||boss||finale||dt<=0||!scenes1920[stage].ready)return;
  for(const boat of helBoats){
    const y=helBoatY(boat);
    if(boat.saved||y<115||y>730)continue;
    const inside=Math.hypot(player.x-boat.x,player.y-y)<=helRadius;
    boat.progress=clamp(boat.progress+dt*(inside?1:-.45),0,helHold);
    if(boat.progress<helHold-1e-8)continue;
    boat.saved=true;helSaved++;score+=500;
    label(Math.max(164,boat.x),clamp(y-50,135,675),'URATOWANO '+helSaved+'/'+helBoats.length+'  +500','#adffbc');
    sound(880,.18,'triangle',.05);
    if(helSaved===helBoats.length&&typeof award==='function'&&!inPractice())award('angel');
  }
}
function drawHelRescue(){
  if(!helBoats.length||boss||finale||!scenes1920[stage].ready)return;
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
  wpLast=null;helSaved=0;helBoats=(RESCUE_AT[n]||[]).map(([x,y])=>({x,y,progress:0,saved:false}));
  coastStage(n);coastBombs=[];coastShells=[];coastTracers=[];coastAA=0;coastSupply=0;if(!isCoast())return;
  hull=Math.min(100,hull+40);ammo=Math.max(ammo,8);if(n!==STAGE_WESTERPLATTE&&n!==STAGE_HEL)return;
  label(300,520,n===STAGE_HEL?'PZL P.11c · 3 WRZEŚNIA 1939':'PZL P.11c · 2 WRZEŚNIA 1939');
  statusEl.textContent=n===STAGE_HEL?'HEL 1939 · Broń okrętów w porcie: Heinkle przelatują nad nabrzeżem, Stukasy nurkują na Wichra i Gryfa':
    'WESTERPLATTE 1939 · Broń wartowni przed Stukasami, trzy fale nalotu · pancernik w kanale: 3 bomby (B) i milknie';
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
  e.x+=e.dir*108*coastPace()*dt;e.base=e.x;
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
  if(e.phase==='dive'){const d=Math.hypot(e.tx-e.x,e.ty-e.y)||1,q=coastPace();e.v=Math.min((e.flank?150:225)*q,e.v+80*q*dt);e.x+=(e.tx-e.x)/d*e.v*dt;e.y+=(e.ty-e.y)/d*e.v*dt;
    if(e.flank?d<70:e.y>=coastRelease(e)){e.phase='out';e.side=e.x<300?-1:1;coastBombs.push({x:e.tx,y:e.ty,clock:1});bombWhistle(e.tx,1,.045)}}
  else{e.x+=e.side*230*coastPace()*dt;e.y-=70*dt;if(e.x<-60||e.x>660){e.hp=0;e.y=-999;coastResolved()}
    e.gun-=dt;if(e.gun<=0&&e.rounds>0&&e.x>30&&e.x<570){e.gun=.14;e.rounds--;const a=Math.atan2(player.y-e.y,player.x-e.x)+rand(-.08,.08);shots.push({x:e.x,y:e.y,vx:Math.cos(a)*175,vy:Math.sin(a)*175})}}
  e.base=e.x;
}
function coastDive(near){if(coastRaidOn())boss.sent++;
  const g=near||coastPickTarget(),id='coju'+(++coastSent),ty=g.y+rand(-g.hh*.5,g.hh*.5),tx=g.x+rand(-4,4),
    side=ty-170<COAST_RELEASE_MIN,x=side?(tx<300?650:-50):rand(70,530),y0=side?Math.max(110,ty-230):-60;groups[id]={remaining:1,missed:true};planesSent++;
  foes.push({role:'cd',x,base:x,y:y0,hp:COAST_STUKA_HP,age:0,fire:Infinity,group:id,speed:0,phase:'dive',v:115,tx,ty,side:1,flank:side,gun:.25,rounds:3,move:coastDiveMove});
  if(typeof stukaSiren==='function')stukaSiren(x);
}

// ---------- the raid
function spawnCoastRaid(){
  const wp=stage===STAGE_WESTERPLATTE;
  boss={x:-500,y:0,hp:100,max:100,fire:1,aircraft:false,kind:'coastraid',name:wp?'NALOT NA WESTERPLATTE':'NALOT NA PORT HEL',reward:wp?9000:10000,age:0,done:0,sent:0,clock:.45,wave:0,group:0,rest:0,hurt:0,
    total:wp?WP_RAID:HEL_RAID,scars:[],salvo:2.5,turn:0,
    targets:wp?WP_POSTS.map(([x,y],k)=>({x,y,hw:16,hh:14,hp:WP_POST_HP,max:WP_POST_HP,name:'WARTOWNIA '+(k+1)})):HEL_SHIPS.map(s=>({x:s.x,y:s.y,hw:s.name==='GRYF'?20:16,hh:s.len/2-10,hp:HEL_SHIP_HP,max:HEL_SHIP_HP,name:'ORP '+s.name,ship:s})),
    guns:wp?{hp:WP_SHIP_HP,flash:0,hit:0,turn:0,aim:0}:null};
  label(300,330,wp?'STUKASY NAD WESTERPLATTE · BROŃ WARTOWNI':'NALOT NA PORT · BROŃ WICHRA I GRYFA');sound(120,.6,'sawtooth');
  if(wp)wpWaveStart(boss);
}
// ---------- Westerplatte: three waves, with a breath and a supply drop between them
function wpWaveStart(b){
  const last=b.wave===WP_WAVES.length-1;b.group=0;b.hurt=0;b.clock=b.wave?.4:.9;b.name='NALOT · FALA '+(b.wave+1)+' Z '+WP_WAVES.length;
  if(b.wave)label(300,330,last?'OSTATNIA FALA · STUKASY KLUCZAMI':'FALA '+(b.wave+1)+' · HEINKLE I OSŁONA','#ffd27a');
  if(WP_WAVES[b.wave].cover)spawnWave();
}
function wpGroup(b,group){
  for(const kind of group)if(kind==='l')coastLevel();else coastDive();
  // A pair or a vic dives side by side, each on its own guardhouse where there are enough of them.
  const vic=foes.slice(-group.length).filter(e=>e.role==='cd');for(const e of vic)e.hp=COAST_STUKA_HP-1;if(vic.length<2)return;
  const live=b.targets.filter(g=>g.hp>0);if(!live.length)return;
  const from=Math.floor(rand(0,live.length)),mid=(vic.length-1)/2,x=rand(150,450);
  vic.forEach((e,k)=>{const g=live[(from+k)%live.length];e.tx=g.x+rand(-4,4);e.ty=g.y+rand(-6,6);e.flank=false;e.x=e.base=x+(k-mid)*64;e.y=-60-Math.abs(k-mid)*34;
    if(e.ty-170<COAST_RELEASE_MIN){e.flank=true;e.x=e.base=e.tx<300?650+k*40:-50-k*40;e.y=Math.max(110,e.ty-230+k*30)}});
}
function tickWpRaid(b,dt){
  b.age+=dt;coastResolved();const w=WP_WAVES[b.wave];
  if(b.rest>0){b.rest-=dt;if(b.rest<=0){b.wave++;wpWaveStart(b)}}
  else if(b.group<w.groups.length){
    b.clock-=dt;const active=coastAlive();if(b.group&&!active)b.clock=Math.min(b.clock,.5);
    if(b.clock<=0&&active<5){wpGroup(b,w.groups[b.group++]);b.clock=w.gap}
  }else if(!coastAlive()&&!coastBombs.length){
    const clean=!b.hurt;if(clean)score+=WP_CLEAN*(double>0?2:1);
    if(b.wave<WP_WAVES.length-1){
      b.rest=WP_REST;label(300,330,'FALA '+(b.wave+1)+' ODPARTA'+(clean?' BEZ STRAT +'+WP_CLEAN:''),'#a7e0b0');sound(660,.16,'triangle',.05);
      item(clamp(player.x-60,60,540),180,'repair');item(clamp(player.x+60,60,540),180,b.guns.hp>0?'ammo':'rocket');
    }else{if(clean)label(300,260,'OSTATNIA FALA BEZ STRAT +'+WP_CLEAN,'#a7e0b0');endCoastRaid(b);return}
  }
  b.hp=Math.max(1,100*(1-b.done/b.total));
  const q=b.guns;q.flash=Math.max(0,q.flash-dt);q.hit=Math.max(0,q.hit-dt);
  b.salvo-=dt;if(b.salvo<=0&&q.hp>0&&b.rest<=0){b.salvo=WP_SALVO;battleshipSalvo(b)}
}
// Bombs and rockets on the battleship: anywhere on the hull counts.
const wpOnHull=(x,y,m=0)=>Math.abs(x-WP_SHIP.x)<30+m&&Math.abs(y-WP_SHIP.y)<WP_SHIP.len/2-6+m;
const wpShipLive=()=>stage===STAGE_WESTERPLATTE&&coastRaidOn()&&boss.guns.hp>0;
function wpHitShip(x,y,power){
  const q=boss.guns;q.hp-=power;q.hit=.25;
  if(q.hp>0){score+=power*60;label(WP_SHIP.x+82,y,'TRAFIONY +'+power*60,'#ffba70');return}
  q.hp=0;score+=WP_SHIP_BONUS;coastShells=[];
  for(const k of WP_GUNS)explode(WP_SHIP.x,WP_SHIP.y+k*WP_SHIP.len,52,'ground');shake=Math.max(shake,10);
  label(300,300,'PANCERNIK UCISZONY +'+WP_SHIP_BONUS,'#a7e0b0');
}
// A pair at Hel: one Stuka for each ship, from both sides of the sky.
function helGroup(b,group){
  if(b.group===HEL_GROUPS.length)label(300,330,'OSTATNIA PARA STUKASÓW','#ffd27a');
  const from=Math.random()<.5?0:1;let k=0;
  for(const kind of group){if(kind==='l'){coastLevel();continue}
    const live=b.targets.filter(g=>g.hp>0);coastDive(live.length?live[(from+k)%live.length]:undefined);
    const e=foes[foes.length-1];if(group==='dd'&&!e.flank)e.x=e.base=k?rand(350,530):rand(70,250);k++}
}
function tickCoastRaid(b,dt){
  if(b.guns){tickWpRaid(b,dt);return}
  b.age+=dt;b.clock-=dt;
  if(b.sent<b.total){
    const active=coastAlive();
    if(b.sent&&!active)b.clock=Math.min(b.clock,.2);
    if(b.clock<=0&&active<3){helGroup(b,HEL_GROUPS[b.group++]);b.clock=HEL_GAP}
  }
  coastResolved();
  b.hp=100*Math.max(0,1-b.done/b.total);
  if(b.done>=b.total)endCoastRaid(b);
}
function endCoastRaid(b){
  const wp=stage===STAGE_WESTERPLATTE,whole=b.targets.filter(g=>g.hp>0),bonus=whole.length*(wp?WP_POST_BONUS:HEL_SHIP_BONUS);
  score+=b.reward+bonus;wpLast=wp?b:null;boss=null;hazards=[];shots=[];coastBombs=[];coastShells=[];
  finale={phase:'tally',age:0,rows:tallyRows()};
  label(300,200,(wp?'WESTERPLATTE BRONI SIĘ DALEJ +':'NALOT ODPARTY +')+b.reward);
  label(300,230,wp?(whole.length?'WARTOWNIE CAŁE: '+whole.length+' · +'+bonus:'WARTOWNIE ROZBITE'):(whole.length?'OKRĘTY NA WODZIE: '+whole.map(g=>g.ship.name).join(', ')+' · +'+bonus:'OKRĘTY ZATOPIONE'),'#a7e0b0');
}
// The Schleswig-Holstein: the turrets fire by turns, three shells at a guardhouse or at you; where they fall
// is marked by a line from the turret and a closing ring before they land.
function battleshipSalvo(b){
  const q=b.guns,fy=WP_SHIP.y+WP_GUNS[q.turn++%WP_GUNS.length]*WP_SHIP.len,posts=b.targets.filter(g=>g.hp>0);
  const atPlayer=!posts.length||Math.random()<.4,tx=atPlayer?player.x:posts[Math.floor(rand(0,posts.length))].x,ty=atPlayer?player.y:posts[Math.floor(rand(0,posts.length))].y;
  const aim=atPlayer?{x:tx,y:ty}:posts.reduce((a,g)=>Math.hypot(g.x-tx,g.y-ty)<Math.hypot(a.x-tx,a.y-ty)?g:a,posts[0]);
  for(let k=0;k<3;k++)coastShells.push({fx:WP_SHIP.x,fy,x:aim.x+rand(-32,32),y:aim.y+rand(-26,26),clock:WP_WARN+k*.14,life:WP_WARN+k*.14});
  q.flash=.3;q.from=fy;q.aim=Math.atan2(aim.y-fy,aim.x-WP_SHIP.x);sound(55,.5,'sawtooth',.06);shake=Math.max(shake,3);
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
    for(const g of b.targets){if(g.hp<=0||Math.abs(x-g.x)>g.hw+10||Math.abs(y-g.y)>g.hh+10)continue;g.hp--;b.hurt=(b.hurt||0)+1;
      label(g.x+(g.ship?70:0),g.y-24,g.words?g.name+' '+g.words[g.hp>0?0:1]:g.ship?(g.hp>0?g.name+' TRAFIONY':g.name+' TONIE'):(g.hp>0?g.name+' TRAFIONA':g.name+' ZBURZONA'),'#ff9a7a');break}}
  if(evade<=0&&!finale&&Math.hypot(x-player.x,y-player.y)<44)hurt();
}
const coastDetonate=detonate;
detonate=function(x,y,radius,damageBoss=false,source='bomb'){
  coastDetonate(x,y,radius,damageBoss,source);
  if(stage!==STAGE_WESTERPLATTE||!coastRaidOn()||source!=='bomb'||rocketBlasting)return;
  if(wpShipLive()&&wpOnHull(x,y,12))wpHitShip(x,y,WP_BOMB);
};
const wpStop=rocketStop,wpRocket=rocketGround;
rocketStop=(x,y)=>wpShipLive()&&wpOnHull(x,y)||wpStop(x,y);
rocketGround=function(x,y){wpRocket(x,y);if(wpShipLive()&&wpOnHull(x,y,6))wpHitShip(x,y,1)};
// The ships at Hel, and more weakly the garrison of Westerplatte, fire at whatever comes over the harbour.
function tickShipAA(dt){
  if(stage!==STAGE_HEL&&stage!==STAGE_WESTERPLATTE||!coastRaidOn())return;coastAA-=dt;if(coastAA>0)return;const wp=stage===STAGE_WESTERPLATTE;coastAA=wp?.55:.4;
  for(const g of boss.targets){if(g.hp<=0)continue;const e=foes.find(f=>(f.role==='cl'||f.role==='cd')&&f.hp>0&&Math.hypot(f.x-g.x,f.y-g.y)<(wp?170:240));if(!e)continue;
    coastTracers.push({x:g.x,y:g.y-g.hh*.3,tx:e.x+rand(-14,14),ty:e.y+rand(-14,14),life:.12});
    if(Math.random()<(wp?.07:.16)){e.hp--;e.flash=.1;if(e.hp<=0){burst(e.x,e.y);downFoe(e);label(e.x,e.y-20,wp?'ZESTRZELONY PRZEZ ZAŁOGĘ':'ZESTRZELONY PRZEZ OKRĘT','#a7e0b0')}}}
  if(coastTracers.length)sound(900,.02,'square',.008);
}
const coastDownFoe=downFoe;
downFoe=function(e){coastDownFoe(e);
  if(e.role==='cl'){score+=500*(double>0?2:1);label(clamp(e.x,70,530),e.y,e.dropped?'HEINKEL +600':'HEINKEL PRZED ZRZUTEM +600','#ffba70');if(coastSent%4===0)item(clamp(e.x,60,540),e.y,'repair');coastResolved()}
  if(e.role==='cd'){score+=300*(double>0?2:1);label(e.x,e.y,e.phase==='dive'?'STUKAS PRZED ZRZUTEM +400':'STUKAS +400','#ffba70');if(coastSent%5===0)item(e.x,e.y);coastResolved()}};
const coastDrawFoe=drawFoe;
drawFoe=function(e){
  if(e.role==='cl'){if(e.phase==='warn')return;const b=bakedFor('he111');if(b){drawBaked(b,e.x,e.y,e.dir>0?Math.PI/2:-Math.PI/2,{flash:e.flash>0?.75:0,shadow:[14,20]});return}}
  if(e.role==='cd'){const b=bakedFor('stuka');if(b){const out=e.phase==='out';if(stage===STAGE_WESTERPLATTE)drawBlob(BLOB.flash,e.x,e.y,40,.3); // green on green otherwise
      drawBaked(b,e.x,e.y,out?e.side*Math.PI*.6:Math.PI-Math.atan2(e.tx-e.x,e.ty-e.y),{flash:e.flash>0?.75:0,shadow:[12,17]});return}}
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
// The battleship is grey on grey water: a baked light edge, a dark bed under it and a plate on the
// bank make it readable, and the plate says how to silence it and how much is left.
let shipBaked=null;
function battleshipSprite(){
  const s=shipArt.schleswig.sprite;if(!s)return null;if(shipBaked)return shipBaked;
  const h=WP_SHIP.len*2,w=h*s.w/s.h,pad=8,c=document.createElement('canvas'),e=document.createElement('canvas');c.width=e.width=Math.ceil(w+pad*2);c.height=e.height=Math.ceil(h+pad*2);
  const q=e.getContext('2d'),g=c.getContext('2d');
  q.drawImage(s.image,pad,pad,w,h);q.globalCompositeOperation='source-in';q.fillStyle='#f3e3b4';q.fillRect(0,0,e.width,e.height);
  for(let k=0;k<12;k++)g.drawImage(e,Math.cos(k*.5236)*4,Math.sin(k*.5236)*4);
  g.drawImage(s.image,pad,pad,w,h);g.globalCompositeOperation='source-atop';g.fillStyle='rgba(255,244,214,.16)';g.fillRect(0,0,c.width,c.height);
  return shipBaked={image:c,w:c.width/2,h:c.height/2};
}
function drawBattleship(dy,b){
  const x=WP_SHIP.x,y=WP_SHIP.y+dy,len=WP_SHIP.len,s=battleshipSprite();if(!s)return;const q=b&&b.guns,quiet=q&&q.hp<=0;
  ctx.save();ctx.fillStyle='rgba(6,14,20,.5)';ctx.beginPath();ctx.ellipse(x+4,y+6,s.w*.62,len*.52,0,0,7);ctx.fill();
  ctx.drawImage(s.image,x-s.w/2,y-s.h/2,s.w,s.h);
  if(q&&q.hit>0){ctx.globalAlpha=q.hit*3;ctx.globalCompositeOperation='lighter';ctx.drawImage(s.image,x-s.w/2,y-s.h/2,s.w,s.h)}
  ctx.restore();
  if(q){
    const hurt=1-q.hp/WP_SHIP_HP,fires=quiet?5:Math.round(hurt*4);
    for(let k=0;k<fires;k++){const fy=y+len*(-.3+.15*k);drawBlob(BLOB.smoke,x+5,fy-13,quiet?24:16,.7);drawBlob(BLOB.fire,x+(k%2?4:-4),fy,(quiet?10:8)+Math.sin(t*13+k*2)*2,.9,true)}
    if(q.flash>0){const fy=q.from+dy;for(const o of [-5,5]){const a=q.aim,px=x+Math.cos(a)*30-Math.sin(a)*o,py=fy+Math.sin(a)*30+Math.cos(a)*o;drawBlob(BLOB.flash,px,py,34*Math.min(1,q.flash*5),.95,true)}}
  }
  // the plate on the west bank
  if(y+len/2<100)return;const px=62,py=clamp(y,180,640);
  ctx.save();ctx.textAlign='center';ctx.fillStyle='rgba(10,20,17,.88)';ctx.fillRect(px-54,py-38,108,q&&!quiet&&wpShipLive()?78:50);ctx.strokeStyle=quiet?'#7fae86':'#ff8a5c';ctx.lineWidth=1.5;ctx.strokeRect(px-54,py-38,108,q&&!quiet&&wpShipLive()?78:50);
  ctx.fillStyle='#ffe2b0';ctx.font='bold 13px Arial';ctx.fillText('PANCERNIK',px,py-21);
  ctx.font='11px Arial';ctx.fillStyle='#d8cfb4';ctx.fillText('Schleswig-Holstein',px,py-6,100);
  if(quiet){ctx.restore();return}
  if(q&&wpShipLive()){const on=.65+.35*Math.sin(t*6);ctx.fillStyle='#402a20';ctx.fillRect(px-44,py+3,88,8);ctx.fillStyle='#ff7a4c';ctx.fillRect(px-44,py+3,88*q.hp/WP_SHIP_HP,8);
    ctx.globalAlpha=ammo>0?on:.5;ctx.font='bold 13px Arial';ctx.fillStyle='#ffd27a';ctx.fillText(ammo>0?'BOMBY (B) ×'+Math.ceil(q.hp/WP_BOMB):'BRAK BOMB',px,py+30);ctx.globalAlpha=1;
    ctx.strokeStyle='#ff8a5c';ctx.lineWidth=3;ctx.globalAlpha=.5+.4*on;const w=40,h=len/2+4;for(const sx of [-1,1])for(const sy of [-1,1]){ctx.beginPath();ctx.moveTo(x+sx*w,y+sy*(h-24));ctx.lineTo(x+sx*w,y+sy*h);ctx.lineTo(x+sx*(w-18),y+sy*h);ctx.stroke()}}
  ctx.restore();
}
// Over the canal a sight shows where a bomb let go now would land: green when it meets the hull.
function drawBombSight(){
  if(!wpShipLive()||ammo<=0||Math.abs(player.x-WP_SHIP.x)>80)return;const x=player.x,y=player.y-78,on=wpOnHull(x,y,12);
  ctx.save();ctx.strokeStyle=on?'#a8ff9a':'#ffd27a';ctx.globalAlpha=on?1:.6;ctx.lineWidth=on?2.5:1.5;ctx.beginPath();ctx.arc(x,y,17,0,7);ctx.stroke();
  for(const [a,b] of [[-1,0],[1,0],[0,-1],[0,1]]){ctx.beginPath();ctx.moveTo(x+a*10,y+b*10);ctx.lineTo(x+a*24,y+b*24);ctx.stroke()}ctx.restore();
}
function drawGuardhouse(x,y,hp,flag=false){
  ctx.save();ctx.translate(x,y);
  ctx.fillStyle='rgba(0,0,0,.35)';ctx.fillRect(-12,-9,30,24);
  if(hp<=0){ctx.fillStyle='#4a463e';for(const [a,b,r] of [[-8,-4,7],[4,2,8],[-2,7,6],[8,-6,5]]){ctx.beginPath();ctx.arc(a,b,r,0,7);ctx.fill()}
    ctx.restore();drawBlob(BLOB.fire,x,y,7+Math.sin(t*13+x)*2,.85,true);drawBlob(BLOB.smoke,x+4,y-12,18,.7);return}
  ctx.fillStyle='#b9b4a6';ctx.fillRect(-15,-12,30,24);ctx.fillStyle='#d6d1c3';ctx.fillRect(-15,-12,30,4);ctx.fillStyle='#8f8a7d';ctx.fillRect(-15,8,30,4);
  ctx.fillStyle='#2b2a26';for(const ex of [-9,0,9])ctx.fillRect(ex-2.5,-13,5,2.5);
  ctx.strokeStyle='#6f6a5f';ctx.lineWidth=1;ctx.strokeRect(-15,-12,30,24);
  if(flag){const w=Math.sin(t*5+x)*1.5;ctx.strokeStyle='#2a261c';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(13,-8);ctx.lineTo(13,-34);ctx.stroke();ctx.fillStyle='#fbf7ec';ctx.fillRect(13,-34+w*.3,18,6);ctx.fillStyle='#d32f2f';ctx.fillRect(13,-28+w*.3,18,6)}
  if(hp<WP_POST_HP){ctx.fillStyle='rgba(30,24,18,.6)';ctx.beginPath();ctx.arc(6,3,7,0,7);ctx.fill();ctx.restore();drawBlob(BLOB.smoke,x+6,y-10,12,.5);return}
  ctx.restore();
}
function drawCoastGround(){
  if(!isCoast()||state!=='play')return;const dy=coastDy(),b=coastRaidOn()?boss:wpLast;
  if(b&&stage!==STAGE_HEL)for(const sc of b.scars){ellipseDetail(sc.x,sc.y+dy,13,9,'#6b5a3f66');ellipseDetail(sc.x,sc.y+dy+1,8,5,'#1f1a1299')}
  if(stage===STAGE_WESTERPLATTE){
    drawBattleship(dy,b);
    const posts=b?b.targets:WP_POSTS.map(([x,y])=>({x,y,hp:WP_POST_HP}));for(const g of posts)drawGuardhouse(g.x,g.y+dy,g.hp,true);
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
      if(e.y<(clearHud()?-10:90)){ctx.fillStyle='#ff5a3c';ctx.beginPath();ctx.moveTo(e.x,96);ctx.lineTo(e.x-9,110);ctx.lineTo(e.x+9,110);ctx.closePath();ctx.fill()}ctx.restore()}}
  for(const bm of coastBombs){ctx.strokeStyle='#ff5a3c';ctx.globalAlpha=.9;ctx.lineWidth=2;ctx.beginPath();ctx.arc(bm.x,bm.y,40*(.45+.55*clamp(1-bm.clock,0,1)),0,7);ctx.stroke();ctx.globalAlpha=1;ellipseDetail(bm.x,bm.y-bm.clock*150,2+2*bm.clock,4+4*bm.clock,'#1b1d17')}
  for(const s of coastShells){const k=clamp(1-s.clock/s.life,0,1);ctx.save();ctx.strokeStyle='#ffa05a';ctx.globalAlpha=.25+.35*k;ctx.lineWidth=1;ctx.setLineDash?.([3,7]);ctx.beginPath();ctx.moveTo(s.fx,s.fy);ctx.lineTo(s.x,s.y);ctx.stroke();ctx.setLineDash?.([]);
    ctx.globalAlpha=.5+.45*k;ctx.lineWidth=1.5+1.5*k;ctx.beginPath();ctx.arc(s.x,s.y,44*(1.5-.5*k),0,7);ctx.stroke();ctx.fillStyle='rgba(255,160,90,'+(.3+.5*k)+')';ctx.beginPath();ctx.arc(s.x,s.y,3,0,7);ctx.fill();ctx.restore()}
  if(player)drawBombSight();
  for(const tr of coastTracers){ctx.strokeStyle='rgba(255,220,140,.9)';ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(tr.x,tr.y);ctx.lineTo(tr.tx,tr.ty);ctx.stroke()}
}

// ---------- per-frame glue
const coastUpdate=update;
update=function(dt){
  coastUpdate(dt);
  if(state==='play'&&player)helRescueTick(dt);
  if(!isCoast()||state!=='play'||!player)return;
  // water and the defenders' own ground: nothing of the enemy's is dug in here
  if(typeof ground!=='undefined'){ground.length=0;if(typeof troops!=='undefined'){troops.length=0;trenches.length=0}}
  tickCoastFire(dt);tickShipAA(dt);
};
const coastBackground=background;
background=function(){coastBackground();if(state!=='play'||!isCoast()&&!helBoats.length)return;
  ctx.save();ctx.beginPath();ctx.rect(0,fieldTop(),W,800-fieldTop());ctx.clip();if(isCoast())drawCoastGround();drawHelRescue();ctx.restore()};
const coastDraw=draw;
draw=function(){
  coastDraw();
  if(state==='play'&&!paused&&player&&isCoast()){
    ctx.save();ctx.beginPath();ctx.rect(0,fieldTop(),W,800-fieldTop());ctx.clip();drawCoastMarks();ctx.restore();
    if(coastRaidOn()){const b=boss;ctx.save();ctx.textAlign='right';ctx.font=stage===STAGE_WESTERPLATTE?'bold 14px Arial':'10px monospace';
      const whole=b.targets.every(g=>g.hp===g.max);ctx.fillStyle=whole?'#a7e0b0':'#f0a27d';
      const text=stage===STAGE_WESTERPLATTE?'WARTOWNIE: '+b.targets.map(g=>g.hp===g.max?'■':g.hp>0?'▣':'□').join(' ')+'   ·   ZOSTAŁO SAMOLOTÓW: '+(b.total-b.done):
        stage!==STAGE_HEL?coastExtraHud(b):b.targets.map(g=>g.ship.name+' '+'■'.repeat(Math.max(0,g.hp))+'□'.repeat(g.max-Math.max(0,g.hp))).join(' · ');
      if(stage===STAGE_WESTERPLATTE){const w=ctx.measureText?.(text)?.width||390,ink=ctx.fillStyle;ctx.fillStyle='rgba(10,20,17,.8)';ctx.fillRect(584-w-8,136,w+16,23);ctx.fillStyle=ink}
      ctx.fillText(text,584,152);ctx.restore()}}
};
