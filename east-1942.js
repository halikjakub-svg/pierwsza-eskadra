'use strict';
// The fourth campaign, "Na Wschodzie": a Polish pilot on the Eastern Front. Loaded after west-1945.js.
// The pilot is invented: a Pole who ended up in the USSR after 1939 and flies in a Soviet regiment,
// then over the Vistula with Polish units. Such men existed; this one is fiction, and the briefings
// say so. Each mission has its own mechanic, like the missions of 1939:
// I   STALINGRAD, I 1943 (Jak-1). The air bridge into the pocket: Ju 52 transports climb up the
//     screen from behind; every one that leaves the top has brought supplies in. Blizzards close
//     in now and then: only the air around the aircraft can be seen.
// II  KURSK, VII 1943 (Ił-2). German armour comes down the screen in wedges towards the Soviet
//     line at the bottom; guns do not hurt armour, B lays a carpet of small PTAB anti-tank bombs.
//     At the end Prokhorovka: T-34s come up to meet the panzers and the player tips the duel.
// III LENINO, X 1943 (Jak-1). The Polish 1st Division crosses the marshy Mereya: groups of
//     infantry move up the screen, machine-gun nests on the far bank thin them, Stukas dive on
//     them (a red ring marks the group they chose). Shoot the Stuka before it releases.
// IV  STUDZIANKI, VIII 1944 (Jak-1). The Polish 1st Armoured Brigade's T-34s hold the village:
//     Panthers come at them, Stukas dive on them. One crew, "Wiarus", is the brigade's legend in
//     this game (invented; the real Studzianki also lives on in a famous TV series, not used here).
// History and fiction are told apart in each briefing; numbers, placements and points are arcade.
// The campaign opens with Moscow, 1941 (moskwa-1941.js).
const STAGE_MOS=22.125,STAGE_STAL=22.25,STAGE_KURSK=22.5,STAGE_LENINO=22.75,STAGE_STUD=22.875;
const EAST=[STAGE_STAL,STAGE_KURSK,STAGE_LENINO,STAGE_STUD],isEast=()=>EAST.includes(stage);
const PTAB_REARM=4.5,PTAB_REARM_TO=8,LINE_Y=748,STORM_EVERY=[13,17],STORM_LEN=6,PTAB_N=12,INF_GOAL=300,WIARUS='WIARUS';
let rearmClock=4.5,transports=0,delivered42=0,storm=0,stormClock=10,ju52Clock=3,wedgeClock=5,broke=0,allies=[],duel=[],ptabs=[],infantry=[],nests=[],
  diveBombsE=[],diverClock=8,nestClock=2,panzerClock=6,eastKills={ju52:0,stuka:0,armour:0};
Object.assign(VEH_PTS,{panther:1000,nest:300});
Object.assign(aircraftCatalog,{
  'jak-1':{name:'Jakowlew Jak-1',wingspanMeters:10.0,lengthMeters:8.48,art:'assets/jak1-topdown-v1.png',service:'Soviet Air Force / 1 Pułk Lotnictwa Myśliwskiego „Warszawa”',verification:'Generated plan view of the type; markings left out'},
  'il-2':{name:'Iljuszyn Ił-2',wingspanMeters:14.6,lengthMeters:11.6,art:'assets/il2-topdown-v1.png',service:'Soviet Air Force',verification:'Generated plan view of the type; markings left out'},
  'ju-52':{name:'Junkers Ju 52/3m',wingspanMeters:29.25,lengthMeters:18.9,art:'assets/ju52-topdown-v1.png',service:'Germany',verification:'Generated plan view of the type; winter wash, markings left out'}});
const jakArt=artSprite(aircraftCatalog['jak-1'].art),il2Art=artSprite(aircraftCatalog['il-2'].art),ju52Art=artSprite(aircraftCatalog['ju-52'].art);
spriteSources.jak=()=>jakArt.sprite?[jakArt.sprite,60]:spriteSources.foe();
spriteSources.il2=()=>il2Art.sprite?[il2Art.sprite,76]:spriteSources.foe();
spriteSources.ju52=()=>ju52Art.sprite?[ju52Art.sprite,120]:spriteSources.foe();
for(const [n,id,date,fin,pl] of [[STAGE_STAL,'stalingrad-1943','1943-01-15','Stalingrad','jak-1'],[STAGE_KURSK,'kursk-1943','1943-07-12','Kursk','il-2'],[STAGE_LENINO,'lenino-1943','1943-10-12','Lenino','jak-1'],[STAGE_STUD,'studzianki-1944','1944-08-12','Studzianki','jak-1']])
  battles[n-1]={id,date,player:pl,boss:'finalE',finale:fin,bossEntrySeconds:45,balance:{bossHealth:100,bombDamage:0,weakpointDamage:0,targetBossSeconds:[35,60]}};
STAGE_INFO[STAGE_STAL]={roman:'I',title:'STALINGRAD',date:'STYCZEŃ 1943',sub:'JAK-1 · MOST POWIETRZNY DO KOTŁA'};
STAGE_INFO[STAGE_KURSK]={roman:'II',title:'KURSK',date:'12 LIPCA 1943',sub:'IŁ-2 · BOMBY PTAB · PROCHOROWKA'};
STAGE_INFO[STAGE_LENINO]={roman:'III',title:'LENINO',date:'12 PAŹDZIERNIKA 1943',sub:'JAK-1 · 1 DYWIZJA IM. KOŚCIUSZKI'};
STAGE_INFO[STAGE_STUD]={roman:'IV',title:'STUDZIANKI',date:'SIERPIEŃ 1944',sub:'JAK-1 · 1 BRYGADA PANCERNA'};
ZONES_1920[STAGE_STAL]=[[0,'STEP ZA DONEM','LOTNISKA MOSTU POWIETRZNEGO'],[16,'NAD KOTŁEM','ŚNIEŻYCE'],[34,'STALINGRAD','RUINY NAD WOŁGĄ · SCENERIA WYMYŚLONA']];
ZONES_1920[STAGE_KURSK]=[[0,'ŁUK KURSKI','POLA PSZENICY'],[16,'LINIE OBRONY','ROWY PRZECIWPANCERNE'],[34,'PROCHOROWKA','SCENERIA WYMYŚLONA']];
ZONES_1920[STAGE_LENINO]=[[0,'NAD MIERIEJĄ','BAGNISTA DOLINA'],[16,'PRZEPRAWA','1 DYWIZJA IDZIE NAPRZÓD'],[34,'TRIGUBOWA · POŁZUCHY','SCENERIA WYMYŚLONA']];
ZONES_1920[STAGE_STUD]=[[0,'PRZYCZÓŁEK','WARKA · MAGNUSZEW'],[16,'STUDZIANKI','1 BRYGADA PANCERNA'],[34,'KONTRATAK','SCENERIA WYMYŚLONA']];
scenes1920[STAGE_STAL]=paintedScene('assets/stalingrad-1943-v1.jpg',-150,null);
scenes1920[STAGE_KURSK]=paintedScene('assets/kursk-1943-v1.jpg',-150,null);
scenes1920[STAGE_LENINO]=paintedScene('assets/lenino-1943-v1.jpg',-150,null);
scenes1920[STAGE_STUD]=paintedScene('assets/studzianki-1944-v1.jpg',-150,null);
const e42Player=spriteSources.player,e42Foe=spriteSources.foe;
spriteSources.player=()=>stage===STAGE_KURSK&&il2Art.sprite?spriteSources.il2():isEast()&&jakArt.sprite?spriteSources.jak():e42Player();
spriteSources.foe=()=>isEast()&&bf109Art.sprite?[bf109Art.sprite,aircraftPixelSpan('bf-109')]:e42Foe();

// ---------- the campaign and its map
const EAST_RIVERS=[[[44.6,48.4],[44.5,48.75],[45.2,49.4],[46,50.2]],[[39.0,47.2],[40.2,47.9],[42.4,48.6],[43.5,49.4],[42.5,50.5],[39.6,51.6]],[[30.5,46.5],[32.4,46.8],[35.1,48.4],[33.4,49.0],[31.0,49.6],[30.5,50.45],[30.6,51.6],[30.4,53.0],[30.4,54.5],[32.0,54.8]],[[18.9,54.35],[18.8,53.1],[19.3,52.6],[20.6,52.4],[21.4,51.9],[21.6,51.1],[21.9,50.4]]];
const EAST_TOWNS=[[21.01,52.23,'Warszawa'],[37.62,55.75,'Moskwa'],[30.52,50.45,'Kijów'],[27.56,53.9,'Mińsk'],[32.05,54.78,'Smoleńsk'],[36.19,51.73,'Kursk'],[44.5,48.7,'Stalingrad']];
const campaignDoneE=()=>typeof campaignDone==='function'&&campaignDone(1);
CAMPAIGNS.push({title:'NA WSCHODZIE 1943–1944',sub:'STALINGRAD · KURSK · LENINO · STUDZIANKI',first:STAGE_STAL,open:campaignDoneE,key:'UKOŃCZ KAMPANIĘ „WOJNA OBRONNA”',
  id:'1942',name:'NA WSCHODZIE',years:'1943–1944',last:STAGE_STUD,bg:'assets/stalingrad-1943-v1.jpg',bgAt:.6,plane:'assets/jak1-topdown-v1.png',mapView:[19.5,46,47,56.3],mapRivers:EAST_RIVERS,mapTowns:EAST_TOWNS});
if(typeof campaignBox!=='undefined'&&campaignBox&&campaignBox.id==='campaigns'&&document.createElement){const i=CAMPAIGNS.length-1,b=document.createElement('button');
  b.type='button';b.style.cssText='display:block;width:100%;margin-top:8px;background:#23382c;color:#f0deaa;border:1px solid #b69a5a;font-size:12px;padding:10px 12px';
  b.onclick=()=>{pickCampaign(i,true);b.blur?.()};campaignBox.appendChild(b);campaignButtons.push(b)}
const e42Next=nextStageId;
nextStageId=function(n){return n===STAGE_STAL?STAGE_KURSK:n===STAGE_KURSK?STAGE_LENINO:n===STAGE_LENINO?STAGE_STUD:e42Next(n)};
const e42Advance=advanceStage;
advanceStage=function(){
  if(stage!==STAGE_STAL&&stage!==STAGE_KURSK&&stage!==STAGE_LENINO)return e42Advance();
  const to=nextStageId(stage);beginVictoryFlight(()=>{state='play';startStage(to)});return true;
};
const scrollE=dt=>typeof environmentDelta==='function'?environmentDelta(t,dt):18*dt;

// ================= Stalingrad: the air bridge
function spawnJu52(x,final){
  const e={role:'ju52',group:newGroup44(1),x,y:845,hp:final?8:7,age:0,fire:rand(2,3.5),speed:0,move:ju52Move,sprite:'ju52',final:!!final};
  foes.push(e);planesSent++;transports++;return e;
}
function ju52Move(e,dt){
  e.y-=(e.final?60:52)*dt;e.x+=Math.sin(e.age*.7)*8*dt;
  // the dorsal gunner fires back at a fighter close behind
  e.fire-=dt;if(e.fire<=0&&player.y>e.y&&player.y-e.y<260){e.fire=rand(1.6,2.4);const a=Math.atan2(player.y-e.y,player.x-e.x);shots.push({x:e.x,y:e.y+10,vx:Math.cos(a)*190,vy:Math.sin(a)*190})}
  if(e.y<-70){delivered42++;label(e.x,40,'ZAOPATRZENIE DOTARŁO DO KOTŁA','#ff9a7a');e.y=900}
}
function stalTick(dt){
  storm=Math.max(0,storm-dt);
  if(!finale){stormClock-=dt;if(stormClock<=0){stormClock=rand(...STORM_EVERY);storm=STORM_LEN;label(300,300,'ŚNIEŻYCA!','#e8f2ff')}}
  if(!boss&&!finale&&t<currentBattle.bossEntrySeconds-3){ju52Clock-=dt;if(ju52Clock<=0){ju52Clock=rand(4.5,6.5);const n=t<15?1:Math.random()<.5?2:3,x0=rand(110,490);
    for(let i=0;i<n;i++)spawnJu52(clamp(x0+(i-(n-1)/2)*80,60,540));label(300,770,'JU 52 Z TYŁU · LECĄ DO KOTŁA!','#ffba70')}}
}
function spawnAirBridge(){
  boss={x:-500,y:0,hp:100,max:100,fire:1,aircraft:false,kind:'finalE',name:'OSTATNI MOST POWIETRZNY',reward:8000,age:0,sent:0,clock:.3,total:10,left:10};
  storm=0;stormClock=7;label(300,330,'WIELKI KONWÓJ JU 52 · NIE PUŚĆ ICH DO KOTŁA');sound(120,.6,'sawtooth');
}

// ================= Kursk: wedges, PTAB, Prokhorovka
function spawnWedge(final){
  column44++;const x0=rand(140,460),k=final?['tiger','panther','tank','panther','tank']:t<15?['tank','tank','flak']:['tiger','tank','tank','flak'];
  const offs=[[0,0],[-46,-40],[46,-40],[-92,-80],[92,-80]];
  k.forEach((kind,i)=>{const [dx,dy]=offs[i]||[0,-120],armoured=kind!=='flak'&&kind!=='truck';
    addVehicle(kind==='panther'?'panther':kind,clamp(x0+dx,30,570),-40+dy,0,final?22:20,Object.assign({enemyE:true,final:!!final},kind==='panther'?{hp:2,armored:true}:{}))});
  if(!final)label(x0,110,'KLIN PANCERNY!','#ffba70');
}
function dropPtab(x,y){for(let i=0;i<PTAB_N;i++)ptabs.push({x:x+(i%6-2.5)*22+rand(-5,5),y:y-30-Math.floor(i/6)*36+rand(-6,6),age:-i*.02,life:.75});sound(160,.15,'triangle',.04)}
function ptabTick(dt){
  const dy=scrollE(dt);let hit=false;
  for(const p of ptabs){p.age+=dt;p.y+=dy;if(p.age>=p.life&&!p.done){p.done=true;hit=true;
    for(const v of vehicles)if(!v.dead&&Math.abs(v.x-p.x)<16&&Math.abs(v.y-p.y)<20){v.hp-=2;v.flash=.2;if(v.hp<=0)vehicleDown(v,'ptab')}}}
  if(hit&&ptabs.length){const c=ptabs.find(p=>p.done&&!p.boomed);if(c){c.boomed=true;burst(c.x,c.y,10)}}
  ptabs=ptabs.filter(p=>p.age<p.life+.6);
}
function addAlly(x,y,name){const a={x,y,hp:3,fire:rand(1.5,3),flash:0,name:name||'',vy:-12,stopY:y-rand(120,220),dead:false,id:allies.length};allies.push(a);return a}
// tank duels: each side fires at the nearest enemy within reach; the player's bombs tip the balance
function duelTick(dt){
  const dy=scrollE(dt);
  for(const a of allies){if(a.dead)continue;a.flash=Math.max(0,a.flash-dt);a.y+=dy;if(a.y>a.stopY)a.y+=a.vy*dt;
    const foe=nearestArmour(a.x,a.y,280);a.aim=foe;if(foe){a.fire-=dt;if(a.fire<=0){a.fire=rand(2.4,3.4);duel.push({x:a.x,y:a.y,tx:foe.x,ty:foe.y,life:.18,own:true});
      if(Math.random()<.45){foe.hp--;foe.flash=.15;if(foe.hp<=0)vehicleDown(foe,'t34');else burst(foe.x,foe.y,6)}}}}
  for(const v of vehicles){if(v.dead||!v.enemyE||!v.armored)continue;const a=nearestAlly(v.x,v.y,280);
    if(a){v.vy=0;v.duel=(v.duel??rand(1,2.5))-dt;if(v.duel<=0){v.duel=rand(3,4);duel.push({x:v.x,y:v.y,tx:a.x,ty:a.y,life:.18});
      if(Math.random()<(v.kind==='tiger'?.5:.38)){a.hp--;a.flash=.2;burst(a.x,a.y,8);if(a.hp<=0){a.dead=true;wrecks44.push({x:a.x,y:a.y,age:0,kind:'t34'});label(a.x,a.y-16,(a.name?'„'+a.name+'” ':'')+'T-34 PŁONIE','#ff9a7a')}}}}
    else if(v.vy===0&&!v.assault)v.vy=v.final?22:20}
  for(const d of duel)d.life-=dt;duel=duel.filter(d=>d.life>0);
}
const nearestArmour=(x,y,r)=>{let best=null,bd=r;for(const v of vehicles){if(v.dead||!v.enemyE||!v.armored)continue;const d=Math.hypot(v.x-x,v.y-y);if(d<bd){bd=d;best=v}}return best};
const nearestAlly=(x,y,r)=>{let best=null,bd=r;for(const a of allies){if(a.dead)continue;const d=Math.hypot(a.x-x,a.y-y);if(d<bd){bd=d;best=a}}return best};
function kurskTick(dt){
  ptabTick(dt);duelTick(dt);
  if(ammo<PTAB_REARM_TO){rearmClock-=dt;if(rearmClock<=0){rearmClock=PTAB_REARM;ammo++;label(player.x,player.y+46,'PTAB +1','#ffe09a')}}else rearmClock=PTAB_REARM;
  for(const v of vehicles)if(!v.dead&&v.enemyE&&v.y>LINE_Y){v.dead=true;v.gone=true;broke++;label(v.x,LINE_Y-10,'PRZEŁAMANIE LINII!','#ff9a7a')}
  if(!boss&&!finale&&t<currentBattle.bossEntrySeconds-3){wedgeClock-=dt;if(wedgeClock<=0){wedgeClock=rand(7,9);spawnWedge(false)}}
}
function spawnProkhorovka(){
  boss={x:-500,y:0,hp:100,max:100,fire:1,aircraft:false,kind:'finalE',name:'PROCHOROWKA',reward:9000,age:0,total:0};
  const before=vehicles.length;spawnWedge(true);for(const v of vehicles.slice(before))v.y-=20;column44++;
  [['tiger',160],['panther',300],['tiger',440]].forEach(([k,x],i)=>addVehicle(k,x,-260-i*20,0,22,Object.assign({enemyE:true,final:true},k==='panther'?{hp:2,armored:true}:{})));
  boss.total=vehicles.filter(v=>v.final&&!v.dead).length;
  for(let i=0;i<7;i++)addAlly(90+i*70,860+(i%2)*30);if(ammo<6)ammo=6;
  label(300,330,'T-34 RUSZAJĄ NA PANZERY · WSPIERAJ ICH BOMBAMI');sound(120,.6,'sawtooth');
}

// ================= Lenino: infantry crossing, nests, Stukas
function spawnInfantry(){infantry=[];for(let i=0;i<5;i++)infantry.push({x:100+i*100+rand(-20,20),y:770+rand(-15,15),men:10,start:10,safe:false,flash:0,id:i})}
function spawnNest(){nests.push(addVehicle('nest',rand(80,520),-30,0,0,{enemyE:true,hp:3,fire:rand(1,2)}))}
function lenTick(dt){
  for(const g of infantry){g.flash=Math.max(0,g.flash-dt);if(g.men<=0||g.safe)continue;g.y-=7.5*dt;if(g.y<=INF_GOAL){g.safe=true;label(g.x,g.y-20,'PRZESZLI MIERIEJĘ!','#a7e0b0');score+=g.men*60}}
  for(const v of vehicles){if(v.dead||v.kind!=='nest')continue;
    const g=infantry.filter(g=>g.men>0&&!g.safe&&g.y>v.y).sort((a,b)=>Math.hypot(a.x-v.x,a.y-v.y)-Math.hypot(b.x-v.x,b.y-v.y))[0];
    if(g&&v.y>40){v.fire-=dt;if(v.fire<=0){v.fire=rand(2.2,3);duel.push({x:v.x,y:v.y,tx:g.x,ty:g.y,life:.15});if(Math.random()<.55){g.men--;g.flash=.2}}}
    const over=infantry.find(g=>g.men>0&&Math.abs(g.x-v.x)<40&&Math.abs(g.y-v.y)<20);if(over){vehicleDown(v,'overrun');label(v.x,v.y-24,'GNIAZDO ZDOBYTE','#a7e0b0')}}
  for(const d of duel)d.life-=dt;duel=duel.filter(d=>d.life>0);
  if(!boss&&!finale&&t<currentBattle.bossEntrySeconds-3){nestClock-=dt;if(nestClock<=0){nestClock=rand(4.5,6.5);spawnNest()}}
}
// a Stuka picks a target on the ground (infantry or a T-34), dives, releases close above it
function spawnDiverE(target){
  if(!target)return null;const e={role:'diverE',group:newGroup44(1),x:clamp(target.x+rand(-200,200),40,560),y:-40,hp:3,age:0,fire:Infinity,speed:0,move:diverMoveE,target,sprite:'stuka'};
  foes.push(e);planesSent++;return e;
}
function diverMoveE(e,dt){
  const tg=e.target;if(!e.released){const alive=tg&&(tg.men===undefined?!tg.dead:tg.men>0&&!tg.safe);if(!alive){e.target=pickTarget();if(!e.target){e.released=true;e.flee=1}return}
    const dx=tg.x-e.x,dy=tg.y-40-e.y,d=Math.hypot(dx,dy),sp=d<200?190:130;e.rot=Math.atan2(dy,dx)-Math.PI/2;e.x+=dx/d*sp*dt;e.y+=dy/d*sp*dt;
    if(d<34){e.released=true;diveBombsE.push({x:tg.x,y:tg.y,age:0,life:.7,target:tg});sound(520,.3,'sine',.03)}}
  else{e.y-=150*dt;e.x+=(e.x<300?-50:50)*dt;e.rot=Math.PI;if(e.y<-70)e.y=900}
}
function pickTarget(){
  if(stage===STAGE_LENINO){const g=infantry.filter(g=>g.men>0&&!g.safe);return g.length?g[Math.floor(rand(0,g.length))]:null}
  const a=allies.filter(a=>!a.dead);return a.length?a[Math.floor(rand(0,a.length))]:null;
}
function diveTick(dt){
  for(const b of diveBombsE){b.age+=dt;if(b.age>=b.life&&!b.done){b.done=true;burst(b.x,b.y,16);const tg=b.target;
    if(tg.men!==undefined){const lost=Math.min(tg.men,4);tg.men-=lost;tg.flash=.3;label(tg.x,tg.y-20,'STUKA TRAFIŁA · −'+lost+' LUDZI','#ff9a7a')}
    else if(!tg.dead){tg.hp-=2;tg.flash=.3;if(tg.hp<=0){tg.dead=true;wrecks44.push({x:tg.x,y:tg.y,age:0,kind:'t34'});label(tg.x,tg.y-16,(tg.name?'„'+tg.name+'” ':'')+'T-34 ZNISZCZONY','#ff9a7a')}else label(tg.x,tg.y-16,'T-34 USZKODZONY','#ffba70')}}}
  diveBombsE=diveBombsE.filter(b=>b.age<b.life+.3);
  if(!boss&&!finale&&t<currentBattle.bossEntrySeconds-3){diverClock-=dt;if(diverClock<=0){diverClock=stage===STAGE_LENINO?rand(8,11):rand(9,12);const n=t<15?1:2;
    for(let i=0;i<n;i++)spawnDiverE(pickTarget());label(300,110,'STUKASY NAD '+(stage===STAGE_LENINO?'PIECHOTĄ':'CZOŁGAMI')+'!','#ffba70')}}
}
function spawnCounter(){
  if(stage===STAGE_LENINO){boss={x:-500,y:0,hp:100,max:100,fire:1,aircraft:false,kind:'finalE',name:'NALOT NA PRZEPRAWĘ',reward:8000,age:0,total:6,sent:0,clock:.2};
    label(300,330,'SZÓSTKA STUKASÓW NAD MIERIEJĄ · BROŃ PIECHOTY')}
  else{boss={x:-500,y:0,hp:100,max:100,fire:1,aircraft:false,kind:'finalE',name:'KONTRATAK PANTER',reward:9000,age:0,total:0,sent:0,clock:1.5};
    column44++;[['panther',150],['tiger',300],['panther',450],['panther',220],['tiger',380]].forEach(([k,x],i)=>addVehicle(k,x,-40-Math.floor(i/3)*90,0,18,Object.assign({enemyE:true,final:true},k==='panther'?{hp:2,armored:true}:{})));
    boss.total=5;if(ammo<6)ammo=6;label(300,330,'PANTERY I STUKASY NA STUDZIANKI · BOMBY NA PANCERZ')}
  sound(120,.6,'sawtooth');
}
function studTick(dt){
  duelTick(dt);
  for(const v of vehicles)if(!v.dead&&v.enemyE&&v.y>LINE_Y){v.dead=true;v.gone=true;broke++;label(v.x,LINE_Y-10,'PANTERA W PRZYCZÓŁKU!','#ff9a7a')}
  if(!boss&&!finale&&t<currentBattle.bossEntrySeconds-3){panzerClock-=dt;if(panzerClock<=0){panzerClock=rand(9,11);column44++;const x0=rand(140,460);
    [t<15?'tank':'panther','tank'].forEach((k,i)=>addVehicle(k,x0+(i?50:-20),-40-i*40,0,18,Object.assign({enemyE:true},k==='panther'?{hp:2,armored:true}:{})));label(x0,110,'PANTERY OD STRONY LASU!','#ffba70')}}
}

// ================= the final phases and the tally
function tickFinalE(b,dt){
  b.age+=dt;
  if(stage===STAGE_STAL){b.clock-=dt;if(b.sent<b.total&&b.clock<=0){b.clock=rand(1.2,2);const n=Math.min(2,b.total-b.sent);for(let i=0;i<n;i++)spawnJu52(clamp(rand(120,480)+(i?90:0),60,540),true);b.sent+=n}
    const up=foes.filter(e=>e.role==='ju52'&&e.final&&e.hp>0).length;b.left=b.total-b.sent+up;b.hp=100*b.left/b.total;if(b.sent>=b.total&&!up)endMissionE(b)}
  else if(stage===STAGE_LENINO){b.clock-=dt;if(b.sent<b.total&&b.clock<=0){b.clock=1.1;spawnDiverE(pickTarget());b.sent++}
    const up=foes.filter(e=>e.role==='diverE'&&e.hp>0).length;b.hp=100*(b.total-b.sent+up)/b.total;if(b.sent>=b.total&&!up&&!diveBombsE.length)endMissionE(b)}
  else{const left=vehicles.filter(v=>v.final&&!v.dead).length;b.hp=100*left/Math.max(1,b.total);
    if(stage===STAGE_STUD){b.clock-=dt;if(b.sent<4&&b.clock<=0){b.clock=2.5;spawnDiverE(pickTarget());b.sent++}}
    if(!left&&!diveBombsE.length&&!foes.some(e=>e.role==='diverE'&&e.hp>0&&!e.released))endMissionE(b)}
}
function endMissionE(b){
  boss=null;hazards=[];shots=[];let rows=tallyRows(),bonus=0,head='MISJA WYKONANA';
  if(stage===STAGE_STAL){bonus=Math.max(0,4000-delivered42*500);rows=rows.concat([['JU 52 ZESTRZELONE ×'+eastKills.ju52,0],['DOTARŁO DO KOTŁA ×'+delivered42,0],['KOCIOŁ BEZ ZAOPATRZENIA',bonus]]);head='MOST POWIETRZNY PRZERWANY'}
  else if(stage===STAGE_KURSK){const t34=allies.filter(a=>!a.dead).length;bonus=t34*600+Math.max(0,3000-broke*600);rows=rows.concat([['PANCERZ ZNISZCZONY ×'+eastKills.armour,0],['PRZEŁAMANIA ×'+broke,0],['T-34 OCALAŁE ×'+t34,bonus]]);head='PROCHOROWKA'}
  else if(stage===STAGE_LENINO){const men=infantry.reduce((s,g)=>s+Math.max(0,g.men),0),start=infantry.reduce((s,g)=>s+g.start,0);bonus=men*150;rows=rows.concat([['STUKASY ZESTRZELONE ×'+eastKills.stuka,0],['PIECHOTA OCALAŁA '+men+' / '+start,bonus]]);head='PRZEPRAWA PRZEZ MIERIEJĘ'}
  else{const t34=allies.filter(a=>!a.dead).length,w=allies.find(a=>a.name===WIARUS);bonus=t34*700+(w&&!w.dead?3000:0);
    rows=rows.concat([['PANTERY I TIGERY ×'+eastKills.armour,0],['T-34 OCALAŁE '+t34+' / '+allies.length,t34*700],['ZAŁOGA „WIARUSA” '+(w&&!w.dead?'CAŁA':'POLEGŁA'),w&&!w.dead?3000:0]]);head='STUDZIANKI UTRZYMANE'}
  score+=b.reward+bonus;finale={phase:'tally',age:0,rows};label(300,200,head+' +'+b.reward);
}

// ================= hooks
function resetE(){rearmClock=PTAB_REARM;transports=0;delivered42=0;storm=0;stormClock=rand(9,12);ju52Clock=2;wedgeClock=4;broke=0;allies=[];duel=[];ptabs=[];infantry=[];nests=[];diveBombsE=[];diverClock=7;nestClock=1;panzerClock=5;eastKills={ju52:0,stuka:0,armour:0}}
const e42Stage=startStage;
startStage=function(n){
  e42Stage(n);if(!EAST.includes(n))return;resetE();vehicles=[];wrecks44=[];
  if(typeof rocketsOff!=='undefined'){if(rocketsWere===null)rocketsWere=rocketsOff;rocketsOff=n!==STAGE_KURSK}
  ammo=n===STAGE_KURSK?8:n===STAGE_STUD?6:n===STAGE_LENINO?4:3;
  if(n===STAGE_LENINO){spawnInfantry();for(let i=0;i<3;i++){spawnNest();vehicles[vehicles.length-1].y=120+i*70}}
  if(n===STAGE_STUD){for(let i=0;i<6;i++)addAlly(150+i*60,700+(i%2)*40,i===2?WIARUS:'')}
  label(300,520,n===STAGE_KURSK?'IŁ-2 · SZTURMOWIK':'JAK-1 · POLSKI PILOT');
  statusEl.textContent=({[STAGE_STAL]:'Stalingrad 1943 · Ju 52 lecą z tyłu do kotła — każdy, który ucieknie górą, dowiózł zaopatrzenie',[STAGE_KURSK]:'Kursk 1943 · kliny pancerne idą na linię — karabin nie przebije pancerza, B to dywan bomb PTAB',
    [STAGE_LENINO]:'Lenino 1943 · piechota 1 Dywizji przechodzi Mierieję — zestrzel Stukasa, zanim zrzuci, strzelaj w gniazda KM',[STAGE_STUD]:'Studzianki 1944 · broń T-34 1 Brygady Pancernej przed Stukasami i Panterami'})[n];
};
const e42Start=start;
start=function(){resetE();e42Start()};
let posE=null;
const e42Update=update;
update=function(dt){
  const busy=!isEast()||state!=='play'||paused||(typeof briefing!=='undefined'&&briefing)||(typeof intro!=='undefined'&&intro);
  if(!busy)posE={x:player.x,y:player.y};
  const drops=typeof dropped!=='undefined'?dropped.length:0;
  e42Update(dt);if(busy||state!=='play')return;
  if(typeof ground!=='undefined'){ground.length=0;if(typeof troops!=='undefined'){troops.length=0;trenches.length=0}}
  // the Ił-2 is heavy and armoured: slower on the stick; its B is the PTAB carpet
  if(stage===STAGE_KURSK&&posE){player.x=posE.x+(player.x-posE.x)*.75;player.y=posE.y+(player.y-posE.y)*.75}
  if(stage===STAGE_KURSK&&typeof dropped!=='undefined'&&dropped.length>drops)for(const d of dropped.splice(drops))dropPtab(d.x,d.y);
  if(finale)return;
  if(stage!==STAGE_STAL)vehiclesTick(dt);
  if(stage===STAGE_STAL)stalTick(dt);
  if(stage===STAGE_KURSK)kurskTick(dt);
  if(stage===STAGE_LENINO){lenTick(dt);diveTick(dt)}
  if(stage===STAGE_STUD){studTick(dt);diveTick(dt)}
};
// bombs on armour (Lenino nests too): a bomb wrecks soft vehicles and tanks, a Tiger or Panther takes two
const e42Detonate=detonate;
detonate=function(x,y,radius,damageBoss,source){e42Detonate(x,y,radius,damageBoss,source);
  if(!isEast()||stage===STAGE_STAL)return;for(const v of vehicles)if(!v.dead&&Math.hypot(v.x-x,v.y-y)<(radius||60)+10){const heavy=v.kind==='tiger'||v.kind==='panther';v.hp-=heavy?1:2;v.flash=.15;if(v.hp<=0)vehicleDown(v,'bomb');else label(v.x,v.y-20,(v.kind==='panther'?'PANTERA':'TIGER')+' TRAFIONY · JESZCZE RAZ!','#ffe09a')}};
const e42VehDown=vehicleDown;
vehicleDown=function(v,how){if(v.dead)return;if(v.armored&&v.enemyE){eastKills.armour++;if(stage===STAGE_KURSK&&Math.random()<.4)item(v.x,v.y,'ammo')}
  if(v.kind==='panther'||v.kind==='nest'){v.dead=true;const pts=VEH_PTS[v.kind];score+=pts*(double>0?2:1);burst(v.x,v.y,v.kind==='nest'?14:30);wrecks44.push({x:v.x,y:v.y,age:0,kind:v.kind});label(v.x,v.y-14,(v.kind==='nest'?'GNIAZDO KM':'PANTERA')+' +'+pts,'#ffba70');return}
  e42VehDown(v,how)};
const e42Down=downFoe;
downFoe=function(e){e42Down(e);
  if(e.role==='ju52'){eastKills.ju52++;score+=400;label(e.x,e.y,'JU 52 ZESTRZELONY +400','#ffba70');if(Math.random()<.3)item(e.x,e.y,'ammo')}
  if(e.role==='diverE'){eastKills.stuka++;score+=e.released?300:600;label(e.x,e.y,e.released?'STUKA ZESTRZELONA +300':'STUKA ZESTRZELONA PRZED ZRZUTEM +600','#a7e0b0')}};
const e42Boss=spawnBoss,e42Tick=tickBoss,e42Battery=drawBattery;
spawnBoss=function(){if(!isEast()){e42Boss();return}if(stage===STAGE_STAL)spawnAirBridge();else if(stage===STAGE_KURSK)spawnProkhorovka();else spawnCounter()};
tickBoss=function(b,dt){if(b.kind==='finalE')tickFinalE(b,dt);else e42Tick(b,dt)};
drawBattery=function(b){if(b.kind!=='finalE')e42Battery(b)};
const e42DrawFoe=drawFoe;
drawFoe=function(e){
  if(e.role==='ju52'){const b=bakedFor('ju52');if(b){drawBaked(b,e.x,e.y,0,{flash:e.flash>0?.75:0,shadow:[12,18],prop:9});return}}
  if(e.role==='diverE'){const b=bakedFor('stuka');if(b){drawBaked(b,e.x,e.y,e.rot??Math.PI,{flash:e.flash>0?.75:0,shadow:[10,16],scale:e.released?.9:1});return}}
  e42DrawFoe(e);
};
// ---------- the ground layer
const e42DrawVehicle=drawVehicle;
drawVehicle=function(v){
  if(v.kind==='panther'){e42DrawVehicle(Object.assign({},v,{kind:'tiger'}));return}
  if(v.kind==='nest'){ctx.save();ctx.translate(v.x,v.y);ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.ellipse(3,4,15,10,0,0,7);ctx.fill();
    ctx.fillStyle=v.flash>0?'#ddd':'#6e6448';ctx.strokeStyle='#15140f';ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(0,0,14,9,0,0,7);ctx.fill();ctx.stroke();
    ctx.fillStyle='#2b291f';ctx.fillRect(-1.2,4,2.4,12);ctx.restore();return}
  e42DrawVehicle(v);
};
function drawT34(a){
  ctx.save();ctx.translate(a.x,a.y);ctx.fillStyle='rgba(0,0,0,.35)';ctx.fillRect(-7,-9,19,27);
  ctx.fillStyle=a.flash>0?'#e8dcc0':'#4d5b33';ctx.strokeStyle='#14170e';ctx.lineWidth=1.5;ctx.fillRect(-9,-13,18,26);ctx.strokeRect(-9,-13,18,26);
  ctx.fillStyle='#2c3320';ctx.fillRect(-9,-13,3,26);ctx.fillRect(6,-13,3,26);ctx.fillStyle='#3c4828';ctx.beginPath();ctx.arc(0,-1,6,0,7);ctx.fill();
  const ang=a.aim?Math.atan2(a.aim.y-a.y,a.aim.x-a.x)+Math.PI/2:0;ctx.rotate(ang);ctx.fillRect(-1.4,-20,2.8,17);ctx.restore();
  if(a.name){ctx.font='bold 10px Georgia';ctx.textAlign='center';ctx.fillStyle='#ffe09a';ctx.fillText('„'+a.name+'”',a.x,a.y+26)}
}
const e42Background=background;
background=function(){
  e42Background();if(!isEast()||state!=='play')return;
  for(const w of wrecks44){ctx.fillStyle=w.kind==='t34'?'rgba(30,36,22,.8)':'rgba(25,22,18,.75)';ctx.fillRect(w.x-8,w.y-10,16,20);if(w.age<14){const a=(t*.7+w.x)%1;ctx.fillStyle=`rgba(40,38,36,${.3*(1-a)})`;ctx.beginPath();ctx.arc(w.x+a*20,w.y-a*50,5+a*12,0,7);ctx.fill()}}
  if(stage===STAGE_KURSK||stage===STAGE_STUD){ctx.strokeStyle='rgba(225,189,109,.4)';ctx.lineWidth=2;ctx.setLineDash&&ctx.setLineDash([10,8]);ctx.beginPath();ctx.moveTo(0,LINE_Y);ctx.lineTo(600,LINE_Y);ctx.stroke();ctx.setLineDash&&ctx.setLineDash([]);
    ctx.font='10px monospace';ctx.textAlign='left';ctx.fillStyle='rgba(225,189,109,.75)';ctx.fillText(stage===STAGE_KURSK?'LINIA OBRONY':'PRZYCZÓŁEK',8,LINE_Y-6)}
  if(stage===STAGE_LENINO){
    ctx.strokeStyle='rgba(167,224,176,.35)';ctx.lineWidth=1.5;ctx.setLineDash&&ctx.setLineDash([6,8]);ctx.beginPath();ctx.moveTo(0,INF_GOAL);ctx.lineTo(600,INF_GOAL);ctx.stroke();ctx.setLineDash&&ctx.setLineDash([]);
    ctx.font='10px monospace';ctx.textAlign='left';ctx.fillStyle='rgba(167,224,176,.75)';ctx.fillText('CEL: TRIGUBOWA',8,INF_GOAL-6);
    for(const g of infantry){if(g.men<=0)continue;for(let k=0;k<g.men;k++){const x=g.x+((k%5)-2)*7+Math.sin(t*3+k)*.8,y=g.y+Math.floor(k/5)*8;ctx.fillStyle=g.flash>0?'#fff':'#3b4a2a';ctx.beginPath();ctx.arc(x,y,2.6,0,7);ctx.fill();ctx.fillStyle='#c9b48a';ctx.fillRect(x-.6,y-4,1.2,2)}
      ctx.font='9px monospace';ctx.textAlign='center';ctx.fillStyle=g.safe?'#a7e0b0':'#e8dfc7';ctx.fillText(g.men,g.x,g.y+24)}}
  for(const v of vehicles)if(isEast())drawVehicle(v);
  for(const a of allies)if(!a.dead)drawT34(a);
  for(const d of duel){ctx.strokeStyle=d.own?'rgba(255,240,180,.9)':'rgba(255,170,90,.9)';ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(d.x,d.y);ctx.lineTo(d.tx,d.ty);ctx.stroke()}
  for(const p of ptabs){if(p.age<p.life){if(p.age>0){ctx.fillStyle='#1d1d18';ctx.fillRect(p.x-1.5,p.y-2-(1-p.age/p.life)*14,3,4)}}else{const k=(p.age-p.life)/.6;ctx.fillStyle=`rgba(255,200,110,${.7*(1-k)})`;ctx.beginPath();ctx.arc(p.x,p.y,4+k*10,0,7);ctx.fill()}}
  // the target a Stuka has chosen: a red ring that tightens as it closes
  for(const e of foes){if(e.role!=='diverE'||e.released||e.hp<=0||!e.target)continue;const tg=e.target,d=Math.hypot(tg.x-e.x,tg.y-e.y),k=clamp(1-d/400,0,1);
    ctx.strokeStyle=`rgba(255,90,60,${.4+.5*k})`;ctx.lineWidth=2;ctx.beginPath();ctx.arc(tg.x,tg.y+4,40-k*18,0,7);ctx.stroke()}
};
const e42Draw=draw;
draw=function(){
  e42Draw();
  if(!isEast()||state!=='play'||(typeof briefing!=='undefined'&&briefing)||(typeof intro!=='undefined'&&intro))return;
  ctx.save();
  if(stage===STAGE_STAL&&storm>0){// the blizzard: white everywhere but a small round of air around the aircraft
    const k=Math.min(1,Math.min(storm,STORM_LEN-storm)/.8),g=ctx.createRadialGradient?ctx.createRadialGradient(player.x,player.y,90,player.x,player.y,250):null;
    if(g){g.addColorStop(0,'rgba(232,240,248,0)');g.addColorStop(1,`rgba(232,240,248,${.93*k})`);ctx.fillStyle=g}else ctx.fillStyle=`rgba(232,240,248,${.6*k})`;ctx.fillRect(0,fieldTop(),600,800-fieldTop());
    ctx.strokeStyle=`rgba(255,255,255,${.6*k})`;ctx.lineWidth=1.2;for(let i=0;i<70;i++){const x=(i*97+t*260)%640-20,y=(i*53+t*420)%720+86;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-7,y-12);ctx.stroke()}}
  ctx.textAlign='right';ctx.font='10px monospace';
  if(stage>STAGE_STUD){ctx.restore();return}
  const hud=stage===STAGE_STAL?['DOTARŁO DO KOTŁA: '+delivered42,delivered42>3]:stage===STAGE_KURSK?['PRZEŁAMANIA: '+broke+' · PTAB: '+ammo,broke>2]:
    stage===STAGE_LENINO?['PIECHOTA: '+infantry.reduce((s,g)=>s+Math.max(0,g.men),0)+' / 50',infantry.reduce((s,g)=>s+Math.max(0,g.men),0)<30]:['T-34: '+allies.filter(a=>!a.dead).length+' / '+allies.length,allies.filter(a=>!a.dead).length<3];
  ctx.fillStyle=hud[1]?'#f0a27d':'#a7e0b0';ctx.fillText(hud[0],584,boss?152:138);
  ctx.restore();
};
