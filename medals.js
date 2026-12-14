// Medals for outstanding service: real Polish and British decorations of the airmen, each for a feat.
// Ranks (ranks.js) grow with the career's points; medals reward what was done in one flight.
// Awarded in flight with a plate and a bugle, kept in localStorage, shown in a medal case on the
// records pages (computer and phone). Never in practice flights. Loaded after stats.js.
// The drawings follow each decoration and its ribbon: raised rims, polished metal, enamel, eagle, monograms.
const MEDALS_KEY='gunbus1915.medals',CAREER_KEY='gunbus1915.careerKills',KW_KILLS=20,DFC_KILLS=10,ML_KILLS=500,KW_MAX=4;
const MEDALS=[
  {id:'angel',name:'Anioł przestworzy',why:'uratuj wszystkich trzech rozbitków w jednym locie nad Helem',max:1,
   ribbon:['#146451','#fff1ca',.18],shape:'rescue',metal:['#ffe099','#97662a']},
  {id:'kw',name:'Krzyż Walecznych',why:KW_KILLS+' zestrzeleń w jednym etapie',max:KW_MAX,
   ribbon:['#b3202f','#f4f0e6',.14],shape:'pattee',metal:['#b98a4e','#6e4e26']},
  {id:'vm',name:'Virtuti Militari · Krzyż Srebrny',why:'cała kampania bez utraty życia',max:1,
   ribbon:['#1d3a6e','#111111',.16],shape:'vm',metal:['#d9dde2','#7c838c']},
  {id:'dfc',name:'Distinguished Flying Cross',why:'cel misji rozbity bez jednego trafienia, co najmniej '+DFC_KILLS+' zestrzeleń',max:3,
   ribbon:'diag',shape:'flory',metal:['#e4e6ea','#868b93']},
  {id:'kz',name:'Krzyż Zasługi',why:'wszyscy osłaniani cali: koledzy, Blenheimy, okręty lub stanowiska',max:3,
   ribbon:['#b3202f','#2a4d9b',.12],shape:'rays',metal:['#e7c86b','#8a6a22']},
  {id:'ml',name:'Medal Lotniczy',why:ML_KILLS+' zestrzeleń w całej karierze',max:1,
   ribbon:['#6f8fb3','#f4f0e6',.18],shape:'round',metal:['#d9dde2','#7c838c']}];
const medalById=id=>MEDALS.find(m=>m.id===id);
let medals={},careerKills=0,medalQueue=[],medalShow=null,runClean=null;
try{medals=JSON.parse(localStorage.getItem(MEDALS_KEY)||'{}')||{};careerKills=+localStorage.getItem(CAREER_KEY)||0}catch(e){}
function medalsStore(){try{localStorage.setItem(MEDALS_KEY,JSON.stringify(medals));localStorage.setItem(CAREER_KEY,String(careerKills))}catch(e){}}
const medalCount=id=>medals[id]||0;
function award(id){
  const m=medalById(id);if(!m||medalCount(id)>=m.max)return false;
  medals[id]=medalCount(id)+1;medalsStore();medalQueue.push({id,n:medals[id]});
  if(stageStats)(stageStats.flightMedals??=[]).push(id);
  return true;
}
const inPractice=()=>typeof practice!=='undefined'&&practice!==null;

// ---------- the drawings, as SVG: a folded ribbon above and the decoration hanging from it.
// Closer to the real decorations: raised rims, polished metal, enamel, the eagle and monograms.
const RIB='M14 2 H50 V19 L32 26 L14 19Z';
function ribbonSvg(m,p){
  let stripes;
  if(m.ribbon==='diag'){stripes='<rect x="14" y="2" width="36" height="24" fill="#f4f0e6"/>';for(let i=-4;i<10;i++)stripes+=`<path d="M${10+i*6} 28 L${24+i*6} 0" stroke="#5b2a86" stroke-width="2.6"/>`}
  else{const [base,stripe,w]=m.ribbon,sw=36*w;stripes=`<rect x="14" y="2" width="36" height="24" fill="${base}"/><rect x="${14+36*.16}" y="2" width="${sw}" height="24" fill="${stripe}"/><rect x="${50-36*.16-sw}" y="2" width="${sw}" height="24" fill="${stripe}"/>`}
  let weave='';for(let x=15;x<50;x+=1.6)weave+=`<path d="M${x} 2 V26" stroke="#000" stroke-width=".35" opacity=".13"/>`;
  return `<defs><clipPath id="${p}r"><path d="${RIB}"/></clipPath><linearGradient id="${p}rs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".45"/><stop offset=".22" stop-color="#fff" stop-opacity=".12"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></linearGradient></defs>
  <path d="${RIB}" transform="translate(.8 1.2)" fill="#000" opacity=".35"/><g clip-path="url(#${p}r)">${stripes}${weave}<rect x="14" y="2" width="36" height="24" fill="url(#${p}rs)"/><path d="M32 2 V26" stroke="#000" stroke-width=".5" opacity=".18"/></g><path d="${RIB}" fill="none" stroke="#000" stroke-opacity=".45" stroke-width=".6"/>`;
}
// a cross with flaring arms around (32,52): r reach, a half-width at the end, b the waist
const pattee=(r,a,b)=>`M${32-a} ${52-r} Q32 ${52-r+1.6} ${32+a} ${52-r} L${32+b} ${52-b} L${32+r} ${52-a} Q${32+r-1.6} 52 ${32+r} ${52+a} L${32+b} ${52+b} L${32+a} ${52+r} Q32 ${52+r-1.6} ${32-a} ${52+r} L${32-b} ${52+b} L${32-r} ${52+a} Q${32-r+1.6} 52 ${32-r} ${52-a} L${32-b} ${52-b}Z`;
const shrink=(k)=>`transform="translate(32 52) scale(${k}) translate(-32 -52)"`;
// the White Eagle, small, crowned; s scales it
const eagle=(cx,cy,s,fill)=>`<g transform="translate(${cx} ${cy}) scale(${s})" fill="${fill}"><path d="M0 -1.6 C-1.6 -3.6 -4.6 -3.8 -6 -1.8 C-5.4 -1.2 -4.6 -.8 -3.8 -.6 C-4.6 .2 -4.4 1 -3.6 1.6 C-2.6 1 -1.6 .6 -.9 .9Z M0 -1.6 C1.6 -3.6 4.6 -3.8 6 -1.8 C5.4 -1.2 4.6 -.8 3.8 -.6 C4.6 .2 4.4 1 3.6 1.6 C2.6 1 1.6 .6 .9 .9Z"/><path d="M-1 -2.4 Q0 -3.4 1 -2.4 L1.1 1.8 L2.2 3.6 L0 3 L-2.2 3.6 L-1.1 1.8Z"/><circle cx="0" cy="-3.4" r=".95"/><path d="M-1 -4.9 L-.6 -4.2 L0 -4.8 L.6 -4.2 L1 -4.9 L.9 -4.1 H-.9Z"/></g>`;
const flyingEagle=(fill)=>`<g fill="${fill}"><path d="M32 52 C28 44 21 42 16 45 C19 46 22 48 24 50 C21 50 19 52 18 54 C22 53 26 53 30 54Z M32 52 C36 44 43 42 48 45 C45 46 42 48 40 50 C43 50 45 52 46 54 C42 53 38 53 34 54Z"/><path d="M30.6 50 Q32 47.6 33.4 50 L33.2 56 L35 59 L32 58 L29 59 L30.8 56Z"/><circle cx="32" cy="48.6" r="1.4"/></g>`;
const wreath=(r,col)=>{let s='';for(let k=0;k<14;k++){const a=Math.PI*(.62+k*.125);if(k===7)continue;const x=32+Math.cos(a)*r,y=52+Math.sin(a)*r;s+=`<ellipse cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" rx="1.5" ry=".7" transform="rotate(${(a*180/Math.PI+90).toFixed(0)} ${x.toFixed(2)} ${y.toFixed(2)})" fill="${col}"/>`}return s};
function bodySvg(m,p){
  const [hi,lo]=m.metal;
  const defs=`<defs><linearGradient id="${p}m" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${lo}"/><stop offset=".3" stop-color="${hi}"/><stop offset=".45" stop-color="#fffbe9"/><stop offset=".58" stop-color="${hi}"/><stop offset="1" stop-color="${lo}"/></linearGradient><linearGradient id="${p}b" x1="1" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${hi}"/><stop offset="1" stop-color="${lo}"/></linearGradient><radialGradient id="${p}e" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#4a4a4a"/><stop offset=".5" stop-color="#121212"/><stop offset="1" stop-color="#000"/></radialGradient><radialGradient id="${p}red" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#e0485a"/><stop offset=".6" stop-color="#a01526"/><stop offset="1" stop-color="#5e0a14"/></radialGradient></defs>`;
  const M=`url(#${p}m)`,B=`url(#${p}b)`,shadow=d=>`<path d="${d}" transform="translate(1 1.4)" fill="#000" opacity=".4"/>`;
  const medallion=(r,inner)=>`<circle cx="32" cy="52" r="${r}" fill="${B}" stroke="${lo}" stroke-width=".6"/><circle cx="32" cy="52" r="${r-1}" fill="${M}"/>${inner}`;
  if(m.shape==='pattee'){const d=pattee(19,8.5,3.6);
    return defs+shadow(d)+`<path d="${d}" fill="${B}" stroke="${lo}" stroke-width=".7"/><path d="${d}" ${shrink(.8)} fill="${M}"/>`
      +[[32,38.5,0],[45.5,52,90],[32,65.5,0],[18.5,52,90]].map(([x,y,r])=>`<path d="M${x-2.6} ${y} H${x+2.6}" transform="rotate(${r} ${x} ${y})" stroke="${lo}" stroke-width=".7" stroke-dasharray="1 .6"/>`).join('')
      +medallion(6.2,eagle(32,52.4,.82,lo))}
  if(m.shape==='vm'){const d=pattee(19,9,4);
    return defs+shadow(d)+`<path d="${d}" fill="${M}" stroke="${lo}" stroke-width=".7"/><path d="${d}" ${shrink(.82)} fill="url(#${p}e)"/><path d="${d}" ${shrink(.82)} fill="none" stroke="${hi}" stroke-width=".5" opacity=".6"/>`
      +[[32,39],[45,52],[32,65],[19,52]].map(([x,y],k)=>`<path d="M${x-(k%2?1.6:3)} ${y-(k%2?3:1.6)} L${x+(k%2?1.6:3)} ${y+(k%2?3:1.6)}" stroke="${hi}" stroke-width=".6" stroke-dasharray=".8 .5" opacity=".75"/>`).join('')
      +medallion(7,`<circle cx="32" cy="52" r="5" fill="none" stroke="#2f6b3a" stroke-width="1.6" stroke-dasharray="1.2 .5"/>`+eagle(32,52.6,.72,'#f6f3ea'))}
  if(m.shape==='flory'){
    const arm='M30.6 52 L29.4 36.5 Q32 33.5 34.6 36.5 L33.4 52Z',wing='M32 50.4 L47 49.6 Q50.6 52 47 54.4 L32 53.6Z';
    const fleur=(x,y,r)=>`<g transform="rotate(${r} ${x} ${y})"><circle cx="${x}" cy="${y-1.6}" r="1.6" fill="${M}" stroke="${lo}" stroke-width=".5"/><circle cx="${x-1.6}" cy="${y}" r="1.3" fill="${M}" stroke="${lo}" stroke-width=".5"/><circle cx="${x+1.6}" cy="${y}" r="1.3" fill="${M}" stroke="${lo}" stroke-width=".5"/></g>`;
    const parts=`<path d="${arm}"/><path d="${arm}" transform="rotate(180 32 52)"/><path d="${wing}"/><path d="${wing}" transform="rotate(180 32 52)"/>`;
    return defs+`<g transform="translate(1 1.4)" fill="#000" opacity=".4">${parts}</g><g fill="${M}" stroke="${lo}" stroke-width=".6">${parts}</g>`
      +`<path d="M38.5 52 H46.5 M17.5 52 H25.5" stroke="${lo}" stroke-width=".45" opacity=".8"/><path d="M32 38 V45.5 M32 58.5 V66" stroke="${lo}" stroke-width=".45" opacity=".8"/>`
      +fleur(32,34.6,0)+fleur(32,69.4,180)+fleur(49.6,52,90)+fleur(14.4,52,270)
      +medallion(7,`<circle cx="32" cy="52" r="5.2" fill="none" stroke="${lo}" stroke-width=".9" stroke-dasharray="1 .5"/><text x="32" y="53.9" text-anchor="middle" font-family="Georgia,serif" font-size="4.6" font-weight="700" fill="${lo}">RAF</text>`)}
  if(m.shape==='rays'){const d=pattee(17,7.5,3.2);
    const rays=[45,135,225,315].map(a=>`<g transform="rotate(${a} 32 52)">${[-4,-2,0,2,4].map(o=>`<path d="M32 52 L${32+o*.9} ${52-19+Math.abs(o)*.6}" stroke="${M}" stroke-width="1.5" stroke-linecap="round"/>`).join('')}</g>`).join('');
    return defs+`<g opacity=".95">${rays}</g>`+shadow(d)+`<path d="${d}" fill="${M}" stroke="${lo}" stroke-width=".7"/><path d="${d}" ${shrink(.78)} fill="url(#${p}red)"/>`
      +medallion(6.4,`<text x="32" y="54.1" text-anchor="middle" font-family="Georgia,serif" font-size="6" font-weight="700" fill="#a01526">RP</text>`)}
  if(m.shape==='rescue')return defs+medallion(17,`<circle cx="32" cy="52" r="13" fill="#115343"/><path d="M29 50L14 47l5 6 9 2M35 50l15-3-5 6-9 2" fill="${M}"/><circle cx="32" cy="52" r="6" fill="#104e40" stroke="#fff4d9" stroke-width="4"/><circle cx="32" cy="52" r="6" fill="none" stroke="#cd5232" stroke-width="4" stroke-dasharray="4.71 4.71"/>`);
  // round: the Air Force Medal, a raised rim, an eagle in flight and a laurel spray
  return defs+`<circle cx="33" cy="53.4" r="17.5" fill="#000" opacity=".4"/><circle cx="32" cy="52" r="17.5" fill="${B}" stroke="${lo}" stroke-width=".7"/><circle cx="32" cy="52" r="15.2" fill="${M}"/><circle cx="32" cy="52" r="15.2" fill="none" stroke="${lo}" stroke-width=".5" stroke-dasharray=".6 .9"/>`
    +flyingEagle(lo)+wreath(12,lo)+`<path d="M32 65 l1 -2 l1 2z" fill="${lo}"/>`;
}
let medalSvgN=0;
const medalSvg=(m,gray)=>{const p='md'+m.id+(gray?'g':'')+(medalSvgN++);
  return `<svg viewBox="0 0 64 74" xmlns="http://www.w3.org/2000/svg"${gray?' style="filter:grayscale(1) brightness(.4) contrast(1.2);opacity:.55"':''}>${ribbonSvg(m,p)}<path d="M30.4 25 Q32 28.5 33.6 25" fill="none" stroke="${m.metal[1]}" stroke-width="1.3"/><circle cx="32" cy="30.2" r="2.1" fill="none" stroke="${m.metal[0]}" stroke-width="1.1"/><circle cx="32" cy="30.2" r="2.1" fill="none" stroke="${m.metal[1]}" stroke-width=".4"/>${bodySvg(m,p)}</svg>`};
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
  if(!s.hits&&s.kills>=DFC_KILLS)award('dfc');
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
  if(!medalShow||finale?.phase==='tally')return;const m=medalById(medalShow.id),a=clamp(Math.min((MEDAL_SHOW-medalShow.t)/.25,medalShow.t/.3),0,1);
  const w=196,h=54,x=W-8-w+(1-a)*(w+12),y=166;
  ctx.save();ctx.globalAlpha=.25+a*.75;ctx.fillStyle='#0d1a14dd';ctx.fillRect(x,y,w,h);ctx.strokeStyle='#e1bd6d';ctx.lineWidth=1;ctx.strokeRect(x+.5,y+.5,w-1,h-1);
  const im=medalImg(m.id);if(im&&im.complete&&im.naturalWidth)ctx.drawImage(im,x+5,y+4,40,46);
  ctx.textAlign='left';ctx.fillStyle='#a7e0b0';ctx.font='9px monospace';ctx.fillText('MEDAL'+(m.max>1?' ×'+medalShow.n:''),x+52,y+15);
  ctx.fillStyle='#ffe09a';ctx.font='bold 12px Georgia';const name=m.name.split(' · ')[0];ctx.fillText(name.length>22?name.slice(0,21)+'…':name,x+52,y+31);
  ctx.fillStyle='#d9d4c4';ctx.font='9px monospace';ctx.fillText(m.why.length>28?m.why.slice(0,27)+'…':m.why,x+52,y+45);
  ctx.restore();
};

// ---------- the medal case on the records pages
const MEDAL_CSS=`.medals{margin-top:16px;background:linear-gradient(#13241b,#0c1712);border:1px solid #c9a65a55;border-radius:8px;padding:14px 16px;text-align:left;box-shadow:inset 0 1px 0 #ffffff0d}
.medals h5{margin:0 0 4px;font:700 15px 'Roboto Condensed','Arial Narrow',Arial,sans-serif;letter-spacing:.1em;color:#e1bd6d}.medals p.ck{margin:0 0 12px;font-size:13px;color:#a9b5a0}
.medals .mg{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px}
.medals .md{display:flex;gap:10px;align-items:center;padding:10px 10px 10px 6px;border-radius:6px;border:1px solid #c9a65a2a;background:radial-gradient(120% 140% at 22% 30%,#1f3a2b 0%,#122219 55%,#0b150f 100%);box-shadow:inset 0 0 18px #00000080}
.medals .md.on{border-color:#e1bd6d66;box-shadow:inset 0 0 18px #00000080,0 0 12px #e1bd6d1f}
.medals .md svg{flex:0 0 64px;width:64px;height:74px}.medals .md.on svg{filter:drop-shadow(0 3px 4px #000a)}
.medals .md b{display:block;font-size:14px;color:#ffe09a;line-height:1.15}.medals .md.no b{color:#8d9888}.medals .md i{display:block;font-style:normal;font-size:12px;color:#a9b5a0;line-height:1.25;margin-top:2px}.medals .md em{font-style:normal;color:#e1bd6d}
.medals .pb{margin-top:6px;height:4px;border-radius:2px;background:#ffffff14;overflow:hidden}.medals .pb span{display:block;height:100%;background:linear-gradient(90deg,#8a6a22,#e1bd6d)}.medals .pn{margin-top:3px;font-size:11px;color:#8d9888;letter-spacing:.04em}
#mhome .medals{margin:16px 12px 0}#mhome .medals .mg{grid-template-columns:1fr 1fr}#mhome .medals .md{flex-direction:column;text-align:center;align-items:center}`;
if(typeof document!=='undefined'&&document.head){const st=document.createElement('style');st.textContent=MEDAL_CSS;document.head.appendChild(st)}
function medalsHtml(){
  return `<div class="medals" data-sig="${medalsSig()}"><h5>MEDALE ZA WYBITNE ZASŁUGI</h5><p class="ck">Zestrzelenia w całej karierze: <b style="color:#ffe09a">${careerKills}</b></p><div class="mg">${MEDALS.map(m=>{const n=medalCount(m.id);
    const [have,need,unit]=m.id==='ml'?[Math.min(careerKills,ML_KILLS),ML_KILLS,' zestrzeleń']:[n,m.max,m.max>1?' z '+m.max:''];const prog=m.id==='ml'||m.max>1?`<div class="pb"><span style="width:${Math.round(have/need*100)}%"></span></div><div class="pn">${m.id==='ml'?have+' / '+need+unit:'zdobyte '+n+unit}</div>`:'';
    return `<div class="md ${n?'on':'no'}">${medalSvg(m,!n)}<div><b>${m.name}${n>1?` <em>×${n}</em>`:''}</b><i>${n?'za: ':'zdobądź: '}${m.why}</i>${prog}</div></div>`}).join('')}</div></div>`;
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
