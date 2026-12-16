// Assertions for check-warszawa.cjs; runs inside the game sandbox.
const calm=()=>{invul=999};
unlocked39=true;state='title';assert.ok(pickCampaign(1));credits=1;start();assert.equal(stage,STAGE_KRAKOW);
assert.equal(nextStageId(STAGE_KRAKOW),STAGE_WARSZAWA);assert.equal(battles.length,7);assert.ok(CAMPAIGNS[1].sub.includes('WARSZAWA'));
hull=40;startStage(STAGE_WARSZAWA);assert.equal(currentBattle.id,'warszawa-1939');assert.equal(STAGE_INFO[stage].roman,'II');assert.equal(zoneInfo()[1],'ZIELONKA');
assert.equal(rocketsOff,false);assert.equal(hull,80,'some repair between stages');assert.equal(wawCity,WAW_BONUS);assert.ok(in39());draw();
// Waves are a notch harder than at Kraków.
foes=[];spawnWave();assert.ok(foes.every(e=>e.hp>=3));foes=[];
// A raider that gets through costs the city; one shot down pays.
shots=[];nextWave=999;raidClock=99;spawnRaider();const r=foes[0];r.base=r.x=100;assert.equal(r.role,'raider');assert.equal(r.hp,RAIDER_HP);
let whistles=0;const realWhistle=bombWhistle;bombWhistle=function(){whistles++};
for(let i=0;i<12*60&&!r.through;i++){calm();nextWave=999;raidClock=99;shots=[];bullets=[];update(1/60);if(i%30===0)draw()}
assert.ok(r.through);assert.equal(wawCity,WAW_BONUS-RAID_COST);assert.equal(whistles,1);assert.equal(raidersThrough,1);
foes=[];spawnRaider();const r2=foes[0];r2.y=300;const pts=score;for(let n=0;n<RAIDER_HP;n++){bullets=[{x:r2.x,y:r2.y,vx:0,seen:true}];calm();nextWave=999;raidClock=99;update(1/600)}
assert.ok(r2.hp<=0);assert.ok(score>=pts+600,'raider bonus');assert.equal(wawCity,WAW_BONUS-RAID_COST);foes=[];
// Raiders come by themselves on the way in, and the boss is the formation of five.
startStage(STAGE_WARSZAWA);let sent=raidersSent;for(let i=0;i<46*60;i++){calm();update(1/60);for(const e of foes)if(e.role==='raider'&&e.y>600)e.hp=0;if(i%120===0)draw()}
assert.ok(raidersSent-sent>=3,'raiders: '+(raidersSent-sent));
const b=boss;assert.ok(b&&b.kind==='heinkels');assert.equal(b.max,HE_HP*5);assert.equal(b.planes.length,5);wawCity=WAW_BONUS;
foes=[];shots=[];for(let i=0;i<6*60;i++){calm();b.breakClock=99;b.escortClock=99;shots=[];update(1/60)}
assert.ok(b.planes.every(p=>p.y>110&&p.y<270),'in station');draw();
const p0=b.planes[0];bullets=[{x:p0.x,y:p0.y,vx:0,seen:true}];calm();b.breakClock=99;update(1/600);assert.equal(p0.hp,HE_HP-1);assert.equal(b.hp,HE_HP*5-1);
// One breaks out: a warning, then the dive for the city; out of formation it takes double damage.
b.breakClock=0;calm();update(1/60);const out=b.planes.find(p=>p.mode==='warn');assert.ok(out);draw();
for(let i=0;i<Math.ceil(BREAK_WARN*60)+3&&out.mode==='warn';i++){calm();bullets=[];shots=[];b.escortClock=99;update(1/60)}
assert.equal(out.mode,'break');const h=out.hp;bullets=[{x:out.x,y:out.y,vx:0,seen:true}];calm();update(1/600);assert.equal(out.hp,h-2);draw();
whistles=0;for(let i=0;i<8*60&&out.mode==='break';i++){calm();bullets=[];shots=[];b.escortClock=99;update(1/60);assert.ok(b.planes.filter(p=>p.mode!=='form').length<=1);if(i%20===0)draw()}
assert.equal(out.mode,'form');assert.equal(b.broke,1);assert.equal(wawCity,WAW_BONUS-BREAK_COST);assert.equal(whistles,1);assert.ok(Math.abs(b.breakClock-BREAK_GAP)<.1);bombWhistle=realWhistle;
for(let i=0;i<4*60;i++){calm();bullets=[];shots=[];b.breakClock=99;b.escortClock=99;update(1/60)}assert.equal(sticks.length,0);assert.ok(out.y>100,'back in station');
// One down, the others carry on; the last one ends the fight and what is left of the bonus is paid.
const s1=score;for(let n=0;n<HE_HP;n++){if(p0.hp<=0)break;bullets=[{x:p0.x,y:p0.y,vx:0,seen:true}];calm();b.breakClock=99;update(1/600)}
assert.equal(p0.hp,0);assert.ok(score>=s1+2000);assert.ok(boss===b);
for(const p of b.planes.slice(2))p.hp=0;b.planes[1].hp=1;const s2=score,left=wawCity;bullets=[{x:b.planes[1].x,y:b.planes[1].y,vx:0,seen:true}];calm();b.breakClock=99;update(1/600);
assert.equal(boss,null);assert.ok(score>=s2+10000+left,'reward and city bonus');assert.ok(finale);
for(let i=0;i<30*60&&stage===STAGE_WARSZAWA;i++){calm();update(1/60);arcadeTick(1/60);if(i%60===0)draw()}
assert.equal(stage,STAGE_WESTERPLATTE,'on to the third stage');draw();
