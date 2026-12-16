// Short intro scenes before the three Dywizjon 303 briefings, on the computer only (desktop.js deskMode).
// Drawn in code from the game's own terrain and sprites: about five seconds, skipped with a key or a click.
const INTRO_LEN=5.2,INTRO_FADE=.6;
const introImg=src=>{if(typeof Image==='undefined')return {};const i=new Image();let started=false;i.load=()=>{if(!started){started=true;i.src=src}};return i};
const INTRO_ART={[STAGE_303A]:introImg('assets/hertford-1940-v1.jpg'),[STAGE_303B]:introImg('assets/kent-1940-v1.jpg'),[STAGE_LONDYN]:introImg('assets/london-1940-v1.jpg')};
const INTRO_TEXT={[STAGE_303A]:['DYWIZJON 303','NORTHOLT · 30 SIERPNIA 1940'],[STAGE_303B]:['DYWIZJON 303','NAD KENTEM · 6 WRZEŚNIA 1940'],[STAGE_LONDYN]:['DYWIZJON 303','NAD LONDYNEM · 15 WRZEŚNIA 1940']};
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
  if(introVideo&&(!intro||intro.video!==introVideo||intro.noFilm)){introVideo.pause();introVideo=null}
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
function introCloud(x,y,r,al){const g=ctx.createRadialGradient(x,y,0,x,y,r);if(!g||!g.addColorStop)return;g.addColorStop(0,`rgba(250,248,240,${al})`);g.addColorStop(1,'rgba(250,248,240,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()}
function introTracer(x,y,len,a,al){ctx.strokeStyle=`rgba(255,214,120,${al})`;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+Math.cos(a)*len,y+Math.sin(a)*len);ctx.stroke()}

// I: three Hurricanes roll down the grass at Northolt and climb away, their shadows falling behind.
function introNortholt(a){
  introGround(INTRO_ART[STAGE_303A],1-a*.12,1.15);introCloudShadows(a);
  for(let k=0;k<3;k++){const go=ease((a-.08-k*.12)/.8),x=150+k*150+(k-1)*go*40,y=H+120-go*(H+300)+k*70;
    const climb=ease((a-.3-k*.12)/.6),scale=2+climb*.9,sh=6+climb*60;introPlane('player',x,y,0,scale,sh)}
}
// II: over Kent the squadron dives on a vic of Dorniers; tracers, and the lead bomber starts to smoke.
function introKent(a){
  introGround(INTRO_ART[STAGE_303B],.9-a*.5,1.1);introCloudShadows(a*2);
  const bx=W*.62-a*60,by=170+a*40;
  for(const [dx,dy] of [[0,0],[-120,80],[120,80]])introPlane('do17',bx+dx,by+dy,Math.PI,1.5,40);
  if(a>.55){for(let i=0;i<6;i++){const s=(a-.55)*1.6+i*.08;introCloud(bx+Math.sin(i*7)*6,by-20+i*14+s*30,10+i*3,.35-i*.04)}}
  for(let k=0;k<3;k++){const d=ease(a*1.1),x=-140+k*130+d*(W*.5),y=H+120-k*90-d*(H*.6),rot=.5-d*.4;introPlane('player',x,y,rot,2.2,56);
    if(a>.35&&a<.8&&Math.sin(a*90+k)>0)introTracer(x+Math.sin(rot)*70,y-Math.cos(rot)*70,90,rot-Math.PI/2,.9)}
  introCloud(80+a*30,120,120,.25);introCloud(W-40,H-140-a*40,150,.2);
}
// III: noon over London; the bomber stream crosses the Thames and the Hurricanes climb into it.
function introLondon(a){
  const z=1.05+a*.12;ctx.save();ctx.translate(W/2,H/2);ctx.scale(z/1.05,z/1.05);ctx.translate(-W/2,-H/2);introGround(INTRO_ART[STAGE_LONDYN],.5,1.05);ctx.restore();
  for(let v=0;v<4;v++){const x=-200+v*210+a*200,y=110+(v%2)*120;for(const [dx,dy] of [[0,0],[-55,62],[55,62]])introPlane('do17',x+dx,y+dy,Math.PI/2,.95,50)}
  for(let k=0;k<3;k++){const c=ease((a-.15-k*.09)/.75),x=150+k*150,y=H+140-c*(H*.62)+k*40;introPlane('player',x,y,-.1+k*.08,1.9,70)}
  introCloud(W*.2,H*.42,170,.22);introCloud(W*.85,H*.2,140,.18);
}
const INTRO_SCENE={[STAGE_303A]:introNortholt,[STAGE_303B]:introKent,[STAGE_LONDYN]:introLondon};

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

// The intro comes before the briefing of these three missions, when it is played on the computer.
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

// Dieppe 1942 and Tunisia 1943 (west-1942.js): the Polish Wing over the Channel, the Fighting Team over the desert.
INTRO_ART[STAGE_DIEPPE]=introImg('assets/dieppe-1942-v1.jpg');INTRO_ART[STAGE_TUNIS]=introImg('assets/tunezja-1943-v1.jpg');
INTRO_TEXT[STAGE_DIEPPE]=['POLSKIE SKRZYDŁO','NAD DIEPPE · 19 SIERPNIA 1942'];INTRO_TEXT[STAGE_TUNIS]=['CYRK SKALSKIEGO','TUNEZJA · KWIECIEŃ 1943'];
// IV: low over the Channel towards the French coast; a vic of Dorniers crosses ahead and the Spitfires turn into it.
INTRO_SCENE[STAGE_DIEPPE]=function(a){
  introGround(INTRO_ART[STAGE_DIEPPE],.35-a*.35,1.1);
  for(let k=0;k<3;k++){const x=W+120-a*(W+360)+k*60,y=200+k*55;introPlane('do217',x,y,-Math.PI/2,1.3,60)}
  for(let k=0;k<3;k++){const d=ease((a-.05-k*.08)/.8),x=120+k*150+d*60,y=H+150-d*(H*.55)+k*50,rot=d*.45;introPlane('player',x,y,rot,1.9,70);
    if(a>.5&&a<.85&&Math.sin(a*80+k*2)>0)introTracer(x+Math.sin(rot)*60,y-Math.cos(rot)*60,90,rot-Math.PI/2,.9)}
  introCloud(W*.8,H*.3,150,.18);introCloud(W*.1,H*.75,130,.16);
};
// V: over the desert the Stukas tip into their dive while the Spitfires come down on them out of the sun.
INTRO_SCENE[STAGE_TUNIS]=function(a){
  introGround(INTRO_ART[STAGE_TUNIS],.8-a*.4,1.1);
  for(let k=0;k<3;k++){const dv=ease((a-.2-k*.1)/.7),x=180+k*120,y=140+k*30+dv*180;introPlane('ju87',x,y,Math.PI,1.4-dv*.45,60-dv*40)}
  for(let k=0;k<2;k++){const d=ease((a-.1-k*.1)/.8),x=-120+k*120+d*(W*.55),y=-140-k*70+d*(H*.55),rot=Math.PI*.75-d*.2;introPlane('player',x,y,rot,1.9,80)}
  ctx.fillStyle='rgba(255,230,170,.08)';ctx.fillRect(0,0,W,H);
};

// 1944 (west-1944.js): Mustangs over the bocage, a V-1 chase, Falaise, a Halifax over Warsaw at night.
INTRO_ART[STAGE_NORM]=introImg('assets/normandia-1944-v1.jpg');INTRO_ART[STAGE_V1]=introImg('assets/kent-1944-v1.jpg');INTRO_ART[STAGE_FAL]=introImg('assets/falaise-1944-v1.jpg');INTRO_ART[STAGE_WAW44]=introImg('assets/warszawa-1944-v1.jpg');
INTRO_TEXT[STAGE_NORM]=['NORMANDIA','315 DYWIZJON · CZERWIEC 1944'];INTRO_TEXT[STAGE_V1]=['POLOWANIE NA V-1','316 DYWIZJON · LIPIEC 1944'];
INTRO_TEXT[STAGE_FAL]=['FALAISE','NAD MACZUGĄ · 20 SIERPNIA 1944'];INTRO_TEXT[STAGE_WAW44]=['ZRZUTY DLA WARSZAWY','1586 ESKADRA · SIERPIEŃ 1944'];
// VI: a pair of Mustangs dives along a road in the bocage
INTRO_SCENE[STAGE_NORM]=function(a){
  introGround(INTRO_ART[STAGE_NORM],.3-a*.3,1.15);
  for(let k=0;k<2;k++){const d=ease((a-.05-k*.1)/.85),x=W*.3+k*110+d*40,y=H+160-d*(H*.7)+k*70;introPlane('player',x,y,-.08,2-d*.3,90-d*40);
    if(a>.45&&a<.8&&Math.sin(a*90+k)>0)introTracer(x,y-70,120,-Math.PI/2-.05,.9)}
};
// VII: a V-1 flame racing across, a Mustang sliding up beside it
INTRO_SCENE[STAGE_V1]=function(a){
  introGround(INTRO_ART[STAGE_V1],.4-a*.4,1.1);
  const vx=W*.45,vy=-120+a*(H+120)*.6;introPlane('v1',vx,vy,Math.PI,2.2,70);
  ctx.save();ctx.globalAlpha=.7+.3*Math.sin(a*120);ctx.fillStyle='#ffb347';ctx.beginPath();ctx.ellipse(vx,vy-62,7,16,0,0,7);ctx.fill();ctx.restore();
  const d=ease((a-.15)/.8);introPlane('player',vx+90+(1-d)*140,vy+40+(1-d)*260,Math.PI-.05*d,1.9,80);
  introCloud(W*.15,H*.35,140,.15);
};
// VIII: smoke over the pocket, Mustangs over the hill
INTRO_SCENE[STAGE_FAL]=function(a){
  introGround(INTRO_ART[STAGE_FAL],.55-a*.35,1.1);
  for(let i=0;i<5;i++){const s=(a*.6+i*.2)%1;ctx.fillStyle=`rgba(40,36,32,${.35*(1-s)})`;ctx.beginPath();ctx.arc(120+i*90+s*30,H*.45-s*120,20+s*40,0,7);ctx.fill()}
  for(let k=0;k<3;k++){const d=ease((a-.1-k*.08)/.8),x=-100+d*(W*.7)+k*60,y=H*.8-d*H*.5+k*40;introPlane('player',x,y,Math.PI*.35,1.7,80)}
};
// IX: night, a Halifax low over the burning city, searchlights sweeping
INTRO_SCENE[STAGE_WAW44]=function(a){
  introGround(INTRO_ART[STAGE_WAW44],.5-a*.3,1.1);
  for(let i=0;i<3;i++){const x=80+i*220,ang=-Math.PI/2+Math.sin(a*2+i*2)*.5;const g=ctx.createLinearGradient(x,H,x+Math.cos(ang)*H,H+Math.sin(ang)*H);if(g){g.addColorStop(0,'rgba(230,240,255,.3)');g.addColorStop(1,'rgba(230,240,255,0)');ctx.fillStyle=g}
    ctx.beginPath();ctx.moveTo(x,H);ctx.lineTo(x+Math.cos(ang-.06)*H*1.2,H+Math.sin(ang-.06)*H*1.2);ctx.lineTo(x+Math.cos(ang+.06)*H*1.2,H+Math.sin(ang+.06)*H*1.2);ctx.closePath();ctx.fill()}
  const d=ease(a/.95);introPlane('halifax',W*.5,H+200-d*(H*.75),0,1.4,60);
  if(a>.6){const k=(a-.6)/.4;ctx.fillStyle='rgba(235,235,225,.9)';ctx.beginPath();ctx.arc(W*.5-30,H*.55+k*80,10*(1-k*.3),Math.PI,0);ctx.fill()}
};
// X: night over Saxony, a Lancaster in the stream, flares falling ahead
INTRO_ART[STAGE_DRESDEN]=introImg('assets/drezno-1945-v1.jpg');INTRO_ART[STAGE_LEGEND]=introImg('assets/antarktyda-legenda-v1.jpg');
INTRO_TEXT[STAGE_DRESDEN]=['DREZNO','300 DYWIZJON · 13/14 LUTEGO 1945'];INTRO_TEXT[STAGE_LEGEND]=['LEGENDA','ANTARKTYDA · MISJA BONUSOWA'];
INTRO_SCENE[STAGE_DRESDEN]=function(a){
  introGround(INTRO_ART[STAGE_DRESDEN],.55-a*.35,1.1);
  for(let i=0;i<6;i++){const s=(a*1.3+i*.17)%1,x=150+i*55,y=H*.2+s*H*.3;ctx.fillStyle=i%2?'rgba(125,255,138,.8)':'rgba(255,106,90,.8)';ctx.beginPath();ctx.arc(x,y,3,0,7);ctx.fill();ctx.fillStyle=i%2?'rgba(125,255,138,.12)':'rgba(255,106,90,.12)';ctx.beginPath();ctx.arc(x,y,14,0,7);ctx.fill()}
  for(let k=0;k<3;k++){const d=ease((a-k*.1)/.9);introPlane('lancaster',W*(.3+k*.22),H+180+k*60-d*(H*.7),0,1.2-k*.2,60)}
};
// the legend: lights over the ice, a conning tower among the floes
INTRO_SCENE[STAGE_LEGEND]=function(a){
  introGround(INTRO_ART[STAGE_LEGEND],.6-a*.4,1.1);
  if(a>.25){const k=Math.min(1,(a-.25)/.4),b=bakedFor('uboot');if(b)drawBaked(b,W*.62,H*.42,.2,{scale:1,shadow:false,alpha:k})}
  for(let i=0;i<3;i++){const x=W*(.3+i*.2)+Math.sin(a*6+i)*30,y=H*(.3+i*.08)+Math.cos(a*5+i)*20;ctx.fillStyle=i%2?'rgba(159,230,255,.85)':'rgba(255,179,92,.85)';ctx.beginPath();ctx.arc(x,y,7,0,7);ctx.fill();ctx.fillStyle='rgba(255,255,255,.12)';ctx.beginPath();ctx.arc(x,y,24,0,7);ctx.fill()}
  const d=ease(a/.95);introPlane('player',W*.4,H+160-d*(H*.6),0,1.8,70);
};
// "Na Wschodzie": snow over the steppe, dust over Kursk, fog over the Mereya, smoke over Studzianki
INTRO_ART[STAGE_STAL]=introImg('assets/stalingrad-1943-v1.jpg');INTRO_ART[STAGE_KURSK]=introImg('assets/kursk-1943-v1.jpg');INTRO_ART[STAGE_LENINO]=introImg('assets/lenino-1943-v1.jpg');INTRO_ART[STAGE_STUD]=introImg('assets/studzianki-1944-v1.jpg');
INTRO_TEXT[STAGE_STAL]=['STALINGRAD','MOST POWIETRZNY · STYCZEŃ 1943'];INTRO_TEXT[STAGE_KURSK]=['KURSK','PROCHOROWKA · 12 LIPCA 1943'];
INTRO_TEXT[STAGE_LENINO]=['LENINO','1 DYWIZJA · 12 PAŹDZIERNIKA 1943'];INTRO_TEXT[STAGE_STUD]=['STUDZIANKI','1 BRYGADA PANCERNA · SIERPIEŃ 1944'];
INTRO_SCENE[STAGE_STAL]=function(a){
  introGround(INTRO_ART[STAGE_STAL],.6-a*.4,1.1);
  const d=ease(a/.9);introPlane('ju52',W*.55,H*.2+d*H*.2,0,1.1,90);introPlane('player',W*.5+Math.sin(a*3)*30,H+120-d*(H*.55),0,1.8,80);
  ctx.strokeStyle='rgba(255,255,255,.55)';ctx.lineWidth=1.3;for(let i=0;i<80;i++){const x=(i*97+a*900)%(W+40)-20,y=(i*53+a*1400)%H;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-8,y-14);ctx.stroke()}
};
INTRO_SCENE[STAGE_KURSK]=function(a){
  introGround(INTRO_ART[STAGE_KURSK],.55-a*.35,1.1);
  for(let i=0;i<6;i++){const s=(a*.7+i*.17)%1;ctx.fillStyle=`rgba(120,100,70,${.3*(1-s)})`;ctx.beginPath();ctx.arc(80+i*95+s*20,H*.35+s*60,18+s*40,0,7);ctx.fill()}
  for(let k=0;k<2;k++){const d=ease((a-k*.12)/.85);introPlane('player',W*(.35+k*.3),H+150-d*(H*.7)+k*50,0,1.7,70)}
};
INTRO_SCENE[STAGE_LENINO]=function(a){
  introGround(INTRO_ART[STAGE_LENINO],.5-a*.3,1.1);
  for(let i=0;i<5;i++){ctx.fillStyle=`rgba(225,230,225,${.22-.04*Math.abs(Math.sin(a*2+i))})`;ctx.beginPath();ctx.ellipse(W*(i/4)+Math.sin(a+i)*40,H*.5+i*20,180,46,0,0,7);ctx.fill()}
  const d=ease(a/.9);introPlane('player',-80+d*(W+160),H*.75-d*H*.35,Math.PI*.4,1.7,80);
};
INTRO_SCENE[STAGE_STUD]=function(a){
  introGround(INTRO_ART[STAGE_STUD],.5-a*.35,1.1);
  for(let i=0;i<4;i++){const s=(a*.8+i*.25)%1;ctx.fillStyle=`rgba(40,36,32,${.35*(1-s)})`;ctx.beginPath();ctx.arc(130+i*110,H*.4-s*120,16+s*36,0,7);ctx.fill()}
  for(let k=0;k<2;k++){const d=ease((a-k*.1)/.85);introPlane('player',W*(.4+k*.2),H+140-d*(H*.65)+k*60,0,1.7,70)}
};
// "Legendy Wschodu": snow over the bunkers, lights over the Owl Mountains, steam in the tunnel
INTRO_ART[STAGE_WOLF]=introImg('assets/wilczy-szaniec-1945-v1.jpg');INTRO_ART[STAGE_RIESE]=introImg('assets/riese-1945-v1.jpg');INTRO_ART[STAGE_GOLD]=introImg('assets/zloty-pociag-1945-v1.jpg');
INTRO_TEXT[STAGE_WOLF]=['WILCZY SZANIEC','★ LEGENDA · STYCZEŃ 1945'];INTRO_TEXT[STAGE_RIESE]=['RIESE','★ LEGENDA · GÓRY SOWIE 1945'];INTRO_TEXT[STAGE_GOLD]=['ZŁOTY POCIĄG','★ LEGENDA · WAŁBRZYCH 1945'];
INTRO_SCENE[STAGE_WOLF]=function(a){
  introGround(INTRO_ART[STAGE_WOLF],.6-a*.4,1.1);
  for(let i=0;i<3;i++){const s=(a*.9+i*.33)%1;ctx.fillStyle=`rgba(255,190,110,${.5*(1-s)})`;ctx.beginPath();ctx.arc(150+i*150,H*.45+i*40,10+s*50,0,7);ctx.fill()}
  const d=ease(a/.9);introPlane('player',W*.5,H+120-d*(H*.6),0,1.8,80);
  ctx.strokeStyle='rgba(255,255,255,.45)';ctx.lineWidth=1.2;for(let i=0;i<50;i++){const x=(i*97+a*500)%(W+40)-20,y=(i*53+a*900)%H;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-5,y-10);ctx.stroke()}
};
INTRO_SCENE[STAGE_RIESE]=function(a){
  introGround(INTRO_ART[STAGE_RIESE],.55-a*.35,1.1);
  for(let i=0;i<5;i++){const x=W*(.2+i*.15)+Math.sin(a*5+i)*40,y=H*(.3+.08*Math.sin(a*3+i*2));ctx.fillStyle='rgba(200,255,220,.25)';ctx.beginPath();ctx.arc(x,y,22,0,7);ctx.fill();ctx.fillStyle='rgba(235,255,240,.9)';ctx.beginPath();ctx.arc(x,y,6,0,7);ctx.fill()}
  const d=ease(a/.9);introPlane('player',W*.45,H+120-d*(H*.55),0,1.8,80);
};
INTRO_SCENE[STAGE_GOLD]=function(a){
  introGround(INTRO_ART[STAGE_GOLD],.6-a*.45,1.1);
  for(let i=0;i<6;i++){const s=(a*1.2+i/6)%1;ctx.fillStyle=`rgba(235,235,230,${.4*(1-s)})`;ctx.beginPath();ctx.arc(W*.54+s*30,H*.55-s*90,10+s*30,0,7);ctx.fill()}
  const d=ease(a/.9);introPlane('player',W*.3+d*W*.2,H+120-d*(H*.6),.1,1.8,80);
};
