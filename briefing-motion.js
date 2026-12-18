'use strict';
// Load animations only when their mission order card is actually shown.
// Narrated films carry their own mix with the briefing voice; the others are silent loops.
(()=>{
  const sources={1:'assets/gorlice-briefing-motion-v4.mp4',[STAGE_PRZEMYSL]:'assets/przemysl-briefing-motion-v2.mp4',2:'assets/san-briefing-motion-v2.mp4',[STAGE_LAWICA]:'assets/lawica-briefing-motion-v2.mp4',3:'assets/brody-briefing-motion-v2.mp4',[STAGE_LWOW]:'assets/lwow-briefing-motion-v2.mp4',[STAGE_WKRA]:'assets/wkra-briefing-motion-v2.mp4',[STAGE_NIEMEN]:'assets/niemen-briefing-motion-v2.mp4',[STAGE_KOMAROW]:'assets/komarow-briefing-motion-v2.mp4',[STAGE_BRZESKO]:'assets/brzesko-briefing-motion-v2.mp4',[STAGE_KRAKOW]:'assets/krakow-briefing-motion-v2.mp4',[STAGE_WARSZAWA]:'assets/warszawa-briefing-motion-v1.mp4',[STAGE_WESTERPLATTE]:'assets/westerplatte-briefing-motion-v1.mp4',[STAGE_HEL]:'assets/hel-briefing-motion-v1.mp4',[STAGE_RADOMSKO]:'assets/radomsko-briefing-motion-v1.mp4',[STAGE_WIZNA]:'assets/wizna-briefing-motion-v1.mp4',[STAGE_BZURA]:'assets/bzura-briefing-motion-v1.mp4',[STAGE_KRESY]:'assets/kresy-briefing-motion-v1.mp4',[STAGE_303A]:'assets/303-pierwszy-briefing-motion-v1.mp4',[STAGE_303B]:'assets/303-oslona-briefing-motion-v2.mp4',[STAGE_LONDYN]:'assets/londyn-briefing-motion-v2.mp4',[STAGE_DIEPPE]:'assets/dieppe-briefing-motion-v1.mp4',[STAGE_TUNIS]:'assets/tunezja-briefing-motion-v1.mp4',[STAGE_NORM]:'assets/normandia-briefing-motion-v1.mp4',[STAGE_V1]:'assets/v1-briefing-motion-v1.mp4',[STAGE_FAL]:'assets/falaise-briefing-motion-v1.mp4',[STAGE_WAW44]:'assets/warszawa44-briefing-motion-v1.mp4',[STAGE_DRESDEN]:'assets/drezno-briefing-motion-v1.mp4',[STAGE_LEGEND]:'assets/legenda-briefing-motion-v1.mp4',[STAGE_CZER]:'assets/czerniakow-briefing-motion-v1.mp4',[STAGE_MOS]:'assets/moskwa-briefing-motion-v1.mp4',[STAGE_STAL]:'assets/stalingrad-briefing-motion-v1.mp4',[STAGE_KURSK]:'assets/kursk-briefing-motion-v1.mp4',[STAGE_LENINO]:'assets/lenino-briefing-motion-v1.mp4',[STAGE_STUD]:'assets/studzianki-briefing-motion-v1.mp4',[STAGE_WOLF]:'assets/wilczy-szaniec-briefing-motion-v1.mp4',[STAGE_RIESE]:'assets/riese-briefing-motion-v1.mp4',[STAGE_GOLD]:'assets/zloty-pociag-briefing-motion-v1.mp4'};
  let video=null,session=null,loadedStage=null;
  const FILM_PATIENCE=3.5,FILM_FADE=.6;
  const failed=new Set();
  const reduced=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  const active=()=>typeof briefing!=='undefined'&&briefing&&sources[briefing.n]&&briefing.page===0&&state==='play'&&!paused;
  const stop=()=>{if(video&&!video.paused)video.pause()};
  // A film that is done with lets go of its decoder: a paused <video> keeps its frames and buffers, and over a
  // campaign of eleven briefings they piled up until the game itself stuttered.
  const release=()=>{if(!video)return;const v=video;video=null;loadedStage=null;session=null;v.pause();if(v.removeAttribute){v.removeAttribute('src');try{v.load()}catch(e){}}};
  // Narrated films: the second at which the voice starts inside the film's own mix.
  const narrated={1:2,[STAGE_PRZEMYSL]:2,2:2,[STAGE_LAWICA]:2,3:2,[STAGE_LWOW]:2,[STAGE_WKRA]:2,[STAGE_KOMAROW]:2,[STAGE_NIEMEN]:2,[STAGE_KRAKOW]:2,[STAGE_WARSZAWA]:2,[STAGE_WESTERPLATTE]:2,[STAGE_HEL]:2,[STAGE_RADOMSKO]:1,[STAGE_BRZESKO]:2,[STAGE_WIZNA]:2,[STAGE_BZURA]:1.5,[STAGE_KRESY]:1.5,[STAGE_303A]:1,[STAGE_303B]:2,[STAGE_LONDYN]:2,[STAGE_DIEPPE]:2,[STAGE_TUNIS]:2,[STAGE_NORM]:2,[STAGE_V1]:2,[STAGE_FAL]:2,[STAGE_WAW44]:2,[STAGE_DRESDEN]:2,[STAGE_LEGEND]:2,[STAGE_CZER]:1.3,[STAGE_MOS]:2,[STAGE_STAL]:2,[STAGE_KURSK]:1.6,[STAGE_LENINO]:2,[STAGE_STUD]:2,[STAGE_WOLF]:2,[STAGE_RIESE]:2,[STAGE_GOLD]:2};
  const voiced=n=>n!=null&&n in narrated;
  const cinematic=()=>!reduced&&briefing&&voiced(briefing.n)&&!failed.has(briefing.n)&&briefing.page===0;
  const audible=()=>typeof muted!=='undefined'&&!muted&&!musicMuted;
  function playClip(n){
    const current=video;
    current.play()?.catch(error=>{
      if(current!==video||!voiced(n)||!active()||document.hidden||error.name==='AbortError')return;
      // Use the ordinary illustrated briefing if the browser blocks audio playback.
      failed.add(n);current.pause();
    });
  }
  if(typeof tickBriefSound==='function'){
    const ordinary=tickBriefSound;
    tickBriefSound=function(dt){
      if(!cinematic())return ordinary(dt);
      if(briefSound.bed){briefSound.bed.pause();briefSound.bedLevel=0}
      if(typeof stopRadio==='function')stopRadio();
      if(!active()||document.hidden||loadedStage!==briefing.n||session!==briefing){stopVoice();return}
      video.muted=!audible();
      // With music disabled, use only the separate narration at the same timecode.
      const offset=video.currentTime-narrated[briefing.n];
      if(muted||!musicMuted||offset<0||video.ended||video.paused){stopVoice();return}
      if(briefSound.voiceFor!==briefing){
        stopVoice();briefSound.voiceFor=briefing;
        briefSound.voice=new Audio(voiceUrl(BRIEF_VOICES[briefing.n]));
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
      if(video&&(typeof briefing==='undefined'||!briefing))release();
      else if(!active()||loadedStage!==briefing.n||document.hidden)stop();
      else if(voiced(loadedStage))video.muted=!audible();
    };
  }
  if(typeof endBrief==='function'){
    const advance=endBrief;
    endBrief=function(all){
      const changed=advance(all);
      if(changed){release();stopVoice()}
      return changed;
    };
  }
  const originalArt=drawMissionIllustration;
  drawMissionIllustration=function(n,r){
    const fallback=originalArt(n,r);
    if(!sources[n]||!active()||document.hidden||reduced||failed.has(n))return fallback;
    if(!video||loadedStage!==n){
      release();loadedStage=n;
      video=document.createElement('video');
      video.muted=true;video.defaultMuted=true;video.playsInline=true;video.loop=!voiced(n)&&n!==STAGE_KOMAROW&&n!==STAGE_KRAKOW;
      video.setAttribute('playsinline','');video.preload='auto';
      const current=video;
      video.addEventListener('error',()=>{failed.add(n);current.pause()});
      video.src=sources[n];
    }
    // The title scene of a mission (intro.js) covers the briefing: the film only loads until it is over.
    if(typeof intro!=='undefined'&&intro)return fallback;
    if(session!==briefing){
      session=briefing;video.currentTime=0;
      video.muted=!voiced(n)||!audible();playClip(n);
    }else if(video.paused&&!video.ended&&!document.hidden){
      video.muted=!voiced(n)||!audible();playClip(n);
    }
    // While the film loads the frame stays dark and the film fades in: no still picture jumping to another shot.
    // On a slow connection the illustration steps in after a while, and the film then dissolves over it.
    if(briefing.filmWait==null)briefing.filmWait=briefing.age;
    const ready=video.readyState>=2&&video.videoWidth>0;
    if(!ready&&briefing.filmAt==null&&briefing.age-briefing.filmWait>FILM_PATIENCE)briefing.filmStill=true;
    if(ready&&briefing.filmAt==null)briefing.filmAt=briefing.age;
    const shown=briefing.filmAt==null?0:clamp((briefing.age-briefing.filmAt)/FILM_FADE,0,1);
    if(!briefing.filmStill&&shown<1){ctx.save();ctx.fillStyle='#0b1611';ctx.fillRect(r.x,r.y,r.w,r.h);ctx.restore()}
    if(!ready)return briefing.filmStill?fallback:true;
    const k=Math.max(r.w/video.videoWidth,r.h/video.videoHeight),w=r.w/k,h=r.h/k;
    ctx.save();ctx.globalAlpha*=shown;ctx.drawImage(video,(video.videoWidth-w)/2,(video.videoHeight-h)/2,w,h,r.x,r.y,r.w,r.h);ctx.restore();
    // A narrated film, once over, dims and lets the start button call the player.
    if(voiced(n)&&video.ended){
      if(briefing.filmEnd==null)briefing.filmEnd=briefing.age;
      const k=clamp((briefing.age-briefing.filmEnd)/1.2,0,1);
      ctx.save();ctx.fillStyle='rgba(8,14,11,'+(.62*k)+')';ctx.fillRect(r.x,r.y,r.w,r.h);ctx.restore();
    }
    return true;
  };
  const originalUpdate=update;
  update=function(dt){originalUpdate(dt);if(!active()||document.hidden)stop()};
  document.addEventListener('visibilitychange',()=>{if(document.hidden){stop();if(voiced(loadedStage))stopVoice()}});
})();
