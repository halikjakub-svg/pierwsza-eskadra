// The STEROWANIE page shared by the computer's start screen (desktop.js) and the phone's (mobile-home.js):
// the controls, what each pickup does, the signs on the field and what scores.
// Pickup and sign icons are the panel's own drawings (panel.js), copied out as pictures.
const CTL_CSS=`
.ctlpage{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:14px;text-align:left}
.ctlpage section{background:#0f1c17cc;border:1px solid #c9a65a44;border-radius:6px;padding:12px 14px}
.ctlpage h5{margin:0 0 8px;font:700 15px 'Roboto Condensed','Arial Narrow',Arial,sans-serif;letter-spacing:.08em;color:#e1bd6d}
.ctlpage ul{list-style:none;margin:0;padding:0}.ctlpage li{display:flex;align-items:center;gap:10px;padding:4px 0;font-size:14px;line-height:1.25;color:#e8dfc7}
.ctlpage li img,.ctlpage li .gi{flex:0 0 34px;width:34px;height:34px}.ctlpage li b{color:#ffe09a}
.ctlpage kbd{display:inline-block;min-width:20px;padding:1px 5px;margin-right:3px;border:1px solid #c9a65a88;border-radius:3px;background:#22302a;font:12px monospace;color:#f1e3bd;text-align:center}
.ctlpage li,#mhome .ctlpage li,#mhome .ctlpage li:first-child{justify-content:flex-start;margin:0;padding:4px 0;border:0;border-radius:0;background:none;font-size:14px;color:#e8dfc7}
#mhome .ctlpage{grid-template-columns:1fr}#mhome .ctlpage li span{text-align:left}
.ctlpage .pts{margin-left:auto;font:700 13px monospace;color:#ffe09a;white-space:nowrap}`;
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
    :[['<kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> / strzałki','ruch'],['<kbd>SPACJA</kbd>','ogień'],['<kbd>B</kbd>','bomba'],['<kbd>X</kbd>','pętla — unik'],['<kbd>R</kbd>','rakiety (gdy są w etapie)'],['<kbd>ESC</kbd> <kbd>P</kbd>','pauza'],['<kbd>M</kbd> <kbd>N</kbd>','dźwięk · muzyka'],['<kbd>SPACJA</kbd> w filmie','pomija wstęp i odprawę']];
  const li=(ic,b,t,p)=>`<li>${ic}<span><b>${b}</b> — ${t}</span>${p?`<span class="pts">${p}</span>`:''}</li>`;
  return `<div class="ctlpage">
    <section><h5>STEROWANIE</h5><ul>${keys.map(([k,t])=>`<li><span>${touch?`<b>${k}</b>`:k}</span><span>— ${t}</span></li>`).join('')}</ul></section>
    <section><h5>ZRZUTY NA SPADOCHRONACH</h5><ul>${CTL_PICKUPS.map(([k,b,t])=>li(ctlImg(k),b,ctlEsc(t))).join('')}</ul></section>
    <section><h5>NA POLU WALKI</h5><ul>${CTL_SIGNS.map(([k,b,t])=>li(ctlImg(k),b,ctlEsc(t))).join('')}</ul></section>
    <section><h5>PUNKTY ZA CELE NAZIEMNE</h5><ul>${CTL_POINTS.map(([k,b,p])=>`<li>${ctlImg(k)}<span>${ctlEsc(b)}</span><span class="pts">${p}</span></li>`).join('')}</ul>
      <p style="margin:8px 0 0;font-size:13px;color:#b6a274">Na koniec etapu: <b style="color:#ffe09a">czysty lot</b> bez jednego trafienia +2000.</p></section>
  </div>`;
}
