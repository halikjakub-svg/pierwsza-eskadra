// Assertions for check-brzesko.cjs; runs inside the game sandbox. Słotwina-Brzesko, 5 September 1939.
const calm=()=>{invul=999};
unlocked39=true;state='title';assert.ok(pickCampaign(1));credits=1;start();assert.equal(nextStageId(STAGE_RADOMSKO),STAGE_BRZESKO);assert.equal(nextStageId(STAGE_BRZESKO),STAGE_WIZNA);assert.equal(nextStageId(STAGE_WIZNA),STAGE_BZURA);assert.equal(battles.length,7,'fractional id, the 1920 numbering is untouched');
startStage(STAGE_BRZESKO);assert.equal(currentBattle.id,'brzesko-1939');assert.equal(STAGE_INFO[stage].roman,'VI');assert.equal(STAGE_INFO[STAGE_BZURA].roman,'VIII');draw();
// The way in, then the raid on the station.
for(let i=0;i<46*60;i++){calm();update(1/60);if(i%120===0)draw()}
const b=boss;assert.ok(b&&b.kind==='raid');assert.equal(b.cars.length,BRZ_CARS);assert.equal(Math.round(brzTop()),0);draw();
const hold=()=>{calm();nextWave=999;b.clock=99;shots=[]};
// A Heinkel warns from the edge, holds, then crosses and drops a stick over the track.
foes=[];spawnLevel();const h=foes[0];assert.equal(h.role,'level');const edge=h.x;for(let i=0;i<Math.ceil(BRZ_WARN*60)-3;i++){hold();update(1/60)}assert.equal(h.x,edge,'holds while warning');
for(let i=0;i<9*60&&!(h.stick>=3);i++){hold();bullets=[];player.y=h.row>400?200:680;update(1/60);if(i%15===0)draw()}assert.ok(h.dropped);assert.equal(h.stick,3,'a stick of three');{const last=brzBombs[brzBombs.length-1];for(let i=0;i<60&&last.clock>0;i++){hold();bullets=[];update(1/60)}assert.ok(Math.abs(last.x-h.x)>50,'the last bomb bursts behind it')}
for(let i=0;i<120&&brzBombs.length;i++){hold();bullets=[];update(1/60);if(i%10===0)draw()}assert.ok(b.cars.some(c=>c.hp<2),'the stick hits the train');draw();
for(let i=0;i<8*60&&h.hp>0;i++){hold();bullets=[];update(1/60)}assert.equal(b.done,1,'a Heinkel that got through counts as spent');
// One shot down before the drop: no bombs, points, the raid shrinks.
foes=[];spawnLevel();const h2=foes[0];h2.phase='run';h2.x=h2.dir>0?120:480;const sc=score;for(let n=0;n<BRZ_HE_HP;n++){bullets=[{x:h2.x,y:h2.y,vx:0,seen:true}];hold();player.y=h2.row>400?200:680;update(1/600)}
assert.ok(h2.hp<=0);assert.ok(score>=sc+600);assert.equal(h2.dropped,false);assert.equal(b.done,2);
// A Stuka dives on a carriage.
foes=[];player.x=40;player.y=720;spawnDive();const d=foes[0];d.x=500;assert.equal(d.role,'diver');for(let i=0;i<6*60&&d.phase==='dive';i++){hold();bullets=[];update(1/60)}assert.equal(d.phase,'out');assert.equal(brzBombs.length,1);
// The raid ends when it is spent; whole carriages pay.
foes=[];brzBombs=[];b.cars.forEach((c,k)=>c.hp=k<4?2:0);b.sent=BRZ_RAID;const s3=score;hold();update(1/60);assert.equal(boss,null);assert.ok(score>=s3+9000+4*BRZ_CAR_BONUS);assert.ok(finale);
for(let i=0;i<30*60&&state==='play'&&!(typeof victoryFlight!=='undefined'&&victoryFlight);i++){calm();update(1/60);arcadeTick(1/60);if(i%60===0)draw()}
for(let i=0;i<10*60&&stage===STAGE_BRZESKO;i++){update(1/60);arcadeTick(1/60);if(i%60===0)draw()}assert.equal(stage,STAGE_WIZNA,'on to Wizna');
// A raider that vanishes some other way (rammed, caught in a blast) still counts as spent.
startStage(STAGE_BRZESKO);for(let i=0;i<46*60;i++){calm();update(1/60)}{const rb=boss;rb.clock=99;spawnLevel();foes[foes.length-1].hp=0;calm();update(1/60);assert.equal(rb.done,1,'a vanished raider counts');}
// The real run spawns the whole raid by itself.
startStage(STAGE_BRZESKO);for(let i=0;i<46*60;i++){calm();update(1/60)}const r=boss;for(let i=0;i<90*60&&boss;i++){calm();update(1/60)}assert.equal(boss,null,'the raid ends, also when every plane gets through');assert.ok(r.sent===BRZ_RAID);
// every Stuka lets go inside the view, below the top bar, whichever carriage it dives on
for(let k=0;k<BRZ_CARS;k++){const e={tx:BRZ_TRACK,ty:carY(k)};const r=diveRelease(e);assert.ok(r>=140&&r<e.ty,'release over carriage '+k+' at '+r)}
// a Stuka on the front carriage comes in from the side and is on screen a good while before it lets go
{foes=[];let e;for(let n=0;n<40;n++){foes=[];spawnDive();e=foes[0];if(e.ty<carY(1))break}
 let seen=0;for(let i=0;i<600&&e.phase==='dive';i++){e.move(e,1/60);if(e.y>95&&e.x>0&&e.x<600)seen+=1/60}
 assert.ok(seen>1.2,'front-carriage Stuka in view '+seen.toFixed(2)+' s')}
