'use strict';
// Clouds: now and then a bank of one to three white cumulus drifts across the run. They fly
// higher than the aircraft, so they slide past faster than the ground, and each throws a soft
// shadow on the fields below. Over the aircraft itself a cloud thins out, so it never hides a
// shot or a bullet; while a boss is up they are fainter still. No art files: the puffs are
// painted once into small canvases when the page loads (in the test sandbox there are none).
// Loaded after home.js and before briefing.js, so the briefing cards cover them.
const CLOUD_GAP=[14,28],CLOUD_ALPHA=.62,CLOUD_SHADOW=.13,CLOUD_MAX=2,CLOUD_PARALLAX=1.7,CLOUD_WIND=26;
let clouds=[],cloudClock=7;
function paintCloud(dark,puffs){
  if(typeof document==='undefined')return null;const c=document.createElement('canvas'),g=c.getContext&&c.getContext('2d');
  if(!g||typeof g.createRadialGradient!=='function'||!g.createRadialGradient(0,0,0,0,0,1))return null;
  const w=340,h=230;c.width=w;c.height=h;
  const puff=(x,y,r,inner,outer)=>{const gr=g.createRadialGradient(x,y,r*.1,x,y,r);gr.addColorStop(0,inner);gr.addColorStop(.55,inner);gr.addColorStop(1,outer);g.fillStyle=gr;g.beginPath();g.arc(x,y,r,0,7);g.fill()};
  if(dark){for(const [x,y,r] of puffs)puff(x,y,r,'rgba(10,18,12,.55)','rgba(10,18,12,0)');return {c,w,h}}
  for(const [x,y,r] of puffs)puff(x+3,y+9,r,'rgba(150,160,165,.45)','rgba(150,160,165,0)'); // grey underside
  for(const [x,y,r] of puffs)puff(x,y,r*.92,'rgba(255,255,252,.82)','rgba(255,255,252,0)');
  for(const [x,y,r] of puffs.slice(0,6))puff(x-8,y-10,r*.5,'rgba(255,255,255,.5)','rgba(255,255,255,0)'); // sunlit tops
  return {c,w,h};
}
function cloudPuffs(){const p=[];for(let i=0;i<26;i++){const a=Math.random()*Math.PI*2,d=Math.sqrt(Math.random());p.push([170+Math.cos(a)*d*112,115+Math.sin(a)*d*56,22+Math.random()*40*(1.15-d*.6)])}return p}
// The shadow is painted from the same puffs as its cloud, so the two keep one shape.
const cloudArt=[0,1,2,3].map(()=>{const p=cloudPuffs();return {lit:paintCloud(false,p),shade:paintCloud(true,p)}}).filter(a=>a.lit&&a.shade);
// Painted clouds (Higgsfield, cleaned in .tools/gen/clouds.py) replace the drawn ones once loaded;
// each gets its shadow from its own outline. The drawn puffs stay as the fallback.
const CLOUD_FILES=['assets/cloud-a-v1.png','assets/cloud-b-v1.png'];
if(typeof Image!=='undefined'&&typeof document!=='undefined'){const painted=[];for(const src of CLOUD_FILES){const img=new Image();img.onload=()=>{
  const w=340,h=Math.round(340*img.height/img.width),sh=document.createElement('canvas');sh.width=img.width;sh.height=img.height;const g=sh.getContext('2d');
  g.drawImage(img,0,0);g.globalCompositeOperation='source-in';g.fillStyle='rgba(10,18,12,.6)';g.fillRect(0,0,sh.width,sh.height);
  painted.push({lit:{c:img,w,h},shade:{c:sh,w,h}});if(painted.length===CLOUD_FILES.length){cloudArt.length=0;cloudArt.push(...painted);for(const c of clouds)c.art=cloudArt[Math.floor(Math.random()*cloudArt.length)]}};img.src=src}}
function spawnCloudBank(){
  if(!cloudArt.length)return;const n=1+Math.floor(Math.random()*2);
  for(let i=0;i<n&&clouds.length<CLOUD_MAX;i++)clouds.push({art:cloudArt[Math.floor(Math.random()*cloudArt.length)],x:0,y:-200-i*(120+Math.random()*120),scale:.5+Math.random()*.3,flip:Math.random()<.5,vx:0});
  // Only along the edges, half off screen, drifting slightly outwards: the middle stays clear.
  for(const c of clouds)if(c.x===0){const left=Math.random()<.5;c.x=left?-30+Math.random()*80:530+Math.random()*80;c.vx=(left?-1:1)*(2+Math.random()*4)}
}
function tickClouds(dt){
  if(state!=='play'&&state!=='departure')return;
  const ground=t<45?(typeof stageScrollSpeed==='function'?stageScrollSpeed():60):0,v=ground*CLOUD_PARALLAX+CLOUD_WIND;
  for(const c of clouds){c.y+=v*dt;c.x+=c.vx*dt}clouds=clouds.filter(c=>c.y<800+260*c.scale);
  if(state!=='play'||boss)return;cloudClock-=dt; // no new clouds during a finale
  if(cloudClock<=0){cloudClock=CLOUD_GAP[0]+Math.random()*(CLOUD_GAP[1]-CLOUD_GAP[0]);spawnCloudBank()}
}
function cloudSprite(c,img,x,y,alpha){
  const w=img.w*c.scale,h=img.h*c.scale;ctx.save();ctx.globalAlpha=alpha;ctx.translate(x,y);if(c.flip)ctx.scale(-1,1);ctx.drawImage(img.c,-w/2,-h/2,w,h);ctx.restore();
}
const scoutStill=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
function scoutFlight(){
  return state==='play'&&typeof CAMPAIGNS!=='undefined'&&CAMPAIGNS[0].stages.includes(stage);
}
function scoutSky(shadows){
  ctx.save();ctx.beginPath();ctx.rect(0,fieldTop(),600,800-fieldTop());ctx.clip();
  if(shadows){
    const sun=ctx.createRadialGradient(35,100,0,35,100,610);
    const winter=stage===STAGE_LAWICA;
    sun.addColorStop(0,winter?'#fff5de':'#ffde94');
    sun.addColorStop(.52,winter?'#dceaff66':'#ffc47166');
    sun.addColorStop(1,winter?'#dceaff00':'#ffbc6200');
    ctx.globalAlpha=scoutStill ? .14 : .16+.035*Math.sin(t*.65);
    ctx.fillStyle=sun;ctx.fillRect(0,fieldTop(),600,800-fieldTop());
  }
  // Two independent passes along opposite edges. Mission time freezes on pause.
  if(!scoutStill&&cloudArt.length){
    for(let i=0;i<2;i++){
      const speed=i?155:98,scale=i?.82:1.16;
      const y=(t*speed+(i?150:530))%(i?1790:1440)-250;
      if(y>990)continue;
      const x=(i?566:12)+32*Math.sin(t*.39+i);
      const art=cloudArt[i%cloudArt.length],c={scale,flip:!!i};
      const fade=boss?.35:1;
      if(shadows)cloudSprite(c,art.shade,x+68*scale,y+91*scale,.31*fade);
      else{
        let visibility=1;
        const thin=p=>{
          const d=Math.hypot(p.x-x,(p.y-y)*1.4)/scale;
          visibility=Math.min(visibility,clamp((d-108)/104,0,1));
        };
        if(player)thin(player);
        foes.forEach(thin);shots.forEach(thin);
        cloudSprite(c,art.lit,x,y,(.09+.22*visibility)*fade);
      }
    }
  }
  ctx.restore();
}
function drawCloudLayer(shadows){
  if(scoutFlight()){scoutSky(shadows);return}
  if(!clouds.length||(state!=='play'&&state!=='departure'))return;
  ctx.save();ctx.beginPath();ctx.rect(0,fieldTop(),600,800-fieldTop());ctx.clip();
  for(const c of clouds){
    if(shadows){cloudSprite(c,c.art.shade,c.x+80*c.scale,c.y+120*c.scale,CLOUD_SHADOW*2.6);continue}
    let a=CLOUD_ALPHA*(boss?.6:1);
    // Any aircraft under a cloud shows through it: nothing may drop bombs unseen.
    for(const e of foes)if(e.hp>0&&Math.abs(e.x-c.x)<150*c.scale&&Math.abs(e.y-c.y)<100*c.scale){a=Math.min(a,.14);break}
    if(player){const d=Math.hypot(c.x-player.x,c.y-player.y),near=260*c.scale;a*=clamp(.2+.8*(d/near-.4),.2,1)}
    a*=1-.45*clamp(1-Math.abs(c.x-300)/160,0,1); // over the middle of the screen a cloud stays thin
    cloudSprite(c,c.art.lit,c.x,c.y,a);
  }
  ctx.restore();
}
const cloudBackground=background;
background=function(){cloudBackground();drawCloudLayer(true)};
const cloudDraw=draw;
draw=function(){cloudDraw();drawCloudLayer(false)};
const cloudUpdate=update;
update=function(dt){cloudUpdate(dt);if(!paused)tickClouds(dt)};
// The departure flight runs on arcadeTick, so the clouds keep moving there too.
const cloudTick=arcadeTick;
arcadeTick=function(dt){cloudTick(dt);if(state==='departure'&&!paused)tickClouds(dt)};
const cloudStage=startStage;
startStage=function(n){cloudStage(n);clouds=[];cloudClock=4+Math.random()*5};
