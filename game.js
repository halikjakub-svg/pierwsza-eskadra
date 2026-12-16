'use strict';
const canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d'),statusEl=document.querySelector('#status');
// In flight the field is open down to the screen's edge: no strip covers aircraft coming from below. Only a narrow
// window played with the keyboard keeps the strip of keys, as it has no side panels to show them.
const openField=()=>(typeof touchUsed!=='undefined'&&touchUsed)||(typeof document!=='undefined'&&!!document.body&&!!document.body.classList&&document.body.classList.contains('dfly'));
// On a computer the top bar is clear too: the land and the aircraft coming in show under the numbers (a tall phone
// copies the bar into its own strip, so there it stays solid).
const clearHud=()=>state==='play'&&!paused&&typeof drawHud==='function'&&!(typeof briefing!=='undefined'&&briefing)&&!(typeof VIEW!=='undefined'&&VIEW.on)&&typeof document!=='undefined'&&!!document.body&&!!document.body.classList&&document.body.classList.contains('dfly');
const fieldTop=()=>clearHud()?0:86;
// The whole aircraft stays below the top bar and above the bottom edge; a Halifax needs more room than a Hurricane.
const flyHalf=()=>{const b=typeof baked!=='undefined'&&baked.player;return b&&b.h>0?Math.max(34,Math.min(80,b.h/2)):34},flyTop=()=>86+flyHalf(),flyBottom=()=>openField()?Math.min(760,796-flyHalf()):760-flyHalf();
const W=600,H=800,SS=2,keys={},rand=(a,b)=>a+Math.random()*(b-a),clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
canvas.width=W*SS;canvas.height=H*SS; // supersampled backing store, logical space stays 600x800
let state='title',paused=false,muted=false,audio,t=0,last=0,score=0,hp=5,player,bullets=[],foes=[],shots=[],particles=[],items=[],texts=[],groups={},wave=0,nextWave=1.5,boss=null,bossSpawned=false,fireClock=0,shake=0,pointer=false,rapid=0,shield=0,double=0,invul=0,evade=0;
function sound(freq,dur=.08,type='square',vol=.025){if(muted)return;try{audio??=new(window.AudioContext||window.webkitAudioContext)();if(audio.state==='suspended')audio.resume();const o=audio.createOscillator(),g=audio.createGain();o.type=type;o.frequency.value=freq;g.gain.setValueAtTime(vol,audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+dur);o.connect(g);g.connect(audio.destination);o.start();o.stop(audio.currentTime+dur)}catch{}}
function start(){state='play';paused=false;t=0;score=0;hp=5;player={x:300,y:680};bullets=[];foes=[];shots=[];particles=[];items=[];texts=[];groups={};wave=0;nextWave=1.5;boss=null;bossSpawned=false;rapid=shield=double=invul=fireClock=0;keys[' ']=false;last=performance.now();sound(300,.2);statusEl.textContent='Patrol rozpoczęty';}
document.querySelector('#start').onclick=start;
addEventListener('keydown',e=>{if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(e.key))e.preventDefault();keys[e.key.toLowerCase()]=true;if(e.key==='Enter')arcadeAction();if(e.key.toLowerCase()==='p'&&state==='play')paused=!paused;if(e.key.toLowerCase()==='m')setGameMuted(!muted)});
addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);addEventListener('blur',()=>{Object.keys(keys).forEach(k=>keys[k]=false);if(state==='play')paused=true});
let pointerId=null;function point(e){let r=canvas.getBoundingClientRect();player.x=clamp((e.clientX-r.left)*W/r.width,25,575);player.y=clamp((e.clientY-r.top)*H/r.height-(e.pointerType==='touch'?70:0),flyTop(),flyBottom())}
canvas.onpointerdown=e=>{if(state!=='play'){arcadeAction();return}pointer=true;pointerId=e.pointerId;canvas.setPointerCapture(e.pointerId);point(e)};canvas.onpointermove=e=>{if(pointer&&state==='play'&&e.pointerId===pointerId)point(e)};canvas.onpointerup=canvas.onpointercancel=e=>{if(!e||e.pointerId===pointerId)pointer=false};
function label(x,y,s,color='#f8dc83'){texts.push({x,y,s,color,life:1.7})}
function burst(x,y,n=18){shake=5;sound(65,.18,'sawtooth',.045);for(let i=0;i<n;i++)particles.push({x,y,vx:rand(-100,100),vy:rand(-100,100),life:rand(.3,.9),max:1,r:rand(2,6)})}
function item(x,y,type){items.push({x,y,type:type??['ammo','rapid','double','shield'][Math.floor(rand(0,4))],life:12})}
function spawnWave(){let id=++wave,n=wave%3===0?5:3;groups[id]={remaining:n,missed:false};for(let i=0;i<n;i++)foes.push({x:100+i*400/(n-1),y:-60-i*42,base:100+i*400/(n-1),hp:wave%4===0?3:2,age:0,fire:rand(1.3,3),group:id,speed:70+Math.min(wave*3,40)});nextWave=t+4;}
function hurt(){if(invul>0||shield>0)return;hp--;invul=1.8;burst(player.x,player.y,8);if(hp<=0){state='over';pointer=false;sound(90,.6,'sawtooth');}}
function update(dt){t+=dt;rapid=Math.max(0,rapid-dt);shield=Math.max(0,shield-dt);double=Math.max(0,double-dt);invul=Math.max(0,invul-dt);shake=Math.max(0,shake-dt*20);
let dx=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0),dy=(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0),len=Math.hypot(dx,dy)||1;player.x=clamp(player.x+dx/len*280*dt,25,575);player.y=clamp(player.y+dy/len*280*dt,flyTop(),flyBottom());
fireClock-=dt;if((keys[' ']||pointer)&&fireClock<=0&&evade<=0){bullets.push({x:player.x-5,y:player.y-28},{x:player.x+5,y:player.y-28});fireClock=rapid>0?.09:(currentBattle.player==='balilla'||currentBattle.player==='pzl-p11c'?.125:(typeof weaponPower==='number'?.19-(weaponPower-1)*.025:.19));sound(180+rand(0,70),.035,'triangle',.015)}
if(t>nextWave&&t<39)spawnWave();if(t>3&&t-dt<=3)item(300,360,'rapid');
if(t>currentBattle.bossEntrySeconds&&!bossSpawned){bossSpawned=true;spawnBoss()}
for(const b of bullets)b.y-=560*dt;
for(const e of foes){e.age+=dt;if(e.move)e.move(e,dt);else{e.y+=e.speed*dt;e.x=e.base+Math.sin(e.age*1.6)*35}e.fire-=dt;if(e.fire<0&&e.y>25&&e.y<610){let a=Math.atan2(player.y-e.y,player.x-e.x);shots.push({x:e.x,y:e.y,vx:Math.cos(a)*150,vy:Math.sin(a)*150});e.fire=2.2}}
if(boss){if(typeof tickBoss==='function')tickBoss(boss,dt);else{boss.y=Math.min(155,boss.y+45*dt);boss.fire-=dt;if(boss.fire<0){for(let i=-3;i<=3;i++)shots.push({x:boss.x,y:boss.y+20,vx:i*38,vy:150-Math.abs(i)*10});boss.fire=.95}}}
for(const b of bullets){for(const e of foes){if(e.hp>0&&Math.abs(b.x-e.x)<24&&Math.abs(b.y-e.y)<24){if(typeof hitSpark==='function')hitSpark(b.x,e.y+12);e.flash=.1;b.y=-100;e.hp--;if(e.hp<=0){burst(e.x,e.y);if(typeof downFoe==='function')downFoe(e);score+=100*(double>0?2:1);const g=groups[e.group];g.remaining--;if(g.remaining===0&&!g.missed){score+=1000*(double>0?2:1);label(e.x,e.y,'FORMACJA +1000');item(e.x,e.y)}else if(Math.random()<.13)item(e.x,e.y)}break}}
if(boss&&Math.abs(b.x-boss.x)<(boss.aircraft?26:65)&&Math.abs(b.y-boss.y)<(boss.aircraft?21:48)){if(typeof hitSpark==='function')hitSpark(b.x,boss.y+14);boss.hit=.08;b.y=-100;boss.hp--;if(boss.hp<=0){bossDown();break}}}
for(const e of foes){if(e.hp>0&&evade<=0&&Math.hypot(e.x-player.x,e.y-player.y)<30){hurt();e.hp=0;groups[e.group].missed=true}if(e.y>850&&e.hp>0){groups[e.group].missed=true;e.hp=0}}
for(const s of shots){s.x+=s.vx*dt;s.y+=s.vy*dt;if(evade<=0&&Math.hypot(s.x-player.x,s.y-player.y)<15){s.y=900;hurt()}}
for(const i of items){i.y+=55*dt;i.life-=dt;if(Math.hypot(i.x-player.x,i.y-player.y)<32){i.life=0;sound(800,.16,'sine',.06);if(i.type==='ammo'){if(typeof gainPower==='function')gainPower(i);ammo=Math.min(BOMB_MAX,ammo+3);rapid=Math.max(rapid,7);label(i.x,i.y,'AMUNICJA +3 BOMBY')}if(i.type==='repair'){if(typeof collectRepair==='function')collectRepair(i);else{hp=Math.min(5,hp+1);label(i.x,i.y,'NAPRAWA')}}if(i.type==='rapid'){if(typeof gainPower==='function')gainPower(i);rapid=9;label(i.x,i.y,'SZYBKI OSTRZAŁ')}if(i.type==='double'){double=12;label(i.x,i.y,'PUNKTY ×2')}if(i.type==='shield'){shield=9999;label(i.x,i.y,'AS PRZESTWORZY')}}}
bullets=bullets.filter(b=>b.y>-20);foes=foes.filter(e=>e.hp>0);shots=shots.filter(s=>s.y<850&&s.x>-30&&s.x<630);items=items.filter(i=>i.life>0&&i.y<840);
for(const p of particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt}particles=particles.filter(p=>p.life>0);for(const tx of texts){tx.y-=25*dt;tx.life-=dt}texts=texts.filter(tx=>tx.life>0);
}
function spawnBoss(){boss={x:300,y:-100,hp:currentBattle.balance.bossHealth,max:currentBattle.balance.bossHealth,fire:1,aircraft:true,planeModel:'morane-l',name:'MORANE-SAULNIER L'};label(300,230,'MORANE L · AS NAD WZGÓRZEM 357');sound(120,.6,'sawtooth')}
function bossDown(){burst(boss.x,boss.y,75);score+=5000;boss=null;state='win';sound(660,.5,'triangle')}
function plane(x,y,enemy=false){ctx.save();ctx.translate(x,y);if(enemy)ctx.rotate(Math.PI);ctx.fillStyle='#0004';ctx.fillRect(-28,0,56,9);ctx.strokeStyle='#554b35';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-12,5);ctx.lineTo(-8,30);ctx.lineTo(8,30);ctx.lineTo(12,5);ctx.stroke();ctx.fillStyle=enemy?'#9c9b76':'#dfd0a6';ctx.fillRect(-29,-13,58,9);ctx.fillRect(-26,0,52,7);ctx.fillRect(-12,25,24,5);ctx.fillStyle=enemy?'#757755':'#b49a6c';ctx.fillRect(-5,-21,10,37);ctx.fillStyle='#322e24';ctx.fillRect(-3,-14,6,6);ctx.strokeStyle='#e3d4b0';ctx.beginPath();ctx.moveTo(-13,enemy?-24:16);ctx.lineTo(13,enemy?-24:16);ctx.stroke();for(const xx of [-21,21]){if(enemy){ctx.fillStyle='#252820';ctx.fillRect(xx-4,-11,8,3);ctx.fillRect(xx-1,-14,3,9)}else{for(const [r,c]of [[5,'#334d66'],[3.5,'#eee4c6'],[1.8,'#a45241']]){ctx.fillStyle=c;ctx.beginPath();ctx.arc(xx,-8,r,0,7);ctx.fill()}}}ctx.restore()}
function background(){ctx.fillStyle='#596347';ctx.fillRect(0,0,W,H);const scroll=(t*65)%180;for(let row=-1;row<6;row++){let y=row*180+scroll;for(let col=0;col<5;col++){ctx.fillStyle=['#626c4b','#6d7150','#4f5e43','#747350'][(row+col+20)%4];ctx.fillRect(col*140+Math.sin(row)*40,y,136,176)}ctx.strokeStyle='#83907844';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(600,y+15);ctx.stroke();}
ctx.strokeStyle='#a49c7544';ctx.lineWidth=28;ctx.beginPath();for(let y=-30;y<850;y+=30){let x=445+Math.sin((y-t*65)/230)*50;y===-30?ctx.moveTo(x,y):ctx.lineTo(x,y)}ctx.stroke();
for(let side=0;side<2;side++){ctx.strokeStyle='#383d2b';ctx.lineWidth=12;ctx.beginPath();for(let y=-40;y<850;y+=25){let x=90+side*250+Math.sin((y-t*65)/48)*18;y===-40?ctx.moveTo(x,y):ctx.lineTo(x,y)}ctx.stroke();ctx.strokeStyle='#aa9770';ctx.lineWidth=3;ctx.stroke();}
for(let i=0;i<35;i++){let x=(i*173+31)%600,y=((i*137+t*65)%920)-60;ctx.fillStyle='#383d2c66';ctx.beginPath();ctx.ellipse(x,y,6+i%7,4+i%4,0,0,7);ctx.fill();}ctx.fillStyle='#101d1922';ctx.fillRect(0,0,600,800)}
function draw(){ctx.save();ctx.translate(rand(-shake,shake),rand(-shake,shake));background();
if(boss){if(typeof drawBattery==='function'){drawBattery(boss)}else{ctx.save();ctx.translate(boss.x,boss.y);ctx.fillStyle='#554d36';ctx.fillRect(-62,-22,124,65);ctx.strokeStyle='#c2b58a';ctx.lineWidth=5;ctx.strokeRect(-62,-22,124,65);for(let x of [-43,43]){ctx.fillStyle='#272f27';ctx.beginPath();ctx.arc(x,3,15,0,7);ctx.fill();ctx.fillRect(x-3,3,6,31)}ctx.fillStyle='#ac9c73';ctx.beginPath();ctx.ellipse(0,-34,40,19,0,0,7);ctx.fill();ctx.restore();}ctx.fillStyle='#231f19';ctx.fillRect(125,69,350,7);ctx.fillStyle='#cb9353';ctx.fillRect(125,69,350*boss.hp/boss.max,7)}
foes.forEach(e=>typeof drawFoe==='function'?drawFoe(e):plane(e.x,e.y,true));
if(typeof drawProjectiles==='function')drawProjectiles();else{ctx.shadowBlur=10;ctx.shadowColor='#ffd36d';ctx.fillStyle='#ffe298';for(const b of bullets)ctx.fillRect(b.x-1,b.y,2,15);ctx.shadowColor='#ff6f32';ctx.fillStyle='#ff9f4e';for(const s of shots){ctx.beginPath();ctx.arc(s.x,s.y,4,0,7);ctx.fill()}ctx.shadowBlur=0}
if(typeof drawItem==='function')items.forEach(drawItem);else{const icons={repair:'✚',rapid:'»',double:'×2',shield:'★'};for(const i of items){ctx.fillStyle='#bd9744';ctx.strokeStyle='#ffe3a0';ctx.lineWidth=2;ctx.beginPath();ctx.arc(i.x,i.y,15,0,7);ctx.fill();ctx.stroke();ctx.fillStyle='#232b22';ctx.font='bold 18px Georgia';ctx.textAlign='center';ctx.fillText(icons[i.type],i.x,i.y+6)}}
if(player){if(shield>0){ctx.strokeStyle='#a5e5d3';ctx.lineWidth=2;ctx.beginPath();ctx.arc(player.x,player.y,37,0,7);ctx.stroke()}if(invul<=0||Math.floor(invul*12)%2===0)plane(player.x,player.y)}
for(const p of particles){ctx.globalAlpha=Math.min(1,p.life*2);ctx.fillStyle=p.life>.3?'#ffc66d':'#595447';ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,7);ctx.fill()}ctx.globalAlpha=1;
for(const tx of texts){ctx.globalAlpha=Math.min(1,tx.life);ctx.fillStyle=tx.color;ctx.textAlign='center';ctx.font='bold 16px Georgia';ctx.fillText(tx.s,tx.x,tx.y)}ctx.globalAlpha=1;ctx.restore();
if(clearHud())return;
ctx.fillStyle='#142019ee';ctx.fillRect(0,0,600,57);ctx.fillStyle='#e0c58a';ctx.font='bold 18px Georgia';ctx.textAlign='left';ctx.fillText('PIERWSZA ESKADRA',18,25);ctx.font='13px monospace';ctx.fillText('KAMPANIE LOTNICZE 1915–1945',18,44);ctx.textAlign='right';ctx.fillText(String(score).padStart(7,'0'),582,25);ctx.fillText('✚'.repeat(Math.max(0,hp)),582,45);
if(state==='play'&&!openField()){ctx.fillStyle='#142019cc';ctx.fillRect(0,773,600,27);ctx.textAlign='left';ctx.fillStyle='#e0c58a';ctx.font='12px monospace';ctx.fillText([rapid>0?'OSTRZAŁ '+Math.ceil(rapid)+'s':'',shield>0?'AS '+Math.ceil(shield)+'s':'',double>0?'×2 '+Math.ceil(double)+'s':''].filter(Boolean).join('   ')||'WASD / STRZAŁKI · SPACJA: OGIEŃ · P: PAUZA',15,791);ctx.textAlign='right';ctx.fillText(Math.floor(t)+'s',583,791)}
if(paused&&state==='play'){ctx.fillStyle='#0c1915d9';ctx.fillRect(0,57,W,H-57);ctx.textAlign='center';ctx.fillStyle='#d5b66e';ctx.font='14px Georgia';ctx.fillText(typeof STAGE_INFO!=='undefined'&&STAGE_INFO[stage]?STAGE_INFO[stage].title+' · '+STAGE_INFO[stage].date:'GORLICE · 2 MAJA 1915',300,278);ctx.font='bold 42px Georgia';ctx.fillText(paused?'PAUZA':state==='title'?'ALBATROS B.I':state==='win'?'PATROL UKOŃCZONY':'KONIEC PATROLU',300,335);ctx.font='17px Georgia';ctx.fillStyle='#e1ddc9';ctx.fillText(state==='title'?'Pierwszy lot nad linią frontu.':paused?'Stuknij ekran lub naciśnij P, aby kontynuować.':'Wynik: '+score.toLocaleString('pl-PL'),300,380);if(!paused){ctx.font='15px Georgia';ctx.fillText('ENTER LUB DOTKNIJ EKRANU',300,443);ctx.fillStyle='#a6b39f';ctx.fillText('Ruch: WASD / strzałki · Strzał: spacja',300,485);ctx.fillText('Zniszcz formację, zbierz bonus, przetrwaj.',300,514)}}}
function frame(now){
  const dt=Number.isFinite(now-last)?clamp((now-last)/1000,0,.033):0;last=now;
  try{
    if(typeof arcadeTick==='function')arcadeTick(dt);
    if(state==='play'&&!paused)update(dt);
    ctx.setTransform(SS,0,0,SS,0,0);ctx.imageSmoothingQuality='high';draw();
  }catch(error){
    // Keep input and later frames alive; expose the original exception for diagnosis.
    const message=error?.stack||String(error);
    if(frame.lastError!==message){frame.lastError=message;console.error('[Eskadra: klatka gry]',error)}
  }finally{requestAnimationFrame(frame)}
}requestAnimationFrame(frame);

