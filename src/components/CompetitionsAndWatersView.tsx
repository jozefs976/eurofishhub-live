import React, { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import fishingCompetitionBannerImg from '../assets/images/fishing_competition_banner_1794919521228.jpg';
import commercialLakeBannerImg from '../assets/images/commercial_lake_banner_1794919520360.jpg';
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
  Heart,
  Image as ImageIcon,
  Lock,
  Mail,
  MapPin,
  Megaphone,
  MessageSquare,
  Navigation,
  PauseCircle,
  Phone,
  PlayCircle,
  Plus,
  Radio,
  Search,
  Send,
  Share2,
  ShieldCheck,
  Shuffle,
  Sparkles,
  Star,
  Trash2,
  Trophy,
  UserPlus,
  Users,
  Video,
  Waves,
  X,
} from 'lucide-react';
import { useEnabledCountries } from '../context/EnabledCountriesContext';
import { EUROPEAN_COUNTRIES, getLocalizedCountryName } from '../data/europeanCountries';
import {
  getRegionsForCountry,
  inferRegionFromCity,
  matchesRegionFilter,
  resolveItemRegion,
} from '../data/europeanRegions';
import { SUPER_ADMIN_EMAIL } from '../firebase';
import { useI18n } from '../i18n/I18nContext';
import { getPhaseBText } from '../i18n/phaseBTranslations';
import { getPhaseGText } from '../i18n/phaseGTranslations';
import { searchEuropeanLocations } from '../services/europeanRiversService';
import { PhotoUploadButtons } from './PhotoUploadButtons';
import {
  ClassifiedCurrency,
  CommercialFeeStatus,
  CommercialOrganizerKind,
  CommercialOrganizerProfile,
  CommercialTeamRecord,
  CommercialWater,
  CommercialWaterAmenity,
  CommercialWaterKind,
  CommercialWaterPrivateFeedback,
  CommercialWaterRegime,
  CommercialWaterReportReason,
  CommercialWaterReservation,
  CommercialWaterReservationDuration,
  CommercialWaterReservationExtra,
  CommercialWaterReservationStatus,
  CommercialWaterReview,
  CompetitionDiscipline,
  CompetitionDurationPreset,
  CompetitionEventKind,
  CompetitionInvitation,
  CompetitionLeague,
  CompetitionLiveStatus,
  CompetitionLiveStreamLinks,
  CompetitionLiveUpdate,
  CompetitionLiveUpdateKind,
  CompetitionOfficialReport,
  CompetitionOtherSponsor,
  CompetitionPegAssignment,
  CompetitionReferee,
  CompetitionRegistration,
  CompetitionReportPhoto,
  CompetitionReportReason,
  CompetitionScope,
  CompetitionSponsorsBlock,
  FishingAssociation,
  FishingCompetition,
  LangRecord,
  LanguageCode,
  LeagueStandingEntry,
  NationalFederation,
  PresentationDemoPersona,
  PublicCameraStreamMode,
  SponsorBanner,
  UserMembership,
  WaterCamera,
} from '../types/fishing';
import { detectPublicStreamMode, sanitizeCameraUrl } from '../utils/cameraLinks';
import { LiveCameraViewerModal, ViewableCamera } from './LiveCameraViewerModal';
import { compressImageFile } from '../utils/imageUtils';
import { CommercialOrganizerDashboard } from './CommercialOrganizerDashboard';
import {
  WaterPublishLegalBox,
  WaterReportModal,
  WaterReservationModal,
  WaterReservationsInboxPanel,
  WaterReviewsAndFeedbackModal,
} from './CommercialWaterModals';
import {
  formatPromoExpiry,
  isWaterPromoActive,
  WaterPromoRequestModal,
} from './CommercialWaterPromoStrip';
import {
  CompetitionLiveCenterModal,
  CompetitionMemberCandidate,
} from './CompetitionLiveCenterModal';
import { CompetitionReportModal } from './CompetitionReportModal';
import { CompetitionSponsorStrip } from './CompetitionSponsorStrip';
import {
  CompetitionDocsModal,
  CompetitionLeagueBoard,
  CompetitionPegDrawDrawer,
} from './CompetitionToolsPanel';
import { SponsorBannerSlot } from './SponsorBannerSlot';
import { RegionFilterBar } from './RegionFilterBar';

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
  if (hrs && hrs >= 24) {
    const wholeDays = Math.floor(hrs / 24);
    const remHrs = hrs % 24;
    const dayWord = wholeDays === 1 ? 'dan' : 'dana';
    durText =
      remHrs > 0
        ? `${wholeDays} ${dayWord} ${remHrs}h (${hrs}h)`
        : `${wholeDays} ${dayWord} (${hrs}h)`;
  } else if (hrs && hrs > 0) {
    durText = `Jednodnevno (${hrs}h)`;
  } else if (preset === 'jednodnevno') {
    durText = 'Jednodnevno';
  } else if (preset === '24h') {
    durText = '1 dan (24h)';
  } else if (preset === '48h') {
    durText = '2 dana (48h)';
  } else if (preset === '72h') {
    durText = '3 dana (72h)';
  } else if (preset === '96h_plus') {
    durText = '4 dana (96h+)';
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
  myRegion?: string;
  onChangeMyRegion?: (region: string) => void;
  waters: CommercialWater[];
  competitions: FishingCompetition[];
  invitations?: CompetitionInvitation[];
  registrationsByComp: Record<string, CompetitionRegistration[]>;
  memberships: UserMembership[];
  associations: FishingAssociation[];
  currentUserId?: string;
  isSignedIn: boolean;
  isAdmin: boolean;
  isPresentationMode?: boolean;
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
      region?: string;
      city: string;
      fishSpecies: string;
      dailyTicketPrice: number;
      currency: ClassifiedCurrency;
      rulesAndConditions: string;
      facilities?: string;
      amenities?: CommercialWaterAmenity[];
      fishingRegime?: CommercialWaterRegime;
      hostTips?: string;
      pegCount?: number;
      maxRods?: number;
      lakeRecord?: string;
      mandatoryGear?: string;
      reservationRequired?: boolean;
      phone: string;
      lat?: number;
      lng?: number;
      photoDataUrl?: string;
      isActive: boolean;
    }
  ) => Promise<void>;
  onToggleWaterActive: (water: CommercialWater) => Promise<void>;
  onDeleteWater: (waterId: string) => Promise<void>;
  focusedWaterId?: string | null;
  onClearFocusedWater?: () => void;
  onRequestWaterPromo?: (
    water: CommercialWater,
    payload: { tagline: string; durationDays: number }
  ) => Promise<void>;
  onSetWaterPromo?: (
    waterId: string,
    opts: { active: boolean; durationDays?: number; tagline?: string }
  ) => Promise<void>;
  waterReservations?: CommercialWaterReservation[];
  onCreateWaterReservation?: (
    water: CommercialWater,
    input: {
      anglerName: string;
      anglerPhone: string;
      arrivalDate: string;
      duration: CommercialWaterReservationDuration;
      anglersCount: number;
      preferredPeg?: string;
      requestedExtras?: CommercialWaterReservationExtra[];
      note?: string;
      legalAccepted: boolean;
    }
  ) => Promise<void>;
  onUpdateWaterReservationStatus?: (
    res: CommercialWaterReservation,
    status: CommercialWaterReservationStatus,
    hostReply?: string
  ) => Promise<void>;
  onDeleteWaterReservation?: (resId: string) => Promise<void>;
  waterReviewsByWater?: Record<string, CommercialWaterReview[]>;
  onLoadWaterReviews?: (waterId: string) => Promise<void>;
  onSaveWaterReview?: (
    water: CommercialWater,
    input: { rating: number; comment: string; legalAccepted: boolean }
  ) => Promise<void>;
  onDeleteWaterReview?: (waterId: string, reviewId: string) => Promise<void>;
  waterPrivateFeedback?: CommercialWaterPrivateFeedback[];
  onSendWaterPrivateFeedback?: (
    water: CommercialWater,
    input: { message: string; rating?: number; senderPhone?: string; legalAccepted: boolean }
  ) => Promise<void>;
  onMarkWaterFeedbackRead?: (feedbackId: string) => Promise<void>;
  onDeleteWaterPrivateFeedback?: (feedbackId: string) => Promise<void>;
  onReportCommercialWater?: (
    water: CommercialWater,
    payload: { reason: CommercialWaterReportReason; details?: string }
  ) => Promise<void>;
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
      region?: string;
      city: string;
      eventDate: string;
      gatheringTime?: string;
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
      competitionSponsors?: CompetitionSponsorsBlock;
      liveStreamLinks?: CompetitionLiveStreamLinks;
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
  onLoadRegistrations: (comp: FishingCompetition) => Promise<CompetitionRegistration[] | void>;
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
  onClaimCompetitionRefereeCode?: (compId: string, code: string) => Promise<string>;
  onCreateCompetitionLiveUpdate?: (
    compId: string,
    payload: {
      kind: CompetitionLiveUpdateKind;
      title?: string;
      message: string;
      sectorOrPeg?: string;
      photoDataUrl?: string;
      authorRole: 'organizer' | 'delegate' | 'referee' | 'admin';
      authorNameOverride?: string;
    }
  ) => Promise<void>;
  onDeleteCompetitionLiveUpdate?: (compId: string, updateId: string) => Promise<void>;
  onShareLiveUpdateToForum?: (
    comp: FishingCompetition,
    update: CompetitionLiveUpdate
  ) => Promise<void>;
  waterCameras?: WaterCamera[];
  onSubmitWaterCamera?: (
    cam: Omit<
      WaterCamera,
      'id' | 'ownerId' | 'authorName' | 'approvalStatus' | 'isPublic' | 'createdAtIso'
    >
  ) => Promise<void>;
  demoReferees?: PresentationDemoPersona[];
  memberCandidates?: CompetitionMemberCandidate[];
  onDonateCompetition?: (params: {
    competitionId?: string;
    competitionTitle?: string;
    countryCode?: string;
  }) => Promise<{ ok: boolean; message?: string }>;
  onOpenSiteDonations?: (reason?: string) => void;
}

const COMP_EXTRA: LangRecord<{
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
  isPresentationMode = false,
  onSignIn,
  onCreateWater,
  onUpdateWater,
  onToggleWaterActive,
  onDeleteWater,
  focusedWaterId = null,
  onClearFocusedWater,
  onRequestWaterPromo,
  onSetWaterPromo,
  waterReservations = [],
  onCreateWaterReservation,
  onUpdateWaterReservationStatus,
  onDeleteWaterReservation,
  waterReviewsByWater = {},
  onLoadWaterReviews,
  onSaveWaterReview,
  onDeleteWaterReview,
  waterPrivateFeedback = [],
  onSendWaterPrivateFeedback,
  onMarkWaterFeedbackRead,
  onDeleteWaterPrivateFeedback,
  onReportCommercialWater,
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
  onClaimCompetitionRefereeCode,
  onCreateCompetitionLiveUpdate,
  onDeleteCompetitionLiveUpdate,
  onShareLiveUpdateToForum,
  waterCameras = [],
  onSubmitWaterCamera,
  demoReferees = [],
  memberCandidates = [],
  myRegion = '',
  onChangeMyRegion,
  onDonateCompetition,
  onOpenSiteDonations,
}) => {
  const { lang, m, locale } = useI18n();
  const { enabledCountries, isMultiCountry } = useEnabledCountries();
  const pb = getPhaseBText(lang);
  const ui = COMP_EXTRA[lang] || COMP_EXTRA.en;
  const isClubMode = mode === 'club';
  const isAllMode = mode === 'all';

  const [compDonationPrompt, setCompDonationPrompt] = useState<{
    title: string;
    countryCode?: string;
  } | null>(null);
  const [compDonationModalOpen, setCompDonationModalOpen] = useState(false);
  const [dismissedPanelDonationCard, setDismissedPanelDonationCard] = useState(false);
  const [compDonationBusy, setCompDonationBusy] = useState(false);
  const [compDonationMsg, setCompDonationMsg] = useState<string | null>(null);

  const [activeCameraViewer, setActiveCameraViewer] = useState<ViewableCamera | null>(null);
  const [camModalWater, setCamModalWater] = useState<CommercialWater | null>(null);
  const [revirCamLabel, setRevirCamLabel] = useState('');
  const [revirCamUrl, setRevirCamUrl] = useState('');
  const [revirCamMode, setRevirCamMode] = useState<PublicCameraStreamMode>('youtube_live');
  const [revirCamDesc, setRevirCamDesc] = useState('');
  const [revirCamDecl, setRevirCamDecl] = useState(false);
  const [savingRevirCam, setSavingRevirCam] = useState(false);
  const [revirCamError, setRevirCamError] = useState<string | null>(null);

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
  const [compRegionFilter, setCompRegionFilter] = useState<string>('ALL');
  const [compOrgFilter, setCompOrgFilter] = useState<string>('ALL');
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
  const [compRegion, setCompRegion] = useState('');
  const [compCity, setCompCity] = useState('');
  const [compEventDate, setCompEventDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [compGatheringTime, setCompGatheringTime] = useState('06:00');
  const [compStartTime, setCompStartTime] = useState('07:00');
  const [compDurationPreset, setCompDurationPreset] = useState<CompetitionDurationPreset>(
    isClubMode ? 'jednodnevno' : '48h'
  );
  const [compDurationHours, setCompDurationHours] = useState<number>(isClubMode ? 6 : 48);
  const [compEndDate, setCompEndDate] = useState<string>(() => {
    const today = new Date().toISOString().slice(0, 10);
    return computeEndDateTime(today, '07:00', isClubMode ? 6 : 48).endDate;
  });
  const [compEndTime, setCompEndTime] = useState<string>(() => {
    const today = new Date().toISOString().slice(0, 10);
    return computeEndDateTime(today, '07:00', isClubMode ? 6 : 48).endTime;
  });
  const [compRegDeadline, setCompRegDeadline] = useState('');
  const [compEntryFee, setCompEntryFee] = useState('');
  const [compCurrency, setCompCurrency] = useState<ClassifiedCurrency>(lang === 'sr' ? 'RSD' : 'EUR');
  const [compMaxTeams, setCompMaxTeams] = useState('25');
  const [compEventSponsor, setCompEventSponsor] = useState('');
  const [compEventSponsorLogo, setCompEventSponsorLogo] = useState<string | undefined>(undefined);
  const [compEventSponsorUrl, setCompEventSponsorUrl] = useState('');
  const [compEventSponsorNote, setCompEventSponsorNote] = useState('');
  const [compOtherSponsors, setCompOtherSponsors] = useState<CompetitionOtherSponsor[]>([]);
  const [compLiveYoutube, setCompLiveYoutube] = useState('');
  const [compLiveFacebook, setCompLiveFacebook] = useState('');
  const [compLiveTiktok, setCompLiveTiktok] = useState('');
  const [sharedCompId, setSharedCompId] = useState<string | null>(null);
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

  const pg = getPhaseGText(lang);
  const canBypassOrgLock = isAdmin;
  const canPublishClubComp = canBypassOrgLock || eligibleAssocs.length > 0;
  const canPublishFedComp = canBypassOrgLock || eligibleFederations.length > 0;
  const canPublishCommercialComp = canBypassOrgLock || eligibleCommercialOrgs.length > 0;
  const canPublishAnyCompetition =
    canBypassOrgLock || canPublishClubComp || canPublishFedComp || canPublishCommercialComp;
  const eligibleWaterOrgs = useMemo(() => {
    const list: Array<{ id: string; label: string; countryCode?: string; city?: string; waterName?: string }> = [];
    eligibleCommercialOrgs.forEach((o) =>
      list.push({
        id: o.id,
        label: `${o.organizationName} (Komercijalni revir · ${o.city})`,
        countryCode: o.countryCode,
        city: o.city,
        waterName: o.waterName,
      })
    );
    eligibleAssocs.forEach((a) =>
      list.push({
        id: a.id,
        label: `${a.name} (Udruženje · ${a.city})`,
        countryCode: a.countryCode,
        city: a.city,
      })
    );
    eligibleFederations.forEach((f) =>
      list.push({
        id: f.id,
        label: `${f.name} (Savez · ${f.city})`,
        countryCode: f.countryCode,
        city: f.city,
      })
    );
    return list;
  }, [eligibleCommercialOrgs, eligibleAssocs, eligibleFederations]);
  const canPublishWater = canBypassOrgLock || eligibleWaterOrgs.length > 0;
  const hasPendingOrg = useMemo(() => {
    if (!currentUserId || canPublishAnyCompetition) return false;
    return (
      associations.some((a) => a.ownerId === currentUserId && a.approvalStatus === 'pending') ||
      nationalFederations.some((f) => f.ownerId === currentUserId && f.approvalStatus === 'pending') ||
      commercialOrganizers.some((o) => o.ownerId === currentUserId && o.approvalStatus === 'pending')
    );
  }, [associations, nationalFederations, commercialOrganizers, currentUserId, canPublishAnyCompetition]);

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
  const [waterRegionFilter, setWaterRegionFilter] = useState<string>('ALL');
  const [waterOrgFilter, setWaterOrgFilter] = useState<string>('ALL');
  const [waterAmenityFilters, setWaterAmenityFilters] = useState<CommercialWaterAmenity[]>([]);
  const [waterRegimeFilter, setWaterRegimeFilter] = useState<'sve' | CommercialWaterRegime>('sve');
  const [waterSearch, setWaterSearch] = useState('');

  // Waters form
  const [showWaterForm, setShowWaterForm] = useState(false);
  const [editingWater, setEditingWater] = useState<CommercialWater | null>(null);
  const [waterOrgId, setWaterOrgId] = useState('');
  const [waterKind, setWaterKind] = useState<CommercialWaterKind>('jezero');
  const [waterName, setWaterName] = useState('');
  const [waterCountryCode, setWaterCountryCode] = useState<string>(() =>
    resolveDefaultCountry(activeCountryCode)
  );
  const [waterRegion, setWaterRegion] = useState('');
  const [waterCity, setWaterCity] = useState('');
  const [waterSpecies, setWaterSpecies] = useState('');
  const [waterPrice, setWaterPrice] = useState('');
  const [waterCurrency, setWaterCurrency] = useState<ClassifiedCurrency>(lang === 'sr' ? 'RSD' : 'EUR');
  const [waterRules, setWaterRules] = useState('');
  const [waterFacilities, setWaterFacilities] = useState('');
  const [waterAmenities, setWaterAmenities] = useState<CommercialWaterAmenity[]>([]);
  const [waterRegime, setWaterRegime] = useState<'' | CommercialWaterRegime>('');
  const [waterHostTips, setWaterHostTips] = useState('');
  const [waterPegCount, setWaterPegCount] = useState('');
  const [waterMaxRods, setWaterMaxRods] = useState('');
  const [waterLakeRecord, setWaterLakeRecord] = useState('');
  const [waterMandatoryGear, setWaterMandatoryGear] = useState('');
  const [waterReservationRequired, setWaterReservationRequired] = useState(false);
  const [waterPhone, setWaterPhone] = useState('');
  const [waterPhoto, setWaterPhoto] = useState<string | undefined>(undefined);
  const [waterPhotoBusy, setWaterPhotoBusy] = useState(false);
  const [waterLegalAccepted, setWaterLegalAccepted] = useState(false);
  const [waterSubmitting, setWaterSubmitting] = useState(false);
  const [waterFormError, setWaterFormError] = useState<string | null>(null);
  const [reservationModalWater, setReservationModalWater] = useState<CommercialWater | null>(null);
  const [reviewsModalState, setReviewsModalState] = useState<{
    water: CommercialWater;
    tab: 'public' | 'private';
  } | null>(null);
  const [reportModalWater, setReportModalWater] = useState<CommercialWater | null>(null);
  const [promoModalWater, setPromoModalWater] = useState<CommercialWater | null>(null);
  const loadedWaterReviewIdsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    if (!focusedWaterId) return;
    setSubTab('waters');
    setWaterKindFilter('sve');
    setWaterCountryFilter('ALL');
    setWaterRegionFilter('ALL');
    setWaterOrgFilter('ALL');
    setWaterRegimeFilter('sve');
    setWaterAmenityFilters([]);
    setWaterSearch('');
    const scrollTimer = window.setTimeout(() => {
      const el = document.getElementById(`water-card-${focusedWaterId}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 160);
    const clearTimer = window.setTimeout(() => {
      onClearFocusedWater?.();
    }, 7000);
    return () => {
      window.clearTimeout(scrollTimer);
      window.clearTimeout(clearTimer);
    };
  }, [focusedWaterId, onClearFocusedWater]);

  useEffect(() => {
    if (subTab !== 'waters' || !onLoadWaterReviews) return;
    const toLoad = waters.slice(0, 20).filter((w) => !loadedWaterReviewIdsRef.current.has(w.id));
    if (toLoad.length === 0) return;
    toLoad.forEach((w) => {
      loadedWaterReviewIdsRef.current.add(w.id);
      void onLoadWaterReviews(w.id);
    });
  }, [subTab, waters, onLoadWaterReviews]);

  const waterAmenityCatalog = useMemo<
    Array<{ key: CommercialWaterAmenity; label: string; group: 'comfort' | 'fishing' }>
  >(
    () =>
      lang === 'sr'
        ? [
            { key: 'smestaj', label: 'Smeštaj (bungalovi / sobe)', group: 'comfort' },
            { key: 'restoran', label: 'Restoran / kafić', group: 'comfort' },
            { key: 'dostava_hrane', label: 'Dostava hrane na poziciju', group: 'comfort' },
            { key: 'toalet_tus', label: 'Toalet i tuš', group: 'comfort' },
            { key: 'struja_pozicija', label: 'Struja na poziciji', group: 'comfort' },
            { key: 'parking_pozicija', label: 'Parking kod pozicije', group: 'comfort' },
            { key: 'kamp_rostilj', label: 'Kamp / šator i roštilj', group: 'comfort' },
            { key: 'za_porodice', label: 'Za porodice i decu', group: 'comfort' },
            { key: 'camac', label: 'Iznajmljivanje čamca', group: 'fishing' },
            { key: 'brodic_prihrana', label: 'Dozvoljen brodić / sonar', group: 'fishing' },
            { key: 'iznajmljivanje_opreme', label: 'Iznajmljivanje opreme', group: 'fishing' },
            { key: 'prodaja_mamaca', label: 'Prodaja mamaca i prihrane', group: 'fishing' },
            { key: 'saveti_domacina', label: 'Saveti domaćina / vodič', group: 'fishing' },
            { key: 'nocno_pecanje', label: 'Noćno pecanje (24h/48h+)', group: 'fishing' },
          ]
        : [
            { key: 'smestaj', label: 'Accommodation (cabins/rooms)', group: 'comfort' },
            { key: 'restoran', label: 'Restaurant / cafe', group: 'comfort' },
            { key: 'dostava_hrane', label: 'Food delivery to peg', group: 'comfort' },
            { key: 'toalet_tus', label: 'Toilets & showers', group: 'comfort' },
            { key: 'struja_pozicija', label: 'Power at peg', group: 'comfort' },
            { key: 'parking_pozicija', label: 'Parking at peg', group: 'comfort' },
            { key: 'kamp_rostilj', label: 'Camping / BBQ allowed', group: 'comfort' },
            { key: 'za_porodice', label: 'Family friendly', group: 'comfort' },
            { key: 'camac', label: 'Boat rental', group: 'fishing' },
            { key: 'brodic_prihrana', label: 'Bait boat / sonar allowed', group: 'fishing' },
            { key: 'iznajmljivanje_opreme', label: 'Tackle rental', group: 'fishing' },
            { key: 'prodaja_mamaca', label: 'Bait & tackle shop on site', group: 'fishing' },
            { key: 'saveti_domacina', label: 'Host fishing tips / guide', group: 'fishing' },
            { key: 'nocno_pecanje', label: 'Night fishing (24h/48h+)', group: 'fishing' },
          ],
    [lang]
  );

  const waterAmenityLabelMap = useMemo(() => {
    const map = new Map<CommercialWaterAmenity, string>();
    waterAmenityCatalog.forEach((a) => map.set(a.key, a.label));
    return map;
  }, [waterAmenityCatalog]);

  const waterRegimeLabel = (r?: CommercialWaterRegime): string => {
    if (r === 'uhvati_i_pusti') return lang === 'sr' ? 'Uhvati i pusti (C&R)' : 'Catch & Release (C&R)';
    if (r === 'otkup_nosenje') return lang === 'sr' ? 'Dozvoljen otkup / nošenje' : 'Take / purchase fish';
    if (r === 'kombinovano') return lang === 'sr' ? 'Kombinovani režim (C&R + otkup)' : 'Mixed (C&R + take)';
    return '';
  };

  const toggleWaterFormAmenity = (key: CommercialWaterAmenity) => {
    setWaterAmenities((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  const toggleWaterFilterAmenity = (key: CommercialWaterAmenity) => {
    setWaterAmenityFilters((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  useEffect(() => {
    if (!canPublishWater && showWaterForm) {
      setShowWaterForm(false);
    }
  }, [canPublishWater, showWaterForm]);

  useEffect(() => {
    if (!editingWater && !waterOrgId && eligibleWaterOrgs.length > 0 && !isAdmin) {
      setWaterOrgId(eligibleWaterOrgs[0].id);
    }
  }, [editingWater, waterOrgId, eligibleWaterOrgs, isAdmin]);

  useEffect(() => {
    if (isClubMode) {
      if (subTab !== 'competitions') setSubTab('competitions');
    } else {
      setSubTab(initialSubTab);
    }
  }, [isClubMode, initialSubTab]);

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
    setCompRegion('');
    setCompCity('');
    const todayIso = new Date().toISOString().slice(0, 10);
    const defaultPreset: CompetitionDurationPreset = initScope === 'komercijalno' ? '48h' : 'jednodnevno';
    const defaultHrs = initScope === 'komercijalno' ? 48 : 6;
    const endCalc = computeEndDateTime(todayIso, '07:00', defaultHrs);
    setCompEventDate(todayIso);
    setCompGatheringTime('06:00');
    setCompStartTime('07:00');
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
    setCompEventSponsorNote('');
    setCompOtherSponsors([]);
    setCompLiveYoutube('');
    setCompLiveFacebook('');
    setCompLiveTiktok('');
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
    setCompOrganizerEntityId(comp.organizerEntityId || '');
    setCompOrganizerName(comp.organizerName);
    setCompEventKind(comp.eventKind);
    setCompDiscipline(comp.discipline);
    setCompCustomDiscipline(comp.customDiscipline || '');
    setCompTitle(comp.title);
    setCompWaterName(comp.waterName);
    setCompCountryCode(comp.countryCode || resolveDefaultCountry(activeCountryCode));
    setCompRegion(comp.region || '');
    setCompCity(comp.city);
    setCompEventDate(comp.eventDate);
    setCompGatheringTime(comp.gatheringTime || '');
    setCompStartTime(comp.startTime || '');
    const editPreset: CompetitionDurationPreset = comp.durationPreset || 'jednodnevno';
    const editHours = comp.durationHours || 6;
    const calcEnd = computeEndDateTime(comp.eventDate, comp.startTime || '07:00', editHours);
    setCompDurationPreset(editPreset);
    setCompDurationHours(editHours);
    setCompEndDate(comp.endDate || calcEnd.endDate);
    setCompEndTime(comp.endTime || calcEnd.endTime);
    setCompRegDeadline(comp.registrationDeadline || '');
    setCompEntryFee(comp.entryFee > 0 ? String(comp.entryFee) : '');
    setCompCurrency(comp.currency);
    setCompMaxTeams(String(comp.maxTeams || 25));
    const genSp = comp.competitionSponsors?.generalSponsor;
    setCompEventSponsor(genSp?.name || comp.eventSponsorName || '');
    setCompEventSponsorLogo(genSp?.logoUrl || comp.eventSponsorLogoUrl);
    setCompEventSponsorUrl(genSp?.link || comp.eventSponsorUrl || '');
    setCompEventSponsorNote(genSp?.note || '');
    setCompOtherSponsors(comp.competitionSponsors?.otherSponsors || []);
    setCompLiveYoutube(comp.liveStreamLinks?.youtube || '');
    setCompLiveFacebook(comp.liveStreamLinks?.facebook || '');
    setCompLiveTiktok(comp.liveStreamLinks?.tiktok || '');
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
      let compressed = await compressImageFile(file, 360, 0.68, 70000);
      if (compressed.length > 80000) {
        compressed = await compressImageFile(file, 260, 0.55, 55000);
      }
      setCompEventSponsorLogo(compressed);
    } catch (err) {
      setCompFormError(err instanceof Error ? err.message : 'Greška pri učitavanju loga sponzora.');
    } finally {
      setCompSponsorLogoBusy(false);
    }
  };

  const handleOtherSponsorLogoUpload = async (sponsorId: string, file: File | null) => {
    if (!file) return;
    setCompSponsorLogoBusy(true);
    setCompFormError(null);
    try {
      const compressed = await compressImageFile(file, 240, 0.6, 42000);
      setCompOtherSponsors((prev) =>
        prev.map((s) => (s.id === sponsorId ? { ...s, logoUrl: compressed } : s))
      );
    } catch (err) {
      setCompFormError(err instanceof Error ? err.message : 'Greška pri učitavanju loga.');
    } finally {
      setCompSponsorLogoBusy(false);
    }
  };

  const sanitizeLiveUrl = (raw: string): string | undefined => {
    const trimmed = raw.trim().slice(0, 300);
    if (!trimmed) return undefined;
    return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  };

  const handleShareCompetition = async (comp: FishingCompetition) => {
    const shareUrl =
      typeof window !== 'undefined'
        ? `${window.location.origin}${window.location.pathname}#comp-${comp.id}`
        : '';
    const shareTitle = `${comp.title} — EuroFishHub`;
    const shareText = `${comp.title} · ${comp.waterName} (${comp.city}) · ${comp.eventDate}`;
    try {
      if (typeof navigator !== 'undefined' && navigator.share) {
        await navigator.share({ title: shareTitle, text: shareText, url: shareUrl });
        return;
      }
    } catch {
      // fallback to clipboard
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      setSharedCompId(comp.id);
      window.setTimeout(() => setSharedCompId((cur) => (cur === comp.id ? null : cur)), 2500);
    } catch {
      // ignore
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

  const handleCompPhotoFile = async (file: File | undefined) => {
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

    const cleanGatheringTime = compGatheringTime.trim()
      ? compGatheringTime.trim().slice(0, 10)
      : undefined;
    const cleanStartTime = compStartTime.trim() ? compStartTime.trim().slice(0, 10) : undefined;
    const safeDurationHours = Math.min(720, Math.max(1, Math.round(compDurationHours || 6)));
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

    if (!editingComp && !canBypassOrgLock) {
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

      const cleanOtherSponsors: CompetitionOtherSponsor[] = compOtherSponsors
        .filter((s) => s.name.trim().length > 0)
        .slice(0, 6)
        .map((s) => ({
          id: s.id,
          name: s.name.trim().slice(0, 80),
          ...(s.logoUrl ? { logoUrl: s.logoUrl } : {}),
          ...(s.link?.trim() ? { link: sanitizeLiveUrl(s.link) } : {}),
          ...(s.hiddenByAdmin ? { hiddenByAdmin: true } : {}),
        }));

      const builtCompetitionSponsors: CompetitionSponsorsBlock | undefined =
        cleanEventSponsor || cleanOtherSponsors.length > 0
          ? {
              ...(cleanEventSponsor
                ? {
                    generalSponsor: {
                      name: cleanEventSponsor,
                      ...(cleanEventSponsorLogo ? { logoUrl: cleanEventSponsorLogo } : {}),
                      ...(cleanEventSponsorUrl ? { link: sanitizeLiveUrl(cleanEventSponsorUrl) } : {}),
                      ...(compEventSponsorNote.trim()
                        ? { note: compEventSponsorNote.trim().slice(0, 140) }
                        : {}),
                      ...(editingComp?.competitionSponsors?.generalSponsor?.hiddenByAdmin
                        ? { hiddenByAdmin: true }
                        : {}),
                    },
                  }
                : {}),
              ...(cleanOtherSponsors.length > 0 ? { otherSponsors: cleanOtherSponsors } : {}),
            }
          : undefined;

      const ytUrl = sanitizeLiveUrl(compLiveYoutube);
      const fbUrl = sanitizeLiveUrl(compLiveFacebook);
      const ttUrl = sanitizeLiveUrl(compLiveTiktok);
      const builtLiveLinks: CompetitionLiveStreamLinks | undefined =
        ytUrl || fbUrl || ttUrl
          ? {
              ...(ytUrl ? { youtube: ytUrl } : {}),
              ...(fbUrl ? { facebook: fbUrl } : {}),
              ...(ttUrl ? { tiktok: ttUrl } : {}),
            }
          : undefined;

      const resolvedCompRegion =
        (compRegion.trim() || inferRegionFromCity(cleanCity, compCountryCode) || '').slice(0, 80) ||
        undefined;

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
          region: resolvedCompRegion,
          city: cleanCity.slice(0, 80),
          eventDate: compEventDate.slice(0, 40),
          gatheringTime: cleanGatheringTime,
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
          competitionSponsors: builtCompetitionSponsors,
          liveStreamLinks: builtLiveLinks,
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
            region: resolvedCompRegion,
            city: cleanCity.slice(0, 80),
            eventDate: compEventDate.slice(0, 40),
            gatheringTime: cleanGatheringTime,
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
            competitionSponsors: builtCompetitionSponsors,
            liveStreamLinks: builtLiveLinks,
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
        setCompDonationPrompt({ title: cleanTitle, countryCode: compCountryCode });
        setCompDonationModalOpen(true);
        setDismissedPanelDonationCard(false);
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
    const header = `${comp.title} (${comp.eventDate}${comp.gatheringTime ? ` · Skup ${comp.gatheringTime}` : ''}${comp.startTime ? ` · Start ${comp.startTime}` : ''} · ${comp.waterName}, ${comp.city})`;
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
    setWaterRegion('');
    setWaterCity('');
    setWaterSpecies('');
    setWaterPrice('');
    setWaterCurrency(lang === 'sr' ? 'RSD' : 'EUR');
    setWaterRules('');
    setWaterFacilities('');
    setWaterAmenities([]);
    setWaterRegime('');
    setWaterHostTips('');
    setWaterPegCount('');
    setWaterMaxRods('');
    setWaterLakeRecord('');
    setWaterMandatoryGear('');
    setWaterReservationRequired(false);
    setWaterPhone('');
    setWaterPhoto(undefined);
    setWaterLegalAccepted(false);
    setWaterFormError(null);
  };

  const openEditWaterForm = (w: CommercialWater) => {
    setEditingWater(w);
    setWaterKind(w.waterKind);
    setWaterName(w.name);
    setWaterCountryCode(w.countryCode || resolveDefaultCountry(activeCountryCode));
    setWaterRegion(w.region || '');
    setWaterCity(w.city);
    setWaterSpecies(w.fishSpecies);
    setWaterPrice(w.dailyTicketPrice > 0 ? String(w.dailyTicketPrice) : '');
    setWaterCurrency(w.currency);
    setWaterRules(w.rulesAndConditions);
    setWaterFacilities(w.facilities || '');
    setWaterAmenities(Array.isArray(w.amenities) ? w.amenities : []);
    setWaterRegime(w.fishingRegime || '');
    setWaterHostTips(w.hostTips || '');
    setWaterPegCount(typeof w.pegCount === 'number' ? String(w.pegCount) : '');
    setWaterMaxRods(typeof w.maxRods === 'number' ? String(w.maxRods) : '');
    setWaterLakeRecord(w.lakeRecord || '');
    setWaterMandatoryGear(w.mandatoryGear || '');
    setWaterReservationRequired(Boolean(w.reservationRequired));
    setWaterPhone(w.phone);
    setWaterPhoto(w.photoDataUrl);
    setWaterLegalAccepted(Boolean(w.legalDeclarationAccepted));
    setWaterFormError(null);
    setShowWaterForm(true);
  };

  const handleWaterPhotoFile = async (file: File | undefined) => {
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
    if (!waterLegalAccepted) {
      setWaterFormError(
        lang === 'sr'
          ? 'Moraš da štikliraš „Prihvatam sve uslove“ pre objave ili izmene privredne vode.'
          : 'You must accept all terms before publishing or updating a commercial water listing.'
      );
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

      const resolvedWaterRegion =
        (waterRegion.trim() || inferRegionFromCity(cleanCity, waterCountryCode) || '').slice(0, 80) ||
        undefined;
      const parsedPegs = waterPegCount.trim() ? Math.round(Number(waterPegCount)) : undefined;
      const validPegCount =
        parsedPegs !== undefined && !Number.isNaN(parsedPegs) && parsedPegs >= 1 && parsedPegs <= 500
          ? parsedPegs
          : undefined;
      const parsedRods = waterMaxRods.trim() ? Math.round(Number(waterMaxRods)) : undefined;
      const validMaxRods =
        parsedRods !== undefined && !Number.isNaN(parsedRods) && parsedRods >= 1 && parsedRods <= 10
          ? parsedRods
          : undefined;
      const cleanHostTips = waterHostTips.trim().slice(0, 400) || undefined;
      const cleanLakeRecord = waterLakeRecord.trim().slice(0, 80) || undefined;
      const cleanMandatoryGear = waterMandatoryGear.trim().slice(0, 200) || undefined;
      const resolvedAmenities = Array.from(
        new Set<CommercialWaterAmenity>([
          ...waterAmenities,
          ...(cleanHostTips ? (['saveti_domacina'] as CommercialWaterAmenity[]) : []),
        ])
      );

      if (editingWater) {
        await onUpdateWater(editingWater.id, {
          waterKind,
          name: cleanName.slice(0, 120),
          countryCode: waterCountryCode,
          countryName: chosenCountryName,
          region: resolvedWaterRegion,
          city: cleanCity.slice(0, 80),
          fishSpecies: cleanSpecies.slice(0, 160),
          dailyTicketPrice: Math.round(parsedPrice),
          currency: waterCurrency,
          rulesAndConditions: cleanRules.slice(0, 600),
          facilities: cleanFacilities ? cleanFacilities.slice(0, 160) : undefined,
          amenities: resolvedAmenities.length > 0 ? resolvedAmenities : undefined,
          fishingRegime: waterRegime || undefined,
          hostTips: cleanHostTips,
          pegCount: validPegCount,
          maxRods: validMaxRods,
          lakeRecord: cleanLakeRecord,
          mandatoryGear: cleanMandatoryGear,
          reservationRequired: waterReservationRequired || undefined,
          phone: cleanPhone.slice(0, 40),
          lat: waterLat,
          lng: waterLng,
          photoDataUrl: waterPhoto,
          isActive: editingWater.isActive,
        });
        setNotice(ui.savedWaterUpdated);
      } else {
        if (!canPublishWater) {
          setWaterFormError('Samo registrovane i odobrene organizacije mogu dodati privrednu vodu.');
          return;
        }
        const chosenWaterOrgId =
          waterOrgId || (!canBypassOrgLock ? eligibleWaterOrgs[0]?.id : undefined);
        await onCreateWater({
          organizerEntityId: chosenWaterOrgId,
          waterKind,
          name: cleanName.slice(0, 120),
          countryCode: waterCountryCode,
          countryName: chosenCountryName,
          region: resolvedWaterRegion,
          city: cleanCity.slice(0, 80),
          fishSpecies: cleanSpecies.slice(0, 160),
          dailyTicketPrice: Math.round(parsedPrice),
          currency: waterCurrency,
          rulesAndConditions: cleanRules.slice(0, 600),
          facilities: cleanFacilities ? cleanFacilities.slice(0, 160) : undefined,
          amenities: resolvedAmenities.length > 0 ? resolvedAmenities : undefined,
          fishingRegime: waterRegime || undefined,
          hostTips: cleanHostTips,
          pegCount: validPegCount,
          maxRods: validMaxRods,
          lakeRecord: cleanLakeRecord,
          mandatoryGear: cleanMandatoryGear,
          reservationRequired: waterReservationRequired || undefined,
          phone: cleanPhone.slice(0, 40),
          lat: waterLat,
          lng: waterLng,
          photoDataUrl: waterPhoto,
        });
        setNotice(ui.savedWaterCloud);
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

  const orgFilterLabels = useMemo(() => {
    const map: LangRecord<{
        ariaLabel: string;
        allOrgs: string;
        noOrgsInCountry: string;
        kindFed: string;
        kindAssoc: string;
        kindComm: string;
        resetFilter: string;
      }
    > = {
      sr: {
        ariaLabel: 'Registrovana udruženja i asocijacije',
        allOrgs: 'Sva registrovana udruženja / asocijacije',
        noOrgsInCountry: 'Nema registrovanih udruženja u izabranoj državi',
        kindFed: 'Savez / Asocijacija',
        kindAssoc: 'Udruženje',
        kindComm: 'Revir / Organizator',
        resetFilter: 'Poništi filtere',
      },
      en: {
        ariaLabel: 'Registered associations and federations',
        allOrgs: 'All registered associations / federations',
        noOrgsInCountry: 'No registered organizations in selected country',
        kindFed: 'Federation',
        kindAssoc: 'Association',
        kindComm: 'Commercial organizer',
        resetFilter: 'Reset filters',
      },
      de: {
        ariaLabel: 'Registrierte Vereine und Verbände',
        allOrgs: 'Alle registrierten Vereine / Verbände',
        noOrgsInCountry: 'Keine registrierten Organisationen im ausgewählten Land',
        kindFed: 'Verband',
        kindAssoc: 'Verein',
        kindComm: 'Veranstalter',
        resetFilter: 'Filter zurücksetzen',
      },
      sk: {
        ariaLabel: 'Registrované združenia a asociácie',
        allOrgs: 'Všetky registrované združenia / asociácie',
        noOrgsInCountry: 'Žiadne registrované organizácie vo vybranej krajine',
        kindFed: 'Zväz / Asociácia',
        kindAssoc: 'Združenie',
        kindComm: 'Organizátor',
        resetFilter: 'Zrušiť filtre',
      },
      hu: {
        ariaLabel: 'Regisztrált egyesületek és szövetségek',
        allOrgs: 'Összes regisztrált egyesület / szövetség',
        noOrgsInCountry: 'Nincs regisztrált szervezet a kiválasztott országban',
        kindFed: 'Szövetség',
        kindAssoc: 'Egyesület',
        kindComm: 'Szervező',
        resetFilter: 'Szűrők törlése',
      },
      fr: {
        ariaLabel: 'Associations et fédérations enregistrées',
        allOrgs: 'Toutes les associations / fédérations enregistrées',
        noOrgsInCountry: 'Aucune organisation enregistrée dans ce pays',
        kindFed: 'Fédération',
        kindAssoc: 'Association',
        kindComm: 'Organisateur',
        resetFilter: 'Réinitialiser les filtres',
      },
      es: {
        ariaLabel: 'Asociaciones y federaciones registradas',
        allOrgs: 'Todas las asociaciones / federaciones registradas',
        noOrgsInCountry: 'No hay organizaciones registradas en este país',
        kindFed: 'Federación',
        kindAssoc: 'Asociación',
        kindComm: 'Organizador',
        resetFilter: 'Restablecer filtros',
      },
      it: {
        ariaLabel: 'Associazioni e federazioni registrate',
        allOrgs: 'Tutte le associazioni / federazioni registrate',
        noOrgsInCountry: 'Nessuna organizzazione registrata nel paese selezionato',
        kindFed: 'Federazione',
        kindAssoc: 'Associazione',
        kindComm: 'Organizzatore',
        resetFilter: 'Ripristina filtri',
      },
      other: {
        ariaLabel: 'Registered associations and federations',
        allOrgs: 'All registered associations / federations',
        noOrgsInCountry: 'No registered organizations in selected country',
        kindFed: 'Federation',
        kindAssoc: 'Association',
        kindComm: 'Commercial organizer',
        resetFilter: 'Reset filters',
      },
    };
    return map[lang] || map.en;
  }, [lang]);

  const registeredOrgOptions = useMemo(() => {
    type OrgOption = {
      key: string;
      id: string;
      kind: 'fed' | 'assoc' | 'comm';
      name: string;
      city: string;
      countryCode: string;
      countryName: string;
      ownerId: string;
    };
    const items: OrgOption[] = [];

    for (const f of nationalFederations) {
      if ((f.approvalStatus || 'approved') !== 'approved') continue;
      const code = (f.countryCode || 'RS').toUpperCase();
      items.push({
        key: `fed:${f.id}`,
        id: f.id,
        kind: 'fed',
        name: f.acronym ? `${f.name} (${f.acronym})` : f.name,
        city: f.city || '',
        countryCode: code,
        countryName: getLocalizedCountryName(code, lang) || code,
        ownerId: f.ownerId,
      });
    }

    for (const a of associations) {
      if ((a.approvalStatus || 'approved') !== 'approved') continue;
      const code = (a.countryCode || 'RS').toUpperCase();
      items.push({
        key: `assoc:${a.id}`,
        id: a.id,
        kind: 'assoc',
        name: a.name,
        city: a.city || '',
        countryCode: code,
        countryName: getLocalizedCountryName(code, lang) || code,
        ownerId: a.ownerId,
      });
    }

    for (const o of commercialOrganizers) {
      if ((o.approvalStatus || 'approved') !== 'approved') continue;
      const code = (o.countryCode || 'RS').toUpperCase();
      items.push({
        key: `comm:${o.id}`,
        id: o.id,
        kind: 'comm',
        name: o.organizationName,
        city: o.city || '',
        countryCode: code,
        countryName: getLocalizedCountryName(code, lang) || code,
        ownerId: o.ownerId,
      });
    }

    const kindRank = (k: OrgOption['kind']) => (k === 'fed' ? 0 : k === 'assoc' ? 1 : 2);
    return items.sort((a, b) => {
      const cCmp = a.countryName.localeCompare(b.countryName, locale);
      if (cCmp !== 0) return cCmp;
      const kCmp = kindRank(a.kind) - kindRank(b.kind);
      if (kCmp !== 0) return kCmp;
      return a.name.localeCompare(b.name, locale);
    });
  }, [nationalFederations, associations, commercialOrganizers, lang, locale]);

  const orgCountByCountry = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const o of registeredOrgOptions) {
      counts[o.countryCode] = (counts[o.countryCode] || 0) + 1;
    }
    return counts;
  }, [registeredOrgOptions]);

  const sortedCountriesForFilter = useMemo(() => {
    return [...enabledCountries].sort((a, b) => {
      const nameA = a.names[lang] || a.names.en;
      const nameB = b.names[lang] || b.names.en;
      return nameA.localeCompare(nameB, locale);
    });
  }, [enabledCountries, lang, locale]);

  const buildGroupedOrgsForCountry = (countryCodeFilter: string) => {
    const filtered =
      countryCodeFilter === 'ALL'
        ? registeredOrgOptions
        : registeredOrgOptions.filter((o) => o.countryCode === countryCodeFilter);
    const groups: Array<{
      countryCode: string;
      countryName: string;
      items: typeof registeredOrgOptions;
    }> = [];
    const byCode = new Map<string, (typeof groups)[number]>();
    for (const item of filtered) {
      let grp = byCode.get(item.countryCode);
      if (!grp) {
        grp = { countryCode: item.countryCode, countryName: item.countryName, items: [] };
        byCode.set(item.countryCode, grp);
        groups.push(grp);
      }
      grp.items.push(item);
    }
    return { filtered, groups };
  };

  const compOrgDropdownData = useMemo(
    () => buildGroupedOrgsForCountry(compCountryFilter),
    [registeredOrgOptions, compCountryFilter]
  );

  const waterOrgDropdownData = useMemo(
    () => buildGroupedOrgsForCountry(waterCountryFilter),
    [registeredOrgOptions, waterCountryFilter]
  );

  const filteredCompetitions = useMemo(() => {
    const q = compSearch.trim().toLowerCase();
    const selectedOrg =
      compOrgFilter !== 'ALL'
        ? registeredOrgOptions.find((o) => o.key === compOrgFilter) || null
        : null;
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
      if (!matchesRegionFilter(comp, compRegionFilter)) return false;
      if (selectedOrg) {
        const orgNameNorm = selectedOrg.name.trim().toLowerCase();
        const compOrgNorm = (comp.organizerName || '').trim().toLowerCase();
        const matchesAssoc =
          selectedOrg.kind === 'assoc' &&
          (comp.assocId === selectedOrg.id || comp.organizerEntityId === selectedOrg.id);
        const matchesEntity =
          selectedOrg.kind !== 'assoc' && comp.organizerEntityId === selectedOrg.id;
        const matchesName =
          Boolean(compOrgNorm) &&
          (compOrgNorm === orgNameNorm ||
            (selectedOrg.ownerId && comp.ownerId === selectedOrg.ownerId && orgNameNorm.includes(compOrgNorm)));
        if (!matchesAssoc && !matchesEntity && !matchesName) return false;
      }
      if (!q) return true;
      const localizedCountry = getLocalizedCountryName(comp.countryCode, lang).toLowerCase();
      const resolvedReg = resolveItemRegion(comp).toLowerCase();
      return (
        comp.title.toLowerCase().includes(q) ||
        comp.organizerName.toLowerCase().includes(q) ||
        comp.waterName.toLowerCase().includes(q) ||
        comp.city.toLowerCase().includes(q) ||
        resolvedReg.includes(q) ||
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
    compRegionFilter,
    compOrgFilter,
    registeredOrgOptions,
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
    const selectedOrg =
      waterOrgFilter !== 'ALL'
        ? registeredOrgOptions.find((o) => o.key === waterOrgFilter) || null
        : null;
    return waters.filter((w) => {
      if (waterKindFilter !== 'sve' && w.waterKind !== waterKindFilter) return false;
      if (waterCountryFilter !== 'ALL') {
        const wCode = (w.countryCode || 'RS').toUpperCase();
        if (wCode !== waterCountryFilter) return false;
      }
      if (!matchesRegionFilter(w, waterRegionFilter)) return false;
      if (selectedOrg) {
        const orgNameNorm = selectedOrg.name.trim().toLowerCase();
        const authorNorm = (w.authorName || '').trim().toLowerCase();
        const matchesEntity = w.organizerEntityId === selectedOrg.id;
        const matchesOwner = Boolean(selectedOrg.ownerId && w.ownerId === selectedOrg.ownerId);
        const matchesAuthor = Boolean(authorNorm) && authorNorm === orgNameNorm;
        if (!matchesEntity && !matchesOwner && !matchesAuthor) return false;
      }
      if (waterRegimeFilter !== 'sve' && w.fishingRegime !== waterRegimeFilter) return false;
      if (waterAmenityFilters.length > 0) {
        const present = new Set<string>(w.amenities || []);
        if (w.hostTips?.trim()) present.add('saveti_domacina');
        for (const reqAmenity of waterAmenityFilters) {
          if (!present.has(reqAmenity)) return false;
        }
      }
      if (!q) return true;
      const localizedCountry = getLocalizedCountryName(w.countryCode, lang).toLowerCase();
      const resolvedReg = resolveItemRegion(w).toLowerCase();
      const amenitiesText = (w.amenities || [])
        .map((a) => waterAmenityLabelMap.get(a) || a)
        .join(' ')
        .toLowerCase();
      return (
        w.name.toLowerCase().includes(q) ||
        w.city.toLowerCase().includes(q) ||
        resolvedReg.includes(q) ||
        (w.countryName || '').toLowerCase().includes(q) ||
        localizedCountry.includes(q) ||
        w.fishSpecies.toLowerCase().includes(q) ||
        w.rulesAndConditions.toLowerCase().includes(q) ||
        (w.facilities || '').toLowerCase().includes(q) ||
        (w.hostTips || '').toLowerCase().includes(q) ||
        (w.lakeRecord || '').toLowerCase().includes(q) ||
        (w.mandatoryGear || '').toLowerCase().includes(q) ||
        amenitiesText.includes(q)
      );
    }).sort((a, b) => {
      const aPromo = isWaterPromoActive(a) ? 1 : 0;
      const bPromo = isWaterPromoActive(b) ? 1 : 0;
      if (bPromo !== aPromo) return bPromo - aPromo;
      return 0;
    });
  }, [
    waters,
    waterKindFilter,
    waterCountryFilter,
    waterRegionFilter,
    waterOrgFilter,
    waterAmenityFilters,
    waterRegimeFilter,
    waterAmenityLabelMap,
    registeredOrgOptions,
    waterSearch,
    lang,
  ]);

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
      ? fishingCompetitionBannerImg
      : commercialLakeBannerImg;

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
            onLoadRegistrations={onLoadRegistrations}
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
          {hasPendingOrg && (
            <p className="mt-3 rounded-xl border border-[#F59E0B]/45 bg-[#FFFBEB] px-3.5 py-2.5 text-xs font-semibold text-[#92400E]">
              {pg.compPendingOrgNote}
            </p>
          )}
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

              <div className="mt-3 flex items-start gap-2.5 rounded-xl border border-[#134E3A]/25 bg-[#ECFDF5]/70 px-3.5 py-2.5 text-xs text-[#14532D]">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#134E3A]" aria-hidden="true" />
                <p className="leading-relaxed">
                  <strong>
                    {lang === 'sr'
                      ? 'Postavljanje oglasa za takmičenja je potpuno besplatno (za Srbiju i sve države).'
                      : 'Publishing competition announcements is 100% free for all organizers.'}
                  </strong>{' '}
                  {lang === 'sr'
                    ? 'AI Agent i Admin proveravaju samo da li je objava u skladu sa propisima pre javnog prikaza. Nakon objave možete dobrovoljno podržati rad sajta donacijom.'
                    : 'AI Agent and Admin only verify compliance with platform rules before public display. After publishing, you may leave a voluntary site donation.'}
                </p>
              </div>

              <form onSubmit={handleCompSubmit} className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
                <div className="space-y-4">
                  {/* Unified Verified Scope Picker (Lokalno udruženje / Savez-Asocijacija / Komercijalno) */}
                  <div className="space-y-3">
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                      {canPublishClubComp && (
                        <button
                          type="button"
                          onClick={() => {
                            setCompScope('udruzenje');
                            setCompEventKind('takmicenje');
                            setCompOrganizerEntityId('');
                            if (eligibleAssocs[0]) {
                              setCompAssocId(eligibleAssocs[0].id);
                              setCompOrganizerName(eligibleAssocs[0].name);
                            }
                          }}
                          className={`min-h-[44px] rounded-xl border px-3 py-2 text-xs font-bold transition-colors ${
                            compScope === 'udruzenje'
                              ? 'border-[#134E3A] bg-[#134E3A] text-white'
                              : 'border-[#DDE3DA] bg-[#F7F8F5] text-[#47554E]'
                          }`}
                        >
                          Lokalno udruženje (Besplatno)
                        </button>
                      )}
                      {canPublishFedComp && (
                        <button
                          type="button"
                          onClick={() => {
                            setCompScope('asocijacija');
                            setCompEventKind('asocijacija_kup');
                            setCompAssocId('');
                            if (eligibleFederations[0]) {
                              setCompOrganizerEntityId(eligibleFederations[0].id);
                              setCompOrganizerName(eligibleFederations[0].name);
                            }
                          }}
                          className={`min-h-[44px] rounded-xl border px-3 py-2 text-xs font-bold transition-colors ${
                            compScope === 'asocijacija'
                              ? 'border-[#1D4ED8] bg-[#1D4ED8] text-white'
                              : 'border-[#DDE3DA] bg-[#F7F8F5] text-[#47554E]'
                          }`}
                        >
                          Savez / Asocijacija (Besplatno)
                        </button>
                      )}
                      {canPublishCommercialComp && (
                        <button
                          type="button"
                          onClick={() => {
                            setCompScope('komercijalno');
                            setCompEventKind('kup');
                            setCompAssocId('');
                            if (eligibleCommercialOrgs[0]) {
                              setCompOrganizerEntityId(eligibleCommercialOrgs[0].id);
                              setCompOrganizerName(eligibleCommercialOrgs[0].organizationName);
                            }
                          }}
                          className={`min-h-[44px] rounded-xl border px-3 py-2 text-xs font-bold transition-colors ${
                            compScope === 'komercijalno'
                              ? 'border-[#B45309] bg-[#B45309] text-white'
                              : 'border-[#DDE3DA] bg-[#F7F8F5] text-[#47554E]'
                          }`}
                        >
                          Komercijalni kup (Besplatno)
                        </button>
                      )}
                    </div>

                    {!editingComp && compScope === 'udruzenje' && (
                      <div>
                        <label
                          htmlFor="comp-assoc"
                          className="block text-xs font-semibold uppercase tracking-wider text-[#5C6B63]"
                        >
                          Odobreno udruženje domaćin {canBypassOrgLock ? '(opciono)' : '*'}
                        </label>
                        <select
                          id="comp-assoc"
                          required={!canBypassOrgLock}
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
                          {canBypassOrgLock && (
                            <option value="">
                              {isPresentationMode ? 'Demo prezentacija' : ui.customOrgOption}
                            </option>
                          )}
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
                          Odobreni nacionalni savez / asocijacija {canBypassOrgLock ? '(opciono)' : '*'}
                        </label>
                        <select
                          id="comp-fed"
                          required={!canBypassOrgLock}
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
                          {canBypassOrgLock && (
                            <option value="">
                              {isPresentationMode ? 'Demo prezentacija' : ui.customOrgOption}
                            </option>
                          )}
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
                            Odobreni organizator komercijalnog revira {canBypassOrgLock ? '(opciono)' : '*'}
                          </label>
                          <select
                            id="comp-comm-org"
                            required={!canBypassOrgLock}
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
                            {canBypassOrgLock && (
                              <option value="">
                                {isPresentationMode ? 'Demo prezentacija' : ui.customOrgOption}
                              </option>
                            )}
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

                  {/* Izolovani sponzori takmičenja (1 generalni + do 6 ostalih — NE idu u globalne sponzore) */}
                  <div className="rounded-xl border border-[#D97706]/35 bg-[#FFFBEB]/60 p-4 space-y-3">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-1.5">
                        <Crown className="h-4 w-4 text-[#B45309]" aria-hidden="true" />
                        <span className="text-xs font-extrabold uppercase tracking-wider text-[#92400E]">
                          {pg.compSponsorsSectionTitle}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#5C6B63]">{pg.compSponsorsSectionHint}</p>
                    </div>

                    <div className="space-y-2.5 border-t border-[#D97706]/20 pt-2.5">
                      <p className="text-[11px] font-bold text-[#92400E]">{pg.compGeneralSponsorHeading}</p>
                      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                        <input
                          id="comp-sponsor"
                          type="text"
                          maxLength={100}
                          value={compEventSponsor}
                          onChange={(e) => setCompEventSponsor(e.target.value)}
                          placeholder={pg.compGeneralSponsorNamePh}
                          className="min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-sm text-[#141E19] focus:border-[#B45309] focus:outline-none"
                        />
                        <input
                          id="comp-sponsor-url"
                          type="url"
                          maxLength={300}
                          value={compEventSponsorUrl}
                          onChange={(e) => setCompEventSponsorUrl(e.target.value)}
                          placeholder={pg.compGeneralSponsorLinkPh}
                          className="min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-sm text-[#141E19] focus:border-[#B45309] focus:outline-none"
                        />
                      </div>
                      <input
                        type="text"
                        maxLength={140}
                        value={compEventSponsorNote}
                        onChange={(e) => setCompEventSponsorNote(e.target.value)}
                        placeholder={pg.compGeneralSponsorNotePh}
                        className="min-h-[40px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-xs text-[#141E19] focus:border-[#B45309] focus:outline-none"
                      />

                      <div className="flex flex-wrap items-center gap-3">
                        <label className="inline-flex min-h-[38px] cursor-pointer items-center gap-2 rounded-xl border border-[#D97706]/40 bg-white px-3 py-1.5 text-xs font-semibold text-[#92400E] hover:bg-[#FEF3C7]/60">
                          <ImageIcon className="h-4 w-4" aria-hidden="true" />
                          <span>
                            {compSponsorLogoBusy
                              ? '...'
                              : compEventSponsorLogo
                                ? `${pg.compUploadLogoBtn} ✓`
                                : pg.compUploadLogoBtn}
                          </span>
                          <input
                            type="file"
                            accept="image/*"
                            disabled={compSponsorLogoBusy}
                            onChange={async (e) => {
                              const inputEl = e.currentTarget;
                              const f = inputEl.files?.[0] || null;
                              try {
                                await handleCompSponsorLogoUpload(f);
                              } finally {
                                inputEl.value = '';
                              }
                            }}
                            className="sr-only"
                          />
                        </label>

                        {compEventSponsorLogo && (
                          <div className="flex items-center gap-2 rounded-xl border border-[#DDE3DA] bg-white px-2.5 py-1">
                            <img
                              src={compEventSponsorLogo}
                              alt="Logo"
                              className="h-8 max-w-[100px] object-contain"
                            />
                            <button
                              type="button"
                              onClick={() => setCompEventSponsorLogo(undefined)}
                              className="rounded-lg p-1 text-[#991B1B] hover:bg-[#FEF2F2]"
                              aria-label={pg.compRemoveSponsorBtn}
                            >
                              <X className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Up to 6 Other Isolated Sponsors */}
                    <div className="space-y-2 border-t border-[#D97706]/20 pt-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-[11px] font-bold text-[#92400E]">
                          {pg.compOtherSponsorsHeading} ({compOtherSponsors.length}/6)
                        </p>
                        {compOtherSponsors.length < 6 && (
                          <button
                            type="button"
                            onClick={() =>
                              setCompOtherSponsors((prev) => [
                                ...prev,
                                { id: `sp_${Date.now()}_${prev.length}`, name: '' },
                              ])
                            }
                            className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-[#D97706]/45 bg-white px-2.5 text-xs font-bold text-[#92400E] hover:bg-[#FEF3C7]"
                          >
                            {pg.compAddOtherSponsorBtn}
                          </button>
                        )}
                      </div>

                      {compOtherSponsors.map((sp, idx) => (
                        <div
                          key={sp.id}
                          className="grid grid-cols-1 gap-2 rounded-xl border border-[#DDE3DA] bg-white p-2.5 sm:grid-cols-12 items-center"
                        >
                          <input
                            type="text"
                            maxLength={80}
                            value={sp.name}
                            onChange={(e) => {
                              const val = e.target.value;
                              setCompOtherSponsors((prev) =>
                                prev.map((x, i) => (i === idx ? { ...x, name: val } : x))
                              );
                            }}
                            placeholder={`${pg.compOtherSponsorNamePh} #${idx + 1}`}
                            className="sm:col-span-5 min-h-[38px] rounded-lg border border-[#DDE3DA] bg-[#F7F8F5] px-2.5 text-xs text-[#141E19]"
                          />
                          <input
                            type="url"
                            maxLength={300}
                            value={sp.link || ''}
                            onChange={(e) => {
                              const val = e.target.value;
                              setCompOtherSponsors((prev) =>
                                prev.map((x, i) => (i === idx ? { ...x, link: val } : x))
                              );
                            }}
                            placeholder={pg.compOtherSponsorLinkPh}
                            className="sm:col-span-4 min-h-[38px] rounded-lg border border-[#DDE3DA] bg-[#F7F8F5] px-2.5 text-xs text-[#141E19]"
                          />
                          <div className="sm:col-span-3 flex items-center justify-end gap-1.5">
                            <label className="inline-flex min-h-[34px] cursor-pointer items-center gap-1 rounded-lg border border-[#DDE3DA] bg-[#F7F8F5] px-2 text-[11px] font-semibold text-[#134E3A] hover:bg-[#EEF2EC]">
                              <ImageIcon className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>{sp.logoUrl ? '✓' : pg.compUploadLogoBtn}</span>
                              <input
                                type="file"
                                accept="image/*"
                                disabled={compSponsorLogoBusy}
                                onChange={async (e) => {
                                  const inputEl = e.currentTarget;
                                  const f = inputEl.files?.[0] || null;
                                  try {
                                    await handleOtherSponsorLogoUpload(sp.id, f);
                                  } finally {
                                    inputEl.value = '';
                                  }
                                }}
                                className="sr-only"
                              />
                            </label>
                            <button
                              type="button"
                              onClick={() =>
                                setCompOtherSponsors((prev) => prev.filter((_, i) => i !== idx))
                              }
                              aria-label={pg.compRemoveSponsorBtn}
                              className="inline-flex min-h-[34px] min-w-[34px] items-center justify-center rounded-lg text-[#991B1B] hover:bg-[#FEF2F2]"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Optional Live Stream Links (YouTube / Facebook / TikTok Live) */}
                    <div className="space-y-2 border-t border-[#D97706]/20 pt-3">
                      <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#134E3A]">
                        <Video className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{pg.compLiveLinksHeading}</span>
                      </div>
                      <p className="text-[11px] text-[#5C6B63]">{pg.compLiveLinksHint}</p>
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                        <input
                          type="url"
                          maxLength={300}
                          value={compLiveYoutube}
                          onChange={(e) => setCompLiveYoutube(e.target.value)}
                          placeholder="YouTube Live URL"
                          className="min-h-[38px] rounded-xl border border-[#DDE3DA] bg-white px-2.5 text-xs text-[#141E19]"
                        />
                        <input
                          type="url"
                          maxLength={300}
                          value={compLiveFacebook}
                          onChange={(e) => setCompLiveFacebook(e.target.value)}
                          placeholder="Facebook Live URL"
                          className="min-h-[38px] rounded-xl border border-[#DDE3DA] bg-white px-2.5 text-xs text-[#141E19]"
                        />
                        <input
                          type="url"
                          maxLength={300}
                          value={compLiveTiktok}
                          onChange={(e) => setCompLiveTiktok(e.target.value)}
                          placeholder="TikTok Live URL"
                          className="min-h-[38px] rounded-xl border border-[#DDE3DA] bg-white px-2.5 text-xs text-[#141E19]"
                        />
                      </div>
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
                    {isMultiCountry && (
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
                        {enabledCountries.map((cItem) => (
                          <option key={cItem.code} value={cItem.code}>
                            {cItem.names[lang] || cItem.names.en}
                          </option>
                        ))}
                      </select>
                    </div>
                    )}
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

                  <div>
                    <label
                      htmlFor="comp-region"
                      className="block text-xs font-semibold uppercase tracking-wider text-[#5C6B63]"
                    >
                      {lang === 'sr' ? 'Region (opciono — olakšava pretragu)' : 'Region (optional)'}
                    </label>
                    <select
                      id="comp-region"
                      value={compRegion}
                      onChange={(e) => setCompRegion(e.target.value)}
                      className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3.5 py-2 text-sm text-[#141E19]"
                    >
                      <option value="">
                        {lang === 'sr' ? 'Automatski po gradu / bez regiona' : 'Auto by city / none'}
                      </option>
                      {getRegionsForCountry(compCountryCode).map((r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    <div>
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
                        className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-2.5 py-2 text-sm tabular-nums text-[#141E19]"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="comp-gathering-time"
                        className="block text-xs font-semibold uppercase tracking-wider text-[#5C6B63]"
                      >
                        {lang === 'sr' ? 'Skup' : 'Gathering'}
                      </label>
                      <input
                        id="comp-gathering-time"
                        type="time"
                        value={compGatheringTime}
                        onChange={(e) => setCompGatheringTime(e.target.value)}
                        className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-2.5 py-2 text-sm tabular-nums text-[#141E19]"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="comp-start-time"
                        className="block text-xs font-semibold uppercase tracking-wider text-[#5C6B63]"
                      >
                        {lang === 'sr' ? 'Start takmičenja' : 'Start time'}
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
                        {lang === 'sr' ? 'Rok prijava' : 'Reg. deadline'}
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

                  {/* Multi-day Competition Duration Picker (Presets + Manual Days & Hours) */}
                  <div className="rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] p-3.5 space-y-3">
                    {(() => {
                      const totalHrs = Math.min(720, Math.max(1, Math.round(compDurationHours || 6)));
                      const curDays = Math.floor(totalHrs / 24);
                      const curRemHours = totalHrs % 24;
                      const summaryText =
                        curDays > 0
                          ? curRemHours > 0
                            ? `${curDays} ${curDays === 1 ? 'dan' : 'dana'} ${curRemHours}h (${totalHrs}h)`
                            : `${curDays} ${curDays === 1 ? 'dan' : 'dana'} (${totalHrs}h)`
                          : `${totalHrs}h`;
                      const applyManualDuration = (nextDays: number, nextHours: number) => {
                        const safeDays = Math.min(30, Math.max(0, Math.floor(nextDays || 0)));
                        const safeHours = Math.min(720, Math.max(0, Math.floor(nextHours || 0)));
                        const computedTotal = Math.min(720, Math.max(1, safeDays * 24 + safeHours));
                        setCompDurationPreset('custom');
                        setCompDurationHours(computedTotal);
                        const calc = computeEndDateTime(compEventDate, compStartTime, computedTotal);
                        setCompEndDate(calc.endDate);
                        setCompEndTime(calc.endTime);
                      };
                      return (
                        <>
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#141E19]">
                              <Clock className="h-3.5 w-3.5 text-[#134E3A]" aria-hidden="true" />
                              Trajanje takmičenja (brzi izbor ili ručno dani i sati)
                            </span>
                            <span className="text-[11px] font-semibold text-[#134E3A] tabular-nums">
                              Ukupno: {summaryText}
                              {compEndDate
                                ? ` · Kraj: ${compEndDate}${compEndTime ? ` u ${compEndTime}` : ''}`
                                : ''}
                            </span>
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
                                    const calc = computeEndDateTime(
                                      compEventDate,
                                      compStartTime,
                                      opt.defaultHours
                                    );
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
                          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                            <div>
                              <label
                                htmlFor="comp-duration-days"
                                className="block text-[11px] font-semibold text-[#47554E]"
                              >
                                Dana (ručno, 0–30)
                              </label>
                              <input
                                id="comp-duration-days"
                                type="number"
                                min={0}
                                max={30}
                                value={curDays}
                                onChange={(e) => {
                                  const nextD = Math.min(30, Math.max(0, Number(e.target.value) || 0));
                                  applyManualDuration(nextD, curRemHours);
                                }}
                                className="mt-1 min-h-[38px] w-full rounded-lg border border-[#DDE3DA] bg-white px-3 text-xs tabular-nums text-[#141E19]"
                              />
                            </div>
                            <div>
                              <label
                                htmlFor="comp-duration-hours"
                                className="block text-[11px] font-semibold text-[#47554E]"
                              >
                                Sati (ručno, 0–23)
                              </label>
                              <input
                                id="comp-duration-hours"
                                type="number"
                                min={0}
                                max={720}
                                value={curRemHours}
                                onChange={(e) => {
                                  const nextH = Math.max(0, Number(e.target.value) || 0);
                                  applyManualDuration(curDays, nextH);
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
                        </>
                      );
                    })()}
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
                      <PhotoUploadButtons
                        onFilesSelected={(files) => handleCompPhotoFile(files[0])}
                        lang={lang}
                        busy={compPhotoBusy}
                        busyLabel={ui.processingPhoto}
                      />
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

              {isMultiCountry && (
                <div className="inline-flex items-center gap-1.5 rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-2.5">
                  <Globe2 className="h-4 w-4 text-[#134E3A] shrink-0" aria-hidden="true" />
                  <select
                    aria-label={m.competitions.countryFilterLabel}
                    value={compCountryFilter}
                    onChange={(e) => {
                      const nextCountry = e.target.value;
                      setCompCountryFilter(nextCountry);
                      setCompRegionFilter('ALL');
                      if (nextCountry !== 'ALL' && compOrgFilter !== 'ALL') {
                        const currentOrg = registeredOrgOptions.find((o) => o.key === compOrgFilter);
                        if (!currentOrg || currentOrg.countryCode !== nextCountry) {
                          setCompOrgFilter('ALL');
                        }
                      }
                    }}
                    className="min-h-[40px] bg-transparent py-1 pr-1 text-xs font-semibold text-[#141E19] focus:outline-none"
                  >
                    <option value="ALL">{m.competitions.allCountriesOption}</option>
                    {sortedCountriesForFilter.map((cItem) => {
                      const cnt = orgCountByCountry[cItem.code] || 0;
                      return (
                        <option key={cItem.code} value={cItem.code}>
                          {cItem.names[lang] || cItem.names.en} ({cItem.code})
                          {cnt > 0 ? ` · ${cnt}` : ''}
                        </option>
                      );
                    })}
                  </select>
                </div>
              )}

              <RegionFilterBar
                countryCode={compCountryFilter !== 'ALL' ? compCountryFilter : activeCountryCode}
                enabledCountryCodes={enabledCountries.map((c) => c.code)}
                regionFilter={compRegionFilter}
                onChangeRegionFilter={setCompRegionFilter}
                myRegion={myRegion}
                onChangeMyRegion={onChangeMyRegion}
                isSr={lang === 'sr'}
              />

              <div className="inline-flex items-center gap-1.5 rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-2.5 max-w-full sm:max-w-[300px]">
                <Building2 className="h-4 w-4 text-[#134E3A] shrink-0" aria-hidden="true" />
                <select
                  aria-label={orgFilterLabels.ariaLabel}
                  value={compOrgFilter}
                  onChange={(e) => {
                    const nextKey = e.target.value;
                    setCompOrgFilter(nextKey);
                    if (nextKey !== 'ALL' && compCountryFilter === 'ALL') {
                      const chosen = registeredOrgOptions.find((o) => o.key === nextKey);
                      if (chosen) setCompCountryFilter(chosen.countryCode);
                    }
                  }}
                  className="min-h-[40px] w-full truncate bg-transparent py-1 pr-1 text-xs font-semibold text-[#141E19] focus:outline-none"
                >
                  <option value="ALL">
                    {compOrgDropdownData.filtered.length === 0 && compCountryFilter !== 'ALL'
                      ? orgFilterLabels.noOrgsInCountry
                      : `${orgFilterLabels.allOrgs} (${compOrgDropdownData.filtered.length})`}
                  </option>
                  {compCountryFilter === 'ALL'
                    ? compOrgDropdownData.groups.map((grp) => (
                        <optgroup
                          key={grp.countryCode}
                          label={`${grp.countryName} (${grp.countryCode})`}
                        >
                          {grp.items.map((org) => {
                            const kindLbl =
                              org.kind === 'fed'
                                ? orgFilterLabels.kindFed
                                : org.kind === 'assoc'
                                  ? orgFilterLabels.kindAssoc
                                  : orgFilterLabels.kindComm;
                            return (
                              <option key={org.key} value={org.key}>
                                {org.name}
                                {org.city ? ` — ${org.city}` : ''} [{kindLbl}]
                              </option>
                            );
                          })}
                        </optgroup>
                      ))
                    : compOrgDropdownData.filtered.map((org) => {
                        const kindLbl =
                          org.kind === 'fed'
                            ? orgFilterLabels.kindFed
                            : org.kind === 'assoc'
                              ? orgFilterLabels.kindAssoc
                              : orgFilterLabels.kindComm;
                        return (
                          <option key={org.key} value={org.key}>
                            {org.name}
                            {org.city ? ` — ${org.city}` : ''} [{kindLbl}]
                          </option>
                        );
                      })}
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

          {/* Free competition publishing + voluntary site donation card (Serbia RSD/IPS QR + EU) */}
          {(onDonateCompetition || onOpenSiteDonations) &&
            (compDonationPrompt || !dismissedPanelDonationCard) && (() => {
              const targetCc = (
                compDonationPrompt?.countryCode ||
                (compCountryFilter !== 'ALL' ? compCountryFilter : activeCountryCode) ||
                'RS'
              ).toUpperCase();
              const isSerbiaDonation = targetCc === 'RS' || targetCc === 'ALL';
              return (
                <section
                  className={`rounded-2xl border p-3.5 sm:p-4 shadow-xs transition-all ${
                    compDonationPrompt
                      ? 'border-emerald-300 bg-emerald-50/90'
                      : 'border-[#DDE3DA] bg-[#F7F8F5]'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-start gap-2.5">
                      <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-rose-100 text-rose-600">
                        <Heart className="h-4 w-4" aria-hidden="true" />
                      </div>
                      <div className="space-y-0.5">
                        <p className="text-xs font-extrabold text-[#141E19]">
                          {compDonationPrompt
                            ? `Takmičenje „${compDonationPrompt.title}” je poslato na proveru propisa!`
                            : lang === 'sr'
                              ? 'Objava svih takmičenja je 100% besplatna (Srbija i EU)'
                              : 'Publishing all competitions is 100% free'}
                        </p>
                        <p className="text-xs leading-relaxed text-[#33413A]">
                          {lang === 'sr'
                            ? 'AI Agent i Admin proveravaju samo da li je oglas u skladu sa propisima. Ako želiš da podržiš rad sajta, možeš ostaviti dobrovoljnu donaciju u iznosu po izboru (nije obavezno).'
                            : 'AI Agent and Admin only verify compliance with platform rules. If you want to support EuroFishHub, you may leave a voluntary donation of any amount (optional).'}
                        </p>
                        {compDonationMsg && (
                          <p className="text-[11px] font-semibold text-amber-800">{compDonationMsg}</p>
                        )}
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        disabled={compDonationBusy}
                        onClick={async () => {
                          setCompDonationMsg(null);
                          if (isSerbiaDonation && onOpenSiteDonations) {
                            const reason = compDonationPrompt?.title
                              ? `Dobrovoljna podrška sajtu nakon besplatne objave takmičenja „${compDonationPrompt.title}“ (RSD / NBS IPS QR).`
                              : 'Dobrovoljna podrška radu EuroFishHub sajta (objava takmičenja u Srbiji je 100% besplatna).';
                            onOpenSiteDonations(reason);
                            return;
                          }
                          if (!onDonateCompetition) return;
                          setCompDonationBusy(true);
                          try {
                            const matchedComp = compDonationPrompt
                              ? competitions.find((c) => c.title === compDonationPrompt.title)
                              : undefined;
                            const res = await onDonateCompetition({
                              competitionId: matchedComp?.id,
                              competitionTitle: compDonationPrompt?.title,
                              countryCode: targetCc,
                            });
                            if (!res.ok && res.message) {
                              setCompDonationMsg(res.message);
                            }
                          } finally {
                            setCompDonationBusy(false);
                          }
                        }}
                        className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl bg-[#134E3A] px-3.5 text-xs font-bold text-white hover:bg-[#0F3F2F] disabled:opacity-60"
                      >
                        <Heart className="h-3.5 w-3.5 text-rose-300" aria-hidden="true" />
                        <span>
                          {isSerbiaDonation
                            ? 'Podrži sajt donacijom (RSD / IPS QR)'
                            : lang === 'sr'
                              ? 'Doniraj po izboru'
                              : 'Support with a donation'}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setCompDonationPrompt(null);
                          setCompDonationModalOpen(false);
                          setDismissedPanelDonationCard(true);
                          setCompDonationMsg(null);
                        }}
                        className="inline-flex min-h-[38px] items-center justify-center rounded-xl border border-[#DDE3DA] bg-white px-3 text-xs font-semibold text-[#47554E] hover:bg-[#EEF2EC]"
                      >
                        {lang === 'sr' ? 'Nastavi bez donacije' : 'Continue without donating'}
                      </button>
                    </div>
                  </div>
                </section>
              );
            })()}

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
              <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                {(compCountryFilter !== 'ALL' || compRegionFilter !== 'ALL' || compOrgFilter !== 'ALL' || compSearch.trim()) && (
                  <button
                    type="button"
                    onClick={() => {
                      setCompCountryFilter('ALL');
                      setCompRegionFilter('ALL');
                      setCompOrgFilter('ALL');
                      setCompSearch('');
                    }}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-4 py-2 text-sm font-semibold text-[#141E19] hover:bg-[#EEF2EC]"
                  >
                    {orgFilterLabels.resetFilter}
                  </button>
                )}
                {canPublishAnyCompetition && !showCompForm && (
                  <button
                    type="button"
                    onClick={openCreateCompForm}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#134E3A] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0F3F2F]"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    {m.competitions.newCompBtn}
                  </button>
                )}
              </div>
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
                    (comp.liveStatus === undefined ||
                      comp.liveStatus === 'scheduled' ||
                      comp.liveStatus === 'live' ||
                      comp.liveStatus === 'weighing') &&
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
                            {comp.supporterBadge && (
                              <span className="inline-flex items-center gap-1 rounded-md bg-rose-50 border border-rose-200 px-1.5 py-0.5 text-[10px] font-bold text-rose-800">
                                <Heart className="h-3 w-3 text-rose-600" aria-hidden="true" />
                                {lang === 'sr' ? 'Podržao razvoj sajta' : 'Platform Supporter'}
                              </span>
                            )}
                          </p>
                          {(() => {
                            const gen = comp.competitionSponsors?.generalSponsor;
                            const showGeneral = gen
                              ? !gen.hiddenByAdmin && Boolean(gen.name)
                              : Boolean(comp.eventSponsorName);
                            const genName = gen?.name || comp.eventSponsorName;
                            const genLogo = gen?.logoUrl || comp.eventSponsorLogoUrl;
                            const genUrl = gen?.link || comp.eventSponsorUrl;
                            const genNote = gen?.note;
                            const visibleOthers = (
                              comp.competitionSponsors?.otherSponsors || []
                            ).filter((s) => !s.hiddenByAdmin && s.name.trim().length > 0);
                            const live = comp.liveStreamLinks;
                            const hasLiveLinks = Boolean(
                              live?.youtube || live?.facebook || live?.tiktok
                            );
                            if (!showGeneral && visibleOthers.length === 0 && !hasLiveLinks) {
                              return null;
                            }
                            return (
                              <div className="mt-2 space-y-2">
                                {showGeneral && genName && (
                                  <div className="inline-flex flex-wrap items-center gap-2 rounded-lg border border-[#D97706]/35 bg-[#FFFBEB] px-2.5 py-1.5 text-[11px] font-bold text-[#92400E]">
                                    {genLogo ? (
                                      <img
                                        src={genLogo}
                                        alt={genName}
                                        className="h-5 max-w-[60px] rounded object-contain bg-white px-0.5"
                                      />
                                    ) : (
                                      <Crown className="h-3.5 w-3.5 shrink-0 text-[#B45309]" aria-hidden="true" />
                                    )}
                                    <span>
                                      {pg.compGeneralSponsorBadge}: {genName}
                                    </span>
                                    {genNote && (
                                      <span className="font-normal text-[#78350F]">· {genNote}</span>
                                    )}
                                    {genUrl && (
                                      <a
                                        href={/^https?:\/\//i.test(genUrl) ? genUrl : `https://${genUrl}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center text-[#B45309] hover:text-[#78350F]"
                                        aria-label={genName}
                                      >
                                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                                      </a>
                                    )}
                                  </div>
                                )}

                                {visibleOthers.length > 0 && (
                                  <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                                    <span className="font-semibold text-[#5C6B63]">
                                      {pg.compOtherSponsorsBadge}:
                                    </span>
                                    {visibleOthers.map((sp) => {
                                      const content = (
                                        <span className="inline-flex items-center gap-1.5 rounded-md border border-[#DDE3DA] bg-[#F7F8F5] px-2 py-0.5 font-medium text-[#141E19]">
                                          {sp.logoUrl && (
                                            <img
                                              src={sp.logoUrl}
                                              alt={sp.name}
                                              className="h-4 max-w-[40px] object-contain"
                                            />
                                          )}
                                          <span>{sp.name}</span>
                                        </span>
                                      );
                                      return sp.link ? (
                                        <a
                                          key={sp.id}
                                          href={
                                            /^https?:\/\//i.test(sp.link)
                                              ? sp.link
                                              : `https://${sp.link}`
                                          }
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className="hover:opacity-80"
                                        >
                                          {content}
                                        </a>
                                      ) : (
                                        <React.Fragment key={sp.id}>{content}</React.Fragment>
                                      );
                                    })}
                                  </div>
                                )}

                                {hasLiveLinks && live && (
                                  <div className="flex flex-wrap items-center gap-1.5">
                                    {live.youtube && (
                                      <a
                                        href={/^https?:\/\//i.test(live.youtube) ? live.youtube : `https://${live.youtube}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1 text-[11px] font-bold text-red-800 hover:bg-red-100"
                                      >
                                        <Video className="h-3 w-3" aria-hidden="true" />
                                        YouTube Live
                                      </a>
                                    )}
                                    {live.facebook && (
                                      <a
                                        href={/^https?:\/\//i.test(live.facebook) ? live.facebook : `https://${live.facebook}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1 text-[11px] font-bold text-blue-800 hover:bg-blue-100"
                                      >
                                        <Video className="h-3 w-3" aria-hidden="true" />
                                        Facebook Live
                                      </a>
                                    )}
                                    {live.tiktok && (
                                      <a
                                        href={/^https?:\/\//i.test(live.tiktok) ? live.tiktok : `https://${live.tiktok}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1 rounded-lg border border-[#DDE3DA] bg-[#F7F8F5] px-2.5 py-1 text-[11px] font-bold text-[#141E19] hover:bg-[#EEF2EC]"
                                      >
                                        <Video className="h-3 w-3" aria-hidden="true" />
                                        TikTok Live
                                      </a>
                                    )}
                                  </div>
                                )}
                              </div>
                            );
                          })()}
                        </div>

                        <div className="shrink-0 text-right">
                          <div className="inline-flex items-center gap-1 text-xs font-semibold text-[#134E3A] tabular-nums">
                            <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                            {comp.eventDate}
                          </div>
                          {(comp.gatheringTime || comp.startTime) && (
                            <div className="mt-0.5 text-[11px] font-semibold text-[#134E3A] tabular-nums">
                              {comp.gatheringTime
                                ? `${lang === 'sr' ? 'Skup' : 'Gathering'} ${comp.gatheringTime}`
                                : ''}
                              {comp.gatheringTime && comp.startTime ? ' · ' : ''}
                              {comp.startTime ? `Start ${comp.startTime}` : ''}
                            </div>
                          )}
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

                      {/* Invited Local Associations Strip */}
                      {(isClubMode || isAllMode) && (compInvites.length > 0 || (canManage && comp.assocId && onInviteAssociations)) && (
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

                        <button
                          type="button"
                          onClick={() => void handleShareCompetition(comp)}
                          className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[#DDE3DA] bg-white px-3 py-2 text-xs font-semibold text-[#134E3A] hover:bg-[#EEF2EC] whitespace-nowrap"
                        >
                          {sharedCompId === comp.id ? (
                            <Check className="h-3.5 w-3.5 text-[#134E3A]" aria-hidden="true" />
                          ) : (
                            <Share2 className="h-3.5 w-3.5 text-[#134E3A]" aria-hidden="true" />
                          )}
                          {sharedCompId === comp.id ? pg.compShareCopied : pg.compShareBtn}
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

                        {/* Live Center Button: Visible to Manager / Active Referee, everyone when live/weighing or has live updates, and signed-in users when referees are appointed (so a referee can claim their SUD code before start) */}
                        {(canManage ||
                          isActiveReferee ||
                          isLiveNow ||
                          livePublicCount > 0 ||
                          (isSignedIn &&
                            isApproved &&
                            comp.liveStatus !== 'finished' &&
                            (comp.activeReferees?.length || 0) > 0)) &&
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
                              {canManage || isActiveReferee
                                ? `Kontrolna soba / Sudije${livePublicCount > 0 ? ` (${livePublicCount})` : ''}`
                                : isLiveNow
                                  ? `Uživo sa vode${livePublicCount > 0 ? ` (${livePublicCount})` : ''}`
                                  : livePublicCount > 0
                                    ? `Tok takmičenja (${livePublicCount})`
                                    : 'Sudijski pristup / Uživo'}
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
                            {(isOwner || isAdmin) && (
                              <button
                                type="button"
                                onClick={() => onDeleteCompetition(comp.id)}
                                title={m.competitions.deleteBtn}
                                aria-label={m.competitions.deleteBtn}
                                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[#FECACA] bg-[#FEF2F2] text-[#991B1B] hover:bg-[#FEE2E2]"
                              >
                                <Trash2 className="h-4 w-4" aria-hidden="true" />
                              </button>
                            )}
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
          {onUpdateWaterReservationStatus &&
            onDeleteWaterReservation &&
            onMarkWaterFeedbackRead &&
            onDeleteWaterPrivateFeedback && (
              <WaterReservationsInboxPanel
                lang={lang}
                currentUserId={currentUserId}
                reservations={waterReservations}
                privateFeedback={waterPrivateFeedback}
                onUpdateReservationStatus={onUpdateWaterReservationStatus}
                onDeleteReservation={onDeleteWaterReservation}
                onMarkFeedbackRead={onMarkWaterFeedbackRead}
                onDeleteFeedback={onDeleteWaterPrivateFeedback}
              />
            )}

          {canPublishWater && showWaterForm && (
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
                  {!editingWater && (eligibleWaterOrgs.length > 0 || canBypassOrgLock) && (
                    <div>
                      <label
                        htmlFor="w-org-select"
                        className="block text-xs font-semibold uppercase tracking-wider text-[#5C6B63]"
                      >
                        Registrovana organizacija domaćin {canBypassOrgLock ? '(opciono)' : '*'}
                      </label>
                      <select
                        id="w-org-select"
                        required={!canBypassOrgLock}
                        value={waterOrgId}
                        onChange={(e) => {
                          const id = e.target.value;
                          setWaterOrgId(id);
                          const found = eligibleWaterOrgs.find((o) => o.id === id);
                          if (found) {
                            if (found.countryCode) setWaterCountryCode(found.countryCode);
                            if (found.city && !waterCity) setWaterCity(found.city);
                            if (found.waterName && !waterName) setWaterName(found.waterName);
                          }
                        }}
                        className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 py-2 text-sm font-semibold text-[#141E19]"
                      >
                        {canBypassOrgLock && (
                          <option value="">
                            {isPresentationMode ? 'Demo prezentacija' : 'Admin — direktna objava'}
                          </option>
                        )}
                        {eligibleWaterOrgs.map((o) => (
                          <option key={o.id} value={o.id}>
                            {o.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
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
                    {isMultiCountry && (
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
                        {enabledCountries.map((cItem) => (
                          <option key={cItem.code} value={cItem.code}>
                            {cItem.names[lang] || cItem.names.en}
                          </option>
                        ))}
                      </select>
                    </div>
                    )}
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
                      htmlFor="w-region"
                      className="block text-xs font-semibold uppercase tracking-wider text-[#5C6B63]"
                    >
                      {lang === 'sr' ? 'Region (opciono — olakšava pretragu po blizini)' : 'Region (optional)'}
                    </label>
                    <select
                      id="w-region"
                      value={waterRegion}
                      onChange={(e) => setWaterRegion(e.target.value)}
                      className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3.5 py-2 text-sm text-[#141E19]"
                    >
                      <option value="">
                        {lang === 'sr' ? 'Automatski po gradu / bez regiona' : 'Auto by city / none'}
                      </option>
                      {getRegionsForCountry(waterCountryCode).map((r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                    </select>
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
                      <PhotoUploadButtons
                        onFilesSelected={(files) => handleWaterPhotoFile(files[0])}
                        lang={lang}
                        busy={waterPhotoBusy}
                        busyLabel={ui.processingPhoto}
                      />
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

                {/* STRUCTURED AMENITIES, FISHING SPECS & HOST TIPS */}
                <div className="lg:col-span-2 rounded-2xl border border-[#134E3A]/20 bg-[#F7FAF8] p-4 space-y-4">
                  <div className="space-y-2">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-[#134E3A]">
                        {lang === 'sr'
                          ? 'Sadržaji i usluge na vodi (štikliraj jednim klikom šta nudite)'
                          : 'Lake Amenities & Services (click to toggle)'}
                      </p>
                      <p className="text-[11px] text-[#5C6B63]">
                        {lang === 'sr'
                          ? 'Ribolovci mogu direktno da filtriraju jezera po smeštaju, restoranu, čamcu, opremi, noćnom pecanju i savetima.'
                          : 'Anglers can filter lakes directly by accommodation, restaurant, boat, gear rental, night fishing, and tips.'}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {waterAmenityCatalog.map((item) => {
                        const active = waterAmenities.includes(item.key);
                        return (
                          <button
                            key={item.key}
                            type="button"
                            aria-pressed={active}
                            onClick={() => toggleWaterFormAmenity(item.key)}
                            className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors cursor-pointer ${
                              active
                                ? 'border-[#134E3A] bg-[#134E3A] text-white'
                                : 'border-[#DDE3DA] bg-white text-[#141E19] hover:border-[#134E3A]'
                            }`}
                          >
                            {active ? (
                              <Check className="h-3.5 w-3.5" aria-hidden="true" />
                            ) : (
                              <Plus className="h-3.5 w-3.5 text-[#134E3A]" aria-hidden="true" />
                            )}
                            <span>{item.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3 border-t border-[#DDE3DA] pt-3 sm:grid-cols-2 lg:grid-cols-4">
                    <div>
                      <label htmlFor="w-regime" className="block text-[11px] font-bold uppercase tracking-wider text-[#5C6B63]">
                        {lang === 'sr' ? 'Režim vode' : 'Fishing Regime'}
                      </label>
                      <select
                        id="w-regime"
                        value={waterRegime}
                        onChange={(e) => setWaterRegime(e.target.value as '' | CommercialWaterRegime)}
                        className="mt-1 min-h-[40px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-xs font-semibold text-[#141E19]"
                      >
                        <option value="">{lang === 'sr' ? '— Nije navedeno —' : '— Not specified —'}</option>
                        <option value="uhvati_i_pusti">{waterRegimeLabel('uhvati_i_pusti')}</option>
                        <option value="otkup_nosenje">{waterRegimeLabel('otkup_nosenje')}</option>
                        <option value="kombinovano">{waterRegimeLabel('kombinovano')}</option>
                      </select>
                    </div>
                    <div>
                      <label htmlFor="w-pegs" className="block text-[11px] font-bold uppercase tracking-wider text-[#5C6B63]">
                        {lang === 'sr' ? 'Broj pozicija / boksova' : 'Number of Pegs'}
                      </label>
                      <input
                        id="w-pegs"
                        type="number"
                        min={1}
                        max={500}
                        value={waterPegCount}
                        onChange={(e) => setWaterPegCount(e.target.value)}
                        placeholder="npr. 18"
                        className="mt-1 min-h-[40px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-xs tabular-nums text-[#141E19]"
                      />
                    </div>
                    <div>
                      <label htmlFor="w-rods" className="block text-[11px] font-bold uppercase tracking-wider text-[#5C6B63]">
                        {lang === 'sr' ? 'Maks. broj štapova' : 'Max Rods'}
                      </label>
                      <input
                        id="w-rods"
                        type="number"
                        min={1}
                        max={10}
                        value={waterMaxRods}
                        onChange={(e) => setWaterMaxRods(e.target.value)}
                        placeholder="npr. 3"
                        className="mt-1 min-h-[40px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-xs tabular-nums text-[#141E19]"
                      />
                    </div>
                    <div>
                      <label htmlFor="w-record" className="block text-[11px] font-bold uppercase tracking-wider text-[#5C6B63]">
                        {lang === 'sr' ? 'Rekord jezera (opc.)' : 'Lake Record (opt.)'}
                      </label>
                      <input
                        id="w-record"
                        type="text"
                        maxLength={80}
                        value={waterLakeRecord}
                        onChange={(e) => setWaterLakeRecord(e.target.value)}
                        placeholder={lang === 'sr' ? 'npr. Šaran 24.5 kg' : 'e.g. Carp 24.5 kg'}
                        className="mt-1 min-h-[40px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-xs text-[#141E19]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
                    <div>
                      <label htmlFor="w-mandatory" className="block text-[11px] font-bold uppercase tracking-wider text-[#5C6B63]">
                        {lang === 'sr' ? 'Obavezna oprema (opc.)' : 'Mandatory Gear (opt.)'}
                      </label>
                      <input
                        id="w-mandatory"
                        type="text"
                        maxLength={200}
                        value={waterMandatoryGear}
                        onChange={(e) => setWaterMandatoryGear(e.target.value)}
                        placeholder={
                          lang === 'sr'
                            ? 'npr. Dušek/kadica, antiseptik, veliki meredov, udice bez kontrakuke'
                            : 'e.g. Unhooking mat, carp care, barbless hooks'
                        }
                        className="mt-1 min-h-[40px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-xs text-[#141E19]"
                      />
                      <label className="mt-2.5 inline-flex items-center gap-2 text-xs font-semibold text-[#141E19] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={waterReservationRequired}
                          onChange={(e) => setWaterReservationRequired(e.target.checked)}
                          className="h-4 w-4 rounded border-[#DDE3DA] text-[#134E3A] focus:ring-[#134E3A]"
                        />
                        <span>
                          {lang === 'sr'
                            ? 'Obavezna rezervacija pozicije unapred'
                            : 'Advance peg reservation required'}
                        </span>
                      </label>
                    </div>

                    <div>
                      <label htmlFor="w-tips" className="block text-[11px] font-bold uppercase tracking-wider text-[#134E3A]">
                        {lang === 'sr'
                          ? 'Saveti domaćina za pecanje na ovoj vodi (opc.)'
                          : 'Host Fishing Tips for this Water (opt.)'}
                      </label>
                      <textarea
                        id="w-tips"
                        rows={3}
                        maxLength={400}
                        value={waterHostTips}
                        onChange={(e) => setWaterHostTips(e.target.value)}
                        placeholder={
                          lang === 'sr'
                            ? 'npr. Koje pozicije rade, dubine, na koje boile/pelete riba trenutno najbolje uzima, cene smeštaja ili čamca...'
                            : 'e.g. Productive pegs, depths, best current baits, cabin/boat rental rates...'
                        }
                        className="mt-1 w-full rounded-xl border border-[#DDE3DA] bg-white px-3 py-2 text-xs text-[#141E19]"
                      />
                    </div>
                  </div>
                </div>

                <WaterPublishLegalBox
                  lang={lang}
                  accepted={waterLegalAccepted}
                  onChange={setWaterLegalAccepted}
                />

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
                    disabled={waterSubmitting || waterPhotoBusy || !waterLegalAccepted}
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

              {isMultiCountry && (
                <div className="inline-flex items-center gap-1.5 rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-2.5">
                  <Globe2 className="h-4 w-4 text-[#134E3A] shrink-0" aria-hidden="true" />
                  <select
                    aria-label={m.competitions.countryFilterLabel}
                    value={waterCountryFilter}
                    onChange={(e) => {
                      const nextCountry = e.target.value;
                      setWaterCountryFilter(nextCountry);
                      setWaterRegionFilter('ALL');
                      if (nextCountry !== 'ALL' && waterOrgFilter !== 'ALL') {
                        const currentOrg = registeredOrgOptions.find((o) => o.key === waterOrgFilter);
                        if (!currentOrg || currentOrg.countryCode !== nextCountry) {
                          setWaterOrgFilter('ALL');
                        }
                      }
                    }}
                    className="min-h-[40px] bg-transparent py-1 pr-1 text-xs font-semibold text-[#141E19] focus:outline-none"
                  >
                    <option value="ALL">{m.competitions.allCountriesOption}</option>
                    {sortedCountriesForFilter.map((cItem) => {
                      const cnt = orgCountByCountry[cItem.code] || 0;
                      return (
                        <option key={cItem.code} value={cItem.code}>
                          {cItem.names[lang] || cItem.names.en} ({cItem.code})
                          {cnt > 0 ? ` · ${cnt}` : ''}
                        </option>
                      );
                    })}
                  </select>
                </div>
              )}

              <RegionFilterBar
                countryCode={waterCountryFilter !== 'ALL' ? waterCountryFilter : activeCountryCode}
                enabledCountryCodes={enabledCountries.map((c) => c.code)}
                regionFilter={waterRegionFilter}
                onChangeRegionFilter={setWaterRegionFilter}
                myRegion={myRegion}
                onChangeMyRegion={onChangeMyRegion}
                isSr={lang === 'sr'}
              />

              <div className="inline-flex items-center gap-1.5 rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-2.5 max-w-full sm:max-w-[300px]">
                <Building2 className="h-4 w-4 text-[#134E3A] shrink-0" aria-hidden="true" />
                <select
                  aria-label={orgFilterLabels.ariaLabel}
                  value={waterOrgFilter}
                  onChange={(e) => {
                    const nextKey = e.target.value;
                    setWaterOrgFilter(nextKey);
                    if (nextKey !== 'ALL' && waterCountryFilter === 'ALL') {
                      const chosen = registeredOrgOptions.find((o) => o.key === nextKey);
                      if (chosen) setWaterCountryFilter(chosen.countryCode);
                    }
                  }}
                  className="min-h-[40px] w-full truncate bg-transparent py-1 pr-1 text-xs font-semibold text-[#141E19] focus:outline-none"
                >
                  <option value="ALL">
                    {waterOrgDropdownData.filtered.length === 0 && waterCountryFilter !== 'ALL'
                      ? orgFilterLabels.noOrgsInCountry
                      : `${orgFilterLabels.allOrgs} (${waterOrgDropdownData.filtered.length})`}
                  </option>
                  {waterCountryFilter === 'ALL'
                    ? waterOrgDropdownData.groups.map((grp) => (
                        <optgroup
                          key={grp.countryCode}
                          label={`${grp.countryName} (${grp.countryCode})`}
                        >
                          {grp.items.map((org) => {
                            const kindLbl =
                              org.kind === 'fed'
                                ? orgFilterLabels.kindFed
                                : org.kind === 'assoc'
                                  ? orgFilterLabels.kindAssoc
                                  : orgFilterLabels.kindComm;
                            return (
                              <option key={org.key} value={org.key}>
                                {org.name}
                                {org.city ? ` — ${org.city}` : ''} [{kindLbl}]
                              </option>
                            );
                          })}
                        </optgroup>
                      ))
                    : waterOrgDropdownData.filtered.map((org) => {
                        const kindLbl =
                          org.kind === 'fed'
                            ? orgFilterLabels.kindFed
                            : org.kind === 'assoc'
                              ? orgFilterLabels.kindAssoc
                              : orgFilterLabels.kindComm;
                        return (
                          <option key={org.key} value={org.key}>
                            {org.name}
                            {org.city ? ` — ${org.city}` : ''} [{kindLbl}]
                          </option>
                        );
                      })}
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

          {/* Quick Amenity & Regime Filter Strip for Commercial Waters */}
          <section className="rounded-2xl border border-[#DDE3DA] bg-white px-4 py-3 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#5C6B63]">
                {lang === 'sr'
                  ? 'Brzi filteri sadržaja i usluga na vodi:'
                  : 'Quick filter by lake amenities:'}
              </span>
              {(waterAmenityFilters.length > 0 || waterRegimeFilter !== 'sve') && (
                <button
                  type="button"
                  onClick={() => {
                    setWaterAmenityFilters([]);
                    setWaterRegimeFilter('sve');
                  }}
                  className="text-[11px] font-bold text-[#991B1B] hover:underline cursor-pointer"
                >
                  {lang === 'sr' ? 'Poništi filtere sadržaja' : 'Clear amenity filters'}
                </button>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  'smestaj',
                  'restoran',
                  'camac',
                  'iznajmljivanje_opreme',
                  'prodaja_mamaca',
                  'saveti_domacina',
                  'nocno_pecanje',
                  'parking_pozicija',
                  'toalet_tus',
                  'struja_pozicija',
                  'kamp_rostilj',
                  'za_porodice',
                ] as CommercialWaterAmenity[]
              ).map((key) => {
                const active = waterAmenityFilters.includes(key);
                const lbl = waterAmenityLabelMap.get(key) || key;
                return (
                  <button
                    key={`flt-${key}`}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleWaterFilterAmenity(key)}
                    className={`inline-flex min-h-[32px] items-center gap-1 rounded-lg border px-2.5 text-[11px] font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'border-[#134E3A] bg-[#134E3A] text-white'
                        : 'border-[#DDE3DA] bg-[#F7F8F5] text-[#36443D] hover:border-[#134E3A]'
                    }`}
                  >
                    {active && <Check className="h-3 w-3" aria-hidden="true" />}
                    <span>{lbl}</span>
                  </button>
                );
              })}

              <select
                aria-label={lang === 'sr' ? 'Filter režima vode' : 'Filter fishing regime'}
                value={waterRegimeFilter}
                onChange={(e) => setWaterRegimeFilter(e.target.value as 'sve' | CommercialWaterRegime)}
                className="min-h-[32px] rounded-lg border border-[#DDE3DA] bg-[#F7F8F5] px-2.5 text-[11px] font-semibold text-[#141E19]"
              >
                <option value="sve">{lang === 'sr' ? 'Svi režimi (C&R / otkup)' : 'All regimes'}</option>
                <option value="uhvati_i_pusti">{waterRegimeLabel('uhvati_i_pusti')}</option>
                <option value="otkup_nosenje">{waterRegimeLabel('otkup_nosenje')}</option>
                <option value="kombinovano">{waterRegimeLabel('kombinovano')}</option>
              </select>
            </div>
          </section>

          {/* Waters Grid */}
          {filteredWaters.length === 0 ? (
            <section className="rounded-2xl border border-dashed border-[#DDE3DA] bg-white p-10 text-center">
              <Waves className="mx-auto h-10 w-10 text-[#8B9B92]" aria-hidden="true" />
              <h2 className="mt-3 font-display text-lg font-bold text-[#141E19]">
                {m.competitions.emptyWaters}
              </h2>
              <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                {(waterCountryFilter !== 'ALL' ||
                  waterRegionFilter !== 'ALL' ||
                  waterOrgFilter !== 'ALL' ||
                  waterAmenityFilters.length > 0 ||
                  waterRegimeFilter !== 'sve' ||
                  waterSearch.trim()) && (
                  <button
                    type="button"
                    onClick={() => {
                      setWaterCountryFilter('ALL');
                      setWaterRegionFilter('ALL');
                      setWaterOrgFilter('ALL');
                      setWaterAmenityFilters([]);
                      setWaterRegimeFilter('sve');
                      setWaterSearch('');
                    }}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-4 py-2 text-sm font-semibold text-[#141E19] hover:bg-[#EEF2EC]"
                  >
                    {orgFilterLabels.resetFilter}
                  </button>
                )}
                {canPublishWater && !showWaterForm && (
                  <button
                    type="button"
                    onClick={() => {
                      resetWaterForm();
                      setShowWaterForm(true);
                    }}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#134E3A] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0F3F2F]"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    {m.competitions.newWaterBtn}
                  </button>
                )}
              </div>
            </section>
          ) : (
            <section className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {filteredWaters.map((w) => {
                const isOwner = Boolean(
                  (currentUserId && w.ownerId === currentUserId) ||
                    (!currentUserId && w.ownerId === 'local')
                );
                const canManage = isOwner || isAdmin;
                const isPromoted = isWaterPromoActive(w);
                const isFocused = focusedWaterId === w.id;
                const telHref = `tel:${w.phone.replace(/[^+\d]/g, '')}`;
                const countryDisplay =
                  getLocalizedCountryName(w.countryCode, lang) ||
                  w.countryName ||
                  getLocalizedCountryName('RS', lang);

                return (
                  <article
                    key={w.id}
                    id={`water-card-${w.id}`}
                    className={`flex flex-col overflow-hidden rounded-2xl border bg-white shadow-xs transition-all ${
                      isFocused
                        ? 'border-[#D97706] ring-2 ring-[#F59E0B] shadow-md'
                        : isPromoted
                          ? 'border-[#134E3A]/35'
                          : w.isActive
                            ? 'border-[#DDE3DA]'
                            : 'border-[#D97706]/50 opacity-85'
                    }`}
                  >
                    {isPromoted && (
                      <div className="flex items-center justify-between gap-2 border-b border-[#FDE68A] bg-[#FFFBEB] px-3.5 py-1.5 text-[11px]">
                        <span className="inline-flex items-center gap-1.5 font-semibold text-[#92400E] truncate">
                          <Crown className="h-3.5 w-3.5 shrink-0 text-[#D97706]" aria-hidden="true" />
                          <span className="truncate">
                            {lang === 'sr'
                              ? 'Odmor za dušu · Preporučena voda'
                              : 'Soul Retreat · Featured water'}
                            {w.promoBannerTagline ? ` — ${w.promoBannerTagline}` : ''}
                          </span>
                        </span>
                      </div>
                    )}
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

                      {/* Quick Fishing Specs Strip */}
                      {(w.fishingRegime || w.pegCount || w.maxRods || w.lakeRecord || w.reservationRequired) && (
                        <div className="flex flex-wrap gap-1.5 text-[11px] font-semibold">
                          {w.fishingRegime && (
                            <span className="rounded-lg border border-[#134E3A]/25 bg-[#EEF2EC] px-2 py-0.5 text-[#134E3A]">
                              {waterRegimeLabel(w.fishingRegime)}
                            </span>
                          )}
                          {typeof w.pegCount === 'number' && (
                            <span className="rounded-lg border border-[#DDE3DA] bg-[#F7F8F5] px-2 py-0.5 text-[#36443D] tabular-nums">
                              {w.pegCount} {lang === 'sr' ? 'pozicija' : 'pegs'}
                            </span>
                          )}
                          {typeof w.maxRods === 'number' && (
                            <span className="rounded-lg border border-[#DDE3DA] bg-[#F7F8F5] px-2 py-0.5 text-[#36443D] tabular-nums">
                              {lang === 'sr' ? `Maks. ${w.maxRods} štapa` : `Max ${w.maxRods} rods`}
                            </span>
                          )}
                          {w.lakeRecord && (
                            <span className="inline-flex items-center gap-1 rounded-lg border border-[#B45309]/30 bg-[#FFFBEB] px-2 py-0.5 text-[#92400E]">
                              <Trophy className="h-3 w-3" aria-hidden="true" />
                              {w.lakeRecord}
                            </span>
                          )}
                          {w.reservationRequired && (
                            <span className="rounded-lg border border-[#0284C7]/30 bg-[#F0F9FF] px-2 py-0.5 text-[#0369A1]">
                              {lang === 'sr' ? 'Obavezna rezervacija' : 'Reservation required'}
                            </span>
                          )}
                        </div>
                      )}

                      {/* Amenities Badges */}
                      {Array.isArray(w.amenities) && w.amenities.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {w.amenities.map((am) => (
                            <span
                              key={`${w.id}-am-${am}`}
                              className="inline-flex items-center gap-1 rounded-md border border-[#16A34A]/25 bg-[#ECFDF5] px-2 py-0.5 text-[11px] font-semibold text-[#166534]"
                            >
                              <Check className="h-3 w-3 text-[#16A34A]" aria-hidden="true" />
                              {waterAmenityLabelMap.get(am) || am}
                            </span>
                          ))}
                        </div>
                      )}

                      <div className="rounded-xl border border-[#EEF2EC] bg-[#F7F8F5] p-3 text-xs space-y-1.5">
                        <p className="text-[#141E19]">
                          <strong className="text-[#134E3A]">{m.competitions.speciesLabel}:</strong>{' '}
                          {w.fishSpecies}
                        </p>
                        <p className="whitespace-pre-line text-[#36443D]">{w.rulesAndConditions}</p>
                        {w.mandatoryGear && (
                          <p className="text-[#36443D]">
                            <strong className="text-[#141E19]">
                              {lang === 'sr' ? 'Obavezna oprema:' : 'Mandatory gear:'}
                            </strong>{' '}
                            {w.mandatoryGear}
                          </p>
                        )}
                        {w.facilities && (
                          <p className="text-[#5C6B63]">
                            <strong>{m.competitions.facilitiesLabel}:</strong> {w.facilities}
                          </p>
                        )}
                      </div>

                      {w.hostTips && (
                        <div className="rounded-xl border border-[#B45309]/25 bg-[#FFFBEB] px-3 py-2.5 text-xs text-[#78350F] space-y-0.5">
                          <p className="flex items-center gap-1.5 font-bold text-[#92400E]">
                            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                            {lang === 'sr' ? 'Savet domaćina vode' : 'Host Fishing Tip'}
                          </p>
                          <p className="whitespace-pre-line leading-relaxed">{w.hostTips}</p>
                        </div>
                      )}

                      {(() => {
                        const waterApprovedCams = waterCameras.filter(
                          (cam) =>
                            cam.approvalStatus === 'approved' &&
                            cam.isPublic !== false &&
                            (cam.waterId === w.id ||
                              cam.waterName.trim().toLowerCase() === w.name.trim().toLowerCase())
                        );
                        if (waterApprovedCams.length === 0 && !(canManage && onSubmitWaterCamera)) {
                          return null;
                        }
                        return (
                          <div className="flex flex-wrap items-center gap-1.5">
                            {waterApprovedCams.map((cam) => (
                              <button
                                key={cam.id}
                                type="button"
                                onClick={() =>
                                  setActiveCameraViewer({ kind: 'public', camera: cam })
                                }
                                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-[#0284C7] px-3 text-xs font-semibold text-white hover:bg-[#0369A1]"
                              >
                                <Video className="h-3.5 w-3.5" aria-hidden="true" />
                                {waterApprovedCams.length > 1
                                  ? `${lang === 'sr' ? 'Uživo' : 'Live'}: ${cam.cameraLabel}`
                                  : lang === 'sr'
                                    ? 'Kamera uživo'
                                    : 'Live Camera'}
                              </button>
                            ))}
                            {canManage && onSubmitWaterCamera && (
                              <button
                                type="button"
                                onClick={() => {
                                  setCamModalWater(w);
                                  setRevirCamLabel('');
                                  setRevirCamUrl('');
                                  setRevirCamMode('youtube_live');
                                  setRevirCamDesc('');
                                  setRevirCamDecl(false);
                                  setRevirCamError(null);
                                }}
                                className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-[#BAE6FD] bg-[#F0F9FF] px-2.5 text-[11px] font-semibold text-[#0369A1] hover:bg-[#E0F2FE]"
                              >
                                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                                {lang === 'sr' ? 'Dodaj kameru revira' : 'Add Water Camera'}
                              </button>
                            )}
                          </div>
                        );
                      })()}

                      {/* Reviews, Private Host Feedback & Report Actions */}
                      {(() => {
                        const wReviews = waterReviewsByWater[w.id] || [];
                        const avgScore =
                          wReviews.length > 0
                            ? (
                                wReviews.reduce((acc, r) => acc + r.rating, 0) / wReviews.length
                              ).toFixed(1)
                            : null;
                        return (
                          <div className="flex flex-wrap items-center gap-1.5 pt-1">
                            {onSaveWaterReview && (
                              <button
                                type="button"
                                onClick={() => {
                                  if (onLoadWaterReviews) void onLoadWaterReviews(w.id);
                                  setReviewsModalState({ water: w, tab: 'public' });
                                }}
                                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-[#F59E0B]/40 bg-[#FFFBEB] px-2.5 text-[11px] font-bold text-[#92400E] hover:bg-[#FEF3C7]"
                              >
                                <Star className="h-3.5 w-3.5 fill-[#F59E0B] text-[#D97706]" aria-hidden="true" />
                                {avgScore
                                  ? `${avgScore} (${wReviews.length})`
                                  : lang === 'sr'
                                    ? 'Utisci i ocene'
                                    : 'Reviews'}
                              </button>
                            )}
                            {onSendWaterPrivateFeedback && (
                              <button
                                type="button"
                                onClick={() => {
                                  if (onLoadWaterReviews) void onLoadWaterReviews(w.id);
                                  setReviewsModalState({ water: w, tab: 'private' });
                                }}
                                className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-[#BAE6FD] bg-[#F0F9FF] px-2.5 text-[11px] font-bold text-[#0369A1] hover:bg-[#E0F2FE]"
                                title={
                                  lang === 'sr'
                                    ? 'Vidi isključivo podnosilac oglasa'
                                    : 'Visible only to lake listing owner'
                                }
                              >
                                <Lock className="h-3 w-3" aria-hidden="true" />
                                {lang === 'sr' ? 'Privatno domaćinu' : 'Private to host'}
                              </button>
                            )}
                            {!isOwner && w.ownerId !== 'local' && onReportCommercialWater && (
                              <button
                                type="button"
                                onClick={() => setReportModalWater(w)}
                                className="ml-auto inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-[#DDE3DA] bg-white px-2 text-[11px] font-semibold text-[#5C6B63] hover:border-[#FCA5A5] hover:text-[#991B1B]"
                                title={lang === 'sr' ? 'Prijavi sporan oglas' : 'Report listing'}
                              >
                                <Flag className="h-3 w-3" aria-hidden="true" />
                                {lang === 'sr' ? 'Prijavi' : 'Report'}
                              </button>
                            )}
                          </div>
                        );
                      })()}

                      {canManage && (onRequestWaterPromo || (isAdmin && onSetWaterPromo)) && (
                        <div className="flex items-center justify-between gap-2 rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 py-2 text-[11px]">
                          <div className="min-w-0">
                            <p className="font-semibold text-[#141E19] truncate">
                              {isPromoted
                                ? lang === 'sr'
                                  ? `Promocija u Malim oglasima aktivna${w.promoBannerExpiresAtIso ? ` do ${formatPromoExpiry(w.promoBannerExpiresAtIso, lang)}` : ''}`
                                  : `Classifieds promo active${w.promoBannerExpiresAtIso ? ` until ${formatPromoExpiry(w.promoBannerExpiresAtIso, lang)}` : ''}`
                                : w.promoBannerRequested
                                  ? lang === 'sr'
                                    ? 'Zahtev za promociju na čekanju'
                                    : 'Promo request pending'
                                  : lang === 'sr'
                                    ? 'Diskretna promocija u Malim oglasima'
                                    : 'Discreet promo in Classifieds'}
                            </p>
                            {(isPromoted || (w.promoBannerClicks || 0) > 0) && (
                              <p className="text-[11px] text-[#5C6B63] tabular-nums">
                                {lang === 'sr'
                                  ? `Klikovi iz trake „Odmor za dušu“: ${w.promoBannerClicks || 0}`
                                  : `Clicks from Classifieds strip: ${w.promoBannerClicks || 0}`}
                              </p>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => setPromoModalWater(w)}
                            className="inline-flex min-h-[34px] shrink-0 items-center gap-1 rounded-lg border border-[#134E3A]/30 bg-white px-2.5 text-[11px] font-semibold text-[#134E3A] hover:bg-[#EEF2EC]"
                          >
                            <Megaphone className="h-3.5 w-3.5" aria-hidden="true" />
                            {isAdmin
                              ? lang === 'sr'
                                ? 'Podesi'
                                : 'Manage'
                              : isPromoted
                                ? lang === 'sr'
                                  ? 'Detalji'
                                  : 'Details'
                                : lang === 'sr'
                                  ? 'Promoviši'
                                  : 'Promote'}
                          </button>
                        </div>
                      )}

                      <div className="mt-auto flex flex-wrap items-center gap-2 border-t border-[#DDE3DA] pt-3">
                        {onCreateWaterReservation && (
                          <button
                            type="button"
                            onClick={() => setReservationModalWater(w)}
                            className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#134E3A] px-3 py-2 text-xs font-semibold text-white hover:bg-[#0F3F2F]"
                          >
                            <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                            {lang === 'sr' ? 'Rezerviši poziciju' : 'Book Peg'}
                          </button>
                        )}
                        <a
                          href={telHref}
                          className={`inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold tabular-nums ${
                            onCreateWaterReservation
                              ? 'border border-[#134E3A]/35 bg-[#EEF2EC] text-[#134E3A] hover:bg-[#E2EAE0]'
                              : 'flex-1 bg-[#134E3A] text-white hover:bg-[#0F3F2F]'
                          }`}
                        >
                          <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                          {w.phone}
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
              (modalComp.liveStatus === undefined ||
                modalComp.liveStatus === 'scheduled' ||
                modalComp.liveStatus === 'live' ||
                modalComp.liveStatus === 'weighing') &&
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
              (modalComp.liveStatus === undefined ||
                modalComp.liveStatus === 'scheduled' ||
                modalComp.liveStatus === 'live' ||
                modalComp.liveStatus === 'weighing') &&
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
              demoReferees={demoReferees}
              memberCandidates={memberCandidates}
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
              onClaimRefereeCode={onClaimCompetitionRefereeCode}
              isSignedIn={isSignedIn}
            />
          );
        })()}

      {/* Quick Add Revir Live Camera Modal */}
      {camModalWater && onSubmitWaterCamera && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-xs sm:items-center sm:p-4"
          onClick={() => setCamModalWater(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-white p-5 sm:rounded-3xl sm:p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-[#DDE3DA] pb-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#0284C7]">
                  {lang === 'sr' ? 'Kamera uživo sa revira' : 'Water Live Camera'}
                </p>
                <h2 className="mt-0.5 font-display text-lg font-bold text-[#141E19]">
                  {camModalWater.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setCamModalWater(null)}
                className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl text-[#5C6B63] hover:bg-[#F7F8F5]"
                aria-label={ui.closeBtn}
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setRevirCamError(null);
                const cleanUrl = sanitizeCameraUrl(revirCamUrl, false);
                if (!revirCamLabel.trim() || !cleanUrl) {
                  setRevirCamError(
                    lang === 'sr'
                      ? 'Unesite naziv kamere i ispravan javni HTTPS link (YouTube Live, HLS .m3u8, slika ili web portal).'
                      : 'Enter camera label and a valid public HTTPS link.'
                  );
                  return;
                }
                if (!revirCamDecl) {
                  setRevirCamError(
                    lang === 'sr'
                      ? 'Potvrdite izjavu da kamera snima javnu vodenu površinu bez ugrožavanja privatnosti.'
                      : 'Please confirm the public water view declaration.'
                  );
                  return;
                }
                setSavingRevirCam(true);
                try {
                  await onSubmitWaterCamera({
                    waterId: camModalWater.id,
                    waterName: camModalWater.name,
                    countryCode: camModalWater.countryCode || 'RS',
                    city: camModalWater.city || undefined,
                    cameraLabel: revirCamLabel.trim().slice(0, 100),
                    streamMode: revirCamMode,
                    streamUrl: cleanUrl,
                    notes: revirCamDesc.trim().slice(0, 260) || undefined,
                    lat: camModalWater.lat,
                    lng: camModalWater.lng,
                    publicViewDeclarationAccepted: true,
                    legalDisclaimerVersion: 'v1.0',
                  });
                  setCamModalWater(null);
                } finally {
                  setSavingRevirCam(false);
                }
              }}
              className="space-y-3"
            >
              <div>
                <label className="block text-xs font-semibold text-[#47554E]">
                  {lang === 'sr' ? 'Pozicija / naziv kamere *' : 'Camera Position / Label *'}
                </label>
                <input
                  type="text"
                  required
                  maxLength={100}
                  value={revirCamLabel}
                  onChange={(e) => setRevirCamLabel(e.target.value)}
                  placeholder={lang === 'sr' ? 'npr. Sektor A — Glavni ponton' : 'e.g. Sector A — Main Dock'}
                  className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-sm text-[#141E19]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#47554E]">
                  {lang === 'sr' ? 'Javni HTTPS link prenosa *' : 'Public HTTPS Stream URL *'}
                </label>
                <input
                  type="url"
                  required
                  maxLength={600}
                  value={revirCamUrl}
                  onChange={(e) => {
                    setRevirCamUrl(e.target.value);
                    const detected = detectPublicStreamMode(e.target.value);
                    if (detected) setRevirCamMode(detected);
                  }}
                  placeholder="https://youtube.com/live/... ili https://.../stream.m3u8"
                  className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-sm text-[#141E19]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#47554E]">
                  {lang === 'sr' ? 'Tip prenosa' : 'Stream Type'}
                </label>
                <select
                  value={revirCamMode}
                  onChange={(e) => setRevirCamMode(e.target.value as PublicCameraStreamMode)}
                  className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-sm text-[#141E19]"
                >
                  <option value="youtube_live">YouTube Live</option>
                  <option value="hls_stream">HLS Live (.m3u8)</option>
                  <option value="snapshot_image">
                    {lang === 'sr' ? 'Slika kamere (auto-osvežavanje)' : 'Live Snapshot Image'}
                  </option>
                  <option value="web_embed">
                    {lang === 'sr' ? 'Web portal kamere (HTTPS)' : 'Web Camera Portal (HTTPS)'}
                  </option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#47554E]">
                  {lang === 'sr' ? 'Kratak opis (opciono)' : 'Short Description (optional)'}
                </label>
                <input
                  type="text"
                  maxLength={260}
                  value={revirCamDesc}
                  onChange={(e) => setRevirCamDesc(e.target.value)}
                  placeholder={lang === 'sr' ? 'Pogled na vodostaj, vetar i zauzetost pozicija' : 'View of water level & pegs'}
                  className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-sm text-[#141E19]"
                />
              </div>

              <label className="flex items-start gap-2.5 rounded-xl border border-amber-300 bg-amber-50/90 p-3 text-xs text-[#141E19] cursor-pointer">
                <input
                  type="checkbox"
                  checked={revirCamDecl}
                  onChange={(e) => setRevirCamDecl(e.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-[#134E3A]"
                />
                <span className="leading-relaxed">
                  <strong className="text-amber-900">
                    {lang === 'sr'
                      ? 'Pravna izjava i odricanje odgovornosti (v1.0): '
                      : 'Legal Liability Waiver (v1.0): '}
                  </strong>
                  {lang === 'sr'
                    ? 'Pod punom materijalnom, krivičnom i prekršajnom odgovornošću potvrđujem da je naša organizacija ovlašćena za objavu ovog javnog video prenosa, da kamera snima isključivo javnu vodenu površinu revira u skladu sa zakonom o zaštiti podataka (ZZPL/GDPR) bez ugrožavanja privatnosti trećih lica i bez privatnih šifri. EuroFishHub i vlasnik/administrator platforme ne vrše snimanje, ne čuvaju video zapise i u potpunosti su oslobođeni svake odgovornosti za zakonitost, sadržaj i posledice ovog prenosa.'
                    : 'Under full legal liability, I confirm that our organization is authorized to publish this public water camera stream in full compliance with privacy laws (GDPR) without recording private property or credentials. EuroFishHub and the platform owner do not record or host streams and are fully released from all legal liability.'}
                </span>
              </label>

              {revirCamError && (
                <p className="rounded-xl bg-[#FEF2F2] px-3 py-2 text-xs font-medium text-[#991B1B]">
                  {revirCamError}
                </p>
              )}

              <button
                type="submit"
                disabled={savingRevirCam}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#0284C7] px-4 text-xs font-bold text-white hover:bg-[#0369A1] disabled:opacity-60"
              >
                <Video className="h-4 w-4" aria-hidden="true" />
                {savingRevirCam
                  ? lang === 'sr'
                    ? 'Slanje...'
                    : 'Submitting...'
                  : lang === 'sr'
                    ? 'Pošalji kameru na odobrenje'
                    : 'Submit Camera for Approval'}
              </button>
            </form>
          </div>
        </div>
      )}

      <LiveCameraViewerModal
        item={activeCameraViewer}
        onClose={() => setActiveCameraViewer(null)}
      />

      {onCreateWaterReservation && (
        <WaterReservationModal
          water={reservationModalWater}
          lang={lang}
          isSignedIn={isSignedIn}
          onSignIn={onSignIn}
          onClose={() => setReservationModalWater(null)}
          onSubmit={onCreateWaterReservation}
        />
      )}

      {onSaveWaterReview && onDeleteWaterReview && onSendWaterPrivateFeedback && (
        <WaterReviewsAndFeedbackModal
          water={reviewsModalState?.water || null}
          initialTab={reviewsModalState?.tab || 'public'}
          lang={lang}
          currentUserId={currentUserId}
          isSignedIn={isSignedIn}
          isAdmin={isAdmin}
          reviews={reviewsModalState ? waterReviewsByWater[reviewsModalState.water.id] || [] : []}
          mySentFeedbackForWater={
            reviewsModalState
              ? waterPrivateFeedback.filter(
                  (f) =>
                    f.waterId === reviewsModalState.water.id &&
                    currentUserId &&
                    f.senderId === currentUserId
                )
              : []
          }
          onSignIn={onSignIn}
          onClose={() => setReviewsModalState(null)}
          onSaveReview={onSaveWaterReview}
          onDeleteReview={onDeleteWaterReview}
          onSendPrivateFeedback={onSendWaterPrivateFeedback}
        />
      )}

      {onReportCommercialWater && (
        <WaterReportModal
          water={reportModalWater}
          lang={lang}
          onClose={() => setReportModalWater(null)}
          onSubmit={onReportCommercialWater}
        />
      )}

      {(onRequestWaterPromo || (isAdmin && onSetWaterPromo)) && (
        <WaterPromoRequestModal
          water={promoModalWater}
          lang={lang}
          isAdmin={isAdmin}
          onClose={() => setPromoModalWater(null)}
          onRequestPromo={
            onRequestWaterPromo ||
            (async () => {
              /* admin-only fallback */
            })
          }
          onAdminSetPromo={isAdmin ? onSetWaterPromo : undefined}
        />
      )}

      {/* Post-submission 100% Free Confirmation + Voluntary Site Donation Modal */}
      {compDonationModalOpen && compDonationPrompt && (onOpenSiteDonations || onDonateCompetition) && (() => {
        const modalCc = (compDonationPrompt.countryCode || activeCountryCode || 'RS').toUpperCase();
        const isSerbiaModal = modalCc === 'RS' || modalCc === 'ALL';
        return (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
            onClick={() => setCompDonationModalOpen(false)}
          >
            <div
              className="w-full max-w-md rounded-2xl border border-[#DDE3DA] bg-white p-5 sm:p-6 shadow-2xl space-y-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#ECFDF5] text-[#134E3A]">
                    <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#134E3A]">
                      {lang === 'sr' ? 'Potpuno besplatna objava' : '100% Free Publishing'}
                    </p>
                    <h3 className="font-display text-base font-bold text-[#141E19]">
                      {lang === 'sr'
                        ? 'Takmičenje je poslato na proveru'
                        : 'Competition submitted for review'}
                    </h3>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setCompDonationModalOpen(false)}
                  aria-label={lang === 'sr' ? 'Zatvori' : 'Close'}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#DDE3DA] text-[#5C6B63] hover:bg-[#F7F8F5]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div className="rounded-xl border border-[#134E3A]/20 bg-[#F7F8F5] p-3.5 text-xs leading-relaxed text-[#33413A] space-y-1.5">
                <p>
                  <strong>„{compDonationPrompt.title}“</strong>{' '}
                  {lang === 'sr'
                    ? 'je uspešno primljeno. AI Agent i Admin proveravaju samo da li je oglas u skladu sa propisima pre javnog prikaza.'
                    : 'has been received. AI Agent and Admin only check compliance with platform rules before public display.'}
                </p>
                <p className="text-[#134E3A] font-semibold">
                  {lang === 'sr'
                    ? 'Objava svih takmičenja u Srbiji i EU je 100% besplatna — bez skrivenih troškova.'
                    : 'Publishing competitions is 100% free — no hidden fees.'}
                </p>
              </div>

              <div className="rounded-xl border border-rose-200 bg-rose-50/70 p-3.5 text-xs leading-relaxed text-[#33413A] space-y-1.5">
                <div className="flex items-center gap-1.5 font-bold text-rose-900">
                  <Heart className="h-3.5 w-3.5 text-rose-600 shrink-0" aria-hidden="true" />
                  <span>
                    {lang === 'sr'
                      ? 'Podrži razvoj sajta dobrovoljnom donacijom (nije obavezno)'
                      : 'Support EuroFishHub with a voluntary donation (optional)'}
                  </span>
                </div>
                <p>
                  {isSerbiaModal
                    ? 'Ako želiš da pomogneš održavanje servera i besplatnih alata za ribolovce, jednim klikom otvaraš prozor Donacije sa dinarskim računom i NBS IPS QR kodom. Podržavaoci sajta mogu dobiti i počasni bedž „Prijatelj sajta“.'
                    : 'If you would like to help keep competition listings and angler tools free, you can leave a voluntary donation of your choice. Supporters may also receive the honorary Site Friend badge.'}
                </p>
              </div>

              <div className="flex flex-col gap-2 sm:flex-row">
                <button
                  type="button"
                  disabled={compDonationBusy}
                  onClick={async () => {
                    setCompDonationModalOpen(false);
                    if (isSerbiaModal && onOpenSiteDonations) {
                      onOpenSiteDonations(
                        `Dobrovoljna podrška sajtu nakon besplatne objave takmičenja „${compDonationPrompt.title}“ (RSD / NBS IPS QR).`
                      );
                      return;
                    }
                    if (!onDonateCompetition) return;
                    setCompDonationBusy(true);
                    try {
                      const matchedComp = competitions.find(
                        (c) => c.title === compDonationPrompt.title
                      );
                      const res = await onDonateCompetition({
                        competitionId: matchedComp?.id,
                        competitionTitle: compDonationPrompt.title,
                        countryCode: modalCc,
                      });
                      if (!res.ok && res.message) {
                        setCompDonationMsg(res.message);
                      }
                    } finally {
                      setCompDonationBusy(false);
                    }
                  }}
                  className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#134E3A] px-4 text-xs font-bold text-white hover:bg-[#0F3F2F] disabled:opacity-60"
                >
                  <Heart className="h-4 w-4 text-rose-300" aria-hidden="true" />
                  <span>
                    {isSerbiaModal
                      ? 'Podrži sajt donacijom (RSD / IPS QR)'
                      : lang === 'sr'
                        ? 'Podrži sajt donacijom'
                        : 'Support with a donation'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setCompDonationModalOpen(false)}
                  className="inline-flex min-h-[42px] items-center justify-center rounded-xl border border-[#DDE3DA] bg-white px-4 text-xs font-semibold text-[#47554E] hover:bg-[#F7F8F5]"
                >
                  {lang === 'sr' ? 'Nastavi bez donacije' : 'Continue without donating'}
                </button>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
};
