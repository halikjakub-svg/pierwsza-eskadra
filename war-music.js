'use strict';
// Sound and music start enabled; the player can mute music with N or the settings.
let musicMuted=false,musicBlocked=false,musicError=false;
const warTrack=typeof Audio==='undefined'?null:new Audio('assets/audio/war-rhythm.wav');
if(warTrack){warTrack.preload='auto';warTrack.loop=true;warTrack.volume=0;warTrack.addEventListener('error',()=>{musicError=true;musicStatus()})}
const musicTick=arcadeTick;
function musicStatus(){const button=document.querySelector('#music-toggle');if(button){const text=musicError?'MUZYKA: NIEDOSTĘPNA':musicMuted?'MUZYKA: WYŁĄCZONA · N':muted?'MUZYKA: WYCISZONA · N':warTrack&&!warTrack.paused&&warTrack.currentTime>0?'MUZYKA: ODTWARZANIE · N':'MUZYKA: WŁĄCZONA · N';if(button.textContent!==text)button.textContent=text}}
arcadeTick=function(dt){musicTick(dt);if(!warTrack)return;const active=state==='play'&&!paused&&!muted&&!musicMuted&&!document.hidden;
  if(active&&!musicBlocked&&!musicError){const gunfire=(keys[' ']||pointer)&&fireClock>0;const level=t>=40?.075:.05;warTrack.volume=gunfire?level*.6:level;if(warTrack.paused)warTrack.play()?.catch(e=>{if(e?.name==='NotAllowedError')musicBlocked=true;else if(e?.name!=='AbortError')musicError=true;musicStatus()})}else warTrack.pause();musicStatus();
};
function musicGesture(){musicBlocked=false;if(state==='play'&&!paused)arcadeTick(0)}
function toggleWarMusic(){musicMuted=!musicMuted;if(musicMuted){warTrack?.pause();if(typeof briefSound!=='undefined'&&briefSound.bed){briefSound.bed.pause();briefSound.bedLevel=0}}musicGesture();musicStatus()}
addEventListener('keydown',e=>{if(e.key.toLowerCase()==='n'&&!e.repeat)toggleWarMusic();else musicGesture()});
canvas.addEventListener('pointerdown',musicGesture);
document.querySelector('#start')?.addEventListener('click',()=>{if(warTrack&&t<.1)warTrack.currentTime=0;musicGesture()});
document.querySelector('#music-toggle')?.addEventListener('click',toggleWarMusic);
addEventListener('blur',()=>warTrack?.pause());document.addEventListener('visibilitychange',()=>{if(document.hidden)warTrack?.pause()});
