'use strict';
const moraneImage=new Image();let moraneSprite=null,flightBossCleared=false;
moraneImage.onload=()=>{const sheet=document.createElement('canvas');sheet.width=moraneImage.naturalWidth;sheet.height=moraneImage.naturalHeight;const sc=sheet.getContext('2d');sc.drawImage(moraneImage,0,0);
  try{const p=sc.getImageData(0,0,sheet.width,sheet.height).data;let x0=sheet.width,y0=sheet.height,x1=-1,y1=-1;for(let y=0;y<sheet.height;y++)for(let x=0;x<sheet.width;x++)if(p[(y*sheet.width+x)*4+3]>35){x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y)}if(x1<0)throw Error('empty sprite');moraneSprite={image:sheet,x:x0,y:y0,w:x1-x0+1,h:y1-y0+1}}
  catch{moraneSprite={image:moraneImage,x:0,y:0,w:moraneImage.naturalWidth,h:moraneImage.naturalHeight}}
};moraneImage.src='assets/morane-l-topdown-v1.png';
function renderMorane(x,y,width=aircraftPixelSpan('morane-l'),age=t){ctx.save();ctx.translate(x,y);ctx.rotate(Math.PI+Math.sin(age*.75)*.055);
  if(moraneSprite){const s=moraneSprite,h=width*s.h/s.w;ctx.save();ctx.globalAlpha=.22;ctx.filter='brightness(0) blur(2px)';ctx.drawImage(s.image,s.x,s.y,s.w,s.h,-width/2-9,-h/2-12,width,h);ctx.restore();ctx.drawImage(s.image,s.x,s.y,s.w,s.h,-width/2,-h/2,width,h);ctx.strokeStyle='#e7d3a877';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(0,-h/2+2,18,2,0,0,Math.PI*2);ctx.stroke()}
  else{ctx.scale(width/118,width/118);ctx.fillStyle='#b5945d';ctx.beginPath();ctx.moveTo(-8,-33);ctx.lineTo(8,-33);ctx.lineTo(3,36);ctx.lineTo(-3,36);ctx.closePath();ctx.fill();ctx.fillStyle='#ddd0ac';ctx.beginPath();ctx.roundRect(-59,-16,118,20,5);ctx.fill();ctx.fillRect(-21,29,42,10);for(const xx of [-45,45])for(const [r,c]of [[9,'#e5dfc4'],[6,'#355474'],[3,'#a04f41']])ellipseDetail(xx,-6,r,r,c);ellipseDetail(0,6,5,7,'#3c3225');ctx.strokeStyle='#bfa16c';ctx.beginPath();ctx.moveTo(-19,-36);ctx.lineTo(19,-36);ctx.stroke()}
  ctx.restore()}
const groundBatteryRenderer=drawBattery;
drawBattery=function(b){if(!b.aircraft){groundBatteryRenderer(b);return}renderMorane(b.x,b.y,aircraftPixelSpan('morane-l'),b.flightAge||0);drawBossTelegraph(b)};
const flightTick=arcadeTick,flightDraw=draw,flightStart=start;
arcadeTick=function(dt){if(state==='win')flightBossCleared=true;flightTick(dt)};
start=function(){const before=credits;flightStart();if(credits<before)flightBossCleared=false};
draw=function(){flightDraw();if(state==='scoreentry'&&flightBossCleared){ctx.fillStyle='#101d18';ctx.fillRect(60,520,480,100);centerText('KAMPANIA 1915–1920',545,13,'#b6c4a6');centerText('GORLICE · PRZEMYŚL · SAN · ŁAWICA · BRODY · LWÓW · WKRA · KOMARÓW · NIEMEN',577,14,'#e7cc8b');centerText('Dziewięć etapów ukończonych',605,14,'#b6c4a6')}};
