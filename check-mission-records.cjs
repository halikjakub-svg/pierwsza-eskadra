const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const storage=new Map();
const context={localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)},score:10000,stage:1,state:'play',finale:null,stageStats:{kills:12},kills:12,
 startStage(n){this.stage=n},start(){this.score=0;this.state='play'},
 continueTally(){if(!this.finale||this.finale.age<1.6||this.state!=='play')return false;this.score+=this.finale.rows.reduce((s,r)=>s+r[1],0);this.finale=null;return true}};
// Functions are called as globals by the game.
vm.createContext(context);
vm.runInContext('startStage=function(n){stage=n};start=function(){score=0;state="play"};continueTally=function(){if(!finale||finale.age<1.6||state!=="play")return false;score+=finale.rows.reduce((s,r)=>s+r[1],0);finale=null;return true}',context);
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
console.log('Mission records: tally, campaign baseline, deduplication and best preservation OK');
