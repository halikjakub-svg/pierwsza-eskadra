const fs=require('node:fs');
const base=fs.readFileSync(__dirname+'/check.cjs','utf8');
// preview.html loads its own short list of scripts (no campaign layer), so the check loads exactly those
const page=[...fs.readFileSync(__dirname+'/preview.html','utf8').matchAll(/<script src="([^"?]+)/g)].map(m=>m[1]);
const setup=base.slice(0,base.indexOf('vm.runInContext(`')).replace(/for\(const file of \[[^\]]*\]\)/,'for(const file of '+JSON.stringify(page)+')');
new Function('require','__dirname',setup+`
vm.runInContext(\`coin();invul=999;for(let i=0;i<46*60;i++){invul=999;update(1/60)}assert.ok(boss.previewBattery);assert.equal(boss.aircraft,false);assert.ok(wave<=4);assert.equal(hazards.length,0);draw();const before=boss.hp;detonate(boss.x,boss.y,100,true);assert.ok(boss.hp<before);for(let i=0;i<8;i++)if(boss)detonate(boss.x,boss.y,100,true);assert.equal(boss,null);for(let i=0;i<10*60;i++)update(1/60);assert.equal(state,'win');\`,sandbox);
console.log('PASS: sparse reconnaissance, ground finale, bombing damage and victory');
`)(require,__dirname);
