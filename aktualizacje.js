'use strict';
// AKTUALIZACJE GRY: what is new, as brass-medal tiles under the campaign panels (KAMPANIE page,
// desktop and phone). Newest first; add a line at the top with every visible change.
// Loaded after ui-medals.js (uiMedal) and before nothing in particular: pages call updatesHtml().
const GAME_UPDATES=[
  ['19.12.2026','map','Rozbite stanowiska','Po trafieniu zostaje osmalony dół z rozrzuconymi workami, żarem i dymem, który po chwili się rozwiewa.'],
  ['18.12.2026','loop','Koniec z lagiem nad Dieppe','Szukanie łąk dla krów nie spowalnia już całej gry. Blenheimy nie wchodzą na tablicę raportu po locie.'],
  ['18.12.2026','loop','Płynniej w długich kampaniach','Filmy z odpraw nie zostają już w pamięci po starcie misji, więc gra nie zwalnia z każdą kolejną planszą.'],
  ['18.12.2026','rocket','Znajdzki broni','Litera S, W albo Z nie zmienia się już tuż przed zebraniem. Rozrzut leci szerzej i świeci na śniegu.'],
  ['18.12.2026','brief','Zakładka Historia','Jak było naprawdę w każdej misji: fakty, ciekawostki i to, co w grze jest fikcją.'],
  ['18.12.2026','cup','Rangi w rekordach','Przy nicku na wspólnej tablicy widać pagon i stopień pilota. Nowe mosiężne ikonki w całej grze.'],
  ['18.12.2026','star','Raport po locie','Nowa tablica podsumowania z medalami 3D: zestrzelenia, cele, premie.'],
  ['18.12.2026','map','Żywe mapy','Krowy na łąkach, owce w górach, dym z kominów, płonące szyby naftowe pod Gorlicami.'],
  ['18.12.2026','hangar','Duże samoloty w 3D','Cień, przechyły i płonące silniki. Nowe forty Przemyśla, hangary Ławicy i ułani z lancami.'],
  ['18.12.2026','snd','Dźwięk strzałów','Większa moc to cięższy huk, a skrzydłowi dokładają własne karabiny.'],
  ['17.12.2026','rocket','Nowe misje na Wschodzie','Moskwa 1941 i Czerniaków 1944, nowe czołgi i pojazdy, filmowe odprawy we wszystkich misjach.'],
  ['17.12.2026','loop','Wynik kampanii','Liczy się suma Twoich najlepszych misji, jeden wiersz na pilota.'],
  ['16.12.2026','brief','Odprawy z lektorem','Filmowe odprawy z narracją w całej kampanii Na Zachodzie.']
];
const UPDATES_SHOWN=6;
let updatesAll=false;
function updatesHtml(phone){
  const list=updatesAll?GAME_UPDATES:GAME_UPDATES.slice(0,UPDATES_SHOWN),medal=k=>typeof uiMedal==='function'?uiMedal(k):'';
  return `<section class="upd${phone?' phone':''}"><h4>AKTUALIZACJE GRY</h4><div class="upd-grid">${list.map(([d,k,t,p])=>`<div class="upd-card"><span class="upd-m">${medal(k)}</span><div><em>${d}</em><b>${t}</b><p>${p}</p></div></div>`).join('')}</div>${GAME_UPDATES.length>UPDATES_SHOWN?`<button class="upd-more" data-upd-more="1">${updatesAll?'POKAŻ MNIEJ':'WSZYSTKIE AKTUALIZACJE'}</button>`:''}</section>`;
}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-upd-more]');if(!b)return;
  updatesAll=!updatesAll;const s=b.closest('.upd');if(s)s.outerHTML=updatesHtml(s.classList.contains('phone'))},true);
(()=>{const st=document.createElement('style');st.textContent=`
.upd{padding:4px 20px 22px}
.upd h4{margin:4px 0 12px;font-size:13px;letter-spacing:.14em;color:#c8a85e;display:flex;align-items:center;gap:12px}
.upd h4:after{content:'';flex:1;height:1px;background:#b69a5a44}
.upd-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:12px}
.upd-card{display:flex;gap:14px;align-items:flex-start;padding:14px 16px;border:1px solid #b69a5a55;border-radius:8px;background:linear-gradient(#16261d,#101c16);box-shadow:inset 0 1px 0 #ffffff0d}
.upd-m{flex:0 0 46px;width:46px;height:46px}
.upd-m .uim{display:block;width:46px;height:46px}
.upd-card em{display:block;font-style:normal;font-size:11px;letter-spacing:.08em;color:#8e9b84}
.upd-card b{display:block;margin:2px 0 4px;font-size:17px;color:#f0deaa;letter-spacing:.02em}
.upd-card p{margin:0;font:14px/1.45 Georgia,serif;color:#d9d0b8}
.upd .upd-more{display:block;width:auto;margin:14px auto 0;padding:8px 22px;border-radius:16px;border:1px solid #b69a5a;background:#0c1713;color:#e8dfc7;font:inherit;font-size:13px;letter-spacing:.08em;box-shadow:none;cursor:pointer}
.upd .upd-more:hover{color:#ffe09a}
.upd.phone{padding:6px 12px 18px}
.upd.phone .upd-grid{grid-template-columns:1fr;gap:8px}
#mhome .upd h4{margin:10px 0 10px;font-size:13px;color:#c8a85e}
.upd.phone .upd-card{padding:10px 12px}
.upd.phone .upd-card b{font-size:16px}
`;document.head.appendChild(st)})();
