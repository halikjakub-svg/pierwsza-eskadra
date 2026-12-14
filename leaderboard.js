'use strict';
// Shared record list for all players (Supabase). The local lists in recordLists stay as they are;
// this adds worldLists[campaign] = the ten best scores anyone has posted, and posts each saved
// record. Without a connection the game simply keeps its local records.
const WORLD_URL='https://vyszvexhoahjuxumeawq.supabase.co/rest/v1',WORLD_KEY='sb_publishable_1zXDOmniLnIEbbV8vCfmvA_b3HtGw_-';
// null: not asked yet, false: no connection, []: nobody has posted yet
const worldLists=CAMPAIGNS.map(()=>null);
let worldStamp=0;
// The pilot's nick: the last one saved with a record. It fills the letters of the next entry
// and signs the mission bests sent by stage-board.js.
const PILOT_NICK='gunbus1915.pilotNick';
function pilotNick(){try{const n=localStorage.getItem(PILOT_NICK);return validNick(n)&&n.length===NICK_LEN?n:''}catch{return ''}}
(()=>{
  const PENDING='gunbus1915.world.pending',headers={apikey:WORLD_KEY};
  const fetched=CAMPAIGNS.map(()=>0);
  const online=()=>typeof fetch==='function'&&!(typeof navigator!=='undefined'&&navigator.onLine===false);
  async function load(i){
    if(!online())return;fetched[i]=Date.now();
    try{
      const r=await fetch(`${WORLD_URL}/scores?select=name,score&campaign=eq.${i}&order=score.desc,created_at.asc&limit=10`,{headers});
      if(!r.ok)throw r.status;const rows=await r.json();
      worldLists[i]=Array.isArray(rows)?rows.filter(x=>x&&validNick(x.name)&&Number.isFinite(x.score)):[];worldStamp++;
    }catch{if(!worldLists[i]){worldLists[i]=false;worldStamp++}}
  }
  // Fresh enough for a minute; the records page asks for this on every draw.
  worldRefresh=function(i){if(i>=0&&i<CAMPAIGNS.length&&Date.now()-fetched[i]>60000)load(i)};
  const pending=()=>{try{const p=JSON.parse(localStorage.getItem(PENDING)||'[]');return Array.isArray(p)?p:[]}catch{return[]}};
  const keep=p=>{try{localStorage.setItem(PENDING,JSON.stringify(p.slice(-5)))}catch{}};
  async function post(entry){
    try{
      const r=await fetch(`${WORLD_URL}/rpc/submit_score`,{method:'POST',headers:{...headers,'Content-Type':'application/json'},body:JSON.stringify({p_campaign:entry.c,p_name:entry.n,p_score:entry.s})});
      return r.ok||r.status===400;   // 400: the server refused this score for good, do not retry it
    }catch{return false}
  }
  async function flush(){
    if(!online())return;const left=[];
    for(const e of pending())if(!(await post(e)))left.push(e);
    keep(left);CAMPAIGNS.forEach((_,i)=>{fetched[i]=0});worldStamp++;
  }
  const localSave=saveRecord;
  saveRecord=function(){
    const already=recordSaved,c=campaignOfStage(stage),s=score,n=initials;
    localSave();
    if(already||!validNick(n))return;
    try{localStorage.setItem(PILOT_NICK,n)}catch{}
    if(typeof stageFlush==='function')stageFlush();
    if(!(s>0))return;
    keep([...pending(),{c,n,s:Math.round(s)}]);flush().then(()=>load(c));
  };
  // A new entry starts from the pilot's own nick, so a regular only presses ENTER.
  const localEnter=enterRecord;
  enterRecord=function(){localEnter();const n=pilotNick();if(state==='scoreentry'&&n)initials=n};
  if(typeof addEventListener==='function')addEventListener('online',flush);
  flush();
})();
function worldRefresh(){}
// The shared list as HTML (one campaign): rows like the local lists, the player's own nick in gold.
function worldListHtml(i,empty){
  worldRefresh(i);const w=worldLists[i];
  if(w===null)return '<p class="wl-note">Wczytuję tablicę…</p>';
  if(w===false)return '<p class="wl-note">Brak połączenia z tablicą — wyniki zapiszą się, gdy wróci internet.</p>';
  if(!w.length)return `<p class="wl-note">${empty}</p>`;
  const mine=new Set((recordLists[i]||[]).map(r=>r.name));
  return `<ol>${w.map((r,q)=>`<li class="${mine.has(r.name)?'me':''}"><span>${q+1}. ${esc(r.name)}</span><em>${String(r.score).padStart(7,'0')}</em></li>`).join('')}</ol>`;
}
const worldSign=()=>worldStamp+':'+Math.floor(Date.now()/60000);
