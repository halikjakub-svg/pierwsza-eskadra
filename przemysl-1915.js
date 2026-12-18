'use strict';
// Przemyśl, 31 May 1915: the storming of the outer ring, flown between Gorlice and the San.
// The stage is built on the two newest mechanics: ammunition parks to set off in chains on
// the way in, and a fort whose armoured batteries the machine gun cannot hurt. Its guns are
// fed by ammunition trolleys from the magazine: shoot a trolley as it reaches a battery and
// the blast does the work; let it arrive and the battery fires a salvo.
// History and fiction: the fortress, its ring of forts and the storming of Fort XI
// Duńkowiczki on 31 May 1915 are real. The fort's layout here, the trolley railway, the
// air attack and every placement are arcade inventions.
// The stage is numbered 1.5 internally so that every stage-specific rule written for
// stages 2-7 keeps its number; on screen it is stage II and the later ones move up by one.
const STAGE_PRZEMYSL=1.5,PF_X=300,PF_Y=292,PF_SPAN=420;
// Pits, magazine and the trolley rails as painted on the fort sprite (offsets from its centre).
const PF_GUNS=[[-93,37.5],[0,37.5],[93,37.5]],PF_MAG=[0,-33],
  PF_RAILS=[[[0,-20],[0,-8],[-86,-8],[-93,-1],[-93,17]],[[0,-20],[0,17]],[[0,-20],[0,-8],[86,-8],[93,-1],[93,17]]],PF_RAIL_TIME=[2.9,1.9,2.9],PF_GUN_HP=90,PF_MAG_HP=45,CART_HP=3,CART_REACH=78;
battles[STAGE_PRZEMYSL-1]={id:'przemysl-1915',date:'1915-05-31',player:'albatros-bi',boss:'fort-xi',finale:'Fort XI Duńkowiczki',bossEntrySeconds:45,
  balance:{bossHealth:PF_GUN_HP*3+PF_MAG_HP,bombDamage:0,weakpointDamage:0,targetBossSeconds:[30,45]}};
STAGE_INFO[STAGE_PRZEMYSL]={roman:'II',title:'PRZEMYŚL',date:'31 MAJA 1915',sub:'PIERŚCIEŃ FORTÓW · SZTURM NA FORT XI'};
['III','IV','V','VI','VII','VIII'].forEach((roman,i)=>{if(STAGE_INFO[i+2])STAGE_INFO[i+2].roman=roman});
ZONES_1920[STAGE_PRZEMYSL]=[[0,'PRZEDPOLE TWIERDZY','WSIE POD PRZEMYŚLEM'],[16,'PAS ZASIEKÓW','OKOPY · PARKI AMUNICYJNE'],[34,'FORT XI · DUŃKOWICZKI','SCENERIA INSPIROWANA TERENEM']];
scenes1920[STAGE_PRZEMYSL]=paintedScene('assets/przemysl-ring-v1.jpg',-150,null);
const przFortArt=artSprite('assets/przemysl-fort-v1.png');
function przTop(){const s=scenes1920[STAGE_PRZEMYSL];return H-s.height+Math.min(t,45)*s.speed}
function przFortY(){return PF_Y+przTop()}
// The 1915 airframe: the later layers hand every stage above III the Balilla.
const przPlayer=spriteSources.player;
spriteSources.player=()=>{if(stage!==STAGE_PRZEMYSL)return przPlayer();const real=stage;stage=1;try{return przPlayer()}finally{stage=real}};

// ---------- stage order: Gorlice -> Przemyśl -> the San -> 1920
function nextStageId(n){return n===1?STAGE_PRZEMYSL:n===STAGE_PRZEMYSL?2:n+1}
const przAdvance=advanceStage;
advanceStage=function(){
  if(stage!==1&&stage!==STAGE_PRZEMYSL)return przAdvance();
  const next=nextStageId(stage);beginVictoryFlight(()=>{state='play';startStage(next)});return true;
};
let przFort=null;
const przStage=startStage;
startStage=function(n){
  przStage(n);przFort=null;
  if(n===STAGE_PRZEMYSL){dumpClock=3;statusEl.textContent='PRZEMYŚL 1915 · Parki amunicyjne, zasieki, Fort XI'}
};

// ---------- boss: Fort XI
function spawnPrzFort(){
  const total=currentBattle.balance.bossHealth;
  boss={x:-500,y:0,hp:total,max:total,fire:1,aircraft:false,kind:'przfort',name:'FORT XI · DUŃKOWICZKI',reward:7000,age:0,dying:0,pop:0,escortClock:13,sendClock:1.6,turn:0,mgClock:2.4,burst:0,tick:0,open:false,carts:[],
    guns:PF_GUNS.map(([dx,dy])=>({dx,dy,hp:PF_GUN_HP,flash:0,aim:Math.PI/2,salvo:0,salvoTick:0,muzzle:0,ping:0,smoke:0})),
    mag:{dx:PF_MAG[0],dy:PF_MAG[1],hp:PF_MAG_HP,flash:0,ping:0,muzzle:0}};
  przFort=boss;ammo=Math.max(ammo,5);rockets=Math.max(rockets,2);
  label(300,480,'FORT XI · STRZELAJ WÓZKI AMUNICYJNE PRZY DZIAŁACH');sound(120,.6,'sawtooth');
}
function przSync(b){b.hp=Math.ceil(b.guns.reduce((s,g)=>s+g.hp,0)+b.mag.hp)}
function przGunDown(b,g){
  const x=PF_X+g.dx,y=przFortY()+g.dy;groundBlast=true;burst(x,y,45);groundBlast=false;
  score+=1500*(double>0?2:1);label(x,y-26,'BATERIA ZNISZCZONA +1500','#ffba70');item(x,y+28,b.guns.filter(o=>o.hp<=0).length%2?'ammo':'repair');
  if(typeof streakKill==='function')streakKill();
  if(!b.open&&b.guns.every(o=>o.hp<=0)){b.open=true;b.carts=[];label(300,przFortY()-78,'MAGAZYN ODSŁONIĘTY','#ffe9a8');sound(240,.4,'triangle')}
}
function przHurtGun(b,g,amount){if(g.hp<=0||b.dying)return;g.hp=Math.max(0,g.hp-amount);g.flash=.1;if(g.hp<=0)przGunDown(b,g);przSync(b)}
function przHurtMag(b,amount){
  const m=b.mag;if(m.hp<=0||b.dying)return;
  if(!b.open){if(m.ping<=0){m.ping=.6;label(PF_X+m.dx,przFortY()+m.dy-24,'NAJPIERW BATERIE','#c9d2c0')}return}
  m.hp=Math.max(0,m.hp-amount);m.flash=.08;przSync(b);
  if(m.hp<=0){b.hp=0;b.dying=3;b.pop=0;b.carts=[];shots=[];score+=3000*(double>0?2:1);label(PF_X,przFortY()+m.dy-24,'MAGAZYN +3000','#ffba70');chainBoom(PF_X,4)}
}
const PF_RAIL_LEN=PF_RAILS.map(p=>p.slice(1).reduce((sum,q,i)=>sum+Math.hypot(q[0]-p[i][0],q[1]-p[i][1]),0));
function cartPos(b,c){
  const p=PF_RAILS[c.gun],fy=przFortY();let d=clamp(c.k,0,1)*PF_RAIL_LEN[c.gun];
  for(let i=1;i<p.length;i++){const seg=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);if(d<=seg||i===p.length-1){const k=Math.min(1,d/seg);c.ang=Math.atan2(p[i][1]-p[i-1][1],p[i][0]-p[i-1][0]);return [PF_X+p[i-1][0]+(p[i][0]-p[i-1][0])*k,fy+p[i-1][1]+(p[i][1]-p[i-1][1])*k]}d-=seg}
}
// A trolley full of shells: the blast is what hurts the armoured batteries, and it falls off quickly with distance.
function cartBlast(b,c){
  const [x,y]=cartPos(b,c);c.gone=true;
  explode(x,y,46,'ground');fx.push({type:'flash',x,y,r:30,gr:70,age:0,life:.1,a:.9});shake=Math.max(shake,8);blastRings.push({x,y,r:6,life:.5});chainBoom(x,2);
  shots=shots.filter(s=>Math.hypot(s.x-x,s.y-y)>CART_REACH);
  let best=0;for(const g of b.guns){const d=Math.hypot(PF_X+g.dx-x,przFortY()+g.dy-y);if(g.hp>0&&d<CART_REACH){const dmg=Math.round(64*(1-d/CART_REACH));best=Math.max(best,dmg);przHurtGun(b,g,dmg)}}
  score+=300*(double>0?2:1);label(x,y-18,best>=30?'WÓZEK PRZY DZIALE! +300':best>0?'WÓZEK +300':'WÓZEK +300 · ZA DALEKO OD DZIAŁA',best>=30?'#ffe9a8':'#f2ca78');
  for(const o of b.carts)if(!o.gone&&o!==c){const [ox,oy]=cartPos(b,o);if(Math.hypot(ox-x,oy-y)<60)o.fuse=.18}
}
function przHits(b){
  const fy=przFortY();
  for(const s of bullets){if(s.y<-20)continue;
    const cart=b.carts.find(c=>{if(c.gone)return false;const [cx,cy]=cartPos(b,c);return Math.abs(s.x-cx)<13&&Math.abs(s.y-cy)<13});
    if(cart){hitSpark(s.x,s.y);s.y=-100;cart.hp--;cart.flash=.08;if(cart.hp<=0)cartBlast(b,cart);continue}
    const g=b.guns.find(o=>o.hp>0&&Math.abs(s.x-(PF_X+o.dx))<18&&Math.abs(s.y-(fy+o.dy))<18);
    if(g){hitSpark(s.x,s.y);s.y=-100;
      // Armour plate: rifle-calibre rounds all but ring off it (a quarter of their effect), blast fragments do not.
      if(s.frag)przHurtGun(b,g,1);else{przHurtGun(b,g,.25);if(g.hp>0&&g.ping<=0){g.ping=.7;label(PF_X+g.dx,fy+g.dy-22,'PANCERZ','#c9d2c0')}}
      continue}
    const m=b.mag;if(m.hp>0&&Math.abs(s.x-(PF_X+m.dx))<25&&Math.abs(s.y-(fy+m.dy))<18){hitSpark(s.x,s.y);s.y=-100;przHurtMag(b,1)}
  }
  b.carts=b.carts.filter(c=>!c.gone);
}
function tickPrzFort(b,dt){
  b.age+=dt;const fy=przFortY(),m=b.mag;
  m.flash=Math.max(0,m.flash-dt);m.ping=Math.max(0,m.ping-dt);m.muzzle=Math.max(0,m.muzzle-dt);
  for(const g of b.guns){g.flash=Math.max(0,g.flash-dt);g.ping=Math.max(0,g.ping-dt);g.muzzle=Math.max(0,g.muzzle-dt);
    if(g.hp<=0){g.smoke-=dt;if(g.smoke<=0){g.smoke=.14;smokePuff(PF_X+g.dx+rand(-5,5),fy+g.dy,8,2,.45)}}}
  if(b.dying){b.dying-=dt;b.pop-=dt;shots=[];
    if(b.pop<=0){b.pop=.2;const big=b.dying<.6;groundBlast=true;burst(PF_X+rand(-140,140),fy+rand(-70,60),big?45:20);groundBlast=false;if(!big)cookCrackle(PF_X)}
    if(b.dying<=0){score+=b.reward;boss=null;hazards=[];finale={phase:'tally',age:0,rows:tallyRows()};label(300,200,'FORT XI ZDOBYTY · PIERŚCIEŃ PRZERWANY +'+b.reward)}
    return}
  for(const g of ground)if(!g.dead&&typeof g.fire==='number')g.fire+=dt*.5;
  const live=b.guns.filter(g=>g.hp>0),rate=1+(3-live.length)*.18;
  // Trolleys leave the magazine for each standing battery in turn.
  b.sendClock-=dt*rate;
  if(b.sendClock<=0&&live.length&&b.carts.length<2){b.sendClock=3.8;let i=b.turn;do{i=(i+1)%3}while(b.guns[i].hp<=0);b.turn=i;b.carts.push({gun:i,k:0,hp:CART_HP,flash:0,fuse:0})}
  for(const c of b.carts){c.flash=Math.max(0,c.flash-dt);
    if(c.fuse>0){c.fuse-=dt;if(c.fuse<=0){cartBlast(b,c);continue}}
    const g=b.guns[c.gun];if(g.hp<=0){c.gone=true;continue}
    c.k+=dt/PF_RAIL_TIME[c.gun];
    if(c.k>=1){c.gone=true;g.salvo=2;g.salvoTick=.35;g.muzzle=.2;label(PF_X+g.dx,fy+g.dy-22,'SALWA!','#ff9a7a')}}
  b.carts=b.carts.filter(c=>!c.gone);
  // A fed battery answers with two shrapnel bursts walked onto the aircraft; the red ring is the warning.
  for(const g of live){g.aim=Math.atan2(player.y-(fy+g.dy),player.x-(PF_X+g.dx));
    if(g.salvo>0){g.salvoTick-=dt;if(g.salvoTick<=0){g.salvoTick=.3;g.salvo--;g.muzzle=.14;
      if(flak.length<5)flak.push({x:clamp(player.x+(typeof bank==='number'?bank*40:0)+rand(-34,34),30,570),y:clamp(player.y+rand(-34,26),110,740),age:0});
      noiseVoice({duration:.22,volume:.12,frequency:420,pan:clamp(g.dx/150,-1,1),rate:.6})}}}
  // Riflemen and a machine gun on the barracks roof keep up a thin aimed fire throughout.
  b.mgClock-=dt*(b.open?1.5:1);if(b.mgClock<=0){b.mgClock=4.6;b.burst=b.open?3:2;b.tick=0}
  if(b.burst>0){b.tick-=dt;if(b.tick<=0){b.tick=.12;b.burst--;const mx=PF_X+m.dx,my=fy+m.dy;
    if(shots.filter(s=>s.battery).length<12){const a=Math.atan2(player.y-my,player.x-mx)+rand(-.07,.07);shots.push({x:mx,y:my,vx:Math.cos(a)*162,vy:Math.sin(a)*162,battery:true});m.muzzle=.07}}}
  b.escortClock-=dt;if(b.escortClock<=0&&foes.length<3&&typeof spawnEscorts==='function'){b.escortClock=20;spawnEscorts()}
}
function drawCart(x,y,ang,c){
  ctx.save();ctx.translate(x,y);ctx.rotate(ang);
  ellipseDetail(2,3,11,7,'#10150f55');ctx.fillStyle=c.flash>0?'#f1e6c4':'#3b3528';ctx.fillRect(-9,-5.5,18,11);ctx.fillStyle='#6d5a3a';ctx.fillRect(-7.5,-4,15,8);
  for(let i=0;i<4;i++)ellipseDetail(-5.2+i*3.5,0,1.3,3.2,'#c9a85a');
  ctx.fillStyle='#1b1a15';for(const sx of [-6,6])for(const sy of [-6.5,6.5])ctx.fillRect(sx-2,sy-1,4,2);
  ctx.restore();
  // Bright ring: it tightens and turns white-hot as the trolley nears its battery — the moment to fire.
  const hot=c.k>.72;ctx.strokeStyle=hot?'#fff0b8':'#ff8a4a';ctx.globalAlpha=hot?.6+.4*Math.sin(t*22):.55;ctx.lineWidth=hot?2.2:1.4;ctx.beginPath();ctx.arc(x,y,hot?13:17-c.k*5,0,7);ctx.stroke();ctx.globalAlpha=1;
}
// The fort's shadow, blurred once and kept.
let przShadeCanvas=null;
function przShade(sprite,w,h){
  if(przShadeCanvas&&przShadeCanvas.src===sprite)return przShadeCanvas.c;
  if(typeof document==='undefined'||!document.createElement)return null;
  const c=document.createElement('canvas');c.width=Math.ceil(w+20);c.height=Math.ceil(h+20);const g=c.getContext&&c.getContext('2d');if(!g||!g.drawImage)return null;
  g.filter='blur(6px)';g.drawImage(sprite.image,10,10,w,h);g.filter='none';g.globalCompositeOperation='source-in';g.fillStyle='#0c100b';g.fillRect(0,0,c.width,c.height);
  przShadeCanvas={src:sprite,c};return c;
}
// Wire entanglement: crossed stakes with the wire strung between them, two rows staggered.
function przWire(y){
  for(const row of [0,1]){const yy=y+row*9,off=row*9;ctx.strokeStyle='#2a2620dd';ctx.lineWidth=1.1;ctx.beginPath();
    for(let x=PF_X-200+off;x<=PF_X+200;x+=18){const w=Math.sin(x*.7)*2;ctx.moveTo(x-3,yy-3+w);ctx.lineTo(x+3,yy+3+w);ctx.moveTo(x+3,yy-3+w);ctx.lineTo(x-3,yy+3+w)}ctx.stroke();
    ctx.strokeStyle='#3a362eaa';ctx.beginPath();for(let x=PF_X-200+off;x<=PF_X+200;x+=6)ctx.lineTo(x,yy+Math.sin(x*.9+row)*2.2);ctx.stroke()}
}
// The barrack chimneys still smoke — the garrison is at home.
function przSmoke(fy){for(const [i,dx] of [-73,-31,31,73].entries()){const x=PF_X+dx,y=fy-100;
  for(let k=0;k<6;k++){const f=(t*.3+k/6+i*.29)%1;ctx.fillStyle=`rgba(170,168,166,${.5*(1-f)*Math.min(1,f*5)})`;ctx.beginPath();ctx.arc(x+f*26+Math.sin(t+k)*2*f,y-f*22,2.4+f*8,0,7);ctx.fill()}}}
// Russian colours over the barracks: the fortress has been in Russian hands since March.
function przFlag(fy){const x=PF_X,y=fy-112;ctx.fillStyle='#3a2f22';ctx.fillRect(x-1,y-2,2,14);
  for(const [j,c] of ['#f2efe6','#2b4f9e','#c4362f'].entries()){ctx.fillStyle=c;ctx.beginPath();for(let k=0;k<=8;k++){const fx=x+1+k*2.2,wave=Math.sin(t*7-k*.8)*1.4*k/8;ctx.lineTo(fx,y+j*2.6+wave)}for(let k=8;k>=0;k--){const fx=x+1+k*2.2,wave=Math.sin(t*7-k*.8)*1.4*k/8;ctx.lineTo(fx,y+(j+1)*2.6+wave)}ctx.fill()}}
// An armoured gun cupola: a riveted steel dome in a concrete ring, lit from the top left.
function przCupola(x,y,g){
  ellipseDetail(x+4,y+5,20,18,'#10150f70');
  ctx.fillStyle='#8d8a7e';ctx.beginPath();ctx.arc(x,y,19,0,7);ctx.fill();ctx.strokeStyle='#5f5c52';ctx.lineWidth=1.5;ctx.stroke();
  ctx.save();ctx.translate(x,y);ctx.rotate(g.aim);const recoil=g.muzzle>0?-4:0;
  ctx.fillStyle='#24271f';ctx.fillRect(8+recoil,-3.2,26,6.4);ctx.fillStyle='#3b3f33';ctx.fillRect(30+recoil,-4.2,6,8.4);ctx.fillStyle='#4a4f42';ctx.fillRect(8+recoil,-3.2,26,1.6);ctx.restore();
  const gr=ctx.createRadialGradient?ctx.createRadialGradient(x-5,y-6,2,x,y,15):null;
  if(gr){gr.addColorStop(0,g.flash>0?'#fff4d6':'#a9b0a0');gr.addColorStop(.55,g.flash>0?'#e9dcb8':'#5b6253');gr.addColorStop(1,'#2a2e25');ctx.fillStyle=gr}else ctx.fillStyle='#50564a';
  ctx.beginPath();ctx.arc(x,y,15,0,7);ctx.fill();ctx.strokeStyle='#1f221b';ctx.lineWidth=1.2;ctx.stroke();
  for(let k=0;k<12;k++){const a=k/12*Math.PI*2;ellipseDetail(x+Math.cos(a)*12.5,y+Math.sin(a)*12.5,.9,.9,'#23261f')}
  ctx.fillStyle='#2b2f25';ctx.beginPath();ctx.arc(x+Math.cos(g.aim)*6,y+Math.sin(g.aim)*6,3,0,7);ctx.fill();
}
function drawPrzFort(){
  const fy=przFortY();if(fy<-150||stage!==STAGE_PRZEMYSL)return;
  const sprite=przFortArt.sprite,b=przFort&&(boss===przFort||przFort.dying<=0)?przFort:null,mx=PF_X+PF_MAG[0],my=fy+PF_MAG[1];
  // the earthworks stand above the plain: a broad shadow first, then a belt of wire on the approach
  if(sprite){const w=PF_SPAN,h=w*sprite.h/sprite.w;
    const shade=przShade(sprite,w,h);if(shade){ctx.save();ctx.globalAlpha=.34;ctx.drawImage(shade,PF_X-w/2+12-10,fy-h/2+16-10,w+20,h+20);ctx.restore()}
    ctx.drawImage(sprite.image,PF_X-w/2,fy-h/2,w,h);
    przWire(fy+h/2+18);przSmoke(fy);przFlag(fy)}
  else{ctx.fillStyle='#5f6a45';ctx.beginPath();ctx.moveTo(PF_X-180,fy-80);ctx.lineTo(PF_X+180,fy-80);ctx.lineTo(PF_X+160,fy+70);ctx.lineTo(PF_X,fy+100);ctx.lineTo(PF_X-160,fy+70);ctx.closePath();ctx.fill();ctx.fillStyle='#8f8a78';ctx.fillRect(PF_X-140,fy-60,280,130)}
  // Magazine: brick block, sealed until the batteries are out.
  const mag=b?b.mag:{hp:1,flash:0,muzzle:0},open=b&&b.open;
  if(mag.hp<=0){ellipseDetail(mx,my,26,17,'#14110cdd');drawBlob(BLOB.smoke,mx,my-6,22,.85);drawBlob(BLOB.fire,mx,my,12+Math.sin(t*33)*3,.95,true)}
  else{if(mag.flash>0){ctx.fillStyle='#f1e6c488';ctx.fillRect(mx-25,my-17,50,34)}
    if(open){ctx.strokeStyle='#ffd98a';ctx.lineWidth=1.8;ctx.globalAlpha=.55+.35*Math.sin(t*6);ctx.strokeRect(mx-28,my-20,56,40);ctx.globalAlpha=1}
    if(mag.muzzle>0)drawBlob(BLOB.flash,mx,my+16,7,.9,true)}
  if(b)for(const c of b.carts){const [x,y]=cartPos(b,c);drawCart(x,y,c.ang||0,c)}
  // Batteries: a gun under an armoured hood in each pit.
  PF_GUNS.forEach(([dx,dy],i)=>{const g=b?b.guns[i]:{hp:1,flash:0,aim:Math.PI/2,muzzle:0,salvo:0},x=PF_X+dx,y=fy+dy;
    if(g.hp<=0){ellipseDetail(x,y,19,16,'#14110ccc');drawBlob(BLOB.smoke,x,y,14,.8);if(boss)drawBlob(BLOB.fire,x,y+2,6+Math.sin(t*36+dx)*1.5,.9,true);return}
    przCupola(x,y,g);
    if(g.muzzle>0)drawBlob(BLOB.flash,x+Math.cos(g.aim)*31,y+Math.sin(g.aim)*31,13,.95,true)});
}
const przBoss=spawnBoss,przTick=tickBoss,przBattery=drawBattery,przDetonate=detonate;
spawnBoss=function(){if(stage===STAGE_PRZEMYSL)spawnPrzFort();else przBoss()};
tickBoss=function(b,dt){if(b.kind==='przfort')tickPrzFort(b,dt);else przTick(b,dt)};
drawBattery=function(b){if(b.kind!=='przfort')przBattery(b)}; // drawn with the ground
detonate=function(x,y,radius,damageBoss=false,source='bomb'){
  przDetonate(x,y,radius,damageBoss,source);
  const b=boss;if(source!=='bomb'||!b||b.kind!=='przfort'||b.dying)return;
  const fy=przFortY(),reach=radius*.9+12;
  for(const g of b.guns){const d=Math.hypot(PF_X+g.dx-x,fy+g.dy-y);if(g.hp>0&&d<reach)przHurtGun(b,g,Math.max(8,Math.round(40*(1-d/reach))))}
  for(const c of b.carts){if(c.gone)continue;const [cx,cy]=cartPos(b,c);if(Math.hypot(cx-x,cy-y)<reach)cartBlast(b,c)}
  b.carts=b.carts.filter(c=>!c.gone);
  if(Math.hypot(PF_X+b.mag.dx-x,fy+b.mag.dy-y)<reach)przHurtMag(b,20);
};
const przUpdate=update;
update=function(dt){
  if(stage===STAGE_PRZEMYSL&&state==='play'&&boss&&boss.kind==='przfort'&&!boss.dying)przHits(boss);
  przUpdate(dt);
  if(stage!==STAGE_PRZEMYSL||state!=='play'||!player)return;
  // The ring is stacked with ammunition: parks arrive more often here than anywhere else.
  if(dumpClock>5)dumpClock=rand(3.5,5);
  // Nothing is dug in on the fort itself.
  const fy=przFortY();
  for(const g of ground){if(g.placedP)continue;g.placedP=true;if(Math.abs(g.x-PF_X)<PF_SPAN/2+12&&Math.abs(g.y-fy)<135)g.y=fy+160+rand(0,30)}
};
const przBackground=background;
background=function(){przBackground();if(state!=='play'||stage!==STAGE_PRZEMYSL)return;
  ctx.save();ctx.beginPath();ctx.rect(0,fieldTop(),W,800-fieldTop());ctx.clip();drawPrzFort();ctx.restore()};
statusEl.textContent='Kampanie: 1915 Gorlice · Przemyśl · San — 1920 Brody · Lwów · Wkra · Komarów · Niemen';
