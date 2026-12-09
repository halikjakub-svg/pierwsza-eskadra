// Assertions for check-mobile.cjs; runs inside the game sandbox. The phone: thumb buttons, pause, KONTYNUUJ.
const calm=()=>{invul=999};
canvas.getBoundingClientRect=()=>({left:0,top:0,width:W,height:H});
const tap=(x,y)=>canvas.onpointerdown({clientX:x,clientY:y,pointerType:'touch',pointerId:1});
mapOn=true;state='title';draw();
// KONTYNUUJ flies the next mission of the chosen campaign, adding the credit itself.
assert.ok(pickCampaign(0));assert.equal(credits,0);assert.equal(goLabel(0),clearedCount(0)?'KONTYNUUJ':'ROZPOCZNIJ KAMPANIĘ');draw();
tap(GO_BTN.x+GO_BTN.w/2,GO_BTN.y+GO_BTN.h/2);assert.equal(state,'play');assert.equal(stage,CAMPAIGNS[0].stages[nextMission(0)]);assert.ok(touchUsed);
// In flight: pause and back, then the thumb buttons.
calm();update(1/60);draw();
tap(PAUSE_BTN.x,PAUSE_BTN.y);assert.equal(paused,true,'the pause button pauses');draw();
tap(300,400);assert.equal(paused,false,'any tap resumes');
const l=loops;tap(...TOUCH.loop);assert.equal(loops,l-1,'UNIK starts a loop');draw();
// After two missions the button moves on to the third; the map link opens the map.
state='title';markCleared(0,CAMPAIGNS[0].stages[1]);assert.equal(nextMission(0),2);assert.equal(goLabel(0),'KONTYNUUJ');draw();
tap(MAP_LINK.x+MAP_LINK.w/2,MAP_LINK.y+10);assert.equal(mapOpen,true);closeCampaignMap();
// A finished campaign starts over from its first mission.
markDone(0);assert.equal(nextMission(0),0);assert.equal(goLabel(0),'ZAGRAJ OD NOWA');draw();
tap(GO_BTN.x+10,GO_BTN.y+10);assert.equal(stage,CAMPAIGNS[0].stages[0]);
