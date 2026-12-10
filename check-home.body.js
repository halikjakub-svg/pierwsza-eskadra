// Assertions for check-home.cjs; runs inside the game sandbox.
assert.equal(GAME_TITLE,'PIERWSZA ESKADRA');assert.equal(CAMPAIGNS[0].name,'ZWIADOWCY');assert.equal(CAMPAIGNS[1].name,'WOJNA OBRONNA');
assert.deepEqual(CAMPAIGNS[0].stages,[1,1.5,2,2.5,3,4,5,6,7]);assert.deepEqual(CAMPAIGNS[1].stages,[STAGE_KRAKOW,STAGE_WARSZAWA,STAGE_RADOMSKO,STAGE_BRZESKO,STAGE_BZURA,STAGE_KRESY]);
for(const c of CAMPAIGNS)for(const s of c.stages)assert.ok(STAGE_INFO[s]&&STAGE_INFO[s].title,'stage info '+s);
assert.equal(campaignOfStage(2.5),0);assert.equal(campaignOfStage(STAGE_WARSZAWA),1);
// The front page draws in every state of the list: closed, open, finished, with and without scores.
unlocked39=false;state='title';draw();unlocked39=true;draw();
assert.ok(pickCampaign(1));assert.equal(records,recordLists[1]);assert.ok(pickCampaign(0));assert.equal(records,recordLists[0]);
// Scores are kept per campaign.
const n0=recordLists[0].length;assert.ok(pickCampaign(1));credits=1;start();assert.equal(stage,STAGE_KRAKOW);score=4321;enterRecord();initials='WAW';saveRecord();
assert.equal(state,'gameover');assert.ok(recordLists[1].some(r=>r.name==='WAW'&&r.score===4321));assert.equal(recordLists[0].length,n0);assert.ok(!recordLists[0].some(r=>r.name==='WAW'));draw();
assert.ok(pickCampaign(0));credits=1;start();assert.equal(stage,1);score=999999;enterRecord();initials='ZWD';saveRecord();
assert.equal(recordLists[0][0].name,'ZWD');assert.ok(!recordLists[1].some(r=>r.name==='ZWD'));assert.ok(recordLists[0].length<=5);draw();
// A campaign is marked finished when its last stage is cleared, not before.
finished[1]=0;credits=1;assert.ok(pickCampaign(1));start();state='win';arcadeTick(0);assert.equal(campaignDone(1),false);
startStage(STAGE_WARSZAWA);state='win';arcadeTick(0);assert.equal(campaignDone(1),false);startStage(STAGE_RADOMSKO);state='win';arcadeTick(0);assert.equal(campaignDone(1),false);startStage(STAGE_BZURA);state='win';arcadeTick(0);assert.equal(campaignDone(1),false);startStage(STAGE_KRESY);state='win';arcadeTick(0);assert.equal(campaignDone(1),true);state='gameover';draw();
// Left and right move along the tiles; a closed one cannot be chosen.
state='title';pickCampaign(0);unlocked39=false;assert.equal(pickCampaign(1),false);assert.equal(campaignPick,0);unlocked39=true;
assert.equal(stageWord(9),'ETAPÓW');assert.equal(stageWord(4),'ETAPY');assert.equal(stageWord(1),'ETAP');
// Practice: one stage flown alone, no high score and no finished mark, back to the title page.
{state='title';pickCampaign(0);stagePick=2;draw();const kept=JSON.stringify(recordLists[0]),doneBefore=finished.slice();credits=1;start();
assert.equal(stage,CAMPAIGNS[0].stages[2],'practice starts on the chosen stage');assert.equal(practice,stage);assert.equal(advanceStage(),false,'practice ends after the stage');
score=12345;state='win';arcadeTick(0);if(practice!==null)enterRecord();assert.equal(state,'gameover');assert.ok(practiceResult&&practiceResult.won&&practiceResult.score===12345);assert.equal(practice,null);
assert.equal(JSON.stringify(recordLists[0]),kept,'no high score from practice');draw();
state='title';stagePick=CAMPAIGNS[0].stages.length-1;credits=1;start();assert.equal(stage,CAMPAIGNS[0].last);finished[0]=0;state='win';arcadeTick(0);assert.equal(campaignDone(0),false,'practice does not finish a campaign');if(practice!==null)enterRecord();finished.splice(0,finished.length,...doneBefore);
state='title';stagePick=1;credits=0;assert.ok(playStage(1));assert.equal(stage,CAMPAIGNS[0].stages[1]);state='play';enterRecord();assert.equal(state,'gameover');assert.equal(practiceResult.won,false);
pickCampaign(1);assert.equal(stagePick,-1,'another campaign clears the choice');state='title';pickCampaign(0);stagePick=-1;credits=1;start();assert.equal(practice,null);assert.equal(stage,1,'without a choice the whole campaign starts');}
// The campaign map: progress per stage, the next mission flies the campaign on, a cleared one is flown again, a locked one nothing.
{mapOn=true;finished[0]=0;state='title';pickCampaign(0);credits=0;arcadeAction();assert.equal(mapOpen,true,'ENTER on the title page opens the map');
assert.equal(mapPick,0);draw();assert.equal(launchMission(3),false,'a locked mission does not fly');assert.equal(mapOpen,true);
assert.equal(clearedCount(0),0);launchMission(0);assert.equal(state,'play');assert.equal(stage,1);assert.equal(practice,null);assert.equal(mapOpen,false);
advanceStage();assert.equal(clearedCount(0),1,'a cleared stage moves the mark on');
state='title';openCampaignMap();assert.equal(mapPick,1,'the map opens on the next mission');draw();
const cr=credits;coin();assert.equal(mapOpen,true,'a coin on the map only adds a credit');assert.equal(credits,cr+1);
launchMission(1);assert.equal(stage,CAMPAIGNS[0].stages[1],'the campaign flies on from the next mission');assert.equal(practice,null);
state='title';openCampaignMap(0);launchMission(0);assert.equal(practice,null,'a cleared mission is flown again as the campaign');assert.equal(stage,1);
state='title';openCampaignMap();closeCampaignMap();assert.equal(mapOpen,false,'back to the title page');
finished[0]=CAMPAIGNS[0].last;state='title';openCampaignMap(8);draw();pickCampaign(1);openCampaignMap();draw();mapOpen=false;mapOn=false;}
// Every mission's life icon uses the flight sprite's crop, including canvas-backed aircraft.
{
  const savedStage=stage,create=document.createElement,source=spriteSources.player;
  let drawn=null,exports=0;
  document.createElement=()=>({getContext:()=>({drawImage:(...args)=>{drawn=args}}),toDataURL:()=> 'data:image/png;base64,life'+(++exports)});
  try{
    for(const campaign of CAMPAIGNS)for(const n of campaign.stages){
      stage=n;const s=currentLifeSprite();assert.ok(s&&s.image,'flight sprite for '+n);
      stage=1;assert.equal(currentLifeSprite(n),s,'menu sprite matches the selected mission '+n);
      assert.equal(stage,1,'preview does not change the active stage');stage=n;
      const aircraft=battles[n-1].player;assert.ok(AIRCRAFT_NOTES[aircraft],'aircraft description for mission '+n);
      assert.ok(AIRCRAFT_NOTES[aircraft].length<=190,'aircraft description stays short');
      const icon=lifeIcon();assert.ok(icon.startsWith('<img src="data:image/png;'),'life thumbnail for '+n);
      const before=exports;assert.equal(lifeIcon(),icon);assert.equal(exports,before,'thumbnail is cached');
    }
    const canvasSprite={image:{},x:12,y:18,w:200,h:100};
    spriteSources.player=()=>[canvasSprite,66];
    assert.ok(lifeIcon().includes('data:image/png;'),'canvas needs no image.src');
    assert.deepEqual(drawn,[canvasSprite.image,12,18,200,100,0,0,76,38],'crop and aspect ratio match the flight sprite');
    spriteSources.player=()=>[null,66];assert.equal(lifeIcon(),D_ICON.life,'fallback while loading');
    spriteSources.player=()=>[canvasSprite,66];assert.ok(lifeIcon().includes('data:image/png;'),'loaded sprite replaces fallback');
  }finally{stage=savedStage;document.createElement=create;spriteSources.player=source}
}
