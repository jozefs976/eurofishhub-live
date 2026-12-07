import React, { useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import {
  Camera,
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  Crown,
  Gift,
  Globe,
  Heart,
  Image as ImageIcon,
  KeyRound,
  Loader2,
  Lock,
  QrCode,
  ShieldCheck,
  Sparkles,
  Upload,
  X,
} from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import { AppSiteSettings, EuBillingRequest, UserAccountRole } from '../types/fishing';
import { PolarPlanId } from '../config/polarPlans';
import {
  buildNbsIpsQrString,
  buildPaymentReferenceCode,
  getAnnualPlanPricing,
} from '../utils/billingUtils';
import { compressImageFile } from '../utils/imageUtils';
import { EuPolarApplicationDraft, EuPolarBillingPanel } from './EuPolarBillingPanel';

interface PremiumUpgradeModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab?: 'premium' | 'donation' | 'eu_polar';
  reasonMessage?: string | null;
  isSignedIn: boolean;
  userId?: string | null;
  userEmail?: string | null;
  userName?: string | null;
  accountRole: UserAccountRole;
  countryCode: string;
  siteSettings: AppSiteSettings;
  trialDaysLeft?: number | null;
  hasActivePremium?: boolean;
  premiumPermanent?: boolean;
  premiumUntilMs?: number | null;
  euBillingRequests?: EuBillingRequest[];
  onOpenAuth?: () => void;
  onRedeemFreeCode: (code: string) => Promise<string>;
  onSubmitBankPayment: (payload: {
    kind: 'premium' | 'donation';
    amount: number;
    currency: 'RSD' | 'EUR';
    referenceCode: string;
    payerNote?: string;
    receiptImageDataUrl?: string;
    aiCheckStatus?: 'unverified' | 'matched' | 'mismatch' | 'unclear';
    aiCheckSummary?: string;
  }) => Promise<void>;
  onGetAuthToken?: () => Promise<string | null>;
  onStartPolarCheckout?: (params: {
    planId: PolarPlanId;
    countryCode: string;
    requestId?: string;
    competitionId?: string;
    quantity?: number;
  }) => Promise<{ ok: boolean; message?: string }>;
  onSubmitEuRequest?: (draft: EuPolarApplicationDraft) => Promise<void>;
}

const DONATION_PRESETS_RSD = [300, 500, 1000, 2000];

export const PremiumUpgradeModal: React.FC<PremiumUpgradeModalProps> = ({
  isOpen,
  onClose,
  initialTab = 'premium',
  reasonMessage,
  isSignedIn,
  userId,
  userEmail,
  accountRole,
  countryCode,
  siteSettings,
  trialDaysLeft,
  hasActivePremium = false,
  premiumPermanent = false,
  premiumUntilMs,
  euBillingRequests = [],
  onOpenAuth,
  onRedeemFreeCode,
  onSubmitBankPayment,
  onGetAuthToken,
  onStartPolarCheckout,
  onSubmitEuRequest,
}) => {
  const { lang } = useI18n();
  const isSr = lang === 'sr';

  const [tab, setTab] = useState<'premium' | 'donation' | 'eu_polar'>(initialTab);
  const [freeCode, setFreeCode] = useState('');
  const [codeBusy, setCodeBusy] = useState(false);
  const [codeMsg, setCodeMsg] = useState<string | null>(null);
  const [codeErr, setCodeErr] = useState<string | null>(null);

  const [referenceCode, setReferenceCode] = useState(() =>
    buildPaymentReferenceCode(userId || undefined, 'premium')
  );
  const [donationAmount, setDonationAmount] = useState<number>(500);
  const [donationRef, setDonationRef] = useState(() =>
    buildPaymentReferenceCode(userId || undefined, 'donation')
  );
  const [payerNote, setPayerNote] = useState('');
  const [receiptDataUrl, setReceiptDataUrl] = useState<string>('');
  const [aiStatus, setAiStatus] = useState<'unverified' | 'matched' | 'mismatch' | 'unclear'>(
    'unverified'
  );
  const [aiSummary, setAiSummary] = useState<string>('');
  const [verifyingReceipt, setVerifyingReceipt] = useState(false);
  const [submittingPayment, setSubmittingPayment] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState<string | null>(null);
  const [paymentError, setPaymentError] = useState<string | null>(null);

  const [polarBusy, setPolarBusy] = useState(false);
  const [polarInfo, setPolarInfo] = useState<string | null>(null);

  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const pricing = useMemo(
    () => getAnnualPlanPricing(accountRole, countryCode),
    [accountRole, countryCode]
  );

  const recipientName = siteSettings.serbiaBankRecipient?.trim() || 'EuroFishHub';
  const bankAccount = siteSettings.serbiaBankAccount?.trim() || '';
  const paymentPurpose =
    tab === 'donation'
      ? siteSettings.serbiaDonationPurpose?.trim() || 'Donacija za podrsku EuroFishHub'
      : siteSettings.serbiaPaymentPurpose?.trim() || `EuroFishHub Premium ${accountRole}`;

  const activeAmountRsd = tab === 'donation' ? Math.max(100, donationAmount || 500) : pricing.amount;
  const activeRef = tab === 'donation' ? donationRef : referenceCode;

  useEffect(() => {
    if (isOpen) {
      setTab(initialTab);
      setPaymentSuccess(null);
      setPaymentError(null);
      setCodeMsg(null);
      setCodeErr(null);
      setPolarInfo(null);
      setReferenceCode(buildPaymentReferenceCode(userId || undefined, 'premium'));
      setDonationRef(buildPaymentReferenceCode(userId || undefined, 'donation'));
    }
  }, [isOpen, initialTab, userId]);

  useEffect(() => {
    if (!isOpen) return;
    if (!bankAccount || (!pricing.isSerbia && tab === 'premium')) {
      setQrDataUrl('');
      return;
    }
    const ipsString = buildNbsIpsQrString({
      recipientAccount: bankAccount,
      recipientName,
      amountRsd: activeAmountRsd,
      purpose: paymentPurpose,
      referenceCode: activeRef,
    });
    let cancelled = false;
    QRCode.toDataURL(ipsString, {
      width: 220,
      margin: 1,
      errorCorrectionLevel: 'M',
      color: { dark: '#141E19', light: '#FFFFFF' },
    })
      .then((url) => {
        if (!cancelled) setQrDataUrl(url);
      })
      .catch(() => {
        if (!cancelled) setQrDataUrl('');
      });
    return () => {
      cancelled = true;
    };
  }, [isOpen, bankAccount, recipientName, activeAmountRsd, paymentPurpose, activeRef, pricing.isSerbia, tab]);

  if (!isOpen) return null;

  const copyValue = async (val: string, key: string) => {
    try {
      await navigator.clipboard.writeText(val);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey((cur) => (cur === key ? null : cur)), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleRedeemCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setCodeErr(null);
    setCodeMsg(null);
    if (!isSignedIn) {
      onOpenAuth?.();
      return;
    }
    const clean = freeCode.trim().toUpperCase();
    if (clean.length < 6) {
      setCodeErr(isSr ? 'Unesite ispravan VIP ili promo kod.' : 'Enter a valid VIP or promo code.');
      return;
    }
    setCodeBusy(true);
    try {
      const msg = await onRedeemFreeCode(clean);
      setCodeMsg(msg);
      setFreeCode('');
    } catch (err) {
      setCodeErr(err instanceof Error ? err.message : 'Greška pri aktivaciji koda.');
    } finally {
      setCodeBusy(false);
    }
  };

  const handleReceiptUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPaymentError(null);
    setAiStatus('unverified');
    setAiSummary('');
    try {
      const compressed = await compressImageFile(file, 900, 0.72);
      setReceiptDataUrl(compressed);

      if (onGetAuthToken) {
        const token = await onGetAuthToken();
        if (token) {
          setVerifyingReceipt(true);
          try {
            const resp = await fetch('/api/payments/verify-receipt', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${token}`,
              },
              body: JSON.stringify({
                imageDataUrl: compressed,
                expectedAccount: bankAccount,
                expectedAmount: activeAmountRsd,
                expectedReference: activeRef,
                lang,
              }),
            });
            const data = (await resp.json()) as {
              status?: 'unverified' | 'matched' | 'mismatch' | 'unclear';
              summary?: string;
            };
            if (data.status) setAiStatus(data.status);
            if (data.summary) setAiSummary(data.summary);
          } catch {
            // Keep unverified; Admin/Agent will check manually
          } finally {
            setVerifyingReceipt(false);
          }
        }
      }
    } catch {
      setPaymentError(
        isSr ? 'Nije uspelo učitavanje slike uplatnice.' : 'Failed to load receipt image.'
      );
    }
  };

  const handleConfirmBankPayment = async () => {
    setPaymentError(null);
    setPaymentSuccess(null);
    if (!isSignedIn) {
      onOpenAuth?.();
      return;
    }
    setSubmittingPayment(true);
    try {
      await onSubmitBankPayment({
        kind: tab === 'donation' ? 'donation' : 'premium',
        amount: activeAmountRsd,
        currency: 'RSD',
        referenceCode: activeRef,
        payerNote: payerNote.trim() || undefined,
        receiptImageDataUrl: receiptDataUrl || undefined,
        aiCheckStatus: aiStatus,
        aiCheckSummary: aiSummary || undefined,
      });
      const instantAiActivated =
        tab === 'premium' &&
        aiStatus === 'matched' &&
        Boolean(receiptDataUrl) &&
        siteSettings.aiAutoApprovePayments !== false;
      setPaymentSuccess(
        tab === 'donation'
          ? isSr
            ? 'Hvala od srca na podršci EuroFishHub zajednici! Tvoja donacija je evidentirana.'
            : 'Thank you for supporting EuroFishHub! Your donation has been recorded.'
          : instantAiActivated
            ? isSr
              ? 'AI agent je potvrdio uplatnicu i odmah aktivirao tvoj Godišnji Premium nalog (365 dana)! Sve opcije su otključane.'
              : 'AI agent verified your receipt and immediately activated Annual Premium (365 days)!'
            : isSr
              ? 'Potvrda uplate je poslata! Čim se uplata proveri (do 2 radna dana bez uplatnice, ili odmah nakon provere slike), nalog postaje Godišnji Premium (365 dana).'
              : 'Payment confirmation submitted! Once verified, your account upgrades to Annual Premium (365 days).'
      );
      setReceiptDataUrl('');
      setPayerNote('');
    } catch (err) {
      setPaymentError(err instanceof Error ? err.message : 'Greška pri slanju potvrde.');
    } finally {
      setSubmittingPayment(false);
    }
  };

  const handlePolarCheckout = async () => {
    setPolarInfo(null);
    setPaymentError(null);
    if (!isSignedIn) {
      onOpenAuth?.();
      return;
    }
    setPolarBusy(true);
    try {
      const token = onGetAuthToken ? await onGetAuthToken() : null;
      if (!token) {
        onOpenAuth?.();
        return;
      }
      const resp = await fetch('/api/payments/polar-checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          accountRole,
          countryCode,
        }),
      });
      const data = (await resp.json()) as {
        ok?: boolean;
        configured?: boolean;
        checkoutUrl?: string;
        message?: string;
        error?: string;
      };
      if (data.ok && data.checkoutUrl) {
        window.location.assign(data.checkoutUrl);
      } else {
        setPolarInfo(
          data.message ||
            data.error ||
            (isSr
              ? 'Polar.sh online naplata za EU biće aktivna čim Admin poveže nalog.'
              : 'Polar.sh EU checkout will become active once configured by Admin.')
        );
      }
    } catch {
      setPaymentError(
        isSr ? 'Greška pri povezivanju na Polar.sh.' : 'Error connecting to Polar.sh checkout.'
      );
    } finally {
      setPolarBusy(false);
    }
  };

  const premiumExpiryLabel = premiumPermanent
    ? isSr
      ? 'Trajni VIP Premium'
      : 'Lifetime VIP Premium'
    : premiumUntilMs && premiumUntilMs > Date.now()
      ? new Date(premiumUntilMs).toLocaleDateString(isSr ? 'sr-RS' : 'en-GB')
      : null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-xs sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-3xl sm:p-6 space-y-4">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[#EEF2EC] pb-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#134E3A] text-white">
              {tab === 'donation' ? (
                <Heart className="h-5 w-5 text-rose-300" aria-hidden="true" />
              ) : (
                <Crown className="h-5 w-5 text-[#FCD34D]" aria-hidden="true" />
              )}
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-[#141E19]">
                {tab === 'donation'
                  ? isSr
                    ? 'Podrži EuroFishHub (Donacija)'
                    : 'Support EuroFishHub (Donation)'
                  : isSr
                    ? 'Pređi na godišnji Premium'
                    : 'Upgrade to Annual Premium'}
              </h2>
              <p className="text-xs text-[#5C6B63]">
                {tab === 'donation'
                  ? isSr
                    ? 'Dobrovoljna podrška razvoju i održavanju servera.'
                    : 'Voluntary support for servers and new fishing features.'
                  : isSr
                    ? '365 dana punog pristupa · svi tvoji podaci ostaju sačuvani.'
                    : '365 days of full access · all existing data stays intact.'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Zatvori"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-[#47554E] hover:bg-[#F7F8F5]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Tab switch: Premium (RS) vs EU Polar vs Donation */}
        <div className="grid grid-cols-3 gap-1 rounded-xl bg-[#EEF2EC] p-1">
          <button
            type="button"
            onClick={() => {
              setTab('premium');
              setPaymentSuccess(null);
              setPaymentError(null);
            }}
            className={`min-h-[38px] rounded-lg px-2 text-[11px] sm:text-xs font-bold flex items-center justify-center gap-1 transition-colors ${
              tab === 'premium' ? 'bg-[#134E3A] text-white' : 'text-[#47554E]'
            }`}
          >
            <Crown className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{isSr ? 'Srbija / Premium' : 'Annual Premium'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('eu_polar');
              setPaymentSuccess(null);
              setPaymentError(null);
            }}
            className={`min-h-[38px] rounded-lg px-2 text-[11px] sm:text-xs font-bold flex items-center justify-center gap-1 transition-colors ${
              tab === 'eu_polar' ? 'bg-[#134E3A] text-white' : 'text-[#47554E]'
            }`}
          >
            <Globe className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{isSr ? 'Evropa (EU)' : 'Europe (EU)'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('donation');
              setPaymentSuccess(null);
              setPaymentError(null);
            }}
            className={`min-h-[38px] rounded-lg px-2 text-[11px] sm:text-xs font-bold flex items-center justify-center gap-1 transition-colors ${
              tab === 'donation' ? 'bg-[#134E3A] text-white' : 'text-[#47554E]'
            }`}
          >
            <Heart className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{isSr ? 'Donacija' : 'Donate'}</span>
          </button>
        </div>

        {/* Contextual locked reason */}
        {reasonMessage && tab === 'premium' && (
          <div className="flex items-start gap-2.5 rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-950">
            <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[#D97706]" aria-hidden="true" />
            <span>{reasonMessage}</span>
          </div>
        )}

        {/* Current status summary */}
        {tab === 'premium' && (hasActivePremium || (trialDaysLeft != null && trialDaysLeft > 0)) && (
          <div className="flex items-center justify-between gap-2 rounded-xl border border-[#134E3A]/25 bg-[#ECFDF5] px-3.5 py-2.5 text-xs text-[#065F46]">
            <span className="flex items-center gap-1.5 font-semibold">
              <ShieldCheck className="h-4 w-4 shrink-0 text-[#134E3A]" aria-hidden="true" />
              {premiumExpiryLabel
                ? `${isSr ? 'Aktivno' : 'Active'}: ${premiumExpiryLabel}`
                : trialDaysLeft != null && trialDaysLeft > 0
                  ? isSr
                    ? `Probni period aktivan: još ${trialDaysLeft} dana punog pristupa`
                    : `Free trial active: ${trialDaysLeft} days remaining`
                  : isSr
                    ? 'DEMO režim aktivan: sve funkcije su besplatno otključane (30 dana promo kreće tek prelaskom na Premium)'
                    : 'DEMO mode active: all features are unlocked for free (30-day promo starts when switching to Premium)'}
            </span>
          </div>
        )}

        {tab === 'eu_polar' && onStartPolarCheckout && onSubmitEuRequest ? (
          <EuPolarBillingPanel
            isSignedIn={isSignedIn}
            isSr={isSr}
            userId={userId}
            userEmail={userEmail}
            defaultCountryCode={countryCode}
            myRequests={euBillingRequests.filter((r) => r.ownerId === userId)}
            onOpenAuth={onOpenAuth}
            onStartPolarCheckout={onStartPolarCheckout}
            onSubmitEuRequest={onSubmitEuRequest}
          />
        ) : tab === 'premium' ? (
          <>
            {/* Auto-detected role & country pricing card */}
            <div className="rounded-2xl border border-[#DDE3DA] bg-[#F7F8F5] p-4 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#5C6B63]">
                    {isSr ? 'Automatski obračun za tvoj nalog' : 'Auto-calculated for your account'}
                  </p>
                  <p className="text-sm font-bold text-[#141E19] mt-0.5">
                    {isSr ? pricing.tierLabelSr : pricing.tierLabelEn}
                  </p>
                </div>
                <div className="text-right">
                  <div className="font-display text-2xl font-black text-[#134E3A]">
                    {pricing.formattedPrice}
                  </div>
                  <div className="text-[11px] font-semibold text-[#5C6B63]">
                    {isSr ? '/ 365 dana' : '/ 365 days'} · {pricing.countryCode}
                  </div>
                </div>
              </div>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1 pt-2 border-t border-[#DDE3DA] text-[11px] text-[#47554E]">
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#134E3A] shrink-0" />
                  {isSr ? 'Čuvanje ulova i prihrane u Dnevniku' : 'Save catches & feeding logs'}
                </li>
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#134E3A] shrink-0" />
                  {isSr ? 'Telefoni, poruke i postavljanje oglasa' : 'Classifieds phones, chat & posting'}
                </li>
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#134E3A] shrink-0" />
                  {isSr ? 'AI saveti i 7-dnevna solunarna prognoza' : 'AI advice & 7-day solunar'}
                </li>
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#134E3A] shrink-0" />
                  {isSr ? 'Čet udruženja i prijave ribočuvarima' : 'Club chat & warden reports'}
                </li>
              </ul>
            </div>

            {/* SERBIA DIRECT BANK TRANSFER vs EU POLAR.SH */}
            {pricing.isSerbia ? (
              <div className="rounded-2xl border border-[#134E3A]/25 bg-white p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-xs font-extrabold text-[#141E19] flex items-center gap-1.5">
                    <QrCode className="h-4 w-4 text-[#134E3A]" aria-hidden="true" />
                    {isSr ? 'Direktna uplata na žiro račun (Srbija · NBS IPS QR)' : 'Serbia Bank Transfer (IPS QR)'}
                  </h3>
                  <span className="rounded-lg bg-[#ECFDF5] px-2 py-0.5 text-[10px] font-bold text-[#134E3A]">
                    RSD
                  </span>
                </div>

                {!bankAccount ? (
                  <p className="rounded-xl bg-[#F7F8F5] border border-[#DDE3DA] p-3 text-xs text-[#47554E]">
                    {isSr
                      ? 'Administrator trenutno podešava broj žiro računa u Admin panelu. Možeš koristiti besplatan VIP kod ispod.'
                      : 'Admin is currently setting up the bank account number. You can use a VIP code below.'}
                  </p>
                ) : (
                  <>
                    <div className="flex flex-col sm:flex-row items-center gap-4">
                      {qrDataUrl && (
                        <div className="shrink-0 rounded-2xl border border-[#DDE3DA] bg-white p-2 text-center shadow-xs">
                          <img
                            src={qrDataUrl}
                            alt="NBS IPS QR kod za uplatu"
                            className="h-36 w-36 object-contain"
                          />
                          <p className="mt-1 text-[10px] font-bold text-[#134E3A]">
                            NBS IPS Skeniraj m-bankingom
                          </p>
                        </div>
                      )}
                      <div className="w-full space-y-2 text-xs">
                        <div className="flex items-center justify-between gap-2 rounded-xl bg-[#F7F8F5] px-3 py-2">
                          <div className="min-w-0">
                            <span className="block text-[10px] text-[#5C6B63]">Primalac</span>
                            <strong className="text-[#141E19] break-words">{recipientName}</strong>
                          </div>
                        </div>
                        <div className="flex items-center justify-between gap-2 rounded-xl bg-[#F7F8F5] px-3 py-2">
                          <div className="min-w-0">
                            <span className="block text-[10px] text-[#5C6B63]">Broj žiro računa</span>
                            <strong className="font-mono text-[#141E19]">{bankAccount}</strong>
                          </div>
                          <button
                            type="button"
                            onClick={() => copyValue(bankAccount, 'acct')}
                            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#DDE3DA] bg-white text-[#134E3A] hover:bg-[#EEF2EC]"
                            title="Kopiraj račun"
                          >
                            {copiedKey === 'acct' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                          </button>
                        </div>
                        <div className="flex items-center justify-between gap-2 rounded-xl bg-[#F7F8F5] px-3 py-2">
                          <div className="min-w-0">
                            <span className="block text-[10px] text-[#5C6B63]">Poziv na broj / Svrha</span>
                            <strong className="font-mono text-[#134E3A]">{referenceCode}</strong>
                          </div>
                          <button
                            type="button"
                            onClick={() => copyValue(referenceCode, 'ref')}
                            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#DDE3DA] bg-white text-[#134E3A] hover:bg-[#EEF2EC]"
                            title="Kopiraj poziv na broj"
                          >
                            {copiedKey === 'ref' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Receipt camera / gallery upload + AI instant verification */}
                    <div className="space-y-2.5 border-t border-[#EEF2EC] pt-3">
                      <p className="rounded-xl border border-[#134E3A]/15 bg-[#F7F8F5] px-3 py-2 text-[11px] leading-relaxed text-[#47554E]">
                        {isSr
                          ? 'Pošalji ili slikaj uplatnicu radi momentalnog uključenja naloga (AI agent odmah čita i aktivira Premium). Bez uplatnice provera preko izvoda traje do 2 radna dana.'
                          : 'Upload or photograph your receipt for instant activation (AI verifies and activates Premium right away). Without a receipt, bank verification takes up to 2 business days.'}
                      </p>
                      <div className="flex flex-wrap items-center gap-2">
                        <label className="inline-flex min-h-[38px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#134E3A]/30 bg-[#ECFDF5] px-3 text-xs font-bold text-[#134E3A] hover:bg-[#D1FAE5] cursor-pointer whitespace-nowrap">
                          <Camera className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>{isSr ? 'Slikaj uplatnicu' : 'Take photo'}</span>
                          <input
                            type="file"
                            accept="image/*"
                            capture="environment"
                            onChange={handleReceiptUpload}
                            className="sr-only"
                          />
                        </label>
                        <label className="inline-flex min-h-[38px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs font-semibold text-[#141E19] hover:bg-[#EEF2EC] cursor-pointer whitespace-nowrap">
                          <Upload className="h-3.5 w-3.5 text-[#134E3A] shrink-0" aria-hidden="true" />
                          <span>
                            {receiptDataUrl
                              ? isSr
                                ? 'Zameni uplatnicu'
                                : 'Replace receipt'
                              : isSr
                                ? 'Postavi uplatnicu'
                                : 'Upload receipt'}
                          </span>
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            onChange={handleReceiptUpload}
                            className="sr-only"
                          />
                        </label>
                      </div>
                      {verifyingReceipt && (
                        <span className="flex items-center gap-1.5 text-[11px] font-semibold text-[#134E3A]">
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          {isSr ? 'AI agent proverava uplatnicu...' : 'AI agent checking receipt...'}
                        </span>
                      )}

                      {receiptDataUrl && (
                        <div className="flex items-center gap-2.5 rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] p-2">
                          <img
                            src={receiptDataUrl}
                            alt="Uplatnica"
                            className="h-12 w-12 rounded-lg object-cover border border-[#DDE3DA]"
                          />
                          <div className="min-w-0 flex-1 text-[11px]">
                            <div className="font-bold text-[#141E19] flex items-center gap-1">
                              <ImageIcon className="h-3.5 w-3.5 text-[#134E3A]" />
                              {aiStatus === 'matched'
                                ? isSr
                                  ? 'Agent je potvrdio podatke sa uplatnice'
                                  : 'Receipt details verified'
                                : isSr
                                  ? 'Uplatnica priložena'
                                  : 'Receipt attached'}
                            </div>
                            {aiSummary && <p className="text-[#47554E] truncate">{aiSummary}</p>}
                          </div>
                        </div>
                      )}

                      <input
                        type="text"
                        maxLength={180}
                        value={payerNote}
                        onChange={(e) => setPayerNote(e.target.value)}
                        placeholder={
                          isSr
                            ? 'Ime uplatilaca ili kratka napomena (opciono)'
                            : 'Payer name or short note (optional)'
                        }
                        className="min-h-[40px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs text-[#141E19]"
                      />

                      <button
                        type="button"
                        disabled={submittingPayment || verifyingReceipt}
                        onClick={handleConfirmBankPayment}
                        className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-[#134E3A] px-4 text-sm font-bold text-white hover:bg-[#0F3F2F] disabled:opacity-60"
                      >
                        {submittingPayment ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <CheckCircle2 className="h-4 w-4" />
                        )}
                        {isSr
                          ? `Uplatio sam (${pricing.formattedPrice}) — Aktiviraj Premium`
                          : `I have paid (${pricing.formattedPrice}) — Activate Premium`}
                      </button>
                    </div>
                  </>
                )}
              </div>
            ) : onStartPolarCheckout && onSubmitEuRequest ? (
              <EuPolarBillingPanel
                isSignedIn={isSignedIn}
                isSr={isSr}
                userId={userId}
                userEmail={userEmail}
                defaultCountryCode={countryCode}
                myRequests={euBillingRequests.filter((r) => r.ownerId === userId)}
                onOpenAuth={onOpenAuth}
                onStartPolarCheckout={onStartPolarCheckout}
                onSubmitEuRequest={onSubmitEuRequest}
              />
            ) : (
              /* EU Polar.sh Checkout */
              <div className="rounded-2xl border border-[#134E3A]/25 bg-white p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-xs font-extrabold text-[#141E19] flex items-center gap-1.5">
                    <CreditCard className="h-4 w-4 text-[#134E3A]" aria-hidden="true" />
                    {isSr ? 'EU Online Naplata (Polar.sh)' : 'EU Online Checkout (Polar.sh)'}
                  </h3>
                  <span className="rounded-lg bg-[#ECFDF5] px-2 py-0.5 text-[10px] font-bold text-[#134E3A]">
                    EUR · + PDV
                  </span>
                </div>
                <p className="text-xs text-[#47554E]">
                  {isSr
                    ? 'Cena za EU je 10 € + PDV za ribolovce i 20 € + PDV za organizacije/partnere (Polar.sh automatski obračunava PDV po državi). Nakon uplate nalog odmah postaje Godišnji Premium (365 dana).'
                    : 'EU pricing is 10 € + VAT for anglers and 20 € + VAT for organizations/partners (Polar.sh calculates local VAT automatically). Annual Premium activates immediately for 365 days.'}
                </p>
                <button
                  type="button"
                  disabled={polarBusy}
                  onClick={handlePolarCheckout}
                  className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-[#134E3A] px-4 text-sm font-bold text-white hover:bg-[#0F3F2F] disabled:opacity-60"
                >
                  {polarBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                  {isSr
                    ? `Pređi na godišnji Premium (${pricing.formattedPrice} + PDV)`
                    : `Upgrade to Annual Premium (${pricing.formattedPrice} + VAT)`}
                </button>
                {polarInfo && (
                  <p className="rounded-xl bg-amber-50 border border-amber-200 px-3 py-2 text-xs text-amber-900">
                    {polarInfo}
                  </p>
                )}
              </div>
            )}

            {paymentSuccess && (
              <div className="flex items-start gap-2 rounded-xl bg-[#ECFDF5] border border-[#134E3A]/30 px-3.5 py-2.5 text-xs font-medium text-[#065F46]">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{paymentSuccess}</span>
              </div>
            )}
            {paymentError && (
              <div className="rounded-xl bg-[#FEE2E2] px-3.5 py-2.5 text-xs font-medium text-[#991B1B]">
                {paymentError}
              </div>
            )}

            {/* "Imaš besplatan kod?" VIP / Promo code section */}
            <form
              onSubmit={handleRedeemCode}
              className="rounded-2xl border border-[#D97706]/35 bg-[#FFFBEB] p-4 space-y-2.5"
            >
              <div className="flex items-center gap-2 text-xs font-extrabold text-[#92400E]">
                <Gift className="h-4 w-4 shrink-0 text-[#D97706]" aria-hidden="true" />
                <span>{isSr ? 'Imaš besplatan kod?' : 'Have a free VIP / promo code?'}</span>
              </div>
              <p className="text-[11px] text-[#78350F]">
                {isSr
                  ? 'Unesi Admin VIP kod ili promo kod — Premium se aktivira odmah bez plaćanja.'
                  : 'Enter your Admin VIP or promo code to activate Premium immediately without payment.'}
              </p>
              <div className="flex gap-2">
                <input
                  type="text"
                  maxLength={40}
                  value={freeCode}
                  onChange={(e) => setFreeCode(e.target.value.toUpperCase())}
                  placeholder="EFH-VIP-XXXX"
                  className="min-h-[42px] flex-1 rounded-xl border border-[#FCD34D] bg-white px-3 font-mono text-xs font-bold uppercase tracking-wider text-[#141E19]"
                />
                <button
                  type="submit"
                  disabled={codeBusy || freeCode.trim().length < 6}
                  className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#D97706] px-4 text-xs font-extrabold text-white hover:bg-[#B45309] disabled:opacity-50"
                >
                  {codeBusy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <KeyRound className="h-3.5 w-3.5" />}
                  {isSr ? 'Aktiviraj' : 'Redeem'}
                </button>
              </div>
              {codeMsg && (
                <div className="rounded-xl bg-[#ECFDF5] px-3 py-2 text-xs font-semibold text-[#065F46]">
                  {codeMsg}
                </div>
              )}
              {codeErr && (
                <div className="rounded-xl bg-[#FEE2E2] px-3 py-2 text-xs font-medium text-[#991B1B]">
                  {codeErr}
                </div>
              )}
            </form>
          </>
        ) : (
          /* DONATION TAB */
          <div className="space-y-4">
            <div className="rounded-2xl border border-[#DDE3DA] bg-[#F7F8F5] p-4 space-y-3">
              <p className="text-xs leading-relaxed text-[#47554E]">
                {isSr
                  ? 'Ako voliš EuroFishHub i želiš da podržiš rad sajta, servere i dodavanje novih ribolovačkih alata, možeš uplatiti dobrovoljnu donaciju u iznosu po izboru.'
                  : 'If you enjoy EuroFishHub and want to support servers and new fishing tools, you can send a voluntary donation of any amount.'}
              </p>

              <div className="grid grid-cols-4 gap-2">
                {DONATION_PRESETS_RSD.map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => setDonationAmount(amt)}
                    className={`min-h-[40px] rounded-xl border text-xs font-bold transition-colors ${
                      donationAmount === amt
                        ? 'border-[#134E3A] bg-[#134E3A] text-white'
                        : 'border-[#DDE3DA] bg-white text-[#141E19] hover:bg-[#EEF2EC]'
                    }`}
                  >
                    {amt} RSD
                  </button>
                ))}
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#47554E]">
                  {isSr ? 'Ili unesi željeni iznos (RSD)' : 'Or enter custom amount (RSD)'}
                </label>
                <input
                  type="number"
                  min={100}
                  max={500000}
                  step={100}
                  value={donationAmount}
                  onChange={(e) => setDonationAmount(Math.max(100, Number(e.target.value) || 0))}
                  className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-sm font-bold text-[#141E19]"
                />
              </div>
            </div>

            {!bankAccount ? (
              <p className="rounded-xl bg-[#F7F8F5] border border-[#DDE3DA] p-3 text-xs text-[#47554E]">
                {isSr
                  ? 'Broj žiro računa za donacije uskoro će biti dostupan čim ga Admin unese u podešavanja.'
                  : 'Donation bank account details will appear once configured by Admin.'}
              </p>
            ) : (
              <div className="rounded-2xl border border-[#134E3A]/25 bg-white p-4 space-y-3">
                <div className="flex flex-col sm:flex-row items-center gap-4">
                  {qrDataUrl && (
                    <div className="shrink-0 rounded-2xl border border-[#DDE3DA] bg-white p-2 text-center">
                      <img
                        src={qrDataUrl}
                        alt="NBS IPS QR kod za donaciju"
                        className="h-36 w-36 object-contain"
                      />
                      <p className="mt-1 text-[10px] font-bold text-[#134E3A]">
                        NBS IPS QR Donacija
                      </p>
                    </div>
                  )}
                  <div className="w-full space-y-2 text-xs">
                    <div className="rounded-xl bg-[#F7F8F5] px-3 py-2">
                      <span className="block text-[10px] text-[#5C6B63]">Primalac</span>
                      <strong className="text-[#141E19]">{recipientName}</strong>
                    </div>
                    <div className="flex items-center justify-between gap-2 rounded-xl bg-[#F7F8F5] px-3 py-2">
                      <div>
                        <span className="block text-[10px] text-[#5C6B63]">Žiro račun</span>
                        <strong className="font-mono text-[#141E19]">{bankAccount}</strong>
                      </div>
                      <button
                        type="button"
                        onClick={() => copyValue(bankAccount, 'don_acct')}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#DDE3DA] bg-white text-[#134E3A]"
                      >
                        {copiedKey === 'don_acct' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                      </button>
                    </div>
                    <div className="rounded-xl bg-[#F7F8F5] px-3 py-2">
                      <span className="block text-[10px] text-[#5C6B63]">Svrha uplate</span>
                      <strong className="text-[#141E19]">{paymentPurpose}</strong>
                    </div>
                  </div>
                </div>

                {isSignedIn && (
                  <button
                    type="button"
                    disabled={submittingPayment}
                    onClick={handleConfirmBankPayment}
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#134E3A] px-4 text-xs font-bold text-white hover:bg-[#0F3F2F] disabled:opacity-60"
                  >
                    {submittingPayment ? <Loader2 className="h-4 w-4 animate-spin" /> : <Heart className="h-4 w-4 text-rose-300" />}
                    {isSr ? `Potvrdi donaciju (${activeAmountRsd} RSD)` : `Confirm donation (${activeAmountRsd} RSD)`}
                  </button>
                )}

                {paymentSuccess && (
                  <div className="rounded-xl bg-[#ECFDF5] border border-[#134E3A]/30 px-3.5 py-2.5 text-xs font-medium text-[#065F46]">
                    {paymentSuccess}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {userEmail && (
          <p className="text-center text-[11px] text-[#5C6B63]">
            {isSr ? 'Prijavljen nalog:' : 'Signed in as:'} <strong>{userEmail}</strong>
          </p>
        )}
      </div>
    </div>
  );
};
