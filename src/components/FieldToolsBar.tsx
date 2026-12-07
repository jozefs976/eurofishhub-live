import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Camera,
  Check,
  Coffee,
  Eye,
  Pause,
  Play,
  RotateCcw,
  Send,
  Share2,
  Timer,
  Volume2,
  X,
} from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import { getPhaseCText } from '../i18n/phaseCTranslations';
import { SosReason } from '../types/fishing';
import { compressImageFile } from '../utils/imageUtils';

interface FieldToolsBarProps {
  nightRedMode: boolean;
  onToggleNightRed: () => void;
  onOpenBreakDigest?: () => void;
  onQuickPhotoCatch?: (photoDataUrl: string) => void;
  breakDigestLabel?: string;
  showCastTimer?: boolean;
  isSignedIn?: boolean;
  onBroadcastSos?: (payload: {
    reason: SosReason;
    details: string;
    lat: number;
    lng: number;
  }) => Promise<void>;
}

function playBiteChime() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    [0, 0.22, 0.44].forEach((offset) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, now + offset);
      gain.gain.setValueAtTime(0.001, now + offset);
      gain.gain.exponentialRampToValueAtTime(0.22, now + offset + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.18);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + offset);
      osc.stop(now + offset + 0.19);
    });
  } catch {
    // Ignore audio context restriction if browser blocks autoplay
  }
}

export const CastTimerCard: React.FC = () => {
  const { t } = useI18n();
  const [presetMinutes, setPresetMinutes] = useState<number>(20);
  const [customMinutes, setCustomMinutes] = useState<string>('20');
  const [secondsLeft, setSecondsLeft] = useState<number>(20 * 60);
  const [running, setRunning] = useState<boolean>(false);
  const [timerDone, setTimerDone] = useState<boolean>(false);
  const intervalRef = useRef<number | null>(null);

  useEffect(() => {
    if (!running) {
      if (intervalRef.current !== null) {
        window.clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      return;
    }

    intervalRef.current = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          setTimerDone(true);
          playBiteChime();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (intervalRef.current !== null) {
        window.clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [running]);

  const selectPreset = (mins: number) => {
    const safeMins = Math.min(360, Math.max(1, Math.round(mins)));
    setRunning(false);
    setTimerDone(false);
    setPresetMinutes(safeMins);
    setCustomMinutes(String(safeMins));
    setSecondsLeft(safeMins * 60);
  };

  const handleResetTimer = () => {
    setRunning(false);
    setTimerDone(false);
    setSecondsLeft(presetMinutes * 60);
  };

  const minsDisplay = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secsDisplay = String(secondsLeft % 60).padStart(2, '0');

  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-[#DDE3DA] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] text-[#134E3A]">
          <Timer className="h-5 w-5" aria-hidden="true" />
        </div>
        <div>
          <p className="text-xs font-semibold text-[#47554E]">{t.fieldTools.timerTitle}</p>
          <div className="mt-0.5 flex items-center gap-2">
            <span
              className={`font-mono text-2xl font-bold tabular-nums ${
                timerDone ? 'text-[#B45309]' : 'text-[#141E19]'
              }`}
            >
              {minsDisplay}:{secsDisplay}
            </span>
            {timerDone && (
              <span className="inline-flex items-center gap-1 text-xs font-bold text-[#B45309]">
                <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                {t.fieldTools.timeToRecast}
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {[10, 15, 20, 30].map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => selectPreset(m)}
            className={`min-h-[40px] rounded-lg border px-2.5 font-mono text-xs font-semibold transition-colors ${
              presetMinutes === m && !running
                ? 'border-[#134E3A] bg-[#134E3A] text-white'
                : 'border-[#DDE3DA] bg-[#F7F8F5] text-[#141E19] hover:bg-[#EEF2EC]'
            }`}
          >
            {m}m
          </button>
        ))}

        <div className="flex items-center gap-1 rounded-lg border border-[#DDE3DA] bg-[#F7F8F5] px-2 py-0.5">
          <input
            type="number"
            min="1"
            max="360"
            aria-label={t.fieldTools.timerTitle}
            value={customMinutes}
            onChange={(e) => setCustomMinutes(e.target.value)}
            className="min-h-[34px] w-12 bg-transparent text-center font-mono text-xs font-semibold text-[#141E19] focus:outline-none"
          />
          <span className="text-[11px] font-medium text-[#5C6B63]">m</span>
          <button
            type="button"
            onClick={() => {
              const parsed = Number(customMinutes);
              if (parsed >= 1 && parsed <= 360) selectPreset(parsed);
            }}
            className="min-h-[30px] rounded-md bg-[#EEF2EC] px-2 text-[11px] font-semibold text-[#134E3A] hover:bg-[#E1E9DF]"
          >
            OK
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            if (secondsLeft === 0) {
              setSecondsLeft(presetMinutes * 60);
            }
            setTimerDone(false);
            setRunning((r) => !r);
          }}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#134E3A] px-3.5 text-xs font-semibold text-white hover:bg-[#0F3F2F]"
        >
          {running ? (
            <>
              <Pause className="h-3.5 w-3.5" aria-hidden="true" />
              {t.fieldTools.pause}
            </>
          ) : (
            <>
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
              {t.fieldTools.start}
            </>
          )}
        </button>

        <button
          type="button"
          onClick={handleResetTimer}
          aria-label={t.fieldTools.resetTimerAria}
          className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-[#DDE3DA] bg-white text-[#47554E] hover:bg-[#EEF2EC]"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
};

const SOS_REASONS: SosReason[] = ['fuel', 'sinking', 'medical', 'stranded', 'other'];

export interface SosEmergencyModalProps {
  isOpen: boolean;
  onClose: () => void;
  isSignedIn?: boolean;
  onBroadcastSos?: (payload: {
    reason: SosReason;
    details: string;
    lat: number;
    lng: number;
  }) => Promise<void>;
  onStatusChange?: (statusMsg: string | null) => void;
}

function getNavigatorPosition(): Promise<{ lat: number; lng: number }> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('UNSUPPORTED'));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) =>
        resolve({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        }),
      () => reject(new Error('DENIED')),
      { enableHighAccuracy: true, timeout: 10000 }
    );
  });
}

export const SosEmergencyModal: React.FC<SosEmergencyModalProps> = ({
  isOpen,
  onClose,
  isSignedIn = false,
  onBroadcastSos,
  onStatusChange,
}) => {
  const { t, m } = useI18n();
  const [sosReason, setSosReason] = useState<SosReason>('fuel');
  const [sosDetails, setSosDetails] = useState('');
  const [sosLoading, setSosLoading] = useState<boolean>(false);
  const [localStatus, setLocalStatus] = useState<string | null>(null);

  if (!isOpen) return null;

  const publishStatus = (msg: string | null) => {
    setLocalStatus(msg);
    if (onStatusChange) onStatusChange(msg);
  };

  const handleShareFallbackCoords = async (knownLat?: number, knownLng?: number) => {
    setSosLoading(true);
    try {
      const { lat, lng } =
        knownLat !== undefined && knownLng !== undefined
          ? { lat: knownLat, lng: knownLng }
          : await getNavigatorPosition();
      const latStr = lat.toFixed(6);
      const lngStr = lng.toFixed(6);
      const mapsUrl = `https://maps.google.com/?q=${latStr},${lngStr}`;
      const reasonText = m.sos.reasons[sosReason];
      const noteLine = sosDetails.trim() ? `\n${sosDetails.trim()}` : '';
      const msg = `SOS [${reasonText}]${noteLine}\nGPS: ${latStr}, ${lngStr}\n${mapsUrl}`;

      if (navigator.share) {
        try {
          await navigator.share({
            title: t.fieldTools.sosShareTitle,
            text: msg,
            url: mapsUrl,
          });
          publishStatus(`${t.fieldTools.sosSent} (${latStr}, ${lngStr})`);
          return;
        } catch {
          // Fallback to clipboard
        }
      }

      try {
        await navigator.clipboard.writeText(msg);
        publishStatus(`${t.fieldTools.sosCopied} (${latStr}, ${lngStr})`);
      } catch {
        publishStatus(`${latStr}, ${lngStr} (${mapsUrl})`);
      }
    } catch (err) {
      if (err instanceof Error && err.message === 'UNSUPPORTED') {
        publishStatus(t.fieldTools.gpsUnavailable);
      } else {
        publishStatus(t.fieldTools.sosDenied);
      }
    } finally {
      setSosLoading(false);
    }
  };

  const handleBroadcastClick = async (e: React.FormEvent) => {
    e.preventDefault();
    setSosLoading(true);
    publishStatus(t.fieldTools.searchingGps);
    try {
      const { lat, lng } = await getNavigatorPosition();
      if (onBroadcastSos && isSignedIn) {
        await onBroadcastSos({
          reason: sosReason,
          details: sosDetails.trim(),
          lat,
          lng,
        });
        publishStatus(`${m.sos.sentSuccessToast} (${lat.toFixed(5)}, ${lng.toFixed(5)})`);
        setSosDetails('');
        onClose();
      } else {
        await handleShareFallbackCoords(lat, lng);
        onClose();
      }
    } catch (err) {
      if (err instanceof Error && err.message === 'UNSUPPORTED') {
        publishStatus(t.fieldTools.gpsUnavailable);
      } else {
        publishStatus(t.fieldTools.sosDenied);
      }
    } finally {
      setSosLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm sm:items-center sm:p-4">
      <form
        onSubmit={handleBroadcastClick}
        className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-3xl sm:p-6 space-y-4"
      >
        <div className="flex items-start justify-between gap-3 border-b border-[#EEF2EC] pb-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#DC2626] text-white">
              <AlertTriangle className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h3 className="font-display text-base font-bold text-[#141E19]">
                {m.sos.modalTitle}
              </h3>
              <p className="text-xs text-[#5C6B63]">{m.sos.modalSubtitle}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={m.sos.cancelBtn}
            className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-xl text-[#47554E] hover:bg-[#F7F8F5]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-2">
          <p className="text-xs font-bold text-[#141E19]">{m.sos.reasonLabel}</p>
          <div className="grid grid-cols-1 gap-2">
            {SOS_REASONS.map((reasonKey) => (
              <label
                key={reasonKey}
                className={`flex cursor-pointer items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition-colors ${
                  sosReason === reasonKey
                    ? 'border-[#DC2626] bg-[#FEF2F2] text-[#991B1B]'
                    : 'border-[#DDE3DA] bg-[#F7F8F5] text-[#141E19] hover:bg-[#EEF2EC]'
                }`}
              >
                <input
                  type="radio"
                  name="sos-reason"
                  checked={sosReason === reasonKey}
                  onChange={() => setSosReason(reasonKey)}
                  className="accent-[#DC2626]"
                />
                <span>{m.sos.reasons[reasonKey]}</span>
              </label>
            ))}
          </div>
        </div>

        <div>
          <label htmlFor="sos-details" className="block text-xs font-semibold text-[#47554E]">
            {m.sos.detailsLabel}
          </label>
          <textarea
            id="sos-details"
            rows={2}
            value={sosDetails}
            onChange={(e) => setSosDetails(e.target.value)}
            placeholder={m.sos.detailsPlaceholder}
            className="mt-1 w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] p-3 text-sm text-[#141E19]"
          />
        </div>

        {localStatus && (
          <p className="rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 py-2 text-xs font-medium text-[#141E19]">
            {localStatus}
          </p>
        )}

        <p className="rounded-xl bg-[#FEF3C7] px-3 py-2 text-[11px] font-medium text-[#78350F]">
          {isSignedIn && onBroadcastSos ? m.sos.radiusNotice : m.sos.needSignInHint}
        </p>

        <div className="space-y-2 pt-1">
          <button
            type="submit"
            disabled={sosLoading}
            className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-[#DC2626] px-4 text-sm font-bold text-white hover:bg-[#B91C1C] disabled:opacity-60"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
            {sosLoading ? m.sos.sendingSos : m.sos.sendSosBtn}
          </button>

          <button
            type="button"
            disabled={sosLoading}
            onClick={() => handleShareFallbackCoords()}
            className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-4 text-xs font-semibold text-[#141E19] hover:bg-[#EEF2EC]"
          >
            <Share2 className="h-4 w-4" aria-hidden="true" />
            {m.sos.shareFallbackBtn}
          </button>
        </div>
      </form>
    </div>
  );
};

export const FieldToolsBar: React.FC<FieldToolsBarProps> = ({
  nightRedMode,
  onToggleNightRed,
  onOpenBreakDigest,
  onQuickPhotoCatch,
  breakDigestLabel,
  showCastTimer = true,
  isSignedIn = false,
  onBroadcastSos,
}) => {
  const { t, c, lang } = useI18n();
  const pc = getPhaseCText(lang);
  const [sosModalOpen, setSosModalOpen] = useState(false);
  const [sosStatus, setSosStatus] = useState<string | null>(null);
  const [photoBusy, setPhotoBusy] = useState(false);
  const quickCameraInputRef = useRef<HTMLInputElement | null>(null);

  const handleQuickFishPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !onQuickPhotoCatch) return;
    setPhotoBusy(true);
    try {
      const compressed = await compressImageFile(file, 760, 0.64, 110000);
      onQuickPhotoCatch(compressed);
    } finally {
      setPhotoBusy(false);
      e.target.value = '';
    }
  };

  return (
    <section className="rounded-2xl border border-[#DDE3DA] bg-white p-4 sm:p-5 space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-base font-bold text-[#141E19]">
            {t.fieldTools.title}
          </h2>
          <p className="text-xs text-[#5C6B63]">{t.fieldTools.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {onQuickPhotoCatch && (
            <>
              <input
                ref={quickCameraInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                onChange={handleQuickFishPhoto}
                className="sr-only"
              />
              <button
                type="button"
                disabled={photoBusy}
                onClick={() => quickCameraInputRef.current?.click()}
                title={pc.quickAiFishHint}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#134E3A] px-3.5 text-xs font-bold text-white shadow-xs transition-colors hover:bg-[#0F3F2F] disabled:opacity-60 whitespace-nowrap shrink-0"
              >
                <Camera className="h-4 w-4" aria-hidden="true" />
                {photoBusy ? '...' : pc.quickAiFishBtn}
              </button>
            </>
          )}

          {onOpenBreakDigest && (
            <button
              type="button"
              onClick={onOpenBreakDigest}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#134E3A]/35 bg-[#EEF2EC] px-3.5 text-xs font-semibold text-[#134E3A] transition-colors hover:bg-[#E1E9DF] whitespace-nowrap shrink-0"
            >
              <Coffee className="h-4 w-4" aria-hidden="true" />
              {breakDigestLabel || c.digest.openBtn}
            </button>
          )}

          <button
            type="button"
            onClick={onToggleNightRed}
            aria-pressed={nightRedMode}
            className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl border px-3.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              nightRedMode
                ? 'border-[#991B1B] bg-[#991B1B] text-white'
                : 'border-[#DDE3DA] bg-[#F7F8F5] text-[#141E19] hover:bg-[#EEF2EC]'
            }`}
          >
            <Eye className="h-4 w-4" aria-hidden="true" />
            {nightRedMode ? t.fieldTools.nightRedOn : t.fieldTools.nightRedOff}
          </button>

          <button
            type="button"
            onClick={() => setSosModalOpen(true)}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#DC2626] bg-[#DC2626] px-4 text-xs font-bold text-white shadow-sm transition-colors hover:bg-[#B91C1C] whitespace-nowrap shrink-0"
          >
            <AlertTriangle className="h-4 w-4" aria-hidden="true" />
            {t.fieldTools.sosBtn}
          </button>
        </div>
      </div>

      {sosStatus && (
        <div className="flex items-start gap-2 rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3.5 py-2.5 text-xs font-medium text-[#141E19]">
          <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#134E3A]" aria-hidden="true" />
          <span>{sosStatus}</span>
        </div>
      )}

      {showCastTimer && <CastTimerCard />}

      <SosEmergencyModal
        isOpen={sosModalOpen}
        onClose={() => setSosModalOpen(false)}
        isSignedIn={isSignedIn}
        onBroadcastSos={onBroadcastSos}
        onStatusChange={setSosStatus}
      />
    </section>
  );
};
