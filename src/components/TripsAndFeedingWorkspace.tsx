import React, { useEffect, useMemo, useState } from 'react';
import {
  CalendarDays,
  Clock,
  Fish,
  Plus,
  Sparkles,
  Trash2,
  Utensils,
  X,
} from 'lucide-react';
import { POPULAR_SPECIES } from '../data/riverStations';
import { useI18n } from '../i18n/I18nContext';
import { getPhaseFText } from '../i18n/phaseFTranslations';
import { translateSpecies } from '../i18n/translations';
import {
  CatchEntry,
  FeedingLog,
  FishingSession,
  FishingSpot,
  GearItem,
} from '../types/fishing';

interface TripsAndFeedingWorkspaceProps {
  sessions: FishingSession[];
  catches: CatchEntry[];
  feedings: FeedingLog[];
  spots: FishingSpot[];
  gearItems: GearItem[];
  defaultRiverName: string;
  defaultWeatherSummary: string;
  onSaveSession: (session: Omit<FishingSession, 'id'>) => Promise<void>;
  onDeleteSession: (id: string) => void;
  onLogFeeding: (entry: Omit<FeedingLog, 'id'>) => Promise<void>;
  onDeleteFeeding: (id: string) => void;
}

function toDateKey(iso: string | undefined): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso.slice(0, 10);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function toLocalDateTimeInput(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export const TripsAndFeedingWorkspace: React.FC<TripsAndFeedingWorkspaceProps> = ({
  sessions,
  catches,
  feedings,
  spots,
  gearItems,
  defaultRiverName,
  defaultWeatherSummary,
  onSaveSession,
  onDeleteSession,
  onLogFeeding,
  onDeleteFeeding,
}) => {
  const { t, c, lang, locale } = useI18n();
  const pf = getPhaseFText(lang);

  // Collapsible forms: clean by default, open on click
  const [openDrawer, setOpenDrawer] = useState<'none' | 'trip' | 'feed'>('none');

  // New Trip form state
  const [sessionTitle, setSessionTitle] = useState('');
  const [sessionRiver, setSessionRiver] = useState(defaultRiverName);
  const [sessionStartedAt, setSessionStartedAt] = useState(() => toLocalDateTimeInput(new Date()));
  const [sessionHours, setSessionHours] = useState('4');
  const [sessionSpecies, setSessionSpecies] = useState('Šaran');
  const [sessionCustomSpecies, setSessionCustomSpecies] = useState('');
  const [sessionCount, setSessionCount] = useState('0');
  const [sessionWeight, setSessionWeight] = useState('0');
  const [sessionBait, setSessionBait] = useState('');
  const [sessionGear, setSessionGear] = useState('');
  const [sessionNotes, setSessionNotes] = useState('');
  const [sessionSaving, setSessionSaving] = useState(false);

  // Feeding form state (used for Quick Feeding OR adding directly to a Trip Card)
  const [feedTargetDate, setFeedTargetDate] = useState<string | null>(null);
  const [feedRiver, setFeedRiver] = useState(defaultRiverName);
  const [selectedSpotId, setSelectedSpotId] = useState('');
  const [customSpotName, setCustomSpotName] = useState('');
  const [selectedFeedTypes, setSelectedFeedTypes] = useState<string[]>([]);
  const [feedMixDetail, setFeedMixDetail] = useState('');
  const [feedMethod, setFeedMethod] = useState(pf.feedMethods[0]);
  const [feedPhase, setFeedPhase] = useState(pf.feedPhases[0]);
  const [feedAmount, setFeedAmount] = useState('');
  const [feedDistance, setFeedDistance] = useState('');
  const [feedSaving, setFeedSaving] = useState(false);

  useEffect(() => {
    setSessionRiver(defaultRiverName);
    setFeedRiver(defaultRiverName);
  }, [defaultRiverName]);

  useEffect(() => {
    setFeedMethod(pf.feedMethods[0]);
    setFeedPhase(pf.feedPhases[0]);
  }, [lang]);

  const savedKits = useMemo(
    () =>
      gearItems
        .filter((g) => g.kind === 'komplet')
        .sort((a, b) => (b.setupDate || '').localeCompare(a.setupDate || '')),
    [gearItems]
  );

  // Aggregate summary metrics
  const summaryStats = useMemo(() => {
    const totalHours = sessions.reduce((acc, s) => acc + Number(s.durationHours || 0), 0);
    const totalFish = sessions.reduce((acc, s) => acc + Number(s.catchesCount || 0), 0);
    const totalKg = sessions.reduce((acc, s) => acc + Number(s.totalWeightKg || 0), 0);
    return {
      trips: sessions.length,
      hours: totalHours,
      feedings: feedings.length,
      fish: totalFish,
      kg: totalKg,
    };
  }, [sessions, feedings]);

  // Catches matching the currently chosen trip date in the New Trip form
  const formDateKey = useMemo(() => {
    if (!sessionStartedAt) return '';
    return sessionStartedAt.slice(0, 10);
  }, [sessionStartedAt]);

  const matchingFormCatches = useMemo(() => {
    if (!formDateKey) return [];
    return catches.filter((ct) => toDateKey(ct.caughtAt) === formDateKey);
  }, [catches, formDateKey]);

  const handlePullMatchingCatches = () => {
    if (matchingFormCatches.length === 0) return;
    const sumKg = matchingFormCatches.reduce((acc, ct) => acc + Number(ct.weightKg || 0), 0);
    setSessionCount(String(matchingFormCatches.length));
    setSessionWeight(sumKg.toFixed(1));
    const uniqueBaits = Array.from(
      new Set(matchingFormCatches.map((ct) => ct.baitUsed?.trim()).filter(Boolean))
    );
    if (uniqueBaits.length > 0 && !sessionBait.trim()) {
      setSessionBait(uniqueBaits.slice(0, 3).join(', '));
    }
    const firstSpecies = matchingFormCatches[0]?.species;
    if (firstSpecies) {
      if (POPULAR_SPECIES.includes(firstSpecies)) {
        setSessionSpecies(firstSpecies);
      } else {
        setSessionSpecies('Ostalo');
        setSessionCustomSpecies(firstSpecies);
      }
    }
    if (!sessionTitle.trim()) {
      setSessionTitle(`${sessionRiver || defaultRiverName} — ${formDateKey}`);
    }
  };

  const handleSelectSavedKit = (kitId: string) => {
    const kit = savedKits.find((k) => k.id === kitId);
    if (!kit) return;
    const parts = [kit.name, kit.rod, kit.reel, kit.mainLine].filter(Boolean);
    setSessionGear(parts.join(' · ').slice(0, 120));
  };

  const handleSaveTrip = async (e: React.FormEvent) => {
    e.preventDefault();
    const resolvedTitle =
      sessionTitle.trim() || `${sessionRiver.trim() || defaultRiverName} (${formDateKey})`;
    if (!sessionRiver.trim()) return;
    setSessionSaving(true);
    try {
      const parsedDt = sessionStartedAt ? new Date(sessionStartedAt) : new Date();
      const startedIso = Number.isNaN(parsedDt.getTime())
        ? new Date().toISOString()
        : parsedDt.toISOString();
      const resolvedSpecies =
        sessionSpecies === 'Ostalo'
          ? sessionCustomSpecies.trim() || 'Šaran'
          : sessionSpecies;
      const autoCount =
        Number(sessionCount) > 0 ? Math.round(Number(sessionCount)) : matchingFormCatches.length;
      const autoWeight =
        Number(sessionWeight) > 0
          ? Number(sessionWeight)
          : matchingFormCatches.reduce((acc, ct) => acc + Number(ct.weightKg || 0), 0);

      await onSaveSession({
        title: resolvedTitle.slice(0, 120),
        river: sessionRiver.trim().slice(0, 80),
        species: resolvedSpecies.slice(0, 80),
        startedAt: startedIso,
        durationHours: Math.max(0.5, Number(sessionHours) || 3),
        baitUsed: sessionBait.trim().slice(0, 120) || undefined,
        gearUsed: sessionGear.trim().slice(0, 120) || undefined,
        catchesCount: Math.max(0, autoCount),
        totalWeightKg: Math.max(0, Number(autoWeight.toFixed(2))),
        weatherSummary: defaultWeatherSummary.slice(0, 160),
        notes: sessionNotes.trim().slice(0, 500) || undefined,
      });
      setSessionTitle('');
      setSessionStartedAt(toLocalDateTimeInput(new Date()));
      setSessionCount('0');
      setSessionWeight('0');
      setSessionBait('');
      setSessionGear('');
      setSessionNotes('');
      setOpenDrawer('none');
    } finally {
      setSessionSaving(false);
    }
  };

  const toggleFeedType = (typeLabel: string) => {
    setSelectedFeedTypes((prev) =>
      prev.includes(typeLabel) ? prev.filter((x) => x !== typeLabel) : [...prev, typeLabel]
    );
  };

  const openFeedForTrip = (ses: FishingSession) => {
    setFeedTargetDate(toDateKey(ses.startedAt));
    setFeedRiver(ses.river || defaultRiverName);
    setSelectedSpotId('');
    setCustomSpotName(ses.river || defaultRiverName);
    setOpenDrawer('feed');
  };

  const handleSaveFeeding = async (e: React.FormEvent) => {
    e.preventDefault();
    const composedMix = [selectedFeedTypes.join(' + '), feedMixDetail.trim()]
      .filter(Boolean)
      .join(': ')
      .trim();
    if (!composedMix) return;

    const matchedSpot = spots.find((s) => s.id === selectedSpotId);
    const resolvedSpotName = matchedSpot
      ? matchedSpot.name
      : customSpotName.trim() || feedRiver || defaultRiverName;

    const amountBits = [
      feedPhase,
      feedMethod,
      feedAmount.trim(),
      feedDistance.trim()
        ? feedDistance.trim().toLowerCase().endsWith('m')
          ? feedDistance.trim()
          : `${feedDistance.trim()} m`
        : '',
    ].filter(Boolean);

    // If logging directly onto a past trip date, anchor timestamp to that date at current clock time
    const now = new Date();
    let fedAtIso = now.toISOString();
    if (feedTargetDate && feedTargetDate !== toDateKey(fedAtIso)) {
      const pad = (n: number) => String(n).padStart(2, '0');
      const anchored = new Date(
        `${feedTargetDate}T${pad(now.getHours())}:${pad(now.getMinutes())}:00`
      );
      if (!Number.isNaN(anchored.getTime())) {
        fedAtIso = anchored.toISOString();
      }
    }

    setFeedSaving(true);
    try {
      await onLogFeeding({
        river: (matchedSpot?.river || feedRiver || defaultRiverName).slice(0, 80),
        spotId: matchedSpot?.id,
        spotName: resolvedSpotName.slice(0, 100),
        baitMix: composedMix.slice(0, 160),
        amountNote: amountBits.join(' · ').slice(0, 80) || undefined,
        fedAt: fedAtIso,
        intervalMinutes: 30,
      });
      setSelectedFeedTypes([]);
      setFeedMixDetail('');
      setFeedAmount('');
      setFeedDistance('');
      setFeedTargetDate(null);
      setOpenDrawer('none');
    } finally {
      setFeedSaving(false);
    }
  };

  // Match catches & feedings into each trip card by date
  const sortedSessions = useMemo(
    () =>
      [...sessions].sort(
        (a, b) => new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime()
      ),
    [sessions]
  );

  const tripDateKeys = useMemo(
    () => new Set(sortedSessions.map((s) => toDateKey(s.startedAt)).filter(Boolean)),
    [sortedSessions]
  );

  const standaloneFeedings = useMemo(
    () =>
      feedings
        .filter((f) => !tripDateKeys.has(toDateKey(f.fedAt)))
        .sort((a, b) => new Date(b.fedAt).getTime() - new Date(a.fedAt).getTime()),
    [feedings, tripDateKeys]
  );

  return (
    <div className="space-y-5">
      {/* Compact Header Summary + 2 Clear Primary Actions */}
      <section className="rounded-2xl border border-[#DDE3DA] bg-white p-4 sm:p-5 space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-lg font-bold text-[#141E19]">
              {t.catchLog.sessionsTitle}
            </h2>
            <p className="text-xs text-[#5C6B63]">
              {summaryStats.trips} {pf.tripsCountLabel.toLowerCase()} ·{' '}
              <span className="font-mono tabular-nums">{summaryStats.hours.toFixed(1)} h</span>{' '}
              {pf.hoursOnWaterLabel.toLowerCase()} ·{' '}
              <span className="font-mono tabular-nums">{summaryStats.feedings}</span>{' '}
              {pf.feedingsCountLabel.toLowerCase()} ·{' '}
              <span className="font-mono tabular-nums">
                {summaryStats.fish} / {summaryStats.kg.toFixed(1)} kg
              </span>
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setOpenDrawer(openDrawer === 'trip' ? 'none' : 'trip')}
              className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-xl px-4 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                openDrawer === 'trip'
                  ? 'border border-[#DDE3DA] bg-[#F7F8F5] text-[#141E19]'
                  : 'bg-[#134E3A] text-white hover:bg-[#0F3F2F]'
              }`}
            >
              {openDrawer === 'trip' ? (
                <X className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Plus className="h-4 w-4" aria-hidden="true" />
              )}
              {openDrawer === 'trip' ? pf.closeFormBtn : pf.newTripBtn}
            </button>

            <button
              type="button"
              onClick={() => {
                setFeedTargetDate(null);
                setFeedRiver(defaultRiverName);
                setOpenDrawer(openDrawer === 'feed' ? 'none' : 'feed');
              }}
              className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border px-4 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                openDrawer === 'feed'
                  ? 'border-[#134E3A] bg-[#134E3A] text-white'
                  : 'border-[#134E3A]/35 bg-[#EEF2EC] text-[#134E3A] hover:bg-[#E1E9DF]'
              }`}
            >
              {openDrawer === 'feed' ? (
                <X className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Utensils className="h-4 w-4" aria-hidden="true" />
              )}
              {openDrawer === 'feed' ? pf.closeFormBtn : pf.quickFeedBtn}
            </button>
          </div>
        </div>

        {/* Collapsible Form A: New Trip */}
        {openDrawer === 'trip' && (
          <form
            onSubmit={handleSaveTrip}
            className="border-t border-[#DDE3DA] pt-4 space-y-3"
          >
            {matchingFormCatches.length > 0 && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#134E3A]/25 bg-[#EEF2EC] px-3.5 py-2.5 text-xs">
                <span className="font-semibold text-[#134E3A]">
                  <Sparkles className="mr-1.5 inline h-3.5 w-3.5" aria-hidden="true" />
                  {pf.autoMatchedCatchesHint}{' '}
                  <strong className="font-mono tabular-nums">
                    {matchingFormCatches.length} ({matchingFormCatches.reduce((a, b) => a + b.weightKg, 0).toFixed(1)} kg)
                  </strong>
                </span>
                <button
                  type="button"
                  onClick={handlePullMatchingCatches}
                  className="min-h-[34px] rounded-lg bg-[#134E3A] px-3 text-xs font-bold text-white hover:bg-[#0F3F2F] whitespace-nowrap"
                >
                  {pf.pullCatchesBtn}
                </button>
              </div>
            )}

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div className="sm:col-span-2">
                <label htmlFor="trip-title" className="block text-xs font-semibold text-[#47554E]">
                  {t.catchLog.sessionTitleLabel}
                </label>
                <input
                  id="trip-title"
                  type="text"
                  value={sessionTitle}
                  onChange={(e) => setSessionTitle(e.target.value)}
                  placeholder={t.catchLog.sessionTitlePlaceholder}
                  className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs text-[#141E19]"
                />
              </div>
              <div>
                <label htmlFor="trip-river" className="block text-xs font-semibold text-[#47554E]">
                  {t.catchLog.riverLabel}
                </label>
                <input
                  id="trip-river"
                  type="text"
                  required
                  value={sessionRiver}
                  onChange={(e) => setSessionRiver(e.target.value)}
                  className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs text-[#141E19]"
                />
              </div>
              <div>
                <label htmlFor="trip-dt" className="block text-xs font-semibold text-[#47554E]">
                  {t.catchLog.durationLabel} / Datum
                </label>
                <div className="mt-1 flex gap-1.5">
                  <input
                    id="trip-dt"
                    type="datetime-local"
                    value={sessionStartedAt}
                    onChange={(e) => setSessionStartedAt(e.target.value)}
                    className="min-h-[42px] flex-1 min-w-0 rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-2.5 font-mono text-[11px] text-[#141E19]"
                  />
                  <input
                    type="number"
                    step="0.5"
                    min="0.5"
                    aria-label={t.catchLog.durationLabel}
                    value={sessionHours}
                    onChange={(e) => setSessionHours(e.target.value)}
                    className="min-h-[42px] w-16 rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-2 text-center font-mono text-xs font-bold text-[#141E19]"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label htmlFor="trip-species" className="block text-xs font-semibold text-[#47554E]">
                  Ciljana vrsta
                </label>
                <select
                  id="trip-species"
                  value={sessionSpecies}
                  onChange={(e) => setSessionSpecies(e.target.value)}
                  className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs text-[#141E19]"
                >
                  {POPULAR_SPECIES.map((sp) => (
                    <option key={sp} value={sp}>
                      {translateSpecies(sp, lang)}
                    </option>
                  ))}
                  <option value="Ostalo">Ostalo</option>
                </select>
                {sessionSpecies === 'Ostalo' && (
                  <input
                    type="text"
                    value={sessionCustomSpecies}
                    onChange={(e) => setSessionCustomSpecies(e.target.value)}
                    placeholder="Upiši vrstu..."
                    className="mt-1.5 min-h-[38px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs"
                  />
                )}
              </div>

              <div>
                <label htmlFor="trip-kit" className="block text-xs font-semibold text-[#47554E]">
                  {pf.selectSavedKitLabel}
                </label>
                {savedKits.length > 0 && (
                  <select
                    id="trip-kit"
                    defaultValue=""
                    onChange={(e) => handleSelectSavedKit(e.target.value)}
                    className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-2.5 text-xs text-[#141E19]"
                  >
                    <option value="">{pf.selectSavedKitNone}</option>
                    {savedKits.map((k) => (
                      <option key={k.id} value={k.id}>
                        {k.name} ({k.setupDate || k.river || '—'})
                      </option>
                    ))}
                  </select>
                )}
                <input
                  type="text"
                  value={sessionGear}
                  onChange={(e) => setSessionGear(e.target.value)}
                  placeholder={t.catchLog.rodReelPlaceholder}
                  className={`${savedKits.length > 0 ? 'mt-1.5' : 'mt-1'} min-h-[40px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs text-[#141E19]`}
                />
              </div>

              <div>
                <label htmlFor="trip-bait" className="block text-xs font-semibold text-[#47554E]">
                  {t.catchLog.baitLabel}
                </label>
                <input
                  id="trip-bait"
                  type="text"
                  value={sessionBait}
                  onChange={(e) => setSessionBait(e.target.value)}
                  placeholder={t.catchLog.baitPlaceholder}
                  className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs text-[#141E19]"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label htmlFor="trip-count" className="block text-xs font-semibold text-[#47554E]">
                    {t.catchLog.fishCountLabel}
                  </label>
                  <input
                    id="trip-count"
                    type="number"
                    min="0"
                    value={sessionCount}
                    onChange={(e) => setSessionCount(e.target.value)}
                    className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-2.5 font-mono text-xs font-bold text-[#141E19]"
                  />
                </div>
                <div>
                  <label htmlFor="trip-kg" className="block text-xs font-semibold text-[#47554E]">
                    {t.catchLog.totalKgLabel}
                  </label>
                  <input
                    id="trip-kg"
                    type="number"
                    step="0.1"
                    min="0"
                    value={sessionWeight}
                    onChange={(e) => setSessionWeight(e.target.value)}
                    className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-2.5 font-mono text-xs font-bold text-[#141E19]"
                  />
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-end">
              <div className="flex-1">
                <label htmlFor="trip-notes" className="block text-xs font-semibold text-[#47554E]">
                  {t.catchLog.sessionNotesLabel}
                </label>
                <input
                  id="trip-notes"
                  type="text"
                  value={sessionNotes}
                  onChange={(e) => setSessionNotes(e.target.value)}
                  placeholder={t.catchLog.sessionNotesPlaceholder}
                  className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs text-[#141E19]"
                />
              </div>
              <button
                type="submit"
                disabled={sessionSaving}
                className="min-h-[42px] rounded-xl bg-[#134E3A] px-5 text-xs font-bold text-white hover:bg-[#0F3F2F] disabled:opacity-60 whitespace-nowrap shrink-0"
              >
                {sessionSaving ? t.catchLog.savingSession : t.catchLog.saveSessionBtn}
              </button>
            </div>
          </form>
        )}

        {/* Collapsible Form B: Structured Pro Feeding Entry */}
        {openDrawer === 'feed' && (
          <form
            onSubmit={handleSaveFeeding}
            className="border-t border-[#DDE3DA] pt-4 space-y-3.5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-bold text-[#141E19]">
                {c.feeding.sectionTitle}
                {feedTargetDate ? ` · ${feedTargetDate}` : ''}
              </p>
              <span className="flex items-center gap-1 text-[11px] text-[#5C6B63]">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                {c.feeding.autoTimestampNote}
              </span>
            </div>

            {/* Quick-tap Feed Types */}
            <div>
              <p className="text-xs font-semibold text-[#47554E] mb-1.5">{pf.feedTypeLabel}</p>
              <div className="flex flex-wrap gap-1.5">
                {pf.feedTypes.map((ft) => {
                  const active = selectedFeedTypes.includes(ft);
                  return (
                    <button
                      key={ft}
                      type="button"
                      onClick={() => toggleFeedType(ft)}
                      className={`min-h-[36px] rounded-lg border px-3 text-xs font-semibold transition-colors whitespace-nowrap ${
                        active
                          ? 'border-[#134E3A] bg-[#134E3A] text-white'
                          : 'border-[#DDE3DA] bg-[#F7F8F5] text-[#36443D] hover:bg-[#EEF2EC]'
                      }`}
                    >
                      {ft}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Method & Phase quick selectors */}
            <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
              <div>
                <p className="text-xs font-semibold text-[#47554E] mb-1.5">{pf.feedMethodLabel}</p>
                <div className="flex flex-wrap gap-1.5">
                  {pf.feedMethods.map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setFeedMethod(m)}
                      className={`min-h-[36px] rounded-lg border px-2.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                        feedMethod === m
                          ? 'border-[#134E3A] bg-[#EEF2EC] text-[#134E3A]'
                          : 'border-[#DDE3DA] bg-white text-[#47554E] hover:bg-[#F7F8F5]'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold text-[#47554E] mb-1.5">{pf.feedPhaseLabel}</p>
                <div className="flex flex-wrap gap-1.5">
                  {pf.feedPhases.map((ph) => (
                    <button
                      key={ph}
                      type="button"
                      onClick={() => setFeedPhase(ph)}
                      className={`min-h-[36px] rounded-lg border px-3 text-xs font-semibold transition-colors whitespace-nowrap ${
                        feedPhase === ph
                          ? 'border-[#134E3A] bg-[#EEF2EC] text-[#134E3A]'
                          : 'border-[#DDE3DA] bg-white text-[#47554E] hover:bg-[#F7F8F5]'
                      }`}
                    >
                      {ph}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label htmlFor="pf-spot" className="block text-xs font-semibold text-[#47554E]">
                  {c.feeding.spotSelectLabel}
                </label>
                <select
                  id="pf-spot"
                  value={selectedSpotId}
                  onChange={(e) => setSelectedSpotId(e.target.value)}
                  className="mt-1 min-h-[40px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-2.5 text-xs text-[#141E19]"
                >
                  <option value="">{feedRiver || defaultRiverName}</option>
                  {spots.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} {s.river ? `(${s.river})` : ''}
                    </option>
                  ))}
                </select>
                {!selectedSpotId && (
                  <input
                    type="text"
                    value={customSpotName}
                    onChange={(e) => setCustomSpotName(e.target.value)}
                    placeholder={c.feeding.customSpotPlaceholder}
                    className="mt-1.5 min-h-[38px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs"
                  />
                )}
              </div>

              <div>
                <label htmlFor="pf-mix" className="block text-xs font-semibold text-[#47554E]">
                  {c.feeding.baitMixLabel}
                </label>
                <input
                  id="pf-mix"
                  type="text"
                  value={feedMixDetail}
                  onChange={(e) => setFeedMixDetail(e.target.value)}
                  placeholder={c.feeding.baitMixPlaceholder}
                  className="mt-1 min-h-[40px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs text-[#141E19]"
                />
              </div>

              <div>
                <label htmlFor="pf-amount" className="block text-xs font-semibold text-[#47554E]">
                  {c.feeding.amountLabel}
                </label>
                <input
                  id="pf-amount"
                  type="text"
                  value={feedAmount}
                  onChange={(e) => setFeedAmount(e.target.value)}
                  placeholder={c.feeding.amountPlaceholder}
                  className="mt-1 min-h-[40px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs text-[#141E19]"
                />
              </div>

              <div>
                <label htmlFor="pf-dist" className="block text-xs font-semibold text-[#47554E]">
                  {pf.feedDistanceLabel}
                </label>
                <input
                  id="pf-dist"
                  type="text"
                  value={feedDistance}
                  onChange={(e) => setFeedDistance(e.target.value)}
                  placeholder={pf.feedDistancePlaceholder}
                  className="mt-1 min-h-[40px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 font-mono text-xs text-[#141E19]"
                />
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={feedSaving || (selectedFeedTypes.length === 0 && !feedMixDetail.trim())}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#134E3A] px-5 text-xs font-bold text-white hover:bg-[#0F3F2F] disabled:opacity-50"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                {feedSaving ? c.feeding.saving : c.feeding.logFeedingBtn}
              </button>
            </div>
          </form>
        )}
      </section>

      {/* Unified Trip Cards (Each card combines Session + Matched Catches + Feeding Timeline) */}
      {sortedSessions.length === 0 ? (
        <section className="rounded-2xl border border-dashed border-[#DDE3DA] bg-white p-8 text-center space-y-3">
          <CalendarDays className="mx-auto h-7 w-7 text-[#5C6B63]" aria-hidden="true" />
          <p className="text-sm text-[#47554E]">{t.catchLog.noSessionsEmpty}</p>
          <button
            type="button"
            onClick={() => setOpenDrawer('trip')}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#134E3A] px-4 text-xs font-bold text-white hover:bg-[#0F3F2F]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            {pf.newTripBtn}
          </button>
        </section>
      ) : (
        <div className="space-y-4">
          {sortedSessions.map((ses) => {
            const sesDateKey = toDateKey(ses.startedAt);
            const dateStr = new Date(ses.startedAt).toLocaleDateString(locale, {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            });
            const linkedCatches = catches.filter((ct) => toDateKey(ct.caughtAt) === sesDateKey);
            const linkedFeedings = feedings
              .filter((f) => toDateKey(f.fedAt) === sesDateKey)
              .sort((a, b) => new Date(a.fedAt).getTime() - new Date(b.fedAt).getTime());

            const displayFish = Math.max(ses.catchesCount || 0, linkedCatches.length);
            const linkedKg = linkedCatches.reduce((acc, ct) => acc + Number(ct.weightKg || 0), 0);
            const displayKg = Math.max(ses.totalWeightKg || 0, linkedKg);
            const releasedCount = linkedCatches.filter((ct) => ct.released !== false).length;
            const keptCount = linkedCatches.filter((ct) => ct.released === false).length;

            return (
              <article
                key={ses.id}
                className="rounded-2xl border border-[#DDE3DA] bg-white p-4 sm:p-5 space-y-4"
              >
                {/* Card Header */}
                <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <p className="font-mono text-xs tabular-nums text-[#5C6B63]">
                      {dateStr} · {ses.river} · {ses.durationHours} h
                      {ses.species ? ` · ${translateSpecies(ses.species, lang)}` : ''}
                    </p>
                    <h3 className="mt-0.5 font-display text-base font-bold text-[#141E19]">
                      {ses.title}
                    </h3>
                    {(ses.gearUsed || ses.baitUsed) && (
                      <p className="mt-1 text-xs text-[#47554E]">
                        {[
                          ses.gearUsed ? `${t.catchLog.gearPrefix}: ${ses.gearUsed}` : null,
                          ses.baitUsed ? `${t.catchLog.baitPrefix}: ${ses.baitUsed}` : null,
                        ]
                          .filter(Boolean)
                          .join(' · ')}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <div className="text-right">
                      <p className="font-mono text-sm font-bold tabular-nums text-[#134E3A]">
                        {displayFish} {t.catchLog.fishWord} · {displayKg.toFixed(1)} kg
                      </p>
                      {linkedCatches.length > 0 && (
                        <p className="font-mono text-[11px] tabular-nums text-[#5C6B63]">
                          {releasedCount} {pf.releasedShort} · {keptCount} {pf.keptShort}
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => openFeedForTrip(ses)}
                      className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-[#134E3A]/30 bg-[#EEF2EC] px-2.5 text-xs font-semibold text-[#134E3A] hover:bg-[#E1E9DF] whitespace-nowrap"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      {pf.addFeedToTripBtn}
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteSession(ses.id)}
                      aria-label={ses.title}
                      className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg text-[#5C6B63] hover:bg-[#FEE2E2] hover:text-[#991B1B]"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                {/* Two-column compact detail grid: Catches & Feeding Timeline */}
                <div className="grid grid-cols-1 gap-4 border-t border-[#EEF2EC] pt-3.5 lg:grid-cols-2">
                  {/* Linked Catches */}
                  <div className="space-y-2">
                    <h4 className="flex items-center gap-1.5 text-xs font-bold text-[#141E19]">
                      <Fish className="h-3.5 w-3.5 text-[#134E3A]" aria-hidden="true" />
                      {pf.tripLinkedCatchesTitle} ({linkedCatches.length})
                    </h4>
                    {linkedCatches.length === 0 ? (
                      <p className="text-xs text-[#5C6B63]">—</p>
                    ) : (
                      <div className="divide-y divide-[#EEF2EC]">
                        {linkedCatches.map((ct) => (
                          <div
                            key={ct.id}
                            className="flex items-center justify-between gap-2 py-1.5 text-xs"
                          >
                            <div className="min-w-0">
                              <span className="font-semibold text-[#141E19]">
                                {translateSpecies(ct.species, lang)}
                              </span>
                              <span className="text-[#5C6B63]">
                                {' '}
                                ·{' '}
                                {new Date(ct.caughtAt).toLocaleTimeString(locale, {
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })}
                                {ct.baitUsed ? ` · ${ct.baitUsed}` : ''}
                              </span>
                            </div>
                            <span className="font-mono font-bold tabular-nums text-[#134E3A] whitespace-nowrap">
                              {ct.weightKg.toFixed(2)} kg
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Feeding Timeline for this Trip */}
                  <div className="space-y-2 lg:border-l lg:border-[#EEF2EC] lg:pl-4">
                    <h4 className="flex items-center gap-1.5 text-xs font-bold text-[#141E19]">
                      <Utensils className="h-3.5 w-3.5 text-[#134E3A]" aria-hidden="true" />
                      {pf.tripFeedingTimelineTitle} ({linkedFeedings.length})
                    </h4>
                    {linkedFeedings.length === 0 ? (
                      <p className="text-xs text-[#5C6B63]">{pf.noFeedingsInTrip}</p>
                    ) : (
                      <div className="divide-y divide-[#EEF2EC]">
                        {linkedFeedings.map((f) => (
                          <div
                            key={f.id}
                            className="flex items-start justify-between gap-2 py-1.5 text-xs"
                          >
                            <div className="min-w-0">
                              <p className="text-[#141E19]">
                                <span className="font-mono font-bold tabular-nums text-[#134E3A]">
                                  {new Date(f.fedAt).toLocaleTimeString(locale, {
                                    hour: '2-digit',
                                    minute: '2-digit',
                                  })}
                                </span>{' '}
                                · <span className="font-semibold">{f.baitMix}</span>
                              </p>
                              <p className="text-[11px] text-[#5C6B63]">
                                {[f.spotName, f.amountNote].filter(Boolean).join(' · ')}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => onDeleteFeeding(f.id)}
                              aria-label={f.spotName}
                              className="inline-flex min-h-[30px] min-w-[30px] shrink-0 items-center justify-center rounded-lg text-[#5C6B63] hover:bg-[#FEE2E2] hover:text-[#991B1B]"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {(ses.notes || ses.weatherSummary) && (
                  <div className="border-t border-[#EEF2EC] pt-2.5 space-y-1 text-xs text-[#47554E]">
                    {ses.notes && <p className="leading-relaxed">{ses.notes}</p>}
                    {ses.weatherSummary && (
                      <p className="text-[11px] text-[#5C6B63]">{ses.weatherSummary}</p>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {/* Standalone Feedings (not matched to any logged trip date) */}
      {standaloneFeedings.length > 0 && (
        <section className="rounded-2xl border border-[#DDE3DA] bg-white p-4 sm:p-5 space-y-3">
          <div>
            <h3 className="font-display text-base font-bold text-[#141E19]">
              {pf.standaloneFeedingsTitle} ({standaloneFeedings.length})
            </h3>
            <p className="text-xs text-[#5C6B63]">{pf.standaloneFeedingsSubtitle}</p>
          </div>
          <div className="divide-y divide-[#EEF2EC]">
            {standaloneFeedings.map((f) => (
              <div
                key={f.id}
                className="flex items-start justify-between gap-3 py-2.5 text-xs"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-[#141E19]">
                    <span className="font-mono tabular-nums text-[#134E3A]">
                      {new Date(f.fedAt).toLocaleDateString(locale, {
                        day: 'numeric',
                        month: 'short',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>{' '}
                    · {f.spotName} ({f.river})
                  </p>
                  <p className="mt-0.5 text-[#36443D]">{f.baitMix}</p>
                  {f.amountNote && <p className="text-[11px] text-[#5C6B63]">{f.amountNote}</p>}
                </div>
                <button
                  type="button"
                  onClick={() => onDeleteFeeding(f.id)}
                  aria-label={f.spotName}
                  className="inline-flex min-h-[34px] min-w-[34px] shrink-0 items-center justify-center rounded-lg text-[#5C6B63] hover:bg-[#FEE2E2] hover:text-[#991B1B]"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
