coin();startStage(1);
// Pickup: the beep is replaced by the magazine clack.
const c0=soundPlus.clicks;item(player.x,player.y-10,'ammo');invul=999;update(1/60);assert.equal(soundPlus.clicks,c0+1,'pickup clacks');
sound(440,.1,'square',.02);assert.equal(soundPlus.clicks,c0+1);
// A bomb gives exactly one heavy report, even when the blast is doubled.
const b0=soundPlus.bombs;detonate(300,400,60,false,'bomb');assert.equal(soundPlus.bombs,b0+1);assert.equal(soundPlus.inBomb,false);
ground.push({x:200,y:300,hp:1,kind:'mg',fire:9});detonate(200,300,60,false,'bomb');assert.equal(soundPlus.bombs,b0+2,'direct hit still one report');
detonate(300,400,60,false,'shell');burst(100,100,20);assert.equal(soundPlus.bombs,b0+2,'other blasts keep the old sound');
// Aircraft kills get their own layer; balloons do not.
const k0=soundPlus.airKills;downFoe({x:300,y:200,hp:0,speed:80});assert.equal(soundPlus.airKills,k0+1);
downFoe({x:300,y:200,hp:0,kind:'balloon'});assert.equal(soundPlus.airKills,k0+1);
foes.push({x:300,y:300,hp:2,age:0,fire:9,speed:60});assert.equal(engineSources().length>=1,true);
for(let i=0;i<120;i++){invul=999;update(1/60);arcadeTick(1/60)}draw();
// Throttle: the engine state follows the stick with a lag, up and down.
keys.w=true;for(let i=0;i<30;i++)arcadeTick(1/60);assert.ok(soundPlus.throttle>.9,'throttle opens');
keys.w=false;keys.s=true;arcadeTick(1/60);assert.ok(soundPlus.throttle>.5,'engine lags behind the stick');for(let i=0;i<90;i++)arcadeTick(1/60);assert.ok(soundPlus.throttle<-.9);keys.s=false;
