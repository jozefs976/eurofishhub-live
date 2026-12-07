import { LanguageCode } from '../types/fishing';

export interface PhaseCTranslations {
  // 1. Org Warden Registration
  orgWardenTitle: string;
  orgWardenSubtitle: string;
  orgWardenSelectOrg: string;
  orgWardenFullName: string;
  orgWardenBadge: string;
  orgWardenRiver: string;
  orgWardenSector: string;
  orgWardenSubmit: string;
  orgWardenSuccess: string;
  orgWardenRegisteredBy: string;
  orgWardenDeleteBtn: string;
  orgWardenOnlyApprovedHint: string;

  // 2. Forum Org Channels & Break Digest
  roomAssocInfoLabel: string;
  roomAssocInfoShort: string;
  roomAssocInfoDesc: string;
  roomFedInfoLabel: string;
  roomFedInfoShort: string;
  roomFedInfoDesc: string;
  roomWardenForumLabel: string;
  roomWardenForumShort: string;
  roomWardenForumDesc: string;
  filterMyAssocOnly: string;
  filterAllOrgs: string;
  selectPostingOrg: string;
  orgInfoMovedTitle: string;
  orgInfoMovedDesc: string;
  openOrgForumBtn: string;
  digestOrgUpdatesTitle: string;
  digestFedUpdatesTitle: string;
  digestWardenForumTitle: string;
  digestOpenInForum: string;

  // 3. 5 Best Knots + Hook Guide
  knotsTabTitle: string;
  hooksTabTitle: string;
  knotsSectionSubtitle: string;
  hooksSectionSubtitle: string;
  hookSizeCol: string;
  hookLengthCol: string;
  hookGapCol: string;
  hookTargetCol: string;
  hookCurvesTitle: string;
  hookSpeciesTitle: string;
  knotStepPrefix: string;
  knotStrengthLabel: string;
  knotLineLabel: string;

  // 4. Direct PWA Install (Android + iPhone) + Owner Server Export
  pwaModalTitle: string;
  pwaModalSubtitle: string;
  pwaDirectInstallBtn: string;
  pwaAlreadyInstalled: string;
  pwaAndroidGuideTitle: string;
  pwaAndroidGuideSteps: string;
  pwaIosGuideTitle: string;
  pwaIosGuideStep1: string;
  pwaIosGuideStep2: string;
  pwaIosGuideStep3: string;
  pwaNoDownloadNote: string;
  ownerExportToggle: string;
  ownerExportDesc: string;

  // 5. Smart AI Fish Camera
  quickAiFishBtn: string;
  quickAiFishHint: string;
  aiIdentifyingAuto: string;
  aiAutoFilledHint: string;

  // 6. Invisible Org Office / Books & Accounting
  orgBooksTabLabel: string;
  orgBooksTitle: string;
  orgBooksSubtitle: string;
  orgBooksPrivateBadge: string;
  orgBooksSelectOrg: string;
  orgBooksSubLedger: string;
  orgBooksSubSponsors: string;
  orgBooksSubReport: string;
  orgBooksTotalIncome: string;
  orgBooksTotalExpense: string;
  orgBooksBalance: string;
  orgBooksAutoImportBtn: string;
  orgBooksAutoImportDone: string;
  orgBooksAutoImportNone: string;
  orgBooksDirectionIncome: string;
  orgBooksDirectionExpense: string;
  orgBooksAddEntryBtn: string;
  orgBooksAddSponsorBtn: string;
  orgBooksSaveReportBtn: string;
  orgBooksPrintReportBtn: string;
  orgBooksExportCsvBtn: string;
  orgBooksTitleLabel: string;
  orgBooksCategoryLabel: string;
  orgBooksAmountLabel: string;
  orgBooksDateLabel: string;
  orgBooksCounterpartyLabel: string;
  orgBooksContactLabel: string;
  orgBooksNotesLabel: string;
  orgBooksReportTitlePh: string;
  orgBooksReportBodyPh: string;
  orgBooksEmpty: string;
  orgBooksCatLabels: {
    izlazak_voda: string;
    takmicenje: string;
    prezentacija: string;
    gorivo_patrola: string;
    poribljavanje: string;
    clanarina: string;
    donacija: string;
    sponzor: string;
    oprema_kancelarija: string;
    ostalo: string;
  };

  // 7. Regional / GPS Scoped Storm & Water Alerts
  alertRegionBadge: string;
  alertGpsScopedNote: string;
  alertStationScopedNote: string;
  alertNearbyStationsLabel: string;
  alertAllCalmRegion: string;
}

const SR: PhaseCTranslations = {
  orgWardenTitle: 'Registruj ribočuvara ispred udruženja / saveza',
  orgWardenSubtitle:
    'Predsednici odobrenih udruženja i predstavnici nacionalnih saveza/asocijacija mogu direktno upisati svoje ribočuvare u javni imenik.',
  orgWardenSelectOrg: 'Organizacija koja registruje',
  orgWardenFullName: 'Ime i prezime ribočuvara *',
  orgWardenBadge: 'Broj značke / legitimacije',
  orgWardenRiver: 'Reka / voda *',
  orgWardenSector: 'Sektor / revir nadzora *',
  orgWardenSubmit: 'Upiši ribočuvara u imenik',
  orgWardenSuccess: 'Ribočuvar je uspešno registrovan u imeniku pod vašom organizacijom.',
  orgWardenRegisteredBy: 'Registrovao',
  orgWardenDeleteBtn: 'Ukloni',
  orgWardenOnlyApprovedHint: 'Dostupno odobrenim predsednicima udruženja i nacionalnim savezima/asocijacijama.',

  roomAssocInfoLabel: 'Objave udruženja i klubova',
  roomAssocInfoShort: 'Udruženja',
  roomAssocInfoDesc:
    'Zvanične informacije, radne akcije, sastanci i obaveštenja registrovanih udruženja i klubova za članove.',
  roomFedInfoLabel: 'Objave saveza i asocijacija',
  roomFedInfoShort: 'Savezi',
  roomFedInfoDesc:
    'Zvanična saopštenja nacionalnih saveza, asocijacija, kalendari liga i propisi.',
  roomWardenForumLabel: 'Ribočuvarski forum',
  roomWardenForumShort: 'Ribočuvari',
  roomWardenForumDesc:
    'Obaveštenja ribočuvarskih službi, provere terena, lovostaj i otvorene sobe za pitanja ribolovaca.',
  filterMyAssocOnly: 'Moja udruženja',
  filterAllOrgs: 'Sve organizacije',
  selectPostingOrg: 'Objavi u ime organizacije',
  orgInfoMovedTitle: 'Informacije udruženja, saveza i ribočuvara su u Forumu',
  orgInfoMovedDesc:
    'Sva obaveštenja klubova, saveza, asocijacija i ribočuvara nalaze se pregledno u Forumu po sobama i jednim klikom na „Na pauzi“.',
  openOrgForumBtn: 'Otvori objave u Forumu',
  digestOrgUpdatesTitle: 'Objave udruženja i klubova',
  digestFedUpdatesTitle: 'Savezi i asocijacije',
  digestWardenForumTitle: 'Ribočuvarski forum',
  digestOpenInForum: 'Otvori sobu u Forumu',

  knotsTabTitle: '5 najboljih čvorova',
  hooksTabTitle: 'Vodič za udice (veličine & krivine)',
  knotsSectionSubtitle: 'Korak-po-korak vizuelni prikaz 5 najpouzdanijih ribolovačkih čvorova.',
  hooksSectionSubtitle: 'Veličine udica u mm, oblici krivina i preporuka za svaku vrstu ribe.',
  hookSizeCol: 'Veličina',
  hookLengthCol: 'Dužina (mm)',
  hookGapCol: 'Luk (mm)',
  hookTargetCol: 'Namena / riba',
  hookCurvesTitle: 'Oblici i krivine udica',
  hookSpeciesTitle: 'Koja udica za koju ribu',
  knotStepPrefix: 'Korak',
  knotStrengthLabel: 'Nosivost',
  knotLineLabel: 'Najbolje za',

  pwaModalTitle: 'Instaliraj aplikaciju na telefon',
  pwaModalSubtitle:
    'Direktna instalacija iz pregledača — bez preuzimanja fajlova, ikonica se odmah pojavljuje na ekranu telefona.',
  pwaDirectInstallBtn: 'Instaliraj aplikaciju odmah',
  pwaAlreadyInstalled: 'Aplikacija je već instalirana na ovom uređaju.',
  pwaAndroidGuideTitle: 'Android (Chrome / Edge)',
  pwaAndroidGuideSteps:
    'Pritisni dugme „Instaliraj aplikaciju“ iznad ili u gornjem meniju (⋮) izaberi „Instaliraj aplikaciju / Dodaj na početni ekran“.',
  pwaIosGuideTitle: 'iPhone / iPad (Safari)',
  pwaIosGuideStep1: 'Otvori sajt u Safari pregledaču na iPhone-u (bez skidanja ikakvog fajla).',
  pwaIosGuideStep2: 'Dodirni ikonicu Deli (kvadrat sa strelicom nagore ↑) na dnu ekrana.',
  pwaIosGuideStep3: 'Izaberi „Dodaj na početni ekran“ (Add to Home Screen) i potvrdi „Dodaj“.',
  pwaNoDownloadNote: 'Sajt se ne preuzima kao fajl — instalira se direktno kao brza ikonica na ekranu.',
  ownerExportToggle: 'Za vlasnika sajta: Preuzmi ZIP i .AAB za server',
  ownerExportDesc:
    'Opcije preuzimanja statičkog sajta (.ZIP) i kompletnog projekta sa .AAB pripremom za postavljanje na vaš server.',

  quickAiFishBtn: 'Slikaj ribu (AI)',
  quickAiFishHint: 'Uslikaj ulov — AI prepoznaje vrstu i odmah otvara upis u Dnevnik',
  aiIdentifyingAuto: 'AI prepoznaje vrstu ribe sa fotografije...',
  aiAutoFilledHint: 'Fotografija, GPS i vreme su spremni — dopuni težinu i sačuvaj.',

  orgBooksTabLabel: 'Kancelarija & Knjige',
  orgBooksTitle: 'Kancelarija udruženja, knjige i izveštaji',
  orgBooksSubtitle:
    'Nevidljivo za obične članove. Evidencija troškova, članarina, donacija, sponzora i štampa službenih izveštaja.',
  orgBooksPrivateBadge: 'Privatno · Samo ovlašćena organizacija',
  orgBooksSelectOrg: 'Aktivna organizacija',
  orgBooksSubLedger: 'Knjiga prihoda i rashoda',
  orgBooksSubSponsors: 'Članovi, donacije i sponzori',
  orgBooksSubReport: 'Službeni izveštaj & Štampa',
  orgBooksTotalIncome: 'Ukupni prihodi',
  orgBooksTotalExpense: 'Ukupni rashodi',
  orgBooksBalance: 'Saldo (stanje)',
  orgBooksAutoImportBtn: 'Povuci podatke u knjige',
  orgBooksAutoImportDone: 'Automatski uvezeno novih stavki:',
  orgBooksAutoImportNone: 'Svi dostupni podaci (članarine, kotizacije, patrole) su već u knjigama.',
  orgBooksDirectionIncome: 'Prihod (+)',
  orgBooksDirectionExpense: 'Rashod (-)',
  orgBooksAddEntryBtn: 'Upisi stavku u knjigu',
  orgBooksAddSponsorBtn: 'Sačuvaj donatora / sponzora',
  orgBooksSaveReportBtn: 'Sačuvaj izveštaj',
  orgBooksPrintReportBtn: 'Štampaj / Sačuvaj PDF',
  orgBooksExportCsvBtn: 'Izvezi CSV (knjigovodstvo)',
  orgBooksTitleLabel: 'Opis stavke / naziv *',
  orgBooksCategoryLabel: 'Kategorija',
  orgBooksAmountLabel: 'Iznos',
  orgBooksDateLabel: 'Datum',
  orgBooksCounterpartyLabel: 'Član / Sponzor / Dobavljač',
  orgBooksContactLabel: 'Kontakt / PIB / Broj uplatnice',
  orgBooksNotesLabel: 'Napomena',
  orgBooksReportTitlePh: 'npr. Izveštaj o radu i finansijama — Prolećni period',
  orgBooksReportBodyPh:
    'Napiši službeni tekst izveštaja (izlasci na vodu, takmičenja, prezentacije, poribljavanje, zapažanja)...',
  orgBooksEmpty: 'Još nema unetih stavki za izabranu organizaciju.',
  orgBooksCatLabels: {
    izlazak_voda: 'Izlazak na vodu / teren',
    takmicenje: 'Takmičenje / Kup',
    prezentacija: 'Prezentacija / skup',
    gorivo_patrola: 'Gorivo / patrola',
    poribljavanje: 'Poribljavanje / zaštita',
    clanarina: 'Članarina / dozvole',
    donacija: 'Donacija',
    sponzor: 'Sponzorstvo',
    oprema_kancelarija: 'Oprema i kancelarija',
    ostalo: 'Ostalo',
  },

  alertRegionBadge: 'Region / GPS',
  alertGpsScopedNote: 'Upozorenja važe isključivo za tvoju GPS lokaciju (do 60 km) — tuđi regioni te ne uznemiravaju.',
  alertStationScopedNote: 'Upozorenja važe isključivo za izabrani region i okolne stanice.',
  alertNearbyStationsLabel: 'Stanice u regionu sa alarmom',
  alertAllCalmRegion: 'Nema aktivnih upozorenja za tvoj region.',
};

const EN: PhaseCTranslations = {
  orgWardenTitle: 'Register a Fish Warden for Your Association / Federation',
  orgWardenSubtitle:
    'Approved Association Presidents and National Federation representatives can register their wardens directly into the public directory.',
  orgWardenSelectOrg: 'Registering organization',
  orgWardenFullName: 'Warden full name *',
  orgWardenBadge: 'Badge / ID number',
  orgWardenRiver: 'River / water *',
  orgWardenSector: 'Patrol sector / zone *',
  orgWardenSubmit: 'Register Warden in Directory',
  orgWardenSuccess: 'Warden registered in the directory under your organization.',
  orgWardenRegisteredBy: 'Registered by',
  orgWardenDeleteBtn: 'Remove',
  orgWardenOnlyApprovedHint: 'Available to approved Association Presidents and National Federations.',

  roomAssocInfoLabel: 'Club & Association Updates',
  roomAssocInfoShort: 'Clubs',
  roomAssocInfoDesc: 'Official updates, work days, meetings, and member notices from registered clubs.',
  roomFedInfoLabel: 'Federation & Union Notices',
  roomFedInfoShort: 'Federations',
  roomFedInfoDesc: 'Official announcements from national federations, unions, and league schedules.',
  roomWardenForumLabel: 'Fish Warden Forum',
  roomWardenForumShort: 'Wardens',
  roomWardenForumDesc: 'Warden service announcements, water checks, closed seasons, and open Q&A rooms.',
  filterMyAssocOnly: 'My Associations',
  filterAllOrgs: 'All Organizations',
  selectPostingOrg: 'Post on behalf of organization',
  orgInfoMovedTitle: 'Club, Federation & Warden Updates Live in the Forum',
  orgInfoMovedDesc:
    'All club, federation, and warden announcements are neatly organized in dedicated Forum rooms and 1-click Break Digest.',
  openOrgForumBtn: 'Open Updates in Forum',
  digestOrgUpdatesTitle: 'Club & Association Updates',
  digestFedUpdatesTitle: 'Federations & Unions',
  digestWardenForumTitle: 'Fish Warden Forum',
  digestOpenInForum: 'Open room in Forum',

  knotsTabTitle: '5 Best Fishing Knots',
  hooksTabTitle: 'Hook Guide (Sizes & Bends)',
  knotsSectionSubtitle: 'Clear step-by-step visual diagrams of the 5 most reliable fishing knots.',
  hooksSectionSubtitle: 'Hook sizes in mm, bend profiles, and recommended hooks for each fish species.',
  hookSizeCol: 'Size',
  hookLengthCol: 'Length (mm)',
  hookGapCol: 'Gap (mm)',
  hookTargetCol: 'Target / Species',
  hookCurvesTitle: 'Hook Bends & Shapes',
  hookSpeciesTitle: 'Best Hook by Fish Species',
  knotStepPrefix: 'Step',
  knotStrengthLabel: 'Strength',
  knotLineLabel: 'Best for',

  pwaModalTitle: 'Install App on Your Phone',
  pwaModalSubtitle:
    'Direct browser install — no file download required. The app icon appears right on your home screen.',
  pwaDirectInstallBtn: 'Install App Now',
  pwaAlreadyInstalled: 'The app is already installed on this device.',
  pwaAndroidGuideTitle: 'Android (Chrome / Edge)',
  pwaAndroidGuideSteps:
    'Tap "Install App Now" above or open browser menu (⋮) and choose "Install app / Add to Home screen".',
  pwaIosGuideTitle: 'iPhone / iPad (Safari)',
  pwaIosGuideStep1: 'Open the site in Safari on iPhone (no file download needed).',
  pwaIosGuideStep2: 'Tap the Share icon (square with upward arrow ↑) at the bottom.',
  pwaIosGuideStep3: 'Choose "Add to Home Screen" and tap "Add".',
  pwaNoDownloadNote: 'No ZIP or installer is downloaded — it installs cleanly straight from your browser.',
  ownerExportToggle: 'Site Owner: Download ZIP & .AAB for Server',
  ownerExportDesc:
    'Export the ready-to-host static website (.ZIP) or full project with server & .AAB packaging for deployment.',

  quickAiFishBtn: 'Snap Fish (AI)',
  quickAiFishHint: 'Take a photo — AI identifies the species and opens Add Catch immediately',
  aiIdentifyingAuto: 'AI is identifying the fish species from your photo...',
  aiAutoFilledHint: 'Photo, GPS & timestamp ready — enter weight/length and save.',

  orgBooksTabLabel: 'Office & Books',
  orgBooksTitle: 'Organization Office, Accounting & Reports',
  orgBooksSubtitle:
    'Invisible to regular members. Track expenses, membership fees, donations, sponsors, and print official reports.',
  orgBooksPrivateBadge: 'Private · Authorized Organization Only',
  orgBooksSelectOrg: 'Active organization',
  orgBooksSubLedger: 'Income & Expense Ledger',
  orgBooksSubSponsors: 'Members, Donors & Sponsors',
  orgBooksSubReport: 'Official Report & Print',
  orgBooksTotalIncome: 'Total Income',
  orgBooksTotalExpense: 'Total Expenses',
  orgBooksBalance: 'Net Balance',
  orgBooksAutoImportBtn: 'Sync Data to Books',
  orgBooksAutoImportDone: 'Automatically imported new entries:',
  orgBooksAutoImportNone: 'All available records (fees, competitions, patrols) are already synced.',
  orgBooksDirectionIncome: 'Income (+)',
  orgBooksDirectionExpense: 'Expense (-)',
  orgBooksAddEntryBtn: 'Add Ledger Entry',
  orgBooksAddSponsorBtn: 'Save Donor / Sponsor',
  orgBooksSaveReportBtn: 'Save Report',
  orgBooksPrintReportBtn: 'Print / Save PDF',
  orgBooksExportCsvBtn: 'Export CSV (Accounting)',
  orgBooksTitleLabel: 'Description / title *',
  orgBooksCategoryLabel: 'Category',
  orgBooksAmountLabel: 'Amount',
  orgBooksDateLabel: 'Date',
  orgBooksCounterpartyLabel: 'Member / Sponsor / Vendor',
  orgBooksContactLabel: 'Contact / Tax ID / Receipt #',
  orgBooksNotesLabel: 'Notes',
  orgBooksReportTitlePh: 'e.g. Financial & Activity Report — Spring Quarter',
  orgBooksReportBodyPh:
    'Write official report text (water outings, competitions, presentations, stocking, notes)...',
  orgBooksEmpty: 'No records yet for this organization.',
  orgBooksCatLabels: {
    izlazak_voda: 'Water Outing / Field',
    takmicenje: 'Competition / Cup',
    prezentacija: 'Presentation / Event',
    gorivo_patrola: 'Fuel / Patrol',
    poribljavanje: 'Stocking / Conservation',
    clanarina: 'Membership / Permits',
    donacija: 'Donation',
    sponzor: 'Sponsorship',
    oprema_kancelarija: 'Gear & Office',
    ostalo: 'Other',
  },

  alertRegionBadge: 'Region / GPS',
  alertGpsScopedNote: 'Alerts apply strictly to your GPS area (~60 km) — distant regions will not alert you.',
  alertStationScopedNote: 'Alerts apply strictly to your selected region and nearby stations.',
  alertNearbyStationsLabel: 'Alerting stations in your region',
  alertAllCalmRegion: 'No active storm or water-rise alerts in your region.',
};

const DE: PhaseCTranslations = {
  ...EN,
  orgWardenTitle: 'Fischereiaufseher für Verein / Verband registrieren',
  orgWardenSubtitle: 'Verifizierte Vereinspräsidenten und Verbände können ihre Aufseher direkt eintragen.',
  orgWardenSelectOrg: 'Registrierende Organisation',
  orgWardenFullName: 'Vor- und Nachname *',
  orgWardenBadge: 'Ausweis- / Dienstnummer',
  orgWardenRiver: 'Fluss / Gewässer *',
  orgWardenSector: 'Revier / Sektor *',
  orgWardenSubmit: 'Aufseher eintragen',
  orgWardenSuccess: 'Fischereiaufseher erfolgreich eingetragen.',
  orgWardenRegisteredBy: 'Registriert von',
  orgWardenDeleteBtn: 'Entfernen',
  roomAssocInfoLabel: 'Vereins- & Clubinfos',
  roomAssocInfoShort: 'Vereine',
  roomFedInfoLabel: 'Verbands-Mitteilungen',
  roomFedInfoShort: 'Verbände',
  roomWardenForumLabel: 'Aufseher-Forum',
  roomWardenForumShort: 'Aufseher',
  filterMyAssocOnly: 'Meine Vereine',
  filterAllOrgs: 'Alle Organisationen',
  orgInfoMovedTitle: 'Vereins-, Verbands- & Aufseherinfos befinden sich im Forum',
  openOrgForumBtn: 'Im Forum öffnen',
  digestOrgUpdatesTitle: 'Vereine & Clubs',
  digestFedUpdatesTitle: 'Verbände',
  digestWardenForumTitle: 'Aufseher-Forum',
  knotsTabTitle: '5 beste Angelknoten',
  hooksTabTitle: 'Haken-Guide (Größen & Formen)',
  hookCurvesTitle: 'Hakenformen & Biegungen',
  hookSpeciesTitle: 'Welcher Haken für welchen Fisch',
  knotStepPrefix: 'Schritt',
  pwaModalTitle: 'App direkt auf dem Handy installieren',
  pwaDirectInstallBtn: 'App jetzt installieren',
  pwaAlreadyInstalled: 'Die App ist bereits installiert.',
  pwaIosGuideTitle: 'iPhone / iPad (Safari)',
  pwaIosGuideStep1: 'Website in Safari öffnen (kein Dateidownload nötig).',
  pwaIosGuideStep2: 'Unten auf „Teilen“ (↑) tippen.',
  pwaIosGuideStep3: '„Zum Home-Bildschirm“ wählen und „Hinzufügen“ tippen.',
  ownerExportToggle: 'Für Betreiber: ZIP & .AAB für Server herunterladen',
  quickAiFishBtn: 'Fisch fotografieren (KI)',
  aiIdentifyingAuto: 'KI erkennt Fischart anhand des Fotos...',
  orgBooksTabLabel: 'Büro & Buchhaltung',
  orgBooksTitle: 'Vereinsbüro, Buchhaltung & Berichte',
  orgBooksPrivateBadge: 'Privat · Nur Organisation',
  orgBooksSubLedger: 'Einnahmen & Ausgaben',
  orgBooksSubSponsors: 'Mitglieder, Spenden & Sponsoren',
  orgBooksSubReport: 'Offizieller Bericht & Druck',
  orgBooksTotalIncome: 'Einnahmen',
  orgBooksTotalExpense: 'Ausgaben',
  orgBooksBalance: 'Saldo',
  orgBooksAutoImportBtn: 'Daten automatisch übernehmen',
  orgBooksPrintReportBtn: 'Drucken / PDF',
  orgBooksExportCsvBtn: 'CSV exportieren',
  alertRegionBadge: 'Region / GPS',
  alertGpsScopedNote: 'Warnungen gelten nur für deinen GPS-Bereich (~60 km).',
  alertAllCalmRegion: 'Keine aktiven Warnungen in deiner Region.',
};

const SK: PhaseCTranslations = {
  ...EN,
  orgWardenTitle: 'Registrovať rybársku stráž za organizáciu / zväz',
  orgWardenSubtitle: 'Schválení predsedovia organizácií a zväzy môžu priamo zapísať rybársku stráž.',
  orgWardenFullName: 'Meno a priezvisko *',
  orgWardenBadge: 'Číslo odznaku / preukazu',
  orgWardenRiver: 'Rieka / revír *',
  orgWardenSector: 'Sektor dohľadu *',
  orgWardenSubmit: 'Zapísať člena stráže',
  orgWardenSuccess: 'Člen rybárskej stráže bol úspešne zapísaný.',
  orgWardenRegisteredBy: 'Registroval',
  roomAssocInfoLabel: 'Oznamy organizácií a klubov',
  roomAssocInfoShort: 'Organizácie',
  roomFedInfoLabel: 'Oznamy zväzov a asociácií',
  roomFedInfoShort: 'Zväzy',
  roomWardenForumLabel: 'Fórum rybárskej stráže',
  roomWardenForumShort: 'Stráž',
  filterMyAssocOnly: 'Moje organizácie',
  filterAllOrgs: 'Všetky',
  openOrgForumBtn: 'Otvoriť vo Fóre',
  knotsTabTitle: '5 najlepších uzlov',
  hooksTabTitle: 'Sprievodca háčikmi',
  hookCurvesTitle: 'Tvary a oblúky háčikov',
  hookSpeciesTitle: 'Aký háčik na akú rybu',
  knotStepPrefix: 'Krok',
  pwaModalTitle: 'Inštalovať aplikáciu do telefónu',
  pwaDirectInstallBtn: 'Inštalovať aplikáciu teraz',
  pwaAlreadyInstalled: 'Aplikácia je už nainštalovaná.',
  ownerExportToggle: 'Pre majiteľa webu: Stiahnuť ZIP a .AAB na server',
  quickAiFishBtn: 'Odfotiť rybu (AI)',
  aiIdentifyingAuto: 'AI rozpoznáva druh ryby z fotografie...',
  orgBooksTabLabel: 'Kancelária & Knihy',
  orgBooksTitle: 'Kancelária, účtovníctvo a správy organizácie',
  orgBooksPrivateBadge: 'Súkromné · Len organizácia',
  orgBooksSubLedger: 'Kniha príjmov a výdavkov',
  orgBooksSubSponsors: 'Členovia, dary a sponzori',
  orgBooksSubReport: 'Oficiálna správa & Tlač',
  orgBooksAutoImportBtn: 'Preniesť údaje do kníh',
  orgBooksPrintReportBtn: 'Tlačiť / PDF',
  orgBooksExportCsvBtn: 'Export CSV',
  alertRegionBadge: 'Región / GPS',
  alertGpsScopedNote: 'Výstrahy platia len pre tvoju GPS oblasť (~60 km).',
  alertAllCalmRegion: 'Žiadne aktívne výstrahy pre tvoj región.',
};

const HU: PhaseCTranslations = {
  ...EN,
  orgWardenTitle: 'Halőr regisztrálása egyesület / szövetség nevében',
  orgWardenSubtitle: 'Jóváhagyott egyesületi elnökök és szövetségek közvetlenül rögzíthetnek halőröket.',
  orgWardenFullName: 'Halőr neve *',
  orgWardenBadge: 'Jelvényszám',
  orgWardenRiver: 'Folyó / víz *',
  orgWardenSector: 'Terület / szektor *',
  orgWardenSubmit: 'Halőr rögzítése',
  orgWardenSuccess: 'Halőr sikeresen regisztrálva.',
  orgWardenRegisteredBy: 'Regisztrálta',
  roomAssocInfoLabel: 'Egyesületi hírek',
  roomAssocInfoShort: 'Egyesületek',
  roomFedInfoLabel: 'Szövetségi közlemények',
  roomFedInfoShort: 'Szövetségek',
  roomWardenForumLabel: 'Halőr fórum',
  roomWardenForumShort: 'Halőrök',
  filterMyAssocOnly: 'Saját egyesületeim',
  filterAllOrgs: 'Összes',
  openOrgForumBtn: 'Megnyitás a Fórumban',
  knotsTabTitle: '5 legjobb horgászcsomó',
  hooksTabTitle: 'Horog útmutató (méretek & ívek)',
  hookCurvesTitle: 'Horogformák és ívek',
  hookSpeciesTitle: 'Melyik horog melyik halhoz',
  knotStepPrefix: 'Lépés',
  pwaModalTitle: 'Alkalmazás telepítése telefonra',
  pwaDirectInstallBtn: 'Telepítés most',
  pwaAlreadyInstalled: 'Az alkalmazás már telepítve van.',
  ownerExportToggle: 'Tulajdonosnak: ZIP és .AAB letöltése szerverhez',
  quickAiFishBtn: 'Hal fotózása (AI)',
  aiIdentifyingAuto: 'Az AI felismeri a halfajt a fotóról...',
  orgBooksTabLabel: 'Iroda & Könyvelés',
  orgBooksTitle: 'Egyesületi iroda, könyvelés és jelentések',
  orgBooksPrivateBadge: 'Privát · Csak szervezetnek',
  orgBooksSubLedger: 'Bevételek és kiadások',
  orgBooksSubSponsors: 'Tagok, adományok, szponzorok',
  orgBooksSubReport: 'Hivatalos jelentés & Nyomtatás',
  orgBooksAutoImportBtn: 'Adatok átvétele a könyvekbe',
  orgBooksPrintReportBtn: 'Nyomtatás / PDF',
  orgBooksExportCsvBtn: 'CSV export',
  alertRegionBadge: 'Régió / GPS',
  alertGpsScopedNote: 'A riasztások csak a saját GPS körzetedre (~60 km) vonatkoznak.',
  alertAllCalmRegion: 'Nincs aktív riasztás a régiódban.',
};

const FR: PhaseCTranslations = {
  ...EN,
  orgWardenTitle: 'Inscrire un garde-pêche au nom de l’association / fédération',
  orgWardenSubmit: 'Enregistrer le garde-pêche',
  roomAssocInfoLabel: 'Infos associations & clubs',
  roomAssocInfoShort: 'Associations',
  roomFedInfoLabel: 'Annonces fédérations',
  roomFedInfoShort: 'Fédérations',
  roomWardenForumLabel: 'Forum des gardes-pêche',
  roomWardenForumShort: 'Gardes',
  filterMyAssocOnly: 'Mes associations',
  openOrgForumBtn: 'Ouvrir dans le Forum',
  knotsTabTitle: '5 meilleurs nœuds',
  hooksTabTitle: 'Guide des hameçons',
  hookCurvesTitle: 'Formes et courbures d’hameçons',
  hookSpeciesTitle: 'Quel hameçon pour quel poisson',
  knotStepPrefix: 'Étape',
  pwaModalTitle: 'Installer l’application sur téléphone',
  pwaDirectInstallBtn: 'Installer maintenant',
  ownerExportToggle: 'Propriétaire : Télécharger ZIP & .AAB serveur',
  quickAiFishBtn: 'Photo poisson (IA)',
  orgBooksTabLabel: 'Bureau & Comptes',
  orgBooksTitle: 'Bureau, comptabilité et rapports de l’organisation',
  orgBooksSubLedger: 'Recettes & dépenses',
  orgBooksSubSponsors: 'Membres, dons & sponsors',
  orgBooksSubReport: 'Rapport officiel & Impression',
  orgBooksPrintReportBtn: 'Imprimer / PDF',
  orgBooksExportCsvBtn: 'Exporter CSV',
  alertRegionBadge: 'Région / GPS',
  alertAllCalmRegion: 'Aucune alerte active dans votre région.',
};

const ES: PhaseCTranslations = {
  ...EN,
  orgWardenTitle: 'Registrar guarda de pesca por sociedad / federación',
  orgWardenSubmit: 'Registrar guarda',
  roomAssocInfoLabel: 'Avisos de clubes y sociedades',
  roomAssocInfoShort: 'Clubes',
  roomFedInfoLabel: 'Avisos de federaciones',
  roomFedInfoShort: 'Federaciones',
  roomWardenForumLabel: 'Foro de guardas',
  roomWardenForumShort: 'Guardas',
  filterMyAssocOnly: 'Mis sociedades',
  openOrgForumBtn: 'Abrir en el Foro',
  knotsTabTitle: '5 mejores nudos',
  hooksTabTitle: 'Guía de anzuelos',
  hookCurvesTitle: 'Formas y curvas de anzuelos',
  hookSpeciesTitle: 'Qué anzuelo para cada pez',
  knotStepPrefix: 'Paso',
  pwaModalTitle: 'Instalar app en el móvil',
  pwaDirectInstallBtn: 'Instalar aplicación',
  ownerExportToggle: 'Propietario: Descargar ZIP y .AAB para servidor',
  quickAiFishBtn: 'Foto del pez (IA)',
  orgBooksTabLabel: 'Oficina y Libros',
  orgBooksTitle: 'Oficina, contabilidad e informes de organización',
  orgBooksSubLedger: 'Ingresos y gastos',
  orgBooksSubSponsors: 'Socios, donaciones y patrocinadores',
  orgBooksSubReport: 'Informe oficial e Impresión',
  orgBooksPrintReportBtn: 'Imprimir / PDF',
  orgBooksExportCsvBtn: 'Exportar CSV',
  alertRegionBadge: 'Región / GPS',
  alertAllCalmRegion: 'Sin alertas activas en tu región.',
};

const IT: PhaseCTranslations = {
  ...EN,
  orgWardenTitle: 'Registra guardia ittica per associazione / federazione',
  orgWardenSubmit: 'Registra guardia ittica',
  roomAssocInfoLabel: 'Avvisi associazioni e club',
  roomAssocInfoShort: 'Associazioni',
  roomFedInfoLabel: 'Comunicati federazioni',
  roomFedInfoShort: 'Federazioni',
  roomWardenForumLabel: 'Forum guardie ittiche',
  roomWardenForumShort: 'Guardie',
  filterMyAssocOnly: 'Le mie associazioni',
  openOrgForumBtn: 'Apri nel Forum',
  knotsTabTitle: '5 migliori nodi',
  hooksTabTitle: 'Guida agli ami',
  hookCurvesTitle: 'Forme e curvature degli ami',
  hookSpeciesTitle: 'Quale amo per ogni pesce',
  knotStepPrefix: 'Passo',
  pwaModalTitle: 'Installa app sul telefono',
  pwaDirectInstallBtn: 'Installa subito',
  ownerExportToggle: 'Proprietario: Scarica ZIP e .AAB per server',
  quickAiFishBtn: 'Foto pesce (IA)',
  orgBooksTabLabel: 'Ufficio & Libri',
  orgBooksTitle: 'Ufficio, contabilità e relazioni organizzazione',
  orgBooksSubLedger: 'Entrate e uscite',
  orgBooksSubSponsors: 'Soci, donazioni e sponsor',
  orgBooksSubReport: 'Relazione ufficiale & Stampa',
  orgBooksPrintReportBtn: 'Stampa / PDF',
  orgBooksExportCsvBtn: 'Esporta CSV',
  alertRegionBadge: 'Regione / GPS',
  alertAllCalmRegion: 'Nessuna allerta attiva nella tua regione.',
};

const PL: PhaseCTranslations = {
  ...EN,
  orgWardenTitle: 'Rejestracja strażników przez organizację',
  roomAssocInfoLabel: 'Koło — ogłoszenia i informacje',
  roomAssocInfoShort: 'Koło (Info)',
  roomFedInfoLabel: 'Związek — ogłoszenia i informacje',
  roomFedInfoShort: 'Związek (Info)',
  roomWardenForumLabel: 'Straż rybacka — raporty z wody',
  roomWardenForumShort: 'Straż (Info)',
  knotsTabTitle: '5 najlepszych węzłów',
  hooksTabTitle: 'Przewodnik po hakach',
  pwaModalTitle: 'Zainstaluj EuroFishHub na telefonie',
  pwaModalSubtitle: 'Działa jak prawdziwa aplikacja bez sklepu — szybki start, ikona na ekranie i powiadomienia.',
  pwaDirectInstallBtn: 'Zainstaluj aplikację na telefonie',
  pwaAlreadyInstalled: 'Aplikacja jest już zainstalowana na tym urządzeniu',
  pwaAndroidGuideTitle: 'Android (Chrome / Edge / Samsung Internet)',
  pwaIosGuideTitle: 'iPhone / iPad (Safari)',
  quickAiFishBtn: 'Rozpoznaj rybę AI (Aparat)',
  orgBooksTabLabel: 'Księgowość',
  orgBooksTitle: 'Biuro, księgowość i raporty organizacji',
  orgBooksSubLedger: 'Przychody i wydatki',
  orgBooksSubSponsors: 'Członkowie, darowizny i sponsorzy',
  orgBooksSubReport: 'Raport oficjalny i druk',
  orgBooksPrintReportBtn: 'Drukuj / PDF',
  orgBooksExportCsvBtn: 'Eksportuj CSV',
  alertRegionBadge: 'Region / GPS',
  alertAllCalmRegion: 'Brak aktywnych alertów w Twoim regionie.',
};

const NL: PhaseCTranslations = {
  ...EN,
  orgWardenTitle: 'Controleurs registreren via vereniging',
  roomAssocInfoLabel: 'Vereniging — mededelingen & info',
  roomAssocInfoShort: 'Vereniging (Info)',
  roomFedInfoLabel: 'Federatie — mededelingen & info',
  roomFedInfoShort: 'Federatie (Info)',
  roomWardenForumLabel: 'Viscontroleurs — waterrapporten',
  roomWardenForumShort: 'Controleurs (Info)',
  knotsTabTitle: 'Top 5 visknopen',
  hooksTabTitle: 'Hakenwijzer',
  pwaModalTitle: 'Installeer EuroFishHub op je telefoon',
  pwaModalSubtitle: 'Werkt als een echte app zonder appstore — direct starten, startscherm-icoon en meldingen.',
  pwaDirectInstallBtn: 'App op telefoon installeren',
  pwaAlreadyInstalled: 'De app is al geïnstalleerd op dit apparaat',
  pwaAndroidGuideTitle: 'Android (Chrome / Edge / Samsung Internet)',
  pwaIosGuideTitle: 'iPhone / iPad (Safari)',
  quickAiFishBtn: 'AI Visherkenning (Camera)',
  orgBooksTabLabel: 'Boekhouding',
  orgBooksTitle: 'Kantoor, boekhouding en verenigingsverslagen',
  orgBooksSubLedger: 'Inkomsten en uitgaven',
  orgBooksSubSponsors: 'Leden, donaties & sponsors',
  orgBooksSubReport: 'Officieel verslag & Afdrukken',
  orgBooksPrintReportBtn: 'Afdrukken / PDF',
  orgBooksExportCsvBtn: 'Exporteer CSV',
  alertRegionBadge: 'Regio / GPS',
  alertAllCalmRegion: 'Geen actieve waarschuwingen in jouw regio.',
};

const RO: PhaseCTranslations = {
  ...EN,
  orgWardenTitle: 'Înregistrare paznici prin organizație',
  roomAssocInfoLabel: 'Asociație — anunțuri și informații',
  roomAssocInfoShort: 'Asociație (Info)',
  roomFedInfoLabel: 'Federație — anunțuri și informații',
  roomFedInfoShort: 'Federație (Info)',
  roomWardenForumLabel: 'Paznici piscicoli — rapoarte de pe apă',
  roomWardenForumShort: 'Paznici (Info)',
  knotsTabTitle: 'Top 5 noduri de pescuit',
  hooksTabTitle: 'Ghid cârlige',
  pwaModalTitle: 'Instalează EuroFishHub pe telefon',
  pwaModalSubtitle: 'Funcționează ca o aplicație nativă fără magazin — pornire rapidă, pictogramă și notificări.',
  pwaDirectInstallBtn: 'Instalează aplicația pe telefon',
  pwaAlreadyInstalled: 'Aplicația este deja instalată pe acest dispozitiv',
  pwaAndroidGuideTitle: 'Android (Chrome / Edge / Samsung Internet)',
  pwaIosGuideTitle: 'iPhone / iPad (Safari)',
  quickAiFishBtn: 'Identificare pește AI (Cameră)',
  orgBooksTabLabel: 'Contabilitate',
  orgBooksTitle: 'Birou, contabilitate și rapoarte organizație',
  orgBooksSubLedger: 'Venituri și cheltuieli',
  orgBooksSubSponsors: 'Membri, donații și sponsori',
  orgBooksSubReport: 'Raport oficial & Tipărire',
  orgBooksPrintReportBtn: 'Tipărește / PDF',
  orgBooksExportCsvBtn: 'Exportă CSV',
  alertRegionBadge: 'Regiune / GPS',
  alertAllCalmRegion: 'Nicio alertă activă în regiunea ta.',
};

const MAP: Record<LanguageCode, PhaseCTranslations> = {
  sr: SR,
  en: EN,
  de: DE,
  sk: SK,
  hu: HU,
  fr: FR,
  es: ES,
  it: IT,
  pl: PL,
  nl: NL,
  ro: RO,
  other: EN,
};

export function getPhaseCText(lang: LanguageCode): PhaseCTranslations {
  return MAP[lang] || EN;
}
