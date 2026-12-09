// Assertions for check-303.cjs; runs inside the game sandbox. The two 303 missions before London.
const westC=CAMPAIGNS.find(c=>c.id==='1940');
assert.deepEqual(westC.stages,[STAGE_303A,STAGE_303B,STAGE_LONDYN,STAGE_DIEPPE,STAGE_TUNIS,STAGE_NORM,STAGE_V1,STAGE_FAL,STAGE_WAW44,STAGE_DRESDEN],'the West campaign: 303, London, Dieppe, Tunisia');
assert.equal(nextStageId(STAGE_303A),STAGE_303B);assert.equal(nextStageId(STAGE_303B),STAGE_LONDYN);
assert.equal(STAGE_INFO[STAGE_LONDYN].roman,'III');
for(const s of [STAGE_303A,STAGE_303B])assert.ok(BRIEFS[s]&&GOALS[s]&&SITS[s]&&BRIEF_VOICES[s],'briefing for '+s);
const calm=()=>{invul=999;hp=5};
// I: three Blenheims, a hunter goes for one, shooting it saves the Blenheim
credits=1;start();startStage(STAGE_303A);briefing=null;calm();
assert.equal(friends.length,3);assert.ok(friends.every(f=>f.kind==='blenheim'&&f.hp===FRIEND_HP));
foes=[];spawnHunter();const h=foes.find(e=>e.role==='hunter');assert.ok(h&&h.target&&h.target.hunted===h,'a hunter picks a Blenheim');
for(let i=0;i<240;i++){calm();update(1/60)}
assert.ok(Math.abs(h.y-(h.target.y+78))<30,'the hunter settles behind its Blenheim');
const s0=score,saved0=friendsSaved;h.hp=0;downFoe(h);assert.equal(friendsSaved,saved0+1);assert.ok(score>=s0+HUNT_SAVE,'saving pays');
// fire aimed at a friend hurts it (fire aimed at the player passes by); four hits bring it down
const f=friends[0];f.hp=FRIEND_HP;friendsLost=0;shots=[];for(let k=0;k<FRIEND_HP;k++){shots.push({x:f.x,y:f.y,vx:0,vy:0});friendsTick(0)}assert.equal(f.hp,FRIEND_HP,'fire at the player passes by');for(let k=0;k<FRIEND_HP;k++){shots.push({x:f.x,y:f.y,vx:0,vy:0,atFriend:true});friendsTick(0)}
assert.equal(f.hp,0);assert.equal(friendsLost,1);
// the Bf 110 circle: five of them, the mission ends when all are down
foes=[];spawnCircle();assert.equal(foes.filter(e=>e.role==='circler').length,CIRCLE_N);
for(let i=0;i<60;i++){calm();update(1/60)}
for(const e of foes)if(e.role==='circler'){e.hp=0;e.y=-999}
calm();update(1/60);assert.ok(finale&&finale.phase==='tally','circle broken, tally shown');assert.ok(finale.rows.some(r=>/BLENHEIMY CAŁE ×2/.test(r[0])),'two Blenheims left');
draw();
// II: three Hurricanes of the squadron, the Kent raid of nine Dorniers
finale=null;boss=null;credits=1;start();startStage(STAGE_303B);briefing=null;calm();
assert.ok(friends.length===3&&friends.every(f=>f.kind==='hurricane'));
t=40;draw();t=0;foes=[];spawnRaid303();boss.clock=0;for(let k=0;k<3;k++){boss.clock=0;calm();update(1/60)}
assert.equal(boss.sent,RAID_303);
for(const e of foes)if(e.raid303){e.hp=0;e.y=-999}
calm();update(1/60);assert.ok(finale&&finale.rows.some(r=>/KOLEDZY W POWIETRZU ×3/.test(r[0])),'all three friends home');
draw();
// Intro scenes (intro.js): none in this headless run (not a computer screen), but each draws, holds the game, and ends.
assert.equal(intro,null,'no intro outside the computer view');briefsOn=true;
for(const n of [STAGE_303A,STAGE_303B,STAGE_LONDYN]){finale=null;boss=null;credits=1;start();startStage(n);intro={n,age:0};const t0=t;
  for(let i=0;i<60;i++){update(1/20);if(i%15===0)draw()}assert.equal(t,t0,'the game waits during the intro');
  for(let i=0;i<60&&intro;i++)update(1/20);assert.equal(intro,null,'the intro ends by itself');assert.ok(briefing,'then the briefing')}
intro={n:STAGE_303A,age:1};assert.ok(endIntro());assert.equal(intro,null);
