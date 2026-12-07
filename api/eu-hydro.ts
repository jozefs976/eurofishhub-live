// Vercel Serverless Function: /api/eu-hydro
// Fetches live European water levels from PEGELONLINE (Germany) & Open-Meteo GloFAS.

interface VercelRequestLike {
  method?: string;
}

interface VercelResponseLike {
  status: (code: number) => VercelResponseLike;
  setHeader?: (name: string, value: string) => void;
  json: (payload: unknown) => void;
}

const PEGELONLINE_TARGETS: Record<string, { stationId: string; river: string; stationName: string }> = {
  'aa9179c1-17ef-4c61-a48a-74193fa7bfdf': { stationId: 'lake-constance', river: 'Bodensko jezero (Bodensee)', stationName: 'Konstanz' },
  '9f12c405-35ac-4d90-9b7b-023be355867e': { stationId: 'dunav-passau', river: 'Donau / Danube', stationName: 'Passau' },
  'eebd633a-3af0-4b79-83d5-b6490765e06c': { stationId: 'dunav-regensburg', river: 'Donau / Danube', stationName: 'Regensburg' },
  '70272185-b2b3-4178-96b8-43bea330dcae': { stationId: 'elbe-dresden', river: 'Elbe / Labe', stationName: 'Dresden' },
  'd488c5cc-4de9-4631-8ce1-0db0e700b546': { stationId: 'elbe-hamburg', river: 'Elbe', stationName: 'Hamburg' },
  '66ff3eb4-513b-478b-abd2-2f5126ea66fd': { stationId: 'main-frankfurt', river: 'Main', stationName: 'Frankfurt am Main' },
  'a6ee8177-107b-47dd-bcfd-30960ccc6e9c': { stationId: 'rhine-koln', river: 'Rhein / Rhine', stationName: 'Köln' },
  'ff02f181-491c-4925-ad13-07edd2ddb3f1': { stationId: 'canal-main-donau', river: 'Main–Donau–Kanal', stationName: 'Bamberg' },
};

const EU_GLOFAS_STATIONS = [
  { stationId: 'dunav-bratislava', river: 'Dunaj / Danube', stationName: 'Bratislava', lat: 48.136, lng: 17.117, baseWaterTempC: 10.2 },
  { stationId: 'dunav-komarno', river: 'Dunaj / Danube', stationName: 'Komárno', lat: 47.752, lng: 18.128, baseWaterTempC: 10.5 },
  { stationId: 'dunav-budapest', river: 'Duna / Danube', stationName: 'Budapest', lat: 47.497, lng: 19.040, baseWaterTempC: 11.4 },
  { stationId: 'dunav-vienna', river: 'Donau / Danube', stationName: 'Wien', lat: 48.208, lng: 16.373, baseWaterTempC: 10.1 },
  { stationId: 'sava-zagreb', river: 'Sava', stationName: 'Zagreb', lat: 45.785, lng: 15.966, baseWaterTempC: 11.8 },
  { stationId: 'drava-osijek', river: 'Drava', stationName: 'Osijek', lat: 45.563, lng: 18.695, baseWaterTempC: 11.9 },
  { stationId: 'tisa-szeged', river: 'Tisza / Tisa', stationName: 'Szeged', lat: 46.253, lng: 20.141, baseWaterTempC: 12.2 },
  { stationId: 'po-ferrara', river: 'Po', stationName: 'Pontelagoscuro / Ferrara', lat: 44.888, lng: 11.608, baseWaterTempC: 14.2 },
  { stationId: 'ebro-meguinenza', river: 'Ebro', stationName: 'Mequinenza / Caspe', lat: 41.372, lng: 0.301, baseWaterTempC: 16.5 },
  { stationId: 'seine-paris', river: 'Seine', stationName: 'Paris', lat: 48.856, lng: 2.352, baseWaterTempC: 12.0 },
];

export default async function handler(req: VercelRequestLike, res: VercelResponseLike) {
  if (req.method && req.method !== 'GET') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const stations: Array<{
    stationId: string;
    river: string;
    stationName: string;
    waterLevelCm?: number;
    delta24hCm?: number;
    dischargeM3s?: number;
    waterTempC?: number;
    dataSource: string;
    observedLabel?: string;
  }> = [];

  // 1. PEGELONLINE live gauges
  try {
    const uuids = Object.keys(PEGELONLINE_TARGETS).join(',');
    const resp = await fetch(
      `https://www.pegelonline.wsv.de/webservices/rest-api/v2/stations.json?ids=${encodeURIComponent(uuids)}&includeTimeseries=true&includeCurrentMeasurement=true`
    );
    if (resp.ok) {
      const list = (await resp.json()) as Array<{
        uuid?: string;
        timeseries?: Array<{
          shortname?: string;
          currentMeasurement?: { value?: number; timestamp?: string; trend?: number };
        }>;
      }>;
      for (const item of list) {
        const meta = item.uuid ? PEGELONLINE_TARGETS[item.uuid] : undefined;
        if (!meta) continue;
        const wTs = item.timeseries?.find((ts) => ts.shortname === 'W');
        const qTs = item.timeseries?.find((ts) => ts.shortname === 'Q');
        const wtTs = item.timeseries?.find((ts) => ts.shortname === 'WT');
        const val = wTs?.currentMeasurement?.value;
        if (typeof val === 'number' && Number.isFinite(val)) {
          const trendVal = wTs?.currentMeasurement?.trend;
          stations.push({
            stationId: meta.stationId,
            river: meta.river,
            stationName: meta.stationName,
            waterLevelCm: Math.round(val),
            delta24hCm: trendVal === 1 ? 6 : trendVal === -1 ? -6 : 0,
            dischargeM3s:
              typeof qTs?.currentMeasurement?.value === 'number'
                ? Number(qTs.currentMeasurement.value.toFixed(1))
                : undefined,
            waterTempC:
              typeof wtTs?.currentMeasurement?.value === 'number'
                ? Number(wtTs.currentMeasurement.value.toFixed(1))
                : undefined,
            dataSource: 'PEGELONLINE (WSV.de)',
            observedLabel: wTs?.currentMeasurement?.timestamp,
          });
        }
      }
    }
  } catch {
    // Non-blocking
  }

  // 2. Open-Meteo GloFAS European rivers
  try {
    const lats = EU_GLOFAS_STATIONS.map((s) => s.lat).join(',');
    const lngs = EU_GLOFAS_STATIONS.map((s) => s.lng).join(',');
    const resp = await fetch(
      `https://flood-api.open-meteo.com/v1/flood?latitude=${lats}&longitude=${lngs}&daily=river_discharge&past_days=2&forecast_days=1`
    );
    if (resp.ok) {
      const raw = (await resp.json()) as
        | { daily?: { river_discharge?: (number | null)[] } }
        | Array<{ daily?: { river_discharge?: (number | null)[] } }>;
      const list = Array.isArray(raw) ? raw : [raw];
      for (let i = 0; i < Math.min(list.length, EU_GLOFAS_STATIONS.length); i += 1) {
        const meta = EU_GLOFAS_STATIONS[i];
        const vals = (list[i]?.daily?.river_discharge || []).filter(
          (v): v is number => typeof v === 'number' && Number.isFinite(v)
        );
        if (!vals.length) continue;
        const latest = vals[vals.length - 1];
        const prev = vals.length >= 2 ? vals[vals.length - 2] : latest;
        const toCm = (m3s: number) => Math.max(30, Math.round(55 + Math.sqrt(Math.max(0, m3s)) * 9.5));
        const lvl = toCm(latest);
        stations.push({
          stationId: meta.stationId,
          river: meta.river,
          stationName: meta.stationName,
          waterLevelCm: lvl,
          delta24hCm: lvl - toCm(prev),
          dischargeM3s: Number(latest.toFixed(1)),
          waterTempC: meta.baseWaterTempC,
          dataSource: 'Open-Meteo GloFAS',
        });
      }
    }
  } catch {
    // Non-blocking
  }

  if (res.setHeader) {
    res.setHeader('Cache-Control', 's-maxage=900, stale-while-revalidate=1800');
  }
  res.status(200).json({
    source: 'EU Hydro Atlas (PEGELONLINE + Open-Meteo GloFAS)',
    live: stations.length > 0,
    fetchedAt: new Date().toISOString(),
    stations,
  });
}
