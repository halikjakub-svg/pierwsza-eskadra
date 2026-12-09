'use strict';
// Original procedural effects: piston engine, airflow, weapon cracks and blast tails.
// These are synthesized sound designs, not recordings of an actual Albatros.
const battleAudio={ready:false,failed:false,context:null,voices:0,limit:32,engine:[],nextRumble:7,lastTime:-1};
function audioParam(param,value,time){param.setTargetAtTime(value,battleAudio.context.currentTime,time)}
function setupBattleAudio(){
  if(battleAudio.failed)return false;
  if(battleAudio.ready){if(battleAudio.context.state==='suspended')battleAudio.context.resume().catch(()=>{});return true}
  try{
    const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return false;
    const ac=audio??new AC();audio=ac;battleAudio.context=ac;
    const master=ac.createGain(),compressor=ac.createDynamicsCompressor();master.gain.value=muted?0:.65;
    compressor.threshold.value=-17;compressor.knee.value=20;compressor.ratio.value=5;compressor.attack.value=.004;compressor.release.value=.19;
    master.connect(compressor);compressor.connect(ac.destination);battleAudio.master=master;
    const engineBus=ac.createGain();engineBus.gain.value=0;engineBus.connect(master);battleAudio.engineBus=engineBus;
    const noise=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate),samples=noise.getChannelData(0);let brown=0;
    for(let i=0;i<samples.length;i++){brown=(brown+Math.random()*.04-.02)/1.02;samples[i]=brown*3+(Math.random()*2-1)*.25}battleAudio.noise=noise;
    for(const [hz,gain,type]of [[46,.14,'sawtooth'],[92,.045,'triangle'],[138,.018,'triangle']]){
      const osc=ac.createOscillator(),filter=ac.createBiquadFilter(),amp=ac.createGain();osc.type=type;osc.frequency.value=hz;filter.type='lowpass';filter.frequency.value=540;amp.gain.value=gain;osc.connect(filter);filter.connect(amp);amp.connect(engineBus);osc.start();battleAudio.engine.push({osc,hz});
    }
    const pulse=ac.createOscillator(),pulseDepth=ac.createGain();pulse.type='sine';pulse.frequency.value=23;pulseDepth.gain.value=.028;pulse.connect(pulseDepth);pulseDepth.connect(engineBus.gain);pulse.start();battleAudio.pulse=pulse;battleAudio.pulseDepth=pulseDepth;
    const wind=ac.createBufferSource(),windFilter=ac.createBiquadFilter(),windGain=ac.createGain();wind.buffer=noise;wind.loop=true;windFilter.type='bandpass';windFilter.frequency.value=850;windFilter.Q.value=.4;windGain.gain.value=.025;wind.connect(windFilter);windFilter.connect(windGain);windGain.connect(engineBus);wind.start();battleAudio.wind=windGain;
    battleAudio.ready=true;if(ac.state==='suspended')ac.resume().catch(()=>{});return true;
  }catch{battleAudio.failed=true;return false}
}
function noiseVoice({duration=.2,volume=.1,frequency=900,kind='lowpass',pan=0,delay=0,rate=1}={}){
  if(muted||!setupBattleAudio()||battleAudio.voices>=battleAudio.limit)return;
  const b=battleAudio,ac=b.context,now=ac.currentTime+delay,source=ac.createBufferSource(),filter=ac.createBiquadFilter(),gain=ac.createGain();
  source.buffer=b.noise;source.playbackRate.value=rate;filter.type=kind;filter.frequency.setValueAtTime(frequency,now);filter.frequency.exponentialRampToValueAtTime(Math.max(60,frequency*.22),now+duration);filter.Q.value=.7;
  gain.gain.setValueAtTime(.0001,now);gain.gain.exponentialRampToValueAtTime(volume,now+.004);gain.gain.exponentialRampToValueAtTime(.0001,now+duration);
  source.connect(filter);filter.connect(gain);let panner=null;if(ac.createStereoPanner){panner=ac.createStereoPanner();panner.pan.value=clamp(pan,-1,1);gain.connect(panner);panner.connect(b.master)}else gain.connect(b.master);
  b.voices++;source.onended=()=>{b.voices--;source.disconnect();filter.disconnect();gain.disconnect();panner?.disconnect()};source.start(now,Math.random()*.8);source.stop(now+duration+.02);
}
function toneVoice(hz,duration,volume=.04,pan=0,delay=0,endHz=hz){
  if(muted||!setupBattleAudio()||battleAudio.voices>=battleAudio.limit)return;
  const b=battleAudio,ac=b.context,now=ac.currentTime+delay,osc=ac.createOscillator(),gain=ac.createGain();osc.type='sine';osc.frequency.setValueAtTime(hz,now);osc.frequency.exponentialRampToValueAtTime(Math.max(20,endHz),now+duration);gain.gain.setValueAtTime(volume,now);gain.gain.exponentialRampToValueAtTime(.0001,now+duration);osc.connect(gain);
  let p=null;if(ac.createStereoPanner){p=ac.createStereoPanner();p.pan.value=pan;gain.connect(p);p.connect(b.master)}else gain.connect(b.master);
  b.voices++;osc.onended=()=>{b.voices--;osc.disconnect();gain.disconnect();p?.disconnect()};osc.start(now);osc.stop(now+duration+.02);
}
function blastSound(x=300,strength=1){const pan=(x/600-.5)*1.5;noiseVoice({duration:.11,volume:.22*strength,frequency:2700,pan});noiseVoice({duration:.65,volume:.18*strength,frequency:350,pan,delay:.025,rate:.7});toneVoice(100,.48,.12*strength,pan,0,29);noiseVoice({duration:.45,volume:.045*strength,frequency:750,pan:-pan*.3,delay:.14});}
sound=function(freq,dur=.08,type='square',vol=.025){
  if(muted||!setupBattleAudio())return;
  if(freq>=180&&freq<260&&dur<.06){const pan=player?(player.x/600-.5)*.8:0;noiseVoice({duration:.055,volume:.1,frequency:3600,kind:'highpass',pan});toneVoice(160,.045,.035,pan,0,60);noiseVoice({duration:.12,volume:.022,frequency:1400,pan,delay:.04});return}
  if(freq===65)return; // Positional burst() supplies the blast once.
  if(freq===100){noiseVoice({duration:.4,volume:.055,frequency:1900,kind:'bandpass'});toneVoice(340,.4,.025,0,0,90);return}
  if(freq>=650){for(let i=0;i<3;i++)toneVoice(freq*Math.pow(1.25,i),.14,.035,0,i*.055);return}
  if(freq===120){toneVoice(110,.45,.065);toneVoice(165,.4,.045,0,.2);return}
  if(freq===90){noiseVoice({duration:.7,volume:.08,frequency:900});toneVoice(140,.7,.07,0,0,35);return}
  toneVoice(freq,Math.max(dur,.12),Math.min(vol,.07));
};
const soundBurst=burst;
burst=function(x,y,n=18){soundBurst(x,y,n);blastSound(x,n>=40?1.1:n<=8?.4:.7)};
const soundArcadeTick=arcadeTick;
arcadeTick=function(dt){soundArcadeTick(dt);const b=battleAudio;if(!b.ready)return;const active=state==='play'&&!paused&&!document.hidden;
  audioParam(b.master.gain,muted?0:.65,.04);audioParam(b.engineBus.gain,active?.68:0,.14);audioParam(b.pulseDepth.gain,active?.028:0,.08);
  const moving=keys.w||keys.a||keys.s||keys.d||keys.arrowup||keys.arrowdown||keys.arrowleft||keys.arrowright||pointer;
  for(const v of b.engine)audioParam(v.osc.frequency,v.hz*(1+(moving?.045:0)+Math.sin(t*1.6)*.008),.16);
  audioParam(b.wind.gain,moving?.045:.025,.25);
  if(t<b.lastTime)b.nextRumble=5;b.lastTime=t;
  const recordedArtillery=typeof sampleAudio!=='undefined'&&sampleAvailable('artillery')&&!sampleAudio.tracks.artillery.paused;
  if(active&&t>b.nextRumble&&!recordedArtillery){noiseVoice({duration:1.4,volume:.045,frequency:160,pan:Math.sin(t)*.85,rate:.6});b.nextRumble=t+8+Math.random()*6}
};
addEventListener('blur',()=>{if(battleAudio.ready){audioParam(battleAudio.engineBus.gain,0,.04);audioParam(battleAudio.pulseDepth.gain,0,.04)}});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&battleAudio.ready){audioParam(battleAudio.engineBus.gain,0,.04);audioParam(battleAudio.pulseDepth.gain,0,.04)}});
