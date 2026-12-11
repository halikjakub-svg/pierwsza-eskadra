const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const root=__dirname,base=fs.readFileSync(path.join(root,'check.cjs'),'utf8'),setup=base.slice(0,base.indexOf('vm.runInContext(`'));
const runner=fs.readFileSync(path.join(root,'check-home.cjs'),'utf8');
const loop=runner.match(/for\(const name of [\s\S]*?vm.runInContext\(fs.readFileSync\(__dirname\+'\/'\+name,'utf8'\),sandbox\);/)[0];
const body=`
assert.ok(!asked.some(s=>s.includes('-briefing-')),'mission illustrations do not block startup');
assert.ok(!asked.includes('assets/london-1940-v1.jpg'),'future intro terrain is not loaded on entry');
assert.ok(!asked.includes('assets/warszawa-1939-v1.jpg'),'hidden campaign terrain is not loaded on entry');
const coast=campaignRoutePoints(CAMPAIGNS[1]);
assert.equal(CAMPAIGN_ATLASES['1939'].north,56,'atlas includes the Baltic coast');
for(const n of [STAGE_WESTERPLATTE,STAGE_HEL]){const p=coast[CAMPAIGNS[1].stages.indexOf(n)];assert.ok(p.y>10&&p.y<30,'coastal mission is inside the map, not clipped at the top');}
assert.ok(Math.hypot(coast[2].x-coast[3].x,coast[2].y-coast[3].y)>8,'coastal pins are visually separated');
assert.equal(missionIllustrations[1].ready,false);
missionIllustrations[1].load();missionIllustrations[1].load();
assert.equal(asked.filter(s=>s===missionIllustrationFiles[1]).length,1,'illustration loads once');
assert.equal(missionIllustrations[1].ready,true);
const before=asked.length;const lazy=artSprite('lazy-test.png',true);assert.equal(asked.length,before);
assert.ok(lazy.sprite);assert.ok(lazy.sprite);assert.equal(asked.length,before+1,'lazy sprite loads on first access only');
assert.equal(imageAsset('assets/pzl-p11c-topdown-v1.png').endsWith('.webp'),true);
assert.equal(imageAsset('assets/audio/voice/krakow.mp3'),'assets/audio/voice/krakow.mp3','recorded audio is untouched');
console.log('PASS: startup defers future scenery, lazy images load once, lossless asset URLs preserve audio');
`;
new Function('require','__dirname','body',setup+`
const asked=[];const previousSrc=Object.getOwnPropertyDescriptor(sandbox.Image.prototype,'src');
Object.defineProperty(sandbox.Image.prototype,'src',{set(src){asked.push(src);previousSrc.set.call(this,src)}});
sandbox.asked=asked;
vm.runInContext(fs.readFileSync(__dirname+'/image-assets.js','utf8'),sandbox);
`+loop+`\nvm.runInContext(body,sandbox);`)(require,root,body);
const report=JSON.parse(fs.readFileSync(path.join(root,'art-direction/image-optimization-report.json')));
for(const r of report){const urls=fs.readFileSync(path.join(root,'image-assets.js'),'utf8');assert.ok(urls.includes(r.source));assert.ok(r.visiblePixelsIdentical&&r.optimizedBytes<r.originalBytes)}
