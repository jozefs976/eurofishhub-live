import {
  AssociationPostCategory,
  LanguageCode,
  WardenPatrolStatus,
} from '../types/fishing';
import { EXTRA_TRANSLATIONS_LATIN_OTHER } from './extraTranslationsLatinOther';

export interface ExtraStrings {
  navTabs: {
    udruzenje: string;
    firme: string;
    ribocuvari: string;
    searchShopPlaceholder: string;
    useGpsCoordsBtn: string;
    wardenContactsTitle: string;
    allShopsCount: string;
  };
  notifications: {
    barTitle: string;
    shopOffers: string;
    wardenReports: string;
    assocReports: string;
    communityReports: string;
    onLabel: string;
    mutedLabel: string;
  };
  shops: {
    adBoardTitle: string;
    adBoardSubtitle: string;
    muteOffersBtn: string;
    unmuteOffersBtn: string;
    offersMutedHint: string;
    nearestShopTitle: string;
    distanceKm: string;
    showOnMap: string;
    findNearestBtn: string;
    directoryTitle: string;
    addShopTitle: string;
    shopNameLabel: string;
    shopNamePlaceholder: string;
    riverLabel: string;
    cityLabel: string;
    cityPlaceholder: string;
    addressLabel: string;
    addressPlaceholder: string;
    phoneLabel: string;
    phonePlaceholder: string;
    adFieldLabel: string;
    adFieldPlaceholder: string;
    promoteCheckLabel: string;
    saveShopBtn: string;
    savingShop: string;
    updateOfferBtn: string;
    editOfferPlaceholder: string;
    saveOfferBtn: string;
    noPromosYet: string;
    offerUpdatedLabel: string;
    sellerAdBadge: string;
    nearestBannerPrefix: string;
    adDurationLabel: string;
    expiresPrefix: string;
    unlimitedLabel: string;
    approvalPending: string;
    approvalApproved: string;
    approvalRejected: string;
    deleteShopBtn: string;
    editShopBtn: string;
  };
  community: {
    tabAnglers: string;
    tabWardens: string;
    tabAssociation: string;
    filterActiveRiverOnly: string;
    filterAllRivers: string;
    autoUpdatedForRiver: string;
  };
  warden: {
    title: string;
    subtitle: string;
    emptyState: string;
    formTitle: string;
    serviceNameLabel: string;
    serviceNamePlaceholder: string;
    riverLabel: string;
    sectorLabel: string;
    sectorPlaceholder: string;
    waterStateLabel: string;
    patrolStatusLabel: string;
    messageLabel: string;
    messagePlaceholder: string;
    publishBtn: string;
    publishing: string;
    statusLabels: Record<WardenPatrolStatus, string>;
    mutedNotice: string;
    onlyRegisteredNotice: string;
    registerTitle: string;
    registerSubtitle: string;
    roleLabel: string;
    roleWarden: string;
    rolePresident: string;
    fullNameLabel: string;
    fullNamePlaceholder: string;
    badgeNumberLabel: string;
    badgePlaceholder: string;
    phoneLabel: string;
    manualSectorToggle: string;
    selectSectorOption: string;
    photosLabel: string;
    addPhotosBtn: string;
    wardenNameInputLabel: string;
    submitRegistrationBtn: string;
    updateRegistrationBtn: string;
    submittingReg: string;
    regPendingBanner: string;
    regRejectedBanner: string;
    regApprovedBanner: string;
    selectAssocLabel: string;
    closeLightbox: string;
  };
  association: {
    title: string;
    subtitle: string;
    signInRequired: string;
    myClubsTitle: string;
    noClubsYet: string;
    joinExistingTitle: string;
    selectClubLabel: string;
    joinCodeLabel: string;
    joinCodePlaceholder: string;
    joinBtn: string;
    joining: string;
    createClubTitle: string;
    clubNameLabel: string;
    clubNamePlaceholder: string;
    riverLabel: string;
    cityLabel: string;
    descLabel: string;
    descPlaceholder: string;
    setCodeLabel: string;
    setCodePlaceholder: string;
    createBtn: string;
    creating: string;
    leaveBtn: string;
    memberOnlyBadge: string;
    inviteCodeShow: string;
    postCategoryLabel: string;
    postTitleLabel: string;
    postTitlePlaceholder: string;
    eventDateLabel: string;
    postMessageLabel: string;
    postMessagePlaceholder: string;
    publishPostBtn: string;
    publishingPost: string;
    noPostsYet: string;
    categories: Record<AssociationPostCategory, string>;
    errWrongCode: string;
    errAlreadyMember: string;
    errNeedSignIn: string;
    mutedNotice: string;
    waitingApprovalLabel: string;
    rejectedLabel: string;
    publishClubCompBtn: string;
    infoMembersLabel: string;
    infoMembersPlaceholder: string;
    approvalNote: string;
    noApprovedAssocs: string;
  };
  digest: {
    openBtn: string;
    modalTitle: string;
    modalSubtitle: string;
    closeBtn: string;
    sectionConditions: string;
    sectionWardens: string;
    sectionShops: string;
    sectionClub: string;
    sectionAnglers: string;
    sectionFeedings: string;
    nothingToday: string;
    offersMutedNote: string;
  };
  feeding: {
    sectionTitle: string;
    sectionSubtitle: string;
    timerLabel: string;
    intervalLabel: string;
    timeToFeed: string;
    spotSelectLabel: string;
    customSpotPlaceholder: string;
    baitMixLabel: string;
    baitMixPlaceholder: string;
    amountLabel: string;
    amountPlaceholder: string;
    autoTimestampNote: string;
    logFeedingBtn: string;
    saving: string;
    recentTitle: string;
    noFeedingsYet: string;
    spotLastFed: string;
    spotFeedCount: string;
    spotCatchCount: string;
    spotBestCatch: string;
    logFeedingHereBtn: string;
    minShort: string;
  };
  sonar: {
    title: string;
    subtitle: string;
    uploadFileBtn: string;
    connectSerialBtn: string;
    loadSampleBtn: string;
    pastePlaceholder: string;
    parsePasteBtn: string;
    serialUnsupported: string;
    serialConnected: string;
    parseSuccess: string;
    parseError: string;
    statsPoints: string;
    statsMinDepth: string;
    statsMaxDepth: string;
    statsAvgDepth: string;
    hotspotsTitle: string;
    saveHotspotAsSpot: string;
    savedHotspotToast: string;
    clearTerrain: string;
    depthLegendShallow: string;
    depthLegendMid: string;
    depthLegendDeep: string;
  };
  expensesUi: {
    tabLabel: string;
    monthLabel: string;
    currentMonthBtn: string;
    monthlyTotalLabel: string;
    allTimeTotalLabel: string;
    topCategoryLabel: string;
    itemsCountSuffix: string;
    chartTitle: string;
    chartModeCategories: string;
    chartModeMonthly: string;
    dateLabel: string;
    quickCategoryHint: string;
    filterMonthOnly: string;
    filterAllMonths: string;
    noExpensesInMonth: string;
    prevMonthAria: string;
    nextMonthAria: string;
  };
}

export const EXTRA_TRANSLATIONS: Record<LanguageCode, ExtraStrings> = {
  sr: {
    navTabs: {
      udruzenje: 'Organizacije',
      firme: 'Firme',
      ribocuvari: 'Ribočuvari',
      searchShopPlaceholder: 'Pretraži firmu, reku ili grad...',
      useGpsCoordsBtn: 'Preuzmi moj GPS',
      wardenContactsTitle: 'Dežurne ribočuvarske službe na rekama',
      allShopsCount: 'Ukupno firmi i prodavnica',
    },
    notifications: {
      barTitle: 'Obaveštenja i prikazi',
      shopOffers: 'Ponude prodavnica',
      wardenReports: 'Ribočuvari',
      assocReports: 'Udruženje',
      communityReports: 'Prijave sa reke',
      onLabel: 'Uključeno',
      mutedLabel: 'Isključeno',
    },
    shops: {
      adBoardTitle: 'Mala reklamna tabla prodavnica — današnja ponuda',
      adBoardSubtitle: 'Sveži mamci, kederi, crvići i dnevne akcije prodavaca na vodi',
      muteOffersBtn: 'Isključi ponude',
      unmuteOffersBtn: 'Uključi ponude',
      offersMutedHint: 'Obaveštenja i reklame prodavnica su trenutno isključene.',
      nearestShopTitle: 'Najbliža prodavnica opreme i mamaca',
      distanceKm: 'km udaljeno',
      showOnMap: 'Prikaži na mapi',
      findNearestBtn: 'Najbliža prodavnica',
      directoryTitle: 'Prodavnice opreme i mamaca',
      addShopTitle: 'Dodaj prodavnicu / postavi reklamu',
      shopNameLabel: 'Naziv prodavnice',
      shopNamePlaceholder: 'npr. Ribomarket Tamiš',
      riverLabel: 'Reka / zona',
      cityLabel: 'Mesto / Grad',
      cityPlaceholder: 'npr. Pančevo',
      addressLabel: 'Adresa / detalji',
      addressPlaceholder: 'Ulica i radno vreme',
      phoneLabel: 'Telefon',
      phonePlaceholder: 'npr. 064-123-4567',
      adFieldLabel: 'Reklamno polje prodavca (današnja ponuda)',
      adFieldPlaceholder: 'npr. Stigli nam kederi, crvići durdubaci, novi štapovi na akciji -15%!',
      promoteCheckLabel: 'Prikaži na reklamnoj tabli danas',
      saveShopBtn: 'Sačuvaj prodavnicu i ponudu',
      savingShop: 'Čuvanje...',
      updateOfferBtn: 'Ažuriraj današnju ponudu',
      editOfferPlaceholder: 'Upišite današnju ponudu (npr. Stigli durdubaci i kederi)...',
      saveOfferBtn: 'Objavi ponudu',
      noPromosYet: 'Još nema aktivnih dnevnih reklama prodavaca. Prodavac može dodati svoju ponudu na tabu Mape.',
      offerUpdatedLabel: 'Ažurirano',
      sellerAdBadge: 'Reklama prodavca',
      nearestBannerPrefix: 'Najbliža prodavnica vašoj lokaciji',
      adDurationLabel: 'Trajanje oglasa',
      expiresPrefix: 'Ističe',
      unlimitedLabel: 'Neograničeno',
      approvalPending: 'Čeka odobrenje admina',
      approvalApproved: 'Odobreno',
      approvalRejected: 'Odbijeno',
      deleteShopBtn: 'Obriši firmu',
      editShopBtn: 'Izmeni ponudu',
    },
    community: {
      tabAnglers: 'Ribolovci sa reke',
      tabWardens: 'Ribočuvarska služba',
      tabAssociation: 'Udruženje (članovi)',
      filterActiveRiverOnly: 'Samo aktivna reka',
      filterAllRivers: 'Sve reke',
      autoUpdatedForRiver: 'Automatski prilagođeno za reku',
    },
    warden: {
      title: 'Dnevni izveštaji ribočuvarske službe',
      subtitle: 'Zvanične dnevne kontrole, stanje terena i upozorenja za izabranu reku',
      emptyState: 'Nema novih izveštaja ribočuvarske službe za izabranu reku.',
      formTitle: 'Objavi dnevni ribočuvarski izveštaj',
      serviceNameLabel: 'Naziv službe / čuvara',
      serviceNamePlaceholder: 'npr. Ribočuvarska služba Južni Banat',
      riverLabel: 'Reka',
      sectorLabel: 'Sektor / potez',
      sectorPlaceholder: 'npr. Brana Tomaševac – Pančevo',
      waterStateLabel: 'Stanje na vodi',
      patrolStatusLabel: 'Status kontrole',
      messageLabel: 'Dnevni izveštaj',
      messagePlaceholder: 'npr. Redovna kontrola dozvola, voda u blagom porastu, uklonjene 2 nelegalne mreže...',
      publishBtn: 'Objavi izveštaj službe',
      publishing: 'Objavljivanje...',
      statusLabels: {
        redovna: 'Redovna kontrola',
        pojacana: 'Pojačan nadzor',
        upozorenje: 'Upozorenje na vodi',
      },
      mutedNotice: 'Obaveštenja ribočuvarske službe su isključena u podešavanjima.',
      onlyRegisteredNotice: 'Dnevni izveštaj mogu podnositi samo registrovani ribočuvar ili registrovani predsednik ribarskog udruženja koje odobri admin.',
      registerTitle: 'Registracija ribočuvara / predsednika udruženja',
      registerSubtitle: 'Prijavite se na svoj revir i sačekajte potvrdu administratora da biste slali izveštaje i slike.',
      roleLabel: 'Uloga',
      roleWarden: 'Ribočuvar na reviru',
      rolePresident: 'Predsednik ribarskog udruženja',
      fullNameLabel: 'Ime i prezime *',
      fullNamePlaceholder: 'npr. Marko Petrović',
      badgeNumberLabel: 'Broj legitimacije / značke',
      badgePlaceholder: 'npr. RC-042',
      phoneLabel: 'Telefon *',
      manualSectorToggle: 'Ručni upis revira / sektora',
      selectSectorOption: 'Izaberi ponuđeni sektor',
      photosLabel: 'Fotografije iz kontrole (maks. 3)',
      addPhotosBtn: 'Dodaj fotografije',
      wardenNameInputLabel: 'Ime ribočuvara / podnosioca',
      submitRegistrationBtn: 'Pošalji zahtev adminu',
      updateRegistrationBtn: 'Ažuriraj prijavu',
      submittingReg: 'Slanje zahteva...',
      regPendingBanner: 'Vaša prijava čeka potvrdu administratora. Nakon odobrenja moći ćete da podnosite izveštaje i fotografije.',
      regRejectedBanner: 'Vaša prijava je odbijena od strane administratora. Ispravite podatke i pošaljite ponovo.',
      regApprovedBanner: 'Nalog je odobren: možete podnositi dnevne izveštaje i fotografije.',
      selectAssocLabel: 'Udruženje koje predstavljate',
      closeLightbox: 'Zatvori sliku',
    },
    association: {
      title: 'Izveštaji ribolovačkog udruženja',
      subtitle: 'Privatna oglasna tabla samo za članove udruženja — akcije, sastanci, dogovori i takmičenja',
      signInRequired: 'Prijavite se nalogom (email ili Google) da biste kreirali udruženje ili pristupili izveštajima za članove.',
      myClubsTitle: 'Moja udruženja',
      noClubsYet: 'Još niste član nijednog udruženja. Pridružite se putem koda ili osnujte novo.',
      joinExistingTitle: 'Pridruži se udruženju',
      selectClubLabel: 'Izaberite udruženje',
      joinCodeLabel: 'Članski pristupni kod',
      joinCodePlaceholder: 'npr. TAMIS2026',
      joinBtn: 'Pridruži se',
      joining: 'Provera koda...',
      createClubTitle: 'Registruj novo udruženje',
      clubNameLabel: 'Naziv udruženja / USR',
      clubNamePlaceholder: 'npr. USR Tamiš Pančevo',
      riverLabel: 'Matična reka',
      cityLabel: 'Grad / mesto',
      descLabel: 'Kratak opis',
      descPlaceholder: 'Oblast ribolova i sekcije',
      setCodeLabel: 'Pristupni kod za članove (min. 3 znaka)',
      setCodePlaceholder: 'npr. TAMIS2026',
      createBtn: 'Kreiraj udruženje',
      creating: 'Kreiranje...',
      leaveBtn: 'Napusti',
      memberOnlyBadge: 'Samo za članove',
      inviteCodeShow: 'Kod za članove',
      postCategoryLabel: 'Vrsta objave',
      postTitleLabel: 'Naslov objave',
      postTitlePlaceholder: 'npr. Akcija čišćenja obale kod brane',
      eventDateLabel: 'Datum događaja (opciono)',
      postMessageLabel: 'Detalji za članove',
      postMessagePlaceholder: 'Dogovoreno vreme okupljanja, agenda sastanka, propozicije takmičenja...',
      publishPostBtn: 'Objavi članovima',
      publishingPost: 'Slanje...',
      noPostsYet: 'Nema još objava u ovom udruženju.',
      categories: {
        akcija: 'Radna akcija / Poribljavanje',
        sastanak: 'Sastanak članova',
        dogovor: 'Dogovor / Odluka',
        takmicenje: 'Takmičenje / Kup',
        opste: 'Obaveštenje članovima',
      },
      errWrongCode: 'Pristupni kod nije ispravan ili nemate dozvolu za ovo udruženje.',
      errAlreadyMember: 'Već ste član ovog udruženja.',
      errNeedSignIn: 'Potrebna je prijava nalogom za pristup udruženju.',
      mutedNotice: 'Obaveštenja udruženja su trenutno isključena.',
      waitingApprovalLabel: 'Čeka odobrenje admina',
      rejectedLabel: 'Zahtev odbijen',
      publishClubCompBtn: 'Objavi takmičenje udruženja',
      infoMembersLabel: 'Informacije kluba (samo za članove)',
      infoMembersPlaceholder: 'Pravila, sastanci, plan akcija...',
      approvalNote: 'Novo udruženje dobija kod za članove i čeka odobrenje administratora pre javnog prikaza.',
      noApprovedAssocs: 'Još nema odobrenih udruženja',
    },
    digest: {
      openBtn: 'Na pauzi — Šta je aktuelno danas',
      modalTitle: 'Na pauzi · Dnevni pregled na vodi',
      modalSubtitle: 'Brzi sažetak svega što je aktuelno danas na reci',
      closeBtn: 'Nazad na pecanje',
      sectionConditions: 'Voda i najbolji prozor danas',
      sectionWardens: 'Ribočuvarski izveštaji danas',
      sectionShops: 'Akcije i ponude prodavnica',
      sectionClub: 'Vesti iz tvog udruženja',
      sectionAnglers: 'Prijave kolega sa vode danas',
      sectionFeedings: 'Tvoja hranjenja danas',
      nothingToday: 'Nema novih objava za ovu sekciju danas.',
      offersMutedNote: 'Ponude prodavnica su isključene u tvojim podešavanjima.',
    },
    feeding: {
      sectionTitle: 'Tajmer hranjenja i evidencija',
      sectionSubtitle: 'Prati ciklus prihrane, automatski upisuj vreme i poveži sa mestom',
      timerLabel: 'Tajmer hranjenja',
      intervalLabel: 'Ciklus',
      timeToFeed: 'Vreme je za novo hranjenje!',
      spotSelectLabel: 'Lokacija / pozicija',
      customSpotPlaceholder: 'Naziv mesta (npr. Šaran rupa kod vrbe)',
      baitMixLabel: 'Čime je hranjeno',
      baitMixPlaceholder: 'npr. Kuvani kukuruz + boila šljiva 18mm + peleti',
      amountLabel: 'Količina',
      amountPlaceholder: 'npr. 1.5 kg / 6 spomba',
      autoTimestampNote: 'Datum i vreme se automatski beleže u trenutku unosa.',
      logFeedingBtn: 'Evidentiraj hranjenje sada',
      saving: 'Beleženje...',
      recentTitle: 'Poslednja hranjenja',
      noFeedingsYet: 'Još nema evidentiranog hranjenja.',
      spotLastFed: 'Poslednje hranjenje',
      spotFeedCount: 'Hranjenja',
      spotCatchCount: 'Ulovi na mestu',
      spotBestCatch: 'Najveći ulov',
      logFeedingHereBtn: 'Hranjenje ovde',
      minShort: 'min',
    },
    sonar: {
      title: 'GPS Sonar — Automatski uvoz terena',
      subtitle: 'Učitajte GPX, CSV (Deeper/Garmin/Lowrance), JSON ili NMEA-0183 podatke sonara direktno na mapu',
      uploadFileBtn: 'Uvezi fajl sonara',
      connectSerialBtn: 'Poveži USB/BT Sonar',
      loadSampleBtn: 'Primer sonara',
      pastePlaceholder: 'Nalepite GPX, CSV (lat,lon,depth,temp) ili NMEA ($GPGGA / $SDDBT)...',
      parsePasteBtn: 'Učitaj teren',
      serialUnsupported: 'Direktna Web Serial veza nije podržana u ovom pregledaču. Koristite uvoz GPX/CSV/NMEA fajla.',
      serialConnected: 'Sonar povezan — prikupljene tačke terena!',
      parseSuccess: 'Uspešno prebačen teren sa sonara na mapu',
      parseError: 'Nismo prepoznali GPS koordinate i dubine u ovom fajlu.',
      statsPoints: 'Tačaka',
      statsMinDepth: 'Min dubina',
      statsMaxDepth: 'Najdublja rupa',
      statsAvgDepth: 'Prosek',
      hotspotsTitle: 'Otkrivene rupe / prelazi (sačuvaj kao poziciju)',
      saveHotspotAsSpot: 'Sačuvaj poziciju',
      savedHotspotToast: 'Sonar tačka sačuvana u tvoje pozicije!',
      clearTerrain: 'Ukloni sloj sonara',
      depthLegendShallow: 'Plićak (<2m)',
      depthLegendMid: 'Prelaz (2–5m)',
      depthLegendDeep: 'Dubina (>5m)',
    },
    expensesUi: {
      tabLabel: 'Troškovi',
      monthLabel: 'Mesec',
      currentMonthBtn: 'Ovaj mesec',
      monthlyTotalLabel: 'Zbir za mesec',
      allTimeTotalLabel: 'Ukupno (svi meseci)',
      topCategoryLabel: 'Najveći trošak',
      itemsCountSuffix: 'stavki',
      chartTitle: 'Grafikon troškova',
      chartModeCategories: 'Po kategorijama',
      chartModeMonthly: 'Po mesecima (6 mes.)',
      dateLabel: 'Datum',
      quickCategoryHint: 'Kategorija troška',
      filterMonthOnly: 'Izabrani mesec',
      filterAllMonths: 'Svi meseci',
      noExpensesInMonth: 'Nema unetih troškova za izabrani mesec.',
      prevMonthAria: 'Prethodni mesec',
      nextMonthAria: 'Sledeći mesec',
    },
  },
  en: {
    navTabs: {
      udruzenje: 'Organizations',
      firme: 'Shops',
      ribocuvari: 'Wardens',
      searchShopPlaceholder: 'Search shop, river, or city...',
      useGpsCoordsBtn: 'Use my GPS',
      wardenContactsTitle: 'On-duty River Warden Contacts',
      allShopsCount: 'Total shops & outfitters',
    },
    notifications: {
      barTitle: 'Alerts & Feed Toggles',
      shopOffers: 'Shop offers',
      wardenReports: 'Fish wardens',
      assocReports: 'Club updates',
      communityReports: 'Angler reports',
      onLabel: 'On',
      mutedLabel: 'Muted',
    },
    shops: {
      adBoardTitle: 'Tackle Shop Promo Board — Today’s Offers',
      adBoardSubtitle: 'Fresh live baits, minnows, worms, and daily shop deals near your water',
      muteOffersBtn: 'Mute shop offers',
      unmuteOffersBtn: 'Enable offers',
      offersMutedHint: 'Shop offers and promotions are currently muted.',
      nearestShopTitle: 'Nearest Bait & Tackle Shop',
      distanceKm: 'km away',
      showOnMap: 'Show on map',
      findNearestBtn: 'Nearest shop',
      directoryTitle: 'Bait & Tackle Shops',
      addShopTitle: 'Add Tackle Shop / Post Daily Ad',
      shopNameLabel: 'Shop name',
      shopNamePlaceholder: 'e.g. Danube Tackle & Bait',
      riverLabel: 'River / area',
      cityLabel: 'City / Town',
      cityPlaceholder: 'e.g. Novi Sad',
      addressLabel: 'Address / opening hours',
      addressPlaceholder: 'Street address & hours',
      phoneLabel: 'Phone',
      phonePlaceholder: 'e.g. +381 64 123 4567',
      adFieldLabel: 'Merchant Promo Box (today’s stock & deals)',
      adFieldPlaceholder: 'e.g. Fresh minnows, dendrobena worms arrived today, 15% off feeder rods!',
      promoteCheckLabel: 'Highlight on the daily promo board',
      saveShopBtn: 'Save Shop & Daily Offer',
      savingShop: 'Saving...',
      updateOfferBtn: 'Update today’s offer',
      editOfferPlaceholder: 'Write today’s stock or deal (e.g. Fresh live baits in stock)...',
      saveOfferBtn: 'Publish offer',
      noPromosYet: 'No active daily merchant offers yet. Sellers can add offers in the Maps tab.',
      offerUpdatedLabel: 'Updated',
      sellerAdBadge: 'Shop Promo',
      nearestBannerPrefix: 'Nearest shop to your location',
      adDurationLabel: 'Ad duration',
      expiresPrefix: 'Expires',
      unlimitedLabel: 'Unlimited',
      approvalPending: 'Pending admin approval',
      approvalApproved: 'Approved',
      approvalRejected: 'Rejected',
      deleteShopBtn: 'Delete shop',
      editShopBtn: 'Edit offer',
    },
    community: {
      tabAnglers: 'Angler Reports',
      tabWardens: 'Fish Wardens',
      tabAssociation: 'Club (Members Only)',
      filterActiveRiverOnly: 'Active river only',
      filterAllRivers: 'All rivers',
      autoUpdatedForRiver: 'Auto-filtered for river',
    },
    warden: {
      title: 'Fish Warden Daily River Reports',
      subtitle: 'Official daily patrols, bank conditions, and notices for the selected river',
      emptyState: 'No recent fish warden reports for the selected river.',
      formTitle: 'Publish Daily Warden Report',
      serviceNameLabel: 'Warden service / unit',
      serviceNamePlaceholder: 'e.g. River Patrol Sector South',
      riverLabel: 'River',
      sectorLabel: 'Sector / stretch',
      sectorPlaceholder: 'e.g. Weir – Downstream 10 km',
      waterStateLabel: 'Water state',
      patrolStatusLabel: 'Patrol status',
      messageLabel: 'Daily patrol report',
      messagePlaceholder: 'e.g. Routine license checks completed, rising water, 2 illegal nets removed...',
      publishBtn: 'Publish Warden Report',
      publishing: 'Publishing...',
      statusLabels: {
        redovna: 'Routine patrol',
        pojacana: 'Heightened patrol',
        upozorenje: 'River warning',
      },
      mutedNotice: 'Fish warden alerts are muted in your notification preferences.',
      onlyRegisteredNotice: 'Daily patrol reports may only be submitted by an admin-approved registered Fish Warden or Fishing Association President.',
      registerTitle: 'Warden / Club President Registration',
      registerSubtitle: 'Register your river district and wait for admin approval to submit patrol reports and photos.',
      roleLabel: 'Role',
      roleWarden: 'Licensed Fish Warden',
      rolePresident: 'Association President',
      fullNameLabel: 'Full name *',
      fullNamePlaceholder: 'e.g. Mark Miller',
      badgeNumberLabel: 'Badge / ID number',
      badgePlaceholder: 'e.g. FW-042',
      phoneLabel: 'Phone *',
      manualSectorToggle: 'Enter river sector manually',
      selectSectorOption: 'Choose listed sector',
      photosLabel: 'Patrol photos (max 3)',
      addPhotosBtn: 'Add photos',
      wardenNameInputLabel: 'Warden / Reporter name',
      submitRegistrationBtn: 'Submit to Admin for Approval',
      updateRegistrationBtn: 'Update Registration',
      submittingReg: 'Submitting...',
      regPendingBanner: 'Your registration is awaiting administrator approval. Once approved, you can post patrol reports and photos.',
      regRejectedBanner: 'Your registration was declined by the administrator. Update your details and resubmit.',
      regApprovedBanner: 'Account approved: you can submit daily patrol reports and photos.',
      selectAssocLabel: 'Association represented',
      closeLightbox: 'Close photo',
    },
    association: {
      title: 'Fishing Association Member Portal',
      subtitle: 'Private member-only board — cleanups, meetings, agreements & competitions',
      signInRequired: 'Sign in with your account (email or Google) to create a club or read member-only updates.',
      myClubsTitle: 'My Associations',
      noClubsYet: 'You are not a member of any club yet. Join with a member code or register a new club.',
      joinExistingTitle: 'Join an Association',
      selectClubLabel: 'Select association',
      joinCodeLabel: 'Member invite code',
      joinCodePlaceholder: 'e.g. TAMIS2026',
      joinBtn: 'Join Club',
      joining: 'Checking code...',
      createClubTitle: 'Register New Association',
      clubNameLabel: 'Association name',
      clubNamePlaceholder: 'e.g. Danube Anglers Club',
      riverLabel: 'Home river',
      cityLabel: 'City / Town',
      descLabel: 'Short description',
      descPlaceholder: 'Waters managed & sections',
      setCodeLabel: 'Member join code (min 3 chars)',
      setCodePlaceholder: 'e.g. DANUBE26',
      createBtn: 'Create Association',
      creating: 'Creating...',
      leaveBtn: 'Leave',
      memberOnlyBadge: 'Members Only',
      inviteCodeShow: 'Member join code',
      postCategoryLabel: 'Report type',
      postTitleLabel: 'Title',
      postTitlePlaceholder: 'e.g. Saturday riverbank cleanup',
      eventDateLabel: 'Event date (optional)',
      postMessageLabel: 'Details for members',
      postMessagePlaceholder: 'Meeting time, decisions agreed, competition rules...',
      publishPostBtn: 'Post to Members',
      publishingPost: 'Posting...',
      noPostsYet: 'No member posts in this association yet.',
      categories: {
        akcija: 'Cleanup / Stocking',
        sastanak: 'Member Meeting',
        dogovor: 'Agreement / Decision',
        takmicenje: 'Competition / Match',
        opste: 'Club Notice',
      },
      errWrongCode: 'Invalid invite code or permission denied.',
      errAlreadyMember: 'You are already a member of this club.',
      errNeedSignIn: 'Account sign-in is required for association access.',
      mutedNotice: 'Association alerts are currently muted.',
      waitingApprovalLabel: 'Awaiting admin approval',
      rejectedLabel: 'Request declined',
      publishClubCompBtn: 'Publish Club Competition',
      infoMembersLabel: 'Club info (members only)',
      infoMembersPlaceholder: 'Club rules, meeting schedule...',
      approvalNote: 'New associations receive a unique member code and await admin approval before public listing.',
      noApprovedAssocs: 'No approved associations yet',
    },
    digest: {
      openBtn: 'On a Break — What’s New Today',
      modalTitle: 'Break Time · Today’s Water Digest',
      modalSubtitle: 'Quick summary of everything happening today on your river',
      closeBtn: 'Back to Fishing',
      sectionConditions: 'Water & Best Window Today',
      sectionWardens: 'Fish Warden Reports Today',
      sectionShops: 'Tackle Shop Offers',
      sectionClub: 'Your Club Updates',
      sectionAnglers: 'Angler Reports Today',
      sectionFeedings: 'Your Baiting Log Today',
      nothingToday: 'No entries posted in this section today.',
      offersMutedNote: 'Tackle shop offers are currently muted.',
    },
    feeding: {
      sectionTitle: 'Feeding Timer & Baiting Log',
      sectionSubtitle: 'Track spodding intervals, auto-stamp date/time, and link to your swims',
      timerLabel: 'Feeding timer',
      intervalLabel: 'Cycle',
      timeToFeed: 'Time to bait the swim!',
      spotSelectLabel: 'Swim / location',
      customSpotPlaceholder: 'Location name (e.g. Willow bend)',
      baitMixLabel: 'Bait / groundbait mix fed',
      baitMixPlaceholder: 'e.g. Boiled corn + 18mm plum boilies + pellets',
      amountLabel: 'Amount',
      amountPlaceholder: 'e.g. 1.5 kg / 6 spombs',
      autoTimestampNote: 'Date and time are recorded automatically on save.',
      logFeedingBtn: 'Log Feeding Now',
      saving: 'Logging...',
      recentTitle: 'Recent Feedings',
      noFeedingsYet: 'No baiting events logged yet.',
      spotLastFed: 'Last fed',
      spotFeedCount: 'Feedings',
      spotCatchCount: 'Catches here',
      spotBestCatch: 'Top catch',
      logFeedingHereBtn: 'Feed here',
      minShort: 'min',
    },
    sonar: {
      title: 'GPS Sonar — Auto Terrain Import',
      subtitle: 'Import GPX, CSV (Deeper/Garmin/Lowrance), JSON, or NMEA-0183 sonar scans onto the map',
      uploadFileBtn: 'Import Sonar File',
      connectSerialBtn: 'Connect USB/BT Sonar',
      loadSampleBtn: 'Load Sample Scan',
      pastePlaceholder: 'Paste GPX, CSV (lat,lon,depth,temp) or NMEA ($GPGGA / $SDDBT)...',
      parsePasteBtn: 'Import Terrain',
      serialUnsupported: 'Direct Web Serial connection is not supported in this browser. Use GPX/CSV/NMEA file import.',
      serialConnected: 'Sonar connected — bathymetry points imported!',
      parseSuccess: 'Sonar bathymetry terrain loaded on map',
      parseError: 'Could not detect GPS coordinates and depth values in that data.',
      statsPoints: 'Points',
      statsMinDepth: 'Min depth',
      statsMaxDepth: 'Deepest hole',
      statsAvgDepth: 'Average',
      hotspotsTitle: 'Detected Holes / Drop-offs (Save as Spot)',
      saveHotspotAsSpot: 'Save as Spot',
      savedHotspotToast: 'Sonar hotspot saved to your spots!',
      clearTerrain: 'Clear sonar layer',
      depthLegendShallow: 'Shallow (<2m)',
      depthLegendMid: 'Drop-off (2–5m)',
      depthLegendDeep: 'Deep (>5m)',
    },
    expensesUi: {
      tabLabel: 'Expenses',
      monthLabel: 'Month',
      currentMonthBtn: 'This month',
      monthlyTotalLabel: 'Monthly total',
      allTimeTotalLabel: 'All-time total',
      topCategoryLabel: 'Top category',
      itemsCountSuffix: 'items',
      chartTitle: 'Expense chart',
      chartModeCategories: 'By category',
      chartModeMonthly: 'Monthly (6 mo)',
      dateLabel: 'Date',
      quickCategoryHint: 'Expense category',
      filterMonthOnly: 'Selected month',
      filterAllMonths: 'All months',
      noExpensesInMonth: 'No expenses logged for the selected month.',
      prevMonthAria: 'Previous month',
      nextMonthAria: 'Next month',
    },
  },
  de: {
    navTabs: {
      udruzenje: 'Verbände',
      firme: 'Shops',
      ribocuvari: 'Aufsicht',
      searchShopPlaceholder: 'Geschäft, Fluss oder Ort suchen...',
      useGpsCoordsBtn: 'Mein GPS nutzen',
      wardenContactsTitle: 'Kontakte der Fischereiaufsicht',
      allShopsCount: 'Geschäfte & Händler gesamt',
    },
    notifications: {
      barTitle: 'Mitteilungen & Hinweise',
      shopOffers: 'Shop-Angebote',
      wardenReports: 'Fischereiaufseher',
      assocReports: 'Angelverein',
      communityReports: 'Fangmeldungen',
      onLabel: 'Aktiv',
      mutedLabel: 'Stumm',
    },
    shops: {
      adBoardTitle: 'Angelladen-Werbetafel — Tagesangebote',
      adBoardSubtitle: 'Frische Lebendköder, Maden, Köderfische und Tagesaktionen vor Ort',
      muteOffersBtn: 'Angebote ausblenden',
      unmuteOffersBtn: 'Angebote einblenden',
      offersMutedHint: 'Shop-Angebote und Werbung sind derzeit ausgeblendet.',
      nearestShopTitle: 'Nächstgelegenes Angelgeschäft',
      distanceKm: 'km entfernt',
      showOnMap: 'Auf Karte zeigen',
      findNearestBtn: 'Nächster Shop',
      directoryTitle: 'Angelgeschäfte & Köder',
      addShopTitle: 'Shop hinzufügen / Tagesangebot schalten',
      shopNameLabel: 'Name des Geschäfts',
      shopNamePlaceholder: 'z.B. Donau Tackle & Köder',
      riverLabel: 'Fluss / Region',
      cityLabel: 'Stadt / Ort',
      cityPlaceholder: 'z.B. Passau',
      addressLabel: 'Adresse / Öffnungszeiten',
      addressPlaceholder: 'Straße & Zeiten',
      phoneLabel: 'Telefon',
      phonePlaceholder: 'z.B. +49 170 123456',
      adFieldLabel: 'Werbefeld des Händlers (Tagesangebot)',
      adFieldPlaceholder: 'z.B. Frische Köderfische & Tauwürmer eingetroffen, 15% auf Feederruten!',
      promoteCheckLabel: 'Heute auf der Werbetafel hervorheben',
      saveShopBtn: 'Shop & Angebot speichern',
      savingShop: 'Speichern...',
      updateOfferBtn: 'Tagesangebot aktualisieren',
      editOfferPlaceholder: 'Heutiges Angebot eintragen...',
      saveOfferBtn: 'Veröffentlichen',
      noPromosYet: 'Noch keine Tagesangebote eingetragen. Händler können unter Karte Angebote posten.',
      offerUpdatedLabel: 'Aktualisiert',
      sellerAdBadge: 'Händler-Anzeige',
      nearestBannerPrefix: 'Nächstes Angelgeschäft in Ihrer Nähe',
      adDurationLabel: 'Anzeigendauer',
      expiresPrefix: 'Läuft ab am',
      unlimitedLabel: 'Unbegrenzt',
      approvalPending: 'Wartet auf Admin-Freigabe',
      approvalApproved: 'Freigegeben',
      approvalRejected: 'Abgelehnt',
      deleteShopBtn: 'Shop löschen',
      editShopBtn: 'Angebot bearbeiten',
    },
    community: {
      tabAnglers: 'Angler vor Ort',
      tabWardens: 'Fischereiaufseher',
      tabAssociation: 'Verein (Mitglieder)',
      filterActiveRiverOnly: 'Nur aktiver Fluss',
      filterAllRivers: 'Alle Flüsse',
      autoUpdatedForRiver: 'Automatisch gefiltert für',
    },
    warden: {
      title: 'Tagesberichte der Fischereiaufsicht',
      subtitle: 'Aktuelle Kontrollen, Gewässerzustand und Hinweise für den gewählten Fluss',
      emptyState: 'Keine aktuellen Berichte der Fischereiaufsicht für diesen Fluss.',
      formTitle: 'Tagesbericht der Aufsicht senden',
      serviceNameLabel: 'Dienststelle / Aufseher',
      serviceNamePlaceholder: 'z.B. Fischereiaufsicht Donau',
      riverLabel: 'Fluss',
      sectorLabel: 'Abschnitt / Sektor',
      sectorPlaceholder: 'z.B. Stauwehr bis Hafen',
      waterStateLabel: 'Wasserzustand',
      patrolStatusLabel: 'Kontrollstatus',
      messageLabel: 'Tagesbericht',
      messagePlaceholder: 'z.B. Regelmäßige Scheinkontrolle, steigendes Wasser, 2 Reusen entfernt...',
      publishBtn: 'Bericht veröffentlichen',
      publishing: 'Senden...',
      statusLabels: {
        redovna: 'Regelkontrolle',
        pojacana: 'Verstärkte Kontrolle',
        upozorenje: 'Warnhinweis am Wasser',
      },
      mutedNotice: 'Meldungen der Fischereiaufsicht sind stummgeschaltet.',
      onlyRegisteredNotice: 'Tagesberichte dürfen nur von registrierten und vom Admin freigegebenen Fischereiaufsehern oder Vereinspräsidenten eingereicht werden.',
      registerTitle: 'Registrierung Aufseher / Vereinspräsident',
      registerSubtitle: 'Registriere dein Revier und warte auf die Admin-Freigabe für Berichte und Fotos.',
      roleLabel: 'Rolle',
      roleWarden: 'Fischereiaufseher',
      rolePresident: 'Vereinspräsident',
      fullNameLabel: 'Vor- und Nachname *',
      fullNamePlaceholder: 'z.B. Lukas Weber',
      badgeNumberLabel: 'Ausweis- / Dienstmarken-Nr.',
      badgePlaceholder: 'z.B. FA-042',
      phoneLabel: 'Telefon *',
      manualSectorToggle: 'Sektor / Revier manuell eingeben',
      selectSectorOption: 'Sektor aus Liste wählen',
      photosLabel: 'Kontrollfotos (max. 3)',
      addPhotosBtn: 'Fotos hinzufügen',
      wardenNameInputLabel: 'Name des Aufsehers',
      submitRegistrationBtn: 'Zur Freigabe senden',
      updateRegistrationBtn: 'Anmeldung aktualisieren',
      submittingReg: 'Sende...',
      regPendingBanner: 'Deine Anmeldung wartet auf Admin-Freigabe.',
      regRejectedBanner: 'Deine Anmeldung wurde abgelehnt. Daten prüfen und erneut senden.',
      regApprovedBanner: 'Freigegeben: Du kannst Tagesberichte und Fotos veröffentlichen.',
      selectAssocLabel: 'Vertretener Verein',
      closeLightbox: 'Foto schließen',
    },
    association: {
      title: 'Vereinsportal (Nur für Mitglieder)',
      subtitle: 'Interne Vereinsmeldungen — Arbeitseinsätze, Sitzungen, Beschlüsse & Hegefischen',
      signInRequired: 'Melden Sie sich mit Ihrem Konto an, um einen Verein zu gründen oder Mitgliederberichte zu lesen.',
      myClubsTitle: 'Meine Angelvereine',
      noClubsYet: 'Noch kein Vereinsmitglied. Mit Mitgliedscode beitreten oder Verein anlegen.',
      joinExistingTitle: 'Verein beitreten',
      selectClubLabel: 'Verein auswählen',
      joinCodeLabel: 'Mitgliedscode',
      joinCodePlaceholder: 'z.B. DONAU26',
      joinBtn: 'Beitreten',
      joining: 'Prüfe Code...',
      createClubTitle: 'Neuen Verein registrieren',
      clubNameLabel: 'Vereinsname',
      clubNamePlaceholder: 'z.B. ASV Donaustadt',
      riverLabel: 'Hausgewässer',
      cityLabel: 'Ort / Stadt',
      descLabel: 'Kurzbeschreibung',
      descPlaceholder: 'Gewässerstrecken und Infos',
      setCodeLabel: 'Beitrittscode (min. 3 Zeichen)',
      setCodePlaceholder: 'z.B. DONAU26',
      createBtn: 'Verein gründen',
      creating: 'Erstellen...',
      leaveBtn: 'Austreten',
      memberOnlyBadge: 'Nur Mitglieder',
      inviteCodeShow: 'Einladungscode',
      postCategoryLabel: 'Kategorie',
      postTitleLabel: 'Titel',
      postTitlePlaceholder: 'z.B. Uferreinigung am Samstag',
      eventDateLabel: 'Termin (optional)',
      postMessageLabel: 'Details für Mitglieder',
      postMessagePlaceholder: 'Treffpunkt, Beschlüsse, Wettkampfregeln...',
      publishPostBtn: 'An Mitglieder senden',
      publishingPost: 'Senden...',
      noPostsYet: 'Noch keine internen Vereinsmeldungen.',
      categories: {
        akcija: 'Arbeitseinsatz / Besatz',
        sastanak: 'Mitgliederversammlung',
        dogovor: 'Beschluss / Vereinbarung',
        takmicenje: 'Vereinswettkampf',
        opste: 'Vereinsinfo',
      },
      errWrongCode: 'Ungültiger Mitgliedscode oder fehlende Berechtigung.',
      errAlreadyMember: 'Sie sind bereits Mitglied dieses Vereins.',
      errNeedSignIn: 'Konto-Anmeldung für Vereinszugriff erforderlich.',
      mutedNotice: 'Vereinsmeldungen sind derzeit stummgeschaltet.',
      waitingApprovalLabel: 'Wartet auf Admin-Freigabe',
      rejectedLabel: 'Antrag abgelehnt',
      publishClubCompBtn: 'Vereinswettkampf veröffentlichen',
      infoMembersLabel: 'Vereinsinfos (nur Mitglieder)',
      infoMembersPlaceholder: 'Regeln, Termine, Hinweise...',
      approvalNote: 'Neue Vereine erhalten einen Mitgliedscode und warten auf Admin-Freigabe.',
      noApprovedAssocs: 'Noch keine freigegebenen Vereine',
    },
    digest: {
      openBtn: 'In der Pause — Was heute aktuell ist',
      modalTitle: 'Pause am Wasser · Tagesübersicht',
      modalSubtitle: 'Alles Aktuelle von heute an deinem Gewässer auf einen Blick',
      closeBtn: 'Zurück zum Angeln',
      sectionConditions: 'Wasser & bestes Beißfenster heute',
      sectionWardens: 'Berichte der Fischereiaufsicht heute',
      sectionShops: 'Tagesangebote der Angelläden',
      sectionClub: 'Neues aus deinem Verein',
      sectionAnglers: 'Meldungen von Anglern heute',
      sectionFeedings: 'Deine heutigen Fütterungen',
      nothingToday: 'Heute gibt es hierzu keine neuen Einträge.',
      offersMutedNote: 'Shop-Angebote sind derzeit ausgeblendet.',
    },
    feeding: {
      sectionTitle: 'Fütterungs-Timer & Futterbuch',
      sectionSubtitle: 'Futterintervalle timen, Datum automatisch erfassen & mit Angelplatz verknüpfen',
      timerLabel: 'Fütterungs-Timer',
      intervalLabel: 'Intervall',
      timeToFeed: 'Zeit zum Nachfüttern!',
      spotSelectLabel: 'Angelplatz / Stelle',
      customSpotPlaceholder: 'Ortsname (z.B. Weidenbucht)',
      baitMixLabel: 'Gefütterter Mix / Köder',
      baitMixPlaceholder: 'z.B. Hartmais + 18mm Pflaumen-Boilies + Pellets',
      amountLabel: 'Menge',
      amountPlaceholder: 'z.B. 1,5 kg / 6 Spombs',
      autoTimestampNote: 'Datum und Uhrzeit werden beim Speichern automatisch eingetragen.',
      logFeedingBtn: 'Fütterung jetzt erfassen',
      saving: 'Speichern...',
      recentTitle: 'Letzte Fütterungen',
      noFeedingsYet: 'Noch keine Fütterungen protokolliert.',
      spotLastFed: 'Zuletzt gefüttert',
      spotFeedCount: 'Fütterungen',
      spotCatchCount: 'Fänge hier',
      spotBestCatch: 'Größter Fang',
      logFeedingHereBtn: 'Hier füttern',
      minShort: 'Min',
    },
    sonar: {
      title: 'GPS-Echolot — Automatischer Tiefen-Import',
      subtitle: 'GPX, CSV (Deeper/Garmin/Lowrance), JSON oder NMEA-0183 Echolotdaten direkt auf die Karte laden',
      uploadFileBtn: 'Sonar-Datei laden',
      connectSerialBtn: 'USB/BT Echolot verbinden',
      loadSampleBtn: 'Beispieldaten',
      pastePlaceholder: 'GPX, CSV (lat,lon,depth,temp) oder NMEA ($GPGGA / $SDDBT) einfügen...',
      parsePasteBtn: 'Gelände laden',
      serialUnsupported: 'Web Serial wird in diesem Browser nicht unterstützt. Bitte GPX/CSV/NMEA-Datei importieren.',
      serialConnected: 'Echolot verbunden — Tiefendaten geladen!',
      parseSuccess: 'Echolot-Tiefenprofil auf Karte geladen',
      parseError: 'Keine gültigen GPS-Koordinaten und Tiefenwerte erkannt.',
      statsPoints: 'Punkte',
      statsMinDepth: 'Min. Tiefe',
      statsMaxDepth: 'Tiefstes Loch',
      statsAvgDepth: 'Durchschnitt',
      hotspotsTitle: 'Erkannte Kanten & Löcher (als Spot speichern)',
      saveHotspotAsSpot: 'Spot speichern',
      savedHotspotToast: 'Echolot-Spot in deinen Plätzen gespeichert!',
      clearTerrain: 'Sonar-Ebene entfernen',
      depthLegendShallow: 'Flach (<2m)',
      depthLegendMid: 'Kante (2–5m)',
      depthLegendDeep: 'Tief (>5m)',
    },
    expensesUi: {
      tabLabel: 'Kosten',
      monthLabel: 'Monat',
      currentMonthBtn: 'Dieser Monat',
      monthlyTotalLabel: 'Monatssumme',
      allTimeTotalLabel: 'Gesamt (alle)',
      topCategoryLabel: 'Größter Posten',
      itemsCountSuffix: 'Einträge',
      chartTitle: 'Ausgaben-Diagramm',
      chartModeCategories: 'Nach Kategorie',
      chartModeMonthly: 'Monatlich (6 Mon.)',
      dateLabel: 'Datum',
      quickCategoryHint: 'Kategorie wählen',
      filterMonthOnly: 'Ausgewählter Monat',
      filterAllMonths: 'Alle Monate',
      noExpensesInMonth: 'Keine Ausgaben im ausgewählten Monat.',
      prevMonthAria: 'Vorheriger Monat',
      nextMonthAria: 'Nächster Monat',
    },
  },
  sk: {
    navTabs: {
      udruzenje: 'Organizácie',
      firme: 'Firmy',
      ribocuvari: 'Ryb. stráž',
      searchShopPlaceholder: 'Hľadať obchod, rieku alebo mesto...',
      useGpsCoordsBtn: 'Použiť moje GPS',
      wardenContactsTitle: 'Kontakty rybárskej stráže na riekach',
      allShopsCount: 'Celkovo obchodov a firiem',
    },
    notifications: {
      barTitle: 'Upozornenia a zobrazenia',
      shopOffers: 'Ponuky obchodov',
      wardenReports: 'Rybárska stráž',
      assocReports: 'Zväz / Klub',
      communityReports: 'Hlásenia z rieky',
      onLabel: 'Zapnuté',
      mutedLabel: 'Vypnuté',
    },
    shops: {
      adBoardTitle: 'Reklamná tabuľa predajní — dnešná ponuka',
      adBoardSubtitle: 'Čerstvé nástrahy, živé rybky, červy a denné akcie predajcov pri vode',
      muteOffersBtn: 'Vypnúť ponuky',
      unmuteOffersBtn: 'Zapnúť ponuky',
      offersMutedHint: 'Ponuky a reklamy predajní sú momentálne vypnuté.',
      nearestShopTitle: 'Najbližšia rybárska predajňa',
      distanceKm: 'km ďaleko',
      showOnMap: 'Zobraziť na mape',
      findNearestBtn: 'Najbližší obchod',
      directoryTitle: 'Rybárske predajne a nástrahy',
      addShopTitle: 'Pridať predajňu / nastaviť reklamu',
      shopNameLabel: 'Názov predajne',
      shopNamePlaceholder: 'napr. Rybárstvo Dunaj',
      riverLabel: 'Rieka / oblasť',
      cityLabel: 'Mesto / Obec',
      cityPlaceholder: 'napr. Komárno',
      addressLabel: 'Adresa / otváracie hodiny',
      addressPlaceholder: 'Ulica a hodiny',
      phoneLabel: 'Telefón',
      phonePlaceholder: 'napr. +421 905 123 456',
      adFieldLabel: 'Reklamné pole predajcu (dnešná ponuka)',
      adFieldPlaceholder: 'napr. Prišli živé rybky, kostné červy, zľava 15 % na prúty!',
      promoteCheckLabel: 'Zobraziť dnes na reklamnej tabuli',
      saveShopBtn: 'Uložiť predajňu a ponuku',
      savingShop: 'Ukladám...',
      updateOfferBtn: 'Aktualizovať dnešnú ponuku',
      editOfferPlaceholder: 'Zadajte dnešnú ponuku predajne...',
      saveOfferBtn: 'Zverejniť ponuku',
      noPromosYet: 'Zatiaľ nie sú žiadne denné reklamy predajcov. Predajca ich môže pridať v záložke Mapy.',
      offerUpdatedLabel: 'Aktualizované',
      sellerAdBadge: 'Reklama predajcu',
      nearestBannerPrefix: 'Najbližšia predajňa vo vašej blízkosti',
      adDurationLabel: 'Trvanie inzerátu',
      expiresPrefix: 'Platí do',
      unlimitedLabel: 'Neobmedzene',
      approvalPending: 'Čaká na schválenie adminom',
      approvalApproved: 'Schválené',
      approvalRejected: 'Zamietnuté',
      deleteShopBtn: 'Vymazať obchod',
      editShopBtn: 'Upraviť ponuku',
    },
    community: {
      tabAnglers: 'Hlásenia rybárov',
      tabWardens: 'Rybárska stráž',
      tabAssociation: 'Združenie (členovia)',
      filterActiveRiverOnly: 'Iba aktívna rieka',
      filterAllRivers: 'Všetky rieky',
      autoUpdatedForRiver: 'Automaticky aktualizované pre rieku',
    },
    warden: {
      title: 'Denné správy rybárskej stráže',
      subtitle: 'Oficiálne denné kontroly, stav vody a upozornenia pre vybranú rieku',
      emptyState: 'Pre vybranú rieku nie sú zatiaľ žiadne dnešné správy stráže.',
      formTitle: 'Odoslať dennú správu stráže',
      serviceNameLabel: 'Názov služby / strážcu',
      serviceNamePlaceholder: 'napr. Rybárska stráž Dunaj',
      riverLabel: 'Rieka',
      sectorLabel: 'Revír / úsek',
      sectorPlaceholder: 'napr. Hať – dolný úsek',
      waterStateLabel: 'Stav vody',
      patrolStatusLabel: 'Stav kontroly',
      messageLabel: 'Denná správa',
      messagePlaceholder: 'napr. Bežná kontrola povolení, voda mierne stúpa...',
      publishBtn: 'Zverejniť správu stráže',
      publishing: 'Zverejňujem...',
      statusLabels: {
        redovna: 'Bežná kontrola',
        pojacana: 'Zvýšený dohľad',
        upozorenje: 'Upozornenie na vode',
      },
      mutedNotice: 'Upozornenia rybárskej stráže sú vypnuté v nastaveniach.',
      onlyRegisteredNotice: 'Denné správy môže podávať iba registrovaný člen rybárskej stráže alebo predseda združenia schválený administrátorom.',
      registerTitle: 'Registrácia rybárskej stráže / predsedu',
      registerSubtitle: 'Registrujte svoj revír a počkajte na schválenie správcom pre odosielanie správ a fotiek.',
      roleLabel: 'Rola',
      roleWarden: 'Rybársky strážca',
      rolePresident: 'Predseda rybárskeho združenia',
      fullNameLabel: 'Meno a priezvisko *',
      fullNamePlaceholder: 'napr. Jozef Kováč',
      badgeNumberLabel: 'Číslo odznaku / preukazu',
      badgePlaceholder: 'napr. RS-042',
      phoneLabel: 'Telefón *',
      manualSectorToggle: 'Zadať revír / úsek ručne',
      selectSectorOption: 'Vybrať zo zoznamu',
      photosLabel: 'Fotky z kontroly (max 3)',
      addPhotosBtn: 'Pridať fotky',
      wardenNameInputLabel: 'Meno strážcu',
      submitRegistrationBtn: 'Odoslať na schválenie',
      updateRegistrationBtn: 'Aktualizovať registráciu',
      submittingReg: 'Odosielam...',
      regPendingBanner: 'Vaša registrácia čaká na schválenie administrátorom.',
      regRejectedBanner: 'Vaša registrácia bola zamietnutá. Upravte údaje a odošlite znova.',
      regApprovedBanner: 'Účet schválený: môžete podávať denné správy a fotky.',
      selectAssocLabel: 'Zastupované združenie',
      closeLightbox: 'Zavrieť fotku',
    },
    association: {
      title: 'Správy rybárskeho združenia / MO',
      subtitle: 'Len pre členov — brigády, schôdze, dohody výboru a preteky',
      signInRequired: 'Prihláste sa svojím účtom pre vytvorenie združenia alebo čítanie členských správ.',
      myClubsTitle: 'Moje združenia',
      noClubsYet: 'Zatiaľ nie ste členom žiadneho združenia. Pripojte sa kódom alebo založte nové.',
      joinExistingTitle: 'Pripojiť sa k združeniu',
      selectClubLabel: 'Vyberte združenie',
      joinCodeLabel: 'Členský kód',
      joinCodePlaceholder: 'napr. DUNAJ2026',
      joinBtn: 'Pripojiť sa',
      joining: 'Overujem kód...',
      createClubTitle: 'Registrovať nové združenie',
      clubNameLabel: 'Názov združenia / MO SRZ',
      clubNamePlaceholder: 'napr. MO SRZ Komárno',
      riverLabel: 'Domovská rieka',
      cityLabel: 'Mesto / obec',
      descLabel: 'Krátky popis',
      descPlaceholder: 'Spravované revíry',
      setCodeLabel: 'Prístupový kód pre členov (min. 3 znaky)',
      setCodePlaceholder: 'napr. DUNAJ2026',
      createBtn: 'Vytvoriť združenie',
      creating: 'Vytváram...',
      leaveBtn: 'Opustiť',
      memberOnlyBadge: 'Len pre členov',
      inviteCodeShow: 'Kód pre členov',
      postCategoryLabel: 'Typ správy',
      postTitleLabel: 'Názov správy',
      postTitlePlaceholder: 'napr. Sobotná brigáda pri rieke',
      eventDateLabel: 'Dátum akcie (voliteľné)',
      postMessageLabel: 'Podrobnosti pre členov',
      postMessagePlaceholder: 'Čas stretnutia, schválené dohody, propozície pretekov...',
      publishPostBtn: 'Odoslať členom',
      publishingPost: 'Odosielam...',
      noPostsYet: 'Zatiaľ žiadne správy pre členov.',
      categories: {
        akcija: 'Brigáda / Zarybnenie',
        sastanak: 'Členská schôdza',
        dogovor: 'Dohoda / Rozhodnutie',
        takmicenje: 'Preteky / Sútěž',
        opste: 'Oznam členom',
      },
      errWrongCode: 'Nesprávny členský kód alebo chýbajúce oprávnenie.',
      errAlreadyMember: 'Už ste členom tohto združenia.',
      errNeedSignIn: 'Pre prístup k združeniu sa prihláste účtom.',
      mutedNotice: 'Upozornenia združenia sú momentálne vypnuté.',
      waitingApprovalLabel: 'Čaká na schválenie adminom',
      rejectedLabel: 'Žiadosť zamietnutá',
      publishClubCompBtn: 'Zverejniť preteky združenia',
      infoMembersLabel: 'Informácie klubu (len pre členov)',
      infoMembersPlaceholder: 'Pravidlá, schôdze, pokyny...',
      approvalNote: 'Nové združenie získa členský kód a čaká na schválenie administrátorom.',
      noApprovedAssocs: 'Zatiaľ žiadne schválené združenia',
    },
    digest: {
      openBtn: 'Na prestávke — Čo je dnes aktuálne',
      modalTitle: 'Prestávka pri vode · Dnešný prehľad',
      modalSubtitle: 'Stručný súhrn všetkého, čo sa dnes deje na vašej rieke',
      closeBtn: 'Späť k lovu',
      sectionConditions: 'Voda a najlepší čas dnes',
      sectionWardens: 'Správy rybárskej stráže dnes',
      sectionShops: 'Dnešné akcie obchodov',
      sectionClub: 'Novinky z vášho združenia',
      sectionAnglers: 'Hlásenia kolegov dnes',
      sectionFeedings: 'Vaše dnešné kŕmenia',
      nothingToday: 'Pre túto sekciu nie sú dnes žiadne záznamy.',
      offersMutedNote: 'Ponuky obchodov sú momentálne vypnuté.',
    },
    feeding: {
      sectionTitle: 'Časovač kŕmenia a záznam krmiva',
      sectionSubtitle: 'Sledujte interval kŕmenia, automatický dátum/čas a prepojenie s miestom',
      timerLabel: 'Časovač kŕmenia',
      intervalLabel: 'Cyklus',
      timeToFeed: 'Čas na nové kŕmenie!',
      spotSelectLabel: 'Lovné miesto',
      customSpotPlaceholder: 'Názov miesta (napr. Pri vŕbe)',
      baitMixLabel: 'Čím bolo kŕmené',
      baitMixPlaceholder: 'napr. Varená kukurica + boilies slivka 18mm + pelety',
      amountLabel: 'Množstvo',
      amountPlaceholder: 'napr. 1,5 kg / 6 rakiet',
      autoTimestampNote: 'Dátum a čas sa uložia automaticky.',
      logFeedingBtn: 'Zapísať kŕmenie teraz',
      saving: 'Ukladám...',
      recentTitle: 'Posledné kŕmenia',
      noFeedingsYet: 'Zatiaľ žiadne zaznamenané kŕmenie.',
      spotLastFed: 'Naposledy kŕmené',
      spotFeedCount: 'Kŕmení',
      spotCatchCount: 'Úlovky tu',
      spotBestCatch: 'Najväčší úlovok',
      logFeedingHereBtn: 'Kŕmiť tu',
      minShort: 'min',
    },
    sonar: {
      title: 'GPS Sonar — Automatický prenos terénu',
      subtitle: 'Načítajte GPX, CSV (Deeper/Garmin/Lowrance), JSON alebo NMEA-0183 dáta sonaru na mapu',
      uploadFileBtn: 'Nahrať súbor sonaru',
      connectSerialBtn: 'Pripojiť USB/BT Sonar',
      loadSampleBtn: 'Ukážkové dáta',
      pastePlaceholder: 'Vložte GPX, CSV (lat,lon,depth,temp) alebo NMEA ($GPGGA / $SDDBT)...',
      parsePasteBtn: 'Načítať terén',
      serialUnsupported: 'Web Serial pripojenie nie je v tomto prehliadači podporované. Použite import GPX/CSV/NMEA.',
      serialConnected: 'Sonar pripojený — body dna načítané!',
      parseSuccess: 'Terén zo sonaru úspešne prenesený na mapu',
      parseError: 'Nepodarilo sa rozpoznať GPS súradnice a hĺbku.',
      statsPoints: 'Bodov',
      statsMinDepth: 'Min hĺbka',
      statsMaxDepth: 'Najhlbšia jama',
      statsAvgDepth: 'Priemer',
      hotspotsTitle: 'Nájdené jamy a zlomy (uložiť ako miesto)',
      saveHotspotAsSpot: 'Uložiť miesto',
      savedHotspotToast: 'Bod zo sonaru uložený medzi vaše miesta!',
      clearTerrain: 'Skryť vrstvu sonaru',
      depthLegendShallow: 'Plytčina (<2m)',
      depthLegendMid: 'Zlom (2–5m)',
      depthLegendDeep: 'Hĺbka (>5m)',
    },
    expensesUi: {
      tabLabel: 'Výdavky',
      monthLabel: 'Mesiac',
      currentMonthBtn: 'Tento mesiac',
      monthlyTotalLabel: 'Súčet za mesiac',
      allTimeTotalLabel: 'Celkom (všetko)',
      topCategoryLabel: 'Najväčšia položka',
      itemsCountSuffix: 'položiek',
      chartTitle: 'Graf výdavkov',
      chartModeCategories: 'Podľa kategórií',
      chartModeMonthly: 'Po mesiacoch (6 mes.)',
      dateLabel: 'Dátum',
      quickCategoryHint: 'Kategória výdavku',
      filterMonthOnly: 'Vybraný mesiac',
      filterAllMonths: 'Všetky mesiace',
      noExpensesInMonth: 'Pre vybraný mesiac nie sú žiadne výdavky.',
      prevMonthAria: 'Predchádzajúci mesiac',
      nextMonthAria: 'Nasledujúci mesiac',
    },
  },
  hu: {
    navTabs: {
      udruzenje: 'Szervezetek',
      firme: 'Boltok',
      ribocuvari: 'Halőrök',
      searchShopPlaceholder: 'Bolt, folyó vagy város keresése...',
      useGpsCoordsBtn: 'Saját GPS használata',
      wardenContactsTitle: 'Halőri szolgálatok elérhetőségei',
      allShopsCount: 'Összes horgászbolt és cég',
    },
    notifications: {
      barTitle: 'Értesítések és megjelenítés',
      shopOffers: 'Bolti akciók',
      wardenReports: 'Halőrök',
      assocReports: 'Egyesület',
      communityReports: 'Vízparti hírek',
      onLabel: 'Bekapcsolva',
      mutedLabel: 'Némítva',
    },
    shops: {
      adBoardTitle: 'Horgászbolt hirdetőtábla — mai kínálat',
      adBoardSubtitle: 'Friss élő csalik, kishal, csonti, giliszta és napi bolti akciók a közeledben',
      muteOffersBtn: 'Ajánlatok kikapcsolása',
      unmuteOffersBtn: 'Ajánlatok bekapcsolása',
      offersMutedHint: 'A horgászboltok reklámjai és értesítései jelenleg ki vannak kapcsolva.',
      nearestShopTitle: 'Legközelebbi horgászbolt',
      distanceKm: 'km-re',
      showOnMap: 'Mutatás térképen',
      findNearestBtn: 'Legközelebbi bolt',
      directoryTitle: 'Horgászboltok és csalik',
      addShopTitle: 'Bolt hozzáadása / napi hirdetés feladása',
      shopNameLabel: 'Bolt neve',
      shopNamePlaceholder: 'pl. Tisza Horgászbolt',
      riverLabel: 'Folyó / környék',
      cityLabel: 'Város / Település',
      cityPlaceholder: 'pl. Szeged',
      addressLabel: 'Cím / nyitvatartás',
      addressPlaceholder: 'Utca és nyitvatartás',
      phoneLabel: 'Telefon',
      phonePlaceholder: 'pl. +36 30 123 4567',
      adFieldLabel: 'Eladói hirdetőmező (mai kínálat)',
      adFieldPlaceholder: 'pl. Megérkezett a friss kishal, csonti, giliszta, új feeder botok 15% kedvezménnyel!',
      promoteCheckLabel: 'Kiemelés a napi hirdetőtáblán',
      saveShopBtn: 'Bolt és mai ajánlat mentése',
      savingShop: 'Mentés...',
      updateOfferBtn: 'Mai ajánlat frissítése',
      editOfferPlaceholder: 'Írja be a mai friss csalikat vagy akciókat...',
      saveOfferBtn: 'Ajánlat közzététele',
      noPromosYet: 'Még nincs mai bolti hirdetés. Az eladók a Térkép fülön adhatják hozzá kínálatukat.',
      offerUpdatedLabel: 'Frissítve',
      sellerAdBadge: 'Bolti hirdetés',
      nearestBannerPrefix: 'Legközelebbi bolt a helyzetedhez',
      adDurationLabel: 'Hirdetés időtartama',
      expiresPrefix: 'Lejár',
      unlimitedLabel: 'Korlátlan',
      approvalPending: 'Admin jóváhagyásra vár',
      approvalApproved: 'Jóváhagyva',
      approvalRejected: 'Elutasítva',
      deleteShopBtn: 'Bolt törlése',
      editShopBtn: 'Ajánlat szerkesztése',
    },
    community: {
      tabAnglers: 'Horgászhírek',
      tabWardens: 'Halőri szolgálat',
      tabAssociation: 'Egyesület (tagoknak)',
      filterActiveRiverOnly: 'Csak az aktív folyó',
      filterAllRivers: 'Minden folyó',
      autoUpdatedForRiver: 'Automatikusan frissítve ehhez a folyóhoz:',
    },
    warden: {
      title: 'Halőri szolgálat napi jelentései',
      subtitle: 'Hivatalos napi ellenőrzések, vízállapot és figyelmeztetések a kiválasztott folyóról',
      emptyState: 'Nincs új halőri jelentés a kiválasztott folyóról.',
      formTitle: 'Napi halőri jelentés küldése',
      serviceNameLabel: 'Szolgálat / halőr neve',
      serviceNamePlaceholder: 'pl. Dél-alföldi Halőri Szolgálat',
      riverLabel: 'Folyó',
      sectorLabel: 'Szakasz / terület',
      sectorPlaceholder: 'pl. Duzzasztó – belvárosi szakasz',
      waterStateLabel: 'Vízállapot',
      patrolStatusLabel: 'Ellenőrzés státusza',
      messageLabel: 'Napi jelentés',
      messagePlaceholder: 'pl. Rendszeres engedély-ellenőrzés, áradó víz, 2 orvhalász háló eltávolítva...',
      publishBtn: 'Halőri jelentés közzététele',
      publishing: 'Küldés...',
      statusLabels: {
        redovna: 'Rendszeres ellenőrzés',
        pojacana: 'Fokozott ellenőrzés',
        upozorenje: 'Vízi figyelmeztetés',
      },
      mutedNotice: 'A halőri értesítések ki vannak kapcsolva.',
      onlyRegisteredNotice: 'Napi jelentést csak adminisztrátor által jóváhagyott regisztrált halőr vagy egyesületi elnök küldhet be.',
      registerTitle: 'Halőr / Egyesületi elnök regisztrációja',
      registerSubtitle: 'Regisztráld a vízterületedet, és várd meg az admin jóváhagyását a jelentésekhez és képekhez.',
      roleLabel: 'Szerepkör',
      roleWarden: 'Hivatásos / társadalmi halőr',
      rolePresident: 'Horgászegyesület elnöke',
      fullNameLabel: 'Teljes név *',
      fullNamePlaceholder: 'pl. Kovács János',
      badgeNumberLabel: 'Jelvény / igazolvány száma',
      badgePlaceholder: 'pl. HO-042',
      phoneLabel: 'Telefon *',
      manualSectorToggle: 'Szakasz / vízterület kézi megadása',
      selectSectorOption: 'Választás a listából',
      photosLabel: 'Ellenőrzési fotók (max. 3)',
      addPhotosBtn: 'Fotók hozzáadása',
      wardenNameInputLabel: 'Halőr / beküldő neve',
      submitRegistrationBtn: 'Beküldés jóváhagyásra',
      updateRegistrationBtn: 'Regisztráció frissítése',
      submittingReg: 'Küldés...',
      regPendingBanner: 'Regisztrációd adminisztrátori jóváhagyásra vár.',
      regRejectedBanner: 'Regisztrációd elutasítva. Javítsd az adatokat és küldd újra.',
      regApprovedBanner: 'Fiók jóváhagyva: küldhetsz napi jelentéseket és fotókat.',
      selectAssocLabel: 'Képviselt egyesület',
      closeLightbox: 'Kép bezárása',
    },
    association: {
      title: 'Horgászegyesületi közlemények',
      subtitle: 'Csak egyesületi tagoknak — társadalmi munkák, gyűlések, megállapodások és versenyek',
      signInRequired: 'Jelentkezzen be fiókjával egyesület létrehozásához vagy a tagi hírek megtekintéséhez.',
      myClubsTitle: 'Egyesületeim',
      noClubsYet: 'Még nem tagja egyetlen egyesületnek sem. Csatlakozzon belépőkóddal vagy hozzon létre újat.',
      joinExistingTitle: 'Csatlakozás egyesülethez',
      selectClubLabel: 'Válasszon egyesületet',
      joinCodeLabel: 'Tagi belépőkód',
      joinCodePlaceholder: 'pl. TISZA2026',
      joinBtn: 'Csatlakozás',
      joining: 'Kód ellenőrzése...',
      createClubTitle: 'Új egyesület regisztrálása',
      clubNameLabel: 'Egyesület neve',
      clubNamePlaceholder: 'pl. Szegedi Horgász Egyesület',
      riverLabel: 'Kezelt folyó',
      cityLabel: 'Város',
      descLabel: 'Rövid leírás',
      descPlaceholder: 'Vízek és szakaszok',
      setCodeLabel: 'Tagi meghívókód (min. 3 karakter)',
      setCodePlaceholder: 'pl. TISZA2026',
      createBtn: 'Egyesület létrehozása',
      creating: 'Létrehozás...',
      leaveBtn: 'Kilépés',
      memberOnlyBadge: 'Csak tagoknak',
      inviteCodeShow: 'Meghívókód',
      postCategoryLabel: 'Kategória',
      postTitleLabel: 'Cím',
      postTitlePlaceholder: 'pl. Szombati parttakarítási akció',
      eventDateLabel: 'Esemény dátuma (opcionális)',
      postMessageLabel: 'Részletek a tagoknak',
      postMessagePlaceholder: 'Találkozó időpontja, közgyűlési határozatok, versenykiírás...',
      publishPostBtn: 'Küldés a tagoknak',
      publishingPost: 'Küldés...',
      noPostsYet: 'Még nincsenek tagi bejegyzések ebben az egyesületben.',
      categories: {
        akcija: 'Társadalmi munka / Telepítés',
        sastanak: 'Taggyűlés',
        dogovor: 'Határozat / Megállapodás',
        takmicenje: 'Horgászverseny / Kupa',
        opste: 'Tagi közlemény',
      },
      errWrongCode: 'Hibás belépőkód vagy hiányzó jogosultság.',
      errAlreadyMember: 'Már tagja ennek az egyesületnek.',
      errNeedSignIn: 'Az egyesület eléréséhez fiókos bejelentkezés szükséges.',
      mutedNotice: 'Az egyesületi értesítések jelenleg némítva vannak.',
      waitingApprovalLabel: 'Admin jóváhagyásra vár',
      rejectedLabel: 'Kérelem elutasítva',
      publishClubCompBtn: 'Egyesületi verseny közzététele',
      infoMembersLabel: 'Egyesületi hírek (csak tagoknak)',
      infoMembersPlaceholder: 'Szabályok, közgyűlés, tudnivalók...',
      approvalNote: 'Az új egyesület egyedi tagkódot kap és admin jóváhagyásra vár.',
      noApprovedAssocs: 'Még nincs jóváhagyott egyesület',
    },
    digest: {
      openBtn: 'Szünetben — Mi történt ma',
      modalTitle: 'Parti szünet · Mai napi összefoglaló',
      modalSubtitle: 'Gyors áttekintés mindenről, ami ma aktuális az adott folyón',
      closeBtn: 'Vissza a horgászathoz',
      sectionConditions: 'Víz és a legjobb mai kapásidőszak',
      sectionWardens: 'Mai halőri jelentések',
      sectionShops: 'Bolti akciók és friss csalik',
      sectionClub: 'Egyesületi hírek',
      sectionAnglers: 'Horgásztársak mai jelentései',
      sectionFeedings: 'Mai etetéseid',
      nothingToday: 'Ma még nincs új bejegyzés ebben a részben.',
      offersMutedNote: 'A bolti ajánlatok jelenleg ki vannak kapcsolva.',
    },
    feeding: {
      sectionTitle: 'Etetési időzítő és etetési napló',
      sectionSubtitle: 'Kövesd az etetési ciklust, automatikus időbélyeggel és horgászhely-összekötéssel',
      timerLabel: 'Etetési időzítő',
      intervalLabel: 'Ciklus',
      timeToFeed: 'Ideje újra etetni!',
      spotSelectLabel: 'Horgászhely / állás',
      customSpotPlaceholder: 'Hely neve (pl. Fűzfás kanyar)',
      baitMixLabel: 'Etetés összetétele',
      baitMixPlaceholder: 'pl. Főtt kukorica + 18mm szilvás bojli + pellet',
      amountLabel: 'Mennyiség',
      amountPlaceholder: 'pl. 1,5 kg / 6 spomb',
      autoTimestampNote: 'A dátum és az idő automatikusan rögzül mentéskor.',
      logFeedingBtn: 'Etetés rögzítése most',
      saving: 'Mentés...',
      recentTitle: 'Legutóbbi etetések',
      noFeedingsYet: 'Még nincs rögzített etetés.',
      spotLastFed: 'Utolsó etetés',
      spotFeedCount: 'Etetések',
      spotCatchCount: 'Fogások itt',
      spotBestCatch: 'Legnagyobb fogás',
      logFeedingHereBtn: 'Etetés ide',
      minShort: 'perc',
    },
    sonar: {
      title: 'GPS Szonár — Automatikus medertérkép import',
      subtitle: 'Töltsön be GPX, CSV (Deeper/Garmin/Lowrance), JSON vagy NMEA-0183 szonár adatokat a térképre',
      uploadFileBtn: 'Szonár fájl betöltése',
      connectSerialBtn: 'USB/BT Szonár csatlakozás',
      loadSampleBtn: 'Minta szkennelés',
      pastePlaceholder: 'Illesszen be GPX, CSV (lat,lon,depth,temp) vagy NMEA ($GPGGA / $SDDBT) adatot...',
      parsePasteBtn: 'Terep betöltése',
      serialUnsupported: 'A közvetlen Web Serial kapcsolat nem támogatott ebben a böngészőben. Használja a GPX/CSV/NMEA fájlimportot.',
      serialConnected: 'Szonár csatlakoztatva — mederpontok betöltve!',
      parseSuccess: 'A szonár medertérképe sikeresen betöltve',
      parseError: 'Nem sikerült GPS-koordinátákat és mélységadatokat felismerni.',
      statsPoints: 'Pontok',
      statsMinDepth: 'Min. mélység',
      statsMaxDepth: 'Legmélyebb gödör',
      statsAvgDepth: 'Átlag',
      hotspotsTitle: 'Felfedezett gödrök és törések (mentés helyként)',
      saveHotspotAsSpot: 'Hely mentése',
      savedHotspotToast: 'Szonár pont elmentve a helyeid közé!',
      clearTerrain: 'Szonár réteg törlése',
      depthLegendShallow: 'Sekély (<2m)',
      depthLegendMid: 'Törés (2–5m)',
      depthLegendDeep: 'Mély (>5m)',
    },
    expensesUi: {
      tabLabel: 'Költségek',
      monthLabel: 'Hónap',
      currentMonthBtn: 'Ez a hónap',
      monthlyTotalLabel: 'Havi összeg',
      allTimeTotalLabel: 'Összesen (mind)',
      topCategoryLabel: 'Legnagyobb tétel',
      itemsCountSuffix: 'tétel',
      chartTitle: 'Költséggrafikon',
      chartModeCategories: 'Kategóriák szerint',
      chartModeMonthly: 'Havi bontás (6 hó)',
      dateLabel: 'Dátum',
      quickCategoryHint: 'Költség kategória',
      filterMonthOnly: 'Kiválasztott hónap',
      filterAllMonths: 'Összes hónap',
      noExpensesInMonth: 'Nincs rögzített költség a kiválasztott hónapban.',
      prevMonthAria: 'Előző hónap',
      nextMonthAria: 'Következő hónap',
    },
  },
  ...EXTRA_TRANSLATIONS_LATIN_OTHER,
  pl: {
    ...EXTRA_TRANSLATIONS_LATIN_OTHER.other,
    navTabs: {
      udruzenje: 'Organizacje',
      firme: 'Sklepy',
      ribocuvari: 'Straż rybacka',
      searchShopPlaceholder: 'Szukaj sklepu, rzeki lub miasta...',
      useGpsCoordsBtn: 'Użyj mojego GPS',
      wardenContactsTitle: 'Służby straży rybackiej w Europie',
      allShopsCount: 'Wszystkie sklepy i partnerzy',
    },
    notifications: {
      barTitle: 'Powiadomienia i alerty',
      shopOffers: 'Oferty sklepów',
      wardenReports: 'Straż rybacka',
      assocReports: 'Koła i związki',
      communityReports: 'Raporty z rzek',
      onLabel: 'Wł.',
      mutedLabel: 'Wyciszone',
    },
    community: {
      tabAnglers: 'Wędkarze nad wodą',
      tabWardens: 'Straż rybacka',
      tabAssociation: 'Koło (Członkowie)',
      filterActiveRiverOnly: 'Tylko aktywna rzeka',
      filterAllRivers: 'Wszystkie rzeki',
      autoUpdatedForRiver: 'Filtrowane dla rzeki',
    },
    expensesUi: {
      ...EXTRA_TRANSLATIONS_LATIN_OTHER.other.expensesUi,
      tabLabel: 'Wydatki',
      monthLabel: 'Miesiąc',
      currentMonthBtn: 'Ten miesiąc',
      monthlyTotalLabel: 'Suma miesięczna',
      allTimeTotalLabel: 'Łącznie',
      chartTitle: 'Wykres wydatków',
      dateLabel: 'Data',
    },
  },
  nl: {
    ...EXTRA_TRANSLATIONS_LATIN_OTHER.other,
    navTabs: {
      udruzenje: 'Verenigingen',
      firme: 'Hengelsportzaken',
      ribocuvari: 'Viscontroleurs',
      searchShopPlaceholder: 'Zoek winkel, rivier of stad...',
      useGpsCoordsBtn: 'Gebruik mijn GPS',
      wardenContactsTitle: 'Viscontroleurs in Europa',
      allShopsCount: 'Alle winkels & partners',
    },
    notifications: {
      barTitle: 'Meldingen & waarschuwingen',
      shopOffers: 'Winkelaanbiedingen',
      wardenReports: 'Viscontroleurs',
      assocReports: 'Verenigingen',
      communityReports: 'Waterrapporten',
      onLabel: 'Aan',
      mutedLabel: 'Gedempt',
    },
    community: {
      tabAnglers: 'Vissers aan het water',
      tabWardens: 'Viscontroleurs',
      tabAssociation: 'Vereniging (Leden)',
      filterActiveRiverOnly: 'Alleen actieve rivier',
      filterAllRivers: 'Alle rivieren',
      autoUpdatedForRiver: 'Gefilterd voor rivier',
    },
    expensesUi: {
      ...EXTRA_TRANSLATIONS_LATIN_OTHER.other.expensesUi,
      tabLabel: 'Kosten',
      monthLabel: 'Maand',
      currentMonthBtn: 'Deze maand',
      monthlyTotalLabel: 'Maandtotaal',
      allTimeTotalLabel: 'Totaal (alles)',
      chartTitle: 'Kostenoverzicht',
      dateLabel: 'Datum',
    },
  },
  ro: {
    ...EXTRA_TRANSLATIONS_LATIN_OTHER.other,
    navTabs: {
      udruzenje: 'Organizații',
      firme: 'Magazine',
      ribocuvari: 'Paznici piscicoli',
      searchShopPlaceholder: 'Caută magazin, râu sau oraș...',
      useGpsCoordsBtn: 'Folosește GPS-ul meu',
      wardenContactsTitle: 'Servicii de pază piscicolă în Europa',
      allShopsCount: 'Total magazine și parteneri',
    },
    notifications: {
      barTitle: 'Notificări și alerte',
      shopOffers: 'Oferte magazine',
      wardenReports: 'Paznici piscicoli',
      assocReports: 'Asociații',
      communityReports: 'Rapoarte de pe apă',
      onLabel: 'Activ',
      mutedLabel: 'Dezactivat',
    },
    community: {
      tabAnglers: 'Pescari pe mal',
      tabWardens: 'Paznici piscicoli',
      tabAssociation: 'Asociație (Membri)',
      filterActiveRiverOnly: 'Doar râul activ',
      filterAllRivers: 'Toate râurile',
      autoUpdatedForRiver: 'Filtrat pentru râul',
    },
    expensesUi: {
      ...EXTRA_TRANSLATIONS_LATIN_OTHER.other.expensesUi,
      tabLabel: 'Cheltuieli',
      monthLabel: 'Lună',
      currentMonthBtn: 'Luna curentă',
      monthlyTotalLabel: 'Total lunar',
      allTimeTotalLabel: 'Total general',
      chartTitle: 'Grafic cheltuieli',
      dateLabel: 'Dată',
    },
  },
};
