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
      assert.equal(PUBLIC_DEMO,true);
      assert.deepEqual(CAMPAIGNS[0].stages,[1,STAGE_PRZEMYSL,2]);
      assert.equal(CAMPAIGNS[0].open(),true);
      assert.ok(CAMPAIGNS.slice(1).every(c=>!c.open()));
      credits=1;start();assert.equal(stage,1);assert.equal(state,'play');
      startStage(STAGE_PRZEMYSL);assert.equal(stage,STAGE_PRZEMYSL);
      startStage(2);assert.equal(stage,2);
      startStage(STAGE_LAWICA);assert.equal(stage,2);
      practice=null;assert.equal(advanceStage(),false);
      assert.equal(stage,2);assert.equal(campaignDone(0),true);
      assert.ok(CAMPAIGNS.slice(1).every(c=>!c.open()));
      state='title';assert.equal(playStage(3),false);
      assert.equal(launchMission(3),false);
      assert.equal(launchMission(-1),false);
    \`,sandbox);
  `)(require,__dirname,hostname);
}
console.log('PASS: official demo — three Scouts missions, San ends the run, later campaigns stay locked, invalid mission launches rejected');
