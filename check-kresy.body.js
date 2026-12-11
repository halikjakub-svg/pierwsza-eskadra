// Assertions for check-kresy.cjs; runs inside the game sandbox. 17 September 1939, the last stage of the campaign.
const calm=()=>{invul=999};
unlocked39=true;state='title';assert.ok(pickCampaign(1));credits=1;start();
assert.equal(nextStageId(STAGE_BZURA),STAGE_KRESY);assert.equal(CAMPAIGNS[1].last,STAGE_KRESY);assert.equal(battles.length,7);
assert.deepEqual(CAMPAIGNS[1].stages,[STAGE_KRAKOW,STAGE_WARSZAWA,STAGE_WESTERPLATTE,STAGE_HEL,STAGE_RADOMSKO,STAGE_BRZESKO,STAGE_WIZNA,STAGE_BZURA,STAGE_KRESY]);
startStage(STAGE_KRESY);assert.equal(currentBattle.id,'kresy-1939');assert.equal(STAGE_INFO[stage].roman,'IX');draw();
// The way in: I-153 waves and R-5 pairs come by themselves.
let chaika=false,recon=false;for(let i=0;i<46*60;i++){calm();update(1/60);for(const e of foes){if(e.chaika)chaika=true;if(e.role==='recon')recon=true}if(i%120===0)draw()}
assert.ok(chaika,'I-153 waves');assert.ok(recon,'R-5 pairs');
const b=boss;assert.ok(b&&b.kind==='sbflight');const sbs=foes.filter(e=>e.role==='sb');assert.equal(sbs.length,3);assert.equal(Math.round(krTop()),0);draw();
// A run: the formation flies down the track and bombs the station, then comes round again.
foes=foes.filter(e=>e.role==='sb');const hold=()=>{calm();nextWave=999;b.escort=99;shots=[];bullets=[]};player.x=40;player.y=720;
for(let i=0;i<16*60&&b.runs<1;i++){hold();update(1/60);if(i%20===0)draw()}assert.ok(b.runs>=1,'went round');assert.ok(b.hits>0,'the station was bombed');
// Shooting them down ends the fight; what is left of the station pays.
const sc=score;for(const e of foes.filter(e=>e.role==='sb')){e.wait=0;e.y=300;for(let n=0;n<KR_SB_HP&&e.hp>0;n++){bullets=[{x:e.x,y:e.y,vx:0,seen:true}];calm();nextWave=999;b.escort=99;update(1/600)}}
assert.ok(foes.every(e=>e.role!=='sb'||e.hp<=0));calm();update(1/60);assert.equal(boss,null);assert.ok(score>=sc+3*1500+12000);assert.ok(finale);
// The campaign ends here: score entry, and the stage is marked as the campaign's end.
for(let i=0;i<40*60&&state!=='scoreentry';i++){calm();update(1/60);arcadeTick(1/60);if(i%60===0)draw()}
assert.equal(state,'scoreentry','the campaign ends after 17 September');draw();
