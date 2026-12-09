'use strict';
// Sound pass, loaded last: bombs that sound like bombs (and not like a falling aircraft),
// a magazine-style clack on every pickup, and engines for the other side.
// Everything here is synthesized sound design layered on the existing samples.
const soundPlus={clicks:0,bombs:0,airKills:0,inBomb:false,bombHeard:false,drone:null,droneFailed:false,level:0,rate:1,throttle:0,stick:0};

// ---------- pickups: seat the magazine, click, bolt home
function magazineClick(pan=0){
  soundPlus.clicks++;
  noiseVoice({duration:.05,volume:.05,frequency:1800,kind:'bandpass',pan});                 // magazine slides in
  noiseVoice({duration:.02,volume:.17,frequency:3600,kind:'highpass',pan,delay:.065});      // catch clicks
  toneVoice(950,.03,.05,pan,.065,480);
  noiseVoice({duration:.055,volume:.15,frequency:1300,kind:'bandpass',pan,delay:.19});      // bolt runs home
  toneVoice(240,.07,.08,pan,.19,130);
  noiseVoice({duration:.014,volume:.1,frequency:5200,kind:'highpass',pan,delay:.205});
}
const plusSoundBase=sound;
sound=function(freq,dur=.08,type='square',vol=.025){
  // The base game announces every pickup with this one beep; it becomes the clack.
  if(freq===800&&dur===.16&&type==='sine'){magazineClick(player?clamp((player.x/600-.5)*1.2,-1,1):0);return}
  plusSoundBase(freq,dur,type,vol);
};

// ---------- bombs: a heavy ground burst — crack, deep body, thrown earth, a long roll
function bombBlast(x,y){
  soundPlus.bombs++;
  const far=player?clamp(Math.hypot(x-player.x,y-player.y)/700,0,1):.4,pan=clamp((x/600-.5)*1.5,-1,1),lag=far*.14,near=1-.35*far;
  if(typeof playSample==='function'&&playSample('explosion',.75*near,rand(.58,.66))&&typeof filmPitch==='function')for(const media of sampleAudio.pools.explosion||[])filmPitch(media);
  noiseVoice({duration:.06,volume:.2*near,frequency:3200,kind:'highpass',pan,delay:lag});                // crack
  toneVoice(58,1.5,.32*near,pan*.4,lag,21);                                                             // body
  toneVoice(110,.35,.14*near,pan,lag,40);
  noiseVoice({duration:1.3,volume:.24*near,frequency:170,pan,delay:lag+.02,rate:.4});                   // earth lifted
  noiseVoice({duration:2.2,volume:.08,frequency:210,pan:-pan*.6,delay:lag+.55,rate:.45});               // roll off the far slope
  for(let i=0;i<9;i++)noiseVoice({duration:rand(.04,.09),volume:rand(.02,.05),frequency:rand(1500,4500),kind:i%3?'highpass':'bandpass',pan:clamp(pan+rand(-.45,.45),-1,1),delay:lag+rand(.4,1.7)}); // clods and splinters coming down
  if(typeof film!=='undefined')film.duck=Math.min(film.duck,.28);
}
const plusBlast=blastSound,plusDetonateSound=detonate,plusBurst=burst;
let blastAt=[300,400];
burst=function(x,y,n=18){blastAt=[x,y];plusBurst(x,y,n)};
blastSound=function(x=300,strength=1){
  if(!soundPlus.inBomb){plusBlast(x,strength);return}
  // One bomb, one report: the doubled precision blast and secondary bursts stay silent.
  if(!soundPlus.bombHeard){soundPlus.bombHeard=true;bombBlast(x,blastAt[1])}
};
detonate=function(x,y,radius,damageBoss=false,source='bomb'){
  if(source!=='bomb'||soundPlus.inBomb){plusDetonateSound(x,y,radius,damageBoss,source);return}
  soundPlus.inBomb=true;soundPlus.bombHeard=false;
  try{plusDetonateSound(x,y,radius,damageBoss,source)}finally{soundPlus.inBomb=false}
};

// ---------- aircraft going down: dry crack, torn fabric, an engine winding away
const plusSoundDown=downFoe;
downFoe=function(e){
  plusSoundDown(e);if(e.kind==='balloon')return;
  soundPlus.airKills++;const pan=clamp((e.x/600-.5)*1.5,-1,1);
  noiseVoice({duration:.09,volume:.13,frequency:2400,kind:'bandpass',pan});
  noiseVoice({duration:.28,volume:.05,frequency:4200,kind:'highpass',pan,delay:.05,rate:1.4});
  // The engine coughs out: a few uneven low thumps, no pitched tone.
  for(const d of [.22,.38,.5,.7,.98])noiseVoice({duration:.08,volume:.06,frequency:rand(200,300),pan,delay:d,rate:.6});
};

// ---------- engines of the other side: the distant-aircraft recording supplied by the author
// (assets/audio/enemy-engine-loop.wav, looped and normalized), pitched for the machine that
// is nearest and swelling as it closes. (A synthesized drone was tried first and
// read as a ghostly hum, so nothing here is a sustained oscillator.)
function setupDrone(){
  if(soundPlus.drone||soundPlus.droneFailed||typeof Audio==='undefined'||typeof sampleAudio==='undefined')return soundPlus.drone;
  try{const media=new Audio('assets/audio/enemy-engine-loop.wav');media.preload='auto';media.loop=true;media.addEventListener('error',()=>{soundPlus.droneFailed=true;soundPlus.drone=null});media.volume=0;if(typeof filmPitch==='function')filmPitch(media);soundPlus.drone={media}}catch{soundPlus.drone=null}
  return soundPlus.drone;
}
function engineSources(){
  const list=[];
  for(const e of foes)if(!e.kind&&e.y>-60&&e.y<860)list.push({x:e.x,y:e.y,rate:1.14,weight:1});
  if(boss&&boss.aircraft){
    if(boss.planes){for(const p of boss.planes)if(p.hp>0)list.push({x:p.x,y:p.y,rate:1.24,weight:1.3})}
    else if(boss.kind==='muromets')list.push({x:boss.x,y:boss.y,rate:.78,weight:3});
    else list.push({x:boss.x,y:boss.y,rate:1.06,weight:1.8});
  }
  return list;
}
const plusSoundTick=arcadeTick;
arcadeTick=function(dt){
  plusSoundTick(dt);
  const active=state==='play'&&!paused&&!muted&&player;
    if(active&&typeof sampleAudio!=='undefined'){const engine=sampleAudio.tracks.engine,wind=sampleAudio.tracks.wind;
    // Throttle: forward opens it, back closes it. The engine takes a moment to follow,
    // barks when opened and burbles on the overrun when cut.
    const want=(keys.w||keys.arrowup?1:0)-(keys.s||keys.arrowdown?1:0),dtq=Number.isFinite(dt)?clamp(dt,0,.1):0;
    if(want!==soundPlus.stick){
      if(want>soundPlus.stick&&want>0)noiseVoice({duration:.28,volume:.09,frequency:340,rate:.7});
      else if(want<soundPlus.stick&&want<0)for(const d of [.05,.17,.33])noiseVoice({duration:.07,volume:.06,frequency:230,delay:d,rate:.55});
      soundPlus.stick=want}
    soundPlus.throttle+=clamp(want-soundPlus.throttle,-dtq*(want<soundPlus.throttle?1.6:2.6),dtq*2.6);
    const th=soundPlus.throttle;
    // The engine is a bed, not the lead: present on take-off, then it settles back to a
    // cruise level, and it never sits perfectly still — level and pitch drift slowly so the
    // loop does not wear on the ear. Opening the throttle still brings it forward.
    const settle=.62-.2*clamp((t-3)/6,0,1),drift=1+.07*Math.sin(t*.37)+.045*Math.sin(t*.91+1),wander=1+.012*Math.sin(t*.23)+.008*Math.sin(t*.61+2);
    if(engine&&!engine.paused){engine.playbackRate=clamp(engine.playbackRate*(1+(th>0?.13:.11)*th)*wander,.7,1.5);engine.volume=clamp(engine.volume*settle*drift*(1+.45*Math.max(0,th)+.2*Math.min(0,th)),0,1)}
    if(wind&&!wind.paused)wind.volume=clamp(wind.volume*(1+.5*th),0,1)}
  const d=setupDrone();if(!d)return;
  let level=0,rate=soundPlus.rate;
  if(active){let best=0;
    for(const s of engineSources()){const near=clamp(1-Math.hypot(s.x-player.x,s.y-player.y)/600,0,1)*s.weight;if(!Number.isFinite(near))continue;level+=near;
      // Coming on sounds higher than going away; the four-engined bomber sits far below the fighters.
      if(near>best){best=near;rate=s.rate*(s.y<player.y-20?1.06:s.y>player.y+20?.92:1)}}
    level=Math.min(.28,level*.11)*(typeof film!=='undefined'?film.duck:1)}
  const step=Number.isFinite(dt)?clamp(dt,0,.1):0;if(!Number.isFinite(level))level=0;
  soundPlus.level+=(level-soundPlus.level)*Math.min(1,step*4);soundPlus.rate+=(rate-soundPlus.rate)*Math.min(1,step*3);
  if(!Number.isFinite(soundPlus.rate))soundPlus.rate=1;
  const m=d.media;
  if(soundPlus.level>.01&&active){m.volume=clamp(soundPlus.level,0,1);m.playbackRate=clamp(soundPlus.rate,.5,2);if(m.paused){const p=m.play();if(p&&p.catch)p.catch(()=>{})}}
  else if(!m.paused)m.pause();
};
