const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const storage=new Map();
const context={localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)},score:10000,stage:1,state:'play',finale:null,stageStats:{kills:12},kills:12,
 startStage(n){this.stage=n},start(){this.score=0;this.state='play'},
 continueTally(){if(!this.finale||this.finale.age<1.6||this.state!=='play')return false;this.score+=this.finale.rows.reduce((s,r)=>s+r[1],0);this.finale=null;return true}};
// Functions are called as globals by the game.
vm.createContext(context);
vm.runInContext('startStage=function(n){stage=n};start=function(){score=0;state="play"};continueTally=function(){if(!finale||finale.age<1.6||state!=="play")return false;score+=finale.rows.reduce((s,r)=>s+r[1],0);finale=null;return true}',context);
vm.runInContext('arcadeAction=function(){if(state==="continue"){score=0;state="play"}}',context);
vm.runInContext(fs.readFileSync('mission-records.js','utf8'),context);
const run=s=>vm.runInContext(s,context);
run('startStage(2);score=12500;finale={phase:"tally",age:0,rows:[["BONUS",500]]};continueTally()');
assert.equal(storage.size,0,'unfinished tally must not save');
run('finale.age=2;continueTally();continueTally()');
let saved=JSON.parse(storage.get('gunbus1915.missionRecords.v1'));
assert.equal(saved[2].score,3000,'exclude carried campaign points, include tally bonus exactly once');
assert.equal(saved[2].kills,12);
run('startStage(2);score+=100;finale={phase:"tally",age:2,rows:[]};continueTally()');
assert.equal(JSON.parse(storage.get('gunbus1915.missionRecords.v1'))[2].score,3000,'keep better previous result');
run('start();startStage(3);score=200;finale={phase:"tally",age:2,rows:[["BONUS",50]]};continueTally()');
assert.equal(JSON.parse(storage.get('gunbus1915.missionRecords.v1'))[3].score,250,'new campaign baseline resets');
// after a continue the score starts from zero: the mission keeps what is scored from there
run('score=90000;startStage(4);score=95000;state="continue";arcadeAction();score+=700;finale={phase:"tally",age:2,rows:[["BONUS",50]]};continueTally()');
assert.equal(JSON.parse(storage.get('gunbus1915.missionRecords.v1'))[4].score,750,'a continue does not turn the mission record into 0');
// the squadron board finds missions whose number the database has rounded to two decimals
{const src=fs.readFileSync('leaderboard.js','utf8'),key=vm.runInNewContext('('+src.match(/const stageKey=(.*);/)[1]+')');
const db={10.125:'10.13',11.375:'11.38',20.375:'20.38',20.625:'20.63',20.8125:'20.81',20.875:'20.88',20.9375:'20.94',20.96875:'20.97',20.984375:'20.98',20.9921875:'20.99',22.875:'22.88',22.9375:'22.94',22.96875:'22.97',22.984375:'22.98',1.5:'1.50',20.25:'20.25'};
for(const [s,v] of Object.entries(db))assert.equal(key(s),key(v),s);assert.equal(new Set(Object.keys(db).map(key)).size,Object.keys(db).length,'no two missions share a key')}
// the campaign ranking: the sum of a pilot's best missions, one row a pilot, an older better flight still counts
{const src=fs.readFileSync('leaderboard.js','utf8').replace(/\r\n/g,'\n'),box={CAMPAIGNS:[{stages:[1,20.625],bonus:[20.9921875]}]};vm.createContext(box);
vm.runInContext(src.slice(src.indexOf('const stageKey'),src.indexOf('// The pilot')),box);
const out=JSON.parse(vm.runInContext(`JSON.stringify(campaignRanking(0,[{name:'OLD',score:900},{name:'ABC',score:50},{name:'ABC',score:40}],[{stage:'1.00',name:'ABC',score:100},{stage:1,name:'ABC',score:70},{stage:20.63,name:'ABC',score:200},{stage:20.99,name:'ABC',score:5},{stage:98,name:'TST',score:9999}]))`,box));
assert.deepEqual(out,[{name:'OLD',score:900},{name:'ABC',score:305}])}
console.log('Mission records: tally, campaign baseline, deduplication and best preservation OK');
