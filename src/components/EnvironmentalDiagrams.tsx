import React, { useId, useMemo, useState } from 'react';
import {
  DailyForecastItem,
  HourlyForecastItem,
  LangRecord,
  LanguageCode,
  MoonPhaseInfo,
  RiverStation,
} from '../types/fishing';
import { calculateMoonPhase } from '../utils/moonAndFishing';

interface DiagramCopy {
  pressureLabel: string;
  tempLabel: string;
  rainLabel: string;
  windLabel: string;
  waterLevelLabel: string;
  waterTempLabel: string;
  illuminationLabel: string;
  solunarPeaksLabel: string;
  majorWindowLabel: string;
  minorWindowLabel: string;
  todayLabel: string;
  tomorrowLabel: string;
  floodLabel: string;
  minMaxLabel: string;
}

const DIAGRAM_COPY: LangRecord<DiagramCopy> = {
  sr: {
    pressureLabel: 'Pritisak (hPa)',
    tempLabel: 'Temp (°C)',
    rainLabel: 'Padavine (mm)',
    windLabel: 'Vetar',
    waterLevelLabel: 'Vodostaj 7d (cm)',
    waterTempLabel: 'Temp. vode',
    illuminationLabel: 'Osvetljenost (%)',
    solunarPeaksLabel: '7d lunarni i solunarni ciklus',
    majorWindowLabel: 'Glavni prozor',
    minorWindowLabel: 'Sporedni prozor',
    todayLabel: 'Danas',
    tomorrowLabel: 'Sutra',
    floodLabel: 'Granica',
    minMaxLabel: 'Min / Max',
  },
  en: {
    pressureLabel: 'Pressure (hPa)',
    tempLabel: 'Temp (°C)',
    rainLabel: 'Rain (mm)',
    windLabel: 'Wind',
    waterLevelLabel: '7d Level (cm)',
    waterTempLabel: 'Water temp',
    illuminationLabel: 'Illumination (%)',
    solunarPeaksLabel: '7d Lunar & Solunar Cycle',
    majorWindowLabel: 'Major window',
    minorWindowLabel: 'Minor window',
    todayLabel: 'Today',
    tomorrowLabel: 'Tomorrow',
    floodLabel: 'Flood line',
    minMaxLabel: 'Min / Max',
  },
  de: {
    pressureLabel: 'Luftdruck (hPa)',
    tempLabel: 'Temp (°C)',
    rainLabel: 'Regen (mm)',
    windLabel: 'Wind',
    waterLevelLabel: '7T Pegel (cm)',
    waterTempLabel: 'Wassertemp.',
    illuminationLabel: 'Beleuchtung (%)',
    solunarPeaksLabel: '7T Mond- & Solunarzyklus',
    majorWindowLabel: 'Hauptfenster',
    minorWindowLabel: 'Nebenfenster',
    todayLabel: 'Heute',
    tomorrowLabel: 'Morgen',
    floodLabel: 'Meldehöhe',
    minMaxLabel: 'Min / Max',
  },
  sk: {
    pressureLabel: 'Tlak (hPa)',
    tempLabel: 'Teplota (°C)',
    rainLabel: 'Zrážky (mm)',
    windLabel: 'Vietor',
    waterLevelLabel: '7d Vodostav (cm)',
    waterTempLabel: 'Teplota vody',
    illuminationLabel: 'Osvetlenie (%)',
    solunarPeaksLabel: '7d lunárny a solunárny cyklus',
    majorWindowLabel: 'Hlavné okno',
    minorWindowLabel: 'Vedľajšie okno',
    todayLabel: 'Dnes',
    tomorrowLabel: 'Zajtra',
    floodLabel: 'Limit',
    minMaxLabel: 'Min / Max',
  },
  hu: {
    pressureLabel: 'Légnyomás (hPa)',
    tempLabel: 'Hőm. (°C)',
    rainLabel: 'Csapadék (mm)',
    windLabel: 'Szél',
    waterLevelLabel: '7n Vízállás (cm)',
    waterTempLabel: 'Vízhőfok',
    illuminationLabel: 'Megvilágítás (%)',
    solunarPeaksLabel: '7n holdfázis és szolunár ciklus',
    majorWindowLabel: 'Fő időszak',
    minorWindowLabel: 'Kisebb időszak',
    todayLabel: 'Ma',
    tomorrowLabel: 'Holnap',
    floodLabel: 'Határ',
    minMaxLabel: 'Min / Max',
  },
  fr: {
    pressureLabel: 'Pression (hPa)',
    tempLabel: 'Temp (°C)',
    rainLabel: 'Pluie (mm)',
    windLabel: 'Vent',
    waterLevelLabel: 'Niveau 7j (cm)',
    waterTempLabel: "Temp. de l'eau",
    illuminationLabel: 'Éclairement (%)',
    solunarPeaksLabel: 'Cycle lunaire & solunaire 7j',
    majorWindowLabel: 'Pic majeur',
    minorWindowLabel: 'Pic mineur',
    todayLabel: "Aujourd'hui",
    tomorrowLabel: 'Demain',
    floodLabel: 'Seuil',
    minMaxLabel: 'Min / Max',
  },
  es: {
    pressureLabel: 'Presión (hPa)',
    tempLabel: 'Temp (°C)',
    rainLabel: 'Lluvia (mm)',
    windLabel: 'Viento',
    waterLevelLabel: 'Nivel 7d (cm)',
    waterTempLabel: 'Temp. agua',
    illuminationLabel: 'Iluminación (%)',
    solunarPeaksLabel: 'Ciclo lunar y solunar 7d',
    majorWindowLabel: 'Ventana mayor',
    minorWindowLabel: 'Ventana menor',
    todayLabel: 'Hoy',
    tomorrowLabel: 'Mañana',
    floodLabel: 'Límite',
    minMaxLabel: 'Mín / Máx',
  },
  it: {
    pressureLabel: 'Pressione (hPa)',
    tempLabel: 'Temp (°C)',
    rainLabel: 'Pioggia (mm)',
    windLabel: 'Vento',
    waterLevelLabel: 'Livello 7g (cm)',
    waterTempLabel: 'Temp. acqua',
    illuminationLabel: 'Illuminazione (%)',
    solunarPeaksLabel: 'Ciclo lunare e solunare 7g',
    majorWindowLabel: 'Picco maggiore',
    minorWindowLabel: 'Picco minore',
    todayLabel: 'Oggi',
    tomorrowLabel: 'Domani',
    floodLabel: 'Soglia',
    minMaxLabel: 'Min / Max',
  },
  other: {
    pressureLabel: 'Pressure (hPa)',
    tempLabel: 'Temp (°C)',
    rainLabel: 'Rain (mm)',
    windLabel: 'Wind',
    waterLevelLabel: '7d Level (cm)',
    waterTempLabel: 'Water temp',
    illuminationLabel: 'Illumination (%)',
    solunarPeaksLabel: '7d Lunar & Solunar Cycle',
    majorWindowLabel: 'Major window',
    minorWindowLabel: 'Minor window',
    todayLabel: 'Today',
    tomorrowLabel: 'Tomorrow',
    floodLabel: 'Flood line',
    minMaxLabel: 'Min / Max',
  },
};

function buildSmoothPath(pts: { x: number; y: number }[]): string {
  if (pts.length === 0) return '';
  let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i];
    const p1 = pts[i + 1];
    const mx = ((p0.x + p1.x) / 2).toFixed(1);
    d += ` C ${mx} ${p0.y.toFixed(1)}, ${mx} ${p1.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
  }
  return d;
}

function parseTimeRangeToHours(rangeStr: string): [number, number] | null {
  const match = rangeStr.match(/(\d{1,2}):(\d{2})\s*[-–]\s*(\d{1,2}):(\d{2})/);
  if (!match) return null;
  const start = Number(match[1]) + Number(match[2]) / 60;
  let end = Number(match[3]) + Number(match[4]) / 60;
  if (end <= start) end += 24;
  return [start, Math.min(24, end)];
}

/* ---------------- 1. Hourly Barometer & Weather Diagram ---------------- */
export const HourlyBarometerWeatherDiagram: React.FC<{
  hourly: HourlyForecastItem[];
  lang: LanguageCode;
}> = ({ hourly, lang }) => {
  const copy = DIAGRAM_COPY[lang] || DIAGRAM_COPY.en;
  const slots = useMemo(() => hourly.slice(0, 10), [hourly]);
  const [activeIdx, setActiveIdx] = useState<number | null>(null);

  const chart = useMemo(() => {
    if (slots.length < 2) return null;
    const w = 310;
    const h = 112;
    const padL = 32;
    const padR = 26;
    const padT = 14;
    const padB = 20;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;

    const pVals = slots.map((s) => s.pressureHpa);
    const pMin = Math.min(...pVals) - 2;
    const pMax = Math.max(...pVals) + 2;
    const pSpan = Math.max(4, pMax - pMin);

    const tVals = slots.map((s) => s.tempC);
    const tMin = Math.min(...tVals) - 2;
    const tMax = Math.max(...tVals) + 2;
    const tSpan = Math.max(4, tMax - tMin);

    const coords = slots.map((s, idx) => {
      const x = padL + (idx / Math.max(1, slots.length - 1)) * plotW;
      const yP = h - padB - ((s.pressureHpa - pMin) / pSpan) * plotH;
      const yT = h - padB - ((s.tempC - tMin) / tSpan) * plotH;
      const label = s.time.includes('T') ? s.time.split('T')[1].slice(0, 5) : s.time.slice(0, 5);
      return { ...s, x, yP, yT, label };
    });

    const pPath = buildSmoothPath(coords.map((c) => ({ x: c.x, y: c.yP })));
    const tPath = buildSmoothPath(coords.map((c) => ({ x: c.x, y: c.yT })));
    const baseY = h - padB;
    const pArea = `${pPath} L ${coords[coords.length - 1].x.toFixed(1)} ${baseY} L ${coords[0].x.toFixed(1)} ${baseY} Z`;

    return {
      w,
      h,
      padL,
      padR,
      padT,
      padB,
      coords,
      pPath,
      pArea,
      tPath,
      pMinReal: Math.round(Math.min(...pVals)),
      pMaxReal: Math.round(Math.max(...pVals)),
      tMinReal: Math.round(Math.min(...tVals)),
      tMaxReal: Math.round(Math.max(...tVals)),
    };
  }, [slots]);

  if (!chart) return null;
  const focused = activeIdx !== null ? chart.coords[activeIdx] : chart.coords[0];

  return (
    <div className="mt-3 rounded-xl border border-[#EEF2EC] bg-[#F7F8F5] p-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-[10px]">
        <div className="flex items-center gap-2.5 font-semibold">
          <span className="inline-flex items-center gap-1 text-[#134E3A]">
            <span className="h-2 w-2 rounded-full bg-[#134E3A]" aria-hidden="true" />
            {copy.pressureLabel}
          </span>
          <span className="inline-flex items-center gap-1 text-[#B45309]">
            <span className="h-2 w-2 rounded-full bg-[#D97706]" aria-hidden="true" />
            {copy.tempLabel}
          </span>
        </div>
        {focused && (
          <span className="font-mono font-semibold tabular-nums text-[#141E19]">
            {focused.label} · {Math.round(focused.pressureHpa)} hPa · {Math.round(focused.tempC)}°C ·{' '}
            {focused.precipitationProb}%
          </span>
        )}
      </div>

      <svg
        viewBox={`0 0 ${chart.w} ${chart.h}`}
        className="mt-1.5 h-28 w-full select-none"
        role="img"
        aria-label={`${copy.pressureLabel} & ${copy.tempLabel}`}
        onMouseLeave={() => setActiveIdx(null)}
      >
        <defs>
          <linearGradient id="hourlyBaroGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#134E3A" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#134E3A" stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {[0, 0.5, 1].map((r, i) => {
          const y = chart.padT + r * (chart.h - chart.padT - chart.padB);
          return (
            <line
              key={i}
              x1={chart.padL}
              y1={y}
              x2={chart.w - chart.padR}
              y2={y}
              stroke="#DDE3DA"
              strokeDasharray="2 3"
              strokeWidth="1"
            />
          );
        })}

        <text
          x={chart.padL - 4}
          y={chart.padT + 4}
          textAnchor="end"
          className="fill-[#134E3A] font-mono text-[8px]"
        >
          {chart.pMaxReal}
        </text>
        <text
          x={chart.padL - 4}
          y={chart.h - chart.padB}
          textAnchor="end"
          className="fill-[#134E3A] font-mono text-[8px]"
        >
          {chart.pMinReal}
        </text>

        <text
          x={chart.w - chart.padR + 4}
          y={chart.padT + 4}
          textAnchor="start"
          className="fill-[#B45309] font-mono text-[8px]"
        >
          {chart.tMaxReal}°
        </text>
        <text
          x={chart.w - chart.padR + 4}
          y={chart.h - chart.padB}
          textAnchor="start"
          className="fill-[#B45309] font-mono text-[8px]"
        >
          {chart.tMinReal}°
        </text>

        <path d={chart.pArea} fill="url(#hourlyBaroGrad)" />
        <path
          d={chart.pPath}
          fill="none"
          stroke="#134E3A"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <path
          d={chart.tPath}
          fill="none"
          stroke="#D97706"
          strokeWidth="1.8"
          strokeDasharray="4 2.5"
          strokeLinecap="round"
        />

        {chart.coords.map((pt, idx) => {
          const isFocus = activeIdx === idx;
          return (
            <g
              key={idx}
              onMouseEnter={() => setActiveIdx(idx)}
              onClick={() => setActiveIdx(idx)}
              className="cursor-pointer"
            >
              <circle cx={pt.x} cy={pt.yP} r="10" fill="transparent" />
              <circle
                cx={pt.x}
                cy={pt.yP}
                r={isFocus ? 3.8 : 2.2}
                fill={isFocus ? '#134E3A' : '#FFFFFF'}
                stroke="#134E3A"
                strokeWidth="1.6"
              />
              <circle
                cx={pt.x}
                cy={pt.yT}
                r={isFocus ? 3.5 : 1.8}
                fill={isFocus ? '#D97706' : '#FFFFFF'}
                stroke="#D97706"
                strokeWidth="1.4"
              />
              {(idx === 0 || idx === chart.coords.length - 1 || idx === 4 || isFocus) && (
                <text
                  x={pt.x}
                  y={chart.h - 5}
                  textAnchor="middle"
                  className={`font-mono text-[8px] ${isFocus ? 'fill-[#141E19] font-bold' : 'fill-[#5C6B63]'}`}
                >
                  {pt.label}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
};

/* ---------------- 2. Mini 7d Water Level & Temp Diagram ---------------- */
export const MiniWaterLevelDiagram: React.FC<{
  station: RiverStation;
  lang: LanguageCode;
}> = ({ station, lang }) => {
  const copy = DIAGRAM_COPY[lang] || DIAGRAM_COPY.en;
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const gradUid = useId().replace(/:/g, '');
  const waterGradId = `miniWaterGrad-${gradUid}`;

  const chart = useMemo(() => {
    const rawHistory =
      Array.isArray(station.history7d) && station.history7d.length >= 2
        ? station.history7d
        : Array.from({ length: 7 }, (_, i) => {
            const daysAgo = 6 - i;
            const stepDelta = Math.round((station.delta24hCm || 0) * 0.55);
            return {
              dayLabel: daysAgo === 0 ? copy.todayLabel : `-${daysAgo}d`,
              levelCm: Math.round(station.waterLevelCm - daysAgo * stepDelta),
              waterTempC: Number((station.waterTempC - daysAgo * 0.1).toFixed(1)),
            };
          });
    const pts = rawHistory.map((p, idx) =>
      idx === rawHistory.length - 1
        ? { ...p, levelCm: station.waterLevelCm, waterTempC: station.waterTempC }
        : p
    );
    if (pts.length < 2) return null;

    const w = 310;
    const h = 112;
    const padL = 32;
    const padR = 26;
    const padT = 14;
    const padB = 20;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;

    const lVals = pts.map((p) => p.levelCm);
    const lMinRaw = Math.min(...lVals);
    const lMaxRaw = Math.max(...lVals);
    const padLRange = Math.max(10, Math.round((lMaxRaw - lMinRaw) * 0.25));
    const lMin = lMinRaw - padLRange;
    const lMax = lMaxRaw + padLRange;
    const lSpan = Math.max(8, lMax - lMin);

    const tVals = pts.map((p) => p.waterTempC);
    const tMin = Math.min(...tVals) - 1;
    const tMax = Math.max(...tVals) + 1;
    const tSpan = Math.max(2, tMax - tMin);

    const coords = pts.map((p, idx) => {
      const x = padL + (idx / Math.max(1, pts.length - 1)) * plotW;
      const yL = h - padB - ((p.levelCm - lMin) / lSpan) * plotH;
      const yT = h - padB - ((p.waterTempC - tMin) / tSpan) * plotH;
      const label = idx === pts.length - 1 ? copy.todayLabel : p.dayLabel;
      return { ...p, x, yL, yT, label };
    });

    const accent =
      station.trend === 'porast' ? '#B45309' : station.trend === 'opadanje' ? '#0284C7' : '#134E3A';
    const lPath = buildSmoothPath(coords.map((c) => ({ x: c.x, y: c.yL })));
    const tPath = buildSmoothPath(coords.map((c) => ({ x: c.x, y: c.yT })));
    const baseY = h - padB;
    const areaPath = `${lPath} L ${coords[coords.length - 1].x.toFixed(1)} ${baseY} L ${coords[0].x.toFixed(1)} ${baseY} Z`;

    return {
      w,
      h,
      padL,
      padR,
      padT,
      padB,
      coords,
      accent,
      lPath,
      tPath,
      areaPath,
      lMinRaw,
      lMaxRaw,
      tMinRaw: Math.min(...tVals),
      tMaxRaw: Math.max(...tVals),
    };
  }, [station, copy.todayLabel]);

  if (!chart) return null;
  const focused =
    hoverIdx !== null ? chart.coords[hoverIdx] : chart.coords[chart.coords.length - 1];

  return (
    <div className="mt-3 rounded-xl border border-[#EEF2EC] bg-[#F7F8F5] p-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-[10px]">
        <div className="flex items-center gap-2.5 font-semibold">
          <span className="inline-flex items-center gap-1 text-[#134E3A]">
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: chart.accent }}
              aria-hidden="true"
            />
            {copy.waterLevelLabel}
          </span>
          <span className="inline-flex items-center gap-1 text-[#0284C7]">
            <span className="h-2 w-2 rounded-full bg-[#0284C7]" aria-hidden="true" />
            {copy.waterTempLabel}
          </span>
        </div>
        {focused && (
          <span className="font-mono font-semibold tabular-nums text-[#141E19]">
            {focused.label} · {focused.levelCm} cm · {focused.waterTempC.toFixed(1)}°C
          </span>
        )}
      </div>

      <svg
        viewBox={`0 0 ${chart.w} ${chart.h}`}
        className="mt-1.5 h-28 w-full select-none"
        role="img"
        aria-label={`${copy.waterLevelLabel} ${station.river}`}
        onMouseLeave={() => setHoverIdx(null)}
      >
        <defs>
          <linearGradient id={waterGradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={chart.accent} stopOpacity="0.26" />
            <stop offset="100%" stopColor={chart.accent} stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {[0, 0.5, 1].map((r, i) => {
          const y = chart.padT + r * (chart.h - chart.padT - chart.padB);
          return (
            <line
              key={i}
              x1={chart.padL}
              y1={y}
              x2={chart.w - chart.padR}
              y2={y}
              stroke="#DDE3DA"
              strokeDasharray="2 3"
              strokeWidth="1"
            />
          );
        })}

        <text
          x={chart.padL - 4}
          y={chart.padT + 4}
          textAnchor="end"
          className="fill-[#47554E] font-mono text-[8px]"
        >
          {chart.lMaxRaw}
        </text>
        <text
          x={chart.padL - 4}
          y={chart.h - chart.padB}
          textAnchor="end"
          className="fill-[#47554E] font-mono text-[8px]"
        >
          {chart.lMinRaw}
        </text>

        <text
          x={chart.w - chart.padR + 4}
          y={chart.padT + 4}
          textAnchor="start"
          className="fill-[#0284C7] font-mono text-[8px]"
        >
          {chart.tMaxRaw.toFixed(0)}°
        </text>
        <text
          x={chart.w - chart.padR + 4}
          y={chart.h - chart.padB}
          textAnchor="start"
          className="fill-[#0284C7] font-mono text-[8px]"
        >
          {chart.tMinRaw.toFixed(0)}°
        </text>

        <path d={chart.areaPath} fill={`url(#${waterGradId})`} />
        <path
          d={chart.lPath}
          fill="none"
          stroke={chart.accent}
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <path
          d={chart.tPath}
          fill="none"
          stroke="#0284C7"
          strokeWidth="1.6"
          strokeDasharray="3 2.5"
          strokeLinecap="round"
        />

        {chart.coords.map((pt, idx) => {
          const isFocus = hoverIdx === idx || (hoverIdx === null && idx === chart.coords.length - 1);
          return (
            <g
              key={idx}
              onMouseEnter={() => setHoverIdx(idx)}
              onClick={() => setHoverIdx(idx)}
              className="cursor-pointer"
            >
              <circle cx={pt.x} cy={pt.yL} r="10" fill="transparent" />
              <circle
                cx={pt.x}
                cy={pt.yL}
                r={isFocus ? 3.8 : 2.3}
                fill={isFocus ? chart.accent : '#FFFFFF'}
                stroke={chart.accent}
                strokeWidth="1.6"
              />
              {(idx === 0 || idx === 3 || idx === chart.coords.length - 1) && (
                <text
                  x={pt.x}
                  y={chart.h - 5}
                  textAnchor="middle"
                  className={`font-mono text-[8px] ${
                    idx === chart.coords.length - 1 ? 'fill-[#141E19] font-bold' : 'fill-[#5C6B63]'
                  }`}
                >
                  {pt.label}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
};

/* ---------------- 3. 7-Day Multi-Day Weather & Pressure Diagram ---------------- */
export const MultiDayWeatherDiagram: React.FC<{
  daily: DailyForecastItem[];
  selectedDayOffset: number;
  onSelectDay: (offset: number) => void;
  lang: LanguageCode;
  locale: string;
}> = ({ daily, selectedDayOffset, onSelectDay, lang, locale }) => {
  const copy = DIAGRAM_COPY[lang] || DIAGRAM_COPY.en;
  const days = useMemo(() => daily.slice(0, 7), [daily]);

  const chart = useMemo(() => {
    if (days.length < 2) return null;
    const w = 640;
    const h = 168;
    const padL = 36;
    const padR = 32;
    const padT = 20;
    const padB = 28;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;

    const allTemps = days.flatMap((d) => [d.tempMinC, d.tempMaxC]);
    const tMin = Math.min(...allTemps) - 2;
    const tMax = Math.max(...allTemps) + 3;
    const tSpan = Math.max(6, tMax - tMin);

    const maxRain = Math.max(5, ...days.map((d) => d.precipitationSumMm));

    const coords = days.map((d, idx) => {
      const x = padL + (idx / Math.max(1, days.length - 1)) * plotW;
      const yMax = h - padB - ((d.tempMaxC - tMin) / tSpan) * plotH;
      const yMin = h - padB - ((d.tempMinC - tMin) / tSpan) * plotH;
      const rainBarH = (d.precipitationSumMm / maxRain) * (plotH * 0.42);
      const label =
        idx === 0
          ? copy.todayLabel
          : idx === 1
            ? copy.tomorrowLabel
            : new Date(d.date + 'T12:00:00').toLocaleDateString(locale, { weekday: 'short' });
      return { ...d, idx, x, yMax, yMin, rainBarH, label };
    });

    const maxPath = buildSmoothPath(coords.map((c) => ({ x: c.x, y: c.yMax })));
    const minPath = buildSmoothPath(coords.map((c) => ({ x: c.x, y: c.yMin })));

    // Envelope polygon between Temp Max (forward) and Temp Min (reverse)
    const bandPoints = [
      ...coords.map((c) => `${c.x.toFixed(1)},${c.yMax.toFixed(1)}`),
      ...[...coords].reverse().map((c) => `${c.x.toFixed(1)},${c.yMin.toFixed(1)}`),
    ].join(' ');

    return {
      w,
      h,
      padL,
      padR,
      padT,
      padB,
      coords,
      maxPath,
      minPath,
      bandPoints,
      tMinLabel: Math.round(Math.min(...allTemps)),
      tMaxLabel: Math.round(Math.max(...allTemps)),
      maxRain: Math.round(maxRain),
    };
  }, [days, copy.todayLabel, copy.tomorrowLabel, locale]);

  if (!chart) return null;
  const activeDay = chart.coords[selectedDayOffset] || chart.coords[0];

  return (
    <div className="rounded-xl border border-[#EEF2EC] bg-[#F7F8F5] p-3.5 space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap items-center gap-3 font-semibold text-[11px]">
          <span className="inline-flex items-center gap-1.5 text-[#B45309]">
            <span className="h-2.5 w-2.5 rounded-full bg-[#D97706]" aria-hidden="true" />
            Max °C
          </span>
          <span className="inline-flex items-center gap-1.5 text-[#0284C7]">
            <span className="h-2.5 w-2.5 rounded-full bg-[#0284C7]" aria-hidden="true" />
            Min °C
          </span>
          <span className="inline-flex items-center gap-1.5 text-[#134E3A]">
            <span className="h-2.5 w-2.5 rounded-sm bg-[#134E3A]/35" aria-hidden="true" />
            {copy.rainLabel}
          </span>
        </div>

        {activeDay && (
          <div className="font-mono text-xs font-semibold tabular-nums text-[#141E19]">
            <span className="capitalize">{activeDay.label}</span> ·{' '}
            <span className="text-[#B45309]">{Math.round(activeDay.tempMaxC)}°</span> /{' '}
            <span className="text-[#0284C7]">{Math.round(activeDay.tempMinC)}°C</span> ·{' '}
            {activeDay.precipitationSumMm.toFixed(1)} mm · {Math.round(activeDay.windMaxKmh)} km/h
            {activeDay.pressureHpa ? ` · ${Math.round(activeDay.pressureHpa)} hPa` : ''}
          </div>
        )}
      </div>

      <div className="w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${chart.w} ${chart.h}`}
          className="h-44 w-full min-w-[380px] select-none"
          role="img"
          aria-label={copy.tempLabel}
        >
          {[0, 0.5, 1].map((r, i) => {
            const y = chart.padT + r * (chart.h - chart.padT - chart.padB);
            return (
              <line
                key={i}
                x1={chart.padL}
                y1={y}
                x2={chart.w - chart.padR}
                y2={y}
                stroke="#DDE3DA"
                strokeDasharray="3 3"
                strokeWidth="1"
              />
            );
          })}

          <text
            x={chart.padL - 6}
            y={chart.padT + 4}
            textAnchor="end"
            className="fill-[#B45309] font-mono text-[9px]"
          >
            {chart.tMaxLabel}°
          </text>
          <text
            x={chart.padL - 6}
            y={chart.h - chart.padB}
            textAnchor="end"
            className="fill-[#0284C7] font-mono text-[9px]"
          >
            {chart.tMinLabel}°
          </text>
          <text
            x={chart.w - chart.padR + 4}
            y={chart.h - chart.padB}
            textAnchor="start"
            className="fill-[#134E3A] font-mono text-[8px]"
          >
            0mm
          </text>
          <text
            x={chart.w - chart.padR + 4}
            y={chart.h - chart.padB - (chart.h - chart.padT - chart.padB) * 0.42}
            textAnchor="start"
            className="fill-[#134E3A] font-mono text-[8px]"
          >
            {chart.maxRain}mm
          </text>

          {/* Precipitation bars behind temperature curves */}
          {chart.coords.map((pt) => (
            <rect
              key={`rain-${pt.idx}`}
              x={pt.x - 10}
              y={chart.h - chart.padB - pt.rainBarH}
              width={20}
              height={Math.max(1.5, pt.rainBarH)}
              rx={3}
              fill="#134E3A"
              fillOpacity={selectedDayOffset === pt.idx ? 0.35 : 0.16}
            />
          ))}

          {/* Shaded min-max thermal band */}
          <polygon points={chart.bandPoints} fill="#D97706" fillOpacity="0.1" />

          <path
            d={chart.maxPath}
            fill="none"
            stroke="#D97706"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <path
            d={chart.minPath}
            fill="none"
            stroke="#0284C7"
            strokeWidth="2.2"
            strokeDasharray="4 2.5"
            strokeLinecap="round"
          />

          {chart.coords.map((pt) => {
            const isSel = selectedDayOffset === pt.idx;
            return (
              <g
                key={`day-${pt.idx}`}
                onClick={() => onSelectDay(pt.idx)}
                onMouseEnter={() => onSelectDay(pt.idx)}
                className="cursor-pointer"
              >
                {isSel && (
                  <line
                    x1={pt.x}
                    y1={chart.padT}
                    x2={pt.x}
                    y2={chart.h - chart.padB}
                    stroke="#134E3A"
                    strokeDasharray="2 3"
                    strokeOpacity="0.4"
                  />
                )}
                <circle cx={pt.x} cy={pt.yMax} r="14" fill="transparent" />
                <circle
                  cx={pt.x}
                  cy={pt.yMax}
                  r={isSel ? 4.8 : 3.2}
                  fill={isSel ? '#D97706' : '#FFFFFF'}
                  stroke="#D97706"
                  strokeWidth="2"
                />
                <circle
                  cx={pt.x}
                  cy={pt.yMin}
                  r={isSel ? 4.2 : 2.8}
                  fill={isSel ? '#0284C7' : '#FFFFFF'}
                  stroke="#0284C7"
                  strokeWidth="1.8"
                />
                <text
                  x={pt.x}
                  y={pt.yMax - 7}
                  textAnchor="middle"
                  className={`font-mono text-[9px] font-bold ${isSel ? 'fill-[#92400E]' : 'fill-[#47554E]'}`}
                >
                  {Math.round(pt.tempMaxC)}°
                </text>
                <text
                  x={pt.x}
                  y={chart.h - 8}
                  textAnchor="middle"
                  className={`font-mono text-[9px] capitalize ${isSel ? 'fill-[#141E19] font-bold' : 'fill-[#5C6B63]'}`}
                >
                  {pt.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
};

/* ---------------- 4. Moon Phases 7d Illumination & 24h Solunar Windows Diagram ---------------- */
export const MoonPhases7dDiagram: React.FC<{
  selectedDayOffset: number;
  onSelectDay?: (offset: number) => void;
  activeMoon: MoonPhaseInfo;
  lang: LanguageCode;
  locale: string;
}> = ({ selectedDayOffset, onSelectDay, activeMoon, lang, locale }) => {
  const copy = DIAGRAM_COPY[lang] || DIAGRAM_COPY.en;
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const gradUid = useId().replace(/:/g, '');
  const moonGradId = `moonIllumGrad-${gradUid}`;

  const days = useMemo(() => {
    return Array.from({ length: 7 }, (_, idx) => {
      const d = new Date();
      d.setDate(d.getDate() + idx);
      const info = calculateMoonPhase(d, lang);
      const label =
        idx === 0
          ? copy.todayLabel
          : idx === 1
            ? copy.tomorrowLabel
            : d.toLocaleDateString(locale, { weekday: 'short' });
      return { idx, label, info };
    });
  }, [lang, locale, copy.todayLabel, copy.tomorrowLabel]);

  const chart = useMemo(() => {
    const w = 310;
    const h = 94;
    const padL = 28;
    const padR = 14;
    const padT = 16;
    const padB = 18;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;

    const coords = days.map((d, i) => {
      const x = padL + (i / 6) * plotW;
      const y = h - padB - (d.info.illuminationPct / 100) * plotH;
      return { ...d, x, y };
    });
    const path = buildSmoothPath(coords.map((c) => ({ x: c.x, y: c.y })));
    const baseY = h - padB;
    const area = `${path} L ${coords[coords.length - 1].x.toFixed(1)} ${baseY} L ${coords[0].x.toFixed(1)} ${baseY} Z`;
    return { w, h, padL, padR, padT, padB, coords, path, area };
  }, [days]);

  const focusedIdx = hoverIdx !== null ? hoverIdx : selectedDayOffset;
  const focusedDay = days[focusedIdx] || days[0];

  const majorSegs = activeMoon.majorWindows
    .map(parseTimeRangeToHours)
    .filter((v): v is [number, number] => v !== null);
  const minorSegs = activeMoon.minorWindows
    .map(parseTimeRangeToHours)
    .filter((v): v is [number, number] => v !== null);

  return (
    <div className="mt-3 rounded-xl border border-[#EEF2EC] bg-[#F7F8F5] p-2.5 space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2 text-[10px]">
        <span className="font-semibold text-[#134E3A]">{copy.solunarPeaksLabel}</span>
        <span className="font-mono font-semibold tabular-nums text-[#141E19]">
          <span className="capitalize">{focusedDay.label}</span> · {focusedDay.info.illuminationPct}%
        </span>
      </div>

      <svg
        viewBox={`0 0 ${chart.w} ${chart.h}`}
        className="h-24 w-full select-none"
        role="img"
        aria-label={copy.illuminationLabel}
        onMouseLeave={() => setHoverIdx(null)}
      >
        <defs>
          <linearGradient id={moonGradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#D97706" stopOpacity="0.28" />
            <stop offset="55%" stopColor="#134E3A" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#134E3A" stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {[0, 0.5, 1].map((r, i) => {
          const y = chart.padT + r * (chart.h - chart.padT - chart.padB);
          return (
            <line
              key={i}
              x1={chart.padL}
              y1={y}
              x2={chart.w - chart.padR}
              y2={y}
              stroke="#DDE3DA"
              strokeDasharray="2 3"
              strokeWidth="1"
            />
          );
        })}

        <text x={chart.padL - 4} y={chart.padT + 4} textAnchor="end" className="fill-[#5C6B63] font-mono text-[8px]">
          100%
        </text>
        <text x={chart.padL - 4} y={chart.h - chart.padB} textAnchor="end" className="fill-[#5C6B63] font-mono text-[8px]">
          0%
        </text>

        <path d={chart.area} fill={`url(#${moonGradId})`} />
        <path d={chart.path} fill="none" stroke="#134E3A" strokeWidth="2.1" strokeLinecap="round" />

        {chart.coords.map((pt) => {
          const isSel = pt.idx === focusedIdx;
          const isPeak = pt.info.fishingRating === 'Visoka';
          return (
            <g
              key={pt.idx}
              onMouseEnter={() => setHoverIdx(pt.idx)}
              onClick={() => {
                setHoverIdx(pt.idx);
                onSelectDay?.(pt.idx);
              }}
              className="cursor-pointer"
            >
              <circle cx={pt.x} cy={pt.y} r="10" fill="transparent" />
              <circle
                cx={pt.x}
                cy={pt.y}
                r={isSel ? 4.4 : isPeak ? 3.4 : 2.3}
                fill={isSel ? '#134E3A' : isPeak ? '#D97706' : '#FFFFFF'}
                stroke={isPeak && !isSel ? '#D97706' : '#134E3A'}
                strokeWidth="1.6"
              />
              {(isSel || pt.idx === 0 || pt.idx === 6) && (
                <text
                  x={pt.x}
                  y={pt.y - 6}
                  textAnchor="middle"
                  className="fill-[#141E19] font-mono text-[8px] font-bold"
                >
                  {pt.info.illuminationPct}%
                </text>
              )}
              <text
                x={pt.x}
                y={chart.h - 4}
                textAnchor="middle"
                className={`font-mono text-[8px] capitalize ${isSel ? 'fill-[#134E3A] font-bold' : 'fill-[#5C6B63]'}`}
              >
                {pt.label}
              </text>
            </g>
          );
        })}
      </svg>

      {/* 24h Major & Minor Solunar Feeding Strip */}
      <div className="space-y-1 border-t border-[#DDE3DA]/70 pt-2">
        <div className="flex flex-wrap items-center justify-between gap-2 text-[10px]">
          <span className="inline-flex items-center gap-1 font-semibold text-[#134E3A]">
            <span className="h-2 w-2 rounded-xs bg-[#134E3A]" aria-hidden="true" />
            {copy.majorWindowLabel}: {activeMoon.majorWindows.join(' · ')}
          </span>
          <span className="inline-flex items-center gap-1 font-semibold text-[#B45309]">
            <span className="h-2 w-2 rounded-xs bg-[#D97706]" aria-hidden="true" />
            {copy.minorWindowLabel}: {activeMoon.minorWindows[0]}
          </span>
        </div>
        <div className="relative h-2.5 w-full overflow-hidden rounded-full bg-[#DDE3DA]/80">
          {minorSegs.map(([s, e], idx) => (
            <div
              key={`min-${idx}`}
              style={{
                left: `${(s / 24) * 100}%`,
                width: `${Math.max(4, ((e - s) / 24) * 100)}%`,
              }}
              className="absolute top-0 bottom-0 rounded-full bg-[#D97706]/80"
            />
          ))}
          {majorSegs.map(([s, e], idx) => (
            <div
              key={`maj-${idx}`}
              style={{
                left: `${(s / 24) * 100}%`,
                width: `${Math.max(6, ((e - s) / 24) * 100)}%`,
              }}
              className="absolute top-0 bottom-0 rounded-full bg-[#134E3A]"
            />
          ))}
        </div>
        <div className="flex justify-between font-mono text-[9px] text-[#5C6B63]">
          <span>00:00</span>
          <span>06:00</span>
          <span>12:00</span>
          <span>18:00</span>
          <span>24:00</span>
        </div>
      </div>
    </div>
  );
};
