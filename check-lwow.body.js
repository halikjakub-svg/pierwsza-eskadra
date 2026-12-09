// Assertions for check-lwow.cjs; runs inside the game sandbox.
coin();startStage(STAGE_LAWICA);advanceStage();assert.equal(state,'departure');draw();arcadeTick(5.6);
assert.equal(stage,3);assert.equal(currentBattle.player,'balilla');assert.equal(hull,100);assert.ok(ammo>=8);assert.ok(weaponPower>=2);assert.equal(state,'play');
let sawFoes=false,sawBalloon=false;
for(let i=0;i<46*60;i++){invul=999;update(1/60);if(foes.some(e=>!e.kind))sawFoes=true;if(foes.some(e=>e.kind==='balloon'))sawBalloon=true;if(i%60===0)draw()}
assert.ok(sawFoes,'air patrols fly in stage III');assert.ok(sawBalloon,'one balloon');
assert.equal(boss.kind,'armoured-train');assert.equal(boss.parts.length,4);assert.equal(hazards.length,0);assert.equal(supplyTrain,null);
for(let i=0;i<4*60;i++){invul=999;update(1/60)}
assert.ok(boss.inPosition);assert.ok(shots.filter(s=>s.battery).length<=12);draw();
// machine guns wear one wagon down; the others stay intact
bullets=[];const full=boss.hp;bullets.push({x:boss.x,y:boss.y+boss.parts[3].dy});update(0);
assert.equal(boss.hp,full-1);assert.equal(boss.parts[0].hp,PART_HP);
// bombs on the engine wreck it and stop the shunting
const points=score;for(let i=0;i<6&&boss.parts[1].hp>0;i++)detonate(boss.x,boss.y+boss.parts[1].dy,100,true);
assert.equal(boss.parts[1].hp,0);assert.ok(score>=points+1500);
const still=boss.y;for(let i=0;i<60;i++){invul=999;bullets=[];update(1/60)}assert.equal(boss.y,still);
for(const p of boss.parts)for(let i=0;i<8&&boss&&p.hp>0;i++)detonate(boss.x,boss.y+p.dy,100,true);
assert.ok(boss.dying>0);assert.equal(finale,null);
for(let i=0;i<3*60;i++){invul=999;update(1/60);if(i%30===0)draw()}
assert.equal(boss,null);assert.ok(trainWreck);assert.equal(finale.phase,'tally');draw();
for(let i=0;i<8*60;i++){update(1/60);arcadeTick(1/60)}
assert.equal(state,'departure');draw();arcadeTick(5.6);assert.equal(state,'play');assert.equal(stage,4);
startStage(3);assert.equal(trainWreck,null);
