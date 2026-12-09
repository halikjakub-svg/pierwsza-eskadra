'use strict';
// Film-style mix on top of the recorded samples and the procedural voices.
// Works from file:// too: samples stay on HTML audio, the added layers are synthesized.
// Sound design only; nothing here is a period recording.
const film={duck:1,engineRate:1,lastImpact:0,sputter:0,cut:0,blastY:400,echo:false};
function filmPitch(media){media.preservesPitch=false;media.mozPreservesPitch=false;media.webkitPreservesPitch=false}

// Two soft slap-back echoes stand in for the valley slopes.
const filmSetup=setupBattleAudio;
setupBattleAudio=function(){
  const ok=filmSetup();
  if(ok&&!film.echo){film.echo=true;try{const ac=battleAudio.context;
    for(const [time,level,cut]of [[.31,.2,1100],[.74,.11,600]]){const delay=ac.createDelay(1),filter=ac.createBiquadFilter(),gain=ac.createGain();delay.delayTime.value=time;filter.type='lowpass';filter.frequency.value=cut;gain.gain.value=level;battleAudio.master.connect(delay);delay.connect(filter);filter.connect(gain);gain.connect(ac.destination)}
  }catch{}}
  return ok;
};

// Blasts: size and distance change pitch, level and arrival time; a sub-bass body,
// a rolling tail and falling debris are layered under the recording.
const filmBurst=burst;
burst=function(x,y,n=18){film.blastY=y;filmBurst(x,y,n)};
blastSound=function(x=300,strength=1){
  const far=player?clamp(Math.hypot(x-player.x,film.blastY-player.y)/700,0,1):.5,pan=clamp((x/600-.5)*1.5,-1,1),lag=far*.16,big=strength>=1;
  const rate=(big?.86:strength<=.4?1.22:1.02)*rand(.93,1.07);
  if(playSample('explosion',clamp(.55*strength*(1-.45*far),0,1),rate))for(const media of sampleAudio.pools.explosion||[])filmPitch(media);else syntheticBlast(x,strength);
  toneVoice(big?62:85,big?.9:.5,(big?.2:.11)*strength*(1-.4*far),pan,lag,26);
  noiseVoice({duration:big?1.6:.9,volume:.05*strength,frequency:220,pan:-pan*.5,delay:lag+.3,rate:.5});
  if(typeof groundBlast!=='undefined'&&groundBlast)for(let i=0;i<5;i++)noiseVoice({duration:.05,volume:.03,frequency:rand(2500,5000),kind:'highpass',pan:clamp(pan+rand(-.3,.3),-1,1),delay:lag+rand(.25,1)});
  if(big||(strength>=.7&&far<.3))film.duck=Math.min(film.duck,big?.35:.6);
};

// Gun: a little chest thump under each round of the recorded burst.
const filmSound=sound;
sound=function(freq,dur=.08,type='square',vol=.025){
  filmSound(freq,dur,type,vol);
  // Automatic gun cadence is handled by the shared sample scheduler.
};
// Rounds striking fabric and timber.
const filmSpark=hitSpark;
hitSpark=function(x,y){filmSpark(x,y);const now=performance.now();if(now-film.lastImpact>70){film.lastImpact=now;noiseVoice({duration:.035,volume:.035,frequency:rand(2600,4200),kind:'bandpass',pan:clamp((x/600-.5)*1.4,-1,1)})}};
const filmLoop=startLoop;
startLoop=function(){const before=evade;filmLoop();if(evade>before)noiseVoice({duration:1,volume:.09,frequency:900,kind:'bandpass',rate:.8})};

const filmUpdate=update;
update=function(dt){
  const shotsBefore=shots.length,hullBefore=hull,livesBefore=hp;filmUpdate(dt);
  // Taking a hit: dull impact, torn canvas, and the world drops away for a moment.
  if(hull<hullBefore||hp<livesBefore){noiseVoice({duration:.3,volume:.2,frequency:320,rate:.6});noiseVoice({duration:.09,volume:.1,frequency:3800,kind:'highpass'});toneVoice(95,.35,.12,0,0,38);film.duck=.3}
  if(state!=='play'||!player)return;
  // Near misses crack past the cockpit.
  for(const s of shots){if(s.whiz)continue;const dx=s.x-player.x,dy=s.y-player.y;if(Math.abs(dy)<26&&Math.abs(dx)<60&&Math.abs(dx)>15){s.whiz=true;noiseVoice({duration:.14,volume:.07,frequency:s.shell?1500:4200,kind:'bandpass',pan:clamp(dx/45,-1,1),rate:1.3})}}
  // Enemy aircraft passing abeam: falling prop wash.
  for(const e of foes){if(e.kind||e.passed||e.y<player.y)continue;e.passed=true;const dx=e.x-player.x;if(Math.abs(dx)<170)noiseVoice({duration:.7,volume:.07*(1-Math.abs(dx)/200),frequency:620,kind:'bandpass',pan:clamp(dx/150,-1,1),rate:.55})}
  if(shots.length>shotsBefore){const s=shots[shots.length-1],pan=clamp((s.x/600-.5)*1.4,-1,1);
    if(s.shell){toneVoice(88,.4,.1,pan,0,34);noiseVoice({duration:.5,volume:.07,frequency:420,pan,rate:.6})}
    else if(s.ground)for(const delay of [.075,.15])noiseVoice({duration:.06,volume:.035,frequency:2600,kind:'highpass',pan,delay});
    else if(s.battery)toneVoice(130,.12,.05,pan,0,60)}
};

// Continuous beds: engine note follows the stick, sputters when the airframe is
// nearly gone, and everything ducks under a close blast before swelling back.
const filmTick=arcadeTick;
arcadeTick=function(dt){
  filmTick(dt);film.duck+=(1-film.duck)*Math.min(1,dt*1.6);
  if(state!=='play'||paused||muted)return;
  const engine=sampleAudio.tracks.engine,wind=sampleAudio.tracks.wind,artillery=sampleAudio.tracks.artillery;
  if(engine&&!engine.paused){filmPitch(engine);
    let target=1+((keys.w||keys.arrowup?1:0)-(keys.s||keys.arrowdown?1:0))*.06+Math.abs(bank)*.02;
    if(evade>0){const k=1-evade/LOOP_TIME;target=1+.2*Math.sin(Math.PI*k)-.1*Math.sin(2*Math.PI*k)}
    film.engineRate+=(target-film.engineRate)*Math.min(1,dt*5);let rate=film.engineRate,level=.5;
    if(hull<=20){film.sputter-=dt;if(film.sputter<=0){film.sputter=rand(.25,.9);film.cut=rand(.05,.12)}if(film.cut>0){film.cut-=dt;level*=.35;rate*=.9}}
    engine.playbackRate=clamp(rate,.7,1.4);engine.volume=clamp(level*film.duck,0,1)}
  if(wind&&!wind.paused)wind.volume=clamp((.07+Math.abs(bank)*.03+(evade>0?.1:0))*film.duck,0,1);
  if(artillery&&!artillery.paused)artillery.volume=clamp((t>=36?.14:.08)*film.duck,0,1);
  if(typeof warTrack!=='undefined'&&warTrack&&!warTrack.paused)warTrack.volume=clamp(warTrack.volume*(.5+.5*film.duck),0,1);
};
