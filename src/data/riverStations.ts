import { EUROPEAN_WATERS_EXTRA_STATIONS } from './europeanWatersCatalog';
import { SERBIA_FULL_COURSE_STATIONS } from './serbiaFullRiversCatalog';
import { RiverHistoryPoint, RiverStation, WaterClarity, WaterTrend } from '../types/fishing';

function buildHistory(currentCm: number, delta24h: number, currentTemp: number): RiverHistoryPoint[] {
  const prev1 = currentCm - delta24h;
  const step = Math.round(delta24h * 0.45);
  return [
    { dayLabel: '-6d', levelCm: prev1 - step * 5, waterTempC: Number((currentTemp - 0.8).toFixed(1)) },
    { dayLabel: '-5d', levelCm: prev1 - step * 4, waterTempC: Number((currentTemp - 0.7).toFixed(1)) },
    { dayLabel: '-4d', levelCm: prev1 - step * 3, waterTempC: Number((currentTemp - 0.5).toFixed(1)) },
    { dayLabel: '-3d', levelCm: prev1 - step * 2, waterTempC: Number((currentTemp - 0.4).toFixed(1)) },
    { dayLabel: '-2d', levelCm: prev1 - step, waterTempC: Number((currentTemp - 0.2).toFixed(1)) },
    { dayLabel: '-1d', levelCm: prev1, waterTempC: Number((currentTemp - 0.1).toFixed(1)) },
    { dayLabel: '0d', levelCm: currentCm, waterTempC: Number(currentTemp.toFixed(1)) },
  ];
}

function makeStation(
  id: string,
  river: string,
  station: string,
  countryCode: string,
  countryName: string,
  region: RiverStation['region'],
  lat: number,
  lng: number,
  waterLevelCm: number,
  delta24hCm: number,
  waterTempC: number,
  clarity: WaterClarity,
  floodWarningCm: number,
  typicalSpecies: string[],
  dischargeM3s?: number
): RiverStation {
  const trend: WaterTrend =
    delta24hCm >= 5 ? 'porast' : delta24hCm <= -5 ? 'opadanje' : 'stagnira';
  return {
    id,
    river,
    station,
    waterBodyType: 'river',
    countryCode,
    countryName,
    region,
    lat,
    lng,
    waterLevelCm,
    delta24hCm,
    trend,
    waterTempC,
    clarity,
    normalRangeCm: [Math.max(-90, waterLevelCm - 120), waterLevelCm + 140],
    floodWarningCm,
    rapidAlertThresholdCm: 15,
    typicalSpecies,
    history7d: buildHistory(waterLevelCm, delta24hCm, waterTempC),
    dischargeM3s,
  };
}

const BASE_RIVER_STATIONS: RiverStation[] = [
  // BALKAN & DANUBE BASIN (Default Tamiš & Serbia stations kept with original IDs)
  makeStation('tamis-pancevo', 'Tamiš', 'Pančevo', 'RS', 'Serbia', 'balkan', 44.8708, 20.6403, 182, 0, 9.6, 'Blago zamućena', 530, ['Šaran', 'Štuka', 'Som', 'Smuđ', 'Babuška', 'Deverika'], 92),
  makeStation('tamis-secanj', 'Tamiš', 'Sečanj', 'RS', 'Serbia', 'balkan', 45.3667, 20.7725, 245, 0, 9.0, 'Blago zamućena', 400, ['Šaran', 'Som', 'Štuka', 'Babuška', 'Smuđ'], 50),
  makeStation('tamis-jasa-tomic', 'Tamiš', 'Jaša Tomić', 'RS', 'Serbia', 'balkan', 45.4481, 20.8542, 72, 0, 8.8, 'Blago zamućena', 340, ['Šaran', 'Štuka', 'Som', 'Klen', 'Babuška'], 48),
  makeStation('dunav-novi-sad', 'Dunav / Danube', 'Novi Sad', 'RS', 'Serbia', 'balkan', 45.2551, 19.8452, 248, 0, 11.4, 'Blago zamućena', 450, ['Šaran', 'Smuđ', 'Som', 'Babuška', 'Mrena', 'Deverika'], 3180),
  makeStation('dunav-beograd', 'Dunav / Danube', 'Zemun / Beograd', 'RS', 'Serbia', 'balkan', 44.8442, 20.4139, 312, 0, 11.8, 'Blago zamućena', 550, ['Smuđ', 'Som', 'Šaran', 'Deverika', 'Bucov'], 4250),
  makeStation('dunav-apatin', 'Dunav / Danube', 'Apatin', 'RS', 'Serbia', 'balkan', 45.6714, 18.9839, 304, 0, 11.1, 'Blago zamućena', 600, ['Šaran', 'Štuka', 'Som', 'Babuška', 'Smuđ'], 2940),
  makeStation('sava-sabac', 'Sava', 'Šabac', 'RS', 'Serbia', 'balkan', 44.7568, 19.6929, 196, -11, 12.1, 'Bistra', 400, ['Šaran', 'Štuka', 'Smuđ', 'Som', 'Babuška'], 1420),
  makeStation('tisa-senta', 'Tisa / Tisza', 'Senta', 'RS', 'Serbia', 'balkan', 45.9317, 20.0911, 285, -6, 12.0, 'Blago zamućena', 550, ['Som', 'Smuđ', 'Šaran', 'Štuka', 'Deverika'], 890),
  makeStation('drina-bajina-basta', 'Drina', 'Bajina Bašta', 'RS', 'Serbia', 'balkan', 43.9722, 19.5661, 164, 0, 8.6, 'Bistra', 320, ['Mladica', 'Lipljen', 'Pastrmka', 'Skobalj', 'Mrena', 'Klen'], 390),
  makeStation('velika-morava-ljubicevo', 'Velika Morava', 'Ljubičevski most', 'RS', 'Serbia', 'balkan', 44.5889, 21.1328, -42, 5, 11.2, 'Bistra', 260, ['Mrena', 'Klen', 'Skobalj', 'Som', 'Šaran'], 265),
  makeStation('sava-zagreb', 'Sava', 'Zagreb', 'HR', 'Croatia', 'balkan', 45.786, 15.951, 148, 3, 10.6, 'Bistra', 380, ['Mrena', 'Klen', 'Štuka', 'Smuđ', 'Šaran'], 310),
  makeStation('drava-osijek', 'Drava', 'Osijek', 'HR', 'Croatia', 'balkan', 45.561, 18.698, 212, 8, 10.9, 'Blago zamućena', 430, ['Smuđ', 'Som', 'Šaran', 'Štuka', 'Bucov'], 590),
  makeStation('sava-ljubljana', 'Sava', 'Ljubljana / Tacen', 'SI', 'Slovenia', 'balkan', 46.114, 14.462, 118, -2, 8.4, 'Bistra', 280, ['Mladica', 'Pastrmka', 'Lipljen', 'Klen', 'Mrena'], 115),
  makeStation('neretva-mostar', 'Neretva', 'Mostar', 'BA', 'Bosnia & Herzegovina', 'balkan', 43.343, 17.807, 154, 4, 9.8, 'Bistra', 360, ['Pastrmka', 'Lipljen', 'Klen', 'Mrena'], 240),
  makeStation('vardar-skopje', 'Vardar', 'Skopje', 'MK', 'North Macedonia', 'balkan', 41.997, 21.433, 124, 2, 11.6, 'Blago zamućena', 310, ['Klen', 'Mrena', 'Skobalj', 'Šaran'], 135),
  makeStation('maritsa-plovdiv', 'Maritsa', 'Plovdiv', 'BG', 'Bulgaria', 'balkan', 42.15, 24.75, 138, 6, 12.6, 'Blago zamućena', 340, ['Som', 'Šaran', 'Klen', 'Mrena'], 165),
  makeStation('dunav-tulcea', 'Danube Delta', 'Tulcea', 'RO', 'Romania', 'balkan', 45.178, 28.803, 294, 7, 12.2, 'Blago zamućena', 470, ['Štuka', 'Som', 'Šaran', 'Smuđ', 'Bucov'], 6420),

  // CENTRAL EUROPE (Slovakia, Hungary, Germany, Austria, Czechia, Poland, Switzerland, Netherlands)
  makeStation('dunav-bratislava', 'Dunaj / Danube', 'Bratislava', 'SK', 'Slovakia', 'central', 48.136, 17.117, 368, 12, 10.2, 'Blago zamućena', 650, ['Smuđ', 'Šaran', 'Som', 'Mrena', 'Bucov'], 2180),
  makeStation('dunav-komarno', 'Dunaj / Danube', 'Komárno / Komárom', 'SK', 'Slovakia', 'central', 47.752, 18.128, 326, 10, 10.5, 'Blago zamućena', 610, ['Šaran', 'Smuđ', 'Som', 'Deverika', 'Mrena'], 2340),
  makeStation('vah-piestany', 'Váh', 'Piešťany', 'SK', 'Slovakia', 'central', 48.594, 17.845, 194, -4, 9.8, 'Bistra', 390, ['Šaran', 'Smuđ', 'Klen', 'Mrena', 'Pastrmka'], 175),
  makeStation('hron-banska', 'Hron', 'Banská Bystrica', 'SK', 'Slovakia', 'central', 48.735, 19.146, 132, 3, 8.2, 'Bistra', 290, ['Pastrmka', 'Lipljen', 'Mladica', 'Klen', 'Mrena'], 58),
  makeStation('dunav-budapest', 'Duna / Danube', 'Budapest', 'HU', 'Hungary', 'central', 47.498, 19.04, 342, 11, 10.8, 'Blago zamućena', 680, ['Smuđ', 'Šaran', 'Som', 'Bucov', 'Mrena'], 2410),
  makeStation('tisa-szeged', 'Tisza', 'Szeged', 'HU', 'Hungary', 'central', 46.253, 20.148, 298, -7, 11.9, 'Blago zamućena', 650, ['Som', 'Smuđ', 'Šaran', 'Štuka', 'Deverika'], 840),
  makeStation('tisa-tokaj', 'Tisza', 'Tokaj', 'HU', 'Hungary', 'central', 48.124, 21.41, 276, 6, 10.9, 'Blago zamućena', 590, ['Som', 'Smuđ', 'Šaran', 'Štuka', 'Bucov'], 520),
  makeStation('raba-gyor', 'Rába', 'Győr', 'HU', 'Hungary', 'central', 47.687, 17.634, 168, 4, 10.7, 'Bistra', 380, ['Šaran', 'Klen', 'Mrena', 'Smuđ', 'Štuka'], 105),
  makeStation('dunav-wien', 'Donau / Danube', 'Wien', 'AT', 'Austria', 'central', 48.221, 16.402, 318, 9, 9.9, 'Bistra', 580, ['Šaran', 'Smuđ', 'Som', 'Štuka', 'Mrena'], 1980),
  makeStation('inn-innsbruck', 'Inn', 'Innsbruck', 'AT', 'Austria', 'central', 47.269, 11.404, 185, 5, 7.6, 'Bistra', 390, ['Pastrmka', 'Lipljen', 'Mladica', 'Klen'], 210),
  makeStation('dunav-passau', 'Donau / Danube', 'Passau', 'DE', 'Germany', 'central', 48.574, 13.462, 412, 6, 9.4, 'Blago zamućena', 700, ['Smuđ', 'Šaran', 'Som', 'Štuka', 'Mrena'], 1540),
  makeStation('dunav-regensburg', 'Donau / Danube', 'Regensburg', 'DE', 'Germany', 'central', 49.022, 12.101, 296, 5, 9.6, 'Bistra', 520, ['Šaran', 'Smuđ', 'Štuka', 'Mrena', 'Klen'], 490),
  makeStation('rhine-koln', 'Rhein / Rhine', 'Köln', 'DE', 'Germany', 'central', 50.937, 6.964, 344, -8, 10.6, 'Bistra', 740, ['Smuđ', 'Som', 'Mrena', 'Šaran', 'Klen', 'Bucov'], 2160),
  makeStation('main-frankfurt', 'Main', 'Frankfurt am Main', 'DE', 'Germany', 'central', 50.107, 8.682, 224, 2, 11.1, 'Blago zamućena', 460, ['Smuđ', 'Šaran', 'Som', 'Deverika', 'Klen'], 235),
  makeStation('elbe-dresden', 'Elbe / Labe', 'Dresden', 'DE', 'Germany', 'central', 51.055, 13.738, 218, -5, 10.4, 'Bistra', 500, ['Smuđ', 'Štuka', 'Šaran', 'Som', 'Klen'], 340),
  makeStation('elbe-hamburg', 'Elbe', 'Hamburg', 'DE', 'Germany', 'central', 53.541, 9.972, 336, 14, 10.1, 'Blago zamućena', 620, ['Smuđ', 'Štuka', 'Som', 'Deverika', 'Bucov'], 820),
  makeStation('weser-bremen', 'Weser', 'Bremen', 'DE', 'Germany', 'central', 53.074, 8.802, 248, 3, 10.3, 'Blago zamućena', 490, ['Smuđ', 'Štuka', 'Deverika', 'Šaran'], 360),
  makeStation('rhine-basel', 'Rhein / Rhine', 'Basel', 'CH', 'Switzerland', 'central', 47.56, 7.589, 290, 6, 9.2, 'Bistra', 560, ['Pastrmka', 'Lipljen', 'Mrena', 'Klen', 'Štuka'], 1080),
  makeStation('rhine-arnhem', 'Nederrijn / Rhine', 'Arnhem', 'NL', 'Netherlands', 'central', 51.976, 5.908, 286, -6, 10.8, 'Blago zamućena', 580, ['Smuđ', 'Štuka', 'Bucov', 'Deverika', 'Šaran'], 1920),
  makeStation('vltava-praha', 'Vltava', 'Praha', 'CZ', 'Czechia', 'central', 50.087, 14.414, 198, 2, 9.7, 'Bistra', 420, ['Šaran', 'Smuđ', 'Štuka', 'Klen', 'Mrena'], 165),
  makeStation('vistula-krakow', 'Wisła / Vistula', 'Kraków', 'PL', 'Poland', 'central', 50.052, 19.936, 224, 5, 9.9, 'Blago zamućena', 470, ['Smuđ', 'Štuka', 'Klen', 'Mrena', 'Šaran'], 145),
  makeStation('vistula-warszawa', 'Wisła / Vistula', 'Warszawa', 'PL', 'Poland', 'central', 52.24, 21.031, 246, -4, 10.1, 'Blago zamućena', 550, ['Som', 'Smuđ', 'Štuka', 'Bucov', 'Deverika'], 610),
  makeStation('oder-wroclaw', 'Odra / Oder', 'Wrocław', 'PL', 'Poland', 'central', 51.115, 17.033, 214, 3, 10.3, 'Bistra', 450, ['Smuđ', 'Štuka', 'Klen', 'Deverika', 'Šaran'], 185),

  // WESTERN EUROPE (France, UK, Ireland, Belgium)
  makeStation('seine-paris', 'Seine', 'Paris', 'FR', 'France', 'western', 48.856, 2.341, 256, 4, 11.4, 'Blago zamućena', 520, ['Smuđ', 'Som', 'Štuka', 'Šaran', 'Klen'], 390),
  makeStation('loire-orleans', 'Loire', 'Orléans', 'FR', 'France', 'western', 47.898, 1.908, 192, -3, 11.8, 'Bistra', 410, ['Som', 'Štuka', 'Smuđ', 'Šaran', 'Mrena'], 340),
  makeStation('rhone-lyon', 'Rhône', 'Lyon', 'FR', 'France', 'western', 45.758, 4.838, 274, 11, 11.6, 'Blago zamućena', 540, ['Som', 'Šaran', 'Smuđ', 'Mrena', 'Klen'], 680),
  makeStation('garonne-toulouse', 'Garonne', 'Toulouse', 'FR', 'France', 'western', 43.601, 1.436, 176, 2, 12.1, 'Bistra', 380, ['Som', 'Šaran', 'Mrena', 'Klen', 'Štuka'], 220),
  makeStation('thames-henley', 'Thames', 'Henley / London', 'GB', 'United Kingdom', 'western', 51.537, -0.899, 184, 3, 10.9, 'Bistra', 360, ['Štuka', 'Mrena', 'Klen', 'Šaran', 'Deverika'], 95),
  makeStation('severn-shrewsbury', 'Severn', 'Shrewsbury', 'GB', 'United Kingdom', 'western', 52.708, -2.754, 198, 6, 10.2, 'Blago zamućena', 410, ['Mrena', 'Klen', 'Štuka', 'Deverika'], 110),
  makeStation('shannon-athlone', 'Shannon', 'Athlone', 'IE', 'Ireland', 'western', 53.423, -7.94, 212, 4, 10.4, 'Bistra', 390, ['Štuka', 'Pastrmka', 'Deverika', 'Linjak'], 185),
  makeStation('meuse-namur', 'Meuse / Maas', 'Namur', 'BE', 'Belgium', 'western', 50.463, 4.868, 206, -2, 10.5, 'Bistra', 420, ['Smuđ', 'Štuka', 'Mrena', 'Klen', 'Deverika'], 270),

  // SOUTHERN EUROPE (Italy, Spain, Portugal)
  makeStation('po-ferrara', 'Po', 'Ferrara', 'IT', 'Italy', 'southern', 44.885, 11.608, 318, 9, 13.8, 'Blago zamućena', 640, ['Som', 'Šaran', 'Smuđ', 'Bucov', 'Mrena'], 1580),
  makeStation('tiber-roma', 'Tevere / Tiber', 'Roma', 'IT', 'Italy', 'southern', 41.898, 12.468, 242, 3, 14.4, 'Blago zamućena', 520, ['Šaran', 'Mrena', 'Klen', 'Som'], 245),
  makeStation('ebro-mequinenza', 'Ebro', 'Mequinenza', 'ES', 'Spain', 'southern', 41.367, 0.301, 264, -2, 15.2, 'Bistra', 480, ['Som', 'Smuđ', 'Šaran', 'Mrena'], 420),
  makeStation('tagus-lisboa', 'Tejo / Tagus', 'Santarém / Lisboa', 'PT', 'Portugal', 'southern', 39.236, -8.686, 232, 4, 15.6, 'Bistra', 470, ['Šaran', 'Mrena', 'Som'], 380),
  makeStation('douro-porto', 'Douro', 'Porto', 'PT', 'Portugal', 'southern', 41.14, -8.613, 248, 6, 14.1, 'Bistra', 490, ['Šaran', 'Mrena', 'Pastrmka'], 510),

  // NORTHERN & EASTERN EUROPE (Norway, Sweden, Finland, Lithuania, Ukraine)
  makeStation('glomma-kongsvinger', 'Glomma', 'Kongsvinger', 'NO', 'Norway', 'northern_eastern', 60.189, 11.999, 194, 5, 7.2, 'Bistra', 410, ['Štuka', 'Pastrmka', 'Lipljen', 'Smuđ'], 580),
  makeStation('dalalven-avesta', 'Dalälven', 'Avesta', 'SE', 'Sweden', 'northern_eastern', 60.145, 16.174, 186, 2, 7.8, 'Bistra', 390, ['Štuka', 'Smuđ', 'Pastrmka', 'Deverika'], 370),
  makeStation('kemijoki-rovaniemi', 'Kemijoki', 'Rovaniemi', 'FI', 'Finland', 'northern_eastern', 66.5, 25.729, 204, 4, 6.1, 'Bistra', 430, ['Štuka', 'Pastrmka', 'Lipljen'], 520),
  makeStation('nemunas-kaunas', 'Nemunas', 'Kaunas', 'LT', 'Lithuania', 'northern_eastern', 54.896, 23.886, 228, -3, 9.1, 'Bistra', 480, ['Smuđ', 'Štuka', 'Deverika', 'Mrena', 'Klen'], 490),
  makeStation('dniester-mohyliv', 'Dniester', 'Mohyliv-Podilskyi', 'UA', 'Ukraine', 'northern_eastern', 48.444, 27.795, 238, 8, 10.6, 'Blago zamućena', 510, ['Som', 'Šaran', 'Smuđ', 'Mrena', 'Štuka'], 340),
  makeStation('dnieper-kyiv', 'Dnipro / Dnieper', 'Kyiv', 'UA', 'Ukraine', 'northern_eastern', 50.458, 30.531, 294, 5, 10.2, 'Blago zamućena', 580, ['Smuđ', 'Som', 'Štuka', 'Šaran', 'Deverika'], 1460),
];

const _seenIds = new Set<string>(BASE_RIVER_STATIONS.map((s) => s.id));
const _mergedFullCourse: RiverStation[] = [];
for (const s of SERBIA_FULL_COURSE_STATIONS) {
  if (!_seenIds.has(s.id)) {
    _seenIds.add(s.id);
    _mergedFullCourse.push(s);
  }
}
const _mergedExtra: RiverStation[] = [];
for (const s of EUROPEAN_WATERS_EXTRA_STATIONS) {
  if (!_seenIds.has(s.id)) {
    _seenIds.add(s.id);
    _mergedExtra.push(s);
  }
}
export const DEFAULT_RIVER_STATIONS: RiverStation[] = [
  ...BASE_RIVER_STATIONS,
  ..._mergedFullCourse,
  ..._mergedExtra,
];

export const POPULAR_SPECIES = [
  'Šaran',
  'Smuđ',
  'Som',
  'Štuka',
  'Klen',
  'Mrena',
  'Babuška',
  'Deverika',
  'Skobalj',
  'Pastrmka',
  'Bucov',
];
