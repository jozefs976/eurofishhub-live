import React, { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  AlertTriangle,
  CloudLightning,
  CloudRain,
  Compass,
  Eye,
  MapPin,
  Radio,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Sun,
  Sunrise,
  Sunset,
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
  const [radarTimestamp, setRadarTimestamp] = useState<string | null>(null);
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const radarLayerRef = useRef<L.TileLayer | null>(null);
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

  // Initialize Leaflet radar map
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;
    const map = L.map(mapContainerRef.current, {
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

    return () => {
      map.remove();
      mapInstanceRef.current = null;
      radarLayerRef.current = null;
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
  }, [station.lat, station.lng, station.river, station.station]);

  // Load RainViewer live precipitation tile layer
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (!radarEnabled) {
      if (radarLayerRef.current) {
        map.removeLayer(radarLayerRef.current);
        radarLayerRef.current = null;
      }
      return;
    }

    let cancelled = false;
    fetch('https://api.rainviewer.com/public/weather-maps.json')
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (cancelled || !json?.radar?.past?.length) return;
        const latest = json.radar.past[json.radar.past.length - 1];
        const host = json.host || 'https://tilecache.rainviewer.com';
        const tileUrl = `${host}${latest.path}/256/{z}/{x}/{y}/2/1_1.png`;
        if (radarLayerRef.current) {
          map.removeLayer(radarLayerRef.current);
        }
        const layer = L.tileLayer(tileUrl, {
          opacity: 0.62,
          zIndex: 400,
          attribution: 'RainViewer',
        }).addTo(map);
        radarLayerRef.current = layer;
        if (latest.time) {
          const dt = new Date(latest.time * 1000);
          setRadarTimestamp(
            dt.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' })
          );
        }
      })
      .catch(() => {
        // Offline / blocked radar gracefully ignored
      });

    return () => {
      cancelled = true;
    };
  }, [radarEnabled, locale]);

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

      {/* Current Key Telemetry Cards */}
      {weather && (
        <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <article className="rounded-2xl border border-[#DDE3DA] bg-white p-4">
            <div className="flex items-center justify-between gap-2 text-xs text-[#5C6B63]">
              <span className="inline-flex items-center gap-1 font-medium">
                <Compass className="h-3.5 w-3.5 text-[#134E3A]" aria-hidden="true" />
                {t.conditions.barometricPressure}
              </span>
              <button
                type="button"
                onClick={onRefreshWeather}
                disabled={weatherLoading}
                title={lang === 'sr' ? 'Osveži barometar i vreme' : 'Refresh barometer & weather'}
                className="inline-flex items-center gap-1 rounded-lg border border-[#DDE3DA] bg-[#F7F8F5] px-2 py-0.5 text-[10px] font-semibold text-[#134E3A] hover:bg-[#EEF2EC] disabled:opacity-60"
              >
                <RefreshCw className={`h-3 w-3 ${weatherLoading ? 'animate-spin' : ''}`} aria-hidden="true" />
                {lang === 'sr' ? 'Osveži' : 'Refresh'}
              </button>
            </div>
            <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-[#141E19]">
              {Math.round(weather.pressureHpa)} hPa
            </p>
            <p className="mt-0.5 text-xs font-medium text-[#134E3A]">
              {translatePressureTrend(weather.pressureTrend, lang)} · {Math.round(weather.tempC)}°C ({weather.weatherLabel})
            </p>
          </article>

          <article className="rounded-2xl border border-[#DDE3DA] bg-white p-4">
            <div className="flex items-center justify-between text-xs text-[#5C6B63]">
              <span>{pb.windGustsLabel}</span>
              <Wind className="h-4 w-4 text-[#134E3A]" aria-hidden="true" />
            </div>
            <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-[#141E19]">
              {Math.round(weather.windKmh)} / {Math.round(weather.windGustsKmh ?? weather.windKmh)} km/h
            </p>
            <p className="mt-0.5 text-xs font-medium text-[#47554E]">
              {formatWindDir(weather.windDirectionDeg)} ({Math.round(weather.windDirectionDeg)}°) · Max 24h:{' '}
              <strong className="font-mono">{Math.round(evaluation.maxGust24h)} km/h</strong>
            </p>
          </article>

          <article className="rounded-2xl border border-[#DDE3DA] bg-white p-4">
            <div className="flex items-center justify-between text-xs text-[#5C6B63]">
              <span>{pb.sunriseSunsetLabel}</span>
              <Sun className="h-4 w-4 text-[#D97706]" aria-hidden="true" />
            </div>
            <div className="mt-2 flex items-center gap-3 font-mono text-lg font-bold tabular-nums text-[#141E19]">
              <span className="inline-flex items-center gap-1">
                <Sunrise className="h-4 w-4 text-[#D97706]" aria-hidden="true" />
                {formatSunTime(weather.sunrise)}
              </span>
              <span className="inline-flex items-center gap-1">
                <Sunset className="h-4 w-4 text-[#B45309]" aria-hidden="true" />
                {formatSunTime(weather.sunset)}
              </span>
            </div>
            <p className="mt-0.5 text-xs text-[#5C6B63]">
              {t.conditions.humidity}: {weather.humidityPct}% · {t.conditions.cloudCover}: {weather.cloudCoverPct}%
            </p>
          </article>

          <article className="rounded-2xl border border-[#DDE3DA] bg-white p-4">
            <div className="flex items-center justify-between text-xs text-[#5C6B63]">
              <span>{pb.uvVisibilityLabel}</span>
              <Eye className="h-4 w-4 text-[#134E3A]" aria-hidden="true" />
            </div>
            <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-[#141E19]">
              UV {(weather.uvIndex ?? 0).toFixed(1)} · {((weather.visibilityM ?? 10000) / 1000).toFixed(1)} km
            </p>
            <p className="mt-0.5 text-xs text-[#5C6B63]">
              CAPE: <span className="font-mono font-semibold">{Math.round(weather.cape ?? 0)} J/kg</span> ·{' '}
              24h: <span className="font-mono font-semibold">{evaluation.maxRain24h.toFixed(1)} mm</span>
            </p>
          </article>
        </section>
      )}

      {/* Live Precipitation Radar Map */}
      <section className="rounded-2xl border border-[#DDE3DA] bg-white p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Radio className="h-5 w-5 text-[#134E3A]" aria-hidden="true" />
            <div>
              <h2 className="font-display text-base font-bold text-[#141E19]">{pb.rainRadarTitle}</h2>
              <p className="text-xs text-[#5C6B63]">
                {pb.rainRadarSubtitle}
                {radarTimestamp ? ` · ${radarTimestamp}` : ''}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setRadarEnabled((v) => !v)}
            className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              radarEnabled
                ? 'bg-[#134E3A] text-white'
                : 'border border-[#DDE3DA] bg-[#F7F8F5] text-[#47554E]'
            }`}
          >
            <CloudRain className="h-3.5 w-3.5" aria-hidden="true" />
            {radarEnabled ? pb.radarToggleOn : pb.radarToggleOff}
          </button>
        </div>

        <div
          ref={mapContainerRef}
          className="h-[300px] sm:h-[360px] w-full overflow-hidden rounded-xl border border-[#DDE3DA] z-0"
        />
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
