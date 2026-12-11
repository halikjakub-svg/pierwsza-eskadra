// Assertions for check-medals.cjs; runs inside the game sandbox. medals.js.
medals={};careerKills=0;medalQueue=[];
const kill=()=>{const f={x:300,y:200,hp:0,group:'gm',d:0};groups.gm={remaining:1,missed:false};foes=[f];downFoe(f)};
credits=1;start();startStage(STAGE_DIEPPE);briefing=null;intro=null;invul=999;
for(let i=0;i<KW_KILLS-1;i++)kill();assert.equal(medalCount('kw'),0);kill();assert.equal(medalCount('kw'),1,'twenty in a stage');kill();assert.equal(medalCount('kw'),1,'once per stage');
// the plate shows and goes
update(1/60);assert.ok(medalShow&&medalShow.id==='kw');draw();for(let i=0;i<4*60;i++)update(1/60);assert.equal(medalShow,null);
// tally with no hit and all ships whole: DFC and Krzyż Zasługi
finale={phase:'tally',age:0,rows:[]};update(1/60);assert.equal(medalCount('dfc'),1);assert.equal(medalCount('kz'),1);
update(1/60);assert.equal(medalCount('dfc'),1,'once per stage');finale=null;
// a hit spoils the DFC on the next stage
startStage(STAGE_TUNIS);briefing=null;intro=null;kill();invul=0;shield=0;evade=0;hp=5;hurt();finale={phase:'tally',age:0,rows:[]};update(1/60);assert.equal(medalCount('dfc'),1);finale=null;
// a clean stage with too few kills earns no DFC
{const n=medalCount('dfc');startStage(STAGE_DIEPPE);briefing=null;intro=null;for(let i=0;i<DFC_KILLS-1;i++)kill();finale={phase:'tally',age:0,rows:[]};update(1/60);assert.equal(medalCount('dfc'),n,'DFC needs enough kills');finale=null}
// the career medal
careerKills=ML_KILLS-1;kill();assert.equal(medalCount('ml'),1);
// nothing in practice
const kw=medalCount('kw');practice=STAGE_TUNIS;startStage(STAGE_TUNIS);for(let i=0;i<6;i++)kill();assert.equal(medalCount('kw'),kw,'no medals in practice');practice=null;
// Virtuti Militari: a whole campaign from its first mission without losing a life
runClean={c:2,clean:true,first:CAMPAIGNS[2].first};stage=CAMPAIGNS[2].last;flightBossCleared=true;state='scoreentry';update(1/60);assert.equal(medalCount('vm'),1);
runClean={c:2,clean:false,first:CAMPAIGNS[2].first};update(1/60);assert.equal(medalCount('vm'),1);
// limits and the case
for(let i=0;i<9;i++)award('kw');assert.equal(medalCount('kw'),KW_MAX);
const h=medalsHtml();for(const m of MEDALS)assert.ok(h.includes(m.name.split(' · ')[0]),m.name);
