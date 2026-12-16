// Assertions for check-krakow.cjs; runs inside the game sandbox.
const calm=()=>{invul=999};
// The old campaign still starts at Gorlice; K on the title screen picks 1939.
assert.equal(campaign39,false);coin();assert.equal(stage,1);assert.equal(rocketsOff,false);assert.equal(battles.length,7);
// 1939 is closed until the 1915-1920 campaign has been finished.
unlocked39=false;state='title';assert.equal(toggleCampaign(),false);assert.equal(campaign39,false);draw();
coin();startStage(6);state='win';arcadeTick(0);assert.equal(unlocked39,false,'only the last stage opens it');startStage(7);state='win';arcadeTick(0);assert.equal(unlocked39,true);victoryFlight=null;
state='title';assert.equal(pickCampaign(1),true);assert.equal(campaign39,true);assert.equal(campaignPick,1);draw();state='play';assert.equal(pickCampaign(0),false,'the list works on the title screen only');state='title';credits=1;start();
assert.equal(stage,STAGE_KRAKOW);assert.equal(currentBattle.id,'krakow-1939');assert.equal(currentBattle.player,'pzl-p11c');assert.equal(STAGE_INFO[stage].roman,'I');
assert.equal(zoneInfo()[1],'BALICE');assert.ok(weaponPower>=2);assert.ok(ammo>=8);assert.equal(hull,100);
// Rockets work here as in the first campaign: the key fires a salvo and canisters are dropped.
assert.equal(rocketsOff,false);const stock=rockets;assert.ok(stock>=ROCKET_START);keys.r=true;calm();update(1/60);assert.equal(rockets,stock-1);
const rnd=Math.random;Math.random=()=>.01;items=[];item(300,300);Math.random=rnd;assert.equal(items[0].type,'rocket');items=[];
for(let i=0;i<120;i++){calm();foes=[];shots=[];update(1/60)}assert.equal(bullets.filter(b=>b.rocket).length,0);
// The P.11c fires as fast as the Balilla.
bullets=[];fireClock=0;keys[' ']=true;calm();update(1/60);keys[' ']=false;assert.ok(Math.abs(fireClock-.125)<.02,'cadence '+fireClock);bullets=[];
// A Stuka lines up, locks on, dives and bombs the spot; standing still is punished, moving away is not.
foes=[];shots=[];nextWave=999;spawnDiver();const d=foes[0];assert.equal(d.role,'diver');assert.equal(d.phase,'aim');
for(let i=0;i<Math.ceil((DIVE_AIM+.3)*60)&&d.phase==='aim';i++){calm();nextWave=999;diveClock=99;update(1/60);if(i%10===0)draw()}
assert.equal(d.phase,'dive');const tx=d.tx,ty=d.ty;assert.ok(Math.abs(tx-player.x)<1&&Math.abs(ty-player.y)<1,'locked on the aircraft');
player.x=tx>300?tx-150:tx+150;let lives=hp,h0=hull;invul=0;
for(let i=0;i<120&&(d.phase!=='out'||diveBombs.length);i++){nextWave=999;diveClock=99;shots=[];update(1/60);if(i%10===0)draw()}
assert.equal(d.phase,'out');assert.equal(diveBombs.length,0);assert.equal(hull,h0,'clear of the bomb');assert.ok(craters.some(c=>Math.abs(c.x-tx)<1));
foes=[];diveBombs.push({x:player.x,y:player.y,clock:.01});invul=0;shield=0;nextWave=999;diveClock=99;update(1/60);assert.ok(hull<h0||hp<lives,'caught by the bomb');hull=100;
// Shot down while lining up it pays the bonus.
spawnDiver();const d2=foes[foes.length-1];d2.y=118;d2.clock=99;const pts=score;for(let n=0;n<3;n++){bullets=[{x:d2.x,y:d2.y,vx:0,seen:true}];calm();nextWave=999;diveClock=99;update(1/600)}
assert.ok(score>=pts+400,'dive bonus');foes=[];
// Divers come by themselves on the way in, and the boss is the Dornier vic.
startStage(STAGE_KRAKOW);let divers=0,sawFoes=false;for(let i=0;i<46*60;i++){calm();const n=diversSent;update(1/60);if(diversSent>n)divers++;if(foes.some(e=>!e.kind&&!e.role))sawFoes=true;if(i%120===0)draw()}
assert.ok(divers>=3,'divers: '+divers);assert.ok(sawFoes);
const b=boss;assert.ok(b&&b.kind==='dorniers');assert.equal(b.max,DO_HP*3);assert.equal(b.planes.length,3);assert.equal(b.city,CITY_BONUS);
foes=[];shots=[];for(let i=0;i<5*60;i++){calm();b.runClock=99;b.escortClock=99;shots=[];update(1/60)}
assert.ok(b.planes.every(p=>p.y>120&&p.y<260),'in station');draw();
// Rounds wear one bomber down; outside a run nothing is counted towards an abort.
const p0=b.planes[0];bullets=[{x:p0.x,y:p0.y,vx:0,seen:true}];calm();b.runClock=99;update(1/600);assert.equal(p0.hp,DO_HP-1);assert.equal(b.hp,DO_HP*3-1);assert.equal(p0.took,0);
// The run: enough fire into an open bay breaks it off; the others drop, and each stick costs the bonus.
b.runClock=0;calm();update(1/60);assert.ok(b.run>0);draw();
for(let n=0;n<ABORT_DAMAGE;n++){bullets=[{x:p0.x,y:p0.y,vx:0,seen:true}];calm();const keep=b.run;update(1/600);b.run=keep}
assert.equal(p0.abort,true);assert.equal(b.aborted,1);draw();
for(let i=0;i<Math.ceil(BOMB_RUN_TIME*60)+5&&b.run>0;i++){calm();bullets=[];shots=[];b.escortClock=99;update(1/60)}
assert.equal(b.dropped,2);assert.equal(b.city,CITY_BONUS-2*STICK_COST);assert.equal(sticks.length,8);assert.ok(Math.abs(b.runClock-BOMB_RUN_GAP)<.1);
const before=craters.length;for(let i=0;i<3*60;i++){calm();bullets=[];shots=[];b.runClock=99;b.escortClock=99;update(1/60);if(i%20===0)draw()}
assert.equal(sticks.length,0);assert.ok(craters.length>before||craters.length===24);
// Bombs whistle on the way down: the aircraft's own, the Stuka's and the Dorniers' sticks.
let whistles=0;const realWhistle=bombWhistle;bombWhistle=function(x,s,v){whistles++;assert.ok(s>.6&&s<2.5)};
ammo=3;keys.b=true;calm();b.runClock=99;update(1/60);keys.b=false;assert.equal(whistles,1,'own bomb');calm();b.runClock=99;update(1/60);assert.equal(whistles,1,'once per bomb');
dropStick(b,b.planes[1]);assert.equal(whistles,2,'stick');b.city+=STICK_COST;b.dropped--;sticks=[];dropped=[];bombWhistle=realWhistle;
// One down, the others carry on; the last one ends the fight and what is left of the bonus is paid.
const s1=score;for(let n=0;n<DO_HP;n++){if(p0.hp<=0)break;bullets=[{x:p0.x,y:p0.y,vx:0,seen:true}];calm();b.runClock=99;update(1/600)}
assert.equal(p0.hp,0);assert.ok(score>=s1+2500);assert.ok(boss===b);
b.planes[1].hp=1;b.planes[2].hp=0;const s2=score,left=b.city;bullets=[{x:b.planes[1].x,y:b.planes[1].y,vx:0,seen:true}];calm();b.runClock=99;update(1/600);
assert.equal(boss,null);assert.ok(score>=s2+9000+left,'reward and aerodrome bonus');assert.ok(finale);
for(let i=0;i<30*60&&stage===STAGE_KRAKOW;i++){calm();update(1/60);arcadeTick(1/60);if(i%60===0)draw()}
assert.equal(stage,STAGE_WARSZAWA,'on to the second stage');assert.equal(rocketsOff,false);draw();
// The West has them too, except the two night bombers; Warsaw in 1944 must not take them from the next campaign.
for(const n of [STAGE_303A,STAGE_303B,STAGE_LONDYN,STAGE_DIEPPE,STAGE_TUNIS,STAGE_NORM,STAGE_V1,STAGE_FAL]){startStage(n);assert.equal(rocketsOff,false,'rockets at '+n)}startStage(STAGE_WAW44);assert.equal(rocketsOff,true);startStage(STAGE_KRAKOW);assert.equal(rocketsOff,false);
// Back to the old campaign: rockets stay.
state='title';assert.ok(pickCampaign(0));assert.equal(campaign39,false);draw();credits=1;start();assert.equal(stage,1);assert.equal(rocketsOff,false);
