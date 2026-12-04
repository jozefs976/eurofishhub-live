import { LanguageCode } from '../types/fishing';

export interface PhaseGCopy {
  // Admin: Modular European Countries
  adminCountriesTitle: string;
  adminCountriesDesc: string;
  adminCountriesActiveLabel: string;
  adminCountriesSelectPh: string;
  adminCountriesEnableBtn: string;
  adminCountriesDisableBtn: string;
  adminCountriesOnlyOneHint: string;
  adminCountriesSingleActiveNote: string;
  adminCountriesMultiActiveNote: string;
  // Admin: USB Presentation & Public URL
  adminUsbDownloadBtn: string;
  adminUsbDownloadDesc: string;
  adminPublicUrlTitle: string;
  adminPublicUrlDesc: string;
  adminPublicUrlPlaceholder: string;
  adminPublicUrlSaveBtn: string;
  adminPublicUrlSaved: string;
  // Admin: Competition Sponsors Moderation
  adminCompSponsorsTitle: string;
  adminCompSponsorsHide: string;
  adminCompSponsorsShow: string;
  adminCompSponsorsDelete: string;
  adminCompSponsorsHiddenTag: string;
  // Competitions: Pending approval note + Isolated 1+6 Sponsors + Live Links + Share
  compPendingOrgNote: string;
  compSponsorsSectionTitle: string;
  compSponsorsSectionHint: string;
  compGeneralSponsorHeading: string;
  compGeneralSponsorBadge: string;
  compGeneralSponsorNamePh: string;
  compGeneralSponsorLinkPh: string;
  compGeneralSponsorNotePh: string;
  compOtherSponsorsHeading: string;
  compOtherSponsorsBadge: string;
  compAddOtherSponsorBtn: string;
  compOtherSponsorNamePh: string;
  compOtherSponsorLinkPh: string;
  compUploadLogoBtn: string;
  compRemoveSponsorBtn: string;
  compLiveLinksHeading: string;
  compLiveLinksHint: string;
  compShareBtn: string;
  compShareCopied: string;
  // Org Direct Chat Panel
  orgChatTitle: string;
  orgChatSubtitle: string;
  orgChatModeOpen: string;
  orgChatModeInfoOnly: string;
  orgChatModeToggleLabel: string;
  orgChatInfoOnlyNotice: string;
  orgChatPinnedLabel: string;
  orgChatPinAction: string;
  orgChatUnpinAction: string;
  orgChatEmpty: string;
  orgChatInputPh: string;
  orgChatSendBtn: string;
  orgChatRolePresident: string;
  orgChatRoleDelegate: string;
  orgChatRoleWarden: string;
  orgChatRoleMember: string;
  orgChatRoleAdmin: string;
  orgChatOpenPanelBtn: string;
  orgChatClosePanelBtn: string;
  // LicenseView: Club Membership & Join moved here
  licenseClubsTitle: string;
  licenseClubsSubtitle: string;
  licenseClubsEmpty: string;
  licenseClubsLeaveBtn: string;
  licenseClubsOpenChatBtn: string;
  // OrgBooks: Disclaimer + JSON Backup
  orgBooksDisclaimer: string;
  orgBooksExportJsonBtn: string;
  orgBooksImportJsonBtn: string;
  orgBooksImportSuccess: string;
  orgBooksImportError: string;
}

const SR: PhaseGCopy = {
  adminCountriesTitle: 'Upravljanje državama (Evropa)',
  adminCountriesDesc:
    'Početno je aktivna samo Srbija (RS). Uključi dodatne evropske države jednim klikom — birač država u zaglavlju se automatski prikazuje čim su aktivne 2 ili više država.',
  adminCountriesActiveLabel: 'Aktivne države',
  adminCountriesSelectPh: 'Izaberi evropsku državu za aktivaciju…',
  adminCountriesEnableBtn: 'Uključi državu',
  adminCountriesDisableBtn: 'Isključi',
  adminCountriesOnlyOneHint: 'Mora ostati bar jedna aktivna država.',
  adminCountriesSingleActiveNote:
    'Trenutno je aktivna samo 1 država — birač država u zaglavlju je sakriven radi čistog lokalnog prikaza.',
  adminCountriesMultiActiveNote:
    'Aktivno je više država — birač država u zaglavlju je vidljiv svim korisnicima.',
  adminUsbDownloadBtn: 'USB Prezentacija (.ZIP + pokretač)',
  adminUsbDownloadDesc:
    'Gotov sajt sa pokretačima jednim dvoklikom za Windows (.bat bez instalacije Node-a) i Mac/Linux — idealno za USB prezentaciju na drugom računaru.',
  adminPublicUrlTitle: 'Javni link aplikacije (za QR instalaciju na telefon)',
  adminPublicUrlDesc:
    'Kada sajt postaviš na svoj domen, upiši javni HTTPS link ovde — QR kod u dugmetu „Mobilna app“ automatski će voditi na taj link.',
  adminPublicUrlPlaceholder: 'https://eurofishhub.com',
  adminPublicUrlSaveBtn: 'Sačuvaj link',
  adminPublicUrlSaved: 'Javni link za QR instalaciju je sačuvan.',
  adminCompSponsorsTitle: 'Sponzori takmičenja (izolovani)',
  adminCompSponsorsHide: 'Sakrij',
  adminCompSponsorsShow: 'Prikaži',
  adminCompSponsorsDelete: 'Obriši',
  adminCompSponsorsHiddenTag: 'Sakriveno od strane admina',
  compPendingOrgNote:
    'Tvoja registracija organizacije čeka odobrenje administratora. Dugme za objavu takmičenja će se automatski otključati čim organizacija bude odobrena.',
  compSponsorsSectionTitle: 'Sponzori ovog takmičenja (strogo izolovani)',
  compSponsorsSectionHint:
    'Prikazuju se isključivo unutar kartice ovog takmičenja (1 generalni + do 6 ostalih). Ne pojavljuju se na globalnoj listi sponzora sajta.',
  compGeneralSponsorHeading: 'Generalni sponzor takmičenja (maks. 1)',
  compGeneralSponsorBadge: 'Generalni sponzor takmičenja',
  compGeneralSponsorNamePh: 'Naziv generalnog sponzora',
  compGeneralSponsorLinkPh: 'Link ili sajt (https://…)',
  compGeneralSponsorNotePh: 'Kratka napomena (npr. obezbedio pehare i fond nagrada)',
  compOtherSponsorsHeading: 'Ostali sponzori takmičenja (do 6)',
  compOtherSponsorsBadge: 'Sponzori takmičenja',
  compAddOtherSponsorBtn: '+ Dodaj sponzora',
  compOtherSponsorNamePh: 'Naziv sponzora',
  compOtherSponsorLinkPh: 'Link (opciono)',
  compUploadLogoBtn: 'Logo',
  compRemoveSponsorBtn: 'Ukloni',
  compLiveLinksHeading: 'Uživo prenos takmičenja (Live linkovi)',
  compLiveLinksHint: 'Opcioni linkovi ka YouTube Live, Facebook Live ili TikTok Live prenosu sa vode.',
  compShareBtn: 'Podeli takmičenje',
  compShareCopied: 'Link takmičenja je kopiran!',
  orgChatTitle: 'Direktan čet organizacije',
  orgChatSubtitle: 'Privatna komunikacija i brza obaveštenja bez izlaska na javni Forum.',
  orgChatModeOpen: 'Otvoren čet (svi pišu)',
  orgChatModeInfoOnly: 'Samo informativni (piše uprava)',
  orgChatModeToggleLabel: 'Samo informativni režim (pišu samo ovlašćena lica)',
  orgChatInfoOnlyNotice:
    'Ovaj čet je trenutno u informativnom režimu — objave mogu slati samo predsednik / ovlašćeni zamenici.',
  orgChatPinnedLabel: 'Zakačeno obaveštenje',
  orgChatPinAction: 'Zakači na vrh',
  orgChatUnpinAction: 'Otkači',
  orgChatEmpty: 'Još nema poruka u ovom četu. Napiši prvu poruku članovima.',
  orgChatInputPh: 'Napiši poruku ili obaveštenje…',
  orgChatSendBtn: 'Pošalji',
  orgChatRolePresident: 'Predsednik / Vlasnik',
  orgChatRoleDelegate: 'Ovlašćeni zamenik',
  orgChatRoleWarden: 'Ribočuvar',
  orgChatRoleMember: 'Član',
  orgChatRoleAdmin: 'Admin',
  orgChatOpenPanelBtn: 'Otvori čet sobu',
  orgChatClosePanelBtn: 'Sakrij čet',
  licenseClubsTitle: 'Moje članstvo u udruženju i klupski čet',
  licenseClubsSubtitle:
    'Pridruži se svom ribolovačkom udruženju pomoću ličnog pozivnog koda, preuzmi digitalnu člansku kartu i prati čet udruženja.',
  licenseClubsEmpty: 'Još nisi učlanjen ni u jedno udruženje. Unesi pozivni kod koji si dobio od predsednika.',
  licenseClubsLeaveBtn: 'Napusti udruženje',
  licenseClubsOpenChatBtn: 'Čet udruženja',
  orgBooksDisclaimer:
    'NAPOMENA: Ova evidencija služi isključivo za interno praćenje rada, članarina i troškova udruženja i ne predstavlja niti zamenjuje zvanično zakonsko knjigovodstvo (APR, poreske prijave, eFakture).',
  orgBooksExportJsonBtn: 'Bekap (.JSON)',
  orgBooksImportJsonBtn: 'Uvezi (.JSON)',
  orgBooksImportSuccess: 'Uspešno uvezeno zapisa:',
  orgBooksImportError: 'Neispravan JSON fajl za uvoz knjiga.',
};

const EN: PhaseGCopy = {
  adminCountriesTitle: 'Country Management (Europe)',
  adminCountriesDesc:
    'By default only Serbia (RS) is active. Enable additional European countries with one click — the header country switcher automatically appears once 2+ countries are active.',
  adminCountriesActiveLabel: 'Active countries',
  adminCountriesSelectPh: 'Select a European country to enable…',
  adminCountriesEnableBtn: 'Enable country',
  adminCountriesDisableBtn: 'Disable',
  adminCountriesOnlyOneHint: 'At least one country must remain active.',
  adminCountriesSingleActiveNote:
    'Only 1 country is currently active — the header country selector is hidden for a clean local experience.',
  adminCountriesMultiActiveNote:
    'Multiple countries are active — the header country selector is visible to all users.',
  adminUsbDownloadBtn: 'USB Presentation (.ZIP + launcher)',
  adminUsbDownloadDesc:
    'Ready-to-present site bundle with one-click launchers for Windows (.bat without Node) and Mac/Linux — ideal for USB demos.',
  adminPublicUrlTitle: 'Public App URL (for Mobile Install QR)',
  adminPublicUrlDesc:
    'Once hosted on your domain, enter your public HTTPS URL here so the Mobile App QR code points directly to it.',
  adminPublicUrlPlaceholder: 'https://eurofishhub.com',
  adminPublicUrlSaveBtn: 'Save URL',
  adminPublicUrlSaved: 'Public URL for QR install saved.',
  adminCompSponsorsTitle: 'Competition Sponsors (isolated)',
  adminCompSponsorsHide: 'Hide',
  adminCompSponsorsShow: 'Show',
  adminCompSponsorsDelete: 'Delete',
  adminCompSponsorsHiddenTag: 'Hidden by admin',
  compPendingOrgNote:
    'Your organization registration is awaiting admin approval. Competition publishing unlocks automatically once approved.',
  compSponsorsSectionTitle: 'Sponsors of This Competition (strictly isolated)',
  compSponsorsSectionHint:
    'Shown exclusively inside this competition card (1 general + up to 6 others). Never displayed in global site sponsors.',
  compGeneralSponsorHeading: 'General Competition Sponsor (max 1)',
  compGeneralSponsorBadge: 'General Competition Sponsor',
  compGeneralSponsorNamePh: 'General sponsor name',
  compGeneralSponsorLinkPh: 'Website link (https://…)',
  compGeneralSponsorNotePh: 'Short note (e.g. trophies & prize pool)',
  compOtherSponsorsHeading: 'Other Competition Sponsors (up to 6)',
  compOtherSponsorsBadge: 'Competition Sponsors',
  compAddOtherSponsorBtn: '+ Add Sponsor',
  compOtherSponsorNamePh: 'Sponsor name',
  compOtherSponsorLinkPh: 'Link (optional)',
  compUploadLogoBtn: 'Logo',
  compRemoveSponsorBtn: 'Remove',
  compLiveLinksHeading: 'Competition Live Streams',
  compLiveLinksHint: 'Optional links to YouTube Live, Facebook Live, or TikTok Live broadcasts.',
  compShareBtn: 'Share Competition',
  compShareCopied: 'Competition link copied!',
  orgChatTitle: 'Direct Organization Chat',
  orgChatSubtitle: 'Private member communication and instant notices without leaving this page.',
  orgChatModeOpen: 'Open chat (all members)',
  orgChatModeInfoOnly: 'Info only (management)',
  orgChatModeToggleLabel: 'Info-only mode (only authorized officers can post)',
  orgChatInfoOnlyNotice:
    'This chat is currently in info-only mode — only the president and authorized delegates can post.',
  orgChatPinnedLabel: 'Pinned notice',
  orgChatPinAction: 'Pin to top',
  orgChatUnpinAction: 'Unpin',
  orgChatEmpty: 'No messages yet. Post the first update for your members.',
  orgChatInputPh: 'Write a message or notice…',
  orgChatSendBtn: 'Send',
  orgChatRolePresident: 'President / Owner',
  orgChatRoleDelegate: 'Authorized Delegate',
  orgChatRoleWarden: 'Fish Warden',
  orgChatRoleMember: 'Member',
  orgChatRoleAdmin: 'Admin',
  orgChatOpenPanelBtn: 'Open Chat Room',
  orgChatClosePanelBtn: 'Hide Chat',
  licenseClubsTitle: 'Club Membership & Association Chat',
  licenseClubsSubtitle:
    'Join your fishing association using your personal invite code, access your digital card, and open club chat.',
  licenseClubsEmpty: 'Not a member of any association yet. Enter the invite code provided by your club president.',
  licenseClubsLeaveBtn: 'Leave Association',
  licenseClubsOpenChatBtn: 'Club Chat',
  orgBooksDisclaimer:
    'NOTE: This ledger is solely for internal tracking of association activities, membership fees, and expenses, and does not constitute or replace official statutory accounting or tax filings.',
  orgBooksExportJsonBtn: 'Backup (.JSON)',
  orgBooksImportJsonBtn: 'Import (.JSON)',
  orgBooksImportSuccess: 'Successfully imported records:',
  orgBooksImportError: 'Invalid JSON backup file.',
};

const DE: PhaseGCopy = {
  ...EN,
  adminCountriesTitle: 'Länderverwaltung (Europa)',
  adminCountriesDesc:
    'Standardmäßig ist nur Serbien (RS) aktiv. Weitere europäische Länder mit einem Klick aktivieren — die Länderauswahl im Kopfbereich erscheint ab 2 aktiven Ländern.',
  adminCountriesActiveLabel: 'Aktive Länder',
  adminCountriesSelectPh: 'Europäisches Land zum Aktivieren wählen…',
  adminCountriesEnableBtn: 'Land aktivieren',
  adminCountriesDisableBtn: 'Deaktivieren',
  adminCountriesOnlyOneHint: 'Mindestens ein Land muss aktiv bleiben.',
  adminUsbDownloadBtn: 'USB-Präsentation (.ZIP + Starter)',
  adminPublicUrlTitle: 'Öffentliche App-URL (für Handy-QR)',
  adminPublicUrlSaveBtn: 'Link speichern',
  compGeneralSponsorBadge: 'Hauptsponsor des Wettkampfs',
  compOtherSponsorsBadge: 'Wettkampfsponsoren',
  compShareBtn: 'Wettkampf teilen',
  compShareCopied: 'Link kopiert!',
  orgChatTitle: 'Direkter Vereins-Chat',
  orgChatModeOpen: 'Offener Chat (alle)',
  orgChatModeInfoOnly: 'Nur Info (Vorstand)',
  orgChatModeToggleLabel: 'Nur-Info-Modus (nur Vorstand/Stellvertreter schreiben)',
  orgChatSendBtn: 'Senden',
  licenseClubsTitle: 'Vereinsmitgliedschaft & Vereins-Chat',
  orgBooksDisclaimer:
    'HINWEIS: Diese Aufzeichnung dient ausschließlich der internen Vereinsverwaltung und ersetzt keine gesetzliche Buchführung oder Steuererklärung.',
};

const SK: PhaseGCopy = {
  ...EN,
  adminCountriesTitle: 'Správa krajín (Európa)',
  adminCountriesActiveLabel: 'Aktívne krajiny',
  adminCountriesEnableBtn: 'Aktivovať krajinu',
  adminCountriesDisableBtn: 'Vypnúť',
  adminUsbDownloadBtn: 'USB Prezentácia (.ZIP + spúšťač)',
  compGeneralSponsorBadge: 'Generálny sponzor súťaže',
  compOtherSponsorsBadge: 'Sponzori súťaže',
  compShareBtn: 'Zdieľať súťaž',
  compShareCopied: 'Odkaz skopírovaný!',
  orgChatTitle: 'Priamy chat organizácie',
  orgChatModeOpen: 'Otvorený chat (všetci)',
  orgChatModeInfoOnly: 'Len informačný (vedenie)',
  orgChatModeToggleLabel: 'Len informačný režim (píše iba vedenie)',
  orgChatSendBtn: 'Odoslať',
  licenseClubsTitle: 'Členstvo v združení a klubový chat',
  orgBooksDisclaimer:
    'POZNÁMKA: Táto evidencia slúži výhradne na interné sledovanie činnosti, členského a nákladov združenia a nenahrádza oficiálne zákonné účtovníctvo.',
};

const HU: PhaseGCopy = {
  ...EN,
  adminCountriesTitle: 'Országkezelés (Európa)',
  adminCountriesActiveLabel: 'Aktív országok',
  adminCountriesEnableBtn: 'Ország bekapcsolása',
  adminCountriesDisableBtn: 'Kikapcsolás',
  adminUsbDownloadBtn: 'USB Bemutató (.ZIP + indító)',
  compGeneralSponsorBadge: 'Verseny főszponzora',
  compOtherSponsorsBadge: 'Verseny szponzorai',
  compShareBtn: 'Verseny megosztása',
  compShareCopied: 'Link másolva!',
  orgChatTitle: 'Szervezeti közvetlen chat',
  orgChatModeOpen: 'Nyitott chat (mindenki)',
  orgChatModeInfoOnly: 'Csak tájékoztató (vezetőség)',
  orgChatModeToggleLabel: 'Csak tájékoztató mód (csak vezetők írhatnak)',
  orgChatSendBtn: 'Küldés',
  licenseClubsTitle: 'Egyesületi tagság és klub chat',
  orgBooksDisclaimer:
    'MEGJEGYZÉS: Ez a nyilvántartás kizárólag az egyesület belső nyomon követésére szolgál, és nem helyettesíti a hivatalos törvényes könyvelést.',
};

const FR: PhaseGCopy = {
  ...EN,
  adminCountriesTitle: 'Gestion des pays (Europe)',
  adminCountriesActiveLabel: 'Pays actifs',
  adminCountriesEnableBtn: 'Activer le pays',
  adminCountriesDisableBtn: 'Désactiver',
  adminUsbDownloadBtn: 'Présentation USB (.ZIP + lanceur)',
  compGeneralSponsorBadge: 'Sponsor principal du concours',
  compOtherSponsorsBadge: 'Sponsors du concours',
  compShareBtn: 'Partager le concours',
  orgChatTitle: 'Chat direct de l’organisation',
  orgChatModeOpen: 'Chat ouvert (tous)',
  orgChatModeInfoOnly: 'Info uniquement (direction)',
  orgChatSendBtn: 'Envoyer',
  licenseClubsTitle: 'Adhésion au club et chat',
  orgBooksDisclaimer:
    'REMARQUE : Ce registre sert uniquement au suivi interne de l’association et ne remplace pas la comptabilité légale officielle.',
};

const ES: PhaseGCopy = {
  ...EN,
  adminCountriesTitle: 'Gestión de países (Europa)',
  adminCountriesActiveLabel: 'Países activos',
  adminCountriesEnableBtn: 'Activar país',
  adminCountriesDisableBtn: 'Desactivar',
  adminUsbDownloadBtn: 'Presentación USB (.ZIP + lanzador)',
  compGeneralSponsorBadge: 'Patrocinador general de la competición',
  compOtherSponsorsBadge: 'Patrocinadores de la competición',
  compShareBtn: 'Compartir competición',
  orgChatTitle: 'Chat directo de la organización',
  orgChatModeOpen: 'Chat abierto (todos)',
  orgChatModeInfoOnly: 'Solo informativo (directiva)',
  orgChatSendBtn: 'Enviar',
  licenseClubsTitle: 'Membresía del club y chat',
  orgBooksDisclaimer:
    'NOTA: Este registro es solo para control interno de la asociación y no sustituye la contabilidad fiscal oficial.',
};

const IT: PhaseGCopy = {
  ...EN,
  adminCountriesTitle: 'Gestione paesi (Europa)',
  adminCountriesActiveLabel: 'Paesi attivi',
  adminCountriesEnableBtn: 'Attiva paese',
  adminCountriesDisableBtn: 'Disattiva',
  adminUsbDownloadBtn: 'Presentazione USB (.ZIP + avvio)',
  compGeneralSponsorBadge: 'Sponsor principale della gara',
  compOtherSponsorsBadge: 'Sponsor della gara',
  compShareBtn: 'Condividi gara',
  orgChatTitle: 'Chat diretta dell’organizzazione',
  orgChatModeOpen: 'Chat aperta (tutti)',
  orgChatModeInfoOnly: 'Solo informativo (direttivo)',
  orgChatSendBtn: 'Invia',
  licenseClubsTitle: 'Iscrizione al club e chat',
  orgBooksDisclaimer:
    'NOTA: Questo registro serve esclusivamente al monitoraggio interno dell’associazione e non sostituisce la contabilità fiscale ufficiale.',
};

const PL: PhaseGCopy = {
  ...EN,
  adminCountriesTitle: 'Zarządzanie krajami (Europa)',
  adminCountriesActiveLabel: 'Aktywne kraje',
  adminCountriesEnableBtn: 'Włącz kraj',
  adminCountriesDisableBtn: 'Wyłącz',
  adminUsbDownloadBtn: 'Prezentacja USB (.ZIP + launcher)',
  compGeneralSponsorBadge: 'Sponsor główny zawodów',
  compOtherSponsorsBadge: 'Sponsorzy zawodów',
  compShareBtn: 'Udostępnij zawody',
  orgChatTitle: 'Czat bezpośredni organizacji',
  orgChatModeOpen: 'Otwarty czat (wszyscy)',
  orgChatModeInfoOnly: 'Tylko informacje (zarząd)',
  orgChatSendBtn: 'Wyślij',
  licenseClubsTitle: 'Członkostwo w kole i czat',
  orgBooksDisclaimer:
    'UWAGA: Ten rejestr służy wyłącznie do wewnętrznej ewidencji stowarzyszenia i nie zastępuje oficjalnej księgowości podatkowej.',
};

const NL: PhaseGCopy = {
  ...EN,
  adminCountriesTitle: 'Landenbeheer (Europa)',
  adminCountriesActiveLabel: 'Actieve landen',
  adminCountriesEnableBtn: 'Land activeren',
  adminCountriesDisableBtn: 'Deactiveren',
  adminUsbDownloadBtn: 'USB-presentatie (.ZIP + starter)',
  compGeneralSponsorBadge: 'Hoofdsponsor wedstrijd',
  compOtherSponsorsBadge: 'Wedstrijdsponsors',
  compShareBtn: 'Deel wedstrijd',
  orgChatTitle: 'Directe verenigingschat',
  orgChatModeOpen: 'Open chat (iedereen)',
  orgChatModeInfoOnly: 'Alleen mededelingen (bestuur)',
  orgChatSendBtn: 'Verzenden',
  licenseClubsTitle: 'Verenigingslidmaatschap & chat',
  orgBooksDisclaimer:
    'OPMERKING: Dit overzicht is uitsluitend voor interne verenigingsadministratie en vervangt geen officiële fiscale boekhouding.',
};

const RO: PhaseGCopy = {
  ...EN,
  adminCountriesTitle: 'Administrare țări (Europa)',
  adminCountriesActiveLabel: 'Țări active',
  adminCountriesEnableBtn: 'Activează țara',
  adminCountriesDisableBtn: 'Dezactivează',
  adminUsbDownloadBtn: 'Prezentare USB (.ZIP + pornire)',
  compGeneralSponsorBadge: 'Sponsor principal competiție',
  compOtherSponsorsBadge: 'Sponsori competiție',
  compShareBtn: 'Distribuie competiția',
  orgChatTitle: 'Chat direct organizație',
  orgChatModeOpen: 'Chat deschis (toți)',
  orgChatModeInfoOnly: 'Doar anunțuri (conducere)',
  orgChatSendBtn: 'Trimite',
  licenseClubsTitle: 'Apartenență club și chat',
  orgBooksDisclaimer:
    'NOTĂ: Acest registru servește exclusiv evidenței interne a asociației și nu înlocuiește contabilitatea fiscală oficială.',
};

const MAP: Record<LanguageCode, PhaseGCopy> = {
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

export function getPhaseGText(lang: LanguageCode): PhaseGCopy {
  return MAP[lang] || EN;
}
