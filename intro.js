// The title scene that opens the campaign "Na Zachodzie": Northolt, before the first briefing, on the computer only
// (desktop.js deskMode). About five seconds, skipped with a key or a click. Every other mission goes straight to its
// briefing, which has a film of its own.
const INTRO_LEN=5.2,INTRO_FADE=.6;
const introImg=src=>{if(typeof Image==='undefined')return {};const i=new Image();let started=false;i.load=()=>{if(!started){started=true;i.src=src}};return i};
const INTRO_ART={[STAGE_303A]:introImg('assets/hertford-1940-v1.jpg')};
const INTRO_TEXT={[STAGE_303A]:['DYWIZJON 303','NORTHOLT · 30 SIERPNIA 1940']};
let intro=null;
const introOn=()=>!!(intro&&state==='play'&&!paused);
// A title scene can be a short film instead (3:3.44 crop, its own sound). The drawn scene stays as the fallback
// while the film loads for too long, cannot play, or the player asked for less motion.
const INTRO_FILM={[STAGE_303A]:'assets/303-northolt-intro-v1.mp4'},INTRO_FILM_WAIT=4;
let introVideo=null;
function introFilm(){
  if(!intro||intro.noFilm||!INTRO_FILM[intro.n]||typeof document==='undefined'||!document.createElement)return null;
  if(typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches){intro.noFilm=true;return null}
  if(intro.video)return intro.video;
  const v=document.createElement('video'),me=intro;if(!v||!v.play){intro.noFilm=true;return null}
  v.playsInline=true;v.preload='auto';v.muted=muted||musicMuted;v.addEventListener('error',()=>{me.noFilm=true});v.src=INTRO_FILM[intro.n];
  introVideo=intro.video=v;return v;
}
// Runs every frame: the film plays only while its title scene is on screen.
function introFilmSync(){
  if(introVideo&&(!intro||intro.video!==introVideo||intro.noFilm)){const v=introVideo;introVideo=null;v.pause();if(v.removeAttribute){v.removeAttribute('src');try{v.load()}catch(e){}}}
  if(introVideo&&!introOn()&&!introVideo.paused)introVideo.pause();
}
const ease=x=>x<0?0:x>1?1:x*x*(3-2*x);

// The terrain, filling the screen, scrolled (and in London slowly zoomed) by the camera.
function introGround(img,scroll,zoom){
  if(img&&img.load)img.load();
  if(!img||!img.complete||!img.naturalWidth){ctx.fillStyle='#24331f';ctx.fillRect(0,0,W,H);return}
  const k=W/img.naturalWidth*zoom,h=img.naturalHeight*k,y=Math.min(0,H-h)+scroll*(h-H);
  ctx.drawImage(img,(W-img.naturalWidth*k)/2,Math.min(0,Math.max(H-h,y)),img.naturalWidth*k,h);
  ctx.fillStyle='rgba(18,28,30,.42)';ctx.fillRect(0,0,W,H);ctx.fillStyle='rgba(190,205,215,.12)';ctx.fillRect(0,0,W,H);
}
function introPlane(key,x,y,rot,scale,shadow){const b=bakedFor(key);if(!b)return;drawBaked(b,x,y,rot,{scale,shadow:[shadow*.6,shadow],prop:key==='do17'?0:9*scale});drawBaked(b,x,y,rot,{scale,shadow:false,alpha:.35})}
function introCloudShadows(a){ctx.fillStyle='rgba(10,20,12,.16)';for(let i=0;i<4;i++){const x=(i*230+a*120)%(W+300)-150,y=90+i*190;ctx.beginPath();ctx.ellipse(x,y,140,46,.3,0,Math.PI*2);ctx.fill()}}
// I: three Hurricanes roll down the grass at Northolt and climb away, their shadows falling behind.
function introNortholt(a){
  introGround(INTRO_ART[STAGE_303A],1-a*.12,1.15);introCloudShadows(a);
  for(let k=0;k<3;k++){const go=ease((a-.08-k*.12)/.8),x=150+k*150+(k-1)*go*40,y=H+120-go*(H+300)+k*70;
    const climb=ease((a-.3-k*.12)/.6),scale=2+climb*.9,sh=6+climb*60;introPlane('player',x,y,0,scale,sh)}
}
const INTRO_SCENE={[STAGE_303A]:introNortholt};

function drawIntro(){
  const a=Math.min(1,intro.age/INTRO_LEN),n=intro.n;ctx.save();ctx.textAlign='center';
  const film=introFilm(),shown=film&&film.readyState>=2&&film.videoWidth;
  if(shown){const vh=H-112,k=Math.max(W/film.videoWidth,vh/film.videoHeight),sw=W/k,sh=vh/k;ctx.drawImage(film,(film.videoWidth-sw)/2,(film.videoHeight-sh)/2,sw,sh,0,56,W,vh);
    const g=ctx.createLinearGradient(0,H-260,0,H-56);if(g&&g.addColorStop){g.addColorStop(0,'rgba(8,12,10,0)');g.addColorStop(1,'rgba(8,12,10,.72)');ctx.fillStyle=g;ctx.fillRect(0,H-260,W,204)}}
  else if(film){ctx.fillStyle='#050605';ctx.fillRect(0,0,W,H)}
  else INTRO_SCENE[n](a);
  // a warm film grade, cinema bars and the title
  if(!film){ctx.fillStyle='rgba(60,40,10,.12)';ctx.fillRect(0,0,W,H)}
  const bar=56;ctx.fillStyle='#050605';ctx.fillRect(0,0,W,bar);ctx.fillRect(0,H-bar,W,bar);
  const ta=clamp(Math.min((intro.age-.7)/.6,(INTRO_LEN-.4-intro.age)/.6),0,1),[t1,t2]=INTRO_TEXT[n];
  if(ta>0){ctx.globalAlpha=ta;ctx.fillStyle='#e8d29c';ctx.font='bold 34px Georgia';ctx.fillText(t1,W/2,H-bar-58);ctx.fillStyle='#d9d4c4';ctx.font='13px monospace';ctx.fillText(t2,W/2,H-bar-32);ctx.globalAlpha=1}
  ctx.fillStyle='rgba(220,210,180,.55)';ctx.font='11px monospace';ctx.fillText('SPACJA — POMIŃ',W/2,H-bar/2+4);
  const f=clamp(Math.max(1-intro.age/INTRO_FADE,(intro.age-(INTRO_LEN-INTRO_FADE))/INTRO_FADE),0,1);if(f>0){ctx.fillStyle=`rgba(0,0,0,${f})`;ctx.fillRect(0,0,W,H)}
  ctx.restore();
}
function endIntro(){if(!intro)return false;intro=null;keys[' ']=false;introFilmSync();return true}

// The title scene comes before the briefing.
const introStartStage=startStage;
startStage=function(n){introStartStage(n);intro=INTRO_SCENE[n]&&briefing&&deskMode()?{n,age:0}:null};
const introStart=start;
start=function(){introStart();if(!intro&&briefing&&INTRO_SCENE[stage]&&deskMode()&&briefing.age===0)intro={n:stage,age:0}};
const introUpdate=update;
update=function(dt){
  if(introOn()){const film=introFilm();if(film){
    film.muted=muted||musicMuted;
    if(film.paused&&!film.ended&&film.readyState>=2){const me=intro;const p=film.play();if(p&&p.catch)p.catch(err=>{if(err.name!=='AbortError')me.noFilm=true})}
    if(film.currentTime>0)intro.age=film.ended?INTRO_LEN:Math.min(film.currentTime,INTRO_LEN);
    else{intro.wait=(intro.wait||0)+dt;if(intro.wait>INTRO_FILM_WAIT)intro.noFilm=true}
    if(intro.age>=INTRO_LEN)intro=null;introFilmSync();return;
  }}
  introFilmSync();
  if(introOn()){const image=INTRO_ART[intro.n];if(image&&image.load)image.load();if(image&&image.complete===false)return;intro.age+=dt;if(intro.age>=INTRO_LEN)intro=null;return}if(state!=='play')intro=null;introUpdate(dt)};
const introDraw=draw;
draw=function(){introFilmSync();introDraw();if(introOn())drawIntro()};
const introPointer=canvas.onpointerdown;
canvas.onpointerdown=e=>{if(introOn()){endIntro();return}introPointer&&introPointer(e)};
if(typeof addEventListener!=='undefined')addEventListener('keydown',e=>{if(introOn()&&!e.repeat&&(e.key===' '||e.key==='Enter'||e.key==='Escape')){e.stopImmediatePropagation();endIntro()}},true);
