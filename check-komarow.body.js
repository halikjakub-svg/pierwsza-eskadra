coin();startStage(6);assert.equal(stage,6);assert.equal(currentBattle.id,'komarow-1920');assert.equal(STAGE_INFO[6].title,'KOMARÓW');
assert.equal(zoneInfo()[1],'ZAMOJSZCZYZNA');assert.ok(stageScrollSpeed()>0);draw();
// Charging cavalry is a target here: bombs and machine-gun fire both score, a broken lava counts as a ground target.
for(let i=0;i<9*60;i++){invul=999;update(1/60);if(i%90===0)draw()}
const ids=Object.keys(lavas);assert.ok(ids.length>=1,'a lava has ridden in');
troops=[];lavas={};spawnLava();const id=Object.keys(lavas)[0],riders=troops.filter(m=>m.charge===id);assert.ok(riders.length>=8,'riders: '+riders.length);
for(const m of riders){m.x=300+rand(-20,20);m.y=400+rand(-20,20)}
const s0=score,g0=bombedTargets;detonate(300,400,60,false,'bomb');
assert.ok(riders.filter(m=>m.state==='down').length>=riders.length*.6);assert.ok(score>=s0+800,'lava broken scores');assert.equal(bombedTargets,g0+1);assert.ok(lavas[id].done);
troops=[];lavas={};spawnLava();const one=troops.find(m=>m.charge);one.x=200;one.y=500;const s1=score;bullets=[{x:200,y:502,vx:0}];lavaScan=0;invul=999;update(1/60);
assert.equal(one.state,'down','machine-gun fire cuts a rider down');assert.ok(score>s1);
startStage(5);troops=[];troopGroup('cavalry',300,400,1.5);const s2=score;detonate(300,400,60,false,'bomb');assert.ok(score>s2&&stageStats.men>0,'elsewhere horsemen in a bomb blast score too (stats.js)');
// Boss: three armoured cars; bullets and bombs both hurt, the last one ends the stage and the campaign.
startStage(6);for(let i=0;i<46*60;i++){invul=999;update(1/60);if(i%120===0)draw()}
assert.ok(boss&&boss.kind==='column');assert.equal(boss.cars.length,3);assert.equal(boss.max,405);
for(let i=0;i<10*60;i++){invul=999;bullets=[];update(1/60);if(i%60===0)draw()}
for(const c of boss.cars)assert.ok(c.x>60&&c.x<540,'car on the road '+c.x);assert.ok(boss.cars.some(c=>c.aim!==Math.PI/2),'turrets track');
const c0=boss.cars[0],h0=c0.hp;bullets=[{x:c0.x,y:c0.y,vx:0}];invul=999;update(1/600);assert.ok(c0.hp<h0,'bullets hurt');assert.equal(boss.hp,boss.cars.reduce((a,c)=>a+c.hp,0));
const mid={x:300,y:520};bullets=[mid];update(1/600);assert.ok(mid.y>0,'rounds elsewhere are not swallowed');
const h1=c0.hp;detonate(c0.x,c0.y,60,true,'bomb');assert.ok(c0.hp<=h1-30,'a direct bomb hit is heavy');
const pts=score;for(const c of boss.cars)while(boss&&!boss.dying&&c.hp>0)damageCar(boss,c,20);
assert.ok(boss.dying>0);assert.ok(score>=pts+7500);
for(let i=0;i<3*60;i++){invul=999;update(1/60);if(i%30===0)draw()}
assert.equal(boss,null);assert.equal(finale.phase,'tally');assert.ok(columnWreck);draw();
for(let i=0;i<16*60&&state!=='departure';i++){invul=999;update(1/60);arcadeTick(1/60)}
assert.equal(state,'departure');draw();arcadeTick(5.6);assert.equal(state,'play');assert.equal(stage,7);
startStage(6);assert.equal(columnWreck,null);
