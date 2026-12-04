import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  Clock,
  CreditCard,
  Crown,
  ExternalLink,
  Globe,
  Heart,
  Image as ImageIcon,
  Loader2,
  Lock,
  MapPin,
  ShieldCheck,
  Sparkles,
  Store,
  Upload,
  Waves,
} from 'lucide-react';
import {
  EU_APPROVAL_PLAN_ORDER,
  EU_POLAR_COUNTRIES,
  POLAR_PLANS,
  PolarPlanId,
  calculatePolarPlanTotalEur,
} from '../config/polarPlans';
import { EuBillingPlanId, EuBillingRequest } from '../types/fishing';
import { compressImageFile } from '../utils/imageUtils';

export interface EuPolarApplicationDraft {
  planId: EuBillingPlanId;
  countryCode: string;
  countryName: string;
  title: string;
  description: string;
  websiteUrl?: string;
  contactInfo?: string;
  city?: string;
  address?: string;
  gpsLat?: number;
  gpsLng?: number;
  fishSpecies?: string;
  lakeRules?: string;
  permitPrices?: string;
  bannerImageDataUrl?: string;
  monthsCount: number;
  totalEurExclVat: number;
}

interface EuPolarBillingPanelProps {
  isSignedIn: boolean;
  isSr: boolean;
  userId?: string | null;
  userEmail?: string | null;
  defaultCountryCode?: string;
  myRequests: EuBillingRequest[];
  onOpenAuth?: () => void;
  onStartPolarCheckout: (params: {
    planId: PolarPlanId;
    countryCode: string;
    requestId?: string;
    competitionId?: string;
    quantity?: number;
  }) => Promise<{ ok: boolean; message?: string }>;
  onSubmitEuRequest: (draft: EuPolarApplicationDraft) => Promise<void>;
}

function isSafeHttpUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return true;
  return /^https?:\/\/[^\s]+$/i.test(trimmed);
}

const PLAN_ICON: Record<string, React.ReactNode> = {
  eu_organization: <Building2 className="h-4 w-4" />,
  eu_commercial_lake: <Waves className="h-4 w-4" />,
  eu_tackle_shop: <Store className="h-4 w-4" />,
  eu_site_sponsor: <Sparkles className="h-4 w-4" />,
  eu_main_patron: <Crown className="h-4 w-4" />,
};

export const EuPolarBillingPanel: React.FC<EuPolarBillingPanelProps> = ({
  isSignedIn,
  isSr,
  defaultCountryCode,
  myRequests,
  onOpenAuth,
  onStartPolarCheckout,
  onSubmitEuRequest,
}) => {
  const normalizedDefaultCountry = useMemo(() => {
    const upper = (defaultCountryCode || 'DE').toUpperCase();
    return EU_POLAR_COUNTRIES.some((c) => c.code === upper) ? upper : 'DE';
  }, [defaultCountryCode]);

  const [selectedPlan, setSelectedPlan] = useState<EuBillingPlanId>('eu_commercial_lake');
  const [countryCode, setCountryCode] = useState<string>(normalizedDefaultCountry);
  const [monthsCount, setMonthsCount] = useState<number>(3);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [contactInfo, setContactInfo] = useState('');
  const [city, setCity] = useState('');
  const [address, setAddress] = useState('');
  const [gpsLat, setGpsLat] = useState('');
  const [gpsLng, setGpsLng] = useState('');
  const [fishSpecies, setFishSpecies] = useState('');
  const [lakeRules, setLakeRules] = useState('');
  const [permitPrices, setPermitPrices] = useState('');
  const [bannerImageDataUrl, setBannerImageDataUrl] = useState('');

  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const activePlanDef = POLAR_PLANS[selectedPlan];
  const selectedCountryObj =
    EU_POLAR_COUNTRIES.find((c) => c.code === countryCode) || EU_POLAR_COUNTRIES[0];
  const totalEur = calculatePolarPlanTotalEur(
    selectedPlan,
    activePlanDef.supportsMonthsQuantity ? monthsCount : 1
  );

  const handleCheckoutAction = async (
    key: string,
    params: {
      planId: PolarPlanId;
      countryCode: string;
      requestId?: string;
      quantity?: number;
    }
  ) => {
    setErrorMsg(null);
    setNotice(null);
    if (!isSignedIn && params.planId !== 'eu_donation') {
      onOpenAuth?.();
      return;
    }
    setBusyKey(key);
    try {
      const res = await onStartPolarCheckout(params);
      if (!res.ok && res.message) {
        setNotice(res.message);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Greška pri otvaranju Polar naplate.');
    } finally {
      setBusyKey(null);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg(null);
    try {
      const maxWidth = selectedPlan === 'eu_main_patron' || selectedPlan === 'eu_site_sponsor' ? 1280 : 960;
      const compressed = await compressImageFile(file, maxWidth, 0.78);
      setBannerImageDataUrl(compressed);
    } catch {
      setErrorMsg(isSr ? 'Nije uspelo učitavanje slike/banera.' : 'Failed to load image/banner.');
    }
  };

  const handleGrabGps = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGpsLat(pos.coords.latitude.toFixed(5));
        setGpsLng(pos.coords.longitude.toFixed(5));
      },
      () => {
        setErrorMsg(isSr ? 'GPS lokacija nije dostupna.' : 'GPS location unavailable.');
      },
      { enableHighAccuracy: true, timeout: 7000 }
    );
  };

  const handleSubmitApplication = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setNotice(null);
    if (!isSignedIn) {
      onOpenAuth?.();
      return;
    }
    if (title.trim().length < 2) {
      setErrorMsg(isSr ? 'Unesite naziv organizacije, jezera, radnje ili brenda.' : 'Enter a valid name.');
      return;
    }
    if (description.trim().length < 10) {
      setErrorMsg(
        isSr
          ? 'Unesite kratak opis ponude (najmanje 10 karaktera).'
          : 'Please enter a short description (at least 10 characters).'
      );
      return;
    }
    if (websiteUrl.trim() && !isSafeHttpUrl(websiteUrl)) {
      setErrorMsg(
        isSr
          ? 'Link sajta mora početi sa https:// ili http://'
          : 'Website URL must start with https:// or http://'
      );
      return;
    }
    if ((selectedPlan === 'eu_main_patron' || selectedPlan === 'eu_site_sponsor') && !bannerImageDataUrl) {
      setErrorMsg(
        isSr
          ? 'Za sponzore i glavnog pokrovitelja potrebno je priložiti baner visoke rezolucije.'
          : 'Please upload a high-resolution banner for sponsor / main patron applications.'
      );
      return;
    }

    const latNum = gpsLat.trim() ? Number(gpsLat) : undefined;
    const lngNum = gpsLng.trim() ? Number(gpsLng) : undefined;

    setBusyKey('submit_app');
    try {
      await onSubmitEuRequest({
        planId: selectedPlan,
        countryCode: selectedCountryObj.code,
        countryName: selectedCountryObj.nameSr,
        title: title.trim(),
        description: description.trim(),
        websiteUrl: websiteUrl.trim() || undefined,
        contactInfo: contactInfo.trim() || undefined,
        city: city.trim() || undefined,
        address: address.trim() || undefined,
        gpsLat: Number.isFinite(latNum) ? latNum : undefined,
        gpsLng: Number.isFinite(lngNum) ? lngNum : undefined,
        fishSpecies: fishSpecies.trim() || undefined,
        lakeRules: lakeRules.trim() || undefined,
        permitPrices: permitPrices.trim() || undefined,
        bannerImageDataUrl: bannerImageDataUrl || undefined,
        monthsCount: activePlanDef.supportsMonthsQuantity ? monthsCount : 1,
        totalEurExclVat: totalEur,
      });
      setNotice(
        isSr
          ? 'Prijava je poslata na AI pred-proveru i Admin odobrenje (status: Na proveri). Novac se NE skida dok Admin ne odobri prijavu i ne otključa Polar plaćanje.'
          : 'Application submitted for AI pre-review and Admin approval. No charge is made until approved.'
      );
      setTitle('');
      setDescription('');
      setWebsiteUrl('');
      setContactInfo('');
      setCity('');
      setAddress('');
      setGpsLat('');
      setGpsLng('');
      setFishSpecies('');
      setLakeRules('');
      setPermitPrices('');
      setBannerImageDataUrl('');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Greška pri slanju EU prijave.');
    } finally {
      setBusyKey(null);
    }
  };

  return (
    <div className="space-y-4">
      {/* EU VAT & Merchant of Record Notice */}
      <div className="rounded-2xl border border-[#134E3A]/20 bg-[#ECFDF5] px-3.5 py-2.5 text-xs text-[#065F46] flex items-start gap-2">
        <Globe className="mt-0.5 h-4 w-4 shrink-0 text-[#134E3A]" />
        <div>
          <p className="font-bold">
            {isSr
              ? 'Evropska naplata — Polar.sh (Merchant of Record)'
              : 'European Billing — Polar.sh (Merchant of Record)'}
          </p>
          <p className="text-[11px] opacity-90">
            {isSr
              ? 'Sve cene u EU su prikazane bez poreza (+ PDV / VAT). Polar.sh automatski obračunava i uplaćuje lokalni PDV prema državi kupca i izdaje validan EU račun.'
              : 'All EU prices are shown excluding tax (+ VAT). Polar.sh automatically calculates VAT for your EU country and issues a compliant invoice.'}
          </p>
        </div>
      </div>

      {/* FLOW 1: Direct EU Member (10 EUR/yr + PDV) */}
      <div className="rounded-2xl border border-[#134E3A]/30 bg-white p-4 space-y-2.5 shadow-xs">
        <div className="flex items-start justify-between gap-2">
          <div>
            <span className="inline-flex items-center gap-1 rounded-md bg-[#ECFDF5] px-2 py-0.5 text-[10px] font-bold text-[#134E3A]">
              <Sparkles className="h-3 w-3" />
              {isSr ? 'TOK 1 · DIREKTNA AKTIVACIJA' : 'FLOW 1 · INSTANT ACTIVATION'}
            </span>
            <h3 className="mt-1 text-sm font-extrabold text-[#141E19]">
              {isSr ? POLAR_PLANS.eu_member.nameSr : POLAR_PLANS.eu_member.nameEn}
            </h3>
            <p className="text-[11px] text-[#47554E] mt-0.5">
              {isSr ? POLAR_PLANS.eu_member.descriptionSr : POLAR_PLANS.eu_member.descriptionEn}
            </p>
          </div>
          <div className="text-right shrink-0">
            <div className="font-display text-xl font-black text-[#134E3A]">10 €</div>
            <div className="text-[10px] font-bold text-[#D97706]">/ god + PDV</div>
          </div>
        </div>
        <button
          type="button"
          disabled={busyKey === 'eu_member'}
          onClick={() =>
            handleCheckoutAction('eu_member', {
              planId: 'eu_member',
              countryCode,
              quantity: 1,
            })
          }
          className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#134E3A] px-4 text-xs font-bold text-white hover:bg-[#0F3F2F] disabled:opacity-60"
        >
          {busyKey === 'eu_member' ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <CreditCard className="h-4 w-4" />
          )}
          {isSr
            ? 'Aktiviraj EU članarinu — 10 EUR / god (+ PDV)'
            : 'Activate EU Membership — 10 EUR / yr (+ VAT)'}
        </button>
      </div>

      {/* MY EXISTING EU REQUESTS & UNLOCKED PAYMENT BUTTONS */}
      {isSignedIn && myRequests.length > 0 && (
        <div className="rounded-2xl border border-[#DDE3DA] bg-[#F7F8F5] p-3.5 space-y-2.5">
          <h3 className="text-xs font-extrabold text-[#141E19] flex items-center gap-1.5">
            <ShieldCheck className="h-4 w-4 text-[#134E3A]" />
            {isSr ? 'Moje EU prijave i status naplate' : 'My EU Applications & Payment Status'}
          </h3>
          <div className="space-y-2">
            {myRequests.map((req) => {
              const plan = POLAR_PLANS[req.planId];
              const months = req.monthsCount || 1;
              const reqTotal =
                req.totalEurExclVat ?? calculatePolarPlanTotalEur(req.planId, months);
              const flag =
                EU_POLAR_COUNTRIES.find((c) => c.code === req.countryCode)?.flag || '🇪🇺';

              return (
                <div
                  key={req.id}
                  className="rounded-xl border border-[#DDE3DA] bg-white p-3 space-y-2 text-xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="font-bold text-[#141E19] truncate">
                        {flag} {req.title}
                      </div>
                      <div className="text-[11px] text-[#5C6B63]">
                        {plan ? (isSr ? plan.nameSr : plan.nameEn) : req.planId} · {req.countryName}
                        {plan?.supportsMonthsQuantity ? ` · ${months} mes.` : ''} ·{' '}
                        <strong>{reqTotal} EUR + PDV</strong>
                      </div>
                    </div>
                    <span
                      className={`shrink-0 rounded-lg px-2 py-0.5 text-[10px] font-bold ${
                        req.status === 'active' || req.status === 'published'
                          ? 'bg-[#ECFDF5] text-[#065F46]'
                          : req.status === 'approved_for_payment'
                            ? 'bg-sky-100 text-sky-900'
                            : req.status === 'pending_review'
                              ? 'bg-amber-100 text-amber-900'
                              : 'bg-rose-100 text-rose-900'
                      }`}
                    >
                      {req.status === 'pending_review'
                        ? isSr
                          ? 'Na proveri'
                          : 'Pending review'
                        : req.status === 'approved_for_payment'
                          ? isSr
                            ? 'Odobreno za naplatu'
                            : 'Approved for payment'
                          : req.status === 'active' || req.status === 'published'
                            ? isSr
                              ? 'Aktivno / Objavljeno'
                              : 'Active / Published'
                            : req.status === 'rejected'
                              ? isSr
                                ? 'Odbijeno'
                                : 'Rejected'
                              : isSr
                                ? 'Isteklo / Otkazano'
                                : 'Expired / Canceled'}
                    </span>
                  </div>

                  {(req.status === 'active' || req.status === 'published') && (
                    <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold text-[#134E3A]">
                      <span className="rounded-md border border-[#DDE3DA] bg-[#F7F8F5] px-2 py-0.5 tabular-nums">
                        {isSr ? 'Prikazi' : 'Views'}: {req.impressionsCount || 0}
                      </span>
                      <span className="rounded-md border border-[#DDE3DA] bg-[#F7F8F5] px-2 py-0.5 tabular-nums">
                        {isSr ? 'Klikovi' : 'Clicks'}: {req.clicksCount || 0}
                      </span>
                    </div>
                  )}

                  {req.aiReviewNote && (
                    <p className="rounded-lg bg-[#F7F8F5] px-2.5 py-1.5 text-[11px] text-[#47554E]">
                      <strong>AI pred-provera:</strong> {req.aiReviewNote}
                    </p>
                  )}

                  {req.adminNote && (
                    <p className="rounded-lg bg-amber-50 px-2.5 py-1.5 text-[11px] text-amber-900">
                      <strong>Admin napomena:</strong> {req.adminNote}
                    </p>
                  )}

                  {req.status === 'pending_review' && (
                    <div className="flex items-center gap-1.5 text-[11px] text-[#5C6B63]">
                      <Lock className="h-3.5 w-3.5 text-amber-600 shrink-0" />
                      <span>
                        {isSr
                          ? 'Plaćanje je zaključano dok Admin ne pregleda i odobri prijavu.'
                          : 'Payment is locked until Admin reviews and approves your application.'}
                      </span>
                    </div>
                  )}

                  {req.status === 'approved_for_payment' && (
                    <button
                      type="button"
                      disabled={busyKey === `pay_${req.id}`}
                      onClick={() =>
                        handleCheckoutAction(`pay_${req.id}`, {
                          planId: req.planId,
                          countryCode: req.countryCode,
                          requestId: req.id,
                          quantity: months,
                        })
                      }
                      className="inline-flex min-h-[40px] w-full items-center justify-center gap-2 rounded-xl bg-sky-700 px-3 text-xs font-bold text-white hover:bg-sky-800 disabled:opacity-60"
                    >
                      {busyKey === `pay_${req.id}` ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <ExternalLink className="h-3.5 w-3.5" />
                      )}
                      {isSr
                        ? `Plati preko Polar.sh (${reqTotal} EUR + PDV) i objavi odmah`
                        : `Pay via Polar.sh (${reqTotal} EUR + VAT) & publish`}
                    </button>
                  )}

                  {req.status === 'active' && req.expiresAtIso && (
                    <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#065F46]">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                      <span>
                        {isSr ? 'Aktivno do:' : 'Active until:'}{' '}
                        {new Date(req.expiresAtIso).toLocaleDateString(isSr ? 'sr-RS' : 'en-GB')}
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* FLOW 2: Pre-approval Business / Sponsor / Lake / Main Patron Application */}
      <form
        onSubmit={handleSubmitApplication}
        className="rounded-2xl border border-[#DDE3DA] bg-white p-4 space-y-3"
      >
        <div>
          <span className="inline-flex items-center gap-1 rounded-md bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-900">
            <Clock className="h-3 w-3" />
            {isSr ? 'TOK 2 · AI + ADMIN ODOBRENJE PRE NAPLATE' : 'FLOW 2 · AI + ADMIN APPROVAL FIRST'}
          </span>
          <h3 className="mt-1 text-sm font-extrabold text-[#141E19]">
            {isSr
              ? 'Prijava za organizacije, revire, prodavnice i sponzore (EU)'
              : 'Apply as EU Organization, Lake, Tackle Shop or Sponsor'}
          </h3>
          <p className="text-[11px] text-[#5C6B63]">
            {isSr
              ? 'Prvo pošaljite ponudu bez plaćanja. Tek kada Admin odobri, otključava se Polar naplata (+ PDV).'
              : 'Submit your details with zero charge first. Polar checkout (+ VAT) unlocks after Admin approval.'}
          </p>
        </div>

        {/* Plan cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {EU_APPROVAL_PLAN_ORDER.map((planKey) => {
            const p = POLAR_PLANS[planKey];
            const isActive = selectedPlan === planKey;
            return (
              <button
                key={planKey}
                type="button"
                onClick={() => setSelectedPlan(planKey as EuBillingPlanId)}
                className={`rounded-xl border p-2.5 text-left transition-all ${
                  isActive
                    ? 'border-[#134E3A] bg-[#ECFDF5] ring-1 ring-[#134E3A]'
                    : 'border-[#DDE3DA] bg-[#F7F8F5] hover:border-[#134E3A]/40'
                }`}
              >
                <div className="flex items-center justify-between gap-1.5">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#141E19]">
                    <span className="text-[#134E3A]">{PLAN_ICON[planKey]}</span>
                    {isSr ? p.nameSr : p.nameEn}
                  </span>
                </div>
                <div className="mt-1 text-[11px] font-extrabold text-[#134E3A]">
                  {isSr ? p.vatLabelSr : p.vatLabelEn}
                </div>
              </button>
            );
          })}
        </div>

        {/* Country + Duration (1-12 months when applicable) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div>
            <label className="block text-[11px] font-bold text-[#141E19] mb-1">
              {isSr ? 'Evropska država *' : 'European Country *'}
            </label>
            <select
              value={countryCode}
              onChange={(e) => setCountryCode(e.target.value)}
              className="min-h-[40px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs font-semibold text-[#141E19]"
            >
              {EU_POLAR_COUNTRIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.flag} {isSr ? c.nameSr : c.nameEn}
                </option>
              ))}
            </select>
          </div>

          {activePlanDef.supportsMonthsQuantity ? (
            <div>
              <label className="block text-[11px] font-bold text-[#141E19] mb-1">
                {isSr ? 'Period zakupa (1–12 meseci) *' : 'Duration (1–12 months) *'}
              </label>
              <select
                value={monthsCount}
                onChange={(e) => setMonthsCount(Number(e.target.value))}
                className="min-h-[40px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs font-semibold text-[#141E19]"
              >
                {Array.from({ length: 12 }, (_, idx) => idx + 1).map((m) => (
                  <option key={m} value={m}>
                    {m} {m === 1 ? 'mesec' : m < 5 ? 'meseca' : 'meseci'} —{' '}
                    {m * activePlanDef.priceEur} EUR + PDV
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <div className="rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 py-2 flex flex-col justify-center">
              <span className="text-[10px] font-bold text-[#5C6B63]">
                {isSr ? 'Godišnja cena' : 'Annual Price'}
              </span>
              <strong className="text-xs text-[#134E3A]">
                {activePlanDef.priceEur} EUR / god + PDV
              </strong>
            </div>
          )}
        </div>

        {/* Common fields */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div>
            <label className="block text-[11px] font-bold text-[#141E19] mb-1">
              {selectedPlan === 'eu_commercial_lake'
                ? isSr
                  ? 'Naziv vode / jezera *'
                  : 'Lake / Fishery Name *'
                : selectedPlan === 'eu_tackle_shop'
                  ? isSr
                    ? 'Naziv prodavnice opreme *'
                    : 'Tackle Shop Name *'
                  : selectedPlan === 'eu_organization'
                    ? isSr
                      ? 'Naziv udruženja / saveza *'
                      : 'Association / Federation Name *'
                    : isSr
                      ? 'Naziv brenda / firme *'
                      : 'Brand / Company Name *'}
            </label>
            <input
              type="text"
              required
              maxLength={120}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={
                selectedPlan === 'eu_commercial_lake'
                  ? 'npr. Carp Lake Balaton South'
                  : selectedPlan === 'eu_tackle_shop'
                    ? 'npr. ProFish Tackle Wien'
                    : 'npr. EuroBait Pro'
              }
              className="min-h-[40px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs text-[#141E19]"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-[#141E19] mb-1">
              {isSr ? 'Kontakt (telefon / email) *' : 'Contact (phone / email) *'}
            </label>
            <input
              type="text"
              required
              maxLength={140}
              value={contactInfo}
              onChange={(e) => setContactInfo(e.target.value)}
              placeholder="+36 / +49 ... ili email"
              className="min-h-[40px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs text-[#141E19]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div>
            <label className="block text-[11px] font-bold text-[#141E19] mb-1">
              {isSr ? 'Web sajt / Link (https://...)' : 'Website / Target Link'}
            </label>
            <input
              type="url"
              maxLength={300}
              value={websiteUrl}
              onChange={(e) => setWebsiteUrl(e.target.value)}
              placeholder="https://vas-sajt.eu"
              className="min-h-[40px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs text-[#141E19]"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-[#141E19] mb-1">
              {selectedPlan === 'eu_tackle_shop'
                ? isSr
                  ? 'Grad i adresa radnje'
                  : 'City & Shop Address'
                : isSr
                  ? 'Grad / Regija'
                  : 'City / Region'}
            </label>
            <input
              type="text"
              maxLength={140}
              value={selectedPlan === 'eu_tackle_shop' ? address : city}
              onChange={(e) =>
                selectedPlan === 'eu_tackle_shop'
                  ? setAddress(e.target.value)
                  : setCity(e.target.value)
              }
              placeholder={selectedPlan === 'eu_tackle_shop' ? 'Beč, Hauptstraße 12' : 'Segedin, Mađarska'}
              className="min-h-[40px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs text-[#141E19]"
            />
          </div>
        </div>

        {/* Commercial lake specific fields */}
        {selectedPlan === 'eu_commercial_lake' && (
          <div className="rounded-xl border border-sky-200 bg-sky-50/60 p-3 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold text-sky-900 flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5" />
                {isSr ? 'Podaci o reviru / jezeru' : 'Commercial Lake Details'}
              </span>
              <button
                type="button"
                onClick={handleGrabGps}
                className="rounded-lg bg-white border border-sky-200 px-2 py-1 text-[10px] font-bold text-sky-800 hover:bg-sky-100"
              >
                {isSr ? 'Preuzmi GPS' : 'Use my GPS'}
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                step="any"
                value={gpsLat}
                onChange={(e) => setGpsLat(e.target.value)}
                placeholder="GPS Lat (npr. 46.253)"
                className="min-h-[38px] w-full rounded-xl border border-sky-200 bg-white px-2.5 text-xs"
              />
              <input
                type="number"
                step="any"
                value={gpsLng}
                onChange={(e) => setGpsLng(e.target.value)}
                placeholder="GPS Lng (npr. 20.141)"
                className="min-h-[38px] w-full rounded-xl border border-sky-200 bg-white px-2.5 text-xs"
              />
            </div>
            <input
              type="text"
              maxLength={240}
              value={fishSpecies}
              onChange={(e) => setFishSpecies(e.target.value)}
              placeholder={isSr ? 'Vrste riba (npr. Šaran 25kg+, Amur, Som, Štuka)' : 'Fish species'}
              className="min-h-[38px] w-full rounded-xl border border-sky-200 bg-white px-2.5 text-xs"
            />
            <input
              type="text"
              maxLength={240}
              value={permitPrices}
              onChange={(e) => setPermitPrices(e.target.value)}
              placeholder={isSr ? 'Cene dozvola (npr. Dnevna 25€, 24h 40€)' : 'Permit prices'}
              className="min-h-[38px] w-full rounded-xl border border-sky-200 bg-white px-2.5 text-xs"
            />
            <textarea
              rows={2}
              maxLength={600}
              value={lakeRules}
              onChange={(e) => setLakeRules(e.target.value)}
              placeholder={
                isSr
                  ? 'Pravila revira (Uhvati i pusti, kadica, broj štapova...)'
                  : 'Lake rules (C&R, unhooking mat, max rods...)'
              }
              className="w-full rounded-xl border border-sky-200 bg-white p-2.5 text-xs"
            />
          </div>
        )}

        <div>
          <label className="block text-[11px] font-bold text-[#141E19] mb-1">
            {isSr ? 'Opis ponude / delatnosti *' : 'Offer / Description *'}
          </label>
          <textarea
            rows={3}
            required
            maxLength={1200}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder={
              isSr
                ? 'Ukratko opišite ponudu, asortiman, pogodnosti za ribolovce ili promotivnu poruku za baner...'
                : 'Describe your offer, products, benefits for anglers or banner message...'
            }
            className="w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] p-2.5 text-xs text-[#141E19]"
          />
        </div>

        {/* High-res Banner / Photo upload */}
        <div className="space-y-2">
          <label className="inline-flex min-h-[40px] w-full items-center justify-center gap-2 rounded-xl border border-dashed border-[#134E3A]/40 bg-[#F7F8F5] px-3 text-xs font-bold text-[#134E3A] hover:bg-[#ECFDF5] cursor-pointer">
            <Upload className="h-4 w-4" />
            <span>
              {bannerImageDataUrl
                ? isSr
                  ? 'Zameni baner / fotografiju'
                  : 'Replace banner / photo'
                : selectedPlan === 'eu_main_patron' || selectedPlan === 'eu_site_sponsor'
                  ? isSr
                    ? 'Postavi baner visoke rezolucije *'
                    : 'Upload high-resolution banner *'
                  : isSr
                    ? 'Postavi fotografiju / logo (preporučeno)'
                    : 'Upload photo / logo (recommended)'}
            </span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleImageUpload}
              className="sr-only"
            />
          </label>
          {bannerImageDataUrl && (
            <div className="flex items-center gap-2.5 rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] p-2">
              <img
                src={bannerImageDataUrl}
                alt="Pregled banera"
                className="h-14 w-24 rounded-lg object-cover border border-[#DDE3DA]"
              />
              <div className="text-[11px] text-[#47554E] flex items-center gap-1.5">
                <ImageIcon className="h-3.5 w-3.5 text-[#134E3A]" />
                <span>{isSr ? 'Slika je spremna za AI i Admin proveru.' : 'Image ready for review.'}</span>
              </div>
            </div>
          )}
        </div>

        {/* Total summary + Submit */}
        <div className="flex items-center justify-between rounded-xl bg-[#F7F8F5] border border-[#DDE3DA] px-3 py-2 text-xs">
          <span className="text-[#47554E] font-medium">
            {isSr ? 'Iznos nakon Admin odobrenja:' : 'Amount after Admin approval:'}
          </span>
          <strong className="text-sm font-black text-[#134E3A]">
            {totalEur} EUR + PDV
          </strong>
        </div>

        <button
          type="submit"
          disabled={busyKey === 'submit_app'}
          className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#134E3A] px-4 text-xs font-bold text-white hover:bg-[#0F3F2F] disabled:opacity-60"
        >
          {busyKey === 'submit_app' ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <ShieldCheck className="h-4 w-4" />
          )}
          {isSr
            ? 'Pošalji prijavu na AI + Admin odobrenje (0 EUR sada)'
            : 'Submit for AI + Admin Approval (0 EUR now)'}
        </button>
      </form>

      {/* Voluntary Polar Donation Card (Pay What You Want) */}
      <div className="rounded-2xl border border-rose-200 bg-rose-50/70 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <Heart className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
          <div>
            <p className="text-xs font-extrabold text-rose-950">
              {isSr ? POLAR_PLANS.eu_donation.nameSr : POLAR_PLANS.eu_donation.nameEn}
            </p>
            <p className="text-[11px] text-rose-900/80">
              {isSr ? POLAR_PLANS.eu_donation.descriptionSr : POLAR_PLANS.eu_donation.descriptionEn}
            </p>
          </div>
        </div>
        <button
          type="button"
          disabled={busyKey === 'eu_donation'}
          onClick={() =>
            handleCheckoutAction('eu_donation', {
              planId: 'eu_donation',
              countryCode,
              quantity: 1,
            })
          }
          className="inline-flex min-h-[38px] shrink-0 items-center justify-center gap-1.5 rounded-xl bg-rose-600 px-3.5 text-xs font-bold text-white hover:bg-rose-700 disabled:opacity-60"
        >
          {busyKey === 'eu_donation' ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Heart className="h-3.5 w-3.5" />
          )}
          {isSr ? 'Doniraj po izboru' : 'Donate any amount'}
        </button>
      </div>

      {notice && (
        <div className="flex items-start gap-2 rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-950">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
          <span>{notice}</span>
        </div>
      )}
      {errorMsg && (
        <div className="rounded-xl bg-[#FEE2E2] px-3.5 py-2.5 text-xs font-medium text-[#991B1B]">
          {errorMsg}
        </div>
      )}
    </div>
  );
};
