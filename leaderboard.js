'use strict';
// Shared record list for all players (Supabase). The local lists in recordLists stay as they are;
// this adds worldLists[campaign] = the ten best pilots, and posts each saved
// record. Without a connection the game simply keeps its local records.
const WORLD_URL='https://vyszvexhoahjuxumeawq.supabase.co/rest/v1',WORLD_KEY='sb_publishable_1zXDOmniLnIEbbV8vCfmvA_b3HtGw_-';
// null: not asked yet, false: no connection, []: nobody has posted yet
const worldLists=CAMPAIGNS.map(()=>null);
let worldStamp=0;
// The database keeps stage numbers to two decimals (20.625 comes back as 20.63), so look them up that way.
const stageKey=s=>String(Math.round(+s*100)/100);
// A campaign's missions, bonus ones included even before this player has opened them.
const campaignMissions=i=>{const c=CAMPAIGNS[i],extra=[...(c.bonus||[]),...(typeof west45!=='undefined'&&c===west45?[STAGE_LEGEND]:[])];return [...new Set([...c.stages,...extra])]};
// The campaign result of each pilot: the sum of their best scores over its missions. A single
// flight that scored more (say, from before mission bests were kept) still counts. One row a pilot.
function campaignRanking(i,flights,missions){
  const own=new Set(campaignMissions(i).map(stageKey)),best={},sum={};
  for(const x of missions){const k=stageKey(x.stage);if(!own.has(k))continue;const b=best[x.name]=best[x.name]||{};b[k]=Math.max(b[k]||0,x.score)}
  for(const n in best)sum[n]=Object.values(best[n]).reduce((a,v)=>a+v,0);
  for(const x of flights)sum[x.name]=Math.max(sum[x.name]||0,x.score);
  // the highest rank a pilot has signed a record with (records sent before ranks were kept have none)
  const rank={};for(const x of flights)if(Number.isInteger(x.rank))rank[x.name]=Math.max(rank[x.name]??-1,x.rank);
  return Object.entries(sum).map(([name,score])=>(name in rank?{name,score,rank:rank[name]}:{name,score})).filter(r=>r.score>0).sort((a,b)=>b.score-a.score).slice(0,10);
}
// The pilot's nick: the last one saved with a record. It fills the letters of the next entry
// and signs the mission bests sent by stage-board.js.
const PILOT_NICK='gunbus1915.pilotNick';
function pilotNick(){try{const n=localStorage.getItem(PILOT_NICK);return validNick(n)&&n.length===NICK_LEN?n:''}catch{return ''}}
(()=>{
  const PENDING='gunbus1915.world.pending',headers={apikey:WORLD_KEY};
  const fetched=CAMPAIGNS.map(()=>0);
  const online=()=>typeof fetch==='function'&&!(typeof navigator!=='undefined'&&navigator.onLine===false);
  const good=rows=>(Array.isArray(rows)?rows:[]).filter(x=>x&&validNick(x.name)&&Number.isFinite(x.score));
  // Every pilot's mission results, best first, shared by all the campaign lists for a few seconds.
  let missionsAt=0,missionsAsk=null;
  async function askMissions(){
    const all=[];
    for(let from=0;from<10000;from+=1000){
      const r=await fetch(`${WORLD_URL}/stage_scores?select=stage,name,score&order=score.desc,id.asc&limit=1000&offset=${from}`,{headers});
      if(!r.ok)throw r.status;const rows=await r.json();all.push(...good(rows));if(!Array.isArray(rows)||rows.length<1000)break;
    }
    return all;
  }
  function missions(){if(!missionsAsk||Date.now()-missionsAt>20000){missionsAt=Date.now();missionsAsk=askMissions();missionsAsk.catch(()=>{missionsAsk=null})}return missionsAsk}
  worldStale=function(){missionsAsk=null;CAMPAIGNS.forEach((_,i)=>{fetched[i]=0});worldStamp++};
  async function load(i){
    if(!online())return;fetched[i]=Date.now();
    try{
      const ask=cols=>fetch(`${WORLD_URL}/scores?select=${cols}&campaign=eq.${i}&order=score.desc,created_at.asc&limit=1000`,{headers});
      let [r,flown]=await Promise.all([ask('name,score,rank'),missions()]);
      if(!r.ok)r=await ask('name,score');   // the rank column is not there until ranks.sql has been run
      if(!r.ok)throw r.status;
      worldLists[i]=campaignRanking(i,good(await r.json()),flown);worldStamp++;
    }catch{if(!worldLists[i]){worldLists[i]=false;worldStamp++}}
  }
  // Fresh enough for a minute; the records page asks for this on every draw.
  worldRefresh=function(i){if(i>=0&&i<CAMPAIGNS.length&&Date.now()-fetched[i]>60000)load(i)};
  const pending=()=>{try{const p=JSON.parse(localStorage.getItem(PENDING)||'[]');return Array.isArray(p)?p:[]}catch{return[]}};
  const keep=p=>{try{localStorage.setItem(PENDING,JSON.stringify(p.slice(-5)))}catch{}};
  async function post(entry){
    try{
      const send=body=>fetch(`${WORLD_URL}/rpc/submit_score`,{method:'POST',headers:{...headers,'Content-Type':'application/json'},body:JSON.stringify(body)});
      const base={p_campaign:entry.c,p_name:entry.n,p_score:entry.s};
      let r=Number.isInteger(entry.r)?await send({...base,p_rank:entry.r}):await send(base);
      if(r.status===404)r=await send(base);   // a server without ranks.sql knows only the three-argument call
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
    keep([...pending(),{c,n,s:Math.round(s),...(typeof rankOf==='function'&&typeof serviceTotal!=='undefined'?{r:rankOf(serviceTotal)}:{})}]);flush().then(()=>load(c));
  };
  // A new entry starts from the pilot's own nick, so a regular only presses ENTER.
  const localEnter=enterRecord;
  enterRecord=function(){localEnter();const n=pilotNick();if(state==='scoreentry'&&n)initials=n};
  if(typeof addEventListener==='function')addEventListener('online',flush);
  flush();
})();
function worldRefresh(){}
function worldStale(){}
// The shared list as HTML (one campaign): rows like the local lists, the player's own nick in gold.
// the Polish army's own abbreviations of the ranks, in the order of RANKS (ranks.js)
const RANK_SHORT=['SZER.','KPR.','PLUT.','SIERŻ.','CHOR.','PPOR.','POR.','KPT.','MJR','PPŁK','PŁK'];
function worldListHtml(i,empty){
  worldRefresh(i);const w=worldLists[i];
  if(w===null)return '<p class="wl-note">Wczytuję tablicę…</p>';
  if(w===false)return '<p class="wl-note">Brak połączenia z tablicą — wyniki zapiszą się, gdy wróci internet.</p>';
  if(!w.length)return `<p class="wl-note">${empty}</p>`;
  const mine=new Set((recordLists[i]||[]).filter(r=>!r.sum).map(r=>r.name));mine.add(pilotNick());
  const has=r=>Number.isInteger(r.rank)&&typeof insigniaSvg==='function'&&typeof RANKS!=='undefined'&&RANKS[r.rank];
  const rk=r=>has(r)?`<i class="wl-rank" title="${RANKS[r.rank][0]}">${insigniaSvg(r.rank)}</i>`:'';
  const ab=r=>has(r)?` <small class="wl-rk" title="${RANKS[r.rank][0]}">${RANK_SHORT[r.rank]}</small>`:'';
  return `<ol>${w.map((r,q)=>`<li class="${mine.has(r.name)?'me':''}"><span>${q+1}. ${rk(r)}${esc(r.name)}${ab(r)}</span><em>${String(r.score).padStart(7,'0')}</em></li>`).join('')}</ol>`;
}
const worldSign=()=>worldStamp+':'+Math.floor(Date.now()/60000);
(()=>{if(typeof document==='undefined'||!document.createElement)return;const css=document.createElement('style');
  css.textContent='.wl-rank{display:inline-block;width:14px;height:21px;margin:0 7px -5px 0;vertical-align:baseline}.wl-rk{font-size:.72em;letter-spacing:.06em;color:#a9b5a0;margin-left:4px}.wl-rank svg{width:100%;height:100%;display:block}';
  (document.head||document.documentElement)?.appendChild?.(css)})();
