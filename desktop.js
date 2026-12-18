'use strict';
// The game on a computer, after the user's sketch (01 WYBÓR MISJI, 02 ROZGRYWKA). Pages in the
// DOM around the 600 x 800 game, which itself is unchanged.
// - A bar on top: the emblem and the name, GRAJ / KAMPANIE / REKORDY, sound and settings.
// - GRAJ, the mission page: campaigns on the left (and the pilot's rank), the chosen campaign's
//   missions in the middle as points on a dotted route over the campaign's painting (done, next,
//   closed), the chosen mission's card on the right: its ground, aim, aircraft, length,
//   ROZPOCZNIJ LOT (the campaign from that mission) and TRENING (that mission alone); under it the
//   campaign's progress and the best score.
// - KAMPANIE: the three campaigns large. REKORDY: every campaign's five best and the pilot's rank.
// - In flight: the game in the middle; on the left the mission (emblem, name, date), the stage of
//   the flight (patrol, aim, way home), lives as hearts, the campaign's progress; on the right the
//   keys, and cards for bombs, the dodge (with the dodge's time as a ring) and rockets.
//   The keyboard strip under the game gives way to the stage of the flight.
// - A tab pressed in flight pauses and asks before leaving. Esc pauses, as P does.
// Phones and narrow windows keep their own page (mobile-home.js). Loaded after phone-view.js.
const D_ICON={
  snd:'<svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
  mute:'<svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 9l5 6m0-6-5 6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
  check:'<svg viewBox="0 0 24 24"><path d="M6 12.5l4 4 8-9" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  cup:ICON.cup,gear:ICON.gear,lock:ICON.lock,clock:ICON.clock,plane:ICON.plane,shield:ICON.shield,map:ICON.map,
  life:'<svg viewBox="0 0 24 24"><path d="M12 2.2c.9 0 1.4 1 1.4 2.4v5.2l8.4 3.6v2.1l-8.4-1.9v4.6l2.6 2v1.6L12 20.8l-4 1v-1.6l2.6-2v-4.6l-8.4 1.9v-2.1l8.4-3.6V4.6c0-1.4.5-2.4 1.4-2.4z" fill="currentColor"/></svg>',
  heart:'<svg viewBox="0 0 24 24"><path d="M12 20.5S3 14.6 3 8.7A4.7 4.7 0 0 1 12 6.6a4.7 4.7 0 0 1 9 2.1c0 5.9-9 11.8-9 11.8z" fill="currentColor"/></svg>',
  bomb:'<svg viewBox="0 0 24 24"><path d="M5 15.5c0-3 3.5-6 7.5-7.5l4.5-1.5-1.5 4.5C14 15 11 18.5 8 18.5c-1.8 0-3-1.2-3-3z" fill="currentColor"/><path d="M15.5 8.5l3.5-3.5m-2 0h2v2" stroke="currentColor" stroke-width="1.6" fill="none" stroke-linecap="round"/></svg>',
  loop:'<svg viewBox="0 0 24 24"><path d="M4 16c4 0 6-9 10-9a4 4 0 0 1 0 8c-3 0-4-3-4-3M17 19h4v-4" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  rocket:'<svg viewBox="0 0 24 24"><path d="M12 2.5c2.5 2 3.5 5 3.5 8.5v5h-7v-5c0-3.5 1-6.5 3.5-8.5zM8.5 13 6 16v3l2.5-2m7-4L18 16v3l-2.5-2M10.5 19.5h3l-1.5 2.5z" fill="currentColor"/></svg>'};
const EMBLEM='<svg viewBox="0 0 120 60" aria-hidden="true"><g fill="#d9b45f">'+[0,1,2,3].map(i=>`<path d="M6 ${20+i*6}h${40-i*7}l3 3H${9+i*3}z"/><path d="M114 ${20+i*6}h-${40-i*7}l-3 3H${111-i*3}z"/>`).join('')+'</g><circle cx="60" cy="30" r="19" fill="#13211a" stroke="#d9b45f" stroke-width="3"/><g transform="translate(49 19)"><rect width="22" height="22" fill="#f2efe6"/><rect width="5.5" height="5.5" fill="#c8323a"/><rect x="11" width="5.5" height="5.5" fill="#c8323a"/><rect x="5.5" y="5.5" width="5.5" height="5.5" fill="#c8323a"/><rect x="16.5" y="5.5" width="5.5" height="5.5" fill="#c8323a"/><rect y="11" width="5.5" height="5.5" fill="#c8323a"/><rect x="11" y="11" width="5.5" height="5.5" fill="#c8323a"/><rect x="5.5" y="16.5" width="5.5" height="5.5" fill="#c8323a"/><rect x="16.5" y="16.5" width="5.5" height="5.5" fill="#c8323a"/></g></svg>';
const deskMode=()=>typeof innerWidth!=='undefined'&&!phoneMode();
const stageArt=s=>{const src=missionIllustrationFiles[s]||((sceneFor(s)||{}).src||CAMPAIGNS[campaignOfStage(s)].bg);if(typeof warmImage==='function')warmImage(src,'high');return src};
const two=n=>String(n).padStart(2,'0');
const flightPhase=()=>{const f=typeof finale!=='undefined'&&finale;if(f||(bossSpawned&&!boss))return 3;if(boss)return 2;return 1};
const PHASES=['PATROL','CEL','POWRÓT'];
let deskTab='welcome',deskPick={},deskSettings=false,deskAsk=false,deskSign='',flySign='';
// Life icons use the same cropped sprite as the aircraft in flight, including canvas sources.
const lifeSprites=new WeakMap();
// Short historical type notes; roles describe the real aircraft, not the arcade armament.
const AIRCRAFT_NOTES={
  // https://www.ipms.nl/artikelen/nedmil-luchtvaart/vliegtuigen-a/vliegtuigen-a-albatross-b1/albatros-b1-0
  'albatros-bi':'Dwumiejscowy dwupłat rozpoznawczy z I wojny światowej. Służył do obserwacji frontu, a później także do szkolenia pilotów.',
  // https://gavs.it/restorations/view_project/1
  'balilla':'Włoski jednomiejscowy myśliwiec dwupłatowy. Był przeznaczony do walki z samolotami przeciwnika.',
  // https://muzeumlotnictwa.pl/en/exhibitions/engine-hall/
  'lvg-cv':'Niemiecki dwumiejscowy dwupłat rozpoznawczy. Wykonywał zadania obserwacyjne i bombowe; służył też w polskim lotnictwie.',
  // https://muzeumlotnictwa.pl/eksponaty/pzl-p-11c/
  'pzl-p11c':'Polski myśliwiec z charakterystycznym mewim płatem. Podstawowa maszyna polskiego lotnictwa myśliwskiego we wrześniu 1939 roku.',
  // https://muzeumlotnictwa.pl/en/spotkania/pzl-23-karas-may-12-2024/
  'pzl-p23':'Polski samolot rozpoznawczy i lekki bombowiec. Służył do obserwacji wojsk przeciwnika oraz atakowania celów naziemnych.',
  // https://www.rafmuseum.org.uk/london/exhibition-items/hawker-hurricane-mk-i/
  'hurricane':'Brytyjski jednomiejscowy myśliwiec. Bronił nieba podczas bitwy o Anglię, przechwytując samoloty przeciwnika.',
  // https://www.rafmuseum.org.uk/support-us/adopt/supermarine-spitfire-mk-vb/
  'spitfire-ix':'Brytyjski jednomiejscowy myśliwiec o eliptycznych skrzydłach. Służył do walki powietrznej i osłony innych samolotów.',
  // https://www.nationalmuseum.af.mil/Visit/Museum-Exhibits/Fact-Sheets/Display/Article/196263/AFmuseum/north-american-p-51d-mustang/
  'mustang-iii':'Amerykański myśliwiec dalekiego zasięgu, używany także przez RAF. Eskortował bombowce i atakował cele naziemne.',
  // https://www.rafmuseum.org.uk/research/collections/handley-page-halifax-ii/
  'halifax':'Brytyjski czterosilnikowy ciężki bombowiec. Oprócz nalotów wykonywał loty transportowe i zrzuty zaopatrzenia.',
  // https://www.raf.mod.uk/aircraft/lancaster/
  'lancaster':'Brytyjski czterosilnikowy ciężki bombowiec. Przenosił duży ładunek bomb podczas dalekich nalotów.',
  // https://eng.yakovlev.ru/about/history-and-progress/
  'jak-1':'Radziecki jednomiejscowy myśliwiec z II wojny światowej. Służył do walki powietrznej i osłony samolotów szturmowych.',
  // https://airandspace.si.edu/stories/editorial/stalins-ilyushin-il-2-shturmovik
  // https://muzeumlotnictwa.pl/
  'po-2':'Radziecki dwumiejscowy dwupłat z drewna i płótna. Służył do szkolenia, łączności i nocnych lotów na bardzo małej wysokości.',
  'il-2':'Radziecki opancerzony samolot szturmowy. Wspierał wojska lądowe, atakując czołgi, kolumny pojazdów i piechotę.'
};
const currentAircraftNote=()=>AIRCRAFT_NOTES[currentBattle.player]||'';
function currentLifeSprite(n=stage){const previous=stage;try{stage=n;return spriteSources.player()[0]||null}catch{return null}finally{stage=previous}}
function lifeIcon(n=stage){
  const s=currentLifeSprite(n);if(!s||!s.image)return D_ICON.life;
  try{
    let src=lifeSprites.get(s);
    if(!src){
      const c=document.createElement('canvas'),scale=128/Math.max(s.w,s.h);
      c.width=Math.max(1,Math.round(s.w*scale));c.height=Math.max(1,Math.round(s.h*scale));
      const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(s.image,s.x,s.y,s.w,s.h,0,0,c.width,c.height);
      src=c.toDataURL();lifeSprites.set(s,src);
    }
    return `<img src="${src}" alt="">`;
  }catch{return D_ICON.life}
}
// the route's points: evenly across, rising and falling, labels above or below by turn
function routePoints(n){return Array.from({length:n},(_,k)=>{const x=n===1?50:9+82*k/(n-1),y=n===1?52:50+15*Math.sin(k*1.05+.3)+(k%2?-5:5);return {x,y,up:n===1?true:k%2===1}})}
// Matches the illustrated atlas guide: 15–27 E, 48.5–55 N, north up.
const CAMPAIGN_ATLAS={src:'assets/campaign-atlas-1915-v1.jpg',west:15,east:27,south:48.5,north:55};
const ATLAS_LABELS=[[42,91],[63,93],[49,66],[15.25,32],[89,69],[84,88],[45,29],[75,59],[75,12]];
const CAMPAIGN_ATLASES={
  '1915':{...CAMPAIGN_ATLAS,labels:ATLAS_LABELS},
  '1939':{src:'assets/campaign-atlas-1939-v2.webp',west:17,east:27,south:48,north:56,labels:[[22,85],[49,37],[12,33],[31,16],[24.5,53],[46,85],[65,28],[26,40],[84,82.5]],offsets:[[0,0],[0,0],[-3,3],[3,-3],[0,0],[0,0],[0,0],[0,0],[0,0]]},
  '1940':{src:'assets/campaign-atlas-1940-v1.jpg',west:-6,east:24,south:46,north:56,labels:[[12,23],[45,54],[12,59],[45,67],[81,94],[9,85.5],[38,27],[30,88],[86,50],[67,62]],offsets:[[-4,-8],[4,2],[-5,2],[5,0],[0,0],[-5,0],[10,-7],[4,4],[0,0],[0,0]]},
  '1942':{src:'assets/campaign-atlas-1942-v1.jpg',west:18,east:48,south:46,north:57,labels:[[65,24],[83,88],[65,64],[47,13],[29,49],[14,28]]}
};
// legends sit in a framed inset on the atlas (Riese and the gold train lie west of the East atlas);
// they show locked until the campaign is done, then join the campaign's own list
const ATLAS_INSETS={'1940':{x:64,y:10,w:33,h:20,title:'LEGENDA · 1945',stages:()=>typeof STAGE_LEGEND!=='undefined'?[STAGE_LEGEND]:[]},
  '1942':{x:3,y:68,w:46,h:28,title:'LEGENDY · 1945',stages:()=>typeof BONUS_E!=='undefined'?BONUS_E:[]}};
const legendName=s=>typeof STAGE_LEGEND!=='undefined'&&s===STAGE_LEGEND?'Baza pod lodem':plSentence((STAGE_INFO[s]||{}).title||'');
const atlasLabelLeft=p=>p.inset?`${p.lx}%`:`clamp(80px,${p.geo?p.lx:p.x}%,calc(100% - 80px))`;
function insetLabelStyle(c){const n=ATLAS_INSETS[c.id];return n?`max-width:calc(${n.w/(n.stages().length||1)}% - 6px);`:''}
function insetPoint(c,s){const n=ATLAS_INSETS[c.id],list=n?n.stages():[],q=list.indexOf(s);if(q<0)return null;
  const x=n.x+n.w*(q+.5)/list.length;return {x,y:n.y+n.h*.46,anchorX:x,anchorY:n.y+n.h*.46,lx:x,ly:n.y+n.h*.88,geo:true,inset:true}}
function atlasInsetHtml(c){const n=ATLAS_INSETS[c.id];if(!n)return '';const list=n.stages();if(!list.length)return '';
  const missing=list.filter(s=>!c.stages.includes(s)).map(s=>{const p=insetPoint(c,s),si=STAGE_INFO[s]||{};
    return `<button class="node locked legend" disabled style="left:${p.x}%;top:${p.y}%" title="${esc(si.title||'')} · po ukończeniu kampanii"><span class="nn">${D_ICON.lock}</span></button><div class="lab legend" style="left:${atlasLabelLeft(p)};${insetLabelStyle(c)}top:${p.ly}%"><b>LEGENDA</b><i>${esc(legendName(s))}</i></div>`}).join('');
  return `<div class="atlas-inset" style="left:${n.x}%;top:${n.y}%;width:${n.w}%;height:${n.h}%"><span>${n.title}</span></div>${missing}`}
function campaignRoutePoints(c){
  const b=CAMPAIGN_ATLASES[c.id];if(!b)return routePoints(c.stages.length);
  return c.stages.map((s,k)=>{const ins=insetPoint(c,s);if(ins)return ins;
    const at=c.id==='1915'||c.id==='1940'&&k<4?missionAt(s):(BRIEFS[s]?.at||missionAt(s));
    const [lon,lat]=at,[lx,ly]=b.labels[k],[dx,dy]=b.offsets?.[k]||[0,0];
    const anchorX=c.id==='1940'&&s===STAGE_TUNIS?81:(lon-b.west)/(b.east-b.west)*100;
    const anchorY=c.id==='1940'&&s===STAGE_TUNIS?82:Math.max(2,(b.north-lat)/(b.north-b.south)*100); // Hel sits on the map's top edge
    return {x:anchorX+dx,y:anchorY+dy,anchorX,anchorY,lx,ly,geo:true};
  });
}
function abortFlight(){state='title';paused=false;pointer=false;practice=null;boss=null;foes=[];shots=[];if(typeof briefing!=='undefined')briefing=null;if(typeof finale!=='undefined')finale=null;deskAsk=false}

if(typeof document!=='undefined'&&document.body&&document.body.appendChild&&typeof setInterval==='function'){
  const css=document.createElement('style');css.textContent=`
#dnav,#dhome,#lpanel,#rpanel,#dask{font-family:'Roboto Condensed','Arial Narrow',Arial,sans-serif;font-stretch:condensed;color:#e8dfc7;-webkit-user-select:none;user-select:none}
#dnav *,#dhome *,#lpanel *,#rpanel *,#dask *{box-sizing:border-box}
#dnav svg,#dhome svg,#lpanel svg,#rpanel svg{display:block;width:100%;height:100%}
#dnav{position:fixed;left:0;right:0;top:0;height:58px;z-index:32;display:none;align-items:center;gap:18px;padding:0 max(18px,calc(50vw - 720px));background:linear-gradient(#17271e,#101c16);border-bottom:1px solid #b69a5a88}
body.dmenu #dnav,body.dfly #dnav{display:flex}
#dnav .logo{display:flex;align-items:center;gap:12px;font-size:24px;font-weight:700;letter-spacing:.04em;color:#f1e3bd;min-width:300px}#dnav .logo span{width:84px;height:42px}
#dnav .tabs{flex:1;display:flex;justify-content:center;gap:10px}
#dnav .tabs button{font:inherit;font-size:19px;font-weight:700;letter-spacing:.05em;padding:7px 34px;border-radius:4px;border:1px solid transparent;background:none;color:#e8dfc7;cursor:pointer}
#dnav .tabs button:hover{color:#ffe09a}#dnav .tabs button.on{background:linear-gradient(#f0d185,#c39a45);color:#1a1d12;border-color:#ffe09a88}
#dnav .tools{display:flex;gap:6px;align-items:center;min-width:300px;justify-content:flex-end}
#dnav .tools button{width:40px;height:40px;padding:8px;border:0;border-radius:8px;background:none;color:#e7cc8b;cursor:pointer}#dnav .tools button:hover{background:#ffffff12}
#dnav .tools i{width:1px;height:26px;background:#b69a5a66;margin:0 4px}
#dhome{position:fixed;inset:58px 0 0 0;z-index:31;display:none;background:#0c1713 radial-gradient(ellipse at 50% 0,#1f3327 0,#0c1713 75%);overflow:auto}
body.dmenu #dhome{display:block}
#dhome .frame{max-width:1440px;margin:16px auto;padding:0 18px}
#dhome .box{border:1px solid #b69a5a99;border-radius:8px;background:#0f1c16;box-shadow:0 12px 40px #0008;overflow:hidden}
#dhome .cols{display:grid;grid-template-columns:minmax(250px,23%) 1fr minmax(300px,27%);height:clamp(470px,calc(100vh - 58px - 32px - 62px),720px)}
#dhome .cols>div{min-height:0}
#dhome .left{padding:16px 18px;border-right:1px solid #b69a5a44;display:flex;flex-direction:column;gap:12px;overflow:auto}
#dhome h4{margin:2px 0 2px;font-size:24px;letter-spacing:.06em;color:#f1e3bd;display:flex;align-items:center;gap:14px}#dhome h4:after{content:'';flex:1;height:1px;background:linear-gradient(90deg,#b69a5a88,transparent)}
#dhome .camp{position:relative;flex:none;height:118px;border-radius:8px;border:1px solid #b69a5a55;background:#1b2a21 center/cover;overflow:hidden;cursor:pointer;text-align:left;padding:0;color:inherit;font:inherit}
#dhome .camp[data-camp="3"]{background-position:center 25%}
#dhome .camp:after{content:'';position:absolute;inset:0;background:linear-gradient(#0c171300 30%,#0c1713e8)}#dhome .camp:hover{border-color:#e1bd6d}
#dhome .camp.on{border:2px solid #f0cf7f;box-shadow:0 0 0 3px #e1bd6d33,0 0 18px #e1bd6d44}
#dhome .camp div{position:absolute;left:14px;bottom:10px;z-index:2}#dhome .camp b{display:block;font-size:24px;color:#f1e3bd;text-shadow:0 2px 6px #000}#dhome .camp i{font-style:normal;font-size:15px;color:#d7c9a6}
#dhome .camp.lock{filter:saturate(.35) brightness(.7)}#dhome .camp.lock.on{filter:saturate(.75) brightness(.92)}#dhome .camp .lk{position:absolute;right:10px;top:10px;z-index:2;width:26px;height:26px;color:#e7cc8b}
#dhome .camp .ok{position:absolute;right:10px;top:10px;z-index:2;font-size:12px;color:#a7e0b0;background:#0c1713cc;padding:3px 8px;border-radius:10px}
#dhome .pilot{margin-top:auto;display:flex;gap:14px;align-items:center;padding:14px;border:1px solid #b69a5a44;border-radius:12px;background:linear-gradient(120deg,#203126,#111e18);box-shadow:inset 0 1px 0 #ffffff06,0 6px 18px #0002}
#dhome .pilot .ins{width:42px;height:64px;flex:none;filter:drop-shadow(0 3px 3px #0007)}#dhome .pilot b{display:block;font-size:20px;line-height:1.2;color:#f1dfaf;letter-spacing:.04em}#dhome .pilot .pilot-label{display:block;margin-bottom:4px;font-size:9px;letter-spacing:.15em;color:#a8b7a0}#dhome .pilot .pilot-next{display:block;margin-top:3px;font-size:11px;color:#9eaf9d}
#dhome .pilot .pb{height:5px;border-radius:3px;background:#ffffff0b;margin:9px 0 6px;overflow:hidden;box-shadow:inset 0 1px 2px #0004}#dhome .pilot .pb i{display:block;height:100%;background:linear-gradient(90deg,#c9a24f,#ffe09a)}
#dhome .pilot small{display:block;font-size:11px;line-height:1.45;letter-spacing:.01em;color:#a9b5a0}#dhome .pilot>div{flex:1;min-width:0}
#dhome .map{position:relative;background:#1b2a21 center/cover;overflow:hidden}
#dhome .map.atlas{background-size:100% 100%}
#dhome .map.atlas .leads{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}#dhome .map.atlas .leads line{stroke:#f4ecd6;stroke-opacity:.75;stroke-width:1.4;stroke-dasharray:4 3;vector-effect:non-scaling-stroke;filter:drop-shadow(0 0 2px #000)}
#dhome .node .nn{position:relative;z-index:1;display:flex;align-items:center;justify-content:center;width:100%;height:100%;font:800 18px/1 'Roboto Condensed','Arial Narrow',Arial,sans-serif;color:#f4ecd6}#dhome .node .nn svg{width:13px;height:13px}#dhome .node.next .nn{color:#2a2410}#dhome .node.sel .nn{font-size:20px}
#dhome .atlas-inset{position:absolute;border:1px solid #e1bd6d99;border-radius:6px;background:#0b1c16c4;box-shadow:0 4px 14px #0008,inset 0 0 0 3px #0b1c1680;pointer-events:none}#dhome .atlas-inset span{position:absolute;left:50%;top:-10px;transform:translateX(-50%);padding:2px 10px;border-radius:3px;background:#0b1c16;border:1px solid #e1bd6d99;font-size:11px;font-weight:700;letter-spacing:.12em;color:#e8d9af;white-space:nowrap}
#dhome .node.legend{border-style:dashed}#dhome .node.legend:disabled{cursor:default;opacity:.7}#dhome .lab.legend b{color:#e1bd6d}
#dhome .map.atlas .lab{transform:translate(-50%,-50%);padding:9px 12px;border:1px solid #d5bd7b55;border-radius:7px;background:#0b1915;box-shadow:0 3px 8px #0005}
#dhome .map.atlas-1940 .geo{left:12px;right:auto}
#dhome .atlas-theatre{position:absolute;left:66%;top:69%;width:30%;text-align:center;font-size:11px;font-weight:700;letter-spacing:.1em;color:#e8d9af;background:#0b1c16b8;border-radius:3px;padding:3px;pointer-events:none}
#dhome .map:before{content:'';position:absolute;inset:0;background:radial-gradient(ellipse at 50% 55%,#0c171300 40%,#0c1713aa 100%),linear-gradient(#0c171355,#0c171300 30%)}
#dhome .node{position:absolute;transform:translate(-50%,-50%);width:40px;height:40px;border-radius:50%;border:3px solid #f4efe1;background:#0c1713cc;cursor:pointer;padding:5px;color:#fff;box-shadow:0 2px 8px #000a}
#dhome .node.done{border-color:#8fd16a;color:#a7ec7f;background:#14301ccc}
#dhome .node.next{border-color:#ffd56e;box-shadow:0 0 0 4px #ffd56e44,0 0 22px #ffd56eaa;background:#2a2410}
#dhome .node.next{background:#ffd56e}#dhome .node-check{position:absolute;right:-5px;bottom:-4px;display:grid;place-items:center;width:17px;height:17px;border-radius:50%;background:#1b542d;border:1px solid #9edb7c;color:#e5ffdb;font:bold 12px/1 Arial}
#dhome .node.locked{opacity:1;border-color:#bc746b;background:#482824;color:#f4d5ce}#dhome .node.locked .nn{color:#f4d5ce}#dhome .peek{position:absolute;left:50%;top:14px;transform:translateX(-50%);z-index:3;display:flex;align-items:center;gap:8px;padding:7px 14px;border-radius:16px;background:#0c1713d9;border:1px solid #b69a5a;color:#e7cc8b;font-size:13px;letter-spacing:.06em;white-space:nowrap}#dhome .peek span{width:16px;height:16px}
#dhome .node.sel{width:42px;height:42px;outline:2px solid #ffe09a;outline-offset:4px}
#dhome .lab{position:absolute;transform:translateX(-50%);text-align:center;width:max-content;max-width:160px;white-space:normal;pointer-events:none;font-family:Arial,Helvetica,sans-serif;text-shadow:none}
#dhome .lab b{display:block;margin-bottom:6px;font-size:14px;line-height:1.2;font-weight:800;letter-spacing:.035em;color:#e4e9dc;text-shadow:none}#dhome .lab i{display:block;font-style:normal;font-size:18px;line-height:1.2;font-weight:700;letter-spacing:0;color:#fff4dc;text-shadow:none}
#dhome .lab .mission-number{font-size:17px;font-weight:800;letter-spacing:0;font-variant-numeric:tabular-nums}
#dhome .lab.sel b,#dhome .lab.sel i{color:#ffd56e}
#dhome .geo{position:absolute;right:12px;bottom:10px;left:auto;width:auto;z-index:3;display:flex;gap:6px;align-items:center;font:inherit;font-size:14px;color:#e8dfc7;background:#0c1713cc;border:1px solid #b69a5a66;border-radius:14px;padding:5px 12px;cursor:pointer}#dhome .geo span{width:16px;height:16px;color:#e7cc8b}
#dhome .over{position:absolute;left:50%;top:14px;transform:translateX(-50%);z-index:3;background:#2a1d14ee;border:1px solid #c07a4a;color:#f0c9a0;padding:8px 18px;border-radius:8px;font-size:17px;letter-spacing:.04em}
#dhome .right{display:flex;flex-direction:column;border-left:1px solid #b69a5a44;overflow:auto}
#dhome .art{position:relative;flex:none;height:clamp(150px,30%,230px);background:#1b2a21 center/cover}
#dhome .art:after{content:'';position:absolute;inset:0;background:linear-gradient(#0f1c1600 45%,#0f1c16)}
#dhome .info{padding:0 20px 18px;margin-top:-34px;position:relative;z-index:2;display:flex;flex-direction:column;flex:1}
#dhome .mn{font-size:20px;color:#e1bd6d;letter-spacing:.05em}#dhome .mt{font-size:clamp(28px,2.6vw,40px);font-weight:700;color:#f4ecd6;line-height:1.02;letter-spacing:.02em}
#dhome .md{font-family:Georgia,serif;font-size:14px;color:#a9b5a0;margin:4px 0 8px}
#dhome .goal{border-top:1px solid #b69a5a55;padding-top:10px;font-size:15px;color:#e8dfc7;font-style:italic;line-height:1.35}
#dhome .chips{display:flex;margin:12px 0 4px}#dhome .chips div{flex:1;display:flex;align-items:center;justify-content:center;gap:8px;font-size:16px}#dhome .chips div+div{border-left:1px solid #b69a5a66}#dhome .chips span{width:24px;height:24px;color:#e7cc8b;flex:none}#dhome .chips .aircraft-chip{width:34px;height:30px}#dhome .aircraft-chip img{width:100%;height:100%;object-fit:contain;filter:drop-shadow(0 2px 2px #0005)}
#dhome .go{margin-top:auto;width:100%;min-height:68px;padding:10px 18px;display:flex;align-items:center;justify-content:center;gap:14px;border:1px solid #f7d995;border-radius:12px;background:linear-gradient(180deg,#f4dba0 0%,#e5bf70 52%,#cda452 100%);color:#18231a;font:inherit;font-size:21px;line-height:1.2;font-weight:800;letter-spacing:.045em;text-shadow:0 1px 0 #fff4;cursor:pointer;box-shadow:inset 0 1px 0 #fff7,inset 0 -2px 0 #8e6e2d55,0 4px 0 #6c552644,0 8px 18px #0004;transition:background .16s,box-shadow .16s,transform .16s}
#dhome .go .flight-icon{flex:0 0 54px;width:54px;height:46px;padding:4px;display:grid;place-items:center;border:1px solid #ecd79a99;border-radius:8px;background:linear-gradient(145deg,#293b30,#101e18);box-shadow:inset 0 1px 0 #ffffff18,0 1px 2px #5a411f44}#dhome .go .flight-icon img{width:100%;height:100%;object-fit:contain;filter:drop-shadow(0 2px 2px #0009)}
#dhome .go:not(:disabled):hover{background:linear-gradient(180deg,#fbe8b6,#edc97e 52%,#d8ae5b);box-shadow:inset 0 1px 0 #fff8,inset 0 -2px 0 #8e6e2d55,0 4px 0 #6c552644,0 10px 24px #0005;transform:translateY(-1px)}#dhome .go:not(:disabled):active{transform:translateY(2px);box-shadow:inset 0 2px 4px #75551b33,0 1px 0 #6c552644}
#dhome .go[disabled]{filter:grayscale(.9) brightness(.55);cursor:default}
#dhome .tr{margin-top:10px;width:100%;min-height:44px;padding:10px 16px;border:1px solid #b69a5a44;border-radius:10px;background:transparent;color:#c9cdbb;font:inherit;font-size:15px;font-weight:600;letter-spacing:.08em;cursor:pointer;box-shadow:none;transition:background .16s,border-color .16s}#dhome .tr:not(:disabled):hover{background:#ffffff07;border-color:#d7c58c88;color:#f0dfb6}#dhome .tr[disabled]{opacity:.4;cursor:default}
#dhome .go:focus-visible,#dhome .tr:focus-visible{outline:2px solid #ffe2a0;outline-offset:4px}
@media(prefers-reduced-motion:reduce){#dhome .go,#dhome .tr{transition:none}}
#dhome .foot{display:flex;align-items:center;gap:18px;padding:0 24px;height:62px;border-top:1px solid #b69a5a66;font-size:16px;font-weight:700;color:#f0dfb7;letter-spacing:.04em}
#dhome .foot .dots{display:flex;align-items:center}#dhome .foot .dots i{width:20px;height:20px;border-radius:50%;border:2px solid #d9c9a0;color:#1a1d12;padding:2px}
#dhome .foot .dots i+i{margin-left:9px;position:relative}#dhome .foot .dots i+i:before{content:'';position:absolute;right:100%;top:7px;width:9px;height:2px;background:#b69a5a}
#dhome .foot .dots i.d{background:#e1bd6d;border-color:#e1bd6d}#dhome .foot .dots i.n{border-color:#ffe09a;box-shadow:0 0 8px #ffe09a}
#dhome .foot .sep{width:1px;height:30px;background:#b69a5a66;margin-left:auto}#dhome .foot .best{display:flex;gap:10px;align-items:center}#dhome .foot .best span{width:24px;height:24px;color:#e1bd6d}#dhome .foot .best b{font-size:28px;color:#ffe09a;letter-spacing:.02em}
#dhome .wl-h{margin:0;padding:20px 20px 0;font-size:15px;letter-spacing:.12em;color:#b6c4a6}#dhome .grid3.wl .rec{border-color:#e1bd6d88}#dhome .rec li.me span{color:#ffe09a}#dhome .wl-note{margin:0;color:#8e9b84;font-size:15px}
#dhome .grid3{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:18px;padding:20px}
#dhome .big{position:relative;height:clamp(300px,58vh,520px);border-radius:10px;border:1px solid #b69a5a66;background:#1b2a21 center/cover;overflow:hidden;cursor:pointer;text-align:left;font:inherit;color:inherit;padding:0}
#dhome .big:after{content:'';position:absolute;inset:0;background:linear-gradient(#0c171300 35%,#0c1713f2)}#dhome .big.on{border:2px solid #f0cf7f}#dhome .big.lock{filter:saturate(.35) brightness(.7)}
#dhome .big div{position:absolute;left:20px;right:20px;bottom:18px;z-index:2}#dhome .big b{display:block;font-size:36px;color:#f1e3bd}#dhome .big i{font-style:normal;font-size:18px;color:#d7c9a6}#dhome .big p{margin:10px 0 0;font-size:15px;color:#a7e0b0}#dhome .big.lock p{color:#d99a72}
#dhome .rec{padding:18px;border:1px solid #b69a5a44;border-radius:10px;background:#13211a}#dhome .rec h5{margin:0 0 10px;font-size:22px;color:#e1bd6d;letter-spacing:.05em}
#dhome .rec ol{margin:0;padding:0;list-style:none}#dhome .rec li{display:flex;justify-content:space-between;padding:9px 4px;border-bottom:1px solid #b69a5a22;font-size:20px}#dhome .rec li:first-child{color:#ffe09a}#dhome .rec em{font-style:normal;font-family:monospace;font-size:18px}#dhome .rec p{color:#a9b5a0;font-size:16px}
#dset{display:none;font-family:'Roboto Condensed','Arial Narrow',Arial,sans-serif;color:#e8dfc7}#dset.on{display:block}#dset .sheet{position:fixed;right:max(18px,calc(50vw - 720px));top:64px;z-index:40;width:320px;background:#13211a;border:1px solid #b69a5a;border-radius:10px;padding:10px 16px;box-shadow:0 12px 30px #000a}
#dset .row{display:flex;justify-content:space-between;align-items:center;padding:10px 0;border-bottom:1px solid #b69a5a33;font-size:18px}#dset .row:last-child{border:0}
#dset .row{gap:16px;white-space:nowrap}#dset .tog{width:124px;flex:0 0 124px;box-shadow:none;letter-spacing:.06em;min-width:96px;padding:6px 12px;border-radius:16px;border:1px solid #b69a5a;background:#0c1713;color:#e8dfc7;font:inherit;font-size:14px;cursor:pointer}#dset .tog.on{background:#c9aa64;color:#192017}
body.dfly main{position:fixed;inset:58px 0 0 0;display:grid;grid-template-columns:1fr auto 1fr;align-items:start;gap:clamp(14px,2vw,34px);padding:14px max(18px,calc(50vw - 720px)) 14px;background:#0c1713 radial-gradient(ellipse at 50% 30%,#1b2e23 0,#0c1713 70%)}
body.dfly aside{display:none}
body.dfly canvas{grid-column:2;height:calc(100vh - 58px - 28px)!important;width:auto!important;max-width:none!important;aspect-ratio:3/4;border:1px solid #b69a5a99!important;border-radius:4px;box-shadow:0 10px 40px #000a}
#lpanel,#rpanel{display:none}body.dfly #lpanel,body.dfly #rpanel{display:flex;flex-direction:column;gap:16px;min-width:0;max-width:330px;width:100%}
body.dfly #lpanel{grid-column:1;justify-self:end;align-items:center;text-align:center;padding-top:clamp(10px,6vh,70px)}body.dfly #rpanel{grid-column:3;justify-self:start}
#lpanel .em{width:170px;height:85px}#lpanel .t{font-size:clamp(30px,2.6vw,42px);font-weight:700;line-height:1.02;color:#f1e3bd;letter-spacing:.04em}
#lpanel .d{font-family:Georgia,serif;font-size:14px;color:#a9b5a0;margin-top:-8px}#lpanel hr{width:80%;border:0;border-top:1px solid #b69a5a88;margin:0}
#lpanel .lbl{font-size:16px;color:#e1bd6d;letter-spacing:.06em}
#lpanel .steps{display:flex;align-items:flex-start;justify-content:center}#lpanel .steps div{width:76px;display:flex;flex-direction:column;align-items:center;gap:5px;font-size:12px;color:#a9b5a0;position:relative}
#lpanel .steps div+div:before{content:'';position:absolute;right:calc(50% + 11px);top:10px;width:54px;height:2px;background:#b69a5a77}
#lpanel .steps i{width:22px;height:22px;border-radius:50%;border:2px solid #d9c9a0;padding:2px;color:#1a1d12;background:#0c1713}
#lpanel .steps .d i{background:#e1bd6d;border-color:#e1bd6d}#lpanel .steps .n i{border-color:#ffe09a;box-shadow:0 0 10px #ffe09a}#lpanel .steps .n{color:#ffe09a}
#lpanel .bar{width:80%;height:6px;border-radius:3px;background:#2c3a30;overflow:hidden}#lpanel .bar i{display:block;height:100%;background:linear-gradient(90deg,#c9a24f,#ffe09a)}
#lpanel .goal{font-size:15px;color:#e8dfc7;max-width:280px;line-height:1.3}
#lpanel .hearts{display:flex;gap:6px;justify-content:center}#lpanel .hearts span{width:30px;height:30px;color:#e1bd6d;filter:drop-shadow(0 1px 2px #000)}#lpanel .hearts span.x{color:#3a443b}#lpanel .hearts img{width:100%;height:100%;object-fit:contain;filter:drop-shadow(0 2px 2px #000)}#lpanel .hearts span.x img{opacity:.18;filter:grayscale(1)}#lpanel .hearts{width:100%;gap:8px}#lpanel .hearts span{flex:0 1 52px;min-width:0;max-width:52px;height:52px}#lpanel .hearts{gap:12px;margin:4px 0 2px}#lpanel .hearts span{flex:0 1 58px;max-width:58px;height:58px;box-sizing:border-box;padding:5px;border-radius:50%;background:radial-gradient(circle at 50% 42%,#2b3529 0%,#161d16 72%);border:1px solid #e1bd6d59;box-shadow:inset 0 1px 0 #ffffff14,0 2px 6px #0008;filter:none}#lpanel .hearts span.x{border-color:#e1bd6d1f;background:#121812}#lpanel .hearts img{filter:drop-shadow(0 2px 2px #000a)}#lpanel .hearts span.x img{opacity:.22;filter:grayscale(1) brightness(.8)}#lpanel .aircraft-note{margin:-8px 0 0;max-width:260px;font-size:13px;line-height:1.55;color:#a9b5a0;text-align:center}#lpanel .aircraft-name{margin-top:-8px;font-size:14px;line-height:1.4;color:#c7cfbd;letter-spacing:.03em}
#lpanel .rk{display:flex;align-items:center;gap:10px;justify-content:center}#lpanel .rk span{width:34px;height:50px;filter:drop-shadow(0 3px 3px #0006)}#lpanel .rk span svg{width:100%;height:100%}#lpanel .rk small{display:block;font-size:11px;color:#a9b5a0;letter-spacing:.08em;text-align:left}#lpanel .rk b{font-size:17px;color:#f1e3bd;letter-spacing:.05em}
#lpanel .kn{color:#ffe09a;font-size:19px}#lpanel .types{list-style:none;margin:-8px 0 0;padding:0;width:80%;font-size:13px;color:#e8dfc7}#lpanel .types li{display:flex;justify-content:space-between;padding:1px 0}#lpanel .types em{font-style:normal;color:#ffe09a}#lpanel .types .none{justify-content:center;color:#7d8a78}#lpanel .gr{font-size:13px;color:#a9b5a0;margin-top:-8px}
#lpanel .camp{font-size:14px;color:#a9b5a0;letter-spacing:.05em}
#lpanel .bcamp{font-size:15px;color:#a9b5a0;letter-spacing:.08em;margin-bottom:4px}
#rpanel .bscore{padding:4px 2px 12px;border-bottom:1px solid #b69a5a55}#rpanel .bscore small{display:block;font-size:14px;letter-spacing:.1em;color:#a9b5a0}#rpanel .bscore b{font-size:30px;color:#f1e3bd;letter-spacing:.03em}
#rpanel .rows>div{display:flex;align-items:center;gap:12px;padding:11px 2px;border-bottom:1px solid #b69a5a33;font-size:17px;letter-spacing:.06em;color:#e8dfc7}#rpanel .rows span{width:24px;height:24px;color:#e1bd6d}#rpanel .rows b{margin-left:auto;font-size:21px;color:#f1e3bd}#rpanel .rows b.g{font-size:16px;color:#ffe09a}
#rpanel details.ctl summary{cursor:pointer;list-style:none;font-size:18px;font-weight:700;letter-spacing:.06em;color:#f1e3bd;display:flex;justify-content:space-between}#rpanel details.ctl summary::-webkit-details-marker{display:none}#rpanel details.ctl summary:after{content:'▾';color:#e1bd6d}#rpanel details.ctl[open] summary{margin-bottom:10px}#rpanel details.ctl[open] summary:after{content:'▴'}
#rpanel .ctl{border:1px solid #b69a5a55;border-radius:8px;background:#101d17;padding:14px 16px}
#rpanel h6{margin:0 0 10px;font-size:20px;letter-spacing:.06em;color:#f1e3bd;font-weight:700}
#rpanel .k{display:flex;align-items:center;gap:8px;padding:4px 0;font-size:15px}#rpanel .k span{flex:1;text-align:right;display:flex;gap:4px;justify-content:flex-end;flex-wrap:wrap}#rpanel .k em{font-style:normal;width:76px;color:#d7c9a6}
#rpanel kbd{display:inline-block;min-width:24px;padding:2px 6px;border-radius:4px;background:linear-gradient(#e9e2cf,#bdb39a);color:#1a1d12;font:700 13px/18px 'Roboto Condensed',Arial,sans-serif;text-align:center;box-shadow:0 2px 0 #6d6553}
#rpanel .cards{display:grid;grid-template-columns:1fr 1fr;gap:12px}
#rpanel .card{border:1px solid #b69a5a66;border-radius:8px;background:#101d17;padding:12px;display:flex;flex-direction:column;align-items:center;gap:6px}
#rpanel .card .h{display:flex;align-items:center;gap:8px;font-size:17px;font-weight:700;letter-spacing:.05em}#rpanel .card .h span{width:26px;height:26px;color:#e1bd6d}
#rpanel .card b{font-size:40px;color:#f1e3bd;line-height:1}#rpanel .card.empty b{color:#6d776c}
#rpanel .ring{width:64px;height:64px;position:relative;display:grid;place-items:center}#rpanel .ring svg{position:absolute;inset:0}#rpanel .ring b{font-size:30px}
#rpanel .fact{border:1px solid #b69a5a55;border-radius:8px;background:linear-gradient(#142219,#101d17);padding:14px 16px}#rpanel .fact .fh{display:flex;align-items:center;gap:8px;font-size:14px;font-weight:700;letter-spacing:.12em;color:#e1bd6d}#rpanel .fact .fh span{width:22px;height:22px}#rpanel .fact .fh i{margin-left:auto;display:flex;gap:5px}#rpanel .fact .fh i b{width:7px;height:7px;border-radius:50%;background:#3b4a3e}#rpanel .fact .fh i b.on{background:#e1bd6d}#rpanel .fact p{margin:10px 0 0;font-size:16px;line-height:1.4;color:#e8dfc7;letter-spacing:.01em}
#rpanel .card small{font-size:12px;color:#a9b5a0;letter-spacing:.05em}
#dask{position:fixed;inset:0;z-index:45;display:none;place-items:center;background:#000a}#dask.on{display:grid}
#dask .box{position:relative;width:440px;padding:26px 28px 24px;text-align:center;border:1px solid #b69a5a;border-radius:14px;background:linear-gradient(180deg,#1b2c22,#0f1b15);box-shadow:inset 0 1px 0 #ffffff12,0 0 0 4px #0a120e,0 0 0 5px #b69a5a44,0 18px 50px #000c}
#dask .ico{width:52px;height:52px;margin:-4px auto 10px;display:grid;place-items:center;border:1px solid #ecd79a99;border-radius:50%;background:linear-gradient(145deg,#293b30,#101e18);box-shadow:inset 0 1px 0 #ffffff18;color:#e7cc8b}#dask .ico svg{width:28px;height:28px}
#dask b{display:block;font-size:26px;font-weight:800;letter-spacing:.06em;color:#f1e3bd;margin-bottom:6px}
#dask p{color:#a9b5a0;font-size:15px;margin:0 0 22px;padding-bottom:18px;border-bottom:1px solid #b69a5a44}
#dask .row{display:grid;grid-template-columns:1fr 1fr;gap:12px}
#dask button{min-height:52px;padding:8px 14px;border-radius:10px;font:inherit;font-size:18px;font-weight:800;letter-spacing:.06em;cursor:pointer;transition:background .16s,box-shadow .16s,transform .16s,color .16s,border-color .16s}
#dask button.n{border:1px solid #f7d995;background:linear-gradient(180deg,#f4dba0 0%,#e5bf70 52%,#cda452 100%);color:#18231a;text-shadow:0 1px 0 #fff4;box-shadow:inset 0 1px 0 #fff7,inset 0 -2px 0 #8e6e2d55,0 4px 0 #6c552644,0 8px 18px #0004}
#dask button.n:hover{background:linear-gradient(180deg,#fbe8b6,#edc97e 52%,#d8ae5b);transform:translateY(-1px)}
#dask button.y{border:1px solid #b69a5a99;background:linear-gradient(180deg,#1d2e24,#101c16);color:#e7cc8b;box-shadow:inset 0 1px 0 #ffffff10,0 4px 0 #0006}
#dask button.y:hover{border-color:#d9775f;color:#ffb39f;background:linear-gradient(180deg,#2e211c,#1a1310)}
#dask button:active{transform:translateY(2px)}
#dask button:focus-visible{outline:2px solid #ffe2a0;outline-offset:3px}`;
  document.head.appendChild(css);
  const mk=(id,tag='div',parent=document.body)=>{const el=document.createElement(tag);el.id=id;parent.appendChild(el);return el};
  const nav=mk('dnav'),home=mk('dhome'),ask=mk('dask'),sheet=mk('dset');
  const main=document.querySelector('main'),cv=canvas;
  const lp=document.createElement('div');lp.id='lpanel';const rp=document.createElement('div');rp.id='rpanel';
  if(main){main.insertBefore(lp,cv);main.appendChild(rp)}

  // ---------- the bar on top
  function renderNav(){
    const tab=document.body.classList.contains('dfly')?'play':deskTab;
    nav.innerHTML=`<div class="logo"><span>${EMBLEM}</span>PIERWSZA ESKADRA</div><div class="tabs">${[['welcome','ODPRAWA'],['play','GRAJ'],['camps','KAMPANIE'],['hangar','HANGAR'],['recs','REKORDY'],['hist','HISTORIA'],['ctl','STEROWANIE']].map(([id,t])=>`<button data-tab="${id}" class="${tab===id?'on':''}">${t}</button>`).join('')}</div>
      <div class="tools"><button data-act="sound" aria-label="Dźwięk" aria-pressed="${!muted}" title="${muted?'Włącz dźwięk':'Wycisz dźwięk'}">${muted?D_ICON.mute:D_ICON.snd}</button><i></i><button data-act="settings" title="Ustawienia">${D_ICON.gear}</button></div>`;
  }
  nav.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
    if(b.dataset.tab){if(document.body.classList.contains('dfly')){if(state==='play'||state==='continue'){paused=true;deskAsk=b.dataset.tab;ask.classList.add('on')}return}deskTab=b.dataset.tab;deskSettings=false}
    else if(b.dataset.act==='sound')setGameMuted(!muted);
    else if(b.dataset.act==='settings'){if(document.body.classList.contains('dfly'))paused=true;deskSettings=!deskSettings}
    deskSign=flySign='';tick()});
  ask.innerHTML='<div class="box" role="alertdialog" aria-labelledby="dask-t" aria-describedby="dask-p"><div class="ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 21V4"/><path d="M5 4h11l-2 4 2 4H5"/></svg></div><b id="dask-t">PRZERWAĆ LOT?</b><p id="dask-p">Wynik tego lotu nie zostanie zapisany.</p><div class="row"><button class="y" data-y="1">PRZERWIJ</button><button class="n" data-n="1">LEĆ DALEJ</button></div></div>';
  // Esc or Enter keeps flying; the safe choice has the focus
  ask.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();ask.querySelector('.n').click()}});
  new MutationObserver(()=>{if(ask.classList.contains('on'))ask.querySelector('.n').focus()}).observe(ask,{attributes:true,attributeFilter:['class']});
  ask.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
    if(b.dataset.y){deskTab=deskAsk||'play';abortFlight()}else{paused=false;deskAsk=false}ask.classList.remove('on');deskSign=flySign='';tick()});

  // ---------- the pages
  function pilotBox(){const r=rankInfo();return `<div class="pilot"><span class="ins">${insigniaSvg(r.k)}</span><div><span class="pilot-label">STOPIEŃ PILOTA</span><b>${r.name}</b><div class="pb" role="progressbar" aria-label="Postęp do kolejnego stopnia" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(r.part*100)}"><i style="width:${(r.part*100).toFixed(1)}%"></i></div><small>${r.next?plN(r.next-serviceTotal)+' pkt do awansu':'Najwyższy stopień'}</small>${r.next?`<span class="pilot-next">Następny: ${plSentence(r.nextName)}</span>`:''}</div></div>`}

  function settingsBox(){return deskSettings?`<div class="sheet"><div class="row">Dźwięk<button class="tog ${muted?'':'on'}" data-set="sound">${muted?'WYŁĄCZONY':'WŁĄCZONY'}</button></div><div class="row">Muzyka<button class="tog ${musicMuted?'':'on'}" data-set="music">${musicMuted?'WYŁĄCZONA':'WŁĄCZONA'}</button></div><div class="row">Pełny ekran<button class="tog ${document.fullscreenElement?'on':''}" data-set="full">${document.fullscreenElement?'TAK':'NIE'}</button></div></div>`:''}
  function renderHome(){
    const i=viewPick(),c=CAMPAIGNS[i],open=c.open(),n=c.stages.length,done=campaignDone(i)?n:clearedCount(i);
    let body='';
    if(deskTab==='welcome'){
      const ci=CAMPAIGNS.findIndex((cc,j)=>cc.open()&&!campaignDone(j)),j=ci<0?0:ci,k=nextMission(j),s=CAMPAIGNS[j].stages[k],info=STAGE_INFO[s]||{};
      const returning=serviceTotal>0||CAMPAIGNS.some((cc,q)=>clearedCount(q)>0);
      if(typeof warmImageLater==='function')warmImageLater(CAMPAIGN_ATLASES[CAMPAIGNS[j].id].src);
      body=`<section class="box welcome" aria-labelledby="welcome-title" style="--welcome-art:url('${stageArt(s)}')"><div class="welcome-copy"><div class="welcome-kicker">${PUBLIC_DEMO?'WERSJA DEMONSTRACYJNA · 3 MISJE':'ODPRAWA W ESKADRZE · 1915–1945'}</div><button class="welcome-audio" data-welcome-audio hidden>♫ WŁĄCZ MUZYKĘ ODPRAWY</button><h1 id="welcome-title">Niebo czeka.<br>Dołącz do eskadry.</h1><p>${PUBLIC_DEMO?'Rozpocznij lotniczą przygodę w 1915 roku. Zagraj w trzy pierwsze misje kampanii Zwiadowcy: Gorlice, Przemyśl i Nad Sanem.':'Od drewnianych dwupłatowców po myśliwce II wojny światowej. Wykonuj misje, poznawaj maszyny i wracaj do bazy.'}</p><div class="welcome-mission"><span>${returning?'TWÓJ NASTĘPNY LOT':'PIERWSZA MISJA'}</span><b>${esc(info.title||'GORLICE')}</b><small>${esc(info.date||'')} · ${esc(planeName(s))} · ${minutesText(missionMinutes(s))}</small></div><button class="go" data-welcome="fly" data-campaign="${j}" data-mission="${k}"><span class="flight-icon" aria-hidden="true">${lifeIcon(s)}</span>${returning?'KONTYNUUJ KAMPANIĘ':'ROZPOCZNIJ PIERWSZY LOT'}</button><button class="tr" data-welcome="train" data-campaign="${j}" data-mission="${k}">POZNAJ STEROWANIE · TRENING</button><button class="welcome-browse" data-welcome="browse">Przejrzyj kampanie →</button></div><div class="welcome-caption">${esc(info.title||'')}<span>${esc(info.date||'')}</span></div></section><div class="welcome-features"><div><b>${PUBLIC_DEMO?'3 MISJE DEMO':'4 KAMPANIE'}</b><span>${PUBLIC_DEMO?'Gorlice · Przemyśl · Nad Sanem':'Kolejne rozdziały lotniczej historii'}</span></div><div><b>HISTORYCZNE MASZYNY</b><span>Poznaj samoloty kolejnych epok</span></div><div><b>WALKA O REKORD</b><span>Wracaj do misji i doskonal swoje loty</span></div></div>`;
    }else if(deskTab==='play'){
      const k=deskPick[i]!==undefined?deskPick[i]:nextMission(i),s=c.stages[k],info=STAGE_INFO[s]||{},st=open?missionState(i,k):'locked',goal=GOALS[s]||[];
      const pts=campaignRoutePoints(c);
      const over=state==='gameover'?`<div class="over">${practiceResult?'TRENING · '+((STAGE_INFO[practiceResult.stage]||{}).title||'')+(practiceResult.won?' · MISJA WYKONANA':' · ZESTRZELONY')+' · WYNIK '+two(practiceResult.score).padStart(7,'0'):'KONIEC LOTU · WYNIK '+String(score).padStart(7,'0')}</div>`:'';
      body=`<div class="box"><div class="cols">
        <div class="left"><h4>KAMPANIE</h4>${CAMPAIGNS.map((cc,j)=>{const o=cc.open();return `<button class="camp ${j===i?'on':''} ${o?'':'lock'}" data-camp="${j}" style="background-image:url(${HERO[cc.id]||cc.bg})">${o?(campaignDone(j)?'<span class="ok">UKOŃCZONA ✓</span>':''):`<span class="lk">${D_ICON.lock}</span>`}<div><b>${esc(cc.name)}</b><i>${esc(cc.years)}</i></div></button>`}).join('')}${pilotBox()}</div>
        <div class="map${CAMPAIGN_ATLASES[c.id]?' atlas atlas-'+c.id:''}" style="background-image:url(${CAMPAIGN_ATLASES[c.id]?.src||c.bg})">${over}
          ${c.id==='1940'?'<span class="atlas-theatre">TUNEZJA · 1943</span>':''}
          ${CAMPAIGN_ATLASES[c.id]?atlasInsetHtml(c)+`<svg class="leads" viewBox="0 0 100 100" preserveAspectRatio="none">${pts.filter(p=>p.geo&&!p.inset).map(p=>`<line x1="${p.x}" y1="${p.y}" x2="${p.lx}" y2="${p.ly}"/>`).join('')}</svg>`:''}
          ${pts.map((p,j)=>{const ms=open?missionState(i,j):'locked',si=STAGE_INFO[c.stages[j]]||{},atlas=!!CAMPAIGN_ATLASES[c.id];return `<button class="node ${ms} ${j===k?'sel':''}${p.inset?' legend':''}" data-pick="${j}" style="left:${p.x}%;top:${p.y}%" title="${esc(si.title||'')}"><span class="nn">${j+1}</span>${ms==='done'?'<span class="node-check" aria-hidden="true">✓</span>':''}</button>
            <div class="lab ${j===k?'sel':''}${p.inset?' legend':''}" style="left:${atlasLabelLeft(p)};${p.inset?insetLabelStyle(c):''}${p.geo?`top:${p.ly}%`:p.up?`bottom:${100-p.y+5}%`:`top:${p.y+5}%`}"><i>${esc(p.inset?legendName(c.stages[j]):plSentence(si.title||''))}</i></div>`}).join('')}
          ${open?'':`<div class="peek"><span>${D_ICON.lock}</span>PODGLĄD · ${esc(c.key||'KAMPANIA ZAMKNIĘTA')}</div>`}${open?`<button class="geo" data-act="map"><span>${D_ICON.map}</span>mapa kampanii</button>`:''}</div>
        <div class="right"><div class="art" style="background-image:url(${stageArt(s)})"></div><div class="info">
          <div class="mn">MISJA ${two(k+1)}</div><div class="mt">${esc(info.title||'')}</div><div class="md">${esc(info.date||'')}</div>
          <div class="goal">${esc(plSentence(goal[0]||''))}.${goal[1]?' '+esc(goal[1])+'.':''}</div>${typeof histCard==='function'&&histCard(s)?`<button class="hist-link" data-hist-go="${s}">JAK BYŁO NAPRAWDĘ? ›</button>`:''}
          <div class="chips"><div><span class="aircraft-chip">${lifeIcon(s)}</span>${esc(planeName(s))}</div><div><span>${D_ICON.clock}</span>${minutesText(missionMinutes(s)).replace('ok. ','')}</div></div>
          ${!open?`<button class="go" disabled>${esc(c.key||'ZAMKNIĘTA')}</button>`:st==='locked'?`<button class="go" disabled>MISJA ZAMKNIĘTA</button><button class="tr" disabled>NAJPIERW UKOŃCZ POPRZEDNIE</button>`
            :`<button class="go" data-act="go"><span class="flight-icon" aria-hidden="true">${lifeIcon(s)}</span>${st==='next'&&k===0&&!clearedCount(i)?'ROZPOCZNIJ KAMPANIĘ':'ROZPOCZNIJ LOT'}</button><button class="tr" data-act="train">TRENING</button>`}
        </div></div></div>
        <div class="foot">POSTĘP KAMPANII: ${esc(c.name)} (${esc(c.years)})<div class="dots">${c.stages.map((_,j)=>`<i class="${j<done?'d':j===done?'n':''}">${j<done?D_ICON.check:''}</i>`).join('')}</div>${done} / ${n} MISJI
          <span class="sep"></span><div class="best"><span>${D_ICON.cup}</span>TWÓJ NAJLEPSZY WYNIK: <b>${(recordLists[i][0]?plN(recordLists[i][0].score):'—')}</b></div></div></div>`;
    }else if(deskTab==='camps'){
      body=`<div class="box"><div class="grid3">${CAMPAIGNS.map((cc,j)=>{const o=cc.open(),nn=cc.stages.length,dd=campaignDone(j)?nn:clearedCount(j);
        return `<button class="big ${j===i?'on':''} ${o?'':'lock'}" data-camp="${j}" data-then="play" style="background-image:url(${HERO[cc.id]||cc.bg})"><div><b>${esc(cc.name)}</b><i>${esc(cc.years)} · ${nn} ${stageWord(nn).toLowerCase()}</i><p>${o?(campaignDone(j)?'UKOŃCZONA ✓':dd+' / '+nn+' misji ukończonych'):'🔒 '+esc(cc.key)}</p></div></button>`}).join('')}</div>${typeof updatesHtml==='function'?updatesHtml(false):''}</div>`;
    }else if(deskTab==='hist'&&typeof historyPageHtml==='function'){body=historyPageHtml(false)}else if(deskTab==='hangar'){body=hangarHtml()}else if(deskTab==='ctl'){
      body=`<div class="box">${controlsPage(false)}</div>`;
    }else{
      body=`<div class="box"><h4 class="wl-h">NAJLEPSI PILOCI · WSZYSCY GRACZE</h4><div class="grid3 wl">${CAMPAIGNS.map((cc,j)=>`<div class="rec"><h5>${esc(cc.name)}</h5>${worldListHtml(j,'Jeszcze nikt nie zapisał wyniku. Twój może być pierwszy.')}</div>`).join('')}</div><h4 class="wl-h">TWOJE WYNIKI · TA PRZEGLĄDARKA</h4><div class="grid3">${CAMPAIGNS.map((cc,j)=>{const l=recordLists[j]||[];return `<div class="rec"><h5>${esc(cc.name)}</h5>${l.length?`<ol>${l.map((r,q)=>`<li><span>${q+1}. ${esc(r.name)}</span><em>${String(r.score).padStart(7,'0')}</em></li>`).join('')}</ol>`:'<p>Jeszcze brak wyników.</p>'}</div>`}).join('')}</div><div style="padding:0 20px 20px;max-width:420px">${pilotBox()}</div>${CAMPAIGNS.map((_,j)=>missionRecordsHtml(j)).join('')}</div>`;
    }
    home.innerHTML=`<div class="frame">${body}<footer class="game-contact">Kontakt i uwagi do gry: <a href="mailto:halik.jakub@gmail.com">halik.jakub@gmail.com</a><br><a href="https://www.youtube.com/@PierwszaEskadra" target="_blank" rel="noopener">YouTube</a> · <a href="https://www.facebook.com/profile.php?id=61597488121034" target="_blank" rel="noopener">Facebook</a></footer></div>`;
  }
  home.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
    try{if(typeof unlockSamples==='function')unlockSamples()}catch{}try{if(typeof musicGesture==='function')musicGesture()}catch{}
    const i=viewPick();
    if(b.dataset.airframe){hangarPick=b.dataset.airframe;deskSign='';tick();return}
    if(b.dataset.welcome){
      if(b.dataset.welcome==='browse'){deskTab='play'}else{
        pickCampaign(+b.dataset.campaign,true);if(state==='gameover')state='title';
        if(b.dataset.welcome==='train')playStage(+b.dataset.mission);else launchMission(+b.dataset.mission);
      }
      deskSign='';tick();return;
    }
    if(b.dataset.camp){const j=+b.dataset.camp;if(CAMPAIGNS[j].open()){deskPeek=null;pickCampaign(j,true)}else{deskPeek=j;sound(300,.06,'triangle',.02)}if(b.dataset.then)deskTab='play'}
    else if(b.dataset.pick){deskPick[i]=+b.dataset.pick;sound(520,.05,'triangle',.02)}
    else if(b.dataset.act==='go'){const k=deskPick[i]!==undefined?deskPick[i]:nextMission(i);if(state==='gameover')state='title';launchMission(k)}
    else if(b.dataset.act==='train'){const k=deskPick[i]!==undefined?deskPick[i]:nextMission(i);if(state==='gameover')state='title';playStage(k)}
    else if(b.dataset.act==='map'){if(state==='gameover')state='title';openCampaignMap(deskPick[i])}
    deskSign='';tick()});

  sheet.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
    if(b.dataset.set==='sound')setGameMuted(!muted);
    else if(b.dataset.set==='music'){toggleWarMusic()}
    else if(b.dataset.set==='full'){const p=document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();if(p&&p.catch)p.catch(()=>{});setTimeout(()=>{tick.set=''},300)}
    tick.set='';deskSign='';tick()});
  // ---------- the flight's side panels
  function ring(part){const r=28,c=2*Math.PI*r;return `<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="${r}" fill="none" stroke="#2c3a30" stroke-width="5"/><circle cx="32" cy="32" r="${r}" fill="none" stroke="#e1bd6d" stroke-width="5" stroke-linecap="round" stroke-dasharray="${(c*part).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 32 32)"/></svg>`}
  // the free space under the right panel: one fact about the mission at a time, changing every 12 s
  const FACT_SECS=12,BULB='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z"/></svg>';
  const factCard=()=>{const f=typeof FACTS!=='undefined'&&FACTS[stage];if(!f||!f.length)return '';const n=Math.floor(Math.max(0,t)/FACT_SECS)%f.length;
    return `<div class="fact"><div class="fh"><span>${BULB}</span>CIEKAWOSTKA<i>${f.map((_,j)=>`<b class="${j===n?'on':''}"></b>`).join('')}</i></div><p>${esc(f[n])}</p></div>`};
  let ctlOpen=true,deskPeek=null;
  const viewPick=()=>deskPeek!==null&&CAMPAIGNS[deskPeek]&&!CAMPAIGNS[deskPeek].open()?deskPeek:campaignPick;
  function renderBriefPanels(){
    const i=campaignOfStage(stage),c=CAMPAIGNS[i],k=c.stages.indexOf(stage),lives=Math.max(0,hp),rk=typeof rocketsOff!=='undefined'&&!rocketsOff&&typeof rockets!=='undefined';
    lp.innerHTML=`<div class="bcamp">${practice!==null?'TRENING · ':''}${esc(c.name)} / MISJA ${k+1} Z ${c.stages.length}</div>
      <div class="steps">${PHASES.map((p,j)=>`<div class="${j===0?'n':''}"><i></i>${p}</div>`).join('')}</div><hr>
      <div class="rk"><span>${insigniaSvg(rankInfo().k)}</span><div><small>STOPIEŃ</small><b>${esc(rankInfo().name)}</b></div></div><hr>
      <div class="lbl">ŻYCIA</div><div class="hearts">${Array.from({length:Math.max(3,lives)},(_,j)=>`<span class="${j<lives?'':'x'}">${lifeIcon()}</span>`).join('')}</div><div class="aircraft-name">${esc(aircraftCatalog[currentBattle.player]?.name||'Samolot misji')}</div><p class="aircraft-note">${esc(currentAircraftNote())}</p>`;
    rp.innerHTML=`<div class="bscore"><small>WYNIK</small><b>${String(score).padStart(7,'0').replace(/(d)(?=(d{3})+$)/g,'$1 ')}</b></div>
      <div class="rows"><div><span>${D_ICON.bomb}</span>${bombWord()}<b>${ammo}</b></div>${rk?`<div><span>${D_ICON.rocket}</span>RAKIETY<b>${rockets}</b></div>`:''}<div><span>${D_ICON.loop}</span>${loopWord()}<b class="g">${loopState()||(loops>0?'GOTOWY ×'+loops:'BRAK')}</b></div></div>
      <details class="ctl"${ctlOpen?' open':''}><summary>STEROWANIE</summary>
      <div class="k"><span><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> / <kbd>↑</kbd><kbd>↓</kbd><kbd>←</kbd><kbd>→</kbd></span><em>— Ruch</em></div>
      <div class="k"><span><kbd>SPACJA</kbd></span><em>— Ogień</em></div><div class="k"><span><kbd>B</kbd></span><em>— ${onCzer()?'Worek':typeof STAGE_MOS!=='undefined'&&stage===STAGE_MOS?'Flara':'Bomba'}</em></div><div class="k"><span><kbd>X</kbd></span><em>— ${onCzer()?'Silnik':'Unik'}</em></div>
      ${rk?'<div class="k"><span><kbd>R</kbd></span><em>— Rakiety</em></div>':''}<div class="k"><span><kbd>ESC</kbd> <kbd>P</kbd></span><em>— Pauza</em></div></details>`;
    const d=rp.querySelector('details');if(d)d.addEventListener('toggle',()=>{ctlOpen=d.open});
  }
  function renderFly(){
    if(typeof briefing!=='undefined'&&briefing&&state==='play')return renderBriefPanels();
    const info=STAGE_INFO[stage]||{},ph=flightPhase(),i=campaignOfStage(stage),c=CAMPAIGNS[i],k=c.stages.indexOf(stage),goal=GOALS[stage]||[];
    const patrol=clamp(t/((typeof currentBattle!=='undefined'&&currentBattle&&currentBattle.bossEntrySeconds)||45),0,1),aim=boss?clamp(1-boss.hp/boss.max,0,1):ph>2?1:0;
    const part=ph===1?patrol:ph===2?aim:1,lives=Math.max(0,hp);
    lp.innerHTML=`<span class="em">${EMBLEM}</span><div class="t">${esc(info.title||'')}</div><div class="d">${esc(info.date||'')}</div><hr>
      <div class="lbl">POSTĘP MISJI</div><div class="steps">${PHASES.map((p,j)=>`<div class="${j+1<ph?'d':j+1===ph?'n':''}"><i>${j+1<ph?D_ICON.check:''}</i>${p}</div>`).join('')}</div>
      <div class="bar"><i style="width:${(part*100).toFixed(0)}%"></i></div><div class="goal">${ph===2?'Cel: ':''}${esc(plSentence(goal[0]||''))}</div><hr>
      <div class="lbl">ŻYCIA</div><div class="hearts">${Array.from({length:Math.max(3,lives)},(_,j)=>`<span class="${j<lives?'':'x'}">${lifeIcon()}</span>`).join('')}</div><div class="aircraft-name">${esc(aircraftCatalog[currentBattle.player]?.name||'Samolot misji')}</div><p class="aircraft-note">${esc(currentAircraftNote())}</p><hr>
      <div class="rk"><span>${insigniaSvg(rankInfo().k)}</span><div><small>STOPIEŃ</small><b>${esc(rankInfo().name)}</b></div></div>
      <div class="lbl">ZESTRZELENIA W ETAPIE · <b class="kn">${stageStats.kills}</b></div><ul class="types">${statsTypes().slice(0,5).map(([n,c])=>`<li><span>${esc(n)}</span><em>×${c}</em></li>`).join('')||'<li class="none">jeszcze żadnego</li>'}</ul>${stageStats.men||stageStats.trenches?`<div class="gr">Na ziemi: ${stageStats.men?'piechota ×'+stageStats.men:''}${stageStats.men&&stageStats.trenches?' · ':''}${stageStats.trenches?'okopy ×'+stageStats.trenches:''}</div>`:''}<hr>
      <div class="camp">${practice!==null?'TRENING · ':''}${esc(c.name)} · MISJA ${k+1} / ${c.stages.length}</div>`;
    const evadeOn=typeof evade!=='undefined'&&evade>0,rk=typeof rocketsOff!=='undefined'&&!rocketsOff&&typeof rockets!=='undefined';
    rp.innerHTML=`<div class="ctl"><h6>STEROWANIE</h6>
      <div class="k"><span><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> / <kbd>↑</kbd><kbd>↓</kbd><kbd>←</kbd><kbd>→</kbd></span><em>— Ruch</em></div>
      <div class="k"><span><kbd>SPACJA</kbd></span><em>— Ogień</em></div><div class="k"><span><kbd>B</kbd></span><em>— ${onCzer()?'Worek':typeof STAGE_MOS!=='undefined'&&stage===STAGE_MOS?'Flara':'Bomba'}</em></div><div class="k"><span><kbd>X</kbd></span><em>— ${onCzer()?'Silnik':'Unik'}</em></div>
      ${rk?'<div class="k"><span><kbd>R</kbd></span><em>— Rakiety</em></div>':''}<div class="k"><span><kbd>ESC</kbd> <kbd>P</kbd></span><em>— Pauza</em></div></div>
      <div class="cards"><div class="card ${ammo>0?'':'empty'}"><div class="h"><span>${D_ICON.bomb}</span>${bombWord()}</div><b>${ammo}</b></div>
      <div class="card ${loops>0||evadeOn?'':'empty'}"><div class="h"><span>${D_ICON.loop}</span>${loopWord()}</div><div class="ring">${ring(loopState()?altC/CZ_TOP:evadeOn?clamp(evade/LOOP_TIME,0,1):loops>0?1:0)}<b>${loopState()?Math.round(altC/10)*10:loops}</b></div><small>${loopState()?loopState()+' · m':evadeOn?(heavyPlane()?'KORKOCIĄG':'W PĘTLI'):loops>0?'GOTOWY':'BRAK'}</small></div>
      ${rk?`<div class="card ${rockets>0?'':'empty'}"><div class="h"><span>${D_ICON.rocket}</span>RAKIETY</div><b>${rockets}</b></div>`:''}</div>${factCard()}`;
  }

  function tick(){
    const desk=deskMode(),menu=desk&&onMenu()&&!mapOpen,fly=desk&&!menu;
    document.body.classList.toggle('dmenu',menu);document.body.classList.toggle('dfly',fly);
    const navSign=[menu,fly,deskTab,muted].join('|');if(navSign!==tick.nav){tick.nav=navSign;renderNav()}
    if(menu){const i=viewPick(),k=deskPick[i]!==undefined?deskPick[i]:nextMission(i),sprite=currentLifeSprite(CAMPAIGNS[i].stages[k]);if(sprite!==tick.menuSprite){tick.menuSprite=sprite;deskSign=''}const sign=[deskTab,campaignPick,deskPeek,JSON.stringify(deskPick),state,score,deskSettings,muted,musicMuted,serviceTotal,CAMPAIGNS.map((c,j)=>c.open()+':'+clearedCount(j)+':'+campaignDone(j)).join(','),recordLists.map(l=>l.length+':'+(l[0]?l[0].score:0)).join(','),deskTab==='recs'?worldSign():''].join('|');
      if(sign!==deskSign){deskSign=sign;renderHome()}}
    if(!menu&&!fly)deskSettings=false;
    const setSign=[deskSettings,muted,musicMuted,!!document.fullscreenElement].join('|');if(setSign!==tick.set){tick.set=setSign;sheet.innerHTML=settingsBox();sheet.classList.toggle('on',deskSettings)}
    if(fly){const sprite=currentLifeSprite();if(sprite!==tick.lifeSprite){tick.lifeSprite=sprite;flySign=''}
      const sign=[typeof briefing!=='undefined'&&!!briefing,stageStats.kills,stageStats.men,stageStats.trenches,rankInfo().k,stage,state,flightPhase(),Math.round(t*2),boss?Math.round(boss.hp):'',hp,ammo,loops,typeof evade!=='undefined'?Math.ceil(evade*10):0,typeof rockets!=='undefined'?rockets:0,practice].join('|');
      if(sign!==flySign){flySign=sign;renderFly()}}
  }
  setInterval(tick,120);tick();
  addEventListener('keydown',e=>{if(e.key==='Escape'&&state==='play'&&!(typeof briefing!=='undefined'&&briefing)&&deskMode()){paused=!paused}});
}

// ---------- the canvas rests under the DOM menu (the side panel shows the stage of the flight)
const deskDraw=draw;
draw=function(){
  // The DOM menu already paints this screen; avoid drawing (and loading) hidden canvas tiles.
  if(onMenu()&&!mapOpen&&typeof document!=='undefined'&&document.body&&((typeof deskMode==='function'&&deskMode())||(typeof document.getElementById==='function'&&document.getElementById('mhome')?.classList.contains('on'))))return;
  deskDraw();
  if(clearHud())drawHud();
};
