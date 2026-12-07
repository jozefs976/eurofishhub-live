import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Ban,
  Banknote,
  Bot,
  CheckCircle2,
  Clock,
  Crown,
  ExternalLink,
  Flag,
  Globe2,
  Heart,
  History,
  Loader2,
  MessageCircle,
  Phone,
  RotateCcw,
  Save,
  Search,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  UserCheck,
  Users,
  XCircle,
  Youtube,
} from 'lucide-react';
import { SUPER_ADMIN_EMAIL } from '../firebase';
import {
  AppSiteSettings,
  PaymentSubmissionRecord,
  UserPrivateContact,
  UserProfileRecord,
  YoutuberAuditLogEntry,
  YoutuberProfile,
  YoutuberReport,
} from '../types/fishing';

interface AdminOperationsHubProps {
  mode: 'accounts' | 'payments' | 'youtubers';
  isAdmin: boolean;
  siteSettings: AppSiteSettings;
  userProfiles: UserProfileRecord[];
  privateContacts: Record<string, UserPrivateContact>;
  paymentSubmissions: PaymentSubmissionRecord[];
  youtuberProfiles: YoutuberProfile[];
  youtuberReports: YoutuberReport[];
  youtuberAuditLogs: YoutuberAuditLogEntry[];
  onApproveUserAccount: (userId: string) => Promise<void>;
  onRejectUserAccount: (userId: string) => Promise<void>;
  onSetMemberTierStatus?: (
    userId: string,
    tier: 'vip' | 'premium_1y' | 'standard'
  ) => Promise<void>;
  onDeleteMemberAccount?: (userId: string) => Promise<void>;
  onAssignHonoraryBadge?: (
    userId: string,
    badge: import('../types/fishing').HonoraryBadgeTier,
    note?: string
  ) => Promise<void>;
  onSaveBankSettings: (patch: {
    serbiaBankRecipient: string;
    serbiaBankAccount: string;
    serbiaPaymentPurpose: string;
    serbiaDonationPurpose: string;
    donationsEnabled: boolean;
    aiAutoApprovePayments: boolean;
  }) => Promise<void>;
  onApprovePayment: (sub: PaymentSubmissionRecord) => Promise<void>;
  onRejectPayment: (subId: string, reason?: string) => Promise<void>;
  onApproveYoutuber: (profile: YoutuberProfile, durationDays: number) => Promise<void>;
  onRejectYoutuber: (profile: YoutuberProfile, reason?: string) => Promise<void>;
  onApproveYoutuberUrlChange: (profile: YoutuberProfile) => Promise<void>;
  onRejectYoutuberUrlChange: (profile: YoutuberProfile) => Promise<void>;
  onWarnYoutuber: (profile: YoutuberProfile, reason: string) => Promise<void>;
  onDisableYoutuber: (profile: YoutuberProfile, reason: string) => Promise<void>;
  onRestoreYoutuber: (profile: YoutuberProfile, durationDays: number) => Promise<void>;
  onDeleteYoutuberPermanently: (profile: YoutuberProfile) => Promise<void>;
  onResolveYoutuberReport: (reportId: string, status: 'reviewed' | 'dismissed') => Promise<void>;
}

function cleanPhoneHref(phone: string): string {
  return phone.replace(/[^+\d]/g, '');
}

function formatRoleSr(role?: string): string {
  switch (role) {
    case 'association':
      return 'Udruženje ribolovaca';
    case 'federation':
      return 'Nacionalni savez / Asocijacija';
    case 'commercial':
      return 'Komercijalno jezero / Revir';
    case 'sponsor':
      return 'Sponzor / Pokrovitelj';
    case 'youtuber':
      return 'YouTuber';
    default:
      return 'Ribolovac';
  }
}

const COUNTRY_NAMES_SR: Record<string, string> = {
  RS: 'Srbija',
  HR: 'Hrvatska',
  BA: 'Bosna i Hercegovina',
  ME: 'Crna Gora',
  MK: 'Severna Makedonija',
  SI: 'Slovenija',
  HU: 'Mađarska',
  SK: 'Slovačka',
  CZ: 'Češka',
  AT: 'Austrija',
  DE: 'Nemačka',
  CH: 'Švajcarska',
  RO: 'Rumunija',
  BG: 'Bugarska',
  PL: 'Poljska',
  IT: 'Italija',
  FR: 'Francuska',
  ES: 'Španija',
  NL: 'Holandija',
  BE: 'Belgija',
  GR: 'Grčka',
  SE: 'Švedska',
  NO: 'Norveška',
  DK: 'Danska',
  FI: 'Finska',
  GB: 'Velika Britanija',
  IE: 'Irska',
  PT: 'Portugal',
  UA: 'Ukrajina',
};

function getCountryDisplaySr(code?: string): string {
  const c = (code || 'RS').trim().toUpperCase();
  const name = COUNTRY_NAMES_SR[c];
  return name ? `${name} (${c})` : c;
}

export const AdminOperationsHub: React.FC<AdminOperationsHubProps> = ({
  mode,
  isAdmin,
  siteSettings,
  userProfiles,
  privateContacts,
  paymentSubmissions,
  youtuberProfiles,
  youtuberReports,
  youtuberAuditLogs,
  onApproveUserAccount,
  onRejectUserAccount,
  onSetMemberTierStatus,
  onDeleteMemberAccount,
  onAssignHonoraryBadge,
  onSaveBankSettings,
  onApprovePayment,
  onRejectPayment,
  onApproveYoutuber,
  onRejectYoutuber,
  onApproveYoutuberUrlChange,
  onRejectYoutuberUrlChange,
  onWarnYoutuber,
  onDisableYoutuber,
  onRestoreYoutuber,
  onDeleteYoutuberPermanently,
  onResolveYoutuberReport,
}) => {
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Bank settings draft
  const [bankRecipient, setBankRecipient] = useState(siteSettings.serbiaBankRecipient || '');
  const [bankAccount, setBankAccount] = useState(siteSettings.serbiaBankAccount || '');
  const [paymentPurpose, setPaymentPurpose] = useState(
    siteSettings.serbiaPaymentPurpose || 'EuroFishHub Godisnji Premium'
  );
  const [donationPurpose, setDonationPurpose] = useState(
    siteSettings.serbiaDonationPurpose || 'Donacija za podrsku EuroFishHub'
  );
  const [donationsEnabled, setDonationsEnabled] = useState(siteSettings.donationsEnabled !== false);
  const [aiAutoApprove, setAiAutoApprove] = useState(siteSettings.aiAutoApprovePayments !== false);
  const [savingBank, setSavingBank] = useState(false);

  // YouTuber moderation drafts
  const [ytReasonById, setYtReasonById] = useState<Record<string, string>>({});
  const [ytDurationById, setYtDurationById] = useState<Record<string, number>>({});

  // Members directory filter & inline ban confirmation state
  const [selectedCountry, setSelectedCountry] = useState<string>('ALL');
  const [memberStatusFilter, setMemberStatusFilter] = useState<'all' | 'active' | 'banned'>('all');
  const [memberSearch, setMemberSearch] = useState('');
  const [confirmBanUid, setConfirmBanUid] = useState<string | null>(null);
  const [confirmDeleteUid, setConfirmDeleteUid] = useState<string | null>(null);
  const [tierMenuUid, setTierMenuUid] = useState<string | null>(null);

  const pendingAccounts = useMemo(
    () => userProfiles.filter((u) => u.approvalStatus === 'pending_approval'),
    [userProfiles]
  );

  const countryBreakdown = useMemo(() => {
    const counts = new Map<string, number>();
    for (const u of userProfiles) {
      const code = (u.preferredCountryCode || 'RS').trim().toUpperCase() || 'RS';
      counts.set(code, (counts.get(code) || 0) + 1);
    }
    return Array.from(counts.entries())
      .map(([code, count]) => ({ code, count, label: getCountryDisplaySr(code) }))
      .sort((a, b) => b.count - a.count || a.code.localeCompare(b.code));
  }, [userProfiles]);

  const bannedCount = useMemo(
    () => userProfiles.filter((u) => u.approvalStatus === 'rejected').length,
    [userProfiles]
  );

  const filteredMembers = useMemo(() => {
    const q = memberSearch.trim().toLowerCase();
    return userProfiles
      .filter((u) => {
        const code = (u.preferredCountryCode || 'RS').trim().toUpperCase() || 'RS';
        if (selectedCountry !== 'ALL' && code !== selectedCountry) return false;
        if (memberStatusFilter === 'banned' && u.approvalStatus !== 'rejected') return false;
        if (memberStatusFilter === 'active' && u.approvalStatus === 'rejected') return false;
        if (q) {
          const hay = [
            u.displayName,
            u.email,
            u.pendingOrgName,
            formatRoleSr(u.accountRole),
            getCountryDisplaySr(code),
          ]
            .filter(Boolean)
            .join(' ')
            .toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        const aBanned = a.approvalStatus === 'rejected' ? 1 : 0;
        const bBanned = b.approvalStatus === 'rejected' ? 1 : 0;
        if (aBanned !== bBanned) return bBanned - aBanned;
        return (a.displayName || a.email || '').localeCompare(b.displayName || b.email || '');
      });
  }, [userProfiles, selectedCountry, memberStatusFilter, memberSearch]);

  const pendingPayments = useMemo(
    () => paymentSubmissions.filter((p) => p.status === 'pending'),
    [paymentSubmissions]
  );

  const processedPayments = useMemo(
    () => paymentSubmissions.filter((p) => p.status !== 'pending').slice(0, 25),
    [paymentSubmissions]
  );

  const pendingYoutubers = useMemo(
    () => youtuberProfiles.filter((y) => y.status === 'pending'),
    [youtuberProfiles]
  );

  const urlChangeRequests = useMemo(
    () => youtuberProfiles.filter((y) => y.status === 'active' && Boolean(y.pendingChannelUrl)),
    [youtuberProfiles]
  );

  const activeYoutubers = useMemo(
    () => youtuberProfiles.filter((y) => y.status === 'active'),
    [youtuberProfiles]
  );

  const archivedYoutubers = useMemo(
    () => youtuberProfiles.filter((y) => y.status === 'archived' || y.status === 'rejected'),
    [youtuberProfiles]
  );

  const openYtReports = useMemo(
    () => youtuberReports.filter((r) => r.status === 'open'),
    [youtuberReports]
  );

  const runAction = async (key: string, fn: () => Promise<void>, successText: string) => {
    setBusyId(key);
    setErrorMsg(null);
    setFeedback(null);
    try {
      await fn();
      setFeedback(successText);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Akcija nije uspela.');
    } finally {
      setBusyId(null);
    }
  };

  const handleSaveBank = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingBank(true);
    setErrorMsg(null);
    setFeedback(null);
    try {
      await onSaveBankSettings({
        serbiaBankRecipient: bankRecipient.trim(),
        serbiaBankAccount: bankAccount.trim(),
        serbiaPaymentPurpose: paymentPurpose.trim(),
        serbiaDonationPurpose: donationPurpose.trim(),
        donationsEnabled,
        aiAutoApprovePayments: aiAutoApprove,
      });
      setFeedback('Podaci za žiro račun i donacije u Srbiji su sačuvani.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Greška pri čuvanju žiro računa.');
    } finally {
      setSavingBank(false);
    }
  };

  return (
    <div className="space-y-5">
      {feedback && (
        <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-3.5 py-2.5 text-xs font-semibold text-emerald-200 flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}
      {errorMsg && (
        <div className="rounded-xl border border-rose-500/40 bg-rose-500/15 px-3.5 py-2.5 text-xs font-semibold text-rose-200">
          {errorMsg}
        </div>
      )}

      {/* ===================================================================
          MODE 1: PENDING PARTNER / ROLE ACCOUNTS ("Pričaš i klikneš")
         =================================================================== */}
      {mode === 'accounts' && (
        <section className="space-y-4">
          <div className="rounded-2xl border border-emerald-500/30 bg-slate-900/80 p-4 space-y-3">
            <div>
              <h3 className="text-base font-extrabold text-white flex items-center gap-2">
                <UserCheck className="w-5 h-5 text-emerald-400" />
                Nalozi na odobrenju („Pričaš i klikneš“) ({pendingAccounts.length})
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Udruženja, komercijalna jezera, savezi, sponzori i YouTuberi ostavljaju privatni Viber/WhatsApp telefon. Pozovi, proveri i klikni Odobri.
              </p>
            </div>

            {pendingAccounts.length === 0 ? (
              <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4 text-center text-xs text-slate-400">
                Trenutno nema novih naloga na čekanju za odobrenje.
              </div>
            ) : (
              <div className="space-y-2.5">
                {pendingAccounts.map((u) => {
                  const contact = isAdmin ? privateContacts[u.ownerId] : undefined;
                  const phoneClean = contact?.phone ? cleanPhoneHref(contact.phone) : '';
                  return (
                    <div
                      key={u.id}
                      className="rounded-xl border border-amber-500/30 bg-slate-950/75 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-extrabold text-white">
                            {u.displayName || u.email || u.ownerId}
                          </span>
                          <span className="rounded-md bg-amber-500/20 px-2 py-0.5 text-[10px] font-extrabold uppercase text-amber-200">
                            {formatRoleSr(u.accountRole)}
                          </span>
                          <span className="rounded-md bg-slate-800 px-2 py-0.5 text-[10px] font-bold text-slate-300">
                            {u.preferredCountryCode || 'RS'}
                          </span>
                        </div>
                        {u.pendingOrgName && (
                          <div className="text-xs font-bold text-emerald-300">
                            Organizacija / Kanal: {u.pendingOrgName}
                          </div>
                        )}
                        <div className="text-xs text-slate-400">
                          Email: <span className="text-slate-200">{u.email || '—'}</span>
                        </div>
                        {isAdmin && contact?.phone && (
                          <div className="flex flex-wrap items-center gap-2 pt-1">
                            <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-1 font-mono text-xs font-bold text-emerald-200">
                              <Phone className="h-3.5 w-3.5" />
                              {contact.phone}
                            </span>
                            <a
                              href={`tel:${phoneClean}`}
                              className="rounded-lg bg-slate-800 hover:bg-slate-700 px-2.5 py-1 text-[11px] font-bold text-white"
                            >
                              Pozovi
                            </a>
                            <a
                              href={`https://wa.me/${phoneClean.replace(/^\+/, '')}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 rounded-lg bg-emerald-600/80 hover:bg-emerald-500 px-2.5 py-1 text-[11px] font-bold text-white"
                            >
                              <MessageCircle className="h-3 w-3" />
                              WhatsApp
                            </a>
                            <a
                              href={`viber://chat?number=${encodeURIComponent(phoneClean)}`}
                              className="rounded-lg bg-purple-600/80 hover:bg-purple-500 px-2.5 py-1 text-[11px] font-bold text-white"
                            >
                              Viber
                            </a>
                          </div>
                        )}
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          disabled={busyId === `app_${u.ownerId}`}
                          onClick={() =>
                            runAction(
                              `app_${u.ownerId}`,
                              () => onApproveUserAccount(u.ownerId),
                              `Nalog ${u.displayName || u.email} je odobren.`
                            )
                          }
                          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 px-3.5 py-2 text-xs font-extrabold text-slate-950 disabled:opacity-50 cursor-pointer"
                        >
                          {busyId === `app_${u.ownerId}` ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <CheckCircle2 className="h-3.5 w-3.5" />
                          )}
                          Odobri
                        </button>
                        <button
                          type="button"
                          disabled={busyId === `rej_${u.ownerId}`}
                          onClick={() =>
                            runAction(
                              `rej_${u.ownerId}`,
                              () => onRejectUserAccount(u.ownerId),
                              `Zahtev za nalog ${u.displayName || u.email} je odbijen.`
                            )
                          }
                          className="inline-flex items-center gap-1 rounded-xl border border-rose-500/40 bg-rose-500/15 hover:bg-rose-500/25 px-3 py-2 text-xs font-bold text-rose-300 disabled:opacity-50 cursor-pointer"
                        >
                          <XCircle className="h-3.5 w-3.5" />
                          Odbij
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* ALL MEMBERS BY COUNTRY + DIRECT ADMIN BAN / UNBAN */}
          <div className="rounded-2xl border border-slate-700/80 bg-slate-900/85 p-4 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-extrabold text-white flex items-center gap-2">
                  <Globe2 className="w-5 h-5 text-emerald-400" />
                  Svi članovi po državama ({userProfiles.length})
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Pregled registrovanih članova po državama i direktna zabrana / ukidanje zabrane pristupa iz Admin panela.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setMemberStatusFilter('all')}
                  className={`rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition-colors ${
                    memberStatusFilter === 'all'
                      ? 'bg-emerald-500 text-slate-950'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  Svi ({userProfiles.length})
                </button>
                <button
                  type="button"
                  onClick={() => setMemberStatusFilter('active')}
                  className={`rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition-colors ${
                    memberStatusFilter === 'active'
                      ? 'bg-emerald-500 text-slate-950'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  Aktivni ({userProfiles.length - bannedCount})
                </button>
                <button
                  type="button"
                  onClick={() => setMemberStatusFilter('banned')}
                  className={`rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition-colors ${
                    memberStatusFilter === 'banned'
                      ? 'bg-rose-500 text-white'
                      : 'bg-slate-800 text-rose-300 hover:bg-slate-700'
                  }`}
                >
                  Zabranjeni ({bannedCount})
                </button>
              </div>
            </div>

            {/* Country counters strip */}
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setSelectedCountry('ALL')}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors ${
                  selectedCountry === 'ALL'
                    ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
                    : 'border-slate-700 bg-slate-950/70 text-slate-300 hover:border-slate-500'
                }`}
              >
                <Users className="h-3.5 w-3.5" />
                <span>Sve države</span>
                <span className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] text-white">
                  {userProfiles.length}
                </span>
              </button>
              {countryBreakdown.map((item) => {
                const active = selectedCountry === item.code;
                return (
                  <button
                    key={item.code}
                    type="button"
                    onClick={() => setSelectedCountry(item.code)}
                    className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors ${
                      active
                        ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
                        : 'border-slate-700 bg-slate-950/70 text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    <span>{item.label}</span>
                    <span
                      className={`rounded px-1.5 py-0.5 font-mono text-[10px] ${
                        active ? 'bg-emerald-500 text-slate-950' : 'bg-slate-800 text-white'
                      }`}
                    >
                      {item.count}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Quick search */}
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={memberSearch}
                onChange={(e) => setMemberSearch(e.target.value)}
                placeholder="Pretraži člana po imenu, email adresi, državi ili ulozi..."
                className="min-h-[40px] w-full rounded-xl border border-slate-700 bg-slate-950/80 pl-9 pr-3 text-xs text-white placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none"
              />
            </div>

            {/* Filtered Members List */}
            {filteredMembers.length === 0 ? (
              <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4 text-center text-xs text-slate-400">
                Nema pronađenih članova za izabrani filter.
              </div>
            ) : (
              <div className="space-y-2 max-h-[460px] overflow-y-auto pr-1">
                {filteredMembers.map((u) => {
                  const isBanned = u.approvalStatus === 'rejected';
                  const isPending = u.approvalStatus === 'pending_approval';
                  const isPrimaryAdminAccount =
                    (u.email || '').trim().toLowerCase() === SUPER_ADMIN_EMAIL.toLowerCase();
                  const countryCode = (u.preferredCountryCode || 'RS').trim().toUpperCase();
                  const nowMs = Date.now();
                  const membershipBadge = u.premiumPermanent
                    ? { label: 'VIP Trajni', cls: 'bg-amber-500/20 text-amber-200 border border-amber-500/40' }
                    : u.premiumUntilMs && u.premiumUntilMs > nowMs
                      ? {
                          label: `Premium do ${new Date(u.premiumUntilMs).toLocaleDateString('sr-RS')}`,
                          cls: 'bg-emerald-500/20 text-emerald-200 border border-emerald-500/30',
                        }
                      : u.trialEndsAtMs && u.trialEndsAtMs > nowMs
                        ? {
                            label: `Premium (${Math.max(1, Math.ceil((u.trialEndsAtMs - nowMs) / 86400000))}d)`,
                            cls: 'bg-sky-500/15 text-sky-200 border border-sky-500/30',
                          }
                        : { label: 'Osnovni', cls: 'bg-slate-800 text-slate-300' };

                  return (
                    <div
                      key={u.id}
                      className={`rounded-xl border p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 ${
                        isBanned
                          ? 'border-rose-500/40 bg-rose-950/30'
                          : 'border-slate-800 bg-slate-950/70'
                      }`}
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-xs sm:text-sm font-extrabold text-white truncate">
                            {u.displayName || u.email || u.ownerId}
                          </span>
                          <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] font-bold text-slate-200">
                            {getCountryDisplaySr(countryCode)}
                          </span>
                          <span className="rounded bg-slate-800/90 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-300">
                            {formatRoleSr(u.accountRole)}
                          </span>
                          <span className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${membershipBadge.cls}`}>
                            {membershipBadge.label}
                          </span>
                          {isPrimaryAdminAccount && (
                            <span className="inline-flex items-center gap-1 rounded bg-amber-500 px-1.5 py-0.5 text-[10px] font-extrabold text-slate-950">
                              <ShieldCheck className="h-3 w-3" />
                              Glavni Admin
                            </span>
                          )}
                          {isBanned && (
                            <span className="inline-flex items-center gap-1 rounded bg-rose-600 px-1.5 py-0.5 text-[10px] font-extrabold text-white">
                              <Ban className="h-3 w-3" />
                              ZABRANJEN
                            </span>
                          )}
                          {isPending && (
                            <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-bold text-amber-200">
                              Na čekanju
                            </span>
                          )}
                          {u.honoraryBadge === 'vip_patron' && (
                            <span className="rounded border border-amber-400/60 bg-amber-500/25 px-1.5 py-0.5 text-[10px] font-extrabold text-amber-200">
                              ★ VIP Pokrovitelj
                            </span>
                          )}
                          {u.honoraryBadge === 'sponsor' && (
                            <span className="rounded border border-emerald-400/60 bg-emerald-500/25 px-1.5 py-0.5 text-[10px] font-extrabold text-emerald-200">
                              ★ Zvanični Sponzor
                            </span>
                          )}
                          {u.honoraryBadge === 'site_friend' && (
                            <span className="rounded border border-sky-400/60 bg-sky-500/25 px-1.5 py-0.5 text-[10px] font-extrabold text-sky-200">
                              ★ Prijatelj sajta
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-slate-400 truncate">
                          {u.email || '—'}
                          {u.pendingOrgName ? ` · ${u.pendingOrgName}` : ''}
                          {u.honoraryBadgeNote ? ` · ${u.honoraryBadgeNote}` : ''}
                        </div>
                      </div>

                      {isAdmin && !isPrimaryAdminAccount && (
                        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                          {/* Direct Tier / VIP Status Grant without Access Codes */}
                          {onSetMemberTierStatus && (
                            tierMenuUid === u.ownerId ? (
                              <div className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-amber-500/45 bg-amber-950/60 px-2 py-1 text-[11px]">
                                <button
                                  type="button"
                                  disabled={busyId === `tier_${u.ownerId}`}
                                  onClick={async () => {
                                    await runAction(
                                      `tier_${u.ownerId}`,
                                      () => onSetMemberTierStatus(u.ownerId, 'vip'),
                                      `Član ${u.displayName || u.email} je prebačen u Trajni VIP.`
                                    );
                                    setTierMenuUid(null);
                                  }}
                                  className="rounded bg-amber-500 px-2 py-0.5 font-extrabold text-slate-950 hover:bg-amber-400 disabled:opacity-50"
                                >
                                  Trajni VIP
                                </button>
                                <button
                                  type="button"
                                  disabled={busyId === `tier_${u.ownerId}`}
                                  onClick={async () => {
                                    await runAction(
                                      `tier_${u.ownerId}`,
                                      () => onSetMemberTierStatus(u.ownerId, 'premium_1y'),
                                      `Član ${u.displayName || u.email} je dobio Godišnji Premium (+1 god).`
                                    );
                                    setTierMenuUid(null);
                                  }}
                                  className="rounded bg-emerald-500 px-2 py-0.5 font-extrabold text-slate-950 hover:bg-emerald-400 disabled:opacity-50"
                                >
                                  Premium 1 god
                                </button>
                                {(u.premiumPermanent || (u.premiumUntilMs && u.premiumUntilMs > nowMs)) && (
                                  <button
                                    type="button"
                                    disabled={busyId === `tier_${u.ownerId}`}
                                    onClick={async () => {
                                      await runAction(
                                        `tier_${u.ownerId}`,
                                        () => onSetMemberTierStatus(u.ownerId, 'standard'),
                                        `Uklonjen VIP/Premium status za člana ${u.displayName || u.email}.`
                                      );
                                      setTierMenuUid(null);
                                    }}
                                    className="rounded bg-slate-700 px-2 py-0.5 font-bold text-slate-200 hover:bg-slate-600 disabled:opacity-50"
                                  >
                                    Osnovni
                                  </button>
                                )}
                                {onAssignHonoraryBadge && (
                                  <>
                                    <span className="mx-0.5 text-slate-500">|</span>
                                    <button
                                      type="button"
                                      disabled={busyId === `badge_${u.ownerId}`}
                                      onClick={async () => {
                                        await runAction(
                                          `badge_${u.ownerId}`,
                                          () => onAssignHonoraryBadge(u.ownerId, 'vip_patron'),
                                          `Dodeljen bedž VIP Pokrovitelj: ${u.displayName || u.email}.`
                                        );
                                        setTierMenuUid(null);
                                      }}
                                      className="rounded bg-amber-600/80 px-2 py-0.5 font-extrabold text-white hover:bg-amber-500 disabled:opacity-50"
                                    >
                                      VIP Pokrovitelj
                                    </button>
                                    <button
                                      type="button"
                                      disabled={busyId === `badge_${u.ownerId}`}
                                      onClick={async () => {
                                        await runAction(
                                          `badge_${u.ownerId}`,
                                          () => onAssignHonoraryBadge(u.ownerId, 'sponsor'),
                                          `Dodeljen bedž Zvanični Sponzor: ${u.displayName || u.email}.`
                                        );
                                        setTierMenuUid(null);
                                      }}
                                      className="rounded bg-emerald-600/80 px-2 py-0.5 font-extrabold text-white hover:bg-emerald-500 disabled:opacity-50"
                                    >
                                      Sponzor
                                    </button>
                                    <button
                                      type="button"
                                      disabled={busyId === `badge_${u.ownerId}`}
                                      onClick={async () => {
                                        await runAction(
                                          `badge_${u.ownerId}`,
                                          () => onAssignHonoraryBadge(u.ownerId, 'site_friend'),
                                          `Dodeljen bedž Prijatelj sajta: ${u.displayName || u.email}.`
                                        );
                                        setTierMenuUid(null);
                                      }}
                                      className="rounded bg-sky-600/80 px-2 py-0.5 font-extrabold text-white hover:bg-sky-500 disabled:opacity-50"
                                    >
                                      Prijatelj sajta
                                    </button>
                                    {u.honoraryBadge && u.honoraryBadge !== 'none' && (
                                      <button
                                        type="button"
                                        disabled={busyId === `badge_${u.ownerId}`}
                                        onClick={async () => {
                                          await runAction(
                                            `badge_${u.ownerId}`,
                                            () => onAssignHonoraryBadge(u.ownerId, 'none', ''),
                                            `Uklonjen počasni bedž za člana ${u.displayName || u.email}.`
                                          );
                                          setTierMenuUid(null);
                                        }}
                                        className="rounded bg-slate-700 px-1.5 py-0.5 font-bold text-slate-300 hover:bg-rose-700 hover:text-white disabled:opacity-50"
                                      >
                                        Bez bedža
                                      </button>
                                    )}
                                  </>
                                )}
                                <button
                                  type="button"
                                  onClick={() => setTierMenuUid(null)}
                                  className="rounded bg-slate-800 px-1.5 py-0.5 font-semibold text-slate-300 hover:bg-slate-700"
                                >
                                  ×
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => {
                                  setTierMenuUid(u.ownerId);
                                  setConfirmBanUid(null);
                                  setConfirmDeleteUid(null);
                                }}
                                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-amber-500/45 bg-amber-500/15 hover:bg-amber-500 hover:text-slate-950 px-2.5 text-xs font-bold text-amber-200 transition-colors cursor-pointer"
                              >
                                <Crown className="h-3.5 w-3.5" />
                                Dodeli status
                              </button>
                            )
                          )}

                          {isBanned ? (
                            <button
                              type="button"
                              disabled={busyId === `unban_${u.ownerId}`}
                              onClick={() =>
                                runAction(
                                  `unban_${u.ownerId}`,
                                  () => onApproveUserAccount(u.ownerId),
                                  `Zabrana je uklonjena za člana ${u.displayName || u.email}.`
                                )
                              }
                              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 px-3 text-xs font-extrabold text-slate-950 disabled:opacity-50 cursor-pointer"
                            >
                              {busyId === `unban_${u.ownerId}` ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              ) : (
                                <RotateCcw className="h-3.5 w-3.5" />
                              )}
                              Ukloni zabranu
                            </button>
                          ) : confirmBanUid === u.ownerId ? (
                            <div className="inline-flex items-center gap-1 rounded-lg border border-rose-500/50 bg-rose-950/70 px-2 py-1 text-[11px]">
                              <span className="font-bold text-rose-200">Zabrani?</span>
                              <button
                                type="button"
                                disabled={busyId === `ban_${u.ownerId}`}
                                onClick={async () => {
                                  await runAction(
                                    `ban_${u.ownerId}`,
                                    () => onRejectUserAccount(u.ownerId),
                                    `Članu ${u.displayName || u.email} je zabranjen pristup.`
                                  );
                                  setConfirmBanUid(null);
                                }}
                                className="rounded bg-rose-600 px-2 py-0.5 font-extrabold text-white hover:bg-rose-500 disabled:opacity-50"
                              >
                                Da
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmBanUid(null)}
                                className="rounded bg-slate-800 px-2 py-0.5 font-semibold text-slate-200 hover:bg-slate-700"
                              >
                                Ne
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                setConfirmBanUid(u.ownerId);
                                setConfirmDeleteUid(null);
                                setTierMenuUid(null);
                              }}
                              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-rose-500/45 bg-rose-500/15 hover:bg-rose-600 hover:text-white px-2.5 text-xs font-bold text-rose-300 transition-colors cursor-pointer"
                            >
                              <Ban className="h-3.5 w-3.5" />
                              Zabrani
                            </button>
                          )}

                          {/* Direct Delete Member */}
                          {onDeleteMemberAccount && (
                            confirmDeleteUid === u.ownerId ? (
                              <div className="inline-flex items-center gap-1 rounded-lg border border-red-500/60 bg-red-950/80 px-2 py-1 text-[11px]">
                                <span className="font-bold text-red-200">Obriši člana?</span>
                                <button
                                  type="button"
                                  disabled={busyId === `del_${u.ownerId}`}
                                  onClick={async () => {
                                    await runAction(
                                      `del_${u.ownerId}`,
                                      () => onDeleteMemberAccount(u.ownerId),
                                      `Član ${u.displayName || u.email} je trajno obrisan iz baze.`
                                    );
                                    setConfirmDeleteUid(null);
                                  }}
                                  className="rounded bg-red-600 px-2 py-0.5 font-extrabold text-white hover:bg-red-500 disabled:opacity-50"
                                >
                                  Obriši
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteUid(null)}
                                  className="rounded bg-slate-800 px-2 py-0.5 font-semibold text-slate-200 hover:bg-slate-700"
                                >
                                  Ne
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => {
                                  setConfirmDeleteUid(u.ownerId);
                                  setConfirmBanUid(null);
                                  setTierMenuUid(null);
                                }}
                                className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-slate-600 bg-slate-800/80 hover:border-red-500 hover:bg-red-600 hover:text-white px-2.5 text-xs font-bold text-slate-300 transition-colors cursor-pointer"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                                Obriši
                              </button>
                            )
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      )}

      {/* ===================================================================
          MODE 2: PAYMENTS, SERBIA BANK ACCOUNT & DONATIONS
         =================================================================== */}
      {mode === 'payments' && (
        <div className="space-y-5">
          {/* Serbia Bank Settings (Admin only) */}
          {isAdmin && (
            <form
              onSubmit={handleSaveBank}
              className="rounded-2xl border border-emerald-500/30 bg-slate-900/80 p-4 sm:p-5 space-y-3"
            >
              <div>
                <h3 className="text-base font-extrabold text-white flex items-center gap-2">
                  <Banknote className="w-5 h-5 text-emerald-400" />
                  Žiro račun za Srbiju (Godišnji Premium + Donacije + NBS IPS QR)
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Unesi broj računa i primaoca — aplikacija automatski generiše NBS IPS QR kod za Srbiju (500 RSD ribolovci · 1.000 RSD udruženja, savezi, komercijalne vode, sponzori i YouTuberi · EU: 10 € / 20 € + PDV).
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-300 mb-1">
                    Primalac (Ime i prezime ili firma)
                  </label>
                  <input
                    type="text"
                    maxLength={100}
                    value={bankRecipient}
                    onChange={(e) => setBankRecipient(e.target.value)}
                    placeholder="npr. Jozef ... / EuroFishHub"
                    className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-300 mb-1">
                    Broj žiro računa (Srbija)
                  </label>
                  <input
                    type="text"
                    maxLength={40}
                    value={bankAccount}
                    onChange={(e) => setBankAccount(e.target.value)}
                    placeholder="npr. 160-0000001234567-89"
                    className="w-full rounded-xl bg-slate-950 border border-emerald-500/40 px-3 py-2 font-mono text-xs font-bold text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-300 mb-1">
                    Svrha uplate (Premium)
                  </label>
                  <input
                    type="text"
                    maxLength={80}
                    value={paymentPurpose}
                    onChange={(e) => setPaymentPurpose(e.target.value)}
                    className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-300 mb-1">
                    Svrha uplate (Donacija)
                  </label>
                  <input
                    type="text"
                    maxLength={80}
                    value={donationPurpose}
                    onChange={(e) => setDonationPurpose(e.target.value)}
                    className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-xs text-white"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <label className="flex items-center gap-2 text-xs text-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={donationsEnabled}
                    onChange={(e) => setDonationsEnabled(e.target.checked)}
                    className="accent-emerald-500"
                  />
                  Prikaži opciju za dobrovoljne donacije
                </label>
                <label className="flex items-center gap-2 text-xs text-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={aiAutoApprove}
                    onChange={(e) => setAiAutoApprove(e.target.checked)}
                    className="accent-amber-500"
                  />
                  AI agent odmah aktivira godišnji Premium kada potvrdi uplatnicu (slika uplatnice ostaje u evidenciji)
                </label>
              </div>

              <button
                type="submit"
                disabled={savingBank}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 px-4 py-2 text-xs font-extrabold text-slate-950 disabled:opacity-50 cursor-pointer"
              >
                {savingBank ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                Sačuvaj žiro račun i podešavanja
              </button>
            </form>
          )}

          {/* Incoming Pending Payments Queue */}
          <section className="rounded-2xl border border-amber-500/30 bg-slate-900/80 p-4 sm:p-5 space-y-3">
            <h3 className="text-base font-extrabold text-white flex items-center gap-2">
              <Crown className="w-5 h-5 text-amber-400" />
              Pristigle potvrde uplata i donacija ({pendingPayments.length})
            </h3>
            <p className="text-xs text-slate-400">
              Kada potvrdiš uplatu za Premium, Agent/Admin jednim klikom automatski prebacuje korisnika na 365-dnevni Premium uz očuvanje svih njegovih podataka.
            </p>

            {pendingPayments.length === 0 ? (
              <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4 text-center text-xs text-slate-400">
                Nema pristiglih uplata na čekanju.
              </div>
            ) : (
              <div className="space-y-3">
                {pendingPayments.map((sub) => (
                  <div
                    key={sub.id}
                    className="rounded-xl border border-amber-500/30 bg-slate-950/80 p-3.5 flex flex-col sm:flex-row items-start justify-between gap-3"
                  >
                    <div className="flex items-start gap-3 min-w-0 flex-1">
                      {sub.receiptImageDataUrl && (
                        <a
                          href={sub.receiptImageDataUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="shrink-0"
                        >
                          <img
                            src={sub.receiptImageDataUrl}
                            alt="Uplatnica"
                            className="h-16 w-16 rounded-xl object-cover border border-slate-700"
                          />
                        </a>
                      )}
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-extrabold text-white">{sub.userName}</span>
                          <span
                            className={`rounded-md px-2 py-0.5 text-[10px] font-extrabold uppercase ${
                              sub.kind === 'donation'
                                ? 'bg-rose-500/20 text-rose-200'
                                : 'bg-amber-500/20 text-amber-200'
                            }`}
                          >
                            {sub.kind === 'donation' ? 'Donacija' : 'Godišnji Premium'}
                          </span>
                          <span className="font-mono text-xs font-black text-emerald-300">
                            {sub.amount} {sub.currency}
                          </span>
                          {sub.aiCheckStatus === 'matched' && (
                            <span className="inline-flex items-center gap-1 rounded-md bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                              <Bot className="h-3 w-3" />
                              AI: Podaci se poklapaju
                            </span>
                          )}
                          {sub.aiCheckStatus === 'mismatch' && (
                            <span className="inline-flex items-center gap-1 rounded-md bg-rose-500/20 px-2 py-0.5 text-[10px] font-bold text-rose-300">
                              <AlertTriangle className="h-3 w-3" />
                              AI: Proveri iznos/račun
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-slate-400">
                          {sub.userEmail} · Poziv na broj:{' '}
                          <span className="font-mono text-slate-200">{sub.referenceCode}</span> ·{' '}
                          {formatRoleSr(sub.accountRole)}
                        </div>
                        {sub.payerNote && (
                          <div className="text-xs text-slate-300">Napomena: {sub.payerNote}</div>
                        )}
                        {sub.aiCheckSummary && (
                          <div className="text-[11px] text-emerald-200/90">
                            AI beleška: {sub.aiCheckSummary}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        disabled={busyId === `pay_${sub.id}`}
                        onClick={() =>
                          runAction(
                            `pay_${sub.id}`,
                            () => onApprovePayment(sub),
                            sub.kind === 'donation'
                              ? 'Donacija je evidentirana kao potvrđena.'
                              : `Uplata potvrđena — ${sub.userName} je automatski prebačen na 365d Premium!`
                          )
                        }
                        className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 px-3.5 py-2 text-xs font-extrabold text-slate-950 disabled:opacity-50 cursor-pointer"
                      >
                        {busyId === `pay_${sub.id}` ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : sub.kind === 'donation' ? (
                          <Heart className="h-3.5 w-3.5" />
                        ) : (
                          <Crown className="h-3.5 w-3.5" />
                        )}
                        {sub.kind === 'donation' ? 'Potvrdi donaciju' : 'Potvrdi → 365d Premium'}
                      </button>
                      <button
                        type="button"
                        disabled={busyId === `pay_rej_${sub.id}`}
                        onClick={() =>
                          runAction(
                            `pay_rej_${sub.id}`,
                            () => onRejectPayment(sub.id),
                            'Potvrda uplate je odbijena.'
                          )
                        }
                        className="inline-flex items-center gap-1 rounded-xl border border-rose-500/40 bg-rose-500/15 hover:bg-rose-500/25 px-3 py-2 text-xs font-bold text-rose-300 disabled:opacity-50 cursor-pointer"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        Odbij
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {processedPayments.length > 0 && (
            <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4 space-y-2">
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                Nedavno obrađene uplate ({processedPayments.length})
              </h4>
              <div className="space-y-1.5 max-h-60 overflow-y-auto">
                {processedPayments.map((p) => (
                  <div
                    key={p.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-950/70 px-3 py-2 text-xs"
                  >
                    <span className="text-slate-200">
                      <strong>{p.userName}</strong> · {p.amount} {p.currency} ({p.kind}) ·{' '}
                      <span className="font-mono text-slate-400">{p.referenceCode}</span>
                    </span>
                    <span
                      className={`rounded px-2 py-0.5 text-[10px] font-bold uppercase ${
                        p.status === 'approved'
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : 'bg-rose-500/20 text-rose-300'
                      }`}
                    >
                      {p.status === 'approved' ? 'Odobreno' : 'Odbijeno'}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      {/* ===================================================================
          MODE 3: YOUTUBERS MODERATION (ADMIN + AGENT) & AUDIT LOG
         =================================================================== */}
      {mode === 'youtubers' && (
        <div className="space-y-5">
          {/* 1. Pending YouTuber Applications (Admin approval) */}
          <section className="rounded-2xl border border-red-500/30 bg-slate-900/80 p-4 sm:p-5 space-y-3">
            <h3 className="text-base font-extrabold text-white flex items-center gap-2">
              <Youtube className="w-5 h-5 text-red-400" />
              Zahtevi za YouTuber status ({pendingYoutubers.length})
            </h3>
            {pendingYoutubers.length === 0 ? (
              <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4 text-center text-xs text-slate-400">
                Nema novih YouTuber prijava na čekanju.
              </div>
            ) : (
              <div className="space-y-3">
                {pendingYoutubers.map((yt) => {
                  const contact = isAdmin ? privateContacts[yt.ownerId] : undefined;
                  const dur = ytDurationById[yt.ownerId] || 90;
                  return (
                    <div
                      key={yt.id}
                      className="rounded-xl border border-red-500/30 bg-slate-950/80 p-3.5 space-y-2.5"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-extrabold text-white">{yt.channelName}</span>
                            <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px] font-bold text-slate-300">
                              {yt.countryCode}
                            </span>
                            <span className="text-xs text-slate-400">({yt.displayName})</span>
                          </div>
                          <a
                            href={yt.channelUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-semibold text-sky-300 hover:underline break-all"
                          >
                            <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                            {yt.channelUrl}
                          </a>
                          {yt.shortDescription && (
                            <p className="text-xs text-slate-300">{yt.shortDescription}</p>
                          )}
                          {isAdmin && contact?.phone && (
                            <p className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-1 font-mono text-xs font-bold text-emerald-200">
                              <Phone className="h-3.5 w-3.5" />
                              Viber/WhatsApp (poverljivo): {contact.phone}
                            </p>
                          )}
                        </div>

                        {isAdmin && (
                          <div className="flex flex-wrap items-center gap-2">
                            <select
                              value={dur}
                              onChange={(e) =>
                                setYtDurationById((prev) => ({
                                  ...prev,
                                  [yt.ownerId]: Number(e.target.value),
                                }))
                              }
                              className="rounded-xl border border-slate-700 bg-slate-900 px-2.5 py-2 text-xs font-bold text-white"
                            >
                              <option value={90}>90 dana promo</option>
                              <option value={180}>180 dana</option>
                              <option value={365}>1 godina (365d)</option>
                            </select>
                            <button
                              type="button"
                              disabled={busyId === `yt_app_${yt.ownerId}`}
                              onClick={() =>
                                runAction(
                                  `yt_app_${yt.ownerId}`,
                                  () => onApproveYoutuber(yt, dur),
                                  `YouTuber ${yt.channelName} je odobren na ${dur} dana (URL link zaključan).`
                                )
                              }
                              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 px-3.5 py-2 text-xs font-extrabold text-slate-950 cursor-pointer"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Odobri YOUTUBER
                            </button>
                            <button
                              type="button"
                              disabled={busyId === `yt_rej_${yt.ownerId}`}
                              onClick={() =>
                                runAction(
                                  `yt_rej_${yt.ownerId}`,
                                  () => onRejectYoutuber(yt, 'Prijava ne ispunjava uslove.'),
                                  `YouTuber prijava ${yt.channelName} je odbijena.`
                                )
                              }
                              className="inline-flex items-center gap-1 rounded-xl border border-rose-500/40 bg-rose-500/15 px-3 py-2 text-xs font-bold text-rose-300 cursor-pointer"
                            >
                              <XCircle className="h-3.5 w-3.5" />
                              Odbij
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* 2. URL Change Requests (Locked URL protection) */}
          {isAdmin && urlChangeRequests.length > 0 && (
            <section className="rounded-2xl border border-amber-500/35 bg-slate-900/80 p-4 space-y-2.5">
              <h4 className="text-sm font-extrabold text-amber-200 flex items-center gap-2">
                <ShieldAlert className="h-4 w-4 text-amber-400" />
                Zahtevi za promenu zaključanog YouTube URL linka ({urlChangeRequests.length})
              </h4>
              {urlChangeRequests.map((yt) => (
                <div
                  key={yt.id}
                  className="rounded-xl border border-amber-500/30 bg-slate-950/75 p-3 flex flex-wrap items-center justify-between gap-2"
                >
                  <div className="text-xs space-y-0.5">
                    <div className="font-bold text-white">{yt.channelName}</div>
                    <div className="text-slate-400">Stari: {yt.channelUrl}</div>
                    <div className="text-amber-300 font-semibold">
                      Predloženi novi:{' '}
                      <a
                        href={yt.pendingChannelUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline"
                      >
                        {yt.pendingChannelUrl}
                      </a>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        runAction(
                          `yt_url_ok_${yt.ownerId}`,
                          () => onApproveYoutuberUrlChange(yt),
                          `Novi YouTube URL za ${yt.channelName} je odobren.`
                        )
                      }
                      className="rounded-xl bg-emerald-500 px-3 py-1.5 text-xs font-extrabold text-slate-950 cursor-pointer"
                    >
                      Odobri novi link
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        runAction(
                          `yt_url_no_${yt.ownerId}`,
                          () => onRejectYoutuberUrlChange(yt),
                          `Zahtev za promenu linka je odbijen.`
                        )
                      }
                      className="rounded-xl bg-rose-500/20 px-3 py-1.5 text-xs font-bold text-rose-300 cursor-pointer"
                    >
                      Odbij
                    </button>
                  </div>
                </div>
              ))}
            </section>
          )}

          {/* 3. Open Channel Reports */}
          {openYtReports.length > 0 && (
            <section className="rounded-2xl border border-rose-500/35 bg-slate-900/80 p-4 space-y-2.5">
              <h4 className="text-sm font-extrabold text-rose-200 flex items-center gap-2">
                <Flag className="h-4 w-4 text-rose-400" />
                Prijave ribolovaca na YouTube kanale ({openYtReports.length})
              </h4>
              {openYtReports.map((rep) => (
                <div
                  key={rep.id}
                  className="rounded-xl border border-rose-500/25 bg-slate-950/75 p-3 flex flex-wrap items-center justify-between gap-2 text-xs"
                >
                  <div>
                    <div className="font-bold text-white">
                      {rep.channelName} ({rep.countryCode}) — prijavio {rep.reporterName}
                    </div>
                    <p className="text-rose-200 mt-0.5">{rep.reason}</p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        runAction(
                          `rep_ok_${rep.id}`,
                          () => onResolveYoutuberReport(rep.id, 'reviewed'),
                          'Prijava označena kao pregledana.'
                        )
                      }
                      className="rounded-lg bg-emerald-500/20 text-emerald-200 px-2.5 py-1.5 font-bold cursor-pointer"
                    >
                      Pregledano
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        runAction(
                          `rep_dis_${rep.id}`,
                          () => onResolveYoutuberReport(rep.id, 'dismissed'),
                          'Prijava odbačena.'
                        )
                      }
                      className="rounded-lg bg-slate-800 text-slate-300 px-2.5 py-1.5 font-bold cursor-pointer"
                    >
                      Odbaci
                    </button>
                  </div>
                </div>
              ))}
            </section>
          )}

          {/* 4. Active YouTubers — Warning & 1-Click Disable (Admin + Agent) */}
          <section className="rounded-2xl border border-emerald-500/30 bg-slate-900/80 p-4 sm:p-5 space-y-3">
            <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
              <Youtube className="w-4 h-4 text-emerald-400" />
              Aktivni YouTuberi ({activeYoutubers.length}) — Opomena ili Gašenje (Admin + Agent)
            </h3>
            {activeYoutubers.length === 0 ? (
              <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4 text-center text-xs text-slate-400">
                Nema aktivnih YouTubera.
              </div>
            ) : (
              <div className="space-y-3">
                {activeYoutubers.map((yt) => {
                  const reasonVal = ytReasonById[yt.ownerId] || '';
                  const contact = isAdmin ? privateContacts[yt.ownerId] : undefined;
                  return (
                    <div
                      key={yt.id}
                      className="rounded-xl border border-slate-800 bg-slate-950/80 p-3.5 space-y-2.5"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="space-y-0.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-extrabold text-white">{yt.channelName}</span>
                            <span className="rounded bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                              {yt.countryCode}
                            </span>
                            {(yt.warningsCount || 0) > 0 && (
                              <span className="rounded bg-amber-500/20 px-2 py-0.5 text-[10px] font-bold text-amber-300">
                                Opomene: {yt.warningsCount}
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-slate-400">
                            {yt.channelUrl} ·{' '}
                            {yt.expiresAtMs
                              ? `Važi do ${new Date(yt.expiresAtMs).toLocaleDateString('sr-RS')}`
                              : 'Bez isteka'}
                          </div>
                          {isAdmin && contact?.phone && (
                            <div className="text-[11px] font-mono text-emerald-300">
                              Tel (samo Admin): {contact.phone}
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-col sm:flex-row gap-2">
                        <input
                          type="text"
                          maxLength={220}
                          value={reasonVal}
                          onChange={(e) =>
                            setYtReasonById((prev) => ({ ...prev, [yt.ownerId]: e.target.value }))
                          }
                          placeholder="Razlog opomene ili gašenja (beleži se u log)..."
                          className="flex-1 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white placeholder:text-slate-500"
                        />
                        <button
                          type="button"
                          disabled={busyId === `yt_warn_${yt.ownerId}`}
                          onClick={() =>
                            runAction(
                              `yt_warn_${yt.ownerId}`,
                              () =>
                                onWarnYoutuber(
                                  yt,
                                  reasonVal.trim() || 'Opomena zbog kršenja pravila YouTuber sekcije.'
                                ),
                              `Opomena poslata kanalu ${yt.channelName} i upisana u evidenciju.`
                            )
                          }
                          className="inline-flex items-center justify-center gap-1 rounded-xl border border-amber-500/40 bg-amber-500/15 hover:bg-amber-500/25 px-3 py-2 text-xs font-bold text-amber-200 cursor-pointer"
                        >
                          <AlertTriangle className="h-3.5 w-3.5" />
                          Pošalji opomenu
                        </button>
                        <button
                          type="button"
                          disabled={busyId === `yt_dis_${yt.ownerId}`}
                          onClick={() =>
                            runAction(
                              `yt_dis_${yt.ownerId}`,
                              () =>
                                onDisableYoutuber(
                                  yt,
                                  reasonVal.trim() || 'Gašenje statusa zbog kršenja pravila.'
                                ),
                              `Status ugašen: ${yt.channelName} je uklonjen iz Pauze i arhiviran 30 dana.`
                            )
                          }
                          className="inline-flex items-center justify-center gap-1 rounded-xl bg-rose-600 hover:bg-rose-500 px-3 py-2 text-xs font-extrabold text-white cursor-pointer"
                        >
                          <XCircle className="h-3.5 w-3.5" />
                          Ugasi status
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* 5. Archived YouTubers (30-day archive — Admin can Restore or Permanently Delete) */}
          {archivedYoutubers.length > 0 && (
            <section className="rounded-2xl border border-slate-700 bg-slate-900/70 p-4 space-y-2.5">
              <h4 className="text-sm font-extrabold text-slate-200 flex items-center gap-2">
                <Clock className="h-4 w-4 text-slate-400" />
                Arhivirani / Ugašeni kanali (30 dana čuvanje) ({archivedYoutubers.length})
              </h4>
              {archivedYoutubers.map((yt) => (
                <div
                  key={yt.id}
                  className="rounded-xl border border-slate-800 bg-slate-950/75 p-3 flex flex-wrap items-center justify-between gap-2 text-xs"
                >
                  <div className="space-y-0.5">
                    <div className="font-bold text-white">
                      {yt.channelName} ({yt.countryCode}) —{' '}
                      <span className="text-rose-300 uppercase">{yt.status}</span>
                    </div>
                    <div className="text-slate-400">
                      Ugasio: {yt.archivedBy || '—'} ({yt.archivedByRole || 'admin'}) · Razlog:{' '}
                      {yt.archiveReason || '—'}
                    </div>
                    {yt.archiveExpiresAtMs && (
                      <div className="text-[11px] text-slate-500">
                        Čuva se u arhivi do: {new Date(yt.archiveExpiresAtMs).toLocaleDateString('sr-RS')}
                      </div>
                    )}
                  </div>
                  {isAdmin && (
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          runAction(
                            `yt_res_${yt.ownerId}`,
                            () => onRestoreYoutuber(yt, 90),
                            `Admin je poništio gašenje i vratio status kanalu ${yt.channelName}.`
                          )
                        }
                        className="inline-flex items-center gap-1 rounded-xl bg-emerald-500 hover:bg-emerald-400 px-3 py-1.5 text-xs font-extrabold text-slate-950 cursor-pointer"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        Vrati status
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          runAction(
                            `yt_del_${yt.ownerId}`,
                            () => onDeleteYoutuberPermanently(yt),
                            `Kanal ${yt.channelName} je trajno obrisan.`
                          )
                        }
                        className="inline-flex items-center gap-1 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/40 px-3 py-1.5 text-xs font-bold text-rose-300 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Obriši odmah
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </section>
          )}

          {/* 6. Immutable Audit Log */}
          <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 space-y-2">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
              <History className="h-4 w-4 text-sky-400" />
              Evidencija (Audit Log) moderacije YouTubera ({youtuberAuditLogs.length})
            </h4>
            {youtuberAuditLogs.length === 0 ? (
              <p className="text-xs text-slate-500">Još nema zabeleženih akcija.</p>
            ) : (
              <div className="space-y-1.5 max-h-56 overflow-y-auto">
                {youtuberAuditLogs.slice(0, 60).map((log) => (
                  <div
                    key={log.id}
                    className="rounded-lg bg-slate-950/75 border border-slate-800/80 px-3 py-2 text-[11px] text-slate-300 flex flex-wrap items-center justify-between gap-2"
                  >
                    <span>
                      <strong className="text-white uppercase">{log.action}</strong> ·{' '}
                      <span className="text-emerald-300">{log.channelName}</span> · Izvršio:{' '}
                      <strong className="text-amber-200">
                        {log.actorRole === 'admin' ? 'Admin' : 'Agent'} ({log.actorEmail})
                      </strong>
                      {log.reason ? ` · „${log.reason}“` : ''}
                    </span>
                    <span className="text-[10px] text-slate-500 font-mono">
                      {log.createdAtIso ? new Date(log.createdAtIso).toLocaleString('sr-RS') : ''}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
};
