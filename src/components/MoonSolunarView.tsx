import React, { useMemo, useState } from 'react';
import { Calendar, Clock, Lock, Moon, Sparkles } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import { getPhaseBText } from '../i18n/phaseBTranslations';
import { MoonPhaseInfo } from '../types/fishing';
import { calculateMoonPhase } from '../utils/moonAndFishing';
import { MoonPhases7dDiagram } from './EnvironmentalDiagrams';
import { MoonSvg } from './MoonSvg';

interface MoonSolunarViewProps {
  todayMoon: MoonPhaseInfo;
  hasPremiumAccess?: boolean;
  onRequirePremium?: (reason: string) => void;
}

export const MoonSolunarView: React.FC<MoonSolunarViewProps> = ({
  todayMoon,
  hasPremiumAccess = true,
  onRequirePremium,
}) => {
  const { t, lang, locale } = useI18n();
  const pb = getPhaseBText(lang);
  const [selectedOffset, setSelectedOffset] = useState<number>(0);

  const handleSelectOffset = (offset: number) => {
    if (offset > 0 && !hasPremiumAccess) {
      if (onRequirePremium) {
        onRequirePremium(
          lang === 'sr'
            ? '7-dnevna i 30-dnevna solunarna prognoza dostupne su uz godišnji Premium nalog (današnja faza je uvek besplatna).'
            : '7-day and 30-day solunar forecasts require an annual Premium membership (today is always free).'
        );
      }
      return;
    }
    setSelectedOffset(offset);
  };

  const days30 = useMemo(() => {
    return Array.from({ length: 30 }, (_, idx) => {
      const d = new Date();
      d.setHours(12, 0, 0, 0);
      d.setDate(d.getDate() + idx);
      const info = calculateMoonPhase(d, lang);
      const shortDate = d.toLocaleDateString(locale, { day: 'numeric', month: 'short' });
      const weekday =
        idx === 0
          ? t.conditions.today
          : idx === 1
            ? t.conditions.tomorrow
            : d.toLocaleDateString(locale, { weekday: 'short' });
      return {
        offset: idx,
        date: d,
        weekday,
        shortDate,
        info,
      };
    });
  }, [lang, locale, t.conditions.today, t.conditions.tomorrow]);

  const activeDay = days30[selectedOffset] || days30[0];
  const displayMoon = selectedOffset === 0 ? todayMoon : activeDay.info;

  const formatRating = (rating: MoonPhaseInfo['fishingRating']) => {
    if (rating === 'Visoka') return pb.moonRatingHigh;
    if (rating === 'Mirna') return pb.moonRatingCalm;
    return pb.moonRatingModerate;
  };

  const bestDays = useMemo(
    () => days30.filter((d) => d.info.fishingRating === 'Visoka').slice(0, 6),
    [days30]
  );

  return (
    <div className="space-y-6">
      <section>
        <h1 className="font-display text-2xl font-bold text-[#141E19]">{pb.moonTabTitle}</h1>
        <p className="text-sm text-[#47554E]">{pb.moonTabSubtitle}</p>
      </section>

      {/* Top Focused Day Card + 7-Day Illumination & 24h Solunar Strip */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <article className="rounded-2xl border border-[#DDE3DA] bg-white p-5 lg:col-span-5 flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#134E3A]">
                <Moon className="h-4 w-4" aria-hidden="true" />
                <span>
                  {selectedOffset === 0 ? pb.moonTodayTitle : `${activeDay.weekday} · ${activeDay.shortDate}`}
                </span>
              </div>
              <span
                className={`rounded-lg px-2.5 py-1 text-xs font-bold ${
                  displayMoon.fishingRating === 'Visoka'
                    ? 'bg-emerald-100 text-emerald-900'
                    : displayMoon.fishingRating === 'Mirna'
                      ? 'bg-[#EEF2EC] text-[#47554E]'
                      : 'bg-amber-100 text-amber-900'
                }`}
              >
                {formatRating(displayMoon.fishingRating)}
              </span>
            </div>

            <div className="mt-4 flex items-center gap-4">
              <MoonSvg phaseRatio={displayMoon.phaseRatio} size={74} />
              <div>
                <h2 className="font-display text-xl font-bold text-[#141E19]">
                  {displayMoon.phaseName}
                </h2>
                <p className="mt-1 font-mono text-sm font-semibold tabular-nums text-[#134E3A]">
                  {t.conditions.illumination} {displayMoon.illuminationPct}% · {t.conditions.day}{' '}
                  {displayMoon.ageDays}
                </p>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-[#134E3A]/20 bg-[#EEF2EC]/70 p-3">
                <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#134E3A]">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  {pb.moonMajorPeriods}
                </p>
                <p className="mt-1.5 font-mono text-sm font-bold tabular-nums text-[#141E19]">
                  {displayMoon.majorWindows[0]}
                </p>
                <p className="font-mono text-sm font-bold tabular-nums text-[#141E19]">
                  {displayMoon.majorWindows[1]}
                </p>
              </div>

              <div className="rounded-xl border border-amber-300/60 bg-amber-50/70 p-3">
                <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#92400E]">
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  {pb.moonMinorPeriods}
                </p>
                <p className="mt-1.5 font-mono text-sm font-bold tabular-nums text-[#141E19]">
                  {displayMoon.minorWindows[0]}
                </p>
                <p className="font-mono text-sm font-bold tabular-nums text-[#141E19]">
                  {displayMoon.minorWindows[1]}
                </p>
              </div>
            </div>
          </div>

          <p className="rounded-xl border border-[#EEF2EC] bg-[#F7F8F5] p-3 text-xs leading-relaxed text-[#36443D]">
            {displayMoon.advice}
          </p>
        </article>

        <article className="rounded-2xl border border-[#DDE3DA] bg-white p-5 lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-lg font-bold text-[#141E19] flex items-center gap-2">
              {pb.moon7dOverview}
              {!hasPremiumAccess && (
                <span className="inline-flex items-center gap-1 rounded-md bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-900">
                  <Lock className="h-3 w-3" aria-hidden="true" />
                  Premium
                </span>
              )}
            </h2>
            <span className="text-xs text-[#5C6B63]">{activeDay.shortDate}</span>
          </div>

          <MoonPhases7dDiagram
            selectedDayOffset={Math.min(6, selectedOffset)}
            onSelectDay={(idx) => handleSelectOffset(idx)}
            activeMoon={displayMoon}
            lang={lang}
            locale={locale}
          />

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-7">
            {days30.slice(0, 7).map((d) => {
              const isSel = selectedOffset === d.offset;
              const isPeak = d.info.fishingRating === 'Visoka';
              const isLocked = d.offset > 0 && !hasPremiumAccess;
              return (
                <button
                  key={d.offset}
                  type="button"
                  onClick={() => handleSelectOffset(d.offset)}
                  className={`flex flex-col items-center rounded-xl border p-2.5 text-center transition-colors ${
                    isSel
                      ? 'border-[#134E3A] bg-[#EEF2EC] ring-1 ring-[#134E3A]/30'
                      : isLocked
                        ? 'border-[#DDE3DA] bg-[#F7F8F5] opacity-75 hover:opacity-100'
                        : isPeak
                          ? 'border-emerald-300 bg-emerald-50/50 hover:bg-emerald-50'
                          : 'border-[#EEF2EC] bg-[#F7F8F5] hover:bg-[#EEF2EC]/50'
                  }`}
                >
                  <span className="text-[11px] font-bold text-[#141E19] capitalize">{d.weekday}</span>
                  <div className="my-1.5">
                    {isLocked ? (
                      <Lock className="h-6 w-6 text-[#92400E]" aria-hidden="true" />
                    ) : (
                      <MoonSvg phaseRatio={d.info.phaseRatio} size={30} />
                    )}
                  </div>
                  <span className="font-mono text-[11px] font-semibold tabular-nums text-[#134E3A]">
                    {isLocked ? 'Premium' : `${d.info.illuminationPct}%`}
                  </span>
                </button>
              );
            })}
          </div>
        </article>
      </section>

      {/* 30-Day Monthly Solunar Calendar Grid */}
      <section className="rounded-2xl border border-[#DDE3DA] bg-white p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Calendar className="h-5 w-5 text-[#134E3A]" aria-hidden="true" />
            <div>
              <h2 className="font-display text-lg font-bold text-[#141E19] flex items-center gap-2">
                {pb.moon30dCalendar}
                {!hasPremiumAccess && (
                  <span className="inline-flex items-center gap-1 rounded-md bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-900">
                    <Lock className="h-3 w-3" aria-hidden="true" />
                    Premium
                  </span>
                )}
              </h2>
              <p className="text-xs text-[#5C6B63]">{pb.moonBestDaysHint}</p>
            </div>
          </div>

          {hasPremiumAccess && bestDays.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              {bestDays.map((bd) => (
                <button
                  key={bd.offset}
                  type="button"
                  onClick={() => handleSelectOffset(bd.offset)}
                  className="rounded-lg bg-emerald-100 px-2.5 py-1 text-[11px] font-bold text-emerald-900 hover:bg-emerald-200"
                >
                  {bd.shortDate} ({bd.info.illuminationPct}%)
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5 lg:grid-cols-6">
          {days30.map((d) => {
            const isSel = selectedOffset === d.offset;
            const isPeak = d.info.fishingRating === 'Visoka';
            const isLocked = d.offset > 0 && !hasPremiumAccess;
            return (
              <button
                key={d.offset}
                type="button"
                onClick={() => handleSelectOffset(d.offset)}
                className={`flex flex-col justify-between rounded-xl border p-3 text-left transition-colors ${
                  isSel
                    ? 'border-[#134E3A] bg-[#EEF2EC] ring-2 ring-[#134E3A]/25'
                    : isLocked
                      ? 'border-[#DDE3DA] bg-[#F7F8F5] opacity-75 hover:opacity-100'
                      : isPeak
                        ? 'border-emerald-400 bg-emerald-50/70 hover:bg-emerald-50'
                        : 'border-[#EEF2EC] bg-[#F7F8F5] hover:bg-[#EEF2EC]/50'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-bold text-[#141E19] capitalize">{d.weekday}</p>
                    <p className="font-mono text-[11px] text-[#5C6B63]">{d.shortDate}</p>
                  </div>
                  <MoonSvg phaseRatio={d.info.phaseRatio} size={28} />
                </div>

                <div className="mt-2 pt-2 border-t border-black/5">
                  <p className="text-[11px] font-semibold text-[#141E19] truncate">
                    {d.info.phaseName}
                  </p>
                  <div className="mt-0.5 flex items-center justify-between text-[10px]">
                    <span
                      className={`font-bold ${
                        isPeak
                          ? 'text-emerald-800'
                          : d.info.fishingRating === 'Mirna'
                            ? 'text-[#5C6B63]'
                            : 'text-[#B45309]'
                      }`}
                    >
                      {formatRating(d.info.fishingRating)}
                    </span>
                    <span className="font-mono tabular-nums text-[#5C6B63]">
                      {d.info.illuminationPct}%
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
