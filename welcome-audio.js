'use strict';
// One quiet musical introduction on the landing page. Browser autoplay may require a gesture.
const welcomeAudio={track:null,pending:false,needsGesture:true,finished:false};
if(typeof Audio!=='undefined'){
  welcomeAudio.track=new Audio('assets/audio/brief-bed.mp3');
  welcomeAudio.track.preload='auto';welcomeAudio.track.loop=false;welcomeAudio.track.volume=.22;
  welcomeAudio.track.addEventListener('ended',()=>{welcomeAudio.finished=true;syncWelcomeAudio()});
}
function welcomeMusicOn(){return typeof document!=='undefined'&&!document.querySelector('#eskadra-film[open]')&&!document.hidden&&(typeof document.hasFocus!=='function'||document.hasFocus())&&deskMode()&&onMenu()&&deskTab==='welcome'&&!muted&&!musicMuted}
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
  document.addEventListener('click',e=>{if(e.target.closest('[data-welcome-audio]'))syncWelcomeAudio(true)});

  document.addEventListener('visibilitychange',()=>syncWelcomeAudio());
}
addEventListener('blur',()=>welcomeAudio.track?.pause());
addEventListener('focus',()=>syncWelcomeAudio());

// Both menus recreate their contents when progress changes. Keep one muted video across renders.
if(typeof MutationObserver!=='undefined'&&document.body){
  const film=document.createElement('dialog');
  film.id='eskadra-film';
  film.setAttribute('aria-label','Zwiastun Pierwszej Eskadry');
  film.innerHTML='<button autofocus aria-label="Zamknij zwiastun">Zamknij ×</button><video controls playsinline></video><p hidden>Nie udało się odtworzyć zwiastuna.</p>';
  document.body.append(film);
  const playerVideo=film.querySelector('video'),bg=document.createElement('video');
  bg.className='flight-reel';bg.defaultMuted=bg.muted=bg.loop=bg.playsInline=true;
  bg.setAttribute('aria-hidden','true');bg.tabIndex=-1;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let stopped=false,host=null;
  const slow=()=>navigator.connection?.saveData||['slow-2g','2g','3g'].includes(navigator.connection?.effectiveType);
  function resume(){
    if(!host||film.open||document.hidden||stopped||slow()||reduced.matches){bg.pause();return}
    const path=host.matches('.hero')?'assets/cinema-waw-768.mp4':'assets/cinema-waw-1280.mp4';
    if(bg.getAttribute('src')!==path){bg.classList.remove('ready');bg.src=path}
    bg.play().catch(()=>{if(bg.paused)bg.classList.remove('ready')});
  }
  bg.onplaying=()=>bg.classList.add('ready');
  bg.onerror=()=>bg.classList.remove('ready');
  function mount(){
    const next=document.querySelector('body.dmenu #dhome .welcome,#mhome.on .hero');
    if(next===host)return;
    host=next;
    if(!host){bg.pause();if(film.open)film.close();return}
    const desktop=host.matches('.welcome');
    host.prepend(bg);
    if(desktop){
      host.querySelector('.welcome-caption')?.remove();
      const kicker=host.querySelector('.welcome-kicker');
      kicker.insertAdjacentHTML('afterbegin',EMBLEM);
    }
    const bar=document.createElement('div');
    bar.className='film-bar';
    bar.innerHTML='<button class="watch"><span aria-hidden="true">▶</span> Zwiastun <small>1:34</small></button><button class="motion" aria-label="Wstrzymaj tło">Ⅱ</button>';
    host.append(bar);
    const toggle=bar.querySelector('.motion');
    function label(){
      toggle.hidden=reduced.matches||slow()||!!bg.error;
      toggle.textContent=stopped?'▶':'Ⅱ';
      toggle.setAttribute('aria-label',stopped?'Odtwórz tło':'Wstrzymaj tło');
    }
    label();
    toggle.onclick=e=>{e.stopPropagation();stopped=!stopped;label();resume()};
    bar.querySelector('.watch').onclick=e=>{
      e.stopPropagation();bg.pause();welcomeAudio.track?.pause();
      film.querySelector('p').hidden=true;
      film.showModal();
      playerVideo.src='assets/zwiadowcy-trailer-v1.mp4';
      playerVideo.muted=muted;
      playerVideo.play().catch(()=>{});
    };
    resume();
  }
  playerVideo.onerror=()=>{if(film.open)film.querySelector('p').hidden=false};
  film.onclick=e=>{if(e.target===film||e.target.closest('button'))film.close()};
  film.onclose=()=>{playerVideo.pause();playerVideo.removeAttribute('src');playerVideo.load();resume();syncWelcomeAudio()};
  for(const name of ['keydown','keyup'])window.addEventListener(name,e=>{
    if(film.open)e.stopImmediatePropagation();
  },true);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)playerVideo.pause();resume()});
  reduced.addEventListener?.('change',()=>{host?.querySelector('.motion')?.toggleAttribute('hidden',reduced.matches||slow());resume()});
  const observer=new MutationObserver(mount);
  observer.observe(document.body,{attributes:true,attributeFilter:['class']});
  for(const root of document.querySelectorAll('#dhome,#mhome'))observer.observe(root,{childList:true,attributes:true,attributeFilter:['class']});
  mount();
}
