import React, { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  Edit3,
  KeyRound,
  Lock,
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
  Trash2,
  Trophy,
  UserCheck,
  UserPlus,
  Users,
  X,
  XCircle,
} from 'lucide-react';
import type {
  AssociationInviteCode,
  AssociationMemberCategory,
  AssociationRosterEntry,
  CompetitionRegistration,
  FishingAssociation,
  FishingCompetition,
} from '../types/fishing';

interface PresidentDashboardPanelProps {
  association: FishingAssociation;
  roster: AssociationRosterEntry[];
  invites: AssociationInviteCode[];
  clubCompetitions: FishingCompetition[];
  registrationsByComp: Record<string, CompetitionRegistration[]>;
  onSaveRosterEntry: (
    payload: {
      id?: string;
      assocId: string;
      fullName: string;
      category: AssociationMemberCategory;
      seasonYear: number;
      permitNumber?: string;
      permitPurchased: boolean;
      membershipFeePaid: boolean;
      feePaidDate?: string;
      phone?: string;
      interestedInApp: boolean;
      inviteCode?: string;
      notes?: string;
    },
    autoGenerateInvite?: boolean,
  ) => Promise<{ entryId?: string; inviteCode?: string } | void>;
  onDeleteRosterEntry: (assocId: string, entryId: string) => Promise<void>;
  onGenerateInviteForMember: (
    assoc: FishingAssociation,
    memberName: string,
    rosterEntryId?: string,
  ) => Promise<string | null>;
  onRevokeInvite: (code: string) => Promise<void>;
}

const CATEGORY_LABELS: Record<AssociationMemberCategory, string> = {
  senior: 'Senior',
  junior: 'Junior',
  penzioner: 'Penzioner',
  povlasceni: 'Povlašćeni',
};

function escapeCsv(val: string | number | boolean | undefined): string {
  const s = String(val ?? '');
  if (s.includes(',') || s.includes('"') || s.includes('\n')) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

function downloadCsvFile(filename: string, csvContent: string) {
  const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export const PresidentDashboardPanel: React.FC<PresidentDashboardPanelProps> = ({
  association,
  roster,
  invites,
  clubCompetitions,
  registrationsByComp,
  onSaveRosterEntry,
  onDeleteRosterEntry,
  onGenerateInviteForMember,
  onRevokeInvite,
}) => {
  const currentYear = new Date().getFullYear();
  const [seasonFilter, setSeasonFilter] = useState<number | 'all'>(currentYear);
  const [statusFilter, setStatusFilter] = useState<'all' | 'no_permit' | 'no_fee' | 'app_interested'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSubTab, setActiveSubTab] = useState<'roster' | 'invites' | 'competitions'>('roster');

  const [showMemberForm, setShowMemberForm] = useState(false);
  const [editingEntryId, setEditingEntryId] = useState<string | null>(null);
  const [fullName, setFullName] = useState('');
  const [category, setCategory] = useState<AssociationMemberCategory>('senior');
  const [seasonYear, setSeasonYear] = useState<number>(currentYear);
  const [permitNumber, setPermitNumber] = useState('');
  const [permitPurchased, setPermitPurchased] = useState(true);
  const [membershipFeePaid, setMembershipFeePaid] = useState(true);
  const [feePaidDate, setFeePaidDate] = useState(new Date().toISOString().slice(0, 10));
  const [phone, setPhone] = useState('');
  const [interestedInApp, setInterestedInApp] = useState(false);
  const [existingInviteCode, setExistingInviteCode] = useState<string | undefined>(undefined);
  const [notes, setNotes] = useState('');

  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [generatingForId, setGeneratingForId] = useState<string | null>(null);

  const assocInvites = useMemo(
    () => invites.filter((inv) => inv.assocId === association.id),
    [invites, association.id],
  );

  const inviteByCode = useMemo(() => {
    const map: Record<string, AssociationInviteCode> = {};
    assocInvites.forEach((inv) => {
      map[inv.code] = inv;
    });
    return map;
  }, [assocInvites]);

  const activeUnusedInvitesCount = useMemo(() => {
    const now = Date.now();
    return assocInvites.filter(
      (inv) => inv.status === 'active' && Date.parse(inv.expiresAtIso) > now,
    ).length;
  }, [assocInvites]);

  const myAssocCompetitions = useMemo(
    () => clubCompetitions.filter((c) => c.assocId === association.id),
    [clubCompetitions, association.id],
  );

  const totalLocalCompRegistrations = useMemo(() => {
    return myAssocCompetitions.reduce((sum, comp) => {
      const list = registrationsByComp[comp.id] || [];
      return sum + Math.max(list.length, comp.registeredCount || 0);
    }, 0);
  }, [myAssocCompetitions, registrationsByComp]);

  const availableYears = useMemo(() => {
    const yrs = new Set<number>([currentYear, currentYear - 1, currentYear + 1]);
    roster.forEach((r) => yrs.add(r.seasonYear));
    return Array.from(yrs).sort((a, b) => b - a);
  }, [roster, currentYear]);

  const seasonRoster = useMemo(() => {
    if (seasonFilter === 'all') return roster;
    return roster.filter((r) => r.seasonYear === seasonFilter);
  }, [roster, seasonFilter]);

  const filteredRoster = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return seasonRoster.filter((entry) => {
      if (statusFilter === 'no_permit' && entry.permitPurchased) return false;
      if (statusFilter === 'no_fee' && entry.membershipFeePaid) return false;
      if (statusFilter === 'app_interested' && !entry.interestedInApp) return false;
      if (!q) return true;
      return (
        entry.fullName.toLowerCase().includes(q) ||
        (entry.permitNumber || '').toLowerCase().includes(q) ||
        (entry.phone || '').toLowerCase().includes(q) ||
        (entry.inviteCode || '').toLowerCase().includes(q)
      );
    });
  }, [seasonRoster, statusFilter, searchQuery]);

  const stats = useMemo(() => {
    const total = seasonRoster.length;
    const permits = seasonRoster.filter((r) => r.permitPurchased).length;
    const fees = seasonRoster.filter((r) => r.membershipFeePaid).length;
    const permitPct = total > 0 ? Math.round((permits / total) * 100) : 0;
    const feePct = total > 0 ? Math.round((fees / total) * 100) : 0;
    const interested = seasonRoster.filter((r) => r.interestedInApp).length;
    return { total, permits, fees, permitPct, feePct, interested };
  }, [seasonRoster]);

  const resetForm = () => {
    setEditingEntryId(null);
    setFullName('');
    setCategory('senior');
    setSeasonYear(typeof seasonFilter === 'number' ? seasonFilter : currentYear);
    setPermitNumber('');
    setPermitPurchased(true);
    setMembershipFeePaid(true);
    setFeePaidDate(new Date().toISOString().slice(0, 10));
    setPhone('');
    setInterestedInApp(false);
    setExistingInviteCode(undefined);
    setNotes('');
  };

  const openNewForm = () => {
    resetForm();
    setShowMemberForm(true);
    setFeedback(null);
  };

  const openEditForm = (entry: AssociationRosterEntry) => {
    setEditingEntryId(entry.id);
    setFullName(entry.fullName);
    setCategory(entry.category);
    setSeasonYear(entry.seasonYear);
    setPermitNumber(entry.permitNumber || '');
    setPermitPurchased(entry.permitPurchased);
    setMembershipFeePaid(entry.membershipFeePaid);
    setFeePaidDate(entry.feePaidDate || new Date().toISOString().slice(0, 10));
    setPhone(entry.phone || '');
    setInterestedInApp(entry.interestedInApp);
    setExistingInviteCode(entry.inviteCode);
    setNotes(entry.notes || '');
    setShowMemberForm(true);
    setFeedback(null);
  };

  const handleSubmitMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) {
      setFeedback('Unesi ime i prezime člana.');
      return;
    }
    const wantsNewInvite = interestedInApp && !existingInviteCode;
    if (wantsNewInvite && activeUnusedInvitesCount >= 50) {
      setFeedback('Dostignut je limit od 50 aktivnih pozivnih kodova. Opozovi stare kodove pre kreiranja novog.');
      return;
    }

    setSaving(true);
    setFeedback(null);
    try {
      const res = await onSaveRosterEntry(
        {
          id: editingEntryId || undefined,
          assocId: association.id,
          fullName: fullName.trim().slice(0, 120),
          category,
          seasonYear,
          permitNumber: permitNumber.trim().slice(0, 60) || undefined,
          permitPurchased,
          membershipFeePaid,
          feePaidDate: membershipFeePaid ? feePaidDate || undefined : undefined,
          phone: phone.trim().slice(0, 40) || undefined,
          interestedInApp,
          inviteCode: existingInviteCode,
          notes: notes.trim().slice(0, 400) || undefined,
        },
        wantsNewInvite,
      );
      setShowMemberForm(false);
      resetForm();
      if (res && res.inviteCode) {
        setFeedback(`Član je sačuvan i generisan je jednokratni pozivni kod: ${res.inviteCode}`);
      } else {
        setFeedback(editingEntryId ? 'Podaci člana su ažurirani.' : 'Član je dodat u bazu udruženja.');
      }
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Greška pri čuvanju člana.');
    } finally {
      setSaving(false);
    }
  };

  const handleQuickToggle = async (
    entry: AssociationRosterEntry,
    field: 'permitPurchased' | 'membershipFeePaid',
  ) => {
    try {
      const nextPermit = field === 'permitPurchased' ? !entry.permitPurchased : entry.permitPurchased;
      const nextFee = field === 'membershipFeePaid' ? !entry.membershipFeePaid : entry.membershipFeePaid;
      await onSaveRosterEntry(
        {
          id: entry.id,
          assocId: association.id,
          fullName: entry.fullName,
          category: entry.category,
          seasonYear: entry.seasonYear,
          permitNumber: entry.permitNumber,
          permitPurchased: nextPermit,
          membershipFeePaid: nextFee,
          feePaidDate: nextFee ? entry.feePaidDate || new Date().toISOString().slice(0, 10) : undefined,
          phone: entry.phone,
          interestedInApp: entry.interestedInApp,
          inviteCode: entry.inviteCode,
          notes: entry.notes,
        },
        false,
      );
    } catch {
      setFeedback('Nije moguće ažurirati status člana.');
    }
  };

  const handleGenerateInviteClick = async (entry: AssociationRosterEntry) => {
    if (activeUnusedInvitesCount >= 50) {
      setFeedback('Limit od 50 aktivnih neiskorišćenih kodova je popunjen. Opozovi neke kodove.');
      return;
    }
    setGeneratingForId(entry.id);
    setFeedback(null);
    try {
      const code = await onGenerateInviteForMember(association, entry.fullName, entry.id);
      if (code) {
        setFeedback(`Generisan jednokratni kod za ${entry.fullName}: ${code}`);
      }
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Greška pri generisanju koda.');
    } finally {
      setGeneratingForId(null);
    }
  };

  const handleCopyInviteMessage = async (code: string, memberName: string) => {
    const text = `Pozdrav ${memberName}! Dobro došao u Ribolovački duh (EvroFishHub) — udruženje ${association.name} (${association.city}). Otvori aplikaciju, idi na sekciju "Udruženja" i unesi svoj lični jednokratni pozivni kod: ${code} (važi 14 dana). Bistro!`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedCode(code);
      setTimeout(() => setCopiedCode(null), 2500);
    } catch {
      setFeedback(`Kopiraj kod ručno: ${code}`);
    }
  };

  const handleExportCsv = () => {
    const header = [
      'Ime i prezime',
      'Kategorija',
      'Sezona',
      'Broj dozvole',
      'Kupljena dozvola',
      'Placena clanarina',
      'Datum uplate',
      'Telefon',
      'Zainteresovan za app',
      'Pozivni kod',
      'Napomena',
    ].join(',');
    const rows = filteredRoster.map((r) =>
      [
        escapeCsv(r.fullName),
        escapeCsv(CATEGORY_LABELS[r.category]),
        escapeCsv(r.seasonYear),
        escapeCsv(r.permitNumber || ''),
        escapeCsv(r.permitPurchased ? 'DA' : 'NE'),
        escapeCsv(r.membershipFeePaid ? 'DA' : 'NE'),
        escapeCsv(r.feePaidDate || ''),
        escapeCsv(r.phone || ''),
        escapeCsv(r.interestedInApp ? 'DA' : 'NE'),
        escapeCsv(r.inviteCode || ''),
        escapeCsv(r.notes || ''),
      ].join(','),
    );
    const safeName = association.name.toLowerCase().replace(/[^a-z0-9]+/g, '_').slice(0, 32);
    downloadCsvFile(`evidencija_${safeName}_${seasonFilter}.csv`, [header, ...rows].join('\n'));
  };

  const getInviteBadge = (inv?: AssociationInviteCode) => {
    if (!inv) return null;
    if (inv.status === 'used') {
      return (
        <span className="inline-flex items-center gap-1 rounded-md bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-800">
          <Check className="h-3 w-3" /> Iskorišćen
        </span>
      );
    }
    if (inv.status === 'revoked') {
      return (
        <span className="inline-flex items-center gap-1 rounded-md bg-slate-200 px-2 py-0.5 text-[11px] font-bold text-slate-700">
          Opozvan
        </span>
      );
    }
    const expired = Date.parse(inv.expiresAtIso) <= Date.now();
    if (expired) {
      return (
        <span className="inline-flex items-center gap-1 rounded-md bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-800">
          Istekao
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 rounded-md bg-sky-100 px-2 py-0.5 text-[11px] font-bold text-sky-800">
        Aktivan
      </span>
    );
  };

  return (
    <section className="rounded-2xl border-2 border-[#134E3A]/30 bg-white p-4 sm:p-6 shadow-sm space-y-5">
      {/* Header & Privacy Badge */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between border-b border-[#DDE3DA] pb-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 rounded-lg bg-[#134E3A] px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-white">
            <Lock className="h-3.5 w-3.5" />
            Privatni kabinet predsednika — vidljivo samo tebi
          </div>
          <h3 className="text-lg sm:text-xl font-extrabold text-[#141E19]">
            Evidencija i statistika: {association.name}
          </h3>
          <p className="text-xs text-[#4A5A51]">
            Prati godišnje dozvole, plaćene članarine, prijave za lokalna takmičenja i šalji lične pozivne kodove za aplikaciju Ribolovački duh.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={seasonFilter}
            onChange={(e) => setSeasonFilter(e.target.value === 'all' ? 'all' : Number(e.target.value))}
            className="rounded-lg border border-[#DDE3DA] bg-[#F7F8F5] px-3 py-2 text-xs font-bold text-[#141E19]"
          >
            {availableYears.map((y) => (
              <option key={y} value={y}>
                Sezona {y}
              </option>
            ))}
            <option value="all">Sve sezone</option>
          </select>
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={filteredRoster.length === 0}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#DDE3DA] bg-white px-3 py-2 text-xs font-bold text-[#141E19] hover:bg-[#F7F8F5] disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5" />
            Izvezi CSV
          </button>
          <button
            type="button"
            onClick={openNewForm}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#134E3A] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#0E3B2B]"
          >
            <UserPlus className="h-3.5 w-3.5" />
            Dodaj člana
          </button>
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] p-3.5">
          <div className="flex items-center justify-between text-xs font-semibold text-[#4A5A51]">
            <span>Ukupno članova</span>
            <Users className="h-4 w-4 text-[#134E3A]" />
          </div>
          <div className="mt-1.5 text-2xl font-extrabold text-[#141E19]">{stats.total}</div>
          <div className="mt-0.5 text-[11px] text-[#4A5A51]">
            Želi aplikaciju: <span className="font-bold text-[#134E3A]">{stats.interested}</span>
          </div>
        </div>

        <div className="rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] p-3.5">
          <div className="flex items-center justify-between text-xs font-semibold text-[#4A5A51]">
            <span>Kupljene dozvole</span>
            <ShieldCheck className="h-4 w-4 text-emerald-700" />
          </div>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="text-2xl font-extrabold text-emerald-800">{stats.permits}</span>
            <span className="text-xs font-bold text-emerald-700">({stats.permitPct}%)</span>
          </div>
          <div className="mt-1.5 h-1.5 w-full rounded-full bg-emerald-100 overflow-hidden">
            <div className="h-full bg-emerald-600 rounded-full" style={{ width: `${stats.permitPct}%` }} />
          </div>
        </div>

        <div className="rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] p-3.5">
          <div className="flex items-center justify-between text-xs font-semibold text-[#4A5A51]">
            <span>Plaćene članarine</span>
            <UserCheck className="h-4 w-4 text-[#B45309]" />
          </div>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="text-2xl font-extrabold text-[#B45309]">{stats.fees}</span>
            <span className="text-xs font-bold text-[#B45309]">({stats.feePct}%)</span>
          </div>
          <div className="mt-1.5 h-1.5 w-full rounded-full bg-amber-100 overflow-hidden">
            <div className="h-full bg-[#B45309] rounded-full" style={{ width: `${stats.feePct}%` }} />
          </div>
        </div>

        <div className="rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] p-3.5">
          <div className="flex items-center justify-between text-xs font-semibold text-[#4A5A51]">
            <span>Lokalna takmičenja</span>
            <Trophy className="h-4 w-4 text-[#134E3A]" />
          </div>
          <div className="mt-1.5 text-2xl font-extrabold text-[#141E19]">{totalLocalCompRegistrations}</div>
          <div className="mt-0.5 text-[11px] text-[#4A5A51]">
            prijava na <span className="font-bold">{myAssocCompetitions.length}</span> klupskih događaja
          </div>
        </div>
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div className="flex items-center justify-between gap-2 rounded-xl border border-[#134E3A]/30 bg-emerald-50 px-3.5 py-2.5 text-xs font-semibold text-[#134E3A]">
          <span>{feedback}</span>
          <button type="button" onClick={() => setFeedback(null)} className="text-[#134E3A] hover:opacity-75">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Add / Edit Member Form */}
      {showMemberForm && (
        <form
          onSubmit={handleSubmitMember}
          className="rounded-xl border border-[#134E3A]/30 bg-[#F7F8F5] p-4 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-extrabold text-[#141E19]">
              {editingEntryId ? 'Izmena podataka člana' : 'Unos novog člana u bazu udruženja'}
            </h4>
            <button
              type="button"
              onClick={() => {
                setShowMemberForm(false);
                resetForm();
              }}
              className="rounded-md p-1 text-[#4A5A51] hover:bg-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-[11px] font-medium text-amber-900">
            <strong>Zaštita privatnosti (ZZPL / GDPR):</strong> U evidenciju NE unositi JMBG, broj lične karte niti adrese stanovanja. Evidencija je vidljiva isključivo tebi kao odobrenom predsedniku.
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-[#141E19] mb-1">Ime i prezime *</label>
              <input
                type="text"
                required
                maxLength={120}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="npr. Marko Petrović"
                className="w-full rounded-lg border border-[#DDE3DA] bg-white px-3 py-2 text-xs text-[#141E19]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-[#141E19] mb-1">Kategorija člana</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as AssociationMemberCategory)}
                className="w-full rounded-lg border border-[#DDE3DA] bg-white px-3 py-2 text-xs text-[#141E19]"
              >
                <option value="senior">Senior</option>
                <option value="junior">Junior</option>
                <option value="penzioner">Penzioner</option>
                <option value="povlasceni">Povlašćeni</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-[#141E19] mb-1">Sezona (godina)</label>
              <input
                type="number"
                min={2020}
                max={2040}
                value={seasonYear}
                onChange={(e) => setSeasonYear(Number(e.target.value) || currentYear)}
                className="w-full rounded-lg border border-[#DDE3DA] bg-white px-3 py-2 text-xs text-[#141E19]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-[#141E19] mb-1">Broj ribolovačke dozvole</label>
              <input
                type="text"
                maxLength={60}
                value={permitNumber}
                onChange={(e) => setPermitNumber(e.target.value)}
                placeholder="npr. SRB-2026-1042"
                className="w-full rounded-lg border border-[#DDE3DA] bg-white px-3 py-2 text-xs text-[#141E19]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-[#141E19] mb-1">Telefon / Viber (opciono)</label>
              <input
                type="text"
                maxLength={40}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+381 6..."
                className="w-full rounded-lg border border-[#DDE3DA] bg-white px-3 py-2 text-xs text-[#141E19]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-[#141E19] mb-1">Datum uplate članarine</label>
              <input
                type="date"
                value={feePaidDate}
                onChange={(e) => setFeePaidDate(e.target.value)}
                disabled={!membershipFeePaid}
                className="w-full rounded-lg border border-[#DDE3DA] bg-white px-3 py-2 text-xs text-[#141E19] disabled:opacity-50"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="flex items-center gap-2.5 rounded-lg border border-[#DDE3DA] bg-white px-3 py-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={permitPurchased}
                onChange={(e) => setPermitPurchased(e.target.checked)}
                className="h-4 w-4 accent-[#134E3A]"
              />
              <span className="text-xs font-bold text-[#141E19]">Kupljena godišnja ribolovačka dozvola</span>
            </label>

            <label className="flex items-center gap-2.5 rounded-lg border border-[#DDE3DA] bg-white px-3 py-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={membershipFeePaid}
                onChange={(e) => setMembershipFeePaid(e.target.checked)}
                className="h-4 w-4 accent-[#B45309]"
              />
              <span className="text-xs font-bold text-[#141E19]">Plaćena godišnja članarina udruženja</span>
            </label>
          </div>

          {/* Ribolovački duh invite toggle */}
          <div className="rounded-xl border-2 border-[#134E3A]/35 bg-emerald-50/70 p-3.5 space-y-2">
            <label className="flex items-start gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={interestedInApp}
                onChange={(e) => setInterestedInApp(e.target.checked)}
                className="mt-0.5 h-4 w-4 accent-[#134E3A]"
              />
              <div>
                <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#134E3A]">
                  <Sparkles className="h-3.5 w-3.5" />
                  Da li je član zainteresovan za aplikaciju „Ribolovački duh“?
                </div>
                <p className="text-[11px] text-[#355246] mt-0.5">
                  {existingInviteCode
                    ? `Ovaj član već ima dodeljen lični pozivni kod: ${existingInviteCode}.`
                    : 'Ako štikliraš ovo polje, odmah pri čuvanju generisaćemo jednokratni lični kod (važi 14 dana) koji možeš poslati članu preko Vibera/WhatsApp-a da se direktno pridruži udruženju.'}
                </p>
              </div>
            </label>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-[#141E19] mb-1">Interna napomena (opciono)</label>
            <input
              type="text"
              maxLength={400}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="npr. Aktivni takmičar na plovak, pomogao na radnoj akciji..."
              className="w-full rounded-lg border border-[#DDE3DA] bg-white px-3 py-2 text-xs text-[#141E19]"
            />
          </div>

          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => {
                setShowMemberForm(false);
                resetForm();
              }}
              className="rounded-lg border border-[#DDE3DA] bg-white px-3.5 py-2 text-xs font-bold text-[#4A5A51]"
            >
              Otkaži
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#134E3A] px-4 py-2 text-xs font-bold text-white hover:bg-[#0E3B2B] disabled:opacity-50"
            >
              <Plus className="h-3.5 w-3.5" />
              {saving ? 'Čuvanje...' : editingEntryId ? 'Sačuvaj izmene' : 'Sačuvaj člana'}
            </button>
          </div>
        </form>
      )}

      {/* Sub-navigation */}
      <div className="flex flex-wrap gap-2 border-b border-[#DDE3DA] pb-2">
        <button
          type="button"
          onClick={() => setActiveSubTab('roster')}
          className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
            activeSubTab === 'roster'
              ? 'bg-[#134E3A] text-white'
              : 'bg-[#F7F8F5] text-[#4A5A51] hover:bg-[#E7ECE4]'
          }`}
        >
          Baza članova ({seasonRoster.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveSubTab('invites')}
          className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
            activeSubTab === 'invites'
              ? 'bg-[#134E3A] text-white'
              : 'bg-[#F7F8F5] text-[#4A5A51] hover:bg-[#E7ECE4]'
          }`}
        >
          Jednokratni pozivni kodovi ({activeUnusedInvitesCount}/50 aktivnih)
        </button>
        <button
          type="button"
          onClick={() => setActiveSubTab('competitions')}
          className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
            activeSubTab === 'competitions'
              ? 'bg-[#134E3A] text-white'
              : 'bg-[#F7F8F5] text-[#4A5A51] hover:bg-[#E7ECE4]'
          }`}
        >
          Prijavljeni za lokalna takmičenja ({totalLocalCompRegistrations})
        </button>
      </div>

      {/* TAB 1: ROSTER */}
      {activeSubTab === 'roster' && (
        <div className="space-y-3">
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-[#4A5A51]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Pretraži po imenu, broju dozvole, telefonu ili kodu..."
                className="w-full rounded-lg border border-[#DDE3DA] bg-[#F7F8F5] pl-8 pr-3 py-2 text-xs text-[#141E19]"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
              className="rounded-lg border border-[#DDE3DA] bg-[#F7F8F5] px-3 py-2 text-xs font-semibold text-[#141E19]"
            >
              <option value="all">Svi članovi</option>
              <option value="no_permit">Bez kupljene dozvole</option>
              <option value="no_fee">Neplaćena članarina</option>
              <option value="app_interested">Zainteresovani za Ribolovački duh</option>
            </select>
          </div>

          {filteredRoster.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#DDE3DA] bg-[#F7F8F5] p-6 text-center text-xs text-[#4A5A51]">
              Nema unetih članova za izabrani filter. Klikni <strong>„Dodaj člana“</strong> da započneš evidenciju udruženja.
            </div>
          ) : (
            <div className="space-y-2.5">
              {filteredRoster.map((entry) => {
                const inv = entry.inviteCode ? inviteByCode[entry.inviteCode] : undefined;
                const isInviteActive = inv && inv.status === 'active' && Date.parse(inv.expiresAtIso) > Date.now();
                return (
                  <div
                    key={entry.id}
                    className="rounded-xl border border-[#DDE3DA] bg-[#F7F8F5]/70 p-3.5 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-extrabold text-[#141E19]">{entry.fullName}</span>
                        <span className="rounded-md bg-white border border-[#DDE3DA] px-2 py-0.5 text-[10px] font-bold text-[#4A5A51]">
                          {CATEGORY_LABELS[entry.category]} • {entry.seasonYear}
                        </span>
                        {entry.permitNumber && (
                          <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                            Dozvola: {entry.permitNumber}
                          </span>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-3 text-[11px] text-[#4A5A51]">
                        {entry.phone && <span>Tel: {entry.phone}</span>}
                        {entry.feePaidDate && entry.membershipFeePaid && (
                          <span>Članarina uplaćena: {entry.feePaidDate}</span>
                        )}
                        {entry.notes && <span className="italic">„{entry.notes}“</span>}
                      </div>
                      {/* Invite status row */}
                      {(entry.interestedInApp || entry.inviteCode) && (
                        <div className="flex flex-wrap items-center gap-2 pt-1">
                          {entry.inviteCode ? (
                            <>
                              <span className="inline-flex items-center gap-1 rounded-md bg-[#134E3A]/10 px-2 py-0.5 font-mono text-[11px] font-extrabold text-[#134E3A]">
                                <KeyRound className="h-3 w-3" /> {entry.inviteCode}
                              </span>
                              {getInviteBadge(inv)}
                              {isInviteActive && (
                                <button
                                  type="button"
                                  onClick={() => handleCopyInviteMessage(entry.inviteCode!, entry.fullName)}
                                  className="inline-flex items-center gap-1 rounded-md bg-[#134E3A] px-2 py-0.5 text-[11px] font-bold text-white hover:bg-[#0E3B2B]"
                                >
                                  {copiedCode === entry.inviteCode ? (
                                    <>
                                      <Check className="h-3 w-3" /> Kopirano za Viber/WA
                                    </>
                                  ) : (
                                    <>
                                      <Copy className="h-3 w-3" /> Kopiraj Viber/WA poziv
                                    </>
                                  )}
                                </button>
                              )}
                            </>
                          ) : (
                            <button
                              type="button"
                              disabled={generatingForId === entry.id}
                              onClick={() => handleGenerateInviteClick(entry)}
                              className="inline-flex items-center gap-1 rounded-md border border-[#134E3A] bg-white px-2 py-0.5 text-[11px] font-bold text-[#134E3A] hover:bg-emerald-50 disabled:opacity-50"
                            >
                              <KeyRound className="h-3 w-3" />
                              {generatingForId === entry.id ? 'Generišem...' : 'Generiši lični kod'}
                            </button>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Right actions & quick toggles */}
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleQuickToggle(entry, 'permitPurchased')}
                        className={`rounded-lg px-2.5 py-1.5 text-[11px] font-bold border transition ${
                          entry.permitPurchased
                            ? 'border-emerald-300 bg-emerald-100 text-emerald-900'
                            : 'border-[#DDE3DA] bg-white text-[#4A5A51]'
                        }`}
                      >
                        {entry.permitPurchased ? '✓ Dozvola' : '✗ Bez dozvole'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleQuickToggle(entry, 'membershipFeePaid')}
                        className={`rounded-lg px-2.5 py-1.5 text-[11px] font-bold border transition ${
                          entry.membershipFeePaid
                            ? 'border-amber-300 bg-amber-100 text-amber-900'
                            : 'border-[#DDE3DA] bg-white text-[#4A5A51]'
                        }`}
                      >
                        {entry.membershipFeePaid ? '✓ Članarina' : '✗ Članarina'}
                      </button>
                      {!entry.inviteCode && !entry.interestedInApp && (
                        <button
                          type="button"
                          disabled={generatingForId === entry.id}
                          onClick={() => handleGenerateInviteClick(entry)}
                          title="Generiši jednokratni pozivni kod za aplikaciju"
                          className="rounded-lg border border-[#134E3A]/40 bg-white p-1.5 text-[#134E3A] hover:bg-emerald-50"
                        >
                          <KeyRound className="h-3.5 w-3.5" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => openEditForm(entry)}
                        title="Izmeni člana"
                        className="rounded-lg border border-[#DDE3DA] bg-white p-1.5 text-[#141E19] hover:bg-[#F7F8F5]"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                      {confirmDeleteId === entry.id ? (
                        <div className="inline-flex items-center gap-1 rounded-lg bg-rose-50 border border-rose-200 px-2 py-1">
                          <button
                            type="button"
                            onClick={async () => {
                              await onDeleteRosterEntry(association.id, entry.id);
                              setConfirmDeleteId(null);
                            }}
                            className="text-[11px] font-extrabold text-rose-700 hover:underline"
                          >
                            Obriši
                          </button>
                          <span className="text-rose-300">|</span>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="text-[11px] font-semibold text-[#4A5A51]"
                          >
                            Ne
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(entry.id)}
                          title="Obriši člana"
                          className="rounded-lg border border-rose-200 bg-white p-1.5 text-rose-600 hover:bg-rose-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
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

      {/* TAB 2: INVITE CODES */}
      {activeSubTab === 'invites' && (
        <div className="space-y-3">
          <div className="rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] p-3 text-xs text-[#4A5A51]">
            Svaki kod je <strong>jednokratan</strong> i važi <strong>14 dana</strong>. Kada ga član unese u sekciji „Udruženja“, automatski postaje član udruženja i kod se zaključava kao iskorišćen (maksimalno 50 aktivnih neiskorišćenih kodova).
          </div>
          {assocInvites.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#DDE3DA] p-6 text-center text-xs text-[#4A5A51]">
              Još nema generisanih ličnih pozivnih kodova. Štikliraj „Zainteresovan za Ribolovački duh“ pri unosu člana ili klikni ikonicu ključa pored člana.
            </div>
          ) : (
            <div className="space-y-2">
              {assocInvites.map((inv) => {
                const expired = inv.status === 'active' && Date.parse(inv.expiresAtIso) <= Date.now();
                return (
                  <div
                    key={inv.code}
                    className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 rounded-xl border border-[#DDE3DA] bg-white p-3"
                  >
                    <div className="space-y-0.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-sm font-extrabold text-[#134E3A]">{inv.code}</span>
                        {getInviteBadge(inv)}
                        <span className="text-xs font-bold text-[#141E19]">{inv.memberName}</span>
                      </div>
                      <div className="text-[11px] text-[#4A5A51]">
                        {inv.status === 'used'
                          ? `Iskoristio: ${inv.usedByName || 'Član'} (${inv.usedAtIso ? inv.usedAtIso.slice(0, 10) : ''})`
                          : `Važi do: ${inv.expiresAtIso.slice(0, 10)}`}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {inv.status === 'active' && !expired && (
                        <>
                          <button
                            type="button"
                            onClick={() => handleCopyInviteMessage(inv.code, inv.memberName)}
                            className="inline-flex items-center gap-1 rounded-lg bg-[#134E3A] px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-[#0E3B2B]"
                          >
                            {copiedCode === inv.code ? (
                              <>
                                <Check className="h-3 w-3" /> Kopirano
                              </>
                            ) : (
                              <>
                                <Copy className="h-3 w-3" /> Kopiraj Viber/WA poruku
                              </>
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => onRevokeInvite(inv.code)}
                            className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-[11px] font-bold text-rose-700 hover:bg-rose-100"
                          >
                            <XCircle className="h-3 w-3" /> Opozovi
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: LOCAL COMPETITIONS REGISTRATIONS */}
      {activeSubTab === 'competitions' && (
        <div className="space-y-3">
          {myAssocCompetitions.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#DDE3DA] p-6 text-center text-xs text-[#4A5A51]">
              Tvoje udruženje još nema objavljenih lokalnih takmičenja. Objavi besplatno lokalno takmičenje u sekciji „Takmičenja udruženja“ ispod.
            </div>
          ) : (
            myAssocCompetitions.map((comp) => {
              const regs = registrationsByComp[comp.id] || [];
              return (
                <div key={comp.id} className="rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] p-3.5 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="text-sm font-extrabold text-[#141E19]">{comp.title}</div>
                      <div className="text-[11px] text-[#4A5A51]">
                        {comp.eventDate} • {comp.waterName} ({comp.city})
                      </div>
                    </div>
                    <span className="rounded-lg bg-[#134E3A] px-2.5 py-1 text-xs font-bold text-white">
                      Prijavljeno: {Math.max(regs.length, comp.registeredCount || 0)} / {comp.maxTeams}
                    </span>
                  </div>
                  {regs.length === 0 ? (
                    <p className="text-[11px] text-[#4A5A51] italic">Još nema elektronskih prijava za ovo takmičenje.</p>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                      {regs.map((r) => (
                        <div key={r.id} className="rounded-lg border border-[#DDE3DA] bg-white px-3 py-2 text-xs">
                          <div className="font-bold text-[#141E19]">{r.teamName}</div>
                          <div className="text-[11px] text-[#4A5A51]">
                            Kapiten: {r.captainName} • Članova: {r.membersCount}
                            {r.clubName ? ` • ${r.clubName}` : ''}
                            {r.contactPhone ? ` • ${r.contactPhone}` : ''}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}
    </section>
  );
};
