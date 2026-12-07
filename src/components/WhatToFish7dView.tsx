import React, { useMemo, useState } from 'react';
import { AlertCircle, Award, Calendar, CheckCircle2, Fish, Info, ShieldAlert } from 'lucide-react';
import { checkCatchCompliance } from '../data/fishingRegulations';
import { useI18n } from '../i18n/I18nContext';
import { getPhaseBText } from '../i18n/phaseBTranslations';
import { translateSpecies } from '../i18n/translations';
import { FishingRecommendation, LanguageCode, RiverStation, WeatherSnapshot } from '../types/fishing';
import { getRecommendationsForDate, getWeatherCodeLabel } from '../utils/moonAndFishing';
import { MoonSvg } from './MoonSvg';

export const WHAT_TO_FISH_DISCLAIMER: Record<LanguageCode, string> = {
  sr: 'Napomena: Prikazani predlozi su isključivo informativnog karaktera — predstavljaju okvirnu procenu na osnovu vodostaja, vremenskih uslova i mesečevih mena, dok stvaran ulov uvek zavisi od prilika na vodi i veštine ribolovca.',
  en: 'Note: The recommendations shown are for informational purposes only — they represent an estimate based on water levels, weather conditions, and moon phases, while actual catches always depend on local water conditions and angler skill.',
  de: 'Hinweis: Die angezeigten Empfehlungen dienen ausschließlich zu Informationszwecken — sie basieren auf Wasserständen, Wetterbedingungen und Mondphasen; der tatsächliche Fang hängt stets von den Bedingungen vor Ort und dem Können des Anglers ab.',
  sk: 'Poznámka: Zobrazené návrhy majú výlučne informatívny charakter — ide o orientačný odhad na základe vodostavu, počasia a mesačných fáz, zatiaľ čo skutočný úlovok vždy závisí od podmienok na vode a skúseností rybára.',
  hu: 'Megjegyzés: A megjelenített javaslatok kizárólag tájékoztató jellegűek — a vízállás, az időjárási viszonyok és a holdfázisok alapján készült becslések, míg a tényleges fogás mindig a helyi viszonyoktól és a horgász tapasztalatától függ.',
  fr: 'Remarque : Les suggestions affichées sont uniquement informatives — elles constituent une estimation basée sur le niveau d’eau, la météo et les phases lunaires, tandis que les prises réelles dépendent toujours des conditions locales et du savoir-faire du pêcheur.',
  es: 'Nota: Las sugerencias mostradas tienen carácter exclusivamente informativo — representan una estimación basada en el caudal, el clima y las fases lunares, mientras que las capturas reales siempre dependen de las condiciones del agua y la destreza del pescador.',
  it: 'Nota: I suggerimenti mostrati hanno scopo puramente informativo — rappresentano una stima basata su livello dell’acqua, meteo e fasi lunari, mentre le catture reali dipendono sempre dalle condizioni sul posto e dall’esperienza del pescatore.',
  pl: 'Uwaga: Przedstawione propozycje mają wyłącznie charakter informacyjny — są szacunkiem na podstawie stanu wody, pogody i faz księżyca, a rzeczywisty połów zawsze zależy od warunków na łowisku i doświadczenia wędkarza.',
  nl: 'Let op: De getoonde adviezen zijn uitsluitend informatief — ze vormen een schatting op basis van waterstand, weer en maanfasen, terwijl de werkelijke vangst altijd afhangt van lokale omstandigheden en ervaring.',
  ro: 'Notă: Recomandările afișate au caracter strict informativ — reprezintă o estimare bazată pe nivelul apei, vreme și fazele lunii, iar captura reală depinde întotdeauna de condițiile locale și de experiența pescarului.',
  other: 'Note: The recommendations shown are for informational purposes only — they represent an estimate based on water levels, weather conditions, and moon phases, while actual catches always depend on local water conditions and angler skill.',
};

interface WhatToFish7dViewProps {
  station: RiverStation;
  weather: WeatherSnapshot | null;
  favoriteSpecies?: string[];
}

export const WhatToFish7dView: React.FC<WhatToFish7dViewProps> = ({
  station,
  weather,
  favoriteSpecies = [],
}) => {
  const { t, lang, locale } = useI18n();
  const pb = getPhaseBText(lang);
  const [selectedDayIdx, setSelectedDayIdx] = useState(0);
  const [viewMode, setViewMode] = useState<'by_day' | 'by_species'>('by_day');

  const days7 = useMemo(() => {
    return Array.from({ length: 7 }, (_, idx) => {
      const date = new Date();
      date.setHours(12, 0, 0, 0);
      date.setDate(date.getDate() + idx);
      const { moon, recommendations } = getRecommendationsForDate(
        weather,
        idx,
        station,
        date,
        lang,
        favoriteSpecies
      );
      const dailyWeather = weather?.daily?.[idx];

      // Compute overall legal day score (average of top 3 open-season species)
      const enriched = recommendations.map((rec) => {
        const compliance = checkCatchCompliance(
          rec.species,
          undefined,
          date,
          lang,
          station.countryCode || 'RS'
        );
        return {
          rec,
          compliance,
          isPermanentBan: Boolean(compliance.regulation?.permanentBan),
          isClosed: compliance.warnings.length > 0,
        };
      });

      const legalRecs = enriched.filter((e) => !e.isClosed);
      const topPool = legalRecs.length > 0 ? legalRecs.slice(0, 3) : enriched.slice(0, 3);
      let dayScore = Math.round(
        topPool.reduce((sum, e) => sum + e.rec.score, 0) / Math.max(1, topPool.length)
      );
      if (dailyWeather && dailyWeather.weatherCode >= 95) dayScore = Math.max(25, dayScore - 20);
      if (dailyWeather && dailyWeather.windMaxKmh >= 40) dayScore = Math.max(30, dayScore - 10);

      const label =
        idx === 0
          ? t.conditions.today
          : idx === 1
            ? t.conditions.tomorrow
            : date.toLocaleDateString(locale, { weekday: 'short', day: 'numeric', month: 'numeric' });

      return {
        idx,
        date,
        label,
        moon,
        dailyWeather,
        dayScore,
        items: enriched,
      };
    });
  }, [weather, station, lang, locale, t.conditions.today, t.conditions.tomorrow, favoriteSpecies]);

  const bestDayIdx = useMemo(() => {
    let best = 0;
    for (let i = 1; i < days7.length; i++) {
      if (days7[i].dayScore > days7[best].dayScore) best = i;
    }
    return best;
  }, [days7]);

  const activeDay = days7[selectedDayIdx] || days7[0];

  // Group by species across all 7 days (defensive union so no day mismatch can ever throw)
  const speciesMatrix = useMemo(() => {
    const nameSet = new Set<string>();
    for (const d of days7) {
      for (const it of d.items) {
        if (it?.rec?.species) nameSet.add(it.rec.species);
      }
    }
    const names = Array.from(nameSet);
    return names
      .map((spName) => {
        const perDay = days7.map((d) => {
          const found = d.items.find((it) => it.rec.species === spName);
          if (!found) {
            return {
              dayIdx: d.idx,
              dayLabel: d.label,
              score: 0,
              isClosed: false,
              isPermanentBan: false,
              rec: undefined as FishingRecommendation | undefined,
              compliance: undefined,
            };
          }
          return {
            dayIdx: d.idx,
            dayLabel: d.label,
            score: found.rec.score,
            isClosed: found.isClosed,
            isPermanentBan: found.isPermanentBan,
            rec: found.rec as FishingRecommendation | undefined,
            compliance: found.compliance,
          };
        });
        const bestSlot = perDay.reduce((b, cur) => (cur.score > b.score ? cur : b), perDay[0]);
        return {
          species: spName,
          perDay,
          bestSlot,
        };
      })
      .filter((row) => Boolean(row.bestSlot?.rec));
  }, [days7]);

  const formatActivityLevel = (lvl: FishingRecommendation['activityLevel']) => {
    if (lvl === 'Visoka') return t.conditions.activityHigh;
    if (lvl === 'Slaba') return t.conditions.activityLow;
    return t.conditions.activityModerate;
  };

  return (
    <div className="space-y-6">
      <section className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#141E19]">{pb.whatToFishTitle}</h1>
          <p className="text-sm text-[#47554E]">
            {station.river} ({station.station}) · {pb.whatToFishSubtitle}
          </p>
        </div>

        <div className="inline-flex rounded-xl bg-[#EEF2EC] p-1">
          <button
            type="button"
            onClick={() => setViewMode('by_day')}
            className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-colors whitespace-nowrap ${
              viewMode === 'by_day' ? 'bg-white text-[#134E3A] shadow-sm' : 'text-[#47554E]'
            }`}
          >
            <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
            {pb.viewByDay}
          </button>
          <button
            type="button"
            onClick={() => setViewMode('by_species')}
            className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-colors whitespace-nowrap ${
              viewMode === 'by_species' ? 'bg-white text-[#134E3A] shadow-sm' : 'text-[#47554E]'
            }`}
          >
            <Fish className="h-3.5 w-3.5" aria-hidden="true" />
            {pb.viewBySpecies}
          </button>
        </div>
      </section>

      <div
        role="note"
        className="flex items-start gap-2.5 rounded-2xl border border-[#DDE3DA] bg-[#F7F8F5] px-4 py-3 text-xs leading-relaxed text-[#47554E]"
      >
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#134E3A]" aria-hidden="true" />
        <p>{WHAT_TO_FISH_DISCLAIMER[lang] || WHAT_TO_FISH_DISCLAIMER.sr}</p>
      </div>

      {/* 7-Day Overview Cards */}
      <section className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-7">
        {days7.map((d) => {
          const isBest = d.idx === bestDayIdx;
          const isSel = d.idx === selectedDayIdx;
          return (
            <button
              key={d.idx}
              type="button"
              onClick={() => {
                setSelectedDayIdx(d.idx);
                setViewMode('by_day');
              }}
              className={`relative flex flex-col justify-between rounded-2xl border p-3 text-left transition-colors ${
                isSel && viewMode === 'by_day'
                  ? 'border-[#134E3A] bg-[#EEF2EC] ring-2 ring-[#134E3A]/20'
                  : isBest
                    ? 'border-emerald-400 bg-emerald-50/70 hover:bg-emerald-50'
                    : 'border-[#DDE3DA] bg-white hover:bg-[#F7F8F5]'
              }`}
            >
              {isBest && (
                <span className="mb-1.5 inline-flex items-center gap-1 rounded-md bg-[#134E3A] px-2 py-0.5 text-[10px] font-bold text-white w-fit">
                  <Award className="h-3 w-3" aria-hidden="true" />
                  {pb.bestDayOfWeek}
                </span>
              )}
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-[#141E19] capitalize">{d.label}</span>
                <MoonSvg phaseRatio={d.moon.phaseRatio} size={22} />
              </div>

              <div className="mt-2">
                <div className="flex items-baseline justify-between">
                  <span className="text-[10px] text-[#5C6B63]">{pb.overallScore}</span>
                  <span className="font-mono text-lg font-bold tabular-nums text-[#134E3A]">
                    {d.dayScore}%
                  </span>
                </div>
                {d.dailyWeather && (
                  <p className="mt-1 font-mono text-[10px] tabular-nums text-[#47554E] truncate">
                    {Math.round(d.dailyWeather.tempMinC)}°/{Math.round(d.dailyWeather.tempMaxC)}° ·{' '}
                    {Math.round(d.dailyWeather.windMaxKmh)} km/h
                  </p>
                )}
                {d.dailyWeather && (
                  <p className="text-[10px] text-[#5C6B63] truncate">
                    {getWeatherCodeLabel(d.dailyWeather.weatherCode, lang)}
                  </p>
                )}
              </div>
            </button>
          );
        })}
      </section>

      {viewMode === 'by_day' ? (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#DDE3DA] bg-white px-4 py-3 text-xs">
            <div className="flex flex-wrap items-center gap-2 font-semibold text-[#141E19]">
              <span className="text-sm font-bold capitalize">{activeDay.label}</span>
              <span aria-hidden="true">·</span>
              <span className="text-[#134E3A]">
                {activeDay.moon.phaseName} ({activeDay.moon.illuminationPct}%)
              </span>
              {activeDay.dailyWeather && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono text-[#47554E]">
                    {Math.round(activeDay.dailyWeather.tempMinC)}°/{Math.round(activeDay.dailyWeather.tempMaxC)}°C ·{' '}
                    {Math.round(activeDay.dailyWeather.windMaxKmh)} km/h
                    {activeDay.dailyWeather.pressureHpa ? ` · ${Math.round(activeDay.dailyWeather.pressureHpa)} hPa` : ''}
                  </span>
                </>
              )}
            </div>
            <span className="font-mono text-sm font-bold text-[#134E3A]">
              {pb.overallScore}: {activeDay.dayScore}%
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {activeDay.items.map(({ rec, compliance, isClosed, isPermanentBan }, idx) => (
              <article
                key={rec.species}
                className={`rounded-2xl border bg-white p-5 space-y-3 ${
                  isClosed ? 'border-red-300' : 'border-[#DDE3DA]'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-medium text-[#5C6B63]">
                        #{idx + 1} · {formatActivityLevel(rec.activityLevel)}
                      </span>
                      {isPermanentBan ? (
                        <span className="inline-flex items-center gap-1 rounded-md bg-red-900 px-2 py-0.5 text-[10px] font-bold text-white">
                          <ShieldAlert className="h-3 w-3" aria-hidden="true" />
                          {pb.permanentBanBadge}
                        </span>
                      ) : isClosed ? (
                        <span className="inline-flex items-center gap-1 rounded-md bg-red-100 px-2 py-0.5 text-[10px] font-bold text-red-800">
                          <AlertCircle className="h-3 w-3" aria-hidden="true" />
                          {pb.inClosedSeason}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-md bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-900">
                          <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                          {pb.legalToFish}
                        </span>
                      )}
                    </div>
                    <h3 className="mt-1 font-display text-lg font-bold text-[#141E19]">
                      {translateSpecies(rec.species, lang)}
                    </h3>
                  </div>
                  <span className="font-mono text-xl font-bold tabular-nums text-[#134E3A]">
                    {rec.score}%
                  </span>
                </div>

                {isClosed && (
                  <p className="rounded-xl bg-red-50 px-3 py-2 text-xs font-medium text-red-900">
                    {compliance.warnings[0]}
                  </p>
                )}

                <p className="text-xs leading-relaxed text-[#36443D]">{rec.reason}</p>

                <dl className="space-y-1.5 border-t border-[#EEF2EC] pt-3 text-xs">
                  <div className="flex justify-between gap-3">
                    <dt className="text-[#5C6B63]">{t.conditions.technique}</dt>
                    <dd className="font-semibold text-[#141E19] text-right">{rec.technique}</dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-[#5C6B63]">Dubina / Prezentacija</dt>
                    <dd className="font-mono font-semibold text-[#134E3A] text-right">
                      {rec.targetDepth}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-[#5C6B63]">{t.conditions.baitLure}</dt>
                    <dd className="font-semibold text-[#141E19] text-right">
                      {rec.topBaits?.length ? rec.topBaits.join(' · ') : rec.recommendedBait}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-[#5C6B63]">{t.conditions.bestSpot}</dt>
                    <dd className="font-semibold text-[#141E19] text-right">{rec.bestSpot}</dd>
                  </div>
                </dl>
              </article>
            ))}
          </div>
        </section>
      ) : (
        /* View By Species across 7 days */
        <section className="space-y-4">
          {speciesMatrix.map((row) => (
            <article
              key={row.species}
              className="rounded-2xl border border-[#DDE3DA] bg-white p-5 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <h2 className="font-display text-lg font-bold text-[#141E19]">
                    {translateSpecies(row.species, lang)}
                  </h2>
                  {row.bestSlot.isClosed ? (
                    <span className="rounded-md bg-red-100 px-2 py-0.5 text-[11px] font-bold text-red-800">
                      {pb.inClosedSeason}
                    </span>
                  ) : (
                    <span className="rounded-md bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-900">
                      {pb.legalToFish}
                    </span>
                  )}
                </div>
                <span className="text-xs font-semibold text-[#134E3A]">
                  {pb.bestDayOfWeek}:{' '}
                  <strong className="capitalize">
                    {row.bestSlot.dayLabel} ({row.bestSlot.score}%)
                  </strong>
                </span>
              </div>

              <div className="grid grid-cols-7 gap-2">
                {row.perDay.map((cell) => {
                  const isBest = cell.dayIdx === row.bestSlot.dayIdx;
                  return (
                    <div
                      key={cell.dayIdx}
                      className={`flex flex-col items-center rounded-xl border p-2 text-center ${
                        cell.isClosed
                          ? 'border-red-200 bg-red-50/60'
                          : isBest
                            ? 'border-[#134E3A] bg-[#EEF2EC]'
                            : 'border-[#EEF2EC] bg-[#F7F8F5]'
                      }`}
                    >
                      <span className="text-[10px] font-semibold text-[#47554E] capitalize truncate w-full">
                        {cell.dayLabel}
                      </span>
                      <div className="mt-1.5 flex h-12 w-3.5 items-end overflow-hidden rounded-full bg-[#DDE3DA]">
                        <div
                          style={{ height: `${cell.score}%` }}
                          className={`w-full rounded-full ${
                            cell.isClosed
                              ? 'bg-red-500'
                              : cell.score >= 75
                                ? 'bg-[#134E3A]'
                                : cell.score >= 55
                                  ? 'bg-[#D97706]'
                                  : 'bg-[#7A8A81]'
                          }`}
                        />
                      </div>
                      <span className="mt-1 font-mono text-xs font-bold tabular-nums text-[#141E19]">
                        {cell.score}%
                      </span>
                    </div>
                  );
                })}
              </div>

              {row.bestSlot?.rec && (
                <p className="text-xs text-[#47554E]">
                  <strong>{row.bestSlot.rec.technique}</strong> · {row.bestSlot.rec.targetDepth}
                  {row.bestSlot.rec.topBaits?.length
                    ? ` · ${row.bestSlot.rec.topBaits.join(' · ')}`
                    : ''}
                </p>
              )}
            </article>
          ))}
        </section>
      )}
    </div>
  );
};
