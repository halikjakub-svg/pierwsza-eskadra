'use strict';
// Feel and variety layer, loaded last.
// Tracer fire, layered explosions, falling wrecks, evasive loop, extra flight
// patterns, observation balloons and an end-of-patrol tally.
// Everything here is arcade abstraction; none of it documents a real sortie.

const BAKE=3,LOOP_TIME=1.1,baked={};
let bank=0,lastPX=300,loops=3,fx=[],sparks=[],wrecks=[],craters=[],finale=null,kills=0,planesSent=0,balloonsSent=0,
  hitFlash=0,trailClock=0,touchUsed=false,groundBlast=false;
const balloonTimes=[8,23];

// ---------- pre-scaled sprites (sharper and far cheaper than filtering the source art every frame)
function sheet(w,h){const c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));return c}
const spriteSources={player:()=>[aircraftSprite,66],foe:()=>[moraneSprite,aircraftPixelSpan('morane-l')]};
function bakedFor(key){
  const [s,w]=spriteSources[key]();if(!s)return null;
  let b=baked[key];if(b&&b.src===s)return b;
  const h=w*s.h/s.w,c=sheet(w*BAKE,h*BAKE),cg=c.getContext('2d');
  cg.imageSmoothingEnabled=true;cg.imageSmoothingQuality='high';cg.drawImage(s.image,s.x,s.y,s.w,s.h,0,0,c.width,c.height);
  const silhouette=color=>{const m=sheet(c.width,c.height),g=m.getContext('2d');g.drawImage(c,0,0);g.globalCompositeOperation='source-in';g.fillStyle=color;g.fillRect(0,0,m.width,m.height);return m};
  const bk=silhouette('#000'),wh=silhouette('#fff6dc'),pad=8*BAKE,sh=sheet(c.width+pad*2,c.height+pad*2),sg=sh.getContext('2d');
  sg.filter='blur('+2.5*BAKE+'px)';sg.drawImage(bk,pad,pad);
  return baked[key]={src:s,c,bk,wh,sh,w,h,pad:pad/BAKE};
}
function drawBaked(b,x,y,rot=0,o={}){
  const sc=o.scale??1,sx=o.squash??1,sy=o.sy??1,w=b.w*sc,h=b.h*sc,alpha=o.alpha??1;
  if(o.shadow!==false){const so=o.shadow||[12,17],sw=(b.w+b.pad*2)*sc,shh=(b.h+b.pad*2)*sc;ctx.save();ctx.translate(x+so[0],y+so[1]);ctx.rotate(rot);ctx.scale(sx,sy);ctx.globalAlpha=.24*alpha;ctx.drawImage(b.sh,-sw/2,-shh/2,sw,shh);ctx.restore()}
  ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.scale(sx,sy);ctx.globalAlpha=alpha;ctx.drawImage(b.c,-w/2,-h/2,w,h);
  if(o.dark){ctx.globalAlpha=alpha*o.dark;ctx.drawImage(b.bk,-w/2,-h/2,w,h)}
  if(o.flash){ctx.globalAlpha=alpha*o.flash;ctx.drawImage(b.wh,-w/2,-h/2,w,h)}
  if(o.prop){const nose=-h/2+1.5;ctx.globalAlpha=alpha;ctx.fillStyle='#e7d2a22e';ctx.beginPath();ctx.ellipse(0,nose,o.prop,1.9,0,0,7);ctx.fill();ctx.strokeStyle='#e9cf9688';ctx.lineWidth=1;const spin=Math.sin(t*95)*o.prop;ctx.beginPath();ctx.moveTo(-spin,nose);ctx.lineTo(spin,nose);ctx.stroke()}
  ctx.restore();
}

// ---------- soft particles
function blob(stops){const c=sheet(64,64),g=c.getContext('2d'),gr=g.createRadialGradient?.(32,32,0,32,32,32);if(gr){for(const [at,color]of stops)gr.addColorStop(at,color);g.fillStyle=gr;g.fillRect(0,0,64,64)}return c}
const BLOB={
  flash:blob([[0,'#ffffff'],[.35,'#fff3c4cc'],[1,'#ffe9a800']]),
  fire:blob([[0,'#fff3bd'],[.28,'#ffb54a'],[.62,'#d9501c88'],[1,'#7a1e0a00']]),
  smoke:blob([[0,'#23231fd0'],[.55,'#33332d80'],[1,'#3a3a3400']]),
  dust:blob([[0,'#8d7a58c8'],[.6,'#7a694c70'],[1,'#6b5c4300']])
};
function drawBlob(c,x,y,r,alpha,add=false){if(alpha<=0||r<=0)return;ctx.globalAlpha=Math.min(1,alpha);if(add)ctx.globalCompositeOperation='lighter';ctx.drawImage(c,x-r,y-r,r*2,r*2);if(add)ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1}
function smokePuff(x,y,r=6,life=1.4,alpha=.42){fx.push({type:'smoke',x:x+rand(-2,2),y:y+rand(-2,2),vx:rand(4,16),vy:rand(-16,-5),r,gr:r*1.6,age:0,life,a:alpha})}
// A blast is a brief flash, a short-lived fireball, slower dark smoke and thrown fragments.
function explode(x,y,s,kind='air'){
  const soil=kind==='ground'?.72:1;fx.push({type:'flash',x,y,r:s*.9,gr:s*1.4,age:0,life:.08,a:1});
  const n=Math.round(4+s/6);
  for(let i=0;i<n;i++){const a=rand(0,6.283),d=rand(0,s*.4),v=rand(8,s*1.3);fx.push({type:'fire',x:x+Math.cos(a)*d,y:y+Math.sin(a)*d,vx:Math.cos(a)*v,vy:Math.sin(a)*v-s*.25,r:rand(.3,.55)*s*soil,gr:s*rand(.7,1.2)*soil,age:-rand(0,.06),life:rand(.26,.48)*soil,a:1})}
  for(let i=0;i<n;i++){const a=rand(0,6.283),d=rand(0,s*.5);fx.push({type:'smoke',x:x+Math.cos(a)*d,y:y+Math.sin(a)*d,vx:rand(-6,20),vy:rand(-24,-6),r:rand(.35,.6)*s,gr:s*rand(.5,.9),age:-rand(.06,.22),life:rand(1.3,2.4)*(kind==='hit'?.5:1),a:.5})}
  if(kind==='ground')for(let i=0;i<n+2;i++){const a=rand(0,6.283),v=rand(20,s*1.6);fx.push({type:'dust',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v*.7-14,r:rand(.3,.5)*s,gr:s*rand(.7,1.2),age:-rand(0,.05),life:rand(.9,1.7),a:.7})}
  const bits=Math.round(s/3.5);
  for(let i=0;i<bits;i++){const a=rand(0,6.283),v=rand(60,70+s*5);fx.push({type:i%3?'debris':'ember',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,rot:rand(0,6),spin:rand(-14,14),len:rand(1.5,4.5),age:0,life:rand(.35,.85),light:kind==='air'&&i%2===0})}
  if(fx.length>420)fx.splice(0,fx.length-420);
}
function hitSpark(x,y){for(let i=0;i<3;i++){const a=rand(-2.6,-.55);sparks.push({x,y,vx:Math.cos(a)*rand(90,230),vy:Math.sin(a)*rand(90,230)+60,life:rand(.07,.16)})}fx.push({type:'flash',x,y,r:5,gr:6,age:0,life:.06,a:.8})}
function tickFx(dt){
  for(const p of fx){p.age+=dt;if(p.age<0)continue;p.x+=p.vx*dt;p.y+=p.vy*dt;const drag=p.type==='debris'||p.type==='ember'?2.4:p.type==='smoke'?.6:3.2;p.vx*=1-Math.min(1,drag*dt);p.vy*=1-Math.min(1,drag*dt);if(p.type==='debris'||p.type==='ember'){p.vy+=70*dt;p.rot+=p.spin*dt}}
  fx=fx.filter(p=>p.age<p.life);
  for(const s of sparks){s.x+=s.vx*dt;s.y+=s.vy*dt;s.life-=dt}sparks=sparks.filter(s=>s.life>0);
}
function drawFx(){
  for(const type of ['dust','smoke','fire','flash','debris','ember'])for(const p of fx){
    if(p.type!==type||p.age<0)continue;const k=p.age/p.life,grow=1-(1-k)*(1-k);
    if(type==='flash')drawBlob(BLOB.flash,p.x,p.y,p.r+p.gr*k,p.a*(1-k),true);
    else if(type==='fire')drawBlob(BLOB.fire,p.x,p.y,p.r+p.gr*grow,Math.pow(1-k,1.3),true);
    else if(type==='smoke'||type==='dust')drawBlob(BLOB[type],p.x,p.y,p.r+p.gr*grow,p.a*(k<.15?k/.15:1-(k-.15)/.85));
    else{ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.rot);ctx.globalAlpha=Math.min(1,(1-k)*1.6);ctx.fillStyle=type==='ember'?'#ffcf7a':p.light?'#cdbf9a':'#2b2a24';ctx.fillRect(-p.len,-.8,p.len*2,type==='ember'?1.4:1.8);ctx.restore()}
  }
  ctx.lineCap='round';ctx.strokeStyle='#fff1c4';ctx.lineWidth=1.2;
  for(const s of sparks){ctx.globalAlpha=Math.min(1,s.life*9);ctx.beginPath();ctx.moveTo(s.x,s.y);ctx.lineTo(s.x-s.vx*.025,s.y-s.vy*.025);ctx.stroke()}
  ctx.globalAlpha=1;
}

// The old burst() drew flat discs; keep its sound and shake, replace the picture.
const polishBurst=burst;
burst=function(x,y,n=18){
  const before=particles.length;polishBurst(x,y,n);particles.length=before;
  shake=n>=40?7:n<=8?2:3.5;
  if(n<=8)explode(x,y,10,'hit');else if(n<=20)explode(x,y,groundBlast?24:17,groundBlast?'ground':'air');else if(n<=45)explode(x,y,36,groundBlast?'ground':'air');else explode(x,y,52,'air');
};
const polishDetonate=detonate;
detonate=function(x,y,radius,damageBoss=false,source='bomb'){
  groundBlast=source==='bomb';
  try{polishDetonate(x,y,radius,damageBoss,source)}finally{groundBlast=false}
  if(source==='bomb'){craters.push({x,y,r:rand(15,20)});if(craters.length>24)craters.shift()}
};

// ---------- projectiles: tracer streaks instead of glowing bars and balls
const tracerArt={};
function drawTracer(x,y,angle,enemy=false){
  const key=enemy?'enemy':'player';
  if(!tracerArt[key]){
    const c=sheet(32,76),g=c.getContext('2d');g.scale(2,2);
    const warm=enemy?'255,83,48':'255,197,72';
    const halo=g.createRadialGradient(8,9,0,8,9,8);
    halo.addColorStop(0,`rgba(${warm},.65)`);halo.addColorStop(.4,`rgba(${warm},.22)`);halo.addColorStop(1,`rgba(${warm},0)`);
    g.fillStyle=halo;g.fillRect(0,1,16,16);
    const tail=g.createLinearGradient(0,5,0,35);
    tail.addColorStop(0,enemy?'#ff9b70':'#ffe6a0');tail.addColorStop(.35,`rgba(${warm},.7)`);tail.addColorStop(1,`rgba(${warm},0)`);
    g.fillStyle=tail;g.beginPath();g.moveTo(6.6,7);g.quadraticCurveTo(6.7,20,8,35);g.quadraticCurveTo(9.3,20,9.4,7);g.closePath();g.fill();
    g.strokeStyle=enemy?'#fff0d9':'#fffde9';g.lineCap='round';g.lineWidth=1.6;g.beginPath();g.moveTo(8,5);g.lineTo(8,12);g.stroke();
    tracerArt[key]=c;
  }
  ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.drawImage(tracerArt[key],-8,-5,16,38);ctx.restore();
}
function drawProjectiles(){
  ctx.save();ctx.lineCap='round';
  for(const b of bullets)drawTracer(b.x,b.y,Math.atan2(b.vx||0,560));
  for(const s of shots){const speed=Math.hypot(s.vx,s.vy)||1,ux=s.vx/speed,uy=s.vy/speed;
    if(s.shell){ctx.strokeStyle='#d9d2bd33';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(s.x-ux*20,s.y-uy*20);ctx.lineTo(s.x-ux*4,s.y-uy*4);ctx.stroke();
      ctx.strokeStyle='#211f1a';ctx.lineWidth=4.5;ctx.beginPath();ctx.moveTo(s.x-ux*4,s.y-uy*4);ctx.lineTo(s.x+ux*3,s.y+uy*3);ctx.stroke();
      ctx.strokeStyle='#c9a45c';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(s.x-ux*4,s.y-uy*4);ctx.lineTo(s.x-ux*2,s.y-uy*2);ctx.stroke();continue}
    drawTracer(s.x,s.y,Math.atan2(ux,-uy),true)}
  ctx.restore();
}

// ---------- aircraft
const rasterPlane=plane;
// Cockpit and wing positions measured from the top of each source image.
const scoutProfiles={
  albatros:{seat:.49,wing:.233,radius:9,hub:1.2,cut:1.9,pilot:1},
  lvg:{seat:.28,wing:.175,radius:10.4,hub:1.1,cut:2,pilot:1.16},
  balilla:{seat:.335,wing:.185,radius:10.2,hub:1.45,cut:2.35,pilot:1.38}
};
function scoutProfile(src){
  if(!src)return null;
  if(src===aircraftSprite)return scoutProfiles.albatros;
  if(typeof lvgArt!=='undefined'&&src===lvgArt.sprite)return scoutProfiles.lvg;
  if(typeof balillaArt!=='undefined'&&src===balillaArt)return scoutProfiles.balilla;
  return null;
}
// Leave the original cached canvas untouched for wingmen and other campaigns.
let scoutModel;
function scoutAircraft(base,profile){
  if(scoutModel?.base===base)return scoutModel;
  const c=sheet(base.c.width,base.c.height),g=c.getContext('2d');
  g.filter='contrast(115%) saturate(108%)';
  g.drawImage(base.c,0,0);g.filter='none';
  g.scale(c.width/base.w,c.height/base.h);g.translate(base.w/2,0);
  // Remove the static blade on either side of the hub.
  for(const x of [-11,1])g.clearRect(x,0,10,profile.cut);
  const oval=(x,y,w,h,color)=>{
    g.fillStyle=color;g.beginPath();g.ellipse(x,y,w,h,0,0,Math.PI*2);g.fill();
  };
  g.translate(0,base.h*profile.seat);g.scale(profile.pilot,profile.pilot);
  const seat=0;
  oval(0,seat+.55,1.65,1.1,'#362317');
  oval(0,seat,1.13,1.21,'#191414');
  oval(-.18,seat-.18,.83,.88,'#975634');
  oval(-.42,seat-.55,.42,.27,'#f9d898');
  scoutModel={...base,base,c,profile,w:base.w*1.1,h:base.h*1.1,pad:base.pad*1.1};
  return scoutModel;
}
function scoutDetails(b,x,y,angle,width,sy,scale){
  ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(width*scale,sy*scale);
  const {hub,radius,wing}=b.profile,nose=hub-b.h/2;
  ctx.fillStyle='#ffedbf38';ctx.beginPath();ctx.ellipse(0,nose,radius,1.35,0,0,Math.PI*2);ctx.fill();
  const blade=(radius-.1)*Math.sin(t*74);
  ctx.strokeStyle='#ffdfa686';ctx.lineWidth=.85;ctx.beginPath();
  ctx.moveTo(-blade,nose-.62);ctx.lineTo(blade,nose+.62);ctx.stroke();
  // Sweep a soft highlight along the fabric, leaving the central fuselage clear.
  const glint=bank*19+3*Math.sin(t*1.5);
  for(const side of [-1,1]){
    const center=side*18+glint*.65;
    const light=ctx.createLinearGradient(center-7,0,center+7,0);
    light.addColorStop(0,'#fff5cd00');light.addColorStop(.5,'#fff5cd66');light.addColorStop(1,'#fff5cd00');
    ctx.fillStyle=light;ctx.globalAlpha=.25+.65*Math.abs(bank);
    ctx.fillRect(side<0?-32:4,b.h*(wing-.5),28,b.h*.063);
  }
  ctx.restore();
}
// A four-engined bomber does not loop: X throws it into the corkscrew, a steep bank down to one side and
// back up to the other. The near wing looks longer, the far one shorter, the nose swings with the turn.
const HEAVY_EVADE=1.7,CORKSCREW=64;
const heavyPlane=()=>currentBattle.player==='lancaster'||currentBattle.player==='halifax';
let corkSide=1;
// how far out of line the corkscrew has carried the aircraft, 0..1..0 (the bomber missions move it)
const corkOut=()=>evade>0&&heavyPlane()?Math.sin(Math.PI*(1-evade/HEAVY_EVADE))**2:0;
function drawHeavy(b,x,y){
  const land=typeof landing45==='function'?landing45():null,k=evade>0?clamp(1-evade/HEAVY_EVADE,0,1):0;
  const roll=evade>0?corkSide*Math.sin(2*Math.PI*k)*.98+bank*.2*(1-Math.sin(Math.PI*k)):bank*.42,dive=Math.sin(Math.PI*k)**2;
  const scale=(1-.13*dive)*(land?land.scale:1),rot=evade>0?corkSide*Math.sin(2*Math.PI*k)*.3:bank*.08,c=Math.cos(roll),s=Math.sin(roll);
  const shadow=land?land.shadow:[12-5*dive+s*6,17-7*dive],wing=side=>c*(1-side*s*.16);
  const low=Math.min(wing(-1),wing(1));drawBaked(b,x,y,rot,{squash:low,scale,shadow});
  if(Math.abs(roll)<.03)return;
  const w=b.w*scale,h=b.h*scale;
  for(const side of [-1,1]){ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.scale(wing(side),1);ctx.beginPath();ctx.rect(side<0?-w/2:-.4,-h/2,w/2+.4,h);ctx.clip();ctx.drawImage(b.c,-w/2,-h/2,w,h);
    // the wing going down turns away from the moon, the rising one catches it
    const down=side*roll>0;ctx.globalAlpha=Math.min(.42,Math.abs(s)*(down?.5:.2));ctx.drawImage(down?b.bk:b.wh,-w/2,-h/2,w,h);ctx.restore()}
}
plane=function(x,y,enemy=false){
  let b=enemy?null:bakedFor('player');if(!b){rasterPlane(x,y,enemy);return}
  if(heavyPlane()){drawHeavy(b,x,y);return}
  const detailed=typeof scoutFlight==='function'&&scoutFlight()&&!scoutStill&&scoutProfile(b.src);
  if(detailed)b=scoutAircraft(b,detailed);
  let scale=1,sy=1,shadow=[12,17];
  if(evade>0){const k=1-evade/LOOP_TIME,lift=Math.sin(Math.PI*k);scale=1+.4*lift;sy=Math.cos(2*Math.PI*k);if(Math.abs(sy)<.12)sy=.12;shadow=[12+28*lift,17+38*lift]}
  if(evade<=0&&typeof scoutFlight==='function'&&scoutFlight()&&!scoutStill){
    const angle=bank*.145,width=1-bank*bank*.19;
    drawBaked(b,x,y,angle,{squash:width,shadow:[21+bank*3,29],prop:detailed?0:11});
    // Clip the existing silhouette masks to opposite wings as the plane rolls.
    if(Math.abs(bank)>.02){
      ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(width,1);
      const half=b.w/2,top=-b.h/2;
      for(const side of [-1,1]){
        const lit=side*bank<0;
        ctx.save();ctx.beginPath();ctx.rect(side<0?-half:3,top,half-3,b.h);ctx.clip();
        ctx.globalAlpha=Math.abs(bank)*(lit?.23:.20);
        ctx.drawImage(lit?b.wh:b.bk,-half,top,b.w,b.h);ctx.restore();
      }
      ctx.restore();
    }
    if(detailed)scoutDetails(b,x,y,angle,width,1,1);
    return;
  }
  const width=1-Math.abs(bank)*.15;
  drawBaked(b,x,y,bank*.1,{squash:width,scale,sy,shadow,prop:detailed?0:11});
  if(detailed)scoutDetails(b,x,y,bank*.1,width,sy,scale);
};
function drawBalloon(e){
  const gx=e.x+34,gy=e.y+48;ellipseDetail(gx,gy,14,23,'#10180f3d');
  ctx.strokeStyle='#2b2a2177';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(e.x,e.y+22);ctx.lineTo(gx-8,gy+10);ctx.stroke();
  ctx.save();ctx.translate(e.x,e.y);ctx.rotate(Math.sin(e.age*.8)*.07);
  ellipseDetail(0,24,10,9,'#8f8661');ellipseDetail(0,0,17,28,'#aba078');ellipseDetail(-4,-3,11,22,'#cabf96');ellipseDetail(-7,-8,4,12,'#ddd3ad88');
  ctx.strokeStyle='#6f674a66';ctx.lineWidth=.7;for(const xx of [-9,0,9]){ctx.beginPath();ctx.moveTo(xx,-24);ctx.quadraticCurveTo(xx*1.5,0,xx,24);ctx.stroke()}
  ctx.strokeStyle='#3a342855';ctx.beginPath();ctx.moveTo(-8,22);ctx.lineTo(-2,37);ctx.moveTo(8,22);ctx.lineTo(2,37);ctx.stroke();ctx.fillStyle='#5b452c';ctx.fillRect(-3,36,6,5);
  if(e.flash>0)ellipseDetail(0,0,17,28,'#fff6dcaa');
  ctx.restore();
}
function drawFoe(e){
  if(e.kind==='balloon'){drawBalloon(e);return}
  const b=bakedFor('foe');if(!b){plane(e.x,e.y,true);return}
  drawBaked(b,e.x,e.y,Math.PI-(e.d||0),{squash:1-Math.min(.2,Math.abs(e.d||0)*.5),flash:e.flash>0?.75:0,shadow:[10,15],prop:9});
}
// The ace flies the same type at true scale; red leader's streamers set it apart.
const schematicMorane=renderMorane;
renderMorane=function(x,y,width=aircraftPixelSpan('morane-l'),age=t){
  const b=bakedFor('foe');if(!b){schematicMorane(x,y,width,age);return}
  ctx.save();ctx.lineCap='round';ctx.lineWidth=2;ctx.strokeStyle='#a8322a';
  for(const side of [-1,1]){ctx.beginPath();for(let k=0;k<=7;k++){const px=x+side*(b.w/2-5)+Math.sin(age*9+k*.9+side)*k*.7,py=y-4-k*4.5;k?ctx.lineTo(px,py):ctx.moveTo(px,py)}ctx.stroke()}
  ctx.restore();
  drawBaked(b,x,y,Math.PI+Math.sin(age*.75)*.055,{flash:boss&&boss.hit>0?.7:0,shadow:[10,15],prop:9});
};

// ---------- formations: side sweeps, dive attacks, tethered balloons
const polishSpawn=spawnWave;
spawnWave=function(){
  const first=foes.length;polishSpawn();const squad=foes.slice(first);planesSent+=squad.length;
  if(wave%4===2){const side=wave%8===2?-1:1;squad.forEach((e,i)=>{e.side=side;e.off=620;e.y=70+i*30;e.fire=Math.max(e.fire,2.4);
    e.move=(f,dt)=>{f.y+=f.speed*(f.age<2.2?.35:1)*dt;f.x=f.base+f.side*f.off*Math.exp(-f.age*1.2)+Math.sin(f.age*1.6)*35}})}
  else if(wave%4===0)for(const e of squad){e.hp=2;
    e.move=(f,dt)=>{if(!f.dive&&f.y>190){f.dive=true;f.tx=clamp(player.x+(f.base-300)*.3,40,560)}
      if(f.dive){f.speed=Math.min(245,f.speed+250*dt);f.base+=clamp(f.tx-f.base,-95*dt,95*dt)}
      f.y+=f.speed*dt;f.x=f.base+Math.sin(f.age*1.6)*35*(f.dive?.25:1)}}
};
function spawnBalloon(){const id='balloon'+balloonsSent,x=[95,340,515][balloonsSent%3];groups[id]={remaining:1e9,missed:true};
  foes.push({kind:'balloon',x,base:x,y:-55,hp:7,age:0,fire:Infinity,group:id,speed:0,move:(e,dt)=>{e.y+=Math.max(30*dt,environmentDelta(t,dt));e.x=e.base+Math.sin(e.age*.5)*6}})}
// ---------- the mission tally in pictures: each row becomes a tile with an icon, a number and its points
const TALLY_KINDS=[[/V-1/,'v1'],[/U-BOOT/,'sub'],[/ZESTRZEL|STUKAS|HEINKEL|NALOT/,'kill'],[/JU 52|BOMBOWC/,'foe'],[/KADŁUB/,'hull'],[/ŻYCIA/,'life'],[/BOMBY|PTAB|ZRZUT NA/,'bomb'],[/RAKIET/,'rocket'],
  [/T-34|WIARUS/,'t34'],[/PANTER|TIGER|PANCERZ|KOLUMN|PRZEJECHAŁO|PRZEŁAMANI/,'tank'],[/CELE NAZIEMNE|PRECYZ/,'target'],[/OKOPY/,'trench'],[/PIECHOTA|URATOWANI|MACZUGA/,'man'],
  [/BUNKR|GNIAZD/,'bunker'],[/SZTOLN/,'adit'],[/POCIĄG|WAGON/,'train'],[/ZŁOTO|BURSZTYN|SKRZYN|ZASOBNIK|ZRZUTY|KOCIOŁ|DOTARŁO|ZAOPATRZ/,'crate'],
  [/DZWON/,'bell'],[/V-1|LONDYN/,'v1'],[/U-BOOT/,'sub'],[/FOO|LEGEND|NIEWYJAŚ/,'mystery'],[/CZYSTY|BEZ TRAFIENIA|WRACA/,'star']];
const tallyKind=name=>{for(const [re,k] of TALLY_KINDS)if(re.test(name))return k;return 'star'};
function tallyValue(name,points){
  const m=name.match(/\d+\s*\/\s*\d+|\d+\s*%|×\s*\d+/);if(m)return m[0].replace(/\s+/g,'');
  if(/NIE |NIGDY|NIEWYJAŚ|POLEG|ZNIKNĄŁ|NIE WIADOMO|TRAFION/.test(name))return /POLEG|TRAFION/.test(name)?'✗':'?';return '✓';
}
// Brass medallions (assets/tally-icons-v1.png, a 5×4 sheet of 128 px cells) stand in for the
// line drawings once the sheet has loaded; the line drawings stay as the fallback.
const TALLY_ART_ORDER=['kill','foe','life','hull','bomb','rocket','tank','t34','target','man','trench','bunker','adit','train','crate','bell','v1','sub','mystery','star'];
const tallyArt=(()=>{if(typeof Image==='undefined')return null;const im=new Image();im.src='assets/tally-icons-v1.png';return im})();
function tallyMedal(kind,x,y,s,bad){
  const i=TALLY_ART_ORDER.indexOf(kind);if(i<0||!tallyArt||!tallyArt.complete||!tallyArt.naturalWidth)return false;
  const c=tallyArt.naturalWidth/5,r=s*.62;
  ctx.save();ctx.fillStyle='#0008';ctx.beginPath();ctx.ellipse(x+2,y+3.5,r,r*.96,0,0,7);ctx.fill();
  ctx.drawImage(tallyArt,(i%5)*c,Math.floor(i/5)*c,c,c,x-r,y-r,r*2,r*2);
  if(bad){ctx.strokeStyle='#e0634a';ctx.lineWidth=2.2;ctx.beginPath();ctx.arc(x,y,r-1,0,7);ctx.stroke();ctx.beginPath();ctx.moveTo(x-r*.6,y+r*.6);ctx.lineTo(x+r*.6,y-r*.6);ctx.stroke()}
  ctx.restore();return true;
}
// a short caption for a tile: the row's name without its number, trimmed to the first words
function tallyLabel(name){
  let t=name.replace(/\d+\s*\/\s*\d+|\d+\s*%|×\s*\d+/g,'').replace(/\s*[—·].*$/,'').replace(/\s+/g,' ').trim();
  if(t.length>19)t=t.split(' ').reduce((a,w)=>(a+' '+w).trim().length<=19?(a+' '+w).trim():a,'');return t;
}
function tallyIcon(kind,x,y,s,col){
  if(tallyMedal(kind,x,y,s,col==='#e08a70'))return;
  ctx.save();ctx.translate(x,y);ctx.scale(s/32,s/32);ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle=col;ctx.fillStyle=col;ctx.lineWidth=2.4;
  const P=(pts,fill)=>{ctx.beginPath();pts.forEach(([px,py],i)=>i?ctx.lineTo(px,py):ctx.moveTo(px,py));ctx.closePath();fill?ctx.fill():ctx.stroke()};
  const plane=(c)=>{ctx.fillStyle=c;P([[0,-14],[2.5,-6],[15,-2],[15,2],[2.5,1],[1.5,9],[6,12],[6,14],[-6,14],[-6,12],[-1.5,9],[-2.5,1],[-15,2],[-15,-2],[-2.5,-6]],true)};
  switch(kind){
    case 'kill':ctx.beginPath();ctx.arc(0,0,11,0,7);ctx.stroke();ctx.beginPath();ctx.moveTo(0,-15);ctx.lineTo(0,-6);ctx.moveTo(0,6);ctx.lineTo(0,15);ctx.moveTo(-15,0);ctx.lineTo(-6,0);ctx.moveTo(6,0);ctx.lineTo(15,0);ctx.stroke();ctx.beginPath();ctx.arc(0,0,2,0,7);ctx.fill();break;
    case 'foe':ctx.rotate(Math.PI);plane('#d9826a');break;
    case 'life':plane(col);break;
    case 'hull':P([[0,-14],[12,-9],[11,4],[0,14],[-11,4],[-12,-9]]);ctx.beginPath();ctx.moveTo(-5,0);ctx.lineTo(-1,4);ctx.lineTo(6,-5);ctx.stroke();break;
    case 'bomb':ctx.beginPath();ctx.ellipse(0,3,7,11,0,0,7);ctx.fill();P([[-6,-7],[6,-7],[8,-15],[-8,-15]],true);break;
    case 'rocket':ctx.rotate(-.6);P([[0,-15],[4,-8],[4,8],[8,14],[-8,14],[-4,8],[-4,-8]],true);ctx.fillStyle='#ffb347';P([[-3,15],[3,15],[0,21]],true);break;
    case 'tank':case 't34':ctx.fillStyle=kind==='t34'?'#8fb57a':'#c9b48a';ctx.fillRect(-13,-6,26,14);ctx.fillRect(-15,8,30,5);ctx.beginPath();ctx.arc(-2,-6,6,Math.PI,0);ctx.fill();ctx.fillRect(2,-9,15,3);
      if(kind==='t34'){ctx.fillStyle='#e9c46a';ctx.beginPath();for(let i=0;i<5;i++){const a=-Math.PI/2+i*Math.PI*.8;ctx.lineTo(Math.cos(a)*4,1+Math.sin(a)*4)}ctx.fill()}break;
    case 'target':ctx.beginPath();ctx.arc(0,0,13,0,7);ctx.stroke();ctx.beginPath();ctx.arc(0,0,7,0,7);ctx.stroke();ctx.beginPath();ctx.arc(0,0,2.5,0,7);ctx.fill();break;
    case 'man':ctx.beginPath();ctx.arc(0,-8,5,0,7);ctx.fill();ctx.beginPath();ctx.ellipse(0,-11,8,3,0,Math.PI,0);ctx.fill();P([[-8,14],[-7,0],[7,0],[8,14]],true);break;
    case 'bunker':P([[-15,12],[-12,-4],[-4,-9],[4,-9],[12,-4],[15,12]],true);ctx.fillStyle='#101d18';ctx.fillRect(-7,0,14,3);break;
    case 'adit':ctx.beginPath();ctx.arc(0,4,13,Math.PI,0);ctx.lineTo(13,12);ctx.lineTo(-13,12);ctx.closePath();ctx.stroke();ctx.beginPath();ctx.arc(0,6,7,Math.PI,0);ctx.lineTo(7,12);ctx.lineTo(-7,12);ctx.fill();break;
    case 'train':ctx.fillRect(-14,-5,18,13);ctx.fillRect(4,-10,10,18);ctx.fillRect(-11,-11,5,6);ctx.beginPath();ctx.arc(-8,11,3.5,0,7);ctx.arc(1,11,3.5,0,7);ctx.arc(10,11,3.5,0,7);ctx.fill();break;
    case 'crate':ctx.strokeRect(-12,-10,24,20);ctx.beginPath();ctx.moveTo(-12,-10);ctx.lineTo(12,10);ctx.moveTo(12,-10);ctx.lineTo(-12,10);ctx.stroke();break;
    case 'bell':ctx.beginPath();ctx.moveTo(-4,-13);ctx.quadraticCurveTo(-12,-10,-13,9);ctx.lineTo(13,9);ctx.quadraticCurveTo(12,-10,4,-13);ctx.closePath();ctx.fill();ctx.beginPath();ctx.arc(0,13,3,0,7);ctx.fill();break;
    case 'v1':ctx.rotate(Math.PI);ctx.fillStyle='#d9826a';P([[0,-15],[2,-4],[11,-1],[11,2],[2,3],[2,9],[6,12],[-6,12],[-2,9],[-2,3],[-11,2],[-11,-1],[-2,-4]],true);ctx.fillStyle='#ffb347';ctx.fillRect(-2,12,4,5);break;
    case 'sub':ctx.beginPath();ctx.ellipse(0,4,15,5,0,0,7);ctx.fill();ctx.fillRect(-4,-5,8,8);ctx.fillRect(-1,-11,2,6);break;
    case 'mystery':ctx.fillStyle='rgba(200,255,220,.35)';ctx.beginPath();ctx.arc(0,0,14,0,7);ctx.fill();ctx.fillStyle='#e8fff0';ctx.beginPath();ctx.arc(0,0,6,0,7);ctx.fill();break;
    default:ctx.beginPath();for(let i=0;i<10;i++){const r=i%2?6:14,a=-Math.PI/2+i*Math.PI/5;ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r)}ctx.closePath();ctx.fill();
  }
  ctx.restore();
}
// the head of the tally: a gold wreath with a tick, and the mission's own name under it
function tallyCrest(x,y,a){ctx.save();ctx.translate(x,y);ctx.strokeStyle='#e1bd6d';ctx.fillStyle='#e1bd6d';ctx.lineWidth=2.2;
  for(const sd of [-1,1])for(let i=0;i<6;i++){const an=Math.PI/2+sd*(.35+i*.38),r=24;ctx.save();ctx.translate(Math.cos(an)*r,Math.sin(an)*r*.92);ctx.rotate(an+sd*Math.PI/2.4);ctx.beginPath();ctx.ellipse(0,0,6,2.6,0,0,7);ctx.fill();ctx.restore()}
  const k=Math.min(1,a*2.5);ctx.lineWidth=4.5;ctx.beginPath();ctx.moveTo(-10,0);ctx.lineTo(-3,8);if(k>.4)ctx.lineTo(-3+13*Math.min(1,(k-.4)/.6),8-18*Math.min(1,(k-.4)/.6));ctx.stroke();ctx.restore()}

function downFoe(e){
  if(e.kind==='balloon'){explode(e.x,e.y,34,'air');score+=700*(double>0?2:1);label(e.x,e.y,'BALON OBSERWACYJNY +800','#a7e0b0');item(e.x,e.y,'repair');return}
  kills++;wrecks.push({x:e.x,y:e.y,vx:rand(-45,45),vy:Math.max(60,e.speed||70)*.8,rot:Math.PI-(e.d||0),spin:rand(1.2,3)*(Math.random()<.5?-1:1),age:0,life:1.7,smoke:0});
}

// ---------- evasive loop, damage cues, finale
const polishHurt=hurt;
hurt=function(){if(finale||evade>0)return;polishHurt()};
function resetPolish(){fx=[];sparks=[];wrecks=[];craters=[];finale=null;kills=planesSent=balloonsSent=0;bank=hitFlash=evade=0;loops=3;lastPX=300}
const polishStart=start;
start=function(){const before=credits;polishStart();if(credits<before)resetPolish()};
const polishAction=arcadeAction;
arcadeAction=function(){const before=state;polishAction();if(before==='continue'&&state==='play'){loops=3;evade=0;finale=null}};
function startLoop(){if(state==='play'&&!paused&&evade<=0&&loops>0&&!finale){loops--;evade=LOOP_TIME;
  if(heavyPlane()){evade=HEAVY_EVADE;const way=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0);corkSide=way||(player.x<300?1:-1);if(player.x+corkSide*CORKSCREW<40||player.x+corkSide*CORKSCREW>560)corkSide=-corkSide;label(clamp(player.x,120,480),player.y-90,'KORKOCIĄG!','#ffe09a')}}}
bossDown=function(){
  const b=boss,reward=b.reward||5000;burst(b.x,b.y,75);score+=reward;label(b.x,b.y-40,(b.downLabel||'MORANE ZESTRZELONY')+' +'+reward);
  finale={phase:'fall',age:0,x:b.x,y:b.y,vx:b.x<300?36:-36,rot:Math.PI,smoke:0,rows:[],sprite:b.sprite||'foe',fallTime:b.fallTime||2.4,pop:0};boss=null;shots=[];hazards=[];
};
function tallyRows(){const pct=planesSent?Math.min(100,Math.round(100*kills/planesSent)):0;
  return [['ZESTRZELENIA '+pct+'%',pct*20],['KADŁUB '+hull+'%',hull*10],['ŻYCIA ×'+hp,hp*1000],['BOMBY ×'+ammo,ammo*100],['CELE NAZIEMNE ×'+bombedTargets,bombedTargets*200]]}
function continueTally(){
  if(!finale||finale.phase!=='tally'||state!=='play')return false;
  paused=false;
  if(finale.age<1.6)return true;
  const rows=finale.rows;finale=null;keys[' ']=false;pointer=false;
  score+=rows.reduce((sum,row)=>sum+row[1],0);
  if(typeof advanceStage==='function'&&advanceStage())return true;
  state='win';sound(660,.5,'triangle');return true;
}
addEventListener('keydown',e=>{if(!e.repeat&&(e.key===' '||e.key==='Enter'))continueTally()});
function tickFinale(dt){
  const f=finale;f.age+=dt;shots=[];hazards=[];
  if(f.phase==='fall'){const heavy=f.sprite!=='foe';f.x+=f.vx*dt*(heavy?.5:1);f.y+=(heavy?62:95)*dt;f.rot+=dt*(2+f.age*1.7)*(heavy?.22:1);f.pop-=dt;if(heavy&&f.pop<=0){f.pop=.32;burst(f.x+rand(-55,55),f.y+rand(-28,28),18)}f.smoke-=dt;if(f.smoke<=0){f.smoke=.045;smokePuff(f.x,f.y,7,1.6,.5)}
    if(f.age>f.fallTime){groundBlast=true;burst(f.x,f.y,45);groundBlast=false;craters.push({x:f.x,y:f.y,r:20});f.phase='tally';f.age=0;f.rows=tallyRows()}}
  else if(f.age>6.5||(f.age>1.6&&keys[' ']))continueTally();
}
const polishBossTick=tickBoss;
tickBoss=function(b,dt){
  // Below half strength the ace presses harder and trails engine smoke.
  const wounded=b.aircraft&&b.hp<b.max*.5;polishBossTick(b,wounded?dt*1.3:dt);b.hit=Math.max(0,(b.hit||0)-dt);
  if(wounded){b.smokeClock=(b.smokeClock||0)-dt;if(b.smokeClock<=0){b.smokeClock=.08;smokePuff(b.x,b.y-12,5,1.2,.38)}}
};
const polishUpdate=update;
update=function(dt){
  // The result screen has its own timeline. Combat must not keep running underneath it.
  if(finale){
    pointer=false;shots=[];hazards=[];bullets=[];foes=[];dropped=[];
    tickFx(dt);tickFinale(dt);return;
  }
  const hullBefore=hull,livesBefore=hp;polishUpdate(dt);tickFx(dt);hitFlash=Math.max(0,hitFlash-dt);
  if(hull<hullBefore||hp<livesBefore)hitFlash=.4;
  if(state!=='play')return;
  evade=Math.max(0,evade-dt);if(keys.x){keys.x=false;startLoop()}
  if(dt>0){bank+=(clamp((player.x-lastPX)/dt/280,-1,1)-bank)*Math.min(1,dt*9)}lastPX=player.x;
  for(const b of bullets){if(b.vx===undefined)b.vx=rand(-13,13);b.x+=b.vx*dt}
  for(const e of foes){e.flash=Math.max(0,(e.flash||0)-dt);if(dt>0&&e.lx!==undefined){const d=Math.atan2((e.x-e.lx)/dt*.6,Math.max(50,(e.y-e.ly)/dt));e.d=(e.d||0)+(d-(e.d||0))*Math.min(1,dt*7)}e.lx=e.x;e.ly=e.y}
  if(balloonsSent<balloonTimes.length&&t>=balloonTimes[balloonsSent]&&t<30){spawnBalloon();balloonsSent++}
  const drift=environmentDelta(t,dt);for(const c of craters)c.y+=drift;craters=craters.filter(c=>c.y<880);
  for(const w of wrecks){w.age+=dt;w.x+=w.vx*dt;w.y+=w.vy*dt;w.rot+=w.spin*dt*(1+w.age);w.smoke-=dt;if(w.smoke<=0){w.smoke=.05;smokePuff(w.x,w.y,5,1.3,.45)}
    if(w.age>=w.life){explode(w.x,w.y,13,'ground');craters.push({x:w.x,y:w.y,r:9})}}
  wrecks=wrecks.filter(w=>w.age<w.life&&w.y<860);
  trailClock-=dt;
  if(hull<=20&&trailClock<=0){trailClock=.07;smokePuff(player.x+rand(-3,3),player.y+14,5,1.1,.4)}
  else if(typeof scoutFlight==='function'&&scoutFlight()&&!scoutStill&&
          hull>20&&hull<=60&&trailClock<=0&&dt>0&&dt<.25){
    const damage=(60-hull)/40;
    trailClock=.22-.12*damage;
    smokePuff(player.x,player.y+15,3+damage,.55+.3*damage,.14+.14*damage);
  }
  if(finale)tickFinale(dt);
};

// ---------- drawing below the aircraft: craters, bomb sight, falling wrecks
const polishBackground=background;
background=function(){
  polishBackground();ctx.globalAlpha=1;
  for(const c of craters){ctx.save();ctx.translate(c.x,c.y);ctx.scale(1,.72);drawBlob(BLOB.smoke,0,0,c.r*2,.5);drawBlob(BLOB.dust,3,-2,c.r*1.25,.55);drawBlob(BLOB.smoke,0,0,c.r*.7,.75);ctx.restore()}
  if(state!=='play'||!player)return;
  // the Halifax and the Lancaster have a sight of their own (west-1944.js)
  if(ammo>0&&!finale&&!heavyPlane()){const sx=player.x,sy=player.y-93,hot=ground.some(g=>!g.dead&&Math.hypot(g.x-sx,g.y-sy)<100)||(boss&&Math.hypot(boss.x-sx,boss.y-sy)<190);
    ctx.strokeStyle=hot?'#ffe2a0d9':'#efe4c04d';ctx.lineWidth=hot?1.6:1;ctx.beginPath();ctx.arc(sx,sy,10,0,7);for(const [ax,ay]of [[1,0],[-1,0],[0,1],[0,-1]]){ctx.moveTo(sx+ax*6,sy+ay*6);ctx.lineTo(sx+ax*15,sy+ay*15)}ctx.stroke()}
  const b=bakedFor('foe');
  for(const w of wrecks){const k=w.age/w.life;if(b)drawBaked(b,w.x,w.y,w.rot,{scale:1-.45*k,dark:.3+.45*k,shadow:[10*(1-k),15*(1-k)]});drawBlob(BLOB.fire,w.x,w.y,(9+Math.sin(w.age*40)*2.5)*(1-.4*k),.9,true)}
  if(finale&&finale.phase==='fall'){const k=finale.age/finale.fallTime,b=bakedFor(finale.sprite);if(b)drawBaked(b,finale.x,finale.y,finale.rot,{scale:1-.45*k,dark:.3+.45*k,shadow:[10*(1-k),15*(1-k)]});drawBlob(BLOB.fire,finale.x,finale.y,13+Math.sin(finale.age*40)*3,.95,true)}
};

// ---------- drawing above everything: blasts, HUD additions, touch buttons, tally
// A round thumb button: the name, a large count, and a ring that fills while it recharges.
function touchButton(x,y,name,count,spent,ready=1){
  ctx.save();ctx.globalAlpha=spent?.35:.88;ctx.fillStyle='#101d18';ctx.beginPath();ctx.arc(x,y,36,0,7);ctx.fill();
  ctx.strokeStyle='#3c4a3f';ctx.lineWidth=4;ctx.beginPath();ctx.arc(x,y,33,0,7);ctx.stroke();
  ctx.strokeStyle='#e1bd6d';ctx.beginPath();ctx.arc(x,y,33,-Math.PI/2,-Math.PI/2+Math.PI*2*clamp(ready,0,1));ctx.stroke();
  ctx.textAlign='center';ctx.fillStyle='#ffe09a';ctx.font='bold 20px Georgia';ctx.fillText(String(count),x,y+3);
  ctx.fillStyle='#e7d19a';ctx.font='bold 9px monospace';ctx.fillText(name,x,y+18);ctx.restore()}
const TOUCH={bomb:[548,708],loop:[548,620]};
const polishDraw=draw;
draw=function(){
  polishDraw();if(state!=='play'||paused)return;
  ctx.save();ctx.beginPath();ctx.rect(0,fieldTop(),W,800-fieldTop());ctx.clip();drawFx();ctx.restore();
  if(hitFlash>0){const g=ctx.createRadialGradient?.(300,420,230,300,420,520);if(g){g.addColorStop(0,'#a8201800');g.addColorStop(1,'#a82018');ctx.globalAlpha=hitFlash*1.4;ctx.fillStyle=g;ctx.fillRect(0,fieldTop(),W,800-fieldTop());ctx.globalAlpha=1}}
  keyCap(452,768,26,'X',typeof loopState==='function'&&loopState()?'SILNIK':'PĘTLA ×'+loops);
  if(touchUsed){touchButton(...TOUCH.bomb,typeof onCzer==='function'&&onCzer()?'WOREK':typeof STAGE_MOS!=='undefined'&&stage===STAGE_MOS?'FLARA':'BOMBA',ammo,ammo<=0);const cut=typeof loopState==='function'&&loopState();if(cut)touchButton(...TOUCH.loop,'SILNIK',cut==='CISZA'?'○':'●',false,altC/CZ_TOP);else touchButton(...TOUCH.loop,'UNIK',loops,loops<=0,evade>0?1-clamp(evade/LOOP_TIME,0,1):1)}
  if(finale&&finale.phase==='tally'){const f=finale,n=f.rows.length,step=n>7?.24:.34;
    const cols=n<=3?n:n<=4?4:n<=6?3:4,tw=Math.floor(392/cols),th=108,gr=Math.ceil(n/cols),ph=118+gr*th+96,py=Math.round(clamp(420-ph/2,96,760-ph));
    ctx.globalAlpha=clamp(f.age/.4,0,1);ctx.fillStyle='#101d18ee';ctx.fillRect(80,py,440,ph);ctx.strokeStyle='#b69a5a88';ctx.lineWidth=1;ctx.strokeRect(80.5,py+.5,439,ph-1);
    const earned=typeof stageStats!=='undefined'&&typeof medalImg==='function'&&stageStats?.flightMedals||[];
    const info=typeof STAGE_INFO!=='undefined'&&STAGE_INFO[stage];
    ctx.save();ctx.textAlign='left';ctx.fillStyle='#e1bd6d';ctx.font='bold 13px Arial';
    ctx.fillText('RAPORT PO LOCIE',106,py+31);
    ctx.font='bold 23px Georgia';ctx.fillStyle='#fff0cc';
    ctx.fillText(info?.title||'MISJA WYKONANA',106,py+62,earned.length>2?208:262);
    if(!earned.length)tallyCrest(458,py+48,f.age);
    earned.forEach((id,i)=>{
      const im=medalImg(id),x=490-(earned.length-i)*42;
      const k=clamp((f.age-i*.12)/.35,0,1);
      ctx.save();ctx.globalAlpha*=k;
      if(im?.complete&&im.naturalWidth)ctx.drawImage(im,x,py+15-10*(1-k),42,51);
      else tallyIcon('star',x+21,py+42,22,'#edcb79');
      ctx.restore();
    });
    ctx.font='bold 14px Arial';ctx.fillStyle='#d5dfce';
    const names=earned.map(id=>medalById(id).name.split(' · ')[0]);
    const rescue=typeof helBoats!=='undefined'&&helBoats.length>0;
    if(rescue)ctx.fillText('URATOWANI  '+helSaved+'/3  ·  '+(helSaved*500)+' pkt',106,py+93,184);
    if(!rescue||names.length)ctx.fillText(names.length?names.join('  ·  '):'PODSUMOWANIE MISJI',rescue?302:106,py+93,rescue?192:388);
    ctx.restore();
    let total=0;
    f.rows.forEach(([name,points],i)=>{if(f.age<.5+i*step)return;const progress=clamp((f.age-.5-i*step)/step,0,1);total+=Math.round(points*(1-(1-progress)**3));const r=Math.floor(i/cols),c=i%cols,inRow=Math.min(cols,n-r*cols),x0=300-inRow*tw/2+c*tw,y0=py+118+r*th,cx=x0+tw/2;
      const pop=clamp((f.age-.5-i*step)/.18,0,1),val=tallyValue(name,points),bad=val==='✗'||(/LONDYN TRAFIONY|PRZEŁAMANI|PRZEJECHAŁO|W RĘKACH|DOTARŁO/.test(name)&&!/^×?0$/.test(val));
      // a raised plate: lit top edge, dark bottom edge
      const tg=ctx.createLinearGradient?ctx.createLinearGradient(0,y0+3,0,y0+th-5):null;if(tg){tg.addColorStop(0,'#ffffff17');tg.addColorStop(1,'#ffffff05');ctx.fillStyle=tg}else ctx.fillStyle='#ffffff0d';
      ctx.fillRect(x0+5,y0+3,tw-10,th-8);ctx.fillStyle='#ffffff1c';ctx.fillRect(x0+5,y0+3,tw-10,1);ctx.fillStyle='#0000004d';ctx.fillRect(x0+5,y0+th-6,tw-10,1);
      ctx.globalAlpha=clamp(f.age/.4,0,1)*pop;
      tallyIcon(tallyKind(name),cx,y0+31,41*(.7+.3*pop+.12*Math.sin(Math.min(1,pop)*Math.PI)),bad?'#e08a70':'#e1ddc9');
      ctx.font='bold 9px Arial';ctx.textAlign='center';ctx.fillStyle='#b9b48f';ctx.fillText(tallyLabel(name),cx,y0+62,tw-16);
      ctx.font='bold 17px monospace';ctx.fillStyle=bad?'#f0a27d':'#f4ecd6';ctx.fillText(val,cx,y0+81);
      ctx.font='12px monospace';ctx.fillStyle=points?'#ffe09a':'#6f7d6c';ctx.fillText(points?'+'+points.toLocaleString('pl-PL'):'·',cx,y0+97);ctx.globalAlpha=clamp(f.age/.4,0,1)});
    const ly=py+118+gr*th+6;
    ctx.fillStyle='#b69a5a88';ctx.fillRect(106,ly,388,1);
    ctx.textAlign='left';ctx.font='bold 15px Arial';ctx.fillStyle='#e7cc8b';ctx.fillText('PREMIA ZA LOT',106,ly+33);
    ctx.textAlign='right';ctx.font='bold 25px monospace';ctx.fillStyle='#ffe09a';
    ctx.fillText((total>=0?'+':'')+total.toLocaleString('pl-PL'),494,ly+35);
    if(f.age>=1.6){
      ctx.fillStyle='#e7cc8b';ctx.font='bold 13px Arial';ctx.textAlign='center';
      ctx.fillText(paused?'PAUZA · SPACJA / KLIK — DALEJ':'SPACJA / ENTER / KLIK — DALEJ',300,ly+68);
    }
    ctx.globalAlpha=1}
};

// ---------- touch: on-screen bomb and loop buttons
const polishPointer=canvas.onpointerdown;
canvas.onpointerdown=e=>{
  if(continueTally())return;
  if(e.pointerType==='touch')touchUsed=true;
  if(touchUsed&&state==='play'&&!paused){const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)*W/r.width,y=(e.clientY-r.top)*H/r.height;
    if(Math.hypot(x-TOUCH.bomb[0],y-TOUCH.bomb[1])<44){keys.b=true;setTimeout(()=>keys.b=false,100);return}
    if(Math.hypot(x-TOUCH.loop[0],y-TOUCH.loop[1])<44){startLoop();return}}
  polishPointer(e);
};
statusEl.textContent='X — pętla (unik) · balony obserwacyjne dają apteczkę';
// While the score panel is up the ground under it stands still: blasts still going off (a cook-off,
// a last bomb, a falling wreck) light up but no longer shake the view.
const polishStillDraw=draw;
draw=function(){if(typeof finale!=='undefined'&&finale&&finale.phase==='tally')shake=0;polishStillDraw()};
