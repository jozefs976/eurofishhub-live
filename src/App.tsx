import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  CloudLightning,
  Compass,
  FileCheck2,
  Fish,
  LogIn,
  LogOut,
  Map as MapIcon,
  MessageSquare,
  Moon,
  Plus,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Store,
  Tag,
  Trophy,
  Users,
  Waves,
  WifiOff,
} from 'lucide-react';
import {
  createUserWithEmailAndPassword,
  isSignInWithEmailLink,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  sendSignInLinkToEmail,
  signInWithEmailAndPassword,
  signInWithEmailLink,
  signInWithPopup,
  signOut,
  updateProfile,
  User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  deleteField,
  doc,
  getDoc,
  getDocs,
  increment,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  auth,
  db,
  facebookProvider,
  googleProvider,
  handleFirestoreError,
  OperationType,
  SUPER_ADMIN_EMAIL,
} from './firebase';
import { getLocalizedChecklistLabels } from './data/mapPoisAndKnots';
import { DEFAULT_RIVER_STATIONS } from './data/riverStations';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import { isValidLangCode, useI18n } from './i18n/I18nContext';
import { getPhaseBText } from './i18n/phaseBTranslations';
import { LANGUAGES } from './i18n/translations';
import {
  buildCustomEuropeanStation,
  EuropeanLocationResult,
  fetchEuropeanHydroStations,
  fetchLiveRiverDischarge,
  fetchRhmzSerbiaStations,
  inferEuropeRegion,
} from './services/europeanRiversService';
import { fetchLiveWeather } from './services/weatherService';
import {
  ActiveTab,
  AdminRoleEntry,
  AiAssistantSection,
  AiModerationCategory,
  AiModerationLog,
  AppSiteSettings,
  ApprovalStatus,
  AssociationInviteCode,
  AssociationMemberCategory,
  AssociationMemberInfo,
  AssociationPost,
  AssociationRosterEntry,
  BoatRampSurface,
  CatchEntry,
  ChecklistItem,
  ClassifiedAd,
  ClassifiedAdCategory,
  ClassifiedAdReport,
  ClassifiedAdReportReason,
  ClassifiedAdType,
  ClassifiedCurrency,
  ClassifiedMessage,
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
  CompetitionListingTier,
  CompetitionLiveStatus,
  CompetitionLiveUpdate,
  CompetitionLiveUpdateKind,
  CompetitionOfficialReport,
  CompetitionPegAssignment,
  CompetitionPodiumEntry,
  CompetitionReferee,
  CompetitionRegistration,
  CompetitionReport,
  CompetitionReportPhoto,
  CompetitionReportReason,
  CompetitionScope,
  DelegatePermission,
  EntityDelegate,
  ExpenseCategory,
  ExpenseItem,
  FeedingLog,
  FishingAssociation,
  FishingCompetition,
  FishingLicense,
  FishingSession,
  FishingSpot,
  ForumAdminStatus,
  ForumPost,
  ForumReply,
  ForumRoom,
  GearItem,
  LanguageCode,
  LeagueStandingEntry,
  MapBoatRamp,
  NationalFederation,
  NotificationPrefs,
  OrgBookRecord,
  PoachingIncidentType,
  PoachingReport,
  PrognozaSubTab,
  PublicPoachingPin,
  RestrictedZone,
  RiverReport,
  RiverStation,
  ShopAdReport,
  ShopAdReportReason,
  ShopMessage,
  SonarTerrain,
  SosAlert,
  SosReason,
  SponsorBanner,
  SponsorBannerPlacement,
  SpotCategory,
  TackleShop,
  UserMembership,
  WardenDirectoryEntry,
  WardenMessage,
  WardenPatrolLog,
  WardenPatrolStatus,
  WardenPatrolTimeOfDay,
  WardenProfile,
  WardenReport,
  WardenViolationType,
  WaterPresenceEntry,
  WeatherSnapshot,
} from './types/fishing';
import { DEFAULT_COUNTRY_FOR_LANG, haversineDistanceKm } from './utils/geo';
import { findNearestShops } from './utils/geoAndSonar';
import {
  deleteCatchMedia,
  getAllCatchMedia,
  LocalCatchMedia,
  saveCatchMedia,
} from './utils/mediaStore';
import { calculateMoonPhase, getFishingRecommendations } from './utils/moonAndFishing';
import {
  evaluateRegionalWaterAlerts,
  evaluateWeatherAlerts,
} from './utils/weatherAndWaterAlerts';
import { AddCatchSheet } from './components/AddCatchSheet';
import { AdminModerationModal } from './components/AdminModerationModal';
import { AssociationsView } from './components/AssociationsView';
import { AuthModal, MAGIC_LINK_EMAIL_STORAGE_KEY } from './components/AuthModal';
import { CatchLogView } from './components/CatchLogView';
import { ClassifiedsView } from './components/ClassifiedsView';
import {
  CompetitionsAndWatersView,
  CompetitionsSubTab,
} from './components/CompetitionsAndWatersView';
import { ConditionsView } from './components/ConditionsView';
import { FieldModeOverlay } from './components/FieldModeOverlay';
import { SosEmergencyModal } from './components/FieldToolsBar';
import { ForumChatView, ForumPostingOrgOption } from './components/ForumChatView';
import { LicenseView } from './components/LicenseView';
import { MapsLowerTab, MapsView } from './components/MapsView';
import { MobileAndPlayModal } from './components/MobileAndPlayModal';
import { MoonSolunarView } from './components/MoonSolunarView';
import { ManageableOrgOption } from './components/OrgBooksPanel';
import { OnboardingSetupModal } from './components/OnboardingSetupModal';
import { PWAInstallButton } from './components/PWAInstallButton';
import { RiversView } from './components/RiversView';
import { SectionAiAssistant } from './components/SectionAiAssistant';
import { ShopsView } from './components/ShopsView';
import { SponsorBannerSlot } from './components/SponsorBannerSlot';
import { SosRadiusBanner } from './components/SosRadiusBanner';
import { WardensView } from './components/WardensView';
import { WeatherStormView } from './components/WeatherStormView';
import { WhatToFish7dView } from './components/WhatToFish7dView';

const LOCAL_ANGLER_PREFS_KEY = 'evrofishhub_angler_prefs_v1';
const LOCAL_CATCHES_KEY = 'bistro_local_catches_v1';
const LOCAL_LICENSES_KEY = 'bistro_local_licenses_v1';
const LOCAL_SPOTS_KEY = 'bistro_local_spots_v1';
const LOCAL_FEEDINGS_KEY = 'bistro_local_feedings_v1';
const LOCAL_SHOPS_KEY = 'bistro_local_shops_v1';
const LOCAL_CLASSIFIEDS_KEY = 'bistro_local_classifieds_v1';
const LOCAL_WATERS_KEY = 'bistro_local_waters_v1';
const LOCAL_COMPETITIONS_KEY = 'bistro_local_competitions_v1';
const LOCAL_REGISTRATIONS_KEY = 'bistro_local_registrations_v1';
const LOCAL_WARDENS_KEY = 'bistro_local_wardens_v1';
const LOCAL_SONAR_KEY = 'bistro_sonar_terrain_v1';
const LOCAL_NOTIF_PREFS_KEY = 'bistro_notif_prefs_v1';
const LOCAL_GEAR_KEY = 'bistro_local_gear_v1';
const LOCAL_SESSIONS_KEY = 'bistro_local_sessions_v1';
const LOCAL_CHECKLIST_KEY = 'bistro_local_checklist_v1';
const LOCAL_EXPENSES_KEY = 'bistro_local_expenses_v1';
const LOCAL_STATION_ID_KEY = 'bistro_station_id_v1';
const LOCAL_CUSTOM_STATIONS_KEY = 'bistro_custom_stations_v1';
const LOCAL_NIGHT_RED_KEY = 'bistro_night_red_v1';

function loadSavedCustomStations(): RiverStation[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(LOCAL_CUSTOM_STATIONS_KEY) || '[]');
    if (Array.isArray(parsed)) {
      return parsed.filter(
        (s): s is RiverStation =>
          Boolean(s) && typeof s.id === 'string' && typeof s.river === 'string'
      );
    }
  } catch {
    // Ignore malformed custom stations
  }
  return [];
}

function makeSafeId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}_${Date.now()}_${rand}`;
}

function getLocalDateKey(rawIso: string): string {
  const d = new Date(rawIso);
  if (Number.isNaN(d.getTime())) return String(rawIso).slice(0, 10);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

const VALID_DELEGATE_PERMS: DelegatePermission[] = [
  'competitions',
  'roster',
  'board',
  'patrols',
  'manage',
];

function parseEntityDelegates(data: Record<string, unknown>): {
  delegateUids?: string[];
  delegates?: EntityDelegate[];
} {
  const uids = Array.isArray(data.delegateUids)
    ? data.delegateUids.filter((u): u is string => typeof u === 'string' && u.length > 0).slice(0, 2)
    : undefined;
  const rawDelegates = Array.isArray(data.delegates)
    ? (data.delegates as Record<string, unknown>[])
        .filter((d) => d && typeof d.uid === 'string' && d.uid.length > 0)
        .slice(0, 2)
        .map((d) => ({
          uid: String(d.uid),
          displayName: String(d.displayName || 'Zamenik').slice(0, 80),
          permissions: Array.isArray(d.permissions)
            ? (d.permissions.filter((p): p is DelegatePermission =>
                VALID_DELEGATE_PERMS.includes(p as DelegatePermission)
              ) as DelegatePermission[])
            : (['manage'] as DelegatePermission[]),
          addedAtIso: d.addedAtIso ? String(d.addedAtIso) : undefined,
        }))
    : undefined;
  return {
    ...(uids && uids.length > 0 ? { delegateUids: uids } : {}),
    ...(rawDelegates && rawDelegates.length > 0 ? { delegates: rawDelegates } : {}),
  };
}

function parseOfficialReport(raw: unknown): CompetitionOfficialReport | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const r = raw as Record<string, unknown>;
  const podium: CompetitionPodiumEntry[] = Array.isArray(r.podium)
    ? (r.podium as Record<string, unknown>[])
        .filter(
          (p) =>
            p &&
            (p.place === 1 || p.place === 2 || p.place === 3) &&
            typeof p.teamOrAngler === 'string' &&
            p.teamOrAngler.trim().length > 0
        )
        .slice(0, 3)
        .map((p) => ({
          place: p.place as 1 | 2 | 3,
          teamOrAngler: String(p.teamOrAngler).slice(0, 100),
          ...(typeof p.weightKg === 'number' && Number.isFinite(p.weightKg)
            ? { weightKg: p.weightKg }
            : {}),
          ...(typeof p.prizeAwarded === 'string' && p.prizeAwarded.trim()
            ? { prizeAwarded: p.prizeAwarded.slice(0, 140) }
            : {}),
        }))
    : [];
  return {
    podium,
    bigFishAngler:
      typeof r.bigFishAngler === 'string' && r.bigFishAngler.trim()
        ? r.bigFishAngler.slice(0, 100)
        : undefined,
    bigFishSpecies:
      typeof r.bigFishSpecies === 'string' && r.bigFishSpecies.trim()
        ? r.bigFishSpecies.slice(0, 60)
        : undefined,
    bigFishWeightKg:
      typeof r.bigFishWeightKg === 'number' && Number.isFinite(r.bigFishWeightKg)
        ? r.bigFishWeightKg
        : undefined,
    bigFishPrize:
      typeof r.bigFishPrize === 'string' && r.bigFishPrize.trim()
        ? r.bigFishPrize.slice(0, 140)
        : undefined,
    totalCatchKg:
      typeof r.totalCatchKg === 'number' && Number.isFinite(r.totalCatchKg)
        ? r.totalCatchKg
        : undefined,
    participatingTeams:
      typeof r.participatingTeams === 'number' && Number.isFinite(r.participatingTeams)
        ? r.participatingTeams
        : undefined,
    prizesAwardedSummary:
      typeof r.prizesAwardedSummary === 'string' && r.prizesAwardedSummary.trim()
        ? r.prizesAwardedSummary.slice(0, 600)
        : undefined,
    sponsorsThanks:
      typeof r.sponsorsThanks === 'string' && r.sponsorsThanks.trim()
        ? r.sponsorsThanks.slice(0, 400)
        : undefined,
    chiefReferee:
      typeof r.chiefReferee === 'string' && r.chiefReferee.trim()
        ? r.chiefReferee.slice(0, 100)
        : undefined,
    summaryText:
      typeof r.summaryText === 'string' && r.summaryText.trim()
        ? r.summaryText.slice(0, 1500)
        : undefined,
    photoCount:
      typeof r.photoCount === 'number' && Number.isFinite(r.photoCount)
        ? Math.max(0, Math.min(10, Math.round(r.photoCount)))
        : 0,
    publishedAtIso:
      typeof r.publishedAtIso === 'string' ? r.publishedAtIso.slice(0, 40) : undefined,
    publishedByName:
      typeof r.publishedByName === 'string' ? r.publishedByName.slice(0, 80) : undefined,
    forumPostId: typeof r.forumPostId === 'string' ? r.forumPostId.slice(0, 64) : undefined,
    lastAmendedNote:
      typeof r.lastAmendedNote === 'string' && r.lastAmendedNote.trim()
        ? r.lastAmendedNote.slice(0, 240)
        : undefined,
    lastAmendedAtIso:
      typeof r.lastAmendedAtIso === 'string' ? r.lastAmendedAtIso.slice(0, 40) : undefined,
  };
}

function parseCompetitionLiveFields(data: Record<string, unknown>): {
  liveStatus?: CompetitionLiveStatus;
  liveStartedAtIso?: string;
  liveFinishedAtIso?: string;
  liveUpdatesCount?: number;
  activeRefereeUids?: string[];
  activeReferees?: CompetitionReferee[];
  refereeDraftReport?: CompetitionOfficialReport;
} {
  const rawStatus = data.liveStatus;
  const liveStatus: CompetitionLiveStatus | undefined =
    rawStatus === 'scheduled' ||
    rawStatus === 'live' ||
    rawStatus === 'weighing' ||
    rawStatus === 'finished'
      ? rawStatus
      : undefined;
  const startedTs = (data.liveStartedAt as { toDate?: () => Date } | undefined)?.toDate?.();
  const finishedTs = (data.liveFinishedAt as { toDate?: () => Date } | undefined)?.toDate?.();
  const activeRefereeUids = Array.isArray(data.activeRefereeUids)
    ? data.activeRefereeUids
        .filter((u): u is string => typeof u === 'string' && u.length > 0)
        .slice(0, 2)
    : undefined;
  const activeReferees: CompetitionReferee[] | undefined = Array.isArray(data.activeReferees)
    ? (data.activeReferees as Record<string, unknown>[])
        .filter((r) => r && typeof r.uid === 'string' && r.uid.length > 0)
        .slice(0, 2)
        .map((r) => ({
          uid: String(r.uid),
          displayName: String(r.displayName || 'Sudija').slice(0, 80),
          roleLabel: r.roleLabel ? String(r.roleLabel).slice(0, 40) : 'Glavni sudija',
          assignedAtIso: r.assignedAtIso ? String(r.assignedAtIso) : undefined,
        }))
    : undefined;
  return {
    liveStatus,
    liveStartedAtIso: startedTs ? startedTs.toISOString() : undefined,
    liveFinishedAtIso: finishedTs ? finishedTs.toISOString() : undefined,
    liveUpdatesCount:
      typeof data.liveUpdatesCount === 'number' && Number.isFinite(data.liveUpdatesCount)
        ? Math.max(0, data.liveUpdatesCount)
        : undefined,
    activeRefereeUids:
      activeRefereeUids && activeRefereeUids.length > 0 ? activeRefereeUids : undefined,
    activeReferees: activeReferees && activeReferees.length > 0 ? activeReferees : undefined,
    refereeDraftReport: parseOfficialReport(data.refereeDraftReport),
  };
}

function sanitizeOfficialReportForFirestore(
  rep: CompetitionOfficialReport,
  fallbackPublisherName: string
): Record<string, unknown> {
  const cleanPodium = (rep.podium || [])
    .filter(
      (p) =>
        (p.place === 1 || p.place === 2 || p.place === 3) &&
        p.teamOrAngler &&
        p.teamOrAngler.trim().length > 0
    )
    .slice(0, 3)
    .map((p) => {
      const entry: Record<string, unknown> = {
        place: p.place,
        teamOrAngler: p.teamOrAngler.trim().slice(0, 100),
      };
      if (typeof p.weightKg === 'number' && Number.isFinite(p.weightKg) && p.weightKg >= 0) {
        entry.weightKg = Math.min(10000, Math.round(p.weightKg * 100) / 100);
      }
      if (p.prizeAwarded?.trim()) {
        entry.prizeAwarded = p.prizeAwarded.trim().slice(0, 140);
      }
      return entry;
    });

  const out: Record<string, unknown> = {
    podium: cleanPodium,
    photoCount: Math.max(0, Math.min(10, Math.round(rep.photoCount || 0))),
    publishedAtIso: (rep.publishedAtIso || new Date().toISOString()).slice(0, 40),
    publishedByName: (rep.publishedByName || fallbackPublisherName || 'Organizator').slice(0, 80),
  };
  if (rep.bigFishAngler?.trim()) out.bigFishAngler = rep.bigFishAngler.trim().slice(0, 100);
  if (rep.bigFishSpecies?.trim()) out.bigFishSpecies = rep.bigFishSpecies.trim().slice(0, 60);
  if (
    typeof rep.bigFishWeightKg === 'number' &&
    Number.isFinite(rep.bigFishWeightKg) &&
    rep.bigFishWeightKg >= 0
  ) {
    out.bigFishWeightKg = Math.min(500, Math.round(rep.bigFishWeightKg * 100) / 100);
  }
  if (rep.bigFishPrize?.trim()) out.bigFishPrize = rep.bigFishPrize.trim().slice(0, 140);
  if (
    typeof rep.totalCatchKg === 'number' &&
    Number.isFinite(rep.totalCatchKg) &&
    rep.totalCatchKg >= 0
  ) {
    out.totalCatchKg = Math.min(100000, Math.round(rep.totalCatchKg * 100) / 100);
  }
  if (
    typeof rep.participatingTeams === 'number' &&
    Number.isFinite(rep.participatingTeams) &&
    rep.participatingTeams >= 0
  ) {
    out.participatingTeams = Math.min(500, Math.round(rep.participatingTeams));
  }
  if (rep.prizesAwardedSummary?.trim()) {
    out.prizesAwardedSummary = rep.prizesAwardedSummary.trim().slice(0, 600);
  }
  if (rep.sponsorsThanks?.trim()) {
    out.sponsorsThanks = rep.sponsorsThanks.trim().slice(0, 400);
  }
  if (rep.chiefReferee?.trim()) out.chiefReferee = rep.chiefReferee.trim().slice(0, 100);
  if (rep.summaryText?.trim()) out.summaryText = rep.summaryText.trim().slice(0, 1500);
  if (rep.forumPostId?.trim()) out.forumPostId = rep.forumPostId.trim().slice(0, 64);
  if (rep.lastAmendedNote?.trim()) {
    out.lastAmendedNote = rep.lastAmendedNote.trim().slice(0, 240);
    out.lastAmendedAtIso = (rep.lastAmendedAtIso || new Date().toISOString()).slice(0, 40);
  }
  return out;
}

function buildResultsSummaryFromReport(rep: CompetitionOfficialReport): string {
  const lines: string[] = [];
  const sortedPodium = [...(rep.podium || [])].sort((a, b) => a.place - b.place);
  sortedPodium.forEach((p) => {
    const medal = p.place === 1 ? '1. mesto' : p.place === 2 ? '2. mesto' : '3. mesto';
    const w = p.weightKg !== undefined ? ` (${p.weightKg} kg)` : '';
    lines.push(`${medal}: ${p.teamOrAngler}${w}`);
  });
  if (rep.bigFishAngler || rep.bigFishWeightKg !== undefined) {
    const parts = [
      rep.bigFishAngler || 'Ribolovac',
      rep.bigFishSpecies ? `(${rep.bigFishSpecies})` : '',
      rep.bigFishWeightKg !== undefined ? `${rep.bigFishWeightKg} kg` : '',
    ].filter(Boolean);
    lines.push(`Najveća riba: ${parts.join(' ')}`);
  }
  if (rep.totalCatchKg !== undefined) {
    lines.push(`Ukupno ulovljeno: ${rep.totalCatchKg} kg`);
  }
  if (lines.length === 0 && rep.summaryText?.trim()) {
    lines.push(rep.summaryText.trim());
  }
  return lines.join('\n').slice(0, 600);
}

export default function App() {
  const { lang, setLang, t, c, m, locale } = useI18n();

  const [sharedIncomingSpot, setSharedIncomingSpot] = useState<Omit<FishingSpot, 'id'> | null>(() => {
    const params = new URLSearchParams(window.location.search);
    const spotName = params.get('spotName');
    const lat = Number(params.get('lat'));
    const lng = Number(params.get('lng'));
    if (spotName && !Number.isNaN(lat) && !Number.isNaN(lng)) {
      return {
        name: spotName.slice(0, 100),
        lat,
        lng,
        category: (params.get('cat') as SpotCategory) || 'Šaransko mesto',
        river: params.get('river') || undefined,
      };
    }
    return null;
  });

  const [activeTab, setActiveTab] = useState<ActiveTab>(
    sharedIncomingSpot ? 'mape' : 'prognoza'
  );
  const [assocRegInitialTab, setAssocRegInitialTab] = useState<
    'club' | 'federation' | 'commercial' | 'warden'
  >('club');
  const [assocRegScrollTrigger, setAssocRegScrollTrigger] = useState(0);
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const [stations, setStations] = useState<RiverStation[]>(() => {
    const custom = loadSavedCustomStations();
    const customIds = new Set(custom.map((s) => s.id));
    return [...custom, ...DEFAULT_RIVER_STATIONS.filter((s) => !customIds.has(s.id))];
  });
  const [activeStationId, setActiveStationId] = useState<string>(() => {
    return localStorage.getItem(LOCAL_STATION_ID_KEY) || DEFAULT_RIVER_STATIONS[0].id;
  });

  const [customCoords, setCustomCoords] = useState<{ lat: number; lng: number; label: string } | null>(
    null
  );
  const [locationSourceMode, setLocationSourceMode] = useState<'station' | 'gps' | 'city'>('station');
  const [gpsLoading, setGpsLoading] = useState(false);

  const [weather, setWeather] = useState<WeatherSnapshot | null>(null);
  const [weatherLoading, setWeatherLoading] = useState(false);
  const [weatherError, setWeatherError] = useState<string | null>(null);
  const [rhmzLoading, setRhmzLoading] = useState(false);
  const [rhmzSourceLabel, setRhmzSourceLabel] = useState<string | null>(null);

  const [localCatches, setLocalCatches] = useState<CatchEntry[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(LOCAL_CATCHES_KEY) || '[]') as CatchEntry[];
    } catch {
      return [];
    }
  });
  const [localLicenses, setLocalLicenses] = useState<FishingLicense[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(LOCAL_LICENSES_KEY) || '[]') as FishingLicense[];
    } catch {
      return [];
    }
  });
  const [localSpots, setLocalSpots] = useState<FishingSpot[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(LOCAL_SPOTS_KEY) || '[]') as FishingSpot[];
    } catch {
      return [];
    }
  });
  const [localGear, setLocalGear] = useState<GearItem[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(LOCAL_GEAR_KEY) || '[]') as GearItem[];
    } catch {
      return [];
    }
  });
  const [localSessions, setLocalSessions] = useState<FishingSession[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(LOCAL_SESSIONS_KEY) || '[]') as FishingSession[];
    } catch {
      return [];
    }
  });
  const [localChecklist, setLocalChecklist] = useState<ChecklistItem[]>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(LOCAL_CHECKLIST_KEY) || '[]') as ChecklistItem[];
      if (saved.length > 0) return saved;
    } catch {
      // Fallback to default checklist
    }
    return getLocalizedChecklistLabels(lang).map((label, idx) => ({
      id: `chk_def_${idx + 1}`,
      label,
      checked: false,
    }));
  });
  const [localExpenses, setLocalExpenses] = useState<ExpenseItem[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(LOCAL_EXPENSES_KEY) || '[]') as ExpenseItem[];
    } catch {
      return [];
    }
  });
  const [localFeedings, setLocalFeedings] = useState<FeedingLog[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(LOCAL_FEEDINGS_KEY) || '[]') as FeedingLog[];
    } catch {
      return [];
    }
  });
  const [localShops, setLocalShops] = useState<TackleShop[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(LOCAL_SHOPS_KEY) || '[]') as TackleShop[];
    } catch {
      return [];
    }
  });
  const [localClassifieds, setLocalClassifieds] = useState<ClassifiedAd[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(LOCAL_CLASSIFIEDS_KEY) || '[]') as ClassifiedAd[];
    } catch {
      return [];
    }
  });
  const [localWaters, setLocalWaters] = useState<CommercialWater[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(LOCAL_WATERS_KEY) || '[]') as CommercialWater[];
    } catch {
      return [];
    }
  });
  const [localCompetitions, setLocalCompetitions] = useState<FishingCompetition[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(LOCAL_COMPETITIONS_KEY) || '[]') as FishingCompetition[];
    } catch {
      return [];
    }
  });
  const [localRegistrations, setLocalRegistrations] = useState<
    Record<string, CompetitionRegistration[]>
  >(() => {
    try {
      return JSON.parse(localStorage.getItem(LOCAL_REGISTRATIONS_KEY) || '{}') as Record<
        string,
        CompetitionRegistration[]
      >;
    } catch {
      return {};
    }
  });
  const [localWardenReports, setLocalWardenReports] = useState<WardenReport[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(LOCAL_WARDENS_KEY) || '[]') as WardenReport[];
    } catch {
      return [];
    }
  });
  const [sonarTerrain, setSonarTerrain] = useState<SonarTerrain | null>(() => {
    try {
      const raw = localStorage.getItem(LOCAL_SONAR_KEY);
      return raw ? (JSON.parse(raw) as SonarTerrain) : null;
    } catch {
      return null;
    }
  });
  const [notificationPrefs, setNotificationPrefs] = useState<NotificationPrefs>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(LOCAL_NOTIF_PREFS_KEY) || '{}');
      return {
        muteShopOffers: Boolean(saved.muteShopOffers),
        muteWardenAlerts: Boolean(saved.muteWardenAlerts),
        muteAssocAlerts: Boolean(saved.muteAssocAlerts),
        muteCommunityAlerts: Boolean(saved.muteCommunityAlerts),
      };
    } catch {
      return {
        muteShopOffers: false,
        muteWardenAlerts: false,
        muteAssocAlerts: false,
        muteCommunityAlerts: false,
      };
    }
  });

  const [nightRedMode, setNightRedMode] = useState<boolean>(() => {
    return localStorage.getItem(LOCAL_NIGHT_RED_KEY) === '1';
  });

  const [localMediaMap, setLocalMediaMap] = useState<Record<string, LocalCatchMedia>>({});

  const [cloudCatches, setCloudCatches] = useState<CatchEntry[]>([]);
  const [cloudLicenses, setCloudLicenses] = useState<FishingLicense[]>([]);
  const [cloudSpots, setCloudSpots] = useState<FishingSpot[]>([]);
  const [cloudFeedings, setCloudFeedings] = useState<FeedingLog[]>([]);
  const [cloudGear, setCloudGear] = useState<GearItem[]>([]);
  const [cloudSessions, setCloudSessions] = useState<FishingSession[]>([]);
  const [cloudChecklist, setCloudChecklist] = useState<ChecklistItem[]>([]);
  const [cloudExpenses, setCloudExpenses] = useState<ExpenseItem[]>([]);
  const [cloudReports, setCloudReports] = useState<RiverReport[]>([]);
  const [cloudShops, setCloudShops] = useState<TackleShop[]>([]);
  const [myCloudShops, setMyCloudShops] = useState<TackleShop[]>([]);
  const [adminCloudShops, setAdminCloudShops] = useState<TackleShop[]>([]);
  const [cloudClassifieds, setCloudClassifieds] = useState<ClassifiedAd[]>([]);
  const [myCloudClassifieds, setMyCloudClassifieds] = useState<ClassifiedAd[]>([]);
  const [adminArchivedClassifieds, setAdminArchivedClassifieds] = useState<ClassifiedAd[]>([]);
  const [adminClassifiedReports, setAdminClassifiedReports] = useState<ClassifiedAdReport[]>([]);
  const [adminShopReports, setAdminShopReports] = useState<ShopAdReport[]>([]);
  const [adminCompetitionReports, setAdminCompetitionReports] = useState<CompetitionReport[]>([]);
  const [cloudWaters, setCloudWaters] = useState<CommercialWater[]>([]);
  const [myCloudWaters, setMyCloudWaters] = useState<CommercialWater[]>([]);
  const [cloudCompetitions, setCloudCompetitions] = useState<FishingCompetition[]>([]);
  const [myCloudCompetitions, setMyCloudCompetitions] = useState<FishingCompetition[]>([]);
  const [adminCloudCompetitions, setAdminCloudCompetitions] = useState<FishingCompetition[]>([]);
  const [cloudCompInvitations, setCloudCompInvitations] = useState<CompetitionInvitation[]>([]);
  const [myTargetCompInvitations, setMyTargetCompInvitations] = useState<CompetitionInvitation[]>([]);
  const [localCompInvitations, setLocalCompInvitations] = useState<CompetitionInvitation[]>([]);
  const [cloudRegistrationsByComp, setCloudRegistrationsByComp] = useState<
    Record<string, CompetitionRegistration[]>
  >({});
  const [competitionsSubTab, setCompetitionsSubTab] = useState<CompetitionsSubTab>('competitions');
  const [preselectedClubForComp, setPreselectedClubForComp] = useState<{
    assocId: string;
    assocName: string;
  } | null>(null);
  const [cloudWardenReports, setCloudWardenReports] = useState<WardenReport[]>([]);
  const [myWardenProfile, setMyWardenProfile] = useState<WardenProfile | null>(null);
  const [delegatedWardenProfiles, setDelegatedWardenProfiles] = useState<WardenProfile[]>([]);
  const [selectedStatsWardenUid, setSelectedStatsWardenUid] = useState<string>('');
  const [adminWardenProfiles, setAdminWardenProfiles] = useState<WardenProfile[]>([]);
  const [wardenDirectory, setWardenDirectory] = useState<WardenDirectoryEntry[]>([]);
  const [associations, setAssociations] = useState<FishingAssociation[]>([]);
  const [assocMembers, setAssocMembers] = useState<AssociationMemberInfo[]>([]);
  const [cloudLeagues, setCloudLeagues] = useState<CompetitionLeague[]>([]);
  const [localLeagues, setLocalLeagues] = useState<CompetitionLeague[]>([]);
  const [cloudNationalFederations, setCloudNationalFederations] = useState<NationalFederation[]>([]);
  const [myNationalFederations, setMyNationalFederations] = useState<NationalFederation[]>([]);
  const [adminNationalFederations, setAdminNationalFederations] = useState<NationalFederation[]>([]);
  const [cloudCommercialOrganizers, setCloudCommercialOrganizers] = useState<
    CommercialOrganizerProfile[]
  >([]);
  const [myCommercialOrganizers, setMyCommercialOrganizers] = useState<
    CommercialOrganizerProfile[]
  >([]);
  const [adminCommercialOrganizers, setAdminCommercialOrganizers] = useState<
    CommercialOrganizerProfile[]
  >([]);
  const [onlineWaterEntries, setOnlineWaterEntries] = useState<WaterPresenceEntry[]>([]);
  const [myWaterPresence, setMyWaterPresence] = useState<WaterPresenceEntry | null>(null);
  const [memberships, setMemberships] = useState<UserMembership[]>([]);
  const [selectedAssocId, setSelectedAssocId] = useState<string>('');
  const [associationPosts, setAssociationPosts] = useState<AssociationPost[]>([]);
  const [adminJoinCode, setAdminJoinCode] = useState<string | null>(null);
  const [associationRoster, setAssociationRoster] = useState<AssociationRosterEntry[]>([]);
  const [associationInvites, setAssociationInvites] = useState<AssociationInviteCode[]>([]);
  const [wardenPatrolLogs, setWardenPatrolLogs] = useState<WardenPatrolLog[]>([]);
  const [commercialTeamRecords, setCommercialTeamRecords] = useState<CommercialTeamRecord[]>([]);
  const [orgBookRecords, setOrgBookRecords] = useState<OrgBookRecord[]>([]);
  const [forumInitialRoom, setForumInitialRoom] = useState<ForumRoom | null>(null);
  const [quickPhotoForCatch, setQuickPhotoForCatch] = useState<string | null>(null);
  const [forumPosts, setForumPosts] = useState<ForumPost[]>([]);
  const [forumRepliesByPost, setForumRepliesByPost] = useState<Record<string, ForumReply[]>>({});
  const forumReplyUnsubsRef = useRef<Record<string, () => void>>({});
  const [reportPhotosByComp, setReportPhotosByComp] = useState<
    Record<string, CompetitionReportPhoto[]>
  >({});
  const compReportPhotoUnsubsRef = useRef<Record<string, () => void>>({});
  const [liveUpdatesByComp, setLiveUpdatesByComp] = useState<
    Record<string, CompetitionLiveUpdate[]>
  >({});
  const compLiveUpdateUnsubsRef = useRef<Record<string, () => void>>({});
  const [myAiModerationLogs, setMyAiModerationLogs] = useState<AiModerationLog[]>([]);
  const [adminAiModerationLogs, setAdminAiModerationLogs] = useState<AiModerationLog[]>([]);
  const [nearestShopsResult, setNearestShopsResult] = useState<
    Array<{
      shop: TackleShop;
      distanceKm: number;
    }> | null
  >(null);
  const nearestShopResult = nearestShopsResult && nearestShopsResult.length > 0 ? nearestShopsResult[0] : null;
  const [focusedShopId, setFocusedShopId] = useState<string | null>(null);
  const [focusedCompetitionId, setFocusedCompetitionId] = useState<string | null>(null);

  const [sponsorBanners, setSponsorBanners] = useState<SponsorBanner[]>([]);
  const [sosAlerts, setSosAlerts] = useState<SosAlert[]>([]);
  const [headerSosOpen, setHeaderSosOpen] = useState(false);
  const [delegatedAdmins, setDelegatedAdmins] = useState<AdminRoleEntry[]>([]);
  const [isDelegatedAdmin, setIsDelegatedAdmin] = useState(false);
  const [cloudClassifiedMessagesByAd, setCloudClassifiedMessagesByAd] = useState<
    Record<string, ClassifiedMessage[]>
  >({});
  const [localClassifiedMessagesByAd, setLocalClassifiedMessagesByAd] = useState<
    Record<string, ClassifiedMessage[]>
  >({});
  const [cloudShopMessagesByShop, setCloudShopMessagesByShop] = useState<
    Record<string, ShopMessage[]>
  >({});
  const [localShopMessagesByShop, setLocalShopMessagesByShop] = useState<
    Record<string, ShopMessage[]>
  >({});
  const [cloudWardenMessagesByWarden, setCloudWardenMessagesByWarden] = useState<
    Record<string, WardenMessage[]>
  >({});
  const [localWardenMessagesByWarden, setLocalWardenMessagesByWarden] = useState<
    Record<string, WardenMessage[]>
  >({});
  const [activeAdCountryCode, setActiveAdCountryCode] = useState<string>(() => {
    const initialStationId =
      localStorage.getItem(LOCAL_STATION_ID_KEY) || DEFAULT_RIVER_STATIONS[0].id;
    const initialStation =
      [...loadSavedCustomStations(), ...DEFAULT_RIVER_STATIONS].find(
        (s) => s.id === initialStationId
      ) || DEFAULT_RIVER_STATIONS[0];
    return initialStation.countryCode || DEFAULT_COUNTRY_FOR_LANG[lang] || 'RS';
  });

  const [isAddCatchOpen, setIsAddCatchOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isAdminModalOpen, setIsAdminModalOpen] = useState(false);
  const [isMobileModalOpen, setIsMobileModalOpen] = useState(false);
  const [isFieldModeOpen, setIsFieldModeOpen] = useState(false);
  const [isOnboardingOpen, setIsOnboardingOpen] = useState(false);
  const [favoriteSpecies, setFavoriteSpecies] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(LOCAL_ANGLER_PREFS_KEY);
      const parsed = raw ? JSON.parse(raw) : null;
      return Array.isArray(parsed?.favoriteSpecies) ? parsed.favoriteSpecies : [];
    } catch {
      return [];
    }
  });
  const [onboardingCompleted, setOnboardingCompleted] = useState<boolean>(() => {
    try {
      const raw = localStorage.getItem(LOCAL_ANGLER_PREFS_KEY);
      const parsed = raw ? JSON.parse(raw) : null;
      return Boolean(parsed?.onboardingCompleted);
    } catch {
      return false;
    }
  });
  const [restrictedZones, setRestrictedZones] = useState<RestrictedZone[]>([]);
  const [poachingReports, setPoachingReports] = useState<PoachingReport[]>([]);
  const [prognozaSubTab, setPrognozaSubTab] = useState<PrognozaSubTab>('prognoza');
  const [mapRamps, setMapRamps] = useState<MapBoatRamp[]>([]);
  const [poachingMapPins, setPoachingMapPins] = useState<PublicPoachingPin[]>([]);
  const [appSettings, setAppSettings] = useState<AppSiteSettings>({
    registrationCenterVisibility: 'all',
  });
  const [editingCatch, setEditingCatch] = useState<CatchEntry | null>(null);
  const [mapInitialLowerTab, setMapInitialLowerTab] = useState<MapsLowerTab | undefined>(undefined);
  const [downloadingSiteMode, setDownloadingSiteMode] = useState<'static' | 'full' | null>(null);
  const [authNotice, setAuthNotice] = useState<string | null>(null);
  const migratedForUidRef = useRef<string | null>(null);

  const handleDownloadSite = useCallback(async (mode: 'static' | 'full' = 'static') => {
    setDownloadingSiteMode(mode);
    setAuthNotice(null);
    try {
      const response = await fetch(`/api/download-site?mode=${mode}`);
      if (!response.ok) {
        throw new Error('Neuspešno pakovanje sajta za preuzimanje.');
      }
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download =
        mode === 'full'
          ? 'ribolovacki-duh-kompletan-projekat.zip'
          : 'ribolovacki-duh-sajt.zip';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.setTimeout(() => URL.revokeObjectURL(url), 4000);
      setAuthNotice(
        mode === 'full'
          ? 'Kompletan projekat (sajt + server + priprema za .AAB) je preuzet kao ZIP.'
          : 'Gotov sajt za objavljivanje je preuzet (ribolovacki-duh-sajt.zip).'
      );
    } catch {
      setAuthNotice('Greška pri preuzimanju ZIP paketa sajta. Pokušaj ponovo.');
    } finally {
      setDownloadingSiteMode(null);
    }
  }, []);

  const isOnline = useOnlineStatus();
  const isPrimaryAdmin = useMemo(
    () =>
      Boolean(
        user &&
          user.email?.toLowerCase() === SUPER_ADMIN_EMAIL.toLowerCase() &&
          user.emailVerified
      ),
    [user]
  );
  const isAdmin = isPrimaryAdmin || isDelegatedAdmin;

  const activeStation = useMemo(
    () => stations.find((s) => s.id === activeStationId) || stations[0],
    [stations, activeStationId]
  );

  useEffect(() => {
    getAllCatchMedia().then(setLocalMediaMap);
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  // Complete Email Magic Link sign-in if returning from link
  useEffect(() => {
    if (isSignInWithEmailLink(auth, window.location.href)) {
      const storedEmail = window.localStorage.getItem(MAGIC_LINK_EMAIL_STORAGE_KEY);
      if (storedEmail) {
        signInWithEmailLink(auth, storedEmail, window.location.href)
          .then(() => {
            window.localStorage.removeItem(MAGIC_LINK_EMAIL_STORAGE_KEY);
            window.history.replaceState({}, '', window.location.pathname);
            setAuthNotice(`Uspešna prijava putem linka (${storedEmail}).`);
          })
          .catch(() => {
            setAuthNotice('Link za prijavu je istekao ili je već iskorišćen.');
          });
      }
    }
  }, []);

  // Live RHMZ Srbije & European Hydrometeorological Atlas hydrological data sync
  const handleRefreshRhmz = useCallback(async () => {
    setRhmzLoading(true);
    try {
      const [rhmzResp, euResp] = await Promise.all([
        fetchRhmzSerbiaStations(),
        fetchEuropeanHydroStations(),
      ]);

      const rhmzMap = new Map((rhmzResp?.stations || []).map((u) => [u.stationId, u]));
      const euMap = new Map((euResp?.stations || []).map((u) => [u.stationId, u]));

      if (rhmzMap.size > 0 || euMap.size > 0) {
        setStations((prev) =>
          prev.map((st) => {
            const rhmz = rhmzMap.get(st.id);
            const eu = euMap.get(st.id);

            if (rhmz) {
              const nextDelta = rhmz.delta24hCm;
              const nextLevel = rhmz.waterLevelCm;
              const nextTrend =
                nextDelta >= 5 ? 'porast' : nextDelta <= -5 ? 'opadanje' : 'stagnira';
              const nextTemp = rhmz.waterTempC ?? st.waterTempC;
              const prevDayLevel = nextLevel - nextDelta;
              const oldPrevDayLevel =
                st.history7d.length >= 2
                  ? st.history7d[st.history7d.length - 2].levelCm
                  : prevDayLevel;
              const shift = prevDayLevel - oldPrevDayLevel;
              const nextHistory = st.history7d.map((pt, idx) => {
                if (idx === st.history7d.length - 1) {
                  return { ...pt, levelCm: nextLevel, waterTempC: nextTemp };
                }
                if (idx === st.history7d.length - 2) {
                  return { ...pt, levelCm: prevDayLevel };
                }
                return { ...pt, levelCm: Math.round(pt.levelCm + shift) };
              });
              return {
                ...st,
                waterLevelCm: nextLevel,
                delta24hCm: nextDelta,
                trend: nextTrend,
                waterTempC: nextTemp,
                dischargeM3s: rhmz.dischargeM3s ?? st.dischargeM3s,
                floodWarningCm: rhmz.floodWarningCm ?? st.floodWarningCm,
                dataSource: rhmzResp?.source || 'RHMZ Srbije',
                history7d: nextHistory,
              };
            }

            if (eu) {
              const nextLevel =
                typeof eu.waterLevelCm === 'number' ? eu.waterLevelCm : st.waterLevelCm;
              const nextDelta =
                typeof eu.delta24hCm === 'number' ? eu.delta24hCm : st.delta24hCm;
              const nextTrend =
                nextDelta >= 5 ? 'porast' : nextDelta <= -5 ? 'opadanje' : 'stagnira';
              const nextTemp = eu.waterTempC ?? st.waterTempC;
              const prevDayLevel = nextLevel - nextDelta;
              const oldPrevDayLevel =
                st.history7d.length >= 2
                  ? st.history7d[st.history7d.length - 2].levelCm
                  : prevDayLevel;
              const shift = prevDayLevel - oldPrevDayLevel;
              const nextHistory =
                eu.history7d && eu.history7d.length > 0
                  ? eu.history7d
                  : st.history7d.map((pt, idx) => {
                      if (idx === st.history7d.length - 1) {
                        return { ...pt, levelCm: nextLevel, waterTempC: nextTemp };
                      }
                      if (idx === st.history7d.length - 2) {
                        return { ...pt, levelCm: prevDayLevel };
                      }
                      return { ...pt, levelCm: Math.round(pt.levelCm + shift) };
                    });
              return {
                ...st,
                waterLevelCm: nextLevel,
                delta24hCm: nextDelta,
                trend: nextTrend,
                waterTempC: nextTemp,
                dischargeM3s: eu.dischargeM3s ?? st.dischargeM3s,
                dataSource: eu.dataSource || euResp?.source || st.dataSource,
                history7d: nextHistory,
              };
            }

            return st;
          })
        );

        const isAnyLive = Boolean(rhmzResp?.live || euResp?.live);
        const statusWord = isAnyLive ? 'uživo' : 'osveženo';
        if (rhmzMap.size > 0 && euMap.size > 0) {
          setRhmzSourceLabel(`RHMZ Srbije + EU Hydro Atlas (${statusWord})`);
        } else if (rhmzResp && rhmzMap.size > 0) {
          setRhmzSourceLabel(`${rhmzResp.source} (${statusWord})`);
        } else if (euResp && euMap.size > 0) {
          setRhmzSourceLabel(`${euResp.source} (${statusWord})`);
        }
      } else if (rhmzResp) {
        setRhmzSourceLabel(`${rhmzResp.source} (spremno)`);
      }
    } finally {
      setRhmzLoading(false);
    }
  }, []);

  useEffect(() => {
    handleRefreshRhmz();
  }, [handleRefreshRhmz]);

  useEffect(() => {
    document.documentElement.classList.toggle('night-red', nightRedMode);
    localStorage.setItem(LOCAL_NIGHT_RED_KEY, nightRedMode ? '1' : '0');
  }, [nightRedMode]);

  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_NOTIF_PREFS_KEY, JSON.stringify(notificationPrefs));
    } catch {
      // Ignore quota
    }
  }, [notificationPrefs]);

  useEffect(() => {
    try {
      if (sonarTerrain) {
        localStorage.setItem(LOCAL_SONAR_KEY, JSON.stringify(sonarTerrain));
      } else {
        localStorage.removeItem(LOCAL_SONAR_KEY);
      }
    } catch {
      // Ignore quota
    }
  }, [sonarTerrain]);

  useEffect(() => {
    if (!user) {
      setLocalChecklist((prev) => {
        if (
          prev.length === 8 &&
          prev.every((item, idx) => item.id === `chk_def_${idx + 1}` && !item.checked)
        ) {
          const labels = getLocalizedChecklistLabels(lang);
          return prev.map((item, idx) => ({ ...item, label: labels[idx] || item.label }));
        }
        return prev;
      });
    }
  }, [lang, user]);

  // Public tackle shops, fish warden reports & associations directory
  useEffect(() => {
    const shopsQuery = query(
      collection(db, 'tackle_shops'),
      where('isPublic', '==', true),
      where('adApprovalStatus', '==', 'approved')
    );
    const unsubShops = onSnapshot(
      shopsQuery,
      (snapshot) => {
        const items: TackleShop[] = snapshot.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            ownerId: String(data.ownerId || ''),
            name: String(data.name || ''),
            taxId: data.taxId ? String(data.taxId) : undefined,
            contactEmail: data.contactEmail ? String(data.contactEmail) : undefined,
            river: String(data.river || ''),
            city: String(data.city || ''),
            countryCode: data.countryCode ? String(data.countryCode) : undefined,
            countryName: data.countryName ? String(data.countryName) : undefined,
            address: data.address ? String(data.address) : undefined,
            phone: data.phone ? String(data.phone) : undefined,
            hasViber: Boolean(data.hasViber),
            hasWhatsApp: Boolean(data.hasWhatsApp),
            lat: Number(data.lat || 0),
            lng: Number(data.lng || 0),
            showOnMap: data.showOnMap !== undefined ? Boolean(data.showOnMap) : true,
            dailyOffer: data.dailyOffer ? String(data.dailyOffer) : undefined,
            offerUpdatedAt: data.offerUpdatedAt ? String(data.offerUpdatedAt) : undefined,
            photoDataUrl: data.photoDataUrl ? String(data.photoDataUrl) : undefined,
            videoUrl: data.videoUrl ? String(data.videoUrl) : undefined,
            websiteUrl: data.websiteUrl ? String(data.websiteUrl) : undefined,
            allowMessages:
              data.allowMessages !== undefined ? Boolean(data.allowMessages) : true,
            isPromoted: Boolean(data.isPromoted),
            adApprovalStatus: (data.adApprovalStatus as ApprovalStatus) || 'pending',
            adDurationDays:
              data.adDurationDays !== undefined ? Number(data.adDurationDays) : undefined,
            adExpiresAtIso: data.adExpiresAt?.toDate
              ? (data.adExpiresAt.toDate() as Date).toISOString()
              : undefined,
            vipBannerRequested: Boolean(data.vipBannerRequested),
            vipBannerActive: Boolean(data.vipBannerActive),
            vipBannerDurationDays:
              data.vipBannerDurationDays !== undefined
                ? Number(data.vipBannerDurationDays)
                : undefined,
            vipBannerExpiresAtIso: data.vipBannerExpiresAt?.toDate
              ? (data.vipBannerExpiresAt.toDate() as Date).toISOString()
              : undefined,
            vipBannerClicks:
              data.vipBannerClicks !== undefined ? Number(data.vipBannerClicks) : 0,
            rulesAccepted: Boolean(data.rulesAccepted),
            legalDeclarationAccepted: Boolean(data.legalDeclarationAccepted),
            legalDeclarationAtIso: data.legalDeclarationAt?.toDate
              ? (data.legalDeclarationAt.toDate() as Date).toISOString()
              : undefined,
            isPublic: Boolean(data.isPublic),
          };
        });
        setCloudShops(items);
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'tackle_shops')
    );

    const wardensQuery = query(collection(db, 'warden_reports'), where('isPublic', '==', true));
    const unsubWardens = onSnapshot(
      wardensQuery,
      (snapshot) => {
        const items: WardenReport[] = snapshot.docs.map((d) => {
          const data = d.data();
          const createdTs = data.createdAt?.toDate ? (data.createdAt.toDate() as Date) : null;
          const rawPhotos = Array.isArray(data.photos)
            ? data.photos.filter((p): p is string => typeof p === 'string').slice(0, 3)
            : [];
          return {
            id: d.id,
            authorId: String(data.authorId || ''),
            authorRole: data.authorRole
              ? (data.authorRole as WardenReport['authorRole'])
              : undefined,
            wardenName: data.wardenName ? String(data.wardenName) : undefined,
            serviceName: String(data.serviceName || ''),
            river: String(data.river || ''),
            sector: String(data.sector || ''),
            waterCondition: String(data.waterCondition || ''),
            patrolStatus: (data.patrolStatus as WardenPatrolStatus) || 'redovna',
            message: String(data.message || ''),
            photos: rawPhotos.length > 0 ? rawPhotos : undefined,
            wardenPhotoUrl: data.wardenPhotoUrl ? String(data.wardenPhotoUrl) : undefined,
            badgePhotoUrl: data.badgePhotoUrl ? String(data.badgePhotoUrl) : undefined,
            badgeNumber: data.badgeNumber ? String(data.badgeNumber) : undefined,
            reportDate: String(data.reportDate || ''),
            isPublic: Boolean(data.isPublic),
            createdAtLabel: createdTs
              ? createdTs.toLocaleDateString(locale, {
                  day: 'numeric',
                  month: 'short',
                  hour: '2-digit',
                  minute: '2-digit',
                })
              : undefined,
          };
        });
        setCloudWardenReports(items.sort((a, b) => b.reportDate.localeCompare(a.reportDate)));
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'warden_reports')
    );

    const wardenDirQuery = query(
      collection(db, 'warden_directory'),
      where('isPublic', '==', true)
    );
    const unsubWardenDirectory = onSnapshot(
      wardenDirQuery,
      (snapshot) => {
        const items: WardenDirectoryEntry[] = snapshot.docs.map((d) => {
          const data = d.data();
          const createdTs = data.createdAt?.toDate ? (data.createdAt.toDate() as Date) : null;
          return {
            id: d.id,
            ownerId: String(data.ownerId || d.id),
            role: data.role === 'predsednik_udruzenja' ? 'predsednik_udruzenja' : 'ribocuvar',
            fullName: String(data.fullName || ''),
            serviceOrAssocName: String(data.serviceOrAssocName || ''),
            assocId: data.assocId ? String(data.assocId) : undefined,
            countryCode: data.countryCode ? String(data.countryCode) : undefined,
            river: String(data.river || ''),
            sector: String(data.sector || ''),
            badgeNumber: data.badgeNumber ? String(data.badgeNumber) : undefined,
            photoDataUrl: data.photoDataUrl ? String(data.photoDataUrl) : undefined,
            badgePhotoDataUrl: data.badgePhotoDataUrl ? String(data.badgePhotoDataUrl) : undefined,
            registeredByOrgId: data.registeredByOrgId ? String(data.registeredByOrgId) : undefined,
            registeredByOrgType:
              data.registeredByOrgType === 'association' || data.registeredByOrgType === 'federation'
                ? data.registeredByOrgType
                : undefined,
            registeredByOrgName: data.registeredByOrgName ? String(data.registeredByOrgName) : undefined,
            isPublic: Boolean(data.isPublic),
            createdAtIso: createdTs ? createdTs.toISOString() : undefined,
          };
        });
        setWardenDirectory(items);
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'warden_directory')
    );

    const assocQuery = query(
      collection(db, 'associations'),
      where('isPublicDirectory', '==', true)
    );
    const unsubAssoc = onSnapshot(
      assocQuery,
      (snapshot) => {
        const items: FishingAssociation[] = snapshot.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            ownerId: String(data.ownerId || ''),
            name: String(data.name || ''),
            river: String(data.river || ''),
            city: String(data.city || ''),
            countryCode: data.countryCode ? String(data.countryCode) : undefined,
            email: data.email ? String(data.email) : undefined,
            phone: data.phone ? String(data.phone) : undefined,
            managementZone: data.managementZone ? String(data.managementZone) : undefined,
            description: data.description ? String(data.description) : undefined,
            legalDeclarationAccepted: Boolean(data.legalDeclarationAccepted),
            legalDeclarationAtIso: data.legalDeclarationAt?.toDate
              ? (data.legalDeclarationAt.toDate() as Date).toISOString()
              : undefined,
            approvalStatus: (data.approvalStatus as ApprovalStatus) || 'approved',
            isPublicDirectory: Boolean(data.isPublicDirectory),
            ...parseEntityDelegates(data),
            createdAtIso: data.createdAt?.toDate
              ? (data.createdAt.toDate() as Date).toISOString()
              : undefined,
            updatedAtIso: data.updatedAt?.toDate
              ? (data.updatedAt.toDate() as Date).toISOString()
              : undefined,
          };
        });
        setAssociations(items);
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'associations')
    );

    const adsQuery = query(collection(db, 'classified_ads'), where('isActive', '==', true));
    const unsubAds = onSnapshot(
      adsQuery,
      (snapshot) => {
        const items: ClassifiedAd[] = snapshot.docs.map((d) => {
          const data = d.data();
          const createdTs = data.createdAt?.toDate ? (data.createdAt.toDate() as Date) : null;
          const validCategories: ClassifiedAdCategory[] = [
            'stapovi',
            'masinice',
            'camci_pente',
            'sonari',
            'mamci_prihrana',
            'garderoba_kamp',
            'ostalo',
          ];
          const rawCategory = String(data.category || '');
          const category: ClassifiedAdCategory = validCategories.includes(
            rawCategory as ClassifiedAdCategory
          )
            ? (rawCategory as ClassifiedAdCategory)
            : 'ostalo';
          const rawPhotos: string[] = Array.isArray(data.photos)
            ? data.photos
                .filter((p: unknown): p is string => typeof p === 'string' && p.length > 0)
                .slice(0, 3)
            : data.photoDataUrl
              ? [String(data.photoDataUrl)]
              : [];
          return {
            id: d.id,
            ownerId: String(data.ownerId || ''),
            authorName: String(data.authorName || 'Ribolovac'),
            adType: data.adType === 'kupujem' ? 'kupujem' : 'prodajem',
            category,
            title: String(data.title || ''),
            description: String(data.description || ''),
            priceRsd: Number(data.priceRsd || 0),
            currency: data.currency === 'EUR' ? 'EUR' : 'RSD',
            phone: String(data.phone || ''),
            hasViber: Boolean(data.hasViber),
            hasWhatsApp: Boolean(data.hasWhatsApp),
            countryCode: data.countryCode ? String(data.countryCode) : undefined,
            countryName: data.countryName ? String(data.countryName) : undefined,
            city: data.city ? String(data.city) : undefined,
            photoDataUrl: rawPhotos[0] || (data.photoDataUrl ? String(data.photoDataUrl) : undefined),
            photos: rawPhotos.length > 0 ? rawPhotos : undefined,
            isActive: Boolean(data.isActive),
            isDeleted: Boolean(data.isDeleted),
            deletedAtIso: data.deletedAt?.toDate
              ? (data.deletedAt.toDate() as Date).toISOString()
              : undefined,
            deletedBy: data.deletedBy ? String(data.deletedBy) : undefined,
            retainUntilIso: data.retainUntil?.toDate
              ? (data.retainUntil.toDate() as Date).toISOString()
              : undefined,
            rulesAccepted: Boolean(data.rulesAccepted),
            legalDeclarationAccepted: Boolean(data.legalDeclarationAccepted),
            legalDeclarationAtIso: data.legalDeclarationAt?.toDate
              ? (data.legalDeclarationAt.toDate() as Date).toISOString()
              : undefined,
            expiresAtIso: data.expiresAt?.toDate
              ? (data.expiresAt.toDate() as Date).toISOString()
              : createdTs
                ? new Date(createdTs.getTime() + 30 * 24 * 60 * 60 * 1000).toISOString()
                : undefined,
            createdAtIso: createdTs ? createdTs.toISOString() : undefined,
            createdAtLabel: createdTs
              ? createdTs.toLocaleDateString(locale, {
                  day: 'numeric',
                  month: 'short',
                })
              : undefined,
          };
        });
        setCloudClassifieds(items.filter((item) => !item.isDeleted));
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'classified_ads')
    );

    const watersQuery = query(collection(db, 'commercial_waters'), where('isActive', '==', true));
    const unsubWaters = onSnapshot(
      watersQuery,
      (snapshot) => {
        const items: CommercialWater[] = snapshot.docs.map((d) => {
          const data = d.data();
          const createdTs = data.createdAt?.toDate ? (data.createdAt.toDate() as Date) : null;
          return {
            id: d.id,
            ownerId: String(data.ownerId || ''),
            organizerEntityId: data.organizerEntityId ? String(data.organizerEntityId) : undefined,
            authorName: String(data.authorName || 'Ribolovac'),
            waterKind: (data.waterKind as CommercialWaterKind) || 'jezero',
            name: String(data.name || ''),
            countryCode: data.countryCode ? String(data.countryCode) : undefined,
            countryName: data.countryName ? String(data.countryName) : undefined,
            city: String(data.city || ''),
            fishSpecies: String(data.fishSpecies || ''),
            dailyTicketPrice: Number(data.dailyTicketPrice || 0),
            currency: data.currency === 'EUR' ? 'EUR' : 'RSD',
            rulesAndConditions: String(data.rulesAndConditions || ''),
            facilities: data.facilities ? String(data.facilities) : undefined,
            phone: String(data.phone || ''),
            lat: typeof data.lat === 'number' ? data.lat : undefined,
            lng: typeof data.lng === 'number' ? data.lng : undefined,
            photoDataUrl: data.photoDataUrl ? String(data.photoDataUrl) : undefined,
            isActive: Boolean(data.isActive),
            createdAtIso: createdTs ? createdTs.toISOString() : undefined,
            createdAtLabel: createdTs
              ? createdTs.toLocaleDateString(locale, {
                  day: 'numeric',
                  month: 'short',
                })
              : undefined,
          };
        });
        setCloudWaters(items);
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'commercial_waters')
    );

    const parseCompEventKind = (raw: unknown): CompetitionEventKind =>
      raw === 'asocijacija_kup' ? 'asocijacija_kup' : raw === 'kup' ? 'kup' : 'takmicenje';
    const parseCompScope = (raw: unknown): CompetitionScope | undefined =>
      raw === 'udruzenje' || raw === 'asocijacija' || raw === 'komercijalno' ? raw : undefined;
    const parseCompTier = (raw: unknown): CompetitionListingTier | undefined =>
      raw === 'paid_featured' || raw === 'paid_standard' || raw === 'demo_free' ? raw : undefined;

    const competitionsQuery = query(
      collection(db, 'competitions'),
      where('isActive', '==', true),
      where('approvalStatus', '==', 'approved')
    );
    const unsubCompetitions = onSnapshot(
      competitionsQuery,
      (snapshot) => {
        const items: FishingCompetition[] = snapshot.docs.map((d) => {
          const data = d.data();
          const createdTs = data.createdAt?.toDate ? (data.createdAt.toDate() as Date) : null;
          const resultsTs = data.resultsUpdatedAt?.toDate
            ? (data.resultsUpdatedAt.toDate() as Date)
            : null;
          const legalTs = data.legalDeclarationAt?.toDate
            ? (data.legalDeclarationAt.toDate() as Date)
            : null;
          return {
            id: d.id,
            ownerId: String(data.ownerId || ''),
            organizerName: String(data.organizerName || ''),
            assocId: data.assocId ? String(data.assocId) : undefined,
            organizerEntityId: data.organizerEntityId ? String(data.organizerEntityId) : undefined,
            competitionScope: parseCompScope(data.competitionScope),
            eventKind: parseCompEventKind(data.eventKind),
            discipline: (data.discipline as CompetitionDiscipline) || 'plovak',
            customDiscipline: data.customDiscipline ? String(data.customDiscipline) : undefined,
            title: String(data.title || ''),
            waterName: String(data.waterName || ''),
            countryCode: data.countryCode ? String(data.countryCode) : undefined,
            countryName: data.countryName ? String(data.countryName) : undefined,
            city: String(data.city || ''),
            ...(typeof data.lat === 'number' ? { lat: data.lat } : {}),
            ...(typeof data.lng === 'number' ? { lng: data.lng } : {}),
            showOnMap: typeof data.showOnMap === 'boolean' ? data.showOnMap : true,
            eventDate: String(data.eventDate || ''),
            startTime: data.startTime ? String(data.startTime) : undefined,
            durationPreset:
              data.durationPreset === 'jednodnevno' ||
              data.durationPreset === '24h' ||
              data.durationPreset === '48h' ||
              data.durationPreset === '72h' ||
              data.durationPreset === '96h_plus' ||
              data.durationPreset === 'custom'
                ? (data.durationPreset as CompetitionDurationPreset)
                : undefined,
            durationHours:
              typeof data.durationHours === 'number' ? Number(data.durationHours) : undefined,
            endDate: data.endDate ? String(data.endDate) : undefined,
            endTime: data.endTime ? String(data.endTime) : undefined,
            registrationDeadline: data.registrationDeadline
              ? String(data.registrationDeadline)
              : undefined,
            entryFee: Number(data.entryFee || 0),
            currency: data.currency === 'EUR' ? 'EUR' : 'RSD',
            prizes: String(data.prizes || ''),
            rulesAndConditions: String(data.rulesAndConditions || ''),
            maxTeams: Number(data.maxTeams || 10),
            registeredCount:
              typeof data.registeredCount === 'number' ? Math.max(0, data.registeredCount) : undefined,
            invitedAssocCount:
              typeof data.invitedAssocCount === 'number'
                ? Math.max(0, data.invitedAssocCount)
                : undefined,
            eventSponsorName: data.eventSponsorName ? String(data.eventSponsorName) : undefined,
            eventSponsorLogoUrl: data.eventSponsorLogoUrl
              ? String(data.eventSponsorLogoUrl)
              : undefined,
            eventSponsorUrl: data.eventSponsorUrl ? String(data.eventSponsorUrl) : undefined,
            listingTier: parseCompTier(data.listingTier),
            phone: String(data.phone || ''),
            photoDataUrl: data.photoDataUrl ? String(data.photoDataUrl) : undefined,
            resultsSummary: data.resultsSummary ? String(data.resultsSummary) : undefined,
            resultsUpdatedAtIso: resultsTs ? resultsTs.toISOString() : undefined,
            officialReport: parseOfficialReport(data.officialReport),
            ...parseCompetitionLiveFields(data),
            pegDraw: Array.isArray(data.pegDraw)
              ? (data.pegDraw as CompetitionPegAssignment[])
              : undefined,
            pegDrawSectors:
              typeof data.pegDrawSectors === 'number' ? data.pegDrawSectors : undefined,
            pegDrawAtIso: data.pegDrawAt?.toDate
              ? (data.pegDrawAt.toDate() as Date).toISOString()
              : undefined,
            legalDeclarationAccepted: Boolean(data.legalDeclarationAccepted),
            legalDeclarationAtIso: legalTs ? legalTs.toISOString() : undefined,
            approvalStatus: (data.approvalStatus as ApprovalStatus) || 'approved',
            isActive: Boolean(data.isActive),
            createdAtIso: createdTs ? createdTs.toISOString() : undefined,
            createdAtLabel: createdTs
              ? createdTs.toLocaleDateString(locale, {
                  day: 'numeric',
                  month: 'short',
                })
              : undefined,
          };
        });
        setCloudCompetitions(items);
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'competitions')
    );

    const invitationsQuery = query(
      collection(db, 'competition_invitations'),
      where('status', 'in', ['pending', 'accepted'])
    );
    const unsubCompInvitations = onSnapshot(
      invitationsQuery,
      (snapshot) => {
        const items: CompetitionInvitation[] = snapshot.docs.map((d) => {
          const data = d.data();
          const createdTs = data.createdAt?.toDate ? (data.createdAt.toDate() as Date) : null;
          const updatedTs = data.updatedAt?.toDate ? (data.updatedAt.toDate() as Date) : null;
          return {
            id: d.id,
            compId: String(data.compId || ''),
            compTitle: String(data.compTitle || ''),
            eventDate: String(data.eventDate || ''),
            waterName: String(data.waterName || ''),
            city: String(data.city || ''),
            hostAssocId: String(data.hostAssocId || ''),
            hostAssocName: String(data.hostAssocName || ''),
            hostOwnerId: String(data.hostOwnerId || ''),
            targetAssocId: String(data.targetAssocId || ''),
            targetAssocName: String(data.targetAssocName || ''),
            targetAssocOwnerId: String(data.targetAssocOwnerId || ''),
            status:
              data.status === 'accepted'
                ? 'accepted'
                : data.status === 'declined'
                  ? 'declined'
                  : 'pending',
            responseNote: data.responseNote ? String(data.responseNote) : undefined,
            createdAtIso: createdTs ? createdTs.toISOString() : undefined,
            updatedAtIso: updatedTs ? updatedTs.toISOString() : undefined,
          };
        });
        setCloudCompInvitations(items);
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'competition_invitations')
    );

    const sosQuery = query(collection(db, 'sos_alerts'), where('isActive', '==', true));
    const unsubSos = onSnapshot(
      sosQuery,
      (snapshot) => {
        const items: SosAlert[] = snapshot.docs.map((d) => {
          const data = d.data();
          const expTs = data.expiresAt?.toDate ? (data.expiresAt.toDate() as Date) : null;
          const createdTs = data.createdAt?.toDate ? (data.createdAt.toDate() as Date) : null;
          return {
            id: d.id,
            ownerId: String(data.ownerId || ''),
            senderName: String(data.senderName || 'Ribolovac'),
            reason: (data.reason as SosReason) || 'other',
            details: data.details ? String(data.details) : undefined,
            lat: Number(data.lat || 0),
            lng: Number(data.lng || 0),
            isActive: Boolean(data.isActive),
            expiresAtIso: expTs ? expTs.toISOString() : undefined,
            createdAtIso: createdTs ? createdTs.toISOString() : undefined,
          };
        });
        setSosAlerts(items);
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'sos_alerts')
    );

    const leaguesQuery = query(collection(db, 'competition_leagues'), where('isActive', '==', true));
    const unsubLeagues = onSnapshot(
      leaguesQuery,
      (snapshot) => {
        const items: CompetitionLeague[] = snapshot.docs.map((d) => {
          const data = d.data();
          const createdTs = data.createdAt?.toDate ? (data.createdAt.toDate() as Date) : null;
          return {
            id: d.id,
            ownerId: String(data.ownerId || ''),
            scope: data.scope === 'commercial' ? 'commercial' : 'club',
            title: String(data.title || ''),
            seasonYear: Number(data.seasonYear || new Date().getFullYear()),
            discipline: (data.discipline as CompetitionDiscipline) || 'plovak',
            countryCode: data.countryCode ? String(data.countryCode) : undefined,
            organizerName: String(data.organizerName || ''),
            assocId: data.assocId ? String(data.assocId) : undefined,
            roundsCount: Number(data.roundsCount || 4),
            scoringMode: data.scoringMode === 'sector_asc' ? 'sector_asc' : 'points_desc',
            sponsorName: data.sponsorName ? String(data.sponsorName) : undefined,
            bigFishNote: data.bigFishNote ? String(data.bigFishNote) : undefined,
            entries: Array.isArray(data.entries) ? (data.entries as LeagueStandingEntry[]) : [],
            isActive: Boolean(data.isActive),
            createdAtIso: createdTs ? createdTs.toISOString() : undefined,
          };
        });
        setCloudLeagues(items);
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'competition_leagues')
    );

    const federationsQuery = query(
      collection(db, 'national_federations'),
      where('approvalStatus', '==', 'approved')
    );
    const unsubFederations = onSnapshot(
      federationsQuery,
      (snapshot) => {
        const items: NationalFederation[] = snapshot.docs.map((d) => {
          const data = d.data();
          const createdTs = data.createdAt?.toDate ? (data.createdAt.toDate() as Date) : null;
          const legalTs = data.legalDeclarationAt?.toDate
            ? (data.legalDeclarationAt.toDate() as Date)
            : null;
          return {
            id: d.id,
            ownerId: String(data.ownerId || ''),
            name: String(data.name || ''),
            acronym: data.acronym ? String(data.acronym) : undefined,
            countryCode: String(data.countryCode || 'RS'),
            city: String(data.city || ''),
            address: String(data.address || ''),
            representativeName: String(data.representativeName || ''),
            registrationNumber: String(data.registrationNumber || ''),
            phone: String(data.phone || ''),
            email: String(data.email || ''),
            website: data.website ? String(data.website) : undefined,
            managedZones: String(data.managedZones || ''),
            description: data.description ? String(data.description) : undefined,
            legalDeclarationAccepted: Boolean(data.legalDeclarationAccepted),
            legalDeclarationAtIso: legalTs ? legalTs.toISOString() : undefined,
            approvalStatus: (data.approvalStatus as ApprovalStatus) || 'approved',
            isPublicDirectory: Boolean(data.isPublicDirectory),
            ...parseEntityDelegates(data),
            createdAtIso: createdTs ? createdTs.toISOString() : undefined,
          };
        });
        setCloudNationalFederations(items);
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'national_federations')
    );

    const organizersQuery = query(
      collection(db, 'commercial_organizers'),
      where('approvalStatus', '==', 'approved')
    );
    const unsubOrganizers = onSnapshot(
      organizersQuery,
      (snapshot) => {
        const items: CommercialOrganizerProfile[] = snapshot.docs.map((d) => {
          const data = d.data();
          const createdTs = data.createdAt?.toDate ? (data.createdAt.toDate() as Date) : null;
          const legalTs = data.legalDeclarationAt?.toDate
            ? (data.legalDeclarationAt.toDate() as Date)
            : null;
          return {
            id: d.id,
            ownerId: String(data.ownerId || ''),
            organizationName: String(data.organizationName || ''),
            organizerKind: (data.organizerKind as CommercialOrganizerKind) || 'oba',
            contactPerson: String(data.contactPerson || ''),
            waterName: String(data.waterName || ''),
            countryCode: String(data.countryCode || 'RS'),
            city: String(data.city || ''),
            address: String(data.address || ''),
            registrationNumber: data.registrationNumber
              ? String(data.registrationNumber)
              : undefined,
            phone: String(data.phone || ''),
            email: String(data.email || ''),
            website: data.website ? String(data.website) : undefined,
            description: data.description ? String(data.description) : undefined,
            legalDeclarationAccepted: Boolean(data.legalDeclarationAccepted),
            legalDeclarationAtIso: legalTs ? legalTs.toISOString() : undefined,
            approvalStatus: (data.approvalStatus as ApprovalStatus) || 'approved',
            isPublicDirectory: Boolean(data.isPublicDirectory),
            ...parseEntityDelegates(data),
            createdAtIso: createdTs ? createdTs.toISOString() : undefined,
          };
        });
        setCloudCommercialOrganizers(items);
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'commercial_organizers')
    );

    const presenceQuery = query(collection(db, 'water_presence'), where('isOnWater', '==', true));
    const unsubWaterPresence = onSnapshot(
      presenceQuery,
      (snapshot) => {
        const items: WaterPresenceEntry[] = snapshot.docs.map((d) => {
          const data = d.data();
          const updTs = data.updatedAt?.toDate ? (data.updatedAt.toDate() as Date) : null;
          const expTs = data.expiresAt?.toDate ? (data.expiresAt.toDate() as Date) : null;
          return {
            id: d.id,
            ownerId: String(data.ownerId || d.id),
            displayName: String(data.displayName || 'Ribolovac'),
            isOnWater: Boolean(data.isOnWater),
            waterName: String(data.waterName || ''),
            city: data.city ? String(data.city) : undefined,
            countryCode: data.countryCode ? String(data.countryCode) : undefined,
            assocName: data.assocName ? String(data.assocName) : undefined,
            note: data.note ? String(data.note) : undefined,
            updatedAtIso: updTs ? updTs.toISOString() : undefined,
            expiresAtIso: expTs ? expTs.toISOString() : undefined,
          };
        });
        setOnlineWaterEntries(items);
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'water_presence')
    );

    const forumPostsQuery = query(collection(db, 'forum_posts'), where('isActive', '==', true));
    const unsubForumPosts = onSnapshot(
      forumPostsQuery,
      (snapshot) => {
        const items: ForumPost[] = snapshot.docs.map((d) => {
          const data = d.data();
          const createdTs = data.createdAt?.toDate ? (data.createdAt.toDate() as Date) : null;
          const updatedTs = data.updatedAt?.toDate ? (data.updatedAt.toDate() as Date) : null;
          const adminRepliedTs = data.adminRepliedAt?.toDate
            ? (data.adminRepliedAt.toDate() as Date)
            : null;
          const rawRoom = String(data.room || 'opsta_soba');
          const room: ForumRoom =
            rawRoom === 'izvestaji_vode' ||
            rawRoom === 'takmicenja_diskusija' ||
            rawRoom === 'opsta_soba' ||
            rawRoom === 'pitanja_adminu' ||
            rawRoom === 'udruzenja_info' ||
            rawRoom === 'savezi_info' ||
            rawRoom === 'ribocuvari_forum'
              ? rawRoom
              : 'opsta_soba';
          return {
            id: d.id,
            room,
            authorId: String(data.authorId || ''),
            authorName: String(data.authorName || 'Ribolovac'),
            title: String(data.title || ''),
            body: String(data.body || ''),
            countryCode: data.countryCode ? String(data.countryCode) : undefined,
            river: data.river ? String(data.river) : undefined,
            waterCondition: data.waterCondition ? String(data.waterCondition) : undefined,
            baitUsed: data.baitUsed ? String(data.baitUsed) : undefined,
            assocId: data.assocId ? String(data.assocId) : undefined,
            orgName: data.orgName ? String(data.orgName) : undefined,
            orgKind:
              data.orgKind === 'association' ||
              data.orgKind === 'federation' ||
              data.orgKind === 'warden'
                ? data.orgKind
                : undefined,
            photoDataUrl: data.photoDataUrl ? String(data.photoDataUrl) : undefined,
            adminStatus:
              data.adminStatus === 'u_obradi' || data.adminStatus === 'reseno'
                ? data.adminStatus
                : data.adminStatus === 'novo'
                  ? 'novo'
                  : undefined,
            adminReply: data.adminReply ? String(data.adminReply) : undefined,
            adminRepliedAtIso: adminRepliedTs ? adminRepliedTs.toISOString() : undefined,
            isLocked: Boolean(data.isLocked),
            isActive: Boolean(data.isActive),
            replyCount: Math.max(0, Number(data.replyCount || 0)),
            createdAtIso: createdTs ? createdTs.toISOString() : undefined,
            updatedAtIso: updatedTs ? updatedTs.toISOString() : undefined,
          };
        });
        items.sort((a, b) => (b.createdAtIso || '').localeCompare(a.createdAtIso || ''));
        setForumPosts(items);
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'forum_posts')
    );

    return () => {
      unsubShops();
      unsubWardens();
      unsubWardenDirectory();
      unsubAssoc();
      unsubAds();
      unsubWaters();
      unsubCompetitions();
      unsubCompInvitations();
      unsubSos();
      unsubLeagues();
      unsubFederations();
      unsubOrganizers();
      unsubWaterPresence();
      unsubForumPosts();
    };
  }, [locale]);

  // Foreign partner banners & Google AdSense slots listener
  useEffect(() => {
    const bannersTarget = isAdmin
      ? collection(db, 'sponsor_banners')
      : query(collection(db, 'sponsor_banners'), where('isActive', '==', true));
    const unsubBanners = onSnapshot(
      bannersTarget,
      (snapshot) => {
        const items: SponsorBanner[] = snapshot.docs.map((d) => {
          const data = d.data();
          const placement: SponsorBannerPlacement =
            data.placement === 'commercial_waters' ? 'commercial_waters' : 'global';
          return {
            id: d.id,
            brandName: String(data.brandName || ''),
            title: String(data.title || ''),
            subtitle: data.subtitle ? String(data.subtitle) : undefined,
            targetUrl: data.targetUrl ? String(data.targetUrl) : undefined,
            imageUrl: data.imageUrl ? String(data.imageUrl) : undefined,
            slotType: data.slotType === 'google_adsense' ? 'google_adsense' : 'brand_banner',
            placement,
            adClient: data.adClient ? String(data.adClient) : undefined,
            adSlot: data.adSlot ? String(data.adSlot) : undefined,
            countryTag: data.countryTag ? String(data.countryTag) : undefined,
            city: data.city ? String(data.city) : undefined,
            address: data.address ? String(data.address) : undefined,
            shortDescription: data.shortDescription ? String(data.shortDescription) : undefined,
            lat: typeof data.lat === 'number' ? data.lat : undefined,
            lng: typeof data.lng === 'number' ? data.lng : undefined,
            showOnMap: typeof data.showOnMap === 'boolean' ? data.showOnMap : undefined,
            isActive: Boolean(data.isActive),
            createdBy: String(data.createdBy || ''),
          };
        });
        setSponsorBanners(items);
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'sponsor_banners')
    );
    return unsubBanners;
  }, [isAdmin]);

  // Primary vs Delegated Admin Role Listener (admin_roles/{email})
  useEffect(() => {
    if (!authReady || !user || !user.email) {
      setDelegatedAdmins([]);
      setIsDelegatedAdmin(false);
      return;
    }
    const emailLower = user.email.trim().toLowerCase();
    const isVerified = Boolean(
      user.emailVerified || user.providerData.some((p) => p.providerId === 'facebook.com')
    );
    if (!isVerified) {
      setDelegatedAdmins([]);
      setIsDelegatedAdmin(false);
      return;
    }
    if (isPrimaryAdmin) {
      setIsDelegatedAdmin(false);
      const unsubRoles = onSnapshot(
        collection(db, 'admin_roles'),
        (snapshot) => {
          const items: AdminRoleEntry[] = snapshot.docs.map((d) => {
            const data = d.data();
            const createdTs = data.createdAt?.toDate ? (data.createdAt.toDate() as Date) : null;
            return {
              email: String(data.email || d.id),
              grantedBy: String(data.grantedBy || ''),
              note: data.note ? String(data.note) : undefined,
              createdAtIso: createdTs ? createdTs.toISOString() : undefined,
            };
          });
          setDelegatedAdmins(items);
        },
        (error) => handleFirestoreError(error, OperationType.LIST, 'admin_roles')
      );
      return unsubRoles;
    }

    setDelegatedAdmins([]);
    const unsubMyRole = onSnapshot(
      doc(db, 'admin_roles', emailLower),
      (snap) => {
        setIsDelegatedAdmin(snap.exists());
      },
      () => {
        setIsDelegatedAdmin(false);
      }
    );
    return unsubMyRole;
  }, [authReady, user, isPrimaryAdmin]);

  // Super Admin listeners for all competitions, tackle shops and fish warden / association president registrations
  useEffect(() => {
    if (!authReady || !isAdmin) {
      setAdminCloudCompetitions([]);
      setAdminCloudShops([]);
      setAdminWardenProfiles([]);
      setAdminClassifiedReports([]);
      setAdminShopReports([]);
      setAdminCompetitionReports([]);
      setAdminArchivedClassifieds([]);
      setAdminAiModerationLogs([]);
      return;
    }

    const unsubAdminShops = onSnapshot(
      collection(db, 'tackle_shops'),
      (snapshot) => {
        const items: TackleShop[] = snapshot.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            ownerId: String(data.ownerId || ''),
            name: String(data.name || ''),
            taxId: data.taxId ? String(data.taxId) : undefined,
            contactEmail: data.contactEmail ? String(data.contactEmail) : undefined,
            river: String(data.river || ''),
            city: String(data.city || ''),
            countryCode: data.countryCode ? String(data.countryCode) : undefined,
            countryName: data.countryName ? String(data.countryName) : undefined,
            address: data.address ? String(data.address) : undefined,
            phone: data.phone ? String(data.phone) : undefined,
            hasViber: Boolean(data.hasViber),
            hasWhatsApp: Boolean(data.hasWhatsApp),
            lat: Number(data.lat || 0),
            lng: Number(data.lng || 0),
            showOnMap: data.showOnMap !== undefined ? Boolean(data.showOnMap) : true,
            dailyOffer: data.dailyOffer ? String(data.dailyOffer) : undefined,
            offerUpdatedAt: data.offerUpdatedAt ? String(data.offerUpdatedAt) : undefined,
            photoDataUrl: data.photoDataUrl ? String(data.photoDataUrl) : undefined,
            videoUrl: data.videoUrl ? String(data.videoUrl) : undefined,
            websiteUrl: data.websiteUrl ? String(data.websiteUrl) : undefined,
            allowMessages:
              data.allowMessages !== undefined ? Boolean(data.allowMessages) : true,
            isPromoted: Boolean(data.isPromoted),
            adApprovalStatus: (data.adApprovalStatus as ApprovalStatus) || 'pending',
            adDurationDays:
              data.adDurationDays !== undefined ? Number(data.adDurationDays) : undefined,
            adExpiresAtIso: data.adExpiresAt?.toDate
              ? (data.adExpiresAt.toDate() as Date).toISOString()
              : undefined,
            vipBannerRequested: Boolean(data.vipBannerRequested),
            vipBannerActive: Boolean(data.vipBannerActive),
            vipBannerDurationDays:
              data.vipBannerDurationDays !== undefined
                ? Number(data.vipBannerDurationDays)
                : undefined,
            vipBannerExpiresAtIso: data.vipBannerExpiresAt?.toDate
              ? (data.vipBannerExpiresAt.toDate() as Date).toISOString()
              : undefined,
            vipBannerClicks:
              data.vipBannerClicks !== undefined ? Number(data.vipBannerClicks) : 0,
            rulesAccepted: Boolean(data.rulesAccepted),
            legalDeclarationAccepted: Boolean(data.legalDeclarationAccepted),
            legalDeclarationAtIso: data.legalDeclarationAt?.toDate
              ? (data.legalDeclarationAt.toDate() as Date).toISOString()
              : undefined,
            isPublic: Boolean(data.isPublic),
          };
        });
        setAdminCloudShops(items);
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'tackle_shops')
    );

    const unsubAdminComps = onSnapshot(
      collection(db, 'competitions'),
      (snapshot) => {
        const items: FishingCompetition[] = snapshot.docs.map((d) => {
          const data = d.data();
          const createdTs = data.createdAt?.toDate ? (data.createdAt.toDate() as Date) : null;
          const resultsTs = data.resultsUpdatedAt?.toDate
            ? (data.resultsUpdatedAt.toDate() as Date)
            : null;
          const legalTs = data.legalDeclarationAt?.toDate
            ? (data.legalDeclarationAt.toDate() as Date)
            : null;
          return {
            id: d.id,
            ownerId: String(data.ownerId || ''),
            organizerName: String(data.organizerName || ''),
            assocId: data.assocId ? String(data.assocId) : undefined,
            organizerEntityId: data.organizerEntityId ? String(data.organizerEntityId) : undefined,
            competitionScope:
              data.competitionScope === 'udruzenje' ||
              data.competitionScope === 'asocijacija' ||
              data.competitionScope === 'komercijalno'
                ? data.competitionScope
                : undefined,
            eventKind:
              data.eventKind === 'asocijacija_kup'
                ? 'asocijacija_kup'
                : data.eventKind === 'kup'
                  ? 'kup'
                  : 'takmicenje',
            discipline: (data.discipline as CompetitionDiscipline) || 'plovak',
            customDiscipline: data.customDiscipline ? String(data.customDiscipline) : undefined,
            title: String(data.title || ''),
            waterName: String(data.waterName || ''),
            countryCode: data.countryCode ? String(data.countryCode) : undefined,
            countryName: data.countryName ? String(data.countryName) : undefined,
            city: String(data.city || ''),
            ...(typeof data.lat === 'number' ? { lat: data.lat } : {}),
            ...(typeof data.lng === 'number' ? { lng: data.lng } : {}),
            showOnMap: typeof data.showOnMap === 'boolean' ? data.showOnMap : true,
            eventDate: String(data.eventDate || ''),
            startTime: data.startTime ? String(data.startTime) : undefined,
            durationPreset:
              data.durationPreset === 'jednodnevno' ||
              data.durationPreset === '24h' ||
              data.durationPreset === '48h' ||
              data.durationPreset === '72h' ||
              data.durationPreset === '96h_plus' ||
              data.durationPreset === 'custom'
                ? (data.durationPreset as CompetitionDurationPreset)
                : undefined,
            durationHours:
              typeof data.durationHours === 'number' ? Number(data.durationHours) : undefined,
            endDate: data.endDate ? String(data.endDate) : undefined,
            endTime: data.endTime ? String(data.endTime) : undefined,
            registrationDeadline: data.registrationDeadline
              ? String(data.registrationDeadline)
              : undefined,
            entryFee: Number(data.entryFee || 0),
            currency: data.currency === 'EUR' ? 'EUR' : 'RSD',
            prizes: String(data.prizes || ''),
            rulesAndConditions: String(data.rulesAndConditions || ''),
            maxTeams: Number(data.maxTeams || 10),
            registeredCount:
              typeof data.registeredCount === 'number' ? Math.max(0, data.registeredCount) : undefined,
            invitedAssocCount:
              typeof data.invitedAssocCount === 'number'
                ? Math.max(0, data.invitedAssocCount)
                : undefined,
            eventSponsorName: data.eventSponsorName ? String(data.eventSponsorName) : undefined,
            eventSponsorLogoUrl: data.eventSponsorLogoUrl
              ? String(data.eventSponsorLogoUrl)
              : undefined,
            eventSponsorUrl: data.eventSponsorUrl ? String(data.eventSponsorUrl) : undefined,
            listingTier:
              data.listingTier === 'paid_featured' ||
              data.listingTier === 'paid_standard' ||
              data.listingTier === 'demo_free'
                ? data.listingTier
                : undefined,
            phone: String(data.phone || ''),
            photoDataUrl: data.photoDataUrl ? String(data.photoDataUrl) : undefined,
            resultsSummary: data.resultsSummary ? String(data.resultsSummary) : undefined,
            resultsUpdatedAtIso: resultsTs ? resultsTs.toISOString() : undefined,
            officialReport: parseOfficialReport(data.officialReport),
            ...parseCompetitionLiveFields(data),
            pegDraw: Array.isArray(data.pegDraw)
              ? (data.pegDraw as CompetitionPegAssignment[])
              : undefined,
            pegDrawSectors:
              typeof data.pegDrawSectors === 'number' ? data.pegDrawSectors : undefined,
            pegDrawAtIso: data.pegDrawAt?.toDate
              ? (data.pegDrawAt.toDate() as Date).toISOString()
              : undefined,
            legalDeclarationAccepted: Boolean(data.legalDeclarationAccepted),
            legalDeclarationAtIso: legalTs ? legalTs.toISOString() : undefined,
            approvalStatus: data.approvalStatus
              ? (data.approvalStatus as ApprovalStatus)
              : 'pending',
            isActive: Boolean(data.isActive),
            createdAtIso: createdTs ? createdTs.toISOString() : undefined,
            createdAtLabel: createdTs
              ? createdTs.toLocaleDateString(locale, {
                  day: 'numeric',
                  month: 'short',
                })
              : undefined,
          };
        });
        setAdminCloudCompetitions(items);
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'competitions')
    );

    const unsubAdminWardens = onSnapshot(
      collection(db, 'warden_profiles'),
      (snapshot) => {
        const items: WardenProfile[] = snapshot.docs.map((d) => {
          const data = d.data();
          const createdTs = data.createdAt?.toDate ? (data.createdAt.toDate() as Date) : null;
          return {
            id: d.id,
            ownerId: String(data.ownerId || d.id),
            role: data.role === 'predsednik_udruzenja' ? 'predsednik_udruzenja' : 'ribocuvar',
            fullName: String(data.fullName || ''),
            serviceOrAssocName: String(data.serviceOrAssocName || ''),
            assocId: data.assocId ? String(data.assocId) : undefined,
            countryCode: data.countryCode ? String(data.countryCode) : undefined,
            river: String(data.river || ''),
            sector: String(data.sector || ''),
            phone: String(data.phone || ''),
            badgeNumber: data.badgeNumber ? String(data.badgeNumber) : undefined,
            photoDataUrl: data.photoDataUrl ? String(data.photoDataUrl) : undefined,
            badgePhotoDataUrl: data.badgePhotoDataUrl ? String(data.badgePhotoDataUrl) : undefined,
            legalDeclarationAccepted: Boolean(data.legalDeclarationAccepted),
            legalDeclarationAtIso: data.legalDeclarationAt?.toDate
              ? (data.legalDeclarationAt.toDate() as Date).toISOString()
              : undefined,
            approvalStatus: (data.approvalStatus as ApprovalStatus) || 'pending',
            ...parseEntityDelegates(data),
            createdAtIso: createdTs ? createdTs.toISOString() : undefined,
            updatedAtIso: data.updatedAt?.toDate
              ? (data.updatedAt.toDate() as Date).toISOString()
              : undefined,
          };
        });
        setAdminWardenProfiles(items);
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'warden_profiles')
    );

    const unsubAdminReports = onSnapshot(
      collection(db, 'classified_ad_reports'),
      (snapshot) => {
        const items: ClassifiedAdReport[] = snapshot.docs.map((d) => {
          const data = d.data();
          const createdTs = data.createdAt?.toDate ? (data.createdAt.toDate() as Date) : null;
          return {
            id: d.id,
            adId: String(data.adId || ''),
            adTitle: String(data.adTitle || ''),
            adOwnerId: String(data.adOwnerId || ''),
            adAuthorName: String(data.adAuthorName || 'Ribolovac'),
            reporterId: String(data.reporterId || ''),
            reporterName: String(data.reporterName || 'Ribolovac'),
            reason: (data.reason as ClassifiedAdReportReason) || 'prevara',
            details: data.details ? String(data.details) : undefined,
            status:
              data.status === 'resolved'
                ? 'resolved'
                : data.status === 'dismissed'
                  ? 'dismissed'
                  : 'open',
            createdAtIso: createdTs ? createdTs.toISOString() : undefined,
          };
        });
        setAdminClassifiedReports(items);
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'classified_ad_reports')
    );

    const unsubAdminArchivedAds = onSnapshot(
      query(collection(db, 'classified_ads'), where('isDeleted', '==', true)),
      (snapshot) => {
        const items: ClassifiedAd[] = snapshot.docs.map((d) => {
          const data = d.data();
          const createdTs = data.createdAt?.toDate ? (data.createdAt.toDate() as Date) : null;
          const validCategories: ClassifiedAdCategory[] = [
            'stapovi',
            'masinice',
            'camci_pente',
            'sonari',
            'mamci_prihrana',
            'garderoba_kamp',
            'ostalo',
          ];
          const rawCategory = String(data.category || '');
          const category: ClassifiedAdCategory = validCategories.includes(
            rawCategory as ClassifiedAdCategory
          )
            ? (rawCategory as ClassifiedAdCategory)
            : 'ostalo';
          const rawPhotos: string[] = Array.isArray(data.photos)
            ? data.photos
                .filter((p: unknown): p is string => typeof p === 'string' && p.length > 0)
                .slice(0, 3)
            : data.photoDataUrl
              ? [String(data.photoDataUrl)]
              : [];
          return {
            id: d.id,
            ownerId: String(data.ownerId || ''),
            authorName: String(data.authorName || 'Ribolovac'),
            adType: data.adType === 'kupujem' ? 'kupujem' : 'prodajem',
            category,
            title: String(data.title || ''),
            description: String(data.description || ''),
            priceRsd: Number(data.priceRsd || 0),
            currency: data.currency === 'EUR' ? 'EUR' : 'RSD',
            phone: String(data.phone || ''),
            hasViber: Boolean(data.hasViber),
            hasWhatsApp: Boolean(data.hasWhatsApp),
            countryCode: data.countryCode ? String(data.countryCode) : undefined,
            countryName: data.countryName ? String(data.countryName) : undefined,
            city: data.city ? String(data.city) : undefined,
            photoDataUrl: rawPhotos[0] || (data.photoDataUrl ? String(data.photoDataUrl) : undefined),
            photos: rawPhotos.length > 0 ? rawPhotos : undefined,
            isActive: Boolean(data.isActive),
            isDeleted: Boolean(data.isDeleted),
            deletedAtIso: data.deletedAt?.toDate
              ? (data.deletedAt.toDate() as Date).toISOString()
              : undefined,
            deletedBy: data.deletedBy ? String(data.deletedBy) : undefined,
            retainUntilIso: data.retainUntil?.toDate
              ? (data.retainUntil.toDate() as Date).toISOString()
              : undefined,
            rulesAccepted: Boolean(data.rulesAccepted),
            legalDeclarationAccepted: Boolean(data.legalDeclarationAccepted),
            legalDeclarationAtIso: data.legalDeclarationAt?.toDate
              ? (data.legalDeclarationAt.toDate() as Date).toISOString()
              : undefined,
            expiresAtIso: data.expiresAt?.toDate
              ? (data.expiresAt.toDate() as Date).toISOString()
              : createdTs
                ? new Date(createdTs.getTime() + 30 * 24 * 60 * 60 * 1000).toISOString()
                : undefined,
            createdAtIso: createdTs ? createdTs.toISOString() : undefined,
          };
        });
        setAdminArchivedClassifieds(items);
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'classified_ads')
    );

    const unsubAdminShopReports = onSnapshot(
      collection(db, 'shop_ad_reports'),
      (snapshot) => {
        const items: ShopAdReport[] = snapshot.docs.map((d) => {
          const data = d.data();
          const createdTs = data.createdAt?.toDate ? (data.createdAt.toDate() as Date) : null;
          return {
            id: d.id,
            shopId: String(data.shopId || ''),
            shopName: String(data.shopName || ''),
            shopOwnerId: String(data.shopOwnerId || ''),
            shopTaxId: data.shopTaxId ? String(data.shopTaxId) : undefined,
            reporterId: String(data.reporterId || ''),
            reporterName: String(data.reporterName || 'Ribolovac'),
            reason: (data.reason as ShopAdReportReason) || 'obmanjujuca_ponuda',
            details: data.details ? String(data.details) : undefined,
            status:
              data.status === 'resolved'
                ? 'resolved'
                : data.status === 'dismissed'
                  ? 'dismissed'
                  : 'open',
            createdAtIso: createdTs ? createdTs.toISOString() : undefined,
          };
        });
        setAdminShopReports(items);
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'shop_ad_reports')
    );

    const unsubAdminCompReports = onSnapshot(
      collection(db, 'competition_reports'),
      (snapshot) => {
        const items: CompetitionReport[] = snapshot.docs.map((d) => {
          const data = d.data();
          const createdTs = data.createdAt?.toDate ? (data.createdAt.toDate() as Date) : null;
          return {
            id: d.id,
            compId: String(data.compId || ''),
            compTitle: String(data.compTitle || ''),
            compOwnerId: String(data.compOwnerId || ''),
            organizerName: String(data.organizerName || ''),
            reporterId: String(data.reporterId || ''),
            reporterName: String(data.reporterName || 'Ribolovac'),
            reason: (data.reason as CompetitionReportReason) || 'lazno_takmicenje',
            details: data.details ? String(data.details) : undefined,
            status:
              data.status === 'resolved'
                ? 'resolved'
                : data.status === 'dismissed'
                  ? 'dismissed'
                  : 'open',
            createdAtIso: createdTs ? createdTs.toISOString() : undefined,
          };
        });
        setAdminCompetitionReports(items);
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'competition_reports')
    );

    const unsubAdminFederations = onSnapshot(
      collection(db, 'national_federations'),
      (snapshot) => {
        const items: NationalFederation[] = snapshot.docs.map((d) => {
          const data = d.data();
          const createdTs = data.createdAt?.toDate ? (data.createdAt.toDate() as Date) : null;
          const legalTs = data.legalDeclarationAt?.toDate
            ? (data.legalDeclarationAt.toDate() as Date)
            : null;
          return {
            id: d.id,
            ownerId: String(data.ownerId || ''),
            name: String(data.name || ''),
            acronym: data.acronym ? String(data.acronym) : undefined,
            countryCode: String(data.countryCode || 'RS'),
            city: String(data.city || ''),
            address: String(data.address || ''),
            representativeName: String(data.representativeName || ''),
            registrationNumber: String(data.registrationNumber || ''),
            phone: String(data.phone || ''),
            email: String(data.email || ''),
            website: data.website ? String(data.website) : undefined,
            managedZones: String(data.managedZones || ''),
            description: data.description ? String(data.description) : undefined,
            legalDeclarationAccepted: Boolean(data.legalDeclarationAccepted),
            legalDeclarationAtIso: legalTs ? legalTs.toISOString() : undefined,
            approvalStatus: (data.approvalStatus as ApprovalStatus) || 'pending',
            isPublicDirectory: Boolean(data.isPublicDirectory),
            ...parseEntityDelegates(data),
            createdAtIso: createdTs ? createdTs.toISOString() : undefined,
            updatedAtIso: data.updatedAt?.toDate
              ? (data.updatedAt.toDate() as Date).toISOString()
              : undefined,
          };
        });
        setAdminNationalFederations(items);
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'national_federations')
    );

    const unsubAdminOrganizers = onSnapshot(
      collection(db, 'commercial_organizers'),
      (snapshot) => {
        const items: CommercialOrganizerProfile[] = snapshot.docs.map((d) => {
          const data = d.data();
          const createdTs = data.createdAt?.toDate ? (data.createdAt.toDate() as Date) : null;
          const legalTs = data.legalDeclarationAt?.toDate
            ? (data.legalDeclarationAt.toDate() as Date)
            : null;
          return {
            id: d.id,
            ownerId: String(data.ownerId || ''),
            organizationName: String(data.organizationName || ''),
            organizerKind: (data.organizerKind as CommercialOrganizerKind) || 'oba',
            contactPerson: String(data.contactPerson || ''),
            waterName: String(data.waterName || ''),
            countryCode: String(data.countryCode || 'RS'),
            city: String(data.city || ''),
            address: String(data.address || ''),
            registrationNumber: data.registrationNumber
              ? String(data.registrationNumber)
              : undefined,
            phone: String(data.phone || ''),
            email: String(data.email || ''),
            website: data.website ? String(data.website) : undefined,
            description: data.description ? String(data.description) : undefined,
            legalDeclarationAccepted: Boolean(data.legalDeclarationAccepted),
            legalDeclarationAtIso: legalTs ? legalTs.toISOString() : undefined,
            approvalStatus: (data.approvalStatus as ApprovalStatus) || 'pending',
            isPublicDirectory: Boolean(data.isPublicDirectory),
            ...parseEntityDelegates(data),
            createdAtIso: createdTs ? createdTs.toISOString() : undefined,
            updatedAtIso: data.updatedAt?.toDate
              ? (data.updatedAt.toDate() as Date).toISOString()
              : undefined,
          };
        });
        setAdminCommercialOrganizers(items);
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'commercial_organizers')
    );

    const unsubAdminAiLogs = onSnapshot(
      collection(db, 'ai_moderation_logs'),
      (snapshot) => {
        const items: AiModerationLog[] = snapshot.docs.map((d) => {
          const data = d.data();
          const createdTs = data.createdAt?.toDate ? (data.createdAt.toDate() as Date) : null;
          return {
            id: d.id,
            userId: String(data.userId || ''),
            userName: String(data.userName || 'Ribolovac'),
            room: (data.room as AiModerationLog['room']) || 'opsta_soba',
            category: (data.category as Exclude<AiModerationCategory, 'ok'>) || 'spam',
            reason: String(data.reason || ''),
            excerpt: String(data.excerpt || ''),
            createdAtIso: createdTs ? createdTs.toISOString() : undefined,
          };
        });
        items.sort((a, b) => (b.createdAtIso || '').localeCompare(a.createdAtIso || ''));
        setAdminAiModerationLogs(items);
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'ai_moderation_logs')
    );

    return () => {
      unsubAdminShops();
      unsubAdminComps();
      unsubAdminWardens();
      unsubAdminReports();
      unsubAdminShopReports();
      unsubAdminCompReports();
      unsubAdminArchivedAds();
      unsubAdminFederations();
      unsubAdminOrganizers();
      unsubAdminAiLogs();
    };
  }, [authReady, isAdmin, locale]);

  // Firestore real-time listeners + profile sync + guest-to-cloud migration
  useEffect(() => {
    if (!authReady || !user) {
      migratedForUidRef.current = null;
      setCloudCatches([]);
      setCloudLicenses([]);
      setCloudSpots([]);
      setCloudFeedings([]);
      setCloudGear([]);
      setCloudSessions([]);
      setCloudChecklist([]);
      setCloudExpenses([]);
      setMyCloudShops([]);
      setMyCloudClassifieds([]);
      setMyCloudWaters([]);
      setMyCloudCompetitions([]);
      setMyTargetCompInvitations([]);
      setCloudRegistrationsByComp({});
      setMyWardenProfile(null);
      setDelegatedWardenProfiles([]);
      setSelectedStatsWardenUid('');
      setMyNationalFederations([]);
      setMyCommercialOrganizers([]);
      setMyWaterPresence(null);
      setMemberships([]);
      setAssocMembers([]);
      setSelectedAssocId('');
      setAssociationPosts([]);
      setAdminJoinCode(null);
      setAssociationRoster([]);
      setAssociationInvites([]);
      setWardenPatrolLogs([]);
      setCommercialTeamRecords([]);
      setMyAiModerationLogs([]);
      return;
    }

    const syncUserProfileAndGuestData = async () => {
      if (migratedForUidRef.current === user.uid) return;
      migratedForUidRef.current = user.uid;

      const userRef = doc(db, 'users', user.uid);
      try {
        const userSnap = await getDoc(userRef);
        if (userSnap.exists()) {
          const data = userSnap.data();
          const savedStationId = data.defaultStationId ? String(data.defaultStationId) : '';
          const knownStations = [...loadSavedCustomStations(), ...DEFAULT_RIVER_STATIONS];
          if (savedStationId && knownStations.some((s) => s.id === savedStationId)) {
            setActiveStationId(savedStationId);
            localStorage.setItem(LOCAL_STATION_ID_KEY, savedStationId);
          }
          const savedLang = data.preferredLanguage;
          if (isValidLangCode(savedLang)) {
            setLang(savedLang);
          }
          if (typeof data.preferredCountryCode === 'string' && data.preferredCountryCode.length >= 2) {
            setActiveAdCountryCode(data.preferredCountryCode);
          }
          if (Array.isArray(data.favoriteSpecies)) {
            const favs = data.favoriteSpecies.filter((x: unknown): x is string => typeof x === 'string').slice(0, 8);
            setFavoriteSpecies(favs);
          }
          if (typeof data.onboardingCompleted === 'boolean') {
            setOnboardingCompleted(data.onboardingCompleted);
          }
          if (
            typeof data.muteShopOffers === 'boolean' ||
            typeof data.muteWardenAlerts === 'boolean' ||
            typeof data.muteAssocAlerts === 'boolean' ||
            typeof data.muteCommunityAlerts === 'boolean'
          ) {
            setNotificationPrefs((prev) => ({
              muteShopOffers:
                typeof data.muteShopOffers === 'boolean'
                  ? data.muteShopOffers
                  : prev.muteShopOffers,
              muteWardenAlerts:
                typeof data.muteWardenAlerts === 'boolean'
                  ? data.muteWardenAlerts
                  : prev.muteWardenAlerts,
              muteAssocAlerts:
                typeof data.muteAssocAlerts === 'boolean'
                  ? data.muteAssocAlerts
                  : prev.muteAssocAlerts,
              muteCommunityAlerts:
                typeof data.muteCommunityAlerts === 'boolean'
                  ? data.muteCommunityAlerts
                  : prev.muteCommunityAlerts,
            }));
          }
        } else {
          await setDoc(userRef, {
            ownerId: user.uid,
            displayName: (user.displayName || 'Ribolovac').slice(0, 80),
            defaultStationId: activeStationId.slice(0, 64),
            preferredLanguage: lang,
            muteShopOffers: notificationPrefs.muteShopOffers,
            muteWardenAlerts: notificationPrefs.muteWardenAlerts,
            muteAssocAlerts: notificationPrefs.muteAssocAlerts,
            muteCommunityAlerts: notificationPrefs.muteCommunityAlerts,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `users/${user.uid}`);
      }

      // Migrate any guest-only items created prior to sign-in (items without ownerId)
      const safeId = (rawId: string, prefix: string) =>
        /^[a-zA-Z0-9_\-]{1,128}$/.test(rawId) ? rawId : makeSafeId(prefix);

      let migratedCount = 0;

      const guestCatches = localCatches.filter((c) => !c.ownerId);
      for (const c of guestCatches) {
        const id = safeId(c.id, 'catch');
        const path = `users/${user.uid}/catches`;
        const safeWeight = Math.min(500, Math.max(0.01, Number(c.weightKg) || 0.1));
        const safeLength = Math.min(500, Math.max(1, Number(c.lengthCm) || 35));
        const payload: Record<string, unknown> = {
          ownerId: user.uid,
          species: (c.species.trim() || 'Nepoznata vrsta').slice(0, 80),
          weightKg: safeWeight,
          lengthCm: safeLength,
          caughtAt: (c.caughtAt || new Date().toISOString()).slice(0, 40),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        if (c.locationName?.trim()) {
          payload.locationName = c.locationName.trim().slice(0, 120);
        }
        if (c.lat !== undefined) payload.lat = c.lat;
        if (c.lng !== undefined) payload.lng = c.lng;
        if (c.photoDataUrl && c.photoDataUrl.length <= 450000) payload.photoDataUrl = c.photoDataUrl;
        if (c.extraPhotosCount !== undefined) payload.extraPhotosCount = c.extraPhotosCount;
        if (c.hasVideo !== undefined) payload.hasVideo = c.hasVideo;
        if (c.baitUsed) payload.baitUsed = c.baitUsed.slice(0, 100);
        if (c.gearUsed) payload.gearUsed = c.gearUsed.slice(0, 100);
        if (c.notes) payload.notes = c.notes.slice(0, 500);
        if (c.weatherSummary) payload.weatherSummary = c.weatherSummary.slice(0, 160);
        if (c.sessionId && /^[a-zA-Z0-9_\-]{1,128}$/.test(c.sessionId)) {
          payload.sessionId = c.sessionId;
        }
        try {
          await setDoc(doc(db, path, id), payload);
          migratedCount += 1;
        } catch (error) {
          handleFirestoreError(error, OperationType.WRITE, `${path}/${id}`);
        }
      }

      const guestLicenses = localLicenses.filter((l) => !l.ownerId);
      for (const l of guestLicenses) {
        const id = safeId(l.id, 'lic');
        const path = `users/${user.uid}/licenses`;
        const payload: Record<string, unknown> = {
          ownerId: user.uid,
          licenseNumber: l.licenseNumber.slice(0, 60),
          holderName: l.holderName.slice(0, 100),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        if (l.issuer) payload.issuer = l.issuer.slice(0, 120);
        if (l.fishingArea) payload.fishingArea = l.fishingArea.slice(0, 120);
        if (l.category) payload.category = l.category.slice(0, 80);
        if (l.validUntil) payload.validUntil = l.validUntil.slice(0, 40);
        if (l.photoDataUrl && l.photoDataUrl.length <= 450000) payload.photoDataUrl = l.photoDataUrl;
        try {
          await setDoc(doc(db, path, id), payload);
          migratedCount += 1;
        } catch (error) {
          handleFirestoreError(error, OperationType.WRITE, `${path}/${id}`);
        }
      }

      const guestSpots = localSpots.filter((s) => !s.ownerId);
      for (const s of guestSpots) {
        const id = safeId(s.id, 'spot');
        const path = `users/${user.uid}/spots`;
        const payload: Record<string, unknown> = {
          ownerId: user.uid,
          name: s.name.slice(0, 100),
          category: s.category,
          lat: s.lat,
          lng: s.lng,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        if (s.river) payload.river = s.river.slice(0, 80);
        if (s.depthM !== undefined) payload.depthM = s.depthM;
        if (s.notes) payload.notes = s.notes.slice(0, 400);
        try {
          await setDoc(doc(db, path, id), payload);
          migratedCount += 1;
        } catch (error) {
          handleFirestoreError(error, OperationType.WRITE, `${path}/${id}`);
        }
      }

      const guestGear = localGear.filter((g) => !g.ownerId);
      for (const g of guestGear) {
        const id = safeId(g.id, 'gear');
        const path = `users/${user.uid}/gear`;
        const payload: Record<string, unknown> = {
          ownerId: user.uid,
          kind: g.kind,
          name: g.name.slice(0, 100),
          catchesCount: g.catchesCount,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        if (g.specs) payload.specs = g.specs.slice(0, 120);
        if (g.notes) payload.notes = g.notes.slice(0, 300);
        try {
          await setDoc(doc(db, path, id), payload);
          migratedCount += 1;
        } catch (error) {
          handleFirestoreError(error, OperationType.WRITE, `${path}/${id}`);
        }
      }

      const guestSessions = localSessions.filter((ses) => !ses.ownerId);
      for (const ses of guestSessions) {
        const id = safeId(ses.id, 'ses');
        const path = `users/${user.uid}/sessions`;
        const payload: Record<string, unknown> = {
          ownerId: user.uid,
          title: ses.title.slice(0, 120),
          river: ses.river.slice(0, 80),
          startedAt: ses.startedAt,
          durationHours: ses.durationHours,
          catchesCount: ses.catchesCount,
          totalWeightKg: ses.totalWeightKg,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        if (ses.baitUsed) payload.baitUsed = ses.baitUsed.slice(0, 120);
        if (ses.gearUsed) payload.gearUsed = ses.gearUsed.slice(0, 120);
        if (ses.species) payload.species = ses.species.slice(0, 80);
        if (ses.weatherSummary) payload.weatherSummary = ses.weatherSummary.slice(0, 160);
        if (ses.notes) payload.notes = ses.notes.slice(0, 500);
        try {
          await setDoc(doc(db, path, id), payload);
          migratedCount += 1;
        } catch (error) {
          handleFirestoreError(error, OperationType.WRITE, `${path}/${id}`);
        }
      }

      let cloudChecklistEmpty = false;
      try {
        const existingChkSnap = await getDocs(collection(db, `users/${user.uid}/checklist`));
        cloudChecklistEmpty = existingChkSnap.empty;
      } catch {
        cloudChecklistEmpty = false;
      }

      const guestChecklist = localChecklist.filter(
        (chk) => !chk.ownerId && (cloudChecklistEmpty || !chk.id.startsWith('chk_def_') || chk.checked)
      );
      for (const chk of guestChecklist) {
        const id = safeId(chk.id, 'chk');
        const path = `users/${user.uid}/checklist`;
        try {
          await setDoc(doc(db, path, id), {
            ownerId: user.uid,
            label: (chk.label.trim() || 'Stavka opreme').slice(0, 120),
            checked: chk.checked,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          if (!chk.id.startsWith('chk_def_') || chk.checked) {
            migratedCount += 1;
          }
        } catch (error) {
          handleFirestoreError(error, OperationType.WRITE, `${path}/${id}`);
        }
      }

      const guestExpenses = localExpenses.filter((exp) => !exp.ownerId);
      for (const exp of guestExpenses) {
        const id = safeId(exp.id, 'exp');
        const path = `users/${user.uid}/expenses`;
        try {
          await setDoc(doc(db, path, id), {
            ownerId: user.uid,
            title: exp.title.slice(0, 120),
            category: exp.category,
            amountRsd: exp.amountRsd,
            spentAt: exp.spentAt,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          migratedCount += 1;
        } catch (error) {
          handleFirestoreError(error, OperationType.WRITE, `${path}/${id}`);
        }
      }

      const guestFeedings = localFeedings.filter((f) => !f.ownerId);
      for (const f of guestFeedings) {
        const id = safeId(f.id, 'feed');
        const path = `users/${user.uid}/feedings`;
        const payload: Record<string, unknown> = {
          ownerId: user.uid,
          river: f.river.slice(0, 80),
          spotName: f.spotName.slice(0, 100),
          baitMix: f.baitMix.slice(0, 160),
          fedAt: f.fedAt.slice(0, 40),
          intervalMinutes: Math.min(1440, Math.max(1, Number(f.intervalMinutes) || 45)),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        if (f.spotId) payload.spotId = f.spotId.slice(0, 128);
        if (f.amountNote) payload.amountNote = f.amountNote.slice(0, 80);
        if (f.notes) payload.notes = f.notes.slice(0, 300);
        try {
          await setDoc(doc(db, path, id), payload);
          migratedCount += 1;
        } catch (error) {
          handleFirestoreError(error, OperationType.WRITE, `${path}/${id}`);
        }
      }

      const canWritePublic = Boolean(
        user.emailVerified || user.providerData.some((p) => p.providerId === 'facebook.com')
      );

      const guestShops = localShops.filter((s) => s.ownerId === 'local');
      if (canWritePublic && guestShops.length > 0) {
        for (const sh of guestShops) {
          if (!sh.taxId || sh.taxId.trim().length < 4 || !sh.rulesAccepted || !sh.legalDeclarationAccepted) {
            continue;
          }
          const id = safeId(sh.id, 'shop');
          const payload: Record<string, unknown> = {
            ownerId: user.uid,
            name: sh.name.slice(0, 100),
            taxId: sh.taxId.trim().slice(0, 40),
            river: (sh.river || '').slice(0, 80),
            city: sh.city.slice(0, 80),
            lat: sh.lat,
            lng: sh.lng,
            hasViber: Boolean(sh.hasViber),
            hasWhatsApp: Boolean(sh.hasWhatsApp),
            allowMessages: sh.allowMessages !== false,
            isPromoted: Boolean(sh.isPromoted),
            adApprovalStatus: isAdmin ? 'approved' : 'pending',
            rulesAccepted: true,
            legalDeclarationAccepted: true,
            legalDeclarationAt: serverTimestamp(),
            isPublic: true,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          };
          if (sh.contactEmail) payload.contactEmail = sh.contactEmail.slice(0, 120);
          if (sh.countryCode) payload.countryCode = sh.countryCode.slice(0, 8);
          if (sh.countryName) payload.countryName = sh.countryName.slice(0, 80);
          if (sh.address) payload.address = sh.address.slice(0, 140);
          if (sh.phone) payload.phone = sh.phone.slice(0, 40);
          if (sh.dailyOffer) payload.dailyOffer = sh.dailyOffer.slice(0, 280);
          if (sh.offerUpdatedAt) payload.offerUpdatedAt = sh.offerUpdatedAt.slice(0, 40);
          if (sh.photoDataUrl && sh.photoDataUrl.length <= 450000) {
            payload.photoDataUrl = sh.photoDataUrl;
          }
          if (sh.videoUrl && sh.videoUrl.length <= 360000) {
            payload.videoUrl = sh.videoUrl;
          }
          if (sh.websiteUrl && sh.websiteUrl.length <= 300) {
            payload.websiteUrl = sh.websiteUrl;
          }
          try {
            await setDoc(doc(db, 'tackle_shops', id), payload);
            migratedCount += 1;
          } catch (error) {
            handleFirestoreError(error, OperationType.WRITE, `tackle_shops/${id}`);
          }
        }
        setLocalShops([]);
        localStorage.removeItem(LOCAL_SHOPS_KEY);
      }

      // Clear legacy local warden drafts; daily patrol reports require an admin-approved registration
      if (localWardenReports.length > 0) {
        setLocalWardenReports([]);
        localStorage.removeItem(LOCAL_WARDENS_KEY);
      }
      const guestClassifieds = localClassifieds.filter((a) => a.ownerId === 'local');
      if (canWritePublic && guestClassifieds.length > 0) {
        for (const ad of guestClassifieds) {
          if (!ad.legalDeclarationAccepted) continue;
          const id = safeId(ad.id, 'ad');
          const normalizedPhotos = (
            Array.isArray(ad.photos) && ad.photos.length > 0
              ? ad.photos
              : ad.photoDataUrl
                ? [ad.photoDataUrl]
                : []
          )
            .filter((p) => typeof p === 'string' && p.length > 0 && p.length <= 200000)
            .slice(0, 3);
          const payload: Record<string, unknown> = {
            ownerId: user.uid,
            authorName: (user.displayName || 'Ribolovac').slice(0, 80),
            adType: ad.adType,
            category: ad.category || 'ostalo',
            title: ad.title.slice(0, 120),
            description: ad.description.slice(0, 600),
            priceRsd: Math.min(10000000, Math.max(0, Number(ad.priceRsd) || 0)),
            currency: ad.currency === 'EUR' ? 'EUR' : 'RSD',
            phone: ad.phone.slice(0, 40),
            isActive: ad.isActive,
            rulesAccepted: true,
            legalDeclarationAccepted: true,
            legalDeclarationAt: serverTimestamp(),
            expiresAt: Timestamp.fromMillis(Date.now() + 30 * 24 * 60 * 60 * 1000),
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          };
          if (ad.hasViber) payload.hasViber = true;
          if (ad.hasWhatsApp) payload.hasWhatsApp = true;
          if (ad.countryCode) payload.countryCode = ad.countryCode.slice(0, 8);
          if (ad.countryName) payload.countryName = ad.countryName.slice(0, 80);
          if (ad.city) payload.city = ad.city.slice(0, 80);
          if (normalizedPhotos.length > 0) {
            payload.photos = normalizedPhotos;
            payload.photoDataUrl = normalizedPhotos[0];
          } else if (ad.photoDataUrl && ad.photoDataUrl.length <= 450000) {
            payload.photoDataUrl = ad.photoDataUrl;
          }
          try {
            await setDoc(doc(db, 'classified_ads', id), payload);
            migratedCount += 1;
          } catch (error) {
            handleFirestoreError(error, OperationType.WRITE, `classified_ads/${id}`);
          }
        }
        setLocalClassifieds([]);
        localStorage.removeItem(LOCAL_CLASSIFIEDS_KEY);
      }

      const guestWaters = localWaters.filter((w) => w.ownerId === 'local');
      if (canWritePublic && guestWaters.length > 0) {
        for (const w of guestWaters) {
          const id = safeId(w.id, 'water');
          const payload: Record<string, unknown> = {
            ownerId: user.uid,
            authorName: (user.displayName || 'Ribolovac').slice(0, 80),
            waterKind: w.waterKind,
            name: w.name.slice(0, 120),
            city: w.city.slice(0, 80),
            fishSpecies: w.fishSpecies.slice(0, 160),
            dailyTicketPrice: Math.min(1000000, Math.max(0, Number(w.dailyTicketPrice) || 0)),
            currency: w.currency === 'EUR' ? 'EUR' : 'RSD',
            rulesAndConditions: w.rulesAndConditions.slice(0, 600),
            phone: w.phone.slice(0, 40),
            isActive: w.isActive,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          };
          if (w.countryCode) payload.countryCode = w.countryCode.slice(0, 8);
          if (w.countryName) payload.countryName = w.countryName.slice(0, 80);
          if (w.facilities) payload.facilities = w.facilities.slice(0, 160);
          if (w.photoDataUrl && w.photoDataUrl.length <= 450000) {
            payload.photoDataUrl = w.photoDataUrl;
          }
          try {
            await setDoc(doc(db, 'commercial_waters', id), payload);
            migratedCount += 1;
          } catch (error) {
            handleFirestoreError(error, OperationType.WRITE, `commercial_waters/${id}`);
          }
        }
        setLocalWaters([]);
        localStorage.removeItem(LOCAL_WATERS_KEY);
      }

      const guestCompetitions = localCompetitions.filter((comp) => comp.ownerId === 'local');
      if (canWritePublic && guestCompetitions.length > 0) {
        let userMemberAssocIds = new Set<string>();
        try {
          const memSnap = await getDocs(collection(db, `users/${user.uid}/memberships`));
          userMemberAssocIds = new Set(memSnap.docs.map((d) => d.id));
        } catch {
          userMemberAssocIds = new Set<string>();
        }
        for (const comp of guestCompetitions) {
          const id = safeId(comp.id, 'comp');
          const payload: Record<string, unknown> = {
            ownerId: user.uid,
            organizerName: comp.organizerName.slice(0, 100),
            eventKind: comp.eventKind === 'kup' ? 'kup' : 'takmicenje',
            discipline: comp.discipline,
            title: comp.title.slice(0, 120),
            waterName: comp.waterName.slice(0, 100),
            city: comp.city.slice(0, 80),
            eventDate: comp.eventDate.slice(0, 40),
            entryFee: Math.min(1000000, Math.max(0, Number(comp.entryFee) || 0)),
            currency: comp.currency === 'EUR' ? 'EUR' : 'RSD',
            prizes: comp.prizes.slice(0, 400),
            rulesAndConditions: comp.rulesAndConditions.slice(0, 600),
            maxTeams: Math.min(500, Math.max(1, Number(comp.maxTeams) || 10)),
            phone: comp.phone.slice(0, 40),
            approvalStatus: isAdmin ? 'approved' : 'pending',
            isActive: comp.isActive,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          };
          if (comp.countryCode) payload.countryCode = comp.countryCode.slice(0, 8);
          if (comp.countryName) payload.countryName = comp.countryName.slice(0, 80);
          if (comp.assocId && userMemberAssocIds.has(comp.assocId)) {
            payload.assocId = comp.assocId;
          }
          if (comp.photoDataUrl && comp.photoDataUrl.length <= 450000) {
            payload.photoDataUrl = comp.photoDataUrl;
          }
          try {
            await setDoc(doc(db, 'competitions', id), payload);
            migratedCount += 1;
            const localRegsForComp = localRegistrations[comp.id] || [];
            for (const reg of localRegsForComp) {
              const regId = safeId(reg.id, 'reg');
              const batch = writeBatch(db);
              const regPayload: Record<string, unknown> = {
                compId: id,
                ownerId: user.uid,
                organizerOwnerId: user.uid,
                teamName: reg.teamName.slice(0, 100),
                captainName: reg.captainName.slice(0, 80),
                membersCount: Math.min(20, Math.max(1, Number(reg.membersCount) || 1)),
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp(),
              };
              if (reg.clubName) regPayload.clubName = reg.clubName.slice(0, 100);
              if (reg.membersNote) regPayload.membersNote = reg.membersNote.slice(0, 200);
              batch.set(doc(db, 'competitions', id, 'registrations', regId), regPayload);
              batch.set(
                doc(db, 'competitions', id, 'registrations', regId, 'private', 'contact'),
                {
                  ownerId: user.uid,
                  organizerOwnerId: user.uid,
                  contactPhone: (reg.contactPhone || 'Nije naveden').slice(0, 40),
                  createdAt: serverTimestamp(),
                  updatedAt: serverTimestamp(),
                }
              );
              await batch.commit();
            }
          } catch (error) {
            handleFirestoreError(error, OperationType.WRITE, `competitions/${id}`);
          }
        }
        setLocalCompetitions([]);
        setLocalRegistrations({});
        localStorage.removeItem(LOCAL_COMPETITIONS_KEY);
        localStorage.removeItem(LOCAL_REGISTRATIONS_KEY);
      }

      if (migratedCount > 0) {
        setAuthNotice(
          `${t.auth.migratedPrefix} ${migratedCount} ${t.auth.migratedSuffix} (${user.email || user.displayName}).`
        );
      }
    };

    syncUserProfileAndGuestData();

    const catchesPath = `users/${user.uid}/catches`;
    const unsubCatches = onSnapshot(
      query(collection(db, catchesPath), orderBy('caughtAt', 'desc')),
      (snapshot) => {
        const items: CatchEntry[] = snapshot.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            ownerId: String(data.ownerId || user.uid),
            species: String(data.species || ''),
            weightKg: Number(data.weightKg || 0),
            lengthCm: data.lengthCm !== undefined ? Number(data.lengthCm) : undefined,
            locationName: data.locationName ? String(data.locationName) : undefined,
            lat: data.lat !== undefined ? Number(data.lat) : undefined,
            lng: data.lng !== undefined ? Number(data.lng) : undefined,
            photoDataUrl: data.photoDataUrl ? String(data.photoDataUrl) : undefined,
            extraPhotosCount:
              data.extraPhotosCount !== undefined ? Number(data.extraPhotosCount) : undefined,
            hasVideo: typeof data.hasVideo === 'boolean' ? data.hasVideo : undefined,
            baitUsed: data.baitUsed ? String(data.baitUsed) : undefined,
            feedingUsed: data.feedingUsed ? String(data.feedingUsed) : undefined,
            hookSize: data.hookSize ? String(data.hookSize) : undefined,
            rigSystem: data.rigSystem ? String(data.rigSystem) : undefined,
            gearUsed: data.gearUsed ? String(data.gearUsed) : undefined,
            notes: data.notes ? String(data.notes) : undefined,
            weatherSummary: data.weatherSummary ? String(data.weatherSummary) : undefined,
            released: typeof data.released === 'boolean' ? data.released : undefined,
            pressureHpa: typeof data.pressureHpa === 'number' ? data.pressureHpa : undefined,
            tempC: typeof data.tempC === 'number' ? data.tempC : undefined,
            windKmh: typeof data.windKmh === 'number' ? data.windKmh : undefined,
            weatherLabel: data.weatherLabel ? String(data.weatherLabel) : undefined,
            waterLevelCm: typeof data.waterLevelCm === 'number' ? data.waterLevelCm : undefined,
            waterTempC: typeof data.waterTempC === 'number' ? data.waterTempC : undefined,
            waterTrend:
              data.waterTrend === 'porast' ||
              data.waterTrend === 'stagnira' ||
              data.waterTrend === 'opadanje'
                ? data.waterTrend
                : undefined,
            moonPhaseName: data.moonPhaseName ? String(data.moonPhaseName) : undefined,
            moonIlluminationPct:
              typeof data.moonIlluminationPct === 'number' ? data.moonIlluminationPct : undefined,
            caughtAt: String(data.caughtAt || new Date().toISOString()),
            sessionId: data.sessionId ? String(data.sessionId) : undefined,
          };
        });
        setCloudCatches(items);
        setLocalCatches(items);
        try {
          localStorage.setItem(LOCAL_CATCHES_KEY, JSON.stringify(items));
        } catch {
          // Ignore quota
        }
      },
      (error) => handleFirestoreError(error, OperationType.GET, catchesPath)
    );

    const licensesPath = `users/${user.uid}/licenses`;
    const unsubLicenses = onSnapshot(
      collection(db, licensesPath),
      (snapshot) => {
        const items: FishingLicense[] = snapshot.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            ownerId: String(data.ownerId || user.uid),
            licenseNumber: String(data.licenseNumber || ''),
            holderName: String(data.holderName || ''),
            issuer: data.issuer ? String(data.issuer) : undefined,
            fishingArea: data.fishingArea ? String(data.fishingArea) : undefined,
            category: data.category ? String(data.category) : undefined,
            validUntil: data.validUntil ? String(data.validUntil) : undefined,
            photoDataUrl: data.photoDataUrl ? String(data.photoDataUrl) : undefined,
          };
        });
        setCloudLicenses(items);
        setLocalLicenses(items);
        try {
          localStorage.setItem(LOCAL_LICENSES_KEY, JSON.stringify(items));
        } catch {
          // Ignore quota
        }
      },
      (error) => handleFirestoreError(error, OperationType.GET, licensesPath)
    );

    const spotsPath = `users/${user.uid}/spots`;
    const unsubSpots = onSnapshot(
      collection(db, spotsPath),
      (snapshot) => {
        const items: FishingSpot[] = snapshot.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            ownerId: String(data.ownerId || user.uid),
            name: String(data.name || ''),
            river: data.river ? String(data.river) : undefined,
            category: (data.category as SpotCategory) || 'Šaransko mesto',
            lat: Number(data.lat || 0),
            lng: Number(data.lng || 0),
            depthM: data.depthM !== undefined ? Number(data.depthM) : undefined,
            notes: data.notes ? String(data.notes) : undefined,
          };
        });
        setCloudSpots(items);
        setLocalSpots(items);
        try {
          localStorage.setItem(LOCAL_SPOTS_KEY, JSON.stringify(items));
        } catch {
          // Ignore quota
        }
      },
      (error) => handleFirestoreError(error, OperationType.GET, spotsPath)
    );

    const gearPath = `users/${user.uid}/gear`;
    const unsubGear = onSnapshot(
      collection(db, gearPath),
      (snapshot) => {
        const items: GearItem[] = snapshot.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            ownerId: String(data.ownerId || user.uid),
            kind: data.kind as GearItem['kind'],
            name: String(data.name || ''),
            specs: data.specs ? String(data.specs) : undefined,
            catchesCount: Number(data.catchesCount || 0),
            notes: data.notes ? String(data.notes) : undefined,
            setupDate: data.setupDate ? String(data.setupDate) : undefined,
            river: data.river ? String(data.river) : undefined,
            rod: data.rod ? String(data.rod) : undefined,
            reel: data.reel ? String(data.reel) : undefined,
            mainLine: data.mainLine ? String(data.mainLine) : undefined,
            leader: data.leader ? String(data.leader) : undefined,
            hook: data.hook ? String(data.hook) : undefined,
            rigSystem: data.rigSystem ? String(data.rigSystem) : undefined,
            changeLog: data.changeLog ? String(data.changeLog) : undefined,
          };
        });
        setCloudGear(items);
        setLocalGear(items);
        try {
          localStorage.setItem(LOCAL_GEAR_KEY, JSON.stringify(items));
        } catch {
          // Ignore quota
        }
      },
      (error) => handleFirestoreError(error, OperationType.GET, gearPath)
    );

    const sessionsPath = `users/${user.uid}/sessions`;
    const unsubSessions = onSnapshot(
      query(collection(db, sessionsPath), orderBy('startedAt', 'desc')),
      (snapshot) => {
        const items: FishingSession[] = snapshot.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            ownerId: String(data.ownerId || user.uid),
            title: String(data.title || ''),
            river: String(data.river || ''),
            startedAt: String(data.startedAt || new Date().toISOString()),
            durationHours: Number(data.durationHours || 0),
            baitUsed: data.baitUsed ? String(data.baitUsed) : undefined,
            gearUsed: data.gearUsed ? String(data.gearUsed) : undefined,
            catchesCount: Number(data.catchesCount || 0),
            totalWeightKg: Number(data.totalWeightKg || 0),
            species: data.species ? String(data.species) : undefined,
            weatherSummary: data.weatherSummary ? String(data.weatherSummary) : undefined,
            notes: data.notes ? String(data.notes) : undefined,
          };
        });
        setCloudSessions(items);
        setLocalSessions(items);
        try {
          localStorage.setItem(LOCAL_SESSIONS_KEY, JSON.stringify(items));
        } catch {
          // Ignore quota
        }
      },
      (error) => handleFirestoreError(error, OperationType.GET, sessionsPath)
    );

    const checklistPath = `users/${user.uid}/checklist`;
    const unsubChecklist = onSnapshot(
      collection(db, checklistPath),
      (snapshot) => {
        const items: ChecklistItem[] = snapshot.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            ownerId: String(data.ownerId || user.uid),
            label: String(data.label || ''),
            checked: Boolean(data.checked),
          };
        });
        setCloudChecklist(items);
        if (items.length > 0) {
          setLocalChecklist(items);
          try {
            localStorage.setItem(LOCAL_CHECKLIST_KEY, JSON.stringify(items));
          } catch {
            // Ignore quota
          }
        }
      },
      (error) => handleFirestoreError(error, OperationType.GET, checklistPath)
    );

    const expensesPath = `users/${user.uid}/expenses`;
    const unsubExpenses = onSnapshot(
      query(collection(db, expensesPath), orderBy('spentAt', 'desc')),
      (snapshot) => {
        const items: ExpenseItem[] = snapshot.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            ownerId: String(data.ownerId || user.uid),
            title: String(data.title || ''),
            category: (data.category as ExpenseCategory) || 'Oprema',
            amountRsd: Number(data.amountRsd || 0),
            spentAt: String(data.spentAt || ''),
          };
        });
        setCloudExpenses(items);
        setLocalExpenses(items);
        try {
          localStorage.setItem(LOCAL_EXPENSES_KEY, JSON.stringify(items));
        } catch {
          // Ignore quota
        }
      },
      (error) => handleFirestoreError(error, OperationType.GET, expensesPath)
    );

    const feedingsPath = `users/${user.uid}/feedings`;
    const unsubFeedings = onSnapshot(
      query(collection(db, feedingsPath), orderBy('fedAt', 'desc')),
      (snapshot) => {
        const items: FeedingLog[] = snapshot.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            ownerId: String(data.ownerId || user.uid),
            river: String(data.river || ''),
            spotId: data.spotId ? String(data.spotId) : undefined,
            spotName: String(data.spotName || ''),
            baitMix: String(data.baitMix || ''),
            amountNote: data.amountNote ? String(data.amountNote) : undefined,
            fedAt: String(data.fedAt || new Date().toISOString()),
            intervalMinutes: Number(data.intervalMinutes || 45),
            notes: data.notes ? String(data.notes) : undefined,
          };
        });
        setCloudFeedings(items);
        setLocalFeedings(items);
        try {
          localStorage.setItem(LOCAL_FEEDINGS_KEY, JSON.stringify(items));
        } catch {
          // Ignore quota
        }
      },
      (error) => handleFirestoreError(error, OperationType.GET, feedingsPath)
    );

    const membershipsPath = `users/${user.uid}/memberships`;
    const unsubMemberships = onSnapshot(
      collection(db, membershipsPath),
      (snapshot) => {
        const items: UserMembership[] = snapshot.docs.map((d) => {
          const data = d.data();
          return {
            assocId: String(data.assocId || d.id),
            assocName: String(data.assocName || ''),
            river: String(data.river || ''),
            role: data.role === 'admin' ? 'admin' : 'member',
          };
        });
        setMemberships(items);
        setSelectedAssocId((prev) =>
          prev && items.some((m) => m.assocId === prev) ? prev : items[0]?.assocId || ''
        );
      },
      (error) => handleFirestoreError(error, OperationType.LIST, membershipsPath)
    );

    const myAdsQuery = query(collection(db, 'classified_ads'), where('ownerId', '==', user.uid));
    const unsubMyAds = onSnapshot(
      myAdsQuery,
      (snapshot) => {
        const items: ClassifiedAd[] = snapshot.docs.map((d) => {
          const data = d.data();
          const createdTs = data.createdAt?.toDate ? (data.createdAt.toDate() as Date) : null;
          const validCategories: ClassifiedAdCategory[] = [
            'stapovi',
            'masinice',
            'camci_pente',
            'sonari',
            'mamci_prihrana',
            'garderoba_kamp',
            'ostalo',
          ];
          const rawCategory = String(data.category || '');
          const category: ClassifiedAdCategory = validCategories.includes(
            rawCategory as ClassifiedAdCategory
          )
            ? (rawCategory as ClassifiedAdCategory)
            : 'ostalo';
          const rawPhotos: string[] = Array.isArray(data.photos)
            ? data.photos
                .filter((p: unknown): p is string => typeof p === 'string' && p.length > 0)
                .slice(0, 3)
            : data.photoDataUrl
              ? [String(data.photoDataUrl)]
              : [];
          return {
            id: d.id,
            ownerId: String(data.ownerId || user.uid),
            authorName: String(data.authorName || 'Ribolovac'),
            adType: data.adType === 'kupujem' ? 'kupujem' : 'prodajem',
            category,
            title: String(data.title || ''),
            description: String(data.description || ''),
            priceRsd: Number(data.priceRsd || 0),
            currency: data.currency === 'EUR' ? 'EUR' : 'RSD',
            phone: String(data.phone || ''),
            hasViber: Boolean(data.hasViber),
            hasWhatsApp: Boolean(data.hasWhatsApp),
            countryCode: data.countryCode ? String(data.countryCode) : undefined,
            countryName: data.countryName ? String(data.countryName) : undefined,
            city: data.city ? String(data.city) : undefined,
            photoDataUrl: rawPhotos[0] || (data.photoDataUrl ? String(data.photoDataUrl) : undefined),
            photos: rawPhotos.length > 0 ? rawPhotos : undefined,
            isActive: Boolean(data.isActive),
            isDeleted: Boolean(data.isDeleted),
            deletedAtIso: data.deletedAt?.toDate
              ? (data.deletedAt.toDate() as Date).toISOString()
              : undefined,
            deletedBy: data.deletedBy ? String(data.deletedBy) : undefined,
            retainUntilIso: data.retainUntil?.toDate
              ? (data.retainUntil.toDate() as Date).toISOString()
              : undefined,
            rulesAccepted: Boolean(data.rulesAccepted),
            legalDeclarationAccepted: Boolean(data.legalDeclarationAccepted),
            legalDeclarationAtIso: data.legalDeclarationAt?.toDate
              ? (data.legalDeclarationAt.toDate() as Date).toISOString()
              : undefined,
            expiresAtIso: data.expiresAt?.toDate
              ? (data.expiresAt.toDate() as Date).toISOString()
              : createdTs
                ? new Date(createdTs.getTime() + 30 * 24 * 60 * 60 * 1000).toISOString()
                : undefined,
            createdAtIso: createdTs ? createdTs.toISOString() : undefined,
            createdAtLabel: createdTs
              ? createdTs.toLocaleDateString(locale, {
                  day: 'numeric',
                  month: 'short',
                })
              : undefined,
          };
        });
        setMyCloudClassifieds(items.filter((item) => !item.isDeleted));
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'classified_ads')
    );

    const myWatersQuery = query(
      collection(db, 'commercial_waters'),
      where('ownerId', '==', user.uid)
    );
    const unsubMyWaters = onSnapshot(
      myWatersQuery,
      (snapshot) => {
        const items: CommercialWater[] = snapshot.docs.map((d) => {
          const data = d.data();
          const createdTs = data.createdAt?.toDate ? (data.createdAt.toDate() as Date) : null;
          return {
            id: d.id,
            ownerId: String(data.ownerId || user.uid),
            organizerEntityId: data.organizerEntityId ? String(data.organizerEntityId) : undefined,
            authorName: String(data.authorName || 'Ribolovac'),
            waterKind: (data.waterKind as CommercialWaterKind) || 'jezero',
            name: String(data.name || ''),
            countryCode: data.countryCode ? String(data.countryCode) : undefined,
            countryName: data.countryName ? String(data.countryName) : undefined,
            city: String(data.city || ''),
            fishSpecies: String(data.fishSpecies || ''),
            dailyTicketPrice: Number(data.dailyTicketPrice || 0),
            currency: data.currency === 'EUR' ? 'EUR' : 'RSD',
            rulesAndConditions: String(data.rulesAndConditions || ''),
            facilities: data.facilities ? String(data.facilities) : undefined,
            phone: String(data.phone || ''),
            lat: typeof data.lat === 'number' ? data.lat : undefined,
            lng: typeof data.lng === 'number' ? data.lng : undefined,
            photoDataUrl: data.photoDataUrl ? String(data.photoDataUrl) : undefined,
            isActive: Boolean(data.isActive),
            createdAtIso: createdTs ? createdTs.toISOString() : undefined,
            createdAtLabel: createdTs
              ? createdTs.toLocaleDateString(locale, {
                  day: 'numeric',
                  month: 'short',
                })
              : undefined,
          };
        });
        setMyCloudWaters(items);
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'commercial_waters')
    );

    const myCompetitionsQuery = query(
      collection(db, 'competitions'),
      where('ownerId', '==', user.uid)
    );
    const unsubMyCompetitions = onSnapshot(
      myCompetitionsQuery,
      (snapshot) => {
        const items: FishingCompetition[] = snapshot.docs.map((d) => {
          const data = d.data();
          const createdTs = data.createdAt?.toDate ? (data.createdAt.toDate() as Date) : null;
          const resultsTs = data.resultsUpdatedAt?.toDate
            ? (data.resultsUpdatedAt.toDate() as Date)
            : null;
          const legalTs = data.legalDeclarationAt?.toDate
            ? (data.legalDeclarationAt.toDate() as Date)
            : null;
          return {
            id: d.id,
            ownerId: String(data.ownerId || user.uid),
            organizerName: String(data.organizerName || ''),
            assocId: data.assocId ? String(data.assocId) : undefined,
            organizerEntityId: data.organizerEntityId ? String(data.organizerEntityId) : undefined,
            competitionScope:
              data.competitionScope === 'udruzenje' ||
              data.competitionScope === 'asocijacija' ||
              data.competitionScope === 'komercijalno'
                ? data.competitionScope
                : undefined,
            eventKind:
              data.eventKind === 'asocijacija_kup'
                ? 'asocijacija_kup'
                : data.eventKind === 'kup'
                  ? 'kup'
                  : 'takmicenje',
            discipline: (data.discipline as CompetitionDiscipline) || 'plovak',
            customDiscipline: data.customDiscipline ? String(data.customDiscipline) : undefined,
            title: String(data.title || ''),
            waterName: String(data.waterName || ''),
            countryCode: data.countryCode ? String(data.countryCode) : undefined,
            countryName: data.countryName ? String(data.countryName) : undefined,
            city: String(data.city || ''),
            ...(typeof data.lat === 'number' ? { lat: data.lat } : {}),
            ...(typeof data.lng === 'number' ? { lng: data.lng } : {}),
            showOnMap: typeof data.showOnMap === 'boolean' ? data.showOnMap : true,
            eventDate: String(data.eventDate || ''),
            startTime: data.startTime ? String(data.startTime) : undefined,
            durationPreset:
              data.durationPreset === 'jednodnevno' ||
              data.durationPreset === '24h' ||
              data.durationPreset === '48h' ||
              data.durationPreset === '72h' ||
              data.durationPreset === '96h_plus' ||
              data.durationPreset === 'custom'
                ? (data.durationPreset as CompetitionDurationPreset)
                : undefined,
            durationHours:
              typeof data.durationHours === 'number' ? Number(data.durationHours) : undefined,
            endDate: data.endDate ? String(data.endDate) : undefined,
            endTime: data.endTime ? String(data.endTime) : undefined,
            registrationDeadline: data.registrationDeadline
              ? String(data.registrationDeadline)
              : undefined,
            entryFee: Number(data.entryFee || 0),
            currency: data.currency === 'EUR' ? 'EUR' : 'RSD',
            prizes: String(data.prizes || ''),
            rulesAndConditions: String(data.rulesAndConditions || ''),
            maxTeams: Number(data.maxTeams || 10),
            registeredCount:
              typeof data.registeredCount === 'number' ? Math.max(0, data.registeredCount) : undefined,
            invitedAssocCount:
              typeof data.invitedAssocCount === 'number'
                ? Math.max(0, data.invitedAssocCount)
                : undefined,
            eventSponsorName: data.eventSponsorName ? String(data.eventSponsorName) : undefined,
            eventSponsorLogoUrl: data.eventSponsorLogoUrl
              ? String(data.eventSponsorLogoUrl)
              : undefined,
            eventSponsorUrl: data.eventSponsorUrl ? String(data.eventSponsorUrl) : undefined,
            listingTier:
              data.listingTier === 'paid_featured' ||
              data.listingTier === 'paid_standard' ||
              data.listingTier === 'demo_free'
                ? data.listingTier
                : undefined,
            phone: String(data.phone || ''),
            photoDataUrl: data.photoDataUrl ? String(data.photoDataUrl) : undefined,
            resultsSummary: data.resultsSummary ? String(data.resultsSummary) : undefined,
            resultsUpdatedAtIso: resultsTs ? resultsTs.toISOString() : undefined,
            officialReport: parseOfficialReport(data.officialReport),
            ...parseCompetitionLiveFields(data),
            pegDraw: Array.isArray(data.pegDraw)
              ? (data.pegDraw as CompetitionPegAssignment[])
              : undefined,
            pegDrawSectors:
              typeof data.pegDrawSectors === 'number' ? data.pegDrawSectors : undefined,
            pegDrawAtIso: data.pegDrawAt?.toDate
              ? (data.pegDrawAt.toDate() as Date).toISOString()
              : undefined,
            legalDeclarationAccepted: Boolean(data.legalDeclarationAccepted),
            legalDeclarationAtIso: legalTs ? legalTs.toISOString() : undefined,
            approvalStatus: data.approvalStatus
              ? (data.approvalStatus as ApprovalStatus)
              : 'pending',
            isActive: Boolean(data.isActive),
            createdAtIso: createdTs ? createdTs.toISOString() : undefined,
            createdAtLabel: createdTs
              ? createdTs.toLocaleDateString(locale, {
                  day: 'numeric',
                  month: 'short',
                })
              : undefined,
          };
        });
        setMyCloudCompetitions(items);
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'competitions')
    );

    const myTargetInvitesQuery = query(
      collection(db, 'competition_invitations'),
      where('targetAssocOwnerId', '==', user.uid)
    );
    const unsubMyTargetInvites = onSnapshot(
      myTargetInvitesQuery,
      (snapshot) => {
        const items: CompetitionInvitation[] = snapshot.docs.map((d) => {
          const data = d.data();
          const createdTs = data.createdAt?.toDate ? (data.createdAt.toDate() as Date) : null;
          const updatedTs = data.updatedAt?.toDate ? (data.updatedAt.toDate() as Date) : null;
          return {
            id: d.id,
            compId: String(data.compId || ''),
            compTitle: String(data.compTitle || ''),
            eventDate: String(data.eventDate || ''),
            waterName: String(data.waterName || ''),
            city: String(data.city || ''),
            hostAssocId: String(data.hostAssocId || ''),
            hostAssocName: String(data.hostAssocName || ''),
            hostOwnerId: String(data.hostOwnerId || ''),
            targetAssocId: String(data.targetAssocId || ''),
            targetAssocName: String(data.targetAssocName || ''),
            targetAssocOwnerId: String(data.targetAssocOwnerId || user.uid),
            status:
              data.status === 'accepted'
                ? 'accepted'
                : data.status === 'declined'
                  ? 'declined'
                  : 'pending',
            responseNote: data.responseNote ? String(data.responseNote) : undefined,
            createdAtIso: createdTs ? createdTs.toISOString() : undefined,
            updatedAtIso: updatedTs ? updatedTs.toISOString() : undefined,
          };
        });
        setMyTargetCompInvitations(items);
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'competition_invitations')
    );

    const wardenProfilePath = `warden_profiles/${user.uid}`;
    const unsubMyWardenProfile = onSnapshot(
      doc(db, 'warden_profiles', user.uid),
      (snap) => {
        if (!snap.exists()) {
          setMyWardenProfile(null);
          return;
        }
        const data = snap.data();
        const createdTs = data.createdAt?.toDate ? (data.createdAt.toDate() as Date) : null;
        setMyWardenProfile({
          id: snap.id,
          ownerId: String(data.ownerId || user.uid),
          role: data.role === 'predsednik_udruzenja' ? 'predsednik_udruzenja' : 'ribocuvar',
          fullName: String(data.fullName || ''),
          serviceOrAssocName: String(data.serviceOrAssocName || ''),
          assocId: data.assocId ? String(data.assocId) : undefined,
          countryCode: data.countryCode ? String(data.countryCode) : undefined,
          river: String(data.river || ''),
          sector: String(data.sector || ''),
          phone: String(data.phone || ''),
          badgeNumber: data.badgeNumber ? String(data.badgeNumber) : undefined,
          photoDataUrl: data.photoDataUrl ? String(data.photoDataUrl) : undefined,
          badgePhotoDataUrl: data.badgePhotoDataUrl ? String(data.badgePhotoDataUrl) : undefined,
          legalDeclarationAccepted: Boolean(data.legalDeclarationAccepted),
          legalDeclarationAtIso: data.legalDeclarationAt?.toDate
            ? (data.legalDeclarationAt.toDate() as Date).toISOString()
            : undefined,
          approvalStatus: (data.approvalStatus as ApprovalStatus) || 'pending',
          ...parseEntityDelegates(data),
          createdAtIso: createdTs ? createdTs.toISOString() : undefined,
          updatedAtIso: data.updatedAt?.toDate
            ? (data.updatedAt.toDate() as Date).toISOString()
            : undefined,
        });
      },
      (error) => handleFirestoreError(error, OperationType.GET, wardenProfilePath)
    );

    const delegatedWardensQuery = query(
      collection(db, 'warden_profiles'),
      where('delegateUids', 'array-contains', user.uid)
    );
    const unsubDelegatedWardens = onSnapshot(
      delegatedWardensQuery,
      (snapshot) => {
        const items: WardenProfile[] = snapshot.docs.map((d) => {
          const data = d.data();
          const createdTs = data.createdAt?.toDate ? (data.createdAt.toDate() as Date) : null;
          return {
            id: d.id,
            ownerId: String(data.ownerId || d.id),
            role: data.role === 'predsednik_udruzenja' ? 'predsednik_udruzenja' : 'ribocuvar',
            fullName: String(data.fullName || ''),
            serviceOrAssocName: String(data.serviceOrAssocName || ''),
            assocId: data.assocId ? String(data.assocId) : undefined,
            countryCode: data.countryCode ? String(data.countryCode) : undefined,
            river: String(data.river || ''),
            sector: String(data.sector || ''),
            phone: String(data.phone || ''),
            badgeNumber: data.badgeNumber ? String(data.badgeNumber) : undefined,
            photoDataUrl: data.photoDataUrl ? String(data.photoDataUrl) : undefined,
            badgePhotoDataUrl: data.badgePhotoDataUrl ? String(data.badgePhotoDataUrl) : undefined,
            legalDeclarationAccepted: Boolean(data.legalDeclarationAccepted),
            legalDeclarationAtIso: data.legalDeclarationAt?.toDate
              ? (data.legalDeclarationAt.toDate() as Date).toISOString()
              : undefined,
            approvalStatus: (data.approvalStatus as ApprovalStatus) || 'pending',
            ...parseEntityDelegates(data),
            createdAtIso: createdTs ? createdTs.toISOString() : undefined,
            updatedAtIso: data.updatedAt?.toDate
              ? (data.updatedAt.toDate() as Date).toISOString()
              : undefined,
          };
        });
        setDelegatedWardenProfiles(items.filter((w) => w.approvalStatus === 'approved'));
      },
      () => {
        setDelegatedWardenProfiles([]);
      }
    );

    const myAiLogsQuery = query(
      collection(db, 'ai_moderation_logs'),
      where('userId', '==', user.uid)
    );
    const unsubMyAiLogs = onSnapshot(
      myAiLogsQuery,
      (snapshot) => {
        const items: AiModerationLog[] = snapshot.docs.map((d) => {
          const data = d.data();
          const createdTs = data.createdAt?.toDate ? (data.createdAt.toDate() as Date) : null;
          return {
            id: d.id,
            userId: String(data.userId || user.uid),
            userName: String(data.userName || 'Ribolovac'),
            room: (data.room as AiModerationLog['room']) || 'opsta_soba',
            category: (data.category as Exclude<AiModerationCategory, 'ok'>) || 'spam',
            reason: String(data.reason || ''),
            excerpt: String(data.excerpt || ''),
            createdAtIso: createdTs ? createdTs.toISOString() : undefined,
          };
        });
        items.sort((a, b) => (b.createdAtIso || '').localeCompare(a.createdAtIso || ''));
        setMyAiModerationLogs(items);
      },
      () => {
        setMyAiModerationLogs([]);
      }
    );

    const myShopsQuery = query(collection(db, 'tackle_shops'), where('ownerId', '==', user.uid));
    const unsubMyShops = onSnapshot(
      myShopsQuery,
      (snapshot) => {
        const items: TackleShop[] = snapshot.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            ownerId: String(data.ownerId || user.uid),
            name: String(data.name || ''),
            taxId: data.taxId ? String(data.taxId) : undefined,
            contactEmail: data.contactEmail ? String(data.contactEmail) : undefined,
            river: String(data.river || ''),
            city: String(data.city || ''),
            countryCode: data.countryCode ? String(data.countryCode) : undefined,
            countryName: data.countryName ? String(data.countryName) : undefined,
            address: data.address ? String(data.address) : undefined,
            phone: data.phone ? String(data.phone) : undefined,
            hasViber: Boolean(data.hasViber),
            hasWhatsApp: Boolean(data.hasWhatsApp),
            lat: Number(data.lat || 0),
            lng: Number(data.lng || 0),
            showOnMap: data.showOnMap !== undefined ? Boolean(data.showOnMap) : true,
            dailyOffer: data.dailyOffer ? String(data.dailyOffer) : undefined,
            offerUpdatedAt: data.offerUpdatedAt ? String(data.offerUpdatedAt) : undefined,
            photoDataUrl: data.photoDataUrl ? String(data.photoDataUrl) : undefined,
            videoUrl: data.videoUrl ? String(data.videoUrl) : undefined,
            websiteUrl: data.websiteUrl ? String(data.websiteUrl) : undefined,
            allowMessages:
              data.allowMessages !== undefined ? Boolean(data.allowMessages) : true,
            isPromoted: Boolean(data.isPromoted),
            adApprovalStatus: (data.adApprovalStatus as ApprovalStatus) || 'pending',
            adDurationDays:
              data.adDurationDays !== undefined ? Number(data.adDurationDays) : undefined,
            adExpiresAtIso: data.adExpiresAt?.toDate
              ? (data.adExpiresAt.toDate() as Date).toISOString()
              : undefined,
            vipBannerRequested: Boolean(data.vipBannerRequested),
            vipBannerActive: Boolean(data.vipBannerActive),
            vipBannerDurationDays:
              data.vipBannerDurationDays !== undefined
                ? Number(data.vipBannerDurationDays)
                : undefined,
            vipBannerExpiresAtIso: data.vipBannerExpiresAt?.toDate
              ? (data.vipBannerExpiresAt.toDate() as Date).toISOString()
              : undefined,
            vipBannerClicks:
              data.vipBannerClicks !== undefined ? Number(data.vipBannerClicks) : 0,
            rulesAccepted: Boolean(data.rulesAccepted),
            legalDeclarationAccepted: Boolean(data.legalDeclarationAccepted),
            legalDeclarationAtIso: data.legalDeclarationAt?.toDate
              ? (data.legalDeclarationAt.toDate() as Date).toISOString()
              : undefined,
            isPublic: Boolean(data.isPublic),
          };
        });
        setMyCloudShops(items);
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'tackle_shops')
    );

    const myFederationsQuery = query(
      collection(db, 'national_federations'),
      where('ownerId', '==', user.uid)
    );
    const unsubMyFederations = onSnapshot(
      myFederationsQuery,
      (snapshot) => {
        const items: NationalFederation[] = snapshot.docs.map((d) => {
          const data = d.data();
          const createdTs = data.createdAt?.toDate ? (data.createdAt.toDate() as Date) : null;
          const legalTs = data.legalDeclarationAt?.toDate
            ? (data.legalDeclarationAt.toDate() as Date)
            : null;
          return {
            id: d.id,
            ownerId: String(data.ownerId || user.uid),
            name: String(data.name || ''),
            acronym: data.acronym ? String(data.acronym) : undefined,
            countryCode: String(data.countryCode || 'RS'),
            city: String(data.city || ''),
            address: String(data.address || ''),
            representativeName: String(data.representativeName || ''),
            registrationNumber: String(data.registrationNumber || ''),
            phone: String(data.phone || ''),
            email: String(data.email || ''),
            website: data.website ? String(data.website) : undefined,
            managedZones: String(data.managedZones || ''),
            description: data.description ? String(data.description) : undefined,
            legalDeclarationAccepted: Boolean(data.legalDeclarationAccepted),
            legalDeclarationAtIso: legalTs ? legalTs.toISOString() : undefined,
            approvalStatus: (data.approvalStatus as ApprovalStatus) || 'pending',
            isPublicDirectory: Boolean(data.isPublicDirectory),
            ...parseEntityDelegates(data),
            createdAtIso: createdTs ? createdTs.toISOString() : undefined,
            updatedAtIso: data.updatedAt?.toDate
              ? (data.updatedAt.toDate() as Date).toISOString()
              : undefined,
          };
        });
        setMyNationalFederations(items);
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'national_federations')
    );

    const myOrganizersQuery = query(
      collection(db, 'commercial_organizers'),
      where('ownerId', '==', user.uid)
    );
    const unsubMyOrganizers = onSnapshot(
      myOrganizersQuery,
      (snapshot) => {
        const items: CommercialOrganizerProfile[] = snapshot.docs.map((d) => {
          const data = d.data();
          const createdTs = data.createdAt?.toDate ? (data.createdAt.toDate() as Date) : null;
          const legalTs = data.legalDeclarationAt?.toDate
            ? (data.legalDeclarationAt.toDate() as Date)
            : null;
          return {
            id: d.id,
            ownerId: String(data.ownerId || user.uid),
            organizationName: String(data.organizationName || ''),
            organizerKind: (data.organizerKind as CommercialOrganizerKind) || 'oba',
            contactPerson: String(data.contactPerson || ''),
            waterName: String(data.waterName || ''),
            countryCode: String(data.countryCode || 'RS'),
            city: String(data.city || ''),
            address: String(data.address || ''),
            registrationNumber: data.registrationNumber
              ? String(data.registrationNumber)
              : undefined,
            phone: String(data.phone || ''),
            email: String(data.email || ''),
            website: data.website ? String(data.website) : undefined,
            description: data.description ? String(data.description) : undefined,
            legalDeclarationAccepted: Boolean(data.legalDeclarationAccepted),
            legalDeclarationAtIso: legalTs ? legalTs.toISOString() : undefined,
            approvalStatus: (data.approvalStatus as ApprovalStatus) || 'pending',
            isPublicDirectory: Boolean(data.isPublicDirectory),
            ...parseEntityDelegates(data),
            createdAtIso: createdTs ? createdTs.toISOString() : undefined,
            updatedAtIso: data.updatedAt?.toDate
              ? (data.updatedAt.toDate() as Date).toISOString()
              : undefined,
          };
        });
        setMyCommercialOrganizers(items);
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'commercial_organizers')
    );

    const myPresencePath = `water_presence/${user.uid}`;
    const unsubMyWaterPresence = onSnapshot(
      doc(db, 'water_presence', user.uid),
      (snap) => {
        if (!snap.exists()) {
          setMyWaterPresence(null);
          return;
        }
        const data = snap.data();
        const updTs = data.updatedAt?.toDate ? (data.updatedAt.toDate() as Date) : null;
        const expTs = data.expiresAt?.toDate ? (data.expiresAt.toDate() as Date) : null;
        setMyWaterPresence({
          id: snap.id,
          ownerId: String(data.ownerId || user.uid),
          displayName: String(data.displayName || user.displayName || 'Ribolovac'),
          isOnWater: Boolean(data.isOnWater),
          waterName: String(data.waterName || ''),
          city: data.city ? String(data.city) : undefined,
          countryCode: data.countryCode ? String(data.countryCode) : undefined,
          assocName: data.assocName ? String(data.assocName) : undefined,
          note: data.note ? String(data.note) : undefined,
          updatedAtIso: updTs ? updTs.toISOString() : undefined,
          expiresAtIso: expTs ? expTs.toISOString() : undefined,
        });
      },
      (error) => handleFirestoreError(error, OperationType.GET, myPresencePath)
    );

    return () => {
      unsubCatches();
      unsubLicenses();
      unsubSpots();
      unsubGear();
      unsubSessions();
      unsubChecklist();
      unsubExpenses();
      unsubFeedings();
      unsubMemberships();
      unsubMyShops();
      unsubMyAds();
      unsubMyWaters();
      unsubMyCompetitions();
      unsubMyTargetInvites();
      unsubMyWardenProfile();
      unsubDelegatedWardens();
      unsubMyAiLogs();
      unsubMyFederations();
      unsubMyOrganizers();
      unsubMyWaterPresence();
    };
  }, [authReady, user, locale]);

  // Member-only Association Feed & Admin Join Code listener
  useEffect(() => {
    const activeMembership = memberships.find((m) => m.assocId === selectedAssocId);
    if (!user || !selectedAssocId || !activeMembership) {
      setAssociationPosts([]);
      setAdminJoinCode(null);
      return;
    }

    const feedPath = `associations/${selectedAssocId}/feed/latest`;
    const unsubFeed = onSnapshot(
      doc(db, 'associations', selectedAssocId, 'feed', 'latest'),
      (snap) => {
        if (!snap.exists()) {
          setAssociationPosts([]);
          return;
        }
        const data = snap.data();
        const rawPosts = Array.isArray(data.posts) ? data.posts : [];
        const mapped: AssociationPost[] = rawPosts.map((p: Record<string, unknown>) => ({
          id: String(p.id || ''),
          category: (p.category as AssociationPost['category']) || 'opste',
          title: String(p.title || ''),
          message: String(p.message || ''),
          eventDate: p.eventDate ? String(p.eventDate) : undefined,
          authorId: String(p.authorId || ''),
          authorName: String(p.authorName || ''),
          createdAtIso: String(p.createdAtIso || ''),
          rsvpGoing: Array.isArray(p.rsvpGoing)
            ? p.rsvpGoing.filter((x: unknown): x is string => typeof x === 'string')
            : [],
          rsvpNotGoing: Array.isArray(p.rsvpNotGoing)
            ? p.rsvpNotGoing.filter((x: unknown): x is string => typeof x === 'string')
            : [],
        }));
        setAssociationPosts(mapped);
      },
      (error) => handleFirestoreError(error, OperationType.GET, feedPath)
    );

    if (activeMembership.role === 'admin') {
      getDoc(doc(db, 'associations', selectedAssocId, 'secrets', 'join'))
        .then((snap) => {
          setAdminJoinCode(snap.exists() ? String(snap.data().joinCode || '') : null);
        })
        .catch(() => setAdminJoinCode(null));
    } else {
      setAdminJoinCode(null);
    }

    return unsubFeed;
  }, [user, selectedAssocId, memberships]);

  // Private President / Authorized Delegate Roster, Members & 1-Time Invite Codes listener
  useEffect(() => {
    if (!authReady || !user || !selectedAssocId) {
      setAssociationRoster([]);
      setAssociationInvites([]);
      setAssocMembers([]);
      return;
    }
    const targetAssoc = associations.find(
      (a) =>
        a.id === selectedAssocId &&
        a.approvalStatus === 'approved' &&
        (a.ownerId === user.uid || Boolean(a.delegateUids?.includes(user.uid)))
    );
    if (!targetAssoc) {
      setAssociationRoster([]);
      setAssociationInvites([]);
      setAssocMembers([]);
      return;
    }

    const rosterQuery = query(
      collection(db, 'associations', selectedAssocId, 'roster'),
      where('assocId', '==', selectedAssocId)
    );
    const unsubRoster = onSnapshot(
      rosterQuery,
      (snapshot) => {
        const items: AssociationRosterEntry[] = snapshot.docs.map((d) => {
          const data = d.data();
          const createdTs = data.createdAt?.toDate ? (data.createdAt.toDate() as Date) : null;
          const updatedTs = data.updatedAt?.toDate ? (data.updatedAt.toDate() as Date) : null;
          const validCats: AssociationMemberCategory[] = [
            'senior',
            'junior',
            'penzioner',
            'povlasceni',
          ];
          const cat = validCats.includes(data.category as AssociationMemberCategory)
            ? (data.category as AssociationMemberCategory)
            : 'senior';
          return {
            id: d.id,
            assocId: String(data.assocId || selectedAssocId),
            assocOwnerId: String(data.assocOwnerId || targetAssoc.ownerId),
            fullName: String(data.fullName || ''),
            category: cat,
            seasonYear: Number(data.seasonYear || new Date().getFullYear()),
            permitNumber: data.permitNumber ? String(data.permitNumber) : undefined,
            permitPurchased: Boolean(data.permitPurchased),
            membershipFeePaid: Boolean(data.membershipFeePaid),
            feePaidDate: data.feePaidDate ? String(data.feePaidDate) : undefined,
            phone: data.phone ? String(data.phone) : undefined,
            interestedInApp: Boolean(data.interestedInApp),
            inviteCode: data.inviteCode ? String(data.inviteCode) : undefined,
            linkedUserId: data.linkedUserId ? String(data.linkedUserId) : undefined,
            notes: data.notes ? String(data.notes) : undefined,
            createdAtIso: createdTs ? createdTs.toISOString() : undefined,
            updatedAtIso: updatedTs ? updatedTs.toISOString() : undefined,
          };
        });
        items.sort((a, b) => a.fullName.localeCompare(b.fullName, 'sr'));
        setAssociationRoster(items);
      },
      (error) => handleFirestoreError(error, OperationType.LIST, `associations/${selectedAssocId}/roster`)
    );

    const invitesQuery = query(
      collection(db, 'association_invites'),
      where('assocId', '==', selectedAssocId)
    );
    const unsubInvites = onSnapshot(
      invitesQuery,
      (snapshot) => {
        const items: AssociationInviteCode[] = snapshot.docs
          .map((d) => {
            const data = d.data();
            const expTs = data.expiresAt?.toDate ? (data.expiresAt.toDate() as Date) : null;
            const usedTs = data.usedAt?.toDate ? (data.usedAt.toDate() as Date) : null;
            const createdTs = data.createdAt?.toDate ? (data.createdAt.toDate() as Date) : null;
            return {
              code: String(data.code || d.id),
              assocId: String(data.assocId || ''),
              assocName: String(data.assocName || ''),
              assocRiver: String(data.assocRiver || ''),
              assocOwnerId: String(data.assocOwnerId || targetAssoc.ownerId),
              memberName: String(data.memberName || ''),
              rosterEntryId: data.rosterEntryId ? String(data.rosterEntryId) : undefined,
              status:
                data.status === 'used'
                  ? 'used'
                  : data.status === 'revoked'
                    ? 'revoked'
                    : 'active',
              usedBy: data.usedBy ? String(data.usedBy) : undefined,
              usedByName: data.usedByName ? String(data.usedByName) : undefined,
              usedAtIso: usedTs ? usedTs.toISOString() : undefined,
              expiresAtIso: expTs ? expTs.toISOString() : new Date().toISOString(),
              createdAtIso: createdTs ? createdTs.toISOString() : undefined,
            } as AssociationInviteCode;
          })
          .sort((a, b) => (b.createdAtIso || '').localeCompare(a.createdAtIso || ''));
        setAssociationInvites(items);
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'association_invites')
    );

    let unsubMembers: (() => void) | undefined;
    if (targetAssoc.ownerId === user.uid) {
      const membersQuery = query(
        collection(db, 'associations', selectedAssocId, 'members'),
        where('assocOwnerId', '==', user.uid)
      );
      unsubMembers = onSnapshot(
        membersQuery,
        (snapshot) => {
          const list: AssociationMemberInfo[] = snapshot.docs.map((d) => {
            const data = d.data();
            return {
              userId: String(data.userId || d.id),
              assocId: String(data.assocId || selectedAssocId),
              displayName: String(data.displayName || 'Član'),
              role: data.role === 'admin' ? 'admin' : 'member',
            };
          });
          setAssocMembers(list);
        },
        () => {
          setAssocMembers([]);
        }
      );
    } else {
      setAssocMembers([]);
    }

    return () => {
      unsubRoster();
      unsubInvites();
      if (unsubMembers) unsubMembers();
    };
  }, [authReady, user, selectedAssocId, associations]);

  // Active warden stats UID (own approved profile or selected delegated warden profile)
  const activeStatsWardenUid = useMemo(() => {
    if (!user) return '';
    const ownApproved = myWardenProfile?.approvalStatus === 'approved' || isAdmin;
    const validTargets: string[] = [];
    if (ownApproved) validTargets.push(user.uid);
    for (const dw of delegatedWardenProfiles) {
      if (!validTargets.includes(dw.ownerId)) validTargets.push(dw.ownerId);
    }
    if (selectedStatsWardenUid && validTargets.includes(selectedStatsWardenUid)) {
      return selectedStatsWardenUid;
    }
    return validTargets[0] || '';
  }, [user, myWardenProfile?.approvalStatus, isAdmin, delegatedWardenProfiles, selectedStatsWardenUid]);

  // Private Warden Patrol Logs listener (approved warden/president, authorized delegate, or admin)
  useEffect(() => {
    if (!authReady || !user || !activeStatsWardenUid) {
      setWardenPatrolLogs([]);
      return;
    }

    const logsQuery = query(
      collection(db, 'users', activeStatsWardenUid, 'warden_patrol_logs'),
      where('ownerId', '==', activeStatsWardenUid)
    );
    const unsubLogs = onSnapshot(
      logsQuery,
      (snapshot) => {
        const items: WardenPatrolLog[] = snapshot.docs.map((d) => {
          const data = d.data();
          const createdTs = data.createdAt?.toDate ? (data.createdAt.toDate() as Date) : null;
          const validTimes: WardenPatrolTimeOfDay[] = ['jutro', 'podne', 'vece', 'noc'];
          const tod = validTimes.includes(data.timeOfDay as WardenPatrolTimeOfDay)
            ? (data.timeOfDay as WardenPatrolTimeOfDay)
            : 'jutro';
          return {
            id: d.id,
            ownerId: String(data.ownerId || activeStatsWardenUid),
            patrolDate: String(data.patrolDate || ''),
            river: String(data.river || ''),
            sector: String(data.sector || ''),
            timeOfDay: tod,
            checkedAnglers: Math.max(0, Number(data.checkedAnglers || 0)),
            validPermits: Math.max(0, Number(data.validPermits || 0)),
            irregularitiesCount: Math.max(0, Number(data.irregularitiesCount || 0)),
            violationTypes: Array.isArray(data.violationTypes)
              ? (data.violationTypes.filter(
                  (v: unknown): v is WardenViolationType => typeof v === 'string'
                ) as WardenViolationType[])
              : [],
            protocolRef: data.protocolRef ? String(data.protocolRef) : undefined,
            notes: data.notes ? String(data.notes) : undefined,
            createdAtIso: createdTs ? createdTs.toISOString() : undefined,
          };
        });
        items.sort((a, b) => (b.patrolDate || '').localeCompare(a.patrolDate || ''));
        setWardenPatrolLogs(items);
      },
      (error) =>
        handleFirestoreError(
          error,
          OperationType.LIST,
          `users/${activeStatsWardenUid}/warden_patrol_logs`
        )
    );

    return unsubLogs;
  }, [authReady, user, activeStatsWardenUid]);

  // Active commercial organizer entity (own approved org or delegated approved org)
  const activeCommercialOrg = useMemo(() => {
    if (!user) return null;
    const own = myCommercialOrganizers.find((o) => o.approvalStatus === 'approved');
    if (own) return own;
    const delegated = cloudCommercialOrganizers.find(
      (o) => o.approvalStatus === 'approved' && Boolean(o.delegateUids?.includes(user.uid))
    );
    return delegated || null;
  }, [user, myCommercialOrganizers, cloudCommercialOrganizers]);

  // Private Commercial Organizer Team Records listener (approved commercial organizer, delegate, or admin)
  useEffect(() => {
    if (!authReady || !user || (!activeCommercialOrg && !isAdmin)) {
      setCommercialTeamRecords([]);
      return;
    }

    const targetOwnerUid = activeCommercialOrg ? activeCommercialOrg.ownerId : user.uid;
    const isDelegateOnly = Boolean(activeCommercialOrg && activeCommercialOrg.ownerId !== user.uid);
    const recordsQuery = isDelegateOnly && activeCommercialOrg
      ? query(
          collection(db, 'users', targetOwnerUid, 'commercial_team_records'),
          where('ownerId', '==', targetOwnerUid),
          where('organizerId', '==', activeCommercialOrg.id)
        )
      : query(
          collection(db, 'users', targetOwnerUid, 'commercial_team_records'),
          where('ownerId', '==', targetOwnerUid)
        );
    const unsubRecords = onSnapshot(
      recordsQuery,
      (snapshot) => {
        const items: CommercialTeamRecord[] = snapshot.docs.map((d) => {
          const data = d.data();
          const createdTs = data.createdAt?.toDate ? (data.createdAt.toDate() as Date) : null;
          const updatedTs = data.updatedAt?.toDate ? (data.updatedAt.toDate() as Date) : null;
          const status: CommercialFeeStatus =
            data.feeStatus === 'uplaceno'
              ? 'uplaceno'
              : data.feeStatus === 'otkazano'
                ? 'otkazano'
                : 'rezervisano';
          return {
            id: d.id,
            ownerId: String(data.ownerId || targetOwnerUid),
            organizerId: data.organizerId ? String(data.organizerId) : undefined,
            compId: data.compId ? String(data.compId) : undefined,
            compTitle: String(data.compTitle || ''),
            teamName: String(data.teamName || ''),
            captainName: String(data.captainName || ''),
            contactNote: data.contactNote ? String(data.contactNote) : undefined,
            feeStatus: status,
            feeAmount: typeof data.feeAmount === 'number' ? Number(data.feeAmount) : undefined,
            currency: data.currency === 'EUR' ? 'EUR' : data.currency === 'RSD' ? 'RSD' : undefined,
            catchWeightKg:
              typeof data.catchWeightKg === 'number' ? Number(data.catchWeightKg) : undefined,
            isRegularTeam: Boolean(data.isRegularTeam),
            notes: data.notes ? String(data.notes) : undefined,
            createdAtIso: createdTs ? createdTs.toISOString() : undefined,
            updatedAtIso: updatedTs ? updatedTs.toISOString() : undefined,
          };
        });
        items.sort((a, b) =>
          (b.updatedAtIso || b.createdAtIso || '').localeCompare(a.updatedAtIso || a.createdAtIso || '')
        );
        setCommercialTeamRecords(items);
      },
      (error) =>
        handleFirestoreError(
          error,
          OperationType.LIST,
          `users/${targetOwnerUid}/commercial_team_records`
        )
    );

    return unsubRecords;
  }, [authReady, user, activeCommercialOrg, isAdmin]);

  // Public Restricted Zones / Sanctuaries listener
  useEffect(() => {
    const qZones = query(collection(db, 'restricted_zones'), where('isActive', '==', true));
    const unsub = onSnapshot(
      qZones,
      (snap) => {
        const list: RestrictedZone[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            authorId: String(data.authorId || ''),
            authorName: String(data.authorName || ''),
            zoneKind: (data.zoneKind as RestrictedZone['zoneKind']) || 'zimovnik',
            name: String(data.name || ''),
            river: String(data.river || ''),
            lat: Number(data.lat) || 0,
            lng: Number(data.lng) || 0,
            radiusM: Number(data.radiusM) || 500,
            activePeriod: data.activePeriod ? String(data.activePeriod) : undefined,
            notes: data.notes ? String(data.notes) : undefined,
            isActive: Boolean(data.isActive),
          };
        });
        setRestrictedZones(list);
      },
      () => {
        // Ignore offline/permission fallback; built-in sanctuaries still render
      }
    );
    return unsub;
  }, []);

  // Public Boat Ramps, Anonymous 7-day Poaching Map Pins, and Global App Settings listeners
  useEffect(() => {
    const qRamps = query(collection(db, 'map_ramps'), where('isActive', '==', true));
    const unsubRamps = onSnapshot(
      qRamps,
      (snap) => {
        const list: MapBoatRamp[] = snap.docs
          .map((d) => {
            const data = d.data();
            const ts = data.createdAt as Timestamp | undefined;
            return {
              id: d.id,
              authorId: String(data.authorId || ''),
              authorName: String(data.authorName || ''),
              assocId: data.assocId ? String(data.assocId) : undefined,
              wardenOwnerId: data.wardenOwnerId ? String(data.wardenOwnerId) : undefined,
              name: String(data.name || ''),
              river: String(data.river || ''),
              surfaceType: (data.surfaceType as BoatRampSurface) || 'beton',
              lat: Number(data.lat) || 0,
              lng: Number(data.lng) || 0,
              notes: data.notes ? String(data.notes) : undefined,
              isActive: Boolean(data.isActive),
              createdAtIso: ts ? ts.toDate().toISOString() : undefined,
            };
          })
          .sort((a, b) => (b.createdAtIso || '').localeCompare(a.createdAtIso || ''));
        setMapRamps(list);
      },
      () => {
        setMapRamps([]);
      }
    );

    const qPins = query(collection(db, 'poaching_map_pins'), where('isActive', '==', true));
    const unsubPins = onSnapshot(
      qPins,
      (snap) => {
        const nowMs = Date.now();
        const list: PublicPoachingPin[] = snap.docs
          .map((d) => {
            const data = d.data();
            const createdTs = data.createdAt as Timestamp | undefined;
            const expiresTs = data.expiresAt as Timestamp | undefined;
            return {
              id: d.id,
              incidentType: (data.incidentType as PoachingIncidentType) || 'krivolov',
              river: String(data.river || ''),
              summary: String(data.summary || ''),
              lat: Number(data.lat) || 0,
              lng: Number(data.lng) || 0,
              status: data.status === 'reviewed' ? ('reviewed' as const) : ('open' as const),
              isActive: Boolean(data.isActive),
              createdAtIso: createdTs ? createdTs.toDate().toISOString() : undefined,
              expiresAtIso: expiresTs ? expiresTs.toDate().toISOString() : undefined,
            };
          })
          .filter((pin) => !pin.expiresAtIso || Date.parse(pin.expiresAtIso) > nowMs)
          .sort((a, b) => (b.createdAtIso || '').localeCompare(a.createdAtIso || ''));
        setPoachingMapPins(list);
      },
      () => {
        setPoachingMapPins([]);
      }
    );

    const unsubSettings = onSnapshot(
      doc(db, 'app_settings', 'global'),
      (snap) => {
        if (!snap.exists()) {
          setAppSettings({ registrationCenterVisibility: 'all' });
          return;
        }
        const data = snap.data();
        const vis =
          data.registrationCenterVisibility === 'hidden' ||
          data.registrationCenterVisibility === 'unregistered_only'
            ? data.registrationCenterVisibility
            : 'all';
        const ts = data.updatedAt as Timestamp | undefined;
        setAppSettings({
          registrationCenterVisibility: vis,
          updatedBy: data.updatedBy ? String(data.updatedBy) : undefined,
          updatedAtIso: ts ? ts.toDate().toISOString() : undefined,
        });
      },
      () => {
        // Default visibility when global settings doc doesn't exist yet
      }
    );

    return () => {
      unsubRamps();
      unsubPins();
      unsubSettings();
    };
  }, []);

  // Confidential Poaching / Pollution Reports listener (wardens/admins see all; anglers see own)
  useEffect(() => {
    if (!user) {
      setPoachingReports([]);
      return;
    }
    const canSeeAll = isAdmin || myWardenProfile?.approvalStatus === 'approved';
    const qPoaching = canSeeAll
      ? query(collection(db, 'poaching_reports'), orderBy('createdAt', 'desc'))
      : query(collection(db, 'poaching_reports'), where('reporterId', '==', user.uid));

    const unsub = onSnapshot(
      qPoaching,
      (snap) => {
        const list: PoachingReport[] = snap.docs
          .map((d) => {
            const data = d.data();
            const ts = data.createdAt as Timestamp | undefined;
            return {
              id: d.id,
              reporterId: String(data.reporterId || ''),
              reporterName: String(data.reporterName || 'Ribolovac'),
              isAnonymous: Boolean(data.isAnonymous),
              incidentType: (data.incidentType as PoachingIncidentType) || 'krivolov',
              river: String(data.river || ''),
              sector: data.sector ? String(data.sector) : undefined,
              lat: typeof data.lat === 'number' ? data.lat : undefined,
              lng: typeof data.lng === 'number' ? data.lng : undefined,
              description: String(data.description || ''),
              photoDataUrl: data.photoDataUrl ? String(data.photoDataUrl) : undefined,
              status: data.status === 'reviewed' ? ('reviewed' as const) : ('open' as const),
              createdAtIso: ts ? ts.toDate().toISOString() : undefined,
            };
          })
          .sort((a, b) => (b.createdAtIso || '').localeCompare(a.createdAtIso || ''));
        setPoachingReports(list);
      },
      () => {
        setPoachingReports([]);
      }
    );
    return unsub;
  }, [user, isAdmin, myWardenProfile?.approvalStatus]);

  // Member-only Angler Water Reports listener (strictly scoped to joined associations)
  useEffect(() => {
    if (!authReady || !user || memberships.length === 0) {
      setCloudReports([]);
      return;
    }

    const reportsByAssoc = new Map<string, RiverReport[]>();
    const recomputeMerged = () => {
      const merged: RiverReport[] = [];
      for (const list of reportsByAssoc.values()) {
        merged.push(...list);
      }
      merged.sort((a, b) => (b.createdAtIso || '').localeCompare(a.createdAtIso || ''));
      setCloudReports(merged);
    };

    const unsubs = memberships.map((membership) => {
      const boardPath = `associations/${membership.assocId}/water_reports/latest`;
      return onSnapshot(
        doc(db, 'associations', membership.assocId, 'water_reports', 'latest'),
        (snap) => {
          if (!snap.exists()) {
            reportsByAssoc.set(membership.assocId, []);
            recomputeMerged();
            return;
          }
          const data = snap.data();
          const rawReports = Array.isArray(data.reports) ? data.reports : [];
          const mapped: RiverReport[] = rawReports.map((item: Record<string, unknown>) => {
            const iso = String(item.createdAtIso || '');
            const parsedDate = iso ? new Date(iso) : null;
            const validDate =
              parsedDate && !Number.isNaN(parsedDate.getTime()) ? parsedDate : null;
            return {
              id: String(item.id || ''),
              assocId: String(item.assocId || membership.assocId),
              assocName: String(item.assocName || membership.assocName),
              authorId: String(item.authorId || ''),
              authorName: String(item.authorName || 'Ribolovac'),
              river: String(item.river || ''),
              area: String(item.area || ''),
              waterState: String(item.waterState || ''),
              message: String(item.message || ''),
              isPublic: false,
              createdAtIso: iso || undefined,
              createdAtLabel: validDate
                ? validDate.toLocaleDateString(locale, {
                    day: 'numeric',
                    month: 'short',
                    hour: '2-digit',
                    minute: '2-digit',
                  })
                : undefined,
            };
          });
          reportsByAssoc.set(membership.assocId, mapped);
          recomputeMerged();
        },
        (error) => {
          const msg = error instanceof Error ? error.message : String(error);
          if (!msg.toLowerCase().includes('permission')) {
            handleFirestoreError(error, OperationType.GET, boardPath);
          }
        }
      );
    });

    return () => {
      unsubs.forEach((unsub) => unsub());
    };
  }, [authReady, user, memberships, locale]);

  // Persist local guest collections
  useEffect(() => {
    if (!user) {
      try {
        localStorage.setItem(LOCAL_CATCHES_KEY, JSON.stringify(localCatches));
        localStorage.setItem(LOCAL_LICENSES_KEY, JSON.stringify(localLicenses));
        localStorage.setItem(LOCAL_SPOTS_KEY, JSON.stringify(localSpots));
        localStorage.setItem(LOCAL_FEEDINGS_KEY, JSON.stringify(localFeedings));
        localStorage.setItem(LOCAL_SHOPS_KEY, JSON.stringify(localShops));
        localStorage.setItem(LOCAL_CLASSIFIEDS_KEY, JSON.stringify(localClassifieds));
        localStorage.setItem(LOCAL_WATERS_KEY, JSON.stringify(localWaters));
        localStorage.setItem(LOCAL_COMPETITIONS_KEY, JSON.stringify(localCompetitions));
        localStorage.setItem(LOCAL_REGISTRATIONS_KEY, JSON.stringify(localRegistrations));
        localStorage.setItem(LOCAL_WARDENS_KEY, JSON.stringify(localWardenReports));
        localStorage.setItem(LOCAL_GEAR_KEY, JSON.stringify(localGear));
        localStorage.setItem(LOCAL_SESSIONS_KEY, JSON.stringify(localSessions));
        localStorage.setItem(LOCAL_CHECKLIST_KEY, JSON.stringify(localChecklist));
        localStorage.setItem(LOCAL_EXPENSES_KEY, JSON.stringify(localExpenses));
      } catch {
        // Ignore quota
      }
    }
  }, [
    user,
    localCatches,
    localLicenses,
    localSpots,
    localFeedings,
    localShops,
    localClassifieds,
    localWaters,
    localCompetitions,
    localRegistrations,
    localWardenReports,
    localGear,
    localSessions,
    localChecklist,
    localExpenses,
  ]);

  const loadWeather = useCallback(async () => {
    const targetLat = customCoords ? customCoords.lat : activeStation.lat;
    const targetLng = customCoords ? customCoords.lng : activeStation.lng;
    const targetLabel = customCoords
      ? customCoords.label
      : `${activeStation.river} · ${activeStation.station}`;

    setWeatherLoading(true);
    setWeatherError(null);
    try {
      const snapshot = await fetchLiveWeather(targetLat, targetLng, targetLabel, lang);
      setWeather(snapshot);
    } catch (err) {
      setWeatherError(err instanceof Error ? err.message : t.conditions.loadingForecast);
    } finally {
      setWeatherLoading(false);
    }
  }, [activeStation, customCoords, lang, t.conditions.loadingForecast]);

  useEffect(() => {
    loadWeather();
  }, [loadWeather]);

  const handleSelectStation = async (stationId: string) => {
    const safeStationId = stationId.slice(0, 64);
    const chosen = stations.find((s) => s.id === safeStationId);
    if (chosen?.countryCode) {
      setActiveAdCountryCode(chosen.countryCode);
    }
    setCustomCoords(null);
    setLocationSourceMode('station');
    setActiveStationId(safeStationId);
    localStorage.setItem(LOCAL_STATION_ID_KEY, safeStationId);
    if (user) {
      const userPath = `users/${user.uid}`;
      const userRef = doc(db, 'users', user.uid);
      try {
        const snap = await getDoc(userRef);
        if (snap.exists()) {
          await updateDoc(userRef, {
            defaultStationId: safeStationId,
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(userRef, {
            ownerId: user.uid,
            displayName: (user.displayName || 'Ribolovac').slice(0, 80),
            defaultStationId: safeStationId,
            preferredLanguage: lang,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, userPath);
      }
    }
  };

  const handleAddCustomStation = (customStation: RiverStation) => {
    setStations((prev) => {
      const filtered = prev.filter((s) => s.id !== customStation.id);
      const next = [customStation, ...filtered];
      try {
        const customOnly = next.filter((s) => s.isCustom);
        localStorage.setItem(LOCAL_CUSTOM_STATIONS_KEY, JSON.stringify(customOnly));
      } catch {
        // Ignore quota
      }
      return next;
    });
    handleSelectStation(customStation.id);
  };

  const handlePickManualCity = async (loc: EuropeanLocationResult) => {
    const hydro = await fetchLiveRiverDischarge(loc.lat, loc.lng).catch(() => null);
    const customStation = buildCustomEuropeanStation(loc, hydro);
    setStations((prev) => {
      const filtered = prev.filter((s) => s.id !== customStation.id);
      const next = [customStation, ...filtered];
      try {
        const customOnly = next.filter((s) => s.isCustom);
        localStorage.setItem(LOCAL_CUSTOM_STATIONS_KEY, JSON.stringify(customOnly));
      } catch {
        // Ignore quota
      }
      return next;
    });
    setActiveStationId(customStation.id);
    localStorage.setItem(LOCAL_STATION_ID_KEY, customStation.id);
    if (loc.countryCode) {
      setActiveAdCountryCode(loc.countryCode);
    }
    setCustomCoords({
      lat: loc.lat,
      lng: loc.lng,
      label: `${loc.name} (${loc.countryCode})`,
    });
    setLocationSourceMode('city');
  };

  const handleChangeLanguage = async (nextLang: LanguageCode) => {
    setLang(nextLang);
    setActiveAdCountryCode(DEFAULT_COUNTRY_FOR_LANG[nextLang] || 'RS');
    if (user) {
      const userPath = `users/${user.uid}`;
      const userRef = doc(db, 'users', user.uid);
      try {
        const snap = await getDoc(userRef);
        if (snap.exists()) {
          await updateDoc(userRef, {
            preferredLanguage: nextLang,
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(userRef, {
            ownerId: user.uid,
            displayName: (user.displayName || 'Ribolovac').slice(0, 80),
            defaultStationId: activeStationId.slice(0, 64),
            preferredLanguage: nextLang,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, userPath);
      }
    }
  };

  const displayedCustomShops = useMemo(() => {
    const byId = new Map<string, TackleShop>();
    if (isAdmin) {
      for (const s of adminCloudShops) byId.set(s.id, s);
    }
    for (const s of myCloudShops) {
      if (!byId.has(s.id)) byId.set(s.id, s);
    }
    for (const s of cloudShops) {
      if (!byId.has(s.id)) byId.set(s.id, s);
    }
    for (const s of localShops) {
      if (!byId.has(s.id)) byId.set(s.id, s);
    }
    return Array.from(byId.values());
  }, [isAdmin, adminCloudShops, myCloudShops, cloudShops, localShops]);

  // Automatic deletion of expired shop ads when admin is signed in
  useEffect(() => {
    if (!isAdmin || adminCloudShops.length === 0) return;
    const nowMs = Date.now();
    const expired = adminCloudShops.filter(
      (s) => s.adExpiresAtIso && !Number.isNaN(Date.parse(s.adExpiresAtIso)) && Date.parse(s.adExpiresAtIso) <= nowMs
    );
    if (expired.length === 0) return;
    for (const s of expired) {
      deleteDoc(doc(db, 'tackle_shops', s.id)).catch(() => {});
    }
  }, [isAdmin, adminCloudShops]);

  // Automatic permanent purge of soft-deleted classified ads after 45-day retention expires
  useEffect(() => {
    if (!isAdmin || adminArchivedClassifieds.length === 0) return;
    const nowMs = Date.now();
    const expiredArchived = adminArchivedClassifieds.filter(
      (ad) =>
        ad.isDeleted &&
        ad.retainUntilIso &&
        !Number.isNaN(Date.parse(ad.retainUntilIso)) &&
        Date.parse(ad.retainUntilIso) <= nowMs
    );
    if (expiredArchived.length === 0) return;
    for (const ad of expiredArchived) {
      deleteDoc(doc(db, 'classified_ads', ad.id)).catch(() => {});
    }
  }, [isAdmin, adminArchivedClassifieds]);

  // Automatic 30-day expiry for classified ads so stale ads never clog the server or public board
  const autoExpiredClassifiedIdsRef = useRef<Set<string>>(new Set());
  useEffect(() => {
    const nowMs = Date.now();
    const isExpired30d = (ad: ClassifiedAd): boolean => {
      if (ad.expiresAtIso && !Number.isNaN(Date.parse(ad.expiresAtIso))) {
        return Date.parse(ad.expiresAtIso) <= nowMs;
      }
      if (ad.createdAtIso && !Number.isNaN(Date.parse(ad.createdAtIso))) {
        return Date.parse(ad.createdAtIso) + 30 * 24 * 60 * 60 * 1000 <= nowMs;
      }
      return false;
    };

    // Clean expired local guest ads immediately
    setLocalClassifieds((prev) => {
      const next = prev.filter((ad) => !isExpired30d(ad));
      return next.length === prev.length ? prev : next;
    });

    if (!user) return;
    const canWrite = Boolean(
      user.emailVerified || user.providerData.some((p) => p.providerId === 'facebook.com')
    );
    if (!canWrite) return;

    const candidates = isAdmin ? [...cloudClassifieds, ...myCloudClassifieds] : myCloudClassifieds;
    const seen = new Set<string>();
    const toArchive: ClassifiedAd[] = [];
    for (const ad of candidates) {
      if (seen.has(ad.id) || ad.isDeleted || autoExpiredClassifiedIdsRef.current.has(ad.id)) {
        continue;
      }
      seen.add(ad.id);
      if ((isAdmin || ad.ownerId === user.uid) && isExpired30d(ad)) {
        toArchive.push(ad);
      }
    }
    if (toArchive.length === 0) return;

    const retainUntil = Timestamp.fromMillis(Date.now() + 45 * 24 * 60 * 60 * 1000);
    for (const ad of toArchive) {
      autoExpiredClassifiedIdsRef.current.add(ad.id);
      updateDoc(doc(db, 'classified_ads', ad.id), {
        isActive: false,
        isDeleted: true,
        deletedAt: serverTimestamp(),
        deletedBy: user.uid,
        retainUntil,
        updatedAt: serverTimestamp(),
      }).catch(() => {
        autoExpiredClassifiedIdsRef.current.delete(ad.id);
      });
    }
  }, [user, isAdmin, cloudClassifieds, myCloudClassifieds]);

  const visibleCustomShops = useMemo(() => {
    const nowMs = Date.now();
    return displayedCustomShops.filter((s) => {
      const isExpired = Boolean(
        s.adExpiresAtIso &&
          !Number.isNaN(Date.parse(s.adExpiresAtIso)) &&
          Date.parse(s.adExpiresAtIso) <= nowMs
      );
      if (isExpired && !isAdmin) return false;
      return (
        s.adApprovalStatus === 'approved' ||
        isAdmin ||
        (user ? s.ownerId === user.uid : s.ownerId === 'local')
      );
    });
  }, [displayedCustomShops, isAdmin, user]);

  const displayedAllShops = useMemo(() => displayedCustomShops, [displayedCustomShops]);

  const visibleAllShops = useMemo(() => visibleCustomShops, [visibleCustomShops]);

  const handleComputeNearestAt = useCallback(
    (lat: number, lng: number) => {
      const found = findNearestShops(lat, lng, visibleCustomShops, 5);
      setNearestShopsResult(found.length > 0 ? found : null);
    },
    [visibleCustomShops]
  );

  const handleUseGps = () => {
    if (!navigator.geolocation) {
      handleComputeNearestAt(activeStation.lat, activeStation.lng);
      setWeatherError(t.conditions.gpsUnsupported);
      return;
    }
    setGpsLoading(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        setLocationSourceMode('gps');
        handleComputeNearestAt(lat, lng);

        try {
          const [hydro, geoRes] = await Promise.all([
            fetchLiveRiverDischarge(lat, lng).catch(() => null),
            fetch(
              `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&accept-language=${
                lang === 'other' ? 'en' : lang
              }`
            )
              .then((r) => (r.ok ? r.json() : null))
              .catch(() => null),
          ]);

          const nearestExisting = stations.reduce<{ st: RiverStation; dist: number } | null>(
            (best, st) => {
              const dist = haversineDistanceKm(lat, lng, st.lat, st.lng);
              if (!best || dist < best.dist) return { st, dist };
              return best;
            },
            null
          );

          const addr = (geoRes as { address?: Record<string, string> } | null)?.address;
          const resolvedCountryCode =
            addr?.country_code?.toUpperCase() || nearestExisting?.st.countryCode || 'EU';
          const resolvedCountryName =
            addr?.country || nearestExisting?.st.countryName || resolvedCountryCode;
          const resolvedCity =
            addr?.city ||
            addr?.town ||
            addr?.village ||
            addr?.municipality ||
            t.conditions.myGpsLocation;

          setActiveAdCountryCode(resolvedCountryCode);
          setCustomCoords({
            lat,
            lng,
            label: `${resolvedCity} (${resolvedCountryCode})`,
          });

          if (!nearestExisting || nearestExisting.dist > 15 || hydro || addr) {
            const gpsStation = buildCustomEuropeanStation(
              {
                id: 'gps_current',
                name: resolvedCity,
                countryCode: resolvedCountryCode,
                countryName: resolvedCountryName,
                lat: Number(lat.toFixed(4)),
                lng: Number(lng.toFixed(4)),
                region: inferEuropeRegion(resolvedCountryCode, lat, lng),
              },
              hydro
            );
            setStations((prev) => [gpsStation, ...prev.filter((s) => s.id !== 'gps_current')]);
            setActiveStationId('gps_current');
          } else {
            setActiveStationId(nearestExisting.st.id);
          }
        } catch {
          setCustomCoords({
            lat,
            lng,
            label: `${t.conditions.myGpsLocation} (${lat.toFixed(2)}, ${lng.toFixed(2)})`,
          });
        } finally {
          setGpsLoading(false);
        }
      },
      () => {
        handleComputeNearestAt(activeStation.lat, activeStation.lng);
        setWeatherError(t.conditions.gpsDenied);
        setGpsLoading(false);
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const handleFindNearestShop = () => {
    if (!navigator.geolocation) {
      handleComputeNearestAt(
        customCoords ? customCoords.lat : activeStation.lat,
        customCoords ? customCoords.lng : activeStation.lng
      );
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        handleComputeNearestAt(pos.coords.latitude, pos.coords.longitude);
      },
      () => {
        handleComputeNearestAt(
          customCoords ? customCoords.lat : activeStation.lat,
          customCoords ? customCoords.lng : activeStation.lng
        );
      },
      { enableHighAccuracy: true, timeout: 6000 }
    );
  };

  const handleShowShopOnMap = (shop: TackleShop) => {
    setFocusedCompetitionId(null);
    setFocusedShopId(shop.id);
    setActiveTab('mape');
  };

  const handleShowCompetitionOnMap = (comp: FishingCompetition) => {
    setFocusedShopId(null);
    setFocusedCompetitionId(comp.id);
    setActiveTab('mape');
  };

  const handleUpdateStationObservation = (
    stationId: string,
    patch: Partial<
      Pick<
        RiverStation,
        | 'waterLevelCm'
        | 'delta24hCm'
        | 'trend'
        | 'waterTempC'
        | 'clarity'
        | 'rapidAlertThresholdCm'
        | 'dischargeM3s'
        | 'history7d'
      >
    >
  ) => {
    setStations((prev) => {
      const next = prev.map((s) => (s.id === stationId ? { ...s, ...patch } : s));
      try {
        const customOnly = next.filter((s) => s.isCustom);
        localStorage.setItem(LOCAL_CUSTOM_STATIONS_KEY, JSON.stringify(customOnly));
      } catch {
        // Ignore quota
      }
      return next;
    });
  };

  const moon = useMemo(() => calculateMoonPhase(new Date(), lang), [lang]);

  const recommendations = useMemo(() => {
    const fallbackWeather: WeatherSnapshot = weather || {
      locationLabel: `${activeStation.river} · ${activeStation.station}`,
      tempC: 14,
      apparentTempC: 14,
      humidityPct: 65,
      pressureHpa: 1015,
      pressureTrend: 'stabilan',
      windKmh: 8,
      windDirectionDeg: 180,
      cloudCoverPct: 40,
      weatherCode: 2,
      weatherLabel: 'Pretežno vedro',
      hourly: [],
      daily: [],
      fetchedAt: new Date().toISOString(),
    };
    return getFishingRecommendations(fallbackWeather, activeStation, moon, lang);
  }, [weather, activeStation, moon, lang]);

  const displayedCatches = user && isOnline ? cloudCatches : localCatches;
  const displayedLicenses = user && isOnline ? cloudLicenses : localLicenses;
  const displayedSpots = user && isOnline ? cloudSpots : localSpots;
  const displayedFeedings = user && isOnline ? cloudFeedings : localFeedings;
  const displayedGear = user && isOnline ? cloudGear : localGear;
  const displayedSessions = user && isOnline ? cloudSessions : localSessions;
  const displayedChecklist = user && isOnline && cloudChecklist.length > 0 ? cloudChecklist : localChecklist;
  const displayedExpenses = user && isOnline ? cloudExpenses : localExpenses;
  const displayedReports = useMemo(
    () => (user && memberships.length > 0 ? cloudReports : []),
    [user, memberships.length, cloudReports]
  );
  const displayedWardenReports = useMemo(
    () => [...cloudWardenReports, ...localWardenReports],
    [cloudWardenReports, localWardenReports]
  );
  const displayedClassifieds = useMemo(() => {
    const nowMs = Date.now();
    const isExpired = (ad: ClassifiedAd): boolean => {
      if (ad.isDeleted) return true;
      if (ad.expiresAtIso && !Number.isNaN(Date.parse(ad.expiresAtIso))) {
        return Date.parse(ad.expiresAtIso) <= nowMs;
      }
      if (ad.createdAtIso && !Number.isNaN(Date.parse(ad.createdAtIso))) {
        return Date.parse(ad.createdAtIso) + 30 * 24 * 60 * 60 * 1000 <= nowMs;
      }
      return false;
    };
    const byId = new Map<string, ClassifiedAd>();
    for (const ad of myCloudClassifieds) {
      if (!isExpired(ad)) byId.set(ad.id, ad);
    }
    for (const ad of cloudClassifieds) {
      if (!byId.has(ad.id) && !isExpired(ad)) byId.set(ad.id, ad);
    }
    for (const ad of localClassifieds) {
      if (!byId.has(ad.id) && !isExpired(ad)) byId.set(ad.id, ad);
    }
    return Array.from(byId.values()).sort((a, b) =>
      (b.createdAtIso || '').localeCompare(a.createdAtIso || '')
    );
  }, [myCloudClassifieds, cloudClassifieds, localClassifieds]);

  const displayedWaters = useMemo(() => {
    const byId = new Map<string, CommercialWater>();
    for (const w of myCloudWaters) byId.set(w.id, w);
    for (const w of cloudWaters) {
      if (!byId.has(w.id)) byId.set(w.id, w);
    }
    for (const w of localWaters) {
      if (!byId.has(w.id)) byId.set(w.id, w);
    }
    return Array.from(byId.values()).sort((a, b) =>
      (b.createdAtIso || '').localeCompare(a.createdAtIso || '')
    );
  }, [myCloudWaters, cloudWaters, localWaters]);

  const displayedCompetitions = useMemo(() => {
    const byId = new Map<string, FishingCompetition>();
    if (isAdmin) {
      for (const comp of adminCloudCompetitions) byId.set(comp.id, comp);
    }
    for (const comp of myCloudCompetitions) {
      if (!byId.has(comp.id)) byId.set(comp.id, comp);
    }
    for (const comp of cloudCompetitions) {
      if (!byId.has(comp.id)) byId.set(comp.id, comp);
    }
    for (const comp of localCompetitions) {
      if (!byId.has(comp.id)) byId.set(comp.id, comp);
    }
    return Array.from(byId.values()).sort((a, b) =>
      (b.createdAtIso || '').localeCompare(a.createdAtIso || '')
    );
  }, [isAdmin, adminCloudCompetitions, myCloudCompetitions, cloudCompetitions, localCompetitions]);

  const displayedRegistrationsByComp = useMemo(() => {
    return {
      ...localRegistrations,
      ...cloudRegistrationsByComp,
    };
  }, [localRegistrations, cloudRegistrationsByComp]);

  const displayedCompInvitations = useMemo(() => {
    const byId = new Map<string, CompetitionInvitation>();
    for (const inv of myTargetCompInvitations) byId.set(inv.id, inv);
    for (const inv of cloudCompInvitations) {
      if (!byId.has(inv.id)) byId.set(inv.id, inv);
    }
    for (const inv of localCompInvitations) {
      if (!byId.has(inv.id)) byId.set(inv.id, inv);
    }
    return Array.from(byId.values()).sort((a, b) =>
      (b.createdAtIso || '').localeCompare(a.createdAtIso || '')
    );
  }, [myTargetCompInvitations, cloudCompInvitations, localCompInvitations]);

  const myPendingInvitationsCount = useMemo(() => {
    if (!user) return 0;
    const myAssocIds = new Set(memberships.map((mem) => mem.assocId));
    return displayedCompInvitations.filter(
      (inv) =>
        inv.status === 'pending' &&
        (inv.targetAssocOwnerId === user.uid || myAssocIds.has(inv.targetAssocId))
    ).length;
  }, [user, memberships, displayedCompInvitations]);

  const handleSignIn = () => {
    setAuthNotice(null);
    setIsAuthModalOpen(true);
  };

  const handleGoogleLogin = async () => {
    setAuthNotice(null);
    await signInWithPopup(auth, googleProvider);
  };

  const handleFacebookLogin = async () => {
    setAuthNotice(null);
    await signInWithPopup(auth, facebookProvider);
  };

  const handleEmailLogin = async (email: string, password: string) => {
    setAuthNotice(null);
    await signInWithEmailAndPassword(auth, email, password);
  };

  const handleEmailRegister = async (displayName: string, email: string, password: string) => {
    setAuthNotice(null);
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    if (displayName.trim()) {
      await updateProfile(cred.user, { displayName: displayName.trim().slice(0, 80) });
    }
    try {
      await sendEmailVerification(cred.user);
      setAuthNotice(`Nalog je kreiran. Poslali smo verifikacioni email na ${email}.`);
    } catch {
      // Verification email best effort
    }
  };

  const handlePasswordReset = async (email: string) => {
    await sendPasswordResetEmail(auth, email);
  };

  const handleSendMagicLink = async (email: string) => {
    await sendSignInLinkToEmail(auth, email, {
      url: window.location.origin,
      handleCodeInApp: true,
    });
    window.localStorage.setItem(MAGIC_LINK_EMAIL_STORAGE_KEY, email);
  };

  const handleSignOut = async () => {
    await signOut(auth);
    // Clear cached account-owned records on explicit sign-out for privacy on shared devices
    setLocalCatches((prev) => prev.filter((item) => !item.ownerId));
    setLocalLicenses((prev) => prev.filter((item) => !item.ownerId));
    setLocalSpots((prev) => prev.filter((item) => !item.ownerId));
    setLocalFeedings((prev) => prev.filter((item) => !item.ownerId));
    setLocalGear((prev) => prev.filter((item) => !item.ownerId));
    setLocalSessions((prev) => prev.filter((item) => !item.ownerId));
    setLocalExpenses((prev) => prev.filter((item) => !item.ownerId));
    setLocalChecklist(
      getLocalizedChecklistLabels(lang).map((label, idx) => ({
        id: `chk_def_${idx + 1}`,
        label,
        checked: false,
      }))
    );
    setAuthNotice(null);
  };

  // CRUD handlers
  const handleSaveCatch = async (
    entry: Omit<CatchEntry, 'id'>,
    media: { extraPhotos: string[]; videoDataUrl?: string }
  ) => {
    const id = makeSafeId('catch');
    if (media.extraPhotos.length > 0 || media.videoDataUrl) {
      const mediaObj: LocalCatchMedia = {
        catchId: id,
        photos: media.extraPhotos,
        videoDataUrl: media.videoDataUrl,
      };
      await saveCatchMedia(mediaObj);
      setLocalMediaMap((prev) => ({ ...prev, [id]: mediaObj }));
    }

    const caughtDayKey = getLocalDateKey(entry.caughtAt);
    const derivedRiver = (
      entry.locationName?.split(',')[0]?.trim() || activeStation.river
    ).slice(0, 80);

    const matchedSession = displayedSessions.find((s) => {
      if (getLocalDateKey(s.startedAt) !== caughtDayKey) return false;
      const sesRiv = s.river.trim().toLowerCase();
      const drvRiv = derivedRiver.toLowerCase();
      return (
        sesRiv === drvRiv ||
        Boolean(entry.locationName && entry.locationName.toLowerCase().includes(sesRiv))
      );
    });

    const linkedSessionId =
      entry.sessionId && /^[a-zA-Z0-9_\-]{1,128}$/.test(entry.sessionId)
        ? entry.sessionId
        : matchedSession
          ? matchedSession.id
          : makeSafeId('ses');

    if (user) {
      const path = `users/${user.uid}/catches`;
      const safeLength = Math.min(500, Math.max(1, Number(entry.lengthCm) || 35));
      const payload: Record<string, unknown> = {
        ownerId: user.uid,
        species: entry.species,
        weightKg: entry.weightKg,
        lengthCm: safeLength,
        caughtAt: entry.caughtAt,
        sessionId: linkedSessionId,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (entry.locationName?.trim()) payload.locationName = entry.locationName.trim().slice(0, 120);
      if (entry.lat !== undefined) payload.lat = entry.lat;
      if (entry.lng !== undefined) payload.lng = entry.lng;
      if (entry.photoDataUrl) payload.photoDataUrl = entry.photoDataUrl;
      if (entry.extraPhotosCount !== undefined) payload.extraPhotosCount = entry.extraPhotosCount;
      if (entry.hasVideo !== undefined) payload.hasVideo = entry.hasVideo;
      if (entry.baitUsed) payload.baitUsed = entry.baitUsed.slice(0, 100);
      if (entry.feedingUsed) payload.feedingUsed = entry.feedingUsed.slice(0, 140);
      if (entry.hookSize) payload.hookSize = entry.hookSize.slice(0, 30);
      if (entry.rigSystem) payload.rigSystem = entry.rigSystem.slice(0, 60);
      if (entry.gearUsed) payload.gearUsed = entry.gearUsed.slice(0, 100);
      if (entry.notes) payload.notes = entry.notes.slice(0, 500);
      if (entry.weatherSummary) payload.weatherSummary = entry.weatherSummary.slice(0, 160);
      if (typeof entry.released === 'boolean') payload.released = entry.released;
      if (typeof entry.pressureHpa === 'number') payload.pressureHpa = entry.pressureHpa;
      if (typeof entry.tempC === 'number') payload.tempC = entry.tempC;
      if (typeof entry.windKmh === 'number') payload.windKmh = entry.windKmh;
      if (entry.weatherLabel) payload.weatherLabel = entry.weatherLabel.slice(0, 60);
      if (typeof entry.waterLevelCm === 'number') payload.waterLevelCm = entry.waterLevelCm;
      if (typeof entry.waterTempC === 'number') payload.waterTempC = entry.waterTempC;
      if (entry.waterTrend) payload.waterTrend = entry.waterTrend;
      if (entry.moonPhaseName) payload.moonPhaseName = entry.moonPhaseName.slice(0, 60);
      if (typeof entry.moonIlluminationPct === 'number') {
        payload.moonIlluminationPct = entry.moonIlluminationPct;
      }

      try {
        await setDoc(doc(db, path, id), payload);
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `${path}/${id}`);
      }

      // Sync catch -> fishing session automatically
      const sesPath = `users/${user.uid}/sessions`;
      if (matchedSession) {
        const nextCount = Math.min(5000, matchedSession.catchesCount + 1);
        const nextTotalWeight = Number(
          Math.min(5000, matchedSession.totalWeightKg + entry.weightKg).toFixed(2)
        );
        const patch: Record<string, unknown> = {
          catchesCount: nextCount,
          totalWeightKg: nextTotalWeight,
          updatedAt: serverTimestamp(),
        };
        if (!matchedSession.baitUsed && entry.baitUsed) {
          patch.baitUsed = entry.baitUsed.slice(0, 120);
        }
        if (!matchedSession.gearUsed && entry.gearUsed) {
          patch.gearUsed = entry.gearUsed.slice(0, 120);
        }
        if (!matchedSession.species) {
          patch.species = entry.species.slice(0, 80);
        }
        try {
          await updateDoc(doc(db, sesPath, matchedSession.id), patch);
        } catch (error) {
          handleFirestoreError(error, OperationType.UPDATE, `${sesPath}/${matchedSession.id}`);
        }
      } else {
        const autoSesPayload: Record<string, unknown> = {
          ownerId: user.uid,
          title: `${derivedRiver} — ${entry.species}`.slice(0, 120),
          river: derivedRiver,
          startedAt: entry.caughtAt.slice(0, 40),
          durationHours: 2,
          catchesCount: 1,
          totalWeightKg: Number(Math.min(5000, entry.weightKg).toFixed(2)),
          species: entry.species.slice(0, 80),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        if (entry.baitUsed) autoSesPayload.baitUsed = entry.baitUsed.slice(0, 120);
        if (entry.gearUsed) autoSesPayload.gearUsed = entry.gearUsed.slice(0, 120);
        if (entry.weatherSummary) autoSesPayload.weatherSummary = entry.weatherSummary.slice(0, 160);
        if (entry.notes) autoSesPayload.notes = entry.notes.slice(0, 500);
        try {
          await setDoc(doc(db, sesPath, linkedSessionId), autoSesPayload);
        } catch (error) {
          handleFirestoreError(error, OperationType.WRITE, `${sesPath}/${linkedSessionId}`);
        }
      }
    } else {
      setLocalCatches((prev) => [{ id, ...entry, sessionId: linkedSessionId }, ...prev]);
      setLocalSessions((prev) => {
        const idx = prev.findIndex((s) => s.id === linkedSessionId);
        if (idx >= 0) {
          return prev.map((s, i) =>
            i === idx
              ? {
                  ...s,
                  catchesCount: s.catchesCount + 1,
                  totalWeightKg: Number((s.totalWeightKg + entry.weightKg).toFixed(2)),
                  baitUsed: s.baitUsed || entry.baitUsed,
                  gearUsed: s.gearUsed || entry.gearUsed,
                  species: s.species || entry.species,
                }
              : s
          );
        }
        const autoSession: FishingSession = {
          id: linkedSessionId,
          title: `${derivedRiver} — ${entry.species}`.slice(0, 120),
          river: derivedRiver,
          startedAt: entry.caughtAt,
          durationHours: 2,
          baitUsed: entry.baitUsed,
          gearUsed: entry.gearUsed,
          catchesCount: 1,
          totalWeightKg: Number(entry.weightKg.toFixed(2)),
          species: entry.species,
          weatherSummary: entry.weatherSummary,
          notes: entry.notes,
        };
        return [autoSession, ...prev];
      });
    }
    setActiveTab('dnevnik');
  };

  const handleDeleteCatch = async (id: string) => {
    await deleteCatchMedia(id);
    setLocalMediaMap((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
    if (user) {
      const path = `users/${user.uid}/catches`;
      try {
        await deleteDoc(doc(db, path, id));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `${path}/${id}`);
      }
    } else {
      setLocalCatches((prev) => prev.filter((c) => c.id !== id));
    }
  };

  const handleUpdateCatch = async (id: string, patch: Partial<Omit<CatchEntry, 'id'>>) => {
    if (user) {
      const path = `users/${user.uid}/catches`;
      const updatePayload: Record<string, unknown> = {
        updatedAt: serverTimestamp(),
      };
      if (patch.species) updatePayload.species = patch.species.slice(0, 80);
      if (typeof patch.weightKg === 'number' && patch.weightKg > 0) {
        updatePayload.weightKg = Math.min(500, patch.weightKg);
      }
      if (typeof patch.lengthCm === 'number' && patch.lengthCm > 0) {
        updatePayload.lengthCm = Math.min(500, patch.lengthCm);
      }
      if (patch.locationName !== undefined) {
        updatePayload.locationName = patch.locationName.trim()
          ? patch.locationName.trim().slice(0, 120)
          : deleteField();
      }
      if (patch.baitUsed !== undefined) {
        updatePayload.baitUsed = patch.baitUsed.trim()
          ? patch.baitUsed.trim().slice(0, 100)
          : deleteField();
      }
      if (patch.feedingUsed !== undefined) {
        updatePayload.feedingUsed = patch.feedingUsed.trim()
          ? patch.feedingUsed.trim().slice(0, 140)
          : deleteField();
      }
      if (patch.hookSize !== undefined) {
        updatePayload.hookSize = patch.hookSize.trim()
          ? patch.hookSize.trim().slice(0, 30)
          : deleteField();
      }
      if (patch.rigSystem !== undefined) {
        updatePayload.rigSystem = patch.rigSystem.trim()
          ? patch.rigSystem.trim().slice(0, 60)
          : deleteField();
      }
      if (patch.gearUsed !== undefined) {
        updatePayload.gearUsed = patch.gearUsed.trim()
          ? patch.gearUsed.trim().slice(0, 100)
          : deleteField();
      }
      if (patch.notes !== undefined) {
        updatePayload.notes = patch.notes.trim()
          ? patch.notes.trim().slice(0, 500)
          : deleteField();
      }
      if (typeof patch.released === 'boolean') updatePayload.released = patch.released;
      if (patch.caughtAt) updatePayload.caughtAt = patch.caughtAt.slice(0, 40);
      if (patch.photoDataUrl) updatePayload.photoDataUrl = patch.photoDataUrl;
      try {
        await updateDoc(doc(db, path, id), updatePayload);
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `${path}/${id}`);
      }
    } else {
      setLocalCatches((prev) => prev.map((c) => (c.id === id ? { ...c, ...patch } : c)));
    }
  };

  const handleShareCatchToForum = async (entry: CatchEntry) => {
    if (!user) {
      setIsAuthModalOpen(true);
      return;
    }
    const riverLabel = entry.locationName?.split(',')[0]?.trim() || activeStation.river;
    const summaryParts = [
      `${entry.species} — ${entry.weightKg.toFixed(2)} kg${entry.lengthCm ? ` · ${entry.lengthCm} cm` : ''}`,
      entry.released ? 'Catch & Release (vraćeno u vodu)' : null,
      entry.baitUsed ? `Mamac: ${entry.baitUsed}` : null,
      entry.gearUsed ? `Oprema: ${entry.gearUsed}` : null,
      entry.weatherSummary ? `Uslovi: ${entry.weatherSummary}` : null,
      entry.notes ? entry.notes : null,
    ].filter(Boolean);
    await handleCreateForumPost({
      room: 'izvestaji_vode',
      title: `${entry.species} (${entry.weightKg.toFixed(2)} kg) — ${riverLabel}`.slice(0, 120),
      body: summaryParts.join('\n').slice(0, 1500),
      countryCode: activeAdCountryCode,
      riverName: riverLabel.slice(0, 80),
      baitUsed: entry.baitUsed?.slice(0, 80),
      photoDataUrl: entry.photoDataUrl,
    });
    setActiveTab('forum');
  };

  const handleSaveLicense = async (license: Omit<FishingLicense, 'id'>) => {
    const id = makeSafeId('lic');
    if (user) {
      const path = `users/${user.uid}/licenses`;
      const payload: Record<string, unknown> = {
        ownerId: user.uid,
        licenseNumber: license.licenseNumber,
        holderName: license.holderName,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (license.issuer) payload.issuer = license.issuer;
      if (license.fishingArea) payload.fishingArea = license.fishingArea;
      if (license.category) payload.category = license.category;
      if (license.validUntil) payload.validUntil = license.validUntil;
      if (license.photoDataUrl) payload.photoDataUrl = license.photoDataUrl;

      try {
        await setDoc(doc(db, path, id), payload);
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `${path}/${id}`);
      }
    } else {
      setLocalLicenses((prev) => [{ id, ...license }, ...prev]);
    }
  };

  const handleDeleteLicense = async (id: string) => {
    if (user) {
      const path = `users/${user.uid}/licenses`;
      try {
        await deleteDoc(doc(db, path, id));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `${path}/${id}`);
      }
    } else {
      setLocalLicenses((prev) => prev.filter((l) => l.id !== id));
    }
  };

  const handleSaveSpot = async (spot: Omit<FishingSpot, 'id'>) => {
    const id = makeSafeId('spot');
    if (user) {
      const path = `users/${user.uid}/spots`;
      const payload: Record<string, unknown> = {
        ownerId: user.uid,
        name: spot.name,
        category: spot.category,
        lat: spot.lat,
        lng: spot.lng,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (spot.river) payload.river = spot.river;
      if (spot.depthM !== undefined) payload.depthM = spot.depthM;
      if (spot.notes) payload.notes = spot.notes;
      try {
        await setDoc(doc(db, path, id), payload);
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `${path}/${id}`);
      }
    } else {
      setLocalSpots((prev) => [{ id, ...spot }, ...prev]);
    }
  };

  const handleDeleteSpot = async (id: string) => {
    if (user) {
      const path = `users/${user.uid}/spots`;
      try {
        await deleteDoc(doc(db, path, id));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `${path}/${id}`);
      }
    } else {
      setLocalSpots((prev) => prev.filter((s) => s.id !== id));
    }
  };

  const handleUpdateSpot = async (id: string, patch: Partial<Omit<FishingSpot, 'id'>>) => {
    if (user) {
      const path = `users/${user.uid}/spots`;
      const updatePayload: Record<string, unknown> = {
        updatedAt: serverTimestamp(),
      };
      if (patch.name) updatePayload.name = patch.name.slice(0, 100);
      if (patch.category) updatePayload.category = patch.category.slice(0, 60);
      if (patch.river !== undefined) {
        updatePayload.river = patch.river.trim() ? patch.river.trim().slice(0, 80) : deleteField();
      }
      if (typeof patch.lat === 'number') updatePayload.lat = patch.lat;
      if (typeof patch.lng === 'number') updatePayload.lng = patch.lng;
      if (patch.depthM !== undefined) {
        updatePayload.depthM = patch.depthM;
      }
      if (patch.notes !== undefined) {
        updatePayload.notes = patch.notes.trim() ? patch.notes.trim().slice(0, 400) : deleteField();
      }
      try {
        await updateDoc(doc(db, path, id), updatePayload);
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `${path}/${id}`);
      }
    } else {
      setLocalSpots((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));
    }
  };

  const handleSaveGear = async (item: Omit<GearItem, 'id'>) => {
    const id = makeSafeId('gear');
    if (user) {
      const path = `users/${user.uid}/gear`;
      const payload: Record<string, unknown> = {
        ownerId: user.uid,
        kind: item.kind,
        name: item.name.slice(0, 100),
        catchesCount: item.catchesCount,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (item.specs) payload.specs = item.specs.slice(0, 120);
      if (item.notes) payload.notes = item.notes.slice(0, 300);
      if (item.setupDate) payload.setupDate = item.setupDate.slice(0, 40);
      if (item.river) payload.river = item.river.slice(0, 80);
      if (item.rod) payload.rod = item.rod.slice(0, 100);
      if (item.reel) payload.reel = item.reel.slice(0, 100);
      if (item.mainLine) payload.mainLine = item.mainLine.slice(0, 100);
      if (item.leader) payload.leader = item.leader.slice(0, 100);
      if (item.hook) payload.hook = item.hook.slice(0, 80);
      if (item.rigSystem) payload.rigSystem = item.rigSystem.slice(0, 80);
      if (item.changeLog) payload.changeLog = item.changeLog.slice(0, 1200);
      try {
        await setDoc(doc(db, path, id), payload);
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `${path}/${id}`);
      }
    } else {
      setLocalGear((prev) => [{ id, ...item }, ...prev]);
    }
  };

  const handleUpdateGear = async (id: string, patch: Partial<Omit<GearItem, 'id'>>) => {
    if (user) {
      const path = `users/${user.uid}/gear`;
      const updatePayload: Record<string, unknown> = {
        updatedAt: serverTimestamp(),
      };
      if (patch.name) updatePayload.name = patch.name.slice(0, 100);
      if (patch.specs !== undefined) {
        updatePayload.specs = patch.specs.trim() ? patch.specs.trim().slice(0, 120) : deleteField();
      }
      if (patch.notes !== undefined) {
        updatePayload.notes = patch.notes.trim() ? patch.notes.trim().slice(0, 300) : deleteField();
      }
      if (patch.rod !== undefined) {
        updatePayload.rod = patch.rod.trim() ? patch.rod.trim().slice(0, 100) : deleteField();
      }
      if (patch.reel !== undefined) {
        updatePayload.reel = patch.reel.trim() ? patch.reel.trim().slice(0, 100) : deleteField();
      }
      if (patch.mainLine !== undefined) {
        updatePayload.mainLine = patch.mainLine.trim()
          ? patch.mainLine.trim().slice(0, 100)
          : deleteField();
      }
      if (patch.leader !== undefined) {
        updatePayload.leader = patch.leader.trim()
          ? patch.leader.trim().slice(0, 100)
          : deleteField();
      }
      if (patch.hook !== undefined) {
        updatePayload.hook = patch.hook.trim() ? patch.hook.trim().slice(0, 80) : deleteField();
      }
      if (patch.rigSystem !== undefined) {
        updatePayload.rigSystem = patch.rigSystem.trim()
          ? patch.rigSystem.trim().slice(0, 80)
          : deleteField();
      }
      if (patch.changeLog !== undefined) {
        updatePayload.changeLog = patch.changeLog.trim()
          ? patch.changeLog.trim().slice(0, 1200)
          : deleteField();
      }
      try {
        await updateDoc(doc(db, path, id), updatePayload);
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `${path}/${id}`);
      }
    } else {
      setLocalGear((prev) => prev.map((g) => (g.id === id ? { ...g, ...patch } : g)));
    }
  };

  const handleIncrementGearCatch = async (item: GearItem) => {
    if (user) {
      const path = `users/${user.uid}/gear`;
      try {
        await updateDoc(doc(db, path, item.id), {
          catchesCount: increment(1),
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `${path}/${item.id}`);
      }
    } else {
      setLocalGear((prev) =>
        prev.map((g) => (g.id === item.id ? { ...g, catchesCount: g.catchesCount + 1 } : g))
      );
    }
  };

  const handleDeleteGear = async (id: string) => {
    if (user) {
      const path = `users/${user.uid}/gear`;
      try {
        await deleteDoc(doc(db, path, id));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `${path}/${id}`);
      }
    } else {
      setLocalGear((prev) => prev.filter((g) => g.id !== id));
    }
  };

  const handleSaveSession = async (session: Omit<FishingSession, 'id'>) => {
    const id = makeSafeId('ses');
    const shouldSyncToCatches = session.catchesCount > 0 || session.totalWeightKg > 0;
    const syncedCatchId = makeSafeId('catch');
    const resolvedSpecies = (session.species?.trim() || 'Šaran').slice(0, 80);
    const resolvedWeightKg = Number(
      Math.min(500, Math.max(0.1, Number(session.totalWeightKg) || 1)).toFixed(2)
    );
    const syncedNote = [
      session.title,
      session.catchesCount > 1 ? `(${session.catchesCount})` : null,
      session.notes || null,
    ]
      .filter(Boolean)
      .join(' · ')
      .slice(0, 500);

    if (user) {
      const path = `users/${user.uid}/sessions`;
      const payload: Record<string, unknown> = {
        ownerId: user.uid,
        title: session.title,
        river: session.river,
        startedAt: session.startedAt,
        durationHours: session.durationHours,
        catchesCount: session.catchesCount,
        totalWeightKg: session.totalWeightKg,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (session.baitUsed) payload.baitUsed = session.baitUsed;
      if (session.gearUsed) payload.gearUsed = session.gearUsed;
      if (session.species) payload.species = session.species.slice(0, 80);
      if (session.weatherSummary) payload.weatherSummary = session.weatherSummary;
      if (session.notes) payload.notes = session.notes;
      try {
        await setDoc(doc(db, path, id), payload);
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `${path}/${id}`);
      }

      if (shouldSyncToCatches) {
        const catchPath = `users/${user.uid}/catches`;
        const catchPayload: Record<string, unknown> = {
          ownerId: user.uid,
          species: resolvedSpecies,
          weightKg: resolvedWeightKg,
          lengthCm: 35,
          locationName: session.river.slice(0, 120),
          caughtAt: session.startedAt.slice(0, 40),
          sessionId: id,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        if (session.baitUsed) catchPayload.baitUsed = session.baitUsed.slice(0, 100);
        if (session.gearUsed) catchPayload.gearUsed = session.gearUsed.slice(0, 100);
        if (syncedNote) catchPayload.notes = syncedNote;
        if (session.weatherSummary) {
          catchPayload.weatherSummary = session.weatherSummary.slice(0, 160);
        }
        try {
          await setDoc(doc(db, catchPath, syncedCatchId), catchPayload);
        } catch (error) {
          handleFirestoreError(error, OperationType.WRITE, `${catchPath}/${syncedCatchId}`);
        }
      }
    } else {
      setLocalSessions((prev) => [{ id, ...session }, ...prev]);
      if (shouldSyncToCatches) {
        const autoCatch: CatchEntry = {
          id: syncedCatchId,
          species: resolvedSpecies,
          weightKg: resolvedWeightKg,
          lengthCm: 35,
          locationName: session.river.slice(0, 120),
          baitUsed: session.baitUsed?.slice(0, 100),
          gearUsed: session.gearUsed?.slice(0, 100),
          notes: syncedNote || undefined,
          weatherSummary: session.weatherSummary?.slice(0, 160),
          caughtAt: session.startedAt,
          sessionId: id,
        };
        setLocalCatches((prev) => [autoCatch, ...prev]);
      }
    }
  };

  const handleDeleteSession = async (id: string) => {
    if (user) {
      const path = `users/${user.uid}/sessions`;
      try {
        await deleteDoc(doc(db, path, id));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `${path}/${id}`);
      }
    } else {
      setLocalSessions((prev) => prev.filter((s) => s.id !== id));
    }
  };

  // Checklist CRUD
  const handleToggleChecklist = async (item: ChecklistItem) => {
    const nextChecked = !item.checked;
    if (user && cloudChecklist.some((c) => c.id === item.id)) {
      const path = `users/${user.uid}/checklist`;
      try {
        await updateDoc(doc(db, path, item.id), {
          checked: nextChecked,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `${path}/${item.id}`);
      }
    } else if (user) {
      const path = `users/${user.uid}/checklist`;
      try {
        await setDoc(doc(db, path, item.id), {
          ownerId: user.uid,
          label: item.label,
          checked: nextChecked,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `${path}/${item.id}`);
      }
    } else {
      setLocalChecklist((prev) =>
        prev.map((c) => (c.id === item.id ? { ...c, checked: nextChecked } : c))
      );
    }
  };

  const handleAddChecklistItem = async (label: string) => {
    const id = makeSafeId('chk');
    if (user) {
      const path = `users/${user.uid}/checklist`;
      try {
        await setDoc(doc(db, path, id), {
          ownerId: user.uid,
          label,
          checked: false,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `${path}/${id}`);
      }
    } else {
      setLocalChecklist((prev) => [...prev, { id, label, checked: false }]);
    }
  };

  const handleDeleteChecklistItem = async (id: string) => {
    if (user && cloudChecklist.some((c) => c.id === id)) {
      const path = `users/${user.uid}/checklist`;
      try {
        await deleteDoc(doc(db, path, id));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `${path}/${id}`);
      }
    } else {
      setLocalChecklist((prev) => prev.filter((c) => c.id !== id));
    }
  };

  const handleResetChecklist = async () => {
    if (user && cloudChecklist.length > 0) {
      const path = `users/${user.uid}/checklist`;
      await Promise.all(
        cloudChecklist
          .filter((i) => i.checked)
          .map((i) =>
            updateDoc(doc(db, path, i.id), {
              checked: false,
              updatedAt: serverTimestamp(),
            }).catch((err) => handleFirestoreError(err, OperationType.UPDATE, `${path}/${i.id}`))
          )
      );
    } else {
      setLocalChecklist((prev) => prev.map((c) => ({ ...c, checked: false })));
    }
  };

  // Expenses CRUD
  const handleAddExpense = async (expense: Omit<ExpenseItem, 'id'>) => {
    const id = makeSafeId('exp');
    if (user) {
      const path = `users/${user.uid}/expenses`;
      try {
        await setDoc(doc(db, path, id), {
          ownerId: user.uid,
          title: expense.title,
          category: expense.category,
          amountRsd: expense.amountRsd,
          spentAt: expense.spentAt,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `${path}/${id}`);
      }
    } else {
      setLocalExpenses((prev) => [{ id, ...expense }, ...prev]);
    }
  };

  const handleDeleteExpense = async (id: string) => {
    if (user) {
      const path = `users/${user.uid}/expenses`;
      try {
        await deleteDoc(doc(db, path, id));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `${path}/${id}`);
      }
    } else {
      setLocalExpenses((prev) => prev.filter((e) => e.id !== id));
    }
  };

  // Notification Preferences Toggle
  const handleToggleNotificationPref = async (key: keyof NotificationPrefs) => {
    const nextValue = !notificationPrefs[key];
    const nextPrefs = { ...notificationPrefs, [key]: nextValue };
    setNotificationPrefs(nextPrefs);
    if (user) {
      const userRef = doc(db, 'users', user.uid);
      try {
        const snap = await getDoc(userRef);
        if (snap.exists()) {
          await updateDoc(userRef, {
            [key]: nextValue,
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(userRef, {
            ownerId: user.uid,
            displayName: (user.displayName || 'Ribolovac').slice(0, 80),
            defaultStationId: activeStationId.slice(0, 64),
            preferredLanguage: lang,
            ...nextPrefs,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `users/${user.uid}`);
      }
    }
  };

  // Feeding Timer & Baiting Log CRUD
  const handleLogFeeding = async (entry: Omit<FeedingLog, 'id'>) => {
    const id = makeSafeId('feed');
    if (user) {
      const path = `users/${user.uid}/feedings`;
      const payload: Record<string, unknown> = {
        ownerId: user.uid,
        river: entry.river.slice(0, 80),
        spotName: entry.spotName.slice(0, 100),
        baitMix: entry.baitMix.slice(0, 160),
        fedAt: entry.fedAt.slice(0, 40),
        intervalMinutes: Math.min(1440, Math.max(1, Number(entry.intervalMinutes) || 45)),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (entry.spotId) payload.spotId = entry.spotId.slice(0, 128);
      if (entry.amountNote) payload.amountNote = entry.amountNote.slice(0, 80);
      if (entry.notes) payload.notes = entry.notes.slice(0, 300);
      try {
        await setDoc(doc(db, path, id), payload);
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `${path}/${id}`);
      }
    } else {
      setLocalFeedings((prev) => [{ id, ...entry }, ...prev]);
    }
  };

  const handleDeleteFeeding = async (id: string) => {
    if (user) {
      const path = `users/${user.uid}/feedings`;
      try {
        await deleteDoc(doc(db, path, id));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `${path}/${id}`);
      }
    } else {
      setLocalFeedings((prev) => prev.filter((f) => f.id !== id));
    }
  };

  // Manual Tackle Shops & Seller Promo Offers CRUD
  const handleSaveShop = async (shop: Omit<TackleShop, 'id' | 'ownerId' | 'isPublic'>) => {
    const cleanTaxId = (shop.taxId || '').trim().slice(0, 40);
    if (cleanTaxId.length < 4) {
      throw new Error('Unesi ispravan PIB, Matični broj ili EU VAT broj firme (najmanje 4 znaka).');
    }
    if (!shop.rulesAccepted || !shop.legalDeclarationAccepted) {
      throw new Error(
        'Moraš pročitati pravila komercijalnog oglašavanja i potvrditi zakonsku izjavu firme pre objave.'
      );
    }
    const id = makeSafeId('shop');
    if (user) {
      const canWritePublic = Boolean(
        user.emailVerified || user.providerData.some((p) => p.providerId === 'facebook.com')
      );
      if (!canWritePublic) {
        throw new Error(
          'Potvrdi svoju email adresu ili se prijavi putem Google/Facebook naloga da bi objavio prodavnicu opreme.'
        );
      }
      const payload: Record<string, unknown> = {
        ownerId: user.uid,
        name: shop.name.slice(0, 100),
        taxId: cleanTaxId,
        river: (shop.river || '').trim().slice(0, 80),
        city: shop.city.slice(0, 80),
        lat: shop.lat,
        lng: shop.lng,
        showOnMap: shop.showOnMap !== false,
        hasViber: Boolean(shop.hasViber),
        hasWhatsApp: Boolean(shop.hasWhatsApp),
        allowMessages: shop.allowMessages !== false,
        isPromoted: Boolean(shop.isPromoted),
        vipBannerRequested: Boolean(shop.vipBannerRequested),
        vipBannerActive: false,
        vipBannerClicks: 0,
        adApprovalStatus: isAdmin ? 'approved' : 'pending',
        rulesAccepted: true,
        legalDeclarationAccepted: true,
        legalDeclarationAt: serverTimestamp(),
        isPublic: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (shop.contactEmail) payload.contactEmail = shop.contactEmail.trim().slice(0, 120);
      if (shop.countryCode) payload.countryCode = shop.countryCode.trim().slice(0, 8);
      if (shop.countryName) payload.countryName = shop.countryName.trim().slice(0, 80);
      if (shop.address) payload.address = shop.address.slice(0, 140);
      if (shop.phone) payload.phone = shop.phone.slice(0, 40);
      if (shop.dailyOffer) payload.dailyOffer = shop.dailyOffer.slice(0, 280);
      if (shop.offerUpdatedAt) payload.offerUpdatedAt = shop.offerUpdatedAt.slice(0, 40);
      if (shop.photoDataUrl && shop.photoDataUrl.length <= 450000) {
        payload.photoDataUrl = shop.photoDataUrl;
      }
      if (shop.videoUrl && shop.videoUrl.length <= 360000) {
        payload.videoUrl = shop.videoUrl;
      }
      if (shop.websiteUrl && shop.websiteUrl.length <= 300) {
        payload.websiteUrl = shop.websiteUrl;
      }
      try {
        await setDoc(doc(db, 'tackle_shops', id), payload);
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `tackle_shops/${id}`);
      }
    } else {
      setLocalShops((prev) => [
        {
          id,
          ownerId: 'local',
          adApprovalStatus: 'pending',
          isPublic: false,
          allowMessages: shop.allowMessages !== false,
          rulesAccepted: true,
          legalDeclarationAccepted: true,
          legalDeclarationAtIso: new Date().toISOString(),
          ...shop,
          taxId: cleanTaxId,
        },
        ...prev,
      ]);
    }
  };

  const handleUpdateShopOffer = async (
    shopId: string,
    dailyOffer: string,
    isPromoted: boolean,
    extras?: {
      photoDataUrl?: string | null;
      videoUrl?: string | null;
      websiteUrl?: string | null;
      allowMessages?: boolean;
      taxId?: string;
      contactEmail?: string | null;
      address?: string | null;
      phone?: string | null;
      hasViber?: boolean;
      hasWhatsApp?: boolean;
      river?: string;
      showOnMap?: boolean;
      lat?: number;
      lng?: number;
    }
  ) => {
    const nowIso = new Date().toISOString();
    const nextApproval: ApprovalStatus = isAdmin ? 'approved' : 'pending';
    const isCloud =
      cloudShops.some((s) => s.id === shopId) ||
      myCloudShops.some((s) => s.id === shopId) ||
      adminCloudShops.some((s) => s.id === shopId);
    if (user && isCloud) {
      const canWritePublic = Boolean(
        user.emailVerified || user.providerData.some((p) => p.providerId === 'facebook.com')
      );
      if (!canWritePublic) {
        throw new Error(
          'Potvrdi svoju email adresu ili se prijavi putem Google/Facebook naloga da bi izmenio ponudu prodavnice.'
        );
      }
      const patch: Record<string, unknown> = {
        dailyOffer: dailyOffer.slice(0, 280),
        offerUpdatedAt: nowIso,
        isPromoted,
        adApprovalStatus: nextApproval,
        updatedAt: serverTimestamp(),
      };
      if (extras) {
        if (extras.photoDataUrl === null) {
          patch.photoDataUrl = deleteField();
        } else if (extras.photoDataUrl && extras.photoDataUrl.length <= 450000) {
          patch.photoDataUrl = extras.photoDataUrl;
        }
        if (extras.videoUrl === null) {
          patch.videoUrl = deleteField();
        } else if (extras.videoUrl && extras.videoUrl.length <= 360000) {
          patch.videoUrl = extras.videoUrl;
        }
        if (extras.websiteUrl === null) {
          patch.websiteUrl = deleteField();
        } else if (extras.websiteUrl && extras.websiteUrl.length <= 300) {
          patch.websiteUrl = extras.websiteUrl;
        }
        if (extras.allowMessages !== undefined) {
          patch.allowMessages = Boolean(extras.allowMessages);
        }
        if (extras.taxId !== undefined) {
          const cleanTax = extras.taxId.trim().slice(0, 40);
          if (cleanTax.length >= 4) {
            patch.taxId = cleanTax;
          }
        }
        if (extras.contactEmail === null) {
          patch.contactEmail = deleteField();
        } else if (extras.contactEmail !== undefined && extras.contactEmail.trim()) {
          patch.contactEmail = extras.contactEmail.trim().slice(0, 120);
        }
        if (extras.address === null) {
          patch.address = deleteField();
        } else if (extras.address !== undefined && extras.address.trim()) {
          patch.address = extras.address.trim().slice(0, 140);
        }
        if (extras.phone === null) {
          patch.phone = deleteField();
        } else if (extras.phone !== undefined && extras.phone.trim()) {
          patch.phone = extras.phone.trim().slice(0, 40);
        }
        if (extras.hasViber !== undefined) {
          patch.hasViber = Boolean(extras.hasViber);
        }
        if (extras.hasWhatsApp !== undefined) {
          patch.hasWhatsApp = Boolean(extras.hasWhatsApp);
        }
        if (extras.river !== undefined) {
          patch.river = extras.river.trim().slice(0, 80);
        }
        if (extras.showOnMap !== undefined) {
          patch.showOnMap = Boolean(extras.showOnMap);
        }
        if (extras.lat !== undefined && Number.isFinite(extras.lat)) {
          patch.lat = extras.lat;
        }
        if (extras.lng !== undefined && Number.isFinite(extras.lng)) {
          patch.lng = extras.lng;
        }
      }
      try {
        await updateDoc(doc(db, 'tackle_shops', shopId), patch);
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `tackle_shops/${shopId}`);
      }
    } else {
      setLocalShops((prev) =>
        prev.map((s) => {
          if (s.id !== shopId) return s;
          return {
            ...s,
            dailyOffer,
            offerUpdatedAt: nowIso,
            isPromoted,
            adApprovalStatus: nextApproval,
            photoDataUrl:
              extras && extras.photoDataUrl !== undefined
                ? extras.photoDataUrl || undefined
                : s.photoDataUrl,
            videoUrl:
              extras && extras.videoUrl !== undefined
                ? extras.videoUrl || undefined
                : s.videoUrl,
            websiteUrl:
              extras && extras.websiteUrl !== undefined
                ? extras.websiteUrl || undefined
                : s.websiteUrl,
            allowMessages:
              extras && extras.allowMessages !== undefined
                ? extras.allowMessages
                : s.allowMessages,
            taxId:
              extras && extras.taxId && extras.taxId.trim().length >= 4
                ? extras.taxId.trim().slice(0, 40)
                : s.taxId,
            contactEmail:
              extras && extras.contactEmail !== undefined
                ? extras.contactEmail || undefined
                : s.contactEmail,
            address:
              extras && extras.address !== undefined ? extras.address || undefined : s.address,
            phone: extras && extras.phone !== undefined ? extras.phone || undefined : s.phone,
            hasViber:
              extras && extras.hasViber !== undefined ? Boolean(extras.hasViber) : s.hasViber,
            hasWhatsApp:
              extras && extras.hasWhatsApp !== undefined
                ? Boolean(extras.hasWhatsApp)
                : s.hasWhatsApp,
            river: extras && extras.river !== undefined ? extras.river.trim().slice(0, 80) : s.river,
            showOnMap:
              extras && extras.showOnMap !== undefined ? Boolean(extras.showOnMap) : s.showOnMap,
            lat: extras && extras.lat !== undefined && Number.isFinite(extras.lat) ? extras.lat : s.lat,
            lng: extras && extras.lng !== undefined && Number.isFinite(extras.lng) ? extras.lng : s.lng,
          };
        })
      );
    }
  };

  const handleToggleShopAllowMessages = async (shop: TackleShop) => {
    const nextAllow = shop.allowMessages === false;
    const isCloud =
      cloudShops.some((s) => s.id === shop.id) ||
      myCloudShops.some((s) => s.id === shop.id) ||
      adminCloudShops.some((s) => s.id === shop.id);
    if (user && isCloud && shop.ownerId !== 'local') {
      const canWritePublic = Boolean(
        user.emailVerified || user.providerData.some((p) => p.providerId === 'facebook.com')
      );
      if (!canWritePublic) {
        throw new Error(
          'Potvrdi svoju email adresu ili se prijavi putem Google/Facebook naloga da bi promenio podešavanja poruka.'
        );
      }
      try {
        await updateDoc(doc(db, 'tackle_shops', shop.id), {
          allowMessages: nextAllow,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `tackle_shops/${shop.id}`);
      }
    } else {
      setLocalShops((prev) =>
        prev.map((s) => (s.id === shop.id ? { ...s, allowMessages: nextAllow } : s))
      );
    }
  };

  const handleSubscribeShopMessages = useCallback(
    (shop: TackleShop) => {
      if (!user || shop.ownerId === 'local' || shop.isBuiltin) {
        return () => {};
      }
      const msgsCol = collection(db, 'tackle_shops', shop.id, 'messages');
      const scopedQuery = isAdmin
        ? query(msgsCol)
        : user.uid === shop.ownerId
          ? query(msgsCol, where('shopOwnerId', '==', user.uid))
          : query(msgsCol, where('participantId', '==', user.uid));

      return onSnapshot(
        scopedQuery,
        (snapshot) => {
          const items: ShopMessage[] = snapshot.docs.map((d) => {
            const data = d.data();
            const createdTs = data.createdAt?.toDate ? (data.createdAt.toDate() as Date) : null;
            return {
              id: d.id,
              shopId: String(data.shopId || shop.id),
              shopOwnerId: String(data.shopOwnerId || shop.ownerId),
              participantId: String(data.participantId || ''),
              senderId: String(data.senderId || ''),
              senderName: String(data.senderName || 'Ribolovac'),
              senderContact: data.senderContact ? String(data.senderContact) : undefined,
              message: String(data.message || ''),
              createdAtIso: createdTs ? createdTs.toISOString() : undefined,
              createdAtLabel: createdTs
                ? createdTs.toLocaleDateString(locale, {
                    day: 'numeric',
                    month: 'short',
                    hour: '2-digit',
                    minute: '2-digit',
                  })
                : undefined,
            };
          });
          items.sort((a, b) => (a.createdAtIso || '').localeCompare(b.createdAtIso || ''));
          setCloudShopMessagesByShop((prev) => ({ ...prev, [shop.id]: items }));
        },
        (error) => handleFirestoreError(error, OperationType.LIST, `tackle_shops/${shop.id}/messages`)
      );
    },
    [user, isAdmin, locale]
  );

  const handleSendShopMessage = async (
    shop: TackleShop,
    payload: { message: string; senderContact?: string; participantId?: string }
  ) => {
    const msgId = makeSafeId('smsg');
    const cleanMessage = payload.message.trim().slice(0, 500);
    const cleanContact = payload.senderContact?.trim().slice(0, 80);
    if (!cleanMessage) return;

    const isSellerOrAdmin = Boolean(isAdmin || (user && user.uid === shop.ownerId));
    if (shop.allowMessages === false && !isSellerOrAdmin) {
      throw new Error('Prodavac je isključio prijem poruka za ovaj oglas.');
    }

    if (user && shop.ownerId !== 'local') {
      const canWritePublic = Boolean(
        user.emailVerified || user.providerData.some((p) => p.providerId === 'facebook.com')
      );
      if (!canWritePublic) {
        throw new Error(m.classifieds.signInToMessage);
      }
      const existingMsgs = cloudShopMessagesByShop[shop.id] || [];
      const fallbackParticipant =
        existingMsgs.find((msg) => msg.participantId && msg.participantId !== shop.ownerId)
          ?.participantId || user.uid;
      const participantId =
        user.uid === shop.ownerId
          ? (payload.participantId || fallbackParticipant).slice(0, 128)
          : user.uid;

      const docPayload: Record<string, unknown> = {
        shopId: shop.id,
        shopOwnerId: shop.ownerId,
        participantId,
        senderId: user.uid,
        senderName: (user.displayName || user.email?.split('@')[0] || 'Ribolovac').slice(0, 80),
        message: cleanMessage,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (cleanContact) {
        docPayload.senderContact = cleanContact;
      }
      try {
        await setDoc(doc(db, 'tackle_shops', shop.id, 'messages', msgId), docPayload);
      } catch (error) {
        handleFirestoreError(
          error,
          OperationType.WRITE,
          `tackle_shops/${shop.id}/messages/${msgId}`
        );
      }
    } else {
      const nowIso = new Date().toISOString();
      const localMsg: ShopMessage = {
        id: msgId,
        shopId: shop.id,
        shopOwnerId: shop.ownerId,
        participantId: user?.uid || 'local',
        senderId: user?.uid || 'local',
        senderName: user?.displayName || 'Gost',
        senderContact: cleanContact,
        message: cleanMessage,
        createdAtIso: nowIso,
        createdAtLabel: t.reports.today,
      };
      setLocalShopMessagesByShop((prev) => ({
        ...prev,
        [shop.id]: [...(prev[shop.id] || []), localMsg],
      }));
    }
  };

  const handleDeleteShop = async (id: string) => {
    const isCloud =
      cloudShops.some((s) => s.id === id) ||
      myCloudShops.some((s) => s.id === id) ||
      adminCloudShops.some((s) => s.id === id);
    if (user && isCloud) {
      try {
        await deleteDoc(doc(db, 'tackle_shops', id));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `tackle_shops/${id}`);
      }
    } else {
      setLocalShops((prev) => prev.filter((s) => s.id !== id));
    }
  };

  // Legacy member-only river reports were moved to Forum & Chat (izvestaji_vode room).

  // Warden / Association President registration (requires admin confirmation)
  const handleRegisterWardenProfile = async (
    profile: Omit<WardenProfile, 'id' | 'ownerId' | 'approvalStatus' | 'createdAtIso'>
  ) => {
    if (!user) {
      setIsAuthModalOpen(true);
      throw new Error('Prijavi se na nalog da bi se registrovao na svom reviru.');
    }
    const canWritePublic = Boolean(
      user.emailVerified || user.providerData.some((p) => p.providerId === 'facebook.com')
    );
    if (!canWritePublic) {
      throw new Error(
        'Potvrdi svoju email adresu (proveri inbox) ili se prijavi putem Google/Facebook naloga pre registracije na reviru.'
      );
    }

    if (!profile.legalDeclarationAccepted) {
      throw new Error(
        'Obavezno je prihvatiti pravnu izjavu i odgovornost pre registracije ribočuvara.'
      );
    }
    if (!isAdmin && myWardenProfile?.approvalStatus === 'suspended') {
      throw new Error(
        'Tvoj ribočuvarski nalog je suspendovan od strane administratora. Izmene su onemogućene.'
      );
    }
    if (!isAdmin && myWardenProfile?.approvalStatus === 'rejected') {
      const refIso = myWardenProfile.updatedAtIso || myWardenProfile.createdAtIso;
      if (refIso) {
        const daysSince = (Date.now() - new Date(refIso).getTime()) / (1000 * 60 * 60 * 24);
        if (daysSince < 7) {
          const left = Math.max(1, Math.ceil(7 - daysSince));
          throw new Error(
            `Zahtev je nedavno odbijen. Novu prijavu možeš poslati za ${left} dana.`
          );
        }
      }
    }

    const docRef = doc(db, 'warden_profiles', user.uid);
    const dirRef = doc(db, 'warden_directory', user.uid);
    const nextStatus: ApprovalStatus = isAdmin ? 'approved' : 'pending';
    const cleanPhoto =
      profile.photoDataUrl && profile.photoDataUrl.length <= 250000
        ? profile.photoDataUrl
        : undefined;
    const cleanBadgePhoto =
      profile.badgePhotoDataUrl && profile.badgePhotoDataUrl.length <= 250000
        ? profile.badgePhotoDataUrl
        : undefined;
    const cleanCountryCode =
      profile.countryCode && profile.countryCode.trim().length >= 2
        ? profile.countryCode.trim().toUpperCase().slice(0, 8)
        : undefined;
    try {
      if (myWardenProfile) {
        const updatePayload: Record<string, unknown> = {
          role: profile.role,
          fullName: profile.fullName.slice(0, 80),
          serviceOrAssocName: profile.serviceOrAssocName.slice(0, 100),
          river: profile.river.slice(0, 80),
          sector: profile.sector.slice(0, 100),
          phone: profile.phone.slice(0, 40),
          legalDeclarationAccepted: true,
          approvalStatus: nextStatus,
          updatedAt: serverTimestamp(),
        };
        if (cleanCountryCode) {
          updatePayload.countryCode = cleanCountryCode;
        } else {
          updatePayload.countryCode = deleteField();
        }
        if (!myWardenProfile.legalDeclarationAtIso) {
          updatePayload.legalDeclarationAt = serverTimestamp();
        }
        if (profile.assocId && profile.role === 'predsednik_udruzenja') {
          updatePayload.assocId = profile.assocId.slice(0, 128);
        } else {
          updatePayload.assocId = deleteField();
        }
        if (profile.badgeNumber?.trim()) {
          updatePayload.badgeNumber = profile.badgeNumber.trim().slice(0, 40);
        } else {
          updatePayload.badgeNumber = deleteField();
        }
        if (cleanPhoto) {
          updatePayload.photoDataUrl = cleanPhoto;
        } else {
          updatePayload.photoDataUrl = deleteField();
        }
        if (cleanBadgePhoto) {
          updatePayload.badgePhotoDataUrl = cleanBadgePhoto;
        } else {
          updatePayload.badgePhotoDataUrl = deleteField();
        }
        await updateDoc(docRef, updatePayload);
      } else {
        const createPayload: Record<string, unknown> = {
          ownerId: user.uid,
          role: profile.role,
          fullName: profile.fullName.slice(0, 80),
          serviceOrAssocName: profile.serviceOrAssocName.slice(0, 100),
          river: profile.river.slice(0, 80),
          sector: profile.sector.slice(0, 100),
          phone: profile.phone.slice(0, 40),
          legalDeclarationAccepted: true,
          legalDeclarationAt: serverTimestamp(),
          approvalStatus: nextStatus,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        if (cleanCountryCode) {
          createPayload.countryCode = cleanCountryCode;
        }
        if (profile.assocId && profile.role === 'predsednik_udruzenja') {
          createPayload.assocId = profile.assocId.slice(0, 128);
        }
        if (profile.badgeNumber?.trim()) {
          createPayload.badgeNumber = profile.badgeNumber.trim().slice(0, 40);
        }
        if (cleanPhoto) {
          createPayload.photoDataUrl = cleanPhoto;
        }
        if (cleanBadgePhoto) {
          createPayload.badgePhotoDataUrl = cleanBadgePhoto;
        }
        await setDoc(docRef, createPayload);
      }

      if (nextStatus === 'approved') {
        const dirSnap = await getDoc(dirRef).catch(() => null);
        const dirPayload: Record<string, unknown> = {
          ownerId: user.uid,
          role: profile.role,
          fullName: profile.fullName.slice(0, 80),
          serviceOrAssocName: profile.serviceOrAssocName.slice(0, 100),
          river: profile.river.slice(0, 80),
          sector: profile.sector.slice(0, 100),
          isPublic: true,
          updatedAt: serverTimestamp(),
        };
        if (cleanCountryCode) {
          dirPayload.countryCode = cleanCountryCode;
        }
        if (profile.assocId && profile.role === 'predsednik_udruzenja') {
          dirPayload.assocId = profile.assocId.slice(0, 128);
        }
        if (profile.badgeNumber?.trim()) {
          dirPayload.badgeNumber = profile.badgeNumber.trim().slice(0, 40);
        }
        if (cleanPhoto) dirPayload.photoDataUrl = cleanPhoto;
        if (cleanBadgePhoto) dirPayload.badgePhotoDataUrl = cleanBadgePhoto;
        if (dirSnap && dirSnap.exists()) {
          await setDoc(dirRef, {
            ...dirPayload,
            createdAt: dirSnap.data().createdAt || serverTimestamp(),
          });
        } else {
          await setDoc(dirRef, {
            ...dirPayload,
            createdAt: serverTimestamp(),
          });
        }
      } else {
        await deleteDoc(dirRef).catch(() => {});
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `warden_profiles/${user.uid}`);
    }
  };

  // Private Warden Patrol Log CRUD (approved warden/president, authorized delegate, or admin)
  const handleAddWardenPatrolLog = async (payload: {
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
  }) => {
    if (!user) {
      setIsAuthModalOpen(true);
      throw new Error('Prijavi se na nalog da bi evidentirao patrolu.');
    }
    const targetOwnerUid = activeStatsWardenUid;
    if (!targetOwnerUid) {
      throw new Error(
        'Samo odobren ribočuvar, njegov ovlašćeni zamenik ili predsednik udruženja može unositi patrole.'
      );
    }
    const logId = makeSafeId('patrol');
    const checked = Math.min(500, Math.max(0, Math.round(Number(payload.checkedAnglers) || 0)));
    const valid = Math.min(checked, Math.max(0, Math.round(Number(payload.validPermits) || 0)));
    const irreg = Math.min(200, Math.max(0, Math.round(Number(payload.irregularitiesCount) || 0)));
    const docPayload: Record<string, unknown> = {
      ownerId: targetOwnerUid,
      patrolDate: payload.patrolDate.trim().slice(0, 40),
      river: payload.river.trim().slice(0, 80),
      sector: payload.sector.trim().slice(0, 100),
      timeOfDay: payload.timeOfDay,
      checkedAnglers: checked,
      validPermits: valid,
      irregularitiesCount: irreg,
      violationTypes: (payload.violationTypes || []).slice(0, 6),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (payload.protocolRef?.trim()) {
      docPayload.protocolRef = payload.protocolRef.trim().slice(0, 60);
    }
    if (payload.notes?.trim()) {
      docPayload.notes = payload.notes.trim().slice(0, 300);
    }
    try {
      await setDoc(doc(db, 'users', targetOwnerUid, 'warden_patrol_logs', logId), docPayload);
    } catch (error) {
      handleFirestoreError(
        error,
        OperationType.CREATE,
        `users/${targetOwnerUid}/warden_patrol_logs/${logId}`
      );
      throw error;
    }
  };

  const handleDeleteWardenPatrolLog = async (logId: string) => {
    if (!user || !activeStatsWardenUid) return;
    try {
      await deleteDoc(doc(db, 'users', activeStatsWardenUid, 'warden_patrol_logs', logId));
    } catch (error) {
      handleFirestoreError(
        error,
        OperationType.DELETE,
        `users/${activeStatsWardenUid}/warden_patrol_logs/${logId}`
      );
    }
  };

  // Fish Warden Daily Reports CRUD (approved registered wardens, approved association presidents, or admin only)
  const handleAddWardenReport = async (
    report: Omit<WardenReport, 'id' | 'authorId' | 'isPublic'>
  ) => {
    if (!user) {
      setIsAuthModalOpen(true);
      throw new Error(
        'Samo registrovani i odobreni ribočuvari ili predsednici ribarskih udruženja mogu da podnose dnevne izveštaje.'
      );
    }
    const canWritePublic = Boolean(
      user.emailVerified || user.providerData.some((p) => p.providerId === 'facebook.com')
    );
    if (!canWritePublic) {
      throw new Error(
        'Potvrdi svoju email adresu ili se prijavi putem Google/Facebook naloga da bi objavio izveštaj.'
      );
    }
    if (!isAdmin && myWardenProfile?.approvalStatus !== 'approved') {
      throw new Error(
        'Tvoja registracija ribočuvara ili predsednika udruženja još nije odobrena od administratora.'
      );
    }
    const id = makeSafeId('wrep');
    const resolvedRole = report.authorRole || (isAdmin ? 'admin' : myWardenProfile?.role);
    const payload: Record<string, unknown> = {
      authorId: user.uid,
      serviceName: report.serviceName.slice(0, 100),
      river: report.river.slice(0, 80),
      sector: report.sector.slice(0, 100),
      waterCondition: report.waterCondition.slice(0, 60),
      patrolStatus: report.patrolStatus,
      message: report.message.slice(0, 360),
      reportDate: report.reportDate.slice(0, 40),
      isPublic: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (resolvedRole) {
      payload.authorRole = resolvedRole;
    }
    if (report.wardenName?.trim()) {
      payload.wardenName = report.wardenName.trim().slice(0, 80);
    }
    if (report.photos && report.photos.length > 0) {
      const safePhotos = report.photos
        .filter((p) => typeof p === 'string' && p.length <= 250000)
        .slice(0, 3);
      if (safePhotos.length > 0) payload.photos = safePhotos;
    }
    const resolvedWardenPhoto = report.wardenPhotoUrl || myWardenProfile?.photoDataUrl;
    if (resolvedWardenPhoto && resolvedWardenPhoto.length <= 250000) {
      payload.wardenPhotoUrl = resolvedWardenPhoto;
    }
    const resolvedBadgePhoto = report.badgePhotoUrl || myWardenProfile?.badgePhotoDataUrl;
    if (resolvedBadgePhoto && resolvedBadgePhoto.length <= 250000) {
      payload.badgePhotoUrl = resolvedBadgePhoto;
    }
    const resolvedBadgeNumber = report.badgeNumber || myWardenProfile?.badgeNumber;
    if (resolvedBadgeNumber?.trim()) {
      payload.badgeNumber = resolvedBadgeNumber.trim().slice(0, 40);
    }
    try {
      await setDoc(doc(db, 'warden_reports', id), payload);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `warden_reports/${id}`);
    }
  };

  const handleSubscribeWardenMessages = useCallback(
    (wardenId: string) => {
      if (!user || !wardenId || wardenId === 'local') {
        return () => {};
      }
      const msgsCol = collection(db, 'warden_profiles', wardenId, 'messages');
      const scopedQuery =
        isAdmin || user.uid === wardenId
          ? query(msgsCol)
          : query(msgsCol, where('participantId', '==', user.uid));

      return onSnapshot(
        scopedQuery,
        (snapshot) => {
          const items: WardenMessage[] = snapshot.docs.map((d) => {
            const data = d.data();
            const createdTs = data.createdAt?.toDate ? (data.createdAt.toDate() as Date) : null;
            return {
              id: d.id,
              wardenId: String(data.wardenId || wardenId),
              participantId: String(data.participantId || ''),
              senderId: String(data.senderId || ''),
              senderName: String(data.senderName || 'Ribolovac'),
              senderContact: data.senderContact ? String(data.senderContact) : undefined,
              message: String(data.message || ''),
              photoDataUrl: data.photoDataUrl ? String(data.photoDataUrl) : undefined,
              createdAtIso: createdTs ? createdTs.toISOString() : undefined,
              createdAtLabel: createdTs
                ? createdTs.toLocaleDateString(locale, {
                    day: 'numeric',
                    month: 'short',
                    hour: '2-digit',
                    minute: '2-digit',
                  })
                : undefined,
            };
          });
          items.sort((a, b) => (a.createdAtIso || '').localeCompare(b.createdAtIso || ''));
          setCloudWardenMessagesByWarden((prev) => ({ ...prev, [wardenId]: items }));
        },
        (error) =>
          handleFirestoreError(error, OperationType.LIST, `warden_profiles/${wardenId}/messages`)
      );
    },
    [user, isAdmin, locale]
  );

  const handleSendWardenMessage = async (
    wardenId: string,
    payload: {
      message: string;
      senderContact?: string;
      photoDataUrl?: string;
      participantId?: string;
    }
  ) => {
    const msgId = makeSafeId('wmsg');
    const cleanPhoto =
      payload.photoDataUrl && payload.photoDataUrl.length <= 250000
        ? payload.photoDataUrl
        : undefined;
    const rawMsg = payload.message.trim().slice(0, 500);
    const cleanMessage = rawMsg || (cleanPhoto ? '📷' : '');
    const cleanContact = payload.senderContact?.trim().slice(0, 80);
    if (!cleanMessage) return;

    if (user && wardenId && wardenId !== 'local') {
      const canWritePublic = Boolean(
        user.emailVerified || user.providerData.some((p) => p.providerId === 'facebook.com')
      );
      if (!canWritePublic) {
        throw new Error(m.classifieds.signInToMessage);
      }
      const existingMsgs = cloudWardenMessagesByWarden[wardenId] || [];
      const fallbackParticipant =
        existingMsgs.find((msg) => msg.participantId && msg.participantId !== wardenId)
          ?.participantId || user.uid;
      const participantId =
        user.uid === wardenId
          ? (payload.participantId || fallbackParticipant).slice(0, 128)
          : user.uid;

      const docPayload: Record<string, unknown> = {
        wardenId,
        participantId,
        senderId: user.uid,
        senderName: (user.displayName || user.email?.split('@')[0] || 'Ribolovac').slice(0, 80),
        message: cleanMessage,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (cleanContact) docPayload.senderContact = cleanContact;
      if (cleanPhoto) docPayload.photoDataUrl = cleanPhoto;

      try {
        await setDoc(doc(db, 'warden_profiles', wardenId, 'messages', msgId), docPayload);
      } catch (error) {
        handleFirestoreError(
          error,
          OperationType.WRITE,
          `warden_profiles/${wardenId}/messages/${msgId}`
        );
      }
    } else {
      const nowIso = new Date().toISOString();
      const localMsg: WardenMessage = {
        id: msgId,
        wardenId,
        participantId: user?.uid || 'local',
        senderId: user?.uid || 'local',
        senderName: user?.displayName || 'Gost',
        senderContact: cleanContact,
        message: cleanMessage,
        photoDataUrl: cleanPhoto,
        createdAtIso: nowIso,
        createdAtLabel: t.reports.today,
      };
      setLocalWardenMessagesByWarden((prev) => ({
        ...prev,
        [wardenId]: [...(prev[wardenId] || []), localMsg],
      }));
    }
  };

  const handleDeleteWardenReport = async (id: string) => {
    if (user && cloudWardenReports.some((w) => w.id === id)) {
      try {
        await deleteDoc(doc(db, 'warden_reports', id));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `warden_reports/${id}`);
      }
    } else {
      setLocalWardenReports((prev) => prev.filter((w) => w.id !== id));
    }
  };

  // Kupujem / Prodajem Classified Ads CRUD
  const MAX_ACTIVE_CLASSIFIEDS_PER_USER = 10;

  const getMyActiveClassifiedCount = () => {
    const owned = user
      ? myCloudClassifieds
      : localClassifieds.filter((a) => a.ownerId === 'local');
    return owned.filter((a) => !a.isDeleted && a.isActive).length;
  };

  const handleCreateClassified = async (
    ad: Omit<
      ClassifiedAd,
      'id' | 'ownerId' | 'authorName' | 'isActive' | 'legalDeclarationAtIso' | 'createdAtIso' | 'createdAtLabel'
    >
  ) => {
    if (!ad.rulesAccepted || !ad.legalDeclarationAccepted) {
      throw new Error(
        'Moraš potvrditi da si pročitao Pravila oglašavanja i zakonsku zaštitu, kao i izjavu o legalnosti opreme i punoj odgovornosti.'
      );
    }
    if (!isAdmin && getMyActiveClassifiedCount() >= MAX_ACTIVE_CLASSIFIEDS_PER_USER) {
      throw new Error(
        'Dostigao si limit od 10 aktivnih oglasa po osobi. Pauziraj ili obriši neki stariji oglas, ili koristi sekciju „Oglasi firmi“ za radnje.'
      );
    }
    const cleanPhotos = (
      Array.isArray(ad.photos) && ad.photos.length > 0
        ? ad.photos
        : ad.photoDataUrl
          ? [ad.photoDataUrl]
          : []
    )
      .filter((p) => typeof p === 'string' && p.length > 0 && p.length <= 200000)
      .slice(0, 3);
    const coverPhoto = cleanPhotos[0] || (ad.photoDataUrl && ad.photoDataUrl.length <= 450000 ? ad.photoDataUrl : undefined);
    const id = makeSafeId('ad');
    if (user) {
      const canWritePublic = Boolean(
        user.emailVerified || user.providerData.some((p) => p.providerId === 'facebook.com')
      );
      if (!canWritePublic) {
        throw new Error(
          'Potvrdi svoju email adresu (proveri inbox) ili se prijavi putem Google/Facebook naloga da bi javno objavio oglas.'
        );
      }
      const payload: Record<string, unknown> = {
        ownerId: user.uid,
        authorName: (user.displayName || 'Ribolovac').slice(0, 80),
        adType: ad.adType,
        category: ad.category || 'ostalo',
        title: ad.title.slice(0, 120),
        description: ad.description.slice(0, 600),
        priceRsd: Math.min(10000000, Math.max(0, Number(ad.priceRsd) || 0)),
        currency: ad.currency === 'EUR' ? 'EUR' : 'RSD',
        phone: ad.phone.slice(0, 40),
        isActive: true,
        rulesAccepted: true,
        legalDeclarationAccepted: true,
        legalDeclarationAt: serverTimestamp(),
        expiresAt: Timestamp.fromMillis(Date.now() + 30 * 24 * 60 * 60 * 1000),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (ad.hasViber) payload.hasViber = true;
      if (ad.hasWhatsApp) payload.hasWhatsApp = true;
      if (ad.countryCode) payload.countryCode = ad.countryCode.slice(0, 8);
      if (ad.countryName) payload.countryName = ad.countryName.slice(0, 80);
      if (ad.city) payload.city = ad.city.slice(0, 80);
      if (cleanPhotos.length > 0) payload.photos = cleanPhotos;
      if (coverPhoto) payload.photoDataUrl = coverPhoto;
      try {
        await setDoc(doc(db, 'classified_ads', id), payload);
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `classified_ads/${id}`);
      }
    } else {
      const nowMs = Date.now();
      const nowIso = new Date(nowMs).toISOString();
      setLocalClassifieds((prev) => [
        {
          id,
          ownerId: 'local',
          authorName: 'Gost (ovaj uređaj)',
          isActive: true,
          rulesAccepted: true,
          legalDeclarationAccepted: true,
          legalDeclarationAtIso: nowIso,
          expiresAtIso: new Date(nowMs + 30 * 24 * 60 * 60 * 1000).toISOString(),
          createdAtIso: nowIso,
          createdAtLabel: t.reports.today,
          ...ad,
          category: ad.category || 'ostalo',
          photos: cleanPhotos.length > 0 ? cleanPhotos : undefined,
          photoDataUrl: coverPhoto,
        },
        ...prev,
      ]);
    }
  };

  const handleUpdateClassified = async (
    adId: string,
    patch: {
      adType: ClassifiedAdType;
      category?: ClassifiedAdCategory;
      title: string;
      description: string;
      priceRsd: number;
      currency: ClassifiedCurrency;
      phone: string;
      hasViber?: boolean;
      hasWhatsApp?: boolean;
      countryCode?: string;
      countryName?: string;
      city?: string;
      photoDataUrl?: string;
      photos?: string[];
      isActive: boolean;
      rulesAccepted: boolean;
      legalDeclarationAccepted: boolean;
    }
  ) => {
    if (!patch.rulesAccepted || !patch.legalDeclarationAccepted) {
      throw new Error(
        'Moraš potvrditi da si pročitao Pravila oglašavanja i zakonsku zaštitu, kao i izjavu o legalnosti opreme i punoj odgovornosti.'
      );
    }
    const existingCloudAd =
      cloudClassifieds.find((a) => a.id === adId) || myCloudClassifieds.find((a) => a.id === adId);
    const existingLocalAd = localClassifieds.find((a) => a.id === adId);
    const existingAd = existingCloudAd || existingLocalAd;
    if (!existingAd?.isActive && patch.isActive && !isAdmin && getMyActiveClassifiedCount() >= MAX_ACTIVE_CLASSIFIEDS_PER_USER) {
      throw new Error(
        'Dostigao si limit od 10 aktivnih oglasa po osobi. Pauziraj ili obriši neki stariji oglas pre aktivacije ovog.'
      );
    }
    const cleanPhotos = (
      Array.isArray(patch.photos)
        ? patch.photos
        : patch.photoDataUrl
          ? [patch.photoDataUrl]
          : []
    )
      .filter((p) => typeof p === 'string' && p.length > 0 && p.length <= 200000)
      .slice(0, 3);
    const coverPhoto =
      cleanPhotos[0] ||
      (patch.photoDataUrl && patch.photoDataUrl.length <= 450000 ? patch.photoDataUrl : undefined);
    const isCloud = Boolean(existingCloudAd);
    if (user && isCloud) {
      const nextPayload: Record<string, unknown> = {
        adType: patch.adType,
        category: patch.category || 'ostalo',
        title: patch.title.slice(0, 120),
        description: patch.description.slice(0, 600),
        priceRsd: Math.min(10000000, Math.max(0, Number(patch.priceRsd) || 0)),
        currency: patch.currency === 'EUR' ? 'EUR' : 'RSD',
        phone: patch.phone.slice(0, 40),
        hasViber: Boolean(patch.hasViber),
        hasWhatsApp: Boolean(patch.hasWhatsApp),
        isActive: patch.isActive,
        rulesAccepted: true,
        legalDeclarationAccepted: true,
        updatedAt: serverTimestamp(),
      };
      if (!existingCloudAd?.legalDeclarationAtIso) {
        nextPayload.legalDeclarationAt = serverTimestamp();
      }
      if (patch.countryCode) {
        nextPayload.countryCode = patch.countryCode.slice(0, 8);
      } else {
        nextPayload.countryCode = deleteField();
      }
      if (patch.countryName) {
        nextPayload.countryName = patch.countryName.slice(0, 80);
      } else {
        nextPayload.countryName = deleteField();
      }
      if (patch.city) {
        nextPayload.city = patch.city.slice(0, 80);
      } else {
        nextPayload.city = deleteField();
      }
      if (cleanPhotos.length > 0) {
        nextPayload.photos = cleanPhotos;
      } else {
        nextPayload.photos = deleteField();
      }
      if (coverPhoto) {
        nextPayload.photoDataUrl = coverPhoto;
      } else {
        nextPayload.photoDataUrl = deleteField();
      }
      try {
        await updateDoc(doc(db, 'classified_ads', adId), nextPayload);
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `classified_ads/${adId}`);
      }
    } else {
      const nowIso = new Date().toISOString();
      setLocalClassifieds((prev) =>
        prev.map((a) =>
          a.id === adId
            ? {
                ...a,
                adType: patch.adType,
                category: patch.category || 'ostalo',
                title: patch.title,
                description: patch.description,
                priceRsd: patch.priceRsd,
                currency: patch.currency,
                phone: patch.phone,
                hasViber: Boolean(patch.hasViber),
                hasWhatsApp: Boolean(patch.hasWhatsApp),
                countryCode: patch.countryCode,
                countryName: patch.countryName,
                city: patch.city,
                photos: cleanPhotos.length > 0 ? cleanPhotos : undefined,
                photoDataUrl: coverPhoto,
                isActive: patch.isActive,
                rulesAccepted: true,
                legalDeclarationAccepted: true,
                legalDeclarationAtIso: a.legalDeclarationAtIso || nowIso,
              }
            : a
        )
      );
    }
  };

  const handleToggleClassifiedActive = async (ad: ClassifiedAd) => {
    if (!ad.isActive && !isAdmin && getMyActiveClassifiedCount() >= MAX_ACTIVE_CLASSIFIEDS_PER_USER) {
      throw new Error(
        'Dostigao si limit od 10 aktivnih oglasa po osobi. Pauziraj ili obriši neki stariji oglas pre aktivacije ovog.'
      );
    }
    const isCloud =
      cloudClassifieds.some((a) => a.id === ad.id) || myCloudClassifieds.some((a) => a.id === ad.id);
    if (user && isCloud) {
      try {
        await updateDoc(doc(db, 'classified_ads', ad.id), {
          isActive: !ad.isActive,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `classified_ads/${ad.id}`);
      }
    } else {
      setLocalClassifieds((prev) =>
        prev.map((a) => (a.id === ad.id ? { ...a, isActive: !a.isActive } : a))
      );
    }
  };

  const handleDeleteClassified = async (adId: string) => {
    const isCloud =
      cloudClassifieds.some((a) => a.id === adId) ||
      myCloudClassifieds.some((a) => a.id === adId) ||
      isAdmin;
    if (user && isCloud) {
      const retainUntilTs = Timestamp.fromMillis(Date.now() + 45 * 24 * 60 * 60 * 1000);
      try {
        await updateDoc(doc(db, 'classified_ads', adId), {
          isActive: false,
          isDeleted: true,
          deletedAt: serverTimestamp(),
          deletedBy: user.uid,
          retainUntil: retainUntilTs,
          updatedAt: serverTimestamp(),
        });
        setAuthNotice(
          'Oglas je uklonjen sa oglasne table i čuva se u Firebase bazi narednih 45 dana radi pravne evidencije.'
        );
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `classified_ads/${adId}`);
      }
    } else {
      setLocalClassifieds((prev) => prev.filter((a) => a.id !== adId));
    }
  };

  const handlePurgeExpiredClassified = async (adId: string) => {
    if (!isAdmin) return;
    try {
      await deleteDoc(doc(db, 'classified_ads', adId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `classified_ads/${adId}`);
    }
  };

  const handleReportClassifiedAd = async (
    ad: ClassifiedAd,
    payload: { reason: ClassifiedAdReportReason; details?: string }
  ) => {
    if (!user) {
      throw new Error('Prijavi se na nalog da bi poslao prijavu u Admin panel.');
    }
    const canWritePublic = Boolean(
      user.emailVerified || user.providerData.some((p) => p.providerId === 'facebook.com')
    );
    if (!canWritePublic) {
      throw new Error('Potvrdi email adresu ili se prijavi putem Google/Facebook naloga da bi prijavio oglas.');
    }
    const reportId = makeSafeId('adrep');
    const docPayload: Record<string, unknown> = {
      adId: ad.id,
      adTitle: ad.title.slice(0, 120),
      adOwnerId: ad.ownerId,
      adAuthorName: (ad.authorName || 'Ribolovac').slice(0, 80),
      reporterId: user.uid,
      reporterName: (user.displayName || user.email?.split('@')[0] || 'Ribolovac').slice(0, 80),
      reason: payload.reason,
      status: 'open',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (payload.details && payload.details.trim()) {
      docPayload.details = payload.details.trim().slice(0, 500);
    }
    try {
      await setDoc(doc(db, 'classified_ad_reports', reportId), docPayload);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `classified_ad_reports/${reportId}`);
    }
  };

  const handleUpdateClassifiedReportStatus = async (
    reportId: string,
    status: 'resolved' | 'dismissed'
  ) => {
    if (!isAdmin) return;
    try {
      await updateDoc(doc(db, 'classified_ad_reports', reportId), {
        status,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `classified_ad_reports/${reportId}`);
    }
  };

  const handleDeleteClassifiedReport = async (reportId: string) => {
    if (!isAdmin) return;
    try {
      await deleteDoc(doc(db, 'classified_ad_reports', reportId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `classified_ad_reports/${reportId}`);
    }
  };

  const handleReportShopAd = async (
    shop: TackleShop,
    payload: { reason: ShopAdReportReason; details?: string }
  ) => {
    if (!user) {
      throw new Error('Prijavi se na nalog da bi poslao prijavu oglasa firme u Admin panel.');
    }
    const canWritePublic = Boolean(
      user.emailVerified || user.providerData.some((p) => p.providerId === 'facebook.com')
    );
    if (!canWritePublic) {
      throw new Error(
        'Potvrdi email adresu ili se prijavi putem Google/Facebook naloga da bi prijavio oglas firme.'
      );
    }
    if (shop.isBuiltin || shop.ownerId === 'local') {
      throw new Error('Ovaj unos nije u bazi firmi — kontaktiraj administratora putem emaila.');
    }
    const reportId = makeSafeId('shoprep');
    const docPayload: Record<string, unknown> = {
      shopId: shop.id,
      shopName: shop.name.slice(0, 100),
      shopOwnerId: shop.ownerId,
      reporterId: user.uid,
      reporterName: (user.displayName || user.email?.split('@')[0] || 'Ribolovac').slice(0, 80),
      reason: payload.reason,
      status: 'open',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (shop.taxId && shop.taxId.trim()) {
      docPayload.shopTaxId = shop.taxId.trim().slice(0, 40);
    }
    if (payload.details && payload.details.trim()) {
      docPayload.details = payload.details.trim().slice(0, 500);
    }
    try {
      await setDoc(doc(db, 'shop_ad_reports', reportId), docPayload);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `shop_ad_reports/${reportId}`);
    }
  };

  const handleUpdateShopReportStatus = async (
    reportId: string,
    status: 'resolved' | 'dismissed'
  ) => {
    if (!isAdmin) return;
    try {
      await updateDoc(doc(db, 'shop_ad_reports', reportId), {
        status,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `shop_ad_reports/${reportId}`);
    }
  };

  const handleDeleteShopReport = async (reportId: string) => {
    if (!isAdmin) return;
    try {
      await deleteDoc(doc(db, 'shop_ad_reports', reportId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `shop_ad_reports/${reportId}`);
    }
  };

  const handleSubscribeClassifiedMessages = useCallback(
    (ad: ClassifiedAd) => {
      if (!user || ad.ownerId === 'local') {
        return () => {};
      }
      const msgsCol = collection(db, 'classified_ads', ad.id, 'messages');
      const scopedQuery = isAdmin
        ? query(msgsCol)
        : user.uid === ad.ownerId
          ? query(msgsCol, where('adOwnerId', '==', user.uid))
          : query(msgsCol, where('participantId', '==', user.uid));

      return onSnapshot(
        scopedQuery,
        (snapshot) => {
          const items: ClassifiedMessage[] = snapshot.docs.map((d) => {
            const data = d.data();
            const createdTs = data.createdAt?.toDate ? (data.createdAt.toDate() as Date) : null;
            return {
              id: d.id,
              adId: String(data.adId || ad.id),
              adOwnerId: String(data.adOwnerId || ad.ownerId),
              participantId: String(data.participantId || ''),
              senderId: String(data.senderId || ''),
              senderName: String(data.senderName || 'Ribolovac'),
              senderContact: data.senderContact ? String(data.senderContact) : undefined,
              message: String(data.message || ''),
              createdAtIso: createdTs ? createdTs.toISOString() : undefined,
              createdAtLabel: createdTs
                ? createdTs.toLocaleDateString(locale, {
                    day: 'numeric',
                    month: 'short',
                    hour: '2-digit',
                    minute: '2-digit',
                  })
                : undefined,
            };
          });
          items.sort((a, b) => (a.createdAtIso || '').localeCompare(b.createdAtIso || ''));
          setCloudClassifiedMessagesByAd((prev) => ({ ...prev, [ad.id]: items }));
        },
        (error) => handleFirestoreError(error, OperationType.LIST, `classified_ads/${ad.id}/messages`)
      );
    },
    [user, isAdmin, locale]
  );

  const handleSendClassifiedMessage = async (
    ad: ClassifiedAd,
    payload: { message: string; senderContact?: string; participantId?: string }
  ) => {
    const msgId = makeSafeId('msg');
    const cleanMessage = payload.message.trim().slice(0, 500);
    const cleanContact = payload.senderContact?.trim().slice(0, 80);
    if (!cleanMessage) return;

    if (user && ad.ownerId !== 'local') {
      const canWritePublic = Boolean(
        user.emailVerified || user.providerData.some((p) => p.providerId === 'facebook.com')
      );
      if (!canWritePublic) {
        throw new Error(m.classifieds.signInToMessage);
      }
      const existingMsgs = cloudClassifiedMessagesByAd[ad.id] || [];
      const fallbackParticipant =
        existingMsgs.find((msg) => msg.participantId && msg.participantId !== ad.ownerId)
          ?.participantId || user.uid;
      const participantId =
        user.uid === ad.ownerId
          ? (payload.participantId || fallbackParticipant).slice(0, 128)
          : user.uid;

      const docPayload: Record<string, unknown> = {
        adId: ad.id,
        adOwnerId: ad.ownerId,
        participantId,
        senderId: user.uid,
        senderName: (user.displayName || user.email?.split('@')[0] || 'Ribolovac').slice(0, 80),
        message: cleanMessage,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (cleanContact) {
        docPayload.senderContact = cleanContact;
      }
      try {
        await setDoc(doc(db, 'classified_ads', ad.id, 'messages', msgId), docPayload);
      } catch (error) {
        handleFirestoreError(
          error,
          OperationType.WRITE,
          `classified_ads/${ad.id}/messages/${msgId}`
        );
      }
    } else {
      const nowIso = new Date().toISOString();
      const localMsg: ClassifiedMessage = {
        id: msgId,
        adId: ad.id,
        adOwnerId: ad.ownerId,
        participantId: user?.uid || 'local',
        senderId: user?.uid || 'local',
        senderName: user?.displayName || 'Gost',
        senderContact: cleanContact,
        message: cleanMessage,
        createdAtIso: nowIso,
        createdAtLabel: t.reports.today,
      };
      setLocalClassifiedMessagesByAd((prev) => ({
        ...prev,
        [ad.id]: [...(prev[ad.id] || []), localMsg],
      }));
    }
  };

  // Commercial Waters (Privredna jezera i reke) CRUD
  const handleCreateWater = async (
    water: Omit<
      CommercialWater,
      'id' | 'ownerId' | 'authorName' | 'isActive' | 'createdAtIso' | 'createdAtLabel'
    >
  ) => {
    const id = makeSafeId('water');
    if (user) {
      const canWritePublic = Boolean(
        user.emailVerified || user.providerData.some((p) => p.providerId === 'facebook.com')
      );
      if (!canWritePublic) {
        throw new Error(
          'Potvrdi svoju email adresu ili se prijavi putem Google/Facebook naloga da bi javno oglasio privrednu vodu.'
        );
      }
      const payload: Record<string, unknown> = {
        ownerId: user.uid,
        authorName: (user.displayName || 'Domaćin vode').slice(0, 80),
        waterKind: water.waterKind,
        name: water.name.slice(0, 120),
        city: water.city.slice(0, 80),
        fishSpecies: water.fishSpecies.slice(0, 160),
        dailyTicketPrice: Math.min(1000000, Math.max(0, Number(water.dailyTicketPrice) || 0)),
        currency: water.currency === 'EUR' ? 'EUR' : 'RSD',
        rulesAndConditions: water.rulesAndConditions.slice(0, 600),
        phone: water.phone.slice(0, 40),
        isActive: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      const resolvedWaterOrgId = water.organizerEntityId || activeCommercialOrg?.id;
      if (resolvedWaterOrgId) {
        payload.organizerEntityId = resolvedWaterOrgId.slice(0, 64);
      }
      if (water.countryCode) payload.countryCode = water.countryCode.slice(0, 8);
      if (water.countryName) payload.countryName = water.countryName.slice(0, 80);
      if (water.facilities) payload.facilities = water.facilities.slice(0, 160);
      if (typeof water.lat === 'number' && typeof water.lng === 'number') {
        payload.lat = water.lat;
        payload.lng = water.lng;
      }
      if (water.photoDataUrl) payload.photoDataUrl = water.photoDataUrl;
      try {
        await setDoc(doc(db, 'commercial_waters', id), payload);
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `commercial_waters/${id}`);
        throw error;
      }
    } else {
      setLocalWaters((prev) => [
        {
          id,
          ownerId: 'local',
          authorName: 'Gost (ovaj uređaj)',
          isActive: true,
          createdAtIso: new Date().toISOString(),
          createdAtLabel: t.reports.today,
          ...water,
        },
        ...prev,
      ]);
    }
  };

  const handleUpdateWater = async (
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
  ) => {
    const isCloud =
      cloudWaters.some((w) => w.id === waterId) || myCloudWaters.some((w) => w.id === waterId);
    if (user && isCloud) {
      const nextPayload: Record<string, unknown> = {
        waterKind: patch.waterKind,
        name: patch.name.slice(0, 120),
        city: patch.city.slice(0, 80),
        fishSpecies: patch.fishSpecies.slice(0, 160),
        dailyTicketPrice: Math.min(1000000, Math.max(0, Number(patch.dailyTicketPrice) || 0)),
        currency: patch.currency === 'EUR' ? 'EUR' : 'RSD',
        rulesAndConditions: patch.rulesAndConditions.slice(0, 600),
        phone: patch.phone.slice(0, 40),
        isActive: patch.isActive,
        updatedAt: serverTimestamp(),
      };
      if (patch.countryCode) {
        nextPayload.countryCode = patch.countryCode.slice(0, 8);
      } else {
        nextPayload.countryCode = deleteField();
      }
      if (patch.countryName) {
        nextPayload.countryName = patch.countryName.slice(0, 80);
      } else {
        nextPayload.countryName = deleteField();
      }
      if (patch.facilities) {
        nextPayload.facilities = patch.facilities.slice(0, 160);
      } else {
        nextPayload.facilities = deleteField();
      }
      if (typeof patch.lat === 'number' && typeof patch.lng === 'number') {
        nextPayload.lat = patch.lat;
        nextPayload.lng = patch.lng;
      }
      if (patch.photoDataUrl) {
        nextPayload.photoDataUrl = patch.photoDataUrl;
      } else {
        nextPayload.photoDataUrl = deleteField();
      }
      try {
        await updateDoc(doc(db, 'commercial_waters', waterId), nextPayload);
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `commercial_waters/${waterId}`);
      }
    } else {
      setLocalWaters((prev) =>
        prev.map((w) =>
          w.id === waterId
            ? {
                ...w,
                waterKind: patch.waterKind,
                name: patch.name,
                countryCode: patch.countryCode,
                countryName: patch.countryName,
                city: patch.city,
                fishSpecies: patch.fishSpecies,
                dailyTicketPrice: patch.dailyTicketPrice,
                currency: patch.currency,
                rulesAndConditions: patch.rulesAndConditions,
                facilities: patch.facilities,
                phone: patch.phone,
                lat: patch.lat,
                lng: patch.lng,
                photoDataUrl: patch.photoDataUrl,
                isActive: patch.isActive,
              }
            : w
        )
      );
    }
  };

  const handleToggleWaterActive = async (water: CommercialWater) => {
    const isCloud =
      cloudWaters.some((w) => w.id === water.id) || myCloudWaters.some((w) => w.id === water.id);
    if (user && isCloud) {
      try {
        await updateDoc(doc(db, 'commercial_waters', water.id), {
          isActive: !water.isActive,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `commercial_waters/${water.id}`);
      }
    } else {
      setLocalWaters((prev) =>
        prev.map((w) => (w.id === water.id ? { ...w, isActive: !w.isActive } : w))
      );
    }
  };

  const handleDeleteWater = async (waterId: string) => {
    const isCloud =
      cloudWaters.some((w) => w.id === waterId) || myCloudWaters.some((w) => w.id === waterId);
    if (user && isCloud) {
      try {
        await deleteDoc(doc(db, 'commercial_waters', waterId));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `commercial_waters/${waterId}`);
      }
    } else {
      setLocalWaters((prev) => prev.filter((w) => w.id !== waterId));
    }
  };

  // Fishing Competitions, Cups & Team Registrations CRUD
  const handleCreateCompetition = async (
    comp: Omit<FishingCompetition, 'id' | 'ownerId' | 'isActive' | 'createdAtIso' | 'createdAtLabel'>,
    invitedAssocs?: FishingAssociation[]
  ) => {
    const id = makeSafeId('comp');
    const resolvedScope: CompetitionScope =
      comp.competitionScope === 'udruzenje' ||
      comp.competitionScope === 'asocijacija' ||
      comp.competitionScope === 'komercijalno'
        ? comp.competitionScope
        : comp.eventKind === 'asocijacija_kup'
          ? 'asocijacija'
          : comp.assocId
            ? 'udruzenje'
            : 'komercijalno';
    const resolvedKind: CompetitionEventKind =
      comp.eventKind === 'asocijacija_kup'
        ? 'asocijacija_kup'
        : comp.eventKind === 'kup'
          ? 'kup'
          : 'takmicenje';

    if (user) {
      const canWritePublic = Boolean(
        user.emailVerified || user.providerData.some((p) => p.providerId === 'facebook.com')
      );
      if (!canWritePublic) {
        throw new Error(
          'Potvrdi svoju email adresu ili se prijavi putem Google/Facebook naloga da bi objavio takmičenje ili kup.'
        );
      }
      const hasCoords =
        typeof comp.lat === 'number' &&
        Number.isFinite(comp.lat) &&
        typeof comp.lng === 'number' &&
        Number.isFinite(comp.lng);

      const allowedAssocId =
        comp.assocId &&
        (isAdmin ||
          associations.some(
            (a) =>
              a.id === comp.assocId &&
              a.approvalStatus === 'approved' &&
              (a.ownerId === user.uid || Boolean(a.delegateUids?.includes(user.uid)))
          ) ||
          memberships.some((mem) => mem.assocId === comp.assocId))
          ? comp.assocId
          : undefined;

      const validInviteTargets =
        allowedAssocId && invitedAssocs && invitedAssocs.length > 0
          ? Array.from(
              new Map(
                invitedAssocs
                  .filter(
                    (a) =>
                      a.id &&
                      a.id !== allowedAssocId &&
                      a.ownerId &&
                      a.ownerId.length >= 1 &&
                      !a.ownerId.includes('/')
                  )
                  .map((a) => [a.id, a])
              ).values()
            ).slice(0, 50)
          : [];

      const payload: Record<string, unknown> = {
        ownerId: user.uid,
        organizerName: comp.organizerName.slice(0, 100),
        competitionScope: resolvedScope,
        eventKind: resolvedKind,
        discipline: comp.discipline,
        title: comp.title.slice(0, 120),
        waterName: comp.waterName.slice(0, 100),
        city: comp.city.slice(0, 80),
        showOnMap: typeof comp.showOnMap === 'boolean' ? comp.showOnMap : hasCoords,
        eventDate: comp.eventDate.slice(0, 40),
        entryFee: Math.min(1000000, Math.max(0, Number(comp.entryFee) || 0)),
        currency: comp.currency === 'EUR' ? 'EUR' : 'RSD',
        prizes: comp.prizes.slice(0, 400),
        rulesAndConditions: comp.rulesAndConditions.slice(0, 600),
        maxTeams: Math.min(500, Math.max(1, Number(comp.maxTeams) || 10)),
        registeredCount: 0,
        invitedAssocCount: validInviteTargets.length,
        listingTier: isAdmin ? comp.listingTier || 'demo_free' : 'demo_free',
        phone: comp.phone.slice(0, 40),
        legalDeclarationAccepted: true,
        legalDeclarationAt: serverTimestamp(),
        approvalStatus: isAdmin ? 'approved' : 'pending',
        isActive: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (comp.organizerEntityId && comp.organizerEntityId.trim()) {
        payload.organizerEntityId = comp.organizerEntityId.trim().slice(0, 64);
      }
      if (comp.countryCode) payload.countryCode = comp.countryCode.slice(0, 8);
      if (comp.countryName) payload.countryName = comp.countryName.slice(0, 80);
      if (comp.startTime && comp.startTime.trim()) {
        payload.startTime = comp.startTime.trim().slice(0, 10);
      }
      if (comp.durationPreset) {
        payload.durationPreset = comp.durationPreset;
      }
      if (typeof comp.durationHours === 'number' && Number.isFinite(comp.durationHours)) {
        payload.durationHours = Math.min(720, Math.max(1, Math.round(comp.durationHours)));
      }
      if (comp.endDate && comp.endDate.trim()) {
        payload.endDate = comp.endDate.trim().slice(0, 40);
      }
      if (comp.endTime && comp.endTime.trim()) {
        payload.endTime = comp.endTime.trim().slice(0, 10);
      }
      if (comp.registrationDeadline && comp.registrationDeadline.trim()) {
        payload.registrationDeadline = comp.registrationDeadline.trim().slice(0, 40);
      }
      if (comp.customDiscipline && comp.customDiscipline.trim()) {
        payload.customDiscipline = comp.customDiscipline.trim().slice(0, 60);
      }
      if (comp.eventSponsorName && comp.eventSponsorName.trim()) {
        payload.eventSponsorName = comp.eventSponsorName.trim().slice(0, 100);
        if (comp.eventSponsorLogoUrl && comp.eventSponsorLogoUrl.length <= 250000) {
          payload.eventSponsorLogoUrl = comp.eventSponsorLogoUrl;
        }
        if (comp.eventSponsorUrl && comp.eventSponsorUrl.trim()) {
          payload.eventSponsorUrl = comp.eventSponsorUrl.trim().slice(0, 300);
        }
      }
      if (hasCoords) {
        payload.lat = Number((comp.lat as number).toFixed(5));
        payload.lng = Number((comp.lng as number).toFixed(5));
      }
      if (allowedAssocId) {
        payload.assocId = allowedAssocId;
      }
      if (comp.photoDataUrl) payload.photoDataUrl = comp.photoDataUrl;
      try {
        if (validInviteTargets.length > 0 && allowedAssocId) {
          const hostAssoc = associations.find((a) => a.id === allowedAssocId);
          const hostAssocName = (hostAssoc?.name || comp.organizerName || 'Udruženje').slice(0, 100);
          const batch = writeBatch(db);
          batch.set(doc(db, 'competitions', id), payload);
          for (const target of validInviteTargets) {
            const invId = makeSafeId('inv');
            batch.set(doc(db, 'competition_invitations', invId), {
              compId: id,
              compTitle: comp.title.slice(0, 120),
              eventDate: comp.eventDate.slice(0, 40),
              waterName: comp.waterName.slice(0, 100),
              city: comp.city.slice(0, 80),
              hostAssocId: allowedAssocId,
              hostAssocName,
              hostOwnerId: user.uid,
              targetAssocId: target.id,
              targetAssocName: target.name.slice(0, 100),
              targetAssocOwnerId: target.ownerId,
              status: 'pending',
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
          await batch.commit();
        } else {
          await setDoc(doc(db, 'competitions', id), payload);
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `competitions/${id}`);
      }
    } else {
      const localTargets = (invitedAssocs || []).filter((a) => a.id !== comp.assocId).slice(0, 50);
      setLocalCompetitions((prev) => [
        {
          ...comp,
          id,
          ownerId: 'local',
          approvalStatus: 'pending',
          isActive: true,
          registeredCount: 0,
          invitedAssocCount: localTargets.length,
          competitionScope: resolvedScope,
          eventKind: resolvedKind,
          listingTier: 'demo_free',
          legalDeclarationAccepted: true,
          legalDeclarationAtIso: new Date().toISOString(),
          createdAtIso: new Date().toISOString(),
          createdAtLabel: t.reports.today,
        },
        ...prev,
      ]);
      if (localTargets.length > 0) {
        const nowIso = new Date().toISOString();
        setLocalCompInvitations((prev) => [
          ...localTargets.map((target) => ({
            id: makeSafeId('inv'),
            compId: id,
            compTitle: comp.title,
            eventDate: comp.eventDate,
            waterName: comp.waterName,
            city: comp.city,
            hostAssocId: comp.assocId || 'local-assoc',
            hostAssocName: comp.organizerName || 'Udruženje',
            hostOwnerId: 'local',
            targetAssocId: target.id,
            targetAssocName: target.name,
            targetAssocOwnerId: target.ownerId || 'local',
            status: 'pending' as const,
            createdAtIso: nowIso,
            updatedAtIso: nowIso,
          })),
          ...prev,
        ]);
      }
    }
  };

  const handleInviteAssociationsToCompetition = async (
    comp: FishingCompetition,
    targetAssocs: FishingAssociation[]
  ) => {
    if (!targetAssocs || targetAssocs.length === 0) return;
    const alreadyInvitedIds = new Set(
      displayedCompInvitations
        .filter((inv) => inv.compId === comp.id)
        .map((inv) => inv.targetAssocId)
    );
    const freshTargets = Array.from(
      new Map(
        targetAssocs
          .filter(
            (a) =>
              a.id &&
              a.id !== comp.assocId &&
              !alreadyInvitedIds.has(a.id) &&
              a.ownerId &&
              a.ownerId.length >= 1 &&
              !a.ownerId.includes('/')
          )
          .map((a) => [a.id, a])
      ).values()
    ).slice(0, 50);

    if (freshTargets.length === 0) return;

    const isCloudComp =
      cloudCompetitions.some((c) => c.id === comp.id) ||
      myCloudCompetitions.some((c) => c.id === comp.id) ||
      adminCloudCompetitions.some((c) => c.id === comp.id);

    if (user && isCloudComp && comp.assocId) {
      const hostAssoc = associations.find((a) => a.id === comp.assocId);
      const hostAssocName = (hostAssoc?.name || comp.organizerName || 'Udruženje').slice(0, 100);
      const nextCount = Math.min(
        200,
        Math.max(comp.invitedAssocCount || 0, alreadyInvitedIds.size) + freshTargets.length
      );
      const batch = writeBatch(db);
      for (const target of freshTargets) {
        const invId = makeSafeId('inv');
        batch.set(doc(db, 'competition_invitations', invId), {
          compId: comp.id,
          compTitle: comp.title.slice(0, 120),
          eventDate: comp.eventDate.slice(0, 40),
          waterName: comp.waterName.slice(0, 100),
          city: comp.city.slice(0, 80),
          hostAssocId: comp.assocId,
          hostAssocName,
          hostOwnerId: user.uid,
          targetAssocId: target.id,
          targetAssocName: target.name.slice(0, 100),
          targetAssocOwnerId: target.ownerId,
          status: 'pending',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      batch.update(doc(db, 'competitions', comp.id), {
        invitedAssocCount: nextCount,
        updatedAt: serverTimestamp(),
      });
      try {
        await batch.commit();
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, 'competition_invitations');
      }
    } else {
      const nowIso = new Date().toISOString();
      setLocalCompInvitations((prev) => [
        ...freshTargets.map((target) => ({
          id: makeSafeId('inv'),
          compId: comp.id,
          compTitle: comp.title,
          eventDate: comp.eventDate,
          waterName: comp.waterName,
          city: comp.city,
          hostAssocId: comp.assocId || 'local-assoc',
          hostAssocName: comp.organizerName || 'Udruženje',
          hostOwnerId: user?.uid || 'local',
          targetAssocId: target.id,
          targetAssocName: target.name,
          targetAssocOwnerId: target.ownerId || 'local',
          status: 'pending' as const,
          createdAtIso: nowIso,
          updatedAtIso: nowIso,
        })),
        ...prev,
      ]);
      setLocalCompetitions((prev) =>
        prev.map((c) =>
          c.id === comp.id
            ? { ...c, invitedAssocCount: (c.invitedAssocCount || 0) + freshTargets.length }
            : c
        )
      );
    }
  };

  const handleRespondCompetitionInvitation = async (
    inviteId: string,
    status: 'accepted' | 'declined',
    note?: string
  ) => {
    const cleanNote = note ? note.trim().slice(0, 240) : '';
    const isCloudInvite =
      cloudCompInvitations.some((inv) => inv.id === inviteId) ||
      myTargetCompInvitations.some((inv) => inv.id === inviteId);
    if (user && isCloudInvite) {
      const payload: Record<string, unknown> = {
        status,
        updatedAt: serverTimestamp(),
      };
      if (cleanNote) {
        payload.responseNote = cleanNote;
      }
      try {
        await updateDoc(doc(db, 'competition_invitations', inviteId), payload);
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `competition_invitations/${inviteId}`);
      }
    } else {
      const nowIso = new Date().toISOString();
      setLocalCompInvitations((prev) =>
        prev.map((inv) =>
          inv.id === inviteId
            ? {
                ...inv,
                status,
                responseNote: cleanNote || inv.responseNote,
                updatedAtIso: nowIso,
              }
            : inv
        )
      );
    }
  };

  const handleUpdateCompetition = async (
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
      lat?: number;
      lng?: number;
      showOnMap?: boolean;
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
      photoDataUrl?: string;
      legalDeclarationAccepted?: boolean;
      isActive: boolean;
    }
  ) => {
    const existingComp =
      adminCloudCompetitions.find((c) => c.id === compId) ||
      myCloudCompetitions.find((c) => c.id === compId) ||
      cloudCompetitions.find((c) => c.id === compId);
    const isCloud = Boolean(existingComp);
    const nextApproval: ApprovalStatus = isAdmin ? 'approved' : 'pending';
    const nextKind: CompetitionEventKind =
      patch.eventKind === 'asocijacija_kup'
        ? 'asocijacija_kup'
        : patch.eventKind === 'kup'
          ? 'kup'
          : 'takmicenje';
    if (user && isCloud) {
      const hasCoords =
        typeof patch.lat === 'number' &&
        Number.isFinite(patch.lat) &&
        typeof patch.lng === 'number' &&
        Number.isFinite(patch.lng);
      const nextPayload: Record<string, unknown> = {
        organizerName: patch.organizerName.slice(0, 100),
        eventKind: nextKind,
        discipline: patch.discipline,
        title: patch.title.slice(0, 120),
        waterName: patch.waterName.slice(0, 100),
        city: patch.city.slice(0, 80),
        showOnMap: typeof patch.showOnMap === 'boolean' ? patch.showOnMap : hasCoords,
        eventDate: patch.eventDate.slice(0, 40),
        entryFee: Math.min(1000000, Math.max(0, Number(patch.entryFee) || 0)),
        currency: patch.currency === 'EUR' ? 'EUR' : 'RSD',
        prizes: patch.prizes.slice(0, 400),
        rulesAndConditions: patch.rulesAndConditions.slice(0, 600),
        maxTeams: Math.min(500, Math.max(1, Number(patch.maxTeams) || 10)),
        phone: patch.phone.slice(0, 40),
        legalDeclarationAccepted: true,
        approvalStatus: nextApproval,
        isActive: patch.isActive,
        updatedAt: serverTimestamp(),
      };
      if (patch.competitionScope) {
        nextPayload.competitionScope = patch.competitionScope;
      }
      if (patch.customDiscipline && patch.customDiscipline.trim()) {
        nextPayload.customDiscipline = patch.customDiscipline.trim().slice(0, 60);
      } else {
        nextPayload.customDiscipline = deleteField();
      }
      if (patch.eventSponsorName && patch.eventSponsorName.trim()) {
        nextPayload.eventSponsorName = patch.eventSponsorName.trim().slice(0, 100);
        if (patch.eventSponsorLogoUrl && patch.eventSponsorLogoUrl.length <= 250000) {
          nextPayload.eventSponsorLogoUrl = patch.eventSponsorLogoUrl;
        } else {
          nextPayload.eventSponsorLogoUrl = deleteField();
        }
        if (patch.eventSponsorUrl && patch.eventSponsorUrl.trim()) {
          nextPayload.eventSponsorUrl = patch.eventSponsorUrl.trim().slice(0, 300);
        } else {
          nextPayload.eventSponsorUrl = deleteField();
        }
      } else {
        nextPayload.eventSponsorName = deleteField();
        nextPayload.eventSponsorLogoUrl = deleteField();
        nextPayload.eventSponsorUrl = deleteField();
      }
      if (!existingComp?.legalDeclarationAtIso) {
        nextPayload.legalDeclarationAt = serverTimestamp();
      }
      if (patch.startTime && patch.startTime.trim()) {
        nextPayload.startTime = patch.startTime.trim().slice(0, 10);
      } else {
        nextPayload.startTime = deleteField();
      }
      if (patch.durationPreset) {
        nextPayload.durationPreset = patch.durationPreset;
      } else {
        nextPayload.durationPreset = deleteField();
      }
      if (typeof patch.durationHours === 'number' && Number.isFinite(patch.durationHours)) {
        nextPayload.durationHours = Math.min(720, Math.max(1, Math.round(patch.durationHours)));
      } else {
        nextPayload.durationHours = deleteField();
      }
      if (patch.endDate && patch.endDate.trim()) {
        nextPayload.endDate = patch.endDate.trim().slice(0, 40);
      } else {
        nextPayload.endDate = deleteField();
      }
      if (patch.endTime && patch.endTime.trim()) {
        nextPayload.endTime = patch.endTime.trim().slice(0, 10);
      } else {
        nextPayload.endTime = deleteField();
      }
      if (patch.registrationDeadline && patch.registrationDeadline.trim()) {
        nextPayload.registrationDeadline = patch.registrationDeadline.trim().slice(0, 40);
      } else {
        nextPayload.registrationDeadline = deleteField();
      }
      if (patch.countryCode) {
        nextPayload.countryCode = patch.countryCode.slice(0, 8);
      } else {
        nextPayload.countryCode = deleteField();
      }
      if (patch.countryName) {
        nextPayload.countryName = patch.countryName.slice(0, 80);
      } else {
        nextPayload.countryName = deleteField();
      }
      if (hasCoords) {
        nextPayload.lat = Number((patch.lat as number).toFixed(5));
        nextPayload.lng = Number((patch.lng as number).toFixed(5));
      } else {
        nextPayload.lat = deleteField();
        nextPayload.lng = deleteField();
      }
      if (patch.photoDataUrl) {
        nextPayload.photoDataUrl = patch.photoDataUrl;
      } else {
        nextPayload.photoDataUrl = deleteField();
      }
      try {
        await updateDoc(doc(db, 'competitions', compId), nextPayload);
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `competitions/${compId}`);
      }
    } else {
      setLocalCompetitions((prev) =>
        prev.map((comp) =>
          comp.id === compId
            ? {
                ...comp,
                organizerName: patch.organizerName,
                competitionScope: patch.competitionScope || comp.competitionScope,
                eventKind: nextKind,
                discipline: patch.discipline,
                customDiscipline: patch.customDiscipline?.trim() || undefined,
                title: patch.title,
                waterName: patch.waterName,
                countryCode: patch.countryCode,
                countryName: patch.countryName,
                city: patch.city,
                lat: patch.lat,
                lng: patch.lng,
                showOnMap: patch.showOnMap,
                eventDate: patch.eventDate,
                startTime: patch.startTime,
                durationPreset: patch.durationPreset,
                durationHours: patch.durationHours,
                endDate: patch.endDate,
                endTime: patch.endTime,
                registrationDeadline: patch.registrationDeadline,
                entryFee: patch.entryFee,
                currency: patch.currency,
                prizes: patch.prizes,
                rulesAndConditions: patch.rulesAndConditions,
                maxTeams: patch.maxTeams,
                eventSponsorName: patch.eventSponsorName?.trim() || undefined,
                eventSponsorLogoUrl: patch.eventSponsorName?.trim()
                  ? patch.eventSponsorLogoUrl
                  : undefined,
                eventSponsorUrl: patch.eventSponsorName?.trim()
                  ? patch.eventSponsorUrl?.trim() || undefined
                  : undefined,
                phone: patch.phone,
                photoDataUrl: patch.photoDataUrl,
                legalDeclarationAccepted: true,
                approvalStatus: nextApproval,
                isActive: patch.isActive,
              }
            : comp
        )
      );
    }
  };

  const handleSaveCompetitionResults = async (compId: string, resultsSummary: string) => {
    const cleanResults = resultsSummary.trim().slice(0, 600);
    const isCloud =
      cloudCompetitions.some((item) => item.id === compId) ||
      myCloudCompetitions.some((item) => item.id === compId) ||
      adminCloudCompetitions.some((item) => item.id === compId);
    if (user && isCloud) {
      const payload: Record<string, unknown> = {
        updatedAt: serverTimestamp(),
      };
      if (cleanResults) {
        payload.resultsSummary = cleanResults;
        payload.resultsUpdatedAt = serverTimestamp();
      } else {
        payload.resultsSummary = deleteField();
        payload.resultsUpdatedAt = deleteField();
      }
      try {
        await updateDoc(doc(db, 'competitions', compId), payload);
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `competitions/${compId}`);
      }
    } else {
      setLocalCompetitions((prev) =>
        prev.map((item) =>
          item.id === compId
            ? {
                ...item,
                resultsSummary: cleanResults || undefined,
                resultsUpdatedAtIso: cleanResults ? new Date().toISOString() : undefined,
              }
            : item
        )
      );
    }
  };

  const handleReportCompetition = async (
    comp: FishingCompetition,
    payload: { reason: CompetitionReportReason; details?: string }
  ) => {
    if (!user) {
      throw new Error('Prijavi se na nalog da bi poslao prijavu takmičenja u Admin panel.');
    }
    const canWritePublic = Boolean(
      user.emailVerified || user.providerData.some((p) => p.providerId === 'facebook.com')
    );
    if (!canWritePublic) {
      throw new Error(
        'Potvrdi email adresu ili se prijavi putem Google/Facebook naloga da bi prijavio takmičenje.'
      );
    }
    if (comp.ownerId === 'local') {
      throw new Error('Ovo takmičenje je sačuvano samo lokalno na uređaju.');
    }
    const reportId = makeSafeId('comprep');
    const docPayload: Record<string, unknown> = {
      compId: comp.id,
      compTitle: comp.title.slice(0, 120),
      compOwnerId: comp.ownerId,
      organizerName: comp.organizerName.slice(0, 100),
      reporterId: user.uid,
      reporterName: (user.displayName || user.email?.split('@')[0] || 'Ribolovac').slice(0, 80),
      reason: payload.reason,
      status: 'open',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (payload.details && payload.details.trim()) {
      docPayload.details = payload.details.trim().slice(0, 500);
    }
    try {
      await setDoc(doc(db, 'competition_reports', reportId), docPayload);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `competition_reports/${reportId}`);
    }
  };

  const handleUpdateCompetitionReportStatus = async (
    reportId: string,
    status: 'resolved' | 'dismissed'
  ) => {
    if (!isAdmin) return;
    try {
      await updateDoc(doc(db, 'competition_reports', reportId), {
        status,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `competition_reports/${reportId}`);
    }
  };

  const handleDeleteCompetitionReport = async (reportId: string) => {
    if (!isAdmin) return;
    try {
      await deleteDoc(doc(db, 'competition_reports', reportId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `competition_reports/${reportId}`);
    }
  };

  const handleToggleCompetitionActive = async (comp: FishingCompetition) => {
    const isCloud =
      cloudCompetitions.some((item) => item.id === comp.id) ||
      myCloudCompetitions.some((item) => item.id === comp.id) ||
      adminCloudCompetitions.some((item) => item.id === comp.id);
    if (user && isCloud) {
      try {
        await updateDoc(doc(db, 'competitions', comp.id), {
          isActive: !comp.isActive,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `competitions/${comp.id}`);
      }
    } else {
      setLocalCompetitions((prev) =>
        prev.map((item) => (item.id === comp.id ? { ...item, isActive: !item.isActive } : item))
      );
    }
  };

  const handleDeleteCompetition = async (compId: string) => {
    const isCloud =
      cloudCompetitions.some((item) => item.id === compId) ||
      myCloudCompetitions.some((item) => item.id === compId) ||
      adminCloudCompetitions.some((item) => item.id === compId);
    if (user && isCloud) {
      try {
        await deleteDoc(doc(db, 'competitions', compId));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `competitions/${compId}`);
      }
    } else {
      setLocalCompetitions((prev) => prev.filter((item) => item.id !== compId));
      setLocalRegistrations((prev) => {
        const next = { ...prev };
        delete next[compId];
        return next;
      });
    }
  };

  const handleLoadRegistrations = async (comp: FishingCompetition) => {
    const isCloud =
      cloudCompetitions.some((item) => item.id === comp.id) ||
      myCloudCompetitions.some((item) => item.id === comp.id) ||
      adminCloudCompetitions.some((item) => item.id === comp.id);
    if (!isCloud) return;

    const regsPath = `competitions/${comp.id}/registrations`;
    try {
      const snap = await getDocs(
        query(collection(db, 'competitions', comp.id, 'registrations'), where('compId', '==', comp.id))
      );
      const baseItems: CompetitionRegistration[] = snap.docs.map((d) => {
        const data = d.data();
        const createdTs = data.createdAt?.toDate ? (data.createdAt.toDate() as Date) : null;
        return {
          id: d.id,
          compId: String(data.compId || comp.id),
          ownerId: String(data.ownerId || ''),
          organizerOwnerId: String(data.organizerOwnerId || comp.ownerId),
          clubName: data.clubName ? String(data.clubName) : undefined,
          teamName: String(data.teamName || ''),
          captainName: String(data.captainName || ''),
          membersCount: Number(data.membersCount || 1),
          membersNote: data.membersNote ? String(data.membersNote) : undefined,
          createdAtIso: createdTs ? createdTs.toISOString() : undefined,
        };
      });

      const hydrated = await Promise.all(
        baseItems.map(async (reg) => {
          const canReadPrivate = Boolean(
            user && (reg.ownerId === user.uid || comp.ownerId === user.uid || isAdmin)
          );
          if (!canReadPrivate) return reg;
          try {
            const contactSnap = await getDoc(
              doc(db, 'competitions', comp.id, 'registrations', reg.id, 'private', 'contact')
            );
            if (contactSnap.exists()) {
              return {
                ...reg,
                contactPhone: String(contactSnap.data().contactPhone || ''),
              };
            }
          } catch {
            // Contact doc unreadable for non-privileged user
          }
          return reg;
        })
      );

      hydrated.sort((a, b) => (a.createdAtIso || '').localeCompare(b.createdAtIso || ''));
      setCloudRegistrationsByComp((prev) => ({
        ...prev,
        [comp.id]: hydrated,
      }));
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, regsPath);
    }
  };

  const handleRegisterTeam = async (
    comp: FishingCompetition,
    team: {
      clubName?: string;
      teamName: string;
      captainName: string;
      membersCount: number;
      membersNote?: string;
      contactPhone: string;
    }
  ) => {
    if (comp.approvalStatus && comp.approvalStatus !== 'approved') {
      throw new Error('Prijave ekipa su moguće tek nakon što administrator odobri takmičenje.');
    }
    const todayStr = new Date().toISOString().slice(0, 10);
    if (comp.eventDate && comp.eventDate < todayStr) {
      throw new Error('Ovo takmičenje je završeno — prijave su zatvorene.');
    }
    if (comp.registrationDeadline && comp.registrationDeadline < todayStr) {
      throw new Error(`Rok za prijave (${comp.registrationDeadline}) je istekao.`);
    }
    const currentRegsCount = Math.max(
      comp.registeredCount ?? 0,
      (displayedRegistrationsByComp[comp.id] || []).length
    );
    if (currentRegsCount >= comp.maxTeams) {
      throw new Error('Sva mesta su popunjena za ovo takmičenje.');
    }

    const regId = makeSafeId('reg');
    const isCloud =
      cloudCompetitions.some((item) => item.id === comp.id) ||
      myCloudCompetitions.some((item) => item.id === comp.id) ||
      adminCloudCompetitions.some((item) => item.id === comp.id);

    if (isCloud) {
      if (!user) {
        setIsAuthModalOpen(true);
        throw new Error('Prijavi se na nalog da bi potvrdio prijavu ekipe.');
      }
      const canWritePublic = Boolean(
        user.emailVerified || user.providerData.some((p) => p.providerId === 'facebook.com')
      );
      if (!canWritePublic) {
        throw new Error(
          'Potvrdi svoju email adresu ili se prijavi putem Google/Facebook naloga da bi prijavio ekipu.'
        );
      }

      const batch = writeBatch(db);
      const regPayload: Record<string, unknown> = {
        compId: comp.id,
        ownerId: user.uid,
        organizerOwnerId: comp.ownerId,
        teamName: team.teamName.slice(0, 100),
        captainName: team.captainName.slice(0, 80),
        membersCount: Math.min(20, Math.max(1, Number(team.membersCount) || 1)),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (team.clubName?.trim()) regPayload.clubName = team.clubName.trim().slice(0, 100);
      if (team.membersNote) regPayload.membersNote = team.membersNote.slice(0, 200);

      batch.set(doc(db, 'competitions', comp.id, 'registrations', regId), regPayload);
      batch.set(doc(db, 'competitions', comp.id, 'registrations', regId, 'private', 'contact'), {
        ownerId: user.uid,
        organizerOwnerId: comp.ownerId,
        contactPhone: team.contactPhone.slice(0, 40),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      batch.update(doc(db, 'competitions', comp.id), {
        registeredCount: increment(1),
        updatedAt: serverTimestamp(),
      });

      try {
        await batch.commit();
        await handleLoadRegistrations(comp);
      } catch (error) {
        handleFirestoreError(
          error,
          OperationType.WRITE,
          `competitions/${comp.id}/registrations/${regId}`
        );
      }
    } else {
      const localReg: CompetitionRegistration = {
        id: regId,
        compId: comp.id,
        ownerId: 'local',
        organizerOwnerId: comp.ownerId,
        clubName: team.clubName?.trim() || undefined,
        teamName: team.teamName.slice(0, 100),
        captainName: team.captainName.slice(0, 80),
        membersCount: Math.min(20, Math.max(1, Number(team.membersCount) || 1)),
        membersNote: team.membersNote,
        contactPhone: team.contactPhone,
        createdAtIso: new Date().toISOString(),
      };
      setLocalRegistrations((prev) => ({
        ...prev,
        [comp.id]: [...(prev[comp.id] || []), localReg],
      }));
      setLocalCompetitions((prev) =>
        prev.map((item) =>
          item.id === comp.id
            ? { ...item, registeredCount: (item.registeredCount ?? 0) + 1 }
            : item
        )
      );
    }
  };

  const handleDeleteRegistration = async (compId: string, regId: string) => {
    const targetComp =
      cloudCompetitions.find((c) => c.id === compId) ||
      myCloudCompetitions.find((c) => c.id === compId) ||
      adminCloudCompetitions.find((c) => c.id === compId);
    const isCloud = Boolean(targetComp);
    if (user && isCloud) {
      const batch = writeBatch(db);
      batch.delete(doc(db, 'competitions', compId, 'registrations', regId, 'private', 'contact'));
      batch.delete(doc(db, 'competitions', compId, 'registrations', regId));
      const canDecrementCounter =
        targetComp &&
        (targetComp.registeredCount ?? 0) > 0 &&
        (isAdmin ||
          (targetComp.isActive && (targetComp.approvalStatus || 'approved') === 'approved'));
      if (canDecrementCounter) {
        batch.update(doc(db, 'competitions', compId), {
          registeredCount: increment(-1),
          updatedAt: serverTimestamp(),
        });
      }
      try {
        await batch.commit();
        setCloudRegistrationsByComp((prev) => ({
          ...prev,
          [compId]: (prev[compId] || []).filter((r) => r.id !== regId),
        }));
      } catch (error) {
        handleFirestoreError(
          error,
          OperationType.DELETE,
          `competitions/${compId}/registrations/${regId}`
        );
      }
    } else {
      setLocalRegistrations((prev) => ({
        ...prev,
        [compId]: (prev[compId] || []).filter((r) => r.id !== regId),
      }));
      setLocalCompetitions((prev) =>
        prev.map((item) =>
          item.id === compId
            ? { ...item, registeredCount: Math.max(0, (item.registeredCount ?? 1) - 1) }
            : item
        )
      );
    }
  };

  // Member-Only Fishing Association CRUD (Atomic Batch Operations matching Security Rules)
  const handleCreateAssociation = async (payload: {
    name: string;
    river: string;
    city: string;
    countryCode?: string;
    email?: string;
    phone?: string;
    managementZone?: string;
    description: string;
    joinCode: string;
    legalDeclarationAccepted: boolean;
  }) => {
    if (!user) return;
    if (!payload.legalDeclarationAccepted) {
      throw new Error('Obavezno je prihvatiti pravnu izjavu pre registracije udruženja.');
    }
    if (!isAdmin) {
      const myOwned = associations.filter((a) => a.ownerId === user.uid);
      if (myOwned.some((a) => a.approvalStatus === 'suspended')) {
        throw new Error(
          'Tvoj zahtev za udruženje je suspendovan od strane administratora. Nova registracija je onemogućena.'
        );
      }
      if (myOwned.some((a) => a.approvalStatus === 'pending')) {
        throw new Error('Već imaš aktivan zahtev za registraciju udruženja na čekanju.');
      }
      const recentRejected = myOwned.find((a) => {
        if (a.approvalStatus !== 'rejected') return false;
        const refIso = a.updatedAtIso || a.createdAtIso;
        if (!refIso) return false;
        return Date.now() - new Date(refIso).getTime() < 7 * 24 * 60 * 60 * 1000;
      });
      if (recentRejected) {
        throw new Error(
          'Prethodni zahtev za udruženje je nedavno odbijen. Novu prijavu možeš poslati nakon 7 dana.'
        );
      }
    }
    const assocId = makeSafeId('assoc');
    const batch = writeBatch(db);
    const displayName = (user.displayName || 'Admin').slice(0, 80);

    const assocDocPayload: Record<string, unknown> = {
      ownerId: user.uid,
      name: payload.name.slice(0, 100),
      river: payload.river.slice(0, 80),
      city: payload.city.slice(0, 80),
      legalDeclarationAccepted: true,
      legalDeclarationAt: serverTimestamp(),
      approvalStatus: isAdmin ? 'approved' : 'pending',
      isPublicDirectory: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (payload.countryCode?.trim()) {
      assocDocPayload.countryCode = payload.countryCode.trim().slice(0, 8);
    }
    if (payload.email?.trim()) {
      assocDocPayload.email = payload.email.trim().slice(0, 120);
    }
    if (payload.phone?.trim()) {
      assocDocPayload.phone = payload.phone.trim().slice(0, 40);
    }
    if (payload.managementZone?.trim()) {
      assocDocPayload.managementZone = payload.managementZone.trim().slice(0, 240);
    }
    if (payload.description.trim()) {
      assocDocPayload.description = payload.description.trim().slice(0, 240);
    }

    batch.set(doc(db, 'associations', assocId), assocDocPayload);
    batch.set(doc(db, 'associations', assocId, 'secrets', 'join'), {
      ownerId: user.uid,
      joinCode: payload.joinCode.slice(0, 32),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'associations', assocId, 'members', user.uid), {
      userId: user.uid,
      assocId,
      assocOwnerId: user.uid,
      displayName,
      role: 'admin',
      joinCodeUsed: payload.joinCode.slice(0, 32),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'associations', assocId, 'feed', 'latest'), {
      assocId,
      posts: [],
      updatedBy: user.uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'associations', assocId, 'water_reports', 'latest'), {
      assocId,
      reports: [],
      updatedBy: user.uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'users', user.uid, 'memberships', assocId), {
      ownerId: user.uid,
      assocId,
      assocName: payload.name.slice(0, 100),
      river: payload.river.slice(0, 80),
      role: 'admin',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    try {
      await batch.commit();
      setSelectedAssocId(assocId);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `associations/${assocId}`);
    }
  };

  const handleJoinAssociation = async (assocId: string, joinCode: string) => {
    if (!user) return;
    const assoc = associations.find((a) => a.id === assocId);
    if (!assoc) throw new Error('Association not found');

    const batch = writeBatch(db);
    batch.set(doc(db, 'associations', assocId, 'members', user.uid), {
      userId: user.uid,
      assocId,
      assocOwnerId: assoc.ownerId,
      displayName: (user.displayName || 'Član').slice(0, 80),
      role: 'member',
      joinCodeUsed: joinCode.slice(0, 32),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'users', user.uid, 'memberships', assocId), {
      ownerId: user.uid,
      assocId,
      assocName: assoc.name.slice(0, 100),
      river: assoc.river.slice(0, 80),
      role: 'member',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    try {
      await batch.commit();
      setSelectedAssocId(assocId);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `associations/${assocId}/members/${user.uid}`);
    }
  };

  // President & Authorized Delegate Private Roster & Personal 1-Time Invite Codes
  const handleGenerateInviteForMember = async (
    assoc: FishingAssociation,
    memberName: string,
    rosterEntryId?: string
  ): Promise<string | null> => {
    if (!user) return null;
    const canManage =
      assoc.approvalStatus === 'approved' &&
      (assoc.ownerId === user.uid || Boolean(assoc.delegateUids?.includes(user.uid)));
    if (!canManage) {
      throw new Error(
        'Samo odobren predsednik udruženja ili njegov ovlašćeni zamenik može generisati pozivne kodove.'
      );
    }
    const activeUnusedCount = associationInvites.filter(
      (i) => i.assocId === assoc.id && i.status === 'active'
    ).length;
    if (activeUnusedCount >= 50) {
      throw new Error(
        'Dostignut je limit od 50 aktivnih neiskorišćenih pozivnih kodova. Poništi stare kodove da bi generisao nove.'
      );
    }

    const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let randomPart = '';
    for (let i = 0; i < 6; i += 1) {
      randomPart += alphabet[Math.floor(Math.random() * alphabet.length)];
    }
    const code = `UDR-${randomPart}`;
    const expiresAt = Timestamp.fromDate(new Date(Date.now() + 14 * 24 * 60 * 60 * 1000));
    const invitePayload: Record<string, unknown> = {
      code,
      assocId: assoc.id,
      assocName: assoc.name.slice(0, 100),
      assocRiver: (assoc.river || 'Reka').slice(0, 80),
      assocOwnerId: assoc.ownerId,
      memberName: memberName.trim().slice(0, 100),
      status: 'active',
      expiresAt,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (rosterEntryId) {
      invitePayload.rosterEntryId = rosterEntryId;
    }

    try {
      await setDoc(doc(db, 'association_invites', code), invitePayload);
      if (rosterEntryId) {
        await updateDoc(doc(db, 'associations', assoc.id, 'roster', rosterEntryId), {
          interestedInApp: true,
          inviteCode: code,
          updatedAt: serverTimestamp(),
        });
      }
      return code;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `association_invites/${code}`);
      throw error;
    }
  };

  const handleSaveRosterEntry = async (
    payload: {
      id?: string;
      assocId: string;
      fullName: string;
      category: AssociationMemberCategory;
      seasonYear: number;
      permitNumber?: string;
      permitPurchased: boolean;
      membershipFeePaid: boolean;
      feePaidDate?: string;
      phone?: string;
      interestedInApp: boolean;
      inviteCode?: string;
      notes?: string;
    },
    autoGenerateInvite?: boolean
  ): Promise<{ entryId?: string; inviteCode?: string }> => {
    if (!user) {
      setIsAuthModalOpen(true);
      throw new Error('Prijavi se na nalog.');
    }
    const assoc = associations.find(
      (a) =>
        a.id === payload.assocId &&
        a.approvalStatus === 'approved' &&
        (a.ownerId === user.uid || Boolean(a.delegateUids?.includes(user.uid)))
    );
    if (!assoc) {
      throw new Error(
        'Samo odobren predsednik udruženja ili njegov ovlašćeni zamenik može upravljati evidencijom članova.'
      );
    }

    const entryId = payload.id || makeSafeId('mbr');
    const isEdit = Boolean(payload.id);
    const baseFields: Record<string, unknown> = {
      fullName: payload.fullName.trim().slice(0, 100),
      category: payload.category,
      seasonYear: Math.min(2100, Math.max(2020, Math.round(Number(payload.seasonYear) || new Date().getFullYear()))),
      permitPurchased: Boolean(payload.permitPurchased),
      membershipFeePaid: Boolean(payload.membershipFeePaid),
      interestedInApp: Boolean(payload.interestedInApp),
      updatedAt: serverTimestamp(),
    };

    try {
      if (isEdit) {
        const updatePayload: Record<string, unknown> = { ...baseFields };
        updatePayload.permitNumber = payload.permitNumber?.trim()
          ? payload.permitNumber.trim().slice(0, 60)
          : deleteField();
        updatePayload.feePaidDate = payload.feePaidDate?.trim()
          ? payload.feePaidDate.trim().slice(0, 40)
          : deleteField();
        updatePayload.phone = payload.phone?.trim()
          ? payload.phone.trim().slice(0, 40)
          : deleteField();
        updatePayload.notes = payload.notes?.trim()
          ? payload.notes.trim().slice(0, 300)
          : deleteField();
        await updateDoc(doc(db, 'associations', assoc.id, 'roster', entryId), updatePayload);
      } else {
        const createPayload: Record<string, unknown> = {
          assocId: assoc.id,
          assocOwnerId: assoc.ownerId,
          ...baseFields,
          createdAt: serverTimestamp(),
        };
        if (payload.permitNumber?.trim()) {
          createPayload.permitNumber = payload.permitNumber.trim().slice(0, 60);
        }
        if (payload.feePaidDate?.trim()) {
          createPayload.feePaidDate = payload.feePaidDate.trim().slice(0, 40);
        }
        if (payload.phone?.trim()) {
          createPayload.phone = payload.phone.trim().slice(0, 40);
        }
        if (payload.notes?.trim()) {
          createPayload.notes = payload.notes.trim().slice(0, 300);
        }
        await setDoc(doc(db, 'associations', assoc.id, 'roster', entryId), createPayload);
      }

      let generatedCode: string | undefined;
      if (autoGenerateInvite && payload.interestedInApp && !payload.inviteCode) {
        const code = await handleGenerateInviteForMember(assoc, payload.fullName, entryId);
        if (code) generatedCode = code;
      }
      return { entryId, inviteCode: generatedCode };
    } catch (error) {
      handleFirestoreError(
        error,
        isEdit ? OperationType.UPDATE : OperationType.CREATE,
        `associations/${assoc.id}/roster/${entryId}`
      );
      throw error;
    }
  };

  const handleDeleteRosterEntry = async (assocId: string, entryId: string) => {
    if (!user) return;
    try {
      await deleteDoc(doc(db, 'associations', assocId, 'roster', entryId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `associations/${assocId}/roster/${entryId}`);
    }
  };

  const handleRevokeInvite = async (code: string) => {
    if (!user) return;
    const cleanCode = code.trim().toUpperCase();
    try {
      await updateDoc(doc(db, 'association_invites', cleanCode), {
        status: 'revoked',
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `association_invites/${cleanCode}`);
    }
  };

  const handleRedeemAssociationInvite = async (rawCode: string) => {
    if (!user) {
      setIsAuthModalOpen(true);
      throw new Error('Prijavi se na nalog da bi iskoristio lični pozivni kod.');
    }
    const canWritePublic = Boolean(
      user.emailVerified || user.providerData.some((p) => p.providerId === 'facebook.com')
    );
    if (!canWritePublic) {
      throw new Error(
        'Potvrdi svoju email adresu ili se prijavi putem Google/Facebook naloga pre ulaska u udruženje.'
      );
    }
    const code = rawCode.trim().toUpperCase();
    if (code.length < 4 || code.length > 32) {
      throw new Error('Neispravan format pozivnog koda.');
    }

    const invRef = doc(db, 'association_invites', code);
    const invSnap = await getDoc(invRef);
    if (!invSnap.exists()) {
      throw new Error('Pozivni kod ne postoji. Proveri da li je tačno unet.');
    }
    const data = invSnap.data();
    if (data.status !== 'active') {
      throw new Error(
        data.status === 'used'
          ? 'Ovaj pozivni kod je već iskorišćen.'
          : 'Ovaj pozivni kod je poništen od strane predsednika udruženja.'
      );
    }
    const expMs = data.expiresAt?.toDate ? (data.expiresAt.toDate() as Date).getTime() : 0;
    if (!expMs || expMs <= Date.now()) {
      throw new Error('Pozivni kod je istekao (važi 14 dana). Zatraži novi kod od predsednika.');
    }
    const assocId = String(data.assocId || '');
    const assocName = String(data.assocName || 'Udruženje').slice(0, 100);
    const assocRiver = String(data.assocRiver || 'Reka').slice(0, 80);
    const assocOwnerId = String(data.assocOwnerId || '');
    if (!assocId || !assocOwnerId) {
      throw new Error('Pozivni kod je oštećen.');
    }
    if (memberships.some((m) => m.assocId === assocId)) {
      setSelectedAssocId(assocId);
      throw new Error(`Već si član udruženja „${assocName}“.`);
    }

    const displayName = (user.displayName || 'Član').slice(0, 80);
    const batch = writeBatch(db);
    batch.set(doc(db, 'associations', assocId, 'members', user.uid), {
      userId: user.uid,
      assocId,
      assocOwnerId,
      displayName,
      role: 'member',
      joinCodeUsed: code,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'users', user.uid, 'memberships', assocId), {
      ownerId: user.uid,
      assocId,
      assocName,
      river: assocRiver,
      role: 'member',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    batch.update(invRef, {
      status: 'used',
      usedBy: user.uid,
      usedByName: displayName,
      usedAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    try {
      await batch.commit();
      setSelectedAssocId(assocId);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `association_invites/${code}`);
      throw error;
    }
  };

  const handleLeaveAssociation = async (assocId: string) => {
    if (!user) return;
    const batch = writeBatch(db);
    batch.delete(doc(db, 'users', user.uid, 'memberships', assocId));
    batch.delete(doc(db, 'associations', assocId, 'members', user.uid));
    try {
      await batch.commit();
      if (selectedAssocId === assocId) setSelectedAssocId('');
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `users/${user.uid}/memberships/${assocId}`);
    }
  };

  const handlePublishAssociationPost = async (
    assocId: string,
    post: Omit<AssociationPost, 'id' | 'authorId' | 'authorName' | 'createdAtIso'>
  ) => {
    if (!user) return;
    const newPost: Record<string, unknown> = {
      id: makeSafeId('post'),
      category: post.category,
      title: post.title.slice(0, 100),
      message: post.message.slice(0, 400),
      authorId: user.uid,
      authorName: (user.displayName || 'Član').slice(0, 80),
      createdAtIso: new Date().toISOString(),
    };
    if (post.eventDate) newPost.eventDate = post.eventDate.slice(0, 40);

    const existingSanitized = associationPosts.slice(0, 29).map((p) => {
      const obj: Record<string, unknown> = {
        id: p.id,
        category: p.category,
        title: p.title,
        message: p.message,
        authorId: p.authorId,
        authorName: p.authorName,
        createdAtIso: p.createdAtIso,
      };
      if (p.eventDate) obj.eventDate = p.eventDate;
      if (p.rsvpGoing && p.rsvpGoing.length > 0) obj.rsvpGoing = p.rsvpGoing.slice(0, 200);
      if (p.rsvpNotGoing && p.rsvpNotGoing.length > 0) obj.rsvpNotGoing = p.rsvpNotGoing.slice(0, 200);
      return obj;
    });

    try {
      await updateDoc(doc(db, 'associations', assocId, 'feed', 'latest'), {
        posts: [newPost, ...existingSanitized],
        updatedBy: user.uid,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `associations/${assocId}/feed/latest`);
    }
  };

  const handleRsvpAssociationPost = async (
    assocId: string,
    postId: string,
    choice: 'going' | 'not_going'
  ) => {
    if (!user) return;
    const uid = user.uid;
    const nextPosts = associationPosts.slice(0, 30).map((p) => {
      let going = [...(p.rsvpGoing || [])];
      let notGoing = [...(p.rsvpNotGoing || [])];
      if (p.id === postId) {
        if (choice === 'going') {
          const already = going.includes(uid);
          going = already ? going.filter((x) => x !== uid) : [...going.filter((x) => x !== uid), uid];
          notGoing = notGoing.filter((x) => x !== uid);
        } else {
          const already = notGoing.includes(uid);
          notGoing = already
            ? notGoing.filter((x) => x !== uid)
            : [...notGoing.filter((x) => x !== uid), uid];
          going = going.filter((x) => x !== uid);
        }
      }
      const obj: Record<string, unknown> = {
        id: p.id,
        category: p.category,
        title: p.title,
        message: p.message,
        authorId: p.authorId,
        authorName: p.authorName,
        createdAtIso: p.createdAtIso,
      };
      if (p.eventDate) obj.eventDate = p.eventDate;
      if (going.length > 0) obj.rsvpGoing = going.slice(0, 200);
      if (notGoing.length > 0) obj.rsvpNotGoing = notGoing.slice(0, 200);
      return obj;
    });

    try {
      await updateDoc(doc(db, 'associations', assocId, 'feed', 'latest'), {
        posts: nextPosts,
        updatedBy: uid,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `associations/${assocId}/feed/latest`);
    }
  };

  const handleCompleteOnboarding = async (payload: {
    countryCode: string;
    stationId: string;
    favoriteSpecies: string[];
  }) => {
    setActiveAdCountryCode(payload.countryCode);
    if (payload.stationId) {
      handleSelectStation(payload.stationId);
    }
    setFavoriteSpecies(payload.favoriteSpecies);
    setOnboardingCompleted(true);
    try {
      localStorage.setItem(
        LOCAL_ANGLER_PREFS_KEY,
        JSON.stringify({
          preferredCountryCode: payload.countryCode,
          favoriteSpecies: payload.favoriteSpecies,
          onboardingCompleted: true,
        })
      );
    } catch {
      // Ignore storage quota errors
    }
    if (user) {
      try {
        await updateDoc(doc(db, 'users', user.uid), {
          preferredCountryCode: payload.countryCode.slice(0, 8),
          defaultStationId: (payload.stationId || activeStationId).slice(0, 64),
          favoriteSpecies: payload.favoriteSpecies.slice(0, 8),
          onboardingCompleted: true,
          updatedAt: serverTimestamp(),
        });
      } catch {
        // Ignore if profile doc not yet initialized
      }
    }
  };

  const handleSaveRestrictedZone = async (
    zone: Omit<RestrictedZone, 'id' | 'authorId' | 'authorName' | 'isActive' | 'isBuiltin'>
  ) => {
    if (!user) return;
    const id = makeSafeId('zone');
    const payload: Record<string, unknown> = {
      authorId: user.uid,
      authorName: (user.displayName || 'Ribočuvar').slice(0, 80),
      zoneKind: zone.zoneKind,
      name: zone.name.slice(0, 100),
      river: zone.river.slice(0, 80),
      lat: zone.lat,
      lng: zone.lng,
      radiusM: zone.radiusM,
      isActive: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (zone.activePeriod) payload.activePeriod = zone.activePeriod.slice(0, 80);
    if (zone.notes) payload.notes = zone.notes.slice(0, 300);

    try {
      await setDoc(doc(db, 'restricted_zones', id), payload);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `restricted_zones/${id}`);
    }
  };

  const handleDeleteRestrictedZone = async (zoneId: string) => {
    if (!user) return;
    try {
      await deleteDoc(doc(db, 'restricted_zones', zoneId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `restricted_zones/${zoneId}`);
    }
  };

  const handleSaveMapRamp = async (
    ramp: Omit<MapBoatRamp, 'id' | 'authorId' | 'authorName' | 'createdAtIso' | 'isActive'>
  ) => {
    if (!user) return;
    const id = makeSafeId('ramp');
    const payload: Record<string, unknown> = {
      authorId: user.uid,
      authorName: (user.displayName || 'Ribočuvar').slice(0, 80),
      name: ramp.name.slice(0, 100),
      river: ramp.river.slice(0, 80),
      surfaceType: ramp.surfaceType,
      lat: ramp.lat,
      lng: ramp.lng,
      isActive: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (ramp.assocId) payload.assocId = ramp.assocId;
    if (ramp.wardenOwnerId) payload.wardenOwnerId = ramp.wardenOwnerId;
    if (ramp.notes?.trim()) payload.notes = ramp.notes.trim().slice(0, 240);
    try {
      await setDoc(doc(db, 'map_ramps', id), payload);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `map_ramps/${id}`);
    }
  };

  const handleDeleteMapRamp = async (rampId: string) => {
    if (!user) return;
    try {
      await deleteDoc(doc(db, 'map_ramps', rampId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `map_ramps/${rampId}`);
    }
  };

  const handleUpdateAppSettings = async (patch: Partial<AppSiteSettings>) => {
    if (!isAdmin || !user) return;
    const nextVis = patch.registrationCenterVisibility || appSettings.registrationCenterVisibility;
    try {
      await setDoc(
        doc(db, 'app_settings', 'global'),
        {
          registrationCenterVisibility: nextVis,
          updatedBy: (user.email || user.uid).slice(0, 128),
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'app_settings/global');
    }
  };

  const handleSubmitPoachingReport = async (payload: {
    incidentType: PoachingIncidentType;
    river: string;
    sector?: string;
    lat?: number;
    lng?: number;
    description: string;
    photoDataUrl?: string;
    isAnonymous: boolean;
  }) => {
    if (!user) return;
    const id = makeSafeId('pr');
    const docPayload: Record<string, unknown> = {
      reporterId: user.uid,
      reporterName: (user.displayName || 'Ribolovac').slice(0, 80),
      isAnonymous: payload.isAnonymous,
      incidentType: payload.incidentType,
      river: payload.river.slice(0, 80),
      description: payload.description.slice(0, 600),
      status: 'open',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (payload.sector) docPayload.sector = payload.sector.slice(0, 100);
    if (typeof payload.lat === 'number' && typeof payload.lng === 'number') {
      docPayload.lat = payload.lat;
      docPayload.lng = payload.lng;
    }
    if (payload.photoDataUrl && payload.photoDataUrl.length <= 350000) {
      docPayload.photoDataUrl = payload.photoDataUrl;
    }
    try {
      const batch = writeBatch(db);
      batch.set(doc(db, 'poaching_reports', id), docPayload);
      // Strictly anonymous public map pin (ZERO reporter PII) when GPS is present
      if (typeof payload.lat === 'number' && typeof payload.lng === 'number') {
        const cleanSummary = (
          payload.sector
            ? `${payload.sector}: ${payload.description}`
            : payload.description
        )
          .trim()
          .slice(0, 220);
        const safeSummary = cleanSummary.length >= 3 ? cleanSummary : 'Prijavljen incident na vodi';
        batch.set(doc(db, 'poaching_map_pins', id), {
          incidentType: payload.incidentType,
          river: payload.river.slice(0, 80),
          summary: safeSummary,
          lat: payload.lat,
          lng: payload.lng,
          status: 'open',
          isActive: true,
          expiresAt: Timestamp.fromMillis(Date.now() + 7 * 24 * 60 * 60 * 1000),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `poaching_reports/${id}`);
    }
  };

  const handleMarkPoachingReviewed = async (reportId: string) => {
    if (!user) return;
    try {
      await updateDoc(doc(db, 'poaching_reports', reportId), {
        status: 'reviewed',
        updatedAt: serverTimestamp(),
      });
      // Mirror status on anonymous public pin if it exists
      updateDoc(doc(db, 'poaching_map_pins', reportId), {
        status: 'reviewed',
        updatedAt: serverTimestamp(),
      }).catch(() => {});
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `poaching_reports/${reportId}`);
    }
  };

  const handleDeletePoachingReport = async (reportId: string) => {
    if (!user) return;
    try {
      await deleteDoc(doc(db, 'poaching_reports', reportId));
      deleteDoc(doc(db, 'poaching_map_pins', reportId)).catch(() => {});
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `poaching_reports/${reportId}`);
    }
  };

  // Super Admin Moderation & Partner Banner Handlers
  const handleModerateAssociation = async (assocId: string, status: ApprovalStatus) => {
    if (!isAdmin) return;
    try {
      await updateDoc(doc(db, 'associations', assocId), {
        approvalStatus: status,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `associations/${assocId}`);
    }
  };

  const handleDeleteAssociation = async (assocId: string) => {
    if (!isAdmin || !user) return;
    try {
      await Promise.allSettled([
        deleteDoc(doc(db, 'associations', assocId, 'feed', 'latest')),
        deleteDoc(doc(db, 'associations', assocId, 'water_reports', 'latest')),
        deleteDoc(doc(db, 'associations', assocId, 'secrets', 'join')),
        deleteDoc(doc(db, 'users', user.uid, 'memberships', assocId)),
      ]);
      await deleteDoc(doc(db, 'associations', assocId));
      if (selectedAssocId === assocId) setSelectedAssocId('');
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `associations/${assocId}`);
    }
  };

  const handleModerateShopAd = async (
    shopId: string,
    status: ApprovalStatus,
    durationDays: number = 0
  ) => {
    if (!isAdmin) return;
    const payload: Record<string, unknown> = {
      adApprovalStatus: status,
      updatedAt: serverTimestamp(),
    };
    if (status === 'approved') {
      payload.adDurationDays = durationDays;
      payload.adExpiresAt =
        durationDays > 0
          ? Timestamp.fromDate(new Date(Date.now() + durationDays * 86400000))
          : deleteField();
    } else {
      payload.adExpiresAt = deleteField();
    }
    try {
      await updateDoc(doc(db, 'tackle_shops', shopId), payload);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `tackle_shops/${shopId}`);
    }
  };

  const handleRequestShopVipBanner = async (shop: TackleShop) => {
    const isCloud =
      cloudShops.some((s) => s.id === shop.id) ||
      myCloudShops.some((s) => s.id === shop.id) ||
      adminCloudShops.some((s) => s.id === shop.id);
    if (user && isCloud && shop.ownerId !== 'local') {
      const canWritePublic = Boolean(
        user.emailVerified || user.providerData.some((p) => p.providerId === 'facebook.com')
      );
      if (!canWritePublic) {
        throw new Error(
          'Potvrdi email adresu ili se prijavi putem Google/Facebook naloga da bi poslao zahtev za VIP baner.'
        );
      }
      try {
        await updateDoc(doc(db, 'tackle_shops', shop.id), {
          vipBannerRequested: true,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `tackle_shops/${shop.id}`);
      }
    } else {
      setLocalShops((prev) =>
        prev.map((s) => (s.id === shop.id ? { ...s, vipBannerRequested: true } : s))
      );
    }
  };

  const handleSetShopVipBanner = async (
    shopId: string,
    active: boolean,
    durationDays: number = 30
  ) => {
    if (!isAdmin) return;
    const targetShop = adminCloudShops.find((s) => s.id === shopId);
    if (active && targetShop) {
      const targetCountry = (targetShop.countryCode || 'RS').toUpperCase();
      const nowMs = Date.now();
      const activeCountInCountry = adminCloudShops.filter((s) => {
        if (s.id === shopId) return false;
        if (!s.vipBannerActive || s.adApprovalStatus !== 'approved') return false;
        if ((s.countryCode || 'RS').toUpperCase() !== targetCountry) return false;
        if (s.vipBannerExpiresAtIso && Date.parse(s.vipBannerExpiresAtIso) <= nowMs) return false;
        return true;
      }).length;
      if (activeCountInCountry >= 5) {
        throw new Error(
          `Država ${targetCountry} već ima popunjenih 5/5 aktivnih VIP banera. Prvo isključi neki postojeći VIP baner u toj državi.`
        );
      }
    }
    const payload: Record<string, unknown> = {
      vipBannerActive: active,
      vipBannerRequested: false,
      updatedAt: serverTimestamp(),
    };
    if (active) {
      const safeDays = Math.max(1, Math.min(365, Math.round(durationDays || 30)));
      payload.vipBannerDurationDays = safeDays;
      payload.vipBannerExpiresAt = Timestamp.fromDate(new Date(Date.now() + safeDays * 86400000));
      payload.adApprovalStatus = 'approved';
    } else {
      payload.vipBannerExpiresAt = deleteField();
    }
    try {
      await updateDoc(doc(db, 'tackle_shops', shopId), payload);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `tackle_shops/${shopId}`);
    }
  };

  const handleTrackVipBannerClick = async (shopId: string) => {
    if (!user) return;
    const isCloud =
      cloudShops.some((s) => s.id === shopId) ||
      myCloudShops.some((s) => s.id === shopId) ||
      adminCloudShops.some((s) => s.id === shopId);
    if (!isCloud) return;
    const sessionKey = `vip_click_${shopId}`;
    try {
      if (sessionStorage.getItem(sessionKey) === '1') return;
      sessionStorage.setItem(sessionKey, '1');
    } catch {
      // ignore storage errors
    }
    try {
      await updateDoc(doc(db, 'tackle_shops', shopId), {
        vipBannerClicks: increment(1),
        updatedAt: serverTimestamp(),
      });
    } catch {
      // Non-critical analytics increment; ignore transient permission/offline issues
    }
  };

  const handleAddDelegatedAdmin = async (email: string, note?: string) => {
    if (!isPrimaryAdmin || !user?.email) return;
    const emailId = email.trim().toLowerCase();
    if (!/^[a-z0-9._%+\-]+@[a-z0-9.\-]+\.[a-z]{2,}$/.test(emailId)) {
      throw new Error('Neispravna email adresa.');
    }
    const payload: Record<string, unknown> = {
      email: emailId,
      grantedBy: user.email.trim().toLowerCase(),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (note?.trim()) {
      payload.note = note.trim().slice(0, 120);
    }
    try {
      await setDoc(doc(db, 'admin_roles', emailId), payload);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `admin_roles/${emailId}`);
    }
  };

  const handleRemoveDelegatedAdmin = async (email: string) => {
    if (!isPrimaryAdmin) return;
    const emailId = email.trim().toLowerCase();
    try {
      await deleteDoc(doc(db, 'admin_roles', emailId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `admin_roles/${emailId}`);
    }
  };

  const handleBroadcastSos = async (payload: {
    reason: SosReason;
    details: string;
    lat: number;
    lng: number;
  }) => {
    if (!user) {
      setIsAuthModalOpen(true);
      throw new Error(m.sos.needSignInHint);
    }
    const id = makeSafeId('sos');
    const docPayload: Record<string, unknown> = {
      ownerId: user.uid,
      senderName: (user.displayName || user.email?.split('@')[0] || 'Ribolovac').slice(0, 80),
      reason: payload.reason,
      lat: payload.lat,
      lng: payload.lng,
      isActive: true,
      expiresAt: Timestamp.fromDate(new Date(Date.now() + 6 * 3600000)),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (payload.details.trim()) {
      docPayload.details = payload.details.trim().slice(0, 240);
    }
    try {
      await setDoc(doc(db, 'sos_alerts', id), docPayload);
      setAuthNotice(m.sos.sentSuccessToast);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `sos_alerts/${id}`);
    }
  };

  const handleResolveSos = async (alertId: string) => {
    if (!user) return;
    try {
      await updateDoc(doc(db, 'sos_alerts', alertId), {
        isActive: false,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `sos_alerts/${alertId}`);
    }
  };

  const handleModerateCompetition = async (compId: string, status: ApprovalStatus) => {
    if (!isAdmin) return;
    try {
      await updateDoc(doc(db, 'competitions', compId), {
        approvalStatus: status,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `competitions/${compId}`);
    }
  };

  const handleSetCompetitionTier = async (compId: string, tier: CompetitionListingTier) => {
    if (!isAdmin) return;
    try {
      await updateDoc(doc(db, 'competitions', compId), {
        listingTier: tier,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `competitions/${compId}`);
    }
  };

  const handleModerateWardenProfile = async (userId: string, status: ApprovalStatus) => {
    if (!isAdmin) return;
    try {
      await updateDoc(doc(db, 'warden_profiles', userId), {
        approvalStatus: status,
        updatedAt: serverTimestamp(),
      });
      const dirRef = doc(db, 'warden_directory', userId);
      if (status === 'approved') {
        const profileSnap = await getDoc(doc(db, 'warden_profiles', userId)).catch(() => null);
        const wp = profileSnap?.exists()
          ? profileSnap.data()
          : adminWardenProfiles.find((p) => p.id === userId);
        if (wp) {
          const dirPayload: Record<string, unknown> = {
            ownerId: userId,
            role: wp.role === 'predsednik_udruzenja' ? 'predsednik_udruzenja' : 'ribocuvar',
            fullName: String(wp.fullName || '').slice(0, 80),
            serviceOrAssocName: String(wp.serviceOrAssocName || '').slice(0, 100),
            river: String(wp.river || '').slice(0, 80),
            sector: String(wp.sector || '').slice(0, 100),
            isPublic: true,
            updatedAt: serverTimestamp(),
          };
          if (wp.countryCode && String(wp.countryCode).trim().length >= 2) {
            dirPayload.countryCode = String(wp.countryCode).trim().toUpperCase().slice(0, 8);
          }
          if (wp.assocId && wp.role === 'predsednik_udruzenja') {
            dirPayload.assocId = String(wp.assocId).slice(0, 128);
          }
          if (wp.badgeNumber) {
            dirPayload.badgeNumber = String(wp.badgeNumber).slice(0, 40);
          }
          if (wp.photoDataUrl && String(wp.photoDataUrl).length <= 250000) {
            dirPayload.photoDataUrl = String(wp.photoDataUrl);
          }
          if (wp.badgePhotoDataUrl && String(wp.badgePhotoDataUrl).length <= 250000) {
            dirPayload.badgePhotoDataUrl = String(wp.badgePhotoDataUrl);
          }
          const dirSnap = await getDoc(dirRef).catch(() => null);
          await setDoc(dirRef, {
            ...dirPayload,
            createdAt: dirSnap && dirSnap.exists() ? dirSnap.data().createdAt : serverTimestamp(),
          });
        }
      } else {
        await deleteDoc(dirRef).catch(() => {});
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `warden_profiles/${userId}`);
    }
  };

  const handleSaveSponsorBanner = async (banner: Omit<SponsorBanner, 'id' | 'createdBy'>) => {
    if (!isAdmin || !user) return;
    const id = makeSafeId('ban');
    const payload: Record<string, unknown> = {
      brandName: banner.brandName,
      title: banner.title,
      slotType: banner.slotType,
      placement: banner.placement === 'commercial_waters' ? 'commercial_waters' : 'global',
      isActive: banner.isActive,
      createdBy: user.uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (banner.subtitle) payload.subtitle = banner.subtitle;
    if (banner.targetUrl) payload.targetUrl = banner.targetUrl;
    if (banner.imageUrl) payload.imageUrl = banner.imageUrl;
    if (banner.adClient) payload.adClient = banner.adClient;
    if (banner.adSlot) payload.adSlot = banner.adSlot;
    if (banner.countryTag) payload.countryTag = banner.countryTag;
    if (banner.city) payload.city = banner.city.slice(0, 80);
    if (banner.address) payload.address = banner.address.slice(0, 140);
    if (banner.shortDescription) payload.shortDescription = banner.shortDescription.slice(0, 240);
    if (typeof banner.lat === 'number' && typeof banner.lng === 'number') {
      payload.lat = banner.lat;
      payload.lng = banner.lng;
    }
    if (typeof banner.showOnMap === 'boolean') payload.showOnMap = banner.showOnMap;

    try {
      await setDoc(doc(db, 'sponsor_banners', id), payload);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `sponsor_banners/${id}`);
    }
  };

  const handleToggleSponsorBanner = async (bannerId: string, isActive: boolean) => {
    if (!isAdmin) return;
    try {
      await updateDoc(doc(db, 'sponsor_banners', bannerId), {
        isActive,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `sponsor_banners/${bannerId}`);
    }
  };

  const handleDeleteSponsorBanner = async (bannerId: string) => {
    if (!isAdmin) return;
    try {
      await deleteDoc(doc(db, 'sponsor_banners', bannerId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `sponsor_banners/${bannerId}`);
    }
  };

  // ============================================================================
  // ON-WATER PRESENCE, PEG DRAW, LEAGUES, NATIONAL FEDERATIONS & COMMERCIAL ORGANIZERS
  // ============================================================================
  const handleToggleWaterPresence = async (payload: {
    isOnWater: boolean;
    waterName: string;
    city?: string;
    countryCode?: string;
    assocName?: string;
    note?: string;
  }) => {
    if (!user) {
      setIsAuthModalOpen(true);
      return;
    }
    const displayName = (user.displayName || user.email?.split('@')[0] || 'Ribolovac').slice(0, 80);
    const docPayload: Record<string, unknown> = {
      ownerId: user.uid,
      displayName,
      isOnWater: payload.isOnWater,
      waterName: (payload.waterName || activeStation.river).trim().slice(0, 100),
      updatedAt: serverTimestamp(),
    };
    if (payload.city?.trim()) docPayload.city = payload.city.trim().slice(0, 80);
    if (payload.countryCode?.trim()) docPayload.countryCode = payload.countryCode.trim().slice(0, 8);
    if (payload.assocName?.trim()) docPayload.assocName = payload.assocName.trim().slice(0, 100);
    if (payload.note?.trim()) docPayload.note = payload.note.trim().slice(0, 160);
    if (payload.isOnWater) {
      docPayload.expiresAt = Timestamp.fromMillis(Date.now() + 12 * 60 * 60 * 1000);
    }
    try {
      await setDoc(doc(db, 'water_presence', user.uid), docPayload);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `water_presence/${user.uid}`);
      throw error;
    }
  };

  const handleSaveCompetitionPegDraw = async (
    compId: string,
    pegDraw: CompetitionPegAssignment[],
    sectors: number
  ) => {
    const cleanSectors = Math.max(1, Math.min(10, Math.round(sectors)));
    if (!user) {
      setLocalCompetitions((prev) =>
        prev.map((c) =>
          c.id === compId
            ? {
                ...c,
                pegDraw,
                pegDrawSectors: cleanSectors,
                pegDrawAtIso: new Date().toISOString(),
              }
            : c
        )
      );
      return;
    }
    try {
      await updateDoc(doc(db, 'competitions', compId), {
        pegDraw,
        pegDrawSectors: cleanSectors,
        pegDrawAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `competitions/${compId}`);
      throw error;
    }
  };

  const handleCreateLeague = async (payload: {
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
  }) => {
    const leagueId = makeSafeId('league');
    if (!user) {
      setLocalLeagues((prev) => [
        {
          id: leagueId,
          ownerId: 'local',
          scope: payload.scope,
          title: payload.title,
          seasonYear: payload.seasonYear,
          discipline: payload.discipline,
          countryCode: payload.countryCode,
          organizerName: payload.organizerName,
          assocId: payload.assocId,
          roundsCount: payload.roundsCount,
          scoringMode: payload.scoringMode,
          sponsorName: payload.sponsorName,
          bigFishNote: payload.bigFishNote,
          entries: [],
          isActive: true,
          createdAtIso: new Date().toISOString(),
        },
        ...prev,
      ]);
      return;
    }
    const leagueDoc: Record<string, unknown> = {
      ownerId: user.uid,
      scope: payload.scope,
      title: payload.title.slice(0, 120),
      seasonYear: Math.max(2020, Math.min(2100, Math.round(payload.seasonYear))),
      discipline: payload.discipline,
      organizerName: payload.organizerName.slice(0, 100),
      roundsCount: Math.max(1, Math.min(20, Math.round(payload.roundsCount))),
      entries: [],
      isActive: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (payload.countryCode?.trim()) leagueDoc.countryCode = payload.countryCode.trim().slice(0, 8);
    if (payload.assocId?.trim()) leagueDoc.assocId = payload.assocId.trim().slice(0, 80);
    if (payload.scoringMode) leagueDoc.scoringMode = payload.scoringMode;
    if (payload.sponsorName?.trim()) leagueDoc.sponsorName = payload.sponsorName.trim().slice(0, 100);
    if (payload.bigFishNote?.trim()) leagueDoc.bigFishNote = payload.bigFishNote.trim().slice(0, 160);
    try {
      await setDoc(doc(db, 'competition_leagues', leagueId), leagueDoc);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `competition_leagues/${leagueId}`);
      throw error;
    }
  };

  const handleUpdateLeagueEntries = async (
    leagueId: string,
    entries: LeagueStandingEntry[]
  ) => {
    if (!user) {
      setLocalLeagues((prev) =>
        prev.map((l) => (l.id === leagueId ? { ...l, entries } : l))
      );
      return;
    }
    try {
      await updateDoc(doc(db, 'competition_leagues', leagueId), {
        entries: entries.slice(0, 120),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `competition_leagues/${leagueId}`);
      throw error;
    }
  };

  const handleDeleteLeague = async (leagueId: string) => {
    if (!user) {
      setLocalLeagues((prev) => prev.filter((l) => l.id !== leagueId));
      return;
    }
    try {
      await deleteDoc(doc(db, 'competition_leagues', leagueId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `competition_leagues/${leagueId}`);
      throw error;
    }
  };

  const handleCreateNationalFederation = async (payload: {
    name: string;
    acronym?: string;
    countryCode: string;
    city: string;
    address: string;
    representativeName: string;
    registrationNumber: string;
    phone: string;
    email: string;
    website?: string;
    managedZones: string;
    description?: string;
    legalDeclarationAccepted: boolean;
  }) => {
    if (!user) {
      setIsAuthModalOpen(true);
      return;
    }
    if (!payload.legalDeclarationAccepted) {
      throw new Error('Obavezno je prihvatiti pravnu izjavu.');
    }
    if (!isAdmin) {
      if (myNationalFederations.some((f) => f.approvalStatus === 'suspended')) {
        throw new Error(
          'Tvoja registracija nacionalnog saveza je suspendovana od strane administratora.'
        );
      }
      if (myNationalFederations.some((f) => f.approvalStatus === 'pending')) {
        throw new Error('Već imaš zahtev za registraciju nacionalnog saveza na čekanju.');
      }
      const recentRej = myNationalFederations.find((f) => {
        if (f.approvalStatus !== 'rejected') return false;
        const refIso = f.updatedAtIso || f.createdAtIso;
        return refIso ? Date.now() - new Date(refIso).getTime() < 7 * 24 * 60 * 60 * 1000 : false;
      });
      if (recentRej) {
        throw new Error('Prethodni zahtev je nedavno odbijen. Novu prijavu možeš poslati nakon 7 dana.');
      }
    }
    const fedId = makeSafeId('fed');
    const docPayload: Record<string, unknown> = {
      ownerId: user.uid,
      name: payload.name.trim().slice(0, 120),
      countryCode: payload.countryCode.trim().slice(0, 8),
      city: payload.city.trim().slice(0, 80),
      address: payload.address.trim().slice(0, 160),
      representativeName: payload.representativeName.trim().slice(0, 100),
      registrationNumber: payload.registrationNumber.trim().slice(0, 60),
      phone: payload.phone.trim().slice(0, 40),
      email: payload.email.trim().slice(0, 120),
      managedZones: payload.managedZones.trim().slice(0, 300),
      legalDeclarationAccepted: true,
      legalDeclarationAt: serverTimestamp(),
      approvalStatus: isAdmin ? 'approved' : 'pending',
      isPublicDirectory: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (payload.acronym?.trim()) docPayload.acronym = payload.acronym.trim().slice(0, 24);
    if (payload.website?.trim()) docPayload.website = payload.website.trim().slice(0, 200);
    if (payload.description?.trim()) docPayload.description = payload.description.trim().slice(0, 400);
    try {
      await setDoc(doc(db, 'national_federations', fedId), docPayload);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `national_federations/${fedId}`);
      throw error;
    }
  };

  const handleModerateNationalFederation = async (fedId: string, status: ApprovalStatus) => {
    if (!isAdmin) return;
    try {
      await updateDoc(doc(db, 'national_federations', fedId), {
        approvalStatus: status,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `national_federations/${fedId}`);
    }
  };

  const handleDeleteNationalFederation = async (fedId: string) => {
    if (!isAdmin) return;
    try {
      await deleteDoc(doc(db, 'national_federations', fedId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `national_federations/${fedId}`);
    }
  };

  const handleCreateCommercialOrganizer = async (payload: {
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
  }) => {
    if (!user) {
      setIsAuthModalOpen(true);
      return;
    }
    if (!payload.legalDeclarationAccepted) {
      throw new Error('Obavezno je prihvatiti pravnu izjavu.');
    }
    if (!isAdmin) {
      if (myCommercialOrganizers.some((o) => o.approvalStatus === 'suspended')) {
        throw new Error(
          'Tvoja registracija organizatora komercijalnih revira je suspendovana od strane administratora.'
        );
      }
      if (myCommercialOrganizers.some((o) => o.approvalStatus === 'pending')) {
        throw new Error('Već imaš zahtev za registraciju organizatora na čekanju.');
      }
      const recentRej = myCommercialOrganizers.find((o) => {
        if (o.approvalStatus !== 'rejected') return false;
        const refIso = o.updatedAtIso || o.createdAtIso;
        return refIso ? Date.now() - new Date(refIso).getTime() < 7 * 24 * 60 * 60 * 1000 : false;
      });
      if (recentRej) {
        throw new Error('Prethodni zahtev je nedavno odbijen. Novu prijavu možeš poslati nakon 7 dana.');
      }
    }
    const orgId = makeSafeId('org');
    const docPayload: Record<string, unknown> = {
      ownerId: user.uid,
      organizationName: payload.organizationName.trim().slice(0, 120),
      organizerKind: payload.organizerKind,
      contactPerson: payload.contactPerson.trim().slice(0, 100),
      waterName: payload.waterName.trim().slice(0, 100),
      countryCode: payload.countryCode.trim().slice(0, 8),
      city: payload.city.trim().slice(0, 80),
      address: payload.address.trim().slice(0, 160),
      phone: payload.phone.trim().slice(0, 40),
      email: payload.email.trim().slice(0, 120),
      legalDeclarationAccepted: true,
      legalDeclarationAt: serverTimestamp(),
      approvalStatus: isAdmin ? 'approved' : 'pending',
      isPublicDirectory: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (payload.registrationNumber?.trim()) {
      docPayload.registrationNumber = payload.registrationNumber.trim().slice(0, 60);
    }
    if (payload.website?.trim()) docPayload.website = payload.website.trim().slice(0, 200);
    if (payload.description?.trim()) docPayload.description = payload.description.trim().slice(0, 400);
    try {
      await setDoc(doc(db, 'commercial_organizers', orgId), docPayload);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `commercial_organizers/${orgId}`);
      throw error;
    }
  };

  const handleModerateCommercialOrganizer = async (orgId: string, status: ApprovalStatus) => {
    if (!isAdmin) return;
    try {
      await updateDoc(doc(db, 'commercial_organizers', orgId), {
        approvalStatus: status,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `commercial_organizers/${orgId}`);
    }
  };

  const handleDeleteCommercialOrganizer = async (orgId: string) => {
    if (!isAdmin) return;
    try {
      await deleteDoc(doc(db, 'commercial_organizers', orgId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `commercial_organizers/${orgId}`);
    }
  };

  // Private Commercial Organizer Team Records CRUD (owner, authorized delegate, or admin)
  const handleSaveCommercialTeamRecord = async (payload: {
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
  }) => {
    if (!user) {
      setIsAuthModalOpen(true);
      throw new Error('Prijavi se na nalog.');
    }
    const targetOwnerUid = activeCommercialOrg ? activeCommercialOrg.ownerId : user.uid;
    const isEdit = Boolean(payload.id);
    const recordId = payload.id || makeSafeId('ctm');
    const base: Record<string, unknown> = {
      compTitle: payload.compTitle.trim().slice(0, 120),
      teamName: payload.teamName.trim().slice(0, 100),
      captainName: payload.captainName.trim().slice(0, 80),
      feeStatus: payload.feeStatus,
      isRegularTeam: Boolean(payload.isRegularTeam),
      updatedAt: serverTimestamp(),
    };
    if (activeCommercialOrg) {
      base.organizerId = activeCommercialOrg.id;
    }
    try {
      if (isEdit) {
        const updatePayload: Record<string, unknown> = { ...base };
        updatePayload.compId = payload.compId ? payload.compId : deleteField();
        updatePayload.contactNote = payload.contactNote?.trim()
          ? payload.contactNote.trim().slice(0, 80)
          : deleteField();
        updatePayload.feeAmount =
          typeof payload.feeAmount === 'number' && Number.isFinite(payload.feeAmount)
            ? Math.min(1000000, Math.max(0, payload.feeAmount))
            : deleteField();
        updatePayload.currency = payload.currency ? payload.currency : deleteField();
        updatePayload.catchWeightKg =
          typeof payload.catchWeightKg === 'number' && Number.isFinite(payload.catchWeightKg)
            ? Math.min(50000, Math.max(0, payload.catchWeightKg))
            : deleteField();
        updatePayload.notes = payload.notes?.trim()
          ? payload.notes.trim().slice(0, 300)
          : deleteField();
        await updateDoc(
          doc(db, 'users', targetOwnerUid, 'commercial_team_records', recordId),
          updatePayload
        );
      } else {
        const createPayload: Record<string, unknown> = {
          ownerId: targetOwnerUid,
          ...base,
          createdAt: serverTimestamp(),
        };
        if (payload.compId) createPayload.compId = payload.compId;
        if (payload.contactNote?.trim()) {
          createPayload.contactNote = payload.contactNote.trim().slice(0, 80);
        }
        if (typeof payload.feeAmount === 'number' && Number.isFinite(payload.feeAmount)) {
          createPayload.feeAmount = Math.min(1000000, Math.max(0, payload.feeAmount));
        }
        if (payload.currency) createPayload.currency = payload.currency;
        if (typeof payload.catchWeightKg === 'number' && Number.isFinite(payload.catchWeightKg)) {
          createPayload.catchWeightKg = Math.min(50000, Math.max(0, payload.catchWeightKg));
        }
        if (payload.notes?.trim()) {
          createPayload.notes = payload.notes.trim().slice(0, 300);
        }
        await setDoc(
          doc(db, 'users', targetOwnerUid, 'commercial_team_records', recordId),
          createPayload
        );
      }
    } catch (error) {
      handleFirestoreError(
        error,
        isEdit ? OperationType.UPDATE : OperationType.CREATE,
        `users/${targetOwnerUid}/commercial_team_records/${recordId}`
      );
      throw error;
    }
  };

  const handleDeleteCommercialTeamRecord = async (recordId: string) => {
    if (!user) return;
    const targetOwnerUid = activeCommercialOrg ? activeCommercialOrg.ownerId : user.uid;
    try {
      await deleteDoc(doc(db, 'users', targetOwnerUid, 'commercial_team_records', recordId));
    } catch (error) {
      handleFirestoreError(
        error,
        OperationType.DELETE,
        `users/${targetOwnerUid}/commercial_team_records/${recordId}`
      );
    }
  };

  // Delegate (Zamenici / Opunomoćena lica) management handlers
  const sanitizeDelegatesPayload = (delegates: EntityDelegate[]) => {
    const unique = new Map<string, EntityDelegate>();
    for (const d of delegates) {
      const uid = d.uid.trim();
      if (!uid || (user && uid === user.uid)) continue;
      if (unique.size >= 2) break;
      const perms = d.permissions.filter((p) => VALID_DELEGATE_PERMS.includes(p));
      unique.set(uid, {
        uid: uid.slice(0, 64),
        displayName: (d.displayName || 'Zamenik').trim().slice(0, 80),
        permissions: perms.length > 0 ? perms : ['manage'],
        addedAtIso: d.addedAtIso || new Date().toISOString(),
      });
    }
    const clean = Array.from(unique.values());
    return {
      delegateUids: clean.map((d) => d.uid),
      delegates: clean,
    };
  };

  // Sync org_book_records allowedUids & revoke removed deputy vault keys whenever delegates change
  const syncOrgBookAccessForDelegates = async (
    orgKind: OrgBookRecord['orgKind'],
    orgId: string,
    orgOwnerId: string,
    delegateUids: string[]
  ) => {
    const nextAllowed = Array.from(new Set([orgOwnerId, ...delegateUids].filter(Boolean))).slice(0, 15);
    const affected = orgBookRecords.filter((r) => r.orgKind === orgKind && r.orgId === orgId);
    for (const rec of affected) {
      try {
        if (rec.recordType === 'vault_key' && !nextAllowed.includes(rec.ownerId)) {
          await deleteDoc(doc(db, 'org_book_records', rec.id));
        } else {
          await updateDoc(doc(db, 'org_book_records', rec.id), {
            allowedUids: nextAllowed,
            updatedAt: serverTimestamp(),
          });
        }
      } catch {
        // ignore individual sync failures
      }
    }
  };

  const handleUpdateAssociationDelegates = async (assocId: string, delegates: EntityDelegate[]) => {
    if (!user) return;
    const { delegateUids, delegates: clean } = sanitizeDelegatesPayload(delegates);
    try {
      await updateDoc(doc(db, 'associations', assocId), {
        delegateUids,
        delegates: clean,
        updatedAt: serverTimestamp(),
      });
      const assoc = associations.find((a) => a.id === assocId);
      await syncOrgBookAccessForDelegates('association', assocId, assoc?.ownerId || user.uid, delegateUids);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `associations/${assocId}`);
      throw error;
    }
  };

  const handleUpdateFederationDelegates = async (fedId: string, delegates: EntityDelegate[]) => {
    if (!user) return;
    const { delegateUids, delegates: clean } = sanitizeDelegatesPayload(delegates);
    try {
      await updateDoc(doc(db, 'national_federations', fedId), {
        delegateUids,
        delegates: clean,
        updatedAt: serverTimestamp(),
      });
      const fed = displayedNationalFederations.find((f) => f.id === fedId);
      await syncOrgBookAccessForDelegates('federation', fedId, fed?.ownerId || user.uid, delegateUids);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `national_federations/${fedId}`);
      throw error;
    }
  };

  const handleUpdateCommercialOrgDelegates = async (orgId: string, delegates: EntityDelegate[]) => {
    if (!user) return;
    const { delegateUids, delegates: clean } = sanitizeDelegatesPayload(delegates);
    try {
      await updateDoc(doc(db, 'commercial_organizers', orgId), {
        delegateUids,
        delegates: clean,
        updatedAt: serverTimestamp(),
      });
      const org = displayedCommercialOrganizers.find((o) => o.id === orgId);
      await syncOrgBookAccessForDelegates('commercial', orgId, org?.ownerId || user.uid, delegateUids);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `commercial_organizers/${orgId}`);
      throw error;
    }
  };

  const handleUpdateWardenDelegates = async (delegates: EntityDelegate[]) => {
    if (!user) return;
    const { delegateUids, delegates: clean } = sanitizeDelegatesPayload(delegates);
    try {
      await updateDoc(doc(db, 'warden_profiles', user.uid), {
        delegateUids,
        delegates: clean,
        updatedAt: serverTimestamp(),
      });
      await syncOrgBookAccessForDelegates('warden', user.uid, user.uid, delegateUids);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `warden_profiles/${user.uid}`);
      throw error;
    }
  };

  // Cleanup active forum reply, competition report photo & live update subscriptions on unmount
  useEffect(() => {
    return () => {
      Object.values(forumReplyUnsubsRef.current).forEach((unsub) => unsub());
      forumReplyUnsubsRef.current = {};
      Object.values(compReportPhotoUnsubsRef.current).forEach((unsub) => unsub());
      compReportPhotoUnsubsRef.current = {};
      Object.values(compLiveUpdateUnsubsRef.current).forEach((unsub) => unsub());
      compLiveUpdateUnsubsRef.current = {};
    };
  }, []);

  // 24h 3-strike AI moderation status for current user
  const { myRecentStrikesCount, myMuteUntilIso } = useMemo(() => {
    const cutoff = Date.now() - 24 * 60 * 60 * 1000;
    const recent = myAiModerationLogs.filter((log) => {
      if (!log.createdAtIso) return false;
      const ms = new Date(log.createdAtIso).getTime();
      return Number.isFinite(ms) && ms >= cutoff;
    });
    if (recent.length >= 3 && !isAdmin) {
      const thirdNewest = recent[2];
      const baseMs = thirdNewest?.createdAtIso ? new Date(thirdNewest.createdAtIso).getTime() : Date.now();
      return {
        myRecentStrikesCount: recent.length,
        myMuteUntilIso: new Date(baseMs + 24 * 60 * 60 * 1000).toISOString(),
      };
    }
    return {
      myRecentStrikesCount: recent.length,
      myMuteUntilIso: null as string | null,
    };
  }, [myAiModerationLogs, isAdmin]);

  const handleModerateTextWithAi = async (room: ForumRoom, text: string) => {
    if (!user) throw new Error('Prijavi se na nalog.');
    const token = await user.getIdToken();
    const res = await fetch('/api/ai/moderate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ room, text }),
    });
    const data = (await res.json().catch(() => ({}))) as {
      allowed?: boolean;
      category?: AiModerationCategory;
      reason?: string;
      error?: string;
    };
    if (!res.ok) {
      throw new Error(data.error || 'AI moderator trenutno nije dostupan. Pokušaj ponovo.');
    }
    if (!data.allowed) {
      const cat: Exclude<AiModerationCategory, 'ok'> =
        data.category && data.category !== 'ok' ? data.category : 'spam';
      const reason = String(data.reason || 'Poruka krši pravila ribolovačkog foruma.').slice(0, 260);
      const logId = makeSafeId('ailog');
      try {
        await setDoc(doc(db, 'ai_moderation_logs', logId), {
          userId: user.uid,
          userName: (user.displayName || 'Ribolovac').slice(0, 80),
          room,
          category: cat,
          reason,
          excerpt: text.trim().slice(0, 180) || '(prazno)',
          createdAt: serverTimestamp(),
        });
      } catch {
        // Non-blocking audit log write
      }
      throw new Error(reason);
    }
  };

  const handleCreateForumPost = async (payload: {
    room: ForumRoom;
    title: string;
    body: string;
    countryCode?: string;
    riverName?: string;
    waterCondition?: string;
    baitUsed?: string;
    photoDataUrl?: string;
    assocId?: string;
    orgName?: string;
    orgKind?: 'association' | 'federation' | 'warden';
  }) => {
    if (!user) {
      setIsAuthModalOpen(true);
      throw new Error('Prijavi se na nalog da bi objavio na forumu.');
    }
    const canWritePublic = Boolean(
      user.emailVerified || user.providerData.some((p) => p.providerId === 'facebook.com')
    );
    if (!canWritePublic) {
      throw new Error('Potvrdi email adresu ili se prijavi putem Google/Facebook naloga.');
    }
    if (myMuteUntilIso && !isAdmin) {
      throw new Error(
        'Nalog ti je privremeno pauziran 24h zbog 3 uzastopna kršenja pravila foruma.'
      );
    }
    const title = payload.title.trim().slice(0, 120);
    const body = payload.body.trim().slice(0, 1200);
    await handleModerateTextWithAi(payload.room, `${title}\n${body}`);

    const postId = makeSafeId('fpost');
    const docPayload: Record<string, unknown> = {
      room: payload.room,
      authorId: user.uid,
      authorName: (user.displayName || 'Ribolovac').slice(0, 80),
      title,
      body,
      isLocked: false,
      isActive: true,
      replyCount: 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (payload.room === 'pitanja_adminu') {
      docPayload.adminStatus = 'novo';
    }
    if (payload.countryCode?.trim()) {
      docPayload.countryCode = payload.countryCode.trim().slice(0, 8);
    }
    if (payload.riverName?.trim()) {
      docPayload.river = payload.riverName.trim().slice(0, 80);
    }
    if (payload.waterCondition?.trim()) {
      docPayload.waterCondition = payload.waterCondition.trim().slice(0, 60);
    }
    if (payload.baitUsed?.trim()) {
      docPayload.baitUsed = payload.baitUsed.trim().slice(0, 100);
    }
    if (payload.assocId?.trim()) {
      docPayload.assocId = payload.assocId.trim().slice(0, 128);
    }
    if (payload.orgName?.trim()) {
      docPayload.orgName = payload.orgName.trim().slice(0, 100);
    }
    if (payload.orgKind) {
      docPayload.orgKind = payload.orgKind;
    }
    if (payload.photoDataUrl) {
      docPayload.photoDataUrl = payload.photoDataUrl;
    }
    try {
      await setDoc(doc(db, 'forum_posts', postId), docPayload);
      return postId;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `forum_posts/${postId}`);
      throw error;
    }
  };

  // Phase C: Organization-level Warden Registration (Association Presidents & National Federations)
  const handleRegisterOrgWarden = async (payload: {
    orgId: string;
    orgType: 'association' | 'federation';
    orgName: string;
    fullName: string;
    badgeNumber?: string;
    river: string;
    sector: string;
    countryCode: string;
  }) => {
    if (!user) {
      setIsAuthModalOpen(true);
      return;
    }
    const wardenDocId = makeSafeId('orgw');
    const docData: Record<string, unknown> = {
      ownerId: user.uid,
      role: 'ribocuvar',
      fullName: payload.fullName.trim().slice(0, 80),
      serviceOrAssocName: payload.orgName.trim().slice(0, 100),
      countryCode: (payload.countryCode || activeAdCountryCode || 'RS').slice(0, 8),
      river: payload.river.trim().slice(0, 80),
      sector: payload.sector.trim().slice(0, 100),
      registeredByOrgId: payload.orgId,
      registeredByOrgType: payload.orgType,
      registeredByOrgName: payload.orgName.trim().slice(0, 100),
      isPublic: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (payload.orgType === 'association') {
      docData.assocId = payload.orgId;
    }
    if (payload.badgeNumber?.trim()) {
      docData.badgeNumber = payload.badgeNumber.trim().slice(0, 40);
    }
    try {
      await setDoc(doc(db, 'warden_directory', wardenDocId), docData);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `warden_directory/${wardenDocId}`);
      throw error;
    }
  };

  const handleDeleteOrgWarden = async (wardenId: string) => {
    if (!user) return;
    try {
      await deleteDoc(doc(db, 'warden_directory', wardenId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `warden_directory/${wardenId}`);
    }
  };

  // Phase C/E: Private Password-Protected Organization Books, Vault Keys & Audit Log CRUD
  const handleSaveOrgBookRecord = async (
    record: Omit<OrgBookRecord, 'id' | 'ownerId' | 'createdAtIso' | 'updatedAtIso'>
  ) => {
    if (!user) return;
    const recordId = makeSafeId('obk');
    const allowedUids = Array.from(
      new Set([...(record.allowedUids || []), user.uid].filter((v) => /^[a-zA-Z0-9_-]{1,128}$/.test(v)))
    ).slice(0, 15);
    const docData: Record<string, unknown> = {
      orgId: record.orgId,
      orgKind: record.orgKind,
      orgName: record.orgName.trim().slice(0, 100),
      ownerId: user.uid,
      recordType: record.recordType,
      title: record.title.trim().slice(0, 140),
      entryDate: record.entryDate.slice(0, 40),
      allowedUids,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (record.direction) docData.direction = record.direction;
    if (record.category) docData.category = record.category;
    if (typeof record.amount === 'number' && Number.isFinite(record.amount)) {
      docData.amount = Math.max(0, record.amount);
    }
    if (record.currency) docData.currency = record.currency;
    if (record.counterparty?.trim()) docData.counterparty = record.counterparty.trim().slice(0, 100);
    if (record.contactInfo?.trim()) docData.contactInfo = record.contactInfo.trim().slice(0, 120);
    if (record.notes?.trim()) docData.notes = record.notes.trim().slice(0, 400);
    if (record.reportBody?.trim()) docData.reportBody = record.reportBody.trim().slice(0, 4000);
    if (record.sourceRef?.trim()) docData.sourceRef = record.sourceRef.trim().slice(0, 128);
    if (record.createdByName?.trim()) docData.createdByName = record.createdByName.trim().slice(0, 80);
    if (record.createdByRole) docData.createdByRole = record.createdByRole;
    if (record.updatedByName?.trim()) docData.updatedByName = record.updatedByName.trim().slice(0, 80);
    if (record.updatedByRole) docData.updatedByRole = record.updatedByRole;
    if (record.auditTrail?.trim()) docData.auditTrail = record.auditTrail.trim().slice(0, 1600);
    try {
      await setDoc(doc(db, 'org_book_records', recordId), docData);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `org_book_records/${recordId}`);
      throw error;
    }
  };

  const handleUpdateOrgBookRecord = async (
    recordId: string,
    patch: Partial<
      Pick<
        OrgBookRecord,
        | 'direction'
        | 'category'
        | 'title'
        | 'amount'
        | 'currency'
        | 'entryDate'
        | 'counterparty'
        | 'contactInfo'
        | 'notes'
        | 'reportBody'
        | 'updatedByName'
        | 'updatedByRole'
        | 'auditTrail'
        | 'allowedUids'
      >
    >
  ) => {
    if (!user) return;
    const updatePayload: Record<string, unknown> = {
      updatedAt: serverTimestamp(),
    };
    if (patch.direction !== undefined) updatePayload.direction = patch.direction;
    if (patch.category !== undefined) updatePayload.category = patch.category;
    if (patch.title !== undefined && patch.title.trim()) {
      updatePayload.title = patch.title.trim().slice(0, 140);
    }
    if (typeof patch.amount === 'number' && Number.isFinite(patch.amount)) {
      updatePayload.amount = Math.max(0, patch.amount);
    }
    if (patch.currency !== undefined) updatePayload.currency = patch.currency;
    if (patch.entryDate !== undefined && patch.entryDate.trim()) {
      updatePayload.entryDate = patch.entryDate.trim().slice(0, 40);
    }
    if (patch.counterparty !== undefined) updatePayload.counterparty = patch.counterparty.trim().slice(0, 100);
    if (patch.contactInfo !== undefined) updatePayload.contactInfo = patch.contactInfo.trim().slice(0, 120);
    if (patch.notes !== undefined) updatePayload.notes = patch.notes.trim().slice(0, 400);
    if (patch.reportBody !== undefined) updatePayload.reportBody = patch.reportBody.trim().slice(0, 4000);
    if (patch.updatedByName !== undefined && patch.updatedByName.trim()) {
      updatePayload.updatedByName = patch.updatedByName.trim().slice(0, 80);
    }
    if (patch.updatedByRole !== undefined) updatePayload.updatedByRole = patch.updatedByRole;
    if (patch.auditTrail !== undefined) updatePayload.auditTrail = patch.auditTrail.trim().slice(0, 1600);
    if (patch.allowedUids !== undefined) {
      const cleanUids = Array.from(
        new Set(patch.allowedUids.filter((v) => /^[a-zA-Z0-9_-]{1,128}$/.test(v)))
      ).slice(0, 15);
      if (cleanUids.length > 0) updatePayload.allowedUids = cleanUids;
    }
    try {
      await updateDoc(doc(db, 'org_book_records', recordId), updatePayload);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `org_book_records/${recordId}`);
      throw error;
    }
  };

  const handleDeleteOrgBookRecord = async (recordId: string) => {
    if (!user) return;
    try {
      await deleteDoc(doc(db, 'org_book_records', recordId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `org_book_records/${recordId}`);
    }
  };

  const handleQuickPhotoCatch = useCallback((photoDataUrl: string) => {
    setEditingCatch(null);
    setQuickPhotoForCatch(photoDataUrl);
    setIsAddCatchOpen(true);
  }, []);

  const handleJumpToForumRoom = useCallback((room: ForumRoom) => {
    setForumInitialRoom(room);
    setActiveTab('forum');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // Official Competition Report + 10-Photo Gallery Subcollection Handlers
  const isCloudCompetitionId = useCallback(
    (compId: string) =>
      cloudCompetitions.some((item) => item.id === compId) ||
      myCloudCompetitions.some((item) => item.id === compId) ||
      adminCloudCompetitions.some((item) => item.id === compId),
    [cloudCompetitions, myCloudCompetitions, adminCloudCompetitions]
  );

  const findCompetitionById = useCallback(
    (compId: string): FishingCompetition | undefined =>
      cloudCompetitions.find((c) => c.id === compId) ||
      myCloudCompetitions.find((c) => c.id === compId) ||
      adminCloudCompetitions.find((c) => c.id === compId) ||
      localCompetitions.find((c) => c.id === compId),
    [cloudCompetitions, myCloudCompetitions, adminCloudCompetitions, localCompetitions]
  );

  const handleLoadCompetitionReportPhotos = useCallback(
    (compId: string) => {
      if (!compId || compReportPhotoUnsubsRef.current[compId]) return;
      if (!isCloudCompetitionId(compId)) return;
      const photosQuery = query(
        collection(db, 'competitions', compId, 'report_photos'),
        where('compId', '==', compId)
      );
      const unsub = onSnapshot(
        photosQuery,
        (snapshot) => {
          const items: CompetitionReportPhoto[] = snapshot.docs
            .map((d) => {
              const data = d.data();
              const createdTs = data.createdAt?.toDate ? (data.createdAt.toDate() as Date) : null;
              return {
                id: d.id,
                compId: String(data.compId || compId),
                photoDataUrl: String(data.photoDataUrl || ''),
                caption: data.caption ? String(data.caption) : undefined,
                orderIndex: typeof data.orderIndex === 'number' ? data.orderIndex : 0,
                uploadedBy: String(data.uploadedBy || ''),
                createdAtIso: createdTs ? createdTs.toISOString() : undefined,
              };
            })
            .sort((a, b) => a.orderIndex - b.orderIndex);
          setReportPhotosByComp((prev) => ({ ...prev, [compId]: items }));
        },
        (error) =>
          handleFirestoreError(error, OperationType.LIST, `competitions/${compId}/report_photos`)
      );
      compReportPhotoUnsubsRef.current[compId] = unsub;
    },
    [isCloudCompetitionId]
  );

  const isCurrentUserCompetitionManager = useCallback(
    (comp?: FishingCompetition): boolean => {
      if (!comp || !user) return false;
      if (isAdmin || comp.ownerId === user.uid) return true;
      if (
        comp.assocId &&
        associations.some(
          (a) =>
            a.id === comp.assocId &&
            (a.ownerId === user.uid || a.delegateUids?.includes(user.uid))
        )
      ) {
        return true;
      }
      if (
        comp.organizerEntityId &&
        ([...cloudNationalFederations, ...myNationalFederations].some(
          (f) =>
            f.id === comp.organizerEntityId &&
            (f.ownerId === user.uid || f.delegateUids?.includes(user.uid))
        ) ||
          [...cloudCommercialOrganizers, ...myCommercialOrganizers].some(
            (o) =>
              o.id === comp.organizerEntityId &&
              (o.ownerId === user.uid || o.delegateUids?.includes(user.uid))
          ))
      ) {
        return true;
      }
      return false;
    },
    [
      user,
      isAdmin,
      associations,
      cloudNationalFederations,
      myNationalFederations,
      cloudCommercialOrganizers,
      myCommercialOrganizers,
    ]
  );

  const handleSaveCompetitionOfficialReport = async (
    compId: string,
    report: CompetitionOfficialReport,
    options?: { alsoFinish?: boolean; clearDraft?: boolean }
  ) => {
    const publisherName = (user?.displayName || user?.email?.split('@')[0] || 'Organizator').slice(
      0,
      80
    );
    const livePhotoCount = Math.min(
      10,
      Math.max(report.photoCount || 0, reportPhotosByComp[compId]?.length || 0)
    );
    const enrichedReport: CompetitionOfficialReport = {
      ...report,
      photoCount: livePhotoCount,
      publishedAtIso: report.publishedAtIso || new Date().toISOString(),
      publishedByName: publisherName,
    };
    const autoSummary = buildResultsSummaryFromReport(enrichedReport);

    if (user && isCloudCompetitionId(compId)) {
      const sanitized = sanitizeOfficialReportForFirestore(enrichedReport, publisherName);
      const payload: Record<string, unknown> = {
        officialReport: sanitized,
        resultsUpdatedAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (autoSummary) {
        payload.resultsSummary = autoSummary;
      }
      if (options?.clearDraft) {
        payload.refereeDraftReport = deleteField();
      }
      if (options?.alsoFinish) {
        payload.liveStatus = 'finished';
        payload.liveFinishedAt = serverTimestamp();
        payload.activeRefereeUids = [];
        payload.activeReferees = [];
      }
      try {
        await updateDoc(doc(db, 'competitions', compId), payload);
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `competitions/${compId}`);
        throw error;
      }
    } else {
      setLocalCompetitions((prev) =>
        prev.map((item) =>
          item.id === compId
            ? {
                ...item,
                officialReport: enrichedReport,
                ...(options?.clearDraft ? { refereeDraftReport: undefined } : {}),
                ...(options?.alsoFinish
                  ? {
                      liveStatus: 'finished' as CompetitionLiveStatus,
                      liveFinishedAtIso: new Date().toISOString(),
                      activeRefereeUids: [],
                      activeReferees: [],
                    }
                  : {}),
                resultsSummary: autoSummary || item.resultsSummary,
                resultsUpdatedAtIso: new Date().toISOString(),
              }
            : item
        )
      );
    }
  };

  const handleSaveCompetitionRefereeDraft = async (
    compId: string,
    draft: CompetitionOfficialReport
  ) => {
    const refereeName = (user?.displayName || user?.email?.split('@')[0] || 'Sudija').slice(0, 80);
    const livePhotoCount = Math.min(
      10,
      Math.max(draft.photoCount || 0, reportPhotosByComp[compId]?.length || 0)
    );
    const enrichedDraft: CompetitionOfficialReport = {
      ...draft,
      photoCount: livePhotoCount,
      publishedAtIso: new Date().toISOString(),
      publishedByName: refereeName,
    };

    if (user && isCloudCompetitionId(compId)) {
      const sanitized = sanitizeOfficialReportForFirestore(enrichedDraft, refereeName);
      try {
        await updateDoc(doc(db, 'competitions', compId), {
          refereeDraftReport: sanitized,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `competitions/${compId}`);
        throw error;
      }
    } else {
      setLocalCompetitions((prev) =>
        prev.map((item) =>
          item.id === compId ? { ...item, refereeDraftReport: enrichedDraft } : item
        )
      );
    }
  };

  const handleUploadCompetitionReportPhoto = async (
    compId: string,
    payload: { photoDataUrl: string; caption?: string; orderIndex: number }
  ) => {
    const existingPhotos = reportPhotosByComp[compId] || [];
    if (existingPhotos.length >= 10) {
      throw new Error('Galerija može sadržati najviše 10 fotografija po takmičenju.');
    }
    const clampedOrder = Math.max(0, Math.min(9, Math.round(payload.orderIndex)));
    const cleanCaption = payload.caption?.trim().slice(0, 140);
    const photoId = makeSafeId('crphoto');
    const publisherName = (user?.displayName || user?.email?.split('@')[0] || 'Organizator').slice(
      0,
      80
    );
    const nextPhotoCount = Math.min(10, existingPhotos.length + 1);

    if (user && isCloudCompetitionId(compId)) {
      const photoDoc: Record<string, unknown> = {
        compId,
        photoDataUrl: payload.photoDataUrl,
        orderIndex: clampedOrder,
        uploadedBy: user.uid,
        createdAt: serverTimestamp(),
      };
      if (cleanCaption) {
        photoDoc.caption = cleanCaption;
      }
      try {
        await setDoc(doc(db, 'competitions', compId, 'report_photos', photoId), photoDoc);
        const targetComp = findCompetitionById(compId);
        const userIsManager = isCurrentUserCompetitionManager(targetComp);
        if (userIsManager) {
          const currentRep: CompetitionOfficialReport = targetComp?.officialReport || {
            podium: [],
            photoCount: nextPhotoCount,
            publishedAtIso: new Date().toISOString(),
            publishedByName: publisherName,
          };
          const sanitized = sanitizeOfficialReportForFirestore(
            { ...currentRep, photoCount: nextPhotoCount },
            publisherName
          );
          await updateDoc(doc(db, 'competitions', compId), {
            officialReport: sanitized,
            updatedAt: serverTimestamp(),
          });
        } else if (
          targetComp &&
          (targetComp.liveStatus === 'live' || targetComp.liveStatus === 'weighing') &&
          targetComp.activeRefereeUids?.includes(user.uid)
        ) {
          const currentDraft: CompetitionOfficialReport = targetComp.refereeDraftReport || {
            podium: [],
            photoCount: nextPhotoCount,
            publishedAtIso: new Date().toISOString(),
            publishedByName: publisherName,
          };
          const sanitizedDraft = sanitizeOfficialReportForFirestore(
            { ...currentDraft, photoCount: nextPhotoCount },
            publisherName
          );
          await updateDoc(doc(db, 'competitions', compId), {
            refereeDraftReport: sanitizedDraft,
            updatedAt: serverTimestamp(),
          });
        }
      } catch (error) {
        handleFirestoreError(
          error,
          OperationType.CREATE,
          `competitions/${compId}/report_photos/${photoId}`
        );
        throw error;
      }
    } else {
      const localPhoto: CompetitionReportPhoto = {
        id: photoId,
        compId,
        photoDataUrl: payload.photoDataUrl,
        caption: cleanCaption || undefined,
        orderIndex: clampedOrder,
        uploadedBy: user?.uid || 'local',
        createdAtIso: new Date().toISOString(),
      };
      setReportPhotosByComp((prev) => ({
        ...prev,
        [compId]: [...(prev[compId] || []), localPhoto].sort(
          (a, b) => a.orderIndex - b.orderIndex
        ),
      }));
      setLocalCompetitions((prev) =>
        prev.map((item) =>
          item.id === compId
            ? {
                ...item,
                officialReport: {
                  ...(item.officialReport || {
                    podium: [],
                    publishedAtIso: new Date().toISOString(),
                    publishedByName: publisherName,
                  }),
                  photoCount: nextPhotoCount,
                },
              }
            : item
        )
      );
    }
  };

  const handleUpdateCompetitionReportPhotoCaption = async (
    compId: string,
    photoId: string,
    caption: string
  ) => {
    const cleanCaption = caption.trim().slice(0, 140);
    if (user && isCloudCompetitionId(compId)) {
      try {
        await updateDoc(doc(db, 'competitions', compId, 'report_photos', photoId), {
          caption: cleanCaption,
        });
      } catch (error) {
        handleFirestoreError(
          error,
          OperationType.UPDATE,
          `competitions/${compId}/report_photos/${photoId}`
        );
        throw error;
      }
    } else {
      setReportPhotosByComp((prev) => ({
        ...prev,
        [compId]: (prev[compId] || []).map((p) =>
          p.id === photoId ? { ...p, caption: cleanCaption || undefined } : p
        ),
      }));
    }
  };

  const handleDeleteCompetitionReportPhoto = async (compId: string, photoId: string) => {
    const existingPhotos = reportPhotosByComp[compId] || [];
    const nextPhotoCount = Math.max(0, existingPhotos.filter((p) => p.id !== photoId).length);
    const publisherName = (user?.displayName || user?.email?.split('@')[0] || 'Organizator').slice(
      0,
      80
    );

    if (user && isCloudCompetitionId(compId)) {
      try {
        await deleteDoc(doc(db, 'competitions', compId, 'report_photos', photoId));
        const targetComp = findCompetitionById(compId);
        const userIsManager = isCurrentUserCompetitionManager(targetComp);
        if (userIsManager && targetComp?.officialReport) {
          const sanitized = sanitizeOfficialReportForFirestore(
            { ...targetComp.officialReport, photoCount: nextPhotoCount },
            publisherName
          );
          await updateDoc(doc(db, 'competitions', compId), {
            officialReport: sanitized,
            updatedAt: serverTimestamp(),
          });
        } else if (
          !userIsManager &&
          targetComp?.refereeDraftReport &&
          (targetComp.liveStatus === 'live' || targetComp.liveStatus === 'weighing') &&
          targetComp.activeRefereeUids?.includes(user.uid)
        ) {
          const sanitizedDraft = sanitizeOfficialReportForFirestore(
            { ...targetComp.refereeDraftReport, photoCount: nextPhotoCount },
            publisherName
          );
          await updateDoc(doc(db, 'competitions', compId), {
            refereeDraftReport: sanitizedDraft,
            updatedAt: serverTimestamp(),
          });
        }
      } catch (error) {
        handleFirestoreError(
          error,
          OperationType.DELETE,
          `competitions/${compId}/report_photos/${photoId}`
        );
        throw error;
      }
    } else {
      setReportPhotosByComp((prev) => ({
        ...prev,
        [compId]: (prev[compId] || []).filter((p) => p.id !== photoId),
      }));
      setLocalCompetitions((prev) =>
        prev.map((item) =>
          item.id === compId && item.officialReport
            ? {
                ...item,
                officialReport: { ...item.officialReport, photoCount: nextPhotoCount },
              }
            : item
        )
      );
    }
  };

  // Competition Live Center + Temporary On-Site Referees Handlers
  const handleLoadCompetitionLiveUpdates = useCallback(
    (compId: string, includeInternal: boolean) => {
      if (!compId || !isCloudCompetitionId(compId)) return;

      const publicKey = `${compId}:public`;
      if (!compLiveUpdateUnsubsRef.current[publicKey]) {
        const publicQ = query(
          collection(db, 'competitions', compId, 'live_updates'),
          where('compId', '==', compId),
          where('visibility', '==', 'public')
        );
        compLiveUpdateUnsubsRef.current[publicKey] = onSnapshot(
          publicQ,
          (snapshot) => {
            const items: CompetitionLiveUpdate[] = snapshot.docs.map((d) => {
              const data = d.data();
              const createdTs = data.createdAt?.toDate ? (data.createdAt.toDate() as Date) : null;
              return {
                id: d.id,
                compId: String(data.compId || compId),
                kind: (data.kind as CompetitionLiveUpdateKind) || 'start',
                visibility: 'public',
                title: data.title ? String(data.title) : undefined,
                message: String(data.message || ''),
                sectorOrPeg: data.sectorOrPeg ? String(data.sectorOrPeg) : undefined,
                photoDataUrl: data.photoDataUrl ? String(data.photoDataUrl) : undefined,
                authorId: String(data.authorId || ''),
                authorName: String(data.authorName || 'Organizator'),
                authorRole:
                  data.authorRole === 'organizer' ||
                  data.authorRole === 'delegate' ||
                  data.authorRole === 'referee' ||
                  data.authorRole === 'admin'
                    ? data.authorRole
                    : 'organizer',
                createdAtIso: createdTs ? createdTs.toISOString() : undefined,
              };
            });
            setLiveUpdatesByComp((prev) => ({
              ...prev,
              [compId]: [
                ...(prev[compId] || []).filter((u) => u.visibility !== 'public'),
                ...items,
              ],
            }));
          },
          (error) =>
            handleFirestoreError(error, OperationType.LIST, `competitions/${compId}/live_updates`)
        );
      }

      const internalKey = `${compId}:internal`;
      if (includeInternal && user && !compLiveUpdateUnsubsRef.current[internalKey]) {
        const internalQ = query(
          collection(db, 'competitions', compId, 'live_updates'),
          where('compId', '==', compId),
          where('visibility', '==', 'internal')
        );
        compLiveUpdateUnsubsRef.current[internalKey] = onSnapshot(
          internalQ,
          (snapshot) => {
            const items: CompetitionLiveUpdate[] = snapshot.docs.map((d) => {
              const data = d.data();
              const createdTs = data.createdAt?.toDate ? (data.createdAt.toDate() as Date) : null;
              return {
                id: d.id,
                compId: String(data.compId || compId),
                kind: 'internal_incident',
                visibility: 'internal',
                title: data.title ? String(data.title) : undefined,
                message: String(data.message || ''),
                sectorOrPeg: data.sectorOrPeg ? String(data.sectorOrPeg) : undefined,
                photoDataUrl: data.photoDataUrl ? String(data.photoDataUrl) : undefined,
                authorId: String(data.authorId || ''),
                authorName: String(data.authorName || 'Sudija'),
                authorRole:
                  data.authorRole === 'organizer' ||
                  data.authorRole === 'delegate' ||
                  data.authorRole === 'referee' ||
                  data.authorRole === 'admin'
                    ? data.authorRole
                    : 'referee',
                createdAtIso: createdTs ? createdTs.toISOString() : undefined,
              };
            });
            setLiveUpdatesByComp((prev) => ({
              ...prev,
              [compId]: [
                ...(prev[compId] || []).filter((u) => u.visibility !== 'internal'),
                ...items,
              ],
            }));
          },
          () => {
            // Gracefully detach internal listener if referee access was revoked upon competition finish
            const unsub = compLiveUpdateUnsubsRef.current[internalKey];
            if (unsub) {
              unsub();
              delete compLiveUpdateUnsubsRef.current[internalKey];
            }
            setLiveUpdatesByComp((prev) => ({
              ...prev,
              [compId]: (prev[compId] || []).filter((u) => u.visibility !== 'internal'),
            }));
          }
        );
      }
    },
    [isCloudCompetitionId, user]
  );

  const handleSetCompetitionLiveStatus = async (
    compId: string,
    status: CompetitionLiveStatus
  ) => {
    if (user && isCloudCompetitionId(compId)) {
      const payload: Record<string, unknown> = {
        liveStatus: status,
        updatedAt: serverTimestamp(),
      };
      if (status === 'live') {
        payload.liveStartedAt = serverTimestamp();
      }
      if (status === 'finished') {
        // Automatically revoke and clear all temporary on-site referees on official finish
        payload.liveFinishedAt = serverTimestamp();
        payload.activeRefereeUids = [];
        payload.activeReferees = [];
      }
      try {
        await updateDoc(doc(db, 'competitions', compId), payload);
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `competitions/${compId}`);
        throw error;
      }
    } else {
      setLocalCompetitions((prev) =>
        prev.map((item) =>
          item.id === compId
            ? {
                ...item,
                liveStatus: status,
                ...(status === 'live' ? { liveStartedAtIso: new Date().toISOString() } : {}),
                ...(status === 'finished'
                  ? {
                      liveFinishedAtIso: new Date().toISOString(),
                      activeRefereeUids: [],
                      activeReferees: [],
                    }
                  : {}),
              }
            : item
        )
      );
    }
  };

  const handleUpdateCompetitionReferees = async (
    compId: string,
    referees: CompetitionReferee[]
  ) => {
    const cleanList = referees.slice(0, 2).map((r) => ({
      uid: r.uid.trim(),
      displayName: r.displayName.trim().slice(0, 80),
      roleLabel: (r.roleLabel || 'Glavni sudija').trim().slice(0, 40),
      assignedAtIso: r.assignedAtIso || new Date().toISOString(),
    }));
    const cleanUids = cleanList.map((r) => r.uid);

    if (user && isCloudCompetitionId(compId)) {
      try {
        await updateDoc(doc(db, 'competitions', compId), {
          activeRefereeUids: cleanUids,
          activeReferees: cleanList,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `competitions/${compId}`);
        throw error;
      }
    } else {
      setLocalCompetitions((prev) =>
        prev.map((item) =>
          item.id === compId
            ? { ...item, activeRefereeUids: cleanUids, activeReferees: cleanList }
            : item
        )
      );
    }
  };

  const handleCreateCompetitionLiveUpdate = async (
    compId: string,
    payload: {
      kind: CompetitionLiveUpdateKind;
      title?: string;
      message: string;
      sectorOrPeg?: string;
      photoDataUrl?: string;
      authorRole: 'organizer' | 'delegate' | 'referee' | 'admin';
    }
  ) => {
    const visibility = payload.kind === 'internal_incident' ? 'internal' : 'public';
    const cleanTitle = payload.title?.trim().slice(0, 120);
    const cleanMessage = payload.message.trim().slice(0, 1000);
    const cleanSector = payload.sectorOrPeg?.trim().slice(0, 60);
    if (!cleanMessage) throw new Error('Poruka ne može biti prazna.');

    // Public live updates go through the AI moderator to enforce clean, factual language
    if (visibility === 'public' && user) {
      await handleModerateTextWithAi(
        'takmicenja_diskusija',
        `${cleanTitle ? `${cleanTitle}\n` : ''}${cleanMessage}`
      );
    }

    const updateId = makeSafeId('clive');
    const authorName = (user?.displayName || user?.email?.split('@')[0] || 'Organizator').slice(
      0,
      80
    );
    const currentPublicCount = (liveUpdatesByComp[compId] || []).filter(
      (u) => u.visibility === 'public'
    ).length;

    if (user && isCloudCompetitionId(compId)) {
      const docData: Record<string, unknown> = {
        compId,
        kind: payload.kind,
        visibility,
        message: cleanMessage,
        authorId: user.uid,
        authorName,
        authorRole: payload.authorRole,
        createdAt: serverTimestamp(),
      };
      if (cleanTitle) docData.title = cleanTitle;
      if (cleanSector) docData.sectorOrPeg = cleanSector;
      if (payload.photoDataUrl) docData.photoDataUrl = payload.photoDataUrl;

      try {
        await setDoc(doc(db, 'competitions', compId, 'live_updates', updateId), docData);
        if (visibility === 'public') {
          const targetComp = findCompetitionById(compId);
          const nextCount = Math.min(
            200,
            Math.max(targetComp?.liveUpdatesCount ?? 0, currentPublicCount) + 1
          );
          await updateDoc(doc(db, 'competitions', compId), {
            liveUpdatesCount: nextCount,
            updatedAt: serverTimestamp(),
          });
        }
      } catch (error) {
        handleFirestoreError(
          error,
          OperationType.CREATE,
          `competitions/${compId}/live_updates/${updateId}`
        );
        throw error;
      }
    } else {
      const localItem: CompetitionLiveUpdate = {
        id: updateId,
        compId,
        kind: payload.kind,
        visibility,
        title: cleanTitle || undefined,
        message: cleanMessage,
        sectorOrPeg: cleanSector || undefined,
        photoDataUrl: payload.photoDataUrl,
        authorId: user?.uid || 'local',
        authorName,
        authorRole: payload.authorRole,
        createdAtIso: new Date().toISOString(),
      };
      setLiveUpdatesByComp((prev) => ({
        ...prev,
        [compId]: [localItem, ...(prev[compId] || [])],
      }));
      if (visibility === 'public') {
        setLocalCompetitions((prev) =>
          prev.map((item) =>
            item.id === compId
              ? { ...item, liveUpdatesCount: (item.liveUpdatesCount || 0) + 1 }
              : item
          )
        );
      }
    }
  };

  const handleDeleteCompetitionLiveUpdate = async (compId: string, updateId: string) => {
    const existingList = liveUpdatesByComp[compId] || [];
    const removed = existingList.find((u) => u.id === updateId);
    const nextPublicCount = existingList.filter(
      (u) => u.id !== updateId && u.visibility === 'public'
    ).length;

    if (user && isCloudCompetitionId(compId)) {
      try {
        await deleteDoc(doc(db, 'competitions', compId, 'live_updates', updateId));
        if (removed?.visibility === 'public') {
          await updateDoc(doc(db, 'competitions', compId), {
            liveUpdatesCount: nextPublicCount,
            updatedAt: serverTimestamp(),
          });
        }
      } catch (error) {
        handleFirestoreError(
          error,
          OperationType.DELETE,
          `competitions/${compId}/live_updates/${updateId}`
        );
        throw error;
      }
    } else {
      setLiveUpdatesByComp((prev) => ({
        ...prev,
        [compId]: (prev[compId] || []).filter((u) => u.id !== updateId),
      }));
      if (removed?.visibility === 'public') {
        setLocalCompetitions((prev) =>
          prev.map((item) =>
            item.id === compId ? { ...item, liveUpdatesCount: nextPublicCount } : item
          )
        );
      }
    }
  };

  const handleShareLiveUpdateToForum = async (
    comp: FishingCompetition,
    update: CompetitionLiveUpdate
  ) => {
    const title = `Uživo sa takmičenja: ${comp.title}${update.title ? ` — ${update.title}` : ''}`.slice(
      0,
      120
    );
    const lines = [
      `🟢 Live javljanje (${comp.waterName}, ${comp.city})`,
      update.sectorOrPeg ? `📍 ${update.sectorOrPeg}` : '',
      '',
      update.message,
      '',
      `Prati ceo tok takmičenja uživo u sekciji Vode & Kupovi.`,
    ].filter((l, idx) => l !== '' || idx === 2 || idx === 4);

    await handleCreateForumPost({
      room: 'takmicenja_diskusija',
      title,
      body: lines.join('\n').slice(0, 1200),
      countryCode: comp.countryCode || 'RS',
      riverName: comp.waterName,
      photoDataUrl:
        update.photoDataUrl && update.photoDataUrl.length <= 240000
          ? update.photoDataUrl
          : undefined,
    });
  };

  const handleShareCompetitionReportToForum = async (
    comp: FishingCompetition,
    report: CompetitionOfficialReport,
    photos: CompetitionReportPhoto[]
  ): Promise<string> => {
    const title = `Izveštaj sa takmičenja: ${comp.title}`.slice(0, 120);
    const lines: string[] = [
      `📍 ${comp.waterName}, ${comp.city} · Datum: ${comp.eventDate}`,
      `Organizator: ${comp.organizerName}`,
    ];
    if (report.podium && report.podium.length > 0) {
      lines.push('');
      lines.push('🏆 Pobedničko postolje:');
      [...report.podium]
        .sort((a, b) => a.place - b.place)
        .forEach((p) => {
          const medal = p.place === 1 ? '🥇 1.' : p.place === 2 ? '🥈 2.' : '🥉 3.';
          const w = p.weightKg !== undefined ? ` — ${p.weightKg} kg` : '';
          const pr = p.prizeAwarded ? ` (${p.prizeAwarded})` : '';
          lines.push(`${medal} ${p.teamOrAngler}${w}${pr}`);
        });
    }
    if (report.bigFishAngler || report.bigFishWeightKg !== undefined) {
      const bfParts = [
        report.bigFishAngler || 'Ribolovac',
        report.bigFishSpecies ? `(${report.bigFishSpecies})` : '',
        report.bigFishWeightKg !== undefined ? `${report.bigFishWeightKg} kg` : '',
      ].filter(Boolean);
      lines.push(`🐟 Najveća riba: ${bfParts.join(' ')}`);
    }
    const statParts: string[] = [];
    if (report.totalCatchKg !== undefined) statParts.push(`Ukupno: ${report.totalCatchKg} kg`);
    if (report.participatingTeams !== undefined) {
      statParts.push(`Ekipa: ${report.participatingTeams}`);
    }
    if (report.chiefReferee) statParts.push(`Glavni sudija: ${report.chiefReferee}`);
    if (statParts.length > 0) lines.push(`📊 ${statParts.join(' · ')}`);
    if (report.summaryText?.trim()) {
      lines.push('');
      lines.push(report.summaryText.trim());
    }
    if (report.prizesAwardedSummary?.trim()) {
      lines.push('');
      lines.push(`🎁 Nagrade: ${report.prizesAwardedSummary.trim()}`);
    }
    if (report.sponsorsThanks?.trim()) {
      lines.push(`🤝 Sponzori: ${report.sponsorsThanks.trim()}`);
    }
    if (photos.length > 0) {
      lines.push('');
      lines.push(
        `📷 Kompletna galerija (${photos.length} slika) dostupna u sekciji Vode & Kupovi.`
      );
    }

    const body = lines.join('\n').slice(0, 1200);
    const firstGalleryPhoto = photos[0]?.photoDataUrl;
    const candidatePhoto =
      firstGalleryPhoto && firstGalleryPhoto.length <= 240000
        ? firstGalleryPhoto
        : comp.photoDataUrl && comp.photoDataUrl.length <= 240000
          ? comp.photoDataUrl
          : undefined;

    const postId = await handleCreateForumPost({
      room: 'takmicenja_diskusija',
      title,
      body,
      countryCode: comp.countryCode || 'RS',
      riverName: comp.waterName,
      photoDataUrl: candidatePhoto,
    });

    await handleSaveCompetitionOfficialReport(comp.id, {
      ...report,
      photoCount: Math.min(10, Math.max(report.photoCount || 0, photos.length)),
      forumPostId: postId,
    });

    return postId;
  };

  const handleLoadForumReplies = useCallback((postId: string) => {
    if (!postId || forumReplyUnsubsRef.current[postId]) return;
    const repliesQuery = query(
      collection(db, 'forum_posts', postId, 'replies'),
      where('postId', '==', postId)
    );
    const unsub = onSnapshot(
      repliesQuery,
      (snapshot) => {
        const items: ForumReply[] = snapshot.docs.map((d) => {
          const data = d.data();
          const createdTs = data.createdAt?.toDate ? (data.createdAt.toDate() as Date) : null;
          return {
            id: d.id,
            postId: String(data.postId || postId),
            authorId: String(data.authorId || ''),
            authorName: String(data.authorName || 'Ribolovac'),
            body: String(data.body || ''),
            createdAtIso: createdTs ? createdTs.toISOString() : undefined,
          };
        });
        items.sort((a, b) => (a.createdAtIso || '').localeCompare(b.createdAtIso || ''));
        setForumRepliesByPost((prev) => ({ ...prev, [postId]: items }));
      },
      () => {
        // Ignore transient reply read error
      }
    );
    forumReplyUnsubsRef.current[postId] = unsub;
  }, []);

  const handleAddForumReply = async (post: ForumPost, rawBody: string) => {
    if (!user) {
      setIsAuthModalOpen(true);
      throw new Error('Prijavi se na nalog da bi odgovorio.');
    }
    const canWritePublic = Boolean(
      user.emailVerified || user.providerData.some((p) => p.providerId === 'facebook.com')
    );
    if (!canWritePublic) {
      throw new Error('Potvrdi email adresu ili se prijavi putem Google/Facebook naloga.');
    }
    if (myMuteUntilIso && !isAdmin) {
      throw new Error(
        'Nalog ti je privremeno pauziran 24h zbog 3 uzastopna kršenja pravila foruma.'
      );
    }
    const body = rawBody.trim().slice(0, 600);
    await handleModerateTextWithAi(post.room, body);

    const replyId = makeSafeId('frep');
    try {
      await setDoc(doc(db, 'forum_posts', post.id, 'replies', replyId), {
        postId: post.id,
        authorId: user.uid,
        authorName: (user.displayName || 'Ribolovac').slice(0, 80),
        body,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      await updateDoc(doc(db, 'forum_posts', post.id), {
        replyCount: increment(1),
        updatedAt: serverTimestamp(),
      });
      handleLoadForumReplies(post.id);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `forum_posts/${post.id}/replies/${replyId}`);
      throw error;
    }
  };

  const handleDeleteForumPost = async (postId: string) => {
    if (!user) return;
    try {
      await deleteDoc(doc(db, 'forum_posts', postId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `forum_posts/${postId}`);
    }
  };

  const handleDeleteForumReply = async (postId: string, replyId: string) => {
    if (!user) return;
    try {
      await deleteDoc(doc(db, 'forum_posts', postId, 'replies', replyId));
      const parent = forumPosts.find((p) => p.id === postId);
      if (parent && parent.replyCount > 0) {
        await updateDoc(doc(db, 'forum_posts', postId), {
          replyCount: increment(-1),
          updatedAt: serverTimestamp(),
        });
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `forum_posts/${postId}/replies/${replyId}`);
    }
  };

  const handleAdminUpdateForumPost = async (
    postId: string,
    patch: { adminStatus?: ForumAdminStatus; adminReply?: string; isLocked?: boolean }
  ) => {
    if (!user || !isAdmin) return;
    const updatePayload: Record<string, unknown> = {
      updatedAt: serverTimestamp(),
    };
    if (patch.adminStatus) {
      updatePayload.adminStatus = patch.adminStatus;
    }
    if (typeof patch.adminReply === 'string' && patch.adminReply.trim()) {
      updatePayload.adminReply = patch.adminReply.trim().slice(0, 600);
      updatePayload.adminRepliedAt = serverTimestamp();
    }
    if (typeof patch.isLocked === 'boolean') {
      updatePayload.isLocked = patch.isLocked;
    }
    try {
      await updateDoc(doc(db, 'forum_posts', postId), updatePayload);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `forum_posts/${postId}`);
      throw error;
    }
  };

  const handleDeleteAiModerationLog = async (logId: string) => {
    if (!user || !isAdmin) return;
    try {
      await deleteDoc(doc(db, 'ai_moderation_logs', logId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `ai_moderation_logs/${logId}`);
    }
  };

  const handleAskAiAssistant = async (
    section: AiAssistantSection,
    question: string,
    contextSummary: string
  ): Promise<{ answer: string; remaining: number; limit: number }> => {
    if (!user) {
      setIsAuthModalOpen(true);
      throw new Error('Prijavi se na nalog da bi koristio AI pomoćnika.');
    }
    const token = await user.getIdToken();
    const res = await fetch('/api/ai/assistant', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ section, question, contextSummary }),
    });
    const data = (await res.json().catch(() => ({}))) as {
      answer?: string;
      remaining?: number;
      limit?: number;
      error?: string;
    };
    if (!res.ok || !data.answer) {
      throw new Error(data.error || 'AI pomoćnik trenutno nije dostupan. Pokušaj ponovo.');
    }
    return {
      answer: data.answer,
      remaining: typeof data.remaining === 'number' ? data.remaining : 0,
      limit: typeof data.limit === 'number' ? data.limit : 20,
    };
  };

  const displayedLeagues = useMemo(() => {
    const map = new Map<string, CompetitionLeague>();
    for (const l of localLeagues) map.set(l.id, l);
    for (const l of cloudLeagues) map.set(l.id, l);
    return Array.from(map.values());
  }, [cloudLeagues, localLeagues]);

  const displayedNationalFederations = useMemo(() => {
    const map = new Map<string, NationalFederation>();
    for (const f of cloudNationalFederations) map.set(f.id, f);
    for (const f of myNationalFederations) map.set(f.id, f);
    for (const f of adminNationalFederations) map.set(f.id, f);
    return Array.from(map.values());
  }, [cloudNationalFederations, myNationalFederations, adminNationalFederations]);

  const displayedCommercialOrganizers = useMemo(() => {
    const map = new Map<string, CommercialOrganizerProfile>();
    for (const o of cloudCommercialOrganizers) map.set(o.id, o);
    for (const o of myCommercialOrganizers) map.set(o.id, o);
    for (const o of adminCommercialOrganizers) map.set(o.id, o);
    return Array.from(map.values());
  }, [cloudCommercialOrganizers, myCommercialOrganizers, adminCommercialOrganizers]);

  const pendingModerationCount = useMemo(() => {
    if (!isAdmin) return 0;
    const pendingAssocs = associations.filter((a) => a.approvalStatus === 'pending').length;
    const pendingFeds = adminNationalFederations.filter(
      (f) => (f.approvalStatus || 'pending') === 'pending'
    ).length;
    const pendingOrgs = adminCommercialOrganizers.filter(
      (o) => (o.approvalStatus || 'pending') === 'pending'
    ).length;
    const pendingShops = adminCloudShops.filter(
      (s) => (s.adApprovalStatus || 'pending') === 'pending'
    ).length;
    const pendingComps = adminCloudCompetitions.filter(
      (comp) => (comp.approvalStatus || 'pending') === 'pending'
    ).length;
    const pendingWardens = adminWardenProfiles.filter(
      (w) => (w.approvalStatus || 'pending') === 'pending'
    ).length;
    const openAdReports = adminClassifiedReports.filter((r) => r.status === 'open').length;
    const openShopReports = adminShopReports.filter((r) => r.status === 'open').length;
    const openCompReports = adminCompetitionReports.filter((r) => r.status === 'open').length;
    return (
      pendingAssocs +
      pendingFeds +
      pendingOrgs +
      pendingShops +
      pendingComps +
      pendingWardens +
      openAdReports +
      openShopReports +
      openCompReports
    );
  }, [
    isAdmin,
    associations,
    adminNationalFederations,
    adminCommercialOrganizers,
    adminCloudShops,
    adminCloudCompetitions,
    adminWardenProfiles,
    adminClassifiedReports,
    adminShopReports,
    adminCompetitionReports,
  ]);

  const combinedClassifiedMessagesByAd = useMemo(
    () => ({
      ...localClassifiedMessagesByAd,
      ...cloudClassifiedMessagesByAd,
    }),
    [localClassifiedMessagesByAd, cloudClassifiedMessagesByAd]
  );

  const combinedShopMessagesByShop = useMemo(
    () => ({
      ...localShopMessagesByShop,
      ...cloudShopMessagesByShop,
    }),
    [localShopMessagesByShop, cloudShopMessagesByShop]
  );

  const combinedWardenMessagesByWarden = useMemo(
    () => ({
      ...localWardenMessagesByWarden,
      ...cloudWardenMessagesByWarden,
    }),
    [localWardenMessagesByWarden, cloudWardenMessagesByWarden]
  );

  const activeUserCoords = useMemo(
    () =>
      customCoords
        ? { lat: customCoords.lat, lng: customCoords.lng }
        : { lat: activeStation.lat, lng: activeStation.lng },
    [customCoords, activeStation.lat, activeStation.lng]
  );

  const defaultWeatherSummary = weather
    ? `${Math.round(weather.tempC)}°C · ${Math.round(weather.pressureHpa)} hPa · ${t.rivers.waterLabel} ${activeStation.waterTempC.toFixed(1)}°C · ${moon.phaseName}`
    : `${t.rivers.waterLabel} ${activeStation.waterTempC.toFixed(1)}°C · ${moon.phaseName}`;

  const pb = getPhaseBText(lang);
  const activeRegionLabel = customCoords
    ? customCoords.label
    : `${activeStation.station} (${activeStation.river})`;
  const weatherAlertsEval = useMemo(
    () => evaluateWeatherAlerts(weather, lang, activeRegionLabel),
    [weather, lang, activeRegionLabel]
  );
  const regionalWaterAlertEval = useMemo(
    () =>
      evaluateRegionalWaterAlerts(
        activeStation,
        stations,
        customCoords ? { lat: customCoords.lat, lng: customCoords.lng } : null,
        60
      ),
    [activeStation, stations, customCoords]
  );
  const waterAlertEval = regionalWaterAlertEval.level;

  // Phase C: Auto-open direct PWA install guide when launched from QR code (?install=1)
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get('install') === '1') {
        setIsMobileModalOpen(true);
      }
    } catch {
      // ignore invalid URL search
    }
  }, []);

  // Phase C/E: Organizations the current user is authorized to manage (for Organization Books & Forum official posting)
  const manageableOrgOptions = useMemo<ManageableOrgOption[]>(() => {
    if (!user) return [];
    const uid = user.uid;
    const out: ManageableOrgOption[] = [];
    associations.forEach((a) => {
      if (a.approvalStatus !== 'approved') return;
      const delegates = (a.delegates || []).map((d) => ({
        uid: d.uid,
        displayName: d.displayName,
      }));
      const isDel = delegates.some((d) => d.uid === uid);
      if (a.ownerId === uid || isDel || isAdmin) {
        out.push({
          orgId: a.id,
          orgKind: 'association',
          orgName: a.name,
          orgOwnerId: a.ownerId,
          allowedUids: Array.from(new Set([a.ownerId, ...delegates.map((d) => d.uid)])).slice(0, 15),
          userRole: a.ownerId === uid ? 'predsednik' : isDel ? 'zamenik' : 'admin',
          delegates,
        });
      }
    });
    displayedNationalFederations.forEach((f) => {
      if (f.approvalStatus !== 'approved') return;
      const delegates = (f.delegates || []).map((d) => ({
        uid: d.uid,
        displayName: d.displayName,
      }));
      const isDel = delegates.some((d) => d.uid === uid);
      if (f.ownerId === uid || isDel || isAdmin) {
        out.push({
          orgId: f.id,
          orgKind: 'federation',
          orgName: f.acronym ? `${f.name} (${f.acronym})` : f.name,
          orgOwnerId: f.ownerId,
          allowedUids: Array.from(new Set([f.ownerId, ...delegates.map((d) => d.uid)])).slice(0, 15),
          userRole: f.ownerId === uid ? 'predsednik' : isDel ? 'zamenik' : 'admin',
          delegates,
        });
      }
    });
    displayedCommercialOrganizers.forEach((c) => {
      if (c.approvalStatus !== 'approved') return;
      const delegates = (c.delegates || []).map((d) => ({
        uid: d.uid,
        displayName: d.displayName,
      }));
      const isDel = delegates.some((d) => d.uid === uid);
      if (c.ownerId === uid || isDel || isAdmin) {
        out.push({
          orgId: c.id,
          orgKind: 'commercial',
          orgName: c.organizationName,
          orgOwnerId: c.ownerId,
          allowedUids: Array.from(new Set([c.ownerId, ...delegates.map((d) => d.uid)])).slice(0, 15),
          userRole: c.ownerId === uid ? 'predsednik' : isDel ? 'zamenik' : 'admin',
          delegates,
        });
      }
    });
    if (myWardenProfile && myWardenProfile.approvalStatus === 'approved') {
      const delegates = (myWardenProfile.delegates || []).map((d) => ({
        uid: d.uid,
        displayName: d.displayName,
      }));
      const ownerUid = myWardenProfile.ownerId || uid;
      out.push({
        orgId: ownerUid,
        orgKind: 'warden',
        orgName: myWardenProfile.serviceOrAssocName || myWardenProfile.fullName,
        orgOwnerId: ownerUid,
        allowedUids: Array.from(new Set([ownerUid, ...delegates.map((d) => d.uid)])).slice(0, 15),
        userRole: ownerUid === uid ? 'predsednik' : 'zamenik',
        delegates,
      });
    }
    delegatedWardenProfiles.forEach((wp) => {
      if (wp.approvalStatus !== 'approved') return;
      const ownerUid = wp.ownerId || wp.id;
      if (out.some((o) => o.orgKind === 'warden' && o.orgId === ownerUid)) return;
      const delegates = (wp.delegates || []).map((d) => ({
        uid: d.uid,
        displayName: d.displayName,
      }));
      out.push({
        orgId: ownerUid,
        orgKind: 'warden',
        orgName: wp.serviceOrAssocName || wp.fullName,
        orgOwnerId: ownerUid,
        allowedUids: Array.from(new Set([ownerUid, ...delegates.map((d) => d.uid)])).slice(0, 15),
        userRole: 'zamenik',
        delegates,
      });
    });
    return out;
  }, [
    user,
    isAdmin,
    associations,
    displayedNationalFederations,
    displayedCommercialOrganizers,
    myWardenProfile,
    delegatedWardenProfiles,
  ]);

  const forumPostingOrgs = useMemo<ForumPostingOrgOption[]>(() => {
    return manageableOrgOptions
      .filter((o) => o.orgKind === 'association' || o.orgKind === 'federation' || o.orgKind === 'warden')
      .map((o) => ({
        id: o.orgId,
        name: o.orgName,
        kind: o.orgKind as 'association' | 'federation' | 'warden',
      }));
  }, [manageableOrgOptions]);

  const userAssocIds = useMemo(() => {
    const ids = new Set<string>(memberships.map((m) => m.assocId));
    if (user) {
      associations.forEach((a) => {
        if (a.ownerId === user.uid || (a.delegates || []).some((d) => d.uid === user.uid)) {
          ids.add(a.id);
        }
      });
    }
    return Array.from(ids);
  }, [memberships, associations, user]);

  // Phase C/E: Subscribe to private org_book_records ONLY for authorized org presidents, deputies, and admin
  useEffect(() => {
    if (!user || (manageableOrgOptions.length === 0 && !isAdmin)) {
      setOrgBookRecords([]);
      return;
    }

    const mapDoc = (d: { id: string; data: () => Record<string, any> }): OrgBookRecord => {
      const data = d.data();
      const createdTs = data.createdAt?.toDate ? (data.createdAt.toDate() as Date) : null;
      const updatedTs = data.updatedAt?.toDate ? (data.updatedAt.toDate() as Date) : null;
      const recType =
        data.recordType === 'sponsor_donor' ||
        data.recordType === 'report' ||
        data.recordType === 'vault_key' ||
        data.recordType === 'audit_log'
          ? data.recordType
          : 'ledger';
      const parseRole = (v: unknown): OrgBookRecord['createdByRole'] =>
        v === 'predsednik' || v === 'zamenik' || v === 'admin' ? v : undefined;
      return {
        id: d.id,
        orgId: String(data.orgId || ''),
        orgKind:
          data.orgKind === 'federation' ||
          data.orgKind === 'commercial' ||
          data.orgKind === 'warden'
            ? data.orgKind
            : 'association',
        orgName: String(data.orgName || ''),
        ownerId: String(data.ownerId || ''),
        recordType: recType,
        direction:
          data.direction === 'income' || data.direction === 'expense'
            ? data.direction
            : undefined,
        category: data.category ? (String(data.category) as OrgBookRecord['category']) : undefined,
        title: String(data.title || ''),
        amount: typeof data.amount === 'number' ? data.amount : undefined,
        currency: data.currency === 'EUR' ? 'EUR' : data.currency === 'RSD' ? 'RSD' : undefined,
        entryDate: String(data.entryDate || ''),
        counterparty: data.counterparty ? String(data.counterparty) : undefined,
        contactInfo: data.contactInfo ? String(data.contactInfo) : undefined,
        notes: data.notes ? String(data.notes) : undefined,
        reportBody: data.reportBody ? String(data.reportBody) : undefined,
        sourceRef: data.sourceRef ? String(data.sourceRef) : undefined,
        createdByName: data.createdByName ? String(data.createdByName) : undefined,
        createdByRole: parseRole(data.createdByRole),
        updatedByName: data.updatedByName ? String(data.updatedByName) : undefined,
        updatedByRole: parseRole(data.updatedByRole),
        auditTrail: data.auditTrail ? String(data.auditTrail) : undefined,
        allowedUids: Array.isArray(data.allowedUids)
          ? data.allowedUids.map((u: unknown) => String(u))
          : undefined,
        createdAtIso: createdTs ? createdTs.toISOString() : undefined,
        updatedAtIso: updatedTs ? updatedTs.toISOString() : undefined,
      };
    };

    if (isAdmin) {
      const qAdmin = query(collection(db, 'org_book_records'));
      const unsub = onSnapshot(
        qAdmin,
        (snapshot) => {
          const items = snapshot.docs.map(mapDoc);
          items.sort((a, b) => (b.entryDate || '').localeCompare(a.entryDate || ''));
          setOrgBookRecords(items);
        },
        (error) => handleFirestoreError(error, OperationType.LIST, 'org_book_records')
      );
      return () => unsub();
    }

    // For President & Authorized Deputies: combine shared `allowedUids` query + legacy `ownerId` query
    let sharedItems: OrgBookRecord[] = [];
    let ownItems: OrgBookRecord[] = [];
    const publishMerged = () => {
      const byId = new Map<string, OrgBookRecord>();
      ownItems.forEach((item) => byId.set(item.id, item));
      sharedItems.forEach((item) => byId.set(item.id, item));
      const merged = Array.from(byId.values());
      merged.sort((a, b) => (b.entryDate || '').localeCompare(a.entryDate || ''));
      setOrgBookRecords(merged);
    };

    const qShared = query(
      collection(db, 'org_book_records'),
      where('allowedUids', 'array-contains', user.uid)
    );
    const qOwn = query(collection(db, 'org_book_records'), where('ownerId', '==', user.uid));

    const unsubShared = onSnapshot(
      qShared,
      (snapshot) => {
        sharedItems = snapshot.docs.map(mapDoc);
        publishMerged();
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'org_book_records')
    );
    const unsubOwn = onSnapshot(
      qOwn,
      (snapshot) => {
        ownItems = snapshot.docs.map(mapDoc);
        publishMerged();
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'org_book_records')
    );
    return () => {
      unsubShared();
      unsubOwn();
    };
  }, [user, isAdmin, manageableOrgOptions.length]);

  // 7 Primary Navigation Sections (ordered per Phase B spec: Prognoza, Mape, Dnevnik, Vode & Kupovi, Organizacije, Oglasi, Oglasi firmi)
  const navItems: { id: ActiveTab; label: string; icon: React.ReactNode }[] = [
    { id: 'prognoza', label: t.nav.prognoza, icon: <Compass className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" /> },
    { id: 'mape', label: t.nav.mape, icon: <MapIcon className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" /> },
    { id: 'dnevnik', label: t.nav.dnevnik, icon: <Fish className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" /> },
    { id: 'takmicenja', label: lang === 'sr' ? 'Vode & Kupovi' : m.nav.takmicenja, icon: <Trophy className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" /> },
    { id: 'udruzenje', label: c.navTabs.udruzenje, icon: <Users className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" /> },
    { id: 'oglasi', label: m.nav.oglasi, icon: <Tag className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" /> },
    { id: 'firme', label: m.nav.firme, icon: <Store className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" /> },
  ];

  const isNavItemActive = (itemId: ActiveTab): boolean => {
    if (itemId === 'prognoza') return activeTab === 'prognoza' || activeTab === 'vodostaj';
    if (itemId === 'udruzenje') {
      return activeTab === 'udruzenje' || activeTab === 'ribocuvari';
    }
    if (itemId === 'dnevnik') {
      return activeTab === 'dnevnik' || activeTab === 'dozvola' || activeTab === 'forum';
    }
    return activeTab === itemId;
  };

  const aiSectionMeta = useMemo((): {
    section: AiAssistantSection;
    title: string;
    contextSummary: string;
  } => {
    const stationCtx = `Aktivna stanica: ${activeStation.river} (${activeStation.station}), država: ${activeAdCountryCode}`;
    switch (activeTab) {
      case 'prognoza':
      case 'vodostaj':
        return {
          section: 'pocetna',
          title: 'Početna · Prognoza i vodostaj',
          contextSummary: `${stationCtx}, vodostaj ${activeStation.waterLevelCm} cm (${activeStation.trend}).`,
        };
      case 'mape':
        return {
          section: 'mape',
          title: 'Mapa, sonar i zabrane',
          contextSummary: `${stationCtx}, sačuvanih tačaka: ${displayedSpots.length}.`,
        };
      case 'udruzenje':
        return {
          section: 'udruzenja',
          title: 'Udruženja, savezi i registracije',
          contextSummary: `Registrovanih udruženja: ${associations.length}, saveza: ${displayedNationalFederations.length}, komercijalnih organizatora: ${displayedCommercialOrganizers.length}.`,
        };
      case 'ribocuvari':
        return {
          section: 'ribocuvari',
          title: 'Ribočuvari i prijave krivolova',
          contextSummary: `${stationCtx}, odobrenih ribočuvara u imeniku: ${wardenDirectory.length}.`,
        };
      case 'takmicenja':
        return {
          section: 'takmicenja',
          title: 'Vode & Kupovi (sva takmičenja)',
          contextSummary: `Aktivnih takmičenja: ${displayedCompetitions.length}, privrednih voda: ${displayedWaters.length}.`,
        };
      case 'firme':
        return {
          section: 'firme',
          title: 'Oglasi firmi i prodavnica',
          contextSummary: `Država: ${activeAdCountryCode}, aktivnih prodavnica: ${displayedCustomShops.length}.`,
        };
      case 'oglasi':
        return {
          section: 'oglasi',
          title: 'Mali oglasi opreme',
          contextSummary: `Država: ${activeAdCountryCode}, aktivnih malih oglasa: ${displayedClassifieds.length}.`,
        };
      case 'dozvola':
        return {
          section: 'dozvola',
          title: 'Ribolovačka dozvola i troškovi',
          contextSummary: `Evidentiranih dozvola: ${displayedLicenses.length}.`,
        };
      case 'forum':
        return {
          section: 'forum',
          title: 'Forum, izveštaji sa voda i chat',
          contextSummary: `Aktivnih objava na forumu: ${forumPosts.length}.`,
        };
      case 'dnevnik':
      default:
        return {
          section: 'dnevnik',
          title: 'Dnevnik ulova i prihranjivanja',
          contextSummary: `${stationCtx}, ulova u dnevniku: ${displayedCatches.length}.`,
        };
    }
  }, [
    activeTab,
    activeStation,
    activeAdCountryCode,
    displayedSpots.length,
    associations.length,
    displayedNationalFederations.length,
    displayedCommercialOrganizers.length,
    wardenDirectory.length,
    displayedCompetitions.length,
    displayedWaters.length,
    displayedCustomShops.length,
    displayedClassifieds.length,
    displayedLicenses.length,
    forumPosts.length,
    displayedCatches.length,
  ]);

  const fieldModeShortLabel =
    lang === 'sr'
      ? 'Na vodi'
      : lang === 'de'
        ? 'Am Wasser'
        : lang === 'sk'
          ? 'Na vode'
          : lang === 'hu'
            ? 'Vízpart'
            : lang === 'fr'
              ? 'Terrain'
              : lang === 'es'
                ? 'En agua'
                : lang === 'it'
                  ? 'In pesca'
                  : 'Field';

  const offlinePendingCount = !user ? localCatches.length + localSpots.length : 0;

  return (
    <div className="night-scope min-h-screen bg-[#F7F8F5] text-[#141E19] pb-40 lg:pb-24">
      {/* Top Bar Contract: 3 zones */}
      <header className="sticky top-0 z-30 border-b border-[#DDE3DA] bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 lg:gap-4 px-3 sm:px-6">
          <button
            type="button"
            onClick={() => setActiveTab('prognoza')}
            className="flex items-center gap-2.5 text-left shrink-0"
          >
            <img
              src="/src/assets/images/ribolovacki_duh_logo_1794861711636.jpg"
              alt={t.appName}
              referrerPolicy="no-referrer"
              className="h-9 w-9 rounded-xl object-cover border border-[#DDE3DA] shadow-xs"
            />
            <span className="font-display text-sm sm:text-base font-bold tracking-tight text-[#134E3A] whitespace-nowrap">
              {t.appName}
            </span>
          </button>

          <nav className="hidden lg:flex items-center gap-0.5 xl:gap-1 text-[12px] xl:text-[13px] font-medium text-[#47554E]">
            {navItems.map((item) => {
              const isCurrent = isNavItemActive(item.id);
              const isDiary = item.id === 'dnevnik';
              const isFirmAds = item.id === 'firme';
              const isClassifieds = item.id === 'oglasi';
              const isCompetitions = item.id === 'takmicenja';
              return (
                <React.Fragment key={item.id}>
                  <button
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    className={`inline-flex items-center gap-1 rounded-xl px-2 xl:px-2.5 py-2 transition-colors whitespace-nowrap shrink-0 ${
                      isCurrent
                        ? isFirmAds
                          ? 'bg-[#B45309] font-bold text-white shadow-xs'
                          : 'bg-[#134E3A] font-bold text-white shadow-xs'
                        : isFirmAds
                          ? 'border border-[#B45309]/40 bg-[#FEF3C7]/70 font-semibold text-[#92400E] hover:bg-[#FEF3C7]'
                          : isClassifieds
                            ? 'border border-[#0F766E]/30 bg-[#CCFBF1]/50 font-semibold text-[#115E59] hover:bg-[#CCFBF1]/80'
                            : isDiary
                              ? 'border border-[#134E3A]/30 bg-[#EEF2EC] font-semibold text-[#134E3A] hover:bg-[#DDE7E0]'
                              : 'hover:bg-[#F7F8F5] hover:text-[#141E19]'
                    }`}
                  >
                    {isCompetitions && <Trophy className="h-3.5 w-3.5" aria-hidden="true" />}
                    {isFirmAds && <Store className="h-3.5 w-3.5" aria-hidden="true" />}
                    {isClassifieds && <Tag className="h-3.5 w-3.5" aria-hidden="true" />}
                    {isDiary && <Fish className="h-3.5 w-3.5" aria-hidden="true" />}
                    {item.label}
                  </button>
                  {isDiary && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingCatch(null);
                        setIsAddCatchOpen(true);
                      }}
                      className="inline-flex items-center gap-1 rounded-xl bg-[#D97706] px-2.5 xl:px-3 py-2 font-bold text-white shadow-xs transition-colors hover:bg-[#B45309] whitespace-nowrap shrink-0"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      {t.nav.newCatch}
                    </button>
                  )}
                </React.Fragment>
              );
            })}
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">

            <button
              type="button"
              onClick={() => setIsMobileModalOpen(true)}
              title={m.nav.mobileAppTooltip}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-2.5 py-1.5 text-xs font-semibold text-[#134E3A] hover:bg-[#EEF2EC] whitespace-nowrap shrink-0"
            >
              <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden xl:inline">{m.nav.mobileAppBtn}</span>
            </button>

            <PWAInstallButton />

            {isAdmin && (
              <button
                type="button"
                onClick={() => setIsAdminModalOpen(true)}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#B45309] px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-[#92400E] whitespace-nowrap shrink-0"
              >
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{m.nav.adminBtn}</span>
                {pendingModerationCount > 0 && (
                  <span className="rounded-md bg-white px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#92400E]">
                    {pendingModerationCount}
                  </span>
                )}
              </button>
            )}

            <select
              aria-label={t.nav.languageLabel}
              title={t.nav.languageLabel}
              value={lang}
              onChange={(e) => handleChangeLanguage(e.target.value as LanguageCode)}
              className="min-h-[38px] rounded-xl border border-[#DDE3DA] bg-white px-2 py-1.5 text-xs font-semibold text-[#141E19] hover:bg-[#F7F8F5] shrink-0 cursor-pointer"
            >
              {LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.shortLabel}
                </option>
              ))}
            </select>

            {user ? (
              <button
                type="button"
                onClick={handleSignOut}
                title={`${t.nav.accountSyncedTitle} ${user.email || user.displayName}`}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#DDE3DA] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#141E19] hover:bg-[#F7F8F5] whitespace-nowrap shrink-0"
              >
                <LogOut className="h-3.5 w-3.5 text-[#134E3A]" aria-hidden="true" />
                <span className="hidden sm:inline">
                  {(user.displayName || '').split(' ')[0]} ·
                </span>
                {t.nav.signOut}
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSignIn}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#DDE3DA] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#141E19] hover:bg-[#F7F8F5] whitespace-nowrap shrink-0"
              >
                <LogIn className="h-3.5 w-3.5 text-[#134E3A]" aria-hidden="true" />
                {t.nav.signIn}
              </button>
            )}
          </div>
        </div>
      </header>

      <SosRadiusBanner
        alerts={sosAlerts}
        userCoords={activeUserCoords}
        currentUserId={user?.uid}
        isAdmin={isAdmin}
        onResolveSos={handleResolveSos}
      />

      {/* Main Content */}
      <main className="mx-auto max-w-6xl px-4 py-5 sm:px-6 sm:py-7">
        {authNotice && (
          <div className="mb-5 flex items-center justify-between gap-3 rounded-2xl border border-[#134E3A]/30 bg-[#EEF2EC] px-4 py-3 text-xs font-medium text-[#141E19]">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#134E3A]" aria-hidden="true" />
              <span>{authNotice}</span>
            </div>
            <button
              type="button"
              onClick={() => setAuthNotice(null)}
              className="text-xs font-semibold text-[#134E3A] underline shrink-0"
            >
              {t.auth.ok}
            </button>
          </div>
        )}

        {/* SECTION 1: PROGNOZA — 5 SUB-TABS WITH DYNAMIC ALERT COLORING */}
        {(activeTab === 'prognoza' || activeTab === 'vodostaj') && (() => {
          const effectiveSubTab: PrognozaSubTab =
            activeTab === 'vodostaj' ? 'vodostaj' : prognozaSubTab;
          const selectPrognozaSub = (sub: PrognozaSubTab) => {
            setPrognozaSubTab(sub);
            if (activeTab !== 'prognoza') setActiveTab('prognoza');
          };

          const weatherBtnClasses =
            effectiveSubTab === 'vreme'
              ? weatherAlertsEval.severity === 'red'
                ? 'bg-[#DC2626] text-white shadow-xs'
                : weatherAlertsEval.severity === 'orange'
                  ? 'bg-[#EA580C] text-white shadow-xs'
                  : weatherAlertsEval.severity === 'yellow'
                    ? 'bg-[#D97706] text-white shadow-xs'
                    : 'bg-[#134E3A] text-white'
              : weatherAlertsEval.severity === 'red'
                ? 'bg-[#FEE2E2] text-[#991B1B] border border-[#FCA5A5] hover:bg-[#FECACA]'
                : weatherAlertsEval.severity === 'orange'
                  ? 'bg-[#FFEDD5] text-[#9A3412] border border-[#FDBA74] hover:bg-[#FED7AA]'
                  : weatherAlertsEval.severity === 'yellow'
                    ? 'bg-[#FEF3C7] text-[#92400E] border border-[#FCD34D] hover:bg-[#FDE68A]'
                    : 'text-[#47554E] hover:bg-[#F7F8F5]';

          const waterBtnClasses =
            effectiveSubTab === 'vodostaj'
              ? waterAlertEval === 'red'
                ? 'bg-[#DC2626] text-white shadow-xs'
                : waterAlertEval === 'yellow'
                  ? 'bg-[#D97706] text-white shadow-xs'
                  : 'bg-[#134E3A] text-white'
              : waterAlertEval === 'red'
                ? 'bg-[#FEE2E2] text-[#991B1B] border border-[#FCA5A5] hover:bg-[#FECACA]'
                : waterAlertEval === 'yellow'
                  ? 'bg-[#FEF3C7] text-[#92400E] border border-[#FCD34D] hover:bg-[#FDE68A]'
                  : 'text-[#47554E] hover:bg-[#F7F8F5]';

          return (
            <div className="space-y-5">
              <div className="inline-flex flex-wrap gap-1.5 rounded-2xl border border-[#DDE3DA] bg-white p-1.5">
                <button
                  type="button"
                  onClick={() => selectPrognozaSub('prognoza')}
                  className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-xl px-3.5 text-xs sm:text-sm font-semibold transition-colors ${
                    effectiveSubTab === 'prognoza'
                      ? 'bg-[#134E3A] text-white'
                      : 'text-[#47554E] hover:bg-[#F7F8F5]'
                  }`}
                >
                  <Compass className="h-4 w-4" aria-hidden="true" />
                  {pb.subTabForecastToday}
                </button>
                <button
                  type="button"
                  onClick={() => selectPrognozaSub('vreme')}
                  className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-xl px-3.5 text-xs sm:text-sm font-semibold transition-colors ${weatherBtnClasses}`}
                >
                  {weatherAlertsEval.severity !== 'none' ? (
                    <AlertTriangle className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <CloudLightning className="h-4 w-4" aria-hidden="true" />
                  )}
                  {pb.subTabWeather}
                </button>
                <button
                  type="button"
                  onClick={() => selectPrognozaSub('vodostaj')}
                  className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-xl px-3.5 text-xs sm:text-sm font-semibold transition-colors ${waterBtnClasses}`}
                >
                  {waterAlertEval !== 'none' ? (
                    <AlertTriangle className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Waves className="h-4 w-4" aria-hidden="true" />
                  )}
                  {pb.subTabWaterLevel}
                </button>
                <button
                  type="button"
                  onClick={() => selectPrognozaSub('mesec')}
                  className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-xl px-3.5 text-xs sm:text-sm font-semibold transition-colors ${
                    effectiveSubTab === 'mesec'
                      ? 'bg-[#134E3A] text-white'
                      : 'text-[#47554E] hover:bg-[#F7F8F5]'
                  }`}
                >
                  <Moon className="h-4 w-4" aria-hidden="true" />
                  {pb.subTabMoon}
                </button>
                <button
                  type="button"
                  onClick={() => selectPrognozaSub('sta_loviti')}
                  className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-xl px-3.5 text-xs sm:text-sm font-semibold transition-colors ${
                    effectiveSubTab === 'sta_loviti'
                      ? 'bg-[#134E3A] text-white'
                      : 'text-[#47554E] hover:bg-[#F7F8F5]'
                  }`}
                >
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  {pb.subTabWhatToFish}
                </button>
              </div>

              {effectiveSubTab === 'prognoza' && (
                <ConditionsView
                  station={activeStation}
                  stations={stations}
                  onSelectStation={handleSelectStation}
                  onPickManualCity={handlePickManualCity}
                  locationSourceMode={locationSourceMode}
                  activeCountryCode={activeAdCountryCode}
                  weather={weather}
                  weatherLoading={weatherLoading}
                  weatherError={weatherError}
                  onRefreshWeather={loadWeather}
                  onUseGps={handleUseGps}
                  gpsLoading={gpsLoading}
                  moon={moon}
                  recommendations={recommendations}
                  onOpenRiversTab={() => selectPrognozaSub('vodostaj')}
                  onOpenSubTab={selectPrognozaSub}
                  weatherAlertSeverity={weatherAlertsEval.severity}
                  topWeatherAlert={weatherAlertsEval.alerts[0] || null}
                  nightRedMode={nightRedMode}
                  onToggleNightRed={() => setNightRedMode((v) => !v)}
                  isSignedIn={!!user}
                  onBroadcastSos={handleBroadcastSos}
                  reports={displayedReports}
                  shops={visibleAllShops}
                  feedings={displayedFeedings}
                  notificationPrefs={notificationPrefs}
                  wardenReports={displayedWardenReports}
                  associationPosts={associationPosts}
                  forumPosts={forumPosts}
                  userAssocIds={userAssocIds}
                  onJumpToForumRoom={handleJumpToForumRoom}
                  onQuickPhotoCatch={handleQuickPhotoCatch}
                  sponsorBanners={sponsorBanners}
                  isAdmin={isAdmin}
                  onOpenAdmin={() => setIsAdminModalOpen(true)}
                  licenses={displayedLicenses}
                  favoriteSpecies={favoriteSpecies}
                  onOpenFieldMode={() => setIsFieldModeOpen(true)}
                  onOpenOnboarding={() => setIsOnboardingOpen(true)}
                  onboardingCompleted={onboardingCompleted}
                  currentUserId={user?.uid}
                  currentUserName={user?.displayName || 'Ribolovac'}
                  primaryAssocName={memberships[0]?.assocName}
                  onSignIn={handleSignIn}
                  onlineWaterEntries={onlineWaterEntries}
                  myWaterPresence={myWaterPresence}
                  onToggleWaterPresence={handleToggleWaterPresence}
                />
              )}

              {effectiveSubTab === 'vreme' && (
                <WeatherStormView
                  station={activeStation}
                  weather={weather}
                  weatherLoading={weatherLoading}
                  onRefreshWeather={loadWeather}
                  isGpsScoped={locationSourceMode === 'gps' || locationSourceMode === 'city'}
                />
              )}

              {effectiveSubTab === 'vodostaj' && (
                <RiversView
                  stations={stations}
                  activeStationId={activeStation.id}
                  onSelectStation={handleSelectStation}
                  onAddCustomStation={handleAddCustomStation}
                  onUpdateStationObservation={handleUpdateStationObservation}
                  weather={weather}
                  rhmzSourceLabel={rhmzSourceLabel}
                  rhmzLoading={rhmzLoading}
                  onRefreshRhmz={handleRefreshRhmz}
                  regionalWaterAlert={regionalWaterAlertEval}
                />
              )}

              {effectiveSubTab === 'mesec' && <MoonSolunarView todayMoon={moon} />}

              {effectiveSubTab === 'sta_loviti' && (
                <WhatToFish7dView station={activeStation} weather={weather} />
              )}
            </div>
          );
        })()}

        {/* SECTION 2: MAPA, SONAR & ZABRANE */}
        {activeTab === 'mape' && (
          <MapsView
            spots={displayedSpots}
            activeStation={activeStation}
            sharedIncomingSpot={sharedIncomingSpot}
            onClearSharedIncoming={() => {
              setSharedIncomingSpot(null);
              if (window.location.search) {
                window.history.replaceState({}, '', window.location.pathname);
              }
            }}
            onSaveSpot={handleSaveSpot}
            onUpdateSpot={handleUpdateSpot}
            onDeleteSpot={handleDeleteSpot}
            catches={displayedCatches}
            feedings={displayedFeedings}
            onLogFeeding={handleLogFeeding}
            customShops={visibleCustomShops}
            nearestShopResult={nearestShopResult}
            nearestShopsResult={nearestShopsResult}
            onComputeNearestAt={handleComputeNearestAt}
            focusedShopId={focusedShopId}
            competitions={displayedCompetitions}
            focusedCompetitionId={focusedCompetitionId}
            commercialWaters={displayedWaters}
            sponsorBanners={sponsorBanners}
            mapRamps={mapRamps}
            canManageRamps={Boolean(
              isAdmin ||
                myWardenProfile?.approvalStatus === 'approved' ||
                associations.some((a) => a.ownerId === user?.uid)
            )}
            onAddBoatRamp={handleSaveMapRamp}
            onDeleteBoatRamp={handleDeleteMapRamp}
            sonarTerrain={sonarTerrain}
            onSetSonarTerrain={setSonarTerrain}
            restrictedZones={restrictedZones}
            canManageRestrictedZones={Boolean(
              isAdmin || myWardenProfile?.approvalStatus === 'approved'
            )}
            onSaveRestrictedZone={handleSaveRestrictedZone}
            onDeleteRestrictedZone={handleDeleteRestrictedZone}
            poachingMapPins={poachingMapPins}
            poachingReports={poachingReports}
            canReviewPoaching={Boolean(isAdmin || myWardenProfile?.approvalStatus === 'approved')}
            isSignedIn={!!user}
            currentUserId={user?.uid}
            onSignIn={handleSignIn}
            onSubmitPoachingReport={handleSubmitPoachingReport}
            onMarkPoachingReviewed={handleMarkPoachingReviewed}
            onDeletePoachingReport={handleDeletePoachingReport}
            initialLowerTab={mapInitialLowerTab}
          />
        )}

        {/* SECTION 3: UDRUŽENJA, REGISTRACIONI CENTAR & RIBOČUVARI */}
        {(activeTab === 'udruzenje' || activeTab === 'ribocuvari') && (
          <div className="space-y-5">
            <div className="inline-flex flex-wrap gap-1.5 rounded-2xl border border-[#DDE3DA] bg-white p-1.5">
              <button
                type="button"
                onClick={() => setActiveTab('udruzenje')}
                className={`inline-flex min-h-[42px] items-center gap-2 rounded-xl px-4 text-xs sm:text-sm font-semibold transition-colors ${
                  activeTab === 'udruzenje'
                    ? 'bg-[#134E3A] text-white'
                    : 'text-[#47554E] hover:bg-[#F7F8F5]'
                }`}
              >
                <Users className="h-4 w-4" aria-hidden="true" />
                {lang === 'sr' ? 'Organizacije & Registracije' : m.nav.udruzenjaSubTab}
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('ribocuvari')}
                className={`inline-flex min-h-[42px] items-center gap-2 rounded-xl px-4 text-xs sm:text-sm font-semibold transition-colors ${
                  activeTab === 'ribocuvari'
                    ? 'bg-[#134E3A] text-white'
                    : 'text-[#47554E] hover:bg-[#F7F8F5]'
                }`}
              >
                <ShieldAlert className="h-4 w-4" aria-hidden="true" />
                {c.navTabs.ribocuvari}
              </button>
            </div>

            {activeTab === 'udruzenje' && (
              <AssociationsView
                activeRiver={activeStation.river}
                activeCountryCode={activeAdCountryCode}
                currentUserId={user?.uid}
                currentUserName={user?.displayName || 'Ribolovac'}
                isSignedIn={!!user}
                isAdmin={isAdmin}
                onSignIn={handleSignIn}
                notificationPrefs={notificationPrefs}
                onToggleNotificationPref={handleToggleNotificationPref}
                associations={associations}
                memberships={memberships}
                selectedAssocId={selectedAssocId}
                onSelectAssoc={setSelectedAssocId}
                associationPosts={associationPosts}
                adminJoinCode={adminJoinCode}
                pendingInvitationsCount={myPendingInvitationsCount}
                onOpenClubCompetitions={() => {
                  setCompetitionsSubTab('competitions');
                  setActiveTab('takmicenja');
                }}
                onCreateAssociation={handleCreateAssociation}
                nationalFederations={displayedNationalFederations}
                commercialOrganizers={displayedCommercialOrganizers}
                onCreateNationalFederation={handleCreateNationalFederation}
                onCreateCommercialOrganizer={handleCreateCommercialOrganizer}
                onJoinAssociation={handleJoinAssociation}
                onLeaveAssociation={handleLeaveAssociation}
                onPublishAssociationPost={handlePublishAssociationPost}
                onRsvpAssociationPost={handleRsvpAssociationPost}
                onPublishClubCompetition={(assoc) => {
                  setPreselectedClubForComp(assoc);
                  setCompetitionsSubTab('competitions');
                  setActiveTab('takmicenja');
                }}
                associationRoster={associationRoster}
                associationInvites={associationInvites}
                clubCompetitions={displayedCompetitions}
                registrationsByComp={displayedRegistrationsByComp}
                onSaveRosterEntry={handleSaveRosterEntry}
                onDeleteRosterEntry={handleDeleteRosterEntry}
                onGenerateInviteForMember={handleGenerateInviteForMember}
                onRevokeInvite={handleRevokeInvite}
                onRedeemAssociationInvite={handleRedeemAssociationInvite}
                assocMembers={assocMembers}
                onUpdateAssociationDelegates={handleUpdateAssociationDelegates}
                onUpdateFederationDelegates={handleUpdateFederationDelegates}
                onUpdateCommercialOrgDelegates={handleUpdateCommercialOrgDelegates}
                wardenProfile={myWardenProfile}
                wardenDirectory={wardenDirectory}
                onRegisterWardenProfile={handleRegisterWardenProfile}
                onUpdateWardenDelegates={handleUpdateWardenDelegates}
                initialRegTab={assocRegInitialTab}
                scrollToRegTrigger={assocRegScrollTrigger}
                onOpenWardens={() => {
                  setActiveTab('ribocuvari');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onOpenForum={() => setActiveTab('forum')}
                onOpenForumRoom={handleJumpToForumRoom}
                onRegisterOrgWarden={handleRegisterOrgWarden}
                onDeleteOrgWarden={handleDeleteOrgWarden}
                registrationCenterVisibility={appSettings.registrationCenterVisibility}
                manageableOrgs={manageableOrgOptions}
                orgBookRecords={orgBookRecords}
                onSaveOrgBookRecord={handleSaveOrgBookRecord}
                onUpdateOrgBookRecord={handleUpdateOrgBookRecord}
                onDeleteOrgBookRecord={handleDeleteOrgBookRecord}
                wardenPatrolLogs={wardenPatrolLogs}
              />
            )}

            {activeTab === 'ribocuvari' && (
              <WardensView
                activeRiver={activeStation.river}
                currentUserId={user?.uid}
                isSignedIn={!!user}
                isAdmin={isAdmin}
                onSignIn={handleSignIn}
                wardenProfile={myWardenProfile}
                wardenDirectory={wardenDirectory}
                associations={associations}
                memberships={memberships}
                onRegisterWardenProfile={handleRegisterWardenProfile}
                onOpenWardenRegistration={() => {
                  setAssocRegInitialTab('warden');
                  setAssocRegScrollTrigger((n) => n + 1);
                  setActiveTab('udruzenje');
                }}
                wardenReports={displayedWardenReports}
                muteWardenAlerts={notificationPrefs.muteWardenAlerts}
                onToggleMuteWardenAlerts={() => handleToggleNotificationPref('muteWardenAlerts')}
                onAddWardenReport={handleAddWardenReport}
                onDeleteWardenReport={handleDeleteWardenReport}
                messagesByWarden={combinedWardenMessagesByWarden}
                onSubscribeMessages={handleSubscribeWardenMessages}
                onSendMessage={handleSendWardenMessage}
                poachingReports={poachingReports}
                onSubmitPoachingReport={handleSubmitPoachingReport}
                onMarkPoachingReviewed={handleMarkPoachingReviewed}
                onDeletePoachingReport={handleDeletePoachingReport}
                wardenPatrolLogs={wardenPatrolLogs}
                onAddWardenPatrolLog={handleAddWardenPatrolLog}
                onDeleteWardenPatrolLog={handleDeleteWardenPatrolLog}
                delegatedWardenProfiles={delegatedWardenProfiles}
                selectedStatsWardenUid={activeStatsWardenUid}
                onSelectStatsWardenUid={setSelectedStatsWardenUid}
                onUpdateWardenDelegates={handleUpdateWardenDelegates}
                onGoToMapPoaching={() => {
                  setMapInitialLowerTab('poaching');
                  setActiveTab('mape');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            )}
          </div>
        )}

        {/* SECTION 4: VODE & KUPOVI (OBJEDINJENA SVA TAKMIČENJA + PRIVREDNE VODE) */}
        {activeTab === 'takmicenja' && (
          <CompetitionsAndWatersView
            mode="all"
            initialSubTab={competitionsSubTab}
            preselectedAssoc={preselectedClubForComp}
            onClearPreselectedAssoc={() => setPreselectedClubForComp(null)}
            activeCountryCode={activeAdCountryCode}
            waters={displayedWaters}
            competitions={displayedCompetitions}
            invitations={displayedCompInvitations}
            registrationsByComp={displayedRegistrationsByComp}
            memberships={memberships}
            associations={associations}
            nationalFederations={displayedNationalFederations}
            commercialOrganizers={displayedCommercialOrganizers}
            currentUserId={user?.uid}
            isSignedIn={!!user}
            isAdmin={isAdmin}
            onSignIn={handleSignIn}
            onOpenAdmin={() => setIsAdminModalOpen(true)}
            onOpenRegistrations={() => setActiveTab('udruzenje')}
            onCreateWater={handleCreateWater}
            onUpdateWater={handleUpdateWater}
            onToggleWaterActive={handleToggleWaterActive}
            onDeleteWater={handleDeleteWater}
            onCreateCompetition={handleCreateCompetition}
            onUpdateCompetition={handleUpdateCompetition}
            onToggleCompetitionActive={handleToggleCompetitionActive}
            onDeleteCompetition={handleDeleteCompetition}
            onSaveCompetitionResults={handleSaveCompetitionResults}
            onReportCompetition={handleReportCompetition}
            onShowCompetitionOnMap={handleShowCompetitionOnMap}
            onInviteAssociations={handleInviteAssociationsToCompetition}
            onRespondInvitation={handleRespondCompetitionInvitation}
            sponsorBanners={sponsorBanners}
            onRegisterTeam={handleRegisterTeam}
            onDeleteRegistration={handleDeleteRegistration}
            onLoadRegistrations={handleLoadRegistrations}
            leagues={displayedLeagues}
            onSavePegDraw={handleSaveCompetitionPegDraw}
            onCreateLeague={handleCreateLeague}
            onUpdateLeagueEntries={handleUpdateLeagueEntries}
            onDeleteLeague={handleDeleteLeague}
            commercialTeamRecords={commercialTeamRecords}
            onSaveCommercialTeamRecord={handleSaveCommercialTeamRecord}
            onDeleteCommercialTeamRecord={handleDeleteCommercialTeamRecord}
            reportPhotosByComp={reportPhotosByComp}
            onLoadCompetitionReportPhotos={handleLoadCompetitionReportPhotos}
            onSaveCompetitionOfficialReport={handleSaveCompetitionOfficialReport}
            onSaveCompetitionRefereeDraft={handleSaveCompetitionRefereeDraft}
            onUploadCompetitionReportPhoto={handleUploadCompetitionReportPhoto}
            onUpdateCompetitionReportPhotoCaption={handleUpdateCompetitionReportPhotoCaption}
            onDeleteCompetitionReportPhoto={handleDeleteCompetitionReportPhoto}
            onShareCompetitionReportToForum={handleShareCompetitionReportToForum}
            onOpenForum={() => setActiveTab('forum')}
            liveUpdatesByComp={liveUpdatesByComp}
            onLoadCompetitionLiveUpdates={handleLoadCompetitionLiveUpdates}
            onSetCompetitionLiveStatus={handleSetCompetitionLiveStatus}
            onUpdateCompetitionReferees={handleUpdateCompetitionReferees}
            onCreateCompetitionLiveUpdate={handleCreateCompetitionLiveUpdate}
            onDeleteCompetitionLiveUpdate={handleDeleteCompetitionLiveUpdate}
            onShareLiveUpdateToForum={handleShareLiveUpdateToForum}
          />
        )}

        {/* SECTION 4: OGLASI FIRMI */}
        {activeTab === 'firme' && (
          <ShopsView
            activeStation={activeStation}
            allShops={displayedAllShops}
            customShops={displayedCustomShops}
            nearestShopResult={nearestShopResult}
            nearestShopsResult={nearestShopsResult}
            muteShopOffers={notificationPrefs.muteShopOffers}
            onToggleMuteOffers={() => handleToggleNotificationPref('muteShopOffers')}
            onFindNearestShop={handleFindNearestShop}
            onShowShopOnMap={handleShowShopOnMap}
            onDismissNearestShop={() => setNearestShopsResult(null)}
            onSaveShop={handleSaveShop}
            onUpdateShopOffer={handleUpdateShopOffer}
            onToggleShopAllowMessages={handleToggleShopAllowMessages}
            onModerateShopAd={handleModerateShopAd}
            onDeleteShop={handleDeleteShop}
            onReportShop={handleReportShopAd}
            onRequestShopVipBanner={handleRequestShopVipBanner}
            onTrackVipClick={handleTrackVipBannerClick}
            currentUserId={user?.uid}
            isSignedIn={!!user}
            onSignIn={handleSignIn}
            messagesByShop={combinedShopMessagesByShop}
            onSubscribeMessages={handleSubscribeShopMessages}
            onSendMessage={handleSendShopMessage}
            sponsorBanners={sponsorBanners}
            isAdmin={isAdmin}
            onOpenAdmin={() => setIsAdminModalOpen(true)}
            activeCountryCode={activeAdCountryCode}
          />
        )}

        {/* SECTION 5: MALI OGLASI */}
        {activeTab === 'oglasi' && (
          <ClassifiedsView
            ads={displayedClassifieds}
            currentUserId={user?.uid}
            isSignedIn={!!user}
            isAdmin={isAdmin}
            activeCountryCode={activeAdCountryCode}
            messagesByAd={combinedClassifiedMessagesByAd}
            onSignIn={handleSignIn}
            onCreateAd={handleCreateClassified}
            onUpdateAd={handleUpdateClassified}
            onToggleAdActive={handleToggleClassifiedActive}
            onDeleteAd={handleDeleteClassified}
            onReportAd={handleReportClassifiedAd}
            onSubscribeMessages={handleSubscribeClassifiedMessages}
            onSendMessage={handleSendClassifiedMessage}
          />
        )}

        {/* SECTION 6: DNEVNIK, DOZVOLA & FORUM / CHAT */}
        {(activeTab === 'dnevnik' || activeTab === 'dozvola' || activeTab === 'forum') && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex flex-wrap gap-1.5 rounded-2xl border border-[#DDE3DA] bg-white p-1.5">
                <button
                  type="button"
                  onClick={() => setActiveTab('dnevnik')}
                  className={`inline-flex min-h-[42px] items-center gap-2 rounded-xl px-4 text-xs sm:text-sm font-semibold transition-colors ${
                    activeTab === 'dnevnik'
                      ? 'bg-[#134E3A] text-white'
                      : 'text-[#47554E] hover:bg-[#F7F8F5]'
                  }`}
                >
                  <Fish className="h-4 w-4" aria-hidden="true" />
                  {m.nav.dnevnikSubTab}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('dozvola')}
                  className={`inline-flex min-h-[42px] items-center gap-2 rounded-xl px-4 text-xs sm:text-sm font-semibold transition-colors ${
                    activeTab === 'dozvola'
                      ? 'bg-[#134E3A] text-white'
                      : 'text-[#47554E] hover:bg-[#F7F8F5]'
                  }`}
                >
                  <FileCheck2 className="h-4 w-4" aria-hidden="true" />
                  {m.nav.dozvolaSubTab}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('forum')}
                  className={`inline-flex min-h-[42px] items-center gap-2 rounded-xl px-4 text-xs sm:text-sm font-semibold transition-colors ${
                    activeTab === 'forum'
                      ? 'bg-[#134E3A] text-white'
                      : 'text-[#47554E] hover:bg-[#F7F8F5]'
                  }`}
                >
                  <MessageSquare className="h-4 w-4" aria-hidden="true" />
                  {lang === 'sr' ? 'Forum & Chat' : 'Forum & Chat'}
                </button>
              </div>
            </div>

            {activeTab === 'dnevnik' && (
              <CatchLogView
                catches={displayedCatches}
                localMediaMap={localMediaMap}
                gearItems={displayedGear}
                sessions={displayedSessions}
                defaultRiverName={activeStation.river}
                defaultWeatherSummary={defaultWeatherSummary}
                isSignedIn={!!user}
                onSignIn={handleSignIn}
                onAddCatch={() => {
                  setEditingCatch(null);
                  setIsAddCatchOpen(true);
                }}
                onQuickPhotoCatch={handleQuickPhotoCatch}
                onEditCatch={(entry) => {
                  setEditingCatch(entry);
                  setIsAddCatchOpen(true);
                }}
                onShareCatchToForum={handleShareCatchToForum}
                onDeleteCatch={handleDeleteCatch}
                onSaveGear={handleSaveGear}
                onUpdateGear={handleUpdateGear}
                onIncrementGearCatch={handleIncrementGearCatch}
                onDeleteGear={handleDeleteGear}
                onSaveSession={handleSaveSession}
                onDeleteSession={handleDeleteSession}
                expenses={displayedExpenses}
                onAddExpense={handleAddExpense}
                onDeleteExpense={handleDeleteExpense}
                spots={displayedSpots}
                feedings={displayedFeedings}
                onLogFeeding={handleLogFeeding}
                onDeleteFeeding={handleDeleteFeeding}
                checklist={displayedChecklist}
                onToggleChecklist={handleToggleChecklist}
                onAddChecklistItem={handleAddChecklistItem}
                onDeleteChecklistItem={handleDeleteChecklistItem}
                onResetChecklist={handleResetChecklist}
                activeCountryCode={activeAdCountryCode}
              />
            )}

            {activeTab === 'dozvola' && (
              <LicenseView
                licenses={displayedLicenses}
                expenses={displayedExpenses}
                defaultCountryCode={activeAdCountryCode}
                onSaveLicense={handleSaveLicense}
                onDeleteLicense={handleDeleteLicense}
                onAddExpense={handleAddExpense}
                onDeleteExpense={handleDeleteExpense}
              />
            )}

            {activeTab === 'forum' && (
              <ForumChatView
                posts={forumPosts}
                repliesByPost={forumRepliesByPost}
                myRecentStrikesCount={myRecentStrikesCount}
                muteUntilIso={myMuteUntilIso}
                activeRiver={activeStation.river}
                activeCountryCode={activeAdCountryCode}
                currentUserId={user?.uid}
                currentUserName={user?.displayName || 'Ribolovac'}
                isSignedIn={!!user}
                isAdmin={isAdmin}
                initialRoom={forumInitialRoom}
                onConsumeInitialRoom={() => setForumInitialRoom(null)}
                userAssocIds={userAssocIds}
                postingOrgs={forumPostingOrgs}
                onSignIn={handleSignIn}
                onCreatePost={async (payload) => {
                  await handleCreateForumPost(payload);
                }}
                onAddReply={handleAddForumReply}
                onDeletePost={handleDeleteForumPost}
                onDeleteReply={handleDeleteForumReply}
                onLoadReplies={handleLoadForumReplies}
                onAdminUpdatePost={handleAdminUpdateForumPost}
              />
            )}
          </div>
        )}
      </main>

      {/* Website Footer */}
      <footer className="mx-auto mt-4 max-w-6xl border-t border-[#DDE3DA] px-4 py-6 sm:px-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between text-xs text-[#5C6B63]">
          <div className="flex items-center gap-2.5">
            <img
              src="/src/assets/images/ribolovacki_duh_logo_1794861711636.jpg"
              alt={t.appName}
              referrerPolicy="no-referrer"
              className="h-7 w-7 rounded-lg object-cover border border-[#DDE3DA]"
            />
            <div>
              <span className="font-bold text-[#141E19]">{t.appName}</span> · {m.nav.footerTagline}
              <span className="mx-1.5">·</span>
              <span>{m.nav.footerHydroNote}</span>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setIsMobileModalOpen(true)}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-[#DDE3DA] bg-white px-3 py-1.5 text-xs font-semibold text-[#134E3A] hover:bg-[#EEF2EC]"
            >
              <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
              {m.nav.footerMobileQr}
            </button>
          </div>
        </div>
      </footer>

      {/* Fixed Bottom Ad Banner / Google AdSense / AdMob Slot */}
      <div className="fixed bottom-16 left-0 right-0 z-30 border-t border-[#134E3A]/20 bg-white/95 backdrop-blur-md shadow-[0_-4px_16px_rgba(19,78,58,0.08)] lg:bottom-0">
        <div className="mx-auto max-w-6xl px-3 py-1.5 sm:px-6">
          <SponsorBannerSlot
            compactFixed
            banners={sponsorBanners}
            activeCountryCode={activeAdCountryCode}
            featuredCountryMode
            isAdmin={isAdmin}
            onOpenAdmin={() => setIsAdminModalOpen(true)}
          />
        </div>
      </div>

      {/* Offline Banner + Local Pending Sync Counter */}
      {!isOnline && (
        <div className="fixed bottom-36 left-4 z-30 flex items-center gap-2 rounded-xl bg-[#B45309] px-3 py-2 text-xs font-semibold text-white shadow-md lg:bottom-20">
          <WifiOff className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>
            {t.auth.offlineBanner}
            {offlinePendingCount > 0 ? ` (${offlinePendingCount})` : ''}
          </span>
        </div>
      )}

      {/* Mobile Fixed Bottom 8-Slot Tab Bar (+ Novi ulov directly between Dnevnik & Vode) */}
      <nav
        aria-label={t.nav.mainNavLabel}
        className="fixed bottom-0 left-0 right-0 z-40 border-t border-[#DDE3DA] bg-white/95 backdrop-blur-md lg:hidden"
      >
        <div className="grid h-16 grid-cols-8 items-center gap-0.5 px-0.5 pb-safe">
          {navItems.map((item) => {
            const isCurrent = isNavItemActive(item.id);
            const isDiary = item.id === 'dnevnik';
            const isFirmAds = item.id === 'firme';
            const isClassifieds = item.id === 'oglasi';
            return (
              <React.Fragment key={item.id}>
                <button
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex min-h-[46px] flex-col items-center justify-center gap-0.5 rounded-xl px-0.5 transition-colors whitespace-nowrap ${
                    isCurrent
                      ? isFirmAds
                        ? 'bg-[#B45309] font-bold text-white'
                        : 'bg-[#134E3A] font-bold text-white'
                      : isFirmAds
                        ? 'bg-[#FEF3C7]/75 font-semibold text-[#92400E]'
                        : isClassifieds
                          ? 'bg-[#CCFBF1]/60 font-semibold text-[#115E59]'
                          : isDiary
                            ? 'bg-[#EEF2EC] font-semibold text-[#134E3A]'
                            : 'text-[#5C6B63]'
                  }`}
                >
                  {item.icon}
                  <span className="truncate max-w-full text-[8.5px] leading-none tracking-tight">
                    {item.label}
                  </span>
                </button>
                {isDiary && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingCatch(null);
                      setIsAddCatchOpen(true);
                    }}
                    aria-label={t.nav.newCatch}
                    className="flex min-h-[46px] flex-col items-center justify-center gap-0.5 rounded-xl bg-[#D97706] px-0.5 font-bold text-white shadow-xs transition-transform active:scale-95 whitespace-nowrap"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    <span className="truncate max-w-full text-[8.5px] leading-none tracking-tight">
                      {t.nav.shortCatch}
                    </span>
                  </button>
                )}
              </React.Fragment>
            );
          })}
        </div>
      </nav>

      {/* Add / Edit Catch Bottom Sheet */}
      <AddCatchSheet
        isOpen={isAddCatchOpen}
        defaultLocationName={`${activeStation.river}, ${activeStation.station}`}
        defaultWeatherSummary={defaultWeatherSummary}
        countryCode={activeAdCountryCode}
        gearItems={displayedGear}
        editingCatch={editingCatch}
        initialQuickPhoto={quickPhotoForCatch}
        onConsumeInitialQuickPhoto={() => setQuickPhotoForCatch(null)}
        weatherContext={{
          pressureHpa: weather ? Math.round(weather.pressureHpa) : undefined,
          tempC: weather ? Math.round(weather.tempC * 10) / 10 : undefined,
          windKmh: weather ? Math.round(weather.windKmh) : undefined,
          weatherLabel: weather?.weatherLabel,
          waterLevelCm: Math.round(activeStation.waterLevelCm),
          waterTempC: Math.round(activeStation.waterTempC * 10) / 10,
          waterTrend: activeStation.trend,
          moonPhaseName: moon.phaseName,
          moonIlluminationPct: Math.round(moon.illuminationPct),
        }}
        onClose={() => {
          setIsAddCatchOpen(false);
          setEditingCatch(null);
          setQuickPhotoForCatch(null);
        }}
        onSave={handleSaveCatch}
        onUpdate={handleUpdateCatch}
      />

      {/* One-Tap "Na vodi" Field Mode Overlay */}
      <FieldModeOverlay
        open={isFieldModeOpen}
        onClose={() => setIsFieldModeOpen(false)}
        station={activeStation}
        weather={weather}
        feedings={displayedFeedings}
        nightRedMode={nightRedMode}
        onToggleNightRed={() => setNightRedMode((v) => !v)}
        onQuickAddCatch={() => setIsAddCatchOpen(true)}
        onQuickPhotoCatch={handleQuickPhotoCatch}
        onQuickLogFeeding={async () => {
          await handleLogFeeding({
            river: activeStation.river,
            spotName: activeStation.station,
            baitMix: 'Brza prihrana',
            fedAt: new Date().toISOString(),
            intervalMinutes: 45,
          });
        }}
        onOpenMap={() => setActiveTab('mape')}
        isSignedIn={!!user}
        onBroadcastSos={handleBroadcastSos}
      />

      {/* 3-Step Quick Onboarding Personalization Modal */}
      <OnboardingSetupModal
        open={isOnboardingOpen}
        onClose={() => setIsOnboardingOpen(false)}
        initialCountryCode={activeAdCountryCode}
        initialStationId={activeStation.id}
        initialFavoriteSpecies={favoriteSpecies}
        stations={stations}
        onComplete={handleCompleteOnboarding}
      />

      {/* Multi-Provider Auth Modal */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onGoogleLogin={handleGoogleLogin}
        onFacebookLogin={handleFacebookLogin}
        onEmailLogin={handleEmailLogin}
        onEmailRegister={handleEmailRegister}
        onPasswordReset={handlePasswordReset}
        onSendMagicLink={handleSendMagicLink}
      />

      {/* Super Admin Approval, Ad Durations, Delegated Admins & Partner Banner Modal */}
      <AdminModerationModal
        isOpen={isAdminModalOpen}
        onClose={() => setIsAdminModalOpen(false)}
        adminEmail={user?.email}
        isPrimaryAdmin={isPrimaryAdmin}
        delegatedAdmins={delegatedAdmins}
        associations={associations}
        nationalFederations={adminNationalFederations}
        commercialOrganizers={adminCommercialOrganizers}
        competitions={adminCloudCompetitions}
        wardenProfiles={adminWardenProfiles}
        shops={adminCloudShops}
        sponsorBanners={sponsorBanners}
        classifiedReports={adminClassifiedReports}
        shopReports={adminShopReports}
        competitionReports={adminCompetitionReports}
        archivedClassifieds={adminArchivedClassifieds}
        onModerateAssociation={handleModerateAssociation}
        onDeleteAssociation={handleDeleteAssociation}
        onModerateNationalFederation={handleModerateNationalFederation}
        onDeleteNationalFederation={handleDeleteNationalFederation}
        onModerateCommercialOrganizer={handleModerateCommercialOrganizer}
        onDeleteCommercialOrganizer={handleDeleteCommercialOrganizer}
        onModerateCompetition={handleModerateCompetition}
        onSetCompetitionTier={handleSetCompetitionTier}
        onDeleteCompetition={handleDeleteCompetition}
        onModerateWardenProfile={handleModerateWardenProfile}
        onModerateShopAd={handleModerateShopAd}
        onSetShopVipBanner={handleSetShopVipBanner}
        onDeleteShop={handleDeleteShop}
        onAddDelegatedAdmin={handleAddDelegatedAdmin}
        onRemoveDelegatedAdmin={handleRemoveDelegatedAdmin}
        onSaveSponsorBanner={handleSaveSponsorBanner}
        onToggleSponsorBanner={handleToggleSponsorBanner}
        onDeleteSponsorBanner={handleDeleteSponsorBanner}
        onUpdateClassifiedReportStatus={handleUpdateClassifiedReportStatus}
        onDeleteClassifiedReport={handleDeleteClassifiedReport}
        onUpdateShopReportStatus={handleUpdateShopReportStatus}
        onDeleteShopReport={handleDeleteShopReport}
        onUpdateCompetitionReportStatus={handleUpdateCompetitionReportStatus}
        onDeleteCompetitionReport={handleDeleteCompetitionReport}
        onSoftDeleteClassifiedAd={handleDeleteClassified}
        onPurgeExpiredClassified={handlePurgeExpiredClassified}
        aiModerationLogs={adminAiModerationLogs}
        onDeleteAiModerationLog={handleDeleteAiModerationLog}
        restrictedZones={restrictedZones}
        onSaveRestrictedZone={handleSaveRestrictedZone}
        onDeleteRestrictedZone={handleDeleteRestrictedZone}
        mapRamps={mapRamps}
        onSaveMapRamp={handleSaveMapRamp}
        onDeleteMapRamp={handleDeleteMapRamp}
        poachingReports={poachingReports}
        onMarkPoachingReviewed={handleMarkPoachingReviewed}
        onDeletePoachingReport={handleDeletePoachingReport}
        commercialWaters={displayedWaters}
        onToggleWaterActive={handleToggleWaterActive}
        onDeleteWater={handleDeleteWater}
        leagues={displayedLeagues}
        onDeleteLeague={handleDeleteLeague}
        forumPosts={forumPosts}
        onAdminUpdateForumPost={handleAdminUpdateForumPost}
        onDeleteForumPost={handleDeleteForumPost}
        appSettings={appSettings}
        onUpdateAppSettings={handleUpdateAppSettings}
        onDownloadSite={handleDownloadSite}
        downloadingSiteMode={downloadingSiteMode}
      />

      {/* Mobile QR Direct PWA Install Modal */}
      <MobileAndPlayModal
        isOpen={isMobileModalOpen}
        onClose={() => setIsMobileModalOpen(false)}
      />

      {/* Global Header Emergency SOS Modal */}
      <SosEmergencyModal
        isOpen={headerSosOpen}
        onClose={() => setHeaderSosOpen(false)}
        isSignedIn={!!user}
        onBroadcastSos={handleBroadcastSos}
        onStatusChange={(msg) => {
          if (msg) setAuthNotice(msg);
        }}
      />

      {/* Section-Locked AI Assistant (strictly bound to current section topic) */}
      <SectionAiAssistant
        activeSection={aiSectionMeta.section}
        sectionTitle={aiSectionMeta.title}
        contextSummary={aiSectionMeta.contextSummary}
        isSignedIn={!!user}
        onSignIn={handleSignIn}
        onAskAssistant={handleAskAiAssistant}
      />
    </div>
  );
}
