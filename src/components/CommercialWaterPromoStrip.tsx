import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Crown,
  MapPin,
  Megaphone,
  Waves,
  X,
} from 'lucide-react';
import { CommercialWater, LanguageCode } from '../types/fishing';

export function isWaterPromoActive(w: CommercialWater, nowMs: number = Date.now()): boolean {
  if (!w.isActive || !w.promoBannerActive) return false;
  if (w.promoBannerExpiresAtIso) {
    const exp = Date.parse(w.promoBannerExpiresAtIso);
    if (!Number.isNaN(exp) && exp <= nowMs) return false;
  }
  return true;
}

export function formatPromoExpiry(iso?: string, lang: LanguageCode = 'sr'): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString(lang === 'sr' ? 'sr-Latn-RS' : 'en-GB', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

/* ============================================================================
 * 1. Ultra-Slim Bottom Bar inside Mali Oglasi ("Odmor za dušu · Privredna jezera")
 *    Replaces the fixed bottom slot while on Mali oglasi so there is ZERO
 *    double-sticky overlap on Web/PWA or Android AAB.
 * ============================================================================ */
interface CommercialWaterBottomBarProps {
  waters: CommercialWater[];
  lang: LanguageCode;
  activeCountryCode?: string;
  isAdmin?: boolean;
  onOpenWaters: (waterId?: string) => void;
  onOpenAdmin?: () => void;
}

export const CommercialWaterBottomBar: React.FC<CommercialWaterBottomBarProps> = ({
  waters,
  lang,
  activeCountryCode,
  isAdmin = false,
  onOpenWaters,
  onOpenAdmin,
}) => {
  const isSr = lang === 'sr';
  const [minimized, setMinimized] = useState(false);
  const [slideIdx, setSlideIdx] = useState(0);

  const activeWaters = useMemo(() => {
    const allActive = waters.filter((w) => w.isActive);
    const code = (activeCountryCode || '').trim().toUpperCase();
    if (!code || code === 'ALL') return allActive;
    const matched = allActive.filter((w) => (w.countryCode || 'RS').toUpperCase() === code);
    return matched.length > 0 ? matched : allActive;
  }, [waters, activeCountryCode]);

  const promotedWaters = useMemo(() => {
    const allActive = waters.filter((w) => w.isActive);
    const allPromoted = allActive.filter((w) => isWaterPromoActive(w));
    const code = (activeCountryCode || '').trim().toUpperCase();
    if (!code || code === 'ALL') return allPromoted;
    const countryPromoted = allPromoted.filter((w) => (w.countryCode || 'RS').toUpperCase() === code);
    return countryPromoted.length > 0 ? countryPromoted : allPromoted;
  }, [waters, activeCountryCode]);

  // Rotate discreetly between promoted commercial waters every 8s when >= 2
  useEffect(() => {
    setSlideIdx(0);
  }, [promotedWaters.length, activeCountryCode]);

  useEffect(() => {
    if (minimized || promotedWaters.length <= 1) return;
    const timer = window.setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % promotedWaters.length);
    }, 8000);
    return () => window.clearInterval(timer);
  }, [minimized, promotedWaters.length]);

  const currentPromoted =
    promotedWaters.length > 0 ? promotedWaters[slideIdx % promotedWaters.length] : null;

  if (minimized) {
    return (
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-3 py-1.5 text-xs sm:px-6">
        <button
          type="button"
          onClick={() => onOpenWaters()}
          className="inline-flex min-h-[32px] items-center gap-2 text-left text-xs font-semibold text-[#134E3A] hover:underline truncate"
        >
          <Waves className="h-3.5 w-3.5 shrink-0 text-[#134E3A]" aria-hidden="true" />
          <span className="truncate">
            {isSr
              ? `Odmor za dušu · Privredna jezera (${activeWaters.length})`
              : `Soul Retreat · Commercial Waters (${activeWaters.length})`}
          </span>
        </button>
        <button
          type="button"
          onClick={() => setMinimized(false)}
          aria-label={isSr ? 'Prikaži traku privrednih voda' : 'Expand commercial waters bar'}
          className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#DDE3DA] bg-[#F7F8F5] text-[#134E3A] hover:bg-[#EEF2EC]"
        >
          <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-3 py-1.5 sm:px-6">
      {currentPromoted ? (
        <button
          type="button"
          onClick={() => onOpenWaters(currentPromoted.id)}
          className="group flex min-w-0 flex-1 items-center gap-2.5 rounded-xl px-1.5 py-0.5 text-left transition-colors hover:bg-[#F7F8F5]"
        >
          {currentPromoted.photoDataUrl ? (
            <img
              src={currentPromoted.photoDataUrl}
              alt={currentPromoted.name}
              referrerPolicy="no-referrer"
              className="h-10 w-12 shrink-0 rounded-lg border border-[#DDE3DA] object-cover bg-[#EEF2EC]"
            />
          ) : (
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#134E3A] text-[#FDE68A]">
              <Waves className="h-4 w-4" aria-hidden="true" />
            </div>
          )}
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 text-[11px] text-[#92400E] truncate">
              <Crown className="h-3 w-3 shrink-0 text-[#D97706]" aria-hidden="true" />
              <span className="font-semibold">
                {isSr ? 'Odmor za dušu' : 'Soul Retreat'}
              </span>
              <span aria-hidden="true" className="text-[#94A3B8]">
                ·
              </span>
              <span className="truncate font-medium text-[#47554E]">
                {currentPromoted.city}
              </span>
              {promotedWaters.length > 1 && (
                <span className="hidden sm:inline font-mono text-[10px] text-[#64748B] tabular-nums">
                  {(slideIdx % promotedWaters.length) + 1}/{promotedWaters.length}
                </span>
              )}
            </div>
            <p className="truncate text-xs sm:text-[13px] font-bold text-[#141E19] group-hover:text-[#134E3A]">
              {currentPromoted.name}
              {currentPromoted.promoBannerTagline ? (
                <span className="font-normal text-[#47554E]">
                  {' '}
                  — {currentPromoted.promoBannerTagline}
                </span>
              ) : (
                <span className="hidden md:inline font-normal text-[#47554E]">
                  {' '}
                  — {currentPromoted.fishSpecies}
                </span>
              )}
            </p>
          </div>
        </button>
      ) : (
        <button
          type="button"
          onClick={() => onOpenWaters()}
          className="group flex min-w-0 flex-1 items-center gap-2.5 rounded-xl px-1.5 py-0.5 text-left transition-colors hover:bg-[#F7F8F5]"
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#134E3A] text-[#FDE68A]">
            <Waves className="h-4 w-4" aria-hidden="true" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs sm:text-[13px] font-bold text-[#141E19] group-hover:text-[#134E3A]">
              {isSr ? 'Odmor za dušu · Privredna jezera' : 'Soul Retreat · Commercial Waters'}
              {activeWaters.length > 0 && (
                <span className="ml-1.5 font-mono text-[11px] font-semibold text-[#134E3A] tabular-nums">
                  ({activeWaters.length})
                </span>
              )}
            </p>
            <p className="truncate text-[11px] text-[#5C6B63]">
              {isSr
                ? 'Izaberi revir za vikend, proveri smeštaj i rezerviši poziciju'
                : 'Pick a weekend lake, check amenities & book your peg'}
            </p>
          </div>
        </button>
      )}

      <div className="flex shrink-0 items-center gap-1.5">
        {promotedWaters.length > 1 && (
          <div className="hidden md:flex items-center gap-0.5">
            <button
              type="button"
              aria-label={isSr ? 'Prethodni revir' : 'Previous water'}
              onClick={() =>
                setSlideIdx((prev) => (prev - 1 + promotedWaters.length) % promotedWaters.length)
              }
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#DDE3DA] bg-[#F7F8F5] text-[#47554E] hover:bg-[#EEF2EC]"
            >
              <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label={isSr ? 'Sledeći revir' : 'Next water'}
              onClick={() => setSlideIdx((prev) => (prev + 1) % promotedWaters.length)}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#DDE3DA] bg-[#F7F8F5] text-[#47554E] hover:bg-[#EEF2EC]"
            >
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        )}

        <button
          type="button"
          onClick={() => onOpenWaters()}
          className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#134E3A] px-3 text-xs font-semibold text-white hover:bg-[#0F3F2F] whitespace-nowrap shrink-0 transition-colors"
        >
          <span>{isSr ? 'Sve vode' : 'All waters'}</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>

        {isAdmin && onOpenAdmin && (
          <button
            type="button"
            onClick={onOpenAdmin}
            title={isSr ? 'Podesi promociju jezera u Admin panelu' : 'Manage water promo in Admin'}
            aria-label={isSr ? 'Admin promocija' : 'Admin promo'}
            className="hidden sm:inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#DDE3DA] bg-[#F7F8F5] text-[#134E3A] hover:bg-[#EEF2EC]"
          >
            <Megaphone className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        )}

        <button
          type="button"
          onClick={() => setMinimized(true)}
          aria-label={isSr ? 'Skloni traku' : 'Minimize strip'}
          className="inline-flex h-9 w-8 items-center justify-center rounded-lg border border-[#DDE3DA] bg-[#F7F8F5] text-[#5C6B63] hover:bg-[#EEF2EC]"
        >
          <ChevronDown className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
};

/* ============================================================================
 * 2. Calm In-Flow Footer Strip at the bottom of Mali Oglasi
 * ============================================================================ */
interface CommercialWaterClassifiedsFooterCardProps {
  waters: CommercialWater[];
  lang: LanguageCode;
  activeCountryCode?: string;
  onOpenWaters: (waterId?: string) => void;
}

export const CommercialWaterClassifiedsFooterCard: React.FC<
  CommercialWaterClassifiedsFooterCardProps
> = ({ waters, lang, activeCountryCode, onOpenWaters }) => {
  const isSr = lang === 'sr';
  const activeWaters = useMemo(() => {
    const allActive = waters.filter((w) => w.isActive);
    const code = (activeCountryCode || '').trim().toUpperCase();
    if (!code || code === 'ALL') return allActive;
    const matched = allActive.filter((w) => (w.countryCode || 'RS').toUpperCase() === code);
    return matched.length > 0 ? matched : allActive;
  }, [waters, activeCountryCode]);

  const featuredWaters = useMemo(() => {
    const promoted = activeWaters.filter((w) => isWaterPromoActive(w));
    if (promoted.length > 0) return promoted.slice(0, 3);
    return activeWaters.slice(0, 3);
  }, [activeWaters]);

  return (
    <section
      aria-label={isSr ? 'Odmor za dušu — Privredna jezera' : 'Soul Retreat — Commercial Waters'}
      className="rounded-2xl border border-[#DDE3DA] bg-[#F7F8F5] p-4 sm:p-5 space-y-3"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3 min-w-0">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#134E3A] text-[#FDE68A]">
            <Waves className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-[#134E3A]">
              {isSr ? 'Odmor za dušu' : 'Soul Retreat'}
              <span aria-hidden="true" className="mx-1.5 text-[#94A3B8]">
                ·
              </span>
              <span className="tabular-nums">
                {isSr
                  ? `${activeWaters.length} aktivnih privrednih jezera`
                  : `${activeWaters.length} active commercial waters`}
              </span>
            </p>
            <h3 className="mt-0.5 font-display text-sm sm:text-base font-bold text-[#141E19]">
              {isSr
                ? 'Tražiš mirnu vodu i sigurnu poziciju za vikend?'
                : 'Looking for a quiet lake and a booked peg this weekend?'}
            </h3>
            <p className="text-xs text-[#5C6B63]">
              {isSr
                ? 'Pregledaj sva privredna jezera, smeštaj, čamce, ocene ribolovaca i rezerviši poziciju u par klikova.'
                : 'Browse all commercial lakes, cabins, boats, angler reviews, and book a peg in a few clicks.'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onOpenWaters()}
          className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#134E3A] px-4 text-xs font-semibold text-white hover:bg-[#0F3F2F] whitespace-nowrap"
        >
          <span>{isSr ? 'Pogledaj sva jezera' : 'Explore all waters'}</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>

      {featuredWaters.length > 0 && (
        <div className="grid grid-cols-1 gap-2.5 border-t border-[#DDE3DA] pt-3 sm:grid-cols-3">
          {featuredWaters.map((w) => {
            const isPromoted = isWaterPromoActive(w);
            return (
              <button
                key={w.id}
                type="button"
                onClick={() => onOpenWaters(w.id)}
                className="group flex items-center gap-2.5 rounded-xl border border-[#DDE3DA] bg-white p-2.5 text-left transition-colors hover:border-[#134E3A]/45"
              >
                {w.photoDataUrl ? (
                  <img
                    src={w.photoDataUrl}
                    alt={w.name}
                    referrerPolicy="no-referrer"
                    className="h-11 w-14 shrink-0 rounded-lg object-cover bg-[#EEF2EC]"
                  />
                ) : (
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#EEF2EC] text-[#134E3A]">
                    <Waves className="h-4 w-4" aria-hidden="true" />
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1">
                    {isPromoted && (
                      <Crown className="h-3 w-3 shrink-0 text-[#D97706]" aria-hidden="true" />
                    )}
                    <p className="truncate text-xs font-bold text-[#141E19] group-hover:text-[#134E3A]">
                      {w.name}
                    </p>
                  </div>
                  <p className="flex items-center gap-1 truncate text-[11px] text-[#5C6B63]">
                    <MapPin className="h-3 w-3 shrink-0 text-[#134E3A]" aria-hidden="true" />
                    <span className="truncate">{w.city}</span>
                  </p>
                  {w.promoBannerTagline ? (
                    <p className="truncate text-[11px] text-[#92400E]">{w.promoBannerTagline}</p>
                  ) : w.fishSpecies ? (
                    <p className="truncate text-[11px] text-[#5C6B63]">{w.fishSpecies}</p>
                  ) : null}
                </div>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
};

/* ============================================================================
 * 3. Host Promo Request Modal ("Promoviši u Malim oglasima · Odmor za dušu")
 * ============================================================================ */
interface WaterPromoRequestModalProps {
  water: CommercialWater | null;
  lang: LanguageCode;
  isAdmin: boolean;
  onClose: () => void;
  onRequestPromo: (
    water: CommercialWater,
    payload: { tagline: string; durationDays: number }
  ) => Promise<void>;
  onAdminSetPromo?: (
    waterId: string,
    opts: { active: boolean; durationDays?: number; tagline?: string }
  ) => Promise<void>;
}

const PROMO_DURATIONS = [7, 30, 60, 90] as const;

export const WaterPromoRequestModal: React.FC<WaterPromoRequestModalProps> = ({
  water,
  lang,
  isAdmin,
  onClose,
  onRequestPromo,
  onAdminSetPromo,
}) => {
  const isSr = lang === 'sr';
  const [tagline, setTagline] = useState('');
  const [durationDays, setDurationDays] = useState<number>(30);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [doneMsg, setDoneMsg] = useState<string | null>(null);

  useEffect(() => {
    if (water) {
      setTagline(water.promoBannerTagline || '');
      setDurationDays(water.promoBannerDurationDays || 30);
      setError(null);
      setDoneMsg(null);
    }
  }, [water]);

  if (!water) return null;

  const activeNow = isWaterPromoActive(water);
  const expiryText = formatPromoExpiry(water.promoBannerExpiresAtIso, lang);
  const clicks = water.promoBannerClicks || 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      if (isAdmin && onAdminSetPromo) {
        await onAdminSetPromo(water.id, {
          active: true,
          durationDays,
          tagline: tagline.trim().slice(0, 100),
        });
        setDoneMsg(
          isSr
            ? `Promocija je aktivirana na ${durationDays} dana (Web + Android AAB).`
            : `Promotion activated for ${durationDays} days (Web + Android AAB).`
        );
      } else {
        await onRequestPromo(water, {
          tagline: tagline.trim().slice(0, 100),
          durationDays,
        });
        setDoneMsg(
          isSr
            ? 'Zahtev za promociju u Malim oglasima je poslat. Admin će ga pregledati i aktivirati.'
            : 'Promotion request sent. An admin will review and activate it shortly.'
        );
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : isSr
            ? 'Greška pri slanju zahteva.'
            : 'Failed to submit request.'
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-[#DDE3DA] bg-white p-5 shadow-xl space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold text-[#92400E]">
              {isSr ? 'Odmor za dušu · Mali oglasi (Web + Android AAB)' : 'Soul Retreat · Classifieds Promo'}
            </p>
            <h3 className="mt-0.5 font-display text-base font-bold text-[#141E19]">
              {water.name}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={isSr ? 'Zatvori' : 'Close'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#DDE3DA] text-[#47554E] hover:bg-[#F7F8F5]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Live promo status */}
        <div className="rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3.5 py-2.5 text-xs space-y-1">
          <div className="flex items-center justify-between gap-2">
            <span className="font-semibold text-[#47554E]">
              {isSr ? 'Trenutni status:' : 'Current status:'}
            </span>
            <span
              className={`font-bold ${
                activeNow
                  ? 'text-[#134E3A]'
                  : water.promoBannerRequested
                    ? 'text-[#B45309]'
                    : 'text-[#5C6B63]'
              }`}
            >
              {activeNow
                ? isSr
                  ? `Aktivno${expiryText ? ` do ${expiryText}` : ''}`
                  : `Active${expiryText ? ` until ${expiryText}` : ''}`
                : water.promoBannerRequested
                  ? isSr
                    ? 'Zahtev na čekanju'
                    : 'Request pending'
                  : isSr
                    ? 'Nije aktivno'
                    : 'Not active'}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-[#5C6B63]">
              {isSr ? 'Ukupno klikova iz Malih oglasa:' : 'Total clicks from Classifieds:'}
            </span>
            <span className="font-mono font-bold text-[#141E19] tabular-nums">{clicks}</span>
          </div>
        </div>

        <p className="text-xs leading-relaxed text-[#47554E]">
          {isSr
            ? 'Istaknuta komercijalna voda se diskretno pojavljuje u donjoj traci „Odmor za dušu“ u Malim oglasima (jedan klik vodi direktno na ovaj revir) i automatski izlazi na vrh liste Privrednih jezera — i na sajtu i u Android aplikaciji.'
            : 'Promoted waters appear discreetly in the Classifieds bottom bar (one click opens this exact lake) and rise to the top of Commercial Waters on both Web and Android app.'}
        </p>

        {doneMsg ? (
          <div className="space-y-3">
            <div className="flex items-start gap-2 rounded-xl border border-[#16A34A]/30 bg-[#ECFDF5] p-3 text-xs font-medium text-[#166534]">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{doneMsg}</span>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex min-h-[42px] w-full items-center justify-center rounded-xl bg-[#134E3A] px-4 text-xs font-semibold text-white hover:bg-[#0F3F2F]"
            >
              {isSr ? 'Zatvori' : 'Close'}
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-[#36443D]">
                {isSr ? 'Kratak promo slogan (opciono, do 90 karaktera)' : 'Short promo tagline (optional, max 90 chars)'}
              </label>
              <input
                type="text"
                maxLength={90}
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
                placeholder={
                  isSr
                    ? 'npr. Vikend pozicije · Smeštaj, čamac i restoran pored vode'
                    : 'e.g. Weekend pegs · Cabins, boat & restaurant by the water'
                }
                className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-xs text-[#141E19]"
              />
            </div>

            <div>
              <span className="block text-xs font-semibold text-[#36443D]">
                {isSr ? 'Željeno trajanje promocije' : 'Promotion duration'}
              </span>
              <div className="mt-1.5 grid grid-cols-4 gap-1.5">
                {PROMO_DURATIONS.map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setDurationDays(d)}
                    className={`min-h-[38px] rounded-xl border text-xs font-semibold tabular-nums transition-colors ${
                      durationDays === d
                        ? 'border-[#134E3A] bg-[#134E3A] text-white'
                        : 'border-[#DDE3DA] bg-[#F7F8F5] text-[#36443D] hover:bg-[#EEF2EC]'
                    }`}
                  >
                    {d} {isSr ? 'dana' : 'd'}
                  </button>
                ))}
              </div>
            </div>

            {error && (
              <p className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-xs font-medium text-[#991B1B]">
                {error}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="submit"
                disabled={busy}
                className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#134E3A] px-4 text-xs font-semibold text-white hover:bg-[#0F3F2F] disabled:opacity-60"
              >
                <Megaphone className="h-3.5 w-3.5" aria-hidden="true" />
                {busy
                  ? '...'
                  : isAdmin
                    ? isSr
                      ? `Aktiviraj (${durationDays} dana)`
                      : `Activate (${durationDays}d)`
                    : isSr
                      ? 'Pošalji zahtev za promociju'
                      : 'Request promotion'}
              </button>

              {isAdmin && activeNow && onAdminSetPromo && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={async () => {
                    setBusy(true);
                    setError(null);
                    try {
                      await onAdminSetPromo(water.id, { active: false });
                      setDoneMsg(isSr ? 'Promocija je ugašena.' : 'Promotion paused.');
                    } catch (err) {
                      setError(err instanceof Error ? err.message : 'Error');
                    } finally {
                      setBusy(false);
                    }
                  }}
                  className="inline-flex min-h-[42px] items-center justify-center rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-3.5 text-xs font-semibold text-[#991B1B] hover:bg-[#FEE2E2]"
                >
                  {isSr ? 'Ugasi' : 'Turn off'}
                </button>
              )}
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
