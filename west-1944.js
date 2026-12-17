'use strict';
// Four missions of 1944 after Tunisia in the campaign "Na Zachodzie". Loaded after west-1942.js.
// Each has a mechanic of its own:
// VI   NORMANDIA, VI 1944. A Mustang III of 315 Squadron over the bocage: German columns drive down
//      the roads to the beachhead. Trucks and flak die under the guns, tanks only under bombs (B).
//      Every vehicle that gets through counts against you. At the end an armoured column.
// VII  POLOWANIE NA V-1, VII 1944. Flying bombs race down the screen to London. Shot from close by
//      a V-1 blows up in your face; the safer way is to fly alongside and tip it over with a wing.
//      A barrage-balloon line low on the screen catches a few. At the end a salvo.
// VIII FALAISE, VIII 1944. The 1st Armoured Division holds hill 262, "Maczuga", at the bottom of the
//      screen. German assault groups drive at it from the top; columns flee across the pocket. Stop
//      the assaults before they reach the hill. At the end Tigers, which only bombs stop.
// IX   ZRZUTY DLA WARSZAWY, VIII 1944. Night. You fly a Halifax of 1586 Flight: slow, nose turret
//      only, a tail gunner who fires by himself. Drop containers (B) on the insurgents' signal fires;
//      searchlights that hold you bring flak, Bf 110 night fighters come from behind.
// History and fiction: the Polish Mustang squadrons (306, 315) attacked ground targets in Normandy;
// 316 Squadron shot down 74 V-1s in the summer of 1944 and pilots did tip them with a wing; the 1st
// Armoured Division under gen. Maczek held hill 262 at Mont Ormel, 19–21 August 1944, closing the
// Falaise pocket; Polish 1586 Flight flew Halifaxes and Liberators from Italy to Warsaw in August and
// September 1944 with heavy losses. Roads, numbers of vehicles, zones and all scoring are invented.
const STAGE_NORM=20.8125,STAGE_V1=20.875,STAGE_FAL=20.9375,STAGE_WAW44=20.96875;
const NORM_ROADS=[40,552],NORM_SEED=[169,684],VEH_PTS={truck:250,flak:400,tank:600,tiger:1200,cart:150},REACH_LIMIT=99;
const V1_SHOT=400,V1_TIP=800,V1_BLAST=78,V1_SALVO=10,BALLOON_Y=742;
const HILL={x:300,y:722,hp:8},HILL_BONUS=6000,ZONE_PTS=600,ZONE_R=44,WAW_FINAL=5;
let vehicles=[],reached=0,wrecks44=[],v1s={shot:0,tipped:0,london:0,balloon:0},hill44=null,assaultClock=6,fleeClock=4,
    zones=[],containers=[],delivered=0,lost44=0,beams=[],flak44=[],caught=0,nfClock=14,tailClock=0,column44=0,group44=0,warnedArmour=false;
const newGroup44=n=>{const id='g44_'+(++group44);groups[id]={remaining:n,missed:false};return id};
Object.assign(aircraftCatalog,{
  'mustang-iii':{name:'North American Mustang III',wingspanMeters:11.28,lengthMeters:9.83,art:'assets/mustang-topdown-v1.png',service:'Royal Air Force',verification:'Generated plan view of the type; markings and invasion stripes are an artistic interpretation'},
  'halifax':{name:'Handley Page Halifax',wingspanMeters:31.75,lengthMeters:21.36,art:'assets/halifax-topdown-v1.png',service:'Royal Air Force',verification:'Generated plan view of the type; markings left out'},
  'v-1':{name:'Fieseler Fi 103 (V-1)',wingspanMeters:5.37,lengthMeters:8.32,art:'assets/v1-topdown-v1.png',service:'Germany',verification:'Generated plan view of the type'}});
// Top-down art for ground vehicles, shared by the West and East campaigns (the same style as the 1939 convoys).
// Each loads on first use; until it has, the old shapes below stand in.
const ARMOUR_ART={tank:'panzer4',tiger:'tiger',panther:'panther',t34:'t34',sherman:'sherman',truck:'lorry',flak:'flak-halftrack',cart:'horse-wagon'},
  ARMOUR_W={tank:19,tiger:22,panther:21,t34:20,sherman:18,truck:12,flak:13,cart:14},armourArt={};
for(const k in ARMOUR_ART){armourArt[k]=artSprite('assets/'+ARMOUR_ART[k]+'-topdown-v1.png',true);spriteSources['av_'+k]=()=>[armourArt[k].sprite,ARMOUR_W[k]]}
function drawArmour(kind,x,y,rot,o){if(!ARMOUR_ART[kind])return false;const b=bakedFor('av_'+kind);if(!b)return false;drawBaked(b,x,y,rot,o);return true}
// a burnt-out vehicle: its own outline, blackened, still smoking for a while
function drawWreck44(w){if(!drawArmour(w.kind,w.x,w.y,w.rot||0,{dark:.74,shadow:false})){ctx.fillStyle=w.kind==='t34'?'rgba(30,36,22,.8)':'rgba(25,22,18,.75)';ctx.fillRect(w.x-8,w.y-10,16,20)}
  if(w.age<14){const a=(t*.7+w.x)%1;ctx.fillStyle=`rgba(40,38,36,${.3*(1-a)})`;ctx.beginPath();ctx.arc(w.x+a*20,w.y-a*50,5+a*12,0,7);ctx.fill();if(w.age<6)drawBlob(BLOB.fire,w.x,w.y,5+Math.sin(t*30+w.x)*1.5,.8,true)}}
const mustangArt=artSprite(aircraftCatalog['mustang-iii'].art),halifaxArt=artSprite(aircraftCatalog['halifax'].art),v1Art=artSprite(aircraftCatalog['v-1'].art);
spriteSources.mustang=()=>mustangArt.sprite?[mustangArt.sprite,68]:spriteSources.foe();
spriteSources.halifax=()=>halifaxArt.sprite?[halifaxArt.sprite,150]:spriteSources.foe();
spriteSources.v1=()=>v1Art.sprite?[v1Art.sprite,50]:spriteSources.foe();
for(const [n,id,date,fin] of [[STAGE_NORM,'normandia-1944','1944-06','Normandia'],[STAGE_V1,'v1-1944','1944-07','V-1'],[STAGE_FAL,'falaise-1944','1944-08-20','Falaise'],[STAGE_WAW44,'warszawa-1944','1944-08','Warszawa']])
  battles[n-1]={id,date,player:n===STAGE_WAW44?'halifax':'mustang-iii',boss:'final44',finale:fin,bossEntrySeconds:45,balance:{bossHealth:100,bombDamage:0,weakpointDamage:0,targetBossSeconds:[35,60]}};
STAGE_INFO[STAGE_NORM]={roman:'VI',title:'NORMANDIA',date:'CZERWIEC 1944',sub:'315 DYWIZJON · MUSTANG III · ATAK NA KOLUMNY'};
STAGE_INFO[STAGE_V1]={roman:'VII',title:'POLOWANIE NA V-1',date:'LIPIEC 1944',sub:'316 DYWIZJON · OBRONA LONDYNU'};
STAGE_INFO[STAGE_FAL]={roman:'VIII',title:'FALAISE',date:'20 SIERPNIA 1944',sub:'NAD MACZUGĄ · WSPARCIE 1 DYWIZJI PANCERNEJ'};
STAGE_INFO[STAGE_WAW44]={roman:'IX',title:'ZRZUTY DLA WARSZAWY',date:'SIERPIEŃ 1944',sub:'1586 ESKADRA · HALIFAX · NOC NAD POWSTANIEM'};
ZONES_1920[STAGE_NORM]=[[0,'BOKAŻ','DROGI NA PRZYCZÓŁEK'],[16,'NAD WIOSKĄ','KOLUMNY NA DROGACH'],[34,'PRZED FRONTEM','SCENERIA WYMYŚLONA']];
ZONES_1920[STAGE_V1]=[[0,'HRABSTWO KENT','ALEJA BOMB LATAJĄCYCH'],[16,'NAD SADAMI','POŚCIG ZA V-1'],[34,'PRZEDMIEŚCIA LONDYNU','ZAPORA BALONOWA · SCENERIA WYMYŚLONA']];
ZONES_1920[STAGE_FAL]=[[0,'KOCIOŁ FALAISE','UCIEKAJĄCE KOLUMNY'],[16,'KORYTARZ','DROGA NA CHAMBOIS'],[34,'MACZUGA','WZGÓRZE 262 · SCENERIA WYMYŚLONA']];
ZONES_1920[STAGE_WAW44]=[[0,'NAD WISŁĄ','NOC · REFLEKTORY'],[16,'ŚRÓDMIEŚCIE','ZNAKI POWSTAŃCÓW'],[34,'STARE MIASTO','OSTATNI ZRZUT · SCENERIA WYMYŚLONA']];
scenes1920[STAGE_NORM]=paintedScene('assets/normandia-1944-v1.jpg',-132,null);
scenes1920[STAGE_V1]=paintedScene('assets/kent-1944-v1.jpg',-150,null);
scenes1920[STAGE_FAL]=paintedScene('assets/falaise-1944-v1.jpg',-150,null);
scenes1920[STAGE_WAW44]=paintedScene('assets/warszawa-1944-v1.jpg',-150,null);
const is44=()=>stage===STAGE_NORM||stage===STAGE_V1||stage===STAGE_FAL||stage===STAGE_WAW44;
const onGround44=()=>stage===STAGE_NORM||stage===STAGE_FAL;
const w44Player=spriteSources.player,w44Foe=spriteSources.foe;
spriteSources.player=()=>stage===STAGE_WAW44&&halifaxArt.sprite?spriteSources.halifax():is44()&&mustangArt.sprite?spriteSources.mustang():w44Player();
spriteSources.foe=()=>onGround44()&&typeof fw190Art!=='undefined'&&fw190Art.sprite?[fw190Art.sprite,aircraftPixelSpan('fw-190')]:stage===STAGE_WAW44?spriteSources.bf110():w44Foe();

// ---------- the campaign goes on after Tunisia
const west44=CAMPAIGNS.find(c=>c.id==='1940');if(west44){west44.last=STAGE_WAW44;west44.sub='DYWIZJON 303 · DIEPPE · TUNEZJA · 1944'}
const w44Next=nextStageId;
nextStageId=function(n){return n===STAGE_TUNIS?STAGE_NORM:n===STAGE_NORM?STAGE_V1:n===STAGE_V1?STAGE_FAL:n===STAGE_FAL?STAGE_WAW44:w44Next(n)};
const w44Advance=advanceStage;
advanceStage=function(){
  if(stage!==STAGE_TUNIS&&stage!==STAGE_NORM&&stage!==STAGE_V1&&stage!==STAGE_FAL)return w44Advance();
  const to=nextStageId(stage);beginVictoryFlight(()=>{state='play';startStage(to)});return true;
};
const scroll44=dt=>typeof environmentDelta==='function'?environmentDelta(t,dt):65*dt;

// ================= vehicles (Normandia, Falaise): trucks, flak, tanks, Tigers, carts
function addVehicle(kind,x,y,vx,vy,extra){
  const v=Object.assign({kind,x,y,vx,vy,hp:kind==='tiger'?2:kind==='tank'?1:kind==='flak'?2:1,armored:kind==='tank'||kind==='tiger',fire:rand(1.5,3),flash:0,col:column44},extra||{});
  vehicles.push(v);return v;
}
function spawnColumn44(road,n,kinds){
  column44++;const lane=NORM_ROADS.indexOf(road),x=road;
  for(let i=0;i<n;i++)addVehicle(kinds[i%kinds.length],x,-40-i*36,0,26,lane>=0?{lane}:null);
  label(x,110,'KOLUMNA NA DRODZE!','#ffba70');
}
function vehicleDown(v,how){
  if(v.dead)return;v.dead=true;const pts=VEH_PTS[v.kind]||200;score+=pts*(double>0?2:1);burst(v.x,v.y,v.armored?30:18);
  wrecks44.push({x:v.x,y:v.y,age:0,kind:v.kind,rot:v.rot});  label(v.x,v.y-14,({truck:'CIĘŻARÓWKA',flak:'FLAK',tank:'CZOŁG',tiger:'TIGER',cart:'WÓZ'})[v.kind]+' +'+pts,'#ffba70');
  if(v.kind==='flak'&&Math.random()<.5)item(v.x,v.y,'ammo');
}
function vehiclesTick(dt){
  const dy=scroll44(dt);
  for(const v of vehicles){if(v.dead)continue;v.flash=Math.max(0,v.flash-dt);
    if(v.assault&&hill44){const dx=HILL.x-v.x,dd=HILL.y-v.y,d=Math.hypot(dx,dd);
      if(d>v.stopAt){v.x+=dx/d*v.speed*dt;v.y+=dd/d*v.speed*dt+dy*.3}
      else{v.shell=(v.shell??2)-dt;if(v.shell<=0){v.shell=2.6;hill44.hp--;hill44.flash=.3;burst(HILL.x+rand(-30,30),HILL.y+rand(-14,14),10);label(HILL.x,HILL.y-50,hill44.hp>0?'MACZUGA OSTRZELIWANA!':'MACZUGA PADŁA','#ff9a7a')}}}
    else{v.x+=v.vx*dt;v.y+=v.vy*dt+dy;if(v.lane!==undefined){const nx=roadX(v.lane,v.y);v.turn=Math.atan2(nx-v.x,Math.max(1,v.vy*dt+dy));v.x=nx}}
    if((v.kind==='flak'||v.kind==='tiger')&&v.y>60&&v.y<640){v.fire-=dt;if(v.fire<=0){v.fire=v.kind==='flak'?2.1:3.4;const a=Math.atan2(player.y-v.y,player.x-v.x);
      for(let i=0;i<(v.kind==='flak'?2:1);i++)shots.push({x:v.x,y:v.y,vx:Math.cos(a+(i-.5)*.08)*175,vy:Math.sin(a+(i-.5)*.08)*175,ground:true,shell:v.kind==='tiger'});v.flash=.12}}
    if(stage===STAGE_NORM&&v.y>800){v.dead=true;v.gone=true;reached++;label(v.x,770,'DOTARŁ DO FRONTU','#ff9a7a')}
    if(v.x<-80||v.x>680||v.y>860){v.dead=true;v.gone=true}}
  // strafing: the Mustang's guns hit what is on the road under the bullets; armour shrugs them off
  for(const b of bullets){if(b.y<-50)continue;for(const v of vehicles){if(v.dead||Math.abs(b.x-v.x)>13||Math.abs(b.y-v.y)>17)continue;
    b.y=-100;v.flash=.08;if(v.armored){if(!warnedArmour&&!b.rocket&&!b.frag){warnedArmour=true;label(v.x,v.y-26,'PANCERZ — BOMBY (B) ALBO RAKIETY (R)','#ffe09a')}if(typeof hitSpark==='function')hitSpark(v.x,v.y);break}
    v.hp--;if(v.hp<=0)vehicleDown(v,'guns');break}}
  vehicles=vehicles.filter(v=>!v.dead);
  for(const w of wrecks44){w.age+=dt;w.y+=dy}wrecks44=wrecks44.filter(w=>w.y<860&&w.age<40);
}
// bombs wreck anything near; armour needs a bomb, a Tiger two. Rockets are weaker: two hits for a tank,
// six for a Tiger, with and without a boss up. Rockets on the Polish Mustangs are an arcade addition.
const w44Detonate=detonate;
detonate=function(x,y,radius,damageBoss,source){w44Detonate(x,y,radius,damageBoss,source);
  if(!onGround44()||(is44()&&rocketBlasting))return;for(const v of vehicles)if(!v.dead&&Math.hypot(v.x-x,v.y-y)<(radius||60)+10){v.hp-=v.kind==='tiger'?1:2;v.flash=.15;if(v.hp<=0)vehicleDown(v,'bomb');else label(v.x,v.y-20,'TIGER TRAFIONY · JESZCZE RAZ!','#ffe09a')}};

const ROCKET_TANK=.5,ROCKET_TIGER=.34,w44Rocket=rocketGround;
rocketGround=function(x,y){w44Rocket(x,y);if(!is44()||!onGround44())return;
  for(const v of vehicles)if(!v.dead&&Math.hypot(v.x-x,v.y-y)<ROCKET_RADIUS){v.hp-=v.kind==='tiger'?ROCKET_TIGER:v.armored?ROCKET_TANK:2;v.flash=.15;if(v.hp<=.001)vehicleDown(v,'rocket')}};

// ---- Normandia: columns on the two roads
// The columns keep to the painted roads: once the picture is loaded each road is traced down it,
// row by row, following the lightest strip near where it was a row above; a vehicle then takes its x
// from the trace at its height on screen. Without the picture (tests) the roads are straight.
let roadTrack=null;
function traceRoads(){
  const sc=scenes1920[STAGE_NORM];if(roadTrack!==null||!sc||!sc.ready||typeof document==='undefined'||!document.createElement)return;
  try{const h=Math.round(sc.height),c=document.createElement('canvas');c.width=900;c.height=h;const g=c.getContext('2d');g.drawImage(sc.image,0,0,900,h);const d=g.getImageData(0,0,900,h).data;
    const light=(x,y)=>{let s=0;for(let j=-4;j<=4;j++){const i=(y*900+clamp(x+j,0,899))*4;s+=d[i]+d[i+2]*1.2+d[i+1]*.5-Math.max(0,d[i+1]-d[i])*3}return s};
    roadTrack=NORM_SEED.map(x0=>{const xs=new Float32Array(h);let x=x0;for(let y=0;y<h;y++){let best=-1e9,bx=x;for(let k=-2;k<=2;k++){const v=light(x+k,y);if(v>best){best=v;bx=x+k}}x=bx;xs[y]=x}
      const sm=new Float32Array(h);for(let y=0;y<h;y++){let a=0,n=0;for(let j=-12;j<=12;j++){const yy=y+j;if(yy>=0&&yy<h){a+=xs[yy];n++}}sm[y]=a/n}return sm})}
  catch(e){roadTrack=false}
}
function roadX(lane,y){
  const sc=scenes1920[STAGE_NORM];if(!roadTrack||!sc)return NORM_ROADS[lane];
  const y0=H-sc.height+Math.min(t,45)*sc.speed,tr=roadTrack[lane];return tr[clamp(Math.round(y-y0),0,tr.length-1)]+sc.ox;
}
let normClock=4;
function normTick(dt){
  if(!boss&&!finale&&t<currentBattle.bossEntrySeconds-3){normClock-=dt;if(normClock<=0){normClock=rand(5.5,7.5);
    const road=NORM_ROADS[Math.floor(rand(0,2))],k=t<15?['truck','truck','flak','truck']:['truck','tank','flak','truck','tank'];spawnColumn44(road,k.length,k)}}
}
// ---- Falaise: assaults on the hill, columns fleeing across
function falTick(dt){
  if(!hill44)return;hill44.flash=Math.max(0,hill44.flash-dt);
  if(boss||finale||t>=currentBattle.bossEntrySeconds-3)return;
  assaultClock-=dt;if(assaultClock<=0){assaultClock=rand(7,9.5);column44++;const x0=rand(120,480),k=t<15?['truck','tank','truck']:['tank','flak','tank'];
    k.forEach((kind,i)=>addVehicle(kind,x0+(i-1)*34,-30-Math.abs(i-1)*24,0,0,{assault:true,speed:34,stopAt:96+i*12}));label(x0,110,'NATARCIE NA MACZUGĘ!','#ff9a7a')}
  fleeClock-=dt;if(fleeClock<=0){fleeClock=rand(6,8);column44++;const dir=Math.random()<.5?1:-1,y0=rand(260,420);
    for(let i=0;i<5;i++)addVehicle(i%2?'cart':'truck',dir>0?-40-i*34:640+i*34,y0,dir*48,0,{flee:true})}
}
// ---- the ends of the two ground missions
function spawnArmour(){
  if(stage===STAGE_NORM){boss={x:-500,y:0,hp:100,max:100,fire:1,aircraft:false,kind:'final44',name:'KOLUMNA PANCERNA',reward:9000,age:0,sent:0,clock:.5,total:0};
    column44++;const road=NORM_ROADS[0],k=['flak','tank','tank','truck','tank','tank','flak','tank'];k.forEach((kind,i)=>addVehicle(kind,road,-40-i*40,0,30,{final44:true,lane:0}));
    const r2=NORM_ROADS[1];['tank','truck','tank','flak'].forEach((kind,i)=>addVehicle(kind,r2,-260-i*40,0,30,{final44:true,lane:1}));boss.total=12;
    label(300,330,'KOLUMNA PANCERNA NA OBU DROGACH · BOMBY!')}
  else{boss={x:-500,y:0,hp:100,max:100,fire:1,aircraft:false,kind:'final44',name:'TIGERY NA MACZUGĘ',reward:9000,age:0,total:4};
    [-1,0,1].forEach((s,i)=>addVehicle('tiger',300+s*130,-40-i*40,0,0,{final44:true,assault:true,speed:26,stopAt:110}));addVehicle('flak',300,-150,0,0,{final44:true,assault:true,speed:26,stopAt:160});
    label(300,330,'TIGERY IDĄ NA WZGÓRZE · BOMBY (B) I RAKIETY (R)');if(ammo<6)ammo=6}
  sound(120,.6,'sawtooth');
}

// ================= V-1
function spawnV1(x,salvo){
  const fast=t>20||salvo,e={role:'v1',group:newGroup44(1),x:x??rand(70,530),y:-60,hp:2,age:0,fire:Infinity,speed:0,vy:fast?rand(255,290):rand(225,255),drift:rand(-30,30),tip:0,tumble:0,salvo:!!salvo,move:v1Move,sprite:'v1',
    cutY:rand(600,690),cut:0,trail:[],puff:0};
  foes.push(e);planesSent++;return e;
}
function v1Move(e,dt){
  if(e.tumble>0){e.tumble+=dt;e.y+=e.vy*.7*dt;e.x+=e.drift*3*dt;if(e.tumble>1.1){e.hp=0;e.y=-999;burst(e.x,e.y+200,20)}return}
  // the pulse-jet cuts out over the target: silence, then the dive
  if(!e.cut&&e.y>e.cutY){e.cut=.01;label(e.x,e.y-26,'SILNIK ZGASŁ · NURKUJE!','#ff9a7a');sound(90,.25,'square',.04)}
  if(e.cut){e.cut+=dt;e.vy+=320*dt}
  e.y+=e.vy*dt;e.x=clamp(e.x+e.drift*dt,30,570);
  e.puff-=dt;if(e.puff<=0&&!e.cut){e.puff=.035;e.trail.push({x:e.x+rand(-1.5,1.5),y:e.y-30,age:0})}for(const p of e.trail)p.age+=dt;e.trail=e.trail.filter(p=>p.age<.7);
  // alongside, wingtip to wingtip: hold it there and the V-1 tips over
  const dx=Math.abs(player.x-e.x),dy=Math.abs(player.y-e.y);
  if(dx>=28&&dx<=56&&dy<28&&!e.cut){e.tip+=dt;if(e.tip>=.32){e.tumble=.01;e.spin=player.x<e.x?1:-1;v1s.tipped++;const p=V1_TIP*(double>0?2:1);score+=p;label(e.x,e.y-20,'PRZEWRÓCONA SKRZYDŁEM +'+p,'#a7e0b0');sound(300,.2,'triangle',.05);groups[e.group].remaining=0}}
  else e.tip=Math.max(0,e.tip-dt*2);
  if(e.y>BALLOON_Y-6&&e.y<BALLOON_Y+6&&!e.balloonTried){e.balloonTried=true;if(Math.random()<.25){e.hp=0;e.y=-999;v1s.balloon++;burst(e.x,BALLOON_Y,30);label(e.x,BALLOON_Y-20,'ZAPORA BALONOWA','#b6c4a6')}}
  if(e.y>800&&!e.hitLondon){e.hitLondon=true;v1s.london++;burst(e.x,790,60);if(typeof blastRings!=='undefined')blastRings.push({x:e.x,y:790,r:10,life:.8});label(clamp(e.x,80,520),760,'V-1 SPADA NA LONDYN','#ff9a7a');sound(45,.9,'sawtooth',.07);e.hp=0;e.y=-999}
}
function v1Blast(e){
  v1s.shot++;burst(e.x,e.y,55);if(typeof blastRings!=='undefined')blastRings.push({x:e.x,y:e.y,r:8,life:.6});sound(55,.5,'sawtooth',.06);
  if(Math.hypot(player.x-e.x,player.y-e.y)<V1_BLAST){hurt();label(player.x,player.y-40,'ZA BLISKO!','#ff9a7a')}
}
let v1Clock=2,v1Warn=[],buzzClock=0;
// a V-1 is heard before it is seen: a red mark at the top edge, then it comes through fast
function warnV1(x,salvo){v1Warn.push({x,at:.85,salvo});sound(70,.5,'sawtooth',.03)}
function v1Tick(dt){
  for(const w of v1Warn){w.at-=dt;if(w.at<=0){w.done=true;spawnV1(w.x,w.salvo)}}v1Warn=v1Warn.filter(w=>!w.done);
  // the drone of the nearest pulse-jet
  buzzClock-=dt;const near=foes.some(e=>e.role==='v1'&&e.hp>0&&!e.cut&&!e.tumble&&e.y>-40&&e.y<820);if(near&&buzzClock<=0){buzzClock=.11;sound(52,.07,'sawtooth',.018)}
  if(boss||finale||t>=currentBattle.bossEntrySeconds-3)return;
  v1Clock-=dt;if(v1Clock<=0){v1Clock=t<10?rand(1.9,2.4):rand(1.3,1.9);const x=rand(70,530);warnV1(x);if(t>14&&Math.random()<.4)warnV1(clamp(x+(x<300?rand(140,220):-rand(140,220)),60,540))}
}
function spawnSalvo(){boss={x:-500,y:0,hp:100,max:100,fire:1,aircraft:false,kind:'final44',name:'SALWA V-1',reward:9000,age:0,sent:0,clock:1,total:V1_SALVO};label(300,330,'SALWA Z WYRZUTNI · DZIESIĘĆ BOMB NA LONDYN');sound(120,.6,'sawtooth')}

// ================= Warszawa 1944: zones, containers, searchlights, flak, night fighters
// The signs lie on the map: the first are in sight from the start, the rest come down with the ground, each
// within reach of the one before. The sight runs ahead of the nose, so the Halifax never hides its target,
// and a container lands on the spot of ground the sight lay on when B was pressed: no lead to work out.
const SIGHT_AHEAD=140,ZONE_GAP=76,ZONE_FIRST=330,ZONE_LOST=650,FINAL_BURN=8,CONT_TIME=1.2,BULL_R=17,BULL_PTS=300,STREAK_PTS=100,HEAVY_44=.68;
let zoneX=300,zoneAhead=ZONE_FIRST,dropStreak=0;
const sight44=()=>({x:player.x,y:Math.max(150,player.y-SIGHT_AHEAD)});
const zoneLive=z=>!z.hit&&!z.missed;
const zoneUnder=(x,y)=>zones.filter(z=>zoneLive(z)&&Math.hypot(z.x-x,z.y-y)<ZONE_R).sort((p,q)=>Math.hypot(p.x-x,p.y-y)-Math.hypot(q.x-x,q.y-y))[0];
function spawnZone(final,y=-60){
  const step=rand(90,190),side=zoneX<220?1:zoneX>380?-1:Math.random()<.5?1:-1;zoneX=clamp(zoneX+side*step,100,500);
  const z={x:zoneX,y,hit:false,final:!!final,age:0};zones.push(z);return z}
function dropContainer(x,y,fx=x,fy=y){containers.push({x,y,fx,fy,age:0,life:CONT_TIME,sway:rand(0,6)});sound(240,.1,'triangle',.03)}
function landContainer(c){
  c.done=true;const z=zoneUnder(c.x,c.y),k=double>0?2:1;
  if(!z){lost44++;dropStreak=0;label(c.x,c.y-20,'ZASOBNIK W RĘKACH NIEMCÓW','#ff9a7a');return}
  z.hit=true;z.cheer=0;delivered++;dropStreak++;const bull=Math.hypot(z.x-c.x,z.y-c.y)<BULL_R,extra=Math.min(5,dropStreak-1)*STREAK_PTS,p=(ZONE_PTS+(bull?BULL_PTS:0)+extra)*k;score+=p;
  label(clamp(c.x,150,450),c.y-26,(bull?'W SAM KRZYŻ +':'ZRZUT DLA POWSTAŃCÓW +')+p,bull?'#ffe09a':'#a7e0b0');if(dropStreak>1)label(clamp(c.x,150,450),c.y-4,'SERIA ×'+dropStreak,'#ffe09a');sound(bull?880:660,.16,'triangle',.05);
}
function loseZone(z,text){z.missed=true;dropStreak=0;label(clamp(z.x,120,480),Math.min(z.y,700)-10,text,'#ff9a7a')}
function zonesTick(dt){
  nightSkyTick(dt);
  const dy=scroll44(dt);zoneAhead+=dy;
  // keep the map stocked to just above the screen, with signs that will still come into reach before the finale
  if(!boss&&!finale){const speed=typeof stageScrollSpeed==='function'?stageScrollSpeed():18;while(zoneAhead>-80&&zoneAhead+(45-t)*speed>300){spawnZone(false,zoneAhead);zoneAhead-=ZONE_GAP}}
  for(const z of zones){z.y+=dy;z.age+=dt;if(z.hit)z.cheer+=dt;
    if(!zoneLive(z))continue;
    if(z.final){z.burn-=dt;if(z.burn<=0&&!containers.some(c=>!c.done))loseZone(z,'OGNISKA ZGASŁY')}
    else if(z.y>ZONE_LOST)loseZone(z,'ZNAK MINIĘTY')}
  for(const c of containers){c.age+=dt;c.y+=dy;if(c.age>=c.life&&!c.done)landContainer(c)}
  containers=containers.filter(c=>c.age<c.life+1.2&&c.y<860);
  zones=zones.filter(z=>z.y<880&&!(z.final&&z.missed));
  if(!boss&&!finale&&t<currentBattle.bossEntrySeconds-3){nfClock-=dt;if(nfClock<=0){nfClock=rand(11,15);spawnNightFighter()}}
}
// The night sky over a bomber (Warsaw 1944, Dresden 1945): searchlights, the flak they bring, and
// the tail gunner's own fire at a night fighter closing from behind.
function nightSkyTick(dt){
  const dy=scroll44(dt)||40*dt;
  // searchlights: beams from the ground sweeping the sky; held in one, the flak finds you
  for(const b of beams){b.y+=dy*.5;b.a=b.base+Math.sin(t*b.speed+b.phase)*b.swing}
  if(beams.length<2&&Math.random()<dt*.5){const base=-Math.PI/2+rand(-.35,.35);beams.push({x:rand(40,560),y:820,base,a:base,swing:rand(.35,.6),speed:rand(.5,.9),phase:rand(0,6),len:760})}
  beams=beams.filter(b=>b.y<900);
  const inBeam=beams.some(b=>{const dx=player.x-b.x,dy=player.y-b.y,d=Math.hypot(dx,dy),a=Math.atan2(dy,dx);let da=Math.abs(a-b.a);if(da>Math.PI)da=2*Math.PI-da;return d<b.len&&da<.075+18/Math.max(d,1)});
  caught=inBeam?caught+dt:Math.max(0,caught-dt*1.5);
  if(caught>1&&Math.random()<dt*2.4)flak44.push({x:player.x+rand(-50,50)+(keys.d?30:keys.a?-30:0),y:player.y+rand(-60,30),age:0,life:.75});
  for(const f of flak44){f.age+=dt;if(f.age>=f.life&&!f.done){f.done=true;burst(f.x,f.y,10);if(Math.hypot(f.x-player.x,f.y-player.y)<30)hurt()}}
  flak44=flak44.filter(f=>f.age<f.life+.5);
  // the tail gunner fires by himself at a night fighter closing from behind
  tailClock-=dt;const nf=foes.find(e=>e.role==='nf44'&&e.hp>0&&e.y>player.y&&e.y-player.y<240&&Math.abs(e.x-player.x)<120);
  if(nf&&tailClock<=0){tailClock=.35;tracers44.push({x:player.x,y:player.y+50,tx:nf.x+rand(-10,10),ty:nf.y+rand(-10,10),life:.12});if(Math.random()<.45){nf.hp--;nf.flash=.1;if(nf.hp<=0){burst(nf.x,nf.y);downFoe(nf);score+=100}}sound(900,.02,'square',.01)}
  for(const tr of tracers44)tr.life-=dt;tracers44=tracers44.filter(tr=>tr.life>0);
}
let tracers44=[];
function spawnNightFighter(){
  const e={role:'nf44',group:newGroup44(1),x:clamp(player.x+rand(-140,140),60,540),y:846,hp:5,age:0,fire:Infinity,speed:0,gun:1.2,move:nfMove,sprite:'bf110'};
  foes.push(e);planesSent++;label(e.x,760,'NOCNY MYŚLIWIEC Z TYŁU!','#ff9a7a');return e;
}
function nfMove(e,dt){
  // climbs from behind, holds under the tail and fires, then overtakes and pulls away ahead
  const under=e.age<(e.ace?9:5),side=e.x<player.x?-1:1;e.y-=(under?clamp((e.y-(player.y+125))*1.4,-30,220):e.y>player.y-70&&Math.abs(e.x-player.x)<74?20:150)*dt;
  // it slides out to one side before it passes, so it never rams the bomber
  e.x+=(under?(player.x-e.x)*1.1:Math.abs(e.x-player.x)<90?side*130:0)*dt;
  e.gun-=dt;if(under&&e.gun<=0&&e.y-player.y<200){e.gun=e.ace?1.4:1.8;shots.push({x:e.x,y:e.y-20,vx:(player.x-e.x)*.8,vy:-200})}
  if(e.y<-80){e.hp=0;e.y=-999}
}
function spawnFinalDrop(){boss={x:-500,y:0,hp:100,max:100,fire:1,aircraft:false,kind:'final44',name:'OSTATNI ZRZUT · STARE MIASTO',reward:9000,age:0,sent:0,clock:.5,total:WAW_FINAL};
  label(300,330,'STARE MIASTO · ZNAKI PALĄ SIĘ KRÓTKO — ZDĄŻ ZE ZRZUTEM');for(const z of zones)if(zoneLive(z))z.missed=true;zones=zones.filter(z=>z.hit);if(ammo<WAW_FINAL+3)ammo=WAW_FINAL+3;sound(120,.6,'sawtooth')}

// ================= the final phase and the tally
function tickFinal44(b,dt){
  b.age+=dt;
  if(stage===STAGE_V1){b.clock-=dt;if(b.sent<V1_SALVO&&b.clock<=0){b.clock=b.sent%2?1.5:.35;warnV1(b.sent%2?rand(320,520):rand(80,280),true);b.sent++}
    const alive=foes.filter(e=>e.salvo&&e.hp>0&&e.y>-900).length+v1Warn.length;b.hp=Math.max(0,100*(1-(b.sent-alive)/V1_SALVO));if(b.sent>=V1_SALVO&&!alive)endMission44(b)}
  else if(stage===STAGE_WAW44){b.clock-=dt;const left=zones.filter(z=>z.final&&zoneLive(z)).length;
    // one sign at a time, lit within reach of the last; the next one as soon as it is served or burnt out
    if(b.sent<WAW_FINAL&&!left&&b.clock<=0){const z=spawnZone(true,rand(270,520));z.burn=FINAL_BURN;b.sent++;b.clock=.7;return}b.hp=Math.max(0,100*(1-(b.sent-left)/WAW_FINAL));
    if(b.sent>=WAW_FINAL&&!left&&!containers.some(c=>!c.done))endMission44(b)}
  else{const left=vehicles.filter(v=>v.final44&&!v.dead).length;b.hp=Math.max(0,100*left/b.total);
    if(stage===STAGE_FAL&&hill44&&hill44.hp<=0){endMission44(b);return}
    if(!left)endMission44(b)}
}
function endMission44(b){
  boss=null;hazards=[];shots=[];let rows=tallyRows(),bonus=0,head='';
  if(stage===STAGE_NORM){const cut=Math.max(0,12-reached)*250;bonus=cut;rows=rows.concat([['KOLUMNY ZATRZYMANE · PRZEJECHAŁO ×'+reached,cut]]);head='KOLUMNY ROZBITE'}
  if(stage===STAGE_V1){bonus=Math.max(0,(8-v1s.london))*400;rows=rows.concat([['V-1 ZESTRZELONE ×'+v1s.shot,0],['PRZEWRÓCONE SKRZYDŁEM ×'+v1s.tipped,0],['LONDYN OCALONY · TRAFIENIA ×'+v1s.london,bonus]]);head='SALWA ODPARTA'}
  if(stage===STAGE_FAL){const held=hill44&&hill44.hp>0;bonus=held?HILL_BONUS:0;rows=rows.concat([[held?'MACZUGA UTRZYMANA':'MACZUGA PADŁA',bonus]]);head=held?'WZGÓRZE 262 UTRZYMANE':'WALKA SKOŃCZONA'}
  if(stage===STAGE_WAW44){bonus=delivered*300;rows=rows.concat([['ZASOBNIKI DLA POWSTAŃCÓW ×'+delivered,bonus],['W RĘKACH NIEMCÓW ×'+lost44,0]]);head='ZRZUTY ZAKOŃCZONE'}
  score+=b.reward+bonus;finale={phase:'tally',age:0,rows};label(300,200,head+' +'+b.reward);
}

// ================= hooks
function reset44(){vehicles=[];reached=0;wrecks44=[];v1s={shot:0,tipped:0,london:0,balloon:0};hill44=null;assaultClock=6;fleeClock=4;zones=[];containers=[];delivered=0;lost44=0;beams=[];flak44=[];caught=0;nfClock=14;tailClock=0;tracers44=[];normClock=3;zoneX=300;zoneAhead=ZONE_FIRST;dropStreak=0;v1Clock=2;v1Warn=[];buzzClock=0;warnedArmour=false}
let rocketsWere=null;
const w44Stage=startStage;
startStage=function(n){
  w44Stage(n);reset44();
  rocketsWere=null; // the 1939 layer has already set rocketsOff for the stage being started
  if(!is44())return;
  if(n===STAGE_FAL)hill44={hp:HILL.hp,flash:0};
  if(n===STAGE_NORM||n===STAGE_FAL)ammo=Math.max(ammo,8);
  if(n===STAGE_WAW44){ammo=18;if(typeof rocketsOff!=='undefined'){rocketsWere=rocketsOff;rocketsOff=true}}
  label(300,520,n===STAGE_WAW44?'HANDLEY PAGE HALIFAX · 1586 ESKADRA':'NORTH AMERICAN MUSTANG III');
  statusEl.textContent=({[STAGE_NORM]:'VI 1944 · Normandia — rozbij kolumny na drogach; czołgi bombami (B) albo rakietami (R)',[STAGE_V1]:'VII 1944 · V-1 lecą na Londyn — zestrzel z dystansu albo przewróć skrzydłem, lecąc obok',
    [STAGE_FAL]:'VIII 1944 · Falaise — zatrzymaj natarcia na Maczugę na dole ekranu',[STAGE_WAW44]:'VIII 1944 · Noc nad Warszawą — zgraj celownik przed samolotem z krzyżem ognisk i naciśnij B, unikaj reflektorów'})[n];
};
const w44Start=start;
start=function(){reset44();w44Start()};
const w44Wave=spawnWave;
spawnWave=function(){if(stage===STAGE_V1||stage===STAGE_WAW44)return;w44Wave()};
// the corkscrew really carries the bomber aside and back again
let corkWas=0;
function corkStep(){const now=corkOut(),d=(now-corkWas)*CORKSCREW*corkSide;corkWas=now;return d}
let pos44=null;
const w44Update=update;
update=function(dt){
  const busy=!is44()||state!=='play'||paused||(typeof briefing!=='undefined'&&briefing)||(typeof intro!=='undefined'&&intro);
  if(!busy)pos44={x:player.x,y:player.y};
  const drops=typeof dropped!=='undefined'?dropped.length:0;
  w44Update(dt);if(busy||state!=='play')return;
  // the Halifax is heavy: it answers the stick at two thirds of the speed of a fighter
  if(stage===STAGE_WAW44&&pos44){player.x=clamp(pos44.x+(player.x-pos44.x)*HEAVY_44+corkStep(),40,560);player.y=Math.max(400,pos44.y+(player.y-pos44.y)*HEAVY_44)}
  // B over Warsaw drops a container on a parachute, not a bomb
  if(stage===STAGE_WAW44&&typeof dropped!=='undefined'&&dropped.length>drops){for(const d of dropped.splice(drops)){const s=sight44();dropContainer(s.x,s.y,d.x,d.y)}}
  if(stage!==STAGE_NORM&&stage!==STAGE_FAL&&typeof ground!=='undefined'){ground.length=0;if(typeof troops!=='undefined'){troops.length=0;trenches.length=0}}
  if(finale)return;
  if(stage===STAGE_NORM)traceRoads();
  if(onGround44())vehiclesTick(dt);
  if(stage===STAGE_NORM)normTick(dt);
  if(stage===STAGE_FAL)falTick(dt);
  if(stage===STAGE_V1)v1Tick(dt);
  if(stage===STAGE_WAW44)zonesTick(dt);
};
const w44Down=downFoe;
downFoe=function(e){
  if(e.role==='v1'&&!e.tumble){w44Down(e);v1Blast(e);const p=V1_SHOT*(double>0?2:1);score+=p;label(e.x,e.y-20,'V-1 ZESTRZELONA +'+p,'#ffba70');return}
  w44Down(e);if(e.role==='nf44'){score+=500;label(e.x,e.y,'BF 110 ZESTRZELONY +500','#ffba70')}};
const w44Boss=spawnBoss,w44Tick=tickBoss,w44Battery=drawBattery;
spawnBoss=function(){if(!is44()){w44Boss();return}if(onGround44())spawnArmour();else if(stage===STAGE_V1)spawnSalvo();else spawnFinalDrop()};
tickBoss=function(b,dt){if(b.kind==='final44')tickFinal44(b,dt);else w44Tick(b,dt)};
drawBattery=function(b){if(b.kind!=='final44')w44Battery(b)};
// a V-1 must not take the player with it on contact through the engine's body check: it explodes
const w44DrawFoe=drawFoe;
drawFoe=function(e){
  if(e.role==='v1'){const b=bakedFor('v1');if(b){
      for(const p of e.trail||[]){const k=p.age/.7;ctx.fillStyle=`rgba(70,66,60,${.35*(1-k)})`;ctx.beginPath();ctx.arc(p.x+k*6,p.y-k*10,2+k*7,0,7);ctx.fill()}
      const dive=e.cut?Math.min(1,e.cut/1):0,rot=Math.PI+(e.tumble?e.tumble*6*e.spin:0);drawBaked(b,e.x,e.y,rot,{flash:e.flash>0?.75:0,shadow:[10+dive*14,16+dive*20],scale:e.tumble?1-e.tumble*.4:1-dive*.25});
      // the pulse-jet flame (gone once the engine cuts) and, when alongside, the tip gauge
      ctx.save();if(!e.cut){ctx.globalAlpha=.6+.4*Math.sin(t*40);ctx.fillStyle='#ffb347';ctx.beginPath();ctx.ellipse(e.x,e.y-28,4,10+Math.sin(t*50)*4,0,0,7);ctx.fill();ctx.fillStyle='#fff3c0';ctx.beginPath();ctx.ellipse(e.x,e.y-26,1.8,5,0,0,7);ctx.fill()}
      if(e.tip>0&&!e.tumble){ctx.globalAlpha=1;ctx.strokeStyle='#a7e0b0';ctx.lineWidth=3;ctx.beginPath();ctx.arc(e.x,e.y,30,-Math.PI/2,-Math.PI/2+Math.PI*2*e.tip/.32);ctx.stroke()}ctx.restore();return}}
  if(e.role==='nf44'){const b=bakedFor('bf110');if(b){drawBaked(b,e.x,e.y,0,{flash:e.flash>0?.75:0,shadow:[10,14]});return}}
  w44DrawFoe(e);
};

// ---------- drawing on the ground layer
function drawVehicle(v){
  const hx=v.assault&&hill44?HILL.x-v.x:v.lane!==undefined?Math.sin(v.turn||0):v.vx,hy=v.assault&&hill44?HILL.y-v.y:v.lane!==undefined?Math.cos(v.turn||0):v.vy+20;
  v.rot=Math.atan2(hy,hx)+Math.PI/2;if(drawArmour(v.kind,v.x,v.y,v.rot,{flash:v.flash>0?.7:0,shadow:[3,4]}))return;
  ctx.save();ctx.translate(v.x,v.y);ctx.rotate(v.rot);
  const fl=v.flash>0;ctx.fillStyle='rgba(0,0,0,.35)';ctx.fillRect(-7,-10,19,27);ctx.strokeStyle='#15140f';ctx.lineWidth=1.5;
  if(v.kind==='truck'||v.kind==='flak'){ctx.fillStyle=fl?'#ddd':'#7a7452';ctx.fillRect(-7,-12,14,24);ctx.strokeRect(-7,-12,14,24);ctx.fillStyle=fl?'#eee':'#47473a';ctx.fillRect(-7,6,14,7);
    if(v.kind==='flak'){ctx.fillStyle='#2d2d26';ctx.beginPath();ctx.arc(0,-3,5,0,7);ctx.fill();ctx.fillRect(-1,-15,2,12)}}
  else if(v.kind==='cart'){ctx.fillStyle='#6b5233';ctx.fillRect(-6,-8,12,16);ctx.fillStyle='#3d2f1f';ctx.fillRect(-2,8,4,10)}
  else{const big=v.kind==='tiger'||v.kind==='panther';ctx.fillStyle=fl?'#ddd':big?'#7d7656':'#77714f';ctx.fillRect(big?-11:-9,big?-15:-13,big?22:18,big?30:26);ctx.strokeRect(big?-11:-9,big?-15:-13,big?22:18,big?30:26);ctx.fillStyle='#2e2d24';ctx.fillRect(big?-11:-9,big?-15:-13,3,big?30:26);ctx.fillRect(big?8:6,big?-15:-13,3,big?30:26);
    ctx.fillStyle=big?'#4a4939':'#4f4d38';ctx.beginPath();ctx.arc(0,1,big?7:6,0,7);ctx.fill();ctx.fillRect(-1.5,big?-24:-21,3,big?20:17)}
  ctx.restore();
}
function drawHill(){
  if(!hill44)return;const x=HILL.x,y=HILL.y;ctx.save();
  ctx.strokeStyle='rgba(225,189,109,.55)';ctx.lineWidth=2;ctx.setLineDash&&ctx.setLineDash([6,5]);ctx.beginPath();ctx.ellipse(x,y,150,46,0,0,7);ctx.stroke();ctx.setLineDash&&ctx.setLineDash([]);
  // the division's Shermans and Cromwells dug in on the hill
  for(const [dx,dy] of [[-90,8],[-40,-14],[10,10],[60,-10],[105,6]]){if(drawArmour('sherman',x+dx,y+dy,0,{flash:hill44.flash>0?.6:0,shadow:[3,4]}))continue;ctx.save();ctx.translate(x+dx,y+dy);ctx.fillStyle=hill44.flash>0?'#e8dcc0':'#4f5a3a';ctx.fillRect(-8,-11,16,22);ctx.fillStyle='#33402a';ctx.beginPath();ctx.arc(0,2,5,0,7);ctx.fill();ctx.fillRect(-1.3,-18,2.6,14);ctx.restore()}
  ctx.fillStyle='#e1bd6d';ctx.font='bold 11px Georgia';ctx.textAlign='center';ctx.fillText('MACZUGA · WZG. 262',x,y+40);ctx.restore();
}
const w44Background=background;
background=function(){
  w44Background();if(!is44()||state!=='play')return;
  for(const w of wrecks44)drawWreck44(w);
  if(stage===STAGE_FAL)drawHill();
  for(const v of vehicles)drawVehicle(v);
  if(stage===STAGE_V1){ // the barrage balloons on their cables
    for(let k=0;k<6;k++){const x=50+k*100+Math.sin(t*.6+k)*4;ctx.strokeStyle='rgba(60,60,60,.5)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x,BALLOON_Y+6);ctx.lineTo(x+6,BALLOON_Y+40);ctx.stroke();
      ctx.fillStyle='#b8bcb4';ctx.beginPath();ctx.ellipse(x,BALLOON_Y,8,15,0,0,7);ctx.fill();ctx.fillStyle='#8d918a';ctx.fillRect(x-7,BALLOON_Y+9,14,3)}}
  if(stage===STAGE_WAW44){
    for(const z of zones){if(z.missed)continue;if(z.hit){const k=Math.min(1,z.cheer/.6);ctx.fillStyle='rgba(167,224,176,.3)';ctx.beginPath();ctx.arc(z.x,z.y,ZONE_R*.6,0,7);ctx.fill();if(k<1){ctx.strokeStyle=`rgba(190,255,200,${1-k})`;ctx.lineWidth=3;ctx.beginPath();ctx.arc(z.x,z.y,ZONE_R*(.5+k),0,7);ctx.stroke()}continue}
      // the insurgents' signal: fires laid out in a cross, flickering
      for(const [dx,dy] of [[0,0],[-22,0],[22,0],[0,-22],[0,22]]){const f=.7+.3*Math.sin(t*14+dx+dy*2);ctx.fillStyle=`rgba(255,${150+40*f|0},60,${.85*f})`;ctx.beginPath();ctx.arc(z.x+dx,z.y+dy,4+2*f,0,7);ctx.fill();ctx.fillStyle='rgba(255,170,70,.12)';ctx.beginPath();ctx.arc(z.x+dx,z.y+dy,13,0,7);ctx.fill()}
      ctx.strokeStyle=z.final?'rgba(255,224,154,.6)':'rgba(255,224,154,.35)';ctx.lineWidth=1.5;ctx.setLineDash&&ctx.setLineDash([5,6]);ctx.beginPath();ctx.arc(z.x,z.y,ZONE_R,0,7);ctx.stroke();ctx.setLineDash&&ctx.setLineDash([]);
      if(z.final){const k=clamp(z.burn/FINAL_BURN,0,1);ctx.strokeStyle=k<.35?'#ff7a50':'#ffe09a';ctx.lineWidth=4;ctx.beginPath();ctx.arc(z.x,z.y,ZONE_R+7,-Math.PI/2,-Math.PI/2+Math.PI*2*k);ctx.stroke()}}
    for(const c of containers){const a=clamp(c.age/c.life,0,1);if(a<1){const s=1.5-a*.6,x=c.fx+(c.x-c.fx)*a+Math.sin(c.sway+c.age*3)*4*a*(1-a)*4,y=c.fy+(c.y-c.fy)*a;ctx.fillStyle='rgba(0,0,0,.35)';ctx.beginPath();ctx.ellipse(c.x,c.y,4+a*5,3+a*3,0,0,7);ctx.fill();ctx.fillStyle='rgba(235,235,225,.9)';ctx.beginPath();ctx.arc(x,y-8*s,10*s*Math.min(1,a*3),Math.PI,0);ctx.fill();ctx.fillStyle='#8a8a74';ctx.fillRect(x-2.5*s,y-2,5*s,10*s)}
      else{ctx.fillStyle='rgba(235,235,225,.5)';ctx.beginPath();ctx.ellipse(c.x+8,c.y,9,4,.4,0,7);ctx.fill();ctx.fillStyle='#3a3a30';ctx.fillRect(c.x-3,c.y-2,6,9)}}
  }
};
// The bomb sight on the ground ahead: amber while searching, green and closed when the drop will land.
function drawSight44(){if(finale||!player)return;const s=sight44(),u=zoneUnder(s.x,s.y);drawDropSight(s,!!u&&!containers.some(c=>!c.done&&Math.hypot(c.x-u.x,c.y-u.y)<ZONE_R),'BRAK ZASOBNIKÓW')}
function drawDropSight(s,z,none){
  const tx=s.x>430?-1:1,col=ammo<=0?'#8d8d80':z?'#9dffb0':'#ffd98a';ctx.save();
  ctx.strokeStyle=col;ctx.globalAlpha=.35;ctx.lineWidth=1.5;ctx.setLineDash&&ctx.setLineDash([3,7]);ctx.beginPath();ctx.moveTo(player.x,player.y-46);ctx.lineTo(s.x,s.y+26);ctx.stroke();ctx.setLineDash&&ctx.setLineDash([]);
  ctx.globalAlpha=.95;ctx.lineWidth=z?3.5:2;ctx.beginPath();if(z)ctx.arc(s.x,s.y,24,0,7);else for(let k=0;k<4;k++){const a=k*Math.PI/2+.35;ctx.moveTo(s.x+Math.cos(a)*24,s.y+Math.sin(a)*24);ctx.arc(s.x,s.y,24,a,a+.87)}ctx.stroke();
  ctx.lineWidth=1.5;ctx.beginPath();for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){ctx.moveTo(s.x+dx*6,s.y+dy*6);ctx.lineTo(s.x+dx*17,s.y+dy*17)}ctx.stroke();
  if(z||ammo<=0){ctx.font='bold 13px Arial';ctx.textAlign='center';ctx.fillStyle='#08130eda';{const w=ammo<=0?132:62;ctx.fillRect(tx>0?s.x+32:s.x-32-w,s.y-11,w,22)};ctx.fillStyle=col;ctx.fillText(ammo<=0?none:'ZRZUT!',s.x+tx*(32+(ammo<=0?66:31)),s.y+5)}
  ctx.restore();
}
function drawNightSky(){
    // the night over everything, the searchlight beams cutting through it, and the flak bursts
    ctx.globalCompositeOperation='source-over';
    // a beam born this frame has its angle from the start; anything not finite is skipped, never thrown
    for(const b of beams){if(!Number.isFinite(b.a)||!Number.isFinite(b.y))continue;const g=ctx.createLinearGradient?ctx.createLinearGradient(b.x,b.y,b.x+Math.cos(b.a)*b.len,b.y+Math.sin(b.a)*b.len):null;if(g){g.addColorStop(0,'rgba(230,240,255,.32)');g.addColorStop(1,'rgba(230,240,255,0)');ctx.fillStyle=g}else ctx.fillStyle='rgba(230,240,255,.2)';
      ctx.beginPath();ctx.moveTo(b.x,b.y);ctx.lineTo(b.x+Math.cos(b.a-.075)*b.len,b.y+Math.sin(b.a-.075)*b.len);ctx.lineTo(b.x+Math.cos(b.a+.075)*b.len,b.y+Math.sin(b.a+.075)*b.len);ctx.closePath();ctx.fill()}
    if(caught>.2){ctx.strokeStyle=`rgba(255,250,220,${clamp(caught,0,1)*.8})`;ctx.lineWidth=2;ctx.beginPath();ctx.arc(player.x,player.y,60,0,7);ctx.stroke();ctx.fillStyle='#ffe09a';ctx.font='bold 12px Georgia';ctx.textAlign='center';ctx.fillText('W REFLEKTORZE — ZMIEŃ KURS!',clamp(player.x,115,485),player.y-78)}
    for(const f of flak44){if(f.age<f.life){ctx.fillStyle='rgba(255,200,120,.25)';ctx.beginPath();ctx.arc(f.x,f.y,30*(f.age/f.life),0,7);ctx.fill()}else{const s=(f.age-f.life)/.5;ctx.fillStyle=`rgba(20,18,16,${.8*(1-s)})`;ctx.beginPath();ctx.arc(f.x,f.y,14+s*12,0,7);ctx.fill();if(s<.3){ctx.fillStyle='rgba(255,170,60,.9)';ctx.beginPath();ctx.arc(f.x,f.y,8,0,7);ctx.fill()}}}
    for(const tr of tracers44){ctx.strokeStyle='rgba(255,220,140,.9)';ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(tr.x,tr.y);ctx.lineTo(tr.tx,tr.ty);ctx.stroke()}
}
const w44Draw=draw;
draw=function(){
  w44Draw();
  if(!is44()||state!=='play'||(typeof briefing!=='undefined'&&briefing)||(typeof intro!=='undefined'&&intro))return;
  ctx.save();
  if(stage===STAGE_WAW44){drawNightSky();drawSight44()}
  if(stage===STAGE_V1)for(const w of v1Warn){const k=1-w.at/.85,y=94+Math.sin(t*20)*2;ctx.globalAlpha=.5+.5*Math.abs(Math.sin(t*14));ctx.fillStyle='#ff5a3c';ctx.beginPath();ctx.moveTo(w.x,y+16);ctx.lineTo(w.x-11,y);ctx.lineTo(w.x+11,y);ctx.closePath();ctx.fill();
    ctx.font='bold 10px monospace';ctx.textAlign='center';ctx.fillText('V-1',w.x,y-4);ctx.strokeStyle='rgba(255,90,60,.5)';ctx.lineWidth=1;ctx.setLineDash&&ctx.setLineDash([4,6]);ctx.beginPath();ctx.moveTo(w.x,y+20);ctx.lineTo(w.x,y+20+k*120);ctx.stroke();ctx.setLineDash&&ctx.setLineDash([]);ctx.globalAlpha=1}
  ctx.textAlign='right';ctx.font='10px monospace';
  const hud=stage===STAGE_NORM?['PRZEJECHAŁO: '+reached,reached>6]:stage===STAGE_V1?['LONDYN TRAFIONY: '+v1s.london,v1s.london>3]:stage===STAGE_FAL?['MACZUGA: '+Math.max(0,hill44?hill44.hp:0)+' / '+HILL.hp,hill44&&hill44.hp<4]:['ZRZUTY: '+delivered+' · STRACONE: '+lost44,lost44>delivered];
  ctx.fillStyle=hud[1]?'#f0a27d':'#a7e0b0';ctx.fillText(hud[0],584,boss?152:138);
  if(stage===STAGE_WAW44){ctx.fillText('ZASOBNIKI: '+ammo,584,boss?166:152)}
  ctx.restore();
};
// the card under the score entry when the campaign ends over Warsaw
const w44Card=draw;
draw=function(){w44Card();
  if(!paused&&state==='scoreentry'&&typeof flightBossCleared!=='undefined'&&flightBossCleared&&stage===STAGE_WAW44){
    ctx.fillStyle='#101d18';ctx.fillRect(60,520,480,100);centerText('NA ZACHODZIE 1940–1945',545,13,'#b6c4a6');centerText('OD BITWY O ANGLIĘ DO ZRZUTÓW DLA WARSZAWY',577,14,'#e7cc8b');centerText('Dziewięć misji ukończonych',605,13,'#b6c4a6')}
};
