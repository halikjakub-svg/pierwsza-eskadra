const fs=require('node:fs');
const source=fs.readFileSync(__dirname+'/check.cjs','utf8');
const setup=source.slice(0,source.indexOf('vm.runInContext(`'));
new Function('require','__dirname',setup+`
vm.runInContext(fs.readFileSync(__dirname+'/victory-flight.js','utf8'),sandbox);
vm.runInContext(\`
coin();const savedScore=score;assert.equal(advanceStage(),true);assert.equal(state,'departure');
arcadeTick(2);draw();assert.equal(stage,1);assert.equal(score,savedScore);
arcadeTick(3.6);assert.equal(stage,2);assert.equal(state,'play');assert.equal(victoryFlight,null);
state='win';arcadeTick(.016);assert.equal(state,'departure');draw();arcadeTick(5.5);assert.equal(state,'scoreentry');
\`,sandbox);
console.log('PASS: victory fly-away, stage progression, score preservation, final score entry');
`)(require,__dirname);
