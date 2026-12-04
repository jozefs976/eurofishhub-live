import React, { useEffect, useMemo, useState } from 'react';
import {
  BadgeCheck,
  BellOff,
  BellRing,
  Camera,
  CheckCircle2,
  Clock,
  Image as ImageIcon,
  Lock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import {
  BUILTIN_WARDEN_GALLERY,
  findCatalogEntry,
  riversMatch,
  WARDEN_RIVER_CATALOG,
} from '../data/wardenCatalog';
import { SUPER_ADMIN_EMAIL } from '../firebase';
import { useI18n } from '../i18n/I18nContext';
import {
  EntityDelegate,
  FishingAssociation,
  LangRecord,
  PoachingIncidentType,
  PoachingReport,
  UserMembership,
  WardenDirectoryEntry,
  WardenMessage,
  WardenPatrolLog,
  WardenPatrolStatus,
  WardenPatrolTimeOfDay,
  WardenProfile,
  WardenReport,
  WardenRole,
  WardenViolationType,
} from '../types/fishing';
import { DelegatesManagerPanel } from './DelegatesManagerPanel';
import { PoachingReportPanel } from './PoachingReportPanel';
import { WardenStatsPanel } from './WardenStatsPanel';
import { compressImageFile } from '../utils/imageUtils';

interface WardensViewProps {
  activeRiver: string;
  currentUserId?: string;
  isSignedIn: boolean;
  isAdmin?: boolean;
  isPresentationMode?: boolean;
  onSignIn: () => void;
  wardenProfile: WardenProfile | null;
  wardenDirectory: WardenDirectoryEntry[];
  associations: FishingAssociation[];
  memberships: UserMembership[];
  onRegisterWardenProfile: (
    profile: Omit<WardenProfile, 'id' | 'ownerId' | 'approvalStatus' | 'createdAtIso'>
  ) => Promise<void>;
  wardenReports: WardenReport[];
  muteWardenAlerts: boolean;
  onToggleMuteWardenAlerts: () => void;
  onAddWardenReport: (
    report: Omit<WardenReport, 'id' | 'authorId' | 'isPublic'>
  ) => Promise<void>;
  onDeleteWardenReport: (id: string) => void;
  messagesByWarden: Record<string, WardenMessage[]>;
  onSubscribeMessages: (wardenId: string) => () => void;
  onSendMessage: (
    wardenId: string,
    payload: {
      message: string;
      senderContact?: string;
      photoDataUrl?: string;
      participantId?: string;
    }
  ) => Promise<void>;
  poachingReports?: PoachingReport[];
  onSubmitPoachingReport?: (payload: {
    incidentType: PoachingIncidentType;
    river: string;
    sector?: string;
    lat?: number;
    lng?: number;
    description: string;
    photoDataUrl?: string;
    isAnonymous: boolean;
  }) => Promise<void>;
  onMarkPoachingReviewed?: (id: string) => Promise<void>;
  onDeletePoachingReport?: (id: string) => Promise<void>;
  wardenPatrolLogs?: WardenPatrolLog[];
  onAddWardenPatrolLog?: (payload: {
    patrolDate: string;
    river: string;
    sector: string;
    timeOfDay: WardenPatrolTimeOfDay;
    checkedAnglers: number;
    validPermits: number;
    irregularitiesCount: number;
    violationTypes: WardenViolationType[];
    protocolRef?: string;
    notes?: string;
  }) => Promise<void>;
  onDeleteWardenPatrolLog?: (logId: string) => Promise<void>;
  delegatedWardenProfiles?: WardenProfile[];
  selectedStatsWardenUid?: string;
  onSelectStatsWardenUid?: (uid: string) => void;
  onUpdateWardenDelegates?: (delegates: EntityDelegate[]) => Promise<void>;
  onOpenWardenRegistration?: () => void;
  onGoToMapPoaching?: () => void;
}

interface GalleryCardItem {
  id: string;
  imageUrl: string;
  river: string;
  sector: string;
  wardenName: string;
  serviceName: string;
  dateLabel: string;
  caption: string;
  isUserUpload: boolean;
}

interface MessageTarget {
  wardenId: string;
  fullName: string;
  serviceName: string;
  river: string;
  sector: string;
  role?: WardenRole | 'admin';
  photoUrl?: string;
  badgePhotoUrl?: string;
  badgeNumber?: string;
}

const CUSTOM_OPTION = '__custom__';

interface WardenExtraCopy {
  headerSubtitle: string;
  searchHeading: string;
  myRiverBtn: string;
  showAllRiversBtn: string;
  step1River: string;
  allRiversOpt: string;
  step2Sector: string;
  allSectorsOpt: string;
  allSectorsOf: string;
  manualSectorOpt: string;
  step3Manual: string;
  manualSectorPh: string;
  galleryTitle: string;
  gallerySubtitle: string;
  galleryEmpty: string;
  reportsTitle: string;
  noReportsForFilter: string;
  signInCardBtn: string;
  regSubmittedHeading: string;
  regPendingHeading: string;
  regRejectedHeading: string;
  contactAdminBtn: string;
  editRegBtn: string;
  cancelBtn: string;
  manualAssocOpt: string;
  assocNameLabel: string;
  assocNamePh: string;
  customRiverOpt: string;
  customRiverPh: string;
  customSectorOpt: string;
  approvedPrefix: string;
  adminRoleLabel: string;
  reportRiverLabel: string;
  reportSectorLabel: string;
  uploadingPhoto: string;
  errFullName: string;
  errService: string;
  errRiverSector: string;
  errPhone: string;
  errRegSave: string;
  errPhotoBig: string;
  errPhotoLoad: string;
  errNotApproved: string;
  errReportFields: string;
  errReportSave: string;
  regPhotoLabel: string;
  regPhotoBtn: string;
  regBadgePhotoLabel: string;
  regBadgePhotoBtn: string;
  removePhotoBtn: string;
  directoryTitle: string;
  directorySubtitle: string;
  directoryEmpty: string;
  badgePrefix: string;
  sendMessageBtn: string;
  viewBadgeBtn: string;
  msgModalTitle: string;
  msgThreadLabel: string;
  msgInputLabel: string;
  msgInputPh: string;
  msgContactLabel: string;
  msgContactPh: string;
  msgPhotoBtn: string;
  msgSendBtn: string;
  msgSendingBtn: string;
  msgEmpty: string;
  msgSignInHint: string;
  msgErrSend: string;
  msgYouLabel: string;
}

const WARDEN_EXTRA_COPY: LangRecord<WardenExtraCopy> = {
  sr: {
    headerSubtitle: 'Izaberi reku i revir (iz menija ili ručnim upisom sektora) za izveštaje i galeriju sa terena.',
    searchHeading: 'Pretraga izveštaja po reci, reviru ili ručnom upisu sektora',
    myRiverBtn: 'Moja reka',
    showAllRiversBtn: 'Prikaži sve reke',
    step1River: '1. Izaberi reku / vodu',
    allRiversOpt: 'Sve reke i vode',
    step2Sector: '2. Izaberi revir / sektor',
    allSectorsOpt: 'Svi reviri',
    allSectorsOf: 'Svi reviri',
    manualSectorOpt: 'Upiši ručno sektor / revir...',
    step3Manual: '3. Ručni upis sektora / revira u kontroli',
    manualSectorPh: 'npr. Sektor II, Brana, km 1255...',
    galleryTitle: 'Galerija ribočuvara i revira',
    gallerySubtitle: 'Fotografije sa patrola, stanja obale i označenih revira',
    galleryEmpty: 'Trenutno nema fotografija za izabrani revir. Odobreni ribočuvar ili predsednik udruženja može dodati do 3 slike uz dnevni izveštaj.',
    reportsTitle: 'Dnevni ribočuvarski izveštaji',
    noReportsForFilter: 'Nema objavljenih izveštaja za izbor',
    signInCardBtn: 'Prijavi se za registraciju na reviru',
    regSubmittedHeading: 'Registracija je poslata i čeka potvrdu administratora',
    regPendingHeading: 'Tvoja registracija čeka odobrenje administratora',
    regRejectedHeading: 'Registracija nije odobrena od strane admina',
    contactAdminBtn: 'Kontaktiraj admina',
    editRegBtn: 'Izmeni podatke registracije',
    cancelBtn: 'Otkaži',
    manualAssocOpt: 'Ručni upis udruženja...',
    assocNameLabel: 'Naziv ribarskog udruženja *',
    assocNamePh: 'npr. USR Dunavac Apatin',
    customRiverOpt: 'Druga reka (unesi ručno)...',
    customRiverPh: 'Upiši naziv reke ili jezera',
    customSectorOpt: 'Drugi revir (unesi ručno)...',
    approvedPrefix: 'Odobreni',
    adminRoleLabel: 'Administrator',
    reportRiverLabel: 'Reka *',
    reportSectorLabel: 'Revir / Sektor u kontroli *',
    uploadingPhoto: 'Obrada...',
    errFullName: 'Unesi puno ime i prezime.',
    errService: 'Unesi naziv ribočuvarske službe ili ribarskog udruženja.',
    errRiverSector: 'Izaberi ili ručno upiši reku i svoj revir / sektor.',
    errPhone: 'Unesi kontakt telefon za proveru od strane administratora.',
    errRegSave: 'Greška pri slanju registracije ribočuvara.',
    errPhotoBig: 'Fotografija je prevelika za obradu. Izaberi manju sliku.',
    errPhotoLoad: 'Nije uspelo učitavanje slike. Pokušaj ponovo.',
    errNotApproved: 'Dnevni ribočuvarski izveštaj mogu podnositi samo odobreni ribočuvari ili odobreni predsednici udruženja.',
    errReportFields: 'Popuni ime i prezime, službu/udruženje, reku, revir i izveštaj.',
    errReportSave: 'Greška pri objavi izveštaja ribočuvara.',
    regPhotoLabel: 'Slika ribočuvara (opciono)',
    regPhotoBtn: 'Dodaj sliku',
    regBadgePhotoLabel: 'Slika značke / legitimacije (opciono)',
    regBadgePhotoBtn: 'Dodaj značku',
    removePhotoBtn: 'Ukloni',
    directoryTitle: 'Odobreni ribočuvari na revirima',
    directorySubtitle: 'Pošalji poruku ili fotografiju direktno nadležnom ribočuvaru',
    directoryEmpty: 'Još nema odobrenih ribočuvara za izabranu reku/sektor.',
    badgePrefix: 'Značka',
    sendMessageBtn: 'Pošalji poruku / sliku',
    viewBadgeBtn: 'Prikaži značku',
    msgModalTitle: 'Poruka ribočuvaru',
    msgThreadLabel: 'Aktivni razgovor',
    msgInputLabel: 'Poruka / prijava sa terena',
    msgInputPh: 'Napiši poruku ribočuvaru (npr. lokacija, opis zapažanja ili krivolova)...',
    msgContactLabel: 'Tvoj kontakt telefon / email (opciono)',
    msgContactPh: 'npr. +381 64 ...',
    msgPhotoBtn: 'Dodaj sliku',
    msgSendBtn: 'Pošalji',
    msgSendingBtn: 'Šaljem...',
    msgEmpty: 'Nema poruka u ovom razgovoru. Pošalji prvu poruku ili fotografiju.',
    msgSignInHint: 'Poruku možeš poslati i kao gost (ostavi kontakt) ili se prijavi za stalnu sinhronizaciju.',
    msgErrSend: 'Greška pri slanju poruke ribočuvaru.',
    msgYouLabel: 'Ti',
  },
  en: {
    headerSubtitle: 'Choose a river and fishing district (from the list or by entering the sector manually) for field reports and photos.',
    searchHeading: 'Filter patrol reports by river, sector or manual entry',
    myRiverBtn: 'My river',
    showAllRiversBtn: 'Show all rivers',
    step1River: '1. Select river / water',
    allRiversOpt: 'All rivers & waters',
    step2Sector: '2. Select sector / district',
    allSectorsOpt: 'All sectors',
    allSectorsOf: 'All sectors',
    manualSectorOpt: 'Enter sector / district manually...',
    step3Manual: '3. Manual sector / beat entry',
    manualSectorPh: 'e.g. Sector II, Dam, km 1255...',
    galleryTitle: 'Fish Warden & Sector Gallery',
    gallerySubtitle: 'Photos from field patrols, riverbanks and controlled beats',
    galleryEmpty: 'No photos for the selected sector yet. Approved wardens or club presidents can attach up to 3 photos per report.',
    reportsTitle: 'Daily Warden Reports',
    noReportsForFilter: 'No published reports for',
    signInCardBtn: 'Sign in to register for a beat',
    regSubmittedHeading: 'Registration submitted — awaiting admin approval',
    regPendingHeading: 'Your registration is awaiting administrator approval',
    regRejectedHeading: 'Registration was declined by the administrator',
    contactAdminBtn: 'Contact Admin',
    editRegBtn: 'Edit registration details',
    cancelBtn: 'Cancel',
    manualAssocOpt: 'Enter association manually...',
    assocNameLabel: 'Fishing Association Name *',
    assocNamePh: 'e.g. Danube Fishing Club',
    customRiverOpt: 'Other river (enter manually)...',
    customRiverPh: 'Enter river or lake name',
    customSectorOpt: 'Other sector (enter manually)...',
    approvedPrefix: 'Approved',
    adminRoleLabel: 'Administrator',
    reportRiverLabel: 'River *',
    reportSectorLabel: 'Patrolled Sector / Beat *',
    uploadingPhoto: 'Processing...',
    errFullName: 'Please enter your full name.',
    errService: 'Please enter the warden service or association name.',
    errRiverSector: 'Select or enter your river and sector/district.',
    errPhone: 'Enter a contact phone number for administrator verification.',
    errRegSave: 'Error submitting warden registration.',
    errPhotoBig: 'Photo is too large to process. Choose a smaller image.',
    errPhotoLoad: 'Failed to load photo. Please try again.',
    errNotApproved: 'Only approved wardens or approved association presidents can publish daily reports.',
    errReportFields: 'Please fill in full name, service/club, river, sector and report message.',
    errReportSave: 'Error publishing warden report.',
    regPhotoLabel: 'Warden photo (optional)',
    regPhotoBtn: 'Upload photo',
    regBadgePhotoLabel: 'Badge / ID photo (optional)',
    regBadgePhotoBtn: 'Upload badge',
    removePhotoBtn: 'Remove',
    directoryTitle: 'Approved Wardens on Beats',
    directorySubtitle: 'Send a message or photo directly to the beat warden',
    directoryEmpty: 'No approved wardens listed for the selected river/sector yet.',
    badgePrefix: 'Badge',
    sendMessageBtn: 'Message / photo warden',
    viewBadgeBtn: 'View badge',
    msgModalTitle: 'Message Warden',
    msgThreadLabel: 'Active conversation',
    msgInputLabel: 'Message / field report',
    msgInputPh: 'Write a message to the warden (location, observation, poaching alert)...',
    msgContactLabel: 'Your phone / email (optional)',
    msgContactPh: 'e.g. +381 64 ...',
    msgPhotoBtn: 'Attach photo',
    msgSendBtn: 'Send',
    msgSendingBtn: 'Sending...',
    msgEmpty: 'No messages yet. Send the first message or photo.',
    msgSignInHint: 'You can send messages as a guest (add contact info) or sign in to sync threads.',
    msgErrSend: 'Failed to send message to the warden.',
    msgYouLabel: 'You',
  },
  de: {
    headerSubtitle: 'Fluss und Revier wählen (aus der Liste oder manuell) für Kontrollberichte und Revierfotos.',
    searchHeading: 'Berichte nach Fluss, Revier oder manueller Eingabe filtern',
    myRiverBtn: 'Mein Fluss',
    showAllRiversBtn: 'Alle Flüsse anzeigen',
    step1River: '1. Fluss / Gewässer wählen',
    allRiversOpt: 'Alle Flüsse & Gewässer',
    step2Sector: '2. Revier / Sektor wählen',
    allSectorsOpt: 'Alle Reviere',
    allSectorsOf: 'Alle Reviere',
    manualSectorOpt: 'Sektor / Revier manuell eingeben...',
    step3Manual: '3. Manuelle Eingabe des Kontrollsektors',
    manualSectorPh: 'z. B. Sektor II, Staustufe, km 1255...',
    galleryTitle: 'Fischereiaufsicht & Reviergalerie',
    gallerySubtitle: 'Fotos von Streifengängen, Uferzustand und kontrollierten Revieren',
    galleryEmpty: 'Noch keine Fotos für dieses Revier. Zugelassene Aufseher oder Vereinsvorsitzende können bis zu 3 Fotos beifügen.',
    reportsTitle: 'Tägliche Aufsichtsberichte',
    noReportsForFilter: 'Keine Berichte für Auswahl',
    signInCardBtn: 'Anmelden zur Revierregistrierung',
    regSubmittedHeading: 'Registrierung gesendet — wartet auf Admin-Freigabe',
    regPendingHeading: 'Deine Registrierung wartet auf Administrator-Freigabe',
    regRejectedHeading: 'Registrierung vom Administrator abgelehnt',
    contactAdminBtn: 'Admin kontaktieren',
    editRegBtn: 'Registrierungsdaten bearbeiten',
    cancelBtn: 'Abbrechen',
    manualAssocOpt: 'Verein manuell eingeben...',
    assocNameLabel: 'Name des Fischereivereins *',
    assocNamePh: 'z. B. Fischereiverein Donau',
    customRiverOpt: 'Anderer Fluss (manuell)...',
    customRiverPh: 'Fluss- oder Seenamen eingeben',
    customSectorOpt: 'Anderes Revier (manuell)...',
    approvedPrefix: 'Zugelassen:',
    adminRoleLabel: 'Administrator',
    reportRiverLabel: 'Fluss *',
    reportSectorLabel: 'Kontrolliertes Revier / Sektor *',
    uploadingPhoto: 'Verarbeite...',
    errFullName: 'Bitte vollständigen Namen eingeben.',
    errService: 'Bitte Aufsichtsdienst oder Vereinsnamen eingeben.',
    errRiverSector: 'Bitte Fluss und Revier / Sektor wählen oder eingeben.',
    errPhone: 'Bitte Telefonnummer zur Admin-Prüfung angeben.',
    errRegSave: 'Fehler beim Senden der Registrierung.',
    errPhotoBig: 'Foto ist zu groß. Bitte kleineres Bild wählen.',
    errPhotoLoad: 'Foto konnte nicht geladen werden.',
    errNotApproved: 'Nur zugelassene Fischereiaufseher oder Vereinsvorsitzende dürfen Tagesberichte einreichen.',
    errReportFields: 'Bitte Name, Dienst/Verein, Fluss, Revier und Bericht ausfüllen.',
    errReportSave: 'Fehler beim Veröffentlichen des Berichts.',
    regPhotoLabel: 'Foto des Aufsehers (optional)',
    regPhotoBtn: 'Foto hochladen',
    regBadgePhotoLabel: 'Dienstmarke / Ausweis (optional)',
    regBadgePhotoBtn: 'Marke hochladen',
    removePhotoBtn: 'Entfernen',
    directoryTitle: 'Zugelassene Fischereiaufseher',
    directorySubtitle: 'Nachricht oder Foto direkt an den zuständigen Aufseher senden',
    directoryEmpty: 'Keine zugelassenen Aufseher für diesen Fluss/Sektor.',
    badgePrefix: 'Marke',
    sendMessageBtn: 'Nachricht / Foto senden',
    viewBadgeBtn: 'Marke ansehen',
    msgModalTitle: 'Nachricht an Aufseher',
    msgThreadLabel: 'Aktives Gespräch',
    msgInputLabel: 'Nachricht / Meldung',
    msgInputPh: 'Nachricht schreiben (Ort, Beobachtung, Hinweis)...',
    msgContactLabel: 'Dein Telefon / E-Mail (optional)',
    msgContactPh: 'z. B. +49 ...',
    msgPhotoBtn: 'Foto anhängen',
    msgSendBtn: 'Senden',
    msgSendingBtn: 'Sende...',
    msgEmpty: 'Noch keine Nachrichten. Sende die erste Nachricht oder ein Foto.',
    msgSignInHint: 'Nachrichten können auch als Gast mit Kontakt gesendet oder nach Anmeldung synchronisiert werden.',
    msgErrSend: 'Nachricht konnte nicht gesendet werden.',
    msgYouLabel: 'Du',
  },
  sk: {
    headerSubtitle: 'Vyberte rieku a revír (zo zoznamu alebo ručne) pre hlásenia a galériu z terénu.',
    searchHeading: 'Filtrovať hlásenia podľa rieky, revíru alebo ručného zadania',
    myRiverBtn: 'Moja rieka',
    showAllRiversBtn: 'Zobraziť všetky rieky',
    step1River: '1. Vyberte rieku / vodu',
    allRiversOpt: 'Všetky rieky a vody',
    step2Sector: '2. Vyberte revír / sektor',
    allSectorsOpt: 'Všetky revíry',
    allSectorsOf: 'Všetky revíry',
    manualSectorOpt: 'Zadať sektor / revír ručne...',
    step3Manual: '3. Ručné zadanie kontrolovaného sektora',
    manualSectorPh: 'napr. Sektor II, Priehrada, km 1255...',
    galleryTitle: 'Galéria rybárskej stráže a revírov',
    gallerySubtitle: 'Fotografie z hliadok, stavu brehu a označených revírov',
    galleryEmpty: 'Zatiaľ žiadne fotky pre zvolený revír. Schválený strážca alebo predseda združenia môže pridať až 3 fotky.',
    reportsTitle: 'Denné hlásenia rybárskej stráže',
    noReportsForFilter: 'Žiadne hlásenia pre výber',
    signInCardBtn: 'Prihlásiť sa na registráciu revíru',
    regSubmittedHeading: 'Registrácia odoslaná — čaká na schválenie adminom',
    regPendingHeading: 'Vaša registrácia čaká na schválenie administrátorom',
    regRejectedHeading: 'Registrácia nebola schválená administrátorom',
    contactAdminBtn: 'Kontaktovať admina',
    editRegBtn: 'Upraviť údaje registrácie',
    cancelBtn: 'Zrušiť',
    manualAssocOpt: 'Zadať združenie ručne...',
    assocNameLabel: 'Názov rybárskeho združenia *',
    assocNamePh: 'napr. SRZ Dunaj',
    customRiverOpt: 'Iná rieka (zadať ručne)...',
    customRiverPh: 'Zadajte názov rieky alebo jazera',
    customSectorOpt: 'Iný revír (zadať ručne)...',
    approvedPrefix: 'Schválený',
    adminRoleLabel: 'Administrátor',
    reportRiverLabel: 'Rieka *',
    reportSectorLabel: 'Kontrolovaný revír / sektor *',
    uploadingPhoto: 'Spracúva sa...',
    errFullName: 'Zadajte celé meno a priezvisko.',
    errService: 'Zadajte názov stráže alebo rybárskeho združenia.',
    errRiverSector: 'Vyberte alebo ručne zadajte rieku a revír / sektor.',
    errPhone: 'Zadajte kontaktný telefón na overenie administrátorom.',
    errRegSave: 'Chyba pri odosielaní registrácie.',
    errPhotoBig: 'Fotografia je príliš veľká. Vyberte menší obrázok.',
    errPhotoLoad: 'Nepodarilo sa načítať obrázok. Skúste znova.',
    errNotApproved: 'Denné hlásenia môžu pridávať iba schválení rybárski strážcovia alebo predsedovia združení.',
    errReportFields: 'Vyplňte meno, službu/združenie, rieku, revír a správu.',
    errReportSave: 'Chyba pri zverejnení hlásenia.',
    regPhotoLabel: 'Fotka strážcu (voliteľné)',
    regPhotoBtn: 'Pridať fotku',
    regBadgePhotoLabel: 'Fotka odznaku / preukazu (voliteľné)',
    regBadgePhotoBtn: 'Pridať odznak',
    removePhotoBtn: 'Odstrániť',
    directoryTitle: 'Schválení rybárski strážcovia',
    directorySubtitle: 'Pošlite správu alebo fotku priamo príslušnému strážcovi',
    directoryEmpty: 'Pre vybranú rieku/sektor zatiaľ nie sú schválení strážcovia.',
    badgePrefix: 'Odznak',
    sendMessageBtn: 'Poslať správu / fotku',
    viewBadgeBtn: 'Zobraziť odznak',
    msgModalTitle: 'Správa rybárskemu strážcovi',
    msgThreadLabel: 'Aktívny rozhovor',
    msgInputLabel: 'Správa / hlásenie z terénu',
    msgInputPh: 'Napíšte správu strážcovi (poloha, postreh, hlásenie)...',
    msgContactLabel: 'Váš telefón / e-mail (voliteľné)',
    msgContactPh: 'napr. +421 9...',
    msgPhotoBtn: 'Pridať fotku',
    msgSendBtn: 'Odoslať',
    msgSendingBtn: 'Odosielam...',
    msgEmpty: 'Zatiaľ žiadne správy. Pošlite prvú správu alebo fotku.',
    msgSignInHint: 'Správu môžete poslať aj ako hosť (uveďte kontakt) alebo sa prihláste.',
    msgErrSend: 'Nepodarilo sa odoslať správu strážcovi.',
    msgYouLabel: 'Vy',
  },
  hu: {
    headerSubtitle: 'Válassz folyót és vízterületet (listából vagy kézzel beírva) a jelentésekhez és helyszíni fotókhoz.',
    searchHeading: 'Jelentések szűrése folyó, szektor vagy kézi megadás alapján',
    myRiverBtn: 'Saját folyóm',
    showAllRiversBtn: 'Összes folyó megjelenítése',
    step1River: '1. Folyó / víz kiválasztása',
    allRiversOpt: 'Minden folyó és víz',
    step2Sector: '2. Vízterület / szektor választása',
    allSectorsOpt: 'Minden szektor',
    allSectorsOf: 'Minden szektor',
    manualSectorOpt: 'Szektor / revír kézi megadása...',
    step3Manual: '3. Ellenőrzött szektor kézi megadása',
    manualSectorPh: 'pl. II. szektor, Gát, 1255 fkm...',
    galleryTitle: 'Halőri és vízterületi galéria',
    gallerySubtitle: 'Járőrfotók, partállapot és kijelölt szektorok',
    galleryEmpty: 'Még nincs fotó ehhez a szektorhoz. A jóváhagyott halőr vagy egyesületi elnök napi 3 képet tölthet fel.',
    reportsTitle: 'Napi halőri jelentések',
    noReportsForFilter: 'Nincs jelentés a szűrésre',
    signInCardBtn: 'Bejelentkezés a vízterületi regisztrációhoz',
    regSubmittedHeading: 'Regisztráció elküldve — admin jóváhagyásra vár',
    regPendingHeading: 'A regisztrációd adminisztrátori jóváhagyásra vár',
    regRejectedHeading: 'Az adminisztrátor elutasította a regisztrációt',
    contactAdminBtn: 'Kapcsolat az adminnal',
    editRegBtn: 'Regisztrációs adatok szerkesztése',
    cancelBtn: 'Mégse',
    manualAssocOpt: 'Egyesület kézi megadása...',
    assocNameLabel: 'Horgászegyesület neve *',
    assocNamePh: 'pl. Duna Horgászegyesület',
    customRiverOpt: 'Másik folyó (kézi megadás)...',
    customRiverPh: 'Írd be a folyó vagy tó nevét',
    customSectorOpt: 'Másik szektor (kézi megadás)...',
    approvedPrefix: 'Jóváhagyott',
    adminRoleLabel: 'Adminisztrátor',
    reportRiverLabel: 'Folyó *',
    reportSectorLabel: 'Ellenőrzött vízterület / szektor *',
    uploadingPhoto: 'Feldolgozás...',
    errFullName: 'Add meg a teljes neved.',
    errService: 'Add meg a halőri szolgálat vagy egyesület nevét.',
    errRiverSector: 'Válaszd ki vagy írd be a folyót és a szektort.',
    errPhone: 'Adj meg telefonszámot az adminisztrátori ellenőrzéshez.',
    errRegSave: 'Hiba a regisztráció küldésekor.',
    errPhotoBig: 'A kép túl nagy. Válassz kisebb képet.',
    errPhotoLoad: 'Nem sikerült betölteni a képet.',
    errNotApproved: 'Napi jelentést csak jóváhagyott halőrök vagy egyesületi elnökök küldhetnek.',
    errReportFields: 'Töltsd ki a nevet, szolgálatot/egyesületet, folyót, szektort és jelentést.',
    errReportSave: 'Hiba a halőri jelentés közzétételekor.',
    regPhotoLabel: 'Halőr fotója (opcionális)',
    regPhotoBtn: 'Fotó feltöltése',
    regBadgePhotoLabel: 'Jelvény / igazolvány képe (opcionális)',
    regBadgePhotoBtn: 'Jelvény feltöltése',
    removePhotoBtn: 'Törlés',
    directoryTitle: 'Jóváhagyott halőrök a vízterületeken',
    directorySubtitle: 'Küldj üzenetet vagy fotót közvetlenül az illetékes halőrnek',
    directoryEmpty: 'Még nincs jóváhagyott halőr a választott folyóhoz/szektorhoz.',
    badgePrefix: 'Jelvény',
    sendMessageBtn: 'Üzenet / fotó küldése',
    viewBadgeBtn: 'Jelvény megtekintése',
    msgModalTitle: 'Üzenet a halőrnek',
    msgThreadLabel: 'Aktív beszélgetés',
    msgInputLabel: 'Üzenet / helyszíni bejelentés',
    msgInputPh: 'Írj üzenetet a halőrnek (helyszín, észrevétel, riasztás)...',
    msgContactLabel: 'Telefon / e-mail (opcionális)',
    msgContactPh: 'pl. +36 30 ...',
    msgPhotoBtn: 'Kép csatolása',
    msgSendBtn: 'Küldés',
    msgSendingBtn: 'Küldés...',
    msgEmpty: 'Még nincsenek üzenetek. Küldd el az első üzenetet vagy fotót.',
    msgSignInHint: 'Vendégként is küldhetsz üzenetet elérhetőséggel, vagy lépj be.',
    msgErrSend: 'Hiba az üzenet küldésekor.',
    msgYouLabel: 'Te',
  },
  fr: {
    headerSubtitle: 'Choisissez une rivière et un secteur (menu ou saisie manuelle) pour les rapports et la galerie terrain.',
    searchHeading: 'Filtrer les rapports par rivière, secteur ou saisie manuelle',
    myRiverBtn: 'Ma rivière',
    showAllRiversBtn: 'Toutes les rivières',
    step1River: '1. Choisir rivière / plan d’eau',
    allRiversOpt: 'Toutes les rivières',
    step2Sector: '2. Choisir secteur / parcours',
    allSectorsOpt: 'Tous les secteurs',
    allSectorsOf: 'Tous les secteurs',
    manualSectorOpt: 'Saisir le secteur manuellement...',
    step3Manual: '3. Saisie manuelle du secteur contrôlé',
    manualSectorPh: 'ex. Secteur II, Barrage, km 1255...',
    galleryTitle: 'Galerie des gardes-pêche et secteurs',
    gallerySubtitle: 'Photos des patrouilles, état des berges et parcours surveillés',
    galleryEmpty: 'Aucune photo pour ce secteur. Un garde agréé ou président d’association peut ajouter jusqu’à 3 photos.',
    reportsTitle: 'Rapports quotidiens des gardes',
    noReportsForFilter: 'Aucun rapport pour cette sélection',
    signInCardBtn: 'Se connecter pour s’inscrire sur un secteur',
    regSubmittedHeading: 'Inscription envoyée — en attente de validation admin',
    regPendingHeading: 'Votre inscription attend la validation de l’administrateur',
    regRejectedHeading: 'Inscription refusée par l’administrateur',
    contactAdminBtn: 'Contacter l’admin',
    editRegBtn: 'Modifier l’inscription',
    cancelBtn: 'Annuler',
    manualAssocOpt: 'Saisir l’association manuellement...',
    assocNameLabel: 'Nom de l’association de pêche *',
    assocNamePh: 'ex. AAPPMA Vallée du Rhône',
    customRiverOpt: 'Autre rivière (saisie manuelle)...',
    customRiverPh: 'Saisir le nom de la rivière ou du lac',
    customSectorOpt: 'Autre secteur (saisie manuelle)...',
    approvedPrefix: 'Agréé :',
    adminRoleLabel: 'Administrateur',
    reportRiverLabel: 'Rivière *',
    reportSectorLabel: 'Secteur contrôlé *',
    uploadingPhoto: 'Traitement...',
    errFullName: 'Veuillez saisir votre nom complet.',
    errService: 'Veuillez saisir le service de garde ou l’association.',
    errRiverSector: 'Sélectionnez ou saisissez la rivière et le secteur.',
    errPhone: 'Saisissez un numéro de téléphone pour vérification admin.',
    errRegSave: 'Erreur lors de l’envoi de l’inscription.',
    errPhotoBig: 'La photo est trop volumineuse. Choisissez une image plus petite.',
    errPhotoLoad: 'Échec du chargement de la photo.',
    errNotApproved: 'Seuls les gardes agréés ou présidents d’association validés peuvent publier un rapport quotidien.',
    errReportFields: 'Veuillez remplir le nom, service/association, rivière, secteur et rapport.',
    errReportSave: 'Erreur lors de la publication du rapport.',
    regPhotoLabel: 'Photo du garde (optionnel)',
    regPhotoBtn: 'Ajouter une photo',
    regBadgePhotoLabel: 'Photo insigne / carte (optionnel)',
    regBadgePhotoBtn: 'Ajouter insigne',
    removePhotoBtn: 'Supprimer',
    directoryTitle: 'Gardes-pêche agréés',
    directorySubtitle: 'Envoyez un message ou une photo directement au garde du secteur',
    directoryEmpty: 'Aucun garde agréé pour cette rivière/ce secteur.',
    badgePrefix: 'Insigne',
    sendMessageBtn: 'Message / photo',
    viewBadgeBtn: 'Voir l’insigne',
    msgModalTitle: 'Message au garde-pêche',
    msgThreadLabel: 'Conversation active',
    msgInputLabel: 'Message / signalement terrain',
    msgInputPh: 'Écrivez au garde (lieu, observation, braconnage)...',
    msgContactLabel: 'Votre téléphone / e-mail (optionnel)',
    msgContactPh: 'ex. +33 6 ...',
    msgPhotoBtn: 'Joindre photo',
    msgSendBtn: 'Envoyer',
    msgSendingBtn: 'Envoi...',
    msgEmpty: 'Aucun message. Envoyez le premier message ou une photo.',
    msgSignInHint: 'Vous pouvez écrire en invité (avec contact) ou vous connecter pour synchroniser.',
    msgErrSend: 'Erreur lors de l’envoi du message.',
    msgYouLabel: 'Vous',
  },
  es: {
    headerSubtitle: 'Elige un río y coto/sector (del menú o manualmente) para ver partes diarios y galería de campo.',
    searchHeading: 'Buscar partes por río, coto o entrada manual de sector',
    myRiverBtn: 'Mi río',
    showAllRiversBtn: 'Ver todos los ríos',
    step1River: '1. Seleccionar río / masa de agua',
    allRiversOpt: 'Todos los ríos y aguas',
    step2Sector: '2. Seleccionar coto / sector',
    allSectorsOpt: 'Todos los sectores',
    allSectorsOf: 'Todos los sectores',
    manualSectorOpt: 'Escribir sector / coto manualmente...',
    step3Manual: '3. Entrada manual del sector en control',
    manualSectorPh: 'ej. Sector II, Presa, km 1255...',
    galleryTitle: 'Galería de guardas y cotos',
    gallerySubtitle: 'Fotos de patrullas, estado de orillas y sectores vigilados',
    galleryEmpty: 'Sin fotos para este sector. Los guardas o presidentes aprobados pueden subir hasta 3 fotos por parte.',
    reportsTitle: 'Partes diarios de guardería',
    noReportsForFilter: 'No hay partes publicados para',
    signInCardBtn: 'Iniciar sesión para registrarse en el coto',
    regSubmittedHeading: 'Registro enviado — pendiente de aprobación del admin',
    regPendingHeading: 'Tu registro espera aprobación del administrador',
    regRejectedHeading: 'Registro rechazado por el administrador',
    contactAdminBtn: 'Contactar al admin',
    editRegBtn: 'Editar datos del registro',
    cancelBtn: 'Cancelar',
    manualAssocOpt: 'Escribir sociedad manualmente...',
    assocNameLabel: 'Nombre de la sociedad de pesca *',
    assocNamePh: 'ej. Club de Pesca Ebro',
    customRiverOpt: 'Otro río (escribir manualmente)...',
    customRiverPh: 'Escribe el nombre del río o embalse',
    customSectorOpt: 'Otro sector (escribir manualmente)...',
    approvedPrefix: 'Aprobado:',
    adminRoleLabel: 'Administrador',
    reportRiverLabel: 'Río *',
    reportSectorLabel: 'Coto / Sector controlado *',
    uploadingPhoto: 'Procesando...',
    errFullName: 'Introduce tu nombre y apellidos.',
    errService: 'Introduce el servicio de guardería o sociedad de pesca.',
    errRiverSector: 'Selecciona o escribe el río y tu coto/sector.',
    errPhone: 'Introduce un teléfono de contacto para verificación del administrador.',
    errRegSave: 'Error al enviar el registro de guarda.',
    errPhotoBig: 'La foto es demasiado grande. Elige una imagen más pequeña.',
    errPhotoLoad: 'No se pudo cargar la foto. Inténtalo de nuevo.',
    errNotApproved: 'Solo guardas aprobados o presidentes de sociedad autorizados pueden enviar partes diarios.',
    errReportFields: 'Completa nombre, servicio/sociedad, río, sector y mensaje del parte.',
    errReportSave: 'Error al publicar el parte diario.',
    regPhotoLabel: 'Foto del guarda (opcional)',
    regPhotoBtn: 'Subir foto',
    regBadgePhotoLabel: 'Foto de placa / credencial (opcional)',
    regBadgePhotoBtn: 'Subir placa',
    removePhotoBtn: 'Quitar',
    directoryTitle: 'Guardas fluviales aprobados',
    directorySubtitle: 'Envía un mensaje o fotografía directamente al guarda del coto',
    directoryEmpty: 'No hay guardas aprobados para el río/sector seleccionado.',
    badgePrefix: 'Placa',
    sendMessageBtn: 'Enviar mensaje / foto',
    viewBadgeBtn: 'Ver placa',
    msgModalTitle: 'Mensaje al guarda fluvial',
    msgThreadLabel: 'Conversación activa',
    msgInputLabel: 'Mensaje / aviso de campo',
    msgInputPh: 'Escribe un mensaje al guarda (ubicación, incidencia, aviso)...',
    msgContactLabel: 'Tu teléfono / email (opcional)',
    msgContactPh: 'ej. +34 6...',
    msgPhotoBtn: 'Adjuntar foto',
    msgSendBtn: 'Enviar',
    msgSendingBtn: 'Enviando...',
    msgEmpty: 'Aún no hay mensajes. Envía el primer mensaje o foto.',
    msgSignInHint: 'Puedes enviar mensajes como invitado (con contacto) o iniciar sesión.',
    msgErrSend: 'Error al enviar el mensaje al guarda.',
    msgYouLabel: 'Tú',
  },
  it: {
    headerSubtitle: 'Scegli fiume e zona (dal menu o manualmente) per i rapporti giornalieri e la galleria dal campo.',
    searchHeading: 'Filtra rapporti per fiume, zona o inserimento manuale',
    myRiverBtn: 'Il mio fiume',
    showAllRiversBtn: 'Mostra tutti i fiumi',
    step1River: '1. Seleziona fiume / acqua',
    allRiversOpt: 'Tutti i fiumi e acque',
    step2Sector: '2. Seleziona zona / settore',
    allSectorsOpt: 'Tutti i settori',
    allSectorsOf: 'Tutti i settori',
    manualSectorOpt: 'Inserisci settore / zona manualmente...',
    step3Manual: '3. Inserimento manuale settore controllato',
    manualSectorPh: 'es. Settore II, Diga, km 1255...',
    galleryTitle: 'Galleria guardiapesca e zone',
    gallerySubtitle: 'Foto dalle pattuglie, stato delle sponde e settori controllati',
    galleryEmpty: 'Nessuna foto per questo settore. I guardiapesca o presidenti approvati possono allegare fino a 3 foto.',
    reportsTitle: 'Rapporti giornalieri guardiapesca',
    noReportsForFilter: 'Nessun rapporto per la selezione',
    signInCardBtn: 'Accedi per registrarti nella zona',
    regSubmittedHeading: 'Registrazione inviata — in attesa di approvazione admin',
    regPendingHeading: 'La tua registrazione attende l’approvazione dell’amministratore',
    regRejectedHeading: 'Registrazione rifiutata dall’amministratore',
    contactAdminBtn: 'Contatta l’admin',
    editRegBtn: 'Modifica dati registrazione',
    cancelBtn: 'Annulla',
    manualAssocOpt: 'Inserisci associazione manualmente...',
    assocNameLabel: 'Nome associazione di pesca *',
    assocNamePh: 'es. FIPSAS Po Pesca',
    customRiverOpt: 'Altro fiume (inserisci manualmente)...',
    customRiverPh: 'Inserisci nome fiume o lago',
    customSectorOpt: 'Altra zona (inserisci manualmente)...',
    approvedPrefix: 'Approvato:',
    adminRoleLabel: 'Amministratore',
    reportRiverLabel: 'Fiume *',
    reportSectorLabel: 'Zona / Settore controllato *',
    uploadingPhoto: 'Elaborazione...',
    errFullName: 'Inserisci nome e cognome.',
    errService: 'Inserisci servizio di vigilanza o associazione.',
    errRiverSector: 'Seleziona o inserisci fiume e settore/zona.',
    errPhone: 'Inserisci un numero di telefono per verifica amministratore.',
    errRegSave: 'Errore invio registrazione guardiapesca.',
    errPhotoBig: 'La foto è troppo grande. Scegli un’immagine più piccola.',
    errPhotoLoad: 'Caricamento immagine non riuscito. Riprova.',
    errNotApproved: 'Solo guardiapesca o presidenti di associazione approvati possono inviare rapporti giornalieri.',
    errReportFields: 'Compila nome, servizio/associazione, fiume, settore e rapporto.',
    errReportSave: 'Errore durante la pubblicazione del rapporto.',
    regPhotoLabel: 'Foto guardiapesca (opzionale)',
    regPhotoBtn: 'Carica foto',
    regBadgePhotoLabel: 'Foto distintivo / tessera (opzionale)',
    regBadgePhotoBtn: 'Carica tessera',
    removePhotoBtn: 'Rimuovi',
    directoryTitle: 'Guardiapesca approvati',
    directorySubtitle: 'Invia un messaggio o una foto direttamente al guardiapesca della zona',
    directoryEmpty: 'Nessun guardiapesca approvato per il fiume/settore selezionato.',
    badgePrefix: 'Tessera',
    sendMessageBtn: 'Invia messaggio / foto',
    viewBadgeBtn: 'Vedi tessera',
    msgModalTitle: 'Messaggio al guardiapesca',
    msgThreadLabel: 'Conversazione attiva',
    msgInputLabel: 'Messaggio / segnalazione',
    msgInputPh: 'Scrivi un messaggio (posizione, segnalazione, osservazione)...',
    msgContactLabel: 'Il tuo telefono / email (opzionale)',
    msgContactPh: 'es. +39 3...',
    msgPhotoBtn: 'Allega foto',
    msgSendBtn: 'Invia',
    msgSendingBtn: 'Invio...',
    msgEmpty: 'Nessun messaggio ancora. Invia il primo messaggio o una foto.',
    msgSignInHint: 'Puoi inviare messaggi anche come ospite (con recapito) o accedere per sincronizzare.',
    msgErrSend: 'Errore durante l’invio del messaggio.',
    msgYouLabel: 'Tu',
  },
  other: {
    headerSubtitle: 'Choose a river and fishing district (from the list or manually) for patrol reports and field photos.',
    searchHeading: 'Filter patrol reports by river, sector or manual entry',
    myRiverBtn: 'My river',
    showAllRiversBtn: 'Show all rivers',
    step1River: '1. Select river / water',
    allRiversOpt: 'All rivers & waters',
    step2Sector: '2. Select sector / district',
    allSectorsOpt: 'All sectors',
    allSectorsOf: 'All sectors',
    manualSectorOpt: 'Enter sector / district manually...',
    step3Manual: '3. Manual sector / beat entry',
    manualSectorPh: 'e.g. Sector II, Dam, km 1255...',
    galleryTitle: 'Fish Warden & Sector Gallery',
    gallerySubtitle: 'Photos from field patrols, riverbanks and controlled beats',
    galleryEmpty: 'No photos for the selected sector yet. Approved wardens or club presidents can attach up to 3 photos per report.',
    reportsTitle: 'Daily Warden Reports',
    noReportsForFilter: 'No published reports for',
    signInCardBtn: 'Sign in to register for a beat',
    regSubmittedHeading: 'Registration submitted — awaiting admin approval',
    regPendingHeading: 'Your registration is awaiting administrator approval',
    regRejectedHeading: 'Registration was declined by the administrator',
    contactAdminBtn: 'Contact Admin',
    editRegBtn: 'Edit registration details',
    cancelBtn: 'Cancel',
    manualAssocOpt: 'Enter association manually...',
    assocNameLabel: 'Fishing Association Name *',
    assocNamePh: 'e.g. Danube Fishing Club',
    customRiverOpt: 'Other river (enter manually)...',
    customRiverPh: 'Enter river or lake name',
    customSectorOpt: 'Other sector (enter manually)...',
    approvedPrefix: 'Approved',
    adminRoleLabel: 'Administrator',
    reportRiverLabel: 'River *',
    reportSectorLabel: 'Patrolled Sector / Beat *',
    uploadingPhoto: 'Processing...',
    errFullName: 'Please enter your full name.',
    errService: 'Please enter the warden service or association name.',
    errRiverSector: 'Select or enter your river and sector/district.',
    errPhone: 'Enter a contact phone number for administrator verification.',
    errRegSave: 'Error submitting warden registration.',
    errPhotoBig: 'Photo is too large to process. Choose a smaller image.',
    errPhotoLoad: 'Failed to load photo. Please try again.',
    errNotApproved: 'Only approved wardens or approved association presidents can publish daily reports.',
    errReportFields: 'Please fill in full name, service/club, river, sector and report message.',
    errReportSave: 'Error publishing warden report.',
    regPhotoLabel: 'Warden photo (optional)',
    regPhotoBtn: 'Upload photo',
    regBadgePhotoLabel: 'Badge / ID photo (optional)',
    regBadgePhotoBtn: 'Upload badge',
    removePhotoBtn: 'Remove',
    directoryTitle: 'Approved Wardens on Beats',
    directorySubtitle: 'Send a message or photo directly to the beat warden',
    directoryEmpty: 'No approved wardens listed for the selected river/sector yet.',
    badgePrefix: 'Badge',
    sendMessageBtn: 'Message / photo warden',
    viewBadgeBtn: 'View badge',
    msgModalTitle: 'Message Warden',
    msgThreadLabel: 'Active conversation',
    msgInputLabel: 'Message / field report',
    msgInputPh: 'Write a message to the warden (location, observation, poaching alert)...',
    msgContactLabel: 'Your phone / email (optional)',
    msgContactPh: 'e.g. +381 64 ...',
    msgPhotoBtn: 'Attach photo',
    msgSendBtn: 'Send',
    msgSendingBtn: 'Sending...',
    msgEmpty: 'No messages yet. Send the first message or photo.',
    msgSignInHint: 'You can send messages as a guest (add contact info) or sign in to sync threads.',
    msgErrSend: 'Failed to send message to the warden.',
    msgYouLabel: 'You',
  },
};

export const WardensView: React.FC<WardensViewProps> = ({
  activeRiver,
  currentUserId,
  isSignedIn,
  isAdmin = false,
  isPresentationMode = false,
  onSignIn,
  wardenProfile,
  wardenDirectory,
  associations,
  memberships,
  onRegisterWardenProfile,
  wardenReports,
  muteWardenAlerts,
  onToggleMuteWardenAlerts,
  onAddWardenReport,
  onDeleteWardenReport,
  messagesByWarden,
  onSubscribeMessages,
  onSendMessage,
  poachingReports = [],
  onSubmitPoachingReport,
  onMarkPoachingReviewed,
  onDeletePoachingReport,
  wardenPatrolLogs = [],
  onAddWardenPatrolLog,
  onDeleteWardenPatrolLog,
  delegatedWardenProfiles = [],
  selectedStatsWardenUid,
  onSelectStatsWardenUid,
  onUpdateWardenDelegates,
  onOpenWardenRegistration,
  onGoToMapPoaching,
}) => {
  const { t, c, lang } = useI18n();
  const wCopy = WARDEN_EXTRA_COPY[lang] || WARDEN_EXTRA_COPY.en;

  const roleLabels: Record<WardenRole | 'admin', string> = {
    ribocuvar: c.warden.roleWarden,
    predsednik_udruzenja: c.warden.rolePresident,
    admin: wCopy.adminRoleLabel,
  };

  // User filter dropdowns + manual sector entry: River & Revir
  const [filterRiver, setFilterRiver] = useState<string>('');
  const [filterSector, setFilterSector] = useState<string>('');
  const [filterManualSector, setFilterManualSector] = useState<string>('');

  // Lightbox modal state
  const [lightboxItem, setLightboxItem] = useState<GalleryCardItem | null>(null);

  // Direct message modal state
  const [msgTarget, setMsgTarget] = useState<MessageTarget | null>(null);
  const [msgText, setMsgText] = useState('');
  const [msgContact, setMsgContact] = useState('');
  const [msgPhotoDataUrl, setMsgPhotoDataUrl] = useState<string | undefined>(undefined);
  const [msgPhotoBusy, setMsgPhotoBusy] = useState(false);
  const [msgSelectedParticipantId, setMsgSelectedParticipantId] = useState<string>('');
  const [msgSending, setMsgSending] = useState(false);
  const [msgError, setMsgError] = useState<string | null>(null);

  const matchedActiveCatalog = findCatalogEntry(activeRiver);
  const initialFormRiver = matchedActiveCatalog
    ? matchedActiveCatalog.river
    : WARDEN_RIVER_CATALOG[0].river;

  // Warden / Association President registration form state
  const [isEditingRegistration, setIsEditingRegistration] = useState(false);
  const [regRole, setRegRole] = useState<WardenRole>('ribocuvar');
  const [regFullName, setRegFullName] = useState('');
  const [regAssocId, setRegAssocId] = useState('');
  const [regServiceName, setRegServiceName] = useState('');
  const [regSelectedRiver, setRegSelectedRiver] = useState<string>(initialFormRiver);
  const [regCustomRiver, setRegCustomRiver] = useState('');
  const [regSelectedSector, setRegSelectedSector] = useState<string>(
    findCatalogEntry(initialFormRiver)?.revirs[0] || ''
  );
  const [regCustomSector, setRegCustomSector] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regBadgeNumber, setRegBadgeNumber] = useState('');
  const [regPhotoDataUrl, setRegPhotoDataUrl] = useState<string | undefined>(undefined);
  const [regBadgePhotoDataUrl, setRegBadgePhotoDataUrl] = useState<string | undefined>(undefined);
  const [regLegalAccepted, setRegLegalAccepted] = useState(false);
  const [regPhotoBusy, setRegPhotoBusy] = useState(false);
  const [regError, setRegError] = useState<string | null>(null);
  const [regSaving, setRegSaving] = useState(false);
  const [regJustSubmitted, setRegJustSubmitted] = useState(false);

  // Publish Daily Report form state (only for approved wardens / association presidents / admin)
  const [wWardenName, setWWardenName] = useState('');
  const [wService, setWService] = useState('');
  const [wSelectedRiver, setWSelectedRiver] = useState<string>(initialFormRiver);
  const [wCustomRiver, setWCustomRiver] = useState('');
  const [wSelectedSector, setWSelectedSector] = useState<string>(
    findCatalogEntry(initialFormRiver)?.revirs[0] || ''
  );
  const [wCustomSector, setWCustomSector] = useState('');
  const [wWaterCond, setWWaterCond] = useState(t.reports.waterStates[1] || t.reports.waterStates[0]);
  const [wStatus, setWStatus] = useState<WardenPatrolStatus>('redovna');
  const [wMessage, setWMessage] = useState('');
  const [wPhotos, setWPhotos] = useState<string[]>([]);
  const [wPhotoBusy, setWPhotoBusy] = useState(false);
  const [wFormError, setWFormError] = useState<string | null>(null);
  const [wSaving, setWSaving] = useState(false);

  useEffect(() => {
    setWWaterCond(t.reports.waterStates[1] || t.reports.waterStates[0]);
  }, [t]);

  // Available rivers for both filter & forms
  const allRiverOptions = useMemo(() => {
    const list: string[] = WARDEN_RIVER_CATALOG.map((e) => e.river);
    for (const rep of wardenReports) {
      if (rep.river.trim() && !list.some((r) => riversMatch(r, rep.river))) {
        list.push(rep.river.trim());
      }
    }
    return list;
  }, [wardenReports]);

  // Dynamic revir options for user filter dropdown based on selected river
  const filterSectorOptions = useMemo(() => {
    const sectors = new Set<string>();
    if (filterRiver) {
      const cat = findCatalogEntry(filterRiver);
      if (cat) {
        cat.revirs.forEach((s) => sectors.add(s));
      }
      wardenReports.forEach((rep) => {
        if (riversMatch(rep.river, filterRiver) && rep.sector.trim()) {
          sectors.add(rep.sector.trim());
        }
      });
    } else {
      WARDEN_RIVER_CATALOG.forEach((cat) => cat.revirs.forEach((s) => sectors.add(s)));
      wardenReports.forEach((rep) => {
        if (rep.sector.trim()) sectors.add(rep.sector.trim());
      });
    }
    return Array.from(sectors);
  }, [filterRiver, wardenReports]);

  // Dynamic revir options for registration form
  const regSectorOptions = useMemo(() => {
    if (regSelectedRiver === CUSTOM_OPTION) return [];
    const cat = findCatalogEntry(regSelectedRiver);
    const list = new Set<string>(cat ? cat.revirs : []);
    wardenReports.forEach((rep) => {
      if (riversMatch(rep.river, regSelectedRiver) && rep.sector.trim()) {
        list.add(rep.sector.trim());
      }
    });
    return Array.from(list);
  }, [regSelectedRiver, wardenReports]);

  // Dynamic revir options for daily report form
  const formSectorOptions = useMemo(() => {
    if (wSelectedRiver === CUSTOM_OPTION) return [];
    const cat = findCatalogEntry(wSelectedRiver);
    const list = new Set<string>(cat ? cat.revirs : []);
    wardenReports.forEach((rep) => {
      if (riversMatch(rep.river, wSelectedRiver) && rep.sector.trim()) {
        list.add(rep.sector.trim());
      }
    });
    return Array.from(list);
  }, [wSelectedRiver, wardenReports]);

  useEffect(() => {
    if (regSelectedRiver === CUSTOM_OPTION) {
      setRegSelectedSector(CUSTOM_OPTION);
      return;
    }
    const cat = findCatalogEntry(regSelectedRiver);
    if (cat && cat.revirs.length > 0) {
      setRegSelectedSector((prev) =>
        prev && prev !== CUSTOM_OPTION && cat.revirs.includes(prev) ? prev : cat.revirs[0]
      );
    } else {
      setRegSelectedSector(CUSTOM_OPTION);
    }
  }, [regSelectedRiver]);

  useEffect(() => {
    if (wSelectedRiver === CUSTOM_OPTION) {
      setWSelectedSector(CUSTOM_OPTION);
      return;
    }
    const cat = findCatalogEntry(wSelectedRiver);
    if (cat && cat.revirs.length > 0) {
      setWSelectedSector((prev) =>
        prev && prev !== CUSTOM_OPTION && cat.revirs.includes(prev) ? prev : cat.revirs[0]
      );
    } else {
      setWSelectedSector(CUSTOM_OPTION);
    }
  }, [wSelectedRiver]);

  // Subscribe to real-time messages when message modal is open
  useEffect(() => {
    if (!msgTarget) return;
    const unsub = onSubscribeMessages(msgTarget.wardenId);
    return () => {
      if (typeof unsub === 'function') unsub();
    };
  }, [msgTarget, onSubscribeMessages]);

  // Sync registration fields if profile exists
  useEffect(() => {
    if (!wardenProfile) return;
    setRegRole(wardenProfile.role);
    setRegFullName(wardenProfile.fullName);
    setRegServiceName(wardenProfile.serviceOrAssocName);
    setRegAssocId(wardenProfile.assocId || '');
    setRegPhone(wardenProfile.phone);
    setRegBadgeNumber(wardenProfile.badgeNumber || '');
    setRegPhotoDataUrl(wardenProfile.photoDataUrl || undefined);
    setRegBadgePhotoDataUrl(wardenProfile.badgePhotoDataUrl || undefined);
    setRegLegalAccepted(Boolean(wardenProfile.legalDeclarationAccepted));

    const catRiv = allRiverOptions.find((r) => riversMatch(r, wardenProfile.river));
    if (catRiv) {
      setRegSelectedRiver(catRiv);
      const cat = findCatalogEntry(catRiv);
      if (cat && cat.revirs.includes(wardenProfile.sector)) {
        setRegSelectedSector(wardenProfile.sector);
      } else {
        setRegSelectedSector(CUSTOM_OPTION);
        setRegCustomSector(wardenProfile.sector);
      }
    } else {
      setRegSelectedRiver(CUSTOM_OPTION);
      setRegCustomRiver(wardenProfile.river);
      setRegSelectedSector(CUSTOM_OPTION);
      setRegCustomSector(wardenProfile.sector);
    }

    if (wardenProfile.approvalStatus === 'approved') {
      setWWardenName((prev) => prev || wardenProfile.fullName);
      setWService((prev) => prev || wardenProfile.serviceOrAssocName);
      if (catRiv) {
        setWSelectedRiver(catRiv);
        const cat = findCatalogEntry(catRiv);
        if (cat && cat.revirs.includes(wardenProfile.sector)) {
          setWSelectedSector(wardenProfile.sector);
        } else {
          setWSelectedSector(CUSTOM_OPTION);
          setWCustomSector(wardenProfile.sector);
        }
      } else {
        setWSelectedRiver(CUSTOM_OPTION);
        setWCustomRiver(wardenProfile.river);
        setWSelectedSector(CUSTOM_OPTION);
        setWCustomSector(wardenProfile.sector);
      }
    }
  }, [wardenProfile, allRiverOptions]);

  const activeSectorQuery =
    filterSector === CUSTOM_OPTION ? filterManualSector.trim() : filterSector || filterManualSector.trim();

  const filteredDirectory = useMemo(() => {
    return wardenDirectory.filter((entry) => {
      if (filterRiver && !riversMatch(entry.river, filterRiver)) return false;
      if (activeSectorQuery) {
        const secNorm = activeSectorQuery.toLowerCase();
        if (!entry.sector.trim().toLowerCase().includes(secNorm)) return false;
      }
      return true;
    });
  }, [wardenDirectory, filterRiver, activeSectorQuery]);

  const filteredReports = useMemo(() => {
    return wardenReports.filter((rep) => {
      if (filterRiver && !riversMatch(rep.river, filterRiver)) return false;
      if (activeSectorQuery) {
        const secNorm = activeSectorQuery.toLowerCase();
        if (!rep.sector.trim().toLowerCase().includes(secNorm)) return false;
      }
      return true;
    });
  }, [wardenReports, filterRiver, activeSectorQuery]);

  const galleryItems = useMemo(() => {
    const items: GalleryCardItem[] = [];
    for (const rep of filteredReports) {
      if (rep.photos && rep.photos.length > 0) {
        rep.photos.forEach((photoUrl, idx) => {
          items.push({
            id: `${rep.id}_img_${idx}`,
            imageUrl: photoUrl,
            river: rep.river,
            sector: rep.sector,
            wardenName: rep.wardenName || rep.serviceName,
            serviceName: rep.serviceName,
            dateLabel: rep.reportDate || rep.createdAtLabel || '',
            caption: rep.message,
            isUserUpload: true,
          });
        });
      }
    }

    for (const sample of BUILTIN_WARDEN_GALLERY) {
      if (filterRiver && !riversMatch(sample.river, filterRiver)) continue;
      if (activeSectorQuery && !sample.sector.toLowerCase().includes(activeSectorQuery.toLowerCase())) {
        continue;
      }
      items.push({
        id: sample.id,
        imageUrl: sample.imageUrl,
        river: sample.river,
        sector: sample.sector,
        wardenName: sample.wardenName,
        serviceName: sample.serviceName,
        dateLabel: sample.dateLabel,
        caption: sample.title,
        isUserUpload: false,
      });
    }

    return items;
  }, [filteredReports, filterRiver, activeSectorQuery]);

  const memberAssocs = useMemo(() => {
    const ids = new Set(memberships.map((m) => m.assocId));
    const mine = associations.filter((a) => ids.has(a.id));
    return mine.length > 0 ? mine : associations;
  }, [associations, memberships]);

  const canPublishReport = Boolean(
    isPresentationMode || (isSignedIn && (isAdmin || wardenProfile?.approvalStatus === 'approved'))
  );

  const handleRiverFilterChange = (nextRiver: string) => {
    setFilterRiver(nextRiver);
    setFilterSector('');
  };

  const handleSelectActiveRiverFilter = () => {
    const cat = findCatalogEntry(activeRiver);
    setFilterRiver(cat ? cat.river : activeRiver);
    setFilterSector('');
    setFilterManualSector('');
  };

  const handleRegSinglePhotoUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    kind: 'portrait' | 'badge'
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setRegError(null);
    setRegPhotoBusy(true);
    try {
      let dataUrl = await compressImageFile(file, 640, 0.72);
      if (dataUrl.length > 245000) {
        dataUrl = await compressImageFile(file, 480, 0.55);
      }
      if (dataUrl.length > 250000) {
        setRegError(wCopy.errPhotoBig);
      } else if (kind === 'portrait') {
        setRegPhotoDataUrl(dataUrl);
      } else {
        setRegBadgePhotoDataUrl(dataUrl);
      }
    } catch {
      setRegError(wCopy.errPhotoLoad);
    } finally {
      setRegPhotoBusy(false);
      e.target.value = '';
    }
  };

  const wardenRejectedCooldownActive = useMemo(() => {
    if (!wardenProfile || wardenProfile.approvalStatus !== 'rejected') return false;
    const rawIso = wardenProfile.updatedAtIso || wardenProfile.createdAtIso;
    const ts = rawIso ? Date.parse(rawIso) : 0;
    return ts > 0 && Date.now() - ts < 7 * 24 * 60 * 60 * 1000;
  }, [wardenProfile]);

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegError(null);
    setRegJustSubmitted(false);

    if (wardenProfile?.approvalStatus === 'suspended') {
      setRegError(
        lang === 'sr'
          ? 'Tvoj profil ribočuvara je suspendovan od strane administratora. Izmene i ponovna prijava nisu dozvoljene.'
          : 'Your warden profile is suspended by an administrator.'
      );
      return;
    }
    if (wardenRejectedCooldownActive) {
      setRegError(
        lang === 'sr'
          ? 'Prethodna prijava je odbijena. Zaštita od spama zahteva čekanje od 7 dana pre ponovne izmene.'
          : 'Previous registration was rejected. Anti-spam cooldown requires waiting 7 days.'
      );
      return;
    }
    if (!regLegalAccepted) {
      setRegError(
        lang === 'sr'
          ? 'Obavezno je prihvatiti pravnu izjavu ribočuvara pre slanja registracije.'
          : 'You must accept the warden legal declaration before submitting.'
      );
      return;
    }

    const resolvedRiver =
      regSelectedRiver === CUSTOM_OPTION ? regCustomRiver.trim() : regSelectedRiver.trim();
    const resolvedSector =
      regSelectedSector === CUSTOM_OPTION ? regCustomSector.trim() : regSelectedSector.trim();

    if (regFullName.trim().length < 2) {
      setRegError(wCopy.errFullName);
      return;
    }
    if (regServiceName.trim().length < 2) {
      setRegError(wCopy.errService);
      return;
    }
    if (!resolvedRiver || !resolvedSector) {
      setRegError(wCopy.errRiverSector);
      return;
    }
    if (regPhone.trim().length < 3) {
      setRegError(wCopy.errPhone);
      return;
    }

    setRegSaving(true);
    try {
      await onRegisterWardenProfile({
        role: regRole,
        fullName: regFullName.trim().slice(0, 80),
        serviceOrAssocName: regServiceName.trim().slice(0, 100),
        assocId: regRole === 'predsednik_udruzenja' && regAssocId ? regAssocId : undefined,
        river: resolvedRiver.slice(0, 80),
        sector: resolvedSector.slice(0, 100),
        phone: regPhone.trim().slice(0, 40),
        badgeNumber: regBadgeNumber.trim() ? regBadgeNumber.trim().slice(0, 40) : undefined,
        photoDataUrl: regPhotoDataUrl || undefined,
        badgePhotoDataUrl: regBadgePhotoDataUrl || undefined,
        legalDeclarationAccepted: true,
      });
      setRegJustSubmitted(true);
      setIsEditingRegistration(false);
    } catch (err) {
      setRegError(err instanceof Error ? err.message : wCopy.errRegSave);
    } finally {
      setRegSaving(false);
    }
  };

  const handleAddGalleryPhotos = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files;
    if (!fileList || fileList.length === 0) return;
    setWFormError(null);
    setWPhotoBusy(true);
    try {
      const remainingSlots = Math.max(0, 3 - wPhotos.length);
      const pickedFiles = Array.from(fileList).slice(0, remainingSlots);
      const compressed: string[] = [];
      for (const file of pickedFiles) {
        let dataUrl = await compressImageFile(file, 720, 0.7);
        if (dataUrl.length > 245000) {
          dataUrl = await compressImageFile(file, 520, 0.55);
        }
        if (dataUrl.length <= 250000) {
          compressed.push(dataUrl);
        }
      }
      if (compressed.length === 0) {
        setWFormError(wCopy.errPhotoBig);
      } else {
        setWPhotos((prev) => [...prev, ...compressed].slice(0, 3));
      }
    } catch {
      setWFormError(wCopy.errPhotoLoad);
    } finally {
      setWPhotoBusy(false);
      e.target.value = '';
    }
  };

  const handleRemovePhoto = (index: number) => {
    setWPhotos((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setWFormError(null);

    if (!canPublishReport) {
      setWFormError(wCopy.errNotApproved);
      return;
    }

    const resolvedRiver =
      wSelectedRiver === CUSTOM_OPTION ? wCustomRiver.trim() : wSelectedRiver.trim();
    const resolvedSector =
      wSelectedSector === CUSTOM_OPTION ? wCustomSector.trim() : wSelectedSector.trim();

    if (
      !wWardenName.trim() ||
      !wService.trim() ||
      !resolvedRiver ||
      !resolvedSector ||
      !wMessage.trim()
    ) {
      setWFormError(wCopy.errReportFields);
      return;
    }

    setWSaving(true);
    try {
      await onAddWardenReport({
        authorRole: isAdmin ? 'admin' : wardenProfile?.role,
        wardenName: wWardenName.trim().slice(0, 80),
        serviceName: wService.trim().slice(0, 100),
        river: resolvedRiver.slice(0, 80),
        sector: resolvedSector.slice(0, 100),
        waterCondition: wWaterCond.slice(0, 60),
        patrolStatus: wStatus,
        message: wMessage.trim().slice(0, 360),
        photos: wPhotos.length > 0 ? wPhotos.slice(0, 3) : undefined,
        wardenPhotoUrl: wardenProfile?.photoDataUrl || undefined,
        badgePhotoUrl: wardenProfile?.badgePhotoDataUrl || undefined,
        badgeNumber: wardenProfile?.badgeNumber || undefined,
        reportDate: new Date().toISOString().slice(0, 10),
      });
      setWMessage('');
      setWPhotos([]);
      setFilterRiver(resolvedRiver);
      setFilterSector('');
      setFilterManualSector(resolvedSector);
    } catch (err) {
      setWFormError(err instanceof Error ? err.message : wCopy.errReportSave);
    } finally {
      setWSaving(false);
    }
  };

  const handleOpenMessageModal = (target: MessageTarget) => {
    setMsgTarget(target);
    setMsgText('');
    setMsgPhotoDataUrl(undefined);
    setMsgSelectedParticipantId('');
    setMsgError(null);
  };

  const handleMsgPhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setMsgError(null);
    setMsgPhotoBusy(true);
    try {
      let dataUrl = await compressImageFile(file, 640, 0.72);
      if (dataUrl.length > 245000) {
        dataUrl = await compressImageFile(file, 480, 0.55);
      }
      if (dataUrl.length > 250000) {
        setMsgError(wCopy.errPhotoBig);
      } else {
        setMsgPhotoDataUrl(dataUrl);
      }
    } catch {
      setMsgError(wCopy.errPhotoLoad);
    } finally {
      setMsgPhotoBusy(false);
      e.target.value = '';
    }
  };

  const activeWardenMessages = useMemo(() => {
    if (!msgTarget) return [];
    return messagesByWarden[msgTarget.wardenId] || [];
  }, [msgTarget, messagesByWarden]);

  const isTargetWardenOwner = Boolean(
    msgTarget && currentUserId && currentUserId === msgTarget.wardenId
  );

  const participantOptions = useMemo(() => {
    if (!msgTarget || !isTargetWardenOwner) return [];
    const seen = new Map<string, string>();
    for (const msg of activeWardenMessages) {
      if (msg.participantId && !seen.has(msg.participantId)) {
        const label =
          msg.senderId !== msgTarget.wardenId
            ? msg.senderName
            : seen.get(msg.participantId) || msg.participantId;
        seen.set(msg.participantId, label);
      }
    }
    return Array.from(seen.entries()).map(([id, name]) => ({ id, name }));
  }, [activeWardenMessages, isTargetWardenOwner, msgTarget]);

  const effectiveParticipantId = useMemo(() => {
    if (!isTargetWardenOwner) return currentUserId || 'guest';
    if (msgSelectedParticipantId) return msgSelectedParticipantId;
    return participantOptions[0]?.id || '';
  }, [isTargetWardenOwner, currentUserId, msgSelectedParticipantId, participantOptions]);

  const visibleThreadMessages = useMemo(() => {
    if (!isTargetWardenOwner) return activeWardenMessages;
    if (!effectiveParticipantId) return activeWardenMessages;
    return activeWardenMessages.filter((m) => m.participantId === effectiveParticipantId);
  }, [activeWardenMessages, isTargetWardenOwner, effectiveParticipantId]);

  const handleSendDirectMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!msgTarget) return;
    if (!msgText.trim() && !msgPhotoDataUrl) return;
    setMsgError(null);
    setMsgSending(true);
    try {
      await onSendMessage(msgTarget.wardenId, {
        message: msgText.trim(),
        senderContact: msgContact.trim() || undefined,
        photoDataUrl: msgPhotoDataUrl || undefined,
        participantId: isTargetWardenOwner ? effectiveParticipantId || undefined : undefined,
      });
      setMsgText('');
      setMsgPhotoDataUrl(undefined);
    } catch (err) {
      setMsgError(err instanceof Error ? err.message : wCopy.msgErrSend);
    } finally {
      setMsgSending(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#141E19]">{c.warden.title}</h1>
          <p className="text-sm text-[#47554E]">{wCopy.headerSubtitle}</p>
        </div>

        <button
          type="button"
          onClick={onToggleMuteWardenAlerts}
          className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border px-3.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
            muteWardenAlerts
              ? 'border-[#DDE3DA] bg-white text-[#5C6B63]'
              : 'border-[#DC2626]/35 bg-[#FEF2F2] text-[#991B1B]'
          }`}
        >
          {muteWardenAlerts ? (
            <BellOff className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <BellRing className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          {c.notifications.wardenReports}
        </button>
      </section>

      {/* Poaching review queue for wardens + redirect to Mape for reporting */}
      {onSubmitPoachingReport && onMarkPoachingReviewed && onDeletePoachingReport && (
        <PoachingReportPanel
          activeRiver={activeRiver}
          currentUserId={currentUserId}
          isSignedIn={isSignedIn}
          canReviewReports={Boolean(isAdmin || isPresentationMode || wardenProfile?.approvalStatus === 'approved')}
          onSignIn={onSignIn}
          reports={poachingReports}
          onSubmitReport={onSubmitPoachingReport}
          onMarkReviewed={onMarkPoachingReviewed}
          onDeleteReport={onDeletePoachingReport}
          allowSubmit={false}
          onGoToMapPoaching={onGoToMapPoaching}
        />
      )}

      {/* Private Warden Patrol Statistics Dashboard — visible to approved warden/president AND authorized deputy */}
      {isSignedIn &&
        onAddWardenPatrolLog &&
        onDeleteWardenPatrolLog &&
        ((wardenProfile && wardenProfile.approvalStatus === 'approved') ||
          delegatedWardenProfiles.length > 0) && (() => {
          const availableProfiles: WardenProfile[] = [
            ...(wardenProfile && wardenProfile.approvalStatus === 'approved' ? [wardenProfile] : []),
            ...delegatedWardenProfiles.filter((dp) => dp.ownerId !== wardenProfile?.ownerId),
          ];
          const activeStatsProfile =
            availableProfiles.find((p) => p.ownerId === selectedStatsWardenUid) ||
            availableProfiles[0];
          if (!activeStatsProfile) return null;
          return (
            <div className="space-y-4">
              {availableProfiles.length > 1 && onSelectStatsWardenUid && (
                <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-[#DDE3DA] bg-white px-4 py-3 text-xs">
                  <span className="font-bold text-[#141E19]">Aktivni nalog za evidenciju patrola:</span>
                  {availableProfiles.map((p) => (
                    <button
                      key={p.ownerId}
                      type="button"
                      onClick={() => onSelectStatsWardenUid(p.ownerId)}
                      className={`min-h-[34px] rounded-xl border px-3 text-xs font-semibold ${
                        activeStatsProfile.ownerId === p.ownerId
                          ? 'border-[#134E3A] bg-[#134E3A] text-white'
                          : 'border-[#DDE3DA] bg-[#F7F8F5] text-[#141E19]'
                      }`}
                    >
                      {p.fullName} {p.ownerId === currentUserId ? '(Moj profil)' : '(Opunomoćeni zamenik)'}
                    </button>
                  ))}
                </div>
              )}
              <WardenStatsPanel
                wardenProfile={activeStatsProfile}
                logs={wardenPatrolLogs}
                onAddLog={onAddWardenPatrolLog}
                onDeleteLog={onDeleteWardenPatrolLog}
              />
              {wardenProfile &&
                wardenProfile.approvalStatus === 'approved' &&
                currentUserId &&
                wardenProfile.ownerId === currentUserId &&
                onUpdateWardenDelegates && (
                  <DelegatesManagerPanel
                    entityLabel={`${wardenProfile.fullName} (${wardenProfile.serviceOrAssocName})`}
                    ownerUid={currentUserId}
                    delegates={wardenProfile.delegates || []}
                    availablePermissions={[
                      { id: 'patrols', label: 'Uvid i upis patrolne statistike' },
                      { id: 'board', label: 'Objava terenskih izveštaja' },
                    ]}
                    candidates={wardenDirectory
                      .filter((w) => w.ownerId && w.ownerId !== currentUserId)
                      .map((w) => ({
                        uid: w.ownerId,
                        displayName: w.fullName,
                        subtitle: `${w.serviceOrAssocName} · ${w.river} (${w.sector})`,
                      }))}
                    allowManualUid
                    onSaveDelegates={onUpdateWardenDelegates}
                  />
                )}
            </div>
          );
        })()}

      {/* River & Revir Selector (Dropdown + Manual Sector Entry) */}
      <section className="rounded-2xl border border-[#DDE3DA] bg-white p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-[#991B1B]" aria-hidden="true" />
            <h2 className="font-display text-sm font-bold text-[#141E19]">
              {wCopy.searchHeading}
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleSelectActiveRiverFilter}
              className="min-h-[38px] rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs font-semibold text-[#134E3A] hover:bg-[#EEF2EC] whitespace-nowrap"
            >
              {wCopy.myRiverBtn} ({activeRiver})
            </button>
            {(filterRiver || filterSector || filterManualSector) && (
              <button
                type="button"
                onClick={() => {
                  setFilterRiver('');
                  setFilterSector('');
                  setFilterManualSector('');
                }}
                className="min-h-[38px] rounded-xl border border-[#DDE3DA] bg-white px-3 text-xs font-semibold text-[#47554E] hover:bg-[#F7F8F5] whitespace-nowrap"
              >
                {wCopy.showAllRiversBtn}
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div>
            <label htmlFor="wf-river" className="block text-xs font-semibold text-[#47554E]">
              {wCopy.step1River}
            </label>
            <select
              id="wf-river"
              value={filterRiver}
              onChange={(e) => handleRiverFilterChange(e.target.value)}
              className="mt-1 min-h-[44px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3.5 text-sm font-medium text-[#141E19]"
            >
              <option value="">{wCopy.allRiversOpt}</option>
              {allRiverOptions.map((riv) => (
                <option key={riv} value={riv}>
                  {riv}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="wf-sector" className="block text-xs font-semibold text-[#47554E]">
              {wCopy.step2Sector}
            </label>
            <select
              id="wf-sector"
              value={filterSector}
              onChange={(e) => {
                const val = e.target.value;
                setFilterSector(val);
                if (val !== CUSTOM_OPTION) setFilterManualSector('');
              }}
              className="mt-1 min-h-[44px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3.5 text-sm font-medium text-[#141E19]"
            >
              <option value="">
                {filterRiver ? `${wCopy.allSectorsOf} (${filterRiver})` : wCopy.allSectorsOpt}
              </option>
              {filterSectorOptions.map((sec) => (
                <option key={sec} value={sec}>
                  {sec}
                </option>
              ))}
              <option value={CUSTOM_OPTION}>{wCopy.manualSectorOpt}</option>
            </select>
          </div>

          <div>
            <label htmlFor="wf-manual-sector" className="block text-xs font-semibold text-[#47554E]">
              {wCopy.step3Manual}
            </label>
            <input
              id="wf-manual-sector"
              type="text"
              maxLength={100}
              value={filterManualSector}
              onChange={(e) => {
                setFilterManualSector(e.target.value);
                if (e.target.value.trim()) {
                  setFilterSector(CUSTOM_OPTION);
                } else if (filterSector === CUSTOM_OPTION) {
                  setFilterSector('');
                }
              }}
              placeholder={wCopy.manualSectorPh}
              className="mt-1 min-h-[44px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3.5 text-sm text-[#141E19] focus:border-[#134E3A] focus:bg-white focus:outline-none"
            />
          </div>
        </div>
      </section>

      {muteWardenAlerts ? (
        <div className="rounded-2xl border border-[#DDE3DA] bg-white p-5 text-sm text-[#5C6B63]">
          {c.warden.mutedNotice}
        </div>
      ) : (
        <div className="space-y-6">
          {/* Warden Patrol & Sector Photo Gallery */}
          <section className="rounded-2xl border border-[#DDE3DA] bg-white p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <ImageIcon className="h-5 w-5 text-[#134E3A]" aria-hidden="true" />
                <div>
                  <h2 className="font-display text-lg font-bold text-[#141E19]">
                    {wCopy.galleryTitle}
                  </h2>
                  <p className="text-xs text-[#5C6B63]">
                    {wCopy.gallerySubtitle} ({galleryItems.length})
                  </p>
                </div>
              </div>
              {(filterRiver || activeSectorQuery) && (
                <span className="text-xs font-semibold text-[#134E3A]">
                  {filterRiver || wCopy.allRiversOpt}
                  {activeSectorQuery ? ` · ${activeSectorQuery}` : ''}
                </span>
              )}
            </div>

            {galleryItems.length === 0 ? (
              <p className="rounded-xl border border-dashed border-[#DDE3DA] bg-[#F7F8F5] p-5 text-sm text-[#5C6B63]">
                {wCopy.galleryEmpty}
              </p>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {galleryItems.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setLightboxItem(item)}
                    className="group overflow-hidden rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] text-left transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-[#134E3A]"
                  >
                    <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#EEF2EC]">
                      <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 text-[#5C6B63]">
                        <Camera className="h-6 w-6 opacity-40" aria-hidden="true" />
                      </div>
                      <img
                        src={item.imageUrl}
                        alt={`${item.river} - ${item.sector}`}
                        referrerPolicy="no-referrer"
                        className="relative z-10 h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
                      />
                    </div>
                    <div className="p-3 space-y-1">
                      <p className="text-xs font-bold text-[#134E3A] truncate">
                        {item.river} · {item.sector}
                      </p>
                      <p className="text-xs font-semibold text-[#141E19] truncate">
                        {item.wardenName}
                      </p>
                      <p className="text-[11px] text-[#5C6B63] line-clamp-2">{item.caption}</p>
                      {item.dateLabel && (
                        <p className="font-mono text-[11px] text-[#5C6B63] tabular-nums">
                          {item.dateLabel}
                        </p>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </section>

          {/* Approved Wardens Directory (with Photo, Badge & Direct Message/Photo button) */}
          <section className="rounded-2xl border border-[#DDE3DA] bg-white p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Users className="h-5 w-5 text-[#134E3A]" aria-hidden="true" />
                <div>
                  <h2 className="font-display text-lg font-bold text-[#141E19]">
                    {wCopy.directoryTitle} ({filteredDirectory.length})
                  </h2>
                  <p className="text-xs text-[#5C6B63]">{wCopy.directorySubtitle}</p>
                </div>
              </div>
            </div>

            {filteredDirectory.length === 0 ? (
              <p className="rounded-xl border border-dashed border-[#DDE3DA] bg-[#F7F8F5] p-4 text-xs text-[#5C6B63]">
                {wCopy.directoryEmpty}
              </p>
            ) : (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {filteredDirectory.map((entry) => (
                  <article
                    key={entry.id}
                    className="flex flex-col justify-between gap-3 rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] p-4"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-start gap-3">
                        {entry.photoDataUrl ? (
                          <button
                            type="button"
                            onClick={() =>
                              setLightboxItem({
                                id: `${entry.id}_portrait`,
                                imageUrl: entry.photoDataUrl!,
                                river: entry.river,
                                sector: entry.sector,
                                wardenName: entry.fullName,
                                serviceName: entry.serviceOrAssocName,
                                dateLabel: entry.badgeNumber
                                  ? `${wCopy.badgePrefix} ${entry.badgeNumber}`
                                  : '',
                                caption: `${roleLabels[entry.role]} · ${entry.serviceOrAssocName}`,
                                isUserUpload: true,
                              })
                            }
                            className="h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-[#DDE3DA] bg-white"
                          >
                            <img
                              src={entry.photoDataUrl}
                              alt={entry.fullName}
                              referrerPolicy="no-referrer"
                              className="h-full w-full object-cover"
                            />
                          </button>
                        ) : (
                          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#DDE3DA] bg-white text-[#134E3A]">
                            <UserCheck className="h-5 w-5" aria-hidden="true" />
                          </div>
                        )}

                        <div className="min-w-0 flex-1">
                          <p className="text-[11px] font-bold text-[#134E3A]">
                            {roleLabels[entry.role]}
                          </p>
                          <h3 className="font-display text-sm font-bold text-[#141E19] truncate">
                            {entry.fullName}
                          </h3>
                          <p className="text-xs text-[#47554E] truncate">
                            {entry.serviceOrAssocName}
                          </p>
                        </div>
                      </div>

                      <div className="space-y-1 text-xs text-[#47554E]">
                        <p className="font-medium text-[#141E19]">
                          {entry.river} · {entry.sector}
                        </p>
                        {(entry.badgeNumber || entry.badgePhotoDataUrl) && (
                          <div className="flex flex-wrap items-center gap-2 pt-0.5">
                            {entry.badgeNumber && (
                              <span className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-[#134E3A]">
                                <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
                                {wCopy.badgePrefix}: {entry.badgeNumber}
                              </span>
                            )}
                            {entry.badgePhotoDataUrl && (
                              <button
                                type="button"
                                onClick={() =>
                                  setLightboxItem({
                                    id: `${entry.id}_badge`,
                                    imageUrl: entry.badgePhotoDataUrl!,
                                    river: entry.river,
                                    sector: entry.sector,
                                    wardenName: entry.fullName,
                                    serviceName: entry.serviceOrAssocName,
                                    dateLabel: entry.badgeNumber || '',
                                    caption: wCopy.regBadgePhotoLabel,
                                    isUserUpload: true,
                                  })
                                }
                                className="inline-flex items-center gap-1.5 rounded-lg border border-[#DDE3DA] bg-white px-2 py-1 text-[11px] font-semibold text-[#134E3A] hover:bg-[#EEF2EC]"
                              >
                                <img
                                  src={entry.badgePhotoDataUrl}
                                  alt={wCopy.viewBadgeBtn}
                                  referrerPolicy="no-referrer"
                                  className="h-4 w-5 rounded object-cover"
                                />
                                {wCopy.viewBadgeBtn}
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        handleOpenMessageModal({
                          wardenId: entry.ownerId || entry.id,
                          fullName: entry.fullName,
                          serviceName: entry.serviceOrAssocName,
                          river: entry.river,
                          sector: entry.sector,
                          role: entry.role,
                          photoUrl: entry.photoDataUrl,
                          badgePhotoUrl: entry.badgePhotoDataUrl,
                          badgeNumber: entry.badgeNumber,
                        })
                      }
                      className="inline-flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-xl bg-[#134E3A] px-3 text-xs font-semibold text-white hover:bg-[#0F3F2F]"
                    >
                      <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                      {wCopy.sendMessageBtn}
                    </button>
                  </article>
                ))}
              </div>
            )}
          </section>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Reports Feed + Official River Warden Contacts */}
            <div className="space-y-6 lg:col-span-7">
              <section className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-display text-lg font-bold text-[#141E19]">
                    {wCopy.reportsTitle} ({filteredReports.length})
                  </h2>
                </div>

                {filteredReports.length === 0 ? (
                  <p className="rounded-2xl border border-dashed border-[#DDE3DA] bg-white p-6 text-sm text-[#5C6B63]">
                    {filterRiver || activeSectorQuery
                      ? `${wCopy.noReportsForFilter}: ${filterRiver || wCopy.allRiversOpt}${activeSectorQuery ? ` — ${activeSectorQuery}` : ''}.`
                      : c.warden.emptyState}
                  </p>
                ) : (
                  filteredReports.map((rep) => (
                    <article
                      key={rep.id}
                      className={`rounded-2xl border p-4 space-y-2.5 ${
                        rep.patrolStatus === 'upozorenje'
                          ? 'border-[#FCA5A5] bg-[#FEF2F2]'
                          : 'border-[#DDE3DA] bg-white'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-start gap-2.5 min-w-0">
                          {rep.wardenPhotoUrl && (
                            <button
                              type="button"
                              onClick={() =>
                                setLightboxItem({
                                  id: `${rep.id}_warden_avatar`,
                                  imageUrl: rep.wardenPhotoUrl!,
                                  river: rep.river,
                                  sector: rep.sector,
                                  wardenName: rep.wardenName || rep.serviceName,
                                  serviceName: rep.serviceName,
                                  dateLabel: rep.reportDate,
                                  caption: rep.serviceName,
                                  isUserUpload: true,
                                })
                              }
                              className="h-10 w-10 shrink-0 overflow-hidden rounded-xl border border-[#DDE3DA] bg-[#EEF2EC]"
                            >
                              <img
                                src={rep.wardenPhotoUrl}
                                alt={rep.wardenName || rep.serviceName}
                                referrerPolicy="no-referrer"
                                className="h-full w-full object-cover"
                              />
                            </button>
                          )}

                          <div className="min-w-0 space-y-0.5">
                            <p className="text-xs font-bold text-[#991B1B]">
                              {c.warden.statusLabels[rep.patrolStatus]} · {rep.river} ({rep.sector})
                            </p>
                            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#141E19]">
                              {rep.wardenName && (
                                <span className="inline-flex items-center gap-1 font-semibold">
                                  <UserCheck className="h-3.5 w-3.5 text-[#134E3A]" aria-hidden="true" />
                                  {rep.authorRole ? `${roleLabels[rep.authorRole]}: ` : `${c.warden.roleWarden}: `}
                                  {rep.wardenName}
                                </span>
                              )}
                              <span className="text-[#5C6B63]">
                                {rep.wardenName ? '· ' : ''}
                                {rep.serviceName} · {rep.waterCondition} ·{' '}
                                <span className="font-mono tabular-nums">{rep.reportDate}</span>
                              </span>
                            </div>
                          </div>
                        </div>

                        {(isAdmin ||
                          (currentUserId && currentUserId === rep.authorId)) && (
                          <button
                            type="button"
                            onClick={() => onDeleteWardenReport(rep.id)}
                            aria-label={`${rep.wardenName || rep.serviceName}`}
                            className="inline-flex min-h-[40px] min-w-[40px] shrink-0 items-center justify-center rounded-xl text-[#5C6B63] hover:bg-[#FEE2E2] hover:text-[#991B1B]"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        )}
                      </div>

                      <p className="text-sm leading-relaxed text-[#141E19]">{rep.message}</p>

                      {rep.photos && rep.photos.length > 0 && (
                        <div className="grid grid-cols-3 gap-2 pt-1">
                          {rep.photos.map((photoUrl, idx) => (
                            <button
                              key={`${rep.id}_thumb_${idx}`}
                              type="button"
                              onClick={() =>
                                setLightboxItem({
                                  id: `${rep.id}_thumb_${idx}`,
                                  imageUrl: photoUrl,
                                  river: rep.river,
                                  sector: rep.sector,
                                  wardenName: rep.wardenName || rep.serviceName,
                                  serviceName: rep.serviceName,
                                  dateLabel: rep.reportDate,
                                  caption: rep.message,
                                  isUserUpload: true,
                                })
                              }
                              className="aspect-[4/3] overflow-hidden rounded-lg border border-[#DDE3DA] bg-[#EEF2EC]"
                            >
                              <img
                                src={photoUrl}
                                alt={`${rep.river} ${rep.sector} ${idx + 1}`}
                                referrerPolicy="no-referrer"
                                className="h-full w-full object-cover hover:opacity-90"
                              />
                            </button>
                          ))}
                        </div>
                      )}

                      {(rep.badgePhotoUrl || rep.badgeNumber || rep.authorId) && (
                        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#EEF2EC] pt-2.5">
                          <div className="flex flex-wrap items-center gap-2">
                            {rep.badgeNumber && (
                              <span className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-[#134E3A]">
                                <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
                                {wCopy.badgePrefix}: {rep.badgeNumber}
                              </span>
                            )}
                            {rep.badgePhotoUrl && (
                              <button
                                type="button"
                                onClick={() =>
                                  setLightboxItem({
                                    id: `${rep.id}_badge`,
                                    imageUrl: rep.badgePhotoUrl!,
                                    river: rep.river,
                                    sector: rep.sector,
                                    wardenName: rep.wardenName || rep.serviceName,
                                    serviceName: rep.serviceName,
                                    dateLabel: rep.badgeNumber || rep.reportDate,
                                    caption: wCopy.regBadgePhotoLabel,
                                    isUserUpload: true,
                                  })
                                }
                                className="inline-flex items-center gap-1.5 rounded-lg border border-[#DDE3DA] bg-[#F7F8F5] px-2 py-1 text-[11px] font-semibold text-[#134E3A] hover:bg-[#EEF2EC]"
                              >
                                <img
                                  src={rep.badgePhotoUrl}
                                  alt={wCopy.viewBadgeBtn}
                                  referrerPolicy="no-referrer"
                                  className="h-4 w-5 rounded object-cover"
                                />
                                {wCopy.viewBadgeBtn}
                              </button>
                            )}
                          </div>

                          {rep.authorId && (
                            <button
                              type="button"
                              onClick={() =>
                                handleOpenMessageModal({
                                  wardenId: rep.authorId,
                                  fullName: rep.wardenName || rep.serviceName,
                                  serviceName: rep.serviceName,
                                  river: rep.river,
                                  sector: rep.sector,
                                  role: rep.authorRole,
                                  photoUrl: rep.wardenPhotoUrl,
                                  badgePhotoUrl: rep.badgePhotoUrl,
                                  badgeNumber: rep.badgeNumber,
                                })
                              }
                              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-[#134E3A]/30 bg-[#EEF2EC] px-3 text-xs font-semibold text-[#134E3A] hover:bg-[#E1E9DF]"
                            >
                              <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                              {wCopy.sendMessageBtn}
                            </button>
                          )}
                        </div>
                      )}
                    </article>
                  ))
                )}
              </section>

            </div>

            {/* Right Column: Registration Center Redirect Card OR Daily Warden Report Form */}
            <div className="space-y-4 lg:col-span-5 self-start">
              {!isSignedIn ? (
                <section className="rounded-2xl border border-[#DDE3DA] bg-white p-5 space-y-3">
                  <div className="flex items-center gap-2">
                    <Lock className="h-5 w-5 text-[#991B1B]" aria-hidden="true" />
                    <h2 className="font-display text-base font-bold text-[#141E19]">
                      {c.warden.registerTitle}
                    </h2>
                  </div>
                  <p className="text-xs leading-relaxed text-[#47554E]">
                    {c.warden.onlyRegisteredNotice}
                  </p>
                  <div className="flex flex-col gap-2">
                    <button
                      type="button"
                      onClick={onSignIn}
                      className="min-h-[44px] w-full rounded-xl bg-[#134E3A] px-4 text-xs font-semibold text-white hover:bg-[#0F3F2F]"
                    >
                      {wCopy.signInCardBtn}
                    </button>
                    {onOpenWardenRegistration && (
                      <button
                        type="button"
                        onClick={onOpenWardenRegistration}
                        className="inline-flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-xl border border-[#991B1B]/35 bg-[#FEF2F2] px-4 text-xs font-bold text-[#991B1B] hover:bg-[#FEE2E2]"
                      >
                        <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                        Registracija ribočuvarske službe →
                      </button>
                    )}
                  </div>
                </section>
              ) : !canPublishReport ? (
                <section className="rounded-2xl border border-[#991B1B]/25 bg-white p-5 space-y-3.5">
                  <div className="flex items-start gap-2.5">
                    <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#991B1B]" aria-hidden="true" />
                    <div className="space-y-1">
                      <h2 className="font-display text-base font-bold text-[#141E19]">
                        Zvanična registracija ribočuvarske službe
                      </h2>
                      <p className="text-xs leading-relaxed text-[#47554E]">
                        Sve zvanične registracije (udruženja, savezi, komercijalni reviri i ribočuvarske službe) nalaze se na jednom mestu u Registracionom centru.
                      </p>
                    </div>
                  </div>

                  {wardenProfile && (
                    <div
                      className={`rounded-xl border p-3.5 text-xs space-y-1 ${
                        wardenProfile.approvalStatus === 'suspended'
                          ? 'border-[#374151] bg-[#F3F4F6] text-[#141E19]'
                          : wardenProfile.approvalStatus === 'rejected'
                            ? 'border-[#FCA5A5] bg-[#FEF2F2] text-[#991B1B]'
                            : 'border-[#B45309]/40 bg-[#FEF3C7]/60 text-[#78350F]'
                      }`}
                    >
                      <p className="font-bold">
                        {wardenProfile.approvalStatus === 'suspended'
                          ? 'Nalog ribočuvara je suspendovan'
                          : wardenProfile.approvalStatus === 'rejected'
                            ? wCopy.regRejectedHeading
                            : wCopy.regPendingHeading}
                      </p>
                      <p>
                        {wardenProfile.fullName} · {wardenProfile.serviceOrAssocName} ·{' '}
                        {wardenProfile.river} ({wardenProfile.sector})
                      </p>
                    </div>
                  )}

                  {onOpenWardenRegistration && (
                    <button
                      type="button"
                      onClick={onOpenWardenRegistration}
                      className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#991B1B] px-4 text-xs font-bold text-white hover:bg-[#7F1D1D]"
                    >
                      <UserCheck className="h-4 w-4" aria-hidden="true" />
                      {wardenProfile
                        ? 'Otvori i izmeni registraciju u Registracionom centru →'
                        : 'Registruj ribočuvarsku službu →'}
                    </button>
                  )}
                </section>
              ) : (
                /* Approved Warden / Club President / Admin Daily Report Form */
                <form
                  onSubmit={handleSubmit}
                  className="space-y-3.5 rounded-2xl border border-[#DDE3DA] bg-white p-5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <ShieldAlert className="h-5 w-5 text-[#DC2626]" aria-hidden="true" />
                      <h2 className="font-display text-lg font-bold text-[#141E19]">
                        {c.warden.formTitle}
                      </h2>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 rounded-xl border border-[#134E3A]/25 bg-[#ECFDF5] px-3 py-2 text-xs text-[#065F46]">
                    <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>
                      <strong>
                        {isAdmin
                          ? wCopy.adminRoleLabel
                          : wardenProfile
                            ? `${wCopy.approvedPrefix} ${roleLabels[wardenProfile.role]}`
                            : ''}
                      </strong>
                      {wardenProfile
                        ? ` · ${wardenProfile.river} (${wardenProfile.sector})`
                        : ''}
                    </span>
                  </div>

                  {wFormError && (
                    <p className="rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] px-3.5 py-2.5 text-xs font-semibold text-[#991B1B]">
                      {wFormError}
                    </p>
                  )}

                  <div>
                    <label
                      htmlFor="wv-warden-name"
                      className="block text-xs font-semibold text-[#47554E]"
                    >
                      {c.warden.wardenNameInputLabel} *
                    </label>
                    <input
                      id="wv-warden-name"
                      type="text"
                      required
                      maxLength={80}
                      value={wWardenName}
                      onChange={(e) => setWWardenName(e.target.value)}
                      placeholder={c.warden.fullNamePlaceholder}
                      className="mt-1 min-h-[44px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3.5 text-sm text-[#141E19]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="wv-service"
                      className="block text-xs font-semibold text-[#47554E]"
                    >
                      {c.warden.serviceNameLabel} *
                    </label>
                    <input
                      id="wv-service"
                      type="text"
                      required
                      maxLength={100}
                      value={wService}
                      onChange={(e) => setWService(e.target.value)}
                      placeholder={c.warden.serviceNamePlaceholder}
                      className="mt-1 min-h-[44px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3.5 text-sm text-[#141E19]"
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="wv-river-select"
                        className="block text-xs font-semibold text-[#47554E]"
                      >
                        {wCopy.reportRiverLabel}
                      </label>
                      <select
                        id="wv-river-select"
                        value={wSelectedRiver}
                        onChange={(e) => setWSelectedRiver(e.target.value)}
                        className="mt-1 min-h-[44px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3.5 text-sm text-[#141E19]"
                      >
                        {allRiverOptions.map((riv) => (
                          <option key={riv} value={riv}>
                            {riv}
                          </option>
                        ))}
                        <option value={CUSTOM_OPTION}>{wCopy.customRiverOpt}</option>
                      </select>
                      {wSelectedRiver === CUSTOM_OPTION && (
                        <input
                          type="text"
                          required
                          maxLength={80}
                          value={wCustomRiver}
                          onChange={(e) => setWCustomRiver(e.target.value)}
                          placeholder={wCopy.customRiverPh}
                          className="mt-2 min-h-[44px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3.5 text-sm text-[#141E19]"
                        />
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="wv-sector-select"
                        className="block text-xs font-semibold text-[#47554E]"
                      >
                        {wCopy.reportSectorLabel}
                      </label>
                      <select
                        id="wv-sector-select"
                        value={wSelectedSector}
                        onChange={(e) => setWSelectedSector(e.target.value)}
                        className="mt-1 min-h-[44px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3.5 text-sm text-[#141E19]"
                      >
                        {formSectorOptions.map((sec) => (
                          <option key={sec} value={sec}>
                            {sec}
                          </option>
                        ))}
                        <option value={CUSTOM_OPTION}>{wCopy.customSectorOpt}</option>
                      </select>
                      {wSelectedSector === CUSTOM_OPTION && (
                        <input
                          type="text"
                          required
                          maxLength={100}
                          value={wCustomSector}
                          onChange={(e) => setWCustomSector(e.target.value)}
                          placeholder={c.warden.sectorPlaceholder}
                          className="mt-2 min-h-[44px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3.5 text-sm text-[#141E19]"
                        />
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="wv-water"
                        className="block text-xs font-semibold text-[#47554E]"
                      >
                        {c.warden.waterStateLabel}
                      </label>
                      <select
                        id="wv-water"
                        value={wWaterCond}
                        onChange={(e) => setWWaterCond(e.target.value)}
                        className="mt-1 min-h-[44px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3.5 text-sm text-[#141E19]"
                      >
                        {t.reports.waterStates.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label
                        htmlFor="wv-status"
                        className="block text-xs font-semibold text-[#47554E]"
                      >
                        {c.warden.patrolStatusLabel}
                      </label>
                      <select
                        id="wv-status"
                        value={wStatus}
                        onChange={(e) => setWStatus(e.target.value as WardenPatrolStatus)}
                        className="mt-1 min-h-[44px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3.5 text-sm text-[#141E19]"
                      >
                        <option value="redovna">{c.warden.statusLabels.redovna}</option>
                        <option value="pojacana">{c.warden.statusLabels.pojacana}</option>
                        <option value="upozorenje">{c.warden.statusLabels.upozorenje}</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="wv-msg"
                      className="block text-xs font-semibold text-[#47554E]"
                    >
                      {c.warden.messageLabel} *
                    </label>
                    <textarea
                      id="wv-msg"
                      rows={3}
                      required
                      maxLength={360}
                      value={wMessage}
                      onChange={(e) => setWMessage(e.target.value)}
                      placeholder={c.warden.messagePlaceholder}
                      className="mt-1 w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] p-3 text-sm text-[#141E19]"
                    />
                  </div>

                  {/* Photo Gallery Upload (up to 3 compressed images) */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-[#47554E]">
                        {c.warden.photosLabel} ({wPhotos.length}/3)
                      </span>
                      {wPhotos.length < 3 && (
                        <label className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs font-semibold text-[#134E3A] hover:bg-[#EEF2EC]">
                          <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                          {wPhotoBusy ? wCopy.uploadingPhoto : c.warden.addPhotosBtn}
                          <input
                            type="file"
                            accept="image/*"
                            multiple
                            disabled={wPhotoBusy}
                            onChange={handleAddGalleryPhotos}
                            className="sr-only"
                          />
                        </label>
                      )}
                    </div>

                    {wPhotos.length > 0 && (
                      <div className="grid grid-cols-3 gap-2">
                        {wPhotos.map((src, idx) => (
                          <div
                            key={`draft_${idx}`}
                            className="relative aspect-[4/3] overflow-hidden rounded-lg border border-[#DDE3DA] bg-[#EEF2EC]"
                          >
                            <img
                              src={src}
                              alt={`${idx + 1}`}
                              referrerPolicy="no-referrer"
                              className="h-full w-full object-cover"
                            />
                            <button
                              type="button"
                              onClick={() => handleRemovePhoto(idx)}
                              aria-label={`Remove ${idx + 1}`}
                              className="absolute top-1 right-1 flex h-6 w-6 items-center justify-center rounded-full bg-black/70 text-white hover:bg-black"
                            >
                              <X className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={wSaving || wPhotoBusy}
                    className="min-h-[48px] w-full rounded-xl bg-[#991B1B] px-4 text-sm font-semibold text-white hover:bg-[#7F1D1D] disabled:opacity-60"
                  >
                    {wSaving ? c.warden.publishing : c.warden.publishBtn}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Direct Message & Photo Modal for Warden */}
      {msgTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={wCopy.msgModalTitle}
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 backdrop-blur-sm sm:items-center sm:p-4"
          onClick={() => setMsgTarget(null)}
        >
          <div
            className="flex max-h-[90vh] w-full max-w-lg flex-col rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-3xl sm:p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-[#EEF2EC] pb-3">
              <div className="flex items-center gap-3 min-w-0">
                {msgTarget.photoUrl ? (
                  <img
                    src={msgTarget.photoUrl}
                    alt={msgTarget.fullName}
                    referrerPolicy="no-referrer"
                    className="h-11 w-11 shrink-0 rounded-xl border border-[#DDE3DA] object-cover"
                  />
                ) : (
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EEF2EC] text-[#134E3A]">
                    <MessageCircle className="h-5 w-5" aria-hidden="true" />
                  </div>
                )}
                <div className="min-w-0">
                  <h2 className="font-display text-base font-bold text-[#141E19] truncate">
                    {wCopy.msgModalTitle}: {msgTarget.fullName}
                  </h2>
                  <p className="text-xs text-[#5C6B63] truncate">
                    {msgTarget.serviceName} · {msgTarget.river} ({msgTarget.sector})
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMsgTarget(null)}
                aria-label={c.warden.closeLightbox}
                className="inline-flex min-h-[40px] min-w-[40px] shrink-0 items-center justify-center rounded-xl text-[#47554E] hover:bg-[#F7F8F5]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {isTargetWardenOwner && participantOptions.length > 0 && (
              <div>
                <label
                  htmlFor="wv-msg-thread"
                  className="block text-xs font-semibold text-[#47554E]"
                >
                  {wCopy.msgThreadLabel}
                </label>
                <select
                  id="wv-msg-thread"
                  value={effectiveParticipantId}
                  onChange={(e) => setMsgSelectedParticipantId(e.target.value)}
                  className="mt-1 min-h-[40px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs font-semibold text-[#141E19]"
                >
                  {participantOptions.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {!isSignedIn && (
              <p className="rounded-xl bg-[#F7F8F5] px-3 py-2 text-[11px] text-[#5C6B63]">
                {wCopy.msgSignInHint}
              </p>
            )}

            <div className="min-h-[160px] max-h-[38vh] flex-1 space-y-2.5 overflow-y-auto rounded-2xl border border-[#EEF2EC] bg-[#F7F8F5] p-3">
              {visibleThreadMessages.length === 0 ? (
                <p className="py-8 text-center text-xs text-[#5C6B63]">{wCopy.msgEmpty}</p>
              ) : (
                visibleThreadMessages.map((msg) => {
                  const isMine = currentUserId
                    ? msg.senderId === currentUserId
                    : msg.senderId === 'guest';
                  return (
                    <div
                      key={msg.id}
                      className={`rounded-xl px-3.5 py-2.5 text-xs space-y-1.5 ${
                        isMine
                          ? 'ml-6 bg-[#134E3A] text-white'
                          : 'mr-6 border border-[#DDE3DA] bg-white text-[#141E19]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-[11px] opacity-85">
                        <span className="font-bold">
                          {isMine ? wCopy.msgYouLabel : msg.senderName}
                          {msg.senderContact ? ` · ${msg.senderContact}` : ''}
                        </span>
                        {msg.createdAtLabel && (
                          <span className="font-mono tabular-nums">{msg.createdAtLabel}</span>
                        )}
                      </div>
                      {msg.message && <p className="leading-relaxed">{msg.message}</p>}
                      {msg.photoDataUrl && (
                        <button
                          type="button"
                          onClick={() =>
                            setLightboxItem({
                              id: `${msg.id}_photo`,
                              imageUrl: msg.photoDataUrl!,
                              river: msgTarget.river,
                              sector: msgTarget.sector,
                              wardenName: msg.senderName,
                              serviceName: msgTarget.serviceName,
                              dateLabel: msg.createdAtLabel || '',
                              caption: msg.message || '',
                              isUserUpload: true,
                            })
                          }
                          className="block overflow-hidden rounded-lg border border-black/15"
                        >
                          <img
                            src={msg.photoDataUrl}
                            alt={msg.senderName}
                            referrerPolicy="no-referrer"
                            className="max-h-40 w-full object-cover"
                          />
                        </button>
                      )}
                    </div>
                  );
                })
              )}
            </div>

            {msgError && (
              <p className="rounded-xl bg-[#FEE2E2] px-3 py-2 text-xs font-semibold text-[#991B1B]">
                {msgError}
              </p>
            )}

            <form onSubmit={handleSendDirectMessage} className="space-y-2.5">
              {!isTargetWardenOwner && (
                <div>
                  <label
                    htmlFor="wv-msg-contact"
                    className="block text-[11px] font-semibold text-[#47554E]"
                  >
                    {wCopy.msgContactLabel}
                  </label>
                  <input
                    id="wv-msg-contact"
                    type="text"
                    maxLength={80}
                    value={msgContact}
                    onChange={(e) => setMsgContact(e.target.value)}
                    placeholder={wCopy.msgContactPh}
                    className="mt-1 min-h-[40px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs text-[#141E19]"
                  />
                </div>
              )}

              <div>
                <label
                  htmlFor="wv-msg-input"
                  className="block text-[11px] font-semibold text-[#47554E]"
                >
                  {wCopy.msgInputLabel}
                </label>
                <textarea
                  id="wv-msg-input"
                  rows={2}
                  maxLength={500}
                  value={msgText}
                  onChange={(e) => setMsgText(e.target.value)}
                  placeholder={wCopy.msgInputPh}
                  className="mt-1 w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] p-2.5 text-sm text-[#141E19]"
                />
              </div>

              {msgPhotoDataUrl && (
                <div className="flex items-center gap-3 rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] p-2">
                  <img
                    src={msgPhotoDataUrl}
                    alt="Attachment"
                    referrerPolicy="no-referrer"
                    className="h-14 w-16 rounded-lg object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => setMsgPhotoDataUrl(undefined)}
                    className="min-h-[34px] rounded-lg border border-[#FCA5A5] bg-white px-2.5 text-xs font-semibold text-[#991B1B]"
                  >
                    {wCopy.removePhotoBtn}
                  </button>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2">
                <label className="inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs font-semibold text-[#134E3A] hover:bg-[#EEF2EC]">
                  <Camera className="h-4 w-4" aria-hidden="true" />
                  {msgPhotoBusy ? wCopy.uploadingPhoto : wCopy.msgPhotoBtn}
                  <input
                    type="file"
                    accept="image/*"
                    disabled={msgPhotoBusy}
                    onChange={handleMsgPhotoUpload}
                    className="sr-only"
                  />
                </label>

                <button
                  type="submit"
                  disabled={msgSending || msgPhotoBusy || (!msgText.trim() && !msgPhotoDataUrl)}
                  className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#134E3A] px-4 text-xs font-semibold text-white hover:bg-[#0F3F2F] disabled:opacity-55"
                >
                  <Send className="h-3.5 w-3.5" aria-hidden="true" />
                  {msgSending ? wCopy.msgSendingBtn : wCopy.msgSendBtn}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Lightbox Modal for Gallery Photos */}
      {lightboxItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${lightboxItem.river} ${lightboxItem.sector}`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs"
          onClick={() => setLightboxItem(null)}
        >
          <div
            className="w-full max-w-2xl overflow-hidden rounded-2xl border border-[#DDE3DA] bg-white"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative bg-black">
              <img
                src={lightboxItem.imageUrl}
                alt={`${lightboxItem.river} - ${lightboxItem.sector}`}
                referrerPolicy="no-referrer"
                className="max-h-[70vh] w-full object-contain"
              />
              <button
                type="button"
                onClick={() => setLightboxItem(null)}
                aria-label={c.warden.closeLightbox}
                className="absolute top-3 right-3 flex h-10 w-10 items-center justify-center rounded-xl bg-black/75 text-white hover:bg-black"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <div className="p-4 space-y-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-display text-sm font-bold text-[#134E3A]">
                  {lightboxItem.river} · {lightboxItem.sector}
                </p>
                {lightboxItem.dateLabel && (
                  <span className="font-mono text-xs text-[#5C6B63] tabular-nums">
                    {lightboxItem.dateLabel}
                  </span>
                )}
              </div>
              <p className="text-xs font-semibold text-[#141E19]">
                {c.warden.roleWarden}: {lightboxItem.wardenName} · {lightboxItem.serviceName}
              </p>
              <p className="text-xs leading-relaxed text-[#47554E]">{lightboxItem.caption}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
