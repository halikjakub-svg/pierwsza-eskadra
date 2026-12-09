'use strict';
// The regular start gesture unlocks sound before launching the isolated stage.
document.querySelector('#start').addEventListener('click',()=>{if(state==='play'&&stage===1&&t<.1)startStage(3)});
document.querySelector('#start').textContent='ZAGRAJ · LWÓW 1920';
document.querySelector('h1').textContent='ANSALDO BALILLA';
statusEl.textContent='Bezpośredni podgląd trzeciej misji';
