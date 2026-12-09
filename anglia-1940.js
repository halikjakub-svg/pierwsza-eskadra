'use strict';
// The third campaign, "Na Zachodzie 1940–1945": Polish airmen in the West. It opens once
// "Wojna Obronna" is finished. Stage I: the Battle of Britain, 15 September 1940. A Hurricane
// of No. 303 (Polish) Squadron from Northolt against the noon raid on London.
// On the way in: Bf 109Es, and the odd Do 17 slipping through. At the end the raid itself:
// Do 17s in vics of three flying down the screen towards the city, Bf 109s dropping on the
// player from above. Every bomber that leaves the bottom of the screen bombs London and is
// taken off the city bonus. The bar is the raid still in the air.
// History and fiction: No. 303 Squadron at Northolt, its Hurricanes, the two great raids on
// London on 15 September 1940 (now Battle of Britain Day) and the squadron's standing as the
// most successful RAF fighter squadron of the battle are real. One Hurricane against the whole
// raid, the bonus and every placement are arcade inventions; the ground is an invented layout.
const STAGE_LONDYN=20.5,LD_RAID=15,LD_DO_HP=11,LD_CITY=7500,LD_THROUGH=500,LD_VIC=[[0,0],[-62,-40],[62,-40]];
let ldCity=LD_CITY,ldSent=0;
Object.assign(aircraftCatalog,{
  'hurricane':{name:'Hawker Hurricane Mk I',wingspanMeters:12.2,lengthMeters:9.6,art:'assets/hurricane-303-topdown-v1.png',service:'Royal Air Force (No. 303 Polish Squadron)',verification:'Generated plan view of the type; markings are an artistic interpretation'}});
battles[STAGE_LONDYN-1]={id:'londyn-1940',date:'1940-09-15',player:'hurricane',boss:'raid',finale:'Londyn',bossEntrySeconds:45,
  balance:{bossHealth:100,bombDamage:0,weakpointDamage:0,targetBossSeconds:[35,60]}};
STAGE_INFO[STAGE_LONDYN]={roman:'I',title:'BITWA O ANGLIĘ',date:'15 WRZEŚNIA 1940',sub:'DYWIZJON 303 · WYPRAWA NA LONDYN'};
ZONES_1920[STAGE_LONDYN]=[[0,'NORTHOLT','LOTNISKO DYWIZJONU 303'],[16,'ZACHODNI LONDYN','PRZEDMIEŚCIA · TORY'],[34,'LONDYN','TAMIZA · DOKI · SCENERIA INSPIROWANA MIASTEM']];
scenes1920[STAGE_LONDYN]=paintedScene('assets/london-1940-v1.jpg',-150,null);
const hurricaneArt=artSprite(aircraftCatalog['hurricane'].art);
const ldPlayer=spriteSources.player,ldFoe=spriteSources.foe;
spriteSources.player=()=>stage===STAGE_LONDYN&&hurricaneArt.sprite?[hurricaneArt.sprite,72]:ldPlayer();
spriteSources.foe=()=>stage===STAGE_LONDYN&&bf109Art.sprite?[bf109Art.sprite,aircraftPixelSpan('bf-109')]:ldFoe();

// ---------- the campaign and its map: Britain and the coast of the continent, hand-simplified
const WEST_GB=[[-5.7,50.05],[-4.2,50.35],[-3.0,50.7],[-1.3,50.75],[0.3,50.75],[1.4,51.15],[1.6,52.1],[1.75,52.6],[0.4,52.95],[0.2,53.5],[-0.3,54.0],[-1.2,54.6],[-1.6,55.6],[-2.1,56.0],[-2.6,56.3],[-1.8,57.5],[-3.0,58.6],[-5.0,58.6],[-5.7,57.5],[-5.6,56.5],[-5.0,55.8],[-4.9,55.0],[-3.6,54.9],[-3.2,54.2],[-3.0,53.4],[-4.5,53.3],[-4.7,52.8],[-4.1,52.3],[-5.2,51.8],[-4.2,51.6],[-3.0,51.5],[-4.2,51.2],[-5.0,51.0]];
const WEST_COAST=[[-4.5,48.4],[-3.0,48.8],[-1.6,48.65],[-1.4,49.7],[-1.1,49.4],[0.1,49.45],[1.4,50.1],[1.6,50.8],[2.5,51.1],[3.3,51.35],[4.0,51.9],[4.6,52.5],[4.8,53.0],[6.0,53.45],[7.1,53.6],[8.5,53.55],[8.7,54.0],[8.6,55.4]];
const WEST_RIVERS=[[[-1.6,51.7],[-1.0,51.45],[-0.3,51.47],[0.1,51.5],[0.7,51.48]],[[0.1,49.45],[1.0,49.3],[1.6,49.05],[2.3,48.85],[2.6,48.6]]];
const WEST_TOWNS=[[-0.12,51.5,'Londyn'],[2.35,48.86,'Paryż'],[1.08,49.92,'Dieppe'],[1.85,50.95,'Calais'],[-1.9,52.48,'Birmingham'],[4.9,52.37,'Amsterdam'],[-0.42,51.55,'Northolt']];
const campaignDone1=()=>typeof campaignDone==='function'&&campaignDone(1);
CAMPAIGNS.push({title:'NA ZACHODZIE 1940–1945',sub:'BITWA O ANGLIĘ · PIERWSZY ETAP',first:STAGE_LONDYN,open:campaignDone1,key:'UKOŃCZ KAMPANIĘ „WOJNA OBRONNA”',
  id:'1940',name:'NA ZACHODZIE',years:'1940–1945',last:STAGE_LONDYN,bg:'assets/london-1940-v1.jpg',bgAt:.9,plane:'assets/hurricane-303-topdown-v1.png',mapView:[-5.5,8,48.4,55],mapLand:[WEST_GB],mapLines:[WEST_COAST],mapRivers:WEST_RIVERS,mapTowns:WEST_TOWNS});
// Its button in the side panel (the first two were made by krakow-1939.js).
if(typeof campaignBox!=='undefined'&&campaignBox&&campaignBox.id==='campaigns'&&document.createElement){const i=CAMPAIGNS.length-1,b=document.createElement('button');
  b.type='button';b.style.cssText='display:block;width:100%;margin-top:8px;background:#23382c;color:#f0deaa;border:1px solid #b69a5a;font-size:12px;padding:10px 12px';
  b.onclick=()=>{pickCampaign(i,true);b.blur?.()};campaignBox.appendChild(b);campaignButtons.push(b)}

const ldStage=startStage;
startStage=function(n){
  ldStage(n);if(n!==STAGE_LONDYN)return;ldCity=LD_CITY;
  label(300,520,'HAWKER HURRICANE · DYWIZJON 303');statusEl.textContent='BITWA O ANGLIĘ 1940 · Dorniery idą na Londyn: każdy, który minie dół ekranu, bombarduje miasto';
};
const ldWave=spawnWave;
spawnWave=function(){
  const first=foes.length;ldWave();if(stage!==STAGE_LONDYN)return;ldSent++;
  for(const e of foes.slice(first))if(!e.kind&&!e.role){e.speed*=1.2;e.fire=Math.max(.55,e.fire*.7)}
  if(ldSent%3===0&&!boss)spawnVic(rand(140,460),false);
};
function ldTop(){const s=scenes1920[STAGE_LONDYN];return H-s.height+Math.min(t,45)*s.speed}

// Nothing is dug in on the Thames: a gun that would sit on the water moves to the nearer bank.
const LD_WATER=[430,710];
const ldUpdate=update;
update=function(dt){
  ldUpdate(dt);if(stage!==STAGE_LONDYN||state!=='play')return;
  for(const g of ground){if(g.placedLd)continue;g.placedLd=true;const iy=(g.y-ldTop())/.879;
    if(iy>LD_WATER[0]&&iy<LD_WATER[1])g.y+=((iy-LD_WATER[0]<LD_WATER[1]-iy?LD_WATER[0]-20:LD_WATER[1]+20)-iy)*.879}
};

// ---------- Do 17s in vics of three
const ldRaid=()=>boss&&boss.kind==='london';
function doMove(e,dt){
  e.y+=e.v*dt;e.x=e.base+Math.sin(e.age*.6+e.phase)*18;
  e.gun-=dt;if(e.gun<=0&&e.y>40&&e.y<760){e.gun=rand(1.2,1.9);const a=Math.atan2(player.y-e.y,player.x-e.x)+rand(-.08,.08);shots.push({x:e.x,y:e.y+14,vx:Math.cos(a)*165,vy:Math.sin(a)*165})}
  if(e.y>810){e.hp=0;e.y=-999;ldCity=Math.max(0,ldCity-LD_THROUGH);label(clamp(e.base,80,520),740,'BOMBY NA LONDYN −'+LD_THROUGH,'#ff9a7a');sound(70,.5,'sawtooth',.05)}
}
function spawnVic(x,raid){
  const id='ldvic'+(++ldSent),n=raid?3:1;groups[id]={remaining:n,missed:true};planesSent+=n;
  for(let k=0;k<n;k++){const [dx,dy]=LD_VIC[k];foes.push({role:'do17',raid,x:x+dx,base:x+dx,y:-70+dy,hp:LD_DO_HP,age:0,fire:Infinity,group:id,speed:0,v:raid?52:66,phase:rand(0,6),gun:rand(.8,1.8),move:doMove})}
  if(raid&&ldRaid())boss.sent+=n;
}
function spawnLondonRaid(){
  boss={x:-500,y:0,hp:100,max:100,fire:1,aircraft:false,kind:'london',name:'WYPRAWA NA LONDYN',reward:10000,age:0,sent:0,clock:.5,escort:6};
  label(300,330,'WYPRAWA NA LONDYN · NIE PRZEPUŚĆ DORNIERÓW');sound(120,.6,'sawtooth');
}
// Counted from what is still in the air: a bomber gone any way at all is spent.
const ldAlive=()=>foes.filter(e=>e.role==='do17'&&e.raid&&e.hp>0&&e.y>-900).length;
function tickLondonRaid(b,dt){
  b.age+=dt;b.clock-=dt;
  if(b.sent<LD_RAID&&b.clock<=0){spawnVic(rand(150,450),true);b.clock=5.2}
  b.escort-=dt;if(b.escort<=0&&typeof spawnEscorts==='function'){b.escort=9;spawnEscorts()}
  const done=b.sent-ldAlive();b.hp=Math.max(0,100*(1-done/LD_RAID));
  if(done>=LD_RAID){score+=b.reward+ldCity;boss=null;hazards=[];shots=[];
    finale={phase:'tally',age:0,rows:tallyRows()};label(300,200,'WYPRAWA ROZBITA +'+b.reward);label(300,230,ldCity?'LONDYN OSŁONIĘTY +'+ldCity:'LONDYN W OGNIU','#a7e0b0')}
}
const ldDownFoe=downFoe;
downFoe=function(e){ldDownFoe(e);
  if(e.role==='do17'){score+=400*(double>0?2:1);label(e.x,e.y,'DORNIER +500','#ffba70');if(ldSent%4===0)item(e.x,e.y,'repair')}};
const ldDrawFoe=drawFoe;
drawFoe=function(e){
  if(e.role==='do17'){const b=bakedFor('do17');if(b){drawBaked(b,e.x,e.y,Math.PI,{flash:e.flash>0?.75:0,shadow:[14,20]});return}}
  ldDrawFoe(e);
};
const ldBoss=spawnBoss,ldTick=tickBoss,ldBattery=drawBattery;
spawnBoss=function(){if(stage===STAGE_LONDYN)spawnLondonRaid();else ldBoss()};
tickBoss=function(b,dt){if(b.kind==='london')tickLondonRaid(b,dt);else ldTick(b,dt)};
drawBattery=function(b){if(b.kind!=='london')ldBattery(b)};

const ldDraw=draw;
draw=function(){
  ldDraw();
  if(state==='play'&&!paused&&player&&stage===STAGE_LONDYN){
    ctx.save();ctx.textAlign='right';ctx.font='10px monospace';ctx.fillStyle=ldCity===LD_CITY?'#a7e0b0':'#f0a27d';ctx.fillText('LONDYN: '+ldCity,584,ldRaid()?152:138);ctx.restore();return}
  if(paused)return;
  if(state==='scoreentry'&&flightBossCleared&&stage===STAGE_LONDYN){
    ctx.fillStyle='#101d18';ctx.fillRect(60,520,480,100);centerText('NA ZACHODZIE 1940–1945',545,13,'#b6c4a6');centerText('BITWA O ANGLIĘ · 15 WRZEŚNIA 1940',577,14,'#e7cc8b');centerText('Dywizjon 303 · trzy misje ukończone · dalsze w przygotowaniu',605,13,'#b6c4a6')}
};
