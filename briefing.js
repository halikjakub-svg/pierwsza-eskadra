'use strict';
// Briefings: before a stage, a short interlude that says where and when this is and what really
// happened there - a schematic map that draws itself (borders, the main thrusts, the place) and
// a few lines of text, with one line that separates history from what the game invents.
// The game stands still underneath until SPACE, ENTER or a click.
// Every stage of both campaigns has one; a stage without an entry simply starts.
// The maps (THEATRES) are hand-simplified schematics, not surveys.
// Loaded last. In the test sandbox briefings are off unless a test switches them on.
let briefsOn=typeof navigator!=='undefined',briefing=null;
const PL39=[[18.0,54.83],[17.4,54.1],[17.0,53.6],[16.3,53.2],[15.8,52.6],[15.9,52.1],[16.3,51.7],[17.2,51.3],[17.8,51.1],[18.2,51.0],[18.6,50.7],[18.9,50.4],[18.4,50.1],[18.8,49.5],[19.5,49.4],[20.1,49.2],[20.9,49.3],[22.0,49.1],[22.9,49.0],[23.9,48.6],[24.6,47.95],[25.4,48.1],[26.2,48.45],[26.3,49.2],[26.4,50.0],[27.2,50.6],[27.0,51.5],[27.5,52.2],[26.9,53.2],[27.6,54.0],[28.2,55.1],[27.5,55.7],[26.8,55.7],[25.7,54.9],[24.9,54.4],[24.0,54.0],[23.5,54.25],[22.8,54.36],[22.2,53.6],[21.5,53.45],[20.5,53.3],[19.8,53.3],[19.3,53.5],[18.9,53.8],[18.75,54.1],[18.5,54.2],[18.4,54.5],[18.55,54.55]];
const CITIES39=[[21.01,52.23,'Warszawa'],[19.94,50.06,'Kraków'],[16.93,52.41,'Poznań'],[19.46,51.76,'Łódź'],[24.03,49.84,'Lwów'],[25.28,54.69,'Wilno'],[18.53,54.52,'Gdynia']];
const THRUSTS39=[[[16.5,53.7],[18.4,53.5]],[[20.4,53.6],[20.9,52.7]],[[17.6,50.9],[19.5,51.5]],[[19.8,49.2],[20.3,49.95]]];
// A theatre is one schematic map: bounds, lines to draw, towns, default arrows and the legend.
// All of them are hand-simplified sketches for orientation, not surveys.
const GALICIA_BORDER=[[19.2,50.05],[19.9,50.07],[20.7,50.25],[21.3,50.4],[21.75,50.68],[22.5,50.5],[23.3,50.4],[24.2,50.5],[25.1,50.12],[26.1,49.55],[26.2,48.6]];
const FRONT_MAY15=[[20.72,50.25],[20.85,50.0],[20.95,49.8],[21.08,49.66],[21.3,49.5],[21.7,49.38],[22.3,49.12],[22.9,49.0],[23.6,48.85],[24.5,48.5]];
const BORDER_1914=[[18.75,53.05],[18.7,52.87],[18.3,52.6],[17.8,52.3],[18.05,51.8],[18.2,51.2],[18.5,51.0]];
const RISING_1919=[[16.0,52.6],[16.6,52.9],[17.2,53.0],[17.7,53.1],[18.3,52.95],[18.6,52.8],[18.3,52.6],[17.8,52.3],[18.05,51.8],[18.1,51.5],[17.6,51.6],[17.0,51.75],[16.5,51.95],[16.1,52.1],[15.95,52.3]];
const THEATRES={
  '1939':{b:[14.6,28.6,47.8,55.9],shapes:[{pts:PL39,close:true,fill:'#1b2a21',color:'#b69a5a'}],cities:CITIES39,foe:THRUSTS39,foeLabel:'główne uderzenia niemieckie',ownLabel:'polski zwrot zaczepny',note:'mapa poglądowa · granice z 1939 r. w uproszczeniu'},
  '1915':{b:[18.6,25.6,48.0,51.7],shapes:[{pts:GALICIA_BORDER,color:'#6f7d6c'},{pts:FRONT_MAY15,color:'#c8553c',dash:[5,4],width:2}],
    cities:[[19.94,50.06,'Kraków'],[20.99,50.01,'Tarnów'],[21.16,49.66,'Gorlice'],[22.77,49.78,'Przemyśl'],[24.03,49.84,'Lwów'],[22.68,50.02,'Jarosław']],
    ownLabel:'ofensywa państw centralnych',note:'mapa poglądowa · szara: granica Galicji · przerywana: front 1 maja 1915'},
  '1919':{b:[13.6,19.4,51.0,53.9],shapes:[{pts:RISING_1919,close:true,fill:'#1b2a21',color:'#b69a5a'},{pts:BORDER_1914,color:'#6f7d6c'}],
    cities:[[16.93,52.41,'Poznań'],[14.55,52.34,'Frankfurt n. Odrą'],[18.0,53.12,'Bydgoszcz'],[16.57,51.84,'Leszno'],[18.09,51.76,'Kalisz']],
    foeLabel:'naloty niemieckie',ownLabel:'nalot odwetowy (wg relacji)',note:'mapa poglądowa · obszar powstania w lutym 1919 · szara: granica z 1914 r.'},
  '1920':{b:[18.0,27.6,49.2,54.6],shapes:[{pts:PL39,close:true,fill:'#17231c',color:'#6f7d6c'}],
    cities:[[21.01,52.23,'Warszawa'],[24.03,49.84,'Lwów'],[25.28,54.69,'Wilno'],[23.83,53.68,'Grodno'],[22.57,51.25,'Lublin'],[19.94,50.06,'Kraków'],[23.69,52.1,'Brześć'],[23.25,50.72,'Zamość']],
    foeLabel:'uderzenia Armii Czerwonej',ownLabel:'polskie uderzenia',note:'mapa poglądowa · zarys późniejszych granic II RP dla orientacji'}};
const BRIEFS={
  [STAGE_KRAKOW]:{map:'1939',at:[19.94,50.06],lines:['Świt 1 września. Luftwaffe bombarduje lotnisko Rakowice, ale myśliwce','121. Eskadry stoją już na polowym lotnisku w Balicach.','Przy starcie ginie kpt. Mieczysław Medwecki. Chwilę później ppor. Władysław','Gnyś zestrzeliwuje dwa Dorniery Do 17: pierwsze zwycięstwa aliantów w tej wojnie.'],game:'W grze: jeden samolot przeciw całemu nalotowi i bomby pod P.11c to fikcja.'},
  [STAGE_WARSZAWA]:{map:'1939',at:[21.01,52.23],lines:['Stolicy broni Brygada Pościgowa płk. Stefana Pawlikowskiego: pięć eskadr,','ponad pięćdziesiąt myśliwców P.11 i P.7 na polowych lotniskach pod miastem.','1 września pod Nieporętem przechwytuje wyprawę He 111 w osłonie Bf 110.','W sześć dni zgłasza ponad 40 zestrzeleń i traci większość własnych maszyn.'],game:'W grze: wyłamujące się bombowce i premia za miasto to wymysł zręcznościowy.'},
  [STAGE_RADOMSKO]:{map:'1939',at:[19.45,51.07],lines:['Brygada Bombowa płk. Władysława Hellera rzuca Karasie i Łosie na kolumny','pancerne idące od Częstochowy na Radomsko i Piotrków (2–4 września).','Ataki z małej wysokości opóźniają marsz, ale myśliwce i działka','przeciwlotnicze zadają załogom ciężkie straty.'],game:'W grze: samoładujące się bomby i nieomylny strzelec to fikcja.'},
  [STAGE_BZURA]:{map:'1939',at:[19.9,52.15],own:[[[19.2,52.3],[19.5,51.95]]],lines:['Największa bitwa kampanii. 9 września Armie „Poznań” i „Pomorze”','gen. Tadeusza Kutrzeby uderzają znad Bzury w skrzydło niemieckiej 8. Armii.','Lotnictwo Armii „Poznań”, z III/3 Dywizjonem Myśliwskim, walczy do połowy','września. W ostatnich dniach bitwy zmasowane naloty rozbijają przeprawy.'],game:'W grze: jeden most i jeden samolot nad nim to uproszczenie.'},
  1:{map:'1915',at:[21.16,49.66],own:[[[21.3,49.7],[22.3,49.86]]],lines:['Rankiem 2 maja 1915 r. niemiecka 11. Armia gen. Augusta von Mackensena','i austro-węgierska 4. Armia uderzają między Gorlicami a Tarnowem.','Po kilkugodzinnym ogniu artylerii, kierowanym też z samolotów, pęka front','rosyjskiej 3. Armii. Polacy służą w mundurach wszystkich trzech armii.'],game:'W grze: samotny zwiadowca rozstrzygający bitwę to fikcja.'},
  [STAGE_PRZEMYSL]:{map:'1915',at:[22.77,49.78],own:[[[22.1,50.0],[22.62,49.84]]],lines:['Twierdza Przemyśl skapitulowała przed Rosjanami 22 marca 1915 r.','Po przełamaniu pod Gorlicami wojska niemieckie i austro-węgierskie wracają','pod jej mury. 30–31 maja ciężkie moździerze kruszą północne forty,','a piechota bawarska wdziera się do Fortu XI „Duńkowiczki”.'],game:'W grze: fort zdobywany z powietrza to fikcja; lotnicy prowadzili rozpoznanie.'},
  2:{map:'1915',at:[22.77,49.78],own:[[[22.9,49.8],[23.85,49.84]]],lines:['3 czerwca 1915 r. wojska państw centralnych wkraczają do Przemyśla.','Rosjanie cofają się za San i dalej na wschód; 22 czerwca pada Lwów.','Zaczyna się wielki odwrót armii rosyjskiej z Galicji i Królestwa Polskiego.','Samoloty śledzą kolumny, mosty i przeprawy.'],game:'W grze: walka o jeden most na Sanie to scena umowna.'},
  [STAGE_LAWICA]:{map:'1919',at:[16.83,52.42],foe:[[[14.75,52.22],[16.55,52.3]]],own:[[[16.6,52.52],[14.8,52.44]]],lines:['Powstanie wielkopolskie wybucha 27 grudnia 1918 r. w Poznaniu.','Nocą 5/6 stycznia powstańcy zdobywają lotnisko Ławica i setki samolotów.','Niemieckie maszyny z Frankfurtu nad Odrą bombardują lotnisko.','Odwetowy nalot na Frankfurt 9 stycznia znamy tylko z relacji; bywa podważany.'],game:'W grze: nalot wygląda tak, jak opisują go wspomnienia.'},
  3:{map:'1920',at:[25.15,50.08],foe:[[[26.7,50.45],[25.5,50.18]]],own:[[[24.3,50.55],[24.95,50.22]]],lines:['Od 29 lipca do 3 sierpnia 1920 r. polska 2. i 6. Armia atakują pod Brodami','1. Armię Konną Siemiona Budionnego, idącą na Lwów.','Bitwę trzeba przerwać: dywizje jadą na północ, pod Warszawę.','Lotnicy, wśród nich Amerykanie z 7. Eskadry, szturmują kolumny jazdy.'],game:'W grze: pojedynek z pociągiem pancernym to scena umowna.'},
  [STAGE_LWOW]:{map:'1920',at:[24.03,49.84],foe:[[[25.5,50.15],[24.4,49.92]]],lines:['W połowie sierpnia 1920 r. Armia Konna podchodzi pod Lwów.','III Dywizjon Lotniczy mjr. Cedrica Fauntleroya z lotniska na Lewandówce','wykonuje 16–18 sierpnia po kilkadziesiąt lotów dziennie na kolumny jazdy.','17 sierpnia pod Zadwórzem ginie ponad 300 ochotników osłaniających miasto.'],game:'W grze: Ilja Muromiec nad Lwowem to fikcja.'},
  [STAGE_WKRA]:{map:'1920',at:[20.6,52.62],foe:[[[23.6,53.05],[21.5,52.7]],[[23.3,52.25],[21.6,52.22]]],own:[[[20.7,52.5],[21.15,52.85]],[[22.1,51.5],[22.4,52.4]]],lines:['Bitwa Warszawska. 14 sierpnia 1920 r. 5. Armia gen. Władysława Sikorskiego','uderza nad Wkrą na północne skrzydło wojsk Michaiła Tuchaczewskiego.','16 sierpnia rusza kontruderzenie znad Wieprza i pada Nasielsk.','W kilka dni odwraca się los wojny.'],game:'W grze: „eskadra asów” przeciwnika to fikcja.'},
  [STAGE_KOMAROW]:{map:'1920',at:[23.48,50.63],foe:[[[24.9,50.25],[23.85,50.55]]],own:[[[22.7,50.95],[23.3,50.72]]],lines:['31 sierpnia 1920 r. pod Komarowem koło Zamościa 1. Dywizja Jazdy','płk. Juliusza Rómmla rozbija oddziały 1. Armii Konnej.','To największa bitwa kawalerii tej wojny; szarże toczą się o wzgórze 255.','Armia Konna wycofuje się na wschód.'],game:'W grze: kolumna pancerna jako główny przeciwnik to uproszczenie.'},
  [STAGE_NIEMEN]:{map:'1920',at:[23.83,53.68],own:[[[22.7,53.5],[23.6,53.65]],[[23.3,54.12],[25.1,53.92]]],lines:['Ostatnia wielka bitwa wojny, 20–26 września 1920 r.','Wojska Józefa Piłsudskiego wiążą przeciwnika pod Grodnem, a grupa','manewrowa obchodzi go od północy, przez Sejny i Druskieniki na Lidę.','Grodno pada nocą 25/26 września; 12 października zostaje podpisany rozejm.'],game:'W grze: fort jako jeden wielki cel to uproszczenie.'}};
// The order card: what the sortie is for, in a headline and two or three short lines.
const GOALS={
  1:['WESPRZYJ SZTURM NA GÓRĘ CMENTARNĄ','Leć doliną Ropy nad rosyjskie okopy','Bomby na baterie i składy amunicji','Nad wzgórzem czeka Morane-Saulnier L'],
  [STAGE_PRZEMYSL]:['UCISZ BATERIE FORTU XI','Po drodze wysadzaj parki amunicyjne','Pancerza baterii karabin nie ruszy','Strzelaj w wózki z amunicją tuż przy działach'],
  2:['UTRZYMAJ NIEBO NAD SANEM','Leć wzdłuż rzeki, nad most pod Przemyślem','Zbieraj zasobniki na spadochronach','Nadlatuje czterosilnikowy Ilja Muromiec'],
  [STAGE_LAWICA]:['SPAL TRZY HANGARY WE FRANKFURCIE','Zimowy lot odwetowy za Odrę','Samoloty na płycie płoną parami','Nie daj maszynom uciec z pasa'],
  3:['ZATRZYMAJ POCIĄG PANCERNY POD BRODAMI','Szturmuj kolumny Armii Konnej','Uważaj na patrole i balon obserwacyjny','Pociąg rozbijaj wagon po wagonie'],
  [STAGE_LWOW]:['OBROŃ PRZEDMIEŚCIA LWOWA','Ucisz baterie pod miastem','Kolumny jazdy idą na rogatki','Nad miasto ciągnie czerwony Ilja Muromiec'],
  [STAGE_WKRA]:['OCZYŚĆ NIEBO PODCZAS ATAKU','Bombarduj przeprawy na rzece','W finale: trzech asów na SPAD-ach'],
  [STAGE_KOMAROW]:['ROZBIJ KOLUMNĘ PANCERNĄ POD KOMAROWEM','Szarżujące ławy jazdy to tutaj cel','Niebo prawie puste, patrz w dół','Przy wzgórzu 255: trzy samochody pancerne'],
  [STAGE_NIEMEN]:['ZDOBĄDŹ FORT POD GRODNEM','Bombarduj barki na Niemnie','Najpierw działa na barkach fortu','Dopiero potem otworzy się kazamata'],
  [STAGE_KRAKOW]:['OBROŃ KRAKÓW PRZED NALOTEM','Stukasy nurkują ze świstem: zejdź im z celu','Przerwij nalot klucza Dornierów','Każda seria bomb na miasto zabiera premię'],
  [STAGE_WARSZAWA]:['NIE PRZEPUŚĆ BOMBOWCÓW NAD WARSZAWĘ','Bf 110 osłaniają wyprawę','He 111, który minie dół ekranu, trafia w miasto','W finale pięć Heinkli: łap te, które się wyłamują'],
  [STAGE_RADOMSKO]:['ROZBIJ KOLUMNĘ PANCERNĄ POD RADOMSKIEM','Czołgi niszczą bomby i rakiety (R)','Trafiona cysterna zabiera sąsiadów','Myśliwce siadają na ogon: strzelec pilnuje tyłu'],
  [STAGE_BZURA]:['OSŁOŃ MOST NA BZURZE','Kolumna musi przejść na drugi brzeg','Zestrzel Stukasy, zanim zrzucą bomby','Szturmowce wpadają z boków ekranu']};
// The situation, two lines of fact above the goal: who is attacking, what is at stake.
const SITS={
  1:['Świt 2 maja 1915. Po czterech godzinach ognia artylerii piechota','gen. von Mackensena rusza na okopy. O Górę Cmentarną w Gorlicach trwa zacięta walka.'],
  [STAGE_PRZEMYSL]:['Koniec maja 1915. Twierdza Przemyśl od marca jest w rosyjskich rękach.','Pod jej północne forty podeszły pułki bawarskie z najcięższą artylerią.'],
  2:['Czerwiec 1915. Przemyśl odbity, Rosjanie cofają się za San ku Lwowowi.','Sztab chce wiedzieć, co dzieje się na mostach i drogach odwrotu.'],
  [STAGE_LAWICA]:['Styczeń 1919. Powstańcy wielkopolscy trzymają zdobyte lotnisko Ławica.','Niemieckie samoloty z Frankfurtu nad Odrą zrzucają na nie bomby.'],
  3:['Przełom lipca i sierpnia 1920. Armia Konna Budionnego prze na Lwów.','Polska 2. i 6. Armia próbują zatrzymać ją pod Brodami.'],
  [STAGE_LWOW]:['Połowa sierpnia 1920. Armia Konna stoi u bram Lwowa, piechoty brakuje.','Lotnicy z Lewandówki startują raz za razem, żeby zatrzymać jazdę.'],
  [STAGE_WKRA]:['14 sierpnia 1920. Armia Czerwona stoi pod Warszawą i obchodzi ją od północy.','5. Armia gen. Sikorskiego rusza do natarcia nad Wkrą.'],
  [STAGE_KOMAROW]:['31 sierpnia 1920. Armia Konna, osaczona pod Zamościem, przebija się na wschód.','Drogę zagradza jej 1. Dywizja Jazdy płk. Rómmla.'],
  [STAGE_NIEMEN]:['Wrzesień 1920. Po klęsce pod Warszawą Tuchaczewski odbudowuje front nad Niemnem.','Piłsudski uderza na Grodno i obchodzi je od północy.'],
  [STAGE_KRAKOW]:['1 września 1939, świt. Bez wypowiedzenia wojny Luftwaffe uderza na Kraków.','121. Eskadra Myśliwska startuje z polowego lotniska w Balicach.'],
  [STAGE_WARSZAWA]:['1 września 1939. Wyprawy bombowe idą na Warszawę od strony Prus Wschodnich.','Brygada Pościgowa wychodzi im naprzeciw.'],
  [STAGE_RADOMSKO]:['3 września 1939. Niemieckie dywizje pancerne przełamały front pod Częstochową','i szosą na Radomsko idą w głąb kraju. Brygada Bombowa ma je opóźnić.'],
  [STAGE_BZURA]:['16 września 1939. Zwrot zaczepny nad Bzurą załamał się; armie gen. Kutrzeby','przebijają się ku Warszawie. Nad przeprawami krąży Luftwaffe.']};
const MAP={x:117,y:168,w:366,h:300};
let mapB=THEATRES['1939'].b;
const mapXY=([lon,lat])=>[MAP.x+(lon-mapB[0])/(mapB[1]-mapB[0])*MAP.w,MAP.y+(mapB[3]-lat)/(mapB[3]-mapB[2])*MAP.h];
function endBrief(all){if(!briefing||briefing.age<.5)return false;keys[' ']=false;if(briefing.page===0&&!all&&BRIEFS[briefing.n]){briefing.page=1;briefing.age=0;return true}briefing=null;return true}
function mapArrow(a,b,k,color){
  const [x0,y0]=mapXY(a),[x1,y1]=mapXY(b),x=x0+(x1-x0)*k,y=y0+(y1-y0)*k,an=Math.atan2(y1-y0,x1-x0);
  ctx.strokeStyle=color;ctx.fillStyle=color;ctx.lineWidth=3.2;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x,y);ctx.stroke();
  ctx.beginPath();ctx.moveTo(x+Math.cos(an)*9,y+Math.sin(an)*9);ctx.lineTo(x+Math.cos(an+2.5)*8,y+Math.sin(an+2.5)*8);ctx.lineTo(x+Math.cos(an-2.5)*8,y+Math.sin(an-2.5)*8);ctx.closePath();ctx.fill();
}
// Page 0: the order. The ground ahead rolls past underneath as a preview of the run-in, between
// two black bars, and the goal is typed out. Page 1 (drawBrief) is the history with its map.
function typed(text,from,a,rate=38){return text.slice(0,Math.max(0,Math.floor((a-from)*rate)))}
function drawGoal(){
  const g=GOALS[briefing.n],info=STAGE_INFO[briefing.n]||{},a=briefing.age;
  ctx.save();ctx.beginPath();ctx.rect(0,57,600,743);ctx.clip();
  const keep=t;try{t=Math.min(44,22+a*1.4);background()}catch(e){}t=keep;
  drawMissionIllustration(briefing.n,{x:0,y:169,w:600,h:365});
  ctx.fillStyle='#050a08';ctx.globalAlpha=.2;ctx.fillRect(0,57,600,743);ctx.globalAlpha=1;
  const bar=clamp(a/.5,0,1);ctx.fillRect(0,57,600,112*bar);ctx.fillRect(0,800-262*bar,600,262*bar);
  for(let k=0;k<12;k++){ctx.globalAlpha=bar*(1-k/12)*.9;ctx.fillRect(0,169+k*4,600,4);ctx.fillRect(0,534-k*4,600,4)}
  ctx.globalAlpha=bar;centerText('ROZKAZ BOJOWY · ETAP '+(info.roman||''),92,12,'#8e9b84');centerText(info.title||'',126,30,'#e1bd6d');centerText(info.date||'',149,13,'#b6c4a6');
  ctx.globalAlpha=1;const sit=SITS[briefing.n]||[];let from=.5;
  sit.forEach((line,k)=>{ctx.textAlign='center';ctx.font='italic 13px Georgia';ctx.fillStyle='#b6c4a6';ctx.fillText(typed(line,from,a,60),300,566+k*19);from+=line.length/60+.15});
  ctx.globalAlpha=clamp((a-from)/.3,0,1);centerText('— CEL MISJI —',618,12,'#c8553c');ctx.globalAlpha=1;from+=.3;
  ctx.textAlign='center';ctx.font='bold 20px Georgia';ctx.fillStyle='#f0deaa';ctx.fillText(typed(g[0],from,a),300,648);from+=g[0].length/38+.25;
  for(let k=1;k<g.length;k++){const line='▸ '+g[k];centerText(typed(line,from,a,46),652+k*24,14,'#e8dfc7');from+=line.length/46+.2}
  if(a>.5){ctx.globalAlpha=.6+.4*Math.sin(a*5);centerText(BRIEFS[briefing.n]?'SPACJA — DALEJ':'SPACJA — DO MASZYN',756,16,'#ffe09a');ctx.globalAlpha=.75;if(BRIEFS[briefing.n])centerText('ENTER — od razu do maszyn',776,11,'#8e9b84');ctx.globalAlpha=1}
  ctx.restore();
}
function drawBrief(){
  const b=BRIEFS[briefing.n],info=STAGE_INFO[briefing.n]||{},a=briefing.age;
  ctx.save();ctx.fillStyle='#0c1713';ctx.globalAlpha=.96;ctx.fillRect(0,57,600,743);ctx.globalAlpha=1;
  centerText('ODPRAWA · ETAP '+(info.roman||''),96,12,'#8e9b84');centerText(info.title||'',128,30,'#e1bd6d');centerText(info.date||'',150,13,'#b6c4a6');
  // The map draws itself, then the arrows, then the place.
  const th=THEATRES[b.map],foe=b.foe||th.foe||[],own=b.own||[];mapB=th.b;
  ctx.save();ctx.beginPath();ctx.rect(MAP.x-70,MAP.y-6,MAP.w+140,MAP.h+12);ctx.clip();
  for(const sh of th.shapes){const n=Math.max(2,Math.round(sh.pts.length*clamp(a/1.2,0,1)));
    ctx.beginPath();sh.pts.slice(0,n).forEach((p,i)=>{const [x,y]=mapXY(p);if(i)ctx.lineTo(x,y);else ctx.moveTo(x,y)});
    if(sh.close&&n>=sh.pts.length){ctx.closePath();ctx.fillStyle=sh.fill;ctx.fill()}ctx.setLineDash(sh.dash||[]);ctx.strokeStyle=sh.color;ctx.lineWidth=sh.width||1.6;ctx.lineJoin='round';ctx.stroke();ctx.setLineDash([])}
  ctx.restore();
  const [ax,ay]=mapXY(b.at);
  if(a>1){ctx.globalAlpha=clamp((a-1)/.5,0,1);ctx.font='9px monospace';ctx.textAlign='left';
    for(const [lon,lat,name]of th.cities){const [x,y]=mapXY([lon,lat]);if(Math.hypot(x-ax,y-ay)<16)continue;ctx.fillStyle='#9fae96';ctx.beginPath();ctx.arc(x,y,2,0,7);ctx.fill();ctx.fillText(name,x+5,y+3)}ctx.globalAlpha=1}
  if(a>1.4)for(const [p,q]of foe)mapArrow(p,q,clamp((a-1.4)/1.1,0,1),'#c8553c');
  if(a>2.4)for(const [p,q]of own)mapArrow(p,q,clamp((a-2.4)/.9,0,1),'#f0e6c8');
  if(a>2){const k=clamp((a-2)/.4,0,1);ctx.strokeStyle='#ffe09a';ctx.lineWidth=2;ctx.globalAlpha=k;ctx.beginPath();ctx.arc(ax,ay,7+3*Math.sin(a*5),0,7);ctx.stroke();ctx.fillStyle='#ffe09a';ctx.beginPath();ctx.arc(ax,ay,3,0,7);ctx.fill();
    ctx.font='bold 11px Georgia';ctx.textAlign=ax>300?'right':'left';ctx.fillText(info.title||'',ax+(ax>300?-14:14),ay-10);ctx.globalAlpha=1}
  ctx.font='9px monospace';ctx.textAlign='left';let lx=44;
  if(foe.length){ctx.fillStyle='#c8553c';ctx.fillText('▬▶ '+th.foeLabel,lx,484);lx=250}if(own.length){ctx.fillStyle='#f0e6c8';ctx.fillText('▬▶ '+th.ownLabel,lx,484)}
  ctx.textAlign='right';ctx.fillStyle='#5f6d5e';ctx.fillText(th.note,556,500);
  b.lines.forEach((line,i)=>{const k=clamp((a-2.6-i*.5)/.5,0,1);if(k<=0)return;ctx.globalAlpha=k;centerText(line,534+i*23,14,'#e8dfc7')});
  const kg=clamp((a-2.6-b.lines.length*.5)/.5,0,1);ctx.globalAlpha=kg;centerText(b.game,534+b.lines.length*23+16,12,'#a7c8b0');ctx.globalAlpha=1;
  if(a>.5){ctx.globalAlpha=.6+.4*Math.sin(a*5);centerText('SPACJA — DO MASZYN',722,16,'#ffe09a');ctx.globalAlpha=1}
  ctx.restore();
}

// On a computer the order card is laid out like the user's mock-up: the mission's ground large on
// top (the map of the theatre small in its corner), the order under it, the goal, two hints and one
// warning, and a big ROZPOCZNIJ LOT that the mouse and ENTER both press. SPACE (or a click
// elsewhere) still turns to the history page with the large map. Phones keep drawGoal.
const deskBrief=()=>typeof document!=='undefined'&&!!document.body&&!!document.body.classList&&document.body.classList.contains('dfly');
const ORDER_ART={x:14,y:14,w:572,h:400},ORDER_MAP={x:438,y:28,w:134,h:100},ORDER_GO={x:36,y:706,w:528,h:54};
// Dedicated briefing paintings; the terrain in flight keeps its original artwork.
const missionIllustrationFiles={1:'assets/gorlice-briefing-v1.jpg',[STAGE_PRZEMYSL]:'assets/przemysl-briefing-v2.webp',2:'assets/san-briefing-v2.jpg',[STAGE_LAWICA]:'assets/lawica-briefing-v2.jpg',3:'assets/brody-briefing-v1.jpg',[STAGE_LWOW]:'assets/lwow-briefing-v1.jpg',[STAGE_WKRA]:'assets/wkra-briefing-v1.jpg',[STAGE_KOMAROW]:'assets/komarow-briefing-v1.jpg',[STAGE_NIEMEN]:'assets/niemen-briefing-v1.jpg'};
missionIllustrationFiles[STAGE_WARSZAWA]='assets/warszawa-briefing-v1.webp';
missionIllustrationFiles[STAGE_KRAKOW]='assets/krakow-briefing-v2.webp';
missionIllustrationFiles[STAGE_BRZESKO]='assets/brzesko-briefing-v1.webp';
missionIllustrationFiles[STAGE_WESTERPLATTE]='assets/westerplatte-briefing-v1.webp';
missionIllustrationFiles[STAGE_HEL]='assets/hel-briefing-v1.webp';
missionIllustrationFiles[STAGE_RADOMSKO]='assets/radomsko-briefing-v1.webp';
missionIllustrationFiles[STAGE_WIZNA]='assets/wizna-briefing-v1.webp';
missionIllustrationFiles[STAGE_BZURA]='assets/bzura-briefing-v1.webp';
missionIllustrationFiles[STAGE_KRESY]='assets/kresy-briefing-v1.webp';
missionIllustrationFiles[STAGE_303A]='assets/303-pierwszy-briefing-v1.webp';
missionIllustrationFiles[STAGE_303B]='assets/303-oslona-briefing-v1.webp';
missionIllustrationFiles[STAGE_LONDYN]='assets/londyn-briefing-v1.webp';
missionIllustrationFiles[STAGE_DIEPPE]='assets/dieppe-briefing-v1.webp';
missionIllustrationFiles[STAGE_TUNIS]='assets/tunezja-briefing-v1.webp';
missionIllustrationFiles[STAGE_NORM]='assets/normandia-briefing-v1.webp';
missionIllustrationFiles[STAGE_V1]='assets/v1-briefing-v1.webp';
missionIllustrationFiles[STAGE_FAL]='assets/falaise-briefing-v1.webp';
missionIllustrationFiles[STAGE_WAW44]='assets/warszawa44-briefing-v1.webp';
missionIllustrationFiles[STAGE_DRESDEN]='assets/drezno-briefing-v1.webp';
missionIllustrationFiles[STAGE_LEGEND]='assets/antarktyda-briefing-v1.webp';
missionIllustrationFiles[STAGE_CZER]='assets/czerniakow-briefing-v1.webp';
missionIllustrationFiles[STAGE_MOS]='assets/moskwa-briefing-v1.webp';
missionIllustrationFiles[STAGE_STAL]='assets/stalingrad-briefing-v1.webp';
missionIllustrationFiles[STAGE_KURSK]='assets/kursk-briefing-v1.webp';
missionIllustrationFiles[STAGE_LENINO]='assets/lenino-briefing-v1.webp';
missionIllustrationFiles[STAGE_STUD]='assets/studzianki-briefing-v1.webp';
missionIllustrationFiles[STAGE_WOLF]='assets/wilczy-szaniec-briefing-v1.webp';
missionIllustrationFiles[STAGE_RIESE]='assets/riese-briefing-v1.webp';
missionIllustrationFiles[STAGE_GOLD]='assets/zloty-pociag-briefing-v1.webp';
const missionIllustrations={};
for(const [n,src]of Object.entries(missionIllustrationFiles)){
  const art=missionIllustrations[n]={image:new Image(),ready:false};
  art.image.onload=()=>{art.ready=true};
  art.load=()=>{if(!art.started){art.started=true;art.image.src=src}return art};
}
function drawMissionIllustration(n,r){
  const art=missionIllustrations[n];if(!art)return false;art.load();if(!art.ready)return false;
  const im=art.image,k=Math.max(r.w/im.naturalWidth,r.h/im.naturalHeight),w=r.w/k,h=r.h/k;
  ctx.drawImage(im,(im.naturalWidth-w)/2,(im.naturalHeight-h)/2,w,h,r.x,r.y,r.w,r.h);return true;
}
function wrapText(text,maxW,font){ctx.font=font;const out=[];let line='';
  for(const w of String(text).split(' ')){const tryL=line?line+' '+w:w;if(line&&ctx.measureText&&ctx.measureText(tryL).width>maxW){out.push(line);line=w}else line=tryL}
  if(line)out.push(line);return out}
function roundRect(x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.lineTo(x+w-r,y);ctx.quadraticCurveTo(x+w,y,x+w,y+r);ctx.lineTo(x+w,y+h-r);ctx.quadraticCurveTo(x+w,y+h,x+w-r,y+h);ctx.lineTo(x+r,y+h);ctx.quadraticCurveTo(x,y+h,x,y+h-r);ctx.lineTo(x,y+r);ctx.quadraticCurveTo(x,y,x+r,y);ctx.closePath()}
function ruleTitle(text,y,color,font){ctx.font=font;const w=ctx.measureText?ctx.measureText(text).width:200;ctx.strokeStyle='#b69a5a77';ctx.lineWidth=1;
  ctx.beginPath();ctx.moveTo(70,y-4);ctx.lineTo(300-w/2-14,y-4);ctx.moveTo(300+w/2+14,y-4);ctx.lineTo(530,y-4);ctx.stroke();ctx.textAlign='center';ctx.fillStyle=color;ctx.fillText(text,300,y)}
const hintsW=g=>g.length>2?262:540;
function drawOrderDesk(){
  const g=GOALS[briefing.n]||[],info=STAGE_INFO[briefing.n]||{},a=briefing.age,b=BRIEFS[briefing.n],fade=k=>clamp((a-k)/.4,0,1);
  ctx.save();ctx.fillStyle='#0f1c16';ctx.fillRect(0,0,600,800);
  // measure the text first; the picture gets whatever height is left above it
  const sit=(SITS[briefing.n]||[]).join(' ')||info.date||'';let sf=15,sl=wrapText(sit,540,'italic 15px Georgia');if(sl.length>2){sf=13;sl=wrapText(sit,552,'italic 13px Georgia')}sl=sl.slice(0,3);
  let gf=26;ctx.font='bold 26px Georgia';while(gf>15&&ctx.measureText&&ctx.measureText(g[0]||'').width>548){gf--;ctx.font='bold '+gf+'px Georgia'}
  const hints=g.slice(1,3).map(h=>wrapText(h,hintsW(g),'14px Georgia').slice(0,3)),hl=Math.max(1,...hints.map(h=>h.length));
  const wl=g[3]?wrapText('⚠  '+g[3],548,'13px Georgia').slice(0,2):[];
  const textH=26+50+sl.length*(sf+4)+20+32+30+hl*17+(wl.length?8+wl.length*16:0);
  const A={x:ORDER_ART.x,y:ORDER_ART.y,w:ORDER_ART.w,h:clamp(ORDER_GO.y-14-textH-ORDER_ART.y,190,ORDER_ART.h)};
  // the ground, drifting slowly as in the run-in
  ctx.save();roundRect(A.x,A.y,A.w,A.h,8);ctx.clip();
  const keep=t;try{t=24+Math.min(a,14)*.5;background()}catch(e){}t=keep;
  drawMissionIllustration(briefing.n,A);
  const sh=ctx.createLinearGradient?ctx.createLinearGradient(0,A.y+A.h*.55,0,A.y+A.h):null;
  if(sh){sh.addColorStop(0,'rgba(15,28,22,0)');sh.addColorStop(1,'rgba(15,28,22,1)');ctx.fillStyle=sh;ctx.fillRect(A.x,A.y,A.w,A.h)}
  ctx.restore();
  ctx.strokeStyle='#b69a5a66';ctx.lineWidth=1;roundRect(A.x,A.y,A.w,A.h,8);ctx.stroke();
  // the theatre, small, in the corner
  if(b&&THEATRES[b.map]){const th=THEATRES[b.map],m=ORDER_MAP,bb=th.b,xy=([lon,lat])=>[m.x+(lon-bb[0])/(bb[1]-bb[0])*m.w,m.y+(bb[3]-lat)/(bb[3]-bb[2])*m.h];
    ctx.globalAlpha=fade(.3);ctx.fillStyle='rgba(12,23,19,.86)';roundRect(m.x-6,m.y-6,m.w+12,m.h+26,6);ctx.fill();ctx.strokeStyle='#b69a5a99';ctx.stroke();
    ctx.save();ctx.beginPath();ctx.rect(m.x,m.y,m.w,m.h);ctx.clip();
    for(const p of th.shapes){ctx.beginPath();p.pts.forEach((q,i)=>{const [x,y]=xy(q);if(i)ctx.lineTo(x,y);else ctx.moveTo(x,y)});if(p.close){ctx.closePath();ctx.fillStyle=p.fill;ctx.fill()}ctx.strokeStyle=p.color;ctx.lineWidth=1;ctx.stroke()}
    for(const [p,q]of (b.own||[])){const [x0,y0]=xy(p),[x1,y1]=xy(q);ctx.strokeStyle='#f0e6c8aa';ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x1,y1);ctx.stroke()}
    for(const [p,q]of (b.foe||th.foe||[])){const [x0,y0]=xy(p),[x1,y1]=xy(q);ctx.strokeStyle='#c8553caa';ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x1,y1);ctx.stroke()}
    const [ax,ay]=xy(b.at);ctx.strokeStyle='#ffe09a';ctx.lineWidth=1.6;ctx.beginPath();ctx.arc(ax,ay,5+2*Math.sin(a*5),0,7);ctx.stroke();ctx.fillStyle='#ffe09a';ctx.beginPath();ctx.arc(ax,ay,2.2,0,7);ctx.fill();
    ctx.restore();ctx.font='9px monospace';ctx.textAlign='center';ctx.fillStyle='#a9b5a0';ctx.fillText('MAPA I HISTORIA · SPACJA',m.x+m.w/2,m.y+m.h+13);ctx.globalAlpha=1}
  // the order
  let y=A.y+A.h+24+Math.max(0,ORDER_GO.y-14-textH-ORDER_ART.y-A.h)*.45;ctx.globalAlpha=fade(.1);ruleTitle('ROZKAZ BOJOWY  ·  ETAP '+(info.roman||''),y,'#a9b5a0','13px Georgia');
  y+=48;ctx.textAlign='center';let tf=44;ctx.font='bold 44px Georgia';while(tf>26&&ctx.measureText&&ctx.measureText(info.title||'').width>556){tf--;ctx.font='bold '+tf+'px Georgia'}ctx.fillStyle='#f1e3bd';ctx.fillText(info.title||'',300,y);
  y+=4;ctx.font='italic '+sf+'px Georgia';ctx.fillStyle='#c9d1bd';ctx.textAlign='center';for(const l of sl){y+=sf+4;ctx.fillText(l,300,y)}
  y+=26;ctx.globalAlpha=fade(.5);ruleTitle('CEL MISJI',y,'#e1bd6d','bold 13px Georgia');
  y+=32;ctx.font='bold '+gf+'px Georgia';ctx.textAlign='center';ctx.fillStyle='#f0deaa';ctx.fillText(g[0]||'',300,y);
  // two hints side by side, then the warning
  y+=28;ctx.globalAlpha=fade(.8);ctx.font='14px Georgia';ctx.fillStyle='#e8dfc7';
  hints.forEach((ls,k)=>{const cx=hints.length===1?300:k?452:148;ls.forEach((l,j)=>ctx.fillText(l,cx,y+j*17))});
  if(hints.length>1){ctx.strokeStyle='#b69a5a55';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(300,y-13);ctx.lineTo(300,y+(hl-1)*17+4);ctx.stroke()}
  y+=(hl-1)*17;if(wl.length){y+=8;ctx.font='13px Georgia';ctx.fillStyle='#c9b48a';for(const l of wl){y+=16;ctx.fillText(l,300,y)}}briefing.textEnd=y;briefing.artH=A.h;
  // ROZPOCZNIJ LOT
  ctx.globalAlpha=fade(.5);const o=ORDER_GO,hot=briefHover,glow=.5+.5*Math.sin(a*4);
  const bg=ctx.createLinearGradient?ctx.createLinearGradient(0,o.y,0,o.y+o.h):null;if(bg){bg.addColorStop(0,hot?'#ffe7a6':'#f0d185');bg.addColorStop(1,hot?'#d9ad52':'#c39a45');ctx.fillStyle=bg}else ctx.fillStyle='#e1bd6d';
  // after a briefing film has ended the button calls a little louder
  const call=briefing.filmEnd==null?0:clamp((a-briefing.filmEnd-.4)/.8,0,1);
  ctx.shadowColor='rgba(255,224,154,'+(.25+.25*glow+.4*call*glow)+')';ctx.shadowBlur=14+20*call*glow;roundRect(o.x,o.y,o.w,o.h,6);ctx.fill();ctx.shadowBlur=0;ctx.strokeStyle='#ffe09a';ctx.lineWidth=1;ctx.stroke();
  if(call){const s=6*glow;ctx.save();ctx.globalAlpha*=call*(1-glow)*.7;ctx.strokeStyle='#ffe09a';ctx.lineWidth=1.5;roundRect(o.x-s,o.y-s,o.w+2*s,o.h+2*s,6+s);ctx.stroke();ctx.restore()}
  ctx.font='bold 26px Georgia';const lw=ctx.measureText?ctx.measureText('ROZPOCZNIJ LOT').width:220,lx=o.x+(o.w-106-(lw+38))/2;
  ctx.fillStyle='#1a1d12';ctx.beginPath();ctx.moveTo(lx,o.y+16);ctx.lineTo(lx+20,o.y+27);ctx.lineTo(lx,o.y+38);ctx.closePath();ctx.fill();
  ctx.textAlign='left';ctx.fillText('ROZPOCZNIJ LOT',lx+38,o.y+36);
  ctx.strokeStyle='#1a1d1288';ctx.beginPath();ctx.moveTo(o.x+o.w-106,o.y+12);ctx.lineTo(o.x+o.w-106,o.y+o.h-12);ctx.stroke();
  roundRect(o.x+o.w-88,o.y+14,70,26,4);ctx.lineWidth=1.4;ctx.strokeStyle='#1a1d12';ctx.stroke();ctx.font='bold 13px monospace';ctx.textAlign='center';ctx.fillText('ENTER',o.x+o.w-53,o.y+32);
  ctx.globalAlpha=fade(.9)*.85;ctx.font='12px Georgia';ctx.fillStyle='#8e9b84';ctx.fillText(b?'SPACJA — mapa i historia misji':'SPACJA — do maszyn',300,784);
  ctx.globalAlpha=1;ctx.restore();
}
let briefHover=false;
function orderPoint(e){const r=canvas.getBoundingClientRect?canvas.getBoundingClientRect():null;if(!r||!r.width)return null;return {x:(e.clientX-r.left)/r.width*600,y:(e.clientY-r.top)/r.height*800}}
const inRect=(p,o)=>p&&p.x>=o.x&&p.x<=o.x+o.w&&p.y>=o.y&&p.y<=o.y+o.h;
if(typeof addEventListener==='function')addEventListener('pointermove',e=>{if(!briefing||briefing.page!==0||!deskBrief()){if(briefHover){briefHover=false;canvas.style.cursor=''}return}
  const p=orderPoint(e),h=inRect(p,ORDER_GO);if(h!==briefHover){briefHover=h;canvas.style.cursor=h?'pointer':''}});
const briefStage=startStage;
startStage=function(n){briefStage(n);briefing=briefsOn&&(GOALS[n]||BRIEFS[n])?{n,age:0,page:GOALS[n]?0:1}:null};
// A new game sets up its first stage without startStage (Gorlice), so the card is put up here.
const briefStart=start;
start=function(){const before=credits;briefStart();if(credits<before&&briefsOn&&!briefing&&(GOALS[stage]||BRIEFS[stage]))briefing={n:stage,age:0,page:GOALS[stage]?0:1}};
// Narrator and music (ElevenLabs Music, one track per campaign). The order card is read aloud (voice
// "George", eleven_multilingual_v2); a quiet looping bed plays under both pages and fades out
// when the flight starts. SPACE cuts the voice. Both follow the master mute (M).
// Briefings re-recorded in Jakub's own voice keep their file names; the revision makes browsers
// (GitHub Pages lets them keep a file 10 minutes) fetch the new take. Bump it on every new take.
const VOICE_REV={'gorlice.mp3':4,'przemysl.mp3':3,'san.mp3':4,'lawica.mp3':3,'brody.mp3':3,'lwow.mp3':3,'wkra.mp3':3,'komarow.mp3':3,'niemen.mp3':3,'radio-mission.mp3':2,'radio-campaign.mp3':2,'krakow.mp3':3,'westerplatte.mp3':3,'warszawa.mp3':3,'radomsko.mp3':3,'hel.mp3':3,'brzesko.mp3':4,'wizna.mp3':4,'bzura.mp3':3,'kresy.mp3':4,'dyw303-pierwsze.mp3':3,'dyw303-kent.mp3':3,'londyn.mp3':3,'west-dieppe.mp3':2,'west-tunezja.mp3':2,'w44-normandia.mp3':2,'w44-v1.mp3':2,'w44-falaise.mp3':2,'w44-warszawa.mp3':2,'w45-drezno.mp3':2,'w45-legenda.mp3':2,'e41-moskwa.mp3':3,'e42-stalingrad.mp3':2,'e42-kursk.mp3':2,'e42-lenino.mp3':2,'e42-studzianki.mp3':2,'e44-czerniakow.mp3':2,'e45-wilczy-szaniec.mp3':2,'e45-riese.mp3':2,'e45-zloty-pociag.mp3':2};
const voiceUrl=src=>{if(!src)return src;const v=VOICE_REV[src.split('/').pop()];return v?src+'?v='+v:src};
const VO='assets/audio/voice/',BRIEF_VOICES={1:VO+'gorlice.mp3',[STAGE_PRZEMYSL]:VO+'przemysl.mp3',2:VO+'san.mp3',[STAGE_LAWICA]:VO+'lawica.mp3',3:VO+'brody.mp3',[STAGE_LWOW]:VO+'lwow.mp3',[STAGE_WKRA]:VO+'wkra.mp3',[STAGE_KOMAROW]:VO+'komarow.mp3',[STAGE_NIEMEN]:VO+'niemen.mp3',[STAGE_KRAKOW]:VO+'krakow.mp3',[STAGE_WARSZAWA]:VO+'warszawa.mp3',[STAGE_RADOMSKO]:VO+'radomsko.mp3',[STAGE_BZURA]:VO+'bzura.mp3'},
  briefBedFor=n=>n>8?'assets/audio/brief-bed-1939.mp3':'assets/audio/brief-bed.mp3',BED_VOLUME=.3,VOICE_DELAY=.6;
// One voice player and one bed player per campaign, made once and reused: Chrome refuses new
// media players after a few dozen, and the game itself already keeps a pool of them.
const briefSound={beds:{},bed:null,voice:null,voiceFor:null,bedLevel:0};
function briefAudioOk(){return typeof Audio!=='undefined'&&!muted}
function stopVoice(){if(briefSound.voice&&!briefSound.voice.paused)briefSound.voice.pause()}
function bedFor(n){const src=briefBedFor(n);if(!briefSound.beds[src]){const a=new Audio(src);a.loop=false;a.preload='auto';briefSound.beds[src]=a}return briefSound.beds[src]}
function tickBriefSound(dt){
  const s=briefSound,on=briefing&&state==='play'&&!paused&&briefAudioOk();
  if(on){
    if(typeof stopRadio==='function')stopRadio();
    if(!musicMuted){
      const bed=bedFor(briefing.n);
      if(s.bed&&s.bed!==bed){s.bed.pause();s.bedLevel=0}
      if(s.bedFor!==briefing){s.bedFor=briefing;bed.currentTime=0}
      s.bed=bed;s.bedLevel=Math.min(BED_VOLUME,s.bedLevel+dt*.5);bed.volume=s.bedLevel;
      if(bed.paused&&!bed.ended)bed.play().catch(()=>{})
    }else if(s.bed){s.bed.pause();s.bedLevel=0}
    const src=voiceUrl(BRIEF_VOICES[briefing.n]);
    // back from a pause: the voice goes on where it stopped
    if(briefing.page===0&&s.voiceFor===briefing&&s.voice&&s.voice.paused&&!s.voice.ended&&s.voice.currentTime>0)s.voice.play().catch(()=>{});
    if(briefing.page===0&&src&&s.voiceFor!==briefing&&briefing.age>=VOICE_DELAY){
      s.voiceFor=briefing;s.voice??=new Audio();s.voice.pause();s.voice.src=src;s.voice.volume=1;s.voice.play().catch(()=>{})}
    if(briefing.page!==0)stopVoice();
  }else{
    stopVoice();
    if(s.bed){s.bedLevel=Math.max(0,s.bedLevel-dt*(muted||paused?9:.35));s.bed.volume=s.bedLevel;if(s.bedLevel<=0){s.bed.pause();s.bed=null}}
  }
}
// The flight music waits until the briefing is over.
const briefArcadeTick=arcadeTick;
// Under a briefing the engine, wind and guns-in-the-distance loops drop to a murmur.
// update() (and so tickBriefSound) stops while paused and after leaving a flight, so this tick,
// which runs every frame, silences the briefing voice and bed whenever no briefing is being shown.
arcadeTick=function(dt){briefArcadeTick(dt);
  if(!(briefing&&state==='play'&&!paused)){stopVoice();const s=briefSound;if(s.bed&&!s.bed.paused){s.bed.pause();s.bedLevel=0}if(state!=='play'){s.bed=null;s.voiceFor=null}}
  if(!briefing)return;
  if(typeof warTrack!=='undefined'&&warTrack&&!warTrack.paused)warTrack.pause();
  if(typeof sampleAudio!=='undefined')for(const id of ['engine','wind','artillery']){const m=sampleAudio.tracks[id];if(m)m.volume=Math.min(m.volume,id==='engine'?.08:.02)}
  if(typeof battleAudio!=='undefined'&&battleAudio.ready&&typeof audioParam==='function')audioParam(battleAudio.engineBus.gain,.08,.2)};
// The radio call after a mission: "Misja wykonana! Dobra robota!" (or the campaign's end),
// George again, filtered and with static so it sounds like a radio set. One reused player.
const RADIO={mission:voiceUrl('assets/audio/voice/radio-mission.mp3'),campaign:voiceUrl('assets/audio/voice/radio-campaign.mp3')},RADIO_AT=.5;
let radioPlayer=null,radioFor=null;
// Fetched ahead, at load: played only when it is needed, a late download would start the call
// over the next briefing. And it never plays past the start of the next briefing (tickBriefSound).
const radioCache=typeof Audio!=='undefined'?Object.fromEntries(Object.entries(RADIO).map(([k,src])=>{const a=new Audio();a.preload='auto';a.src=src;return [k,a]})):{};
function stopRadio(){if(radioPlayer&&!radioPlayer.paused)radioPlayer.pause()}
const radioTick=arcadeTick;
arcadeTick=function(dt){radioTick(dt);
  if(state!=='departure'||typeof victoryFlight==='undefined'||!victoryFlight||victoryFlight===radioFor||victoryFlight.age<RADIO_AT)return;
  radioFor=victoryFlight;if(muted||typeof Audio==='undefined')return;
  const last=typeof CAMPAIGNS!=='undefined'&&CAMPAIGNS[campaignPick]&&stage===CAMPAIGNS[campaignPick].last&&(typeof practice==='undefined'||practice===null);
  stopRadio();radioPlayer=radioCache[last?'campaign':'mission']||new Audio(last?RADIO.campaign:RADIO.mission);
  // still not loaded well into the fly-away: skip the call rather than let it run into the briefing
  if(radioPlayer.readyState<2&&victoryFlight.age>1.5)return;radioPlayer.currentTime=0;radioPlayer.volume=.9;radioPlayer.play().catch(()=>{})};
const briefUpdate=update;
update=function(dt){tickBriefSound(dt);if(briefing&&state==='play'&&!paused){briefing.age+=dt;keys.b=keys.shift=false;return}if(state!=='play')briefing=null;briefUpdate(dt)};
const briefDraw=draw;
draw=function(){briefDraw();if(briefing&&state==='play'&&!paused){if(briefing.page===0){if(deskBrief())drawOrderDesk();else drawGoal()}else drawBrief()}};
addEventListener('keydown',e=>{if(briefing&&!e.repeat&&(e.key===' '||e.key==='Enter'))endBrief(e.key==='Enter')});
const briefPointer=canvas.onpointerdown;
canvas.onpointerdown=e=>{if(briefing&&state==='play'){if(briefing.page===0&&deskBrief()&&inRect(orderPoint(e),ORDER_GO)){if(endBrief(true)){briefHover=false;canvas.style.cursor=''}return}endBrief();return}briefPointer(e)};
// Słotwina-Brzesko, 5 September 1939 (brzesko-1939.js).
BRIEFS[STAGE_BRZESKO]={map:'1939',at:[20.61,49.97],foe:[[[19.3,50.25],[20.4,50.0]]],lines:['Od 4 września niemieckie lotnictwo atakuje węzeł kolejowy Słotwina-Brzesko.','Koleją na wschód jadą pociągi z ewakuowanymi i uchodźcami ze Śląska.','5 września po południu bomby spadają na pociąg ewakuacyjny na stacji.','Ginie około 200–300 cywilów. Brzesko wspomina ich co roku 5 września.'],game:'W grze: polski myśliwiec broniący stacji to fikcja. Pamięci ofiar.'};
GOALS[STAGE_BRZESKO]=['OBROŃ POCIĄG NA STACJI SŁOTWINA','Heinkle przelatują nad torem: zestrzel je przed zrzutem','Stukasy nurkują na wagony: przerwij nurkowanie','Każdy cały wagon to premia'];
SITS[STAGE_BRZESKO]=['5 września 1939, po południu. Na stacji Słotwina-Brzesko stoi pociąg','ewakuacyjny ze Śląska, pełen cywilów. Nadlatują niemieckie samoloty.'];
BRIEF_VOICES[STAGE_BRZESKO]=VO+'brzesko.mp3';
// 17 September 1939 (kresy-1939.js).
BRIEFS[STAGE_KRESY]={map:'1939',at:[24.55,48.72],foe:[[[27.2,50.2],[25.3,49.3]],[[27.0,52.6],[25.2,52.4]]],lines:['17 września 1939 r. Armia Czerwona bez wypowiedzenia wojny przekracza','wschodnią granicę. Resztki polskiego lotnictwa stoją na południowym wschodzie.','Nad stacją Tarnowica Leśna samotny P.11 zestrzeliwuje dwa z trzech SB;','pilota nie ustalono. Lotnictwo dostaje rozkaz przelotu do Rumunii.'],game:'W grze: trzy SB i ich powtarzane naloty to uproszczenie.'};
GOALS[STAGE_KRESY]=['ZATRZYMAJ BOMBOWCE SB NAD STACJĄ','Zwiadowcze R-5 lecą wolno, ale strzelec pilnuje tyłu','I-16 i dwupłatowe I-153 atakują falami','Trzy SB wracają nad stację, dopóki latają'];
SITS[STAGE_KRESY]=['17 września 1939, rano. Od wschodu wkracza Armia Czerwona; nad Kresami','pojawiają się samoloty z czerwonymi gwiazdami. Polscy piloci stają do walki.'];
BRIEF_VOICES[STAGE_KRESY]=VO+'kresy.mp3';

BRIEFS[STAGE_WESTERPLATTE]={map:'1939',at:[18.67,54.41],foe:[[[18.2,54.15],[18.6,54.38]]],lines:['1 września o 4:45 pancernik Schleswig-Holstein otwiera ogień na Westerplatte.','Wojskowej Składnicy Tranzytowej broni około 200 żołnierzy mjr. Henryka Sucharskiego.','2 września dwa naloty Stukasów niszczą wartownię nr 5 i koszary.','Załoga broni się siedem dni, do 7 września. Miała wytrwać dwanaście godzin.'],game:'W grze: polski myśliwiec nad Westerplatte to fikcja — nad półwyspem nie walczył żaden.'};
GOALS[STAGE_WESTERPLATTE]=['OBROŃ WARTOWNIE PRZED TRZEMA FALAMI NALOTU','Stukasy nurkują na wartownie: zestrzel je przed zrzutem','Pancernik w kanale strzela salwami: 3 bomby (B) i milknie — to premia','Każda cała wartownia i fala bez strat to punkty'];
SITS[STAGE_WESTERPLATTE]=['2 września 1939 roku, po południu. Nad Westerplatte nadlatują Stukasy,','w kanale portowym stoi pancernik Schleswig-Holstein.'];
BRIEF_VOICES[STAGE_WESTERPLATTE]=VO+'westerplatte.mp3';

BRIEFS[STAGE_HEL]={map:'1939',at:[18.80,54.60],foe:[[[18.3,54.85],[18.75,54.62]]],lines:['Półwyspu broni Rejon Umocniony Hel; flotą dowodzi kontradm. Józef Unrug.','3 września niszczyciel ORP Wicher i stawiacz min ORP Gryf odpierają atak','niemieckich niszczycieli, a po południu giną w porcie od bomb Luftwaffe.','Hel broni się najdłużej na wybrzeżu: kapituluje dopiero 2 października.'],game:'W grze: polski myśliwiec nad portem to fikcja, a okręty możesz ocalić.'};
GOALS[STAGE_HEL]=['OBROŃ OKRĘTY','Heinkle przelatują nad nabrzeżem: zestrzel je przed zrzutem','Stukasy nurkują na Wichra i Gryfa — okręty strzelają razem z tobą','Rozbitkowie · pozostań w zielonym kręgu 2,25 s (+500 pkt)'];
SITS[STAGE_HEL]=['3 września 1939 roku. W porcie wojennym na Helu stoją niszczyciel Wicher','i stawiacz min Gryf. Nad Zatokę Pucką nadlatują niemieckie bombowce.'];
BRIEF_VOICES[STAGE_HEL]=VO+'hel.mp3';

BRIEFS[STAGE_WIZNA]={map:'1939',at:[22.42,53.2],foe:[[[22.0,53.9],[22.38,53.25]]],lines:['Odcinek Wizna nad Narwią broni około 720 żołnierzy kpt. Władysława Raginisa.','Od 7 września naciera na nich XIX Korpus Armijny Guderiana — mówi się „40 na 1”.','Schrony ostrzeliwuje artyleria i bombardują Stukasy, a saperzy stawiają mosty na Narwi.','Pozycja pada 10 września. Raginis ginie w ostatnim schronie. To „polskie Termopile”.'],game:'W grze: polski myśliwiec nad Wizną to fikcja — nad pozycją nie walczył żaden.'};
GOALS[STAGE_WIZNA]=['BROŃ SCHRONÓW POD WIZNĄ','Stukasy nurkują na schrony: zestrzel je przed zrzutem','Saperzy stawiają mosty pontonowe: zerwij trzy przeprawy bombami (B)','Każdy cały schron to premia'];
SITS[STAGE_WIZNA]=['8 września 1939. Na wzgórzach nad Narwią bronią się schrony kpt. Raginisa,','a niemieccy saperzy stawiają mosty dla czołgów Guderiana.'];
BRIEF_VOICES[STAGE_WIZNA]=VO+'wizna.mp3';
// The West, 1940-1945 (anglia-1940.js): Britain and the coast of the continent.
THEATRES['1940']={b:[-6.5,9.5,47.6,56.2],shapes:[{pts:WEST_GB,close:true,fill:'#1b2a21',color:'#b69a5a'},{pts:WEST_COAST,color:'#b69a5a'}],cities:[[-0.12,51.5,'Londyn'],[2.35,48.86,'Paryż'],[1.85,50.95,'Calais'],[4.9,52.37,'Amsterdam']],
  foeLabel:'wyprawy Luftwaffe',ownLabel:'',note:'mapa poglądowa · wybrzeża w uproszczeniu'};
BRIEFS[STAGE_LONDYN]={map:'1940',at:[-0.42,51.55],foe:[[[1.9,50.95],[0.25,51.4]],[[1.6,50.5],[0.1,51.2]]],lines:['Latem 1940 r. Luftwaffe chce zniszczyć RAF przed inwazją na Wyspy.','Polski Dywizjon 303 lata z lotniska Northolt pod Londynem.','15 września na Londyn lecą dwie wielkie wyprawy Luftwaffe.','303 kończy bitwę jako najskuteczniejszy dywizjon myśliwski RAF.'],game:'W grze: jeden Hurricane przeciw całej wyprawie to uproszczenie.'};
GOALS[STAGE_LONDYN]=['ROZBIJ WYPRAWĘ NA LONDYN','Dorniery lecą kluczami prosto na miasto','Każdy, który minie dół ekranu, bombarduje Londyn','Messerschmitty spadają z góry na ogon'];
SITS[STAGE_LONDYN]=['15 września 1940, południe. Nad kanałem La Manche nadciąga wielka wyprawa:','Dorniery w osłonie Messerschmittów. Dywizjon 303 startuje z Northolt.'];
BRIEF_VOICES[STAGE_LONDYN]=VO+'londyn.mp3';
// Dywizjon 303: the two missions before London (dyw303.js).
BRIEFS[STAGE_303A]={map:'1940',at:[-0.42,51.55],foe:[[[1.9,50.95],[-0.1,51.8]]],lines:['Dywizjon 303 powstaje w sierpniu 1940 r. z polskich lotników w Northolt.','Anglicy każą mu najpierw ćwiczyć — po angielsku i w szyku RAF.','30 sierpnia, w locie ćwiczebnym z Blenheimami, pojawia się wyprawa Luftwaffe.','Por. Ludwik Paszkiewicz odrywa się od szyku i zestrzeliwuje Bf 110.'],game:'W grze: trzy Blenheimy do osłony i krąg Bf 110 to wymysł dla rozgrywki.'};
GOALS[STAGE_303A]=['OSŁOŃ BLENHEIMY','Lot ćwiczebny zamienia się w prawdziwą walkę','Bf 110 idą na Blenheimy — czerwony krąg to cel w opałach','Na koniec Bf 110 zamykają się w krąg obronny'];
SITS[STAGE_303A]=['30 sierpnia 1940, popołudnie. Ćwiczenia z Blenheimami nad Hertfordshire.','Radio melduje: nadlatuje niemiecka wyprawa. Por. Paszkiewicz wyłamuje się z szyku.'];
BRIEF_VOICES[STAGE_303A]=VO+'dyw303-pierwsze.mp3';
BRIEFS[STAGE_303B]={map:'1940',at:[-0.42,51.55],foe:[[[1.9,50.95],[0.19,51.27]],[[1.6,50.6],[0.3,51.1]]],lines:['Od 31 sierpnia Dywizjon 303 walczy jako jednostka bojowa.','Codziennie startuje przeciw wyprawom idącym nad Kent na Londyn.','6 września niemieckie myśliwce spadają na Polaków z góry.','Ranny i poparzony zostaje dowódca, mjr Zdzisław Krasnodębski.'],game:'W grze: imion kolegów nie podajemy, liczby są umowne.'};
GOALS[STAGE_303B]=['OSŁANIAJ KOLEGÓW','Trzy Hurricane\'y dywizjonu atakują bombowce','Messerschmitty siadają im na ogon — zestrzel je','Na koniec trzy klucze Dornierów'];
SITS[STAGE_303B]=['6 września 1940, rano. Nad Kentem ciągnie wyprawa na Londyn.','Koledzy idą na bombowce. Ty pilnujesz ich ogonów.'];
BRIEF_VOICES[STAGE_303B]=VO+'dyw303-kent.mp3';
// Dieppe 1942 and Tunisia 1943 (west-1942.js).
const TUN_COAST=[[6.9,36.88],[7.77,36.9],[8.6,36.95],[9.2,37.2],[9.87,37.27],[10.25,37.0],[10.18,36.8],[10.5,36.75],[11.05,37.08],[10.95,36.7],[10.6,36.4],[10.64,35.83],[10.83,35.77],[11.06,35.5],[10.76,34.74],[10.3,34.3],[10.1,33.88],[10.45,33.6],[10.9,33.8],[11.15,33.3],[11.5,33.15],[12.2,32.9]];
THEATRES['1943']={b:[6.5,12.8,32.4,38.2],shapes:[{pts:TUN_COAST,color:'#b69a5a'}],cities:[[10.18,36.8,'Tunis'],[9.87,37.27,'Bizerta'],[10.76,34.74,'Sfaks'],[10.1,33.88,'Gabes']],
  foeLabel:'Luftwaffe',ownLabel:'',note:'mapa poglądowa · wybrzeże w uproszczeniu'};
BRIEFS[STAGE_DIEPPE]={map:'1940',at:[-0.42,51.55],foe:[[[1.6,49.6],[1.1,50.0]],[[2.3,49.9],[1.2,50.1]]],lines:['Od 1941 r. polskie dywizjony latają na Spitfire’ach nad okupowaną Francję.','19 sierpnia 1942 r. alianci lądują w Dieppe — to operacja Jubilee.','Polskie Skrzydło osłania desant i okręty przed Luftwaffe.','Dywizjon 303 zgłasza tego dnia najwięcej zestrzeleń spośród dywizjonów RAF.'],game:'W grze: trzy okręty do osłony i liczby nalotów są umowne.'};
GOALS[STAGE_DIEPPE]=['OSŁANIAJ FLOTĘ','Dorniery idą na okręty — czerwony krąg to okręt w opałach','Na koniec flota się wycofuje, a Luftwaffe rzuca wszystko','Rozbitkowie · pozostań w zielonym kręgu 2,25 s (+500 pkt)'];
SITS[STAGE_DIEPPE]=['19 sierpnia 1942, przedpołudnie. Nad Dieppe trwa walka.','Okręty czekają na powrót żołnierzy. Fw 190 i Dorniery nadlatują od lądu.'];
BRIEF_VOICES[STAGE_DIEPPE]=VO+'west-dieppe.mp3';
BRIEFS[STAGE_TUNIS]={map:'1943',at:[10.1,33.6],foe:[[[10.2,36.7],[10.0,34.2]],[[9.6,36.4],[9.8,34.4]]],lines:['Na początku 1943 r. do Afryki Północnej przybywa piętnastu polskich pilotów.','To Polski Zespół Myśliwski — „Cyrk Skalskiego” — w składzie 145 Dywizjonu RAF.','Od marca do maja 1943 r. walczy nad Tunezją, aż do kapitulacji wojsk Osi.','Mjr Stanisław Skalski obejmuje potem brytyjski 601 Dywizjon — jako pierwszy Polak.'],game:'W grze: stanowiska do osłony i wyprawa Stuk to wymysł dla rozgrywki.'};
GOALS[STAGE_TUNIS]=['OSŁANIAJ STANOWISKA','Wolne polowanie nad pustynią Tunezji','Stuki nurkują na nasze stanowiska — zestrzel je przed zrzutem','Na koniec wielka wyprawa Ju 87'];
SITS[STAGE_TUNIS]=['Kwiecień 1943, Tunezja. Front przesuwa się na północ.','Cyrk Skalskiego leci na polowanie. Pod skrzydłami nasze czołgi i działa.'];
BRIEF_VOICES[STAGE_TUNIS]=VO+'west-tunezja.mp3';
// 1944 (west-1944.js): Normandy, the V-1, Falaise, the drops for Warsaw.
BRIEFS[STAGE_NORM]={map:'1940',at:[-0.6,49.2],foe:[[[0.4,48.4],[-0.4,49.05]],[[-1.2,48.2],[-0.7,49.0]]],lines:['6 czerwca 1944 r. alianci lądują w Normandii.','Polskie dywizjony myśliwskie osłaniają plaże, a Mustangi 133 Skrzydła','— w tym 315 Dywizjon — atakują niemieckie kolumny na drogach za frontem.','Każda zatrzymana ciężarówka to mniej amunicji i paliwa dla Niemców.'],game:'W grze: drogi, liczba pojazdów, rakiety i punkty są umowne.'};
GOALS[STAGE_NORM]=['ZATRZYMAJ KOLUMNY NA DROGACH','Ciężarówki i flak — ogień z karabinów','Czołgi — bomby (B) albo rakiety (R)','Każdy pojazd, który dojedzie na dół ekranu, wzmacnia front'];
SITS[STAGE_NORM]=['Czerwiec 1944, Normandia. Za plażami ciągną niemieckie posiłki.','315 Dywizjon wylatuje na rozpoznanie zbrojne nad bokażem.'];
BRIEF_VOICES[STAGE_NORM]=VO+'w44-normandia.mp3';
BRIEFS[STAGE_V1]={map:'1940',at:[0.55,51.2],foe:[[[1.9,50.6],[0.6,51.15]],[[2.2,50.9],[0.4,51.35]]],lines:['13 czerwca 1944 r. na Londyn spadają pierwsze bomby latające V-1.','Lecą nisko i szybko; dogonić je mogą tylko najszybsze myśliwce.','Polski 316 Dywizjon na Mustangach strąca ich tego lata 74.','Piloci przewracają też V-1 skrzydłem, by nie wybuchły im przed nosem.'],game:'W grze: zapora balonowa i salwa na końcu to uproszczenie.'};
GOALS[STAGE_V1]=['ZATRZYMAJ V-1 PRZED LONDYNEM','Strzał z bliska — wybuch rani i ciebie','Leć obok i trzymaj skrzydło przy skrzydle — V-1 się przewróci','Każda, która minie dół ekranu, spada na Londyn'];
SITS[STAGE_V1]=['Lipiec 1944, hrabstwo Kent. „Aleja bomb latających” prowadzi na Londyn.','Mustang 316 Dywizjonu patroluje nad sadami i chmielnikami.'];
BRIEF_VOICES[STAGE_V1]=VO+'w44-v1.mp3';
BRIEFS[STAGE_FAL]={map:'1940',at:[0.05,48.9],foe:[[[-0.6,48.75],[-0.05,48.88]]],own:[[[-0.3,49.3],[0.02,48.95]]],lines:['W sierpniu 1944 r. niemieckie armie w Normandii trafiają do kotła pod Falaise.','1 Dywizja Pancerna gen. Maczka zamyka go pod Chambois.','Na wzgórzu 262, nazwanym Maczugą, Polacy odpierają natarcia z obu stron','od 19 do 21 sierpnia — aż do nadejścia odsieczy.'],game:'W grze: Maczuga na dole ekranu i natarcia Tigerów są umowne.'};
GOALS[STAGE_FAL]=['BROŃ MACZUGI','Natarcia jadą z góry na wzgórze — zatrzymaj je, zanim podejdą','Uciekające kolumny w poprzek ekranu to dodatkowe punkty','Na koniec Tigery — dwie bomby (B) na każdego albo rakiety (R)'];
SITS[STAGE_FAL]=['20 sierpnia 1944, kocioł Falaise. Polscy pancerni są otoczeni na wzgórzu 262.','Niemcy próbują przebić się przez korytarz. Mustang wylatuje na wsparcie.'];
BRIEF_VOICES[STAGE_FAL]=VO+'w44-falaise.mp3';
THEATRES['1944']=Object.assign({},THEATRES['1939'],{foeLabel:'',ownLabel:'trasa zrzutów z Włoch',note:'mapa poglądowa · granice z 1939 r. · trasa z Brindisi wchodzi spoza mapy'});
BRIEFS[STAGE_WAW44]={map:'1944',at:[21.01,52.23],foe:[],own:[[[19.6,47.9],[20.4,50.0]],[[20.4,50.0],[21.0,52.15]]],lines:['1 sierpnia 1944 r. wybucha Powstanie Warszawskie.','Z Włoch, ponad 1300 km nad okupowaną Europą, lecą do Warszawy samoloty','polskiej 1586 Eskadry oraz załogi brytyjskie i południowoafrykańskie.','Zrzucają broń i leki nocą, nisko nad płonącym miastem; wielu nie wraca.'],game:'W grze: Halifax gracza, znaki i liczby zasobników są umowne.'};
GOALS[STAGE_WAW44]=['ZRZUĆ ZASOBNIKI POWSTAŃCOM','Zgraj celownik przed samolotem z krzyżem ognisk','Celownik zielony — zrzucaj (B)','Reflektor naprowadza flak; strzelec ogonowy broni przed Bf 110'];
SITS[STAGE_WAW44]=['Sierpień 1944, noc nad Warszawą. Miasto płonie, trwa piąty tydzień walk.','Halifax 1586 Eskadry schodzi nisko nad Śródmieście.'];
BRIEF_VOICES[STAGE_WAW44]=VO+'w44-warszawa.mp3';
// X. Dresden, 13/14 February 1945, and the bonus legend
THEATRES['1945']={b:[-3.5,15.5,48.6,55.4],shapes:[{pts:WEST_GB,close:true,fill:'#1b2a21',color:'#b69a5a'},{pts:WEST_COAST,color:'#b69a5a'}],cities:[[-0.12,51.5,'Londyn'],[13.4,52.52,'Berlin'],[12.37,51.34,'Lipsk'],[4.9,52.37,'Amsterdam']],
  foeLabel:'',ownLabel:'trasa strumienia bombowców',note:'mapa poglądowa · trasa uproszczona'};
BRIEFS[STAGE_DRESDEN]={map:'1945',at:[13.74,51.05],foe:[],own:[[[-0.42,53.35],[4.2,51.2]],[[4.2,51.2],[13.6,51.05]]],lines:['W nocy 13/14 lutego 1945 r. RAF Bomber Command atakuje Drezno.','W drugiej fali, wśród ponad 500 Lancasterów, lecą załogi polskiego','300 Dywizjonu z Faldingworth. Burza ogniowa zabija około 25 tysięcy ludzi,','głównie cywilów. Do dziś trwa spór, czy ten nalot był potrzebny.'],game:'W grze punkty są za przetrwanie i trafienie w znaczniki, nie za zniszczenie miasta.'};
GOALS[STAGE_DRESDEN]=['PRZETRWAJ LOT W STRUMIENIU','Flak: omijaj zaznaczone wybuchy, baterie ucisz bombą (B)','Czerwony krąg pod tobą: korkociąg (X) albo odejdź w bok','Nad celem trzy zielone znaczniki: celownik na nie i B. Potem powrót i lądowanie'];
SITS[STAGE_DRESDEN]=['Noc 13 lutego 1945. Strumień bombowców nad Rzeszą.','Lancaster 300 Dywizjonu leci w drugiej fali.'];
BRIEF_VOICES[STAGE_DRESDEN]=VO+'w45-drezno.mp3';
const ANT_COAST=[[-80,-73],[-70,-72.5],[-64,-66],[-58,-63.4],[-57,-64.5],[-61,-68],[-61,-74],[-48,-77.8],[-35,-77.5],[-25,-74],[-15,-71.5],[0,-70.2],[12,-70],[22,-69.8],[32,-69.4]];
const SAM_COAST=[[-49,-28.5],[-52,-32],[-56,-35],[-57.5,-38],[-62,-39],[-65,-42],[-64,-45],[-67.5,-46.5],[-69,-51],[-68.5,-53],[-65.5,-55],[-68,-55.6]];
THEATRES['legend']={b:[-78,30,-80,-28],shapes:[{pts:SAM_COAST,color:'#b69a5a'},{pts:ANT_COAST,color:'#9fc6d8'}],cities:[[-57.55,-38.0,'Mar del Plata'],[-58.4,-34.6,'Buenos Aires'],[5,-72.5,'Ziemia Królowej Maud']],
  foeLabel:'',ownLabel:'trasa U-530 i U-977 (lato 1945)',note:'mapa poglądowa · baza na Antarktydzie to legenda'};
BRIEFS[STAGE_LEGEND]={map:'legend',at:[0,-70.5],foe:[],own:[[[-28,-29],[-57.4,-37.8]]],lines:['Pod koniec wojny pilotów nad Niemcami ścigały świecące kule.','Nazwali je „foo fighters”; nikt ich nie wyjaśnił.','Latem 1945 r. U-530 i U-977 poddały się w Argentynie, co zrodziło legendę','o tajnej bazie U-bootów na Antarktydzie. Dowodów na nią nie ma.'],game:'Misja bonusowa: to legenda, nie historia. Wszystko tutaj jest wymyślone.'};
GOALS[STAGE_LEGEND]=['ZATOP LEGENDARNEGO U-BOOTA','Kilwater zdradza, gdzie się wynurzy: wtedy bomby (B) i rakiety (R)','Świecące kule z bliska zacinają karabiny','Rozbitkowie · pozostań w zielonym kręgu 2,25 s (+500 pkt)'];
SITS[STAGE_LEGEND]=['Gdzieś nad Oceanem Południowym. Rok niepewny.','Mustang leci nad krą. Na horyzoncie światła, których nie powinno być.'];
BRIEF_VOICES[STAGE_LEGEND]=VO+'w45-legenda.mp3';
// "Na Wschodzie": Stalingrad, Kursk, Lenino, Studzianki
THEATRES['east']={b:[19.5,46,47,56.3],shapes:[{pts:PL39,close:true,fill:'#1b2a21',color:'#6f7d6c'},...EAST_RIVERS.map(r=>({pts:r,color:'#5f8a94'}))],cities:EAST_TOWNS,
  foeLabel:'uderzenia niemieckie',ownLabel:'polskie natarcie',note:'mapa poglądowa · szary zarys: Polska w granicach z 1939 r.'};
BRIEFS[STAGE_MOS]={map:'east',at:[37.62,55.75],foe:[[[32.2,54.8],[37.0,55.65]]],own:[],lines:['W nocy z 21 na 22 lipca 1941 r. ponad dwieście bombowców rusza na Moskwę.','Miasta bronią setki reflektorów, artyleria, balony zaporowe i 6. Korpus Myśliwski.','W listopadzie, gdy front jest tuż pod miastem, alarmy ogłaszano około 45 razy.','Nasz pilot to wymyślony Polak, który po 1939 r. trafił do ZSRR i lata w radzieckim pułku.'],game:'W grze: liczby bombowców i flary zrzucane z myśliwca są umowne.'};
GOALS[STAGE_MOS]=['OBROŃ MOSKWĘ PRZED NALOTEM','He 111 widać w świetle: reflektor trzyma bombowiec, którego znajdzie','B zawiesza flarę, która rozświetla niebo (wraca co 11 s)','W świetle widzą też ciebie · omijaj balony zaporowe'];
SITS[STAGE_MOS]=['Listopad 1941, noc nad Moskwą. Mróz, ani jednego światła w oknach.','Jak-1 krąży nad dachami. Z ciemności dochodzi warkot silników.'];
BRIEF_VOICES[STAGE_MOS]=VO+'e41-moskwa.mp3';
BRIEFS[STAGE_STAL]={map:'east',at:[44.5,48.7],foe:[[[40.6,48.3],[44.2,48.7]]],own:[],lines:['Jesienią 1942 r. Armia Czerwona okrąża pod Stalingradem niemiecką 6. Armię.','Luftwaffe próbuje ją zaopatrywać z powietrza: Ju 52 lądują w kotle wśród śnieżyc.','Most powietrzny dowozi ułamek potrzeb; 2 lutego 1943 r. 6. Armia kapituluje.','Nasz pilot to wymyślony Polak, który po 1939 r. trafił do ZSRR i lata w radzieckim pułku.'],game:'W grze: liczby samolotów, śnieżyce i punktacja są umowne.'};
GOALS[STAGE_STAL]=['PRZERWIJ MOST POWIETRZNY','Ju 52 nadlatują z tyłu, od dołu ekranu','Każdy, który ucieknie górą, dowiózł zaopatrzenie do kotła','W śnieżycy widać tylko to, co blisko samolotu'];
SITS[STAGE_STAL]=['Styczeń 1943, step pod Stalingradem. Mróz i śnieżyca za śnieżycą.','Jak-1 startuje z polowego lotniska na polowanie na transportowce.'];
BRIEF_VOICES[STAGE_STAL]=VO+'e42-stalingrad.mp3';
BRIEFS[STAGE_KURSK]={map:'east',at:[36.73,51.04],foe:[[[36.0,50.3],[36.6,50.95]],[[35.6,52.6],[36.1,52.0]]],own:[],lines:['5 lipca 1943 r. Niemcy uderzają na łuk kurski: Tygrysy i nowe Pantery','idą na głęboką, wielopasową obronę radziecką. 12 lipca pod Prochorowką','dochodzi do słynnego starcia czołgów. Dziś wiadomo, że legenda „największej','bitwy pancernej” jest przesadzona, a straty radzieckie były tam wyższe.'],game:'W grze: Ił-2 i bomby PTAB są prawdziwe; kliny, liczby i punktacja — umowne.'};
GOALS[STAGE_KURSK]=['ZATRZYMAJ KLINY PANCERNE','Karabin nie przebije pancerza — B zrzuca dywan bomb PTAB (same się uzupełniają do 8), rakiety też działają','Nie puść czołgów przez linię obrony na dole','Na koniec Prochorowka: wesprzyj T-34 w pojedynkach'];
SITS[STAGE_KURSK]=['12 lipca 1943, łuk kurski. Upał, kurz i dym nad polami pszenicy.','Szturmowik Ił-2 leci nisko nad niemieckimi klinami pancernymi.'];
BRIEF_VOICES[STAGE_KURSK]=VO+'e42-kursk.mp3';
BRIEFS[STAGE_LENINO]={map:'east',at:[31.13,54.43],foe:[],own:[[[30.6,54.1],[31.05,54.38]]],lines:['1 Dywizja Piechoty im. Tadeusza Kościuszki, utworzona w ZSRR w 1943 r.,','idzie do pierwszej bitwy 12–13 października pod Lenino na Białorusi.','Żołnierze przechodzą pod ogniem przez bagnistą dolinę Mierieji;','słabo osłaniani z powietrza, tracą blisko jedną czwartą stanu.'],game:'W grze: grupy piechoty, gniazda KM i naloty Stukasów są umowne.'};
GOALS[STAGE_LENINO]=['OSŁANIAJ PRZEPRAWĘ PRZEZ MIERIEJĘ','Czerwony krąg: Stuka wybrała cel — zestrzel ją przed zrzutem','Strzelaj w gniazda KM na drugim brzegu','Piechota, która dojdzie do Trigubowej, jest bezpieczna'];
SITS[STAGE_LENINO]=['12 października 1943, rano. Mgła nad Mierieją.','Polska piechota rusza przez bagno, Jak-1 krąży nad przeprawą.'];
BRIEF_VOICES[STAGE_LENINO]=VO+'e42-lenino.mp3';
BRIEFS[STAGE_STUD]={map:'east',at:[21.43,51.62],foe:[[[20.9,51.8],[21.35,51.65]]],own:[],lines:['W sierpniu 1944 r. Armia Czerwona trzyma przyczółek za Wisłą pod Warką i Magnuszewem.','Pod Studziankami 1 Brygada Pancerna im. Bohaterów Westerplatte odpiera','od 9 do 16 sierpnia kontrataki dywizji „Hermann Göring”. Tego lata','nad Wisłą zaczyna też walczyć polski 1 Pułk Lotnictwa Myśliwskiego „Warszawa”.'],game:'W grze: załoga „Wiarusa” jest wymyślona; liczby czołgów i punktacja są umowne.'};
GOALS[STAGE_STUD]=['BROŃ STUDZIANEK','Stukasy nurkują na T-34 — zestrzel je przed zrzutem','Pantery idą od lasu: bomby (B), każda potrzebuje dwóch','Chroń załogę „Wiarusa”'];
SITS[STAGE_STUD]=['Sierpień 1944, przyczółek warecko-magnuszewski. Upał, piach i dym.','Polskie T-34 bronią wsi Studzianki, nad nimi krąży Jak-1.'];
BRIEF_VOICES[STAGE_STUD]=VO+'e42-studzianki.mp3';
BRIEFS[STAGE_CZER]={map:'east',at:[21.04,52.23],foe:[[[20.6,52.15],[20.98,52.22]]],own:[[[21.5,52.2],[21.08,52.23]]],lines:['Wrzesień 1944 r. Na Czerniakowie powstańcy i żołnierze 1 Armii WP bronią skrawka brzegu.','Od 13 do 22 września polski 2 Pułk Nocnych Bombowców „Kraków” zrzuca im żywność i broń.','Spadochronów nie ma. Worki lecą z wysokości od 100 do zaledwie 20 metrów.','Przyczółek pada 23 września. Wielu wziętych do niewoli Niemcy mordują.'],game:'W grze: szybowanie bez silnika nad celem, krzyże z ognisk i liczby są umowne.'};
GOALS[STAGE_CZER]=['ZRZUĆ WORKI DLA CZERNIAKOWA','X wyłącza silnik: reflektory cię nie słyszą, ale tracisz wysokość','B zrzuca worek — poniżej 100 m, wyżej się rozbije','Ponowne X włącza silnik i nabierasz wysokości'];
SITS[STAGE_CZER]=['Wrzesień 1944, noc nad Wisłą. Za rzeką płonie Czerniaków.','Z Pragi startuje drewniany Po-2. W kabinie obserwatora worki z żywnością i amunicją.'];
BRIEF_VOICES[STAGE_CZER]=VO+'e44-czerniakow.mp3';
// Goals and titles are written in capitals; the side panels show them in sentence case. Lowering the
// whole line also lowered names ("stacji słotwina"), so names, abbreviations and Roman numerals come back.
const PROPER_WORDS=new Set(('górę cmentarną sanem brodami lwowa wkrą komarowem grodnem frankfurcie kraków krakowa warszawę warszawy warszawa radomskiem bzurze bzura '+
  'słotwina słotwiny brzesko londyn londynem londynu blenheimy maczugi mierieję mieriei studzianek studzianki anglię dieppe skalskiego normandia falaise drezno '+
  'czerniaków czerniakowa moskwa moskwę kreml stalingrad kursk lenino gorlice brody lwów komarów niemnem przemyśl ławica radomsko kresy wisłą wisłę szaniec szańcu szańca prochorowka trigubowa trigubowej wiarusa wiarus').split(' '));
function plSentence(s,everyWord){
  const lower=String(s||'').toLocaleLowerCase('pl');
  return lower.replace(/[^\s]+/g,(w,at)=>{const bare=w.replace(/[.,:;!?„”"()]/g,'');
    if(/^(?:x{0,3}(?:ix|iv|v?i{0,3})|sb|v-1|v-2|he|ju|bf|kg|km|pzl|raf|plm|ii|iii)$/i.test(bare)&&bare.length>0&&!/^(?:i|v)$/i.test(bare)&&bare!=='w'&&bare!=='z')return w.toLocaleUpperCase('pl');
    if(/^u-boot/.test(bare))return 'U-Boot'+w.slice(6);
    const cap=PROPER_WORDS.has(bare)||at===0||everyWord&&bare.length>3||everyWord&&at===0;return cap?w.charAt(0).toLocaleUpperCase('pl')+w.slice(1):w});
}
// "Legendy Wschodu": three bonus missions after Studzianki (east-1945.js)
THEATRES['east45']={b:[14.5,24.6,49.3,55.3],shapes:[{pts:PL39,close:true,fill:'#1b2a21',color:'#6f7d6c'},...EAST_RIVERS.map(r=>({pts:r,color:'#5f8a94'}))],
  cities:[[21.01,52.23,'Warszawa'],[21.37,54.08,'Kętrzyn'],[17.03,51.11,'Wrocław'],[16.28,50.77,'Wałbrzych'],[18.65,54.35,'Gdańsk']],
  foeLabel:'ewakuacja niemiecka',ownLabel:'',note:'mapa poglądowa · szary zarys: Polska w granicach z 1939 r. · ★ misje bonusowe: historia i legenda'};
BRIEFS[STAGE_WOLF]={map:'east45',at:[21.49,54.08],foe:[[[21.5,54.1],[20.2,54.6]]],own:[],lines:['Wilczy Szaniec w Gierłoży pod Kętrzynem: kwatera Hitlera ukryta w mazurskim lesie.','20 lipca 1944 r. von Stauffenberg zostawia tu bombę; Hitler przeżywa zamach.','W styczniu 1945 r. Niemcy wysadzają bunkry i uciekają przed Armią Czerwoną.','Legenda mówi, że stąd wywieziono Bursztynową Komnatę. Nikt jej nie odnalazł.'],game:'MISJA BONUSOWA · bunkry i zamach są prawdziwe, skrzynie z bursztynem — to legenda.'};
GOALS[STAGE_WOLF]=['ODNAJDŹ BUNKRY WILCZEGO SZAŃCA','Bunkry pod siatkami widać dopiero z bliska','B kruszy beton, odkryte stanowiska plot strzelają','Na koniec zatrzymaj Ju 52, które odlatują z lasu'];
SITS[STAGE_WOLF]=['Styczeń 1945, puszcza pod Kętrzynem. Mróz, śnieg na świerkach.','Z lasu dochodzą wybuchy: Niemcy wysadzają własne bunkry.'];
BRIEF_VOICES[STAGE_WOLF]=VO+'e45-wilczy-szaniec.mp3';
BRIEFS[STAGE_RIESE]={map:'east45',at:[16.43,50.68],foe:[],own:[],lines:['Od 1943 r. w Górach Sowich więźniowie drążą dla Niemców kilometry sztolni.','Projekt nosi nazwę „Riese”, czyli Olbrzym. Tysiące ludzi giną przy budowie.','Do dziś nie wiadomo na pewno, czemu miał służyć: kwaterze, fabrykom, schronom.','Legendy mówią o „Dzwonie”, tajnej broni ukrytej w górach. Dowodów nie ma.'],game:'MISJA BONUSOWA · sztolnie i więźniowie są prawdziwi; Dzwon i światła — to legenda.'};
GOALS[STAGE_RIESE]=['ZASYP SZTOLNIE RIESE','B zasypuje wejście do sztolni','Światła bez źródła zacinają karabiny — omijaj je','Dzwon można trafić tylko wtedy, gdy się otwiera'];
SITS[STAGE_RIESE]=['Kwiecień 1945, Góry Sowie. Mgła w dolinach, resztki śniegu.','Nad hałdami i wejściami do sztolni krążą dziwne światła.'];
BRIEF_VOICES[STAGE_RIESE]=VO+'e45-riese.mp3';
BRIEFS[STAGE_GOLD]={map:'east45',at:[16.28,50.77],foe:[[[16.9,51.05],[16.3,50.8]]],own:[],lines:['W maju 1945 r. Niemcy uciekają z Dolnego Śląska przed frontem.','Wkrótce rodzi się opowieść: pociąg pancerny pełen złota wjechał pod Wałbrzychem','do tunelu w górach i już z niego nie wyjechał. W 2015 r. szukano go na 65. kilometrze','linii Wrocław–Wałbrzych. Wykopaliska niczego nie znalazły. Legenda trwa.'],game:'MISJA BONUSOWA · poszukiwania z 2015 r. są prawdziwe; sam pociąg — to legenda.'};
GOALS[STAGE_GOLD]=['ZATRZYMAJ ZŁOTY POCIĄG','Pociąg jedzie do tunelu na górze ekranu','Bomby (B) na parowóz, karabin go tylko drapie','Rozbite wagony pokażą, co wiozły'];
SITS[STAGE_GOLD]=['Maj 1945, dolina pod Wałbrzychem. Wiosna, kwitną drzewa.','Na torach dymi pociąg pancerny. Jedzie w stronę gór.'];
BRIEF_VOICES[STAGE_GOLD]=VO+'e45-zloty-pociag.mp3';
// Ciekawostki: three short facts per mission, shown one by one under the right panel while flying.
const FACTS={
 1:['Ofensywę gorlicką 2 maja 1915 r. otworzył kilkugodzinny ostrzał artylerii, jeden z najsilniejszych w tamtej wojnie.','Wiele cmentarzy wojennych z 1915 r. wokół Gorlic zaprojektował słowacki architekt Dušan Jurkovič.','W 1915 r. samoloty służyły głównie do rozpoznania i kierowania ogniem artylerii.'],
 1.5:['Twierdza Przemyśl była jedną z największych twierdz Europy: pierścień fortów miał ok. 45 km.','Z oblężonego Przemyśla wysyłano listy samolotami — to jedna z pierwszych poczt lotniczych.','Po 133 dniach oblężenia twierdza skapitulowała 22 marca 1915 r.'],
 2:['3 czerwca 1915 r. wojska austro-węgierskie i niemieckie odbiły Przemyśl.','Po bitwie nad Sanem droga na Lwów stała otworem — miasto odbito 22 czerwca 1915 r.','Zanim wymyślono synchronizator, obserwator strzelał z karabinu, a bomby zrzucał ręcznie.'],
 2.5:['6 stycznia 1919 r. powstańcy zdobyli Ławicę z kilkuset samolotami — wielki łup powstania.','9 stycznia 1919 r. samoloty z Ławicy zbombardowały lotnisko we Frankfurcie nad Odrą.','Dziś na Ławicy działa port lotniczy Poznań.'],
 3:['Pod Brodami latem 1920 r. Wojsko Polskie walczyło z 1 Armią Konną Budionnego.','Pociągi pancerne były w 1920 r. ważną bronią obu stron.','W 7 Eskadrze Kościuszkowskiej latali Amerykanie, m.in. Merian C. Cooper — później twórca „King Konga”.'],
 4:['Lwów jako jedyne miasto otrzymał Krzyż Virtuti Militari — za obronę w 1920 r.','Ilja Muromiec Sikorskiego z 1913 r. był pierwszym na świecie czterosilnikowym samolotem.','Bój pod Zadwórzem 17 sierpnia 1920 r. nazywa się „polskimi Termopilami”.'],
 5:['Bitwa nad Wkrą (14–16 VIII 1920) była częścią Bitwy Warszawskiej.','Polscy kryptolodzy łamali w 1920 r. szyfry radiowe Armii Czerwonej.','Zwycięstwo pod Warszawą nazwano „Cudem nad Wisłą”.'],
 6:['31 sierpnia 1920 r. pod Komarowem polska kawaleria rozbiła Armię Konną Budionnego.','Komarów uchodzi za jedną z ostatnich wielkich bitew kawalerii w Europie.','Ułani szarżowali z szablą i lancą — jak sto lat wcześniej.'],
 7:['Bitwa nad Niemnem we wrześniu 1920 r. przesądziła o wyniku wojny.','Grodno otaczały forty zbudowane jeszcze przez Rosję carską.','Wojnę zakończył pokój ryski, podpisany 18 marca 1921 r.'],
 8.5:['1 września 1939 r. Władysław Gnyś zestrzelił dwa Dorniery — pierwsze zwycięstwa aliantów w tej wojnie.','Polskie lotnictwo nie zostało zniszczone na ziemi: samoloty przeniesiono wcześniej na lotniska polowe.','PZL P.11c był wyraźnie wolniejszy od Messerschmitta Bf 109.'],
 9.5:['Brygada Pościgowa — ok. 50 myśliwców — broniła nieba nad Warszawą.','Już 1 września 1939 r. polscy piloci odparli wyprawę bombową nad Jabłonną i Nieporętem.','Prezydent Stefan Starzyński przemawiał przez radio do mieszkańców oblężonego miasta.'],
 10.5:['PZL.37 Łoś był w 1939 r. jednym z najnowocześniejszych średnich bombowców świata.','Lekkie bombowce PZL.23 Karaś atakowały nisko i ponosiły ciężkie straty.','Brygada Bombowa atakowała niemieckie kolumny pancerne w pierwszych dniach września.'],
 11.25:['W Brzesku od 1845 r. działa browar Okocim, założony przez Jana Ewangelistę Goetza.','Niemcy bombardowali węzły kolejowe, by sparaliżować mobilizację i ewakuację.','Syreny Stukasów, nazywane „trąbami jerychońskimi”, miały siać panikę.'],
 11.5:['Bitwa nad Bzurą była największą bitwą kampanii wrześniowej.','Armie „Poznań” i „Pomorze” uderzyły na skrzydło Niemców idących na Warszawę.','Część żołnierzy przebiła się przez Puszczę Kampinoską do stolicy.'],
 9.75:['Westerplatte miało się bronić 12 godzin — wytrwało 7 dni.','Salwę Schleswig-Holsteina o 4:45 uważa się za symboliczny początek II wojny światowej.','Schleswig-Holstein przypłynął do Gdańska z „kurtuazyjną wizytą” tydzień przed wojną.'],
 10.125:['Obrona Helu trwała do 2 października 1939 r. — najdłużej na polskim wybrzeżu.','ORP Gryf, zbudowany we Francji, był jednym z największych okrętów polskiej floty.','Bateria cypla im. H. Laskowskiego miała cztery działa kalibru 152 mm.'],
 11.375:['Utwór „40:1” szwedzkiego zespołu Sabaton (album The Art of War, 2008) opowiada o obronie Wizny.','Raginis i por. Stanisław Brykalski przysięgli, że nie oddadzą pozycji żywi.','Wizna była zaporą na drodze z Prus Wschodnich na Brześć i na tyły Warszawy.'],
 12.5:['17 września 1939 r. Armia Czerwona wkroczyła do Polski — skutek paktu Ribbentrop–Mołotow.','Wielu polskich lotników przedostało się przez Rumunię do Francji, a potem do Wielkiej Brytanii.','Pokucie to kraina nad Prutem, przy dawnej granicy z Rumunią.'],
 20.25:['30 sierpnia 1940 r. Ludwik Paszkiewicz zestrzelił Bf 110 podczas lotu ćwiczebnego — pierwsze zwycięstwo Dywizjonu 303.','Dywizjon 303 nosił imię Tadeusza Kościuszki.','Na kadłubach Hurricane’ów 303 malowano godło dawnej Eskadry Kościuszkowskiej.'],
 20.375:['Hurricane zestrzelił w bitwie o Anglię więcej samolotów niż Spitfire.','W Dywizjonie 303 latał Czech Josef František — jeden z najskuteczniejszych pilotów bitwy.','6 września 1940 r. dowódca dywizjonu Zdzisław Krasnodębski został ciężko poparzony.'],
 20.5:['15 września obchodzi się w Wielkiej Brytanii jako Dzień Bitwy o Anglię.','Polacy stanowili ok. 5% pilotów myśliwskich RAF w bitwie o Anglię.','Dywizjon 303 zgłosił najwięcej zestrzeleń spośród dywizjonów RAF w tej bitwie.'],
 20.625:['W desancie pod Dieppe 19 sierpnia 1942 r. walczyli głównie Kanadyjczycy i ponieśli ogromne straty.','Nad Dieppe stoczono jedną z największych bitew powietrznych wojny.','Lekcje z Dieppe wykorzystano dwa lata później w Normandii.'],
 20.75:['Polski Zespół Myśliwski liczył 15 pilotów — a w dwa miesiące zgłosił ok. 25 zestrzeleń.','Stanisław Skalski był najskuteczniejszym polskim asem II wojny światowej.','Formalnie zespół działał w składzie brytyjskiego 145 Dywizjonu.'],
 20.8125:['Mustang III miał duży zasięg i świetnie nadawał się do ataków na kolumny.','315 Dywizjon nosił nazwę „Dębliński” — od szkoły lotniczej w Dęblinie.','Alianci panowali w powietrzu, więc Niemcy przemieszczali wojska głównie nocą.'],
 20.875:['V-1 leciała ok. 600 km/h — Mustang III ledwo ją doganiał.','Piloci przewracali V-1 skrzydłem, by rozstroić jej żyroskop.','Polscy piloci zniszczyli ok. 190 latających bomb.'],
 20.9375:['„Maczuga” to wzgórze 262 — nazwa od kształtu na mapie i od generała Maczka.','1 Dywizja Pancerna zamknęła Niemcom drogę ucieczki z kotła pod Falaise.','Żołnierze Maczka mówili, że zatkali „butelkę”, w której zostali Niemcy.'],
 20.96875:['Załogi latały z Brindisi do Warszawy ok. 1300 km w jedną stronę — ponad 10 godzin lotu.','Zrzuty dla powstania wykonywała m.in. polska 1586 Eskadra Specjalnego Przeznaczenia.','Wiele zasobników spadło w ręce Niemców — miasto było zbyt podzielone.'],
 20.984375:['W nalocie na Drezno w lutym 1945 r. zginęło ok. 25 tysięcy ludzi.','300 Dywizjon „Ziemi Mazowieckiej” był polskim dywizjonem bombowym latającym na Lancasterach.','Pathfinderzy znaczyli cel flarami, które nazywano „choinkami”.'],
 20.9921875:['Amerykańska wyprawa „Highjump” na Antarktydę w latach 1946–47 była prawdziwa.','„Foo fighters” — tak alianccy lotnicy nazywali w 1944 r. tajemnicze światła.','Niemcy wysłali w 1938–39 r. wyprawę na Antarktydę i nazwali ten obszar Nową Szwabią.'],
 22.25:['Most powietrzny do Stalingradu dowoził średnio ok. 100 ton dziennie — kilka razy mniej niż trzeba.','Ju 52 nazywano pieszczotliwie „Tante Ju” — „Ciocia Ju”.','Paulus dostał awans na feldmarszałka dzień przed kapitulacją 6. Armii.'],
 22.5:['Ił-2 to najliczniej produkowany samolot bojowy w historii — ok. 36 tysięcy sztuk.','Ił-2 zabierał w kasetach nawet ok. 190 małych bomb PTAB.','Niemiecka operacja pod Kurskiem nosiła nazwę „Zitadelle” — Cytadela.'],
 22.75:['12 października, dzień bitwy pod Lenino, był w PRL obchodzony jako Dzień Wojska Polskiego.','W składzie dywizji był batalion kobiet im. Emilii Plater.','1 Dywizja straciła pod Lenino blisko jedną czwartą żołnierzy.'],
 22.875:['Pod Studziankami walczyła 1 Brygada Pancerna im. Bohaterów Westerplatte.','To jedna z pierwszych bitew pancernych polskiego wojska na ziemiach polskich.','Studzianki rozsławił serial „Czterej pancerni i pies”.'],
 22.9375:['Wilczy Szaniec miał ok. 200 obiektów, a stropy niektórych bunkrów miały do 8 m grubości.','Hitler spędził w Wilczym Szańcu ponad 800 dni.','Bursztynową Komnatę Niemcy zrabowali w 1941 r. — zaginęła w 1945 r. w Królewcu.'],
 22.96875:['Kompleks „Riese” to kilka podziemnych zespołów sztolni, m.in. Osówka, Włodarz i Rzeczka.','Przy budowie pracowali więźniowie obozu Gross-Rosen — tysiące z nich zmarło.','Legendę „Dzwonu” spopularyzowała książka z 2000 r.'],
 22.984375:['W 2015 r. dwaj poszukiwacze ogłosili, że znaleźli złoty pociąg na 65. kilometrze trasy.','Wykopaliska w 2016 r. niczego nie znalazły.','Nad częścią podziemi „Riese” stoi zamek Książ.']
};
