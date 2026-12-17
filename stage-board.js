'use strict';
// Shared mission bests ("Rekord eskadry"). Each new personal best of a mission waits in a queue
// until the pilot has a nick (leaderboard.js keeps it), then goes to Supabase in one batch.
// The stage records table shows, under each mission, the best entry of all players.
// The database keeps stage numbers to two decimals (20.625 comes back as 20.63), so look them up that way.
const stageKey=s=>String(Math.round(+s*100)/100);
let stageBest=null;   // {"1.5":{name,score,kills}}, null until loaded
(()=>{
  const QUEUE='gunbus1915.stageBoard.queue',SEEDED='gunbus1915.stageBoard.seeded',headers={apikey:WORLD_KEY};
  let fetchedAt=0,sending=false;
  const online=()=>typeof fetch==='function'&&!(typeof navigator!=='undefined'&&navigator.onLine===false);
  const queue=()=>{try{const q=JSON.parse(localStorage.getItem(QUEUE)||'{}');return q&&typeof q==='object'&&!Array.isArray(q)?q:{}}catch{return {}}};
  const keepQueue=q=>{try{localStorage.setItem(QUEUE,JSON.stringify(q))}catch{}};
  function enqueue(id,r){const q=queue(),old=q[id];if(old&&(old.score>r.score||old.score===r.score&&old.kills>=r.kills))return;q[id]={score:r.score,kills:r.kills};keepQueue(q)}
  // Bests flown before this board existed go out with the first batch.
  try{if(!localStorage.getItem(SEEDED)){for(const [id,r] of Object.entries(missionRecords))enqueue(id,r);localStorage.setItem(SEEDED,'1')}}catch{}
  async function load(){
    if(!online())return;fetchedAt=Date.now();
    try{
      const r=await fetch(`${WORLD_URL}/stage_best?select=stage,name,score,kills`,{headers});
      if(!r.ok)throw r.status;const rows=await r.json(),best={};
      if(Array.isArray(rows))for(const x of rows)if(x&&validNick(x.name)&&Number.isFinite(x.score))best[stageKey(x.stage)]={name:x.name,score:x.score,kills:x.kills};
      stageBest=best;worldStamp++;
    }catch{}
  }
  stageFlush=async function(){
    const name=pilotNick(),q=queue(),ids=Object.keys(q);
    if(sending||!name||!ids.length||!online())return;sending=true;
    try{
      const rows=ids.slice(0,60).map(id=>({stage:+id,score:q[id].score,kills:q[id].kills}));
      const r=await fetch(`${WORLD_URL}/rpc/submit_stages`,{method:'POST',headers:{...headers,'Content-Type':'application/json'},body:JSON.stringify({p_name:name,p_rows:rows})});
      if(r.ok||r.status===400){const left=queue();for(const x of rows){const k=String(x.stage);if(left[k]&&left[k].score===x.score&&left[k].kills===x.kills)delete left[k]}keepQueue(left);fetchedAt=0}
    }catch{}finally{sending=false}
  };
  const localBest=saveMissionBest;
  saveMissionBest=function(id,total,killsCount){
    const before=missionRecords[id];localBest(id,total,killsCount);const now=missionRecords[id];
    if(now&&now!==before){enqueue(String(id),now);stageFlush()}
  };
  const localHtml=missionRecordsHtml;
  missionRecordsHtml=function(i){
    if(Date.now()-fetchedAt>60000)load();
    const html=localHtml(i),me=pilotNick();
    // Under each mission name: the squadron record, i.e. the best of all players.
    return html.replace(/(<th scope="row"><small>MISJA (\d+)<\/small>)([^<]*)<\/th>/g,(m,head,k,name)=>{
      const s=CAMPAIGNS[i].stages[+k-1],b=stageBest&&stageBest[stageKey(s)];
      if(stageBest===null)return m;
      const line=b?`<span class="squad${b.name===me?' me':''}">Rekord eskadry: ${esc(b.name)} · ${b.score.toLocaleString('pl-PL')}</span>`:'<span class="squad">Rekord eskadry: —</span>';
      return `${head}${name}${line}</th>`;
    }).replace('Twoje najlepsze ukończone loty w tej przeglądarce.','Twoje najlepsze ukończone loty w tej przeglądarce; pod nazwą misji najlepszy wynik wszystkich graczy.');
  };
  if(typeof addEventListener==='function')addEventListener('online',()=>stageFlush());
  stageFlush();
})();
function stageFlush(){}
if(typeof document!=='undefined'&&document.head){const st=document.createElement('style');st.textContent='.mission-records .squad{display:block;margin-top:3px;font-size:12px;font-weight:400;letter-spacing:0;color:#8e9b84}.mission-records .squad.me{color:#ffe09a}';document.head.appendChild(st)}
