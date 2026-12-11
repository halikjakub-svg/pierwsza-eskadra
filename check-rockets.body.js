// Assertions for check-rockets.cjs; runs inside the game sandbox.
coin();groundClock=999;nextWave=999;dumpClock=999;
const calm=()=>{invul=999;groundClock=999;nextWave=999};
assert.equal(rockets,ROCKET_START);
// A salvo is four rockets, rippled; it costs one from the stock and cannot be fired during a loop.
keys.r=true;calm();update(1/60);assert.equal(rockets,ROCKET_START-1);assert.equal(keys.r,false);
for(let i=0;i<20;i++){calm();update(1/60)}assert.equal(bullets.filter(b=>b.rocket).length,4);draw();
keys.r=true;calm();update(1/60);assert.equal(rockets,ROCKET_START-1,'cooldown holds the next salvo');
// With nothing in the way they burst at the end of their run and throw fragments.
let frags=0;for(let i=0;i<70;i++){calm();update(1/60);frags=Math.max(frags,bullets.filter(b=>b.frag).length)}
assert.equal(bullets.filter(b=>b.rocket).length,0);assert.ok(frags>=ROCKET_FRAGS,'fragments thrown');
for(let i=0;i<5;i++){calm();update(1/60)}assert.equal(bullets.filter(b=>b.frag).length,0,'fragments are gone at once');
keys.x=true;calm();update(1/60);assert.ok(evade>0);const held=rockets;keys.r=true;calm();update(1/60);assert.equal(rockets,held,'not in a loop');for(let i=0;i<80;i++){calm();update(1/60)}
// A rocket that meets an aircraft bursts there and brings it down, with its neighbour.
foes=[];bullets=[];groups.r={remaining:9,missed:true};const k0=kills;
foes.push({x:300,y:400,hp:3,age:0,fire:99,group:'r',speed:0,move:()=>{}},{x:322,y:404,hp:3,age:0,fire:99,group:'r',speed:0,move:()=>{}});
bullets.push({x:300,y:430,vx:0,seen:true,rocket:true,age:0,from:680,trail:0,lx:300,ly:430});
for(let i=0;i<6;i++){calm();update(1/60)}assert.equal(foes.length,0,'both aircraft down');assert.equal(kills,k0+2);
// The pickup tops the stock up; a full rack pays points instead.
rockets=1;items=[];item(player.x,player.y,'rocket');drawItem(items[0]);calm();update(1/60);assert.equal(rockets,4,"a pickup gives three rockets");assert.equal(items.length,0);
rockets=ROCKET_MAX;const s0=score;item(player.x,player.y,'rocket');calm();update(1/60);assert.equal(rockets,ROCKET_MAX);assert.ok(score>=s0+300);
// On the ground a rocket is a small bomb: it wrecks an emplacement, and is never a precision release.
foes=[];bullets=[];items=[];texts=[];ground=[{x:300,y:400,kind:'mg',dead:false,fire:9,flash:0,aim:0,seenR:true}];
bullets.push({x:300,y:440,vx:0,seen:true,rocket:true,age:0,from:680,trail:0,lx:300,ly:440});
for(let i=0;i<6;i++){calm();update(1/60)}assert.ok(ground[0].dead);assert.ok(!texts.some(x=>x.s.startsWith('PRECYZYJNE')));
// Dumps: machine-gun rounds set one off, the row follows link by link, and the blast takes the emplacement beside it.
foes=[];bullets=[];items=[];texts=[];shots=[];cookOffs=[];
const nest={x:155,y:300,kind:'mg',dead:false,fire:99,flash:0,aim:0,seenR:true};ground=[nest];spawnDumps(nest);
const row=ground.filter(g=>g.kind==='dump');assert.ok(row.length>=3);assert.ok(row.every(g=>g.x>nest.x));draw();
const far=row[row.length-1],sc=score;
// a wandering aircraft over the second dump is caught by the chain
groups.c={remaining:9,missed:true};foes.push({x:row[1].x,y:row[1].y-20,hp:3,age:0,fire:99,group:'c',speed:0,move:()=>{}});
for(let n=0;n<DUMP_HP;n++){assert.ok(!far.dead);bullets=[{x:far.x,y:far.y,vx:0,seen:true}];calm();update(1/600)}
assert.ok(far.dead,'five rounds');assert.ok(!row[0].dead,'the rest follow in turn');
for(let i=0;i<90;i++){calm();update(1/60);if(i%10===0)draw()}
assert.ok(row.every(g=>g.dead),'whole row gone');assert.ok(nest.dead,'emplacement caught in the blast');assert.equal(foes.length,0,'aircraft caught');
assert.ok(texts.some(x=>x.s.startsWith('ŁAŃCUCH ×'+row.length))||score>sc+400*row.length,'chain bonus');
assert.ok(items.some(i=>i.type==='rocket'),'a long chain leaves rockets');assert.ok(score>=sc+400*(row.length+1)+200*(row.length*(row.length-1)/2));
// A bomb sets a dump off just the same.
ground=[{x:300,y:400,kind:'dump',dead:false,hp:DUMP_HP,flash:0,seenR:true,row:0}];cookOffs=[];detonate(300,400,100,false,'bomb');assert.equal(cookOffs.length,1);
for(let i=0;i<200;i++){calm();update(1/60)}assert.equal(cookOffs.length,0,'burns out');
// Dumps arrive beside a fresh emplacement, never during a boss fight.
ground=[];dumpClock=0;ground.push({x:155,y:-50,kind:'gun',dead:false,fire:9,flash:0,aim:0});calm();update(1/60);assert.ok(ground.filter(g=>g.kind==='dump').length>=3);
// Against a multi-part boss the fragments do the work: one rocket on a fort gun.
startStage(7);rockets=3;for(let i=0;i<46*60;i++){calm();dumpClock=999;update(1/60)}assert.equal(boss.kind,'fort');
const gun=boss.fort[0],gh=gun.hp;bullets=[{x:FORT_X+gun.dx,y:fortY()+gun.dy+20,vx:0,seen:true,rocket:true,age:0,from:680,trail:0,lx:FORT_X+gun.dx,ly:fortY()+gun.dy+20}];
for(let i=0;i<6;i++){calm();update(1/60)}assert.ok(gun.hp<=gh-6&&gun.hp>=gh-ROCKET_FRAGS-1,'a rocket is worth about a dozen rounds, got '+(gh-gun.hp));draw();
// Continue and a new stage restore a minimum stock.
rockets=0;startStage(2);assert.equal(rockets,ROCKET_START);
