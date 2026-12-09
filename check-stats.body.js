// Assertions for check-stats.cjs; runs inside the game sandbox. Per-stage stats and ground points (stats.js).
credits=1;start();startStage(STAGE_303B);briefing=null;intro=null;invul=999;
assert.equal(stageStats.kills,0);
// kills by type
const f={x:300,y:200,hp:0,group:'gx',d:0};groups.gx={remaining:1,missed:false};foes=[f];downFoe(f);
assert.equal(stageStats.kills,1);assert.equal(statsTypes()[0][1],1);
// a bomb on a column: men down score, five or more is a precise raid
troops=[];trenches=[];while(troops.length<6)troopGroup('infantry',300,400,1.5);const men=troops.length;assert.ok(men>=5,'a column of '+men);
for(const m of troops){m.x=300+Math.random()*10;m.y=400+Math.random()*10}
trenches.push({x:305,y:405,pts:[]});
const s0=score;detonate(300,400,60,false,'bomb');
assert.equal(stageStats.men,men);assert.equal(stageStats.trenches,1);assert.equal(stageStats.precise,1);
assert.equal(score-s0,(men*TROOP_PTS+TRENCH_PTS+PRECISE_PTS)*(double>0?2:1)+400*0,'points for men, trench and the precise raid');
// the same trench does not pay twice
const s1=score;detonate(300,400,60,false,'bomb');assert.equal(score,s1);
// tally: ground rows and the clean-flight bonus; a hit takes it away
let rows=tallyRows();assert.ok(rows.some(r=>/PIECHOTA ×/.test(r[0])));assert.ok(rows.some(r=>/OKOPY ×1/.test(r[0])));assert.ok(rows.some(r=>/CZYSTY LOT/.test(r[0])));
invul=0;shield=0;evade=0;hp=5;hurt();assert.ok(stageStats.hits>0);assert.ok(!tallyRows().some(r=>/CZYSTY LOT/.test(r[0])));
// a new stage starts from zero
startStage(STAGE_LONDYN);assert.equal(stageStats.kills,0);assert.equal(stageStats.men,0);
draw();
// the Sterowanie page lists pickups and points
const page=controlsPage(false),tpage=controlsPage(true);
for(const w of ['STEROWANIE','ZRZUTY NA SPADOCHRONACH','NA POLU WALKI','PUNKTY ZA CELE NAZIEMNE','Tarcza','Okop'])assert.ok(page.includes(w),w);
assert.ok(tpage.includes('Przeciągaj palcem'));
// enemies behind the top bar are marked on its lower edge
{credits=1;start();startStage(1);briefing=null;intro=null;foes=[{x:300,y:20,hp:3},{x:300,y:300,hp:3},{x:100,y:-90,hp:3}];assert.equal(incomingFoes().length,2,'two behind or above the bar');draw()}
