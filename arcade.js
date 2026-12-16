'use strict';
// One playable stage, simulated coin slot and local arcade high scores.
// Pilot nick for the record list: four letters, Polish ones included (STAŚ).
const NICK_LEN=4,NICK_ABC='AĄBCĆDEĘFGHIJKLŁMNŃOÓPQRSŚTUVWXYZŹŻ';
// Saved records keep old three-letter nicks as well as the new four-letter ones.
const validNick=n=>typeof n==='string'&&n.length>=3&&n.length<=NICK_LEN&&[...n].every(c=>NICK_ABC.includes(c));
let credits=0,continueTime=0,initials='AAAA',letterIndex=0,records=[],recordSaved=false;
try{const saved=JSON.parse(localStorage.getItem('gunbus1915.records')||'[]');if(Array.isArray(saved))records=saved.filter(r=>r&&validNick(r.name)&&Number.isFinite(r.score)&&r.score>=0).slice(0,5)}catch{}
const patrolStart=start,patrolDraw=draw;
start=function(){if(credits<1)return;credits--;patrolStart();hp=3;shield=0;recordSaved=false;document.querySelector('#start').textContent='MONETA +1 · 5';};
function coin(){credits++;sound(1100,.15,'sine',.06);if(state==='continue')arcadeAction();else if(state==='title'||state==='gameover')arcadeAction()}
function arcadeAction(){if(state==='scoreentry'){saveRecord();return}if(state==='continue'){if(credits>0){credits--;score=0;hp=3;player={x:300,y:680};invul=3;shield=0;rapid=0;double=0;ammo=BOMB_START;shots=[];foes=[];hazards=[];dropped=[];pointer=false;keys[' ']=false;state='play';paused=false;label(300,550,'CONTINUE · WYNIK OD ZERA')}return}if(state==='title'||state==='gameover'){if(credits>0)start()}}
document.querySelector('#start').onclick=coin;
hurt=function(){if(invul>0||state!=='play')return;if(shield>0){shield=0;invul=.8;label(player.x,player.y,'TARCZA ZUŻYTA');sound(450,.15,'triangle');return}hp--;burst(player.x,player.y,20);rapid=0;double=0;invul=2.5;if(hp<=0){state='continue';continueTime=10;pointer=false;keys[' ']=false;sound(90,.5,'sawtooth')}else{player.x=300;player.y=680;shots=shots.filter(s=>Math.hypot(s.x-300,s.y-680)>120);label(300,600,'POZOSTAŁE ŻYCIA: '+hp)}};
function enterRecord(){state='scoreentry';initials='A'.repeat(NICK_LEN);letterIndex=0;paused=false;pointer=false}
function saveRecord(){if(recordSaved)return;recordSaved=true;records.push({name:initials,score});records.sort((a,b)=>b.score-a.score);records=records.slice(0,5);try{localStorage.setItem('gunbus1915.records',JSON.stringify(records))}catch{}state='gameover'}
function arcadeTick(dt){if(state==='continue'){continueTime-=dt;if(continueTime<=0){continueTime=0;enterRecord()}}if(state==='win')enterRecord()}
addEventListener('keydown',e=>{if(e.key==='5'&&!e.repeat)coin();if(state!=='scoreentry')return;if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))e.preventDefault();const N=NICK_LEN,K=NICK_ABC.length;if(e.key==='ArrowLeft')letterIndex=(letterIndex+N-1)%N;if(e.key==='ArrowRight')letterIndex=(letterIndex+1)%N;if(e.key==='ArrowUp'||e.key==='ArrowDown'){let c=Math.max(0,NICK_ABC.indexOf(initials[letterIndex]));c=(c+(e.key==='ArrowUp'?1:K-1))%K;initials=initials.slice(0,letterIndex)+NICK_ABC[c]+initials.slice(letterIndex+1)}else if(e.key==='Backspace'){e.preventDefault();letterIndex=(letterIndex+N-1)%N}else if(e.key.length===1&&NICK_ABC.includes(e.key.toLocaleUpperCase('pl'))){initials=initials.slice(0,letterIndex)+e.key.toLocaleUpperCase('pl')+initials.slice(letterIndex+1);letterIndex=(letterIndex+1)%N}});
function centerText(text,y,size=18,color='#e8dfc7'){ctx.textAlign='center';ctx.font=`${size>=30?'bold ':''}${size}px Georgia`;ctx.fillStyle=color;ctx.fillText(text,300,y)}
draw=function(){patrolDraw();if(clearHud())return;ctx.fillStyle='#142019';ctx.fillRect(400,29,200,25);ctx.fillStyle='#e6ce8e';ctx.font='12px monospace';ctx.textAlign='right';ctx.fillText('ŻYCIA '+Math.max(0,hp)+'   KREDYTY '+credits,583,46);
if(state==='play'){ctx.fillStyle='#e6ce8e';ctx.font='11px monospace';ctx.textAlign='left';ctx.fillText('5: MONETA',12,71);return}if(paused)return;
ctx.fillStyle=state==='title'||state==='gameover'?'#0c1713d4':'#101d18';ctx.fillRect(0,57,600,743);
if(state==='continue'){centerText('CONTINUE?',275,44,'#e1bd6d');centerText(String(Math.ceil(continueTime)),365,76,'#f5d992');centerText('5 — WRZUĆ MONETĘ I WRÓĆ DO WALKI',425,17);centerText('Kontynuacja zeruje wynik. Otrzymujesz 3 życia.',462,15);if(credits>0)centerText('ENTER — UŻYJ KREDYTU',500,17);return}
if(state==='scoreentry'){centerText('ZAPISZ WYNIK',220,36,'#e1bd6d');centerText(score.toLocaleString('pl-PL')+' PKT',270,24);for(let i=0;i<NICK_LEN;i++){const x=300+(i-(NICK_LEN-1)/2)*60;ctx.font='bold 54px monospace';ctx.textAlign='center';ctx.fillStyle=i===letterIndex?'#ffe09a':'#74836d';ctx.fillText(initials[i],x,370);if(i===letterIndex){ctx.fillStyle='#e1bd6d';ctx.fillRect(x-18,382,36,3)}}centerText('WPISZ '+NICK_LEN+' LITERY · ENTER: ZAPISZ',445,16);centerText('Możesz też wybierać litery strzałkami.',478,14);return}
centerText(state==='title'?'GORLICE 1915':'GAME OVER',170,42,'#e1bd6d');centerText('1 KREDYT · 3 ŻYCIA · DZIEWIĘĆ ETAPÓW',215,16);centerText('5 — WRZUĆ MONETĘ',270,24,'#ffe09a');if(credits>0)centerText('ENTER — START',305,18);centerText('REKORDY',365,21,'#e1bd6d');if(!records.length)centerText('Twój wynik może być pierwszy.',410,17);records.forEach((r,i)=>centerText(`${i+1}.   ${r.name}     ${String(r.score).padStart(7,'0')}`,410+i*35,21));centerText('WASD / STRZAŁKI · SPACJA: OGIEŃ · B: BOMBA',665,14);centerText('P: PAUZA · M: DŹWIĘK',695,14);centerText('PRÓBA AUTOMATU · MONETY SĄ SYMULOWANE',750,12,'#8e9b84');
};
statusEl.textContent='1 kredyt = 3 życia · boss od 45. sekundy';
hp=3;
const patrolPointer=canvas.onpointerdown;
canvas.onpointerdown=e=>{if(state==='title'||state==='gameover'||state==='continue'){coin();return}patrolPointer(e)};
