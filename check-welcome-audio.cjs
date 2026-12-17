const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const source=fs.readFileSync(__dirname+'/welcome-audio.js','utf8');
const flush=()=>new Promise(resolve=>setImmediate(resolve));
function make(blocked=false){
  const button={hidden:true},s={Promise,deskTab:'welcome',muted:false,musicMuted:false,deskMode:()=>true,onMenu:()=>true,arcadeTick:()=>{},addEventListener:()=>{},document:{hidden:false,hasFocus:()=>true,querySelector:q=>q==='[data-welcome-audio]'?button:null,addEventListener:()=>{}}};
  s.Audio=class{constructor(){this.paused=true;this.plays=0;this.handlers={}}addEventListener(k,f){this.handlers[k]=f}pause(){this.paused=true}play(){this.plays++;if(blocked)return Promise.reject({name:'NotAllowedError'});this.paused=false;return Promise.resolve()}};
  vm.createContext(s);vm.runInContext(source,s);return {s,button,run:code=>vm.runInContext(code,s)};
}
(async()=>{
  // Browsers block sound before the first click, so the page offers a button instead of trying on its own.
  const t=make();t.run('arcadeTick(.016)');await flush();assert.equal(t.run('welcomeAudio.track.plays'),0,'no autoplay attempt on entry');
  assert.equal(t.button.hidden,false,'entry shows the music button');
  t.run('syncWelcomeAudio(true)');await flush();assert.equal(t.run('welcomeAudio.track.plays'),1,'the button starts the music');
  assert.equal(t.button.hidden,true,'the button hides once music plays');
  t.run('arcadeTick(.016)');assert.equal(t.run('welcomeAudio.track.plays'),1,'frames do not start extra players');
  t.run("deskTab='play';arcadeTick(.016)");assert.ok(t.run('welcomeAudio.track.paused'),'leaving the landing page stops the music');
  t.run("deskTab='welcome';muted=true;arcadeTick(.016)");assert.equal(t.run('welcomeAudio.track.plays'),1,'mute prevents restart');
  t.run('muted=false;musicMuted=true;arcadeTick(.016)');assert.equal(t.run('welcomeAudio.track.plays'),1,'music switch prevents restart');
  t.run('musicMuted=false;document.hasFocus=()=>false;arcadeTick(.016)');assert.equal(t.run('welcomeAudio.track.plays'),1,'background tab stays silent');
  t.run('document.hasFocus=()=>true;welcomeAudio.track.handlers.ended();arcadeTick(.016)');assert.equal(t.run('welcomeAudio.track.plays'),1,'intro only plays once');
  const b=make(true);b.run('syncWelcomeAudio(true)');await flush();assert.equal(b.button.hidden,false,'a blocked attempt keeps the enable button');
  b.run('arcadeTick(.016)');assert.equal(b.run('welcomeAudio.track.plays'),1,'does not repeatedly attempt blocked autoplay');
  b.run('syncWelcomeAudio(true)');await flush();assert.equal(b.run('welcomeAudio.track.plays'),2,'another gesture permits a fresh attempt');
  console.log('PASS: welcome music — button on entry, click starts it, leaving, mute, music toggle, background silence, no looping, autoplay fallback');
})().catch(error=>{console.error(error);process.exitCode=1});
