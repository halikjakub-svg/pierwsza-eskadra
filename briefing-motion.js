'use strict';
// Load animations only when their mission order card is actually shown.
// Gorlice has its own mix. Other films are silent.
(()=>{
  const sources={1:'assets/gorlice-briefing-motion-v4.mp4',[STAGE_PRZEMYSL]:'assets/przemysl-briefing-motion-v1.mp4',2:'assets/san-briefing-motion-v1.mp4',[STAGE_LAWICA]:'assets/lawica-briefing-motion-v1.mp4',3:'assets/brody-briefing-motion-v1.mp4',[STAGE_LWOW]:'assets/lwow-briefing-motion-v1.mp4',[STAGE_WKRA]:'assets/wkra-briefing-motion-v1.mp4',[STAGE_NIEMEN]:'assets/niemen-briefing-motion-v1.mp4',[STAGE_KOMAROW]:'assets/komarow-briefing-motion-v1.mp4',[STAGE_BRZESKO]:'assets/brzesko-briefing-motion-v1.mp4',[STAGE_KRAKOW]:'assets/krakow-briefing-motion-v1.mp4'};
  let video=null,session=null,loadedStage=null;
  const failed=new Set();
  const reduced=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  const active=()=>typeof briefing!=='undefined'&&briefing&&sources[briefing.n]&&briefing.page===0&&state==='play'&&!paused;
  const stop=()=>{if(video&&!video.paused)video.pause()};
  const cinematic=()=>!reduced&&!failed.has(1)&&briefing?.n===1&&briefing.page===0;
  // Where the narration starts inside the Gorlice film's own mix.
  const VOICE_START=2;
  const audible=()=>typeof muted!=='undefined'&&!muted&&!musicMuted;
  function playClip(n){
    const current=video;
    current.play()?.catch(error=>{
      if(current!==video||n!==1||!active()||document.hidden||error.name==='AbortError')return;
      // Use the ordinary illustrated briefing if the browser blocks audio playback.
      failed.add(1);current.pause();
    });
  }
  if(typeof tickBriefSound==='function'){
    const ordinary=tickBriefSound;
    tickBriefSound=function(dt){
      if(!cinematic())return ordinary(dt);
      if(briefSound.bed){briefSound.bed.pause();briefSound.bedLevel=0}
      if(typeof stopRadio==='function')stopRadio();
      if(!active()||document.hidden||loadedStage!==1||session!==briefing){stopVoice();return}
      video.muted=!audible();
      // With music disabled, use only the separate narration at the same timecode.
      const offset=video.currentTime-VOICE_START;
      if(muted||!musicMuted||offset<0||video.ended||video.paused){stopVoice();return}
      if(briefSound.voiceFor!==briefing){
        stopVoice();briefSound.voiceFor=briefing;
        briefSound.voice=new Audio(voiceUrl(BRIEF_VOICES[1]));
      }
      const voice=briefSound.voice;
      if(offset>=voice.duration)return;
      if(Math.abs(voice.currentTime-offset)>.25)voice.currentTime=offset;
      if(voice.paused&&!voice.ended)voice.play().catch(()=>{});
    };
  }
  if(typeof arcadeTick==='function'){
    const tick=arcadeTick;
    arcadeTick=function(dt){
      tick(dt);
      if(!active()||loadedStage!==briefing.n||document.hidden)stop();
      else if(loadedStage===1)video.muted=!audible();
    };
  }
  if(typeof endBrief==='function'){
    const advance=endBrief;
    endBrief=function(all){
      const changed=advance(all);
      if(changed){stop();stopVoice()}
      return changed;
    };
  }
  const originalArt=drawMissionIllustration;
  drawMissionIllustration=function(n,r){
    const fallback=originalArt(n,r);
    if(!sources[n]||!active()||document.hidden||reduced||failed.has(n))return fallback;
    if(!video||loadedStage!==n){
      stop();loadedStage=n;
      video=document.createElement('video');
      video.muted=true;video.defaultMuted=true;video.playsInline=true;video.loop=n!==1&&n!==STAGE_KOMAROW&&n!==STAGE_KRAKOW;
      video.setAttribute('playsinline','');video.preload='auto';
      const current=video;
      video.addEventListener('error',()=>{failed.add(n);current.pause()});
      video.src=sources[n];
    }
    if(session!==briefing){
      session=briefing;video.currentTime=0;
      video.muted=n!==1||!audible();playClip(n);
    }else if(video.paused&&!video.ended&&!document.hidden){
      video.muted=n!==1||!audible();playClip(n);
    }
    if(video.readyState<2||!video.videoWidth)return fallback;
    const k=Math.max(r.w/video.videoWidth,r.h/video.videoHeight),w=r.w/k,h=r.h/k;
    ctx.drawImage(video,(video.videoWidth-w)/2,(video.videoHeight-h)/2,w,h,r.x,r.y,r.w,r.h);
    // Gorlice: once the film is over, dim it and let the start button call the player.
    if(n===1&&video.ended){
      if(briefing.filmEnd==null)briefing.filmEnd=briefing.age;
      const k=clamp((briefing.age-briefing.filmEnd)/1.2,0,1);
      ctx.save();ctx.fillStyle='rgba(8,14,11,'+(.62*k)+')';ctx.fillRect(r.x,r.y,r.w,r.h);ctx.restore();
    }
    return true;
  };
  const originalUpdate=update;
  update=function(dt){originalUpdate(dt);if(!active()||document.hidden)stop()};
  document.addEventListener('visibilitychange',()=>{if(document.hidden){stop();if(loadedStage===1)stopVoice()}});
})();
