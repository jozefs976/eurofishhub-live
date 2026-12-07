import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  Clock,
  Crown,
  ExternalLink,
  Globe,
  Heart,
  Loader2,
  MapPin,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Store,
  Waves,
  XCircle,
} from 'lucide-react';
import {
  EU_APPROVAL_PLAN_ORDER,
  EU_POLAR_COUNTRIES,
  POLAR_PLANS,
  calculatePolarPlanTotalEur,
} from '../config/polarPlans';
import {
  EuBillingPlanId,
  EuBillingRequest,
  EuDonationRecord,
  PolarWebhookStatusInfo,
} from '../types/fishing';

interface AdminEuPolarTabProps {
  euRequests: EuBillingRequest[];
  euDonations: EuDonationRecord[];
  onModerateEuRequest: (
    requestId: string,
    decision: 'approved_for_payment' | 'rejected' | 'canceled',
    adminNote?: string
  ) => Promise<void>;
}

const CATEGORY_META: Partial<
  Record<EuBillingPlanId, { label: string; priceTag: string; icon: React.ReactNode }>
> = {
  eu_main_patron: {
    label: 'Glavni pokrovitelji (Glavni baner)',
    priceTag: '50 EUR/mes + PDV',
    icon: <Crown className="h-4 w-4 text-amber-600" />,
  },
  eu_site_sponsor: {
    label: 'Sponzori sajta',
    priceTag: '30 EUR/mes + PDV',
    icon: <Sparkles className="h-4 w-4 text-emerald-700" />,
  },
  eu_tackle_shop: {
    label: 'Prodavnice ribolovačke opreme',
    priceTag: '15 EUR/mes + PDV',
    icon: <Store className="h-4 w-4 text-sky-700" />,
  },
  eu_commercial_lake: {
    label: 'Privredni reviri i jezera',
    priceTag: '20 EUR/mes + PDV',
    icon: <Waves className="h-4 w-4 text-blue-700" />,
  },
  eu_organization: {
    label: 'Organizacije, udruženja i savezi',
    priceTag: '20 EUR/god + PDV',
    icon: <Building2 className="h-4 w-4 text-teal-700" />,
  },
};

function safeUrl(raw?: string): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  return /^https?:\/\/[^\s]+$/i.test(trimmed) ? trimmed : null;
}

export const AdminEuPolarTab: React.FC<AdminEuPolarTabProps> = ({
  euRequests,
  euDonations,
  onModerateEuRequest,
}) => {
  const [selectedCountry, setSelectedCountry] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending_review' | 'approved_for_payment' | 'active' | 'rejected'>('all');
  const [subView, setSubView] = useState<'requests' | 'active_subs' | 'donations' | 'webhook'>('requests');
  const [adminNotesById, setAdminNotesById] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);
  const [actionMsg, setActionMsg] = useState<string | null>(null);

  const [webhookStatus, setWebhookStatus] = useState<PolarWebhookStatusInfo | null>(null);
  const [loadingWebhook, setLoadingWebhook] = useState(false);

  const fetchWebhookStatus = async () => {
    setLoadingWebhook(true);
    try {
      const resp = await fetch('/api/polar-webhook');
      if (resp.ok) {
        const data = (await resp.json()) as PolarWebhookStatusInfo;
        setWebhookStatus(data);
      }
    } catch {
      // ignore network error
    } finally {
      setLoadingWebhook(false);
    }
  };

  useEffect(() => {
    fetchWebhookStatus();
  }, []);

  // Count pending_review per country
  const pendingByCountry = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const r of euRequests) {
      if (r.status === 'pending_review') {
        const cc = (r.countryCode || 'EU').toUpperCase();
        counts[cc] = (counts[cc] || 0) + 1;
      }
    }
    return counts;
  }, [euRequests]);

  const totalPendingAll = useMemo(
    () => euRequests.filter((r) => r.status === 'pending_review').length,
    [euRequests]
  );

  const activeEuRequests = useMemo(() => {
    const now = Date.now();
    return euRequests.filter((r) => {
      if (r.status !== 'active' && r.status !== 'published') return false;
      if (r.expiresAtMs && r.expiresAtMs <= now) return false;
      if (r.expiresAtIso) {
        const parsed = Date.parse(r.expiresAtIso);
        if (Number.isFinite(parsed) && parsed <= now) return false;
      }
      return selectedCountry === 'ALL' || r.countryCode.toUpperCase() === selectedCountry;
    });
  }, [euRequests, selectedCountry]);

  const filteredRequests = useMemo(() => {
    return euRequests.filter((r) => {
      const matchesCountry =
        selectedCountry === 'ALL' || r.countryCode.toUpperCase() === selectedCountry;
      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'active'
          ? r.status === 'active' || r.status === 'published'
          : r.status === statusFilter);
      return matchesCountry && matchesStatus;
    });
  }, [euRequests, selectedCountry, statusFilter]);

  const filteredDonations = useMemo(() => {
    if (selectedCountry === 'ALL') return euDonations;
    return euDonations.filter((d) => (d.countryCode || 'EU').toUpperCase() === selectedCountry);
  }, [euDonations, selectedCountry]);

  const handleModerate = async (
    requestId: string,
    decision: 'approved_for_payment' | 'rejected' | 'canceled'
  ) => {
    setActionMsg(null);
    setBusyId(`${requestId}_${decision}`);
    try {
      await onModerateEuRequest(requestId, decision, adminNotesById[requestId]?.trim() || undefined);
      setActionMsg(
        decision === 'approved_for_payment'
          ? 'Zahtev je odobren za naplatu! Korisniku je na profilu otključano dugme za Polar.sh plaćanje (+ PDV).'
          : decision === 'rejected'
            ? 'Zahtev je odbijen.'
            : 'Aktivna EU pozicija je povučena / deaktivirana.'
      );
    } catch (err) {
      setActionMsg(err instanceof Error ? err.message : 'Greška pri ažuriranju zahteva.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-4">
      {/* Header Banner */}
      <div className="rounded-2xl border border-[#134E3A]/25 bg-gradient-to-r from-[#134E3A] to-[#0F3F2F] p-4 text-white">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#FCD34D]">
              <Globe className="h-4 w-4" />
              <span>Odvojeno od Srbije · Polar.sh Merchant of Record</span>
            </div>
            <h3 className="mt-1 font-display text-lg font-extrabold">
              Evropa (EU) — Polar Naplata i Odobrenja
            </h3>
            <p className="mt-0.5 text-xs text-white/85">
              Pregledaj EU prijave po državama i kategorijama, proveri AI ocenu i odobri za naplatu
              (+ PDV). Polar automatski obračunava PDV i aktivira poziciju po uplati.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="rounded-xl bg-amber-400/20 border border-amber-300/40 px-2.5 py-1 font-bold text-[#FCD34D]">
              Na čekanju: {totalPendingAll}
            </span>
            <span className="rounded-xl bg-emerald-400/20 border border-emerald-300/40 px-2.5 py-1 font-bold text-emerald-200">
              Aktivne EU: {euRequests.filter((r) => r.status === 'active').length}
            </span>
            <span className="rounded-xl bg-rose-400/20 border border-rose-300/40 px-2.5 py-1 font-bold text-rose-200">
              Donacije: {euDonations.length}
            </span>
          </div>
        </div>
      </div>

      {/* Country Cards Strip with Flag + Pending Badge */}
      <div className="rounded-2xl border border-[#DDE3DA] bg-[#F7F8F5] p-3 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#47554E]">
            Izaberi EU državu ({selectedCountry === 'ALL' ? 'Sve EU države' : selectedCountry})
          </span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedCountry('ALL')}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors ${
              selectedCountry === 'ALL'
                ? 'border-[#134E3A] bg-[#134E3A] text-white'
                : 'border-[#DDE3DA] bg-white text-[#141E19] hover:bg-[#ECFDF5]'
            }`}
          >
            <span>🇪🇺</span>
            <span>Sve EU države</span>
            {totalPendingAll > 0 && (
              <span className="rounded-md bg-amber-400 px-1.5 py-0.5 text-[10px] font-black text-[#141E19]">
                {totalPendingAll}
              </span>
            )}
          </button>

          {EU_POLAR_COUNTRIES.map((c) => {
            const pendingCount = pendingByCountry[c.code] || 0;
            const totalForCountry = euRequests.filter(
              (r) => r.countryCode.toUpperCase() === c.code
            ).length;
            const active = selectedCountry === c.code;
            return (
              <button
                key={c.code}
                type="button"
                onClick={() => setSelectedCountry(c.code)}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? 'border-[#134E3A] bg-[#134E3A] text-white'
                    : pendingCount > 0
                      ? 'border-amber-300 bg-amber-50 text-[#141E19] hover:bg-amber-100'
                      : 'border-[#DDE3DA] bg-white text-[#47554E] hover:bg-[#EEF2EC]'
                }`}
              >
                <span>{c.flag}</span>
                <span>{c.nameSr}</span>
                {pendingCount > 0 ? (
                  <span className="rounded-md bg-amber-500 px-1.5 py-0.5 text-[10px] font-black text-white">
                    {pendingCount}
                  </span>
                ) : totalForCountry > 0 ? (
                  <span className="rounded-md bg-black/10 px-1.5 py-0.5 text-[10px] font-bold">
                    {totalForCountry}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
      </div>

      {/* Sub-view Switcher */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 rounded-xl bg-[#EEF2EC] p-1">
        <button
          type="button"
          onClick={() => setSubView('requests')}
          className={`min-h-[36px] rounded-lg px-2 text-xs font-bold transition-colors ${
            subView === 'requests' ? 'bg-[#134E3A] text-white' : 'text-[#47554E]'
          }`}
        >
          Zahtevi po kategorijama ({filteredRequests.length})
        </button>
        <button
          type="button"
          onClick={() => setSubView('active_subs')}
          className={`min-h-[36px] rounded-lg px-2 text-xs font-bold transition-colors ${
            subView === 'active_subs' ? 'bg-[#134E3A] text-white' : 'text-[#47554E]'
          }`}
        >
          Aktivne EU pretplate ({activeEuRequests.length})
        </button>
        <button
          type="button"
          onClick={() => setSubView('donations')}
          className={`min-h-[36px] rounded-lg px-2 text-xs font-bold transition-colors ${
            subView === 'donations' ? 'bg-[#134E3A] text-white' : 'text-[#47554E]'
          }`}
        >
          Donacije ({filteredDonations.length})
        </button>
        <button
          type="button"
          onClick={() => setSubView('webhook')}
          className={`min-h-[36px] rounded-lg px-2 text-xs font-bold transition-colors ${
            subView === 'webhook' ? 'bg-[#134E3A] text-white' : 'text-[#47554E]'
          }`}
        >
          Polar Webhook status
        </button>
      </div>

      {actionMsg && (
        <div className="rounded-xl border border-[#134E3A]/30 bg-[#ECFDF5] px-3.5 py-2.5 text-xs font-semibold text-[#065F46]">
          {actionMsg}
        </div>
      )}

      {/* SUBVIEW 1: Requests grouped by the 5 EU categories */}
      {subView === 'requests' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                ['all', 'Svi statusi'],
                ['pending_review', 'Na čekanju (AI + Admin)'],
                ['approved_for_payment', 'Odobreno — čeka uplatu'],
                ['active', 'Aktivno / Plaćeno'],
                ['rejected', 'Odbijeno'],
              ] as const
            ).map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                onClick={() => setStatusFilter(k)}
                className={`rounded-lg border px-2.5 py-1 text-[11px] font-bold ${
                  statusFilter === k
                    ? 'border-[#134E3A] bg-[#134E3A] text-white'
                    : 'border-[#DDE3DA] bg-white text-[#47554E]'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>

          {EU_APPROVAL_PLAN_ORDER.map((planKey) => {
            const typedPlan = planKey as EuBillingPlanId;
            const items = filteredRequests.filter((r) => r.planId === typedPlan);
            const meta = CATEGORY_META[typedPlan];
            if (!meta) return null;
            const pendingCount = items.filter((r) => r.status === 'pending_review').length;

            return (
              <div
                key={typedPlan}
                className="rounded-2xl border border-[#DDE3DA] bg-white p-3.5 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EEF2EC] pb-2">
                  <div className="flex items-center gap-2">
                    {meta.icon}
                    <h4 className="text-sm font-extrabold text-[#141E19]">{meta.label}</h4>
                    <span className="rounded-md bg-[#F7F8F5] border border-[#DDE3DA] px-2 py-0.5 text-[10px] font-bold text-[#134E3A]">
                      {meta.priceTag}
                    </span>
                  </div>
                  <div className="text-[11px] font-bold text-[#5C6B63]">
                    Ukupno: {items.length}
                    {pendingCount > 0 && (
                      <span className="ml-2 rounded-md bg-amber-100 px-1.5 py-0.5 text-amber-900">
                        Novih: {pendingCount}
                      </span>
                    )}
                  </div>
                </div>

                {items.length === 0 ? (
                  <p className="text-xs text-[#5C6B63]">
                    Nema zahteva u ovoj kategoriji za izabrani filter.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {items.map((req) => {
                      const flag =
                        EU_POLAR_COUNTRIES.find((c) => c.code === req.countryCode)?.flag || '🇪🇺';
                      const months = req.monthsCount || 1;
                      const totalEur =
                        req.totalEurExclVat ?? calculatePolarPlanTotalEur(req.planId, months);
                      const linkHref = safeUrl(req.websiteUrl);

                      return (
                        <div
                          key={req.id}
                          className="rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] p-3 space-y-2.5 text-xs"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div className="min-w-0">
                              <div className="font-extrabold text-sm text-[#141E19]">
                                {flag} {req.title}
                              </div>
                              <div className="text-[11px] text-[#5C6B63]">
                                {req.countryName} ({req.countryCode})
                                {req.city ? ` · ${req.city}` : ''}
                                {req.address ? ` · ${req.address}` : ''} ·{' '}
                                <strong className="text-[#134E3A]">
                                  {totalEur} EUR + PDV
                                  {POLAR_PLANS[req.planId]?.supportsMonthsQuantity
                                    ? ` (${months} mes.)`
                                    : ' (godišnje)'}
                                </strong>
                              </div>
                              <div className="text-[11px] text-[#47554E]">
                                Podnosilac: <strong>{req.ownerName || req.ownerEmail || req.ownerId}</strong>
                                {req.contactInfo ? ` · Kontakt: ${req.contactInfo}` : ''}
                              </div>
                            </div>

                            <span
                              className={`rounded-lg px-2 py-0.5 text-[10px] font-bold ${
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
                                ? 'Na čekanju'
                                : req.status === 'approved_for_payment'
                                  ? 'Odobreno za naplatu'
                                  : req.status === 'active' || req.status === 'published'
                                    ? 'Aktivno / Objavljeno'
                                    : req.status === 'rejected'
                                      ? 'Odbijeno'
                                      : 'Otkazano / Isteklo'}
                            </span>
                          </div>

                          {(req.status === 'active' || req.status === 'published') && (
                            <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold text-[#134E3A]">
                              <span className="rounded-md border border-[#DDE3DA] bg-white px-2 py-0.5 tabular-nums">
                                Prikazi: {req.impressionsCount || 0}
                              </span>
                              <span className="rounded-md border border-[#DDE3DA] bg-white px-2 py-0.5 tabular-nums">
                                Klikovi: {req.clicksCount || 0}
                              </span>
                            </div>
                          )}

                          {/* Banner / photo preview + Offer details */}
                          <div className="flex flex-col sm:flex-row gap-3">
                            {req.bannerImageDataUrl && (
                              <div className="flex h-24 w-full sm:w-44 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#DDE3DA] bg-white p-1">
                                <img
                                  src={req.bannerImageDataUrl}
                                  alt={req.title}
                                  className="max-h-full max-w-full object-contain"
                                />
                              </div>
                            )}
                            <div className="space-y-1.5 flex-1 min-w-0">
                              <p className="text-xs text-[#141E19] whitespace-pre-line">
                                {req.description}
                              </p>
                              {linkHref && (
                                <a
                                  href={linkHref}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 text-[11px] font-bold text-[#134E3A] underline"
                                >
                                  <ExternalLink className="h-3 w-3" />
                                  {linkHref}
                                </a>
                              )}
                              {req.planId === 'eu_commercial_lake' && (
                                <div className="rounded-lg bg-white border border-[#DDE3DA] p-2 space-y-0.5 text-[11px] text-[#47554E]">
                                  {req.gpsLat != null && req.gpsLng != null && (
                                    <div className="flex items-center gap-1">
                                      <MapPin className="h-3 w-3 text-sky-700" />
                                      <span>
                                        GPS: {req.gpsLat}, {req.gpsLng}
                                      </span>
                                    </div>
                                  )}
                                  {req.fishSpecies && (
                                    <div>
                                      <strong>Ribe:</strong> {req.fishSpecies}
                                    </div>
                                  )}
                                  {req.permitPrices && (
                                    <div>
                                      <strong>Dozvole:</strong> {req.permitPrices}
                                    </div>
                                  )}
                                  {req.lakeRules && (
                                    <div>
                                      <strong>Pravila:</strong> {req.lakeRules}
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>
                          </div>

                          {/* AI Pre-review Card */}
                          <div
                            className={`rounded-xl border px-3 py-2 text-[11px] flex items-start gap-2 ${
                              req.aiReviewVerdict === 'flagged'
                                ? 'border-rose-300 bg-rose-50 text-rose-950'
                                : req.aiReviewVerdict === 'recommended'
                                  ? 'border-emerald-300 bg-emerald-50 text-emerald-950'
                                  : 'border-amber-300 bg-amber-50 text-amber-950'
                            }`}
                          >
                            {req.aiReviewVerdict === 'flagged' ? (
                              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                            ) : req.aiReviewVerdict === 'recommended' ? (
                              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                            ) : (
                              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                            )}
                            <div>
                              <span className="font-extrabold">
                                AI pred-provera
                                {typeof req.aiReviewScore === 'number'
                                  ? ` (${req.aiReviewScore}/100)`
                                  : ''}
                                :
                              </span>{' '}
                              <span>
                                {req.aiReviewNote || 'AI analiza u toku ili nije dostupna.'}
                              </span>
                            </div>
                          </div>

                          {/* Admin decision controls */}
                          {(req.status === 'pending_review' ||
                            req.status === 'approved_for_payment' ||
                            req.status === 'active' ||
                            req.status === 'published') && (
                            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 pt-1">
                              <input
                                type="text"
                                maxLength={240}
                                value={adminNotesById[req.id] ?? req.adminNote ?? ''}
                                onChange={(e) =>
                                  setAdminNotesById((prev) => ({
                                    ...prev,
                                    [req.id]: e.target.value,
                                  }))
                                }
                                placeholder="Kratka admin napomena (opciono, vidljiva korisniku)"
                                className="min-h-[36px] flex-1 rounded-xl border border-[#DDE3DA] bg-white px-3 text-xs text-[#141E19]"
                              />
                              <div className="flex flex-wrap gap-1.5">
                                {req.status === 'pending_review' && (
                                  <>
                                    <button
                                      type="button"
                                      disabled={busyId !== null}
                                      onClick={() =>
                                        handleModerate(req.id, 'approved_for_payment')
                                      }
                                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-[#134E3A] px-3 text-xs font-bold text-white hover:bg-[#0F3F2F] disabled:opacity-60"
                                    >
                                      {busyId === `${req.id}_approved_for_payment` ? (
                                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                      ) : (
                                        <CheckCircle2 className="h-3.5 w-3.5" />
                                      )}
                                      Odobri za naplatu
                                    </button>
                                    <button
                                      type="button"
                                      disabled={busyId !== null}
                                      onClick={() => handleModerate(req.id, 'rejected')}
                                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-rose-600 px-3 text-xs font-bold text-white hover:bg-rose-700 disabled:opacity-60"
                                    >
                                      <XCircle className="h-3.5 w-3.5" />
                                      Odbij
                                    </button>
                                  </>
                                )}
                                {req.status === 'approved_for_payment' && (
                                  <button
                                    type="button"
                                    disabled={busyId !== null}
                                    onClick={() => handleModerate(req.id, 'rejected')}
                                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-rose-300 bg-white px-3 text-xs font-bold text-rose-700 hover:bg-rose-50 disabled:opacity-60"
                                  >
                                    <XCircle className="h-3.5 w-3.5" />
                                    Povuci odobrenje
                                  </button>
                                )}
                                {(req.status === 'active' || req.status === 'published') && (
                                  <button
                                    type="button"
                                    disabled={busyId !== null}
                                    onClick={() => handleModerate(req.id, 'canceled')}
                                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-rose-300 bg-white px-3 text-xs font-bold text-rose-700 hover:bg-rose-50 disabled:opacity-60"
                                  >
                                    <XCircle className="h-3.5 w-3.5" />
                                    Ukloni / Deaktiviraj
                                  </button>
                                )}
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* SUBVIEW 2: Active EU Subscriptions by Country */}
      {subView === 'active_subs' && (
        <div className="rounded-2xl border border-[#DDE3DA] bg-white p-4 space-y-3">
          <h4 className="text-sm font-extrabold text-[#141E19]">
            Aktivne EU pretplate i sponzori ({activeEuRequests.length})
          </h4>
          {activeEuRequests.length === 0 ? (
            <p className="text-xs text-[#5C6B63]">
              Trenutno nema aktivnih plaćenih EU pretplata za izabranu državu.
            </p>
          ) : (
            <div className="space-y-2">
              {activeEuRequests.map((req) => {
                const flag =
                  EU_POLAR_COUNTRIES.find((c) => c.code === req.countryCode)?.flag || '🇪🇺';
                return (
                  <div
                    key={req.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 py-2.5 text-xs"
                  >
                    <div>
                      <div className="font-bold text-[#141E19]">
                        {flag} {req.title} · {POLAR_PLANS[req.planId]?.shortLabelSr}
                      </div>
                      <div className="text-[11px] text-[#5C6B63]">
                        {req.countryName} · Ističe:{' '}
                        <strong>
                          {req.expiresAtIso
                            ? new Date(req.expiresAtIso).toLocaleDateString('sr-RS')
                            : '—'}
                        </strong>
                        {' · '}Prikazi: <strong>{req.impressionsCount || 0}</strong>
                        {' · '}Klikovi: <strong>{req.clicksCount || 0}</strong>
                        {req.polarOrderId ? ` · Polar ID: ${req.polarOrderId}` : ''}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleModerate(req.id, 'canceled')}
                      className="rounded-lg border border-rose-300 bg-white px-2.5 py-1 text-[11px] font-bold text-rose-700 hover:bg-rose-50"
                    >
                      Deaktiviraj
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* SUBVIEW 3: Voluntary Donations */}
      {subView === 'donations' && (
        <div className="rounded-2xl border border-[#DDE3DA] bg-white p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-extrabold text-[#141E19] flex items-center gap-1.5">
              <Heart className="h-4 w-4 text-rose-600" />
              Dobrovoljne EU donacije ({filteredDonations.length})
            </h4>
            <span className="rounded-lg bg-rose-50 px-2.5 py-1 text-xs font-extrabold text-rose-800">
              Ukupno: {filteredDonations.reduce((s, d) => s + (d.amountEur || 0), 0).toFixed(2)} EUR
            </span>
          </div>
          {filteredDonations.length === 0 ? (
            <p className="text-xs text-[#5C6B63]">Još uvek nema evidentiranih EU donacija.</p>
          ) : (
            <div className="space-y-2">
              {filteredDonations.map((d) => (
                <div
                  key={d.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 py-2 text-xs"
                >
                  <div>
                    <div className="font-bold text-[#141E19]">
                      {d.donorName} {d.countryCode ? `(${d.countryCode})` : ''}
                    </div>
                    <div className="text-[11px] text-[#5C6B63]">
                      {d.competitionTitle
                        ? `Takmičenje: ${d.competitionTitle} (Podržao razvoj sajta)`
                        : 'Opšta podrška platformi'}
                      {d.polarOrderId ? ` · Polar: ${d.polarOrderId}` : ''}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-extrabold text-[#134E3A]">{d.amountEur} EUR</div>
                    <span
                      className={`text-[10px] font-bold ${
                        d.status === 'paid' ? 'text-emerald-700' : 'text-amber-700'
                      }`}
                    >
                      {d.status === 'paid' ? 'Plaćeno' : 'U toku'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* SUBVIEW 4: Polar Webhook & Env Readiness Status */}
      {subView === 'webhook' && (
        <div className="rounded-2xl border border-[#DDE3DA] bg-white p-4 space-y-3 text-xs">
          <div className="flex items-center justify-between gap-2">
            <h4 className="text-sm font-extrabold text-[#141E19]">
              Status Polar.sh Webhooka i .env konfiguracije
            </h4>
            <button
              type="button"
              onClick={fetchWebhookStatus}
              disabled={loadingWebhook}
              className="inline-flex items-center gap-1 rounded-lg border border-[#DDE3DA] bg-[#F7F8F5] px-2.5 py-1 text-xs font-bold text-[#134E3A]"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loadingWebhook ? 'animate-spin' : ''}`} />
              Osveži
            </button>
          </div>

          {webhookStatus ? (
            <div className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <div className="rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] p-3">
                  <div className="text-[10px] font-bold uppercase text-[#5C6B63]">
                    POLAR_WEBHOOK_SECRET
                  </div>
                  <div className="mt-1 font-extrabold flex items-center gap-1.5">
                    {webhookStatus.webhookSecretConfigured ? (
                      <>
                        <CheckCircle2 className="h-4 w-4 text-emerald-700" />
                        <span className="text-emerald-800">Povezano</span>
                      </>
                    ) : (
                      <>
                        <AlertTriangle className="h-4 w-4 text-amber-600" />
                        <span className="text-amber-800">Čeka unos u .env</span>
                      </>
                    )}
                  </div>
                </div>
                <div className="rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] p-3">
                  <div className="text-[10px] font-bold uppercase text-[#5C6B63]">
                    POLAR_ACCESS_TOKEN
                  </div>
                  <div className="mt-1 font-extrabold flex items-center gap-1.5">
                    {webhookStatus.accessTokenConfigured ? (
                      <>
                        <CheckCircle2 className="h-4 w-4 text-emerald-700" />
                        <span className="text-emerald-800">Povezano</span>
                      </>
                    ) : (
                      <>
                        <AlertTriangle className="h-4 w-4 text-amber-600" />
                        <span className="text-amber-800">Čeka unos u .env</span>
                      </>
                    )}
                  </div>
                </div>
                <div className="rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] p-3">
                  <div className="text-[10px] font-bold uppercase text-[#5C6B63]">
                    FIREBASE_SERVICE_ACCOUNT
                  </div>
                  <div className="mt-1 font-extrabold flex items-center gap-1.5">
                    {webhookStatus.firestoreAdminConfigured ? (
                      <>
                        <CheckCircle2 className="h-4 w-4 text-emerald-700" />
                        <span className="text-emerald-800">Spremno</span>
                      </>
                    ) : (
                      <>
                        <AlertTriangle className="h-4 w-4 text-amber-600" />
                        <span className="text-amber-800">Čeka unos u .env</span>
                      </>
                    )}
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] p-3 space-y-1.5">
                <div className="font-bold text-[#141E19]">
                  Webhook URL za Polar Dashboard (Vercel):{' '}
                  <code className="rounded bg-white px-1.5 py-0.5 font-mono text-[#134E3A]">
                    https://VAS-DOMEN{webhookStatus.webhookEndpoint}
                  </code>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-1">
                  {Object.entries(webhookStatus.configuredPlans).map(([planKey, ready]) => (
                    <div
                      key={planKey}
                      className="flex items-center justify-between rounded-lg bg-white px-2.5 py-1.5 border border-[#DDE3DA]"
                    >
                      <span className="font-semibold text-[#141E19]">{planKey}</span>
                      <span
                        className={`text-[10px] font-bold ${
                          ready ? 'text-emerald-700' : 'text-amber-700'
                        }`}
                      >
                        {ready ? 'ID unet' : 'Čeka Product ID'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <p className="text-xs text-[#5C6B63]">Učitavanje statusa Polar webhooka...</p>
          )}
        </div>
      )}
    </div>
  );
};
