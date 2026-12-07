import {
  HourlyForecastItem,
  LanguageCode,
  RiverStation,
  WaterAlertLevel,
  WeatherAlertItem,
  WeatherAlertSeverity,
  WeatherSnapshot,
} from '../types/fishing';

interface AlertStrings {
  stormRedTitle: string;
  stormRedDetail: (maxCape: number) => string;
  stormRedAdvice: string;
  stormOrangeTitle: string;
  stormOrangeDetail: string;
  stormOrangeAdvice: string;
  windRedTitle: (maxGust: number) => string;
  windRedDetail: string;
  windRedAdvice: string;
  windYellowTitle: (maxGust: number) => string;
  windYellowDetail: string;
  windYellowAdvice: string;
  rainTitle: (mm: number) => string;
  rainDetail: string;
  rainAdvice: string;
  pressureTitle: (drop: number) => string;
  pressureDetail: string;
  pressureAdvice: string;
  fogTitle: (visM: number) => string;
  fogDetail: string;
  fogAdvice: string;
  frostTitle: (minC: number) => string;
  frostDetail: string;
  frostAdvice: string;
  heatTitle: (maxC: number, uv: number) => string;
  heatDetail: string;
  heatAdvice: string;
}

const ALERT_COPY: Record<LanguageCode, AlertStrings> = {
  sr: {
    stormRedTitle: 'OPASNOST: Oluja sa grmljavinom / gradom',
    stormRedDetail: (c) =>
      c >= 800
        ? `Najavljeni jaki grmljavinski oblaci (CAPE ${Math.round(c)} J/kg) i munje u blizini vode.`
        : 'Najavljena grmljavina i pljuskovi u narednim satima.',
    stormRedAdvice:
      'Odmah sklopite karbonske štapove i izađite iz čamca ili sa otvorene obale u bezbedan zaklon!',
    stormOrangeTitle: 'Nestabilnost i moguća lokalna grmljavina',
    stormOrangeDetail: 'Povećana konvekcijska energija (CAPE) i nagli razvoj olujnih oblaka.',
    stormOrangeAdvice: 'Pratite radarski prikaz i budite spremni za brzo napuštanje otvorene vode.',
    windRedTitle: (g) => `OLUJNI UDARI VETRA (${Math.round(g)} km/h)`,
    windRedDetail: 'Opasni talasi za čamce i mogućnost lomljenja grana duž obale.',
    windRedAdvice: 'Ne isplovljavajte čamcem; izbegavajte stajanje ispod visokih vrba i topola.',
    windYellowTitle: (g) => `Pojačan vetar i udari do ${Math.round(g)} km/h`,
    windYellowDetail: 'Talasi mogu otežati sidrenje čamca i precizno zabacivanje.',
    windYellowAdvice: 'Birajte zaklonjene uvale i koristite teže hranilice ili olova.',
    rainTitle: (mm) => `Obilne padavine (${mm.toFixed(1)} mm)`,
    rainDetail: 'Intenzivna kiša može brzo zamutiti priobalje i raskvasiti zemljane prilaze.',
    rainAdvice: 'Ponesite kabanicu i pazite pri izlasku kolima sa nasipa i zemljanih puteva.',
    pressureTitle: (d) => `Nagli pad pritiska (-${d.toFixed(0)} hPa / 6h)`,
    pressureDetail: 'Dolazak fronta menja ponašanje ribe i donosi promenu vremena.',
    pressureAdvice: 'Grabljivice često kratko prorade neposredno pred front — spremite se za naglu promenu.',
    fogTitle: (v) => `Gusta magla uz vodu (vidljivost ~${Math.round(v)} m)`,
    fogDetail: 'Smanjena vidljivost na reci predstavlja rizik za plovidbu čamcem.',
    fogAdvice: 'Uključite navigaciona svetla i usporite plovidbu; koristite GPS trag za povratak.',
    frostTitle: (m) => `Mraz i poledica (${Math.round(m)}°C)`,
    frostDetail: 'Temperature ispod nule mogu zalediti karike na štapu i obalu.',
    frostAdvice: 'Nosite toplu obuću protiv klizanja i izbegavajte mokre betonske rampe.',
    heatTitle: (t, uv) => `Jaka vrućina (${Math.round(t)}°C) / UV ${Math.round(uv)}`,
    heatDetail: 'Visoko UV zračenje i odsjaj sa površine vode povećavaju rizik od sunčanice.',
    heatAdvice: 'Obavezno ponesite vodu, kačket, polarizacione naočare i zaštitu od sunca.',
  },
  en: {
    stormRedTitle: 'DANGER: Thunderstorm / Hail Warning',
    stormRedDetail: (c) =>
      c >= 800
        ? `Severe convective storm cells detected (CAPE ${Math.round(c)} J/kg) with lightning risk.`
        : 'Active thunderstorms forecasted in the coming hours.',
    stormRedAdvice:
      'Put down carbon rods immediately and leave boats and open banks for safe shelter!',
    stormOrangeTitle: 'Unstable atmosphere & possible thunderstorm',
    stormOrangeDetail: 'Elevated storm energy (CAPE) with rapid cloud build-up.',
    stormOrangeAdvice: 'Monitor the live rain radar and stay close to shelter or boat launch.',
    windRedTitle: (g) => `SEVERE WIND GUSTS (${Math.round(g)} km/h)`,
    windRedDetail: 'Hazardous waves for boats and risk of falling branches along wooded banks.',
    windRedAdvice: 'Do not launch boats; stay clear of tall riverside trees.',
    windYellowTitle: (g) => `Gusty winds up to ${Math.round(g)} km/h`,
    windYellowDetail: 'Choppy water may affect small boats and long-range casting.',
    windYellowAdvice: 'Fish sheltered bays and use heavier feeders or leads.',
    rainTitle: (mm) => `Heavy rainfall (${mm.toFixed(1)} mm)`,
    rainDetail: 'Strong rain may quickly color margins and make dirt tracks slippery.',
    rainAdvice: 'Pack waterproof gear and watch riverbanks and unpaved vehicle exits.',
    pressureTitle: (d) => `Sharp pressure drop (-${d.toFixed(0)} hPa / 6h)`,
    pressureDetail: 'An approaching front is shifting barometric pressure rapidly.',
    pressureAdvice: 'Predators often feed hard right before the front hits — expect sudden weather shifts.',
    fogTitle: (v) => `Dense river fog (visibility ~${Math.round(v)} m)`,
    fogDetail: 'Low visibility on open water creates a navigation hazard.',
    fogAdvice: 'Use navigation lights, slow down, and rely on GPS tracks.',
    frostTitle: (m) => `Freezing temperatures (${Math.round(m)}°C)`,
    frostDetail: 'Sub-zero air may freeze rod guides and slicken ramps.',
    frostAdvice: 'Wear warm non-slip footwear and watch icy boat ramps.',
    heatTitle: (t, uv) => `High heat (${Math.round(t)}°C) / UV ${Math.round(uv)}`,
    heatDetail: 'Intense UV reflection off the water increases sunburn & heat exhaustion risk.',
    heatAdvice: 'Hydrate frequently and wear polarized sunglasses, hat, and sunscreen.',
  },
  de: {
    stormRedTitle: 'GEFAHR: Gewitter- / Hagelwarnung',
    stormRedDetail: (c) =>
      c >= 800
        ? `Starke Gewitterzellen (CAPE ${Math.round(c)} J/kg) und Blitzgefahr am Wasser.`
        : 'Gewitter und Starkregen in den nächsten Stunden erwartet.',
    stormRedAdvice: 'Kohlefaserruten sofort ablegen und Boot sowie offenes Ufer verlassen!',
    stormOrangeTitle: 'Labilität & mögliches Gewitter',
    stormOrangeDetail: 'Erhöhte Gewitterneigung (CAPE) und rasche Wolkenbildung.',
    stormOrangeAdvice: 'Regenradar beobachten und rechtzeitig Schutz aufsuchen.',
    windRedTitle: (g) => `STURMBÖEN (${Math.round(g)} km/h)`,
    windRedDetail: 'Gefährlicher Wellengang für Boote und Astbruchgefahr am Ufer.',
    windRedAdvice: 'Nicht mit dem Boot ausfahren; hohe Uferbäume meiden.',
    windYellowTitle: (g) => `Starke Windböen bis ${Math.round(g)} km/h`,
    windYellowDetail: 'Wellen erschweren Bootsangeln und präzises Werfen.',
    windYellowAdvice: 'Windgeschützte Buchten wählen und schwerere Gewichte nutzen.',
    rainTitle: (mm) => `Starkregen (${mm.toFixed(1)} mm)`,
    rainDetail: 'Starker Regen kann das Wasser trüben und Uferwege aufweichen.',
    rainAdvice: 'Regenschutz mitnehmen und unbefestigte Zufahrten beachten.',
    pressureTitle: (d) => `Starker Druckabfall (-${d.toFixed(0)} hPa / 6h)`,
    pressureDetail: 'Eine nahende Front sorgt für schnellen Wetterumschwung.',
    pressureAdvice: 'Raubfische beißen oft kurz vor der Front — auf raschen Wechsel einstellen.',
    fogTitle: (v) => `Dichter Nebel am Wasser (~${Math.round(v)} m)`,
    fogDetail: 'Stark eingeschränkte Sicht bei Bootsfahrten.',
    fogAdvice: 'Positionslichter einschalten und langsam mit GPS navigieren.',
    frostTitle: (m) => `Frost & Glätte (${Math.round(m)}°C)`,
    frostDetail: 'Ringe können vereisen und Uferböschungen rutschig werden.',
    frostAdvice: 'Rutschfeste Stiefel tragen und vereiste Rampen meiden.',
    heatTitle: (t, uv) => `Hitze (${Math.round(t)}°C) / UV ${Math.round(uv)}`,
    heatDetail: 'Hohe UV-Belastung durch Reflexion auf dem Wasser.',
    heatAdvice: 'Viel trinken, Kopfbedeckung und Polbrille tragen.',
  },
  sk: {
    stormRedTitle: 'NEBEZPEČENSTVO: Búrka s bleskami / krúpami',
    stormRedDetail: () => 'V najbližších hodinách hrozia silné búrky a blesky pri vode.',
    stormRedAdvice: 'Okamžite zložte uhlíkové prúty a opustite čln aj otvorený breh!',
    stormOrangeTitle: 'Nestabilné počasie a riziko búrky',
    stormOrangeDetail: 'Zvýšená búrková energia (CAPE) a rýchly vývoj oblakov.',
    stormOrangeAdvice: 'Sledujte radar zrážok a buďte pripravení odísť do bezpečia.',
    windRedTitle: (g) => `VÍCHRICA A NÁRAZY (${Math.round(g)} km/h)`,
    windRedDetail: 'Nebezpečné vlny pre člny a riziko padajúcich konárov.',
    windRedAdvice: 'Nevyplávajte na čln a nezdržiavajte sa pod stromami.',
    windYellowTitle: (g) => `Silnejší vietor do ${Math.round(g)} km/h`,
    windYellowDetail: 'Zvlnená hladina môže sťažiť rybolov z člna.',
    windYellowAdvice: 'Vyberte si záveternú zátoku a ťažšiu záťaž.',
    rainTitle: (mm) => `Výdatné zrážky (${mm.toFixed(1)} mm)`,
    rainDetail: 'Silný dážď môže zakaliť vodu a rozmočiť poľné cesty.',
    rainAdvice: 'Pripravte si pršiplášť a dávajte pozor pri výjazde autom.',
    pressureTitle: (d) => `Prudký pokles tlaku (-${d.toFixed(0)} hPa / 6h)`,
    pressureDetail: 'Blížiaci sa front mení aktivitu rýb aj počasie.',
    pressureAdvice: 'Dravce bývajú aktívne tesne pred frontom.',
    fogTitle: (v) => `Hustá hmla pri vode (~${Math.round(v)} m)`,
    fogDetail: 'Znížená viditeľnosť pre plavbu člnom.',
    fogAdvice: 'Použite osvetlenie a GPS navigáciu.',
    frostTitle: (m) => `Mráz (${Math.round(m)}°C)`,
    frostDetail: 'Namŕzanie očiek a šmykľavý breh.',
    frostAdvice: 'Noste protišmykovú obuv.',
    heatTitle: (t, uv) => `Horúčava (${Math.round(t)}°C) / UV ${Math.round(uv)}`,
    heatDetail: 'Silné UV žiarenie pri hladine.',
    heatAdvice: 'Dodržujte pitný režim, noste šiltovku a okuliare.',
  },
  hu: {
    stormRedTitle: 'VESZÉLY: Zivatar / jégeső figyelmeztetés',
    stormRedDetail: () => 'Erős zivatar és villámlás várható a következő órákban.',
    stormRedAdvice: 'Azonnal tegye le a karbon botokat, hagyja el a csónakot és a nyílt partot!',
    stormOrangeTitle: 'Labilis időjárás, zivatarveszély',
    stormOrangeDetail: 'Megnövekedett zivatar-energia (CAPE) és gyors felhőképződés.',
    stormOrangeAdvice: 'Kövesse az esőradart és készüljön a gyors elindulásra.',
    windRedTitle: (g) => `VIHAROS SZÉLLÖKÉSEK (${Math.round(g)} km/h)`,
    windRedDetail: 'Veszélyes hullámzás csónakoknak és faág-törés veszély.',
    windRedAdvice: 'Ne menjen csónakkal vízre, kerülje a magas fákat!',
    windYellowTitle: (g) => `Erős széllökések ${Math.round(g)} km/h-ig`,
    windYellowDetail: 'A hullámzás megnehezíti a csónakos horgászatot.',
    windYellowAdvice: 'Válasszon szélvédett öblöt és nehezebb kosarat.',
    rainTitle: (mm) => `Kiados esőzés (${mm.toFixed(1)} mm)`,
    rainDetail: 'Az erős eső felzavarhatja a vizet és sárossá teheti a partot.',
    rainAdvice: 'Vigyen esőruhát és figyeljen a földutakra.',
    pressureTitle: (d) => `Hirtelen légnyomásesés (-${d.toFixed(0)} hPa / 6ó)`,
    pressureDetail: 'Közeledő front, gyors időjárás-változás várható.',
    pressureAdvice: 'A ragadozók gyakran front előtt kapnak legjobban.',
    fogTitle: (v) => `Sűrű köd a vízen (~${Math.round(v)} m)`,
    fogDetail: 'Korlátozott látási viszonyok csónakázáskor.',
    fogAdvice: 'Használjon világítást és GPS-t.',
    frostTitle: (m) => `Fagyveszély (${Math.round(m)}°C)`,
    frostDetail: 'A gyűrűk befagyhatnak és csúszhat a part.',
    frostAdvice: 'Csúszásmentes cipőt viseljen.',
    heatTitle: (t, uv) => `Hőség (${Math.round(t)}°C) / UV ${Math.round(uv)}`,
    heatDetail: 'Erős UV-sugárzás a vízfelületen.',
    heatAdvice: 'Igyon sok vizet, viseljen sapkát és polarizált szemüveget.',
  },
  fr: {
    stormRedTitle: 'DANGER : Alerte Orage / Grêle',
    stormRedDetail: () => 'Orages actifs et risque de foudre prévus dans les prochaines heures.',
    stormRedAdvice: 'Posez vos cannes carbone immédiatement et quittez le bateau ou la berge exposée !',
    stormOrangeTitle: 'Instabilité & risque d’orage local',
    stormOrangeDetail: 'Énergie convective élevée (CAPE) et développement rapide de nuages.',
    stormOrangeAdvice: 'Surveillez le radar pluie et restez près d’un abri.',
    windRedTitle: (g) => `RAFALES VIOLENTES (${Math.round(g)} km/h)`,
    windRedDetail: 'Vagues dangereuses pour les embarcations et chutes de branches.',
    windRedAdvice: 'Ne naviguez pas ; évitez les grands arbres en berge.',
    windYellowTitle: (g) => `Rafales soutenues jusqu’à ${Math.round(g)} km/h`,
    windYellowDetail: 'Clapot gênant pour les petits bateaux et lancers précis.',
    windYellowAdvice: 'Privilégiez les baies abritées et des plombées plus lourdes.',
    rainTitle: (mm) => `Fortes pluies (${mm.toFixed(1)} mm)`,
    rainDetail: 'La pluie intense peut teinter les bordures et rendre les chemins glissants.',
    rainAdvice: 'Prévoyez une tenue imperméable et surveillez les accès.',
    pressureTitle: (d) => `Chute brutale de pression (-${d.toFixed(0)} hPa / 6h)`,
    pressureDetail: 'Arrivée d’un front météo rapide.',
    pressureAdvice: 'Les carnassiers s’activent souvent juste avant le front.',
    fogTitle: (v) => `Brouillard épais (~${Math.round(v)} m)`,
    fogDetail: 'Visibilité réduite dangereuse en bateau.',
    fogAdvice: 'Allumez vos feux et naviguez lentement au GPS.',
    frostTitle: (m) => `Gel et verglas (${Math.round(m)}°C)`,
    frostDetail: 'Risque de gel des anneaux et berges glissantes.',
    frostAdvice: 'Portez des chaussures antidérapantes.',
    heatTitle: (t, uv) => `Forte chaleur (${Math.round(t)}°C) / UV ${Math.round(uv)}`,
    heatDetail: 'Forte réverbération UV sur l’eau.',
    heatAdvice: 'Hydratez-vous, portez casquette et lunettes polarisantes.',
  },
  es: {
    stormRedTitle: 'PELIGRO: Alerta de Tormenta / Granizo',
    stormRedDetail: () => 'Tormentas eléctricas previstas en las próximas horas cerca del agua.',
    stormRedAdvice: '¡Guarda las cañas de carbono y sal del barco o la orilla abierta de inmediato!',
    stormOrangeTitle: 'Inestabilidad y posible tormenta',
    stormOrangeDetail: 'Energía convectiva alta (CAPE) con formación rápida de nubes.',
    stormOrangeAdvice: 'Vigila el radar de lluvia y mantente cerca de un refugio.',
    windRedTitle: (g) => `RACHAS MUY FUERTES (${Math.round(g)} km/h)`,
    windRedDetail: 'Oleaje peligroso para embarcaciones y riesgo de caída de ramas.',
    windRedAdvice: 'No salgas en barco y aléjate de árboles altos.',
    windYellowTitle: (g) => `Rachas de viento hasta ${Math.round(g)} km/h`,
    windYellowDetail: 'El oleaje puede dificultar el fondeo y el lance.',
    windYellowAdvice: 'Busca reculas protegidas y usa plomos más pesados.',
    rainTitle: (mm) => `Lluvias intensas (${mm.toFixed(1)} mm)`,
    rainDetail: 'La lluvia fuerte puede enturbiar orillas y embarrar caminos.',
    rainAdvice: 'Lleva ropa impermeable y precaución en pistas de tierra.',
    pressureTitle: (d) => `Caída brusca de presión (-${d.toFixed(0)} hPa / 6h)`,
    pressureDetail: 'Un frente meteorológico se aproxima rápidamente.',
    pressureAdvice: 'Los depredadores suelen activarse justo antes del frente.',
    fogTitle: (v) => `Niebla densa (~${Math.round(v)} m)`,
    fogDetail: 'Baja visibilidad para navegación.',
    fogAdvice: 'Usa luces de navegación y seguimiento GPS.',
    frostTitle: (m) => `Heladas (${Math.round(m)}°C)`,
    frostDetail: 'Pueden congelarse anillas y resbalar rampas.',
    frostAdvice: 'Usa calzado antideslizante.',
    heatTitle: (t, uv) => `Calor intenso (${Math.round(t)}°C) / UV ${Math.round(uv)}`,
    heatDetail: 'Alta radiación UV reflejada en el agua.',
    heatAdvice: 'Bebe agua y usa gorra y gafas polarizadas.',
  },
  it: {
    stormRedTitle: 'PERICOLO: Allerta Temporale / Grandine',
    stormRedDetail: () => 'Temporali e fulmini previsti nelle prossime ore vicino all’acqua.',
    stormRedAdvice: 'Abbassa subito le canne in carbonio e lascia barca e sponde aperte!',
    stormOrangeTitle: 'Instabilità e possibili temporali',
    stormOrangeDetail: 'Alta energia convettiva (CAPE) con rapido sviluppo nuvoloso.',
    stormOrangeAdvice: 'Controlla il radar pioggia e resta vicino a un riparo.',
    windRedTitle: (g) => `RAFFICHE DI BURRASCA (${Math.round(g)} km/h)`,
    windRedDetail: 'Onde pericolose per barche e caduta rami lungo riva.',
    windRedAdvice: 'Non uscire in barca; evita gli alberi alti.',
    windYellowTitle: (g) => `Raffiche di vento fino a ${Math.round(g)} km/h`,
    windYellowDetail: 'Acqua mossa per piccole barche e lanci lunghi.',
    windYellowAdvice: 'Scegli baie riparate e piombi più pesanti.',
    rainTitle: (mm) => `Piogge forti (${mm.toFixed(1)} mm)`,
    rainDetail: 'La pioggia intensa può velare l’acqua e rendere fangosi gli accessi.',
    rainAdvice: 'Porta abbigliamento antipioggia e attenzione sugli argini.',
    pressureTitle: (d) => `Calo rapido di pressione (-${d.toFixed(0)} hPa / 6h)`,
    pressureDetail: 'Fronte in avvicinamento con rapido cambio meteo.',
    pressureAdvice: 'I predatori spesso mangiano poco prima del fronte.',
    fogTitle: (v) => `Nebbia fitta (~${Math.round(v)} m)`,
    fogDetail: 'Visibilità ridotta per la navigazione.',
    fogAdvice: 'Accendi luci di via e usa la traccia GPS.',
    frostTitle: (m) => `Gelo (${Math.round(m)}°C)`,
    frostDetail: 'Ghiaccio sugli anelli e sponde scivolose.',
    frostAdvice: 'Indossa scarpe antiscivolo.',
    heatTitle: (t, uv) => `Caldo intenso (${Math.round(t)}°C) / UV ${Math.round(uv)}`,
    heatDetail: 'Forte riflesso UV sull’acqua.',
    heatAdvice: 'Bevi molta acqua, indossa cappello e occhiali polarizzati.',
  },
  pl: {
    stormRedTitle: 'UWAGA: Ostrzeżenie przed burzą / gradem',
    stormRedDetail: (c) =>
      c >= 800
        ? `Silne komórki burzowe (CAPE ${Math.round(c)} J/kg) i ryzyko wyładowań nad wodą.`
        : 'W najbliższych godzinach prognozowane są burze z piorunami.',
    stormRedAdvice: 'Natychmiast złóż wędki węglowe i zejdź z łodzi oraz otwartego brzegu do schronienia!',
    stormOrangeTitle: 'Niestabilna pogoda i możliwe burze',
    stormOrangeDetail: 'Podwyższona energia burzowa (CAPE) i szybki rozwój chmur.',
    stormOrangeAdvice: 'Obserwuj radar opadów i pozostań blisko schronienia.',
    windRedTitle: (g) => `WICHURA — PORYWY (${Math.round(g)} km/h)`,
    windRedDetail: 'Niebezpieczne fale dla łodzi i ryzyko łamania gałęzi.',
    windRedAdvice: 'Nie wypływaj łodzią; unikaj stania pod wysokimi drzewami.',
    windYellowTitle: (g) => `Silne porywy wiatru do ${Math.round(g)} km/h`,
    windYellowDetail: 'Fale mogą utrudniać wędkowanie z łodzi i precyzyjne rzuty.',
    windYellowAdvice: 'Wybierz osłonięte zatoki i cięższe koszyczki lub ołów.',
    rainTitle: (mm) => `Intensywne opady (${mm.toFixed(1)} mm)`,
    rainDetail: 'Silny deszcz może zmętnić wodę i rozmiękczyć dojazdy.',
    rainAdvice: 'Zabierz odzież przeciwdeszczową i uważaj na gruntowe drogi.',
    pressureTitle: (d) => `Nagły spadek ciśnienia (-${d.toFixed(0)} hPa / 6h)`,
    pressureDetail: 'Nadchodzący front szybko zmienia ciśnienie i pogodę.',
    pressureAdvice: 'Drapieżniki często biorą tuż przed frontem — przygotuj się na zmianę pogody.',
    fogTitle: (v) => `Gęsta mgła nad wodą (~${Math.round(v)} m)`,
    fogDetail: 'Ograniczona widoczność utrudnia żeglugę łodzią.',
    fogAdvice: 'Włącz światła nawigacyjne, zwolnij i korzystaj z GPS.',
    frostTitle: (m) => `Mróz i śliskość (${Math.round(m)}°C)`,
    frostDetail: 'Przelotki mogą zamarzać, a brzegi i slipy mogą być śliskie.',
    frostAdvice: 'Załóż ciepłe buty antypoślizgowe.',
    heatTitle: (t, uv) => `Upał (${Math.round(t)}°C) / UV ${Math.round(uv)}`,
    heatDetail: 'Silne promieniowanie UV i odbicie od wody zwiększają ryzyko udaru.',
    heatAdvice: 'Pij dużo wody, załóż czapkę i okulary polaryzacyjne.',
  },
  nl: {
    stormRedTitle: 'GEVAAR: Onweer- / Hagelwaarschuwing',
    stormRedDetail: (c) =>
      c >= 800
        ? `Zware onweersbuien (CAPE ${Math.round(c)} J/kg) met bliksemgevaar aan het water.`
        : 'Onweer en zware buien verwacht in de komende uren.',
    stormRedAdvice: 'Leg carbonhengels direct neer en verlaat boten en open oevers voor een veilige schuilplaats!',
    stormOrangeTitle: 'Onstabiel weer & kans op onweer',
    stormOrangeDetail: 'Verhoogde onweersenergie (CAPE) en snelle wolkenvorming.',
    stormOrangeAdvice: 'Houd de buienradar in de gaten en blijf dicht bij beschutting.',
    windRedTitle: (g) => `ZWARE WINDSTOTEN (${Math.round(g)} km/h)`,
    windRedDetail: 'Gevaarlijke golfslag voor boten en kans op vallende takken.',
    windRedAdvice: 'Vaar niet uit met de boot en blijf weg bij hoge bomen.',
    windYellowTitle: (g) => `Stevige windstoten tot ${Math.round(g)} km/h`,
    windYellowDetail: 'Golfslag kan bootvissen en ver werpen bemoeilijken.',
    windYellowAdvice: 'Kies beschutte baaien en gebruik zwaarder lood of korven.',
    rainTitle: (mm) => `Zware regenval (${mm.toFixed(1)} mm)`,
    rainDetail: 'Veel regen kan oevers vertroebelen en paden glad maken.',
    rainAdvice: 'Neem regenkleding mee en let op onverharde toegangswegen.',
    pressureTitle: (d) => `Snelle luchtdrukdaling (-${d.toFixed(0)} hPa / 6u)`,
    pressureDetail: 'Een naderend front zorgt voor snelle weersverandering.',
    pressureAdvice: 'Roofvissen bijten vaak fel vlak voor het front — wees voorbereid.',
    fogTitle: (v) => `Dichte mist aan het water (~${Math.round(v)} m)`,
    fogDetail: 'Beperkt zicht op open water vormt een risico bij het varen.',
    fogAdvice: 'Gebruik navigatieverlichting, vaar langzaam en navigeer op GPS.',
    frostTitle: (m) => `Vorst & gladheid (${Math.round(m)}°C)`,
    frostDetail: 'Geleideogen kunnen bevriezen en trailerhellingen worden glad.',
    frostAdvice: 'Draag warme antislipschoenen en pas op bij betonnen hellingen.',
    heatTitle: (t, uv) => `Hitte (${Math.round(t)}°C) / UV ${Math.round(uv)}`,
    heatDetail: 'Sterke UV-reflectie op het water verhoogt het risico op verbranding.',
    heatAdvice: 'Drink voldoende water en draag een pet en polaroidbril.',
  },
  ro: {
    stormRedTitle: 'PERICOL: Avertizare de furtună / grindină',
    stormRedDetail: (c) =>
      c >= 800
        ? `Celule de furtună puternice (CAPE ${Math.round(c)} J/kg) și risc de fulgere lângă apă.`
        : 'Furtuni cu descărcări electrice prognozate în orele următoare.',
    stormRedAdvice: 'Strângeți imediat lansetele din carbon și părăsiți barca și malul deschis!',
    stormOrangeTitle: 'Instabilitate atmosferică și posibile furtuni',
    stormOrangeDetail: 'Energie convectivă ridicată (CAPE) și dezvoltare rapidă a norilor.',
    stormOrangeAdvice: 'Urmăriți radarul de ploaie și rămâneți aproape de adăpost.',
    windRedTitle: (g) => `RAFALE DE FURTUNĂ (${Math.round(g)} km/h)`,
    windRedDetail: 'Valuri periculoase pentru bărci și risc de cădere a crengilor.',
    windRedAdvice: 'Nu ieșiți cu barca și evitați arborii înalți de pe mal.',
    windYellowTitle: (g) => `Rafale de vânt până la ${Math.round(g)} km/h`,
    windYellowDetail: 'Valurile pot îngreuna pescuitul din barcă și lansările precise.',
    windYellowAdvice: 'Alegeți golfuri adăpostite și momitoare sau plumbi mai grei.',
    rainTitle: (mm) => `Precipitații abundente (${mm.toFixed(1)} mm)`,
    rainDetail: 'Ploaia intensă poate tulbura apa și înmuia drumurile de pământ.',
    rainAdvice: 'Luați pelerină impermeabilă și atenție la ieșirea cu mașina.',
    pressureTitle: (d) => `Scădere bruscă a presiunii (-${d.toFixed(0)} hPa / 6h)`,
    pressureDetail: 'Un front atmosferic se apropie și schimbă rapid vremea.',
    pressureAdvice: 'Răpitorii se activează adesea chiar înainte de front.',
    fogTitle: (v) => `Ceață densă pe apă (~${Math.round(v)} m)`,
    fogDetail: 'Vizibilitate redusă periculoasă pentru navigație.',
    fogAdvice: 'Aprindeți luminile de navigație și folosiți GPS-ul.',
    frostTitle: (m) => `Îngheț și polei (${Math.round(m)}°C)`,
    frostDetail: 'Inelele lansetei pot îngheța iar malurile devin alunecoase.',
    frostAdvice: 'Purtați încălțăminte antiderapantă și atenție pe rampe.',
    heatTitle: (t, uv) => `Caniculă (${Math.round(t)}°C) / UV ${Math.round(uv)}`,
    heatDetail: 'Radiație UV puternică amplificată de reflexia apei.',
    heatAdvice: 'Hidratați-vă des și purtați șapcă și ochelari polarizați.',
  },
  other: {} as AlertStrings,
};

const SEV_RANK: Record<WeatherAlertSeverity, number> = {
  none: 0,
  yellow: 1,
  orange: 2,
  red: 3,
};

function formatHourRange(slots: HourlyForecastItem[]): string | undefined {
  if (slots.length === 0) return undefined;
  const fmt = (iso: string) => (iso.includes('T') ? iso.split('T')[1].slice(0, 5) : iso.slice(0, 5));
  if (slots.length === 1) return fmt(slots[0].time);
  return `${fmt(slots[0].time)} – ${fmt(slots[slots.length - 1].time)}`;
}

export interface WeatherAlertEvaluation {
  severity: WeatherAlertSeverity;
  alerts: WeatherAlertItem[];
  boatSafety: 'safe' | 'caution' | 'danger';
  maxGust24h: number;
  maxRain24h: number;
  locationLabel?: string;
}

export interface RegionalWaterAlertEvaluation {
  level: WaterAlertLevel;
  regionLabel: string;
  isGpsScoped: boolean;
  alertingStations: Array<{
    id: string;
    river: string;
    station: string;
    level: WaterAlertLevel;
    delta24hCm: number;
    waterLevelCm: number;
    floodWarningCm: number;
    reason: 'flood' | 'near_flood' | 'rapid_rise' | 'rapid_drop';
    distanceKm?: number;
  }>;
}

export function haversineDistanceKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function evaluateWeatherAlerts(
  weather: WeatherSnapshot | null,
  lang: LanguageCode = 'sr',
  locationLabel?: string
): WeatherAlertEvaluation {
  if (!weather) {
    return {
      severity: 'none',
      alerts: [],
      boatSafety: 'safe',
      maxGust24h: 0,
      maxRain24h: 0,
      locationLabel,
    };
  }

  const copy = ALERT_COPY[lang] && ALERT_COPY[lang].stormRedTitle ? ALERT_COPY[lang] : ALERT_COPY.en;
  const next24 = (weather.hourly48 && weather.hourly48.length > 0 ? weather.hourly48 : weather.hourly).slice(
    0,
    24
  );

  const alerts: WeatherAlertItem[] = [];
  const state: { highest: WeatherAlertSeverity } = { highest: 'none' };
  const bump = (sev: Exclude<WeatherAlertSeverity, 'none'>) => {
    if (SEV_RANK[sev] > SEV_RANK[state.highest]) state.highest = sev;
  };

  // 1. Thunderstorm / Hail (WMO 95, 96, 99) or extreme CAPE
  const stormSlots = next24.filter((s) => s.weatherCode >= 95);
  const maxCape = Math.max(
    weather.cape ?? 0,
    ...next24.map((s) => s.cape ?? 0)
  );
  if (weather.weatherCode >= 95 || stormSlots.length > 0) {
    bump('red');
    alerts.push({
      id: 'storm-red',
      kind: 'storm',
      severity: 'red',
      title: copy.stormRedTitle,
      detail: copy.stormRedDetail(maxCape),
      windowLabel: formatHourRange(stormSlots),
      anglerAdvice: copy.stormRedAdvice,
    });
  } else if (maxCape >= 900) {
    bump('orange');
    const capeSlots = next24.filter((s) => (s.cape ?? 0) >= 900);
    alerts.push({
      id: 'storm-orange',
      kind: 'storm',
      severity: 'orange',
      title: copy.stormOrangeTitle,
      detail: copy.stormOrangeDetail,
      windowLabel: formatHourRange(capeSlots),
      anglerAdvice: copy.stormOrangeAdvice,
    });
  }

  // 2. Wind gusts
  const maxGust24h = Math.max(
    weather.windGustsKmh ?? weather.windKmh,
    ...next24.map((s) => s.windGustsKmh ?? s.windKmh)
  );
  if (maxGust24h >= 65) {
    bump('red');
    const windySlots = next24.filter((s) => (s.windGustsKmh ?? s.windKmh) >= 55);
    alerts.push({
      id: 'wind-red',
      kind: 'wind',
      severity: 'red',
      title: copy.windRedTitle(maxGust24h),
      detail: copy.windRedDetail,
      windowLabel: formatHourRange(windySlots),
      anglerAdvice: copy.windRedAdvice,
    });
  } else if (maxGust24h >= 42) {
    const sev = maxGust24h >= 55 ? 'orange' : 'yellow';
    bump(sev);
    const windySlots = next24.filter((s) => (s.windGustsKmh ?? s.windKmh) >= 40);
    alerts.push({
      id: 'wind-warn',
      kind: 'wind',
      severity: sev,
      title: copy.windYellowTitle(maxGust24h),
      detail: copy.windYellowDetail,
      windowLabel: formatHourRange(windySlots),
      anglerAdvice: copy.windYellowAdvice,
    });
  }

  // 3. Heavy rain
  const totalRain24h = next24.reduce((sum, s) => sum + (s.precipitationMm ?? 0), 0);
  const maxHourRain = Math.max(weather.precipitationMm ?? 0, ...next24.map((s) => s.precipitationMm ?? 0));
  if (totalRain24h >= 20 || maxHourRain >= 6) {
    const sev = totalRain24h >= 40 || maxHourRain >= 12 ? 'orange' : 'yellow';
    bump(sev);
    const rainSlots = next24.filter((s) => (s.precipitationMm ?? 0) >= 2);
    alerts.push({
      id: 'rain-warn',
      kind: 'rain',
      severity: sev,
      title: copy.rainTitle(Math.max(totalRain24h, maxHourRain)),
      detail: copy.rainDetail,
      windowLabel: formatHourRange(rainSlots),
      anglerAdvice: copy.rainAdvice,
    });
  }

  // 4. Sharp 6h barometric pressure drop
  if (next24.length >= 6) {
    let maxDrop = 0;
    for (let i = 0; i + 6 < next24.length; i++) {
      const drop = next24[i].pressureHpa - next24[i + 6].pressureHpa;
      if (drop > maxDrop) maxDrop = drop;
    }
    if (maxDrop >= 5) {
      bump('yellow');
      alerts.push({
        id: 'pressure-drop',
        kind: 'pressure',
        severity: 'yellow',
        title: copy.pressureTitle(maxDrop),
        detail: copy.pressureDetail,
        anglerAdvice: copy.pressureAdvice,
      });
    }
  }

  // 5. Dense fog / low visibility
  const minVis = Math.min(
    weather.visibilityM ?? 10000,
    ...next24.slice(0, 12).map((s) => s.visibilityM ?? 10000)
  );
  if (weather.weatherCode === 45 || weather.weatherCode === 48 || minVis < 600) {
    bump('yellow');
    alerts.push({
      id: 'fog-warn',
      kind: 'fog',
      severity: 'yellow',
      title: copy.fogTitle(minVis),
      detail: copy.fogDetail,
      anglerAdvice: copy.fogAdvice,
    });
  }

  // 6. Frost / Freeze — aligned with both current temperature and 24h forecast window
  const nowTemp = weather.tempC;
  const minTemp = Math.min(nowTemp, ...next24.map((s) => s.tempC));
  const frostSlots = next24.filter((s) => s.tempC <= 0);
  const frostWindow = formatHourRange(frostSlots);
  if (minTemp <= -1) {
    const frostSev: Exclude<WeatherAlertSeverity, 'none'> = minTemp <= -10 ? 'orange' : 'yellow';
    bump(frostSev);
    const isNowFreezing = nowTemp <= -1;
    const frostTitle =
      lang === 'sr'
        ? isNowFreezing
          ? minTemp <= -10
            ? `Jak mraz i poledica (sada ${Math.round(nowTemp)}°C · min ${Math.round(minTemp)}°C)`
            : `Mraz i poledica (sada ${Math.round(nowTemp)}°C · min ${Math.round(minTemp)}°C)`
          : `Najavljen mraz (min ${Math.round(minTemp)}°C · sada ${Math.round(nowTemp)}°C)`
        : isNowFreezing
          ? copy.frostTitle(nowTemp)
          : `${copy.frostTitle(minTemp)} (now ${Math.round(nowTemp)}°C)`;
    const frostDetail =
      lang === 'sr' && !isNowFreezing
        ? `Trenutno je ${Math.round(nowTemp)}°C, ali u najavljenom periodu temperatura pada do ${Math.round(minTemp)}°C — moguća je poledica uz obalu i zaleđivanje karika.`
        : copy.frostDetail;
    alerts.push({
      id: 'frost-warn',
      kind: 'frost',
      severity: frostSev,
      title: frostTitle,
      detail: frostDetail,
      windowLabel: frostWindow,
      anglerAdvice: copy.frostAdvice,
    });
  }

  // 7. Extreme Heat (only when temperature >= 33°C) & separate High UV (>= 8 when not hot)
  const maxTemp = Math.max(nowTemp, ...next24.map((s) => s.tempC));
  const maxUv = Math.max(weather.uvIndex ?? 0, ...next24.map((s) => s.uvIndex ?? 0));
  if (maxTemp >= 33) {
    const heatSev: Exclude<WeatherAlertSeverity, 'none'> = maxTemp >= 37 ? 'orange' : 'yellow';
    bump(heatSev);
    const hotSlots = next24.filter((s) => s.tempC >= 32);
    const heatWindow = formatHourRange(hotSlots);
    const heatTitle =
      lang === 'sr'
        ? nowTemp >= 33
          ? `Jaka vrućina (sada ${Math.round(nowTemp)}°C · max ${Math.round(maxTemp)}°C)`
          : `Najavljena vrućina (max ${Math.round(maxTemp)}°C · sada ${Math.round(nowTemp)}°C)`
        : copy.heatTitle(maxTemp, maxUv);
    alerts.push({
      id: 'heat-uv',
      kind: 'heat_uv',
      severity: heatSev,
      title: heatTitle,
      detail: copy.heatDetail,
      windowLabel: heatWindow,
      anglerAdvice: copy.heatAdvice,
    });
  } else if (maxUv >= 8) {
    bump('yellow');
    const uvSlots = next24.filter((s) => (s.uvIndex ?? 0) >= 7);
    alerts.push({
      id: 'uv-warn',
      kind: 'heat_uv',
      severity: 'yellow',
      title:
        lang === 'sr'
          ? `Visoko UV zračenje (UV ${Math.round(maxUv)} · temp ${Math.round(nowTemp)}°C)`
          : `High UV radiation (UV ${Math.round(maxUv)} · ${Math.round(nowTemp)}°C)`,
      detail: copy.heatDetail,
      windowLabel: formatHourRange(uvSlots),
      anglerAdvice: copy.heatAdvice,
    });
  }

  const hasWaterHazardAlert = alerts.some(
    (a) =>
      a.kind === 'storm' ||
      a.kind === 'wind' ||
      a.kind === 'fog' ||
      a.kind === 'rain' ||
      a.kind === 'pressure' ||
      (a.kind === 'frost' && nowTemp <= 0)
  );
  const boatSafety: 'safe' | 'caution' | 'danger' =
    state.highest === 'red' || maxGust24h >= 58
      ? 'danger'
      : state.highest === 'orange' || hasWaterHazardAlert || maxGust24h >= 34
        ? 'caution'
        : 'safe';

  return {
    severity: state.highest,
    alerts,
    boatSafety,
    maxGust24h,
    maxRain24h: totalRain24h,
    locationLabel,
  };
}

export function getWaterAlertReason(
  station: RiverStation
): 'flood' | 'near_flood' | 'rapid_rise' | 'rapid_drop' | null {
  if (station.waterLevelCm >= station.floodWarningCm) {
    return 'flood';
  }
  const nearFloodThreshold = Math.max(
    Math.round(station.floodWarningCm * 0.92),
    station.floodWarningCm - 45
  );
  if (station.waterLevelCm >= nearFloodThreshold && station.delta24hCm >= -2) {
    return 'near_flood';
  }
  const rapidThreshold = Math.max(15, station.rapidAlertThresholdCm || 15);
  if (station.delta24hCm >= rapidThreshold) {
    return 'rapid_rise';
  }
  if (station.delta24hCm <= -rapidThreshold) {
    return 'rapid_drop';
  }
  return null;
}

export function evaluateWaterAlert(station: RiverStation | null | undefined): WaterAlertLevel {
  if (!station) return 'none';
  const reason = getWaterAlertReason(station);
  if (reason === 'flood') return 'red';
  if (reason !== null) return 'yellow';
  return 'none';
}

export function evaluateRegionalWaterAlerts(
  activeStation: RiverStation | null | undefined,
  allStations: RiverStation[],
  userCoords?: { lat: number; lng: number } | null,
  radiusKm = 60
): RegionalWaterAlertEvaluation {
  const isGpsScoped = Boolean(userCoords);
  const anchorLat = userCoords ? userCoords.lat : activeStation?.lat;
  const anchorLng = userCoords ? userCoords.lng : activeStation?.lng;
  const regionLabel = activeStation
    ? `${activeStation.station} (${activeStation.river})`
    : 'Region';

  if (anchorLat === undefined || anchorLng === undefined) {
    return {
      level: evaluateWaterAlert(activeStation),
      regionLabel,
      isGpsScoped: false,
      alertingStations: [],
    };
  }

  const candidates = allStations
    .map((st) => ({
      st,
      distanceKm: haversineDistanceKm(anchorLat, anchorLng, st.lat, st.lng),
    }))
    .filter(({ st, distanceKm }) => {
      if (isGpsScoped) {
        return distanceKm <= radiusKm;
      }
      return st.id === activeStation?.id || distanceKm <= radiusKm;
    });

  // If user has GPS enabled but no stations fall strictly inside 60 km, check only the single nearest station within 95 km
  const scopedList =
    candidates.length > 0
      ? candidates
      : allStations
          .map((st) => ({
            st,
            distanceKm: haversineDistanceKm(anchorLat, anchorLng, st.lat, st.lng),
          }))
          .sort((a, b) => a.distanceKm - b.distanceKm)
          .filter((item) => item.distanceKm <= 95)
          .slice(0, 1);

  let highest: WaterAlertLevel = 'none';
  const rawAlerts: Array<{
    st: RiverStation;
    level: Exclude<WaterAlertLevel, 'none'>;
    reason: 'flood' | 'near_flood' | 'rapid_rise' | 'rapid_drop';
    distanceKm: number;
    isDirectGauge: boolean;
  }> = [];

  for (const { st, distanceKm } of scopedList) {
    const reason = getWaterAlertReason(st);
    if (reason !== null) {
      const lvl: Exclude<WaterAlertLevel, 'none'> = reason === 'flood' ? 'red' : 'yellow';
      rawAlerts.push({
        st,
        level: lvl,
        reason,
        distanceKm: Math.round(distanceKm),
        isDirectGauge: !st.upstreamRhmzId && !st.downstreamRhmzId,
      });
      if (lvl === 'red') highest = 'red';
      else if (highest === 'none') highest = 'yellow';
    }
  }

  // Deduplicate interpolated child stations that mirror the exact same upstream RHMZ gauge
  // (always preserve activeStation + direct official gauges so the banner never spams 8 identical Tamiš stretches).
  const sortedRaw = rawAlerts.sort((a, b) => {
    const aActive = a.st.id === activeStation?.id ? 0 : 1;
    const bActive = b.st.id === activeStation?.id ? 0 : 1;
    if (aActive !== bActive) return aActive - bActive;
    if (a.isDirectGauge !== b.isDirectGauge) return a.isDirectGauge ? -1 : 1;
    return a.distanceKm - b.distanceKm;
  });

  const seenAnchorKeys = new Set<string>();
  const alertingStations: RegionalWaterAlertEvaluation['alertingStations'] = [];
  for (const item of sortedRaw) {
    const anchorKey = item.st.upstreamRhmzId || item.st.downstreamRhmzId || item.st.id;
    const isActive = item.st.id === activeStation?.id;
    if (!isActive && !item.isDirectGauge && seenAnchorKeys.has(anchorKey)) {
      continue;
    }
    seenAnchorKeys.add(anchorKey);
    alertingStations.push({
      id: item.st.id,
      river: item.st.river,
      station: item.st.station,
      level: item.level,
      delta24hCm: item.st.delta24hCm,
      waterLevelCm: item.st.waterLevelCm,
      floodWarningCm: item.st.floodWarningCm,
      reason: item.reason,
      distanceKm: item.distanceKm,
    });
  }

  return {
    level: highest,
    regionLabel,
    isGpsScoped,
    alertingStations,
  };
}
