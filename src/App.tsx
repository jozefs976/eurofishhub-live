import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import ribolovackiDuhLogoImg from './assets/images/ribolovacki_duh_logo_1794861711636.jpg';
import {
  AlertTriangle,
  CheckCircle2,
  CloudLightning,
  Compass,
  Crown,
  FileCheck2,
  Fish,
  Heart,
  KeyRound,
  Lock,
  LogIn,
  LogOut,
  Map as MapIcon,
  MessageSquare,
  Moon,
  Plus,
  QrCode,
  RotateCcw,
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
  X,
} from 'lucide-react';
import {
  createUserWithEmailAndPassword,
  deleteUser,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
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
  limit,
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
  formatFriendlyFirestoreError,
  googleProvider,
  handleFirestoreError,
  OperationType,
  SUPER_ADMIN_EMAIL,
} from './firebase';
import { getLocalizedChecklistLabels } from './data/mapPoisAndKnots';
import {
  ALL_PRESENTATION_PERSONAS,
  buildSeedDemoAllianceMessages,
  buildSeedDemoAssociations,
  buildSeedDemoClassifieds,
  buildSeedDemoCommercialOrgs,
  buildSeedDemoCommercialWaters,
  buildSeedDemoCompetition,
  buildSeedDemoFederations,
  buildSeedDemoFriendships,
  buildSeedDemoOrgCodes,
  buildSeedDemoPoachingReports,
  buildSeedDemoRestrictedZones,
  buildSeedDemoWardens,
  DEMO_ANGLER_PERSONAS,
  DEMO_REFEREE_PERSONAS,
  DEMO_WARDEN_PERSONAS,
} from './data/presentationDemoData';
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
  AccessCodeDurationDays,
  AccessCodeKind,
  AccessCodeRecord,
  ActiveTab,
  AdminRoleEntry,
  AiAgentAuditLogEntry,
  AiAgentPermissionKey,
  AiAssistantSection,
  AiModerationCategory,
  AiModerationLog,
  ApprovedUserOrgOption,
  AppSiteSettings,
  AppTierMode,
  ApprovalStatus,
  HonoraryBadgeTier,
  AssociationInviteCode,
  AssociationMemberCategory,
  AssociationMemberInfo,
  AssociationPost,
  AssociationRosterEntry,
  BoatRampSurface,
  CatchEntry,
  ChatAnnouncement,
  ChatAnnouncementAudience,
  ChatAnnouncementSeverity,
  ChecklistItem,
  ClassifiedAd,
  ClassifiedAdCategory,
  ClassifiedAdReport,
  ClassifiedAdReportReason,
  ClassifiedAdType,
  ClassifiedCondition,
  ClassifiedCurrency,
  ClassifiedDeliveryMethod,
  ClassifiedMessage,
  ClassifiedTechnique,
  CodeContactRequestKind,
  CodeContactRequestRecord,
  CommercialFeeStatus,
  CommercialOrganizerKind,
  CommercialOrganizerProfile,
  CommercialTeamRecord,
  CommercialWater,
  CommercialWaterAmenity,
  CommercialWaterKind,
  CommercialWaterPrivateFeedback,
  CommercialWaterRegime,
  CommercialWaterReport,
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
  CompetitionListingTier,
  CompetitionLiveStatus,
  CompetitionLiveStreamLinks,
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
  CompetitionSponsorsBlock,
  CountryModeratorEntry,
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
  OnWaterDirectMessage,
  OrgAllianceMessage,
  OrgBookRecord,
  OrgChatEntityKind,
  OrgCodeRequestRecord,
  OrgFriendshipRecord,
  OrgJoinCodeRecord,
  PaymentSubmissionRecord,
  PoachingIncidentType,
  PoachingReport,
  PremiumModuleKey,
  PrivateCamera,
  PrognozaSubTab,
  PublicCameraStreamMode,
  PublicPoachingPin,
  RestrictedZone,
  RiverReport,
  RiverStation,
  SecurityAuditLogEntry,
  SecurityBanDuration,
  SecurityBanLock,
  SecurityBanRecord,
  SecurityBanTargetType,
  ShopAdReport,
  ShopAdReportReason,
  ShopMessage,
  SonarTerrain,
  SosAlert,
  SosReason,
  SponsorBanner,
  SponsorBannerPlacement,
  SponsorCategory,
  SponsorCodeTier,
  SponsorTier,
  SpotCategory,
  StaffInviteEntry,
  StaffInviteRole,
  TackleShop,
  UserAccountRole,
  UserApprovalStatus,
  UserMembership,
  UserPrivateContact,
  UserProfileRecord,
  WardenDirectoryEntry,
  WardenMessage,
  WardenPatrolLog,
  WardenPatrolStatus,
  WardenPatrolTimeOfDay,
  WardenProfile,
  WardenReport,
  WardenViolationType,
  WaterCamera,
  WaterPresenceEntry,
  WeatherSnapshot,
  YoutuberAuditLogEntry,
  YoutuberProfile,
  YoutuberReport,
  CameraAppBrand,
  CameraStreamMode,
  EuBillingPlanId,
  EuBillingRequest,
  EuDonationRecord,
} from './types/fishing';
import {
  AdminAiProposedAction,
  parseSponsorBannerActionValue,
} from './components/AdminAiAgentPanel';
import {
  buildDirectPolarCheckoutUrl,
  POLAR_PLANS,
  PolarPlanId,
} from './config/polarPlans';
import {
  DEFAULT_ENABLED_COUNTRIES,
  ENABLED_COUNTRIES_STORAGE_KEY,
  getActiveLanguagesForCountries,
  normalizeEnabledCountries,
} from './config/countries';
import { EnabledCountriesProvider } from './context/EnabledCountriesContext';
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
  buildBanLockDocId,
  getOrCreateDeviceId,
  isBanCurrentlyActive,
  normalizeBanTarget,
} from './utils/securityUtils';
import {
  evaluateRegionalWaterAlerts,
  evaluateWeatherAlerts,
} from './utils/weatherAndWaterAlerts';
import { AccountSafetyModal } from './components/AccountSafetyModal';
import { AddCatchSheet } from './components/AddCatchSheet';
import { AdminModerationModal } from './components/AdminModerationModal';
import { AssociationsView } from './components/AssociationsView';
import { AllianceOrgSummary } from './components/OrgAlliancePanel';
import {
  AuthModal,
  PENDING_STAFF_CODE_STORAGE_KEY,
  PendingProfileSetupUser,
  RegistrationRolePayload,
} from './components/AuthModal';
import { PUBLIC_WATER_ROOM_ID } from './components/OnWaterPresenceBar';
import { PremiumUpgradeModal } from './components/PremiumUpgradeModal';
import { EuMainPatronBanner } from './components/EuMainPatronBanner';
import { EuPolarApplicationDraft } from './components/EuPolarBillingPanel';
import {
  generateFormattedCode,
  isValidYoutubeChannelUrl,
  normalizeYoutubeChannelUrl,
} from './utils/billingUtils';
import {
  AlertSettings,
  isAlertsPaused,
  loadAlertSettings,
  playAlertSound,
  saveAlertSettings,
  sendSystemNotification,
} from './utils/alertAudio';
import { CatchLogView } from './components/CatchLogView';
import { ClassifiedsView } from './components/ClassifiedsView';
import { CommercialWaterBottomBar } from './components/CommercialWaterPromoStrip';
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
import { PhoneShowcaseModal } from './components/PhoneShowcaseModal';
import { MoonSolunarView } from './components/MoonSolunarView';
import { ManageableOrgOption } from './components/OrgBooksPanel';
import { OnboardingSetupModal } from './components/OnboardingSetupModal';
import { PWAInstallButton } from './components/PWAInstallButton';
import { PwaUpdateBanner } from './components/PwaUpdateBanner';
import { RiversView } from './components/RiversView';
import { SectionAiAssistant } from './components/SectionAiAssistant';
import { ShopsView } from './components/ShopsView';
import { SponsorBannerSlot } from './components/SponsorBannerSlot';
import { SosRadiusBanner } from './components/SosRadiusBanner';
import { WardensView } from './components/WardensView';
import { WeatherStormView } from './components/WeatherStormView';
import { WhatToFish7dView } from './components/WhatToFish7dView';

const LOCAL_ANGLER_PREFS_KEY = 'evrofishhub_angler_prefs_v1';
const LOCAL_WATER_PRESENCE_KEY = 'efh_my_water_presence_v1';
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
const LOCAL_PRIVATE_CAMERAS_KEY = 'bistro_private_cameras_v1';
const LOCAL_TRIAL_CLAIMED_KEY = 'efh_trial_claimed_v1';

async function sha256Hex(raw: string): Promise<string> {
  const normalized = raw.trim().toLowerCase();
  if (typeof crypto !== 'undefined' && crypto.subtle && typeof TextEncoder !== 'undefined') {
    try {
      const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(normalized));
      return Array.from(new Uint8Array(digest))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    } catch {
      // fall through to deterministic fallback
    }
  }
  let h1 = 0xdeadbeef ^ normalized.length;
  let h2 = 0x41c6ce57 ^ normalized.length;
  for (let i = 0; i < normalized.length; i += 1) {
    const ch = normalized.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return `fb_${(h2 >>> 0).toString(16).padStart(8, '0')}${(h1 >>> 0).toString(16).padStart(8, '0')}`;
}

function sanitizeCompetitionSponsors(
  block?: CompetitionSponsorsBlock
): CompetitionSponsorsBlock | undefined {
  if (!block) return undefined;
  const cleanGeneral = (item?: CompetitionSponsorsBlock['generalSponsor']) => {
    const name = (item?.name || '').trim().slice(0, 100);
    if (!name) return undefined;
    const out: NonNullable<CompetitionSponsorsBlock['generalSponsor']> = { name };
    if (item?.logoUrl && item.logoUrl.length <= 250000) out.logoUrl = item.logoUrl;
    if (item?.link && item.link.trim()) out.link = item.link.trim().slice(0, 300);
    if (item?.note && item.note.trim()) out.note = item.note.trim().slice(0, 160);
    if (typeof item?.hiddenByAdmin === 'boolean') out.hiddenByAdmin = item.hiddenByAdmin;
    return out;
  };
  const cleanOther = (
    item?: NonNullable<CompetitionSponsorsBlock['otherSponsors']>[number],
    fallbackId = 'other'
  ) => {
    const name = (item?.name || '').trim().slice(0, 100);
    if (!name) return undefined;
    const out: NonNullable<CompetitionSponsorsBlock['otherSponsors']>[number] = {
      id: (item?.id || fallbackId).slice(0, 64),
      name,
    };
    if (item?.logoUrl && item.logoUrl.length <= 250000) out.logoUrl = item.logoUrl;
    if (item?.link && item.link.trim()) out.link = item.link.trim().slice(0, 300);
    if (typeof item?.hiddenByAdmin === 'boolean') out.hiddenByAdmin = item.hiddenByAdmin;
    return out;
  };
  const generalSponsor = cleanGeneral(block.generalSponsor);
  const otherSponsors = (block.otherSponsors || [])
    .slice(0, 6)
    .map((o, idx) => cleanOther(o, `other_${idx + 1}`))
    .filter((o): o is NonNullable<typeof o> => Boolean(o));
  if (!generalSponsor && otherSponsors.length === 0) return undefined;
  const result: CompetitionSponsorsBlock = {};
  if (generalSponsor) result.generalSponsor = generalSponsor;
  if (otherSponsors.length > 0) result.otherSponsors = otherSponsors;
  return result;
}

function sanitizeCompetitionLiveLinks(
  links?: CompetitionLiveStreamLinks
): CompetitionLiveStreamLinks | undefined {
  if (!links) return undefined;
  const out: CompetitionLiveStreamLinks = {};
  if (links.youtube && links.youtube.trim()) {
    out.youtube = links.youtube.trim().slice(0, 300);
  }
  if (links.facebook && links.facebook.trim()) {
    out.facebook = links.facebook.trim().slice(0, 300);
  }
  if (links.tiktok && links.tiktok.trim()) {
    out.tiktok = links.tiktok.trim().slice(0, 300);
  }
  return Object.keys(out).length > 0 ? out : undefined;
}

function parseCompetitionSponsors(raw: unknown): CompetitionSponsorsBlock | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const obj = raw as Record<string, unknown>;
  const parseGeneral = (x: unknown) => {
    if (!x || typeof x !== 'object') return undefined;
    const it = x as Record<string, unknown>;
    const name = typeof it.name === 'string' ? it.name.trim() : '';
    if (!name) return undefined;
    return {
      name,
      logoUrl: typeof it.logoUrl === 'string' ? it.logoUrl : undefined,
      link: typeof it.link === 'string' ? it.link : undefined,
      note: typeof it.note === 'string' ? it.note : undefined,
      hiddenByAdmin: Boolean(it.hiddenByAdmin),
    };
  };
  const parseOther = (x: unknown, fallbackId: string) => {
    if (!x || typeof x !== 'object') return undefined;
    const it = x as Record<string, unknown>;
    const name = typeof it.name === 'string' ? it.name.trim() : '';
    if (!name) return undefined;
    return {
      id: typeof it.id === 'string' && it.id ? it.id : fallbackId,
      name,
      logoUrl: typeof it.logoUrl === 'string' ? it.logoUrl : undefined,
      link: typeof it.link === 'string' ? it.link : undefined,
      hiddenByAdmin: Boolean(it.hiddenByAdmin),
    };
  };
  const generalSponsor = parseGeneral(obj.generalSponsor);
  const otherSponsors = Array.isArray(obj.otherSponsors)
    ? obj.otherSponsors
        .slice(0, 6)
        .map((item, i) => parseOther(item, `other_${i + 1}`))
        .filter((item): item is NonNullable<typeof item> => Boolean(item))
    : undefined;
  if (!generalSponsor && (!otherSponsors || otherSponsors.length === 0)) return undefined;
  return {
    ...(generalSponsor ? { generalSponsor } : {}),
    ...(otherSponsors && otherSponsors.length > 0 ? { otherSponsors } : {}),
  };
}

function parseCompetitionLiveLinks(raw: unknown): CompetitionLiveStreamLinks | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const obj = raw as Record<string, unknown>;
  const youtube = typeof obj.youtube === 'string' && obj.youtube.trim() ? obj.youtube.trim() : undefined;
  const facebook = typeof obj.facebook === 'string' && obj.facebook.trim() ? obj.facebook.trim() : undefined;
  const tiktok = typeof obj.tiktok === 'string' && obj.tiktok.trim() ? obj.tiktok.trim() : undefined;
  if (!youtube && !facebook && !tiktok) return undefined;
  return { youtube, facebook, tiktok };
}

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
        .slice(0, 6)
    : undefined;
  const activeReferees: CompetitionReferee[] | undefined = Array.isArray(data.activeReferees)
    ? (data.activeReferees as Record<string, unknown>[])
        .filter((r) => r && typeof r.uid === 'string' && r.uid.length > 0)
        .slice(0, 6)
        .map((r) => ({
          uid: String(r.uid),
          displayName: String(r.displayName || 'Sudija').slice(0, 80),
          roleLabel: r.roleLabel ? String(r.roleLabel).slice(0, 40) : 'Glavni sudija',
          assignedAtIso: r.assignedAtIso ? String(r.assignedAtIso) : undefined,
          refereeCode: r.refereeCode ? String(r.refereeCode).slice(0, 32) : undefined,
          claimedByUid: r.claimedByUid ? String(r.claimedByUid) : undefined,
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

const VALID_CLASSIFIED_CATEGORIES: ClassifiedAdCategory[] = [
  'stapovi',
  'masinice',
  'varalice_mamci',
  'mamci_prihrana',
  'sitni_pribor',
  'kamp_oprema',
  'camci_pente',
  'odeca_obuca',
  'servis_3d_rucni',
  'ostalo',
  'sonari',
  'garderoba_kamp',
];

function parseClassifiedCategory(raw: unknown): ClassifiedAdCategory {
  const s = String(raw || '');
  return VALID_CLASSIFIED_CATEGORIES.includes(s as ClassifiedAdCategory)
    ? (s as ClassifiedAdCategory)
    : 'ostalo';
}

function parseClassifiedAdType(raw: unknown): ClassifiedAdType {
  if (raw === 'kupujem' || raw === 'menjam' || raw === 'sponzor') return raw;
  return 'prodajem';
}

function parseClassifiedExtras(data: Record<string, any>): Partial<ClassifiedAd> {
  const validTech = new Set(['saran', 'fider', 'varalica', 'plovak', 'som', 'musica', 'ostalo']);
  const validCond = new Set(['novo', 'polovno', 'za_delove']);
  const validDeliv = new Set(['licno', 'kurir', 'oboje']);
  return {
    brand: data.brand ? String(data.brand).trim().slice(0, 60) : undefined,
    technique: validTech.has(String(data.technique || ''))
      ? (String(data.technique) as ClassifiedTechnique)
      : undefined,
    condition: validCond.has(String(data.condition || ''))
      ? (String(data.condition) as ClassifiedCondition)
      : undefined,
    priceNegotiable: Boolean(data.priceNegotiable),
    tradePossible: Boolean(data.tradePossible),
    deliveryMethod: validDeliv.has(String(data.deliveryMethod || ''))
      ? (String(data.deliveryMethod) as ClassifiedDeliveryMethod)
      : undefined,
    rodLength: data.rodLength ? String(data.rodLength) : undefined,
    castingWeight: data.castingWeight ? String(data.castingWeight) : undefined,
    reelSize: data.reelSize ? String(data.reelSize) : undefined,
    sponsorShopId: data.sponsorShopId ? String(data.sponsorShopId) : undefined,
    verifiedMember: Boolean(data.verifiedMember),
    sellerRatingSum: typeof data.sellerRatingSum === 'number' ? data.sellerRatingSum : undefined,
    sellerRatingCount:
      typeof data.sellerRatingCount === 'number' ? data.sellerRatingCount : undefined,
    approvalStatus:
      data.approvalStatus === 'pending' ||
      data.approvalStatus === 'approved' ||
      data.approvalStatus === 'rejected'
        ? (data.approvalStatus as ApprovalStatus)
        : 'approved',
    renewedAtIso: data.renewedAtIso ? String(data.renewedAtIso) : undefined,
  };
}

function parseShopSponsorExtras(data: Record<string, any>): Partial<TackleShop> {
  const validTiers = new Set(['generalni', 'partner', 'prijatelj']);
  const validCats = new Set([
    'radnje_sopovi',
    'prihrana_mamci',
    'domaci_majstori',
    'servisi_opreme',
    'nautika_kamp',
    'komercijalni_reviri',
    'udruzenja_klubovi',
    'pratece_delatnosti',
  ]);
  return {
    instagramUrl: data.instagramUrl ? String(data.instagramUrl) : undefined,
    sponsorTier: validTiers.has(String(data.sponsorTier || ''))
      ? (String(data.sponsorTier) as SponsorTier)
      : undefined,
    sponsorCategory: validCats.has(String(data.sponsorCategory || ''))
      ? (String(data.sponsorCategory) as SponsorCategory)
      : undefined,
    shortDescription: data.shortDescription ? String(data.shortDescription) : undefined,
    memberBenefit: data.memberBenefit ? String(data.memberBenefit) : undefined,
  };
}

export default function App() {
  const { lang, setLang, t, c, m, locale } = useI18n();
  const isPresentationMode = Boolean(
    typeof window !== 'undefined' &&
      ((window as unknown as { __EFH_PRESENTATION_MODE__?: boolean }).__EFH_PRESENTATION_MODE__ ||
        new URLSearchParams(window.location.search).get('presentation') === '1')
  );
  const isPhonePreviewFrame = Boolean(
    typeof window !== 'undefined' &&
      new URLSearchParams(window.location.search).get('phonePreview') === '1'
  );
  const [phoneShowcaseOpen, setPhoneShowcaseOpen] = useState(false);
  const [phoneShowcaseMode, setPhoneShowcaseMode] = useState<'qr' | 'phone'>('qr');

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

  const [activeTab, setActiveTab] = useState<ActiveTab>(() => {
    if (sharedIncomingSpot) return 'mape';
    if (typeof window !== 'undefined') {
      const tabParam = new URLSearchParams(window.location.search).get('tab');
      const allowedTabs: ActiveTab[] = [
        'prognoza',
        'vodostaj',
        'mape',
        'takmicenja',
        'udruzenje',
        'firme',
        'oglasi',
        'dnevnik',
        'dozvola',
        'ribocuvari',
        'forum',
      ];
      if (tabParam && allowedTabs.includes(tabParam as ActiveTab)) {
        return tabParam as ActiveTab;
      }
    }
    return 'prognoza';
  });
  const [assocRegInitialTab, setAssocRegInitialTab] = useState<
    'club' | 'federation' | 'commercial' | 'warden'
  >('club');
  const [diaryInitialSubTab, setDiaryInitialSubTab] = useState<'ulovi' | 'pakovanje'>('ulovi');
  const [diarySubTabTrigger, setDiarySubTabTrigger] = useState(0);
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
  const [deletedClassifiedIds, setDeletedClassifiedIds] = useState<string[]>([]);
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
  const [adminWaterReports, setAdminWaterReports] = useState<CommercialWaterReport[]>([]);
  const [cloudWaters, setCloudWaters] = useState<CommercialWater[]>([]);
  const [myCloudWaters, setMyCloudWaters] = useState<CommercialWater[]>([]);
  const [adminCloudWaters, setAdminCloudWaters] = useState<CommercialWater[]>([]);
  const [mySentWaterReservations, setMySentWaterReservations] = useState<CommercialWaterReservation[]>([]);
  const [incomingWaterReservations, setIncomingWaterReservations] = useState<CommercialWaterReservation[]>([]);
  const [localWaterReservations, setLocalWaterReservations] = useState<CommercialWaterReservation[]>([]);
  const [waterReviewsByWater, setWaterReviewsByWater] = useState<Record<string, CommercialWaterReview[]>>({});
  const [mySentWaterFeedback, setMySentWaterFeedback] = useState<CommercialWaterPrivateFeedback[]>([]);
  const [incomingWaterFeedback, setIncomingWaterFeedback] = useState<CommercialWaterPrivateFeedback[]>([]);
  const [localWaterFeedback, setLocalWaterFeedback] = useState<CommercialWaterPrivateFeedback[]>([]);
  const [localPrivateCameras, setLocalPrivateCameras] = useState<PrivateCamera[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(LOCAL_PRIVATE_CAMERAS_KEY) || '[]') as PrivateCamera[];
    } catch {
      return [];
    }
  });
  const [cloudPrivateCameras, setCloudPrivateCameras] = useState<PrivateCamera[]>([]);
  const [publicWaterCameras, setPublicWaterCameras] = useState<WaterCamera[]>([]);
  const [myCloudWaterCameras, setMyCloudWaterCameras] = useState<WaterCamera[]>([]);
  const [adminCloudWaterCameras, setAdminCloudWaterCameras] = useState<WaterCamera[]>([]);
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
  const [focusedWaterId, setFocusedWaterId] = useState<string | null>(null);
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
  const [myWaterPresence, setMyWaterPresence] = useState<WaterPresenceEntry | null>(() => {
    try {
      const raw = localStorage.getItem(LOCAL_WATER_PRESENCE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as WaterPresenceEntry;
      return parsed && parsed.isOnWater ? parsed : null;
    } catch {
      return null;
    }
  });
  const [alertSettings, setAlertSettings] = useState<AlertSettings>(() => loadAlertSettings());
  const [liveAlertToast, setLiveAlertToast] = useState<{
    id: string;
    kind: 'classified' | 'chat';
    title: string;
    subtitle: string;
    targetTab: ActiveTab;
  } | null>(null);
  const [backExitHintVisible, setBackExitHintVisible] = useState(false);
  const [onWaterMessages, setOnWaterMessages] = useState<OnWaterDirectMessage[]>([]);
  const [demoOnWaterMessages, setDemoOnWaterMessages] = useState<OnWaterDirectMessage[]>([]);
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
  const [chatAnnouncements, setChatAnnouncements] = useState<ChatAnnouncement[]>([]);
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
  const [adminAiAgentAuditLogs, setAdminAiAgentAuditLogs] = useState<AiAgentAuditLogEntry[]>([]);
  const [isFirstVisitAuthPrompt, setIsFirstVisitAuthPrompt] = useState(false);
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
  const [countryModerators, setCountryModerators] = useState<CountryModeratorEntry[]>([]);
  const [myModeratorProfile, setMyModeratorProfile] = useState<CountryModeratorEntry | null>(null);
  const [staffInvites, setStaffInvites] = useState<StaffInviteEntry[]>([]);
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
  const [pendingProfileSetup, setPendingProfileSetup] = useState<PendingProfileSetupUser | null>(null);
  const authRegistrationInFlightRef = useRef(false);
  const [authVerifyTick, setAuthVerifyTick] = useState(0);
  const [userPremiumUntilMs, setUserPremiumUntilMs] = useState<number | null>(null);
  const [myUserProfile, setMyUserProfile] = useState<UserProfileRecord | null>(null);
  const [myPrivateContact, setMyPrivateContact] = useState<UserPrivateContact | null>(null);
  const [allUserProfiles, setAllUserProfiles] = useState<UserProfileRecord[]>([]);
  const [allPrivateContacts, setAllPrivateContacts] = useState<Record<string, UserPrivateContact>>({});
  const [paymentSubmissions, setPaymentSubmissions] = useState<PaymentSubmissionRecord[]>([]);
  const [activeEuBillingRequests, setActiveEuBillingRequests] = useState<EuBillingRequest[]>([]);
  const [myEuBillingRequests, setMyEuBillingRequests] = useState<EuBillingRequest[]>([]);
  const [adminEuBillingRequests, setAdminEuBillingRequests] = useState<EuBillingRequest[]>([]);
  const [adminEuDonations, setAdminEuDonations] = useState<EuDonationRecord[]>([]);
  const [orgJoinCodes, setOrgJoinCodes] = useState<OrgJoinCodeRecord[]>([]);
  const [activeYoutubers, setActiveYoutubers] = useState<YoutuberProfile[]>([]);
  const [myYoutuberProfile, setMyYoutuberProfile] = useState<YoutuberProfile | null>(null);
  const [adminYoutuberProfiles, setAdminYoutuberProfiles] = useState<YoutuberProfile[]>([]);
  const [adminYoutuberReports, setAdminYoutuberReports] = useState<YoutuberReport[]>([]);
  const [adminYoutuberAuditLogs, setAdminYoutuberAuditLogs] = useState<YoutuberAuditLogEntry[]>([]);
  const [premiumModalOpen, setPremiumModalOpen] = useState(false);
  const [premiumModalTab, setPremiumModalTab] = useState<'premium' | 'donation' | 'eu_polar'>('premium');
  const [premiumModalReason, setPremiumModalReason] = useState<string | null>(null);
  const [accessCodes, setAccessCodes] = useState<AccessCodeRecord[]>([]);
  const [orgCodeRequests, setOrgCodeRequests] = useState<OrgCodeRequestRecord[]>([]);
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
  const [codeContactRequests, setCodeContactRequests] = useState<CodeContactRequestRecord[]>([]);
  const [orgFriendships, setOrgFriendships] = useState<OrgFriendshipRecord[]>([]);
  const [orgAllianceMessages, setOrgAllianceMessages] = useState<
    Record<string, OrgAllianceMessage[]>
  >({});
  const [publicRegisteredMembersCount, setPublicRegisteredMembersCount] = useState<number>(0);
  const [activeDemoPersonaId, setActiveDemoPersonaId] = useState<string>(
    ALL_PRESENTATION_PERSONAS.find((p) => p.uid === 'demo-org-assoc-1')?.id ||
      ALL_PRESENTATION_PERSONAS[0]?.id ||
      'demo-angler-1'
  );

  const [myRegion, setMyRegion] = useState<string>(() => {
    try {
      return localStorage.getItem('efh_my_region_v1') || '';
    } catch {
      return '';
    }
  });
  const handleChangeMyRegion = (nextRegion: string) => {
    const clean = nextRegion.trim().slice(0, 80);
    setMyRegion(clean);
    try {
      if (clean) localStorage.setItem('efh_my_region_v1', clean);
      else localStorage.removeItem('efh_my_region_v1');
    } catch {
      // ignore storage errors
    }
  };

  // Isolated local sandbox ONLY for Presentation Mode testers (never writes to Firestore)
  const PRESENTATION_SANDBOX_KEY = 'efh_presentation_sandbox_v5';
  const emptyPresentationSandbox = useMemo(() => {
    const seededWardens = buildSeedDemoWardens();
    const seededAllianceMessagesByFriendship: Record<string, OrgAllianceMessage[]> = {};
    for (const msg of buildSeedDemoAllianceMessages()) {
      seededAllianceMessagesByFriendship[msg.friendshipId] = [
        ...(seededAllianceMessagesByFriendship[msg.friendshipId] || []),
        msg,
      ];
    }
    return {
      associations: buildSeedDemoAssociations(),
      federations: buildSeedDemoFederations(),
      commercialOrgs: buildSeedDemoCommercialOrgs(),
      commercialWaters: buildSeedDemoCommercialWaters(),
      waterReservations: [] as CommercialWaterReservation[],
      waterPrivateFeedback: [] as CommercialWaterPrivateFeedback[],
      waterReviewsByWater: {} as Record<string, CommercialWaterReview[]>,
      orgBookRecords: [] as OrgBookRecord[],
      joinedAssocIdsByUid: {} as Record<string, string[]>,
      rosterByAssoc: {} as Record<string, AssociationRosterEntry[]>,
      invitesByAssoc: {} as Record<string, AssociationInviteCode[]>,
      wardenProfile: seededWardens.profiles[0] || (null as WardenProfile | null),
      wardenProfiles: seededWardens.profiles,
      wardenDirectory: seededWardens.directory,
      competitions: [buildSeedDemoCompetition()],
      orgFriendships: buildSeedDemoFriendships(),
      orgAllianceMessages: seededAllianceMessagesByFriendship,
      orgAccessCodes: buildSeedDemoOrgCodes(),
      codeContactRequests: [] as CodeContactRequestRecord[],
      restrictedZones: buildSeedDemoRestrictedZones(),
      mapRamps: [] as MapBoatRamp[],
      poachingReports: buildSeedDemoPoachingReports(),
      poachingPins: [] as PublicPoachingPin[],
      forumPosts: [] as ForumPost[],
      forumReplies: {} as Record<string, ForumReply[]>,
    };
  }, []);
  type PresentationSandboxState = typeof emptyPresentationSandbox;
  const [presentationSandbox, setPresentationSandbox] = useState<PresentationSandboxState>(() => {
    if (!isPresentationMode) return emptyPresentationSandbox;
    try {
      const raw = localStorage.getItem(PRESENTATION_SANDBOX_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          return { ...emptyPresentationSandbox, ...parsed } as PresentationSandboxState;
        }
      }
    } catch {
      // ignore malformed sandbox
    }
    return emptyPresentationSandbox;
  });

  useEffect(() => {
    if (!isPresentationMode) return;
    try {
      localStorage.setItem(PRESENTATION_SANDBOX_KEY, JSON.stringify(presentationSandbox));
    } catch {
      // ignore storage quota
    }
  }, [isPresentationMode, presentationSandbox]);

  const activeDemoPersona = useMemo(() => {
    return (
      ALL_PRESENTATION_PERSONAS.find((p) => p.id === activeDemoPersonaId) ||
      ALL_PRESENTATION_PERSONAS[0]
    );
  }, [activeDemoPersonaId]);

  const effectiveUid = isPresentationMode ? activeDemoPersona.uid : user?.uid;
  const effectiveDisplayName = isPresentationMode
    ? activeDemoPersona.displayName
    : user?.displayName || 'Ribolovac';

  const handleResetPresentationSandbox = useCallback(() => {
    if (!isPresentationMode) return;
    setPresentationSandbox(emptyPresentationSandbox);
    setLocalShops([]);
    setLocalClassifieds([]);
    setLocalWaters([]);
    setLocalCompetitions([]);
    setLocalWardenReports([]);
    try {
      localStorage.removeItem(PRESENTATION_SANDBOX_KEY);
    } catch {
      // ignore
    }
    setAuthNotice(
      lang === 'sr'
        ? 'Demo test podaci su resetovani na početne 4 ribolovca, 8 organizacija, 4 sudije i demo kup. Sve izmene u prezentaciji su lokalne i ne utiču na pravi sajt.'
        : 'Demo test entries reset. All presentation edits are local and never affect the live site.'
    );
  }, [isPresentationMode, emptyPresentationSandbox, lang]);
  const [appSettings, setAppSettings] = useState<AppSiteSettings>(() => {
    let savedCountries = DEFAULT_ENABLED_COUNTRIES;
    try {
      const raw = localStorage.getItem(ENABLED_COUNTRIES_STORAGE_KEY);
      if (raw) savedCountries = normalizeEnabledCountries(JSON.parse(raw));
    } catch {
      // ignore malformed saved countries
    }
    return {
      registrationCenterVisibility: 'all',
      enabledCountries: savedCountries,
      appTierMode: 'demo',
      premiumLockedModules: ['private_cameras', 'sonar', 'private_spots', 'advanced_diary'],
      autoPromptSignupOnFirstVisit: true,
      aiAgentEnabled: false,
      aiAgentMode: 'confirm',
      aiAgentPermissions: [],
      aiAgentStandingOrders: '',
      aiAgentPatronOrders: '',
      aiAgentFocusOrders: '',
      patronWelcomeText: '',
      patronWelcomeSlogan: '',
      patronWelcomeUrl: '',
      siteCustomSlogan: '',
      siteCustomLogoDataUrl: '',
    };
  });
  const [editingCatch, setEditingCatch] = useState<CatchEntry | null>(null);
  const [mapInitialLowerTab, setMapInitialLowerTab] = useState<MapsLowerTab | undefined>(undefined);
  const [downloadingSiteMode, setDownloadingSiteMode] = useState<'static' | 'full' | null>(null);
  const [authNotice, setAuthNotice] = useState<string | null>(null);
  const [isSafetyModalOpen, setIsSafetyModalOpen] = useState(false);
  const [securityBans, setSecurityBans] = useState<SecurityBanRecord[]>([]);
  const [securityAuditLogs, setSecurityAuditLogs] = useState<SecurityAuditLogEntry[]>([]);
  const [activeClientBan, setActiveClientBan] = useState<SecurityBanLock | null>(null);
  const [classifiedSponsorFilter, setClassifiedSponsorFilter] = useState<{
    id: string;
    name: string;
    ownerId?: string;
  } | null>(null);
  const migratedForUidRef = useRef<string | null>(null);

  const handleUpdateAlertSettings = useCallback((patch: Partial<AlertSettings>) => {
    setAlertSettings((prev) => {
      const next = { ...prev, ...patch };
      saveAlertSettings(next);
      return next;
    });
  }, []);

  const handleDownloadSite = useCallback(async (mode: 'static' | 'full' = 'static') => {
    setDownloadingSiteMode(mode);
    setAuthNotice(null);
    try {
      const response = await fetch(`/api/download-site?mode=${mode}`);
      if (!response.ok) {
        throw new Error('Neuspešno pakovanje sajta za preuzimanje.');
      }
      const dateStamp = new Date().toISOString().slice(0, 10);
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download =
        mode === 'full'
          ? `eurofishhub-arhiva-${dateStamp}.zip`
          : `eurofishhub-objava-${dateStamp}.zip`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.setTimeout(() => URL.revokeObjectURL(url), 4000);
      setAuthNotice(
        mode === 'full'
          ? `Kompletna arhiva za USB je preuzeta (eurofishhub-arhiva-${dateStamp}.zip) — sadrži ceo izvorni kod, server, Firebase pravila i gotov sajt.`
          : `Pun paket za objavu / nadogradnju sajta je preuzet (eurofishhub-objava-${dateStamp}.zip) — sa Admin panelom, bazom i svim funkcijama.`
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
  const isAdmin = !isPresentationMode && (isPrimaryAdmin || isDelegatedAdmin);
  // In Presentation Mode, simulate the exact permissions of the selected demo persona (never leak Super Admin powers into demo personas)
  const effectiveIsAdmin = isPresentationMode ? false : isAdmin;
  const moderatorCountries = useMemo(
    () =>
      (myModeratorProfile?.countries || [])
        .map((c) => c.trim().toUpperCase())
        .filter((c) => c.length >= 2),
    [myModeratorProfile]
  );
  const isModerator = !isPresentationMode && !isAdmin && moderatorCountries.length > 0;
  const canModeratePanel = isAdmin || isModerator;
  const canModerateCountry = useCallback(
    (countryCode?: string) => {
      if (isAdmin) return true;
      if (!isModerator) return false;
      const code = (countryCode || 'RS').trim().toUpperCase();
      return moderatorCountries.includes(code);
    },
    [isAdmin, isModerator, moderatorCountries]
  );

  const enabledCountryCodes = useMemo(
    () => normalizeEnabledCountries(appSettings.enabledCountries),
    [appSettings.enabledCountries]
  );
  const enabledCountrySet = useMemo(() => new Set(enabledCountryCodes), [enabledCountryCodes]);
  const activeLanguageCodes = useMemo(
    () => getActiveLanguagesForCountries(enabledCountryCodes),
    [enabledCountryCodes]
  );
  const activeLanguageOptions = useMemo(() => {
    const allowed = new Set(activeLanguageCodes);
    return LANGUAGES.filter((l) => allowed.has(l.code));
  }, [activeLanguageCodes]);

  useEffect(() => {
    if (activeLanguageCodes.length > 0 && !activeLanguageCodes.includes(lang)) {
      setLang('sr');
    }
  }, [activeLanguageCodes, lang, setLang]);

  useEffect(() => {
    if (enabledCountryCodes.length <= 1) {
      if (activeAdCountryCode !== enabledCountryCodes[0]) {
        setActiveAdCountryCode(enabledCountryCodes[0]);
      }
    } else if (
      activeAdCountryCode !== 'ALL' &&
      !enabledCountrySet.has(activeAdCountryCode.toUpperCase())
    ) {
      setActiveAdCountryCode(enabledCountryCodes[0]);
    }
  }, [enabledCountryCodes, enabledCountrySet, activeAdCountryCode]);

  const enabledStations = useMemo(() => {
    if (isPresentationMode) {
      return stations;
    }
    const filtered = stations.filter(
      (s) =>
        s.isCustom ||
        s.id === 'gps_current' ||
        enabledCountrySet.has((s.countryCode || 'RS').toUpperCase())
    );
    return filtered.length > 0 ? filtered : stations;
  }, [stations, enabledCountrySet, isPresentationMode]);

  const activeStation = useMemo(
    () => enabledStations.find((s) => s.id === activeStationId) || enabledStations[0],
    [enabledStations, activeStationId]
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

  const liveDischargeIdsRef = useRef<Set<string>>(new Set());
  const glofasFetchedIdsRef = useRef<Set<string>>(new Set());

  // Live RHMZ Srbije & European Hydrometeorological Atlas hydrological data sync
  const handleRefreshRhmz = useCallback(async (forceRefresh = false) => {
    setRhmzLoading(true);
    try {
      const [rhmzResp, euResp] = await Promise.all([
        fetchRhmzSerbiaStations(forceRefresh),
        fetchEuropeanHydroStations(),
      ]);

      const rhmzList = rhmzResp?.stations || [];
      const rhmzMap = new Map(rhmzList.map((u) => [u.stationId, u]));
      const euMap = new Map((euResp?.stations || []).map((u) => [u.stationId, u]));

      const normalizeRiverKey = (name: string): string =>
        name
          .split(/[\/&]/)[0]
          .trim()
          .toLowerCase()
          .replace(/č|ć/g, 'c')
          .replace(/š/g, 's')
          .replace(/ž/g, 'z')
          .replace(/đ/g, 'dj');

      // RHMZ gauge 42050 (tamis-pancevo) measures Danube water level at Pančevo (backwater);
      // its discharge belongs to the Danube (~4000+ m³/s), never to Tamiš (~30-150 m³/s).
      const isDanubeBackwaterTamisGauge = (stationId?: string) => stationId === 'tamis-pancevo';

      const findSameRiverLiveDischarge = (riverName: string): number | undefined => {
        const key = normalizeRiverKey(riverName);
        if (!key) return undefined;
        for (const reading of rhmzList) {
          if (isDanubeBackwaterTamisGauge(reading.stationId)) continue;
          if (
            normalizeRiverKey(reading.river) === key &&
            typeof reading.dischargeM3s === 'number' &&
            Number.isFinite(reading.dischargeM3s) &&
            reading.dischargeM3s > 0
          ) {
            return reading.dischargeM3s;
          }
        }
        return undefined;
      };

      const findSameRiverLiveWaterTemp = (riverName: string): number | undefined => {
        const key = normalizeRiverKey(riverName);
        if (!key) return undefined;
        for (const reading of rhmzList) {
          if (isDanubeBackwaterTamisGauge(reading.stationId)) continue;
          if (
            normalizeRiverKey(reading.river) === key &&
            typeof reading.waterTempC === 'number' &&
            Number.isFinite(reading.waterTempC)
          ) {
            return reading.waterTempC;
          }
        }
        return undefined;
      };

      if (rhmzMap.size > 0 || euMap.size > 0) {
        setStations((prev) => {
          const prevMap = new Map(prev.map((s) => [s.id, s]));
          return prev.map((st) => {
            const rhmz = rhmzMap.get(st.id);
            const eu = euMap.get(st.id);

            if (rhmz) {
              const nextDelta = rhmz.delta24hCm;
              const nextLevel = rhmz.waterLevelCm;
              const nextTrend =
                nextDelta >= 5 ? 'porast' : nextDelta <= -5 ? 'opadanje' : 'stagnira';
              const nextTemp =
                rhmz.waterTempC ?? findSameRiverLiveWaterTemp(st.river) ?? st.waterTempC;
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
              const safeDirectQ =
                isDanubeBackwaterTamisGauge(st.id) &&
                typeof rhmz.dischargeM3s === 'number' &&
                rhmz.dischargeM3s > 600
                  ? undefined
                  : rhmz.dischargeM3s;
              const liveQ = safeDirectQ ?? findSameRiverLiveDischarge(st.river);
              if (liveQ !== undefined) {
                liveDischargeIdsRef.current.add(st.id);
              }
              return {
                ...st,
                waterLevelCm: nextLevel,
                delta24hCm: nextDelta,
                trend: nextTrend,
                waterTempC: nextTemp,
                dischargeM3s: liveQ ?? st.dischargeM3s,
                floodWarningCm: rhmz.floodWarningCm ?? st.floodWarningCm,
                dataSource:
                  st.id === 'tamis-secanj'
                    ? 'RHMZ Sečanj (uspor brane Tomaševac)'
                    : st.id === 'tamis-pancevo'
                      ? 'RHMZ Pančevo (uspor Dunava)'
                      : rhmzResp?.source || 'RHMZ Srbije',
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
              if (eu.dischargeM3s !== undefined) {
                liveDischargeIdsRef.current.add(st.id);
              }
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

            // Live RHMZ interpolation / single-anchor sync for intermediate river stretches & tributaries
            if (st.upstreamRhmzId || st.downstreamRhmzId) {
              const up = st.upstreamRhmzId
                ? rhmzMap.get(st.upstreamRhmzId) ??
                  (st.upstreamRhmzId === 'tamis-secanj' ? rhmzMap.get('tamis-jasa-tomic') : undefined)
                : undefined;
              const down = st.downstreamRhmzId ? rhmzMap.get(st.downstreamRhmzId) : undefined;
              if (up || down) {
                const w =
                  typeof st.rhmzWeight === 'number'
                    ? Math.min(1, Math.max(0, st.rhmzWeight))
                    : 0.5;
                const nextLevel =
                  up && down
                    ? Math.round(up.waterLevelCm * (1 - w) + down.waterLevelCm * w)
                    : (up || down)!.waterLevelCm;
                const nextDelta =
                  up && down
                    ? Math.round(up.delta24hCm * (1 - w) + down.delta24hCm * w)
                    : (up || down)!.delta24hCm;
                const nextTrend =
                  nextDelta >= 5 ? 'porast' : nextDelta <= -5 ? 'opadanje' : 'stagnira';
                const upTemp = up?.waterTempC;
                const downTemp = down?.waterTempC;
                const sameRiverTemp = findSameRiverLiveWaterTemp(st.river);
                const nextTemp =
                  upTemp !== undefined && downTemp !== undefined
                    ? Number((upTemp * (1 - w) + downTemp * w).toFixed(1))
                    : upTemp ?? downTemp ?? sameRiverTemp ?? st.waterTempC;

                // Discharge resolution:
                // 1) Same-river free-flowing stretch with both live discharges -> weighted average
                // 2) Same-river single anchor or upstream RHMZ station on the same river
                // 3) Immediate upstream seed fallback for same-river stretches (refined by live GloFAS on active selection)
                // Small tributaries referencing a different parent river skip parent discharge so GloFAS fills their own flow.
                const stRiverKey = normalizeRiverKey(st.river);
                const upSameRiver = Boolean(
                  up &&
                    !isDanubeBackwaterTamisGauge(up.stationId) &&
                    normalizeRiverKey(up.river) === stRiverKey
                );
                const downSameRiver = Boolean(
                  down &&
                    !isDanubeBackwaterTamisGauge(down.stationId) &&
                    normalizeRiverKey(down.river) === stRiverKey
                );
                const upLiveQ = upSameRiver ? up?.dischargeM3s : undefined;
                const downLiveQ = downSameRiver ? down?.dischargeM3s : undefined;

                let liveResolvedQ: number | undefined;
                if (upLiveQ !== undefined && downLiveQ !== undefined) {
                  liveResolvedQ = Number((upLiveQ * (1 - w) + downLiveQ * w).toFixed(1));
                } else if (upLiveQ !== undefined) {
                  liveResolvedQ = upLiveQ;
                } else if (downLiveQ !== undefined) {
                  liveResolvedQ = downLiveQ;
                } else if (upSameRiver || downSameRiver || stRiverKey === 'tamis') {
                  liveResolvedQ = findSameRiverLiveDischarge(st.river);
                }

                if (liveResolvedQ !== undefined) {
                  liveDischargeIdsRef.current.add(st.id);
                }

                let seedFallbackQ: number | undefined;
                if (liveResolvedQ === undefined && (upSameRiver || downSameRiver || stRiverKey === 'tamis')) {
                  const upPrevQ =
                    upSameRiver && st.upstreamRhmzId
                      ? prevMap.get(st.upstreamRhmzId)?.dischargeM3s
                      : undefined;
                  const downPrevQ =
                    downSameRiver && st.downstreamRhmzId
                      ? prevMap.get(st.downstreamRhmzId)?.dischargeM3s
                      : undefined;
                  if (upPrevQ !== undefined && downPrevQ !== undefined) {
                    seedFallbackQ = Number((upPrevQ * (1 - w) + downPrevQ * w).toFixed(1));
                  } else {
                    seedFallbackQ =
                      upPrevQ ??
                      downPrevQ ??
                      (stRiverKey === 'tamis'
                        ? prevMap.get('tamis-jasa-tomic')?.dischargeM3s ??
                          prevMap.get('tamis-secanj')?.dischargeM3s
                        : undefined);
                  }
                }

                const nextDischarge = liveResolvedQ ?? st.dischargeM3s ?? seedFallbackQ;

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
                const srcLabel =
                  up && down
                    ? `RHMZ procena (${up.stationName} ↔ ${down.stationName})`
                    : down && isDanubeBackwaterTamisGauge(down.stationId)
                      ? 'RHMZ Pančevo (uspor Dunava)'
                      : up && up.stationId === 'tamis-secanj'
                        ? 'RHMZ Sečanj (uspor brane Tomaševac)'
                        : up && up.stationId === 'tamis-jasa-tomic' && stRiverKey === 'tamis'
                          ? 'RHMZ Jaša Tomić (slobodan tok Tamiša)'
                          : `RHMZ (${(up || down)!.stationName})`;
                return {
                  ...st,
                  waterLevelCm: nextLevel,
                  delta24hCm: nextDelta,
                  trend: nextTrend,
                  waterTempC: nextTemp,
                  dischargeM3s: nextDischarge,
                  dataSource: srcLabel,
                  history7d: nextHistory,
                };
              }
            }

            return st;
          });
        });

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

  // Automatic live Open-Meteo GloFAS discharge fallback for any active river/tributary/canal
  // when RHMZ/EU didn't supply a live Q (m³/s) measurement (patches ONLY dischargeM3s, never waterLevelCm).
  useEffect(() => {
    if (!activeStation) return;
    const { id: stationId, lat, lng, waterBodyType, waterTempC } = activeStation;
    if (waterBodyType === 'lake') return;
    if (liveDischargeIdsRef.current.has(stationId) || glofasFetchedIdsRef.current.has(stationId)) {
      return;
    }
    glofasFetchedIdsRef.current.add(stationId);
    let cancelled = false;

    fetchLiveRiverDischarge(lat, lng, waterTempC)
      .then((hydro) => {
        if (cancelled || !hydro) return;
        if (liveDischargeIdsRef.current.has(stationId)) return;
        if (typeof hydro.dischargeM3s === 'number' && Number.isFinite(hydro.dischargeM3s) && hydro.dischargeM3s > 0) {
          setStations((prev) =>
            prev.map((st) =>
              st.id === stationId ? { ...st, dischargeM3s: hydro.dischargeM3s } : st
            )
          );
        }
      })
      .catch(() => {
        // Keep upstream/seed discharge if GloFAS is temporarily unreachable
      });

    return () => {
      cancelled = true;
    };
  }, [
    activeStation?.id,
    activeStation?.lat,
    activeStation?.lng,
    activeStation?.waterBodyType,
    activeStation?.waterTempC,
  ]);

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
            region: data.region ? String(data.region) : undefined,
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
            ...parseShopSponsorExtras(data),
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
            region: data.region ? String(data.region) : undefined,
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
          const category = parseClassifiedCategory(data.category);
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
            adType: parseClassifiedAdType(data.adType),
            category,
            ...parseClassifiedExtras(data),
            title: String(data.title || ''),
            description: String(data.description || ''),
            priceRsd: Number(data.priceRsd || 0),
            currency: data.currency === 'EUR' ? 'EUR' : 'RSD',
            phone: String(data.phone || ''),
            hasViber: Boolean(data.hasViber),
            hasWhatsApp: Boolean(data.hasWhatsApp),
            countryCode: data.countryCode ? String(data.countryCode) : undefined,
            countryName: data.countryName ? String(data.countryName) : undefined,
            region: data.region ? String(data.region) : undefined,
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
      (error) => {
        console.error('[classified_ads] list error:', error);
      }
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
            region: data.region ? String(data.region) : undefined,
            city: String(data.city || ''),
            fishSpecies: String(data.fishSpecies || ''),
            dailyTicketPrice: Number(data.dailyTicketPrice || 0),
            currency: data.currency === 'EUR' ? 'EUR' : 'RSD',
            rulesAndConditions: String(data.rulesAndConditions || ''),
            facilities: data.facilities ? String(data.facilities) : undefined,
            amenities: Array.isArray(data.amenities)
              ? (data.amenities.filter((x): x is CommercialWaterAmenity => typeof x === 'string') as CommercialWaterAmenity[])
              : undefined,
            fishingRegime:
              data.fishingRegime === 'uhvati_i_pusti' ||
              data.fishingRegime === 'otkup_nosenje' ||
              data.fishingRegime === 'kombinovano'
                ? (data.fishingRegime as CommercialWaterRegime)
                : undefined,
            hostTips: data.hostTips ? String(data.hostTips) : undefined,
            pegCount: typeof data.pegCount === 'number' ? data.pegCount : undefined,
            maxRods: typeof data.maxRods === 'number' ? data.maxRods : undefined,
            lakeRecord: data.lakeRecord ? String(data.lakeRecord) : undefined,
            mandatoryGear: data.mandatoryGear ? String(data.mandatoryGear) : undefined,
            reservationRequired:
              typeof data.reservationRequired === 'boolean' ? data.reservationRequired : undefined,
            phone: String(data.phone || ''),
            lat: typeof data.lat === 'number' ? data.lat : undefined,
            lng: typeof data.lng === 'number' ? data.lng : undefined,
            photoDataUrl: data.photoDataUrl ? String(data.photoDataUrl) : undefined,
            rulesAccepted: typeof data.rulesAccepted === 'boolean' ? data.rulesAccepted : undefined,
            legalDeclarationAccepted:
              typeof data.legalDeclarationAccepted === 'boolean'
                ? data.legalDeclarationAccepted
                : undefined,
            legalDeclarationAtIso: data.legalDeclarationAt?.toDate
              ? (data.legalDeclarationAt.toDate() as Date).toISOString()
              : undefined,
            legalDisclaimerVersion: data.legalDisclaimerVersion
              ? String(data.legalDisclaimerVersion)
              : undefined,
            promoBannerRequested: Boolean(data.promoBannerRequested),
            promoBannerActive: Boolean(data.promoBannerActive),
            promoBannerTagline: data.promoBannerTagline
              ? String(data.promoBannerTagline)
              : undefined,
            promoBannerDurationDays:
              typeof data.promoBannerDurationDays === 'number'
                ? data.promoBannerDurationDays
                : undefined,
            promoBannerExpiresAtIso: data.promoBannerExpiresAt?.toDate
              ? (data.promoBannerExpiresAt.toDate() as Date).toISOString()
              : undefined,
            promoBannerClicks:
              typeof data.promoBannerClicks === 'number' ? data.promoBannerClicks : 0,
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

    const waterCamerasQuery = query(
      collection(db, 'water_cameras'),
      where('approvalStatus', '==', 'approved'),
      where('isPublic', '==', true)
    );
    const unsubWaterCameras = onSnapshot(
      waterCamerasQuery,
      (snapshot) => {
        const items: WaterCamera[] = snapshot.docs.map((d) => {
          const data = d.data();
          const createdTs = data.createdAt?.toDate ? (data.createdAt.toDate() as Date) : null;
          return {
            id: d.id,
            ownerId: String(data.ownerId || ''),
            authorName: String(data.authorName || 'Revir'),
            waterId: data.waterId ? String(data.waterId) : undefined,
            waterName: String(data.waterName || ''),
            countryCode: data.countryCode ? String(data.countryCode) : 'RS',
            city: data.city ? String(data.city) : undefined,
            cameraLabel: String(data.cameraLabel || ''),
            streamMode: (data.streamMode as PublicCameraStreamMode) || 'youtube_live',
            streamUrl: String(data.streamUrl || ''),
            refreshSec: typeof data.refreshSec === 'number' ? data.refreshSec : undefined,
            notes: data.notes ? String(data.notes) : undefined,
            lat: typeof data.lat === 'number' ? data.lat : undefined,
            lng: typeof data.lng === 'number' ? data.lng : undefined,
            showOnMap: data.showOnMap !== false,
            approvalStatus:
              data.approvalStatus === 'rejected'
                ? 'rejected'
                : data.approvalStatus === 'pending'
                  ? 'pending'
                  : 'approved',
            isPublic: data.isPublic !== false,
            publicViewDeclarationAccepted: data.publicViewDeclarationAccepted === true,
            createdAtIso: createdTs ? createdTs.toISOString() : undefined,
          };
        });
        setPublicWaterCameras(items);
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'water_cameras')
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
            region: data.region ? String(data.region) : undefined,
            city: String(data.city || ''),
            ...(typeof data.lat === 'number' ? { lat: data.lat } : {}),
            ...(typeof data.lng === 'number' ? { lng: data.lng } : {}),
            showOnMap: typeof data.showOnMap === 'boolean' ? data.showOnMap : true,
            eventDate: String(data.eventDate || ''),
            gatheringTime: data.gatheringTime ? String(data.gatheringTime) : undefined,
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
            competitionSponsors: parseCompetitionSponsors(data.competitionSponsors),
            liveStreamLinks: parseCompetitionLiveLinks(data.liveStreamLinks),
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
            supporterBadge: data.supporterBadge === true,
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
            region: data.region ? String(data.region) : undefined,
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
            region: data.region ? String(data.region) : undefined,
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
            lat: typeof data.lat === 'number' && Number.isFinite(data.lat) ? data.lat : undefined,
            lng: typeof data.lng === 'number' && Number.isFinite(data.lng) ? data.lng : undefined,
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
      unsubWaterCameras();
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

  // Targeted official announcements bar in Forum & Chat
  useEffect(() => {
    const annQuery = isAdmin
      ? collection(db, 'chat_announcements')
      : query(collection(db, 'chat_announcements'), where('isActive', '==', true));
    const validAudiences = new Set<ChatAnnouncementAudience>([
      'all',
      'members',
      'associations',
      'organizers',
      'sponsors',
      'wardens',
    ]);
    const unsub = onSnapshot(
      annQuery,
      (snap) => {
        const items: ChatAnnouncement[] = snap.docs.map((d) => {
          const data = d.data();
          const createdTs = data.createdAt?.toDate ? (data.createdAt.toDate() as Date) : null;
          const updatedTs = data.updatedAt?.toDate ? (data.updatedAt.toDate() as Date) : null;
          const rawAudiences: ChatAnnouncementAudience[] = Array.isArray(data.audiences)
            ? data.audiences.filter((a: unknown): a is ChatAnnouncementAudience =>
                typeof a === 'string' && validAudiences.has(a as ChatAnnouncementAudience)
              )
            : [];
          const sev: ChatAnnouncementSeverity =
            data.severity === 'urgent' || data.severity === 'important' ? data.severity : 'info';
          return {
            id: d.id,
            title: String(data.title || ''),
            body: String(data.body || ''),
            countryCode: String(data.countryCode || 'ALL').toUpperCase(),
            audiences: rawAudiences.length > 0 ? rawAudiences : ['all'],
            severity: sev,
            isActive: Boolean(data.isActive),
            authorEmail: String(data.authorEmail || ''),
            createdAtIso: createdTs ? createdTs.toISOString() : undefined,
            updatedAtIso: updatedTs ? updatedTs.toISOString() : undefined,
          };
        });
        items.sort((a, b) => (b.createdAtIso || '').localeCompare(a.createdAtIso || ''));
        setChatAnnouncements(items);
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'chat_announcements')
    );
    return () => unsub();
  }, [isAdmin]);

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
          const expTs = data.expiresAt as Timestamp | undefined;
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
            expiresAtIso:
              (data.expiresAtIso ? String(data.expiresAtIso) : undefined) ||
              (expTs?.toDate ? expTs.toDate().toISOString() : undefined),
            expiresAtMs: expTs?.toMillis ? expTs.toMillis() : undefined,
            impressionsCount: typeof data.impressionsCount === 'number' ? data.impressionsCount : 0,
            clicksCount: typeof data.clicksCount === 'number' ? data.clicksCount : 0,
            sourceCollection: 'sponsor_banners',
            createdBy: String(data.createdBy || ''),
          };
        });
        setSponsorBanners(items);
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'sponsor_banners')
    );
    return unsubBanners;
  }, [isAdmin]);

  // Primary vs Delegated Admin, Country Moderator & Staff Invites Listeners
  useEffect(() => {
    if (!authReady || !user || !user.email) {
      setDelegatedAdmins([]);
      setIsDelegatedAdmin(false);
      setCountryModerators([]);
      setMyModeratorProfile(null);
      setStaffInvites([]);
      return;
    }
    const emailLower = user.email.trim().toLowerCase();
    const isVerified = Boolean(
      isAdmin || user.emailVerified
    );
    if (!isVerified) {
      setDelegatedAdmins([]);
      setIsDelegatedAdmin(false);
      setCountryModerators([]);
      setMyModeratorProfile(null);
      setStaffInvites([]);
      return;
    }
    if (isPrimaryAdmin) {
      setIsDelegatedAdmin(false);
      setMyModeratorProfile(null);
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
              inviteCode: data.inviteCode ? String(data.inviteCode) : undefined,
              createdAtIso: createdTs ? createdTs.toISOString() : undefined,
            };
          });
          setDelegatedAdmins(items);
        },
        (error) => handleFirestoreError(error, OperationType.LIST, 'admin_roles')
      );
      const unsubMods = onSnapshot(
        collection(db, 'moderator_roles'),
        (snapshot) => {
          const items: CountryModeratorEntry[] = snapshot.docs.map((d) => {
            const data = d.data();
            const createdTs = data.createdAt?.toDate ? (data.createdAt.toDate() as Date) : null;
            return {
              email: String(data.email || d.id),
              countries: Array.isArray(data.countries)
                ? data.countries.map((c: unknown) => String(c).toUpperCase())
                : [],
              grantedBy: String(data.grantedBy || ''),
              note: data.note ? String(data.note) : undefined,
              inviteCode: data.inviteCode ? String(data.inviteCode) : undefined,
              createdAtIso: createdTs ? createdTs.toISOString() : undefined,
            };
          });
          setCountryModerators(items);
        },
        (error) => handleFirestoreError(error, OperationType.LIST, 'moderator_roles')
      );
      const unsubInvites = onSnapshot(
        collection(db, 'staff_invites'),
        (snapshot) => {
          const items: StaffInviteEntry[] = snapshot.docs.map((d) => {
            const data = d.data();
            const createdTs = data.createdAt?.toDate ? (data.createdAt.toDate() as Date) : null;
            const usedTs = data.usedAt?.toDate ? (data.usedAt.toDate() as Date) : null;
            return {
              code: String(data.code || d.id),
              email: String(data.email || ''),
              role: data.role === 'admin' ? 'admin' : 'moderator',
              countries: Array.isArray(data.countries)
                ? data.countries.map((c: unknown) => String(c).toUpperCase())
                : [],
              status:
                data.status === 'used'
                  ? 'used'
                  : data.status === 'revoked'
                    ? 'revoked'
                    : 'pending',
              grantedBy: String(data.grantedBy || ''),
              note: data.note ? String(data.note) : undefined,
              createdAtIso: createdTs ? createdTs.toISOString() : undefined,
              usedAtIso: usedTs ? usedTs.toISOString() : undefined,
              usedByUid: data.usedByUid ? String(data.usedByUid) : undefined,
            };
          });
          items.sort((a, b) => (b.createdAtIso || '').localeCompare(a.createdAtIso || ''));
          setStaffInvites(items);
        },
        (error) => handleFirestoreError(error, OperationType.LIST, 'staff_invites')
      );
      return () => {
        unsubRoles();
        unsubMods();
        unsubInvites();
      };
    }

    setDelegatedAdmins([]);
    setCountryModerators([]);
    setStaffInvites([]);
    const unsubMyRole = onSnapshot(
      doc(db, 'admin_roles', emailLower),
      (snap) => {
        setIsDelegatedAdmin(snap.exists());
      },
      () => {
        setIsDelegatedAdmin(false);
      }
    );
    const unsubMyMod = onSnapshot(
      doc(db, 'moderator_roles', emailLower),
      (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          setMyModeratorProfile({
            email: String(data.email || snap.id),
            countries: Array.isArray(data.countries)
              ? data.countries.map((c: unknown) => String(c).toUpperCase())
              : [],
            grantedBy: String(data.grantedBy || ''),
            note: data.note ? String(data.note) : undefined,
            inviteCode: data.inviteCode ? String(data.inviteCode) : undefined,
          });
        } else {
          setMyModeratorProfile(null);
        }
      },
      () => {
        setMyModeratorProfile(null);
      }
    );
    return () => {
      unsubMyRole();
      unsubMyMod();
    };
  }, [authReady, user, isPrimaryAdmin]);

  // Admin & Country Moderator listeners for competitions, sponsors, wardens, reports & organizations
  useEffect(() => {
    if (!authReady || !canModeratePanel) {
      setAdminCloudCompetitions([]);
      setAdminCloudShops([]);
      setAdminWardenProfiles([]);
      setAdminClassifiedReports([]);
      setAdminShopReports([]);
      setAdminCompetitionReports([]);
      setAdminWaterReports([]);
      setAdminArchivedClassifieds([]);
      setAdminCloudWaters([]);
      setAdminCloudWaterCameras([]);
      setAdminAiModerationLogs([]);
      setSecurityBans([]);
      setSecurityAuditLogs([]);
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
            ...parseShopSponsorExtras(data),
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
            gatheringTime: data.gatheringTime ? String(data.gatheringTime) : undefined,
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
            competitionSponsors: parseCompetitionSponsors(data.competitionSponsors),
            liveStreamLinks: parseCompetitionLiveLinks(data.liveStreamLinks),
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
            supporterBadge: data.supporterBadge === true,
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
          const category = parseClassifiedCategory(data.category);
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
            adType: parseClassifiedAdType(data.adType),
            category,
            ...parseClassifiedExtras(data),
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

    const unsubAdminWaterReports = onSnapshot(
      collection(db, 'commercial_water_reports'),
      (snapshot) => {
        const items: CommercialWaterReport[] = snapshot.docs.map((d) => {
          const data = d.data();
          const createdTs = data.createdAt?.toDate ? (data.createdAt.toDate() as Date) : null;
          return {
            id: d.id,
            waterId: String(data.waterId || ''),
            waterName: String(data.waterName || ''),
            waterOwnerId: String(data.waterOwnerId || ''),
            reporterId: String(data.reporterId || ''),
            reporterName: String(data.reporterName || 'Ribolovac'),
            reason: (data.reason as CommercialWaterReportReason) || 'netacni_podaci',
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
        setAdminWaterReports(items);
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'commercial_water_reports')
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
            region: data.region ? String(data.region) : undefined,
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
            region: data.region ? String(data.region) : undefined,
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

    const unsubAdminAiLogs = isAdmin
      ? onSnapshot(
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
        )
      : () => {
          setAdminAiModerationLogs([]);
        };

    const unsubAdminAiAgentAudit = isAdmin
      ? onSnapshot(
          query(collection(db, 'ai_agent_audit_logs'), orderBy('createdAt', 'desc'), limit(50)),
          (snapshot) => {
            const items: AiAgentAuditLogEntry[] = snapshot.docs.map((d) => {
              const data = d.data();
              const createdTs = data.createdAt?.toDate ? (data.createdAt.toDate() as Date) : null;
              return {
                id: d.id,
                action: String(data.action || ''),
                summary: String(data.summary || ''),
                status:
                  data.status === 'failed' || data.status === 'rejected'
                    ? data.status
                    : 'executed',
                mode: data.mode === 'auto' ? 'auto' : 'confirm',
                actorEmail: String(data.actorEmail || ''),
                createdAtIso: createdTs ? createdTs.toISOString() : undefined,
              };
            });
            setAdminAiAgentAuditLogs(items);
          },
          () => setAdminAiAgentAuditLogs([])
        )
      : () => {
          setAdminAiAgentAuditLogs([]);
        };

    const unsubSecurityBans = isAdmin
      ? onSnapshot(
          collection(db, 'security_bans'),
          (snapshot) => {
            const items: SecurityBanRecord[] = snapshot.docs.map((d) => {
              const data = d.data();
              const createdTs = data.createdAt?.toDate ? (data.createdAt.toDate() as Date) : null;
              const updatedTs = data.updatedAt?.toDate ? (data.updatedAt.toDate() as Date) : null;
              return {
                id: d.id,
                targetType: (data.targetType as SecurityBanTargetType) || 'email',
                targetValue: String(data.targetValue || ''),
                targetHash: String(data.targetHash || ''),
                durationMode: (data.durationMode as SecurityBanDuration) || '7d',
                expiresAtIso: data.expiresAtIso ? String(data.expiresAtIso) : undefined,
                reason: String(data.reason || ''),
                active: Boolean(data.active),
                createdBy: String(data.createdBy || ''),
                createdAtIso: createdTs ? createdTs.toISOString() : undefined,
                updatedAtIso: updatedTs ? updatedTs.toISOString() : undefined,
              };
            });
            items.sort((a, b) => (b.createdAtIso || '').localeCompare(a.createdAtIso || ''));
            setSecurityBans(items);
          },
          (error) => handleFirestoreError(error, OperationType.LIST, 'security_bans')
        )
      : () => {
          setSecurityBans([]);
        };

    const unsubSecurityAuditLogs = isAdmin
      ? onSnapshot(
          collection(db, 'security_audit_logs'),
          (snapshot) => {
            const items: SecurityAuditLogEntry[] = snapshot.docs.map((d) => {
              const data = d.data();
              const createdTs = data.createdAt?.toDate ? (data.createdAt.toDate() as Date) : null;
              return {
                id: d.id,
                action: String(data.action || ''),
                target: String(data.target || ''),
                details: data.details ? String(data.details) : '',
                actorEmail: String(data.actorEmail || ''),
                actorUid: String(data.actorUid || ''),
                createdAtIso: createdTs ? createdTs.toISOString() : undefined,
              };
            });
            items.sort((a, b) => (b.createdAtIso || '').localeCompare(a.createdAtIso || ''));
            setSecurityAuditLogs(items.slice(0, 120));
          },
          (error) => handleFirestoreError(error, OperationType.LIST, 'security_audit_logs')
        )
      : () => {
          setSecurityAuditLogs([]);
        };

    const unsubAdminWaterCameras = onSnapshot(
      collection(db, 'water_cameras'),
      (snapshot) => {
        const items: WaterCamera[] = snapshot.docs.map((d) => {
          const data = d.data();
          const createdTs = data.createdAt?.toDate ? (data.createdAt.toDate() as Date) : null;
          return {
            id: d.id,
            ownerId: String(data.ownerId || ''),
            authorName: String(data.authorName || 'Revir'),
            waterId: data.waterId ? String(data.waterId) : undefined,
            waterName: String(data.waterName || ''),
            countryCode: data.countryCode ? String(data.countryCode) : 'RS',
            city: data.city ? String(data.city) : undefined,
            cameraLabel: String(data.cameraLabel || ''),
            streamMode: (data.streamMode as PublicCameraStreamMode) || 'youtube_live',
            streamUrl: String(data.streamUrl || ''),
            refreshSec: typeof data.refreshSec === 'number' ? data.refreshSec : undefined,
            notes: data.notes ? String(data.notes) : undefined,
            lat: typeof data.lat === 'number' ? data.lat : undefined,
            lng: typeof data.lng === 'number' ? data.lng : undefined,
            showOnMap: data.showOnMap !== false,
            approvalStatus:
              data.approvalStatus === 'approved'
                ? 'approved'
                : data.approvalStatus === 'rejected'
                  ? 'rejected'
                  : 'pending',
            isPublic: data.isPublic !== false,
            publicViewDeclarationAccepted: data.publicViewDeclarationAccepted === true,
            createdAtIso: createdTs ? createdTs.toISOString() : undefined,
          };
        });
        setAdminCloudWaterCameras(items);
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'water_cameras')
    );

    const unsubAdminWaters = isAdmin
      ? onSnapshot(
          collection(db, 'commercial_waters'),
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
                region: data.region ? String(data.region) : undefined,
                city: String(data.city || ''),
                fishSpecies: String(data.fishSpecies || ''),
                dailyTicketPrice: Number(data.dailyTicketPrice || 0),
                currency: data.currency === 'EUR' ? 'EUR' : 'RSD',
                rulesAndConditions: String(data.rulesAndConditions || ''),
                facilities: data.facilities ? String(data.facilities) : undefined,
                amenities: Array.isArray(data.amenities)
                  ? (data.amenities.filter((x): x is CommercialWaterAmenity => typeof x === 'string') as CommercialWaterAmenity[])
                  : undefined,
                fishingRegime:
                  data.fishingRegime === 'uhvati_i_pusti' ||
                  data.fishingRegime === 'otkup_nosenje' ||
                  data.fishingRegime === 'kombinovano'
                    ? (data.fishingRegime as CommercialWaterRegime)
                    : undefined,
                hostTips: data.hostTips ? String(data.hostTips) : undefined,
                pegCount: typeof data.pegCount === 'number' ? data.pegCount : undefined,
                maxRods: typeof data.maxRods === 'number' ? data.maxRods : undefined,
                lakeRecord: data.lakeRecord ? String(data.lakeRecord) : undefined,
                mandatoryGear: data.mandatoryGear ? String(data.mandatoryGear) : undefined,
                reservationRequired:
                  typeof data.reservationRequired === 'boolean' ? data.reservationRequired : undefined,
                phone: String(data.phone || ''),
                lat: typeof data.lat === 'number' ? data.lat : undefined,
                lng: typeof data.lng === 'number' ? data.lng : undefined,
                photoDataUrl: data.photoDataUrl ? String(data.photoDataUrl) : undefined,
                rulesAccepted: typeof data.rulesAccepted === 'boolean' ? data.rulesAccepted : undefined,
                legalDeclarationAccepted:
                  typeof data.legalDeclarationAccepted === 'boolean'
                    ? data.legalDeclarationAccepted
                    : undefined,
                legalDeclarationAtIso: data.legalDeclarationAt?.toDate
                  ? (data.legalDeclarationAt.toDate() as Date).toISOString()
                  : undefined,
                legalDisclaimerVersion: data.legalDisclaimerVersion
                  ? String(data.legalDisclaimerVersion)
                  : undefined,
                promoBannerRequested: Boolean(data.promoBannerRequested),
                promoBannerActive: Boolean(data.promoBannerActive),
                promoBannerTagline: data.promoBannerTagline
                  ? String(data.promoBannerTagline)
                  : undefined,
                promoBannerDurationDays:
                  typeof data.promoBannerDurationDays === 'number'
                    ? data.promoBannerDurationDays
                    : undefined,
                promoBannerExpiresAtIso: data.promoBannerExpiresAt?.toDate
                  ? (data.promoBannerExpiresAt.toDate() as Date).toISOString()
                  : undefined,
                promoBannerClicks:
                  typeof data.promoBannerClicks === 'number' ? data.promoBannerClicks : 0,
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
            items.sort((a, b) => (b.createdAtIso || '').localeCompare(a.createdAtIso || ''));
            setAdminCloudWaters(items);
          },
          (error) => handleFirestoreError(error, OperationType.LIST, 'commercial_waters')
        )
      : () => setAdminCloudWaters([]);

    return () => {
      unsubAdminShops();
      unsubAdminComps();
      unsubAdminWardens();
      unsubAdminReports();
      unsubAdminShopReports();
      unsubAdminCompReports();
      unsubAdminWaterReports();
      unsubAdminArchivedAds();
      unsubAdminFederations();
      unsubAdminOrganizers();
      unsubAdminAiLogs();
      unsubAdminAiAgentAudit();
      unsubSecurityBans();
      unsubSecurityAuditLogs();
      unsubAdminWaterCameras();
      unsubAdminWaters();
    };
  }, [authReady, canModeratePanel, isAdmin, locale]);

  // Zero-PII Ban Lock check (Device ID for guests + UID/Email for signed-in users; admin is always immune)
  useEffect(() => {
    if (!authReady) return;
    if (isAdmin) {
      setActiveClientBan(null);
      return;
    }
    let cancelled = false;
    const verifyLocks = async () => {
      try {
        const deviceId = getOrCreateDeviceId();
        const candidatePromises: Promise<string>[] = [buildBanLockDocId('device', deviceId)];
        if (user?.uid) candidatePromises.push(buildBanLockDocId('uid', user.uid));
        if (user?.email) candidatePromises.push(buildBanLockDocId('email', user.email));
        const lockIds = await Promise.all(candidatePromises);
        const snaps = await Promise.all(
          lockIds.map((id) => getDoc(doc(db, 'security_ban_locks', id)).catch(() => null))
        );
        if (cancelled) return;
        for (const snap of snaps) {
          if (snap && snap.exists()) {
            const data = snap.data();
            const lock: SecurityBanLock = {
              id: snap.id,
              targetType: (data.targetType as SecurityBanTargetType) || 'device',
              durationMode: (data.durationMode as SecurityBanDuration) || '7d',
              expiresAtIso: data.expiresAtIso ? String(data.expiresAtIso) : undefined,
              active: Boolean(data.active),
            };
            if (isBanCurrentlyActive(lock)) {
              setActiveClientBan(lock);
              return;
            }
          }
        }
        setActiveClientBan(null);
      } catch {
        // Fail open on transient offline reads
      }
    };
    void verifyLocks();
    return () => {
      cancelled = true;
    };
  }, [authReady, isAdmin, user?.uid, user?.email]);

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
      setMySentWaterReservations([]);
      setIncomingWaterReservations([]);
      setMySentWaterFeedback([]);
      setIncomingWaterFeedback([]);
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
      setCloudPrivateCameras([]);
      setMyCloudWaterCameras([]);
      return;
    }

    const syncUserProfileAndGuestData = async () => {
      if (authRegistrationInFlightRef.current) return;
      if (migratedForUidRef.current === user.uid) return;
      migratedForUidRef.current = user.uid;

      const isPrimaryAdminAccount =
        (user.email || '').trim().toLowerCase() === SUPER_ADMIN_EMAIL.toLowerCase();
      const userRef = doc(db, 'users', user.uid);
      try {
        const userSnap = await getDoc(userRef);
        if (userSnap.exists()) {
          setPendingProfileSetup(null);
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
        } else if (isPrimaryAdminAccount) {
          // Primary Admin ALWAYS enters straight in even on a 100% empty Firestore database
          setPendingProfileSetup(null);
          await setDoc(userRef, {
            ownerId: user.uid,
            displayName: (user.displayName || 'Admin').slice(0, 80),
            email: (user.email || SUPER_ADMIN_EMAIL).trim().toLowerCase().slice(0, 128),
            accountRole: 'angler',
            approvalStatus: 'active',
            trialEndsAt: Timestamp.fromMillis(Date.now() + 30 * 24 * 60 * 60 * 1000),
            defaultStationId: activeStationId.slice(0, 64),
            preferredLanguage: lang,
            preferredCountryCode: activeAdCountryCode,
            muteShopOffers: notificationPrefs.muteShopOffers,
            muteWardenAlerts: notificationPrefs.muteWardenAlerts,
            muteAssocAlerts: notificationPrefs.muteAssocAlerts,
            muteCommunityAlerts: notificationPrefs.muteCommunityAlerts,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } else {
          // Non-admin user without a Firestore profile yet MUST select their role first in AuthModal
          migratedForUidRef.current = null;
          setPendingProfileSetup({
            uid: user.uid,
            email: (user.email || '').trim().toLowerCase(),
            displayName: (user.displayName || '').trim(),
            provider: user.providerData.some((p) => p.providerId === 'google.com')
              ? 'google'
              : 'email',
          });
          setIsAuthModalOpen(true);
          return;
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
          durationHours: Math.min(720, Math.max(0, Number(ses.durationHours || 0))),
          catchesCount: ses.catchesCount,
          totalWeightKg: ses.totalWeightKg,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        if (ses.endedAt) payload.endedAt = ses.endedAt.slice(0, 40);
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
        isAdmin || user.emailVerified
      );

      const guestShops = localShops.filter((s) => s.ownerId === 'local');
      if (canWritePublic && guestShops.length > 0) {
        for (const sh of guestShops) {
          if (!sh.rulesAccepted || !sh.legalDeclarationAccepted) {
            continue;
          }
          const id = safeId(sh.id, 'shop');
          const cleanGuestTaxId = (sh.taxId || '').trim().slice(0, 40);
          const payload: Record<string, unknown> = {
            ownerId: user.uid,
            name: sh.name.slice(0, 100),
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
          if (cleanGuestTaxId) payload.taxId = cleanGuestTaxId;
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
          if (ad.brand) payload.brand = ad.brand.trim().slice(0, 60);
          if (ad.tradePossible) payload.tradePossible = true;
          if (ad.hasViber) payload.hasViber = true;
          if (ad.hasWhatsApp) payload.hasWhatsApp = true;
          if (ad.countryCode) payload.countryCode = ad.countryCode.slice(0, 8);
          if (ad.countryName) payload.countryName = ad.countryName.slice(0, 80);
          if (ad.region) payload.region = ad.region.trim().slice(0, 80);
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
            rulesAccepted: true,
            legalDeclarationAccepted: true,
            legalDeclarationAt: serverTimestamp(),
            legalDisclaimerVersion: 'v1',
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
            hideExactGps: typeof data.hideExactGps === 'boolean' ? data.hideExactGps : undefined,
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
            waterCategory: data.waterCategory ? (String(data.waterCategory) as GearItem['waterCategory']) : undefined,
            rod: data.rod ? String(data.rod) : undefined,
            reel: data.reel ? String(data.reel) : undefined,
            mainLine: data.mainLine ? String(data.mainLine) : undefined,
            leader: data.leader ? String(data.leader) : undefined,
            hook: data.hook ? String(data.hook) : undefined,
            rigSystem: data.rigSystem ? String(data.rigSystem) : undefined,
            bait: data.bait ? String(data.bait) : undefined,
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
            endedAt: data.endedAt ? String(data.endedAt) : undefined,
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
          const category = parseClassifiedCategory(data.category);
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
            adType: parseClassifiedAdType(data.adType),
            category,
            ...parseClassifiedExtras(data),
            title: String(data.title || ''),
            description: String(data.description || ''),
            priceRsd: Number(data.priceRsd || 0),
            currency: data.currency === 'EUR' ? 'EUR' : 'RSD',
            phone: String(data.phone || ''),
            hasViber: Boolean(data.hasViber),
            hasWhatsApp: Boolean(data.hasWhatsApp),
            countryCode: data.countryCode ? String(data.countryCode) : undefined,
            countryName: data.countryName ? String(data.countryName) : undefined,
            region: data.region ? String(data.region) : undefined,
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
      (error) => {
        console.error('[classified_ads:mine] list error:', error);
      }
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
            region: data.region ? String(data.region) : undefined,
            city: String(data.city || ''),
            fishSpecies: String(data.fishSpecies || ''),
            dailyTicketPrice: Number(data.dailyTicketPrice || 0),
            currency: data.currency === 'EUR' ? 'EUR' : 'RSD',
            rulesAndConditions: String(data.rulesAndConditions || ''),
            facilities: data.facilities ? String(data.facilities) : undefined,
            amenities: Array.isArray(data.amenities)
              ? (data.amenities.filter((x): x is CommercialWaterAmenity => typeof x === 'string') as CommercialWaterAmenity[])
              : undefined,
            fishingRegime:
              data.fishingRegime === 'uhvati_i_pusti' ||
              data.fishingRegime === 'otkup_nosenje' ||
              data.fishingRegime === 'kombinovano'
                ? (data.fishingRegime as CommercialWaterRegime)
                : undefined,
            hostTips: data.hostTips ? String(data.hostTips) : undefined,
            pegCount: typeof data.pegCount === 'number' ? data.pegCount : undefined,
            maxRods: typeof data.maxRods === 'number' ? data.maxRods : undefined,
            lakeRecord: data.lakeRecord ? String(data.lakeRecord) : undefined,
            mandatoryGear: data.mandatoryGear ? String(data.mandatoryGear) : undefined,
            reservationRequired:
              typeof data.reservationRequired === 'boolean' ? data.reservationRequired : undefined,
            phone: String(data.phone || ''),
            lat: typeof data.lat === 'number' ? data.lat : undefined,
            lng: typeof data.lng === 'number' ? data.lng : undefined,
            photoDataUrl: data.photoDataUrl ? String(data.photoDataUrl) : undefined,
            rulesAccepted: typeof data.rulesAccepted === 'boolean' ? data.rulesAccepted : undefined,
            legalDeclarationAccepted:
              typeof data.legalDeclarationAccepted === 'boolean'
                ? data.legalDeclarationAccepted
                : undefined,
            legalDeclarationAtIso: data.legalDeclarationAt?.toDate
              ? (data.legalDeclarationAt.toDate() as Date).toISOString()
              : undefined,
            legalDisclaimerVersion: data.legalDisclaimerVersion
              ? String(data.legalDisclaimerVersion)
              : undefined,
            promoBannerRequested: Boolean(data.promoBannerRequested),
            promoBannerActive: Boolean(data.promoBannerActive),
            promoBannerTagline: data.promoBannerTagline
              ? String(data.promoBannerTagline)
              : undefined,
            promoBannerDurationDays:
              typeof data.promoBannerDurationDays === 'number'
                ? data.promoBannerDurationDays
                : undefined,
            promoBannerExpiresAtIso: data.promoBannerExpiresAt?.toDate
              ? (data.promoBannerExpiresAt.toDate() as Date).toISOString()
              : undefined,
            promoBannerClicks:
              typeof data.promoBannerClicks === 'number' ? data.promoBannerClicks : 0,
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

    const mapReservationDoc = (d: { id: string; data: () => Record<string, any> }): CommercialWaterReservation => {
      const data = d.data();
      const createdTs = data.createdAt?.toDate ? (data.createdAt.toDate() as Date) : null;
      return {
        id: d.id,
        waterId: String(data.waterId || ''),
        waterName: String(data.waterName || ''),
        waterOwnerId: String(data.waterOwnerId || ''),
        organizerEntityId: data.organizerEntityId ? String(data.organizerEntityId) : undefined,
        anglerId: String(data.anglerId || ''),
        anglerName: String(data.anglerName || 'Ribolovac'),
        anglerPhone: String(data.anglerPhone || ''),
        arrivalDate: String(data.arrivalDate || ''),
        duration: (data.duration as CommercialWaterReservationDuration) || 'dnevno',
        anglersCount: Number(data.anglersCount || 1),
        preferredPeg: data.preferredPeg ? String(data.preferredPeg) : undefined,
        requestedExtras: Array.isArray(data.requestedExtras)
          ? (data.requestedExtras.filter((x: unknown): x is CommercialWaterReservationExtra => typeof x === 'string') as CommercialWaterReservationExtra[])
          : undefined,
        note: data.note ? String(data.note) : undefined,
        legalAccepted: Boolean(data.legalAccepted),
        status:
          data.status === 'confirmed' || data.status === 'rejected' || data.status === 'cancelled'
            ? (data.status as CommercialWaterReservationStatus)
            : 'pending',
        hostReply: data.hostReply ? String(data.hostReply) : undefined,
        createdAtIso: createdTs ? createdTs.toISOString() : undefined,
        createdAtLabel: createdTs
          ? createdTs.toLocaleDateString(locale, { day: 'numeric', month: 'short' })
          : undefined,
      };
    };

    const unsubMySentWaterReservations = onSnapshot(
      query(collection(db, 'commercial_water_reservations'), where('anglerId', '==', user.uid)),
      (snapshot) => {
        setMySentWaterReservations(snapshot.docs.map(mapReservationDoc));
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'commercial_water_reservations')
    );

    const unsubIncomingWaterReservations = onSnapshot(
      query(collection(db, 'commercial_water_reservations'), where('waterOwnerId', '==', user.uid)),
      (snapshot) => {
        setIncomingWaterReservations(snapshot.docs.map(mapReservationDoc));
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'commercial_water_reservations')
    );

    const mapFeedbackDoc = (d: { id: string; data: () => Record<string, any> }): CommercialWaterPrivateFeedback => {
      const data = d.data();
      const createdTs = data.createdAt?.toDate ? (data.createdAt.toDate() as Date) : null;
      return {
        id: d.id,
        waterId: String(data.waterId || ''),
        waterName: String(data.waterName || ''),
        waterOwnerId: String(data.waterOwnerId || ''),
        senderId: String(data.senderId || ''),
        senderName: String(data.senderName || 'Ribolovac'),
        senderPhone: data.senderPhone ? String(data.senderPhone) : undefined,
        rating: typeof data.rating === 'number' ? data.rating : undefined,
        message: String(data.message || ''),
        legalAccepted: Boolean(data.legalAccepted),
        isReadByOwner: Boolean(data.isReadByOwner),
        createdAtIso: createdTs ? createdTs.toISOString() : undefined,
        createdAtLabel: createdTs
          ? createdTs.toLocaleDateString(locale, { day: 'numeric', month: 'short' })
          : undefined,
      };
    };

    const unsubMySentWaterFeedback = onSnapshot(
      query(collection(db, 'commercial_water_feedback'), where('senderId', '==', user.uid)),
      (snapshot) => {
        setMySentWaterFeedback(snapshot.docs.map(mapFeedbackDoc));
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'commercial_water_feedback')
    );

    const unsubIncomingWaterFeedback = onSnapshot(
      query(collection(db, 'commercial_water_feedback'), where('waterOwnerId', '==', user.uid)),
      (snapshot) => {
        setIncomingWaterFeedback(snapshot.docs.map(mapFeedbackDoc));
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'commercial_water_feedback')
    );

    const myPrivateCamerasPath = `users/${user.uid}/private_cameras`;
    const unsubPrivateCameras = onSnapshot(
      collection(db, myPrivateCamerasPath),
      (snapshot) => {
        const items: PrivateCamera[] = snapshot.docs.map((d) => {
          const data = d.data();
          const createdTs = data.createdAt?.toDate ? (data.createdAt.toDate() as Date) : null;
          return {
            id: d.id,
            ownerId: String(data.ownerId || user.uid),
            name: String(data.name || ''),
            locationLabel: data.locationLabel ? String(data.locationLabel) : undefined,
            appBrand: (data.appBrand as CameraAppBrand) || 'icsee',
            streamMode: (data.streamMode as CameraStreamMode) || 'app_launch',
            streamUrl: data.streamUrl ? String(data.streamUrl) : undefined,
            refreshSec: typeof data.refreshSec === 'number' ? data.refreshSec : undefined,
            lat: typeof data.lat === 'number' ? data.lat : undefined,
            lng: typeof data.lng === 'number' ? data.lng : undefined,
            showOnPrivateMap: Boolean(data.showOnPrivateMap),
            notes: data.notes ? String(data.notes) : undefined,
            createdAtIso: createdTs ? createdTs.toISOString() : undefined,
          };
        });
        setCloudPrivateCameras(items);
        setLocalPrivateCameras(items);
        try {
          localStorage.setItem(LOCAL_PRIVATE_CAMERAS_KEY, JSON.stringify(items));
        } catch {
          // Ignore quota
        }
      },
      (error) => handleFirestoreError(error, OperationType.LIST, myPrivateCamerasPath)
    );

    const myWaterCamerasQuery = query(
      collection(db, 'water_cameras'),
      where('ownerId', '==', user.uid)
    );
    const unsubMyWaterCameras = onSnapshot(
      myWaterCamerasQuery,
      (snapshot) => {
        const items: WaterCamera[] = snapshot.docs.map((d) => {
          const data = d.data();
          const createdTs = data.createdAt?.toDate ? (data.createdAt.toDate() as Date) : null;
          return {
            id: d.id,
            ownerId: String(data.ownerId || user.uid),
            authorName: String(data.authorName || 'Revir'),
            waterId: data.waterId ? String(data.waterId) : undefined,
            waterName: String(data.waterName || ''),
            countryCode: data.countryCode ? String(data.countryCode) : 'RS',
            city: data.city ? String(data.city) : undefined,
            cameraLabel: String(data.cameraLabel || ''),
            streamMode: (data.streamMode as PublicCameraStreamMode) || 'youtube_live',
            streamUrl: String(data.streamUrl || ''),
            refreshSec: typeof data.refreshSec === 'number' ? data.refreshSec : undefined,
            notes: data.notes ? String(data.notes) : undefined,
            lat: typeof data.lat === 'number' ? data.lat : undefined,
            lng: typeof data.lng === 'number' ? data.lng : undefined,
            showOnMap: data.showOnMap !== false,
            approvalStatus:
              data.approvalStatus === 'approved'
                ? 'approved'
                : data.approvalStatus === 'rejected'
                  ? 'rejected'
                  : 'pending',
            isPublic: data.isPublic !== false,
            publicViewDeclarationAccepted: data.publicViewDeclarationAccepted === true,
            createdAtIso: createdTs ? createdTs.toISOString() : undefined,
          };
        });
        setMyCloudWaterCameras(items);
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'water_cameras')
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
            region: data.region ? String(data.region) : undefined,
            city: String(data.city || ''),
            ...(typeof data.lat === 'number' ? { lat: data.lat } : {}),
            ...(typeof data.lng === 'number' ? { lng: data.lng } : {}),
            showOnMap: typeof data.showOnMap === 'boolean' ? data.showOnMap : true,
            eventDate: String(data.eventDate || ''),
            gatheringTime: data.gatheringTime ? String(data.gatheringTime) : undefined,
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
            competitionSponsors: parseCompetitionSponsors(data.competitionSponsors),
            liveStreamLinks: parseCompetitionLiveLinks(data.liveStreamLinks),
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
            supporterBadge: data.supporterBadge === true,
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
            ...parseShopSponsorExtras(data),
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
            region: data.region ? String(data.region) : undefined,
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
            region: data.region ? String(data.region) : undefined,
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
          try {
            localStorage.removeItem(LOCAL_WATER_PRESENCE_KEY);
          } catch {
            // ignore
          }
          return;
        }
        const data = snap.data();
        const updTs = data.updatedAt?.toDate ? (data.updatedAt.toDate() as Date) : null;
        const expTs = data.expiresAt?.toDate ? (data.expiresAt.toDate() as Date) : null;
        const entry: WaterPresenceEntry = {
          id: snap.id,
          ownerId: String(data.ownerId || user.uid),
          displayName: String(data.displayName || user.displayName || 'Ribolovac'),
          isOnWater: Boolean(data.isOnWater),
          waterName: String(data.waterName || ''),
          city: data.city ? String(data.city) : undefined,
          countryCode: data.countryCode ? String(data.countryCode) : undefined,
          assocName: data.assocName ? String(data.assocName) : undefined,
          note: data.note ? String(data.note) : undefined,
          lat: typeof data.lat === 'number' && Number.isFinite(data.lat) ? data.lat : undefined,
          lng: typeof data.lng === 'number' && Number.isFinite(data.lng) ? data.lng : undefined,
          updatedAtIso: updTs ? updTs.toISOString() : undefined,
          expiresAtIso: expTs ? expTs.toISOString() : undefined,
        };
        setMyWaterPresence(entry);
        try {
          if (entry.isOnWater) {
            localStorage.setItem(LOCAL_WATER_PRESENCE_KEY, JSON.stringify(entry));
          } else {
            localStorage.removeItem(LOCAL_WATER_PRESENCE_KEY);
          }
        } catch {
          // ignore
        }
      },
      (error) => handleFirestoreError(error, OperationType.GET, myPresencePath)
    );

    const mapOnWaterChatDocs = (
      docs: Array<{ id: string; data: () => Record<string, unknown> }>
    ): OnWaterDirectMessage[] =>
      docs.map((d) => {
        const data = d.data();
        const createdRaw = data.createdAt as { toDate?: () => Date } | undefined;
        const createdTs = createdRaw?.toDate ? createdRaw.toDate() : null;
        return {
          id: d.id,
          participants: Array.isArray(data.participants)
            ? data.participants.map((p: unknown) => String(p))
            : [],
          senderId: String(data.senderId || ''),
          senderName: String(data.senderName || 'Ribolovac'),
          recipientId: String(data.recipientId || ''),
          recipientName: String(data.recipientName || 'Ribolovac'),
          text: String(data.text || ''),
          waterName: data.waterName ? String(data.waterName) : undefined,
          createdAtIso: createdTs ? createdTs.toISOString() : new Date().toISOString(),
        };
      });

    let directOnWaterMsgs: OnWaterDirectMessage[] = [];
    let publicOnWaterMsgs: OnWaterDirectMessage[] = [];
    const publishMergedOnWaterChats = () => {
      const mergedMap = new Map<string, OnWaterDirectMessage>();
      for (const m of directOnWaterMsgs) mergedMap.set(m.id, m);
      for (const m of publicOnWaterMsgs) mergedMap.set(m.id, m);
      const merged = Array.from(mergedMap.values()).sort((a, b) =>
        a.createdAtIso.localeCompare(b.createdAtIso)
      );
      setOnWaterMessages(merged);
    };

    const onWaterChatsQuery = query(
      collection(db, 'on_water_chats'),
      where('participants', 'array-contains', user.uid)
    );
    const unsubOnWaterChatsDirect = onSnapshot(
      onWaterChatsQuery,
      (snapshot) => {
        directOnWaterMsgs = mapOnWaterChatDocs(snapshot.docs);
        publishMergedOnWaterChats();
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'on_water_chats')
    );

    const onWaterPublicQuery = query(
      collection(db, 'on_water_chats'),
      where('participants', 'array-contains', PUBLIC_WATER_ROOM_ID)
    );
    const unsubOnWaterChatsPublic = onSnapshot(
      onWaterPublicQuery,
      (snapshot) => {
        publicOnWaterMsgs = mapOnWaterChatDocs(snapshot.docs);
        publishMergedOnWaterChats();
      },
      (error) => handleFirestoreError(error, OperationType.LIST, 'on_water_chats/public')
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
      unsubMySentWaterReservations();
      unsubIncomingWaterReservations();
      unsubMySentWaterFeedback();
      unsubIncomingWaterFeedback();
      unsubPrivateCameras();
      unsubMyWaterCameras();
      unsubMyCompetitions();
      unsubMyTargetInvites();
      unsubMyWardenProfile();
      unsubDelegatedWardens();
      unsubMyAiLogs();
      unsubMyFederations();
      unsubMyOrganizers();
      unsubMyWaterPresence();
      unsubOnWaterChatsDirect();
      unsubOnWaterChatsPublic();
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
          setAppSettings({
            registrationCenterVisibility: 'all',
            enabledCountries: DEFAULT_ENABLED_COUNTRIES,
          });
          return;
        }
        const data = snap.data();
        const vis =
          data.registrationCenterVisibility === 'hidden' ||
          data.registrationCenterVisibility === 'unregistered_only'
            ? data.registrationCenterVisibility
            : 'all';
        const enabledCountries = normalizeEnabledCountries(data.enabledCountries);
        try {
          localStorage.setItem(ENABLED_COUNTRIES_STORAGE_KEY, JSON.stringify(enabledCountries));
        } catch {
          // ignore quota
        }
        const ts = data.updatedAt as Timestamp | undefined;
        const premStartTs = data.premiumModeStartedAt as Timestamp | undefined;
        const tierMode: AppTierMode = data.appTierMode === 'premium' ? 'premium' : 'demo';
        const allowedKeys: PremiumModuleKey[] = [
          'private_cameras',
          'sonar',
          'private_spots',
          'advanced_diary',
        ];
        const parsedLocked: PremiumModuleKey[] = Array.isArray(data.premiumLockedModules)
          ? (data.premiumLockedModules.filter((k: unknown) =>
              allowedKeys.includes(k as PremiumModuleKey)
            ) as PremiumModuleKey[])
          : allowedKeys;
        setAppSettings({
          registrationCenterVisibility: vis,
          enabledCountries,
          publicAppUrl:
            typeof data.publicAppUrl === 'string' && data.publicAppUrl.trim()
              ? data.publicAppUrl.trim()
              : undefined,
          killSwitchAi: Boolean(data.killSwitchAi),
          killSwitchClassifieds: Boolean(data.killSwitchClassifieds),
          killSwitchRegistrations: Boolean(data.killSwitchRegistrations),
          maintenanceBanner:
            typeof data.maintenanceBanner === 'string' && data.maintenanceBanner.trim()
              ? data.maintenanceBanner.trim()
              : undefined,
          appTierMode: tierMode,
          premiumModeStartedAtMs: premStartTs?.toMillis ? premStartTs.toMillis() : null,
          premiumLockedModules: parsedLocked,
          serbiaBankRecipient:
            typeof data.serbiaBankRecipient === 'string' && data.serbiaBankRecipient.trim()
              ? data.serbiaBankRecipient.trim()
              : undefined,
          serbiaBankAccount:
            typeof data.serbiaBankAccount === 'string' && data.serbiaBankAccount.trim()
              ? data.serbiaBankAccount.trim()
              : undefined,
          serbiaPaymentPurpose:
            typeof data.serbiaPaymentPurpose === 'string' && data.serbiaPaymentPurpose.trim()
              ? data.serbiaPaymentPurpose.trim()
              : undefined,
          serbiaDonationPurpose:
            typeof data.serbiaDonationPurpose === 'string' && data.serbiaDonationPurpose.trim()
              ? data.serbiaDonationPurpose.trim()
              : undefined,
          donationsEnabled:
            typeof data.donationsEnabled === 'boolean' ? data.donationsEnabled : true,
          aiAutoApprovePayments: Boolean(data.aiAutoApprovePayments),
          autoPromptSignupOnFirstVisit:
            typeof data.autoPromptSignupOnFirstVisit === 'boolean'
              ? data.autoPromptSignupOnFirstVisit
              : true,
          aiAgentEnabled: Boolean(data.aiAgentEnabled),
          aiAgentMode: data.aiAgentMode === 'auto' ? 'auto' : 'confirm',
          aiAgentPermissions: Array.isArray(data.aiAgentPermissions)
            ? (data.aiAgentPermissions.filter(
                (k: unknown): k is AiAgentPermissionKey =>
                  k === 'approve_accounts' ||
                  k === 'approve_classifieds' ||
                  k === 'approve_competitions' ||
                  k === 'approve_associations' ||
                  k === 'site_care' ||
                  k === 'vip_orders' ||
                  k === 'sponsors_patrons' ||
                  k === 'creative_branding'
              ) as AiAgentPermissionKey[])
            : [],
          aiAgentStandingOrders:
            typeof data.aiAgentStandingOrders === 'string'
              ? data.aiAgentStandingOrders.slice(0, 2000)
              : '',
          aiAgentPatronOrders:
            typeof data.aiAgentPatronOrders === 'string'
              ? data.aiAgentPatronOrders.slice(0, 2000)
              : '',
          aiAgentFocusOrders:
            typeof data.aiAgentFocusOrders === 'string'
              ? data.aiAgentFocusOrders.slice(0, 2000)
              : '',
          patronWelcomeText:
            typeof data.patronWelcomeText === 'string'
              ? data.patronWelcomeText.slice(0, 220)
              : '',
          patronWelcomeSlogan:
            typeof data.patronWelcomeSlogan === 'string'
              ? data.patronWelcomeSlogan.slice(0, 160)
              : '',
          patronWelcomeUrl:
            typeof data.patronWelcomeUrl === 'string'
              ? data.patronWelcomeUrl.slice(0, 300)
              : '',
          siteCustomSlogan:
            typeof data.siteCustomSlogan === 'string'
              ? data.siteCustomSlogan.slice(0, 140)
              : '',
          siteCustomLogoDataUrl:
            typeof data.siteCustomLogoDataUrl === 'string' &&
            data.siteCustomLogoDataUrl.startsWith('data:image/')
              ? data.siteCustomLogoDataUrl.slice(0, 380000)
              : '',
          updatedBy: data.updatedBy ? String(data.updatedBy) : undefined,
          updatedAtIso: ts ? ts.toDate().toISOString() : undefined,
        });
      },
      () => {
        // Default visibility when global settings doc doesn't exist yet
      }
    );

    const unsubPublicStats = onSnapshot(
      doc(db, 'app_settings', 'public_stats'),
      (snap) => {
        if (!snap.exists()) {
          setPublicRegisteredMembersCount(0);
          return;
        }
        const data = snap.data();
        const cnt = Number(data.registeredMembersCount);
        setPublicRegisteredMembersCount(Number.isFinite(cnt) && cnt >= 0 ? Math.floor(cnt) : 0);
      },
      () => {
        // ignore if stats doc doesn't exist yet
      }
    );

    // Public active fishing YouTubers (strictly public card fields — never contains phone)
    const unsubActiveYoutubers = onSnapshot(
      query(collection(db, 'youtuber_profiles'), where('status', '==', 'active')),
      (snap) => {
        const list: YoutuberProfile[] = snap.docs.map((d) => {
          const data = d.data();
          const expTs = data.expiresAt as Timestamp | undefined;
          const createdTs = data.createdAt as Timestamp | undefined;
          return {
            id: d.id,
            ownerId: String(data.ownerId || d.id),
            displayName: String(data.displayName || ''),
            channelName: String(data.channelName || ''),
            channelUrl: String(data.channelUrl || ''),
            shortDescription: String(data.shortDescription || ''),
            logoDataUrl: data.logoDataUrl ? String(data.logoDataUrl) : undefined,
            countryCode: String(data.countryCode || 'RS'),
            status: 'active',
            rulesAccepted: Boolean(data.rulesAccepted),
            expiresAtMs: expTs && typeof expTs.toMillis === 'function' ? expTs.toMillis() : undefined,
            warningsCount: Number(data.warningsCount) || 0,
            createdAtIso: createdTs?.toDate ? createdTs.toDate().toISOString() : undefined,
          };
        });
        setActiveYoutubers(list);
      },
      () => {
        setActiveYoutubers([]);
      }
    );

    return () => {
      unsubRamps();
      unsubPins();
      unsubSettings();
      unsubPublicStats();
      unsubActiveYoutubers();
    };
  }, []);

  // User Profile, Trial, Premium, Private Contact & Own YouTuber listeners
  useEffect(() => {
    if (!authReady || !user) {
      setUserPremiumUntilMs(null);
      setMyUserProfile(null);
      setMyPrivateContact(null);
      setMyYoutuberProfile(null);
      setOrgJoinCodes([]);
      return;
    }
    const unsubProfile = onSnapshot(
      doc(db, 'users', user.uid),
      (snap) => {
        if (!snap.exists()) {
          setUserPremiumUntilMs(null);
          setMyUserProfile(null);
          return;
        }
        const data = snap.data();
        const ts = data.premiumUntil as Timestamp | undefined;
        const premMs = ts && typeof ts.toMillis === 'function' ? ts.toMillis() : undefined;
        const trialTs = data.trialEndsAt as Timestamp | undefined;
        const trialMs = trialTs && typeof trialTs.toMillis === 'function' ? trialTs.toMillis() : undefined;
        const createdTs = data.createdAt as Timestamp | undefined;
        setUserPremiumUntilMs(premMs ?? null);
        const parsedRole: UserAccountRole =
          data.accountRole === 'association' ||
          data.accountRole === 'federation' ||
          data.accountRole === 'commercial' ||
          data.accountRole === 'sponsor' ||
          data.accountRole === 'youtuber'
            ? data.accountRole
            : 'angler';
        const parsedApproval: UserApprovalStatus =
          data.approvalStatus === 'pending_approval' ||
          data.approvalStatus === 'rejected'
            ? data.approvalStatus
            : 'active';
        const warnTs = data.lastWarningAt as Timestamp | undefined;
        setMyUserProfile({
          id: user.uid,
          ownerId: String(data.ownerId || user.uid),
          displayName: String(data.displayName || user.displayName || 'Ribolovac'),
          email: data.email ? String(data.email) : user.email || undefined,
          accountRole: parsedRole,
          approvalStatus: parsedApproval,
          pendingOrgName: data.pendingOrgName ? String(data.pendingOrgName) : undefined,
          preferredCountryCode: data.preferredCountryCode ? String(data.preferredCountryCode) : undefined,
          trialEndsAtMs: trialMs,
          premiumUntilMs: premMs,
          premiumPermanent: Boolean(data.premiumPermanent),
          premiumSource: data.premiumSource ? String(data.premiumSource) : undefined,
          honoraryBadge:
            data.honoraryBadge === 'sponsor' ||
            data.honoraryBadge === 'site_friend' ||
            data.honoraryBadge === 'vip_patron'
              ? data.honoraryBadge
              : 'none',
          honoraryBadgeNote: data.honoraryBadgeNote ? String(data.honoraryBadgeNote) : undefined,
          joinedOrgId: data.joinedOrgId ? String(data.joinedOrgId) : undefined,
          joinedOrgKind:
            data.joinedOrgKind === 'association' ||
            data.joinedOrgKind === 'federation' ||
            data.joinedOrgKind === 'commercial'
              ? data.joinedOrgKind
              : undefined,
          joinedOrgName: data.joinedOrgName ? String(data.joinedOrgName) : undefined,
          joinedOrgCode: data.joinedOrgCode ? String(data.joinedOrgCode) : undefined,
          youtuberWarningsCount: Number(data.youtuberWarningsCount) || 0,
          lastWarningReason: data.lastWarningReason ? String(data.lastWarningReason) : undefined,
          lastWarningAtIso: warnTs?.toDate ? warnTs.toDate().toISOString() : undefined,
          createdAtIso: createdTs?.toDate ? createdTs.toDate().toISOString() : undefined,
        });
      },
      () => {
        setUserPremiumUntilMs(null);
        setMyUserProfile(null);
      }
    );

    const unsubPrivateContact = onSnapshot(
      doc(db, 'user_private_contacts', user.uid),
      (snap) => {
        if (!snap.exists()) {
          setMyPrivateContact(null);
          return;
        }
        const data = snap.data();
        setMyPrivateContact({
          ownerId: String(data.ownerId || user.uid),
          phone: String(data.phone || ''),
          contactChannel: data.contactChannel === 'phone' ? 'phone' : 'viber_whatsapp',
          email: data.email ? String(data.email) : undefined,
          accountRole: (data.accountRole as UserAccountRole) || undefined,
          organizationName: data.organizationName ? String(data.organizationName) : undefined,
        });
      },
      () => setMyPrivateContact(null)
    );

    const unsubMyYoutuber = onSnapshot(
      doc(db, 'youtuber_profiles', user.uid),
      (snap) => {
        if (!snap.exists()) {
          setMyYoutuberProfile(null);
          return;
        }
        const data = snap.data();
        const expTs = data.expiresAt as Timestamp | undefined;
        const archTs = data.archiveExpiresAt as Timestamp | undefined;
        const archivedAtTs = data.archivedAt as Timestamp | undefined;
        const approvedAtTs = data.approvedAt as Timestamp | undefined;
        const warnAtTs = data.lastWarningAt as Timestamp | undefined;
        const createdTs = data.createdAt as Timestamp | undefined;
        setMyYoutuberProfile({
          id: snap.id,
          ownerId: String(data.ownerId || snap.id),
          displayName: String(data.displayName || ''),
          channelName: String(data.channelName || ''),
          channelUrl: String(data.channelUrl || ''),
          pendingChannelUrl: data.pendingChannelUrl ? String(data.pendingChannelUrl) : undefined,
          shortDescription: String(data.shortDescription || ''),
          logoDataUrl: data.logoDataUrl ? String(data.logoDataUrl) : undefined,
          countryCode: String(data.countryCode || 'RS'),
          status:
            data.status === 'active' ||
            data.status === 'archived' ||
            data.status === 'rejected'
              ? data.status
              : 'pending',
          rulesAccepted: Boolean(data.rulesAccepted),
          approvedBy: data.approvedBy ? String(data.approvedBy) : undefined,
          approvedAtIso: approvedAtTs?.toDate ? approvedAtTs.toDate().toISOString() : undefined,
          expiresAtMs: expTs?.toMillis ? expTs.toMillis() : undefined,
          archivedAtIso: archivedAtTs?.toDate ? archivedAtTs.toDate().toISOString() : undefined,
          archiveExpiresAtMs: archTs?.toMillis ? archTs.toMillis() : undefined,
          archivedBy: data.archivedBy ? String(data.archivedBy) : undefined,
          archivedByRole:
            data.archivedByRole === 'agent'
              ? 'agent'
              : data.archivedByRole === 'admin'
                ? 'admin'
                : undefined,
          archiveReason: data.archiveReason ? String(data.archiveReason) : undefined,
          warningsCount: Number(data.warningsCount) || 0,
          lastWarningReason: data.lastWarningReason ? String(data.lastWarningReason) : undefined,
          lastWarningBy: data.lastWarningBy ? String(data.lastWarningBy) : undefined,
          lastWarningAtIso: warnAtTs?.toDate ? warnAtTs.toDate().toISOString() : undefined,
          createdAtIso: createdTs?.toDate ? createdTs.toDate().toISOString() : undefined,
        });
      },
      () => setMyYoutuberProfile(null)
    );

    const unsubOrgJoinCodes = onSnapshot(
      query(collection(db, 'org_join_codes'), where('ownerId', '==', user.uid)),
      (snap) => {
        const list: OrgJoinCodeRecord[] = snap.docs.map((d) => {
          const data = d.data();
          const createdTs = data.createdAt as Timestamp | undefined;
          return {
            id: d.id,
            code: String(data.code || d.id),
            orgKind:
              data.orgKind === 'federation'
                ? 'federation'
                : data.orgKind === 'commercial'
                  ? 'commercial'
                  : 'association',
            orgId: String(data.orgId || ''),
            orgName: String(data.orgName || ''),
            ownerId: String(data.ownerId || ''),
            countryCode: data.countryCode ? String(data.countryCode) : undefined,
            isActive: Boolean(data.isActive),
            createdAtIso: createdTs?.toDate ? createdTs.toDate().toISOString() : undefined,
          };
        });
        setOrgJoinCodes(list);
      },
      () => setOrgJoinCodes([])
    );

    return () => {
      unsubProfile();
      unsubPrivateContact();
      unsubMyYoutuber();
      unsubOrgJoinCodes();
    };
  }, [authReady, user]);

  // Admin & Agent Operations Hub listeners (Partner Accounts, Private Contacts [Admin ONLY], Payments, YouTubers, Reports, Audit Logs)
  useEffect(() => {
    if (!authReady || !user || !canModeratePanel) {
      setAllUserProfiles([]);
      setAllPrivateContacts({});
      setPaymentSubmissions([]);
      setAdminYoutuberProfiles([]);
      setAdminYoutuberReports([]);
      setAdminYoutuberAuditLogs([]);
      return;
    }

    const unsubs: Array<() => void> = [];

    if (isAdmin) {
      unsubs.push(
        onSnapshot(
          collection(db, 'users'),
          (snap) => {
            const list: UserProfileRecord[] = snap.docs.map((d) => {
              const data = d.data();
              const ts = data.premiumUntil as Timestamp | undefined;
              const trialTs = data.trialEndsAt as Timestamp | undefined;
              const warnTs = data.lastWarningAt as Timestamp | undefined;
              const createdTs = data.createdAt as Timestamp | undefined;
              return {
                id: d.id,
                ownerId: String(data.ownerId || d.id),
                displayName: String(data.displayName || 'Ribolovac'),
                email: data.email ? String(data.email) : undefined,
                accountRole:
                  data.accountRole === 'association' ||
                  data.accountRole === 'federation' ||
                  data.accountRole === 'commercial' ||
                  data.accountRole === 'sponsor' ||
                  data.accountRole === 'youtuber'
                    ? data.accountRole
                    : 'angler',
                approvalStatus:
                  data.approvalStatus === 'pending_approval' ||
                  data.approvalStatus === 'rejected'
                    ? data.approvalStatus
                    : 'active',
                pendingOrgName: data.pendingOrgName ? String(data.pendingOrgName) : undefined,
                preferredCountryCode: data.preferredCountryCode ? String(data.preferredCountryCode) : undefined,
                trialEndsAtMs: trialTs?.toMillis ? trialTs.toMillis() : undefined,
                premiumUntilMs: ts?.toMillis ? ts.toMillis() : undefined,
                premiumPermanent: Boolean(data.premiumPermanent),
                subscriptionStatus: data.subscriptionStatus ? String(data.subscriptionStatus) : undefined,
                premiumSource: data.premiumSource ? String(data.premiumSource) : undefined,
                honoraryBadge:
                  data.honoraryBadge === 'sponsor' ||
                  data.honoraryBadge === 'site_friend' ||
                  data.honoraryBadge === 'vip_patron'
                    ? data.honoraryBadge
                    : 'none',
                honoraryBadgeNote: data.honoraryBadgeNote ? String(data.honoraryBadgeNote) : undefined,
                joinedOrgId: data.joinedOrgId ? String(data.joinedOrgId) : undefined,
                joinedOrgName: data.joinedOrgName ? String(data.joinedOrgName) : undefined,
                joinedOrgCode: data.joinedOrgCode ? String(data.joinedOrgCode) : undefined,
                youtuberWarningsCount: Number(data.youtuberWarningsCount) || 0,
                lastWarningReason: data.lastWarningReason ? String(data.lastWarningReason) : undefined,
                lastWarningAtIso: warnTs?.toDate ? warnTs.toDate().toISOString() : undefined,
                createdAtIso: createdTs?.toDate ? createdTs.toDate().toISOString() : undefined,
              };
            });
            setAllUserProfiles(list);
          },
          () => setAllUserProfiles([])
        )
      );

      // Strictly Admin-only private phone numbers
      unsubs.push(
        onSnapshot(
          collection(db, 'user_private_contacts'),
          (snap) => {
            const map: Record<string, UserPrivateContact> = {};
            snap.docs.forEach((d) => {
              const data = d.data();
              map[d.id] = {
                ownerId: String(data.ownerId || d.id),
                phone: String(data.phone || ''),
                contactChannel: data.contactChannel === 'phone' ? 'phone' : 'viber_whatsapp',
                email: data.email ? String(data.email) : undefined,
                accountRole: (data.accountRole as UserAccountRole) || undefined,
                organizationName: data.organizationName ? String(data.organizationName) : undefined,
              };
            });
            setAllPrivateContacts(map);
          },
          () => setAllPrivateContacts({})
        )
      );
    }

    unsubs.push(
      onSnapshot(
        collection(db, 'payment_submissions'),
        (snap) => {
          const list: PaymentSubmissionRecord[] = snap.docs.map((d) => {
            const data = d.data();
            const createdTs = data.createdAt as Timestamp | undefined;
            const revTs = data.reviewedAt as Timestamp | undefined;
            return {
              id: d.id,
              ownerId: String(data.ownerId || ''),
              userEmail: String(data.userEmail || ''),
              userName: String(data.userName || ''),
              accountRole:
                data.accountRole === 'association' ||
                data.accountRole === 'federation' ||
                data.accountRole === 'commercial' ||
                data.accountRole === 'sponsor' ||
                data.accountRole === 'youtuber'
                  ? data.accountRole
                  : 'angler',
              countryCode: String(data.countryCode || 'RS'),
              kind: data.kind === 'donation' ? 'donation' : 'premium',
              method: data.method === 'polar' ? 'polar' : 'serbia_bank',
              amount: Number(data.amount) || 0,
              currency: data.currency === 'EUR' ? 'EUR' : 'RSD',
              referenceCode: String(data.referenceCode || ''),
              payerNote: data.payerNote ? String(data.payerNote) : undefined,
              receiptImageDataUrl: data.receiptImageDataUrl ? String(data.receiptImageDataUrl) : undefined,
              aiCheckStatus:
                data.aiCheckStatus === 'matched' ||
                data.aiCheckStatus === 'mismatch' ||
                data.aiCheckStatus === 'unclear'
                  ? data.aiCheckStatus
                  : 'unverified',
              aiCheckSummary: data.aiCheckSummary ? String(data.aiCheckSummary) : undefined,
              status:
                data.status === 'approved'
                  ? 'approved'
                  : data.status === 'rejected'
                    ? 'rejected'
                    : 'pending',
              reviewedBy: data.reviewedBy ? String(data.reviewedBy) : undefined,
              reviewNote: data.reviewNote ? String(data.reviewNote) : undefined,
              reviewedAtIso: revTs?.toDate ? revTs.toDate().toISOString() : undefined,
              createdAtIso: createdTs?.toDate ? createdTs.toDate().toISOString() : undefined,
            };
          });
          list.sort((a, b) => (b.createdAtIso || '').localeCompare(a.createdAtIso || ''));
          setPaymentSubmissions(list);
        },
        () => setPaymentSubmissions([])
      )
    );

    if (isAdmin) {
      const mapEuDoc = (d: { id: string; data: () => Record<string, unknown> }): EuBillingRequest => {
        const data = d.data();
        const createdTs = data.createdAt as Timestamp | undefined;
        const reviewedTs = data.reviewedAt as Timestamp | undefined;
        const expTs = data.expiresAt as Timestamp | undefined;
        return {
          id: d.id,
          ownerId: String(data.ownerId || ''),
          ownerEmail: data.ownerEmail ? String(data.ownerEmail) : undefined,
          ownerName: data.ownerName ? String(data.ownerName) : undefined,
          planId: (data.planId as EuBillingPlanId) || 'eu_organization',
          countryCode: String(data.countryCode || 'EU'),
          countryName: String(data.countryName || 'Evropa (EU)'),
          title: String(data.title || ''),
          description: String(data.description || ''),
          websiteUrl: data.websiteUrl ? String(data.websiteUrl) : undefined,
          contactInfo: data.contactInfo ? String(data.contactInfo) : undefined,
          city: data.city ? String(data.city) : undefined,
          address: data.address ? String(data.address) : undefined,
          gpsLat: typeof data.gpsLat === 'number' ? data.gpsLat : undefined,
          gpsLng: typeof data.gpsLng === 'number' ? data.gpsLng : undefined,
          fishSpecies: data.fishSpecies ? String(data.fishSpecies) : undefined,
          lakeRules: data.lakeRules ? String(data.lakeRules) : undefined,
          permitPrices: data.permitPrices ? String(data.permitPrices) : undefined,
          bannerImageDataUrl: data.bannerImageDataUrl ? String(data.bannerImageDataUrl) : undefined,
          monthsCount: typeof data.monthsCount === 'number' ? data.monthsCount : undefined,
          totalEurExclVat: typeof data.totalEurExclVat === 'number' ? data.totalEurExclVat : undefined,
          status:
            data.status === 'approved_for_payment' ||
            data.status === 'active' ||
            data.status === 'published' ||
            data.status === 'rejected' ||
            data.status === 'expired' ||
            data.status === 'canceled'
              ? data.status
              : 'pending_review',
          aiReviewNote: data.aiReviewNote ? String(data.aiReviewNote) : undefined,
          aiReviewVerdict:
            data.aiReviewVerdict === 'recommended' ||
            data.aiReviewVerdict === 'needs_attention' ||
            data.aiReviewVerdict === 'flagged'
              ? data.aiReviewVerdict
              : 'pending',
          aiReviewScore: typeof data.aiReviewScore === 'number' ? data.aiReviewScore : undefined,
          adminNote: data.adminNote ? String(data.adminNote) : undefined,
          reviewedBy: data.reviewedBy ? String(data.reviewedBy) : undefined,
          reviewedAtIso: reviewedTs?.toDate ? reviewedTs.toDate().toISOString() : undefined,
          polarOrderId: data.polarOrderId ? String(data.polarOrderId) : undefined,
          polarSubscriptionId: data.polarSubscriptionId ? String(data.polarSubscriptionId) : undefined,
          activatedAtIso: data.activatedAtIso ? String(data.activatedAtIso) : undefined,
          expiresAtIso:
            (data.expiresAtIso ? String(data.expiresAtIso) : undefined) ||
            (expTs?.toDate ? expTs.toDate().toISOString() : undefined),
          expiresAtMs: expTs?.toMillis ? expTs.toMillis() : undefined,
          impressionsCount: typeof data.impressionsCount === 'number' ? data.impressionsCount : 0,
          clicksCount: typeof data.clicksCount === 'number' ? data.clicksCount : 0,
          createdAtIso: createdTs?.toDate ? createdTs.toDate().toISOString() : undefined,
        };
      };

      unsubs.push(
        onSnapshot(
          collection(db, 'eu_billing_requests'),
          (snap) => {
            const list = snap.docs.map((d) => mapEuDoc(d));
            list.sort((a, b) => (b.createdAtIso || '').localeCompare(a.createdAtIso || ''));
            setAdminEuBillingRequests(list);
          },
          () => setAdminEuBillingRequests([])
        )
      );

      unsubs.push(
        onSnapshot(
          collection(db, 'donations'),
          (snap) => {
            const list: EuDonationRecord[] = snap.docs.map((d) => {
              const data = d.data();
              const createdTs = data.createdAt as Timestamp | undefined;
              return {
                id: d.id,
                ownerId: String(data.ownerId || ''),
                donorName: String(data.donorName || 'Podržavalac'),
                donorEmail: data.donorEmail ? String(data.donorEmail) : undefined,
                countryCode: data.countryCode ? String(data.countryCode) : undefined,
                amountEur: Number(data.amountEur || 0),
                currency: 'EUR',
                competitionId: data.competitionId ? String(data.competitionId) : undefined,
                competitionTitle: data.competitionTitle ? String(data.competitionTitle) : undefined,
                polarOrderId: data.polarOrderId ? String(data.polarOrderId) : undefined,
                note: data.note ? String(data.note) : undefined,
                status: data.status === 'paid' ? 'paid' : 'pending',
                createdAtIso: createdTs?.toDate ? createdTs.toDate().toISOString() : undefined,
              };
            });
            list.sort((a, b) => (b.createdAtIso || '').localeCompare(a.createdAtIso || ''));
            setAdminEuDonations(list);
          },
          () => setAdminEuDonations([])
        )
      );
    }

    unsubs.push(
      onSnapshot(
        collection(db, 'youtuber_profiles'),
        (snap) => {
          const list: YoutuberProfile[] = snap.docs.map((d) => {
            const data = d.data();
            const expTs = data.expiresAt as Timestamp | undefined;
            const archTs = data.archiveExpiresAt as Timestamp | undefined;
            const archivedAtTs = data.archivedAt as Timestamp | undefined;
            const approvedAtTs = data.approvedAt as Timestamp | undefined;
            const warnAtTs = data.lastWarningAt as Timestamp | undefined;
            const createdTs = data.createdAt as Timestamp | undefined;
            return {
              id: d.id,
              ownerId: String(data.ownerId || d.id),
              displayName: String(data.displayName || ''),
              channelName: String(data.channelName || ''),
              channelUrl: String(data.channelUrl || ''),
              pendingChannelUrl: data.pendingChannelUrl ? String(data.pendingChannelUrl) : undefined,
              shortDescription: String(data.shortDescription || ''),
              logoDataUrl: data.logoDataUrl ? String(data.logoDataUrl) : undefined,
              countryCode: String(data.countryCode || 'RS'),
              status:
                data.status === 'active' ||
                data.status === 'archived' ||
                data.status === 'rejected'
                  ? data.status
                  : 'pending',
              rulesAccepted: Boolean(data.rulesAccepted),
              approvedBy: data.approvedBy ? String(data.approvedBy) : undefined,
              approvedAtIso: approvedAtTs?.toDate ? approvedAtTs.toDate().toISOString() : undefined,
              expiresAtMs: expTs?.toMillis ? expTs.toMillis() : undefined,
              archivedAtIso: archivedAtTs?.toDate ? archivedAtTs.toDate().toISOString() : undefined,
              archiveExpiresAtMs: archTs?.toMillis ? archTs.toMillis() : undefined,
              archivedBy: data.archivedBy ? String(data.archivedBy) : undefined,
              archivedByRole:
                data.archivedByRole === 'agent'
                  ? 'agent'
                  : data.archivedByRole === 'admin'
                    ? 'admin'
                    : undefined,
              archiveReason: data.archiveReason ? String(data.archiveReason) : undefined,
              warningsCount: Number(data.warningsCount) || 0,
              lastWarningReason: data.lastWarningReason ? String(data.lastWarningReason) : undefined,
              lastWarningBy: data.lastWarningBy ? String(data.lastWarningBy) : undefined,
              lastWarningAtIso: warnAtTs?.toDate ? warnAtTs.toDate().toISOString() : undefined,
              createdAtIso: createdTs?.toDate ? createdTs.toDate().toISOString() : undefined,
            };
          });
          list.sort((a, b) => (b.createdAtIso || '').localeCompare(a.createdAtIso || ''));
          setAdminYoutuberProfiles(list);
        },
        () => setAdminYoutuberProfiles([])
      )
    );

    unsubs.push(
      onSnapshot(
        collection(db, 'youtuber_reports'),
        (snap) => {
          const list: YoutuberReport[] = snap.docs.map((d) => {
            const data = d.data();
            const createdTs = data.createdAt as Timestamp | undefined;
            return {
              id: d.id,
              youtuberUid: String(data.youtuberUid || ''),
              channelName: String(data.channelName || ''),
              countryCode: String(data.countryCode || 'RS'),
              reporterUid: String(data.reporterUid || ''),
              reporterName: String(data.reporterName || ''),
              reason: String(data.reason || ''),
              status:
                data.status === 'reviewed'
                  ? 'reviewed'
                  : data.status === 'dismissed'
                    ? 'dismissed'
                    : 'open',
              reviewedBy: data.reviewedBy ? String(data.reviewedBy) : undefined,
              createdAtIso: createdTs?.toDate ? createdTs.toDate().toISOString() : undefined,
            };
          });
          list.sort((a, b) => (b.createdAtIso || '').localeCompare(a.createdAtIso || ''));
          setAdminYoutuberReports(list);
        },
        () => setAdminYoutuberReports([])
      )
    );

    unsubs.push(
      onSnapshot(
        collection(db, 'youtuber_audit_logs'),
        (snap) => {
          const list: YoutuberAuditLogEntry[] = snap.docs.map((d) => {
            const data = d.data();
            const createdTs = data.createdAt as Timestamp | undefined;
            return {
              id: d.id,
              actorUid: String(data.actorUid || ''),
              actorEmail: String(data.actorEmail || ''),
              actorRole: data.actorRole === 'agent' ? 'agent' : 'admin',
              action: String(data.action || 'warning') as YoutuberAuditLogEntry['action'],
              targetUid: String(data.targetUid || ''),
              channelName: String(data.channelName || ''),
              countryCode: String(data.countryCode || 'RS'),
              reason: data.reason ? String(data.reason) : undefined,
              durationDays: typeof data.durationDays === 'number' ? data.durationDays : undefined,
              createdAtIso: createdTs?.toDate ? createdTs.toDate().toISOString() : undefined,
            };
          });
          list.sort((a, b) => (b.createdAtIso || '').localeCompare(a.createdAtIso || ''));
          setAdminYoutuberAuditLogs(list);
        },
        () => setAdminYoutuberAuditLogs([])
      )
    );

    return () => {
      unsubs.forEach((fn) => fn());
    };
  }, [authReady, user, isAdmin, canModeratePanel]);

  // Unified Single-Use Access Codes & Organization Batch Requests listeners
  useEffect(() => {
    if (!authReady || !user) {
      setAccessCodes([]);
      setOrgCodeRequests([]);
      return;
    }
    const codesQuery = isAdmin
      ? collection(db, 'access_codes')
      : query(collection(db, 'access_codes'), where('orgOwnerId', '==', user.uid));
    const reqsQuery = isAdmin
      ? collection(db, 'org_code_requests')
      : query(collection(db, 'org_code_requests'), where('ownerId', '==', user.uid));

    const unsubCodes = onSnapshot(
      codesQuery,
      (snap) => {
        const list: AccessCodeRecord[] = snap.docs.map((d) => {
          const data = d.data();
          const createdTs = data.createdAt as Timestamp | undefined;
          const usedTs = data.usedAt as Timestamp | undefined;
          const dur = Number(data.durationDays);
          const safeDur: AccessCodeDurationDays =
            dur === 60 || dur === 90 || dur === 180 || dur === 365 || dur === 36500 ? dur : 30;
          const parsedKind: AccessCodeKind =
            data.kind === 'sponsor_ad' ||
            data.kind === 'org_association' ||
            data.kind === 'org_federation' ||
            data.kind === 'org_commercial' ||
            data.kind === 'org_warden'
              ? data.kind
              : 'premium_user';
          const parsedSponsorTier: SponsorCodeTier | undefined =
            data.sponsorTier === 'vip'
              ? 'vip'
              : data.sponsorTier === 'shop'
                ? 'shop'
                : data.sponsorTier === 'standard'
                  ? 'standard'
                  : undefined;
          return {
            id: d.id,
            code: String(data.code || d.id),
            kind: parsedKind,
            durationDays: safeDur,
            sponsorTier: parsedSponsorTier,
            status:
              data.status === 'used'
                ? 'used'
                : data.status === 'revoked'
                  ? 'revoked'
                  : 'active',
            label: data.label ? String(data.label) : undefined,
            orgKind:
              data.orgKind === 'association' ||
              data.orgKind === 'federation' ||
              data.orgKind === 'commercial'
                ? data.orgKind
                : undefined,
            orgId: data.orgId ? String(data.orgId) : undefined,
            orgName: data.orgName ? String(data.orgName) : undefined,
            orgOwnerId: data.orgOwnerId ? String(data.orgOwnerId) : undefined,
            requestId: data.requestId ? String(data.requestId) : undefined,
            issuedByEmail: String(data.issuedByEmail || ''),
            permanent: Boolean(data.permanent),
            maxUses: Number(data.maxUses) > 0 ? Number(data.maxUses) : 1,
            useCount: Number(data.useCount) || 0,
            usedByUids: Array.isArray(data.usedByUids)
              ? data.usedByUids.map((x: unknown) => String(x))
              : undefined,
            usedByUid: data.usedByUid ? String(data.usedByUid) : undefined,
            usedByEmail: data.usedByEmail ? String(data.usedByEmail) : undefined,
            usedTargetId: data.usedTargetId ? String(data.usedTargetId) : undefined,
            usedAtIso: usedTs?.toDate ? usedTs.toDate().toISOString() : undefined,
            createdAtIso: createdTs?.toDate ? createdTs.toDate().toISOString() : undefined,
          };
        });
        list.sort((a, b) => (b.createdAtIso || '').localeCompare(a.createdAtIso || ''));
        setAccessCodes(list);
      },
      () => {
        setAccessCodes([]);
      }
    );

    const unsubReqs = onSnapshot(
      reqsQuery,
      (snap) => {
        const list: OrgCodeRequestRecord[] = snap.docs.map((d) => {
          const data = d.data();
          const createdTs = data.createdAt as Timestamp | undefined;
          const dur = Number(data.durationDays);
          const safeDur: AccessCodeDurationDays =
            dur === 60 || dur === 180 || dur === 365 ? dur : 30;
          return {
            id: d.id,
            orgKind:
              data.orgKind === 'federation'
                ? 'federation'
                : data.orgKind === 'commercial'
                  ? 'commercial'
                  : 'association',
            orgId: String(data.orgId || ''),
            orgName: String(data.orgName || ''),
            ownerId: String(data.ownerId || ''),
            ownerName: String(data.ownerName || ''),
            quantity: Math.max(1, Math.min(100, Number(data.quantity) || 1)),
            durationDays: safeDur,
            note: data.note ? String(data.note) : undefined,
            status:
              data.status === 'approved'
                ? 'approved'
                : data.status === 'rejected'
                  ? 'rejected'
                  : 'pending',
            reviewedBy: data.reviewedBy ? String(data.reviewedBy) : undefined,
            reviewNote: data.reviewNote ? String(data.reviewNote) : undefined,
            createdAtIso: createdTs?.toDate ? createdTs.toDate().toISOString() : undefined,
          };
        });
        list.sort((a, b) => (b.createdAtIso || '').localeCompare(a.createdAtIso || ''));
        setOrgCodeRequests(list);
      },
      () => {
        setOrgCodeRequests([]);
      }
    );

    const contactReqsQuery = isAdmin
      ? collection(db, 'code_contact_requests')
      : query(collection(db, 'code_contact_requests'), where('requesterUid', '==', user.uid));

    const unsubContactReqs = onSnapshot(
      contactReqsQuery,
      (snap) => {
        const list: CodeContactRequestRecord[] = snap.docs.map((d) => {
          const data = d.data();
          const createdTs = data.createdAt as Timestamp | undefined;
          return {
            id: d.id,
            requesterUid: data.requesterUid ? String(data.requesterUid) : undefined,
            requesterName: String(data.requesterName || 'Korisnik'),
            requesterEmail: String(data.requesterEmail || ''),
            requesterPhone: data.requesterPhone ? String(data.requesterPhone) : undefined,
            organizationName: data.organizationName ? String(data.organizationName) : undefined,
            requestKind: (data.requestKind as CodeContactRequestKind) || 'member_account',
            message: data.message ? String(data.message) : undefined,
            status:
              data.status === 'approved'
                ? 'approved'
                : data.status === 'rejected'
                  ? 'rejected'
                  : 'pending',
            generatedCode: data.generatedCode ? String(data.generatedCode) : undefined,
            reviewedBy: data.reviewedBy ? String(data.reviewedBy) : undefined,
            createdAtIso: createdTs?.toDate ? createdTs.toDate().toISOString() : undefined,
          };
        });
        list.sort((a, b) => (b.createdAtIso || '').localeCompare(a.createdAtIso || ''));
        setCodeContactRequests(list);
      },
      () => {
        setCodeContactRequests([]);
      }
    );

    const unsubFriendships = onSnapshot(
      collection(db, 'org_friendships'),
      (snap) => {
        const list: OrgFriendshipRecord[] = snap.docs.map((d) => {
          const data = d.data();
          const createdTs = data.createdAt as Timestamp | undefined;
          const updatedTs = data.updatedAt as Timestamp | undefined;
          return {
            id: d.id,
            fromOrgKind: data.fromOrgKind || 'association',
            fromOrgId: String(data.fromOrgId || ''),
            fromOrgName: String(data.fromOrgName || ''),
            fromOwnerId: String(data.fromOwnerId || ''),
            fromDelegateUids: Array.isArray(data.fromDelegateUids)
              ? data.fromDelegateUids.map(String)
              : [],
            toOrgKind: data.toOrgKind || 'association',
            toOrgId: String(data.toOrgId || ''),
            toOrgName: String(data.toOrgName || ''),
            toOwnerId: String(data.toOwnerId || ''),
            toDelegateUids: Array.isArray(data.toDelegateUids)
              ? data.toDelegateUids.map(String)
              : [],
            status:
              data.status === 'accepted'
                ? 'accepted'
                : data.status === 'rejected'
                  ? 'rejected'
                  : 'pending',
            createdByUid: String(data.createdByUid || ''),
            createdAtIso: createdTs?.toDate ? createdTs.toDate().toISOString() : undefined,
            updatedAtIso: updatedTs?.toDate ? updatedTs.toDate().toISOString() : undefined,
          };
        });
        list.sort((a, b) => (b.createdAtIso || '').localeCompare(a.createdAtIso || ''));
        setOrgFriendships(list);
      },
      () => {
        setOrgFriendships([]);
      }
    );

    return () => {
      unsubCodes();
      unsubReqs();
      unsubContactReqs();
      unsubFriendships();
    };
  }, [authReady, user, isAdmin]);

  // Subscribe to dual chat room messages for accepted organization friendships
  useEffect(() => {
    if (!authReady || !user || isPresentationMode) {
      setOrgAllianceMessages({});
      return;
    }
    const accepted = orgFriendships.filter((f) => f.status === 'accepted').slice(0, 20);
    if (accepted.length === 0) {
      setOrgAllianceMessages({});
      return;
    }
    const unsubs: Array<() => void> = [];
    for (const f of accepted) {
      const isLeader =
        isAdmin ||
        f.fromOwnerId === user.uid ||
        f.toOwnerId === user.uid ||
        (f.fromDelegateUids || []).includes(user.uid) ||
        (f.toDelegateUids || []).includes(user.uid);
      // Leaders & Admin read both 'leadership' and 'public'; members query strictly 'public' so Firestore rules pass cleanly
      const msgQuery = isLeader
        ? query(collection(db, 'org_friendships', f.id, 'messages'), orderBy('createdAt', 'asc'))
        : query(
            collection(db, 'org_friendships', f.id, 'messages'),
            where('roomType', '==', 'public')
          );
      const unsub = onSnapshot(
        msgQuery,
        (snap) => {
          const list: OrgAllianceMessage[] = snap.docs
            .map((d) => {
              const data = d.data();
              const ts = data.createdAt as Timestamp | undefined;
              return {
                id: d.id,
                friendshipId: f.id,
                roomType: (data.roomType === 'leadership' ? 'leadership' : 'public') as
                  | 'leadership'
                  | 'public',
                senderId: String(data.senderUid || data.senderId || ''),
                senderName: String(data.senderName || 'Član'),
                senderOrgId: String(data.senderOrgId || ''),
                senderOrgName: String(data.senderOrgName || ''),
                senderRole: (data.senderRole || 'member') as
                  | 'president'
                  | 'deputy'
                  | 'member'
                  | 'admin',
                text: String(data.text || ''),
                createdAtIso: ts?.toDate ? ts.toDate().toISOString() : new Date().toISOString(),
              };
            })
            .sort((a, b) => a.createdAtIso.localeCompare(b.createdAtIso));
          setOrgAllianceMessages((prev) => ({ ...prev, [f.id]: list }));
        },
        () => {
          // ignore permission errors if user isn't part of this friendship
        }
      );
      unsubs.push(unsub);
    }
    return () => {
      unsubs.forEach((u) => u());
    };
  }, [authReady, user, isAdmin, isPresentationMode, orgFriendships]);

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
        localStorage.setItem(LOCAL_PRIVATE_CAMERAS_KEY, JSON.stringify(localPrivateCameras));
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
    localPrivateCameras,
  ]);

  const weatherReqIdRef = useRef(0);
  const weatherTargetLat = customCoords ? customCoords.lat : activeStation.lat;
  const weatherTargetLng = customCoords ? customCoords.lng : activeStation.lng;
  const weatherTargetLabel = customCoords
    ? customCoords.label
    : `${activeStation.river} · ${activeStation.station}`;

  const loadWeather = useCallback(async () => {
    const reqId = ++weatherReqIdRef.current;
    setWeatherLoading(true);
    setWeatherError(null);
    try {
      const snapshot = await fetchLiveWeather(
        weatherTargetLat,
        weatherTargetLng,
        weatherTargetLabel,
        lang
      );
      if (reqId === weatherReqIdRef.current) {
        setWeather(snapshot);
      }
    } catch (err) {
      if (reqId === weatherReqIdRef.current) {
        setWeatherError(err instanceof Error ? err.message : t.conditions.loadingForecast);
      }
    } finally {
      if (reqId === weatherReqIdRef.current) {
        setWeatherLoading(false);
      }
    }
  }, [weatherTargetLat, weatherTargetLng, weatherTargetLabel, lang, t.conditions.loadingForecast]);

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
    return Array.from(byId.values()).filter((s) =>
      enabledCountrySet.has((s.countryCode || 'RS').toUpperCase())
    );
  }, [isAdmin, adminCloudShops, myCloudShops, cloudShops, localShops, enabledCountrySet]);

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
      isAdmin || user.emailVerified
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
    return getFishingRecommendations(
      fallbackWeather,
      activeStation,
      moon,
      lang,
      favoriteSpecies.length > 0 ? Math.max(4, favoriteSpecies.length) : 4,
      favoriteSpecies
    );
  }, [weather, activeStation, moon, lang, favoriteSpecies]);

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
  const demoSeedClassifieds = useMemo(() => buildSeedDemoClassifieds(), []);

  const allClassifiedsPool = useMemo(() => {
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
    const isOwner = (ad: ClassifiedAd): boolean =>
      Boolean((user && ad.ownerId === user.uid) || (!user && ad.ownerId === 'local'));
    const deletedSet = new Set(deletedClassifiedIds);
    const byId = new Map<string, ClassifiedAd>();
    if (isPresentationMode) {
      for (const ad of localClassifieds) {
        if (!ad.isDeleted && !deletedSet.has(ad.id)) byId.set(ad.id, ad);
      }
      for (const ad of demoSeedClassifieds) {
        if (!byId.has(ad.id) && !deletedSet.has(ad.id)) byId.set(ad.id, ad);
      }
      return Array.from(byId.values()).sort((a, b) =>
        (b.createdAtIso || '').localeCompare(a.createdAtIso || '')
      );
    }
    for (const ad of myCloudClassifieds) {
      if (!ad.isDeleted && !deletedSet.has(ad.id)) byId.set(ad.id, ad);
    }
    for (const ad of cloudClassifieds) {
      if (ad.isDeleted || deletedSet.has(ad.id) || byId.has(ad.id)) continue;
      const canSeeHidden = isAdmin || isOwner(ad);
      const status = ad.approvalStatus || 'approved';
      if (!canSeeHidden && (isExpired(ad) || status !== 'approved')) continue;
      byId.set(ad.id, ad);
    }
    for (const ad of localClassifieds) {
      if (ad.isDeleted || deletedSet.has(ad.id) || byId.has(ad.id)) continue;
      const canSeeHidden = isAdmin || isOwner(ad);
      const status = ad.approvalStatus || 'approved';
      if (!canSeeHidden && (isExpired(ad) || status !== 'approved')) continue;
      byId.set(ad.id, ad);
    }
    return Array.from(byId.values()).sort((a, b) =>
      (b.createdAtIso || '').localeCompare(a.createdAtIso || '')
    );
  }, [
    isPresentationMode,
    demoSeedClassifieds,
    myCloudClassifieds,
    cloudClassifieds,
    localClassifieds,
    deletedClassifiedIds,
    isAdmin,
    user,
  ]);

  const displayedClassifieds = useMemo(() => {
    return allClassifiedsPool.filter((ad) =>
      enabledCountrySet.has((ad.countryCode || 'RS').toUpperCase())
    );
  }, [allClassifiedsPool, enabledCountrySet]);

  const pendingClassifieds = useMemo(() => {
    const byId = new Map<string, ClassifiedAd>();
    for (const ad of [...cloudClassifieds, ...myCloudClassifieds, ...localClassifieds]) {
      if (!ad.isDeleted && ad.approvalStatus === 'pending' && !byId.has(ad.id)) {
        byId.set(ad.id, ad);
      }
    }
    return Array.from(byId.values()).sort((a, b) =>
      (b.createdAtIso || '').localeCompare(a.createdAtIso || '')
    );
  }, [cloudClassifieds, myCloudClassifieds, localClassifieds]);

  const displayedWaters = useMemo(() => {
    if (isPresentationMode) {
      return [...(presentationSandbox.commercialWaters || [])].sort((a, b) =>
        (b.createdAtIso || '').localeCompare(a.createdAtIso || '')
      );
    }
    const byId = new Map<string, CommercialWater>();
    for (const w of myCloudWaters) byId.set(w.id, w);
    for (const w of cloudWaters) {
      if (!byId.has(w.id)) byId.set(w.id, w);
    }
    for (const w of localWaters) {
      if (!byId.has(w.id)) byId.set(w.id, w);
    }
    return Array.from(byId.values())
      .filter((w) => enabledCountrySet.has((w.countryCode || 'RS').toUpperCase()))
      .sort((a, b) => (b.createdAtIso || '').localeCompare(a.createdAtIso || ''));
  }, [isPresentationMode, presentationSandbox.commercialWaters, myCloudWaters, cloudWaters, localWaters, enabledCountrySet]);

  const displayedWaterReservations = useMemo(() => {
    if (isPresentationMode) {
      const uid = effectiveUid;
      const myManagedOrgIds = new Set<string>();
      for (const o of presentationSandbox.commercialOrgs || []) {
        if (uid && (o.ownerId === uid || o.delegateUids?.includes(uid))) myManagedOrgIds.add(o.id);
      }
      for (const a of presentationSandbox.associations || []) {
        if (uid && (a.ownerId === uid || a.delegateUids?.includes(uid))) myManagedOrgIds.add(a.id);
      }
      for (const f of presentationSandbox.federations || []) {
        if (uid && (f.ownerId === uid || f.delegateUids?.includes(uid))) myManagedOrgIds.add(f.id);
      }
      return (presentationSandbox.waterReservations || [])
        .filter(
          (r) =>
            Boolean(uid) &&
            (r.anglerId === uid ||
              r.waterOwnerId === uid ||
              (r.organizerEntityId && myManagedOrgIds.has(r.organizerEntityId)))
        )
        .sort((a, b) => (b.createdAtIso || '').localeCompare(a.createdAtIso || ''));
    }
    const byId = new Map<string, CommercialWaterReservation>();
    for (const r of incomingWaterReservations) byId.set(r.id, r);
    for (const r of mySentWaterReservations) {
      if (!byId.has(r.id)) byId.set(r.id, r);
    }
    for (const r of localWaterReservations) {
      if (!byId.has(r.id)) byId.set(r.id, r);
    }
    return Array.from(byId.values()).sort((a, b) =>
      (b.createdAtIso || '').localeCompare(a.createdAtIso || '')
    );
  }, [
    isPresentationMode,
    effectiveUid,
    presentationSandbox.waterReservations,
    presentationSandbox.commercialOrgs,
    presentationSandbox.associations,
    presentationSandbox.federations,
    incomingWaterReservations,
    mySentWaterReservations,
    localWaterReservations,
  ]);

  const displayedWaterPrivateFeedback = useMemo(() => {
    if (isPresentationMode) {
      const uid = effectiveUid;
      return (presentationSandbox.waterPrivateFeedback || [])
        .filter((f) => Boolean(uid) && (f.senderId === uid || f.waterOwnerId === uid))
        .sort((a, b) => (b.createdAtIso || '').localeCompare(a.createdAtIso || ''));
    }
    const byId = new Map<string, CommercialWaterPrivateFeedback>();
    for (const f of incomingWaterFeedback) byId.set(f.id, f);
    for (const f of mySentWaterFeedback) {
      if (!byId.has(f.id)) byId.set(f.id, f);
    }
    for (const f of localWaterFeedback) {
      if (!byId.has(f.id)) byId.set(f.id, f);
    }
    return Array.from(byId.values()).sort((a, b) =>
      (b.createdAtIso || '').localeCompare(a.createdAtIso || '')
    );
  }, [
    isPresentationMode,
    effectiveUid,
    presentationSandbox.waterPrivateFeedback,
    incomingWaterFeedback,
    mySentWaterFeedback,
    localWaterFeedback,
  ]);

  const displayedWaterReviewsByWater = useMemo(
    () =>
      isPresentationMode ? presentationSandbox.waterReviewsByWater || {} : waterReviewsByWater,
    [isPresentationMode, presentationSandbox.waterReviewsByWater, waterReviewsByWater]
  );

  const displayedPrivateCameras = useMemo(() => {
    const src = user ? cloudPrivateCameras : localPrivateCameras;
    return [...src].sort((a, b) => (b.createdAtIso || '').localeCompare(a.createdAtIso || ''));
  }, [user, cloudPrivateCameras, localPrivateCameras]);

  const displayedWaterCameras = useMemo(() => {
    const byId = new Map<string, WaterCamera>();
    if (canModeratePanel) {
      for (const cam of adminCloudWaterCameras) byId.set(cam.id, cam);
    }
    for (const cam of myCloudWaterCameras) {
      if (!byId.has(cam.id)) byId.set(cam.id, cam);
    }
    for (const cam of publicWaterCameras) {
      if (!byId.has(cam.id)) byId.set(cam.id, cam);
    }
    return Array.from(byId.values())
      .filter((cam) => enabledCountrySet.has((cam.countryCode || 'RS').toUpperCase()))
      .sort((a, b) => (b.createdAtIso || '').localeCompare(a.createdAtIso || ''));
  }, [
    canModeratePanel,
    adminCloudWaterCameras,
    myCloudWaterCameras,
    publicWaterCameras,
    enabledCountrySet,
  ]);

  const displayedCompetitions = useMemo(() => {
    if (isPresentationMode) {
      return [...(presentationSandbox.competitions || [])].sort((a, b) =>
        (b.createdAtIso || '').localeCompare(a.createdAtIso || '')
      );
    }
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
    return Array.from(byId.values())
      .filter((comp) => enabledCountrySet.has((comp.countryCode || 'RS').toUpperCase()))
      .sort((a, b) => (b.createdAtIso || '').localeCompare(a.createdAtIso || ''));
  }, [
    isPresentationMode,
    presentationSandbox.competitions,
    isAdmin,
    adminCloudCompetitions,
    myCloudCompetitions,
    cloudCompetitions,
    localCompetitions,
    enabledCountrySet,
  ]);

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

  const openPremiumModal = (reason?: string, initialTab: 'premium' | 'donation' = 'premium') => {
    setPremiumModalReason(reason || null);
    setPremiumModalTab(initialTab);
    setPremiumModalOpen(true);
  };

  const handleSignIn = () => {
    setAuthNotice(null);
    setIsAuthModalOpen(true);
  };

  const handleOpenCodeModal = () => {
    setAuthNotice(null);
    if (user) {
      openPremiumModal();
    } else {
      setIsAuthModalOpen(true);
    }
  };

  const saveNewUserProfileAndRoleDocs = async (
    targetUser: User,
    cleanName: string,
    roleMeta?: RegistrationRolePayload
  ) => {
    const accountRole: UserAccountRole = roleMeta?.accountRole || 'angler';
    const approvalStatus: UserApprovalStatus =
      accountRole === 'angler' ? 'active' : 'pending_approval';
    const regCountry = roleMeta?.countryCode || activeAdCountryCode || 'RS';
    const normalizedEmail = (targetUser.email || '').trim().toLowerCase().slice(0, 128);
    const isPrimaryAdminAccount = normalizedEmail === SUPER_ADMIN_EMAIL.toLowerCase();

    // 2-Layer Anti-Abuse Check (GDPR-safe SHA-256 email hash in Firestore + Device marker)
    let alreadyUsedPromo = false;
    let emailHash = '';
    if (!isPrimaryAdminAccount && normalizedEmail) {
      emailHash = await sha256Hex(normalizedEmail);
      try {
        if (localStorage.getItem(LOCAL_TRIAL_CLAIMED_KEY) === '1') {
          alreadyUsedPromo = true;
        }
      } catch {
        // ignore storage errors
      }
      if (!alreadyUsedPromo && emailHash) {
        try {
          const claimSnap = await getDoc(doc(db, 'trial_claims', emailHash));
          if (claimSnap.exists()) {
            alreadyUsedPromo = true;
          }
        } catch {
          // non-blocking fallback
        }
      }
    }

    // If user already claimed the 30-day promo before (and deleted account), set expired marker (1ms).
    // Otherwise grant 30 days (which only counts down once appTierMode === 'premium').
    const trialUntilTs = alreadyUsedPromo
      ? Timestamp.fromMillis(1)
      : Timestamp.fromMillis(Date.now() + 30 * 24 * 60 * 60 * 1000);

    const userPayload: Record<string, unknown> = {
      ownerId: targetUser.uid,
      displayName: cleanName.slice(0, 80),
      email: normalizedEmail,
      accountRole,
      approvalStatus,
      trialEndsAt: trialUntilTs,
      defaultStationId: activeStationId.slice(0, 64),
      preferredLanguage: lang,
      preferredCountryCode: regCountry,
      muteShopOffers: notificationPrefs.muteShopOffers,
      muteWardenAlerts: notificationPrefs.muteWardenAlerts,
      muteAssocAlerts: notificationPrefs.muteAssocAlerts,
      muteCommunityAlerts: notificationPrefs.muteCommunityAlerts,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (roleMeta?.organizationName?.trim()) {
      userPayload.pendingOrgName = roleMeta.organizationName.trim().slice(0, 120);
    }
    await setDoc(doc(db, 'users', targetUser.uid), userPayload, { merge: true });

    // Only stamp trial_claims & device marker when site is ALREADY in Premium mode (so Demo users keep their full 30 days for Premium launch)
    if (!isPrimaryAdminAccount && !alreadyUsedPromo && appSettings.appTierMode === 'premium' && emailHash) {
      try {
        localStorage.setItem(LOCAL_TRIAL_CLAIMED_KEY, '1');
      } catch {
        // ignore
      }
      setDoc(doc(db, 'trial_claims', emailHash), { claimedAt: serverTimestamp() }).catch(() => {});
    }

    // Increment public registered members counter (non-blocking)
    setDoc(
      doc(db, 'app_settings', 'public_stats'),
      {
        registeredMembersCount: increment(1),
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    ).catch(() => {});

    // Store Viber/WhatsApp contact phone strictly in isolated private collection (owner + Admin ONLY)
    if (roleMeta?.contactPhone?.trim()) {
      const contactPayload: Record<string, unknown> = {
        ownerId: targetUser.uid,
        phone: roleMeta.contactPhone.trim().slice(0, 40),
        contactChannel: 'viber_whatsapp',
        email: normalizedEmail,
        accountRole,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (roleMeta.organizationName?.trim()) {
        contactPayload.organizationName = roleMeta.organizationName.trim().slice(0, 120);
      }
      await setDoc(doc(db, 'user_private_contacts', targetUser.uid), contactPayload, {
        merge: true,
      });
    }

    // If registering as YouTuber, create pending profile in youtuber_profiles (no phone stored here!)
    const normalizedRegYtUrl = roleMeta?.youtubeChannelUrl
      ? normalizeYoutubeChannelUrl(roleMeta.youtubeChannelUrl).slice(0, 300)
      : '';
    if (accountRole === 'youtuber' && normalizedRegYtUrl) {
      await setDoc(doc(db, 'youtuber_profiles', targetUser.uid), {
        ownerId: targetUser.uid,
        displayName: cleanName.slice(0, 80),
        channelName: (roleMeta?.organizationName?.trim() || cleanName).slice(0, 100),
        channelUrl: normalizedRegYtUrl,
        shortDescription: (roleMeta?.youtubeShortDesc || '').trim().slice(0, 140),
        countryCode: regCountry,
        status: 'pending',
        warningsCount: 0,
        rulesAccepted: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    if (accountRole !== 'angler') {
      void notifyAdminAboutApplication({
        applicantName: cleanName,
        applicantEmail: normalizedEmail,
        role: accountRole,
        organizationName: roleMeta?.organizationName?.trim(),
        phone: roleMeta?.contactPhone?.trim(),
        youtubeUrl: normalizedRegYtUrl || undefined,
        countryCode: regCountry,
      });
    }
  };

  const ensurePrimaryAdminProfile = async (adminUser: User) => {
    const userRef = doc(db, 'users', adminUser.uid);
    const snap = await getDoc(userRef);
    if (!snap.exists()) {
      await setDoc(userRef, {
        ownerId: adminUser.uid,
        displayName: (adminUser.displayName || 'Admin').slice(0, 80),
        email: (adminUser.email || SUPER_ADMIN_EMAIL).trim().toLowerCase().slice(0, 128),
        accountRole: 'angler',
        approvalStatus: 'active',
        trialEndsAt: Timestamp.fromMillis(Date.now() + 30 * 24 * 60 * 60 * 1000),
        defaultStationId: activeStationId.slice(0, 64),
        preferredLanguage: lang,
        preferredCountryCode: activeAdCountryCode,
        muteShopOffers: notificationPrefs.muteShopOffers,
        muteWardenAlerts: notificationPrefs.muteWardenAlerts,
        muteAssocAlerts: notificationPrefs.muteAssocAlerts,
        muteCommunityAlerts: notificationPrefs.muteCommunityAlerts,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  };

  const handleGoogleLogin = async (): Promise<'signed_in' | 'not_registered' | 'needs_profile'> => {
    setAuthNotice(null);
    authRegistrationInFlightRef.current = true;
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      const emailLower = (cred.user.email || '').trim().toLowerCase();
      const isPrimaryAdminAccount = emailLower === SUPER_ADMIN_EMAIL.toLowerCase();

      if (isPrimaryAdminAccount) {
        await ensurePrimaryAdminProfile(cred.user);
        setPendingProfileSetup(null);
        return 'signed_in';
      }

      const snap = await getDoc(doc(db, 'users', cred.user.uid));
      if (snap.exists()) {
        setPendingProfileSetup(null);
        return 'signed_in';
      }

      // Brand-new Google user: smoothly route to Step 1 role selection (Ribolovac / Udruženje / Jezero / Sponzor / YouTuber)
      // so they complete their profile in 1 click without losing their verified Google session.
      migratedForUidRef.current = null;
      setPendingProfileSetup({
        uid: cred.user.uid,
        email: emailLower,
        displayName: (cred.user.displayName || '').trim(),
        provider: 'google',
      });
      return 'needs_profile';
    } finally {
      authRegistrationInFlightRef.current = false;
    }
  };

  const handleEmailLogin = async (
    email: string,
    password: string
  ): Promise<'signed_in' | 'needs_profile'> => {
    setAuthNotice(null);
    authRegistrationInFlightRef.current = true;
    try {
      const cred = await signInWithEmailAndPassword(auth, email, password);
      const emailLower = (cred.user.email || '').trim().toLowerCase();
      const isPrimaryAdminAccount = emailLower === SUPER_ADMIN_EMAIL.toLowerCase();

      if (isPrimaryAdminAccount) {
        await ensurePrimaryAdminProfile(cred.user);
        setPendingProfileSetup(null);
        return 'signed_in';
      }

      const snap = await getDoc(doc(db, 'users', cred.user.uid));
      if (snap.exists()) {
        setPendingProfileSetup(null);
        return 'signed_in';
      }

      migratedForUidRef.current = null;
      setPendingProfileSetup({
        uid: cred.user.uid,
        email: emailLower,
        displayName: (cred.user.displayName || '').trim(),
        provider: 'email',
      });
      return 'needs_profile';
    } finally {
      authRegistrationInFlightRef.current = false;
    }
  };

  const handleCompletePendingProfileSetup = async (
    displayName: string,
    roleMeta: RegistrationRolePayload
  ) => {
    const current = auth.currentUser;
    if (!current || !pendingProfileSetup || current.uid !== pendingProfileSetup.uid) {
      throw new Error('Sesija je istekla. Pokušajte ponovo.');
    }
    const accountRole: UserAccountRole = roleMeta.accountRole || 'angler';
    if (accountRole === 'youtuber') {
      if (!roleMeta.youtubeChannelUrl || !isValidYoutubeChannelUrl(roleMeta.youtubeChannelUrl)) {
        throw new Error('Unesi ispravan zvanični link YouTube kanala (youtube.com ili youtu.be).');
      }
      if (!roleMeta.youtubeRulesAccepted) {
        throw new Error('Potvrdi pravila YouTuber programa pre slanja prijave.');
      }
    }

    authRegistrationInFlightRef.current = true;
    try {
      const cleanName = (
        displayName.trim() ||
        current.displayName ||
        current.email?.split('@')[0] ||
        'Ribolovac'
      ).slice(0, 80);
      if (cleanName && cleanName !== current.displayName) {
        await updateProfile(current, { displayName: cleanName }).catch(() => {});
      }
      await saveNewUserProfileAndRoleDocs(current, cleanName, roleMeta);
      setPendingProfileSetup(null);
      migratedForUidRef.current = null;
      await signOut(auth);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `users/${current.uid}`);
      throw err;
    } finally {
      authRegistrationInFlightRef.current = false;
    }
  };

  const handleCancelPendingProfileSetup = async () => {
    const current = auth.currentUser;
    const isPrimaryAdminAccount =
      (current?.email || '').trim().toLowerCase() === SUPER_ADMIN_EMAIL.toLowerCase();
    setPendingProfileSetup(null);
    migratedForUidRef.current = null;
    if (current && !isPrimaryAdminAccount) {
      await signOut(auth).catch(() => {});
    }
  };

  const notifyAdminAboutApplication = async (payload: {
    applicantName: string;
    applicantEmail: string;
    role: string;
    organizationName?: string;
    phone?: string;
    youtubeUrl?: string;
    countryCode?: string;
    note?: string;
  }) => {
    try {
      const token = await auth.currentUser?.getIdToken();
      if (!token) return;
      await fetch('/api/notify/admin-application', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });
    } catch {
      // Non-blocking notification
    }
  };

  const handleEmailRegister = async (
    displayName: string,
    email: string,
    password: string,
    roleMeta?: RegistrationRolePayload
  ) => {
    setAuthNotice(null);
    if (appSettings.killSwitchRegistrations && !isAdmin) {
      throw new Error('Registracija novih naloga je privremeno pauzirana radi održavanja sistema.');
    }
    const accountRole: UserAccountRole = roleMeta?.accountRole || 'angler';
    if (accountRole === 'youtuber') {
      if (!roleMeta?.youtubeChannelUrl || !isValidYoutubeChannelUrl(roleMeta.youtubeChannelUrl)) {
        throw new Error('Unesi ispravan zvanični link YouTube kanala (youtube.com ili youtu.be).');
      }
      if (!roleMeta?.youtubeRulesAccepted) {
        throw new Error('Potvrdi pravila YouTuber programa pre slanja prijave.');
      }
    }

    authRegistrationInFlightRef.current = true;
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      const cleanName = (displayName.trim() || email.split('@')[0] || 'Ribolovac').slice(0, 80);
      if (cleanName) {
        await updateProfile(cred.user, { displayName: cleanName });
      }

      try {
        await saveNewUserProfileAndRoleDocs(cred.user, cleanName, roleMeta);
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `users/${cred.user.uid}`);
      }

      try {
        await sendEmailVerification(cred.user);
      } catch {
        // Verification email best effort
      }

      // Sign out temporary creation session so user explicitly sees confirmation and signs in via email
      setPendingProfileSetup(null);
      migratedForUidRef.current = null;
      await signOut(auth);
    } finally {
      authRegistrationInFlightRef.current = false;
    }
  };

  const handleResendVerificationEmail = async () => {
    const current = auth.currentUser;
    if (!current) {
      throw new Error('Niste prijavljeni.');
    }
    await sendEmailVerification(current);
  };

  const handleCheckEmailVerified = async (): Promise<boolean> => {
    const current = auth.currentUser;
    if (!current) return false;
    await current.reload();
    await current.getIdToken(true);
    setAuthVerifyTick((n) => n + 1);
    return Boolean(current.emailVerified);
  };

  const handlePasswordReset = async (email: string) => {
    await sendPasswordResetEmail(auth, email);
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
      if (typeof entry.hideExactGps === 'boolean') payload.hideExactGps = entry.hideExactGps;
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
    const targetCatch = displayedCatches.find((c) => c.id === id);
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
      if (targetCatch?.sessionId) {
        const linkedSession = displayedSessions.find((s) => s.id === targetCatch.sessionId);
        if (linkedSession) {
          const nextCount = Math.max(0, (linkedSession.catchesCount || 0) - 1);
          const nextWeight = Number(
            Math.max(0, (linkedSession.totalWeightKg || 0) - (targetCatch.weightKg || 0)).toFixed(2)
          );
          try {
            await updateDoc(doc(db, `users/${user.uid}/sessions`, linkedSession.id), {
              catchesCount: nextCount,
              totalWeightKg: nextWeight,
              updatedAt: serverTimestamp(),
            });
          } catch {
            // Session may have already been removed independently
          }
        }
      }
    } else {
      setLocalCatches((prev) => prev.filter((c) => c.id !== id));
      if (targetCatch?.sessionId) {
        setLocalSessions((prev) =>
          prev.map((s) =>
            s.id === targetCatch.sessionId
              ? {
                  ...s,
                  catchesCount: Math.max(0, (s.catchesCount || 0) - 1),
                  totalWeightKg: Number(
                    Math.max(0, (s.totalWeightKg || 0) - (targetCatch.weightKg || 0)).toFixed(2)
                  ),
                }
              : s
          )
        );
      }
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
      if (typeof patch.hideExactGps === 'boolean') updatePayload.hideExactGps = patch.hideExactGps;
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
        name: spot.name.trim().slice(0, 100),
        category: spot.category.slice(0, 60),
        lat: spot.lat,
        lng: spot.lng,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (spot.river?.trim()) payload.river = spot.river.trim().slice(0, 80);
      if (spot.depthM !== undefined) payload.depthM = spot.depthM;
      if (spot.notes?.trim()) payload.notes = spot.notes.trim().slice(0, 400);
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
      if (item.waterCategory) payload.waterCategory = item.waterCategory.slice(0, 40);
      if (item.rod) payload.rod = item.rod.slice(0, 100);
      if (item.reel) payload.reel = item.reel.slice(0, 100);
      if (item.mainLine) payload.mainLine = item.mainLine.slice(0, 100);
      if (item.leader) payload.leader = item.leader.slice(0, 100);
      if (item.hook) payload.hook = item.hook.slice(0, 80);
      if (item.rigSystem) payload.rigSystem = item.rigSystem.slice(0, 80);
      if (item.bait) payload.bait = item.bait.slice(0, 140);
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
      if (patch.waterCategory !== undefined) {
        updatePayload.waterCategory = patch.waterCategory ? patch.waterCategory.slice(0, 40) : deleteField();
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
      if (patch.bait !== undefined) {
        updatePayload.bait = patch.bait.trim() ? patch.bait.trim().slice(0, 140) : deleteField();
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
        startedAt: session.startedAt.slice(0, 40),
        durationHours: Math.min(720, Math.max(0, Number(session.durationHours || 0))),
        catchesCount: session.catchesCount,
        totalWeightKg: session.totalWeightKg,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (session.endedAt) payload.endedAt = session.endedAt.slice(0, 40);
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
        const sessionDate = new Date(session.startedAt);
        const now = new Date();
        const isSessionToday =
          !Number.isNaN(sessionDate.getTime()) &&
          sessionDate.getFullYear() === now.getFullYear() &&
          sessionDate.getMonth() === now.getMonth() &&
          sessionDate.getDate() === now.getDate();
        const sessionMoon = !Number.isNaN(sessionDate.getTime())
          ? calculateMoonPhase(sessionDate, lang)
          : moon;

        const catchPath = `users/${user.uid}/catches`;
        const catchPayload: Record<string, unknown> = {
          ownerId: user.uid,
          species: resolvedSpecies,
          weightKg: resolvedWeightKg,
          lengthCm: 35,
          locationName: session.river.slice(0, 120),
          caughtAt: session.startedAt.slice(0, 40),
          sessionId: id,
          moonPhaseName: sessionMoon.phaseName.slice(0, 60),
          moonIlluminationPct: Math.round(sessionMoon.illuminationPct),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        if (session.baitUsed) catchPayload.baitUsed = session.baitUsed.slice(0, 100);
        if (session.gearUsed) catchPayload.gearUsed = session.gearUsed.slice(0, 100);
        if (syncedNote) catchPayload.notes = syncedNote;
        if (session.weatherSummary) {
          catchPayload.weatherSummary = session.weatherSummary.slice(0, 160);
        }
        if (isSessionToday) {
          if (weather) {
            catchPayload.pressureHpa = Math.round(weather.pressureHpa);
            catchPayload.tempC = Math.round(weather.tempC * 10) / 10;
            catchPayload.windKmh = Math.round(weather.windKmh);
            if (weather.weatherLabel) catchPayload.weatherLabel = weather.weatherLabel.slice(0, 80);
          }
          catchPayload.waterLevelCm = Math.round(activeStation.waterLevelCm);
          catchPayload.waterTempC = Math.round(activeStation.waterTempC * 10) / 10;
          catchPayload.waterTrend = activeStation.trend;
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
        const sessionDate = new Date(session.startedAt);
        const now = new Date();
        const isSessionToday =
          !Number.isNaN(sessionDate.getTime()) &&
          sessionDate.getFullYear() === now.getFullYear() &&
          sessionDate.getMonth() === now.getMonth() &&
          sessionDate.getDate() === now.getDate();
        const sessionMoon = !Number.isNaN(sessionDate.getTime())
          ? calculateMoonPhase(sessionDate, lang)
          : moon;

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
          pressureHpa: isSessionToday && weather ? Math.round(weather.pressureHpa) : undefined,
          tempC: isSessionToday && weather ? Math.round(weather.tempC * 10) / 10 : undefined,
          windKmh: isSessionToday && weather ? Math.round(weather.windKmh) : undefined,
          weatherLabel: isSessionToday && weather ? weather.weatherLabel : undefined,
          waterLevelCm: isSessionToday ? Math.round(activeStation.waterLevelCm) : undefined,
          waterTempC: isSessionToday ? Math.round(activeStation.waterTempC * 10) / 10 : undefined,
          waterTrend: isSessionToday ? activeStation.trend : undefined,
          moonPhaseName: sessionMoon.phaseName,
          moonIlluminationPct: Math.round(sessionMoon.illuminationPct),
          caughtAt: session.startedAt,
          sessionId: id,
        };
        setLocalCatches((prev) => [autoCatch, ...prev]);
      }
    }
  };

  const handleUpdateSession = async (
    id: string,
    patch: Partial<Omit<FishingSession, 'id'>>
  ) => {
    const cleanDuration =
      typeof patch.durationHours === 'number'
        ? Math.min(720, Math.max(0, Number(patch.durationHours.toFixed(1))))
        : undefined;

    if (user) {
      const path = `users/${user.uid}/sessions`;
      const updatePayload: Record<string, unknown> = {
        updatedAt: serverTimestamp(),
      };
      if (patch.endedAt !== undefined && patch.endedAt) {
        updatePayload.endedAt = patch.endedAt.slice(0, 40);
      }
      if (cleanDuration !== undefined) updatePayload.durationHours = cleanDuration;
      if (typeof patch.catchesCount === 'number') {
        updatePayload.catchesCount = Math.min(5000, Math.max(0, Math.round(patch.catchesCount)));
      }
      if (typeof patch.totalWeightKg === 'number') {
        updatePayload.totalWeightKg = Math.min(
          5000,
          Math.max(0, Number(patch.totalWeightKg.toFixed(2)))
        );
      }
      if (patch.notes !== undefined && patch.notes.trim()) {
        updatePayload.notes = patch.notes.trim().slice(0, 500);
      }
      try {
        await updateDoc(doc(db, path, id), updatePayload);
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `${path}/${id}`);
      }
    } else {
      setLocalSessions((prev) =>
        prev.map((s) =>
          s.id === id
            ? {
                ...s,
                ...patch,
                durationHours: cleanDuration !== undefined ? cleanDuration : s.durationHours,
              }
            : s
        )
      );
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
          title: expense.title.slice(0, 120),
          category: String(expense.category || 'ostalo').trim().slice(0, 60) || 'ostalo',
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

  // Manual Sponsors, Patrons & Supporters CRUD
  const handleSaveShop = async (shop: Omit<TackleShop, 'id' | 'ownerId' | 'isPublic'>) => {
    const cleanTaxId = (shop.taxId || '').trim().slice(0, 40);
    if (!shop.rulesAccepted || !shop.legalDeclarationAccepted) {
      throw new Error(
        'Moraš pročitati pravila za pokrovitelje, sponzore i simpatizere i potvrditi izjavu pre objave.'
      );
    }
    const id = makeSafeId('shop');
    if (isPresentationMode) {
      setLocalShops((prev) => [
        {
          id,
          ownerId: 'local',
          adApprovalStatus: 'approved',
          isPublic: true,
          allowMessages: shop.allowMessages !== false,
          rulesAccepted: true,
          legalDeclarationAccepted: true,
          legalDeclarationAtIso: new Date().toISOString(),
          ...shop,
          taxId: cleanTaxId || undefined,
        },
        ...prev,
      ]);
      return;
    }
    if (user) {
      const canWritePublic = Boolean(
        isAdmin || user.emailVerified
      );
      if (!canWritePublic) {
        throw new Error(
          'Potvrdi svoju email adresu ili se prijavi putem Google (Gmail) naloga da bi objavio profil pokrovitelja ili sponzora.'
        );
      }
      const payload: Record<string, unknown> = {
        ownerId: user.uid,
        name: shop.name.slice(0, 100),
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
      if (cleanTaxId) payload.taxId = cleanTaxId;
      if (shop.contactEmail) payload.contactEmail = shop.contactEmail.trim().slice(0, 120);
      if (shop.countryCode) payload.countryCode = shop.countryCode.trim().slice(0, 8);
      if (shop.countryName) payload.countryName = shop.countryName.trim().slice(0, 80);
      if (shop.region) payload.region = shop.region.trim().slice(0, 80);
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
      if (shop.instagramUrl && shop.instagramUrl.length <= 300) {
        payload.instagramUrl = shop.instagramUrl;
      }
      if (shop.sponsorTier) payload.sponsorTier = shop.sponsorTier;
      if (shop.sponsorCategory) payload.sponsorCategory = shop.sponsorCategory;
      if (shop.shortDescription) payload.shortDescription = shop.shortDescription.trim().slice(0, 260);
      if (shop.memberBenefit) payload.memberBenefit = shop.memberBenefit.trim().slice(0, 160);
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
          taxId: cleanTaxId || undefined,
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
      instagramUrl?: string | null;
      sponsorTier?: SponsorTier;
      sponsorCategory?: SponsorCategory;
      shortDescription?: string | null;
      memberBenefit?: string | null;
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
        isAdmin || user.emailVerified
      );
      if (!canWritePublic) {
        throw new Error(
          'Potvrdi svoju email adresu ili se prijavi putem Google (Gmail) naloga da bi izmenio ponudu prodavnice.'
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
        if (extras.instagramUrl === null) {
          patch.instagramUrl = deleteField();
        } else if (extras.instagramUrl && extras.instagramUrl.length <= 300) {
          patch.instagramUrl = extras.instagramUrl;
        }
        if (extras.sponsorTier) {
          patch.sponsorTier = extras.sponsorTier;
        }
        if (extras.sponsorCategory) {
          patch.sponsorCategory = extras.sponsorCategory;
        }
        if (extras.shortDescription === null) {
          patch.shortDescription = deleteField();
        } else if (extras.shortDescription !== undefined && extras.shortDescription.trim()) {
          patch.shortDescription = extras.shortDescription.trim().slice(0, 260);
        }
        if (extras.memberBenefit === null) {
          patch.memberBenefit = deleteField();
        } else if (extras.memberBenefit !== undefined && extras.memberBenefit.trim()) {
          patch.memberBenefit = extras.memberBenefit.trim().slice(0, 160);
        }
        if (extras.allowMessages !== undefined) {
          patch.allowMessages = Boolean(extras.allowMessages);
        }
        if (extras.taxId !== undefined) {
          const cleanTax = extras.taxId.trim().slice(0, 40);
          patch.taxId = cleanTax ? cleanTax : deleteField();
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
            instagramUrl:
              extras && extras.instagramUrl !== undefined
                ? extras.instagramUrl || undefined
                : s.instagramUrl,
            sponsorTier: extras?.sponsorTier ?? s.sponsorTier,
            sponsorCategory: extras?.sponsorCategory ?? s.sponsorCategory,
            shortDescription:
              extras && extras.shortDescription !== undefined
                ? extras.shortDescription || undefined
                : s.shortDescription,
            memberBenefit:
              extras && extras.memberBenefit !== undefined
                ? extras.memberBenefit || undefined
                : s.memberBenefit,
            allowMessages:
              extras && extras.allowMessages !== undefined
                ? extras.allowMessages
                : s.allowMessages,
            taxId:
              extras && extras.taxId !== undefined
                ? extras.taxId.trim().slice(0, 40) || undefined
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
        isAdmin || user.emailVerified
      );
      if (!canWritePublic) {
        throw new Error(
          'Potvrdi svoju email adresu ili se prijavi putem Google (Gmail) naloga da bi promenio podešavanja poruka.'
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
        isAdmin || user.emailVerified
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
    if (isPresentationMode) {
      setLocalShops((prev) => prev.filter((s) => s.id !== id));
      return;
    }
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

  // Warden / Association President registration (requires admin confirmation or valid org_warden registration code)
  const handleRegisterWardenProfile = async (
    profile: Omit<WardenProfile, 'id' | 'ownerId' | 'approvalStatus' | 'createdAtIso'> & {
      registrationCode?: string;
    }
  ) => {
    const { registrationCode, ...cleanProfile } = profile;
    if (isPresentationMode) {
      if (!cleanProfile.legalDeclarationAccepted) {
        throw new Error(
          'Obavezno je prihvatiti pravnu izjavu i odgovornost pre registracije ribočuvara.'
        );
      }
      const demoId = makeSafeId('wprof');
      const nowIso = new Date().toISOString();
      const demoOwner = effectiveUid || 'local';
      const demoProfile: WardenProfile = {
        ...cleanProfile,
        id: demoId,
        ownerId: demoOwner,
        approvalStatus: 'approved',
        delegateUids: [],
        delegates: [],
        createdAtIso: nowIso,
      };
      const demoDirEntry: WardenDirectoryEntry = {
        id: demoId,
        ownerId: demoOwner,
        role: cleanProfile.role,
        fullName: cleanProfile.fullName.slice(0, 80),
        serviceOrAssocName: cleanProfile.serviceOrAssocName.slice(0, 100),
        countryCode: (cleanProfile.countryCode || activeAdCountryCode || 'RS').toUpperCase().slice(0, 8),
        river: cleanProfile.river.slice(0, 80),
        sector: cleanProfile.sector.slice(0, 100),
        badgeNumber: cleanProfile.badgeNumber?.slice(0, 40),
        photoDataUrl: cleanProfile.photoDataUrl,
        badgePhotoDataUrl: cleanProfile.badgePhotoDataUrl,
        isPublic: true,
      };
      setPresentationSandbox((prev) => ({
        ...prev,
        wardenProfile: demoProfile,
        wardenProfiles: [
          demoProfile,
          ...(prev.wardenProfiles || []).filter((wp) => wp.ownerId !== demoOwner),
        ],
        wardenDirectory: [demoDirEntry, ...prev.wardenDirectory.filter((w) => w.id !== demoId)],
      }));
      return;
    }
    if (!user) {
      setIsAuthModalOpen(true);
      throw new Error('Prijavi se na nalog da bi se registrovao na svom reviru.');
    }
    const canWritePublic = Boolean(
      isAdmin || user.emailVerified
    );
    if (!canWritePublic) {
      throw new Error(
        'Potvrdi svoju email adresu (proveri inbox) ili se prijavi putem Google (Gmail) naloga pre registracije na reviru.'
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
    const validatedCode = registrationCode?.trim()
      ? await validateOrgRegistrationCode(registrationCode, 'org_warden')
      : null;
    const nextStatus: ApprovalStatus = isAdmin || validatedCode ? 'approved' : 'pending';
    const cleanPhoto =
      cleanProfile.photoDataUrl && cleanProfile.photoDataUrl.length <= 250000
        ? cleanProfile.photoDataUrl
        : undefined;
    const cleanBadgePhoto =
      cleanProfile.badgePhotoDataUrl && cleanProfile.badgePhotoDataUrl.length <= 250000
        ? cleanProfile.badgePhotoDataUrl
        : undefined;
    const cleanCountryCode =
      cleanProfile.countryCode && cleanProfile.countryCode.trim().length >= 2
        ? cleanProfile.countryCode.trim().toUpperCase().slice(0, 8)
        : undefined;
    try {
      const batch = writeBatch(db);
      if (validatedCode) {
        batch.update(doc(db, 'access_codes', validatedCode), {
          status: 'used',
          usedByUid: user.uid,
          usedByEmail: (user.email || '').trim().toLowerCase().slice(0, 128),
          usedTargetId: user.uid,
          usedAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      if (myWardenProfile) {
        const updatePayload: Record<string, unknown> = {
          role: cleanProfile.role,
          fullName: cleanProfile.fullName.slice(0, 80),
          serviceOrAssocName: cleanProfile.serviceOrAssocName.slice(0, 100),
          river: cleanProfile.river.slice(0, 80),
          sector: cleanProfile.sector.slice(0, 100),
          phone: cleanProfile.phone.slice(0, 40),
          legalDeclarationAccepted: true,
          approvalStatus: nextStatus,
          updatedAt: serverTimestamp(),
        };
        if (validatedCode) updatePayload.registrationCodeUsed = validatedCode;
        if (cleanCountryCode) {
          updatePayload.countryCode = cleanCountryCode;
        } else {
          updatePayload.countryCode = deleteField();
        }
        if (!myWardenProfile.legalDeclarationAtIso) {
          updatePayload.legalDeclarationAt = serverTimestamp();
        }
        if (cleanProfile.assocId && cleanProfile.role === 'predsednik_udruzenja') {
          updatePayload.assocId = cleanProfile.assocId.slice(0, 128);
        } else {
          updatePayload.assocId = deleteField();
        }
        if (cleanProfile.badgeNumber?.trim()) {
          updatePayload.badgeNumber = cleanProfile.badgeNumber.trim().slice(0, 40);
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
        batch.update(docRef, updatePayload);
      } else {
        const createPayload: Record<string, unknown> = {
          ownerId: user.uid,
          role: cleanProfile.role,
          fullName: cleanProfile.fullName.slice(0, 80),
          serviceOrAssocName: cleanProfile.serviceOrAssocName.slice(0, 100),
          river: cleanProfile.river.slice(0, 80),
          sector: cleanProfile.sector.slice(0, 100),
          phone: cleanProfile.phone.slice(0, 40),
          legalDeclarationAccepted: true,
          legalDeclarationAt: serverTimestamp(),
          approvalStatus: nextStatus,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        if (validatedCode) createPayload.registrationCodeUsed = validatedCode;
        if (cleanCountryCode) {
          createPayload.countryCode = cleanCountryCode;
        }
        if (cleanProfile.assocId && cleanProfile.role === 'predsednik_udruzenja') {
          createPayload.assocId = cleanProfile.assocId.slice(0, 128);
        }
        if (cleanProfile.badgeNumber?.trim()) {
          createPayload.badgeNumber = cleanProfile.badgeNumber.trim().slice(0, 40);
        }
        if (cleanPhoto) {
          createPayload.photoDataUrl = cleanPhoto;
        }
        if (cleanBadgePhoto) {
          createPayload.badgePhotoDataUrl = cleanBadgePhoto;
        }
        batch.set(docRef, createPayload);
      }
      await batch.commit();
      if (validatedCode) {
        setAuthNotice('Ribočuvarska služba je odmah odobrena pomoću registracionog koda!');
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
    if (isPresentationMode) {
      const logId = makeSafeId('patrol');
      const checked = Math.min(500, Math.max(0, Math.round(Number(payload.checkedAnglers) || 0)));
      const valid = Math.min(checked, Math.max(0, Math.round(Number(payload.validPermits) || 0)));
      const irreg = Math.min(200, Math.max(0, Math.round(Number(payload.irregularitiesCount) || 0)));
      const demoLog: WardenPatrolLog = {
        id: logId,
        ownerId: effectiveUid || 'local',
        patrolDate: payload.patrolDate.trim().slice(0, 40),
        river: payload.river.trim().slice(0, 80),
        sector: payload.sector.trim().slice(0, 100),
        timeOfDay: payload.timeOfDay,
        checkedAnglers: checked,
        validPermits: valid,
        irregularitiesCount: irreg,
        violationTypes: (payload.violationTypes || []).slice(0, 6),
        protocolRef: payload.protocolRef?.trim().slice(0, 60) || undefined,
        notes: payload.notes?.trim().slice(0, 300) || undefined,
        createdAtIso: new Date().toISOString(),
      };
      setWardenPatrolLogs((prev) => [demoLog, ...prev]);
      return;
    }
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
    if (isPresentationMode) {
      setWardenPatrolLogs((prev) => prev.filter((l) => l.id !== logId));
      return;
    }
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
    if (isPresentationMode) {
      const localId = makeSafeId('wrep');
      setLocalWardenReports((prev) => [
        {
          ...report,
          id: localId,
          authorId: 'local',
          isPublic: true,
        },
        ...prev,
      ]);
      return;
    }
    if (!user) {
      setIsAuthModalOpen(true);
      throw new Error(
        'Samo registrovani i odobreni ribočuvari ili predsednici ribarskih udruženja mogu da podnose dnevne izveštaje.'
      );
    }
    const canWritePublic = Boolean(
      isAdmin || user.emailVerified
    );
    if (!canWritePublic) {
      throw new Error(
        'Potvrdi svoju email adresu ili se prijavi putem Google (Gmail) naloga da bi objavio izveštaj.'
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

    if (!isPresentationMode && user && wardenId && wardenId !== 'local') {
      const canWritePublic = Boolean(
        isAdmin || user.emailVerified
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
      const senderUid = (isPresentationMode ? effectiveUid : user?.uid) || 'local';
      const senderDisplayName =
        (isPresentationMode ? effectiveDisplayName : user?.displayName) || 'Gost';
      const existingLocal = localWardenMessagesByWarden[wardenId] || [];
      const fallbackParticipant =
        existingLocal.find((msg) => msg.participantId && msg.participantId !== wardenId)
          ?.participantId || senderUid;
      const participantId =
        senderUid === wardenId
          ? (payload.participantId || fallbackParticipant).slice(0, 128)
          : senderUid;
      const localMsg: WardenMessage = {
        id: msgId,
        wardenId,
        participantId,
        senderId: senderUid,
        senderName: senderDisplayName,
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
    if (isPresentationMode) {
      setLocalWardenReports((prev) => prev.filter((w) => w.id !== id));
      return;
    }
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
    if (!isAdmin && appSettings.killSwitchClassifieds) {
      throw new Error(
        'Objava malih oglasa je privremeno pauzirana od strane administratora. Pokušaj ponovo kasnije.'
      );
    }
    if (!ad.rulesAccepted || !ad.legalDeclarationAccepted) {
      throw new Error(
        'Moraš potvrditi da si pročitao Pravila oglašavanja i zakonsku zaštitu, kao i izjavu o legalnosti opreme i punoj odgovornosti.'
      );
    }
    if (!isAdmin && getMyActiveClassifiedCount() >= MAX_ACTIVE_CLASSIFIEDS_PER_USER) {
      throw new Error(
        'Dostigao si limit od 10 aktivnih oglasa po osobi. Pauziraj ili obriši neki stariji oglas, ili koristi sekciju „Sponzori sajta“ za radnje.'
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
    if (isPresentationMode) {
      const nowMs = Date.now();
      const nowIso = new Date(nowMs).toISOString();
      setLocalClassifieds((prev) => [
        {
          id,
          ownerId: 'local',
          authorName: 'Demo tester',
          isActive: true,
          approvalStatus: 'approved',
          verifiedMember: true,
          sellerRatingSum: 0,
          sellerRatingCount: 0,
          rulesAccepted: true,
          legalDeclarationAccepted: true,
          legalDeclarationAtIso: nowIso,
          expiresAtIso: new Date(nowMs + 30 * 24 * 60 * 60 * 1000).toISOString(),
          createdAtIso: nowIso,
          createdAtLabel: t.reports.today,
          ...ad,
          photos: cleanPhotos.length > 0 ? cleanPhotos : undefined,
          photoDataUrl: coverPhoto,
        },
        ...prev,
      ]);
      return;
    }
    if (user) {
      const canWritePublic = Boolean(
        isAdmin || user.emailVerified
      );
      if (!canWritePublic) {
        throw new Error(
          'Potvrdi svoju email adresu (proveri inbox) ili se prijavi putem Google (Gmail) naloga da bi javno objavio oglas.'
        );
      }
      const safeAuthorName =
        (user.displayName || user.email?.split('@')[0] || 'Ribolovac').trim().slice(0, 80) || 'Ribolovac';
      const payload: Record<string, unknown> = {
        ownerId: user.uid,
        authorName: safeAuthorName,
        adType: ad.adType,
        category: ad.category || 'ostalo',
        title: ad.title.trim().slice(0, 120),
        description: ad.description.trim().slice(0, 600),
        priceRsd: Math.min(10000000, Math.max(0, Number(ad.priceRsd) || 0)),
        currency: ad.currency === 'EUR' ? 'EUR' : 'RSD',
        phone: ad.phone.trim().slice(0, 40),
        isActive: true,
        approvalStatus: isAdmin ? 'approved' : 'pending',
        verifiedMember: canWritePublic,
        sellerRatingSum: 0,
        sellerRatingCount: 0,
        rulesAccepted: true,
        legalDeclarationAccepted: true,
        legalDeclarationAt: serverTimestamp(),
        expiresAt: Timestamp.fromMillis(Date.now() + 30 * 24 * 60 * 60 * 1000),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (ad.brand) payload.brand = ad.brand.trim().slice(0, 60);
      if (ad.technique) payload.technique = ad.technique;
      if (ad.condition) payload.condition = ad.condition;
      if (ad.priceNegotiable) payload.priceNegotiable = true;
      if (ad.tradePossible) payload.tradePossible = true;
      if (ad.deliveryMethod) payload.deliveryMethod = ad.deliveryMethod;
      if (ad.rodLength) payload.rodLength = ad.rodLength.trim().slice(0, 32);
      if (ad.castingWeight) payload.castingWeight = ad.castingWeight.trim().slice(0, 32);
      if (ad.reelSize) payload.reelSize = ad.reelSize.trim().slice(0, 32);
      if (ad.sponsorShopId) payload.sponsorShopId = ad.sponsorShopId.trim().slice(0, 128);
      if (ad.hasViber) payload.hasViber = true;
      if (ad.hasWhatsApp) payload.hasWhatsApp = true;
      payload.countryCode = (ad.countryCode || activeAdCountryCode || 'RS').slice(0, 8);
      if (ad.countryName) payload.countryName = ad.countryName.slice(0, 80);
      if (ad.region) payload.region = ad.region.trim().slice(0, 80);
      if (ad.city) payload.city = ad.city.trim().slice(0, 80);
      if (cleanPhotos.length > 0) payload.photos = cleanPhotos;
      if (coverPhoto) payload.photoDataUrl = coverPhoto;
      try {
        await setDoc(doc(db, 'classified_ads', id), payload);
      } catch (error) {
        throw new Error(formatFriendlyFirestoreError(error, OperationType.WRITE, `classified_ads/${id}`));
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
          approvalStatus: 'pending',
          verifiedMember: false,
          sellerRatingSum: 0,
          sellerRatingCount: 0,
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
      brand?: string;
      technique?: ClassifiedTechnique;
      condition?: ClassifiedCondition;
      priceNegotiable?: boolean;
      tradePossible?: boolean;
      deliveryMethod?: ClassifiedDeliveryMethod;
      rodLength?: string;
      castingWeight?: string;
      reelSize?: string;
      title: string;
      description: string;
      priceRsd: number;
      currency: ClassifiedCurrency;
      phone: string;
      hasViber?: boolean;
      hasWhatsApp?: boolean;
      countryCode?: string;
      countryName?: string;
      region?: string;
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
        priceNegotiable: Boolean(patch.priceNegotiable),
        tradePossible: Boolean(patch.tradePossible),
        isActive: patch.isActive,
        rulesAccepted: true,
        legalDeclarationAccepted: true,
        updatedAt: serverTimestamp(),
      };
      if (!existingCloudAd?.legalDeclarationAtIso) {
        nextPayload.legalDeclarationAt = serverTimestamp();
      }
      nextPayload.brand = patch.brand?.trim() ? patch.brand.trim().slice(0, 60) : deleteField();
      nextPayload.technique = patch.technique || deleteField();
      nextPayload.condition = patch.condition || deleteField();
      nextPayload.deliveryMethod = patch.deliveryMethod || deleteField();
      nextPayload.rodLength = patch.rodLength?.trim() ? patch.rodLength.trim().slice(0, 32) : deleteField();
      nextPayload.castingWeight = patch.castingWeight?.trim() ? patch.castingWeight.trim().slice(0, 32) : deleteField();
      nextPayload.reelSize = patch.reelSize?.trim() ? patch.reelSize.trim().slice(0, 32) : deleteField();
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
      if (patch.region) {
        nextPayload.region = patch.region.trim().slice(0, 80);
      } else {
        nextPayload.region = deleteField();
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
        throw new Error(formatFriendlyFirestoreError(error, OperationType.UPDATE, `classified_ads/${adId}`));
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
                brand: patch.brand?.trim() ? patch.brand.trim().slice(0, 60) : undefined,
                technique: patch.technique,
                condition: patch.condition,
                priceNegotiable: Boolean(patch.priceNegotiable),
                tradePossible: Boolean(patch.tradePossible),
                deliveryMethod: patch.deliveryMethod,
                rodLength: patch.rodLength?.trim() || undefined,
                castingWeight: patch.castingWeight?.trim() || undefined,
                reelSize: patch.reelSize?.trim() || undefined,
                title: patch.title,
                description: patch.description,
                priceRsd: patch.priceRsd,
                currency: patch.currency,
                phone: patch.phone,
                hasViber: Boolean(patch.hasViber),
                hasWhatsApp: Boolean(patch.hasWhatsApp),
                countryCode: patch.countryCode,
                countryName: patch.countryName,
                region: patch.region,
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

  const handleRenewClassified = async (ad: ClassifiedAd) => {
    const nextExpiresMs = Date.now() + 30 * 24 * 60 * 60 * 1000;
    const nowIso = new Date().toISOString();
    const isCloud =
      cloudClassifieds.some((a) => a.id === ad.id) || myCloudClassifieds.some((a) => a.id === ad.id);
    if (user && isCloud) {
      try {
        await updateDoc(doc(db, 'classified_ads', ad.id), {
          expiresAt: Timestamp.fromMillis(nextExpiresMs),
          isActive: true,
          renewedAtIso: nowIso,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        throw new Error(formatFriendlyFirestoreError(error, OperationType.UPDATE, `classified_ads/${ad.id}`));
      }
    } else {
      setLocalClassifieds((prev) =>
        prev.map((item) =>
          item.id === ad.id
            ? {
                ...item,
                isActive: true,
                expiresAtIso: new Date(nextExpiresMs).toISOString(),
                renewedAtIso: nowIso,
              }
            : item
        )
      );
    }
  };

  const handleRateClassifiedSeller = async (ad: ClassifiedAd, stars: number) => {
    const safeStars = Math.min(5, Math.max(1, Math.round(stars)));
    if (!user) {
      setIsAuthModalOpen(true);
      throw new Error('Prijavi se na nalog da bi ocenio prodavca.');
    }
    if (ad.ownerId === user.uid) {
      throw new Error('Ne možeš oceniti sopstveni oglas.');
    }
    const storageKey = 'efh_rated_ads_v1';
    let ratedIds: string[] = [];
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) ratedIds = parsed.map(String);
      }
    } catch {
      // ignore storage errors
    }
    if (ratedIds.includes(ad.id)) {
      throw new Error('Već si ocenio ovog prodavca za ovaj oglas.');
    }
    const isCloud =
      cloudClassifieds.some((a) => a.id === ad.id) || myCloudClassifieds.some((a) => a.id === ad.id);
    if (isCloud) {
      try {
        await updateDoc(doc(db, 'classified_ads', ad.id), {
          sellerRatingSum: increment(safeStars),
          sellerRatingCount: increment(1),
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `classified_ads/${ad.id}`);
        throw error;
      }
    } else {
      setLocalClassifieds((prev) =>
        prev.map((item) =>
          item.id === ad.id
            ? {
                ...item,
                sellerRatingSum: (item.sellerRatingSum || 0) + safeStars,
                sellerRatingCount: (item.sellerRatingCount || 0) + 1,
              }
            : item
        )
      );
    }
    try {
      localStorage.setItem(storageKey, JSON.stringify([...ratedIds, ad.id].slice(-200)));
    } catch {
      // ignore storage errors
    }
  };

  const handleModerateClassified = async (adId: string, status: ApprovalStatus) => {
    if (!canModeratePanel) return;
    const isCloud =
      cloudClassifieds.some((a) => a.id === adId) ||
      myCloudClassifieds.some((a) => a.id === adId) ||
      adminArchivedClassifieds.some((a) => a.id === adId);
    if (user && isCloud) {
      try {
        await updateDoc(doc(db, 'classified_ads', adId), {
          approvalStatus: status,
          isActive: status !== 'rejected',
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `classified_ads/${adId}`);
      }
    } else {
      setLocalClassifieds((prev) =>
        prev.map((item) =>
          item.id === adId
            ? { ...item, approvalStatus: status, isActive: status !== 'rejected' }
            : item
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
        throw new Error(formatFriendlyFirestoreError(error, OperationType.UPDATE, `classified_ads/${ad.id}`));
      }
    } else {
      setLocalClassifieds((prev) =>
        prev.map((a) => (a.id === ad.id ? { ...a, isActive: !a.isActive } : a))
      );
    }
  };

  const handleDeleteClassified = async (adId: string) => {
    if (isPresentationMode) {
      setDeletedClassifiedIds((prev) => (prev.includes(adId) ? prev : [...prev, adId]));
      setLocalClassifieds((prev) => prev.filter((a) => a.id !== adId));
      return;
    }
    const inCloudList =
      cloudClassifieds.some((a) => a.id === adId) ||
      myCloudClassifieds.some((a) => a.id === adId);
    const isLocalOnly =
      localClassifieds.some((a) => a.id === adId) && !inCloudList;
    const isCloud = inCloudList || (canModeratePanel && !isLocalOnly);

    if (user && isCloud) {
      const retainUntilTs = Timestamp.fromMillis(Date.now() + 45 * 24 * 60 * 60 * 1000);
      setDeletedClassifiedIds((prev) => (prev.includes(adId) ? prev : [...prev, adId]));
      try {
        await updateDoc(doc(db, 'classified_ads', adId), {
          isActive: false,
          isDeleted: true,
          deletedAt: serverTimestamp(),
          deletedBy: user.uid,
          retainUntil: retainUntilTs,
          updatedAt: serverTimestamp(),
        });
        setLocalClassifieds((prev) => prev.filter((a) => a.id !== adId));
        setAuthNotice(
          'Oglas je uklonjen sa oglasne table i čuva se u Firebase bazi narednih 45 dana radi pravne evidencije.'
        );
      } catch (error) {
        setDeletedClassifiedIds((prev) => prev.filter((id) => id !== adId));
        throw new Error(formatFriendlyFirestoreError(error, OperationType.UPDATE, `classified_ads/${adId}`));
      }
    } else {
      setDeletedClassifiedIds((prev) => (prev.includes(adId) ? prev : [...prev, adId]));
      setLocalClassifieds((prev) => prev.filter((a) => a.id !== adId));
    }
  };

  const handlePurgeExpiredClassified = async (adId: string) => {
    if (!canModeratePanel) return;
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
      isAdmin || user.emailVerified
    );
    if (!canWritePublic) {
      throw new Error('Potvrdi email adresu ili se prijavi putem Google (Gmail) naloga da bi prijavio oglas.');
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
    if (!canModeratePanel) return;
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
    if (!canModeratePanel) return;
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
      throw new Error('Prijavi se na nalog da bi poslao prijavu profila sponzora u Admin panel.');
    }
    const canWritePublic = Boolean(
      isAdmin || user.emailVerified
    );
    if (!canWritePublic) {
      throw new Error(
        'Potvrdi email adresu ili se prijavi putem Google (Gmail) naloga da bi prijavio profil sponzora.'
      );
    }
    if (shop.isBuiltin || shop.ownerId === 'local') {
      throw new Error('Ovaj unos nije u bazi sponzora — kontaktiraj administratora putem emaila.');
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
    if (!canModeratePanel) return;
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
    if (!canModeratePanel) return;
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
        isAdmin || user.emailVerified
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
    if (isPresentationMode) {
      const uid = effectiveUid || 'local';
      const hasOrg =
        (presentationSandbox.commercialOrgs || []).some(
          (o) => o.approvalStatus === 'approved' && (o.ownerId === uid || o.delegateUids?.includes(uid))
        ) ||
        (presentationSandbox.associations || []).some(
          (a) => a.approvalStatus === 'approved' && (a.ownerId === uid || a.delegateUids?.includes(uid))
        ) ||
        (presentationSandbox.federations || []).some(
          (f) => f.approvalStatus === 'approved' && (f.ownerId === uid || f.delegateUids?.includes(uid))
        );
      if (!hasOrg) {
        throw new Error('Samo registrovane i odobrene organizacije mogu dodati privrednu vodu.');
      }
      const localId = makeSafeId('water');
      const newWater: CommercialWater = {
        ...water,
        id: localId,
        ownerId: uid,
        authorName: effectiveDisplayName,
        isActive: true,
        createdAtIso: new Date().toISOString(),
        createdAtLabel: t.reports.today,
      };
      setPresentationSandbox((prev) => ({
        ...prev,
        commercialWaters: [newWater, ...(prev.commercialWaters || [])],
      }));
      return;
    }
    if (!user) {
      throw new Error('Samo registrovane i odobrene organizacije mogu dodati privrednu vodu.');
    }
    const uid = user.uid;
    const myApprovedOrgIds = new Set<string>();
    displayedCommercialOrganizers.forEach((o) => {
      if (
        o.approvalStatus === 'approved' &&
        (o.ownerId === uid || o.delegateUids?.includes(uid) || (o.delegates || []).some((d) => d.uid === uid))
      ) {
        myApprovedOrgIds.add(o.id);
      }
    });
    associations.forEach((a) => {
      if (
        a.approvalStatus === 'approved' &&
        (a.ownerId === uid || a.delegateUids?.includes(uid) || (a.delegates || []).some((d) => d.uid === uid))
      ) {
        myApprovedOrgIds.add(a.id);
      }
    });
    displayedNationalFederations.forEach((f) => {
      if (
        f.approvalStatus === 'approved' &&
        (f.ownerId === uid || f.delegateUids?.includes(uid) || (f.delegates || []).some((d) => d.uid === uid))
      ) {
        myApprovedOrgIds.add(f.id);
      }
    });

    if (!isAdmin && myApprovedOrgIds.size === 0) {
      throw new Error('Samo registrovane i odobrene organizacije mogu dodati privrednu vodu.');
    }

    const id = makeSafeId('water');
    const canWritePublic = Boolean(isAdmin || user.emailVerified);
    if (!canWritePublic) {
      throw new Error(
        'Potvrdi svoju email adresu ili se prijavi putem Google (Gmail) naloga da bi javno oglasio privrednu vodu.'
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
      rulesAccepted: true,
      legalDeclarationAccepted: true,
      legalDeclarationAt: serverTimestamp(),
      legalDisclaimerVersion: 'v1',
      isActive: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    const firstApprovedOrgId = Array.from(myApprovedOrgIds)[0];
    const resolvedWaterOrgId =
      water.organizerEntityId || activeCommercialOrg?.id || (!isAdmin ? firstApprovedOrgId : undefined);
    if (resolvedWaterOrgId) {
      payload.organizerEntityId = resolvedWaterOrgId.slice(0, 64);
    }
    if (water.countryCode) payload.countryCode = water.countryCode.slice(0, 8);
    if (water.countryName) payload.countryName = water.countryName.slice(0, 80);
    if (water.region) payload.region = water.region.trim().slice(0, 80);
    if (water.facilities) payload.facilities = water.facilities.slice(0, 160);
    if (Array.isArray(water.amenities) && water.amenities.length > 0) {
      payload.amenities = Array.from(new Set(water.amenities)).slice(0, 16);
    }
    if (water.fishingRegime) payload.fishingRegime = water.fishingRegime;
    if (water.hostTips?.trim()) payload.hostTips = water.hostTips.trim().slice(0, 400);
    if (typeof water.pegCount === 'number' && water.pegCount >= 1 && water.pegCount <= 500) {
      payload.pegCount = Math.round(water.pegCount);
    }
    if (typeof water.maxRods === 'number' && water.maxRods >= 1 && water.maxRods <= 10) {
      payload.maxRods = Math.round(water.maxRods);
    }
    if (water.lakeRecord?.trim()) payload.lakeRecord = water.lakeRecord.trim().slice(0, 80);
    if (water.mandatoryGear?.trim()) payload.mandatoryGear = water.mandatoryGear.trim().slice(0, 200);
    if (typeof water.reservationRequired === 'boolean') {
      payload.reservationRequired = water.reservationRequired;
    }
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
  };

  const handleUpdateWater = async (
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
  ) => {
    const isCloud =
      !isPresentationMode &&
      (cloudWaters.some((w) => w.id === waterId) || myCloudWaters.some((w) => w.id === waterId));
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
        rulesAccepted: true,
        legalDeclarationAccepted: true,
        legalDeclarationAt: serverTimestamp(),
        legalDisclaimerVersion: 'v1',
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
      if (patch.region) {
        nextPayload.region = patch.region.trim().slice(0, 80);
      } else {
        nextPayload.region = deleteField();
      }
      if (patch.facilities) {
        nextPayload.facilities = patch.facilities.slice(0, 160);
      } else {
        nextPayload.facilities = deleteField();
      }
      if (Array.isArray(patch.amenities) && patch.amenities.length > 0) {
        nextPayload.amenities = Array.from(new Set(patch.amenities)).slice(0, 16);
      } else {
        nextPayload.amenities = deleteField();
      }
      if (patch.fishingRegime) {
        nextPayload.fishingRegime = patch.fishingRegime;
      } else {
        nextPayload.fishingRegime = deleteField();
      }
      if (patch.hostTips?.trim()) {
        nextPayload.hostTips = patch.hostTips.trim().slice(0, 400);
      } else {
        nextPayload.hostTips = deleteField();
      }
      if (typeof patch.pegCount === 'number' && patch.pegCount >= 1 && patch.pegCount <= 500) {
        nextPayload.pegCount = Math.round(patch.pegCount);
      } else {
        nextPayload.pegCount = deleteField();
      }
      if (typeof patch.maxRods === 'number' && patch.maxRods >= 1 && patch.maxRods <= 10) {
        nextPayload.maxRods = Math.round(patch.maxRods);
      } else {
        nextPayload.maxRods = deleteField();
      }
      if (patch.lakeRecord?.trim()) {
        nextPayload.lakeRecord = patch.lakeRecord.trim().slice(0, 80);
      } else {
        nextPayload.lakeRecord = deleteField();
      }
      if (patch.mandatoryGear?.trim()) {
        nextPayload.mandatoryGear = patch.mandatoryGear.trim().slice(0, 200);
      } else {
        nextPayload.mandatoryGear = deleteField();
      }
      if (typeof patch.reservationRequired === 'boolean') {
        nextPayload.reservationRequired = patch.reservationRequired;
      } else {
        nextPayload.reservationRequired = deleteField();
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
                region: patch.region,
                city: patch.city,
                fishSpecies: patch.fishSpecies,
                dailyTicketPrice: patch.dailyTicketPrice,
                currency: patch.currency,
                rulesAndConditions: patch.rulesAndConditions,
                facilities: patch.facilities,
                amenities: patch.amenities,
                fishingRegime: patch.fishingRegime,
                hostTips: patch.hostTips,
                pegCount: patch.pegCount,
                maxRods: patch.maxRods,
                lakeRecord: patch.lakeRecord,
                mandatoryGear: patch.mandatoryGear,
                reservationRequired: patch.reservationRequired,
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
      !isPresentationMode &&
      (cloudWaters.some((w) => w.id === water.id) ||
        myCloudWaters.some((w) => w.id === water.id) ||
        adminCloudWaters.some((w) => w.id === water.id));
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
      !isPresentationMode &&
      (cloudWaters.some((w) => w.id === waterId) ||
        myCloudWaters.some((w) => w.id === waterId) ||
        adminCloudWaters.some((w) => w.id === waterId));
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

  const handleRequestWaterPromo = async (
    water: CommercialWater,
    payload: { tagline: string; durationDays: number }
  ) => {
    const cleanTagline = payload.tagline.trim().slice(0, 100);
    const safeDays = Math.max(1, Math.min(365, Math.round(payload.durationDays || 30)));
    const isCloud =
      !isPresentationMode &&
      (cloudWaters.some((w) => w.id === water.id) || myCloudWaters.some((w) => w.id === water.id));
    if (user && isCloud && water.ownerId !== 'local') {
      const canWritePublic = Boolean(isAdmin || user.emailVerified);
      if (!canWritePublic) {
        throw new Error(
          'Potvrdi email adresu ili se prijavi putem Google (Gmail) naloga da bi poslao zahtev za promociju jezera.'
        );
      }
      const updatePayload: Record<string, unknown> = {
        promoBannerRequested: true,
        promoBannerDurationDays: safeDays,
        promoBannerTagline: cleanTagline || deleteField(),
        updatedAt: serverTimestamp(),
      };
      try {
        await updateDoc(doc(db, 'commercial_waters', water.id), updatePayload);
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `commercial_waters/${water.id}`);
      }
    } else {
      if (isPresentationMode) {
        setPresentationSandbox((prev) => ({
          ...prev,
          commercialWaters: (prev.commercialWaters || []).map((w) =>
            w.id === water.id
              ? {
                  ...w,
                  promoBannerRequested: true,
                  promoBannerDurationDays: safeDays,
                  promoBannerTagline: cleanTagline || undefined,
                }
              : w
          ),
        }));
      } else {
        setLocalWaters((prev) =>
          prev.map((w) =>
            w.id === water.id
              ? {
                  ...w,
                  promoBannerRequested: true,
                  promoBannerDurationDays: safeDays,
                  promoBannerTagline: cleanTagline || undefined,
                }
              : w
          )
        );
      }
    }
  };

  const handleSetWaterPromo = async (
    waterId: string,
    opts: { active: boolean; durationDays?: number; tagline?: string }
  ) => {
    if (!isAdmin && !isPresentationMode) return;
    const safeDays = Math.max(1, Math.min(365, Math.round(opts.durationDays || 30)));
    const expiresDate = new Date(Date.now() + safeDays * 86400000);
    const hasTaglineArg = typeof opts.tagline === 'string';
    const cleanTagline = hasTaglineArg ? opts.tagline!.trim().slice(0, 100) : '';
    const isCloud =
      !isPresentationMode &&
      (cloudWaters.some((w) => w.id === waterId) ||
        myCloudWaters.some((w) => w.id === waterId) ||
        adminCloudWaters.some((w) => w.id === waterId));
    if (user && isCloud) {
      const payload: Record<string, unknown> = {
        promoBannerActive: opts.active,
        promoBannerRequested: false,
        updatedAt: serverTimestamp(),
      };
      if (opts.active) {
        payload.promoBannerDurationDays = safeDays;
        payload.promoBannerExpiresAt = Timestamp.fromDate(expiresDate);
      } else {
        payload.promoBannerExpiresAt = deleteField();
      }
      if (hasTaglineArg) {
        payload.promoBannerTagline = cleanTagline || deleteField();
      }
      try {
        await updateDoc(doc(db, 'commercial_waters', waterId), payload);
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `commercial_waters/${waterId}`);
      }
    } else if (isPresentationMode) {
      setPresentationSandbox((prev) => ({
        ...prev,
        commercialWaters: (prev.commercialWaters || []).map((w) =>
          w.id === waterId
            ? {
                ...w,
                promoBannerActive: opts.active,
                promoBannerRequested: false,
                promoBannerDurationDays: opts.active ? safeDays : w.promoBannerDurationDays,
                promoBannerExpiresAtIso: opts.active ? expiresDate.toISOString() : undefined,
                promoBannerTagline: hasTaglineArg
                  ? cleanTagline || undefined
                  : w.promoBannerTagline,
              }
            : w
        ),
      }));
    } else {
      setLocalWaters((prev) =>
        prev.map((w) =>
          w.id === waterId
            ? {
                ...w,
                promoBannerActive: opts.active,
                promoBannerRequested: false,
                promoBannerDurationDays: opts.active ? safeDays : w.promoBannerDurationDays,
                promoBannerExpiresAtIso: opts.active ? expiresDate.toISOString() : undefined,
                promoBannerTagline: hasTaglineArg
                  ? cleanTagline || undefined
                  : w.promoBannerTagline,
              }
            : w
        )
      );
    }
  };

  const handleTrackWaterPromoClick = async (waterId: string) => {
    if (!user || isPresentationMode) return;
    const isCloud =
      cloudWaters.some((w) => w.id === waterId) || myCloudWaters.some((w) => w.id === waterId);
    if (!isCloud) return;
    const sessionKey = `water_promo_click_${waterId}`;
    try {
      if (sessionStorage.getItem(sessionKey) === '1') return;
      sessionStorage.setItem(sessionKey, '1');
    } catch {
      // ignore storage errors
    }
    try {
      await updateDoc(doc(db, 'commercial_waters', waterId), {
        promoBannerClicks: increment(1),
        updatedAt: serverTimestamp(),
      });
    } catch {
      // Non-critical analytics increment; ignore transient permission/offline issues
    }
  };

  const handleOpenCommercialWaters = (waterId?: string) => {
    if (waterId) {
      void handleTrackWaterPromoClick(waterId);
      setFocusedWaterId(waterId);
    } else {
      setFocusedWaterId(null);
    }
    setCompetitionsSubTab('waters');
    setActiveTab('takmicenja');
    if (!waterId) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // Commercial Waters: Peg Reservations (PII-isolated), Public Reviews, Private Host Feedback & Reports
  const handleCreateWaterReservation = async (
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
  ) => {
    if (!input.legalAccepted) {
      throw new Error('Potrebno je da prihvatiš uslove i odgovornost za tačnost podataka.');
    }
    const cleanPhone = input.anglerPhone.trim().slice(0, 40);
    if (cleanPhone.length < 5) {
      throw new Error('Obavezan je ispravan broj telefona kako bi domaćin vode mogao da te pozove.');
    }
    const cleanName = input.anglerName.trim().slice(0, 80) || effectiveDisplayName || 'Ribolovac';
    const cleanDate = input.arrivalDate.trim().slice(0, 40);
    if (cleanDate.length < 4) {
      throw new Error('Izaberi datum dolaska na vodu.');
    }
    const safeCount = Math.min(20, Math.max(1, Math.round(Number(input.anglersCount) || 1)));
    const allowedExtras: CommercialWaterReservationExtra[] = ['smestaj', 'camac', 'oprema', 'mamci', 'hrana'];
    const cleanExtras = Array.isArray(input.requestedExtras)
      ? Array.from(new Set(input.requestedExtras.filter((x) => allowedExtras.includes(x)))).slice(0, 8)
      : [];

    const isCloudWater =
      !isPresentationMode &&
      (cloudWaters.some((w) => w.id === water.id) || myCloudWaters.some((w) => w.id === water.id));

    if (isPresentationMode || !isCloudWater) {
      const localRes: CommercialWaterReservation = {
        id: makeSafeId('wres'),
        waterId: water.id,
        waterName: water.name.slice(0, 120),
        waterOwnerId: water.ownerId || 'local',
        organizerEntityId: water.organizerEntityId,
        anglerId: effectiveUid || 'local',
        anglerName: cleanName,
        anglerPhone: cleanPhone,
        arrivalDate: cleanDate,
        duration: input.duration,
        anglersCount: safeCount,
        preferredPeg: input.preferredPeg?.trim().slice(0, 40) || undefined,
        requestedExtras: cleanExtras.length > 0 ? cleanExtras : undefined,
        note: input.note?.trim().slice(0, 400) || undefined,
        legalAccepted: true,
        status: 'pending',
        createdAtIso: new Date().toISOString(),
        createdAtLabel: t.reports.today,
      };
      if (isPresentationMode) {
        setPresentationSandbox((prev) => ({
          ...prev,
          waterReservations: [localRes, ...(prev.waterReservations || [])],
        }));
      } else {
        setLocalWaterReservations((prev) => [localRes, ...prev]);
      }
      return;
    }

    if (!user || (!isAdmin && !user.emailVerified)) {
      throw new Error('Prijavi se putem potvrđenog naloga da bi poslao zahtev za rezervaciju.');
    }

    const resId = makeSafeId('wres');
    const payload: Record<string, unknown> = {
      waterId: water.id,
      waterName: water.name.slice(0, 120),
      waterOwnerId: water.ownerId,
      anglerId: user.uid,
      anglerName: cleanName,
      anglerPhone: cleanPhone,
      arrivalDate: cleanDate,
      duration: input.duration,
      anglersCount: safeCount,
      legalAccepted: true,
      legalDeclarationAt: serverTimestamp(),
      status: 'pending',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (water.organizerEntityId) payload.organizerEntityId = water.organizerEntityId.slice(0, 128);
    if (input.preferredPeg?.trim()) payload.preferredPeg = input.preferredPeg.trim().slice(0, 40);
    if (cleanExtras.length > 0) payload.requestedExtras = cleanExtras;
    if (input.note?.trim()) payload.note = input.note.trim().slice(0, 400);

    try {
      await setDoc(doc(db, 'commercial_water_reservations', resId), payload);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `commercial_water_reservations/${resId}`);
      throw error;
    }
  };

  const handleUpdateWaterReservationStatus = async (
    res: CommercialWaterReservation,
    status: CommercialWaterReservationStatus,
    hostReply?: string
  ) => {
    const isCloudRes =
      !isPresentationMode &&
      (incomingWaterReservations.some((r) => r.id === res.id) ||
        mySentWaterReservations.some((r) => r.id === res.id));

    if (isPresentationMode) {
      setPresentationSandbox((prev) => ({
        ...prev,
        waterReservations: (prev.waterReservations || []).map((r) =>
          r.id === res.id
            ? {
                ...r,
                status,
                hostReply:
                  hostReply !== undefined
                    ? hostReply.trim().slice(0, 300) || undefined
                    : r.hostReply,
              }
            : r
        ),
      }));
      return;
    }

    if (!isCloudRes || !user) {
      setLocalWaterReservations((prev) =>
        prev.map((r) =>
          r.id === res.id
            ? {
                ...r,
                status,
                hostReply: hostReply !== undefined ? hostReply.trim().slice(0, 300) || undefined : r.hostReply,
              }
            : r
        )
      );
      return;
    }

    const patch: Record<string, unknown> = {
      status,
      updatedAt: serverTimestamp(),
    };
    if (res.waterOwnerId === user.uid || isAdmin) {
      const cleanReply = (hostReply || '').trim().slice(0, 300);
      if (cleanReply) {
        patch.hostReply = cleanReply;
      }
    }
    try {
      await updateDoc(doc(db, 'commercial_water_reservations', res.id), patch);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `commercial_water_reservations/${res.id}`);
      throw error;
    }
  };

  const handleDeleteWaterReservation = async (resId: string) => {
    if (isPresentationMode) {
      setPresentationSandbox((prev) => ({
        ...prev,
        waterReservations: (prev.waterReservations || []).filter((r) => r.id !== resId),
      }));
      return;
    }
    const isCloudRes =
      incomingWaterReservations.some((r) => r.id === resId) ||
      mySentWaterReservations.some((r) => r.id === resId);
    if (user && isCloudRes) {
      try {
        await deleteDoc(doc(db, 'commercial_water_reservations', resId));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `commercial_water_reservations/${resId}`);
      }
    } else {
      setLocalWaterReservations((prev) => prev.filter((r) => r.id !== resId));
    }
  };

  const handleLoadWaterReviews = async (waterId: string) => {
    const isCloudWater =
      !isPresentationMode &&
      (cloudWaters.some((w) => w.id === waterId) || myCloudWaters.some((w) => w.id === waterId));
    if (!isCloudWater) return;
    try {
      const snap = await getDocs(
        query(collection(db, `commercial_waters/${waterId}/reviews`), where('legalAccepted', '==', true))
      );
      const list: CommercialWaterReview[] = snap.docs
        .map((d) => {
          const data = d.data();
          const createdTs = data.createdAt?.toDate ? (data.createdAt.toDate() as Date) : null;
          return {
            id: d.id,
            waterId: String(data.waterId || waterId),
            authorId: String(data.authorId || d.id),
            authorName: String(data.authorName || 'Ribolovac'),
            rating: Number(data.rating || 5),
            comment: String(data.comment || ''),
            legalAccepted: Boolean(data.legalAccepted),
            createdAtIso: createdTs ? createdTs.toISOString() : undefined,
            createdAtLabel: createdTs
              ? createdTs.toLocaleDateString(locale, { day: 'numeric', month: 'short' })
              : undefined,
          };
        })
        .sort((a, b) => (b.createdAtIso || '').localeCompare(a.createdAtIso || ''));
      setWaterReviewsByWater((prev) => ({ ...prev, [waterId]: list }));
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, `commercial_waters/${waterId}/reviews`);
    }
  };

  const handleSaveWaterReview = async (
    water: CommercialWater,
    input: { rating: number; comment: string; legalAccepted: boolean }
  ) => {
    if (!input.legalAccepted) {
      throw new Error('Potrebno je da prihvatiš izjavu o istinitosti i odgovornosti utiska.');
    }
    const cleanRating = Math.min(5, Math.max(1, Math.round(Number(input.rating) || 5)));
    const cleanComment = input.comment.trim().slice(0, 500);
    if (cleanComment.length < 3) {
      throw new Error('Unesi kratak utisak (bar 3 karaktera).');
    }

    const isCloudWater =
      !isPresentationMode &&
      (cloudWaters.some((w) => w.id === water.id) || myCloudWaters.some((w) => w.id === water.id));

    if (isPresentationMode || !isCloudWater) {
      const uid = effectiveUid || 'local';
      const localRev: CommercialWaterReview = {
        id: uid,
        waterId: water.id,
        authorId: uid,
        authorName: (effectiveDisplayName || 'Ribolovac').slice(0, 80),
        rating: cleanRating,
        comment: cleanComment,
        legalAccepted: true,
        createdAtIso: new Date().toISOString(),
        createdAtLabel: t.reports.today,
      };
      if (isPresentationMode) {
        setPresentationSandbox((prev) => {
          const existingList = (prev.waterReviewsByWater || {})[water.id] || [];
          return {
            ...prev,
            waterReviewsByWater: {
              ...(prev.waterReviewsByWater || {}),
              [water.id]: [localRev, ...existingList.filter((r) => r.id !== uid)],
            },
          };
        });
      } else {
        setWaterReviewsByWater((prev) => {
          const existingList = prev[water.id] || [];
          return {
            ...prev,
            [water.id]: [localRev, ...existingList.filter((r) => r.id !== uid)],
          };
        });
      }
      return;
    }

    if (!user || (!isAdmin && !user.emailVerified)) {
      throw new Error('Prijavi se putem potvrđenog naloga da bi ostavio ocenu i utisak.');
    }

    const reviewRef = doc(db, `commercial_waters/${water.id}/reviews`, user.uid);
    const existingReview = (waterReviewsByWater[water.id] || []).find((r) => r.authorId === user.uid);
    const authorName = (user.displayName || user.email?.split('@')[0] || 'Ribolovac').slice(0, 80);

    try {
      if (existingReview) {
        await updateDoc(reviewRef, {
          authorName,
          rating: cleanRating,
          comment: cleanComment,
          legalAccepted: true,
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(reviewRef, {
          waterId: water.id,
          authorId: user.uid,
          authorName,
          rating: cleanRating,
          comment: cleanComment,
          legalAccepted: true,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      await handleLoadWaterReviews(water.id);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `commercial_waters/${water.id}/reviews/${user.uid}`);
      throw error;
    }
  };

  const handleDeleteWaterReview = async (waterId: string, reviewId: string) => {
    if (isPresentationMode) {
      setPresentationSandbox((prev) => ({
        ...prev,
        waterReviewsByWater: {
          ...(prev.waterReviewsByWater || {}),
          [waterId]: ((prev.waterReviewsByWater || {})[waterId] || []).filter((r) => r.id !== reviewId),
        },
      }));
      return;
    }
    const isCloudWater =
      cloudWaters.some((w) => w.id === waterId) || myCloudWaters.some((w) => w.id === waterId);
    if (user && isCloudWater) {
      try {
        await deleteDoc(doc(db, `commercial_waters/${waterId}/reviews`, reviewId));
        setWaterReviewsByWater((prev) => ({
          ...prev,
          [waterId]: (prev[waterId] || []).filter((r) => r.id !== reviewId),
        }));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `commercial_waters/${waterId}/reviews/${reviewId}`);
      }
    } else {
      setWaterReviewsByWater((prev) => ({
        ...prev,
        [waterId]: (prev[waterId] || []).filter((r) => r.id !== reviewId),
      }));
    }
  };

  const handleSendWaterPrivateFeedback = async (
    water: CommercialWater,
    input: { message: string; rating?: number; senderPhone?: string; legalAccepted: boolean }
  ) => {
    if (!input.legalAccepted) {
      throw new Error('Potrebno je da prihvatiš uslove pre slanja privatne poruke domaćinu.');
    }
    const cleanMessage = input.message.trim().slice(0, 600);
    if (cleanMessage.length < 3) {
      throw new Error('Unesi poruku za domaćina (bar 3 karaktera).');
    }
    const cleanPhone = input.senderPhone?.trim().slice(0, 40) || undefined;
    const cleanRating =
      typeof input.rating === 'number' && input.rating >= 1 && input.rating <= 5
        ? Math.round(input.rating)
        : undefined;

    const isCloudWater =
      !isPresentationMode &&
      (cloudWaters.some((w) => w.id === water.id) || myCloudWaters.some((w) => w.id === water.id));

    if (isPresentationMode || !isCloudWater) {
      const localItem: CommercialWaterPrivateFeedback = {
        id: makeSafeId('wfb'),
        waterId: water.id,
        waterName: water.name.slice(0, 120),
        waterOwnerId: water.ownerId || 'local',
        senderId: effectiveUid || 'local',
        senderName: (effectiveDisplayName || 'Ribolovac').slice(0, 80),
        senderPhone: cleanPhone,
        rating: cleanRating,
        message: cleanMessage,
        legalAccepted: true,
        isReadByOwner: false,
        createdAtIso: new Date().toISOString(),
        createdAtLabel: t.reports.today,
      };
      if (isPresentationMode) {
        setPresentationSandbox((prev) => ({
          ...prev,
          waterPrivateFeedback: [localItem, ...(prev.waterPrivateFeedback || [])],
        }));
      } else {
        setLocalWaterFeedback((prev) => [localItem, ...prev]);
      }
      return;
    }

    if (!user || (!isAdmin && !user.emailVerified)) {
      throw new Error('Prijavi se putem potvrđenog naloga da bi poslao privatnu povratnu informaciju domaćinu.');
    }

    const fbId = makeSafeId('wfb');
    const payload: Record<string, unknown> = {
      waterId: water.id,
      waterName: water.name.slice(0, 120),
      waterOwnerId: water.ownerId,
      senderId: user.uid,
      senderName: (user.displayName || user.email?.split('@')[0] || 'Ribolovac').slice(0, 80),
      message: cleanMessage,
      legalAccepted: true,
      isReadByOwner: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (cleanPhone) payload.senderPhone = cleanPhone;
    if (cleanRating !== undefined) payload.rating = cleanRating;

    try {
      await setDoc(doc(db, 'commercial_water_feedback', fbId), payload);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `commercial_water_feedback/${fbId}`);
      throw error;
    }
  };

  const handleMarkWaterFeedbackRead = async (feedbackId: string) => {
    if (isPresentationMode) {
      setPresentationSandbox((prev) => ({
        ...prev,
        waterPrivateFeedback: (prev.waterPrivateFeedback || []).map((f) =>
          f.id === feedbackId ? { ...f, isReadByOwner: true } : f
        ),
      }));
      return;
    }
    const isCloudFb = incomingWaterFeedback.some((f) => f.id === feedbackId);
    if (user && isCloudFb) {
      try {
        await updateDoc(doc(db, 'commercial_water_feedback', feedbackId), {
          isReadByOwner: true,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `commercial_water_feedback/${feedbackId}`);
      }
    } else {
      setLocalWaterFeedback((prev) =>
        prev.map((f) => (f.id === feedbackId ? { ...f, isReadByOwner: true } : f))
      );
    }
  };

  const handleDeleteWaterPrivateFeedback = async (feedbackId: string) => {
    if (isPresentationMode) {
      setPresentationSandbox((prev) => ({
        ...prev,
        waterPrivateFeedback: (prev.waterPrivateFeedback || []).filter((f) => f.id !== feedbackId),
      }));
      return;
    }
    const isCloudFb =
      incomingWaterFeedback.some((f) => f.id === feedbackId) ||
      mySentWaterFeedback.some((f) => f.id === feedbackId);
    if (user && isCloudFb) {
      try {
        await deleteDoc(doc(db, 'commercial_water_feedback', feedbackId));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `commercial_water_feedback/${feedbackId}`);
      }
    } else {
      setLocalWaterFeedback((prev) => prev.filter((f) => f.id !== feedbackId));
    }
  };

  const handleReportCommercialWater = async (
    water: CommercialWater,
    payload: { reason: CommercialWaterReportReason; details?: string }
  ) => {
    if (isPresentationMode || water.ownerId === 'local') {
      return;
    }
    if (!user || (!isAdmin && !user.emailVerified)) {
      throw new Error('Prijavi se putem potvrđenog naloga da bi prijavio sporan oglas.');
    }
    const reportId = makeSafeId('wrep');
    const docPayload: Record<string, unknown> = {
      waterId: water.id,
      waterName: water.name.slice(0, 120),
      waterOwnerId: water.ownerId,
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
      await setDoc(doc(db, 'commercial_water_reports', reportId), docPayload);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `commercial_water_reports/${reportId}`);
      throw error;
    }
  };

  const handleUpdateWaterReportStatus = async (
    reportId: string,
    status: 'resolved' | 'dismissed'
  ) => {
    if (!canModeratePanel) return;
    try {
      await updateDoc(doc(db, 'commercial_water_reports', reportId), {
        status,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `commercial_water_reports/${reportId}`);
    }
  };

  const handleDeleteWaterReport = async (reportId: string) => {
    if (!canModeratePanel) return;
    try {
      await deleteDoc(doc(db, 'commercial_water_reports', reportId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `commercial_water_reports/${reportId}`);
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

    if (user && !isPresentationMode) {
      const canWritePublic = Boolean(
        isAdmin || user.emailVerified
      );
      if (!canWritePublic) {
        throw new Error(
          'Potvrdi svoju email adresu ili se prijavi putem Google (Gmail) naloga da bi objavio takmičenje ili kup.'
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
              (a.ownerId === user.uid ||
                Boolean(a.delegateUids?.includes(user.uid)) ||
                (a.delegates || []).some((d) => d.uid === user.uid))
          ))
          ? comp.assocId
          : undefined;

      const allowedFederationId =
        comp.organizerEntityId &&
        (isAdmin ||
          displayedNationalFederations.some(
            (f) =>
              f.id === comp.organizerEntityId &&
              f.approvalStatus === 'approved' &&
              (f.ownerId === user.uid ||
                Boolean(f.delegateUids?.includes(user.uid)) ||
                (f.delegates || []).some((d) => d.uid === user.uid))
          ))
          ? comp.organizerEntityId.trim().slice(0, 64)
          : undefined;

      const allowedCommercialOrgId =
        comp.organizerEntityId &&
        (isAdmin ||
          displayedCommercialOrganizers.some(
            (o) =>
              o.id === comp.organizerEntityId &&
              o.approvalStatus === 'approved' &&
              (o.ownerId === user.uid ||
                Boolean(o.delegateUids?.includes(user.uid)) ||
                (o.delegates || []).some((d) => d.uid === user.uid))
          ))
          ? comp.organizerEntityId.trim().slice(0, 64)
          : undefined;

      if (!isAdmin) {
        if (resolvedScope === 'udruzenje' && !allowedAssocId) {
          throw new Error(
            'Samo odobreni predsednik ili ovlašćeni zamenik udruženja može objaviti takmičenje udruženja.'
          );
        }
        if (resolvedScope === 'asocijacija' && !allowedFederationId) {
          throw new Error(
            'Samo odobreni nacionalni savez / asocijacija (ili ovlašćeni zamenik) može objaviti Kup asocijacije.'
          );
        }
        if (resolvedScope === 'komercijalno' && !allowedCommercialOrgId) {
          throw new Error(
            'Samo odobreni organizator komercijalnog revira (ili ovlašćeni zamenik) može objaviti komercijalni kup.'
          );
        }
      }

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
      const validatedOrganizerEntityId =
        resolvedScope === 'asocijacija'
          ? allowedFederationId
          : resolvedScope === 'komercijalno'
            ? allowedCommercialOrgId
            : undefined;
      if (validatedOrganizerEntityId) {
        payload.organizerEntityId = validatedOrganizerEntityId;
      }
      if (comp.countryCode) payload.countryCode = comp.countryCode.slice(0, 8);
      if (comp.countryName) payload.countryName = comp.countryName.slice(0, 80);
      if (comp.region) payload.region = comp.region.trim().slice(0, 80);
      if (comp.gatheringTime && comp.gatheringTime.trim()) {
        payload.gatheringTime = comp.gatheringTime.trim().slice(0, 10);
      }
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
      const cleanSponsors = sanitizeCompetitionSponsors(comp.competitionSponsors);
      if (cleanSponsors) {
        payload.competitionSponsors = cleanSponsors;
      }
      const cleanLiveLinks = sanitizeCompetitionLiveLinks(comp.liveStreamLinks);
      if (cleanLiveLinks) {
        payload.liveStreamLinks = cleanLiveLinks;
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
          approvalStatus: isPresentationMode ? 'approved' : 'pending',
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
        100,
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
      region?: string;
      city: string;
      lat?: number;
      lng?: number;
      showOnMap?: boolean;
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
      photoDataUrl?: string;
      legalDeclarationAccepted?: boolean;
      isActive: boolean;
    }
  ) => {
    const existingComp =
      adminCloudCompetitions.find((c) => c.id === compId) ||
      myCloudCompetitions.find((c) => c.id === compId) ||
      cloudCompetitions.find((c) => c.id === compId);
    const isCloud = !isPresentationMode && Boolean(existingComp);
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
      const cleanSponsors = sanitizeCompetitionSponsors(patch.competitionSponsors);
      if (cleanSponsors) {
        nextPayload.competitionSponsors = cleanSponsors;
      } else {
        nextPayload.competitionSponsors = deleteField();
      }
      const cleanLiveLinks = sanitizeCompetitionLiveLinks(patch.liveStreamLinks);
      if (cleanLiveLinks) {
        nextPayload.liveStreamLinks = cleanLiveLinks;
      } else {
        nextPayload.liveStreamLinks = deleteField();
      }
      if (!existingComp?.legalDeclarationAtIso) {
        nextPayload.legalDeclarationAt = serverTimestamp();
      }
      if (patch.gatheringTime && patch.gatheringTime.trim()) {
        nextPayload.gatheringTime = patch.gatheringTime.trim().slice(0, 10);
      } else {
        nextPayload.gatheringTime = deleteField();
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
      if (patch.region) {
        nextPayload.region = patch.region.trim().slice(0, 80);
      } else {
        nextPayload.region = deleteField();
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
                gatheringTime: patch.gatheringTime,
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
                competitionSponsors: sanitizeCompetitionSponsors(patch.competitionSponsors),
                liveStreamLinks: sanitizeCompetitionLiveLinks(patch.liveStreamLinks),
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

  const handleAdminUpdateCompetitionSponsors = async (
    compId: string,
    sponsors: CompetitionSponsorsBlock | undefined,
    clearLegacyGeneral = false
  ) => {
    if (!isAdmin || !user) return;
    const cleanSponsors = sanitizeCompetitionSponsors(sponsors);
    const payload: Record<string, unknown> = {
      updatedAt: serverTimestamp(),
      competitionSponsors: cleanSponsors ? cleanSponsors : deleteField(),
    };
    if (clearLegacyGeneral) {
      payload.eventSponsorName = deleteField();
      payload.eventSponsorLogoUrl = deleteField();
      payload.eventSponsorUrl = deleteField();
    }
    try {
      await updateDoc(doc(db, 'competitions', compId), payload);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `competitions/${compId}`);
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
      isAdmin || user.emailVerified
    );
    if (!canWritePublic) {
      throw new Error(
        'Potvrdi email adresu ili se prijavi putem Google (Gmail) naloga da bi prijavio takmičenje.'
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
    if (!canModeratePanel) return;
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
    if (!canModeratePanel) return;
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
    if (isPresentationMode) {
      setPresentationSandbox((prev) => ({
        ...prev,
        competitions: (prev.competitions || []).filter((item) => item.id !== compId),
      }));
      setLocalRegistrations((prev) => {
        const next = { ...prev };
        delete next[compId];
        return next;
      });
      return;
    }
    const isCloud =
      cloudCompetitions.some((item) => item.id === compId) ||
      myCloudCompetitions.some((item) => item.id === compId) ||
      adminCloudCompetitions.some((item) => item.id === compId);
    if (user && isCloud) {
      try {
        // Best-effort cleanup of child subcollections BEFORE deleting parent doc
        // (subcollection security rules check parent competition document).
        try {
          const refCodesSnap = await getDocs(collection(db, 'competitions', compId, 'referee_codes'));
          await Promise.allSettled(refCodesSnap.docs.map((d) => deleteDoc(d.ref)));
        } catch {
          // ignore subcollection cleanup error
        }
        try {
          const photosSnap = await getDocs(
            query(collection(db, 'competitions', compId, 'report_photos'), where('compId', '==', compId))
          );
          await Promise.allSettled(photosSnap.docs.map((d) => deleteDoc(d.ref)));
        } catch {
          // ignore subcollection cleanup error
        }
        try {
          const updatesSnap = await getDocs(
            query(collection(db, 'competitions', compId, 'live_updates'), where('compId', '==', compId))
          );
          await Promise.allSettled(updatesSnap.docs.map((d) => deleteDoc(d.ref)));
        } catch {
          // ignore subcollection cleanup error
        }
        try {
          const regsSnap = await getDocs(
            query(collection(db, 'competitions', compId, 'registrations'), where('compId', '==', compId))
          );
          await Promise.allSettled(
            regsSnap.docs.map(async (rDoc) => {
              await deleteDoc(
                doc(db, 'competitions', compId, 'registrations', rDoc.id, 'private', 'contact')
              ).catch(() => {});
              await deleteDoc(rDoc.ref);
            })
          );
        } catch {
          // ignore subcollection cleanup error
        }
        await deleteDoc(doc(db, 'competitions', compId));
        setCloudRegistrationsByComp((prev) => {
          const next = { ...prev };
          delete next[compId];
          return next;
        });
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

  const handleLoadRegistrations = async (
    comp: FishingCompetition
  ): Promise<CompetitionRegistration[]> => {
    const isCloud =
      !isPresentationMode &&
      (cloudCompetitions.some((item) => item.id === comp.id) ||
        myCloudCompetitions.some((item) => item.id === comp.id) ||
        adminCloudCompetitions.some((item) => item.id === comp.id));
    if (!isCloud) {
      return localRegistrations[comp.id] || [];
    }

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
      return hydrated;
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, regsPath);
      return cloudRegistrationsByComp[comp.id] || [];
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
    if (isPresentationMode) {
      const localReg: CompetitionRegistration = {
        id: regId,
        compId: comp.id,
        ownerId: effectiveUid || 'local',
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
      setPresentationSandbox((prev) => ({
        ...prev,
        competitions: (prev.competitions || []).map((item) =>
          item.id === comp.id
            ? { ...item, registeredCount: (item.registeredCount ?? 0) + 1 }
            : item
        ),
      }));
      return;
    }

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
        isAdmin || user.emailVerified
      );
      if (!canWritePublic) {
        throw new Error(
          'Potvrdi svoju email adresu ili se prijavi putem Google (Gmail) naloga da bi prijavio ekipu.'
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
    if (isPresentationMode) {
      setLocalRegistrations((prev) => ({
        ...prev,
        [compId]: (prev[compId] || []).filter((r) => r.id !== regId),
      }));
      setPresentationSandbox((prev) => ({
        ...prev,
        competitions: (prev.competitions || []).map((item) =>
          item.id === compId
            ? { ...item, registeredCount: Math.max(0, (item.registeredCount ?? 1) - 1) }
            : item
        ),
      }));
      return;
    }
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
    region?: string;
    countryCode?: string;
    email?: string;
    phone?: string;
    managementZone?: string;
    description: string;
    joinCode: string;
    legalDeclarationAccepted: boolean;
    registrationCode?: string;
  }) => {
    if (isPresentationMode) {
      if (!payload.legalDeclarationAccepted) {
        throw new Error('Obavezno je prihvatiti pravnu izjavu pre registracije udruženja.');
      }
      const assocId = makeSafeId('assoc');
      const nowIso = new Date().toISOString();
      const demoAssoc: FishingAssociation = {
        id: assocId,
        ownerId: effectiveUid || 'local',
        name: payload.name.slice(0, 100),
        river: payload.river.slice(0, 80),
        city: payload.city.slice(0, 80),
        region: payload.region?.trim().slice(0, 80) || undefined,
        countryCode: (payload.countryCode || activeAdCountryCode || 'RS').trim().slice(0, 8),
        email: payload.email?.trim().slice(0, 120) || undefined,
        phone: payload.phone?.trim().slice(0, 40) || undefined,
        managementZone: payload.managementZone?.trim().slice(0, 240) || undefined,
        description: payload.description.trim().slice(0, 240),
        legalDeclarationAccepted: true,
        approvalStatus: 'approved',
        isPublicDirectory: true,
        delegateUids: [],
        delegates: [],
        createdAtIso: nowIso,
      };
      setPresentationSandbox((prev) => ({
        ...prev,
        associations: [demoAssoc, ...prev.associations],
      }));
      setSelectedAssocId(assocId);
      return;
    }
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
    const validatedCode = payload.registrationCode?.trim()
      ? await validateOrgRegistrationCode(payload.registrationCode, 'org_association')
      : null;
    const assocId = makeSafeId('assoc');
    const batch = writeBatch(db);
    const displayName = (user.displayName || 'Admin').slice(0, 80);

    if (validatedCode) {
      batch.update(doc(db, 'access_codes', validatedCode), {
        status: 'used',
        usedByUid: user.uid,
        usedByEmail: (user.email || '').trim().toLowerCase().slice(0, 128),
        usedTargetId: assocId,
        usedAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    const assocDocPayload: Record<string, unknown> = {
      ownerId: user.uid,
      name: payload.name.slice(0, 100),
      river: payload.river.slice(0, 80),
      city: payload.city.slice(0, 80),
      legalDeclarationAccepted: true,
      legalDeclarationAt: serverTimestamp(),
      approvalStatus: isAdmin || validatedCode ? 'approved' : 'pending',
      isPublicDirectory: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (validatedCode) {
      assocDocPayload.registrationCodeUsed = validatedCode;
    }
    if (payload.countryCode?.trim()) {
      assocDocPayload.countryCode = payload.countryCode.trim().slice(0, 8);
    }
    if (payload.region?.trim()) {
      assocDocPayload.region = payload.region.trim().slice(0, 80);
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
    if (isPresentationMode) {
      const uid = effectiveUid || 'local';
      const assoc = presentationSandbox.associations.find((a) => a.id === assocId);
      if (!assoc) throw new Error('Udruženje nije pronađeno.');
      setPresentationSandbox((prev) => {
        const cur = prev.joinedAssocIdsByUid?.[uid] || [];
        return {
          ...prev,
          joinedAssocIdsByUid: {
            ...(prev.joinedAssocIdsByUid || {}),
            [uid]: Array.from(new Set([...cur, assocId])),
          },
        };
      });
      setSelectedAssocId(assocId);
      return;
    }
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
    if (isPresentationMode) {
      const uid = effectiveUid || 'local';
      const canManageDemo =
        assoc.approvalStatus === 'approved' &&
        (assoc.ownerId === uid || Boolean(assoc.delegateUids?.includes(uid)));
      if (!canManageDemo) {
        throw new Error(
          'Samo odobren predsednik udruženja ili njegov ovlašćeni zamenik može generisati pozivne kodove.'
        );
      }
      const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
      let randomPart = '';
      for (let i = 0; i < 6; i += 1) {
        randomPart += alphabet[Math.floor(Math.random() * alphabet.length)];
      }
      const code = `UDR-${randomPart}`;
      const nowIso = new Date().toISOString();
      const expiresAtIso = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString();
      const newInvite: AssociationInviteCode = {
        code,
        assocId: assoc.id,
        assocName: assoc.name,
        assocRiver: assoc.river,
        assocOwnerId: assoc.ownerId,
        memberName: memberName.trim().slice(0, 100),
        rosterEntryId,
        status: 'active',
        createdAtIso: nowIso,
        expiresAtIso,
      };
      setPresentationSandbox((prev) => ({
        ...prev,
        invitesByAssoc: {
          ...(prev.invitesByAssoc || {}),
          [assoc.id]: [newInvite, ...(prev.invitesByAssoc?.[assoc.id] || [])],
        },
      }));
      return code;
    }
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
    if (isPresentationMode) {
      const uid = effectiveUid || 'local';
      const assoc = presentationSandbox.associations.find(
        (a) =>
          a.id === payload.assocId &&
          a.approvalStatus === 'approved' &&
          (a.ownerId === uid || Boolean(a.delegateUids?.includes(uid)))
      );
      if (!assoc) {
        throw new Error(
          'Samo odobren predsednik udruženja ili njegov ovlašćeni zamenik može upravljati evidencijom članova.'
        );
      }
      const entryId = payload.id || makeSafeId('mbr');
      const nowIso = new Date().toISOString();
      let generatedCode = payload.inviteCode;
      if (autoGenerateInvite && !generatedCode) {
        generatedCode = (await handleGenerateInviteForMember(assoc, payload.fullName, entryId)) || undefined;
      }
      const nextEntry: AssociationRosterEntry = {
        id: entryId,
        assocId: assoc.id,
        assocOwnerId: assoc.ownerId,
        fullName: payload.fullName.trim().slice(0, 100),
        category: payload.category,
        seasonYear: Math.min(2100, Math.max(2020, Math.round(Number(payload.seasonYear) || new Date().getFullYear()))),
        permitNumber: payload.permitNumber?.trim().slice(0, 60) || undefined,
        permitPurchased: Boolean(payload.permitPurchased),
        membershipFeePaid: Boolean(payload.membershipFeePaid),
        feePaidDate: payload.feePaidDate?.trim().slice(0, 40) || undefined,
        phone: payload.phone?.trim().slice(0, 40) || undefined,
        interestedInApp: Boolean(payload.interestedInApp),
        inviteCode: generatedCode,
        notes: payload.notes?.trim().slice(0, 300) || undefined,
        createdAtIso: nowIso,
        updatedAtIso: nowIso,
      };
      setPresentationSandbox((prev) => {
        const current = prev.rosterByAssoc?.[assoc.id] || [];
        const exists = current.some((r) => r.id === entryId);
        return {
          ...prev,
          rosterByAssoc: {
            ...(prev.rosterByAssoc || {}),
            [assoc.id]: exists
              ? current.map((r) => (r.id === entryId ? nextEntry : r))
              : [nextEntry, ...current],
          },
        };
      });
      return { entryId, inviteCode: generatedCode };
    }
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
    if (isPresentationMode) {
      setPresentationSandbox((prev) => ({
        ...prev,
        rosterByAssoc: {
          ...(prev.rosterByAssoc || {}),
          [assocId]: (prev.rosterByAssoc?.[assocId] || []).filter((r) => r.id !== entryId),
        },
      }));
      return;
    }
    if (!user) return;
    try {
      await deleteDoc(doc(db, 'associations', assocId, 'roster', entryId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `associations/${assocId}/roster/${entryId}`);
    }
  };

  const handleRevokeInvite = async (code: string) => {
    const cleanCode = code.trim().toUpperCase();
    if (isPresentationMode) {
      setPresentationSandbox((prev) => {
        const nextMap: Record<string, AssociationInviteCode[]> = {};
        for (const [k, list] of Object.entries(prev.invitesByAssoc || {})) {
          nextMap[k] = list.map((inv) =>
            inv.code === cleanCode ? { ...inv, status: 'revoked' } : inv
          );
        }
        return { ...prev, invitesByAssoc: nextMap };
      });
      return;
    }
    if (!user) return;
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
    if (isPresentationMode) {
      const code = rawCode.trim().toUpperCase();
      if (code.length < 4 || code.length > 32) {
        throw new Error('Neispravan format pozivnog koda.');
      }
      const allInvites = Object.values(presentationSandbox.invitesByAssoc || {}).flat();
      const found = allInvites.find((inv) => inv.code === code);
      if (!found) {
        throw new Error('Pozivni kod ne postoji u prezentaciji. Prvo ga generiši kao predsednik udruženja.');
      }
      if (found.status !== 'active') {
        throw new Error(
          found.status === 'used'
            ? 'Ovaj pozivni kod je već iskorišćen.'
            : 'Ovaj pozivni kod je poništen od strane predsednika udruženja.'
        );
      }
      const uid = effectiveUid || 'local';
      setPresentationSandbox((prev) => {
        const curJoined = prev.joinedAssocIdsByUid?.[uid] || [];
        const nextInvMap: Record<string, AssociationInviteCode[]> = {};
        for (const [k, list] of Object.entries(prev.invitesByAssoc || {})) {
          nextInvMap[k] = list.map((inv) =>
            inv.code === code
              ? { ...inv, status: 'used', usedBy: uid, usedByName: effectiveDisplayName }
              : inv
          );
        }
        return {
          ...prev,
          joinedAssocIdsByUid: {
            ...(prev.joinedAssocIdsByUid || {}),
            [uid]: Array.from(new Set([...curJoined, found.assocId])),
          },
          invitesByAssoc: nextInvMap,
        };
      });
      setSelectedAssocId(found.assocId);
      return;
    }
    if (!user) {
      setIsAuthModalOpen(true);
      throw new Error('Prijavi se na nalog da bi iskoristio lični pozivni kod.');
    }
    const canWritePublic = Boolean(
      isAdmin || user.emailVerified
    );
    if (!canWritePublic) {
      throw new Error(
        'Potvrdi svoju email adresu ili se prijavi putem Google (Gmail) naloga pre ulaska u udruženje.'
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
    if (isPresentationMode) {
      const uid = effectiveUid || 'local';
      setPresentationSandbox((prev) => ({
        ...prev,
        joinedAssocIdsByUid: {
          ...(prev.joinedAssocIdsByUid || {}),
          [uid]: (prev.joinedAssocIdsByUid?.[uid] || []).filter((id) => id !== assocId),
        },
      }));
      if (selectedAssocId === assocId) setSelectedAssocId('');
      return;
    }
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
    if (isPresentationMode) {
      const id = makeSafeId('zone');
      const demoZone: RestrictedZone = {
        ...zone,
        id,
        authorId: 'local',
        authorName: 'Demo tester',
        isActive: true,
        isBuiltin: false,
      };
      setPresentationSandbox((prev) => ({
        ...prev,
        restrictedZones: [demoZone, ...prev.restrictedZones],
      }));
      return;
    }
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
    if (isPresentationMode) {
      setPresentationSandbox((prev) => ({
        ...prev,
        restrictedZones: prev.restrictedZones.filter((z) => z.id !== zoneId),
      }));
      return;
    }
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
    if (isPresentationMode) {
      const id = makeSafeId('ramp');
      const demoRamp: MapBoatRamp = {
        ...ramp,
        id,
        authorId: effectiveUid || 'local',
        authorName: effectiveDisplayName || 'Organizacija / Ribočuvar',
        createdAtIso: new Date().toISOString(),
        isActive: true,
      };
      setPresentationSandbox((prev) => ({
        ...prev,
        mapRamps: [demoRamp, ...prev.mapRamps],
      }));
      return;
    }
    if (!user) return;
    const id = makeSafeId('ramp');
    const payload: Record<string, unknown> = {
      authorId: user.uid,
      authorName: (user.displayName || 'Organizacija / Ribočuvar').slice(0, 80),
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
    if (ramp.fedId) payload.fedId = ramp.fedId;
    if (ramp.organizerId) payload.organizerId = ramp.organizerId;
    if (ramp.wardenOwnerId) payload.wardenOwnerId = ramp.wardenOwnerId;
    if (!isAdmin && !payload.assocId && !payload.fedId && !payload.organizerId && !payload.wardenOwnerId) {
      if (myWardenProfile?.approvalStatus === 'approved') {
        payload.wardenOwnerId = myWardenProfile.ownerId || user.uid;
      } else {
        const myApprovedAssoc = associations.find(
          (a) =>
            a.approvalStatus === 'approved' &&
            (a.ownerId === user.uid || (a.delegates || []).some((d) => d.uid === user.uid))
        );
        const myApprovedFed = displayedNationalFederations.find(
          (f) =>
            f.approvalStatus === 'approved' &&
            (f.ownerId === user.uid || (f.delegates || []).some((d) => d.uid === user.uid))
        );
        const myApprovedOrg = displayedCommercialOrganizers.find(
          (o) =>
            o.approvalStatus === 'approved' &&
            (o.ownerId === user.uid || (o.delegates || []).some((d) => d.uid === user.uid))
        );
        if (myApprovedAssoc) payload.assocId = myApprovedAssoc.id;
        else if (myApprovedFed) payload.fedId = myApprovedFed.id;
        else if (myApprovedOrg) payload.organizerId = myApprovedOrg.id;
      }
    }
    if (ramp.notes?.trim()) payload.notes = ramp.notes.trim().slice(0, 240);
    try {
      await setDoc(doc(db, 'map_ramps', id), payload);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `map_ramps/${id}`);
    }
  };

  const handleDeleteMapRamp = async (rampId: string) => {
    if (isPresentationMode) {
      setPresentationSandbox((prev) => ({
        ...prev,
        mapRamps: prev.mapRamps.filter((r) => r.id !== rampId),
      }));
      return;
    }
    if (!user) return;
    try {
      await deleteDoc(doc(db, 'map_ramps', rampId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `map_ramps/${rampId}`);
    }
  };

  const handleSavePrivateCamera = async (
    cam: Omit<PrivateCamera, 'id' | 'ownerId' | 'createdAtIso'>
  ) => {
    const id = makeSafeId('pcam');
    if (!user) {
      const localItem: PrivateCamera = {
        ...cam,
        id,
        ownerId: 'local',
        createdAtIso: new Date().toISOString(),
      };
      setLocalPrivateCameras((prev) => [localItem, ...prev]);
      return;
    }
    const payload: Record<string, unknown> = {
      ownerId: user.uid,
      name: cam.name.trim().slice(0, 80),
      appBrand: cam.appBrand,
      streamMode: cam.streamMode,
      showOnPrivateMap: Boolean(cam.showOnPrivateMap),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (cam.locationLabel?.trim()) payload.locationLabel = cam.locationLabel.trim().slice(0, 100);
    if (cam.streamUrl?.trim()) payload.streamUrl = cam.streamUrl.trim().slice(0, 500);
    if (typeof cam.refreshSec === 'number' && Number.isFinite(cam.refreshSec)) {
      payload.refreshSec = Math.max(10, Math.min(300, Math.round(cam.refreshSec)));
    }
    if (typeof cam.lat === 'number' && Number.isFinite(cam.lat)) payload.lat = cam.lat;
    if (typeof cam.lng === 'number' && Number.isFinite(cam.lng)) payload.lng = cam.lng;
    if (cam.notes?.trim()) payload.notes = cam.notes.trim().slice(0, 240);
    try {
      await setDoc(doc(db, 'users', user.uid, 'private_cameras', id), payload);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `users/${user.uid}/private_cameras/${id}`);
    }
  };

  const handleDeletePrivateCamera = async (cameraId: string) => {
    if (!user) {
      setLocalPrivateCameras((prev) => prev.filter((c) => c.id !== cameraId));
      return;
    }
    try {
      await deleteDoc(doc(db, 'users', user.uid, 'private_cameras', cameraId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `users/${user.uid}/private_cameras/${cameraId}`);
    }
  };

  const handleSubmitWaterCamera = async (
    cam: Omit<
      WaterCamera,
      'id' | 'ownerId' | 'authorName' | 'approvalStatus' | 'isPublic' | 'createdAtIso'
    >
  ) => {
    if (!user) return;
    const id = makeSafeId('wcam');
    let orgKind = cam.orgKind;
    let orgId = cam.orgId;
    let orgName = cam.orgName;
    if (!isAdmin && (!orgKind || !orgId)) {
      const myApprovedAssoc = associations.find(
        (a) =>
          a.approvalStatus === 'approved' &&
          (a.ownerId === user.uid || (a.delegates || []).some((d) => d.uid === user.uid))
      );
      const myApprovedFed = displayedNationalFederations.find(
        (f) =>
          f.approvalStatus === 'approved' &&
          (f.ownerId === user.uid || (f.delegates || []).some((d) => d.uid === user.uid))
      );
      const myApprovedOrg = displayedCommercialOrganizers.find(
        (o) =>
          o.approvalStatus === 'approved' &&
          (o.ownerId === user.uid || (o.delegates || []).some((d) => d.uid === user.uid))
      );
      if (myApprovedAssoc) {
        orgKind = 'association';
        orgId = myApprovedAssoc.id;
        orgName = myApprovedAssoc.name;
      } else if (myApprovedFed) {
        orgKind = 'federation';
        orgId = myApprovedFed.id;
        orgName = myApprovedFed.name;
      } else if (myApprovedOrg) {
        orgKind = 'commercial';
        orgId = myApprovedOrg.id;
        orgName = myApprovedOrg.organizationName;
      } else {
        throw new Error(
          'Samo odobrena registrovana udruženja, savezi i komercijalni organizatori mogu prijaviti javnu kameru.'
        );
      }
    }
    const payload: Record<string, unknown> = {
      ownerId: user.uid,
      authorName: (orgName || user.displayName || 'Organizacija').slice(0, 80),
      waterName: cam.waterName.trim().slice(0, 100),
      cameraLabel: cam.cameraLabel.trim().slice(0, 80),
      streamMode: cam.streamMode,
      streamUrl: cam.streamUrl.trim().slice(0, 500),
      approvalStatus: isAdmin ? 'approved' : 'pending',
      isPublic: true,
      publicViewDeclarationAccepted: true,
      legalDisclaimerVersion: (cam.legalDisclaimerVersion || 'v1.0').slice(0, 24),
      legalDeclarationAt: serverTimestamp(),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (orgKind && orgId) {
      payload.orgKind = orgKind;
      payload.orgId = orgId.slice(0, 128);
      if (orgName) payload.orgName = orgName.trim().slice(0, 120);
    }
    if (cam.waterId?.trim()) payload.waterId = cam.waterId.trim().slice(0, 128);
    if (cam.countryCode?.trim()) payload.countryCode = cam.countryCode.trim().toUpperCase().slice(0, 8);
    if (cam.city?.trim()) payload.city = cam.city.trim().slice(0, 80);
    if (typeof cam.refreshSec === 'number' && Number.isFinite(cam.refreshSec)) {
      payload.refreshSec = Math.max(10, Math.min(300, Math.round(cam.refreshSec)));
    }
    if (cam.notes?.trim()) payload.notes = cam.notes.trim().slice(0, 240);
    if (typeof cam.lat === 'number' && Number.isFinite(cam.lat)) payload.lat = cam.lat;
    if (typeof cam.lng === 'number' && Number.isFinite(cam.lng)) payload.lng = cam.lng;
    if (typeof cam.showOnMap === 'boolean') payload.showOnMap = cam.showOnMap;
    try {
      await setDoc(doc(db, 'water_cameras', id), payload);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `water_cameras/${id}`);
    }
  };

  const handleModerateWaterCamera = async (cameraId: string, status: ApprovalStatus) => {
    if (!canModeratePanel) return;
    try {
      await updateDoc(doc(db, 'water_cameras', cameraId), {
        approvalStatus: status,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `water_cameras/${cameraId}`);
    }
  };

  const handleDeleteWaterCamera = async (cameraId: string) => {
    if (!user) return;
    try {
      await deleteDoc(doc(db, 'water_cameras', cameraId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `water_cameras/${cameraId}`);
    }
  };

  const appendSecurityAuditLog = async (action: string, target: string, details?: string) => {
    if (!isAdmin || !user) return;
    const id = makeSafeId('aud');
    const payload: Record<string, unknown> = {
      action: action.trim().slice(0, 80) || 'ADMIN_ACTION',
      target: target.trim().slice(0, 160) || 'system',
      actorEmail: (user.email || 'admin@eurofishhub').slice(0, 128),
      actorUid: user.uid,
      createdAt: serverTimestamp(),
    };
    if (details && details.trim()) {
      payload.details = details.trim().slice(0, 300);
    }
    try {
      await setDoc(doc(db, 'security_audit_logs', id), payload);
    } catch {
      // Non-blocking audit log fallback
    }
  };

  const handleUpdateAppSettings = async (patch: Partial<AppSiteSettings>) => {
    if (!isAdmin || !user) return;
    const nextVis = patch.registrationCenterVisibility || appSettings.registrationCenterVisibility;
    const nextCountries =
      patch.enabledCountries !== undefined
        ? normalizeEnabledCountries(patch.enabledCountries)
        : enabledCountryCodes;
    const nextPublicUrl =
      patch.publicAppUrl !== undefined
        ? patch.publicAppUrl.trim().slice(0, 300)
        : appSettings.publicAppUrl || '';
    const nextKillAi =
      patch.killSwitchAi !== undefined ? Boolean(patch.killSwitchAi) : Boolean(appSettings.killSwitchAi);
    const nextKillAds =
      patch.killSwitchClassifieds !== undefined
        ? Boolean(patch.killSwitchClassifieds)
        : Boolean(appSettings.killSwitchClassifieds);
    const nextKillReg =
      patch.killSwitchRegistrations !== undefined
        ? Boolean(patch.killSwitchRegistrations)
        : Boolean(appSettings.killSwitchRegistrations);
    const nextBanner =
      patch.maintenanceBanner !== undefined
        ? patch.maintenanceBanner.trim().slice(0, 240)
        : appSettings.maintenanceBanner || '';

    const nextTierMode: AppTierMode =
      patch.appTierMode !== undefined
        ? patch.appTierMode === 'premium'
          ? 'premium'
          : 'demo'
        : appSettings.appTierMode === 'premium'
          ? 'premium'
          : 'demo';
    const nextLockedModules: PremiumModuleKey[] =
      patch.premiumLockedModules !== undefined
        ? patch.premiumLockedModules
        : appSettings.premiumLockedModules && appSettings.premiumLockedModules.length > 0
          ? appSettings.premiumLockedModules
          : ['private_cameras', 'sonar', 'private_spots', 'advanced_diary'];

    const payload: Record<string, unknown> = {
      registrationCenterVisibility: nextVis,
      enabledCountries: nextCountries,
      publicAppUrl: nextPublicUrl,
      killSwitchAi: nextKillAi,
      killSwitchClassifieds: nextKillAds,
      killSwitchRegistrations: nextKillReg,
      maintenanceBanner: nextBanner,
      appTierMode: nextTierMode,
      ...(nextTierMode === 'premium'
        ? {
            premiumModeStartedAt:
              appSettings.appTierMode === 'premium' && appSettings.premiumModeStartedAtMs
                ? Timestamp.fromMillis(appSettings.premiumModeStartedAtMs)
                : serverTimestamp(),
          }
        : {}),
      premiumLockedModules: nextLockedModules,
      serbiaBankRecipient:
        patch.serbiaBankRecipient !== undefined
          ? patch.serbiaBankRecipient.trim().slice(0, 100)
          : appSettings.serbiaBankRecipient || '',
      serbiaBankAccount:
        patch.serbiaBankAccount !== undefined
          ? patch.serbiaBankAccount.trim().slice(0, 40)
          : appSettings.serbiaBankAccount || '',
      serbiaPaymentPurpose:
        patch.serbiaPaymentPurpose !== undefined
          ? patch.serbiaPaymentPurpose.trim().slice(0, 120)
          : appSettings.serbiaPaymentPurpose || '',
      serbiaDonationPurpose:
        patch.serbiaDonationPurpose !== undefined
          ? patch.serbiaDonationPurpose.trim().slice(0, 120)
          : appSettings.serbiaDonationPurpose || '',
      donationsEnabled:
        patch.donationsEnabled !== undefined
          ? Boolean(patch.donationsEnabled)
          : appSettings.donationsEnabled !== false,
      aiAutoApprovePayments:
        patch.aiAutoApprovePayments !== undefined
          ? Boolean(patch.aiAutoApprovePayments)
          : Boolean(appSettings.aiAutoApprovePayments),
      autoPromptSignupOnFirstVisit:
        patch.autoPromptSignupOnFirstVisit !== undefined
          ? Boolean(patch.autoPromptSignupOnFirstVisit)
          : appSettings.autoPromptSignupOnFirstVisit !== false,
      aiAgentEnabled:
        patch.aiAgentEnabled !== undefined
          ? Boolean(patch.aiAgentEnabled)
          : Boolean(appSettings.aiAgentEnabled),
      aiAgentMode:
        patch.aiAgentMode !== undefined
          ? patch.aiAgentMode === 'auto'
            ? 'auto'
            : 'confirm'
          : appSettings.aiAgentMode === 'auto'
            ? 'auto'
            : 'confirm',
      aiAgentPermissions:
        patch.aiAgentPermissions !== undefined
          ? patch.aiAgentPermissions.slice(0, 12)
          : (appSettings.aiAgentPermissions || []).slice(0, 12),
      aiAgentStandingOrders:
        patch.aiAgentStandingOrders !== undefined
          ? patch.aiAgentStandingOrders.trim().slice(0, 2000)
          : (appSettings.aiAgentStandingOrders || '').slice(0, 2000),
      aiAgentPatronOrders:
        patch.aiAgentPatronOrders !== undefined
          ? patch.aiAgentPatronOrders.trim().slice(0, 2000)
          : (appSettings.aiAgentPatronOrders || '').slice(0, 2000),
      aiAgentFocusOrders:
        patch.aiAgentFocusOrders !== undefined
          ? patch.aiAgentFocusOrders.trim().slice(0, 2000)
          : (appSettings.aiAgentFocusOrders || '').slice(0, 2000),
      patronWelcomeText:
        patch.patronWelcomeText !== undefined
          ? patch.patronWelcomeText.trim().slice(0, 220)
          : (appSettings.patronWelcomeText || '').slice(0, 220),
      patronWelcomeSlogan:
        patch.patronWelcomeSlogan !== undefined
          ? patch.patronWelcomeSlogan.trim().slice(0, 160)
          : (appSettings.patronWelcomeSlogan || '').slice(0, 160),
      patronWelcomeUrl:
        patch.patronWelcomeUrl !== undefined
          ? (/^https?:\/\//i.test(patch.patronWelcomeUrl.trim())
              ? patch.patronWelcomeUrl.trim().slice(0, 300)
              : '')
          : (appSettings.patronWelcomeUrl || '').slice(0, 300),
      siteCustomSlogan:
        patch.siteCustomSlogan !== undefined
          ? patch.siteCustomSlogan.trim().slice(0, 140)
          : (appSettings.siteCustomSlogan || '').slice(0, 140),
      siteCustomLogoDataUrl:
        patch.siteCustomLogoDataUrl !== undefined
          ? (patch.siteCustomLogoDataUrl.startsWith('data:image/')
              ? patch.siteCustomLogoDataUrl.slice(0, 380000)
              : '')
          : (appSettings.siteCustomLogoDataUrl || '').slice(0, 380000),
      updatedBy: (user.email || user.uid).slice(0, 128),
      updatedAt: serverTimestamp(),
    };
    try {
      await setDoc(doc(db, 'app_settings', 'global'), payload, { merge: true });
    } catch (error) {
      throw new Error(formatFriendlyFirestoreError(error, OperationType.WRITE, 'app_settings/global'));
    }
    if (
      patch.killSwitchAi !== undefined ||
      patch.killSwitchClassifieds !== undefined ||
      patch.killSwitchRegistrations !== undefined ||
      patch.maintenanceBanner !== undefined
    ) {
      const changedFlags = [
        patch.killSwitchAi !== undefined ? `AI=${nextKillAi ? 'OFF' : 'ON'}` : null,
        patch.killSwitchClassifieds !== undefined ? `Ads=${nextKillAds ? 'OFF' : 'ON'}` : null,
        patch.killSwitchRegistrations !== undefined ? `Reg=${nextKillReg ? 'OFF' : 'ON'}` : null,
        patch.maintenanceBanner !== undefined
          ? `Banner=${nextBanner ? 'SET' : 'CLEARED'}`
          : null,
      ]
        .filter(Boolean)
        .join(', ');
      try {
        await appendSecurityAuditLog('KILL_SWITCH_UPDATE', 'app_settings/global', changedFlags);
      } catch {
        // Non-blocking audit log so main app_settings/global save succeeds cleanly
      }
    }
  };

  const handleCreateSecurityBan = async (input: {
    targetType: SecurityBanTargetType;
    targetValue: string;
    durationMode: SecurityBanDuration;
    reason: string;
  }) => {
    if (!isAdmin || !user) return;
    const normalized = normalizeBanTarget(input.targetType, input.targetValue);
    if (normalized.length < 2) {
      throw new Error('Unesi ispravnu vrednost cilja (najmanje 2 znaka).');
    }
    if (
      input.targetType === 'email' &&
      normalized.toLowerCase() === SUPER_ADMIN_EMAIL.toLowerCase()
    ) {
      throw new Error('Glavni admin nalog ne može biti banovan.');
    }
    const targetHash = await buildBanLockDocId(input.targetType, normalized);
    const banId = makeSafeId('ban');
    const expiresAtIso =
      input.durationMode === '7d'
        ? new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
        : undefined;

    const banPayload: Record<string, unknown> = {
      targetType: input.targetType,
      targetValue: normalized.slice(0, 160),
      targetHash,
      durationMode: input.durationMode,
      reason: input.reason.trim().slice(0, 240) || 'Kršenje pravila platforme',
      active: true,
      createdBy: (user.email || user.uid).slice(0, 128),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (expiresAtIso) {
      banPayload.expiresAtIso = expiresAtIso;
    }

    const lockPayload: Record<string, unknown> = {
      targetType: input.targetType,
      durationMode: input.durationMode,
      active: true,
      updatedAt: serverTimestamp(),
    };
    if (expiresAtIso) {
      lockPayload.expiresAtIso = expiresAtIso;
    }

    await setDoc(doc(db, 'security_bans', banId), banPayload);
    await setDoc(doc(db, 'security_ban_locks', targetHash), lockPayload);
    await appendSecurityAuditLog(
      input.durationMode === 'permanent' ? 'BAN_PERMANENT' : 'BAN_7D',
      `${input.targetType}:${normalized}`,
      input.reason.trim().slice(0, 240)
    );
  };

  const handleRevokeSecurityBan = async (ban: SecurityBanRecord) => {
    if (!isAdmin || !user) return;
    await updateDoc(doc(db, 'security_bans', ban.id), {
      active: false,
      updatedAt: serverTimestamp(),
    });
    if (ban.targetHash) {
      try {
        await deleteDoc(doc(db, 'security_ban_locks', ban.targetHash));
      } catch {
        // Lock may already be removed
      }
    }
    await appendSecurityAuditLog(
      'BAN_REVOKED',
      `${ban.targetType}:${ban.targetValue}`,
      `Ukinuta mera (${ban.durationMode})`
    );
  };

  const handleExportDiaryBackup = () => {
    let compPrepNotes: unknown[] = [];
    let preTripChecklist: unknown = null;
    try {
      const rawComp = localStorage.getItem('bistro_comp_prep_notes_v1');
      if (rawComp) {
        const parsed = JSON.parse(rawComp);
        if (Array.isArray(parsed)) compPrepNotes = parsed;
      }
    } catch {
      // ignore corrupted local storage
    }
    try {
      const rawPreTrip = localStorage.getItem('efh_pretrip_checklist_v1');
      if (rawPreTrip) {
        const parsed = JSON.parse(rawPreTrip);
        if (parsed && typeof parsed === 'object') preTripChecklist = parsed;
      }
    } catch {
      // ignore corrupted local storage
    }

    const payload = {
      app: 'EuroFishHub',
      exportedAtIso: new Date().toISOString(),
      accountEmail: user?.email || null,
      catches: displayedCatches,
      sessions: displayedSessions,
      gear: displayedGear,
      expenses: displayedExpenses,
      spots: displayedSpots,
      feedings: displayedFeedings,
      checklist: displayedChecklist,
      compPrepNotes,
      preTripChecklist,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `eurofishhub-bekap-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const handleImportDiaryBackup = async (file: File): Promise<string> => {
    const rawText = await file.text();
    let parsed: Record<string, unknown>;
    try {
      parsed = JSON.parse(rawText) as Record<string, unknown>;
    } catch {
      throw new Error('Neispravan JSON fajl za uvoz bekapa.');
    }
    const catchesArr = Array.isArray(parsed.catches) ? (parsed.catches as CatchEntry[]) : [];
    const sessionsArr = Array.isArray(parsed.sessions) ? (parsed.sessions as FishingSession[]) : [];
    const gearArr = Array.isArray(parsed.gear) ? (parsed.gear as GearItem[]) : [];
    const expensesArr = Array.isArray(parsed.expenses) ? (parsed.expenses as ExpenseItem[]) : [];
    const spotsArr = Array.isArray(parsed.spots) ? (parsed.spots as FishingSpot[]) : [];
    const feedingsArr = Array.isArray(parsed.feedings) ? (parsed.feedings as FeedingLog[]) : [];
    const checklistArr = Array.isArray(parsed.checklist) ? (parsed.checklist as ChecklistItem[]) : [];
    const compNotesArr = Array.isArray(parsed.compPrepNotes) ? parsed.compPrepNotes : [];
    const preTripObj =
      parsed.preTripChecklist &&
      typeof parsed.preTripChecklist === 'object' &&
      !Array.isArray(parsed.preTripChecklist)
        ? (parsed.preTripChecklist as Record<string, unknown>)
        : null;

    const totalItems =
      catchesArr.length +
      sessionsArr.length +
      gearArr.length +
      expensesArr.length +
      spotsArr.length +
      feedingsArr.length +
      checklistArr.length +
      compNotesArr.length +
      (preTripObj ? 1 : 0);
    if (totalItems === 0) {
      throw new Error('Bekap fajl ne sadrži prepoznatljive stavke dnevnika.');
    }

    const mergeById = <T extends { id: string }>(prev: T[], incoming: T[]): T[] => {
      const map = new Map<string, T>();
      for (const item of prev) map.set(item.id, item);
      for (const item of incoming) {
        if (item && typeof item.id === 'string' && item.id.trim()) {
          map.set(item.id, item);
        }
      }
      return Array.from(map.values());
    };

    // Restore local-only diary workspaces (Competition Notebook & Pre-Trip Packing List)
    let localExtrasRestored = 0;
    if (compNotesArr.length > 0) {
      try {
        const rawExisting = localStorage.getItem('bistro_comp_prep_notes_v1');
        const existingArr = rawExisting ? JSON.parse(rawExisting) : [];
        const mergedNotes = mergeById(
          Array.isArray(existingArr) ? existingArr : [],
          compNotesArr as Array<{ id: string }>
        );
        localStorage.setItem('bistro_comp_prep_notes_v1', JSON.stringify(mergedNotes));
        localExtrasRestored += compNotesArr.length;
      } catch {
        // ignore storage quota
      }
    }
    if (preTripObj) {
      try {
        localStorage.setItem('efh_pretrip_checklist_v1', JSON.stringify(preTripObj));
        localExtrasRestored += 1;
      } catch {
        // ignore storage quota
      }
    }
    if (localExtrasRestored > 0) {
      window.dispatchEvent(new Event('efh:diary-backup-imported'));
    }

    if (user && isOnline) {
      let synced = localExtrasRestored;
      const safeId = (raw: string, prefix: string) =>
        /^[a-zA-Z0-9_-]{1,128}$/.test(raw) ? raw : makeSafeId(prefix);
      const validGearKinds = new Set([
        'stap',
        'masinica',
        'osnovni_najlon',
        'predvez',
        'udica',
        'sistem',
        'mamac',
        'prihrana',
        'komplet',
        'sator_kamp',
        'rodpod_indikatori',
        'meredov_dusek',
        'stolica_krevet',
        'rasveta_elektronika',
        'camac_prateca',
        'ostala_oprema',
      ]);

      for (const c of catchesArr.slice(0, 120)) {
        if (!c?.species || !c?.caughtAt) continue;
        const id = safeId(c.id || '', 'catch');
        const payload: Record<string, unknown> = {
          ownerId: user.uid,
          species: String(c.species).trim().slice(0, 80),
          weightKg: Math.min(500, Math.max(0.05, Number(c.weightKg) || 1)),
          lengthCm: Math.min(500, Math.max(1, Number(c.lengthCm) || 30)),
          caughtAt: String(c.caughtAt).slice(0, 40),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        if (c.locationName) payload.locationName = String(c.locationName).slice(0, 120);
        if (typeof c.lat === 'number' && Number.isFinite(c.lat)) payload.lat = c.lat;
        if (typeof c.lng === 'number' && Number.isFinite(c.lng)) payload.lng = c.lng;
        if (c.baitUsed) payload.baitUsed = String(c.baitUsed).slice(0, 100);
        if (c.feedingUsed) payload.feedingUsed = String(c.feedingUsed).slice(0, 140);
        if (c.hookSize) payload.hookSize = String(c.hookSize).slice(0, 30);
        if (c.rigSystem) payload.rigSystem = String(c.rigSystem).slice(0, 60);
        if (c.gearUsed) payload.gearUsed = String(c.gearUsed).slice(0, 100);
        if (c.notes) payload.notes = String(c.notes).slice(0, 500);
        if (c.weatherSummary) payload.weatherSummary = String(c.weatherSummary).slice(0, 160);
        if (typeof c.released === 'boolean') payload.released = c.released;
        if (typeof c.hideExactGps === 'boolean') payload.hideExactGps = c.hideExactGps;
        if (typeof c.pressureHpa === 'number') payload.pressureHpa = c.pressureHpa;
        if (typeof c.tempC === 'number') payload.tempC = c.tempC;
        if (typeof c.windKmh === 'number') payload.windKmh = c.windKmh;
        if (c.weatherLabel) payload.weatherLabel = String(c.weatherLabel).slice(0, 60);
        if (typeof c.waterLevelCm === 'number') payload.waterLevelCm = c.waterLevelCm;
        if (typeof c.waterTempC === 'number') payload.waterTempC = c.waterTempC;
        if (c.waterTrend) payload.waterTrend = c.waterTrend;
        if (c.moonPhaseName) payload.moonPhaseName = String(c.moonPhaseName).slice(0, 60);
        if (typeof c.moonIlluminationPct === 'number') payload.moonIlluminationPct = c.moonIlluminationPct;
        if (c.sessionId && /^[a-zA-Z0-9_-]{1,128}$/.test(c.sessionId)) payload.sessionId = c.sessionId;
        try {
          await setDoc(doc(db, 'users', user.uid, 'catches', id), payload, { merge: false });
          synced += 1;
        } catch {
          // skip invalid entry
        }
      }
      for (const s of sessionsArr.slice(0, 80)) {
        if (!s?.title || !s?.river || !s?.startedAt) continue;
        const id = safeId(s.id || '', 'ses');
        const payload: Record<string, unknown> = {
          ownerId: user.uid,
          title: String(s.title).trim().slice(0, 120),
          river: String(s.river).trim().slice(0, 80),
          startedAt: String(s.startedAt).slice(0, 40),
          durationHours: Math.min(720, Math.max(0, Number(s.durationHours) || 0)),
          catchesCount: Math.min(5000, Math.max(0, Math.round(Number(s.catchesCount) || 0))),
          totalWeightKg: Math.min(5000, Math.max(0, Number(s.totalWeightKg) || 0)),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        if (s.endedAt) payload.endedAt = String(s.endedAt).slice(0, 40);
        if (s.baitUsed) payload.baitUsed = String(s.baitUsed).slice(0, 120);
        if (s.gearUsed) payload.gearUsed = String(s.gearUsed).slice(0, 120);
        if (s.species) payload.species = String(s.species).slice(0, 80);
        if (s.weatherSummary) payload.weatherSummary = String(s.weatherSummary).slice(0, 160);
        if (s.notes) payload.notes = String(s.notes).slice(0, 500);
        try {
          await setDoc(doc(db, 'users', user.uid, 'sessions', id), payload);
          synced += 1;
        } catch {
          // skip
        }
      }
      for (const g of gearArr.slice(0, 120)) {
        if (!g?.name || !g?.kind || !validGearKinds.has(g.kind)) continue;
        const id = safeId(g.id || '', 'gear');
        const payload: Record<string, unknown> = {
          ownerId: user.uid,
          kind: g.kind,
          name: String(g.name).trim().slice(0, 100),
          catchesCount: Math.min(100000, Math.max(0, Math.round(Number(g.catchesCount) || 0))),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        if (g.specs) payload.specs = String(g.specs).slice(0, 200);
        if (g.notes) payload.notes = String(g.notes).slice(0, 400);
        if (g.setupDate) payload.setupDate = String(g.setupDate).slice(0, 40);
        if (g.river) payload.river = String(g.river).slice(0, 80);
        if (g.waterCategory) payload.waterCategory = String(g.waterCategory).slice(0, 40);
        if (g.rod) payload.rod = String(g.rod).slice(0, 120);
        if (g.reel) payload.reel = String(g.reel).slice(0, 120);
        if (g.mainLine) payload.mainLine = String(g.mainLine).slice(0, 120);
        if (g.leader) payload.leader = String(g.leader).slice(0, 120);
        if (g.hook) payload.hook = String(g.hook).slice(0, 80);
        if (g.rigSystem) payload.rigSystem = String(g.rigSystem).slice(0, 120);
        if (g.bait) payload.bait = String(g.bait).slice(0, 120);
        if (g.changeLog) payload.changeLog = String(g.changeLog).slice(0, 1200);
        try {
          await setDoc(doc(db, 'users', user.uid, 'gear', id), payload);
          synced += 1;
        } catch {
          // skip
        }
      }
      for (const e of expensesArr.slice(0, 100)) {
        if (!e?.title || !e?.spentAt) continue;
        const id = safeId(e.id || '', 'exp');
        try {
          await setDoc(doc(db, 'users', user.uid, 'expenses', id), {
            ownerId: user.uid,
            title: String(e.title).trim().slice(0, 120),
            category: String(e.category || 'Gorivo / Ostalo').slice(0, 60),
            amountRsd: Math.min(10000000, Math.max(0, Number(e.amountRsd) || 0)),
            spentAt: String(e.spentAt).slice(0, 40),
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          synced += 1;
        } catch {
          // skip
        }
      }
      for (const sp of spotsArr.slice(0, 100)) {
        if (
          !sp?.name ||
          typeof sp.lat !== 'number' ||
          typeof sp.lng !== 'number' ||
          !Number.isFinite(sp.lat) ||
          !Number.isFinite(sp.lng)
        ) {
          continue;
        }
        const id = safeId(sp.id || '', 'spot');
        const payload: Record<string, unknown> = {
          ownerId: user.uid,
          name: String(sp.name).trim().slice(0, 100),
          category: String(sp.category || 'Šaransko mesto').slice(0, 60),
          lat: Math.min(90, Math.max(-90, sp.lat)),
          lng: Math.min(180, Math.max(-180, sp.lng)),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        if (sp.river) payload.river = String(sp.river).trim().slice(0, 80);
        if (typeof sp.depthM === 'number' && Number.isFinite(sp.depthM)) payload.depthM = sp.depthM;
        if (sp.notes) payload.notes = String(sp.notes).trim().slice(0, 400);
        try {
          await setDoc(doc(db, 'users', user.uid, 'spots', id), payload);
          synced += 1;
        } catch {
          // skip
        }
      }
      for (const f of feedingsArr.slice(0, 100)) {
        if (!f?.river || !f?.spotName || !f?.baitMix || !f?.fedAt) continue;
        const id = safeId(f.id || '', 'feed');
        const payload: Record<string, unknown> = {
          ownerId: user.uid,
          river: String(f.river).trim().slice(0, 80),
          spotName: String(f.spotName).trim().slice(0, 100),
          baitMix: String(f.baitMix).trim().slice(0, 160),
          fedAt: String(f.fedAt).slice(0, 40),
          intervalMinutes: Math.min(1440, Math.max(1, Math.round(Number(f.intervalMinutes) || 45))),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        if (f.spotId) payload.spotId = String(f.spotId).slice(0, 128);
        if (f.amountNote) payload.amountNote = String(f.amountNote).slice(0, 80);
        if (f.notes) payload.notes = String(f.notes).slice(0, 300);
        try {
          await setDoc(doc(db, 'users', user.uid, 'feedings', id), payload);
          synced += 1;
        } catch {
          // skip
        }
      }
      for (const chk of checklistArr.slice(0, 80)) {
        if (!chk?.label?.trim()) continue;
        const id = safeId(chk.id || '', 'chk');
        try {
          await setDoc(doc(db, 'users', user.uid, 'checklist', id), {
            ownerId: user.uid,
            label: String(chk.label).trim().slice(0, 120),
            checked: Boolean(chk.checked),
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          synced += 1;
        } catch {
          // skip
        }
      }
      return `Uvezeno i sinhronizovano ${synced} stavki bekapa u tvoj nalog.`;
    }

    if (catchesArr.length > 0) setLocalCatches((prev) => mergeById(prev, catchesArr));
    if (sessionsArr.length > 0) setLocalSessions((prev) => mergeById(prev, sessionsArr));
    if (gearArr.length > 0) setLocalGear((prev) => mergeById(prev, gearArr));
    if (expensesArr.length > 0) setLocalExpenses((prev) => mergeById(prev, expensesArr));
    if (spotsArr.length > 0) setLocalSpots((prev) => mergeById(prev, spotsArr));
    if (feedingsArr.length > 0) setLocalFeedings((prev) => mergeById(prev, feedingsArr));
    if (checklistArr.length > 0) setLocalChecklist((prev) => mergeById(prev, checklistArr));
    return `Uvezeno ${totalItems} stavki iz JSON bekapa na ovaj uređaj.`;
  };

  const handleDeleteAccountGdpr = async (): Promise<{ ok: boolean; error?: string }> => {
    if (!user) {
      return { ok: false, error: 'Nisi prijavljen na nalog.' };
    }
    const uid = user.uid;
    try {
      const subcollections = [
        'catches',
        'sessions',
        'gear',
        'expenses',
        'spots',
        'feedings',
        'checklist',
        'licenses',
        'memberships',
      ];
      for (const sub of subcollections) {
        const snap = await getDocs(collection(db, 'users', uid, sub));
        if (!snap.empty) {
          const batch = writeBatch(db);
          snap.docs.forEach((d) => batch.delete(d.ref));
          await batch.commit();
        }
      }
      // Stamp anonymous GDPR-safe promo claim before account deletion when site is in Premium mode
      if (appSettings.appTierMode === 'premium' && !isAdmin && user.email) {
        try {
          localStorage.setItem(LOCAL_TRIAL_CLAIMED_KEY, '1');
        } catch {
          // ignore
        }
        try {
          const claimHash = await sha256Hex(user.email);
          await setDoc(doc(db, 'trial_claims', claimHash), { claimedAt: serverTimestamp() });
        } catch {
          // ignore if already stamped
        }
      }

      await deleteDoc(doc(db, 'users', uid)).catch(() => undefined);

      // Clear local diary keys for this device
      [
        LOCAL_CATCHES_KEY,
        LOCAL_LICENSES_KEY,
        LOCAL_SPOTS_KEY,
        LOCAL_FEEDINGS_KEY,
        LOCAL_GEAR_KEY,
        LOCAL_SESSIONS_KEY,
        LOCAL_CHECKLIST_KEY,
        LOCAL_EXPENSES_KEY,
      ].forEach((k) => {
        try {
          localStorage.removeItem(k);
        } catch {
          // ignore storage errors
        }
      });

      await deleteUser(user);
      setIsSafetyModalOpen(false);
      setAuthNotice('Tvoj nalog i lični podaci su trajno obrisani u skladu sa ZZPL / GDPR.');
      return { ok: true };
    } catch (err: unknown) {
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as { code?: unknown }).code)
          : '';
      if (code === 'auth/requires-recent-login') {
        return {
          ok: false,
          error:
            'Radi tvoje bezbednosti potrebna je sveža prijava. Odjavi se, prijavi ponovo, pa ponovi brisanje naloga.',
        };
      }
      return {
        ok: false,
        error:
          err instanceof Error
            ? err.message
            : 'Brisanje naloga nije uspelo. Pokušaj ponovo nakon ponovne prijave.',
      };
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
    if (isPresentationMode) {
      const id = makeSafeId('pr');
      const nowIso = new Date().toISOString();
      const demoReport: PoachingReport = {
        id,
        reporterId: 'local',
        reporterName: 'Demo tester',
        isAnonymous: payload.isAnonymous,
        incidentType: payload.incidentType,
        river: payload.river.slice(0, 80),
        sector: payload.sector?.slice(0, 100),
        lat: payload.lat,
        lng: payload.lng,
        description: payload.description.slice(0, 600),
        photoDataUrl: payload.photoDataUrl,
        status: 'open',
        createdAtIso: nowIso,
      };
      const nextPin: PublicPoachingPin | null =
        typeof payload.lat === 'number' && typeof payload.lng === 'number'
          ? {
              id,
              incidentType: payload.incidentType,
              river: payload.river.slice(0, 80),
              lat: payload.lat,
              lng: payload.lng,
              summary: (payload.sector
                ? `${payload.sector}: ${payload.description}`
                : payload.description
              )
                .trim()
                .slice(0, 220),
              status: 'open',
              isActive: true,
              createdAtIso: nowIso,
            }
          : null;
      setPresentationSandbox((prev) => ({
        ...prev,
        poachingReports: [demoReport, ...prev.poachingReports],
        poachingPins: nextPin ? [nextPin, ...prev.poachingPins] : prev.poachingPins,
      }));
      return;
    }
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
    if (isPresentationMode) {
      setPresentationSandbox((prev) => ({
        ...prev,
        poachingReports: prev.poachingReports.map((r) =>
          r.id === reportId ? { ...r, status: 'reviewed' } : r
        ),
        poachingPins: prev.poachingPins.map((p) =>
          p.id === reportId ? { ...p, status: 'reviewed' } : p
        ),
      }));
      return;
    }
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
    if (isPresentationMode) {
      setPresentationSandbox((prev) => ({
        ...prev,
        poachingReports: prev.poachingReports.filter((r) => r.id !== reportId),
        poachingPins: prev.poachingPins.filter((p) => p.id !== reportId),
      }));
      return;
    }
    if (!user) return;
    try {
      await deleteDoc(doc(db, 'poaching_reports', reportId));
      deleteDoc(doc(db, 'poaching_map_pins', reportId)).catch(() => {});
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `poaching_reports/${reportId}`);
    }
  };

  // Admin & Country Moderator Moderation Handlers
  const handleModerateAssociation = async (assocId: string, status: ApprovalStatus) => {
    if (!canModeratePanel) return;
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
    if (!canModeratePanel || !user) return;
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
    if (!canModeratePanel) return;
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
        isAdmin || user.emailVerified
      );
      if (!canWritePublic) {
        throw new Error(
          'Potvrdi email adresu ili se prijavi putem Google (Gmail) naloga da bi poslao zahtev za VIP baner.'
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
    if (!canModeratePanel) return;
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

  const generateStaffInviteCode = (role: StaffInviteRole): string => {
    const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    const bytes = new Uint8Array(8);
    if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
      crypto.getRandomValues(bytes);
    } else {
      for (let i = 0; i < bytes.length; i++) {
        bytes[i] = Math.floor(Math.random() * 256);
      }
    }
    let partA = '';
    let partB = '';
    for (let i = 0; i < 4; i++) partA += alphabet[bytes[i] % alphabet.length];
    for (let i = 4; i < 8; i++) partB += alphabet[bytes[i] % alphabet.length];
    const prefix = role === 'admin' ? 'EFH-ADM' : 'EFH-MOD';
    return `${prefix}-${partA}-${partB}`;
  };

  const handleGenerateStaffInvite = async (input: {
    email: string;
    role: StaffInviteRole;
    countries: string[];
    note?: string;
  }): Promise<StaffInviteEntry> => {
    if (!isPrimaryAdmin || !user?.email) {
      throw new Error('Samo glavni administrator može da generiše pristupne kodove.');
    }
    const cleanEmail = input.email.trim().toLowerCase();
    if (!/^[a-z0-9._%+\-]+@[a-z0-9.\-]+\.[a-z]{2,}$/.test(cleanEmail)) {
      throw new Error('Neispravna email adresa.');
    }
    const cleanCountries =
      input.role === 'moderator'
        ? Array.from(
            new Set(
              input.countries
                .map((c) => c.trim().toUpperCase())
                .filter((c) => c.length >= 2 && c.length <= 8)
            )
          ).slice(0, 45)
        : [];
    if (input.role === 'moderator' && cleanCountries.length === 0) {
      throw new Error('Izaberite bar jednu državu za moderatora.');
    }
    const code = generateStaffInviteCode(input.role);
    const grantedBy = user.email.trim().toLowerCase();
    const payload: Record<string, unknown> = {
      code,
      email: cleanEmail,
      role: input.role,
      countries: cleanCountries,
      status: 'pending',
      grantedBy,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (input.note?.trim()) {
      payload.note = input.note.trim().slice(0, 120);
    }
    try {
      await setDoc(doc(db, 'staff_invites', code), payload);
      return {
        code,
        email: cleanEmail,
        role: input.role,
        countries: cleanCountries,
        status: 'pending',
        grantedBy,
        note: input.note?.trim() || undefined,
        createdAtIso: new Date().toISOString(),
      };
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `staff_invites/${code}`);
      throw error;
    }
  };

  const handleRevokeStaffInvite = async (code: string) => {
    if (!isPrimaryAdmin) return;
    const cleanCode = code.trim().toUpperCase();
    try {
      await deleteDoc(doc(db, 'staff_invites', cleanCode));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `staff_invites/${cleanCode}`);
    }
  };

  const handleRemoveCountryModerator = async (email: string) => {
    if (!isPrimaryAdmin) return;
    const emailId = email.trim().toLowerCase();
    try {
      await deleteDoc(doc(db, 'moderator_roles', emailId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `moderator_roles/${emailId}`);
    }
  };

  const makeSingleUseCodeToken = (prefix: string): string => {
    const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    const bytes = new Uint8Array(8);
    if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
      crypto.getRandomValues(bytes);
    } else {
      for (let i = 0; i < bytes.length; i += 1) {
        bytes[i] = Math.floor(Math.random() * 256);
      }
    }
    const partA = Array.from(bytes.slice(0, 4))
      .map((b) => alphabet[b % alphabet.length])
      .join('');
    const partB = Array.from(bytes.slice(4, 8))
      .map((b) => alphabet[b % alphabet.length])
      .join('');
    return `EFH-${prefix}-${partA}-${partB}`;
  };

  const ORG_KIND_LOCK_LABELS: Record<AccessCodeKind, string> = {
    org_association: 'Lokalno udruženje',
    org_federation: 'Nacionalni savez / Asocijacija',
    org_commercial: 'Komercijalni revir / Organizator',
    org_warden: 'Ribočuvarska služba',
    sponsor_ad: 'Sponzor / Prodavnica',
    premium_user: 'Pojedinačni član (Premijum)',
  };

  const validateOrgRegistrationCode = async (
    rawCode: string,
    expectedKind: 'org_association' | 'org_federation' | 'org_commercial' | 'org_warden'
  ): Promise<string> => {
    const cleanCode = rawCode.trim().toUpperCase();
    if (cleanCode.length < 6) {
      throw new Error('Unesite ispravan registracioni kod.');
    }
    const codeSnap = await getDoc(doc(db, 'access_codes', cleanCode));
    if (!codeSnap.exists()) {
      throw new Error('Registracioni kod nije pronađen. Proverite kod ili kontaktirajte admina.');
    }
    const data = codeSnap.data();
    if (data.status !== 'active') {
      throw new Error('Ovaj registracioni kod je već iskorišćen ili poništen.');
    }
    if (data.kind !== expectedKind) {
      const actualLabel =
        ORG_KIND_LOCK_LABELS[data.kind as AccessCodeKind] || String(data.kind || 'drugi tip');
      throw new Error(
        `Ovaj kod važi isključivo za „${actualLabel}“ i ne može se koristiti za „${ORG_KIND_LOCK_LABELS[expectedKind]}“.`
      );
    }
    return cleanCode;
  };

  const getPrefixForAccessCodeKind = (kind: AccessCodeKind): string => {
    switch (kind) {
      case 'org_association':
        return 'UDR';
      case 'org_federation':
        return 'SAV';
      case 'org_commercial':
        return 'KOM';
      case 'org_warden':
        return 'CUV';
      case 'sponsor_ad':
        return 'SPON';
      default:
        return 'PREM';
    }
  };

  const handleGenerateAccessCodes = async (payload: {
    kind: AccessCodeKind;
    durationDays: AccessCodeDurationDays;
    sponsorTier?: SponsorCodeTier;
    quantity: number;
    label?: string;
    permanent?: boolean;
    maxUses?: number;
  }): Promise<string[]> => {
    if (!isAdmin || !user) return [];
    const qty = Math.max(1, Math.min(50, Math.round(payload.quantity)));
    const maxUses = Math.max(1, Math.min(1000, Math.round(payload.maxUses || 1)));
    const isPermanent = Boolean(payload.permanent || payload.durationDays >= 36500);
    const prefix = isPermanent ? 'VIP' : getPrefixForAccessCodeKind(payload.kind);
    const batch = writeBatch(db);
    const createdCodes: string[] = [];
    const issuedByEmail = (user.email || SUPER_ADMIN_EMAIL).trim().toLowerCase().slice(0, 128);
    for (let i = 0; i < qty; i += 1) {
      const code = makeSingleUseCodeToken(prefix);
      createdCodes.push(code);
      const docPayload: Record<string, unknown> = {
        code,
        kind: payload.kind,
        durationDays: isPermanent ? 36500 : payload.durationDays,
        permanent: isPermanent,
        maxUses,
        useCount: 0,
        usedByUids: [],
        status: 'active',
        issuedByEmail,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (payload.kind === 'sponsor_ad') {
        docPayload.sponsorTier =
          payload.sponsorTier === 'vip'
            ? 'vip'
            : payload.sponsorTier === 'shop'
              ? 'shop'
              : 'standard';
      }
      if (payload.label?.trim()) {
        docPayload.label = payload.label.trim().slice(0, 140);
      }
      batch.set(doc(db, 'access_codes', code), docPayload);
    }
    await batch.commit();
    return createdCodes;
  };

  // Self-service single-use member code generation by approved organizations (no admin wait, full admin visibility)
  const handleSelfGenerateOrgCodes = async (payload: {
    orgKind: OrgChatEntityKind;
    orgId: string;
    orgName: string;
    quantity: number;
    durationDays: AccessCodeDurationDays;
    note?: string;
  }): Promise<string[]> => {
    const qty = Math.max(1, Math.min(50, Math.round(payload.quantity)));
    if (isPresentationMode) {
      const nowIso = new Date().toISOString();
      const created: AccessCodeRecord[] = [];
      for (let i = 0; i < qty; i += 1) {
        const code = makeSingleUseCodeToken('ORG');
        created.push({
          id: code,
          code,
          kind: 'premium_user',
          durationDays: payload.durationDays,
          status: 'active',
          label: payload.note?.trim().slice(0, 140) || undefined,
          orgKind: payload.orgKind,
          orgId: payload.orgId,
          orgName: payload.orgName,
          orgOwnerId: effectiveUid || 'local',
          issuedByEmail: activeDemoPersona.email,
          createdAtIso: nowIso,
        });
      }
      setPresentationSandbox((prev) => ({
        ...prev,
        orgAccessCodes: [...created, ...prev.orgAccessCodes],
      }));
      return created.map((c) => c.code);
    }
    if (!user) throw new Error('Prijavite se da biste generisali kodove za članove.');
    const batch = writeBatch(db);
    const createdCodes: string[] = [];
    const issuedByEmail = (user.email || 'org@eurofishhub.local').trim().toLowerCase().slice(0, 128);
    for (let i = 0; i < qty; i += 1) {
      const code = makeSingleUseCodeToken('ORG');
      createdCodes.push(code);
      const docPayload: Record<string, unknown> = {
        code,
        kind: 'premium_user',
        durationDays: payload.durationDays,
        status: 'active',
        orgKind: payload.orgKind,
        orgId: payload.orgId.slice(0, 128),
        orgName: payload.orgName.trim().slice(0, 120),
        orgOwnerId: user.uid,
        issuedByEmail,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (payload.note?.trim()) {
        docPayload.label = payload.note.trim().slice(0, 140);
      }
      batch.set(doc(db, 'access_codes', code), docPayload);
    }
    await batch.commit();
    return createdCodes;
  };

  // Unified code contact requests (organizations, sponsors, unaffiliated anglers/guests -> admin inbox)
  const handleSubmitCodeContactRequest = async (payload: {
    requesterName: string;
    requesterEmail: string;
    requesterPhone?: string;
    organizationName?: string;
    requestKind: CodeContactRequestKind;
    message?: string;
  }): Promise<void> => {
    const reqId = makeSafeId('codereq');
    if (isPresentationMode) {
      const demoReq: CodeContactRequestRecord = {
        id: reqId,
        requesterUid: effectiveUid || 'local',
        requesterName: payload.requesterName.trim().slice(0, 80),
        requesterEmail: payload.requesterEmail.trim().slice(0, 120),
        requesterPhone: payload.requesterPhone?.trim().slice(0, 40) || undefined,
        organizationName: payload.organizationName?.trim().slice(0, 120) || undefined,
        requestKind: payload.requestKind,
        message: payload.message?.trim().slice(0, 400) || undefined,
        status: 'pending',
        createdAtIso: new Date().toISOString(),
      };
      setPresentationSandbox((prev) => ({
        ...prev,
        codeContactRequests: [demoReq, ...prev.codeContactRequests],
      }));
      return;
    }
    if (!user) {
      // Unauthenticated guest: fall back to direct admin email prefill cleanly
      const subject = `EuroFishHub zahtev za kod (${payload.requestKind})`;
      const body = [
        `Ime: ${payload.requesterName}`,
        `Email: ${payload.requesterEmail}`,
        payload.requesterPhone ? `Telefon: ${payload.requesterPhone}` : '',
        payload.organizationName ? `Organizacija/Firma: ${payload.organizationName}` : '',
        `Tip koda: ${payload.requestKind}`,
        payload.message ? `Poruka: ${payload.message}` : '',
      ]
        .filter(Boolean)
        .join('\n');
      window.location.href = `mailto:${SUPER_ADMIN_EMAIL}?subject=${encodeURIComponent(
        subject
      )}&body=${encodeURIComponent(body)}`;
      return;
    }
    const docPayload: Record<string, unknown> = {
      requesterUid: user.uid,
      requesterName: payload.requesterName.trim().slice(0, 80),
      requesterEmail: payload.requesterEmail.trim().toLowerCase().slice(0, 120),
      requestKind: payload.requestKind,
      status: 'pending',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (payload.requesterPhone?.trim()) {
      docPayload.requesterPhone = payload.requesterPhone.trim().slice(0, 40);
    }
    if (payload.organizationName?.trim()) {
      docPayload.organizationName = payload.organizationName.trim().slice(0, 120);
    }
    if (payload.message?.trim()) {
      docPayload.message = payload.message.trim().slice(0, 400);
    }
    await setDoc(doc(db, 'code_contact_requests', reqId), docPayload);
  };

  const handleApproveCodeContactRequest = async (
    req: CodeContactRequestRecord,
    durationDays: AccessCodeDurationDays = 365
  ): Promise<string> => {
    if (!isAdmin || !user) return '';
    let kind: AccessCodeKind = 'premium_user';
    let sponsorTier: SponsorCodeTier | undefined;
    switch (req.requestKind) {
      case 'org_association':
        kind = 'org_association';
        break;
      case 'org_federation':
        kind = 'org_federation';
        break;
      case 'org_commercial':
        kind = 'org_commercial';
        break;
      case 'org_warden':
        kind = 'org_warden';
        break;
      case 'sponsor_shop':
        kind = 'sponsor_ad';
        sponsorTier = 'shop';
        break;
      case 'sponsor_standard':
        kind = 'sponsor_ad';
        sponsorTier = 'standard';
        break;
      case 'sponsor_vip':
        kind = 'sponsor_ad';
        sponsorTier = 'vip';
        break;
      default:
        kind = 'premium_user';
        break;
    }
    const prefix = getPrefixForAccessCodeKind(kind);
    const code = makeSingleUseCodeToken(prefix);
    const issuedByEmail = (user.email || SUPER_ADMIN_EMAIL).trim().toLowerCase().slice(0, 128);
    const batch = writeBatch(db);
    const codePayload: Record<string, unknown> = {
      code,
      kind,
      durationDays,
      status: 'active',
      label: (req.organizationName || req.requesterName).slice(0, 140),
      issuedByEmail,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (sponsorTier) codePayload.sponsorTier = sponsorTier;
    batch.set(doc(db, 'access_codes', code), codePayload);
    batch.update(doc(db, 'code_contact_requests', req.id), {
      status: 'approved',
      generatedCode: code,
      reviewedBy: issuedByEmail,
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
    return code;
  };

  const handleRejectCodeContactRequest = async (reqId: string): Promise<void> => {
    if (!isAdmin || !user) return;
    await updateDoc(doc(db, 'code_contact_requests', reqId), {
      status: 'rejected',
      reviewedBy: (user.email || SUPER_ADMIN_EMAIL).trim().toLowerCase().slice(0, 128),
      updatedAt: serverTimestamp(),
    });
  };

  // Organization Friendships & Dual Shared Chat Rooms (Privatna soba rukovodstva + Javna soba svih članova)
  const handleSendOrgFriendshipRequest = async (payload: {
    fromOrg: AllianceOrgSummary;
    toOrg: AllianceOrgSummary;
  }): Promise<void> => {
    const fId = makeSafeId('orgfr');
    const nowIso = new Date().toISOString();
    if (isPresentationMode) {
      const next: OrgFriendshipRecord = {
        id: fId,
        fromOrgKind: payload.fromOrg.kind,
        fromOrgId: payload.fromOrg.id,
        fromOrgName: payload.fromOrg.name,
        fromOwnerId: payload.fromOrg.ownerId,
        fromDelegateUids: payload.fromOrg.delegateUids,
        toOrgKind: payload.toOrg.kind,
        toOrgId: payload.toOrg.id,
        toOrgName: payload.toOrg.name,
        toOwnerId: payload.toOrg.ownerId,
        toDelegateUids: payload.toOrg.delegateUids,
        status: 'pending',
        createdAtIso: nowIso,
        updatedAtIso: nowIso,
      };
      setPresentationSandbox((prev) => ({
        ...prev,
        orgFriendships: [next, ...prev.orgFriendships],
      }));
      return;
    }
    if (!user) throw new Error('Prijavite se da biste poslali zahtev za prijateljstvo.');
    await setDoc(doc(db, 'org_friendships', fId), {
      fromOrgKind: payload.fromOrg.kind,
      fromOrgId: payload.fromOrg.id.slice(0, 128),
      fromOrgName: payload.fromOrg.name.slice(0, 120),
      fromOwnerId: payload.fromOrg.ownerId.slice(0, 128),
      fromDelegateUids: payload.fromOrg.delegateUids.slice(0, 20),
      toOrgKind: payload.toOrg.kind,
      toOrgId: payload.toOrg.id.slice(0, 128),
      toOrgName: payload.toOrg.name.slice(0, 120),
      toOwnerId: payload.toOrg.ownerId.slice(0, 128),
      toDelegateUids: payload.toOrg.delegateUids.slice(0, 20),
      status: 'pending',
      createdByUid: user.uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  };

  const handleRespondOrgFriendship = async (
    friendshipId: string,
    status: 'accepted' | 'rejected'
  ): Promise<void> => {
    if (isPresentationMode) {
      setPresentationSandbox((prev) => ({
        ...prev,
        orgFriendships: prev.orgFriendships.map((f) =>
          f.id === friendshipId ? { ...f, status, updatedAtIso: new Date().toISOString() } : f
        ),
      }));
      return;
    }
    if (!user) return;
    await updateDoc(doc(db, 'org_friendships', friendshipId), {
      status,
      updatedAt: serverTimestamp(),
    });
  };

  const handleRemoveOrgFriendship = async (friendshipId: string): Promise<void> => {
    if (isPresentationMode) {
      setPresentationSandbox((prev) => ({
        ...prev,
        orgFriendships: prev.orgFriendships.filter((f) => f.id !== friendshipId),
      }));
      return;
    }
    if (!user) return;
    await deleteDoc(doc(db, 'org_friendships', friendshipId));
  };

  const handleSendOrgAllianceMessage = async (payload: {
    friendshipId: string;
    roomType: 'leadership' | 'public';
    senderOrgId: string;
    senderOrgName: string;
    senderRole: 'president' | 'deputy' | 'member' | 'admin';
    text: string;
  }): Promise<void> => {
    const cleanText = payload.text.trim().slice(0, 600);
    if (!cleanText) return;
    const msgId = makeSafeId('amsg');
    const nowIso = new Date().toISOString();
    if (isPresentationMode) {
      const msg: OrgAllianceMessage = {
        id: msgId,
        friendshipId: payload.friendshipId,
        roomType: payload.roomType,
        senderId: effectiveUid || 'local',
        senderName: effectiveDisplayName,
        senderOrgId: payload.senderOrgId,
        senderOrgName: payload.senderOrgName,
        senderRole: payload.senderRole,
        text: cleanText,
        createdAtIso: nowIso,
      };
      setPresentationSandbox((prev) => ({
        ...prev,
        orgAllianceMessages: {
          ...prev.orgAllianceMessages,
          [payload.friendshipId]: [...(prev.orgAllianceMessages[payload.friendshipId] || []), msg],
        },
      }));
      return;
    }
    if (!user) throw new Error('Prijavite se da biste pisali u sobi.');
    await setDoc(doc(db, 'org_friendships', payload.friendshipId, 'messages', msgId), {
      friendshipId: payload.friendshipId,
      roomType: payload.roomType,
      senderUid: user.uid,
      senderName: (user.displayName || user.email?.split('@')[0] || 'Član').slice(0, 80),
      senderOrgId: payload.senderOrgId.slice(0, 128),
      senderOrgName: payload.senderOrgName.slice(0, 120),
      senderRole: payload.senderRole,
      text: cleanText,
      createdAt: serverTimestamp(),
    });
  };

  const handleSubmitOrgCodeRequest = async (payload: {
    orgKind: OrgChatEntityKind;
    orgId: string;
    orgName: string;
    quantity: number;
    durationDays: AccessCodeDurationDays;
    note?: string;
  }): Promise<void> => {
    if (!user) throw new Error('Prijavite se da biste poslali zahtev.');
    const qty = Math.max(1, Math.min(100, Math.round(payload.quantity)));
    const reqId = makeSafeId('orgreq');
    const docPayload: Record<string, unknown> = {
      orgKind: payload.orgKind,
      orgId: payload.orgId.slice(0, 128),
      orgName: payload.orgName.trim().slice(0, 120),
      ownerId: user.uid,
      ownerName: (user.displayName || user.email?.split('@')[0] || 'Organizacija').slice(0, 80),
      quantity: qty,
      durationDays: payload.durationDays,
      status: 'pending',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (payload.note?.trim()) {
      docPayload.note = payload.note.trim().slice(0, 260);
    }
    await setDoc(doc(db, 'org_code_requests', reqId), docPayload);
  };

  const handleApproveOrgCodeRequest = async (req: OrgCodeRequestRecord): Promise<string[]> => {
    if (!isAdmin || !user) return [];
    const qty = Math.max(1, Math.min(100, Math.round(req.quantity)));
    const issuedByEmail = (user.email || SUPER_ADMIN_EMAIL).trim().toLowerCase().slice(0, 128);
    const batch = writeBatch(db);
    const createdCodes: string[] = [];
    batch.update(doc(db, 'org_code_requests', req.id), {
      status: 'approved',
      reviewedBy: issuedByEmail,
      updatedAt: serverTimestamp(),
    });
    for (let i = 0; i < qty; i += 1) {
      const code = makeSingleUseCodeToken('ORG');
      createdCodes.push(code);
      const docPayload: Record<string, unknown> = {
        code,
        kind: 'premium_user',
        durationDays: req.durationDays,
        status: 'active',
        orgKind: req.orgKind,
        orgId: req.orgId.slice(0, 128),
        orgName: req.orgName.slice(0, 120),
        orgOwnerId: req.ownerId,
        requestId: req.id,
        issuedByEmail,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (req.note?.trim()) {
        docPayload.label = req.note.trim().slice(0, 140);
      }
      batch.set(doc(db, 'access_codes', code), docPayload);
    }
    await batch.commit();
    return createdCodes;
  };

  const handleRejectOrgCodeRequest = async (reqId: string, reason?: string): Promise<void> => {
    if (!isAdmin || !user) return;
    const payload: Record<string, unknown> = {
      status: 'rejected',
      reviewedBy: (user.email || SUPER_ADMIN_EMAIL).trim().toLowerCase().slice(0, 128),
      updatedAt: serverTimestamp(),
    };
    if (reason?.trim()) payload.reviewNote = reason.trim().slice(0, 260);
    await updateDoc(doc(db, 'org_code_requests', reqId), payload);
  };

  const handleRevokeAccessCode = async (codeId: string): Promise<void> => {
    if (!isAdmin) return;
    await updateDoc(doc(db, 'access_codes', codeId), {
      status: 'revoked',
      updatedAt: serverTimestamp(),
    });
  };

  const handleRedeemSponsorCode = useCallback(
    async (rawCode: string, shopId: string): Promise<string> => {
      const cleanCode = rawCode.trim().toUpperCase();
      if (cleanCode.length < 6) {
        throw new Error('Unesite ispravan sponzorski kod.');
      }
      const currentUser = auth.currentUser;
      if (!currentUser || !currentUser.email) {
        throw new Error('Prvo se prijavite sa svojim nalogom.');
      }
      if (!currentUser.emailVerified) {
        throw new Error('Potvrdite email adresu (kliknite na link u mejlu) da biste aktivirali sponzorski kod.');
      }
      const codeRef = doc(db, 'access_codes', cleanCode);
      const codeSnap = await getDoc(codeRef);
      if (!codeSnap.exists()) {
        throw new Error('Sponzorski kod nije pronađen.');
      }
      const codeData = codeSnap.data();
      if (codeData.kind !== 'sponsor_ad') {
        throw new Error('Ovaj kod nije sponzorski kod. Unesite ga u prijavi ili kliknite „Aktiviraj kod“ u vrhu.');
      }
      if (codeData.status !== 'active') {
        throw new Error('Ovaj sponzorski kod je već iskorišćen ili poništen.');
      }
      const shopRef = doc(db, 'tackle_shops', shopId);
      const shopSnap = await getDoc(shopRef);
      if (!shopSnap.exists()) {
        throw new Error('Sponzorska kartica nije pronađena.');
      }
      const shopData = shopSnap.data();
      if (shopData.ownerId !== currentUser.uid) {
        throw new Error('Možete aktivirati sponzorski kod samo za svoju firmu.');
      }

      const durationDays = Number(codeData.durationDays) || 30;
      const isVip = codeData.sponsorTier === 'vip';
      const nowMs = Date.now();
      const existingExpiryTs = (isVip ? shopData.vipBannerExpiresAt : shopData.adExpiresAt) as
        | Timestamp
        | undefined;
      const existingExpiryMs =
        existingExpiryTs && typeof existingExpiryTs.toMillis === 'function'
          ? existingExpiryTs.toMillis()
          : 0;
      const baseMs = Math.max(nowMs, existingExpiryMs);
      const nextExpiryMs = baseMs + durationDays * 24 * 60 * 60 * 1000;
      const nextExpiryTs = Timestamp.fromMillis(nextExpiryMs);

      const batch = writeBatch(db);
      batch.update(codeRef, {
        status: 'used',
        usedByUid: currentUser.uid,
        usedByEmail: currentUser.email.trim().toLowerCase().slice(0, 128),
        usedTargetId: shopId,
        usedAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      if (isVip) {
        batch.update(shopRef, {
          vipBannerActive: true,
          vipBannerDurationDays: durationDays,
          vipBannerExpiresAt: nextExpiryTs,
          vipBannerRequested: false,
          adApprovalStatus: 'approved',
          sponsorCodeUsed: cleanCode,
          updatedAt: serverTimestamp(),
        });
      } else {
        batch.update(shopRef, {
          adApprovalStatus: 'approved',
          adDurationDays: durationDays,
          adExpiresAt: nextExpiryTs,
          sponsorCodeUsed: cleanCode,
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();

      const untilDate = new Date(nextExpiryMs).toLocaleDateString('sr-RS');
      const successMsg = isVip
        ? `VIP baner i sponzorstvo za „${String(shopData.name || 'Sponzor')}“ aktivirani su do ${untilDate} (+${durationDays} dana)!`
        : `Sponzorska kartica „${String(shopData.name || 'Sponzor')}“ aktivirana je i odobrena do ${untilDate} (+${durationDays} dana)!`;
      setAuthNotice(successMsg);
      return successMsg;
    },
    []
  );

  const handleRedeemStaffAccessCode = useCallback(
    async (rawCode: string, expectedEmail?: string): Promise<string> => {
      const cleanCode = rawCode.trim().toUpperCase();
      if (cleanCode.length < 6) {
        throw new Error('Unesite ispravan pristupni kod.');
      }
      const currentUser = auth.currentUser;
      if (!currentUser || !currentUser.email) {
        throw new Error('Prvo se prijavite sa svojim email nalogom.');
      }
      if (!currentUser.emailVerified) {
        throw new Error(
          'Potvrdite email adresu (otvorite mejl i kliknite na link za potvrdu) da biste aktivirali pristupni kod.'
        );
      }
      const emailLower = currentUser.email.trim().toLowerCase();
      if (expectedEmail && expectedEmail.trim().toLowerCase() !== emailLower) {
        throw new Error('Prijavljeni email se ne poklapa sa emailom za pristupni kod.');
      }

      // 1. Check Admin / Moderator staff invites first
      const inviteRef = doc(db, 'staff_invites', cleanCode);
      const inviteSnap = await getDoc(inviteRef);
      if (inviteSnap.exists()) {
        const data = inviteSnap.data();
        if (data.status !== 'pending') {
          throw new Error('Ovaj pristupni kod je već iskorišćen ili poništen.');
        }
        if (String(data.email || '').trim().toLowerCase() !== emailLower) {
          throw new Error('Ovaj pristupni kod je izdat za drugu email adresu.');
        }
        const role: StaffInviteRole = data.role === 'admin' ? 'admin' : 'moderator';
        const countries: string[] = Array.isArray(data.countries)
          ? data.countries.map((c: unknown) => String(c).toUpperCase())
          : [];
        const grantedBy = String(data.grantedBy || SUPER_ADMIN_EMAIL).trim().toLowerCase();

        const batch = writeBatch(db);
        if (role === 'admin') {
          const rolePayload: Record<string, unknown> = {
            email: emailLower,
            grantedBy,
            inviteCode: cleanCode,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          };
          if (data.note) rolePayload.note = String(data.note).slice(0, 120);
          batch.set(doc(db, 'admin_roles', emailLower), rolePayload);
        } else {
          const modPayload: Record<string, unknown> = {
            email: emailLower,
            countries,
            grantedBy,
            inviteCode: cleanCode,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          };
          if (data.note) modPayload.note = String(data.note).slice(0, 120);
          batch.set(doc(db, 'moderator_roles', emailLower), modPayload);
        }
        batch.update(inviteRef, {
          status: 'used',
          usedByUid: currentUser.uid,
          usedAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        await batch.commit();

        try {
          sessionStorage.removeItem(PENDING_STAFF_CODE_STORAGE_KEY);
        } catch {
          // ignore storage errors
        }
        const successMsg =
          role === 'admin'
            ? 'Pristupni kod je uspešno aktiviran! Dodeljena vam je uloga Administratora.'
            : `Pristupni kod je uspešno aktiviran! Dodeljena vam je uloga Moderatora za države: ${countries.join(', ')}.`;
        setAuthNotice(successMsg);
        setIsAdminModalOpen(true);
        return successMsg;
      }

      // 2. Check Unified Single-Use Access Codes (Premium / Org / Sponsor)
      const codeRef = doc(db, 'access_codes', cleanCode);
      const codeSnap = await getDoc(codeRef);
      if (!codeSnap.exists()) {
        throw new Error('Pristupni kod nije pronađen. Proverite da li ste ga tačno uneli.');
      }
      const codeData = codeSnap.data();
      if (codeData.status !== 'active') {
        throw new Error('Ovaj pristupni kod je već iskorišćen ili poništen.');
      }

      if (codeData.kind === 'sponsor_ad') {
        const myShopsSnap = await getDocs(
          query(collection(db, 'tackle_shops'), where('ownerId', '==', currentUser.uid))
        );
        if (myShopsSnap.empty) {
          throw new Error(
            'Ovo je sponzorski kod. Prvo dodajte svoju firmu u sekciji „Sponzori sajta“, a zatim tamo unesite ovaj kod da aktivirate karticu.'
          );
        }
        const msg = await handleRedeemSponsorCode(cleanCode, myShopsSnap.docs[0].id);
        try {
          sessionStorage.removeItem(PENDING_STAFF_CODE_STORAGE_KEY);
        } catch {
          // ignore
        }
        return msg;
      }

      // Multi-use / Permanent / Single-use Premium & VIP code
      const existingUsedUids: string[] = Array.isArray(codeData.usedByUids)
        ? codeData.usedByUids.map((x: unknown) => String(x))
        : [];
      const maxUses = Math.max(1, Number(codeData.maxUses) || 1);
      const prevUseCount = Number(codeData.useCount) || 0;
      if (existingUsedUids.includes(currentUser.uid)) {
        throw new Error('Već si iskoristio ovaj promo/VIP kod na svom nalogu.');
      }
      if (prevUseCount >= maxUses) {
        throw new Error('Ovaj kod je dostigao maksimalan broj korišćenja.');
      }

      const isPermanent = Boolean(codeData.permanent || Number(codeData.durationDays) >= 36500);
      const durationDays = isPermanent ? 36500 : Number(codeData.durationDays) || 365;
      const userRef = doc(db, 'users', currentUser.uid);
      const userSnap = await getDoc(userRef);
      const existingData = userSnap.exists() ? userSnap.data() : null;
      const existingTs = existingData?.premiumUntil as Timestamp | undefined;
      const existingUntilMs =
        existingTs && typeof existingTs.toMillis === 'function' ? existingTs.toMillis() : 0;
      const nextUntilMs = isPermanent
        ? Date.now() + 36500 * 24 * 60 * 60 * 1000
        : Math.max(Date.now(), existingUntilMs) + durationDays * 24 * 60 * 60 * 1000;
      const sourceLabel = isPermanent
        ? 'vip_permanent'
        : codeData.orgName
          ? `org:${String(codeData.orgName).slice(0, 60)}`
          : codeData.label
            ? `gift:${String(codeData.label).slice(0, 60)}`
            : 'premium_code';

      const nextUseCount = prevUseCount + 1;
      const nextStatus = nextUseCount >= maxUses ? 'used' : 'active';
      const nextUsedByUids = [...existingUsedUids, currentUser.uid];

      const batch = writeBatch(db);
      batch.update(codeRef, {
        status: nextStatus,
        useCount: nextUseCount,
        usedByUids: nextUsedByUids,
        usedByUid: currentUser.uid,
        usedByEmail: emailLower.slice(0, 128),
        usedTargetId: currentUser.uid,
        usedAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      if (userSnap.exists()) {
        batch.update(userRef, {
          premiumUntil: Timestamp.fromMillis(nextUntilMs),
          premiumPermanent: isPermanent || Boolean(existingData?.premiumPermanent),
          premiumSource: sourceLabel.slice(0, 80),
          premiumCodeUsed: cleanCode,
          updatedAt: serverTimestamp(),
        });
      } else {
        batch.set(userRef, {
          ownerId: currentUser.uid,
          displayName: (currentUser.displayName || emailLower.split('@')[0] || 'Ribolovac').slice(
            0,
            80
          ),
          email: emailLower.slice(0, 128),
          accountRole: 'angler',
          approvalStatus: 'active',
          premiumUntil: Timestamp.fromMillis(nextUntilMs),
          premiumPermanent: isPermanent,
          premiumSource: sourceLabel.slice(0, 80),
          premiumCodeUsed: cleanCode,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();

      try {
        sessionStorage.removeItem(PENDING_STAFF_CODE_STORAGE_KEY);
      } catch {
        // ignore storage errors
      }
      const untilDate = new Date(nextUntilMs).toLocaleDateString('sr-RS');
      const successMsg = isPermanent
        ? 'Trajni VIP Premijum pristup je uspešno aktiviran na tvom nalogu!'
        : `Premijum pristup je uspešno aktiviran do ${untilDate} (+${durationDays} dana)!`;
      setAuthNotice(successMsg);
      return successMsg;
    },
    [handleRedeemSponsorCode]
  );

  // --- Self-Service Organization Join Code (Generate / Reset / Member Join) ---
  const handleGenerateOrResetOrgJoinCode = async (payload: {
    orgKind: OrgChatEntityKind;
    orgId: string;
    orgName: string;
  }): Promise<string> => {
    if (!user) throw new Error('Prijavi se da generišeš kod organizacije.');
    const newCode = generateFormattedCode('KLUB');
    const batch = writeBatch(db);
    // Deactivate any previous active join code for this org
    orgJoinCodes
      .filter((c) => c.orgId === payload.orgId && c.isActive)
      .forEach((old) => {
        batch.update(doc(db, 'org_join_codes', old.id), {
          isActive: false,
          updatedAt: serverTimestamp(),
        });
      });
    batch.set(doc(db, 'org_join_codes', newCode), {
      code: newCode,
      orgKind: payload.orgKind,
      orgId: payload.orgId.slice(0, 128),
      orgName: payload.orgName.trim().slice(0, 120),
      ownerId: user.uid,
      countryCode: myUserProfile?.preferredCountryCode || activeAdCountryCode || 'RS',
      isActive: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
    return newCode;
  };

  const handleJoinOrgByCode = async (rawCode: string): Promise<string> => {
    if (!user) throw new Error('Prijavi se da povežeš nalog sa organizacijom.');
    const clean = rawCode.trim().toUpperCase();
    if (!clean) throw new Error('Unesi pristupni kod organizacije.');
    const snap = await getDoc(doc(db, 'org_join_codes', clean));
    if (!snap.exists()) {
      throw new Error('Kod organizacije nije pronađen. Proveri da li je tačno unet.');
    }
    const data = snap.data();
    if (!data.isActive) {
      throw new Error('Ovaj kod organizacije više nije aktivan (resetovan je). Zatraži novi kod od organizacije.');
    }
    const userRef = doc(db, 'users', user.uid);
    const userSnap = await getDoc(userRef);
    const linkPayload: Record<string, unknown> = {
      ownerId: user.uid,
      joinedOrgId: String(data.orgId || ''),
      joinedOrgKind: String(data.orgKind || 'association'),
      joinedOrgName: String(data.orgName || '').slice(0, 120),
      joinedOrgCode: clean,
      updatedAt: serverTimestamp(),
    };
    if (!userSnap.exists()) {
      linkPayload.createdAt = serverTimestamp();
    }
    await setDoc(userRef, linkPayload, { merge: true });
    const msg = `Uspešno si povezan sa organizacijom: ${String(data.orgName || clean)}!`;
    setAuthNotice(msg);
    return msg;
  };

  // --- Annual Premium Bank/Donation Payment Submissions & Admin/Agent Approval ---
  const handleSubmitBankPayment = async (payload: {
    kind: 'premium' | 'donation';
    amount: number;
    currency: 'RSD' | 'EUR';
    referenceCode: string;
    payerNote?: string;
    receiptImageDataUrl?: string;
    aiCheckStatus?: 'unverified' | 'matched' | 'mismatch' | 'unclear';
    aiCheckSummary?: string;
  }) => {
    if (!user) throw new Error('Prijavi se da pošalješ potvrdu uplate.');
    const id = makeSafeId('pay');
    const role: UserAccountRole = myUserProfile?.accountRole || 'angler';
    const canAutoActivateAi =
      payload.kind === 'premium' &&
      payload.aiCheckStatus === 'matched' &&
      Boolean(payload.receiptImageDataUrl && payload.receiptImageDataUrl.length >= 100) &&
      appSettings.aiAutoApprovePayments !== false;

    const docData: Record<string, unknown> = {
      ownerId: user.uid,
      userEmail: (user.email || '').trim().toLowerCase().slice(0, 128),
      userName: (myUserProfile?.displayName || user.displayName || 'Ribolovac').slice(0, 80),
      accountRole: role,
      countryCode: myUserProfile?.preferredCountryCode || activeAdCountryCode || 'RS',
      kind: payload.kind,
      method: 'serbia_bank',
      amount: Math.max(1, Math.round(payload.amount)),
      currency: payload.currency,
      referenceCode: payload.referenceCode.trim().slice(0, 40),
      status: canAutoActivateAi ? 'approved' : 'pending',
      aiCheckStatus: payload.aiCheckStatus || 'unverified',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (canAutoActivateAi) {
      docData.reviewedBy = 'ai_agent';
      docData.reviewedAt = serverTimestamp();
      docData.reviewNote = 'Automatska AI aktivacija na osnovu potvrđene uplatnice';
    }
    if (payload.payerNote?.trim()) docData.payerNote = payload.payerNote.trim().slice(0, 240);
    if (payload.receiptImageDataUrl && payload.receiptImageDataUrl.length <= 450000) {
      docData.receiptImageDataUrl = payload.receiptImageDataUrl;
    }
    if (payload.aiCheckSummary?.trim()) {
      docData.aiCheckSummary = payload.aiCheckSummary.trim().slice(0, 300);
    }

    if (canAutoActivateAi) {
      const userRef = doc(db, 'users', user.uid);
      const userSnap = await getDoc(userRef);
      const existingData = userSnap.exists() ? userSnap.data() : null;
      const existingTs = existingData?.premiumUntil as Timestamp | undefined;
      const existingMs = existingTs?.toMillis ? existingTs.toMillis() : 0;
      const nextMs = Math.max(Date.now(), existingMs) + 365 * 24 * 60 * 60 * 1000;
      const batch = writeBatch(db);
      batch.set(doc(db, 'payment_submissions', id), docData);
      if (userSnap.exists()) {
        batch.update(userRef, {
          premiumUntil: Timestamp.fromMillis(nextMs),
          premiumPermanent: Boolean(existingData?.premiumPermanent),
          premiumSource: 'ai_receipt_verified',
          aiReceiptSubId: id,
          updatedAt: serverTimestamp(),
        });
      } else {
        batch.set(userRef, {
          ownerId: user.uid,
          displayName: String(docData.userName).slice(0, 80),
          email: String(docData.userEmail).slice(0, 128),
          accountRole: role,
          approvalStatus: role === 'angler' ? 'active' : 'pending_approval',
          premiumUntil: Timestamp.fromMillis(nextMs),
          premiumPermanent: false,
          premiumSource: 'ai_receipt_verified',
          aiReceiptSubId: id,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();
      setAuthNotice('AI agent je potvrdio uplatnicu — tvoj godišnji Premium nalog je odmah aktiviran!');
    } else {
      await setDoc(doc(db, 'payment_submissions', id), docData);
    }

    void notifyAdminAboutApplication({
      applicantName: String(docData.userName),
      applicantEmail: String(docData.userEmail),
      role: payload.kind === 'donation' ? 'donacija' : `uplata_${role}`,
      countryCode: String(docData.countryCode),
      note: `${payload.amount} ${payload.currency} · Poziv na broj: ${payload.referenceCode}${canAutoActivateAi ? ' (AI odmah aktivirao Premium)' : payload.aiCheckStatus === 'matched' ? ' (AI potvrdio uplatnicu)' : ''}`,
    });
  };

  const handleApprovePayment = async (sub: PaymentSubmissionRecord) => {
    if (!user || !canModeratePanel) return;
    const reviewer = (user.email || user.uid).slice(0, 128);
    const batch = writeBatch(db);
    batch.update(doc(db, 'payment_submissions', sub.id), {
      status: 'approved',
      reviewedBy: reviewer,
      reviewedAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    if (sub.kind === 'premium' && sub.ownerId) {
      const targetUserRef = doc(db, 'users', sub.ownerId);
      const targetSnap = await getDoc(targetUserRef);
      const existingTs = targetSnap.exists()
        ? (targetSnap.data()?.premiumUntil as Timestamp | undefined)
        : undefined;
      const existingMs = existingTs?.toMillis ? existingTs.toMillis() : 0;
      const nextMs = Math.max(Date.now(), existingMs) + 365 * 24 * 60 * 60 * 1000;
      const userPatch: Record<string, unknown> = {
        ownerId: sub.ownerId,
        premiumUntil: Timestamp.fromMillis(nextMs),
        premiumSource: sub.method === 'polar' ? 'polar_annual' : 'serbia_bank_annual',
        updatedAt: serverTimestamp(),
      };
      if (!targetSnap.exists()) {
        userPatch.createdAt = serverTimestamp();
      }
      batch.set(targetUserRef, userPatch, { merge: true });
    }
    await batch.commit();
  };

  const handleRejectPayment = async (subId: string, reason?: string) => {
    if (!user || !canModeratePanel) return;
    const patch: Record<string, unknown> = {
      status: 'rejected',
      reviewedBy: (user.email || user.uid).slice(0, 128),
      reviewedAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (reason?.trim()) {
      patch.reviewNote = reason.trim().slice(0, 240);
    }
    await updateDoc(doc(db, 'payment_submissions', subId), patch);
  };

  // Real-time public active EU Main Patrons + current user's own EU billing requests
  useEffect(() => {
    const mapReq = (d: { id: string; data: () => Record<string, unknown> }): EuBillingRequest => {
      const data = d.data();
      const createdTs = data.createdAt as Timestamp | undefined;
      const expTs = data.expiresAt as Timestamp | undefined;
      return {
        id: d.id,
        ownerId: String(data.ownerId || ''),
        ownerEmail: data.ownerEmail ? String(data.ownerEmail) : undefined,
        ownerName: data.ownerName ? String(data.ownerName) : undefined,
        planId: (data.planId as EuBillingPlanId) || 'eu_organization',
        countryCode: String(data.countryCode || 'EU'),
        countryName: String(data.countryName || 'Evropa (EU)'),
        title: String(data.title || ''),
        description: String(data.description || ''),
        websiteUrl: data.websiteUrl ? String(data.websiteUrl) : undefined,
        contactInfo: data.contactInfo ? String(data.contactInfo) : undefined,
        city: data.city ? String(data.city) : undefined,
        address: data.address ? String(data.address) : undefined,
        gpsLat: typeof data.gpsLat === 'number' ? data.gpsLat : undefined,
        gpsLng: typeof data.gpsLng === 'number' ? data.gpsLng : undefined,
        fishSpecies: data.fishSpecies ? String(data.fishSpecies) : undefined,
        lakeRules: data.lakeRules ? String(data.lakeRules) : undefined,
        permitPrices: data.permitPrices ? String(data.permitPrices) : undefined,
        bannerImageDataUrl: data.bannerImageDataUrl ? String(data.bannerImageDataUrl) : undefined,
        monthsCount: typeof data.monthsCount === 'number' ? data.monthsCount : undefined,
        totalEurExclVat: typeof data.totalEurExclVat === 'number' ? data.totalEurExclVat : undefined,
        status:
          data.status === 'approved_for_payment' ||
          data.status === 'active' ||
          data.status === 'published' ||
          data.status === 'rejected' ||
          data.status === 'expired' ||
          data.status === 'canceled'
            ? data.status
            : 'pending_review',
        aiReviewNote: data.aiReviewNote ? String(data.aiReviewNote) : undefined,
        aiReviewVerdict:
          data.aiReviewVerdict === 'recommended' ||
          data.aiReviewVerdict === 'needs_attention' ||
          data.aiReviewVerdict === 'flagged'
            ? data.aiReviewVerdict
            : 'pending',
        aiReviewScore: typeof data.aiReviewScore === 'number' ? data.aiReviewScore : undefined,
        adminNote: data.adminNote ? String(data.adminNote) : undefined,
        polarOrderId: data.polarOrderId ? String(data.polarOrderId) : undefined,
        polarSubscriptionId: data.polarSubscriptionId ? String(data.polarSubscriptionId) : undefined,
        activatedAtIso: data.activatedAtIso ? String(data.activatedAtIso) : undefined,
        expiresAtIso:
          (data.expiresAtIso ? String(data.expiresAtIso) : undefined) ||
          (expTs?.toDate ? expTs.toDate().toISOString() : undefined),
        expiresAtMs: expTs?.toMillis ? expTs.toMillis() : undefined,
        impressionsCount: typeof data.impressionsCount === 'number' ? data.impressionsCount : 0,
        clicksCount: typeof data.clicksCount === 'number' ? data.clicksCount : 0,
        createdAtIso: createdTs?.toDate ? createdTs.toDate().toISOString() : undefined,
      };
    };

    const unsubActive = onSnapshot(
      query(collection(db, 'eu_billing_requests'), where('status', 'in', ['active', 'published'])),
      (snap) => setActiveEuBillingRequests(snap.docs.map((d) => mapReq(d))),
      () => setActiveEuBillingRequests([])
    );

    let unsubMine: (() => void) | null = null;
    if (user?.uid) {
      unsubMine = onSnapshot(
        query(collection(db, 'eu_billing_requests'), where('ownerId', '==', user.uid)),
        (snap) => {
          const list = snap.docs.map((d) => mapReq(d));
          list.sort((a, b) => (b.createdAtIso || '').localeCompare(a.createdAtIso || ''));
          setMyEuBillingRequests(list);
        },
        () => setMyEuBillingRequests([])
      );
    } else {
      setMyEuBillingRequests([]);
    }

    return () => {
      unsubActive();
      if (unsubMine) unsubMine();
    };
  }, [user?.uid]);

  // Merge Firestore sponsor_banners with live paid eu_site_sponsor (30 EUR/mo + VAT) banners
  const combinedSponsorBanners = useMemo<SponsorBanner[]>(() => {
    const euSponsorCards: SponsorBanner[] = activeEuBillingRequests
      .filter((req) => req.planId === 'eu_site_sponsor' && (req.status === 'published' || req.status === 'active'))
      .map((req) => ({
        id: req.id,
        brandName: req.title,
        title: req.countryName,
        subtitle: req.description,
        targetUrl: req.websiteUrl,
        imageUrl: req.bannerImageDataUrl,
        slotType: 'brand_banner',
        placement: 'global',
        countryTag: req.countryCode,
        city: req.city,
        address: req.address,
        shortDescription: req.description,
        lat: req.gpsLat,
        lng: req.gpsLng,
        showOnMap: typeof req.gpsLat === 'number' && typeof req.gpsLng === 'number',
        isActive: true,
        expiresAtIso: req.expiresAtIso,
        expiresAtMs: req.expiresAtMs,
        impressionsCount: req.impressionsCount || 0,
        clicksCount: req.clicksCount || 0,
        sourceCollection: 'eu_billing_requests',
        createdBy: req.ownerId,
      }));
    return [...euSponsorCards, ...sponsorBanners];
  }, [activeEuBillingRequests, sponsorBanners]);

  // --- EU Polar.sh Checkout, Pre-Approval Application, AI Review & Admin Moderation ---
  const handleStartPolarCheckout = async (params: {
    planId: PolarPlanId;
    countryCode: string;
    requestId?: string;
    competitionId?: string;
    quantity?: number;
  }): Promise<{ ok: boolean; message?: string }> => {
    const token = user ? await user.getIdToken().catch(() => null) : null;
    if (!token && params.planId !== 'eu_donation') {
      setIsAuthModalOpen(true);
      return { ok: false, message: 'Prijavite se na nalog pre pokretanja Polar naplate.' };
    }
    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (token) headers.Authorization = `Bearer ${token}`;
      const resp = await fetch('/api/payments/polar-checkout', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          planId: params.planId,
          userId: user?.uid || '',
          customerEmail: user?.email || '',
          countryCode: params.countryCode,
          requestId: params.requestId || '',
          competitionId: params.competitionId || '',
          quantity: params.quantity || 1,
        }),
      });
      const data = (await resp.json()) as {
        ok?: boolean;
        checkoutUrl?: string;
        message?: string;
        error?: string;
      };
      if (data.ok && data.checkoutUrl) {
        window.location.assign(data.checkoutUrl);
        return { ok: true };
      }

      // Fallback to direct Polar checkout link if configured in VITE_POLAR_CHECKOUT_*
      const planCfg = POLAR_PLANS[params.planId];
      const directUrl = planCfg?.polarCheckoutUrl
        ? buildDirectPolarCheckoutUrl({
            baseUrl: planCfg.polarCheckoutUrl,
            userId: user?.uid,
            planId: params.planId,
            requestId: params.requestId,
            competitionId: params.competitionId,
            countryCode: params.countryCode,
            customerEmail: user?.email || undefined,
            quantity: params.quantity,
          })
        : null;
      if (directUrl) {
        window.location.assign(directUrl);
        return { ok: true };
      }

      return {
        ok: false,
        message:
          data.message ||
          data.error ||
          'Polar.sh online naplata (+ PDV) biće aktivna čim Admin unese POLAR_ACCESS_TOKEN i Polar Product ID u .env podešavanja.',
      };
    } catch {
      return { ok: false, message: 'Greška pri povezivanju sa Polar.sh serverom.' };
    }
  };

  const handleSubmitEuBillingRequest = async (draft: EuPolarApplicationDraft): Promise<void> => {
    if (!user) {
      setIsAuthModalOpen(true);
      throw new Error('Prijavite se na nalog da biste poslali EU prijavu.');
    }
    const reqId = `eureq_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const baseDoc: Record<string, unknown> = {
      ownerId: user.uid,
      ownerEmail: (user.email || '').slice(0, 128),
      ownerName: (myUserProfile?.displayName || user.displayName || user.email || 'Korisnik').slice(
        0,
        80
      ),
      planId: draft.planId,
      countryCode: draft.countryCode.slice(0, 8),
      countryName: draft.countryName.slice(0, 80),
      title: draft.title.slice(0, 120),
      description: draft.description.slice(0, 1200),
      monthsCount: Math.min(12, Math.max(1, Math.round(draft.monthsCount || 1))),
      totalEurExclVat: Number(draft.totalEurExclVat || 0),
      status: 'pending_review',
      aiReviewVerdict: 'pending',
      aiReviewNote: 'AI pred-provera u toku...',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (draft.websiteUrl) baseDoc.websiteUrl = draft.websiteUrl.slice(0, 300);
    if (draft.contactInfo) baseDoc.contactInfo = draft.contactInfo.slice(0, 140);
    if (draft.city) baseDoc.city = draft.city.slice(0, 80);
    if (draft.address) baseDoc.address = draft.address.slice(0, 160);
    if (typeof draft.gpsLat === 'number') baseDoc.gpsLat = draft.gpsLat;
    if (typeof draft.gpsLng === 'number') baseDoc.gpsLng = draft.gpsLng;
    if (draft.fishSpecies) baseDoc.fishSpecies = draft.fishSpecies.slice(0, 240);
    if (draft.lakeRules) baseDoc.lakeRules = draft.lakeRules.slice(0, 600);
    if (draft.permitPrices) baseDoc.permitPrices = draft.permitPrices.slice(0, 240);
    if (draft.bannerImageDataUrl) baseDoc.bannerImageDataUrl = draft.bannerImageDataUrl;

    await setDoc(doc(db, 'eu_billing_requests', reqId), baseDoc);

    // Step B: Trigger background Gemini AI pre-review immediately
    void (async () => {
      try {
        const token = await user.getIdToken();
        const resp = await fetch('/api/eu/ai-review', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            planId: draft.planId,
            countryName: draft.countryName,
            title: draft.title,
            description: draft.description,
            websiteUrl: draft.websiteUrl,
            contactInfo: draft.contactInfo,
            fishSpecies: draft.fishSpecies,
            lakeRules: draft.lakeRules,
            permitPrices: draft.permitPrices,
            bannerImageDataUrl: draft.bannerImageDataUrl,
          }),
        });
        if (!resp.ok) return;
        const aiRes = (await resp.json()) as {
          verdict?: 'recommended' | 'needs_attention' | 'flagged';
          score?: number;
          note?: string;
        };
        await updateDoc(doc(db, 'eu_billing_requests', reqId), {
          aiReviewVerdict: aiRes.verdict || 'needs_attention',
          aiReviewScore: typeof aiRes.score === 'number' ? Math.round(aiRes.score) : 70,
          aiReviewNote: String(aiRes.note || 'AI pred-provera završena.').slice(0, 380),
          updatedAt: serverTimestamp(),
        });
      } catch {
        // Admin still sees the request even if AI call fails
      }
    })();
  };

  const handleModerateEuBillingRequest = async (
    requestId: string,
    decision: 'approved_for_payment' | 'rejected' | 'canceled',
    adminNote?: string
  ): Promise<void> => {
    if (!user || !isAdmin) return;
    const patch: Record<string, unknown> = {
      status: decision,
      reviewedBy: (user.email || user.uid).slice(0, 128),
      reviewedAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (adminNote?.trim()) {
      patch.adminNote = adminNote.trim().slice(0, 280);
    }
    if (decision === 'canceled') {
      patch.expiresAt = serverTimestamp();
      patch.expiresAtIso = new Date().toISOString();
    }
    await updateDoc(doc(db, 'eu_billing_requests', requestId), patch);
  };

  const handleDonateCompetition = async (params: {
    competitionId?: string;
    competitionTitle?: string;
    countryCode?: string;
  }): Promise<{ ok: boolean; message?: string }> => {
    const cc = (
      params.countryCode && params.countryCode !== 'ALL'
        ? params.countryCode
        : activeAdCountryCode && activeAdCountryCode !== 'ALL'
          ? activeAdCountryCode
          : 'RS'
    ).toUpperCase();

    // For Serbia (RS), always open the built-in Donations modal with dinar account + NBS IPS QR code
    if (cc === 'RS') {
      const reason = params.competitionTitle
        ? `Dobrovoljna podrška sajtu nakon besplatne objave takmičenja „${params.competitionTitle}“ (RSD / NBS IPS QR).`
        : 'Dobrovoljna podrška radu EuroFishHub sajta (objava takmičenja u Srbiji je 100% besplatna).';
      openPremiumModal(reason, 'donation');
      return { ok: true };
    }

    const res = await handleStartPolarCheckout({
      planId: 'eu_donation',
      countryCode: cc,
      competitionId: params.competitionId,
      quantity: 1,
    });
    if (res.ok && user) {
      try {
        const donId = `don_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
        await setDoc(doc(db, 'donations', donId), {
          ownerId: user.uid,
          donorName: (myUserProfile?.displayName || user.displayName || user.email || 'Korisnik').slice(0, 80),
          donorEmail: (user.email || '').slice(0, 128),
          countryCode: cc.slice(0, 8),
          amountEur: 0,
          currency: 'EUR',
          ...(params.competitionId ? { competitionId: params.competitionId.slice(0, 128) } : {}),
          ...(params.competitionTitle ? { competitionTitle: params.competitionTitle.slice(0, 120) } : {}),
          status: 'pending',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch {
        // Non-blocking
      }
    } else if (!res.ok) {
      const fallbackReason = params.competitionTitle
        ? `Dobrovoljna podrška sajtu nakon besplatne objave takmičenja „${params.competitionTitle}“.`
        : 'Dobrovoljna podrška radu EuroFishHub sajta.';
      openPremiumModal(fallbackReason, 'donation');
      return { ok: true };
    }
    return res;
  };

  // --- Admin Partner Account Approvals ("Pričaš i klikneš") ---
  const handleApprovePartnerAccount = async (uid: string) => {
    if (!isAdmin || !user) return;
    await updateDoc(doc(db, 'users', uid), {
      approvalStatus: 'active',
      updatedAt: serverTimestamp(),
    });
  };

  const handleRejectPartnerAccount = async (uid: string) => {
    if (!isAdmin || !user) return;
    const target = allUserProfiles.find((u) => u.ownerId === uid || u.id === uid);
    if (
      target?.email &&
      target.email.trim().toLowerCase() === SUPER_ADMIN_EMAIL.toLowerCase()
    ) {
      throw new Error('Glavni Admin nalog ne može biti zabranjen.');
    }
    await updateDoc(doc(db, 'users', uid), {
      approvalStatus: 'rejected',
      updatedAt: serverTimestamp(),
    });
  };

  // Direct Admin VIP / Premium tier assignment without generating access codes
  const handleSetMemberTierStatus = async (
    uid: string,
    tier: 'vip' | 'premium_1y' | 'standard'
  ) => {
    if (!isAdmin || !user) return;
    const target = allUserProfiles.find((u) => u.ownerId === uid || u.id === uid);
    if (
      tier === 'standard' &&
      target?.email &&
      target.email.trim().toLowerCase() === SUPER_ADMIN_EMAIL.toLowerCase()
    ) {
      throw new Error('Glavni Admin nalog ne može biti spušten na osnovni status.');
    }
    if (tier === 'vip') {
      await updateDoc(doc(db, 'users', uid), {
        premiumPermanent: true,
        premiumSource: 'admin_direct',
        updatedAt: serverTimestamp(),
      });
    } else if (tier === 'premium_1y') {
      await updateDoc(doc(db, 'users', uid), {
        premiumPermanent: false,
        premiumUntil: Timestamp.fromMillis(Date.now() + 365 * 24 * 60 * 60 * 1000),
        premiumSource: 'admin_direct',
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'users', uid), {
        premiumPermanent: false,
        premiumUntil: deleteField(),
        premiumSource: deleteField(),
        updatedAt: serverTimestamp(),
      });
    }
  };

  // Direct Admin member deletion from Firestore (Primary Admin permanently protected)
  const handleAdminDeleteMember = async (uid: string) => {
    if (!isAdmin || !user) return;
    const target = allUserProfiles.find((u) => u.ownerId === uid || u.id === uid);
    if (
      target?.email &&
      target.email.trim().toLowerCase() === SUPER_ADMIN_EMAIL.toLowerCase()
    ) {
      throw new Error('Glavni Admin nalog ne može biti obrisan.');
    }
    try {
      await deleteDoc(doc(db, 'users', uid, 'private', 'contact'));
    } catch {
      // private doc may not exist
    }
    try {
      await deleteDoc(doc(db, 'water_presence', uid));
    } catch {
      // presence doc may not exist
    }
    await deleteDoc(doc(db, 'users', uid));
  };

  const appendAiAgentAuditLog = async (
    action: string,
    summary: string,
    status: 'executed' | 'rejected' | 'failed',
    mode: 'confirm' | 'auto'
  ) => {
    if (!isAdmin || !user) return;
    try {
      const logId = makeSafeId('aiag');
      await setDoc(doc(db, 'ai_agent_audit_logs', logId), {
        action: action.slice(0, 80),
        summary: summary.slice(0, 300),
        status,
        mode,
        actorEmail: (user.email || SUPER_ADMIN_EMAIL).slice(0, 128),
        createdAt: serverTimestamp(),
      });
    } catch {
      // non-blocking
    }
  };

  const handleAssignHonoraryBadge = async (
    targetUid: string,
    badge: HonoraryBadgeTier,
    note?: string
  ) => {
    if (!isAdmin || !user) {
      throw new Error('Samo glavni administrator može dodeliti počasni bedž.');
    }
    const cleanNote = (note || '').trim().slice(0, 100);
    await updateDoc(doc(db, 'users', targetUid), {
      honoraryBadge: badge,
      honoraryBadgeNote: badge === 'none' || !cleanNote ? deleteField() : cleanNote,
      updatedAt: serverTimestamp(),
    });
  };

  const handleExecuteAdminAiAction = async (
    act: AdminAiProposedAction,
    mode: 'confirm' | 'auto'
  ): Promise<{ ok: boolean; message: string }> => {
    if (!isAdmin || !user) {
      return { ok: false, message: 'Samo glavni administrator može izvršiti komandu.' };
    }
    const summary = `${act.type} → ${act.targetLabel || act.value || 'global'} (${act.reason || 'Admin komanda'})`;
    try {
      switch (act.type) {
        case 'set_member_tier': {
          if (!act.targetId) throw new Error('Nedostaje ID korisnika.');
          const tier =
            act.value === 'vip' || act.value === 'premium_1y' || act.value === 'standard'
              ? act.value
              : 'vip';
          await handleSetMemberTierStatus(act.targetId, tier);
          const msg =
            tier === 'vip'
              ? `Dodeljen Trajni VIP: ${act.targetLabel}`
              : tier === 'premium_1y'
                ? `Dodeljen Godišnji Premium (+1 god): ${act.targetLabel}`
                : `Vraćen na Osnovni status: ${act.targetLabel}`;
          await appendAiAgentAuditLog(act.type, msg, 'executed', mode);
          return { ok: true, message: msg };
        }
        case 'set_honorary_badge': {
          if (!act.targetId) throw new Error('Nedostaje ID korisnika.');
          const badge: HonoraryBadgeTier =
            act.value === 'vip_patron' ||
            act.value === 'sponsor' ||
            act.value === 'site_friend' ||
            act.value === 'none'
              ? act.value
              : 'site_friend';
          await handleAssignHonoraryBadge(act.targetId, badge, act.reason);
          const lbl =
            badge === 'vip_patron'
              ? 'VIP Pokrovitelj'
              : badge === 'sponsor'
                ? 'Zvanični Sponzor'
                : badge === 'site_friend'
                  ? 'Prijatelj sajta'
                  : 'Uklonjen bedž';
          const msg = `Počasni bedž (${lbl}): ${act.targetLabel}`;
          await appendAiAgentAuditLog(act.type, msg, 'executed', mode);
          return { ok: true, message: msg };
        }
        case 'approve_member':
          if (!act.targetId) throw new Error('Nedostaje ID korisnika.');
          await handleApprovePartnerAccount(act.targetId);
          await appendAiAgentAuditLog(act.type, `Odobren nalog: ${act.targetLabel}`, 'executed', mode);
          return { ok: true, message: `Nalog odobren: ${act.targetLabel}` };
        case 'reject_member':
          if (!act.targetId) throw new Error('Nedostaje ID korisnika.');
          await handleRejectPartnerAccount(act.targetId);
          await appendAiAgentAuditLog(act.type, `Odbijen nalog: ${act.targetLabel}`, 'executed', mode);
          return { ok: true, message: `Nalog odbijen: ${act.targetLabel}` };
        case 'ban_member':
          if (!act.targetId) throw new Error('Nedostaje ID korisnika.');
          await handleRejectPartnerAccount(act.targetId);
          await appendAiAgentAuditLog(act.type, `Zabranjen pristup: ${act.targetLabel}`, 'executed', mode);
          return { ok: true, message: `Zabranjen pristup: ${act.targetLabel}` };
        case 'unban_member':
          if (!act.targetId) throw new Error('Nedostaje ID korisnika.');
          await handleApprovePartnerAccount(act.targetId);
          await appendAiAgentAuditLog(act.type, `Uklonjena zabrana: ${act.targetLabel}`, 'executed', mode);
          return { ok: true, message: `Zabrana uklonjena: ${act.targetLabel}` };
        case 'delete_member':
          if (!act.targetId) throw new Error('Nedostaje ID korisnika.');
          await handleAdminDeleteMember(act.targetId);
          await appendAiAgentAuditLog(act.type, `Obrisan član: ${act.targetLabel}`, 'executed', mode);
          return { ok: true, message: `Član obrisan: ${act.targetLabel}` };
        case 'approve_warden':
          if (!act.targetId) throw new Error('Nedostaje ID ribočuvara.');
          await handleModerateWardenProfile(act.targetId, 'approved');
          await appendAiAgentAuditLog(act.type, `Odobren ribočuvar: ${act.targetLabel}`, 'executed', mode);
          return { ok: true, message: `Ribočuvar odobren: ${act.targetLabel}` };
        case 'reject_warden':
          if (!act.targetId) throw new Error('Nedostaje ID ribočuvara.');
          await handleModerateWardenProfile(act.targetId, 'rejected');
          await appendAiAgentAuditLog(act.type, `Odbijen ribočuvar: ${act.targetLabel}`, 'executed', mode);
          return { ok: true, message: `Ribočuvar odbijen: ${act.targetLabel}` };
        case 'approve_commercial_water':
          if (!act.targetId) throw new Error('Nedostaje ID komercijalne vode.');
          await updateDoc(doc(db, 'commercial_waters', act.targetId), {
            isActive: true,
            updatedAt: serverTimestamp(),
          });
          await appendAiAgentAuditLog(act.type, `Odobrena komercijalna voda: ${act.targetLabel}`, 'executed', mode);
          return { ok: true, message: `Komercijalna voda aktivirana: ${act.targetLabel}` };
        case 'reject_commercial_water':
          if (!act.targetId) throw new Error('Nedostaje ID komercijalne vode.');
          await updateDoc(doc(db, 'commercial_waters', act.targetId), {
            isActive: false,
            updatedAt: serverTimestamp(),
          });
          await appendAiAgentAuditLog(act.type, `Deaktivirana komercijalna voda: ${act.targetLabel}`, 'executed', mode);
          return { ok: true, message: `Komercijalna voda deaktivirana: ${act.targetLabel}` };
        case 'approve_youtuber': {
          if (!act.targetId) throw new Error('Nedostaje ID YouTubera.');
          const ytProf = adminYoutuberProfiles.find((p) => p.ownerId === act.targetId);
          if (!ytProf) throw new Error('YouTuber profil nije pronađen.');
          await handleApproveYoutuber(ytProf, 365);
          await appendAiAgentAuditLog(act.type, `Odobren YouTuber: ${act.targetLabel}`, 'executed', mode);
          return { ok: true, message: `YouTuber odobren (365 dana): ${act.targetLabel}` };
        }
        case 'reject_youtuber': {
          if (!act.targetId) throw new Error('Nedostaje ID YouTubera.');
          const ytProf = adminYoutuberProfiles.find((p) => p.ownerId === act.targetId);
          if (!ytProf) throw new Error('YouTuber profil nije pronađen.');
          await handleRejectYoutuber(ytProf, act.reason || 'Odbijeno putem AI Agenta');
          await appendAiAgentAuditLog(act.type, `Odbijen YouTuber: ${act.targetLabel}`, 'executed', mode);
          return { ok: true, message: `YouTuber odbijen: ${act.targetLabel}` };
        }
        case 'approve_classified':
          if (!act.targetId) throw new Error('Nedostaje ID oglasa.');
          await handleModerateClassified(act.targetId, 'approved');
          await appendAiAgentAuditLog(act.type, `Odobren mali oglas: ${act.targetLabel}`, 'executed', mode);
          return { ok: true, message: `Mali oglas odobren: ${act.targetLabel}` };
        case 'reject_classified':
          if (!act.targetId) throw new Error('Nedostaje ID oglasa.');
          await handleModerateClassified(act.targetId, 'rejected');
          await appendAiAgentAuditLog(act.type, `Odbijen mali oglas: ${act.targetLabel}`, 'executed', mode);
          return { ok: true, message: `Mali oglas odbijen: ${act.targetLabel}` };
        case 'approve_association':
          if (!act.targetId) throw new Error('Nedostaje ID udruženja.');
          await handleModerateAssociation(act.targetId, 'approved');
          await appendAiAgentAuditLog(act.type, `Odobreno udruženje: ${act.targetLabel}`, 'executed', mode);
          return { ok: true, message: `Udruženje odobreno: ${act.targetLabel}` };
        case 'reject_association':
          if (!act.targetId) throw new Error('Nedostaje ID udruženja.');
          await handleModerateAssociation(act.targetId, 'rejected');
          await appendAiAgentAuditLog(act.type, `Odbijeno udruženje: ${act.targetLabel}`, 'executed', mode);
          return { ok: true, message: `Udruženje odbijeno: ${act.targetLabel}` };
        case 'approve_federation':
          if (!act.targetId) throw new Error('Nedostaje ID saveza.');
          await handleModerateNationalFederation(act.targetId, 'approved');
          await appendAiAgentAuditLog(act.type, `Odobren savez: ${act.targetLabel}`, 'executed', mode);
          return { ok: true, message: `Savez odobren: ${act.targetLabel}` };
        case 'reject_federation':
          if (!act.targetId) throw new Error('Nedostaje ID saveza.');
          await handleModerateNationalFederation(act.targetId, 'rejected');
          await appendAiAgentAuditLog(act.type, `Odbijen savez: ${act.targetLabel}`, 'executed', mode);
          return { ok: true, message: `Savez odbijen: ${act.targetLabel}` };
        case 'approve_commercial_org':
          if (!act.targetId) throw new Error('Nedostaje ID organizatora.');
          await handleModerateCommercialOrganizer(act.targetId, 'approved');
          await appendAiAgentAuditLog(act.type, `Odobren komerc. organizator: ${act.targetLabel}`, 'executed', mode);
          return { ok: true, message: `Komercijalni organizator odobren: ${act.targetLabel}` };
        case 'reject_commercial_org':
          if (!act.targetId) throw new Error('Nedostaje ID organizatora.');
          await handleModerateCommercialOrganizer(act.targetId, 'rejected');
          await appendAiAgentAuditLog(act.type, `Odbijen komerc. organizator: ${act.targetLabel}`, 'executed', mode);
          return { ok: true, message: `Komercijalni organizator odbijen: ${act.targetLabel}` };
        case 'approve_competition':
          if (!act.targetId) throw new Error('Nedostaje ID takmičenja.');
          await handleModerateCompetition(act.targetId, 'approved');
          await appendAiAgentAuditLog(act.type, `Odobreno takmičenje: ${act.targetLabel}`, 'executed', mode);
          return { ok: true, message: `Takmičenje odobreno: ${act.targetLabel}` };
        case 'reject_competition':
          if (!act.targetId) throw new Error('Nedostaje ID takmičenja.');
          await handleModerateCompetition(act.targetId, 'rejected');
          await appendAiAgentAuditLog(act.type, `Odbijeno takmičenje: ${act.targetLabel}`, 'executed', mode);
          return { ok: true, message: `Takmičenje odbijeno: ${act.targetLabel}` };
        case 'approve_shop':
          if (!act.targetId) throw new Error('Nedostaje ID radnje.');
          await handleModerateShopAd(act.targetId, 'approved', 365);
          await appendAiAgentAuditLog(act.type, `Odobrena radnja/sponzor: ${act.targetLabel}`, 'executed', mode);
          return { ok: true, message: `Radnja/sponzor odobrena: ${act.targetLabel}` };
        case 'reject_shop':
          if (!act.targetId) throw new Error('Nedostaje ID radnje.');
          await handleModerateShopAd(act.targetId, 'rejected', 0);
          await appendAiAgentAuditLog(act.type, `Odbijena radnja/sponzor: ${act.targetLabel}`, 'executed', mode);
          return { ok: true, message: `Radnja/sponzor odbijena: ${act.targetLabel}` };
        case 'approve_camera':
          if (!act.targetId) throw new Error('Nedostaje ID kamere.');
          await handleModerateWaterCamera(act.targetId, 'approved');
          await appendAiAgentAuditLog(act.type, `Odobrena javna kamera: ${act.targetLabel}`, 'executed', mode);
          return { ok: true, message: `Javna kamera odobrena: ${act.targetLabel}` };
        case 'reject_camera':
          if (!act.targetId) throw new Error('Nedostaje ID kamere.');
          await handleModerateWaterCamera(act.targetId, 'rejected');
          await appendAiAgentAuditLog(act.type, `Odbijena javna kamera: ${act.targetLabel}`, 'executed', mode);
          return { ok: true, message: `Javna kamera odbijena: ${act.targetLabel}` };
        case 'set_maintenance_banner':
          await handleUpdateAppSettings({ maintenanceBanner: act.value.trim().slice(0, 240) });
          await appendAiAgentAuditLog(
            act.type,
            act.value ? `Postavljen baner: ${act.value.slice(0, 120)}` : 'Uklonjen baner obaveštenja',
            'executed',
            mode
          );
          return {
            ok: true,
            message: act.value ? 'Baner obaveštenja je postavljen.' : 'Baner obaveštenja je uklonjen.',
          };
        case 'set_app_tier_mode': {
          const nextMode: AppTierMode = act.value === 'premium' ? 'premium' : 'demo';
          await handleUpdateAppSettings({ appTierMode: nextMode });
          await appendAiAgentAuditLog(act.type, `Promenjen režim sajta u ${nextMode.toUpperCase()}`, 'executed', mode);
          return { ok: true, message: `Režim sajta prebačen na ${nextMode.toUpperCase()}.` };
        }
        case 'set_auto_signup_prompt': {
          const on = act.value !== 'false';
          await handleUpdateAppSettings({ autoPromptSignupOnFirstVisit: on });
          await appendAiAgentAuditLog(
            act.type,
            `Prvo otvaranje „Napravi nalog“: ${on ? 'UKLJUČENO' : 'ISKLJUČENO'}`,
            'executed',
            mode
          );
          return {
            ok: true,
            message: `Automatsko iskakanje registracije: ${on ? 'UKLJUČENO' : 'ISKLJUČENO'}.`,
          };
        }
        case 'save_standing_orders':
          await handleUpdateAppSettings({ aiAgentStandingOrders: act.value.trim().slice(0, 2000) });
          await appendAiAgentAuditLog(act.type, 'Sačuvane nove opšte/VIP trajne naredbe AI Agenta.', 'executed', mode);
          return { ok: true, message: 'Opšte/VIP trajne naredbe su sačuvane.' };
        case 'save_patron_orders':
          await handleUpdateAppSettings({ aiAgentPatronOrders: act.value.trim().slice(0, 2000) });
          await appendAiAgentAuditLog(act.type, 'Sačuvana pravila za Sponzore, Prijatelje i VIP Pokrovitelje.', 'executed', mode);
          return { ok: true, message: 'Pravila za Sponzore, Prijatelje sajta i VIP Pokrovitelje su sačuvana.' };
        case 'save_focus_orders':
          await handleUpdateAppSettings({ aiAgentFocusOrders: act.value.trim().slice(0, 2000) });
          await appendAiAgentAuditLog(act.type, 'Sačuvane pisane naredbe „Obrati pažnju na...“.', 'executed', mode);
          return { ok: true, message: 'Pisane naredbe „Obrati pažnju na...“ su sačuvane.' };
        case 'set_patron_welcome': {
          const welcomeText = (act.targetLabel || '').trim().slice(0, 220);
          const welcomeSlogan = welcomeText ? (act.value || '').trim().slice(0, 160) : '';
          const rawUrl = (act.reason || '').trim();
          const welcomeUrl = welcomeText && /^https?:\/\//i.test(rawUrl) ? rawUrl.slice(0, 300) : '';
          await handleUpdateAppSettings({
            patronWelcomeText: welcomeText,
            patronWelcomeSlogan: welcomeSlogan,
            patronWelcomeUrl: welcomeUrl,
          });
          await appendAiAgentAuditLog(
            act.type,
            welcomeText
              ? `Objavljena traka generalnog pokrovitelja: „${welcomeText}“`
              : 'Uklonjena traka generalnog pokrovitelja',
            'executed',
            mode
          );
          return {
            ok: true,
            message: welcomeText
              ? 'Traka dobrodošlice generalnog pokrovitelja je objavljena na vrhu sajta.'
              : 'Traka generalnog pokrovitelja je uklonjena.',
          };
        }
        case 'set_site_slogan': {
          const slogan = (act.value || '').trim().slice(0, 140);
          await handleUpdateAppSettings({ siteCustomSlogan: slogan });
          await appendAiAgentAuditLog(
            act.type,
            slogan ? `Postavljen slogan sajta: „${slogan}“` : 'Uklonjen slogan sajta',
            'executed',
            mode
          );
          return {
            ok: true,
            message: slogan ? `Slogan sajta je ažuriran: „${slogan}“.` : 'Prilagođeni slogan sajta je uklonjen.',
          };
        }
        case 'generate_site_logo': {
          const logoUrl =
            act.previewDataUrl && act.previewDataUrl.startsWith('data:image/')
              ? act.previewDataUrl
              : act.value.startsWith('data:image/')
                ? act.value
                : '';
          if (!logoUrl) {
            throw new Error('Pregled AI logotipa još nije spreman — klikni „Regeneriši dizajn“ pa potvrdi.');
          }
          await handleUpdateAppSettings({ siteCustomLogoDataUrl: logoUrl.slice(0, 380000) });
          await appendAiAgentAuditLog(
            act.type,
            `Objavljen novi AI logo sajta (${act.targetLabel || 'EuroFishHub'})`,
            'executed',
            mode
          );
          return { ok: true, message: 'Novi AI logo sajta je objavljen u zaglavlju!' };
        }
        case 'create_sponsor_banner': {
          const parsed = parseSponsorBannerActionValue(act.value);
          const brandName = (act.targetLabel || 'EuroFishHub Promo').trim().slice(0, 80);
          const imageUrl =
            act.previewDataUrl && act.previewDataUrl.startsWith('data:image/')
              ? act.previewDataUrl
              : undefined;
          await handleSaveSponsorBanner({
            brandName,
            title: parsed.title,
            subtitle: parsed.subtitle,
            targetUrl: parsed.targetUrl || undefined,
            imageUrl,
            slotType: 'brand_banner',
            placement: parsed.placement,
            countryTag: parsed.countryTag,
            isActive: true,
          });
          await appendAiAgentAuditLog(
            act.type,
            `Objavljen baner: ${brandName} — ${parsed.title} (${parsed.placement})`,
            'executed',
            mode
          );
          return { ok: true, message: `Baner „${brandName}“ je uspešno objavljen na sajtu.` };
        }
        case 'remove_sponsor_banner': {
          if (!act.targetId) throw new Error('Nedostaje ID banera za brisanje.');
          await handleDeleteSponsorBanner(act.targetId);
          await appendAiAgentAuditLog(
            act.type,
            `Uklonjen baner: ${act.targetLabel || act.targetId}`,
            'executed',
            mode
          );
          return { ok: true, message: `Baner „${act.targetLabel || act.targetId}“ je uklonjen.` };
        }
        default:
          throw new Error(`Nepoznata komanda: ${act.type}`);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Greška pri izvršavanju komande.';
      await appendAiAgentAuditLog(act.type, `${summary} — Greška: ${msg}`, 'failed', mode);
      return { ok: false, message: msg };
    }
  };

  const handleRejectAdminAiAction = async (act: AdminAiProposedAction) => {
    await appendAiAgentAuditLog(
      act.type,
      `Otkazano: ${act.targetLabel || act.value || act.type}`,
      'rejected',
      'confirm'
    );
  };

  // --- Complete YouTuber System (Application, Locked URL Studio, Reports, Admin+Agent Moderation & Audit Log) ---
  const appendYoutuberAuditLog = async (payload: {
    action: YoutuberAuditLogEntry['action'];
    targetUid: string;
    channelName: string;
    countryCode: string;
    reason?: string;
    durationDays?: number;
  }) => {
    if (!user) return;
    try {
      const id = makeSafeId('ytlog');
      const logDoc: Record<string, unknown> = {
        actorUid: user.uid,
        actorEmail: (user.email || user.uid).trim().toLowerCase().slice(0, 128),
        actorRole: isAdmin ? 'admin' : 'agent',
        action: payload.action,
        targetUid: payload.targetUid.slice(0, 128),
        channelName: (payload.channelName || 'YouTube').slice(0, 100),
        countryCode: (payload.countryCode || 'RS').slice(0, 8),
        createdAt: serverTimestamp(),
      };
      if (payload.reason?.trim()) {
        logDoc.reason = payload.reason.trim().slice(0, 300);
      }
      if (typeof payload.durationDays === 'number' && Number.isFinite(payload.durationDays)) {
        logDoc.durationDays = Math.max(0, Math.min(36500, Math.round(payload.durationDays)));
      }
      await setDoc(doc(db, 'youtuber_audit_logs', id), logDoc);
    } catch {
      // Non-blocking audit fallback
    }
  };

  const handleApplyAsYoutuber = async (payload: {
    channelName: string;
    channelUrl: string;
    shortDescription: string;
    phone: string;
    countryCode: string;
    rulesAccepted: boolean;
  }): Promise<string> => {
    if (!user) throw new Error('Prijavi se da pošalješ prijavu za YouTuber status.');
    if (!payload.rulesAccepted) {
      throw new Error('Moraš prihvatiti pravila za YouTuber nalog pre slanja prijave.');
    }
    const normalizedChannelUrl = normalizeYoutubeChannelUrl(payload.channelUrl).slice(0, 300);
    if (!isValidYoutubeChannelUrl(normalizedChannelUrl)) {
      throw new Error('Link mora biti isključivo sa zvaničnog domena youtube.com ili youtu.be.');
    }
    const cleanPhone = payload.phone.trim().slice(0, 40);
    if (cleanPhone.length < 6) {
      throw new Error('Unesi ispravan Viber/WhatsApp kontakt telefon.');
    }
    const cleanName = payload.channelName.trim().slice(0, 100);
    const cleanDesc = (payload.shortDescription || '').trim().slice(0, 140);
    const country = (payload.countryCode || activeAdCountryCode || 'RS').toUpperCase().slice(0, 8);
    const cleanDisplayName = (myUserProfile?.displayName || user.displayName || 'Ribolovac').slice(0, 80);

    // 1. Store phone STRICTLY in isolated private collection (owner + Admin ONLY)
    // Preserve immutable createdAt/ownerId if contact doc already exists
    const contactRef = doc(db, 'user_private_contacts', user.uid);
    const existingContactSnap = await getDoc(contactRef).catch(() => null);
    if (existingContactSnap?.exists()) {
      await updateDoc(contactRef, {
        phone: cleanPhone,
        contactChannel: 'viber_whatsapp',
        email: (user.email || '').trim().toLowerCase().slice(0, 128),
        accountRole: 'youtuber',
        organizationName: cleanName,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(contactRef, {
        ownerId: user.uid,
        phone: cleanPhone,
        contactChannel: 'viber_whatsapp',
        email: (user.email || '').trim().toLowerCase().slice(0, 128),
        accountRole: 'youtuber',
        organizationName: cleanName,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    // 2. Create or update pending public-safe YouTuber profile (ZERO phone data stored here!)
    // When re-applying after rejection, update ONLY owner-allowed keys (never touch createdAt/warningsCount)
    const ytRef = doc(db, 'youtuber_profiles', user.uid);
    const existingYtSnap = await getDoc(ytRef).catch(() => null);
    if (existingYtSnap?.exists()) {
      await updateDoc(ytRef, {
        displayName: cleanDisplayName,
        channelName: cleanName,
        channelUrl: normalizedChannelUrl,
        shortDescription: cleanDesc,
        countryCode: country,
        status: 'pending',
        rulesAccepted: true,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ytRef, {
        ownerId: user.uid,
        displayName: cleanDisplayName,
        channelName: cleanName,
        channelUrl: normalizedChannelUrl,
        shortDescription: cleanDesc,
        countryCode: country,
        status: 'pending',
        warningsCount: 0,
        rulesAccepted: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    // 3. Notify Admin automatically via backend email route
    void notifyAdminAboutApplication({
      applicantName: cleanDisplayName,
      applicantEmail: user.email || '',
      role: 'youtuber',
      organizationName: cleanName,
      phone: cleanPhone,
      youtubeUrl: normalizedChannelUrl,
      countryCode: country,
    });
    return 'Prijava za YouTuber status je poslata Adminu na pregled. Nakon odobrenja otvara ti se panel YouTuber.';
  };

  const handleUpdateYoutuberCard = async (patch: {
    channelName: string;
    shortDescription: string;
    countryCode: string;
    logoDataUrl?: string;
  }) => {
    if (!user || !myYoutuberProfile || myYoutuberProfile.status !== 'active') return;
    const updatePayload: Record<string, unknown> = {
      channelName: patch.channelName.trim().slice(0, 100),
      shortDescription: patch.shortDescription.trim().slice(0, 140),
      countryCode: (patch.countryCode || 'RS').toUpperCase().slice(0, 8),
      updatedAt: serverTimestamp(),
    };
    if (patch.logoDataUrl && patch.logoDataUrl.length <= 250000) {
      updatePayload.logoDataUrl = patch.logoDataUrl;
    }
    await updateDoc(doc(db, 'youtuber_profiles', user.uid), updatePayload);
  };

  const handleRequestYoutuberUrlChange = async (newUrl: string) => {
    if (!user || !myYoutuberProfile || myYoutuberProfile.status !== 'active') return;
    const normalizedUrl = normalizeYoutubeChannelUrl(newUrl).slice(0, 300);
    if (!isValidYoutubeChannelUrl(normalizedUrl)) {
      throw new Error('Link mora biti isključivo sa zvaničnog domena youtube.com ili youtu.be.');
    }
    await updateDoc(doc(db, 'youtuber_profiles', user.uid), {
      pendingChannelUrl: normalizedUrl,
      updatedAt: serverTimestamp(),
    });
  };

  const handleReportYoutuber = async (yt: YoutuberProfile, reason: string) => {
    if (!user) throw new Error('Prijavi se da prijaviš kanal.');
    const id = makeSafeId('ytrep');
    await setDoc(doc(db, 'youtuber_reports', id), {
      youtuberUid: yt.ownerId,
      channelName: yt.channelName.slice(0, 100),
      countryCode: (yt.countryCode || 'RS').toUpperCase().slice(0, 8),
      reporterUid: user.uid,
      reporterName: (myUserProfile?.displayName || user.displayName || 'Ribolovac').slice(0, 80),
      reason: reason.trim().slice(0, 300),
      status: 'open',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  };

  const handleApproveYoutuber = async (profile: YoutuberProfile, durationDays: number) => {
    if (!isAdmin || !user) return;
    const uid = profile.ownerId;
    const expiresTs = Timestamp.fromMillis(Date.now() + durationDays * 24 * 60 * 60 * 1000);
    const batch = writeBatch(db);
    batch.update(doc(db, 'youtuber_profiles', uid), {
      status: 'active',
      expiresAt: expiresTs,
      approvedBy: (user.email || user.uid).slice(0, 128),
      approvedAt: serverTimestamp(),
      archivedAt: deleteField(),
      archiveExpiresAt: deleteField(),
      archivedBy: deleteField(),
      archivedByRole: deleteField(),
      archiveReason: deleteField(),
      updatedAt: serverTimestamp(),
    });
    const userRef = doc(db, 'users', uid);
    const userSnap = await getDoc(userRef);
    const userPatch: Record<string, unknown> = {
      ownerId: uid,
      accountRole: 'youtuber',
      approvalStatus: 'active',
      updatedAt: serverTimestamp(),
    };
    if (!userSnap.exists()) userPatch.createdAt = serverTimestamp();
    batch.set(userRef, userPatch, { merge: true });
    await batch.commit();
    await appendYoutuberAuditLog({
      action: 'approved',
      targetUid: uid,
      channelName: profile.channelName,
      countryCode: profile.countryCode,
      reason: `Odobreno na ${durationDays} dana`,
      durationDays,
    });
  };

  const handleRejectYoutuber = async (profile: YoutuberProfile, reason?: string) => {
    if (!isAdmin || !user) return;
    const uid = profile.ownerId;
    await updateDoc(doc(db, 'youtuber_profiles', uid), {
      status: 'rejected',
      updatedAt: serverTimestamp(),
    });
    await appendYoutuberAuditLog({
      action: 'rejected',
      targetUid: uid,
      channelName: profile.channelName,
      countryCode: profile.countryCode,
      reason: reason || 'Prijava odbijena',
    });
  };

  const handleApproveYoutuberUrlChange = async (profile: YoutuberProfile) => {
    if (!isAdmin || !user) return;
    const uid = profile.ownerId;
    if (!profile.pendingChannelUrl || !isValidYoutubeChannelUrl(profile.pendingChannelUrl)) return;
    await updateDoc(doc(db, 'youtuber_profiles', uid), {
      channelUrl: profile.pendingChannelUrl,
      pendingChannelUrl: deleteField(),
      updatedAt: serverTimestamp(),
    });
    await appendYoutuberAuditLog({
      action: 'url_change_approved',
      targetUid: uid,
      channelName: profile.channelName,
      countryCode: profile.countryCode,
      reason: `Novi URL: ${profile.pendingChannelUrl}`,
    });
  };

  const handleRejectYoutuberUrlChange = async (profile: YoutuberProfile) => {
    if (!isAdmin || !user) return;
    const uid = profile.ownerId;
    await updateDoc(doc(db, 'youtuber_profiles', uid), {
      pendingChannelUrl: deleteField(),
      updatedAt: serverTimestamp(),
    });
    await appendYoutuberAuditLog({
      action: 'url_change_rejected',
      targetUid: uid,
      channelName: profile.channelName,
      countryCode: profile.countryCode,
      reason: 'Odbijena promena URL linka',
    });
  };

  const handleWarnYoutuber = async (profile: YoutuberProfile, reason: string) => {
    if (!canModeratePanel || !user) return;
    const uid = profile.ownerId;
    const nextCount = (profile.warningsCount || 0) + 1;
    const cleanReason = reason.trim().slice(0, 240);
    const actor = (user.email || user.uid).slice(0, 128);
    const batch = writeBatch(db);
    batch.update(doc(db, 'youtuber_profiles', uid), {
      warningsCount: nextCount,
      lastWarningReason: cleanReason,
      lastWarningBy: actor,
      lastWarningAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    const userRef = doc(db, 'users', uid);
    const userSnap = await getDoc(userRef);
    const userPatch: Record<string, unknown> = {
      ownerId: uid,
      youtuberWarningsCount: nextCount,
      lastWarningReason: cleanReason,
      lastWarningAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (!userSnap.exists()) userPatch.createdAt = serverTimestamp();
    batch.set(userRef, userPatch, { merge: true });
    await batch.commit();
    await appendYoutuberAuditLog({
      action: 'warning',
      targetUid: uid,
      channelName: profile.channelName,
      countryCode: profile.countryCode,
      reason: cleanReason,
    });
  };

  const handleDisableYoutuber = async (profile: YoutuberProfile, reason: string) => {
    if (!canModeratePanel || !user) return;
    const uid = profile.ownerId;
    const cleanReason = reason.trim().slice(0, 240);
    const archiveUntilTs = Timestamp.fromMillis(Date.now() + 30 * 24 * 60 * 60 * 1000);
    await updateDoc(doc(db, 'youtuber_profiles', uid), {
      status: 'archived',
      archivedAt: serverTimestamp(),
      archiveExpiresAt: archiveUntilTs,
      archivedBy: (user.email || user.uid).slice(0, 128),
      archivedByRole: isAdmin ? 'admin' : 'agent',
      archiveReason: cleanReason,
      updatedAt: serverTimestamp(),
    });
    await appendYoutuberAuditLog({
      action: 'disabled',
      targetUid: uid,
      channelName: profile.channelName,
      countryCode: profile.countryCode,
      reason: cleanReason,
    });
  };

  const handleRestoreYoutuber = async (profile: YoutuberProfile, durationDays: number) => {
    if (!isAdmin || !user) return;
    const uid = profile.ownerId;
    const expiresTs = Timestamp.fromMillis(Date.now() + durationDays * 24 * 60 * 60 * 1000);
    await updateDoc(doc(db, 'youtuber_profiles', uid), {
      status: 'active',
      expiresAt: expiresTs,
      archivedAt: deleteField(),
      archiveExpiresAt: deleteField(),
      archivedBy: deleteField(),
      archivedByRole: deleteField(),
      archiveReason: deleteField(),
      updatedAt: serverTimestamp(),
    });
    await appendYoutuberAuditLog({
      action: 'restored',
      targetUid: uid,
      channelName: profile.channelName,
      countryCode: profile.countryCode,
      reason: `Vraćen status na ${durationDays} dana`,
      durationDays,
    });
  };

  const handleDeleteYoutuberPermanently = async (profile: YoutuberProfile) => {
    if (!isAdmin || !user) return;
    const uid = profile.ownerId;
    await deleteDoc(doc(db, 'youtuber_profiles', uid));
    await appendYoutuberAuditLog({
      action: 'deleted',
      targetUid: uid,
      channelName: profile.channelName,
      countryCode: profile.countryCode,
      reason: 'Trajno obrisano od strane Admina',
    });
  };

  const handleResolveYoutuberReport = async (reportId: string, status: 'reviewed' | 'dismissed') => {
    if (!canModeratePanel || !user) return;
    await updateDoc(doc(db, 'youtuber_reports', reportId), {
      status,
      reviewedBy: (user.email || user.uid).slice(0, 128),
      updatedAt: serverTimestamp(),
    });
  };

  // Auto-redeem any pending access code stored before redirect / magic-link / email verification
  useEffect(() => {
    if (!authReady || !user || !user.email || !user.emailVerified) return;
    let pendingCode = '';
    try {
      pendingCode = (sessionStorage.getItem(PENDING_STAFF_CODE_STORAGE_KEY) || '').trim();
    } catch {
      pendingCode = '';
    }
    if (!pendingCode) return;
    void handleRedeemStaffAccessCode(pendingCode).catch(() => {
      try {
        sessionStorage.removeItem(PENDING_STAFF_CODE_STORAGE_KEY);
      } catch {
        // ignore
      }
    });
  }, [authReady, user, authVerifyTick, handleRedeemStaffAccessCode]);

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
    if (!canModeratePanel) return;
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
    if (!canModeratePanel) return;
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
    if (!canModeratePanel) return;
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
    lat?: number;
    lng?: number;
  }) => {
    const nowMs = Date.now();
    const expiresAtMs = nowMs + 24 * 60 * 60 * 1000;
    const expiresAtIso = payload.isOnWater ? new Date(expiresAtMs).toISOString() : undefined;
    if (isPresentationMode) {
      const nowIso = new Date(nowMs).toISOString();
      const entry: WaterPresenceEntry = {
        id: effectiveUid || 'demo_user',
        ownerId: effectiveUid || 'demo_user',
        displayName: effectiveDisplayName,
        isOnWater: payload.isOnWater,
        waterName: (payload.waterName || activeStation.river).trim().slice(0, 100),
        city: payload.city?.trim().slice(0, 80),
        countryCode: payload.countryCode?.trim().slice(0, 8),
        assocName: payload.assocName?.trim().slice(0, 100),
        note: payload.note?.trim().slice(0, 140),
        lat: typeof payload.lat === 'number' && Number.isFinite(payload.lat) ? payload.lat : undefined,
        lng: typeof payload.lng === 'number' && Number.isFinite(payload.lng) ? payload.lng : undefined,
        updatedAtIso: nowIso,
        expiresAtIso,
      };
      setMyWaterPresence(entry);
      try {
        if (payload.isOnWater) {
          localStorage.setItem(LOCAL_WATER_PRESENCE_KEY, JSON.stringify(entry));
        } else {
          localStorage.removeItem(LOCAL_WATER_PRESENCE_KEY);
        }
      } catch {
        // ignore
      }
      setOnlineWaterEntries((prev) => {
        const withoutMe = prev.filter((e) => e.ownerId !== entry.ownerId);
        return payload.isOnWater ? [entry, ...withoutMe] : withoutMe;
      });
      return;
    }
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
    if (payload.isOnWater) {
      docPayload.expiresAt = Timestamp.fromMillis(expiresAtMs);
    }
    if (payload.city?.trim()) docPayload.city = payload.city.trim().slice(0, 80);
    if (payload.countryCode?.trim()) docPayload.countryCode = payload.countryCode.trim().slice(0, 8);
    if (payload.assocName?.trim()) docPayload.assocName = payload.assocName.trim().slice(0, 100);
    if (payload.note?.trim()) docPayload.note = payload.note.trim().slice(0, 140);
    if (
      payload.isOnWater &&
      typeof payload.lat === 'number' &&
      Number.isFinite(payload.lat) &&
      payload.lat >= -90 &&
      payload.lat <= 90 &&
      typeof payload.lng === 'number' &&
      Number.isFinite(payload.lng) &&
      payload.lng >= -180 &&
      payload.lng <= 180
    ) {
      docPayload.lat = Number(payload.lat.toFixed(5));
      docPayload.lng = Number(payload.lng.toFixed(5));
    }
    // Automatically expires silently after 24h if the angler forgets to switch off
    try {
      await setDoc(doc(db, 'water_presence', user.uid), docPayload);
      const optimisticEntry: WaterPresenceEntry = {
        id: user.uid,
        ownerId: user.uid,
        displayName,
        isOnWater: payload.isOnWater,
        waterName: String(docPayload.waterName),
        city: docPayload.city ? String(docPayload.city) : undefined,
        countryCode: docPayload.countryCode ? String(docPayload.countryCode) : undefined,
        assocName: docPayload.assocName ? String(docPayload.assocName) : undefined,
        note: docPayload.note ? String(docPayload.note) : undefined,
        lat: typeof docPayload.lat === 'number' ? docPayload.lat : undefined,
        lng: typeof docPayload.lng === 'number' ? docPayload.lng : undefined,
        updatedAtIso: new Date(nowMs).toISOString(),
        expiresAtIso,
      };
      setMyWaterPresence(optimisticEntry);
      try {
        if (payload.isOnWater) {
          localStorage.setItem(LOCAL_WATER_PRESENCE_KEY, JSON.stringify(optimisticEntry));
        } else {
          localStorage.removeItem(LOCAL_WATER_PRESENCE_KEY);
        }
      } catch {
        // ignore
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `water_presence/${user.uid}`);
      throw error;
    }
  };

  const handleSendOnWaterMessage = async (
    recipient: { uid: string; displayName: string; waterName?: string },
    text: string
  ) => {
    const cleanText = text.trim().slice(0, 500);
    if (!cleanText) return;
    if (isPresentationMode) {
      const senderId = effectiveUid || 'demo_user';
      if (senderId === recipient.uid) return;
      const msg: OnWaterDirectMessage = {
        id: makeSafeId('owm'),
        participants: [senderId, recipient.uid],
        senderId,
        senderName: effectiveDisplayName,
        recipientId: recipient.uid,
        recipientName: recipient.displayName.slice(0, 80),
        text: cleanText,
        waterName: recipient.waterName?.slice(0, 100),
        createdAtIso: new Date().toISOString(),
      };
      setDemoOnWaterMessages((prev) => [...prev, msg]);
      return;
    }
    if (!user) {
      setIsAuthModalOpen(true);
      return;
    }
    if (recipient.uid === user.uid) return;
    const msgId = makeSafeId('owm');
    const senderName = (user.displayName || user.email?.split('@')[0] || 'Ribolovac').slice(0, 80);
    const payload: Record<string, unknown> = {
      participants: [user.uid, recipient.uid],
      senderId: user.uid,
      senderName,
      recipientId: recipient.uid,
      recipientName: (recipient.displayName || 'Ribolovac').trim().slice(0, 80),
      text: cleanText,
      createdAt: serverTimestamp(),
    };
    if (recipient.waterName?.trim()) {
      payload.waterName = recipient.waterName.trim().slice(0, 100);
    }
    try {
      await setDoc(doc(db, 'on_water_chats', msgId), payload);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `on_water_chats/${msgId}`);
      throw error;
    }
  };

  const handleDeleteOnWaterMessage = async (msgId: string) => {
    if (!msgId) return;
    if (isPresentationMode) {
      setDemoOnWaterMessages((prev) => prev.filter((m) => m.id !== msgId));
      return;
    }
    if (!user) return;
    try {
      await deleteDoc(doc(db, 'on_water_chats', msgId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `on_water_chats/${msgId}`);
      throw error;
    }
  };

  const handleClearMyOnWaterMessages = async (msgIds: string[]) => {
    const uniqueIds = Array.from(new Set(msgIds.filter(Boolean)));
    if (uniqueIds.length === 0) return;
    if (isPresentationMode) {
      const idSet = new Set(uniqueIds);
      setDemoOnWaterMessages((prev) => prev.filter((m) => !idSet.has(m.id)));
      return;
    }
    if (!user) return;
    try {
      await Promise.all(uniqueIds.map((id) => deleteDoc(doc(db, 'on_water_chats', id))));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, 'on_water_chats/batch');
      throw error;
    }
  };

  const handleSaveCompetitionPegDraw = async (
    compId: string,
    pegDraw: CompetitionPegAssignment[],
    sectors: number
  ) => {
    const cleanSectors = Math.max(1, Math.min(10, Math.round(sectors)));
    if (isPresentationMode) {
      setPresentationSandbox((prev) => ({
        ...prev,
        competitions: (prev.competitions || []).map((c) =>
          c.id === compId
            ? {
                ...c,
                pegDraw,
                pegDrawSectors: cleanSectors,
                pegDrawAtIso: new Date().toISOString(),
              }
            : c
        ),
      }));
      return;
    }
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
    if (!user || isPresentationMode) {
      setLocalLeagues((prev) => [
        {
          id: leagueId,
          ownerId: isPresentationMode ? effectiveUid || 'local' : 'local',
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
    const clampedEntries = entries.slice(0, 100);
    const isCloudLeague =
      !isPresentationMode && Boolean(user) && cloudLeagues.some((l) => l.id === leagueId);
    if (!isCloudLeague) {
      setLocalLeagues((prev) =>
        prev.map((l) => (l.id === leagueId ? { ...l, entries: clampedEntries } : l))
      );
      return;
    }
    try {
      await updateDoc(doc(db, 'competition_leagues', leagueId), {
        entries: clampedEntries,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `competition_leagues/${leagueId}`);
      throw error;
    }
  };

  const handleDeleteLeague = async (leagueId: string) => {
    const isCloudLeague =
      !isPresentationMode && Boolean(user) && cloudLeagues.some((l) => l.id === leagueId);
    if (!isCloudLeague) {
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
    region?: string;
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
    registrationCode?: string;
  }) => {
    if (isPresentationMode) {
      if (!payload.legalDeclarationAccepted) {
        throw new Error('Obavezno je prihvatiti pravnu izjavu.');
      }
      const fedId = makeSafeId('fed');
      const nowIso = new Date().toISOString();
      const demoFed: NationalFederation = {
        id: fedId,
        ownerId: effectiveUid || 'local',
        name: payload.name.trim().slice(0, 120),
        acronym: payload.acronym?.trim().slice(0, 24) || undefined,
        countryCode: payload.countryCode.trim().slice(0, 8),
        region: payload.region?.trim().slice(0, 80) || undefined,
        city: payload.city.trim().slice(0, 80),
        address: payload.address.trim().slice(0, 160),
        representativeName: payload.representativeName.trim().slice(0, 100),
        registrationNumber: payload.registrationNumber.trim().slice(0, 60),
        phone: payload.phone.trim().slice(0, 40),
        email: payload.email.trim().slice(0, 120),
        website: payload.website?.trim().slice(0, 200) || undefined,
        managedZones: payload.managedZones.trim().slice(0, 300),
        description: payload.description?.trim().slice(0, 400) || undefined,
        legalDeclarationAccepted: true,
        approvalStatus: 'approved',
        isPublicDirectory: true,
        delegateUids: [],
        delegates: [],
        createdAtIso: nowIso,
      };
      setPresentationSandbox((prev) => ({
        ...prev,
        federations: [demoFed, ...prev.federations],
      }));
      return;
    }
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
    const validatedCode = payload.registrationCode?.trim()
      ? await validateOrgRegistrationCode(payload.registrationCode, 'org_federation')
      : null;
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
      approvalStatus: isAdmin || validatedCode ? 'approved' : 'pending',
      isPublicDirectory: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (validatedCode) docPayload.registrationCodeUsed = validatedCode;
    if (payload.region?.trim()) docPayload.region = payload.region.trim().slice(0, 80);
    if (payload.acronym?.trim()) docPayload.acronym = payload.acronym.trim().slice(0, 24);
    if (payload.website?.trim()) docPayload.website = payload.website.trim().slice(0, 200);
    if (payload.description?.trim()) docPayload.description = payload.description.trim().slice(0, 400);
    try {
      const batch = writeBatch(db);
      if (validatedCode) {
        batch.update(doc(db, 'access_codes', validatedCode), {
          status: 'used',
          usedByUid: user.uid,
          usedByEmail: (user.email || '').trim().toLowerCase().slice(0, 128),
          usedTargetId: fedId,
          usedAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      batch.set(doc(db, 'national_federations', fedId), docPayload);
      await batch.commit();
      if (validatedCode) {
        setAuthNotice('Nacionalni savez / Asocijacija je odmah odobren pomoću registracionog koda!');
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `national_federations/${fedId}`);
      throw error;
    }
  };

  const handleModerateNationalFederation = async (fedId: string, status: ApprovalStatus) => {
    if (!canModeratePanel) return;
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
    if (!canModeratePanel) return;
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
    region?: string;
    city: string;
    address: string;
    registrationNumber?: string;
    phone: string;
    email: string;
    website?: string;
    description?: string;
    legalDeclarationAccepted: boolean;
    registrationCode?: string;
  }) => {
    if (isPresentationMode) {
      if (!payload.legalDeclarationAccepted) {
        throw new Error('Obavezno je prihvatiti pravnu izjavu.');
      }
      const orgId = makeSafeId('org');
      const nowIso = new Date().toISOString();
      const demoOrg: CommercialOrganizerProfile = {
        id: orgId,
        ownerId: effectiveUid || 'local',
        organizationName: payload.organizationName.trim().slice(0, 120),
        organizerKind: payload.organizerKind,
        contactPerson: payload.contactPerson.trim().slice(0, 100),
        waterName: payload.waterName.trim().slice(0, 100),
        countryCode: payload.countryCode.trim().slice(0, 8),
        region: payload.region?.trim().slice(0, 80) || undefined,
        city: payload.city.trim().slice(0, 80),
        address: payload.address.trim().slice(0, 160),
        registrationNumber: payload.registrationNumber?.trim().slice(0, 60) || undefined,
        phone: payload.phone.trim().slice(0, 40),
        email: payload.email.trim().slice(0, 120),
        website: payload.website?.trim().slice(0, 200) || undefined,
        description: payload.description?.trim().slice(0, 400) || undefined,
        legalDeclarationAccepted: true,
        approvalStatus: 'approved',
        isPublicDirectory: true,
        delegateUids: [],
        delegates: [],
        createdAtIso: nowIso,
      };
      setPresentationSandbox((prev) => ({
        ...prev,
        commercialOrgs: [demoOrg, ...prev.commercialOrgs],
      }));
      return;
    }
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
    const validatedCode = payload.registrationCode?.trim()
      ? await validateOrgRegistrationCode(payload.registrationCode, 'org_commercial')
      : null;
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
      approvalStatus: isAdmin || validatedCode ? 'approved' : 'pending',
      isPublicDirectory: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (validatedCode) docPayload.registrationCodeUsed = validatedCode;
    if (payload.region?.trim()) docPayload.region = payload.region.trim().slice(0, 80);
    if (payload.registrationNumber?.trim()) {
      docPayload.registrationNumber = payload.registrationNumber.trim().slice(0, 60);
    }
    if (payload.website?.trim()) docPayload.website = payload.website.trim().slice(0, 200);
    if (payload.description?.trim()) docPayload.description = payload.description.trim().slice(0, 400);
    try {
      const batch = writeBatch(db);
      if (validatedCode) {
        batch.update(doc(db, 'access_codes', validatedCode), {
          status: 'used',
          usedByUid: user.uid,
          usedByEmail: (user.email || '').trim().toLowerCase().slice(0, 128),
          usedTargetId: orgId,
          usedAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      batch.set(doc(db, 'commercial_organizers', orgId), docPayload);
      await batch.commit();
      if (validatedCode) {
        setAuthNotice('Komercijalni revir / Organizator je odmah odobren pomoću registracionog koda!');
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `commercial_organizers/${orgId}`);
      throw error;
    }
  };

  const handleModerateCommercialOrganizer = async (orgId: string, status: ApprovalStatus) => {
    if (!canModeratePanel) return;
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
    if (!canModeratePanel) return;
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

  // Primary-Admin-only presentation reset: wipes test entries from Firestore & localStorage
  // while keeping admin/moderator roles, staff invites, app settings, stations, and fish calendar intact.
  const handleResetTestDataForPresentation = async (options: {
    personalLogs: boolean;
    organizations: boolean;
    marketplaceAndEvents: boolean;
  }): Promise<{ deletedCount: number; failedGroups: string[] }> => {
    if (!isPrimaryAdmin) {
      throw new Error(
        lang === 'sr'
          ? 'Samo glavni administrator može očistiti testne podatke.'
          : 'Only the primary administrator can reset test data.'
      );
    }

    let deletedCount = 0;
    const failedGroups: string[] = [];

    const deleteDocsFromQuery = async (
      qRef: ReturnType<typeof query> | ReturnType<typeof collection>,
      label: string
    ) => {
      try {
        const snap = await getDocs(qRef);
        for (const d of snap.docs) {
          try {
            await deleteDoc(d.ref);
            deletedCount += 1;
          } catch {
            // Continue deleting remaining docs even if one subdoc is protected
          }
        }
      } catch {
        failedGroups.push(label);
      }
    };

    const safeDeleteDoc = async (ref: ReturnType<typeof doc>) => {
      try {
        await deleteDoc(ref);
        deletedCount += 1;
      } catch {
        // Ignore non-existent or already-deleted doc
      }
    };

    // 1. Personal test logs & local browser cache
    if (options.personalLogs) {
      if (user) {
        const userSubcols = [
          'catches',
          'licenses',
          'spots',
          'feedings',
          'gear',
          'sessions',
          'checklist',
          'expenses',
          'private_cameras',
          'warden_patrol_logs',
          'commercial_team_records',
        ];
        for (const sub of userSubcols) {
          await deleteDocsFromQuery(collection(db, 'users', user.uid, sub), `users/${sub}`);
        }
      }

      const personalKeys = [
        LOCAL_CATCHES_KEY,
        LOCAL_LICENSES_KEY,
        LOCAL_SPOTS_KEY,
        LOCAL_FEEDINGS_KEY,
        LOCAL_GEAR_KEY,
        LOCAL_SESSIONS_KEY,
        LOCAL_CHECKLIST_KEY,
        LOCAL_EXPENSES_KEY,
        LOCAL_SONAR_KEY,
        LOCAL_PRIVATE_CAMERAS_KEY,
      ];
      for (const k of personalKeys) {
        try {
          localStorage.removeItem(k);
        } catch {
          // ignore storage errors
        }
      }
      setLocalCatches([]);
      setLocalLicenses([]);
      setLocalSpots([]);
      setLocalFeedings([]);
      setLocalGear([]);
      setLocalSessions([]);
      setLocalExpenses([]);
      setLocalPrivateCameras([]);
      setSonarTerrain(null);
      setLocalChecklist(
        getLocalizedChecklistLabels(lang).map((label, idx) => ({
          id: `chk_def_${idx + 1}`,
          label,
          checked: false,
        }))
      );
    }

    // 2. Organizations, wardens, field reports, org books & org chats
    if (options.organizations) {
      if (user) {
        await deleteDocsFromQuery(
          collection(db, 'users', user.uid, 'memberships'),
          'users/memberships'
        );
        await deleteDocsFromQuery(
          collection(db, 'users', user.uid, 'warden_patrol_logs'),
          'users/warden_patrol_logs'
        );
        await deleteDocsFromQuery(
          collection(db, 'users', user.uid, 'commercial_team_records'),
          'users/commercial_team_records'
        );
      }

      // Associations + subcollections + org chats
      try {
        const assocSnap = await getDocs(
          query(collection(db, 'associations'), where('isPublicDirectory', '==', true))
        );
        for (const aDoc of assocSnap.docs) {
          const aid = aDoc.id;
          await deleteDocsFromQuery(collection(db, 'associations', aid, 'members'), `assoc/${aid}/members`);
          await deleteDocsFromQuery(collection(db, 'associations', aid, 'roster'), `assoc/${aid}/roster`);
          await safeDeleteDoc(doc(db, 'associations', aid, 'secrets', 'join'));
          await safeDeleteDoc(doc(db, 'associations', aid, 'feed', 'latest'));
          await safeDeleteDoc(doc(db, 'associations', aid, 'water_reports', 'latest'));
          await deleteDocsFromQuery(
            collection(db, 'org_chats', 'association', 'rooms', aid, 'messages'),
            `org_chats/association/${aid}`
          );
          await safeDeleteDoc(doc(db, 'org_chats', 'association', 'rooms', aid));
          await safeDeleteDoc(aDoc.ref);
        }
      } catch {
        failedGroups.push('associations');
      }

      // National federations + org chats
      try {
        const fedSnap = await getDocs(collection(db, 'national_federations'));
        for (const fDoc of fedSnap.docs) {
          await deleteDocsFromQuery(
            collection(db, 'org_chats', 'federation', 'rooms', fDoc.id, 'messages'),
            `org_chats/federation/${fDoc.id}`
          );
          await safeDeleteDoc(doc(db, 'org_chats', 'federation', 'rooms', fDoc.id));
          await safeDeleteDoc(fDoc.ref);
        }
      } catch {
        failedGroups.push('national_federations');
      }

      // Commercial organizers + org chats
      try {
        const orgSnap = await getDocs(collection(db, 'commercial_organizers'));
        for (const oDoc of orgSnap.docs) {
          await deleteDocsFromQuery(
            collection(db, 'org_chats', 'commercial', 'rooms', oDoc.id, 'messages'),
            `org_chats/commercial/${oDoc.id}`
          );
          await safeDeleteDoc(doc(db, 'org_chats', 'commercial', 'rooms', oDoc.id));
          await safeDeleteDoc(oDoc.ref);
        }
      } catch {
        failedGroups.push('commercial_organizers');
      }

      // Warden profiles (+ messages), directory & public reports
      try {
        const wpSnap = await getDocs(collection(db, 'warden_profiles'));
        for (const wpDoc of wpSnap.docs) {
          await deleteDocsFromQuery(
            collection(db, 'warden_profiles', wpDoc.id, 'messages'),
            `warden_profiles/${wpDoc.id}/messages`
          );
          await safeDeleteDoc(wpDoc.ref);
        }
      } catch {
        failedGroups.push('warden_profiles');
      }

      await deleteDocsFromQuery(collection(db, 'warden_directory'), 'warden_directory');
      await deleteDocsFromQuery(
        query(collection(db, 'warden_reports'), where('isPublic', '==', true)),
        'warden_reports'
      );
      await deleteDocsFromQuery(collection(db, 'association_invites'), 'association_invites');
      await deleteDocsFromQuery(collection(db, 'org_book_records'), 'org_book_records');
      await deleteDocsFromQuery(
        query(collection(db, 'restricted_zones'), where('isActive', '==', true)),
        'restricted_zones'
      );
      await deleteDocsFromQuery(collection(db, 'map_ramps'), 'map_ramps');
      await deleteDocsFromQuery(collection(db, 'water_cameras'), 'water_cameras');
      await deleteDocsFromQuery(collection(db, 'poaching_reports'), 'poaching_reports');
      await deleteDocsFromQuery(collection(db, 'poaching_map_pins'), 'poaching_map_pins');

      try {
        localStorage.removeItem(LOCAL_WARDENS_KEY);
      } catch {
        // ignore
      }
      setLocalWardenReports([]);
    }

    // 3. Competitions, commercial waters, leagues, classifieds, sponsors, banners, forum, SOS & presence
    if (options.marketplaceAndEvents) {
      // Competitions + subcollections
      try {
        const compSnap = await getDocs(collection(db, 'competitions'));
        for (const cDoc of compSnap.docs) {
          const cid = cDoc.id;
          await deleteDocsFromQuery(
            collection(db, 'competitions', cid, 'report_photos'),
            `competitions/${cid}/report_photos`
          );
          await deleteDocsFromQuery(
            collection(db, 'competitions', cid, 'live_updates'),
            `competitions/${cid}/live_updates`
          );
          try {
            const regSnap = await getDocs(collection(db, 'competitions', cid, 'registrations'));
            for (const rDoc of regSnap.docs) {
              await safeDeleteDoc(
                doc(db, 'competitions', cid, 'registrations', rDoc.id, 'private', 'contact')
              );
              await safeDeleteDoc(rDoc.ref);
            }
          } catch {
            // ignore registration subcollection read error
          }
          await safeDeleteDoc(cDoc.ref);
        }
      } catch {
        failedGroups.push('competitions');
      }

      await deleteDocsFromQuery(collection(db, 'competition_leagues'), 'competition_leagues');
      await deleteDocsFromQuery(collection(db, 'competition_invitations'), 'competition_invitations');
      await deleteDocsFromQuery(collection(db, 'competition_reports'), 'competition_reports');
      await deleteDocsFromQuery(collection(db, 'commercial_waters'), 'commercial_waters');

      // Classified ads + messages + reports
      try {
        const adSnap = await getDocs(collection(db, 'classified_ads'));
        for (const adDoc of adSnap.docs) {
          await deleteDocsFromQuery(
            collection(db, 'classified_ads', adDoc.id, 'messages'),
            `classified_ads/${adDoc.id}/messages`
          );
          await safeDeleteDoc(adDoc.ref);
        }
      } catch {
        failedGroups.push('classified_ads');
      }
      await deleteDocsFromQuery(collection(db, 'classified_ad_reports'), 'classified_ad_reports');

      // Tackle shops / sponsors + messages + reports + sponsor banners
      try {
        const shopSnap = await getDocs(collection(db, 'tackle_shops'));
        for (const sDoc of shopSnap.docs) {
          await deleteDocsFromQuery(
            collection(db, 'tackle_shops', sDoc.id, 'messages'),
            `tackle_shops/${sDoc.id}/messages`
          );
          await safeDeleteDoc(sDoc.ref);
        }
      } catch {
        failedGroups.push('tackle_shops');
      }
      await deleteDocsFromQuery(collection(db, 'shop_ad_reports'), 'shop_ad_reports');
      await deleteDocsFromQuery(collection(db, 'sponsor_banners'), 'sponsor_banners');

      // Forum posts + replies
      try {
        const forumSnap = await getDocs(collection(db, 'forum_posts'));
        for (const pDoc of forumSnap.docs) {
          await deleteDocsFromQuery(
            collection(db, 'forum_posts', pDoc.id, 'replies'),
            `forum_posts/${pDoc.id}/replies`
          );
          await safeDeleteDoc(pDoc.ref);
        }
      } catch {
        failedGroups.push('forum_posts');
      }

      await deleteDocsFromQuery(collection(db, 'sos_alerts'), 'sos_alerts');
      await deleteDocsFromQuery(collection(db, 'water_presence'), 'water_presence');
      await deleteDocsFromQuery(collection(db, 'ai_moderation_logs'), 'ai_moderation_logs');

      const marketKeys = [
        LOCAL_SHOPS_KEY,
        LOCAL_CLASSIFIEDS_KEY,
        LOCAL_WATERS_KEY,
        LOCAL_COMPETITIONS_KEY,
        LOCAL_REGISTRATIONS_KEY,
      ];
      for (const k of marketKeys) {
        try {
          localStorage.removeItem(k);
        } catch {
          // ignore
        }
      }
      setLocalShops([]);
      setLocalClassifieds([]);
      setLocalWaters([]);
      setLocalCompetitions([]);
      setLocalRegistrations({});
    }

    return { deletedCount, failedGroups };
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
    const { delegateUids, delegates: clean } = sanitizeDelegatesPayload(delegates);
    if (isPresentationMode) {
      setPresentationSandbox((prev) => ({
        ...prev,
        associations: prev.associations.map((a) =>
          a.id === assocId ? { ...a, delegateUids, delegates: clean } : a
        ),
      }));
      return;
    }
    if (!user) return;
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
    const { delegateUids, delegates: clean } = sanitizeDelegatesPayload(delegates);
    if (isPresentationMode) {
      setPresentationSandbox((prev) => ({
        ...prev,
        federations: prev.federations.map((f) =>
          f.id === fedId ? { ...f, delegateUids, delegates: clean } : f
        ),
      }));
      return;
    }
    if (!user) return;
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
    const { delegateUids, delegates: clean } = sanitizeDelegatesPayload(delegates);
    if (isPresentationMode) {
      setPresentationSandbox((prev) => ({
        ...prev,
        commercialOrgs: prev.commercialOrgs.map((o) =>
          o.id === orgId ? { ...o, delegateUids, delegates: clean } : o
        ),
      }));
      return;
    }
    if (!user) return;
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
    const { delegateUids, delegates: clean } = sanitizeDelegatesPayload(delegates);
    if (isPresentationMode) {
      const uid = effectiveUid;
      setPresentationSandbox((prev) => ({
        ...prev,
        wardenProfiles: (prev.wardenProfiles || []).map((wp) =>
          wp.ownerId === uid ? { ...wp, delegateUids, delegates: clean } : wp
        ),
      }));
      return;
    }
    if (!user) return;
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
    if (isPresentationMode) {
      const postId = makeSafeId('fpost');
      const nowIso = new Date().toISOString();
      const demoPost: ForumPost = {
        id: postId,
        room: payload.room,
        authorId: 'local',
        authorName: 'Demo tester',
        title: payload.title.trim().slice(0, 120),
        body: payload.body.trim().slice(0, 1200),
        countryCode: payload.countryCode?.trim().slice(0, 8),
        river: payload.riverName?.trim().slice(0, 80),
        waterCondition: payload.waterCondition?.trim().slice(0, 60),
        baitUsed: payload.baitUsed?.trim().slice(0, 100),
        photoDataUrl: payload.photoDataUrl,
        assocId: payload.assocId?.trim().slice(0, 128),
        orgName: payload.orgName?.trim().slice(0, 100),
        orgKind: payload.orgKind,
        isLocked: false,
        isActive: true,
        replyCount: 0,
        adminStatus: payload.room === 'pitanja_adminu' ? 'novo' : undefined,
        createdAtIso: nowIso,
      };
      setPresentationSandbox((prev) => ({
        ...prev,
        forumPosts: [demoPost, ...prev.forumPosts],
      }));
      return postId;
    }
    if (!user) {
      setIsAuthModalOpen(true);
      throw new Error('Prijavi se na nalog da bi objavio na forumu.');
    }
    const canWritePublic = Boolean(
      isAdmin || user.emailVerified
    );
    if (!canWritePublic) {
      throw new Error('Potvrdi email adresu ili se prijavi putem Google (Gmail) naloga.');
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
    if (isPresentationMode) {
      const wardenDocId = makeSafeId('orgw');
      const demoEntry: WardenDirectoryEntry = {
        id: wardenDocId,
        ownerId: effectiveUid || 'local',
        role: 'ribocuvar',
        fullName: payload.fullName.trim().slice(0, 80),
        serviceOrAssocName: payload.orgName.trim().slice(0, 100),
        countryCode: (payload.countryCode || activeAdCountryCode || 'RS').slice(0, 8),
        river: payload.river.trim().slice(0, 80),
        sector: payload.sector.trim().slice(0, 100),
        badgeNumber: payload.badgeNumber?.trim().slice(0, 40) || undefined,
        assocId: payload.orgType === 'association' ? payload.orgId : undefined,
        registeredByOrgId: payload.orgId,
        registeredByOrgType: payload.orgType,
        registeredByOrgName: payload.orgName.trim().slice(0, 100),
        isPublic: true,
        createdAtIso: new Date().toISOString(),
      };
      setPresentationSandbox((prev) => ({
        ...prev,
        wardenDirectory: [demoEntry, ...(prev.wardenDirectory || [])],
      }));
      return;
    }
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
    if (isPresentationMode) {
      setPresentationSandbox((prev) => ({
        ...prev,
        wardenDirectory: (prev.wardenDirectory || []).filter((w) => w.id !== wardenId),
      }));
      return;
    }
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
    const activeUid = effectiveUid || user?.uid;
    if (!activeUid) return;
    const recordId = makeSafeId('obk');
    const allowedUids = Array.from(
      new Set([...(record.allowedUids || []), activeUid].filter((v) => /^[a-zA-Z0-9_-]{1,128}$/.test(v)))
    ).slice(0, 15);
    if (isPresentationMode) {
      const nowIso = new Date().toISOString();
      const demoRecord: OrgBookRecord = {
        ...record,
        id: recordId,
        ownerId: activeUid,
        orgName: record.orgName.trim().slice(0, 100),
        title: record.title.trim().slice(0, 140),
        entryDate: record.entryDate.slice(0, 40),
        allowedUids,
        createdAtIso: nowIso,
        updatedAtIso: nowIso,
      };
      setPresentationSandbox((prev) => ({
        ...prev,
        orgBookRecords: [demoRecord, ...(prev.orgBookRecords || [])],
      }));
      return;
    }
    if (!user) return;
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
    if (isPresentationMode) {
      const nowIso = new Date().toISOString();
      setPresentationSandbox((prev) => ({
        ...prev,
        orgBookRecords: (prev.orgBookRecords || []).map((rec) =>
          rec.id === recordId ? { ...rec, ...patch, updatedAtIso: nowIso } : rec
        ),
      }));
      return;
    }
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
    if (isPresentationMode) {
      setPresentationSandbox((prev) => ({
        ...prev,
        orgBookRecords: (prev.orgBookRecords || []).filter((r) => r.id !== recordId),
      }));
      return;
    }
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
    const publisherName = (
      (isPresentationMode ? effectiveDisplayName : user?.displayName || user?.email?.split('@')[0]) ||
      'Organizator'
    ).slice(0, 80);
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

    if (isPresentationMode) {
      setPresentationSandbox((prev) => ({
        ...prev,
        competitions: (prev.competitions || []).map((item) =>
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
        ),
      }));
      return;
    }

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
    const refereeName = (
      (isPresentationMode ? effectiveDisplayName : user?.displayName || user?.email?.split('@')[0]) ||
      'Sudija'
    ).slice(0, 80);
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

    if (isPresentationMode) {
      setPresentationSandbox((prev) => ({
        ...prev,
        competitions: (prev.competitions || []).map((item) =>
          item.id === compId ? { ...item, refereeDraftReport: enrichedDraft } : item
        ),
      }));
      return;
    }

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
    if (!isPresentationMode && user && isCloudCompetitionId(compId)) {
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
      const applyPatch = (item: FishingCompetition): FishingCompetition =>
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
          : item;
      if (isPresentationMode) {
        setPresentationSandbox((prev) => ({
          ...prev,
          competitions: prev.competitions.map(applyPatch),
        }));
      }
      setLocalCompetitions((prev) => prev.map(applyPatch));
    }
  };

  const handleUpdateCompetitionReferees = async (
    compId: string,
    referees: CompetitionReferee[]
  ) => {
    const makeSudCode = () => {
      const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
      const seg = () =>
        Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
      return `SUD-${seg()}-${seg()}`;
    };
    const cleanList: CompetitionReferee[] = referees.slice(0, 6).map((r) => {
      const code = (r.refereeCode || makeSudCode()).trim().toUpperCase().slice(0, 32);
      const item: CompetitionReferee = {
        uid: r.uid.trim(),
        displayName: r.displayName.trim().slice(0, 80),
        roleLabel: (r.roleLabel || 'Glavni sudija').trim().slice(0, 40),
        assignedAtIso: r.assignedAtIso || new Date().toISOString(),
        refereeCode: code,
      };
      if (r.claimedByUid) item.claimedByUid = r.claimedByUid;
      return item;
    });
    // Only store real Firebase UIDs (never synthetic 'ref_...' placeholders) in activeRefereeUids
    // so that when a manually-entered referee later claims their SUD code, Firestore rules'
    // `incoming().activeRefereeUids.hasAll(existing().activeRefereeUids)` check always succeeds.
    const cleanUids = Array.from(
      new Set(cleanList.map((r) => r.uid).filter((u) => Boolean(u) && !u.startsWith('ref_')))
    ).slice(0, 6);

    if (!isPresentationMode && user && isCloudCompetitionId(compId)) {
      try {
        await updateDoc(doc(db, 'competitions', compId), {
          activeRefereeUids: cleanUids,
          activeReferees: cleanList,
          updatedAt: serverTimestamp(),
        });
        // Persist unique referee_codes docs so appointed referees can claim their slot with SUD code
        for (const r of cleanList) {
          if (!r.refereeCode || r.claimedByUid) continue;
          const codeRef = doc(db, 'competitions', compId, 'referee_codes', r.refereeCode);
          const existingSnap = await getDoc(codeRef).catch(() => null);
          if (!existingSnap || !existingSnap.exists()) {
            const roleKey =
              r.roleLabel?.toLowerCase().includes('sektor') ||
              r.roleLabel?.toLowerCase().includes('pomoć')
                ? 'sektorski_sudija'
                : 'glavni_sudija';
            await setDoc(codeRef, {
              compId,
              code: r.refereeCode,
              refereeName: r.displayName,
              role: roleKey,
              status: 'active',
              createdBy: user.uid,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `competitions/${compId}`);
        throw error;
      }
    } else {
      const applyPatch = (item: FishingCompetition): FishingCompetition =>
        item.id === compId
          ? { ...item, activeRefereeUids: cleanUids, activeReferees: cleanList }
          : item;
      if (isPresentationMode) {
        setPresentationSandbox((prev) => ({
          ...prev,
          competitions: prev.competitions.map(applyPatch),
        }));
      }
      setLocalCompetitions((prev) => prev.map(applyPatch));
    }
  };

  const handleClaimCompetitionRefereeCode = async (
    compId: string,
    rawCode: string
  ): Promise<string> => {
    const cleanCode = rawCode.trim().toUpperCase();
    if (!cleanCode) throw new Error('Unesi jedinstveni sudijski kod (SUD-XXXX-XXXX).');

    if (isPresentationMode) {
      const targetUid = effectiveUid || 'demo_referee';
      const comp = (presentationSandbox.competitions || []).find((c) => c.id === compId);
      const refs = comp?.activeReferees || [];
      const matchIdx = refs.findIndex((r) => (r.refereeCode || '').toUpperCase() === cleanCode);
      if (matchIdx === -1) {
        throw new Error('Sudijski kod nije pronađen na ovom takmičenju.');
      }
      const nextRefs = refs.map((r, idx) =>
        idx === matchIdx
          ? { ...r, uid: targetUid, claimedByUid: targetUid, displayName: effectiveDisplayName }
          : r
      );
      const nextUids = Array.from(new Set(nextRefs.map((r) => r.uid)));
      setPresentationSandbox((prev) => ({
        ...prev,
        competitions: prev.competitions.map((c) =>
          c.id === compId ? { ...c, activeReferees: nextRefs, activeRefereeUids: nextUids } : c
        ),
      }));
      return 'Sudijski kod je uspešno aktiviran! Sada imaš pun sudijski pristup ovom takmičenju.';
    }

    if (!user) {
      setIsAuthModalOpen(true);
      throw new Error('Prijavi se da bi aktivirao sudijski kod.');
    }

    const codeRef = doc(db, 'competitions', compId, 'referee_codes', cleanCode);
    const compRef = doc(db, 'competitions', compId);
    const [codeSnap, compSnap] = await Promise.all([getDoc(codeRef), getDoc(compRef)]);
    if (!codeSnap.exists()) {
      throw new Error('Sudijski kod ne postoji za ovo takmičenje. Proveri kod kod organizatora.');
    }
    const codeData = codeSnap.data();
    if (codeData.status !== 'active') {
      throw new Error('Ovaj sudijski kod je već iskorišćen.');
    }
    if (!compSnap.exists()) {
      throw new Error('Takmičenje nije pronađeno.');
    }
    const compData = compSnap.data();
    const existingRefs: CompetitionReferee[] = Array.isArray(compData.activeReferees)
      ? (compData.activeReferees as CompetitionReferee[])
      : [];
    const claimerName = (user.displayName || user.email?.split('@')[0] || String(codeData.refereeName || 'Sudija')).slice(0, 80);

    let matched = false;
    const nextRefs: CompetitionReferee[] = existingRefs.slice(0, 6).map((r) => {
      if ((r.refereeCode || '').toUpperCase() === cleanCode) {
        matched = true;
        return {
          ...r,
          uid: user.uid,
          claimedByUid: user.uid,
          displayName: r.displayName || claimerName,
        };
      }
      return r;
    });
    if (!matched && nextRefs.length < 6) {
      nextRefs.push({
        uid: user.uid,
        claimedByUid: user.uid,
        displayName: String(codeData.refereeName || claimerName).slice(0, 80),
        roleLabel: codeData.role === 'sektorski_sudija' ? 'Sudija sektora' : 'Glavni sudija',
        assignedAtIso: new Date().toISOString(),
        refereeCode: cleanCode,
      });
    }
    const existingUids: string[] = Array.isArray(compData.activeRefereeUids)
      ? (compData.activeRefereeUids as string[]).filter((u) => typeof u === 'string' && u.length > 0)
      : [];
    const nextUids = Array.from(new Set([...existingUids, user.uid])).slice(0, 6);

    const batch = writeBatch(db);
    batch.update(codeRef, {
      status: 'claimed',
      claimedByUid: user.uid,
      claimedByName: claimerName,
      claimedAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    batch.update(compRef, {
      activeRefereeUids: nextUids,
      activeReferees: nextRefs,
      lastClaimedRefereeCode: cleanCode,
      updatedAt: serverTimestamp(),
    });
    try {
      await batch.commit();
      return 'Sudijski kod je uspešno aktiviran! Sada možeš unositi merenja, fotografije i izveštaj.';
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `competitions/${compId}`);
      throw error;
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
      authorNameOverride?: string;
    }
  ) => {
    const visibility = payload.kind === 'internal_incident' ? 'internal' : 'public';
    const cleanTitle = payload.title?.trim().slice(0, 120);
    const cleanMessage = payload.message.trim().slice(0, 1000);
    const cleanSector = payload.sectorOrPeg?.trim().slice(0, 60);
    if (!cleanMessage) throw new Error('Poruka ne može biti prazna.');

    // Public live updates go through the AI moderator to enforce clean, factual language
    if (!isPresentationMode && visibility === 'public' && user) {
      await handleModerateTextWithAi(
        'takmicenja_diskusija',
        `${cleanTitle ? `${cleanTitle}\n` : ''}${cleanMessage}`
      );
    }

    const updateId = makeSafeId('clive');
    const authorName = (
      payload.authorNameOverride?.trim() ||
      (isPresentationMode
        ? effectiveDisplayName
        : user?.displayName || user?.email?.split('@')[0] || 'Organizator')
    ).slice(0, 80);
    const currentPublicCount = (liveUpdatesByComp[compId] || []).filter(
      (u) => u.visibility === 'public'
    ).length;

    if (!isPresentationMode && user && isCloudCompetitionId(compId)) {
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
        authorId: effectiveUid || 'local',
        authorName,
        authorRole: payload.authorRole,
        createdAtIso: new Date().toISOString(),
      };
      setLiveUpdatesByComp((prev) => ({
        ...prev,
        [compId]: [localItem, ...(prev[compId] || [])],
      }));
      if (visibility === 'public') {
        const incPatch = (item: FishingCompetition): FishingCompetition =>
          item.id === compId
            ? { ...item, liveUpdatesCount: (item.liveUpdatesCount || 0) + 1 }
            : item;
        if (isPresentationMode) {
          setPresentationSandbox((prev) => ({
            ...prev,
            competitions: prev.competitions.map(incPatch),
          }));
        }
        setLocalCompetitions((prev) => prev.map(incPatch));
      }
    }
  };

  const handleDeleteCompetitionLiveUpdate = async (compId: string, updateId: string) => {
    const existingList = liveUpdatesByComp[compId] || [];
    const removed = existingList.find((u) => u.id === updateId);
    const nextPublicCount = existingList.filter(
      (u) => u.id !== updateId && u.visibility === 'public'
    ).length;

    if (!isPresentationMode && user && isCloudCompetitionId(compId)) {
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
        if (isPresentationMode) {
          setPresentationSandbox((prev) => ({
            ...prev,
            competitions: (prev.competitions || []).map((item) =>
              item.id === compId ? { ...item, liveUpdatesCount: nextPublicCount } : item
            ),
          }));
        } else {
          setLocalCompetitions((prev) =>
            prev.map((item) =>
              item.id === compId ? { ...item, liveUpdatesCount: nextPublicCount } : item
            )
          );
        }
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
      `Prati ceo tok takmičenja uživo u sekciji Takmičenja i kupovi.`,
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
        `📷 Kompletna galerija (${photos.length} slika) dostupna u sekciji Takmičenja i kupovi.`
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
    if (isPresentationMode) {
      const replyId = makeSafeId('frep');
      const nowIso = new Date().toISOString();
      const demoReply: ForumReply = {
        id: replyId,
        postId: post.id,
        authorId: 'local',
        authorName: 'Demo tester',
        body: rawBody.trim().slice(0, 600),
        createdAtIso: nowIso,
      };
      setPresentationSandbox((prev) => ({
        ...prev,
        forumReplies: {
          ...prev.forumReplies,
          [post.id]: [...(prev.forumReplies[post.id] || []), demoReply],
        },
        forumPosts: prev.forumPosts.map((p) =>
          p.id === post.id ? { ...p, replyCount: (p.replyCount || 0) + 1 } : p
        ),
      }));
      return;
    }
    if (!user) {
      setIsAuthModalOpen(true);
      throw new Error('Prijavi se na nalog da bi odgovorio.');
    }
    const canWritePublic = Boolean(
      isAdmin || user.emailVerified
    );
    if (!canWritePublic) {
      throw new Error('Potvrdi email adresu ili se prijavi putem Google (Gmail) naloga.');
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
    if (isPresentationMode) {
      setPresentationSandbox((prev) => ({
        ...prev,
        forumPosts: prev.forumPosts.filter((p) => p.id !== postId),
      }));
      return;
    }
    if (!user) return;
    try {
      await deleteDoc(doc(db, 'forum_posts', postId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `forum_posts/${postId}`);
    }
  };

  const handleDeleteForumReply = async (postId: string, replyId: string) => {
    if (isPresentationMode) {
      setPresentationSandbox((prev) => ({
        ...prev,
        forumReplies: {
          ...prev.forumReplies,
          [postId]: (prev.forumReplies[postId] || []).filter((r) => r.id !== replyId),
        },
      }));
      return;
    }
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
    if (!user || !canModeratePanel) return;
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

  const handleCreateChatAnnouncement = async (payload: {
    title: string;
    body: string;
    countryCode: string;
    audiences: ChatAnnouncementAudience[];
    severity: ChatAnnouncementSeverity;
  }) => {
    if (!user || !isAdmin) return;
    const cleanTitle = payload.title.trim().slice(0, 120);
    const cleanBody = payload.body.trim().slice(0, 600);
    const cleanCountry = (payload.countryCode || 'ALL').trim().toUpperCase().slice(0, 8);
    const cleanAudiences = Array.from(
      new Set<ChatAnnouncementAudience>(payload.audiences.length > 0 ? payload.audiences : ['all'])
    ).slice(0, 6);
    if (cleanTitle.length < 2 || cleanBody.length < 2) {
      throw new Error('Naslov i tekst obaveštenja moraju imati najmanje 2 znaka.');
    }
    const id = makeSafeId('ann');
    try {
      await setDoc(doc(db, 'chat_announcements', id), {
        title: cleanTitle,
        body: cleanBody,
        countryCode: cleanCountry,
        audiences: cleanAudiences,
        severity: payload.severity,
        isActive: true,
        authorEmail: (user.email || SUPER_ADMIN_EMAIL).trim().slice(0, 128),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `chat_announcements/${id}`);
      throw error;
    }
  };

  const handleDeleteChatAnnouncement = async (announcementId: string) => {
    if (!user || !isAdmin) return;
    try {
      await deleteDoc(doc(db, 'chat_announcements', announcementId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `chat_announcements/${announcementId}`);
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
    if (!isAdmin && appSettings.killSwitchAi) {
      throw new Error(
        'Savet AI je privremeno pauziran od strane administratora radi kontrole troškova ili održavanja.'
      );
    }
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
    if (isPresentationMode) {
      return [...localLeagues];
    }
    const map = new Map<string, CompetitionLeague>();
    for (const l of localLeagues) map.set(l.id, l);
    for (const l of cloudLeagues) map.set(l.id, l);
    return Array.from(map.values()).filter(
      (l) =>
        enabledCountrySet.has((l.countryCode || 'RS').toUpperCase()) ||
        (user && l.ownerId === user.uid)
    );
  }, [cloudLeagues, localLeagues, isPresentationMode, enabledCountrySet, user]);

  const displayedAssociations = useMemo(() => {
    if (isPresentationMode) {
      return [...(presentationSandbox.associations || [])];
    }
    const memberIds = new Set(memberships.map((m) => m.assocId));
    return associations.filter(
      (a) =>
        enabledCountrySet.has((a.countryCode || 'RS').toUpperCase()) ||
        (user && (a.ownerId === user.uid || Boolean(a.delegateUids?.includes(user.uid)))) ||
        memberIds.has(a.id)
    );
  }, [associations, presentationSandbox.associations, isPresentationMode, enabledCountrySet, user, memberships]);

  const displayedNationalFederations = useMemo(() => {
    if (isPresentationMode) {
      return [...(presentationSandbox.federations || [])];
    }
    const map = new Map<string, NationalFederation>();
    for (const f of cloudNationalFederations) map.set(f.id, f);
    for (const f of myNationalFederations) map.set(f.id, f);
    for (const f of adminNationalFederations) map.set(f.id, f);
    return Array.from(map.values()).filter(
      (f) =>
        enabledCountrySet.has((f.countryCode || 'RS').toUpperCase()) ||
        (user && (f.ownerId === user.uid || Boolean(f.delegateUids?.includes(user.uid))))
    );
  }, [
    cloudNationalFederations,
    myNationalFederations,
    adminNationalFederations,
    presentationSandbox.federations,
    isPresentationMode,
    enabledCountrySet,
    user,
  ]);

  const displayedCommercialOrganizers = useMemo(() => {
    if (isPresentationMode) {
      return [...(presentationSandbox.commercialOrgs || [])];
    }
    const map = new Map<string, CommercialOrganizerProfile>();
    for (const o of cloudCommercialOrganizers) map.set(o.id, o);
    for (const o of myCommercialOrganizers) map.set(o.id, o);
    for (const o of adminCommercialOrganizers) map.set(o.id, o);
    return Array.from(map.values()).filter(
      (o) =>
        enabledCountrySet.has((o.countryCode || 'RS').toUpperCase()) ||
        (user && (o.ownerId === user.uid || Boolean(o.delegateUids?.includes(user.uid))))
    );
  }, [
    cloudCommercialOrganizers,
    myCommercialOrganizers,
    adminCommercialOrganizers,
    presentationSandbox.commercialOrgs,
    isPresentationMode,
    enabledCountrySet,
    user,
  ]);

  const displayedWardenDirectory = useMemo(
    () =>
      isPresentationMode ? [...(presentationSandbox.wardenDirectory || [])] : wardenDirectory,
    [isPresentationMode, presentationSandbox.wardenDirectory, wardenDirectory]
  );

  const effectiveWardenProfile = useMemo(() => {
    if (!isPresentationMode) return myWardenProfile;
    // Strictly match the active demo persona (owner or explicitly assigned delegate)
    const uid = activeDemoPersona.uid;
    const matched = (presentationSandbox.wardenProfiles || []).find(
      (wp) =>
        wp.ownerId === uid ||
        Boolean(wp.delegateUids?.includes(uid)) ||
        (wp.delegates || []).some((d) => d.uid === uid)
    );
    return matched || null;
  }, [
    isPresentationMode,
    presentationSandbox.wardenProfiles,
    activeDemoPersona.uid,
    myWardenProfile,
  ]);

  const displayedRestrictedZones = useMemo(
    () =>
      isPresentationMode ? [...(presentationSandbox.restrictedZones || [])] : restrictedZones,
    [isPresentationMode, presentationSandbox.restrictedZones, restrictedZones]
  );

  const displayedMapRamps = useMemo(
    () => (isPresentationMode ? [...(presentationSandbox.mapRamps || [])] : mapRamps),
    [isPresentationMode, presentationSandbox.mapRamps, mapRamps]
  );

  const displayedPoachingReports = useMemo(
    () =>
      isPresentationMode ? [...(presentationSandbox.poachingReports || [])] : poachingReports,
    [isPresentationMode, presentationSandbox.poachingReports, poachingReports]
  );

  const displayedPoachingMapPins = useMemo(
    () => (isPresentationMode ? [...(presentationSandbox.poachingPins || [])] : poachingMapPins),
    [isPresentationMode, presentationSandbox.poachingPins, poachingMapPins]
  );

  const displayedForumPosts = useMemo(
    () =>
      isPresentationMode
        ? [...presentationSandbox.forumPosts, ...forumPosts]
        : forumPosts,
    [isPresentationMode, presentationSandbox.forumPosts, forumPosts]
  );

  const displayedForumRepliesByPost = useMemo(() => {
    if (!isPresentationMode) return forumRepliesByPost;
    const merged: Record<string, ForumReply[]> = { ...forumRepliesByPost };
    for (const [postId, replies] of Object.entries(presentationSandbox.forumReplies)) {
      merged[postId] = [...(merged[postId] || []), ...replies];
    }
    return merged;
  }, [isPresentationMode, forumRepliesByPost, presentationSandbox.forumReplies]);

  const effectiveMemberships = useMemo<UserMembership[]>(() => {
    if (!isPresentationMode) return memberships;
    const uid = activeDemoPersona.uid;
    const joinedIds = new Set(presentationSandbox.joinedAssocIdsByUid?.[uid] || []);
    const byId = new Map<string, UserMembership>();
    for (const a of presentationSandbox.associations || []) {
      const isOwner = a.ownerId === uid;
      const isDel =
        Boolean(a.delegateUids?.includes(uid)) ||
        (a.delegates || []).some((d) => d.uid === uid);
      const isPrimaryOrg = activeDemoPersona.orgId === a.id;
      const isJoined = joinedIds.has(a.id);
      if (isOwner || isDel || isPrimaryOrg || isJoined) {
        byId.set(a.id, {
          assocId: a.id,
          assocName: a.name,
          river: a.river,
          role:
            isOwner || isDel || (isPrimaryOrg && activeDemoPersona.roleType !== 'angler')
              ? 'admin'
              : 'member',
        });
      }
    }
    return Array.from(byId.values());
  }, [
    isPresentationMode,
    memberships,
    activeDemoPersona,
    presentationSandbox.associations,
    presentationSandbox.joinedAssocIdsByUid,
  ]);

  // Keep selectedAssocId automatically synced whenever memberships change (including switching demo personas)
  useEffect(() => {
    setSelectedAssocId((prev) =>
      prev && effectiveMemberships.some((m) => m.assocId === prev)
        ? prev
        : effectiveMemberships[0]?.assocId || ''
    );
  }, [effectiveMemberships]);

  const displayedAssociationRoster = useMemo<AssociationRosterEntry[]>(
    () =>
      isPresentationMode
        ? presentationSandbox.rosterByAssoc?.[selectedAssocId] || []
        : associationRoster,
    [isPresentationMode, presentationSandbox.rosterByAssoc, selectedAssocId, associationRoster]
  );

  const displayedAssociationInvites = useMemo<AssociationInviteCode[]>(
    () =>
      isPresentationMode
        ? presentationSandbox.invitesByAssoc?.[selectedAssocId] || []
        : associationInvites,
    [isPresentationMode, presentationSandbox.invitesByAssoc, selectedAssocId, associationInvites]
  );

  const displayedAssocMembers = useMemo<AssociationMemberInfo[]>(() => {
    if (!isPresentationMode) return assocMembers;
    return DEMO_ANGLER_PERSONAS.map((p) => ({
      assocId: selectedAssocId || activeDemoPersona.orgId || 'demo-assoc-1',
      userId: p.uid,
      displayName: p.displayName,
      role: 'member',
    }));
  }, [isPresentationMode, assocMembers, selectedAssocId, activeDemoPersona.orgId]);

  const competitionMemberCandidates = useMemo(() => {
    const map = new Map<string, { uid: string; displayName: string; subtitle?: string }>();
    for (const m of displayedAssocMembers) {
      if (m.userId && m.displayName && !map.has(m.userId)) {
        map.set(m.userId, {
          uid: m.userId,
          displayName: m.displayName,
          subtitle: m.role === 'admin' ? 'Uprava' : 'Registrovani član',
        });
      }
    }
    for (const r of displayedAssociationRoster) {
      const uid = r.linkedUserId || `roster_${r.id}`;
      if (r.fullName && !map.has(uid)) {
        map.set(uid, {
          uid,
          displayName: r.fullName,
          subtitle: r.permitNumber ? `Dozvola · ${r.permitNumber}` : 'Spisak članova',
        });
      }
    }
    return Array.from(map.values());
  }, [displayedAssocMembers, displayedAssociationRoster]);

  const displayedOrgBookRecords = useMemo(
    () => (isPresentationMode ? presentationSandbox.orgBookRecords || [] : orgBookRecords),
    [isPresentationMode, presentationSandbox.orgBookRecords, orgBookRecords]
  );

  const displayedOrgFriendships = useMemo(
    () => (isPresentationMode ? presentationSandbox.orgFriendships : orgFriendships),
    [isPresentationMode, presentationSandbox.orgFriendships, orgFriendships]
  );

  const displayedOrgAllianceMessages = useMemo(
    () => (isPresentationMode ? presentationSandbox.orgAllianceMessages : orgAllianceMessages),
    [isPresentationMode, presentationSandbox.orgAllianceMessages, orgAllianceMessages]
  );

  const displayedOrgAccessCodes = useMemo(
    () => (isPresentationMode ? presentationSandbox.orgAccessCodes : accessCodes),
    [isPresentationMode, presentationSandbox.orgAccessCodes, accessCodes]
  );

  const effectiveRegisteredMembersCount = useMemo(() => {
    if (isPresentationMode) {
      return Math.max(ALL_PRESENTATION_PERSONAS.length, 16);
    }
    return Math.max(publicRegisteredMembersCount, user ? 1 : 0);
  }, [isPresentationMode, publicRegisteredMembersCount, user]);

  const approvedOrgsCount = useMemo(() => {
    const aCount = associations.filter((a) => a.approvalStatus === 'approved').length;
    const fCount = adminNationalFederations.filter((f) => f.approvalStatus === 'approved').length;
    const cCount = adminCommercialOrganizers.filter((o) => o.approvalStatus === 'approved').length;
    const wCount = adminWardenProfiles.filter((w) => w.approvalStatus === 'approved').length;
    return aCount + fCount + cCount + wCount;
  }, [associations, adminNationalFederations, adminCommercialOrganizers, adminWardenProfiles]);

  const pendingModerationCount = useMemo(() => {
    if (!canModeratePanel) return 0;
    const pendingAssocs = associations.filter(
      (a) => a.approvalStatus === 'pending' && canModerateCountry(a.countryCode)
    ).length;
    const pendingFeds = adminNationalFederations.filter(
      (f) => (f.approvalStatus || 'pending') === 'pending' && canModerateCountry(f.countryCode)
    ).length;
    const pendingOrgs = adminCommercialOrganizers.filter(
      (o) => (o.approvalStatus || 'pending') === 'pending' && canModerateCountry(o.countryCode)
    ).length;
    const pendingShops = adminCloudShops.filter(
      (s) => (s.adApprovalStatus || 'pending') === 'pending' && canModerateCountry(s.countryCode)
    ).length;
    const pendingComps = adminCloudCompetitions.filter(
      (comp) => (comp.approvalStatus || 'pending') === 'pending' && canModerateCountry(comp.countryCode)
    ).length;
    const pendingWardens = adminWardenProfiles.filter(
      (w) => (w.approvalStatus || 'pending') === 'pending' && canModerateCountry(w.countryCode)
    ).length;
    const pendingAds = pendingClassifieds.filter((a) => canModerateCountry(a.countryCode)).length;
    const pendingWaterCams = adminCloudWaterCameras.filter(
      (cam) => (cam.approvalStatus || 'pending') === 'pending' && canModerateCountry(cam.countryCode)
    ).length;
    const openAdReports = isAdmin
      ? adminClassifiedReports.filter((r) => r.status === 'open').length
      : 0;
    const openShopReports = isAdmin
      ? adminShopReports.filter((r) => r.status === 'open').length
      : 0;
    const openCompReports = isAdmin
      ? adminCompetitionReports.filter((r) => r.status === 'open').length
      : 0;
    const pendingOrgCodeReqs = isAdmin
      ? orgCodeRequests.filter((r) => r.status === 'pending').length
      : 0;
    const pendingPartnerAccs = isAdmin
      ? allUserProfiles.filter((u) => u.approvalStatus === 'pending_approval').length
      : 0;
    const pendingPayments = paymentSubmissions.filter((p) => p.status === 'pending').length;
    const pendingYoutubers = adminYoutuberProfiles.filter(
      (y) => y.status === 'pending' || Boolean(y.pendingChannelUrl)
    ).length;
    const openYtReports = adminYoutuberReports.filter((r) => r.status === 'open').length;
    return (
      pendingAssocs +
      pendingFeds +
      pendingOrgs +
      pendingShops +
      pendingComps +
      pendingWardens +
      pendingAds +
      pendingWaterCams +
      openAdReports +
      openShopReports +
      openCompReports +
      pendingOrgCodeReqs +
      pendingPartnerAccs +
      pendingPayments +
      pendingYoutubers +
      openYtReports
    );
  }, [
    canModeratePanel,
    isAdmin,
    canModerateCountry,
    associations,
    adminNationalFederations,
    adminCommercialOrganizers,
    adminCloudShops,
    orgCodeRequests,
    adminCloudCompetitions,
    adminWardenProfiles,
    pendingClassifieds,
    adminCloudWaterCameras,
    adminClassifiedReports,
    adminShopReports,
    adminCompetitionReports,
    allUserProfiles,
    paymentSubmissions,
    adminYoutuberProfiles,
    adminYoutuberReports,
  ]);

  // Unified 30-Day Promo + Annual Premium Access Calculation:
  // Promo period ONLY begins counting down once Admin switches site from Demo -> Premium!
  const isPremiumModeActive = appSettings.appTierMode === 'premium';

  const effectiveTrialEndMs = useMemo(() => {
    if (!isPremiumModeActive) return null;
    // Anti-abuse marker: trialEndsAtMs <= 1000 means promo was already consumed on a prior account
    if (typeof myUserProfile?.trialEndsAtMs === 'number' && myUserProfile.trialEndsAtMs <= 1000) {
      return 0;
    }
    const baselineFromSwitch = appSettings.premiumModeStartedAtMs
      ? appSettings.premiumModeStartedAtMs + 30 * 24 * 60 * 60 * 1000
      : 0;
    const ownEnd = myUserProfile?.trialEndsAtMs || 0;
    const resolved = Math.max(ownEnd, baselineFromSwitch);
    return resolved > 0 ? resolved : null;
  }, [isPremiumModeActive, myUserProfile?.trialEndsAtMs, appSettings.premiumModeStartedAtMs]);

  const trialDaysLeft = useMemo(() => {
    if (!isPremiumModeActive || !effectiveTrialEndMs) return 0;
    const diff = effectiveTrialEndMs - Date.now();
    return diff > 0 ? Math.ceil(diff / (24 * 60 * 60 * 1000)) : 0;
  }, [isPremiumModeActive, effectiveTrialEndMs]);

  const hasPremiumAccess = useMemo(() => {
    if (isPresentationMode) return true;
    if (!user) return false;
    if (isAdmin || canModeratePanel) return true;
    if (myUserProfile?.premiumPermanent) return true;
    if (userPremiumUntilMs !== null && userPremiumUntilMs > Date.now()) return true;
    // In free Demo mode, all members enjoy full access without consuming their 30-day promo
    if (!isPremiumModeActive) return true;
    if (effectiveTrialEndMs !== null) {
      return effectiveTrialEndMs > Date.now();
    }
    // Graceful fallback while profile loads
    return true;
  }, [
    isPresentationMode,
    user,
    isAdmin,
    canModeratePanel,
    myUserProfile?.premiumPermanent,
    userPremiumUntilMs,
    isPremiumModeActive,
    effectiveTrialEndMs,
  ]);

  // Once site enters Premium mode, stamp anonymous SHA-256 email hash + device flag for active promo users
  const stampedTrialClaimRef = useRef<string | null>(null);
  useEffect(() => {
    if (
      !isPremiumModeActive ||
      isPresentationMode ||
      !user ||
      !user.email ||
      isAdmin ||
      trialDaysLeft <= 0 ||
      myUserProfile?.premiumPermanent
    ) {
      return;
    }
    if (stampedTrialClaimRef.current === user.uid) return;
    stampedTrialClaimRef.current = user.uid;
    try {
      localStorage.setItem(LOCAL_TRIAL_CLAIMED_KEY, '1');
    } catch {
      // ignore
    }
    void (async () => {
      try {
        const hash = await sha256Hex(user.email || '');
        if (!hash) return;
        const claimRef = doc(db, 'trial_claims', hash);
        const snap = await getDoc(claimRef);
        if (!snap.exists()) {
          await setDoc(claimRef, { claimedAt: serverTimestamp() });
        }
      } catch {
        // non-blocking
      }
    })();
  }, [isPremiumModeActive, isPresentationMode, user, isAdmin, trialDaysLeft, myUserProfile?.premiumPermanent]);

  // First-visit automatic "Napravi nalog" prompt for unauthenticated visitors (with Admin toggle & session memory)
  useEffect(() => {
    if (!authReady || user || isPresentationMode || pendingProfileSetup) return;
    if (appSettings.autoPromptSignupOnFirstVisit === false) return;
    if (appSettings.killSwitchRegistrations) return;
    try {
      const seenKey = 'efh_first_visit_auth_seen_v1';
      if (sessionStorage.getItem(seenKey) === '1') return;
      sessionStorage.setItem(seenKey, '1');
    } catch {
      // ignore storage errors
    }
    const timer = window.setTimeout(() => {
      setIsFirstVisitAuthPrompt(true);
      setIsAuthModalOpen(true);
    }, 650);
    return () => window.clearTimeout(timer);
  }, [
    authReady,
    user,
    isPresentationMode,
    pendingProfileSetup,
    appSettings.autoPromptSignupOnFirstVisit,
    appSettings.killSwitchRegistrations,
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

  // Public deep link to phone install modal (?install=1) when scanning QR code
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get('install') === '1') {
        const isStandalone =
          window.matchMedia('(display-mode: standalone)').matches ||
          (window.navigator as unknown as { standalone?: boolean }).standalone === true;
        if (!isStandalone) {
          setIsMobileModalOpen(true);
        }
        params.delete('install');
        const nextQuery = params.toString();
        const nextUrl = `${window.location.pathname}${nextQuery ? `?${nextQuery}` : ''}${window.location.hash}`;
        window.history.replaceState({}, '', nextUrl);
      }
    } catch {
      // ignore invalid URL search
    }
  }, []);

  // Phase C/E: Organizations the current user is authorized to manage (for Organization Books & Forum official posting)
  const manageableOrgOptions = useMemo<ManageableOrgOption[]>(() => {
    const uid = effectiveUid;
    if (!uid) return [];
    const out: ManageableOrgOption[] = [];
    displayedAssociations.forEach((a) => {
      if (a.approvalStatus !== 'approved') return;
      const delegates = (a.delegates || []).map((d) => ({
        uid: d.uid,
        displayName: d.displayName,
      }));
      const isDel = delegates.some((d) => d.uid === uid);
      if (a.ownerId === uid || isDel || effectiveIsAdmin) {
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
      if (f.ownerId === uid || isDel || effectiveIsAdmin) {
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
      if (c.ownerId === uid || isDel || effectiveIsAdmin) {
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
    if (effectiveWardenProfile && effectiveWardenProfile.approvalStatus === 'approved') {
      const delegates = (effectiveWardenProfile.delegates || []).map((d) => ({
        uid: d.uid,
        displayName: d.displayName,
      }));
      const ownerUid = effectiveWardenProfile.ownerId || uid;
      out.push({
        orgId: ownerUid,
        orgKind: 'warden',
        orgName: effectiveWardenProfile.serviceOrAssocName || effectiveWardenProfile.fullName,
        orgOwnerId: ownerUid,
        allowedUids: Array.from(new Set([ownerUid, ...delegates.map((d) => d.uid)])).slice(0, 15),
        userRole: ownerUid === uid ? 'predsednik' : 'zamenik',
        delegates,
      });
    }
    if (!isPresentationMode) {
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
    }
    return out;
  }, [
    effectiveUid,
    effectiveIsAdmin,
    isPresentationMode,
    displayedAssociations,
    displayedNationalFederations,
    displayedCommercialOrganizers,
    effectiveWardenProfile,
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

  const userAnnouncementAudiences = useMemo<ChatAnnouncementAudience[]>(() => {
    if (!user) return [];
    const uid = user.uid;
    const set = new Set<ChatAnnouncementAudience>(['members']);
    const hasAssocOrFed =
      memberships.length > 0 ||
      associations.some(
        (a) => a.ownerId === uid || (a.delegates || []).some((d) => d.uid === uid)
      ) ||
      displayedNationalFederations.some(
        (f) => f.ownerId === uid || (f.delegates || []).some((d) => d.uid === uid)
      );
    if (hasAssocOrFed) set.add('associations');
    const hasOrganizer = displayedCommercialOrganizers.some(
      (o) => o.ownerId === uid || (o.delegates || []).some((d) => d.uid === uid)
    );
    if (hasOrganizer) set.add('organizers');
    const hasSponsor = displayedCustomShops.some((s) => s.ownerId === uid);
    if (hasSponsor) set.add('sponsors');
    if (myWardenProfile?.approvalStatus === 'approved' || delegatedWardenProfiles.length > 0) {
      set.add('wardens');
    }
    return Array.from(set);
  }, [
    user,
    memberships,
    associations,
    displayedNationalFederations,
    displayedCommercialOrganizers,
    displayedCustomShops,
    myWardenProfile?.approvalStatus,
    delegatedWardenProfiles.length,
  ]);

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

  // Hide "Organizacije" completely for regular anglers (including Demo angler persona)
  const canSeeOrganizationsTab = useMemo(() => {
    if (isAdmin || canModeratePanel) return true;
    if (isPresentationMode) {
      return activeDemoPersona.roleType !== 'angler';
    }
    if (!user) return false;
    const role = myUserProfile?.accountRole || 'angler';
    if (role !== 'angler') return true;
    return (
      manageableOrgOptions.length > 0 ||
      myCloudShops.length > 0 ||
      Boolean(myYoutuberProfile)
    );
  }, [
    isAdmin,
    canModeratePanel,
    isPresentationMode,
    activeDemoPersona.roleType,
    user,
    myUserProfile?.accountRole,
    manageableOrgOptions.length,
    myCloudShops.length,
    myYoutuberProfile,
  ]);

  useEffect(() => {
    if (!canSeeOrganizationsTab && (activeTab === 'udruzenje' || activeTab === 'ribocuvari')) {
      setActiveTab('prognoza');
    }
  }, [canSeeOrganizationsTab, activeTab]);

  // Real-time New Classified Ad alerts (sound + vibration + clickable toast + phone notification)
  const seenClassifiedIdsRef = useRef<Set<string> | null>(null);
  useEffect(() => {
    if (cloudClassifieds.length === 0) return;
    if (seenClassifiedIdsRef.current === null) {
      seenClassifiedIdsRef.current = new Set(cloudClassifieds.map((a) => a.id));
      return;
    }
    const seen = seenClassifiedIdsRef.current;
    const newlyArrived = cloudClassifieds.filter(
      (a) =>
        !seen.has(a.id) &&
        a.isActive !== false &&
        !a.isDeleted &&
        (!user || a.ownerId !== user.uid)
    );
    cloudClassifieds.forEach((a) => seen.add(a.id));
    if (newlyArrived.length === 0) return;
    if (isAlertsPaused(alertSettings) || alertSettings.muteClassifiedAlerts) return;

    const latest = newlyArrived[0];
    const priceLabel =
      latest.priceRsd > 0
        ? `${latest.priceRsd.toLocaleString(locale)} ${latest.currency || 'RSD'}`
        : lang === 'sr'
          ? 'Dogovor'
          : 'Negotiable';
    const title =
      lang === 'sr' ? `Novi mali oglas: ${latest.title}` : `New classified ad: ${latest.title}`;
    const subtitle = [priceLabel, latest.city].filter(Boolean).join(' · ');

    playAlertSound('classified', alertSettings);
    setLiveAlertToast({
      id: `cls-${latest.id}`,
      kind: 'classified',
      title,
      subtitle,
      targetTab: 'oglasi',
    });
    sendSystemNotification(title, subtitle, `efh-classified-${latest.id}`, () => {
      setActiveTab('oglasi');
    });
  }, [cloudClassifieds, user, alertSettings, lang, locale]);

  // Real-time On-Water incoming direct chat message alerts
  const seenOnWaterMsgIdsRef = useRef<Set<string> | null>(null);
  useEffect(() => {
    if (!user || onWaterMessages.length === 0) return;
    if (seenOnWaterMsgIdsRef.current === null) {
      seenOnWaterMsgIdsRef.current = new Set(onWaterMessages.map((msg) => msg.id));
      return;
    }
    const seen = seenOnWaterMsgIdsRef.current;
    const newlyReceived = onWaterMessages.filter(
      (msg) => !seen.has(msg.id) && msg.recipientId === user.uid && msg.senderId !== user.uid
    );
    onWaterMessages.forEach((msg) => seen.add(msg.id));
    if (newlyReceived.length === 0) return;
    if (isAlertsPaused(alertSettings) || alertSettings.muteOnWaterChatAlerts) return;

    const latest = newlyReceived[newlyReceived.length - 1];
    const title =
      lang === 'sr'
        ? `Poruka „Na vodi“: ${latest.senderName}`
        : `On-Water chat: ${latest.senderName}`;
    const subtitle = latest.text.slice(0, 90);

    playAlertSound('chat', alertSettings);
    setLiveAlertToast({
      id: `chat-${latest.id}`,
      kind: 'chat',
      title,
      subtitle,
      targetTab: 'prognoza',
    });
    sendSystemNotification(title, subtitle, `efh-chat-${latest.id}`, () => {
      setActiveTab('prognoza');
    });
  }, [onWaterMessages, user, alertSettings, lang]);

  // Auto-dismiss live alert toast after 7 seconds
  useEffect(() => {
    if (!liveAlertToast) return;
    const timer = window.setTimeout(() => setLiveAlertToast(null), 7000);
    return () => window.clearTimeout(timer);
  }, [liveAlertToast]);

  // Mobile Hardware/Swipe Back Button (Trougao): step back through modals & tabs instead of exiting app immediately
  const tabHistoryRef = useRef<ActiveTab[]>([]);
  const prevTabRef = useRef<ActiveTab>(activeTab);
  const backExitArmedUntilRef = useRef<number>(0);
  const isPoppingHistoryRef = useRef<boolean>(false);
  const modalStateRef = useRef({
    headerSosOpen: false,
    isMobileModalOpen: false,
    phoneShowcaseOpen: false,
    premiumModalOpen: false,
    isSafetyModalOpen: false,
    isAdminModalOpen: false,
    isAuthModalOpen: false,
    isAddCatchOpen: false,
    isFieldModeOpen: false,
    isOnboardingOpen: false,
  });

  modalStateRef.current = {
    headerSosOpen,
    isMobileModalOpen,
    phoneShowcaseOpen,
    premiumModalOpen,
    isSafetyModalOpen,
    isAdminModalOpen,
    isAuthModalOpen,
    isAddCatchOpen,
    isFieldModeOpen,
    isOnboardingOpen,
  };

  useEffect(() => {
    if (prevTabRef.current !== activeTab) {
      if (!isPoppingHistoryRef.current) {
        tabHistoryRef.current = [...tabHistoryRef.current.slice(-14), prevTabRef.current];
      }
      isPoppingHistoryRef.current = false;
      prevTabRef.current = activeTab;
    }
  }, [activeTab]);

  useEffect(() => {
    if (typeof window === 'undefined' || isPhonePreviewFrame) return;
    // Arm an initial sentinel entry so pressing Back on mobile stays inside the app
    try {
      window.history.pushState({ efhBackGuard: true }, '', window.location.href);
    } catch {
      // Ignore if restricted
    }

    const handlePopState = () => {
      // 1. Let any open child modal (BreakDigest, Install guide, On-Water chat) intercept Back first
      const closeChildEvt = new CustomEvent('efh:close-top-modal', { cancelable: true });
      const childHandled = !window.dispatchEvent(closeChildEvt);
      if (childHandled) {
        try {
          window.history.pushState({ efhBackGuard: true }, '', window.location.href);
        } catch {
          // ignore
        }
        return;
      }

      // 2. Close topmost App-level modal if open
      const ms = modalStateRef.current;
      if (ms.headerSosOpen) {
        setHeaderSosOpen(false);
      } else if (ms.isMobileModalOpen) {
        setIsMobileModalOpen(false);
      } else if (ms.phoneShowcaseOpen) {
        setPhoneShowcaseOpen(false);
      } else if (ms.premiumModalOpen) {
        setPremiumModalOpen(false);
      } else if (ms.isSafetyModalOpen) {
        setIsSafetyModalOpen(false);
      } else if (ms.isAdminModalOpen) {
        setIsAdminModalOpen(false);
      } else if (ms.isAuthModalOpen) {
        setIsAuthModalOpen(false);
      } else if (ms.isAddCatchOpen) {
        setIsAddCatchOpen(false);
      } else if (ms.isFieldModeOpen) {
        setIsFieldModeOpen(false);
      } else if (ms.isOnboardingOpen) {
        setIsOnboardingOpen(false);
      } else if (tabHistoryRef.current.length > 0) {
        // 3. Step back to the previously visited tab
        const prev = tabHistoryRef.current.pop()!;
        isPoppingHistoryRef.current = true;
        setActiveTab(prev);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else if (prevTabRef.current !== 'prognoza') {
        // 4. Return to Home tab before ever exiting
        isPoppingHistoryRef.current = true;
        setActiveTab('prognoza');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        // 5. Already on Home with no open modals: require a second Back press within 2.5s to exit
        const now = Date.now();
        if (now <= backExitArmedUntilRef.current) {
          return;
        }
        backExitArmedUntilRef.current = now + 2500;
        setBackExitHintVisible(true);
        window.setTimeout(() => setBackExitHintVisible(false), 2500);
      }

      try {
        window.history.pushState({ efhBackGuard: true }, '', window.location.href);
      } catch {
        // ignore
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [isPhonePreviewFrame]);

  // Primary Navigation Sections (Organizacije visible only to organization/partner/admin accounts)
  const navItems: { id: ActiveTab; label: string; icon: React.ReactNode }[] = [
    { id: 'prognoza', label: t.nav.prognoza, icon: <Compass className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" /> },
    { id: 'mape', label: t.nav.mape, icon: <MapIcon className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" /> },
    { id: 'dnevnik', label: t.nav.dnevnik, icon: <Fish className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" /> },
    { id: 'takmicenja', label: m.nav.takmicenja, icon: <Trophy className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" /> },
    ...(canSeeOrganizationsTab
      ? [{ id: 'udruzenje' as ActiveTab, label: c.navTabs.udruzenje, icon: <Users className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" /> }]
      : []),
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
          title: 'Takmičenja i kupovi (sva takmičenja)',
          contextSummary: `Aktivnih takmičenja: ${displayedCompetitions.length}, privrednih voda: ${displayedWaters.length}.`,
        };
      case 'firme':
        return {
          section: 'firme',
          title: 'Sponzori sajta i pokrovitelji',
          contextSummary: `Država: ${activeAdCountryCode}, aktivnih sponzora: ${displayedCustomShops.length}.`,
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
                  : lang === 'pl'
                    ? 'Nad wodą'
                    : lang === 'nl'
                      ? 'Aan water'
                      : lang === 'ro'
                        ? 'Pe apă'
                        : 'Field';

  const offlinePendingCount = !user ? localCatches.length + localSpots.length : 0;

  if (activeClientBan && !isAdmin) {
    const expiryLabel =
      activeClientBan.durationMode === 'permanent'
        ? lang === 'sr'
          ? 'Trajna zabrana pristupa'
          : 'Permanent access suspension'
        : activeClientBan.expiresAtIso
          ? `${lang === 'sr' ? 'Suspenzija aktivna do:' : 'Suspension active until:'} ${new Date(
              activeClientBan.expiresAtIso
            ).toLocaleString(locale)}`
          : lang === 'sr'
            ? 'Privremena suspenzija (7 dana)'
            : 'Temporary suspension (7 days)';
    return (
      <div className="min-h-screen bg-[#F7F8F5] text-[#141E19] flex items-center justify-center p-4">
        <div className="w-full max-w-md rounded-2xl border border-[#FCA5A5] bg-white p-6 shadow-sm space-y-4 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#FEF2F2] text-[#B91C1C]">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <h1 className="text-lg font-bold text-[#141E19]">
            {lang === 'sr' ? 'Pristup platformi je ograničen' : 'Platform access restricted'}
          </h1>
          <p className="text-sm text-[#47554E]">
            {lang === 'sr'
              ? 'Ovaj nalog ili uređaj je trenutno pod bezbednosnom merom zbog kršenja pravila zajednice EuroFishHub.'
              : 'This account or device is currently restricted under EuroFishHub community safety rules.'}
          </p>
          <div className="rounded-xl border border-[#FCA5A5]/60 bg-[#FEF2F2] px-3 py-2 text-xs font-semibold text-[#991B1B]">
            {expiryLabel}
          </div>
          {user && (
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#DDE3DA] bg-white px-4 py-2 text-sm font-semibold text-[#141E19] hover:bg-[#F7F8F5]"
            >
              <LogOut className="h-4 w-4" />
              {t.nav.signOut}
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <EnabledCountriesProvider enabledCountryCodes={enabledCountryCodes}>
    <div className="night-scope min-h-screen bg-[#F7F8F5] text-[#141E19] pb-40 lg:pb-24">
      {(appSettings.appTierMode === 'demo' || isPresentationMode) && (
        <div className="border-b border-[#D97706]/40 bg-[#FFFBEB] px-3 py-1.5 text-center text-xs font-bold text-[#92400E]">
          <span className="inline-flex flex-wrap items-center justify-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#D97706]" aria-hidden="true" />
            <span>
              {lang === 'sr'
                ? 'Sajt je u pripremi · DEMO mod — Slobodno testiraj sve funkcije'
                : 'Site in preparation · DEMO mode — Test all features freely'}
            </span>
          </span>
        </div>
      )}
      {appSettings.patronWelcomeText && (
        <div className="border-b border-amber-400/50 bg-gradient-to-r from-[#064E3B] via-[#0F766E] to-[#064E3B] px-3 py-2 text-center text-xs text-white shadow-xs">
          {appSettings.patronWelcomeUrl && /^https?:\/\//i.test(appSettings.patronWelcomeUrl) ? (
            <a
              href={appSettings.patronWelcomeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5 transition hover:opacity-90"
            >
              <Crown className="h-3.5 w-3.5 shrink-0 text-amber-300" aria-hidden="true" />
              <span className="font-extrabold tracking-tight text-white">
                {appSettings.patronWelcomeText}
              </span>
              {appSettings.patronWelcomeSlogan && (
                <span className="text-[11px] font-semibold text-amber-200">
                  · {appSettings.patronWelcomeSlogan}
                </span>
              )}
            </a>
          ) : (
            <span className="inline-flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5">
              <Crown className="h-3.5 w-3.5 shrink-0 text-amber-300" aria-hidden="true" />
              <span className="font-extrabold tracking-tight text-white">
                {appSettings.patronWelcomeText}
              </span>
              {appSettings.patronWelcomeSlogan && (
                <span className="text-[11px] font-semibold text-amber-200">
                  · {appSettings.patronWelcomeSlogan}
                </span>
              )}
            </span>
          )}
        </div>
      )}
      {appSettings.maintenanceBanner && (
        <div className="border-b border-[#F59E0B]/40 bg-[#FFFBEB] px-3 py-2 text-center text-xs font-semibold text-[#92400E]">
          <span className="inline-flex items-center gap-1.5">
            <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-[#D97706]" aria-hidden="true" />
            <span>{appSettings.maintenanceBanner}</span>
          </span>
        </div>
      )}
      {/* Top Bar Contract: 3 zones */}
      <header className="sticky top-0 z-30 border-b border-[#DDE3DA] bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 lg:gap-4 px-3 sm:px-6">
          <button
            type="button"
            onClick={() => setActiveTab('prognoza')}
            className="flex items-center gap-2.5 text-left shrink-0"
          >
            <img
              src={appSettings.siteCustomLogoDataUrl || ribolovackiDuhLogoImg}
              alt={t.appName}
              referrerPolicy="no-referrer"
              className="h-9 w-9 rounded-xl object-cover border border-[#DDE3DA] shadow-xs"
            />
            <span className="flex flex-col leading-tight">
              <span className="font-display text-sm sm:text-base font-bold tracking-tight text-[#134E3A] whitespace-nowrap">
                {t.appName}
              </span>
              {appSettings.siteCustomSlogan && (
                <span className="max-w-[175px] truncate text-[10px] font-semibold text-[#47554E] sm:max-w-[230px]">
                  {appSettings.siteCustomSlogan}
                </span>
              )}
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
                    onClick={() => {
                      if (item.id === 'takmicenja') {
                        setCompetitionsSubTab('competitions');
                        setFocusedWaterId(null);
                      }
                      setActiveTab(item.id);
                    }}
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
            {/* Mobile Top Header "+ Novi ulov" button (visible without horizontal scroll) */}
            <button
              type="button"
              onClick={() => {
                setEditingCatch(null);
                setIsAddCatchOpen(true);
              }}
              aria-label={t.nav.newCatch}
              className="inline-flex lg:hidden min-h-[38px] items-center gap-1 rounded-xl bg-[#D97706] px-2.5 py-1.5 text-xs font-bold text-white shadow-xs transition-colors hover:bg-[#B45309] whitespace-nowrap shrink-0"
            >
              <Plus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{t.nav.newCatch}</span>
            </button>
            <span
              title={
                lang === 'sr'
                  ? `Ukupno registrovanih članova na EuroFishHub: ${effectiveRegisteredMembersCount}`
                  : `Total registered EuroFishHub members: ${effectiveRegisteredMembersCount}`
              }
              className="hidden xl:inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-2.5 py-1.5 text-xs font-semibold text-[#134E3A] whitespace-nowrap shrink-0"
            >
              <Users className="h-3.5 w-3.5 text-[#134E3A]" aria-hidden="true" />
              <span>
                {lang === 'sr' ? 'Članova:' : 'Members:'}{' '}
                <strong className="font-mono font-bold text-[#141E19]">
                  {effectiveRegisteredMembersCount}
                </strong>
              </span>
            </span>

            {!isPhonePreviewFrame && (
              <PWAInstallButton
                publicAppUrl={appSettings.publicAppUrl}
                isPresentationMode={isPresentationMode}
                onOpenPhonePreview={(mode = 'phone') => {
                  setPhoneShowcaseMode(mode);
                  setPhoneShowcaseOpen(true);
                }}
              />
            )}

            {user && myUserProfile?.honoraryBadge && myUserProfile.honoraryBadge !== 'none' && (
              <button
                type="button"
                onClick={() => setIsSafetyModalOpen(true)}
                title={myUserProfile.honoraryBadgeNote || 'Počasni status na EuroFishHub platformi'}
                className={`inline-flex min-h-[38px] items-center gap-1 rounded-xl border px-2.5 py-1.5 text-[11px] font-extrabold whitespace-nowrap shrink-0 ${
                  myUserProfile.honoraryBadge === 'vip_patron'
                    ? 'border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100'
                    : myUserProfile.honoraryBadge === 'sponsor'
                      ? 'border-emerald-300 bg-emerald-50 text-emerald-900 hover:bg-emerald-100'
                      : 'border-sky-300 bg-sky-50 text-sky-900 hover:bg-sky-100'
                }`}
              >
                <Crown className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {myUserProfile.honoraryBadge === 'vip_patron'
                    ? 'VIP Pokrovitelj'
                    : myUserProfile.honoraryBadge === 'sponsor'
                      ? 'Sponzor'
                      : 'Prijatelj sajta'}
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setIsSafetyModalOpen(true)}
              title={
                lang === 'sr'
                  ? 'Bezbednost, čišćenje keša i GDPR brisanje naloga'
                  : 'Security, diary-safe cache clear & GDPR account controls'
              }
              aria-label={lang === 'sr' ? 'Bezbednost i keš' : 'Security & cache'}
              className="inline-flex min-h-[38px] items-center justify-center rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-2.5 py-1.5 text-xs font-semibold text-[#134E3A] hover:bg-[#EEF2EC] shrink-0"
            >
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            </button>

            {canModeratePanel && (
              <button
                type="button"
                onClick={() => setIsAdminModalOpen(true)}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#B45309] px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-[#92400E] whitespace-nowrap shrink-0"
              >
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{isAdmin ? m.nav.adminBtn : 'Moderator'}</span>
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
              {activeLanguageOptions.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.shortLabel}
                </option>
              ))}
            </select>

            {user && !isPresentationMode && (
              <>
                <button
                  type="button"
                  onClick={() => openPremiumModal(undefined, 'premium')}
                  title={
                    myUserProfile?.premiumPermanent
                      ? 'Trajni VIP Premium aktivan'
                      : userPremiumUntilMs && userPremiumUntilMs > Date.now()
                        ? `Premium aktivan do ${new Date(userPremiumUntilMs).toLocaleDateString('sr-RS')}`
                        : !isPremiumModeActive
                          ? 'Premium pristup aktivan (30 dana promo perioda počinje po prelasku na Premium režim)'
                          : trialDaysLeft > 0
                            ? `Premium pristup: još ${trialDaysLeft} dana — klikni za godišnji Premium`
                            : 'Aktiviraj godišnji Premium'
                  }
                  className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    myUserProfile?.premiumPermanent || (userPremiumUntilMs && userPremiumUntilMs > Date.now())
                      ? 'border-amber-400 bg-amber-50 text-amber-900 hover:bg-amber-100'
                      : !hasPremiumAccess
                        ? 'border-[#D97706] bg-[#D97706] text-white hover:bg-[#B45309]'
                        : 'border-[#DDE3DA] bg-[#F7F8F5] text-[#134E3A] hover:bg-[#EEF2EC]'
                  }`}
                >
                  <Crown
                    className={`h-3.5 w-3.5 ${
                      !hasPremiumAccess ? 'text-white' : 'text-amber-600'
                    }`}
                    aria-hidden="true"
                  />
                  <span className="hidden md:inline">
                    {myUserProfile?.premiumPermanent ||
                    (userPremiumUntilMs && userPremiumUntilMs > Date.now()) ||
                    !isPremiumModeActive
                      ? 'Premium'
                      : !hasPremiumAccess
                        ? 'Premium'
                        : `Premium (${trialDaysLeft}d)`}
                  </span>
                </button>
                {appSettings.donationsEnabled !== false && (
                  <button
                    type="button"
                    onClick={() => openPremiumModal(undefined, 'donation')}
                    title={lang === 'sr' ? 'Podrži razvoj EuroFishHub-a (donacija)' : 'Support EuroFishHub (donation)'}
                    className="inline-flex min-h-[38px] items-center gap-1 rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-2 py-1.5 text-xs font-semibold text-[#DC2626] hover:bg-[#FEF2F2] whitespace-nowrap shrink-0"
                  >
                    <Heart className="h-3.5 w-3.5" aria-hidden="true" />
                    <span className="hidden xl:inline">{lang === 'sr' ? 'Donacija' : 'Donate'}</span>
                  </button>
                )}
              </>
            )}

            {isPresentationMode && (
              <button
                type="button"
                onClick={handleResetPresentationSandbox}
                title={
                  lang === 'sr'
                    ? 'Demo test režim: sve registracije i objave su lokalne na ovom uređaju i ne menjaju pravi sajt. Klikni da resetuješ test unose.'
                    : 'Demo sandbox: all test entries stay local and never modify the live site. Click to reset.'
                }
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#134E3A]/30 bg-[#EEF2EC] px-2.5 py-1.5 text-xs font-bold text-[#134E3A] hover:bg-[#DDE6DF] whitespace-nowrap shrink-0"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">
                  {lang === 'sr' ? 'Resetuj demo' : 'Reset demo'}
                </span>
              </button>
            )}

            {!isPresentationMode && (
              user ? (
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
              )
            )}
          </div>
        </div>
      </header>

      {/* PRESENTATION TESTER PERSONA SWITCHER (ONLY IN ISOLATED PRESENTATION MODE; ADMIN PANEL REMAINS 100% LOCKED) */}
      {isPresentationMode && !isPhonePreviewFrame && (
        <div className="border-b border-[#134E3A]/20 bg-[#EEF2EC] px-3 py-2 sm:px-6">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#134E3A] px-2.5 py-1 text-[11px] font-bold text-white">
                <Users className="h-3.5 w-3.5" aria-hidden="true" />
                PREZENTACIJA · TEST NALOG:
              </span>
              <select
                aria-label="Izaberi demo test nalog"
                value={activeDemoPersona.id}
                onChange={(e) => setActiveDemoPersonaId(e.target.value)}
                className="min-h-[34px] max-w-[340px] rounded-lg border border-[#134E3A]/35 bg-white px-2.5 py-1 text-xs font-bold text-[#141E19] focus:border-[#134E3A] focus:outline-none"
              >
                <optgroup label="Ribolovci (4 test naloga)">
                  {ALL_PRESENTATION_PERSONAS.filter((p) => p.roleType === 'angler').map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.displayName} — {p.badgeLabel}
                    </option>
                  ))}
                </optgroup>
                <optgroup label="Organizacije (udruženja, savezi, reviri)">
                  {ALL_PRESENTATION_PERSONAS.filter(
                    (p) =>
                      p.roleType === 'association' ||
                      p.roleType === 'federation' ||
                      p.roleType === 'commercial'
                  ).map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.displayName} — {p.badgeLabel}
                    </option>
                  ))}
                </optgroup>
                <optgroup label="Ribočuvari (2 test naloga)">
                  {DEMO_WARDEN_PERSONAS.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.displayName} — {p.badgeLabel}
                    </option>
                  ))}
                </optgroup>
                <optgroup label="Sudije za takmičenja (4 sudije)">
                  {ALL_PRESENTATION_PERSONAS.filter((p) => p.roleType === 'referee').map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.displayName} — {p.badgeLabel}
                    </option>
                  ))}
                </optgroup>
              </select>
              <span className="rounded-md bg-white/80 px-2 py-1 text-[11px] font-semibold text-[#134E3A]">
                Aktivna uloga: {activeDemoPersona.badgeLabel}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#47554E]">
              <button
                type="button"
                onClick={() => {
                  setPhoneShowcaseMode('qr');
                  setPhoneShowcaseOpen(true);
                }}
                className="inline-flex min-h-[32px] items-center gap-1.5 rounded-lg bg-[#134E3A] px-2.5 py-1 text-[11px] font-bold text-white hover:bg-[#0F3F2F]"
              >
                <QrCode className="h-3.5 w-3.5" aria-hidden="true" />
                {lang === 'sr' ? 'QR kod za publiku' : 'Audience QR'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setPhoneShowcaseMode('phone');
                  setPhoneShowcaseOpen(true);
                }}
                className="inline-flex min-h-[32px] items-center gap-1.5 rounded-lg border border-[#134E3A]/40 bg-white px-2.5 py-1 text-[11px] font-bold text-[#134E3A] hover:bg-[#DDE7E0]"
              >
                <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
                {lang === 'sr' ? 'Prikaz na telefonu' : 'Phone view'}
              </button>
              <span className="hidden md:inline">
                Lokalni sandbox · Članova: {effectiveRegisteredMembersCount}
              </span>
            </div>
          </div>
        </div>
      )}

      <SosRadiusBanner
        alerts={sosAlerts}
        userCoords={activeUserCoords}
        currentUserId={user?.uid}
        isAdmin={isAdmin}
        onResolveSos={handleResolveSos}
      />

      {/* Active EU Main Patron Top Banner (50 EUR/mo + VAT) for active country or EU */}
      <EuMainPatronBanner
        requests={activeEuBillingRequests}
        activeCountryCode={activeAdCountryCode}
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
                  stations={enabledStations}
                  onSelectStation={handleSelectStation}
                  onPickManualCity={handlePickManualCity}
                  locationSourceMode={locationSourceMode}
                  activeCountryCode={activeAdCountryCode}
                  weather={weather}
                  weatherLoading={weatherLoading}
                  weatherError={weatherError}
                  onRefreshWeather={loadWeather}
                  onRefreshRhmz={() => handleRefreshRhmz(true)}
                  rhmzLoading={rhmzLoading}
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
                  isSignedIn={Boolean(user || isPresentationMode)}
                  onBroadcastSos={handleBroadcastSos}
                  reports={displayedReports}
                  shops={visibleAllShops}
                  feedings={displayedFeedings}
                  notificationPrefs={notificationPrefs}
                  onToggleNotificationPref={handleToggleNotificationPref}
                  alertSettings={alertSettings}
                  onUpdateAlertSettings={handleUpdateAlertSettings}
                  classifiedAds={displayedClassifieds}
                  onJumpToClassifieds={() => {
                    setActiveTab('oglasi');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  wardenReports={displayedWardenReports}
                  associationPosts={associationPosts}
                  forumPosts={displayedForumPosts}
                  userAssocIds={userAssocIds}
                  onJumpToForumRoom={handleJumpToForumRoom}
                  onQuickPhotoCatch={handleQuickPhotoCatch}
                  sponsorBanners={combinedSponsorBanners}
                  isAdmin={effectiveIsAdmin}
                  onOpenAdmin={() => setIsAdminModalOpen(true)}
                  licenses={displayedLicenses}
                  favoriteSpecies={favoriteSpecies}
                  onOpenFieldMode={() => setIsFieldModeOpen(true)}
                  onOpenPreTripChecklist={() => {
                    setDiaryInitialSubTab('pakovanje');
                    setDiarySubTabTrigger((n) => n + 1);
                    setActiveTab('dnevnik');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  onOpenOnboarding={() => setIsOnboardingOpen(true)}
                  onboardingCompleted={onboardingCompleted}
                  currentUserId={effectiveUid}
                  currentUserName={effectiveDisplayName}
                  primaryAssocName={effectiveMemberships[0]?.assocName}
                  onSignIn={handleSignIn}
                  onlineWaterEntries={onlineWaterEntries}
                  myWaterPresence={myWaterPresence}
                  onToggleWaterPresence={handleToggleWaterPresence}
                  onWaterMessages={isPresentationMode ? demoOnWaterMessages : onWaterMessages}
                  onSendOnWaterMessage={handleSendOnWaterMessage}
                  onDeleteOnWaterMessage={handleDeleteOnWaterMessage}
                  onClearMyOnWaterMessages={handleClearMyOnWaterMessages}
                  youtubers={activeYoutubers}
                  onReportYoutuber={handleReportYoutuber}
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
                  stations={enabledStations}
                  activeStationId={activeStation.id}
                  onSelectStation={handleSelectStation}
                  onAddCustomStation={handleAddCustomStation}
                  onUpdateStationObservation={handleUpdateStationObservation}
                  weather={weather}
                  rhmzSourceLabel={rhmzSourceLabel}
                  rhmzLoading={rhmzLoading}
                  onRefreshRhmz={() => handleRefreshRhmz(true)}
                  regionalWaterAlert={regionalWaterAlertEval}
                />
              )}

              {effectiveSubTab === 'mesec' && (
                <MoonSolunarView
                  todayMoon={moon}
                  hasPremiumAccess={hasPremiumAccess}
                  onRequirePremium={(reason) => openPremiumModal(reason, 'premium')}
                />
              )}

              {effectiveSubTab === 'sta_loviti' && (
                <WhatToFish7dView
                  station={activeStation}
                  weather={weather}
                  favoriteSpecies={favoriteSpecies}
                />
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
            sponsorBanners={combinedSponsorBanners}
            mapRamps={displayedMapRamps}
            canManageRamps={Boolean(
              effectiveIsAdmin ||
                effectiveWardenProfile?.approvalStatus === 'approved' ||
                manageableOrgOptions.some((o) => o.orgKind !== 'warden')
            )}
            onAddBoatRamp={handleSaveMapRamp}
            onDeleteBoatRamp={handleDeleteMapRamp}
            sonarTerrain={sonarTerrain}
            onSetSonarTerrain={setSonarTerrain}
            restrictedZones={displayedRestrictedZones}
            canManageRestrictedZones={Boolean(
              effectiveIsAdmin || effectiveWardenProfile?.approvalStatus === 'approved'
            )}
            onSaveRestrictedZone={handleSaveRestrictedZone}
            onDeleteRestrictedZone={handleDeleteRestrictedZone}
            poachingMapPins={displayedPoachingMapPins}
            poachingReports={displayedPoachingReports}
            canReviewPoaching={Boolean(
              effectiveIsAdmin || effectiveWardenProfile?.approvalStatus === 'approved'
            )}
            isSignedIn={Boolean(user || isPresentationMode)}
            currentUserId={effectiveUid}
            onSignIn={handleSignIn}
            onSubmitPoachingReport={handleSubmitPoachingReport}
            onMarkPoachingReviewed={handleMarkPoachingReviewed}
            onDeletePoachingReport={handleDeletePoachingReport}
            privateCameras={displayedPrivateCameras}
            waterCameras={displayedWaterCameras}
            isAdmin={effectiveIsAdmin}
            onSavePrivateCamera={handleSavePrivateCamera}
            onDeletePrivateCamera={handleDeletePrivateCamera}
            onSubmitWaterCamera={handleSubmitWaterCamera}
            onDeleteWaterCamera={handleDeleteWaterCamera}
            approvedUserOrgs={manageableOrgOptions
              .filter((o) => o.orgKind !== 'warden')
              .map((o) => ({
                orgKind: o.orgKind as OrgChatEntityKind,
                orgId: o.orgId,
                orgName: o.orgName,
              })) as ApprovedUserOrgOption[]}
            lockedModules={(() => {
              const isPrem = appSettings.appTierMode === 'premium';
              const hasPrem = hasPremiumAccess || !isPrem;
              const mods =
                appSettings.premiumLockedModules && appSettings.premiumLockedModules.length > 0
                  ? appSettings.premiumLockedModules
                  : (['private_cameras', 'sonar', 'private_spots', 'advanced_diary'] as PremiumModuleKey[]);
              return {
                privateCameras: isPrem && !hasPrem && mods.includes('private_cameras'),
                sonar: isPrem && !hasPrem && mods.includes('sonar'),
                privateSpots: isPrem && !hasPrem && mods.includes('private_spots'),
              };
            })()}
            onOpenCodeModal={() => openPremiumModal(undefined, 'premium')}
            initialLowerTab={mapInitialLowerTab}
            hasPremiumAccess={hasPremiumAccess}
            onRequirePremium={(reason) => openPremiumModal(reason, 'premium')}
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
                myRegion={myRegion}
                onChangeMyRegion={handleChangeMyRegion}
                currentUserId={effectiveUid}
                currentUserName={effectiveDisplayName}
                isSignedIn={Boolean(user || isPresentationMode)}
                isAdmin={effectiveIsAdmin}
                isPresentationMode={isPresentationMode}
                onSignIn={handleSignIn}
                notificationPrefs={notificationPrefs}
                onToggleNotificationPref={handleToggleNotificationPref}
                associations={displayedAssociations}
                memberships={effectiveMemberships}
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
                associationRoster={displayedAssociationRoster}
                associationInvites={displayedAssociationInvites}
                clubCompetitions={displayedCompetitions}
                registrationsByComp={displayedRegistrationsByComp}
                onSaveRosterEntry={handleSaveRosterEntry}
                onDeleteRosterEntry={handleDeleteRosterEntry}
                onGenerateInviteForMember={handleGenerateInviteForMember}
                onRevokeInvite={handleRevokeInvite}
                onRedeemAssociationInvite={handleRedeemAssociationInvite}
                assocMembers={displayedAssocMembers}
                onUpdateAssociationDelegates={handleUpdateAssociationDelegates}
                onUpdateFederationDelegates={handleUpdateFederationDelegates}
                onUpdateCommercialOrgDelegates={handleUpdateCommercialOrgDelegates}
                wardenProfile={effectiveWardenProfile}
                wardenDirectory={displayedWardenDirectory}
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
                registrationCenterVisibility={
                  isPresentationMode ? 'all' : appSettings.registrationCenterVisibility
                }
                manageableOrgs={manageableOrgOptions}
                orgBookRecords={displayedOrgBookRecords}
                onSaveOrgBookRecord={handleSaveOrgBookRecord}
                onUpdateOrgBookRecord={handleUpdateOrgBookRecord}
                onDeleteOrgBookRecord={handleDeleteOrgBookRecord}
                wardenPatrolLogs={wardenPatrolLogs}
                orgCodeRequests={orgCodeRequests}
                orgAccessCodes={displayedOrgAccessCodes}
                onSelfGenerateOrgCodes={handleSelfGenerateOrgCodes}
                onSubmitOrgCodeRequest={handleSubmitOrgCodeRequest}
                onSubmitCodeContactRequest={handleSubmitCodeContactRequest}
                orgFriendships={displayedOrgFriendships}
                orgAllianceMessages={displayedOrgAllianceMessages}
                onSendOrgFriendshipRequest={handleSendOrgFriendshipRequest}
                onRespondOrgFriendship={handleRespondOrgFriendship}
                onRemoveOrgFriendship={handleRemoveOrgFriendship}
                onSendOrgAllianceMessage={handleSendOrgAllianceMessage}
                hasPremiumAccess={hasPremiumAccess}
                onRequirePremium={(reason) => openPremiumModal(reason, 'premium')}
                orgJoinCodes={orgJoinCodes}
                onGenerateOrResetOrgJoinCode={handleGenerateOrResetOrgJoinCode}
                myYoutuberProfile={myYoutuberProfile}
                onApplyAsYoutuber={handleApplyAsYoutuber}
                onUpdateYoutuberCard={handleUpdateYoutuberCard}
                onRequestYoutuberUrlChange={handleRequestYoutuberUrlChange}
                activeYoutubers={activeYoutubers}
                approvedSponsors={displayedCustomShops.filter(
                  (s) => s.adApprovalStatus === 'approved'
                )}
                onJoinOrgByCode={handleJoinOrgByCode}
                sponsorManagePanel={
                  <ShopsView
                    viewMode="manage"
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
                    onViewSponsorAds={(shop) => {
                      setClassifiedSponsorFilter({
                        id: shop.id,
                        name: shop.name,
                        ownerId: shop.ownerId,
                      });
                      setActiveTab('oglasi');
                    }}
                    currentUserId={effectiveUid}
                    isSignedIn={Boolean(user || isPresentationMode)}
                    onSignIn={handleSignIn}
                    messagesByShop={combinedShopMessagesByShop}
                    onSubscribeMessages={handleSubscribeShopMessages}
                    onSendMessage={handleSendShopMessage}
                    sponsorBanners={combinedSponsorBanners}
                    isAdmin={effectiveIsAdmin}
                    onOpenAdmin={() => setIsAdminModalOpen(true)}
                    activeCountryCode={activeAdCountryCode}
                    myRegion={myRegion}
                    onChangeMyRegion={handleChangeMyRegion}
                    onRedeemSponsorCode={handleRedeemSponsorCode}
                    onSubmitCodeContactRequest={handleSubmitCodeContactRequest}
                  />
                }
              />
            )}

            {activeTab === 'ribocuvari' && (
              <WardensView
                activeRiver={activeStation.river}
                currentUserId={effectiveUid}
                isSignedIn={Boolean(user || isPresentationMode)}
                isAdmin={effectiveIsAdmin}
                isPresentationMode={isPresentationMode}
                onSignIn={handleSignIn}
                wardenProfile={effectiveWardenProfile}
                wardenDirectory={displayedWardenDirectory}
                associations={displayedAssociations}
                memberships={effectiveMemberships}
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
                poachingReports={displayedPoachingReports}
                onSubmitPoachingReport={handleSubmitPoachingReport}
                onMarkPoachingReviewed={handleMarkPoachingReviewed}
                onDeletePoachingReport={handleDeletePoachingReport}
                wardenPatrolLogs={wardenPatrolLogs}
                onAddWardenPatrolLog={handleAddWardenPatrolLog}
                onDeleteWardenPatrolLog={handleDeleteWardenPatrolLog}
                delegatedWardenProfiles={isPresentationMode ? [] : delegatedWardenProfiles}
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
            myRegion={myRegion}
            onChangeMyRegion={handleChangeMyRegion}
            waters={displayedWaters}
            competitions={displayedCompetitions}
            invitations={displayedCompInvitations}
            registrationsByComp={displayedRegistrationsByComp}
            memberships={effectiveMemberships}
            associations={displayedAssociations}
            nationalFederations={displayedNationalFederations}
            commercialOrganizers={displayedCommercialOrganizers}
            currentUserId={effectiveUid}
            isSignedIn={Boolean(user || isPresentationMode)}
            isAdmin={effectiveIsAdmin}
            isPresentationMode={isPresentationMode}
            demoReferees={isPresentationMode ? DEMO_REFEREE_PERSONAS : []}
            memberCandidates={competitionMemberCandidates}
            onSignIn={handleSignIn}
            onOpenAdmin={() => setIsAdminModalOpen(true)}
            onOpenRegistrations={() => setActiveTab('udruzenje')}
            onCreateWater={handleCreateWater}
            onUpdateWater={handleUpdateWater}
            onToggleWaterActive={handleToggleWaterActive}
            onDeleteWater={handleDeleteWater}
            focusedWaterId={focusedWaterId}
            onClearFocusedWater={() => setFocusedWaterId(null)}
            onRequestWaterPromo={handleRequestWaterPromo}
            onSetWaterPromo={effectiveIsAdmin ? handleSetWaterPromo : undefined}
            waterReservations={displayedWaterReservations}
            onCreateWaterReservation={handleCreateWaterReservation}
            onUpdateWaterReservationStatus={handleUpdateWaterReservationStatus}
            onDeleteWaterReservation={handleDeleteWaterReservation}
            waterReviewsByWater={displayedWaterReviewsByWater}
            onLoadWaterReviews={handleLoadWaterReviews}
            onSaveWaterReview={handleSaveWaterReview}
            onDeleteWaterReview={handleDeleteWaterReview}
            waterPrivateFeedback={displayedWaterPrivateFeedback}
            onSendWaterPrivateFeedback={handleSendWaterPrivateFeedback}
            onMarkWaterFeedbackRead={handleMarkWaterFeedbackRead}
            onDeleteWaterPrivateFeedback={handleDeleteWaterPrivateFeedback}
            onReportCommercialWater={handleReportCommercialWater}
            onCreateCompetition={handleCreateCompetition}
            onUpdateCompetition={handleUpdateCompetition}
            onToggleCompetitionActive={handleToggleCompetitionActive}
            onDeleteCompetition={handleDeleteCompetition}
            onSaveCompetitionResults={handleSaveCompetitionResults}
            onReportCompetition={handleReportCompetition}
            onShowCompetitionOnMap={handleShowCompetitionOnMap}
            onInviteAssociations={handleInviteAssociationsToCompetition}
            onRespondInvitation={handleRespondCompetitionInvitation}
            sponsorBanners={combinedSponsorBanners}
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
            onClaimCompetitionRefereeCode={handleClaimCompetitionRefereeCode}
            onCreateCompetitionLiveUpdate={handleCreateCompetitionLiveUpdate}
            onDeleteCompetitionLiveUpdate={handleDeleteCompetitionLiveUpdate}
            onShareLiveUpdateToForum={handleShareLiveUpdateToForum}
            waterCameras={displayedWaterCameras}
            onSubmitWaterCamera={handleSubmitWaterCamera}
            onDonateCompetition={handleDonateCompetition}
            onOpenSiteDonations={(reason) => openPremiumModal(reason, 'donation')}
          />
        )}

        {/* SECTION 4: SPONZORI SAJTA (ISKLJUČIVO OGLASNA TABLA) */}
        {activeTab === 'firme' && (
          <ShopsView
            viewMode="billboard"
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
            onViewSponsorAds={(shop) => {
              setClassifiedSponsorFilter({
                id: shop.id,
                name: shop.name,
                ownerId: shop.ownerId,
              });
              setActiveTab('oglasi');
            }}
            currentUserId={effectiveUid}
            isSignedIn={Boolean(user || isPresentationMode)}
            onSignIn={handleSignIn}
            messagesByShop={combinedShopMessagesByShop}
            onSubscribeMessages={handleSubscribeShopMessages}
            onSendMessage={handleSendShopMessage}
            sponsorBanners={combinedSponsorBanners}
            isAdmin={effectiveIsAdmin}
            onOpenAdmin={() => setIsAdminModalOpen(true)}
            activeCountryCode={activeAdCountryCode}
            myRegion={myRegion}
            onChangeMyRegion={handleChangeMyRegion}
            onRedeemSponsorCode={handleRedeemSponsorCode}
            onSubmitCodeContactRequest={handleSubmitCodeContactRequest}
          />
        )}

        {/* SECTION 5: MALI OGLASI */}
        {activeTab === 'oglasi' && (
          <ClassifiedsView
            ads={displayedClassifieds}
            crossCountryAds={allClassifiedsPool}
            shops={displayedAllShops}
            commercialWaters={displayedWaters}
            onOpenCommercialWaters={handleOpenCommercialWaters}
            onOpenSponsorsTab={() => setActiveTab('firme')}
            currentUserId={effectiveUid}
            isSignedIn={Boolean(user || isPresentationMode)}
            isAdmin={isPresentationMode ? false : canModeratePanel}
            activeCountryCode={activeAdCountryCode}
            myRegion={myRegion}
            onChangeMyRegion={handleChangeMyRegion}
            sponsorFilter={classifiedSponsorFilter}
            onClearSponsorFilter={() => setClassifiedSponsorFilter(null)}
            messagesByAd={combinedClassifiedMessagesByAd}
            onSignIn={handleSignIn}
            onCreateAd={handleCreateClassified}
            onUpdateAd={handleUpdateClassified}
            onToggleAdActive={handleToggleClassifiedActive}
            onRenewAd={handleRenewClassified}
            onRateSeller={handleRateClassifiedSeller}
            onModerateAd={handleModerateClassified}
            onDeleteAd={handleDeleteClassified}
            onReportAd={handleReportClassifiedAd}
            onSubscribeMessages={handleSubscribeClassifiedMessages}
            onSendMessage={handleSendClassifiedMessage}
            hasPremiumAccess={hasPremiumAccess}
            onRequirePremium={(reason) => openPremiumModal(reason, 'premium')}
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
                isSignedIn={Boolean(user || isPresentationMode)}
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
                onUpdateSession={handleUpdateSession}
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
                publicAppUrl={appSettings.publicAppUrl}
                onExportDiaryBackup={handleExportDiaryBackup}
                onImportDiaryBackup={handleImportDiaryBackup}
                isAdvancedDiaryLocked={(() => {
                  const isPrem = appSettings.appTierMode === 'premium';
                  const hasPrem = hasPremiumAccess || !isPrem;
                  const mods =
                    appSettings.premiumLockedModules && appSettings.premiumLockedModules.length > 0
                      ? appSettings.premiumLockedModules
                      : (['private_cameras', 'sonar', 'private_spots', 'advanced_diary'] as PremiumModuleKey[]);
                  return isPrem && !hasPrem && mods.includes('advanced_diary');
                })()}
                onOpenCodeModal={() => openPremiumModal(undefined, 'premium')}
                licenses={displayedLicenses}
                weather={weather}
                initialSubTab={diaryInitialSubTab}
                subTabTrigger={diarySubTabTrigger}
                hasPremiumAccess={hasPremiumAccess}
                onRequirePremium={(reason) => openPremiumModal(reason, 'premium')}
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
                associations={displayedAssociations}
                memberships={effectiveMemberships}
                currentUserId={effectiveUid}
                currentUserName={effectiveDisplayName}
                isSignedIn={Boolean(user || isPresentationMode)}
                isAdmin={effectiveIsAdmin}
                onSignIn={handleSignIn}
                onJoinAssociation={handleJoinAssociation}
                onRedeemAssociationInvite={handleRedeemAssociationInvite}
                onLeaveAssociation={handleLeaveAssociation}
              />
            )}

            {activeTab === 'forum' && (
              <ForumChatView
                posts={displayedForumPosts}
                repliesByPost={displayedForumRepliesByPost}
                myRecentStrikesCount={myRecentStrikesCount}
                muteUntilIso={myMuteUntilIso}
                activeRiver={activeStation.river}
                activeCountryCode={activeAdCountryCode}
                currentUserId={effectiveUid}
                currentUserName={effectiveDisplayName}
                isSignedIn={Boolean(user || isPresentationMode)}
                isAdmin={effectiveIsAdmin}
                initialRoom={forumInitialRoom}
                onConsumeInitialRoom={() => setForumInitialRoom(null)}
                userAssocIds={userAssocIds}
                postingOrgs={forumPostingOrgs}
                announcements={chatAnnouncements}
                userAudiences={userAnnouncementAudiences}
                onCreateAnnouncement={effectiveIsAdmin ? handleCreateChatAnnouncement : undefined}
                onDeleteAnnouncement={effectiveIsAdmin ? handleDeleteChatAnnouncement : undefined}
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
              src={appSettings.siteCustomLogoDataUrl || ribolovackiDuhLogoImg}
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
        </div>
      </footer>

      {/* Fixed Bottom Ad Banner / Mali oglasi "Odmor za dušu · Privredna jezera" Strip */}
      <div className="fixed bottom-16 left-0 right-0 z-30 border-t border-[#134E3A]/20 bg-white/95 backdrop-blur-md shadow-[0_-4px_16px_rgba(19,78,58,0.08)] lg:bottom-0">
        {activeTab === 'oglasi' ? (
          <CommercialWaterBottomBar
            waters={displayedWaters}
            lang={lang}
            activeCountryCode={activeAdCountryCode}
            isAdmin={effectiveIsAdmin}
            onOpenWaters={handleOpenCommercialWaters}
            onOpenAdmin={() => setIsAdminModalOpen(true)}
          />
        ) : (
          <div className="mx-auto max-w-6xl px-3 py-1.5 sm:px-6">
            <SponsorBannerSlot
              compactFixed
              banners={combinedSponsorBanners}
              activeCountryCode={activeAdCountryCode}
              featuredCountryMode
              isAdmin={effectiveIsAdmin}
              onOpenAdmin={() => setIsAdminModalOpen(true)}
            />
          </div>
        )}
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

      {/* Mobile Fixed Bottom Tab Bar (6 or 7 slots cleanly; + Novi ulov lives in top header bar) */}
      <nav
        aria-label={t.nav.mainNavLabel}
        className="fixed bottom-0 left-0 right-0 z-40 border-t border-[#DDE3DA] bg-white/95 backdrop-blur-md lg:hidden"
      >
        <div
          className={`grid h-16 items-center gap-0.5 px-1 pb-safe ${
            navItems.length <= 6 ? 'grid-cols-6' : 'grid-cols-7'
          }`}
        >
          {navItems.map((item) => {
            const isCurrent = isNavItemActive(item.id);
            const isDiary = item.id === 'dnevnik';
            const isFirmAds = item.id === 'firme';
            const isClassifieds = item.id === 'oglasi';
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  if (item.id === 'takmicenja') {
                    setCompetitionsSubTab('competitions');
                    setFocusedWaterId(null);
                  }
                  setActiveTab(item.id);
                }}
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
                <span className="truncate max-w-full text-[9px] leading-none tracking-tight">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Add / Edit Catch Bottom Sheet */}
      <AddCatchSheet
        isOpen={isAddCatchOpen}
        defaultLocationName={
          customCoords ? customCoords.label : `${activeStation.river}, ${activeStation.station}`
        }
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
        hasPremiumAccess={hasPremiumAccess}
        onRequirePremium={(reason) => openPremiumModal(reason, 'premium')}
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
        isSignedIn={Boolean(user || isPresentationMode)}
        onBroadcastSos={handleBroadcastSos}
      />

      {/* 3-Step Quick Onboarding Personalization Modal */}
      <OnboardingSetupModal
        open={isOnboardingOpen}
        onClose={() => setIsOnboardingOpen(false)}
        initialCountryCode={activeAdCountryCode}
        initialStationId={activeStation.id}
        initialFavoriteSpecies={favoriteSpecies}
        stations={enabledStations}
        onComplete={handleCompleteOnboarding}
      />

      {/* Clean Multi-Provider Auth Modal (Google + Email/Password + Role Selector) */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => {
          setIsAuthModalOpen(false);
          setIsFirstVisitAuthPrompt(false);
        }}
        appTierMode={appSettings.appTierMode === 'premium' ? 'premium' : 'demo'}
        isFirstVisitPrompt={isFirstVisitAuthPrompt}
        defaultCountryCode={activeAdCountryCode}
        pendingProfileSetup={pendingProfileSetup}
        onGoogleLogin={handleGoogleLogin}
        onCompletePendingProfileSetup={handleCompletePendingProfileSetup}
        onCancelPendingProfileSetup={handleCancelPendingProfileSetup}
        onEmailLogin={handleEmailLogin}
        onEmailRegister={handleEmailRegister}
        onPasswordReset={handlePasswordReset}
        onResendVerificationEmail={handleResendVerificationEmail}
        onCheckEmailVerified={handleCheckEmailVerified}
        currentUserEmail={user?.email}
        currentUserEmailVerified={Boolean(
          authVerifyTick >= 0 && (auth.currentUser?.emailVerified ?? user?.emailVerified)
        )}
      />

      {/* Admin & Country Moderator Panel */}
      {!isPresentationMode && canModeratePanel && (
        <AdminModerationModal
          isOpen={isAdminModalOpen}
          onClose={() => setIsAdminModalOpen(false)}
          adminEmail={user?.email}
          isPrimaryAdmin={isPrimaryAdmin}
          isFullAdmin={isAdmin}
          moderatorCountries={moderatorCountries}
          delegatedAdmins={delegatedAdmins}
          countryModerators={countryModerators}
          staffInvites={staffInvites}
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
          waterReports={adminWaterReports}
          archivedClassifieds={adminArchivedClassifieds}
          pendingClassifieds={pendingClassifieds}
          onModerateClassified={handleModerateClassified}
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
          onGenerateStaffInvite={handleGenerateStaffInvite}
          onRevokeStaffInvite={handleRevokeStaffInvite}
          onRemoveCountryModerator={handleRemoveCountryModerator}
          onOpenPhoneQrModal={isAdmin ? () => setIsMobileModalOpen(true) : undefined}
          onSaveSponsorBanner={handleSaveSponsorBanner}
          onToggleSponsorBanner={handleToggleSponsorBanner}
          onDeleteSponsorBanner={handleDeleteSponsorBanner}
          onUpdateClassifiedReportStatus={handleUpdateClassifiedReportStatus}
          onDeleteClassifiedReport={handleDeleteClassifiedReport}
          onUpdateShopReportStatus={handleUpdateShopReportStatus}
          onDeleteShopReport={handleDeleteShopReport}
          onUpdateCompetitionReportStatus={handleUpdateCompetitionReportStatus}
          onDeleteCompetitionReport={handleDeleteCompetitionReport}
          onUpdateWaterReportStatus={handleUpdateWaterReportStatus}
          onDeleteWaterReport={handleDeleteWaterReport}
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
          waterCameras={adminCloudWaterCameras}
          onModerateWaterCamera={handleModerateWaterCamera}
          onDeleteWaterCamera={handleDeleteWaterCamera}
          commercialWaters={
            isAdmin && adminCloudWaters.length > 0 ? adminCloudWaters : displayedWaters
          }
          onToggleWaterActive={handleToggleWaterActive}
          onDeleteWater={handleDeleteWater}
          onSetWaterPromo={isAdmin ? handleSetWaterPromo : undefined}
          leagues={displayedLeagues}
          onDeleteLeague={handleDeleteLeague}
          forumPosts={forumPosts}
          onAdminUpdateForumPost={handleAdminUpdateForumPost}
          onDeleteForumPost={handleDeleteForumPost}
          appSettings={appSettings}
          onUpdateAppSettings={handleUpdateAppSettings}
          onDownloadSite={handleDownloadSite}
          downloadingSiteMode={downloadingSiteMode}
          onUpdateCompetitionSponsors={handleAdminUpdateCompetitionSponsors}
          securityBans={securityBans}
          securityAuditLogs={securityAuditLogs}
          onCreateSecurityBan={handleCreateSecurityBan}
          onRevokeSecurityBan={handleRevokeSecurityBan}
          onGetAuthToken={async () => (user ? user.getIdToken() : null)}
          onResetTestDataForPresentation={
            isPrimaryAdmin ? handleResetTestDataForPresentation : undefined
          }
          accessCodes={accessCodes}
          orgCodeRequests={orgCodeRequests}
          codeContactRequests={codeContactRequests}
          registeredMembersCount={effectiveRegisteredMembersCount}
          onGenerateAccessCodes={handleGenerateAccessCodes}
          onApproveOrgCodeRequest={handleApproveOrgCodeRequest}
          onRejectOrgCodeRequest={handleRejectOrgCodeRequest}
          onApproveCodeContactRequest={handleApproveCodeContactRequest}
          onRejectCodeContactRequest={handleRejectCodeContactRequest}
          onRevokeAccessCode={handleRevokeAccessCode}
          userProfiles={allUserProfiles}
          privateContacts={allPrivateContacts}
          paymentSubmissions={paymentSubmissions}
          youtuberProfiles={adminYoutuberProfiles}
          youtuberReports={adminYoutuberReports}
          youtuberAuditLogs={adminYoutuberAuditLogs}
          onApproveUserAccount={handleApprovePartnerAccount}
          onRejectUserAccount={handleRejectPartnerAccount}
          onSetMemberTierStatus={handleSetMemberTierStatus}
          onDeleteMemberAccount={handleAdminDeleteMember}
          onAssignHonoraryBadge={handleAssignHonoraryBadge}
          aiAgentAuditLogs={adminAiAgentAuditLogs}
          defaultSiteLogoUrl={ribolovackiDuhLogoImg}
          onExecuteAdminAiAction={handleExecuteAdminAiAction}
          onRejectAdminAiAction={handleRejectAdminAiAction}
          onApprovePayment={handleApprovePayment}
          onRejectPayment={handleRejectPayment}
          onApproveYoutuber={handleApproveYoutuber}
          onRejectYoutuber={handleRejectYoutuber}
          onApproveYoutuberUrlChange={handleApproveYoutuberUrlChange}
          onRejectYoutuberUrlChange={handleRejectYoutuberUrlChange}
          onWarnYoutuber={handleWarnYoutuber}
          onDisableYoutuber={handleDisableYoutuber}
          onRestoreYoutuber={handleRestoreYoutuber}
          onDeleteYoutuberPermanently={handleDeleteYoutuberPermanently}
          onResolveYoutuberReport={handleResolveYoutuberReport}
          euBillingRequests={adminEuBillingRequests}
          euDonations={adminEuDonations}
          onModerateEuRequest={handleModerateEuBillingRequest}
        />
      )}

      {/* Admin-Only Mobile QR Direct PWA Install Modal */}
      {!isPresentationMode && isAdmin && (
        <MobileAndPlayModal
          isOpen={isMobileModalOpen}
          onClose={() => setIsMobileModalOpen(false)}
          publicAppUrl={appSettings.publicAppUrl}
        />
      )}

      {/* Presentation & Live Site QR + Interactive Phone Showcase Modal */}
      {!isPhonePreviewFrame && (
        <PhoneShowcaseModal
          isOpen={phoneShowcaseOpen}
          initialMode={phoneShowcaseMode}
          onClose={() => setPhoneShowcaseOpen(false)}
          publicAppUrl={appSettings.publicAppUrl}
          isPresentationMode={isPresentationMode}
          currentTab={activeTab}
        />
      )}

      {/* Annual Premium, NBS IPS QR Serbia Bank, EU Polar.sh, Donations & VIP Free Code Modal */}
      <PremiumUpgradeModal
        isOpen={premiumModalOpen}
        onClose={() => setPremiumModalOpen(false)}
        initialTab={premiumModalTab}
        reasonMessage={premiumModalReason}
        isSignedIn={!!user}
        userId={user?.uid}
        accountRole={myUserProfile?.accountRole || 'angler'}
        countryCode={myUserProfile?.preferredCountryCode || activeAdCountryCode || 'RS'}
        userEmail={user?.email}
        userName={myUserProfile?.displayName || user?.displayName}
        siteSettings={appSettings}
        trialDaysLeft={trialDaysLeft}
        hasActivePremium={hasPremiumAccess}
        premiumUntilMs={userPremiumUntilMs}
        premiumPermanent={Boolean(myUserProfile?.premiumPermanent)}
        onOpenAuth={() => {
          setPremiumModalOpen(false);
          setIsAuthModalOpen(true);
        }}
        onGetAuthToken={async () => (user ? user.getIdToken() : null)}
        onSubmitBankPayment={handleSubmitBankPayment}
        onRedeemFreeCode={handleRedeemStaffAccessCode}
        euBillingRequests={myEuBillingRequests}
        onStartPolarCheckout={handleStartPolarCheckout}
        onSubmitEuRequest={handleSubmitEuBillingRequest}
      />

      {/* User Security, Profile, Org Code, YouTuber Application & ZZPL / GDPR Deletion Modal */}
      <AccountSafetyModal
        open={isSafetyModalOpen}
        onClose={() => setIsSafetyModalOpen(false)}
        isSignedIn={!!user}
        userEmail={user?.email}
        accountRole={myUserProfile?.accountRole}
        approvalStatus={myUserProfile?.approvalStatus}
        trialDaysLeft={trialDaysLeft}
        hasActivePremium={hasPremiumAccess}
        premiumPermanent={Boolean(myUserProfile?.premiumPermanent)}
        premiumUntilMs={userPremiumUntilMs}
        honoraryBadge={myUserProfile?.honoraryBadge}
        honoraryBadgeNote={myUserProfile?.honoraryBadgeNote}
        joinedOrgName={myUserProfile?.joinedOrgName}
        joinedOrgCode={myUserProfile?.joinedOrgCode}
        privatePhone={myPrivateContact?.phone}
        myYoutuberProfile={myYoutuberProfile}
        defaultCountryCode={activeAdCountryCode}
        onOpenPremiumModal={(tab) => {
          setIsSafetyModalOpen(false);
          openPremiumModal(undefined, tab || 'premium');
        }}
        onJoinOrgByCode={handleJoinOrgByCode}
        onApplyAsYoutuber={handleApplyAsYoutuber}
        onRedeemAccessCode={handleRedeemStaffAccessCode}
        onExportDiaryBackup={handleExportDiaryBackup}
        onDeleteAccountGdpr={handleDeleteAccountGdpr}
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
        hasPremiumAccess={hasPremiumAccess}
        onRequirePremium={(reason) => openPremiumModal(reason, 'premium')}
      />

      {/* Live Alert Toast (New Classified Ads & On-Water Direct Chat) */}
      {liveAlertToast && (
        <div className="fixed bottom-24 left-1/2 z-[110] w-[calc(100%-1.5rem)] max-w-md -translate-x-1/2 lg:bottom-16">
          <div className="flex items-center justify-between gap-2.5 rounded-2xl border border-[#134E3A]/35 bg-[#141E19] px-4 py-3 text-white shadow-2xl">
            <button
              type="button"
              onClick={() => {
                const target = liveAlertToast.targetTab;
                setLiveAlertToast(null);
                setActiveTab(target);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="min-w-0 flex-1 text-left"
            >
              <p className="text-xs font-bold text-[#FDE68A] truncate">{liveAlertToast.title}</p>
              {liveAlertToast.subtitle && (
                <p className="mt-0.5 text-[11px] text-white/85 truncate">
                  {liveAlertToast.subtitle}
                </p>
              )}
            </button>
            <button
              type="button"
              onClick={() => setLiveAlertToast(null)}
              aria-label="Zatvori"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white/10 text-white hover:bg-white/20"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {/* Mobile Double-Back Exit Hint */}
      {backExitHintVisible && (
        <div
          role="status"
          className="fixed bottom-24 left-1/2 z-[115] -translate-x-1/2 rounded-2xl bg-[#141E19]/95 px-4 py-2.5 text-xs font-bold text-white shadow-xl whitespace-nowrap"
        >
          {lang === 'sr'
            ? 'Pritisni još jednom Nazad za izlaz'
            : 'Press Back once more to exit'}
        </div>
      )}

      {/* Autopilot Service Worker New Version Toast */}
      {!isPresentationMode && <PwaUpdateBanner />}

      {/* Real-Time Banned / Suspended Member Lock Screen (Primary Admin & Admins ALWAYS exempt) */}
      {!isPresentationMode &&
        user &&
        !isAdmin &&
        myUserProfile?.approvalStatus === 'rejected' && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center bg-slate-950/95 p-4 backdrop-blur-sm">
            <div className="w-full max-w-md rounded-3xl border border-rose-500/40 bg-white p-6 text-center shadow-2xl space-y-4">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-100 text-rose-700">
                <ShieldAlert className="h-7 w-7" aria-hidden="true" />
              </div>
              <div className="space-y-1.5">
                <h2 className="font-display text-lg font-extrabold text-[#141E19]">
                  {lang === 'sr' ? 'Pristup nalogu je zabranjen' : 'Account access suspended'}
                </h2>
                <p className="text-xs leading-relaxed text-[#47554E]">
                  {lang === 'sr'
                    ? 'Administrator EuroFishHub-a je privremeno ili trajno zabranio pristup ovom nalogu. Ako smatraš da je u pitanju greška, kontaktiraj podršku.'
                    : 'An EuroFishHub administrator has restricted access to this account. If you believe this is an error, please contact support.'}
                </p>
              </div>
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-rose-600 px-4 text-sm font-bold text-white hover:bg-rose-700"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                {lang === 'sr' ? 'Odjavi se' : 'Sign out'}
              </button>
            </div>
          </div>
        )}
    </div>
    </EnabledCountriesProvider>
  );
}
