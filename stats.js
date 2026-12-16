// What the pilot did in this stage: kills by aircraft type, troops and trenches hit, and the new bonuses.
// Counted per stage (a career total grows too large to mean much) and shown in the HUD, on the
// desktop's left panel and in the stage's tally.
const TROOP_PTS=25,RIDER_PTS=40,TRENCH_PTS=150,PRECISE_MEN=5,PRECISE_PTS=300,CLEAN_PTS=2000;
let stageStats=null;
function resetStageStats(){stageStats={kills:0,types:{},men:0,trenches:0,precise:0,hits:0}}
resetStageStats();

// The aircraft type of a downed foe, from the picture it is drawn with (aircraftCatalog's art).
function foeTypeName(e){
  if(e.kind==='balloon')return 'Balon obserwacyjny';
  const key=e.sprite||(e.role==='do17'||e.raid303?'do17':'foe');
  try{const r=spriteSources[key]&&spriteSources[key](),im=r&&r[0]&&r[0].image,src=im&&im.src;
    if(src)for(const id in aircraftCatalog){const a=aircraftCatalog[id];if(a.art&&src.endsWith(a.art))return a.name}}catch(err){}
  return 'Samolot wroga';
}
const statsDownFoe=downFoe;
downFoe=function(e){const before=kills;statsDownFoe(e);
  if(kills>before||e.kind==='balloon'){if(e.kind!=='balloon')stageStats.kills++;const n=foeTypeName(e);stageStats.types[n]=(stageStats.types[n]||0)+1}};

// Bombs on the ground: men caught in the blast, trenches hit; five or more men in one blast is a precise raid.
const statsDetonate=detonate;
detonate=function(x,y,radius,damageBoss=false,source='bomb'){
  const up=source==='bomb'&&typeof troops!=='undefined'?troops.filter(m=>m.state!=='down'):[];
  statsDetonate(x,y,radius,damageBoss,source);
  if(source!=='bomb'||typeof troops==='undefined')return;
  const dead=up.filter(m=>m.state==='down');
  let pts=0;for(const m of dead)pts+=m.mounted?RIDER_PTS:TROOP_PTS;
  let dug=0;for(const tr of trenches)if(!tr.hit&&Math.hypot(tr.x-x,tr.y-y)<radius*.8){tr.hit=true;dug++}
  pts+=dug*TRENCH_PTS;const mult=double>0?2:1;
  if(dead.length){stageStats.men+=dead.length;label(x,y-26,(dead.length===1?'ŻOŁNIERZ':'ŻOŁNIERZE ×'+dead.length)+' +'+(dead.length&&pts-dug*TRENCH_PTS)*mult,'#e8d29c')}
  if(dug){stageStats.trenches+=dug;label(x,y-44,'OKOP ZNISZCZONY +'+dug*TRENCH_PTS*mult,'#e8d29c')}
  if(dead.length>=PRECISE_MEN){stageStats.precise++;pts+=PRECISE_PTS;label(x,y-62,'NALOT PRECYZYJNY +'+PRECISE_PTS*mult,'#ffe09a')}
  score+=pts*mult;
};

// A clean flight: no hit taken in the whole stage.
const statsHurt=hurt;
hurt=function(){const h=hp,u=typeof hull!=='undefined'?hull:0;statsHurt.apply(this,arguments);if(hp<h||(typeof hull!=='undefined'&&hull<u))stageStats.hits++};
const statsStartStage=startStage;
startStage=function(n){statsStartStage(n);resetStageStats()};
const statsStart=start;
start=function(){statsStart();if(state==='play'&&!finale)resetStageStats()};

const statsTally=tallyRows;
tallyRows=function(){const rows=statsTally(),s=stageStats;
  if(s.men)rows.push(['PIECHOTA ×'+s.men,s.men*10]);
  if(s.trenches)rows.push(['OKOPY ×'+s.trenches,s.trenches*100]);
  if(!s.hits&&s.kills)rows.push(['CZYSTY LOT — BEZ TRAFIENIA',CLEAN_PTS]);
  return rows};

// Kills by type, most first: [[name,count],...]
const statsTypes=()=>Object.entries(stageStats.types).sort((a,b)=>b[1]-a[1]);

// In the HUD's second row, after the shield: the rank's insignia and the stage's kills.
const statsDraw=draw;
draw=function(){statsDraw();
  if(state!=='play'||typeof briefing!=='undefined'&&briefing||typeof intro!=='undefined'&&intro||typeof stageWait!=='undefined'&&stageWait)return;
  ctx.save();ctx.textAlign='left';ctx.textBaseline='alphabetic';
  try{drawInsignia(470,59,16,rankInfo().k)}catch(err){}
  ctx.fillStyle='#b6a274';ctx.font='10px monospace';ctx.fillText('ZESTRZ.',492,72);ctx.fillStyle='#ffe09a';ctx.font='bold 13px monospace';ctx.fillText(String(stageStats.kills),540,73);
  ctx.restore();
};

// ---------- incoming from above: the top bar covers the first 86 px of the play, so every enemy still
// behind it (or just above the edge) gets a red arrow on the bar's lower edge where it will come out.
const HUD_EDGE=86;
const incomingFoes=()=>foes.filter(e=>e.hp>0&&e.y<=(clearHud()?-14:HUD_EDGE+4)&&e.y>=-170&&e.x>=-20&&e.x<=W+20&&!e.friend&&e.role!=='friend');
const incomingDraw=draw;
draw=function(){incomingDraw();
  if(state!=='play'||typeof foes==='undefined'||(typeof briefing!=='undefined'&&briefing)||(typeof intro!=='undefined'&&intro))return;
  ctx.save();
  for(const e of incomingFoes()){
    const near=clamp((e.y+170)/(HUD_EDGE+170),0,1),x=clamp(e.x,10,W-10),y=HUD_EDGE+3;
    ctx.globalAlpha=.55+.45*near*(.75+.25*Math.sin(t*10));ctx.fillStyle="#ff5a3c";ctx.strokeStyle="#1b0b06";ctx.lineWidth=1.5;
    ctx.beginPath();ctx.moveTo(x-12,y);ctx.lineTo(x+12,y);ctx.lineTo(x,y+13+near*5);ctx.closePath();ctx.stroke();ctx.fill()}
  ctx.restore();
};
