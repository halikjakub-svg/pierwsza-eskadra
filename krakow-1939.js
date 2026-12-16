'use strict';
// September 1939, a campaign of its own, chosen from the list on the title screen. Stage I: Kraków,
// dawn on 1 September. A PZL P.11c from the field strip at Balice against the first raids:
// Ju 87s that dive on the aircraft itself, and at the end a vic of three Do 17s making bomb
// runs on the Rakowice aerodrome. The bombers telegraph each run; enough fire into one of
// them while its bay is open and it breaks off. What they do drop is taken off the bonus
// for saving the aerodrome.
// Rockets stay on, as in the first campaign and in the West; in the East (stages above 22) only Kursk has them.
// History and fiction: the dawn raids on Kraków-Rakowice, the scramble of 121 Eskadra from
// Balice and the first aerial victories of the campaign (two Do 17Es credited to
// W. Gnyś) are real. One aircraft against a whole raid, bombs and rockets under a P.11c on this sortie,
// the abort rule and every placement are arcade inventions.
// Stage numbers of this campaign are fractional and above 8 so that `battles.length`
// and every rule written for stages 1-7 stay as they were.
const STAGE_KRAKOW=8.5,DO_HP=120,DO_SLOTS=[[150,218],[300,166],[450,218]],BOMB_RUN_GAP=9,BOMB_RUN_TIME=2.8,ABORT_DAMAGE=16,STICK_COST=700,CITY_BONUS=6000,DIVE_AIM=1.15,DIVE_SPEED=430,DIVE_RADIUS=46;
// Everything shared by the stages of this campaign (aircraft, guns, shadows) asks in39().
const in39=()=>typeof stage!=='undefined'&&stage>8;
let campaign39=false,diveClock=7,diversSent=0,diveBombs=[],sticks=[];
Object.assign(aircraftCatalog,{
  'pzl-p11c':{name:'PZL P.11c',wingspanMeters:10.72,lengthMeters:7.55,art:'assets/pzl-p11c-topdown-v1.png',service:'Poland',verification:'Generated plan view of the type; no identified aircraft'},
  'ju-87b':{name:'Junkers Ju 87 B',wingspanMeters:13.8,lengthMeters:11.1,art:'assets/ju-87b-topdown-v1.png',service:'Germany',verification:'Generated plan view of the type; drawn at 0.8x true scale so that formations fit the screen'},
  'do-17':{name:'Dornier Do 17',wingspanMeters:18,lengthMeters:15.8,art:'assets/do-17-topdown-v1.png',service:'Germany',verification:'Generated plan view of the type; variant details are an artistic interpretation'}});
battles[STAGE_KRAKOW-1]={id:'krakow-1939',date:'1939-09-01',player:'pzl-p11c',boss:'do-17',finale:'Lotnisko Rakowice',bossEntrySeconds:45,
  balance:{bossHealth:DO_HP*3,bombDamage:0,weakpointDamage:0,targetBossSeconds:[30,45]}};
STAGE_INFO[STAGE_KRAKOW]={roman:'I',title:'KRAKÓW',date:'1 WRZEŚNIA 1939',sub:'WOJNA OBRONNA 1939 · ALARM W BALICACH · NALOT NA RAKOWICE'};
ZONES_1920[STAGE_KRAKOW]=[[0,'BALICE','LOTNISKO POLOWE · ŚWIT'],[16,'DOLINA RUDAWY','TOR KOLEJOWY · PRZEDMIEŚCIA'],[34,'KRAKÓW · RAKOWICE','LOTNISKO · SCENERIA INSPIROWANA TERENEM']];
scenes1920[STAGE_KRAKOW]=paintedScene('assets/krakow-dawn-v1.jpg',-150,null);
const p11Art=artSprite(aircraftCatalog['pzl-p11c'].art),stukaArt=artSprite(aircraftCatalog['ju-87b'].art),do17Art=artSprite(aircraftCatalog['do-17'].art);
const krkPlayer=spriteSources.player,krkFoe=spriteSources.foe;
spriteSources.player=()=>in39()&&p11Art.sprite?[p11Art.sprite,66]:krkPlayer();
spriteSources.foe=()=>stage===STAGE_KRAKOW&&stukaArt.sprite?[stukaArt.sprite,aircraftPixelSpan('ju-87b')*.8]:krkFoe();
spriteSources.do17=()=>do17Art.sprite?[do17Art.sprite,aircraftPixelSpan('do-17')]:spriteSources.foe();

// ---------- choosing the campaign and starting it
// A list of campaigns on the title screen, one row each: arrows or a click choose, a coin starts.
// A closed campaign says what opens it. 1939 opens once the 1915-1920 campaign has been flown
// to the end; that is remembered in the browser. A machine that already holds saved scores
// when this rule arrives is taken to have finished it (there was no record of it before).
// A new campaign is one more entry here; the side panel builds its switches from the same list.
let unlocked39=false,campaignPick=0;
try{const saved=localStorage.getItem('gunbus1915.unlocked1939');if(saved===null){unlocked39=records.length>0;localStorage.setItem('gunbus1915.unlocked1939',unlocked39?'1':'0')}else unlocked39=saved==='1'}catch{}
const CAMPAIGNS=[
  {title:'1915–1920',sub:'GORLICE → NIEMEN · DZIEWIĘĆ ETAPÓW',first:1,open:()=>true},
  {title:'WOJNA OBRONNA 1939',sub:'KRAKÓW · PIERWSZY ETAP',first:STAGE_KRAKOW,open:()=>unlocked39,key:'UKOŃCZ KAMPANIĘ 1915–1920'}];
const MENU_Y=226,MENU_ROW=40,onMenu=()=>state==='title'||state==='gameover';
const campaignBox=document.querySelector('#campaigns'),campaignButtons=[];
if(campaignBox&&campaignBox.id==='campaigns')CAMPAIGNS.forEach((c,i)=>{const b=document.createElement('button');b.type='button';b.style.cssText='display:block;width:100%;margin-top:8px;background:#23382c;color:#f0deaa;border:1px solid #b69a5a;font-size:12px;padding:10px 12px';b.onclick=()=>{pickCampaign(i,true);b.blur?.()};campaignBox.appendChild(b);campaignButtons.push(b)});
function showCampaign(){
  campaignButtons.forEach((b,i)=>{const c=CAMPAIGNS[i],open=c.open(),on=i===campaignPick;
    b.textContent=open?(on?'▸ ':'')+c.title+(on&&!onMenu()&&typeof campaignOfStage==='function'&&campaignOfStage(stage)!==i?' (od następnej gry)':''):c.title+' · ZAMKNIĘTA — '+c.key.toLowerCase();
    b.disabled=!open;b.style.opacity=!open?.45:on?1:.6});
}
function unlock39(){if(unlocked39)return;unlocked39=true;try{localStorage.setItem('gunbus1915.unlocked1939','1')}catch{}showCampaign()}
function pickCampaign(i,force){
  if(!force&&!onMenu())return false;const c=CAMPAIGNS[i];
  if(!c||!c.open()){sound(140,.2,'sawtooth',.04);return false}
  if(campaignPick!==i){campaignPick=i;sound(520,.08,'triangle',.04)}campaign39=CAMPAIGNS[i].first===STAGE_KRAKOW;showCampaign();return true;
}
function chooseCampaign(want39,force){return pickCampaign(want39?1:0,force)}
function toggleCampaign(force){return pickCampaign((campaignPick+1)%CAMPAIGNS.length,force)}
const krkArcadeTick=arcadeTick;
arcadeTick=function(dt){if(state==='win'&&stage===7)unlock39();krkArcadeTick(dt);if(campaignButtons.length&&state!==showCampaign.last){showCampaign.last=state;showCampaign()}};
addEventListener('keydown',e=>{if(!onMenu()||e.repeat)return;const k=e.key.toLowerCase(),step=k==='arrowdown'||k==='s'?1:k==='arrowup'||k==='w'?-1:0;
  if(step&&campaignPick+step>=0&&campaignPick+step<CAMPAIGNS.length)pickCampaign(campaignPick+step)});
const krkPointer=canvas.onpointerdown;
canvas.onpointerdown=e=>{
  if(onMenu()&&canvas.getBoundingClientRect){const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)*W/r.width,y=(e.clientY-r.top)*H/r.height,i=Math.floor((y-MENU_Y)/MENU_ROW);
    if(x>80&&x<520&&i>=0&&i<CAMPAIGNS.length){pickCampaign(i);return}}
  krkPointer(e);
};
function drawCampaignMenu(){
  ctx.fillStyle='#0c1713';ctx.fillRect(0,57,600,520);
  centerText(state==='title'?'GORLICE 1915':'GAME OVER',132,42,'#e1bd6d');centerText('1 KREDYT · 3 ŻYCIA',166,14,'#b6c4a6');
  centerText('WYBIERZ KAMPANIĘ  ·  ↑ ↓',208,12,'#8e9b84');
  CAMPAIGNS.forEach((c,i)=>{const y=MENU_Y+i*MENU_ROW,open=c.open(),on=i===campaignPick;
    ctx.fillStyle=on?'#23382c':'#13211a';ctx.fillRect(90,y,420,MENU_ROW-6);ctx.strokeStyle=on?'#e7cc8b':'#3c4a3f';ctx.lineWidth=on?1.6:1;ctx.strokeRect(90.5,y+.5,419,MENU_ROW-7);
    ctx.textAlign='left';ctx.font='bold 17px Georgia';ctx.fillStyle=!open?'#6d7a6c':on?'#ffe09a':'#c9b680';ctx.fillText((on?'▸ ':'   ')+c.title,104,y+22);
    ctx.textAlign='right';ctx.font='10px monospace';ctx.fillStyle=open?'#9fae96':'#b9805f';ctx.fillText(open?c.sub:'ZAMKNIĘTA · '+c.key,498,y+21)});
  let y=MENU_Y+CAMPAIGNS.length*MENU_ROW+30;
  centerText('5 — WRZUĆ MONETĘ',y,22,'#ffe09a');if(credits>0){y+=26;centerText('ENTER — START',y,16)}
  const rows=CAMPAIGNS.length>3?3:5;y+=38;centerText('REKORDY',y,16,'#e1bd6d');
  if(!records.length)centerText('Twój wynik może być pierwszy.',y+28,15);
  records.slice(0,rows).forEach((r,i)=>centerText(`${i+1}.   ${r.name}     ${String(r.score).padStart(7,'0')}`,y+27+i*24,17));
}
const krkStart=start,krkStage=startStage;
start=function(){const before=credits;krkStart();if(credits<before){rocketsOff=false;diveBombs=[];sticks=[];const first=CAMPAIGNS[campaignPick].first;if(first!==1)startStage(first)}};
startStage=function(n){
  krkStage(n);rocketsOff=n>=22;diveClock=7;diveBombs=[];sticks=[];
  if(n<=8)return;
  weaponPower=Math.max(2,weaponPower);ammo=Math.max(8,ammo);const name=document.querySelector('h1');if(name)name.textContent='PZL P.11c';
  if(n!==STAGE_KRAKOW)return;
  hull=100;
  label(300,520,'PZL P.11c · 121. ESKADRA MYŚLIWSKA');statusEl.textContent='KRAKÓW 1939 · Stukasy nurkują na ciebie, Dorniery idą na lotnisko';
};
const krkWave=spawnWave;
spawnWave=function(){
  const first=foes.length;krkWave();if(stage!==STAGE_KRAKOW)return;
  // A step up from 1920: the same formations, quicker on the trigger.
  for(const e of foes.slice(first))if(!e.kind)e.fire=Math.max(.6,e.fire*.8);
};

// A falling bomb is heard coming. The recorded whistle (3.5 s, falling from about 1570 to 900 Hz) is played
// a little fast and cut so that it always ends at the same low point on impact: a longer fall simply
// starts higher up. Without the recording, a sine sliding down with a thin hiss on top.
const WHISTLE_RATE=1.6,WHISTLE_END=3.2;let whistling=[];
function bombWhistle(x,seconds,volume=.045){
  if(typeof sampleAvailable==='function'&&!muted&&!paused&&state==='play'&&sampleAvailable('whistle')&&!sampleAudio.blocked.has('whistle')){
    const pool=sampleAudio.pools.whistle??=[];let media=pool.find(m=>m.paused||m.ended);
    if(!media){if(pool.length>=4)return;media=sampleAudio.tracks.whistle.cloneNode();pool.push(media)}
    try{const full=clamp(volume*9,0,.6);media.currentTime=Math.max(.05,WHISTLE_END-seconds*WHISTLE_RATE);media.playbackRate=WHISTLE_RATE;media.volume=full;sampleAudio.playing.add(media);
      whistling.push({media,left:seconds,full});media.play()?.catch(()=>{sampleAudio.playing.delete(media)});return}catch{}}
  const pan=clamp((x/600-.5)*1.4,-1,1);toneVoice(1750,seconds,volume,pan,0,480);toneVoice(1310,seconds,volume*.45,pan,0,360);noiseVoice({duration:seconds,volume:volume*.5,frequency:3200,kind:'bandpass',pan,rate:.9});
}
// Each whistle stops when its bomb lands, with a short fade so that it does not click.
function tickWhistles(dt){
  for(const w of whistling){w.left-=dt;if(w.left<.1)w.media.volume=clamp(w.full*Math.max(0,w.left)/.1,0,1);if(w.left<=0){w.media.pause();sampleAudio.playing.delete(w.media)}}
  whistling=whistling.filter(w=>w.left>0);
}

// ---------- heavier blasts in every campaign: a fifth larger, a second wide flash, a shock ring, a kick
// to the screen, and under the recorded report a low thump with a rolling tail
const krkExplode=explode;
explode=function(x,y,s,kind='air'){
  if(kind==='hit'||s<16){krkExplode(x,y,s,kind);return}
  krkExplode(x,y,s*1.22,kind);fx.push({type:'flash',x,y,r:s*1.5,gr:s*2.4,age:0,life:.14,a:.7});
  blastRings.push({x,y,r:s*.35,life:.42});shake=Math.max(shake,Math.min(9,s/6));
};
const krkBlast=blastSound;let thumpAt=-1;
blastSound=function(x=300,strength=1){
  krkBlast(x,strength);if(muted||typeof battleAudio==='undefined'||!battleAudio.context)return;
  const now=battleAudio.context.currentTime;if(now-thumpAt<.08)return;thumpAt=now;
  const pan=clamp((x/600-.5)*1.4,-1,1),k=clamp(strength,.4,1.6);
  toneVoice(62,.9,.2*k,pan,0,22);noiseVoice({duration:1.2,volume:.13*k,frequency:120,kind:'lowpass',pan,delay:.03,rate:.45});noiseVoice({duration:.06,volume:.15*k,frequency:5200,kind:'highpass',pan});
};

// ---------- Ju 87: a dive on the aircraft itself
function stukaSiren(x){const pan=clamp((x/600-.5)*1.4,-1,1);toneVoice(430,DIVE_AIM+.5,.03,pan,0,880);noiseVoice({duration:DIVE_AIM+.4,volume:.035,frequency:1200,kind:'bandpass',pan,rate:1.1})}
function diverMove(e,dt){
  if(e.phase==='aim'){
    e.y=Math.min(118,e.y+170*dt);e.x+=clamp(player.x-e.x,-150*dt,150*dt);e.tx=player.x;e.ty=player.y;e.clock-=dt;
    if(e.clock<=0&&e.y>=118){e.phase='dive';const d=Math.hypot(e.tx-e.x,e.ty-e.y)||1;bombWhistle(e.tx,Math.max(.7,(d-70)/DIVE_SPEED+.25),.05);e.vx=(e.tx-e.x)/d*DIVE_SPEED;e.vy=(e.ty-e.y)/d*DIVE_SPEED}
  }else{
    e.x+=e.vx*dt;e.y+=e.vy*dt;
    if(e.phase==='dive'&&e.y>=e.ty-70){e.phase='out';diveBombs.push({x:e.tx,y:e.ty,clock:.25})}
  }
  e.base=e.x;
}
function spawnDiver(){
  const id='dive'+(++diversSent),x=clamp(player.x+rand(-130,130),60,540);groups[id]={remaining:1,missed:true};planesSent++;
  foes.push({role:'diver',x,base:x,y:-60,hp:3,age:0,fire:Infinity,group:id,speed:260,phase:'aim',clock:DIVE_AIM,tx:player.x,ty:player.y,vx:0,vy:0,move:diverMove});
  stukaSiren(x);
}
function tickDivers(dt){
  if(!boss&&!finale&&t>7&&t<40){diveClock-=dt;if(diveClock<=0){diveClock=rand(5,6.8);spawnDiver()}}
  for(const b of diveBombs){b.clock-=dt;if(b.clock>0)continue;b.done=true;
    explode(b.x,b.y,40,'ground');shake=Math.max(shake,6);blastRings.push({x:b.x,y:b.y,r:6,life:.45});craters.push({x:b.x,y:b.y,r:rand(13,17)});if(craters.length>24)craters.shift();
    if(evade<=0&&!finale&&Math.hypot(b.x-player.x,b.y-player.y)<DIVE_RADIUS)hurt()}
  diveBombs=diveBombs.filter(b=>!b.done);
}
const krkDownFoe=downFoe;
downFoe=function(e){krkDownFoe(e);if(e.role==='diver'){score+=300*(double>0?2:1);label(e.x,e.y,e.phase==='aim'?'STUKAS PRZED NURKOWANIEM +400':'STUKAS +400','#ffba70')}};
function drawDiveMarks(){
  for(const e of foes){if(e.role!=='diver'||e.phase==='out')continue;
    const locked=e.phase==='dive',k=locked?1:1-clamp(e.clock/DIVE_AIM,0,1);
    ctx.save();ctx.strokeStyle=locked?'#ff5a3c':'#ffb07a';ctx.globalAlpha=locked?.8:.35+.4*k;ctx.lineWidth=1.2;ctx.setLineDash?.([7,7]);
    ctx.beginPath();ctx.moveTo(e.x,e.y+24);ctx.lineTo(e.tx,e.ty);ctx.stroke();ctx.setLineDash?.([]);
    ctx.lineWidth=locked?2.4:1.5;ctx.beginPath();ctx.arc(e.tx,e.ty,locked?DIVE_RADIUS:DIVE_RADIUS+26*(1-k),0,7);ctx.stroke();
    if(locked){ctx.beginPath();ctx.moveTo(e.tx-9,e.ty);ctx.lineTo(e.tx+9,e.ty);ctx.moveTo(e.tx,e.ty-9);ctx.lineTo(e.tx,e.ty+9);ctx.stroke()}
    ctx.restore()}
  for(const b of diveBombs){ctx.strokeStyle='#ff5a3c';ctx.globalAlpha=.9;ctx.lineWidth=2.4;ctx.beginPath();ctx.arc(b.x,b.y,DIVE_RADIUS,0,7);ctx.stroke();ctx.globalAlpha=1;ellipseDetail(b.x,b.y-b.clock*120,3,6,'#1b1d17')}
}

// ---------- boss: three Do 17s on a bomb run
function spawnDorniers(){
  const total=currentBattle.balance.bossHealth;
  // The boss record sits off-screen: the base game's single hit box must not swallow rounds.
  boss={x:-500,y:0,hp:total,max:total,fire:1,aircraft:true,kind:'dorniers',name:'KLUCZ DORNIERÓW',sprite:'do17',reward:9000,downLabel:'KLUCZ ROZBITY',fallTime:3,age:0,runClock:6,run:0,runs:0,city:CITY_BONUS,dropped:0,aborted:0,escortClock:15,
    planes:DO_SLOTS.map(([x,y],slot)=>({slot,x,y:y-330-slot%2*40,hp:DO_HP,flash:0,fire:1.6+slot*.6,burst:0,burstTick:0,smoke:0,took:0,abort:false,inv:0,muzzle:0}))};
  planesSent+=3;label(300,300,'KLUCZ DORNIERÓW · ZRYWAJ ZRZUTY');sound(120,.6,'sawtooth');
}
function dornierDown(b,p){
  p.hp=0;const left=b.planes.filter(o=>o.hp>0).length;
  if(!left){b.x=p.x;b.y=p.y;b.hp=0;const saved=b.city;bossDown();
    if(saved>0){score+=saved;label(300,250,'LOTNISKO OCALONE +'+saved,'#a7e0b0')}else label(300,250,'LOTNISKO ZBOMBARDOWANE','#f0a27d');return}
  explode(p.x,p.y,48,'air');burst(p.x,p.y,45);score+=2500*(double>0?2:1);label(p.x,p.y,'DORNIER ZESTRZELONY +2500','#ffba70');item(p.x,p.y,left===1?'repair':'ammo');kills++;
  wrecks.push({x:p.x,y:p.y,vx:rand(-40,40),vy:80,rot:Math.PI,spin:rand(.8,1.8)*(Math.random()<.5?-1:1),age:0,life:1.9,smoke:0});
  if(typeof streakKill==='function')streakKill();
}
function dornierHits(b){
  for(const s of bullets){if(s.y<-20)continue;
    for(const p of b.planes){if(p.hp<=0||p.y<70||Math.abs(s.x-p.x)>34||Math.abs(s.y-p.y)>24)continue;
      hitSpark(s.x,s.y);s.y=-100;p.hp--;p.flash=.08;
      if(b.run>0&&!p.abort){p.took++;if(p.took>=ABORT_DAMAGE){p.abort=true;b.aborted++;score+=400*(double>0?2:1);label(p.x,p.y+44,'ZRZUT ZERWANY +400','#a7e0b0')}}
      if(p.hp<=0)dornierDown(b,p);break}
    if(!boss||boss.kind!=='dorniers'||boss.hp<=0)return}
  b.hp=b.planes.reduce((sum,p)=>sum+Math.max(0,p.hp),0);
}
function dropStick(b,p){
  b.dropped++;b.city=Math.max(0,b.city-STICK_COST);label(p.x,p.y+60,'BOMBY NA LOTNISKO −'+STICK_COST,'#ff9a7a');
  for(let i=0;i<4;i++)sticks.push({x:p.x+rand(-10,10),y:p.y+20,to:p.y+215+i*46+rand(-8,8),delay:i*.13,age:0});
  bombWhistle(p.x,1.9,.04);
}
function tickSticks(dt){
  for(const s of sticks){s.delay-=dt;if(s.delay>0)continue;s.age+=dt;s.y+=260*dt;
    if(s.y>=s.to){s.done=true;groundBlast=true;explode(s.x,s.to,34,'ground');groundBlast=false;shake=Math.max(shake,5);craters.push({x:s.x,y:s.to,r:rand(11,15)});if(craters.length>24)craters.shift();
      if(typeof scatterTroops==='function')scatterTroops(s.x,s.to,60)}}
  sticks=sticks.filter(s=>!s.done);
}
function tickDorniers(b,dt){
  b.age+=dt;const alive=b.planes.filter(p=>p.hp>0),rate=1+(3-alive.length)*.25,live=()=>shots.filter(s=>s.battery).length;
  // The run: a warning, bays open and the formation holds steady; then whatever was not driven off drops.
  if(b.run>0){b.run-=dt;if(b.run<=0){b.runs++;for(const p of alive)if(!p.abort)dropStick(b,p);b.runClock=BOMB_RUN_GAP}}
  else if(b.age>3){b.runClock-=dt;if(b.runClock<=0){b.run=BOMB_RUN_TIME;for(const p of alive){p.took=0;p.abort=false}label(300,330,'NALOT! OGIEŃ W OTWARTE LUKI','#ff9a7a');sound(170,.35,'sawtooth',.04)}}
  const steady=b.run>0?.25:1;
  for(const p of alive){
    p.flash=Math.max(0,p.flash-dt);p.muzzle=Math.max(0,p.muzzle-dt);
    const [sx,sy]=DO_SLOTS[p.slot],tx=sx+Math.sin(b.age*.6+p.slot)*40*steady,ty=sy+Math.cos(b.age*.5+p.slot*2)*16*steady,dx=tx-p.x,dy=ty-p.y,dist=Math.hypot(dx,dy)||1,step=Math.min(dist,150*dt);
    p.x+=dx/dist*step;p.y+=dy/dist*step;
    // Dorsal and ventral gunners: short aimed bursts.
    p.fire-=dt*rate;if(p.fire<=0&&p.y>80){p.fire=2.5;p.burst=2;p.burstTick=0}
    if(p.burst>0){p.burstTick-=dt;if(p.burstTick<=0){p.burstTick=.13;p.burst--;if(live()<14){const a=Math.atan2(player.y-p.y,player.x-p.x)+rand(-.06,.06);shots.push({x:p.x,y:p.y+18,vx:Math.cos(a)*176,vy:Math.sin(a)*176,battery:true});p.muzzle=.07}}}
    if(p.hp<DO_HP*.45){p.smoke-=dt;if(p.smoke<=0){p.smoke=.08;smokePuff(p.x+(p.slot%2?18:-18),p.y-4,6,1.4,.42)}}
    if(evade<=0&&Math.hypot(p.x-player.x,p.y-player.y)<36)hurt();
  }
  b.escortClock-=dt;if(b.escortClock<=0&&foes.length<3&&typeof spawnEscorts==='function'){b.escortClock=17;spawnEscorts()}
}
function drawDorniers(b){
  const sprite=bakedFor('do17');
  for(const p of b.planes){if(p.hp<=0)continue;
    if(b.run>0&&!p.abort){ // where the stick will fall, and how much more fire breaks the run
      ctx.save();ctx.fillStyle='#ff5a3c';ctx.globalAlpha=.1+.08*Math.sin(t*14);ctx.fillRect(p.x-20,p.y+200,40,170);ctx.strokeStyle='#ff5a3c';ctx.globalAlpha=.55;ctx.lineWidth=1;ctx.strokeRect(p.x-20,p.y+200,40,170);ctx.restore()}
    if(sprite)drawBaked(sprite,p.x,p.y,Math.PI,{flash:p.flash>0?.7:0,shadow:[16,24]});else plane(p.x,p.y,true);
    if(p.muzzle>0)drawBlob(BLOB.flash,p.x,p.y+20,7,.9,true);
    if(b.run>0){const k=clamp(p.took/ABORT_DAMAGE,0,1);ctx.save();ctx.lineWidth=3;ctx.strokeStyle='#1a120ecc';ctx.beginPath();ctx.arc(p.x,p.y,43,0,7);ctx.stroke();
      ctx.strokeStyle=p.abort?'#8fd6a0':'#ff5a3c';ctx.globalAlpha=p.abort?.9:.65+.35*Math.sin(t*18);ctx.beginPath();ctx.arc(p.x,p.y,43,-Math.PI/2,-Math.PI/2+6.283*(p.abort?1:Math.max(.04,k)));ctx.stroke();ctx.restore()}
  }
  if(b.run<=0&&b.runClock<2.2&&b.age>3){ctx.save();ctx.textAlign='center';ctx.font='bold 12px Georgia';ctx.fillStyle='#ffb07a';ctx.globalAlpha=.6+.4*Math.sin(t*10);ctx.fillText('LUKI SIĘ OTWIERAJĄ',300,112);ctx.restore()}
  ctx.save();ctx.textAlign='right';ctx.font='10px monospace';ctx.fillStyle=b.city>0?'#a7e0b0':'#f0a27d';ctx.fillText('LOTNISKO: PREMIA '+b.city,584,138);ctx.restore();
}
const krkBoss=spawnBoss,krkTick=tickBoss,krkBattery=drawBattery;
spawnBoss=function(){if(stage===STAGE_KRAKOW)spawnDorniers();else krkBoss()};
tickBoss=function(b,dt){if(b.kind==='dorniers')tickDorniers(b,dt);else krkTick(b,dt)};
drawBattery=function(b){if(b.kind==='dorniers')drawDorniers(b);else krkBattery(b)};

// ---------- a deeper, softer ground shadow for this campaign's aircraft (they read as flat without it)
const krkBaked=drawBaked;
drawBaked=function(b,x,y,rot=0,o={}){
  if(in39()&&o.shadow!==false&&b.sh){
    const so=o.shadow||[12,17],sc=o.scale??1,sw=(b.w+b.pad*2)*sc*1.06,sh=(b.h+b.pad*2)*sc*1.06;
    ctx.save();ctx.translate(x+so[0]*1.3,y+so[1]*1.3);ctx.rotate(rot);ctx.scale(o.squash??1,o.sy??1);ctx.globalAlpha=.22*(o.alpha??1);ctx.drawImage(b.sh,-sw/2,-sh/2,sw,sh);ctx.restore()}
  // The brown P.11 sinks into the brown villages and dunes: a thin light rim and a soft glow lift the pilot's own aircraft.
  if(o.shadow!==false&&b===baked.player&&currentBattle.player==='pzl-p11c'){
    const sc=o.scale??1,w=b.w*sc,h=b.h*sc;
    ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.scale(o.squash??1,o.sy??1);
    if(ctx.createRadialGradient){const g=ctx.createRadialGradient(0,0,6,0,0,w*.72);if(g&&g.addColorStop){g.addColorStop(0,'rgba(255,246,220,.34)');g.addColorStop(1,'rgba(255,246,220,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,w*.72,0,7);ctx.fill()}}
    ctx.globalAlpha=.8*(o.alpha??1);for(const [dx,dy] of [[-1.3,0],[1.3,0],[0,-1.3],[0,1.3]])ctx.drawImage(b.wh,dx-w/2,dy-h/2,w,h);
    ctx.restore()}
  krkBaked(b,x,y,rot,o);
};

// ---------- heavier guns for this campaign: the recorded round played lower and longer, a short
// chest thump under each one, thicker tracers and a muzzle flash at the wing guns
const krkGunRound=gunRound;
gunRound=function(){
  if(!in39()){krkGunRound();return}
  const pool=typeof sampleAudio!=='undefined'&&sampleAudio.pools&&sampleAudio.pools.gun;if(pool)for(const m of pool)m.preservesPitch=false;
  if(!playSample('gun',.38,.7))syntheticSound(120,.05,'sawtooth',.022);
  if(pool)for(const m of pool)m.preservesPitch=false;
  toneVoice(96,.07,.06,0,0,52);noiseVoice({duration:.09,volume:.07,frequency:260,pan:0,rate:.6});
};
const krkProjectiles=drawProjectiles;
drawProjectiles=function(){
  krkProjectiles();if(!in39()||!player)return;
  ctx.save();ctx.lineCap='round';
  for(const b of bullets){if(b.rocket||b.frag||b.y<86)continue;
    ctx.strokeStyle='#ffb85a55';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(b.x,b.y+34);ctx.lineTo(b.x,b.y+4);ctx.stroke();
    ctx.strokeStyle='#fffbe6';ctx.lineWidth=2.4;ctx.beginPath();ctx.moveTo(b.x,b.y+12);ctx.lineTo(b.x,b.y-2);ctx.stroke()}
  ctx.restore();
  if((keys[' ']||pointer)&&evade<=0&&!finale&&fireClock>.06)for(const dx of [-7,7])drawBlob(BLOB.flash,player.x+dx,player.y-22,8+fireClock*30,.9,true);
};

// ---------- per-frame glue
const krkUpdate=update;
update=function(dt){
  if(stage===STAGE_KRAKOW&&state==='play'&&player&&boss&&boss.kind==='dorniers')dornierHits(boss);
  krkUpdate(dt);tickWhistles(dt);
  // In every campaign the aircraft's own bombs whistle down for the second they fall.
  if(state==='play'&&player)for(const b of dropped)if(!b.whistled){b.whistled=true;bombWhistle(b.x,1,.04)}
  if(!in39()||state!=='play'||!player)return;
  if(stage===STAGE_KRAKOW)tickDivers(dt);tickSticks(dt);
};
const krkDraw=draw;
draw=function(){
  krkDraw();
  if(state==='play'&&!paused&&player&&in39()){
    ctx.save();ctx.beginPath();ctx.rect(0,fieldTop(),W,800-fieldTop());ctx.clip();drawDiveMarks();
    for(const s of sticks)if(s.delay<=0){const k=clamp((s.to-s.y)/260,0,1);ellipseDetail(s.x,s.y,1.6+2*k,3+4*k,'#17190f')}
    ctx.restore();return}
  if(paused)return;
  if(onMenu())drawCampaignMenu();
  if(state==='scoreentry'&&flightBossCleared&&stage===STAGE_KRAKOW){
    ctx.fillStyle='#101d18';ctx.fillRect(60,520,480,100);centerText('KAMPANIA 1939',545,13,'#b6c4a6');centerText('KRAKÓW · 1 WRZEŚNIA',577,14,'#e7cc8b');centerText('Pierwszy etap ukończony · ciąg dalszy nastąpi',605,14,'#b6c4a6')}
};
showCampaign();
statusEl.textContent='Kampanie: 1915–1920 (dziewięć etapów) i wrzesień 1939 (Kraków) · wybór na ekranie tytułowym';
