import { LanguageCode } from '../types/fishing';
import { PHASE_B_PL_NL_RO } from './translationsPlNlRo';

export interface PhaseBTranslations {
  // Prognoza 5 sub-tabs
  subTabForecastToday: string;
  subTabWeather: string;
  subTabWaterLevel: string;
  subTabMoon: string;
  subTabWhatToFish: string;
  todayWaterStripTitle: string;
  seeMultiDayForecast: string;
  openWeatherTab: string;
  openWaterTab: string;
  openMoonTab: string;
  openWhatToFishTab: string;

  // Weather & Storm tab
  weatherTitle: string;
  weatherSubtitle: string;
  alertNoneTitle: string;
  alertNoneDesc: string;
  alertYellowLabel: string;
  alertOrangeLabel: string;
  alertRedLabel: string;
  boatSafetyTitle: string;
  boatSafe: string;
  boatCaution: string;
  boatDanger: string;
  windGustsLabel: string;
  sunriseSunsetLabel: string;
  uvVisibilityLabel: string;
  hourly48Title: string;
  daily7Title: string;
  rainRadarTitle: string;
  rainRadarSubtitle: string;
  radarToggleOn: string;
  radarToggleOff: string;
  stormBannerCta: string;

  // Water level upgraded view
  relatedRiversTitle: string;
  relatedRiversSubtitle: string;
  clickToFocusRiver: string;
  water7dMin: string;
  water7dAvg: string;
  water7dMax: string;
  floodLineLabel: string;

  // Moon & Solunar tab
  moonTabTitle: string;
  moonTabSubtitle: string;
  moonTodayTitle: string;
  moonMajorPeriods: string;
  moonMinorPeriods: string;
  moon7dOverview: string;
  moon30dCalendar: string;
  moonBestDaysHint: string;
  moonRatingHigh: string;
  moonRatingModerate: string;
  moonRatingCalm: string;

  // What to Fish 7-day planner
  whatToFishTitle: string;
  whatToFishSubtitle: string;
  bestDayOfWeek: string;
  viewByDay: string;
  viewBySpecies: string;
  inClosedSeason: string;
  permanentBanBadge: string;
  legalToFish: string;
  overallScore: string;

  // Maps upgrades
  mapLayerStandard: string;
  mapLayerSatellite: string;
  mapLayerTopo: string;
  mapSearchPlaceholder: string;
  mapSearchBtn: string;
  mapRulerStart: string;
  mapRulerStop: string;
  mapRulerClear: string;
  mapRulerDistance: string;
  mapExpand: string;
  mapCollapse: string;
  mapBoatRamps: string;
  mapAddBoatRamp: string;
  mapRampSurface: string;
  mapRampConcrete: string;
  mapRampGravel: string;
  mapRampDirt: string;
  mapRampPontoon: string;
  mapZoneInsideAlarm: string;
  mapZoneNearWarn: string;
  mapPoachingTab: string;
  mapPoachingPublicNote: string;
  mapPoachingActivePins: string;
  mapNavigateGmaps: string;
  mapEditSpot: string;
  mapSponsorPin: string;
  mapCommercialPin: string;
  mapCompetitionPin: string;

  // Dnevnik & Dozvola upgrades
  diaryTabCatches: string;
  diaryTabTripsFeeding: string;
  diaryTabGearChecklist: string;
  diaryTabWaterTools: string;
  diaryTabExpenses: string;
  catchReleasedLabel: string;
  catchReleasedStats: string;
  catchEditBtn: string;
  catchShareToForum: string;
  catchShareSuccess: string;
  catchExportCsv: string;
  catchPrintDiary: string;
  licenseDaysLeft: string;
  licenseExpiresSoon: string;
  licenseExpired: string;
  closedSeasonMatrixTitle: string;
  closedSeasonMatrixSubtitle: string;
  filterAllSpecies: string;
  filterClosedToday: string;
  filterPermanentBan: string;
  filterAllowedToday: string;
  statusClosedNow: string;
  statusPermanentBan: string;
  statusSoonClosed: string;
  statusAllowedNow: string;
  todayColumnLabel: string;

  // Forum Topic Rooms
  forumSearchTopics: string;
  forumOpenNewTopic: string;
  forumBackToTopics: string;
  forumMessagesCount: string;
  forumTopicRoomHint: string;

  // Vode & Kupovi + Leagues
  subTabCompCalendar: string;
  subTabCompLive: string;
  subTabCompLeagues: string;
  subTabCompCommercial: string;
  leagueScoringPointsDesc: string;
  leagueScoringSectorAsc: string;
  leagueSponsorLabel: string;
  leagueBigFishLabel: string;
  leagueSharePrint: string;

  // Admin & Auth
  adminTabMapField: string;
  adminTabLeaguesWaters: string;
  adminTabForumMod: string;
  adminTabSiteSettings: string;
  regVisLabel: string;
  regVisAll: string;
  regVisUnregistered: string;
  regVisHidden: string;
  authGoogleBtn: string;
  authFacebookBtn: string;
  authEmailSignInTab: string;
  authCreateAccountTab: string;
  authFacebookHint: string;
}

const SR: PhaseBTranslations = {
  subTabForecastToday: 'Prognoza',
  subTabWeather: 'Vreme',
  subTabWaterLevel: 'Vodostaj',
  subTabMoon: 'Mesečeve mene',
  subTabWhatToFish: 'Šta loviti (7d)',
  todayWaterStripTitle: 'Vodostaj za danas',
  seeMultiDayForecast: 'Otvori višednevni pregled →',
  openWeatherTab: 'Detaljno vreme i nevreme →',
  openWaterTab: '7-dnevni dijagrami reka →',
  openMoonTab: '30-dnevni solunarni kalendar →',
  openWhatToFishTab: 'Planer za narednih 7 dana →',

  weatherTitle: 'Vreme, Meteo-Alarm i Radar',
  weatherSubtitle: 'Praćenje nevremena, udara vetra, padavina i bezbednosti na vodi u narednih 48 sati i 7 dana.',
  alertNoneTitle: 'Nema upozorenja na nevreme',
  alertNoneDesc: 'Vremenski uslovi su mirni za bezbedan boravak na obali i u čamcu.',
  alertYellowLabel: 'ŽUTO UPOZORENJE · Oprez na vodi',
  alertOrangeLabel: 'NARANDŽASTO UPOZORENJE · Pogoršanje vremena',
  alertRedLabel: 'CRVENO UPOZORENJE · Opasno nevreme!',
  boatSafetyTitle: 'Bezbednost čamca i obale',
  boatSafe: 'Mirno — bezbedno za čamac i obalu',
  boatCaution: 'Oprez — pojačan vetar / talasi',
  boatDanger: 'Opasnost — izađite sa vode odmah!',
  windGustsLabel: 'Udari vetra',
  sunriseSunsetLabel: 'Izlazak / Zalazak sunca',
  uvVisibilityLabel: 'UV indeks / Vidljivost',
  hourly48Title: 'Prognoza po satima (narednih 48h)',
  daily7Title: '7-dnevna vremenska prognoza',
  rainRadarTitle: 'Radarski prikaz padavina uživo',
  rainRadarSubtitle: 'Sloj kišnih oblaka u realnom vremenu (RainViewer).',
  radarToggleOn: 'Radar uključen',
  radarToggleOff: 'Uključi radar padavina',
  stormBannerCta: 'Vidi detalje nevremena →',

  relatedRiversTitle: 'Uporedni vodostaj: reke i pritoke',
  relatedRiversSubtitle: 'Brzi 7-dnevni pregled 4 srodne reke i pritoke — klikni na bilo koji dijagram za detalje.',
  clickToFocusRiver: 'Klikni za glavni pregled',
  water7dMin: '7d Min',
  water7dAvg: 'Prosek',
  water7dMax: '7d Max',
  floodLineLabel: 'Granica odbrane',

  moonTabTitle: 'Mesečeve mene i solunarni kalendar',
  moonTabSubtitle: 'Glavni i sporedni periodi hranjenja ribe danas, za 7 dana i ceo mesec (30 dana).',
  moonTodayTitle: 'Današnja faza meseca',
  moonMajorPeriods: 'Glavni periodi (Major)',
  moonMinorPeriods: 'Sporedni periodi (Minor)',
  moon7dOverview: 'Narednih 7 dana',
  moon30dCalendar: '30-dnevni solunarni kalendar',
  moonBestDaysHint: 'Zeleno označeni dani imaju najjaču solunarnu aktivnost (pun i mlad mesec).',
  moonRatingHigh: 'Visoka aktivnost',
  moonRatingModerate: 'Umerena',
  moonRatingCalm: 'Mirna',

  whatToFishTitle: 'Šta loviti u narednih 7 dana',
  whatToFishSubtitle: 'Retrospektiva vremena, pritiska, vodostaja, mesečevih mena i lovostaja za svaku vrstu.',
  bestDayOfWeek: 'Najbolji dan u nedelji',
  viewByDay: 'Po danima',
  viewBySpecies: 'Po vrsti ribe',
  inClosedSeason: 'U lovostaju',
  permanentBanBadge: 'Trajna zabrana',
  legalToFish: 'Dozvoljen lov',
  overallScore: 'Ocena dana',

  mapLayerStandard: 'Standard',
  mapLayerSatellite: 'Satelit',
  mapLayerTopo: 'Topo',
  mapSearchPlaceholder: 'Pretraži reku, jezero ili mesto u Evropi...',
  mapSearchBtn: 'Nađi',
  mapRulerStart: 'Lenjir (izmeri daljinu)',
  mapRulerStop: 'Završi merenje',
  mapRulerClear: 'Obriši liniju',
  mapRulerDistance: 'Izmerena udaljenost',
  mapExpand: 'Proširi mapu',
  mapCollapse: 'Smanji mapu',
  mapBoatRamps: 'Rampe za čamce',
  mapAddBoatRamp: '+ Dodaj rampu za čamac',
  mapRampSurface: 'Podloga rampe',
  mapRampConcrete: 'Beton',
  mapRampGravel: 'Šljunak',
  mapRampDirt: 'Zemlja',
  mapRampPontoon: 'Ponton / Pristan',
  mapZoneInsideAlarm: 'PAŽNJA: Nalaziš se u zoni zabrane! Pecanje na ovoj lokaciji je ZABRANJENO.',
  mapZoneNearWarn: 'OPREZ: Približavaš se granici zone zabrane / zimovnika.',
  mapPoachingTab: 'Prijavi krivolov',
  mapPoachingPublicNote: 'Javna oznaka na mapi prikazuje samo vrstu problema, reku i lokaciju — tvoje ime i nalog su 100% zaštićeni i skriveni.',
  mapPoachingActivePins: 'Aktivne prijave na mapi (7 dana)',
  mapNavigateGmaps: 'Navigacija (Google Maps)',
  mapEditSpot: 'Izmeni mesto',
  mapSponsorPin: 'Generalni sponzor',
  mapCommercialPin: 'Komercijalna voda',
  mapCompetitionPin: 'Takmičenje / Kup',

  diaryTabCatches: 'Ulovi & Rekordi',
  diaryTabTripsFeeding: 'Izlazci & Prihrana',
  diaryTabGearChecklist: 'Oprema & Čeklista',
  diaryTabWaterTools: 'Alati na vodi',
  diaryTabExpenses: 'Troškovi',
  catchReleasedLabel: 'Vraćena u vodu (Uhvati i pusti)',
  catchReleasedStats: 'Vraćeno (C&R)',
  catchEditBtn: 'Izmeni',
  catchShareToForum: 'Podeli na Forum',
  catchShareSuccess: 'Ulov je objavljen na Forumu (bez tajnih GPS koordinata)!',
  catchExportCsv: 'Izvezi CSV',
  catchPrintDiary: 'Štampaj godišnji dnevnik',
  licenseDaysLeft: 'Dozvola važi još',
  licenseExpiresSoon: 'Dozvola uskoro ističe!',
  licenseExpired: 'Dozvola je istekla!',
  closedSeasonMatrixTitle: 'Godišnji kalendar lovostaja (I – XII)',
  closedSeasonMatrixSubtitle: 'Automatski prati današnji datum — vrste koje su danas u zabrani su uokvirene crveno.',
  filterAllSpecies: 'Sve vrste',
  filterClosedToday: 'Danas u zabrani',
  filterPermanentBan: 'Trajna zabrana',
  filterAllowedToday: 'Dozvoljeno danas',
  statusClosedNow: 'U ZABRANI',
  statusPermanentBan: 'TRAJNA ZABRANA',
  statusSoonClosed: 'USKORO ZABRANA',
  statusAllowedNow: 'Dozvoljeno',
  todayColumnLabel: 'DANAS',

  forumSearchTopics: 'Pretraži teme po nazivu, reci ili autoru...',
  forumOpenNewTopic: '+ Otvori novu temu',
  forumBackToTopics: '← Nazad na sve teme',
  forumMessagesCount: 'poruka',
  forumTopicRoomHint: 'Klikni na bilo koju temu da uđeš u njenu sobu i ćaskanje.',

  subTabCompCalendar: 'Kalendar takmičenja',
  subTabCompLive: 'Prati uživo',
  subTabCompLeagues: 'Lige i tabele',
  subTabCompCommercial: 'Komercijalne vode',
  leagueScoringPointsDesc: 'Klasični bodovi (više bodova = bolji plasman)',
  leagueScoringSectorAsc: 'Sektorski / kazneni (manje bodova = bolji plasman)',
  leagueSponsorLabel: 'Sponzor lige',
  leagueBigFishLabel: 'Najveća riba (Big Fish)',
  leagueSharePrint: 'Štampaj / Podeli tabelu',

  adminTabMapField: 'Mapa & Teren',
  adminTabLeaguesWaters: 'Lige & Vode',
  adminTabForumMod: 'Forum',
  adminTabSiteSettings: 'Podešavanja',
  regVisLabel: 'Vidljivost Registracionog centra u sekciji Organizacije',
  regVisAll: 'Svi korisnici vide Registracioni centar',
  regVisUnregistered: 'Samo neregistrovani korisnici (sakrij učlanjenima)',
  regVisHidden: 'Potpuno sakriveno (osim za Admina)',
  authGoogleBtn: 'Nastavi preko Google (Gmail)',
  authFacebookBtn: 'Nastavi preko Facebook-a',
  authEmailSignInTab: 'Prijava emailom',
  authCreateAccountTab: 'Napravi nalog',
  authFacebookHint: 'Prijavi se putem Google (Gmail) naloga ili napravi nalog sa bilo kojom email adresom.',
};

const EN: PhaseBTranslations = {
  subTabForecastToday: 'Forecast',
  subTabWeather: 'Weather',
  subTabWaterLevel: 'Water Level',
  subTabMoon: 'Moon Phases',
  subTabWhatToFish: 'What to Fish (7d)',
  todayWaterStripTitle: 'Today’s Water Level',
  seeMultiDayForecast: 'Open multi-day view →',
  openWeatherTab: 'Storm alerts & 48h weather →',
  openWaterTab: '7-day river charts →',
  openMoonTab: '30-day solunar calendar →',
  openWhatToFishTab: '7-day fishing planner →',

  weatherTitle: 'Weather, Storm Alerts & Live Radar',
  weatherSubtitle: '48-hour storm monitoring, wind gusts, precipitation, and boat safety.',
  alertNoneTitle: 'No severe weather warnings',
  alertNoneDesc: 'Weather conditions are calm and safe for shore and boat fishing.',
  alertYellowLabel: 'YELLOW ALERT · Caution on water',
  alertOrangeLabel: 'ORANGE ALERT · Deteriorating weather',
  alertRedLabel: 'RED ALERT · Severe storm danger!',
  boatSafetyTitle: 'Boat & Shore Safety',
  boatSafe: 'Calm — safe for boat and shore',
  boatCaution: 'Caution — gusty wind / choppy water',
  boatDanger: 'Danger — leave open water immediately!',
  windGustsLabel: 'Wind gusts',
  sunriseSunsetLabel: 'Sunrise / Sunset',
  uvVisibilityLabel: 'UV Index / Visibility',
  hourly48Title: 'Hourly Forecast (next 48h)',
  daily7Title: '7-Day Weather Forecast',
  rainRadarTitle: 'Live Precipitation Radar',
  rainRadarSubtitle: 'Real-time rain cloud overlay powered by RainViewer.',
  radarToggleOn: 'Radar active',
  radarToggleOff: 'Show rain radar',
  stormBannerCta: 'View storm details →',

  relatedRiversTitle: 'Comparative Water Levels: Rivers & Tributaries',
  relatedRiversSubtitle: 'Quick 7-day comparison of 4 related rivers and tributaries — click any chart to focus.',
  clickToFocusRiver: 'Click to inspect',
  water7dMin: '7d Min',
  water7dAvg: 'Average',
  water7dMax: '7d Max',
  floodLineLabel: 'Flood level',

  moonTabTitle: 'Moon Phases & Solunar Calendar',
  moonTabSubtitle: 'Major and minor fish feeding windows for today, 7 days, and the full 30-day cycle.',
  moonTodayTitle: 'Today’s Moon Phase',
  moonMajorPeriods: 'Major Feeding Windows',
  moonMinorPeriods: 'Minor Feeding Windows',
  moon7dOverview: 'Next 7 Days',
  moon30dCalendar: '30-Day Solunar Calendar',
  moonBestDaysHint: 'Highlighted green days mark peak solunar activity (Full & New Moon).',
  moonRatingHigh: 'High activity',
  moonRatingModerate: 'Moderate',
  moonRatingCalm: 'Calm',

  whatToFishTitle: 'What to Fish Over the Next 7 Days',
  whatToFishSubtitle: 'Combined weather, pressure, water level, moon phase, and closed-season planner.',
  bestDayOfWeek: 'Best day of the week',
  viewByDay: 'By Day',
  viewBySpecies: 'By Species',
  inClosedSeason: 'Closed season',
  permanentBanBadge: 'Permanent ban',
  legalToFish: 'Open season',
  overallScore: 'Day rating',

  mapLayerStandard: 'Standard',
  mapLayerSatellite: 'Satellite',
  mapLayerTopo: 'Topo',
  mapSearchPlaceholder: 'Search any river, lake, or town in Europe...',
  mapSearchBtn: 'Find',
  mapRulerStart: 'Distance ruler',
  mapRulerStop: 'Stop measuring',
  mapRulerClear: 'Clear line',
  mapRulerDistance: 'Measured distance',
  mapExpand: 'Expand map',
  mapCollapse: 'Compact map',
  mapBoatRamps: 'Boat Ramps',
  mapAddBoatRamp: '+ Add Boat Ramp',
  mapRampSurface: 'Ramp surface',
  mapRampConcrete: 'Concrete',
  mapRampGravel: 'Gravel',
  mapRampDirt: 'Dirt / Bank',
  mapRampPontoon: 'Pontoon / Dock',
  mapZoneInsideAlarm: 'WARNING: You are inside a restricted sanctuary zone! Fishing is PROHIBITED here.',
  mapZoneNearWarn: 'CAUTION: Approaching a restricted zone / winter sanctuary boundary.',
  mapPoachingTab: 'Report Poaching',
  mapPoachingPublicNote: 'Public map pins display only incident type, river, and location — your name and account stay 100% private.',
  mapPoachingActivePins: 'Active map alerts (7 days)',
  mapNavigateGmaps: 'Navigate (Google Maps)',
  mapEditSpot: 'Edit spot',
  mapSponsorPin: 'General Sponsor',
  mapCommercialPin: 'Commercial Water',
  mapCompetitionPin: 'Competition / Cup',

  diaryTabCatches: 'Catches & Records',
  diaryTabTripsFeeding: 'Trips & Feeding',
  diaryTabGearChecklist: 'Gear & Checklist',
  diaryTabWaterTools: 'On-Water Tools',
  diaryTabExpenses: 'Expenses',
  catchReleasedLabel: 'Catch & Release (returned safely)',
  catchReleasedStats: 'Released (C&R)',
  catchEditBtn: 'Edit',
  catchShareToForum: 'Share to Forum',
  catchShareSuccess: 'Catch shared to Forum (secret GPS coordinates stripped)!',
  catchExportCsv: 'Export CSV',
  catchPrintDiary: 'Print Annual Diary',
  licenseDaysLeft: 'License valid for',
  licenseExpiresSoon: 'License expires soon!',
  licenseExpired: 'License expired!',
  closedSeasonMatrixTitle: 'Annual Closed-Season Calendar (I – XII)',
  closedSeasonMatrixSubtitle: 'Tracks today’s date automatically — species currently under ban are highlighted in red.',
  filterAllSpecies: 'All species',
  filterClosedToday: 'Closed today',
  filterPermanentBan: 'Permanent ban',
  filterAllowedToday: 'Open today',
  statusClosedNow: 'CLOSED',
  statusPermanentBan: 'PERMANENT BAN',
  statusSoonClosed: 'CLOSING SOON',
  statusAllowedNow: 'Open',
  todayColumnLabel: 'TODAY',

  forumSearchTopics: 'Search topics by title, river, or author...',
  forumOpenNewTopic: '+ Start New Topic',
  forumBackToTopics: '← Back to all topics',
  forumMessagesCount: 'messages',
  forumTopicRoomHint: 'Click any topic to enter its dedicated discussion room.',

  subTabCompCalendar: 'Competition Calendar',
  subTabCompLive: 'Watch Live',
  subTabCompLeagues: 'Leagues & Tables',
  subTabCompCommercial: 'Commercial Waters',
  leagueScoringPointsDesc: 'Classic points (higher points rank first)',
  leagueScoringSectorAsc: 'Sector / penalty points (lower points rank first)',
  leagueSponsorLabel: 'League sponsor',
  leagueBigFishLabel: 'Big Fish',
  leagueSharePrint: 'Print / Share Standings',

  adminTabMapField: 'Map & Field',
  adminTabLeaguesWaters: 'Leagues & Waters',
  adminTabForumMod: 'Forum',
  adminTabSiteSettings: 'Settings',
  regVisLabel: 'Registration Center visibility in Organizations',
  regVisAll: 'Visible to all users',
  regVisUnregistered: 'Unregistered users only (hide for club members)',
  regVisHidden: 'Hidden for everyone (Admin only)',
  authGoogleBtn: 'Continue with Google (Gmail)',
  authFacebookBtn: 'Continue with Facebook',
  authEmailSignInTab: 'Email Sign In',
  authCreateAccountTab: 'Create Account',
  authFacebookHint: 'Sign in with Google (Gmail) or create an account with any email address.',
};

const DE: PhaseBTranslations = {
  ...EN,
  subTabForecastToday: 'Prognose',
  subTabWeather: 'Wetter',
  subTabWaterLevel: 'Pegelstand',
  subTabMoon: 'Mondphasen',
  subTabWhatToFish: 'Was angeln (7T)',
  todayWaterStripTitle: 'Heutiger Pegelstand',
  seeMultiDayForecast: 'Mehrtagesansicht öffnen →',
  openWeatherTab: 'Unwetter & 48h Wetter →',
  openWaterTab: '7-Tage-Pegeldiagramme →',
  openMoonTab: '30-Tage-Solunarkalender →',
  openWhatToFishTab: '7-Tage-Angelplaner →',
  weatherTitle: 'Wetter, Unwetterwarnung & Regenradar',
  weatherSubtitle: '48-Stunden-Sturmwarnung, Windböen, Niederschlag und Bootssicherheit.',
  alertNoneTitle: 'Keine Unwetterwarnung',
  alertNoneDesc: 'Ruhige Wetterbedingungen für Ufer- und Bootsangler.',
  alertYellowLabel: 'GELBE WARNUNG · Vorsicht am Wasser',
  alertOrangeLabel: 'ORANGE WARNUNG · Wetterverschlechterung',
  alertRedLabel: 'ROTE WARNUNG · Schwere Gewittergefahr!',
  boatSafetyTitle: 'Boots- & Ufersicherheit',
  boatSafe: 'Ruhig — sicher für Boot und Ufer',
  boatCaution: 'Vorsicht — starke Böen / Wellengang',
  boatDanger: 'Gefahr — Wasser sofort verlassen!',
  windGustsLabel: 'Windböen',
  sunriseSunsetLabel: 'Sonnenauf- / -untergang',
  hourly48Title: 'Stündliche Prognose (48h)',
  daily7Title: '7-Tage-Wetterprognose',
  rainRadarTitle: 'Live-Niederschlagsradar',
  relatedRiversTitle: 'Pegelvergleich: Flüsse & Nebenflüsse',
  relatedRiversSubtitle: '7-Tage-Überblick über 4 verwandte Flüsse — zum Wechseln anklicken.',
  moonTabTitle: 'Mondphasen & Solunarkalender',
  moonMajorPeriods: 'Hauptbeißzeiten (Major)',
  moonMinorPeriods: 'Nebenbeißzeiten (Minor)',
  moon7dOverview: 'Nächste 7 Tage',
  moon30dCalendar: '30-Tage-Solunarkalender',
  whatToFishTitle: 'Was in den nächsten 7 Tagen angeln',
  bestDayOfWeek: 'Bester Tag der Woche',
  viewByDay: 'Nach Tagen',
  viewBySpecies: 'Nach Fischart',
  inClosedSeason: 'Schonzeit',
  permanentBanBadge: 'Ganzjährig geschont',
  legalToFish: 'Frei zum Angeln',
  mapLayerSatellite: 'Satellit',
  mapSearchPlaceholder: 'Fluss, See oder Ort in Europa suchen...',
  mapSearchBtn: 'Suchen',
  mapRulerStart: 'Entfernung messen',
  mapRulerStop: 'Messen beenden',
  mapBoatRamps: 'Bootsrampen',
  mapAddBoatRamp: '+ Bootsrampe hinzufügen',
  mapZoneInsideAlarm: 'ACHTUNG: Sie befinden sich in einer Sperrzone! Angeln ist hier VERBOTEN.',
  mapZoneNearWarn: 'VORSICHT: Sie nähern sich einer Sperrzone / Winterlager.',
  mapPoachingTab: 'Wilderei melden',
  diaryTabCatches: 'Fänge & Rekorde',
  diaryTabTripsFeeding: 'Ausflüge & Futter',
  diaryTabGearChecklist: 'Ausrüstung & Liste',
  diaryTabWaterTools: 'Werkzeuge',
  diaryTabExpenses: 'Kosten',
  catchReleasedLabel: 'Zurückgesetzt (Catch & Release)',
  catchEditBtn: 'Bearbeiten',
  catchShareToForum: 'Im Forum teilen',
  closedSeasonMatrixTitle: 'Jahres-Schonzeitenkalender (I – XII)',
  filterAllSpecies: 'Alle Arten',
  filterClosedToday: 'Heute Schonzeit',
  filterPermanentBan: 'Dauerverbot',
  filterAllowedToday: 'Heute erlaubt',
  statusClosedNow: 'SCHONZEIT',
  statusPermanentBan: 'GANZJÄHRIG GESCHONT',
  statusSoonClosed: 'BALD SCHONZEIT',
  statusAllowedNow: 'Erlaubt',
  todayColumnLabel: 'HEUTE',
  forumSearchTopics: 'Themen durchsuchen...',
  forumOpenNewTopic: '+ Neues Thema erstellen',
  forumBackToTopics: '← Zurück zu allen Themen',
  subTabCompCalendar: 'Wettkampfkalender',
  subTabCompLive: 'Live verfolgen',
  subTabCompLeagues: 'Ligen & Tabellen',
  subTabCompCommercial: 'Kommerzielle Gewässer',
  adminTabMapField: 'Karte & Revier',
  adminTabLeaguesWaters: 'Ligen & Gewässer',
  adminTabSiteSettings: 'Einstellungen',
  authGoogleBtn: 'Mit Google (Gmail) fortfahren',
  authFacebookBtn: 'Mit Facebook fortfahren',
  authEmailSignInTab: 'E-Mail Anmeldung',
  authCreateAccountTab: 'Konto erstellen',
};

const SK: PhaseBTranslations = {
  ...EN,
  subTabForecastToday: 'Predpoveď',
  subTabWeather: 'Počasie',
  subTabWaterLevel: 'Vodný stav',
  subTabMoon: 'Fázy mesiaca',
  subTabWhatToFish: 'Čo loviť (7d)',
  todayWaterStripTitle: 'Dnešný vodný stav',
  weatherTitle: 'Počasie, Výstrahy pred búrkou a Radar',
  alertNoneTitle: 'Žiadne výstrahy pred búrkou',
  alertYellowLabel: 'ŽLTÁ VÝSTRAHA · Opatrnosť pri vode',
  alertOrangeLabel: 'ORANŽOVÁ VÝSTRAHA · Zhoršenie počasia',
  alertRedLabel: 'ČERVENÁ VÝSTRAHA · Nebezpečná búrka!',
  boatSafetyTitle: 'Bezpečnosť člna a brehu',
  boatSafe: 'Pokojné — bezpečné pre čln aj breh',
  boatCaution: 'Pozor — silnejšie nárazy vetra',
  boatDanger: 'Nebezpečenstvo — okamžite opustite vodu!',
  relatedRiversTitle: 'Porovnanie riek a prítokov',
  moonTabTitle: 'Fázy mesiaca a solunárny kalendár',
  whatToFishTitle: 'Čo loviť v najbližších 7 dňoch',
  bestDayOfWeek: 'Najlepší deň v týždni',
  viewByDay: 'Podľa dní',
  viewBySpecies: 'Podľa druhu ryby',
  mapBoatRamps: 'Rampy pre člny',
  mapAddBoatRamp: '+ Pridať rampu',
  mapPoachingTab: 'Nahlásiť pytliactvo',
  mapZoneInsideAlarm: 'POZOR: Nachádzate sa v zakázanej zóne! Rybolov je tu ZAKÁZANÝ.',
  diaryTabCatches: 'Úlovky a rekordy',
  diaryTabTripsFeeding: 'Vychádzky a kŕmenie',
  diaryTabGearChecklist: 'Výbava a zoznam',
  diaryTabWaterTools: 'Nástroje pri vode',
  diaryTabExpenses: 'Výdavky',
  closedSeasonMatrixTitle: 'Ročný kalendár hájenia rýb (I – XII)',
  statusClosedNow: 'HÁJENÁ',
  statusPermanentBan: 'CELOROČNÝ ZÁKAZ',
  statusSoonClosed: 'ČOSKORO HÁJENÁ',
  statusAllowedNow: 'Povolené',
  todayColumnLabel: 'DNES',
  forumOpenNewTopic: '+ Otvoriť novú tému',
  forumBackToTopics: '← Späť na všetky témy',
  subTabCompCalendar: 'Kalendár pretekov',
  subTabCompLive: 'Sledovať naživo',
  subTabCompLeagues: 'Ligy a tabuľky',
  subTabCompCommercial: 'Súkromné revíry',
  authGoogleBtn: 'Pokračovať cez Google (Gmail)',
  authFacebookBtn: 'Pokračovať cez Facebook',
  authEmailSignInTab: 'Prihlásenie e-mailom',
  authCreateAccountTab: 'Vytvoriť účet',
};

const HU: PhaseBTranslations = {
  ...EN,
  subTabForecastToday: 'Előrejelzés',
  subTabWeather: 'Időjárás',
  subTabWaterLevel: 'Vízállás',
  subTabMoon: 'Holdfázisok',
  subTabWhatToFish: 'Mit fogjunk (7n)',
  todayWaterStripTitle: 'Mai vízállás',
  weatherTitle: 'Időjárás, Viharjelzés és Esőradar',
  alertNoneTitle: 'Nincs viharjelzés',
  alertYellowLabel: 'SÁRGA RIASZTÁS · Óvatosság a vízen',
  alertOrangeLabel: 'NARANCS RIASZTÁS · Romló időjárás',
  alertRedLabel: 'PIROS RIASZTÁS · Veszélyes vihar!',
  boatSafetyTitle: 'Csónak- és partbiztonság',
  boatSafe: 'Nyugodt — biztonságos csónakhoz és partra',
  boatCaution: 'Óvatosság — erős széllökések',
  boatDanger: 'Veszély — azonnal hagyja el a vizet!',
  relatedRiversTitle: 'Összehasonlító vízállás: folyók és mellékfolyók',
  moonTabTitle: 'Holdfázisok és szolunáris naptár',
  whatToFishTitle: 'Mit érdemes horgászni a következő 7 napban',
  bestDayOfWeek: 'A hét legjobb napja',
  viewByDay: 'Napok szerint',
  viewBySpecies: 'Halfaj szerint',
  mapBoatRamps: 'Csónakrámpák',
  mapAddBoatRamp: '+ Rámpa hozzáadása',
  mapPoachingTab: 'Orvhorgászat bejelentése',
  mapZoneInsideAlarm: 'FIGYELEM: Tiltott kíméleti területen tartózkodik! A horgászat TILOS.',
  diaryTabCatches: 'Fogások & Rekordok',
  diaryTabTripsFeeding: 'Túrák & Etetés',
  diaryTabGearChecklist: 'Felszerelés & Lista',
  diaryTabWaterTools: 'Vízparti eszközök',
  diaryTabExpenses: 'Költségek',
  closedSeasonMatrixTitle: 'Éves tilalmi naptár (I – XII)',
  statusClosedNow: 'TILALOM',
  statusPermanentBan: 'VÉDETT / TILOS',
  statusSoonClosed: 'HAMAROSAN TILOS',
  statusAllowedNow: 'Fogható',
  todayColumnLabel: 'MA',
  forumOpenNewTopic: '+ Új téma nyitása',
  forumBackToTopics: '← Vissza az összes témához',
  subTabCompCalendar: 'Versenynaptár',
  subTabCompLive: 'Élő közvetítés',
  subTabCompLeagues: 'Ligák és tabellák',
  subTabCompCommercial: 'Fizetős vizek',
  authGoogleBtn: 'Folytatás Google (Gmail) fiókkal',
  authFacebookBtn: 'Folytatás Facebook fiókkal',
  authEmailSignInTab: 'E-mail belépés',
  authCreateAccountTab: 'Fiók létrehozása',
};

const FR: PhaseBTranslations = {
  ...EN,
  subTabForecastToday: 'Prévisions',
  subTabWeather: 'Météo',
  subTabWaterLevel: 'Niveau d’eau',
  subTabMoon: 'Phases lunaires',
  subTabWhatToFish: 'Quoi pêcher (7j)',
  todayWaterStripTitle: 'Niveau d’eau du jour',
  weatherTitle: 'Météo, Alertes Orage & Radar',
  alertNoneTitle: 'Aucune alerte météo',
  alertYellowLabel: 'ALERTE JAUNE · Prudence sur l’eau',
  alertOrangeLabel: 'ALERTE ORANGE · Dégradation météo',
  alertRedLabel: 'ALERTE ROUGE · Orage dangereux !',
  relatedRiversTitle: 'Comparatif des rivières et affluents',
  moonTabTitle: 'Phases lunaires & calendrier solunaire',
  whatToFishTitle: 'Quoi pêcher dans les 7 prochains jours',
  bestDayOfWeek: 'Meilleur jour de la semaine',
  mapBoatRamps: 'Cales de mise à l’eau',
  mapAddBoatRamp: '+ Ajouter une cale',
  mapPoachingTab: 'Signaler braconnage',
  diaryTabCatches: 'Prises & Records',
  diaryTabTripsFeeding: 'Sorties & Amorçage',
  diaryTabGearChecklist: 'Matériel & Liste',
  diaryTabWaterTools: 'Outils au bord',
  diaryTabExpenses: 'Dépenses',
  closedSeasonMatrixTitle: 'Calendrier annuel de fermeture (I – XII)',
  statusClosedNow: 'FERMÉ',
  statusPermanentBan: 'INTERDIT',
  statusSoonClosed: 'BIENTÔT FERMÉ',
  statusAllowedNow: 'Ouvert',
  todayColumnLabel: 'AUJ.',
  forumOpenNewTopic: '+ Ouvrir un sujet',
  forumBackToTopics: '← Retour aux sujets',
  subTabCompCalendar: 'Calendrier',
  subTabCompLive: 'Suivre en direct',
  subTabCompLeagues: 'Ligues & Classements',
  subTabCompCommercial: 'Plans d’eau privés',
  authGoogleBtn: 'Continuer avec Google (Gmail)',
  authFacebookBtn: 'Continuer avec Facebook',
  authEmailSignInTab: 'Connexion e-mail',
  authCreateAccountTab: 'Créer un compte',
};

const ES: PhaseBTranslations = {
  ...EN,
  subTabForecastToday: 'Pronóstico',
  subTabWeather: 'Clima',
  subTabWaterLevel: 'Nivel del agua',
  subTabMoon: 'Fases lunares',
  subTabWhatToFish: 'Qué pescar (7d)',
  todayWaterStripTitle: 'Nivel del agua hoy',
  weatherTitle: 'Clima, Alertas de Tormenta y Radar',
  alertNoneTitle: 'Sin alertas de tormenta',
  alertYellowLabel: 'ALERTA AMARILLA · Precaución',
  alertOrangeLabel: 'ALERTA NARANJA · Empeoramiento',
  alertRedLabel: 'ALERTA ROJA · ¡Tormenta peligrosa!',
  relatedRiversTitle: 'Comparativa de ríos y afluentes',
  moonTabTitle: 'Fases lunares y calendario solunar',
  whatToFishTitle: 'Qué pescar en los próximos 7 días',
  bestDayOfWeek: 'Mejor día de la semana',
  mapBoatRamps: 'Rampas para botes',
  mapAddBoatRamp: '+ Añadir rampa',
  mapPoachingTab: 'Denunciar furtivismo',
  diaryTabCatches: 'Capturas y Récords',
  diaryTabTripsFeeding: 'Salidas y Cebado',
  diaryTabGearChecklist: 'Equipo y Lista',
  diaryTabWaterTools: 'Herramientas',
  diaryTabExpenses: 'Gastos',
  closedSeasonMatrixTitle: 'Calendario anual de vedas (I – XII)',
  statusClosedNow: 'EN VEDA',
  statusPermanentBan: 'PROHIBIDO',
  statusSoonClosed: 'VEDA PRÓXIMA',
  statusAllowedNow: 'Permitido',
  todayColumnLabel: 'HOY',
  forumOpenNewTopic: '+ Crear nuevo tema',
  forumBackToTopics: '← Volver a los temas',
  subTabCompCalendar: 'Calendario',
  subTabCompLive: 'Ver en vivo',
  subTabCompLeagues: 'Ligas y Tablas',
  subTabCompCommercial: 'Aguas comerciales',
  authGoogleBtn: 'Continuar con Google (Gmail)',
  authFacebookBtn: 'Continuar con Facebook',
  authEmailSignInTab: 'Iniciar con correo',
  authCreateAccountTab: 'Crear cuenta',
};

const IT: PhaseBTranslations = {
  ...EN,
  subTabForecastToday: 'Previsioni',
  subTabWeather: 'Meteo',
  subTabWaterLevel: 'Livello acqua',
  subTabMoon: 'Fasi lunari',
  subTabWhatToFish: 'Cosa pescare (7g)',
  todayWaterStripTitle: 'Livello dell’acqua oggi',
  weatherTitle: 'Meteo, Allerta Temporali & Radar',
  alertNoneTitle: 'Nessuna allerta meteo',
  alertYellowLabel: 'ALLERTA GIALLA · Prudenza in acqua',
  alertOrangeLabel: 'ALLERTA ARANCIONE · Peggioramento',
  alertRedLabel: 'ALLERTA ROSSA · Temporale pericoloso!',
  relatedRiversTitle: 'Confronto livelli: fiumi e affluenti',
  moonTabTitle: 'Fasi lunari e calendario solunare',
  whatToFishTitle: 'Cosa pescare nei prossimi 7 giorni',
  bestDayOfWeek: 'Giorno migliore della settimana',
  mapBoatRamps: 'Scivoli barche',
  mapAddBoatRamp: '+ Aggiungi scivolo',
  mapPoachingTab: 'Segnala bracconaggio',
  diaryTabCatches: 'Catture e Record',
  diaryTabTripsFeeding: 'Uscite e Pasturazione',
  diaryTabGearChecklist: 'Attrezzatura e Lista',
  diaryTabWaterTools: 'Strumenti in acqua',
  diaryTabExpenses: 'Spese',
  closedSeasonMatrixTitle: 'Calendario annuale fermi pesca (I – XII)',
  statusClosedNow: 'CHIUSO',
  statusPermanentBan: 'DIVIETO PERMANENTE',
  statusSoonClosed: 'CHIUSURA VICINA',
  statusAllowedNow: 'Consentito',
  todayColumnLabel: 'OGGI',
  forumOpenNewTopic: '+ Apri nuovo argomento',
  forumBackToTopics: '← Torna agli argomenti',
  subTabCompCalendar: 'Calendario gare',
  subTabCompLive: 'Segui dal vivo',
  subTabCompLeagues: 'Campionati e Classifiche',
  subTabCompCommercial: 'Acque commerciali',
  authGoogleBtn: 'Continua con Google (Gmail)',
  authFacebookBtn: 'Continua con Facebook',
  authEmailSignInTab: 'Accedi con email',
  authCreateAccountTab: 'Crea account',
};

const ALL_PHASE_B: Record<LanguageCode, PhaseBTranslations> = {
  sr: SR,
  en: EN,
  de: DE,
  sk: SK,
  hu: HU,
  fr: FR,
  es: ES,
  it: IT,
  ...PHASE_B_PL_NL_RO,
  other: EN,
};

export function getPhaseBText(lang: LanguageCode): PhaseBTranslations {
  return ALL_PHASE_B[lang] || EN;
}
