import {
  EuropeRegion,
  ExpenseCategory,
  GearKind,
  LanguageCode,
  PressureTrend,
  SpotCategory,
  WaterClarity,
  WaterTrend,
} from '../types/fishing';
import {
  CLARITY_LABELS_EXTRA,
  EXPENSE_CATEGORY_LABELS_EXTRA,
  GEAR_KIND_LABELS_EXTRA,
  LatinOtherLang,
  PRESSURE_TREND_LABELS_EXTRA,
  REGION_LABELS_EXTRA,
  SPECIES_TRANSLATIONS_EXTRA,
  SPOT_CATEGORY_LABELS_EXTRA,
  TRANSLATIONS_LATIN_OTHER,
  WATER_TREND_LABELS_EXTRA,
  WIND_DIRECTIONS_EXTRA,
} from './translationsLatinOther';

import {
  CLARITY_LABELS_PL_NL_RO,
  EXPENSE_CATEGORY_LABELS_PL_NL_RO,
  GEAR_KIND_LABELS_PL_NL_RO,
  PlNlRoLang,
  PRESSURE_TREND_LABELS_PL_NL_RO,
  REGION_LABELS_PL_NL_RO,
  SPECIES_TRANSLATIONS_PL_NL_RO,
  SPOT_CATEGORY_LABELS_PL_NL_RO,
  TRANSLATIONS_PL_NL_RO,
  WATER_TREND_LABELS_PL_NL_RO,
  WIND_DIRECTIONS_PL_NL_RO,
} from './translationsPlNlRo';

type BaseLang = 'sr' | 'en' | 'de' | 'sk' | 'hu';

function mergeLangEntries<K extends string>(
  base: Record<K, Record<BaseLang, string>>,
  extra: Record<K, Record<LatinOtherLang, string>>,
  plNlRo: Record<K, Record<PlNlRoLang, string>>
): Record<K, Record<LanguageCode, string>> {
  const result = {} as Record<K, Record<LanguageCode, string>>;
  for (const key of Object.keys(base) as K[]) {
    result[key] = { ...base[key], ...extra[key], ...plNlRo[key] };
  }
  return result;
}

export interface LanguageOption {
  code: LanguageCode;
  shortLabel: string;
  nativeName: string;
  locale: string;
}

export const LANGUAGES: LanguageOption[] = [
  { code: 'sr', shortLabel: 'SR', nativeName: 'Srpski', locale: 'sr-Latn-RS' },
  { code: 'en', shortLabel: 'EN', nativeName: 'English', locale: 'en-GB' },
  { code: 'de', shortLabel: 'DE', nativeName: 'Deutsch', locale: 'de-DE' },
  { code: 'sk', shortLabel: 'SK', nativeName: 'Slovenčina', locale: 'sk-SK' },
  { code: 'hu', shortLabel: 'HU', nativeName: 'Magyar', locale: 'hu-HU' },
  { code: 'fr', shortLabel: 'FR', nativeName: 'Français', locale: 'fr-FR' },
  { code: 'es', shortLabel: 'ES', nativeName: 'Español', locale: 'es-ES' },
  { code: 'it', shortLabel: 'IT', nativeName: 'Italiano', locale: 'it-IT' },
  { code: 'pl', shortLabel: 'PL', nativeName: 'Polski', locale: 'pl-PL' },
  { code: 'nl', shortLabel: 'NL', nativeName: 'Nederlands', locale: 'nl-NL' },
  { code: 'ro', shortLabel: 'RO', nativeName: 'Română', locale: 'ro-RO' },
  { code: 'other', shortLabel: 'EU', nativeName: 'Ostali / Other', locale: 'en-GB' },
];

export function getLocaleForLang(lang: LanguageCode): string {
  return LANGUAGES.find((l) => l.code === lang)?.locale || 'sr-Latn-RS';
}

const SPECIES_TRANSLATIONS: Record<string, Record<LanguageCode, string>> = mergeLangEntries(
  {
    Šaran: { sr: 'Šaran', en: 'Common Carp', de: 'Karpfen', sk: 'Kapor', hu: 'Ponty' },
    Smuđ: { sr: 'Smuđ', en: 'Zander', de: 'Zander', sk: 'Zubáč', hu: 'Süllő' },
    Štuka: { sr: 'Štuka', en: 'Northern Pike', de: 'Hecht', sk: 'Šťuka', hu: 'Csuka' },
    Som: { sr: 'Som', en: 'Wels Catfish', de: 'Wels', sk: 'Sumec', hu: 'Harcsa' },
    Klen: { sr: 'Klen', en: 'Chub', de: 'Döbel', sk: 'Jalec hlavatý', hu: 'Domolykó' },
    Mrena: { sr: 'Mrena', en: 'Barbel', de: 'Barbe', sk: 'Mrena', hu: 'Márna' },
    Babuška: { sr: 'Babuška', en: 'Prussian Carp', de: 'Giebel', sk: 'Karas striebristý', hu: 'Ezüstkárász' },
    Deverika: { sr: 'Deverika', en: 'Common Bream', de: 'Brachsen', sk: 'Pleskáč vysoký', hu: 'Dévérkeszeg' },
    Skobalj: { sr: 'Skobalj', en: 'Common Nase', de: 'Nase', sk: 'Podustva severná', hu: 'Paduc' },
    Pastrmka: { sr: 'Pastrmka', en: 'Brown Trout', de: 'Bachforelle', sk: 'Pstruh potočný', hu: 'Sebes pisztráng' },
    Bucov: { sr: 'Bucov', en: 'Asp', de: 'Rapfen', sk: 'Boleň dravý', hu: 'Balin' },
    Mladica: { sr: 'Mladica', en: 'Danube Salmon (Huchen)', de: 'Huchen', sk: 'Hlavátka podunajská', hu: 'Galóca' },
    Kečiga: { sr: 'Kečiga', en: 'Sterlet Sturgeon', de: 'Sterlet', sk: 'Jeseter malý', hu: 'Kecsege' },
    Linjak: { sr: 'Linjak', en: 'Tench', de: 'Schleie', sk: 'Lieň sliznatý', hu: 'Compó' },
    Lipljen: { sr: 'Lipljen', en: 'Grayling', de: 'Äsche', sk: 'Lipeň tymiánový', hu: 'Pénzes pér' },
    'Klen i Mrena': { sr: 'Klen i Mrena', en: 'Chub & Barbel', de: 'Döbel & Barbe', sk: 'Jalec & Mrena', hu: 'Domolykó és Márna' },
    Ostalo: { sr: 'Ostalo', en: 'Other', de: 'Andere', sk: 'Iné', hu: 'Egyéb' },
  },
  SPECIES_TRANSLATIONS_EXTRA,
  SPECIES_TRANSLATIONS_PL_NL_RO
);

export function translateSpecies(species: string, lang: LanguageCode): string {
  const entry = SPECIES_TRANSLATIONS[species];
  return entry ? entry[lang] || entry.en : species;
}

const REGION_LABELS = mergeLangEntries<EuropeRegion | 'all'>(
  {
    all: { sr: 'Cela Evropa', en: 'All Europe', de: 'Ganz Europa', sk: 'Celá Európa', hu: 'Egész Európa' },
    balkan: { sr: 'Balkan i Dunav', en: 'Balkans & Danube', de: 'Balkan & Donau', sk: 'Balkán a Dunaj', hu: 'Balkán és Duna' },
    central: { sr: 'Centralna Evropa', en: 'Central Europe', de: 'Mitteleuropa', sk: 'Stredná Európa', hu: 'Közép-Európa' },
    western: { sr: 'Zapadna Evropa', en: 'Western Europe', de: 'Westeuropa', sk: 'Západná Európa', hu: 'Nyugat-Európa' },
    southern: { sr: 'Južna Evropa', en: 'Southern Europe', de: 'Südeuropa', sk: 'Južná Európa', hu: 'Dél-Európa' },
    northern_eastern: { sr: 'Severna i Istočna Evropa', en: 'North & East Europe', de: 'Nord- & Osteuropa', sk: 'Severná a východná Európa', hu: 'Észak- és Kelet-Európa' },
  },
  REGION_LABELS_EXTRA,
  REGION_LABELS_PL_NL_RO
);

export function translateRegion(region: EuropeRegion | 'all', lang: LanguageCode): string {
  return REGION_LABELS[region][lang] || REGION_LABELS[region].en;
}

const CLARITY_LABELS = mergeLangEntries<WaterClarity>(
  {
    Bistra: { sr: 'Bistra', en: 'Clear', de: 'Klar', sk: 'Číra', hu: 'Tiszta' },
    'Blago zamućena': { sr: 'Blago zamućena', en: 'Slightly turbid', de: 'Leicht trüb', sk: 'Mierne zakalená', hu: 'Enyhén zavaros' },
    Mutna: { sr: 'Mutna', en: 'Murky', de: 'Trüb', sk: 'Kalená', hu: 'Zavaros' },
  },
  CLARITY_LABELS_EXTRA,
  CLARITY_LABELS_PL_NL_RO
);

export function translateClarity(clarity: WaterClarity, lang: LanguageCode): string {
  return CLARITY_LABELS[clarity][lang] || CLARITY_LABELS[clarity].en;
}

const WATER_TREND_LABELS = mergeLangEntries<WaterTrend>(
  {
    porast: { sr: 'U porastu', en: 'Rising', de: 'Steigend', sk: 'Stúpa', hu: 'Árad / Emelkedik' },
    opadanje: { sr: 'U opadanju', en: 'Falling', de: 'Fallend', sk: 'Klesá', hu: 'Apad / Csökken' },
    stagnira: { sr: 'Stagnira', en: 'Steady', de: 'Gleichbleibend', sk: 'Ustálená', hu: 'Stagnál' },
  },
  WATER_TREND_LABELS_EXTRA,
  WATER_TREND_LABELS_PL_NL_RO
);

export function translateWaterTrend(trend: WaterTrend, lang: LanguageCode): string {
  return WATER_TREND_LABELS[trend][lang] || WATER_TREND_LABELS[trend].en;
}

const PRESSURE_TREND_LABELS = mergeLangEntries<PressureTrend>(
  {
    raste: { sr: 'raste', en: 'rising', de: 'steigend', sk: 'stúpa', hu: 'emelkedik' },
    stabilan: { sr: 'stabilan', en: 'steady', de: 'stabil', sk: 'stabilný', hu: 'stabil' },
    pada: { sr: 'pada', en: 'falling', de: 'fallend', sk: 'klesá', hu: 'csökken' },
  },
  PRESSURE_TREND_LABELS_EXTRA,
  PRESSURE_TREND_LABELS_PL_NL_RO
);

export function translatePressureTrend(trend: PressureTrend, lang: LanguageCode): string {
  return PRESSURE_TREND_LABELS[trend][lang] || PRESSURE_TREND_LABELS[trend].en;
}

const SPOT_CATEGORY_LABELS = mergeLangEntries<SpotCategory>(
  {
    'Šaransko mesto': { sr: 'Šaransko mesto', en: 'Carp swim', de: 'Karpfenplatz', sk: 'Kaprové miesto', hu: 'Pontyozó hely' },
    'Smuđ / Som': { sr: 'Smuđ / Som', en: 'Zander / Catfish', de: 'Zander / Wels', sk: 'Zubáč / Sumec', hu: 'Süllő / Harcsa' },
    'Štuka / Trska': { sr: 'Štuka / Trska', en: 'Pike / Reeds', de: 'Hecht / Schilf', sk: 'Šťuka / Trstina', hu: 'Csuka / Nádas' },
    'Brzak / Klen': { sr: 'Brzak / Klen', en: 'Rapids / Chub', de: 'Strömung / Döbel', sk: 'Prúd / Jalec', hu: 'Zúgó / Domolykó' },
    'Pristup čamcem': { sr: 'Pristup čamcem', en: 'Boat launch', de: 'Bootszugang', sk: 'Prístup loďou', hu: 'Csónak leengedő' },
    'Opasnost / Panj': { sr: 'Opasnost / Panj', en: 'Snag / Hazard', de: 'Hindernis / Gefahr', sk: 'Prekážka / Nebezpečenstvo', hu: 'Akadó / Veszély' },
  },
  SPOT_CATEGORY_LABELS_EXTRA,
  SPOT_CATEGORY_LABELS_PL_NL_RO
);

export function translateSpotCategory(cat: SpotCategory, lang: LanguageCode): string {
  return SPOT_CATEGORY_LABELS[cat]?.[lang] || cat;
}

const GEAR_KIND_LABELS = mergeLangEntries<GearKind>(
  {
    stap: { sr: 'Štap', en: 'Rod', de: 'Rute', sk: 'Prút', hu: 'Bot' },
    masinica: { sr: 'Mašinica', en: 'Reel', de: 'Rolle', sk: 'Navijak', hu: 'Orsó' },
    osnovni_najlon: { sr: 'Osnovni najlon / struna', en: 'Main line / Braid', de: 'Hauptschnur / Geflecht', sk: 'Kmeňový vlasec / šnúra', hu: 'Főzsinór / fonott' },
    predvez: { sr: 'Predvez', en: 'Leader / Hooklink', de: 'Vorfach', sk: 'Nadväzec', hu: 'Előke' },
    udica: { sr: 'Udica', en: 'Hook', de: 'Haken', sk: 'Háčik', hu: 'Horog' },
    sistem: { sr: 'Sistem / montaža', en: 'Rig / System', de: 'Montage / System', sk: 'Montáž / systém', hu: 'Szerelék / rendszer' },
    mamac: { sr: 'Mamac', en: 'Bait / Lure', de: 'Köder', sk: 'Nástraha', hu: 'Csali' },
    prihrana: { sr: 'Prihrana', en: 'Groundbait', de: 'Futter', sk: 'Krmivo', hu: 'Etetőanyag' },
    komplet: { sr: 'Komplet za vodu', en: 'Water Setup', de: 'Gewässer-Setup', sk: 'Zostava k vode', hu: 'Vízparti szett' },
    sator_kamp: { sr: 'Šator / kamp', en: 'Tent / Bivvy', de: 'Zelt / Bivvy', sk: 'Stan / bivak', hu: 'Sátor / bivak' },
    rodpod_indikatori: { sr: 'Rod-pod / indikatori', en: 'Rod-pod & Alarms', de: 'Rod-Pod & Bissanzeiger', sk: 'Rod-pod a signalizátory', hu: 'Rod-pod / kapásjelzők' },
    meredov_dusek: { sr: 'Meredov / dušek / čuvarka', en: 'Net / Mat / Keepnet', de: 'Kescher / Matte', sk: 'Podberák / podložka', hu: 'Merítő / matrac' },
    stolica_krevet: { sr: 'Stolica / krevet', en: 'Chair / Bedchair', de: 'Stuhl / Liege', sk: 'Stolička / lehátko', hu: 'Szék / ágy' },
    rasveta_elektronika: { sr: 'Lampa / sonar / elektronika', en: 'Lamp / Sonar / Power', de: 'Lampe / Echolot', sk: 'Lampa / sonar', hu: 'Lámpa / halradar' },
    camac_prateca: { sr: 'Čamac / torbe / kante', en: 'Boat / Bags / Buckets', de: 'Boot / Taschen', sk: 'Čln / tašky', hu: 'Csónak / táskák' },
    ostala_oprema: { sr: 'Ostala prateća oprema', en: 'Other bankside gear', de: 'Sonstige Ausrüstung', sk: 'Ostatná výbava', hu: 'Egyéb felszerelés' },
  },
  GEAR_KIND_LABELS_EXTRA,
  GEAR_KIND_LABELS_PL_NL_RO
);

export function translateGearKind(kind: GearKind, lang: LanguageCode): string {
  return GEAR_KIND_LABELS[kind]?.[lang] || GEAR_KIND_LABELS[kind]?.en || kind;
}

const EXPENSE_CATEGORY_LABELS: Record<string, Record<LanguageCode, string>> = mergeLangEntries<string>(
  {
    Oprema: { sr: 'Oprema', en: 'Gear', de: 'Ausrüstung', sk: 'Výbava', hu: 'Felszerelés' },
    Mamci: { sr: 'Mamci', en: 'Bait', de: 'Köder', sk: 'Nástrahy', hu: 'Csalik' },
    Dozvole: { sr: 'Dozvole', en: 'Permits', de: 'Scheine', sk: 'Povolenia', hu: 'Engedélyek' },
    'Gorivo auto': { sr: 'Gorivo auto', en: 'Car fuel', de: 'Auto-Sprit', sk: 'Palivo auto', hu: 'Autó üzemanyag' },
    Penta: { sr: 'Penta', en: 'Outboard fuel', de: 'Bootsmotor', sk: 'Lodný motor', hu: 'Csónakmotor' },
    Hrana: { sr: 'Hrana', en: 'Food', de: 'Essen', sk: 'Jedlo', hu: 'Étel' },
    Piće: { sr: 'Piće', en: 'Drinks', de: 'Getränke', sk: 'Nápoje', hu: 'Italok' },
    'Gorivo / Ostalo': { sr: 'Ostalo', en: 'Other', de: 'Sonstiges', sk: 'Ostatné', hu: 'Egyéb' },
  },
  EXPENSE_CATEGORY_LABELS_EXTRA,
  EXPENSE_CATEGORY_LABELS_PL_NL_RO
);

export function translateExpenseCategory(cat: ExpenseCategory, lang: LanguageCode): string {
  return EXPENSE_CATEGORY_LABELS[cat]?.[lang] || cat;
}

export const WIND_DIRECTIONS_BY_LANG: Record<LanguageCode, string[]> = {
  sr: ['S', 'SI', 'I', 'JI', 'J', 'JZ', 'Z', 'SZ'],
  en: ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'],
  de: ['N', 'NO', 'O', 'SO', 'S', 'SW', 'W', 'NW'],
  sk: ['S', 'SV', 'V', 'JV', 'J', 'JZ', 'Z', 'SZ'],
  hu: ['É', 'ÉK', 'K', 'DK', 'D', 'DNy', 'Ny', 'ÉNy'],
  ...WIND_DIRECTIONS_EXTRA,
  ...WIND_DIRECTIONS_PL_NL_RO,
};

export interface AppStrings {
  appName: string;
  nav: {
    prognoza: string;
    vodostaj: string;
    mape: string;
    dnevnik: string;
    dozvola: string;
    newCatch: string;
    shortCatch: string;
    signIn: string;
    signOut: string;
    accountSyncedTitle: string;
    mainNavLabel: string;
    languageLabel: string;
  };
  auth: {
    signInPopupFailed: string;
    migratedPrefix: string;
    migratedSuffix: string;
    ok: string;
    offlineBanner: string;
    signedOutLocalHint: string;
    signInWithGoogle: string;
    verifSentPrefix: string;
    errNeedSignInAndEmail: string;
  };
  pwa: {
    installApp: string;
    addToScreen: string;
    iosTitle: string;
    iosStep1: string;
    iosStep2: string;
    close: string;
  };
  conditions: {
    heroTitle: string;
    heroSubtitle: string;
    loadingForecast: string;
    selectStationAria: string;
    myLocation: string;
    locating: string;
    refreshForecastAria: string;
    weatherFallbackNote: string;
    barometerAndWeather: string;
    barometricPressure: string;
    wind: string;
    humidity: string;
    cloudCover: string;
    loadingCurrentWeather: string;
    waterLevelAndTemp: string;
    waterTemp: string;
    clarity: string;
    waterChartBtn: string;
    moonPhase: string;
    illumination: string;
    day: string;
    solunarActivity: string;
    majorWindows: string;
    hourlyActivityTitle: string;
    bestWindow: string;
    recommendationsTitle: string;
    recommendationsSubtitlePrefix: string;
    recommendationsSubtitleSuffix: string;
    recommendationPrefix: string;
    activity: string;
    closedSeasonAdviceSuffix: string;
    technique: string;
    baitLure: string;
    bestSpot: string;
    minSizeAndLimit: string;
    minLabel: string;
    multiDayForecast: string;
    openMeteoLive: string;
    today: string;
    tomorrow: string;
    gpsUnsupported: string;
    gpsDenied: string;
    myGpsLocation: string;
    ratingHigh: string;
    ratingModerate: string;
    ratingCalm: string;
    activityHigh: string;
    activityModerate: string;
    activityLow: string;
    searchCityPlaceholder: string;
    searchCityBtn: string;
    searchCityNoResults: string;
    cityWord: string;
    stationWord: string;
    dayWordPrefix: string;
    moonWord: string;
    dataSourceWord: string;
    waterSourceRhmzLabel: string;
    refreshRhmzBtn: string;
    loadingRhmzBtn: string;
    whatToFishForDay: string;
    selectMoonDayAria: string;
    moonLabelShort: string;
  };
  fieldTools: {
    title: string;
    subtitle: string;
    nightRedOn: string;
    nightRedOff: string;
    sosBtn: string;
    locating: string;
    timerTitle: string;
    timeToRecast: string;
    pause: string;
    start: string;
    resetTimerAria: string;
    gpsUnavailable: string;
    searchingGps: string;
    sosShareTitle: string;
    sosSent: string;
    sosCopied: string;
    sosDenied: string;
  };
  reports: {
    title: string;
    subtitle: string;
    signInToPost: string;
    emptyState: string;
    formTitle: string;
    riverLabel: string;
    areaLabel: string;
    waterStateLabel: string;
    messageLabel: string;
    riverPlaceholder: string;
    areaPlaceholder: string;
    messagePlaceholder: string;
    publishing: string;
    publishPublic: string;
    saveLocal: string;
    deleteAria: string;
    localAuthor: string;
    today: string;
    waterStates: string[];
  };
  rivers: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    allStationsCount: string;
    europeSearchTitle: string;
    europeSearchSubtitle: string;
    europeSearchPlaceholder: string;
    europeSearchBtn: string;
    europeSearching: string;
    europeNoResults: string;
    europeSearchOffline: string;
    useStation: string;
    liveDischargeLabel: string;
    fetchLiveHydro: string;
    fetchingHydro: string;
    rapidAlertsTitle: string;
    chartTitle: string;
    last7Days: string;
    current: string;
    alertThreshold: string;
    waterLabel: string;
    nearFloodWarning: string;
    rapidDeltaWarningPrefix: string;
    rapidDeltaWarningSuffix: string;
    waterLevelCm: string;
    change24hCm: string;
    waterTempC: string;
    clarityThreshold: string;
    moon7dTitle: string;
    moon7dSubtitle: string;
    editAria: string;
    customBadge: string;
  };
  maps: {
    title: string;
    subtitle: string;
    myGps: string;
    saveOfflineZone: string;
    downloadingMap: string;
    offlineMapCount: string;
    mySpots: string;
    boatRamps: string;
    baitShops: string;
    fishWardens: string;
    incomingSpotPrefix: string;
    incomingSpotSuffix: string;
    dismiss: string;
    savedSpotsTitle: string;
    noSpotsEmpty: string;
    depthLabel: string;
    shareFriend: string;
    poisTitle: string;
    markSpotTitle: string;
    selectedCoords: string;
    spotNameLabel: string;
    spotNamePlaceholder: string;
    riverLabel: string;
    riverPlaceholder: string;
    depthInputLabel: string;
    categoryLabel: string;
    notesLabel: string;
    notesPlaceholder: string;
    savingSpot: string;
    saveSpot: string;
    selectedPinPopup: string;
    msgPointSelected: string;
    msgGpsUnsupported: string;
    msgSearchingGps: string;
    msgGpsCentered: string;
    msgGpsDenied: string;
    msgCachingStart: string;
    msgCachingDonePrefix: string;
    msgCachingDoneSuffix: string;
    msgCachingError: string;
    msgEnterName: string;
    msgSpotSaved: string;
    msgSpotSaveError: string;
    msgLinkCopied: string;
    msgCoordsShare: string;
    poiKindLabels: Record<'rampa' | 'prodavnica' | 'ribocuvari', string>;
  };
  catchLog: {
    title: string;
    subtitle: string;
    tabCatches: string;
    tabGear: string;
    tabSessions: string;
    tabKnots: string;
    tabTimers: string;
    totalCatches: string;
    totalWeight: string;
    biggestCatch: string;
    bestCatchesTitle: string;
    speciesBreakdownTitle: string;
    pcs: string;
    total: string;
    max: string;
    noCatchesTitle: string;
    noCatchesSubtitle: string;
    addFirstCatch: string;
    photosCount: string;
    baitPrefix: string;
    gearPrefix: string;
    loggedInBook: string;
    baitStatsTitle: string;
    baitStatsEmpty: string;
    catchesCountWord: string;
    myGearTitle: string;
    noGearEmpty: string;
    addGearCatch: string;
    addGearTitle: string;
    categoryLabel: string;
    nameLabel: string;
    namePlaceholder: string;
    specsLabel: string;
    specsPlaceholder: string;
    notesLabel: string;
    notesPlaceholder: string;
    saving: string;
    saveGearBtn: string;
    sessionsTitle: string;
    noSessionsEmpty: string;
    fishWord: string;
    addSessionTitle: string;
    sessionTitleLabel: string;
    sessionTitlePlaceholder: string;
    riverLabel: string;
    durationLabel: string;
    fishCountLabel: string;
    totalKgLabel: string;
    baitLabel: string;
    baitPlaceholder: string;
    rodReelLabel: string;
    rodReelPlaceholder: string;
    sessionNotesLabel: string;
    sessionNotesPlaceholder: string;
    savingSession: string;
    saveSessionBtn: string;
  };
  addCatch: {
    title: string;
    closeAria: string;
    speciesLabel: string;
    customSpeciesPlaceholder: string;
    weightLabel: string;
    lengthLabel: string;
    optionalPlaceholder: string;
    mediaLabel: string;
    addPhotos: string;
    addVideo: string;
    videoAdded: string;
    identifyFishBtn: string;
    identifyingFish: string;
    identifiedPrefix: string;
    identifyEstimate: string;
    identifyUncertain: string;
    identifyNeedsNet: string;
    removeVideo: string;
    baitLabel: string;
    baitPlaceholder: string;
    gearLabel: string;
    gearPlaceholder: string;
    locationLabel: string;
    locationPlaceholder: string;
    notesLabel: string;
    notesPlaceholder: string;
    cancel: string;
    saveCatch: string;
    savingCatch: string;
    errSpecies: string;
    errWeight: string;
    errLocation: string;
    errPhotoProcess: string;
    errVideoTooBig: string;
    errVideoLoad: string;
    errSave: string;
    gpsUnsupported: string;
    gpsSearching: string;
    gpsSaved: string;
    gpsDenied: string;
  };
  knots: {
    title: string;
    subtitle: string;
  };
  license: {
    title: string;
    subtitle: string;
    tabLicense: string;
    tabRegulations: string;
    tabPrep: string;
    activeCountWord: string;
    savedLicensesTitle: string;
    noLicensesTitle: string;
    noLicensesSubtitle: string;
    digitalLicenseLabel: string;
    numPrefix: string;
    holderLabel: string;
    validUntilLabel: string;
    issuerLabel: string;
    fishingAreaLabel: string;
    categoryLabel: string;
    qrCaption: string;
    scanOrAddTitle: string;
    scanningText: string;
    scanBtnText: string;
    licNumberLabel: string;
    licNumberPlaceholder: string;
    validUntilInputLabel: string;
    holderInputLabel: string;
    holderPlaceholder: string;
    issuerInputLabel: string;
    issuerPlaceholder: string;
    areaInputLabel: string;
    areaPlaceholder: string;
    categoryInputLabel: string;
    defaultCategory: string;
    savingLicense: string;
    saveLicense: string;
    scanSuccess: string;
    scanManualFallback: string;
    scanOfflineError: string;
    errRequiredFields: string;
    saveSuccess: string;
    errSaveLicense: string;
    expNoDate: string;
    expValidPrefix: string;
    expExpiredPrefix: string;
    expExpiredSuffix: string;
    expSoonPrefix: string;
    expSoonSuffix: string;
    expActivePrefix: string;
    expDaysWord: string;
    regTitle: string;
    regSubtitle: string;
    regSearchPlaceholder: string;
    regOnlyClosed: string;
    closedSeasonLabel: string;
    permanentBan: string;
    inClosedToday: string;
    openForFishing: string;
    minSizeLabel: string;
    noMinSize: string;
    dailyLimitLabel: string;
    checklistTitle: string;
    checklistSubtitle: string;
    resetChecklistTitle: string;
    reset: string;
    addCheckPlaceholder: string;
    add: string;
    expensesTitle: string;
    expensesSubtitle: string;
    total: string;
    expenseItemLabel: string;
    expenseItemPlaceholder: string;
    expenseCategoryLabel: string;
    expenseAmountPlaceholder: string;
    addingExpense: string;
    addExpense: string;
    noExpensesEmpty: string;
    currencyCode: string;
  };
}

export const TRANSLATIONS: Record<LanguageCode, AppStrings> = {
  sr: {
    appName: 'EuroFishHub',
    nav: {
      prognoza: 'Prognoza',
      vodostaj: 'Vodostaj',
      mape: 'Mape',
      dnevnik: 'Dnevnik',
      dozvola: 'Dozvola',
      newCatch: 'Novi ulov',
      shortCatch: 'Ulov',
      signIn: 'Prijava',
      signOut: 'Odjava',
      accountSyncedTitle: 'Sinhronizovano',
      mainNavLabel: 'Glavna navigacija',
      languageLabel: 'Jezik aplikacije',
    },
    auth: {
      signInPopupFailed: 'Prijava nije uspela. Dozvolite iskačuće prozore (pop-up) i pokušajte ponovo.',
      migratedPrefix: 'Uspešno sinhronizovano',
      migratedSuffix: 'lokalnih zapisa sa vašim nalogom',
      ok: 'U redu',
      offlineBanner: 'Offline režim — mape, dozvola i sačuvani podaci su dostupni.',
      signedOutLocalHint: 'Podaci se trenutno čuvaju lokalno na ovom uređaju. Prijavite se nalogom da ih trajno sinhronizujete.',
      signInWithGoogle: 'Prijavi se nalogom',
      verifSentPrefix: 'Nalog je kreiran. Verifikacioni link je poslat na',
      errNeedSignInAndEmail: 'Prvo potvrdi email adresu ili se prijavi na svoj nalog.',
    },
    pwa: {
      installApp: 'Instaliraj app',
      addToScreen: 'Na ekran',
      iosTitle: 'Instalacija na telefon',
      iosStep1: 'Dodirnite dugme Share (Podeli) na dnu Safarija.',
      iosStep2: 'Izaberite Add to Home Screen da biste imali ikonicu na telefonu.',
      close: 'Zatvori',
    },
    conditions: {
      heroTitle: 'Profesionalna ribolovačka prognoza',
      heroSubtitle: 'Barometarski pritisak, vetar, temperatura vode, mesečeve mene i satna aktivnost ribe za celu Evropu.',
      loadingForecast: 'Učitavanje prognoze...',
      selectStationAria: 'Izaberite reku i mernu stanicu',
      myLocation: 'Moja lokacija',
      locating: 'Lociram...',
      refreshForecastAria: 'Osveži prognozu',
      weatherFallbackNote: 'Prikazani su podaci za reku i mesečeve mene.',
      barometerAndWeather: 'Barometar i vreme',
      barometricPressure: 'Barometarski pritisak',
      wind: 'Vetar',
      humidity: 'Vlažnost',
      cloudCover: 'Oblačnost',
      loadingCurrentWeather: 'Učitavanje trenutnog vremena...',
      waterLevelAndTemp: 'Vodostaj i voda',
      waterTemp: 'Temp. vode',
      clarity: 'Prozirnost',
      waterChartBtn: 'Sve evropske reke i grafikon',
      moonPhase: 'Mesečeva mena',
      illumination: 'Osvetljenost',
      day: 'Dan',
      solunarActivity: 'Solunarna aktivnost',
      majorWindows: 'Glavni periodi',
      hourlyActivityTitle: 'Procena aktivnosti ribe po satima',
      bestWindow: 'Najbolji prozor',
      recommendationsTitle: 'Predlog šta pecati danas',
      recommendationsSubtitlePrefix: 'Izračunato na osnovu temperature vode',
      recommendationsSubtitleSuffix: 'vodostaja, barometra i mesečeve mene.',
      recommendationPrefix: 'Preporuka',
      activity: 'Aktivnost',
      closedSeasonAdviceSuffix: 'Poštujte propise (samo Uhvati i Pusti ili izaberite drugu vrstu).',
      technique: 'Tehnika',
      baitLure: 'Mamac / Varalica',
      bestSpot: 'Gde tražiti',
      minSizeAndLimit: 'Propisana mera i limit',
      minLabel: 'Min',
      multiDayForecast: 'Prognoza za naredne dane',
      openMeteoLive: 'Open-Meteo uživo',
      today: 'Danas',
      tomorrow: 'Sutra',
      gpsUnsupported: 'GPS nije podržan u ovom pregledniku.',
      gpsDenied: 'Nismo dobili dozvolu za GPS lokaciju.',
      myGpsLocation: 'Moja GPS lokacija',
      ratingHigh: 'Visoka',
      ratingModerate: 'Umerena',
      ratingCalm: 'Mirna',
      activityHigh: 'Visoka',
      activityModerate: 'Umerena',
      activityLow: 'Slaba',
      searchCityPlaceholder: 'Grad ili reka u Evropi (npr. Beograd, Passau, Lyon, Szeged)...',
      searchCityBtn: 'Pronađi grad',
      searchCityNoResults: 'Nije pronađen evropski grad za taj upit.',
      cityWord: 'Grad',
      stationWord: 'Stanica',
      dayWordPrefix: 'Dan',
      moonWord: 'Mesec',
      dataSourceWord: 'Izvor',
      waterSourceRhmzLabel: 'Izvor Srbija',
      refreshRhmzBtn: 'Osveži RHMZ Srbija',
      loadingRhmzBtn: 'Učitavam RHMZ...',
      whatToFishForDay: 'Šta pecati',
      selectMoonDayAria: 'Izaberi dan za mesečevu menu',
      moonLabelShort: 'Mena',
    },
    fieldTools: {
      title: 'Alati za obalu i noćni ribolov',
      subtitle: 'Crveni ekran čuva vid u mraku · Tajmer za prezabacivanje hranilice · Brza SOS GPS poruka.',
      nightRedOn: 'Noćni crveni režim: UKLJ.',
      nightRedOff: 'Noćni crveni režim',
      sosBtn: 'SOS / Brza GPS lokacija',
      locating: 'Lociram...',
      timerTitle: 'Tajmer za prezabacivanje i prihranu',
      timeToRecast: 'Vreme za prezabacivanje!',
      pause: 'Pauza',
      start: 'Kreni',
      resetTimerAria: 'Resetuj tajmer',
      gpsUnavailable: 'GPS nije dostupan u ovom pregledniku.',
      searchingGps: 'Tražim tačne GPS koordinate...',
      sosShareTitle: 'Hitna GPS lokacija sa vode',
      sosSent: 'Lokacija poslata.',
      sosCopied: 'GPS koordinate i Google Maps link su kopirani — nalepite ih u SMS ili poruku.',
      sosDenied: 'Dozvolite pristup GPS lokaciji kako biste podelili koordinate.',
    },
    reports: {
      title: 'Izveštaji ribolovaca sa vode',
      subtitle: 'Podelite stanje vode, zamućenost, travu i rad ribe sa kolegama širom Evrope.',
      signInToPost: 'Prijavi se za javnu objavu',
      emptyState: 'Još nema javnih izveštaja sa vode. Budite prvi koji će javiti kakvo je stanje na reci!',
      formTitle: 'Pošalji izveštaj sa obale',
      riverLabel: 'Reka *',
      areaLabel: 'Deonica / Mesto *',
      waterStateLabel: 'Stanje vode',
      messageLabel: 'Kratak izveštaj *',
      riverPlaceholder: 'npr. Tamiš / Dunav / Ebro',
      areaPlaceholder: 'npr. Tomaševac kod mosta',
      messagePlaceholder: 'npr. Voda u blagom porastu, bela riba radi na feeder od 07h...',
      publishing: 'Objavljujem...',
      publishPublic: 'Objavi javni izveštaj',
      saveLocal: 'Sačuvaj izveštaj lokalno',
      deleteAria: 'Obriši izveštaj',
      localAuthor: 'Moj lokalni izveštaj',
      today: 'Danas',
      waterStates: [
        'Bistra · mirna',
        'Blago zamućena · radi riba',
        'Mutna · nosi travu',
        'U porastu · jak tok',
        'Nizak vodostaj',
      ],
    },
    rivers: {
      title: 'Reke Evrope i napredni vodostaj',
      subtitle: 'Sve glavne reke Evrope, 7-dnevni grafikon, uživo pretraga bilo koje evropske reke ili grada i upozorenja na naglu promenu.',
      searchPlaceholder: 'Filtriraj reku, grad ili državu (npr. Dunav, Rajna, Ebro, Váh)...',
      allStationsCount: 'Sve stanice',
      europeSearchTitle: 'Pronađi bilo koju reku ili mesto u Evropi (uživo)',
      europeSearchSubtitle: 'Pretražite bilo koji grad ili rečni sliv u Evropi i preuzmite prognozu i protok vode (Open-Meteo GloFAS).',
      europeSearchPlaceholder: 'Upišite grad ili reku u Evropi (npr. Passau, Győr, Lyon, Zaragoza)...',
      europeSearchBtn: 'Pretraži Evropu',
      europeSearching: 'Tražim...',
      europeNoResults: 'Nije pronađena lokacija u Evropi za taj upit.',
      europeSearchOffline: 'Pretraga novih lokacija u Evropi zahteva internet vezu.',
      useStation: 'Izaberi i prikaži prognozu',
      liveDischargeLabel: 'Protok (GloFAS)',
      fetchLiveHydro: 'Osveži GloFAS protok uživo',
      fetchingHydro: 'Učitavam protok...',
      rapidAlertsTitle: 'Upozorenja o nagloj promeni vodostaja',
      chartTitle: 'Grafikon promene vodostaja',
      last7Days: 'Poslednjih 7 dana',
      current: 'Trenutno',
      alertThreshold: 'Prag upozorenja',
      waterLabel: 'voda',
      nearFloodWarning: 'Visok vodostaj — budite oprezni na obali.',
      rapidDeltaWarningPrefix: 'Nagla promena vodostaja',
      rapidDeltaWarningSuffix: 'u 24h — riba menja dubinu i zaklon.',
      waterLevelCm: 'Vodostaj (cm)',
      change24hCm: 'Promena 24h (cm)',
      waterTempC: 'Temperatura vode (°C)',
      clarityThreshold: 'Prozirnost / Prag alarma (cm)',
      moon7dTitle: 'Mesečeve mene — narednih 7 dana',
      moon7dSubtitle: 'Solunarni periodi najbolje aktivnosti ribe',
      editAria: 'Izmeni uslove',
      customBadge: 'Dodato uživo',
    },
    maps: {
      title: 'Napredne i offline mape',
      subtitle: 'Obeležite svoja mesta širom Evrope, uključite slojeve za rampe, mamce i ribočuvare, i sačuvajte mapu za offline.',
      myGps: 'Moja GPS pozicija',
      saveOfflineZone: 'Sačuvaj zonu za offline',
      downloadingMap: 'Preuzimam mapu...',
      offlineMapCount: 'Offline mapa',
      mySpots: 'Moje pozicije',
      boatRamps: 'Rampe za čamce',
      baitShops: 'Prodavnice mamaca',
      fishWardens: 'Ribočuvarske službe',
      incomingSpotPrefix: 'Prijatelj vam je poslao poziciju',
      incomingSpotSuffix: 'Kliknite Sačuvaj poziciju da je dodate u svoje lokacije.',
      dismiss: 'Odbaci',
      savedSpotsTitle: 'Sačuvane pozicije',
      noSpotsEmpty: 'Dodirnite bilo koju tačku na mapi iznad da obeležite svoje prvo mesto za pecanje.',
      depthLabel: 'Dubina',
      shareFriend: 'Podeli prijatelju',
      poisTitle: 'Tačke od značaja u blizini evropskih reka',
      markSpotTitle: 'Obeleži mesto za pecanje',
      selectedCoords: 'Izabrane koordinate',
      spotNameLabel: 'Naziv pozicije *',
      spotNamePlaceholder: 'npr. Krivina kod vrbe',
      riverLabel: 'Reka / Voda',
      riverPlaceholder: 'npr. Tamiš / Dunav',
      depthInputLabel: 'Dubina (m)',
      categoryLabel: 'Tip mesta',
      notesLabel: 'Beleška (pristup, dno, granje)',
      notesPlaceholder: 'npr. Tvrdo glineno dno na 35 m od obale...',
      savingSpot: 'Čuvam poziciju...',
      saveSpot: 'Sačuvaj poziciju',
      selectedPinPopup: 'Izabrana tačka',
      msgPointSelected: 'Tačka na mapi je odabrana. Upišite naziv i sačuvajte poziciju.',
      msgGpsUnsupported: 'GPS nije podržan u pregledniku.',
      msgSearchingGps: 'Tražim vašu trenutnu GPS poziciju...',
      msgGpsCentered: 'Mapa je centrirana na vašu GPS lokaciju.',
      msgGpsDenied: 'Dozvolite pristup GPS lokaciji u pregledniku.',
      msgCachingStart: 'Preuzimam mapu okoline za rad bez interneta...',
      msgCachingDonePrefix: 'Sačuvano',
      msgCachingDoneSuffix: 'segmenata mape za offline pecanje na ovoj lokaciji.',
      msgCachingError: 'Keširanje mape nije uspelo u ovom pregledniku.',
      msgEnterName: 'Unesite naziv pozicije.',
      msgSpotSaved: 'Pozicija je sačuvana na mapi.',
      msgSpotSaveError: 'Greška pri čuvanju pozicije.',
      msgLinkCopied: 'Link za poziciju je kopiran — pošaljite ga prijatelju!',
      msgCoordsShare: 'Koordinate za deljenje',
      poiKindLabels: {
        rampa: 'Rampa za čamce',
        prodavnica: 'Prodavnica mamaca',
        ribocuvari: 'Ribočuvarska služba',
      },
    },
    catchLog: {
      title: 'Profesionalni ribolovački dnevnik',
      subtitle: 'Napredni dnevnik ulova (slike i video), evidencija opreme i mamaca, i istorija izlazaka.',
      tabCatches: 'Ulovi',
      tabGear: 'Mamci i oprema',
      tabSessions: 'Izlasci',
      tabKnots: 'Čvorovi i sistemi',
      tabTimers: 'Tajmeri',
      totalCatches: 'Ukupno ulova',
      totalWeight: 'Ukupna težina',
      biggestCatch: 'Najveći kapitalac',
      bestCatchesTitle: 'Statistika najboljih ulova',
      speciesBreakdownTitle: 'Učinak po vrstama ribe',
      pcs: 'kom',
      total: 'Ukupno',
      max: 'Max',
      noCatchesTitle: 'Još uvek nema unetih ulova',
      noCatchesSubtitle: 'Dodajte ulov sa fotografijama, videom, težinom, dužinom i GPS koordinatama.',
      addFirstCatch: 'Dodaj prvi ulov',
      photosCount: 'slike',
      baitPrefix: 'Mamac',
      gearPrefix: 'Oprema',
      loggedInBook: 'Zabeleženo u dnevniku',
      baitStatsTitle: 'Statistika uspešnosti mamaca',
      baitStatsEmpty: 'Dodajte mamce ili prihranu i beležite ulove da vidite koji mamac vam donosi najviše ribe.',
      catchesCountWord: 'ulova',
      myGearTitle: 'Moja oprema, mamci i prihrana',
      noGearEmpty: 'Još nemate upisanih štapova, mašinica ni mamaca. Dodajte prvu stavku sa desne strane.',
      addGearCatch: '+1 ulov',
      addGearTitle: 'Dodaj opremu ili mamac',
      categoryLabel: 'Kategorija',
      nameLabel: 'Naziv *',
      namePlaceholder: 'npr. Shimano Ultegra 5500 ili Boila Jagoda',
      specsLabel: 'Specifikacija (dužina, težina bacanja, aroma)',
      specsPlaceholder: 'npr. 3.60m · 120g · najlon 0.28',
      notesLabel: 'Beleška',
      notesPlaceholder: 'npr. Najbolje radi u proleće na reci...',
      saving: 'Čuvam...',
      saveGearBtn: 'Sačuvaj u opremu',
      sessionsTitle: 'Istorija ribolovačkih izlazaka',
      noSessionsEmpty: 'Još nemate zabeleženih izlazaka na vodu. Upišite svoj izlazak sa desne strane.',
      fishWord: 'riba',
      addSessionTitle: 'Zabeleži izlazak na vodu',
      sessionTitleLabel: 'Naziv izlaska *',
      sessionTitlePlaceholder: 'npr. Jutarnji feeder na Dunavu',
      riverLabel: 'Reka *',
      durationLabel: 'Trajanje (sati)',
      fishCountLabel: 'Broj riba',
      totalKgLabel: 'Ukupno (kg)',
      baitLabel: 'Mamac i prihrana',
      baitPlaceholder: 'Kukuruz + med',
      rodReelLabel: 'Štap / Mašinica',
      rodReelPlaceholder: 'Feeder 3.60m',
      sessionNotesLabel: 'Zapažanja sa izlaska',
      sessionNotesPlaceholder: 'Riba radila od 06:30 do 09:00 dok je duvao jugoistočni vetar...',
      savingSession: 'Čuvam izlazak...',
      saveSessionBtn: 'Sačuvaj izlazak',
    },
    addCatch: {
      title: 'Unos ulovljene ribe',
      closeAria: 'Zatvori',
      speciesLabel: 'Vrsta ribe',
      customSpeciesPlaceholder: 'Upišite naziv ribe',
      weightLabel: 'Težina (kg) *',
      lengthLabel: 'Dužina (cm)',
      optionalPlaceholder: 'Opcionalno',
      mediaLabel: 'Fotografije i video ulova',
      addPhotos: 'Dodaj fotografije',
      addVideo: 'Dodaj video',
      videoAdded: 'Video dodat ✓',
      identifyFishBtn: 'Prepoznaj ribu sa slike',
      identifyingFish: 'Prepoznajem vrstu ribe...',
      identifiedPrefix: 'Prepoznato',
      identifyEstimate: 'Procena',
      identifyUncertain: 'Nismo sigurni koja je vrsta na slici — izaberite vrstu iznad.',
      identifyNeedsNet: 'Prepoznavanje sa fotografije zahteva internet vezu.',
      removeVideo: 'Ukloni video',
      baitLabel: 'Mamac / Prihrana',
      baitPlaceholder: 'npr. Boila jagoda 18mm',
      gearLabel: 'Štap / Oprema',
      gearPlaceholder: 'npr. Feeder 3.60m',
      locationLabel: 'Lokacija / Mesto *',
      locationPlaceholder: 'npr. Tamiš, Pančevo',
      notesLabel: 'Beleška',
      notesPlaceholder: 'npr. Dubina 3 m, uzeo u svitanje...',
      cancel: 'Otkaži',
      saveCatch: 'Sačuvaj ulov',
      savingCatch: 'Čuvam...',
      errSpecies: 'Unesite vrstu ribe.',
      errWeight: 'Unesite ispravnu težinu u kilogramima.',
      errLocation: 'Unesite naziv reke ili mesta.',
      errPhotoProcess: 'Nismo uspeli da obradimo izabrane fotografije.',
      errVideoTooBig: 'Video fajl je prevelik (maksimalno 25 MB).',
      errVideoLoad: 'Greška pri učitavanju video zapisa.',
      errSave: 'Greška pri čuvanju ulova. Pokušajte ponovo.',
      gpsUnsupported: 'GPS nije podržan u ovom pregledniku.',
      gpsSearching: 'Tražim koordinate...',
      gpsSaved: 'GPS lokacija sačuvana.',
      gpsDenied: 'Dozvolite pristup lokaciji u pregledniku.',
    },
    knots: {
      title: 'Offline vodič za čvorove i sisteme',
      subtitle: 'Uvek dostupno na vodi bez interneta — najpouzdaniji čvorovi i montaže korak po korak.',
    },
    license: {
      title: 'Dozvole, propisi i priprema',
      subtitle: 'Digitalna dozvola sa QR kodom, kalendar lovostaja i minimalnih mera, ček-lista i troškovnik.',
      tabLicense: 'Dozvola i QR',
      tabRegulations: 'Lovostaj i mere',
      tabPrep: 'Ček-lista i troškovi',
      activeCountWord: 'aktivno',
      savedLicensesTitle: 'Sačuvane dozvole',
      noLicensesTitle: 'Još nemate sačuvanu dozvolu',
      noLicensesSubtitle: 'Slikajte dozvolu kamerom ili upišite podatke sa desne strane da dobijete QR kod i podsetnik.',
      digitalLicenseLabel: 'Digitalna ribolovačka dozvola',
      numPrefix: 'Br.',
      holderLabel: 'Vlasnik',
      validUntilLabel: 'Važi do',
      issuerLabel: 'Izdavalac / Udruženje',
      fishingAreaLabel: 'Ribolovno područje',
      categoryLabel: 'Kategorija',
      qrCaption: 'QR kod za brzu proveru',
      scanOrAddTitle: 'Skeniraj ili dodaj dozvolu',
      scanningText: 'Očitavam podatke sa dozvole...',
      scanBtnText: 'Slikaj dozvolu kamerom / izaberi sliku',
      licNumberLabel: 'Broj dozvole *',
      licNumberPlaceholder: 'npr. RS-2026-14892',
      validUntilInputLabel: 'Važi do (za podsetnik)',
      holderInputLabel: 'Ime i prezime *',
      holderPlaceholder: 'Ime i prezime ribolovca',
      issuerInputLabel: 'Udruženje / Izdavalac',
      issuerPlaceholder: 'npr. Ribolovački savez',
      areaInputLabel: 'Ribolovno područje',
      areaPlaceholder: 'npr. Dunav / Tamiš',
      categoryInputLabel: 'Kategorija',
      defaultCategory: 'Rekreativni ribolov',
      savingLicense: 'Čuvam dozvolu...',
      saveLicense: 'Sačuvaj dozvolu',
      scanSuccess: 'Podaci su automatski očitani sa slike! Proverite ih i kliknite "Sačuvaj dozvolu".',
      scanManualFallback: 'Slika je sačuvana. Proverite ili dopunite podatke sa dozvole ispod.',
      scanOfflineError: 'Slika je sačuvana. Možete ručno upisati podatke sa dozvole.',
      errRequiredFields: 'Unesite broj dozvole i ime i prezime vlasnika.',
      saveSuccess: 'Dozvola je sačuvana sa QR kodom i podsetnikom za isticanje.',
      errSaveLicense: 'Greška pri čuvanju dozvole.',
      expNoDate: 'Datum isteka nije upisan',
      expValidPrefix: 'Važi:',
      expExpiredPrefix: 'Dozvola je istekla pre',
      expExpiredSuffix: 'dana — obnovite dozvolu',
      expSoonPrefix: 'Podsetnik: dozvola ističe za',
      expSoonSuffix: 'dana',
      expActivePrefix: 'Aktivna još',
      expDaysWord: 'dana',
      regTitle: 'Kalendar lovostaja, minimalnih mera i dnevnih limita',
      regSubtitle: 'Podsetnik za rečne vrste — automatski označava vrste koje su danas u lovostaju (proverite i lokalna pravila revira).',
      regSearchPlaceholder: 'Pretraži vrstu...',
      regOnlyClosed: 'Samo u lovostaju danas',
      closedSeasonLabel: 'Lovostaj',
      permanentBan: 'Trajna zabrana',
      inClosedToday: 'U lovostaju danas',
      openForFishing: 'Dozvoljen lov',
      minSizeLabel: 'Minimalna mera',
      noMinSize: 'Nema',
      dailyLimitLabel: 'Dnevni limit',
      checklistTitle: 'Ček-lista pred polazak',
      checklistSubtitle: 'Proverite opremu i dokumente pre nego što krenete na vodu.',
      resetChecklistTitle: 'Odčekiraj sve stavke',
      reset: 'Resetuj',
      addCheckPlaceholder: 'Dodaj novu stavku (npr. Termos kafe)',
      add: 'Dodaj',
      expensesTitle: 'Evidencija troškova ribolova',
      expensesSubtitle: 'Dozvole, mamci, oprema, gorivo (auto i penta), hrana i piće na jednom mestu.',
      total: 'Ukupno',
      expenseItemLabel: 'Stavka *',
      expenseItemPlaceholder: 'npr. Boile i prihrana 3 kg',
      expenseCategoryLabel: 'Kategorija',
      expenseAmountPlaceholder: 'Iznos (npr. 1800)',
      addingExpense: 'Dodajem...',
      addExpense: 'Dodaj trošak',
      noExpensesEmpty: 'Još niste upisali troškove za ovu sezonu.',
      currencyCode: 'RSD',
    },
  },
  en: {
    appName: 'EuroFishHub',
    nav: {
      prognoza: 'Forecast',
      vodostaj: 'Rivers',
      mape: 'Maps',
      dnevnik: 'Logbook',
      dozvola: 'License',
      newCatch: 'New Catch',
      shortCatch: 'Catch',
      signIn: 'Sign in',
      signOut: 'Sign out',
      accountSyncedTitle: 'Synced',
      mainNavLabel: 'Main navigation',
      languageLabel: 'App language',
    },
    auth: {
      signInPopupFailed: 'Sign-in failed. Allow browser pop-ups and try again.',
      migratedPrefix: 'Successfully synced',
      migratedSuffix: 'local records with your account',
      ok: 'OK',
      offlineBanner: 'Offline mode — maps, license, and saved records remain available.',
      signedOutLocalHint: 'Data is currently stored locally on this device. Sign in to sync across devices.',
      signInWithGoogle: 'Sign in with account',
      verifSentPrefix: 'Account created. A verification link was sent to',
      errNeedSignInAndEmail: 'Confirm your email address or sign in with your account.',
    },
    pwa: {
      installApp: 'Install App',
      addToScreen: 'Add App',
      iosTitle: 'Install on Phone',
      iosStep1: 'Tap the Share button at the bottom of Safari.',
      iosStep2: 'Choose Add to Home Screen to place the app icon on your phone.',
      close: 'Close',
    },
    conditions: {
      heroTitle: 'Pro Fishing & Solunar Forecast',
      heroSubtitle: 'Barometric pressure, wind, water temperature, moon phases, and hourly fish activity across Europe.',
      loadingForecast: 'Loading forecast...',
      selectStationAria: 'Select river and monitoring station',
      myLocation: 'My Location',
      locating: 'Locating...',
      refreshForecastAria: 'Refresh forecast',
      weatherFallbackNote: 'Showing river data and moon phases.',
      barometerAndWeather: 'Barometer & Weather',
      barometricPressure: 'Barometric pressure',
      wind: 'Wind',
      humidity: 'Humidity',
      cloudCover: 'Cloud cover',
      loadingCurrentWeather: 'Loading live weather...',
      waterLevelAndTemp: 'Water Level & Temp',
      waterTemp: 'Water temp',
      clarity: 'Clarity',
      waterChartBtn: 'All European Rivers & Chart',
      moonPhase: 'Moon Phase',
      illumination: 'Illumination',
      day: 'Day',
      solunarActivity: 'Solunar rating',
      majorWindows: 'Major windows',
      hourlyActivityTitle: 'Hourly Fish Activity Forecast',
      bestWindow: 'Peak window',
      recommendationsTitle: 'What to Fish Today',
      recommendationsSubtitlePrefix: 'Calculated from water temperature',
      recommendationsSubtitleSuffix: 'water level, barometric trend, and moon phase.',
      recommendationPrefix: 'Pick',
      activity: 'Activity',
      closedSeasonAdviceSuffix: 'Check local closed-season rules (Catch & Release only or pick another species).',
      technique: 'Technique',
      baitLure: 'Bait / Lure',
      bestSpot: 'Where to look',
      minSizeAndLimit: 'Min size & daily limit',
      minLabel: 'Min',
      multiDayForecast: 'Multi-day Weather Outlook',
      openMeteoLive: 'Open-Meteo Live',
      today: 'Today',
      tomorrow: 'Tomorrow',
      gpsUnsupported: 'GPS is not supported in this browser.',
      gpsDenied: 'Location permission was denied.',
      myGpsLocation: 'My GPS Location',
      ratingHigh: 'High',
      ratingModerate: 'Moderate',
      ratingCalm: 'Calm',
      activityHigh: 'High',
      activityModerate: 'Moderate',
      activityLow: 'Low',
      searchCityPlaceholder: 'European city or river (e.g. Belgrade, Passau, Lyon, Szeged)...',
      searchCityBtn: 'Find city',
      searchCityNoResults: 'No European city found for that query.',
      cityWord: 'City',
      stationWord: 'Station',
      dayWordPrefix: 'Day',
      moonWord: 'Moon',
      dataSourceWord: 'Source',
      waterSourceRhmzLabel: 'Source Serbia',
      refreshRhmzBtn: 'Refresh RHMZ Serbia',
      loadingRhmzBtn: 'Loading RHMZ...',
      whatToFishForDay: 'What to fish',
      selectMoonDayAria: 'Select moon day',
      moonLabelShort: 'Moon',
    },
    fieldTools: {
      title: 'Bankside & Night Fishing Tools',
      subtitle: 'Red night screen preserves night vision · Feeder recast timer · Quick SOS GPS coordinates.',
      nightRedOn: 'Night Red Mode: ON',
      nightRedOff: 'Night Red Mode',
      sosBtn: 'SOS / Quick GPS',
      locating: 'Locating...',
      timerTitle: 'Feeder & Spod Recast Timer',
      timeToRecast: 'Time to recast!',
      pause: 'Pause',
      start: 'Start',
      resetTimerAria: 'Reset timer',
      gpsUnavailable: 'GPS is not available in this browser.',
      searchingGps: 'Acquiring exact GPS coordinates...',
      sosShareTitle: 'Emergency GPS location from the water',
      sosSent: 'Location shared.',
      sosCopied: 'GPS coordinates and Google Maps link copied — paste into SMS or messaging.',
      sosDenied: 'Please allow GPS location access to share your coordinates.',
    },
    reports: {
      title: 'Angler Reports from the Water',
      subtitle: 'Share water level, clarity, weed conditions, and bite activity across European rivers.',
      signInToPost: 'Sign in to post publicly',
      emptyState: 'No public water reports yet. Be the first to share river conditions!',
      formTitle: 'Send a Bankside Report',
      riverLabel: 'River *',
      areaLabel: 'Stretch / Spot *',
      waterStateLabel: 'Water state',
      messageLabel: 'Short report *',
      riverPlaceholder: 'e.g. Danube / Rhine / Ebro',
      areaPlaceholder: 'e.g. Downstream weir',
      messagePlaceholder: 'e.g. Slight rise, bream & carp biting on feeder since 07:00...',
      publishing: 'Publishing...',
      publishPublic: 'Publish Public Report',
      saveLocal: 'Save Report Locally',
      deleteAria: 'Delete report',
      localAuthor: 'My local report',
      today: 'Today',
      waterStates: [
        'Clear · calm',
        'Slightly turbid · fish active',
        'Murky · floating debris',
        'Rising · strong current',
        'Low water level',
      ],
    },
    rivers: {
      title: 'European Rivers & Water Levels',
      subtitle: 'Major rivers across all of Europe, 7-day trend charts, live lookup for any European river or town, and rapid change alerts.',
      searchPlaceholder: 'Filter river, city, or country (e.g. Danube, Rhine, Ebro, Váh)...',
      allStationsCount: 'All stations',
      europeSearchTitle: 'Find Any River or Town in Europe (Live)',
      europeSearchSubtitle: 'Search any town or river basin in Europe to fetch live weather and GloFAS river discharge.',
      europeSearchPlaceholder: 'Enter European town or river (e.g. Passau, Győr, Lyon, Zaragoza)...',
      europeSearchBtn: 'Search Europe',
      europeSearching: 'Searching...',
      europeNoResults: 'No European location found for that search.',
      europeSearchOffline: 'Searching new European locations requires an internet connection.',
      useStation: 'Select & View Forecast',
      liveDischargeLabel: 'Discharge (GloFAS)',
      fetchLiveHydro: 'Refresh Live GloFAS Discharge',
      fetchingHydro: 'Loading discharge...',
      rapidAlertsTitle: 'Rapid Water Level Change Alerts',
      chartTitle: 'Water Level Trend Chart',
      last7Days: 'Last 7 days',
      current: 'Current',
      alertThreshold: 'Alert threshold',
      waterLabel: 'water',
      nearFloodWarning: 'High water stage — stay cautious on the bank.',
      rapidDeltaWarningPrefix: 'Rapid water shift',
      rapidDeltaWarningSuffix: 'in 24h — fish reposition to sheltered depths.',
      waterLevelCm: 'Water level (cm)',
      change24hCm: '24h change (cm)',
      waterTempC: 'Water temp (°C)',
      clarityThreshold: 'Clarity / Alert threshold (cm)',
      moon7dTitle: 'Moon Phases — Next 7 Days',
      moon7dSubtitle: 'Solunar feeding windows',
      editAria: 'Edit conditions',
      customBadge: 'Added live',
    },
    maps: {
      title: 'Advanced & Offline Maps',
      subtitle: 'Mark your spots across Europe, toggle boat ramps, bait shops, and wardens, and cache tiles for offline use.',
      myGps: 'My GPS Position',
      saveOfflineZone: 'Save Area Offline',
      downloadingMap: 'Caching tiles...',
      offlineMapCount: 'Offline map',
      mySpots: 'My Spots',
      boatRamps: 'Boat Ramps',
      baitShops: 'Bait Shops',
      fishWardens: 'Fishery Wardens',
      incomingSpotPrefix: 'A friend shared the spot',
      incomingSpotSuffix: 'Click Save Spot to add it to your saved locations.',
      dismiss: 'Dismiss',
      savedSpotsTitle: 'Saved Fishing Spots',
      noSpotsEmpty: 'Tap anywhere on the map above to mark your first fishing spot.',
      depthLabel: 'Depth',
      shareFriend: 'Share with Friend',
      poisTitle: 'Points of Interest Along European Rivers',
      markSpotTitle: 'Mark a Fishing Spot',
      selectedCoords: 'Selected coordinates',
      spotNameLabel: 'Spot Name *',
      spotNamePlaceholder: 'e.g. Willow bend swim',
      riverLabel: 'River / Water',
      riverPlaceholder: 'e.g. Danube / Rhine',
      depthInputLabel: 'Depth (m)',
      categoryLabel: 'Spot type',
      notesLabel: 'Notes (access, bottom, snags)',
      notesPlaceholder: 'e.g. Hard gravel bar at 35 m...',
      savingSpot: 'Saving spot...',
      saveSpot: 'Save Spot',
      selectedPinPopup: 'Selected point',
      msgPointSelected: 'Point selected on map. Enter a name and save your spot.',
      msgGpsUnsupported: 'GPS is not supported in this browser.',
      msgSearchingGps: 'Finding your current GPS position...',
      msgGpsCentered: 'Map centered on your GPS location.',
      msgGpsDenied: 'Please allow location access in your browser.',
      msgCachingStart: 'Downloading map tiles for offline bankside use...',
      msgCachingDonePrefix: 'Saved',
      msgCachingDoneSuffix: 'map tiles for offline fishing here.',
      msgCachingError: 'Map tile caching is unavailable in this browser.',
      msgEnterName: 'Please enter a spot name.',
      msgSpotSaved: 'Spot saved on the map.',
      msgSpotSaveError: 'Failed to save spot.',
      msgLinkCopied: 'Spot link copied — send it to a friend!',
      msgCoordsShare: 'Coordinates to share',
      poiKindLabels: {
        rampa: 'Boat Ramp',
        prodavnica: 'Bait & Tackle Shop',
        ribocuvari: 'Fishery Warden Office',
      },
    },
    catchLog: {
      title: 'Pro Angler Logbook',
      subtitle: 'Unlimited catch photos & video, rod/bait inventory, and trip session history.',
      tabCatches: 'Catches',
      tabGear: 'Baits & Gear',
      tabSessions: 'Trips',
      tabKnots: 'Knots & Rigs',
      tabTimers: 'Timers',
      totalCatches: 'Total catches',
      totalWeight: 'Total weight',
      biggestCatch: 'Personal best',
      bestCatchesTitle: 'Top Trophy Catches',
      speciesBreakdownTitle: 'Stats by Species',
      pcs: 'fish',
      total: 'Total',
      max: 'Max',
      noCatchesTitle: 'No catches logged yet',
      noCatchesSubtitle: 'Log a catch with photos, video, weight, length, and GPS coordinates.',
      addFirstCatch: 'Log First Catch',
      photosCount: 'photos',
      baitPrefix: 'Bait',
      gearPrefix: 'Gear',
      loggedInBook: 'Logged in diary',
      baitStatsTitle: 'Bait Success Rate',
      baitStatsEmpty: 'Add baits or groundbait and log catches to see what produces the most fish.',
      catchesCountWord: 'catches',
      myGearTitle: 'My Rods, Reels & Baits',
      noGearEmpty: 'No rods, reels, or baits added yet. Add your first item on the right.',
      addGearCatch: '+1 catch',
      addGearTitle: 'Add Gear or Bait',
      categoryLabel: 'Category',
      nameLabel: 'Name *',
      namePlaceholder: 'e.g. Shimano Ultegra 5500 or Strawberry Boilie',
      specsLabel: 'Specs (length, test curve, flavor)',
      specsPlaceholder: 'e.g. 3.60m · 120g · 0.28mm mono',
      notesLabel: 'Notes',
      notesPlaceholder: 'e.g. Great in spring flows...',
      saving: 'Saving...',
      saveGearBtn: 'Save to Gear',
      sessionsTitle: 'Fishing Trip History',
      noSessionsEmpty: 'No trips logged yet. Record your session on the right.',
      fishWord: 'fish',
      addSessionTitle: 'Log Fishing Trip',
      sessionTitleLabel: 'Trip title *',
      sessionTitlePlaceholder: 'e.g. Morning feeder session on the Danube',
      riverLabel: 'River *',
      durationLabel: 'Duration (hrs)',
      fishCountLabel: 'Fish count',
      totalKgLabel: 'Total (kg)',
      baitLabel: 'Bait & groundbait',
      baitPlaceholder: 'Sweetcorn + honey',
      rodReelLabel: 'Rod / Reel',
      rodReelPlaceholder: 'Feeder 3.60m',
      sessionNotesLabel: 'Session notes',
      sessionNotesPlaceholder: 'Active bites from 06:30 to 09:00 during SE breeze...',
      savingSession: 'Saving trip...',
      saveSessionBtn: 'Save Trip',
    },
    addCatch: {
      title: 'Log a Caught Fish',
      closeAria: 'Close',
      speciesLabel: 'Fish species',
      customSpeciesPlaceholder: 'Enter fish species',
      weightLabel: 'Weight (kg) *',
      lengthLabel: 'Length (cm)',
      optionalPlaceholder: 'Optional',
      mediaLabel: 'Catch photos & video',
      addPhotos: 'Add photos',
      addVideo: 'Add video',
      videoAdded: 'Video added ✓',
      identifyFishBtn: 'Identify Fish from Photo',
      identifyingFish: 'Identifying species...',
      identifiedPrefix: 'Identified',
      identifyEstimate: 'Estimate',
      identifyUncertain: 'Could not identify clearly — pick the species above.',
      identifyNeedsNet: 'Photo identification requires an internet connection.',
      removeVideo: 'Remove video',
      baitLabel: 'Bait / Groundbait',
      baitPlaceholder: 'e.g. 18mm Strawberry boilie',
      gearLabel: 'Rod / Tackle',
      gearPlaceholder: 'e.g. Feeder 3.60m',
      locationLabel: 'Location / Water *',
      locationPlaceholder: 'e.g. Danube, Vienna',
      notesLabel: 'Notes',
      notesPlaceholder: 'e.g. Depth 3 m, struck at dawn...',
      cancel: 'Cancel',
      saveCatch: 'Save Catch',
      savingCatch: 'Saving...',
      errSpecies: 'Please enter a fish species.',
      errWeight: 'Please enter a valid weight in kg.',
      errLocation: 'Please enter the river or location name.',
      errPhotoProcess: 'Could not process selected photos.',
      errVideoTooBig: 'Video file is too large (max 25 MB).',
      errVideoLoad: 'Failed to load video file.',
      errSave: 'Failed to save catch. Try again.',
      gpsUnsupported: 'GPS is not supported in this browser.',
      gpsSearching: 'Acquiring coordinates...',
      gpsSaved: 'GPS location saved.',
      gpsDenied: 'Please allow location access in your browser.',
    },
    knots: {
      title: 'Offline Knots & Rigs Guide',
      subtitle: 'Always available on the bank without internet — proven knots & rigs step by step.',
    },
    license: {
      title: 'Licenses, Regulations & Prep',
      subtitle: 'Digital license with QR code, closed-season & size limits calendar, checklist, and expenses.',
      tabLicense: 'License & QR',
      tabRegulations: 'Seasons & Sizes',
      tabPrep: 'Checklist & Costs',
      activeCountWord: 'active',
      savedLicensesTitle: 'Saved Licenses',
      noLicensesTitle: 'No saved license yet',
      noLicensesSubtitle: 'Snap a photo of your license or fill the form on the right for a QR code and renewal alert.',
      digitalLicenseLabel: 'Digital Fishing License',
      numPrefix: 'No.',
      holderLabel: 'Holder',
      validUntilLabel: 'Valid until',
      issuerLabel: 'Issuer / Club',
      fishingAreaLabel: 'Fishing area',
      categoryLabel: 'Category',
      qrCaption: 'QR code for quick check',
      scanOrAddTitle: 'Scan or Add License',
      scanningText: 'Reading license details...',
      scanBtnText: 'Take Photo / Choose License Image',
      licNumberLabel: 'License number *',
      licNumberPlaceholder: 'e.g. EU-2026-14892',
      validUntilInputLabel: 'Valid until (for alert)',
      holderInputLabel: 'Full name *',
      holderPlaceholder: 'Angler full name',
      issuerInputLabel: 'Federation / Issuer',
      issuerPlaceholder: 'e.g. Regional Fishing Association',
      areaInputLabel: 'Fishing area',
      areaPlaceholder: 'e.g. Danube / Rhine / Local waters',
      categoryInputLabel: 'Category',
      defaultCategory: 'Recreational fishing',
      savingLicense: 'Saving license...',
      saveLicense: 'Save License',
      scanSuccess: 'License fields extracted! Review them and click "Save License".',
      scanManualFallback: 'Image saved. Review or complete the license fields below.',
      scanOfflineError: 'Image saved. You can enter the license fields manually.',
      errRequiredFields: 'Enter both the license number and holder full name.',
      saveSuccess: 'License saved with QR code and expiry reminder.',
      errSaveLicense: 'Failed to save license.',
      expNoDate: 'Expiry date not set',
      expValidPrefix: 'Valid:',
      expExpiredPrefix: 'License expired',
      expExpiredSuffix: 'days ago — renew license',
      expSoonPrefix: 'Reminder: expires in',
      expSoonSuffix: 'days',
      expActivePrefix: 'Active for',
      expDaysWord: 'days',
      regTitle: 'Closed Seasons, Minimum Sizes & Daily Limits',
      regSubtitle: 'Reference guide for European freshwater species (always verify local club & country rules).',
      regSearchPlaceholder: 'Search species...',
      regOnlyClosed: 'In closed season today',
      closedSeasonLabel: 'Closed season',
      permanentBan: 'Year-round protection',
      inClosedToday: 'Closed today',
      openForFishing: 'Open season',
      minSizeLabel: 'Minimum size',
      noMinSize: 'None',
      dailyLimitLabel: 'Daily limit',
      checklistTitle: 'Pre-Trip Checklist',
      checklistSubtitle: 'Verify gear and documents before heading to the river.',
      resetChecklistTitle: 'Uncheck all items',
      reset: 'Reset',
      addCheckPlaceholder: 'Add checklist item (e.g. Thermos)',
      add: 'Add',
      expensesTitle: 'Fishing Expense Tracker',
      expensesSubtitle: 'Permits, bait, gear, car & outboard fuel, food, and drinks in one place.',
      total: 'Total',
      expenseItemLabel: 'Item *',
      expenseItemPlaceholder: 'e.g. Boilies & groundbait 3 kg',
      expenseCategoryLabel: 'Category',
      expenseAmountPlaceholder: 'Amount',
      addingExpense: 'Adding...',
      addExpense: 'Add Expense',
      noExpensesEmpty: 'No expenses logged yet this season.',
      currencyCode: 'EUR / RSD',
    },
  },
  de: {
    appName: 'EuroFishHub',
    nav: {
      prognoza: 'Vorhersage',
      vodostaj: 'Pegelstände',
      mape: 'Karten',
      dnevnik: 'Fangbuch',
      dozvola: 'Schein',
      newCatch: 'Neuer Fang',
      shortCatch: 'Fang',
      signIn: 'Anmelden',
      signOut: 'Abmelden',
      accountSyncedTitle: 'Synchronisiert',
      mainNavLabel: 'Hauptnavigation',
      languageLabel: 'App-Sprache',
    },
    auth: {
      signInPopupFailed: 'Anmeldung fehlgeschlagen. Bitte Pop-ups erlauben und erneut versuchen.',
      migratedPrefix: 'Erfolgreich synchronisiert:',
      migratedSuffix: 'lokale Einträge mit Ihrem Konto',
      ok: 'OK',
      offlineBanner: 'Offline-Modus — Karten, Angelschein und gespeicherte Daten verfügbar.',
      signedOutLocalHint: 'Daten werden lokal gespeichert. Melden Sie sich mit Ihrem Konto für Cloud-Synchronisation an.',
      signInWithGoogle: 'Mit Konto anmelden',
      verifSentPrefix: 'Konto erstellt. Bestätigungslink gesendet an',
      errNeedSignInAndEmail: 'Bitte E-Mail bestätigen oder mit Ihrem Konto anmelden.',
    },
    pwa: {
      installApp: 'App installieren',
      addToScreen: 'Zum Startbildschirm',
      iosTitle: 'Auf Smartphone installieren',
      iosStep1: 'Tippen Sie unten in Safari auf Teilen.',
      iosStep2: 'Wählen Sie Zum Home-Bildschirm für schnellen Zugriff.',
      close: 'Schließen',
    },
    conditions: {
      heroTitle: 'Profi-Angelwetter & Beißzeit',
      heroSubtitle: 'Luftdruck, Wind, Wassertemperatur, Mondphasen und stündliche Fischaktivität für ganz Europa.',
      loadingForecast: 'Vorhersage wird geladen...',
      selectStationAria: 'Fluss und Messstation wählen',
      myLocation: 'Mein Standort',
      locating: 'Suche...',
      refreshForecastAria: 'Vorhersage aktualisieren',
      weatherFallbackNote: 'Flussdaten und Mondphasen werden angezeigt.',
      barometerAndWeather: 'Barometer & Wetter',
      barometricPressure: 'Luftdruck',
      wind: 'Wind',
      humidity: 'Luftfeuchtigkeit',
      cloudCover: 'Bewölkung',
      loadingCurrentWeather: 'Aktuelles Wetter wird geladen...',
      waterLevelAndTemp: 'Wasserstand & Temp.',
      waterTemp: 'Wassertemp.',
      clarity: 'Sichttiefe',
      waterChartBtn: 'Alle europäischen Flüsse & Pegel',
      moonPhase: 'Mondphase',
      illumination: 'Beleuchtung',
      day: 'Tag',
      solunarActivity: 'Solunar-Aktivität',
      majorWindows: 'Hauptbeißzeiten',
      hourlyActivityTitle: 'Stündliche Fischaktivität',
      bestWindow: 'Beste Zeit',
      recommendationsTitle: 'Fangempfehlung für heute',
      recommendationsSubtitlePrefix: 'Berechnet aus Wassertemperatur',
      recommendationsSubtitleSuffix: 'Pegelstand, Luftdruck und Mondphase.',
      recommendationPrefix: 'Tipp',
      activity: 'Aktivität',
      closedSeasonAdviceSuffix: 'Schonzeiten beachten (nur Catch & Release oder andere Art wählen).',
      technique: 'Methode',
      baitLure: 'Köder',
      bestSpot: 'Standort',
      minSizeAndLimit: 'Mindestmaß & Limit',
      minLabel: 'Min',
      multiDayForecast: 'Mehrtages-Vorhersage',
      openMeteoLive: 'Open-Meteo Live',
      today: 'Heute',
      tomorrow: 'Morgen',
      gpsUnsupported: 'GPS wird in diesem Browser nicht unterstützt.',
      gpsDenied: 'Standortberechtigung verweigert.',
      myGpsLocation: 'Mein GPS-Standort',
      ratingHigh: 'Hoch',
      ratingModerate: 'Mittel',
      ratingCalm: 'Ruhig',
      activityHigh: 'Hoch',
      activityModerate: 'Mittel',
      activityLow: 'Gering',
      searchCityPlaceholder: 'Stadt oder Fluss in Europa (z.B. Passau, Wien, Lyon, Belgrad)...',
      searchCityBtn: 'Stadt suchen',
      searchCityNoResults: 'Keine europäische Stadt gefunden.',
      cityWord: 'Stadt',
      stationWord: 'Station',
      dayWordPrefix: 'Tag',
      moonWord: 'Mond',
      dataSourceWord: 'Quelle',
      waterSourceRhmzLabel: 'Quelle Serbien',
      refreshRhmzBtn: 'RHMZ Serbien laden',
      loadingRhmzBtn: 'Lade RHMZ...',
      whatToFishForDay: 'Zielfische',
      selectMoonDayAria: 'Mondtag wählen',
      moonLabelShort: 'Mond',
    },
    fieldTools: {
      title: 'Ufer- & Nachtangel-Werkzeuge',
      subtitle: 'Rotlicht schützt die Nachtsicht · Futterkorb-Timer · Schnelle SOS-GPS-Koordinaten.',
      nightRedOn: 'Nacht-Rotlicht: AN',
      nightRedOff: 'Nacht-Rotlicht',
      sosBtn: 'SOS / GPS senden',
      locating: 'Suche...',
      timerTitle: 'Auswurf- & Futtertimer',
      timeToRecast: 'Zeit zum Auswerfen!',
      pause: 'Pause',
      start: 'Start',
      resetTimerAria: 'Timer zurücksetzen',
      gpsUnavailable: 'GPS nicht verfügbar.',
      searchingGps: 'Ermittle genaue GPS-Koordinaten...',
      sosShareTitle: 'Notfall-GPS-Position vom Gewässer',
      sosSent: 'Standort gesendet.',
      sosCopied: 'GPS-Koordinaten & Google Maps Link kopiert.',
      sosDenied: 'Bitte GPS-Zugriff zum Teilen erlauben.',
    },
    reports: {
      title: 'Fang- & Gewässermeldungen',
      subtitle: 'Teilen Sie Wasserstand, Trübung, Kraut und Beißverhalten mit Anglern in Europa.',
      signInToPost: 'Anmelden für öffentliche Meldung',
      emptyState: 'Noch keine Meldungen. Teilen Sie als Erster den Zustand am Wasser!',
      formTitle: 'Gewässermeldung senden',
      riverLabel: 'Fluss *',
      areaLabel: 'Strecke / Platz *',
      waterStateLabel: 'Wasserzustand',
      messageLabel: 'Kurzbericht *',
      riverPlaceholder: 'z.B. Rhein / Donau / Elbe',
      areaPlaceholder: 'z.B. Unterhalb der Buhne',
      messagePlaceholder: 'z.B. Pegel leicht steigend, Zander beißt in der Dämmerung...',
      publishing: 'Sende...',
      publishPublic: 'Öffentlich melden',
      saveLocal: 'Lokal speichern',
      deleteAria: 'Meldung löschen',
      localAuthor: 'Meine lokale Meldung',
      today: 'Heute',
      waterStates: [
        'Klar · ruhig',
        'Leicht trüb · Fische beißen',
        'Trüb · Treibgut',
        'Steigend · starke Strömung',
        'Niedrigwasser',
      ],
    },
    rivers: {
      title: 'Europäische Flüsse & Pegelstände',
      subtitle: 'Wichtige Flüsse in ganz Europa, 7-Tage-Verlauf, Live-Suche für jeden europäischen Fluss/Ort und Pegelwarnungen.',
      searchPlaceholder: 'Fluss, Stadt oder Land filtern (z.B. Donau, Rhein, Elbe, Ebro)...',
      allStationsCount: 'Alle Stationen',
      europeSearchTitle: 'Jeden Fluss oder Ort in Europa live suchen',
      europeSearchSubtitle: 'Suchen Sie einen Ort oder Fluss in Europa für Live-Wetter und GloFAS-Abflussdaten.',
      europeSearchPlaceholder: 'Stadt oder Fluss in Europa (z.B. Passau, Köln, Lyon, Győr)...',
      europeSearchBtn: 'Europa durchsuchen',
      europeSearching: 'Suche...',
      europeNoResults: 'Kein passender Ort in Europa gefunden.',
      europeSearchOffline: 'Für die Ortssuche ist eine Internetverbindung nötig.',
      useStation: 'Auswählen & Vorhersage öffnen',
      liveDischargeLabel: 'Abfluss (GloFAS)',
      fetchLiveHydro: 'Live-Abfluss aktualisieren',
      fetchingHydro: 'Lade Abfluss...',
      rapidAlertsTitle: 'Warnungen bei schneller Pegeländerung',
      chartTitle: 'Pegelverlauf',
      last7Days: 'Letzte 7 Tage',
      current: 'Aktuell',
      alertThreshold: 'Warnschwelle',
      waterLabel: 'Wasser',
      nearFloodWarning: 'Hochwasserstand — Vorsicht am Ufer.',
      rapidDeltaWarningPrefix: 'Schnelle Pegeländerung',
      rapidDeltaWarningSuffix: 'in 24h — Fische wechseln die Tiefe.',
      waterLevelCm: 'Pegelstand (cm)',
      change24hCm: '24h-Änderung (cm)',
      waterTempC: 'Wassertemp. (°C)',
      clarityThreshold: 'Sichttiefe / Warnschwelle (cm)',
      moon7dTitle: 'Mondphasen — Nächste 7 Tage',
      moon7dSubtitle: 'Solunar-Beißzeiten',
      editAria: 'Werte bearbeiten',
      customBadge: 'Live hinzugefügt',
    },
    maps: {
      title: 'Profi- & Offline-Karten',
      subtitle: 'Angelplätze in ganz Europa markieren, Slipanlagen, Angelläden & Kontrolleure einblenden und offline speichern.',
      myGps: 'Meine GPS-Position',
      saveOfflineZone: 'Bereich offline speichern',
      downloadingMap: 'Lade Karten...',
      offlineMapCount: 'Offline-Karte',
      mySpots: 'Meine Plätze',
      boatRamps: 'Slipanlagen',
      baitShops: 'Angelläden',
      fishWardens: 'Fischereiaufsicht',
      incomingSpotPrefix: 'Ein Freund hat den Platz geteilt:',
      incomingSpotSuffix: 'Klicken Sie auf Platz speichern, um ihn hinzuzufügen.',
      dismiss: 'Verwerfen',
      savedSpotsTitle: 'Gespeicherte Angelplätze',
      noSpotsEmpty: 'Tippen Sie auf die Karte oben, um Ihren ersten Angelplatz zu markieren.',
      depthLabel: 'Tiefe',
      shareFriend: 'Mit Freund teilen',
      poisTitle: 'Wichtige Punkte an europäischen Flüssen',
      markSpotTitle: 'Angelplatz markieren',
      selectedCoords: 'Gewählte Koordinaten',
      spotNameLabel: 'Platzname *',
      spotNamePlaceholder: 'z.B. Buhne an der Weide',
      riverLabel: 'Fluss / Gewässer',
      riverPlaceholder: 'z.B. Rhein / Donau',
      depthInputLabel: 'Tiefe (m)',
      categoryLabel: 'Platztyp',
      notesLabel: 'Notizen (Zugang, Grund, Hindernisse)',
      notesPlaceholder: 'z.B. Feste Kiesbank in 35 m Entfernung...',
      savingSpot: 'Speichere Platz...',
      saveSpot: 'Platz speichern',
      selectedPinPopup: 'Gewählter Punkt',
      msgPointSelected: 'Punkt auf Karte gewählt. Namen eingeben und speichern.',
      msgGpsUnsupported: 'GPS wird nicht unterstützt.',
      msgSearchingGps: 'Ermittle GPS-Position...',
      msgGpsCentered: 'Karte auf GPS-Position zentriert.',
      msgGpsDenied: 'Bitte Standortzugriff erlauben.',
      msgCachingStart: 'Speichere Kartenkacheln für Offline-Nutzung...',
      msgCachingDonePrefix: 'Gespeichert:',
      msgCachingDoneSuffix: 'Kartenabschnitte für Offline-Betrieb.',
      msgCachingError: 'Offline-Karten-Caching wird nicht unterstützt.',
      msgEnterName: 'Bitte Platznamen eingeben.',
      msgSpotSaved: 'Angelplatz gespeichert.',
      msgSpotSaveError: 'Fehler beim Speichern.',
      msgLinkCopied: 'Link kopiert — an Freunde senden!',
      msgCoordsShare: 'Koordinaten zum Teilen',
      poiKindLabels: {
        rampa: 'Slipanlage',
        prodavnica: 'Angelladen',
        ribocuvari: 'Fischereiaufsicht',
      },
    },
    catchLog: {
      title: 'Profi-Fangbuch & Taktik',
      subtitle: 'Unbegrenzte Fotos & Videos, Ruten-/Köderbestand und Angeltouren-Historie.',
      tabCatches: 'Fänge',
      tabGear: 'Köder & Gerät',
      tabSessions: 'Touren',
      tabKnots: 'Knoten & Rigs',
      tabTimers: 'Timer',
      totalCatches: 'Gesamtfänge',
      totalWeight: 'Gesamtgewicht',
      biggestCatch: 'Größter Fang',
      bestCatchesTitle: 'Top-Trophäen',
      speciesBreakdownTitle: 'Statistik nach Fischart',
      pcs: 'Stk.',
      total: 'Gesamt',
      max: 'Max',
      noCatchesTitle: 'Noch keine Fänge eingetragen',
      noCatchesSubtitle: 'Tragen Sie Ihren Fang mit Fotos, Video, Gewicht, Länge und GPS ein.',
      addFirstCatch: 'Ersten Fang eintragen',
      photosCount: 'Fotos',
      baitPrefix: 'Köder',
      gearPrefix: 'Gerät',
      loggedInBook: 'Im Fangbuch erfasst',
      baitStatsTitle: 'Köder-Erfolgsstatistik',
      baitStatsEmpty: 'Fügen Sie Köder hinzu und erfassen Sie Fänge für die Auswertung.',
      catchesCountWord: 'Fänge',
      myGearTitle: 'Meine Ruten, Rollen & Köder',
      noGearEmpty: 'Noch keine Ausrüstung eingetragen. Rechts ersten Eintrag hinzufügen.',
      addGearCatch: '+1 Fang',
      addGearTitle: 'Gerät oder Köder hinzufügen',
      categoryLabel: 'Kategorie',
      nameLabel: 'Bezeichnung *',
      namePlaceholder: 'z.B. Shimano Ultegra oder Boilie Erdbeere',
      specsLabel: 'Daten (Länge, Wurfgewicht, Aroma)',
      specsPlaceholder: 'z.B. 3,60 m · 120 g · 0,28 mm',
      notesLabel: 'Notiz',
      notesPlaceholder: 'z.B. Läuft am besten im Frühjahr...',
      saving: 'Speichere...',
      saveGearBtn: 'Zur Ausrüstung speichern',
      sessionsTitle: 'Verlauf der Angeltouren',
      noSessionsEmpty: 'Noch keine Touren erfasst. Rechts neuen Ausflug eintragen.',
      fishWord: 'Fische',
      addSessionTitle: 'Angeltour erfassen',
      sessionTitleLabel: 'Tourname *',
      sessionTitlePlaceholder: 'z.B. Morgen-Feeder an der Donau',
      riverLabel: 'Fluss *',
      durationLabel: 'Dauer (Std.)',
      fishCountLabel: 'Anzahl Fische',
      totalKgLabel: 'Gesamt (kg)',
      baitLabel: 'Köder & Futter',
      baitPlaceholder: 'Mais + Honig',
      rodReelLabel: 'Rute / Rolle',
      rodReelPlaceholder: 'Feeder 3,60 m',
      sessionNotesLabel: 'Beobachtungen',
      sessionNotesPlaceholder: 'Gute Bisse zwischen 06:30 und 09:00 Uhr...',
      savingSession: 'Speichere Tour...',
      saveSessionBtn: 'Tour speichern',
    },
    addCatch: {
      title: 'Fang eintragen',
      closeAria: 'Schließen',
      speciesLabel: 'Fischart',
      customSpeciesPlaceholder: 'Fischart eingeben',
      weightLabel: 'Gewicht (kg) *',
      lengthLabel: 'Länge (cm)',
      optionalPlaceholder: 'Optional',
      mediaLabel: 'Fotos & Video',
      addPhotos: 'Fotos hinzufügen',
      addVideo: 'Video hinzufügen',
      videoAdded: 'Video hinzugefügt ✓',
      identifyFishBtn: 'Fisch per Foto erkennen',
      identifyingFish: 'Erkenne Fischart...',
      identifiedPrefix: 'Erkannt',
      identifyEstimate: 'Schätzung',
      identifyUncertain: 'Art unsicher — bitte oben manuell wählen.',
      identifyNeedsNet: 'Foto-Erkennung erfordert Internetverbindung.',
      removeVideo: 'Video entfernen',
      baitLabel: 'Köder / Futter',
      baitPlaceholder: 'z.B. Boilie Erdbeere 18 mm',
      gearLabel: 'Rute / Gerät',
      gearPlaceholder: 'z.B. Feeder 3,60 m',
      locationLabel: 'Gewässer / Platz *',
      locationPlaceholder: 'z.B. Rhein, Köln',
      notesLabel: 'Notiz',
      notesPlaceholder: 'z.B. Tiefe 3 m, Biss bei Sonnenaufgang...',
      cancel: 'Abbrechen',
      saveCatch: 'Fang speichern',
      savingCatch: 'Speichere...',
      errSpecies: 'Bitte Fischart eingeben.',
      errWeight: 'Bitte gültiges Gewicht in kg eingeben.',
      errLocation: 'Bitte Fluss oder Ort eingeben.',
      errPhotoProcess: 'Fotos konnten nicht verarbeitet werden.',
      errVideoTooBig: 'Video zu groß (max. 25 MB).',
      errVideoLoad: 'Fehler beim Laden des Videos.',
      errSave: 'Fehler beim Speichern.',
      gpsUnsupported: 'GPS nicht unterstützt.',
      gpsSearching: 'Suche Koordinaten...',
      gpsSaved: 'GPS-Position gespeichert.',
      gpsDenied: 'Bitte Standortzugriff erlauben.',
    },
    knots: {
      title: 'Offline-Knoten- & Montage-Ratgeber',
      subtitle: 'Immer ohne Internet am Wasser verfügbar — Schritt-für-Schritt-Anleitungen.',
    },
    license: {
      title: 'Angelschein, Schonzeiten & Planung',
      subtitle: 'Digitaler Angelschein mit QR-Code, Schonzeiten-Kalender, Packliste und Ausgaben.',
      tabLicense: 'Schein & QR',
      tabRegulations: 'Schonzeiten',
      tabPrep: 'Packliste & Kosten',
      activeCountWord: 'aktiv',
      savedLicensesTitle: 'Gespeicherte Scheine',
      noLicensesTitle: 'Noch kein Angelschein gespeichert',
      noLicensesSubtitle: 'Fotografieren Sie Ihren Schein oder füllen Sie rechts das Formular aus.',
      digitalLicenseLabel: 'Digitaler Fischereischein',
      numPrefix: 'Nr.',
      holderLabel: 'Inhaber',
      validUntilLabel: 'Gültig bis',
      issuerLabel: 'Verband / Aussteller',
      fishingAreaLabel: 'Gewässerbereich',
      categoryLabel: 'Kategorie',
      qrCaption: 'QR-Code zur Kontrolle',
      scanOrAddTitle: 'Schein scannen oder hinzufügen',
      scanningText: 'Lese Daten aus...',
      scanBtnText: 'Foto aufnehmen / Bild wählen',
      licNumberLabel: 'Scheinnummer *',
      licNumberPlaceholder: 'z.B. DE-2026-14892',
      validUntilInputLabel: 'Gültig bis (Erinnerung)',
      holderInputLabel: 'Vor- und Nachname *',
      holderPlaceholder: 'Name des Anglers',
      issuerInputLabel: 'Verein / Behörde',
      issuerPlaceholder: 'z.B. Landesfischereiverband',
      areaInputLabel: 'Angelgebiet',
      areaPlaceholder: 'z.B. Rhein / Donau',
      categoryInputLabel: 'Kategorie',
      defaultCategory: 'Sportfischerei',
      savingLicense: 'Speichere...',
      saveLicense: 'Schein speichern',
      scanSuccess: 'Daten automatisch erkannt! Prüfen und speichern.',
      scanManualFallback: 'Bild gespeichert. Daten unten prüfen oder ergänzen.',
      scanOfflineError: 'Bild gespeichert. Daten manuell eingeben.',
      errRequiredFields: 'Bitte Nummer und Namen eingeben.',
      saveSuccess: 'Angelschein mit QR-Code und Erinnerung gespeichert.',
      errSaveLicense: 'Fehler beim Speichern des Scheins.',
      expNoDate: 'Kein Ablaufdatum',
      expValidPrefix: 'Gültig:',
      expExpiredPrefix: 'Abgelaufen vor',
      expExpiredSuffix: 'Tagen — bitte erneuern',
      expSoonPrefix: 'Erinnerung: läuft ab in',
      expSoonSuffix: 'Tagen',
      expActivePrefix: 'Noch gültig für',
      expDaysWord: 'Tage',
      regTitle: 'Schonzeiten, Mindestmaße & Tageslimits',
      regSubtitle: 'Richtwerte für europäische Süßwasserfische (lokale Gewässervorschriften prüfen).',
      regSearchPlaceholder: 'Art suchen...',
      regOnlyClosed: 'Heute in Schonzeit',
      closedSeasonLabel: 'Schonzeit',
      permanentBan: 'Ganzjährig geschützt',
      inClosedToday: 'Heute Schonzeit',
      openForFishing: 'Fang erlaubt',
      minSizeLabel: 'Mindestmaß',
      noMinSize: 'Keines',
      dailyLimitLabel: 'Tageslimit',
      checklistTitle: 'Packliste vor der Tour',
      checklistSubtitle: 'Ausrüstung und Papiere vor der Abfahrt prüfen.',
      resetChecklistTitle: 'Alle abwählen',
      reset: 'Zurücksetzen',
      addCheckPlaceholder: 'Neuer Punkt (z.B. Thermoskanne)',
      add: 'Hinzufügen',
      expensesTitle: 'Angelkosten-Übersicht',
      expensesSubtitle: 'Scheine, Köder, Ausrüstung, Auto-/Boots-Sprit, Essen und Getränke.',
      total: 'Gesamt',
      expenseItemLabel: 'Posten *',
      expenseItemPlaceholder: 'z.B. Boilies & Futter 3 kg',
      expenseCategoryLabel: 'Kategorie',
      expenseAmountPlaceholder: 'Betrag',
      addingExpense: 'Speichere...',
      addExpense: 'Ausgabe hinzufügen',
      noExpensesEmpty: 'Noch keine Ausgaben erfasst.',
      currencyCode: 'EUR / RSD',
    },
  },
  sk: {
    appName: 'EuroFishHub',
    nav: {
      prognoza: 'Predpoveď',
      vodostaj: 'Vodný stav',
      mape: 'Mapy',
      dnevnik: 'Denník',
      dozvola: 'Povolenie',
      newCatch: 'Nový úlovok',
      shortCatch: 'Úlovok',
      signIn: 'Prihlásiť',
      signOut: 'Odhlásiť',
      accountSyncedTitle: 'Synchronizované',
      mainNavLabel: 'Hlavná navigácia',
      languageLabel: 'Jazyk aplikácie',
    },
    auth: {
      signInPopupFailed: 'Prihlásenie zlyhalo. Povoľte vyskakovacie okná a skúste znova.',
      migratedPrefix: 'Úspešne synchronizovaných',
      migratedSuffix: 'miestnych záznamov s vaším účtom',
      ok: 'OK',
      offlineBanner: 'Offline režim — mapy, povolenie a uložené údaje sú dostupné.',
      signedOutLocalHint: 'Údaje sa ukladajú lokálne. Prihláste sa účtom pre synchronizáciu.',
      signInWithGoogle: 'Prihlásiť sa účtom',
      verifSentPrefix: 'Účet vytvorený. Overovací odkaz odoslaný na',
      errNeedSignInAndEmail: 'Najprv potvrďte e-mail alebo sa prihláste svojím účtom.',
    },
    pwa: {
      installApp: 'Inštalovať appku',
      addToScreen: 'Na plochu',
      iosTitle: 'Inštalácia do telefónu',
      iosStep1: 'Klepnite na tlačidlo Zdieľať v spodnej časti Safari.',
      iosStep2: 'Vyberte Pridať na plochu pre ikonu aplikácie.',
      close: 'Zavrieť',
    },
    conditions: {
      heroTitle: 'Profesionálna rybárska predpoveď',
      heroSubtitle: 'Tlak vzduchu, vietor, teplota vody, fázy mesiaca a hodinová aktivita rýb v celej Európe.',
      loadingForecast: 'Načítavam predpoveď...',
      selectStationAria: 'Vyberte rieku a stanicu',
      myLocation: 'Moja poloha',
      locating: 'Hľadám...',
      refreshForecastAria: 'Obnoviť predpoveď',
      weatherFallbackNote: 'Zobrazené údaje o rieke a fázach mesiaca.',
      barometerAndWeather: 'Barometer a počasie',
      barometricPressure: 'Atmosférický tlak',
      wind: 'Vietor',
      humidity: 'Vlhkosť',
      cloudCover: 'Oblačnosť',
      loadingCurrentWeather: 'Načítavam aktuálne počasie...',
      waterLevelAndTemp: 'Vodný stav a voda',
      waterTemp: 'Teplota vody',
      clarity: 'Priehľadnosť',
      waterChartBtn: 'Všetky európske rieky a graf',
      moonPhase: 'Fáza mesiaca',
      illumination: 'Osvetlenie',
      day: 'Deň',
      solunarActivity: 'Solunárna aktivita',
      majorWindows: 'Hlavné okná',
      hourlyActivityTitle: 'Hodinová predpoveď aktivity rýb',
      bestWindow: 'Najlepšie okno',
      recommendationsTitle: 'Odporúčanie čo dnes loviť',
      recommendationsSubtitlePrefix: 'Vypočítané podľa teploty vody',
      recommendationsSubtitleSuffix: 'vodného stavu, tlaku a fázy mesiaca.',
      recommendationPrefix: 'Tip',
      activity: 'Aktivita',
      closedSeasonAdviceSuffix: 'Rešpektujte dobu hájenia (iba Chyť a pusť alebo iný druh).',
      technique: 'Technika',
      baitLure: 'Nástraha',
      bestSpot: 'Kde hľadať',
      minSizeAndLimit: 'Lovná miera a limit',
      minLabel: 'Min',
      multiDayForecast: 'Predpoveď na ďalšie dni',
      openMeteoLive: 'Open-Meteo naživo',
      today: 'Dnes',
      tomorrow: 'Zajtra',
      gpsUnsupported: 'GPS nie je v tomto prehliadači podporované.',
      gpsDenied: 'Prístup k polohe bol zamietnutý.',
      myGpsLocation: 'Moja GPS poloha',
      ratingHigh: 'Vysoká',
      ratingModerate: 'Stredná',
      ratingCalm: 'Pokojná',
      activityHigh: 'Vysoká',
      activityModerate: 'Stredná',
      activityLow: 'Nízka',
      searchCityPlaceholder: 'Európske mesto alebo rieka (napr. Bratislava, Passau, Komárno)...',
      searchCityBtn: 'Nájsť mesto',
      searchCityNoResults: 'Pre tento dopyt sa nenašlo žiadne európske mesto.',
      cityWord: 'Mesto',
      stationWord: 'Stanica',
      dayWordPrefix: 'Deň',
      moonWord: 'Mesiac',
      dataSourceWord: 'Zdroj',
      waterSourceRhmzLabel: 'Zdroj Srbsko',
      refreshRhmzBtn: 'Obnoviť RHMZ Srbsko',
      loadingRhmzBtn: 'Načítavam RHMZ...',
      whatToFishForDay: 'Čo dnes loviť',
      selectMoonDayAria: 'Vybrať deň fázy mesiaca',
      moonLabelShort: 'Fáza',
    },
    fieldTools: {
      title: 'Nástroje na breh a nočný rybolov',
      subtitle: 'Červený režim šetrí zrak v tme · Časovač prehodenia · Rýchla SOS GPS správa.',
      nightRedOn: 'Nočný červený režim: ZAP.',
      nightRedOff: 'Nočný červený režim',
      sosBtn: 'SOS / Rýchle GPS',
      locating: 'Hľadám...',
      timerTitle: 'Časovač prehodenia kŕmidla',
      timeToRecast: 'Čas prehodiť!',
      pause: 'Pauza',
      start: 'Štart',
      resetTimerAria: 'Resetovať časovač',
      gpsUnavailable: 'GPS nie je dostupné.',
      searchingGps: 'Hľadám presné GPS súradnice...',
      sosShareTitle: 'Núdzová GPS poloha od vody',
      sosSent: 'Poloha odoslaná.',
      sosCopied: 'GPS súradnice a odkaz na mapu skopírované.',
      sosDenied: 'Povoľte prístup k GPS polohe.',
    },
    reports: {
      title: 'Hlásenia rybárov od vody',
      subtitle: 'Zdieľajte stav vody, zákal, riasy a zábery s kolegami v celej Európe.',
      signInToPost: 'Prihlásiť sa pre verejné hlásenie',
      emptyState: 'Zatiaľ žiadne hlásenia. Buďte prvý, kto napíše stav na rieke!',
      formTitle: 'Poslať hlásenie od vody',
      riverLabel: 'Rieka *',
      areaLabel: 'Úsek / Miesto *',
      waterStateLabel: 'Stav vody',
      messageLabel: 'Krátke hlásenie *',
      riverPlaceholder: 'napr. Váh / Dunaj / Tisa',
      areaPlaceholder: 'napr. Pod haťou',
      messagePlaceholder: 'napr. Voda mierne stúpa, biela ryba berie na feeder od 07:00...',
      publishing: 'Zverejňujem...',
      publishPublic: 'Zverejniť hlásenie',
      saveLocal: 'Uložiť lokálne',
      deleteAria: 'Vymazať hlásenie',
      localAuthor: 'Moje lokálne hlásenie',
      today: 'Dnes',
      waterStates: [
        'Číra · pokojná',
        'Mierne zakalená · ryba berie',
        'Kalená · nesie trávu',
        'Stúpa · silný prúd',
        'Nízky stav vody',
      ],
    },
    rivers: {
      title: 'Európske rieky a vodný stav',
      subtitle: 'Hlavné rieky celej Európy, 7-dňový graf, živé vyhľadávanie akejkoľvek rieky či mesta a výstrahy pred náhlou zmenou.',
      searchPlaceholder: 'Filtrovať rieku, mesto alebo štát (napr. Dunaj, Váh, Rýn, Ebro)...',
      allStationsCount: 'Všetky stanice',
      europeSearchTitle: 'Nájsť akúkoľvek rieku alebo mesto v Európe (naživo)',
      europeSearchSubtitle: 'Vyhľadajte ľubovoľné európske mesto alebo povodie pre živú predpoveď a prietok GloFAS.',
      europeSearchPlaceholder: 'Mesto alebo rieka v Európe (napr. Bratislava, Passau, Győr, Lyon)...',
      europeSearchBtn: 'Hľadať v Európe',
      europeSearching: 'Hľadám...',
      europeNoResults: 'Pre tento dopyt sa v Európe nenašla lokalita.',
      europeSearchOffline: 'Vyhľadávanie nových miest vyžaduje internet.',
      useStation: 'Vybrať a zobraziť predpoveď',
      liveDischargeLabel: 'Prietok (GloFAS)',
      fetchLiveHydro: 'Obnoviť živý prietok GloFAS',
      fetchingHydro: 'Načítavam prietok...',
      rapidAlertsTitle: 'Upozornenia na náhlu zmenu hladiny',
      chartTitle: 'Graf zmeny vodného stavu',
      last7Days: 'Posledných 7 dní',
      current: 'Aktuálne',
      alertThreshold: 'Prah upozornenia',
      waterLabel: 'voda',
      nearFloodWarning: 'Vysoký vodný stav — buďte opatrní na brehu.',
      rapidDeltaWarningPrefix: 'Náhla zmena hladiny',
      rapidDeltaWarningSuffix: 'za 24h — ryba mení hĺbku a úkryt.',
      waterLevelCm: 'Vodný stav (cm)',
      change24hCm: 'Zmena 24h (cm)',
      waterTempC: 'Teplota vody (°C)',
      clarityThreshold: 'Priehľadnosť / Prah alarmu (cm)',
      moon7dTitle: 'Fázy mesiaca — najbližších 7 dní',
      moon7dSubtitle: 'Solunárne okná najlepšej aktivity',
      editAria: 'Upraviť údaje',
      customBadge: 'Pridané naživo',
    },
    maps: {
      title: 'Pokročilé a offline mapy',
      subtitle: 'Označte svoje miesta v Európe, prepínajte zjazdy pre lode, predajne a rybársku stráž a uložte mapu offline.',
      myGps: 'Moja GPS poloha',
      saveOfflineZone: 'Uložiť zónu offline',
      downloadingMap: 'Sťahujem mapu...',
      offlineMapCount: 'Offline mapa',
      mySpots: 'Moje miesta',
      boatRamps: 'Zjazdy pre lode',
      baitShops: 'Rybárske potreby',
      fishWardens: 'Rybárska stráž',
      incomingSpotPrefix: 'Priateľ vám poslal miesto',
      incomingSpotSuffix: 'Kliknite Uložiť miesto pre pridanie do vášho zoznamu.',
      dismiss: 'Zahodiť',
      savedSpotsTitle: 'Uložené miesta',
      noSpotsEmpty: 'Klepnite na ľubovoľný bod na mape a označte si prvé lovné miesto.',
      depthLabel: 'Hĺbka',
      shareFriend: 'Zdieľať priateľovi',
      poisTitle: 'Body záujmu pri európskych riekach',
      markSpotTitle: 'Označiť lovné miesto',
      selectedCoords: 'Vybrané súradnice',
      spotNameLabel: 'Názov miesta *',
      spotNamePlaceholder: 'napr. Zákruta pri vŕbe',
      riverLabel: 'Rieka / Voda',
      riverPlaceholder: 'napr. Váh / Dunaj',
      depthInputLabel: 'Hĺbka (m)',
      categoryLabel: 'Typ miesta',
      notesLabel: 'Poznámka (prístup, dno, prekážky)',
      notesPlaceholder: 'napr. Tvrdé štrkové dno 35 m od brehu...',
      savingSpot: 'Ukladám miesto...',
      saveSpot: 'Uložiť miesto',
      selectedPinPopup: 'Vybraný bod',
      msgPointSelected: 'Bod na mape vybraný. Zadajte názov a uložte.',
      msgGpsUnsupported: 'GPS nie je podporované.',
      msgSearchingGps: 'Hľadám vašu GPS polohu...',
      msgGpsCentered: 'Mapa vycentrovaná na vašu polohu.',
      msgGpsDenied: 'Povoľte prístup k polohe v prehliadači.',
      msgCachingStart: 'Sťahujem mapu okolia pre prácu offline...',
      msgCachingDonePrefix: 'Uložených',
      msgCachingDoneSuffix: 'segmentov mapy pre offline rybolov.',
      msgCachingError: 'Ukladanie offline mapy zlyhalo.',
      msgEnterName: 'Zadajte názov miesta.',
      msgSpotSaved: 'Miesto uložené na mape.',
      msgSpotSaveError: 'Chyba pri ukladaní miesta.',
      msgLinkCopied: 'Odkaz na miesto skopírovaný!',
      msgCoordsShare: 'Súradnice na zdieľanie',
      poiKindLabels: {
        rampa: 'Zjazd pre lode',
        prodavnica: 'Rybárske potreby',
        ribocuvari: 'Rybárska stráž',
      },
    },
    catchLog: {
      title: 'Profesionálny rybársky denník',
      subtitle: 'Neobmedzené fotky a videá úlovkov, evidencia výbavy a nástrah a história vychádzok.',
      tabCatches: 'Úlovky',
      tabGear: 'Nástrahy a výbava',
      tabSessions: 'Vychádzky',
      tabKnots: 'Uzly a montáže',
      tabTimers: 'Časovače',
      totalCatches: 'Celkom úlovkov',
      totalWeight: 'Celková hmotnosť',
      biggestCatch: 'Najväčší úlovok',
      bestCatchesTitle: 'Najlepšie trofejné úlovky',
      speciesBreakdownTitle: 'Štatistika podľa druhov',
      pcs: 'ks',
      total: 'Celkom',
      max: 'Max',
      noCatchesTitle: 'Zatiaľ nemáte zapísané úlovky',
      noCatchesSubtitle: 'Pridajte úlovok s fotkami, videom, hmotnosťou, dĺžkou a GPS.',
      addFirstCatch: 'Pridať prvý úlovok',
      photosCount: 'fotiek',
      baitPrefix: 'Nástraha',
      gearPrefix: 'Výbava',
      loggedInBook: 'Zapísané v denníku',
      baitStatsTitle: 'Úspešnosť nástrah',
      baitStatsEmpty: 'Pridajte nástrahy a zapisujte úlovky, aby ste videli najúspešnejšiu nástrahu.',
      catchesCountWord: 'úlovkov',
      myGearTitle: 'Moje prúty, navijaky a nástrahy',
      noGearEmpty: 'Zatiaľ bez prútov alebo nástrah. Pridajte prvú položku vpravo.',
      addGearCatch: '+1 úlovok',
      addGearTitle: 'Pridať výbavu alebo nástrahu',
      categoryLabel: 'Kategória',
      nameLabel: 'Názov *',
      namePlaceholder: 'napr. Shimano Ultegra alebo Boilie Jahoda',
      specsLabel: 'Špecifikácia (dĺžka, záťaž, príchuť)',
      specsPlaceholder: 'napr. 3,60 m · 120 g · silon 0,28',
      notesLabel: 'Poznámka',
      notesPlaceholder: 'napr. Najlepšie funguje na jar...',
      saving: 'Ukladám...',
      saveGearBtn: 'Uložiť do výbavy',
      sessionsTitle: 'História vychádzok k vode',
      noSessionsEmpty: 'Zatiaľ žiadne vychádzky. Zapíšte vychádzku vpravo.',
      fishWord: 'rýb',
      addSessionTitle: 'Zapísať vychádzku',
      sessionTitleLabel: 'Názov vychádzky *',
      sessionTitlePlaceholder: 'napr. Ranný feeder na Váhu',
      riverLabel: 'Rieka *',
      durationLabel: 'Trvanie (hod)',
      fishCountLabel: 'Počet rýb',
      totalKgLabel: 'Celkom (kg)',
      baitLabel: 'Nástraha a krmivo',
      baitPlaceholder: 'Kukurica + med',
      rodReelLabel: 'Prút / Navijak',
      rodReelPlaceholder: 'Feeder 3,60 m',
      sessionNotesLabel: 'Poznámky z lovu',
      sessionNotesPlaceholder: 'Ryba brala od 06:30 do 09:00...',
      savingSession: 'Ukladám...',
      saveSessionBtn: 'Uložiť vychádzku',
    },
    addCatch: {
      title: 'Zápis ulovenej ryby',
      closeAria: 'Zavrieť',
      speciesLabel: 'Druh ryby',
      customSpeciesPlaceholder: 'Zadajte názov ryby',
      weightLabel: 'Hmotnosť (kg) *',
      lengthLabel: 'Dĺžka (cm)',
      optionalPlaceholder: 'Voliteľné',
      mediaLabel: 'Fotky a video úlovku',
      addPhotos: 'Pridať fotky',
      addVideo: 'Pridať video',
      videoAdded: 'Video pridané ✓',
      identifyFishBtn: 'Rozpoznať rybu z fotky',
      identifyingFish: 'Rozpoznávam druh ryby...',
      identifiedPrefix: 'Rozpoznané',
      identifyEstimate: 'Odhad',
      identifyUncertain: 'Druh nie je istý — vyberte ho vyššie.',
      identifyNeedsNet: 'Rozpoznanie z fotky vyžaduje internet.',
      removeVideo: 'Odstrániť video',
      baitLabel: 'Nástraha / Krmivo',
      baitPlaceholder: 'napr. Boilie jahoda 18 mm',
      gearLabel: 'Prút / Výbava',
      gearPlaceholder: 'napr. Feeder 3,60 m',
      locationLabel: 'Lokalita / Miesto *',
      locationPlaceholder: 'napr. Dunaj, Bratislava',
      notesLabel: 'Poznámka',
      notesPlaceholder: 'napr. Hĺbka 3 m, záber na úsvite...',
      cancel: 'Zrušiť',
      saveCatch: 'Uložiť úlovok',
      savingCatch: 'Ukladám...',
      errSpecies: 'Zadajte druh ryby.',
      errWeight: 'Zadajte správnu hmotnosť v kg.',
      errLocation: 'Zadajte názov rieky alebo miesta.',
      errPhotoProcess: 'Fotografie sa nepodarilo spracovať.',
      errVideoTooBig: 'Video je príliš veľké (max 25 MB).',
      errVideoLoad: 'Chyba pri načítaní videa.',
      errSave: 'Chyba pri ukladaní úlovku.',
      gpsUnsupported: 'GPS nie je podporované.',
      gpsSearching: 'Zisťujem súradnice...',
      gpsSaved: 'GPS poloha uložená.',
      gpsDenied: 'Povoľte prístup k polohe.',
    },
    knots: {
      title: 'Offline sprievodca uzlami a montážami',
      subtitle: 'Vždy dostupné pri vode bez internetu — osvedčené uzly krok za krokom.',
    },
    license: {
      title: 'Povolenia, predpisy a príprava',
      subtitle: 'Digitálny rybársky lístok s QR kódom, kalendár lovných mier, kontrolný zoznam a výdavky.',
      tabLicense: 'Povolenie & QR',
      tabRegulations: 'Hájenie & miery',
      tabPrep: 'Zoznam & náklady',
      activeCountWord: 'aktívne',
      savedLicensesTitle: 'Uložené povolenia',
      noLicensesTitle: 'Zatiaľ nemáte uložené povolenie',
      noLicensesSubtitle: 'Odfoťte povolenie alebo vyplňte formulár vpravo pre QR kód a upozornenie.',
      digitalLicenseLabel: 'Digitálne rybárske povolenie',
      numPrefix: 'Č.',
      holderLabel: 'Držiteľ',
      validUntilLabel: 'Platí do',
      issuerLabel: 'Vydavateľ / Organizácia',
      fishingAreaLabel: 'Revír',
      categoryLabel: 'Kategória',
      qrCaption: 'QR kód pre kontrolu',
      scanOrAddTitle: 'Naskenovať alebo pridať povolenie',
      scanningText: 'Čítam údaje z povolenia...',
      scanBtnText: 'Odfotiť / vybrať obrázok povolenia',
      licNumberLabel: 'Číslo povolenia *',
      licNumberPlaceholder: 'napr. SK-2026-14892',
      validUntilInputLabel: 'Platí do (pripomienka)',
      holderInputLabel: 'Meno a priezvisko *',
      holderPlaceholder: 'Meno rybára',
      issuerInputLabel: 'Zväz / Vydavateľ',
      issuerPlaceholder: 'napr. Slovenský rybársky zväz',
      areaInputLabel: 'Rybársky revír',
      areaPlaceholder: 'napr. Dunaj / Váh',
      categoryInputLabel: 'Kategória',
      defaultCategory: 'Rekreačný rybolov',
      savingLicense: 'Ukladám...',
      saveLicense: 'Uložiť povolenie',
      scanSuccess: 'Údaje načítané! Skontrolujte ich a uložte.',
      scanManualFallback: 'Obrázok uložený. Skontrolujte alebo doplňte údaje.',
      scanOfflineError: 'Obrázok uložený. Údaje môžete zadať ručne.',
      errRequiredFields: 'Zadajte číslo povolenia a meno držiteľa.',
      saveSuccess: 'Povolenie uložené s QR kódom a pripomienkou.',
      errSaveLicense: 'Chyba pri ukladaní povolenia.',
      expNoDate: 'Dátum platnosti nezadaný',
      expValidPrefix: 'Platí:',
      expExpiredPrefix: 'Platnosť vypršala pred',
      expExpiredSuffix: 'dňami — obnovte povolenie',
      expSoonPrefix: 'Pripomienka: platnosť končí o',
      expSoonSuffix: 'dní',
      expActivePrefix: 'Aktívne ešte',
      expDaysWord: 'dní',
      regTitle: 'Kalendár doby hájenia, lovných mier a limitov',
      regSubtitle: 'Prehľad pre európske sladkovodné druhy (overte miestny poriadok revíru).',
      regSearchPlaceholder: 'Hľadať druh...',
      regOnlyClosed: 'Dnes v dobe hájenia',
      closedSeasonLabel: 'Doba hájenia',
      permanentBan: 'Celoročne chránené',
      inClosedToday: 'Dnes hájené',
      openForFishing: 'Lov povolený',
      minSizeLabel: 'Najmenšia miera',
      noMinSize: 'Bez miery',
      dailyLimitLabel: 'Denný limit',
      checklistTitle: 'Kontrolný zoznam pred odchodom',
      checklistSubtitle: 'Skontrolujte výbavu a doklady pred odchodom k vode.',
      resetChecklistTitle: 'Zrušiť označenie',
      reset: 'Resetovať',
      addCheckPlaceholder: 'Pridať položku (napr. Termoska)',
      add: 'Pridať',
      expensesTitle: 'Evidencia rybárskych výdavkov',
      expensesSubtitle: 'Povolenia, nástrahy, výbava, palivo do auta a člna, jedlo a nápoje.',
      total: 'Celkom',
      expenseItemLabel: 'Položka *',
      expenseItemPlaceholder: 'napr. Boilies a krmivo 3 kg',
      expenseCategoryLabel: 'Kategória',
      expenseAmountPlaceholder: 'Suma',
      addingExpense: 'Pridávam...',
      addExpense: 'Pridať výdavok',
      noExpensesEmpty: 'Zatiaľ bez zapísaných výdavkov.',
      currencyCode: 'EUR / RSD',
    },
  },
  hu: {
    appName: 'EuroFishHub',
    nav: {
      prognoza: 'Előrejelzés',
      vodostaj: 'Vízállás',
      mape: 'Térképek',
      dnevnik: 'Napló',
      dozvola: 'Engedély',
      newCatch: 'Új fogás',
      shortCatch: 'Fogás',
      signIn: 'Belépés',
      signOut: 'Kilépés',
      accountSyncedTitle: 'Szinkronizálva',
      mainNavLabel: 'Fő navigáció',
      languageLabel: 'Alkalmazás nyelve',
    },
    auth: {
      signInPopupFailed: 'A bejelentkezés sikertelen. Engedélyezze a felugró ablakokat.',
      migratedPrefix: 'Sikeresen szinkronizálva',
      migratedSuffix: 'helyi bejegyzés a fiókjával',
      ok: 'Rendben',
      offlineBanner: 'Offline mód — térképek, engedély és mentett adatok elérhetők.',
      signedOutLocalHint: 'Az adatok helyben tárolódnak. Jelentkezzen be fiókjával a felhőszinkronizáláshoz.',
      signInWithGoogle: 'Belépés fiókkal',
      verifSentPrefix: 'Fiók létrehozva. Megerősítő link elküldve:',
      errNeedSignInAndEmail: 'Először erősítse meg az e-mail címét, vagy lépjen be fiókjával.',
    },
    pwa: {
      installApp: 'Telepítés',
      addToScreen: 'Kezdőképernyőre',
      iosTitle: 'Telepítés telefonra',
      iosStep1: 'Érintse meg a Megosztás gombot a Safari alján.',
      iosStep2: 'Válassza a Kezdőképernyőhöz adás opciót.',
      close: 'Bezárás',
    },
    conditions: {
      heroTitle: 'Profi horgász előrejelzés',
      heroSubtitle: 'Légnyomás, szél, vízhőmérséklet, holdfázisok és óránkénti halaktivitás egész Európában.',
      loadingForecast: 'Előrejelzés betöltése...',
      selectStationAria: 'Válasszon folyót és mérőállomást',
      myLocation: 'Helyzetem',
      locating: 'Keresés...',
      refreshForecastAria: 'Előrejelzés frissítése',
      weatherFallbackNote: 'Folyóadatok és holdfázisok megjelenítve.',
      barometerAndWeather: 'Barométer és időjárás',
      barometricPressure: 'Légnyomás',
      wind: 'Szél',
      humidity: 'Páratartalom',
      cloudCover: 'Felhőzet',
      loadingCurrentWeather: 'Aktuális időjárás betöltése...',
      waterLevelAndTemp: 'Vízállás és vízhő',
      waterTemp: 'Vízhőfok',
      clarity: 'Víztisztaság',
      waterChartBtn: 'Összes európai folyó és grafikon',
      moonPhase: 'Holdfázis',
      illumination: 'Megvilágítás',
      day: 'Nap',
      solunarActivity: 'Szolunáris aktivitás',
      majorWindows: 'Fő időszakok',
      hourlyActivityTitle: 'Óránkénti halaktivitási előrejelzés',
      bestWindow: 'Legjobb időablak',
      recommendationsTitle: 'Mit érdemes ma horgászni?',
      recommendationsSubtitlePrefix: 'Vízhőmérséklet alapján számítva',
      recommendationsSubtitleSuffix: 'vízállás, légnyomás és holdfázis szerint.',
      recommendationPrefix: 'Ajánlat',
      activity: 'Aktivitás',
      closedSeasonAdviceSuffix: 'Tartsa be a tilalmi időszakot (csak Fogd és Engedd Vissza vagy válasszon más fajt).',
      technique: 'Módszer',
      baitLure: 'Csali / Műcsali',
      bestSpot: 'Hol keressük',
      minSizeAndLimit: 'Méret- és napi korlát',
      minLabel: 'Min',
      multiDayForecast: 'Többnapos előrejelzés',
      openMeteoLive: 'Open-Meteo élő',
      today: 'Ma',
      tomorrow: 'Holnap',
      gpsUnsupported: 'A GPS nem támogatott ebben a böngészőben.',
      gpsDenied: 'A helymeghatározás engedélye megtagadva.',
      myGpsLocation: 'GPS helyzetem',
      ratingHigh: 'Magas',
      ratingModerate: 'Közepes',
      ratingCalm: 'Nyugodt',
      activityHigh: 'Magas',
      activityModerate: 'Közepes',
      activityLow: 'Alacsony',
      searchCityPlaceholder: 'Európai város vagy folyó (pl. Szeged, Győr, Passau, Belgrád)...',
      searchCityBtn: 'Város keresése',
      searchCityNoResults: 'Nem található európai város erre a keresésre.',
      cityWord: 'Város',
      stationWord: 'Állomás',
      dayWordPrefix: 'Nap',
      moonWord: 'Hold',
      dataSourceWord: 'Forrás',
      waterSourceRhmzLabel: 'Forrás Szerbia',
      refreshRhmzBtn: 'RHMZ Szerbia frissítése',
      loadingRhmzBtn: 'RHMZ betöltése...',
      whatToFishForDay: 'Mit horgásszunk',
      selectMoonDayAria: 'Holdnaptár napjának választása',
      moonLabelShort: 'Hold',
    },
    fieldTools: {
      title: 'Parti és éjszakai horgászeszközök',
      subtitle: 'Piros fény kíméli az éjszakai látást · Feeder újradobási időzítő · Gyors SOS GPS.',
      nightRedOn: 'Éjszakai piros mód: BE',
      nightRedOff: 'Éjszakai piros mód',
      sosBtn: 'SOS / Gyors GPS',
      locating: 'Keresés...',
      timerTitle: 'Etetőkosár újradobási időzítő',
      timeToRecast: 'Ideje újradobni!',
      pause: 'Szünet',
      start: 'Indítás',
      resetTimerAria: 'Időzítő nullázása',
      gpsUnavailable: 'GPS nem elérhető.',
      searchingGps: 'Pontos GPS-koordináták keresése...',
      sosShareTitle: 'Sürgős GPS-helyzet a vízpartról',
      sosSent: 'Helyzet elküldve.',
      sosCopied: 'GPS-koordináták és Google Térkép link másolva.',
      sosDenied: 'Engedélyezze a GPS-hozzáférést a megosztáshoz.',
    },
    reports: {
      title: 'Horgászok vízparti jelentései',
      subtitle: 'Ossza meg a vízállást, zavarosságot, hínárhelyzetet és a kapásokat Európa folyóiról.',
      signInToPost: 'Jelentkezzen be nyilvános poszthoz',
      emptyState: 'Még nincs nyilvános jelentés. Legyen Ön az első, aki beszámol a folyóról!',
      formTitle: 'Vízparti jelentés küldése',
      riverLabel: 'Folyó *',
      areaLabel: 'Szakasz / Hely *',
      waterStateLabel: 'Vízállapot',
      messageLabel: 'Rövid beszámoló *',
      riverPlaceholder: 'pl. Tisza / Duna / Rába',
      areaPlaceholder: 'pl. Szeged, híd alatt',
      messagePlaceholder: 'pl. Lassan áradó víz, 07 órától jól eszik a keszeg feederre...',
      publishing: 'Küldés...',
      publishPublic: 'Nyilvános jelentés küldése',
      saveLocal: 'Helyi mentés',
      deleteAria: 'Jelentés törlése',
      localAuthor: 'Helyi jelentésem',
      today: 'Ma',
      waterStates: [
        'Tiszta · nyugodt',
        'Enyhén zavaros · eszik a hal',
        'Zavaros · hordalékos',
        'Árad · erős sodrás',
        'Alacsony vízállás',
      ],
    },
    rivers: {
      title: 'Európa folyói és vízállások',
      subtitle: 'Európa fő folyói, 7 napos vízállásgrafikon, élő keresés bármely európai folyóra vagy városra és gyors vízállás-riasztások.',
      searchPlaceholder: 'Folyó, város vagy ország szűrése (pl. Duna, Tisza, Rajna, Ebro)...',
      allStationsCount: 'Összes állomás',
      europeSearchTitle: 'Bármely európai folyó vagy település keresése (élő)',
      europeSearchSubtitle: 'Keressen rá bármely európai városra vagy folyóvölgyre élő időjárásért és GloFAS vízhozamért.',
      europeSearchPlaceholder: 'Európai város vagy folyó (pl. Szeged, Győr, Passau, Lyon)...',
      europeSearchBtn: 'Keresés Európában',
      europeSearching: 'Keresés...',
      europeNoResults: 'Nem található európai helyszín ehhez a kereséshez.',
      europeSearchOffline: 'Új helyek kereséséhez internetkapcsolat szükséges.',
      useStation: 'Kiválasztás és előrejelzés',
      liveDischargeLabel: 'Vízhozam (GloFAS)',
      fetchLiveHydro: 'Élő GloFAS vízhozam frissítése',
      fetchingHydro: 'Vízhozam betöltése...',
      rapidAlertsTitle: 'Gyors vízállás-változási riasztások',
      chartTitle: 'Vízállás-változási grafikon',
      last7Days: 'Utolsó 7 nap',
      current: 'Jelenlegi',
      alertThreshold: 'Riasztási küszöb',
      waterLabel: 'víz',
      nearFloodWarning: 'Magas vízállás — legyen óvatos a parton.',
      rapidDeltaWarningPrefix: 'Hirtelen vízszintváltozás',
      rapidDeltaWarningSuffix: '24 óra alatt — a halak mélyebb vagy védett helyre húzódnak.',
      waterLevelCm: 'Vízállás (cm)',
      change24hCm: '24 órás változás (cm)',
      waterTempC: 'Vízhőfok (°C)',
      clarityThreshold: 'Víztisztaság / Küszöb (cm)',
      moon7dTitle: 'Holdfázisok — következő 7 nap',
      moon7dSubtitle: 'Szolunáris táplálkozási időszakok',
      editAria: 'Adatok szerkesztése',
      customBadge: 'Élőben hozzáadva',
    },
    maps: {
      title: 'Haladó és offline térképek',
      subtitle: 'Jelölje meg helyeit Európában, kapcsolja be a sólyapályákat, horgászboltokat és halőröket, és mentse offline.',
      myGps: 'Saját GPS-pozíció',
      saveOfflineZone: 'Terület mentése offline',
      downloadingMap: 'Térkép letöltése...',
      offlineMapCount: 'Offline térkép',
      mySpots: 'Saját helyeim',
      boatRamps: 'Csónak sólyapályák',
      baitShops: 'Horgászboltok',
      fishWardens: 'Halőri szolgálat',
      incomingSpotPrefix: 'Ismerőse megosztotta ezt a helyet:',
      incomingSpotSuffix: 'Kattintson a Hely mentése gombra a hozzáadáshoz.',
      dismiss: 'Elvetés',
      savedSpotsTitle: 'Mentett horgászhelyek',
      noSpotsEmpty: 'Érintsen meg egy pontot a fenti térképen az első horgászhely megjelöléséhez.',
      depthLabel: 'Mélység',
      shareFriend: 'Megosztás baráttal',
      poisTitle: 'Fontos pontok Európa folyói mentén',
      markSpotTitle: 'Horgászhely megjelölése',
      selectedCoords: 'Kiválasztott koordináták',
      spotNameLabel: 'Hely neve *',
      spotNamePlaceholder: 'pl. Fűzfás kanyar',
      riverLabel: 'Folyó / Vízterület',
      riverPlaceholder: 'pl. Tisza / Duna',
      depthInputLabel: 'Mélység (m)',
      categoryLabel: 'Hely típusa',
      notesLabel: 'Megjegyzés (megközelítés, meder, akadó)',
      notesPlaceholder: 'pl. Kemény agyagos törés 35 m-re...',
      savingSpot: 'Hely mentése...',
      saveSpot: 'Hely mentése',
      selectedPinPopup: 'Kiválasztott pont',
      msgPointSelected: 'Pont kiválasztva. Adjon nevet és mentse el.',
      msgGpsUnsupported: 'A GPS nem támogatott.',
      msgSearchingGps: 'GPS-pozíció keresése...',
      msgGpsCentered: 'Térkép a GPS-pozícióra igazítva.',
      msgGpsDenied: 'Engedélyezze a helymeghatározást a böngészőben.',
      msgCachingStart: 'Térképrészletek mentése offline használathoz...',
      msgCachingDonePrefix: 'Mentve:',
      msgCachingDoneSuffix: 'térképcsempe az offline horgászathoz.',
      msgCachingError: 'Offline térkép mentése sikertelen.',
      msgEnterName: 'Adja meg a hely nevét.',
      msgSpotSaved: 'Hely elmentve a térképen.',
      msgSpotSaveError: 'Hiba a hely mentésekor.',
      msgLinkCopied: 'Hely linkje másolva — küldje el barátjának!',
      msgCoordsShare: 'Megosztható koordináták',
      poiKindLabels: {
        rampa: 'Csónak sólyapálya',
        prodavnica: 'Horgászbolt',
        ribocuvari: 'Halőri szolgálat',
      },
    },
    catchLog: {
      title: 'Profi horgásznapló',
      subtitle: 'Korlátlan fotók és videók, felszerelés- és csalinyilvántartás, horgásztúrák naplója.',
      tabCatches: 'Fogások',
      tabGear: 'Csalik & felszerelés',
      tabSessions: 'Túrák',
      tabKnots: 'Csomók & szerelékek',
      tabTimers: 'Időzítők',
      totalCatches: 'Összes fogás',
      totalWeight: 'Összsúly',
      biggestCatch: 'Legnagyobb fogás',
      bestCatchesTitle: 'Legjobb rekordfogások',
      speciesBreakdownTitle: 'Statisztika halfajonként',
      pcs: 'db',
      total: 'Összesen',
      max: 'Max',
      noCatchesTitle: 'Még nincs rögzített fogás',
      noCatchesSubtitle: 'Rögzítsen fogást fotókkal, videóval, súllyal, hosszal és GPS-szel.',
      addFirstCatch: 'Első fogás rögzítése',
      photosCount: 'fotó',
      baitPrefix: 'Csali',
      gearPrefix: 'Felszerelés',
      loggedInBook: 'Naplóba mentve',
      baitStatsTitle: 'Csalik eredményessége',
      baitStatsEmpty: 'Adjon hozzá csalikat és rögzítsen fogásokat a statisztikához.',
      catchesCountWord: 'fogás',
      myGearTitle: 'Botjaim, orsóim és csalijaim',
      noGearEmpty: 'Még nincs rögzített felszerelés. Jobbra adhat hozzá újat.',
      addGearCatch: '+1 fogás',
      addGearTitle: 'Felszerelés vagy csali hozzáadása',
      categoryLabel: 'Kategória',
      nameLabel: 'Megnevezés *',
      namePlaceholder: 'pl. Shimano Ultegra vagy Epres bojli',
      specsLabel: 'Adatok (hossz, dobósúly, aroma)',
      specsPlaceholder: 'pl. 3,60 m · 120 g · 0,28 mm',
      notesLabel: 'Megjegyzés',
      notesPlaceholder: 'pl. Tavasszal különösen fogós...',
      saving: 'Mentés...',
      saveGearBtn: 'Mentés a felszerelésbe',
      sessionsTitle: 'Horgásztúrák előzményei',
      noSessionsEmpty: 'Még nincs mentett túra. Jobbra rögzítheti.',
      fishWord: 'hal',
      addSessionTitle: 'Horgásztúra rögzítése',
      sessionTitleLabel: 'Túra neve *',
      sessionTitlePlaceholder: 'pl. Reggeli feederezés a Tiszán',
      riverLabel: 'Folyó *',
      durationLabel: 'Időtartam (óra)',
      fishCountLabel: 'Halak száma',
      totalKgLabel: 'Összsúly (kg)',
      baitLabel: 'Csali és etetőanyag',
      baitPlaceholder: 'Kukorica + méz',
      rodReelLabel: 'Bot / Orsó',
      rodReelPlaceholder: 'Feeder 3,60 m',
      sessionNotesLabel: 'Tapasztalatok',
      sessionNotesPlaceholder: '06:30 és 09:00 között voltak élénk kapások...',
      savingSession: 'Mentés...',
      saveSessionBtn: 'Túra mentése',
    },
    addCatch: {
      title: 'Fogás rögzítése',
      closeAria: 'Bezárás',
      speciesLabel: 'Halfaj',
      customSpeciesPlaceholder: 'Írja be a halfaj nevét',
      weightLabel: 'Súly (kg) *',
      lengthLabel: 'Hossz (cm)',
      optionalPlaceholder: 'Opcionális',
      mediaLabel: 'Fogás fotói és videója',
      addPhotos: 'Fotók hozzáadása',
      addVideo: 'Videó hozzáadása',
      videoAdded: 'Videó csatolva ✓',
      identifyFishBtn: 'Halfaj felismerése fotóról',
      identifyingFish: 'Halfaj felismerése...',
      identifiedPrefix: 'Felismerve',
      identifyEstimate: 'Becslés',
      identifyUncertain: 'Nem egyértelmű — válassza ki fent a fajt.',
      identifyNeedsNet: 'A fotós felismeréshez internet szükséges.',
      removeVideo: 'Videó eltávolítása',
      baitLabel: 'Csali / Etetőanyag',
      baitPlaceholder: 'pl. Epres bojli 18 mm',
      gearLabel: 'Bot / Felszerelés',
      gearPlaceholder: 'pl. Feeder 3,60 m',
      locationLabel: 'Helyszín / Vízterület *',
      locationPlaceholder: 'pl. Tisza, Szeged',
      notesLabel: 'Megjegyzés',
      notesPlaceholder: 'pl. 3 m mélység, hajnalban kapta el...',
      cancel: 'Mégse',
      saveCatch: 'Fogás mentése',
      savingCatch: 'Mentés...',
      errSpecies: 'Adja meg a halfajt.',
      errWeight: 'Adjon meg érvényes súlyt kg-ban.',
      errLocation: 'Adja meg a folyó vagy hely nevét.',
      errPhotoProcess: 'Nem sikerült feldolgozni a fotókat.',
      errVideoTooBig: 'A videó túl nagy (max 25 MB).',
      errVideoLoad: 'Hiba a videó betöltésekor.',
      errSave: 'Hiba a fogás mentésekor.',
      gpsUnsupported: 'A GPS nem támogatott.',
      gpsSearching: 'Koordináták keresése...',
      gpsSaved: 'GPS helyzet mentve.',
      gpsDenied: 'Engedélyezze a helymeghatározást.',
    },
    knots: {
      title: 'Offline csomó- és szerelék-útmutató',
      subtitle: 'Internet nélkül is mindig elérhető a parton — megbízható csomók lépésről lépésre.',
    },
    license: {
      title: 'Engedélyek, szabályok és felkészülés',
      subtitle: 'Digitális engedély QR-kóddal, tilalmi naptár és méretkorlátozások, ellenőrzőlista és költségek.',
      tabLicense: 'Engedély & QR',
      tabRegulations: 'Tilalom & méretek',
      tabPrep: 'Lista & költségek',
      activeCountWord: 'aktív',
      savedLicensesTitle: 'Mentett engedélyek',
      noLicensesTitle: 'Még nincs mentett engedély',
      noLicensesSubtitle: 'Fotózza le engedélyét vagy töltse ki a jobb oldali űrlapot QR-kódhoz.',
      digitalLicenseLabel: 'Digitális horgászengedély',
      numPrefix: 'Sz.',
      holderLabel: 'Tulajdonos',
      validUntilLabel: 'Érvényes eddig',
      issuerLabel: 'Kibocsátó / Egyesület',
      fishingAreaLabel: 'Víztérkód / Terület',
      categoryLabel: 'Kategória',
      qrCaption: 'QR-kód gyors ellenőrzéshez',
      scanOrAddTitle: 'Engedély beolvasása vagy hozzáadása',
      scanningText: 'Adatok kiolvasása...',
      scanBtnText: 'Fotózás / kép kiválasztása',
      licNumberLabel: 'Engedély száma *',
      licNumberPlaceholder: 'pl. HU-2026-14892',
      validUntilInputLabel: 'Érvényes eddig (emlékeztető)',
      holderInputLabel: 'Teljes név *',
      holderPlaceholder: 'Horgász teljes neve',
      issuerInputLabel: 'Szövetség / Kibocsátó',
      issuerPlaceholder: 'pl. Országos Horgász Szövetség',
      areaInputLabel: 'Horgászterület',
      areaPlaceholder: 'pl. Duna / Tisza',
      categoryInputLabel: 'Kategória',
      defaultCategory: 'Rekreációs horgászat',
      savingLicense: 'Mentés...',
      saveLicense: 'Engedély mentése',
      scanSuccess: 'Adatok kiolvasva! Ellenőrizze és mentse el.',
      scanManualFallback: 'Kép mentve. Ellenőrizze vagy töltse ki az adatokat.',
      scanOfflineError: 'Kép mentve. Kézzel is beírhatja az adatokat.',
      errRequiredFields: 'Adja meg az engedély számát és a tulajdonos nevét.',
      saveSuccess: 'Engedély elmentve QR-kóddal és lejárati értesítővel.',
      errSaveLicense: 'Hiba az engedély mentésekor.',
      expNoDate: 'Lejárati dátum nincs megadva',
      expValidPrefix: 'Érvényes:',
      expExpiredPrefix: 'Lejárt',
      expExpiredSuffix: 'napja — újítsa meg',
      expSoonPrefix: 'Emlékeztető: lejár',
      expSoonSuffix: 'nap múlva',
      expActivePrefix: 'Érvényes még',
      expDaysWord: 'napig',
      regTitle: 'Tilalmi idők, legkisebb méretek és napi darabszámok',
      regSubtitle: 'Tájékoztató az európai édesvízi fajokhoz (mindig ellenőrizze a helyi vízterületi rendet).',
      regSearchPlaceholder: 'Faj keresése...',
      regOnlyClosed: 'Ma tilalom alatt',
      closedSeasonLabel: 'Tilalmi idő',
      permanentBan: 'Egész évben védett',
      inClosedToday: 'Ma tilalom alatt',
      openForFishing: 'Fogható',
      minSizeLabel: 'Legkisebb méret',
      noMinSize: 'Nincs',
      dailyLimitLabel: 'Napi limit',
      checklistTitle: 'Indulás előtti ellenőrzőlista',
      checklistSubtitle: 'Ellenőrizze a felszerelést és az iratokat indulás előtt.',
      resetChecklistTitle: 'Összes jelölés törlése',
      reset: 'Visszaállítás',
      addCheckPlaceholder: 'Új tétel (pl. Termosz)',
      add: 'Hozzáadás',
      expensesTitle: 'Horgászati költségek nyilvántartása',
      expensesSubtitle: 'Engedélyek, csalik, felszerelés, autó- és csónaküzemanyag, étel és ital.',
      total: 'Összesen',
      expenseItemLabel: 'Tétel *',
      expenseItemPlaceholder: 'pl. Bojli és etetőanyag 3 kg',
      expenseCategoryLabel: 'Kategória',
      expenseAmountPlaceholder: 'Összeg',
      addingExpense: 'Hozzáadás...',
      addExpense: 'Költség hozzáadása',
      noExpensesEmpty: 'Még nem rögzített költséget ebben a szezonban.',
      currencyCode: 'HUF / EUR',
    },
  },
  ...TRANSLATIONS_LATIN_OTHER,
  ...TRANSLATIONS_PL_NL_RO,
};
