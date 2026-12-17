const fs=require('node:fs');
const source=fs.readFileSync(__dirname+'/check.cjs','utf8');
const setup=source.slice(0,source.indexOf('vm.runInContext(`'));
const body=fs.readFileSync(__dirname+'/check-bzura.body.js','utf8');
new Function('require','__dirname','body',setup+`
for(const name of ['lwow-1920.js','railway.js','lwow-finish.js','victory-flight.js','lwow-lux.js','campaign-1920.js','arcade-plus.js','sound-plus.js','wingmen.js','infantry.js','komarow-1920.js','niemen-1920.js','rockets.js','przemysl-1915.js','lawica-1919.js','krakow-1939.js','warszawa-1939.js','radomsko-1939.js','bzura-1939.js','brzesko-1939.js','kresy-1939.js','wybrzeze-1939.js','wizna-1939.js','anglia-1940.js','dyw303.js','west-1942.js','west-1944.js','west-1945.js','east-1942.js','east-1945.js','moskwa-1941.js','czerniakow-1944.js','home.js','clouds.js','briefing.js','campaign-map.js','mobile.js','mobile-home.js','ranks.js','phone-view.js','desktop.js','intro.js','controls.js','stats.js','medals.js'])vm.runInContext(fs.readFileSync(__dirname+'/'+name,'utf8'),sandbox);
vm.runInContext(body,sandbox);
for(const f of Object.values(JSON.parse(vm.runInContext('JSON.stringify(BRIEF_VOICES)',sandbox))).concat(['assets/audio/brief-bed.mp3','assets/audio/brief-bed-1939.mp3']))if(!require('fs').existsSync(require('path').join(__dirname,f)))throw new Error('missing '+f);
console.log('PASS: Bzura 1939 — stage order, side strafers, bridge divers, halting bombs, spans and bonus, crossing ends the fight, briefings');
`)(require,__dirname,body);
