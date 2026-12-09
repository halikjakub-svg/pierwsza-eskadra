const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const pending=[],events={},docEvents={};let contexts=0,oscillators=0;
const parameter=()=>({value:0,setValueAtTime(v){this.value=v},exponentialRampToValueAtTime(v){this.value=v},setTargetAtTime(v){this.value=v}});
function node(){return {gain:parameter(),frequency:parameter(),Q:parameter(),pan:parameter(),playbackRate:parameter(),threshold:parameter(),knee:parameter(),ratio:parameter(),attack:parameter(),release:parameter(),connect(){},disconnect(){},start(){},stop(){pending.push(this)}}}
class AC{constructor(){contexts++;this.currentTime=1;this.sampleRate=24000;this.state='running';this.destination=node()}createGain(){return node()}createDynamicsCompressor(){return node()}createOscillator(){oscillators++;return node()}createBiquadFilter(){return node()}createBufferSource(){return node()}createStereoPanner(){return node()}createBuffer(ch,n){return {getChannelData:()=>new Float32Array(n)}}resume(){return Promise.resolve()}}
const s={window:{AudioContext:AC},document:{hidden:false,addEventListener:(k,fn)=>docEvents[k]=fn},addEventListener:(k,fn)=>events[k]=fn,Math,assert,console};
vm.createContext(s);vm.runInContext(`let muted=false,audio,state='play',paused=false,t=0,player={x:300},keys={},pointer=false,rapid=0;const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));function sound(){}function burst(){}function arcadeTick(){}`,s);
vm.runInContext(fs.readFileSync(__dirname+'/battle-audio.js','utf8'),s);
vm.runInContext(`
assert.equal(setupBattleAudio(),true);setupBattleAudio();sound(1100,.15);sound(210,.035);blastSound(50);arcadeTick(.016);assert.equal(battleAudio.engineBus.gain.value,.68);assert.ok(battleAudio.voices>0);
paused=true;arcadeTick(.016);assert.equal(battleAudio.engineBus.gain.value,0);assert.equal(battleAudio.pulseDepth.gain.value,0);paused=false;
muted=true;arcadeTick(.016);assert.equal(battleAudio.master.gain.value,0);const before=battleAudio.voices;sound(220,.035);assert.equal(battleAudio.voices,before);muted=false;
for(let i=0;i<100;i++)blastSound(i*6);assert.ok(battleAudio.voices<=32);
`,s);
assert.equal(contexts,1);const originalOscillators=oscillators;
while(pending.length)pending.shift().onended?.();
vm.runInContext(`assert.equal(battleAudio.voices,0);for(let i=0;i<120;i++)arcadeTick(1/60);assert.equal(battleAudio.master.gain.value,.65);`,s);
assert.equal(oscillators,originalOscillators);events.blur();docEvents.visibilitychange();
console.log('PASS: single audio context, engine lifecycle, pause, mute, 32-voice cap and voice cleanup');
class AudioMock{constructor(src){this.src=src;this.paused=true;this.ended=false;this.readyState=2;this.volume=0;this.currentTime=0}addEventListener(){}cloneNode(){return new AudioMock(this.src)}play(){this.paused=false;return Promise.resolve()}pause(){this.paused=true}}
s.Audio=AudioMock;s.document.querySelector=()=>null;s.canvas={addEventListener(){}};
vm.runInContext(fs.readFileSync(__dirname+'/eleven-samples.js','utf8'),s);
vm.runInContext(`
arcadeTick(.016);assert.equal(sampleAudio.tracks.engine.paused,false);assert.equal(sampleAudio.tracks.wind.paused,false);assert.equal(sampleAudio.tracks.artillery.paused,false);assert.equal(battleAudio.engineBus.gain.value,0);
sound(210,.035);assert.equal(sampleAudio.pools.gun.length,1);blastSound(300);assert.equal(sampleAudio.pools.explosion.length,1);muted=true;arcadeTick(.016);assert.equal(sampleAudio.tracks.engine.paused,true);assert.equal(sampleAudio.playing.size,0);
muted=false;arcadeTick(.016);assert.equal(sampleAudio.tracks.engine.paused,false);paused=true;arcadeTick(.016);assert.equal(sampleAudio.tracks.engine.paused,true);paused=false;
sampleAudio.failed.add('gun');const v=battleAudio.voices;sound(210,.035);assert.ok(battleAudio.voices>v);sampleAudio.failed.delete('gun');
for(let i=0;i<20;i++)sound(210,.035);assert.ok(sampleAudio.pools.gun.length<=6);silenceSamples();assert.equal(sampleAudio.playing.size,0);
`,s);
for(const file of ['engine-loop.wav','wind-loop.wav','machinegun.wav','explosion.wav','artillery-loop.wav','bomb-release.wav']){const b=fs.readFileSync(__dirname+'/assets/audio/'+file);assert.equal(b.toString('ascii',0,4),'RIFF');assert.equal(b.toString('ascii',8,12),'WAVE');assert.ok(b.length>1000)}
console.log('PASS: six WAV assets, loop playback, mute/pause, sample pool limit and synthesis fallback');
vm.runInContext(`const realGunRound=gunRound;let rounds=0;gunRound=()=>rounds++;keys[' ']=true;gunAudioClock=0;for(let i=0;i<60;i++)arcadeTick(1/60);assert.ok(rounds>=8&&rounds<=10);keys[' ']=false;const stopped=rounds;for(let i=0;i<20;i++)arcadeTick(1/60);assert.equal(rounds,stopped);keys[' ']=true;paused=true;arcadeTick(.2);assert.equal(rounds,stopped);keys[' ']=false;paused=false;gunRound=realGunRound;`,s);
console.log('PASS: sustained automatic cadence, trigger release and pause');
vm.runInContext(fs.readFileSync(__dirname+'/war-music.js','utf8'),s);
vm.runInContext(`paused=false;muted=false;arcadeTick(.016);assert.equal(musicMuted,true);assert.equal(warTrack.paused,true);toggleWarMusic();const voicesBefore=battleAudio.voices;sound(800,.16);sound(120,.6);sound(100,.16);assert.equal(battleAudio.voices,voicesBefore);`,s);
vm.runInContext(`paused=false;muted=false;arcadeTick(.016);assert.equal(warTrack.paused,false);assert.ok(warTrack.volume>0);toggleWarMusic();assert.equal(warTrack.paused,true);toggleWarMusic();assert.equal(warTrack.paused,false);muted=true;arcadeTick(.016);assert.equal(warTrack.paused,true);muted=false;paused=true;arcadeTick(.016);assert.equal(warTrack.paused,true);`,s);
const music=fs.readFileSync(__dirname+'/assets/audio/war-rhythm.wav');assert.equal(music.toString('ascii',0,4),'RIFF');assert.ok(music.length>1000000);
console.log('PASS: instrumental WAV, separate music toggle, master mute and pause');
