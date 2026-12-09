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
// The tall phone screen: the flight fills it, the view follows the plane, buttons on the left, drag moves the plane.
globalThis.innerWidth=390;globalThis.innerHeight=844;canvas.style=canvas.style||{};
credits=1;start();briefing=null;invul=999;player.x=500;draw();
assert.equal(VIEW.on,true,'the full-screen view is on in flight');
assert.ok(VIEW.k>1,'planes are drawn larger than on the whole-width view');
const seen=innerWidth/VIEW.k;assert.ok(VIEW.x>0&&VIEW.x<=W-seen+1e-6,'the view slides after the plane');
assert.ok(TOUCH.bomb[0]<VIEW.x+80&&TOUCH.loop[0]===TOUCH.bomb[0]&&TOUCH_ROCKET[0]===TOUCH.bomb[0],'thumb buttons on the left edge');
assert.ok(PAUSE_BTN.x>VIEW.x+seen-60,'pause on the right edge');
const px=player.x,py=player.y;point({type:'pointerdown',pointerId:7,clientX:200,clientY:600});assert.equal(player.x,px,'touching does not jump the plane');
point({type:'pointermove',pointerId:7,clientX:180,clientY:590});assert.ok(player.x<px&&player.y<py,'the plane follows the finger');
state='title';draw();assert.equal(VIEW.on,false);assert.equal(TOUCH.bomb[0],548,'buttons back in place off the phone view');
delete globalThis.innerWidth;delete globalThis.innerHeight;
