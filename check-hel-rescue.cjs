const fs=require('fs');
const body=`
credits=1;start();startStage(STAGE_HEL);briefing=null;intro=null;practice=null;
scenes1920[stage].ready=true;scenes1920[stage].height=2700;scenes1920[stage].speed=1900/45;
const before=score;
for(const [i,boat] of helBoats.entries()){
 t=[4,18,30][i];player.x=boat.x;player.y=helBoatY(boat);
 assert.ok(player.y>115&&player.y<730);drawHelRescue();
 paused=true;helRescueTick(.2);paused=false;assert.equal(boat.progress,0);
 helRescueTick(1);player.x=300;helRescueTick(1);assert.ok(boat.progress>0&&boat.progress<1);
 player.x=boat.x;for(let f=0;f<145;f++)helRescueTick(1/60);
 assert.equal(helSaved,i+1);assert.equal(score,before+500*(i+1));assert.equal(medalCount('angel'),i===2?1:0);
}
assert.ok(stageStats.flightMedals.includes('angel'));assert.ok(medalSvg(medalById('angel')).includes('circle'));
startStage(STAGE_HEL);assert.equal(helSaved,0);assert.equal(helBoats.length,3);
startStage(STAGE_WESTERPLATTE);assert.equal(helBoats.length,0);
`;
const src=fs.readFileSync('check-medals.cjs','utf8').replace("fs.readFileSync(__dirname+'/check-medals.body.js','utf8')",JSON.stringify(body)).replace(/console.log\('PASS:.*?\);/,"console.log('PASS Hel rescue');");
new Function('require','__dirname',src)(require,__dirname);
