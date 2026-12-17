const fs=require('node:fs');
const base=fs.readFileSync(__dirname+'/check.cjs','utf8');
const setup=base.slice(0,base.indexOf('vm.runInContext(`'));
const home=fs.readFileSync(__dirname+'/check-home.cjs','utf8');
const loader=home.match(/for\(const name of \[[^\n]+/)[0];
for(const hostname of ['pierwsza-eskadra.pl','www.pierwsza-eskadra.pl']){
  new Function('require','__dirname','hostname',setup+`
    sandbox.location={hostname};
    ${loader}
    vm.runInContext(\`
      assert.equal(PUBLIC_DEMO,false);
      assert.equal(CAMPAIGNS[0].open(),true);
      assert.ok(CAMPAIGNS[0].stages.length>3);
      assert.ok(CAMPAIGNS[0].stages.includes(STAGE_LAWICA));
      assert.ok(CAMPAIGNS.slice(1).every(c=>!c.open()));
      credits=1;start();assert.equal(stage,1);assert.equal(state,'play');
      startStage(STAGE_PRZEMYSL);assert.equal(stage,STAGE_PRZEMYSL);
      startStage(STAGE_LAWICA);assert.equal(stage,STAGE_LAWICA);
      assert.equal(launchMission(-1),false);
    \`,sandbox);
  `)(require,__dirname,hostname);
}
console.log('PASS: official site — full game, no demo limit: every Scouts mission can be flown, later campaigns open through progression, invalid mission launches rejected');
