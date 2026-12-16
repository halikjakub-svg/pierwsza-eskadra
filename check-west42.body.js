// Assertions for check-west42.cjs; runs inside the game sandbox. Dieppe (IV) and Tunisia (V), west-1942.js.
const calm=()=>{invul=999;hp=5};
assert.equal(nextStageId(STAGE_LONDYN),STAGE_DIEPPE);assert.equal(nextStageId(STAGE_DIEPPE),STAGE_TUNIS);
assert.equal(nextStageId(STAGE_TUNIS),STAGE_NORM);
for(const s of [STAGE_DIEPPE,STAGE_TUNIS])assert.ok(BRIEFS[s]&&GOALS[s]&&SITS[s]&&BRIEF_VOICES[s]&&STAGE_INFO[s]&&currentBattle!==undefined,'briefing for '+s);
assert.ok(THEATRES['1943']);
for(const n of [STAGE_DIEPPE,STAGE_TUNIS]){
  finale=null;boss=null;credits=1;start();startStage(n);briefing=null;intro=null;calm();
  assert.equal(currentBattle.player,'spitfire-ix');
  assert.equal(guards.length,3);assert.ok(guards.every(g=>g.hp===GUARD_HP));
  // a raider lines up on a target; shot down before the drop it saves the target
  foes=[];const e=spawnRaider42();assert.ok(e&&e.target&&e.target.hunted===e);
  const s0=score;e.hp=0;downFoe(e);assert.equal(guardsSaved,1);assert.ok(score>=s0+RAIDER_SAVE);
  // left alone, the next one drops and the bomb hits
  foes=[];const r=spawnRaider42(),g=r.target;r.x=g.x;
  for(let i=0;i<60*12&&g.hp===GUARD_HP;i++){calm();update(1/60);if(i%90===0)draw()}
  assert.ok(r.dropped,'the raider dropped');assert.equal(g.hp,GUARD_HP-1,'the bomb hit');
  if(n===STAGE_DIEPPE){assert.equal(ground.length,0,'no ground targets on the sea');assert.equal(troops.length,0)}
  // the final raid: three vics, the mission ends when they are gone
  foes=[];shots=[];drops42=[];spawnFinal42();
  for(let k=0;k<3;k++){boss.clock=0;calm();update(1/60)}
  assert.equal(boss.sent,FINAL_42);assert.equal(foes.filter(e=>e.final42).length,FINAL_42);
  for(const e of foes)if(e.final42){e.hp=0;e.y=-999}
  drops42=[];calm();update(1/60);
  assert.ok(finale&&finale.phase==='tally','tally after the final raid');assert.ok(finale.rows.some(r=>/(OKRĘTY|STANOWISKA) CAŁE ×3/.test(r[0])));
  draw();
}
// the intro scenes exist for both and draw
assert.deepEqual(Object.keys(INTRO_SCENE).map(Number),[STAGE_303A],'only the first mission in the West has a title scene');
