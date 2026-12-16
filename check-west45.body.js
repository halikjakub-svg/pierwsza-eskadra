// Assertions for check-west45.cjs; runs inside the game sandbox. west-1945.js.
const calm=()=>{invul=999;hp=5};
const go=n=>{finale=null;boss=null;credits=1;start();startStage(n);briefing=null;intro=null;calm();foes=[];shots=[]};
assert.equal(nextStageId(STAGE_WAW44),STAGE_DRESDEN);assert.equal(CAMPAIGNS.find(c=>c.id==='1940').last,STAGE_DRESDEN);
for(const s of [STAGE_DRESDEN,STAGE_LEGEND])assert.ok(BRIEFS[s]&&GOALS[s]&&SITS[s]&&BRIEF_VOICES[s]&&STAGE_INFO[s]&&THEATRES[BRIEFS[s].map]&&MISSION_AT[s],'briefing for '+s);
// --- Dresden
go(STAGE_DRESDEN);assert.equal(currentBattle.player,'lancaster');assert.ok(ammo>=8);
for(let i=0;i<60;i++)update(1/60);assert.ok(player.y>=380);
// shadow under the bomber: staying put costs two hits, a loop saves it
let h0=stageStats.hits;invul=0;shield=0;evade=0;hull=0;const u=spawnUnder();u.clock=1.2;for(let i=0;i<80;i++)update(1/60);
assert.ok(u.fired&&stageStats.hits>=h0+1,'fire from below hits '+stageStats.hits);calm();
h0=stageStats.hits;invul=0;const u2=spawnUnder();u2.clock=1.2;for(let i=0;i<70;i++)update(1/60);evade=1;for(let i=0;i<10;i++)update(1/60);assert.equal(stageStats.hits,h0,'the loop dodges it');calm();
// the target: markers, a bomb on a marker scores, the flight home ends the mission
flak45=[{x:300,y:300,clock:99,flash:0,aim:0,dead:false}];fbClock=99;const f0=score;bomb45(300,300);for(let i=0;i<110;i++)update(1/60);assert.equal(flakHit,1,'a bomb silences a flak battery');assert.ok(flak45[0].dead);assert.ok(score>=f0+FLAK_PTS);assert.equal(beams.length,0,'no searchlights over Dresden');
// the target: one green marker at a time; the bomb lands on the sight; a marker left alone burns out
t=46;bossSpawned=true;flak45=[];spawnBoss();assert.equal(boss.kind,'final45');for(let i=0;i<90;i++){calm();foes=[];update(1/60)}assert.equal(marks45.length,1);
const tick=n=>{for(let i=0;i<n;i++){calm();foes=[];nfClock=smClock=99;update(1/60)}};
{const m=marks45[0],s0=score;player.x=m.x;player.y=m.y+SIGHT_AHEAD;bombCooldown=0;keys.b=true;tick(1);keys.b=false;assert.equal(bombs45.length,1);assert.ok(Math.hypot(bombs45[0].x-m.x,bombs45[0].y-m.y)<4,'on the sight');
player.x=80;tick(90);assert.equal(onMark,1);assert.ok(score>=s0+MARK_PTS)}
bomb45(20,700);tick(90);assert.equal(offMark,1);
let most=0;for(let i=0;i<60*30&&boss.phase==='target';i++){calm();foes=[];update(1/60);most=Math.max(most,marks45.filter(markLive).length);if(i%20===0)draw()}
assert.equal(most,1,'one at a time');assert.equal(boss.phase,'home');assert.equal(onMark,1);assert.equal(loops,3,'fresh corkscrews for the way home');
// the corkscrew: out to one side and back, untouchable, never a squashed loop
{foes=[];player.x=300;player.y=560;keys.x=true;update(1/60);assert.ok(evade>LOOP_TIME);let far=0;invul=0;const h=stageStats.hits;while(evade>0){foes=[];boss.clock=20;boss.since=0;update(1/60);far=Math.max(far,Math.abs(player.x-300));draw()}assert.ok(far>50&&far<80,'aside '+far);assert.ok(Math.abs(player.x-300)<8,'and back '+player.x);calm()}
// the road home: fighters, an ace at the end, then the runway
{let ace=false;for(let i=0;i<60*70&&boss.phase==='home';i++){calm();ace=ace||foes.some(e=>e.ace);if(i%30===0)draw();update(1/60)}assert.ok(ace,'the ace comes');assert.equal(boss.phase,'dawn');
for(let i=0;i<60*4&&!home45;i++){calm();update(1/60);draw()}assert.ok(home45);assert.equal(foes.length,0);const s=score;
for(let i=0;i<60*20&&boss;i++){calm();keys.a=player.x>306;keys.d=player.x<294;update(1/60);if(i%10===0)draw()}keys.a=keys.d=false;
assert.ok(home45.down&&home45.points===1500,'down on the runway '+home45.miss);assert.ok(score>=s+1500);assert.ok(landing45().scale<.8)}
assert.ok(finale&&finale.phase==='tally','home again');assert.ok(finale.rows.some(r=>/ZNACZNIKI/.test(r[0]))&&finale.rows.some(r=>/NA PASIE/.test(r[0])));draw();
// --- the legend
go(STAGE_LEGEND);assert.equal(currentBattle.player,'mustang-iii');assert.ok(uboat);
// under water a depth charge does nothing; on the surface it hurts
uboat.state='deep';uboat.clock=99;const hp0=uboat.hp;detonate(uboat.x,uboat.y,60);assert.equal(uboat.hp,hp0);
spawnBoss();assert.equal(boss.kind,'final45');uboat.state='up';uboat.clock=99;uboat.alpha=1;detonate(uboat.x,uboat.y,60);assert.equal(uboat.hp,UBOAT_HP-1);
// foo fighters: bullets pass through, close by they jam the guns
foos=[];spawnFoo();const f=foos[0];f.x=player.x+30;f.y=player.y;calm();update(1/60);assert.ok(jam45>0,'jammed');
const before=bullets.length;keys[' ']=true;fireClock=0;update(1/60);keys[' ']=false;
for(let k=0;k<UBOAT_HP;k++){uboat.state='up';detonate(uboat.x,uboat.y,60)}calm();update(1/60);assert.ok(finale&&finale.phase==='tally','U-boat sunk');draw();
// the legend joins the list only once the campaign is finished, and never moves the finished mark
const wi=CAMPAIGNS.findIndex(c=>c.id==='1940'),wc=CAMPAIGNS[wi];
legendInList();assert.ok(!wc.stages.includes(STAGE_LEGEND));
finished[wi]=STAGE_DRESDEN;legendInList();assert.ok(wc.stages.includes(STAGE_LEGEND));markCleared(wi,STAGE_LEGEND);assert.equal(finished[wi],STAGE_DRESDEN);assert.ok(campaignDone(wi));
assert.deepEqual(Object.keys(INTRO_SCENE).map(Number),[STAGE_303A],'only the first mission in the West has a title scene');
// Three castaways: hold the green ring; each pays 500, and they stay reachable before the finale.
state='play';startStage(STAGE_LEGEND);{finale=null;boss=null;paused=false;const sc=scenes1920[stage];sc.ready=true;sc.height=1609;sc.speed=(1609-H)/45;assert.equal(helBoats.length,3);
for(const boat of helBoats){t=0;while(t<44&&!(helBoatY(boat)>200&&helBoatY(boat)<600))t+=.5;assert.ok(t<40,'in reach '+t);player.x=boat.x;player.y=helBoatY(boat);const s=score;background();for(let i=0;i<140;i++)helRescueTick(1/60);assert.ok(boat.saved);assert.equal(score,s+500)}
assert.equal(helSaved,3);sc.ready=false}

// Rockets stop on the hull on the surface only; before the end a hit sends it down, at the end they wear it out.
startStage(STAGE_LEGEND);assert.equal(rocketsOff,false);boss=null;finale=null;uboat.x=300;uboat.y=400;uboat.state='deep';assert.ok(!rocketStop(300,400));uboat.state='up';assert.ok(rocketStop(300,400));
{const s=score;rocketBurst({},300,400);rocketBurst({},300,400);assert.equal(uboat.state,'diving');assert.ok(score>=s+400&&score<s+800,'paid once')}
boss={x:-500,y:0,hp:100,max:100,kind:'final45',phase:'uboat',age:0,reward:1};uboat.hp=UBOAT_HP;uboat.state='up';for(let i=0;i<14;i++)rocketBurst({},300,400);assert.ok(uboat.hp>0);rocketBurst({},300,400);assert.equal(uboat.hp,0);boss=null;
startStage(STAGE_DRESDEN);assert.equal(rocketsOff,true);
