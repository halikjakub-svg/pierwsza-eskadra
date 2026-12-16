// Assertions for check-east42.cjs; runs inside the game sandbox. east-1942.js.
const calm=()=>{invul=999;hp=5};
const go=n=>{finale=null;boss=null;credits=1;start();startStage(n);briefing=null;intro=null;calm();foes=[];shots=[]};
const EC=CAMPAIGNS.find(c=>c.id==='1942');assert.ok(EC);assert.deepEqual(EC.stages,[STAGE_STAL,STAGE_KURSK,STAGE_LENINO,STAGE_STUD]);
for(const s of EC.stages)assert.ok(BRIEFS[s]&&GOALS[s]&&SITS[s]&&BRIEF_VOICES[s]&&STAGE_INFO[s]&&THEATRES[BRIEFS[s].map],'briefing for '+s);
// --- Stalingrad
go(STAGE_STAL);assert.equal(currentBattle.player,'jak-1');
player.x=500;const j=spawnJu52(80);for(let i=0;i<60*20;i++){update(1/60);calm();if(j.hp<=0)break}assert.equal(delivered42,1,'a Ju 52 that leaves the top has delivered');
foes=[];nextWave=999;ju52Clock=99;const j2=spawnJu52(300);j2.y=300;bullets=[];for(let k=0;k<12&&j2.hp>0;k++){bullets.push({x:j2.x,y:j2.y+5});update(1/60)}for(let k=0;k<8;k++){bullets.push({x:j2.x,y:j2.y+5});update(1/60)}assert.ok(j2.hp<=0&&eastKills.ju52>=1,'shot down');
storm=3;draw();
spawnBoss();assert.equal(boss.kind,'finalE');for(let i=0;i<60*60&&!finale;i++){update(1/60);calm();for(const e of foes)if(e.role==='ju52')e.hp=0}
assert.ok(finale&&finale.phase==='tally','air bridge ends');draw();
// --- Kursk
go(STAGE_KURSK);assert.equal(currentBattle.player,'il-2');assert.equal(ammo,8);ammo=0;for(let i=0;i<60*5;i++){update(1/60);calm()}assert.ok(ammo>=1,'PTABs come back on Kursk');ammo=8;foes=[];
spawnWedge(false);const tg=vehicles.find(v=>v.kind==='tiger')||vehicles.find(v=>v.armored);tg.y=300;
bullets=[{x:tg.x,y:tg.y+5}];update(1/60);assert.ok(!tg.dead,'guns do not stop armour');
dropPtab(tg.x,tg.y+40);for(let i=0;i<70;i++){update(1/60);calm()}assert.ok(tg.dead,'PTAB kills a Tiger');
const tk=vehicles.find(v=>!v.dead&&v.armored);tk.y=LINE_Y+5;update(1/60);assert.ok(broke>=1,'breakthrough counted');
vehicles=[];spawnBoss();assert.ok(allies.length===7&&boss.total>0);
for(let i=0;i<60*120&&!finale;i++){update(1/60);calm();for(const v of vehicles)if(v.final&&v.y>200)v.hp=Math.min(v.hp,1)}
assert.ok(finale&&finale.phase==='tally','Prokhorovka ends');draw();
// --- Lenino
go(STAGE_LENINO);assert.equal(infantry.length,5);const n0=vehicles.filter(v=>v.kind==='nest').length;assert.ok(n0>=3);
const g=infantry[0],d=spawnDiverE(g);d.x=g.x;d.y=g.y-200;for(let i=0;i<120;i++){update(1/60);calm()}assert.ok(g.men<10,'a Stuka that releases hurts the infantry');
foes=[];nextWave=999;diverClock=99;const g2=infantry[1];g2.men=10;const d2=spawnDiverE(g2);d2.y=-30;bullets=[];for(let k=0;k<6&&d2.hp>0;k++){bullets.push({x:d2.x,y:d2.y+5});update(1/60)}assert.ok(d2.hp<=0&&g2.men===10,'shot before release');
const ns=vehicles.find(v=>v.kind==='nest');ns.y=300;bullets=[];for(let k=0;k<3;k++){bullets.push({x:ns.x,y:ns.y+5});update(1/60)}assert.ok(ns.dead,'nest silenced');
infantry[3].men=10;infantry[3].y=INF_GOAL+.05;update(1/60);update(1/60);assert.ok(infantry[3].safe);
spawnBoss();for(let i=0;i<60*90&&!finale;i++){update(1/60);calm();for(const e of foes)if(e.role==='diverE')e.hp=0}assert.ok(finale&&finale.phase==='tally','Lenino ends');draw();
// --- Studzianki
go(STAGE_STUD);assert.equal(allies.length,6);assert.ok(allies.some(a=>a.name===WIARUS));
column44++;const p=addVehicle('panther',300,200,0,0,{enemyE:true,hp:2,armored:true});detonate(p.x,p.y,60);assert.ok(!p.dead);detonate(p.x,p.y,60);assert.ok(p.dead,'a Panther takes two bombs');
vehicles=[];spawnBoss();for(let i=0;i<60*120&&!finale;i++){update(1/60);calm();for(const v of vehicles)if(v.final)v.hp=0,vehicleDown(v,'test');for(const e of foes)if(e.role==='diverE')e.hp=0}
assert.ok(finale&&finale.phase==='tally','Studzianki ends');assert.ok(finale.rows.some(r=>/WIARUS/.test(r[0])));draw();
assert.equal(nextStageId(STAGE_STAL),STAGE_KURSK);assert.equal(nextStageId(STAGE_LENINO),STAGE_STUD);
assert.deepEqual(Object.keys(INTRO_SCENE).map(Number),[STAGE_303A],'only the first mission in the West has a title scene');
