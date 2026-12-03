import {
  CatchEntry,
  FeedingLog,
  FishingSpot,
  SonarPoint,
  SonarTerrain,
  TackleShop,
} from '../types/fishing';

export function haversineDistanceKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function getBuiltinShops(): TackleShop[] {
  return [];
}

export function buildShopNavigationUrl(shop: Pick<TackleShop, 'lat' | 'lng' | 'address' | 'city'>): string {
  if (Number.isFinite(shop.lat) && Number.isFinite(shop.lng) && (shop.lat !== 0 || shop.lng !== 0)) {
    return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
      `${shop.lat},${shop.lng}`
    )}&travelmode=driving`;
  }
  const destQuery = [shop.address, shop.city].filter(Boolean).join(', ');
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
    destQuery || '0,0'
  )}&travelmode=driving`;
}

export function findNearestShops(
  lat: number,
  lng: number,
  customShops: TackleShop[],
  limit: number = 5
): Array<{ shop: TackleShop; distanceKm: number }> {
  const mapEligibleCustom = customShops.filter(
    (s) =>
      s.showOnMap !== false &&
      Number.isFinite(s.lat) &&
      Number.isFinite(s.lng) &&
      (s.lat !== 0 || s.lng !== 0)
  );
  const allShops = [...mapEligibleCustom];
  if (allShops.length === 0) return [];

  return allShops
    .map((shop) => ({
      shop,
      distanceKm: haversineDistanceKm(lat, lng, shop.lat, shop.lng),
    }))
    .sort((a, b) => a.distanceKm - b.distanceKm)
    .slice(0, Math.max(1, limit));
}

export function findNearestShop(
  lat: number,
  lng: number,
  customShops: TackleShop[]
): { shop: TackleShop; distanceKm: number } | null {
  return findNearestShops(lat, lng, customShops, 1)[0] ?? null;
}

export interface SpotLinkedSummary {
  feedings: FeedingLog[];
  lastFeeding?: FeedingLog;
  catches: CatchEntry[];
  lastCatch?: CatchEntry;
  totalCatchWeightKg: number;
  biggestCatchKg: number;
}

export function getSpotLinkedHistory(
  spot: FishingSpot,
  feedings: FeedingLog[],
  catches: CatchEntry[]
): SpotLinkedSummary {
  const normalizedSpotName = spot.name.trim().toLowerCase();

  const linkedFeedings = feedings
    .filter((f) => {
      if (f.spotId && f.spotId === spot.id) return true;
      if (f.spotName.trim().toLowerCase() === normalizedSpotName) return true;
      return false;
    })
    .sort((a, b) => new Date(b.fedAt).getTime() - new Date(a.fedAt).getTime());

  const linkedCatches = catches
    .filter((c) => {
      const locLower = (c.locationName || '').trim().toLowerCase();
      if (locLower && (locLower.includes(normalizedSpotName) || normalizedSpotName.includes(locLower))) {
        return true;
      }
      if (c.lat !== undefined && c.lng !== undefined) {
        return haversineDistanceKm(spot.lat, spot.lng, c.lat, c.lng) <= 0.25;
      }
      return false;
    })
    .sort((a, b) => new Date(b.caughtAt).getTime() - new Date(a.caughtAt).getTime());

  const totalCatchWeightKg = linkedCatches.reduce((sum, c) => sum + c.weightKg, 0);
  const biggestCatchKg = linkedCatches.reduce((max, c) => Math.max(max, c.weightKg), 0);

  return {
    feedings: linkedFeedings,
    lastFeeding: linkedFeedings[0],
    catches: linkedCatches,
    lastCatch: linkedCatches[0],
    totalCatchWeightKg,
    biggestCatchKg,
  };
}

function parseNmeaCoord(raw: string, hemi: string): number | null {
  if (!raw || !hemi) return null;
  const val = Number(raw);
  if (Number.isNaN(val) || val === 0) return null;
  const deg = Math.floor(val / 100);
  const min = val - deg * 100;
  let decimal = deg + min / 60;
  if (hemi === 'S' || hemi === 'W') decimal = -decimal;
  return Number(decimal.toFixed(6));
}

export function parseSonarData(
  rawText: string,
  fileName: string,
  riverName: string
): SonarTerrain | null {
  const trimmed = rawText.trim();
  if (!trimmed) return null;

  const lowerName = fileName.toLowerCase();
  const points: SonarPoint[] = [];
  let sourceFormat: SonarTerrain['sourceFormat'] = 'csv';

  // 1. GPX XML (<wpt> / <trkpt>)
  if (lowerName.endsWith('.gpx') || trimmed.startsWith('<?xml') || trimmed.includes('<gpx')) {
    sourceFormat = 'gpx';
    const doc = new DOMParser().parseFromString(trimmed, 'application/xml');
    const nodes = [...doc.querySelectorAll('trkpt'), ...doc.querySelectorAll('wpt')];
    for (const node of nodes) {
      const lat = Number(node.getAttribute('lat'));
      const lng = Number(node.getAttribute('lon'));
      if (Number.isNaN(lat) || Number.isNaN(lng)) continue;
      const depthEl =
        node.querySelector('depth') ||
        node.querySelector('gpxtpx\\:depth') ||
        node.querySelector('ele');
      const tempEl =
        node.querySelector('watertemp') ||
        node.querySelector('gpxtpx\\:wtemp') ||
        node.querySelector('temp');
      const timeEl = node.querySelector('time');
      let depthM = depthEl ? Math.abs(Number(depthEl.textContent)) : 2.5;
      if (Number.isNaN(depthM) || depthM > 250) depthM = 2.5;
      const waterTempC = tempEl ? Number(tempEl.textContent) : undefined;
      points.push({
        lat,
        lng,
        depthM: Number(depthM.toFixed(2)),
        waterTempC: waterTempC && !Number.isNaN(waterTempC) ? Number(waterTempC.toFixed(1)) : undefined,
        recordedAt: timeEl?.textContent || undefined,
      });
    }
  }
  // 2. JSON / GeoJSON
  else if (lowerName.endsWith('.json') || lowerName.endsWith('.geojson') || trimmed.startsWith('{') || trimmed.startsWith('[')) {
    sourceFormat = 'json';
    try {
      const parsed = JSON.parse(trimmed);
      if (parsed?.type === 'FeatureCollection' && Array.isArray(parsed.features)) {
        for (const f of parsed.features) {
          const coords = f?.geometry?.coordinates;
          if (Array.isArray(coords) && coords.length >= 2) {
            const lng = Number(coords[0]);
            const lat = Number(coords[1]);
            const depthRaw =
              f?.properties?.depth ?? f?.properties?.depthM ?? f?.properties?.Depth ?? coords[2] ?? 2.5;
            const tempRaw = f?.properties?.waterTempC ?? f?.properties?.temp ?? f?.properties?.wtemp;
            if (!Number.isNaN(lat) && !Number.isNaN(lng)) {
              points.push({
                lat,
                lng,
                depthM: Number(Math.abs(Number(depthRaw) || 2.5).toFixed(2)),
                waterTempC:
                  tempRaw !== undefined && !Number.isNaN(Number(tempRaw))
                    ? Number(Number(tempRaw).toFixed(1))
                    : undefined,
                bottomHardness:
                  typeof f?.properties?.hardness === 'string' ? f.properties.hardness : undefined,
              });
            }
          }
        }
      } else if (Array.isArray(parsed)) {
        for (const row of parsed) {
          const lat = Number(row?.lat ?? row?.latitude);
          const lng = Number(row?.lng ?? row?.lon ?? row?.longitude);
          const depth = Number(row?.depth ?? row?.depthM ?? 2.5);
          if (!Number.isNaN(lat) && !Number.isNaN(lng)) {
            points.push({
              lat,
              lng,
              depthM: Number(Math.abs(depth || 2.5).toFixed(2)),
              waterTempC:
                row?.waterTempC !== undefined ? Number(row.waterTempC) : undefined,
            });
          }
        }
      }
    } catch {
      // Fallback
    }
  }
  // 3. NMEA-0183 sentences ($GPGGA/$GPRMC + $SDDBT/$SDDPT/$YXMTW)
  else if (lowerName.endsWith('.nmea') || trimmed.includes('$GP') || trimmed.includes('$GN') || trimmed.includes('$SD')) {
    sourceFormat = 'nmea';
    const lines = trimmed.split(/\r?\n/);
    let lastLat: number | null = null;
    let lastLng: number | null = null;
    let lastTemp: number | undefined;

    for (const line of lines) {
      const clean = line.split('*')[0]?.trim();
      if (!clean.startsWith('$')) continue;
      const parts = clean.split(',');
      const tag = parts[0];

      if ((tag.endsWith('GGA') || tag.endsWith('GLL')) && parts.length >= 6) {
        const lat = parseNmeaCoord(parts[2] || parts[1], parts[3] || parts[2]);
        const lng = parseNmeaCoord(parts[4] || parts[3], parts[5] || parts[4]);
        if (lat !== null && lng !== null) {
          lastLat = lat;
          lastLng = lng;
        }
      } else if (tag.endsWith('RMC') && parts.length >= 7) {
        const lat = parseNmeaCoord(parts[3], parts[4]);
        const lng = parseNmeaCoord(parts[5], parts[6]);
        if (lat !== null && lng !== null) {
          lastLat = lat;
          lastLng = lng;
        }
      } else if (tag.endsWith('MTW') && parts[1]) {
        const t = Number(parts[1]);
        if (!Number.isNaN(t)) lastTemp = Number(t.toFixed(1));
      } else if (tag.endsWith('DBT') && parts.length >= 4) {
        const depthM = Number(parts[3]);
        if (lastLat !== null && lastLng !== null && !Number.isNaN(depthM)) {
          points.push({
            lat: lastLat,
            lng: lastLng,
            depthM: Number(depthM.toFixed(2)),
            waterTempC: lastTemp,
          });
        }
      } else if (tag.endsWith('DPT') && parts[1]) {
        const base = Number(parts[1]);
        const offset = Number(parts[2] || 0);
        if (lastLat !== null && lastLng !== null && !Number.isNaN(base)) {
          points.push({
            lat: lastLat,
            lng: lastLng,
            depthM: Number((base + (Number.isNaN(offset) ? 0 : offset)).toFixed(2)),
            waterTempC: lastTemp,
          });
        }
      }
    }
  }
  // 4. CSV (Deeper, Garmin, Lowrance CSV: lat,lon,depth,temp)
  else {
    sourceFormat = 'csv';
    const lines = trimmed.split(/\r?\n/).filter((l) => l.trim().length > 0);
    if (lines.length > 0) {
      const delim = lines[0].includes(';') ? ';' : ',';
      const firstCols = lines[0].split(delim).map((c) => c.trim().toLowerCase());
      const hasHeader = firstCols.some((c) => /[a-z]/.test(c));
      let latIdx = firstCols.findIndex((c) => c.includes('lat'));
      let lngIdx = firstCols.findIndex((c) => c.includes('lon') || c.includes('lng'));
      let depthIdx = firstCols.findIndex((c) => c.includes('depth') || c.includes('dubina'));
      let tempIdx = firstCols.findIndex((c) => c.includes('temp'));
      let hardIdx = firstCols.findIndex((c) => c.includes('hard') || c.includes('bottom'));

      if (!hasHeader || latIdx < 0 || lngIdx < 0) {
        latIdx = 0;
        lngIdx = 1;
        depthIdx = 2;
        tempIdx = 3;
      }

      const startRow = hasHeader ? 1 : 0;
      for (let i = startRow; i < lines.length; i++) {
        const cols = lines[i].split(delim).map((c) => c.trim());
        const lat = Number(cols[latIdx]);
        const lng = Number(cols[lngIdx]);
        if (Number.isNaN(lat) || Number.isNaN(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) {
          continue;
        }
        const depth = depthIdx >= 0 ? Number(cols[depthIdx]) : 2.5;
        const temp = tempIdx >= 0 && cols[tempIdx] ? Number(cols[tempIdx]) : undefined;
        const hardness = hardIdx >= 0 && cols[hardIdx] ? cols[hardIdx] : undefined;
        points.push({
          lat,
          lng,
          depthM: Number((Number.isNaN(depth) ? 2.5 : Math.abs(depth)).toFixed(2)),
          waterTempC: temp !== undefined && !Number.isNaN(temp) ? Number(temp.toFixed(1)) : undefined,
          bottomHardness: hardness,
        });
      }
    }
  }

  if (points.length === 0) return null;

  const trimmedPoints = points.slice(0, 400);
  const depths = trimmedPoints.map((p) => p.depthM);
  const minDepthM = Number(Math.min(...depths).toFixed(2));
  const maxDepthM = Number(Math.max(...depths).toFixed(2));
  const avgDepthM = Number(
    (depths.reduce((s, d) => s + d, 0) / depths.length).toFixed(2)
  );

  // Detect top 3 deep holes / drop-off hotspots
  const hotspots: SonarTerrain['hotspots'] = [];
  const sortedByDepth = [...trimmedPoints].sort((a, b) => b.depthM - a.depthM);
  for (const pt of sortedByDepth) {
    const tooClose = hotspots.some(
      (h) => haversineDistanceKm(h.lat, h.lng, pt.lat, pt.lng) < 0.03
    );
    if (!tooClose) {
      hotspots.push({
        lat: pt.lat,
        lng: pt.lng,
        depthM: pt.depthM,
        label: `Sonar ${pt.depthM.toFixed(1)} m`,
      });
    }
    if (hotspots.length >= 3) break;
  }

  return {
    id: `sonar_${Date.now()}`,
    name: fileName || `${riverName} Sonar`,
    river: riverName,
    sourceFormat,
    importedAt: new Date().toISOString(),
    points: trimmedPoints,
    minDepthM,
    maxDepthM,
    avgDepthM,
    hotspots,
  };
}

export function buildSampleSonarCsv(centerLat: number, centerLng: number): string {
  const rows = [
    'latitude,longitude,depth_m,water_temp_c,bottom_hardness',
    `${(centerLat + 0.0005).toFixed(5)},${(centerLng - 0.0012).toFixed(5)},1.6,13.4,Sand`,
    `${(centerLat + 0.0004).toFixed(5)},${(centerLng - 0.0008).toFixed(5)},2.8,13.3,Clay`,
    `${(centerLat + 0.0002).toFixed(5)},${(centerLng - 0.0004).toFixed(5)},4.9,13.1,Hard Gravel`,
    `${centerLat.toFixed(5)},${centerLng.toFixed(5)},6.8,12.9,Deep Hole`,
    `${(centerLat - 0.0002).toFixed(5)},${(centerLng + 0.0004).toFixed(5)},5.4,13.0,Drop-off`,
    `${(centerLat - 0.0004).toFixed(5)},${(centerLng + 0.0009).toFixed(5)},3.1,13.2,Silt`,
    `${(centerLat - 0.0006).toFixed(5)},${(centerLng + 0.0014).toFixed(5)},1.9,13.5,Weed Edge`,
  ];
  return rows.join('\n');
}
