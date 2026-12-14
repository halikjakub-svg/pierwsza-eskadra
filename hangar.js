'use strict';
// Completed flights only. Existing personal bests cannot establish a historical flight count.
const hangarKey='gunbus1915.hangar.v1';
let hangarPick='',flightLog={};
try{
  const log=JSON.parse(localStorage.getItem(hangarKey)||'{}');
  if(log&&typeof log==='object'&&!Array.isArray(log))flightLog=log;
}catch{}
const hangarContinue=continueTally;
continueTally=function(){
  const f=finale,id=battles[stage-1]?.player,awards=stageStats?.flightMedals?.slice()||[];
  const eligible=id&&f?.phase==='tally'&&state==='play'&&f.age>=1.6;
  const result=hangarContinue();
  if(eligible&&result&&finale!==f){
    const entry=flightLog[id]??={flights:0,medals:[]};
    entry.flights++;
    entry.medals=[...new Set([...entry.medals,...awards])];
    try{localStorage.setItem(hangarKey,JSON.stringify(flightLog))}catch{}
  }
  return result;
};
function hangarFleet(){
  const fleet=new Map();
  CAMPAIGNS.forEach((c,i)=>c.stages.forEach((s,k)=>{
    const id=battles[s-1]?.player,plane=aircraftCatalog[id];
    if(!plane)return;
    if(!fleet.has(id))fleet.set(id,{id,name:planeName(s),image:id==='balilla'?'assets/balilla-topdown-v1.png':plane.art,
      first:s,campaign:c.name,open:false,best:null});
    const p=fleet.get(id),record=missionRecords[s];
    if((c.open()&&k<=clearedCount(i))||record||flightLog[id]?.flights)p.open=true;
    if(record)p.best=Math.max(p.best??0,record.score);
  }));
  return [...fleet.values()];
}
function hangarHtml(){
  const fleet=hangarFleet(),p=fleet.find(a=>a.id===hangarPick)||fleet[0];
  const entry=flightLog[p.id],awards=(entry?.medals||[]).map(medalById).filter(Boolean);
  const title=esc(STAGE_INFO[p.first].title);
  return `<section class="hangar"><header><strong>HANGAR PILOTA</strong><span>${fleet.filter(a=>a.open).length} / ${fleet.length} MASZYN</span></header>
    <div class="hangar-view"><div class="hangar-display ${p.open?'':'sealed'}"><img src="${p.image}" alt="${esc(p.name)}"><span>${p.open?'PIERWSZY LOT':'ODBLOKUJ W MISJI'} · ${title}</span></div>
    <div class="hangar-log"><small>${esc(p.campaign)}</small><h2>${esc(p.name)}</h2>
    <p>${p.open?esc(AIRCRAFT_NOTES[p.id]||''):'Dotrzyj do misji „'+title+'”, żeby poznać tę maszynę.'}</p>
    <div class="hangar-data"><div><small>Ukończone loty</small><b>${p.open?entry?.flights||0:'—'}</b></div><div><small>Rekord misji</small><b>${p.best?.toLocaleString('pl-PL')??'—'}</b></div></div>
    <small>Odznaczenia</small><div class="hangar-awards">${awards.map(m=>`<span>${medalSvg(m,false)}${esc(m.name)}</span>`).join('')||'Brak odznaczeń na tej maszynie'}</div></div></div>
    <div class="hangar-list">${fleet.map(a=>`<button data-airframe="${a.id}" aria-pressed="${p===a}" class="${a.open?'':'sealed'}"><img src="${a.image}" alt=""><span>${esc(a.name)}</span>${a.open?'':'<small>Zablokowany</small>'}</button>`).join('')}</div>
    <p>Loty i odznaczenia liczymy od otwarcia hangaru. Rekordy obejmują też wcześniejsze zapisane wyniki i treningi na tym urządzeniu.</p></section>`;
}
