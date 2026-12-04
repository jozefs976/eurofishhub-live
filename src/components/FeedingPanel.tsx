import React, { useEffect, useRef, useState } from 'react';
import {
  Clock,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Timer,
  Trash2,
  Utensils,
  Volume2,
  X,
} from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import { getPhaseDText } from '../i18n/phaseDTranslations';
import { FeedingLog, FishingSpot } from '../types/fishing';

interface FeedingPanelProps {
  activeRiver: string;
  spots: FishingSpot[];
  feedings: FeedingLog[];
  preselectedSpotId?: string;
  /** 'log_only' = Izlasci & Prihrana (no countdown timer); 'timer_only' = Alati na vodi (live feeding timer); 'full' = both */
  mode?: 'full' | 'log_only' | 'timer_only';
  onLogFeeding: (entry: Omit<FeedingLog, 'id'>) => Promise<void>;
  onDeleteFeeding: (id: string) => void;
  hasPremiumAccess?: boolean;
  onRequirePremium?: (reason: string) => void;
}

const CUSTOM_FEED_TYPES_KEY = 'efh_custom_feed_types_v1';
const CUSTOM_FEED_METHODS_KEY = 'efh_custom_feed_methods_v1';

const DEFAULT_FEED_TYPES_SR = [
  'Kuvani kukuruz',
  'Boile',
  'Pelete',
  'Praškasta prihrana',
  'Spod miks',
  'Crvići / živi mamac',
];
const DEFAULT_FEED_TYPES_EN = [
  'Boiled maize',
  'Boilies',
  'Pellets',
  'Groundbait mix',
  'Spod mix',
  'Maggots / live bait',
];

const DEFAULT_FEED_METHODS_SR = [
  'Hranilica / Feeder',
  'Spod / Raketa',
  'Kobra',
  'Praćka',
  'Iz ruke (kugle)',
  'PVA kesa / mrežica',
  'Čamac za prihranu',
];
const DEFAULT_FEED_METHODS_EN = [
  'Feeder cage',
  'Spod / Spomb',
  'Throwing stick',
  'Catapult',
  'By hand (balls)',
  'PVA bag / mesh',
  'Bait boat',
];

function loadCustomList(storageKey: string): string[] {
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
      .slice(0, 20);
  } catch {
    return [];
  }
}

function saveCustomList(storageKey: string, items: string[]) {
  try {
    window.localStorage.setItem(storageKey, JSON.stringify(items.slice(0, 20)));
  } catch {
    // Ignore storage quota errors
  }
}

function playFeedingChime() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99].forEach((freq, idx) => {
      const offset = idx * 0.18;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + offset);
      gain.gain.setValueAtTime(0.001, now + offset);
      gain.gain.exponentialRampToValueAtTime(0.2, now + offset + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.16);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + offset);
      osc.stop(now + offset + 0.17);
    });
  } catch {
    // Ignore audio restrictions
  }
}

export const FeedingPanel: React.FC<FeedingPanelProps> = ({
  activeRiver,
  spots,
  feedings,
  preselectedSpotId,
  mode = 'full',
  onLogFeeding,
  onDeleteFeeding,
  hasPremiumAccess = true,
  onRequirePremium,
}) => {
  const { c, lang, locale } = useI18n();
  const isSr = lang === 'sr';
  const pd = getPhaseDText(lang);
  const [intervalMin, setIntervalMin] = useState<number>(30);
  const [customMinInput, setCustomMinInput] = useState<string>('30');
  const [secondsLeft, setSecondsLeft] = useState<number>(30 * 60);
  const [running, setRunning] = useState<boolean>(false);
  const [timerDone, setTimerDone] = useState<boolean>(false);

  const [selectedSpotId, setSelectedSpotId] = useState<string>(preselectedSpotId || '');
  const [customSpotName, setCustomSpotName] = useState<string>('');
  const [baitMix, setBaitMix] = useState<string>('');
  const [selectedFeedTypes, setSelectedFeedTypes] = useState<string[]>([]);
  const [customFeedTypes, setCustomFeedTypes] = useState<string[]>(() =>
    loadCustomList(CUSTOM_FEED_TYPES_KEY)
  );
  const [newCustomFeedType, setNewCustomFeedType] = useState<string>('');

  const [feedingMethod, setFeedingMethod] = useState<string>('');
  const [customFeedMethods, setCustomFeedMethods] = useState<string[]>(() =>
    loadCustomList(CUSTOM_FEED_METHODS_KEY)
  );
  const [newCustomMethod, setNewCustomMethod] = useState<string>('');

  const [amountNote, setAmountNote] = useState<string>('');
  const [saving, setSaving] = useState<boolean>(false);

  const timerRef = useRef<number | null>(null);

  const baseFeedTypes = isSr ? DEFAULT_FEED_TYPES_SR : DEFAULT_FEED_TYPES_EN;
  const baseFeedMethods = isSr ? DEFAULT_FEED_METHODS_SR : DEFAULT_FEED_METHODS_EN;

  useEffect(() => {
    if (preselectedSpotId) {
      setSelectedSpotId(preselectedSpotId);
    }
  }, [preselectedSpotId]);

  useEffect(() => {
    if (!running) {
      if (timerRef.current !== null) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
      return;
    }

    timerRef.current = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          setTimerDone(true);
          playFeedingChime();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current !== null) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [running]);

  const selectPreset = (mins: number) => {
    const safeMins = Math.min(1440, Math.max(1, Math.round(mins)));
    setRunning(false);
    setTimerDone(false);
    setIntervalMin(safeMins);
    setCustomMinInput(String(safeMins));
    setSecondsLeft(safeMins * 60);
  };

  const toggleFeedType = (label: string) => {
    setSelectedFeedTypes((prev) =>
      prev.includes(label) ? prev.filter((item) => item !== label) : [...prev, label]
    );
  };

  const handleAddCustomFeedType = () => {
    const clean = newCustomFeedType.trim().slice(0, 45);
    if (!clean) return;
    if (!baseFeedTypes.includes(clean) && !customFeedTypes.includes(clean)) {
      const next = [clean, ...customFeedTypes].slice(0, 20);
      setCustomFeedTypes(next);
      saveCustomList(CUSTOM_FEED_TYPES_KEY, next);
    }
    setSelectedFeedTypes((prev) => (prev.includes(clean) ? prev : [...prev, clean]));
    setNewCustomFeedType('');
  };

  const handleRemoveCustomFeedType = (label: string) => {
    const next = customFeedTypes.filter((item) => item !== label);
    setCustomFeedTypes(next);
    saveCustomList(CUSTOM_FEED_TYPES_KEY, next);
    setSelectedFeedTypes((prev) => prev.filter((item) => item !== label));
  };

  const handleAddCustomMethod = () => {
    const clean = newCustomMethod.trim().slice(0, 45);
    if (!clean) return;
    if (!baseFeedMethods.includes(clean) && !customFeedMethods.includes(clean)) {
      const next = [clean, ...customFeedMethods].slice(0, 20);
      setCustomFeedMethods(next);
      saveCustomList(CUSTOM_FEED_METHODS_KEY, next);
    }
    setFeedingMethod(clean);
    setNewCustomMethod('');
  };

  const handleRemoveCustomMethod = (label: string) => {
    const next = customFeedMethods.filter((item) => item !== label);
    setCustomFeedMethods(next);
    saveCustomList(CUSTOM_FEED_METHODS_KEY, next);
    if (feedingMethod === label) setFeedingMethod('');
  };

  const minsDisplay = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secsDisplay = String(secondsLeft % 60).padStart(2, '0');
  const latestFeed = feedings[0];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const composedBaitParts = [
      ...selectedFeedTypes,
      ...(baitMix.trim() ? [baitMix.trim()] : []),
    ];
    const finalBaitMix = composedBaitParts.join(' + ').trim();
    if (!finalBaitMix) return;

    const matchedSpot = spots.find((s) => s.id === selectedSpotId);
    const resolvedSpotName = matchedSpot
      ? matchedSpot.name
      : customSpotName.trim() || activeRiver;

    const methodAndAmountParts = [
      ...(feedingMethod.trim() ? [feedingMethod.trim()] : []),
      ...(amountNote.trim() ? [amountNote.trim()] : []),
    ];
    const finalAmountNote = methodAndAmountParts.join(' · ').trim();

    if (!hasPremiumAccess) {
      const msg =
        lang === 'sr'
          ? 'Prihrana je uneta! Za čuvanje novih zapisa prihrane u Dnevniku potreban je godišnji Premium nalog.'
          : 'Feeding entry ready! An annual Premium membership is required to save new feeding logs.';
      if (onRequirePremium) onRequirePremium(msg);
      return;
    }

    setSaving(true);
    try {
      await onLogFeeding({
        river: (matchedSpot?.river || activeRiver).slice(0, 80),
        spotId: matchedSpot?.id,
        spotName: resolvedSpotName.slice(0, 100),
        baitMix: finalBaitMix.slice(0, 160),
        amountNote: finalAmountNote.slice(0, 80) || undefined,
        fedAt: new Date().toISOString(),
        intervalMinutes: intervalMin,
      });
      setBaitMix('');
      setSelectedFeedTypes([]);
      setAmountNote('');
      if (mode !== 'log_only') {
        setTimerDone(false);
        setSecondsLeft(intervalMin * 60);
        setRunning(true);
      }
    } finally {
      setSaving(false);
    }
  };

  const showTimer = mode === 'full' || mode === 'timer_only';
  const showLog = mode === 'full' || mode === 'log_only';

  return (
    <section className="rounded-2xl border border-[#DDE3DA] bg-white p-4 sm:p-5 space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EEF2EC] text-[#134E3A]">
            {mode === 'timer_only' ? (
              <Timer className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Utensils className="h-5 w-5" aria-hidden="true" />
            )}
          </div>
          <div>
            <h2 className="font-display text-base font-bold text-[#141E19]">
              {mode === 'timer_only' ? pd.feedingTimerTitle : c.feeding.sectionTitle}
            </h2>
            <p className="text-xs text-[#5C6B63]">
              {mode === 'timer_only'
                ? pd.feedingTimerSubtitle
                : mode === 'log_only'
                  ? pd.feedingLogOnlySubtitle
                  : c.feeding.sectionSubtitle}
            </p>
          </div>
        </div>

        {/* Feeding Countdown (Alati na vodi or full mode) */}
        {showTimer && (
          <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[#EEF2EC] bg-[#F7F8F5] px-3 py-2">
            <div className="mr-2">
              <span className="block text-[10px] font-semibold text-[#5C6B63]">
                {c.feeding.timerLabel}
              </span>
              <span
                className={`font-mono text-xl font-bold tabular-nums ${
                  timerDone ? 'text-[#B45309]' : 'text-[#141E19]'
                }`}
              >
                {minsDisplay}:{secsDisplay}
              </span>
            </div>

            {[15, 30, 45, 60, 90].map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => selectPreset(m)}
                className={`min-h-[36px] rounded-lg border px-2 font-mono text-xs font-semibold transition-colors ${
                  intervalMin === m && !running
                    ? 'border-[#134E3A] bg-[#134E3A] text-white'
                    : 'border-[#DDE3DA] bg-white text-[#141E19] hover:bg-[#EEF2EC]'
                }`}
              >
                {m}m
              </button>
            ))}

            <div className="flex items-center gap-1 rounded-lg border border-[#DDE3DA] bg-white px-2 py-0.5">
              <input
                type="number"
                min="1"
                max="1440"
                aria-label={c.feeding.timerLabel}
                value={customMinInput}
                onChange={(e) => setCustomMinInput(e.target.value)}
                className="min-h-[32px] w-12 bg-transparent text-center font-mono text-xs font-semibold text-[#141E19] focus:outline-none"
              />
              <span className="text-[11px] font-medium text-[#5C6B63]">m</span>
              <button
                type="button"
                onClick={() => {
                  const parsed = Number(customMinInput);
                  if (parsed >= 1 && parsed <= 1440) selectPreset(parsed);
                }}
                className="min-h-[28px] rounded-md bg-[#EEF2EC] px-2 text-[11px] font-semibold text-[#134E3A] hover:bg-[#E1E9DF]"
              >
                OK
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                if (secondsLeft === 0) setSecondsLeft(intervalMin * 60);
                setTimerDone(false);
                setRunning((r) => !r);
              }}
              className="inline-flex min-h-[36px] items-center gap-1 rounded-lg bg-[#134E3A] px-3 text-xs font-semibold text-white hover:bg-[#0F3F2F]"
            >
              {running ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            </button>

            <button
              type="button"
              onClick={() => selectPreset(intervalMin)}
              aria-label="Reset"
              className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg border border-[#DDE3DA] bg-white text-[#47554E] hover:bg-[#EEF2EC]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>

      {showTimer && timerDone && (
        <div className="flex items-center gap-2 rounded-xl border border-[#B45309]/30 bg-[#FEF3C7] px-3.5 py-2.5 text-xs font-bold text-[#92400E]">
          <Volume2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{c.feeding.timeToFeed}</span>
        </div>
      )}

      {mode === 'timer_only' && latestFeed && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#EEF2EC] bg-[#F7F8F5] px-3.5 py-2.5 text-xs">
          <div className="min-w-0">
            <span className="font-semibold text-[#5C6B63]">{pd.lastFeedLabel}: </span>
            <strong className="text-[#141E19]">{latestFeed.baitMix}</strong>
            <span className="text-[#5C6B63]"> · {latestFeed.spotName}</span>
          </div>
          <span className="font-mono text-[11px] tabular-nums text-[#5C6B63]">
            {new Date(latestFeed.fedAt).toLocaleTimeString(locale, {
              hour: '2-digit',
              minute: '2-digit',
            })}
          </span>
        </div>
      )}

      {showLog && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          {/* Form */}
          <form
            onSubmit={handleSubmit}
            className="space-y-3 rounded-xl border border-[#EEF2EC] bg-[#F7F8F5] p-3.5 lg:col-span-6"
          >
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <div>
                <label htmlFor="feed-spot" className="block text-xs font-semibold text-[#47554E]">
                  {c.feeding.spotSelectLabel}
                </label>
                <select
                  id="feed-spot"
                  value={selectedSpotId}
                  onChange={(e) => setSelectedSpotId(e.target.value)}
                  className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-sm text-[#141E19]"
                >
                  <option value="">
                    {activeRiver} ({c.feeding.customSpotPlaceholder})
                  </option>
                  {spots.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} {s.river ? `(${s.river})` : ''}
                    </option>
                  ))}
                </select>
              </div>

              {!selectedSpotId ? (
                <div>
                  <label htmlFor="feed-custom-spot" className="block text-xs font-semibold text-[#47554E]">
                    {c.feeding.customSpotPlaceholder}
                  </label>
                  <input
                    id="feed-custom-spot"
                    type="text"
                    value={customSpotName}
                    onChange={(e) => setCustomSpotName(e.target.value)}
                    placeholder={activeRiver}
                    className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-sm text-[#141E19]"
                  />
                </div>
              ) : (
                <div>
                  <label htmlFor="feed-amount" className="block text-xs font-semibold text-[#47554E]">
                    {c.feeding.amountLabel}
                  </label>
                  <input
                    id="feed-amount"
                    type="text"
                    value={amountNote}
                    onChange={(e) => setAmountNote(e.target.value)}
                    placeholder={c.feeding.amountPlaceholder}
                    className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-sm text-[#141E19]"
                  />
                </div>
              )}
            </div>

            {/* Vrsta prihrane / hrane (preset + ručno dodavanje svoje vrste hrane) */}
            <div className="space-y-1.5 rounded-xl border border-[#DDE3DA] bg-white p-2.5">
              <p className="text-[11px] font-bold text-[#36443D]">
                {isSr ? 'Vrsta prihrane / hrane (izaberi ili dodaj svoju)' : 'Feed / bait type (select or add custom)'}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {baseFeedTypes.map((item) => {
                  const active = selectedFeedTypes.includes(item);
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => toggleFeedType(item)}
                      className={`min-h-[30px] rounded-lg border px-2.5 text-[11px] font-semibold transition-colors ${
                        active
                          ? 'border-[#134E3A] bg-[#134E3A] text-white'
                          : 'border-[#DDE3DA] bg-[#F7F8F5] text-[#36443D] hover:bg-[#EEF2EC]'
                      }`}
                    >
                      {item}
                    </button>
                  );
                })}
                {customFeedTypes.map((item) => {
                  const active = selectedFeedTypes.includes(item);
                  return (
                    <span
                      key={item}
                      className={`inline-flex items-center rounded-lg border text-[11px] font-semibold transition-colors ${
                        active
                          ? 'border-[#134E3A] bg-[#134E3A] text-white'
                          : 'border-[#0F766E]/40 bg-[#F0FDFA] text-[#115E59]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => toggleFeedType(item)}
                        className="min-h-[30px] pl-2.5 pr-1.5"
                      >
                        {item}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemoveCustomFeedType(item)}
                        aria-label={isSr ? `Ukloni ${item}` : `Remove ${item}`}
                        className="min-h-[30px] pr-1.5 opacity-75 hover:opacity-100"
                      >
                        <X className="h-3 w-3" aria-hidden="true" />
                      </button>
                    </span>
                  );
                })}
              </div>
              <div className="flex items-center gap-1.5 pt-1">
                <input
                  type="text"
                  value={newCustomFeedType}
                  onChange={(e) => setNewCustomFeedType(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddCustomFeedType();
                    }
                  }}
                  placeholder={isSr ? 'Dodaj svoju vrstu hrane (npr. Tajger, Konopac, Kućni miks)...' : 'Add custom feed type...'}
                  className="min-h-[34px] flex-1 rounded-lg border border-[#DDE3DA] bg-[#F7F8F5] px-2.5 text-xs text-[#141E19] focus:border-[#134E3A] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleAddCustomFeedType}
                  disabled={!newCustomFeedType.trim()}
                  className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-[#134E3A] bg-white px-2.5 text-[11px] font-bold text-[#134E3A] hover:bg-[#EEF2EC] disabled:opacity-40"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  {isSr ? 'Dodaj' : 'Add'}
                </button>
              </div>
            </div>

            {/* Način / tehnika hranjenja (preset + ručno dodavanje svoje tehnike) */}
            <div className="space-y-1.5 rounded-xl border border-[#DDE3DA] bg-white p-2.5">
              <p className="text-[11px] font-bold text-[#36443D]">
                {isSr ? 'Način / tehnika hranjenja (izaberi ili dodaj svoju)' : 'Feeding technique / method (select or add custom)'}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {baseFeedMethods.map((method) => {
                  const active = feedingMethod === method;
                  return (
                    <button
                      key={method}
                      type="button"
                      onClick={() => setFeedingMethod(active ? '' : method)}
                      className={`min-h-[30px] rounded-lg border px-2.5 text-[11px] font-semibold transition-colors ${
                        active
                          ? 'border-[#134E3A] bg-[#134E3A] text-white'
                          : 'border-[#DDE3DA] bg-[#F7F8F5] text-[#36443D] hover:bg-[#EEF2EC]'
                      }`}
                    >
                      {method}
                    </button>
                  );
                })}
                {customFeedMethods.map((method) => {
                  const active = feedingMethod === method;
                  return (
                    <span
                      key={method}
                      className={`inline-flex items-center rounded-lg border text-[11px] font-semibold transition-colors ${
                        active
                          ? 'border-[#134E3A] bg-[#134E3A] text-white'
                          : 'border-[#B45309]/40 bg-[#FFFBEB] text-[#92400E]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setFeedingMethod(active ? '' : method)}
                        className="min-h-[30px] pl-2.5 pr-1.5"
                      >
                        {method}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemoveCustomMethod(method)}
                        aria-label={isSr ? `Ukloni ${method}` : `Remove ${method}`}
                        className="min-h-[30px] pr-1.5 opacity-75 hover:opacity-100"
                      >
                        <X className="h-3 w-3" aria-hidden="true" />
                      </button>
                    </span>
                  );
                })}
              </div>
              <div className="flex items-center gap-1.5 pt-1">
                <input
                  type="text"
                  value={newCustomMethod}
                  onChange={(e) => setNewCustomMethod(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddCustomMethod();
                    }
                  }}
                  placeholder={isSr ? 'Dodaj svoju tehniku hranjenja (npr. Lopatica, Method čašica)...' : 'Add custom feeding technique...'}
                  className="min-h-[34px] flex-1 rounded-lg border border-[#DDE3DA] bg-[#F7F8F5] px-2.5 text-xs text-[#141E19] focus:border-[#134E3A] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleAddCustomMethod}
                  disabled={!newCustomMethod.trim()}
                  className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-[#134E3A] bg-white px-2.5 text-[11px] font-bold text-[#134E3A] hover:bg-[#EEF2EC] disabled:opacity-40"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  {isSr ? 'Dodaj' : 'Add'}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <div className={!selectedSpotId ? '' : 'sm:col-span-2'}>
                <label htmlFor="feed-bait" className="block text-xs font-semibold text-[#47554E]">
                  {c.feeding.baitMixLabel}
                </label>
                <input
                  id="feed-bait"
                  type="text"
                  required={selectedFeedTypes.length === 0}
                  value={baitMix}
                  onChange={(e) => setBaitMix(e.target.value)}
                  placeholder={c.feeding.baitMixPlaceholder}
                  className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-sm text-[#141E19]"
                />
              </div>

              {!selectedSpotId && (
                <div>
                  <label htmlFor="feed-amount-2" className="block text-xs font-semibold text-[#47554E]">
                    {c.feeding.amountLabel}
                  </label>
                  <input
                    id="feed-amount-2"
                    type="text"
                    value={amountNote}
                    onChange={(e) => setAmountNote(e.target.value)}
                    placeholder={c.feeding.amountPlaceholder}
                    className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-sm text-[#141E19]"
                  />
                </div>
              )}
            </div>

            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <p className="flex items-center gap-1.5 text-[11px] text-[#5C6B63]">
                <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                {c.feeding.autoTimestampNote}
              </p>
              <button
                type="submit"
                disabled={saving || (selectedFeedTypes.length === 0 && !baitMix.trim())}
                className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl bg-[#134E3A] px-4 text-xs font-semibold text-white hover:bg-[#0F3F2F] disabled:opacity-60 whitespace-nowrap shrink-0"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                {saving ? c.feeding.saving : c.feeding.logFeedingBtn}
              </button>
            </div>
          </form>

          {/* Recent Feedings */}
          <div className="space-y-2 lg:col-span-6">
            <h3 className="text-xs font-bold text-[#47554E]">
              {c.feeding.recentTitle} ({feedings.length})
            </h3>
            {feedings.length === 0 ? (
              <p className="rounded-xl border border-dashed border-[#DDE3DA] bg-[#F7F8F5] p-4 text-xs text-[#5C6B63]">
                {c.feeding.noFeedingsYet}
              </p>
            ) : (
              <div className="space-y-2 max-h-[340px] overflow-y-auto pr-1">
                {feedings.slice(0, 10).map((f) => (
                  <div
                    key={f.id}
                    className="flex items-start justify-between gap-2 rounded-xl border border-[#EEF2EC] bg-[#F7F8F5] px-3.5 py-2.5"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#141E19] truncate">
                        {f.spotName} ·{' '}
                        <span className="font-normal text-[#5C6B63]">{f.river}</span>
                      </p>
                      <p className="mt-0.5 text-xs text-[#36443D]">{f.baitMix}</p>
                      <p className="mt-0.5 font-mono text-[11px] tabular-nums text-[#5C6B63]">
                        {new Date(f.fedAt).toLocaleDateString(locale, {
                          day: 'numeric',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                        {f.amountNote ? ` · ${f.amountNote}` : ''}
                      </p>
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
            )}
          </div>
        </div>
      )}
    </section>
  );
};

