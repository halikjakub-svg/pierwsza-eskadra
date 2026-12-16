const fs=require('node:fs');
let runner=fs.readFileSync(__dirname+'/check-wybrzeze.cjs','utf8');
const body=`
credits=1;start();
function patrol(n,time){startStage(n);briefing=null;intro=null;finale=null;boss=null;foes=[];wave=0;t=time;spawnWave();return {gap:nextWave-t,count:foes.length,hp:foes.map(e=>e.hp)}}
for(const n of defenceStages){
  const first=patrol(n,2),middle=patrol(n,20),late=patrol(n,38);
  assert.ok(first.gap>middle.gap&&middle.gap>late.gap,'progressive waves '+n);
  assert.ok(late.count>0);
  startStage(n);briefing=null;intro=null;finale=null;boss=null;t=20;
  foes=Array.from({length:14},()=>({hp:1,y:200}));spawnWave();assert.equal(foes.length,14,'patrol cap');
}
assert.ok(patrol(STAGE_HEL,20).gap<patrol(STAGE_WESTERPLATTE,20).gap);
for(const n of defenceStages)for(const quick of [false,true]){
  credits=1;start();startStage(n);briefing=null;intro=null;finale=null;boss=null;keys[' ']=false;
  let gap=0,longest=0,first=null;
  for(let i=0;i<2700;i++){
    invul=999;update(1/60);
    assert.ok(patrolLoad()<=14,'patrol load '+n);
    const visible=foes.filter(e=>e.hp>0&&!e.kind&&e.x>=0&&e.x<=600&&e.y>=86&&e.y<=760);
    if(visible.length){first??=t;gap=0}else gap+=1/60;
    longest=Math.max(longest,gap);
    if(quick)for(const e of visible){e.seen??=t;if(t-e.seen>=.8)e.hp=0}
  }
  assert.ok(first&&first<3,'first wave '+n);
  if(n===STAGE_HEL||n===STAGE_WESTERPLATTE)assert.ok(longest<3.1,'coastal gap '+longest);
}
startStage(STAGE_HEL);spawnCoastRaid();let b=boss;b.clock=0;tickCoastRaid(b,.01);let first=foes.find(e=>e.role==='cl');assert.ok(first);const dir=first.dir;foes=[];coastLevel();assert.equal(foes[0].dir,-dir,'Hel changes approach side');
assert.equal(COAST_WARN,1.3,'keep readable incoming warning');assert.equal(WP_WARN,1.7,'keep shell warning');
`;
runner=runner.replace("const body=fs.readFileSync(__dirname+'/check-wybrzeze.body.js','utf8');",'const body='+JSON.stringify(body)+';').replace("'home.js'","'difficulty-1939.js','home.js'").replace("PASS: Westerplatte and Hel 1939 — order, guardhouses, three waves, battleship, ships in port, raid end","PASS: defence pressure, patrol cap, progression across nine stages, coastal gaps and alternating Hel raids");
new Function('require','__dirname',runner)(require,__dirname);

