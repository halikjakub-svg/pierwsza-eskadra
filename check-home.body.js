// Assertions for check-home.cjs; runs inside the game sandbox.
assert.equal(muted,false,'sound starts enabled');assert.equal(musicMuted,false,'music starts enabled');
assert.equal(GAME_TITLE,'PIERWSZA ESKADRA');assert.equal(CAMPAIGNS[0].name,'ZWIADOWCY');assert.equal(CAMPAIGNS[1].name,'WOJNA OBRONNA');
assert.deepEqual(CAMPAIGNS[0].stages,[1,1.5,2,2.5,3,4,5,6,7]);assert.deepEqual(CAMPAIGNS[1].stages,[STAGE_KRAKOW,STAGE_WARSZAWA,STAGE_WESTERPLATTE,STAGE_HEL,STAGE_RADOMSKO,STAGE_BRZESKO,STAGE_WIZNA,STAGE_BZURA,STAGE_KRESY]);
for(const c of CAMPAIGNS)for(const s of c.stages)assert.ok(STAGE_INFO[s]&&STAGE_INFO[s].title,'stage info '+s);
assert.equal(campaignOfStage(2.5),0);assert.equal(campaignOfStage(STAGE_WARSZAWA),1);
{
  const c=CAMPAIGNS[0],p=campaignRoutePoints(c);
  assert.equal(p.length,9);assert.ok(p.every(v=>v.geo&&v.x>0&&v.x<100&&v.y>0&&v.y<100));
  assert.ok(p[3].x<p[6].x&&p[6].x<p[8].x,'Ławica west of Wkra, Wkra west of Niemen');
  assert.ok(p[8].y<p[6].y&&p[6].y<p[0].y,'north-up geography: Niemen, Wkra, Gorlice');
  assert.ok(p[4].x>p[5].x,'Brody east of Lwów');
  assert.ok(Math.abs(p[0].x-51.3333333333)<1e-6&&Math.abs(p[0].y-82.1538461538)<1e-6,'Gorlice aligns with the atlas guide');
  for(let i=0;i<p.length;i++)for(let j=i+1;j<p.length;j++)assert.ok(Math.abs(p[i].lx-p[j].lx)>16||Math.abs(p[i].ly-p[j].ly)>6,'atlas label centers are separated');
  for(const c of CAMPAIGNS){const pts=campaignRoutePoints(c);assert.equal(pts.length,c.stages.length);assert.ok(pts.every(p=>p.x>0&&p.x<100&&p.y>0&&p.y<100),'all campaign pins are on the map');}
  const west=campaignRoutePoints(CAMPAIGNS[2]);
  assert.equal(west[4].anchorX,81,'Tunisia is a separate inset, not a fictional place in Europe');
  assert.ok(west[8].anchorX>west[9].anchorX,'Warsaw east of Dresden');
  assert.deepEqual(campaignRoutePoints({id:'future',stages:[1,2]}),routePoints(2),'unconfigured campaigns retain their fallback layout');
}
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
// Muting must stop a radio call immediately, without waiting for another animation frame.
{
  const savedRadio=radioPlayer,savedBed=briefSound.bed,savedVoice=briefSound.voice;
  const media=()=>({paused:false,pause(){this.paused=true}}),radio=media(),bed=media(),voice=media();
  radioPlayer=radio;briefSound.bed=bed;briefSound.voice=voice;
  setGameMuted(true);
  assert.ok(muted&&radio.paused&&bed.paused&&voice.paused,'mute stops radio, briefing and voice immediately');
  setGameMuted(false);assert.equal(muted,false);
  radioPlayer=savedRadio;briefSound.bed=savedBed;briefSound.voice=savedVoice;
}
// Briefing music obeys the music switch and a finished bed must not restart each frame.
{
  const savedBrief=briefing,savedMusic=musicMuted,savedState=state,savedPaused=paused;
  const savedBeds=briefSound.beds,savedBed=briefSound.bed,savedFor=briefSound.bedFor;
  let plays=0;globalThis.Audio=class{constructor(){this.paused=true;this.ended=false}pause(){this.paused=true}play(){plays++;this.paused=false;return Promise.resolve()}};
  briefSound.beds={};briefSound.bed=null;briefSound.bedFor=null;
  state='play';paused=false;briefing={n:1,age:0,page:0};musicMuted=true;tickBriefSound(.1);
  assert.equal(plays,0,'disabled music stays silent during briefing');
  musicMuted=false;tickBriefSound(.1);const bed=briefSound.bed;
  assert.equal(plays,1);assert.equal(bed.loop,false,'briefing bed is not looped');
  bed.paused=bed.ended=true;tickBriefSound(.1);assert.equal(plays,1,'ended bed stays ended');
  toggleWarMusic();assert.ok(musicMuted&&bed.paused,'music toggle stops briefing bed');
  delete globalThis.Audio;briefing=savedBrief;musicMuted=savedMusic;state=savedState;paused=savedPaused;
  briefSound.beds=savedBeds;briefSound.bed=savedBed;briefSound.bedFor=savedFor;
}
// Finish the actual San boss, tally and fly-away, rather than calling advanceStage directly.
{
  practice=null;state='play';paused=false;briefing=null;finale=null;victoryFlight=null;
  startStage(2);briefing=null;t=46;spawnBoss();boss.engines.forEach(e=>e.hp=0);
  update(0);assert.ok(finale,'San boss starts its finale');
  for(let n=0;n<20*60;n++){invul=999;arcadeTick(1/60);if(state==='play'&&!paused)update(1/60);draw()}
  assert.equal(stage,STAGE_LAWICA,'full San finale reaches Ławica');
  assert.equal(state,'play');
}
// Every mission's life icon uses the flight sprite's crop, including canvas-backed aircraft.
{
  practice=null;paused=false;briefing=null;state='play';victoryFlight=null;startStage(STAGE_LWOW);briefing=null;
  finale={phase:'tally',age:0,rows:[['ŻYCIA ×3',3000]]};
  // Deliberately invalid combat data must never be processed after the mission has ended.
  foes=[{hp:1,group:'removed',x:player.x,y:player.y}];shots=[{x:NaN,y:NaN}];
  const before=score;
  for(let n=0;n<13*60;n++){arcadeTick(1/60);if(state==='play'&&!paused)update(1/60);draw()}
  assert.equal(stage,STAGE_WKRA,'Lwów tally, departure and next stage complete');
  assert.equal(score,before+3000,'tally bonus is awarded exactly once');
  assert.equal(state,'play');assert.equal(victoryFlight,null);
}
{
  practice=null;state='play';paused=true;briefing=null;victoryFlight=null;startStage(2);briefing=null;
  finale={phase:'tally',age:3,rows:[['ŻYCIA ×3',3000]]};const before=score;
  assert.ok(continueTally(),'continue also works after focus loss paused the tally');
  assert.equal(paused,false);assert.equal(state,'departure');assert.equal(score,before+3000);
  assert.equal(continueTally(),false);assert.equal(score,before+3000,'repeated input cannot award the tally twice');
  arcadeTick(5.6);assert.equal(stage,STAGE_LAWICA);
}
{
  const savedUpdate=update,savedDraw=draw,savedTick=arcadeTick,savedRaf=requestAnimationFrame,savedError=console.error;
  let scheduled=0,errors=0,draws=0;
  try{
    state='play';paused=false;arcadeTick=()=>{};update=()=>{throw Error('test frame failure')};draw=()=>draws++;
    requestAnimationFrame=()=>scheduled++;console.error=()=>errors++;
    frame(1000);assert.equal(scheduled,1,'an exception cannot stop scheduling frames');assert.equal(errors,1);
    update=()=>{};frame(1016);assert.equal(scheduled,2);assert.equal(draws,1,'the next frame works again');
  }finally{update=savedUpdate;draw=savedDraw;arcadeTick=savedTick;requestAnimationFrame=savedRaf;console.error=savedError;frame.lastError=null}
}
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
    assert.deepEqual(drawn,[canvasSprite.image,12,18,200,100,0,0,128,64],'crop and aspect ratio match the flight sprite');
    spriteSources.player=()=>[null,66];assert.equal(lifeIcon(),D_ICON.life,'fallback while loading');
    spriteSources.player=()=>[canvasSprite,66];assert.ok(lifeIcon().includes('data:image/png;'),'loaded sprite replaces fallback');
  }finally{stage=savedStage;document.createElement=create;spriteSources.player=source}
}
