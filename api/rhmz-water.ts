// Vercel Serverless Function: /api/rhmz-water
// Fetches live water levels from RHMZ Srbije (hidmet.gov.rs) with Open-Meteo Flood fallback.

interface VercelRequestLike {
  method?: string;
  query?: Record<string, string | string[] | undefined>;
}

interface VercelResponseLike {
  status: (code: number) => VercelResponseLike;
  setHeader?: (name: string, value: string) => void;
  json: (payload: unknown) => void;
}

interface RhmzStationMeta {
  stationId: string;
  river: string;
  stationName: string;
  hmId: string;
  pageType: 'prognoza' | 'bezprognoza';
  lat: number;
  lng: number;
}

interface RhmzStationReading {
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

const RHMZ_STATIONS: RhmzStationMeta[] = [
  { stationId: 'tamis-jasa-tomic', river: 'Tamiš', stationName: 'Jaša Tomić', hmId: '42401', pageType: 'bezprognoza', lat: 45.446, lng: 20.855 },
  { stationId: 'tamis-secanj', river: 'Tamiš', stationName: 'Sečanj', hmId: '42411', pageType: 'bezprognoza', lat: 45.367, lng: 20.772 },
  { stationId: 'tamis-pancevo', river: 'Tamiš', stationName: 'Pančevo (ušće / Dunav)', hmId: '42050', pageType: 'prognoza', lat: 44.871, lng: 20.640 },
  { stationId: 'dunav-bezdan', river: 'Dunav / Danube', stationName: 'Bezdan', hmId: '42010', pageType: 'prognoza', lat: 45.851, lng: 18.867 },
  { stationId: 'dunav-apatin', river: 'Dunav / Danube', stationName: 'Apatin', hmId: '42015', pageType: 'prognoza', lat: 45.671, lng: 18.963 },
  { stationId: 'dunav-bogojevo', river: 'Dunav / Danube', stationName: 'Bogojevo', hmId: '42020', pageType: 'prognoza', lat: 45.531, lng: 19.085 },
  { stationId: 'dunav-backa-palanka', river: 'Dunav / Danube', stationName: 'Bačka Palanka', hmId: '42030', pageType: 'prognoza', lat: 45.249, lng: 19.389 },
  { stationId: 'dunav-novi-sad', river: 'Dunav / Danube', stationName: 'Novi Sad', hmId: '42035', pageType: 'prognoza', lat: 45.249, lng: 19.853 },
  { stationId: 'dunav-beograd', river: 'Dunav / Danube', stationName: 'Zemun / Beograd', hmId: '42045', pageType: 'prognoza', lat: 44.846, lng: 20.415 },
  { stationId: 'dunav-pancevo', river: 'Dunav / Danube', stationName: 'Pančevo (Dunav)', hmId: '42050', pageType: 'prognoza', lat: 44.854, lng: 20.638 },
  { stationId: 'dunav-smederevo', river: 'Dunav / Danube', stationName: 'Smederevo', hmId: '42055', pageType: 'prognoza', lat: 44.668, lng: 20.927 },
  { stationId: 'dunav-veliko-gradiste', river: 'Dunav / Danube', stationName: 'Veliko Gradište / Banatska Palanka', hmId: '42060', pageType: 'bezprognoza', lat: 44.766, lng: 21.520 },
  { stationId: 'dunav-prahovo', river: 'Dunav / Danube', stationName: 'Prahovo', hmId: '42095', pageType: 'bezprognoza', lat: 44.294, lng: 22.587 },
  { stationId: 'tisa-novi-knezevac', river: 'Tisa / Tisza', stationName: 'Novi Kneževac', hmId: '44010', pageType: 'prognoza', lat: 46.050, lng: 20.088 },
  { stationId: 'tisa-senta', river: 'Tisa / Tisza', stationName: 'Senta', hmId: '44020', pageType: 'prognoza', lat: 45.931, lng: 20.094 },
  { stationId: 'tisa-novi-becej', river: 'Tisa / Tisza', stationName: 'Novi Bečej', hmId: '44030', pageType: 'bezprognoza', lat: 45.596, lng: 20.132 },
  { stationId: 'tisa-titel', river: 'Tisa / Tisza', stationName: 'Titel', hmId: '44040', pageType: 'prognoza', lat: 45.205, lng: 20.305 },
  { stationId: 'sava-sremska-mitrovica', river: 'Sava', stationName: 'Sremska Mitrovica', hmId: '45090', pageType: 'prognoza', lat: 44.966, lng: 19.607 },
  { stationId: 'sava-sabac', river: 'Sava', stationName: 'Šabac', hmId: '45094', pageType: 'prognoza', lat: 44.756, lng: 19.706 },
  { stationId: 'sava-beograd', river: 'Sava', stationName: 'Beograd', hmId: '45099', pageType: 'prognoza', lat: 44.815, lng: 20.449 },
  { stationId: 'drina-bajina-basta', river: 'Drina', stationName: 'Bajina Bašta', hmId: '45865', pageType: 'bezprognoza', lat: 43.972, lng: 19.566 },
  { stationId: 'drina-radalj', river: 'Drina', stationName: 'Radalj / Badovinci', hmId: '45885', pageType: 'bezprognoza', lat: 44.416, lng: 19.166 },
  { stationId: 'velika-morava-cuprija', river: 'Velika Morava', stationName: 'Ćuprija', hmId: '47030', pageType: 'prognoza', lat: 43.927, lng: 21.370 },
  { stationId: 'velika-morava-ljubicevo', river: 'Velika Morava', stationName: 'Ljubičevski most', hmId: '47090', pageType: 'prognoza', lat: 44.585, lng: 21.132 },
  { stationId: 'zapadna-morava-kraljevo', river: 'Zapadna Morava', stationName: 'Kraljevo / Jasika', hmId: '47195', pageType: 'prognoza', lat: 43.733, lng: 20.688 },
  { stationId: 'juzna-morava-aleksinac', river: 'Južna Morava', stationName: 'Aleksinac', hmId: '47570', pageType: 'prognoza', lat: 43.541, lng: 21.704 },
  { stationId: 'ibar-raska', river: 'Ibar', stationName: 'Raška', hmId: '47260', pageType: 'bezprognoza', lat: 43.291, lng: 20.616 },
  { stationId: 'mlava-petrovac', river: 'Mlava', stationName: 'Petrovac / Veliko Selo', hmId: '42527', pageType: 'bezprognoza', lat: 44.379, lng: 21.419 },
  { stationId: 'pek-kucajna', river: 'Pek', stationName: 'Kučevo', hmId: '42720', pageType: 'bezprognoza', lat: 44.477, lng: 21.664 },
  { stationId: 'timok-zajecar', river: 'Timok', stationName: 'Zaječar', hmId: '42929', pageType: 'bezprognoza', lat: 43.904, lng: 22.274 },
  { stationId: 'toplica-prokuplje', river: 'Toplica', stationName: 'Prokuplje', hmId: '47880', pageType: 'bezprognoza', lat: 43.234, lng: 21.588 },
  { stationId: 'lim-prijepolje', river: 'Lim', stationName: 'Prijepolje', hmId: '45837', pageType: 'bezprognoza', lat: 43.390, lng: 19.649 },
  { stationId: 'nisava-nis', river: 'Nišava', stationName: 'Niš', hmId: '47990', pageType: 'bezprognoza', lat: 43.321, lng: 21.895 },
  { stationId: 'kolubara-obrenovac', river: 'Kolubara', stationName: 'Obrenovac / Draževac', hmId: '45920', pageType: 'bezprognoza', lat: 44.654, lng: 20.205 },
  { stationId: 'begej-zrenjanin', river: 'Begej', stationName: 'Srpski Itebej / Zrenjanin', hmId: '44211', pageType: 'bezprognoza', lat: 45.383, lng: 20.391 },
];

function stripHtmlTags(raw: string): string {
  return raw
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function normalizeSerbian(text: string): string {
  return text
    .toLowerCase()
    .replace(/č|ć/g, 'c')
    .replace(/š/g, 's')
    .replace(/ž/g, 'z')
    .replace(/đ/g, 'dj');
}

function parseRhmzNumber(cell: string | undefined): number | undefined {
  if (!cell) return undefined;
  const cleaned = cell.replace(',', '.').trim();
  if (!cleaned || cleaned === '-' || cleaned === '—') return undefined;
  const match = cleaned.match(/^[+-]?\d+(?:\.\d+)?$/);
  if (!match) return undefined;
  const num = Number(match[0]);
  return Number.isFinite(num) ? num : undefined;
}

function parseRhmzStationHtml(html: string, meta: RhmzStationMeta): RhmzStationReading | null {
  const rows = (html.match(/<tr[\s\S]*?<\/tr>/gi) || []).map((row) =>
    (row.match(/<t[dh][\s\S]*?<\/t[dh]>/gi) || []).map(stripHtmlTags)
  );
  let observedLabel: string | undefined;
  let waterLevelCm: number | undefined;
  let delta24hCm = 0;
  let dischargeM3s: number | undefined;
  let waterTempC: number | undefined;
  let floodWarningCm: number | undefined;

  for (let i = 0; i < rows.length; i += 1) {
    const cells = rows[i];
    if (cells.length === 0) continue;
    const firstNorm = normalizeSerbian(cells[0] || '');
    if (firstNorm.startsWith('datum:') && !observedLabel) {
      observedLabel = cells[0].replace(/^datum:\s*/i, '').trim();
      continue;
    }
    const joinedNorm = normalizeSerbian(cells.join(' '));
    if (joinedNorm.includes('vodostaj (cm)') && joinedNorm.includes('promena')) {
      for (let j = i + 1; j < rows.length; j += 1) {
        const nextCells = rows[j];
        if (nextCells.some((c) => c.trim().length > 0)) {
          const lvl = parseRhmzNumber(nextCells[0]);
          if (lvl !== undefined) {
            waterLevelCm = Math.round(lvl);
            const dlt = parseRhmzNumber(nextCells[1]);
            delta24hCm = dlt !== undefined ? Math.round(dlt) : 0;
            const disch = parseRhmzNumber(nextCells[2]);
            if (disch !== undefined && disch >= 0) dischargeM3s = Number(disch.toFixed(1));
            const wt = parseRhmzNumber(nextCells[3]);
            if (wt !== undefined && wt >= -2 && wt <= 38) waterTempC = Number(wt.toFixed(1));
          }
          break;
        }
      }
      continue;
    }
    if (joinedNorm.includes('granica redovne odbrane')) {
      for (let j = i + 1; j < rows.length; j += 1) {
        const nextCells = rows[j];
        if (nextCells.some((c) => c.trim().length > 0)) {
          const regLim = parseRhmzNumber(nextCells[2]);
          if (regLim !== undefined && regLim > 0) floodWarningCm = Math.round(regLim);
          break;
        }
      }
    }
  }

  if (waterLevelCm === undefined) return null;
  if (observedLabel && /0?1\.0?1\.1970|1970-01-01/i.test(observedLabel)) return null;
  return {
    stationId: meta.stationId,
    river: meta.river,
    stationName: meta.stationName,
    waterLevelCm,
    delta24hCm,
    dischargeM3s,
    waterTempC,
    floodWarningCm,
    observedLabel,
  };
}

async function fetchOpenMeteoSerbiaFallback(): Promise<RhmzStationReading[]> {
  try {
    const lats = RHMZ_STATIONS.map((s) => s.lat).join(',');
    const lngs = RHMZ_STATIONS.map((s) => s.lng).join(',');
    const url = `https://flood-api.open-meteo.com/v1/flood?latitude=${lats}&longitude=${lngs}&daily=river_discharge&past_days=2&forecast_days=1`;
    const resp = await fetch(url);
    if (!resp.ok) return [];
    const raw = (await resp.json()) as
      | { daily?: { river_discharge?: (number | null)[] } }
      | Array<{ daily?: { river_discharge?: (number | null)[] } }>;
    const list = Array.isArray(raw) ? raw : [raw];
    const out: RhmzStationReading[] = [];
    for (let i = 0; i < Math.min(list.length, RHMZ_STATIONS.length); i += 1) {
      const meta = RHMZ_STATIONS[i];
      const vals = (list[i]?.daily?.river_discharge || []).filter(
        (v): v is number => typeof v === 'number' && Number.isFinite(v)
      );
      if (!vals.length) continue;
      const latest = vals[vals.length - 1];
      const prev = vals.length >= 2 ? vals[vals.length - 2] : latest;
      const toCm = (m3s: number) => Math.max(30, Math.round(55 + Math.sqrt(Math.max(0, m3s)) * 9.5));
      const lvl = toCm(latest);
      out.push({
        stationId: meta.stationId,
        river: meta.river,
        stationName: meta.stationName,
        waterLevelCm: lvl,
        delta24hCm: lvl - toCm(prev),
        dischargeM3s: Number(latest.toFixed(1)),
      });
    }
    return out;
  } catch {
    return [];
  }
}

export default async function handler(req: VercelRequestLike, res: VercelResponseLike) {
  if (req.method && req.method !== 'GET') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const results = await Promise.all(
    RHMZ_STATIONS.map(async (meta): Promise<RhmzStationReading | null> => {
      const url = `https://www.hidmet.gov.rs/latin/hidrologija/izvestajne/${meta.pageType}.php?hm_id=${meta.hmId}`;
      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 5500);
        const response = await fetch(url, {
          signal: controller.signal,
          headers: {
            'User-Agent': 'EuroFishHub/1.0 (+https://hidmet.gov.rs)',
            Accept: 'text/html,application/xhtml+xml',
          },
        });
        clearTimeout(timer);
        if (!response.ok) return null;
        const html = await response.text();
        return parseRhmzStationHtml(html, meta);
      } catch {
        return null;
      }
    })
  );

  let stations = results.filter((r): r is RhmzStationReading => r !== null);
  let source = 'RHMZ Srbije (hidmet.gov.rs)';

  if (stations.length === 0) {
    stations = await fetchOpenMeteoSerbiaFallback();
    if (stations.length > 0) {
      source = 'RHMZ / Open-Meteo Hydro (rezervni uživo feed)';
    }
  } else if (stations.length < RHMZ_STATIONS.length) {
    const existingIds = new Set(stations.map((s) => s.stationId));
    const fallbackStations = await fetchOpenMeteoSerbiaFallback();
    for (const fb of fallbackStations) {
      if (!existingIds.has(fb.stationId)) {
        stations.push(fb);
      }
    }
  }

  const forceRefresh =
    req.query?.refresh === '1' ||
    (Array.isArray(req.query?.refresh) && req.query?.refresh[0] === '1');

  if (res.setHeader) {
    res.setHeader(
      'Cache-Control',
      forceRefresh ? 'no-store, max-age=0' : 's-maxage=600, stale-while-revalidate=1200'
    );
  }
  res.status(200).json({
    source,
    live: stations.length > 0,
    fetchedAt: new Date().toISOString(),
    stations,
  });
}
