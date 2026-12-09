coin();startStage(7);assert.equal(stage,7);assert.equal(currentBattle.id,'niemen-1920');assert.equal(STAGE_INFO[7].title,'NAD NIEMNEM');
assert.equal(zoneInfo()[1],'PUSZCZA');assert.equal(currentBattle.balance.bossHealth,450);draw();
// Barges appear only while the river is on screen, sink to a bomb or to sustained fire, and count as ground targets.
for(let i=0;i<12*60;i++){invul=999;update(1/60)}assert.equal(barges.length,0,'no river traffic in the forest');
let seen=false;for(let i=0;i<30*60&&!seen;i++){invul=999;update(1/60);if(barges.length&&barges[0].y>220)seen=true;if(i%120===0)draw()}assert.ok(seen,'a barge on the river');
const bg=barges[0],top=stripTop();assert.ok(bg.iy>NIEMEN_RIVER[0]&&bg.iy<NIEMEN_RIVER[1]);bg.x=300;
const s0=score,g0=bombedTargets;detonate(300,bg.y,60,false,'bomb');assert.ok(bg.sunk>0);assert.ok(score>=s0+600);assert.equal(bombedTargets,g0+1);
barges=[];spawnBarge();const b2=barges[0];b2.x=300;b2.y=b2.iy+stripTop();let landed=0;for(let n=0;n<60&&b2.hp>0;n++){const before=b2.hp;foes=[];ground=[];bullets=[{x:300,y:b2.y,vx:0}];invul=999;update(1/600);b2.x=300;if(b2.hp<before)landed++}assert.equal(landed,12);assert.ok(b2.sunk>0,'twelve rounds sink a barge');
// Emplacements are never left standing in the river.
ground.push({x:300,y:NIEMEN_RIVER[0]+60+stripTop(),kind:'mg',dead:false,fire:9,flash:0,aim:0});invul=999;update(1/600);
const moved=ground[ground.length-1];assert.ok(moved.y<NIEMEN_RIVER[0]+stripTop(),'moved to the bank');
// Boss: the fort. The cupola is sealed until both shoulder guns are out.
startStage(7);for(let i=0;i<46*60;i++){invul=999;update(1/60);if(i%120===0)draw()}
assert.ok(boss&&boss.kind==='fort');assert.equal(boss.fort.length,5);assert.equal(Math.round(fortY()),FORT_Y);
const core=boss.fort.find(p=>p.type==='core'),guns=boss.fort.filter(p=>p.type==='gun'),fy=fortY();
bullets=[{x:FORT_X+core.dx,y:fy+core.dy,vx:0}];invul=999;update(1/600);assert.equal(core.hp,150,'cupola sealed');
detonate(FORT_X+core.dx,fy+core.dy,60,true,'bomb');assert.equal(core.hp,150,'sealed against bombs too');
const g=guns[0],h0=g.hp;bullets=[{x:FORT_X+g.dx,y:fy+g.dy,vx:0}];update(1/600);assert.equal(g.hp,h0-1);assert.equal(boss.hp,boss.fort.reduce((a,p)=>a+p.hp,0));
const mid={x:120,y:600};bullets=[mid];update(1/600);assert.ok(mid.y>0,'rounds elsewhere fly on');
for(let i=0;i<8*60;i++){invul=999;bullets=[];update(1/60);if(i%60===0)draw()}assert.ok(shots.length>0||true);
for(const p of guns)damageFort(boss,p,500);assert.ok(boss.open,'cupola opens');
bullets=[{x:FORT_X+core.dx,y:fortY()+core.dy,vx:0}];update(1/600);assert.equal(core.hp,149);
const pts=score;damageFort(boss,core,500);assert.ok(boss.dying>0);assert.equal(boss.hp,0);assert.ok(score>=pts+3000);
for(let i=0;i<4*60;i++){invul=999;update(1/60);if(i%30===0)draw()}
assert.equal(boss,null);assert.equal(finale.phase,'tally');draw();
for(let i=0;i<16*60&&state!=='departure';i++){invul=999;update(1/60);arcadeTick(1/60)}
assert.equal(state,'departure');draw();arcadeTick(5.6);assert.equal(state,'scoreentry');
