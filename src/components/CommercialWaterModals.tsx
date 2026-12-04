import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Flag,
  Lock,
  MessageSquare,
  Phone,
  Send,
  ShieldCheck,
  Star,
  Trash2,
  Users,
  X,
  XCircle,
} from 'lucide-react';
import {
  CommercialWater,
  CommercialWaterPrivateFeedback,
  CommercialWaterReportReason,
  CommercialWaterReservation,
  CommercialWaterReservationDuration,
  CommercialWaterReservationExtra,
  CommercialWaterReservationStatus,
  CommercialWaterReview,
  LanguageCode,
} from '../types/fishing';

const DURATION_OPTIONS: Array<{ value: CommercialWaterReservationDuration; sr: string; en: string }> = [
  { value: 'dnevno', sr: 'Dnevno pecanje', en: 'Day ticket' },
  { value: '24h', sr: '24h (dan + noć)', en: '24h session' },
  { value: '48h', sr: '48h (vikend)', en: '48h session' },
  { value: '72h', sr: '72h (3 dana)', en: '72h session' },
  { value: 'vise_dana', sr: 'Više dana (kamp)', en: 'Multi-day camp' },
];

const EXTRA_OPTIONS: Array<{ value: CommercialWaterReservationExtra; sr: string; en: string }> = [
  { value: 'smestaj', sr: 'Smeštaj / bungalov', en: 'Cabin / room' },
  { value: 'camac', sr: 'Čamac', en: 'Boat rental' },
  { value: 'oprema', sr: 'Iznajmljivanje opreme', en: 'Tackle rental' },
  { value: 'mamci', sr: 'Mamci i prihrana', en: 'Bait & groundbait' },
  { value: 'hrana', sr: 'Hrana / restoran', en: 'Food / restaurant' },
];

function getTomorrowIso(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().slice(0, 10);
}

export function formatDurationLabel(d: CommercialWaterReservationDuration, lang: LanguageCode): string {
  const found = DURATION_OPTIONS.find((x) => x.value === d);
  return found ? (lang === 'sr' ? found.sr : found.en) : d;
}

export function formatExtraLabel(e: CommercialWaterReservationExtra, lang: LanguageCode): string {
  const found = EXTRA_OPTIONS.find((x) => x.value === e);
  return found ? (lang === 'sr' ? found.sr : found.en) : e;
}

/* ============================================================================
 * 1. Online Peg Reservation Modal (Mandatory Phone — Private to Host & Angler)
 * ============================================================================ */
interface WaterReservationModalProps {
  water: CommercialWater | null;
  lang: LanguageCode;
  isSignedIn: boolean;
  onSignIn: () => void;
  onClose: () => void;
  onSubmit: (
    water: CommercialWater,
    input: {
      anglerName: string;
      anglerPhone: string;
      arrivalDate: string;
      duration: CommercialWaterReservationDuration;
      anglersCount: number;
      preferredPeg?: string;
      requestedExtras?: CommercialWaterReservationExtra[];
      note?: string;
      legalAccepted: boolean;
    }
  ) => Promise<void>;
}

export const WaterReservationModal: React.FC<WaterReservationModalProps> = ({
  water,
  lang,
  isSignedIn,
  onSignIn,
  onClose,
  onSubmit,
}) => {
  const isSr = lang === 'sr';
  const [anglerName, setAnglerName] = useState('');
  const [anglerPhone, setAnglerPhone] = useState('');
  const [arrivalDate, setArrivalDate] = useState(getTomorrowIso);
  const [duration, setDuration] = useState<CommercialWaterReservationDuration>('dnevno');
  const [anglersCount, setAnglersCount] = useState('1');
  const [preferredPeg, setPreferredPeg] = useState('');
  const [requestedExtras, setRequestedExtras] = useState<CommercialWaterReservationExtra[]>([]);
  const [note, setNote] = useState('');
  const [legalAccepted, setLegalAccepted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (water) {
      setError(null);
      setSuccess(false);
      setLegalAccepted(false);
      setRequestedExtras([]);
      setPreferredPeg('');
      setNote('');
      setArrivalDate(getTomorrowIso());
    }
  }, [water?.id]);

  if (!water) return null;

  const toggleExtra = (extra: CommercialWaterReservationExtra) => {
    setRequestedExtras((prev) =>
      prev.includes(extra) ? prev.filter((x) => x !== extra) : [...prev, extra]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!isSignedIn) {
      onSignIn();
      return;
    }
    if (anglerPhone.trim().length < 5) {
      setError(
        isSr
          ? 'Unesi ispravan broj telefona kako bi domaćin jezera mogao da te pozove.'
          : 'Please enter a valid phone number so the host can call you back.'
      );
      return;
    }
    if (!legalAccepted) {
      setError(
        isSr
          ? 'Moraš da štikliraš prihvatanje uslova pre slanja zahteva za rezervaciju.'
          : 'You must accept the terms before submitting a reservation request.'
      );
      return;
    }

    setBusy(true);
    try {
      await onSubmit(water, {
        anglerName: anglerName.trim() || (isSr ? 'Ribolovac' : 'Angler'),
        anglerPhone: anglerPhone.trim(),
        arrivalDate,
        duration,
        anglersCount: Math.max(1, Math.min(20, Number(anglersCount) || 1)),
        preferredPeg: preferredPeg.trim() || undefined,
        requestedExtras,
        note: note.trim() || undefined,
        legalAccepted: true,
      });
      setSuccess(true);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : isSr
            ? 'Greška pri slanju zahteva za rezervaciju.'
            : 'Failed to submit reservation request.'
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-xs sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-t-3xl bg-white p-5 sm:rounded-3xl sm:p-6 shadow-2xl space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-[#DDE3DA] pb-3">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#134E3A]">
              <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
              {isSr ? 'Zahtev za rezervaciju pozicije' : 'Peg Reservation Request'}
            </p>
            <h2 className="mt-0.5 font-display text-lg font-bold text-[#141E19]">{water.name}</h2>
            <p className="text-xs text-[#5C6B63]">
              {water.city} · {isSr ? 'Domaćin' : 'Host'}: {water.authorName}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={isSr ? 'Zatvori' : 'Close'}
            className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl text-[#5C6B63] hover:bg-[#F7F8F5]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {success ? (
          <div className="rounded-2xl border border-[#86EFAC] bg-[#ECFDF5] p-5 text-center space-y-3">
            <CheckCircle2 className="mx-auto h-10 w-10 text-[#15803D]" aria-hidden="true" />
            <h3 className="font-display text-base font-bold text-[#14532D]">
              {isSr ? 'Zahtev je poslat domaćinu vode!' : 'Request sent to the lake host!'}
            </h3>
            <p className="text-xs leading-relaxed text-[#166534]">
              {isSr
                ? 'Tvoj broj telefona i detalji rezervacije prosleđeni su isključivo podnosiocu oglasa. Domaćin će te pozvati ili potvrditi termin kroz aplikaciju.'
                : 'Your phone number and booking details were shared privately with the listing owner only. The host will call or confirm your spot shortly.'}
            </p>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex min-h-[42px] items-center justify-center rounded-xl bg-[#134E3A] px-5 text-xs font-semibold text-white hover:bg-[#0F3F2F]"
            >
              {isSr ? 'U redu' : 'Done'}
            </button>
          </div>
        ) : !isSignedIn ? (
          <div className="rounded-2xl border border-[#DDE3DA] bg-[#F7F8F5] p-5 text-center space-y-3">
            <Lock className="mx-auto h-8 w-8 text-[#134E3A]" aria-hidden="true" />
            <p className="text-sm font-semibold text-[#141E19]">
              {isSr
                ? 'Prijavi se na svoj nalog da bi poslao zahtev za rezervaciju.'
                : 'Sign in to submit a peg reservation request.'}
            </p>
            <button
              type="button"
              onClick={onSignIn}
              className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#134E3A] px-5 text-xs font-semibold text-white hover:bg-[#0F3F2F]"
            >
              {isSr ? 'Prijavi se' : 'Sign in'}
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div className="rounded-xl border border-[#BAE6FD] bg-[#F0F9FF] px-3.5 py-2.5 text-xs text-[#0C4A6E] flex items-start gap-2">
              <Lock className="h-4 w-4 shrink-0 mt-0.5 text-[#0284C7]" aria-hidden="true" />
              <span>
                {isSr
                  ? 'Privatnost: Tvoj broj telefona i poruka vidljivi su isključivo podnosiocu oglasa (domaćinu jezera) kako bi te pozvao i potvrdio poziciju.'
                  : 'Privacy: Your phone number and booking details are visible exclusively to the lake host so they can call and confirm your peg.'}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="wres-name" className="block text-xs font-semibold text-[#47554E]">
                  {isSr ? 'Ime i prezime ribolovca *' : 'Angler name *'}
                </label>
                <input
                  id="wres-name"
                  type="text"
                  required
                  maxLength={80}
                  value={anglerName}
                  onChange={(e) => setAnglerName(e.target.value)}
                  placeholder={isSr ? 'npr. Marko Petrović' : 'e.g. John Smith'}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-sm text-[#141E19]"
                />
              </div>

              <div>
                <label htmlFor="wres-phone" className="block text-xs font-semibold text-[#141E19]">
                  {isSr ? 'Broj telefona (obavezno za poziv) *' : 'Phone number (required for callback) *'}
                </label>
                <input
                  id="wres-phone"
                  type="tel"
                  required
                  minLength={5}
                  maxLength={40}
                  value={anglerPhone}
                  onChange={(e) => setAnglerPhone(e.target.value)}
                  placeholder={isSr ? 'npr. +381 64 123 4567' : 'e.g. +381 64 123 4567'}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-[#134E3A]/50 bg-white px-3 text-sm tabular-nums text-[#141E19] focus:border-[#134E3A] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label htmlFor="wres-date" className="block text-xs font-semibold text-[#47554E]">
                  {isSr ? 'Datum dolaska *' : 'Arrival date *'}
                </label>
                <input
                  id="wres-date"
                  type="date"
                  required
                  value={arrivalDate}
                  onChange={(e) => setArrivalDate(e.target.value)}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-sm text-[#141E19]"
                />
              </div>

              <div>
                <label htmlFor="wres-dur" className="block text-xs font-semibold text-[#47554E]">
                  {isSr ? 'Trajanje *' : 'Duration *'}
                </label>
                <select
                  id="wres-dur"
                  value={duration}
                  onChange={(e) => setDuration(e.target.value as CommercialWaterReservationDuration)}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-sm text-[#141E19]"
                >
                  {DURATION_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {isSr ? opt.sr : opt.en}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="wres-cnt" className="block text-xs font-semibold text-[#47554E]">
                  {isSr ? 'Broj ribolovaca *' : 'Anglers *'}
                </label>
                <input
                  id="wres-cnt"
                  type="number"
                  min={1}
                  max={20}
                  required
                  value={anglersCount}
                  onChange={(e) => setAnglersCount(e.target.value)}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-sm tabular-nums text-[#141E19]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="wres-peg" className="block text-xs font-semibold text-[#47554E]">
                {isSr ? 'Željena pozicija (opciono)' : 'Preferred peg / spot (optional)'}
              </label>
              <input
                id="wres-peg"
                type="text"
                maxLength={40}
                value={preferredPeg}
                onChange={(e) => setPreferredPeg(e.target.value)}
                placeholder={isSr ? 'npr. Pozicija 7 ili 8, u hladu' : 'e.g. Peg 7 or 8'}
                className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-sm text-[#141E19]"
              />
            </div>

            <div>
              <span className="block text-xs font-semibold text-[#47554E] mb-1.5">
                {isSr ? 'Dodatno potrebno na vodi (opciono):' : 'Optional add-ons needed:'}
              </span>
              <div className="flex flex-wrap gap-1.5">
                {EXTRA_OPTIONS.map((opt) => {
                  const active = requestedExtras.includes(opt.value);
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      aria-pressed={active}
                      onClick={() => toggleExtra(opt.value)}
                      className={`inline-flex min-h-[34px] items-center gap-1 rounded-lg border px-2.5 text-xs font-semibold transition-colors ${
                        active
                          ? 'border-[#134E3A] bg-[#134E3A] text-white'
                          : 'border-[#DDE3DA] bg-[#F7F8F5] text-[#36443D] hover:border-[#134E3A]'
                      }`}
                    >
                      {active && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                      {isSr ? opt.sr : opt.en}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label htmlFor="wres-note" className="block text-xs font-semibold text-[#47554E]">
                {isSr ? 'Napomena domaćinu (opciono)' : 'Note to host (optional)'}
              </label>
              <textarea
                id="wres-note"
                rows={2}
                maxLength={400}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder={
                  isSr
                    ? 'npr. Stižemo oko 06:30, potreban nam je čamac za razvlačenje...'
                    : 'e.g. Arriving around 06:30...'
                }
                className="mt-1 w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 py-2 text-xs text-[#141E19]"
              />
            </div>

            {/* Mandatory Legal Protection Checkbox */}
            <label className="flex items-start gap-2.5 rounded-xl border border-[#F59E0B]/40 bg-[#FFFBEB] p-3 text-xs text-[#78350F] cursor-pointer">
              <input
                type="checkbox"
                checked={legalAccepted}
                onChange={(e) => setLegalAccepted(e.target.checked)}
                className="mt-0.5 h-4 w-4 shrink-0 accent-[#134E3A]"
              />
              <span className="leading-relaxed">
                <strong>{isSr ? 'Prihvatam sve uslove:' : 'I accept all terms:'}</strong>{' '}
                {isSr
                  ? 'Razumem da EuroFishHub služi isključivo za slanje upita, ne učestvuje u naplati niti garantuje slobodna mesta, i da se rezervacija smatra potvrđenom tek kada me domaćin vode pozove ili potvrdi. Saglasan sam da moj broj telefona bude vidljiv isključivo podnosiocu oglasa.'
                  : 'I understand EuroFishHub only forwards booking requests, does not process payments or guarantee availability, and the booking is confirmed only directly with the lake host. I consent to sharing my phone number solely with the listing owner.'}
              </span>
            </label>

            {error && (
              <div className="rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] px-3.5 py-2.5 text-xs font-semibold text-[#991B1B]">
                {error}
              </div>
            )}

            <div className="flex justify-end gap-2 pt-2 border-t border-[#DDE3DA]">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[44px] rounded-xl border border-[#DDE3DA] bg-white px-4 text-xs font-semibold text-[#47554E]"
              >
                {isSr ? 'Otkaži' : 'Cancel'}
              </button>
              <button
                type="submit"
                disabled={busy || !legalAccepted || anglerPhone.trim().length < 5}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#134E3A] px-5 text-xs font-semibold text-white hover:bg-[#0F3F2F] disabled:opacity-50"
              >
                <Send className="h-3.5 w-3.5" aria-hidden="true" />
                {busy
                  ? isSr
                    ? 'Šaljem zahtev...'
                    : 'Sending...'
                  : isSr
                    ? 'Pošalji zahtev domaćinu'
                    : 'Send booking request'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

/* ============================================================================
 * 2. Public Reviews & Private Host-Only Feedback Modal (Option B)
 * ============================================================================ */
interface WaterReviewsAndFeedbackModalProps {
  water: CommercialWater | null;
  initialTab?: 'public' | 'private';
  lang: LanguageCode;
  currentUserId?: string;
  isSignedIn: boolean;
  isAdmin: boolean;
  reviews: CommercialWaterReview[];
  mySentFeedbackForWater: CommercialWaterPrivateFeedback[];
  onSignIn: () => void;
  onClose: () => void;
  onSaveReview: (
    water: CommercialWater,
    input: { rating: number; comment: string; legalAccepted: boolean }
  ) => Promise<void>;
  onDeleteReview: (waterId: string, reviewId: string) => Promise<void>;
  onSendPrivateFeedback: (
    water: CommercialWater,
    input: { message: string; rating?: number; senderPhone?: string; legalAccepted: boolean }
  ) => Promise<void>;
}

export const WaterReviewsAndFeedbackModal: React.FC<WaterReviewsAndFeedbackModalProps> = ({
  water,
  initialTab = 'public',
  lang,
  currentUserId,
  isSignedIn,
  isAdmin,
  reviews,
  mySentFeedbackForWater,
  onSignIn,
  onClose,
  onSaveReview,
  onDeleteReview,
  onSendPrivateFeedback,
}) => {
  const isSr = lang === 'sr';
  const [activeTab, setActiveTab] = useState<'public' | 'private'>(initialTab);
  // Public review form state
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewLegalAccepted, setReviewLegalAccepted] = useState(false);
  const [reviewBusy, setReviewBusy] = useState(false);
  const [reviewError, setReviewError] = useState<string | null>(null);
  const [reviewSaved, setReviewSaved] = useState(false);

  // Private host-only feedback state
  const [privateRating, setPrivateRating] = useState<number>(5);
  const [privateMsg, setPrivateMsg] = useState('');
  const [privatePhone, setPrivatePhone] = useState('');
  const [privateLegalAccepted, setPrivateLegalAccepted] = useState(false);
  const [privateBusy, setPrivateBusy] = useState(false);
  const [privateError, setPrivateError] = useState<string | null>(null);
  const [privateSent, setPrivateSent] = useState(false);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab, water?.id]);

  useEffect(() => {
    if (!water) return;
    const mine = currentUserId ? reviews.find((r) => r.authorId === currentUserId) : undefined;
    setRating(mine ? mine.rating : 5);
    setComment(mine ? mine.comment : '');
    setReviewLegalAccepted(false);
    setReviewError(null);
    setReviewSaved(false);
    setPrivateMsg('');
    setPrivatePhone('');
    setPrivateLegalAccepted(false);
    setPrivateError(null);
    setPrivateSent(false);
  }, [water?.id, currentUserId, reviews.length]);

  if (!water) return null;

  const avgRating =
    reviews.length > 0
      ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
      : null;

  const handlePublicSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setReviewError(null);
    setReviewSaved(false);
    if (!isSignedIn) {
      onSignIn();
      return;
    }
    if (!reviewLegalAccepted) {
      setReviewError(
        isSr ? 'Moraš potvrditi izjavu o istinitosti utiska.' : 'Please accept the review terms.'
      );
      return;
    }
    setReviewBusy(true);
    try {
      await onSaveReview(water, { rating, comment, legalAccepted: true });
      setReviewSaved(true);
    } catch (err) {
      setReviewError(err instanceof Error ? err.message : 'Greška pri čuvanju utiska.');
    } finally {
      setReviewBusy(false);
    }
  };

  const handlePrivateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPrivateError(null);
    setPrivateSent(false);
    if (!isSignedIn) {
      onSignIn();
      return;
    }
    if (!privateLegalAccepted) {
      setPrivateError(
        isSr
          ? 'Moraš potvrditi prihvatanje uslova pre slanja privatne poruke.'
          : 'Please accept the terms before sending private feedback.'
      );
      return;
    }
    setPrivateBusy(true);
    try {
      await onSendPrivateFeedback(water, {
        message: privateMsg,
        rating: privateRating,
        senderPhone: privatePhone.trim() || undefined,
        legalAccepted: true,
      });
      setPrivateMsg('');
      setPrivatePhone('');
      setPrivateLegalAccepted(false);
      setPrivateSent(true);
    } catch (err) {
      setPrivateError(err instanceof Error ? err.message : 'Greška pri slanju privatne poruke.');
    } finally {
      setPrivateBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-xs sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-t-3xl bg-white p-5 sm:rounded-3xl sm:p-6 shadow-2xl space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-[#DDE3DA] pb-3">
          <div>
            <h2 className="font-display text-lg font-bold text-[#141E19]">{water.name}</h2>
            <p className="text-xs text-[#5C6B63]">
              {avgRating
                ? `★ ${avgRating} / 5 (${reviews.length} ${isSr ? 'javnih utisaka' : 'public reviews'})`
                : isSr
                  ? 'Još nema javnih ocena'
                  : 'No public reviews yet'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={isSr ? 'Zatvori' : 'Close'}
            className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl text-[#5C6B63] hover:bg-[#F7F8F5]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Mode Switcher: Public Reviews vs Private Host Feedback */}
        <div className="grid grid-cols-2 gap-2 rounded-xl bg-[#F7F8F5] p-1 border border-[#DDE3DA]">
          <button
            type="button"
            onClick={() => setActiveTab('public')}
            className={`min-h-[40px] rounded-lg px-3 py-1.5 text-xs font-bold transition-colors flex items-center justify-center gap-1.5 ${
              activeTab === 'public'
                ? 'bg-[#134E3A] text-white'
                : 'text-[#47554E] hover:text-[#141E19]'
            }`}
          >
            <Star className="h-3.5 w-3.5" aria-hidden="true" />
            {isSr ? `Javni utisci (${reviews.length})` : `Public Reviews (${reviews.length})`}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('private')}
            className={`min-h-[40px] rounded-lg px-3 py-1.5 text-xs font-bold transition-colors flex items-center justify-center gap-1.5 ${
              activeTab === 'private'
                ? 'bg-[#0369A1] text-white'
                : 'text-[#47554E] hover:text-[#141E19]'
            }`}
          >
            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            {isSr ? 'Privatno domaćinu' : 'Private to Host'}
          </button>
        </div>

        {activeTab === 'public' ? (
          <div className="space-y-4">
            {/* Leave / Update Public Review */}
            {isSignedIn ? (
              <form
                onSubmit={handlePublicSubmit}
                className="rounded-2xl border border-[#DDE3DA] bg-[#F7F8F5] p-4 space-y-3"
              >
                <p className="text-xs font-bold text-[#141E19]">
                  {isSr ? 'Oceni jezero i ostavi javni utisak' : 'Rate this water & leave a public review'}
                </p>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((starVal) => (
                    <button
                      key={starVal}
                      type="button"
                      onClick={() => setRating(starVal)}
                      aria-label={`${starVal} / 5`}
                      className="p-1 transition-transform hover:scale-110"
                    >
                      <Star
                        className={`h-6 w-6 ${
                          starVal <= rating
                            ? 'fill-[#F59E0B] text-[#D97706]'
                            : 'text-[#CBD5E1]'
                        }`}
                      />
                    </button>
                  ))}
                  <span className="ml-2 text-xs font-bold text-[#47554E] tabular-nums">
                    {rating} / 5
                  </span>
                </div>

                <textarea
                  rows={2}
                  required
                  minLength={3}
                  maxLength={500}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder={
                    isSr
                      ? 'Kako si prošao na pecanju? Kakve su pozicije, riba i atmosfera...'
                      : 'Share your fishing experience, pegs, and fish activity...'
                  }
                  className="w-full rounded-xl border border-[#DDE3DA] bg-white px-3 py-2 text-xs text-[#141E19]"
                />

                <label className="flex items-start gap-2 text-[11px] text-[#47554E] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={reviewLegalAccepted}
                    onChange={(e) => setReviewLegalAccepted(e.target.checked)}
                    className="mt-0.5 h-4 w-4 shrink-0 accent-[#134E3A]"
                  />
                  <span>
                    {isSr
                      ? 'Prihvatam uslove: potvrđujem da je utisak zasnovan na ličnom iskustvu, bez uvreda, i snosim punu odgovornost za napisani sadržaj (platforma ne odgovara za komentare korisnika).'
                      : 'I accept the terms: this review reflects my own experience and I take full responsibility for its content.'}
                  </span>
                </label>

                {reviewError && (
                  <p className="text-xs font-semibold text-[#991B1B]">{reviewError}</p>
                )}
                {reviewSaved && (
                  <p className="text-xs font-semibold text-[#15803D]">
                    {isSr ? 'Tvoj javni utisak je sačuvan!' : 'Your public review has been saved!'}
                  </p>
                )}

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={reviewBusy || !reviewLegalAccepted || comment.trim().length < 3}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#134E3A] px-4 text-xs font-semibold text-white hover:bg-[#0F3F2F] disabled:opacity-50"
                  >
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    {reviewBusy
                      ? isSr
                        ? 'Čuvam...'
                        : 'Saving...'
                      : isSr
                        ? 'Sačuvaj javni utisak'
                        : 'Save public review'}
                  </button>
                </div>
              </form>
            ) : (
              <div className="rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] p-3 text-center">
                <button
                  type="button"
                  onClick={onSignIn}
                  className="text-xs font-bold text-[#134E3A] hover:underline"
                >
                  {isSr ? 'Prijavi se da bi ostavio ocenu i utisak' : 'Sign in to leave a review'}
                </button>
              </div>
            )}

            {/* Existing Public Reviews List */}
            <div className="space-y-2.5">
              {reviews.length === 0 ? (
                <p className="rounded-xl border border-dashed border-[#DDE3DA] p-4 text-center text-xs text-[#5C6B63]">
                  {isSr
                    ? 'Još nema javnih utisaka za ovu vodu. Budi prvi koji će podeliti iskustvo!'
                    : 'No public reviews yet. Be the first to share your experience!'}
                </p>
              ) : (
                reviews.map((rev) => {
                  const canDel = Boolean(isAdmin || (currentUserId && rev.authorId === currentUserId));
                  return (
                    <div
                      key={rev.id}
                      className="rounded-xl border border-[#DDE3DA] bg-white p-3 space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-[#141E19]">{rev.authorName}</span>
                          <span className="inline-flex items-center gap-0.5 text-xs font-bold text-[#B45309]">
                            {'★'.repeat(Math.round(rev.rating))}
                            <span className="text-[#CBD5E1]">
                              {'★'.repeat(Math.max(0, 5 - Math.round(rev.rating)))}
                            </span>
                          </span>
                          {rev.createdAtLabel && (
                            <span className="text-[11px] text-[#5C6B63]">· {rev.createdAtLabel}</span>
                          )}
                        </div>
                        {canDel && (
                          <button
                            type="button"
                            onClick={() => onDeleteReview(water.id, rev.id)}
                            aria-label={isSr ? 'Obriši utisak' : 'Delete review'}
                            className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-[#991B1B] hover:bg-[#FEF2F2]"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                      <p className="text-xs leading-relaxed text-[#36443D] whitespace-pre-line">
                        {rev.comment}
                      </p>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        ) : (
          /* Tab 2: Private Host-Only Feedback */
          <div className="space-y-4">
            <div className="rounded-xl border border-[#BAE6FD] bg-[#F0F9FF] px-3.5 py-2.5 text-xs text-[#0C4A6E] flex items-start gap-2">
              <Lock className="h-4 w-4 shrink-0 mt-0.5 text-[#0284C7]" aria-hidden="true" />
              <span>
                {isSr
                  ? 'Ova povratna informacija je strogo privatna i vidljiva je isključivo podnosiocu oglasa (vlasniku jezera). Idealno za sugestije, zamerke, pohvale ili dogovor posle pecanja — bez javnog objavljivanja.'
                  : 'This feedback is strictly private and visible ONLY to the lake listing owner (never shown publicly).'}
              </span>
            </div>

            {isSignedIn ? (
              <form
                onSubmit={handlePrivateSubmit}
                className="rounded-2xl border border-[#DDE3DA] bg-[#F7F8F5] p-4 space-y-3"
              >
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="text-xs font-bold text-[#141E19]">
                    {isSr ? 'Interna ocena domaćinu (opciono):' : 'Internal rating for host:'}
                  </span>
                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3, 4, 5].map((starVal) => (
                      <button
                        key={`pstar-${starVal}`}
                        type="button"
                        onClick={() => setPrivateRating(starVal)}
                        className="p-0.5"
                      >
                        <Star
                          className={`h-5 w-5 ${
                            starVal <= privateRating
                              ? 'fill-[#0284C7] text-[#0369A1]'
                              : 'text-[#CBD5E1]'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label htmlFor="wfb-msg" className="block text-xs font-semibold text-[#47554E]">
                    {isSr ? 'Privatna poruka / sugestija domaćinu *' : 'Private feedback / note *'}
                  </label>
                  <textarea
                    id="wfb-msg"
                    rows={3}
                    required
                    minLength={3}
                    maxLength={600}
                    value={privateMsg}
                    onChange={(e) => setPrivateMsg(e.target.value)}
                    placeholder={
                      isSr
                        ? 'npr. Pozicija 4 je odlična, samo proverite utičnicu za struju. Hvala na gostoprimstvu!'
                        : 'e.g. Peg 4 was great, just a heads-up about the power socket...'
                    }
                    className="mt-1 w-full rounded-xl border border-[#DDE3DA] bg-white px-3 py-2 text-xs text-[#141E19]"
                  />
                </div>

                <div>
                  <label htmlFor="wfb-phone" className="block text-xs font-semibold text-[#47554E]">
                    {isSr
                      ? 'Broj telefona za povratni poziv domaćina (opciono)'
                      : 'Your phone number if you want a callback (optional)'}
                  </label>
                  <input
                    id="wfb-phone"
                    type="tel"
                    maxLength={40}
                    value={privatePhone}
                    onChange={(e) => setPrivatePhone(e.target.value)}
                    placeholder={isSr ? 'npr. +381 64 123 4567' : 'e.g. +381 64 123 4567'}
                    className="mt-1 min-h-[40px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-xs tabular-nums text-[#141E19]"
                  />
                </div>

                <label className="flex items-start gap-2 text-[11px] text-[#47554E] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={privateLegalAccepted}
                    onChange={(e) => setPrivateLegalAccepted(e.target.checked)}
                    className="mt-0.5 h-4 w-4 shrink-0 accent-[#0369A1]"
                  />
                  <span>
                    {isSr
                      ? 'Prihvatam uslove i saglasan sam da ovu poruku (i opcionalni telefon) vidi isključivo podnosilac oglasa.'
                      : 'I accept the terms and consent to sharing this private message exclusively with the listing owner.'}
                  </span>
                </label>

                {privateError && (
                  <p className="text-xs font-semibold text-[#991B1B]">{privateError}</p>
                )}
                {privateSent && (
                  <p className="text-xs font-semibold text-[#15803D]">
                    {isSr
                      ? 'Privatna povratna informacija je poslata isključivo domaćinu vode!'
                      : 'Private feedback sent exclusively to the host!'}
                  </p>
                )}

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={privateBusy || !privateLegalAccepted || privateMsg.trim().length < 3}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#0369A1] px-4 text-xs font-semibold text-white hover:bg-[#075985] disabled:opacity-50"
                  >
                    <Send className="h-3.5 w-3.5" aria-hidden="true" />
                    {privateBusy
                      ? isSr
                        ? 'Šaljem...'
                        : 'Sending...'
                      : isSr
                        ? 'Pošalji privatno domaćinu'
                        : 'Send privately to host'}
                  </button>
                </div>
              </form>
            ) : (
              <div className="rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] p-3 text-center">
                <button
                  type="button"
                  onClick={onSignIn}
                  className="text-xs font-bold text-[#0369A1] hover:underline"
                >
                  {isSr ? 'Prijavi se da bi poslao privatnu poruku domaćinu' : 'Sign in to send private feedback'}
                </button>
              </div>
            )}

            {mySentFeedbackForWater.length > 0 && (
              <div className="space-y-2">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#5C6B63]">
                  {isSr ? 'Tvoje poslate privatne poruke ovom jezeru:' : 'Your sent private notes:'}
                </p>
                {mySentFeedbackForWater.map((fb) => (
                  <div
                    key={fb.id}
                    className="rounded-xl border border-[#DDE3DA] bg-white p-3 text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between text-[11px] text-[#5C6B63]">
                      <span>{fb.createdAtLabel || ''}</span>
                      <span className={fb.isReadByOwner ? 'text-[#15803D] font-semibold' : ''}>
                        {fb.isReadByOwner
                          ? isSr
                            ? 'Domaćin pročitao'
                            : 'Read by host'
                          : isSr
                            ? 'Poslato domaćinu'
                            : 'Sent to host'}
                      </span>
                    </div>
                    <p className="text-[#141E19] whitespace-pre-line">{fb.message}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

/* ============================================================================
 * 3. Commercial Water Report Modal (Platform Protection -> Admin Panel)
 * ============================================================================ */
interface WaterReportModalProps {
  water: CommercialWater | null;
  lang: LanguageCode;
  onClose: () => void;
  onSubmit: (
    water: CommercialWater,
    payload: { reason: CommercialWaterReportReason; details?: string }
  ) => Promise<void>;
}

export const WaterReportModal: React.FC<WaterReportModalProps> = ({
  water,
  lang,
  onClose,
  onSubmit,
}) => {
  const isSr = lang === 'sr';
  const [reason, setReason] = useState<CommercialWaterReportReason>('netacni_podaci');
  const [details, setDetails] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (water) {
      setReason('netacni_podaci');
      setDetails('');
      setError(null);
      setDone(false);
    }
  }, [water?.id]);

  if (!water) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      await onSubmit(water, { reason, details: details.trim() || undefined });
      setDone(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Greška pri slanju prijave.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-xs sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-t-3xl bg-white p-5 sm:rounded-3xl sm:p-6 shadow-2xl space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-2 border-b border-[#DDE3DA] pb-3">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#991B1B]">
              <Flag className="h-3.5 w-3.5" aria-hidden="true" />
              {isSr ? 'Prijavi sporan oglas vode' : 'Report Water Listing'}
            </p>
            <h2 className="mt-0.5 font-display text-base font-bold text-[#141E19]">{water.name}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={isSr ? 'Zatvori' : 'Close'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-[#5C6B63] hover:bg-[#F7F8F5]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {done ? (
          <div className="rounded-xl border border-[#86EFAC] bg-[#ECFDF5] p-4 text-center space-y-2">
            <p className="text-xs font-bold text-[#14532D]">
              {isSr
                ? 'Prijava je prosleđena administratoru na proveru.'
                : 'Report has been submitted to platform moderators.'}
            </p>
            <button
              type="button"
              onClick={onClose}
              className="min-h-[38px] rounded-xl bg-[#134E3A] px-4 text-xs font-semibold text-white"
            >
              {isSr ? 'Zatvori' : 'Close'}
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <label htmlFor="wrep-reason" className="block text-xs font-semibold text-[#47554E]">
                {isSr ? 'Razlog prijave *' : 'Reason *'}
              </label>
              <select
                id="wrep-reason"
                value={reason}
                onChange={(e) => setReason(e.target.value as CommercialWaterReportReason)}
                className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs text-[#141E19]"
              >
                <option value="netacni_podaci">
                  {isSr ? 'Netačni podaci / cena / sadržaj' : 'Inaccurate info / price'}
                </option>
                <option value="prevara_naplata">
                  {isSr ? 'Sumnja na prevaru / lažan oglas' : 'Suspected scam / fake listing'}
                </option>
                <option value="nebezbedna_voda">
                  {isSr ? 'Nebezbedni uslovi / kršenje propisa' : 'Unsafe conditions / law violation'}
                </option>
                <option value="drugo">{isSr ? 'Drugi razlog' : 'Other'}</option>
              </select>
            </div>
            <div>
              <label htmlFor="wrep-details" className="block text-xs font-semibold text-[#47554E]">
                {isSr ? 'Kratko objašnjenje (opciono)' : 'Details (optional)'}
              </label>
              <textarea
                id="wrep-details"
                rows={3}
                maxLength={500}
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                placeholder={isSr ? 'Opišite ukratko problem...' : 'Briefly describe the issue...'}
                className="mt-1 w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 py-2 text-xs text-[#141E19]"
              />
            </div>
            {error && <p className="text-xs font-semibold text-[#991B1B]">{error}</p>}
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[40px] rounded-xl border border-[#DDE3DA] px-4 text-xs font-semibold text-[#47554E]"
              >
                {isSr ? 'Otkaži' : 'Cancel'}
              </button>
              <button
                type="submit"
                disabled={busy}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#991B1B] px-4 text-xs font-semibold text-white hover:bg-[#7F1D1D] disabled:opacity-50"
              >
                <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                {busy ? (isSr ? 'Šaljem...' : 'Sending...') : isSr ? 'Pošalji prijavu' : 'Submit report'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

/* ============================================================================
 * 4. Private Inbox Banner & Drawer (Host Reservations + Private Feedback + Angler Bookings)
 * ============================================================================ */
interface WaterReservationsInboxPanelProps {
  lang: LanguageCode;
  currentUserId?: string;
  reservations: CommercialWaterReservation[];
  privateFeedback: CommercialWaterPrivateFeedback[];
  onUpdateReservationStatus: (
    res: CommercialWaterReservation,
    status: CommercialWaterReservationStatus,
    hostReply?: string
  ) => Promise<void>;
  onDeleteReservation: (resId: string) => Promise<void>;
  onMarkFeedbackRead: (feedbackId: string) => Promise<void>;
  onDeleteFeedback: (feedbackId: string) => Promise<void>;
}

export const WaterReservationsInboxPanel: React.FC<WaterReservationsInboxPanelProps> = ({
  lang,
  currentUserId,
  reservations,
  privateFeedback,
  onUpdateReservationStatus,
  onDeleteReservation,
  onMarkFeedbackRead,
  onDeleteFeedback,
}) => {
  const isSr = lang === 'sr';
  const [expanded, setExpanded] = useState(false);
  const [inboxTab, setInboxTab] = useState<'incoming_res' | 'incoming_fb' | 'my_res'>('incoming_res');
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);

  const incomingReservations = reservations.filter(
    (r) => currentUserId && r.waterOwnerId === currentUserId
  );
  const mySentReservations = reservations.filter(
    (r) => currentUserId && r.anglerId === currentUserId
  );
  const incomingFeedback = privateFeedback.filter(
    (f) => currentUserId && f.waterOwnerId === currentUserId
  );

  const pendingIncomingResCount = incomingReservations.filter((r) => r.status === 'pending').length;
  const unreadFeedbackCount = incomingFeedback.filter((f) => !f.isReadByOwner).length;

  if (
    incomingReservations.length === 0 &&
    mySentReservations.length === 0 &&
    incomingFeedback.length === 0
  ) {
    return null;
  }

  const effectiveTab =
    inboxTab === 'incoming_res' && incomingReservations.length === 0
      ? incomingFeedback.length > 0
        ? 'incoming_fb'
        : 'my_res'
      : inboxTab === 'incoming_fb' && incomingFeedback.length === 0
        ? incomingReservations.length > 0
          ? 'incoming_res'
          : 'my_res'
        : inboxTab;

  const statusMeta = (status: CommercialWaterReservationStatus) => {
    if (status === 'confirmed') {
      return {
        label: isSr ? 'Potvrđeno' : 'Confirmed',
        cls: 'bg-[#ECFDF5] text-[#065F46] border-[#86EFAC]',
      };
    }
    if (status === 'rejected') {
      return {
        label: isSr ? 'Odbijeno' : 'Rejected',
        cls: 'bg-[#FEF2F2] text-[#991B1B] border-[#FECACA]',
      };
    }
    if (status === 'cancelled') {
      return {
        label: isSr ? 'Otkazano' : 'Cancelled',
        cls: 'bg-[#F3F4F6] text-[#4B5563] border-[#D1D5DB]',
      };
    }
    return {
      label: isSr ? 'Na čekanju' : 'Pending',
      cls: 'bg-[#FFFBEB] text-[#92400E] border-[#FDE68A]',
    };
  };

  return (
    <section className="rounded-2xl border border-[#134E3A]/30 bg-white overflow-hidden shadow-xs">
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        className="w-full flex flex-wrap items-center justify-between gap-2 px-4 py-3 bg-[#EEF2EC] hover:bg-[#E4EBE1] transition-colors text-left"
      >
        <div className="flex flex-wrap items-center gap-2">
          <Lock className="h-4 w-4 text-[#134E3A]" aria-hidden="true" />
          <span className="font-display text-sm font-bold text-[#141E19]">
            {isSr ? 'Privatno sanduče — Rezervacije i poruke domaćinu' : 'Private Inbox — Reservations & Host Feedback'}
          </span>
          {pendingIncomingResCount > 0 && (
            <span className="rounded-lg bg-[#D97706] px-2 py-0.5 text-[11px] font-bold text-white">
              {pendingIncomingResCount} {isSr ? 'novih rezervacija' : 'new bookings'}
            </span>
          )}
          {unreadFeedbackCount > 0 && (
            <span className="rounded-lg bg-[#0369A1] px-2 py-0.5 text-[11px] font-bold text-white">
              {unreadFeedbackCount} {isSr ? 'privatnih poruka' : 'unread notes'}
            </span>
          )}
          {mySentReservations.length > 0 && (
            <span className="rounded-lg bg-white border border-[#DDE3DA] px-2 py-0.5 text-[11px] font-semibold text-[#36443D]">
              {isSr ? `Moji upiti: ${mySentReservations.length}` : `My requests: ${mySentReservations.length}`}
            </span>
          )}
        </div>
        <span className="text-xs font-bold text-[#134E3A]">
          {expanded ? (isSr ? 'Sakrij ▲' : 'Hide ▲') : isSr ? 'Otvori ▼' : 'Open ▼'}
        </span>
      </button>

      {expanded && (
        <div className="p-4 space-y-4">
          <div className="flex flex-wrap gap-2 border-b border-[#DDE3DA] pb-3">
            {incomingReservations.length > 0 && (
              <button
                type="button"
                onClick={() => setInboxTab('incoming_res')}
                className={`min-h-[36px] rounded-xl px-3 text-xs font-bold transition-colors ${
                  effectiveTab === 'incoming_res'
                    ? 'bg-[#134E3A] text-white'
                    : 'bg-[#F7F8F5] text-[#47554E] border border-[#DDE3DA]'
                }`}
              >
                {isSr
                  ? `Pristigle rezervacije (${incomingReservations.length})`
                  : `Incoming Bookings (${incomingReservations.length})`}
              </button>
            )}
            {incomingFeedback.length > 0 && (
              <button
                type="button"
                onClick={() => setInboxTab('incoming_fb')}
                className={`min-h-[36px] rounded-xl px-3 text-xs font-bold transition-colors ${
                  effectiveTab === 'incoming_fb'
                    ? 'bg-[#0369A1] text-white'
                    : 'bg-[#F7F8F5] text-[#47554E] border border-[#DDE3DA]'
                }`}
              >
                {isSr
                  ? `Privatne povratne informacije (${incomingFeedback.length})`
                  : `Private Feedback (${incomingFeedback.length})`}
              </button>
            )}
            {mySentReservations.length > 0 && (
              <button
                type="button"
                onClick={() => setInboxTab('my_res')}
                className={`min-h-[36px] rounded-xl px-3 text-xs font-bold transition-colors ${
                  effectiveTab === 'my_res'
                    ? 'bg-[#134E3A] text-white'
                    : 'bg-[#F7F8F5] text-[#47554E] border border-[#DDE3DA]'
                }`}
              >
                {isSr
                  ? `Moje poslate rezervacije (${mySentReservations.length})`
                  : `My Bookings (${mySentReservations.length})`}
              </button>
            )}
          </div>

          {/* Incoming Reservations for Lake Owner */}
          {effectiveTab === 'incoming_res' && (
            <div className="space-y-3">
              {incomingReservations.map((res) => {
                const st = statusMeta(res.status);
                const telHref = `tel:${res.anglerPhone.replace(/[^+\d]/g, '')}`;
                const draft = replyDrafts[res.id] ?? res.hostReply ?? '';
                return (
                  <div
                    key={res.id}
                    className="rounded-2xl border border-[#DDE3DA] bg-[#F7F8F5] p-4 space-y-2.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="font-display text-sm font-bold text-[#141E19]">
                          {res.waterName} — {res.anglerName}
                        </p>
                        <p className="text-xs text-[#5C6B63] flex flex-wrap items-center gap-2 mt-0.5">
                          <span className="inline-flex items-center gap-1">
                            <Calendar className="h-3.5 w-3.5 text-[#134E3A]" aria-hidden="true" />
                            {res.arrivalDate} ({formatDurationLabel(res.duration, lang)})
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Users className="h-3.5 w-3.5 text-[#134E3A]" aria-hidden="true" />
                            {res.anglersCount} {isSr ? 'ribolovaca' : 'anglers'}
                          </span>
                          {res.preferredPeg && (
                            <span>
                              · {isSr ? 'Pozicija' : 'Peg'}: <strong>{res.preferredPeg}</strong>
                            </span>
                          )}
                        </p>
                      </div>
                      <span className={`rounded-lg border px-2.5 py-1 text-[11px] font-bold ${st.cls}`}>
                        {st.label}
                      </span>
                    </div>

                    {/* Mandatory Angler Phone (Call 1-click) */}
                    <div className="flex flex-wrap items-center gap-2">
                      <a
                        href={telHref}
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#134E3A] px-3.5 text-xs font-bold text-white hover:bg-[#0F3F2F] tabular-nums"
                      >
                        <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                        {isSr ? 'Pozovi ribolovca:' : 'Call angler:'} {res.anglerPhone}
                      </a>
                      {res.requestedExtras && res.requestedExtras.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {res.requestedExtras.map((ex) => (
                            <span
                              key={`${res.id}-${ex}`}
                              className="rounded-md border border-[#16A34A]/30 bg-[#ECFDF5] px-2 py-0.5 text-[11px] font-semibold text-[#166534]"
                            >
                              + {formatExtraLabel(ex, lang)}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    {res.note && (
                      <p className="rounded-xl border border-[#DDE3DA] bg-white px-3 py-2 text-xs text-[#36443D]">
                        <strong>{isSr ? 'Napomena ribolovca:' : 'Angler note:'}</strong> {res.note}
                      </p>
                    )}

                    {(res.status === 'pending' || res.status === 'confirmed') && (
                      <div className="space-y-2 pt-1">
                        <input
                          type="text"
                          maxLength={300}
                          value={draft}
                          onChange={(e) =>
                            setReplyDrafts((prev) => ({ ...prev, [res.id]: e.target.value }))
                          }
                          placeholder={
                            isSr
                              ? 'Poruka nazad ribolovcu (npr. Potvrđena pozicija 7, čekamo vas od 06h)...'
                              : 'Optional reply to angler (e.g. Peg 7 confirmed)...'
                          }
                          className="min-h-[38px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-xs text-[#141E19]"
                        />
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            disabled={busyId === res.id}
                            onClick={async () => {
                              setBusyId(res.id);
                              try {
                                await onUpdateReservationStatus(res, 'confirmed', draft);
                              } finally {
                                setBusyId(null);
                              }
                            }}
                            className="inline-flex min-h-[36px] items-center gap-1 rounded-xl bg-[#15803D] px-3.5 text-xs font-semibold text-white hover:bg-[#166534] disabled:opacity-50"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                            {isSr ? 'Potvrdi rezervaciju' : 'Confirm'}
                          </button>
                          <button
                            type="button"
                            disabled={busyId === res.id}
                            onClick={async () => {
                              setBusyId(res.id);
                              try {
                                await onUpdateReservationStatus(res, 'rejected', draft);
                              } finally {
                                setBusyId(null);
                              }
                            }}
                            className="inline-flex min-h-[36px] items-center gap-1 rounded-xl bg-[#991B1B] px-3.5 text-xs font-semibold text-white hover:bg-[#7F1D1D] disabled:opacity-50"
                          >
                            <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                            {isSr ? 'Odbij' : 'Decline'}
                          </button>
                          <button
                            type="button"
                            disabled={busyId === res.id}
                            onClick={() => onDeleteReservation(res.id)}
                            className="ml-auto inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-[#FECACA] bg-white px-3 text-xs font-semibold text-[#991B1B]"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            {isSr ? 'Obriši' : 'Delete'}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* Private Feedback Received by Lake Owner ONLY */}
          {effectiveTab === 'incoming_fb' && (
            <div className="space-y-3">
              {incomingFeedback.map((fb) => (
                <div
                  key={fb.id}
                  className={`rounded-2xl border p-4 space-y-2 ${
                    fb.isReadByOwner
                      ? 'border-[#DDE3DA] bg-[#F7F8F5]'
                      : 'border-[#0284C7]/50 bg-[#F0F9FF]'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-display text-sm font-bold text-[#141E19]">
                        {fb.waterName} — {fb.senderName}
                      </span>
                      {typeof fb.rating === 'number' && (
                        <span className="text-xs font-bold text-[#0369A1]">
                          {'★'.repeat(Math.round(fb.rating))} ({fb.rating}/5)
                        </span>
                      )}
                      {!fb.isReadByOwner && (
                        <span className="rounded-md bg-[#0369A1] px-2 py-0.5 text-[10px] font-bold text-white">
                          {isSr ? 'Novo' : 'New'}
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] text-[#5C6B63]">{fb.createdAtLabel || ''}</span>
                  </div>

                  <p className="rounded-xl border border-[#DDE3DA] bg-white px-3 py-2 text-xs text-[#141E19] whitespace-pre-line">
                    {fb.message}
                  </p>

                  <div className="flex flex-wrap items-center gap-2">
                    {fb.senderPhone && (
                      <a
                        href={`tel:${fb.senderPhone.replace(/[^+\d]/g, '')}`}
                        className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-[#134E3A] px-3 text-xs font-semibold text-white tabular-nums"
                      >
                        <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                        {fb.senderPhone}
                      </a>
                    )}
                    {!fb.isReadByOwner && (
                      <button
                        type="button"
                        onClick={() => onMarkFeedbackRead(fb.id)}
                        className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-[#0284C7] bg-white px-3 text-xs font-semibold text-[#0369A1]"
                      >
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        {isSr ? 'Označi pročitano' : 'Mark read'}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onDeleteFeedback(fb.id)}
                      className="ml-auto inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-[#FECACA] bg-white px-3 text-xs font-semibold text-[#991B1B]"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      {isSr ? 'Obriši' : 'Delete'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Angler's Own Sent Reservations */}
          {effectiveTab === 'my_res' && (
            <div className="space-y-3">
              {mySentReservations.map((res) => {
                const st = statusMeta(res.status);
                return (
                  <div
                    key={res.id}
                    className="rounded-2xl border border-[#DDE3DA] bg-[#F7F8F5] p-4 space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="font-display text-sm font-bold text-[#141E19]">{res.waterName}</p>
                        <p className="text-xs text-[#5C6B63]">
                          {res.arrivalDate} · {formatDurationLabel(res.duration, lang)} ·{' '}
                          {res.anglersCount} {isSr ? 'ribolovaca' : 'anglers'}
                          {res.preferredPeg ? ` · ${res.preferredPeg}` : ''}
                        </p>
                      </div>
                      <span className={`rounded-lg border px-2.5 py-1 text-[11px] font-bold ${st.cls}`}>
                        {st.label}
                      </span>
                    </div>

                    {res.hostReply && (
                      <div className="rounded-xl border border-[#86EFAC] bg-[#ECFDF5] px-3 py-2 text-xs text-[#14532D] flex items-start gap-2">
                        <MessageSquare className="h-4 w-4 shrink-0 mt-0.5 text-[#15803D]" aria-hidden="true" />
                        <span>
                          <strong>{isSr ? 'Odgovor domaćina:' : 'Host reply:'}</strong> {res.hostReply}
                        </span>
                      </div>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#5C6B63]">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                        {isSr ? 'Ostavljeni telefon:' : 'Contact phone:'} {res.anglerPhone}
                      </span>
                      {res.status === 'pending' && (
                        <button
                          type="button"
                          disabled={busyId === res.id}
                          onClick={async () => {
                            setBusyId(res.id);
                            try {
                              await onUpdateReservationStatus(res, 'cancelled');
                            } finally {
                              setBusyId(null);
                            }
                          }}
                          className="inline-flex min-h-[34px] items-center gap-1 rounded-xl border border-[#FECACA] bg-white px-3 text-xs font-semibold text-[#991B1B]"
                        >
                          {isSr ? 'Otkaži zahtev' : 'Cancel request'}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </section>
  );
};

/* ============================================================================
 * 5. Legal Protection Box for Commercial Water Publish/Edit Form
 * ============================================================================ */
interface WaterPublishLegalBoxProps {
  lang: LanguageCode;
  accepted: boolean;
  onChange: (checked: boolean) => void;
}

export const WaterPublishLegalBox: React.FC<WaterPublishLegalBoxProps> = ({
  lang,
  accepted,
  onChange,
}) => {
  const isSr = lang === 'sr';
  return (
    <div className="lg:col-span-2 rounded-2xl border border-[#F59E0B]/45 bg-[#FFFBEB] p-4 space-y-2.5">
      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#92400E]">
        <ShieldCheck className="h-4 w-4 text-[#B45309]" aria-hidden="true" />
        {isSr
          ? 'Pravna zaštita platforme i odgovornost podnosioca oglasa'
          : 'Platform Legal Disclaimer & Listing Owner Responsibility'}
      </div>
      <p className="text-xs leading-relaxed text-[#78350F]">
        {isSr
          ? 'EuroFishHub je isključivo informativni oglasnik i ne učestvuje u rezervacijama, naplati karata, bezbednosti na vodi niti u poslovanju komercijalnog revira. Podnosilac oglasa snosi punu pravnu, materijalnu, poresku i bezbednosnu odgovornost za tačnost podataka, dozvole za rad, cene, kućni red i odnos sa ribolovcima. Podaci iz zahteva za rezervaciju (uključujući brojeve telefona) smeju se koristiti isključivo za potvrdu rezervacije.'
          : 'EuroFishHub acts solely as an informational directory and is not a party to bookings, payments, water safety, or commercial venue operations. The listing publisher bears full legal, financial, tax, and safety responsibility for all published information, permits, pricing, rules, and angler interactions. Phone numbers received in reservation requests may only be used to confirm bookings.'}
      </p>
      <label className="flex items-start gap-2.5 rounded-xl border border-[#FDE68A] bg-white px-3 py-2.5 text-xs font-semibold text-[#141E19] cursor-pointer">
        <input
          type="checkbox"
          checked={accepted}
          onChange={(e) => onChange(e.target.checked)}
          className="mt-0.5 h-4 w-4 shrink-0 accent-[#134E3A]"
        />
        <span>
          {isSr
            ? 'Prihvatam sve uslove korišćenja i pod punom odgovornošću potvrđujem tačnost podataka o komercijalnoj vodi.'
            : 'I accept all terms of service and take full responsibility for the accuracy of this commercial water listing.'}
        </span>
      </label>
    </div>
  );
};
