import React, { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import {
  Award,
  Building2,
  Calendar,
  Camera,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Compass,
  Copy,
  Crown,
  Download,
  Edit3,
  ExternalLink,
  FileText,
  Fish,
  Flag,
  Globe2,
  Image as ImageIcon,
  Mail,
  MapPin,
  Navigation,
  PauseCircle,
  Phone,
  PlayCircle,
  Plus,
  Radio,
  Search,
  Send,
  ShieldCheck,
  Shuffle,
  Sparkles,
  Trash2,
  Trophy,
  UserPlus,
  Users,
  Waves,
  X,
} from 'lucide-react';
import { EUROPEAN_COUNTRIES, getLocalizedCountryName } from '../data/europeanCountries';
import { SUPER_ADMIN_EMAIL } from '../firebase';
import { useI18n } from '../i18n/I18nContext';
import { getPhaseBText } from '../i18n/phaseBTranslations';
import { searchEuropeanLocations } from '../services/europeanRiversService';
import {
  ClassifiedCurrency,
  CommercialFeeStatus,
  CommercialOrganizerKind,
  CommercialOrganizerProfile,
  CommercialTeamRecord,
  CommercialWater,
  CommercialWaterKind,
  CompetitionDiscipline,
  CompetitionDurationPreset,
  CompetitionEventKind,
  CompetitionInvitation,
  CompetitionLeague,
  CompetitionLiveStatus,
  CompetitionLiveUpdate,
  CompetitionLiveUpdateKind,
  CompetitionOfficialReport,
  CompetitionPegAssignment,
  CompetitionReferee,
  CompetitionRegistration,
  CompetitionReportPhoto,
  CompetitionReportReason,
  CompetitionScope,
  FishingAssociation,
  FishingCompetition,
  LanguageCode,
  LeagueStandingEntry,
  NationalFederation,
  SponsorBanner,
  UserMembership,
} from '../types/fishing';
import { compressImageFile } from '../utils/imageUtils';
import { CommercialOrganizerDashboard } from './CommercialOrganizerDashboard';
import { CompetitionLiveCenterModal } from './CompetitionLiveCenterModal';
import { CompetitionReportModal } from './CompetitionReportModal';
import { CompetitionSponsorStrip } from './CompetitionSponsorStrip';
import {
  CompetitionDocsModal,
  CompetitionLeagueBoard,
  CompetitionPegDrawDrawer,
} from './CompetitionToolsPanel';
import { SponsorBannerSlot } from './SponsorBannerSlot';

export type CompetitionsSubTab = 'competitions' | 'live' | 'leagues' | 'waters';
export type CompetitionsViewMode = 'all' | 'commercial' | 'club';

const DURATION_PRESET_OPTIONS: {
  id: CompetitionDurationPreset;
  label: string;
  defaultHours: number;
}[] = [
  { id: 'jednodnevno', label: 'Jednodnevno (6h)', defaultHours: 6 },
  { id: '24h', label: '24h (1 dan)', defaultHours: 24 },
  { id: '48h', label: '48h (2 dana)', defaultHours: 48 },
  { id: '72h', label: '72h (3 dana)', defaultHours: 72 },
  { id: '96h_plus', label: '96h+ (4 dana)', defaultHours: 96 },
  { id: 'custom', label: 'Ručno', defaultHours: 36 },
];

function computeEndDateTime(
  startDate: string,
  startTime: string,
  durationHours: number
): { endDate: string; endTime: string } {
  if (!startDate) return { endDate: '', endTime: '' };
  const safeTime = /^\d{2}:\d{2}$/.test(startTime) ? startTime : '06:30';
  const [y, m, d] = startDate.split('-').map(Number);
  const [hh, mm] = safeTime.split(':').map(Number);
  if (!y || !m || !d) return { endDate: startDate, endTime: safeTime };
  const dt = new Date(y, m - 1, d, hh || 0, mm || 0, 0, 0);
  dt.setHours(dt.getHours() + Math.max(1, Math.round(durationHours || 6)));
  const ey = dt.getFullYear();
  const em = String(dt.getMonth() + 1).padStart(2, '0');
  const ed = String(dt.getDate()).padStart(2, '0');
  const eh = String(dt.getHours()).padStart(2, '0');
  const emin = String(dt.getMinutes()).padStart(2, '0');
  return { endDate: `${ey}-${em}-${ed}`, endTime: `${eh}:${emin}` };
}

function isMultiDayCompetition(comp: FishingCompetition): boolean {
  if (comp.durationHours && comp.durationHours >= 24) return true;
  if (comp.durationPreset && comp.durationPreset !== 'jednodnevno') return true;
  if (comp.endDate && comp.endDate !== comp.eventDate) return true;
  return false;
}

function formatDurationBadge(comp: FishingCompetition): string | null {
  const hrs = comp.durationHours;
  const preset = comp.durationPreset;
  if (!preset && !hrs && (!comp.endDate || comp.endDate === comp.eventDate)) return null;
  let durText = '';
  if (preset === 'jednodnevno' || (hrs && hrs < 24)) {
    durText = hrs ? `Jednodnevno (${hrs}h)` : 'Jednodnevno';
  } else if (hrs && hrs >= 24) {
    const days = Math.round((hrs / 24) * 10) / 10;
    const dayWord = days === 1 ? 'dan' : 'dana';
    durText = `${hrs}h (${days} ${dayWord})`;
  } else if (preset === '24h') {
    durText = '24h (1 dan)';
  } else if (preset === '48h') {
    durText = '48h (2 dana)';
  } else if (preset === '72h') {
    durText = '72h (3 dana)';
  } else if (preset === '96h_plus') {
    durText = '96h+ (4 dana)';
  }
  const shortDate = (iso?: string) => {
    if (!iso || iso.length < 10) return '';
    return `${iso.slice(8, 10)}.${iso.slice(5, 7)}.`;
  };
  const range =
    comp.endDate && comp.endDate !== comp.eventDate
      ? ` • ${shortDate(comp.eventDate)} – ${shortDate(comp.endDate)}`
      : '';
  return durText ? `Trajanje: ${durText}${range}` : range ? range.slice(3) : null;
}

export function resolveCompetitionScope(
  comp: Pick<FishingCompetition, 'competitionScope' | 'assocId' | 'eventKind'>
): CompetitionScope {
  if (comp.competitionScope) return comp.competitionScope;
  if (comp.eventKind === 'asocijacija_kup') return 'asocijacija';
  if (comp.assocId) return 'udruzenje';
  return 'komercijalno';
}

interface CompetitionsAndWatersViewProps {
  mode?: CompetitionsViewMode;
  initialSubTab?: CompetitionsSubTab;
  preselectedAssoc?: { assocId: string; assocName: string } | null;
  onClearPreselectedAssoc?: () => void;
  activeCountryCode?: string;
  waters: CommercialWater[];
  competitions: FishingCompetition[];
  invitations?: CompetitionInvitation[];
  registrationsByComp: Record<string, CompetitionRegistration[]>;
  memberships: UserMembership[];
  associations: FishingAssociation[];
  currentUserId?: string;
  isSignedIn: boolean;
  isAdmin: boolean;
  onSignIn: () => void;
  // Waters CRUD
  onCreateWater: (
    water: Omit<CommercialWater, 'id' | 'ownerId' | 'authorName' | 'isActive' | 'createdAtIso' | 'createdAtLabel'>
  ) => Promise<void>;
  onUpdateWater: (
    waterId: string,
    patch: {
      waterKind: CommercialWaterKind;
      name: string;
      countryCode?: string;
      countryName?: string;
      city: string;
      fishSpecies: string;
      dailyTicketPrice: number;
      currency: ClassifiedCurrency;
      rulesAndConditions: string;
      facilities?: string;
      phone: string;
      lat?: number;
      lng?: number;
      photoDataUrl?: string;
      isActive: boolean;
    }
  ) => Promise<void>;
  onToggleWaterActive: (water: CommercialWater) => Promise<void>;
  onDeleteWater: (waterId: string) => Promise<void>;
  // Competitions CRUD
  onCreateCompetition: (
    comp: Omit<FishingCompetition, 'id' | 'ownerId' | 'isActive' | 'createdAtIso' | 'createdAtLabel'>,
    invitedAssocs?: FishingAssociation[]
  ) => Promise<void>;
  onUpdateCompetition: (
    compId: string,
    patch: {
      organizerName: string;
      competitionScope?: CompetitionScope;
      eventKind: CompetitionEventKind;
      discipline: CompetitionDiscipline;
      customDiscipline?: string;
      title: string;
      waterName: string;
      countryCode?: string;
      countryName?: string;
      city: string;
      eventDate: string;
      startTime?: string;
      durationPreset?: CompetitionDurationPreset;
      durationHours?: number;
      endDate?: string;
      endTime?: string;
      registrationDeadline?: string;
      entryFee: number;
      currency: ClassifiedCurrency;
      prizes: string;
      rulesAndConditions: string;
      maxTeams: number;
      eventSponsorName?: string;
      eventSponsorLogoUrl?: string;
      eventSponsorUrl?: string;
      phone: string;
      lat?: number;
      lng?: number;
      showOnMap?: boolean;
      photoDataUrl?: string;
      legalDeclarationAccepted?: boolean;
      isActive: boolean;
    }
  ) => Promise<void>;
  onToggleCompetitionActive: (comp: FishingCompetition) => Promise<void>;
  onDeleteCompetition: (compId: string) => Promise<void>;
  onSaveCompetitionResults?: (compId: string, resultsSummary: string) => Promise<void>;
  onReportCompetition?: (
    comp: FishingCompetition,
    payload: { reason: CompetitionReportReason; details?: string }
  ) => Promise<void>;
  onShowCompetitionOnMap?: (comp: FishingCompetition) => void;
  onInviteAssociations?: (
    comp: FishingCompetition,
    targetAssocs: FishingAssociation[]
  ) => Promise<void>;
  onRespondInvitation?: (
    inviteId: string,
    status: 'accepted' | 'declined',
    note?: string
  ) => Promise<void>;
  onOpenAdmin?: () => void;
  sponsorBanners?: SponsorBanner[];
  // Team Registrations
  onRegisterTeam: (
    comp: FishingCompetition,
    team: {
      clubName?: string;
      teamName: string;
      captainName: string;
      membersCount: number;
      membersNote?: string;
      contactPhone: string;
    }
  ) => Promise<void>;
  onDeleteRegistration: (compId: string, regId: string) => Promise<void>;
  onLoadRegistrations: (comp: FishingCompetition) => Promise<void>;
  // Peg Draw, Leagues & Commercial Organizer Registration
  leagues?: CompetitionLeague[];
  onSavePegDraw?: (
    compId: string,
    pegDraw: CompetitionPegAssignment[],
    sectors: number
  ) => Promise<void>;
  onCreateLeague?: (payload: {
    scope: 'club' | 'commercial';
    title: string;
    seasonYear: number;
    discipline: CompetitionDiscipline;
    countryCode?: string;
    organizerName: string;
    assocId?: string;
    roundsCount: number;
    scoringMode?: 'points_desc' | 'sector_asc';
    sponsorName?: string;
    bigFishNote?: string;
  }) => Promise<void>;
  onUpdateLeagueEntries?: (leagueId: string, entries: LeagueStandingEntry[]) => Promise<void>;
  onDeleteLeague?: (leagueId: string) => Promise<void>;
  nationalFederations?: NationalFederation[];
  commercialOrganizers?: CommercialOrganizerProfile[];
  onOpenRegistrations?: () => void;
  onCreateCommercialOrganizer?: (payload: {
    organizationName: string;
    organizerKind: CommercialOrganizerKind;
    contactPerson: string;
    waterName: string;
    countryCode: string;
    city: string;
    address: string;
    registrationNumber?: string;
    phone: string;
    email: string;
    website?: string;
    description?: string;
    legalDeclarationAccepted: boolean;
  }) => Promise<void>;
  commercialTeamRecords?: CommercialTeamRecord[];
  onSaveCommercialTeamRecord?: (payload: {
    id?: string;
    compId?: string;
    compTitle: string;
    teamName: string;
    captainName: string;
    contactNote?: string;
    feeStatus: CommercialFeeStatus;
    feeAmount?: number;
    currency?: ClassifiedCurrency;
    catchWeightKg?: number;
    isRegularTeam: boolean;
    notes?: string;
  }) => Promise<void>;
  onDeleteCommercialTeamRecord?: (recordId: string) => Promise<void>;
  // Official Competition Report & 10-Photo Gallery
  reportPhotosByComp?: Record<string, CompetitionReportPhoto[]>;
  onLoadCompetitionReportPhotos?: (compId: string) => void;
  onSaveCompetitionOfficialReport?: (
    compId: string,
    report: CompetitionOfficialReport,
    options?: { alsoFinish?: boolean; clearDraft?: boolean }
  ) => Promise<void>;
  onSaveCompetitionRefereeDraft?: (
    compId: string,
    draft: CompetitionOfficialReport
  ) => Promise<void>;
  onUploadCompetitionReportPhoto?: (
    compId: string,
    payload: { photoDataUrl: string; caption?: string; orderIndex: number }
  ) => Promise<void>;
  onUpdateCompetitionReportPhotoCaption?: (
    compId: string,
    photoId: string,
    caption: string
  ) => Promise<void>;
  onDeleteCompetitionReportPhoto?: (compId: string, photoId: string) => Promise<void>;
  onShareCompetitionReportToForum?: (
    comp: FishingCompetition,
    report: CompetitionOfficialReport,
    photos: CompetitionReportPhoto[]
  ) => Promise<string>;
  onOpenForum?: () => void;
  // Live Center & Temporary On-Site Referees
  liveUpdatesByComp?: Record<string, CompetitionLiveUpdate[]>;
  onLoadCompetitionLiveUpdates?: (compId: string, includeInternal: boolean) => void;
  onSetCompetitionLiveStatus?: (
    compId: string,
    status: CompetitionLiveStatus
  ) => Promise<void>;
  onUpdateCompetitionReferees?: (
    compId: string,
    referees: CompetitionReferee[]
  ) => Promise<void>;
  onCreateCompetitionLiveUpdate?: (
    compId: string,
    payload: {
      kind: CompetitionLiveUpdateKind;
      title?: string;
      message: string;
      sectorOrPeg?: string;
      photoDataUrl?: string;
      authorRole: 'organizer' | 'delegate' | 'referee' | 'admin';
    }
  ) => Promise<void>;
  onDeleteCompetitionLiveUpdate?: (compId: string, updateId: string) => Promise<void>;
  onShareLiveUpdateToForum?: (
    comp: FishingCompetition,
    update: CompetitionLiveUpdate
  ) => Promise<void>;
}

const COMP_EXTRA: Record<
  LanguageCode,
  {
    dubinkaLabel: string;
    fishpondLabel: string;
    heroOverlineComp: string;
    heroOverlineWater: string;
    heroTitleWater: string;
    heroDescWater: string;
    signInPrompt: string;
    okBtn: string;
    closeBtn: string;
    closeFormBtn: string;
    contactAdminBtn: string;
    pendingTitleSuffix: string;
    allEventsBtn: string;
    allDisciplinesOpt: string;
    allWaterKindsOpt: string;
    searchCompsPlaceholder: string;
    searchWatersPlaceholder: string;
    freeEntry: string;
    negotiable: string;
    teamsSuffix: string;
    membersShort: string;
    compCountSuffix: string;
    watersCountSuffix: string;
    associateClubLabel: string;
    customOrgOption: string;
    titleLabel: string;
    currencyLabel: string;
    waterKindLabel: string;
    waterNameLabel: string;
    saveChangesBtn: string;
    savingText: string;
    publishWaterBtn: string;
    editCompTitle: string;
    createCompTitle: string;
    editWaterTitle: string;
    createWaterTitle: string;
    addPhotoPoster: string;
    addPhotoWater: string;
    changePhoto: string;
    removePhoto: string;
    processingPhoto: string;
    loadingRoster: string;
    reservationsPrefix: string;
    teamSuccessPrefix: string;
    errTeamRequired: string;
    errOrgRequired: string;
    errCompFields: string;
    errCompDetails: string;
    errFeeInvalid: string;
    errWaterFields: string;
    errWaterRules: string;
    errWaterPrice: string;
    errImgSize: string;
    errImgProc: string;
    savedCompAdmin: string;
    savedCompPending: string;
    savedCompLocal: string;
    savedWaterCloud: string;
    savedWaterLocal: string;
    savedWaterUpdated: string;
    mapLocationLabel: string;
    pickOnMapHint: string;
    useMyGpsBtn: string;
    findCityOnMapBtn: string;
    clearPinBtn: string;
    showMapBtn: string;
    hideMapBtn: string;
    navigateGoogleBtn: string;
    coordsLabel: string;
  }
> = {
  sr: {
    dubinkaLabel: 'Dubinka',
    fishpondLabel: 'Ribnjak',
    heroOverlineComp: 'Udruženja · Kupovi · Liga · Prijave ekipa',
    heroOverlineWater: 'Komercijalni reviri · Jezera · Reke · Ribnjaci',
    heroTitleWater: 'Privredna jezera, reviri i reke u Evropi',
    heroDescWater: 'Komercijalna jezera, ribnjaci i rečni reviri sa cenom dnevne dozvole, ribljim fondom i kontakt telefonom.',
    signInPrompt: 'Prijavi se za javnu objavu i prijave ekipa',
    okBtn: 'U redu',
    closeBtn: 'Zatvori',
    closeFormBtn: 'Zatvori formu',
    contactAdminBtn: 'Kontaktiraj administratora',
    pendingTitleSuffix: 'čeka odobrenje administratora',
    allEventsBtn: 'Svi događaji',
    allDisciplinesOpt: 'Sve tehnike',
    allWaterKindsOpt: 'Sve vode',
    searchCompsPlaceholder: 'Pretraži po udruženju, vodi, gradu...',
    searchWatersPlaceholder: 'Pretraži jezero, reku, ribu...',
    freeEntry: 'Besplatno',
    negotiable: 'Po dogovoru',
    teamsSuffix: 'ekipa',
    membersShort: 'čl.',
    compCountSuffix: 'takmičenja',
    watersCountSuffix: 'voda',
    associateClubLabel: 'Poveži sa tvojim udruženjem (opciono)',
    customOrgOption: 'Slobodan unos organizatora',
    titleLabel: 'Naziv takmičenja ili kupa *',
    currencyLabel: 'Valuta',
    waterKindLabel: 'Vrsta vode *',
    waterNameLabel: 'Naziv jezera / reke / revira *',
    saveChangesBtn: 'Sačuvaj izmene',
    savingText: 'Čuvanje...',
    publishWaterBtn: 'Objavi vodu',
    editCompTitle: 'Izmeni takmičenje / kup',
    createCompTitle: 'Objavi novo takmičenje ili kup',
    editWaterTitle: 'Izmeni oglas vode',
    createWaterTitle: 'Oglasi privredno jezero, reku ili ribnjak',
    addPhotoPoster: 'Dodaj sliku plakata / vode',
    addPhotoWater: 'Dodaj sliku jezera / reke',
    changePhoto: 'Promeni sliku',
    removePhoto: 'Ukloni sliku',
    processingPhoto: 'Obrada slike...',
    loadingRoster: 'Učitavanje...',
    reservationsPrefix: 'Rezervacije',
    teamSuccessPrefix: 'Ekipa je uspešno prijavljena:',
    errTeamRequired: 'Unesi naziv ekipe, kapitena i kontakt telefon.',
    errOrgRequired: 'Unesi naziv udruženja ili organizatora.',
    errCompFields: 'Popuni naziv takmičenja, vodu i mesto.',
    errCompDetails: 'Popuni nagrade, propozicije i kontakt telefon.',
    errFeeInvalid: 'Kotizacija mora biti ispravan iznos (0 = besplatno).',
    errWaterFields: 'Unesi naziv vode, mesto i vrste riba.',
    errWaterRules: 'Unesi uslove ribolova i broj telefona.',
    errWaterPrice: 'Cena dnevne dozvole mora biti pozitivan broj.',
    errImgSize: 'Slika je prevelika i nakon kompresije.',
    errImgProc: 'Greška pri obradi slike.',
    savedCompAdmin: 'Takmičenje / kup je objavljen i automatski odobren.',
    savedCompPending: 'Objava je poslata i čeka odobrenje administratora.',
    savedCompLocal: 'Sačuvano lokalno (prijavi se za javnu objavu).',
    savedWaterCloud: 'Privredna voda je objavljena u katalogu.',
    savedWaterLocal: 'Voda je sačuvana lokalno na ovom uređaju.',
    savedWaterUpdated: 'Podaci o vodi su uspešno ažurirani.',
    mapLocationLabel: 'Tačna lokacija na mapi (za navigaciju)',
    pickOnMapHint: 'Klikni na mapu da postaviš tačku piste / staze ili pronađi mesto.',
    useMyGpsBtn: 'Moja GPS',
    findCityOnMapBtn: 'Lociraj mesto',
    clearPinBtn: 'Ukloni tačku',
    showMapBtn: 'Mapa lokacije',
    hideMapBtn: 'Sakrij mapu',
    navigateGoogleBtn: 'Navigacija (Google Maps)',
    coordsLabel: 'Koordinate',
  },
  en: {
    dubinkaLabel: 'Bottom fishing',
    fishpondLabel: 'Fishpond',
    heroOverlineComp: 'Associations · Cups · Leagues · Team Entries',
    heroOverlineWater: 'Commercial Lakes · Rivers · Beats · Fishponds',
    heroTitleWater: 'Commercial Lakes, Beats & European Fisheries',
    heroDescWater: 'Browse private lakes, day-ticket rivers, and fishing venues across Europe with fish stock details and booking contacts.',
    signInPrompt: 'Sign in to publish events & register teams',
    okBtn: 'OK',
    closeBtn: 'Close',
    closeFormBtn: 'Close form',
    contactAdminBtn: 'Contact Administrator',
    pendingTitleSuffix: 'is awaiting admin approval',
    allEventsBtn: 'All Events',
    allDisciplinesOpt: 'All disciplines',
    allWaterKindsOpt: 'All waters',
    searchCompsPlaceholder: 'Search club, water, city, country...',
    searchWatersPlaceholder: 'Search lake, river, species...',
    freeEntry: 'Free',
    negotiable: 'Negotiable',
    teamsSuffix: 'teams',
    membersShort: 'mbrs',
    compCountSuffix: 'events',
    watersCountSuffix: 'waters',
    associateClubLabel: 'Link with your association (optional)',
    customOrgOption: 'Custom organizer name',
    titleLabel: 'Competition / Cup Title *',
    currencyLabel: 'Currency',
    waterKindLabel: 'Water type *',
    waterNameLabel: 'Lake / River / Venue Name *',
    saveChangesBtn: 'Save Changes',
    savingText: 'Saving...',
    publishWaterBtn: 'Publish Water',
    editCompTitle: 'Edit Competition / Cup',
    createCompTitle: 'Publish Competition or Cup',
    editWaterTitle: 'Edit Commercial Water',
    createWaterTitle: 'List Commercial Lake or Beat',
    addPhotoPoster: 'Add poster / water photo',
    addPhotoWater: 'Add lake / river photo',
    changePhoto: 'Change photo',
    removePhoto: 'Remove photo',
    processingPhoto: 'Processing photo...',
    loadingRoster: 'Loading...',
    reservationsPrefix: 'Bookings',
    teamSuccessPrefix: 'Team registered successfully:',
    errTeamRequired: 'Enter team name, captain, and contact details.',
    errOrgRequired: 'Enter association or organizer name.',
    errCompFields: 'Enter title, water name, and city.',
    errCompDetails: 'Enter prizes, rules, and contact phone.',
    errFeeInvalid: 'Entry fee must be a positive number (0 = free).',
    errWaterFields: 'Enter water name, city, and species.',
    errWaterRules: 'Enter fishing rules and booking phone.',
    errWaterPrice: 'Day-ticket price must be a positive number.',
    errImgSize: 'Image is too large even after compression.',
    errImgProc: 'Error processing photo.',
    savedCompAdmin: 'Competition / Cup published and approved.',
    savedCompPending: 'Competition / Cup submitted and awaiting admin approval.',
    savedCompLocal: 'Saved locally (sign in to submit publicly).',
    savedWaterCloud: 'Commercial water published to directory.',
    savedWaterLocal: 'Water saved locally on this device.',
    savedWaterUpdated: 'Water details updated successfully.',
    mapLocationLabel: 'Exact Map Pin (for navigation)',
    pickOnMapHint: 'Click on the map to pin the match venue or search city.',
    useMyGpsBtn: 'My GPS',
    findCityOnMapBtn: 'Locate City',
    clearPinBtn: 'Clear pin',
    showMapBtn: 'Location map',
    hideMapBtn: 'Hide map',
    navigateGoogleBtn: 'Navigate (Google Maps)',
    coordsLabel: 'Coordinates',
  },
  de: {
    dubinkaLabel: 'Grundangeln',
    fishpondLabel: 'Fischteich',
    heroOverlineComp: 'Vereine · Pokale · Ligen · Team-Anmeldung',
    heroOverlineWater: 'Kommerzielle Seen · Flüsse · Reviere · Teiche',
    heroTitleWater: 'Angelteiche, Reviere und Flüsse in Europa',
    heroDescWater: 'Entdecken Sie Angelteiche und Reviere in ganz Europa mit Tageskartenpreisen, Fischbestand und direktem Kontakt.',
    signInPrompt: 'Anmelden für Veröffentlichung & Team-Meldung',
    okBtn: 'OK',
    closeBtn: 'Schließen',
    closeFormBtn: 'Formular schließen',
    contactAdminBtn: 'Administrator kontaktieren',
    pendingTitleSuffix: 'wartet auf Admin-Freigabe',
    allEventsBtn: 'Alle Events',
    allDisciplinesOpt: 'Alle Techniken',
    allWaterKindsOpt: 'Alle Gewässer',
    searchCompsPlaceholder: 'Verein, Gewässer, Stadt suchen...',
    searchWatersPlaceholder: 'See, Fluss, Fischart suchen...',
    freeEntry: 'Kostenlos',
    negotiable: 'Auf Anfrage',
    teamsSuffix: 'Teams',
    membersShort: 'Pers.',
    compCountSuffix: 'Events',
    watersCountSuffix: 'Gewässer',
    associateClubLabel: 'Mit eigenem Verein verknüpfen (optional)',
    customOrgOption: 'Freie Eingabe Veranstalter',
    titleLabel: 'Titel des Wettkampfs / Pokals *',
    currencyLabel: 'Währung',
    waterKindLabel: 'Gewässertyp *',
    waterNameLabel: 'Name des Sees / Reviers *',
    saveChangesBtn: 'Änderungen speichern',
    savingText: 'Speichern...',
    publishWaterBtn: 'Gewässer veröffentlichen',
    editCompTitle: 'Wettkampf bearbeiten',
    createCompTitle: 'Wettkampf / Pokal veröffentlichen',
    editWaterTitle: 'Gewässer bearbeiten',
    createWaterTitle: 'Angelteich / Revier eintragen',
    addPhotoPoster: 'Plakat / Foto hinzufügen',
    addPhotoWater: 'Gewässerfoto hinzufügen',
    changePhoto: 'Foto ändern',
    removePhoto: 'Foto entfernen',
    processingPhoto: 'Bild wird verarbeitet...',
    loadingRoster: 'Wird geladen...',
    reservationsPrefix: 'Buchung',
    teamSuccessPrefix: 'Team erfolgreich angemeldet:',
    errTeamRequired: 'Teamname, Kapitän und Kontakt eingeben.',
    errOrgRequired: 'Verein oder Veranstalter eingeben.',
    errCompFields: 'Titel, Gewässer und Ort eingeben.',
    errCompDetails: 'Preise, Regeln und Telefon eingeben.',
    errFeeInvalid: 'Startgeld muss eine positive Zahl sein.',
    errWaterFields: 'Gewässername, Ort und Fischarten eingeben.',
    errWaterRules: 'Regeln und Telefon eingeben.',
    errWaterPrice: 'Tageskartenpreis muss positiv sein.',
    errImgSize: 'Bild nach Komprimierung zu groß.',
    errImgProc: 'Fehler bei der Bildverarbeitung.',
    savedCompAdmin: 'Wettkampf veröffentlicht und genehmigt.',
    savedCompPending: 'Wettkampf eingereicht — wartet auf Admin-Freigabe.',
    savedCompLocal: 'Lokal gespeichert.',
    savedWaterCloud: 'Gewässer im Verzeichnis veröffentlicht.',
    savedWaterLocal: 'Lokal gespeichert.',
    savedWaterUpdated: 'Gewässer aktualisiert.',
    mapLocationLabel: 'Genauer Kartenpunkt (für Navigation)',
    pickOnMapHint: 'Auf Karte klicken, um den Austragungsort zu markieren.',
    useMyGpsBtn: 'Mein GPS',
    findCityOnMapBtn: 'Ort finden',
    clearPinBtn: 'Punkt löschen',
    showMapBtn: 'Standortkarte',
    hideMapBtn: 'Karte ausblenden',
    navigateGoogleBtn: 'Navigation (Google Maps)',
    coordsLabel: 'Koordinaten',
  },
  sk: {
    dubinkaLabel: 'Položená / ťažko',
    fishpondLabel: 'Rybník',
    heroOverlineComp: 'Zväzy · Poháre · Ligy · Prihlášky tímov',
    heroOverlineWater: 'Súkromné revíry · Jazerá · Rieky · Rybníky',
    heroTitleWater: 'Súkromné jazerá, revíry a rieky v Európe',
    heroDescWater: 'Prehľad súkromných jazier a revírov v Európe s cenou povolenky, zarybnením a kontaktom.',
    signInPrompt: 'Prihláste sa pre zverejnenie a registráciu tímu',
    okBtn: 'OK',
    closeBtn: 'Zavrieť',
    closeFormBtn: 'Zavrieť formulár',
    contactAdminBtn: 'Kontaktovať administrátora',
    pendingTitleSuffix: 'čaká na schválenie administrátorom',
    allEventsBtn: 'Všetky podujatia',
    allDisciplinesOpt: 'Všetky techniky',
    allWaterKindsOpt: 'Všetky vody',
    searchCompsPlaceholder: 'Hľadať klub, vodu, mesto...',
    searchWatersPlaceholder: 'Hľadať jazero, rieku, rybu...',
    freeEntry: 'Zadarmo',
    negotiable: 'Dohodou',
    teamsSuffix: 'tímov',
    membersShort: 'čl.',
    compCountSuffix: 'súťaží',
    watersCountSuffix: 'vôd',
    associateClubLabel: 'Prepojiť so svojím zväzom (voliteľné)',
    customOrgOption: 'Vlastný názov organizátora',
    titleLabel: 'Názov súťaže alebo pohára *',
    currencyLabel: 'Mena',
    waterKindLabel: 'Typ vody *',
    waterNameLabel: 'Názov jazera / rieky / revíru *',
    saveChangesBtn: 'Uložiť zmeny',
    savingText: 'Ukladám...',
    publishWaterBtn: 'Pridať revír',
    editCompTitle: 'Upraviť súťaž / pohár',
    createCompTitle: 'Pridať novú súťaž alebo pohár',
    editWaterTitle: 'Upraviť revír',
    createWaterTitle: 'Pridať súkromné jazero alebo revír',
    addPhotoPoster: 'Pridať obrázok plagátu / vody',
    addPhotoWater: 'Pridať fotografiu vody',
    changePhoto: 'Zmeniť foto',
    removePhoto: 'Odstrániť foto',
    processingPhoto: 'Spracovanie obrázka...',
    loadingRoster: 'Načítavam...',
    reservationsPrefix: 'Rezervácie',
    teamSuccessPrefix: 'Tím bol úspešne prihlásený:',
    errTeamRequired: 'Zadajte názov tímu, kapitána a kontakt.',
    errOrgRequired: 'Zadajte organizátora.',
    errCompFields: 'Vyplňte názov, vodu a mesto.',
    errCompDetails: 'Vyplňte ceny, pravidlá a telefón.',
    errFeeInvalid: 'Štartovné musí byť kladné číslo.',
    errWaterFields: 'Zadajte názov vody, mesto a druhy rýb.',
    errWaterRules: 'Zadajte podmienky lovu a telefón.',
    errWaterPrice: 'Cena denného lístka musí byť kladná.',
    errImgSize: 'Obrázok je príliš veľký.',
    errImgProc: 'Chyba pri spracovaní obrázka.',
    savedCompAdmin: 'Súťaž schválená a zverejnená.',
    savedCompPending: 'Odoslané na schválenie administrátorom.',
    savedCompLocal: 'Uložené lokálne.',
    savedWaterCloud: 'Voda zverejnená v katalógu.',
    savedWaterLocal: 'Uložené lokálne.',
    savedWaterUpdated: 'Údaje o vode aktualizované.',
    mapLocationLabel: 'Presný bod na mape (pre navigáciu)',
    pickOnMapHint: 'Kliknite na mapu a označte presné miesto pretekov.',
    useMyGpsBtn: 'Moje GPS',
    findCityOnMapBtn: 'Nájsť mesto',
    clearPinBtn: 'Odstrániť bod',
    showMapBtn: 'Mapa miesta',
    hideMapBtn: 'Skryť mapu',
    navigateGoogleBtn: 'Navigácia (Google Maps)',
    coordsLabel: 'Súradnice',
  },
  hu: {
    dubinkaLabel: 'Fenekerő',
    fishpondLabel: 'Halastó',
    heroOverlineComp: 'Egyesületek · Kupák · Ligák · Csapatnevezés',
    heroOverlineWater: 'Magántavak · Folyók · Vizek · Halastavak',
    heroTitleWater: 'Európai horgásztavak és magánvizek',
    heroDescWater: 'Fedezd fel az európai fizetős tavakat és folyószakaszokat napijegyárakkal és foglalási elérhetőséggel.',
    signInPrompt: 'Jelentkezz be a közzétételhez és nevezéshez',
    okBtn: 'Rendben',
    closeBtn: 'Bezárás',
    closeFormBtn: 'Űrlap bezárása',
    contactAdminBtn: 'Adminisztrátor elérése',
    pendingTitleSuffix: 'adminisztrátori jóváhagyásra vár',
    allEventsBtn: 'Összes esemény',
    allDisciplinesOpt: 'Minden technika',
    allWaterKindsOpt: 'Összes víz',
    searchCompsPlaceholder: 'Keresés egyesület, víz, város...',
    searchWatersPlaceholder: 'Keresés tó, folyó, halfaj...',
    freeEntry: 'Ingyenes',
    negotiable: 'Megbeszélés szerint',
    teamsSuffix: 'csapat',
    membersShort: 'fő',
    compCountSuffix: 'verseny',
    watersCountSuffix: 'víz',
    associateClubLabel: 'Egyesületedhez kapcsolás (opcionális)',
    customOrgOption: 'Egyéni szervező megadása',
    titleLabel: 'Verseny vagy kupa neve *',
    currencyLabel: 'Pénznem',
    waterKindLabel: 'Víz típusa *',
    waterNameLabel: 'Tó / Folyó / Víztér neve *',
    saveChangesBtn: 'Változások mentése',
    savingText: 'Mentés...',
    publishWaterBtn: 'Víz közzététele',
    editCompTitle: 'Verseny szerkesztése',
    createCompTitle: 'Új verseny vagy kupa hirdetése',
    editWaterTitle: 'Horgászvíz szerkesztése',
    createWaterTitle: 'Magántó vagy folyószakasz hirdetése',
    addPhotoPoster: 'Plakát / fotó hozzáadása',
    addPhotoWater: 'Víz fotójának hozzáadása',
    changePhoto: 'Kép cseréje',
    removePhoto: 'Kép törlése',
    processingPhoto: 'Kép feldolgozása...',
    loadingRoster: 'Betöltés...',
    reservationsPrefix: 'Foglalás',
    teamSuccessPrefix: 'Csapat sikeresen nevezve:',
    errTeamRequired: 'Add meg a csapat nevét, a kapitányt és a kapcsolatot.',
    errOrgRequired: 'Add meg a szervező nevét.',
    errCompFields: 'Add meg a címet, a vizet és a várost.',
    errCompDetails: 'Add meg a díjakat, szabályokat és telefont.',
    errFeeInvalid: 'A nevezési díj pozitív szám legyen.',
    errWaterFields: 'Add meg a víz nevét, a várost és a halfajokat.',
    errWaterRules: 'Add meg a szabályokat és a telefonszámot.',
    errWaterPrice: 'A napijegy ára pozitív szám legyen.',
    errImgSize: 'A kép túl nagy maradt.',
    errImgProc: 'Képfeldolgozási hiba.',
    savedCompAdmin: 'Verseny közzétéve és jóváhagyva.',
    savedCompPending: 'Elküldve adminisztrátori jóváhagyásra.',
    savedCompLocal: 'Helyben mentve.',
    savedWaterCloud: 'Horgászvíz közzétéve.',
    savedWaterLocal: 'Helyben mentve.',
    savedWaterUpdated: 'Horgászvíz frissítve.',
    mapLocationLabel: 'Pontos térképpont (navigációhoz)',
    pickOnMapHint: 'Kattints a térképre a versenypálya megjelöléséhez.',
    useMyGpsBtn: 'Saját GPS',
    findCityOnMapBtn: 'Város keresése',
    clearPinBtn: 'Pont törlése',
    showMapBtn: 'Helyszín térkép',
    hideMapBtn: 'Térkép elrejtése',
    navigateGoogleBtn: 'Navigáció (Google Maps)',
    coordsLabel: 'Koordináták',
  },
  fr: {
    dubinkaLabel: 'Pêche de fond',
    fishpondLabel: 'Étang',
    heroOverlineComp: 'Associations · Coupes · Ligues · Inscriptions',
    heroOverlineWater: 'Plans d’eau · Rivières · Parcours · Étangs',
    heroTitleWater: 'Étangs privés, parcours et rivières en Europe',
    heroDescWater: 'Consultez les plans d’eau commerciaux d’Europe avec tarifs journaliers, espèces et réservations.',
    signInPrompt: 'Connectez-vous pour publier ou inscrire une équipe',
    okBtn: 'OK',
    closeBtn: 'Fermer',
    closeFormBtn: 'Fermer le formulaire',
    contactAdminBtn: "Contacter l'administrateur",
    pendingTitleSuffix: "est en attente d'approbation",
    allEventsBtn: 'Tous',
    allDisciplinesOpt: 'Toutes techniques',
    allWaterKindsOpt: 'Toutes les eaux',
    searchCompsPlaceholder: 'Club, plan d’eau, ville...',
    searchWatersPlaceholder: 'Lac, rivière, poisson...',
    freeEntry: 'Gratuit',
    negotiable: 'À convenir',
    teamsSuffix: 'équipes',
    membersShort: 'mbr.',
    compCountSuffix: 'concours',
    watersCountSuffix: 'eaux',
    associateClubLabel: 'Associer à votre club (optionnel)',
    customOrgOption: "Saisie libre de l'organisateur",
    titleLabel: 'Titre du concours / coupe *',
    currencyLabel: 'Devise',
    waterKindLabel: 'Type de plan d’eau *',
    waterNameLabel: 'Nom du lac / rivière / parcours *',
    saveChangesBtn: 'Enregistrer',
    savingText: 'Enregistrement...',
    publishWaterBtn: 'Publier le parcours',
    editCompTitle: 'Modifier le concours',
    createCompTitle: 'Publier un concours ou une coupe',
    editWaterTitle: 'Modifier le plan d’eau',
    createWaterTitle: 'Ajouter un lac ou étang privé',
    addPhotoPoster: 'Ajouter affiche / photo',
    addPhotoWater: 'Ajouter photo du lieu',
    changePhoto: 'Changer la photo',
    removePhoto: 'Supprimer',
    processingPhoto: 'Traitement...',
    loadingRoster: 'Chargement...',
    reservationsPrefix: 'Réservations',
    teamSuccessPrefix: 'Équipe inscrite avec succès :',
    errTeamRequired: "Entrez le nom d'équipe, le capitaine et le contact.",
    errOrgRequired: "Entrez le nom de l'organisateur.",
    errCompFields: 'Renseignez le titre, le lieu et la ville.',
    errCompDetails: 'Renseignez les prix, règles et téléphone.',
    errFeeInvalid: 'Le tarif doit être positif.',
    errWaterFields: 'Renseignez le nom, la ville et les espèces.',
    errWaterRules: 'Renseignez les règles et le téléphone.',
    errWaterPrice: 'Le tarif journalier doit être positif.',
    errImgSize: 'Image trop volumineuse.',
    errImgProc: "Erreur d'image.",
    savedCompAdmin: 'Concours publié et approuvé.',
    savedCompPending: "Soumis pour approbation de l'administrateur.",
    savedCompLocal: 'Enregistré localement.',
    savedWaterCloud: 'Plan d’eau publié.',
    savedWaterLocal: 'Enregistré localement.',
    savedWaterUpdated: 'Plan d’eau mis à jour.',
    mapLocationLabel: 'Point exact sur la carte (navigation)',
    pickOnMapHint: 'Cliquez sur la carte pour placer le repère du parcours.',
    useMyGpsBtn: 'Mon GPS',
    findCityOnMapBtn: 'Localiser la ville',
    clearPinBtn: 'Effacer',
    showMapBtn: 'Carte du lieu',
    hideMapBtn: 'Masquer la carte',
    navigateGoogleBtn: 'Itinéraire (Google Maps)',
    coordsLabel: 'Coordonnées',
  },
  es: {
    dubinkaLabel: 'Pesca a fondo',
    fishpondLabel: 'Estanque',
    heroOverlineComp: 'Clubes · Copas · Ligas · Inscripción de equipos',
    heroOverlineWater: 'Cotos · Lagos · Ríos · Estanques',
    heroTitleWater: 'Cotos privados, lagos y ríos de Europa',
    heroDescWater: 'Explora cotos comerciales de toda Europa con tarifas diarias, especies y reservas directas.',
    signInPrompt: 'Inicia sesión para publicar o inscribir equipo',
    okBtn: 'Aceptar',
    closeBtn: 'Cerrar',
    closeFormBtn: 'Cerrar formulario',
    contactAdminBtn: 'Contactar administrador',
    pendingTitleSuffix: 'espera aprobación del administrador',
    allEventsBtn: 'Todos',
    allDisciplinesOpt: 'Todas las técnicas',
    allWaterKindsOpt: 'Todas las aguas',
    searchCompsPlaceholder: 'Buscar club, coto, ciudad...',
    searchWatersPlaceholder: 'Buscar lago, río, especie...',
    freeEntry: 'Gratis',
    negotiable: 'A convenir',
    teamsSuffix: 'equipos',
    membersShort: 'miem.',
    compCountSuffix: 'eventos',
    watersCountSuffix: 'aguas',
    associateClubLabel: 'Vincular a tu asociación (opcional)',
    customOrgOption: 'Nombre de organizador personalizado',
    titleLabel: 'Título del concurso o copa *',
    currencyLabel: 'Moneda',
    waterKindLabel: 'Tipo de agua *',
    waterNameLabel: 'Nombre del lago / río / coto *',
    saveChangesBtn: 'Guardar cambios',
    savingText: 'Guardando...',
    publishWaterBtn: 'Publicar coto',
    editCompTitle: 'Editar competición',
    createCompTitle: 'Publicar competición o copa',
    editWaterTitle: 'Editar coto',
    createWaterTitle: 'Añadir lago o coto privado',
    addPhotoPoster: 'Añadir cartel / foto',
    addPhotoWater: 'Añadir foto del coto',
    changePhoto: 'Cambiar foto',
    removePhoto: 'Quitar foto',
    processingPhoto: 'Procesando...',
    loadingRoster: 'Cargando...',
    reservationsPrefix: 'Reservas',
    teamSuccessPrefix: 'Equipo inscrito correctamente:',
    errTeamRequired: 'Introduce equipo, capitán y contacto.',
    errOrgRequired: 'Introduce el organizador.',
    errCompFields: 'Completa título, coto y ciudad.',
    errCompDetails: 'Completa premios, normas y teléfono.',
    errFeeInvalid: 'La inscripción debe ser positiva.',
    errWaterFields: 'Introduce nombre, ciudad y especies.',
    errWaterRules: 'Introduce normas y teléfono.',
    errWaterPrice: 'El precio diario debe ser positivo.',
    errImgSize: 'Imagen demasiado grande.',
    errImgProc: 'Error al procesar imagen.',
    savedCompAdmin: 'Evento publicado y aprobado.',
    savedCompPending: 'Enviado para aprobación del administrador.',
    savedCompLocal: 'Guardado localmente.',
    savedWaterCloud: 'Coto publicado en el catálogo.',
    savedWaterLocal: 'Guardado localmente.',
    savedWaterUpdated: 'Coto actualizado.',
    mapLocationLabel: 'Punto exacto en mapa (navegación)',
    pickOnMapHint: 'Haz clic en el mapa para marcar el escenario del concurso.',
    useMyGpsBtn: 'Mi GPS',
    findCityOnMapBtn: 'Ubicar ciudad',
    clearPinBtn: 'Quitar punto',
    showMapBtn: 'Mapa del lugar',
    hideMapBtn: 'Ocultar mapa',
    navigateGoogleBtn: 'Cómo llegar (Google Maps)',
    coordsLabel: 'Coordenadas',
  },
  it: {
    dubinkaLabel: 'Pesca a fondo',
    fishpondLabel: 'Laghetto',
    heroOverlineComp: 'Associazioni · Coppe · Leghe · Iscrizione squadre',
    heroOverlineWater: 'Laghi privati · Fiumi · Riserve · Laghetti',
    heroTitleWater: 'Laghi a pagamento, riserve e fiumi in Europa',
    heroDescWater: 'Scopri riserve private e laghi sportivi in tutta Europa con prezzi giornalieri, specie e contatti.',
    signInPrompt: 'Accedi per pubblicare o iscrivere una squadra',
    okBtn: 'OK',
    closeBtn: 'Chiudi',
    closeFormBtn: 'Chiudi modulo',
    contactAdminBtn: "Contatta l'amministratore",
    pendingTitleSuffix: "attende approvazione dall'admin",
    allEventsBtn: 'Tutti',
    allDisciplinesOpt: 'Tutte le tecniche',
    allWaterKindsOpt: 'Tutte le acque',
    searchCompsPlaceholder: 'Cerca club, acqua, città...',
    searchWatersPlaceholder: 'Cerca lago, fiume, specie...',
    freeEntry: 'Gratuito',
    negotiable: 'Trattabile',
    teamsSuffix: 'squadre',
    membersShort: 'mem.',
    compCountSuffix: 'gare',
    watersCountSuffix: 'acque',
    associateClubLabel: 'Collega alla tua associazione (opzionale)',
    customOrgOption: 'Inserimento libero organizzatore',
    titleLabel: 'Titolo della gara o coppa *',
    currencyLabel: 'Valuta',
    waterKindLabel: 'Tipo di acqua *',
    waterNameLabel: 'Nome del lago / fiume / riserva *',
    saveChangesBtn: 'Salva modifiche',
    savingText: 'Salvataggio...',
    publishWaterBtn: 'Pubblica riserva',
    editCompTitle: 'Modifica gara / coppa',
    createCompTitle: 'Pubblica gara o coppa',
    editWaterTitle: 'Modifica riserva',
    createWaterTitle: 'Aggiungi lago o riserva privata',
    addPhotoPoster: 'Aggiungi locandina / foto',
    addPhotoWater: 'Aggiungi foto riserva',
    changePhoto: 'Cambia foto',
    removePhoto: 'Rimuovi foto',
    processingPhoto: 'Elaborazione...',
    loadingRoster: 'Caricamento...',
    reservationsPrefix: 'Prenotazioni',
    teamSuccessPrefix: 'Squadra iscritta con successo:',
    errTeamRequired: 'Inserisci squadra, capitano e contatto.',
    errOrgRequired: "Inserisci l'organizzatore.",
    errCompFields: 'Compila titolo, acqua e città.',
    errCompDetails: 'Compila premi, regolamento e telefono.',
    errFeeInvalid: 'La quota deve essere positiva.',
    errWaterFields: 'Inserisci nome, città e specie.',
    errWaterRules: 'Inserisci regolamento e telefono.',
    errWaterPrice: 'Il biglietto giornaliero deve essere positivo.',
    errImgSize: 'Immagine troppo grande.',
    errImgProc: "Errore elaborazione foto.",
    savedCompAdmin: 'Gara pubblicata e approvata.',
    savedCompPending: "Inviata per approvazione dall'amministratore.",
    savedCompLocal: 'Salvata localmente.',
    savedWaterCloud: 'Riserva pubblicata nel catalogo.',
    savedWaterLocal: 'Salvata localmente.',
    savedWaterUpdated: 'Dati riserva aggiornati.',
    mapLocationLabel: 'Posizione esatta su mappa (navigazione)',
    pickOnMapHint: 'Clicca sulla mappa per impostare il campo gara.',
    useMyGpsBtn: 'Mio GPS',
    findCityOnMapBtn: 'Trova città',
    clearPinBtn: 'Rimuovi pin',
    showMapBtn: 'Mappa luogo',
    hideMapBtn: 'Nascondi mappa',
    navigateGoogleBtn: 'Navigazione (Google Maps)',
    coordsLabel: 'Coordinate',
  },
  other: {
    dubinkaLabel: 'Bottom fishing',
    fishpondLabel: 'Fishpond',
    heroOverlineComp: 'Associations · Cups · Leagues · Team Entries',
    heroOverlineWater: 'Commercial Lakes · Rivers · Beats · Fishponds',
    heroTitleWater: 'Commercial Lakes, Beats & European Fisheries',
    heroDescWater: 'Browse private lakes, day-ticket rivers, and fishing venues across Europe with fish stock details and booking contacts.',
    signInPrompt: 'Sign in to publish events & register teams',
    okBtn: 'OK',
    closeBtn: 'Close',
    closeFormBtn: 'Close form',
    contactAdminBtn: 'Contact Administrator',
    pendingTitleSuffix: 'is awaiting admin approval',
    allEventsBtn: 'All Events',
    allDisciplinesOpt: 'All disciplines',
    allWaterKindsOpt: 'All waters',
    searchCompsPlaceholder: 'Search club, water, city, country...',
    searchWatersPlaceholder: 'Search lake, river, species...',
    freeEntry: 'Free',
    negotiable: 'Negotiable',
    teamsSuffix: 'teams',
    membersShort: 'mbrs',
    compCountSuffix: 'events',
    watersCountSuffix: 'waters',
    associateClubLabel: 'Link with your association (optional)',
    customOrgOption: 'Custom organizer name',
    titleLabel: 'Competition / Cup Title *',
    currencyLabel: 'Currency',
    waterKindLabel: 'Water type *',
    waterNameLabel: 'Lake / River / Venue Name *',
    saveChangesBtn: 'Save Changes',
    savingText: 'Saving...',
    publishWaterBtn: 'Publish Water',
    editCompTitle: 'Edit Competition / Cup',
    createCompTitle: 'Publish Competition or Cup',
    editWaterTitle: 'Edit Commercial Water',
    createWaterTitle: 'List Commercial Lake or Beat',
    addPhotoPoster: 'Add poster / water photo',
    addPhotoWater: 'Add lake / river photo',
    changePhoto: 'Change photo',
    removePhoto: 'Remove photo',
    processingPhoto: 'Processing photo...',
    loadingRoster: 'Loading...',
    reservationsPrefix: 'Bookings',
    teamSuccessPrefix: 'Team registered successfully:',
    errTeamRequired: 'Enter team name, captain, and contact details.',
    errOrgRequired: 'Enter association or organizer name.',
    errCompFields: 'Enter title, water name, and city.',
    errCompDetails: 'Enter prizes, rules, and contact phone.',
    errFeeInvalid: 'Entry fee must be a positive number (0 = free).',
    errWaterFields: 'Enter water name, city, and species.',
    errWaterRules: 'Enter fishing rules and booking phone.',
    errWaterPrice: 'Day-ticket price must be a positive number.',
    errImgSize: 'Image is too large even after compression.',
    errImgProc: 'Error processing photo.',
    savedCompAdmin: 'Competition / Cup published and approved.',
    savedCompPending: 'Competition / Cup submitted and awaiting admin approval.',
    savedCompLocal: 'Saved locally (sign in to submit publicly).',
    savedWaterCloud: 'Commercial water published to directory.',
    savedWaterLocal: 'Water saved locally on this device.',
    savedWaterUpdated: 'Water details updated successfully.',
    mapLocationLabel: 'Exact Map Pin (for navigation)',
    pickOnMapHint: 'Click on the map to pin the match venue or search city.',
    useMyGpsBtn: 'My GPS',
    findCityOnMapBtn: 'Locate City',
    clearPinBtn: 'Clear pin',
    showMapBtn: 'Location map',
    hideMapBtn: 'Hide map',
    navigateGoogleBtn: 'Navigate (Google Maps)',
    coordsLabel: 'Coordinates',
  },
};

const CompetitionMapPicker: React.FC<{
  lat?: number;
  lng?: number;
  onChange: (lat: number, lng: number) => void;
}> = ({ lat, lng, onChange }) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.CircleMarker | null>(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    const initLat = lat ?? 45.255;
    const initLng = lng ?? 19.845;
    const map = L.map(containerRef.current, {
      center: [initLat, initLng],
      zoom: lat !== undefined && lng !== undefined ? 12 : 6,
      zoomControl: true,
    });
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap',
      maxZoom: 18,
    }).addTo(map);
    map.on('click', (e: L.LeafletMouseEvent) => {
      onChange(Number(e.latlng.lat.toFixed(5)), Number(e.latlng.lng.toFixed(5)));
    });
    mapRef.current = map;
    return () => {
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (markerRef.current) {
      markerRef.current.remove();
      markerRef.current = null;
    }
    if (lat !== undefined && lng !== undefined) {
      const marker = L.circleMarker([lat, lng], {
        radius: 9,
        fillColor: '#134E3A',
        color: '#FFFFFF',
        weight: 3,
        fillOpacity: 1,
      }).addTo(map);
      markerRef.current = marker;
      map.setView([lat, lng], Math.max(map.getZoom(), 11));
    }
  }, [lat, lng]);

  return (
    <div
      ref={containerRef}
      className="h-52 w-full rounded-xl border border-[#DDE3DA] overflow-hidden z-0"
    />
  );
};

const CompetitionMapPreview: React.FC<{
  lat: number;
  lng: number;
  title: string;
}> = ({ lat, lng, title }) => {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;
    const map = L.map(containerRef.current, {
      center: [lat, lng],
      zoom: 12,
      zoomControl: true,
    });
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap',
      maxZoom: 18,
    }).addTo(map);
    L.circleMarker([lat, lng], {
      radius: 9,
      fillColor: '#134E3A',
      color: '#FFFFFF',
      weight: 3,
      fillOpacity: 1,
    })
      .bindTooltip(title, { permanent: false, direction: 'top' })
      .addTo(map);

    return () => {
      map.remove();
    };
  }, [lat, lng, title]);

  return (
    <div
      ref={containerRef}
      className="h-48 w-full rounded-xl border border-[#DDE3DA] overflow-hidden z-0"
    />
  );
};

function resolveDefaultCountry(activeCountryCode?: string): string {
  if (activeCountryCode && EUROPEAN_COUNTRIES.some((c) => c.code === activeCountryCode)) {
    return activeCountryCode;
  }
  return 'RS';
}

export const CompetitionsAndWatersView: React.FC<CompetitionsAndWatersViewProps> = ({
  mode = 'commercial',
  initialSubTab = 'competitions',
  preselectedAssoc,
  onClearPreselectedAssoc,
  activeCountryCode,
  waters,
  competitions,
  invitations = [],
  registrationsByComp,
  memberships,
  associations,
  currentUserId,
  isSignedIn,
  isAdmin,
  onSignIn,
  onCreateWater,
  onUpdateWater,
  onToggleWaterActive,
  onDeleteWater,
  onCreateCompetition,
  onUpdateCompetition,
  onToggleCompetitionActive,
  onDeleteCompetition,
  onSaveCompetitionResults,
  onReportCompetition,
  onShowCompetitionOnMap,
  onInviteAssociations,
  onRespondInvitation,
  onOpenAdmin,
  sponsorBanners = [],
  onRegisterTeam,
  onDeleteRegistration,
  onLoadRegistrations,
  leagues = [],
  onSavePegDraw,
  onCreateLeague,
  onUpdateLeagueEntries,
  onDeleteLeague,
  nationalFederations = [],
  commercialOrganizers = [],
  onOpenRegistrations,
  commercialTeamRecords = [],
  onSaveCommercialTeamRecord,
  onDeleteCommercialTeamRecord,
  reportPhotosByComp = {},
  onLoadCompetitionReportPhotos,
  onSaveCompetitionOfficialReport,
  onSaveCompetitionRefereeDraft,
  onUploadCompetitionReportPhoto,
  onUpdateCompetitionReportPhotoCaption,
  onDeleteCompetitionReportPhoto,
  onShareCompetitionReportToForum,
  onOpenForum,
  liveUpdatesByComp = {},
  onLoadCompetitionLiveUpdates,
  onSetCompetitionLiveStatus,
  onUpdateCompetitionReferees,
  onCreateCompetitionLiveUpdate,
  onDeleteCompetitionLiveUpdate,
  onShareLiveUpdateToForum,
}) => {
  const { lang, m, locale } = useI18n();
  const pb = getPhaseBText(lang);
  const ui = COMP_EXTRA[lang] || COMP_EXTRA.en;
  const isClubMode = mode === 'club';
  const isAllMode = mode === 'all';

  const disciplineLabels: Record<CompetitionDiscipline, string> = useMemo(
    () => ({
      plovak: m.competitions.disciplines.plovak,
      dubinka: ui.dubinkaLabel,
      feeder: m.competitions.disciplines.feeder,
      saranski_kup: m.competitions.disciplines.saranski,
      varalicarenje: m.competitions.disciplines.varalicarenje,
      musicarenje: m.competitions.disciplines.musicarenje,
      mesovito: lang === 'sr' ? 'Ostalo (upiši ručno)' : m.competitions.disciplines.ostalo,
    }),
    [lang, m.competitions.disciplines, ui.dubinkaLabel]
  );

  const getCompDisciplineLabel = (comp: FishingCompetition): string =>
    comp.discipline === 'mesovito' && comp.customDiscipline?.trim()
      ? comp.customDiscipline.trim()
      : disciplineLabels[comp.discipline];

  const waterKindLabels: Record<CommercialWaterKind, string> = useMemo(
    () => ({
      jezero: m.competitions.waterKinds.jezero,
      reka: m.competitions.waterKinds.reka,
      ribnjak: ui.fishpondLabel,
      revir: m.competitions.waterKinds.revir,
    }),
    [m.competitions.waterKinds, ui.fishpondLabel]
  );

  const formatPrice = (amount: number, currency: ClassifiedCurrency, freeText: string): string => {
    if (!amount || amount <= 0) return freeText;
    const formatted = new Intl.NumberFormat(locale, { maximumFractionDigits: 0 }).format(
      Math.round(amount)
    );
    return `${formatted} ${currency}`;
  };

  const compressPhotoForFirestore = async (file: File): Promise<string> => {
    let compressed = await compressImageFile(file, 960, 0.72);
    if (compressed.length > 440000) {
      compressed = await compressImageFile(file, 720, 0.56);
    }
    if (compressed.length > 440000) {
      compressed = await compressImageFile(file, 540, 0.45);
    }
    if (compressed.length > 445000) {
      throw new Error(ui.errImgSize);
    }
    return compressed;
  };

  const [subTab, setSubTab] = useState<CompetitionsSubTab>(
    isClubMode ? 'competitions' : initialSubTab
  );
  const [lightboxPhoto, setLightboxPhoto] = useState<{ src: string; title: string } | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [pendingApprovalTitle, setPendingApprovalTitle] = useState<string | null>(null);

  // Competition filters
  const [compScopeFilter, setCompScopeFilter] = useState<'sve' | CompetitionScope>('sve');
  const [compKindFilter, setCompKindFilter] = useState<'sve' | CompetitionEventKind>('sve');
  const [compTimeFilter, setCompTimeFilter] = useState<
    'sve' | 'uzivo' | 'predstojeca' | 'zavrsena' | 'sa_izvestajem'
  >('sve');
  const [compDurationFilter, setCompDurationFilter] = useState<'sve' | 'jednodnevno' | 'visednevno'>('sve');
  const [compDiscFilter, setCompDiscFilter] = useState<'sve' | CompetitionDiscipline>('sve');
  const [compCountryFilter, setCompCountryFilter] = useState<string>('ALL');
  const [compSearch, setCompSearch] = useState('');

  // Competition form
  const [showCompForm, setShowCompForm] = useState(false);
  const [editingComp, setEditingComp] = useState<FishingCompetition | null>(null);
  const [compScope, setCompScope] = useState<CompetitionScope>(
    isClubMode ? 'udruzenje' : 'komercijalno'
  );
  const [compAssocId, setCompAssocId] = useState('');
  const [compOrganizerEntityId, setCompOrganizerEntityId] = useState('');
  const [compOrganizerName, setCompOrganizerName] = useState('');
  const [compEventKind, setCompEventKind] = useState<CompetitionEventKind>(
    isClubMode ? 'takmicenje' : 'kup'
  );
  const [compDiscipline, setCompDiscipline] = useState<CompetitionDiscipline>('plovak');
  const [compCustomDiscipline, setCompCustomDiscipline] = useState('');
  const [compTitle, setCompTitle] = useState('');
  const [compWaterName, setCompWaterName] = useState('');
  const [compCountryCode, setCompCountryCode] = useState<string>(() =>
    resolveDefaultCountry(activeCountryCode)
  );
  const [compCity, setCompCity] = useState('');
  const [compEventDate, setCompEventDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [compStartTime, setCompStartTime] = useState('06:30');
  const [compDurationPreset, setCompDurationPreset] = useState<CompetitionDurationPreset>(
    isClubMode ? 'jednodnevno' : '48h'
  );
  const [compDurationHours, setCompDurationHours] = useState<number>(isClubMode ? 6 : 48);
  const [compEndDate, setCompEndDate] = useState<string>(() => {
    const today = new Date().toISOString().slice(0, 10);
    return computeEndDateTime(today, '06:30', isClubMode ? 6 : 48).endDate;
  });
  const [compEndTime, setCompEndTime] = useState<string>(() => {
    const today = new Date().toISOString().slice(0, 10);
    return computeEndDateTime(today, '06:30', isClubMode ? 6 : 48).endTime;
  });
  const [compRegDeadline, setCompRegDeadline] = useState('');
  const [compEntryFee, setCompEntryFee] = useState('');
  const [compCurrency, setCompCurrency] = useState<ClassifiedCurrency>(lang === 'sr' ? 'RSD' : 'EUR');
  const [compMaxTeams, setCompMaxTeams] = useState('25');
  const [compEventSponsor, setCompEventSponsor] = useState('');
  const [compEventSponsorLogo, setCompEventSponsorLogo] = useState<string | undefined>(undefined);
  const [compEventSponsorUrl, setCompEventSponsorUrl] = useState('');
  const [compSponsorLogoBusy, setCompSponsorLogoBusy] = useState(false);
  const [compInvitedAssocIds, setCompInvitedAssocIds] = useState<string[]>([]);
  const [compPrizes, setCompPrizes] = useState('');
  const [compRules, setCompRules] = useState('');
  const [compPhone, setCompPhone] = useState('');
  const [compLat, setCompLat] = useState<number | undefined>(undefined);
  const [compLng, setCompLng] = useState<number | undefined>(undefined);
  const [compShowOnMap, setCompShowOnMap] = useState(true);
  const [compLegalAccepted, setCompLegalAccepted] = useState(false);
  const [compLocating, setCompLocating] = useState(false);
  const [compPhoto, setCompPhoto] = useState<string | undefined>(undefined);
  const [compPhotoBusy, setCompPhotoBusy] = useState(false);
  const [compSubmitting, setCompSubmitting] = useState(false);
  const [compFormError, setCompFormError] = useState<string | null>(null);
  const [expandedMapCompId, setExpandedMapCompId] = useState<string | null>(null);

  // Follow-up invitation drawer & invitation response state
  const [inviteDrawerCompId, setInviteDrawerCompId] = useState<string | null>(null);
  const [extraInviteIds, setExtraInviteIds] = useState<string[]>([]);
  const [extraInviteBusy, setExtraInviteBusy] = useState(false);
  const [respondingInviteId, setRespondingInviteId] = useState<string | null>(null);

  // Results inline editor
  const [editingResultsCompId, setEditingResultsCompId] = useState<string | null>(null);
  const [resultsDraft, setResultsDraft] = useState('');
  const [resultsBusy, setResultsBusy] = useState(false);

  // Competition report modal
  const [reportModalComp, setReportModalComp] = useState<FishingCompetition | null>(null);
  const [reportReason, setReportReason] = useState<CompetitionReportReason>('lazno_takmicenje');
  const [reportDetails, setReportDetails] = useState('');
  const [reportSubmitting, setReportSubmitting] = useState(false);
  const [reportError, setReportError] = useState<string | null>(null);

  // Peg draw drawer & Invitation/Diploma PNG modal
  const [pegDrawOpenCompId, setPegDrawOpenCompId] = useState<string | null>(null);
  const [docsModalComp, setDocsModalComp] = useState<FishingCompetition | null>(null);
  const [officialReportModalState, setOfficialReportModalState] = useState<{
    compId: string;
    mode: 'view' | 'edit';
  } | null>(null);
  const [liveCenterModalState, setLiveCenterModalState] = useState<{
    compId: string;
    tab: 'feed' | 'control';
  } | null>(null);

  // Verified entities the current user owns OR is authorized as delegate for
  const eligibleAssocs = useMemo(
    () =>
      associations.filter(
        (a) =>
          a.approvalStatus === 'approved' &&
          Boolean(
            currentUserId &&
              (a.ownerId === currentUserId || a.delegateUids?.includes(currentUserId))
          )
      ),
    [associations, currentUserId]
  );

  const eligibleFederations = useMemo(
    () =>
      nationalFederations.filter(
        (f) =>
          f.approvalStatus === 'approved' &&
          Boolean(
            currentUserId &&
              (f.ownerId === currentUserId || f.delegateUids?.includes(currentUserId))
          )
      ),
    [nationalFederations, currentUserId]
  );

  const eligibleCommercialOrgs = useMemo(
    () =>
      commercialOrganizers.filter(
        (o) =>
          o.approvalStatus === 'approved' &&
          Boolean(
            currentUserId &&
              (o.ownerId === currentUserId || o.delegateUids?.includes(currentUserId))
          )
      ),
    [commercialOrganizers, currentUserId]
  );

  const canPublishClubComp = isAdmin || eligibleAssocs.length > 0;
  const canPublishFedComp = isAdmin || eligibleFederations.length > 0;
  const canPublishCommercialComp = isAdmin || eligibleCommercialOrgs.length > 0;
  const canPublishAnyCompetition =
    isAdmin || canPublishClubComp || canPublishFedComp || canPublishCommercialComp;
  const canPublishWater = isAdmin || eligibleCommercialOrgs.length > 0;

  const approvedOrganizerOwnerIds = useMemo(
    () =>
      new Set(
        commercialOrganizers
          .filter((o) => o.approvalStatus === 'approved')
          .map((o) => o.ownerId)
      ),
    [commercialOrganizers]
  );

  const myCommercialOrganizers = useMemo(
    () =>
      commercialOrganizers.filter((o) =>
        Boolean(
          currentUserId &&
            (o.ownerId === currentUserId || o.delegateUids?.includes(currentUserId))
        )
      ),
    [commercialOrganizers, currentUserId]
  );

  // Team Registration modal & Start list drawer
  const [registerModalComp, setRegisterModalComp] = useState<FishingCompetition | null>(null);
  const [regClubChoice, setRegClubChoice] = useState<string>('__custom__');
  const [regCustomClubName, setRegCustomClubName] = useState('');
  const [regTeamName, setRegTeamName] = useState('');
  const [regCaptainName, setRegCaptainName] = useState('');
  const [regMembersCount, setRegMembersCount] = useState('2');
  const [regMembersNote, setRegMembersNote] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regGdprAccepted, setRegGdprAccepted] = useState(false);
  const [regSubmitting, setRegSubmitting] = useState(false);
  const [regError, setRegError] = useState<string | null>(null);
  const [expandedRosterCompId, setExpandedRosterCompId] = useState<string | null>(null);
  const [loadingRosterId, setLoadingRosterId] = useState<string | null>(null);

  // Waters filters
  const [waterKindFilter, setWaterKindFilter] = useState<'sve' | CommercialWaterKind>('sve');
  const [waterCountryFilter, setWaterCountryFilter] = useState<string>('ALL');
  const [waterSearch, setWaterSearch] = useState('');

  // Waters form
  const [showWaterForm, setShowWaterForm] = useState(false);
  const [editingWater, setEditingWater] = useState<CommercialWater | null>(null);
  const [waterKind, setWaterKind] = useState<CommercialWaterKind>('jezero');
  const [waterName, setWaterName] = useState('');
  const [waterCountryCode, setWaterCountryCode] = useState<string>(() =>
    resolveDefaultCountry(activeCountryCode)
  );
  const [waterCity, setWaterCity] = useState('');
  const [waterSpecies, setWaterSpecies] = useState('');
  const [waterPrice, setWaterPrice] = useState('');
  const [waterCurrency, setWaterCurrency] = useState<ClassifiedCurrency>(lang === 'sr' ? 'RSD' : 'EUR');
  const [waterRules, setWaterRules] = useState('');
  const [waterFacilities, setWaterFacilities] = useState('');
  const [waterPhone, setWaterPhone] = useState('');
  const [waterPhoto, setWaterPhoto] = useState<string | undefined>(undefined);
  const [waterPhotoBusy, setWaterPhotoBusy] = useState(false);
  const [waterSubmitting, setWaterSubmitting] = useState(false);
  const [waterFormError, setWaterFormError] = useState<string | null>(null);

  useEffect(() => {
    if (isClubMode && subTab !== 'competitions') {
      setSubTab('competitions');
    }
  }, [isClubMode, subTab]);

  useEffect(() => {
    if (preselectedAssoc) {
      setSubTab('competitions');
      setEditingComp(null);
      setCompScope('udruzenje');
      setCompEventKind('takmicenje');
      setCompAssocId(preselectedAssoc.assocId);
      setCompOrganizerName(preselectedAssoc.assocName);
      setShowCompForm(true);
      onClearPreselectedAssoc?.();
    }
  }, [preselectedAssoc, onClearPreselectedAssoc]);

  const approvedOrMemberAssocs = useMemo(() => {
    const memberIds = new Set(memberships.map((mem) => mem.assocId));
    return associations.filter((a) => memberIds.has(a.id));
  }, [associations, memberships]);

  const approvedPublicAssocs = useMemo(
    () => associations.filter((a) => (a.approvalStatus || 'approved') === 'approved'),
    [associations]
  );

  const invitableAssocsForCreate = useMemo(() => {
    return approvedPublicAssocs.filter(
      (a) => a.id !== compAssocId && Boolean(a.ownerId)
    );
  }, [approvedPublicAssocs, compAssocId]);

  const myIncomingInvitations = useMemo(() => {
    if (!isClubMode && !isAllMode) return [];
    const myAssocIds = new Set(memberships.map((mem) => mem.assocId));
    return invitations
      .filter(
        (inv) =>
          myAssocIds.has(inv.targetAssocId) ||
          (currentUserId && inv.targetAssocOwnerId === currentUserId)
      )
      .sort((a, b) => {
        const order = (s: CompetitionInvitation['status']) =>
          s === 'pending' ? 0 : s === 'accepted' ? 1 : 2;
        const diff = order(a.status) - order(b.status);
        if (diff !== 0) return diff;
        return (a.eventDate || '').localeCompare(b.eventDate || '');
      });
  }, [isClubMode, isAllMode, invitations, memberships, currentUserId]);

  const invitationsByComp = useMemo(() => {
    const map: Record<string, CompetitionInvitation[]> = {};
    for (const inv of invitations) {
      if (!map[inv.compId]) map[inv.compId] = [];
      map[inv.compId].push(inv);
    }
    return map;
  }, [invitations]);

  const getDefaultAllowedScope = (): CompetitionScope => {
    if (isClubMode) {
      if (eligibleAssocs.length > 0) return 'udruzenje';
      if (eligibleFederations.length > 0) return 'asocijacija';
      return 'udruzenje';
    }
    if (eligibleAssocs.length > 0) return 'udruzenje';
    if (eligibleFederations.length > 0) return 'asocijacija';
    if (eligibleCommercialOrgs.length > 0) return 'komercijalno';
    return 'komercijalno';
  };

  const resetCompForm = () => {
    const initScope = getDefaultAllowedScope();
    setEditingComp(null);
    setCompScope(initScope);
    if (initScope === 'udruzenje' && eligibleAssocs[0]) {
      setCompAssocId(eligibleAssocs[0].id);
      setCompOrganizerEntityId('');
      setCompOrganizerName(eligibleAssocs[0].name);
      setCompEventKind('takmicenje');
    } else if (initScope === 'asocijacija' && eligibleFederations[0]) {
      setCompAssocId('');
      setCompOrganizerEntityId(eligibleFederations[0].id);
      setCompOrganizerName(eligibleFederations[0].name);
      setCompEventKind('asocijacija_kup');
    } else if (initScope === 'komercijalno' && eligibleCommercialOrgs[0]) {
      setCompAssocId('');
      setCompOrganizerEntityId(eligibleCommercialOrgs[0].id);
      setCompOrganizerName(eligibleCommercialOrgs[0].organizationName);
      setCompEventKind('kup');
    } else {
      setCompAssocId('');
      setCompOrganizerEntityId('');
      setCompOrganizerName('');
      setCompEventKind(initScope === 'komercijalno' ? 'kup' : 'takmicenje');
    }
    setCompDiscipline('plovak');
    setCompCustomDiscipline('');
    setCompTitle('');
    setCompWaterName('');
    setCompCountryCode(resolveDefaultCountry(activeCountryCode));
    setCompCity('');
    const todayIso = new Date().toISOString().slice(0, 10);
    const defaultPreset: CompetitionDurationPreset = initScope === 'komercijalno' ? '48h' : 'jednodnevno';
    const defaultHrs = initScope === 'komercijalno' ? 48 : 6;
    const endCalc = computeEndDateTime(todayIso, '06:30', defaultHrs);
    setCompEventDate(todayIso);
    setCompStartTime('06:30');
    setCompDurationPreset(defaultPreset);
    setCompDurationHours(defaultHrs);
    setCompEndDate(endCalc.endDate);
    setCompEndTime(endCalc.endTime);
    setCompRegDeadline('');
    setCompEntryFee('');
    setCompCurrency(lang === 'sr' ? 'RSD' : 'EUR');
    setCompMaxTeams('25');
    setCompEventSponsor('');
    setCompEventSponsorLogo(undefined);
    setCompEventSponsorUrl('');
    setCompInvitedAssocIds([]);
    setCompPrizes('');
    setCompRules('');
    setCompPhone('');
    setCompLat(undefined);
    setCompLng(undefined);
    setCompShowOnMap(true);
    setCompLegalAccepted(false);
    setCompPhoto(undefined);
    setCompFormError(null);
  };

  const openCreateCompForm = () => {
    resetCompForm();
    setShowCompForm(true);
  };

  const openEditCompForm = (comp: FishingCompetition) => {
    const resolved = resolveCompetitionScope(comp);
    setEditingComp(comp);
    setCompScope(resolved);
    setCompAssocId(comp.assocId || '');
    setCompOrganizerName(comp.organizerName);
    setCompEventKind(comp.eventKind);
    setCompDiscipline(comp.discipline);
    setCompCustomDiscipline(comp.customDiscipline || '');
    setCompTitle(comp.title);
    setCompWaterName(comp.waterName);
    setCompCountryCode(comp.countryCode || resolveDefaultCountry(activeCountryCode));
    setCompCity(comp.city);
    setCompEventDate(comp.eventDate);
    setCompStartTime(comp.startTime || '');
    const editPreset: CompetitionDurationPreset = comp.durationPreset || 'jednodnevno';
    const editHours = comp.durationHours || 6;
    const calcEnd = computeEndDateTime(comp.eventDate, comp.startTime || '06:30', editHours);
    setCompDurationPreset(editPreset);
    setCompDurationHours(editHours);
    setCompEndDate(comp.endDate || calcEnd.endDate);
    setCompEndTime(comp.endTime || calcEnd.endTime);
    setCompRegDeadline(comp.registrationDeadline || '');
    setCompEntryFee(comp.entryFee > 0 ? String(comp.entryFee) : '');
    setCompCurrency(comp.currency);
    setCompMaxTeams(String(comp.maxTeams || 25));
    setCompEventSponsor(comp.eventSponsorName || '');
    setCompEventSponsorLogo(comp.eventSponsorLogoUrl);
    setCompEventSponsorUrl(comp.eventSponsorUrl || '');
    setCompInvitedAssocIds([]);
    setCompPrizes(comp.prizes);
    setCompRules(comp.rulesAndConditions);
    setCompPhone(comp.phone);
    setCompLat(comp.lat);
    setCompLng(comp.lng);
    setCompShowOnMap(comp.showOnMap !== false);
    setCompLegalAccepted(Boolean(comp.legalDeclarationAccepted));
    setCompPhoto(comp.photoDataUrl);
    setCompFormError(null);
    setShowCompForm(true);
  };

  const handleCompSponsorLogoUpload = async (file: File | null) => {
    if (!file) return;
    setCompSponsorLogoBusy(true);
    setCompFormError(null);
    try {
      let compressed = await compressImageFile(file, 480, 0.72);
      if (compressed.length > 240000) {
        compressed = await compressImageFile(file, 360, 0.56);
      }
      if (compressed.length > 245000) {
        throw new Error('Logo sponzora je prevelik. Izaberi manju sliku (PNG/JPG).');
      }
      setCompEventSponsorLogo(compressed);
    } catch (err) {
      setCompFormError(err instanceof Error ? err.message : 'Greška pri učitavanju loga sponzora.');
    } finally {
      setCompSponsorLogoBusy(false);
    }
  };

  const handleUseMyGpsForComp = () => {
    if (!navigator.geolocation) return;
    setCompLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCompLat(Number(pos.coords.latitude.toFixed(5)));
        setCompLng(Number(pos.coords.longitude.toFixed(5)));
        setCompLocating(false);
      },
      () => {
        setCompLocating(false);
      },
      { timeout: 8000 }
    );
  };

  const handleLocateCityForComp = async () => {
    const q = [compCity.trim(), compWaterName.trim()].filter(Boolean).join(' ');
    if (q.length < 2) return;
    setCompLocating(true);
    try {
      const results = await searchEuropeanLocations(compCity.trim() || compWaterName.trim(), lang);
      const preferred =
        results.find((r) => r.countryCode.toUpperCase() === compCountryCode.toUpperCase()) ||
        results[0];
      if (preferred) {
        setCompLat(Number(preferred.lat.toFixed(5)));
        setCompLng(Number(preferred.lng.toFixed(5)));
      }
    } finally {
      setCompLocating(false);
    }
  };

  const openTeamRegisterModal = (comp: FishingCompetition, preferredClubName?: string) => {
    setRegError(null);
    setRegGdprAccepted(false);
    if (preferredClubName && approvedPublicAssocs.some((a) => a.name === preferredClubName)) {
      setRegClubChoice(preferredClubName);
    } else if (preferredClubName) {
      setRegClubChoice('__custom__');
      setRegCustomClubName(preferredClubName);
    } else if (approvedOrMemberAssocs.length > 0) {
      setRegClubChoice(approvedOrMemberAssocs[0].name);
      setRegCustomClubName('');
    } else if (approvedPublicAssocs.length > 0) {
      setRegClubChoice(approvedPublicAssocs[0].name);
      setRegCustomClubName('');
    } else {
      setRegClubChoice('__custom__');
      setRegCustomClubName('');
    }
    setRegisterModalComp(comp);
  };

  const handleCompPhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setCompPhotoBusy(true);
    setCompFormError(null);
    try {
      const compressed = await compressPhotoForFirestore(file);
      setCompPhoto(compressed);
    } catch (err) {
      setCompFormError(err instanceof Error ? err.message : ui.errImgProc);
    } finally {
      setCompPhotoBusy(false);
    }
  };

  const handleCompSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCompFormError(null);
    setNotice(null);

    const cleanOrg = compOrganizerName.trim();
    const cleanTitle = compTitle.trim();
    const cleanWater = compWaterName.trim();
    const cleanCity = compCity.trim();
    const cleanPrizes = compPrizes.trim();
    const cleanRules = compRules.trim();
    const cleanPhone = compPhone.trim();
    const parsedFee = compEntryFee.trim() === '' ? 0 : Number(compEntryFee.replace(',', '.'));
    const parsedMax = Math.min(500, Math.max(1, Math.round(Number(compMaxTeams) || 25)));
    const chosenCountryName = getLocalizedCountryName(compCountryCode, 'en') || compCountryCode;

    if (cleanOrg.length < 2) {
      setCompFormError(ui.errOrgRequired);
      return;
    }
    if (cleanTitle.length < 2 || cleanWater.length < 2 || cleanCity.length < 2) {
      setCompFormError(ui.errCompFields);
      return;
    }
    if (cleanPrizes.length < 2 || cleanRules.length < 3 || cleanPhone.length < 3) {
      setCompFormError(ui.errCompDetails);
      return;
    }
    if (Number.isNaN(parsedFee) || parsedFee < 0 || parsedFee > 1000000) {
      setCompFormError(ui.errFeeInvalid);
      return;
    }
    if (compDiscipline === 'mesovito' && compCustomDiscipline.trim().length < 2) {
      setCompFormError(
        'Izabrao si „Ostalo“ za disciplinu — upiši tačan naziv tehnike pecanja (npr. Method feeder, Lov soma na bućku).'
      );
      return;
    }
    if (!compLegalAccepted) {
      setCompFormError(
        'Moraš potvrditi pravnu izjavu organizatora (tačnost podataka, saglasnost upravljača vode i poštovanje zakona o ribarstvu).'
      );
      return;
    }

    const cleanStartTime = compStartTime.trim() ? compStartTime.trim().slice(0, 10) : undefined;
    const safeDurationHours = Math.min(336, Math.max(1, Math.round(compDurationHours || 6)));
    const cleanEndDate = compEndDate.trim() ? compEndDate.trim().slice(0, 40) : undefined;
    const cleanEndTime = compEndTime.trim() ? compEndTime.trim().slice(0, 10) : undefined;
    const cleanRegDeadline = compRegDeadline.trim() ? compRegDeadline.trim().slice(0, 40) : undefined;
    const cleanCustomDiscipline =
      compDiscipline === 'mesovito' && compCustomDiscipline.trim()
        ? compCustomDiscipline.trim().slice(0, 60)
        : undefined;
    const cleanEventSponsor = compEventSponsor.trim() ? compEventSponsor.trim().slice(0, 100) : undefined;
    const cleanSponsorUrlRaw = compEventSponsorUrl.trim();
    const cleanEventSponsorUrl =
      cleanEventSponsor && cleanSponsorUrlRaw
        ? (/^https?:\/\//i.test(cleanSponsorUrlRaw)
            ? cleanSponsorUrlRaw
            : `https://${cleanSponsorUrlRaw}`
          ).slice(0, 300)
        : undefined;
    const cleanEventSponsorLogo = cleanEventSponsor ? compEventSponsorLogo : undefined;
    const effectiveScope: CompetitionScope = compScope;

    if (!editingComp && !isAdmin) {
      if (effectiveScope === 'udruzenje' && !compAssocId) {
        setCompFormError(
          'Samo odobreni predsednik ili ovlašćeni zamenik udruženja može objaviti lokalno takmičenje udruženja.'
        );
        return;
      }
      if (effectiveScope === 'asocijacija' && !compOrganizerEntityId) {
        setCompFormError(
          'Samo odobreni nacionalni savez / asocijacija (ili ovlašćeni zamenik) može objaviti Kup asocijacije.'
        );
        return;
      }
      if (effectiveScope === 'komercijalno' && !compOrganizerEntityId) {
        setCompFormError(
          'Samo odobreni organizator komercijalnog revira (ili ovlašćeni zamenik) može objaviti komercijalni kup.'
        );
        return;
      }
    }

    const invitedAssocsToSend =
      effectiveScope === 'udruzenje' && !editingComp && compAssocId
        ? invitableAssocsForCreate.filter((a) => compInvitedAssocIds.includes(a.id))
        : [];

    setCompSubmitting(true);
    try {
      let resolvedLat = compLat;
      let resolvedLng = compLng;
      if (resolvedLat === undefined || resolvedLng === undefined) {
        try {
          const geoResults = await searchEuropeanLocations(cleanCity || cleanWater, lang);
          const match =
            geoResults.find((r) => r.countryCode.toUpperCase() === compCountryCode.toUpperCase()) ||
            geoResults[0];
          if (match) {
            resolvedLat = Number(match.lat.toFixed(5));
            resolvedLng = Number(match.lng.toFixed(5));
          }
        } catch {
          // optional auto-geocode fallback
        }
      }

      if (editingComp) {
        await onUpdateCompetition(editingComp.id, {
          organizerName: cleanOrg.slice(0, 100),
          competitionScope: effectiveScope,
          eventKind: compEventKind,
          discipline: compDiscipline,
          customDiscipline: cleanCustomDiscipline,
          title: cleanTitle.slice(0, 120),
          waterName: cleanWater.slice(0, 100),
          countryCode: compCountryCode,
          countryName: chosenCountryName,
          city: cleanCity.slice(0, 80),
          eventDate: compEventDate.slice(0, 40),
          startTime: cleanStartTime,
          durationPreset: compDurationPreset,
          durationHours: safeDurationHours,
          endDate: cleanEndDate,
          endTime: cleanEndTime,
          registrationDeadline: cleanRegDeadline,
          entryFee: Math.round(parsedFee),
          currency: compCurrency,
          prizes: cleanPrizes.slice(0, 400),
          rulesAndConditions: cleanRules.slice(0, 600),
          maxTeams: parsedMax,
          eventSponsorName: cleanEventSponsor,
          eventSponsorLogoUrl: cleanEventSponsorLogo,
          eventSponsorUrl: cleanEventSponsorUrl,
          phone: cleanPhone.slice(0, 40),
          lat: resolvedLat,
          lng: resolvedLng,
          showOnMap: compShowOnMap,
          photoDataUrl: compPhoto,
          legalDeclarationAccepted: true,
          isActive: editingComp.isActive,
        });
        setNotice(isAdmin ? ui.savedCompAdmin : ui.savedCompPending);
        if (!isAdmin) {
          setPendingApprovalTitle(cleanTitle);
        }
      } else {
        await onCreateCompetition(
          {
            organizerName: cleanOrg.slice(0, 100),
            assocId: effectiveScope === 'udruzenje' ? compAssocId || undefined : undefined,
            organizerEntityId:
              effectiveScope === 'asocijacija' || effectiveScope === 'komercijalno'
                ? compOrganizerEntityId || undefined
                : undefined,
            competitionScope: effectiveScope,
            eventKind: compEventKind,
            discipline: compDiscipline,
            customDiscipline: cleanCustomDiscipline,
            title: cleanTitle.slice(0, 120),
            waterName: cleanWater.slice(0, 100),
            countryCode: compCountryCode,
            countryName: chosenCountryName,
            city: cleanCity.slice(0, 80),
            eventDate: compEventDate.slice(0, 40),
            startTime: cleanStartTime,
            durationPreset: compDurationPreset,
            durationHours: safeDurationHours,
            endDate: cleanEndDate,
            endTime: cleanEndTime,
            registrationDeadline: cleanRegDeadline,
            entryFee: Math.round(parsedFee),
            currency: compCurrency,
            prizes: cleanPrizes.slice(0, 400),
            rulesAndConditions: cleanRules.slice(0, 600),
            maxTeams: parsedMax,
            eventSponsorName: cleanEventSponsor,
            eventSponsorLogoUrl: cleanEventSponsorLogo,
            eventSponsorUrl: cleanEventSponsorUrl,
            listingTier: effectiveScope === 'komercijalno' ? 'demo_free' : undefined,
            phone: cleanPhone.slice(0, 40),
            lat: resolvedLat,
            lng: resolvedLng,
            showOnMap: compShowOnMap,
            photoDataUrl: compPhoto,
            legalDeclarationAccepted: true,
          },
          invitedAssocsToSend
        );
        const inviteSuffix =
          invitedAssocsToSend.length > 0
            ? ` Poslate su pozivnice za ${invitedAssocsToSend.length} udruženja.`
            : '';
        if (isAdmin) {
          setPendingApprovalTitle(null);
          setNotice(`${ui.savedCompAdmin}${inviteSuffix}`);
        } else {
          setPendingApprovalTitle(cleanTitle);
          setNotice(`${isSignedIn ? ui.savedCompPending : ui.savedCompLocal}${inviteSuffix}`);
        }
      }
      resetCompForm();
      setShowCompForm(false);
    } catch (err) {
      setCompFormError(err instanceof Error ? err.message : ui.errCompDetails);
    } finally {
      setCompSubmitting(false);
    }
  };

  const handleSendExtraInvites = async (comp: FishingCompetition) => {
    if (!onInviteAssociations || extraInviteIds.length === 0) return;
    const targets = approvedPublicAssocs.filter(
      (a) => extraInviteIds.includes(a.id) && a.id !== comp.assocId && Boolean(a.ownerId)
    );
    if (targets.length === 0) return;
    setExtraInviteBusy(true);
    try {
      await onInviteAssociations(comp, targets);
      setNotice(`Poslate su pozivnice za još ${targets.length} udruženja na "${comp.title}".`);
      setExtraInviteIds([]);
      setInviteDrawerCompId(null);
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Greška pri slanju pozivnica.');
    } finally {
      setExtraInviteBusy(false);
    }
  };

  const handleRespondInviteClick = async (
    inviteId: string,
    status: 'accepted' | 'declined'
  ) => {
    if (!onRespondInvitation) return;
    setRespondingInviteId(inviteId);
    try {
      await onRespondInvitation(inviteId, status);
      setNotice(
        status === 'accepted'
          ? 'Dolazak udruženja je potvrđen! Sada možete prijaviti klupsku ekipu.'
          : 'Pozivnica je označena kao odbijena.'
      );
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Greška pri odgovoru na pozivnicu.');
    } finally {
      setRespondingInviteId(null);
    }
  };

  const handleToggleRoster = async (comp: FishingCompetition) => {
    if (expandedRosterCompId === comp.id) {
      setExpandedRosterCompId(null);
      return;
    }
    setExpandedRosterCompId(comp.id);
    setLoadingRosterId(comp.id);
    try {
      await onLoadRegistrations(comp);
    } finally {
      setLoadingRosterId(null);
    }
  };

  const handleCopyRoster = async (comp: FishingCompetition, regs: CompetitionRegistration[]) => {
    const header = `${comp.title} (${comp.eventDate}${comp.startTime ? ` · ${comp.startTime}` : ''} · ${comp.waterName}, ${comp.city})`;
    const lines = regs.map((r, idx) => {
      const club = r.clubName ? ` (${r.clubName})` : '';
      const phone = r.contactPhone ? ` · Tel: ${r.contactPhone}` : '';
      const note = r.membersNote ? ` · Napomena: ${r.membersNote}` : '';
      return `${idx + 1}. ${r.teamName}${club} — Kapiten: ${r.captainName} (${r.membersCount} čl.)${phone}${note}`;
    });
    const text = `${header}\nPrijavljene ekipe (${regs.length}/${comp.maxTeams}):\n${lines.join('\n')}`;
    try {
      await navigator.clipboard.writeText(text);
      setNotice(`Startna lista (${regs.length} ekipa) je kopirana — možeš je nalepiti u Viber/WhatsApp.`);
    } catch {
      setNotice('Nije moguće automatski kopirati spisak na ovom uređaju. Koristi dugme Preuzmi CSV.');
    }
  };

  const handleDownloadRosterCsv = (comp: FishingCompetition, regs: CompetitionRegistration[]) => {
    const csvEscape = (val?: string | number) => {
      const str = String(val ?? '').replace(/"/g, '""');
      return `"${str}"`;
    };
    const rows = [
      ['Rb', 'Ekipa', 'Udruzenje/Klub', 'Kapiten', 'Broj clanova', 'Telefon', 'Napomena'],
      ...regs.map((r, idx) => [
        idx + 1,
        r.teamName,
        r.clubName || '',
        r.captainName,
        r.membersCount,
        r.contactPhone || '',
        r.membersNote || '',
      ]),
    ];
    const csvContent = '\uFEFF' + rows.map((row) => row.map(csvEscape).join(',')).join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const safeSlug = comp.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 40);
    link.download = `startna-lista-${safeSlug || comp.id}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setNotice(`CSV fajl sa ${regs.length} prijavljenih ekipa je preuzet.`);
  };

  const handleSaveResultsInline = async (compId: string) => {
    if (!onSaveCompetitionResults) return;
    setResultsBusy(true);
    try {
      await onSaveCompetitionResults(compId, resultsDraft);
      setEditingResultsCompId(null);
      setNotice(
        resultsDraft.trim()
          ? 'Zvanični rezultati takmičenja su sačuvani i prikazani ribolovcima.'
          : 'Rezultati su uklonjeni sa kartice takmičenja.'
      );
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Greška pri čuvanju rezultata.');
    } finally {
      setResultsBusy(false);
    }
  };

  const handleSubmitCompReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportModalComp || !onReportCompetition) return;
    setReportError(null);
    setReportSubmitting(true);
    try {
      await onReportCompetition(reportModalComp, {
        reason: reportReason,
        details: reportDetails.trim() || undefined,
      });
      setNotice('Prijava takmičenja je poslata administratoru na proveru. Hvala na brizi za zajednicu.');
      setReportModalComp(null);
      setReportDetails('');
      setReportReason('lazno_takmicenje');
    } catch (err) {
      setReportError(err instanceof Error ? err.message : 'Greška pri slanju prijave.');
    } finally {
      setReportSubmitting(false);
    }
  };

  const handleTeamSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!registerModalComp) return;
    setRegError(null);
    const chosenClub =
      regClubChoice === '__custom__' ? regCustomClubName.trim() : regClubChoice.trim();
    const team = regTeamName.trim();
    const captain = regCaptainName.trim();
    const phone = regPhone.trim();
    const count = Math.min(20, Math.max(1, Math.round(Number(regMembersCount) || 1)));

    if (team.length < 2 || captain.length < 2 || phone.length < 3) {
      setRegError(ui.errTeamRequired);
      return;
    }
    if (!regGdprAccepted) {
      setRegError(
        'Moraš potvrditi saglasnost da se kontakt telefon kapitena prosledi isključivo organizatoru takmičenja.'
      );
      return;
    }

    setRegSubmitting(true);
    try {
      await onRegisterTeam(registerModalComp, {
        clubName: chosenClub ? chosenClub.slice(0, 100) : undefined,
        teamName: team.slice(0, 100),
        captainName: captain.slice(0, 80),
        membersCount: count,
        membersNote: regMembersNote.trim() ? regMembersNote.trim().slice(0, 200) : undefined,
        contactPhone: phone.slice(0, 40),
      });
      setNotice(`${ui.teamSuccessPrefix} "${team}"`);
      setExpandedRosterCompId(registerModalComp.id);
      setRegisterModalComp(null);
      setRegTeamName('');
      setRegCaptainName('');
      setRegMembersCount('2');
      setRegMembersNote('');
      setRegPhone('');
      setRegCustomClubName('');
      setRegGdprAccepted(false);
    } catch (err) {
      setRegError(err instanceof Error ? err.message : ui.errTeamRequired);
    } finally {
      setRegSubmitting(false);
    }
  };

  // Water Form Helpers
  const resetWaterForm = () => {
    setEditingWater(null);
    setWaterKind('jezero');
    setWaterName('');
    setWaterCountryCode(resolveDefaultCountry(activeCountryCode));
    setWaterCity('');
    setWaterSpecies('');
    setWaterPrice('');
    setWaterCurrency(lang === 'sr' ? 'RSD' : 'EUR');
    setWaterRules('');
    setWaterFacilities('');
    setWaterPhone('');
    setWaterPhoto(undefined);
    setWaterFormError(null);
  };

  const openEditWaterForm = (w: CommercialWater) => {
    setEditingWater(w);
    setWaterKind(w.waterKind);
    setWaterName(w.name);
    setWaterCountryCode(w.countryCode || resolveDefaultCountry(activeCountryCode));
    setWaterCity(w.city);
    setWaterSpecies(w.fishSpecies);
    setWaterPrice(w.dailyTicketPrice > 0 ? String(w.dailyTicketPrice) : '');
    setWaterCurrency(w.currency);
    setWaterRules(w.rulesAndConditions);
    setWaterFacilities(w.facilities || '');
    setWaterPhone(w.phone);
    setWaterPhoto(w.photoDataUrl);
    setWaterFormError(null);
    setShowWaterForm(true);
  };

  const handleWaterPhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setWaterPhotoBusy(true);
    setWaterFormError(null);
    try {
      const compressed = await compressPhotoForFirestore(file);
      setWaterPhoto(compressed);
    } catch (err) {
      setWaterFormError(err instanceof Error ? err.message : ui.errImgProc);
    } finally {
      setWaterPhotoBusy(false);
    }
  };

  const handleWaterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setWaterFormError(null);
    setNotice(null);

    const cleanName = waterName.trim();
    const cleanCity = waterCity.trim();
    const cleanSpecies = waterSpecies.trim();
    const cleanRules = waterRules.trim();
    const cleanFacilities = waterFacilities.trim();
    const cleanPhone = waterPhone.trim();
    const parsedPrice = waterPrice.trim() === '' ? 0 : Number(waterPrice.replace(',', '.'));
    const chosenCountryName = getLocalizedCountryName(waterCountryCode, 'en') || waterCountryCode;

    if (cleanName.length < 2 || cleanCity.length < 2 || cleanSpecies.length < 2) {
      setWaterFormError(ui.errWaterFields);
      return;
    }
    if (cleanRules.length < 3 || cleanPhone.length < 3) {
      setWaterFormError(ui.errWaterRules);
      return;
    }
    if (Number.isNaN(parsedPrice) || parsedPrice < 0 || parsedPrice > 1000000) {
      setWaterFormError(ui.errWaterPrice);
      return;
    }

    setWaterSubmitting(true);
    try {
      let waterLat = editingWater?.lat;
      let waterLng = editingWater?.lng;
      if (waterLat === undefined || waterLng === undefined) {
        try {
          const geoResults = await searchEuropeanLocations(cleanCity || cleanName, lang);
          const match =
            geoResults.find((r) => r.countryCode.toUpperCase() === waterCountryCode.toUpperCase()) ||
            geoResults[0];
          if (match) {
            waterLat = Number(match.lat.toFixed(5));
            waterLng = Number(match.lng.toFixed(5));
          }
        } catch {
          // optional auto-geocode fallback
        }
      }

      if (editingWater) {
        await onUpdateWater(editingWater.id, {
          waterKind,
          name: cleanName.slice(0, 120),
          countryCode: waterCountryCode,
          countryName: chosenCountryName,
          city: cleanCity.slice(0, 80),
          fishSpecies: cleanSpecies.slice(0, 160),
          dailyTicketPrice: Math.round(parsedPrice),
          currency: waterCurrency,
          rulesAndConditions: cleanRules.slice(0, 600),
          facilities: cleanFacilities ? cleanFacilities.slice(0, 160) : undefined,
          phone: cleanPhone.slice(0, 40),
          lat: waterLat,
          lng: waterLng,
          photoDataUrl: waterPhoto,
          isActive: editingWater.isActive,
        });
        setNotice(ui.savedWaterUpdated);
      } else {
        await onCreateWater({
          organizerEntityId: eligibleCommercialOrgs[0]?.id,
          waterKind,
          name: cleanName.slice(0, 120),
          countryCode: waterCountryCode,
          countryName: chosenCountryName,
          city: cleanCity.slice(0, 80),
          fishSpecies: cleanSpecies.slice(0, 160),
          dailyTicketPrice: Math.round(parsedPrice),
          currency: waterCurrency,
          rulesAndConditions: cleanRules.slice(0, 600),
          facilities: cleanFacilities ? cleanFacilities.slice(0, 160) : undefined,
          phone: cleanPhone.slice(0, 40),
          lat: waterLat,
          lng: waterLng,
          photoDataUrl: waterPhoto,
        });
        setNotice(isSignedIn ? ui.savedWaterCloud : ui.savedWaterLocal);
      }
      resetWaterForm();
      setShowWaterForm(false);
    } catch (err) {
      setWaterFormError(err instanceof Error ? err.message : ui.errWaterRules);
    } finally {
      setWaterSubmitting(false);
    }
  };

  const scopedCompetitions = useMemo(() => {
    if (isAllMode) return competitions;
    return competitions.filter((comp) => {
      const scope = resolveCompetitionScope(comp);
      return isClubMode ? scope !== 'komercijalno' : scope === 'komercijalno';
    });
  }, [competitions, isClubMode, isAllMode]);

  const visibleCompetitionsCount = useMemo(() => {
    return scopedCompetitions.filter((comp) => {
      const isOwner = Boolean(
        (currentUserId && comp.ownerId === currentUserId) ||
          (!currentUserId && comp.ownerId === 'local')
      );
      const approval = comp.approvalStatus || 'approved';
      return approval === 'approved' || isOwner || isAdmin;
    }).length;
  }, [scopedCompetitions, currentUserId, isAdmin]);

  const todayIsoDate = new Date().toISOString().slice(0, 10);

  const filteredCompetitions = useMemo(() => {
    const q = compSearch.trim().toLowerCase();
    const list = scopedCompetitions.filter((comp) => {
      const isOwner = Boolean(
        (currentUserId && comp.ownerId === currentUserId) ||
          (!currentUserId && comp.ownerId === 'local')
      );
      const approval = comp.approvalStatus || 'approved';
      if (approval !== 'approved' && !isOwner && !isAdmin) return false;
      const scope = resolveCompetitionScope(comp);
      if (compScopeFilter !== 'sve' && scope !== compScopeFilter) return false;
      if (compKindFilter !== 'sve' && comp.eventKind !== compKindFilter) return false;
      if (
        compTimeFilter === 'uzivo' &&
        comp.liveStatus !== 'live' &&
        comp.liveStatus !== 'weighing'
      ) {
        return false;
      }
      if (compTimeFilter === 'predstojeca' && comp.eventDate && comp.eventDate < todayIsoDate) {
        return false;
      }
      if (compTimeFilter === 'zavrsena' && (!comp.eventDate || comp.eventDate >= todayIsoDate)) {
        return false;
      }
      if (compTimeFilter === 'sa_izvestajem' && !comp.officialReport && !comp.resultsSummary) {
        return false;
      }
      if (compDurationFilter === 'jednodnevno' && isMultiDayCompetition(comp)) return false;
      if (compDurationFilter === 'visednevno' && !isMultiDayCompetition(comp)) return false;
      if (compDiscFilter !== 'sve' && comp.discipline !== compDiscFilter) return false;
      if (compCountryFilter !== 'ALL') {
        const compCode = (comp.countryCode || 'RS').toUpperCase();
        if (compCode !== compCountryFilter) return false;
      }
      if (!q) return true;
      const localizedCountry = getLocalizedCountryName(comp.countryCode, lang).toLowerCase();
      return (
        comp.title.toLowerCase().includes(q) ||
        comp.organizerName.toLowerCase().includes(q) ||
        comp.waterName.toLowerCase().includes(q) ||
        comp.city.toLowerCase().includes(q) ||
        (comp.customDiscipline || '').toLowerCase().includes(q) ||
        (comp.eventSponsorName || '').toLowerCase().includes(q) ||
        (comp.countryName || '').toLowerCase().includes(q) ||
        localizedCountry.includes(q) ||
        comp.prizes.toLowerCase().includes(q)
      );
    });
    return [...list].sort((a, b) => {
      const aLive = a.liveStatus === 'live' || a.liveStatus === 'weighing' ? 0 : 1;
      const bLive = b.liveStatus === 'live' || b.liveStatus === 'weighing' ? 0 : 1;
      if (aLive !== bLive) return aLive - bLive;
      const aPast = Boolean(a.eventDate && a.eventDate < todayIsoDate);
      const bPast = Boolean(b.eventDate && b.eventDate < todayIsoDate);
      if (aPast !== bPast) return aPast ? 1 : -1;
      if (!aPast && !isClubMode) {
        const aFeat = a.listingTier === 'paid_featured' ? 0 : 1;
        const bFeat = b.listingTier === 'paid_featured' ? 0 : 1;
        if (aFeat !== bFeat) return aFeat - bFeat;
      }
      if (!aPast) return (a.eventDate || '').localeCompare(b.eventDate || '');
      return (b.eventDate || '').localeCompare(a.eventDate || '');
    });
  }, [
    scopedCompetitions,
    isClubMode,
    compScopeFilter,
    compKindFilter,
    compTimeFilter,
    compDurationFilter,
    compDiscFilter,
    compCountryFilter,
    compSearch,
    currentUserId,
    isAdmin,
    lang,
    todayIsoDate,
  ]);

  const approvedMyCommercialOrganizer = useMemo(
    () => eligibleCommercialOrgs[0] || null,
    [eligibleCommercialOrgs]
  );

  const myOwnedCommercialComps = useMemo(
    () =>
      competitions.filter(
        (c) =>
          resolveCompetitionScope(c) === 'komercijalno' &&
          Boolean(
            currentUserId &&
              (c.ownerId === currentUserId ||
                (c.organizerEntityId &&
                  eligibleCommercialOrgs.some((o) => o.id === c.organizerEntityId)))
          )
      ),
    [competitions, currentUserId, eligibleCommercialOrgs]
  );

  const filteredWaters = useMemo(() => {
    const q = waterSearch.trim().toLowerCase();
    return waters.filter((w) => {
      if (waterKindFilter !== 'sve' && w.waterKind !== waterKindFilter) return false;
      if (waterCountryFilter !== 'ALL') {
        const wCode = (w.countryCode || 'RS').toUpperCase();
        if (wCode !== waterCountryFilter) return false;
      }
      if (!q) return true;
      const localizedCountry = getLocalizedCountryName(w.countryCode, lang).toLowerCase();
      return (
        w.name.toLowerCase().includes(q) ||
        w.city.toLowerCase().includes(q) ||
        (w.countryName || '').toLowerCase().includes(q) ||
        localizedCountry.includes(q) ||
        w.fishSpecies.toLowerCase().includes(q) ||
        w.rulesAndConditions.toLowerCase().includes(q)
      );
    });
  }, [waters, waterKindFilter, waterCountryFilter, waterSearch, lang]);

  const liveCompetitions = useMemo(
    () =>
      scopedCompetitions.filter((comp) => {
        const approval = comp.approvalStatus || 'approved';
        if (approval !== 'approved' && !isAdmin) return false;
        return comp.liveStatus === 'live' || comp.liveStatus === 'weighing';
      }),
    [scopedCompetitions, isAdmin]
  );

  const activeLeaguesCount = useMemo(
    () => leagues.filter((l) => l.isActive).length,
    [leagues]
  );

  const heroImage =
    subTab === 'competitions'
      ? '/src/assets/images/fishing_competition_banner_1794919521228.jpg'
      : '/src/assets/images/commercial_lake_banner_1794919520360.jpg';

  return (
    <div className="space-y-6">
      {/* General Sponsor Banner — ONLY in Commercial Waters & Cups mode */}
      {!isClubMode && (
        <SponsorBannerSlot
          banners={sponsorBanners}
          activeCountryCode={activeCountryCode}
          placementFilter="commercial_waters"
          generalSponsorMode
          isAdmin={isAdmin}
          onOpenAdmin={onOpenAdmin}
        />
      )}

      {/* 4 Pure Informative Sub-Tabs: Calendar | Live | Leagues | Commercial Waters */}
      {!isClubMode && (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div
            role="tablist"
            aria-label={m.competitions.title}
            className="inline-flex flex-wrap gap-1.5 rounded-2xl border border-[#DDE3DA] bg-white p-1.5 shadow-xs"
          >
            <button
              type="button"
              role="tab"
              aria-selected={subTab === 'competitions'}
              onClick={() => setSubTab('competitions')}
              className={`inline-flex min-h-[42px] items-center gap-2 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap tabular-nums ${
                subTab === 'competitions'
                  ? 'bg-[#B45309] text-white shadow-xs'
                  : 'text-[#47554E] hover:bg-[#F7F8F5] hover:text-[#141E19]'
              }`}
            >
              <Calendar className="h-4 w-4 shrink-0" aria-hidden="true" />
              {pb.subTabCompCalendar} ({visibleCompetitionsCount})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={subTab === 'live'}
              onClick={() => setSubTab('live')}
              className={`inline-flex min-h-[42px] items-center gap-2 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap tabular-nums ${
                subTab === 'live'
                  ? 'bg-[#DC2626] text-white shadow-xs'
                  : liveCompetitions.length > 0
                    ? 'bg-[#FEF2F2] text-[#991B1B] hover:bg-[#FEE2E2]'
                    : 'text-[#47554E] hover:bg-[#F7F8F5] hover:text-[#141E19]'
              }`}
            >
              <Radio className="h-4 w-4 shrink-0" aria-hidden="true" />
              {pb.subTabCompLive} ({liveCompetitions.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={subTab === 'leagues'}
              onClick={() => setSubTab('leagues')}
              className={`inline-flex min-h-[42px] items-center gap-2 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap tabular-nums ${
                subTab === 'leagues'
                  ? 'bg-[#134E3A] text-white shadow-xs'
                  : 'text-[#47554E] hover:bg-[#F7F8F5] hover:text-[#141E19]'
              }`}
            >
              <Trophy className="h-4 w-4 shrink-0" aria-hidden="true" />
              {pb.subTabCompLeagues} ({activeLeaguesCount})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={subTab === 'waters'}
              onClick={() => setSubTab('waters')}
              className={`inline-flex min-h-[42px] items-center gap-2 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap tabular-nums ${
                subTab === 'waters'
                  ? 'bg-[#134E3A] text-white shadow-xs'
                  : 'text-[#47554E] hover:bg-[#F7F8F5] hover:text-[#141E19]'
              }`}
            >
              <Waves className="h-4 w-4 shrink-0" aria-hidden="true" />
              {pb.subTabCompCommercial} ({waters.length})
            </button>
          </div>

          {canPublishAnyCompetition && onOpenRegistrations && (
            <button
              type="button"
              onClick={onOpenRegistrations}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#134E3A]/35 bg-[#EEF2EC] px-3.5 py-2 text-xs font-semibold text-[#134E3A] hover:bg-[#DDE7DF] whitespace-nowrap"
            >
              <Building2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              {lang === 'sr' ? 'Upravljaj organizacijom →' : 'Manage Organization →'}
            </button>
          )}
        </div>
      )}

      {/* Private Commercial Organizer Dashboard — visible ONLY to verified/approved organizer */}
      {!isClubMode &&
        isSignedIn &&
        approvedMyCommercialOrganizer &&
        subTab === 'competitions' &&
        onSaveCommercialTeamRecord &&
        onDeleteCommercialTeamRecord && (
          <CommercialOrganizerDashboard
            organizer={approvedMyCommercialOrganizer}
            myCompetitions={myOwnedCommercialComps}
            registrationsByComp={registrationsByComp}
            records={commercialTeamRecords}
            onSaveRecord={onSaveCommercialTeamRecord}
            onDeleteRecord={onDeleteCommercialTeamRecord}
          />
        )}

      {notice && (
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#134E3A]/30 bg-[#EEF2EC] px-4 py-3 text-xs font-medium text-[#141E19]">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#134E3A]" aria-hidden="true" />
            <span>{notice}</span>
          </div>
          <button
            type="button"
            onClick={() => setNotice(null)}
            className="text-xs font-semibold text-[#134E3A] underline shrink-0"
          >
            {ui.okBtn}
          </button>
        </div>
      )}

      {pendingApprovalTitle && !isAdmin && (
        <section className="flex flex-col gap-3 rounded-2xl border border-[#B45309]/40 bg-[#FEF3C7]/60 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-2.5 text-xs text-[#141E19]">
            <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#B45309]" aria-hidden="true" />
            <div>
              <p className="font-bold">
                "{pendingApprovalTitle}" — {ui.pendingTitleSuffix}
              </p>
              <p className="mt-0.5 text-[#47554E]">
                {m.competitions.pendingAdminContactNote} ({SUPER_ADMIN_EMAIL})
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <a
              href={`mailto:${SUPER_ADMIN_EMAIL}?subject=${encodeURIComponent(
                `Competition Approval: ${pendingApprovalTitle}`
              )}`}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#B45309] px-3.5 text-xs font-semibold text-white hover:bg-[#92400E] whitespace-nowrap"
            >
              <Mail className="h-3.5 w-3.5" aria-hidden="true" />
              {ui.contactAdminBtn}
            </a>
            <button
              type="button"
              onClick={() => setPendingApprovalTitle(null)}
              className="min-h-[38px] rounded-xl border border-[#DDE3DA] bg-white px-3 text-xs font-semibold text-[#47554E]"
            >
              {ui.closeBtn}
            </button>
          </div>
        </section>
      )}

      {/* Incoming Association Invitations Panel */}
      {(isClubMode || isAllMode) && myIncomingInvitations.length > 0 && (
        <section className="rounded-2xl border border-[#134E3A]/35 bg-white p-4 sm:p-5 shadow-xs space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Send className="h-4 w-4 text-[#134E3A]" aria-hidden="true" />
              <h2 className="font-display text-base font-bold text-[#141E19]">
                Pozivnice za tvoja udruženja ({myIncomingInvitations.length})
              </h2>
            </div>
            <span className="text-[11px] font-semibold text-[#5C6B63]">
              Predsednik udruženja može jednim klikom potvrditi dolazak
            </span>
          </div>

          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
            {myIncomingInvitations.map((inv) => {
              const targetComp = competitions.find((c) => c.id === inv.compId);
              const canRespond = Boolean(
                isAdmin || (currentUserId && inv.targetAssocOwnerId === currentUserId)
              );
              const statusBadge =
                inv.status === 'accepted'
                  ? { label: 'Dolazak potvrđen', cls: 'bg-[#ECFDF5] text-[#065F46]' }
                  : inv.status === 'declined'
                    ? { label: 'Odbijeno', cls: 'bg-[#FEE2E2] text-[#991B1B]' }
                    : { label: 'Čeka odgovor', cls: 'bg-[#FEF3C7] text-[#92400E]' };

              return (
                <div
                  key={inv.id}
                  className="flex flex-col justify-between gap-2.5 rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] p-3.5 text-xs"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <span className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${statusBadge.cls}`}>
                        {statusBadge.label}
                      </span>
                      <span className="font-mono text-[11px] font-semibold text-[#134E3A]">
                        {inv.eventDate}
                      </span>
                    </div>
                    <p className="font-display text-sm font-bold text-[#141E19]">{inv.compTitle}</p>
                    <p className="text-[#47554E]">
                      Poziva: <strong>{inv.hostAssocName}</strong> → Za:{' '}
                      <strong className="text-[#134E3A]">{inv.targetAssocName}</strong>
                    </p>
                    <p className="text-[11px] text-[#5C6B63]">
                      {inv.waterName} · {inv.city}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-[#E6ECE3]">
                    {canRespond && onRespondInvitation && (
                      <>
                        <button
                          type="button"
                          disabled={respondingInviteId === inv.id || inv.status === 'accepted'}
                          onClick={() => handleRespondInviteClick(inv.id, 'accepted')}
                          className="inline-flex min-h-[34px] items-center gap-1 rounded-lg bg-[#134E3A] px-2.5 text-[11px] font-semibold text-white hover:bg-[#0F3F2F] disabled:opacity-45"
                        >
                          <Check className="h-3 w-3" aria-hidden="true" />
                          Potvrdi dolazak
                        </button>
                        <button
                          type="button"
                          disabled={respondingInviteId === inv.id || inv.status === 'declined'}
                          onClick={() => handleRespondInviteClick(inv.id, 'declined')}
                          className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-[#FCA5A5] bg-white px-2.5 text-[11px] font-semibold text-[#991B1B] hover:bg-[#FEF2F2] disabled:opacity-45"
                        >
                          <X className="h-3 w-3" aria-hidden="true" />
                          Ne možemo doći
                        </button>
                      </>
                    )}
                    {targetComp &&
                      inv.status !== 'declined' &&
                      targetComp.isActive &&
                      (targetComp.approvalStatus || 'approved') === 'approved' && (
                        <button
                          type="button"
                          onClick={() => openTeamRegisterModal(targetComp, inv.targetAssocName)}
                          className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-[#134E3A]/35 bg-white px-2.5 text-[11px] font-semibold text-[#134E3A] hover:bg-[#EEF2EC]"
                        >
                          <UserPlus className="h-3 w-3" aria-hidden="true" />
                          Prijavi ekipu kluba
                        </button>
                      )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Header: Compact for Competitions, 2-Column Editorial Hero for Waters */}
      {subTab === 'competitions' && (
        <section className="rounded-2xl border border-[#DDE3DA] bg-white p-4 sm:p-5 shadow-xs space-y-3">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#134E3A]">
                {ui.heroOverlineComp}
              </p>
              <h1 className="mt-0.5 font-display text-xl sm:text-2xl font-bold tracking-tight text-[#141E19]">
                {pb.subTabCompCalendar}
              </h1>
              <p className="mt-1 text-xs sm:text-sm text-[#47554E] max-w-2xl">
                {lang === 'sr'
                  ? 'Pregled svih lokalnih takmičenja udruženja, kupova saveza i komercijalnih kupova sa prijavama ekipa, mapom i rezultatima.'
                  : 'Browse club competitions, association cups, and commercial matches with schedules, team rosters, and live results.'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              {canPublishAnyCompetition && (
                <button
                  type="button"
                  onClick={() => {
                    if (showCompForm && !editingComp) {
                      setShowCompForm(false);
                    } else {
                      openCreateCompForm();
                    }
                  }}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#134E3A] px-4 py-2 text-xs sm:text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#0F3F2F]"
                >
                  {showCompForm && !editingComp ? (
                    <>
                      <X className="h-4 w-4" aria-hidden="true" />
                      {ui.closeFormBtn}
                    </>
                  ) : (
                    <>
                      <Plus className="h-4 w-4" aria-hidden="true" />
                      {ui.createCompTitle}
                    </>
                  )}
                </button>
              )}
              <span className="text-xs text-[#5C6B63] tabular-nums">
                <strong className="text-[#141E19]">{visibleCompetitionsCount}</strong> {ui.compCountSuffix}
              </span>
            </div>
          </div>
        </section>
      )}

      {subTab === 'waters' && (
        <section className="overflow-hidden rounded-2xl border border-[#DDE3DA] bg-white shadow-xs">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
            <div className="flex flex-col justify-between p-5 sm:p-7 lg:col-span-7 space-y-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#134E3A]">
                  {ui.heroOverlineWater}
                </p>
                <h1 className="mt-1.5 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#141E19] text-balance">
                  {ui.heroTitleWater}
                </h1>
                <p className="mt-2 text-sm leading-relaxed text-[#47554E] max-w-2xl">
                  {ui.heroDescWater}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {canPublishWater && (
                  <button
                    type="button"
                    onClick={() => {
                      if (showWaterForm && !editingWater) {
                        setShowWaterForm(false);
                      } else {
                        resetWaterForm();
                        setShowWaterForm(true);
                      }
                    }}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#134E3A] px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#0F3F2F]"
                  >
                    {showWaterForm && !editingWater ? (
                      <>
                        <X className="h-4 w-4" aria-hidden="true" />
                        {ui.closeFormBtn}
                      </>
                    ) : (
                      <>
                        <Plus className="h-4 w-4" aria-hidden="true" />
                        {m.competitions.newWaterBtn}
                      </>
                    )}
                  </button>
                )}

                <div className="flex items-center gap-3 text-xs text-[#5C6B63] tabular-nums">
                  <span>
                    <strong className="text-[#141E19]">{waters.length}</strong> {ui.watersCountSuffix}
                  </span>
                </div>
              </div>
            </div>

            <div className="relative min-h-[210px] lg:col-span-5 bg-[#EEF2EC]">
              <img
                src={heroImage}
                alt={m.competitions.title}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover lg:absolute lg:inset-0"
              />
            </div>
          </div>
        </section>
      )}

      {/* ==================== TAB: PRATI UŽIVO (LIVE MATCHES) ==================== */}
      {subTab === 'live' && (
        <section className="space-y-4">
          <div className="rounded-2xl border border-[#FCA5A5] bg-[#FEF2F2] p-4 sm:p-5">
            <div className="flex items-center gap-2">
              <Radio className="h-5 w-5 text-[#DC2626] animate-pulse" aria-hidden="true" />
              <h2 className="font-display text-lg font-bold text-[#141E19]">{pb.subTabCompLive}</h2>
            </div>
            <p className="mt-1 text-xs text-[#47554E]">
              {lang === 'sr'
                ? 'Takmičenja koja su trenutno u toku ili na merenju ulova — prati javljanja sa staze i prolazne rezultate uživo.'
                : 'Competitions currently in progress or at weigh-in — follow live match reports and sector updates.'}
            </p>
          </div>

          {liveCompetitions.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#DDE3DA] bg-white p-8 text-center space-y-3">
              <Radio className="mx-auto h-8 w-8 text-[#94A39B]" aria-hidden="true" />
              <p className="text-sm font-semibold text-[#141E19]">
                {lang === 'sr'
                  ? 'Trenutno nema aktivnih takmičenja uživo.'
                  : 'No competitions are broadcasting live right now.'}
              </p>
              <button
                type="button"
                onClick={() => setSubTab('competitions')}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#134E3A] px-4 text-xs font-semibold text-white hover:bg-[#0F3F2F]"
              >
                <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                {pb.subTabCompCalendar}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {liveCompetitions.map((comp) => (
                <article
                  key={comp.id}
                  className="rounded-2xl border border-[#FCA5A5] bg-white p-5 shadow-xs space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#DC2626] px-2.5 py-1 text-[11px] font-bold text-white">
                      <Radio className="h-3 w-3 animate-pulse" aria-hidden="true" />
                      {comp.liveStatus === 'weighing'
                        ? lang === 'sr'
                          ? 'MERENJE U TOKU'
                          : 'WEIGH-IN'
                        : lang === 'sr'
                          ? 'UŽIVO'
                          : 'LIVE'}
                    </span>
                    <span className="font-mono text-xs text-[#5C6B63]">{comp.eventDate}</span>
                  </div>
                  <h3 className="font-display text-base font-bold text-[#141E19]">{comp.title}</h3>
                  <p className="text-xs text-[#47554E]">
                    <strong className="text-[#141E19]">{comp.waterName}</strong> · {comp.city} · {comp.organizerName}
                  </p>
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setLiveCenterModalState({ compId: comp.id, tab: 'feed' })}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#DC2626] px-4 text-xs font-bold text-white hover:bg-[#B91C1C]"
                    >
                      <Radio className="h-3.5 w-3.5" aria-hidden="true" />
                      {lang === 'sr' ? 'Otvori prenos uživo' : 'Open Live Feed'}
                    </button>
                    {onShowCompetitionOnMap && comp.lat != null && comp.lng != null && (
                      <button
                        type="button"
                        onClick={() => onShowCompetitionOnMap(comp)}
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs font-semibold text-[#134E3A] hover:bg-[#EEF2EC]"
                      >
                        <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                        {ui.showMapBtn}
                      </button>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {/* ==================== TAB: LIGE I TABELE ==================== */}
      {subTab === 'leagues' && onCreateLeague && onUpdateLeagueEntries && onDeleteLeague && (
        <CompetitionLeagueBoard
          scope="all"
          leagues={leagues}
          memberships={memberships}
          activeCountryCode={activeCountryCode}
          currentUserId={currentUserId}
          isSignedIn={isSignedIn}
          isAdmin={isAdmin}
          canCreateLeague={canPublishAnyCompetition}
          onSignIn={onSignIn}
          onCreateLeague={onCreateLeague}
          onUpdateLeagueEntries={onUpdateLeagueEntries}
          onDeleteLeague={onDeleteLeague}
        />
      )}

      {/* ==================== TAB 1: COMPETITIONS & CUPS ==================== */}
      {subTab === 'competitions' && (
        <div className="space-y-6">
          {/* Competition Create / Edit Form */}
          {showCompForm && (
            <section className="rounded-2xl border border-[#134E3A]/30 bg-white p-5 sm:p-6 shadow-xs">
              <div className="flex items-center justify-between gap-3 border-b border-[#DDE3DA] pb-3">
                <h2 className="font-display text-lg font-bold text-[#141E19]">
                  {editingComp ? ui.editCompTitle : ui.createCompTitle}
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    resetCompForm();
                    setShowCompForm(false);
                  }}
                  className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl border border-[#DDE3DA] text-[#5C6B63] hover:bg-[#F7F8F5]"
                  aria-label={ui.closeBtn}
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <form onSubmit={handleCompSubmit} className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
                <div className="space-y-4">
                  {/* Unified Verified Scope Picker (Lokalno udruženje / Savez-Asocijacija / Komercijalno) */}
                  <div className="space-y-3">
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                      <button
                        type="button"
                        disabled={!canPublishClubComp}
                        onClick={() => {
                          setCompScope('udruzenje');
                          setCompEventKind('takmicenje');
                          setCompOrganizerEntityId('');
                          if (eligibleAssocs[0]) {
                            setCompAssocId(eligibleAssocs[0].id);
                            setCompOrganizerName(eligibleAssocs[0].name);
                          }
                        }}
                        className={`min-h-[44px] rounded-xl border px-3 py-2 text-xs font-bold transition-colors disabled:opacity-40 ${
                          compScope === 'udruzenje'
                            ? 'border-[#134E3A] bg-[#134E3A] text-white'
                            : 'border-[#DDE3DA] bg-[#F7F8F5] text-[#47554E]'
                        }`}
                      >
                        Lokalno udruženje (Besplatno)
                      </button>
                      <button
                        type="button"
                        disabled={!canPublishFedComp}
                        onClick={() => {
                          setCompScope('asocijacija');
                          setCompEventKind('asocijacija_kup');
                          setCompAssocId('');
                          if (eligibleFederations[0]) {
                            setCompOrganizerEntityId(eligibleFederations[0].id);
                            setCompOrganizerName(eligibleFederations[0].name);
                          }
                        }}
                        className={`min-h-[44px] rounded-xl border px-3 py-2 text-xs font-bold transition-colors disabled:opacity-40 ${
                          compScope === 'asocijacija'
                            ? 'border-[#1D4ED8] bg-[#1D4ED8] text-white'
                            : 'border-[#DDE3DA] bg-[#F7F8F5] text-[#47554E]'
                        }`}
                      >
                        Savez / Asocijacija Kup
                      </button>
                      <button
                        type="button"
                        disabled={!canPublishCommercialComp}
                        onClick={() => {
                          setCompScope('komercijalno');
                          setCompEventKind('kup');
                          setCompAssocId('');
                          if (eligibleCommercialOrgs[0]) {
                            setCompOrganizerEntityId(eligibleCommercialOrgs[0].id);
                            setCompOrganizerName(eligibleCommercialOrgs[0].organizationName);
                          }
                        }}
                        className={`min-h-[44px] rounded-xl border px-3 py-2 text-xs font-bold transition-colors disabled:opacity-40 ${
                          compScope === 'komercijalno'
                            ? 'border-[#B45309] bg-[#B45309] text-white'
                            : 'border-[#DDE3DA] bg-[#F7F8F5] text-[#47554E]'
                        }`}
                      >
                        Komercijalni kup
                      </button>
                    </div>

                    {!editingComp && compScope === 'udruzenje' && (
                      <div>
                        <label
                          htmlFor="comp-assoc"
                          className="block text-xs font-semibold uppercase tracking-wider text-[#5C6B63]"
                        >
                          Odobreno udruženje domaćin {isAdmin ? '(opciono za admina)' : '*'}
                        </label>
                        <select
                          id="comp-assoc"
                          required={!isAdmin}
                          value={compAssocId}
                          onChange={(e) => {
                            const id = e.target.value;
                            setCompAssocId(id);
                            const found = eligibleAssocs.find((a) => a.id === id);
                            if (found) {
                              setCompOrganizerName(found.name);
                              if (found.countryCode) setCompCountryCode(found.countryCode);
                            }
                          }}
                          className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 py-2 text-sm text-[#141E19]"
                        >
                          {isAdmin && <option value="">{ui.customOrgOption}</option>}
                          {eligibleAssocs.map((a) => (
                            <option key={a.id} value={a.id}>
                              {a.name} ({a.river} · {a.city})
                            </option>
                          ))}
                        </select>
                      </div>
                    )}

                    {!editingComp && compScope === 'asocijacija' && (
                      <div>
                        <label
                          htmlFor="comp-fed"
                          className="block text-xs font-semibold uppercase tracking-wider text-[#5C6B63]"
                        >
                          Odobreni nacionalni savez / asocijacija {isAdmin ? '(opciono za admina)' : '*'}
                        </label>
                        <select
                          id="comp-fed"
                          required={!isAdmin}
                          value={compOrganizerEntityId}
                          onChange={(e) => {
                            const id = e.target.value;
                            setCompOrganizerEntityId(id);
                            const found = eligibleFederations.find((f) => f.id === id);
                            if (found) {
                              setCompOrganizerName(found.name);
                              if (found.countryCode) setCompCountryCode(found.countryCode);
                            }
                          }}
                          className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 py-2 text-sm text-[#141E19]"
                        >
                          {isAdmin && <option value="">{ui.customOrgOption}</option>}
                          {eligibleFederations.map((f) => (
                            <option key={f.id} value={f.id}>
                              {f.name} ({f.countryCode} · {f.city})
                            </option>
                          ))}
                        </select>
                      </div>
                    )}

                    {!editingComp && compScope === 'komercijalno' && (
                      <div className="space-y-3">
                        <div>
                          <label
                            htmlFor="comp-comm-org"
                            className="block text-xs font-semibold uppercase tracking-wider text-[#5C6B63]"
                          >
                            Odobreni organizator komercijalnog revira {isAdmin ? '(opciono za admina)' : '*'}
                          </label>
                          <select
                            id="comp-comm-org"
                            required={!isAdmin}
                            value={compOrganizerEntityId}
                            onChange={(e) => {
                              const id = e.target.value;
                              setCompOrganizerEntityId(id);
                              const found = eligibleCommercialOrgs.find((o) => o.id === id);
                              if (found) {
                                setCompOrganizerName(found.organizationName);
                                if (found.waterName && !compWaterName) setCompWaterName(found.waterName);
                                if (found.city && !compCity) setCompCity(found.city);
                                if (found.countryCode) setCompCountryCode(found.countryCode);
                              }
                            }}
                            className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 py-2 text-sm text-[#141E19]"
                          >
                            {isAdmin && <option value="">{ui.customOrgOption}</option>}
                            {eligibleCommercialOrgs.map((o) => (
                              <option key={o.id} value={o.id}>
                                {o.organizationName} ({o.waterName} · {o.city})
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Generalni sponzor takmičenja — dostupan svim verifikovanim organizatorima (udruženje, savez, komercijalno) */}
                  <div className="rounded-xl border border-[#D97706]/35 bg-[#FFFBEB]/60 p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <Crown className="h-4 w-4 text-[#B45309]" aria-hidden="true" />
                        <span className="text-xs font-extrabold uppercase tracking-wider text-[#92400E]">
                          Generalni sponzor takmičenja (opciono)
                        </span>
                      </div>
                      <span className="text-[11px] text-[#5C6B63]">
                        Prikazuje se u rotirajućoj traci i fokusira u Live centru i Zvaničnom izveštaju.
                      </span>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="comp-sponsor"
                          className="block text-xs font-semibold uppercase tracking-wider text-[#5C6B63]"
                        >
                          Naziv generalnog sponzora
                        </label>
                        <input
                          id="comp-sponsor"
                          type="text"
                          maxLength={100}
                          value={compEventSponsor}
                          onChange={(e) => setCompEventSponsor(e.target.value)}
                          placeholder="npr. Carp Pro / Ribolovačka radnja Dunav / Lokalni brend"
                          className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3.5 py-2 text-sm text-[#141E19] focus:border-[#B45309] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="comp-sponsor-url"
                          className="block text-xs font-semibold uppercase tracking-wider text-[#5C6B63]"
                        >
                          Web link sponzora (opciono)
                        </label>
                        <input
                          id="comp-sponsor-url"
                          type="url"
                          maxLength={300}
                          value={compEventSponsorUrl}
                          onChange={(e) => setCompEventSponsorUrl(e.target.value)}
                          placeholder="https://www.sponzor.rs"
                          className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3.5 py-2 text-sm text-[#141E19] focus:border-[#B45309] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <label className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-xl border border-[#D97706]/40 bg-white px-3 py-1.5 text-xs font-semibold text-[#92400E] hover:bg-[#FEF3C7]/60">
                        <ImageIcon className="h-4 w-4" aria-hidden="true" />
                        <span>
                          {compSponsorLogoBusy
                            ? 'Obrada loga...'
                            : compEventSponsorLogo
                              ? 'Zameni logo sponzora'
                              : 'Dodaj logo sponzora (opciono)'}
                        </span>
                        <input
                          type="file"
                          accept="image/*"
                          disabled={compSponsorLogoBusy}
                          onChange={(e) => {
                            const f = e.target.files?.[0] || null;
                            void handleCompSponsorLogoUpload(f);
                            e.currentTarget.value = '';
                          }}
                          className="sr-only"
                        />
                      </label>

                      {compEventSponsorLogo && (
                        <div className="flex items-center gap-2 rounded-xl border border-[#DDE3DA] bg-white px-2.5 py-1.5">
                          <img
                            src={compEventSponsorLogo}
                            alt="Logo generalnog sponzora"
                            className="h-9 max-w-[120px] object-contain"
                          />
                          <button
                            type="button"
                            onClick={() => setCompEventSponsorLogo(undefined)}
                            className="rounded-lg p-1 text-[#991B1B] hover:bg-[#FEF2F2]"
                            aria-label="Ukloni logo sponzora"
                          >
                            <X className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="comp-org"
                        className="block text-xs font-semibold uppercase tracking-wider text-[#5C6B63]"
                      >
                        {m.competitions.organizerLabel} *
                      </label>
                      <input
                        id="comp-org"
                        type="text"
                        required
                        maxLength={100}
                        value={compOrganizerName}
                        onChange={(e) => setCompOrganizerName(e.target.value)}
                        className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3.5 py-2 text-sm text-[#141E19] focus:border-[#134E3A] focus:bg-white focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="comp-disc"
                        className="block text-xs font-semibold uppercase tracking-wider text-[#5C6B63]"
                      >
                        {m.competitions.disciplineLabel} *
                      </label>
                      <select
                        id="comp-disc"
                        value={compDiscipline}
                        onChange={(e) => {
                          const next = e.target.value as CompetitionDiscipline;
                          setCompDiscipline(next);
                          if (next !== 'mesovito') setCompCustomDiscipline('');
                        }}
                        className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 py-2 text-sm font-semibold text-[#141E19]"
                      >
                        {Object.entries(disciplineLabels).map(([k, lbl]) => (
                          <option key={k} value={k}>
                            {lbl}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {compDiscipline === 'mesovito' && (
                    <div className="rounded-xl border border-[#134E3A]/30 bg-[#EEF2EC]/55 p-3.5">
                      <label
                        htmlFor="comp-custom-disc"
                        className="block text-xs font-semibold uppercase tracking-wider text-[#134E3A]"
                      >
                        Upiši tačnu tehniku / disciplinu pecanja *
                      </label>
                      <input
                        id="comp-custom-disc"
                        type="text"
                        required
                        maxLength={60}
                        value={compCustomDiscipline}
                        onChange={(e) => setCompCustomDiscipline(e.target.value)}
                        placeholder="npr. Method feeder, Lov soma na bućku, Štek plovak, Morski surfcasting..."
                        className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#134E3A]/35 bg-white px-3.5 py-2 text-sm text-[#141E19] focus:border-[#134E3A] focus:outline-none"
                      />
                      <p className="mt-1 text-[11px] text-[#5C6B63]">
                        Ovaj naziv će biti prikazan na kartici takmičenja, u Live centru i u Zvaničnom izveštaju.
                      </p>
                    </div>
                  )}

                  <div>
                    <label
                      htmlFor="comp-title"
                      className="block text-xs font-semibold uppercase tracking-wider text-[#5C6B63]"
                    >
                      {ui.titleLabel}
                    </label>
                    <input
                      id="comp-title"
                      type="text"
                      required
                      maxLength={120}
                      value={compTitle}
                      onChange={(e) => setCompTitle(e.target.value)}
                      className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3.5 py-2 text-sm text-[#141E19] focus:border-[#134E3A] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div>
                      <label
                        htmlFor="comp-country"
                        className="block text-xs font-semibold uppercase tracking-wider text-[#5C6B63]"
                      >
                        {m.competitions.countryLabel}
                      </label>
                      <select
                        id="comp-country"
                        value={compCountryCode}
                        onChange={(e) => setCompCountryCode(e.target.value)}
                        className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 py-2 text-sm font-semibold text-[#141E19]"
                      >
                        {EUROPEAN_COUNTRIES.map((cItem) => (
                          <option key={cItem.code} value={cItem.code}>
                            {cItem.names[lang] || cItem.names.en}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label
                        htmlFor="comp-water"
                        className="block text-xs font-semibold uppercase tracking-wider text-[#5C6B63]"
                      >
                        {m.competitions.waterLabel} *
                      </label>
                      <input
                        id="comp-water"
                        type="text"
                        required
                        maxLength={100}
                        value={compWaterName}
                        onChange={(e) => setCompWaterName(e.target.value)}
                        className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3.5 py-2 text-sm text-[#141E19]"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="comp-city"
                        className="block text-xs font-semibold uppercase tracking-wider text-[#5C6B63]"
                      >
                        {m.competitions.cityLabel} *
                      </label>
                      <input
                        id="comp-city"
                        type="text"
                        required
                        maxLength={80}
                        value={compCity}
                        onChange={(e) => setCompCity(e.target.value)}
                        className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3.5 py-2 text-sm text-[#141E19]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    <div className="col-span-2 sm:col-span-2">
                      <label
                        htmlFor="comp-date"
                        className="block text-xs font-semibold uppercase tracking-wider text-[#5C6B63]"
                      >
                        {m.competitions.dateLabel} *
                      </label>
                      <input
                        id="comp-date"
                        type="date"
                        required
                        value={compEventDate}
                        onChange={(e) => {
                          const nextDate = e.target.value;
                          setCompEventDate(nextDate);
                          const calc = computeEndDateTime(nextDate, compStartTime, compDurationHours);
                          setCompEndDate(calc.endDate);
                          setCompEndTime(calc.endTime);
                        }}
                        className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 py-2 text-sm tabular-nums text-[#141E19]"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="comp-start-time"
                        className="block text-xs font-semibold uppercase tracking-wider text-[#5C6B63]"
                      >
                        Skup / Start
                      </label>
                      <input
                        id="comp-start-time"
                        type="time"
                        value={compStartTime}
                        onChange={(e) => {
                          const nextTime = e.target.value;
                          setCompStartTime(nextTime);
                          const calc = computeEndDateTime(compEventDate, nextTime, compDurationHours);
                          setCompEndDate(calc.endDate);
                          setCompEndTime(calc.endTime);
                        }}
                        className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-2.5 py-2 text-sm tabular-nums text-[#141E19]"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="comp-deadline"
                        className="block text-xs font-semibold uppercase tracking-wider text-[#5C6B63]"
                      >
                        Rok prijava
                      </label>
                      <input
                        id="comp-deadline"
                        type="date"
                        value={compRegDeadline}
                        onChange={(e) => setCompRegDeadline(e.target.value)}
                        className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-2.5 py-2 text-sm tabular-nums text-[#141E19]"
                      />
                    </div>
                  </div>

                  {/* Multi-day Competition Duration Picker */}
                  <div className="rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] p-3.5 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#141E19]">
                        <Clock className="h-3.5 w-3.5 text-[#134E3A]" aria-hidden="true" />
                        Trajanje takmičenja (jednodnevno ili višednevno 24h / 48h / 72h+)
                      </span>
                      {compEndDate && (
                        <span className="text-[11px] font-semibold text-[#134E3A] tabular-nums">
                          Završetak: {compEndDate} {compEndTime ? `u ${compEndTime}` : ''}
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {DURATION_PRESET_OPTIONS.map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => {
                            setCompDurationPreset(opt.id);
                            if (opt.id !== 'custom') {
                              setCompDurationHours(opt.defaultHours);
                              const calc = computeEndDateTime(compEventDate, compStartTime, opt.defaultHours);
                              setCompEndDate(calc.endDate);
                              setCompEndTime(calc.endTime);
                            }
                          }}
                          className={`min-h-[34px] rounded-lg border px-2.5 text-xs font-bold transition-colors ${
                            compDurationPreset === opt.id
                              ? 'border-[#134E3A] bg-[#134E3A] text-white'
                              : 'border-[#DDE3DA] bg-white text-[#47554E] hover:bg-[#EEF2EC]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                      <div>
                        <label
                          htmlFor="comp-duration-hours"
                          className="block text-[11px] font-semibold text-[#47554E]"
                        >
                          Ukupno sati (npr. 48, 72)
                        </label>
                        <input
                          id="comp-duration-hours"
                          type="number"
                          min={1}
                          max={336}
                          value={compDurationHours}
                          onChange={(e) => {
                            const hrs = Math.min(336, Math.max(1, Number(e.target.value) || 1));
                            setCompDurationHours(hrs);
                            const calc = computeEndDateTime(compEventDate, compStartTime, hrs);
                            setCompEndDate(calc.endDate);
                            setCompEndTime(calc.endTime);
                          }}
                          className="mt-1 min-h-[38px] w-full rounded-lg border border-[#DDE3DA] bg-white px-3 text-xs tabular-nums text-[#141E19]"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="comp-end-date"
                          className="block text-[11px] font-semibold text-[#47554E]"
                        >
                          Datum završetka
                        </label>
                        <input
                          id="comp-end-date"
                          type="date"
                          value={compEndDate}
                          onChange={(e) => setCompEndDate(e.target.value)}
                          className="mt-1 min-h-[38px] w-full rounded-lg border border-[#DDE3DA] bg-white px-3 text-xs tabular-nums text-[#141E19]"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="comp-end-time"
                          className="block text-[11px] font-semibold text-[#47554E]"
                        >
                          Vreme završetka
                        </label>
                        <input
                          id="comp-end-time"
                          type="time"
                          value={compEndTime}
                          onChange={(e) => setCompEndTime(e.target.value)}
                          className="mt-1 min-h-[38px] w-full rounded-lg border border-[#DDE3DA] bg-white px-3 text-xs tabular-nums text-[#141E19]"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="comp-fee"
                        className="block text-xs font-semibold uppercase tracking-wider text-[#5C6B63]"
                      >
                        {m.competitions.entryFeeLabel}
                      </label>
                      <input
                        id="comp-fee"
                        type="number"
                        min={0}
                        max={1000000}
                        value={compEntryFee}
                        onChange={(e) => setCompEntryFee(e.target.value)}
                        placeholder="30"
                        className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 py-2 text-sm tabular-nums text-[#141E19]"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="comp-curr"
                        className="block text-xs font-semibold uppercase tracking-wider text-[#5C6B63]"
                      >
                        {ui.currencyLabel}
                      </label>
                      <select
                        id="comp-curr"
                        value={compCurrency}
                        onChange={(e) => setCompCurrency(e.target.value as ClassifiedCurrency)}
                        className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-2.5 py-2 text-sm font-semibold text-[#141E19]"
                      >
                        <option value="EUR">EUR</option>
                        <option value="RSD">RSD</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="comp-max"
                        className="block text-xs font-semibold uppercase tracking-wider text-[#5C6B63]"
                      >
                        {m.competitions.maxTeamsLabel} *
                      </label>
                      <input
                        id="comp-max"
                        type="number"
                        min={1}
                        max={500}
                        required
                        value={compMaxTeams}
                        onChange={(e) => setCompMaxTeams(e.target.value)}
                        className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3.5 py-2 text-sm tabular-nums text-[#141E19]"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="comp-phone"
                        className="block text-xs font-semibold uppercase tracking-wider text-[#5C6B63]"
                      >
                        {m.competitions.phoneLabel} *
                      </label>
                      <input
                        id="comp-phone"
                        type="tel"
                        required
                        maxLength={40}
                        value={compPhone}
                        onChange={(e) => setCompPhone(e.target.value)}
                        placeholder="+381 64 ..."
                        className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3.5 py-2 text-sm tabular-nums text-[#141E19]"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="comp-prizes"
                      className="block text-xs font-semibold uppercase tracking-wider text-[#5C6B63]"
                    >
                      {m.competitions.prizesLabel} *
                    </label>
                    <textarea
                      id="comp-prizes"
                      rows={3}
                      required
                      maxLength={400}
                      value={compPrizes}
                      onChange={(e) => setCompPrizes(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3.5 py-2 text-sm text-[#141E19] focus:border-[#134E3A] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="comp-rules"
                      className="block text-xs font-semibold uppercase tracking-wider text-[#5C6B63]"
                    >
                      {m.competitions.rulesLabel} *
                    </label>
                    <textarea
                      id="comp-rules"
                      rows={3}
                      required
                      maxLength={600}
                      value={compRules}
                      onChange={(e) => setCompRules(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3.5 py-2 text-sm text-[#141E19] focus:border-[#134E3A] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <div className="flex flex-wrap items-center gap-3">
                      <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-4 py-2 text-xs font-semibold text-[#134E3A] hover:bg-[#EEF2EC]">
                        <Camera className="h-4 w-4" aria-hidden="true" />
                        <span>
                          {compPhotoBusy
                            ? ui.processingPhoto
                            : compPhoto
                              ? ui.changePhoto
                              : ui.addPhotoPoster}
                        </span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleCompPhotoChange}
                          className="sr-only"
                        />
                      </label>
                      {compPhoto && (
                        <button
                          type="button"
                          onClick={() => setCompPhoto(undefined)}
                          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#DDE3DA] bg-white px-3 py-2 text-xs font-semibold text-[#991B1B]"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          {ui.removePhoto}
                        </button>
                      )}
                    </div>
                    {compPhoto && (
                      <img
                        src={compPhoto}
                        alt={compTitle || ui.titleLabel}
                        referrerPolicy="no-referrer"
                        className="mt-2 h-32 w-full rounded-xl object-cover border border-[#DDE3DA]"
                      />
                    )}
                  </div>
                </div>

                {/* Competition Map Pin Picker */}
                <div className="lg:col-span-2 rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-[#134E3A] flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                        {ui.mapLocationLabel}
                      </p>
                      <p className="text-xs text-[#5C6B63]">{ui.pickOnMapHint}</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={handleUseMyGpsForComp}
                        disabled={compLocating}
                        className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-[#DDE3DA] bg-white px-3 text-xs font-semibold text-[#134E3A] hover:bg-[#EEF2EC] disabled:opacity-60"
                      >
                        <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                        {ui.useMyGpsBtn}
                      </button>
                      <button
                        type="button"
                        onClick={handleLocateCityForComp}
                        disabled={compLocating || (!compCity.trim() && !compWaterName.trim())}
                        className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-[#DDE3DA] bg-white px-3 text-xs font-semibold text-[#134E3A] hover:bg-[#EEF2EC] disabled:opacity-60"
                      >
                        <Search className="h-3.5 w-3.5" aria-hidden="true" />
                        {ui.findCityOnMapBtn}
                      </button>
                      {compLat !== undefined && compLng !== undefined && (
                        <button
                          type="button"
                          onClick={() => {
                            setCompLat(undefined);
                            setCompLng(undefined);
                          }}
                          className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-[#FECACA] bg-white px-3 text-xs font-semibold text-[#991B1B]"
                        >
                          <X className="h-3.5 w-3.5" aria-hidden="true" />
                          {ui.clearPinBtn}
                        </button>
                      )}
                    </div>
                  </div>

                  <CompetitionMapPicker
                    lat={compLat}
                    lng={compLng}
                    onChange={(nextLat, nextLng) => {
                      setCompLat(nextLat);
                      setCompLng(nextLng);
                    }}
                  />

                  {compLat !== undefined && compLng !== undefined && (
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <p className="font-mono text-xs font-semibold text-[#134E3A]">
                        {ui.coordsLabel}: {compLat.toFixed(5)}, {compLng.toFixed(5)}
                      </p>
                      <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#141E19]">
                        <input
                          type="checkbox"
                          checked={compShowOnMap}
                          onChange={(e) => setCompShowOnMap(e.target.checked)}
                          className="h-4 w-4 rounded border-[#DDE3DA] accent-[#134E3A]"
                        />
                        Automatski prikaži pin takmičenja na glavnoj mapi
                      </label>
                    </div>
                  )}
                </div>

                {/* Automatsko pozivanje lokalnih udruženja */}
                {compScope === 'udruzenje' && !editingComp && compAssocId && (
                  <div className="lg:col-span-2 rounded-xl border border-[#134E3A]/30 bg-[#F7F8F5] p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-xs font-bold uppercase tracking-wider text-[#134E3A] flex items-center gap-1.5">
                          <Send className="h-3.5 w-3.5" aria-hidden="true" />
                          Automatsko pozivanje lokalnih udruženja ({compInvitedAssocIds.length} izabrano)
                        </p>
                        <p className="text-xs text-[#5C6B63]">
                          Izabrana udruženja automatski dobijaju pozivnicu u svojoj tabli i mogu jednim klikom potvrditi dolazak.
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            const sameCountry = invitableAssocsForCreate
                              .filter(
                                (a) =>
                                  (a.countryCode || 'RS').toUpperCase() ===
                                  compCountryCode.toUpperCase()
                              )
                              .map((a) => a.id);
                            setCompInvitedAssocIds(sameCountry);
                          }}
                          className="inline-flex min-h-[34px] items-center gap-1 rounded-lg bg-[#134E3A] px-2.5 text-[11px] font-semibold text-white hover:bg-[#0F3F2F]"
                        >
                          Pozovi sva iz države ({compCountryCode})
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const hostAssoc = approvedOrMemberAssocs.find((a) => a.id === compAssocId);
                            const riverKey = (hostAssoc?.river || compWaterName || '')
                              .trim()
                              .toLowerCase();
                            if (!riverKey) return;
                            const sameRiver = invitableAssocsForCreate
                              .filter((a) => a.river.toLowerCase().includes(riverKey))
                              .map((a) => a.id);
                            setCompInvitedAssocIds(sameRiver);
                          }}
                          className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-[#134E3A]/35 bg-white px-2.5 text-[11px] font-semibold text-[#134E3A] hover:bg-[#EEF2EC]"
                        >
                          Pozovi sa iste reke
                        </button>
                        {compInvitedAssocIds.length > 0 && (
                          <button
                            type="button"
                            onClick={() => setCompInvitedAssocIds([])}
                            className="inline-flex min-h-[34px] items-center rounded-lg border border-[#DDE3DA] bg-white px-2.5 text-[11px] font-semibold text-[#5C6B63]"
                          >
                            Poništi
                          </button>
                        )}
                      </div>
                    </div>

                    {invitableAssocsForCreate.length === 0 ? (
                      <p className="text-xs text-[#5C6B63]">
                        Trenutno nema drugih odobrenih udruženja za pozivanje. Kada se nova udruženja registruju, možeš ih pozvati naknadno sa kartice takmičenja.
                      </p>
                    ) : (
                      <div className="grid max-h-44 grid-cols-1 gap-1.5 overflow-y-auto pr-1 sm:grid-cols-2 lg:grid-cols-3">
                        {invitableAssocsForCreate.map((a) => {
                          const checked = compInvitedAssocIds.includes(a.id);
                          return (
                            <label
                              key={a.id}
                              className={`flex cursor-pointer items-center gap-2 rounded-lg border px-2.5 py-2 text-xs transition-colors ${
                                checked
                                  ? 'border-[#134E3A] bg-[#EEF2EC] text-[#141E19] font-semibold'
                                  : 'border-[#DDE3DA] bg-white text-[#47554E]'
                              }`}
                            >
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={(e) => {
                                  if (e.target.checked) {
                                    setCompInvitedAssocIds((prev) => [...prev, a.id]);
                                  } else {
                                    setCompInvitedAssocIds((prev) =>
                                      prev.filter((id) => id !== a.id)
                                    );
                                  }
                                }}
                                className="h-3.5 w-3.5 shrink-0 accent-[#134E3A]"
                              />
                              <span className="truncate">
                                {a.name} · <span className="text-[11px] text-[#5C6B63]">{a.city} ({a.river})</span>
                              </span>
                            </label>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}

                {/* Mandatory Organizer Legal Declaration */}
                <div className="lg:col-span-2 rounded-xl border border-[#134E3A]/30 bg-[#EEF2EC]/60 p-4 space-y-2">
                  <label className="flex cursor-pointer items-start gap-2.5 text-xs leading-relaxed text-[#141E19]">
                    <input
                      type="checkbox"
                      checked={compLegalAccepted}
                      onChange={(e) => setCompLegalAccepted(e.target.checked)}
                      className="mt-0.5 h-4 w-4 shrink-0 rounded border-[#134E3A] accent-[#134E3A]"
                    />
                    <span>
                      <strong>Pravna izjava organizatora (obavezno):</strong> Potvrđujem da su svi uneti podaci tačni, da imamo saglasnost korisnika/upravljača ribarske vode za održavanje ovog događaja i da se takmičenje sprovodi u skladu sa važećim zakonom o ribarstvu (uključujući mere zaštite ribljeg fonda i <em>Catch &amp; Release</em> pravila). Razumem da platforma služi isključivo za objavu najava i prijava ekipa, ne naplaćuje kotizacije i ne snosi pravnu niti finansijsku odgovornost za organizaciju događaja, bezbednost učesnika ili isplatu nagrada.
                    </span>
                  </label>
                </div>

                {compFormError && (
                  <div className="lg:col-span-2 rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] px-4 py-3 text-xs font-semibold text-[#991B1B]">
                    {compFormError}
                  </div>
                )}

                <p className="lg:col-span-2 text-[11px] text-[#5C6B63]">
                  {m.competitions.pendingAdminContactNote} ({SUPER_ADMIN_EMAIL})
                </p>

                <div className="lg:col-span-2 flex justify-end gap-3 border-t border-[#DDE3DA] pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      resetCompForm();
                      setShowCompForm(false);
                    }}
                    className="min-h-[44px] rounded-xl border border-[#DDE3DA] bg-white px-4 py-2 text-sm font-semibold text-[#47554E]"
                  >
                    {m.classifieds.cancelBtn}
                  </button>
                  <button
                    type="submit"
                    disabled={compSubmitting || compPhotoBusy}
                    className="min-h-[44px] rounded-xl bg-[#134E3A] px-5 py-2 text-sm font-semibold text-white hover:bg-[#0F3F2F] disabled:opacity-60"
                  >
                    {compSubmitting
                      ? ui.savingText
                      : editingComp
                        ? ui.saveChangesBtn
                        : m.competitions.newCompBtn}
                  </button>
                </div>
              </form>
            </section>
          )}

          {/* Filter & Search Bar */}
          <section className="flex flex-col gap-3 rounded-2xl border border-[#DDE3DA] bg-white p-4 xl:flex-row xl:items-center xl:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              {/* Clear Scope Filter Chips: Sve | Lokalna (Udruženja) | Savezi / Asocijacije | Komercijalni kupovi */}
              <div className="inline-flex flex-wrap rounded-xl bg-[#F7F8F5] p-1 border border-[#DDE3DA] gap-0.5">
                {(
                  [
                    { id: 'sve', label: 'Sva takmičenja', activeCls: 'bg-[#141E19] text-white' },
                    { id: 'udruzenje', label: 'Lokalna (Udruženja)', activeCls: 'bg-[#134E3A] text-white' },
                    { id: 'asocijacija', label: 'Savezi / Asocijacije', activeCls: 'bg-[#1D4ED8] text-white' },
                    { id: 'komercijalno', label: 'Komercijalni kupovi', activeCls: 'bg-[#B45309] text-white' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setCompScopeFilter(item.id)}
                    className={`min-h-[38px] rounded-lg px-3 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
                      compScopeFilter === item.id
                        ? item.activeCls
                        : 'text-[#47554E] hover:text-[#141E19]'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              <div className="inline-flex flex-wrap rounded-xl bg-[#F7F8F5] p-1 border border-[#DDE3DA]">
                {(
                  [
                    { id: 'sve', label: 'Sva' },
                    { id: 'uzivo', label: '🟢 Uživo sada' },
                    { id: 'predstojeca', label: 'Predstojeća' },
                    { id: 'zavrsena', label: 'Završena' },
                    { id: 'sa_izvestajem', label: 'Završena sa izveštajem' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setCompTimeFilter(item.id)}
                    className={`min-h-[38px] rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
                      compTimeFilter === item.id
                        ? item.id === 'uzivo'
                          ? 'bg-[#134E3A] text-white'
                          : item.id === 'sa_izvestajem'
                            ? 'bg-[#B45309] text-white'
                            : 'bg-[#141E19] text-white'
                        : 'text-[#47554E] hover:text-[#141E19]'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              <div className="inline-flex items-center gap-1.5 rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-2.5">
                <Globe2 className="h-4 w-4 text-[#134E3A] shrink-0" aria-hidden="true" />
                <select
                  aria-label={m.competitions.countryFilterLabel}
                  value={compCountryFilter}
                  onChange={(e) => setCompCountryFilter(e.target.value)}
                  className="min-h-[40px] bg-transparent py-1 pr-1 text-xs font-semibold text-[#141E19] focus:outline-none"
                >
                  <option value="ALL">{m.competitions.allCountriesOption}</option>
                  {EUROPEAN_COUNTRIES.map((cItem) => (
                    <option key={cItem.code} value={cItem.code}>
                      {cItem.names[lang] || cItem.names.en} ({cItem.code})
                    </option>
                  ))}
                </select>
              </div>

              <select
                aria-label={m.competitions.disciplineLabel}
                value={compDiscFilter}
                onChange={(e) => setCompDiscFilter(e.target.value as 'sve' | CompetitionDiscipline)}
                className="min-h-[42px] rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs font-semibold text-[#141E19]"
              >
                <option value="sve">{ui.allDisciplinesOpt}</option>
                {Object.entries(disciplineLabels).map(([k, lbl]) => (
                  <option key={k} value={k}>
                    {lbl}
                  </option>
                ))}
              </select>

              <select
                aria-label="Trajanje takmičenja"
                value={compDurationFilter}
                onChange={(e) =>
                  setCompDurationFilter(e.target.value as 'sve' | 'jednodnevno' | 'visednevno')
                }
                className="min-h-[42px] rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs font-semibold text-[#141E19]"
              >
                <option value="sve">Sva trajanja</option>
                <option value="jednodnevno">Jednodnevna (&lt;24h)</option>
                <option value="visednevno">Višednevna (24h / 48h / 72h+)</option>
              </select>
            </div>

            <div className="relative w-full xl:max-w-xs">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5C6B63]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={compSearch}
                onChange={(e) => setCompSearch(e.target.value)}
                placeholder={ui.searchCompsPlaceholder}
                className="min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] pl-9 pr-3 text-xs sm:text-sm text-[#141E19] focus:border-[#134E3A] focus:bg-white focus:outline-none"
              />
            </div>
          </section>

          {/* Auto-rotating General Sponsor Strip across active competitions */}
          <CompetitionSponsorStrip
            competitions={filteredCompetitions}
            onFollowCompetition={(comp) => {
              const isLive = comp.liveStatus === 'live' || comp.liveStatus === 'weighing';
              const hasLive =
                isLive ||
                (comp.liveUpdatesCount ?? 0) > 0 ||
                (liveUpdatesByComp[comp.id] || []).length > 0;
              if (hasLive && onCreateCompetitionLiveUpdate) {
                setLiveCenterModalState({ compId: comp.id, tab: 'feed' });
                return;
              }
              if (comp.officialReport) {
                setOfficialReportModalState({ compId: comp.id, mode: 'view' });
                return;
              }
              const cardEl = document.getElementById(`comp-card-${comp.id}`);
              if (cardEl) {
                cardEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
              }
            }}
          />

          {/* Competitions Grid */}
          {filteredCompetitions.length === 0 ? (
            <section className="rounded-2xl border border-dashed border-[#DDE3DA] bg-white p-10 text-center">
              <Trophy className="mx-auto h-10 w-10 text-[#8B9B92]" aria-hidden="true" />
              <h2 className="mt-3 font-display text-lg font-bold text-[#141E19]">
                {m.competitions.emptyComps}
              </h2>
              {!showCompForm && (
                <button
                  type="button"
                  onClick={openCreateCompForm}
                  className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#134E3A] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0F3F2F]"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  {m.competitions.newCompBtn}
                </button>
              )}
            </section>
          ) : (
            <section className="grid grid-cols-1 gap-5 lg:grid-cols-2">
              {filteredCompetitions.map((comp) => {
                const isOwner = Boolean(
                  (currentUserId && comp.ownerId === currentUserId) ||
                    (!currentUserId && comp.ownerId === 'local')
                );
                const resolvedScope = resolveCompetitionScope(comp);
                const isDelegatedManager = Boolean(
                  currentUserId &&
                    ((comp.assocId && eligibleAssocs.some((a) => a.id === comp.assocId)) ||
                      (comp.organizerEntityId &&
                        (eligibleFederations.some((f) => f.id === comp.organizerEntityId) ||
                          eligibleCommercialOrgs.some((o) => o.id === comp.organizerEntityId))))
                );
                const canManage = isOwner || isDelegatedManager || isAdmin;
                const isActiveReferee = Boolean(
                  currentUserId &&
                    (comp.liveStatus === 'live' || comp.liveStatus === 'weighing') &&
                    comp.activeRefereeUids?.includes(currentUserId)
                );
                const isLiveNow = comp.liveStatus === 'live' || comp.liveStatus === 'weighing';
                const livePublicCount = Math.max(
                  comp.liveUpdatesCount ?? 0,
                  (liveUpdatesByComp[comp.id] || []).filter((u) => u.visibility === 'public').length
                );
                const regs = registrationsByComp[comp.id] || [];
                const liveRegisteredCount =
                  registrationsByComp[comp.id] !== undefined
                    ? regs.length
                    : Math.max(regs.length, comp.registeredCount ?? 0);
                const approvalStatus = comp.approvalStatus || 'approved';
                const isApproved = approvalStatus === 'approved';
                const isPastEvent = Boolean(comp.eventDate && comp.eventDate < todayIsoDate);
                const isDeadlinePassed = Boolean(
                  comp.registrationDeadline && comp.registrationDeadline < todayIsoDate
                );
                const isFull = liveRegisteredCount >= comp.maxTeams;
                const canRegisterNow =
                  comp.isActive && isApproved && !isPastEvent && !isDeadlinePassed && !isFull;
                const isRosterOpen = expandedRosterCompId === comp.id;
                const telHref = `tel:${comp.phone.replace(/[^+\d]/g, '')}`;
                const countryDisplay =
                  getLocalizedCountryName(comp.countryCode, lang) ||
                  comp.countryName ||
                  getLocalizedCountryName('RS', lang);

                const isFeaturedCommercial =
                  resolvedScope === 'komercijalno' && comp.listingTier === 'paid_featured';
                const compInvites = invitationsByComp[comp.id] || [];
                const acceptedInvites = compInvites.filter((i) => i.status === 'accepted');
                const pendingInvitesCount = compInvites.filter((i) => i.status === 'pending').length;
                const alreadyInvitedIds = new Set(compInvites.map((i) => i.targetAssocId));
                const remainingInvitableAssocs =
                  resolvedScope === 'udruzenje' && comp.assocId
                    ? approvedPublicAssocs.filter(
                        (a) =>
                          a.id !== comp.assocId &&
                          Boolean(a.ownerId) &&
                          !alreadyInvitedIds.has(a.id)
                      )
                    : [];

                return (
                  <article
                    id={`comp-card-${comp.id}`}
                    key={comp.id}
                    className={`flex flex-col overflow-hidden rounded-2xl border bg-white shadow-xs ${
                      !isApproved
                        ? 'border-[#B45309]/55'
                        : isFeaturedCommercial
                          ? 'border-[#D97706] ring-1 ring-[#F59E0B]/35'
                          : comp.isActive
                            ? 'border-[#DDE3DA]'
                            : 'border-[#D97706]/50 opacity-85'
                    }`}
                  >
                    {comp.photoDataUrl && (
                      <button
                        type="button"
                        onClick={() => setLightboxPhoto({ src: comp.photoDataUrl!, title: comp.title })}
                        className="block h-44 w-full overflow-hidden bg-[#EEF2EC] text-left"
                      >
                        <img
                          src={comp.photoDataUrl}
                          alt={comp.title}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover transition-transform duration-300 hover:scale-[1.02]"
                        />
                      </button>
                    )}

                    <div className="flex flex-1 flex-col p-5 space-y-4">
                      {/* Header Meta */}
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2 text-xs text-[#5C6B63]">
                            {isFeaturedCommercial && (
                              <span className="inline-flex items-center gap-1 rounded-md bg-[#B45309] px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-white">
                                <Crown className="h-3 w-3" aria-hidden="true" />
                                Istaknut kup
                              </span>
                            )}
                            {resolvedScope === 'asocijacija' ? (
                              <span className="rounded-md bg-[#DBEAFE] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#1E40AF]">
                                Savez / Asocijacija Kup · Besplatno
                              </span>
                            ) : resolvedScope === 'udruzenje' ? (
                              <span className="rounded-md bg-[#EEF2EC] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#134E3A]">
                                Lokalno · Udruženje (Besplatno)
                              </span>
                            ) : (
                              <span className="rounded-md bg-[#FEF3C7] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#92400E]">
                                {comp.eventKind === 'kup' ? 'Komercijalni kup' : 'Komercijalno'} · Demo
                              </span>
                            )}
                            <span aria-hidden="true">·</span>
                            <span className="font-semibold text-[#141E19]">
                              {getCompDisciplineLabel(comp)}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="font-semibold text-[#134E3A]">{countryDisplay}</span>
                            {comp.liveStatus === 'live' && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="inline-flex items-center gap-1 rounded-md bg-[#134E3A] px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-white">
                                  <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#4ADE80] animate-pulse" />
                                  UŽIVO SA VODE
                                  {livePublicCount > 0 ? ` · ${livePublicCount}` : ''}
                                </span>
                              </>
                            )}
                            {comp.liveStatus === 'weighing' && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="inline-flex items-center gap-1 rounded-md bg-[#FEF3C7] border border-[#F59E0B]/45 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#92400E]">
                                  ⚖️ Završno merenje
                                </span>
                              </>
                            )}
                            {isActiveReferee && !canManage && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="inline-flex items-center gap-1 rounded-md bg-[#DBEAFE] px-2 py-0.5 text-[10px] font-bold text-[#1E40AF]">
                                  Sudija na obali
                                </span>
                              </>
                            )}
                            {comp.officialReport ? (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="inline-flex items-center gap-1 rounded-md bg-[#ECFDF5] px-2 py-0.5 text-[10px] font-extrabold text-[#065F46]">
                                  <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                                  Završeno · Objavljen izveštaj
                                  {Math.max(
                                    comp.officialReport.photoCount ?? 0,
                                    reportPhotosByComp[comp.id]?.length ?? 0
                                  ) > 0 && (
                                    <span className="ml-0.5 text-[#134E3A]">
                                      · 📷{' '}
                                      {Math.max(
                                        comp.officialReport.photoCount ?? 0,
                                        reportPhotosByComp[comp.id]?.length ?? 0
                                      )}
                                    </span>
                                  )}
                                </span>
                              </>
                            ) : (
                              isPastEvent && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span className="font-bold text-[#5C6B63]">Završeno</span>
                                </>
                              )
                            )}
                            {!isPastEvent && isFull && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="font-bold text-[#991B1B]">Popunjeno</span>
                              </>
                            )}
                            {!isPastEvent && !isFull && isDeadlinePassed && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="font-bold text-[#B45309]">Rok istekao</span>
                              </>
                            )}
                            {approvalStatus === 'pending' && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="font-bold text-[#B45309]">
                                  {m.competitions.pendingBadge}
                                </span>
                              </>
                            )}
                            {approvalStatus === 'rejected' && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="font-bold text-[#991B1B]">
                                  {m.competitions.rejectedBadge}
                                </span>
                              </>
                            )}
                          </div>
                          <h3 className="mt-1 font-display text-lg font-bold leading-snug text-[#141E19]">
                            {comp.title}
                          </h3>
                          <p className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs font-medium text-[#5C6B63]">
                            <span>
                              {m.competitions.organizerLabel}:{' '}
                              <strong className="text-[#141E19]">{comp.organizerName}</strong>
                            </span>
                            {resolvedScope === 'komercijalno' &&
                              approvedOrganizerOwnerIds.has(comp.ownerId) && (
                                <span className="inline-flex items-center gap-1 rounded-md bg-[#ECFDF5] px-1.5 py-0.5 text-[10px] font-bold text-[#065F46]">
                                  <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                                  {lang === 'sr' ? 'Verifikovan organizator' : 'Verified Organizer'}
                                </span>
                              )}
                          </p>
                          {comp.eventSponsorName && (
                            <div className="mt-1.5 inline-flex items-center gap-2 rounded-lg border border-[#D97706]/30 bg-[#FFFBEB] px-2.5 py-1 text-[11px] font-bold text-[#92400E]">
                              {comp.eventSponsorLogoUrl ? (
                                <img
                                  src={comp.eventSponsorLogoUrl}
                                  alt={comp.eventSponsorName}
                                  className="h-5 max-w-[56px] rounded object-contain bg-white px-0.5"
                                />
                              ) : (
                                <Crown className="h-3.5 w-3.5 shrink-0 text-[#B45309]" aria-hidden="true" />
                              )}
                              <span>Generalni sponzor: {comp.eventSponsorName}</span>
                              {comp.eventSponsorUrl && (
                                <a
                                  href={
                                    /^https?:\/\//i.test(comp.eventSponsorUrl)
                                      ? comp.eventSponsorUrl
                                      : `https://${comp.eventSponsorUrl}`
                                  }
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center text-[#B45309] hover:text-[#78350F]"
                                  aria-label={`Poseti sajt sponzora ${comp.eventSponsorName}`}
                                >
                                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                                </a>
                              )}
                            </div>
                          )}
                        </div>

                        <div className="shrink-0 text-right">
                          <div className="inline-flex items-center gap-1 text-xs font-semibold text-[#134E3A] tabular-nums">
                            <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                            {comp.eventDate}
                            {comp.startTime ? ` · ${comp.startTime}` : ''}
                          </div>
                          {(() => {
                            const durLabel = formatDurationBadge(comp);
                            if (!durLabel) return null;
                            const multi = isMultiDayCompetition(comp);
                            return (
                              <div className="mt-1 flex justify-end">
                                <span
                                  className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-extrabold tabular-nums ${
                                    multi
                                      ? 'bg-[#FEF3C7] text-[#92400E] border border-[#F59E0B]/40'
                                      : 'bg-[#EEF2EC] text-[#134E3A]'
                                  }`}
                                >
                                  <Clock className="h-3 w-3" aria-hidden="true" />
                                  {durLabel}
                                </span>
                              </div>
                            );
                          })()}
                          <p className="mt-0.5 text-[11px] text-[#5C6B63]">
                            {comp.waterName} · {comp.city}
                          </p>
                          {comp.registrationDeadline && (
                            <p className="mt-0.5 text-[10px] font-semibold text-[#B45309] tabular-nums">
                              Rok prijava: {comp.registrationDeadline}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Key Metrics Strip */}
                      <div className="grid grid-cols-2 gap-3 rounded-xl border border-[#EEF2EC] bg-[#F7F8F5] p-3">
                        <div>
                          <span className="block text-[11px] font-medium text-[#5C6B63]">
                            {m.competitions.entryFeeLabel}
                          </span>
                          <span className="mt-0.5 block text-base font-bold text-[#134E3A] tabular-nums">
                            {formatPrice(comp.entryFee, comp.currency, ui.freeEntry)}
                          </span>
                        </div>
                        <div>
                          <span className="block text-[11px] font-medium text-[#5C6B63]">
                            Prijavljeno / Kapacitet
                          </span>
                          <span
                            className={`mt-0.5 block text-base font-bold tabular-nums ${
                              isFull ? 'text-[#991B1B]' : 'text-[#141E19]'
                            }`}
                          >
                            {liveRegisteredCount} / {comp.maxTeams} {ui.teamsSuffix}
                          </span>
                        </div>
                      </div>

                      {/* Pending Referee Draft Notification for Organizer */}
                      {canManage && comp.refereeDraftReport && (
                        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#D97706]/55 bg-[#FEF3C7]/65 px-3.5 py-2.5 text-xs">
                          <span className="inline-flex items-center gap-1.5 font-bold text-[#92400E]">
                            <ClipboardCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                            Nacrt izveštaja od sudije čeka tvoju proveru i objavu
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setOfficialReportModalState({ compId: comp.id, mode: 'edit' })
                            }
                            className="inline-flex min-h-[32px] items-center gap-1 rounded-lg bg-[#B45309] px-2.5 text-[11px] font-semibold text-white hover:bg-[#92400E]"
                          >
                            Pregledaj i objavi
                          </button>
                        </div>
                      )}

                      {/* Official Competition Report & Podium Preview */}
                      {comp.officialReport ? (
                        <div className="rounded-xl border border-[#D97706]/45 bg-[#FEF3C7]/40 p-3.5 space-y-2.5 text-xs">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-1.5 font-bold text-[#92400E]">
                              <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
                              Zvanični izveštaj i pobednici
                            </div>
                            <div className="flex items-center gap-2">
                              {Math.max(
                                comp.officialReport.photoCount ?? 0,
                                reportPhotosByComp[comp.id]?.length ?? 0
                              ) > 0 && (
                                <span className="inline-flex items-center gap-1 rounded-md bg-white/90 px-2 py-0.5 text-[10px] font-bold text-[#134E3A] border border-[#D97706]/25">
                                  <Camera className="h-3 w-3" aria-hidden="true" />
                                  {Math.max(
                                    comp.officialReport.photoCount ?? 0,
                                    reportPhotosByComp[comp.id]?.length ?? 0
                                  )}{' '}
                                  slika
                                </span>
                              )}
                              {canManage && onSaveCompetitionOfficialReport && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setOfficialReportModalState({ compId: comp.id, mode: 'edit' })
                                  }
                                  className="text-[11px] font-semibold text-[#92400E] underline hover:text-[#78350F]"
                                >
                                  Izmeni
                                </button>
                              )}
                            </div>
                          </div>

                          {comp.officialReport.podium && comp.officialReport.podium.length > 0 && (
                            <div className="space-y-1">
                              {[...comp.officialReport.podium]
                                .sort((a, b) => a.place - b.place)
                                .map((p) => (
                                  <div
                                    key={p.place}
                                    className="flex items-center justify-between gap-2 rounded-lg bg-white/80 px-2.5 py-1.5"
                                  >
                                    <span className="truncate font-semibold text-[#141E19]">
                                      {p.place === 1 ? '🥇' : p.place === 2 ? '🥈' : '🥉'}{' '}
                                      {p.teamOrAngler}
                                    </span>
                                    {p.weightKg !== undefined && (
                                      <span className="shrink-0 font-mono text-[11px] font-bold text-[#134E3A] tabular-nums">
                                        {p.weightKg} kg
                                      </span>
                                    )}
                                  </div>
                                ))}
                            </div>
                          )}

                          {(comp.officialReport.bigFishAngler ||
                            comp.officialReport.bigFishWeightKg !== undefined) && (
                            <p className="flex items-center gap-1.5 text-[11px] font-semibold text-[#134E3A]">
                              <Fish className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                              <span>
                                Najveća riba: {comp.officialReport.bigFishAngler || 'Ribolovac'}
                                {comp.officialReport.bigFishSpecies
                                  ? ` (${comp.officialReport.bigFishSpecies})`
                                  : ''}
                                {comp.officialReport.bigFishWeightKg !== undefined
                                  ? ` · ${comp.officialReport.bigFishWeightKg} kg`
                                  : ''}
                              </span>
                            </p>
                          )}

                          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                            <button
                              type="button"
                              onClick={() =>
                                setOfficialReportModalState({ compId: comp.id, mode: 'view' })
                              }
                              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[#B45309] px-3 text-xs font-semibold text-white hover:bg-[#92400E]"
                            >
                              <ImageIcon className="h-3.5 w-3.5" aria-hidden="true" />
                              Otvori ceo izveštaj i galeriju
                            </button>
                            {comp.officialReport.totalCatchKg !== undefined && (
                              <span className="text-[11px] font-semibold text-[#5C6B63] tabular-nums">
                                Ukupno: {comp.officialReport.totalCatchKg} kg
                              </span>
                            )}
                          </div>
                        </div>
                      ) : (
                        (comp.resultsSummary || editingResultsCompId === comp.id) && (
                          <div className="rounded-xl border border-[#D97706]/40 bg-[#FEF3C7]/45 p-3 space-y-2 text-xs">
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-1.5 font-bold text-[#92400E]">
                                <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
                                Zvanični rezultati i pobednici
                              </div>
                              {canManage &&
                                editingResultsCompId !== comp.id &&
                                onSaveCompetitionResults && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setEditingResultsCompId(comp.id);
                                      setResultsDraft(comp.resultsSummary || '');
                                    }}
                                    className="text-[11px] font-semibold text-[#92400E] underline"
                                  >
                                    Izmeni
                                  </button>
                                )}
                            </div>

                            {editingResultsCompId === comp.id ? (
                              <div className="space-y-2">
                                <textarea
                                  rows={3}
                                  maxLength={600}
                                  value={resultsDraft}
                                  onChange={(e) => setResultsDraft(e.target.value)}
                                  placeholder="1. mesto: Ekipa Dunav (42.5 kg)&#10;2. mesto: Ekipa Tisa (38.1 kg)&#10;3. mesto: Ekipa Sava (31.0 kg) · Najveća riba: 11.4 kg"
                                  className="w-full rounded-xl border border-[#D97706]/40 bg-white px-3 py-2 text-xs text-[#141E19] focus:border-[#92400E] focus:outline-none"
                                />
                                <div className="flex justify-end gap-2">
                                  <button
                                    type="button"
                                    onClick={() => setEditingResultsCompId(null)}
                                    className="min-h-[34px] rounded-lg border border-[#DDE3DA] bg-white px-3 text-xs font-semibold text-[#47554E]"
                                  >
                                    Otkaži
                                  </button>
                                  <button
                                    type="button"
                                    disabled={resultsBusy}
                                    onClick={() => handleSaveResultsInline(comp.id)}
                                    className="min-h-[34px] rounded-lg bg-[#B45309] px-3 text-xs font-semibold text-white hover:bg-[#92400E] disabled:opacity-60"
                                  >
                                    {resultsBusy ? 'Čuvanje...' : 'Sačuvaj rezultate'}
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <p className="whitespace-pre-line text-[#141E19] leading-relaxed">
                                {comp.resultsSummary}
                              </p>
                            )}
                          </div>
                        )
                      )}

                      {/* Prizes & Rules */}
                      <div className="space-y-2.5 text-xs leading-relaxed">
                        <div className="rounded-xl border border-[#EEF2EC] bg-[#F7F8F5] p-3">
                          <div className="flex items-center gap-1.5 font-bold text-[#92400E]">
                            <Award className="h-3.5 w-3.5" aria-hidden="true" />
                            {m.competitions.prizesLabel}
                          </div>
                          <p className="mt-1 whitespace-pre-line text-[#141E19]">{comp.prizes}</p>
                        </div>

                        <div className="rounded-xl border border-[#EEF2EC] bg-[#F7F8F5] p-3">
                          <div className="flex items-center gap-1.5 font-bold text-[#134E3A]">
                            <Fish className="h-3.5 w-3.5" aria-hidden="true" />
                            {m.competitions.rulesLabel} ({getCompDisciplineLabel(comp)})
                          </div>
                          <p className="mt-1 whitespace-pre-line text-[#36443D]">
                            {comp.rulesAndConditions}
                          </p>
                        </div>

                        {comp.lat !== undefined && comp.lng !== undefined && (
                          <div className="rounded-xl border border-[#EEF2EC] bg-[#F7F8F5] p-3 space-y-2">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold text-[#134E3A]">
                                <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                                {ui.coordsLabel}: {comp.lat.toFixed(4)}, {comp.lng.toFixed(4)}
                              </span>
                              <div className="flex flex-wrap items-center gap-1.5">
                                {onShowCompetitionOnMap && comp.showOnMap !== false && isApproved && (
                                  <button
                                    type="button"
                                    onClick={() => onShowCompetitionOnMap(comp)}
                                    className="inline-flex items-center gap-1 rounded-lg border border-[#B45309]/40 bg-[#FEF3C7]/70 px-2.5 py-1 text-[11px] font-semibold text-[#92400E] hover:bg-[#FEF3C7]"
                                  >
                                    <Compass className="h-3 w-3" aria-hidden="true" />
                                    Prikaži na Mapi
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() =>
                                    setExpandedMapCompId((cur) => (cur === comp.id ? null : comp.id))
                                  }
                                  className="inline-flex items-center gap-1 rounded-lg border border-[#DDE3DA] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#134E3A] hover:bg-[#EEF2EC]"
                                >
                                  <MapPin className="h-3 w-3" aria-hidden="true" />
                                  {expandedMapCompId === comp.id ? ui.hideMapBtn : ui.showMapBtn}
                                </button>
                              </div>
                            </div>
                            {expandedMapCompId === comp.id && (
                              <CompetitionMapPreview
                                lat={comp.lat}
                                lng={comp.lng}
                                title={`${comp.title} · ${comp.waterName}`}
                              />
                            )}
                          </div>
                        )}
                      </div>

                      {/* Invited Local Associations Strip (Club & Association Mode) */}
                      {isClubMode && (compInvites.length > 0 || (canManage && comp.assocId && onInviteAssociations)) && (
                        <div className="rounded-xl border border-[#134E3A]/25 bg-[#EEF2EC]/55 p-3 space-y-2 text-xs">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1.5 font-bold text-[#134E3A]">
                              <Send className="h-3.5 w-3.5" aria-hidden="true" />
                              Pozvana udruženja ({Math.max(compInvites.length, comp.invitedAssocCount ?? 0)})
                              {acceptedInvites.length > 0 && (
                                <span className="rounded bg-[#ECFDF5] px-1.5 py-0.5 text-[10px] font-bold text-[#065F46]">
                                  Potvrdilo: {acceptedInvites.length}
                                </span>
                              )}
                              {pendingInvitesCount > 0 && (
                                <span className="text-[11px] font-normal text-[#5C6B63]">
                                  · Čeka: {pendingInvitesCount}
                                </span>
                              )}
                            </span>

                            {canManage && comp.assocId && onInviteAssociations && remainingInvitableAssocs.length > 0 && (
                              <button
                                type="button"
                                onClick={() => {
                                  if (inviteDrawerCompId === comp.id) {
                                    setInviteDrawerCompId(null);
                                    setExtraInviteIds([]);
                                  } else {
                                    setInviteDrawerCompId(comp.id);
                                    setExtraInviteIds([]);
                                  }
                                }}
                                className="inline-flex items-center gap-1 rounded-lg border border-[#134E3A]/35 bg-white px-2.5 py-1 text-[11px] font-semibold text-[#134E3A] hover:bg-[#EEF2EC]"
                              >
                                <Plus className="h-3 w-3" aria-hidden="true" />
                                {inviteDrawerCompId === comp.id ? 'Zatvori poziv' : 'Pozovi udruženja'}
                              </button>
                            )}
                          </div>

                          {acceptedInvites.length > 0 && (
                            <div className="flex flex-wrap gap-1.5">
                              {acceptedInvites.map((inv) => (
                                <span
                                  key={inv.id}
                                  className="inline-flex items-center gap-1 rounded-md border border-[#134E3A]/25 bg-white px-2 py-0.5 text-[11px] font-semibold text-[#065F46]"
                                >
                                  <Check className="h-3 w-3" aria-hidden="true" />
                                  {inv.targetAssocName}
                                </span>
                              ))}
                            </div>
                          )}

                          {inviteDrawerCompId === comp.id && remainingInvitableAssocs.length > 0 && (
                            <div className="space-y-2 border-t border-[#134E3A]/20 pt-2">
                              <div className="flex flex-wrap gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => {
                                    const code = (comp.countryCode || 'RS').toUpperCase();
                                    setExtraInviteIds(
                                      remainingInvitableAssocs
                                        .filter((a) => (a.countryCode || 'RS').toUpperCase() === code)
                                        .map((a) => a.id)
                                    );
                                  }}
                                  className="rounded-lg bg-[#134E3A] px-2.5 py-1 text-[11px] font-semibold text-white"
                                >
                                  Sva iz države ({comp.countryCode || 'RS'})
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    const wKey = comp.waterName.trim().toLowerCase();
                                    setExtraInviteIds(
                                      remainingInvitableAssocs
                                        .filter((a) => a.river.toLowerCase().includes(wKey))
                                        .map((a) => a.id)
                                    );
                                  }}
                                  className="rounded-lg border border-[#134E3A]/35 bg-white px-2.5 py-1 text-[11px] font-semibold text-[#134E3A]"
                                >
                                  Sa iste reke
                                </button>
                              </div>

                              <div className="grid max-h-36 grid-cols-1 gap-1 overflow-y-auto sm:grid-cols-2">
                                {remainingInvitableAssocs.map((a) => {
                                  const checked = extraInviteIds.includes(a.id);
                                  return (
                                    <label
                                      key={a.id}
                                      className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#DDE3DA] bg-white px-2 py-1.5 text-[11px]"
                                    >
                                      <input
                                        type="checkbox"
                                        checked={checked}
                                        onChange={(e) => {
                                          if (e.target.checked) {
                                            setExtraInviteIds((prev) => [...prev, a.id]);
                                          } else {
                                            setExtraInviteIds((prev) =>
                                              prev.filter((id) => id !== a.id)
                                            );
                                          }
                                        }}
                                        className="h-3.5 w-3.5 accent-[#134E3A]"
                                      />
                                      <span className="truncate">
                                        {a.name} ({a.city})
                                      </span>
                                    </label>
                                  );
                                })}
                              </div>

                              <div className="flex justify-end gap-2">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setInviteDrawerCompId(null);
                                    setExtraInviteIds([]);
                                  }}
                                  className="rounded-lg border border-[#DDE3DA] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#5C6B63]"
                                >
                                  Otkaži
                                </button>
                                <button
                                  type="button"
                                  disabled={extraInviteBusy || extraInviteIds.length === 0}
                                  onClick={() => handleSendExtraInvites(comp)}
                                  className="inline-flex items-center gap-1 rounded-lg bg-[#134E3A] px-3 py-1 text-[11px] font-semibold text-white hover:bg-[#0F3F2F] disabled:opacity-50"
                                >
                                  <Send className="h-3 w-3" aria-hidden="true" />
                                  {extraInviteBusy
                                    ? 'Slanje...'
                                    : `Pošalji pozivnice (${extraInviteIds.length})`}
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      )}

                      {/* Pending Admin Approval Notice */}
                      {!isApproved && isOwner && !isAdmin && (
                        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#B45309]/35 bg-[#FEF3C7]/60 px-3 py-2 text-xs">
                          <span className="font-semibold text-[#92400E]">
                            {m.competitions.pendingAdminContactNote}
                          </span>
                          <a
                            href={`mailto:${SUPER_ADMIN_EMAIL}?subject=${encodeURIComponent(
                              `Competition Approval: ${comp.title}`
                            )}`}
                            className="inline-flex min-h-[34px] items-center gap-1 rounded-lg bg-[#B45309] px-2.5 text-[11px] font-semibold text-white hover:bg-[#92400E] whitespace-nowrap"
                          >
                            <Mail className="h-3 w-3" aria-hidden="true" />
                            {ui.contactAdminBtn}
                          </a>
                        </div>
                      )}

                      {/* Legal Disclaimer Strip */}
                      <p className="rounded-lg bg-[#F7F8F5] px-2.5 py-1.5 text-[10px] leading-snug text-[#5C6B63]">
                        Platforma služi isključivo za objavu najava i prijava ekipa. Ne naplaćujemo kotizacije niti snosimo odgovornost za organizaciju, dozvole na vodi, bezbednost učesnika ili isplatu nagrada.
                      </p>

                      {/* Actions Footer */}
                      <div className="mt-auto flex flex-wrap items-center gap-2 border-t border-[#DDE3DA] pt-3">
                        {canRegisterNow ? (
                          <button
                            type="button"
                            onClick={() => openTeamRegisterModal(comp)}
                            className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#134E3A] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#0F3F2F] whitespace-nowrap"
                          >
                            <UserPlus className="h-4 w-4 shrink-0" aria-hidden="true" />
                            {m.competitions.registerTeamBtn}
                          </button>
                        ) : (
                          comp.isActive &&
                          isApproved && (
                            <span className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 py-2 text-xs font-semibold text-[#5C6B63] whitespace-nowrap">
                              {isPastEvent
                                ? 'Takmičenje završeno'
                                : isFull
                                  ? 'Popunjeno'
                                  : 'Rok prijava istekao'}
                            </span>
                          )
                        )}

                        <button
                          type="button"
                          onClick={() => handleToggleRoster(comp)}
                          className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 py-2 text-xs font-semibold text-[#141E19] hover:bg-[#EEF2EC] whitespace-nowrap tabular-nums"
                        >
                          <Users className="h-4 w-4 text-[#134E3A]" aria-hidden="true" />
                          {isRosterOpen ? m.competitions.hideRegistrationsBtn : m.competitions.registrationsBtn}{' '}
                          ({liveRegisteredCount})
                        </button>

                        {onSavePegDraw && (
                          <button
                            type="button"
                            onClick={async () => {
                              const nextOpen = pegDrawOpenCompId === comp.id ? null : comp.id;
                              setPegDrawOpenCompId(nextOpen);
                              if (nextOpen && !registrationsByComp[comp.id]) {
                                await onLoadRegistrations(comp);
                              }
                            }}
                            className={`inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                              pegDrawOpenCompId === comp.id || (comp.pegDraw && comp.pegDraw.length > 0)
                                ? 'border-[#134E3A] bg-[#EEF2EC] text-[#134E3A]'
                                : 'border-[#DDE3DA] bg-white text-[#141E19] hover:bg-[#F7F8F5]'
                            }`}
                          >
                            <Shuffle className="h-3.5 w-3.5 text-[#134E3A]" aria-hidden="true" />
                            {lang === 'sr' ? 'Žreb boksova' : 'Peg Draw'}
                            {comp.pegDraw && comp.pegDraw.length > 0 ? ` (${comp.pegDraw.length})` : ''}
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => setDocsModalComp(comp)}
                          className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[#DDE3DA] bg-white px-3 py-2 text-xs font-semibold text-[#141E19] hover:bg-[#F7F8F5] whitespace-nowrap"
                        >
                          <FileText className="h-3.5 w-3.5 text-[#134E3A]" aria-hidden="true" />
                          {lang === 'sr' ? 'Pozivnica / Diploma' : 'Invite / Diploma'}
                        </button>

                        <a
                          href={
                            comp.lat !== undefined && comp.lng !== undefined
                              ? `https://www.google.com/maps/dir/?api=1&destination=${comp.lat},${comp.lng}`
                              : `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
                                  `${comp.waterName}, ${comp.city}, ${countryDisplay}`
                                )}`
                          }
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[#134E3A]/35 bg-[#EEF2EC] px-3 py-2 text-xs font-semibold text-[#134E3A] hover:bg-[#DCE7E0] whitespace-nowrap"
                        >
                          <Navigation className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{ui.navigateGoogleBtn}</span>
                          <ExternalLink className="h-3 w-3 opacity-70" aria-hidden="true" />
                        </a>

                        <a
                          href={telHref}
                          className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[#DDE3DA] bg-white px-3 py-2 text-xs font-semibold text-[#134E3A] hover:bg-[#F7F8F5] tabular-nums whitespace-nowrap"
                        >
                          <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                          {comp.phone}
                        </a>

                        {/* Live Center Button: Always visible to Manager / Active Referee, and visible to everyone when live/weighing or has live updates */}
                        {(canManage || isActiveReferee || isLiveNow || livePublicCount > 0) &&
                          onCreateCompetitionLiveUpdate && (
                            <button
                              type="button"
                              onClick={() =>
                                setLiveCenterModalState({
                                  compId: comp.id,
                                  tab: canManage || isActiveReferee ? 'control' : 'feed',
                                })
                              }
                              className={`inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold whitespace-nowrap ${
                                isLiveNow
                                  ? 'border-[#10B981] bg-[#134E3A] text-white hover:bg-[#0F3F2F]'
                                  : canManage || isActiveReferee
                                    ? 'border-[#134E3A]/40 bg-[#EEF2EC] text-[#134E3A] hover:bg-[#DCE7E0]'
                                    : 'border-[#DDE3DA] bg-white text-[#134E3A] hover:bg-[#F7F8F5]'
                              }`}
                            >
                              <Radio className="h-3.5 w-3.5" aria-hidden="true" />
                              {isLiveNow
                                ? `Uživo sa vode${livePublicCount > 0 ? ` (${livePublicCount})` : ''}`
                                : canManage || isActiveReferee
                                  ? `Live centar / Sudije${livePublicCount > 0 ? ` (${livePublicCount})` : ''}`
                                  : `Tok takmičenja (${livePublicCount})`}
                            </button>
                          )}

                        {canManage && onSaveCompetitionOfficialReport && (
                          <button
                            type="button"
                            onClick={() =>
                              setOfficialReportModalState({
                                compId: comp.id,
                                mode: comp.officialReport ? 'view' : 'edit',
                              })
                            }
                            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[#D97706]/45 bg-[#FEF3C7]/70 px-3 py-2 text-xs font-semibold text-[#92400E] hover:bg-[#FEF3C7] whitespace-nowrap"
                          >
                            <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
                            {comp.officialReport
                              ? 'Izveštaj i galerija'
                              : 'Objavi izveštaj (do 10 slika)'}
                          </button>
                        )}

                        {!canManage && isActiveReferee && onSaveCompetitionRefereeDraft && (
                          <button
                            type="button"
                            onClick={() =>
                              setOfficialReportModalState({ compId: comp.id, mode: 'edit' })
                            }
                            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[#134E3A]/40 bg-[#ECFDF5] px-3 py-2 text-xs font-semibold text-[#065F46] hover:bg-[#D1FAE5] whitespace-nowrap"
                          >
                            <ClipboardCheck className="h-3.5 w-3.5" aria-hidden="true" />
                            Popuni nacrt izveštaja (Sudija)
                          </button>
                        )}

                        {!canManage && !isActiveReferee && comp.officialReport && (
                          <button
                            type="button"
                            onClick={() =>
                              setOfficialReportModalState({ compId: comp.id, mode: 'view' })
                            }
                            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[#D97706]/45 bg-[#FEF3C7]/70 px-3 py-2 text-xs font-semibold text-[#92400E] hover:bg-[#FEF3C7] whitespace-nowrap"
                          >
                            <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
                            Izveštaj i galerija
                          </button>
                        )}

                        {!isOwner && comp.ownerId !== 'local' && onReportCompetition && (
                          <button
                            type="button"
                            onClick={() => {
                              setReportError(null);
                              setReportReason('lazno_takmicenje');
                              setReportDetails('');
                              setReportModalComp(comp);
                            }}
                            title="Prijavi sporno takmičenje"
                            aria-label="Prijavi sporno takmičenje"
                            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[#DDE3DA] bg-white text-[#5C6B63] hover:border-[#FECACA] hover:bg-[#FEF2F2] hover:text-[#991B1B]"
                          >
                            <Flag className="h-4 w-4" aria-hidden="true" />
                          </button>
                        )}

                        {canManage && (
                          <div className="flex items-center gap-1.5">
                            {isOwner && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => openEditCompForm(comp)}
                                  title={m.competitions.editBtn}
                                  aria-label={m.competitions.editBtn}
                                  className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] text-[#141E19] hover:bg-[#EEF2EC]"
                                >
                                  <Edit3 className="h-4 w-4" aria-hidden="true" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => onToggleCompetitionActive(comp)}
                                  title={comp.isActive ? m.competitions.pauseBtn : m.competitions.activateBtn}
                                  aria-label={comp.isActive ? m.competitions.pauseBtn : m.competitions.activateBtn}
                                  className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] text-[#141E19]"
                                >
                                  {comp.isActive ? (
                                    <PauseCircle className="h-4 w-4 text-[#B45309]" aria-hidden="true" />
                                  ) : (
                                    <PlayCircle className="h-4 w-4 text-[#134E3A]" aria-hidden="true" />
                                  )}
                                </button>
                              </>
                            )}
                            <button
                              type="button"
                              onClick={() => onDeleteCompetition(comp.id)}
                              title={m.competitions.deleteBtn}
                              aria-label={m.competitions.deleteBtn}
                              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[#FECACA] bg-[#FEF2F2] text-[#991B1B] hover:bg-[#FEE2E2]"
                            >
                              <Trash2 className="h-4 w-4" aria-hidden="true" />
                            </button>
                          </div>
                        )}
                      </div>

                      {/* Expandable Start List / Registered Teams */}
                      {isRosterOpen && (
                        <div className="border-t border-[#DDE3DA] pt-3 space-y-2">
                          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-[#141E19]">
                            <span>
                              {m.competitions.registeredTeamsTitle} ({regs.length}/{comp.maxTeams})
                            </span>
                            <div className="flex flex-wrap items-center gap-1.5">
                              {loadingRosterId === comp.id && (
                                <span className="text-[#5C6B63] font-normal">{ui.loadingRoster}</span>
                              )}
                              {canManage && regs.length > 0 && (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => handleCopyRoster(comp, regs)}
                                    className="inline-flex min-h-[32px] items-center gap-1 rounded-lg border border-[#DDE3DA] bg-white px-2.5 text-[11px] font-semibold text-[#134E3A] hover:bg-[#EEF2EC]"
                                  >
                                    <Copy className="h-3 w-3" aria-hidden="true" />
                                    Kopiraj spisak
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleDownloadRosterCsv(comp, regs)}
                                    className="inline-flex min-h-[32px] items-center gap-1 rounded-lg border border-[#DDE3DA] bg-white px-2.5 text-[11px] font-semibold text-[#134E3A] hover:bg-[#EEF2EC]"
                                  >
                                    <Download className="h-3 w-3" aria-hidden="true" />
                                    Preuzmi CSV
                                  </button>
                                </>
                              )}
                            </div>
                          </div>
                          {regs.length === 0 ? (
                            <p className="rounded-xl bg-[#F7F8F5] px-3 py-2.5 text-xs text-[#5C6B63]">
                              {m.competitions.noTeamsYet}
                            </p>
                          ) : (
                            <div className="space-y-1.5">
                              {regs.map((reg, idx) => {
                                const canRemoveReg =
                                  isOwner ||
                                  isAdmin ||
                                  (currentUserId && reg.ownerId === currentUserId) ||
                                  (!currentUserId && reg.ownerId === 'local');
                                return (
                                  <div
                                    key={reg.id}
                                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#EEF2EC] bg-[#F7F8F5] px-3 py-2 text-xs"
                                  >
                                    <div>
                                      <span className="font-mono font-bold text-[#134E3A] mr-1.5">
                                        #{idx + 1}
                                      </span>
                                      <strong className="text-[#141E19]">{reg.teamName}</strong>
                                      {reg.clubName && (
                                        <span className="ml-1.5 font-semibold text-[#134E3A]">
                                          ({reg.clubName})
                                        </span>
                                      )}
                                      <span className="text-[#5C6B63]">
                                        {' '}· {reg.captainName} · {reg.membersCount} {ui.membersShort}
                                      </span>
                                      {reg.membersNote && (
                                        <p className="mt-0.5 text-[11px] text-[#5C6B63]">
                                          {reg.membersNote}
                                        </p>
                                      )}
                                      {reg.contactPhone && (
                                        <p className="mt-0.5 font-mono text-[11px] font-semibold text-[#134E3A]">
                                          {reg.contactPhone}
                                        </p>
                                      )}
                                    </div>
                                    {canRemoveReg && (
                                      <button
                                        type="button"
                                        onClick={() => onDeleteRegistration(comp.id, reg.id)}
                                        title={m.competitions.removeTeamBtn}
                                        aria-label={m.competitions.removeTeamBtn}
                                        className="inline-flex min-h-[34px] min-w-[34px] items-center justify-center rounded-lg text-[#991B1B] hover:bg-[#FEE2E2]"
                                      >
                                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                      </button>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      )}
                      {/* Expandable Peg Draw Panel */}
                      {pegDrawOpenCompId === comp.id && onSavePegDraw && (
                        <CompetitionPegDrawDrawer
                          comp={comp}
                          registrations={regs}
                          canManage={canManage}
                          onLoadRegistrations={onLoadRegistrations}
                          onSavePegDraw={onSavePegDraw}
                        />
                      )}
                    </div>
                  </article>
                );
              })}
            </section>
          )}

          {/* Bottom Google Ads Slot — ONLY in Commercial mode (Udruženja stay ad-free!) */}
          {!isClubMode && (
            <SponsorBannerSlot
              banners={sponsorBanners}
              activeCountryCode={activeCountryCode}
              googleAdsOnly
              isAdmin={isAdmin}
              onOpenAdmin={onOpenAdmin}
            />
          )}
        </div>
      )}

      {/* ==================== TAB 2: COMMERCIAL LAKES & RIVERS ==================== */}
      {subTab === 'waters' && (
        <div className="space-y-6">
          {showWaterForm && (
            <section className="rounded-2xl border border-[#134E3A]/30 bg-white p-5 sm:p-6 shadow-xs">
              <div className="flex items-center justify-between gap-3 border-b border-[#DDE3DA] pb-3">
                <h2 className="font-display text-lg font-bold text-[#141E19]">
                  {editingWater ? ui.editWaterTitle : ui.createWaterTitle}
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    resetWaterForm();
                    setShowWaterForm(false);
                  }}
                  className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl border border-[#DDE3DA] text-[#5C6B63] hover:bg-[#F7F8F5]"
                  aria-label={ui.closeBtn}
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <form onSubmit={handleWaterSubmit} className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
                <div className="space-y-4">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div>
                      <label
                        htmlFor="w-kind"
                        className="block text-xs font-semibold uppercase tracking-wider text-[#5C6B63]"
                      >
                        {ui.waterKindLabel}
                      </label>
                      <select
                        id="w-kind"
                        value={waterKind}
                        onChange={(e) => setWaterKind(e.target.value as CommercialWaterKind)}
                        className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 py-2 text-sm font-semibold text-[#141E19]"
                      >
                        {Object.entries(waterKindLabels).map(([k, lbl]) => (
                          <option key={k} value={k}>
                            {lbl}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label
                        htmlFor="w-country"
                        className="block text-xs font-semibold uppercase tracking-wider text-[#5C6B63]"
                      >
                        {m.competitions.countryFilterLabel} *
                      </label>
                      <select
                        id="w-country"
                        value={waterCountryCode}
                        onChange={(e) => setWaterCountryCode(e.target.value)}
                        className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 py-2 text-sm font-semibold text-[#141E19]"
                      >
                        {EUROPEAN_COUNTRIES.map((cItem) => (
                          <option key={cItem.code} value={cItem.code}>
                            {cItem.names[lang] || cItem.names.en}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label
                        htmlFor="w-city"
                        className="block text-xs font-semibold uppercase tracking-wider text-[#5C6B63]"
                      >
                        {m.competitions.cityLabel} *
                      </label>
                      <input
                        id="w-city"
                        type="text"
                        required
                        maxLength={80}
                        value={waterCity}
                        onChange={(e) => setWaterCity(e.target.value)}
                        className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3.5 py-2 text-sm text-[#141E19]"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="w-name"
                      className="block text-xs font-semibold uppercase tracking-wider text-[#5C6B63]"
                    >
                      {ui.waterNameLabel}
                    </label>
                    <input
                      id="w-name"
                      type="text"
                      required
                      maxLength={120}
                      value={waterName}
                      onChange={(e) => setWaterName(e.target.value)}
                      className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3.5 py-2 text-sm text-[#141E19]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="w-species"
                      className="block text-xs font-semibold uppercase tracking-wider text-[#5C6B63]"
                    >
                      {m.competitions.speciesLabel} *
                    </label>
                    <input
                      id="w-species"
                      type="text"
                      required
                      maxLength={160}
                      value={waterSpecies}
                      onChange={(e) => setWaterSpecies(e.target.value)}
                      className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3.5 py-2 text-sm text-[#141E19]"
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div className="sm:col-span-2">
                      <label
                        htmlFor="w-price"
                        className="block text-xs font-semibold uppercase tracking-wider text-[#5C6B63]"
                      >
                        {m.competitions.dailyTicketLabel} ({ui.negotiable})
                      </label>
                      <input
                        id="w-price"
                        type="number"
                        min={0}
                        max={1000000}
                        value={waterPrice}
                        onChange={(e) => setWaterPrice(e.target.value)}
                        placeholder="20"
                        className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3.5 py-2 text-sm tabular-nums text-[#141E19]"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="w-curr"
                        className="block text-xs font-semibold uppercase tracking-wider text-[#5C6B63]"
                      >
                        {ui.currencyLabel}
                      </label>
                      <select
                        id="w-curr"
                        value={waterCurrency}
                        onChange={(e) => setWaterCurrency(e.target.value as ClassifiedCurrency)}
                        className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 py-2 text-sm font-semibold text-[#141E19]"
                      >
                        <option value="EUR">EUR (€)</option>
                        <option value="RSD">RSD</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="w-phone"
                        className="block text-xs font-semibold uppercase tracking-wider text-[#5C6B63]"
                      >
                        {m.competitions.phoneLabel} *
                      </label>
                      <input
                        id="w-phone"
                        type="tel"
                        required
                        maxLength={40}
                        value={waterPhone}
                        onChange={(e) => setWaterPhone(e.target.value)}
                        placeholder="+381 64 ..."
                        className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3.5 py-2 text-sm tabular-nums text-[#141E19]"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="w-fac"
                        className="block text-xs font-semibold uppercase tracking-wider text-[#5C6B63]"
                      >
                        {m.competitions.facilitiesLabel}
                      </label>
                      <input
                        id="w-fac"
                        type="text"
                        maxLength={160}
                        value={waterFacilities}
                        onChange={(e) => setWaterFacilities(e.target.value)}
                        className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3.5 py-2 text-sm text-[#141E19]"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="w-rules"
                      className="block text-xs font-semibold uppercase tracking-wider text-[#5C6B63]"
                    >
                      {m.competitions.rulesLabel} *
                    </label>
                    <textarea
                      id="w-rules"
                      rows={4}
                      required
                      maxLength={600}
                      value={waterRules}
                      onChange={(e) => setWaterRules(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3.5 py-2 text-sm text-[#141E19]"
                    />
                  </div>

                  <div>
                    <div className="flex flex-wrap items-center gap-3">
                      <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-4 py-2 text-xs font-semibold text-[#134E3A] hover:bg-[#EEF2EC]">
                        <Camera className="h-4 w-4" aria-hidden="true" />
                        <span>
                          {waterPhotoBusy
                            ? ui.processingPhoto
                            : waterPhoto
                              ? ui.changePhoto
                              : ui.addPhotoWater}
                        </span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleWaterPhotoChange}
                          className="sr-only"
                        />
                      </label>
                      {waterPhoto && (
                        <button
                          type="button"
                          onClick={() => setWaterPhoto(undefined)}
                          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#DDE3DA] bg-white px-3 py-2 text-xs font-semibold text-[#991B1B]"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          {ui.removePhoto}
                        </button>
                      )}
                    </div>
                    {waterPhoto && (
                      <img
                        src={waterPhoto}
                        alt={waterName || ui.waterNameLabel}
                        referrerPolicy="no-referrer"
                        className="mt-2 h-32 w-full rounded-xl object-cover border border-[#DDE3DA]"
                      />
                    )}
                  </div>
                </div>

                {waterFormError && (
                  <div className="lg:col-span-2 rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] px-4 py-3 text-xs font-semibold text-[#991B1B]">
                    {waterFormError}
                  </div>
                )}

                <div className="lg:col-span-2 flex justify-end gap-3 border-t border-[#DDE3DA] pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      resetWaterForm();
                      setShowWaterForm(false);
                    }}
                    className="min-h-[44px] rounded-xl border border-[#DDE3DA] bg-white px-4 py-2 text-sm font-semibold text-[#47554E]"
                  >
                    {m.classifieds.cancelBtn}
                  </button>
                  <button
                    type="submit"
                    disabled={waterSubmitting || waterPhotoBusy}
                    className="min-h-[44px] rounded-xl bg-[#134E3A] px-5 py-2 text-sm font-semibold text-white hover:bg-[#0F3F2F] disabled:opacity-60"
                  >
                    {waterSubmitting
                      ? ui.savingText
                      : editingWater
                        ? ui.saveChangesBtn
                        : ui.publishWaterBtn}
                  </button>
                </div>
              </form>
            </section>
          )}

          {/* Water Filters & Search */}
          <section className="flex flex-col gap-3 rounded-2xl border border-[#DDE3DA] bg-white p-4 xl:flex-row xl:items-center xl:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex flex-wrap rounded-xl bg-[#F7F8F5] p-1 border border-[#DDE3DA] gap-1">
                {(['sve', 'jezero', 'reka', 'ribnjak', 'revir'] as const).map((k) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setWaterKindFilter(k)}
                    className={`min-h-[38px] rounded-lg px-3 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
                      waterKindFilter === k
                        ? 'bg-[#134E3A] text-white'
                        : 'text-[#47554E] hover:text-[#141E19]'
                    }`}
                  >
                    {k === 'sve' ? ui.allWaterKindsOpt : waterKindLabels[k]}
                  </button>
                ))}
              </div>

              <div className="inline-flex items-center gap-1.5 rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-2.5">
                <Globe2 className="h-4 w-4 text-[#134E3A] shrink-0" aria-hidden="true" />
                <select
                  aria-label={m.competitions.countryFilterLabel}
                  value={waterCountryFilter}
                  onChange={(e) => setWaterCountryFilter(e.target.value)}
                  className="min-h-[40px] bg-transparent py-1 pr-1 text-xs font-semibold text-[#141E19] focus:outline-none"
                >
                  <option value="ALL">{m.competitions.allCountriesOption}</option>
                  {EUROPEAN_COUNTRIES.map((cItem) => (
                    <option key={cItem.code} value={cItem.code}>
                      {cItem.names[lang] || cItem.names.en} ({cItem.code})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="relative w-full xl:max-w-xs">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5C6B63]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={waterSearch}
                onChange={(e) => setWaterSearch(e.target.value)}
                placeholder={ui.searchWatersPlaceholder}
                className="min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] pl-9 pr-3 text-xs sm:text-sm text-[#141E19] focus:border-[#134E3A] focus:bg-white focus:outline-none"
              />
            </div>
          </section>

          {/* Waters Grid */}
          {filteredWaters.length === 0 ? (
            <section className="rounded-2xl border border-dashed border-[#DDE3DA] bg-white p-10 text-center">
              <Waves className="mx-auto h-10 w-10 text-[#8B9B92]" aria-hidden="true" />
              <h2 className="mt-3 font-display text-lg font-bold text-[#141E19]">
                {m.competitions.emptyWaters}
              </h2>
              {!showWaterForm && (
                <button
                  type="button"
                  onClick={() => {
                    resetWaterForm();
                    setShowWaterForm(true);
                  }}
                  className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#134E3A] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0F3F2F]"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  {m.competitions.newWaterBtn}
                </button>
              )}
            </section>
          ) : (
            <section className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {filteredWaters.map((w) => {
                const isOwner = Boolean(
                  (currentUserId && w.ownerId === currentUserId) ||
                    (!currentUserId && w.ownerId === 'local')
                );
                const canManage = isOwner || isAdmin;
                const telHref = `tel:${w.phone.replace(/[^+\d]/g, '')}`;
                const countryDisplay =
                  getLocalizedCountryName(w.countryCode, lang) ||
                  w.countryName ||
                  getLocalizedCountryName('RS', lang);

                return (
                  <article
                    key={w.id}
                    className={`flex flex-col overflow-hidden rounded-2xl border bg-white shadow-xs ${
                      w.isActive ? 'border-[#DDE3DA]' : 'border-[#D97706]/50 opacity-85'
                    }`}
                  >
                    <div className="relative h-44 w-full overflow-hidden bg-[#EEF2EC]">
                      {w.photoDataUrl ? (
                        <button
                          type="button"
                          onClick={() => setLightboxPhoto({ src: w.photoDataUrl!, title: w.name })}
                          className="block h-full w-full text-left"
                        >
                          <img
                            src={w.photoDataUrl}
                            alt={w.name}
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-cover transition-transform duration-300 hover:scale-[1.03]"
                          />
                        </button>
                      ) : (
                        <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 text-[#5C6B63]">
                          <ImageIcon className="h-8 w-8 opacity-55" aria-hidden="true" />
                          <span className="text-xs font-medium">{waterKindLabels[w.waterKind]}</span>
                        </div>
                      )}
                      <span className="absolute right-3 top-3 rounded-lg bg-[#141E19]/80 px-2.5 py-1 text-[11px] font-semibold text-white">
                        {countryDisplay}
                      </span>
                    </div>

                    <div className="flex flex-1 flex-col p-4 space-y-3">
                      <div>
                        <div className="flex items-center justify-between gap-2 text-xs text-[#5C6B63]">
                          <span className="font-bold uppercase tracking-wider text-[#134E3A]">
                            {waterKindLabels[w.waterKind]}
                          </span>
                          <span className="font-bold text-[#141E19] tabular-nums">
                            {formatPrice(w.dailyTicketPrice, w.currency, ui.negotiable)}
                          </span>
                        </div>
                        <h3 className="mt-1 font-display text-base font-bold text-[#141E19]">
                          {w.name}
                        </h3>
                        <p className="mt-0.5 flex items-center gap-1 text-xs text-[#5C6B63]">
                          <MapPin className="h-3.5 w-3.5 text-[#134E3A]" aria-hidden="true" />
                          <span>{[w.city, countryDisplay].filter(Boolean).join(', ')}</span>
                          {w.createdAtLabel && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span>{w.createdAtLabel}</span>
                            </>
                          )}
                        </p>
                      </div>

                      <div className="rounded-xl border border-[#EEF2EC] bg-[#F7F8F5] p-3 text-xs space-y-1.5">
                        <p className="text-[#141E19]">
                          <strong className="text-[#134E3A]">{m.competitions.speciesLabel}:</strong>{' '}
                          {w.fishSpecies}
                        </p>
                        <p className="whitespace-pre-line text-[#36443D]">{w.rulesAndConditions}</p>
                        {w.facilities && (
                          <p className="text-[#5C6B63]">
                            <strong>{m.competitions.facilitiesLabel}:</strong> {w.facilities}
                          </p>
                        )}
                      </div>

                      <div className="mt-auto flex flex-wrap items-center gap-2 border-t border-[#DDE3DA] pt-3">
                        <a
                          href={telHref}
                          className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#134E3A] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#0F3F2F] tabular-nums"
                        >
                          <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                          {ui.reservationsPrefix}: {w.phone}
                        </a>

                        {canManage && (
                          <div className="flex items-center gap-1.5">
                            {isOwner && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => openEditWaterForm(w)}
                                  title={m.competitions.editBtn}
                                  aria-label={m.competitions.editBtn}
                                  className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] text-[#141E19]"
                                >
                                  <Edit3 className="h-4 w-4" aria-hidden="true" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => onToggleWaterActive(w)}
                                  title={w.isActive ? m.competitions.pauseBtn : m.competitions.activateBtn}
                                  aria-label={w.isActive ? m.competitions.pauseBtn : m.competitions.activateBtn}
                                  className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[#DDE3DA] bg-[#F7F8F5]"
                                >
                                  {w.isActive ? (
                                    <PauseCircle className="h-4 w-4 text-[#B45309]" aria-hidden="true" />
                                  ) : (
                                    <PlayCircle className="h-4 w-4 text-[#134E3A]" aria-hidden="true" />
                                  )}
                                </button>
                              </>
                            )}
                            <button
                              type="button"
                              onClick={() => onDeleteWater(w.id)}
                              title={m.competitions.deleteBtn}
                              aria-label={m.competitions.deleteBtn}
                              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[#FECACA] bg-[#FEF2F2] text-[#991B1B]"
                            >
                              <Trash2 className="h-4 w-4" aria-hidden="true" />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </section>
          )}
        </div>
      )}

      {/* Team Registration Modal (Direct Club / Team Signup) */}
      {registerModalComp && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-xs sm:items-center sm:p-4"
          onClick={() => setRegisterModalComp(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-white p-5 sm:rounded-3xl sm:p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-[#DDE3DA] pb-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#134E3A]">
                  {m.competitions.teamModalTitle}
                </p>
                <h2 className="mt-0.5 font-display text-lg font-bold text-[#141E19]">
                  {registerModalComp.title}
                </h2>
                <p className="text-xs text-[#5C6B63]">
                  {registerModalComp.eventDate} · {registerModalComp.waterName} ·{' '}
                  {formatPrice(registerModalComp.entryFee, registerModalComp.currency, ui.freeEntry)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setRegisterModalComp(null)}
                className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl text-[#5C6B63] hover:bg-[#F7F8F5]"
                aria-label={ui.closeBtn}
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleTeamSubmit} className="space-y-3.5">
              <div>
                <label htmlFor="reg-club" className="block text-xs font-semibold text-[#47554E]">
                  {m.competitions.clubSelectLabel}
                </label>
                <select
                  id="reg-club"
                  value={regClubChoice}
                  onChange={(e) => setRegClubChoice(e.target.value)}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-sm text-[#141E19]"
                >
                  {approvedPublicAssocs.map((a) => (
                    <option key={a.id} value={a.name}>
                      {a.name} ({a.city})
                    </option>
                  ))}
                  <option value="__custom__">{m.competitions.clubCustomOption}</option>
                </select>
                {regClubChoice === '__custom__' && (
                  <input
                    type="text"
                    maxLength={100}
                    value={regCustomClubName}
                    onChange={(e) => setRegCustomClubName(e.target.value)}
                    placeholder={m.competitions.clubCustomPlaceholder}
                    className="mt-2 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3.5 text-sm text-[#141E19]"
                  />
                )}
              </div>

              <div>
                <label htmlFor="reg-team" className="block text-xs font-semibold text-[#47554E]">
                  {m.competitions.teamNameLabel}
                </label>
                <input
                  id="reg-team"
                  type="text"
                  required
                  maxLength={100}
                  value={regTeamName}
                  onChange={(e) => setRegTeamName(e.target.value)}
                  placeholder={m.competitions.teamNamePlaceholder}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3.5 text-sm text-[#141E19]"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="reg-cap" className="block text-xs font-semibold text-[#47554E]">
                    {m.competitions.captainLabel}
                  </label>
                  <input
                    id="reg-cap"
                    type="text"
                    required
                    maxLength={80}
                    value={regCaptainName}
                    onChange={(e) => setRegCaptainName(e.target.value)}
                    placeholder={m.competitions.captainPlaceholder}
                    className="mt-1 min-h-[44px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3.5 text-sm text-[#141E19]"
                  />
                </div>
                <div>
                  <label htmlFor="reg-cnt" className="block text-xs font-semibold text-[#47554E]">
                    {m.competitions.membersCountLabel}
                  </label>
                  <input
                    id="reg-cnt"
                    type="number"
                    min={1}
                    max={20}
                    required
                    value={regMembersCount}
                    onChange={(e) => setRegMembersCount(e.target.value)}
                    className="mt-1 min-h-[44px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3.5 text-sm tabular-nums text-[#141E19]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="reg-phone" className="block text-xs font-semibold text-[#47554E]">
                  {m.competitions.contactLabel}
                </label>
                <input
                  id="reg-phone"
                  type="text"
                  required
                  maxLength={40}
                  value={regPhone}
                  onChange={(e) => setRegPhone(e.target.value)}
                  placeholder={m.competitions.contactPlaceholder}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3.5 text-sm tabular-nums text-[#141E19]"
                />
              </div>

              <div>
                <label htmlFor="reg-note" className="block text-xs font-semibold text-[#47554E]">
                  {m.competitions.notesLabel}
                </label>
                <input
                  id="reg-note"
                  type="text"
                  maxLength={200}
                  value={regMembersNote}
                  onChange={(e) => setRegMembersNote(e.target.value)}
                  placeholder={m.competitions.notesPlaceholder}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3.5 text-sm text-[#141E19]"
                />
              </div>

              {/* GDPR Notice & Consent for Captain Phone */}
              <div className="rounded-xl border border-[#134E3A]/25 bg-[#EEF2EC]/60 p-3">
                <label className="flex cursor-pointer items-start gap-2.5 text-[11px] leading-relaxed text-[#141E19]">
                  <input
                    type="checkbox"
                    checked={regGdprAccepted}
                    onChange={(e) => setRegGdprAccepted(e.target.checked)}
                    className="mt-0.5 h-4 w-4 shrink-0 rounded border-[#134E3A] accent-[#134E3A]"
                  />
                  <span>
                    <strong>Zaštita privatnosti (GDPR):</strong> Saglasan sam da se kontakt telefon kapitena čuva izolovano i prosledi <strong>isključivo organizatoru ovog takmičenja</strong> ({registerModalComp.organizerName}) radi evidencije i komunikacije oko starta. Ostali posetioci vide samo naziv ekipe, kluba i kapitena.
                  </span>
                </label>
              </div>

              {regError && (
                <p className="rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] px-3 py-2 text-xs font-semibold text-[#991B1B]">
                  {regError}
                </p>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setRegisterModalComp(null)}
                  className="min-h-[44px] rounded-xl border border-[#DDE3DA] bg-white px-4 text-sm font-semibold text-[#47554E]"
                >
                  {m.classifieds.cancelBtn}
                </button>
                <button
                  type="submit"
                  disabled={regSubmitting}
                  className="min-h-[44px] rounded-xl bg-[#134E3A] px-5 text-sm font-semibold text-white hover:bg-[#0F3F2F] disabled:opacity-60"
                >
                  {regSubmitting ? m.competitions.submittingTeam : m.competitions.submitTeamBtn}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Report Competition Modal */}
      {reportModalComp && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-xs sm:items-center sm:p-4"
          onClick={() => setReportModalComp(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-white p-5 sm:rounded-3xl sm:p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-[#DDE3DA] pb-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#991B1B] flex items-center gap-1.5">
                  <Flag className="h-3.5 w-3.5" aria-hidden="true" />
                  Prijavi takmičenje
                </p>
                <h2 className="mt-0.5 font-display text-base font-bold text-[#141E19]">
                  {reportModalComp.title}
                </h2>
                <p className="text-xs text-[#5C6B63]">
                  Organizator: {reportModalComp.organizerName}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setReportModalComp(null)}
                className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl text-[#5C6B63] hover:bg-[#F7F8F5]"
                aria-label={ui.closeBtn}
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleSubmitCompReport} className="space-y-3.5">
              <div>
                <label htmlFor="comp-rep-reason" className="block text-xs font-semibold text-[#47554E]">
                  Razlog prijave *
                </label>
                <select
                  id="comp-rep-reason"
                  value={reportReason}
                  onChange={(e) => setReportReason(e.target.value as CompetitionReportReason)}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-sm font-semibold text-[#141E19]"
                >
                  <option value="lazno_takmicenje">Lažno takmičenje / nepostojeći događaj</option>
                  <option value="sumnjiva_kotizacija">Sumnjiva kotizacija ili obmanjujuće nagrade</option>
                  <option value="nezakonit_ribolov">Kršenje zakona o ribarstvu / bez dozvole na vodi</option>
                  <option value="drugo">Drugi razlog</option>
                </select>
              </div>

              <div>
                <label htmlFor="comp-rep-details" className="block text-xs font-semibold text-[#47554E]">
                  Dodatno obrazloženje (opciono)
                </label>
                <textarea
                  id="comp-rep-details"
                  rows={3}
                  maxLength={500}
                  value={reportDetails}
                  onChange={(e) => setReportDetails(e.target.value)}
                  placeholder="Navedi kratko zašto je objava sporna..."
                  className="mt-1 w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 py-2 text-sm text-[#141E19]"
                />
              </div>

              {reportError && (
                <p className="rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] px-3 py-2 text-xs font-semibold text-[#991B1B]">
                  {reportError}
                </p>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setReportModalComp(null)}
                  className="min-h-[44px] rounded-xl border border-[#DDE3DA] bg-white px-4 text-sm font-semibold text-[#47554E]"
                >
                  Otkaži
                </button>
                <button
                  type="submit"
                  disabled={reportSubmitting}
                  className="min-h-[44px] rounded-xl bg-[#991B1B] px-5 text-sm font-semibold text-white hover:bg-[#7F1D1D] disabled:opacity-60"
                >
                  {reportSubmitting ? 'Slanje...' : 'Pošalji prijavu'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Photo Lightbox */}
      {lightboxPhoto && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          onClick={() => setLightboxPhoto(null)}
        >
          <div
            className="relative max-h-[90vh] max-w-3xl overflow-hidden rounded-2xl bg-white shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#DDE3DA] px-4 py-3">
              <span className="truncate pr-4 text-sm font-bold text-[#141E19]">
                {lightboxPhoto.title}
              </span>
              <button
                type="button"
                onClick={() => setLightboxPhoto(null)}
                className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl border border-[#DDE3DA] text-[#141E19]"
                aria-label={ui.closeBtn}
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <img
              src={lightboxPhoto.src}
              alt={lightboxPhoto.title}
              referrerPolicy="no-referrer"
              className="max-h-[78vh] w-full bg-[#141E19] object-contain"
            />
          </div>
        </div>
      )}
      {/* Official Invitation, Score Sheet & PNG Diploma Generator Modal */}
      {docsModalComp && (
        <CompetitionDocsModal comp={docsModalComp} onClose={() => setDocsModalComp(null)} />
      )}

      {/* Official Competition Report + 10-Photo Gallery Modal */}
      {officialReportModalState &&
        (() => {
          const modalComp = competitions.find((c) => c.id === officialReportModalState.compId);
          if (!modalComp) return null;
          const modalIsOwner = Boolean(
            (currentUserId && modalComp.ownerId === currentUserId) ||
              (!currentUserId && modalComp.ownerId === 'local')
          );
          const modalIsDelegate = Boolean(
            currentUserId &&
              ((modalComp.assocId && eligibleAssocs.some((a) => a.id === modalComp.assocId)) ||
                (modalComp.organizerEntityId &&
                  (eligibleFederations.some((f) => f.id === modalComp.organizerEntityId) ||
                    eligibleCommercialOrgs.some((o) => o.id === modalComp.organizerEntityId))))
          );
          const modalCanManage = modalIsOwner || modalIsDelegate || isAdmin;
          const modalIsActiveReferee = Boolean(
            currentUserId &&
              (modalComp.liveStatus === 'live' || modalComp.liveStatus === 'weighing') &&
              modalComp.activeRefereeUids?.includes(currentUserId)
          );
          return (
            <CompetitionReportModal
              comp={modalComp}
              photos={reportPhotosByComp[modalComp.id] || []}
              canManage={modalCanManage}
              isActiveReferee={modalIsActiveReferee}
              initialMode={officialReportModalState.mode}
              onClose={() => setOfficialReportModalState(null)}
              onLoadPhotos={(cid) => onLoadCompetitionReportPhotos?.(cid)}
              onSaveReport={async (cid, rep, options) => {
                if (onSaveCompetitionOfficialReport) {
                  await onSaveCompetitionOfficialReport(cid, rep, options);
                }
              }}
              onSaveRefereeDraft={onSaveCompetitionRefereeDraft}
              onUploadPhoto={async (cid, payload) => {
                if (onUploadCompetitionReportPhoto) {
                  await onUploadCompetitionReportPhoto(cid, payload);
                }
              }}
              onUpdatePhotoCaption={async (cid, photoId, caption) => {
                if (onUpdateCompetitionReportPhotoCaption) {
                  await onUpdateCompetitionReportPhotoCaption(cid, photoId, caption);
                }
              }}
              onDeletePhoto={async (cid, photoId) => {
                if (onDeleteCompetitionReportPhoto) {
                  await onDeleteCompetitionReportPhoto(cid, photoId);
                }
              }}
              onShareToForum={onShareCompetitionReportToForum}
              onOpenForum={onOpenForum}
            />
          );
        })()}

      {/* Competition Live Center + On-Site Referee Control Room Modal */}
      {liveCenterModalState &&
        (() => {
          const modalComp = competitions.find((c) => c.id === liveCenterModalState.compId);
          if (!modalComp) return null;
          const modalIsOwner = Boolean(
            (currentUserId && modalComp.ownerId === currentUserId) ||
              (!currentUserId && modalComp.ownerId === 'local')
          );
          const modalIsDelegate = Boolean(
            currentUserId &&
              ((modalComp.assocId && eligibleAssocs.some((a) => a.id === modalComp.assocId)) ||
                (modalComp.organizerEntityId &&
                  (eligibleFederations.some((f) => f.id === modalComp.organizerEntityId) ||
                    eligibleCommercialOrgs.some((o) => o.id === modalComp.organizerEntityId))))
          );
          const modalCanManage = modalIsOwner || modalIsDelegate || isAdmin;
          const modalIsActiveReferee = Boolean(
            currentUserId &&
              (modalComp.liveStatus === 'live' || modalComp.liveStatus === 'weighing') &&
              modalComp.activeRefereeUids?.includes(currentUserId)
          );
          const authorRole: 'organizer' | 'delegate' | 'referee' | 'admin' = modalIsOwner
            ? 'organizer'
            : modalIsDelegate
              ? 'delegate'
              : isAdmin
                ? 'admin'
                : 'referee';

          return (
            <CompetitionLiveCenterModal
              comp={modalComp}
              updates={liveUpdatesByComp[modalComp.id] || []}
              canManage={modalCanManage}
              isActiveReferee={modalIsActiveReferee}
              authorRoleForCurrentUser={authorRole}
              initialTab={liveCenterModalState.tab}
              onClose={() => setLiveCenterModalState(null)}
              onLoadUpdates={(cid, includeInternal) =>
                onLoadCompetitionLiveUpdates?.(cid, includeInternal)
              }
              onSetLiveStatus={async (cid, status) => {
                if (onSetCompetitionLiveStatus) {
                  await onSetCompetitionLiveStatus(cid, status);
                }
              }}
              onUpdateReferees={async (cid, refs) => {
                if (onUpdateCompetitionReferees) {
                  await onUpdateCompetitionReferees(cid, refs);
                }
              }}
              onCreateLiveUpdate={async (cid, payload) => {
                if (onCreateCompetitionLiveUpdate) {
                  await onCreateCompetitionLiveUpdate(cid, payload);
                }
              }}
              onDeleteLiveUpdate={async (cid, updateId) => {
                if (onDeleteCompetitionLiveUpdate) {
                  await onDeleteCompetitionLiveUpdate(cid, updateId);
                }
              }}
              onOpenReportModal={(mode) =>
                setOfficialReportModalState({ compId: modalComp.id, mode })
              }
              onShareLiveUpdateToForum={onShareLiveUpdateToForum}
            />
          );
        })()}
    </div>
  );
};
