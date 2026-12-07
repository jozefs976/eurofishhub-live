import React, { useEffect, useMemo, useRef, useState } from 'react';
import riverDawnBannerImg from '../assets/images/river_dawn_banner_1794822528607.jpg';
import {
  Activity,
  AlertCircle,
  BellOff,
  ClipboardCheck,
  Cloud,
  CloudLightning,
  Compass,
  Droplets,
  Info,
  Loader2,
  MapPin,
  Navigation,
  RefreshCw,
  Search,
  SlidersHorizontal,
  Thermometer,
  Waves,
  Wind,
  Zap,
} from 'lucide-react';
import { checkCatchCompliance } from '../data/fishingRegulations';
import { useI18n } from '../i18n/I18nContext';
import { getPhaseBText } from '../i18n/phaseBTranslations';
import { WHAT_TO_FISH_DISCLAIMER } from './WhatToFish7dView';
import {
  translateClarity,
  translatePressureTrend,
  translateRegion,
  translateSpecies,
  translateWaterTrend,
  WIND_DIRECTIONS_BY_LANG,
} from '../i18n/translations';
import {
  EuropeanLocationResult,
  searchEuropeanLocations,
} from '../services/europeanRiversService';
import {
  AssociationPost,
  ClassifiedAd,
  EuropeRegion,
  FeedingLog,
  FishingLicense,
  FishingRecommendation,
  ForumPost,
  ForumRoom,
  LanguageCode,
  MoonPhaseInfo,
  NotificationPrefs,
  OnWaterDirectMessage,
  PrognozaSubTab,
  RiverReport,
  RiverStation,
  SosReason,
  SponsorBanner,
  TackleShop,
  WardenReport,
  WaterPresenceEntry,
  WeatherAlertItem,
  WeatherAlertSeverity,
  WeatherSnapshot,
  YoutuberProfile,
} from '../types/fishing';
import {
  AlertSettings,
  DEFAULT_ALERT_SETTINGS,
  isAlertsPaused,
  playAlertSound,
  sendSystemNotification,
} from '../utils/alertAudio';
import { computeHourlyFishActivity, getWeatherCodeLabel } from '../utils/moonAndFishing';
import { BreakDigestModal } from './BreakDigestModal';
import {
  HourlyBarometerWeatherDiagram,
  MiniWaterLevelDiagram,
  MoonPhases7dDiagram,
} from './EnvironmentalDiagrams';
import { FieldToolsBar } from './FieldToolsBar';
import { MoonSvg } from './MoonSvg';
import { OnWaterPresenceBar } from './OnWaterPresenceBar';
import { SponsorBannerSlot } from './SponsorBannerSlot';

interface ConditionsViewProps {
  station: RiverStation;
  stations: RiverStation[];
  onSelectStation: (stationId: string) => void;
  onPickManualCity?: (loc: EuropeanLocationResult) => Promise<void> | void;
  locationSourceMode?: 'station' | 'gps' | 'city';
  activeCountryCode?: string;
  weather: WeatherSnapshot | null;
  weatherLoading: boolean;
  weatherError: string | null;
  onRefreshWeather: () => void;
  onRefreshRhmz?: () => void | Promise<void>;
  rhmzLoading?: boolean;
  onUseGps: () => void;
  gpsLoading: boolean;
  moon: MoonPhaseInfo;
  recommendations: FishingRecommendation[];
  onOpenRiversTab: () => void;
  onOpenSubTab?: (sub: PrognozaSubTab) => void;
  weatherAlertSeverity?: WeatherAlertSeverity;
  topWeatherAlert?: WeatherAlertItem | null;
  nightRedMode: boolean;
  onToggleNightRed: () => void;
  isSignedIn?: boolean;
  onBroadcastSos?: (payload: {
    reason: SosReason;
    details: string;
    lat: number;
    lng: number;
  }) => Promise<void>;
  reports: RiverReport[];
  shops: TackleShop[];
  feedings: FeedingLog[];
  notificationPrefs: NotificationPrefs;
  onToggleNotificationPref?: (key: keyof NotificationPrefs) => void;
  alertSettings?: AlertSettings;
  onUpdateAlertSettings?: (patch: Partial<AlertSettings>) => void;
  classifiedAds?: ClassifiedAd[];
  onJumpToClassifieds?: () => void;
  wardenReports: WardenReport[];
  associationPosts: AssociationPost[];
  forumPosts?: ForumPost[];
  userAssocIds?: string[];
  onJumpToForumRoom?: (room: ForumRoom) => void;
  onQuickPhotoCatch?: (photoDataUrl: string) => void;
  sponsorBanners?: SponsorBanner[];
  isAdmin?: boolean;
  onOpenAdmin?: () => void;
  licenses?: FishingLicense[];
  favoriteSpecies?: string[];
  onOpenFieldMode?: () => void;
  onOpenPreTripChecklist?: () => void;
  onOpenOnboarding?: () => void;
  onboardingCompleted?: boolean;
  currentUserId?: string;
  currentUserName?: string;
  primaryAssocName?: string;
  onSignIn?: () => void;
  onlineWaterEntries?: WaterPresenceEntry[];
  myWaterPresence?: WaterPresenceEntry | null;
  onToggleWaterPresence?: (payload: {
    isOnWater: boolean;
    waterName: string;
    city?: string;
    countryCode?: string;
    assocName?: string;
    note?: string;
    lat?: number;
    lng?: number;
  }) => Promise<void>;
  onWaterMessages?: OnWaterDirectMessage[];
  onSendOnWaterMessage?: (
    recipient: { uid: string; displayName: string; waterName?: string },
    text: string
  ) => Promise<void>;
  onDeleteOnWaterMessage?: (msgId: string) => Promise<void>;
  onClearMyOnWaterMessages?: (msgIds: string[]) => Promise<void>;
  youtubers?: YoutuberProfile[];
  onReportYoutuber?: (yt: YoutuberProfile, reason: string) => Promise<void>;
}

const FIELD_QUICK_COPY: Record<
  LanguageCode,
  { fieldModeBtn: string; setupBtn: string }
> = {
  sr: { fieldModeBtn: 'Na vodi', setupBtn: 'Brzo podešavanje' },
  en: { fieldModeBtn: 'On-Water Mode', setupBtn: 'Quick Setup' },
  de: { fieldModeBtn: 'Am Wasser', setupBtn: 'Schnell-Setup' },
  sk: { fieldModeBtn: 'Na vode', setupBtn: 'Rýchle nastavenie' },
  hu: { fieldModeBtn: 'Vízparti mód', setupBtn: 'Gyors beállítás' },
  fr: { fieldModeBtn: 'Mode pêche', setupBtn: 'Réglage rapide' },
  es: { fieldModeBtn: 'En el agua', setupBtn: 'Ajuste rápido' },
  it: { fieldModeBtn: 'In pesca', setupBtn: 'Setup rapido' },
  pl: { fieldModeBtn: 'Nad wodą', setupBtn: 'Szybka konfiguracja' },
  nl: { fieldModeBtn: 'Aan het water', setupBtn: 'Snelle setup' },
  ro: { fieldModeBtn: 'Pe apă', setupBtn: 'Configurare rapidă' },
  other: { fieldModeBtn: 'On-Water Mode', setupBtn: 'Quick Setup' },
};

const WATER_TYPE_LABELS: Record<
  LanguageCode,
  {
    river: string;
    tributary: string;
    lake: string;
    canal: string;
    tributaryOf: string;
    depthLabel: string;
    targetDepth: string;
    presentation: string;
    topBaits: string;
  }
> = {
  sr: { river: 'Reka', tributary: 'Pritoka', lake: 'Jezero', canal: 'Kanal', tributaryOf: 'Pritoka reke', depthLabel: 'Prosečna dubina', targetDepth: 'Ciljana dubina', presentation: 'Prezentacija', topBaits: 'Top mamci' },
  en: { river: 'River', tributary: 'Tributary', lake: 'Lake', canal: 'Canal', tributaryOf: 'Tributary of', depthLabel: 'Avg depth', targetDepth: 'Target depth', presentation: 'Presentation', topBaits: 'Top baits' },
  de: { river: 'Fluss', tributary: 'Nebenfluss', lake: 'See', canal: 'Kanal', tributaryOf: 'Zufluss zu', depthLabel: 'Ø Tiefe', targetDepth: 'Zieltiefe', presentation: 'Präsentation', topBaits: 'Top-Köder' },
  sk: { river: 'Rieka', tributary: 'Prítok', lake: 'Jazero', canal: 'Kanál', tributaryOf: 'Prítok rieky', depthLabel: 'Priem. hĺbka', targetDepth: 'Cieľová hĺbka', presentation: 'Prezentácia', topBaits: 'Top nástrahy' },
  hu: { river: 'Folyó', tributary: 'Mellékfolyó', lake: 'Tó', canal: 'Csatorna', tributaryOf: 'Mellékága:', depthLabel: 'Átl. mélység', targetDepth: 'Célmélység', presentation: 'Prezentáció', topBaits: 'Top csalik' },
  fr: { river: 'Fleuve', tributary: 'Affluent', lake: 'Lac', canal: 'Canal', tributaryOf: 'Affluent de', depthLabel: 'Prof. moy.', targetDepth: 'Profondeur cible', presentation: 'Présentation', topBaits: 'Meilleurs appâts' },
  es: { river: 'Río', tributary: 'Afluente', lake: 'Lago', canal: 'Canal', tributaryOf: 'Afluente de', depthLabel: 'Prof. media', targetDepth: 'Profundidad objetivo', presentation: 'Presentación', topBaits: 'Top cebos' },
  it: { river: 'Fiume', tributary: 'Affluente', lake: 'Lago', canal: 'Canale', tributaryOf: 'Affluente di', depthLabel: 'Prof. media', targetDepth: 'Profondità target', presentation: 'Presentazione', topBaits: 'Top esche' },
  pl: { river: 'Rzeka', tributary: 'Dopływ', lake: 'Jezioro', canal: 'Kanał', tributaryOf: 'Dopływ rzeki', depthLabel: 'Śr. głębokość', targetDepth: 'Głębokość docelowa', presentation: 'Prezentacja', topBaits: 'Najlepsze przynęty' },
  nl: { river: 'Rivier', tributary: 'Zijrivier', lake: 'Meer', canal: 'Kanaal', tributaryOf: 'Zijrivier van', depthLabel: 'Gem. diepte', targetDepth: 'Doeldiepte', presentation: 'Presentatie', topBaits: 'Top aas' },
  ro: { river: 'Râu', tributary: 'Afluent', lake: 'Lac', canal: 'Canal', tributaryOf: 'Afluent al', depthLabel: 'Adâncime medie', targetDepth: 'Adâncime țintă', presentation: 'Prezentare', topBaits: 'Momeli de top' },
  other: { river: 'River', tributary: 'Tributary', lake: 'Lake', canal: 'Canal', tributaryOf: 'Tributary of', depthLabel: 'Avg depth', targetDepth: 'Target depth', presentation: 'Presentation', topBaits: 'Top baits' },
};

const REGION_ORDER: EuropeRegion[] = [
  'balkan',
  'central',
  'western',
  'southern',
  'northern_eastern',
];

export const ConditionsView: React.FC<ConditionsViewProps> = ({
  station,
  stations,
  onSelectStation,
  onPickManualCity,
  locationSourceMode = 'station',
  activeCountryCode,
  weather,
  weatherLoading,
  weatherError,
  onRefreshWeather,
  onRefreshRhmz,
  rhmzLoading = false,
  onUseGps,
  gpsLoading,
  moon,
  recommendations,
  onOpenRiversTab,
  onOpenSubTab,
  weatherAlertSeverity = 'none',
  topWeatherAlert = null,
  nightRedMode,
  onToggleNightRed,
  isSignedIn = false,
  onBroadcastSos,
  reports,
  shops,
  feedings,
  notificationPrefs,
  onToggleNotificationPref,
  alertSettings = DEFAULT_ALERT_SETTINGS,
  onUpdateAlertSettings,
  classifiedAds = [],
  onJumpToClassifieds,
  wardenReports,
  associationPosts,
  forumPosts = [],
  userAssocIds = [],
  onJumpToForumRoom,
  onQuickPhotoCatch,
  sponsorBanners = [],
  isAdmin = false,
  onOpenAdmin,
  onOpenFieldMode,
  onOpenPreTripChecklist,
  onOpenOnboarding,
  currentUserId,
  currentUserName,
  primaryAssocName,
  onSignIn,
  onlineWaterEntries = [],
  myWaterPresence = null,
  onToggleWaterPresence,
  onWaterMessages = [],
  onSendOnWaterMessage,
  onDeleteOnWaterMessage,
  onClearMyOnWaterMessages,
  youtubers = [],
  onReportYoutuber,
}) => {
  const { t, lang, locale } = useI18n();
  const pb = getPhaseBText(lang);
  const wl = WATER_TYPE_LABELS[lang] || WATER_TYPE_LABELS.en;
  const fq = FIELD_QUICK_COPY[lang] || FIELD_QUICK_COPY.en;
  const [breakDigestOpen, setBreakDigestOpen] = useState(false);

  const alertsPaused = isAlertsPaused(alertSettings);
  const isFloodLevel = station.waterLevelCm >= station.floodWarningCm;
  const rapidWaterThreshold = Math.max(15, station.rapidAlertThresholdCm || 15);
  const hasWaterLevelSurge =
    isFloodLevel || Math.abs(station.delta24hCm) >= rapidWaterThreshold;
  const showWeatherAlertBanner =
    !alertsPaused &&
    !alertSettings.muteWeatherAlerts &&
    (weatherAlertSeverity === 'red' || weatherAlertSeverity === 'orange') &&
    Boolean(topWeatherAlert);
  const showWaterLevelAlertBanner =
    !alertsPaused && !alertSettings.muteWaterLevelAlerts && hasWaterLevelSurge;

  const lastSoundedWeatherKeyRef = useRef<string>('');
  const lastSoundedWaterKeyRef = useRef<string>('');

  // Sound + phone notification when severe weather warning appears (deduplicated per station + title)
  useEffect(() => {
    if (!showWeatherAlertBanner || !topWeatherAlert) return;
    const key = `${station.id}:${weatherAlertSeverity}:${topWeatherAlert.title}`;
    if (lastSoundedWeatherKeyRef.current === key) return;
    lastSoundedWeatherKeyRef.current = key;
    playAlertSound('warning', alertSettings);
    sendSystemNotification(
      `${topWeatherAlert.title} · ${station.river}`,
      topWeatherAlert.anglerAdvice,
      `efh-weather-${station.id}`
    );
  }, [showWeatherAlertBanner, topWeatherAlert, weatherAlertSeverity, station.id, station.river, alertSettings]);

  // Sound + phone notification when rapid water level change >= 25 cm/24h is detected
  useEffect(() => {
    if (!showWaterLevelAlertBanner) return;
    const key = `${station.id}:${station.delta24hCm}`;
    if (lastSoundedWaterKeyRef.current === key) return;
    lastSoundedWaterKeyRef.current = key;
    playAlertSound('warning', alertSettings);
    const deltaLabel = station.delta24hCm > 0 ? `+${station.delta24hCm}` : `${station.delta24hCm}`;
    sendSystemNotification(
      lang === 'sr'
        ? `Upozorenje na vodostaj: ${station.river} (${station.station})`
        : `Water level alert: ${station.river} (${station.station})`,
      lang === 'sr'
        ? `Nagli ${station.delta24hCm > 0 ? 'porast' : 'pad'} vodostaja: ${deltaLabel} cm / 24h (trenutno ${station.waterLevelCm} cm).`
        : `Rapid water level ${station.delta24hCm > 0 ? 'rise' : 'drop'}: ${deltaLabel} cm / 24h (${station.waterLevelCm} cm).`,
      `efh-water-${station.id}`
    );
  }, [showWaterLevelAlertBanner, station.id, station.delta24hCm, station.river, station.station, station.waterLevelCm, lang, alertSettings]);

  const [cityQuery, setCityQuery] = useState('');
  const [citySearching, setCitySearching] = useState(false);
  const [cityResults, setCityResults] = useState<EuropeanLocationResult[]>([]);
  const [cityPickingId, setCityPickingId] = useState<string | null>(null);
  const [cityStatusMsg, setCityStatusMsg] = useState<string | null>(null);

  const jumpToSubTab = (sub: PrognozaSubTab) => {
    if (onOpenSubTab) {
      onOpenSubTab(sub);
    } else if (sub === 'vodostaj') {
      onOpenRiversTab();
    }
  };

  const formatWindDir = (deg: number): string => {
    const dirs = WIND_DIRECTIONS_BY_LANG[lang] || WIND_DIRECTIONS_BY_LANG.en;
    const index = Math.round((deg % 360) / 45) % 8;
    return dirs[index] || dirs[0];
  };

  const formatMoonRating = (rating: MoonPhaseInfo['fishingRating']) => {
    if (rating === 'Visoka') return t.conditions.ratingHigh;
    if (rating === 'Mirna') return t.conditions.ratingCalm;
    return t.conditions.ratingModerate;
  };

  const formatActivityLevel = (lvl: FishingRecommendation['activityLevel']) => {
    if (lvl === 'Visoka') return t.conditions.activityHigh;
    if (lvl === 'Slaba') return t.conditions.activityLow;
    return t.conditions.activityModerate;
  };

  const normalizeSearchStr = (raw: string) =>
    raw
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'dj');

  const stationGroups = useMemo(() => {
    const customStations = stations.filter((s) => s.isCustom);
    const nonCustom = stations.filter((s) => !s.isCustom);

    const resolveBasin = (s: RiverStation): string | null => {
      if (s.basin) return s.basin;
      if (s.countryCode !== 'RS') return null;
      const r = normalizeSearchStr(`${s.river} ${s.parentRiver || ''}`);
      if (r.includes('tamis') || r.includes('brzava') || r.includes('nadela')) return 'Tamiš — ceo tok';
      if (r.includes('dunav') || r.includes('danube') || r.includes('karas') || r.includes('nera') || r.includes('mlava') || r.includes('pek') || r.includes('timok') || r.includes('dtd')) return 'Dunav — ceo tok';
      if (r.includes('tisa') || r.includes('tisza') || r.includes('begej') || r.includes('jegricka') || r.includes('zlatica') || r.includes('krivaja')) return 'Tisa i pritoke';
      if (r.includes('sava') || r.includes('drina') || r.includes('lim') || r.includes('uvac') || r.includes('bosut') || r.includes('kolubara') || r.includes('gradac')) return 'Sava i Drina sa pritokama';
      if (r.includes('morava') || r.includes('ibar') || r.includes('nisava') || r.includes('toplica') || r.includes('rzav') || r.includes('resava') || r.includes('rasina')) return 'Morava i pritoke';
      return null;
    };

    const BASIN_ORDER = [
      'Tamiš — ceo tok',
      'Dunav — ceo tok',
      'Tisa i pritoke',
      'Sava i Drina sa pritokama',
      'Morava i pritoke',
    ];

    const usedIds = new Set<string>();
    const basinGroups = BASIN_ORDER.map((b) => {
      const items = nonCustom.filter((s) => resolveBasin(s) === b);
      items.forEach((it) => usedIds.add(it.id));
      return {
        key: `basin_${b}`,
        label: b,
        items,
      };
    }).filter((g) => g.items.length > 0);

    const regionGroups = REGION_ORDER.map((reg) => ({
      key: reg,
      label: translateRegion(reg, lang),
      items: nonCustom.filter((s) => !usedIds.has(s.id) && (s.region || 'balkan') === reg),
    })).filter((g) => g.items.length > 0);

    return { customStations, groups: [...basinGroups, ...regionGroups] };
  }, [stations, lang]);

  const instantStationMatches = useMemo(() => {
    const q = normalizeSearchStr(cityQuery.trim());
    if (q.length < 2) return [];
    const tokens = q.split(/\s+/).filter(Boolean);
    return stations
      .filter((s) => {
        const hay = normalizeSearchStr(
          `${s.river} ${s.station} ${s.parentRiver || ''} ${s.basin || ''} ${s.countryName || ''} ${s.countryCode || ''}`
        );
        return tokens.every((tok) => hay.includes(tok));
      })
      .slice(0, 8);
  }, [cityQuery, stations]);

  const hourlyActivity = useMemo(() => {
    const snap: WeatherSnapshot = weather || {
      locationLabel: `${station.river} · ${station.station}`,
      tempC: 14,
      apparentTempC: 14,
      humidityPct: 65,
      pressureHpa: 1015,
      pressureTrend: 'stabilan',
      windKmh: 8,
      windDirectionDeg: 180,
      cloudCoverPct: 40,
      weatherCode: 2,
      weatherLabel: getWeatherCodeLabel(2, lang),
      hourly: [],
      daily: [],
      fetchedAt: new Date().toISOString(),
    };
    return computeHourlyFishActivity(snap, station, moon);
  }, [weather, station, moon, lang]);

  const peakSlot = useMemo(
    () =>
      hourlyActivity.reduce(
        (best, cur) => (cur.activityScore > best.activityScore ? cur : best),
        hourlyActivity[0]
      ),
    [hourlyActivity]
  );

  const handleCitySearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cityQuery.trim()) return;
    setCitySearching(true);
    setCityStatusMsg(null);
    setCityResults([]);
    try {
      const res = await searchEuropeanLocations(cityQuery, lang);
      if (res.length === 0) {
        setCityStatusMsg(t.conditions.searchCityNoResults);
      }
      setCityResults(res);
    } catch {
      setCityStatusMsg(t.rivers.europeSearchOffline);
    } finally {
      setCitySearching(false);
    }
  };

  const handleSelectCity = async (loc: EuropeanLocationResult) => {
    if (!onPickManualCity) return;
    setCityPickingId(loc.id);
    try {
      await onPickManualCity(loc);
      setCityResults([]);
      setCityQuery('');
      setCityStatusMsg(null);
    } finally {
      setCityPickingId(null);
    }
  };

  const todayDate = useMemo(() => new Date(), []);

  return (
    <div className="space-y-5">
      {/* Top River Hero Banner with Location Selector */}
      <section className="relative overflow-hidden rounded-2xl bg-[#134E3A] text-white shadow-sm">
        <img
          src={riverDawnBannerImg}
          alt={`${station.river} ${station.station}`}
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover opacity-55"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#0D2B20]/95 via-[#134E3A]/75 to-[#0D2B20]/60"
        />

        <div className="relative z-10 flex flex-col gap-5 p-5 sm:p-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-2 max-w-xl">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#D7E8DF]">
              <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{weather?.locationLabel || `${station.river} · ${station.station}`}</span>
              <span aria-hidden="true">·</span>
              <span>{weather ? weather.weatherLabel : t.conditions.loadingForecast}</span>
            </div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl text-balance">
              {t.conditions.heroTitle}
            </h1>
            <p className="text-sm leading-relaxed text-[#E4EFE9]">{t.conditions.heroSubtitle}</p>
            {(onOpenFieldMode || onOpenPreTripChecklist || onOpenOnboarding) && (
              <div className="flex flex-wrap items-center gap-2 pt-1">
                {onOpenFieldMode && (
                  <button
                    type="button"
                    onClick={onOpenFieldMode}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#F59E0B] px-3.5 text-xs font-bold text-[#141E19] shadow-sm transition-colors hover:bg-[#FBBF24] whitespace-nowrap shrink-0"
                  >
                    <Zap className="h-3.5 w-3.5" aria-hidden="true" />
                    {fq.fieldModeBtn}
                  </button>
                )}
                {onOpenPreTripChecklist && (
                  <button
                    type="button"
                    onClick={onOpenPreTripChecklist}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-white/30 bg-white/15 px-3 text-xs font-semibold text-white backdrop-blur-md transition-colors hover:bg-white/25 whitespace-nowrap shrink-0"
                  >
                    <ClipboardCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    {lang === 'sr' ? 'Dan pre pecanja' : 'Pre-Trip List'}
                  </button>
                )}
                {onOpenOnboarding && (
                  <button
                    type="button"
                    onClick={onOpenOnboarding}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-white/30 bg-white/15 px-3 text-xs font-semibold text-white backdrop-blur-md transition-colors hover:bg-white/25 whitespace-nowrap shrink-0"
                  >
                    <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                    {fq.setupBtn}
                  </button>
                )}
              </div>
            )}
          </div>

          <div className="flex flex-col gap-2 w-full lg:w-auto lg:min-w-[420px]">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <label className="sr-only" htmlFor="station-select">
                {t.conditions.selectStationAria}
              </label>
              <select
                id="station-select"
                value={station.id}
                onChange={(e) => onSelectStation(e.target.value)}
                className="min-h-[44px] flex-1 max-w-full sm:max-w-[260px] rounded-xl border border-white/25 bg-white/15 px-3.5 py-2 text-sm font-medium text-white backdrop-blur-md focus:outline-none focus:ring-2 focus:ring-[#F59E0B]"
              >
                {stationGroups.customStations.length > 0 && (
                  <optgroup label={t.rivers.customBadge} className="text-[#141E19] bg-white font-semibold">
                    {stationGroups.customStations.map((s) => (
                      <option key={s.id} value={s.id} className="text-[#141E19] bg-white font-normal">
                        {s.river} — {s.station}
                      </option>
                    ))}
                  </optgroup>
                )}
                {stationGroups.groups.map((grp) => (
                  <optgroup key={grp.key} label={grp.label} className="text-[#141E19] bg-white font-semibold">
                    {grp.items.map((s) => (
                      <option key={s.id} value={s.id} className="text-[#141E19] bg-white font-normal">
                        {s.river} — {s.station}{s.countryCode ? ` (${s.countryCode})` : ''}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onUseGps}
                  disabled={gpsLoading}
                  className="inline-flex min-h-[44px] flex-1 sm:flex-initial items-center justify-center gap-2 rounded-xl bg-[#F59E0B] px-4 py-2 text-sm font-semibold text-[#141E19] transition-colors hover:bg-[#D97706] hover:text-white disabled:opacity-60 whitespace-nowrap shrink-0"
                >
                  <Navigation className="h-4 w-4" aria-hidden="true" />
                  {gpsLoading ? t.conditions.locating : t.conditions.myLocation}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onRefreshWeather();
                    if (onRefreshRhmz) void onRefreshRhmz();
                  }}
                  disabled={weatherLoading || rhmzLoading}
                  aria-label={t.conditions.refreshForecastAria}
                  title={
                    lang === 'sr'
                      ? 'Osveži prognozu i RHMZ vodostaj'
                      : t.conditions.refreshForecastAria
                  }
                  className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-white/25 bg-white/15 text-white transition-colors hover:bg-white/25 disabled:opacity-50"
                >
                  <RefreshCw
                    className={`h-4 w-4 ${weatherLoading || rhmzLoading ? 'animate-spin' : ''}`}
                    aria-hidden="true"
                  />
                </button>
              </div>
            </div>

            {onPickManualCity && (
              <div className="space-y-1.5">
                <form onSubmit={handleCitySearch} className="flex items-center gap-2">
                  <div className="relative flex-1">
                    <Search
                      className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-white/75"
                      aria-hidden="true"
                    />
                    <input
                      type="text"
                      value={cityQuery}
                      onChange={(e) => setCityQuery(e.target.value)}
                      placeholder={
                        lang === 'sr'
                          ? 'Pretraži reku, mesto ili pritoku (npr. Uzdin, Dunav Pančevo, Karaš)...'
                          : t.conditions.searchCityPlaceholder
                      }
                      className="min-h-[40px] w-full rounded-xl border border-white/25 bg-white/15 pl-8 pr-3 text-xs text-white placeholder:text-white/75 backdrop-blur-md focus:border-[#F59E0B] focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={citySearching}
                    className="inline-flex min-h-[40px] items-center justify-center gap-1 rounded-xl border border-white/25 bg-white/20 px-3 text-xs font-semibold text-white hover:bg-white/30 disabled:opacity-60 whitespace-nowrap shrink-0"
                  >
                    {citySearching ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                    ) : (
                      t.conditions.searchCityBtn
                    )}
                  </button>
                </form>

                {instantStationMatches.length > 0 && (
                  <div className="rounded-xl border border-white/25 bg-[#0D2B20]/95 p-2 space-y-1.5 backdrop-blur-md">
                    <p className="px-1 text-[10px] font-bold uppercase tracking-wider text-[#F59E0B]">
                      {lang === 'sr'
                        ? 'Deonice i pritoke (klikni za izbor):'
                        : 'Matching river stretches & tributaries:'}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {instantStationMatches.map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => {
                            onSelectStation(m.id);
                            setCityQuery('');
                            setCityResults([]);
                            setCityStatusMsg(null);
                          }}
                          className="inline-flex items-center gap-1 rounded-lg border border-white/20 bg-white/15 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#F59E0B] hover:text-[#141E19] transition-colors"
                        >
                          <Waves className="h-3 w-3 shrink-0" aria-hidden="true" />
                          <span>
                            {m.river} — {m.station}
                            {m.parentRiver ? ` (${m.parentRiver})` : ''}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {cityStatusMsg && (
                  <p className="text-[11px] text-[#FEF3C7]">{cityStatusMsg}</p>
                )}

                {cityResults.length > 0 && (
                  <div className="grid grid-cols-1 gap-1.5 rounded-xl border border-white/20 bg-[#0D2B20]/95 p-2 backdrop-blur-md sm:grid-cols-2">
                    {cityResults.slice(0, 4).map((loc) => (
                      <button
                        key={loc.id}
                        type="button"
                        disabled={cityPickingId === loc.id}
                        onClick={() => handleSelectCity(loc)}
                        className="flex items-center justify-between gap-2 rounded-lg bg-white/10 px-2.5 py-2 text-left text-xs text-white transition-colors hover:bg-white/20"
                      >
                        <span className="truncate font-semibold">
                          {loc.name} ({loc.countryCode})
                        </span>
                        <span className="text-[11px] text-[#D7E8DF] shrink-0">
                          {cityPickingId === loc.id ? '...' : t.conditions.searchCityBtn}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Compact Severe Storm Alert Banner (respects muteWeatherAlerts & Pause) */}
      {showWeatherAlertBanner && topWeatherAlert && (
        <div
          role="alert"
          className={`flex flex-col gap-2.5 rounded-2xl border-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between ${
            weatherAlertSeverity === 'red'
              ? 'border-red-500 bg-red-50 text-red-950'
              : 'border-orange-400 bg-orange-50 text-orange-950'
          }`}
        >
          <div className="flex items-start gap-2.5 text-xs">
            <CloudLightning
              className={`mt-0.5 h-5 w-5 shrink-0 ${
                weatherAlertSeverity === 'red' ? 'text-red-600' : 'text-orange-600'
              }`}
              aria-hidden="true"
            />
            <div>
              <p className="font-bold">
                {topWeatherAlert.title}
                {topWeatherAlert.windowLabel ? ` (${topWeatherAlert.windowLabel})` : ''}
                {' · '}
                <span className="underline decoration-current/40">
                  {weather?.locationLabel || `${station.station} (${station.river})`}
                </span>
              </p>
              <p className="mt-0.5 opacity-90">{topWeatherAlert.anglerAdvice}</p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => jumpToSubTab('vreme')}
              className={`inline-flex min-h-[38px] items-center justify-center rounded-xl px-3.5 text-xs font-bold text-white whitespace-nowrap ${
                weatherAlertSeverity === 'red'
                  ? 'bg-red-600 hover:bg-red-700'
                  : 'bg-orange-600 hover:bg-orange-700'
              }`}
            >
              {pb.stormBannerCta}
            </button>
            {onUpdateAlertSettings && (
              <button
                type="button"
                onClick={() => onUpdateAlertSettings({ muteWeatherAlerts: true })}
                title={lang === 'sr' ? 'Isključi upozorenja na vreme' : 'Mute weather alerts'}
                className="inline-flex min-h-[38px] items-center gap-1 rounded-xl border border-current/25 bg-white/80 px-2.5 text-xs font-semibold text-current hover:bg-white whitespace-nowrap"
              >
                <BellOff className="h-3.5 w-3.5" aria-hidden="true" />
                {lang === 'sr' ? 'Isključi' : 'Mute'}
              </button>
            )}
          </div>
        </div>
      )}

      {/* Rapid Water Level Change Alert Banner (respects muteWaterLevelAlerts & Pause) */}
      {showWaterLevelAlertBanner && (
        <div
          role="alert"
          className={`flex flex-col gap-2.5 rounded-2xl border-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between ${
            isFloodLevel
              ? 'border-red-500/70 bg-red-50 text-red-950'
              : 'border-[#0284C7]/60 bg-[#F0F9FF] text-[#0C4A6E]'
          }`}
        >
          <div className="flex items-start gap-2.5 text-xs">
            <Waves
              className={`mt-0.5 h-5 w-5 shrink-0 ${
                isFloodLevel ? 'text-red-600' : 'text-[#0284C7]'
              }`}
              aria-hidden="true"
            />
            <div>
              <p className="font-bold">
                {isFloodLevel
                  ? lang === 'sr'
                    ? `Odbrana od poplava · ${station.river} (${station.station})`
                    : `Flood Warning Level · ${station.river} (${station.station})`
                  : lang === 'sr'
                    ? `Upozorenje na naglu promenu vodostaja · ${station.river} (${station.station})`
                    : `Rapid Water Level Alert · ${station.river} (${station.station})`}
              </p>
              <p className="mt-0.5 opacity-90">
                {isFloodLevel
                  ? lang === 'sr'
                    ? `Trenutni vodostaj je ${station.waterLevelCm} cm (granica redovne odbrane ${station.floodWarningCm} cm, promena ${station.delta24hCm >= 0 ? `+${station.delta24hCm}` : station.delta24hCm} cm / 24h). Izbegavajte priobalje.`
                    : `Current level is ${station.waterLevelCm} cm (flood warning ${station.floodWarningCm} cm, 24h change ${station.delta24hCm >= 0 ? `+${station.delta24hCm}` : station.delta24hCm} cm).`
                  : lang === 'sr'
                    ? `Vodostaj je ${station.delta24hCm > 0 ? `porastao za +${station.delta24hCm} cm` : `opao za ${station.delta24hCm} cm`} u poslednja 24h (trenutno ${station.waterLevelCm} cm${station.dataSource ? ` · ${station.dataSource}` : ''}).`
                    : `Water level changed by ${station.delta24hCm > 0 ? `+${station.delta24hCm}` : station.delta24hCm} cm in the last 24h (now ${station.waterLevelCm} cm).`}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => jumpToSubTab('vodostaj')}
              className="inline-flex min-h-[38px] items-center justify-center rounded-xl bg-[#0284C7] px-3.5 text-xs font-bold text-white hover:bg-[#0369A1] whitespace-nowrap"
            >
              {lang === 'sr' ? 'Vodostaj' : 'Water level'}
            </button>
            {onUpdateAlertSettings && (
              <button
                type="button"
                onClick={() => onUpdateAlertSettings({ muteWaterLevelAlerts: true })}
                title={lang === 'sr' ? 'Isključi upozorenja na vodostaj' : 'Mute water level alerts'}
                className="inline-flex min-h-[38px] items-center gap-1 rounded-xl border border-[#0284C7]/30 bg-white/80 px-2.5 text-xs font-semibold text-[#0C4A6E] hover:bg-white whitespace-nowrap"
              >
                <BellOff className="h-3.5 w-3.5" aria-hidden="true" />
                {lang === 'sr' ? 'Isključi' : 'Mute'}
              </button>
            )}
          </div>
        </div>
      )}

      {weatherError && (
        <div
          role="alert"
          className="rounded-xl border border-[#B45309]/30 bg-[#FEF3C7] px-4 py-3 text-sm text-[#78350F]"
        >
          {weatherError} {t.conditions.weatherFallbackNote}
        </div>
      )}

      {/* LINE 1: Na vodi sam (On-Water 15km GPS Radar + Direct Chat) */}
      {onToggleWaterPresence && (
        <OnWaterPresenceBar
          activeWaterLabel={`${station.river} — ${station.station}`}
          activeCity={station.station}
          activeCountryCode={activeCountryCode || station.countryCode || 'RS'}
          stationLat={station.lat}
          stationLng={station.lng}
          currentUserId={currentUserId}
          currentUserName={currentUserName}
          primaryAssocName={primaryAssocName}
          isAdmin={isAdmin}
          isSignedIn={isSignedIn}
          onSignIn={onSignIn || (() => {})}
          onlineEntries={onlineWaterEntries}
          myPresence={myWaterPresence}
          onTogglePresence={onToggleWaterPresence}
          onWaterMessages={onWaterMessages}
          onSendOnWaterMessage={onSendOnWaterMessage}
          onDeleteOnWaterMessage={onDeleteOnWaterMessage}
          onClearMyOnWaterMessages={onClearMyOnWaterMessages}
        />
      )}

      {/* LINE 2: Alati za obalu (Field Tools) */}
      <FieldToolsBar
        nightRedMode={nightRedMode}
        onToggleNightRed={onToggleNightRed}
        onOpenBreakDigest={() => setBreakDigestOpen(true)}
        onQuickPhotoCatch={onQuickPhotoCatch}
        showCastTimer={false}
        isSignedIn={isSignedIn}
        onBroadcastSos={onBroadcastSos}
      />

      {/* LINE 3: Vodostaj samo za danas (Compact Single-Day Water Strip) */}
      <section className="flex flex-col gap-3 rounded-2xl border border-[#DDE3DA] bg-white px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-3 sm:gap-5">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EEF2EC] text-[#134E3A]">
              <Waves className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#5C6B63]">
                {pb.todayWaterStripTitle}
              </p>
              <p className="text-sm font-bold text-[#141E19]">
                {station.river} — {station.station}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 font-mono text-xs tabular-nums">
            <span className="text-lg font-bold text-[#141E19]">{station.waterLevelCm} cm</span>
            <span
              className={`rounded-lg px-2 py-0.5 font-bold ${
                station.waterLevelCm >= station.floodWarningCm
                  ? 'bg-red-100 text-red-800'
                  : Math.abs(station.delta24hCm) >= station.rapidAlertThresholdCm
                    ? 'bg-amber-100 text-amber-900'
                    : 'bg-[#EEF2EC] text-[#134E3A]'
              }`}
            >
              {station.delta24hCm > 0 ? `+${station.delta24hCm}` : station.delta24hCm} cm / 24h ·{' '}
              {translateWaterTrend(station.trend, lang)}
            </span>
            <span className="inline-flex items-center gap-1 font-semibold text-[#134E3A]">
              <Thermometer className="h-3.5 w-3.5" aria-hidden="true" />
              {station.waterTempC.toFixed(1)} °C
            </span>
            <span className="inline-flex items-center gap-1 font-sans font-medium text-[#47554E]">
              <Droplets className="h-3.5 w-3.5 text-[#134E3A]" aria-hidden="true" />
              {translateClarity(station.clarity, lang)}
            </span>
            {station.dischargeM3s !== undefined && (
              <span className="text-[#47554E]">{station.dischargeM3s} m³/s</span>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {onRefreshRhmz && (
            <button
              type="button"
              onClick={() => onRefreshRhmz()}
              disabled={rhmzLoading}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#DDE3DA] bg-white px-3 text-xs font-semibold text-[#134E3A] hover:bg-[#EEF2EC] disabled:opacity-60 whitespace-nowrap shrink-0"
              title={lang === 'sr' ? 'Osveži vodostaj voda' : 'Refresh water level'}
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${rhmzLoading ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              {lang === 'sr' ? 'Osveži' : 'Refresh'}
            </button>
          )}
          <button
            type="button"
            onClick={() => jumpToSubTab('vodostaj')}
            className="inline-flex min-h-[38px] items-center justify-center rounded-xl border border-[#134E3A]/30 bg-[#F7F8F5] px-3.5 text-xs font-bold text-[#134E3A] hover:bg-[#EEF2EC] whitespace-nowrap shrink-0"
          >
            {pb.openWaterTab}
          </button>
        </div>
      </section>

      {/* LINE 4: 3-Column TODAY-ONLY Overview: Barometar | Vodostaj | Mesečeve mene */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {/* Card 1: Barometar & Vreme danas */}
        <article className="flex flex-col justify-between rounded-2xl border border-[#DDE3DA] bg-white p-5">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-[#47554E]">
                {t.conditions.barometerAndWeather} ({t.conditions.today})
              </h2>
              <div className="flex items-center gap-1.5">
                <span className="rounded-md bg-[#EEF2EC] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#134E3A]">
                  {locationSourceMode === 'gps'
                    ? 'GPS'
                    : locationSourceMode === 'city'
                      ? t.conditions.cityWord
                      : t.conditions.stationWord}
                </span>
                <button
                  type="button"
                  onClick={onRefreshWeather}
                  disabled={weatherLoading}
                  title={
                    weather?.fetchedAt
                      ? `${lang === 'sr' ? 'Osveži barometar i vreme · poslednje' : 'Refresh barometer & weather · last'} ${new Date(weather.fetchedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
                      : lang === 'sr'
                        ? 'Osveži barometar i vreme'
                        : 'Refresh barometer & weather'
                  }
                  className="inline-flex min-h-[30px] items-center gap-1 rounded-lg border border-[#DDE3DA] bg-[#F7F8F5] px-2 py-1 text-[11px] font-semibold text-[#134E3A] hover:bg-[#EEF2EC] disabled:opacity-60 whitespace-nowrap"
                >
                  <RefreshCw
                    className={`h-3 w-3 ${weatherLoading ? 'animate-spin' : ''}`}
                    aria-hidden="true"
                  />
                  <span>{lang === 'sr' ? 'Osveži' : 'Refresh'}</span>
                  {weather?.fetchedAt && (
                    <span className="font-mono text-[10px] text-[#5C6B63]">
                      {new Date(weather.fetchedAt).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  )}
                </button>
              </div>
            </div>

            {weather ? (
              <div className="mt-3">
                <div className="flex items-baseline gap-2">
                  <span className="font-mono text-3xl font-semibold tabular-nums text-[#141E19]">
                    {Math.round(weather.tempC)}°C
                  </span>
                  <span className="text-sm text-[#47554E]">{weather.weatherLabel}</span>
                </div>

                <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-[#EEF2EC] pt-3 text-xs">
                  <div>
                    <dt className="text-[#5C6B63]">{t.conditions.barometricPressure}</dt>
                    <dd className="mt-0.5 font-mono font-semibold tabular-nums text-[#141E19]">
                      {Math.round(weather.pressureHpa)} hPa · {translatePressureTrend(weather.pressureTrend, lang)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#5C6B63]">{t.conditions.wind}</dt>
                    <dd className="mt-0.5 flex items-center gap-1 font-mono font-semibold tabular-nums text-[#141E19]">
                      <Wind className="h-3.5 w-3.5 text-[#5C6B63]" aria-hidden="true" />
                      {Math.round(weather.windKmh)} km/h {formatWindDir(weather.windDirectionDeg)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#5C6B63]">{t.conditions.humidity}</dt>
                    <dd className="mt-0.5 font-mono font-semibold tabular-nums text-[#141E19]">
                      {weather.humidityPct}%
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#5C6B63]">{t.conditions.cloudCover}</dt>
                    <dd className="mt-0.5 font-mono font-semibold tabular-nums text-[#141E19]">
                      {weather.cloudCoverPct}%
                    </dd>
                  </div>
                </dl>

                {weather.hourly && weather.hourly.length > 1 && (
                  <HourlyBarometerWeatherDiagram hourly={weather.hourly} lang={lang} />
                )}
              </div>
            ) : (
              <div className="mt-4 space-y-2 text-sm text-[#5C6B63]">
                <p>{t.conditions.loadingCurrentWeather}</p>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => jumpToSubTab('vreme')}
            className="mt-4 min-h-[40px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 py-2 text-xs font-semibold text-[#134E3A] transition-colors hover:bg-[#EEF2EC]"
          >
            {pb.openWeatherTab}
          </button>
        </article>

        {/* Card 2: Vodostaj danas (strictly today, no 7d diagram) */}
        <article className="flex flex-col justify-between rounded-2xl border border-[#DDE3DA] bg-white p-5">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-[#47554E]">
                {t.conditions.waterLevelAndTemp} ({t.conditions.today})
              </h2>
              <div className="flex items-center gap-1.5">
                <span className="rounded-md bg-[#EEF2EC] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#134E3A]">
                  {station.dataSource?.includes('RHMZ') ? 'RHMZ' : t.conditions.stationWord}
                </span>
                {onRefreshRhmz ? (
                  <button
                    type="button"
                    onClick={() => onRefreshRhmz()}
                    disabled={rhmzLoading}
                    title={lang === 'sr' ? 'Osveži vodostaj voda' : 'Refresh river level'}
                    className="inline-flex min-h-[30px] items-center gap-1 rounded-lg border border-[#DDE3DA] bg-[#F7F8F5] px-2 py-1 text-[11px] font-semibold text-[#134E3A] hover:bg-[#EEF2EC] disabled:opacity-60 whitespace-nowrap"
                  >
                    <RefreshCw
                      className={`h-3 w-3 ${rhmzLoading ? 'animate-spin' : ''}`}
                      aria-hidden="true"
                    />
                    <span>{lang === 'sr' ? 'Osveži' : 'Refresh'}</span>
                  </button>
                ) : (
                  <Waves className="h-4 w-4 text-[#134E3A]" aria-hidden="true" />
                )}
              </div>
            </div>

            <div className="mt-3">
              <div className="flex items-baseline gap-2">
                <span className="font-mono text-3xl font-semibold tabular-nums text-[#141E19]">
                  {station.waterLevelCm} cm
                </span>
                <span
                  className={`font-mono text-sm font-semibold tabular-nums ${
                    station.waterLevelCm >= station.floodWarningCm
                      ? 'text-red-700'
                      : Math.abs(station.delta24hCm) >= station.rapidAlertThresholdCm
                        ? 'text-[#B45309]'
                        : 'text-[#134E3A]'
                  }`}
                >
                  {station.delta24hCm > 0 ? `+${station.delta24hCm}` : station.delta24hCm} cm / 24h
                </span>
              </div>
              <p className="mt-1.5 text-xs text-[#5C6B63]">
                <span className="font-semibold text-[#134E3A]">
                  {station.waterBodyType === 'lake'
                    ? wl.lake
                    : station.waterBodyType === 'tributary'
                      ? wl.tributary
                      : station.waterBodyType === 'canal'
                        ? wl.canal
                        : wl.river}
                </span>
                {station.parentRiver ? ` (${wl.tributaryOf} ${station.parentRiver})` : ''}
                {station.typicalDepthM ? ` · ${wl.depthLabel}: ~${station.typicalDepthM} m` : ''}
                {' · '}
                {station.river} ({station.station}
                {station.countryCode ? `, ${station.countryCode}` : ''}) ·{' '}
                {translateWaterTrend(station.trend, lang)}
              </p>

              <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-[#EEF2EC] pt-3 text-xs">
                <div>
                  <dt className="text-[#5C6B63]">{t.conditions.waterTemp}</dt>
                  <dd className="mt-0.5 flex items-center gap-1 font-mono font-semibold tabular-nums text-[#141E19]">
                    <Thermometer className="h-3.5 w-3.5 text-[#134E3A]" aria-hidden="true" />
                    {station.waterTempC.toFixed(1)} °C
                  </dd>
                </div>
                <div>
                  <dt className="text-[#5C6B63]">{t.conditions.clarity}</dt>
                  <dd className="mt-0.5 flex items-center gap-1 font-semibold text-[#141E19]">
                    <Droplets className="h-3.5 w-3.5 text-[#134E3A]" aria-hidden="true" />
                    {translateClarity(station.clarity, lang)}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#5C6B63]">{pb.floodLineLabel}</dt>
                  <dd className="mt-0.5 font-mono font-semibold tabular-nums text-[#92400E]">
                    {station.floodWarningCm} cm
                  </dd>
                </div>
                <div>
                  <dt className="text-[#5C6B63]">{t.rivers.liveDischargeLabel}</dt>
                  <dd className="mt-0.5 font-mono font-semibold tabular-nums text-[#134E3A]">
                    {station.dischargeM3s !== undefined ? `${station.dischargeM3s} m³/s` : '—'}
                  </dd>
                </div>
              </dl>

              <MiniWaterLevelDiagram station={station} lang={lang} />
            </div>
          </div>

          <button
            type="button"
            onClick={() => jumpToSubTab('vodostaj')}
            className="mt-4 min-h-[40px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 py-2 text-xs font-semibold text-[#134E3A] transition-colors hover:bg-[#EEF2EC]"
          >
            {pb.openWaterTab}
          </button>
        </article>

        {/* Card 3: Mesečeve mene danas sa 7d lunarnim i 24h solunarnim dijagramom */}
        <article className="flex flex-col justify-between rounded-2xl border border-[#DDE3DA] bg-white p-5">
          <div>
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-[#47554E]">
                {t.conditions.moonPhase} ({t.conditions.today})
              </h2>
              <Compass className="h-4 w-4 text-[#134E3A]" aria-hidden="true" />
            </div>

            <div className="mt-3 flex items-center gap-3.5">
              <MoonSvg phaseRatio={moon.phaseRatio} size={52} />
              <div>
                <p className="text-base font-bold text-[#141E19]">{moon.phaseName}</p>
                <p className="font-mono text-xs tabular-nums text-[#5C6B63]">
                  {t.conditions.illumination} {moon.illuminationPct}% · {t.conditions.day}{' '}
                  {moon.ageDays}
                </p>
              </div>
            </div>

            <dl className="mt-4 space-y-2 border-t border-[#EEF2EC] pt-3 text-xs">
              <div className="flex items-center justify-between">
                <dt className="text-[#5C6B63]">{t.conditions.solunarActivity}</dt>
                <dd className="font-semibold text-[#134E3A]">
                  {formatMoonRating(moon.fishingRating)}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-[#5C6B63]">{t.conditions.majorWindows}</dt>
                <dd className="font-mono font-semibold tabular-nums text-[#141E19]">
                  {moon.majorWindows[0]} · {moon.majorWindows[1]}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-[#5C6B63]">{pb.moonMinorPeriods}</dt>
                <dd className="font-mono font-semibold tabular-nums text-[#47554E]">
                  {moon.minorWindows[0]}
                </dd>
              </div>
            </dl>

            <MoonPhases7dDiagram
              selectedDayOffset={0}
              activeMoon={moon}
              lang={lang}
              locale={locale}
            />

            <p className="mt-2.5 text-xs leading-relaxed text-[#47554E]">{moon.advice}</p>
          </div>

          <button
            type="button"
            onClick={() => jumpToSubTab('mesec')}
            className="mt-4 min-h-[40px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 py-2 text-xs font-semibold text-[#134E3A] transition-colors hover:bg-[#EEF2EC]"
          >
            {pb.openMoonTab}
          </button>
        </article>
      </section>

      {/* LINE 5: Procena aktivnosti ribe po satima (danas) — right below the 3 cards */}
      <section className="rounded-2xl border border-[#DDE3DA] bg-white p-5 space-y-4">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <Activity className="h-5 w-5 text-[#134E3A]" aria-hidden="true" />
            <h2 className="font-display text-lg font-bold text-[#141E19]">
              {t.conditions.hourlyActivityTitle}
            </h2>
          </div>
          {peakSlot && (
            <p className="text-xs font-medium text-[#47554E]">
              {t.conditions.bestWindow}:{' '}
              <strong className="font-mono text-[#134E3A]">
                {peakSlot.timeLabel} ({peakSlot.activityScore}%)
              </strong>
            </p>
          )}
        </div>

        <div className="grid grid-cols-5 gap-2 sm:grid-cols-10">
          {hourlyActivity.slice(0, 10).map((slot) => (
            <div
              key={slot.timeLabel}
              className="flex flex-col items-center rounded-xl border border-[#EEF2EC] bg-[#F7F8F5] px-2 py-2.5"
            >
              <span className="font-mono text-[11px] tabular-nums text-[#5C6B63]">
                {slot.timeLabel}
              </span>
              <div className="mt-2 flex h-16 w-4 items-end overflow-hidden rounded-full bg-[#DDE3DA]">
                <div
                  style={{ height: `${slot.activityScore}%` }}
                  className={`w-full rounded-full transition-all ${
                    slot.activityScore >= 75
                      ? 'bg-[#134E3A]'
                      : slot.activityScore >= 55
                        ? 'bg-[#D97706]'
                        : 'bg-[#7A8A81]'
                  }`}
                />
              </div>
              <span className="mt-1.5 font-mono text-xs font-semibold tabular-nums text-[#141E19]">
                {slot.activityScore}%
              </span>
              <span className="font-mono text-[10px] tabular-nums text-[#5C6B63]">
                {Math.round(slot.tempC)}° · {Math.round(slot.pressureHpa)}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* LINE 6: Preporuka šta pecati za današnji dan (TODAY ONLY + link to 7d planner) */}
      <section className="space-y-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-display text-xl font-bold text-[#141E19]">
              {t.conditions.recommendationsTitle} ({t.conditions.today})
            </h2>
            <p className="text-sm text-[#47554E]">
              {t.conditions.recommendationsSubtitlePrefix} ({station.waterTempC.toFixed(1)} °C),{' '}
              {t.conditions.recommendationsSubtitleSuffix}
            </p>
          </div>

          <button
            type="button"
            onClick={() => jumpToSubTab('sta_loviti')}
            className="inline-flex min-h-[40px] items-center justify-center rounded-xl bg-[#134E3A] px-4 text-xs font-bold text-white hover:bg-[#0F3F2F] whitespace-nowrap shrink-0"
          >
            {pb.openWhatToFishTab}
          </button>
        </div>

        <div
          role="note"
          className="flex items-start gap-2.5 rounded-2xl border border-[#DDE3DA] bg-[#F7F8F5] px-4 py-3 text-xs leading-relaxed text-[#47554E]"
        >
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#134E3A]" aria-hidden="true" />
          <p>{WHAT_TO_FISH_DISCLAIMER[lang] || WHAT_TO_FISH_DISCLAIMER.sr}</p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {recommendations.map((rec, index) => {
            const compliance = checkCatchCompliance(
              rec.species,
              undefined,
              todayDate,
              lang,
              station.countryCode || 'RS'
            );
            const hasClosedSeason = compliance.warnings.length > 0;
            return (
              <article
                key={rec.species}
                className="rounded-2xl border border-[#DDE3DA] bg-white p-5 transition-colors hover:border-[#134E3A]/40"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="text-xs font-medium text-[#5C6B63]">
                      {t.conditions.recommendationPrefix} #{index + 1} · {t.conditions.activity}:{' '}
                      <strong className="text-[#134E3A]">
                        {formatActivityLevel(rec.activityLevel)}
                      </strong>
                    </div>
                    <h3 className="mt-1 font-display text-lg font-bold text-[#141E19]">
                      {translateSpecies(rec.species, lang)}
                    </h3>
                  </div>
                  <span className="font-mono text-lg font-semibold tabular-nums text-[#134E3A]">
                    {rec.score}%
                  </span>
                </div>

                {hasClosedSeason && (
                  <div className="mt-2.5 flex items-start gap-2 rounded-xl bg-[#FEF3C7] px-3 py-2 text-xs font-medium text-[#92400E]">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>
                      {compliance.warnings[0]} {t.conditions.closedSeasonAdviceSuffix}
                    </span>
                  </div>
                )}

                <p className="mt-2.5 text-sm leading-relaxed text-[#36443D]">{rec.reason}</p>

                <dl className="mt-4 space-y-2 border-t border-[#EEF2EC] pt-3 text-xs">
                  <div className="flex flex-col gap-0.5 sm:flex-row sm:justify-between sm:gap-4">
                    <dt className="font-medium text-[#5C6B63] shrink-0">{wl.targetDepth}</dt>
                    <dd className="font-mono font-semibold text-[#134E3A] sm:text-right">
                      {rec.targetDepth}
                    </dd>
                  </div>
                  <div className="flex flex-col gap-0.5 sm:flex-row sm:justify-between sm:gap-4">
                    <dt className="font-medium text-[#5C6B63] shrink-0">{wl.presentation}</dt>
                    <dd className="font-semibold text-[#141E19] sm:text-right">
                      {rec.presentation}
                    </dd>
                  </div>
                  <div className="flex flex-col gap-0.5 sm:flex-row sm:justify-between sm:gap-4">
                    <dt className="font-medium text-[#5C6B63] shrink-0">{wl.topBaits}</dt>
                    <dd className="font-semibold text-[#141E19] sm:text-right">
                      {rec.topBaits?.length ? rec.topBaits.join(' · ') : rec.recommendedBait}
                    </dd>
                  </div>
                  <div className="flex flex-col gap-0.5 sm:flex-row sm:justify-between sm:gap-4">
                    <dt className="font-medium text-[#5C6B63] shrink-0">{t.conditions.technique}</dt>
                    <dd className="font-semibold text-[#141E19] sm:text-right">{rec.technique}</dd>
                  </div>
                  <div className="flex flex-col gap-0.5 sm:flex-row sm:justify-between sm:gap-4">
                    <dt className="font-medium text-[#5C6B63] shrink-0">{t.conditions.bestSpot}</dt>
                    <dd className="font-semibold text-[#141E19] sm:text-right">{rec.bestSpot}</dd>
                  </div>
                  {compliance.regulation && (
                    <div className="flex flex-col gap-0.5 sm:flex-row sm:justify-between sm:gap-4">
                      <dt className="font-medium text-[#5C6B63] shrink-0">
                        {t.conditions.minSizeAndLimit}
                      </dt>
                      <dd className="font-mono font-semibold text-[#134E3A] sm:text-right">
                        {compliance.regulation.minLengthCm
                          ? `${t.conditions.minLabel} ${compliance.regulation.minLengthCm} cm${
                              compliance.regulation.maxLengthCm
                                ? ` – max ${compliance.regulation.maxLengthCm} cm`
                                : ''
                            } · `
                          : ''}
                        {compliance.regulation.dailyLimitText}
                      </dd>
                    </div>
                  )}
                </dl>
              </article>
            );
          })}
        </div>
      </section>

      {/* BOTTOM: Featured Country Sponsor Banner moved to bottom as requested */}
      <SponsorBannerSlot
        banners={sponsorBanners}
        activeCountryCode={activeCountryCode || station.countryCode || 'RS'}
        featuredCountryMode
        isAdmin={isAdmin}
        onOpenAdmin={onOpenAdmin}
      />

      <BreakDigestModal
        isOpen={breakDigestOpen}
        onClose={() => setBreakDigestOpen(false)}
        station={station}
        moon={moon}
        wardenReports={wardenReports}
        anglerReports={reports}
        shops={shops}
        associationPosts={associationPosts}
        forumPosts={forumPosts}
        userAssocIds={userAssocIds}
        onJumpToForumRoom={(room) => {
          setBreakDigestOpen(false);
          onJumpToForumRoom?.(room);
        }}
        feedings={feedings}
        notificationPrefs={notificationPrefs}
        onToggleNotificationPref={onToggleNotificationPref}
        alertSettings={alertSettings}
        onUpdateAlertSettings={onUpdateAlertSettings}
        classifiedAds={classifiedAds}
        onJumpToClassifieds={() => {
          setBreakDigestOpen(false);
          onJumpToClassifieds?.();
        }}
        activeCountryCode={activeCountryCode || station.countryCode || 'RS'}
        youtubers={youtubers}
        isSignedIn={isSignedIn}
        onReportYoutuber={onReportYoutuber}
      />
    </div>
  );
};
