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

const SERBIA_FALLBACK_COORDS: {
  stationId: string;
  river: string;
  stationName: string;
  lat: number;
  lng: number;
  baseWaterTempC: number;
}[] = [
  { stationId: 'tamis-jasa-tomic', river: 'Tamiš', stationName: 'Jaša Tomić', lat: 45.446, lng: 20.855, baseWaterTempC: 11.2 },
  { stationId: 'tamis-secanj', river: 'Tamiš', stationName: 'Sečanj', lat: 45.367, lng: 20.772, baseWaterTempC: 11.3 },
  { stationId: 'tamis-pancevo', river: 'Tamiš', stationName: 'Pančevo (ušće / Dunav)', lat: 44.871, lng: 20.640, baseWaterTempC: 11.5 },
  { stationId: 'dunav-bezdan', river: 'Dunav / Danube', stationName: 'Bezdan', lat: 45.851, lng: 18.867, baseWaterTempC: 11.4 },
  { stationId: 'dunav-apatin', river: 'Dunav / Danube', stationName: 'Apatin', lat: 45.671, lng: 18.963, baseWaterTempC: 11.5 },
  { stationId: 'dunav-bogojevo', river: 'Dunav / Danube', stationName: 'Bogojevo', lat: 45.531, lng: 19.085, baseWaterTempC: 11.6 },
  { stationId: 'dunav-backa-palanka', river: 'Dunav / Danube', stationName: 'Bačka Palanka', lat: 45.249, lng: 19.389, baseWaterTempC: 11.8 },
  { stationId: 'dunav-novi-sad', river: 'Dunav / Danube', stationName: 'Novi Sad', lat: 45.249, lng: 19.853, baseWaterTempC: 12.1 },
  { stationId: 'dunav-beograd', river: 'Dunav / Danube', stationName: 'Zemun / Beograd', lat: 44.846, lng: 20.415, baseWaterTempC: 12.4 },
  { stationId: 'dunav-pancevo', river: 'Dunav / Danube', stationName: 'Pančevo (Dunav)', lat: 44.854, lng: 20.638, baseWaterTempC: 12.4 },
  { stationId: 'dunav-smederevo', river: 'Dunav / Danube', stationName: 'Smederevo', lat: 44.668, lng: 20.927, baseWaterTempC: 12.6 },
  { stationId: 'dunav-veliko-gradiste', river: 'Dunav / Danube', stationName: 'Veliko Gradište / Banatska Palanka', lat: 44.766, lng: 21.520, baseWaterTempC: 12.5 },
  { stationId: 'dunav-prahovo', river: 'Dunav / Danube', stationName: 'Prahovo', lat: 44.294, lng: 22.587, baseWaterTempC: 12.8 },
  { stationId: 'tisa-novi-knezevac', river: 'Tisa / Tisza', stationName: 'Novi Kneževac', lat: 46.050, lng: 20.088, baseWaterTempC: 12.3 },
  { stationId: 'tisa-senta', river: 'Tisa / Tisza', stationName: 'Senta', lat: 45.931, lng: 20.094, baseWaterTempC: 12.5 },
  { stationId: 'tisa-novi-becej', river: 'Tisa / Tisza', stationName: 'Novi Bečej', lat: 45.596, lng: 20.132, baseWaterTempC: 12.7 },
  { stationId: 'tisa-titel', river: 'Tisa / Tisza', stationName: 'Titel', lat: 45.205, lng: 20.305, baseWaterTempC: 12.8 },
  { stationId: 'sava-sremska-mitrovica', river: 'Sava', stationName: 'Sremska Mitrovica', lat: 44.966, lng: 19.607, baseWaterTempC: 12.6 },
  { stationId: 'sava-sabac', river: 'Sava', stationName: 'Šabac', lat: 44.756, lng: 19.706, baseWaterTempC: 12.8 },
  { stationId: 'sava-beograd', river: 'Sava', stationName: 'Beograd', lat: 44.815, lng: 20.449, baseWaterTempC: 13.0 },
  { stationId: 'drina-bajina-basta', river: 'Drina', stationName: 'Bajina Bašta', lat: 43.972, lng: 19.566, baseWaterTempC: 10.2 },
  { stationId: 'drina-radalj', river: 'Drina', stationName: 'Radalj / Badovinci', lat: 44.416, lng: 19.166, baseWaterTempC: 10.8 },
  { stationId: 'velika-morava-cuprija', river: 'Velika Morava', stationName: 'Ćuprija', lat: 43.927, lng: 21.370, baseWaterTempC: 13.1 },
  { stationId: 'velika-morava-ljubicevo', river: 'Velika Morava', stationName: 'Ljubičevski most', lat: 44.585, lng: 21.132, baseWaterTempC: 13.0 },
  { stationId: 'zapadna-morava-kraljevo', river: 'Zapadna Morava', stationName: 'Kraljevo / Jasika', lat: 43.733, lng: 20.688, baseWaterTempC: 12.2 },
  { stationId: 'juzna-morava-aleksinac', river: 'Južna Morava', stationName: 'Aleksinac', lat: 43.541, lng: 21.704, baseWaterTempC: 12.8 },
  { stationId: 'ibar-raska', river: 'Ibar', stationName: 'Raška', lat: 43.291, lng: 20.616, baseWaterTempC: 10.8 },
  { stationId: 'mlava-petrovac', river: 'Mlava', stationName: 'Petrovac / Veliko Selo', lat: 44.379, lng: 21.419, baseWaterTempC: 11.4 },
  { stationId: 'pek-kucajna', river: 'Pek', stationName: 'Kučevo', lat: 44.477, lng: 21.664, baseWaterTempC: 11.2 },
  { stationId: 'timok-zajecar', river: 'Timok', stationName: 'Zaječar', lat: 43.904, lng: 22.274, baseWaterTempC: 11.8 },
  { stationId: 'toplica-prokuplje', river: 'Toplica', stationName: 'Prokuplje', lat: 43.234, lng: 21.588, baseWaterTempC: 11.9 },
  { stationId: 'lim-prijepolje', river: 'Lim', stationName: 'Prijepolje', lat: 43.390, lng: 19.649, baseWaterTempC: 9.8 },
  { stationId: 'nisava-nis', river: 'Nišava', stationName: 'Niš', lat: 43.321, lng: 21.895, baseWaterTempC: 11.8 },
  { stationId: 'kolubara-obrenovac', river: 'Kolubara', stationName: 'Obrenovac / Draževac', lat: 44.654, lng: 20.205, baseWaterTempC: 12.2 },
  { stationId: 'begej-zrenjanin', river: 'Begej', stationName: 'Srpski Itebej / Zrenjanin', lat: 45.383, lng: 20.391, baseWaterTempC: 13.3 },
];

async function fetchSerbiaOpenMeteoFallback(): Promise<RhmzWaterResponse | null> {
  try {
    const lats = SERBIA_FALLBACK_COORDS.map((s) => s.lat).join(',');
    const lngs = SERBIA_FALLBACK_COORDS.map((s) => s.lng).join(',');
    const url =
      `https://flood-api.open-meteo.com/v1/flood?latitude=${lats}&longitude=${lngs}` +
      `&daily=river_discharge&past_days=2&forecast_days=1`;
    const res = await fetch(url);
    if (!res.ok) return null;
    const raw = (await res.json()) as OpenMeteoFloodResponse | OpenMeteoFloodResponse[];
    const list = Array.isArray(raw) ? raw : [raw];
    const stations: RhmzWaterStationUpdate[] = [];
    for (let i = 0; i < Math.min(list.length, SERBIA_FALLBACK_COORDS.length); i += 1) {
      const meta = SERBIA_FALLBACK_COORDS[i];
      const values = (list[i]?.daily?.river_discharge || []).filter(
        (v): v is number => typeof v === 'number' && Number.isFinite(v)
      );
      if (values.length === 0) continue;
      const latest = values[values.length - 1];
      const prev = values.length >= 2 ? values[values.length - 2] : latest;
      const toCm = (m3s: number) => Math.max(30, Math.round(55 + Math.sqrt(Math.max(0, m3s)) * 9.5));
      const lvl = toCm(latest);
      const prevLvl = toCm(prev);
      stations.push({
        stationId: meta.stationId,
        river: meta.river,
        stationName: meta.stationName,
        waterLevelCm: lvl,
        delta24hCm: lvl - prevLvl,
        dischargeM3s: Number(latest.toFixed(1)),
        waterTempC: meta.baseWaterTempC,
      });
    }
    if (stations.length === 0) return null;
    return {
      source: 'RHMZ / Open-Meteo Hydro (rezervni uživo feed)',
      live: true,
      fetchedAt: new Date().toISOString(),
      stations,
    };
  } catch {
    return null;
  }
}

export async function fetchRhmzSerbiaStations(forceRefresh = false): Promise<RhmzWaterResponse | null> {
  try {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 11000);
    const endpoint = forceRefresh ? '/api/rhmz-water?refresh=1' : '/api/rhmz-water';
    const res = await fetch(endpoint, { signal: controller.signal });
    window.clearTimeout(timer);
    if (res.ok) {
      const contentType = res.headers.get('content-type') || '';
      if (contentType.includes('application/json')) {
        const data = (await res.json()) as RhmzWaterResponse;
        const cleanStations = Array.isArray(data?.stations)
          ? data.stations.filter(
              (s) => !(s.observedLabel && /0?1\.0?1\.1970|1970-01-01/i.test(s.observedLabel))
            )
          : [];
        if (cleanStations.length > 0) {
          return { ...data, stations: cleanStations };
        }
      }
    }
  } catch {
    // Fall through to live client-side hydro fallback
  }
  return fetchSerbiaOpenMeteoFallback();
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
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 9000);
    const res = await fetch('/api/eu-hydro', { signal: controller.signal });
    window.clearTimeout(timer);
    if (res.ok) {
      const contentType = res.headers.get('content-type') || '';
      if (contentType.includes('application/json')) {
        const data = (await res.json()) as EuHydroResponse;
        if (Array.isArray(data?.stations) && data.stations.length > 0) {
          return data;
        }
      }
    }
  } catch {
    // Non-blocking
  }
  return null;
}

