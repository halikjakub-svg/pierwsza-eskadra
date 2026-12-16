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
spawnBoss();assert.equal(boss.kind,'final45');assert.equal(marks45.length,DRESDEN_SETS);
const m=marks45[0];m.y=300;const s0=score;bomb45(m.x,m.y);for(let i=0;i<110;i++)update(1/60);assert.equal(onMark,1);assert.ok(score>=s0+MARK_PTS);
/* B puts the bomb where the sight ahead of the nose lies */{bombs45=[];player.x=300;player.y=600;bombCooldown=0;keys.b=true;calm();update(1/60);keys.b=false;const b=bombs45[0];assert.ok(Math.abs(b.x-player.x)<2&&Math.abs(b.y-(player.y-93))<3,'on the sight '+(b.y-player.y));bombs45=[]}
bomb45(20,700);for(let i=0;i<110;i++)update(1/60);assert.equal(offMark,1);
for(const k of marks45)k.y=900;marks45=[];bombs45=[];calm();update(1/60);update(1/60);assert.equal(boss.phase,'home');
boss.clock=.02;calm();update(1/60);update(1/60);assert.ok(finale&&finale.phase==='tally','home again');assert.ok(finale.rows.some(r=>/ZNACZNIKI/.test(r[0])));draw();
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
