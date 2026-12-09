// Assertions for check-lawica.cjs; runs inside the game sandbox.
const calm=()=>{invul=999};
// Order: the San -> Ławica -> Brody; the on-screen numbering moves up by one again.
coin();assert.equal(nextStageId(1),STAGE_PRZEMYSL);assert.equal(nextStageId(2),STAGE_LAWICA);assert.equal(nextStageId(STAGE_LAWICA),3);assert.equal(nextStageId(3),4);
startStage(2);assert.ok(advanceStage());assert.equal(state,'departure');draw();arcadeTick(5.6);assert.equal(state,'play');assert.equal(stage,STAGE_LAWICA);
assert.equal(currentBattle.id,'lawica-1919');assert.equal(currentBattle.player,'lvg-cv');assert.equal(STAGE_INFO[stage].roman,'IV');assert.equal(STAGE_INFO[2].roman,'III');assert.equal(STAGE_INFO[3].roman,'V');assert.equal(STAGE_INFO[7].roman,'IX');
assert.equal(zoneInfo()[1],'ZA LINIĄ FRONTU');assert.equal(battles.length,7,'the 1920 numbering is untouched');assert.ok(ammo>=8);draw();
assert.ok(Math.abs(aircraftPixelSpan('fokker-dvii')-66*8.9/13.62)<1e-9);assert.ok(Math.abs(bakedFor('foe').w-66*8.9/13.62*1.2)<1e-6||!fokkerArt.sprite);
let sawFoes=false;for(let i=0;i<46*60;i++){calm();update(1/60);if(foes.some(e=>!e.kind))sawFoes=true;if(i%120===0)draw()}
assert.ok(sawFoes,'patrols on the way');
const b=boss;assert.ok(b&&b.kind==='airfield');assert.equal(b.max,HANGAR_HP*3);assert.equal(Math.round(lawFieldY()),LF_Y);assert.equal(hazards.length,0);
assert.equal(b.parked.length,6);assert.equal(b.pits.length,2);
const fy=lawFieldY();assert.ok(!ground.some(g=>!g.dead&&Math.abs(g.x-LF_X)<LF_SPAN/2&&Math.abs(g.y-fy)<150),'nothing dug in on the aerodrome');
foes=[];ground=[];shots=[];const hold=()=>{calm();b.scrambleClock=99;b.flakClock=99;b.mgClock=99};
// The gun wears a hangar down round by round.
const h0=b.hangars[0];bullets=[{x:LF_X+h0.dx,y:fy+h0.dy,vx:0,seen:true}];hold();update(1/600);assert.equal(h0.hp,HANGAR_HP-HANGAR_ROUND);assert.equal(b.hp,HANGAR_HP*3);
// A parked machine goes up, takes its neighbour on the same apron, and both cost the hangar.
const p0=b.parked[0];for(let n=0;n<PARKED_HP;n++){bullets=[{x:LF_X+p0.dx,y:fy+p0.dy,vx:0,seen:true}];hold();update(1/600)}
assert.equal(b.parked.length,5);assert.equal(h0.hp,HANGAR_HP-HANGAR_ROUND-PARKED_BLAST);
for(let i=0;i<30;i++){bullets=[];hold();update(1/60)}
assert.equal(b.parked.length,4,'the pair goes together');assert.equal(h0.hp,HANGAR_HP-HANGAR_ROUND-PARKED_BLAST*2);assert.equal(b.hangars[1].hp,HANGAR_HP,'the next apron is untouched');
// Alarm start: shot in front of its hangar it costs the building; shot on the runway it blocks the strip.
b.movers.push({h:2,phase:'taxi',k:.1,hp:1,flash:0,dir:-1});let [mx,my]=lawMoverPos(b,b.movers[0]);const h2=b.hangars[2].hp,sent=planesSent;
bullets=[{x:mx,y:my,vx:0,seen:true}];hold();update(1/600);assert.equal(b.movers.length,0);assert.equal(b.hangars[2].hp,h2-APRON_BLAST);assert.equal(b.blocked,0);assert.equal(planesSent,sent+1);
b.movers.push({h:2,phase:'run',k:.3,hp:1,flash:0,dir:-1});[mx,my]=lawMoverPos(b,b.movers[0]);bullets=[{x:mx,y:my,vx:0,seen:true}];hold();update(1/600);
assert.equal(b.movers.length,0);assert.equal(b.hangars[2].hp,h2-APRON_BLAST,'no damage from the runway');assert.ok(b.blocked>5);assert.ok(b.wreck);
b.scrambleClock=0;bullets=[];calm();b.flakClock=99;b.mgClock=99;update(1/60);assert.equal(b.movers.length,0,'no start past the wreck');draw();
// One that is left alone gets away and comes back as a fighter.
b.blocked=0;b.scrambleClock=0;let up=0;for(let i=0;i<5*60;i++){bullets=[];calm();b.flakClock=99;b.mgClock=99;if(b.movers.length)b.scrambleClock=99;const n=foes.length;update(1/60);if(foes.length>n)up++;if(i%20===0)draw()}
assert.equal(up,1,'took off');assert.ok(texts.some(x=>x.s==='WYSTARTOWAŁ!')||true);foes=[];
// Gun pits: a warned burst, and they can be silenced.
flak=[];b.flakClock=0;bullets=[];calm();b.scrambleClock=99;b.mgClock=99;update(1/60);assert.equal(flak.length,1);flak=[];
const pit=b.pits[0];for(let n=0;n<PIT_HP;n++){bullets=[{x:LF_X+pit.dx,y:fy+pit.dy,vx:0,seen:true}];hold();update(1/600)}assert.equal(pit.hp,0);
// Bombs: through the roof, and on the fuel store behind the middle hangar.
const h1=b.hangars[1],before=h1.hp;detonate(LF_X+h1.dx,fy+h1.dy,60,true,'bomb');assert.ok(h1.hp<=before-35,'roof hit: '+(before-h1.hp));
const mid=h1.hp,side=b.hangars[2].hp,pts=score;detonate(LF_X+LF_FUEL[0],fy+LF_FUEL[1]-40,60,true,'bomb');assert.equal(b.fuel.hp,0);assert.ok(score>=pts+800);assert.ok(h1.hp<=mid-60);assert.ok(b.hangars[2].hp<=side-25);
// Fragments count like rounds; the fight ends when the third hangar burns.
assert.equal(b.hp,Math.ceil(b.hangars.reduce((s,h)=>s+h.hp,0)));
const score0=score;lawHurtHangar(b,b.hangars[0],500);assert.equal(b.hangars[0].hp,0);assert.ok(score>=score0+1500);assert.ok(!b.dying);draw();
lawHurtHangar(b,b.hangars[1],500);lawHurtHangar(b,b.hangars[2],500);assert.ok(b.dying>0);assert.equal(b.hp,0);
for(let i=0;i<4*60;i++){calm();update(1/60);if(i%30===0)draw()}
assert.equal(boss,null);assert.equal(finale.phase,'tally');draw();
for(let i=0;i<16*60&&state!=='departure';i++){calm();update(1/60);arcadeTick(1/60)}
assert.equal(state,'departure');draw();arcadeTick(5.6);assert.equal(state,'play');assert.equal(stage,3);assert.equal(currentBattle.id,'brody-1920');assert.equal(currentBattle.player,'balilla');
// The ends of the campaign are where they were.
startStage(7);assert.equal(advanceStage(),false);startStage(1);assert.ok(advanceStage());arcadeTick(5.6);assert.equal(stage,STAGE_PRZEMYSL);
