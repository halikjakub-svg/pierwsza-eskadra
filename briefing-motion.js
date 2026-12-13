'use strict';
// Load silent animations only when their mission order card is actually shown.
// Existing briefing narration and the start button remain in control.
(()=>{
  const sources={1:'assets/gorlice-briefing-motion-v2.mp4',[STAGE_PRZEMYSL]:'assets/przemysl-briefing-motion-v1.mp4',2:'assets/san-briefing-motion-v1.mp4',[STAGE_LAWICA]:'assets/lawica-briefing-motion-v1.mp4',3:'assets/brody-briefing-motion-v1.mp4',[STAGE_LWOW]:'assets/lwow-briefing-motion-v1.mp4',[STAGE_WKRA]:'assets/wkra-briefing-motion-v1.mp4',[STAGE_NIEMEN]:'assets/niemen-briefing-motion-v1.mp4',[STAGE_KOMAROW]:'assets/komarow-briefing-motion-v1.mp4',[STAGE_BRZESKO]:'assets/brzesko-briefing-motion-v1.mp4',[STAGE_KRAKOW]:'assets/krakow-briefing-motion-v1.mp4'};
  let video=null,session=null,loadedStage=null;
  const failed=new Set();
  const reduced=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  const active=()=>typeof briefing!=='undefined'&&briefing&&sources[briefing.n]&&briefing.page===0&&state==='play'&&!paused;
  const stop=()=>{if(video&&!video.paused)video.pause()};
  const originalArt=drawMissionIllustration;
  drawMissionIllustration=function(n,r){
    const fallback=originalArt(n,r);
    if(!sources[n]||!active()||reduced||failed.has(n))return fallback;
    if(!video||loadedStage!==n){
      stop();loadedStage=n;
      video=document.createElement('video');
      video.muted=true;video.defaultMuted=true;video.playsInline=true;video.loop=n!==STAGE_KOMAROW&&n!==STAGE_KRAKOW;
      video.setAttribute('playsinline','');video.preload='auto';
      const current=video;
      video.addEventListener('error',()=>{failed.add(n);current.pause()});
      video.src=sources[n];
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
