// Assertions for check-londyn.cjs; runs inside the game sandbox. The West 1940-1945, stage I: the Battle of Britain.
const calm=()=>{invul=999};
// The third campaign: closed until "Wojna Obronna" is finished, then open with London as its first stage.
assert.equal(CAMPAIGNS.length,3);const WEST=CAMPAIGNS[2];assert.equal(WEST.id,'1940');assert.deepEqual(WEST.stages,[STAGE_303A,STAGE_303B,STAGE_LONDYN,STAGE_DIEPPE,STAGE_TUNIS,STAGE_NORM,STAGE_V1,STAGE_FAL,STAGE_WAW44,STAGE_DRESDEN]);
state='title';assert.equal(WEST.open(),false);assert.equal(pickCampaign(2),false,'closed at first');draw();
markDone(1);assert.equal(WEST.open(),true);assert.ok(pickCampaign(2));draw();credits=1;start();
assert.equal(stage,STAGE_303A,'the campaign opens with 303');startStage(STAGE_LONDYN);briefing=null;assert.equal(currentBattle.id,'londyn-1940');assert.equal(STAGE_INFO[stage].roman,'III');assert.equal(battles.length,7);draw();
// The way in: Bf 109s, and now and then a lone Dornier that bombs London if it gets past.
let lone=false;for(let i=0;i<46*60;i++){calm();update(1/60);for(const e of foes)if(e.role==='do17'&&!e.raid)lone=true;if(i%120===0)draw()}
assert.ok(lone,'lone Dorniers on the way');
const b=boss;assert.ok(b&&b.kind==='london');draw();
// A vic that gets through costs the city.
const hold=()=>{calm();nextWave=999;b.escort=99;shots=[];bullets=[]};player.x=40;player.y=720;foes=[];
b.clock=0;for(let i=0;i<2*60&&!foes.some(e=>e.raid);i++){hold();update(1/60)}const vic=foes.filter(e=>e.raid);assert.equal(vic.length,3,'a vic of three');
const city=ldCity;for(const e of vic)e.y=811;hold();update(1/60);assert.equal(ldCity,city-3*LD_THROUGH,'three through: London bombed');
assert.ok(vic.every(e=>e.hp<=0));draw();
// The rest are shot down; the raid ends when every one is gone, however it went.
const sc=score;for(let i=0;i<120*60&&boss;i++){hold();for(const e of foes)if(e.raid&&e.hp>0&&e.y>40){e.hp=1;bullets=[{x:e.x,y:e.y,vx:0,seen:true}]}update(1/60);if(i%120===0)draw()}
assert.equal(boss,null,'the raid ends');assert.equal(b.sent,LD_RAID);assert.ok(score>=sc+b.reward+ldCity);assert.ok(finale);
// After London the campaign flies on to Dieppe (west-1942.js); it is not finished yet.
for(let i=0;i<40*60&&stage===STAGE_LONDYN;i++){calm();update(1/60);arcadeTick(1/60);if(i%60===0)draw()}
assert.equal(stage,STAGE_DIEPPE,'London leads to Dieppe');assert.ok(!campaignDone(2));draw();
