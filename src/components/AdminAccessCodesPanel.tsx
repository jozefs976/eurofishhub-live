import React, { useMemo, useState } from 'react';
import {
  Ban,
  Bot,
  Building2,
  Check,
  CheckCircle2,
  Copy,
  Crown,
  Download,
  Gift,
  KeyRound,
  Loader2,
  Mail,
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
  Users,
  XCircle,
} from 'lucide-react';
import {
  AccessCodeDurationDays,
  AccessCodeKind,
  AccessCodeRecord,
  AppTierMode,
  CodeContactRequestKind,
  CodeContactRequestRecord,
  OrgCodeRequestRecord,
  PremiumModuleKey,
  SponsorCodeTier,
} from '../types/fishing';

interface AdminAccessCodesPanelProps {
  appTierMode: AppTierMode;
  premiumLockedModules: PremiumModuleKey[];
  onSaveTierSettings: (mode: AppTierMode, lockedModules: PremiumModuleKey[]) => Promise<void>;
  accessCodes: AccessCodeRecord[];
  orgCodeRequests: OrgCodeRequestRecord[];
  codeContactRequests?: CodeContactRequestRecord[];
  registeredMembersCount?: number;
  registeredOrgsCount?: number;
  onGenerateCodes: (payload: {
    kind: AccessCodeKind;
    durationDays: AccessCodeDurationDays;
    sponsorTier?: SponsorCodeTier;
    quantity: number;
    label?: string;
    permanent?: boolean;
    maxUses?: number;
  }) => Promise<string[]>;
  onApproveOrgRequest: (req: OrgCodeRequestRecord) => Promise<string[]>;
  onRejectOrgRequest: (reqId: string, reason?: string) => Promise<void>;
  onApproveCodeContactRequest?: (
    req: CodeContactRequestRecord,
    durationDays?: AccessCodeDurationDays
  ) => Promise<string | null>;
  onRejectCodeContactRequest?: (reqId: string) => Promise<void>;
  onRevokeCode: (codeId: string) => Promise<void>;
}

const PREMIUM_MODULE_OPTIONS: { key: PremiumModuleKey; label: string; desc: string }[] = [
  {
    key: 'private_cameras',
    label: 'Privatne nadzorne kamere',
    desc: 'Lične kamere (vikendica, čamac, splav, iCSee / Hik-Connect / HLS)',
  },
  {
    key: 'sonar',
    label: 'Sonar i dubinomer',
    desc: 'Napredno snimanje dubine, strukture dna i sonarnih tačaka',
  },
  {
    key: 'private_spots',
    label: 'Privatna mesta i tajni markeri',
    desc: 'Čuvanje privatnih GPS lokacija i tajnih tačaka na mapi',
  },
  {
    key: 'advanced_diary',
    label: 'Napredna statistika i prihrana',
    desc: 'Analitika uspešnosti, evidencija troškova i planovi prihrane',
  },
];

const DURATION_OPTIONS: { days: AccessCodeDurationDays; label: string }[] = [
  { days: 30, label: '30 dana' },
  { days: 60, label: '60 dana' },
  { days: 180, label: '6 meseci (180 d)' },
  { days: 365, label: '1 godina (365 d)' },
];

type UnifiedCodePresetKey =
  | 'premium_user'
  | 'sponsor_shop'
  | 'sponsor_standard'
  | 'sponsor_vip';

const UNIFIED_CODE_OPTIONS: Array<{
  key: UnifiedCodePresetKey;
  group: string;
  label: string;
  desc: string;
  kind: AccessCodeKind;
  sponsorTier?: SponsorCodeTier;
}> = [
  {
    key: 'premium_user',
    group: 'Korisnici / Nagrade',
    label: 'Premijum nalog (pojedinačni / poklon kod)',
    desc: 'Otključava godišnji Premijum nalog za ribolovca ili organizaciju bez plaćanja.',
    kind: 'premium_user',
  },
  {
    key: 'sponsor_shop',
    group: 'Sponzori / Partneri (po dogovoru)',
    label: 'Sponzor — Ribolovačka prodavnica / Radnja',
    desc: 'Otključava i produžava oglas ribolovačke prodavnice na oglasnoj tabli.',
    kind: 'sponsor_ad',
    sponsorTier: 'shop',
  },
  {
    key: 'sponsor_standard',
    group: 'Sponzori / Partneri (po dogovoru)',
    label: 'Sponzor — Standardni oglas / Kartica + Mapa',
    desc: 'Otključava standardnu sponzorsku karticu i prikaz na mapi.',
    kind: 'sponsor_ad',
    sponsorTier: 'standard',
  },
  {
    key: 'sponsor_vip',
    group: 'Sponzori / Partneri (po dogovoru)',
    label: 'Sponzor — Istaknuti / Glavni partner (VIP baner)',
    desc: 'Otključava VIP baner na vrhu aplikacije i prioritetni prikaz.',
    kind: 'sponsor_ad',
    sponsorTier: 'vip',
  },
];

function getCodeKindBadge(item: AccessCodeRecord): string {
  if (item.kind === 'org_association') return 'Reg. Lokalno udruženje';
  if (item.kind === 'org_federation') return 'Reg. Asocijacija / Savez';
  if (item.kind === 'org_commercial') return 'Reg. Komercijalni revir';
  if (item.kind === 'org_warden') return 'Reg. Ribočuvarska služba';
  if (item.kind === 'sponsor_ad') {
    if (item.sponsorTier === 'vip') return 'Sponzor VIP Baner';
    if (item.sponsorTier === 'shop') return 'Sponzor Prodavnica';
    return 'Sponzor Standard';
  }
  return item.orgName ? 'Članski kod (Org)' : 'Premijum nalog';
}

function getContactRequestKindLabel(kind: CodeContactRequestKind): string {
  switch (kind) {
    case 'member_account':
      return 'Pojedinac bez udruženja (Nalog)';
    case 'org_association':
      return 'Lokalno udruženje';
    case 'org_federation':
      return 'Asocijacija / Savez';
    case 'org_commercial':
      return 'Komercijalni revir / Privredna voda';
    case 'org_warden':
      return 'Ribočuvarska služba';
    case 'sponsor_shop':
      return 'Sponzor — Prodavnica / Radnja';
    case 'sponsor_standard':
      return 'Sponzor — Standardni oglas';
    case 'sponsor_vip':
      return 'Sponzor — VIP Partner';
    default:
      return kind;
  }
}

function getOrgKindLabel(kind?: string): string {
  if (kind === 'association') return 'Udruženje';
  if (kind === 'federation') return 'Asocijacija / Savez';
  if (kind === 'commercial') return 'Komercijalni revir';
  return 'Organizacija';
}

function getDurationLabel(days: number): string {
  if (days === 30) return '30 dana';
  if (days === 60) return '60 dana';
  if (days === 180) return '6 meseci';
  if (days === 365) return '1 godina';
  return `${days} dana`;
}

export const AdminAccessCodesPanel: React.FC<AdminAccessCodesPanelProps> = ({
  appTierMode,
  premiumLockedModules,
  onSaveTierSettings,
  accessCodes,
  orgCodeRequests,
  codeContactRequests = [],
  registeredMembersCount = 0,
  registeredOrgsCount = 0,
  onGenerateCodes,
  onApproveOrgRequest,
  onRejectOrgRequest,
  onApproveCodeContactRequest,
  onRejectCodeContactRequest,
  onRevokeCode,
}) => {
  const [tierDraft, setTierDraft] = useState<AppTierMode>(appTierMode);
  const [lockedDraft, setLockedDraft] = useState<PremiumModuleKey[]>(premiumLockedModules);
  const [savingTier, setSavingTier] = useState(false);
  const [tierSavedMsg, setTierSavedMsg] = useState<string | null>(null);

  // Unified dropdown state
  const [selectedPreset, setSelectedPreset] = useState<UnifiedCodePresetKey>('premium_user');
  const [genDuration, setGenDuration] = useState<AccessCodeDurationDays>(365);
  const [genQuantity, setGenQuantity] = useState<number>(1);
  const [genLabel, setGenLabel] = useState<string>('');
  const [generating, setGenerating] = useState(false);
  const [justGenerated, setJustGenerated] = useState<string[]>([]);
  const [genError, setGenError] = useState<string | null>(null);

  const [processingReqId, setProcessingReqId] = useState<string | null>(null);
  const [revokingCodeId, setRevokingCodeId] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [aiAuditText, setAiAuditText] = useState<string[] | null>(null);

  // Quick VIP / Free Promo generator state
  const [vipDurationMode, setVipDurationMode] = useState<'year' | 'permanent'>('year');
  const [vipMaxUses, setVipMaxUses] = useState<number>(1);
  const [vipLabel, setVipLabel] = useState<string>('');
  const [vipGenerating, setVipGenerating] = useState(false);

  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'used' | 'revoked'>('all');
  const [kindFilter, setKindFilter] = useState<'all' | 'premium_user' | 'sponsor_ad' | 'org_reg' | 'org_issued'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const selectedPresetDef = useMemo(
    () => UNIFIED_CODE_OPTIONS.find((o) => o.key === selectedPreset) || UNIFIED_CODE_OPTIONS[0],
    [selectedPreset]
  );

  const pendingRequests = useMemo(
    () => orgCodeRequests.filter((r) => r.status === 'pending'),
    [orgCodeRequests]
  );

  const pendingContactRequests = useMemo(
    () => codeContactRequests.filter((r) => r.status === 'pending'),
    [codeContactRequests]
  );

  const stats = useMemo(() => {
    const active = accessCodes.filter((c) => c.status === 'active').length;
    const used = accessCodes.filter((c) => c.status === 'used').length;
    const revoked = accessCodes.filter((c) => c.status === 'revoked').length;
    const sponsors = accessCodes.filter((c) => c.kind === 'sponsor_ad').length;
    const orgRegs = accessCodes.filter((c) => c.kind.startsWith('org_')).length;
    const orgIssued = accessCodes.filter((c) => Boolean(c.orgId)).length;
    return { total: accessCodes.length, active, used, revoked, sponsors, orgRegs, orgIssued };
  }, [accessCodes]);

  // Per-organization self-generated code audit breakdown
  const orgCodeBreakdown = useMemo(() => {
    const map = new Map<
      string,
      {
        orgId: string;
        orgName: string;
        orgKind: string;
        total: number;
        used: number;
        active: number;
        revoked: number;
      }
    >();
    for (const c of accessCodes) {
      if (!c.orgId) continue;
      const existing = map.get(c.orgId) || {
        orgId: c.orgId,
        orgName: c.orgName || c.orgId,
        orgKind: getOrgKindLabel(c.orgKind),
        total: 0,
        used: 0,
        active: 0,
        revoked: 0,
      };
      existing.total += 1;
      if (c.status === 'used') existing.used += 1;
      else if (c.status === 'active') existing.active += 1;
      else existing.revoked += 1;
      map.set(c.orgId, existing);
    }
    return Array.from(map.values()).sort((a, b) => b.total - a.total);
  }, [accessCodes]);

  const filteredCodes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return accessCodes.filter((c) => {
      if (statusFilter !== 'all' && c.status !== statusFilter) return false;
      if (kindFilter === 'premium_user' && (c.kind !== 'premium_user' || !!c.orgId)) return false;
      if (kindFilter === 'sponsor_ad' && c.kind !== 'sponsor_ad') return false;
      if (kindFilter === 'org_reg' && !c.kind.startsWith('org_')) return false;
      if (kindFilter === 'org_issued' && !c.orgId) return false;
      if (!q) return true;
      return (
        c.code.toLowerCase().includes(q) ||
        (c.label || '').toLowerCase().includes(q) ||
        (c.orgName || '').toLowerCase().includes(q) ||
        (c.usedByEmail || '').toLowerCase().includes(q) ||
        getCodeKindBadge(c).toLowerCase().includes(q)
      );
    });
  }, [accessCodes, statusFilter, kindFilter, searchQuery]);

  const copyText = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey((cur) => (cur === key ? null : cur)), 2000);
    } catch {
      // ignore clipboard error in restricted iframe
    }
  };

  const runAiControlAudit = () => {
    const findings: string[] = [];
    const usagePct = stats.total > 0 ? Math.round((stats.used / stats.total) * 100) : 0;
    findings.push(
      `📊 Stanje platforme: ${registeredMembersCount} registrovanih članova, ${registeredOrgsCount} aktivnih organizacija, ukupno ${stats.total} kodova (${stats.used} iskorišćeno / ${usagePct}%, ${stats.active} slobodno, ${stats.revoked} poništeno).`
    );
    const totalPending = pendingContactRequests.length + pendingRequests.length;
    if (totalPending > 0) {
      findings.push(
        `🔔 Pažnja: ${totalPending} novih zahteva za pristupni kod čeka obradu (${pendingContactRequests.length} direktnih zahteva pojedinaca/organizacija/sponzora).`
      );
    } else {
      findings.push('✅ Nema zahteva za kodove na čekanju — sve je ažurno.');
    }
    const heavyUnusedOrgs = orgCodeBreakdown.filter((o) => o.active >= 15 && o.used / Math.max(1, o.total) < 0.25);
    if (heavyUnusedOrgs.length > 0) {
      findings.push(
        `⚠️ Upozorenje za kontrolu organizacija: ${heavyUnusedOrgs
          .map((o) => `${o.orgName} (${o.active} neiskorišćenih od ${o.total})`)
          .join(', ')} imaju veliki broj neiskorišćenih kodova.`
      );
    } else if (orgCodeBreakdown.length > 0) {
      findings.push(
        `✅ Sva udruženja/organizacije (${orgCodeBreakdown.length}) imaju uredan odnos izdatih i iskorišćenih kodova.`
      );
    }
    if (stats.orgRegs > 0) {
      const usedRegs = accessCodes.filter((c) => c.kind.startsWith('org_') && c.status === 'used').length;
      findings.push(
        `🏢 Kodovi za registraciju organizacija: iskorišćeno ${usedRegs} od ${stats.orgRegs} izdatih.`
      );
    }
    setAiAuditText(findings);
  };

  const handleExportOrgBreakdownCsv = () => {
    const rows = [
      ['Organizacija', 'Tip', 'Ukupno generisano', 'Iskorišćeno', 'Slobodno', 'Poništeno'].join(','),
      ...orgCodeBreakdown.map((o) =>
        [
          `"${o.orgName.replace(/"/g, '""')}"`,
          `"${o.orgKind}"`,
          o.total,
          o.used,
          o.active,
          o.revoked,
        ].join(',')
      ),
    ];
    const blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `eurofishhub-evidencija-kodova-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const toggleModule = (mod: PremiumModuleKey) => {
    setLockedDraft((prev) => (prev.includes(mod) ? prev.filter((m) => m !== mod) : [...prev, mod]));
  };

  const handleSaveTier = async () => {
    setSavingTier(true);
    setTierSavedMsg(null);
    try {
      await onSaveTierSettings(tierDraft, lockedDraft);
      setTierSavedMsg(
        tierDraft === 'demo'
          ? 'Sačuvano: Sajt je u DEMO režimu (sve opcije otključane).'
          : 'Sačuvano: Sajt je u PREMIJUM (v1.0) režimu — zaključani moduli traže aktivan kod.'
      );
    } catch (err) {
      setTierSavedMsg(err instanceof Error ? err.message : 'Greška pri čuvanju režima sajta.');
    } finally {
      setSavingTier(false);
    }
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setGenError(null);
    setGenerating(true);
    try {
      const qty = Math.max(1, Math.min(50, Math.floor(genQuantity || 1)));
      const codes = await onGenerateCodes({
        kind: selectedPresetDef.kind,
        durationDays: genDuration,
        sponsorTier: selectedPresetDef.sponsorTier,
        quantity: qty,
        label: genLabel.trim() || selectedPresetDef.label,
      });
      setJustGenerated(codes);
      setGenLabel('');
    } catch (err) {
      setGenError(err instanceof Error ? err.message : 'Greška pri generisanju kodova.');
    } finally {
      setGenerating(false);
    }
  };

  const handleGenerateVipFreeCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setGenError(null);
    setVipGenerating(true);
    try {
      const safeUses = Math.max(1, Math.min(1000, Math.floor(vipMaxUses || 1)));
      const isPerm = vipDurationMode === 'permanent';
      const codes = await onGenerateCodes({
        kind: 'premium_user',
        durationDays: isPerm ? 36500 : 365,
        permanent: isPerm,
        maxUses: safeUses,
        quantity: 1,
        label:
          vipLabel.trim() ||
          (isPerm
            ? `VIP Trajni besplatan kod (${safeUses}x)`
            : `VIP 1 godina besplatan kod (${safeUses}x)`),
      });
      setJustGenerated(codes);
      setVipLabel('');
    } catch (err) {
      setGenError(err instanceof Error ? err.message : 'Greška pri generisanju VIP koda.');
    } finally {
      setVipGenerating(false);
    }
  };

  const handleApproveContactReq = async (req: CodeContactRequestRecord) => {
    if (!onApproveCodeContactRequest) return;
    setProcessingReqId(req.id);
    setGenError(null);
    try {
      const code = await onApproveCodeContactRequest(req, 365);
      if (code) setJustGenerated([code]);
    } catch (err) {
      setGenError(err instanceof Error ? err.message : 'Greška pri odobravanju zahteva.');
    } finally {
      setProcessingReqId(null);
    }
  };

  const handleRejectContactReq = async (reqId: string) => {
    if (!onRejectCodeContactRequest) return;
    setProcessingReqId(reqId);
    try {
      await onRejectCodeContactRequest(reqId);
    } finally {
      setProcessingReqId(null);
    }
  };

  const handleApproveReq = async (req: OrgCodeRequestRecord) => {
    setProcessingReqId(req.id);
    setGenError(null);
    try {
      const codes = await onApproveOrgRequest(req);
      setJustGenerated(codes);
    } catch (err) {
      setGenError(err instanceof Error ? err.message : 'Greška pri odobravanju zahteva.');
    } finally {
      setProcessingReqId(null);
    }
  };

  const handleRejectReq = async (reqId: string) => {
    setProcessingReqId(reqId);
    try {
      await onRejectOrgRequest(reqId);
    } finally {
      setProcessingReqId(null);
    }
  };

  const handleRevoke = async (codeId: string) => {
    setRevokingCodeId(codeId);
    try {
      await onRevokeCode(codeId);
    } finally {
      setRevokingCodeId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* 0. UNIFIED ADMIN COUNTERS + AI AGENT CONTROL */}
      <section className="rounded-2xl border border-emerald-500/35 bg-slate-900/90 p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-extrabold text-white flex items-center gap-2">
              <Users className="w-5 h-5 text-emerald-400" />
              Objedinjeni kontrolni pregled & AI Agent nadzor
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Jedinstven uvid u broj registrovanih članova, organizacija, svih kodova i pristiglih zahteva.
            </p>
          </div>
          <button
            type="button"
            onClick={runAiControlAudit}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 px-3.5 py-2 text-xs font-extrabold text-slate-950 cursor-pointer"
          >
            <Bot className="w-4 h-4" />
            AI Kontrolni pregled kodova
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
          <div className="rounded-xl border border-emerald-500/30 bg-slate-950/80 p-3">
            <div className="text-[10px] font-bold uppercase text-slate-400">Reg. članova</div>
            <div className="mt-1 font-mono text-xl font-black text-emerald-300">
              {registeredMembersCount}
            </div>
          </div>
          <div className="rounded-xl border border-sky-500/30 bg-slate-950/80 p-3">
            <div className="text-[10px] font-bold uppercase text-slate-400">Organizacije</div>
            <div className="mt-1 font-mono text-xl font-black text-sky-300">
              {registeredOrgsCount}
            </div>
          </div>
          <div className="rounded-xl border border-slate-700 bg-slate-950/80 p-3">
            <div className="text-[10px] font-bold uppercase text-slate-400">Ukupno kodova</div>
            <div className="mt-1 font-mono text-xl font-black text-white">{stats.total}</div>
          </div>
          <div className="rounded-xl border border-sky-500/30 bg-slate-950/80 p-3">
            <div className="text-[10px] font-bold uppercase text-slate-400">Iskorišćeno</div>
            <div className="mt-1 font-mono text-xl font-black text-sky-300">{stats.used}</div>
          </div>
          <div className="rounded-xl border border-emerald-500/30 bg-slate-950/80 p-3">
            <div className="text-[10px] font-bold uppercase text-slate-400">Slobodno</div>
            <div className="mt-1 font-mono text-xl font-black text-emerald-300">{stats.active}</div>
          </div>
          <div className="rounded-xl border border-amber-500/30 bg-slate-950/80 p-3">
            <div className="text-[10px] font-bold uppercase text-slate-400">Zahtevi čekaju</div>
            <div className="mt-1 font-mono text-xl font-black text-amber-300">
              {pendingContactRequests.length + pendingRequests.length}
            </div>
          </div>
        </div>

        {aiAuditText && (
          <div className="rounded-xl border border-emerald-400/35 bg-emerald-950/40 p-3.5 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-emerald-200 flex items-center gap-1.5">
                <Bot className="w-4 h-4" /> AI Kontrolni izveštaj
              </span>
              <button
                type="button"
                onClick={() => setAiAuditText(null)}
                className="text-[11px] text-slate-400 hover:text-white cursor-pointer"
              >
                Zatvori
              </button>
            </div>
            {aiAuditText.map((line, i) => (
              <p key={i} className="text-xs text-emerald-100 leading-relaxed">
                {line}
              </p>
            ))}
          </div>
        )}
      </section>

      {/* 0.5 QUICK ADMIN VIP / FREE PROMO GENERATOR (1 year or permanent + maxUses) */}
      <section className="rounded-2xl border border-amber-400/40 bg-gradient-to-br from-amber-950/40 via-slate-900 to-slate-900 p-4 sm:p-5 space-y-3">
        <div>
          <h3 className="text-base font-extrabold text-white flex items-center gap-2">
            <Crown className="w-5 h-5 text-amber-400" />
            Admin generator besplatnih (VIP / Promo) kodova
          </h3>
          <p className="text-xs text-slate-300 mt-0.5">
            Jednostavan generator za besplatan Premium bez plaćanja — korisnik unosi kod u polje „Imaš besplatan kod?“ na ekranu naplate.
          </p>
        </div>

        <form onSubmit={handleGenerateVipFreeCode} className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end">
          <div className="sm:col-span-3">
            <label className="block text-[11px] font-bold text-amber-200 mb-1">Trajanje</label>
            <select
              value={vipDurationMode}
              onChange={(e) => setVipDurationMode(e.target.value as 'year' | 'permanent')}
              className="w-full rounded-xl bg-slate-950 border border-amber-500/40 px-3 py-2.5 text-xs font-bold text-white"
            >
              <option value="year">1 godina (365 dana)</option>
              <option value="permanent">Trajno (VIP zauvek)</option>
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className="block text-[11px] font-bold text-amber-200 mb-1">Broj korišćenja</label>
            <input
              type="number"
              min={1}
              max={1000}
              value={vipMaxUses}
              onChange={(e) => setVipMaxUses(Math.max(1, Number(e.target.value) || 1))}
              className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2.5 text-xs font-bold text-white"
            />
          </div>
          <div className="sm:col-span-4">
            <label className="block text-[11px] font-bold text-slate-300 mb-1">Napomena (opciono)</label>
            <input
              type="text"
              maxLength={100}
              value={vipLabel}
              onChange={(e) => setVipLabel(e.target.value)}
              placeholder="npr. Poklon za prijatelje / Promocija"
              className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2.5 text-xs text-white placeholder:text-slate-500"
            />
          </div>
          <div className="sm:col-span-3">
            <button
              type="submit"
              disabled={vipGenerating}
              className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-xs disabled:opacity-50 cursor-pointer"
            >
              {vipGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              Generiši VIP kod
            </button>
          </div>
        </form>
      </section>

      {/* 1. UNIFIED DROPDOWN CODE GENERATOR (All Organizations + Sponsors + Premium Users) */}
      <section className="rounded-2xl border border-emerald-500/30 bg-slate-900/80 p-4 sm:p-5 space-y-4">
        <div>
          <h3 className="text-base font-extrabold text-white flex items-center gap-2">
            <Gift className="w-5 h-5 text-emerald-400" />
            Generiši kod za Sponzore ili Premijum nalog
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            Organizacije se registruju direktno bez registracionog koda (članovima dele svoj članski kod unutar organizacije). Ovde izdaješ kodove za Sponzore (VIP baner / kartica) i pojedinačne Premijum naloge.
          </p>
        </div>

        <form onSubmit={handleGenerate} className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
            <div className="sm:col-span-6">
              <label className="block text-[11px] font-bold text-slate-300 mb-1">
                Tip / Namena koda
              </label>
              <select
                value={selectedPreset}
                onChange={(e) => setSelectedPreset(e.target.value as UnifiedCodePresetKey)}
                className="w-full rounded-xl bg-slate-950 border border-emerald-500/40 px-3 py-2.5 text-xs font-bold text-white"
              >
                <optgroup label="Korisnici / Nagrade">
                  {UNIFIED_CODE_OPTIONS.filter((o) => o.kind === 'premium_user').map((o) => (
                    <option key={o.key} value={o.key}>
                      {o.label}
                    </option>
                  ))}
                </optgroup>
                <optgroup label="Sponzori / Partneri (po dogovoru)">
                  {UNIFIED_CODE_OPTIONS.filter((o) => o.kind === 'sponsor_ad').map((o) => (
                    <option key={o.key} value={o.key}>
                      {o.label}
                    </option>
                  ))}
                </optgroup>
              </select>
              <p className="mt-1 text-[11px] text-emerald-300/90">{selectedPresetDef.desc}</p>
            </div>

            <div className="sm:col-span-3">
              <label className="block text-[11px] font-bold text-slate-300 mb-1">Trajanje koda</label>
              <select
                value={genDuration}
                onChange={(e) => setGenDuration(Number(e.target.value) as AccessCodeDurationDays)}
                className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2.5 text-xs font-bold text-white"
              >
                {DURATION_OPTIONS.map((d) => (
                  <option key={d.days} value={d.days}>
                    {d.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-3">
              <label className="block text-[11px] font-bold text-slate-300 mb-1">Količina (1–50)</label>
              <input
                type="number"
                min={1}
                max={50}
                value={genQuantity}
                onChange={(e) => setGenQuantity(Number(e.target.value))}
                className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2.5 text-xs text-white"
              />
            </div>

            <div className="sm:col-span-8">
              <label className="block text-[11px] font-bold text-slate-300 mb-1">
                Oznaka / kome šalješ kod (npr. USR Dunavac, Radnja Ribolovac, Marko P.)
              </label>
              <input
                type="text"
                maxLength={120}
                value={genLabel}
                onChange={(e) => setGenLabel(e.target.value)}
                placeholder="Opciono — radi lakše evidencije"
                className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-xs text-white placeholder:text-slate-500"
              />
            </div>

            <div className="sm:col-span-4 flex items-end">
              <button
                type="submit"
                disabled={generating}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs disabled:opacity-50 cursor-pointer"
              >
                {generating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                Generiši {genQuantity > 1 ? `${genQuantity} kodova` : 'jedinstveni kod'}
              </button>
            </div>
          </div>

          {genError && (
            <div className="rounded-xl bg-rose-500/15 border border-rose-500/40 px-3 py-2 text-xs text-rose-200">
              {genError}
            </div>
          )}
        </form>

        {justGenerated.length > 0 && (
          <div className="rounded-xl border border-emerald-400/40 bg-emerald-950/40 p-3.5 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-extrabold text-emerald-200">
                Upravo generisani kodovi ({justGenerated.length}):
              </span>
              <button
                type="button"
                onClick={() => copyText(justGenerated.join('\n'), 'batch_all')}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/40 text-[11px] font-bold text-emerald-100 cursor-pointer"
              >
                {copiedKey === 'batch_all' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedKey === 'batch_all' ? 'Kopirano!' : 'Kopiraj sve'}
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-1.5 max-h-40 overflow-y-auto">
              {justGenerated.map((code) => (
                <div
                  key={code}
                  className="flex items-center justify-between gap-2 rounded-lg bg-slate-950/80 border border-emerald-500/30 px-2.5 py-1.5 font-mono text-xs text-emerald-200"
                >
                  <span>{code}</span>
                  <button
                    type="button"
                    onClick={() => copyText(code, code)}
                    className="text-slate-400 hover:text-white cursor-pointer"
                    title="Kopiraj kod"
                  >
                    {copiedKey === code ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* 2. INCOMING CODE REQUESTS FROM UNAFFILIATED MEMBERS, ORGANIZATIONS & SPONSORS */}
      <section className="rounded-2xl border border-sky-500/30 bg-slate-900/80 p-4 sm:p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-base font-extrabold text-white flex items-center gap-2">
            <Mail className="w-5 h-5 text-sky-400" />
            Pristigli zahtevi za pristupni kod (Pojedinci bez udruženja, Organizacije, Sponzori)
            {pendingContactRequests.length > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-rose-500 text-white text-[11px] font-black">
                {pendingContactRequests.length}
              </span>
            )}
          </h3>
        </div>
        {pendingContactRequests.length === 0 ? (
          <div className="rounded-xl bg-slate-950/60 border border-slate-800 p-4 text-xs text-slate-400 text-center">
            Trenutno nema novih zahteva za pristupni kod na čekanju.
          </div>
        ) : (
          <div className="space-y-2.5">
            {pendingContactRequests.map((req) => (
              <div
                key={req.id}
                className="rounded-xl border border-sky-500/30 bg-slate-950/70 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-extrabold text-white">{req.requesterName}</span>
                    <span className="px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-200 text-[10px] font-extrabold uppercase">
                      {getContactRequestKindLabel(req.requestKind)}
                    </span>
                    {req.organizationName && (
                      <span className="px-2 py-0.5 rounded-md bg-sky-500/15 text-sky-300 text-[10px] font-bold">
                        {req.organizationName}
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-slate-400">
                    Email: <span className="text-slate-200">{req.requesterEmail}</span>
                    {req.requesterPhone ? ` · Tel: ${req.requesterPhone}` : ''}
                    {req.message ? ` · Poruka: ${req.message}` : ''}
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {onApproveCodeContactRequest && (
                    <button
                      type="button"
                      disabled={processingReqId === req.id}
                      onClick={() => handleApproveContactReq(req)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs disabled:opacity-50 cursor-pointer"
                    >
                      {processingReqId === req.id ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      )}
                      Generiši odgovarajući kod
                    </button>
                  )}
                  {onRejectCodeContactRequest && (
                    <button
                      type="button"
                      disabled={processingReqId === req.id}
                      onClick={() => handleRejectContactReq(req.id)}
                      className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/40 text-rose-300 font-bold text-xs disabled:opacity-50 cursor-pointer"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      Odbij
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 3. PER-ORGANIZATION SELF-GENERATED CODES CONTROL TABLE */}
      <section className="rounded-2xl border border-amber-500/30 bg-slate-900/80 p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
              <Building2 className="w-4 h-4 text-amber-400" />
              Kontrolni pregled kodova po organizacijama ({orgCodeBreakdown.length})
            </h3>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Registrovane organizacije same generišu kodove za svoje članove — ovde uvek imaš jasan uvid koliko je koja izdala, a koliko je iskorišćeno.
            </p>
          </div>
          {orgCodeBreakdown.length > 0 && (
            <button
              type="button"
              onClick={handleExportOrgBreakdownCsv}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 px-3 py-1.5 text-[11px] font-bold text-slate-200 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Izvezi CSV
            </button>
          )}
        </div>

        {orgCodeBreakdown.length === 0 ? (
          <div className="rounded-xl bg-slate-950/60 border border-slate-800 p-4 text-xs text-slate-400 text-center">
            Nijedna organizacija još nije generisala članske kodove.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800 text-[10px] uppercase tracking-wider text-slate-400">
                  <th className="py-2 pr-3">Organizacija</th>
                  <th className="py-2 pr-3">Tip</th>
                  <th className="py-2 pr-3 text-right">Ukupno izdato</th>
                  <th className="py-2 pr-3 text-right">Iskorišćeno</th>
                  <th className="py-2 pr-3 text-right">Slobodno</th>
                  <th className="py-2 text-right">Poništeno</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {orgCodeBreakdown.map((row) => (
                  <tr key={row.orgId} className="text-slate-200">
                    <td className="py-2 pr-3 font-bold text-white">{row.orgName}</td>
                    <td className="py-2 pr-3 text-slate-400">{row.orgKind}</td>
                    <td className="py-2 pr-3 text-right font-mono font-bold">{row.total}</td>
                    <td className="py-2 pr-3 text-right font-mono font-bold text-sky-300">{row.used}</td>
                    <td className="py-2 pr-3 text-right font-mono font-bold text-emerald-300">{row.active}</td>
                    <td className="py-2 text-right font-mono text-rose-300">{row.revoked}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Legacy pending org batch requests (if any still exist) */}
      {pendingRequests.length > 0 && (
        <section className="rounded-2xl border border-slate-700/80 bg-slate-900/80 p-4 space-y-2.5">
          <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
            <Building2 className="w-4 h-4 text-sky-400" />
            Stariji zahtevi organizacija ({pendingRequests.length})
          </h3>
          {pendingRequests.map((req) => (
            <div
              key={req.id}
              className="rounded-xl border border-sky-500/30 bg-slate-950/70 p-3 flex flex-wrap items-center justify-between gap-2"
            >
              <div className="text-xs text-slate-200">
                <strong>{req.orgName}</strong> · {req.quantity} kodova × {getDurationLabel(req.durationDays)}
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={processingReqId === req.id}
                  onClick={() => handleApproveReq(req)}
                  className="px-3 py-1.5 rounded-lg bg-emerald-500 text-slate-950 font-bold text-xs cursor-pointer"
                >
                  Odobri
                </button>
                <button
                  type="button"
                  disabled={processingReqId === req.id}
                  onClick={() => handleRejectReq(req.id)}
                  className="px-3 py-1.5 rounded-lg bg-rose-500/20 text-rose-300 font-bold text-xs cursor-pointer"
                >
                  Odbij
                </button>
              </div>
            </div>
          ))}
        </section>
      )}

      {/* 4. Demo <-> Premijum v1.0 Switch */}
      <section className="rounded-2xl border border-amber-500/30 bg-slate-900/80 p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="text-base font-extrabold text-white flex items-center gap-2">
              <Crown className="w-5 h-5 text-amber-400" />
              Režim rada sajta: Demo ↔ Premijum (v1.0)
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              U Demo režimu ceo sajt je otključan. Prelaskom na Premijum, odabrani napredni moduli traže važeći pristupni kod.
            </p>
          </div>
          <span
            className={`px-3 py-1 rounded-full text-xs font-extrabold border ${
              appTierMode === 'premium'
                ? 'bg-amber-500/20 border-amber-400/50 text-amber-200'
                : 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200'
            }`}
          >
            Trenutno aktivno: {appTierMode === 'premium' ? 'PREMIJUM (v1.0)' : 'DEMO (Besplatno)'}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setTierDraft('demo')}
            className={`text-left p-3.5 rounded-xl border transition-all cursor-pointer ${
              tierDraft === 'demo'
                ? 'bg-emerald-500/15 border-emerald-400 text-white'
                : 'bg-slate-950/60 border-slate-700/70 text-slate-300 hover:border-slate-500'
            }`}
          >
            <div className="font-extrabold text-sm flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-400" />
              DEMO režim (Sve otključano)
            </div>
            <p className="text-[11px] text-slate-400 mt-1">
              Svi ribolovci koriste sve opcije besplatno dok testirate i promovišete platformu.
            </p>
          </button>

          <button
            type="button"
            onClick={() => setTierDraft('premium')}
            className={`text-left p-3.5 rounded-xl border transition-all cursor-pointer ${
              tierDraft === 'premium'
                ? 'bg-amber-500/15 border-amber-400 text-white'
                : 'bg-slate-950/60 border-slate-700/70 text-slate-300 hover:border-slate-500'
            }`}
          >
            <div className="font-extrabold text-sm flex items-center gap-2">
              <Crown className="w-4 h-4 text-amber-400" />
              PREMIJUM režim (v1.0 — Kodovi)
            </div>
            <p className="text-[11px] text-slate-400 mt-1">
              Napredni moduli ispod zahtevaju pojedinačni Premijum kod (30/60/180/365 dana).
            </p>
          </button>
        </div>

        <div className="rounded-xl bg-slate-950/60 border border-slate-800 p-3.5 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-slate-200">
              Moduli koji se zaključavaju u Premijum režimu:
            </span>
            <span className="text-[11px] text-emerald-300 flex items-center gap-1 font-semibold">
              <ShieldCheck className="w-3.5 h-3.5" />
              Unos ulova, prognoza, vodostaj i javne mape ostaju UVEK BESPLATNI
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {PREMIUM_MODULE_OPTIONS.map((opt) => {
              const checked = lockedDraft.includes(opt.key);
              return (
                <label
                  key={opt.key}
                  className={`flex items-start gap-2.5 p-2.5 rounded-lg border cursor-pointer transition-colors ${
                    checked
                      ? 'bg-amber-500/10 border-amber-500/40 text-amber-100'
                      : 'bg-slate-900/60 border-slate-800 text-slate-400'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleModule(opt.key)}
                    className="mt-0.5 rounded border-slate-600 accent-amber-500"
                  />
                  <span className="text-xs leading-snug">
                    <strong className="block text-slate-100">{opt.label}</strong>
                    <span className="text-[11px] text-slate-400">{opt.desc}</span>
                  </span>
                </label>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          {tierSavedMsg ? (
            <span className="text-xs font-semibold text-emerald-300">{tierSavedMsg}</span>
          ) : (
            <span className="text-[11px] text-slate-500">
              Promena stupa na snagu odmah za sve korisnike u realnom vremenu.
            </span>
          )}
          <button
            type="button"
            onClick={handleSaveTier}
            disabled={savingTier}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs disabled:opacity-50 cursor-pointer"
          >
            {savingTier ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
            Sačuvaj režim sajta
          </button>
        </div>
      </section>

      {/* 5. Ledger of all issued codes */}
      <section className="rounded-2xl border border-slate-700/80 bg-slate-900/80 p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
            <KeyRound className="w-4 h-4 text-amber-400" />
            Evidencija svih kodova ({stats.total})
          </h3>
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
            <span className="px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-300">Slobodni: {stats.active}</span>
            <span className="px-2 py-0.5 rounded-md bg-sky-500/15 text-sky-300">Iskorišćeni: {stats.used}</span>
            <span className="px-2 py-0.5 rounded-md bg-purple-500/15 text-purple-300">Reg. Org: {stats.orgRegs}</span>
            <span className="px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-300">Sponzori: {stats.sponsors}</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 min-w-[180px]">
            <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Pretraži kod, organizaciju, tip, mejl..."
              className="w-full rounded-xl bg-slate-950 border border-slate-700 pl-8 pr-3 py-1.5 text-xs text-white placeholder:text-slate-500"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'all' | 'active' | 'used' | 'revoked')}
            className="rounded-xl bg-slate-950 border border-slate-700 px-2.5 py-1.5 text-xs text-slate-200"
          >
            <option value="all">Svi statusi</option>
            <option value="active">Slobodni</option>
            <option value="used">Iskorišćeni</option>
            <option value="revoked">Poništeni</option>
          </select>
          <select
            value={kindFilter}
            onChange={(e) =>
              setKindFilter(e.target.value as 'all' | 'premium_user' | 'sponsor_ad' | 'org_reg' | 'org_issued')
            }
            className="rounded-xl bg-slate-950 border border-slate-700 px-2.5 py-1.5 text-xs text-slate-200"
          >
            <option value="all">Sve namene</option>
            <option value="org_reg">Registracija organizacija</option>
            <option value="org_issued">Kodovi koje su izdale organizacije</option>
            <option value="sponsor_ad">Sponzori sajta</option>
            <option value="premium_user">Pojedinačni Premijum</option>
          </select>
        </div>

        {filteredCodes.length === 0 ? (
          <div className="rounded-xl bg-slate-950/60 border border-slate-800 p-4 text-xs text-slate-400 text-center">
            Nema kodova koji odgovaraju filteru.
          </div>
        ) : (
          <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
            {filteredCodes.slice(0, 150).map((item) => (
              <div
                key={item.id}
                className="rounded-xl border border-slate-800 bg-slate-950/70 px-3 py-2.5 flex flex-wrap items-center justify-between gap-2"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-extrabold text-white">{item.code}</span>
                    <span
                      className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase ${
                        item.status === 'active'
                          ? 'bg-emerald-500/15 text-emerald-300'
                          : item.status === 'used'
                          ? 'bg-sky-500/15 text-sky-300'
                          : 'bg-rose-500/15 text-rose-300'
                      }`}
                    >
                      {item.status === 'active' ? 'Slobodan' : item.status === 'used' ? 'Iskorišćen' : 'Poništen'}
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-slate-800 text-slate-200 text-[10px] font-bold">
                      {getCodeKindBadge(item)} · {getDurationLabel(item.durationDays)}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-400 mt-1 truncate">
                    {item.orgName ? `Izdao: ${item.orgName}` : item.label || 'Admin kod'}
                    {item.usedByEmail ? ` · Iskoristio: ${item.usedByEmail}` : ''}
                    {item.usedAtIso ? ` (${new Date(item.usedAtIso).toLocaleDateString('sr-RS')})` : ''}
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  {item.status === 'active' && (
                    <>
                      <button
                        type="button"
                        onClick={() => copyText(item.code, item.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-bold cursor-pointer"
                      >
                        {copiedKey === item.id ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                        {copiedKey === item.id ? 'Kopirano' : 'Kopiraj'}
                      </button>
                      <button
                        type="button"
                        disabled={revokingCodeId === item.id}
                        onClick={() => handleRevoke(item.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 text-[11px] font-bold disabled:opacity-50 cursor-pointer"
                        title="Poništi neiskorišćen kod"
                      >
                        {revokingCodeId === item.id ? <Loader2 className="w-3 h-3 animate-spin" /> : <Ban className="w-3 h-3" />}
                        Poništi
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
