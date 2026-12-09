'use strict';
// Raster art replaces only the player renderer. Movement/hitboxes remain unchanged.
const lineAircraft=plane,aircraftImage=new Image();
let aircraftSprite=null;
aircraftImage.onload=()=>{
  const sheet=document.createElement('canvas');sheet.width=aircraftImage.naturalWidth;sheet.height=aircraftImage.naturalHeight;
  const sc=sheet.getContext('2d');sc.drawImage(aircraftImage,0,0);
  try{
    const pixels=sc.getImageData(0,0,sheet.width,sheet.height).data;
    let left=sheet.width,top=sheet.height,right=-1,bottom=-1;
    for(let y=0;y<sheet.height;y++)for(let x=0;x<sheet.width;x++)if(pixels[(y*sheet.width+x)*4+3]>35){left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y)}
    if(right<left)throw Error('Empty aircraft sprite');
    aircraftSprite={image:sheet,x:left,y:top,w:right-left+1,h:bottom-top+1};
  }catch{aircraftSprite={image:aircraftImage,x:0,y:0,w:aircraftImage.naturalWidth,h:aircraftImage.naturalHeight}}
};
aircraftImage.onerror=()=>{aircraftSprite=null};
aircraftImage.src='assets/albatros-topdown-v1.png';
plane=function(x,y,enemy=false){
  if(enemy||!aircraftSprite){lineAircraft(x,y,enemy);return}
  const s=aircraftSprite,w=66,h=w*s.h/s.w;
  ctx.save();ctx.translate(x,y);
  // Soft offset aircraft shadow gives altitude without obscuring projectiles.
  ctx.save();ctx.globalAlpha=.22;ctx.filter='brightness(0) blur(2px)';ctx.drawImage(s.image,s.x,s.y,s.w,s.h,-w/2+12,-h/2+17,w,h);ctx.restore();
  ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.drawImage(s.image,s.x,s.y,s.w,s.h,-w/2,-h/2,w,h);
  const nose=-h/2+1;
  ctx.strokeStyle='#e7d2a24d';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(0,nose,10,1.8,0,0,Math.PI*2);ctx.stroke();
  ctx.strokeStyle='#e9cf9699';ctx.lineWidth=1;ctx.beginPath();const spin=Math.sin(t*95)*11;ctx.moveTo(-spin,nose);ctx.lineTo(spin,nose);ctx.stroke();
  ctx.restore();
};
