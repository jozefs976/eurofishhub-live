import React, { useMemo, useState } from 'react';
import {
  Anchor,
  Clock,
  Fish,
  Gauge,
  Moon,
  Sparkles,
  Target,
  Utensils,
  Waves,
  Wrench,
} from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import { getPhaseDText, translateRigSystem } from '../i18n/phaseDTranslations';
import { translateSpecies } from '../i18n/translations';
import { CatchEntry, LanguageCode } from '../types/fishing';

interface PersonalSuccessInsightsProps {
  catches: CatchEntry[];
  selectedSpecies?: string | null;
  onClearSpecies?: () => void;
}

const BANDS: Record<LanguageCode, { low: string; mid: string; high: string }> = {
  sr: { low: 'Niži (< 1008 hPa)', mid: 'Optimalan (1008–1020 hPa)', high: 'Visok (> 1020 hPa)' },
  en: { low: 'Low (< 1008 hPa)', mid: 'Stable (1008–1020 hPa)', high: 'High (> 1020 hPa)' },
  de: { low: 'Tief (< 1008 hPa)', mid: 'Stabil (1008–1020 hPa)', high: 'Hoch (> 1020 hPa)' },
  sk: { low: 'Nízky (< 1008 hPa)', mid: 'Stabilný (1008–1020 hPa)', high: 'Vysoký (> 1020 hPa)' },
  hu: { low: 'Alacsony (< 1008 hPa)', mid: 'Stabil (1008–1020 hPa)', high: 'Magas (> 1020 hPa)' },
  fr: { low: 'Basse (< 1008 hPa)', mid: 'Stable (1008–1020 hPa)', high: 'Haute (> 1020 hPa)' },
  es: { low: 'Baja (< 1008 hPa)', mid: 'Estable (1008–1020 hPa)', high: 'Alta (> 1020 hPa)' },
  it: { low: 'Bassa (< 1008 hPa)', mid: 'Stabile (1008–1020 hPa)', high: 'Alta (> 1020 hPa)' },
  pl: { low: 'Niskie (< 1008 hPa)', mid: 'Stabilne (1008–1020 hPa)', high: 'Wysokie (> 1020 hPa)' },
  nl: { low: 'Laag (< 1008 hPa)', mid: 'Stabiel (1008–1020 hPa)', high: 'Hoog (> 1020 hPa)' },
  ro: { low: 'Scăzută (< 1008 hPa)', mid: 'Stabilă (1008–1020 hPa)', high: 'Ridicată (> 1020 hPa)' },
  other: { low: 'Low (< 1008 hPa)', mid: 'Stable (1008–1020 hPa)', high: 'High (> 1020 hPa)' },
};

const TIMES: Record<LanguageCode, { morning: string; day: string; evening: string; night: string }> = {
  sr: { morning: 'Jutro (05–10h)', day: 'Dan (10–16h)', evening: 'Veče (16–21h)', night: 'Noć (21–05h)' },
  en: { morning: 'Morning (05–10h)', day: 'Midday (10–16h)', evening: 'Evening (16–21h)', night: 'Night (21–05h)' },
  de: { morning: 'Morgens (05–10h)', day: 'Tagsüber (10–16h)', evening: 'Abends (16–21h)', night: 'Nachts (21–05h)' },
  sk: { morning: 'Ráno (05–10h)', day: 'Deň (10–16h)', evening: 'Večer (16–21h)', night: 'Noc (21–05h)' },
  hu: { morning: 'Reggel (05–10h)', day: 'Nappal (10–16h)', evening: 'Este (16–21h)', night: 'Éjszaka (21–05h)' },
  fr: { morning: 'Matin (05–10h)', day: 'Journée (10–16h)', evening: 'Soir (16–21h)', night: 'Nuit (21–05h)' },
  es: { morning: 'Mañana (05–10h)', day: 'Mediodía (10–16h)', evening: 'Tarde (16–21h)', night: 'Noche (21–05h)' },
  it: { morning: 'Mattina (05–10h)', day: 'Giorno (10–16h)', evening: 'Sera (16–21h)', night: 'Notte (21–05h)' },
  pl: { morning: 'Rano (05–10h)', day: 'Dzień (10–16h)', evening: 'Wieczór (16–21h)', night: 'Noc (21–05h)' },
  nl: { morning: 'Ochtend (05–10u)', day: 'Overdag (10–16u)', evening: 'Avond (16–21u)', night: 'Nacht (21–05u)' },
  ro: { morning: 'Dimineața (05–10h)', day: 'Ziua (10–16h)', evening: 'Seara (16–21h)', night: 'Noaptea (21–05h)' },
  other: { morning: 'Morning (05–10h)', day: 'Midday (10–16h)', evening: 'Evening (16–21h)', night: 'Night (21–05h)' },
};

type BucketStat = { label: string; count: number; totalKg: number };

function pickBest(map: Map<string, BucketStat>): BucketStat | undefined {
  return Array.from(map.values()).sort((a, b) => b.count - a.count || b.totalKg - a.totalKg)[0];
}

export const PersonalSuccessInsights: React.FC<PersonalSuccessInsightsProps> = ({
  catches,
  selectedSpecies = null,
  onClearSpecies,
}) => {
  const { lang } = useI18n();
  const pd = getPhaseDText(lang);
  const bands = BANDS[lang] || BANDS.en;
  const times = TIMES[lang] || TIMES.en;

  const [selectedRegion, setSelectedRegion] = useState<string>('all');

  const speciesScopedCatches = useMemo(() => {
    if (!selectedSpecies) return catches;
    const target = selectedSpecies.trim().toLowerCase();
    return catches.filter((c) => c.species.trim().toLowerCase() === target);
  }, [catches, selectedSpecies]);

  const regions = useMemo(() => {
    const set = new Set<string>();
    for (const c of speciesScopedCatches) {
      const reg = c.locationName?.trim();
      if (reg) set.add(reg);
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [speciesScopedCatches]);

  const scopedCatches = useMemo(() => {
    if (selectedRegion === 'all') return speciesScopedCatches;
    const matched = speciesScopedCatches.filter((c) => c.locationName?.trim() === selectedRegion);
    return matched.length > 0 ? matched : speciesScopedCatches;
  }, [speciesScopedCatches, selectedRegion]);

  const insights = useMemo(() => {
    if (scopedCatches.length === 0) return null;

    const pressureMap = new Map<string, BucketStat>();
    const timeMap = new Map<string, BucketStat>();
    const waterMap = new Map<string, BucketStat>();
    const moonMap = new Map<string, BucketStat>();
    const baitMap = new Map<string, BucketStat>();
    const feedingMap = new Map<string, BucketStat>();
    const hookMap = new Map<string, BucketStat>();
    const rigMap = new Map<string, BucketStat>();

    let releasedCount = 0;
    let keptCount = 0;
    let waterLevelSum = 0;
    let waterLevelCount = 0;

    const addBucket = (map: Map<string, BucketStat>, key: string, label: string, weightKg: number) => {
      const prev = map.get(key) || { label, count: 0, totalKg: 0 };
      prev.count += 1;
      prev.totalKg += weightKg;
      map.set(key, prev);
    };

    for (const c of scopedCatches) {
      if (c.released) releasedCount += 1;
      else keptCount += 1;

      // Pressure (direct numeric or parsed from weatherSummary)
      let hpa = typeof c.pressureHpa === 'number' ? c.pressureHpa : undefined;
      if (hpa === undefined && c.weatherSummary) {
        const m = c.weatherSummary.match(/(\d{3,4})\s*hPa/i);
        if (m) hpa = Number(m[1]);
      }
      if (hpa !== undefined) {
        const key = hpa < 1008 ? 'low' : hpa <= 1020 ? 'mid' : 'high';
        addBucket(pressureMap, key, bands[key], c.weightKg);
      }

      // Time of day
      const d = new Date(c.caughtAt);
      if (!Number.isNaN(d.getTime())) {
        const h = d.getHours();
        const tKey =
          h >= 5 && h < 10 ? 'morning' : h >= 10 && h < 16 ? 'day' : h >= 16 && h < 21 ? 'evening' : 'night';
        addBucket(timeMap, tKey, times[tKey], c.weightKg);
      }

      // Water level & trend
      if (typeof c.waterLevelCm === 'number') {
        waterLevelSum += c.waterLevelCm;
        waterLevelCount += 1;
      }
      if (c.waterTrend) {
        const trendTxt = pd.waterTrendLabels[c.waterTrend] || c.waterTrend;
        addBucket(waterMap, c.waterTrend, trendTxt, c.weightKg);
      }

      // Moon phase
      if (c.moonPhaseName?.trim()) {
        const mn = c.moonPhaseName.trim();
        addBucket(moonMap, mn.toLowerCase(), mn, c.weightKg);
      }

      // Bait on hook (paired with species if available)
      if (c.baitUsed?.trim()) {
        const b = c.baitUsed.trim();
        addBucket(
          baitMap,
          b.toLowerCase(),
          `${b} (${translateSpecies(c.species, lang)})`,
          c.weightKg
        );
      }

      // Feeding / groundbait
      if (c.feedingUsed?.trim()) {
        const f = c.feedingUsed.trim();
        addBucket(feedingMap, f.toLowerCase(), f, c.weightKg);
      }

      // Hook size
      if (c.hookSize?.trim()) {
        const hk = c.hookSize.trim();
        addBucket(hookMap, hk.toLowerCase(), hk, c.weightKg);
      }

      // Rig / presentation system
      if (c.rigSystem?.trim()) {
        const rg = c.rigSystem.trim();
        addBucket(rigMap, rg.toLowerCase(), translateRigSystem(rg, lang), c.weightKg);
      }
    }

    return {
      bestTime: pickBest(timeMap),
      bestPressure: pickBest(pressureMap),
      bestWaterTrend: pickBest(waterMap),
      avgWaterLevelCm: waterLevelCount > 0 ? Math.round(waterLevelSum / waterLevelCount) : undefined,
      bestMoon: pickBest(moonMap),
      topBait: pickBest(baitMap),
      topFeeding: pickBest(feedingMap),
      topHook: pickBest(hookMap),
      topRig: pickBest(rigMap),
      releasedCount,
      keptCount,
      totalCount: scopedCatches.length,
    };
  }, [scopedCatches, bands, times, pd.waterTrendLabels, lang]);

  return (
    <section className="rounded-2xl border border-[#DDE3DA] bg-white p-4 sm:p-5 space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-2.5">
          <Sparkles className="mt-0.5 h-5 w-5 text-[#D97706] shrink-0" aria-hidden="true" />
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-display text-base font-bold text-[#141E19]">
                {pd.analysisTitle}
                {selectedSpecies ? ` — ${translateSpecies(selectedSpecies, lang)}` : ''}
              </h2>
              {selectedSpecies && (
                <button
                  type="button"
                  onClick={() => onClearSpecies?.()}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#134E3A]/35 bg-[#ECFDF5] px-2 py-0.5 text-[11px] font-bold text-[#134E3A] hover:bg-[#D1FAE5]"
                >
                  {lang === 'sr' ? 'Kompletna analiza (sve ribe)' : 'Full analysis (all species)'} ×
                </button>
              )}
            </div>
            <p className="text-xs text-[#5C6B63]">
              {selectedSpecies
                ? lang === 'sr'
                  ? `Prikazana analiza za vrstu ${translateSpecies(selectedSpecies, lang)} (${speciesScopedCatches.length} ulova). Klikni na naslov „Statistika najboljih ulova“ za kompletnu analizu.`
                  : `Showing analysis for ${translateSpecies(selectedSpecies, lang)} (${speciesScopedCatches.length} catches). Click "Best Catches" title for full analysis.`
                : pd.analysisSubtitle}
            </p>
          </div>
        </div>

        {regions.length > 0 && (
          <div className="flex items-center gap-2 shrink-0">
            <label htmlFor="analysis-region-select" className="text-xs font-semibold text-[#47554E] whitespace-nowrap">
              {pd.analysisRegionFilter}:
            </label>
            <select
              id="analysis-region-select"
              value={selectedRegion}
              onChange={(e) => setSelectedRegion(e.target.value)}
              className="min-h-[38px] max-w-[240px] rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs font-semibold text-[#141E19]"
            >
              <option value="all">
                {pd.analysisAllRegions} ({speciesScopedCatches.length})
              </option>
              {regions.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {!insights ? (
        <p className="rounded-xl border border-dashed border-[#DDE3DA] bg-[#F7F8F5] p-3.5 text-xs text-[#5C6B63]">
          {pd.analysisEmpty}
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {/* 1. Best time of day */}
          <div className="rounded-xl border border-[#EEF2EC] bg-[#F7F8F5] p-3.5">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#5C6B63]">
              <Clock className="h-3.5 w-3.5 text-[#134E3A]" aria-hidden="true" />
              {pd.analysisBestTime}
            </div>
            <p className="mt-1.5 text-sm font-bold text-[#141E19]">
              {insights.bestTime ? insights.bestTime.label : pd.analysisNoData}
            </p>
            {insights.bestTime && (
              <p className="mt-0.5 font-mono text-[11px] tabular-nums text-[#134E3A]">
                {insights.bestTime.count} {pd.analysisCatchesUnit} · {insights.bestTime.totalKg.toFixed(1)} kg
              </p>
            )}
          </div>

          {/* 2. Best pressure & weather */}
          <div className="rounded-xl border border-[#EEF2EC] bg-[#F7F8F5] p-3.5">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#5C6B63]">
              <Gauge className="h-3.5 w-3.5 text-[#134E3A]" aria-hidden="true" />
              {pd.analysisBestWeather}
            </div>
            <p className="mt-1.5 text-sm font-bold text-[#141E19]">
              {insights.bestPressure ? insights.bestPressure.label : pd.analysisNoData}
            </p>
            {insights.bestPressure && (
              <p className="mt-0.5 font-mono text-[11px] tabular-nums text-[#134E3A]">
                {insights.bestPressure.count} {pd.analysisCatchesUnit} · {pd.analysisAvgWeight}{' '}
                {(insights.bestPressure.totalKg / insights.bestPressure.count).toFixed(1)} kg
              </p>
            )}
          </div>

          {/* 3. Best water level & trend */}
          <div className="rounded-xl border border-[#EEF2EC] bg-[#F7F8F5] p-3.5">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#5C6B63]">
              <Waves className="h-3.5 w-3.5 text-[#0F766E]" aria-hidden="true" />
              {pd.analysisBestWater}
            </div>
            <p className="mt-1.5 text-sm font-bold text-[#141E19]">
              {insights.bestWaterTrend || insights.avgWaterLevelCm !== undefined
                ? [
                    insights.avgWaterLevelCm !== undefined ? `${insights.avgWaterLevelCm} cm` : null,
                    insights.bestWaterTrend ? insights.bestWaterTrend.label : null,
                  ]
                    .filter(Boolean)
                    .join(' · ')
                : pd.analysisNoData}
            </p>
            {insights.bestWaterTrend && (
              <p className="mt-0.5 font-mono text-[11px] tabular-nums text-[#0F766E]">
                {insights.bestWaterTrend.count} {pd.analysisCatchesUnit} ·{' '}
                {insights.bestWaterTrend.totalKg.toFixed(1)} kg
              </p>
            )}
          </div>

          {/* 4. Best moon phase */}
          <div className="rounded-xl border border-[#EEF2EC] bg-[#F7F8F5] p-3.5">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#5C6B63]">
              <Moon className="h-3.5 w-3.5 text-[#B45309]" aria-hidden="true" />
              {pd.analysisBestMoon}
            </div>
            <p className="mt-1.5 truncate text-sm font-bold text-[#141E19]">
              {insights.bestMoon ? insights.bestMoon.label : pd.analysisNoData}
            </p>
            {insights.bestMoon && (
              <p className="mt-0.5 font-mono text-[11px] tabular-nums text-[#92400E]">
                {insights.bestMoon.count} {pd.analysisCatchesUnit} · {insights.bestMoon.totalKg.toFixed(1)} kg
              </p>
            )}
          </div>

          {/* 5. Top bait on hook */}
          <div className="rounded-xl border border-[#EEF2EC] bg-[#F7F8F5] p-3.5">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#5C6B63]">
              <Target className="h-3.5 w-3.5 text-[#D97706]" aria-hidden="true" />
              {pd.analysisTopBait}
            </div>
            <p className="mt-1.5 truncate text-sm font-bold text-[#141E19]">
              {insights.topBait ? insights.topBait.label : pd.analysisNoData}
            </p>
            {insights.topBait && (
              <p className="mt-0.5 font-mono text-[11px] tabular-nums text-[#92400E]">
                {insights.topBait.count} {pd.analysisCatchesUnit} · {pd.analysisAvgWeight}{' '}
                {(insights.topBait.totalKg / insights.topBait.count).toFixed(1)} kg
              </p>
            )}
          </div>

          {/* 6. Top feeding / groundbait */}
          <div className="rounded-xl border border-[#EEF2EC] bg-[#F7F8F5] p-3.5">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#5C6B63]">
              <Utensils className="h-3.5 w-3.5 text-[#134E3A]" aria-hidden="true" />
              {pd.analysisTopFeeding}
            </div>
            <p className="mt-1.5 truncate text-sm font-bold text-[#141E19]">
              {insights.topFeeding ? insights.topFeeding.label : pd.analysisNoData}
            </p>
            {insights.topFeeding && (
              <p className="mt-0.5 font-mono text-[11px] tabular-nums text-[#134E3A]">
                {insights.topFeeding.count} {pd.analysisCatchesUnit} · {insights.topFeeding.totalKg.toFixed(1)} kg
              </p>
            )}
          </div>

          {/* 7. Top hook size */}
          <div className="rounded-xl border border-[#EEF2EC] bg-[#F7F8F5] p-3.5">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#5C6B63]">
              <Anchor className="h-3.5 w-3.5 text-[#134E3A]" aria-hidden="true" />
              {pd.analysisTopHook}
            </div>
            <p className="mt-1.5 truncate text-sm font-bold text-[#141E19]">
              {insights.topHook ? insights.topHook.label : pd.analysisNoData}
            </p>
            {insights.topHook && (
              <p className="mt-0.5 font-mono text-[11px] tabular-nums text-[#134E3A]">
                {insights.topHook.count} {pd.analysisCatchesUnit} · {pd.analysisAvgWeight}{' '}
                {(insights.topHook.totalKg / insights.topHook.count).toFixed(1)} kg
              </p>
            )}
          </div>

          {/* 8. Top rig / system + Released vs Kept balance */}
          <div className="rounded-xl border border-[#EEF2EC] bg-[#F7F8F5] p-3.5">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#5C6B63]">
              <Wrench className="h-3.5 w-3.5 text-[#134E3A]" aria-hidden="true" />
              {pd.analysisTopRig}
            </div>
            <p className="mt-1.5 truncate text-sm font-bold text-[#141E19]">
              {insights.topRig ? insights.topRig.label : pd.analysisNoData}
            </p>
            <p className="mt-0.5 flex items-center gap-1 font-mono text-[11px] tabular-nums text-[#47554E]">
              <Fish className="h-3 w-3 text-[#0F766E] shrink-0" aria-hidden="true" />
              <span>
                {pd.releasedShort}: <strong className="text-[#0F766E]">{insights.releasedCount}</strong> ·{' '}
                {pd.keptShort}: <strong className="text-[#92400E]">{insights.keptCount}</strong>
              </span>
            </p>
          </div>
        </div>
      )}
    </section>
  );
};
