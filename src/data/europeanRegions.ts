export interface RegionCatalogEntry {
  countryCode: string;
  regions: string[];
}

export const EUROPEAN_REGIONS_BY_COUNTRY: Record<string, string[]> = {
  RS: [
    'Bačka',
    'Banat',
    'Srem',
    'Beograd',
    'Mačva i Kolubara',
    'Šumadija i Pomoravlje',
    'Zapadna Srbija',
    'Istočna Srbija',
    'Južna Srbija',
  ],
  HR: [
    'Slavonija i Baranja',
    'Središnja Hrvatska i Zagreb',
    'Međimurje i Podravina',
    'Lika i Gorski kotar',
    'Istra i Kvarner',
    'Dalmacija',
  ],
  BA: [
    'Posavina i Semberija',
    'Krajina',
    'Centralna Bosna',
    'Istočna Bosna',
    'Hercegovina',
  ],
  ME: [
    'Centralni region (Skadarsko / Podgorica)',
    'Sever (Tara / Lim / Piva)',
    'Primorje',
  ],
  SI: [
    'Štajerska i Pomurje',
    'Gorenjska',
    'Osrednja Slovenija',
    'Dolenjska',
    'Primorska',
  ],
  MK: [
    'Skopski region',
    'Pelagonija i Ohrid',
    'Vardarski region',
    'Istočna Makedonija',
  ],
  HU: [
    'Dél-Alföld (Tisa / Dunav jug)',
    'Dunántúl (Balaton / Dunav)',
    'Közép-Magyarország (Budimpešta)',
    'Észak-Alföld',
    'Észak-Magyarország',
  ],
  SK: [
    'Západné Slovensko (Dunaj)',
    'Stredné Slovensko',
    'Východné Slovensko',
  ],
  CZ: [
    'Čechy (Vltava / Labe)',
    'Morava a Slezsko',
  ],
  RO: [
    'Banat și Crișana',
    'Transilvania',
    'Oltenia și Muntenia',
    'Delta Dunării și Dobrogea',
    'Moldova și Bucovina',
  ],
  BG: [
    'Podunavlje (Severna Bugarska)',
    'Zapadna Bugarska i Sofija',
    'Trakija i Rodopi',
    'Crnomorski region',
  ],
  AT: [
    'Wien & Niederösterreich (Donau)',
    'Oberösterreich',
    'Steiermark & Kärnten',
    'Salzburg & Tirol',
    'Burgenland',
  ],
  DE: [
    'Bayern',
    'Baden-Württemberg',
    'Nordrhein-Westfalen',
    'Brandenburg & Berlin',
    'Niedersachsen & Nord',
    'Hessen & Mitte',
  ],
  IT: [
    'Nord (Po / Lombardia / Veneto)',
    'Centro (Toscana / Lazio)',
    'Sud e Isole',
  ],
  FR: [
    'Nord & Île-de-France',
    'Est (Rhône / Rhin)',
    'Ouest (Loire)',
    'Sud & Occitanie',
  ],
  ES: [
    'Aragón & Cataluña (Ebro)',
    'Centro & Extremadura',
    'Andalucía & Sur',
    'Norte & Galicia',
  ],
  PL: [
    'Warmia, Mazury i Pomorze (Północ)',
    'Mazowsze i Polska Centralna (Wisła)',
    'Wielkopolska i Lubuskie (Warta / Odra)',
    'Śląsk i Małopolska (Południe)',
  ],
  CH: [
    'Zürich & Ostschweiz',
    'Bern & Zentralschweiz',
    'Romandie & Ticino',
  ],
  NL: [
    'Noord-Holland & Zuid-Holland',
    'Gelderland & Overijssel (Rijn / IJssel)',
    'Noord-Brabant & Limburg (Maas)',
    'Friesland, Groningen & Drenthe',
    'Utrecht, Flevoland & Zeeland',
  ],
  BE: [
    'Vlaanderen (Flanders)',
    'Wallonie (Meuse / Ardennes)',
    'Bruxelles / Brussel',
  ],
  LU: [
    'Luxembourg Centre & Moselle',
    'Oesling (Nord / Sûre)',
  ],
  GB: [
    'South East & Thames Valley',
    'Midlands & Severn / Trent',
    'North England & Yorkshire',
    'East Anglia & Fens',
    'Scotland',
    'Wales & South West',
    'Northern Ireland',
  ],
  IE: [
    'Shannon & Midlands',
    'Leinster & East',
    'Munster & South',
    'Connacht & West',
    'Ulster (Donegal / Cavan)',
  ],
  PT: [
    'Norte (Douro / Minho)',
    'Centro (Tejo / Mondego)',
    'Lisboa & Alentejo',
    'Algarve & Sul',
  ],
  GR: [
    'Makedonija & Trakija (Sever)',
    'Epir & Tesalija',
    'Centralna Grčka & Atika',
    'Peloponez & Ostrva',
  ],
  AL: [
    'Sever (Skadar / Drim)',
    'Centralna Albanija (Tirana / Elbasan)',
    'Jug (Ohrid / Vjosa)',
  ],
  XK: [
    'Priština i centralni deo (Batlava / Badovac)',
    'Metohija (Beli Drim / Radonić)',
    'Sever (Gazivode / Ibar)',
  ],
  UA: [
    'Kijev i sever (Dnjepar / Desna)',
    'Zapadna Ukrajina (Dnjestar / Karpati)',
    'Centralna Ukrajina (Kremenčuk / Čerkasi)',
    'Jug i Delta Dunava (Odesa / Nikolajev)',
  ],
  MD: [
    'Nord (Nistru / Prut)',
    'Centru (Chișinău)',
    'Sud (Cahul / Prutul de Jos)',
  ],
  DK: [
    'Jylland (Gudenå / Skjern Å)',
    'Sjælland & København',
    'Fyn & Øerne',
  ],
  SE: [
    'Götaland (Vänern / Vättern / Jug)',
    'Svealand (Mälaren / Dalälven / Stokholm)',
    'Norrland (Sever i Laponija)',
  ],
  NO: [
    'Østlandet (Glomma / Oslo)',
    'Vestlandet (Fjordovi)',
    'Trøndelag & Sørlandet',
    'Nord-Norge (Troms / Finnmark)',
  ],
  FI: [
    'Etelä-Suomi (Helsinki / Jug)',
    'Järvi-Suomi (Jezerska oblast / Saimaa)',
    'Länsi-Suomi & Pohjanmaa',
    'Lappi (Kemijoki / Sever)',
  ],
  IS: [
    'Jugozapad (Reykjavík / Þingvallavatn)',
    'Sever i Istok (Akureyri / Laxá)',
    'Zapadni fjordovi',
  ],
  EE: [
    'Severna Estonija (Tallinn / Harju)',
    'Jezero Peipsi i Tartu (Istok)',
    'Zapadna Estonija i Ostrva (Pärnu / Saaremaa)',
  ],
  LV: [
    'Rīga & Vidzeme (Gauja)',
    'Kurzeme (Venta)',
    'Zemgale & Latgale (Daugava)',
  ],
  LT: [
    'Kaunas & Vilnius (Nemunas / Neris)',
    'Klaipėda & Delta Nemunasa',
    'Aukštaitija & Žemaitija (Jezera)',
  ],
  BY: [
    'Minsk i centralni deo',
    'Brest i Grodno (Neman / Pripjat)',
    'Vitebsk i Mogiljev (Zapadna Dvina / Dnjepar)',
    'Gomel (Pripjat / Sož)',
  ],
  MT: [
    'Malta',
    'Gozo & Comino',
  ],
  CY: [
    'Nikozija & Troodos (Brane)',
    'Limasol & Pafos',
    'Larnaka & Famagusta',
  ],
  AD: [
    'Andorra la Vella & Valira',
    'Ordino & Canillo (Planinska jezera)',
  ],
  LI: [
    'Oberland (Alpenrhein / Vaduz)',
    'Unterland',
  ],
  MC: [
    'Monaco (Primorje)',
  ],
  SM: [
    'San Marino',
  ],
};

function normCity(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

const CITY_REGION_HINTS: Array<{ keywords: string[]; region: string }> = [
  // RS - Bačka
  {
    keywords: [
      'novi sad', 'becej', 'sombor', 'subotica', 'backa palanka', 'apatin', 'vrbas',
      'kula', 'srbobran', 'temerin', 'zabalj', 'titel', 'odzaci', 'backa topola',
      'senta', 'kanjiza', 'ada', 'mol', 'futog', 'begec', 'kovilj', 'sremski karlovci',
    ],
    region: 'Bačka',
  },
  // RS - Banat
  {
    keywords: [
      'zrenjanin', 'pancevo', 'kikinda', 'vrsac', 'bela crkva', 'kovin', 'kovacica',
      'novi becej', 'novi knezevac', 'coka', 'secenj', 'zitiste', 'opovo', 'alibunar',
      'perlez', 'ecka', 'sakule', 'baranda', 'elemir', 'tamas',
    ],
    region: 'Banat',
  },
  // RS - Srem
  {
    keywords: [
      'sremska mitrovica', 'ruma', 'indjija', 'stara pazova', 'nova pazova', 'sid',
      'pecinci', 'irig', 'beocin', 'srem', 'kupinovo', 'surduk', 'slankamen', 'beska',
    ],
    region: 'Srem',
  },
  // RS - Beograd
  {
    keywords: [
      'beograd', 'belgrade', 'zemun', 'obrenovac', 'lazarevac', 'mladenovac', 'grocka',
      'surcin', 'borca', 'pancevacki rit', 'ada ciganlija', 'umka', 'baric', 'vinca',
    ],
    region: 'Beograd',
  },
  // RS - Mačva i Kolubara
  {
    keywords: ['sabac', 'loznica', 'valjevo', 'bogatic', 'ub', 'mionica', 'lajkovac', 'mali zvornik', 'ljubovija', 'krupanj'],
    region: 'Mačva i Kolubara',
  },
  // RS - Šumadija i Pomoravlje
  {
    keywords: [
      'kragujevac', 'jagodina', 'cuprija', 'paracin', 'svilajnac', 'krusevac', 'kraljevo',
      'arandjelovac', 'topola', 'trstenik', 'vrnjacka banja', 'velika plana', 'smederevska palanka',
      'gruza', 'knić', 'knic', 'batocina', 'lapovo',
    ],
    region: 'Šumadija i Pomoravlje',
  },
  // RS - Zapadna Srbija
  {
    keywords: ['cacak', 'uzice', 'bajina basta', 'pozega', 'arilje', 'ivanica', 'priboj', 'prijepolje', 'nova varos', 'gornji milanovac', 'zlatibor', 'tara', 'perucac', 'zaovine', 'uvac', 'drina'],
    region: 'Zapadna Srbija',
  },
  // RS - Istočna Srbija
  {
    keywords: ['smederevo', 'pozarevac', 'veliko gradiste', 'golubac', 'kladovo', 'negotin', 'bor', 'zajecar', 'majdanpek', 'donji milanovac', 'petrovac na mlavi', 'srebrno jezero', 'djerdap'],
    region: 'Istočna Srbija',
  },
  // RS - Južna Srbija
  {
    keywords: ['nis', 'leskovac', 'vranje', 'pirot', 'prokuplje', 'aleksinac', 'vlasotince', 'vlasina', 'surdulica', 'bujanovac', 'kursumlija', 'bela palanka', 'knjazevac', 'sokobanja', 'bovan'],
    region: 'Južna Srbija',
  },
  // HR
  { keywords: ['osijek', 'vukovar', 'vinkovci', 'slavonski brod', 'dakovo', 'baranja', 'ilok', 'belisce', 'valpovo'], region: 'Slavonija i Baranja' },
  { keywords: ['zagreb', 'karlovac', 'sisak', 'velika gorica', 'samobor', 'bjelovar', 'kutina'], region: 'Središnja Hrvatska i Zagreb' },
  { keywords: ['varazdin', 'cakovec', 'koprivnica', 'virovitica'], region: 'Međimurje i Podravina' },
  { keywords: ['rijeka', 'pula', 'rovinj', 'porec', 'opatija', 'krk'], region: 'Istra i Kvarner' },
  { keywords: ['split', 'zadar', 'sibenik', 'dubrovnik', 'knin', 'sinj', 'metkovic'], region: 'Dalmacija' },
  // BA
  { keywords: ['bijeljina', 'brcko', 'samac', 'orasje', 'modrica', 'brod', 'derventa'], region: 'Posavina i Semberija' },
  { keywords: ['banja luka', 'prijedor', 'bihac', 'gradiska', 'doboj', 'sanski most'], region: 'Krajina' },
  { keywords: ['sarajevo', 'zenica', 'tuzla', 'travnik', 'visoko'], region: 'Centralna Bosna' },
  { keywords: ['zvornik', 'visegrad', 'foca', 'gorazde'], region: 'Istočna Bosna' },
  { keywords: ['mostar', 'trebinje', 'konjic', 'capljina'], region: 'Hercegovina' },
  // ME
  { keywords: ['podgorica', 'niksic', 'danilovgrad', 'cetinje', 'skadar', 'virpazar'], region: 'Centralni region (Skadarsko / Podgorica)' },
  { keywords: ['bijelo polje', 'berane', 'pljevlja', 'kolasin', 'zabljak', 'plav'], region: 'Sever (Tara / Lim / Piva)' },
  { keywords: ['bar', 'budva', 'kotor', 'tivat', 'herceg novi', 'ulcinj'], region: 'Primorje' },
  // HU
  { keywords: ['szeged', 'segedin', 'baja', 'kecskemet', 'bekescsaba'], region: 'Dél-Alföld (Tisa / Dunav jug)' },
  { keywords: ['budapest', 'budimpesta'], region: 'Közép-Magyarország (Budimpešta)' },
  { keywords: ['balaton', 'pecs', 'pecuj', 'gyor', 'szekesfehervar'], region: 'Dunántúl (Balaton / Dunav)' },
  // PL
  { keywords: ['warszawa', 'varsava', 'lodz', 'radom', 'plock'], region: 'Mazowsze i Polska Centralna (Wisła)' },
  { keywords: ['gdansk', 'olsztyn', 'mazury', 'mikolajki', 'gizicko', 'szczecin'], region: 'Warmia, Mazury i Pomorze (Północ)' },
  { keywords: ['poznan', 'zielona gora', 'gorzow', 'bydgoszcz'], region: 'Wielkopolska i Lubuskie (Warta / Odra)' },
  { keywords: ['krakow', 'wroclaw', 'katowice', 'rzeszow', 'zakopane'], region: 'Śląsk i Małopolska (Południe)' },
  // NL
  { keywords: ['amsterdam', 'rotterdam', 'den haag', 'haarlem', 'alkmaar', 'leiden'], region: 'Noord-Holland & Zuid-Holland' },
  { keywords: ['arnhem', 'nijmegen', 'zwolle', 'deventer', 'apeldoorn'], region: 'Gelderland & Overijssel (Rijn / IJssel)' },
  { keywords: ['eindhoven', 'maastricht', 'tilburg', 'breda', 'venlo'], region: 'Noord-Brabant & Limburg (Maas)' },
  { keywords: ['leeuwarden', 'groningen', 'assen', 'sneek'], region: 'Friesland, Groningen & Drenthe' },
  { keywords: ['utrecht', 'almere', 'lelystad', 'middelburg'], region: 'Utrecht, Flevoland & Zeeland' },
  // RO
  { keywords: ['timisoara', 'arad', 'oradea', 'resita'], region: 'Banat și Crișana' },
  { keywords: ['cluj', 'brasov', 'sibiu', 'targu mures', 'alba iulia'], region: 'Transilvania' },
  { keywords: ['bucuresti', 'bucharest', 'craiova', 'ploiesti', 'pitesti', 'giurgiu'], region: 'Oltenia și Muntenia' },
  { keywords: ['tulcea', 'constanta', 'sulina', 'braila', 'galati'], region: 'Delta Dunării și Dobrogea' },
  { keywords: ['iasi', 'suceava', 'bacau', 'piatra neamt'], region: 'Moldova și Bucovina' },
];

export function getRegionsForCountry(countryCode?: string): string[] {
  const code = (countryCode || 'RS').trim().toUpperCase();
  return EUROPEAN_REGIONS_BY_COUNTRY[code] || ['Nacionalni nivo / Glavni region'];
}

export function getAllKnownRegions(countryCodes?: string[]): string[] {
  const codes =
    countryCodes && countryCodes.length > 0
      ? countryCodes
      : Object.keys(EUROPEAN_REGIONS_BY_COUNTRY);
  const out: string[] = [];
  const seen = new Set<string>();
  for (const code of codes) {
    for (const r of getRegionsForCountry(code)) {
      if (!seen.has(r)) {
        seen.add(r);
        out.push(r);
      }
    }
  }
  return out;
}

export function inferRegionFromCity(city?: string, countryCode?: string): string | undefined {
  if (!city?.trim()) return undefined;
  const hay = normCity(city);
  for (const entry of CITY_REGION_HINTS) {
    if (entry.keywords.some((kw) => hay.includes(kw))) {
      return entry.region;
    }
  }
  // Also match direct region names typed into city field
  const countryRegions = getRegionsForCountry(countryCode);
  for (const reg of countryRegions) {
    if (hay.includes(normCity(reg))) return reg;
  }
  return undefined;
}

export function resolveItemRegion(item: {
  region?: string;
  city?: string;
  countryCode?: string;
}): string {
  if (item.region?.trim()) return item.region.trim();
  return inferRegionFromCity(item.city, item.countryCode) || '';
}

export function matchesRegionFilter(
  item: { region?: string; city?: string; countryCode?: string },
  regionFilter: string
): boolean {
  if (!regionFilter || regionFilter === 'ALL') return true;
  const target = normCity(regionFilter);
  const resolved = normCity(resolveItemRegion(item));
  if (resolved && (resolved === target || resolved.includes(target) || target.includes(resolved))) {
    return true;
  }
  const cityNorm = normCity(item.city || '');
  return Boolean(cityNorm && cityNorm.includes(target));
}
