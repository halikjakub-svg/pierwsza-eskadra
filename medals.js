// Medals for outstanding service: real Polish and British decorations of the airmen, each for a feat.
// Ranks (ranks.js) grow with the career's points; medals reward what was done in one flight.
// Awarded in flight with a plate and a bugle, kept in localStorage, shown in a medal case on the
// records pages (computer and phone). Never in practice flights. Loaded after stats.js.
// The drawings are simplified interpretations of each decoration and its ribbon.
const MEDALS_KEY='gunbus1915.medals',CAREER_KEY='gunbus1915.careerKills',KW_KILLS=5,ML_KILLS=100,KW_MAX=4;
const MEDALS=[
  {id:'kw',name:'Krzyż Walecznych',why:'5 zestrzeleń w jednym etapie',max:KW_MAX,
   ribbon:['#b3202f','#f4f0e6',.14],shape:'pattee',metal:['#b98a4e','#6e4e26']},
  {id:'vm',name:'Virtuti Militari · Krzyż Srebrny',why:'cała kampania bez utraty życia',max:1,
   ribbon:['#1d3a6e','#111111',.16],shape:'vm',metal:['#d9dde2','#7c838c']},
  {id:'dfc',name:'Distinguished Flying Cross',why:'cel misji rozbity bez jednego trafienia',max:3,
   ribbon:'diag',shape:'flory',metal:['#e4e6ea','#868b93']},
  {id:'kz',name:'Krzyż Zasługi',why:'wszyscy osłaniani cali: koledzy, Blenheimy, okręty lub stanowiska',max:3,
   ribbon:['#b3202f','#2a4d9b',.12],shape:'rays',metal:['#e7c86b','#8a6a22']},
  {id:'ml',name:'Medal Lotniczy',why:'100 zestrzeleń w całej karierze',max:1,
   ribbon:['#6f8fb3','#f4f0e6',.18],shape:'round',metal:['#d9dde2','#7c838c']}];
const medalById=id=>MEDALS.find(m=>m.id===id);
let medals={},careerKills=0,medalQueue=[],medalShow=null,runClean=null;
try{medals=JSON.parse(localStorage.getItem(MEDALS_KEY)||'{}')||{};careerKills=+localStorage.getItem(CAREER_KEY)||0}catch(e){}
function medalsStore(){try{localStorage.setItem(MEDALS_KEY,JSON.stringify(medals));localStorage.setItem(CAREER_KEY,String(careerKills))}catch(e){}}
const medalCount=id=>medals[id]||0;
function award(id){
  const m=medalById(id);if(!m||medalCount(id)>=m.max)return false;
  medals[id]=medalCount(id)+1;medalsStore();medalQueue.push({id,n:medals[id]});return true;
}
const inPractice=()=>typeof practice!=='undefined'&&practice!==null;

// ---------- the drawings, as SVG: a ribbon above and the decoration hanging from it
function ribbonSvg(m){
  if(m.ribbon==='diag'){let s='<clipPath id="rc"><rect x="14" y="2" width="36" height="22"/></clipPath><g clip-path="url(#rc)"><rect x="14" y="2" width="36" height="22" fill="#f4f0e6"/>';
    for(let i=-4;i<10;i++)s+=`<path d="M${10+i*7} 26 L${22+i*7} 0" stroke="#5b2a86" stroke-width="3.2"/>`;return s+'</g>'}
  const [base,stripe,w]=m.ribbon,sw=36*w;
  return `<rect x="14" y="2" width="36" height="22" fill="${base}"/><rect x="${14+36*.18}" y="2" width="${sw}" height="22" fill="${stripe}"/><rect x="${50-36*.18-sw}" y="2" width="${sw}" height="22" fill="${stripe}"/>`;
}
function bodySvg(m){
  const [hi,lo]=m.metal,g=`<linearGradient id="mg${m.id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${hi}"/><stop offset="1" stop-color="${lo}"/></linearGradient>`,f=`url(#mg${m.id})`;
  const cross=(r,i)=>`M32 ${52-r} L${32+i} ${52-i} L${32+r} 52 L${32+i} ${52+i} L32 ${52+r} L${32-i} ${52+i} L${32-r} 52 L${32-i} ${52-i}Z`;
  const pattee=(r,i,c='')=>`<path d="M${32-i} ${52-r} H${32+i} L${32+3} ${52-4} L${32+r} ${52-i} V${52+i} L${32+4} ${52+3} L${32+i} ${52+r} H${32-i} L${32-3} ${52+4} L${32-r} ${52+i} V${52-i} L${32-4} ${52-3}Z" fill="${c||f}" stroke="${lo}" stroke-width="1"/>`;
  if(m.shape==='round')return g+`<circle cx="32" cy="52" r="15" fill="${f}" stroke="${lo}"/><circle cx="32" cy="52" r="11" fill="none" stroke="${lo}" stroke-width=".8"/><path d="M20 52 Q26 46 32 50 Q38 46 44 52 Q38 50 32 54 Q26 50 20 52Z" fill="${lo}"/>`;
  if(m.shape==='vm')return g+pattee(17,9)+pattee(14,6.5,'#1b1b1b')+`<circle cx="32" cy="52" r="5" fill="${f}"/><path d="M29.5 51 L32 48.5 L34.5 51 L32 55Z" fill="#fff" opacity=".85"/>`;
  if(m.shape==='flory')return g+`<path d="${cross(18,4)}" fill="${f}" stroke="${lo}"/>`+[[32,34],[50,52],[32,70],[14,52]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="3.4" fill="${f}" stroke="${lo}" stroke-width=".8"/>`).join('')+`<circle cx="32" cy="52" r="5.5" fill="${f}" stroke="${lo}"/><path d="M27 52 Q32 47 37 52" fill="none" stroke="${lo}"/>`;
  if(m.shape==='rays')return g+[0,1,2,3].map(k=>`<path d="M32 52 L${32+Math.cos(k*1.5708+.785)*19} ${52+Math.sin(k*1.5708+.785)*19}" stroke="${f}" stroke-width="5" stroke-dasharray="2 1"/>`).join('')+pattee(16,7,'#b3202f')+`<circle cx="32" cy="52" r="5.5" fill="${f}" stroke="${lo}"/>`;
  return g+pattee(17,8)+`<circle cx="32" cy="52" r="4.5" fill="none" stroke="${lo}"/>`;
}
const medalSvg=(m,gray)=>`<svg viewBox="0 0 64 74" xmlns="http://www.w3.org/2000/svg"${gray?' style="filter:grayscale(1) brightness(.45);opacity:.6"':''}>${ribbonSvg(m)}<path d="M28 24 V33 M36 24 V33" stroke="${m.metal[1]}" stroke-width="1.4"/><circle cx="32" cy="33.5" r="2.2" fill="none" stroke="${m.metal[1]}" stroke-width="1.2"/>${bodySvg(m)}</svg>`;
// the same drawings as pictures for the canvas plate
const medalImgs={};
function medalImg(id){
  if(medalImgs[id]!==undefined)return medalImgs[id];
  if(typeof Image==='undefined'){medalImgs[id]=null;return null}
  const im=new Image();im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(medalSvg(medalById(id)));medalImgs[id]=im;return im;
}

// ---------- the rules
const medalsDownFoe=downFoe;
downFoe=function(e){const before=kills;medalsDownFoe(e);
  if(kills>before&&!inPractice()){careerKills++;if(careerKills>=ML_KILLS&&!medalCount('ml'))award('ml');if(careerKills%5===0)medalsStore()}
  if(!inPractice()&&stageStats.kills>=KW_KILLS&&!stageStats.kw){stageStats.kw=true;award('kw')}};
// a campaign run: from the first mission flown from the menu to the last; any life lost spoils it
const medalsStart=start;
start=function(){const before=credits;medalsStart();if(credits<before&&!inPractice())runClean={c:campaignPick,clean:true,first:null}};
const medalsHurt=hurt;
hurt=function(){const h=hp;medalsHurt.apply(this,arguments);if(hp<h&&runClean)runClean.clean=false};
function medalsAtTally(){
  const s=stageStats;if(s.medalsDone||inPractice())return;s.medalsDone=true;
  if(!s.hits&&s.kills)award('dfc');
  const guarded=typeof friends!=='undefined'&&friends.length&&is303()?friends.filter(f=>f.hp>0).length===friends.length
    :typeof guards!=='undefined'&&guards.length&&is42()?guards.filter(g=>g.hp>0).length===guards.length:false;
  if(guarded)award('kz');
}
const medalsUpdate=update;
update=function(dt){
  medalsUpdate(dt);
  if(runClean&&runClean.first===null&&state==='play')runClean.first=stage;
  if(typeof finale!=='undefined'&&finale&&finale.phase==='tally'&&state==='play')medalsAtTally();
  if(runClean&&runClean.clean&&!inPractice()&&state==='scoreentry'&&typeof flightBossCleared!=='undefined'&&flightBossCleared&&CAMPAIGNS[runClean.c]&&runClean.first===CAMPAIGNS[runClean.c].first&&stage===CAMPAIGNS[runClean.c].last){runClean=null;award('vm')}
  if(state==='gameover'||state==='title')runClean=state==='title'?runClean:null;
  if(!medalShow&&medalQueue.length){medalShow=Object.assign(medalQueue.shift(),{t:MEDAL_SHOW});if(typeof bugle==='function')bugle()}
  if(medalShow){medalShow.t-=dt;if(medalShow.t<=0)medalShow=null}
};
// the plate: small, in the top right corner under the HUD, slides in and out; the play stays clear
const MEDAL_SHOW=2.8;
const medalsDraw=draw;
draw=function(){medalsDraw();
  if(!medalShow)return;const m=medalById(medalShow.id),a=clamp(Math.min((MEDAL_SHOW-medalShow.t)/.25,medalShow.t/.3),0,1);
  const w=196,h=54,x=W-8-w+(1-a)*(w+12),y=166;
  ctx.save();ctx.globalAlpha=.25+a*.75;ctx.fillStyle='#0d1a14dd';ctx.fillRect(x,y,w,h);ctx.strokeStyle='#e1bd6d';ctx.lineWidth=1;ctx.strokeRect(x+.5,y+.5,w-1,h-1);
  const im=medalImg(m.id);if(im&&im.complete&&im.naturalWidth)ctx.drawImage(im,x+5,y+4,40,46);
  ctx.textAlign='left';ctx.fillStyle='#a7e0b0';ctx.font='9px monospace';ctx.fillText('MEDAL'+(m.max>1?' ×'+medalShow.n:''),x+52,y+15);
  ctx.fillStyle='#ffe09a';ctx.font='bold 12px Georgia';const name=m.name.split(' · ')[0];ctx.fillText(name.length>22?name.slice(0,21)+'…':name,x+52,y+31);
  ctx.fillStyle='#d9d4c4';ctx.font='9px monospace';ctx.fillText(m.why.length>28?m.why.slice(0,27)+'…':m.why,x+52,y+45);
  ctx.restore();
};

// ---------- the medal case on the records pages
const MEDAL_CSS=`.medals{margin-top:16px;background:#0f1c17cc;border:1px solid #c9a65a44;border-radius:6px;padding:12px 14px;text-align:left}
.medals h5{margin:0 0 4px;font:700 15px 'Roboto Condensed','Arial Narrow',Arial,sans-serif;letter-spacing:.08em;color:#e1bd6d}.medals p.ck{margin:0 0 8px;font-size:13px;color:#a9b5a0}
.medals .mg{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px}
.medals .md{display:flex;gap:8px;align-items:center}.medals .md svg{flex:0 0 58px;width:58px;height:67px}
.medals .md b{display:block;font-size:14px;color:#ffe09a;line-height:1.15}.medals .md.no b{color:#8d9888}.medals .md i{display:block;font-style:normal;font-size:12px;color:#a9b5a0;line-height:1.2}.medals .md em{font-style:normal;color:#e1bd6d}
#mhome .medals{margin:16px 12px 0}#mhome .medals .mg{grid-template-columns:1fr 1fr}`;
if(typeof document!=='undefined'&&document.head){const st=document.createElement('style');st.textContent=MEDAL_CSS;document.head.appendChild(st)}
function medalsHtml(){
  return `<div class="medals" data-sig="${medalsSig()}"><h5>MEDALE ZA WYBITNE ZASŁUGI</h5><p class="ck">Zestrzelenia w całej karierze: <b style="color:#ffe09a">${careerKills}</b></p><div class="mg">${MEDALS.map(m=>{const n=medalCount(m.id);
    return `<div class="md ${n?'':'no'}">${medalSvg(m,!n)}<div><b>${m.name}${n>1?` <em>×${n}</em>`:''}</b><i>${n?'za: ':'zdobądź: '}${m.why}</i></div></div>`}).join('')}</div></div>`;
}
const medalsSig=()=>MEDALS.map(m=>medalCount(m.id)).join('')+':'+careerKills;
function medalsCase(){
  if(typeof document==='undefined'||!document.querySelector)return;
  const spots=[];
  const dh=document.querySelector('#dhome .box');if(dh&&dh.querySelector('.rec'))spots.push(dh);
  const mh=document.querySelector('#mhome .page');if(mh&&mh.querySelector('[data-rec]'))spots.push(mh);
  for(const s of spots){const old=s.querySelector('.medals');if(old&&old.dataset.sig===medalsSig())continue;if(old)old.remove();s.insertAdjacentHTML('beforeend',medalsHtml())}
}
if(typeof setInterval!=='undefined'&&typeof document!=='undefined'&&document.querySelector)setInterval(medalsCase,300);
