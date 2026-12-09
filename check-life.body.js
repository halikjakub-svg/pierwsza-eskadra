coin();startStage(1);
// Wingmen: the canister brings two, they fire with the leader and can be shot away.
assert.equal(wingmen.length,0);item(player.x,player.y-10,'wing');invul=999;update(1/60);assert.equal(wingmen.length,2,'two wingmen join');
for(let i=0;i<90;i++){invul=999;shots=[];update(1/60)}
const w=wingmen[0];assert.ok(Math.abs(w.x-(player.x-46))<3&&Math.abs(w.y-(player.y+16))<3,'wingman holds station');
bullets=[];keys[' ']=true;for(let i=0;i<20;i++){invul=999;shots=[];update(1/60)}keys[' ']=false;assert.ok(bullets.some(b=>b.wing),'wingmen fire with the leader');
const lives=hp;for(let n=0;n<3;n++){shots.push({x:w.x,y:w.y,vx:0,vy:0});invul=999;update(1/600)}
assert.equal(wingmen.length,1,'three hits bring a wingman down');assert.equal(hp,lives,'the leader is untouched');
evade=1;shots.push({x:wingmen[0].x,y:wingmen[0].y,vx:0,vy:0});update(1/600);assert.equal(wingmen[0].hp,3,'no hits during the loop');evade=0;shots=[];
item(player.x,player.y-10,'wing');invul=999;update(1/60);assert.equal(wingmen.length,2,'a second canister restores the pair');
invul=0;shield=0;hull=5;foes=[];shots=[{x:player.x,y:player.y,vx:0,vy:0}];update(1/600);assert.equal(wingmen.length,0,'losing the aircraft breaks up the flight');
startStage(1);let sure=false;for(let i=0;i<15*60;i++){invul=999;update(1/60);if(items.some(i=>i.type==='wing'))sure=true}assert.ok(sure,'one canister is delivered every stage');draw();
// Infantry: groups appear, march, scatter from a bomb and never score.
startStage(4);for(let i=0;i<14*60;i++){invul=999;update(1/60);if(i%60===0)draw()}
assert.ok(troops.length>8,'troops on the ground: '+troops.length);assert.ok(troops.length<=TROOP_LIMIT);
const man=troops.find(m=>!m.mounted&&m.kind!=='trench'&&m.state==='walk')||troops[0];man.x=300;man.y=400;man.state='walk';
const far=troops.find(m=>m!==man&&m.kind!=='trench'&&m.state==='walk');far.x=380;far.y=400;const before=score,targets=bombedTargets;
scatterTroops(300,400,60);assert.equal(man.state,'down');assert.equal(far.state,'run');assert.ok(far.rx>0,'runs away from the blast');
assert.equal(score,before);assert.equal(bombedTargets,targets);
const walker=troops.find(m=>!m.mounted&&m.state==='walk');if(walker){walker.x=200;walker.y=500;bullets.push({x:200,y:510,vx:0});troopScan=0;invul=999;update(1/60);assert.equal(walker.state,'prone','fire overhead puts men down')}
for(let i=0;i<40*60;i++){invul=999;update(1/60)}assert.ok(troops.length<45,'the ground empties for the boss: '+troops.length);
startStage(5);assert.equal(troops.length,0);
trenchGroup(300,400);assert.equal(trenches.length,1);const garrison=troops.filter(m=>m.kind==='trench');assert.ok(garrison.length>=3,'trench is manned');
scatterTroops(300,520,60);assert.ok(garrison.every(m=>m.state==='prone'||m.state==='down'),'garrison ducks, nobody runs');
for(let i=0;i<5*60;i++){invul=999;update(1/60)}assert.ok(garrison.some(m=>m.state==='walk'&&m.vx===0),'and stands to again');draw();
