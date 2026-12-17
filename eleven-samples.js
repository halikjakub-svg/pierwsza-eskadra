'use strict';
// HTML audio supports downloaded game assets when index.html is opened via file://.
// Existing procedural sound remains the fallback if a sample cannot load/play.
const sampleAudio={enabled:true,tracks:{},pools:{},playing:new Set(),failed:new Set(),blocked:new Set(),errors:{}};
const sampleFiles={engine:'engine-loop-v2.wav',wind:'wind-loop.wav',gun:'machinegun.wav',explosion:'explosion.wav',artillery:'artillery-loop.wav',bomb:'bomb-release.wav',whistle:'bomb-whistle.wav'};
if(typeof Audio!=='undefined')for(const [id,file]of Object.entries(sampleFiles)){
  const media=new Audio('assets/audio/'+file);media.preload='auto';media.volume=0;
  media.loop=['engine','wind','artillery'].includes(id);sampleAudio.tracks[id]=media;
  media.addEventListener('error',()=>{sampleAudio.failed.add(id);sampleAudio.errors[id]='Błąd pliku '+(media.error?.code||'');updateAudioStatus()});
  media.addEventListener('canplay',updateAudioStatus);
  media.addEventListener('playing',updateAudioStatus);
}
function sampleAvailable(id){const media=sampleAudio.tracks[id];return sampleAudio.enabled&&media&&!sampleAudio.failed.has(id)&&media.readyState>=2}
function playSample(id,volume=.2,rate=1){
  if(muted||paused||state!=='play'||!sampleAvailable(id)||sampleAudio.blocked.has(id))return false;
  const pool=sampleAudio.pools[id]??=[];let media=pool.find(m=>m.paused||m.ended);
  // This asset is one discharge plus a decay tail, not a complete burst.
  // Short overlapping tails are needed for automatic fire.
  if(!media){if(pool.length>=(id==='explosion'?6:id==='gun'?6:3))return true;media=sampleAudio.tracks[id].cloneNode();pool.push(media)}
  try{media.currentTime=0;media.volume=clamp(volume/Math.sqrt(1+sampleAudio.playing.size*.2),0,1);media.playbackRate=rate;sampleAudio.playing.add(media);media.onended=()=>sampleAudio.playing.delete(media);const promise=media.play();promise?.catch(error=>{sampleAudio.playing.delete(media);samplePlayError(id,error)});return true}catch{return false}
}
function silenceSamples(){for(const media of Object.values(sampleAudio.tracks))media.pause();for(const media of sampleAudio.playing){media.pause();media.currentTime=0}sampleAudio.playing.clear()}
// Apply mute immediately to every sound layer, including an already playing radio call.
function setGameMuted(value){
  muted=!!value;
  if(muted){
    silenceSamples();
    if(typeof welcomeAudio!=='undefined')welcomeAudio.track?.pause();
    if(battleAudio.ready){const g=battleAudio.master.gain,now=battleAudio.context.currentTime;g.cancelScheduledValues(now);g.setValueAtTime(0,now)}
    if(typeof warTrack!=='undefined'&&warTrack)warTrack.pause();
    if(typeof soundPlus!=='undefined'&&soundPlus.drone)soundPlus.drone.media.pause();
    if(typeof stopVoice==='function')stopVoice();
    if(typeof briefSound!=='undefined'&&briefSound.bed){briefSound.bed.pause();briefSound.bedLevel=0}
    if(typeof stopRadio==='function')stopRadio();
    if(typeof document.querySelectorAll==='function')document.querySelectorAll('audio').forEach(m=>m.pause());
  }
  updateAudioStatus();if(typeof musicStatus==='function')musicStatus();
}
const syntheticSound=sound,syntheticBlast=blastSound,sampleTick=arcadeTick;
let gunAudioClock=0;
function gunRound(){if(playSample('gun',.30,1))return;syntheticSound(210,.035,'triangle',.015)}
sound=function(freq,dur=.08,type='square',vol=.025){
  // Visual feedback replaces arcade pickup melodies and warning beeps.
  if(freq>=260||freq===120||freq===90)return;
  if(freq>=180&&freq<260&&dur<.06){if(gunAudioClock<=0){gunRound();gunAudioClock=.105}return}
  // Avoid the cinematic descending whistle on hand-dropped bombs.
  if(freq===100)return;
  syntheticSound(freq,dur,type,vol);
};
blastSound=function(x=300,strength=1){if(!playSample('explosion',.34*strength,1))syntheticBlast(x,strength)};
arcadeTick=function(dt){sampleTick(dt);const active=sampleAudio.enabled&&state==='play'&&!paused&&!muted&&!document.hidden;
  gunAudioClock=Math.max(0,gunAudioClock-dt);
  const firing=active&&(keys[' ']||pointer)&&(typeof finale==='undefined'||!finale)&&!(typeof gunsCold==='function'&&gunsCold());
  if(firing&&gunAudioClock<=0){gunRound();gunAudioClock=.105}
  if(!firing)gunAudioClock=0;
  const moving=keys.w||keys.a||keys.s||keys.d||keys.arrowup||keys.arrowdown||keys.arrowleft||keys.arrowright||pointer;
  for(const [id,level]of [['engine',.42],['wind',moving?.085:.065],['artillery',t>=36?.065:.035]]){
    const media=sampleAudio.tracks[id];if(!media)continue;
    if(active&&sampleAvailable(id)&&!sampleAudio.blocked.has(id)){media.volume=level;if(id==='engine')media.playbackRate=1;if(media.paused)media.play()?.catch(error=>samplePlayError(id,error))}else media.pause();
  }
  if(battleAudio.ready&&active&&sampleAvailable('engine')&&!sampleAudio.tracks.engine.paused){audioParam(battleAudio.engineBus.gain,0,.2);audioParam(battleAudio.pulseDepth.gain,0,.1)}
  if(!active&&sampleAudio.playing.size)silenceSamples();
  updateAudioStatus();
};
addEventListener('blur',silenceSamples);
document.addEventListener('visibilitychange',()=>{if(document.hidden)silenceSamples()});
// Start playback in the same trusted user gesture that starts the credit/game.
function samplePlayError(id,error){if(error?.name==='AbortError')return;if(error?.name==='NotAllowedError')sampleAudio.blocked.add(id);else sampleAudio.failed.add(id);sampleAudio.errors[id]=error?.name||'Błąd odtwarzania';updateAudioStatus()}
function updateAudioStatus(){const el=document.querySelector('#audio-state');if(!el)return;const ready=Object.keys(sampleFiles).filter(sampleAvailable).length;const engine=sampleAudio.tracks.engine;let text='Nagrania: '+ready+'/'+Object.keys(sampleFiles).length+' plików gotowych';
  if(muted)text+=' · wyciszone';else if(sampleAudio.failed.size)text+=' · błąd: '+[...sampleAudio.failed].join(', ');else if(sampleAudio.blocked.size)text+=' · kliknij WŁĄCZ DŹWIĘK';else if(engine&&!engine.paused&&engine.currentTime>0)text+=' · silnik odtwarzany';
  if(el.textContent!==text)el.textContent=text;
}
function unlockSamples(){sampleAudio.blocked.clear();for(const id of [...sampleAudio.failed]){const media=sampleAudio.tracks[id];if(media?.error){media.load();sampleAudio.failed.delete(id)}}if(battleAudio.ready&&battleAudio.context.state==='suspended')battleAudio.context.resume().catch(()=>{});if(state==='play'&&!paused)arcadeTick(0);updateAudioStatus()}
addEventListener('keydown',unlockSamples);
canvas.addEventListener('pointerdown',unlockSamples);
document.querySelector('#start')?.addEventListener('click',unlockSamples);
document.querySelector('#enable-audio')?.addEventListener('click',()=>{setGameMuted(false);unlockSamples();const preview=document.querySelector('#engine-preview');if(state!=='play'&&preview){preview.volume=.5;preview.play().catch(()=>{});}updateAudioStatus()});
