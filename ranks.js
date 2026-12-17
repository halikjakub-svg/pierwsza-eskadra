'use strict';
// Stopnie pilota. Every point won in any flight (campaign, training, a lost flight too) adds to
// the pilot's service total, kept on this device; the total gives a Polish military rank, from
// szeregowy to pułkownik. The first promotions come quickly, the last take a dozen campaigns.
// - In flight, crossing a threshold shows a short "AWANS" plate with the new insignia and a bugle.
// - The menu shows the pilot card: insignia, rank, bar to the next promotion (top-left strip on
//   the computer, top of the campaign card on the phone page).
// - A first run on a device that already has saved records starts from the sum of those records,
//   so a pilot who has flown before is not put back to szeregowy.
// Insignia in the manner of Polish shoulder boards: bars for the lower ranks, a galloon for
// NCOs, stars for officers, one or two bands under the stars for senior officers.
// Loaded after mobile-home.js.
const RANKS=[
  ['SZEREGOWY',0,{}],['KAPRAL',100000,{bars:2}],['PLUTONOWY',250000,{bars:3}],['SIERŻANT',450000,{galon:1,bars:1}],
  ['CHORĄŻY',750000,{edge:1,stars:1,galon:1}],['PODPORUCZNIK',1100000,{edge:1,stars:1}],['PORUCZNIK',1600000,{edge:1,stars:2}],
  ['KAPITAN',2300000,{edge:1,stars:3}],['MAJOR',3200000,{edge:1,bands:1,stars:1}],['PODPUŁKOWNIK',4500000,{edge:1,bands:2,stars:2}],
  ['PUŁKOWNIK',6500000,{edge:1,bands:2,stars:3}]];
const SERVICE_KEY='gunbus1915.service';
let serviceTotal=0,serviceSeen=0,serviceSaved=0,promotion=null,promotedThisFlight=null;
try{const v=localStorage.getItem(SERVICE_KEY);
  if(v!==null)serviceTotal=Math.max(0,+v||0);
  else{serviceTotal=recordLists.reduce((t,l)=>t+l.reduce((a,r)=>a+(r.sum?0:r.score),0),0);localStorage.setItem(SERVICE_KEY,String(serviceTotal))}}catch{}
serviceSaved=serviceTotal;
const rankOf=t=>{let k=0;for(let i=0;i<RANKS.length;i++)if(t>=RANKS[i][1])k=i;return k};
const rankInfo=(t=serviceTotal)=>{const k=rankOf(t),next=RANKS[k+1];return{k,name:RANKS[k][0],from:RANKS[k][1],next:next?next[1]:null,nextName:next?next[0]:null,part:next?(t-RANKS[k][1])/(next[1]-RANKS[k][1]):1}};
const plN=n=>Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g,' ');

// ---------- insignia: one list of shapes, drawn to the canvas or written as SVG (board 24 x 36)
function insigniaShapes(k){
  const r=RANKS[k][2],out=[['board']];
  if(r.edge)out.push(['edge']);
  let y=31;
  for(let i=0;i<(r.bands||0);i++){out.push(['rect',3,y-2,18,2.4]);y-=4}
  if(r.galon){out.push(['rect',3,y-3.5,18,3.5]);y-=6}
  for(let i=0;i<(r.bars||0);i++){out.push(['rect',5,y-2,14,2]);y-=4}
  const n=r.stars||0,pos=n===1?[[12,15]]:n===2?[[12,10],[12,19]]:n===3?[[12,8],[8,17],[16,17]]:[];
  for(const [x,yy] of pos)out.push(['star',x,yy,3.6]);
  out.push(['button',12,4]);
  return out;
}
const starPts=(cx,cy,R)=>{const p=[];for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr=i%2?R*.42:R;p.push([cx+Math.cos(a)*rr,cy+Math.sin(a)*rr])}return p};
function drawInsignia(x,y,h,k){
  const s=h/36;ctx.save();ctx.translate(x,y);ctx.scale(s,s);
  for(const sh of insigniaShapes(k)){
    if(sh[0]==='board'){ctx.fillStyle='#3d4a2c';ctx.beginPath();ctx.moveTo(0,4);ctx.lineTo(12,0);ctx.lineTo(24,4);ctx.lineTo(24,36);ctx.lineTo(0,36);ctx.closePath();ctx.fill();ctx.strokeStyle='#1d2416';ctx.lineWidth=1;ctx.stroke()}
    else if(sh[0]==='edge'){ctx.strokeStyle='#d9b45f';ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(1.3,4.6);ctx.lineTo(12,1.3);ctx.lineTo(22.7,4.6);ctx.lineTo(22.7,34.7);ctx.lineTo(1.3,34.7);ctx.closePath();ctx.stroke()}
    else if(sh[0]==='rect'){ctx.fillStyle='#e7c46e';ctx.fillRect(sh[1],sh[2],sh[3],sh[4])}
    else if(sh[0]==='star'){ctx.fillStyle='#f1d58a';ctx.beginPath();starPts(sh[1],sh[2],sh[3]).forEach(([a,b],i)=>i?ctx.lineTo(a,b):ctx.moveTo(a,b));ctx.closePath();ctx.fill()}
    else if(sh[0]==='button'){ctx.fillStyle='#c9a24f';ctx.beginPath();ctx.arc(sh[1],sh[2]+1,1.8,0,Math.PI*2);ctx.fill()}
  }
  ctx.restore();
}
let insigniaSerial=0;
function insigniaSvg(k){
  const id='rank-'+(++insigniaSerial),f=v=>+v.toFixed(2),parts=insigniaShapes(k).map(sh=>
    sh[0]==='board'?'<path d="M0 4 12 0 24 4V36H0Z" fill="url(#'+id+'-cloth)" stroke="#101b14" stroke-width=".8"/><path d="M2 5.3 12 2 22 5.3V34H2Z" fill="url(#'+id+'-weave)" stroke="#bca56a" stroke-opacity=".4" stroke-width=".45" stroke-dasharray="1.1 1"/>':
    sh[0]==='edge'?'<path d="M1.3 4.6 12 1.3 22.7 4.6V34.7H1.3Z" fill="none" stroke="url(#'+id+'-metal)" stroke-width="1.2"/>':
    sh[0]==='rect'?'<rect x="'+sh[1]+'" y="'+f(sh[2]+.5)+'" width="'+sh[3]+'" height="'+sh[4]+'" fill="#10180f" opacity=".55"/><rect x="'+sh[1]+'" y="'+f(sh[2])+'" width="'+sh[3]+'" height="'+sh[4]+'" rx=".3" fill="url(#'+id+'-metal)" stroke="#f5dda0" stroke-opacity=".35" stroke-width=".25"/>':
    sh[0]==='star'?'<path d="M'+starPts(sh[1],sh[2],sh[3]).map(([a,b])=>f(a)+' '+f(b)).join('L')+'Z" fill="url(#'+id+'-metal)" stroke="#f6dda0" stroke-width=".3"/>':
    '<circle cx="'+sh[1]+'" cy="'+(sh[2]+1)+'" r="1.9" fill="url(#'+id+'-metal)" stroke="#1c2619" stroke-width=".4"/><circle cx="'+sh[1]+'" cy="'+(sh[2]+.7)+'" r=".65" fill="#615333"/>').join('');
  return '<svg viewBox="-2 -2 28 40" aria-hidden="true"><defs><linearGradient id="'+id+'-cloth" x2="1" y2="1"><stop stop-color="#65714b"/><stop offset=".45" stop-color="#3f5036"/><stop offset="1" stop-color="#25382a"/></linearGradient><linearGradient id="'+id+'-metal" x2="0" y2="1"><stop stop-color="#fff0bb"/><stop offset=".45" stop-color="#d9b866"/><stop offset="1" stop-color="#927036"/></linearGradient><pattern id="'+id+'-weave" width="1.5" height="1.5" patternUnits="userSpaceOnUse"><path d="M0 0h1.5M0 0v1.5" stroke="#fff" stroke-opacity=".07" stroke-width=".3"/></pattern></defs>'+parts+'</svg>';
}

// ---------- counting
function serviceStore(force){if(serviceTotal===serviceSaved)return;const now=typeof performance!=='undefined'?performance.now():0;
  if(!force&&now-(serviceStore.t||0)<1500)return;serviceStore.t=now;serviceSaved=serviceTotal;try{localStorage.setItem(SERVICE_KEY,String(serviceTotal))}catch{}}
function bugle(){[[392,0],[523,.16],[659,.32],[784,.48],[659,.72],[784,.86]].forEach(([f,t],i)=>setTimeout(()=>sound(f,i===5?.5:.14,'triangle',.05),t*1000))}
const rankUpdate=update;
update=function(dt){
  rankUpdate(dt);
  if(state==='title'){serviceSeen=score;promotedThisFlight=null}
  if(score>serviceSeen){const before=rankOf(serviceTotal);serviceTotal+=score-serviceSeen;const after=rankOf(serviceTotal);
    if(after>before){promotion={k:after,t:4.5};promotedThisFlight=after;bugle();serviceStore(true)}}
  serviceSeen=score;
  if(promotion){promotion.t-=dt;if(promotion.t<=0)promotion=null}
  serviceStore(state!=='play');
};

// ---------- the promotion plate, over the flight
const rankDraw=draw;
draw=function(){
  rankDraw();if(!promotion)return;
  const p=promotion,a=Math.min(1,(4.5-p.t)*4,p.t*2),y=180-(1-Math.min(1,(4.5-p.t)*3))*30;
  ctx.save();ctx.globalAlpha=a;ctx.fillStyle='#0c1713e8';ctx.fillRect(150,y,300,96);ctx.strokeStyle='#e1bd6d';ctx.lineWidth=2;ctx.strokeRect(151,y+1,298,94);
  drawInsignia(170,y+14,68,p.k);
  ctx.textAlign='left';ctx.font='bold 14px Georgia';ctx.fillStyle='#c9a865';ctx.fillText('AWANS',226,y+34);
  ctx.font='bold 24px Georgia';ctx.fillStyle='#ffe09a';ctx.fillText(RANKS[p.k][0],226,y+64);
  ctx.restore();
};

// ---------- the pilot card on the computer menu (the strip above the title)
const rankMenu=drawCampaignMenu;
drawCampaignMenu=function(){
  rankMenu();if(typeof mapOpen!=='undefined'&&mapOpen)return;
  const r=rankInfo();ctx.save();
  drawInsignia(16,10,38,r.k);
  ctx.textAlign='left';ctx.font='bold 15px Georgia';ctx.fillStyle='#e1bd6d';ctx.fillText(r.name,48,25);
  ctx.fillStyle='#2c3a30';ctx.fillRect(48,34,170,5);ctx.fillStyle='#e1bd6d';ctx.fillRect(48,34,170*r.part,5);
  ctx.font='11px monospace';ctx.fillStyle='#b6c4a6';ctx.fillText(r.next?plN(serviceTotal)+' / '+plN(r.next):plN(serviceTotal)+' · NAJWYŻSZY STOPIEŃ',226,40);
  ctx.restore();
};

// ---------- the pilot card on the phone page
function pilotCardHtml(){
  const r=rankInfo(),up=state==='gameover'&&promotedThisFlight!==null;
  return `<div class="pilot cond"><span class="ins">${insigniaSvg(r.k)}</span><div class="pw"><div class="pn">${up?'<em>AWANS · </em>':''}${r.name}</div>
    <div class="pb"><i style="width:${(r.part*100).toFixed(1)}%"></i></div><div class="pt">${r.next?plN(serviceTotal)+' / '+plN(r.next)+' pkt · dalej: '+r.nextName.toLowerCase():plN(serviceTotal)+' pkt · najwyższy stopień'}</div></div></div>`;
}
if(typeof document!=='undefined'&&document.head&&document.head.appendChild){
  const css=document.createElement('style');css.textContent=`
#mhome .pilot{display:flex;gap:12px;align-items:center;margin:-4px 0 12px;padding-bottom:12px;border-bottom:1px solid #b69a5a55}
#mhome .pilot .ins{width:30px;height:45px;flex:none}#mhome .pilot .pw{flex:1;min-width:0}
#mhome .pilot .pn{font-size:19px;color:#ffe09a;letter-spacing:.05em}#mhome .pilot .pn em{font-style:normal;color:#a7e0b0}
#mhome .pilot .pb{height:6px;border-radius:3px;background:#2c3a30;margin:5px 0 4px;overflow:hidden}#mhome .pilot .pb i{display:block;height:100%;background:linear-gradient(90deg,#c9a24f,#ffe09a)}
#mhome .pilot .pt{font-size:13px;color:#a9b5a0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}`;
  document.head.appendChild(css);
  // put the card at the top of the campaign card whenever the phone page is drawn again
  setInterval(()=>{const card=document.querySelector('#mhome .card');if(!card)return;
    const sig=serviceTotal+'|'+state+'|'+promotedThisFlight,old=card.querySelector('.pilot');
    if(old&&old.dataset.sig===sig)return;
    if(old)old.remove();card.insertAdjacentHTML('afterbegin',pilotCardHtml());card.querySelector('.pilot').dataset.sig=sig},200);
}
