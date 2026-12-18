'use strict';
// HISTORIA: one card per mission. What really happened, a few short facts, and what the game invents.
// The text is kept in historia-karty.md and this table is generated from it.
// Cards are found by the mission's title in STAGE_INFO, so stage numbers can change freely.
// Loaded after desktop.js and mobile-home.js: both draw the page with historyPageHtml().
const HISTORY_CARDS={
"GORLICE": {
"d": "2 maja 1915",
"r": "Wieczorem 1 maja 1915 roku otworzyły ogień działa niemieckiej 11. Armii gen. Mackensena i dwóch armii austro-węgierskich. Rano 2 maja przez cztery godziny trwał huraganowy ostrzał, potem piechota ruszyła na rosyjskie okopy między Gorlicami a Tarnowem. Front rosyjskiej 3. Armii pękł w kilka dni: do 10 maja do niewoli trafiło około 100 tysięcy Rosjan. Carskie wojska cofały się przez całą Galicję, aż po San i Przemyśl.",
"f": [
"Polacy walczyli po obu stronach. W boju o wzgórze Pustki zginęło około pięciuset polskich żołnierzy.",
"Gorlice to miasto nafty: w 1854 roku Ignacy Łukasiewicz zapalił tu pierwszą uliczną lampę naftową. Po bitwie z miasta zostały prawie same ruiny.",
"Po walkach Austriacy zbudowali w Galicji Zachodniej około 400 cmentarzy wojennych. Wiele z nich, z drewnianymi kaplicami, stoi do dziś wokół Gorlic."
],
"x": "Albatros B.I był nieuzbrojonym zwiadowcą, bomby i karabin dostał tylko w grze. Rakiety na balony pojawiły się dopiero w 1916 roku pod Verdun. Płonące szyby naftowe to obraz z gry, źródła tego nie potwierdzają."
},
"PRZEMYŚL": {
"d": "31 maja 1915",
"r": "Twierdza Przemyśl skapitulowała przed Rosjanami 22 marca 1915 roku. Po przełamaniu pod Gorlicami wojska niemieckie i austro-węgierskie wróciły pod jej mury. 30–31 maja ciężkie moździerze kruszyły północne forty, a piechota bawarska wdarła się do Fortu XI „Duńkowiczki”.",
"f": [
"Zimowe oblężenie trwało ponad cztery miesiące. Przed kapitulacją obrońcy wysadzili forty i mosty, a do niewoli poszło ponad 100 tysięcy żołnierzy.",
"Z oblężonej twierdzy pocztę wywoziły samoloty: kilkadziesiąt lotów z kartkami od żołnierzy. Te kartki to dziś rarytas kolekcjonerski."
],
"x": "Fortu nie zdobywano z powietrza: lotnicy prowadzili rozpoznanie."
},
"NAD SANEM": {
"d": "3 czerwca 1915",
"r": "3 czerwca 1915 roku wojska państw centralnych wkroczyły do Przemyśla. Rosjanie cofali się za San i dalej na wschód, a 22 czerwca padł Lwów. Zaczął się wielki odwrót armii rosyjskiej z Galicji i Królestwa Polskiego. Samoloty śledziły kolumny, mosty i przeprawy.",
"f": [
"Ilja Muromiec Igora Sikorskiego był pierwszym na świecie czterosilnikowym bombowcem. Przed wojną latał nawet z kilkunastoma pasażerami.",
"Rosyjska „Eskadra Statków Powietrznych” była tak dobrze uzbrojona, że myśliwce zestrzeliły w walce tylko jednego Muromca."
],
"x": "Walka o jeden most na Sanie to scena umowna, a pojedynek z Muromcem jest wymyślony."
},
"ŁAWICA": {
"d": "9 stycznia 1919",
"r": "Powstanie wielkopolskie wybuchło 27 grudnia 1918 roku w Poznaniu. Nocą z 5 na 6 stycznia powstańcy zdobyli lotnisko Ławica i stojące tam setki samolotów. Niemieckie maszyny z Frankfurtu nad Odrą bombardowały lotnisko. Odwetowy nalot na Frankfurt 9 stycznia znamy tylko z relacji i bywa podważany przez historyków.",
"f": [
"Zdobyte maszyny stały się zalążkiem lotnictwa wielkopolskiego, które w 1919 roku walczyło też na froncie wschodnim.",
"Ławica działa do dziś: to Port Lotniczy Poznań-Ławica im. Henryka Wieniawskiego."
],
"x": "Nalot wygląda w grze tak, jak opisują go wspomnienia."
},
"BRODY": {
"d": "lipiec–sierpień 1920",
"r": "Od 29 lipca do 3 sierpnia 1920 roku polska 2. i 6. Armia atakowały pod Brodami 1. Armię Konną Siemiona Budionnego, idącą na Lwów. Bitwę trzeba było przerwać, bo dywizje pojechały na północ, pod Warszawę. Lotnicy, wśród nich Amerykanie z 7. Eskadry, szturmowali kolumny jazdy.",
"f": [
"7. Eskadra nosiła imię Tadeusza Kościuszki. Jej amerykańscy ochotnicy chcieli spłacić dług za jego walkę o niepodległość USA.",
"Jeden z nich, Merian C. Cooper, trafił do sowieckiej niewoli i z niej uciekł. Kilkanaście lat później współtworzył film „King Kong”."
],
"x": "Pojedynek z pociągiem pancernym to scena umowna."
},
"OBRONA LWOWA": {
"d": "16–18 sierpnia 1920",
"r": "W połowie sierpnia 1920 roku Armia Konna podeszła pod Lwów. III Dywizjon Lotniczy mjr. Cedrica Fauntleroya z lotniska na Lewandówce wykonywał 16–18 sierpnia po kilkadziesiąt lotów dziennie na kolumny jazdy. 17 sierpnia pod Zadwórzem zginęło ponad 300 ochotników osłaniających miasto.",
"f": [
"Zadwórze nazwano „polskimi Termopilami”: obrońcy walczyli prawie do ostatniego.",
"Za obronę w latach 1918–1920 Lwów jako jedyne miasto dostał Krzyż Virtuti Militari. Order trafił do jego herbu."
],
"x": "Ilja Muromiec nad Lwowem jest wymyślony."
},
"NAD WKRĄ": {
"d": "sierpień 1920",
"r": "Trwała Bitwa Warszawska. 14 sierpnia 1920 roku 5. Armia gen. Władysława Sikorskiego uderzyła nad Wkrą na północne skrzydło wojsk Michaiła Tuchaczewskiego. 16 sierpnia ruszyło kontruderzenie znad Wieprza i padł Nasielsk. W kilka dni odwrócił się los wojny.",
"f": [
"Polscy kryptolodzy, m.in. Jan Kowalewski, czytali sowieckie depesze radiowe. Sztab znał ruchy przeciwnika często w dniu ich wysłania.",
"5. Armia gen. Sikorskiego była w dużej części sklejona naprędce z ochotników i oddziałów z różnych frontów."
],
"x": "„Eskadra asów” przeciwnika na SPAD-ach jest wymyślona."
},
"KOMARÓW": {
"d": "31 sierpnia 1920",
"r": "31 sierpnia 1920 roku pod Komarowem koło Zamościa 1. Dywizja Jazdy płk. Juliusza Rómmla rozbiła oddziały 1. Armii Konnej. To największa bitwa kawalerii tej wojny, a szarże toczyły się o wzgórze 255. Armia Konna wycofała się na wschód.",
"f": [
"Komarów nazywa się często ostatnią wielką bitwą kawalerii w historii: starły się w niej tysiące jeźdźców.",
"Po tej klęsce legenda niezwyciężonej Armii Konnej Budionnego się skończyła."
],
"x": "Kolumna pancerna jako główny przeciwnik to uproszczenie."
},
"NAD NIEMNEM": {
"d": "wrzesień 1920",
"r": "Ostatnia wielka bitwa wojny trwała od 20 do 26 września 1920 roku. Wojska Józefa Piłsudskiego związały przeciwnika pod Grodnem, a grupa manewrowa obeszła go od północy, przez Sejny i Druskieniki na Lidę. Grodno padło nocą z 25 na 26 września, a 12 października podpisano rozejm.",
"f": [
"Wojnę zakończył traktat ryski z 18 marca 1921 roku, który na prawie 20 lat ustalił wschodnią granicę Polski.",
"Twierdza Grodno miała pierścień fortów budowanych przez Rosjan jeszcze przed I wojną światową."
],
"x": "Fort jako jeden wielki cel to uproszczenie."
},
"KRAKÓW": {
"d": "1 września 1939",
"r": "O świcie Luftwaffe bombardowała lotnisko Rakowice, ale myśliwce 121. Eskadry stały już na polowym lotnisku w Balicach. Przy starcie zginął kpt. Mieczysław Medwecki. Chwilę później ppor. Władysław Gnyś zestrzelił dwa Dorniery Do 17: to pierwsze zwycięstwa aliantów w tej wojnie.",
"f": [
"Przenosiny eskadr na lotniska polowe tuż przed wojną sprawiły, że pierwsze niemieckie bomby spadły głównie na puste hangary.",
"Z polowego lotniska w Balicach wyrósł dzisiejszy port lotniczy Kraków-Balice."
],
"x": "Jeden samolot przeciw całemu nalotowi i bomby pod P.11c to fikcja."
},
"WARSZAWA": {
"d": "1 września 1939",
"r": "Stolicy broniła Brygada Pościgowa płk. Stefana Pawlikowskiego: pięć eskadr, ponad pięćdziesiąt myśliwców P.11 i P.7 na polowych lotniskach pod miastem. 1 września pod Nieporętem przechwyciła wyprawę He 111 w osłonie Bf 110. W sześć dni zgłosiła ponad 40 zestrzeleń i straciła większość własnych maszyn.",
"f": [
"P.11 miał charakterystyczne „skrzydło Puławskiego”, załamane przy kadłubie, żeby pilot lepiej widział.",
"W 1939 roku P.11 był już wolniejszy od niemieckich bombowców, więc piloci atakowali z góry i z bliska."
],
"x": "Wyłamujące się bombowce i premia za miasto to wymysł zręcznościowy."
},
"RADOMSKO": {
"d": "3 września 1939",
"r": "Brygada Bombowa płk. Władysława Hellera rzuciła Karasie i Łosie na kolumny pancerne idące od Częstochowy na Radomsko i Piotrków (2–4 września). Ataki z małej wysokości opóźniły marsz, ale myśliwce i działka przeciwlotnicze zadały załogom ciężkie straty.",
"f": [
"PZL.37 Łoś był jednym z najnowocześniejszych bombowców średnich swoich czasów, ale do września weszło go do służby niewiele.",
"Karaś był starszy i powolny. Jego załogi płaciły za ataki z bliska wysoką cenę."
],
"x": "Samoładujące się bomby i nieomylny strzelec to fikcja."
},
"WESTERPLATTE": {
"d": "2 września 1939",
"r": "1 września o 4:45 pancernik Schleswig-Holstein otworzył ogień na Westerplatte. Wojskowej Składnicy Tranzytowej broniło około 200 żołnierzy mjr. Henryka Sucharskiego. 2 września dwa naloty Stukasów zniszczyły wartownię nr 5 i koszary. Załoga broniła się siedem dni, do 7 września, choć miała wytrwać dwanaście godzin.",
"f": [
"Wartownia nr 1 stoi do dziś i można ją zwiedzać.",
"Radiowe meldunki „Westerplatte broni się nadal” podtrzymywały na duchu cały kraj."
],
"x": "Nad Westerplatte nie walczył żaden polski myśliwiec."
},
"HEL": {
"d": "3 września 1939",
"r": "Półwyspu bronił Rejon Umocniony Hel, a flotą dowodził kontradm. Józef Unrug. 3 września niszczyciel ORP Wicher i stawiacz min ORP Gryf odparły atak niemieckich niszczycieli, a po południu zginęły w porcie od bomb Luftwaffe. Hel bronił się najdłużej na wybrzeżu i skapitulował dopiero 2 października.",
"f": [
"Obrońcy próbowali przeciąć półwysep wybuchem zakopanych głowic torpedowych i zamienić Hel w wyspę.",
"Dwa działa 120 mm zatopionego Gryfa wydobyto z wraku i ustawiono na lądzie jako baterię nadbrzeżną."
],
"x": "Polski myśliwiec nad portem jest wymyślony, a okręty możesz w grze ocalić."
},
"BRZESKO": {
"d": "5 września 1939",
"r": "Od 4 września niemieckie lotnictwo atakowało węzeł kolejowy Słotwina-Brzesko. Koleją na wschód jechały pociągi z ewakuowanymi i uchodźcami ze Śląska. 5 września po południu bomby spadły na pociąg ewakuacyjny na stacji. Zginęło około 200–300 cywilów. Brzesko wspomina ich co roku 5 września.",
"f": [],
"x": "Polski myśliwiec broniący stacji jest wymyślony.",
"m": "Ta misja jest hołdem dla ofiar tego nalotu. W Brzesku pamięta się o nich do dziś."
},
"WIZNA": {
"d": "7–10 września 1939",
"r": "Odcinka Wizna nad Narwią broniło około 720 żołnierzy kpt. Władysława Raginisa. Od 7 września nacierał na nich XIX Korpus Armijny Guderiana, stąd mówi się o przewadze „40 na 1”. Schrony ostrzeliwała artyleria i bombardowały Stukasy, a saperzy stawiali mosty na Narwi. Pozycja padła 10 września, a Raginis zginął w ostatnim schronie.",
"f": [
"Raginis i por. Stanisław Brykalski przysięgli, że nie oddadzą pozycji żywi.",
"Schron na Górze Strękowej, w którym zginął Raginis, można zobaczyć do dziś."
],
"x": "Nad Wizną nie walczył żaden polski myśliwiec."
},
"BZURA": {
"d": "16 września 1939",
"r": "To największa bitwa kampanii. 9 września Armie „Poznań” i „Pomorze” gen. Tadeusza Kutrzeby uderzyły znad Bzury w skrzydło niemieckiej 8. Armii. Lotnictwo Armii „Poznań” z III/3 Dywizjonem Myśliwskim walczyło do połowy września. W ostatnich dniach bitwy zmasowane naloty rozbiły przeprawy.",
"f": [
"Uderzenie zaskoczyło Niemców. Musieli zawrócić spod Warszawy część wojsk.",
"Część żołnierzy przebiła się przez Puszczę Kampinoską i wzmocniła obronę stolicy."
],
"x": "Jeden most i jeden samolot nad nim to uproszczenie."
},
"KRESY": {
"d": "17 września 1939",
"r": "17 września 1939 roku Armia Czerwona bez wypowiedzenia wojny przekroczyła wschodnią granicę. Resztki polskiego lotnictwa stały na południowym wschodzie. Nad stacją Tarnowica Leśna samotny P.11 zestrzelił dwa z trzech SB, a pilota nie ustalono. Lotnictwo dostało rozkaz przelotu do Rumunii.",
"f": [
"Naczelny Wódz kazał z wojskami sowieckimi nie walczyć, chyba że w obronie. Mimo to wiele oddziałów stawiało opór.",
"Lotnicy internowani w Rumunii uciekali przez Bałkany do Francji, a potem do Wielkiej Brytanii. Wielu z nich walczyło potem w Bitwie o Anglię."
],
"x": "Trzy SB i ich powtarzane naloty to uproszczenie."
},
"PIERWSZY BÓJ": {
"d": "30 sierpnia 1940",
"r": "Dywizjon 303 powstał w sierpniu 1940 roku z polskich lotników w Northolt. Anglicy kazali mu najpierw ćwiczyć, po angielsku i w szyku RAF. 30 sierpnia, w locie ćwiczebnym z Blenheimami, pojawiła się wyprawa Luftwaffe. Por. Ludwik Paszkiewicz oderwał się od szyku i zestrzelił Bf 110.",
"f": [
"Za to zestrzelenie Paszkiewicz dostał reprymendę za samowolę, a dzień później dywizjon został uznany za gotowy do walki.",
"Polscy piloci byli zwykle starsi i bardziej doświadczeni od młodych pilotów RAF."
],
"x": "Trzy Blenheimy do osłony i krąg Bf 110 to wymysł dla rozgrywki."
},
"OSŁONA KOLEGÓW": {
"d": "6 września 1940",
"r": "Od 31 sierpnia Dywizjon 303 walczył jako jednostka bojowa. Codziennie startował przeciw wyprawom idącym nad Kent na Londyn. 6 września niemieckie myśliwce spadły na Polaków z góry. Ranny i poparzony został dowódca, mjr Zdzisław Krasnodębski.",
"f": [
"Krasnodębskiego leczył chirurg Archibald McIndoe. Pilot został członkiem „Klubu Świnek Morskich” poparzonych lotników.",
"Odznaka 303 nawiązywała do Eskadry Kościuszkowskiej z 1920 roku."
],
"x": "Imion kolegów nie podajemy, a liczby są umowne."
},
"BITWA O ANGLIĘ": {
"d": "15 września 1940",
"r": "Latem 1940 roku Luftwaffe chciała zniszczyć RAF przed inwazją na Wyspy. Polski Dywizjon 303 latał z lotniska Northolt pod Londynem. 15 września na Londyn poleciały dwie wielkie wyprawy Luftwaffe. 303 skończył bitwę jako najskuteczniejszy dywizjon myśliwski RAF.",
"f": [
"15 września Brytyjczycy obchodzą jako Dzień Bitwy o Anglię.",
"Najskuteczniejszym pilotem 303 w tej bitwie był Czech, Josef František."
],
"x": "Jeden Hurricane przeciw całej wyprawie to uproszczenie."
},
"NAD DIEPPE": {
"d": "19 sierpnia 1942",
"r": "Od 1941 roku polskie dywizjony latały na Spitfire'ach nad okupowaną Francję. 19 sierpnia 1942 roku alianci wylądowali w Dieppe w ramach operacji Jubilee. Polskie Skrzydło osłaniało desant i okręty przed Luftwaffe. Dywizjon 303 zgłosił tego dnia najwięcej zestrzeleń spośród dywizjonów RAF.",
"f": [
"Na ląd szli głównie Kanadyjczycy. W kilka godzin ponad połowa z nich zginęła, została ranna albo trafiła do niewoli.",
"Lekcje z Dieppe wykorzystano dwa lata później przy lądowaniu w Normandii."
],
"x": "Trzy okręty do osłony i liczby nalotów są umowne."
},
"CYRK SKALSKIEGO": {
"d": "kwiecień 1943",
"r": "Na początku 1943 roku do Afryki Północnej przybyło piętnastu polskich pilotów. Był to Polski Zespół Myśliwski, „Cyrk Skalskiego”, w składzie 145 Dywizjonu RAF. Od marca do maja 1943 roku walczył nad Tunezją, aż do kapitulacji wojsk Osi. Mjr Stanisław Skalski objął potem brytyjski 601 Dywizjon jako pierwszy Polak.",
"f": [
"Skalski był najskuteczniejszym polskim pilotem myśliwskim II wojny światowej.",
"Zespół latał na Spitfire'ach IX, w tamtym czasie najlepszych na tym froncie."
],
"x": "Stanowiska do osłony i wyprawa Stukasów to wymysł dla rozgrywki."
},
"NORMANDIA": {
"d": "czerwiec 1944",
"r": "6 czerwca 1944 roku alianci wylądowali w Normandii. Polskie dywizjony myśliwskie osłaniały plaże, a Mustangi 133 Skrzydła, w tym 315 Dywizjonu, atakowały niemieckie kolumny na drogach za frontem. Każda zatrzymana ciężarówka to mniej amunicji i paliwa dla Niemców.",
"f": [
"Mustang III to brytyjska nazwa amerykańskiego P-51B/C.",
"Ataki z powietrza tak utrudniały ruch w dzień, że niemieckie kolumny przemieszczały się głównie nocą."
],
"x": "Drogi, liczba pojazdów, rakiety i punkty są umowne."
},
"POLOWANIE NA V-1": {
"d": "lipiec 1944",
"r": "13 czerwca 1944 roku na Londyn spadły pierwsze bomby latające V-1. Leciały nisko i szybko, więc dogonić je mogły tylko najszybsze myśliwce. Polski 316 Dywizjon na Mustangach strącił ich tego lata 74. Piloci przewracali też V-1 skrzydłem, żeby nie wybuchły im przed nosem.",
"f": [
"Tego samego lata żołnierze AK przejęli części rakiety V-2 i przekazali je do Londynu podczas operacji „Most III”.",
"Londyńczycy nazywali V-1 „doodlebug”. Gdy cichł jej silnik, wiedzieli, że za chwilę spadnie."
],
"x": "Zapora balonowa i salwa na końcu to uproszczenie."
},
"FALAISE": {
"d": "20 sierpnia 1944",
"r": "W sierpniu 1944 roku niemieckie armie w Normandii trafiły do kotła pod Falaise. 1 Dywizja Pancerna gen. Maczka zamknęła go pod Chambois. Na wzgórzu 262, nazwanym Maczugą, Polacy od 19 do 21 sierpnia odpierali natarcia z obu stron, aż do nadejścia odsieczy.",
"f": [
"Nazwa „Maczuga” wzięła się z kształtu wzgórza na mapie, który przypominał maczugę.",
"Później dywizja wyzwoliła holenderską Bredę bez niszczenia miasta. Maczek został jej honorowym obywatelem i jest tam pochowany."
],
"x": "Maczuga na dole ekranu i natarcia Tigerów są umowne."
},
"ZRZUTY DLA WARSZAWY": {
"d": "sierpień 1944",
"r": "1 sierpnia 1944 roku wybuchło Powstanie Warszawskie. Z Włoch, ponad 1300 km nad okupowaną Europą, leciały do Warszawy samoloty polskiej 1586 Eskadry oraz załogi brytyjskie i południowoafrykańskie. Zrzucały broń i leki nocą, nisko nad płonącym miastem. Wielu nie wróciło.",
"f": [
"Trasa z Brindisi wiodła nad Adriatykiem, Bałkanami, Węgrami i Słowacją. Cały lot tam i z powrotem odbywał się nocą, nad terenem wroga.",
"Załogi orientowały się nad Warszawą po łunie pożarów i zakolach Wisły."
],
"x": "Halifax gracza, znaki i liczby zasobników są umowne."
},
"DREZNO": {
"d": "13/14 lutego 1945",
"r": "W nocy z 13 na 14 lutego 1945 roku RAF Bomber Command zaatakował Drezno. W drugiej fali, wśród ponad 500 Lancasterów, leciały załogi polskiego 300 Dywizjonu z Faldingworth. Burza ogniowa zabiła około 25 tysięcy ludzi, głównie cywilów. Do dziś trwa spór, czy ten nalot był potrzebny.",
"f": [
"300 Dywizjon „Ziemi Mazowieckiej” był największym polskim dywizjonem bombowym w RAF.",
"Zniszczony kościół Frauenkirche odbudowano dopiero w 2005 roku."
],
"x": "Punkty są za przetrwanie i trafienie w znaczniki, nie za zniszczenie miasta."
},
"MOSKWA": {
"d": "listopad 1941",
"r": "W nocy z 21 na 22 lipca 1941 roku ponad dwieście bombowców ruszyło na Moskwę. Miasta broniły setki reflektorów, artyleria, balony zaporowe i 6. Korpus Myśliwski. W listopadzie, gdy front był tuż pod miastem, alarmy ogłaszano około 45 razy.",
"f": [
"Kreml zamaskowano: na murach i dachach malowano fałszywe okna i domy, a złote kopuły przykryto farbą.",
"W sierpniu 1941 roku pilot Wiktor Tałalichin w nocnej walce staranował nad Moskwą niemiecki bombowiec i przeżył."
],
"x": "Nasz pilot to wymyślony Polak w radzieckim pułku. Liczby bombowców i flary zrzucane z myśliwca są umowne."
},
"STALINGRAD": {
"d": "styczeń 1943",
"r": "Jesienią 1942 roku Armia Czerwona okrążyła pod Stalingradem niemiecką 6. Armię. Luftwaffe próbowała ją zaopatrywać z powietrza: Ju 52 lądowały w kotle wśród śnieżyc. Most powietrzny dowoził ułamek potrzeb i 2 lutego 1943 roku 6. Armia skapitulowała.",
"f": [
"Göring obiecał Hitlerowi, że Luftwaffe wyżywi okrążoną armię. Od początku było to niewykonalne.",
"Nad Stalingradem walczyła Lidija Litwiak, jedna z pierwszych kobiet-asów myśliwskich w historii."
],
"x": "Liczby samolotów, śnieżyce i punktacja są umowne."
},
"KURSK": {
"d": "12 lipca 1943",
"r": "5 lipca 1943 roku Niemcy uderzyli na łuk kurski: Tygrysy i nowe Pantery szły na głęboką, wielopasową obronę radziecką. 12 lipca pod Prochorowką doszło do słynnego starcia czołgów. Dziś wiadomo, że legenda „największej bitwy pancernej” jest przesadzona, a straty radzieckie były tam wyższe.",
"f": [
"Właśnie pod Kurskiem pierwszy raz użyto małych bomb przeciwpancernych PTAB. Ił-2 zrzucał ich na raz ponad sto.",
"Ił-2 był najliczniej budowanym samolotem bojowym w historii lotnictwa."
],
"x": "Ił-2 i bomby PTAB są prawdziwe. Kliny, liczby i punktacja są umowne."
},
"LENINO": {
"d": "12 października 1943",
"r": "1 Dywizja Piechoty im. Tadeusza Kościuszki, utworzona w ZSRR w 1943 roku, poszła do pierwszej bitwy 12–13 października pod Lenino na Białorusi. Żołnierze przechodzili pod ogniem przez bagnistą dolinę Mierieji. Słabo osłaniani z powietrza, stracili blisko jedną czwartą stanu.",
"f": [
"W bitwie walczyła Aniela Krzywoń. Zginęła, ratując rannych i dokumenty z płonącego wozu, i jako jedyna cudzoziemka dostała tytuł Bohatera Związku Radzieckiego.",
"W PRL dzień 12 października obchodzono jako Dzień Wojska Polskiego."
],
"x": "Grupy piechoty, gniazda KM i naloty Stukasów są umowne."
},
"STUDZIANKI": {
"d": "sierpień 1944",
"r": "W sierpniu 1944 roku Armia Czerwona trzymała przyczółek za Wisłą pod Warką i Magnuszewem. Pod Studziankami 1 Brygada Pancerna im. Bohaterów Westerplatte odpierała od 9 do 16 sierpnia kontrataki dywizji „Hermann Göring”. Tego lata nad Wisłą zaczął też walczyć polski 1 Pułk Lotnictwa Myśliwskiego „Warszawa”.",
"f": [
"Bój pod Studziankami pojawia się w serialu „Czterej pancerni i pies”.",
"Dla 1 Brygady Pancernej był to pierwszy wielki bój. Dziś w Studziankach stoi pomnik z czołgiem T-34."
],
"x": "Załoga „Wiarusa” jest wymyślona, a liczby czołgów i punktacja są umowne."
},
"CZERNIAKÓW": {
"d": "wrzesień 1944",
"r": "We wrześniu 1944 roku na Czerniakowie powstańcy i żołnierze 1 Armii WP bronili skrawka brzegu. Od 13 do 22 września polski 2 Pułk Nocnych Bombowców „Kraków” zrzucał im żywność i broń. Spadochronów nie było, więc worki leciały z wysokości od 100 do zaledwie 20 metrów. Przyczółek padł 23 września, a wielu wziętych do niewoli Niemcy zamordowali.",
"f": [
"Po-2 był dwupłatowcem z drewna i płótna. Niemcy nazywali te samoloty „maszynami do szycia” od terkotu silnika.",
"Nad celem piloci ściszali silnik i szybowali, żeby nie zdradzić się przed obroną."
],
"x": "Krzyże z ognisk i liczby są umowne."
},
"WILCZY SZANIEC": {
"d": "styczeń 1945",
"r": "Wilczy Szaniec w Gierłoży pod Kętrzynem był kwaterą Hitlera ukrytą w mazurskim lesie. 20 lipca 1944 roku von Stauffenberg zostawił tu bombę, ale Hitler przeżył zamach. W styczniu 1945 roku Niemcy wysadzili bunkry i uciekli przed Armią Czerwoną. Legenda mówi, że stąd wywieziono Bursztynową Komnatę.",
"f": [
"Narada odbywała się w drewnianym baraku, a nie w betonowym bunkrze, i to osłabiło wybuch.",
"Stropy największych bunkrów miały nawet 8 metrów grubości. Mimo wysadzenia wiele z nich stoi do dziś."
],
"x": "Bunkry i zamach są prawdziwe, skrzynie z bursztynem to legenda."
},
"RIESE": {
"d": "kwiecień 1945",
"r": "Od 1943 roku w Górach Sowich więźniowie drążyli dla Niemców kilometry sztolni. Projekt nosił nazwę „Riese”, czyli Olbrzym. Przy budowie zginęły tysiące ludzi. Do dziś nie wiadomo na pewno, czemu miał służyć: kwaterze, fabrykom czy schronom.",
"f": [
"Część podziemi, m.in. Osówkę i Włodarz, można dziś zwiedzać.",
"Pod zamkiem Książ też wydrążono tunele, prawdopodobnie związane z tym samym projektem."
],
"x": "Sztolnie i więźniowie są prawdziwi, a Dzwon i światła to legenda."
},
"ZŁOTY POCIĄG": {
"d": "maj 1945",
"r": "W maju 1945 roku Niemcy uciekali z Dolnego Śląska przed frontem. Wkrótce zrodziła się opowieść o pociągu pancernym pełnym złota, który wjechał pod Wałbrzychem do tunelu w górach i już z niego nie wyjechał. W 2015 roku szukano go na 65. kilometrze linii Wrocław–Wałbrzych. Wykopaliska niczego nie znalazły.",
"f": [
"Zgłoszenie dwóch poszukiwaczy w 2015 roku ściągnęło do Wałbrzycha media z całego świata.",
"Pod Wałbrzychem naprawdę jest wiele tuneli kolejowych i sztolni z czasów wojny."
],
"x": "Poszukiwania z 2015 roku są prawdziwe, a sam pociąg to legenda."
},
"LEGENDA": {
"d": "Antarktyda 1946?",
"r": "Pod koniec wojny pilotów nad Niemcami ścigały świecące kule. Nazwali je „foo fighters” i nikt ich nie wyjaśnił. Latem 1945 roku U-530 i U-977 poddały się w Argentynie, co zrodziło legendę o tajnej bazie U-bootów na Antarktydzie. Dowodów na nią nie ma.",
"f": [
"U-977 płynął do Argentyny ponad trzy miesiące, w dużej części pod wodą.",
"Nazwa „foo fighters” pochodzi z komiksu z lat 30., a dziś nosi ją znany zespół rockowy."
],
"x": "To legenda, nie historia. Wszystko tutaj jest wymyślone."
}
};
const HIST_BONUS=['WILCZY SZANIEC','RIESE','ZŁOTY POCIĄG','LEGENDA'];
let histPick=null;
const histEsc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
const histCard=s=>HISTORY_CARDS[(STAGE_INFO[s]||{}).title];
// The campaigns in game order, then the bonus legends.
function histGroups(){
  const g=CAMPAIGNS.map(c=>({name:c.name,years:c.years,stages:c.stages.filter(histCard)}));
  const bonus=HIST_BONUS.map(t=>Object.keys(STAGE_INFO).map(Number).find(s=>STAGE_INFO[s]&&STAGE_INFO[s].title===t)).filter(s=>s!==undefined);
  if(bonus.length)g.push({name:'MISJE BONUSOWE',years:'legendy i tajemnice',stages:bonus});
  return g.filter(x=>x.stages.length);
}
// With nothing chosen yet, the card opens on the mission the player is looking at.
function histDefault(){
  try{const i=campaignPick,k=typeof deskPick!=='undefined'&&deskPick[i]!==undefined?deskPick[i]:nextMission(i),s=CAMPAIGNS[i].stages[k];if(histCard(s))return s}catch(e){}
  return histGroups()[0].stages[0];
}
function histCardHtml(s){
  const info=STAGE_INFO[s]||{},c=histCard(s);if(!c)return '';
  const art=typeof stageArt==='function'?stageArt(s):'';
  return `<article class="hist-card"><div class="hist-art"${art?` style="background-image:url('${art}')"`:''}><div class="hist-head"><span>JAK BYŁO NAPRAWDĘ?</span><h2>${histEsc(info.title)}</h2><em>${histEsc(c.d)}</em></div></div>
    <div class="hist-body"><h3>CO SIĘ WYDARZYŁO</h3><p>${histEsc(c.r)}</p>
    ${c.m?`<h3>PAMIĘĆ</h3><p class="hist-mem">${histEsc(c.m)}</p>`:`<h3>CIEKAWOSTKI</h3><ul>${c.f.map(f=>`<li>${histEsc(f)}</li>`).join('')}</ul>`}
    <h3 class="hist-x">CO W GRZE JEST FIKCJĄ</h3><p class="hist-x">${histEsc(c.x)}</p></div></article>`;
}
function historyPageHtml(phone){
  if(histPick===null||!histCard(histPick))histPick=histDefault();
  const list=histGroups().map(g=>`<div class="hist-group"><h5>${histEsc(g.name)}<i>${histEsc(g.years)}</i></h5><div class="hist-btns">${g.stages.map(s=>`<button data-hist="${s}" class="${s===histPick?'on':''}">${histEsc((STAGE_INFO[s]||{}).title||'')}<small>${histEsc(histCard(s).d)}</small></button>`).join('')}</div></div>`).join('');
  return phone?`<h3 class="cond">HISTORIA</h3><div class="hist phone"><div class="hist-main">${histCardHtml(histPick)}</div><div class="hist-list">${list}</div></div>`
    :`<div class="box hist"><div class="hist-list"><h4>HISTORIA MISJI</h4>${list}</div><div class="hist-main">${histCardHtml(histPick)}</div></div>`;
}
// Picking a mission swaps the card in place. Capture phase, so the page's own re-render
// that follows the same click already draws the new choice.
document.addEventListener('click',e=>{
  const go=e.target.closest&&e.target.closest('[data-hist-go]');
  if(go){histPick=+go.dataset.histGo;if(typeof deskTab!=='undefined')deskTab='hist';return}
  const b=e.target.closest&&e.target.closest('[data-hist]');if(!b)return;
  histPick=+b.dataset.hist;const root=b.closest('.hist');if(!root)return;
  root.querySelectorAll('[data-hist]').forEach(x=>x.classList.toggle('on',x===b));
  const m=root.querySelector('.hist-main');m.innerHTML=histCardHtml(histPick);
  if(root.classList.contains('phone'))m.scrollIntoView({block:'start',behavior:'smooth'});else m.scrollTop=0;
  try{sound(520,.05,'triangle',.02)}catch(err){}
},true);
(()=>{const st=document.createElement('style');st.textContent=`
.hist{display:grid;grid-template-columns:300px 1fr;min-height:640px}
.hist .hist-list{padding:16px 14px 18px;border-right:1px solid #b69a5a44;background:#0c1712;max-height:760px;overflow:auto}
.hist .hist-list h4{margin:0 0 10px;font-size:13px;letter-spacing:.12em;color:#c8a85e}
.hist-group{margin-bottom:12px}
.hist-group h5{margin:0 0 6px;font-size:12px;letter-spacing:.1em;color:#e1bd6d;display:flex;justify-content:space-between;gap:8px}
.hist-group h5 i{font-style:normal;font-weight:400;color:#8e9b84;letter-spacing:.02em}
.hist-btns{display:flex;flex-direction:column;gap:3px}
.hist-btns button{font:inherit;font-size:14px;font-weight:700;text-align:left;padding:6px 10px;border-radius:4px;border:1px solid transparent;background:none;color:#e8dfc7;cursor:pointer;display:flex;justify-content:space-between;align-items:baseline;gap:8px}
.hist-btns button small{font-weight:400;font-size:11px;color:#8e9b84;white-space:nowrap}
.hist-btns button:hover{background:#1b2c22;color:#ffe09a}
.hist-btns button.on{background:linear-gradient(#f0d185,#c39a45);color:#1a1d12;border-color:#ffe09a88}
.hist-btns button.on small{color:#3a3420}
.hist .hist-main{max-height:760px;overflow:auto}
.hist-art{height:260px;background:#14231b center 35%/cover no-repeat;position:relative;display:flex;align-items:flex-end}
.hist-art:before{content:'';position:absolute;inset:0;background:linear-gradient(#0f1c1600 30%,#0f1c16f2)}
.hist-head{position:relative;padding:0 30px 14px}
.hist-head span{font-size:12px;letter-spacing:.16em;color:#ffd58a;font-weight:700;text-shadow:0 1px 3px #000,0 0 8px #000}
.hist-head h2,.hist-head em{text-shadow:0 2px 6px #000c}
.hist-head h2{margin:2px 0 0;font:700 40px Georgia,serif;color:#f0deaa;letter-spacing:.03em}
.hist-head em{font-style:normal;color:#b6c4a6;font-size:15px}
.hist-body{padding:6px 30px 26px;max-width:860px}
.hist-body h3{margin:18px 0 6px;font-size:12px;letter-spacing:.14em;color:#e1bd6d}
.hist-body p,.hist-body li{font:16px/1.55 Georgia,serif;color:#e8dfc7;margin:0}
.hist-body ul{margin:0;padding-left:20px;display:flex;flex-direction:column;gap:6px}
.hist-body li::marker{color:#c8a85e}
.hist-body .hist-mem{font-style:italic;color:#d9cfb4}
.hist-body h3.hist-x{color:#c8553c}
.hist-body p.hist-x{font-size:14px;color:#b6c4a6;border-left:3px solid #c8553c88;padding-left:12px}
.hist.phone{display:block;padding:0 12px}
.hist.phone .hist-card{border:1px solid #b69a5a66;border-radius:10px;overflow:hidden;background:#0f1c16}
.hist.phone .hist-art{height:170px}
.hist.phone .hist-head{padding:0 16px 10px}
.hist.phone .hist-head h2{font-size:28px}
.hist.phone .hist-body{padding:4px 16px 18px}
.hist.phone .hist-body p,.hist.phone .hist-body li{font-size:15px}
.hist.phone .hist-list{margin-top:16px}
#mhome .hist-body h3{margin:16px 0 6px;font-size:12px;letter-spacing:.14em;color:#e1bd6d}
#mhome .hist-body h3.hist-x{color:#c8553c}
#mhome .hist-body li,#mhome .hist-body li:first-child{display:list-item;padding:0;margin:0;border:0;border-radius:0;background:none;font-size:15px;color:#e8dfc7}
#mhome .hist-head h2{margin:2px 0 0;font-size:28px}
.hist.phone .hist-btns{flex-direction:row;flex-wrap:wrap}
.hist.phone .hist-btns button{font-size:13px;border-color:#b69a5a44}
.hist.phone .hist-btns button small{display:none}
#dhome .hist-link,.hist-link{font:inherit;font-size:13px;font-weight:700;letter-spacing:.06em;margin-top:8px;padding:0;border:0;background:none;color:#e1bd6d;cursor:pointer;text-decoration:underline;text-underline-offset:3px}
.hist-link:hover{color:#ffe09a}
`;document.head.appendChild(st)})();
