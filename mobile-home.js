'use strict';
// The phone's own front page, after the user's sketch (01 START): a full-screen page in the DOM,
// sharp text at phone size, instead of the arcade title drawn inside the 3:4 game window.
// - BAZA: the chosen campaign's painting with the game's name, a card with the campaign, its
//   progress bar, the next mission (aim, aircraft, rough length) and KONTYNUUJ; "Zmień kampanię"
//   and "Mapa misji" under it; a gear for sound, music and full screen.
// - KAMPANIE: the three campaigns as cards; a closed one says what opens it.
// - REKORDY: the five best of each campaign.
// - After a flight that made the list, three letters are picked with ▲ ▼ and saved.
// The flight itself, the briefing and the campaign map stay in the game window. Loaded after mobile.js.
// the Sterowanie tab's icon: a game pad
const PAD_ICON='<svg viewBox="0 0 24 24"><path d="M7 7h10a5 5 0 0 1 4.8 6.4l-1.1 3.7a2.4 2.4 0 0 1-4 1l-2.2-2.1h-5l-2.2 2.1a2.4 2.4 0 0 1-4-1l-1.1-3.7A5 5 0 0 1 7 7z" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M7.5 10.5v3M6 12h3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><circle cx="16" cy="11" r="1.1" fill="currentColor"/><circle cx="17.6" cy="13.4" r="1.1" fill="currentColor"/></svg>';
const HERO={'1915':'assets/hero-1915-v1.jpg','1939':'assets/hero-1939-v1.jpg','1940':'assets/hero-1940-v1.jpg','1942':'assets/hero-1942-v1.jpg'};
const phoneMode=()=>typeof innerWidth!=='undefined'&&(touchDevice||innerWidth<=850);
const missionMinutes=s=>{const b=battles[s-1];const k=b&&b.balance&&b.balance.targetBossSeconds;const sec=(b&&b.bossEntrySeconds||45)+(k?(k[0]+k[1])/2:40);return Math.max(1,Math.round(sec/60*2)/2)};
const minutesText=m=>'ok. '+String(m).replace('.5','½')+' min';
const planeName=s=>{const b=battles[s-1],a=b&&aircraftCatalog[b.player];return a?a.name.replace(/\s*\(.*\)/,'').replace(/^Hawker /,'').replace(/ Mk I$/,''):''};
const goalOf=s=>(typeof GOALS!=='undefined'&&GOALS[s]&&GOALS[s][0])||'';
const ICON={
  base:'<svg viewBox="0 0 24 24"><path d="M3 11 12 4l9 7v9h-6v-6H9v6H3z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
  flag:'<svg viewBox="0 0 24 24"><path d="M5 21V4m0 1h11l-2 4 2 4H5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
  cup:'<svg viewBox="0 0 24 24"><path d="M7 4h10v4a5 5 0 0 1-10 0zM7 6H4a3 3 0 0 0 3 4m10-4h3a3 3 0 0 1-3 4M12 13v4m-4 3h8" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
  gear:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3.2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 2.5v3m0 13v3M2.5 12h3m13 0h3M5.3 5.3l2.1 2.1m9.2 9.2 2.1 2.1M5.3 18.7l2.1-2.1m9.2-9.2 2.1-2.1" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
  shield:'<svg viewBox="0 0 24 24"><path d="M12 3 5 6v5c0 5 3 8 7 10 4-2 7-5 7-10V6z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
  plane:'<svg viewBox="0 0 24 24"><path d="M12 3v18M4 10h16M9 19h6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
  clock:'<svg viewBox="0 0 24 24"><circle cx="12" cy="13" r="7.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 9v4l3 2M10 3h4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
  lock:'<svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>',
  play:'<svg viewBox="0 0 24 24"><path d="M7 4.5v15l12-7.5z" fill="currentColor"/></svg>',
  map:'<svg viewBox="0 0 24 24"><path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14m6-12v14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>'};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
let homeTab='base',homeSign='',homeSettings=false,homeLetters=Array(NICK_LEN).fill(0);

if(typeof document!=='undefined'&&document.body&&document.body.appendChild&&typeof setInterval==='function'){
  const css=document.createElement('style');css.textContent=`
#mhome{position:fixed;inset:0;z-index:30;display:none;flex-direction:column;background:#0c1713 radial-gradient(ellipse at 50% 0,#243a2c 0,#0c1713 70%);color:#e8dfc7;font-family:Georgia,serif;-webkit-user-select:none;user-select:none;overflow:hidden}
#mhome.on{display:flex}#mhome *{box-sizing:border-box}
#mhome .cond{font-family:'Roboto Condensed','Arial Narrow','sans-serif-condensed',Arial,sans-serif;font-stretch:condensed;letter-spacing:.02em}
#mhome .page{flex:1;overflow-y:auto;-webkit-overflow-scrolling:touch;padding-bottom:12px}
#mhome .hero{position:relative;height:min(46vh,430px);background:#1b2a21 center/cover no-repeat}
#mhome .hero:after{content:'';position:absolute;inset:0;background:linear-gradient(#0c171399 0,#0c171300 32%,#0c171300 62%,#0c1713 100%)}
#mhome .title{position:absolute;top:calc(env(safe-area-inset-top) + 18px);left:0;right:0;text-align:center;z-index:2}
#mhome .title b{display:block;font:700 clamp(34px,11vw,54px)/.95 'Roboto Condensed','Arial Narrow',sans-serif-condensed,Arial,sans-serif;font-stretch:condensed;color:#f1e3bd;letter-spacing:.04em;text-shadow:0 3px 0 #0008,0 0 24px #0009}
#mhome .wings{display:flex;align-items:center;justify-content:center;gap:10px;margin-top:4px}
#mhome .wings i{display:block;width:22%;height:9px;background:repeating-linear-gradient(#e1bd6d 0 2px,transparent 2px 4px);opacity:.9}
#mhome .wings i:last-child{transform:scaleX(-1)}#mhome .wings i:first-child{clip-path:polygon(0 0,100% 0,100% 100%,30% 100%)}#mhome .wings i:last-child{clip-path:polygon(0 0,100% 0,100% 100%,30% 100%)}
#mhome .gear{position:absolute;top:calc(env(safe-area-inset-top) + 14px);right:14px;z-index:3;width:44px;height:44px;border-radius:10px;border:1px solid #b69a5a;background:#0c1713b0;color:#e7cc8b;padding:9px}
#mhome svg{width:100%;height:100%;display:block}
#mhome .card{position:relative;margin:-64px 14px 0;z-index:2;border:1px solid #b69a5a88;border-radius:16px;background:linear-gradient(#17271ef2,#101d17f7);padding:18px 18px 14px;box-shadow:0 14px 40px #000a}
#mhome .camp{font-size:clamp(30px,9vw,40px);font-weight:700;color:#f1e3bd;line-height:1}
#mhome .years{font-size:19px;color:#d7c9a6;margin-top:4px}
#mhome .prog{display:flex;align-items:center;gap:10px;margin:12px 0 2px}#mhome .segs{flex:1;display:flex;gap:3px}
#mhome .segs i{flex:1;height:9px;border-radius:3px;background:#2c3a30}#mhome .segs i.d{background:linear-gradient(#ffe09a,#c9a24f)}
#mhome .count{font-size:17px;color:#e8dfc7;white-space:nowrap}
#mhome hr{border:0;border-top:1px solid #b69a5a55;margin:12px 0}
#mhome .lbl{font-size:13px;color:#c9a865;letter-spacing:.08em}#mhome .next{font-size:clamp(22px,6.6vw,28px);color:#f4ecd6;margin-top:2px}
#mhome .date{font-size:14px;color:#a9b5a0;margin-top:2px}
#mhome .chips{display:flex;margin:12px 0 4px;border-top:1px solid #b69a5a33;border-bottom:1px solid #b69a5a33}
#mhome .chips div{flex:1;text-align:center;padding:8px 4px;font-size:13px;color:#e8dfc7;line-height:1.2}#mhome .chips div+div{border-left:1px solid #b69a5a44}
#mhome .chips span{display:block;width:24px;height:24px;margin:0 auto 4px;color:#e7cc8b}
#mhome .go{display:flex;align-items:center;justify-content:center;gap:14px;width:100%;margin-top:14px;padding:14px 10px;border:0;border-radius:12px;background:linear-gradient(#f3d487,#c39a45 55%,#a9822f);color:#1a1d12;font-size:clamp(24px,7.4vw,34px);font-weight:700;box-shadow:0 6px 0 #6b5220,0 10px 24px #0009,inset 0 1px 0 #fff6}
#mhome .go:active{transform:translateY(3px);box-shadow:0 3px 0 #6b5220,0 6px 14px #0009}
#mhome .go span{width:.9em;height:.9em}#mhome .go.off{filter:grayscale(.8) brightness(.6)}
#mhome .links{display:flex;justify-content:space-around;margin-top:14px}
#mhome .links button{white-space:nowrap;font-family:inherit;background:none;border:0;color:#e8dfc7;font-size:16px;text-decoration:underline;text-underline-offset:4px;text-decoration-color:#b69a5a;padding:6px;display:flex;gap:7px;align-items:center}
#mhome .links span{width:18px;height:18px;color:#e7cc8b}
#mhome .over{margin:0 0 10px;padding:8px 10px;border-radius:10px;background:#2a1d14;border:1px solid #c07a4a88;color:#f0c9a0;font-size:15px;text-align:center}
#mhome nav{display:flex;gap:8px;padding:8px 10px calc(8px + env(safe-area-inset-bottom));background:#0a130f;border-top:1px solid #b69a5a44}
#mhome nav button{font-family:inherit;flex:1;border:1px solid #b69a5a55;border-radius:12px;background:#13211a;color:#d7c9a6;padding:7px 4px 6px;font-size:15px}
#mhome nav button span{display:block;width:26px;height:26px;margin:0 auto 2px}
#mhome nav button.on{background:linear-gradient(#3b4a2a,#26351f);color:#ffe09a;border-color:#e1bd6d}
#mhome h3{margin:calc(env(safe-area-inset-top) + 22px) 18px 6px;font-size:30px;color:#f1e3bd;letter-spacing:.04em}
#mhome .sub{margin:0 18px 14px;color:#a9b5a0;font-size:14px}
#mhome .cc{position:relative;display:block;width:calc(100% - 28px);margin:0 14px 14px;height:150px;border-radius:14px;border:1px solid #b69a5a66;background:#1b2a21 center/cover;overflow:hidden;text-align:left;padding:0;color:#e8dfc7}
#mhome .cc.on{border:2px solid #e1bd6d}#mhome .cc:after{content:'';position:absolute;inset:0;background:linear-gradient(90deg,#0c1713f0 0,#0c1713b0 55%,#0c171330)}
#mhome .cc .ct{position:absolute;left:16px;top:14px;right:14px;z-index:2;text-shadow:0 2px 6px #000}#mhome .cc b{display:block;font-size:30px;color:#f1e3bd}#mhome .cc i{font-style:normal;color:#d7c9a6;font-size:16px}
#mhome .cc .st{position:absolute;left:16px;bottom:12px;right:14px;z-index:2;font-size:14px;color:#a7e0b0;display:flex;gap:8px;align-items:center}
#mhome .cc.lock .st{color:#d99a72}#mhome .cc .st span{width:16px;height:16px}#mhome .cc .segs{flex:0 0 50%}
#mhome .seg{display:flex;margin:0 14px 12px;border:1px solid #b69a5a66;border-radius:10px;overflow:hidden}#mhome .seg button{font-family:inherit;flex:1;background:#13211a;border:0;color:#d7c9a6;padding:10px 2px;font-size:15px}#mhome .seg button.on{background:#3b4a2a;color:#ffe09a}
#mhome ol{margin:0 14px;padding:0;list-style:none}#mhome li{display:flex;justify-content:space-between;padding:12px 14px;margin-bottom:8px;border-radius:10px;background:#13211a;border:1px solid #b69a5a33;font-size:22px}
#mhome li:first-child{border-color:#e1bd6d;color:#ffe09a}#mhome li em{font-style:normal;font-family:monospace;font-size:20px}
#mhome .empty{margin:10px 18px;color:#a9b5a0;font-size:17px}
#mhome .sheet{position:absolute;inset:0;z-index:10;background:#000a;display:flex;align-items:flex-end}
#mhome .sheet>div{width:100%;background:#13211a;border-top:1px solid #b69a5a;border-radius:18px 18px 0 0;padding:18px 18px calc(18px + env(safe-area-inset-bottom))}
#mhome .row{display:flex;justify-content:space-between;align-items:center;padding:14px 4px;border-bottom:1px solid #b69a5a33;font-size:20px}
#mhome .tog{min-width:92px;padding:8px 12px;border-radius:20px;border:1px solid #b69a5a;background:#0c1713;color:#e8dfc7;font-size:15px}#mhome .tog.on{background:#c9aa64;color:#192017}
#mhome .close{width:100%;margin-top:14px;padding:12px;border-radius:12px;border:1px solid #b69a5a;background:none;color:#e7cc8b;font-size:17px}
#mentry{position:fixed;left:0;right:0;bottom:0;z-index:31;display:none;background:linear-gradient(#13211af2,#0c1713);border-top:1px solid #b69a5a;border-radius:18px 18px 0 0;padding:16px 16px calc(16px + env(safe-area-inset-bottom));color:#e8dfc7;font-family:Georgia,serif;text-align:center}
#mentry.on{display:block}#mentry .t{font-size:24px;color:#e1bd6d}#mentry .s{font-size:18px;margin:2px 0 10px}
#mhome .wl-h{margin:14px 16px 4px;font-size:13px;letter-spacing:.12em;color:#b6c4a6}#mhome .wl ol{margin:0 12px;padding:0;list-style:none}#mhome .wl li{display:flex;justify-content:space-between;padding:8px 4px;border-bottom:1px solid #b69a5a22}#mhome .wl li.me span{color:#ffe09a}#mhome .wl em{font-style:normal;font-family:monospace}#mhome .wl-note{margin:0 16px;color:#8e9b84;font-size:14px}
#mentry .letters{display:flex;justify-content:center;gap:10px}#mentry .letters div{display:flex;flex-direction:column;align-items:center}
#mentry .letters button{width:62px;height:44px;border-radius:10px;border:1px solid #b69a5a;background:#13211a;color:#e7cc8b;font-size:20px}
#mentry .letters b{font:700 46px monospace;color:#ffe09a;margin:4px 0}
#mentry .save{margin-top:14px;width:100%;padding:13px;border:0;border-radius:12px;background:linear-gradient(#f3d487,#c39a45);color:#1a1d12;font-size:22px;font-weight:700}`;
  document.head.appendChild(css);
  const root=document.createElement('div');root.id='mhome';document.body.appendChild(root);
  const entry=document.createElement('div');entry.id='mentry';document.body.appendChild(entry);
  const audioGesture=()=>{try{if(typeof unlockSamples==='function')unlockSamples()}catch{}try{if(typeof musicGesture==='function')musicGesture()}catch{}};

  function render(){
    const i=campaignPick,c=CAMPAIGNS[i],open=c.open(),n=c.stages.length,done=campaignDone(i)?n:clearedCount(i),k=nextMission(i),s=c.stages[k],info=STAGE_INFO[s]||{};
    const nav=`<nav class="cond">${[['base','base','Baza'],['camps','flag','Kampanie'],['hangar','plane','Hangar'],['recs','cup','Rekordy'],['ctl','pad','Sterowanie']].map(([id,ic,t])=>`<button data-tab="${id}" class="${homeTab===id?'on':''}"><span>${ICON[ic]||PAD_ICON}</span>${t}</button>`).join('')}</nav>`;
    let page='';
    if(homeTab==='base'){
      const over=state==='gameover'?`<div class="over cond">${typeof practiceResult!=='undefined'&&practiceResult?'TRENING · WYNIK ':'KONIEC LOTU · WYNIK '}${String(score).padStart(7,'0')}</div>`:'';
      const segs=Array.from({length:n},(_,j)=>`<i class="${j<done?'d':''}"></i>`).join('');
      const body=open?`<div class="lbl cond">NASTĘPNA MISJA · ${esc(info.roman||'')}</div><div class="next cond">${esc(info.title||'')}</div><div class="date">${esc(info.date||'')}</div>
        <div class="chips cond"><div><span>${ICON.shield}</span>${esc(plSentence(goalOf(s))||'Misja')}</div><div><span>${ICON.plane}</span>${esc(planeName(s))}</div><div><span>${ICON.clock}</span>${minutesText(missionMinutes(s))}</div></div>
        <button class="go cond" data-act="go"><span>${ICON.play}</span>${goLabel(i)}</button>`
        :`<div class="lbl cond">KAMPANIA ZAMKNIĘTA</div><div class="next cond" style="font-size:20px">${esc(c.key)}</div><button class="go cond off" data-tab="camps"><span>${ICON.lock}</span>ZMIEŃ KAMPANIĘ</button>`;
      page=`<div class="hero" style="background-image:url(${HERO[c.id]||c.bg})"><div class="title"><b>PIERWSZA<br>ESKADRA</b><div class="wings"><i></i><i></i></div></div><button class="gear" data-act="settings" aria-label="Ustawienia">${ICON.gear}</button></div>
        <div class="card">${over}<div class="camp cond">${esc(c.name)}</div><div class="years cond">${esc(c.years)}</div>
        <div class="prog"><div class="segs">${segs}</div><div class="count cond">${done} / ${n} MISJI</div></div><hr>${body}
        <div class="links cond"><button data-tab="camps">Zmień kampanię</button>${open?`<button data-act="map"><span>${ICON.map}</span>Mapa misji</button>`:''}${typeof histCard==='function'&&histCard(s)?`<button data-tab="hist" data-hist-go="${s}">Jak było naprawdę?</button>`:''}</div></div>`;
    }else if(homeTab==='camps'){
      page=`<h3 class="cond">KAMPANIE</h3><p class="sub">Wybierz kampanię. Zamknięte otwierają się po ukończeniu poprzedniej.</p>`+CAMPAIGNS.map((cc,j)=>{const o=cc.open(),nn=cc.stages.length,dd=campaignDone(j)?nn:clearedCount(j);
        return `<button class="cc ${j===i?'on':''} ${o?'':'lock'}" data-camp="${j}" style="background-image:url(${HERO[cc.id]||cc.bg})"><div class="ct"><b class="cond">${esc(cc.name)}</b><i class="cond">${esc(cc.years)} · ${nn} ${stageWord(nn).toLowerCase()}</i></div>
          <div class="st cond">${o?`<div class="segs">${Array.from({length:nn},(_,q)=>`<i class="${q<dd?'d':''}"></i>`).join('')}</div>${campaignDone(j)?'UKOŃCZONA ✓':dd+' / '+nn}`:`<span>${ICON.lock}</span>${esc(cc.key)}`}</div></button>`}).join('')+(typeof updatesHtml==='function'?updatesHtml(true):'');
    }else if(homeTab==='hist'&&typeof historyPageHtml==='function'){page=historyPageHtml(true)}else if(homeTab==='hangar'){page=hangarHtml()}else if(homeTab==='ctl'){
      page=`<h3 class="cond">STEROWANIE</h3><div style="padding:0 12px">${controlsPage(true)}</div>`;
    }else{
      const list=recordLists[i]||[];
      page=`<h3 class="cond">REKORDY</h3><div class="seg cond">${CAMPAIGNS.map((cc,j)=>`<button data-rec="${j}" class="${j===i?'on':''}">${esc(cc.name)}</button>`).join('')}</div>`+
        `<h4 class="wl-h cond">NAJLEPSI PILOCI · WSZYSCY</h4><div class="wl cond">${worldListHtml(i,'Jeszcze nikt nie zapisał wyniku. Twój może być pierwszy.')}</div><h4 class="wl-h cond">TWOJE WYNIKI</h4>`+
        (list.length?`<ol class="cond">${list.map((r,j)=>`<li><span>${j+1}. ${esc(r.name)}</span><em>${String(r.score).padStart(7,'0')}</em></li>`).join('')}</ol>`:`<p class="empty">Jeszcze nikt tu nie zapisał wyniku. Twój może być pierwszy.</p>`)+missionRecordsHtml(i);
    }
    const sheet=homeSettings?`<div class="sheet" data-act="closeset"><div class="cond" data-stop="1">
      <div class="row">Dźwięk<button class="tog ${muted?'':'on'}" data-act="sound">${muted?'WYŁĄCZONY':'WŁĄCZONY'}</button></div>
      <div class="row">Muzyka<button class="tog ${musicMuted?'':'on'}" data-act="music">${musicMuted?'WYŁĄCZONA':'WŁĄCZONA'}</button></div>
      ${document.documentElement.requestFullscreen?`<div class="row">Pełny ekran<button class="tog ${document.fullscreenElement?'on':''}" data-act="full">${document.fullscreenElement?'TAK':'NIE'}</button></div>`:''}
      <button class="close" data-act="closeset">ZAMKNIJ</button></div></div>`:'';
    root.innerHTML=`<div class="page">${page}<footer class="game-contact">Kontakt i uwagi do gry: <a href="mailto:halik.jakub@gmail.com">halik.jakub@gmail.com</a><br><a href="https://www.youtube.com/@PierwszaEskadra" target="_blank" rel="noopener">YouTube</a> · <a href="https://www.facebook.com/profile.php?id=61597488121034" target="_blank" rel="noopener">Facebook</a></footer></div>${nav}${sheet}`;
  }
  root.addEventListener('click',e=>{
    const el=e.target.closest('button,[data-act]');if(!el||!root.contains(el))return;
    if(el.classList.contains('sheet')&&e.target.closest('[data-stop]'))return;
    const act=el.dataset.act;audioGesture();
    if(el.dataset.airframe){hangarPick=el.dataset.airframe;homeSign=''}
    else if(el.dataset.tab){homeTab=el.dataset.tab;homeSign=''}
    else if(el.dataset.camp){const j=+el.dataset.camp;if(CAMPAIGNS[j].open()){pickCampaign(j,true);homeTab='base'}else sound(140,.12,'square',.03);homeSign=''}
    else if(el.dataset.rec){pickCampaign(+el.dataset.rec,true);homeSign=''}
    else if(act==='go'){if(state==='gameover')state='title';hide();launchMission(nextMission(campaignPick))}
    else if(act==='map'){if(state==='gameover')state='title';hide();openCampaignMap()}
    else if(act==='settings'){homeSettings=true;homeSign=''}
    else if(act==='closeset'){homeSettings=false;homeSign=''}
    else if(act==='sound'){setGameMuted(!muted);homeSign=''}
    else if(act==='music'){toggleWarMusic();homeSign=''}
    else if(act==='full'){(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch?.(()=>{});setTimeout(()=>{homeSign=''},300)}
    tick();
  });
  function hide(){root.classList.remove('on')}

  // score entry: three letters
  const A=NICK_ABC;
  function renderEntry(){
    entry.innerHTML=`<div class="t">ZAPISZ WYNIK</div><div class="s">${score.toLocaleString('pl-PL')} PKT</div><div class="letters">${homeLetters.map((l,j)=>`<div><button data-up="${j}">▲</button><b>${A[l]}</b><button data-down="${j}">▼</button></div>`).join('')}</div><button class="save" data-save="1">ZAPISZ</button>`;
  }
  entry.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
    if(b.dataset.up)homeLetters[+b.dataset.up]=(homeLetters[+b.dataset.up]+1)%A.length;
    else if(b.dataset.down)homeLetters[+b.dataset.down]=(homeLetters[+b.dataset.down]+A.length-1)%A.length;
    else if(b.dataset.save){initials=homeLetters.map(l=>A[l]).join('');saveRecord();entry.classList.remove('on');homeTab='recs';homeSign='';return}
    renderEntry()});

  function tick(){
    const show=phoneMode()&&onMenu()&&!mapOpen;
    root.classList.toggle('on',show);
    const scoring=phoneMode()&&state==='scoreentry';
    if(scoring&&!entry.classList.contains('on')){homeLetters=[...(typeof pilotNick==='function'&&pilotNick()||'A'.repeat(NICK_LEN))].map(c=>Math.max(0,NICK_ABC.indexOf(c)));renderEntry()}
    entry.classList.toggle('on',scoring);
    if(!show)return;
    const sign=[homeTab,campaignPick,state,score,homeSettings,muted,musicMuted,CAMPAIGNS.map((c,j)=>c.open()+':'+clearedCount(j)+':'+campaignDone(j)).join(','),(recordLists[campaignPick]||[]).length,homeTab==='recs'?worldSign():''].join('|');
    if(sign!==homeSign){homeSign=sign;render()}
  }
  setInterval(tick,150);tick();
}
