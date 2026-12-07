import { ClassifiedCurrency, LanguageCode } from '../types/fishing';

export interface CountryModuleConfig {
  code: string;
  name: string;
  defaultLanguage: LanguageCode;
  currency: ClassifiedCurrency;
  active: boolean;
  riversAndStations: string[];
  regions: string[];
  sosNumber: string;
  closedSeasons: string;
}

export const EUROPEAN_COUNTRY_MODULES: CountryModuleConfig[] = [
  {
    code: 'RS',
    name: 'Srbija',
    defaultLanguage: 'sr',
    currency: 'RSD',
    active: true,
    riversAndStations: [
      'Tamiš — Jaša Tomić',
      'Tamiš — Pančevo',
      'Dunav — Bezdan',
      'Dunav — Novi Sad',
      'Dunav — Zemun',
      'Dunav — Smederevo',
      'Sava — Sremska Mitrovica',
      'Sava — Šabac',
      'Tisa — Senta',
      'Tisa — Titel',
      'Velika Morava — Ćuprija',
      'Drina — Bajina Bašta',
    ],
    regions: [
      'Beograd',
      'Novi Sad',
      'Zrenjanin',
      'Pančevo',
      'Subotica',
      'Niš',
      'Kragujevac',
      'Kraljevo',
      'Sremska Mitrovica',
      'Šabac',
      'Smederevo',
      'Sombor',
    ],
    sosNumber: '112 / 192',
    closedSeasons:
      'Šaran 01.04–31.05 · Smuđ 01.03–30.04 · Štuka 01.02–31.03 · Som 01.05–15.06',
  },
  {
    code: 'HU',
    name: 'Mađarska (Magyarország)',
    defaultLanguage: 'hu',
    currency: 'EUR',
    active: false,
    riversAndStations: ['Duna — Budapest', 'Tisza — Szeged', 'Balaton — Siófok', 'Körös — Gyula'],
    regions: ['Budapest', 'Szeged', 'Debrecen', 'Győr', 'Pécs', 'Siófok'],
    sosNumber: '112',
    closedSeasons: 'Ponty 02.05–31.05 · Süllő 01.03–30.04 · Csuka 01.02–31.03 · Harcsa 02.05–15.06',
  },
  {
    code: 'SK',
    name: 'Slovačka (Slovensko)',
    defaultLanguage: 'sk',
    currency: 'EUR',
    active: false,
    riversAndStations: ['Dunaj — Bratislava', 'Váh — Trenčín', 'Hron — Banská Bystrica', 'Liptovská Mara'],
    regions: ['Bratislava', 'Košice', 'Žilina', 'Nitra', 'Trenčín', 'Banská Bystrica'],
    sosNumber: '112',
    closedSeasons: 'Kapor 15.03–31.05 · Zubáč 01.01–15.06 · Šťuka 01.01–31.05 · Sumec 01.01–15.06',
  },
  {
    code: 'HR',
    name: 'Hrvatska',
    defaultLanguage: 'sr',
    currency: 'EUR',
    active: false,
    riversAndStations: ['Dunav — Vukovar', 'Drava — Osijek', 'Sava — Zagreb', 'Kupa — Karlovac'],
    regions: ['Zagreb', 'Osijek', 'Vukovar', 'Slavonski Brod', 'Karlovac', 'Varaždin'],
    sosNumber: '112',
    closedSeasons: 'Šaran 01.04–31.05 · Smuđ 01.03–31.05 · Štuka 01.02–31.03 · Som 16.04–15.06',
  },
  {
    code: 'BA',
    name: 'Bosna i Hercegovina',
    defaultLanguage: 'sr',
    currency: 'EUR',
    active: false,
    riversAndStations: ['Drina — Foča', 'Una — Bihać', 'Vrbas — Banja Luka', 'Bosna — Doboj'],
    regions: ['Banja Luka', 'Sarajevo', 'Bijeljina', 'Brčko', 'Bihać', 'Mostar'],
    sosNumber: '112 / 122',
    closedSeasons: 'Mladica 01.03–31.05 · Pastrmka 01.10–28.02 · Šaran 01.04–31.05',
  },
  {
    code: 'ME',
    name: 'Crna Gora',
    defaultLanguage: 'sr',
    currency: 'EUR',
    active: false,
    riversAndStations: ['Skadarsko jezero — Virpazar', 'Tara — Mojkovac', 'Morača — Podgorica'],
    regions: ['Podgorica', 'Nikšić', 'Bar', 'Kolašin', 'Plav'],
    sosNumber: '112',
    closedSeasons: 'Skadarsko jezero zabrana 15.03–15.05 · Pastrmka 01.10–31.03',
  },
  {
    code: 'SI',
    name: 'Slovenija',
    defaultLanguage: 'sr',
    currency: 'EUR',
    active: false,
    riversAndStations: ['Sava Bohinjka', 'Soča — Tolmin', 'Drava — Maribor', 'Krka — Novo mesto'],
    regions: ['Ljubljana', 'Maribor', 'Celje', 'Kranj', 'Novo mesto'],
    sosNumber: '112',
    closedSeasons: 'Soška postrv 01.10–31.03 · Ščuka 01.02–30.04 · Smuč 01.03–31.05',
  },
  {
    code: 'RO',
    name: 'Rumunija (România)',
    defaultLanguage: 'ro',
    currency: 'EUR',
    active: false,
    riversAndStations: ['Dunărea — Tulcea (Delta)', 'Timiș — Timișoara', 'Mureș — Arad', 'Olt — Slatina'],
    regions: ['Timișoara', 'Arad', 'București', 'Tulcea', 'Cluj-Napoca', 'Craiova'],
    sosNumber: '112',
    closedSeasons: 'Prohibiție generală 09.04–07.06 · Știucă 01.02–20.03',
  },
  {
    code: 'BG',
    name: 'Bugarska (България)',
    defaultLanguage: 'en',
    currency: 'EUR',
    active: false,
    riversAndStations: ['Dunav — Ruse', 'Marica — Plovdiv', 'Iskar — Sofia'],
    regions: ['Sofia', 'Plovdiv', 'Ruse', 'Vidin', 'Varna'],
    sosNumber: '112',
    closedSeasons: 'Prolećna zabrana 15.04–31.05 · Štuka 15.02–30.04',
  },
  {
    code: 'AT',
    name: 'Austrija (Österreich)',
    defaultLanguage: 'de',
    currency: 'EUR',
    active: false,
    riversAndStations: ['Donau — Wien', 'Donau — Linz', 'Drau — Villach', 'Neusiedler See'],
    regions: ['Wien', 'Graz', 'Linz', 'Salzburg', 'Villach', 'Innsbruck'],
    sosNumber: '112',
    closedSeasons: 'Hecht 01.02–30.04 · Zander 01.03–31.05 · Karpfen (regional)',
  },
  {
    code: 'DE',
    name: 'Nemačka (Deutschland)',
    defaultLanguage: 'de',
    currency: 'EUR',
    active: false,
    riversAndStations: ['Rhein — Köln', 'Elbe — Hamburg', 'Donau — Regensburg', 'Main — Frankfurt'],
    regions: ['München', 'Berlin', 'Hamburg', 'Köln', 'Frankfurt', 'Stuttgart'],
    sosNumber: '112',
    closedSeasons: 'Hecht 15.02–30.04 · Zander 01.04–31.05 (nach Bundesland)',
  },
  {
    code: 'CZ',
    name: 'Češka (Česko)',
    defaultLanguage: 'sk',
    currency: 'EUR',
    active: false,
    riversAndStations: ['Vltava — Praha', 'Labe — Ústí', 'Morava — Olomouc', 'Lipno'],
    regions: ['Praha', 'Brno', 'Ostrava', 'Plzeň', 'České Budějovice'],
    sosNumber: '112',
    closedSeasons: 'Dravci (štika, candát, sumec) 01.01–15.06',
  },
  {
    code: 'PL',
    name: 'Poljska (Polska)',
    defaultLanguage: 'pl',
    currency: 'EUR',
    active: false,
    riversAndStations: ['Wisła — Warszawa', 'Odra — Wrocław', 'Mazury — Giżycko'],
    regions: ['Warszawa', 'Kraków', 'Wrocław', 'Gdańsk', 'Poznań'],
    sosNumber: '112',
    closedSeasons: 'Szczupak 01.01–30.04 · Sandacz 01.01–31.05 · Sum 01.11–30.06',
  },
  {
    code: 'NL',
    name: 'Holandija (Nederland)',
    defaultLanguage: 'nl',
    currency: 'EUR',
    active: false,
    riversAndStations: ['Rijn / Nederrijn — Arnhem', 'Maas — Maastricht', 'IJssel — Deventer', 'Volkerak'],
    regions: ['Amsterdam', 'Rotterdam', 'Arnhem', 'Utrecht', 'Maastricht', 'Groningen'],
    sosNumber: '112',
    closedSeasons: 'Gesloten tijd roofvis 01.04 – laatste zaterdag van mei (VISpas)',
  },
  {
    code: 'FR',
    name: 'Francuska (France)',
    defaultLanguage: 'fr',
    currency: 'EUR',
    active: false,
    riversAndStations: ['Seine — Paris', 'Rhône — Lyon', 'Loire — Tours', 'Lac du Der'],
    regions: ['Paris', 'Lyon', 'Bordeaux', 'Toulouse', 'Strasbourg'],
    sosNumber: '112',
    closedSeasons: 'Brochet 2e cat. fin janvier – fin avril · Truite mi-sept. – mi-mars',
  },
  {
    code: 'IT',
    name: 'Italija (Italia)',
    defaultLanguage: 'it',
    currency: 'EUR',
    active: false,
    riversAndStations: ['Po — Mantova', 'Po — Ferrara', 'Tevere — Roma', 'Lago di Garda'],
    regions: ['Milano', 'Torino', 'Bologna', 'Venezia', 'Roma'],
    sosNumber: '112',
    closedSeasons: 'Luccio 01.01–31.03 · Carpa 15.05–30.06 (regionale)',
  },
  {
    code: 'ES',
    name: 'Španija (España)',
    defaultLanguage: 'es',
    currency: 'EUR',
    active: false,
    riversAndStations: ['Ebro — Mequinenza', 'Ebro — Caspe', 'Guadalquivir — Sevilla', 'Orellana'],
    regions: ['Zaragoza', 'Madrid', 'Barcelona', 'Sevilla', 'Valencia'],
    sosNumber: '112',
    closedSeasons: 'Según normativa autonómica · Captura y suelta en tramos regulados',
  },
  {
    code: 'MK',
    name: 'Severna Makedonija',
    defaultLanguage: 'sr',
    currency: 'EUR',
    active: false,
    riversAndStations: ['Vardar — Skopje', 'Ohridsko jezero', 'Dojransko jezero'],
    regions: ['Skopje', 'Ohrid', 'Bitola', 'Dojran'],
    sosNumber: '112',
    closedSeasons: 'Krap 01.05–31.05 · Pastrmka 01.10–28.02',
  },
  {
    code: 'GR',
    name: 'Grčka (Ελλάδα)',
    defaultLanguage: 'en',
    currency: 'EUR',
    active: false,
    riversAndStations: ['Strymon — Kerkini', 'Aliakmonas', 'Lake Volvi'],
    regions: ['Thessaloniki', 'Athens', 'Serres', 'Ioannina'],
    sosNumber: '112',
    closedSeasons: 'Spring freshwater closure April–May (regional)',
  },
];

export const DEFAULT_ENABLED_COUNTRIES: string[] = EUROPEAN_COUNTRY_MODULES.filter(
  (c) => c.active
).map((c) => c.code);

export const ENABLED_COUNTRIES_STORAGE_KEY = 'eurofishhub_enabled_countries_v1';

export function normalizeEnabledCountries(codes?: string[] | null): string[] {
  if (!Array.isArray(codes) || codes.length === 0) {
    return [...DEFAULT_ENABLED_COUNTRIES];
  }
  const known = new Set(EUROPEAN_COUNTRY_MODULES.map((c) => c.code));
  const clean = Array.from(
    new Set(
      codes
        .map((c) => String(c || '').trim().toUpperCase())
        .filter((c) => known.has(c))
    )
  );
  return clean.length > 0 ? clean : [...DEFAULT_ENABLED_COUNTRIES];
}

export function getCountryModule(code?: string): CountryModuleConfig {
  const norm = String(code || 'RS').trim().toUpperCase();
  return (
    EUROPEAN_COUNTRY_MODULES.find((c) => c.code === norm) ||
    EUROPEAN_COUNTRY_MODULES[0]
  );
}

/**
 * Core multilingual languages ALWAYS available from day 1 regardless of which countries are active.
 */
export const CORE_ALWAYS_ON_LANGUAGES: LanguageCode[] = [
  'sr',
  'en',
  'de',
  'hu',
  'sk',
  'pl',
  'nl',
  'ro',
];

const EXTRA_COUNTRY_TO_LANG: Record<string, LanguageCode> = {
  FR: 'fr',
  BE: 'nl',
  LU: 'fr',
  ES: 'es',
  IT: 'it',
  PL: 'pl',
  NL: 'nl',
  RO: 'ro',
  MD: 'ro',
};

/**
 * Returns the active UI languages for the header selector:
 * - Always starts with SR, EN, DE, HU, SK, PL, NL, RO.
 * - Automatically enables FR, ES, IT when matching countries are activated in Admin.
 * - Automatically enables 'other' (EU) when any non-core European country outside those is activated.
 */
export function getActiveLanguagesForCountries(enabledCountryCodes: string[]): LanguageCode[] {
  const active = new Set<LanguageCode>(CORE_ALWAYS_ON_LANGUAGES);
  const coreCountries = new Set([
    'RS',
    'HR',
    'BA',
    'ME',
    'SI',
    'MK',
    'HU',
    'SK',
    'CZ',
    'DE',
    'AT',
    'CH',
    'GB',
    'IE',
    'PL',
    'NL',
    'RO',
  ]);
  for (const raw of enabledCountryCodes) {
    const code = String(raw || '').trim().toUpperCase();
    if (!code) continue;
    if (EXTRA_COUNTRY_TO_LANG[code]) {
      active.add(EXTRA_COUNTRY_TO_LANG[code]);
    } else if (!coreCountries.has(code)) {
      active.add('other');
    }
  }
  const order: LanguageCode[] = [
    'sr',
    'en',
    'de',
    'sk',
    'hu',
    'pl',
    'nl',
    'ro',
    'fr',
    'es',
    'it',
    'other',
  ];
  return order.filter((l) => active.has(l));
}
