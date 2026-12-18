'use strict';
// Big aircraft read as solid machines: a deeper shadow (they fly higher), spinning propellers on every
// engine, a bank into turns, and — for a boss — engines that start smoking and then burning as it
// loses health. Works on whatever drawBaked draws, matched by the art file.
const BIG_PLANES={
  'muromets-red-star':{props:[[.27,.14],[.38,.14],[.58,.14],[.70,.14]],r:.055},
  'muromets-topdown':{props:[[.27,.12],[.39,.12],[.60,.12],[.72,.12]],r:.055},
  'halifax-topdown':{props:[[.20,.22],[.36,.22],[.64,.22],[.80,.22]],r:.05},
  'lancaster-topdown':{props:[[.24,.18],[.37,.18],[.63,.18],[.76,.18]],r:.05},
  'ju52-topdown':{props:[[.5,.035],[.34,.135],[.66,.135]],r:.06},
  'he-111-topdown':{props:[[.35,.065],[.66,.065]],r:.075},
  'do-217-topdown':{props:[[.33,.15],[.64,.15]],r:.075},
  'do-17-topdown':{props:[[.34,.15],[.66,.15]],r:.075},
  'sb-topdown':{props:[[.35,.10],[.65,.10]],r:.07}
};
const bigPlanes={seen:new Map(),prev:new Map(),frame:-1,puffs:[],clock:0};
function bigPlaneSpec(b){
  if(b.bigSpec!==undefined)return b.bigSpec;
  const src=b.src&&b.src.image&&b.src.image.src||'';let spec=null;
  for(const name in BIG_PLANES)if(src.includes('/'+name+'-v2'))spec=BIG_PLANES[name];
  return b.bigSpec=spec;
}
// the same aircraft one frame earlier: the nearest one drawn with the same art
function bigPlaneTrack(b,x,y){
  if(bigPlanes.frame!==t){bigPlanes.prev=bigPlanes.seen;bigPlanes.seen=new Map();
    const dt=clamp(t-bigPlanes.frame,0,.1);bigPlanes.frame=t;bigPlanes.clock=dt;
    for(const p of bigPlanes.puffs){p.age+=dt;p.y+=p.vy*dt;p.x+=p.vx*dt}
    bigPlanes.puffs=bigPlanes.puffs.filter(p=>p.age<p.life)}
  let best=null,bd=46;for(const p of bigPlanes.prev.get(b)||[]){const d=Math.hypot(p.x-x,p.y-y);if(d<bd){bd=d;best=p}}
  const now={x,y,bank:best?best.bank:0};
  if(best&&bigPlanes.clock>0)now.bank+=(clamp((x-best.x)/bigPlanes.clock*-.004,-.45,.45)-now.bank)*Math.min(1,bigPlanes.clock*4);
  const list=bigPlanes.seen.get(b)||[];if(list.length>16)list.shift();list.push(now);bigPlanes.seen.set(b,list);return now;
}
const bigPlanesBase=drawBaked;
drawBaked=function(b,x,y,rot=0,o={}){
  const spec=b&&bigPlaneSpec(b);
  if(!spec||o.dark>.3){bigPlanesBase(b,x,y,rot,o);return}
  const track=bigPlaneTrack(b,x,y),bank=track.bank,sq=(o.squash??1)*(1-Math.abs(bank)*.35);
  const opts=Object.assign({},o,{squash:sq});
  if(o.shadow===undefined)opts.shadow=[20+bank*30,30];
  bigPlanesBase(b,x,y,rot,opts);
  const sc=o.scale??1,w=b.w*sc,h=b.h*sc,alpha=o.alpha??1;
  // the wing tilted away from the sun goes a little darker
  if(Math.abs(bank)>.04){ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.scale(sq,o.sy??1);ctx.beginPath();
    if(bank>0)ctx.rect(0,-h/2,w/2,h);else ctx.rect(-w/2,-h/2,w/2,h);ctx.clip();
    ctx.globalAlpha=alpha*Math.min(.28,Math.abs(bank)*.6);ctx.drawImage(b.bk,-w/2,-h/2,w,h);ctx.restore()}
  // engines: where they sit on screen
  const cos=Math.cos(rot),sin=Math.sin(rot),eng=spec.props.map(([fx,fy])=>{const lx=(fx-.5)*w*sq,ly=(fy-.5)*h;return [x+lx*cos-ly*sin,y+lx*sin+ly*cos]});
  // propellers: a blurred disc seen edge-on with a flickering blade
  ctx.save();ctx.globalAlpha=alpha;
  for(const [i,[ex,ey]] of eng.entries()){const r=spec.r*w*sq;ctx.save();ctx.translate(ex,ey);ctx.rotate(rot);
    ctx.fillStyle='#e7dcc038';ctx.beginPath();ctx.ellipse(0,0,r,Math.max(1.2,r*.09),0,0,7);ctx.fill();
    const spin=Math.sin(t*90+i*1.7)*r;ctx.strokeStyle='#2a261f99';ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(-spin,0);ctx.lineTo(spin,0);ctx.stroke();ctx.restore()}
  ctx.restore();
  // a boss loses its engines one after another: smoke first, then fire
  if(typeof boss!=='undefined'&&boss&&boss.max&&Math.hypot(boss.x-x,boss.y-y)<40){
    const hurt=clamp(1-boss.hp/boss.max,0,1),smoking=Math.min(eng.length,Math.floor(hurt*eng.length*1.25));
    const order=eng.map((e,i)=>i).sort((a,c)=>Math.abs(spec.props[c][0]-.5)-Math.abs(spec.props[a][0]-.5));
    for(let k=0;k<smoking;k++){const [ex,ey]=eng[order[k]],burning=hurt>.55+k*.1;
      if(Math.random()<bigPlanes.clock*(burning?26:16)){const sp=rand(70,110);bigPlanes.puffs.push({x:ex+rand(-2,2),y:ey+rand(-2,2),vx:-sin*sp+rand(-6,6),vy:cos*sp,age:0,life:burning?1.1:.9,size:burning?7:5,dark:burning})}
      if(burning)drawBlob(BLOB.fire,ex,ey+3,5+Math.sin(t*31+k)*1.6,.85,true)}
  }
};
// smoke is drawn once per frame, under the HUD, after the planes that made it
const bigPlanesDrawProjectiles=drawProjectiles;
drawProjectiles=function(){
  bigPlanesDrawProjectiles();
  for(const p of bigPlanes.puffs){const k=p.age/p.life;drawBlob(BLOB.smoke,p.x,p.y,p.size+k*14,(p.dark?.75:.5)*(1-k))}
};
