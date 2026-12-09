// Stage IV: Lwów, a red-star Ilya Muromets with a tail gunner.
coin();startStage(4);assert.equal(stage,4);assert.equal(currentBattle.id,'lwow-1920');assert.equal(STAGE_INFO[3].title,'BRODY');
assert.equal(zoneInfo()[1],'PRZEDPOLA LWOWA');assert.ok(stageScrollSpeed()>0);draw();
for(let i=0;i<46*60;i++){invul=999;update(1/60);if(i%120===0)draw()}
assert.ok(boss&&boss.kind==='muromets'&&boss.red,'red Muromets enters');assert.equal(boss.max,380);
for(let i=0;i<12*60;i++){invul=999;bullets=[];update(1/60)}
assert.ok(boss.inPosition);let swept=false;
for(let i=0;i<8*60;i++){invul=999;bullets=[];update(1/60);if(boss.sweep>0)swept=true;if(i%60===0)draw()}
assert.ok(swept,'tail gunner sweeps');
for(const e of boss.engines)e.hp=1;
for(let n=0;n<4&&boss;n++){const e=boss.engines.find(o=>o.hp>0);bullets=[{x:boss.x+e.dx,y:boss.y+e.dy,vy:0}];invul=999;update(1/600)}
assert.equal(boss,null);assert.equal(finale.phase,'fall');assert.equal(finale.sprite,'muromets');
for(let i=0;i<16*60&&state!=='departure';i++){invul=999;update(1/60);arcadeTick(1/60);if(i%60===0)draw()}
assert.equal(state,'departure');draw();arcadeTick(5.6);assert.equal(state,'play');assert.equal(stage,5);
// Stage V: the Wkra, three aces.
assert.equal(currentBattle.id,'wkra-1920');assert.equal(zoneInfo()[1],'MAZOWSZE');
for(let i=0;i<46*60;i++){invul=999;update(1/60);if(i%120===0)draw()}
assert.ok(boss&&boss.kind==='aces');assert.equal(boss.planes.length,3);assert.equal(boss.max,186);
const modes=new Set();
for(let i=0;i<22*60;i++){invul=999;bullets=[];update(1/60);modes.add(boss.mode);if(i%45===0)draw()}
assert.ok(modes.has('line')&&modes.has('cross')&&modes.has('loop'),'aces cycle line, cross, loop: '+[...modes]);
for(const p of boss.planes)assert.ok(p.x>-40&&p.x<640&&p.y>40&&p.y<620,'ace stays on screen '+p.x+','+p.y);
// Rounds at the screen centre must not be swallowed by the off-screen boss record.
boss.mode='line';boss.modeClock=99;for(const p of boss.planes)p.inv=0;
const a0=boss.planes[0];a0.x=120;a0.y=200;a0.hp=1;bullets=[{x:120,y:200,vy:0}];const before=score;invul=999;update(1/600);
assert.equal(a0.hp,0);assert.ok(boss&&boss.hp<=124);assert.ok(score>=before+2000);
const a1=boss.planes[1];a1.inv=1;a1.x=300;a1.y=200;const hpNow=a1.hp;bullets=[{x:300,y:200,vy:0}];update(1/600);assert.equal(a1.hp,hpNow,'looping ace cannot be hit');
for(const p of boss.planes)if(p.hp>0){p.hp=1;p.inv=0}
for(let n=0;n<3&&boss;n++){const p=boss.planes.find(o=>o.hp>0);bullets=[{x:p.x,y:p.y,vy:0}];invul=999;update(1/600)}
assert.equal(boss,null);assert.equal(finale.sprite,'spad');
for(let i=0;i<16*60&&state!=='departure';i++){invul=999;update(1/60);arcadeTick(1/60);if(i%60===0)draw()}
assert.equal(state,'departure');draw();arcadeTick(5.6);assert.equal(state,'play');assert.equal(stage,6);
