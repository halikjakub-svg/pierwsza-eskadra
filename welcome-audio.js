'use strict';
// One quiet musical introduction on the landing page. Browser autoplay may require a gesture.
const welcomeAudio={track:null,pending:false,needsGesture:false,finished:false};
if(typeof Audio!=='undefined'){
  welcomeAudio.track=new Audio('assets/audio/brief-bed.mp3');
  welcomeAudio.track.preload='auto';welcomeAudio.track.loop=false;welcomeAudio.track.volume=.22;
  welcomeAudio.track.addEventListener('ended',()=>{welcomeAudio.finished=true;syncWelcomeAudio()});
}
function welcomeMusicOn(){return typeof document!=='undefined'&&!document.hidden&&(typeof document.hasFocus!=='function'||document.hasFocus())&&deskMode()&&onMenu()&&deskTab==='welcome'&&!muted&&!musicMuted}
function syncWelcomeAudio(gesture=false){
  const a=welcomeAudio,m=a.track,on=welcomeMusicOn();if(!m)return;
  const button=typeof document.querySelector==='function'?document.querySelector('[data-welcome-audio]'):null;
  if(button)button.hidden=!(on&&a.needsGesture&&!a.finished);
  if(!on){m.pause();return}
  if(a.finished||a.pending||!m.paused||a.needsGesture&&!gesture)return;
  a.pending=true;
  Promise.resolve(m.play()).then(()=>{a.pending=false;a.needsGesture=false;if(!welcomeMusicOn())m.pause();if(button)button.hidden=true}).catch(error=>{
    a.pending=false;a.needsGesture=error?.name==='NotAllowedError';
    if(!a.needsGesture)a.finished=true;
    if(button)button.hidden=!(welcomeMusicOn()&&a.needsGesture);
  });
}
const welcomeMusicTick=arcadeTick;
arcadeTick=function(dt){welcomeMusicTick(dt);syncWelcomeAudio()};
if(typeof document!=='undefined'&&typeof document.addEventListener==='function'){
  document.addEventListener('pointerdown',()=>syncWelcomeAudio(true));
  document.addEventListener('keydown',()=>syncWelcomeAudio(true));
  document.addEventListener('visibilitychange',()=>syncWelcomeAudio());
}
addEventListener('blur',()=>welcomeAudio.track?.pause());
addEventListener('focus',()=>syncWelcomeAudio());
