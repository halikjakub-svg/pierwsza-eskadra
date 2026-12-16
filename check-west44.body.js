// Assertions for check-west44.cjs; runs inside the game sandbox. west-1944.js.
const calm=()=>{invul=999;hp=5};
const go=n=>{finale=null;boss=null;credits=1;start();startStage(n);briefing=null;intro=null;calm();foes=[];shots=[]};
assert.deepEqual([STAGE_NORM,STAGE_V1,STAGE_FAL,STAGE_WAW44].map(nextStageId),[STAGE_V1,STAGE_FAL,STAGE_WAW44,nextStageId(STAGE_WAW44)]);
assert.equal(nextStageId(STAGE_TUNIS),STAGE_NORM);assert.equal(CAMPAIGNS.find(c=>c.id==='1940').last,STAGE_DRESDEN);
for(const s of [STAGE_NORM,STAGE_V1,STAGE_FAL,STAGE_WAW44])assert.ok(BRIEFS[s]&&GOALS[s]&&SITS[s]&&BRIEF_VOICES[s]&&STAGE_INFO[s]&&THEATRES[BRIEFS[s].map]&&MISSION_AT[s],'briefing for '+s);
// --- Normandia
go(STAGE_NORM);assert.equal(currentBattle.player,'mustang-iii');
spawnColumn44(NORM_ROADS[0],2,['truck','tank']);const [tr,tk]=vehicles;tr.y=300;tk.y=330;
bullets=[{x:tr.x,y:tr.y+5}];update(1/60);assert.ok(tr.dead,'guns kill a truck');
bullets=[{x:tk.x,y:tk.y+5}];update(1/60);assert.ok(!tk.dead&&warnedArmour,'guns do not kill a tank');
detonate(tk.x,tk.y,60);assert.ok(tk.dead,'a bomb kills a tank');
spawnColumn44(NORM_ROADS[1],1,['truck']);vehicles[vehicles.length-1].y=799.9;const dbg=0;update(1/60);update(1/60);assert.equal(reached,1,'one got through '+JSON.stringify(dbg)+vehicles.length);
spawnBoss();assert.equal(boss.kind,'final44');assert.ok(vehicles.filter(v=>v.final44).length===12);
for(const v of vehicles)v.dead=true;vehicles=[];update(1/60);assert.ok(finale&&finale.phase==='tally');draw();
// --- V-1
go(STAGE_V1);const v=spawnV1(300);v.y=300;player.x=300;player.y=340;v.hp=1;bullets=[{x:300,y:310}];const h0=stageStats.hits;invul=0;shield=0;evade=0;update(1/60);
assert.equal(v1s.shot,1);assert.ok(stageStats.hits>h0,'shot from close, the blast hurts');calm();
const w=spawnV1(300);w.y=500;w.vy=0;w.drift=0;player.x=340;player.y=500;for(let i=0;i<40;i++){w.y=500;player.x=340;player.y=500;update(1/60)}
assert.equal(v1s.tipped,1,'tipped with a wing');
const l=spawnV1(200);l.y=829;l.balloonTried=true;update(1/60);update(1/60);assert.equal(v1s.london,1,'one reached London');
foes=[];spawnBoss();assert.equal(boss.name,'SALWA V-1');for(let i=0;i<60*30&&boss;i++){calm();for(const e of foes)if(e.salvo){e.hp=0;e.y=-999}update(1/60)}
assert.ok(finale&&finale.rows.some(r=>/LONDYN/.test(r[0])));draw();
// --- Falaise
go(STAGE_FAL);assert.ok(hill44&&hill44.hp===HILL.hp);
addVehicle('tank',HILL.x,HILL.y-90,0,0,{assault:true,speed:30,stopAt:96});for(let i=0;i<60*3;i++){calm();update(1/60)}assert.ok(hill44.hp<HILL.hp,'the hill takes fire');
vehicles=[];spawnBoss();const tg=vehicles.find(x=>x.kind==='tiger');detonate(tg.x,tg.y,60);assert.ok(!tg.dead&&tg.hp===1,'a Tiger takes two bombs');detonate(tg.x,tg.y,60);assert.ok(tg.dead);
for(const x of vehicles)x.dead=true;vehicles=[];update(1/60);assert.ok(finale&&finale.rows.some(r=>/MACZUGA UTRZYMANA/.test(r[0])));draw();
// --- Warszawa
go(STAGE_WAW44);assert.equal(currentBattle.player,'halifax');assert.equal(ammo,18);
// signs are in sight from the first second, and each can be reached from the one before
update(1/60);assert.ok(zones.some(z=>z.y>240&&z.y<600),'a sign at once');
for(let i=0;i<40*60;i++){calm();foes=[];beams=[];update(1/60)}assert.ok(t<46);
go(STAGE_WAW44);zones=[];zoneAhead=-1e6;player.x=300;player.y=560;
const sign=(x,y)=>{const z={x,y,hit:false,final:false,age:0};zones.push(z);return z},press=()=>{bombCooldown=0;keys.b=true;calm();update(1/60);keys.b=false},wait=n=>{for(let i=0;i<n;i++){calm();foes=[];beams=[];update(1/60)}};
// what the sight lies on is what is hit, while the ground moves and the aircraft flies on
const z1=sign(300,sight44().y),a0=ammo,s0=score;press();assert.equal(containers.length,1,'B drops a container');assert.equal(ammo,a0-1);player.x=120;wait(100);
assert.equal(delivered,1,'delivered on the signal');assert.ok(z1.hit&&score>=s0+ZONE_PTS+BULL_PTS,'on the cross itself');
// a second in a row pays a streak; under the aircraft is not where it falls; a miss ends the streak
player.x=300;player.y=560;sign(330,sight44().y);const s1=score;press();wait(100);assert.equal(delivered,2);assert.ok(score>=s1+ZONE_PTS+STREAK_PTS&&score<s1+ZONE_PTS+BULL_PTS);
player.x=300;player.y=560;sign(300,560);press();wait(100);assert.equal(lost44,1,'a miss falls to the Germans');assert.equal(dropStreak,0);
drawSight44();zones=[];containers=[];
// the Halifax answers slowly
player.x=300;player.y=500;keys.d=true;update(.1);keys.d=false;assert.ok(player.x-300<24,'heavy: '+(player.x-300));
// held in a searchlight: flak bursts come
beams=[{x:player.x,y:820,base:-Math.PI/2,a:-Math.PI/2,swing:0,speed:0,phase:0,len:760}];flak44=[];for(let i=0;i<60*3;i++){calm();beams[0].x=player.x;beams[0].base=-Math.PI/2;update(1/60)}
assert.ok(caught>.7||flak44.length>0,'searchlight brings flak');beams=[];
// a night fighter from behind really arrives (it used to be dropped below the screen at once)
{foes=[];beams=[];player.y=560;const n=spawnNightFighter();for(let i=0;i<90;i++){calm();beams=[];n.hp=5;update(1/60)}assert.ok(foes.includes(n)&&n.y<760,'on the tail '+n.y);foes=[]}
// the tail gunner fires on a night fighter behind
const nf=spawnNightFighter();nf.y=player.y+120;nf.x=player.x;let hits=0;for(let i=0;i<60*4&&nf.hp>0;i++){calm();nf.y=player.y+120;nf.x=player.x;nf.age=0;update(1/60)}
assert.ok(nf.hp<5,'tail gunner hits');
foes=[];zones=[];containers=[];spawnBoss();let most=0,lit=0;for(let i=0;i<60*90&&boss;i++){calm();foes=[];const live=zones.filter(z=>z.final&&zoneLive(z));most=Math.max(most,live.length);for(const z of live)if(z.age>1&&boss.sent!==2){z.hit=true;z.cheer=0;lit++}if(i%30===0)draw();update(1/60)}
assert.equal(most,1,'one sign at a time');assert.equal(lit,WAW_FINAL-1,'the one left alone burnt out');
assert.ok(finale&&finale.rows.some(r=>/ZASOBNIKI DLA POWSTAŃCÓW/.test(r[0])));draw();
// intros draw
assert.deepEqual(Object.keys(INTRO_SCENE).map(Number),[STAGE_303A],'only the first mission in the West has a title scene');
// Rockets: two hits for a tank, six for a Tiger, one for a lorry, the same with a boss up.
for(const withBoss of [false,true]){state='play';startStage(STAGE_FAL);finale=null;boss=withBoss?{x:-500,y:0,hp:100,max:100,kind:'final44',total:4,age:0}:null;
  for(const [kind,n] of [['truck',1],['tank',2],['tiger',6]]){vehicles=[];const v=addVehicle(kind,300,400,0,0);for(let i=1;i<=n;i++){assert.ok(!v.dead,kind+' hit '+i);rocketBurst({x:300,y:400},300,400)}assert.ok(v.dead,kind+' after '+n)}}
boss=null;startStage(STAGE_WAW44);assert.equal(rocketsOff,true);
