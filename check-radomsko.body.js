// Assertions for check-radomsko.cjs; runs inside the game sandbox.
const calm=()=>{invul=999};
unlocked39=true;state='title';assert.ok(pickCampaign(1));credits=1;start();
assert.equal(nextStageId(STAGE_HEL),STAGE_RADOMSKO);assert.equal(battles.length,7);
startStage(STAGE_RADOMSKO);assert.equal(currentBattle.id,'radomsko-1939');assert.equal(currentBattle.player,'pzl-p23');assert.equal(STAGE_INFO[stage].roman,'V');
assert.equal(rocketsOff,false);assert.equal(ammo,BOMB_STOCK);assert.ok(convoyTotal>=15);assert.equal(convoy.filter(v=>v.head&&v.kind==='tank').length,6);draw();
// Some of the column is in sight from the first second.
assert.ok(convoy.some(v=>!v.head&&rdY(v)>100&&rdY(v)<500));
// The rack reloads by itself, up to its stock.
ammo=2;foes=[];nextWave=999;chaseClock=99;for(let i=0;i<Math.ceil(BOMB_RELOAD*60)+2;i++){calm();nextWave=999;chaseClock=99;shots=[];update(1/60)}assert.equal(ammo,3);
ammo=BOMB_STOCK;for(let i=0;i<200;i++){calm();nextWave=999;chaseClock=99;shots=[];update(1/60)}assert.equal(ammo,BOMB_STOCK);
// Rounds kill a lorry, not a tank; a bomb on a tank hurts it, two finish it.
const quiet=()=>{calm();nextWave=999;chaseClock=99;shots=[]};
const lorry=convoy.find(v=>!v.head&&v.kind==='truck'&&!v.dead),pts=score;lorry.wy=400-rdTop();
for(let n=0;n<TRUCK_HP;n++){bullets=[{x:lorry.x,y:rdY(lorry),vx:0,seen:true}];quiet();update(1/600)}
assert.ok(lorry.dead);assert.ok(score>=pts+150);assert.equal(convoyKilled,1);
const tank=convoy.find(v=>!v.head&&v.kind==='tank');tank.wy=300-rdTop();for(const v of convoy)if(v!==tank&&!v.head&&Math.abs(v.wy-tank.wy)<200)v.wy-=900;
for(let n=0;n<20;n++){bullets=[{x:tank.x,y:rdY(tank),vx:0,seen:true}];quiet();update(1/600)}assert.equal(tank.hp,COLUMN_TANK_HP,'armour');
detonate(tank.x,rdY(tank),100,true,'bomb');assert.ok(tank.hp<COLUMN_TANK_HP&&tank.hp>0&&!tank.dead,'one bomb: '+tank.hp);detonate(tank.x,rdY(tank),100,true,'bomb');assert.ok(tank.dead);
// A rocket hurts armour too, by less than a bomb, with and without a boss, and wrecks a lorry.
const shoot=v=>{const r={x:v.x,y:rdY(v)+v.hh+6,vx:0,seen:true,rocket:true,age:0,from:700,trail:9,lx:v.x,ly:rdY(v)+v.hh+6};bullets=[r];for(let i=0;i<30&&!r.done;i++){quiet();foes=[];update(1/60)}assert.ok(r.done,'burst on '+v.kind)};
const t2=convoy.find(v=>!v.head&&v.kind==='tank'&&!v.dead);t2.wy=300-rdTop();for(const v of convoy)if(v!==t2&&!v.head&&Math.abs(v.wy-t2.wy)<200)v.wy-=900;
shoot(t2);assert.equal(t2.hp,COLUMN_TANK_HP-TANK_ROCKET,'one rocket on armour');
const l2=convoy.find(v=>!v.head&&v.kind==='truck'&&!v.dead);l2.wy=300-rdTop();t2.wy-=900;shoot(l2);assert.ok(l2.dead);
// A fuel bowser takes the soft vehicles beside it and hurts a tank.
const fuel=convoy.find(v=>!v.head&&v.kind==='fuel'&&!v.dead),near=convoy.filter(v=>!v.head&&!v.dead&&v!==fuel).slice(0,2);
fuel.wy=-5000;near[0].wy=-5000+60;near[0].x=fuel.x;near[1].wy=-5000-400;const wasTruck=near[0].kind!=='tank',h0=near[0].hp;
rdHurt(fuel,FUEL_HP);assert.ok(fuel.dead);assert.ok(wasTruck?near[0].dead:near[0].hp===h0-FUEL_HURT,'neighbour');assert.ok(!near[1].dead,'out of reach');
// A fighter comes up from behind, sits on the tail and is dealt with by the observer.
foes=[];shots=[];player.x=300;player.y=500;spawnChaser();const c=foes[0];assert.equal(c.role,'chaser');assert.ok(c.y>760&&c.y<850);const seen=[];
let sawTail=false;for(let i=0;i<8*60&&c.hp>0;i++){quiet();bullets=[];update(1/60);if(c.phase==='tail'){sawTail=true;seen.push(c.y)}if(i%15===0)draw()}
assert.ok(sawTail);assert.ok(Math.min(...seen)<745,'in sight');assert.ok(c.hp<=0,'the observer got it');
// Out of the cone the observer cannot reach, and the fighter breaks away upward by itself.
foes=[];spawnChaser();const c2=foes[0];for(let i=0;i<12*60&&foes.includes(c2)&&c2.y>-900;i++){quiet();bullets=[];player.x=c2.x<300?c2.x+200:c2.x-200;c2.x=clamp(c2.x,60,540);update(1/60);player.x=300}
assert.ok(c2.hp<=0||c2.phase==='out','left: '+c2.phase);foes=[];
// The way in brings chasers by itself; the boss is the head of the column.
startStage(STAGE_RADOMSKO);let sent=chasersSent;for(let i=0;i<46*60;i++){calm();update(1/60);if(i%120===0)draw()}
assert.ok(chasersSent-sent>=2,'chasers: '+(chasersSent-sent));
const b=boss;assert.ok(b&&b.kind==='spearhead');assert.equal(Math.round(rdTop()),0,'the strip has stopped');
const tanks=convoy.filter(v=>v.head&&v.kind==='tank');assert.ok(tanks.every(v=>rdY(v)>100&&rdY(v)<620));assert.equal(b.hp,tanks.reduce((s,v)=>s+Math.max(0,v.hp),0));draw();
foes=[];for(let i=0;i<4*60;i++){calm();shots=[];b.chase=99;update(1/60);if(i%30===0)draw()}
// Bombs wear the tanks down; the last one ends the fight.
const t0=tanks.find(v=>!v.dead),hp0=b.hp;detonate(t0.x,rdY(t0),100,true,'bomb');assert.ok(b.hp<hp0);
for(const v of tanks){for(let n=0;n<8&&!v.dead;n++)detonate(v.x,rdY(v),100,true,'bomb')}
assert.ok(tanks.every(v=>v.dead));assert.ok(b.dying>0);const s2=score;
for(let i=0;i<5*60&&boss;i++){calm();update(1/60);if(i%20===0)draw()}
assert.equal(boss,null);assert.ok(score>=s2+9000);assert.ok(finale);
for(let i=0;i<30*60&&stage===STAGE_RADOMSKO;i++){calm();update(1/60);arcadeTick(1/60);if(i%60===0)draw()}
assert.equal(stage,STAGE_BRZESKO,'on to the fourth stage');draw();
