import {
  FishingRecommendation,
  HourlyActivityPoint,
  LanguageCode,
  MoonPhaseInfo,
  RiverStation,
  WeatherSnapshot,
} from '../types/fishing';

const SYNODIC_MONTH = 29.53058867;
const KNOWN_NEW_MOON_MS = Date.UTC(2000, 0, 6, 18, 14, 0);

type LangMap<T> = Record<Exclude<LanguageCode, 'pl' | 'nl' | 'ro'>, T> &
  Partial<Record<'pl' | 'nl' | 'ro', T>>;
function pickLang<T>(map: LangMap<T>, lang: LanguageCode): T {
  return map[lang] ?? map.en;
}

const MOON_PHASE_NAMES: Record<
  'new' | 'waxCres' | 'firstQ' | 'waxGib' | 'full' | 'wanGib' | 'lastQ' | 'wanCres',
  Record<LanguageCode, string>
> = {
  new: {
    sr: 'Mlad mesec',
    en: 'New Moon',
    de: 'Neumond',
    sk: 'Nov',
    hu: 'Újhold',
    fr: 'Nouvelle lune',
    es: 'Luna nueva',
    it: 'Luna nuova',
    pl: 'Nów',
    nl: 'Nieuwe maan',
    ro: 'Lună nouă',
    other: 'New Moon',
  },
  waxCres: {
    sr: 'Rastući srp',
    en: 'Waxing Crescent',
    de: 'Zunehmende Sichel',
    sk: 'Dorastajúci kosáčik',
    hu: 'Növekvő holdsarló',
    fr: 'Premier croissant',
    es: 'Luna creciente',
    it: 'Luna crescente',
    pl: 'Przybywający sierp',
    nl: 'Wassende sikkel',
    ro: 'Semilună în creștere',
    other: 'Waxing Crescent',
  },
  firstQ: {
    sr: 'Prva četvrt',
    en: 'First Quarter',
    de: 'Erstes Viertel',
    sk: 'Prvá štvrť',
    hu: 'Első negyed',
    fr: 'Premier quartier',
    es: 'Cuarto creciente',
    it: 'Primo quarto',
    pl: 'Pierwsza kwadra',
    nl: 'Eerste kwartier',
    ro: 'Primul pătrar',
    other: 'First Quarter',
  },
  waxGib: {
    sr: 'Rastući mesec',
    en: 'Waxing Gibbous',
    de: 'Zunehmender Mond',
    sk: 'Dorastajúci mesiac',
    hu: 'Növekvő hold',
    fr: 'Lune gibbeuse croissante',
    es: 'Gibosa creciente',
    it: 'Gibbosa crescente',
    pl: 'Przybywający księżyc',
    nl: 'Wassende maan',
    ro: 'Lună în creștere',
    other: 'Waxing Gibbous',
  },
  full: {
    sr: 'Pun mesec',
    en: 'Full Moon',
    de: 'Vollmond',
    sk: 'Spln',
    hu: 'Telihold',
    fr: 'Pleine lune',
    es: 'Luna llena',
    it: 'Luna piena',
    pl: 'Pełnia',
    nl: 'Volle maan',
    ro: 'Lună plină',
    other: 'Full Moon',
  },
  wanGib: {
    sr: 'Opadajući mesec',
    en: 'Waning Gibbous',
    de: 'Abnehmender Mond',
    sk: 'Cúvajúci mesiac',
    hu: 'Fogyó hold',
    fr: 'Lune gibbeuse décroissante',
    es: 'Gibosa menguante',
    it: 'Gibbosa calante',
    pl: 'Ubywający księżyc',
    nl: 'Afnemende maan',
    ro: 'Lună în descreștere',
    other: 'Waning Gibbous',
  },
  lastQ: {
    sr: 'Poslednja četvrt',
    en: 'Last Quarter',
    de: 'Letztes Viertel',
    sk: 'Posledná štvrť',
    hu: 'Utolsó negyed',
    fr: 'Dernier quartier',
    es: 'Cuarto menguante',
    it: 'Ultimo quarto',
    pl: 'Ostatnia kwadra',
    nl: 'Laatste kwartier',
    ro: 'Ultimul pătrar',
    other: 'Last Quarter',
  },
  wanCres: {
    sr: 'Opadajući srp',
    en: 'Waning Crescent',
    de: 'Abnehmende Sichel',
    sk: 'Cúvajúci kosáčik',
    hu: 'Fogyó holdsarló',
    fr: 'Dernier croissant',
    es: 'Luna menguante',
    it: 'Luna calante',
    pl: 'Ubywający sierp',
    nl: 'Afnemende sikkel',
    ro: 'Semilună în descreștere',
    other: 'Waning Crescent',
  },
};

const MOON_ADVICE: Record<'high' | 'moderate' | 'calm', Record<LanguageCode, string>> = {
  high: {
    sr: 'Jaka solunarna aktivnost: grabljivice i krupniji šaran se intenzivnije hrane u glavnim periodima.',
    en: 'Strong solunar activity: predators and larger carp feed more aggressively during major windows.',
    de: 'Starke Solunar-Aktivität: Raubfische und große Karpfen fressen intensiv in den Hauptphasen.',
    sk: 'Silná solunárna aktivita: dravce a veľké kapry sa intenzívnejšie kŕmia v hlavných oknách.',
    hu: 'Erős szolunáris aktivitás: a ragadozók és a nagy pontyok élénkebben táplálkoznak a fő időszakokban.',
    fr: 'Forte activité solunaire : carnassiers et grosses carpes se nourrissent plus intensément.',
    es: 'Fuerte actividad solunar: depredadores y grandes carpas comen con más intensidad.',
    it: 'Forte attività solunare: predatori e grosse carpe si alimentano con maggiore intensità.',
    pl: 'Silna aktywność solunarna: drapieżniki i duże karpie żerują intensywniej w głównych oknach.',
    nl: 'Sterke solunaire activiteit: roofvissen en grote karpers azen actiever in de hoofdperiodes.',
    ro: 'Activitate solunară puternică: răpitorii și crapul mare se hrănesc intens în ferestrele majore.',
    other: 'Strong solunar activity: predators and larger carp feed more aggressively during major windows.',
  },
  moderate: {
    sr: 'Solidna aktivnost ribe u periodima izlaska i zalaska sunca.',
    en: 'Steady fish activity around sunrise and sunset feeding windows.',
    de: 'Solide Fischaktivität rund um Sonnenaufgang und Sonnenuntergang.',
    sk: 'Stabilná aktivita rýb okolo východu a západu slnka.',
    hu: 'Kiegyensúlyozott halaktivitás napkelte és napnyugta környékén.',
    fr: 'Activité régulière autour du lever et du coucher du soleil.',
    es: 'Actividad estable del pescado al amanecer y al atardecer.',
    it: 'Attività costante attorno all’alba e al tramonto.',
    pl: 'Stabilna aktywność ryb w okolicach wschodu i zachodu słońca.',
    nl: 'Stabiele visactiviteit rond zonsopkomst en zonsondergang.',
    ro: 'Activitate constantă a peștelui în jurul răsăritului și apusului.',
    other: 'Steady fish activity around sunrise and sunset feeding windows.',
  },
  calm: {
    sr: 'Stabilna ali mirnija aktivnost; najbolje rezultate daju tiha mesta i finiji pribor.',
    en: 'Steadier, calmer bite; quiet swims and finesse rigs perform best.',
    de: 'Ruhigere Beißphase; leise Plätze und feinere Montagen bringen den Erfolg.',
    sk: 'Pokojnejšia aktivita; najlepšie výsledky prinášajú tiché miesta a jemnejšia zostava.',
    hu: 'Nyugodtabb kapásidőszak; a csendes helyek és a finomabb szerelékek működnek legjobban.',
    fr: 'Activité plus calme ; privilégiez les postes discrets et montages fins.',
    es: 'Picada más tranquila; funcionan mejor los puestos silenciosos y aparejos finos.',
    it: 'Attività più calma; rendono al meglio gli spot tranquilli e le montature fini.',
    pl: 'Spokojniejsze brania; najlepsze wyniki dają ciche miejscówki i delikatniejsze zestawy.',
    nl: 'Rustigere bijtperiode; stille stekken en fijnere montages werken het best.',
    ro: 'Activitate mai calmă; locurile liniștite și monturile fine dau cele mai bune rezultate.',
    other: 'Steadier, calmer bite; quiet swims and finesse rigs perform best.',
  },
};

export function calculateMoonPhase(
  date: Date = new Date(),
  lang: LanguageCode = 'sr'
): MoonPhaseInfo {
  const diffDays = (date.getTime() - KNOWN_NEW_MOON_MS) / (1000 * 60 * 60 * 24);
  const ageDays = ((diffDays % SYNODIC_MONTH) + SYNODIC_MONTH) % SYNODIC_MONTH;
  const phaseRatio = ageDays / SYNODIC_MONTH;
  const illuminationPct = Math.round(((1 - Math.cos(phaseRatio * 2 * Math.PI)) / 2) * 100);

  let phaseKey: keyof typeof MOON_PHASE_NAMES = 'new';
  if (ageDays < 1.85 || ageDays >= 27.68) phaseKey = 'new';
  else if (ageDays < 5.54) phaseKey = 'waxCres';
  else if (ageDays < 9.23) phaseKey = 'firstQ';
  else if (ageDays < 12.92) phaseKey = 'waxGib';
  else if (ageDays < 16.61) phaseKey = 'full';
  else if (ageDays < 20.3) phaseKey = 'wanGib';
  else if (ageDays < 23.99) phaseKey = 'lastQ';
  else phaseKey = 'wanCres';

  const shiftMinutes = Math.round(ageDays * 50) % 720;
  const formatWindow = (baseHour: number, offsetMin: number, durationMin: number) => {
    const startTotal = (baseHour * 60 + offsetMin) % 1440;
    const endTotal = (startTotal + durationMin) % 1440;
    const fmt = (m: number) =>
      `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
    return `${fmt(startTotal)} – ${fmt(endTotal)}`;
  };

  const majorWindows = [
    formatWindow(5, shiftMinutes, 120),
    formatWindow(17, shiftMinutes, 120),
  ];
  const minorWindows = [
    formatWindow(11, shiftMinutes, 60),
    formatWindow(23, shiftMinutes, 60),
  ];

  let fishingRating: 'Visoka' | 'Umerena' | 'Mirna' = 'Umerena';
  let advice = MOON_ADVICE.moderate[lang];

  if (phaseKey === 'full' || phaseKey === 'new') {
    fishingRating = 'Visoka';
    advice = MOON_ADVICE.high[lang];
  } else if (phaseKey === 'firstQ' || phaseKey === 'lastQ') {
    fishingRating = 'Mirna';
    advice = MOON_ADVICE.calm[lang];
  }

  return {
    phaseName: MOON_PHASE_NAMES[phaseKey][lang],
    ageDays: Number(ageDays.toFixed(1)),
    illuminationPct,
    phaseRatio,
    fishingRating,
    majorWindows,
    minorWindows,
    advice,
  };
}

const WEATHER_LABELS: Record<
  'clear' | 'mostlyClear' | 'cloudy' | 'fog' | 'drizzle' | 'rain' | 'snow' | 'showers' | 'storm' | 'variable',
  Record<LanguageCode, string>
> = {
  clear: { sr: 'Vedro', en: 'Clear sky', de: 'Klar', sk: 'Jasno', hu: 'Derült', fr: 'Ciel dégagé', es: 'Despejado', it: 'Sereno', pl: 'Bezchmurnie', nl: 'Helder', ro: 'Senin', other: 'Clear sky' },
  mostlyClear: { sr: 'Pretežno vedro', en: 'Partly cloudy', de: 'Überwiegend klar', sk: 'Polojasno', hu: 'Többnyire derült', fr: 'Peu nuageux', es: 'Poco nuboso', it: 'Poco nuvoloso', pl: 'Częściowe zachmurzenie', nl: 'Licht bewolkt', ro: 'Parțial noros', other: 'Partly cloudy' },
  cloudy: { sr: 'Oblačno', en: 'Overcast', de: 'Bewölkt', sk: 'Zamračené', hu: 'Felhős', fr: 'Couvert', es: 'Nublado', it: 'Coperto', pl: 'Pochmurno', nl: 'Bewolkt', ro: 'Înnorat', other: 'Overcast' },
  fog: { sr: 'Magla uz vodu', en: 'River mist / fog', de: 'Nebel am Wasser', sk: 'Hmla pri vode', hu: 'Köd a víz felett', fr: 'Brouillard sur l’eau', es: 'Niebla en el río', it: 'Nebbia sul fiume', pl: 'Mgła nad wodą', nl: 'Mist aan het water', ro: 'Ceață pe apă', other: 'River mist / fog' },
  drizzle: { sr: 'Sitna kiša / rosulja', en: 'Light drizzle', de: 'Nieselregen', sk: 'Mrholenie', hu: 'Szitálás', fr: 'Bruine légère', es: 'Llovizna', it: 'Pioviggine', pl: 'Mżawka', nl: 'Motregen', ro: 'Burniță', other: 'Light drizzle' },
  rain: { sr: 'Kiša', en: 'Rain', de: 'Regen', sk: 'Dážď', hu: 'Eső', fr: 'Pluie', es: 'Lluvia', it: 'Pioggia', pl: 'Deszcz', nl: 'Regen', ro: 'Ploaie', other: 'Rain' },
  snow: { sr: 'Sneg', en: 'Snow', de: 'Schnee', sk: 'Sneh', hu: 'Hó', fr: 'Neige', es: 'Nieve', it: 'Neve', pl: 'Śnieg', nl: 'Sneeuw', ro: 'Ninsoare', other: 'Snow' },
  showers: { sr: 'Pljuskovi', en: 'Showers', de: 'Regenschauer', sk: 'Prehánky', hu: 'Záporok', fr: 'Averses', es: 'Chubascos', it: 'Rovesci', pl: 'Przelotne opady', nl: 'Buien', ro: 'Averse', other: 'Showers' },
  storm: { sr: 'Grmljavina (oprez na vodi!)', en: 'Thunderstorm (use caution!)', de: 'Gewitter (Vorsicht am Wasser!)', sk: 'Búrka (pozor pri vode!)', hu: 'Zivatar (óvatosan a parton!)', fr: 'Orage (prudence au bord de l’eau !)', es: 'Tormenta (¡precaución en el agua!)', it: 'Temporale (prudenza in acqua!)', pl: 'Burza (ostrożnie nad wodą!)', nl: 'Onweer (pas op aan het water!)', ro: 'Furtună (atenție pe apă!)', other: 'Thunderstorm (use caution!)' },
  variable: { sr: 'Promenljivo', en: 'Variable', de: 'Wechselhaft', sk: 'Premenlivé', hu: 'Változó', fr: 'Variable', es: 'Variable', it: 'Variabile', pl: 'Zmiennie', nl: 'Wisselvallig', ro: 'Variabil', other: 'Variable' },
};

export function getWeatherCodeLabel(code: number, lang: LanguageCode = 'sr'): string {
  if (code === 0) return WEATHER_LABELS.clear[lang];
  if (code === 1 || code === 2) return WEATHER_LABELS.mostlyClear[lang];
  if (code === 3) return WEATHER_LABELS.cloudy[lang];
  if (code === 45 || code === 48) return WEATHER_LABELS.fog[lang];
  if (code >= 51 && code <= 57) return WEATHER_LABELS.drizzle[lang];
  if (code >= 61 && code <= 67) return WEATHER_LABELS.rain[lang];
  if (code >= 71 && code <= 77) return WEATHER_LABELS.snow[lang];
  if (code >= 80 && code <= 82) return WEATHER_LABELS.showers[lang];
  if (code >= 95) return WEATHER_LABELS.storm[lang];
  return WEATHER_LABELS.variable[lang];
}

/**
 * Smoothly calibrates raw additive fishing index points into a realistic,
 * wider percentage spread so strong days land around 76–85% (rarely 87–89%)
 * instead of clustering near 95–98%.
 */
function calibrateFishingPercent(rawScore: number, minOut = 20, maxOut = 88): number {
  let mapped: number;
  if (rawScore <= 45) {
    mapped = 20 + (rawScore - 15) * 0.85;
  } else if (rawScore <= 75) {
    mapped = 45.5 + (rawScore - 45) * 0.78;
  } else if (rawScore <= 100) {
    mapped = 68.9 + (rawScore - 75) * 0.56;
  } else {
    mapped = 82.9 + Math.min(6, (rawScore - 100) * 0.25);
  }
  return Math.max(minOut, Math.min(maxOut, Math.round(mapped)));
}

export function computeHourlyFishActivity(
  weather: WeatherSnapshot,
  station: RiverStation,
  moon: MoonPhaseInfo
): HourlyActivityPoint[] {
  const slots =
    weather.hourly.length > 0
      ? weather.hourly
      : Array.from({ length: 8 }, (_, idx) => {
          const d = new Date();
          d.setHours(d.getHours() + idx, 0, 0, 0);
          return {
            time: d.toISOString(),
            tempC: weather.tempC,
            precipitationProb: 15,
            windKmh: weather.windKmh,
            pressureHpa: weather.pressureHpa,
            weatherCode: weather.weatherCode,
          };
        });

  return slots.map((slot) => {
    const dt = new Date(slot.time);
    const hour = dt.getHours();
    const timeLabel = `${String(hour).padStart(2, '0')}:00`;

    let score = 46;
    const isDawnOrDusk = (hour >= 5 && hour <= 9) || (hour >= 16 && hour <= 20);
    if (isDawnOrDusk) score += 22;
    else if (hour >= 11 && hour <= 14) score -= 8;

    if (slot.pressureHpa >= 1008 && slot.pressureHpa <= 1022) score += 10;
    else if (slot.pressureHpa < 1002 || slot.pressureHpa > 1030) score -= 9;

    if (slot.windKmh >= 5 && slot.windKmh <= 18) score += 8;
    else if (slot.windKmh > 30) score -= 18;

    if (station.waterTempC >= 10 && station.waterTempC <= 21) score += 8;
    else if (station.waterTempC < 6) score -= 12;

    if (Math.abs(station.delta24hCm) >= station.rapidAlertThresholdCm) {
      score -= 8;
    }

    if (moon.fishingRating === 'Visoka') score += 9;
    else if (moon.fishingRating === 'Mirna') score -= 5;

    const activityScore = calibrateFishingPercent(score, 22, 87);
    return {
      timeLabel,
      activityScore,
      tempC: slot.tempC,
      pressureHpa: slot.pressureHpa,
      windKmh: slot.windKmh,
      isSolunarPeak: isDawnOrDusk || activityScore >= 75,
    };
  });
}

function buildFactorContext(
  lang: LanguageCode,
  moon: MoonPhaseInfo,
  river: RiverStation,
  pressureHpa: number,
  pressureTrend: WeatherSnapshot['pressureTrend']
): string {
  const wt = river.waterTempC.toFixed(1);
  const pHpa = Math.round(pressureHpa);
  const wl = `${river.waterLevelCm} cm (${river.delta24hCm >= 0 ? `+${river.delta24hCm}` : river.delta24hCm} cm)`;
  const waterTrendLabel =
    river.trend === 'porast'
      ? { sr: 'u porastu', en: 'rising', de: 'steigend', sk: 'stúpa', hu: 'árad', fr: 'en hausse', es: 'subiendo', it: 'in crescita', pl: 'rośnie', nl: 'stijgend', ro: 'în creștere', other: 'rising' }[lang]
      : river.trend === 'opadanje'
        ? { sr: 'u opadanju', en: 'falling', de: 'fallend', sk: 'klesá', hu: 'apad', fr: 'en baisse', es: 'bajando', it: 'in calo', pl: 'opada', nl: 'dalend', ro: 'în scădere', other: 'falling' }[lang]
        : { sr: 'stabilan', en: 'steady', de: 'stabil', sk: 'ustálený', hu: 'stabil', fr: 'stable', es: 'estable', it: 'stabile', pl: 'stabilny', nl: 'stabiel', ro: 'stabil', other: 'steady' }[lang];
  const pressTrendLabel =
    pressureTrend === 'raste'
      ? { sr: 'raste', en: 'rising', de: 'steigend', sk: 'stúpa', hu: 'emelkedik', fr: 'en hausse', es: 'subiendo', it: 'in salita', pl: 'rośnie', nl: 'stijgend', ro: 'în creștere', other: 'rising' }[lang]
      : pressureTrend === 'pada'
        ? { sr: 'pada', en: 'falling', de: 'fallend', sk: 'klesá', hu: 'csökken', fr: 'en baisse', es: 'bajando', it: 'in calo', pl: 'spada', nl: 'dalend', ro: 'în scădere', other: 'falling' }[lang]
        : { sr: 'stabilan', en: 'steady', de: 'stabil', sk: 'stabilný', hu: 'stabil', fr: 'stable', es: 'estable', it: 'stabile', pl: 'stabilne', nl: 'stabiel', ro: 'stabil', other: 'steady' }[lang];

  switch (lang) {
    case 'sr':
      return `Mena: ${moon.phaseName} (${moon.illuminationPct}%). Vodostaj ${river.river}: ${wl}, ${waterTrendLabel}. Pritisak: ${pHpa} hPa (${pressTrendLabel}), temp. vode ${wt} °C.`;
    case 'de':
      return `Mondphase: ${moon.phaseName} (${moon.illuminationPct}%). Pegel ${river.river}: ${wl}, ${waterTrendLabel}. Luftdruck: ${pHpa} hPa (${pressTrendLabel}), Wassertemp. ${wt} °C.`;
    case 'sk':
      return `Fáza mesiaca: ${moon.phaseName} (${moon.illuminationPct}%). Vodný stav ${river.river}: ${wl}, ${waterTrendLabel}. Tlak: ${pHpa} hPa (${pressTrendLabel}), tepl. vody ${wt} °C.`;
    case 'hu':
      return `Holdfázis: ${moon.phaseName} (${moon.illuminationPct}%). Vízállás (${river.river}): ${wl}, ${waterTrendLabel}. Légnyomás: ${pHpa} hPa (${pressTrendLabel}), vízhőfok ${wt} °C.`;
    case 'fr':
      return `Lune : ${moon.phaseName} (${moon.illuminationPct}%). Niveau (${river.river}) : ${wl}, ${waterTrendLabel}. Pression : ${pHpa} hPa (${pressTrendLabel}), eau ${wt} °C.`;
    case 'es':
      return `Luna: ${moon.phaseName} (${moon.illuminationPct}%). Nivel (${river.river}): ${wl}, ${waterTrendLabel}. Presión: ${pHpa} hPa (${pressTrendLabel}), agua ${wt} °C.`;
    case 'it':
      return `Luna: ${moon.phaseName} (${moon.illuminationPct}%). Livello (${river.river}): ${wl}, ${waterTrendLabel}. Pressione: ${pHpa} hPa (${pressTrendLabel}), acqua ${wt} °C.`;
    case 'pl':
      return `Księżyc: ${moon.phaseName} (${moon.illuminationPct}%). Stan wody (${river.river}): ${wl}, ${waterTrendLabel}. Ciśnienie: ${pHpa} hPa (${pressTrendLabel}), temp. wody ${wt} °C.`;
    case 'nl':
      return `Maan: ${moon.phaseName} (${moon.illuminationPct}%). Waterstand (${river.river}): ${wl}, ${waterTrendLabel}. Luchtdruk: ${pHpa} hPa (${pressTrendLabel}), watertemp. ${wt} °C.`;
    case 'ro':
      return `Lună: ${moon.phaseName} (${moon.illuminationPct}%). Nivel apă (${river.river}): ${wl}, ${waterTrendLabel}. Presiune: ${pHpa} hPa (${pressTrendLabel}), temp. apei ${wt} °C.`;
    case 'en':
    case 'other':
    default:
      return `Moon: ${moon.phaseName} (${moon.illuminationPct}%). Water level (${river.river}): ${wl}, ${waterTrendLabel}. Pressure: ${pHpa} hPa (${pressTrendLabel}), water temp ${wt} °C.`;
  }
}

function normalizeSpeciesKey(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/č|ć/g, 'c')
    .replace(/š/g, 's')
    .replace(/ž/g, 'z')
    .replace(/đ/g, 'dj');
}

function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function getFishingRecommendations(
  weather: WeatherSnapshot,
  river: RiverStation,
  moon: MoonPhaseInfo,
  lang: LanguageCode = 'sr',
  maxResults: number = 4,
  favoriteSpecies: string[] = [],
  randomSeed?: string
): FishingRecommendation[] {
  const { tempC, pressureHpa, pressureTrend, windKmh, cloudCoverPct } = weather;
  const { waterTempC, trend: waterTrend, clarity } = river;
  const waterType = river.waterBodyType || 'river';
  const baseDepth =
    river.typicalDepthM ??
    (waterType === 'lake' ? 8.5 : waterType === 'canal' ? 2.9 : waterType === 'tributary' ? 2.6 : 4.2);

  const recs: FishingRecommendation[] = [];
  const factors = buildFactorContext(lang, moon, river, pressureHpa, pressureTrend);
  const wt = waterTempC.toFixed(1);
  const wKmh = Math.round(windKmh);
  const typicalLower = river.typicalSpecies.map((s) => s.toLowerCase());
  const isTypical = (name: string) =>
    typicalLower.some((s) => s.includes(name.toLowerCase()));

  const isLake = waterType === 'lake';
  const isTributary = waterType === 'tributary';
  const windChop = windKmh >= 14;
  const lowPressure = pressureHpa < 1008;
  const highPressure = pressureHpa > 1022;
  const solunarBonus = moon.fishingRating === 'Visoka' ? 5 : 0;

  const fmtDepth = (minM: number, maxM: number) =>
    `${Math.max(0.5, minM).toFixed(1)}–${Math.max(minM + 0.6, maxM).toFixed(1)} m`;

  // 1. Šaran / Carp
  let saranScore = 60;
  if (waterTempC >= 12 && waterTempC <= 24) saranScore += 18;
  else if (waterTempC < 8) saranScore -= 24;
  if (pressureTrend === 'stabilan' || pressureTrend === 'pada') saranScore += 8;
  if (waterTrend === 'porast' && clarity !== 'Mutna') saranScore += 6;
  if (windChop && isLake) saranScore += 5;
  saranScore += solunarBonus;
  if (isTypical('šaran')) saranScore += 8;

  const saranDepth =
    waterTempC < 10
      ? fmtDepth(Math.min(baseDepth * 0.85, 5.5), Math.min(baseDepth * 1.15, 8.5))
      : waterTrend === 'porast'
        ? fmtDepth(1.2, 2.8)
        : isLake
          ? fmtDepth(2.2, Math.min(baseDepth * 0.75, 5.2))
          : fmtDepth(2.0, 4.2);

  const saranBaitsByLang: LangMap<string[]> = {
    sr: waterTempC < 12 ? ['Crvići / Pinki', 'Šećerac', 'Pop-up boila 10–12 mm'] : ['Kuvani kukuruz', 'Boila (jagoda/riba 16 mm)', 'Peleti halibut 8 mm'],
    en: waterTempC < 12 ? ['Maggots', 'Sweetcorn', '10–12 mm Pop-up boilie'] : ['Boiled maize', '16 mm Strawberry/Fishmeal boilie', '8 mm Halibut pellets'],
    de: waterTempC < 12 ? ['Maden', 'Zuckermais', '10–12 mm Pop-Up-Boilie'] : ['Hartmais', '16 mm Boilie (Erdbeere/Fisch)', '8 mm Heilbuttpellets'],
    sk: waterTempC < 12 ? ['Kostné červy', 'Cukrová kukurica', '10–12 mm Pop-up boilies'] : ['Varená kukurica', '16 mm Boilies (jahoda/ryba)', '8 mm Halibut pelety'],
    hu: waterTempC < 12 ? ['Csonti', 'Csemegekukorica', '10–12 mm Pop-up bojli'] : ['Főtt kukorica', '16 mm Bojli (eper/halas)', '8 mm Halibut pellet'],
    fr: waterTempC < 12 ? ['Asticots', 'Maïs doux', 'Pop-up 10–12 mm'] : ['Maïs cuit', 'Bouillette 16 mm (fraise/poisson)', 'Pellets flétan 8 mm'],
    es: waterTempC < 12 ? ['Asticot', 'Maíz dulce', 'Pop-up 10–12 mm'] : ['Maíz cocido', 'Boilie 16 mm (fresa/pescado)', 'Pellets halibut 8 mm'],
    it: waterTempC < 12 ? ['Bigattini', 'Mais dolce', 'Pop-up 10–12 mm'] : ['Mais cotto', 'Boilies 16 mm (fragola/pesce)', 'Pellet halibut 8 mm'],
    pl: waterTempC < 12 ? ['Białe robaki', 'Kukurydza słodka', 'Kulka pop-up 10–12 mm'] : ['Kukurydza gotowana', 'Kulka 16 mm (truskawka/ryba)', 'Pellet halibut 8 mm'],
    nl: waterTempC < 12 ? ['Maden', 'Zoete mais', '10–12 mm Pop-up boilie'] : ['Gekookte mais', '16 mm Boilie (aardbei/vismeel)', '8 mm Halibut pellets'],
    ro: waterTempC < 12 ? ['Viermuși', 'Porumb dulce', 'Boilies pop-up 10–12 mm'] : ['Porumb fiert', 'Boilies 16 mm (căpșuni/pește)', 'Pelete halibut 8 mm'],
    other: waterTempC < 12 ? ['Maggots', 'Sweetcorn', '10–12 mm Pop-up boilie'] : ['Boiled maize', '16 mm Strawberry/Fishmeal boilie', '8 mm Halibut pellets'],
  };

  const saranPres: LangMap<string> = {
    sr: waterTempC < 11 ? 'Fini predvez 0.14–0.16 mm, PVA kesica, kratak predvez na dnu (Method)' : 'Hranilište + dlaka (hair-rig), mirno polaganje uz rub struje ili spruda',
    en: waterTempC < 11 ? 'Light 0.14–0.16 mm rig, small PVA bag, short Method hooklink on bottom' : 'Hair-rig on baited gravel edge, stationary presentation along slack seam',
    de: waterTempC < 11 ? 'Feines 0,14–0,16 mm Vorfach, kleines PVA-Säckchen, Method-Feeder' : 'Haarmontage am angefütterten Kantenbereich, ruhige Grundablage',
    sk: waterTempC < 11 ? 'Jemný nadväzec 0,14–0,16 mm, malé PVA vrecko, Method feeder' : 'Vlasová montáž na zakŕmenom zlome, pokojná prezentácia pri dne',
    hu: waterTempC < 11 ? 'Finom 0,14–0,16 mm előke, kis PVA csomag, Method kosár' : 'Hajszálelőkés fenekező etetett törésen, nyugodt tálalás',
    fr: waterTempC < 11 ? 'Bas de ligne fin 0,14–0,16 mm, petit sac PVA, Method feeder' : 'Montage au cheveu sur bordure amorcée, présentation posée stable',
    es: waterTempC < 11 ? 'Bajo fino 0,14–0,16 mm, bolsa PVA pequeña, Method feeder' : 'Montaje al pelo sobre cebadero en escalón, presentación estática',
    it: waterTempC < 11 ? 'Terminale sottile 0,14–0,16 mm, sacchetto PVA, Method feeder' : 'Hair-rig su pasturazione al gradino, presentazione ferma sul fondo',
    other: waterTempC < 11 ? 'Light 0.14–0.16 mm rig, small PVA bag, short Method hooklink' : 'Hair-rig on baited gravel edge, stationary presentation',
  };

  const saranText: LangMap<Omit<FishingRecommendation, 'species' | 'score' | 'activityLevel' | 'targetDepth' | 'presentation' | 'topBaits'>> = {
    sr: {
      technique: waterTempC < 11 ? 'Finiji feeder / Method feeder' : 'Dubinka ili Feeder na hranilište',
      recommendedBait: saranBaitsByLang.sr.join(' · '),
      bestSpot: isLake ? 'Vetrovite obale, podvodni platoi i pojasevi trske' : waterTrend === 'porast' ? 'Plića priobalna zona i potopljeno šiblje' : 'Rubovi matice, prelazi i mirni virovi',
      reason: `${waterTempC < 10 ? 'U hladnijoj vodi šaran se drži dubljih zimovnika uz sitnu prihranu.' : isLake && windChop ? 'Vetar pokreće hranu ka obali — šaran prati talase.' : 'Šaran se aktivno hrani na dnu u mirnijim delovima toka.'} ${factors}`,
    },
    en: {
      technique: waterTempC < 11 ? 'Light Feeder / Method Feeder' : 'Ledger / Hair-rig Feeder on baited spot',
      recommendedBait: saranBaitsByLang.en.join(' · '),
      bestSpot: isLake ? 'Windward lake banks, submerged plateaus & weed edges' : waterTrend === 'porast' ? 'Shallow bankside margins & flooded brush' : 'Current seams, drop-offs & slack eddies',
      reason: `${waterTempC < 10 ? 'Cooler water holds carp in deeper slacks with light feeding.' : 'Carp actively patrol bottom edges along steady swims.'} ${factors}`,
    },
    de: {
      technique: waterTempC < 11 ? 'Feines Feeder- / Method-Feeder-Angeln' : 'Grundmontage oder Feeder auf Futterplatz',
      recommendedBait: saranBaitsByLang.de.join(' · '),
      bestSpot: isLake ? 'Auflandige Seeufer, Plateaus und Krautkanten' : waterTrend === 'porast' ? 'Flachwasserzonen & überflutetes Ufer' : 'Strömungskanten & ruhige Gumpen',
      reason: `${waterTempC < 10 ? 'In kühlem Wasser stehen Karpfen tief und fressen sparsam.' : 'Karpfen ziehen an ruhigen Grundkanten auf Nahrungssuche.'} ${factors}`,
    },
    sk: {
      technique: waterTempC < 11 ? 'Jemný feeder / Method feeder' : 'Položená alebo feeder na kŕmnom mieste',
      recommendedBait: saranBaitsByLang.sk.join(' · '),
      bestSpot: isLake ? 'Náveterné brehy jazera, lavice a okraje rastlín' : waterTrend === 'porast' ? 'Plytšie príbrežné zóny a zatopené kríky' : 'Okraje prúdnice, zlomy dna a tiché tíšiny',
      reason: `${waterTempC < 10 ? 'V chladnejšej vode je kapor v hlbších jamách.' : 'Kapor aktívne zbiera potravu pri dne na okrajoch prúdu.'} ${factors}`,
    },
    hu: {
      technique: waterTempC < 11 ? 'Finom feeder / Method feeder' : 'Fenekező vagy feeder etetett helyen',
      recommendedBait: saranBaitsByLang.hu.join(' · '),
      bestSpot: isLake ? 'Szélcsapott partok, törések és hínárszélek' : waterTrend === 'porast' ? 'Sekélyebb parti sávok, elöntött bokrok' : 'Fősodor széle, törések és csendes forgók',
      reason: `${waterTempC < 10 ? 'Hideg vízben a ponty mélyebb részeken tartózkodik.' : 'A ponty aktívan táplálkozik a mederfenéken.'} ${factors}`,
    },
    fr: {
      technique: waterTempC < 11 ? 'Feeder fin / Method feeder' : 'Batterie ou feeder sur poste amorcé',
      recommendedBait: saranBaitsByLang.fr.join(' · '),
      bestSpot: isLake ? 'Berges exposées au vent, hauts-fonds et herbiers' : waterTrend === 'porast' ? 'Bordures peu profondes et herbiers inondés' : 'Veines de courant, cassures et contre-courants',
      reason: `${waterTempC < 10 ? 'En eau fraîche, la carpe reste en fosse calme avec peu d’amorce.' : 'Les carpes fouillent activement les bordures et cassures.'} ${factors}`,
    },
    es: {
      technique: waterTempC < 11 ? 'Feeder fino / Method feeder' : 'Fondo o feeder sobre cebadero',
      recommendedBait: saranBaitsByLang.es.join(' · '),
      bestSpot: isLake ? 'Orillas con viento de cara, mesetas y algas' : waterTrend === 'porast' ? 'Orillas someras y arbustos inundados' : 'Límites de corriente, desniveles y remansos',
      reason: `${waterTempC < 10 ? 'En agua fría la carpa busca pozas profundas con poco cebo.' : 'La carpa come activa en escalones y remansos del fondo.'} ${factors}`,
    },
    it: {
      technique: waterTempC < 11 ? 'Feeder leggero / Method feeder' : 'Fondo o feeder su pasturazione',
      recommendedBait: saranBaitsByLang.it.join(' · '),
      bestSpot: isLake ? 'Sponde battute dal vento, secche e erbai' : 'Margini di corrente, gradini e buche calme',
      reason: `${waterTempC < 10 ? 'In acqua fredda la carpa staziona sul fondo più profondo.' : 'La carpa grufola attiva lungo i gradini del fondo.'} ${factors}`,
    },
    other: {
      technique: waterTempC < 11 ? 'Light Feeder / Method Feeder' : 'Ledger / Hair-rig Feeder on baited spot',
      recommendedBait: saranBaitsByLang.other.join(' · '),
      bestSpot: isLake ? 'Windward lake banks, submerged plateaus & weed edges' : 'Current seams, drop-offs & slack eddies',
      reason: `${waterTempC < 10 ? 'Cooler water holds carp in deeper slacks with light feeding.' : 'Carp actively patrol bottom edges along steady swims.'} ${factors}`,
    },
  };

  const saranCalibrated = calibrateFishingPercent(saranScore, 22, 88);
  recs.push({
    species: 'Šaran',
    score: saranCalibrated,
    activityLevel: saranCalibrated >= 74 ? 'Visoka' : saranCalibrated >= 52 ? 'Umerena' : 'Slaba',
    targetDepth: saranDepth,
    presentation: pickLang(saranPres, lang),
    topBaits: pickLang(saranBaitsByLang, lang),
    ...pickLang(saranText, lang),
  });

  // 2. Smuđ / Zander
  let smudjScore = 64;
  if (waterTempC >= 5 && waterTempC <= 17) smudjScore += 14;
  if (clarity === 'Blago zamućena') smudjScore += 12;
  if (cloudCoverPct >= 45 || windKmh >= 9) smudjScore += 8;
  if (pressureTrend === 'pada' || lowPressure) smudjScore += 6;
  smudjScore += solunarBonus;
  if (isTypical('smuđ')) smudjScore += 8;

  const smudjDepth = highPressure
    ? fmtDepth(Math.max(3.5, baseDepth * 0.8), Math.max(5.5, baseDepth * 1.1))
    : fmtDepth(Math.max(2.0, baseDepth * 0.55), Math.max(3.8, baseDepth * 0.95));

  const smudjBaitsByLang: LangMap<string[]> = {
    sr: clarity === 'Mutna' ? ['Silikonac Chartreuse/Bela 9 cm', 'Vobler sa zvečkom 7–9 cm', 'Parče ribe na dnu'] : ['Silikonac Motor Oil / Sedef 8–10 cm', 'Keder (beovica/krkuša)', 'Tvič vobler 8 cm'],
    en: clarity === 'Mutna' ? ['Chartreuse/White shad 9 cm', 'Rattling crankbait 7–9 cm', 'Cut fish strip'] : ['Motor oil / Pearl shad 8–10 cm', 'Small deadbait / livebait', 'Suspending minnow 8 cm'],
    de: clarity === 'Mutna' ? ['Gummifisch Chartreuse/Weiß 9 cm', 'Rasselwobbler 7–9 cm', 'Fischfetzen'] : ['Gummifisch Motor Oil / Perlmutt 9 cm', 'Köderfisch am Grund', 'Twitchbait 8 cm'],
    sk: clarity === 'Mutna' ? ['Guma Chartreuse/Biela 9 cm', 'Hrkajúci wobler 7–9 cm', 'Rybka na dne'] : ['Guma Motor Oil / Perleť 9 cm', 'Belica na položenú', 'Vobler 8 cm'],
    hu: clarity === 'Mutna' ? ['Chartreuse/Fehér gumihal 9 cm', 'Csörgős wobbler 7–9 cm', 'Halszelet'] : ['Motor Oil / Gyöngyház gumihal 9 cm', 'Sneci fenéken', 'Twitch wobbler 8 cm'],
    fr: clarity === 'Mutna' ? ['Shad Chartreuse/Blanc 9 cm', 'Crankbait bruiteur 7–9 cm', 'Vif posé'] : ['Shad Motor Oil / Nacré 9 cm', 'Petit poisson mort manié', 'Minnow 8 cm'],
    es: clarity === 'Mutna' ? ['Vinilo Chartreuse/Blanco 9 cm', 'Crankbait con sonajero', 'Pez muerto'] : ['Vinilo Motor Oil / Perla 9 cm', 'Pez pasto en fondo', 'Minnow 8 cm'],
    it: clarity === 'Mutna' ? ['Shad Chartreuse/Bianco 9 cm', 'Crankbait rumoroso', 'Pesce morto'] : ['Shad Motor Oil / Perla 9 cm', 'Pesciolino a fondo', 'Minnow 8 cm'],
    other: clarity === 'Mutna' ? ['Chartreuse/White shad 9 cm', 'Rattling crankbait 7–9 cm', 'Cut fish strip'] : ['Motor oil / Pearl shad 8–10 cm', 'Small baitfish', 'Suspending minnow 8 cm'],
  };

  const smudjPres: LangMap<string> = {
    sr: waterTempC < 10 ? 'Sporo džigovanje sa dugom pauzom (2–3 s) po samom dnu (10–14 g glava)' : 'Dvostruki skok po dnu u sumrak ili drop-shot uz kamenitu špornu',
    en: waterTempC < 10 ? 'Slow bottom-bouncing jig with 2–3 s pauses (10–14 g jighead)' : 'Crisp double-hop jigging along drop-offs or drop-shot near riprap',
    de: waterTempC < 10 ? 'Langsames Faulenzen am Grund mit 2–3 s Pause (10–14 g Kopf)' : 'Zackige Grundsprünge in der Dämmerung oder Drop-Shot an Steinpackung',
    sk: waterTempC < 10 ? 'Pomalé jigovanie pri dne s pauzou 2–3 s (hlava 10–14 g)' : 'Dvojitý prískok po hrane dna alebo drop-shot pri kamennom brehu',
    hu: waterTempC < 10 ? 'Lassú mederfenéki pöccintés 2–3 mp szünettel (10–14 g fej)' : 'Dupla ugrásos jiggelés törésen vagy drop-shot kövezés mellett',
    fr: waterTempC < 10 ? 'Gratter lentement le fond avec pauses de 2–3 s (tête 10–14 g)' : 'Linéaire en dents de scie sur cassures ou drop-shot enrochement',
    es: waterTempC < 10 ? 'Jig lento tocando fondo con pausas de 2–3 s (10–14 g)' : 'Dientes de sierra en desniveles o drop-shot junto a escollera',
    it: waterTempC < 10 ? 'Recupero lento a fondo con pause 2–3 s (testina 10–14 g)' : 'Saltelli netti sui gradini o drop-shot su massicciata',
    other: waterTempC < 10 ? 'Slow bottom jigging with 2–3 s pauses (10–14 g head)' : 'Double-hop bottom jigging or drop-shot along rock drop-offs',
  };

  const smudjText: LangMap<Omit<FishingRecommendation, 'species' | 'score' | 'activityLevel' | 'targetDepth' | 'presentation' | 'topBaits'>> = {
    sr: {
      technique: 'Varaličarenje (džigovanje uz dno) ili dubinka na kedera',
      recommendedBait: smudjBaitsByLang.sr.join(' · '),
      bestSpot: isLake ? 'Podvodni pragovi, potopljene staze i rubovi dubine' : 'Kamenite obale, šporne, prelazi dubine i podvodni panjevi',
      reason: `${clarity === 'Bistra' ? 'Bistra voda traži lov u zoru, sumrak ili noću uz prirodne dekore.' : 'Blago zamućena voda produžava lov smuđa i tokom dana.'} ${factors}`,
    },
    en: {
      technique: 'Vertical/cast soft-plastic jigging or deadbait/livebait on bottom',
      recommendedBait: smudjBaitsByLang.en.join(' · '),
      bestSpot: isLake ? 'Submerged ridges, deep plateaus & hard gravel drop-offs' : 'Riprap banks, groynes, channel drop-offs & sunken timber',
      reason: `${clarity === 'Bistra' ? 'Clear water concentrates zander strikes at dawn, dusk, and night.' : 'Slight turbidity keeps zander hunting throughout daylight hours.'} ${factors}`,
    },
    de: {
      technique: 'Gummifisch-Jiggen am Grund oder Grundrute mit Köderfisch',
      recommendedBait: smudjBaitsByLang.de.join(' · '),
      bestSpot: isLake ? 'Unterwasserkanten, harte Scharkanten & Plateaus' : 'Steinpackungen, Buhnenköpfe, Kanten und versunkenes Holz',
      reason: `${clarity === 'Bistra' ? 'Klares Wasser begünstigt Dämmerungs- und Nachtphasen.' : 'Leichte Trübung hält den Zander auch tagsüber auf Raubzug.'} ${factors}`,
    },
    sk: {
      technique: 'Prívlač (jigovanie pri dne) alebo položená na rybku',
      recommendedBait: smudjBaitsByLang.sk.join(' · '),
      bestSpot: isLake ? 'Podvodné lavice, tvrdé zlomy a hlboké jamy' : 'Kamenisté brehy, hrádze, prelomy hĺbok a potopené pne',
      reason: `${clarity === 'Bistra' ? 'Číra voda praje úlovkom za úsvitu, súmraku a v noci.' : 'Mierne zakalená voda podporuje aktivitu zubáča celý deň.'} ${factors}`,
    },
    hu: {
      technique: 'Pergetés (jiggelés mederfenéken) vagy fenekező kishallal',
      recommendedBait: smudjBaitsByLang.hu.join(' · '),
      bestSpot: isLake ? 'Medertörések, kemény padkák és akadók' : 'Kövezések, sarkantyúk, törések és akadószélek',
      reason: `${clarity === 'Bistra' ? 'Tiszta vízben hajnalban, alkonyatkor és éjjel eszik intenzíven.' : 'Enyhén zavaros vízben egész nap aktívan vadászik a süllő.'} ${factors}`,
    },
    fr: {
      technique: 'Pêche aux leurres souples en linéaire/verticale ou posé au vif',
      recommendedBait: smudjBaitsByLang.fr.join(' · '),
      bestSpot: isLake ? 'Cassures profondes, hauts-fonds durs et bois noyés' : 'Enrochements, épis, cassures et bois noyés',
      reason: `${clarity === 'Bistra' ? 'L’eau claire concentre les touches à l’aube et au crépuscule.' : 'La légère teinte de l’eau prolonge la chasse du sandre.'} ${factors}`,
    },
    es: {
      technique: 'Jigging de vinilos en fondo o pesca a fondo con pez natural',
      recommendedBait: smudjBaitsByLang.es.join(' · '),
      bestSpot: isLake ? 'Cortados profundos, mesetas de grava y árboles hundidos' : 'Escolleras, espigones, desniveles y troncos sumergidos',
      reason: `${clarity === 'Bistra' ? 'El agua clara favorece picadas al amanecer, ocaso y noche.' : 'El agua algo tomada mantiene activa la lucioperca.'} ${factors}`,
    },
    it: {
      technique: 'Jigging con esche siliconiche sul fondo o fondo con pesce esca',
      recommendedBait: smudjBaitsByLang.it.join(' · '),
      bestSpot: isLake ? 'Gradini profondi, secche dure e legnaie sommerse' : 'Massicciate, pennelli, gradini e legnaie sommerse',
      reason: `${clarity === 'Bistra' ? 'L’acqua limpida premia alba, tramonto e ore notturne.' : 'Acqua velata mantiene il lucioperca in caccia di giorno.'} ${factors}`,
    },
    other: {
      technique: 'Vertical/cast soft-plastic jigging or deadbait/livebait on bottom',
      recommendedBait: smudjBaitsByLang.other.join(' · '),
      bestSpot: isLake ? 'Submerged ridges, deep plateaus & gravel drop-offs' : 'Riprap banks, groynes, channel drop-offs & sunken timber',
      reason: `${clarity === 'Bistra' ? 'Clear water concentrates zander strikes at dawn, dusk, and night.' : 'Slight turbidity keeps zander hunting throughout daylight hours.'} ${factors}`,
    },
  };

  const smudjCalibrated = calibrateFishingPercent(smudjScore, 24, 88);
  recs.push({
    species: 'Smuđ',
    score: smudjCalibrated,
    activityLevel: smudjCalibrated >= 74 ? 'Visoka' : smudjCalibrated >= 52 ? 'Umerena' : 'Slaba',
    targetDepth: smudjDepth,
    presentation: pickLang(smudjPres, lang),
    topBaits: pickLang(smudjBaitsByLang, lang),
    ...pickLang(smudjText, lang),
  });

  // 3. Štuka / Pike
  let stukaScore = 60;
  if (waterTempC >= 4 && waterTempC <= 15) stukaScore += 18;
  if (clarity === 'Bistra' || clarity === 'Blago zamućena') stukaScore += 9;
  if (windKmh >= 6 && windKmh <= 25) stukaScore += 7;
  if (pressureTrend === 'pada') stukaScore += 6;
  stukaScore += solunarBonus;
  if (isTypical('štuka') || river.lat >= 50 || isLake) stukaScore += 6;

  const stukaDepth = waterTempC <= 13 ? fmtDepth(1.2, 3.2) : fmtDepth(2.0, Math.min(baseDepth * 0.85, 5.0));
  const stukaBaitsByLang: LangMap<string[]> = {
    sr: ['Bakar/Srebro kašika 18–24 g', 'Suspend vobler / jerkbait 11–13 cm', 'Živ keder (balerina)'],
    en: ['Copper/Silver spoon 18–24 g', '11–13 cm Suspending jerkbait', 'Float-fished live/dead roach'],
    de: ['Kupfer/Silber-Blinker 18–24 g', '11–13 cm Suspending-Jerkbait', 'Köderfisch an der Segelpose'],
    sk: ['Medený/strieborný blyskáč 18–24 g', '11–13 cm Jerkbait / Wobler', 'Živá rybka na plávanú'],
    hu: ['Réz/Ezüst kanál 18–24 g', '11–13 cm Jerkbait / Wobbler', 'Élő kishal úszós szerelékkel'],
    fr: ['Cuiller cuivre/argent 18–24 g', 'Jerkbait 11–13 cm', 'Vif au flotteur'],
    es: ['Cucharilla cobre/plata 18–24 g', 'Jerkbait 11–13 cm', 'Pez vivo/muerto con boya'],
    it: ['Ondulante rame/argento 18–24 g', 'Jerkbait 11–13 cm', 'Esca viva/morta col galleggiante'],
    other: ['Copper/Silver spoon 18–24 g', '11–13 cm Suspending jerkbait', 'Float-fished baitfish'],
  };
  const stukaPres: LangMap<string> = {
    sr: 'Ravnomerno vođenje uz povremene pauze od 1–2 s na ivici trske (obavezna sajlica)',
    en: 'Steady medium retrieve with 1–2 s suspend pauses along weed edges (wire trace required)',
    de: 'Gleichmäßiges Einholen mit 1–2 s Spinnstopps an Schilfkanten (Stahlvorfach)',
    sk: 'Plynulé vedenie s prestávkami 1–2 s pri trstine (nutné oceľové lanko)',
    hu: 'Egyenletes bevontatás 1–2 mp megállítással nádszélen (drótelőke kötelező)',
    fr: 'Récupération régulière avec pauses 1–2 s en bordure de roseaux (bas de ligne acier)',
    es: 'Recogida continua con pausas de 1–2 s junto al carrizo (bajo de acero)',
    it: 'Recupero lineare con stop di 1–2 s lungo il canneto (cavetto d’acciaio)',
    other: 'Steady retrieve with 1–2 s pauses along reed edges (wire trace)',
  };

  const stukaText: LangMap<Omit<FishingRecommendation, 'species' | 'score' | 'activityLevel' | 'targetDepth' | 'presentation' | 'topBaits'>> = {
    sr: {
      technique: 'Varaličarenje (kašika, vobler, leptir) ili balerina na kedera',
      recommendedBait: stukaBaitsByLang.sr.join(' · '),
      bestSpot: 'Ivice trske, zalivi, rukavci i prelazi uz potopljenu travu',
      reason: `${waterTempC <= 14 ? `Svežija voda (${wt} °C) i vetar (${wKmh} km/h) pokreću štuku uz trsku.` : 'Tražite štuku u senci trske i na rubovima dubljih rupa.'} ${factors}`,
    },
    en: {
      technique: 'Spinning (spoon, jerkbait/crankbait, spinner) or float rig',
      recommendedBait: stukaBaitsByLang.en.join(' · '),
      bestSpot: 'Reed edges, bays, backwaters & submerged weed lines',
      reason: `${waterTempC <= 14 ? `Crisp water (${wt} °C) and wind (${wKmh} km/h) keep pike hunting margins.` : 'Target shaded reedbeds and deeper weed drop-offs.'} ${factors}`,
    },
    de: {
      technique: 'Spinnfischen (Blinker, Wobbler, Spinner) oder Posenmontage mit Köfi',
      recommendedBait: stukaBaitsByLang.de.join(' · '),
      bestSpot: 'Schilfkanten, Buchten, Altarme und Krautfelder',
      reason: `${waterTempC <= 14 ? `Kühles Wasser (${wt} °C) und Wind (${wKmh} km/h) locken Hechte an Schilfkanten.` : 'Im Schatten von Schilf und tiefen Kanten suchen.'} ${factors}`,
    },
    sk: {
      technique: 'Prívlač (blyskáč, wobler, rotačka) alebo plávaná na rybku',
      recommendedBait: stukaBaitsByLang.sk.join(' · '),
      bestSpot: 'Okraje trstiny, zátoky, ramená a zlomy pri vodných rastlinách',
      reason: `${waterTempC <= 14 ? `Chladnejšia voda (${wt} °C) a vietor (${wKmh} km/h) rozhýbu šťuku pri brehu.` : 'Hľadajte šťuku v tieni trstiny a na zlomoch.'} ${factors}`,
    },
    hu: {
      technique: 'Pergetés (kanál, wobbler, körforgó) vagy úszós kishalazás',
      recommendedBait: stukaBaitsByLang.hu.join(' · '),
      bestSpot: 'Nádszélek, öblök, holtágak és hínármezők széle',
      reason: `${waterTempC <= 14 ? `A hűvös víz (${wt} °C) és a szél (${wKmh} km/h) a nádas szélére csalja a csukát.` : 'Nádas árnyékában és töréseken keresse.'} ${factors}`,
    },
    fr: {
      technique: 'Lancer (cuiller, poisson nageur, spinner) ou vif au flotteur',
      recommendedBait: stukaBaitsByLang.fr.join(' · '),
      bestSpot: 'Bordures de roseaux, baies, bras morts et herbiers',
      reason: `${waterTempC <= 14 ? `L’eau fraîche (${wt} °C) et le vent (${wKmh} km/h) activent le brochet en bordure.` : 'Prospectez l’ombre des roselières et cassures.'} ${factors}`,
    },
    es: {
      technique: 'Spinning (cucharilla, jerkbait, crankbait) o flotador con pez',
      recommendedBait: stukaBaitsByLang.es.join(' · '),
      bestSpot: 'Orillas de carrizo, reculas, brazos muertos y algas',
      reason: `${waterTempC <= 14 ? `Agua fresca (${wt} °C) y brisa (${wKmh} km/h) activan al lucio en las orillas.` : 'Busca en sombra de carrizales y pozas.'} ${factors}`,
    },
    it: {
      technique: 'Spinning (ondulante, jerkbait, rotante) o galleggiante col vivo',
      recommendedBait: stukaBaitsByLang.it.join(' · '),
      bestSpot: 'Canneti, baie, lanche e margini degli erbai',
      reason: `${waterTempC <= 14 ? `Acqua fresca (${wt} °C) e vento (${wKmh} km/h) spingono il luccio sotto riva.` : 'Cercalo all’ombra dei canneti e sulle buche.'} ${factors}`,
    },
    other: {
      technique: 'Spinning (spoon, jerkbait/crankbait, spinner) or float rig',
      recommendedBait: stukaBaitsByLang.other.join(' · '),
      bestSpot: 'Reed edges, bays, backwaters & submerged weed lines',
      reason: `${waterTempC <= 14 ? `Crisp water (${wt} °C) and wind (${wKmh} km/h) keep pike hunting margins.` : 'Target shaded reedbeds and deeper weed drop-offs.'} ${factors}`,
    },
  };

  const stukaCalibrated = calibrateFishingPercent(stukaScore, 24, 87);
  recs.push({
    species: 'Štuka',
    score: stukaCalibrated,
    activityLevel: stukaCalibrated >= 74 ? 'Visoka' : stukaCalibrated >= 52 ? 'Umerena' : 'Slaba',
    targetDepth: stukaDepth,
    presentation: pickLang(stukaPres, lang),
    topBaits: pickLang(stukaBaitsByLang, lang),
    ...pickLang(stukaText, lang),
  });

  // 4. Som / Catfish
  let somScore = 48;
  if (waterTempC >= 15) somScore += 26;
  else if (waterTempC >= 11) somScore += 12;
  else somScore -= 14;
  if (waterTrend === 'porast' || clarity === 'Mutna') somScore += 14;
  if (pressureTrend === 'pada' || tempC >= 18) somScore += 8;
  somScore += solunarBonus;
  if (isTypical('som') || river.lat <= 46) somScore += 6;

  const somDepth = fmtDepth(Math.max(3.0, baseDepth * 0.75), Math.max(5.0, baseDepth * 1.3));
  const somBaitsByLang: LangMap<string[]> = {
    sr: ['Snop glista / Durbaher', 'Pijavica / Rovac', 'Glavinjara 30–40 g'],
    en: ['Bunch of lobworms', 'Leeches / Halibut-squid pellets', 'Heavy vibration blade 30–40 g'],
    de: ['Tauwurmbündel', 'Blutegel / Tintenfisch-Pellets', 'Schwerer Vib-Köder 30–40 g'],
    sk: ['Zväzok dážďoviek', 'Pijavica / Halibut pelety', 'Ťažký vibračný woblér 30–40 g'],
    hu: ['Gilisztacsokor', 'Lótücsök / Nadály', 'Nehéz blade / twister 30–40 g'],
    fr: ['Bouquet de vers de terre', 'Sangsues / Pellets calamars', 'Lame vibrante 30–40 g'],
    es: ['Manojo de lombrices', 'Pellets de halibut/calamar', 'Vib pesado 30–40 g'],
    it: ['Mazzo di lombrichi', 'Sanguisughe / Pellet pesce', 'Vib pesante 30–40 g'],
    other: ['Bunch of lobworms', 'Leeches / Squid pellets', 'Heavy vib lure 30–40 g'],
  };
  const somPres: LangMap<string> = {
    sr: 'Podvodni plovak (U-float) 40–80 cm iznad dna ili spora prezentacija glavinjare iznad same rupe',
    en: 'Sub-float (U-float) rig 40–80 cm above bottom or slow deep vib sweep across hole lips',
    de: 'U-Pose 40–80 cm über Grund oder langsames Abklopfen tiefer Gumpen',
    sk: 'Podvodný plavák 40–80 cm nad dnom alebo pomalé vedenie nad hlbokou jamou',
    hu: 'Vízközti U-úszó 40–80 cm-re a fenék felett vagy lassú pergetés gödrök felett',
    fr: 'Montage flotteur immergé 40–80 cm du fond ou traction lente sur fosses',
    es: 'Flotador sumergido a 40–80 cm del fondo o recogida lenta sobre pozas',
    it: 'Galleggiante sommerso 40–80 cm dal fondo o recupero lento sulle buche',
    other: 'U-float rig 40–80 cm above bottom or slow lure sweep over deep holes',
  };

  const somText: LangMap<Omit<FishingRecommendation, 'species' | 'score' | 'activityLevel' | 'targetDepth' | 'presentation' | 'topBaits'>> = {
    sr: {
      technique: 'Dubinski lov na pijavice/glavinjare ili bućka iz čamca',
      recommendedBait: somBaitsByLang.sr.join(' · '),
      bestSpot: 'Duboki virovi, izlazi iz brane i nagli prelazi matice',
      reason: `${waterTrend === 'porast' ? 'Porast vodostaja podiže soma u potragu za hranom bliže obali.' : 'Som se javlja u dubljim jamama i na prelazima u sumrak.'} ${factors}`,
    },
    en: {
      technique: 'Heavy bottom ledgering, large vib-lures, or clonk fishing from boat',
      recommendedBait: somBaitsByLang.en.join(' · '),
      bestSpot: 'Deep holes, weir pools & steep main-channel drop-offs',
      reason: `${waterTrend === 'porast' ? 'Rising colored water stirs catfish toward shallower margins.' : 'Target deep river holes and weir tails around dusk.'} ${factors}`,
    },
    de: {
      technique: 'Schweres Grundangeln, große Blinker/Vib-Köder oder Klopfen vom Boot',
      recommendedBait: somBaitsByLang.de.join(' · '),
      bestSpot: 'Tiefe Gumpen, Wehrausläufe und steile Strömungskanten',
      reason: `${waterTrend === 'porast' ? 'Steigendes Wasser bringt Welse in Ufernähe.' : 'Tiefe Löcher und Kanten bieten in der Dämmerung beste Chancen.'} ${factors}`,
    },
    sk: {
      technique: 'Ťažká položená na dážďovky/pijavice alebo vábnička z člna',
      recommendedBait: somBaitsByLang.sk.join(' · '),
      bestSpot: 'Hlboké jamy, výtoky pod haťami a strmé hrany prúdnice',
      reason: `${waterTrend === 'porast' ? 'Stúpajúca hladina zdvíha sumca k brehom.' : 'Zamerajte sa na hlboké jamy a hrany prúdu za súmraku.'} ${factors}`,
    },
    hu: {
      technique: 'Nehéz fenekező, nagy vibrációs műcsali vagy csónakos kuttyogatás',
      recommendedBait: somBaitsByLang.hu.join(' · '),
      bestSpot: 'Mély gödrök, duzzasztók alatti szakaszok és meredek medertörések',
      reason: `${waterTrend === 'porast' ? 'Az áradó víz partközelbe mozdítja a harcsát.' : 'A mélyebb gödrök és duzzasztók alatti részek a legesélyesebbek.'} ${factors}`,
    },
    fr: {
      technique: 'Pêche lourde au posé, gros leurres vibrants ou clonk en bateau',
      recommendedBait: somBaitsByLang.fr.join(' · '),
      bestSpot: 'Fosses profondes, sorties de barrages et tombants marqués',
      reason: `${waterTrend === 'porast' ? 'La montée des eaux rapproche le silure des berges.' : 'Prospectez les fosses profondes et sorties d’ouvrages.'} ${factors}`,
    },
    es: {
      technique: 'Pesca pesada a fondo, señuelos vibrantes o clonk desde embarcación',
      recommendedBait: somBaitsByLang.es.join(' · '),
      bestSpot: 'Pozas profundas, salidas de presas y cortados pronunciados',
      reason: `${waterTrend === 'porast' ? 'La crecida acerca al siluro a las orillas.' : 'Busca en pozas hondas y cortados al anochecer.'} ${factors}`,
    },
    it: {
      technique: 'Pesca pesante a fondo, grosse vib-esche o clonk dalla barca',
      recommendedBait: somBaitsByLang.it.join(' · '),
      bestSpot: 'Buche profonde, uscite delle dighe e salti netti del fondale',
      reason: `${waterTrend === 'porast' ? 'La piena spinge il siluro verso riva.' : 'Insistere su buche profonde e salti di fondale al tramonto.'} ${factors}`,
    },
    other: {
      technique: 'Heavy bottom ledgering, large vib-lures, or clonk fishing from boat',
      recommendedBait: somBaitsByLang.other.join(' · '),
      bestSpot: 'Deep holes, weir pools & steep main-channel drop-offs',
      reason: `${waterTrend === 'porast' ? 'Rising colored water stirs catfish toward shallower margins.' : 'Target deep river holes and weir tails around dusk.'} ${factors}`,
    },
  };

  const somCalibrated = calibrateFishingPercent(somScore, 20, 86);
  recs.push({
    species: 'Som',
    score: somCalibrated,
    activityLevel: somCalibrated >= 74 ? 'Visoka' : somCalibrated >= 52 ? 'Umerena' : 'Slaba',
    targetDepth: somDepth,
    presentation: pickLang(somPres, lang),
    topBaits: pickLang(somBaitsByLang, lang),
    ...pickLang(somText, lang),
  });

  // 5. Klen i Mrena / Chub & Barbel
  let klenMrenaScore = 58;
  if (clarity === 'Bistra' || clarity === 'Blago zamućena') klenMrenaScore += 14;
  if (waterTrend === 'stagnira' || waterTrend === 'opadanje') klenMrenaScore += 10;
  if (waterTempC >= 8 && waterTempC <= 20) klenMrenaScore += 10;
  if (isTributary) klenMrenaScore += 8;
  klenMrenaScore += solunarBonus;
  if (isTypical('klen') || isTypical('mrena')) klenMrenaScore += 6;

  const klenDepth = fmtDepth(0.8, isTributary ? 2.2 : 3.0);
  const klenBaitsByLang: LangMap<string[]> = {
    sr: ['Crvići / Glista', 'Kockica sira / Hlebna ruža', 'Mali vobler buba 3–4 cm'],
    en: ['Maggots / Redworm', 'Cheese cube / Bread flake', 'Micro bug crankbait 3–4 cm'],
    de: ['Maden / Rotwurm', 'Käsewürfel / Brotflocke', 'Kleiner Käfer-Wobbler 3–4 cm'],
    sk: ['Kostné červy / Hnojáčik', 'Kocka syra / Chlebová vločka', 'Chrobákový wobler 3–4 cm'],
    hu: ['Csonti / Trágyagiliszta', 'Sajtkocka / Kenyérrózsa', 'Bogárwobbler 3–4 cm'],
    fr: ['Asticots / Ver rouge', 'Dé de fromage / Mie de pain', 'Micro crankbait 3–4 cm'],
    es: ['Asticot / Lombriz roja', 'Dado de queso / Miga de pan', 'Micro crankbait 3–4 cm'],
    it: ['Bigattini / Vermento rosso', 'Cubetto di formaggio / Pane', 'Micro crank 3–4 cm'],
    other: ['Maggots / Redworm', 'Cheese cube / Bread flake', 'Micro bug crankbait 3–4 cm'],
  };
  const klenPres: LangMap<string> = {
    sr: 'Prirodno zanošenje plovkom (bolonjez) tik iznad šljunka ili nizvodno bacanje malog voblera pod granje',
    en: 'Natural downstream trotting just kissing gravel or light lure swung beneath overhanging trees',
    de: 'Natürliches Abtreiben mit der Pose dicht über Kies oder kleiner Wobbler unter Bäumen',
    sk: 'Prirodzené splavovanie nad štrkovým dnom alebo jemné vedenie pod konármi',
    hu: 'Természetes úsztatás közvetlenül a sóder felett vagy kis wobbler fák alá dobva',
    fr: 'Dérive naturelle au flotteur au ras des graviers ou petit leurre sous frondaisons',
    es: 'Deriva natural con flotador rozando grava o micro señuelo bajo ramas',
    it: 'Passata naturale radente alla ghiaia o micro artificiale sotto i rami',
    other: 'Natural float trotting along gravel seams or light crankbait under trees',
  };

  const klenText: LangMap<Omit<FishingRecommendation, 'species' | 'score' | 'activityLevel' | 'targetDepth' | 'presentation' | 'topBaits'>> = {
    sr: {
      technique: 'Vožnja plovkom (bolonjez) ili laki feeder na šljunkovitom dnu',
      recommendedBait: klenBaitsByLang.sr.join(' · '),
      bestSpot: 'Brzaci sa šljunkom, prelivi i senka priobalnog drveća',
      reason: `${waterTrend === 'opadanje' ? 'Bistrija voda u opadanju idealna je za bolonjez duž preliva.' : 'Stabilan tok drži klena i mrenu na prelivima sa šljunkom.'} ${factors}`,
    },
    en: {
      technique: 'Trotting with Bolognese float or light feeder over gravel runs',
      recommendedBait: klenBaitsByLang.en.join(' · '),
      bestSpot: 'Gravel riffles, weir runs & overhanging bankside trees',
      reason: `${waterTrend === 'opadanje' ? 'Dropping, clearing water is prime for trotting floats along seams.' : 'Barbel and chub hold along oxygenated gravel runs.'} ${factors}`,
    },
    de: {
      technique: 'Treiben mit der Bologneserute oder leichtes Feedern auf Kiesgrund',
      recommendedBait: klenBaitsByLang.de.join(' · '),
      bestSpot: 'Kiesige Rauschen, Überläufe und unter überhängenden Bäumen',
      reason: `${waterTrend === 'opadanje' ? 'Fallendes, klareres Wasser ist ideal für treibende Posen.' : 'Barbe und Döbel stehen aktiv an kiesigen Strömungskanten.'} ${factors}`,
    },
    sk: {
      technique: 'Plávaná v prúde (bolonézka) alebo jemný feeder na štrkovom dne',
      recommendedBait: klenBaitsByLang.sk.join(' · '),
      bestSpot: 'Štrkové pereje, prúdy a tieň príbrežných stromov',
      reason: `${waterTrend === 'opadanje' ? 'Klesajúca a čistejšia voda praje splavovaniu pozdĺž prúdnice.' : 'Jalec a mrena sú aktívne na štrkových úsekoch.'} ${factors}`,
    },
    hu: {
      technique: 'Úsztatás bolognai bottal vagy könnyű feeder sóderes aljzaton',
      recommendedBait: klenBaitsByLang.hu.join(' · '),
      bestSpot: 'Sóderes zúgók, átfolyások és parti fák árnyéka',
      reason: `${waterTrend === 'opadanje' ? 'Az apadó, tisztuló víz ideális úsztatáshoz.' : 'A márna és domolykó aktívan táplálkozik a sóderes zúgókon.'} ${factors}`,
    },
    fr: {
      technique: 'Pêche à la bolognaise au flotteur ou feeder léger sur graviers',
      recommendedBait: klenBaitsByLang.fr.join(' · '),
      bestSpot: 'Radiers de gravier, seuils et ombre des arbres de berge',
      reason: `${waterTrend === 'opadanje' ? 'La décrue claire est idéale pour la bolognaise en bordure.' : 'Barbeaux et chevesnes chassent sur les radiers oxygénés.'} ${factors}`,
    },
    es: {
      technique: 'Boloñesa a la deriva o feeder ligero sobre fondos de grava',
      recommendedBait: klenBaitsByLang.es.join(' · '),
      bestSpot: 'Rápidos de grava, azudes y sombra bajo árboles de orilla',
      reason: `${waterTrend === 'opadanje' ? 'El descenso limpio es ideal para pescar al golpe.' : 'Barbos y cachos se activan en corrientes sobre grava.'} ${factors}`,
    },
    it: {
      technique: 'Passata a bolognese o feeder leggero su fondali di ghiaia',
      recommendedBait: klenBaitsByLang.it.join(' · '),
      bestSpot: 'Raschi ghiaiosi, briglie e ombra degli alberi lungo sponda',
      reason: `${waterTrend === 'opadanje' ? 'Acqua in calo e limpida è perfetta per la passata a bolognese.' : 'Barbi e cavedani sostano sui raschi ossigenati.'} ${factors}`,
    },
    other: {
      technique: 'Trotting with Bolognese float or light feeder over gravel runs',
      recommendedBait: klenBaitsByLang.other.join(' · '),
      bestSpot: 'Gravel riffles, weir runs & overhanging bankside trees',
      reason: `${waterTrend === 'opadanje' ? 'Dropping, clearing water is prime for trotting floats along seams.' : 'Barbel and chub hold along oxygenated gravel runs.'} ${factors}`,
    },
  };

  const klenCalibrated = calibrateFishingPercent(klenMrenaScore, 26, 86);
  recs.push({
    species: 'Klen i Mrena',
    score: klenCalibrated,
    activityLevel: klenCalibrated >= 74 ? 'Visoka' : klenCalibrated >= 52 ? 'Umerena' : 'Slaba',
    targetDepth: klenDepth,
    presentation: pickLang(klenPres, lang),
    topBaits: pickLang(klenBaitsByLang, lang),
    ...pickLang(klenText, lang),
  });

  // 6. Pastrmka / Brown Trout
  let pastrmkaScore = 42;
  if (waterTempC <= 14) pastrmkaScore += 28;
  else if (waterTempC > 18) pastrmkaScore -= 18;
  if (clarity === 'Bistra') pastrmkaScore += 14;
  if (isTributary) pastrmkaScore += 6;
  pastrmkaScore += solunarBonus;
  if (isTypical('pastrmka') || isTypical('lipljen') || river.lat >= 48) pastrmkaScore += 12;

  const pastrmkaDepth = isLake ? fmtDepth(2.5, 6.0) : fmtDepth(0.5, 1.8);
  const pastrmkaBaitsByLang: LangMap<string[]> = {
    sr: ['Leptir #1–#2 (zlato/crne tačke)', 'Vobler 4–5 cm (pastrmka dekor)', 'Nimfa Fazanov rep #14'],
    en: ['Spinner #1–#2 (gold/black dots)', 'Micro minnow 4–5 cm', 'Pheasant-tail nymph #14'],
    de: ['Spinner Gr. 1–2 (Gold/Schwarz)', 'Mini-Wobbler 4–5 cm', 'Goldkopfnymphe #14'],
    sk: ['Rotačka č. 1–2 (zlatá)', 'Mini wobler 4–5 cm', 'Nymfa bažantí chvost #14'],
    hu: ['1–2-es körforgó (arany)', '4–5 cm Mini wobbler', 'Nimfa #14'],
    fr: ['Tournante n°1–2 (or)', 'Poisson nageur 4–5 cm', 'Nymphe bille or #14'],
    es: ['Cucharilla n.º 1–2 (oro)', 'Minnow 4–5 cm', 'Ninfa oreja de liebre #14'],
    it: ['Rotante n°1–2 (oro)', 'Mini minnow 4–5 cm', 'Ninfa testina oro #14'],
    other: ['Spinner #1–#2 (gold)', 'Micro minnow 4–5 cm', 'Pheasant-tail nymph #14'],
  };
  const pastrmkaPres: LangMap<string> = {
    sr: 'Zabacivanje uzvodno pod uglom od 45° uz kontrolisano spuštanje kroz brzak iza stena',
    en: 'Quartering upstream casts drifted naturally through boulder pockets and riffle seams',
    de: 'Schräg stromauf werfen und natürlich an Felsen und Strömungskanten vorbeitreiben lassen',
    sk: 'Hody šikmo proti prúdu a prirodzený splav za balvanmi',
    hu: 'Folyásirányba ferdén dobva, kövek mögött természetesen sodortatva',
    fr: 'Lancers trois-quarts amont avec dérive naturelle derrière les blocs',
    es: 'Lances aguas arriba a 45° derivando naturalmente tras las rocas',
    it: 'Lanci obliqui a monte con passata naturale dietro ai massi',
    other: 'Quartering upstream casts drifting naturally behind boulders',
  };

  const pastrmkaText: LangMap<Omit<FishingRecommendation, 'species' | 'score' | 'activityLevel' | 'targetDepth' | 'presentation' | 'topBaits'>> = {
    sr: {
      technique: 'Mušičarenje (suva/nimfa) ili ultra-light varaličarenje',
      recommendedBait: pastrmkaBaitsByLang.sr.join(' · '),
      bestSpot: 'Kiseonikom bogati brzaci, prelivi iza stena i dublji bukovi',
      reason: `${waterTempC <= 14 ? 'Hladnija i bistra voda daje pastrmci optimalan kiseonik za aktivan lov.' : 'U toplijem periodu tražite pastrmku u najbržim hladnim prelivima.'} ${factors}`,
    },
    en: {
      technique: 'Fly fishing (dry fly / nymph) or ultra-light spinning',
      recommendedBait: pastrmkaBaitsByLang.en.join(' · '),
      bestSpot: 'Oxygenated riffles, boulder pockets & cool undercut banks',
      reason: `${waterTempC <= 14 ? 'Cool, well-oxygenated water keeps trout feeding confidently in riffles.' : 'Target fast-flowing shaded pockets with maximum oxygen.'} ${factors}`,
    },
    de: {
      technique: 'Fliegenfischen (Trockenfliege/Nymphe) oder Ultraleicht-Spinnfischen',
      recommendedBait: pastrmkaBaitsByLang.de.join(' · '),
      bestSpot: 'Sauerstoffreiche Rauschen, Gumpen hinter Felsen und Unterstände',
      reason: `${waterTempC <= 14 ? 'Kühles, sauerstoffreiches Wasser sorgt für aktive Bachforellen.' : 'In schattigen, schnellen Zügen mit hohem Sauerstoff fischen.'} ${factors}`,
    },
    sk: {
      technique: 'Muškárenie (suchá mucha / nymfa) alebo ultraľahká prívlač',
      recommendedBait: pastrmkaBaitsByLang.sk.join(' · '),
      bestSpot: 'Okysličené pereje, tône za balvanmi a podemleté brehy',
      reason: `${waterTempC <= 14 ? 'Chladná a čistá voda poskytuje pstruhovi ideálne podmienky.' : 'Hľadajte ho v najchladnejších okysličených prúdoch.'} ${factors}`,
    },
    hu: {
      technique: 'Műlegyezés (száraz légy / nimfa) vagy ultralight pergetés',
      recommendedBait: pastrmkaBaitsByLang.hu.join(' · '),
      bestSpot: 'Oxigéndús zúgók, kövek mögötti forgók és árnyékos partok',
      reason: `${waterTempC <= 14 ? 'A hűvös, oxigéndús vízben a sebes pisztráng aktívan táplálkozik.' : 'Keresse a gyors, árnyékos zúgókban.'} ${factors}`,
    },
    fr: {
      technique: 'Pêche à la mouche (sèche/nymphe) ou lancer ultra-léger',
      recommendedBait: pastrmkaBaitsByLang.fr.join(' · '),
      bestSpot: 'Courants oxygénés, blocs rocheux et sous-berges',
      reason: `${waterTempC <= 14 ? 'Eau fraîche et oxygénée idéale pour l’activité de la truite.' : 'Ciblez les veines rapides et ombragées.'} ${factors}`,
    },
    es: {
      technique: 'Pesca a mosca (seca/ninfa) o spinning ultraligero',
      recommendedBait: pastrmkaBaitsByLang.es.join(' · '),
      bestSpot: 'Rápidos oxigenados, pozas tras rocas y orillas con sombra',
      reason: `${waterTempC <= 14 ? 'El agua fría y oxigenada activa a la trucha común.' : 'Busca en corrientes rápidas con mayor oxígeno.'} ${factors}`,
    },
    it: {
      technique: 'Pesca a mosca (secca/ninfa) o spinning ultraleggero',
      recommendedBait: pastrmkaBaitsByLang.it.join(' · '),
      bestSpot: 'Raschi ossigenati, buche dietro i massi e sottoriva ombrosi',
      reason: `${waterTempC <= 14 ? 'Acqua fresca e ossigenata ideale per la trota fario.' : 'Cercala nei raschi veloci più freschi e ossigenati.'} ${factors}`,
    },
    other: {
      technique: 'Fly fishing (dry fly / nymph) or ultra-light spinning',
      recommendedBait: pastrmkaBaitsByLang.other.join(' · '),
      bestSpot: 'Oxygenated riffles, boulder pockets & cool undercut banks',
      reason: `${waterTempC <= 14 ? 'Cool, well-oxygenated water keeps trout feeding confidently in riffles.' : 'Target fast-flowing shaded pockets with maximum oxygen.'} ${factors}`,
    },
  };

  const pastrmkaCalibrated = calibrateFishingPercent(pastrmkaScore, 18, 86);
  recs.push({
    species: 'Pastrmka',
    score: pastrmkaCalibrated,
    activityLevel: pastrmkaCalibrated >= 74 ? 'Visoka' : pastrmkaCalibrated >= 52 ? 'Umerena' : 'Slaba',
    targetDepth: pastrmkaDepth,
    presentation: pickLang(pastrmkaPres, lang),
    topBaits: pickLang(pastrmkaBaitsByLang, lang),
    ...pickLang(pastrmkaText, lang),
  });

  const cleanFavs = favoriteSpecies
    .map((s) => s.trim())
    .filter((s) => s.length >= 2);

  if (cleanFavs.length > 0) {
    const matchedRecs: FishingRecommendation[] = [];
    const usedBuiltInKeys = new Set<string>();

    for (const favName of cleanFavs) {
      const favKey = normalizeSpeciesKey(favName);
      const found = recs.find((r) => {
        const rk = normalizeSpeciesKey(r.species);
        return rk === favKey || rk.includes(favKey) || favKey.includes(rk);
      });
      if (found) {
        const key = normalizeSpeciesKey(found.species);
        if (!usedBuiltInKeys.has(key)) {
          usedBuiltInKeys.add(key);
          matchedRecs.push(found);
        }
      } else {
        // Dynamically evaluate manually entered custom fish species based on live conditions
        let customScore = 62;
        if (waterTempC >= 10 && waterTempC <= 23) customScore += 12;
        else if (waterTempC < 6) customScore -= 14;
        if (pressureTrend === 'stabilan' || pressureTrend === 'pada') customScore += 7;
        if (waterTrend === 'stagnira' || waterTrend === 'porast') customScore += 5;
        if (clarity === 'Bistra' || clarity === 'Blago zamućena') customScore += 4;
        customScore += solunarBonus;
        if (isTypical(favName)) customScore += 8;
        const calScore = calibrateFishingPercent(customScore, 24, 88);
        const customDepth = fmtDepth(
          Math.max(1.0, baseDepth * 0.45),
          Math.min(baseDepth * 0.95, 5.5)
        );
        const isSr = lang === 'sr';
        matchedRecs.push({
          species: favName,
          score: calScore,
          activityLevel: calScore >= 74 ? 'Visoka' : calScore >= 52 ? 'Umerena' : 'Slaba',
          targetDepth: customDepth,
          technique: isSr
            ? 'Feeder, plovak ili varalica (prilagođeno vodi i vrsti)'
            : 'Feeder, float or lure setup tailored to current water',
          recommendedBait: isSr
            ? 'Prirodni mamci, crvići / glista ili lokalna prihrana'
            : 'Natural baits, maggots/worms or local lure',
          topBaits: isSr
            ? ['Prirodni mamac', 'Crvići / glista', 'Lokalna prihrana']
            : ['Natural bait', 'Maggots / worm', 'Local groundbait'],
          presentation: isSr
            ? 'Pretraži prelaze dubine i rubove struje u zoni hranjenja.'
            : 'Work depth transitions and current seams near feeding edges.',
          bestSpot: isLake
            ? isSr
              ? 'Prelazi dubine, pojas trske i podvodni platoi'
              : 'Depth drop-offs, reed edges & submerged plateaus'
            : isSr
              ? 'Rubovi matice, mirniji virovi i priobalni zakloni'
              : 'Current seams, calm eddies & bankside cover',
          reason: `${
            isSr
              ? `Tvoja ručno dodata omiljena vrsta (${favName}) — procena na osnovu temperature vode (${wt} °C), vetra (${wKmh} km/h) i barometra.`
              : `Your custom favorite species (${favName}) — scored from water temp (${wt} °C), wind (${wKmh} km/h) and barometer.`
          } ${factors}`,
        });
      }
    }

    const sortedFavs = matchedRecs.sort((a, b) => b.score - a.score);
    const targetCount = Math.max(maxResults, sortedFavs.length);
    return sortedFavs.slice(0, targetCount);
  }

  // No favorite species selected: pick a varied random selection among available species
  const pool = [...recs].sort((a, b) => b.score - a.score);
  const seedBase = randomSeed || `${river.id}|${new Date().toISOString().slice(0, 10)}`;
  let state = hashSeed(seedBase);
  const nextRand = () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
  for (let i = pool.length - 1; i > 0; i -= 1) {
    const j = Math.floor(nextRand() * (i + 1));
    const tmp = pool[i];
    pool[i] = pool[j];
    pool[j] = tmp;
  }
  return pool.slice(0, maxResults).sort((a, b) => b.score - a.score);
}

export function getRecommendationsForDate(
  weather: WeatherSnapshot | null,
  dayOffset: number,
  river: RiverStation,
  targetDate: Date,
  lang: LanguageCode = 'sr',
  favoriteSpecies: string[] = []
): { moon: MoonPhaseInfo; recommendations: FishingRecommendation[] } {
  const dayMoon = calculateMoonPhase(targetDate, lang);
  const dailyItem = weather?.daily?.[dayOffset];
  const dayTempC = dailyItem
    ? (dailyItem.tempMaxC + dailyItem.tempMinC) / 2
    : weather?.tempC ?? 14;
  const dayWind = dailyItem?.windMaxKmh ?? weather?.windKmh ?? 10;
  const dayPress = dailyItem?.pressureHpa ?? weather?.pressureHpa ?? 1015;
  const prevPress = dayOffset > 0 ? weather?.daily?.[dayOffset - 1]?.pressureHpa ?? dayPress : dayPress;
  const pressTrend =
    dayPress - prevPress >= 2 ? 'raste' : dayPress - prevPress <= -2 ? 'pada' : weather?.pressureTrend ?? 'stabilan';
  const dayCode = dailyItem?.weatherCode ?? weather?.weatherCode ?? 2;
  const cloudCoverPct = dayCode >= 3 ? 75 : dayCode >= 1 ? 40 : 10;

  const syntheticWeather: WeatherSnapshot = {
    locationLabel: weather?.locationLabel || `${river.river} · ${river.station}`,
    tempC: dayTempC,
    apparentTempC: dayTempC,
    humidityPct: weather?.humidityPct ?? 65,
    pressureHpa: dayPress,
    pressureTrend: dayOffset === 0 && weather ? weather.pressureTrend : pressTrend,
    windKmh: dayWind,
    windDirectionDeg: weather?.windDirectionDeg ?? 180,
    cloudCoverPct,
    weatherCode: dayCode,
    weatherLabel: getWeatherCodeLabel(dayCode, lang),
    hourly: weather?.hourly || [],
    daily: weather?.daily || [],
    fetchedAt: weather?.fetchedAt || new Date().toISOString(),
  };

  return {
    moon: dayMoon,
    recommendations: getFishingRecommendations(
      syntheticWeather,
      river,
      dayMoon,
      lang,
      favoriteSpecies.length > 0 ? Math.max(6, favoriteSpecies.length) : 10,
      favoriteSpecies,
      `${river.id}|${targetDate.toISOString().slice(0, 10)}`
    ),
  };
}

