'use strict';
// Local patrol pacing. Keep the normal mission-specific wave builder and scoring.
const defenceStages=[STAGE_KRAKOW,STAGE_WARSZAWA,STAGE_WESTERPLATTE,STAGE_HEL,
  STAGE_RADOMSKO,STAGE_BRZESKO,STAGE_WIZNA,STAGE_BZURA,STAGE_KRESY];
const defenceStage=startStage,defenceWave=spawnWave,defenceTick=update;
let lastPatrolWave=0;
startStage=function(n){
  const result=defenceStage(n);
  if(defenceStages.includes(n)){lastPatrolWave=0;nextWave=1.15}
  return result;
};
function patrolLoad(){
  let count=0;
  for(const e of foes)if(!e.kind&&e.hp>0&&e.y<790)count++;
  return count;
}
spawnWave=function(){
  const rank=defenceStages.indexOf(stage);
  if(rank<0||boss)return defenceWave();
  const elapsed=t/currentBattle.bossEntrySeconds;
  const phase=elapsed<.32?0:elapsed<.66?1:2;
  const cap=phase===0?9:phase===1?12:14;
  const needed=((wave+1)%3===0?5:3)+(rank===8&&(krSent+1)%3===0?2:0);
  if(patrolLoad()+needed>cap){nextWave=t+.35;return}
  const first=foes.length;
  defenceWave();lastPatrolWave=t;
  const squad=foes.slice(first).filter(e=>!e.kind&&e.role!=='recon');
  const mid=(squad.length-1)/2;
  squad.forEach((e,i)=>{
    e.speed*=.96+.075*phase+.009*rank;
    if(!phase)e.fire=Math.max(e.fire,2.4);
    if(wave%4===0)e.y=32-i*26;
    if(wave===1){e.y=-20-Math.abs(i-mid)*20;e.speed*=1.24}
    // Later scouts arrive in echelons, then split to opposite sides of the screen.
    if(phase&&e.role==='scout'){
      const side=(wave+rank)%2?1:-1;
      e.x=e.base=phase===1?300+side*(64+(i-mid)*74):300+(i%2?1:-1)*(75+Math.floor(i/2)*50);
      e.y=-18-i*16;e.speed*=1.18;
    }
    if(phase===2&&wave%4===2&&e.side){
      if(i%2)e.side*=-1;
      e.y=105+i*38;
    }
    if(phase===2&&e.role==='hunter')e.hunt=2.1;
  });
  const gap=[4.7,3.85,3.15][phase]-rank*.12;
  nextWave=t+gap+(squad.length>=5 ? .25 : 0);
};
update=function(dt){
  const result=defenceTick(dt);
  if(state!=='play'||paused||boss||bossSpawned||finale||!defenceStages.includes(stage)||dt<=0)return result;
  const end=currentBattle.bossEntrySeconds;
  if(t>=end-.65||!wave)return result;
  // Advance a wave only after the previous group has cleared, including off-screen arrivals.
  if(!patrolLoad()){
    const rank=defenceStages.indexOf(stage);
    const interval=t>end-3 ? 1.65 : 3.95-.10*rank-1.22*(t/end);
    nextWave=Math.min(nextWave,Math.max(lastPatrolWave+interval,t+.12));
  }
  // The shared game loop stops scheduling patrols at 39 s.
  if(t>=39&&t>=nextWave)spawnWave();
  return result;
};
