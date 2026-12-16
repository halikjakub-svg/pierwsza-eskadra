const calm=()=>{invul=999;hp=5};
const go=n=>{finale=null;boss=null;credits=1;start();startStage(n);briefing=null;intro=null;calm();foes=[];shots=[]};
// order: Brzesko -> Wizna -> Bzura, nine stages
assert.equal(nextStageId(STAGE_BRZESKO),STAGE_WIZNA);assert.equal(nextStageId(STAGE_WIZNA),STAGE_BZURA);assert.equal(CAMPAIGNS[1].stages.length,9);
assert.ok(BRIEFS[STAGE_WIZNA]&&GOALS[STAGE_WIZNA]&&SITS[STAGE_WIZNA]&&BRIEF_VOICES[STAGE_WIZNA]&&FACTS[STAGE_WIZNA]&&ZONES_1920[STAGE_WIZNA]&&scenes1920[STAGE_WIZNA]);
assert.ok(FACTS[STAGE_WIZNA].some(f=>/Sabaton/.test(f)),'the 40:1 note');
assert.equal(STAGE_INFO[STAGE_WIZNA].roman,'VII');assert.equal(STAGE_INFO[STAGE_BZURA].roman,'VIII');assert.equal(STAGE_INFO[STAGE_KRESY].roman,'IX');
go(STAGE_WIZNA);assert.equal(currentBattle.id,'wizna-1939');assert.ok(ammo>=8);draw();
spawnBoss();assert.equal(boss.kind,'coastraid');assert.equal(boss.targets.length,5);assert.equal(wzCross.length,2);draw();
// a Stuka bomb on a bunker
const g=boss.targets[0];coastBombs.push({x:g.x,y:g.y,clock:0});calm();update(1/60);assert.equal(g.hp,WZ_BUNKER_HP-1,'a bomb hits the bunker');
// the guns beyond the river: a marked salvo
wzArt=0;calm();update(1/60);assert.ok(coastShells.length>=3&&coastShells.every(s=>s.clock>1),'artillery salvo, marked first');coastShells=[];
// a bridge gets built and tanks come over it
boss.clock=999;const c=wzCross[0];c.p=.99;for(let i=0;i<60*4;i++){calm();update(1/60)}assert.equal(c.state,'ready','bridge built');
assert.ok(wzTanks.length>=1,'tanks over the bridge');draw();
// a tank driving onto the river while the bridge is bombed goes into the Narew
const k=wzTanks[0];k.y=(WZ_RIVER[0]+WZ_RIVER[1])/2;const s0=score;detonate(c.x,k.y,100,true,'bomb');assert.equal(c.state,'gone');assert.equal(wzBroken,1);
calm();update(1/60);assert.ok(k.hp<=0,'the tank on the broken bridge is lost');assert.ok(score>=s0+1200);
// tanks across halt and shell a bunker
wzTanks=[{x:300,y:WZ_HALT+30,hp:2,gun:0,flash:0,muzzle:0,cross:wzCross[1],dead:0,tx:300,halt:WZ_HALT}];calm();update(1/60);assert.ok(coastShells.length>=1,'a tank fires at a bunker');
detonate(300,WZ_HALT+30,100,true,'bomb');detonate(300,WZ_HALT+30,100,true,'bomb');assert.ok(wzTanks[0].hp<=0,'two bombs stop a tank');coastShells=[];
// two rockets do the same, and the bridges ignore them
wzTanks=[{x:300,y:400,hp:2,gun:9,flash:0,muzzle:0,cross:wzCross[1],dead:0,tx:300,halt:300}];const tk=wzTanks[0],broken=wzBroken;
for(let n=0;n<2;n++){const r={x:300,y:440,vx:0,seen:true,rocket:true,age:0,from:700,trail:9,lx:300,ly:440};bullets=[r];for(let i=0;i<30&&!r.done;i++){calm();foes=[];update(1/60)}assert.ok(r.done&&tk.hp===1-n,'rocket on a tank '+tk.hp)}
assert.equal(wzBroken,broken);coastShells=[];
// three crossings broken and the raid spent end the assault
wzBroken=WZ_BREAK;boss.sent=boss.total;foes=[];const s1=score;calm();update(1/60);assert.equal(boss,null);assert.ok(finale);assert.ok(score>=s1+11000+WZ_BUNKER_BONUS,'reward and the bunkers left');draw();
