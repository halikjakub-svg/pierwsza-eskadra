'use strict';
// Original schematic scenery inspired by Gorlice geography, not a traced map.
// Tactical targets are fictional arcade placements, not documented positions.
const gorliceBackground=background,gorliceDraw=draw;
plane=function(x,y,enemy=false){ctx.save();ctx.translate(x,y);if(enemy)ctx.rotate(Math.PI);
ellipseDetail(7,12,32,12,'#0004');
function wing(w,yy){ctx.fillStyle=enemy?'#d1c5a1':'#ded0a7';ctx.strokeStyle='#6c5a3c';ctx.lineWidth=.8;ctx.beginPath();ctx.roundRect(-w/2,yy,w,10,3);ctx.fill();ctx.stroke();for(let i=-w/2+4;i<w/2;i+=4){ctx.strokeStyle='#8c795655';ctx.beginPath();ctx.moveTo(i,yy+1);ctx.lineTo(i,yy+9);ctx.stroke()}ctx.strokeStyle='#f9ebc688';ctx.beginPath();ctx.moveTo(-w/2+3,yy+2);ctx.lineTo(w/2-3,yy+2);ctx.stroke()}
wing(53,0);wing(61,-13);ctx.fillStyle=enemy?'#b9aa81':'#aa8051';ctx.strokeStyle='#6c5539';ctx.beginPath();ctx.moveTo(-5,-24);ctx.quadraticCurveTo(-7,-3,-2,31);ctx.lineTo(2,31);ctx.quadraticCurveTo(7,-3,5,-24);ctx.closePath();ctx.fill();ctx.stroke();wing(22,25);ctx.fillStyle='#c2ab7b';ctx.fillRect(-1,23,2,12);
for(const yy of [-5,7]){ellipseDetail(0,yy,3.2,4.4,'#42362b');ellipseDetail(0,yy+1,1.8,2,'#b49a7b')}
ctx.fillStyle='#444b43';ctx.fillRect(-3,-21,6,9);for(let yy=-20;yy<-11;yy+=2){ctx.fillStyle='#a1a392';ctx.fillRect(-3,yy,6,.7)}
ctx.strokeStyle='#504b39';ctx.lineWidth=.7;for(const xx of [-21,21]){ctx.beginPath();ctx.moveTo(xx,-12);ctx.lineTo(xx,8);ctx.moveTo(xx,-11);ctx.lineTo(-xx,7);ctx.stroke()}
ellipseDetail(0,-29,16,2,'#dfc99b44');ctx.strokeStyle='#d9bb83';ctx.lineWidth=1.5;ctx.beginPath();let spin=Math.sin(t*90)*16;ctx.moveTo(-spin,-29);ctx.lineTo(spin,-29);ctx.stroke();ellipseDetail(0,-27,2,2,'#6c634b');
for(const xx of [-23,23]){if(!enemy){ctx.fillStyle='#eee6cd';ctx.fillRect(xx-4.5,-12,9,8);ctx.fillStyle='#292d27';ctx.fillRect(xx-4,-9,8,2.7);ctx.fillRect(xx-1.3,-12,2.7,8)}else{for(const [r,c]of [[4.7,'#eee7cc'],[3.3,'#334d6b'],[1.8,'#a94e42']])ellipseDetail(xx,-8,r,r,c)}}ctx.restore()};
// Village / town / wooded outskirts provide three distinct visual chapters.
background=function(){gorliceBackground();let progress=clamp(t/45,0,1),offset=t*65;
for(let i=0;i<8;i++){let x=i%2?40:550,y=((i*193+offset)%1400)-250;ctx.save();ctx.translate(x,y);ctx.scale(1.7,1);ellipseDetail(0,0,75,125,'#243b2922');ellipseDetail(-12,-14,52,98,'#aab07712');ctx.restore()}
if(progress>.22&&progress<.9){let cityY=900-(t-10)*55;for(let row=0;row<8;row++){for(let col=0;col<5;col++){let x=160+col*38+(row%2)*8,y=cityY+row*46;if(y<-50||y>850)continue;ctx.fillStyle='#28251d55';ctx.fillRect(x+5,y+5,24,32);ctx.fillStyle='#b9aa86';ctx.fillRect(x,y,22,29);ctx.fillStyle=(row+col)%3?'#7c5540':'#66604b';ctx.fillRect(x-2,y+2,26,23);ctx.fillStyle='#3c3028';ctx.fillRect(x+10,y+3,2,21);ctx.fillStyle='#dfc697';ctx.fillRect(x+2,y+26,4,3)}}ctx.strokeStyle='#beac8055';ctx.lineWidth=13;ctx.beginPath();ctx.moveTo(143,cityY-40);ctx.lineTo(143,cityY+390);ctx.stroke()}
ctx.fillStyle='#142019c9';ctx.fillRect(12,86,190,43);ctx.fillStyle='#dbc48c';ctx.font='bold 14px Georgia';ctx.textAlign='left';ctx.fillText(t<14?'ROPICA POLSKA':t<32?'GORLICE · DOLINA ROPY':'KIERUNEK: STRÓŻÓWKA',22,104);ctx.fillStyle='#b3baa6';ctx.font='10px monospace';ctx.fillText('TRASA UMOWNA · 2 V 1915',22,120);
};
draw=function(){gorliceDraw();if(state==='play'&&!paused&&!clearHud()){ctx.fillStyle='#142019';ctx.fillRect(0,0,255,28);ctx.fillStyle='#e0c58a';ctx.font='bold 17px Georgia';ctx.textAlign='left';ctx.fillText('ALBATROS B.I · GORLICE',15,24)}};
statusEl.textContent='Gorlice · 2 maja 1915 · Albatros B.I';
