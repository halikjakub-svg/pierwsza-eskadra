// Assertions for check-bzura.cjs; runs inside the game sandbox.
const calm=()=>{invul=999};
unlocked39=true;state='title';assert.ok(pickCampaign(1));credits=1;start();
assert.equal(nextStageId(STAGE_RADOMSKO),STAGE_BRZESKO);assert.equal(nextStageId(STAGE_BRZESKO),STAGE_BZURA);assert.equal(battles.length,7);assert.equal(briefing,null,'no briefings in tests unless switched on');
startStage(STAGE_BZURA);assert.equal(currentBattle.id,'bzura-1939');assert.equal(currentBattle.player,'pzl-p11c');assert.equal(STAGE_INFO[stage].roman,'VII');assert.equal(rocketsOff,true);draw();
const quiet=()=>{calm();nextWave=999;strafeClock=99};
// A strafer warns from the edge, then crosses shooting ahead; getting across costs the bonus.
foes=[];shots=[];bzBonus=1000;spawnStrafer();const s=foes[0];assert.equal(s.role,'strafer');assert.equal(s.phase,'warn');const edge=s.x;
for(let i=0;i<Math.ceil(STRAFE_WARN*60)-3;i++){quiet();update(1/60);if(i%10===0)draw()}assert.equal(s.x,edge,'holds while warning');
let fired=false;for(let i=0;i<6*60&&s.hp>0;i++){quiet();player.y=s.row>400?200:650;update(1/60);if(shots.some(q=>q.vy===0&&Math.abs(q.vx)>300))fired=true;shots=[];if(i%10===0)draw()}
assert.ok(fired,'shoots along its row');assert.equal(bzBonus,1000-STRAFE_COST);
foes=[];spawnStrafer();const s2=foes[0];s2.phase='run';s2.x=300;const pts=score;for(let n=0;n<STRAFER_HP;n++){bullets=[{x:s2.x,y:s2.y,vx:0,seen:true}];quiet();player.y=s2.row>400?200:650;update(1/600)}
assert.ok(s2.hp<=0);assert.ok(score>=pts+400);foes=[];player.y=680;
// The way in brings strafers by itself; the boss is the crossing.
startStage(STAGE_BZURA);let sent=strafersSent;for(let i=0;i<46*60;i++){calm();update(1/60);for(const e of foes)if(e.role==='strafer')e.hp=Math.min(e.hp,e.phase==='run'&&e.x>100&&e.x<500?0:e.hp);if(i%120===0)draw()}
assert.ok(strafersSent-sent>=4,'strafers: '+(strafersSent-sent));
const b=boss;assert.ok(b&&b.kind==='crossing');assert.ok(b.hp>94&&b.hp<=100);assert.equal(b.bridge,BRIDGE_SPANS);assert.equal(Math.round(bzTop()),0);draw();
// The column crosses by itself; a diver that is shot before release changes nothing.
foes=[];shots=[];const hold=()=>{calm();nextWave=999;b.diveClock=99;b.strafe=99;b.escort=99;shots=[]};
const h0=b.hp;for(let i=0;i<60;i++){hold();update(1/60)}assert.ok(Math.abs((h0-b.hp)-100/CROSS_TIME)<.2,'a second of crossing');
spawnBridgeDiver();const d=foes[foes.length-1];assert.equal(d.role,'bomber');const sc=score;for(let n=0;n<STUKA_HP;n++){bullets=[{x:d.x,y:d.y,vx:0,seen:true}];hold();update(1/600)}
assert.ok(d.hp<=0);assert.ok(score>=sc+400);assert.equal(bzBombs.length,0);foes=[];
// One that gets to release: the bomb whistles down, halts the column and costs a span.
let whistles=0;const realWhistle=bombWhistle;bombWhistle=function(){whistles++};
spawnBridgeDiver();const d2=foes[foes.length-1];for(let i=0;i<6*60&&d2.phase==='dive';i++){hold();bullets=[];update(1/60);if(i%10===0)draw()}
assert.equal(d2.phase,'out');assert.equal(whistles,1);assert.equal(bzBombs.length,1);bombWhistle=realWhistle;
for(let i=0;i<80&&bzBombs.length;i++){hold();bullets=[];update(1/60);if(i%10===0)draw()}
assert.equal(b.bridge,BRIDGE_SPANS-1);assert.ok(b.halt>0);const stuck=b.hp;for(let i=0;i<60;i++){hold();bullets=[];update(1/60)}assert.equal(b.hp,stuck,'halted');draw();
for(let i=0;i<Math.ceil(HALT_TIME*60);i++){hold();bullets=[];update(1/60)}assert.ok(b.hp<stuck,'moving again');
// With the bridge gone the column still crosses, slower; the fight ends when it is across.
b.bridge=0;const h1=b.hp;b.halt=0;hold();update(1/60);assert.ok(Math.abs((h1-b.hp)-100/CROSS_TIME*.5/60)<.01);
b.bridge=3;b.hp=.01;bzBonus=400;const s3=score;hold();update(1/60);assert.equal(boss,null);assert.ok(score>=s3+9000+3*SPAN_BONUS+400);assert.ok(finale);
for(let i=0;i<40*60&&stage!==STAGE_KRESY&&state!=='scoreentry';i++){calm();update(1/60);arcadeTick(1/60);if(i%60===0)draw()}
assert.equal(stage,STAGE_KRESY,'on to 17 September, the last stage');draw();
// Briefings: when switched on, a stage with an entry waits for the player; the game stands still underneath.
briefsOn=true;state='title';credits=1;assert.ok(pickCampaign(1));start();assert.ok(briefing&&briefing.n===STAGE_KRAKOW&&briefing.page===0,'the order card comes first');
const t0=t;for(let i=0;i<300;i++){update(1/60);if(i%30===0)draw()}assert.equal(t,t0,'time stands still, also after the preview has rolled the ground');assert.ok(briefing.age>4);
assert.equal(endBrief(),true);assert.equal(briefing.page,1,'then the history');assert.ok(briefing.age===0);assert.equal(endBrief(),false,'not skipped by the same key press');
for(let i=0;i<60;i++)update(1/60);draw();assert.equal(endBrief(),true);assert.equal(briefing,null);update(1/60);assert.ok(t>t0);
startStage(STAGE_BZURA);briefing.age=1;assert.equal(endBrief(true),true);assert.equal(briefing,null,'ENTER skips both pages');
for(const n of [1,STAGE_PRZEMYSL,2,STAGE_LAWICA,3,STAGE_LWOW,STAGE_WKRA,STAGE_KOMAROW,STAGE_NIEMEN,STAGE_KRAKOW,STAGE_WARSZAWA,STAGE_RADOMSKO,STAGE_BRZESKO,STAGE_BZURA,STAGE_KRESY]){startStage(n);const was=t;
  assert.ok(briefing&&briefing.n===n&&briefing.page===0&&GOALS[n].length>=3&&GOALS[n][0].length<=42&&SITS[n].length===2,'order card for stage '+n);for(const a of [.2,1,9]){briefing.age=a;draw()}assert.equal(t,was);
  briefing.age=.2;assert.equal(endBrief(),false);briefing.age=9;endBrief();assert.ok(briefing.page===1&&THEATRES[BRIEFS[n].map]&&BRIEFS[n].lines.length===4,'history for stage '+n);briefing.age=9;draw();
  const [mx,my]=mapXY(BRIEFS[n].at);assert.ok(mx>MAP.x&&mx<MAP.x+MAP.w&&my>MAP.y&&my<MAP.y+MAP.h,'place on the map '+n);assert.equal(endBrief(),true);assert.equal(briefing,null)}
for(const n of Object.keys(GOALS))assert.ok(BRIEF_VOICES[n],'narration for '+n);
const keptB=BRIEFS[1],keptG=GOALS[1];delete BRIEFS[1];delete GOALS[1];startStage(1);assert.equal(briefing,null,'stages without an entry simply start');BRIEFS[1]=keptB;GOALS[1]=keptG;state='title';credits=1;assert.ok(pickCampaign(0));start();assert.ok(briefing&&briefing.n===1&&briefing.page===0,'a new game opens with the order card for Gorlice');endBrief(true);
briefsOn=false;
