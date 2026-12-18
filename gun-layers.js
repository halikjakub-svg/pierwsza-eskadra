'use strict';
// The player's gun sounds different with help: wingmen add two quieter guns, left and right, a moment
// later; MOC 2–3 adds a lower, muffled thump under each round. Loaded after every campaign file,
// so it wraps whichever gunRound the campaign uses (Kraków 1939 has its own heavier one).
const gunLayers={buffer:null,loading:false,count:0};
function gunLayersLoad(){
  if(gunLayers.buffer||gunLayers.loading||!battleAudio.ready||typeof fetch!=='function')return;
  gunLayers.loading=true;
  fetch('assets/audio/machinegun.wav').then(r=>r.arrayBuffer()).then(data=>battleAudio.context.decodeAudioData(data))
    .then(buffer=>{gunLayers.buffer=buffer}).catch(()=>{});
}
function gunLayerVoice({rate=1,volume=.2,pan=0,delay=0,lowpass=0}){
  const b=battleAudio;if(b.voices>=b.limit-6)return;
  const ac=b.context,now=ac.currentTime+delay,src=ac.createBufferSource(),gain=ac.createGain();
  src.buffer=gunLayers.buffer;src.playbackRate.value=rate;gain.gain.value=volume;
  let node=src,filter=null,panner=null;
  if(lowpass){filter=ac.createBiquadFilter();filter.type='lowpass';filter.frequency.value=lowpass;filter.Q.value=.5;node.connect(filter);node=filter}
  node.connect(gain);
  if(pan&&ac.createStereoPanner){panner=ac.createStereoPanner();panner.pan.value=clamp(pan,-1,1);gain.connect(panner);panner.connect(b.master)}else gain.connect(b.master);
  b.voices++;src.onended=()=>{b.voices--;src.disconnect();filter?.disconnect();gain.disconnect();panner?.disconnect()};
  src.start(now);
}
const gunLayersBase=gunRound;
gunRound=function(){
  gunLayersBase();
  if(muted||paused||state!=='play'||!setupBattleAudio())return;
  gunLayersLoad();if(!gunLayers.buffer)return;
  const k=gunLayers.count++,power=typeof weaponPower==='number'?weaponPower:1;
  // MOC: the same round, lower and muffled, under the main one
  if(power>=2)gunLayerVoice({rate:.8*rand(.98,1.02),volume:power>=3?.5:.26,lowpass:600});
  // wingmen fire every other round, a beat late, from their side of the formation
  const wing=typeof wingAlive==='function'&&player?wingAlive():[];
  if(wing.length&&k%2===0)for(const [i,w] of wing.slice(0,2).entries()){
    const side=w.x<player.x?-1:1;
    gunLayerVoice({rate:(side<0?.93:1.07)*rand(.98,1.02),volume:.2,pan:side*.65,delay:(i?.061:.034)+rand(0,.012)});
  }
};
