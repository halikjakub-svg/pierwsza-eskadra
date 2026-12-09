// Assertions for check-plus.cjs; runs inside the game sandbox.
coin();groundClock=999;nextWave=999;
// streak: second kill inside the window doubles what it scores; a hit resets it
const kill=()=>{const g='k'+Math.random();groups[g]={remaining:9,missed:true};foes.push({x:300,y:300,hp:1,age:0,fire:99,group:g,speed:0,move:()=>{}});bullets.push({x:300,y:309});const before=score;Math.random=()=>.99;update(1/60);return score-before};
const realRandom=Math.random;
assert.equal(kill(),100);assert.equal(streak.mult,1);assert.equal(kill(),200);assert.equal(streak.mult,2);kill();kill();kill();assert.equal(streak.mult,4);
Math.random=realRandom;invul=shield=0;evade=0;hull=100;shots=[{x:player.x,y:player.y,vx:0,vy:0}];update(1/60);assert.ok(hull<100);assert.equal(streak.mult,1);
for(let i=0;i<4*60;i++){invul=9;update(1/60)}assert.equal(streak.chain,0);
// precision bombing: a bomb released right after a loop is doubled and pays the bonus
foes=[];shots=[];items=[];ground=[{x:300,y:400,kind:'depot',dead:false}];player.x=300;player.y=590;ammo=5;
keys.x=true;update(1/60);assert.ok(evade>0);for(let i=0;i<70;i++){invul=9;update(1/60)}assert.equal(evade,0);assert.ok(sinceLoop<PRECISION_WINDOW);
let before=score;keys.b=true;update(1/60);keys.b=false;assert.ok(dropped[0].precise);for(let i=0;i<66;i++){invul=9;update(1/60)}
assert.ok(ground[0].dead);assert.ok(score>=before+900);assert.ok(texts.some(x=>x.s.startsWith('PRECYZYJNE')));
// a late bomb that only clips the target is an ordinary hit
for(let i=0;i<3*60;i++){invul=9;update(1/60)}ground=[{x:300,y:400,kind:'depot',dead:false}];texts=[];before=score;detonate(360,400,100,true);assert.ok(ground[0].dead);assert.ok(!texts.some(x=>x.s.startsWith('PRECYZYJNE')));
// weapons: the canister cycles S, W, Z; W adds two angled streams, Z sets aircraft alight
items=[];item(100,100,'rapid');assert.equal(items[0].type,'weapon');assert.equal(weaponLetter(items[0]),'S');items[0].life=12-1.6;assert.equal(weaponLetter(items[0]),'W');drawItem(items[0]);
items[0].x=player.x;items[0].y=player.y;update(0);assert.equal(weaponMode,'wide');assert.equal(items.length,0);
bullets=[];fireClock=0;keys[' ']=true;update(1/60);keys[' ']=false;assert.equal(bullets.length,4);assert.ok(bullets.some(b=>b.vx===-150)&&bullets.some(b=>b.vx===150));
weaponMode='fire';weaponClock=9;bullets=[];groups.z={remaining:9,missed:true};foes=[{x:300,y:300,hp:4,age:0,fire:99,group:'z',speed:0,move:()=>{}}];bullets.push({x:300,y:309});update(1/60);
assert.equal(foes[0].hp,3);assert.ok(foes[0].burn>0);for(let i=0;i<150&&foes.length;i++){invul=9;update(1/60)}assert.equal(foes.length,0,'burns down');draw();
item(100,100,'rapid');items[items.length-1].x=player.x;items[items.length-1].y=player.y;rapid=0;update(0);assert.ok(rapid>0,'S is the old rapid fire');
// flak: a field gun's shell becomes a warned burst; standing in the ring hurts, a loop does not
weaponMode='';items=[];shots=[{x:200,y:200,vx:0,vy:100,ground:true,shell:true}];flak=[];update(1/60);assert.equal(flak.length,1);assert.equal(shots.filter(s=>s.shell&&s.y<900).length,0);draw();
flak[0].x=player.x;flak[0].y=player.y;invul=0;shield=0;hull=100;for(let i=0;i<60;i++)update(1/60);assert.equal(flak.length,0);assert.ok(hull<100);
flak=[{x:player.x,y:player.y,age:.75}];hull=100;invul=0;evade=.5;update(1/60);assert.equal(hull,100);
// armoured-train shells stay shells
shots=[{x:200,y:200,vx:0,vy:100,ground:true,shell:true,battery:true}];flak=[];update(1/60);assert.equal(flak.length,0);
// archetypes
foes=[];shots=[];wave=0;nextWave=999;spawnWave();assert.equal(wave,1);assert.ok(foes.every(e=>e.role==='scout'));assert.ok(foes[1].y>foes[0].y,'leader ahead of the wingmen');
foes=[];wave=2;spawnWave();assert.equal(wave,3);assert.ok(foes.every(e=>e.role==='hunter'&&(e.x<0||e.x>600)));player.x=140;for(let i=0;i<60*3.6;i++){invul=9;nextWave=999;update(1/60)}
assert.ok(foes.filter(e=>e.role==='hunter').every(e=>Math.abs(e.x-player.x)<40),'hunters line up on the player');
// tachankas only in 1920, balloons get a guard
foes=[];ground=[];tachankaClock=0;update(1/60);assert.ok(!ground.some(g=>g.kind==='tachanka'));
startStage(3);groundClock=999;nextWave=999;nextTrainAt=999;tachankaClock=0;update(1/60);const cart=ground.find(g=>g.kind==='tachanka');assert.ok(cart);const x0=cart.x;for(let i=0;i<120;i++){invul=9;nextWave=999;groundClock=999;update(1/60)}assert.notEqual(cart.x,x0);drawGroundTarget(cart);
detonate(cart.x,cart.y,100,true);assert.ok(cart.dead);
spawnBalloon();for(let i=0;i<6;i++){invul=9;update(1/60)}assert.ok(ground.some(g=>g.kind==='mg'));draw();
