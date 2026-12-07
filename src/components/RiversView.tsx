import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Globe2,
  Loader2,
  Minus,
  Plus,
  RefreshCw,
  Search,
  SlidersHorizontal,
  Thermometer,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import { getPhaseBText } from '../i18n/phaseBTranslations';
import { getPhaseCText } from '../i18n/phaseCTranslations';
import {
  translateClarity,
  translateRegion,
  translateSpecies,
} from '../i18n/translations';
import {
  getWaterAlertReason,
  RegionalWaterAlertEvaluation,
} from '../utils/weatherAndWaterAlerts';
import {
  buildCustomEuropeanStation,
  EuropeanLocationResult,
  fetchLiveRiverDischarge,
  searchEuropeanLocations,
} from '../services/europeanRiversService';
import {
  EuropeRegion,
  LangRecord,
  RiverStation,
  WaterClarity,
  WeatherSnapshot,
} from '../types/fishing';

const RIVERS_EXTRA: LangRecord<
  {
    serbiaSource: string;
    loadingRhmz: string;
    refreshRhmz: string;
    sourcePrefix: string;
    typeAll: string;
    typeRiver: string;
    typeTributary: string;
    typeLake: string;
    typeCanal: string;
    tributaryOf: string;
    depthLabel: string;
    minLabel: string;
    maxLabel: string;
    avgLabel: string;
    floodLimit: string;
  }
> = {
  sr: {
    serbiaSource: 'Sinhronizacija:',
    loadingRhmz: 'Učitavam RHMZ & EU Atlas...',
    refreshRhmz: 'Osveži RHMZ & EU Atlas',
    sourcePrefix: 'Izvor:',
    typeAll: 'Sve vode',
    typeRiver: 'Reke',
    typeTributary: 'Pritoke',
    typeLake: 'Jezera',
    typeCanal: 'Kanali',
    tributaryOf: 'Pritoka',
    depthLabel: 'Dubina',
    minLabel: '7d Min',
    maxLabel: '7d Max',
    avgLabel: 'Prosek',
    floodLimit: 'Odbrana',
  },
  en: {
    serbiaSource: 'Live sync:',
    loadingRhmz: 'Loading RHMZ & EU Atlas...',
    refreshRhmz: 'Refresh RHMZ & EU Atlas',
    sourcePrefix: 'Source:',
    typeAll: 'All waters',
    typeRiver: 'Rivers',
    typeTributary: 'Tributaries',
    typeLake: 'Lakes',
    typeCanal: 'Canals',
    tributaryOf: 'Tributary of',
    depthLabel: 'Depth',
    minLabel: '7d Min',
    maxLabel: '7d Max',
    avgLabel: 'Avg',
    floodLimit: 'Flood line',
  },
  de: {
    serbiaSource: 'Live-Abgleich:',
    loadingRhmz: 'Lade RHMZ & EU-Atlas...',
    refreshRhmz: 'RHMZ & EU-Atlas aktualisieren',
    sourcePrefix: 'Quelle:',
    typeAll: 'Alle Gewässer',
    typeRiver: 'Flüsse',
    typeTributary: 'Nebenflüsse',
    typeLake: 'Seen',
    typeCanal: 'Kanäle',
    tributaryOf: 'Zufluss',
    depthLabel: 'Tiefe',
    minLabel: '7T Min',
    maxLabel: '7T Max',
    avgLabel: 'Ø Pegel',
    floodLimit: 'Meldehöhe',
  },
  sk: {
    serbiaSource: 'Synchronizácia:',
    loadingRhmz: 'Načítavam RHMZ & EÚ atlas...',
    refreshRhmz: 'Obnoviť RHMZ & EÚ atlas',
    sourcePrefix: 'Zdroj:',
    typeAll: 'Všetky vody',
    typeRiver: 'Rieky',
    typeTributary: 'Prítoky',
    typeLake: 'Jazerá',
    typeCanal: 'Kanály',
    tributaryOf: 'Prítok',
    depthLabel: 'Hĺbka',
    minLabel: '7d Min',
    maxLabel: '7d Max',
    avgLabel: 'Priemer',
    floodLimit: 'Limit',
  },
  hu: {
    serbiaSource: 'Élő szinkron:',
    loadingRhmz: 'RHMZ & EU Atlasz betöltése...',
    refreshRhmz: 'RHMZ & EU Atlasz frissítése',
    sourcePrefix: 'Forrás:',
    typeAll: 'Minden víz',
    typeRiver: 'Folyók',
    typeTributary: 'Mellékfolyók',
    typeLake: 'Tavak',
    typeCanal: 'Csatornák',
    tributaryOf: 'Mellékága',
    depthLabel: 'Mélység',
    minLabel: '7n Min',
    maxLabel: '7n Max',
    avgLabel: 'Átlag',
    floodLimit: 'Készültség',
  },
  fr: {
    serbiaSource: 'Synchro :',
    loadingRhmz: 'Chargement RHMZ & Atlas UE...',
    refreshRhmz: 'Actualiser RHMZ & Atlas UE',
    sourcePrefix: 'Source :',
    typeAll: 'Toutes les eaux',
    typeRiver: 'Fleuves',
    typeTributary: 'Affluents',
    typeLake: 'Lacs',
    typeCanal: 'Canaux',
    tributaryOf: 'Affluent de',
    depthLabel: 'Profondeur',
    minLabel: 'Min 7j',
    maxLabel: 'Max 7j',
    avgLabel: 'Moy.',
    floodLimit: 'Seuil crue',
  },
  es: {
    serbiaSource: 'Sincronización:',
    loadingRhmz: 'Cargando RHMZ y Atlas UE...',
    refreshRhmz: 'Actualizar RHMZ y Atlas UE',
    sourcePrefix: 'Fuente:',
    typeAll: 'Todas las aguas',
    typeRiver: 'Ríos',
    typeTributary: 'Afluentes',
    typeLake: 'Lagos',
    typeCanal: 'Canales',
    tributaryOf: 'Afluente de',
    depthLabel: 'Profundidad',
    minLabel: 'Mín 7d',
    maxLabel: 'Máx 7d',
    avgLabel: 'Media',
    floodLimit: 'Alerta',
  },
  it: {
    serbiaSource: 'Sincronia:',
    loadingRhmz: 'Caricamento RHMZ & Atlante UE...',
    refreshRhmz: 'Aggiorna RHMZ & Atlante UE',
    sourcePrefix: 'Fonte:',
    typeAll: 'Tutte le acque',
    typeRiver: 'Fiumi',
    typeTributary: 'Affluenti',
    typeLake: 'Laghi',
    typeCanal: 'Canali',
    tributaryOf: 'Affluente di',
    depthLabel: 'Profondità',
    minLabel: 'Min 7g',
    maxLabel: 'Max 7g',
    avgLabel: 'Media',
    floodLimit: 'Soglia',
  },
  other: {
    serbiaSource: 'Live sync:',
    loadingRhmz: 'Loading RHMZ & EU Atlas...',
    refreshRhmz: 'Refresh RHMZ & EU Atlas',
    sourcePrefix: 'Source:',
    typeAll: 'All waters',
    typeRiver: 'Rivers',
    typeTributary: 'Tributaries',
    typeLake: 'Lakes',
    typeCanal: 'Canals',
    tributaryOf: 'Tributary of',
    depthLabel: 'Depth',
    minLabel: '7d Min',
    maxLabel: '7d Max',
    avgLabel: 'Avg',
    floodLimit: 'Flood line',
  },
};

interface RiversViewProps {
  stations: RiverStation[];
  activeStationId: string;
  onSelectStation: (stationId: string) => void;
  onAddCustomStation: (station: RiverStation) => void;
  onUpdateStationObservation: (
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
  ) => void;
  weather?: WeatherSnapshot | null;
  rhmzSourceLabel?: string | null;
  rhmzLoading?: boolean;
  onRefreshRhmz?: () => Promise<void> | void;
  regionalWaterAlert?: RegionalWaterAlertEvaluation;
}

const REGION_FILTERS: (EuropeRegion | 'all')[] = [
  'all',
  'balkan',
  'central',
  'western',
  'southern',
  'northern_eastern',
];

function buildMiniChartPaths(s: RiverStation) {
  const pts = s.history7d.map((p, idx) =>
    idx === s.history7d.length - 1
      ? { ...p, levelCm: s.waterLevelCm, waterTempC: s.waterTempC }
      : p
  );
  const vals = pts.map((p) => p.levelCm);
  const rawMin = Math.min(...vals);
  const rawMax = Math.max(...vals);
  const padRange = Math.max(10, Math.round((rawMax - rawMin) * 0.25));
  const min = rawMin - padRange;
  const max = rawMax + padRange;
  const span = Math.max(8, max - min);
  const w = 260;
  const h = 84;
  const padL = 10;
  const padR = 10;
  const padT = 14;
  const padB = 18;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;

  const coords = pts.map((p, i) => ({
    ...p,
    x: padL + (i / Math.max(1, pts.length - 1)) * plotW,
    y: h - padB - ((p.levelCm - min) / span) * plotH,
  }));

  let linePath = '';
  if (coords.length > 0) {
    linePath = `M ${coords[0].x.toFixed(1)} ${coords[0].y.toFixed(1)}`;
    for (let i = 0; i < coords.length - 1; i++) {
      const p0 = coords[i];
      const p1 = coords[i + 1];
      const midX = ((p0.x + p1.x) / 2).toFixed(1);
      linePath += ` C ${midX} ${p0.y.toFixed(1)}, ${midX} ${p1.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
    }
  }
  const baseY = h - padB;
  const areaPath =
    coords.length > 0
      ? `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${baseY} L ${coords[0].x.toFixed(1)} ${baseY} Z`
      : '';

  const accent =
    s.waterLevelCm >= s.floodWarningCm
      ? '#DC2626'
      : s.trend === 'porast'
        ? '#B45309'
        : s.trend === 'opadanje'
          ? '#0284C7'
          : '#134E3A';

  return { w, h, coords, linePath, areaPath, accent, rawMin, rawMax };
}

export const RiversView: React.FC<RiversViewProps> = ({
  stations,
  activeStationId,
  onSelectStation,
  onAddCustomStation,
  onUpdateStationObservation,
  rhmzSourceLabel,
  rhmzLoading = false,
  onRefreshRhmz,
  regionalWaterAlert,
}) => {
  const { t, lang } = useI18n();
  const pb = getPhaseBText(lang);
  const pc = getPhaseCText(lang);
  const rExtra = RIVERS_EXTRA[lang] || RIVERS_EXTRA.en;
  const activeStation = stations.find((s) => s.id === activeStationId) || stations[0];
  const [editingId, setEditingId] = useState<string | null>(null);
  const [regionFilter, setRegionFilter] = useState<EuropeRegion | 'all'>('all');
  const [waterTypeFilter, setWaterTypeFilter] = useState<
    'all' | 'river' | 'tributary' | 'lake' | 'canal'
  >('all');
  const [stationSearch, setStationSearch] = useState('');
  const [hoveredChartIdx, setHoveredChartIdx] = useState<number | null>(null);

  // Live Open-Meteo Europe river/town search state
  const [europeQuery, setEuropeQuery] = useState('');
  const [europeSearching, setEuropeSearching] = useState(false);
  const [europeResults, setEuropeResults] = useState<EuropeanLocationResult[]>([]);
  const [europeMsg, setEuropeMsg] = useState<string | null>(null);
  const [addingLocationId, setAddingLocationId] = useState<string | null>(null);
  const [hydroRefreshing, setHydroRefreshing] = useState(false);

  const rapidAlerts = useMemo(() => {
    const alerting = stations.filter((s) => getWaterAlertReason(s) !== null);
    const seenAnchors = new Set<string>();
    const deduped: RiverStation[] = [];
    // Prioritize active station first, then direct RHMZ/EU gauges, avoiding duplicate interpolated mirrors
    const ordered = [...alerting].sort((a, b) => {
      const aActive = a.id === activeStation.id ? 0 : 1;
      const bActive = b.id === activeStation.id ? 0 : 1;
      if (aActive !== bActive) return aActive - bActive;
      const aDirect = !a.upstreamRhmzId && !a.downstreamRhmzId ? 0 : 1;
      const bDirect = !b.upstreamRhmzId && !b.downstreamRhmzId ? 0 : 1;
      return aDirect - bDirect;
    });
    for (const s of ordered) {
      const isDirect = !s.upstreamRhmzId && !s.downstreamRhmzId;
      const anchorKey = s.upstreamRhmzId || s.downstreamRhmzId || s.id;
      if (s.id !== activeStation.id && !isDirect && seenAnchors.has(anchorKey)) continue;
      seenAnchors.add(anchorKey);
      deduped.push(s);
    }
    return deduped;
  }, [stations, activeStation.id]);

  const visibleStations = useMemo(() => {
    const q = stationSearch.trim().toLowerCase();
    return stations.filter((s) => {
      if (regionFilter !== 'all' && (s.region || 'balkan') !== regionFilter) {
        return false;
      }
      const wType = s.waterBodyType || 'river';
      if (waterTypeFilter !== 'all' && wType !== waterTypeFilter) {
        return false;
      }
      if (q) {
        const hay =
          `${s.river} ${s.station} ${s.parentRiver || ''} ${s.countryName || ''} ${s.countryCode || ''}`.toLowerCase();
        return hay.includes(q);
      }
      return true;
    });
  }, [stations, regionFilter, waterTypeFilter, stationSearch]);

  // Select 4 most interesting related rivers & tributaries for the 2x2 comparative grid
  const relatedFourStations = useMemo(() => {
    const others = stations.filter((s) => s.id !== activeStation.id);
    const activeRiverLower = activeStation.river.toLowerCase();
    const activeParentLower = (activeStation.parentRiver || '').toLowerCase();

    const scored = others.map((s) => {
      let score = 0;
      const rLower = s.river.toLowerCase();
      const pLower = (s.parentRiver || '').toLowerCase();
      // Direct tributary or parent river relationship gets top priority
      if (pLower && pLower === activeRiverLower) score += 50;
      if (activeParentLower && rLower === activeParentLower) score += 45;
      if (activeParentLower && pLower && pLower === activeParentLower) score += 35;
      // Same country
      if (s.countryCode && s.countryCode === activeStation.countryCode) score += 25;
      // Same region
      if (s.region && s.region === activeStation.region) score += 12;
      // Prefer different river names for visual diversity
      if (rLower !== activeRiverLower) score += 18;
      // Slight boost for tributaries & active delta
      if (s.waterBodyType === 'tributary') score += 8;
      if (Math.abs(s.delta24hCm) >= 8) score += 4;
      return { station: s, score };
    });

    scored.sort((a, b) => b.score - a.score);

    const picked: RiverStation[] = [];
    const usedRivers = new Set<string>([activeRiverLower]);
    for (const item of scored) {
      if (picked.length >= 4) break;
      const rl = item.station.river.toLowerCase();
      if (!usedRivers.has(rl)) {
        picked.push(item.station);
        usedRivers.add(rl);
      }
    }
    // Fill up to 4 if fewer than 4 distinct rivers exist
    for (const item of scored) {
      if (picked.length >= 4) break;
      if (!picked.some((p) => p.id === item.station.id)) {
        picked.push(item.station);
      }
    }
    return picked;
  }, [stations, activeStation]);

  const chartData = useMemo(() => {
    const pts = activeStation.history7d.map((p, idx) =>
      idx === activeStation.history7d.length - 1
        ? { ...p, levelCm: activeStation.waterLevelCm, waterTempC: activeStation.waterTempC }
        : p
    );
    const vals = pts.map((p) => p.levelCm);
    const rawMin = Math.min(...vals);
    const rawMax = Math.max(...vals);
    const rawAvg = Math.round(vals.reduce((s, v) => s + v, 0) / Math.max(1, vals.length));
    const padRange = Math.max(18, Math.round((rawMax - rawMin) * 0.25));
    const min = rawMin - padRange;
    const max = rawMax + padRange;
    const span = Math.max(12, max - min);
    const w = 640;
    const h = 212;
    const padLeft = 46;
    const padRight = 38;
    const padTop = 26;
    const padBottom = 30;
    const plotW = w - padLeft - padRight;
    const plotH = h - padTop - padBottom;

    const tVals = pts.map((p) => p.waterTempC);
    const tMinRaw = Math.min(...tVals);
    const tMaxRaw = Math.max(...tVals);
    const tMin = tMinRaw - 1.5;
    const tMax = tMaxRaw + 1.5;
    const tSpan = Math.max(3, tMax - tMin);

    const coords = pts.map((p, i) => {
      const x = padLeft + (i / Math.max(1, pts.length - 1)) * plotW;
      const y = h - padBottom - ((p.levelCm - min) / span) * plotH;
      const yTemp = h - padBottom - ((p.waterTempC - tMin) / tSpan) * plotH;
      return { ...p, x, y, yTemp };
    });

    let smoothLinePath = '';
    let smoothTempPath = '';
    if (coords.length > 0) {
      smoothLinePath = `M ${coords[0].x.toFixed(1)} ${coords[0].y.toFixed(1)}`;
      smoothTempPath = `M ${coords[0].x.toFixed(1)} ${coords[0].yTemp.toFixed(1)}`;
      for (let i = 0; i < coords.length - 1; i++) {
        const p0 = coords[i];
        const p1 = coords[i + 1];
        const midX = ((p0.x + p1.x) / 2).toFixed(1);
        smoothLinePath += ` C ${midX} ${p0.y.toFixed(1)}, ${midX} ${p1.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
        smoothTempPath += ` C ${midX} ${p0.yTemp.toFixed(1)}, ${midX} ${p1.yTemp.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.yTemp.toFixed(1)}`;
      }
    }
    const baseY = h - padBottom;
    const areaPath =
      coords.length > 0
        ? `${smoothLinePath} L ${coords[coords.length - 1].x.toFixed(1)} ${baseY} L ${coords[0].x.toFixed(1)} ${baseY} Z`
        : '';

    const yTicks = [0, 0.33, 0.66, 1].map((ratio) => {
      const value = Math.round(min + ratio * span);
      const tempVal = Number((tMin + ratio * tSpan).toFixed(1));
      const y = h - padBottom - ratio * plotH;
      return { value, tempVal, y };
    });

    const floodY =
      activeStation.floodWarningCm >= min && activeStation.floodWarningCm <= max + 20
        ? Math.max(padTop, h - padBottom - ((activeStation.floodWarningCm - min) / span) * plotH)
        : null;

    const accentColor =
      activeStation.waterLevelCm >= activeStation.floodWarningCm
        ? '#DC2626'
        : activeStation.trend === 'porast'
          ? '#B45309'
          : activeStation.trend === 'opadanje'
            ? '#0284C7'
            : '#134E3A';

    return {
      coords,
      linePath: smoothLinePath,
      tempPath: smoothTempPath,
      areaPath,
      w,
      h,
      padLeft,
      padRight,
      padTop,
      padBottom,
      yTicks,
      floodY,
      rawMin,
      rawMax,
      rawAvg,
      tMinRaw,
      tMaxRaw,
      accentColor,
    };
  }, [activeStation]);

  const handleEuropeSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!europeQuery.trim()) return;
    setEuropeSearching(true);
    setEuropeMsg(null);
    setEuropeResults([]);
    try {
      const res = await searchEuropeanLocations(europeQuery, lang);
      if (res.length === 0) {
        setEuropeMsg(t.rivers.europeNoResults);
      }
      setEuropeResults(res);
    } catch {
      setEuropeMsg(t.rivers.europeSearchOffline);
    } finally {
      setEuropeSearching(false);
    }
  };

  const handlePickEuropeLocation = async (loc: EuropeanLocationResult) => {
    setAddingLocationId(loc.id);
    try {
      const hydro = await fetchLiveRiverDischarge(loc.lat, loc.lng).catch(() => null);
      const customStation = buildCustomEuropeanStation(loc, hydro);
      onAddCustomStation(customStation);
      setEuropeResults([]);
      setEuropeQuery('');
      setRegionFilter('all');
    } finally {
      setAddingLocationId(null);
    }
  };

  const handleRefreshActiveHydro = async () => {
    setHydroRefreshing(true);
    try {
      const hydro = await fetchLiveRiverDischarge(
        activeStation.lat,
        activeStation.lng,
        activeStation.waterTempC
      );
      if (hydro) {
        onUpdateStationObservation(activeStation.id, {
          dischargeM3s: hydro.dischargeM3s,
          waterLevelCm: hydro.waterLevelCm,
          delta24hCm: hydro.delta24hCm,
          trend: hydro.trend,
          history7d: hydro.history7d,
        });
      }
    } finally {
      setHydroRefreshing(false);
    }
  };

  const renderTrendIcon = (trend: RiverStation['trend']) => {
    if (trend === 'porast') return <TrendingUp className="h-4 w-4 text-[#B45309]" aria-hidden="true" />;
    if (trend === 'opadanje') return <TrendingDown className="h-4 w-4 text-[#0284C7]" aria-hidden="true" />;
    return <Minus className="h-4 w-4 text-[#5C6B63]" aria-hidden="true" />;
  };

  return (
    <div className="space-y-6">
      {/* Header & Refresh */}
      <section className="flex flex-col gap-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl font-bold text-[#141E19]">{t.rivers.title}</h1>
            <p className="text-sm text-[#47554E]">{t.rivers.subtitle}</p>
            {rhmzSourceLabel && (
              <p className="mt-1 text-xs font-medium text-[#134E3A]">
                {rExtra.serbiaSource} {rhmzSourceLabel}
              </p>
            )}
          </div>
          {onRefreshRhmz && (
            <button
              type="button"
              onClick={() => onRefreshRhmz()}
              disabled={rhmzLoading}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#134E3A]/30 bg-white px-3.5 text-xs font-semibold text-[#134E3A] hover:bg-[#EEF2EC] disabled:opacity-60 whitespace-nowrap shrink-0"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${rhmzLoading ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              {rhmzLoading ? rExtra.loadingRhmz : rExtra.refreshRhmz}
            </button>
          )}
        </div>

        {/* Regional / GPS-Scoped Rapid Water-Rise Alert Banner */}
        {regionalWaterAlert && (
          <div
            className={`rounded-2xl border px-4 py-3 text-xs flex flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between ${
              regionalWaterAlert.level === 'red'
                ? 'border-[#FCA5A5] bg-[#FEF2F2] text-[#991B1B]'
                : regionalWaterAlert.level === 'yellow'
                  ? 'border-[#FCD34D] bg-[#FFFBEB] text-[#92400E]'
                  : 'border-[#DDE3DA] bg-[#F7F8F5] text-[#36443D]'
            }`}
          >
            <div className="space-y-0.5">
              <p className="font-bold flex items-center gap-1.5">
                {regionalWaterAlert.level !== 'none' && (
                  <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                )}
                <span>
                  {pc.alertRegionBadge}: {regionalWaterAlert.regionLabel}
                </span>
              </p>
              <p className="text-[11px] opacity-90">
                {regionalWaterAlert.isGpsScoped
                  ? pc.alertGpsScopedNote
                  : pc.alertStationScopedNote}
              </p>
            </div>
            {regionalWaterAlert.alertingStations.length > 0 ? (
              <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                <span className="text-[11px] font-semibold">{pc.alertNearbyStationsLabel}:</span>
                {regionalWaterAlert.alertingStations.slice(0, 3).map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => onSelectStation(st.id)}
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-bold tabular-nums transition-opacity hover:opacity-90 ${
                      st.level === 'red'
                        ? 'bg-[#DC2626] text-white'
                        : 'bg-[#D97706] text-white'
                    }`}
                  >
                    {st.river} · {st.station}: {st.waterLevelCm} cm (
                    {st.delta24hCm >= 0 ? `+${st.delta24hCm}` : st.delta24hCm} cm/24h)
                  </button>
                ))}
              </div>
            ) : (
              <span className="text-[11px] font-semibold text-[#134E3A] shrink-0">
                {pc.alertAllCalmRegion}
              </span>
            )}
          </div>
        )}

        {/* Region filters + Local station filter */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-1 rounded-xl bg-[#EEF2EC] p-1">
            {REGION_FILTERS.map((reg) => {
              const count =
                reg === 'all'
                  ? stations.length
                  : stations.filter((s) => (s.region || 'balkan') === reg).length;
              return (
                <button
                  key={reg}
                  type="button"
                  onClick={() => setRegionFilter(reg)}
                  className={`min-h-[34px] rounded-lg px-2.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    regionFilter === reg ? 'bg-white text-[#134E3A] shadow-sm' : 'text-[#47554E]'
                  }`}
                >
                  {translateRegion(reg, lang)} ({count})
                </button>
              );
            })}
          </div>

          <div className="relative sm:w-72">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#5C6B63]"
              aria-hidden="true"
            />
            <input
              type="text"
              value={stationSearch}
              onChange={(e) => setStationSearch(e.target.value)}
              placeholder={t.rivers.searchPlaceholder}
              className="min-h-[40px] w-full rounded-xl border border-[#DDE3DA] bg-white pl-9 pr-3 text-xs text-[#141E19] focus:border-[#134E3A] focus:outline-none"
            />
          </div>
        </div>

        {/* Water body type filter */}
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: 'all', label: rExtra.typeAll },
              { id: 'river', label: rExtra.typeRiver },
              { id: 'tributary', label: rExtra.typeTributary },
              { id: 'lake', label: rExtra.typeLake },
              { id: 'canal', label: rExtra.typeCanal },
            ] as const
          ).map((wt) => {
            const cnt =
              wt.id === 'all'
                ? stations.length
                : stations.filter((s) => (s.waterBodyType || 'river') === wt.id).length;
            return (
              <button
                key={wt.id}
                type="button"
                onClick={() => setWaterTypeFilter(wt.id)}
                className={`min-h-[34px] rounded-xl border px-3 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  waterTypeFilter === wt.id
                    ? 'border-[#134E3A] bg-[#134E3A] text-white'
                    : 'border-[#DDE3DA] bg-white text-[#47554E] hover:bg-[#EEF2EC]'
                }`}
              >
                {wt.label} ({cnt})
              </button>
            );
          })}
        </div>
      </section>

      {/* Rapid Rise / Flood Alerts */}
      {rapidAlerts.length > 0 && (
        <section
          aria-label={t.rivers.rapidAlertsTitle}
          className="rounded-2xl border border-[#B45309]/35 bg-[#FEF3C7] p-4 space-y-2"
        >
          <div className="flex items-center gap-2 text-sm font-bold text-[#92400E]">
            <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{t.rivers.rapidAlertsTitle}</span>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {rapidAlerts.map((alertStation) => {
              const isFlood = alertStation.waterLevelCm >= alertStation.floodWarningCm;
              return (
                <button
                  key={alertStation.id}
                  type="button"
                  onClick={() => onSelectStation(alertStation.id)}
                  className={`flex items-center justify-between rounded-xl px-3 py-2 text-left text-xs transition-colors ${
                    isFlood ? 'bg-red-50 hover:bg-red-100 border border-red-300' : 'bg-white/85 hover:bg-white'
                  }`}
                >
                  <span className="font-semibold text-[#141E19]">
                    {alertStation.river} — {alertStation.station}
                  </span>
                  <span
                    className={`font-mono font-bold tabular-nums shrink-0 ml-2 ${
                      isFlood ? 'text-red-700' : 'text-[#B45309]'
                    }`}
                  >
                    {alertStation.waterLevelCm} cm ·{' '}
                    {alertStation.delta24hCm > 0
                      ? `+${alertStation.delta24hCm}`
                      : alertStation.delta24hCm}{' '}
                    cm/24h
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Main Upgraded 7-Day Interactive Water Level Diagram */}
      <section className="rounded-2xl border border-[#DDE3DA] bg-white p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-bold text-[#141E19]">
              {t.rivers.chartTitle}: {activeStation.river} — {activeStation.station}
              {activeStation.countryCode ? ` (${activeStation.countryCode})` : ''}
            </h2>
            <p className="text-xs text-[#5C6B63]">
              {t.rivers.last7Days} · {t.rivers.current}:{' '}
              <strong className="font-mono text-[#141E19]">{activeStation.waterLevelCm} cm</strong>{' '}
              <span
                className={`font-mono font-semibold ${
                  activeStation.waterLevelCm >= activeStation.floodWarningCm
                    ? 'text-red-700'
                    : activeStation.delta24hCm >= 5
                      ? 'text-[#B45309]'
                      : activeStation.delta24hCm <= -5
                        ? 'text-[#0284C7]'
                        : 'text-[#134E3A]'
                }`}
              >
                ({activeStation.delta24hCm > 0 ? `+${activeStation.delta24hCm}` : activeStation.delta24hCm} cm)
              </span>{' '}
              {activeStation.dischargeM3s !== undefined && (
                <>
                  · {t.rivers.liveDischargeLabel}:{' '}
                  <strong className="font-mono text-[#134E3A]">
                    {activeStation.dischargeM3s} m³/s
                  </strong>{' '}
                </>
              )}
              · {t.rivers.alertThreshold}: ±{activeStation.rapidAlertThresholdCm} cm/24h
              {activeStation.dataSource ? ` · ${rExtra.sourcePrefix} ${activeStation.dataSource}` : ''}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleRefreshActiveHydro}
              disabled={hydroRefreshing}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs font-semibold text-[#134E3A] hover:bg-[#EEF2EC] disabled:opacity-60 whitespace-nowrap shrink-0"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${hydroRefreshing ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              {hydroRefreshing ? t.rivers.fetchingHydro : t.rivers.fetchLiveHydro}
            </button>
            <span className="font-mono text-sm font-semibold tabular-nums text-[#134E3A] whitespace-nowrap">
              {activeStation.waterTempC.toFixed(1)} °C {t.rivers.waterLabel}
            </span>
          </div>
        </div>

        {/* Chart KPI Summary Strip */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#EEF2EC] bg-[#F7F8F5] px-3.5 py-2 text-xs">
          <div className="flex flex-wrap items-center gap-3 sm:gap-5 font-mono tabular-nums">
            <span className="text-[#47554E]">
              {rExtra.minLabel}: <strong className="text-[#141E19]">{chartData.rawMin} cm</strong>
            </span>
            <span className="text-[#47554E]">
              {rExtra.avgLabel}: <strong className="text-[#134E3A]">{chartData.rawAvg} cm</strong>
            </span>
            <span className="text-[#47554E]">
              {rExtra.maxLabel}: <strong className="text-[#141E19]">{chartData.rawMax} cm</strong>
            </span>
            <span className="text-[#92400E]">
              {rExtra.floodLimit}: <strong>{activeStation.floodWarningCm} cm</strong>
            </span>
            <span className="inline-flex items-center gap-1 text-[#0284C7]">
              <span className="h-2 w-2 rounded-full bg-[#0284C7]" aria-hidden="true" />
              {chartData.tMinRaw.toFixed(1)}–{chartData.tMaxRaw.toFixed(1)} °C
            </span>
          </div>

          {hoveredChartIdx !== null && chartData.coords[hoveredChartIdx] && (
            <div className="font-mono text-xs font-semibold text-[#141E19] tabular-nums">
              {hoveredChartIdx === chartData.coords.length - 1
                ? t.conditions.today
                : chartData.coords[hoveredChartIdx].dayLabel}{' '}
              · <span className="text-[#134E3A]">{chartData.coords[hoveredChartIdx].levelCm} cm</span> ·{' '}
              {chartData.coords[hoveredChartIdx].waterTempC.toFixed(1)} °C
            </div>
          )}
        </div>

        <div className="w-full overflow-x-auto">
          <svg
            viewBox={`0 0 ${chartData.w} ${chartData.h}`}
            className="h-56 w-full min-w-[400px] select-none"
            role="img"
            aria-label={`${t.rivers.chartTitle} ${activeStation.river} ${activeStation.station}`}
            onMouseLeave={() => setHoveredChartIdx(null)}
          >
            <defs>
              <linearGradient id="waterAreaGradMain" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={chartData.accentColor} stopOpacity="0.32" />
                <stop offset="100%" stopColor={chartData.accentColor} stopOpacity="0.02" />
              </linearGradient>
            </defs>

            {chartData.yTicks.map((tick, idx) => (
              <g key={idx}>
                <line
                  x1={chartData.padLeft}
                  y1={tick.y}
                  x2={chartData.w - chartData.padRight}
                  y2={tick.y}
                  stroke="#DDE3DA"
                  strokeDasharray="3 3"
                  strokeWidth="1"
                />
                <text
                  x={chartData.padLeft - 6}
                  y={tick.y + 3}
                  textAnchor="end"
                  className="fill-[#5C6B63] font-mono text-[9px] tabular-nums"
                >
                  {tick.value}
                </text>
                <text
                  x={chartData.w - chartData.padRight + 6}
                  y={tick.y + 3}
                  textAnchor="start"
                  className="fill-[#0284C7] font-mono text-[9px] tabular-nums"
                >
                  {tick.tempVal.toFixed(0)}°C
                </text>
              </g>
            ))}

            {chartData.floodY !== null && (
              <g>
                <line
                  x1={chartData.padLeft}
                  y1={chartData.floodY}
                  x2={chartData.w - chartData.padRight}
                  y2={chartData.floodY}
                  stroke="#DC2626"
                  strokeDasharray="5 4"
                  strokeWidth="1.5"
                />
                <text
                  x={chartData.w - chartData.padRight}
                  y={chartData.floodY - 5}
                  textAnchor="end"
                  className="fill-[#DC2626] font-mono text-[9px] font-bold"
                >
                  {rExtra.floodLimit}: {activeStation.floodWarningCm} cm
                </text>
              </g>
            )}

            <path d={chartData.areaPath} fill="url(#waterAreaGradMain)" />
            <path
              d={chartData.linePath}
              fill="none"
              stroke={chartData.accentColor}
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d={chartData.tempPath}
              fill="none"
              stroke="#0284C7"
              strokeWidth="2"
              strokeDasharray="4 3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {chartData.coords.map((pt, i) => {
              const isSelected = hoveredChartIdx === i;
              const isLast = i === chartData.coords.length - 1;
              return (
                <g
                  key={i}
                  onMouseEnter={() => setHoveredChartIdx(i)}
                  onClick={() => setHoveredChartIdx(i)}
                  className="cursor-pointer"
                >
                  {isSelected && (
                    <line
                      x1={pt.x}
                      y1={chartData.padTop}
                      x2={pt.x}
                      y2={chartData.h - chartData.padBottom}
                      stroke={chartData.accentColor}
                      strokeDasharray="2 3"
                      strokeOpacity="0.45"
                    />
                  )}
                  <circle cx={pt.x} cy={pt.y} r="14" fill="transparent" />
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={isSelected || isLast ? 5.2 : 3.8}
                    fill={isSelected ? chartData.accentColor : '#FFFFFF'}
                    stroke={chartData.accentColor}
                    strokeWidth="2.5"
                  />
                  <text
                    x={pt.x}
                    y={pt.y - 11}
                    textAnchor="middle"
                    className={`font-mono text-[10px] font-semibold ${
                      isSelected || isLast ? 'fill-[#141E19]' : 'fill-[#47554E]'
                    }`}
                  >
                    {pt.levelCm}
                  </text>
                  <text
                    x={pt.x}
                    y={chartData.h - 8}
                    textAnchor="middle"
                    className={`font-mono text-[10px] ${
                      isSelected || isLast ? 'fill-[#141E19] font-bold' : 'fill-[#5C6B63]'
                    }`}
                  >
                    {isLast ? t.conditions.today : pt.dayLabel}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </section>

      {/* 2x2 Comparative Grid of 4 Related Rivers & Tributaries Mini-Diagrams */}
      {relatedFourStations.length > 0 && (
        <section className="space-y-3">
          <div>
            <h2 className="font-display text-lg font-bold text-[#141E19]">
              {pb.relatedRiversTitle}
            </h2>
            <p className="text-xs text-[#5C6B63]">{pb.relatedRiversSubtitle}</p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {relatedFourStations.map((rel) => {
              const mini = buildMiniChartPaths(rel);
              const gradId = `miniRiverGrad-${rel.id.replace(/[^a-zA-Z0-9_-]/g, '')}`;
              const isFlood = rel.waterLevelCm >= rel.floodWarningCm;
              const isRapid = Math.abs(rel.delta24hCm) >= rel.rapidAlertThresholdCm;
              return (
                <button
                  key={rel.id}
                  type="button"
                  onClick={() => onSelectStation(rel.id)}
                  className={`group flex flex-col justify-between rounded-2xl border bg-white p-4 text-left transition-all hover:border-[#134E3A] hover:shadow-sm ${
                    isFlood
                      ? 'border-red-300'
                      : isRapid
                        ? 'border-amber-300'
                        : 'border-[#DDE3DA]'
                  }`}
                >
                  <div className="flex w-full items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-1.5">
                        <h3 className="font-display text-base font-bold text-[#141E19] group-hover:text-[#134E3A]">
                          {rel.river}
                        </h3>
                        <span className="rounded-md bg-[#EEF2EC] px-1.5 py-0.5 text-[10px] font-bold text-[#134E3A]">
                          {rel.waterBodyType === 'tributary'
                            ? rExtra.typeTributary
                            : rel.waterBodyType === 'lake'
                              ? rExtra.typeLake
                              : rel.waterBodyType === 'canal'
                                ? rExtra.typeCanal
                                : rExtra.typeRiver}
                        </span>
                      </div>
                      <p className="text-xs text-[#5C6B63]">
                        {rel.station}
                        {rel.parentRiver ? ` · ${rExtra.tributaryOf}: ${rel.parentRiver}` : ''}
                      </p>
                    </div>

                    <div className="text-right font-mono tabular-nums">
                      <div className="flex items-center justify-end gap-1 text-base font-bold text-[#141E19]">
                        {renderTrendIcon(rel.trend)}
                        <span>{rel.waterLevelCm} cm</span>
                      </div>
                      <p
                        className={`text-[11px] font-semibold ${
                          isFlood
                            ? 'text-red-700'
                            : isRapid
                              ? 'text-[#B45309]'
                              : 'text-[#134E3A]'
                        }`}
                      >
                        {rel.delta24hCm > 0 ? `+${rel.delta24hCm}` : rel.delta24hCm} cm ·{' '}
                        {rel.waterTempC.toFixed(1)}°C
                      </p>
                    </div>
                  </div>

                  <svg
                    viewBox={`0 0 ${mini.w} ${mini.h}`}
                    className="mt-2 h-22 w-full select-none"
                    role="img"
                    aria-label={`${rel.river} ${rel.station}`}
                  >
                    <defs>
                      <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={mini.accent} stopOpacity="0.28" />
                        <stop offset="100%" stopColor={mini.accent} stopOpacity="0.02" />
                      </linearGradient>
                    </defs>
                    <path d={mini.areaPath} fill={`url(#${gradId})`} />
                    <path
                      d={mini.linePath}
                      fill="none"
                      stroke={mini.accent}
                      strokeWidth="2.4"
                      strokeLinecap="round"
                    />
                    {mini.coords.map((pt, idx) => {
                      const isEdge = idx === 0 || idx === mini.coords.length - 1;
                      return (
                        <g key={idx}>
                          <circle
                            cx={pt.x}
                            cy={pt.y}
                            r={isEdge ? 3.2 : 2}
                            fill={idx === mini.coords.length - 1 ? mini.accent : '#FFFFFF'}
                            stroke={mini.accent}
                            strokeWidth="1.6"
                          />
                          {(idx === 0 || idx === 3 || idx === mini.coords.length - 1) && (
                            <text
                              x={pt.x}
                              y={mini.h - 4}
                              textAnchor={
                                idx === 0 ? 'start' : idx === mini.coords.length - 1 ? 'end' : 'middle'
                              }
                              className="fill-[#5C6B63] font-mono text-[8px]"
                            >
                              {idx === mini.coords.length - 1 ? t.conditions.today : pt.dayLabel}
                            </text>
                          )}
                        </g>
                      );
                    })}
                  </svg>

                  <div className="mt-1 flex w-full items-center justify-between text-[11px] text-[#5C6B63]">
                    <span className="font-mono tabular-nums">
                      Min {mini.rawMin} · Max {mini.rawMax} cm
                    </span>
                    <span className="font-semibold text-[#134E3A] group-hover:underline">
                      {pb.clickToFocusRiver} →
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Live Europe River / Town Lookup via Open-Meteo Geocoding + GloFAS */}
      <section className="rounded-2xl border border-[#134E3A]/25 bg-white p-4 sm:p-5 space-y-3">
        <div className="flex items-start gap-2.5">
          <Globe2 className="mt-0.5 h-5 w-5 shrink-0 text-[#134E3A]" aria-hidden="true" />
          <div>
            <h2 className="font-display text-base font-bold text-[#141E19]">
              {t.rivers.europeSearchTitle}
            </h2>
            <p className="text-xs text-[#5C6B63]">{t.rivers.europeSearchSubtitle}</p>
          </div>
        </div>

        <form onSubmit={handleEuropeSearch} className="flex flex-col gap-2 sm:flex-row">
          <input
            type="text"
            value={europeQuery}
            onChange={(e) => setEuropeQuery(e.target.value)}
            placeholder={t.rivers.europeSearchPlaceholder}
            className="min-h-[44px] flex-1 rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3.5 text-sm text-[#141E19] focus:border-[#134E3A] focus:outline-none"
          />
          <button
            type="submit"
            disabled={europeSearching}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#134E3A] px-5 text-xs font-semibold text-white hover:bg-[#0F3F2F] disabled:opacity-60 whitespace-nowrap shrink-0"
          >
            {europeSearching ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                {t.rivers.europeSearching}
              </>
            ) : (
              <>
                <Search className="h-4 w-4" aria-hidden="true" />
                {t.rivers.europeSearchBtn}
              </>
            )}
          </button>
        </form>

        {europeMsg && <p className="text-xs font-medium text-[#5C6B63]">{europeMsg}</p>}

        {europeResults.length > 0 && (
          <div className="grid grid-cols-1 gap-2 pt-1 sm:grid-cols-2">
            {europeResults.map((loc) => (
              <div
                key={loc.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-[#EEF2EC] bg-[#F7F8F5] px-3.5 py-2.5"
              >
                <div>
                  <p className="text-sm font-bold text-[#141E19]">
                    {loc.name} ({loc.countryCode})
                  </p>
                  <p className="text-xs text-[#5C6B63]">
                    {[loc.admin1, loc.countryName].filter(Boolean).join(' · ')} ·{' '}
                    <span className="font-mono">
                      {loc.lat.toFixed(2)}, {loc.lng.toFixed(2)}
                    </span>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handlePickEuropeLocation(loc)}
                  disabled={addingLocationId === loc.id}
                  className="inline-flex min-h-[38px] items-center gap-1 rounded-lg bg-[#134E3A] px-3 text-xs font-semibold text-white hover:bg-[#0F3F2F] disabled:opacity-60 whitespace-nowrap shrink-0"
                >
                  {addingLocationId === loc.id ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                  ) : (
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  {t.rivers.useStation}
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Full-Width Station List (2-column on desktop, strictly water data) */}
      <section className="grid grid-cols-1 gap-3 lg:grid-cols-2">
        {visibleStations.map((s) => {
          const isActive = s.id === activeStation.id;
          const isEditing = editingId === s.id;
          const isRapid = Math.abs(s.delta24hCm) >= s.rapidAlertThresholdCm;
          const nearFlood = s.waterLevelCm >= s.floodWarningCm;

          return (
            <article
              key={s.id}
              className={`rounded-2xl border bg-white p-4 transition-colors ${
                isActive ? 'border-[#134E3A] ring-1 ring-[#134E3A]/20' : 'border-[#DDE3DA]'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => onSelectStation(s.id)}
                  className="flex min-h-[44px] flex-1 items-center gap-3 text-left"
                >
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border text-xs font-bold ${
                      isActive
                        ? 'border-[#134E3A] bg-[#134E3A] text-white'
                        : 'border-[#DDE3DA] bg-[#F7F8F5] text-[#47554E]'
                    }`}
                  >
                    {isActive ? (
                      <Check className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      s.countryCode || s.river.slice(0, 2)
                    )}
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-[#141E19]">
                      {s.river} — {s.station}
                      {s.isCustom && (
                        <span className="ml-2 text-[11px] font-semibold text-[#134E3A]">
                          ({t.rivers.customBadge})
                        </span>
                      )}
                    </h2>
                    <p className="text-xs text-[#5C6B63]">
                      <span className="font-semibold text-[#134E3A]">
                        {s.waterBodyType === 'lake'
                          ? rExtra.typeLake
                          : s.waterBodyType === 'tributary'
                            ? rExtra.typeTributary
                            : s.waterBodyType === 'canal'
                              ? rExtra.typeCanal
                              : rExtra.typeRiver}
                      </span>
                      {s.parentRiver ? ` (${rExtra.tributaryOf}: ${s.parentRiver})` : ''}
                      {s.typicalDepthM ? ` · ${rExtra.depthLabel}: ~${s.typicalDepthM}m` : ''}
                      {' · '}
                      {translateClarity(s.clarity, lang)}
                      {s.dischargeM3s !== undefined ? ` · ${s.dischargeM3s} m³/s` : ''} ·{' '}
                      {s.typicalSpecies
                        .slice(0, 4)
                        .map((sp) => translateSpecies(sp, lang))
                        .join(', ')}
                    </p>
                  </div>
                </button>

                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <div className="flex items-center justify-end gap-1.5 font-mono text-lg font-semibold tabular-nums text-[#141E19]">
                      {renderTrendIcon(s.trend)}
                      <span>{s.waterLevelCm} cm</span>
                    </div>
                    <div className="flex items-center justify-end gap-2 font-mono text-xs tabular-nums text-[#5C6B63]">
                      <span className={isRapid ? 'font-bold text-[#B45309]' : ''}>
                        {s.delta24hCm > 0 ? `+${s.delta24hCm}` : s.delta24hCm} cm
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-0.5 text-[#134E3A]">
                        <Thermometer className="h-3 w-3" aria-hidden="true" />
                        {s.waterTempC.toFixed(1)}°C
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setEditingId(isEditing ? null : s.id)}
                    aria-label={`${t.rivers.editAria} ${s.river} ${s.station}`}
                    className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] text-[#47554E] transition-colors hover:bg-[#EEF2EC]"
                  >
                    <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {(nearFlood || isRapid) && (
                <p
                  className={`mt-2 text-xs font-semibold ${
                    nearFlood ? 'text-red-700' : 'text-[#B45309]'
                  }`}
                >
                  {nearFlood
                    ? `${t.rivers.nearFloodWarning} (> ${s.floodWarningCm} cm)`
                    : `${t.rivers.rapidDeltaWarningPrefix} (${
                        s.delta24hCm > 0 ? '+' : ''
                      }${s.delta24hCm} cm) ${t.rivers.rapidDeltaWarningSuffix}`}
                </p>
              )}

              {isEditing && (
                <div className="mt-4 grid grid-cols-1 gap-3 border-t border-[#EEF2EC] pt-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-medium text-[#47554E]">
                      {t.rivers.waterLevelCm}
                    </label>
                    <input
                      type="number"
                      value={s.waterLevelCm}
                      onChange={(e) =>
                        onUpdateStationObservation(s.id, {
                          waterLevelCm: Number(e.target.value) || 0,
                        })
                      }
                      className="mt-1 min-h-[44px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 font-mono text-sm text-[#141E19] focus:border-[#134E3A] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#47554E]">
                      {t.rivers.change24hCm}
                    </label>
                    <input
                      type="number"
                      value={s.delta24hCm}
                      onChange={(e) => {
                        const val = Number(e.target.value) || 0;
                        onUpdateStationObservation(s.id, {
                          delta24hCm: val,
                          trend: val >= 5 ? 'porast' : val <= -5 ? 'opadanje' : 'stagnira',
                        });
                      }}
                      className="mt-1 min-h-[44px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 font-mono text-sm text-[#141E19] focus:border-[#134E3A] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#47554E]">
                      {t.rivers.waterTempC}
                    </label>
                    <input
                      type="number"
                      step="0.5"
                      value={s.waterTempC}
                      onChange={(e) =>
                        onUpdateStationObservation(s.id, {
                          waterTempC: Number(e.target.value) || 0,
                        })
                      }
                      className="mt-1 min-h-[44px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 font-mono text-sm text-[#141E19] focus:border-[#134E3A] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#47554E]">
                      {t.rivers.clarityThreshold}
                    </label>
                    <div className="mt-1 flex gap-2">
                      <select
                        value={s.clarity}
                        onChange={(e) =>
                          onUpdateStationObservation(s.id, {
                            clarity: e.target.value as WaterClarity,
                          })
                        }
                        className="min-h-[44px] flex-1 rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-sm text-[#141E19] focus:border-[#134E3A] focus:outline-none"
                      >
                        <option value="Bistra">{translateClarity('Bistra', lang)}</option>
                        <option value="Blago zamućena">
                          {translateClarity('Blago zamućena', lang)}
                        </option>
                        <option value="Mutna">{translateClarity('Mutna', lang)}</option>
                      </select>
                      <input
                        type="number"
                        min="5"
                        max="100"
                        title={t.rivers.alertThreshold}
                        value={s.rapidAlertThresholdCm}
                        onChange={(e) =>
                          onUpdateStationObservation(s.id, {
                            rapidAlertThresholdCm: Math.max(5, Number(e.target.value) || 15),
                          })
                        }
                        className="min-h-[44px] w-20 rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-2 font-mono text-sm text-[#141E19]"
                      />
                    </div>
                  </div>
                </div>
              )}
            </article>
          );
        })}
      </section>
    </div>
  );
};
