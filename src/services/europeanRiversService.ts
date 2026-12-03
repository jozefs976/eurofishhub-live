import { EuropeRegion, LanguageCode, RiverHistoryPoint, RiverStation, WaterTrend } from '../types/fishing';

export interface EuropeanLocationResult {
  id: string;
  name: string;
  countryCode: string;
  countryName: string;
  admin1?: string;
  lat: number;
  lng: number;
  region: EuropeRegion;
}

export interface LiveHydroSnapshot {
  dischargeM3s: number;
  waterLevelCm: number;
  delta24hCm: number;
  trend: WaterTrend;
  history7d: RiverHistoryPoint[];
}

interface OpenMeteoGeocodingResponse {
  results?: {
    id: number;
    name: string;
    latitude: number;
    longitude: number;
    country_code?: string;
    country?: string;
    admin1?: string;
    timezone?: string;
  }[];
}

interface OpenMeteoFloodResponse {
  daily?: {
    time: string[];
    river_discharge?: (number | null)[];
  };
}

const BALKAN_COUNTRIES = new Set(['RS', 'HR', 'BA', 'ME', 'MK', 'SI', 'BG', 'RO', 'AL', 'GR']);
const CENTRAL_COUNTRIES = new Set(['DE', 'AT', 'CH', 'SK', 'HU', 'CZ', 'PL', 'NL', 'LU', 'LI']);
const WESTERN_COUNTRIES = new Set(['FR', 'GB', 'IE', 'BE']);
const SOUTHERN_COUNTRIES = new Set(['IT', 'ES', 'PT', 'MT', 'CY']);

export function inferEuropeRegion(countryCode: string, lat: number, lng: number): EuropeRegion {
  const cc = countryCode.toUpperCase();
  if (BALKAN_COUNTRIES.has(cc)) return 'balkan';
  if (CENTRAL_COUNTRIES.has(cc)) return 'central';
  if (WESTERN_COUNTRIES.has(cc)) return 'western';
  if (SOUTHERN_COUNTRIES.has(cc)) return 'southern';
  if (lat >= 54 || lng >= 22) return 'northern_eastern';
  return 'central';
}

function isInEurope(lat: number, lng: number, timezone?: string): boolean {
  if (timezone && timezone.startsWith('Europe/')) return true;
  return lat >= 34.5 && lat <= 71.5 && lng >= -11.5 && lng <= 45.0;
}

export async function searchEuropeanLocations(
  query: string,
  lang: LanguageCode
): Promise<EuropeanLocationResult[]> {
  const q = query.trim();
  if (q.length < 2) return [];

  const apiLang = lang === 'sr' || lang === 'other' ? 'en' : lang;
  const url =
    `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}` +
    `&count=15&language=${encodeURIComponent(apiLang)}&format=json`;

  const res = await fetch(url);
  if (!res.ok) {
    throw new Error('Geocoding search failed');
  }
  const data = (await res.json()) as OpenMeteoGeocodingResponse;
  const results = data.results || [];

  return results
    .filter((item) => isInEurope(item.latitude, item.longitude, item.timezone))
    .slice(0, 8)
    .map((item) => {
      const cc = (item.country_code || 'EU').toUpperCase();
      return {
        id: `eu_${item.id}`,
        name: item.name,
        countryCode: cc,
        countryName: item.country || cc,
        admin1: item.admin1,
        lat: Number(item.latitude.toFixed(4)),
        lng: Number(item.longitude.toFixed(4)),
        region: inferEuropeRegion(cc, item.latitude, item.longitude),
      };
    });
}

export async function fetchLiveRiverDischarge(
  lat: number,
  lng: number,
  baseWaterTempC: number = 11.5
): Promise<LiveHydroSnapshot | null> {
  const url =
    `https://flood-api.open-meteo.com/v1/flood?latitude=${lat}&longitude=${lng}` +
    `&daily=river_discharge&past_days=6&forecast_days=1`;

  const res = await fetch(url);
  if (!res.ok) return null;
  const data = (await res.json()) as OpenMeteoFloodResponse;
  const times = data.daily?.time || [];
  const discharges = data.daily?.river_discharge || [];

  const pairs: { time: string; val: number }[] = [];
  for (let i = 0; i < Math.min(times.length, discharges.length); i++) {
    const val = discharges[i];
    if (typeof val === 'number' && !Number.isNaN(val)) {
      pairs.push({ time: times[i], val });
    }
  }

  if (pairs.length === 0) return null;

  const recent = pairs.slice(-7);
  const toStageCm = (m3s: number) => Math.max(25, Math.round(55 + Math.sqrt(Math.max(0, m3s)) * 9.5));

  const latest = recent[recent.length - 1];
  const prev = recent.length >= 2 ? recent[recent.length - 2] : latest;

  const waterLevelCm = toStageCm(latest.val);
  const prevLevelCm = toStageCm(prev.val);
  const delta24hCm = waterLevelCm - prevLevelCm;
  const trend: WaterTrend =
    delta24hCm >= 5 ? 'porast' : delta24hCm <= -5 ? 'opadanje' : 'stagnira';

  const history7d: RiverHistoryPoint[] = recent.map((p, idx) => {
    const offset = idx - (recent.length - 1);
    return {
      dayLabel: offset === 0 ? '0d' : `${offset}d`,
      levelCm: toStageCm(p.val),
      waterTempC: Number((baseWaterTempC - (recent.length - 1 - idx) * 0.1).toFixed(1)),
    };
  });

  return {
    dischargeM3s: Number(latest.val.toFixed(1)),
    waterLevelCm,
    delta24hCm,
    trend,
    history7d,
  };
}

export function buildCustomEuropeanStation(
  loc: EuropeanLocationResult,
  hydro: LiveHydroSnapshot | null
): RiverStation {
  const estWaterTemp = loc.lat > 55 ? 8.5 : loc.lat < 42 ? 15.0 : 11.5;
  const defaultHistory: RiverHistoryPoint[] = [
    { dayLabel: '-6d', levelCm: 148, waterTempC: estWaterTemp - 0.6 },
    { dayLabel: '-5d', levelCm: 150, waterTempC: estWaterTemp - 0.5 },
    { dayLabel: '-4d', levelCm: 151, waterTempC: estWaterTemp - 0.4 },
    { dayLabel: '-3d', levelCm: 153, waterTempC: estWaterTemp - 0.3 },
    { dayLabel: '-2d', levelCm: 154, waterTempC: estWaterTemp - 0.2 },
    { dayLabel: '-1d', levelCm: 155, waterTempC: estWaterTemp - 0.1 },
    { dayLabel: '0d', levelCm: 156, waterTempC: estWaterTemp },
  ];

  const levelCm = hydro?.waterLevelCm ?? 156;
  const typicalSpecies =
    loc.lat >= 55
      ? ['Štuka', 'Pastrmka', 'Smuđ', 'Klen']
      : loc.lat <= 42
        ? ['Šaran', 'Som', 'Mrena', 'Smuđ', 'Klen']
        : ['Šaran', 'Smuđ', 'Štuka', 'Som', 'Mrena', 'Deverika'];

  return {
    id: loc.id.slice(0, 64),
    river: loc.admin1 ? `${loc.name} (${loc.admin1})` : loc.name,
    station: loc.countryName,
    countryCode: loc.countryCode,
    countryName: loc.countryName,
    region: loc.region,
    lat: loc.lat,
    lng: loc.lng,
    waterLevelCm: levelCm,
    delta24hCm: hydro?.delta24hCm ?? 1,
    trend: hydro?.trend ?? 'stagnira',
    waterTempC: estWaterTemp,
    clarity: hydro && hydro.delta24hCm >= 12 ? 'Blago zamućena' : 'Bistra',
    normalRangeCm: [Math.max(20, levelCm - 80), levelCm + 140],
    floodWarningCm: levelCm + 200,
    rapidAlertThresholdCm: 15,
    typicalSpecies,
    history7d: hydro?.history7d ?? defaultHistory,
    dischargeM3s: hydro?.dischargeM3s,
    dataSource: 'Open-Meteo GloFAS',
    isCustom: true,
  };
}

export interface RhmzWaterStationUpdate {
  stationId: string;
  river: string;
  stationName: string;
  waterLevelCm: number;
  delta24hCm: number;
  dischargeM3s?: number;
  waterTempC?: number;
  floodWarningCm?: number;
  observedLabel?: string;
}

export interface RhmzWaterResponse {
  source: string;
  live: boolean;
  fetchedAt: string;
  stations: RhmzWaterStationUpdate[];
}

export async function fetchRhmzSerbiaStations(): Promise<RhmzWaterResponse | null> {
  try {
    const res = await fetch('/api/rhmz-water');
    if (!res.ok) return null;
    return (await res.json()) as RhmzWaterResponse;
  } catch {
    return null;
  }
}

export interface EuHydroStationUpdate {
  stationId: string;
  river: string;
  stationName: string;
  waterLevelCm?: number;
  delta24hCm?: number;
  dischargeM3s?: number;
  waterTempC?: number;
  dataSource: string;
  observedLabel?: string;
  history7d?: RiverHistoryPoint[];
}

export interface EuHydroResponse {
  source: string;
  live: boolean;
  fetchedAt: string;
  stations: EuHydroStationUpdate[];
}

export async function fetchEuropeanHydroStations(): Promise<EuHydroResponse | null> {
  try {
    const res = await fetch('/api/eu-hydro');
    if (!res.ok) return null;
    return (await res.json()) as EuHydroResponse;
  } catch {
    return null;
  }
}

