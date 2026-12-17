// Assertions for check-east42.cjs; runs inside the game sandbox. east-1942.js.
const calm=()=>{invul=999;hp=5};
const go=n=>{finale=null;boss=null;credits=1;start();startStage(n);briefing=null;intro=null;calm();foes=[];shots=[]};
const EC=CAMPAIGNS.find(c=>c.id==='1942');assert.ok(EC);assert.deepEqual(EC.stages,[STAGE_MOS,STAGE_STAL,STAGE_KURSK,STAGE_LENINO,STAGE_STUD]);
for(const s of EC.stages)assert.ok(BRIEFS[s]&&GOALS[s]&&SITS[s]&&BRIEF_VOICES[s]&&STAGE_INFO[s]&&THEATRES[BRIEFS[s].map],'briefing for '+s);
// --- Moscow: the night, the lights, flares, balloons, the ram
go(STAGE_MOS);assert.equal(currentBattle.player,'jak-1');assert.equal(lamps41.length,MOS_LAMPS);assert.equal(ammo,MOS_FLARES);assert.equal(nextStageId(STAGE_MOS),STAGE_STAL);assert.equal(EC.first,STAGE_MOS);
{raid41Clock=99;balloonClock=99;player.x=40;player.y=700;
const e=spawnHe41(300,300);e.vy=0;lamps41.length=0;addLamp(560,900);addLamp(560,890);addLamp(570,900);addLamp(570,890);for(const l of lamps41){l.sx=570;l.sy=800}flares41=[];
assert.ok(seen41(e)<.05,'a bomber in the dark is hidden');flares41.push({x:300,y:300,life:6});assert.ok(seen41(e)>.9,'a flare shows it');flares41=[];
lamps41[0].x=300;lamps41[0].y=520;lamps41[0].sx=300;lamps41[0].sy=310;update(1/60);calm();assert.equal(lamps41[0].hold,e,'a searchlight holds the bomber it finds');
for(let i=0;i<60;i++){update(1/60);calm()}assert.ok(seen41(e)>.8,'and keeps it lit');draw();
ammo=3;keys.b=true;update(1/60);keys.b=false;assert.equal(ammo,2);assert.equal(flares41.length,1,'B hangs a flare');assert.equal(dropped.length,0);
for(let i=0;i<60*12;i++){update(1/60);calm()}assert.equal(ammo,3,'the flare comes back');
foes=[];const p0=passed41,g=spawnHe41(500,790);for(let i=0;i<60;i++){update(1/60);calm()}assert.equal(passed41,p0+1,'a bomber that gets past hits the city');assert.ok(fires41.length);draw();
foes=[];invul=0;evade=0;hp=3;hull=100;shield=0;const r=spawnHe41(player.x,player.y-10);r.hp=2;const s0=score;update(1/60);assert.equal(rams41,1,'a damaged bomber can be rammed');assert.ok(score>=s0+1500);assert.ok(hull<100||hp<3,'and the ram costs the Jak');
foes=[];invul=0;hp=3;hull=100;balloons41=[{x:player.x,y:player.y,a:0}];update(1/60);assert.equal(balloons41.length,0);assert.ok(hull<100||hp<3,'a balloon hurts');
calm();t=46;bossSpawned=true;spawnBoss();assert.equal(boss.kind,'raid41');let lead=false;for(let i=0;i<60*120&&!finale;i++){update(1/60);calm();for(const e of foes)if(e.role==='raid41'&&e.y>100){lead=lead||e.lead;e.hp=0}if(i%40===0)draw()}
assert.ok(finale&&finale.phase==='tally'&&lead,'Moscow ends after the leader');draw()}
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
