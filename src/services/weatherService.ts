import { LanguageCode, PressureTrend, WeatherSnapshot } from '../types/fishing';
import { getWeatherCodeLabel } from '../utils/moonAndFishing';

interface OpenMeteoResponse {
  current?: {
    temperature_2m: number;
    apparent_temperature: number;
    relative_humidity_2m: number;
    surface_pressure: number;
    wind_speed_10m: number;
    wind_gusts_10m?: number;
    wind_direction_10m: number;
    cloud_cover: number;
    weather_code: number;
    precipitation?: number;
  };
  hourly?: {
    time: string[];
    temperature_2m: number[];
    precipitation_probability: number[];
    precipitation?: number[];
    wind_speed_10m: number[];
    wind_gusts_10m?: number[];
    weather_code: number[];
    surface_pressure: number[];
    cape?: number[];
    uv_index?: number[];
    visibility?: number[];
  };
  daily?: {
    time: string[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    precipitation_sum: number[];
    wind_speed_10m_max: number[];
    wind_gusts_10m_max?: number[];
    weather_code: number[];
    uv_index_max?: number[];
    sunrise?: string[];
    sunset?: string[];
  };
}

export async function fetchLiveWeather(
  lat: number,
  lng: number,
  locationLabel: string,
  lang: LanguageCode = 'sr'
): Promise<WeatherSnapshot> {
  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}` +
    `&current=temperature_2m,apparent_temperature,relative_humidity_2m,surface_pressure,wind_speed_10m,wind_gusts_10m,wind_direction_10m,cloud_cover,weather_code,precipitation` +
    `&hourly=temperature_2m,precipitation_probability,precipitation,wind_speed_10m,wind_gusts_10m,weather_code,surface_pressure,cape,uv_index,visibility` +
    `&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,wind_speed_10m_max,wind_gusts_10m_max,weather_code,uv_index_max,sunrise,sunset` +
    `&timezone=auto&forecast_days=7`;

  const res = await fetch(url);
  if (!res.ok) {
    throw new Error('Weather forecast unavailable.');
  }
  const data = (await res.json()) as OpenMeteoResponse;

  if (!data.current) {
    throw new Error('Missing current weather data.');
  }

  const nowHourIndex = Math.max(
    0,
    (data.hourly?.time || []).findIndex((t) => new Date(t).getTime() >= Date.now() - 3600000)
  );

  const currentPressure = data.current.surface_pressure;
  const futurePressure =
    data.hourly?.surface_pressure?.[nowHourIndex + 6] ??
    data.hourly?.surface_pressure?.[6] ??
    currentPressure;
  let pressureTrend: PressureTrend = 'stabilan';
  if (futurePressure - currentPressure >= 1.5) pressureTrend = 'raste';
  else if (futurePressure - currentPressure <= -1.5) pressureTrend = 'pada';

  const mapHourlySlice = (startIdx: number, count: number) =>
    (data.hourly?.time || []).slice(startIdx, startIdx + count).map((time, idx) => {
      const i = startIdx + idx;
      return {
        time,
        tempC: data.hourly?.temperature_2m?.[i] ?? data.current!.temperature_2m,
        precipitationProb: data.hourly?.precipitation_probability?.[i] ?? 0,
        precipitationMm: data.hourly?.precipitation?.[i] ?? 0,
        windKmh: data.hourly?.wind_speed_10m?.[i] ?? data.current!.wind_speed_10m,
        windGustsKmh:
          data.hourly?.wind_gusts_10m?.[i] ??
          data.current!.wind_gusts_10m ??
          data.current!.wind_speed_10m,
        pressureHpa: data.hourly?.surface_pressure?.[i] ?? currentPressure,
        weatherCode: data.hourly?.weather_code?.[i] ?? data.current!.weather_code,
        cape: data.hourly?.cape?.[i] ?? 0,
        uvIndex: data.hourly?.uv_index?.[i] ?? 0,
        visibilityM: data.hourly?.visibility?.[i] ?? 10000,
      };
    });

  const hourly = mapHourlySlice(nowHourIndex, 10);
  const hourly48 = mapHourlySlice(nowHourIndex, 48);

  const pressureByDay = new Map<string, number[]>();
  const capeByDay = new Map<string, number>();
  const hTimes = data.hourly?.time || [];
  const hPress = data.hourly?.surface_pressure || [];
  const hCape = data.hourly?.cape || [];
  for (let i = 0; i < hTimes.length; i++) {
    const dayKey = hTimes[i].slice(0, 10);
    const val = hPress[i];
    if (typeof val === 'number' && !Number.isNaN(val)) {
      const arr = pressureByDay.get(dayKey) || [];
      arr.push(val);
      pressureByDay.set(dayKey, arr);
    }
    const cVal = hCape[i];
    if (typeof cVal === 'number' && !Number.isNaN(cVal)) {
      const prev = capeByDay.get(dayKey) ?? 0;
      if (cVal > prev) capeByDay.set(dayKey, cVal);
    }
  }

  const daily = (data.daily?.time || []).slice(0, 7).map((date, i) => {
    const dayPressList = pressureByDay.get(date);
    const avgPress =
      dayPressList && dayPressList.length > 0
        ? Math.round(dayPressList.reduce((a, b) => a + b, 0) / dayPressList.length)
        : Math.round(currentPressure);
    return {
      date,
      tempMaxC: data.daily?.temperature_2m_max?.[i] ?? data.current!.temperature_2m,
      tempMinC: data.daily?.temperature_2m_min?.[i] ?? data.current!.temperature_2m - 4,
      precipitationSumMm: data.daily?.precipitation_sum?.[i] ?? 0,
      windMaxKmh: data.daily?.wind_speed_10m_max?.[i] ?? data.current!.wind_speed_10m,
      windGustsMaxKmh:
        data.daily?.wind_gusts_10m_max?.[i] ??
        data.daily?.wind_speed_10m_max?.[i] ??
        data.current!.wind_speed_10m,
      weatherCode: data.daily?.weather_code?.[i] ?? data.current!.weather_code,
      pressureHpa: avgPress,
      uvIndexMax: data.daily?.uv_index_max?.[i] ?? 0,
      sunrise: data.daily?.sunrise?.[i],
      sunset: data.daily?.sunset?.[i],
      capeMax: capeByDay.get(date) ?? 0,
    };
  });

  const nowSlot = hourly[0];

  return {
    locationLabel,
    tempC: data.current.temperature_2m,
    apparentTempC: data.current.apparent_temperature,
    humidityPct: data.current.relative_humidity_2m,
    pressureHpa: data.current.surface_pressure,
    pressureTrend,
    windKmh: data.current.wind_speed_10m,
    windGustsKmh:
      data.current.wind_gusts_10m ?? nowSlot?.windGustsKmh ?? data.current.wind_speed_10m,
    windDirectionDeg: data.current.wind_direction_10m,
    cloudCoverPct: data.current.cloud_cover,
    weatherCode: data.current.weather_code,
    weatherLabel: getWeatherCodeLabel(data.current.weather_code, lang),
    precipitationMm: data.current.precipitation ?? nowSlot?.precipitationMm ?? 0,
    cape: nowSlot?.cape ?? 0,
    uvIndex: nowSlot?.uvIndex ?? daily[0]?.uvIndexMax ?? 0,
    visibilityM: nowSlot?.visibilityM ?? 10000,
    sunrise: daily[0]?.sunrise,
    sunset: daily[0]?.sunset,
    hourly,
    hourly48,
    daily,
    fetchedAt: new Date().toISOString(),
  };
}

