'use strict';
// Load the silent animation only when Gorlice's order card is actually shown.
// Existing briefing narration and the start button remain in control.
(()=>{
  let video=null,session=null,failed=false;
  const reduced=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  const active=()=>typeof briefing!=='undefined'&&briefing&&briefing.n===1&&briefing.page===0&&state==='play'&&!paused;
  const stop=()=>{if(video&&!video.paused)video.pause()};
  const originalArt=drawMissionIllustration;
  drawMissionIllustration=function(n,r){
    const fallback=originalArt(n,r);
    if(n!==1||!active()||reduced||failed)return fallback;
    if(!video){
      video=document.createElement('video');
      video.muted=true;video.defaultMuted=true;video.playsInline=true;video.loop=true;
      video.setAttribute('playsinline','');video.preload='auto';
      video.addEventListener('error',()=>{failed=true;stop()});
      video.src='assets/gorlice-briefing-motion-v1.mp4';
    }
    if(session!==briefing){
      session=briefing;video.currentTime=0;
      const playing=video.play();if(playing&&playing.catch)playing.catch(()=>{});
    }else if(video.paused&&!video.ended&&!document.hidden){
      const playing=video.play();if(playing&&playing.catch)playing.catch(()=>{});
    }
    if(video.readyState<2||!video.videoWidth)return fallback;
    const k=Math.max(r.w/video.videoWidth,r.h/video.videoHeight),w=r.w/k,h=r.h/k;
    ctx.drawImage(video,(video.videoWidth-w)/2,(video.videoHeight-h)/2,w,h,r.x,r.y,r.w,r.h);
    return true;
  };
  const originalUpdate=update;
  update=function(dt){originalUpdate(dt);if(!active()||document.hidden)stop()};
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
})();
