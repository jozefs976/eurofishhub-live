import { LanguageCode } from '../types/fishing';

export interface PhaseDStrings {
  // Catch status (Released / Kept) & tactical catch fields
  catchStatusLabel: string;
  releasedOption: string;
  keptOption: string;
  releasedShort: string;
  keptShort: string;
  baitOnHookLabel: string;
  baitOnHookPlaceholder: string;
  feedingUsedLabel: string;
  feedingUsedPlaceholder: string;
  hookSizeLabel: string;
  hookSizePlaceholder: string;
  rigSystemLabel: string;
  autoEnvPreviewTitle: string;
  waterLevelShort: string;
  waterTempShort: string;
  windShort: string;
  moonShort: string;

  // Rig / Presentation Systems
  rigOptions: {
    id: string;
    label: string;
  }[];

  // Regional / Location Catch Analysis
  analysisTitle: string;
  analysisSubtitle: string;
  analysisRegionFilter: string;
  analysisAllRegions: string;
  analysisEmpty: string;
  analysisBestTime: string;
  analysisBestWeather: string;
  analysisBestWater: string;
  analysisBestMoon: string;
  analysisTopBait: string;
  analysisTopFeeding: string;
  analysisTopHook: string;
  analysisTopRig: string;
  analysisReleaseBalance: string;
  analysisCatchesUnit: string;
  analysisAvgWeight: string;
  analysisNoData: string;
  waterTrendLabels: {
    porast: string;
    opadanje: string;
    stagnira: string;
  };

  // Feeding timer moved to Alati na vodi
  feedingTimerTitle: string;
  feedingTimerSubtitle: string;
  feedingLogOnlySubtitle: string;
  lastFeedLabel: string;

  // Daily Gear Setup & On-Water Change Log
  dailySetupTitle: string;
  dailySetupSubtitle: string;
  setupDateLabel: string;
  setupRiverLabel: string;
  setupNameLabel: string;
  setupNamePlaceholder: string;
  rodLabel: string;
  reelLabel: string;
  mainLineLabel: string;
  leaderLabel: string;
  hookLabel: string;
  rigLabel: string;
  saveDailySetupBtn: string;
  addChangeBtn: string;
  changePromptPlaceholder: string;
  changeQuickPresets: string[];
  saveChangeBtn: string;
  changeHistoryLabel: string;
  noDailySetupsYet: string;
  filterAllGear: string;

  // Admin Site Export (ZIP & AAB moved from Mobile modal to Admin Panel)
  adminExportTitle: string;
  adminExportSubtitle: string;
  adminDownloadStaticBtn: string;
  adminDownloadFullBtn: string;
  adminExportNote: string;
  adminPreparingBtn: string;
}

const SR: PhaseDStrings = {
  catchStatusLabel: 'Status ribe (ulazi u izveštaj)',
  releasedOption: 'Puštena (C&R)',
  keptOption: 'Zadržana',
  releasedShort: 'Puštena',
  keptShort: 'Zadržana',
  baitOnHookLabel: 'Mamac na udici',
  baitOnHookPlaceholder: 'npr. Boila jagoda 16mm, kukuruz, glista, silikon...',
  feedingUsedLabel: 'S čim je hranjeno (prihrana)',
  feedingUsedPlaceholder: 'npr. Peleti 4mm + kukuruz šećerac + method mix...',
  hookSizeLabel: 'Veličina udice',
  hookSizePlaceholder: 'npr. #8, #12, #2/0',
  rigSystemLabel: 'Sistem / montaža (čekiraj)',
  autoEnvPreviewTitle: 'Automatski povučeno za ovaj reon',
  waterLevelShort: 'Vodostaj',
  waterTempShort: 'Temp. vode',
  windShort: 'Vetar',
  moonShort: 'Mesec',
  rigOptions: [
    { id: 'Direktno na udici', label: 'Direktno na udici' },
    { id: 'Na dlaci (Hair Rig)', label: 'Na dlaci (Hair Rig)' },
    { id: 'Method Feeder', label: 'Method Feeder' },
    { id: 'Klasični Feeder', label: 'Klasični Feeder' },
    { id: 'Plovak / Bolo', label: 'Plovak / Bolo' },
    { id: 'Dubinka / Klizno olovo', label: 'Dubinka / Klizno' },
    { id: 'Varalica / Jig', label: 'Varalica / Jig' },
    { id: 'Šaranski sistem', label: 'Šaranski sistem' },
    { id: 'Mušičarenje', label: 'Mušičarenje' },
    { id: 'Ostalo', label: 'Ostalo' },
  ],
  analysisTitle: 'Kompletna analiza ulova po reonu',
  analysisSubtitle: 'Kada je riba najbolje radila (vreme, vodostaj, Mesec) i na koji mamac, udicu, prihranu i sistem',
  analysisRegionFilter: 'Reon / voda',
  analysisAllRegions: 'Svi reoni i vode',
  analysisEmpty: 'Upiši bar jedan ulov da sistem izračuna tačnu analizu kada i na šta riba najbolje radi u ovom reonu.',
  analysisBestTime: 'Najbolje doba dana',
  analysisBestWeather: 'Najbolji pritisak i vreme',
  analysisBestWater: 'Najbolji vodostaj i trend',
  analysisBestMoon: 'Najproduktivnija mena Meseca',
  analysisTopBait: 'Najuspešniji mamac na udici',
  analysisTopFeeding: 'Najbolja prihrana',
  analysisTopHook: 'Najbolja veličina udice',
  analysisTopRig: 'Najuspešniji sistem / montaža',
  analysisReleaseBalance: 'Puštena / Zadržana',
  analysisCatchesUnit: 'ulova',
  analysisAvgWeight: 'prosek',
  analysisNoData: 'Nema još podataka',
  waterTrendLabels: { porast: 'raste', opadanje: 'opada', stagnira: 'stabilan' },
  feedingTimerTitle: 'Tajmer hranjenja (na vodi)',
  feedingTimerSubtitle: 'Odbrojavanje intervala za dohranjivanje spombom, praćkom ili hranilicom',
  feedingLogOnlySubtitle: 'Evidencija prihranjivanja po mestu i datumu (tajmer hranjenja je prebačen u Alati na vodi)',
  lastFeedLabel: 'Poslednja prihrana',
  dailySetupTitle: 'Komplet opreme za dan i izmene na vodi',
  dailySetupSubtitle: 'Zabeleži ceo komplet (štap, mašinica, osnovni najlon, predvez, udica, sistem) i dopuni svaku promenu na vodi',
  setupDateLabel: 'Datum izlaska',
  setupRiverLabel: 'Voda / reon',
  setupNameLabel: 'Naziv kompleta',
  setupNamePlaceholder: 'npr. Feeder komplet za Dunav, Šaranski #1...',
  rodLabel: 'Štap',
  reelLabel: 'Mašinica',
  mainLineLabel: 'Osnovni najlon / struna',
  leaderLabel: 'Predvez',
  hookLabel: 'Udica',
  rigLabel: 'Sistem / montaža',
  saveDailySetupBtn: 'Sačuvaj dnevni komplet',
  addChangeBtn: 'Dopuni / izmeni na vodi',
  changePromptPlaceholder: 'npr. Menjao sistem u dlaku, osnovni najlon 0.25mm, udica #10...',
  changeQuickPresets: ['Menjao sistem', 'Menjao osnovni najlon', 'Menjao predvez', 'Menjao udicu'],
  saveChangeBtn: 'Upiši izmenu',
  changeHistoryLabel: 'Dopune i izmene tokom dana',
  noDailySetupsYet: 'Još nisi upisao dnevni komplet. Dodaj opremu koju nosiš danas da imaš kompletan uvid po danu.',
  filterAllGear: 'Sve kategorije',
  adminExportTitle: 'Preuzimanje sajta (.ZIP) i Android projekta (.AAB)',
  adminExportSubtitle: 'Ekskluzivno za administratora — preuzmi gotov sajt za server ili kompletan projekat za Google Play (.AAB).',
  adminDownloadStaticBtn: 'Preuzmi gotov sajt (.ZIP)',
  adminDownloadFullBtn: 'Kompletan projekat + server + .AAB (.ZIP)',
  adminExportNote: 'Korisnicima gore u zaglavlju ostaje čista direktna instalacija mobilne aplikacije (Android, iPhone i QR kod).',
  adminPreparingBtn: 'Priprema paketa...',
};

const EN: PhaseDStrings = {
  catchStatusLabel: 'Fish status (included in report)',
  releasedOption: 'Released (C&R)',
  keptOption: 'Kept',
  releasedShort: 'Released',
  keptShort: 'Kept',
  baitOnHookLabel: 'Bait on hook',
  baitOnHookPlaceholder: 'e.g. 16mm Strawberry Boilie, sweetcorn, worm, jig...',
  feedingUsedLabel: 'Groundbait / feeding used',
  feedingUsedPlaceholder: 'e.g. 4mm pellets + sweetcorn + method mix...',
  hookSizeLabel: 'Hook size',
  hookSizePlaceholder: 'e.g. #8, #12, #2/0',
  rigSystemLabel: 'Rig / Presentation system',
  autoEnvPreviewTitle: 'Auto-captured live conditions for this area',
  waterLevelShort: 'Water level',
  waterTempShort: 'Water temp',
  windShort: 'Wind',
  moonShort: 'Moon',
  rigOptions: [
    { id: 'Direktno na udici', label: 'Directly on hook' },
    { id: 'Na dlaci (Hair Rig)', label: 'Hair Rig' },
    { id: 'Method Feeder', label: 'Method Feeder' },
    { id: 'Klasični Feeder', label: 'Classic Feeder' },
    { id: 'Plovak / Bolo', label: 'Float / Bolo' },
    { id: 'Dubinka / Klizno olovo', label: 'Bottom / Running Lead' },
    { id: 'Varalica / Jig', label: 'Lure / Jig' },
    { id: 'Šaranski sistem', label: 'Carp Rig' },
    { id: 'Mušičarenje', label: 'Fly Fishing' },
    { id: 'Ostalo', label: 'Other' },
  ],
  analysisTitle: 'Complete Regional Catch Analysis',
  analysisSubtitle: 'When fish bit best (weather, water level, moon) and winning bait, hook, groundbait & rig',
  analysisRegionFilter: 'Region / Water',
  analysisAllRegions: 'All regions & waters',
  analysisEmpty: 'Log at least one catch to generate an exact regional breakdown of when and what fish bit best.',
  analysisBestTime: 'Best time of day',
  analysisBestWeather: 'Best pressure & weather',
  analysisBestWater: 'Best water level & trend',
  analysisBestMoon: 'Top moon phase',
  analysisTopBait: 'Best bait on hook',
  analysisTopFeeding: 'Best groundbait / feed',
  analysisTopHook: 'Best hook size',
  analysisTopRig: 'Top rig / system',
  analysisReleaseBalance: 'Released / Kept',
  analysisCatchesUnit: 'catches',
  analysisAvgWeight: 'avg',
  analysisNoData: 'No data yet',
  waterTrendLabels: { porast: 'rising', opadanje: 'falling', stagnira: 'steady' },
  feedingTimerTitle: 'Feeding Timer (On Water)',
  feedingTimerSubtitle: 'Countdown interval for spodding, catapulting or feeder top-ups',
  feedingLogOnlySubtitle: 'Feeding history by spot and date (live countdown timer is now in On-Water Tools)',
  lastFeedLabel: 'Last feed',
  dailySetupTitle: 'Daily Tackle Setup & On-Water Changes',
  dailySetupSubtitle: 'Log your complete daily kit (rod, reel, main line, leader, hook, rig) and append changes made on the bank',
  setupDateLabel: 'Trip date',
  setupRiverLabel: 'Water / Region',
  setupNameLabel: 'Setup name',
  setupNamePlaceholder: 'e.g. Danube Feeder Kit, Carp Rod #1...',
  rodLabel: 'Rod',
  reelLabel: 'Reel',
  mainLineLabel: 'Main line / Braid',
  leaderLabel: 'Leader / Hooklink',
  hookLabel: 'Hook',
  rigLabel: 'Rig / System',
  saveDailySetupBtn: 'Save daily setup',
  addChangeBtn: 'Log on-water change',
  changePromptPlaceholder: 'e.g. Switched to Hair Rig, changed main line 0.25mm, #10 hook...',
  changeQuickPresets: ['Changed rig', 'Changed main line', 'Changed leader', 'Changed hook'],
  saveChangeBtn: 'Add change',
  changeHistoryLabel: 'On-water updates & changes',
  noDailySetupsYet: 'No daily setups logged yet. Save the full tackle setup you took out today.',
  filterAllGear: 'All categories',
  adminExportTitle: 'Website Export (.ZIP) & Android Project (.AAB)',
  adminExportSubtitle: 'Admin-only server deployment package & full source with Android .AAB build scripts.',
  adminDownloadStaticBtn: 'Download ready site (.ZIP)',
  adminDownloadFullBtn: 'Full project + server + .AAB (.ZIP)',
  adminExportNote: 'The top header "Mobile App" button stays clean for visitors with direct Android, iPhone & QR PWA install.',
  adminPreparingBtn: 'Preparing package...',
};

const DE: PhaseDStrings = {
  ...EN,
  catchStatusLabel: 'Fischstatus (im Bericht)',
  releasedOption: 'Zurückgesetzt (C&R)',
  keptOption: 'Entnommen',
  releasedShort: 'Zurückgesetzt',
  keptShort: 'Entnommen',
  baitOnHookLabel: 'Köder am Haken',
  baitOnHookPlaceholder: 'z.B. Boilie 16mm, Mais, Wurm, Gummifisch...',
  feedingUsedLabel: 'Anfutter / Futter verwendet',
  feedingUsedPlaceholder: 'z.B. 4mm Pellets + Mais + Method-Mix...',
  hookSizeLabel: 'Hakengröße',
  rigSystemLabel: 'Montage / System',
  autoEnvPreviewTitle: 'Automatisch erfasste Bedingungen für dieses Revier',
  waterLevelShort: 'Pegel',
  waterTempShort: 'Wassertemp.',
  windShort: 'Wind',
  moonShort: 'Mond',
  rigOptions: [
    { id: 'Direktno na udici', label: 'Direkt am Haken' },
    { id: 'Na dlaci (Hair Rig)', label: 'Haarmontage (Hair Rig)' },
    { id: 'Method Feeder', label: 'Method Feeder' },
    { id: 'Klasični Feeder', label: 'Klassischer Feeder' },
    { id: 'Plovak / Bolo', label: 'Pose / Bolo' },
    { id: 'Dubinka / Klizno olovo', label: 'Grundmontage / Laufblei' },
    { id: 'Varalica / Jig', label: 'Kunstköder / Jig' },
    { id: 'Šaranski sistem', label: 'Karpfenmontage' },
    { id: 'Mušičarenje', label: 'Fliegenfischen' },
    { id: 'Ostalo', label: 'Sonstige' },
  ],
  analysisTitle: 'Komplette Revier-Fanganalyse',
  analysisSubtitle: 'Wann Fische am besten bissen (Wetter, Pegel, Mond) sowie Top-Köder, Haken, Futter & Montage',
  analysisRegionFilter: 'Revier / Gewässer',
  analysisAllRegions: 'Alle Reviere & Gewässer',
  analysisBestTime: 'Beste Tageszeit',
  analysisBestWeather: 'Bester Druck & Wetter',
  analysisBestWater: 'Bester Pegel & Trend',
  analysisBestMoon: 'Beste Mondphase',
  analysisTopBait: 'Top-Köder am Haken',
  analysisTopFeeding: 'Bestes Anfutter',
  analysisTopHook: 'Beste Hakengröße',
  analysisTopRig: 'Top-Montage / System',
  analysisReleaseBalance: 'Zurückgesetzt / Entnommen',
  analysisCatchesUnit: 'Fänge',
  analysisAvgWeight: 'Ø',
  analysisNoData: 'Noch keine Daten',
  waterTrendLabels: { porast: 'steigend', opadanje: 'fallend', stagnira: 'stabil' },
  feedingTimerTitle: 'Futter-Timer (am Wasser)',
  feedingTimerSubtitle: 'Intervall-Countdown für Spomb, Schleuder oder Futterkorb',
  feedingLogOnlySubtitle: 'Futter-Protokoll nach Platz und Datum (Timer ist jetzt unter Werkzeuge am Wasser)',
  dailySetupTitle: 'Tages-Ausrüstung & Änderungen am Wasser',
  dailySetupSubtitle: 'Komplettes Tages-Setup (Rute, Rolle, Hauptschnur, Vorfach, Haken, Montage) inkl. Änderungen am Wasser',
  rodLabel: 'Rute',
  reelLabel: 'Rolle',
  mainLineLabel: 'Hauptschnur',
  leaderLabel: 'Vorfach',
  hookLabel: 'Haken',
  rigLabel: 'Montage / System',
  saveDailySetupBtn: 'Tages-Setup speichern',
  addChangeBtn: 'Änderung am Wasser ergänzen',
  changeQuickPresets: ['Montage gewechselt', 'Hauptschnur gewechselt', 'Vorfach gewechselt', 'Haken gewechselt'],
  saveChangeBtn: 'Änderung speichern',
  changeHistoryLabel: 'Änderungen am Wasser',
  filterAllGear: 'Alle Kategorien',
  adminExportTitle: 'Website-Download (.ZIP) & Android-Projekt (.AAB)',
  adminDownloadStaticBtn: 'Fertige Website (.ZIP)',
  adminDownloadFullBtn: 'Komplettes Projekt + Server + .AAB (.ZIP)',
  adminPreparingBtn: 'Paket wird erstellt...',
};

const SK: PhaseDStrings = {
  ...EN,
  catchStatusLabel: 'Stav ryby (v správe)',
  releasedOption: 'Pustená (C&R)',
  keptOption: 'Ponechaná',
  releasedShort: 'Pustená',
  keptShort: 'Ponechaná',
  baitOnHookLabel: 'Nástraha na háčiku',
  feedingUsedLabel: 'Čím sa kŕmilo (krmivo)',
  hookSizeLabel: 'Veľkosť háčika',
  rigSystemLabel: 'Systém / montáž',
  autoEnvPreviewTitle: 'Automaticky načítané podmienky revíru',
  waterLevelShort: 'Hladina',
  waterTempShort: 'Tepl. vody',
  windShort: 'Vietor',
  moonShort: 'Mesiac',
  rigOptions: [
    { id: 'Direktno na udici', label: 'Priamo na háčiku' },
    { id: 'Na dlaci (Hair Rig)', label: 'Na vlas (Hair Rig)' },
    { id: 'Method Feeder', label: 'Method Feeder' },
    { id: 'Klasični Feeder', label: 'Klasický Feeder' },
    { id: 'Plovak / Bolo', label: 'Plávaná / Bolo' },
    { id: 'Dubinka / Klizno olovo', label: 'Položená / Priebežná' },
    { id: 'Varalica / Jig', label: 'Prívlač / Jig' },
    { id: 'Šaranski sistem', label: 'Kaprová montáž' },
    { id: 'Mušičarenje', label: 'Muškárenie' },
    { id: 'Ostalo', label: 'Iné' },
  ],
  analysisTitle: 'Kompletná analýza úlovkov podľa revíru',
  analysisSubtitle: 'Kedy ryby najlepšie brali (počasie, hladina, Mesiac) a na akú nástrahu, háčik, krmivo a montáž',
  analysisRegionFilter: 'Revír / voda',
  analysisAllRegions: 'Všetky revíry',
  analysisBestTime: 'Najlepší čas dňa',
  analysisBestWeather: 'Najlepší tlak a počasie',
  analysisBestWater: 'Najlepšia hladina a trend',
  analysisBestMoon: 'Najlepšia fáza Mesiaca',
  analysisTopBait: 'Najlepšia nástraha',
  analysisTopFeeding: 'Najlepšie krmivo',
  analysisTopHook: 'Najlepšia veľkosť háčika',
  analysisTopRig: 'Najlepšia montáž',
  analysisReleaseBalance: 'Pustená / Ponechaná',
  analysisCatchesUnit: 'úlovkov',
  analysisAvgWeight: 'priem.',
  analysisNoData: 'Zatiaľ bez údajov',
  waterTrendLabels: { porast: 'stúpa', opadanje: 'klesá', stagnira: 'stabilná' },
  feedingTimerTitle: 'Časovač kŕmenia (na vode)',
  feedingTimerSubtitle: 'Odpočítavanie intervalu pre zakrmovanie',
  dailySetupTitle: 'Denná zostava výbavy a zmeny na vode',
  rodLabel: 'Prút',
  reelLabel: 'Navijak',
  mainLineLabel: 'Kmeňový vlasec / šnúra',
  leaderLabel: 'Nadväzec',
  hookLabel: 'Háčik',
  rigLabel: 'Montáž / systém',
  saveDailySetupBtn: 'Uložiť dennú zostavu',
  addChangeBtn: 'Doplniť zmenu na vode',
  changeQuickPresets: ['Zmena montáže', 'Zmena vlasca', 'Zmena nadväzca', 'Zmena háčika'],
  saveChangeBtn: 'Zapísať zmenu',
  changeHistoryLabel: 'Zmeny počas dňa',
  filterAllGear: 'Všetky kategórie',
  adminExportTitle: 'Stiahnutie webu (.ZIP) a Android projektu (.AAB)',
  adminDownloadStaticBtn: 'Stiahnuť hotový web (.ZIP)',
  adminDownloadFullBtn: 'Kompletný projekt + server + .AAB (.ZIP)',
};

const HU: PhaseDStrings = {
  ...EN,
  catchStatusLabel: 'Hal állapota (jelentésbe kerül)',
  releasedOption: 'Visszaengedve (C&R)',
  keptOption: 'Megtartva',
  releasedShort: 'Visszaengedve',
  keptShort: 'Megtartva',
  baitOnHookLabel: 'Csali a horgon',
  feedingUsedLabel: 'Etetőanyag / etetés',
  hookSizeLabel: 'Horogméret',
  rigSystemLabel: 'Szerelék / rendszer',
  autoEnvPreviewTitle: 'Automatikusan rögzített vízparti adatok',
  waterLevelShort: 'Vízállás',
  waterTempShort: 'Vízhőfok',
  windShort: 'Szél',
  moonShort: 'Hold',
  rigOptions: [
    { id: 'Direktno na udici', label: 'Közvetlenül horgon' },
    { id: 'Na dlaci (Hair Rig)', label: 'Hajszálelőkés' },
    { id: 'Method Feeder', label: 'Method Feeder' },
    { id: 'Klasični Feeder', label: 'Klasszikus Feeder' },
    { id: 'Plovak / Bolo', label: 'Úszós / Bolo' },
    { id: 'Dubinka / Klizno olovo', label: 'Fenekező / Csúszó' },
    { id: 'Varalica / Jig', label: 'Pergető / Jig' },
    { id: 'Šaranski sistem', label: 'Bojlis szerelék' },
    { id: 'Mušičarenje', label: 'Legyező' },
    { id: 'Ostalo', label: 'Egyéb' },
  ],
  analysisTitle: 'Teljes körzeti fogáselemzés',
  analysisSubtitle: 'Mikor evett legjobban a hal (időjárás, vízállás, Hold) és melyik csali, horog, etető és szerelék működött',
  analysisRegionFilter: 'Körzet / vízterület',
  analysisAllRegions: 'Minden vízterület',
  analysisBestTime: 'Legjobb napszak',
  analysisBestWeather: 'Legjobb légnyomás és idő',
  analysisBestWater: 'Legjobb vízállás és trend',
  analysisBestMoon: 'Legjobb holdfázis',
  analysisTopBait: 'Legjobb csali',
  analysisTopFeeding: 'Legjobb etetőanyag',
  analysisTopHook: 'Legjobb horogméret',
  analysisTopRig: 'Legjobb szerelék',
  analysisReleaseBalance: 'Visszaengedve / Megtartva',
  analysisCatchesUnit: 'fogás',
  analysisAvgWeight: 'átl.',
  analysisNoData: 'Még nincs adat',
  waterTrendLabels: { porast: 'árad', opadanje: 'apad', stagnira: 'stagnál' },
  feedingTimerTitle: 'Etetési időzítő (vízparton)',
  dailySetupTitle: 'Napi felszerelés és vízparti módosítások',
  rodLabel: 'Bot',
  reelLabel: 'Orsó',
  mainLineLabel: 'Főzsinór',
  leaderLabel: 'Előke',
  hookLabel: 'Horog',
  rigLabel: 'Szerelék',
  saveDailySetupBtn: 'Napi összeállítás mentése',
  addChangeBtn: 'Vízparti módosítás rögzítése',
  changeQuickPresets: ['Szerelék csere', 'Főzsinór csere', 'Előke csere', 'Horog csere'],
  saveChangeBtn: 'Módosítás mentése',
  changeHistoryLabel: 'Napi változtatások',
  filterAllGear: 'Minden kategória',
  adminExportTitle: 'Weboldal (.ZIP) és Android (.AAB) letöltés',
  adminDownloadStaticBtn: 'Kész weboldal (.ZIP)',
  adminDownloadFullBtn: 'Teljes projekt + szerver + .AAB (.ZIP)',
};

const FR: PhaseDStrings = {
  ...EN,
  catchStatusLabel: 'Statut du poisson (rapport)',
  releasedOption: 'Relâché (No-Kill)',
  keptOption: 'Conservé',
  releasedShort: 'Relâché',
  keptShort: 'Conservé',
  baitOnHookLabel: 'Appât sur hameçon',
  feedingUsedLabel: 'Amorce / amorçage utilisé',
  hookSizeLabel: 'Taille d’hameçon',
  rigSystemLabel: 'Montage / Système',
  autoEnvPreviewTitle: 'Conditions capturées automatiquement',
  waterLevelShort: 'Niveau',
  waterTempShort: 'Temp. eau',
  windShort: 'Vent',
  moonShort: 'Lune',
  rigOptions: [
    { id: 'Direktno na udici', label: 'Directement sur hameçon' },
    { id: 'Na dlaci (Hair Rig)', label: 'Montage cheveu (Hair Rig)' },
    { id: 'Method Feeder', label: 'Method Feeder' },
    { id: 'Klasični Feeder', label: 'Feeder classique' },
    { id: 'Plovak / Bolo', label: 'Flotteur / Bolognaise' },
    { id: 'Dubinka / Klizno olovo', label: 'Fond / Plomb coulissant' },
    { id: 'Varalica / Jig', label: 'Leurre / Jig' },
    { id: 'Šaranski sistem', label: 'Montage carpe' },
    { id: 'Mušičarenje', label: 'Pêche à la mouche' },
    { id: 'Ostalo', label: 'Autre' },
  ],
  analysisTitle: 'Analyse complète des prises par secteur',
  analysisRegionFilter: 'Secteur / Eau',
  analysisAllRegions: 'Tous les secteurs',
  analysisBestTime: 'Meilleur horaire',
  analysisBestWeather: 'Meilleure pression / météo',
  analysisBestWater: 'Meilleur niveau d’eau',
  analysisBestMoon: 'Meilleure phase lunaire',
  analysisTopBait: 'Meilleur appât',
  analysisTopFeeding: 'Meilleure amorce',
  analysisTopHook: 'Meilleure taille d’hameçon',
  analysisTopRig: 'Meilleur montage',
  analysisReleaseBalance: 'Relâché / Conservé',
  analysisCatchesUnit: 'prises',
  analysisAvgWeight: 'moy.',
  analysisNoData: 'Pas encore de données',
  waterTrendLabels: { porast: 'en hausse', opadanje: 'en baisse', stagnira: 'stable' },
  feedingTimerTitle: 'Minuteur d’amorçage (au bord de l’eau)',
  dailySetupTitle: 'Matériel du jour & changements au bord de l’eau',
  rodLabel: 'Canne',
  reelLabel: 'Moulinet',
  mainLineLabel: 'Corps de ligne',
  leaderLabel: 'Bas de ligne',
  hookLabel: 'Hameçon',
  rigLabel: 'Montage',
  saveDailySetupBtn: 'Enregistrer le kit du jour',
  addChangeBtn: 'Ajouter une modification',
  changeQuickPresets: ['Montage changé', 'Corps de ligne changé', 'Bas de ligne changé', 'Hameçon changé'],
  saveChangeBtn: 'Enregistrer',
  changeHistoryLabel: 'Modifications en session',
  filterAllGear: 'Toutes catégories',
  adminExportTitle: 'Export du site (.ZIP) & Projet Android (.AAB)',
  adminDownloadStaticBtn: 'Télécharger le site (.ZIP)',
  adminDownloadFullBtn: 'Projet complet + serveur + .AAB (.ZIP)',
};

const ES: PhaseDStrings = {
  ...EN,
  catchStatusLabel: 'Estado del pez (en informe)',
  releasedOption: 'Soltado (C&R)',
  keptOption: 'Conservado',
  releasedShort: 'Soltado',
  keptShort: 'Conservado',
  baitOnHookLabel: 'Cebo en el anzuelo',
  feedingUsedLabel: 'Engodo / cebado usado',
  hookSizeLabel: 'Tamaño de anzuelo',
  rigSystemLabel: 'Montaje / Sistema',
  autoEnvPreviewTitle: 'Condiciones capturadas automáticamente',
  waterLevelShort: 'Nivel',
  waterTempShort: 'Temp. agua',
  windShort: 'Viento',
  moonShort: 'Luna',
  rigOptions: [
    { id: 'Direktno na udici', label: 'Directo en anzuelo' },
    { id: 'Na dlaci (Hair Rig)', label: 'Montaje al pelo (Hair Rig)' },
    { id: 'Method Feeder', label: 'Method Feeder' },
    { id: 'Klasični Feeder', label: 'Feeder clásico' },
    { id: 'Plovak / Bolo', label: 'Flotador / Boloñesa' },
    { id: 'Dubinka / Klizno olovo', label: 'Fondo / Plomo corredizo' },
    { id: 'Varalica / Jig', label: 'Señuelo / Jig' },
    { id: 'Šaranski sistem', label: 'Montaje carpfishing' },
    { id: 'Mušičarenje', label: 'Pesca a mosca' },
    { id: 'Ostalo', label: 'Otro' },
  ],
  analysisTitle: 'Análisis completo por zona',
  analysisRegionFilter: 'Zona / Agua',
  analysisAllRegions: 'Todas las zonas',
  analysisBestTime: 'Mejor hora',
  analysisBestWeather: 'Mejor presión / clima',
  analysisBestWater: 'Mejor nivel de agua',
  analysisBestMoon: 'Mejor fase lunar',
  analysisTopBait: 'Mejor cebo',
  analysisTopFeeding: 'Mejor engodo',
  analysisTopHook: 'Mejor anzuelo',
  analysisTopRig: 'Mejor montaje',
  analysisReleaseBalance: 'Soltado / Conservado',
  analysisCatchesUnit: 'capturas',
  analysisAvgWeight: 'prom.',
  analysisNoData: 'Sin datos aún',
  waterTrendLabels: { porast: 'subiendo', opadanje: 'bajando', stagnira: 'estable' },
  feedingTimerTitle: 'Temporizador de cebado',
  dailySetupTitle: 'Equipo del día y cambios en el agua',
  rodLabel: 'Caña',
  reelLabel: 'Carrete',
  mainLineLabel: 'Línea principal',
  leaderLabel: 'Bajo de línea',
  hookLabel: 'Anzuelo',
  rigLabel: 'Montaje',
  saveDailySetupBtn: 'Guardar equipo del día',
  addChangeBtn: 'Registrar cambio en el agua',
  changeQuickPresets: ['Cambio de montaje', 'Cambio de línea', 'Cambio de bajo', 'Cambio de anzuelo'],
  saveChangeBtn: 'Guardar cambio',
  changeHistoryLabel: 'Cambios durante la jornada',
  filterAllGear: 'Todas las categorías',
  adminExportTitle: 'Exportar web (.ZIP) y Proyecto Android (.AAB)',
  adminDownloadStaticBtn: 'Descargar web lista (.ZIP)',
  adminDownloadFullBtn: 'Proyecto completo + servidor + .AAB (.ZIP)',
};

const IT: PhaseDStrings = {
  ...EN,
  catchStatusLabel: 'Stato pesce (nel report)',
  releasedOption: 'Rilasciato (C&R)',
  keptOption: 'Trattenuto',
  releasedShort: 'Rilasciato',
  keptShort: 'Trattenuto',
  baitOnHookLabel: 'Esca sull’amo',
  feedingUsedLabel: 'Pastura utilizzata',
  hookSizeLabel: 'Misura amo',
  rigSystemLabel: 'Montatura / Sistema',
  autoEnvPreviewTitle: 'Condizioni acquisite automaticamente',
  waterLevelShort: 'Livello',
  waterTempShort: 'Temp. acqua',
  windShort: 'Vento',
  moonShort: 'Luna',
  rigOptions: [
    { id: 'Direktno na udici', label: 'Direttamente sull’amo' },
    { id: 'Na dlaci (Hair Rig)', label: 'Hair Rig' },
    { id: 'Method Feeder', label: 'Method Feeder' },
    { id: 'Klasični Feeder', label: 'Feeder classico' },
    { id: 'Plovak / Bolo', label: 'Galleggiante / Bolognese' },
    { id: 'Dubinka / Klizno olovo', label: 'Fondo / Piombo scorrevole' },
    { id: 'Varalica / Jig', label: 'Artificiale / Jig' },
    { id: 'Šaranski sistem', label: 'Montatura carpfishing' },
    { id: 'Mušičarenje', label: 'Pesca a mosca' },
    { id: 'Ostalo', label: 'Altro' },
  ],
  analysisTitle: 'Analisi completa catture per zona',
  analysisRegionFilter: 'Zona / Acqua',
  analysisAllRegions: 'Tutte le zone',
  analysisBestTime: 'Fascia oraria migliore',
  analysisBestWeather: 'Miglior pressione / meteo',
  analysisBestWater: 'Miglior livello acqua',
  analysisBestMoon: 'Miglior fase lunare',
  analysisTopBait: 'Miglior esca',
  analysisTopFeeding: 'Miglior pastura',
  analysisTopHook: 'Miglior misura amo',
  analysisTopRig: 'Miglior montatura',
  analysisReleaseBalance: 'Rilasciato / Trattenuto',
  analysisCatchesUnit: 'catture',
  analysisAvgWeight: 'media',
  analysisNoData: 'Nessun dato',
  waterTrendLabels: { porast: 'in salita', opadanje: 'in calo', stagnira: 'stabile' },
  feedingTimerTitle: 'Timer pasturazione (in pesca)',
  dailySetupTitle: 'Assetto giornaliero e cambi in pesca',
  rodLabel: 'Canna',
  reelLabel: 'Mulinello',
  mainLineLabel: 'Lenze madre',
  leaderLabel: 'Terminale',
  hookLabel: 'Amo',
  rigLabel: 'Montatura',
  saveDailySetupBtn: 'Salva assetto del giorno',
  addChangeBtn: 'Registra modifica in pesca',
  changeQuickPresets: ['Cambio montatura', 'Cambio lenza madre', 'Cambio terminale', 'Cambio amo'],
  saveChangeBtn: 'Salva modifica',
  changeHistoryLabel: 'Modifiche durante la giornata',
  filterAllGear: 'Tutte le categorie',
  adminExportTitle: 'Download sito (.ZIP) & Progetto Android (.AAB)',
  adminDownloadStaticBtn: 'Scarica sito pronto (.ZIP)',
  adminDownloadFullBtn: 'Progetto completo + server + .AAB (.ZIP)',
};

const MAP: Record<LanguageCode, PhaseDStrings> = {
  sr: SR,
  en: EN,
  de: DE,
  sk: SK,
  hu: HU,
  fr: FR,
  es: ES,
  it: IT,
  other: EN,
};

export function getPhaseDText(lang: LanguageCode): PhaseDStrings {
  return MAP[lang] || EN;
}

export function translateRigSystem(rigId: string | undefined, lang: LanguageCode): string {
  if (!rigId) return '';
  const pd = getPhaseDText(lang);
  const found = pd.rigOptions.find((o) => o.id === rigId);
  return found ? found.label : rigId;
}
