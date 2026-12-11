const calm=()=>{invul=999;hp=5};
const go=n=>{finale=null;boss=null;credits=1;start();startStage(n);briefing=null;intro=null;calm();foes=[];shots=[]};
// order: Warszawa -> Westerplatte -> Hel -> Radomsko, eight stages
assert.equal(nextStageId(STAGE_WARSZAWA),STAGE_WESTERPLATTE);assert.equal(nextStageId(STAGE_WESTERPLATTE),STAGE_HEL);assert.equal(nextStageId(STAGE_HEL),STAGE_RADOMSKO);
assert.equal(CAMPAIGNS[1].stages.length,9);
for(const s of [STAGE_WESTERPLATTE,STAGE_HEL])assert.ok(BRIEFS[s]&&GOALS[s]&&SITS[s]&&BRIEF_VOICES[s]&&STAGE_INFO[s]&&FACTS[s]&&ZONES_1920[s]&&scenes1920[s],'briefing for '+s);
assert.equal(STAGE_INFO[STAGE_WESTERPLATTE].roman,'III');assert.equal(STAGE_INFO[STAGE_HEL].roman,'IV');
// Westerplatte: five guardhouses, two turrets
go(STAGE_WESTERPLATTE);assert.equal(currentBattle.id,'westerplatte-1939');assert.equal(currentBattle.player,'pzl-p11c');assert.ok(ammo>=8);
spawnBoss();assert.equal(boss.kind,'coastraid');assert.equal(boss.targets.length,5);assert.equal(boss.turrets.length,2);draw();
// a bomb that falls on a guardhouse damages it
const g=boss.targets[0];coastBombs.push({x:g.x,y:g.y,clock:0});calm();update(1/60);assert.equal(g.hp,WP_POST_HP-1,'a bomb hits the guardhouse');
// the battleship's salvo is marked before it lands
boss.salvo=0;calm();update(1/60);assert.ok(coastShells.length>=3,'a salvo of three');assert.ok(coastShells.every(s=>s.clock>1),'with a warning first');draw();
// bombs of yours silence the turrets
const s0=score;for(const q of boss.turrets)for(let k=0;k<WP_TURRET_HP;k++)detonate(q.x,q.y,100,true,'bomb');
assert.equal(boss.turrets.filter(q=>q.hp>0).length,0,'both turrets silenced');assert.ok(score>=s0+2*1500);
// the raid ends once every plane is spent
coastShells=[];coastBombs=[];boss.sent=boss.total;foes=[];calm();update(1/60);assert.equal(boss,null);assert.ok(finale,'tally after the raid');
// Hel: two ships in the harbour, their AA fires with you
go(STAGE_HEL);assert.equal(currentBattle.id,'hel-1939');spawnBoss();assert.equal(boss.targets.length,2);assert.ok(boss.targets.every(x=>x.ship));draw();
const ship=boss.targets[0];coastBombs.push({x:ship.x,y:ship.y,clock:0});calm();update(1/60);assert.equal(ship.hp,HEL_SHIP_HP-1,'a bomb hits the ship');
boss.clock=99;foes.push({role:'cd',x:ship.x+40,y:ship.y-80,base:ship.x,hp:500,age:0,fire:Infinity,group:'t',speed:0,phase:'dive',v:0,tx:ship.x,ty:ship.y,side:1,flank:false,gun:9,rounds:0,move:()=>{}});groups.t={remaining:1,missed:true};
let aa=0;for(let i=0;i<60;i++){calm();update(1/60);aa+=coastTracers.length}assert.ok(aa>0,'the ship AA fires at the Stuka');draw();
foes=[];const s1=score;boss.sent=boss.total;calm();update(1/60);assert.equal(boss,null);assert.ok(score>=s1+10000+HEL_SHIP_BONUS,'reward and the ship still afloat');
