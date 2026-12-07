import React, { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  AlertTriangle,
  Cloud,
  CloudLightning,
  CloudRain,
  Compass,
  Droplets,
  Eye,
  MapPin,
  Pause,
  Play,
  Radio,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Sun,
  Sunrise,
  Sunset,
  Thermometer,
  Wind,
} from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import { getPhaseBText } from '../i18n/phaseBTranslations';
import { getPhaseCText } from '../i18n/phaseCTranslations';
import { translatePressureTrend, WIND_DIRECTIONS_BY_LANG } from '../i18n/translations';
import { RiverStation, WeatherSnapshot } from '../types/fishing';
import { getWeatherCodeLabel } from '../utils/moonAndFishing';
import { evaluateWeatherAlerts } from '../utils/weatherAndWaterAlerts';
import { MultiDayWeatherDiagram } from './EnvironmentalDiagrams';

interface WeatherStormViewProps {
  station: RiverStation;
  weather: WeatherSnapshot | null;
  weatherLoading: boolean;
  isGpsScoped?: boolean;
  onRefreshWeather: () => void;
}

interface RainViewerFrame {
  time: number;
  path: string;
}

export const WeatherStormView: React.FC<WeatherStormViewProps> = ({
  station,
  weather,
  weatherLoading,
  isGpsScoped = false,
  onRefreshWeather,
}) => {
  const { t, lang, locale } = useI18n();
  const pb = getPhaseBText(lang);
  const pc = getPhaseCText(lang);
  const [selectedDayOffset, setSelectedDayOffset] = useState(0);
  const [radarEnabled, setRadarEnabled] = useState(true);
  const [cloudLayerEnabled, setCloudLayerEnabled] = useState(true);
  const [radarHost, setRadarHost] = useState('https://tilecache.rainviewer.com');
  const [radarFrames, setRadarFrames] = useState<RainViewerFrame[]>([]);
  const [radarFrameIdx, setRadarFrameIdx] = useState(0);
  const [radarPlaying, setRadarPlaying] = useState(false);
  const [radarLoading, setRadarLoading] = useState(false);
  const [radarError, setRadarError] = useState<string | null>(null);
  const [radarReloadKey, setRadarReloadKey] = useState(0);
  const [radarTimestamp, setRadarTimestamp] = useState<string | null>(null);
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const radarLayerRef = useRef<L.TileLayer | null>(null);
  const cloudLayerRef = useRef<L.TileLayer.WMS | null>(null);
  const markerRef = useRef<L.CircleMarker | null>(null);

  const activeRegionLabel = weather?.locationLabel || `${station.station} (${station.river})`;
  const evaluation = useMemo(
    () => evaluateWeatherAlerts(weather, lang, activeRegionLabel),
    [weather, lang, activeRegionLabel]
  );

  const formatWindDir = (deg: number): string => {
    const dirs = WIND_DIRECTIONS_BY_LANG[lang] || WIND_DIRECTIONS_BY_LANG.en;
    const index = Math.round((deg % 360) / 45) % 8;
    return dirs[index] || dirs[0];
  };

  const formatSunTime = (iso?: string) => {
    if (!iso) return '—';
    return iso.includes('T') ? iso.split('T')[1].slice(0, 5) : iso.slice(0, 5);
  };

  const formatHourLabel = (iso: string) => {
    const dt = new Date(iso);
    const hh = String(dt.getHours()).padStart(2, '0');
    return `${hh}:00`;
  };

  const formatDayName = (dateStr: string, index: number): string => {
    if (index === 0) return t.conditions.today;
    if (index === 1) return t.conditions.tomorrow;
    const date = new Date(dateStr + 'T12:00:00');
    return date.toLocaleDateString(locale, { weekday: 'short', day: 'numeric', month: 'numeric' });
  };

  // Initialize Leaflet radar map with ResizeObserver so container never clips/freezes
  useEffect(() => {
    const container = mapContainerRef.current;
    if (!container || mapInstanceRef.current) return;
    const map = L.map(container, {
      center: [station.lat, station.lng],
      zoom: 7,
      scrollWheelZoom: false,
    });
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap',
      maxZoom: 18,
    }).addTo(map);
    const marker = L.circleMarker([station.lat, station.lng], {
      radius: 8,
      color: '#134E3A',
      fillColor: '#F59E0B',
      fillOpacity: 0.9,
      weight: 2.5,
    })
      .addTo(map)
      .bindPopup(`<strong>${station.river} — ${station.station}</strong>`);

    mapInstanceRef.current = map;
    markerRef.current = marker;

    const timer = window.setTimeout(() => {
      map.invalidateSize();
    }, 180);

    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(() => {
        map.invalidateSize();
      });
      observer.observe(container);
    }

    return () => {
      window.clearTimeout(timer);
      if (observer) observer.disconnect();
      map.remove();
      mapInstanceRef.current = null;
      radarLayerRef.current = null;
      cloudLayerRef.current = null;
      markerRef.current = null;
    };
  }, []);

  // Re-center map when station changes
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;
    map.setView([station.lat, station.lng], 7);
    if (markerRef.current) {
      markerRef.current.setLatLng([station.lat, station.lng]);
      markerRef.current.setPopupContent(`<strong>${station.river} — ${station.station}</strong>`);
    }
    map.invalidateSize();
  }, [station.lat, station.lng, station.river, station.station]);

  // Toggle live European Meteosat satellite cloud cover WMS layer (DWD)
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (!cloudLayerEnabled) {
      if (cloudLayerRef.current) {
        map.removeLayer(cloudLayerRef.current);
        cloudLayerRef.current = null;
      }
      return;
    }

    if (!cloudLayerRef.current) {
      const wms = L.tileLayer.wms('https://maps.dwd.de/geoserver/dwd/wms', {
        layers: 'dwd:Satellite_meteosat_1km_euat_rgb_day_hrv_and_night_ir108_3h',
        format: 'image/png',
        transparent: true,
        opacity: 0.45,
        zIndex: 380,
        attribution: 'DWD Meteosat',
      });
      wms.addTo(map);
      cloudLayerRef.current = wms;
    }
  }, [cloudLayerEnabled]);

  // Fetch RainViewer live precipitation radar frames (past ~2h timeline)
  useEffect(() => {
    if (!radarEnabled) {
      setRadarPlaying(false);
      setRadarError(null);
      const map = mapInstanceRef.current;
      if (map && radarLayerRef.current) {
        map.removeLayer(radarLayerRef.current);
        radarLayerRef.current = null;
      }
      return;
    }

    let cancelled = false;
    setRadarLoading(true);
    setRadarError(null);

    fetch('https://api.rainviewer.com/public/weather-maps.json')
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((json) => {
        if (cancelled) return;
        const past: RainViewerFrame[] = Array.isArray(json?.radar?.past)
          ? json.radar.past.filter(
              (f: unknown): f is RainViewerFrame =>
                Boolean(
                  f &&
                    typeof f === 'object' &&
                    typeof (f as RainViewerFrame).path === 'string' &&
                    typeof (f as RainViewerFrame).time === 'number'
                )
            )
          : [];
        if (past.length === 0) {
          setRadarFrames([]);
          setRadarError(
            lang === 'sr'
              ? 'Radarski sloj padavina trenutno nema dostupnih frejmova. Pokušaj osvežavanje.'
              : 'Precipitation radar currently has no available frames. Try refreshing.'
          );
          return;
        }
        setRadarHost(json.host || 'https://tilecache.rainviewer.com');
        setRadarFrames(past);
        setRadarFrameIdx(past.length - 1);
      })
      .catch(() => {
        if (cancelled) return;
        setRadarError(
          lang === 'sr'
            ? 'Nije moguće učitati RainViewer radarski sloj (proveri vezu ili klikni Osveži).'
            : 'Unable to load RainViewer radar layer (check connection or click Refresh).'
        );
      })
      .finally(() => {
        if (!cancelled) setRadarLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [radarEnabled, radarReloadKey, lang]);

  // Play / Pause radar animation across past frames
  useEffect(() => {
    if (!radarPlaying || !radarEnabled || radarFrames.length < 2) return;
    const id = window.setInterval(() => {
      setRadarFrameIdx((prev) => (prev + 1) % radarFrames.length);
    }, 850);
    return () => window.clearInterval(id);
  }, [radarPlaying, radarEnabled, radarFrames.length]);

  // Render active RainViewer frame on Leaflet map with maxNativeZoom: 7
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (!radarEnabled || radarFrames.length === 0) {
      if (radarLayerRef.current) {
        map.removeLayer(radarLayerRef.current);
        radarLayerRef.current = null;
      }
      return;
    }

    const safeIdx = Math.min(Math.max(0, radarFrameIdx), radarFrames.length - 1);
    const frame = radarFrames[safeIdx];
    const tileUrl = `${radarHost}${frame.path}/256/{z}/{x}/{y}/2/1_1.png`;

    if (radarLayerRef.current) {
      map.removeLayer(radarLayerRef.current);
      radarLayerRef.current = null;
    }

    let tileErrors = 0;
    const layer = L.tileLayer(tileUrl, {
      opacity: 0.65,
      zIndex: 410,
      maxNativeZoom: 7,
      maxZoom: 18,
      attribution: 'RainViewer',
    });
    layer.on('tileerror', () => {
      tileErrors += 1;
      if (tileErrors >= 4) {
        setRadarError(
          lang === 'sr'
            ? 'Deo radarskih pločica se sporije učitava — klikni Osveži ili smanji zum.'
            : 'Some radar tiles failed to load — click Refresh or zoom out slightly.'
        );
      }
    });
    layer.addTo(map);
    radarLayerRef.current = layer;

    if (frame.time) {
      const dt = new Date(frame.time * 1000);
      setRadarTimestamp(
        dt.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' })
      );
    }
  }, [radarEnabled, radarFrames, radarFrameIdx, radarHost, locale, lang]);

  const severityBannerStyle =
    evaluation.severity === 'red'
      ? 'border-red-500 bg-red-50 text-red-950'
      : evaluation.severity === 'orange'
        ? 'border-orange-500 bg-orange-50 text-orange-950'
        : evaluation.severity === 'yellow'
          ? 'border-amber-400 bg-amber-50 text-amber-950'
          : 'border-[#134E3A]/25 bg-[#EEF2EC] text-[#141E19]';

  const severityBadgeLabel =
    evaluation.severity === 'red'
      ? pb.alertRedLabel
      : evaluation.severity === 'orange'
        ? pb.alertOrangeLabel
        : evaluation.severity === 'yellow'
          ? pb.alertYellowLabel
          : pb.alertNoneTitle;

  const boatColor =
    evaluation.boatSafety === 'danger'
      ? 'border-red-300 bg-red-50 text-red-900'
      : evaluation.boatSafety === 'caution'
        ? 'border-amber-300 bg-amber-50 text-amber-900'
        : 'border-emerald-300 bg-emerald-50 text-emerald-900';

  const boatLabel =
    evaluation.boatSafety === 'danger'
      ? pb.boatDanger
      : evaluation.boatSafety === 'caution'
        ? pb.boatCaution
        : pb.boatSafe;

  const hourlyList = weather?.hourly48 && weather.hourly48.length > 0 ? weather.hourly48 : weather?.hourly || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#141E19]">{pb.weatherTitle}</h1>
          <p className="text-sm text-[#47554E]">
            {weather?.locationLabel || `${station.river} — ${station.station}`} · {pb.weatherSubtitle}
          </p>
        </div>
        <button
          type="button"
          onClick={onRefreshWeather}
          disabled={weatherLoading}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#134E3A]/30 bg-white px-3.5 text-xs font-semibold text-[#134E3A] hover:bg-[#EEF2EC] disabled:opacity-60 whitespace-nowrap shrink-0"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${weatherLoading ? 'animate-spin' : ''}`} aria-hidden="true" />
          {t.conditions.refreshForecastAria}
        </button>
      </section>

      {/* 4-Level Meteo-Alarm Banner & Alerts */}
      <section className={`rounded-2xl border-2 p-5 space-y-3 ${severityBannerStyle}`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            {evaluation.severity === 'none' ? (
              <ShieldCheck className="h-6 w-6 text-[#134E3A] shrink-0" aria-hidden="true" />
            ) : evaluation.severity === 'red' ? (
              <CloudLightning className="h-6 w-6 text-red-600 shrink-0" aria-hidden="true" />
            ) : (
              <AlertTriangle className="h-6 w-6 text-amber-600 shrink-0" aria-hidden="true" />
            )}
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-display text-base font-bold sm:text-lg">{severityBadgeLabel}</h2>
                <span className="inline-flex items-center gap-1 rounded-lg bg-white/80 px-2.5 py-0.5 text-[11px] font-bold text-[#141E19] border border-black/10">
                  <MapPin className="h-3 w-3 text-[#134E3A]" aria-hidden="true" />
                  {pc.alertRegionBadge}: {activeRegionLabel}
                </span>
              </div>
              <p className="mt-0.5 text-xs opacity-85">
                {evaluation.alerts.length === 0 ? pb.alertNoneDesc : isGpsScoped ? pc.alertGpsScopedNote : pc.alertStationScopedNote}
              </p>
            </div>
          </div>

          <div className={`inline-flex items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-bold ${boatColor}`}>
            <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              {pb.boatSafetyTitle}: {boatLabel}
            </span>
          </div>
        </div>

        {evaluation.alerts.length > 0 && (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {evaluation.alerts.map((al) => (
              <article
                key={al.id}
                className={`rounded-xl border bg-white/95 p-3.5 text-xs space-y-1.5 ${
                  al.severity === 'red'
                    ? 'border-red-400'
                    : al.severity === 'orange'
                      ? 'border-orange-400'
                      : 'border-amber-300'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-bold text-[#141E19]">{al.title}</h3>
                  {al.windowLabel && (
                    <span className="rounded-md bg-[#F7F8F5] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#141E19] shrink-0">
                      {al.windowLabel}
                    </span>
                  )}
                </div>
                <p className="text-[#47554E]">{al.detail}</p>
                <p className="font-semibold text-[#134E3A]">{al.anglerAdvice}</p>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Current Key Telemetry Cards (6 balanced instrument cards: 2x3 desktop, 3x2 mobile) */}
      {weather && (() => {
        const tempMin = weather.daily?.[0]?.tempMinC ?? weather.tempC - 4;
        const tempMax = weather.daily?.[0]?.tempMaxC ?? weather.tempC + 4;
        const tempSpan = Math.max(1, tempMax - tempMin);
        const tempPosPct = Math.min(100, Math.max(0, ((weather.tempC - tempMin) / tempSpan) * 100));
        const thermalWord =
          weather.tempC <= 0
            ? lang === 'sr' ? 'Mraz' : 'Freezing'
            : weather.tempC < 8
              ? lang === 'sr' ? 'Hladno' : 'Cold'
              : weather.tempC < 18
                ? lang === 'sr' ? 'Sveže' : 'Mild'
                : weather.tempC < 27
                  ? lang === 'sr' ? 'Prijatno' : 'Warm'
                  : lang === 'sr' ? 'Vrućina' : 'Hot';
        const thermalAccent =
          weather.tempC <= 0
            ? 'text-[#0369A1]'
            : weather.tempC >= 27
              ? 'text-[#B45309]'
              : 'text-[#134E3A]';

        // Barometer gauge scale (985 – 1040 hPa; fishing sweet spot 1008 – 1022 hPa)
        const pressPct = Math.min(100, Math.max(0, ((weather.pressureHpa - 985) / 55) * 100));
        const pressArrow =
          weather.pressureTrend === 'raste' ? '↑' : weather.pressureTrend === 'pada' ? '↓' : '→';
        const pressHint =
          weather.pressureHpa < 1005
            ? lang === 'sr' ? 'Nizak · front u prilazu' : 'Low · approaching front'
            : weather.pressureHpa <= 1022
              ? lang === 'sr' ? 'Optimalan za aktivnost ribe' : 'Optimal fishing zone'
              : lang === 'sr' ? 'Visok · stabilno vreme' : 'High · stable conditions';

        // Wind classification
        const gustVal = Math.round(weather.windGustsKmh ?? weather.windKmh);
        const windWord =
          gustVal >= 55
            ? lang === 'sr' ? 'Olujan' : 'Gale'
            : gustVal >= 36
              ? lang === 'sr' ? 'Pojačan' : 'Strong'
              : gustVal >= 18
                ? lang === 'sr' ? 'Umeren' : 'Moderate'
                : lang === 'sr' ? 'Slab' : 'Light';
        const windAccent =
          gustVal >= 55
            ? 'text-red-700'
            : gustVal >= 36
              ? 'text-[#B45309]'
              : 'text-[#134E3A]';

        // Dew point via Magnus approximation
        const rhClamped = Math.min(100, Math.max(1, weather.humidityPct));
        const gamma = Math.log(rhClamped / 100) + (17.625 * weather.tempC) / (243.04 + weather.tempC);
        const dewPointC = (243.04 * gamma) / (17.625 - gamma);

        // Solar arc progress (0..1 between sunrise & sunset)
        let daylightText = `${t.conditions.cloudCover}: ${Math.round(weather.cloudCoverPct)}%`;
        let sunProgress = 0.5;
        let isDaytime = true;
        if (weather.sunrise && weather.sunset) {
          const s1 = Date.parse(weather.sunrise);
          const s2 = Date.parse(weather.sunset);
          if (!Number.isNaN(s1) && !Number.isNaN(s2) && s2 > s1) {
            const mins = Math.round((s2 - s1) / 60000);
            const hrs = Math.floor(mins / 60);
            const rem = mins % 60;
            daylightText = `${lang === 'sr' ? 'Dan' : 'Daylight'}: ${hrs}h ${String(rem).padStart(2, '0')}m`;
            const nowMs = Date.now();
            isDaytime = nowMs >= s1 && nowMs <= s2;
            sunProgress = Math.min(1, Math.max(0, (nowMs - s1) / (s2 - s1)));
          }
        }
        const sunAngle = Math.PI * (1 - sunProgress);
        const sunCx = 70 + 52 * Math.cos(sunAngle);
        const sunCy = 46 - 34 * Math.sin(sunAngle);

        // UV & Visibility / CAPE
        const uvVal = weather.uvIndex ?? 0;
        const uvPct = Math.min(100, Math.max(4, (uvVal / 11) * 100));
        const uvLabel =
          uvVal >= 8
            ? lang === 'sr' ? 'Veoma visok' : 'Very high'
            : uvVal >= 6
              ? lang === 'sr' ? 'Visok' : 'High'
              : uvVal >= 3
                ? lang === 'sr' ? 'Umeren' : 'Moderate'
                : lang === 'sr' ? 'Nizak' : 'Low';
        const visKm = (weather.visibilityM ?? 10000) / 1000;
        const visLabel =
          visKm < 1
            ? lang === 'sr' ? 'Gusta magla' : 'Dense fog'
            : visKm < 4
              ? lang === 'sr' ? 'Smanjena' : 'Reduced'
              : lang === 'sr' ? 'Odlična' : 'Clear';
        const capeVal = Math.round(weather.cape ?? 0);
        const capeLabel =
          capeVal >= 900
            ? lang === 'sr' ? 'Olujna energija' : 'Storm energy'
            : capeVal >= 300
              ? lang === 'sr' ? 'Blaga nestabilnost' : 'Mild instability'
              : lang === 'sr' ? 'Stabilna atmosfera' : 'Stable air';

        return (
          <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {/* 1. Air Temperature */}
            <article className="flex flex-col justify-between rounded-2xl border border-[#DDE3DA] bg-white p-4">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#36443D]">
                  <Thermometer className="h-4 w-4 text-[#D97706]" aria-hidden="true" />
                  {lang === 'sr' ? 'Temperatura vazduha' : 'Air temperature'}
                </span>
                <span className={`font-semibold ${thermalAccent}`}>{thermalWord}</span>
              </div>

              <div className="mt-3 flex items-baseline justify-between gap-2">
                <p className="font-mono text-3xl font-bold tracking-tight tabular-nums text-[#141E19]">
                  {Math.round(weather.tempC)}°C
                </p>
                {typeof weather.apparentTempC === 'number' && (
                  <p className="text-xs text-[#5C6B63] tabular-nums">
                    {lang === 'sr' ? 'Osećaj' : 'Feels'}{' '}
                    <strong className="font-mono text-[#141E19]">
                      {Math.round(weather.apparentTempC)}°C
                    </strong>
                  </p>
                )}
              </div>

              <div className="mt-3 space-y-1.5">
                <div className="relative h-2 w-full rounded-full bg-gradient-to-r from-[#38BDF8] via-[#10B981] to-[#F59E0B]">
                  <span
                    className="absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#141E19] bg-white shadow-xs"
                    style={{ left: `${tempPosPct}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-[11px] text-[#5C6B63]">
                  <span className="font-mono tabular-nums">Min {Math.round(tempMin)}°</span>
                  <span className="truncate px-2 font-medium text-[#36443D]">
                    {weather.weatherLabel}
                  </span>
                  <span className="font-mono tabular-nums">Max {Math.round(tempMax)}°</span>
                </div>
              </div>
            </article>

            {/* 2. Barometric Pressure */}
            <article className="flex flex-col justify-between rounded-2xl border border-[#DDE3DA] bg-white p-4">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#36443D]">
                  <Compass className="h-4 w-4 text-[#134E3A]" aria-hidden="true" />
                  {t.conditions.barometricPressure}
                </span>
                <button
                  type="button"
                  onClick={onRefreshWeather}
                  disabled={weatherLoading}
                  title={lang === 'sr' ? 'Osveži barometar i vreme' : 'Refresh barometer & weather'}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#DDE3DA] bg-[#F7F8F5] px-2 py-0.5 text-[11px] font-semibold text-[#134E3A] hover:bg-[#EEF2EC] disabled:opacity-60 whitespace-nowrap shrink-0"
                >
                  <RefreshCw className={`h-3 w-3 ${weatherLoading ? 'animate-spin' : ''}`} aria-hidden="true" />
                  {lang === 'sr' ? 'Osveži' : 'Refresh'}
                </button>
              </div>

              <div className="mt-3 flex items-baseline justify-between gap-2">
                <p className="font-mono text-3xl font-bold tracking-tight tabular-nums text-[#141E19]">
                  {Math.round(weather.pressureHpa)}{' '}
                  <span className="text-sm font-semibold text-[#5C6B63]">hPa</span>
                </p>
                <span className="text-xs font-semibold text-[#134E3A]">
                  {pressArrow} {translatePressureTrend(weather.pressureTrend, lang)}
                </span>
              </div>

              <div className="mt-3 space-y-1.5">
                <div className="relative h-2 w-full rounded-full bg-[#EEF2EC]">
                  {/* Optimal fishing pressure zone: 1008–1022 hPa (41.8% to 67.3% of 985–1040) */}
                  <div
                    className="absolute inset-y-0 rounded-full bg-[#134E3A]/30"
                    style={{ left: '41.8%', width: '25.5%' }}
                  />
                  <span
                    className="absolute top-1/2 h-3.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-xs bg-[#134E3A]"
                    style={{ left: `${pressPct}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-[11px] text-[#5C6B63]">
                  <span className="font-mono tabular-nums">985</span>
                  <span className="truncate px-1.5 font-medium text-[#36443D]">{pressHint}</span>
                  <span className="font-mono tabular-nums">1040</span>
                </div>
              </div>
            </article>

            {/* 3. Wind & Gusts */}
            <article className="flex flex-col justify-between rounded-2xl border border-[#DDE3DA] bg-white p-4">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#36443D]">
                  <Wind className="h-4 w-4 text-[#134E3A]" aria-hidden="true" />
                  {pb.windGustsLabel}
                </span>
                <span className={`font-semibold ${windAccent}`}>{windWord}</span>
              </div>

              <div className="mt-2 flex items-center justify-between gap-3">
                <div>
                  <p className="font-mono text-3xl font-bold tracking-tight tabular-nums text-[#141E19]">
                    {Math.round(weather.windKmh)}{' '}
                    <span className="text-sm font-semibold text-[#5C6B63]">km/h</span>
                  </p>
                  <p className="mt-0.5 text-xs text-[#5C6B63] tabular-nums">
                    {lang === 'sr' ? 'Udari' : 'Gusts'}:{' '}
                    <strong className="font-mono text-[#141E19]">{gustVal} km/h</strong>
                  </p>
                </div>

                {/* Mini wind-direction compass rose */}
                <svg
                  viewBox="0 0 56 56"
                  className="h-12 w-12 shrink-0"
                  aria-label={`${formatWindDir(weather.windDirectionDeg)} ${Math.round(weather.windDirectionDeg)}°`}
                >
                  <circle cx="28" cy="28" r="24" fill="#F7F8F5" stroke="#DDE3DA" strokeWidth="1.5" />
                  <text x="28" y="10" textAnchor="middle" fontSize="7" fontWeight="700" fill="#5C6B63">{lang === 'sr' ? 'S' : 'N'}</text>
                  <text x="48" y="30.5" textAnchor="middle" fontSize="7" fontWeight="700" fill="#5C6B63">{lang === 'sr' ? 'I' : 'E'}</text>
                  <text x="28" y="51" textAnchor="middle" fontSize="7" fontWeight="700" fill="#5C6B63">{lang === 'sr' ? 'J' : 'S'}</text>
                  <text x="8" y="30.5" textAnchor="middle" fontSize="7" fontWeight="700" fill="#5C6B63">{lang === 'sr' ? 'Z' : 'W'}</text>
                  <g transform={`rotate(${Math.round(weather.windDirectionDeg)} 28 28)`}>
                    <line x1="28" y1="39" x2="28" y2="16" stroke="#134E3A" strokeWidth="2.2" strokeLinecap="round" />
                    <polygon points="28,12 24,20 32,20" fill="#D97706" />
                  </g>
                  <circle cx="28" cy="28" r="2.2" fill="#141E19" />
                </svg>
              </div>

              <div className="mt-2.5 flex items-center justify-between border-t border-[#EEF2EC] pt-2 text-[11px] text-[#5C6B63] tabular-nums">
                <span>
                  {formatWindDir(weather.windDirectionDeg)} ({Math.round(weather.windDirectionDeg)}°)
                </span>
                <span>
                  Max 24h:{' '}
                  <strong className="font-mono text-[#141E19]">
                    {Math.round(evaluation.maxGust24h)} km/h
                  </strong>
                </span>
              </div>
            </article>

            {/* 4. Air Humidity & Precipitation */}
            <article className="flex flex-col justify-between rounded-2xl border border-[#DDE3DA] bg-white p-4">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#36443D]">
                  <Droplets className="h-4 w-4 text-[#0284C7]" aria-hidden="true" />
                  {t.conditions.humidity}
                </span>
                <span className="font-mono text-[#5C6B63] tabular-nums">
                  {t.conditions.cloudCover} {Math.round(weather.cloudCoverPct)}%
                </span>
              </div>

              <div className="mt-3 flex items-baseline justify-between gap-2">
                <p className="font-mono text-3xl font-bold tracking-tight tabular-nums text-[#141E19]">
                  {Math.round(weather.humidityPct)}%
                </p>
                <p className="text-xs text-[#5C6B63] tabular-nums">
                  {lang === 'sr' ? 'Kiša 24h' : 'Rain 24h'}:{' '}
                  <strong className="font-mono text-[#0284C7]">
                    {evaluation.maxRain24h.toFixed(1)} mm
                  </strong>
                </p>
              </div>

              <div className="mt-3 space-y-1.5">
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#EEF2EC]">
                  <div
                    className="h-full rounded-full bg-[#0284C7]"
                    style={{ width: `${Math.min(100, Math.max(0, weather.humidityPct))}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-[11px] text-[#5C6B63] tabular-nums">
                  <span>
                    {lang === 'sr' ? 'Tačka rose' : 'Dew point'}:{' '}
                    <strong className="font-mono text-[#141E19]">{Math.round(dewPointC)}°C</strong>
                  </span>
                  <span>
                    {lang === 'sr' ? 'Trenutno' : 'Now'}:{' '}
                    <strong className="font-mono text-[#141E19]">
                      {(weather.precipitationMm ?? 0).toFixed(1)} mm
                    </strong>
                  </span>
                </div>
              </div>
            </article>

            {/* 5. Sunrise / Sunset Solar Arc */}
            <article className="flex flex-col justify-between rounded-2xl border border-[#DDE3DA] bg-white p-4">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#36443D]">
                  <Sun className="h-4 w-4 text-[#D97706]" aria-hidden="true" />
                  {pb.sunriseSunsetLabel}
                </span>
                <span className="font-mono text-[#5C6B63] tabular-nums">{daylightText}</span>
              </div>

              <div className="mt-2 flex justify-center">
                <svg viewBox="0 0 140 52" className="h-12 w-full max-w-[190px]" aria-hidden="true">
                  <line x1="12" y1="46" x2="128" y2="46" stroke="#DDE3DA" strokeWidth="1.2" />
                  <path
                    d="M 18 46 A 52 34 0 0 1 122 46"
                    fill="none"
                    stroke="#FDE68A"
                    strokeWidth="2.5"
                    strokeDasharray="3 3"
                  />
                  <path
                    d="M 18 46 A 52 34 0 0 1 122 46"
                    fill="none"
                    stroke="#D97706"
                    strokeWidth="2.5"
                    strokeDasharray={`${Math.round(sunProgress * 136)} 200`}
                  />
                  <circle cx="18" cy="46" r="2.5" fill="#D97706" />
                  <circle cx="122" cy="46" r="2.5" fill="#B45309" />
                  <circle
                    cx={sunCx}
                    cy={sunCy}
                    r="5"
                    fill={isDaytime ? '#F59E0B' : '#64748B'}
                    stroke="#FFFFFF"
                    strokeWidth="2"
                  />
                </svg>
              </div>

              <div className="mt-1.5 flex items-center justify-between border-t border-[#EEF2EC] pt-2 font-mono text-sm font-bold tabular-nums text-[#141E19]">
                <span className="inline-flex items-center gap-1">
                  <Sunrise className="h-4 w-4 text-[#D97706]" aria-hidden="true" />
                  {formatSunTime(weather.sunrise)}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Sunset className="h-4 w-4 text-[#B45309]" aria-hidden="true" />
                  {formatSunTime(weather.sunset)}
                </span>
              </div>
            </article>

            {/* 6. UV Index, Visibility & Atmospheric Stability (CAPE) */}
            <article className="flex flex-col justify-between rounded-2xl border border-[#DDE3DA] bg-white p-4">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#36443D]">
                  <Eye className="h-4 w-4 text-[#134E3A]" aria-hidden="true" />
                  {pb.uvVisibilityLabel}
                </span>
                <span className="font-semibold text-[#134E3A]">{visLabel}</span>
              </div>

              <div className="mt-3 grid grid-cols-2 divide-x divide-[#EEF2EC]">
                <div className="pr-3">
                  <p className="text-[11px] text-[#5C6B63]">UV indeks</p>
                  <p className="mt-0.5 font-mono text-2xl font-bold tabular-nums text-[#141E19]">
                    {uvVal.toFixed(1)}
                  </p>
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#EEF2EC]">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#10B981] via-[#F59E0B] to-[#DC2626]"
                      style={{ width: `${uvPct}%` }}
                    />
                  </div>
                  <p className="mt-1 text-[11px] text-[#5C6B63]">{uvLabel}</p>
                </div>

                <div className="pl-3">
                  <p className="text-[11px] text-[#5C6B63]">
                    {lang === 'sr' ? 'Vidljivost' : 'Visibility'}
                  </p>
                  <p className="mt-0.5 font-mono text-2xl font-bold tabular-nums text-[#141E19]">
                    {visKm.toFixed(1)}{' '}
                    <span className="text-xs font-semibold text-[#5C6B63]">km</span>
                  </p>
                  <p className="mt-2 text-[11px] text-[#5C6B63] tabular-nums">
                    CAPE <strong className="font-mono text-[#141E19]">{capeVal} J/kg</strong>
                  </p>
                  <p className="text-[11px] text-[#5C6B63] truncate">{capeLabel}</p>
                </div>
              </div>
            </article>
          </section>
        );
      })()}

      {/* Live Precipitation & Satellite Cloud Radar Map */}
      <section className="rounded-2xl border border-[#DDE3DA] bg-white p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Radio className="h-5 w-5 text-[#134E3A]" aria-hidden="true" />
            <div>
              <h2 className="font-display text-base font-bold text-[#141E19]">{pb.rainRadarTitle}</h2>
              <p className="text-xs text-[#5C6B63]">
                {pb.rainRadarSubtitle}
                {radarTimestamp ? ` · ${radarTimestamp}` : ''}
                {weather ? ` · ${t.conditions.cloudCover}: ${weather.cloudCoverPct}%` : ''}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setRadarEnabled((v) => !v)}
              className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-xl px-3 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                radarEnabled
                  ? 'bg-[#134E3A] text-white'
                  : 'border border-[#DDE3DA] bg-[#F7F8F5] text-[#47554E]'
              }`}
            >
              <CloudRain className="h-3.5 w-3.5" aria-hidden="true" />
              {radarEnabled ? pb.radarToggleOn : pb.radarToggleOff}
            </button>
            <button
              type="button"
              onClick={() => setCloudLayerEnabled((v) => !v)}
              className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-xl px-3 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                cloudLayerEnabled
                  ? 'bg-[#0369A1] text-white'
                  : 'border border-[#DDE3DA] bg-[#F7F8F5] text-[#47554E]'
              }`}
            >
              <Cloud className="h-3.5 w-3.5" aria-hidden="true" />
              {lang === 'sr'
                ? cloudLayerEnabled
                  ? 'Oblačnost: Uklj.'
                  : 'Oblačnost: Isklj.'
                : cloudLayerEnabled
                  ? 'Clouds: On'
                  : 'Clouds: Off'}
            </button>
            <button
              type="button"
              onClick={() => setRadarReloadKey((k) => k + 1)}
              disabled={radarLoading}
              title={lang === 'sr' ? 'Osveži radarski sloj' : 'Refresh radar layer'}
              aria-label={lang === 'sr' ? 'Osveži radarski sloj' : 'Refresh radar layer'}
              className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] text-[#134E3A] hover:bg-[#EEF2EC] disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${radarLoading ? 'animate-spin' : ''}`} aria-hidden="true" />
            </button>
          </div>
        </div>

        {radarError && (
          <div className="flex items-center justify-between gap-2 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-medium text-amber-900">
            <span>{radarError}</span>
            <button
              type="button"
              onClick={() => setRadarReloadKey((k) => k + 1)}
              className="shrink-0 rounded-lg bg-amber-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-amber-700"
            >
              {lang === 'sr' ? 'Pokušaj ponovo' : 'Retry'}
            </button>
          </div>
        )}

        <div
          ref={mapContainerRef}
          className="h-[300px] sm:h-[360px] w-full overflow-hidden rounded-xl border border-[#DDE3DA] z-0"
        />

        {radarEnabled && radarFrames.length > 1 && (
          <div className="flex flex-wrap items-center gap-3 rounded-xl border border-[#EEF2EC] bg-[#F7F8F5] px-3 py-2 text-xs">
            <button
              type="button"
              onClick={() => setRadarPlaying((p) => !p)}
              className="inline-flex min-h-[32px] items-center gap-1.5 rounded-lg bg-[#134E3A] px-3 font-semibold text-white hover:bg-[#0F3F2F]"
            >
              {radarPlaying ? (
                <Pause className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              {radarPlaying
                ? lang === 'sr'
                  ? 'Pauza'
                  : 'Pause'
                : lang === 'sr'
                  ? 'Animacija'
                  : 'Play'}
            </button>
            <input
              type="range"
              min={0}
              max={radarFrames.length - 1}
              value={Math.min(radarFrameIdx, radarFrames.length - 1)}
              onChange={(e) => {
                setRadarPlaying(false);
                setRadarFrameIdx(Number(e.target.value));
              }}
              aria-label={lang === 'sr' ? 'Vremenska linija radara' : 'Radar timeline'}
              className="h-2 flex-1 min-w-[140px] cursor-pointer accent-[#134E3A]"
            />
            <span className="font-mono text-[11px] font-bold text-[#141E19] tabular-nums shrink-0">
              {radarTimestamp || '—'} ({Math.min(radarFrameIdx + 1, radarFrames.length)}/{radarFrames.length})
            </span>
          </div>
        )}
      </section>

      {/* 48-Hour Hourly Forecast Strip */}
      {hourlyList.length > 0 && (
        <section className="rounded-2xl border border-[#DDE3DA] bg-white p-4 sm:p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-lg font-bold text-[#141E19]">{pb.hourly48Title}</h2>
            <button
              type="button"
              onClick={onRefreshWeather}
              disabled={weatherLoading}
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs font-semibold text-[#134E3A] hover:bg-[#EEF2EC] disabled:opacity-60"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${weatherLoading ? 'animate-spin' : ''}`} aria-hidden="true" />
              <span>{lang === 'sr' ? 'Osveži vreme' : 'Refresh weather'}</span>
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
          <div className="flex gap-2.5 overflow-x-auto pb-2">
            {hourlyList.slice(0, 48).map((slot, idx) => {
              const isStorm = slot.weatherCode >= 95;
              const isGusty = (slot.windGustsKmh ?? slot.windKmh) >= 45;
              return (
                <div
                  key={`${slot.time}-${idx}`}
                  className={`flex min-w-[96px] shrink-0 flex-col items-center rounded-xl border p-2.5 text-center text-xs ${
                    isStorm
                      ? 'border-red-400 bg-red-50'
                      : isGusty
                        ? 'border-amber-300 bg-amber-50'
                        : 'border-[#EEF2EC] bg-[#F7F8F5]'
                  }`}
                >
                  <span className="font-mono text-[11px] font-bold text-[#141E19]">
                    {formatHourLabel(slot.time)}
                  </span>
                  <span className="mt-0.5 text-[10px] text-[#5C6B63] truncate max-w-[84px]">
                    {getWeatherCodeLabel(slot.weatherCode, lang)}
                  </span>
                  <span className="mt-1.5 font-mono text-base font-bold tabular-nums text-[#141E19]">
                    {Math.round(slot.tempC)}°C
                  </span>
                  <span className="mt-1 font-mono text-[10px] tabular-nums text-[#0284C7]">
                    {slot.precipitationProb}% · {(slot.precipitationMm ?? 0).toFixed(1)}mm
                  </span>
                  <span className="mt-0.5 font-mono text-[10px] tabular-nums text-[#47554E]">
                    {Math.round(slot.windKmh)}/{Math.round(slot.windGustsKmh ?? slot.windKmh)} km/h
                  </span>
                  <span className="mt-0.5 font-mono text-[10px] tabular-nums text-[#134E3A]">
                    {Math.round(slot.pressureHpa)} hPa
                  </span>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* 7-Day Weather Forecast */}
      {weather && weather.daily.length > 0 && (
        <section className="rounded-2xl border border-[#DDE3DA] bg-white p-4 sm:p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-[#141E19]">{pb.daily7Title}</h2>
            <span className="text-xs text-[#5C6B63]">{t.conditions.openMeteoLive}</span>
          </div>

          <MultiDayWeatherDiagram
            daily={weather.daily}
            selectedDayOffset={selectedDayOffset}
            onSelectDay={setSelectedDayOffset}
            lang={lang}
            locale={locale}
          />

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
            {weather.daily.map((day, i) => {
              const hasStormDay = day.weatherCode >= 95;
              return (
                <button
                  key={day.date}
                  type="button"
                  onClick={() => setSelectedDayOffset(i)}
                  className={`rounded-xl border p-3 text-left text-xs transition-colors ${
                    hasStormDay
                      ? 'border-red-400 bg-red-50/70'
                      : selectedDayOffset === i
                        ? 'border-[#134E3A] bg-[#EEF2EC]'
                        : 'border-[#EEF2EC] bg-[#F7F8F5] hover:bg-[#EEF2EC]/60'
                  }`}
                >
                  <p className="font-semibold text-[#141E19] capitalize">{formatDayName(day.date, i)}</p>
                  <p className="mt-0.5 text-[#5C6B63] truncate">
                    {getWeatherCodeLabel(day.weatherCode, lang)}
                  </p>
                  <p className="mt-1.5 font-mono font-semibold tabular-nums text-[#134E3A]">
                    {Math.round(day.tempMinC)}° / {Math.round(day.tempMaxC)}°C
                  </p>
                  <p className="mt-0.5 font-mono text-[10px] tabular-nums text-[#47554E]">
                    {Math.round(day.windMaxKmh)}/{Math.round(day.windGustsMaxKmh ?? day.windMaxKmh)} km/h
                  </p>
                  <p className="mt-0.5 font-mono text-[10px] tabular-nums text-[#5C6B63]">
                    {day.precipitationSumMm.toFixed(1)} mm
                    {day.pressureHpa ? ` · ${Math.round(day.pressureHpa)} hPa` : ''}
                  </p>
                </button>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
};
