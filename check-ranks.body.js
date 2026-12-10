// Assertions for check-ranks.cjs; runs inside the game sandbox. Service points and ranks.
assert.equal(RANKS.length,11);assert.equal(RANKS[0][0],'SZEREGOWY');assert.equal(RANKS[10][0],'PUŁKOWNIK');
for(let i=1;i<RANKS.length;i++)assert.ok(RANKS[i][1]>RANKS[i-1][1],'thresholds rise');
assert.equal(rankOf(0),0);assert.equal(rankOf(99999),0);assert.equal(rankOf(100000),1);assert.equal(rankOf(9e9),10);
// every rank's insignia draws on the canvas and writes as SVG
for(let k=0;k<RANKS.length;k++){drawInsignia(10,10,36,k);assert.match(insigniaSvg(k),/^<svg[^>]*>.*<\/svg>$/)}
assert.equal(insigniaShapes(7).filter(s=>s[0]==='star').length,3,'kapitan: three stars');
assert.equal(insigniaShapes(2).filter(s=>s[0]==='rect').length,3,'plutonowy: three bars');
assert.notEqual(insigniaSvg(1).match(/id="([^"]+)"/)[1],insigniaSvg(1).match(/id="([^"]+)"/)[1],'repeated insignia have independent gradient IDs');
// points from a flight add to the service total; a reset score (continue, new flight) takes nothing away
credits=1;start();briefing=null;invul=999;serviceTotal=90000;serviceSeen=0;promotion=null;score=0;update(1/60);
score=8000;update(1/60);assert.equal(serviceTotal,98000);assert.equal(promotion,null);
score=12000;update(1/60);assert.equal(serviceTotal,102000);assert.ok(promotion&&promotion.k===1,'promoted to kapral');assert.equal(promotedThisFlight,1);
draw();
score=0;update(1/60);assert.equal(serviceTotal,102000,'a score reset takes nothing away');
score=500;update(1/60);assert.equal(serviceTotal,102500);
for(let i=0;i<400;i++){invul=999;foes=[];hazards=[];update(1/60)}assert.equal(promotion,null,'the plate goes away');
assert.equal(rankInfo().name,'KAPRAL');assert.equal(rankInfo().nextName,'PLUTONOWY');assert.ok(rankInfo().part>0&&rankInfo().part<.02);
serviceTotal=9e6;assert.equal(rankInfo().next,null);assert.equal(rankInfo().part,1);
state='title';mapOn=true;draw();
