// Assertions for check-przemysl.cjs; runs inside the game sandbox.
const calm=()=>{invul=999};
// Order: Gorlice -> Przemyśl -> the San; numbering on screen moves up by one.
coin();assert.equal(stage,1);assert.equal(nextStageId(1),STAGE_PRZEMYSL);assert.equal(nextStageId(STAGE_PRZEMYSL),2);assert.equal(nextStageId(2),STAGE_LAWICA);
assert.ok(advanceStage());assert.equal(state,'departure');draw();arcadeTick(5.6);assert.equal(state,'play');assert.equal(stage,STAGE_PRZEMYSL);
assert.equal(currentBattle.id,'przemysl-1915');assert.equal(currentBattle.player,'albatros-bi');assert.equal(STAGE_INFO[stage].roman,'II');assert.equal(STAGE_INFO[2].roman,'III');assert.equal(STAGE_INFO[7].roman,'IX');
assert.equal(zoneInfo()[1],'PRZEDPOLE TWIERDZY');assert.equal(battles.length,7,'the 1920 numbering is untouched');draw();
// The approach is thick with ammunition parks, none of them on the fort.
let parks=0;for(let i=0;i<46*60;i++){calm();const n=ground.filter(g=>g.kind==='dump').length;update(1/60);if(ground.filter(g=>g.kind==='dump').length>n)parks++;if(i%120===0)draw()}
assert.ok(parks>=3,'ammunition parks on the way in: '+parks);
const b=boss;assert.ok(b&&b.kind==='przfort');assert.equal(b.max,PF_GUN_HP*3+PF_MAG_HP);assert.equal(Math.round(przFortY()),PF_Y);assert.equal(hazards.length,0);
const fy=przFortY();assert.ok(!ground.some(g=>!g.dead&&Math.abs(g.x-PF_X)<PF_SPAN/2&&Math.abs(g.y-fy)<120),'nothing dug in on the fort');
foes=[];ground=[];shots=[];
// Machine-gun rounds ring off the batteries and the magazine is sealed.
const g0=b.guns[0];bullets=[{x:PF_X+g0.dx,y:fy+g0.dy,vx:0,seen:true}];calm();update(1/600);assert.ok(g0.hp>PF_GUN_HP-.5,'armour');assert.ok(texts.some(x=>x.s==='PANCERZ'));
bullets=[{x:PF_X+b.mag.dx,y:fy+b.mag.dy,vx:0,seen:true}];calm();update(1/600);assert.equal(b.mag.hp,PF_MAG_HP,'sealed');
// Blast fragments and bombs do hurt them.
bullets=[{x:PF_X+g0.dx,y:fy+g0.dy,vx:0,seen:true,frag:true,age:0}];calm();update(1/600);assert.ok(Math.abs(g0.hp-(PF_GUN_HP-1.25))<1e-6);
detonate(PF_X+g0.dx,fy+g0.dy,100,true,'bomb');assert.ok(g0.hp<=PF_GUN_HP-35);assert.equal(b.hp,Math.ceil(b.guns.reduce((s,g)=>s+g.hp,0)+b.mag.hp));
// A trolley shot beside its battery does heavy damage; shot at the magazine door it does little.
b.carts=[];b.sendClock=99;const g2=b.guns[2];b.carts.push({gun:2,k:.97,hp:CART_HP,flash:0,fuse:0});let [cx,cy]=cartPos(b,b.carts[0]);
for(let n=0;n<CART_HP;n++){bullets=[{x:cx,y:cy,vx:0,seen:true}];calm();b.sendClock=99;update(1/600)}
assert.equal(b.carts.length,0);assert.ok(g2.hp<=PF_GUN_HP-35,'blast at the pit: '+(PF_GUN_HP-g2.hp));
const near=g2.hp;b.carts.push({gun:2,k:.05,hp:1,flash:0,fuse:0});[cx,cy]=cartPos(b,b.carts[0]);bullets=[{x:cx,y:cy,vx:0,seen:true}];calm();b.sendClock=99;update(1/600);assert.ok(near-g2.hp<10,'far from the pit: '+(near-g2.hp));
// A trolley that arrives feeds a salvo of three warned bursts.
flak=[];b.carts.push({gun:1,k:.99,hp:CART_HP,flash:0,fuse:0});let bursts=0;for(let i=0;i<90;i++){calm();bullets=[];b.sendClock=99;const n=flak.length;update(1/60);if(flak.length>n)bursts+=flak.length-n;if(i%20===0)draw()}
assert.equal(bursts,2,'salvo');
// Trolleys run by themselves and follow the rails out to the pits.
b.sendClock=0;for(let i=0;i<60;i++){calm();bullets=[];update(1/60)}assert.ok(b.carts.length>=1);draw();
// With the batteries out the magazine opens, and its loss ends the fight.
for(const g of b.guns)przHurtGun(b,g,500);assert.ok(b.open);assert.equal(b.carts.length,0);
bullets=[{x:PF_X+b.mag.dx,y:przFortY()+b.mag.dy,vx:0,seen:true}];calm();update(1/600);assert.equal(b.mag.hp,PF_MAG_HP-1);
const pts=score;przHurtMag(b,500);assert.ok(b.dying>0);assert.equal(b.hp,0);assert.ok(score>=pts+3000);
for(let i=0;i<4*60;i++){calm();update(1/60);if(i%30===0)draw()}
assert.equal(boss,null);assert.equal(finale.phase,'tally');draw();
for(let i=0;i<16*60&&state!=='departure';i++){calm();update(1/60);arcadeTick(1/60)}
assert.equal(state,'departure');draw();arcadeTick(5.6);assert.equal(state,'play');assert.equal(stage,2);assert.equal(currentBattle.id,'san-1915');
// The rest of the campaign still runs 2 -> 3 ... 7 -> end.
startStage(7);assert.equal(advanceStage(),false);startStage(2);assert.ok(advanceStage());arcadeTick(5.6);assert.equal(stage,STAGE_LAWICA);assert.ok(advanceStage());arcadeTick(5.6);assert.equal(stage,3);
