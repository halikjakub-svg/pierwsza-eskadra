const calm=()=>{invul=999;hp=5};
const go=n=>{finale=null;boss=null;credits=1;start();startStage(n);briefing=null;intro=null;calm();foes=[];shots=[]};
// order: Warszawa -> Westerplatte -> Hel -> Radomsko, eight stages
assert.equal(nextStageId(STAGE_WARSZAWA),STAGE_WESTERPLATTE);assert.equal(nextStageId(STAGE_WESTERPLATTE),STAGE_HEL);assert.equal(nextStageId(STAGE_HEL),STAGE_RADOMSKO);
assert.equal(CAMPAIGNS[1].stages.length,9);
for(const s of [STAGE_WESTERPLATTE,STAGE_HEL])assert.ok(BRIEFS[s]&&GOALS[s]&&SITS[s]&&BRIEF_VOICES[s]&&STAGE_INFO[s]&&FACTS[s]&&ZONES_1920[s]&&scenes1920[s],'briefing for '+s);
assert.equal(STAGE_INFO[STAGE_WESTERPLATTE].roman,'III');assert.equal(STAGE_INFO[STAGE_HEL].roman,'IV');
// Westerplatte: five guardhouses, three waves, the battleship as the extra
go(STAGE_WESTERPLATTE);assert.equal(currentBattle.id,'westerplatte-1939');assert.equal(currentBattle.player,'pzl-p11c');assert.ok(ammo>=8);
spawnBoss();assert.equal(boss.kind,'coastraid');assert.equal(boss.targets.length,5);assert.equal(boss.guns.hp,WP_SHIP_HP);assert.equal(boss.total,WP_RAID);assert.ok(WP_RAID>=22);draw();
// a bomb that falls on a guardhouse damages it
const g=boss.targets[0];coastBombs.push({x:g.x,y:g.y,clock:0});calm();update(1/60);assert.equal(g.hp,WP_POST_HP-1,'a bomb hits the guardhouse');
// the battleship's salvo is marked before it lands
boss.salvo=0;calm();update(1/60);assert.ok(coastShells.length>=3,'a salvo of three');assert.ok(coastShells.every(s=>s.clock>1),'with a warning first');draw();
// a bomb beside the hull does nothing, a rocket does a little, three bombs on it silence the ship
detonate(WP_SHIP.x+90,WP_SHIP.y,100,true,'bomb');assert.equal(boss.guns.hp,WP_SHIP_HP);rocketGround(WP_SHIP.x,WP_SHIP.y);assert.equal(boss.guns.hp,WP_SHIP_HP-1);boss.guns.hp=WP_SHIP_HP;
const s0=score;for(let k=0;k<3;k++)detonate(WP_SHIP.x,WP_SHIP.y-100+k*100,100,true,'bomb');
assert.equal(boss.guns.hp,0,'silenced');assert.ok(score>=s0+WP_SHIP_BONUS);draw();boss.salvo=0;coastShells=[];calm();update(1/60);assert.equal(coastShells.length,0,'no more salvos');
// the whole raid, with the battleship left alone: every wave comes, the tally follows without a single bomb
go(STAGE_WESTERPLATTE);t=46;bossSpawned=true;spawnBoss();let most=0,waves=new Set(),sec=0;
while(boss&&sec<120){calm();hull=100;waves.add(boss.wave);const up=foes.filter(e=>e.role==='cd'||e.role==='cl');most=Math.max(most,up.length);
  for(const e of up){e.born??=sec;if(sec-e.born>2.2&&e.hp>0){e.hp=0;downFoe(e);e.y=-999}}foes=foes.filter(e=>e.y>-900);update(1/60);sec+=1/60;if(Math.floor(sec*60)%30===0)draw()}
assert.equal(boss,null,'the raid ends by itself');assert.ok(finale,'tally after the raid');assert.equal(waves.size,3);assert.ok(most>=3,'more in the air at once: '+most);assert.ok(sec>25&&sec<75,'raid length '+sec);
// Hel: two ships in the harbour, their AA fires with you
go(STAGE_HEL);assert.equal(currentBattle.id,'hel-1939');spawnBoss();assert.equal(boss.targets.length,2);assert.ok(boss.targets.every(x=>x.ship));draw();
const ship=boss.targets[0];coastBombs.push({x:ship.x,y:ship.y,clock:0});calm();update(1/60);assert.equal(ship.hp,HEL_SHIP_HP-1,'a bomb hits the ship');
boss.clock=99;foes.push({role:'cd',x:ship.x+40,y:ship.y-80,base:ship.x,hp:500,age:0,fire:Infinity,group:'t',speed:0,phase:'dive',v:0,tx:ship.x,ty:ship.y,side:1,flank:false,gun:9,rounds:0,move:()=>{}});groups.t={remaining:1,missed:true};
let aa=0;for(let i=0;i<60;i++){calm();update(1/60);aa+=coastTracers.length}assert.ok(aa>0,'the ship AA fires at the Stuka');draw();
// The whole raid: pairs, quicker aircraft, over in about twenty seconds.
{go(STAGE_HEL);t=46;bossSpawned=true;spawnBoss();let sec=0,most=0,shown=0;while(boss&&sec<90){calm();hull=100;const up=foes.filter(e=>e.role==='cd'||e.role==='cl');most=Math.max(most,up.length);shown=Math.max(shown,boss.sent);for(const e of up){e.born??=sec;if(sec-e.born>2.2&&e.hp>0){e.hp=0;downFoe(e);e.y=-999}}foes=foes.filter(e=>e.y>-900);update(1/60);sec+=1/60}
assert.equal(boss,null,'the Hel raid ends by itself');assert.ok(finale);assert.equal(shown,HEL_RAID);assert.ok(most>=2,'pairs');assert.ok(sec>12&&sec<32,'Hel raid length '+sec)}
go(STAGE_HEL);spawnBoss();foes=[];const s1=score;boss.sent=boss.total;calm();update(1/60);assert.equal(boss,null);assert.ok(score>=s1+10000+HEL_SHIP_BONUS,'reward and the ship still afloat');
