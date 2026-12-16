// Assertions for check-east45.cjs; runs inside the game sandbox. east-1945.js.
const calm=()=>{invul=999;hp=5};
const go=n=>{finale=null;boss=null;credits=1;start();startStage(n);briefing=null;intro=null;calm();foes=[];shots=[];nextWave=999};
const run=(s,f)=>{for(let i=0;i<60*s;i++){update(1/60);calm();if(f&&f())break}};
const EC=CAMPAIGNS.find(c=>c.id==='1942'),ei=CAMPAIGNS.indexOf(EC);
draw();assert.ok(!EC.stages.includes(STAGE_WOLF),'bonus hidden before Studzianki');
finished[ei]=STAGE_STUD;draw();assert.deepEqual(EC.stages.slice(4),[STAGE_WOLF,STAGE_RIESE,STAGE_GOLD]);
assert.equal(missionState(ei,4),'next');assert.equal(missionState(ei,6),'next','bonuses open together');
markCleared(ei,STAGE_WOLF);assert.ok(campaignDone(ei),'a bonus never moves the finished mark');
for(const s of BONUS_E)assert.ok(BRIEFS[s]&&GOALS[s]&&SITS[s]&&BRIEF_VOICES[s]&&STAGE_INFO[s]&&THEATRES[BRIEFS[s].map]);
// --- Wolf's Lair
go(STAGE_WOLF);const b0=vehicles.find(v=>v.kind==='bunker');assert.ok(b0&&!b0.seen);
player.x=b0.x;player.y=b0.y+60;update(1/60);assert.ok(b0.seen&&found45>=1,'a bunker shows up close');
detonate(b0.x,b0.y,60);assert.ok(b0.dead,'a bomb cracks a bunker');
vehicles=[];player.x=560;spawnBoss();run(80,()=>finale);assert.ok(finale&&escaped45===5,'escaping Ju 52 counted');
go(STAGE_WOLF);vehicles=[];spawnBoss();run(80,()=>{for(const e of foes)if(e.role==='escE'&&e.y<700){e.hp=0;downFoe(e)}return finale});
assert.ok(finale&&amberDown,'the crates come down');assert.ok(finale.rows.some(r=>/BURSZTYNOWA/.test(r[0])));draw();
// --- Riese
go(STAGE_RIESE);const ad=spawnAdit();ad.y=300;detonate(ad.x,ad.y,60);assert.ok(ad.dead&&adits45Closed===1);
spawnLight();lights[0].x=player.x;lights[0].y=player.y;update(1/60);assert.ok(jamE>0,'a light jams the guns');
jamE=0;spawnBoss();assert.ok(bell);bell.state='closed';const hp0=bell.hp;bullets=[{x:bell.x,y:bell.y}];update(1/60);assert.equal(bell.hp,hp0,'closed Bell takes nothing');
run(120,()=>{if(bell&&bell.state==='open')for(let k=0;k<3;k++)bullets.push({x:bell.x,y:bell.y});player.x=40;player.y=700;return finale});
assert.ok(finale&&finale.rows.some(r=>/DZWON/.test(r[0])),'the Bell falls silent');draw();
// --- the gold train
go(STAGE_GOLD);spawnBoss();assert.ok(train);run(5);const y0=train.y;run(2);assert.ok(train.y<y0,'the train climbs');
detonate(TRACK_X,train.y,60);detonate(TRACK_X,train.y,60);detonate(TRACK_X,train.y,60);update(1/60);assert.ok(train.stopped,'three bombs stop it');
run(6,()=>finale);assert.ok(finale&&finale.rows.some(r=>/ZATRZYMANY/.test(r[0])));draw();
go(STAGE_GOLD);spawnBoss();run(60,()=>finale);assert.ok(train.gone&&finale&&finale.rows.some(r=>/TUNELU/.test(r[0])),'or it is lost in the tunnel');
assert.ok(bonusDone(STAGE_GOLD));
assert.deepEqual(Object.keys(INTRO_SCENE).map(Number),[STAGE_303A],'only the first mission in the West has a title scene');

// The draw loop calls both list hooks every frame; markCleared must be wrapped once, not grow until the stack overflows.
{const before=markCleared;for(let k=0;k<20000;k++){bonusEInList();legendInList()}
 const after=markCleared;bonusEInList();legendInList();assert.equal(markCleared,after,'markCleared stops being re-wrapped');
 assert.ok(markCleared.bonusESafe&&markCleared.legendSafe);markCleared(0,CAMPAIGNS[0].stages[0]);markCleared(0,STAGE_WOLF);markCleared(0,STAGE_LEGEND)}
