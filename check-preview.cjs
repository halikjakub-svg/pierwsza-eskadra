const fs=require('node:fs'),vm=require('node:vm');
const base=fs.readFileSync(__dirname+'/check.cjs','utf8');
const setup=base.slice(0,base.indexOf('vm.runInContext(`'));
vm.runInThisContext(setup.replace("const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');",'' )+`
vm.runInContext(fs.readFileSync(__dirname+'/historical-preview.js','utf8'),sandbox);
vm.runInContext(\`coin();invul=999;for(let i=0;i<46*60;i++){invul=999;update(1/60)}assert.ok(boss.previewBattery);assert.equal(boss.aircraft,false);assert.ok(wave<=4);assert.equal(hazards.length,0);draw();const before=boss.hp;detonate(boss.x,boss.y,100,true);assert.ok(boss.hp<before);for(let i=0;i<8;i++)if(boss)detonate(boss.x,boss.y,100,true);assert.equal(boss,null);for(let i=0;i<10*60;i++)update(1/60);assert.equal(state,'win');\`,sandbox);
console.log('PASS: sparse reconnaissance, ground finale, bombing damage and victory');`,{filename:__filename});
