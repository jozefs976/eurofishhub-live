import React, { useMemo, useState } from 'react';
import {
  Check,
  Coins,
  Copy,
  Download,
  Edit3,
  Fish,
  Import,
  Lock,
  Plus,
  Star,
  Trash2,
  Trophy,
  Users,
  X,
} from 'lucide-react';
import type {
  ClassifiedCurrency,
  CommercialFeeStatus,
  CommercialOrganizerProfile,
  CommercialTeamRecord,
  CompetitionRegistration,
  FishingCompetition,
} from '../types/fishing';

interface CommercialOrganizerDashboardProps {
  organizer: CommercialOrganizerProfile;
  myCompetitions: FishingCompetition[];
  registrationsByComp: Record<string, CompetitionRegistration[]>;
  records: CommercialTeamRecord[];
  onLoadRegistrations?: (comp: FishingCompetition) => Promise<CompetitionRegistration[] | void>;
  onSaveRecord: (payload: {
    id?: string;
    compId?: string;
    compTitle: string;
    teamName: string;
    captainName: string;
    contactNote?: string;
    feeStatus: CommercialFeeStatus;
    feeAmount?: number;
    currency?: ClassifiedCurrency;
    catchWeightKg?: number;
    isRegularTeam: boolean;
    notes?: string;
  }) => Promise<void>;
  onDeleteRecord: (recordId: string) => Promise<void>;
}

const FEE_STATUS_LABELS: Record<CommercialFeeStatus, string> = {
  rezervisano: 'Rezervisano',
  uplaceno: 'Uplaćeno',
  otkazano: 'Otkazano',
};

const FEE_STATUS_STYLES: Record<CommercialFeeStatus, string> = {
  rezervisano: 'bg-amber-100 text-amber-900 border-amber-300',
  uplaceno: 'bg-emerald-100 text-emerald-900 border-emerald-300',
  otkazano: 'bg-slate-200 text-slate-700 border-slate-300',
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

export const CommercialOrganizerDashboard: React.FC<CommercialOrganizerDashboardProps> = ({
  organizer,
  myCompetitions,
  registrationsByComp,
  records,
  onLoadRegistrations,
  onSaveRecord,
  onDeleteRecord,
}) => {
  const [subTab, setSubTab] = useState<'occupancy' | 'records' | 'regulars'>('occupancy');
  const [compFilter, setCompFilter] = useState<string>('all');
  const [feeFilter, setFeeFilter] = useState<CommercialFeeStatus | 'all'>('all');
  const [inviteCompId, setInviteCompId] = useState<string>(myCompetitions[0]?.id || '');

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [compId, setCompId] = useState<string>(myCompetitions[0]?.id || '');
  const [compTitle, setCompTitle] = useState<string>(myCompetitions[0]?.title || organizer.waterName || '');
  const [teamName, setTeamName] = useState('');
  const [captainName, setCaptainName] = useState('');
  const [contactNote, setContactNote] = useState('');
  const [feeStatus, setFeeStatus] = useState<CommercialFeeStatus>('rezervisano');
  const [feeAmount, setFeeAmount] = useState<number>(0);
  const [currency, setCurrency] = useState<ClassifiedCurrency>('EUR');
  const [catchWeightKg, setCatchWeightKg] = useState<number>(0);
  const [isRegularTeam, setIsRegularTeam] = useState<boolean>(false);
  const [notes, setNotes] = useState('');

  const [saving, setSaving] = useState(false);
  const [importingCompId, setImportingCompId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const kpis = useMemo(() => {
    const activeCups = myCompetitions.length;
    const totalBoxes = myCompetitions.reduce((s, c) => s + (c.maxTeams || 0), 0);
    const filledBoxes = myCompetitions.reduce((s, c) => {
      const regLen = (registrationsByComp[c.id] || []).length;
      return s + Math.max(regLen, c.registeredCount || 0);
    }, 0);
    const fillPct = totalBoxes > 0 ? Math.min(100, Math.round((filledBoxes / totalBoxes) * 100)) : 0;

    const paidCount = records.filter((r) => r.feeStatus === 'uplaceno').length;
    const reservedCount = records.filter((r) => r.feeStatus === 'rezervisano').length;
    const paidEur = records
      .filter((r) => r.feeStatus === 'uplaceno' && (r.currency || 'EUR') === 'EUR')
      .reduce((s, r) => s + (r.feeAmount || 0), 0);
    const paidRsd = records
      .filter((r) => r.feeStatus === 'uplaceno' && r.currency === 'RSD')
      .reduce((s, r) => s + (r.feeAmount || 0), 0);
    const totalCatchKg = records.reduce((s, r) => s + (r.catchWeightKg || 0), 0);

    return { activeCups, totalBoxes, filledBoxes, fillPct, paidCount, reservedCount, paidEur, paidRsd, totalCatchKg };
  }, [myCompetitions, registrationsByComp, records]);

  const filteredRecords = useMemo(() => {
    return records.filter((r) => {
      if (compFilter !== 'all' && r.compId !== compFilter) return false;
      if (feeFilter !== 'all' && r.feeStatus !== feeFilter) return false;
      return true;
    });
  }, [records, compFilter, feeFilter]);

  const regularTeams = useMemo(() => {
    const map = new Map<
      string,
      {
        key: string;
        teamName: string;
        captainName: string;
        contactNote?: string;
        cupsCount: number;
        totalCatchKg: number;
      }
    >();
    records
      .filter((r) => r.isRegularTeam)
      .forEach((r) => {
        const key = `${r.teamName.trim().toLowerCase()}__${r.captainName.trim().toLowerCase()}`;
        const existing = map.get(key);
        if (existing) {
          existing.cupsCount += 1;
          existing.totalCatchKg += r.catchWeightKg || 0;
          if (!existing.contactNote && r.contactNote) existing.contactNote = r.contactNote;
        } else {
          map.set(key, {
            key,
            teamName: r.teamName,
            captainName: r.captainName,
            contactNote: r.contactNote,
            cupsCount: 1,
            totalCatchKg: r.catchWeightKg || 0,
          });
        }
      });
    return Array.from(map.values()).sort((a, b) => b.cupsCount - a.cupsCount);
  }, [records]);

  const resetForm = () => {
    setEditingId(null);
    const first = myCompetitions[0];
    setCompId(first?.id || '');
    setCompTitle(first?.title || organizer.waterName || '');
    setTeamName('');
    setCaptainName('');
    setContactNote('');
    setFeeStatus('rezervisano');
    setFeeAmount(first?.entryFee || 0);
    setCurrency(first?.currency || 'EUR');
    setCatchWeightKg(0);
    setIsRegularTeam(false);
    setNotes('');
  };

  const openNewForm = () => {
    resetForm();
    setShowForm(true);
    setSubTab('records');
    setFeedback(null);
  };

  const openEditForm = (rec: CommercialTeamRecord) => {
    setEditingId(rec.id);
    setCompId(rec.compId || '');
    setCompTitle(rec.compTitle);
    setTeamName(rec.teamName);
    setCaptainName(rec.captainName);
    setContactNote(rec.contactNote || '');
    setFeeStatus(rec.feeStatus);
    setFeeAmount(rec.feeAmount || 0);
    setCurrency(rec.currency || 'EUR');
    setCatchWeightKg(rec.catchWeightKg || 0);
    setIsRegularTeam(rec.isRegularTeam);
    setNotes(rec.notes || '');
    setShowForm(true);
    setSubTab('records');
    setFeedback(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!teamName.trim() || !captainName.trim() || !compTitle.trim()) {
      setFeedback('Unesi naziv kupa, naziv ekipe i ime kapitena.');
      return;
    }
    setSaving(true);
    setFeedback(null);
    try {
      await onSaveRecord({
        id: editingId || undefined,
        compId: compId || undefined,
        compTitle: compTitle.trim().slice(0, 140),
        teamName: teamName.trim().slice(0, 120),
        captainName: captainName.trim().slice(0, 100),
        contactNote: contactNote.trim().slice(0, 80) || undefined,
        feeStatus,
        feeAmount: Math.max(0, Number(feeAmount) || 0),
        currency,
        catchWeightKg: Math.max(0, Number(catchWeightKg) || 0),
        isRegularTeam,
        notes: notes.trim().slice(0, 400) || undefined,
      });
      setShowForm(false);
      resetForm();
      setFeedback(editingId ? 'Evidencija ekipe je ažurirana.' : 'Ekipa je dodata u privatnu evidenciju.');
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Greška pri čuvanju evidencije.');
    } finally {
      setSaving(false);
    }
  };

  const handleImportFromCup = async (comp: FishingCompetition) => {
    setImportingCompId(comp.id);
    setFeedback(null);
    try {
      let regs = registrationsByComp[comp.id] || [];
      if (regs.length === 0 && onLoadRegistrations) {
        const loaded = await onLoadRegistrations(comp);
        if (Array.isArray(loaded)) {
          regs = loaded;
        }
      }
      if (regs.length === 0) {
        setFeedback(`Kup „${comp.title}“ trenutno nema elektronskih prijava za uvoz.`);
        return;
      }
      const existingKeys = new Set(
        records
          .filter((r) => r.compId === comp.id)
          .map((r) => r.teamName.trim().toLowerCase()),
      );
      const toImport = regs.filter((r) => !existingKeys.has(r.teamName.trim().toLowerCase()));
      if (toImport.length === 0) {
        setFeedback('Sve prijavljene ekipe sa ovog kupa su već uvezene u tvoju evidenciju.');
        return;
      }
      for (const reg of toImport) {
        await onSaveRecord({
          compId: comp.id,
          compTitle: comp.title,
          teamName: reg.teamName.slice(0, 120),
          captainName: reg.captainName.slice(0, 100),
          contactNote: reg.contactPhone?.slice(0, 80),
          feeStatus: 'rezervisano',
          feeAmount: comp.entryFee || 0,
          currency: comp.currency || 'EUR',
          catchWeightKg: 0,
          isRegularTeam: false,
          notes: reg.clubName ? `Klub: ${reg.clubName}` : undefined,
        });
      }
      setFeedback(`Uvezeno ${toImport.length} ekipa sa kupa „${comp.title}“ (status: Rezervisano).`);
      setSubTab('records');
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Greška pri uvozu prijava.');
    } finally {
      setImportingCompId(null);
    }
  };

  const handleQuickFeeStatus = async (rec: CommercialTeamRecord, nextStatus: CommercialFeeStatus) => {
    await onSaveRecord({
      id: rec.id,
      compId: rec.compId,
      compTitle: rec.compTitle,
      teamName: rec.teamName,
      captainName: rec.captainName,
      contactNote: rec.contactNote,
      feeStatus: nextStatus,
      feeAmount: rec.feeAmount,
      currency: rec.currency,
      catchWeightKg: rec.catchWeightKg,
      isRegularTeam: rec.isRegularTeam,
      notes: rec.notes,
    });
  };

  const handleCopyRegularInvite = async (team: { key: string; teamName: string; captainName: string }) => {
    const selectedCup = myCompetitions.find((c) => c.id === inviteCompId) || myCompetitions[0];
    const cupLine = selectedCup
      ? `Pozivamo ekipu „${team.teamName}“ na naredni kup: ${selectedCup.title} (${selectedCup.eventDate}, ${selectedCup.waterName}, ${selectedCup.city}).`
      : `Pozivamo ekipu „${team.teamName}“ na naredno takmičenje na vodi ${organizer.waterName} (${organizer.city}).`;
    const msg = `Pozdrav ${team.captainName}! ${cupLine} Kao našoj stalnoj ekipi čuvamo prioritetnu rezervaciju boksa. Javi nam se za potvrdu mesta! — ${organizer.organizationName} (${organizer.phone})`;
    try {
      await navigator.clipboard.writeText(msg);
      setCopiedKey(team.key);
      setTimeout(() => setCopiedKey(null), 2500);
    } catch {
      setFeedback('Nije moguće automatsko kopiranje poruke.');
    }
  };

  const handleExportCsv = () => {
    const header = [
      'Kup',
      'Ekipa',
      'Kapiten',
      'Kontakt',
      'Status kotizacije',
      'Iznos',
      'Valuta',
      'Ulov kg',
      'Stalna ekipa',
      'Napomena',
    ].join(',');
    const rows = filteredRecords.map((r) =>
      [
        escapeCsv(r.compTitle),
        escapeCsv(r.teamName),
        escapeCsv(r.captainName),
        escapeCsv(r.contactNote || ''),
        escapeCsv(FEE_STATUS_LABELS[r.feeStatus]),
        escapeCsv(r.feeAmount ?? 0),
        escapeCsv(r.currency || 'EUR'),
        escapeCsv(r.catchWeightKg ?? 0),
        escapeCsv(r.isRegularTeam ? 'DA' : 'NE'),
        escapeCsv(r.notes || ''),
      ].join(','),
    );
    downloadCsvFile(`organizator_evidencija_${organizer.city.toLowerCase().replace(/\s+/g, '_')}.csv`, [header, ...rows].join('\n'));
  };

  return (
    <section className="rounded-2xl border-2 border-[#B45309]/35 bg-white p-4 sm:p-6 shadow-sm space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between border-b border-[#DDE3DA] pb-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#134E3A] px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-white">
              <Lock className="h-3.5 w-3.5" />
              Privatni kabinet organizatora — vidljivo samo tebi
            </span>
            <span className="inline-flex items-center rounded-lg bg-amber-100 border border-amber-300 px-2 py-1 text-[10px] font-extrabold text-amber-900">
              DEMO VERZIJA • Evidencija bez online naplate
            </span>
          </div>
          <h3 className="text-lg sm:text-xl font-extrabold text-[#141E19]">
            Statistika revira i kupova: {organizer.organizationName}
          </h3>
          <p className="text-xs text-[#4A5A51]">
            Revir / Voda: <strong>{organizer.waterName}</strong> ({organizer.city}) • Prati popunjenost boksova, kotizacije, ulov i bazu stalnih ekipa.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={filteredRecords.length === 0}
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
            <Plus className="h-3.5 w-3.5" />
            Evidentiraj ekipu
          </button>
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] p-3.5">
          <div className="flex items-center justify-between text-xs font-semibold text-[#4A5A51]">
            <span>Aktivni kupovi</span>
            <Trophy className="h-4 w-4 text-[#B45309]" />
          </div>
          <div className="mt-1.5 text-2xl font-extrabold text-[#141E19]">{kpis.activeCups}</div>
          <div className="mt-0.5 text-[11px] text-[#4A5A51]">tvojih objavljenih kupova</div>
        </div>

        <div className="rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] p-3.5">
          <div className="flex items-center justify-between text-xs font-semibold text-[#4A5A51]">
            <span>Popunjenost boksova</span>
            <Users className="h-4 w-4 text-[#134E3A]" />
          </div>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="text-2xl font-extrabold text-[#134E3A]">
              {kpis.filledBoxes}/{kpis.totalBoxes}
            </span>
            <span className="text-xs font-bold text-[#134E3A]">({kpis.fillPct}%)</span>
          </div>
          <div className="mt-1.5 h-1.5 w-full rounded-full bg-emerald-100 overflow-hidden">
            <div className="h-full bg-[#134E3A] rounded-full" style={{ width: `${kpis.fillPct}%` }} />
          </div>
        </div>

        <div className="rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] p-3.5">
          <div className="flex items-center justify-between text-xs font-semibold text-[#4A5A51]">
            <span>Kotizacije (evidencija)</span>
            <Coins className="h-4 w-4 text-emerald-700" />
          </div>
          <div className="mt-1.5 text-lg font-extrabold text-emerald-800">
            {kpis.paidCount} uplaćeno
          </div>
          <div className="mt-0.5 text-[11px] text-[#4A5A51]">
            {kpis.paidEur > 0 ? `${kpis.paidEur} EUR` : ''}
            {kpis.paidEur > 0 && kpis.paidRsd > 0 ? ' + ' : ''}
            {kpis.paidRsd > 0 ? `${kpis.paidRsd} RSD` : ''}
            {kpis.paidEur === 0 && kpis.paidRsd === 0 ? `Rezervisano: ${kpis.reservedCount}` : ` • Rez: ${kpis.reservedCount}`}
          </div>
        </div>

        <div className="rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] p-3.5">
          <div className="flex items-center justify-between text-xs font-semibold text-[#4A5A51]">
            <span>Ukupan ulov</span>
            <Fish className="h-4 w-4 text-[#134E3A]" />
          </div>
          <div className="mt-1.5 text-2xl font-extrabold text-[#141E19]">
            {kpis.totalCatchKg.toFixed(1)} kg
          </div>
          <div className="mt-0.5 text-[11px] text-[#4A5A51]">
            Stalnih ekipa: <strong>{regularTeams.length}</strong>
          </div>
        </div>
      </div>

      {feedback && (
        <div className="flex items-center justify-between gap-2 rounded-xl border border-[#134E3A]/30 bg-emerald-50 px-3.5 py-2.5 text-xs font-semibold text-[#134E3A]">
          <span>{feedback}</span>
          <button type="button" onClick={() => setFeedback(null)}>
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Sub-tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#DDE3DA] pb-2">
        <button
          type="button"
          onClick={() => setSubTab('occupancy')}
          className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
            subTab === 'occupancy' ? 'bg-[#134E3A] text-white' : 'bg-[#F7F8F5] text-[#4A5A51] hover:bg-[#E7ECE4]'
          }`}
        >
          Popunjenost po kupovima ({myCompetitions.length})
        </button>
        <button
          type="button"
          onClick={() => setSubTab('records')}
          className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
            subTab === 'records' ? 'bg-[#134E3A] text-white' : 'bg-[#F7F8F5] text-[#4A5A51] hover:bg-[#E7ECE4]'
          }`}
        >
          Evidencija kotizacija i ulova ({records.length})
        </button>
        <button
          type="button"
          onClick={() => setSubTab('regulars')}
          className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
            subTab === 'regulars' ? 'bg-[#134E3A] text-white' : 'bg-[#F7F8F5] text-[#4A5A51] hover:bg-[#E7ECE4]'
          }`}
        >
          Baza stalnih ekipa ({regularTeams.length})
        </button>
      </div>

      {/* Add / Edit Record Form */}
      {showForm && (
        <form onSubmit={handleSubmit} className="rounded-xl border border-[#134E3A]/30 bg-[#F7F8F5] p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-extrabold text-[#141E19]">
              {editingId ? 'Izmena evidencije ekipe' : 'Nova evidencija ekipe i kotizacije'}
            </h4>
            <button
              type="button"
              onClick={() => {
                setShowForm(false);
                resetForm();
              }}
            >
              <X className="h-4 w-4 text-[#4A5A51]" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-[#141E19] mb-1">Izaberi objavljeni kup</label>
              <select
                value={compId}
                onChange={(e) => {
                  const nextId = e.target.value;
                  setCompId(nextId);
                  const found = myCompetitions.find((c) => c.id === nextId);
                  if (found) {
                    setCompTitle(found.title);
                    setFeeAmount(found.entryFee || 0);
                    setCurrency(found.currency || 'EUR');
                  }
                }}
                className="w-full rounded-lg border border-[#DDE3DA] bg-white px-3 py-2 text-xs"
              >
                <option value="">— Ručni unos naziva kupa —</option>
                {myCompetitions.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title} ({c.eventDate})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-bold text-[#141E19] mb-1">Naziv kupa *</label>
              <input
                type="text"
                required
                maxLength={140}
                value={compTitle}
                onChange={(e) => setCompTitle(e.target.value)}
                placeholder="npr. Prolećni šaranski kup 72h"
                className="w-full rounded-lg border border-[#DDE3DA] bg-white px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-[#141E19] mb-1">Naziv ekipe *</label>
              <input
                type="text"
                required
                maxLength={120}
                value={teamName}
                onChange={(e) => setTeamName(e.target.value)}
                placeholder="npr. CT Dunavski Šaran"
                className="w-full rounded-lg border border-[#DDE3DA] bg-white px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-[#141E19] mb-1">Kapiten ekipe *</label>
              <input
                type="text"
                required
                maxLength={100}
                value={captainName}
                onChange={(e) => setCaptainName(e.target.value)}
                placeholder="Ime i prezime kapitena"
                className="w-full rounded-lg border border-[#DDE3DA] bg-white px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-[#141E19] mb-1">Telefon / Viber kontakt</label>
              <input
                type="text"
                maxLength={80}
                value={contactNote}
                onChange={(e) => setContactNote(e.target.value)}
                placeholder="+381 6..."
                className="w-full rounded-lg border border-[#DDE3DA] bg-white px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-[#141E19] mb-1">Status kotizacije</label>
              <select
                value={feeStatus}
                onChange={(e) => setFeeStatus(e.target.value as CommercialFeeStatus)}
                className="w-full rounded-lg border border-[#DDE3DA] bg-white px-3 py-2 text-xs"
              >
                <option value="rezervisano">Rezervisano</option>
                <option value="uplaceno">Uplaćeno</option>
                <option value="otkazano">Otkazano</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-bold text-[#141E19] mb-1">Iznos kotizacije</label>
              <div className="flex gap-1.5">
                <input
                  type="number"
                  min={0}
                  value={feeAmount}
                  onChange={(e) => setFeeAmount(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full rounded-lg border border-[#DDE3DA] bg-white px-3 py-2 text-xs"
                />
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value as ClassifiedCurrency)}
                  className="rounded-lg border border-[#DDE3DA] bg-white px-2 py-2 text-xs font-bold"
                >
                  <option value="EUR">EUR</option>
                  <option value="RSD">RSD</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-[11px] font-bold text-[#141E19] mb-1">Ostvareni ulov (kg)</label>
              <input
                type="number"
                min={0}
                step="0.1"
                value={catchWeightKg}
                onChange={(e) => setCatchWeightKg(Math.max(0, Number(e.target.value) || 0))}
                className="w-full rounded-lg border border-[#DDE3DA] bg-white px-3 py-2 text-xs"
              />
            </div>
            <div className="flex items-end">
              <label className="flex items-center gap-2 rounded-lg border border-[#DDE3DA] bg-white px-3 py-2 w-full cursor-pointer">
                <input
                  type="checkbox"
                  checked={isRegularTeam}
                  onChange={(e) => setIsRegularTeam(e.target.checked)}
                  className="h-4 w-4 accent-[#B45309]"
                />
                <span className="text-xs font-bold text-[#141E19]">Stalna ekipa (dodaj u bazu)</span>
              </label>
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-[#141E19] mb-1">Interna napomena</label>
            <input
              type="text"
              maxLength={400}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="npr. Boks 14, najveća riba 18.4 kg..."
              className="w-full rounded-lg border border-[#DDE3DA] bg-white px-3 py-2 text-xs"
            />
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => {
                setShowForm(false);
                resetForm();
              }}
              className="rounded-lg border border-[#DDE3DA] bg-white px-3.5 py-2 text-xs font-bold text-[#4A5A51]"
            >
              Otkaži
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-[#134E3A] px-4 py-2 text-xs font-bold text-white hover:bg-[#0E3B2B] disabled:opacity-50"
            >
              {saving ? 'Čuvanje...' : editingId ? 'Sačuvaj izmene' : 'Sačuvaj evidenciju'}
            </button>
          </div>
        </form>
      )}

      {/* TAB 1: OCCUPANCY PER CUP */}
      {subTab === 'occupancy' && (
        <div className="space-y-3">
          {myCompetitions.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#DDE3DA] bg-[#F7F8F5] p-6 text-center text-xs text-[#4A5A51]">
              Još nemaš objavljenih komercijalnih kupova. Objavi prvi kup ispod pa će se ovde automatski prikazati popunjenost boksova i prijave.
            </div>
          ) : (
            myCompetitions.map((comp) => {
              const regs = registrationsByComp[comp.id] || [];
              const count = Math.max(regs.length, comp.registeredCount || 0);
              const pct = comp.maxTeams > 0 ? Math.min(100, Math.round((count / comp.maxTeams) * 100)) : 0;
              return (
                <div key={comp.id} className="rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] p-3.5 space-y-2">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                    <div>
                      <div className="text-sm font-extrabold text-[#141E19]">{comp.title}</div>
                      <div className="text-[11px] text-[#4A5A51]">
                        {comp.eventDate} {comp.endDate && comp.endDate !== comp.eventDate ? `– ${comp.endDate}` : ''} •{' '}
                        {comp.waterName} ({comp.city}) • Kotizacija: {comp.entryFee} {comp.currency}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="rounded-lg bg-white border border-[#DDE3DA] px-2.5 py-1 text-xs font-extrabold text-[#134E3A]">
                        {count} / {comp.maxTeams} boksova ({pct}%)
                      </span>
                      <button
                        type="button"
                        disabled={importingCompId === comp.id || count === 0}
                        onClick={() => handleImportFromCup(comp)}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#134E3A] px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-[#0E3B2B] disabled:opacity-45"
                      >
                        <Import className="h-3.5 w-3.5" />
                        {importingCompId === comp.id ? 'Uvoz...' : `Uvezi prijave (${count})`}
                      </button>
                    </div>
                  </div>
                  <div className="h-2 w-full rounded-full bg-white overflow-hidden">
                    <div
                      className={`h-full rounded-full ${pct >= 90 ? 'bg-[#B45309]' : 'bg-[#134E3A]'}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* TAB 2: TEAM FEE & CATCH RECORDS */}
      {subTab === 'records' && (
        <div className="space-y-3">
          <div className="flex flex-wrap gap-2">
            <select
              value={compFilter}
              onChange={(e) => setCompFilter(e.target.value)}
              className="rounded-lg border border-[#DDE3DA] bg-[#F7F8F5] px-3 py-1.5 text-xs font-semibold text-[#141E19]"
            >
              <option value="all">Svi kupovi</option>
              {myCompetitions.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </select>
            <select
              value={feeFilter}
              onChange={(e) => setFeeFilter(e.target.value as CommercialFeeStatus | 'all')}
              className="rounded-lg border border-[#DDE3DA] bg-[#F7F8F5] px-3 py-1.5 text-xs font-semibold text-[#141E19]"
            >
              <option value="all">Svi statusi kotizacija</option>
              <option value="rezervisano">Rezervisano</option>
              <option value="uplaceno">Uplaćeno</option>
              <option value="otkazano">Otkazano</option>
            </select>
          </div>

          {filteredRecords.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#DDE3DA] bg-[#F7F8F5] p-6 text-center text-xs text-[#4A5A51]">
              Nema evidentiranih ekipa. Uvezi prijavljene ekipe sa taba „Popunjenost po kupovima“ ili klikni <strong>„Evidentiraj ekipu“</strong>.
            </div>
          ) : (
            <div className="space-y-2">
              {filteredRecords.map((rec) => (
                <div
                  key={rec.id}
                  className="rounded-xl border border-[#DDE3DA] bg-[#F7F8F5]/70 p-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-extrabold text-[#141E19]">{rec.teamName}</span>
                      {rec.isRegularTeam && (
                        <span className="inline-flex items-center gap-1 rounded-md bg-amber-100 px-2 py-0.5 text-[10px] font-extrabold text-amber-900">
                          <Star className="h-3 w-3 fill-amber-600 text-amber-600" /> Stalna ekipa
                        </span>
                      )}
                      <span className={`rounded-md border px-2 py-0.5 text-[10px] font-bold ${FEE_STATUS_STYLES[rec.feeStatus]}`}>
                        {FEE_STATUS_LABELS[rec.feeStatus]}
                        {rec.feeAmount ? ` • ${rec.feeAmount} ${rec.currency || 'EUR'}` : ''}
                      </span>
                    </div>
                    <div className="text-[11px] text-[#4A5A51] flex flex-wrap gap-3">
                      <span>Kup: <strong>{rec.compTitle}</strong></span>
                      <span>Kapiten: {rec.captainName}</span>
                      {rec.contactNote && <span>Tel: {rec.contactNote}</span>}
                      {rec.catchWeightKg ? <span>Ulov: <strong>{rec.catchWeightKg} kg</strong></span> : null}
                    </div>
                    {rec.notes && <div className="text-[11px] italic text-[#4A5A51]">„{rec.notes}“</div>}
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {(['rezervisano', 'uplaceno', 'otkazano'] as CommercialFeeStatus[]).map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => handleQuickFeeStatus(rec, st)}
                        className={`rounded-md px-2 py-1 text-[10px] font-bold border transition ${
                          rec.feeStatus === st
                            ? FEE_STATUS_STYLES[st]
                            : 'border-[#DDE3DA] bg-white text-[#4A5A51] hover:bg-[#F7F8F5]'
                        }`}
                      >
                        {FEE_STATUS_LABELS[st]}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => openEditForm(rec)}
                      className="rounded-lg border border-[#DDE3DA] bg-white p-1.5 text-[#141E19] hover:bg-[#F7F8F5]"
                      title="Izmeni"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                    </button>
                    {confirmDeleteId === rec.id ? (
                      <div className="inline-flex items-center gap-1 rounded-lg bg-rose-50 border border-rose-200 px-2 py-1">
                        <button
                          type="button"
                          onClick={async () => {
                            await onDeleteRecord(rec.id);
                            setConfirmDeleteId(null);
                          }}
                          className="text-[11px] font-extrabold text-rose-700"
                        >
                          Obriši
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="text-[11px] text-[#4A5A51]"
                        >
                          Ne
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(rec.id)}
                        className="rounded-lg border border-rose-200 bg-white p-1.5 text-rose-600 hover:bg-rose-50"
                        title="Obriši"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: REGULAR TEAMS DIRECTORY */}
      {subTab === 'regulars' && (
        <div className="space-y-3">
          {myCompetitions.length > 0 && (
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] p-3">
              <span className="text-xs font-bold text-[#141E19] shrink-0">Pozivnica za naredni kup:</span>
              <select
                value={inviteCompId}
                onChange={(e) => setInviteCompId(e.target.value)}
                className="flex-1 rounded-lg border border-[#DDE3DA] bg-white px-3 py-1.5 text-xs font-semibold text-[#141E19]"
              >
                {myCompetitions.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title} ({c.eventDate})
                  </option>
                ))}
              </select>
            </div>
          )}

          {regularTeams.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#DDE3DA] bg-[#F7F8F5] p-6 text-center text-xs text-[#4A5A51]">
              Još nemaš označenih stalnih ekipa. Označi polje <strong>„Stalna ekipa“</strong> u evidenciji da ih jednim klikom pozivaš na naredne kupove.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {regularTeams.map((team) => (
                <div
                  key={team.key}
                  className="rounded-xl border border-[#DDE3DA] bg-white p-3.5 flex items-center justify-between gap-2"
                >
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-1.5 text-sm font-extrabold text-[#141E19]">
                      <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
                      {team.teamName}
                    </div>
                    <div className="text-[11px] text-[#4A5A51]">
                      Kapiten: <strong>{team.captainName}</strong>
                      {team.contactNote ? ` • ${team.contactNote}` : ''}
                    </div>
                    <div className="text-[11px] text-[#134E3A] font-semibold">
                      Učešća: {team.cupsCount} • Ukupan ulov: {team.totalCatchKg.toFixed(1)} kg
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopyRegularInvite(team)}
                    className="shrink-0 inline-flex items-center gap-1 rounded-lg bg-[#134E3A] px-2.5 py-2 text-[11px] font-bold text-white hover:bg-[#0E3B2B]"
                  >
                    {copiedKey === team.key ? (
                      <>
                        <Check className="h-3.5 w-3.5" /> Kopirano
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" /> Viber/WA poziv
                      </>
                    )}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
};
