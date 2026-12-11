// Editable background only. Rivers reuse the schematic geographic data in campaign-map.js.
// Interactive mission positions are deliberately not changed by this asset.
const fs=require('node:fs'),path=require('node:path'),sharp=require('sharp');
const root=path.resolve(__dirname,'..');
const source=fs.readFileSync(path.join(root,'campaign-map.js'),'utf8');
const rivers=JSON.parse(source.match(/const MAP_RIVERS=([\s\S]*?);\r?\nconst MAP_TOWNS/)[1]);
const W=1200,H=1000,k=118;
const xy=([lon,lat])=>[600+(lon-21)*k*.62,510-(lat-52)*k];
const f=n=>n.toFixed(1),line=points=>{
  const p=points.map(xy);let d='M'+p[0].map(f).join(' ');
  for(let i=0;i<p.length-1;i++){
    const a=p[Math.max(0,i-1)],b=p[i],c=p[i+1],e=p[Math.min(p.length-1,i+2)];
    d+=' C'+[b[0]+(c[0]-a[0])/6,b[1]+(c[1]-a[1])/6,c[0]-(e[0]-b[0])/6,c[1]-(e[1]-b[1])/6,...c].map(f).join(' ');
  }return d;
};
let seed=19151920;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
const pieces=[];
pieces.push(`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<title>Pergaminowe tło mapy sztabowej kampanii 1915–1920</title>
<desc>Schematyczna siatka geograficzna i rzeki obszaru kampanii. Tło bez interaktywnych znaczników misji i bez historycznych granic państw.</desc>
<defs>
 <radialGradient id="paper" cx="48%" cy="43%" r="72%"><stop stop-color="#e1d2a4"/><stop offset=".62" stop-color="#c6b58a"/><stop offset="1" stop-color="#9a865e"/></radialGradient>
 <linearGradient id="fold"><stop stop-color="#674f31" stop-opacity="0"/><stop offset=".47" stop-color="#674f31" stop-opacity=".04"/><stop offset=".5" stop-color="#f9ebc6" stop-opacity=".22"/><stop offset=".53" stop-color="#674f31" stop-opacity=".1"/><stop offset="1" stop-color="#674f31" stop-opacity="0"/></linearGradient>
 <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".65" numOctaves="3" seed="19" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/><feBlend in="SourceGraphic" mode="multiply"/></filter>
 <pattern id="hatch" width="12" height="12" patternUnits="userSpaceOnUse"><path d="M0 12L12 0" stroke="#746e4c" stroke-width=".6" opacity=".26"/></pattern>
 <pattern id="forest" width="22" height="25" patternUnits="userSpaceOnUse"><path d="M5 18l4-8 4 8M9 10V7M16 8l3-6 3 6" fill="none" stroke="#596447" stroke-width=".7" opacity=".35"/></pattern>
</defs>
<rect width="1200" height="1000" fill="url(#paper)"/>
<rect x="0" y="0" width="1200" height="1000" filter="url(#grain)" opacity=".14" fill="#bba575"/>
<g fill="none" stroke="#756e50" stroke-width="1" opacity=".19">`);
for(let lon=14;lon<=28;lon++){const [x]=xy([lon,52]);pieces.push(`<path d="M${f(x)} 50V950"/>`)}
for(let lat=48;lat<=56;lat++){const [,y]=xy([21,lat]);pieces.push(`<path d="M50 ${f(y)}H1150"/>`)}
pieces.push('</g>');
// Soft terrain relief in the southern uplands, not an invented political border.
pieces.push('<g fill="none" stroke="#817a55" opacity=".17" stroke-width="1.2">');
for(let n=0;n<12;n++){
  const y=815+n*8;
  pieces.push(`<path d="M30 ${y+55}C145 ${y-25} 185 ${y+35} 280 ${y-18}S420 ${y+30} 535 ${y-10}S720 ${y-5} 820 ${y-42}S1025 ${y-8} 1190 ${y-68}"/>`);
}
pieces.push('</g>');
// Forest washes remain subordinate to route markers and labels.
for(const [lon,lat,rx,ry]of [[23.8,52.7,64,90],[23.25,53.8,55,72],[25.4,52.3,100,60],[20.6,53.7,100,45],[23.3,50.5,68,31],[17.7,53.6,66,34]]){
  const [x,y]=xy([lon,lat]);
  pieces.push(`<ellipse cx="${f(x)}" cy="${f(y)}" rx="${rx}" ry="${ry}" fill="#6f7650" opacity=".055"/><ellipse cx="${f(x)}" cy="${f(y)}" rx="${rx}" ry="${ry}" fill="url(#forest)" opacity=".65"/>`);
}
// Selected period railway corridors, schematic and deliberately faint.
pieces.push('<g fill="none" stroke="#807254" stroke-width="1.4" stroke-dasharray="3 6" opacity=".26">');
for(const pts of [[[16.93,52.41],[18.1,52.3],[19.1,52.2],[21.01,52.23]],[[21.01,52.23],[22.57,51.25],[23.3,50.7],[24.03,49.84]],[[19.94,50.06],[21.0,50.0],[22.77,49.78],[24.03,49.84],[25.15,50.08]],[[21.01,52.23],[23.15,53.13],[23.83,53.68],[25.28,54.69]]])pieces.push(`<path d="${line(pts)}"/>`);
pieces.push('</g>');
pieces.push('<g fill="none" stroke-linecap="round" stroke-linejoin="round">');
rivers.forEach((pts,i)=>{
  const d=line(pts),width=i===0||i===4?4.7:2.9;
  pieces.push(`<path d="${d}" stroke="#efe3ba" stroke-width="${width+3}" opacity=".55"/><path id="river-${i}" d="${d}" stroke="#657d72" stroke-width="${width}" opacity=".7"/>`);
});
pieces.push('</g>');
pieces.push(`<g fill="#526b61" font-family="Georgia,serif" font-style="italic" font-size="17" letter-spacing="3" opacity=".65">
<text><textPath xlink:href="#river-0" startOffset="40%">Wisła</textPath></text>
<text><textPath xlink:href="#river-1" startOffset="25%">San</textPath></text>
<text><textPath xlink:href="#river-2" startOffset="25%">Bug</textPath></text>
<text><textPath xlink:href="#river-4" startOffset="20%">Niemen</textPath></text>
<text><textPath xlink:href="#river-5" startOffset="18%">Warta</textPath></text>
</g>`);
const region=(name,p,size=19,rotate=0)=>{const [x,y]=xy(p);return `<text x="${f(x)}" y="${f(y)}" transform="rotate(${rotate} ${f(x)} ${f(y)})" text-anchor="middle" font-family="Georgia,serif" font-size="${size}" letter-spacing="5" fill="#77694a" opacity=".27">${name}</text>`};
pieces.push(region('WIELKOPOLSKA',[17.8,51.8],18),region('MAZOWSZE',[20.4,52.1],20),region('PODLASIE',[22.5,53.05],17),region('POLESIE',[25.3,52.5],21),region('MAŁOPOLSKA',[20.4,50.1],19),region('WOŁYŃ',[25.6,50.8],21),region('KARPATY',[22.5,48.85],18,-7));
// Light physical folds and handling marks, no burned/torn fantasy-map edges.
for(const x of [400,800])pieces.push(`<rect x="${x-12}" y="0" width="24" height="1000" fill="url(#fold)"/>`);
pieces.push('<rect x="0" y="495" width="1200" height="10" fill="#735b39" opacity=".035"/>');
pieces.push('<g fill="#6e593a" opacity=".06">');
for(let i=0;i<80;i++)pieces.push(`<circle cx="${f(random()*W)}" cy="${f(random()*H)}" r="${f(.5+random()*1.8)}"/>`);
pieces.push('</g>');
// Fine cartographic frame and engraved compass are part of the background.
pieces.push(`<g fill="none" stroke="#716343"><rect x="35" y="35" width="1130" height="930" stroke-width="1.5" opacity=".55"/><rect x="43" y="43" width="1114" height="914" stroke-width=".7" opacity=".35"/></g>
<g fill="#6e6043" font-family="Georgia,serif" font-size="11" opacity=".55">`);
for(let lon=15;lon<=27;lon+=2){const [x]=xy([lon,52]);pieces.push(`<text x="${f(x)}" y="29" text-anchor="middle">${lon}°</text><text x="${f(x)}" y="982" text-anchor="middle">${lon}°</text>`)}
for(let lat=49;lat<=55;lat++){const [,y]=xy([21,lat]);if(y<940&&y>65)pieces.push(`<text x="27" y="${f(y+4)}" text-anchor="end">${lat}°</text><text x="1173" y="${f(y+4)}">${lat}°</text>`)}
pieces.push('</g>');
pieces.push(`<g transform="translate(1060 145)" stroke="#6e6043" fill="none" opacity=".6"><circle r="49" stroke-width=".8"/><circle r="40" stroke-width=".6"/><path d="M0-57V57M-57 0H57M-35-35L35 35M-35 35L35-35" stroke-width=".7"/><path d="M0-38L8 9L0 3L-8 9Z" fill="#6e6043" stroke-width=".8"/><path d="M0 38L8-9L0-3L-8-9Z" fill="#cfc096" stroke-width=".8"/><text x="0" y="-68" fill="#6e6043" stroke="none" text-anchor="middle" font-family="Georgia,serif" font-size="17">N</text></g>
<g fill="#685c40" font-family="Georgia,serif" opacity=".65"><text x="72" y="88" font-size="12" letter-spacing="3">KAMPANIE LOTNICZE</text><text x="72" y="121" font-size="23" letter-spacing="4">1915 — 1920</text><path d="M72 138H285" stroke="#75684b" stroke-width=".8"/></g>
<g transform="translate(80 902)" opacity=".55" stroke="#6b6045" fill="#6b6045"><path d="M0 0H160M0-5V5M80-5V5M160-5V5" fill="none" stroke-width="1.2"/><rect x="0" y="-2" width="80" height="4"/><text x="0" y="23" stroke="none" font-family="Georgia,serif" font-size="11">0</text><text x="80" y="23" stroke="none" text-anchor="middle" font-family="Georgia,serif" font-size="11">50</text><text x="160" y="23" stroke="none" text-anchor="middle" font-family="Georgia,serif" font-size="11">100 km</text></g>
</svg>`);
const svg=pieces.join('\n'),svgPath=path.join(__dirname,'campaign-parchment-v1.svg'),pngPath=path.join(__dirname,'campaign-parchment-v1.png');
fs.writeFileSync(svgPath,svg);
sharp(Buffer.from(svg)).png().toFile(pngPath).then(info=>{
  const bytes=Buffer.byteLength(svg);if(bytes>info.size)throw Error('SVG exceeds PNG export size');
  return sharp(pngPath).jpeg({quality:88}).toFile(path.join(root,'assets/campaign-parchment-v1.jpg')).then(web=>console.log(JSON.stringify({svg:bytes,png:info.size,jpeg:web.size,width:info.width,height:info.height})));
}).catch(error=>{console.error(error);process.exitCode=1});
