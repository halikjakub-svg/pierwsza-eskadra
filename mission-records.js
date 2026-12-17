'use strict';
// Personal bests for completed missions; campaign totals remain separate.
const MISSION_RECORDS_KEY='gunbus1915.missionRecords.v1';
let missionRecords={};
try{
  const saved=JSON.parse(localStorage.getItem(MISSION_RECORDS_KEY)||'{}');
  if(saved&&typeof saved==='object'&&!Array.isArray(saved))for(const [id,r] of Object.entries(saved)){
    if(r&&Number.isSafeInteger(r.score)&&r.score>=0&&Number.isSafeInteger(r.kills)&&r.kills>=0)missionRecords[id]={score:r.score,kills:r.kills};
  }
}catch{}
let missionRecordStart=score,missionRecordSaved=false;
function resetMissionRecord(){missionRecordStart=score;missionRecordSaved=false}
const missionRecordStartStage=startStage;
startStage=function(n){const result=missionRecordStartStage(n);resetMissionRecord();return result};
const missionRecordStartRun=start;
start=function(){const result=missionRecordStartRun();if(state==='play')resetMissionRecord();return result};
// A continue wipes the score: from then on the mission counts from zero, not from the points it began with.
const missionRecordAction=arcadeAction;
arcadeAction=function(){const before=state,result=missionRecordAction();if(before==='continue'&&state==='play')missionRecordStart=0;return result};
function saveMissionBest(id,total,killsCount){
  const value=Math.max(0,Math.round(total-missionRecordStart));
  const old=missionRecords[id];
  if(old&&(old.score>value||old.score===value&&old.kills>=killsCount))return;
  missionRecords[id]={score:value,kills:killsCount};
  try{localStorage.setItem(MISSION_RECORDS_KEY,JSON.stringify(missionRecords))}catch{}
}
const missionRecordContinueTally=continueTally;
continueTally=function(){
  const f=finale,eligible=f&&f.phase==='tally'&&state==='play'&&f.age>=1.6&&!missionRecordSaved;
  const id=stage,total=eligible?score+f.rows.reduce((sum,row)=>sum+row[1],0):0;
  const count=typeof stageStats!=='undefined'?stageStats.kills:kills;
  const result=missionRecordContinueTally();
  if(eligible&&result&&finale!==f){saveMissionBest(id,total,count);missionRecordSaved=true}
  return result;
};
function missionRecordsHtml(i){
  const c=CAMPAIGNS[i];
  return `<section class="mission-records"><h5>REKORDY ETAPÓW · ${esc(c.name)}</h5><p>Twoje najlepsze ukończone loty w tej przeglądarce. Punkty etapu z premią końcową; także z treningu.</p><table><thead><tr><th scope="col">Misja</th><th scope="col">Punkty</th><th scope="col">Zestrz.</th></tr></thead><tbody>${c.stages.map((s,k)=>{const r=missionRecords[s],name=(STAGE_INFO[s]||{}).title||String(s);return `<tr><th scope="row"><small>MISJA ${String(k+1).padStart(2,'0')}</small>${esc(name)}</th><td>${r?r.score.toLocaleString('pl-PL'):'—'}</td><td>${r?r.kills:'—'}</td></tr>`}).join('')}</tbody></table><p>Nowe rekordy zapisują się od teraz — wcześniejsze wyniki etapów nie były przechowywane.</p></section>`;
}
