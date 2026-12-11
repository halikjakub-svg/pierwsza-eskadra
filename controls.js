// The STEROWANIE page shared by the computer's start screen (desktop.js) and the phone's (mobile-home.js):
// the controls, what each pickup does, the signs on the field and what scores.
// Pickup and sign icons are the panel's own drawings (panel.js), copied out as pictures.
const CTL_CSS=`
.ctlpage{display:grid;gap:20px;text-align:left;padding:26px;font-family:'Roboto Condensed','Arial Narrow',Arial,sans-serif}
.ctlpage .ctl-intro{padding:0 0 4px}.ctlpage .ctl-eyebrow{font-size:11px;letter-spacing:.18em;color:#ccb172}.ctlpage h3{margin:7px 0 5px;font:700 30px Georgia,serif;color:#f1e3bd}.ctlpage .ctl-intro p{margin:0;font-size:16px;line-height:1.5;color:#abbba9}
.ctlpage section{min-width:0;background:linear-gradient(145deg,#17271f,#101d17);border:1px solid #c9a65a44;border-radius:10px;padding:22px}
.ctlpage h5{margin:0 0 18px;font:700 18px Arial,sans-serif;letter-spacing:.02em;color:#e4c47a}
.ctlpage .ctl-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:20px}
.ctlpage ul{list-style:none;margin:0;padding:0}
.ctlpage li,#mhome .ctlpage li,#mhome .ctlpage li:first-child{display:grid;grid-template-columns:60px minmax(0,1fr);align-items:center;gap:16px;margin:0;padding:18px 0;border:0;border-bottom:1px solid #b69a5a20;border-radius:0;background:none;font:16px/1.5 Arial,sans-serif;letter-spacing:0;color:#d9e0d0;justify-content:initial}
.ctlpage li:last-child,#mhome .ctlpage li:last-child{border-bottom:0}.ctlpage .ctl-icon{display:grid;place-items:center;width:60px;height:60px;border-radius:14px;background:#d9bd7610;border:1px solid #d9bd7620}.ctlpage li img,.ctlpage li .gi{width:46px;height:46px;object-fit:contain}.ctlpage li b{display:block;color:#f3e5c1;font:700 18px/1.35 Arial,sans-serif;margin-bottom:5px}
#dhome .ctlpage .ctl-copy small,#mhome .ctlpage .ctl-copy small{display:block;font:16px/1.55 Arial,sans-serif;letter-spacing:0;color:#bcc9bd}
.ctlpage .ctl-points{grid-column:1/-1}.ctlpage .ctl-points ul{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}.ctlpage .ctl-points li,#mhome .ctlpage .ctl-points li{grid-template-columns:52px minmax(0,1fr);gap:12px;padding:16px;border:1px solid #c9a65a25;border-radius:12px;background:#0c191480;align-items:start}.ctlpage .ctl-points .ctl-icon{width:52px;height:52px}.ctlpage .ctl-points .gi,.ctlpage .ctl-points img{width:40px;height:40px}.ctlpage .pts{grid-column:2;justify-self:start;text-align:left;font:700 17px/1.4 Arial,sans-serif;letter-spacing:0;color:#f6d78f;background:none;border:0;padding:0}
.ctlpage .ctl-note{margin:20px 0 0;border-top:1px solid #b69a5a44;padding:18px 0 0;font:16px/1.6 Arial,sans-serif;color:#bcc9bd}.ctlpage .ctl-note b{color:#e8c77d}#dhome .ctlpage .ctl-note small,#mhome .ctlpage .ctl-note small{font:13px/1.6 Arial,sans-serif;letter-spacing:.03em}
.ctlpage .ctl-keys{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}.ctlpage .ctl-key{display:flex;flex-direction:column;justify-content:center;gap:8px;min-height:84px;padding:12px 15px;border:1px solid #b69a5a33;border-radius:7px;background:#0d1914}.ctlpage .ctl-key:first-child{grid-column:span 2}.ctlpage .ctl-key strong{font-size:15px;font-weight:600;color:#c3d0be}.ctlpage .ctl-caps{min-height:29px;display:flex;align-items:center;flex-wrap:wrap;gap:4px;color:#e3d4a9;font-size:15px}
.ctlpage kbd{display:inline-grid;place-items:center;min-width:26px;min-height:28px;padding:2px 6px;border:1px solid #ddcc9955;border-bottom:3px solid #776f50;border-radius:4px;background:linear-gradient(#ede4cb,#c1bba4);font:700 14px monospace;color:#1b281d;text-align:center}.ctlpage .ctl-slash{margin:0 5px;color:#899b86}
.ctlpage .ctl-keyhint{margin:15px 0 0;font-size:14px;color:#9fb09b;line-height:1.6}
@media(max-width:1100px){.ctlpage{padding:20px}.ctlpage .ctl-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.ctlpage .ctl-points{grid-column:1/-1}.ctlpage .ctl-points ul{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));column-gap:24px}.ctlpage .ctl-keys{grid-template-columns:repeat(2,minmax(0,1fr))}}
#mhome .ctlpage{padding:10px 0 24px;gap:16px}#mhome .ctlpage .ctl-grid{grid-template-columns:1fr}#mhome .ctlpage section{padding:18px}#mhome .ctlpage .ctl-points ul{display:block}#mhome .ctlpage .ctl-keys{grid-template-columns:repeat(2,minmax(0,1fr))}#mhome .ctlpage h3{font-size:25px}#mhome .ctlpage li span{text-align:left}`;
if(typeof document!=='undefined'&&document.head){const st=document.createElement('style');st.textContent=CTL_CSS;document.head.appendChild(st)}

const CTL_PICKUPS=[['repair','Naprawa','łata kadłub'],['ammo','Amunicja','zapas bomb'],['weapon','S · W · Z','broń: szybka, rozrzut, zapalająca — litera się zmienia, łap tę, którą chcesz'],['double','×2','podwójne punkty przez chwilę'],['shield','Tarcza','wytrzyma jedno trafienie'],['rocket','Rakiety','pociski na cele naziemne i bombowce (1915–1920)'],['wing','Skrzydłowy','dołącza do szyku i strzela razem z Tobą']];
const CTL_SIGNS=[['flak','Czerwony krąg','zaraz wybuchnie szrapnel — uciekaj z niego'],['balloon','Balon obserwacyjny','zestrzel: spadnie apteczka'],['flag','Czerwona chorągiewka','skład amunicji: wybucha od karabinu i odpala sąsiednie'],['formation','Cała formacja','zestrzelona do ostatniego = premia'],['streak','Seria zestrzeleń','mnożnik punktów aż do ×4'],['loop','Bomba tuż po pętli','precyzyjne trafienie']];
// Ground targets drawn here: a man, a trench, a bunker, a precise raid.
const CTL_GROUND={
  man:'<svg class="gi" viewBox="0 0 34 34"><g fill="#c9b680"><circle cx="11" cy="10" r="3"/><rect x="8.5" y="14" width="5" height="9" rx="2"/><circle cx="23" cy="12" r="3"/><rect x="20.5" y="16" width="5" height="9" rx="2"/></g><path d="M6 28h22" stroke="#6f6447" stroke-width="2"/></svg>',
  trench:'<svg class="gi" viewBox="0 0 34 34"><path d="M4 22l7-6 6 5 6-6 7 5" fill="none" stroke="#5b4a2c" stroke-width="6" stroke-linejoin="round"/><path d="M4 22l7-6 6 5 6-6 7 5" fill="none" stroke="#a8946a" stroke-width="1.5" stroke-linejoin="round"/></svg>',
  bunker:'<svg class="gi" viewBox="0 0 34 34"><path d="M6 24q11-16 22 0z" fill="#7d7560" stroke="#3a3528" stroke-width="1.5"/><rect x="12" y="19" width="10" height="2.5" fill="#1d1a14"/></svg>',
  precise:'<svg class="gi" viewBox="0 0 34 34"><circle cx="17" cy="17" r="11" fill="none" stroke="#e0533c" stroke-width="2"/><circle cx="17" cy="17" r="5" fill="none" stroke="#e0533c" stroke-width="2"/><path d="M17 2v8M17 24v8M2 17h8M24 17h8" stroke="#ffe09a" stroke-width="2"/></svg>'};
const CTL_POINTS=[['man','Żołnierz w wybuchu bomby','+25 · jeździec +40'],['trench','Okop trafiony bombą','+150'],['bunker','Gniazdo km, bunkier, skład, działo','+400'],['precise','Nalot precyzyjny — 5 i więcej żołnierzy jedną bombą','+300'],['formation','Cała formacja zestrzelona','premia'],['balloon','Balon obserwacyjny','+800']];

const ctlIcons={};
function ctlIcon(kind){
  if(ctlIcons[kind])return ctlIcons[kind];
  const c=typeof document!=='undefined'&&document.querySelector(`canvas[data-icon="${kind}"]`);
  if(c&&typeof PANEL_ITEMS!=='undefined'&&PANEL_ITEMS[kind]&&!panelIconsDone){try{panelItemIcons();panelIconsDone=true}catch(e){}}
  try{if(c&&c.width&&(typeof panelIconsDone==='undefined'||panelIconsDone||!(typeof PANEL_ITEMS!=='undefined'&&PANEL_ITEMS[kind])))ctlIcons[kind]=c.toDataURL()}catch(e){}
  return ctlIcons[kind]||'';
}
const ctlImg=k=>{if(CTL_GROUND[k])return CTL_GROUND[k];const u=ctlIcon(k);return u?`<img alt="" src="${u}">`:'<span class="gi"></span>'};
const ctlEsc=s=>String(s).replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));
function controlsPage(touch){
  const keys=touch
    ?[['Przeciągaj palcem','samolot leci za palcem i strzela sam'],['BOMBA','przycisk po lewej'],['PĘTLA','unik — chwila nietykalności'],['RAKIETY','gdy są w etapie'],['❚❚','pauza']]
    :[['<kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd><span class="ctl-slash">/</span><kbd>↑</kbd><kbd>↓</kbd><kbd>←</kbd><kbd>→</kbd>','Ruch'],['<kbd>SPACJA</kbd>','Ogień'],['<kbd>B</kbd>','Bomba'],['<kbd>X</kbd>','Pętla — unik'],['<kbd>R</kbd>','Rakiety, gdy są dostępne'],['<kbd>ESC</kbd><kbd>P</kbd>','Pauza'],['<kbd>M</kbd><kbd>N</kbd>','Dźwięk · muzyka']];
  const li=(ic,b,t)=>`<li><span class="ctl-icon" aria-hidden="true">${ic}</span><span class="ctl-copy"><b>${b}</b><small>${t}</small></span></li>`;
  return `<div class="ctlpage">
    <header class="ctl-intro"><span class="ctl-eyebrow">PODRĘCZNIK PILOTA</span><h3>Przygotuj się do lotu</h3><p>Sterowanie, wsparcie i zasady zdobywania punktów.</p></header>
    <section class="ctl-flight"><h5>STEROWANIE</h5><div class="ctl-keys">${keys.map(([k,t])=>`<div class="ctl-key"><div class="ctl-caps">${touch?`<b>${k}</b>`:k}</div><strong>${t}</strong></div>`).join('')}</div>${touch?'':`<p class="ctl-keyhint">Wstęp i odprawa: <b>Spacja</b> — dalej · <b>Enter</b> — od razu do lotu.</p>`}</section>
    <div class="ctl-grid">
    <section><h5>ZRZUTY NA SPADOCHRONACH</h5><ul>${CTL_PICKUPS.map(([k,b,t])=>li(ctlImg(k),b,ctlEsc(t))).join('')}</ul></section>
    <section><h5>NA POLU WALKI</h5><ul>${CTL_SIGNS.map(([k,b,t])=>li(ctlImg(k),b,ctlEsc(t))).join('')}</ul></section>
    <section class="ctl-points"><h5>PUNKTACJA</h5><ul>${CTL_POINTS.map(([k,b,p])=>`<li><span class="ctl-icon" aria-hidden="true">${ctlImg(k)}</span><span>${ctlEsc(b)}</span><span class="pts">${p}</span></li>`).join('')}</ul>
      <p class="ctl-note"><b>+2000 za czysty lot</b><br>Ukończ etap bez jednego trafienia.<br><small>PUNKTY ZA CELE NAZIEMNE I POWIETRZNE</small></p></section>
    </div></div>`;
}
