const fs=require('node:fs');
const source=fs.readFileSync(__dirname+'/check.cjs','utf8');
const setup=source.slice(0,source.indexOf('vm.runInContext(`'));
new Function('require','__dirname',setup+`
for(const name of ['lwow-1920.js','railway.js','lwow-finish.js'])vm.runInContext(fs.readFileSync(__dirname+'/'+name,'utf8'),sandbox);
vm.runInContext(\`
coin();startStage(3);assert.equal(supplyTrain,null);for(let i=0;i<8*60;i++){invul=999;update(1/60)}assert.ok(supplyTrain);assert.equal(supplyTrain.cars.length,5);const y=supplyTrain.y;update(.1);assert.ok(supplyTrain.y>y);draw();
const points=score;detonate(494.5,supplyTrain.y,25);assert.equal(supplyTrain.stopped,true);assert.ok(supplyTrain.cars[0].dead);assert.ok(score>=points+1200);const once=score;detonate(494.5,supplyTrain.y,25);assert.equal(score,once);
for(let i=0;i<23*60;i++){invul=999;update(1/60)}assert.ok(supplyTrain);assert.equal(supplyTrain.stopped,false);assert.ok(railSteam.length<=24);startStage(2);assert.equal(supplyTrain,null);startStage(3);assert.equal(nextTrainAt,7);
\`,sandbox);
console.log('PASS: scheduled trains, movement, bombing, no duplicate rewards, second train and stage reset');
`)(require,__dirname);
