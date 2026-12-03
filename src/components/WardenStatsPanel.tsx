import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  ClipboardList,
  Clock,
  Download,
  Lock,
  Plus,
  ShieldAlert,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import type {
  WardenPatrolLog,
  WardenPatrolTimeOfDay,
  WardenProfile,
  WardenViolationType,
} from '../types/fishing';

interface WardenStatsPanelProps {
  wardenProfile: WardenProfile;
  logs: WardenPatrolLog[];
  onAddLog: (payload: {
    patrolDate: string;
    river: string;
    sector: string;
    timeOfDay: WardenPatrolTimeOfDay;
    checkedAnglers: number;
    validPermits: number;
    irregularitiesCount: number;
    violationTypes: WardenViolationType[];
    protocolRef?: string;
    notes?: string;
  }) => Promise<void>;
  onDeleteLog: (logId: string) => Promise<void>;
}

const VIOLATION_LABELS: Record<WardenViolationType, string> = {
  bez_dozvole: 'Bez dozvole',
  nedozvoljen_alat: 'Nedozvoljen alat',
  ispod_mere: 'Riba ispod mere',
  lovostaj: 'Lov u lovostaju',
  zagadjenje: 'Zagađenje vode',
  krivolov: 'Krivolov / mreže',
};

const TIME_OF_DAY_LABELS: Record<WardenPatrolTimeOfDay, string> = {
  jutro: 'Jutro (05-11h)',
  podne: 'Dan (11-17h)',
  vece: 'Veče (17-22h)',
  noc: 'Noć (22-05h)',
};

function escapeCsv(val: string | number | undefined): string {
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

export const WardenStatsPanel: React.FC<WardenStatsPanelProps> = ({
  wardenProfile,
  logs,
  onAddLog,
  onDeleteLog,
}) => {
  const [periodFilter, setPeriodFilter] = useState<'month' | 'year' | 'all'>('year');
  const [showForm, setShowForm] = useState(false);

  const [patrolDate, setPatrolDate] = useState(new Date().toISOString().slice(0, 10));
  const [river, setRiver] = useState(wardenProfile.river || '');
  const [sector, setSector] = useState(wardenProfile.sector || '');
  const [timeOfDay, setTimeOfDay] = useState<WardenPatrolTimeOfDay>('jutro');
  const [checkedAnglers, setCheckedAnglers] = useState<number>(8);
  const [validPermits, setValidPermits] = useState<number>(8);
  const [irregularitiesCount, setIrregularitiesCount] = useState<number>(0);
  const [violationTypes, setViolationTypes] = useState<WardenViolationType[]>([]);
  const [protocolRef, setProtocolRef] = useState('');
  const [notes, setNotes] = useState('');

  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const filteredLogs = useMemo(() => {
    const now = new Date();
    const curYear = now.getFullYear();
    const curMonth = now.getMonth();
    return logs.filter((log) => {
      if (periodFilter === 'all') return true;
      const d = new Date(log.patrolDate);
      if (Number.isNaN(d.getTime())) return true;
      if (periodFilter === 'year') return d.getFullYear() === curYear;
      return d.getFullYear() === curYear && d.getMonth() === curMonth;
    });
  }, [logs, periodFilter]);

  const kpis = useMemo(() => {
    const patrols = filteredLogs.length;
    const totalChecked = filteredLogs.reduce((s, l) => s + (l.checkedAnglers || 0), 0);
    const totalValid = filteredLogs.reduce((s, l) => s + (l.validPermits || 0), 0);
    const totalIrreg = filteredLogs.reduce((s, l) => s + (l.irregularitiesCount || 0), 0);
    const compliancePct = totalChecked > 0 ? Math.round((totalValid / totalChecked) * 100) : 100;

    const byViolation: Record<WardenViolationType, number> = {
      bez_dozvole: 0,
      nedozvoljen_alat: 0,
      ispod_mere: 0,
      lovostaj: 0,
      zagadjenje: 0,
      krivolov: 0,
    };
    const byTime: Record<WardenPatrolTimeOfDay, { patrols: number; irreg: number }> = {
      jutro: { patrols: 0, irreg: 0 },
      podne: { patrols: 0, irreg: 0 },
      vece: { patrols: 0, irreg: 0 },
      noc: { patrols: 0, irreg: 0 },
    };
    const bySector: Record<string, { patrols: number; irreg: number }> = {};

    filteredLogs.forEach((l) => {
      (l.violationTypes || []).forEach((v) => {
        if (byViolation[v] !== undefined) byViolation[v] += 1;
      });
      if (byTime[l.timeOfDay]) {
        byTime[l.timeOfDay].patrols += 1;
        byTime[l.timeOfDay].irreg += l.irregularitiesCount || 0;
      }
      const secKey = `${l.river} — ${l.sector}`;
      if (!bySector[secKey]) bySector[secKey] = { patrols: 0, irreg: 0 };
      bySector[secKey].patrols += 1;
      bySector[secKey].irreg += l.irregularitiesCount || 0;
    });

    const topSectors = Object.entries(bySector)
      .sort((a, b) => b[1].irreg - a[1].irreg || b[1].patrols - a[1].patrols)
      .slice(0, 4);

    return { patrols, totalChecked, totalValid, totalIrreg, compliancePct, byViolation, byTime, topSectors };
  }, [filteredLogs]);

  const toggleViolation = (v: WardenViolationType) => {
    setViolationTypes((prev) =>
      prev.includes(v) ? prev.filter((item) => item !== v) : [...prev, v].slice(0, 6),
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!river.trim() || !sector.trim() || !patrolDate) {
      setFeedback('Unesi datum, reku/vodu i sektor patrole.');
      return;
    }
    const safeChecked = Math.max(0, Math.round(checkedAnglers));
    const safeValid = Math.min(safeChecked, Math.max(0, Math.round(validPermits)));
    const safeIrreg = Math.max(0, Math.round(irregularitiesCount));

    setSaving(true);
    setFeedback(null);
    try {
      await onAddLog({
        patrolDate,
        river: river.trim().slice(0, 120),
        sector: sector.trim().slice(0, 120),
        timeOfDay,
        checkedAnglers: safeChecked,
        validPermits: safeValid,
        irregularitiesCount: safeIrreg,
        violationTypes,
        protocolRef: protocolRef.trim().slice(0, 60) || undefined,
        notes: notes.trim().slice(0, 600) || undefined,
      });
      setShowForm(false);
      setIrregularitiesCount(0);
      setViolationTypes([]);
      setProtocolRef('');
      setNotes('');
      setFeedback('Patrola je sačuvana u tvoju privatnu statistiku.');
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Greška pri čuvanju patrole.');
    } finally {
      setSaving(false);
    }
  };

  const handleExportCsv = () => {
    const header = [
      'Datum',
      'Voda',
      'Sektor',
      'Doba dana',
      'Prekontrolisani',
      'Uredne dozvole',
      'Nepravilnosti',
      'Vrste nepravilnosti',
      'Sifra zapisnika',
      'Beleska',
    ].join(',');
    const rows = filteredLogs.map((l) =>
      [
        escapeCsv(l.patrolDate),
        escapeCsv(l.river),
        escapeCsv(l.sector),
        escapeCsv(TIME_OF_DAY_LABELS[l.timeOfDay]),
        escapeCsv(l.checkedAnglers),
        escapeCsv(l.validPermits),
        escapeCsv(l.irregularitiesCount),
        escapeCsv((l.violationTypes || []).map((v) => VIOLATION_LABELS[v]).join('; ')),
        escapeCsv(l.protocolRef || ''),
        escapeCsv(l.notes || ''),
      ].join(','),
    );
    downloadCsvFile(`statistika_ribocuvar_${periodFilter}.csv`, [header, ...rows].join('\n'));
  };

  const maxViolationCount = Math.max(1, ...Object.values(kpis.byViolation));

  return (
    <section className="rounded-2xl border-2 border-[#134E3A]/30 bg-white p-4 sm:p-6 shadow-sm space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between border-b border-[#DDE3DA] pb-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 rounded-lg bg-[#134E3A] px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-white">
            <Lock className="h-3.5 w-3.5" />
            Privatna statistika ribočuvara — vidljivo samo tebi
          </div>
          <h3 className="text-lg sm:text-xl font-extrabold text-[#141E19]">
            Lični dnevnik patrola i kontrola ({wardenProfile.fullName})
          </h3>
          <p className="text-xs text-[#4A5A51]">
            Sektor: <strong>{wardenProfile.river} — {wardenProfile.sector}</strong> • Služba: {wardenProfile.serviceOrAssocName}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={periodFilter}
            onChange={(e) => setPeriodFilter(e.target.value as 'month' | 'year' | 'all')}
            className="rounded-lg border border-[#DDE3DA] bg-[#F7F8F5] px-3 py-2 text-xs font-bold text-[#141E19]"
          >
            <option value="month">Ovaj mesec</option>
            <option value="year">Ova godina</option>
            <option value="all">Sve patrole</option>
          </select>
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={filteredLogs.length === 0}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#DDE3DA] bg-white px-3 py-2 text-xs font-bold text-[#141E19] hover:bg-[#F7F8F5] disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5" />
            CSV izveštaj
          </button>
          <button
            type="button"
            onClick={() => {
              setShowForm((prev) => !prev);
              setFeedback(null);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#134E3A] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#0E3B2B]"
          >
            <Plus className="h-3.5 w-3.5" />
            Upiši patrolu
          </button>
        </div>
      </div>

      {/* Legal Disclaimer */}
      <div className="rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2.5 text-[11px] text-amber-950 flex items-start gap-2">
        <ShieldAlert className="h-4 w-4 shrink-0 text-amber-700 mt-0.5" />
        <div>
          <strong>Pravna zaštita i ZZPL:</strong> Ovo je tvoj lični radni dnevnik i ne zamenjuje zvanični inspekcijski zapisnik. <strong>Zabranjeno je unositi JMBG, imena/adrese lica, fotografije lica ili poverljive podatke iz pokrenutih postupaka.</strong> Koristi isključivo zbirne brojke i sopstvenu internu šifru.
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] p-3.5">
          <div className="flex items-center justify-between text-xs font-semibold text-[#4A5A51]">
            <span>Ukupno patrola</span>
            <ClipboardList className="h-4 w-4 text-[#134E3A]" />
          </div>
          <div className="mt-1.5 text-2xl font-extrabold text-[#141E19]">{kpis.patrols}</div>
        </div>

        <div className="rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] p-3.5">
          <div className="flex items-center justify-between text-xs font-semibold text-[#4A5A51]">
            <span>Prekontrolisani</span>
            <Users className="h-4 w-4 text-[#134E3A]" />
          </div>
          <div className="mt-1.5 text-2xl font-extrabold text-[#141E19]">{kpis.totalChecked}</div>
          <div className="mt-0.5 text-[11px] text-[#4A5A51]">ribolovaca na terenu</div>
        </div>

        <div className="rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] p-3.5">
          <div className="flex items-center justify-between text-xs font-semibold text-[#4A5A51]">
            <span>Urednost dozvola</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-700" />
          </div>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="text-2xl font-extrabold text-emerald-800">{kpis.compliancePct}%</span>
            <span className="text-[11px] text-[#4A5A51]">
              ({kpis.totalValid}/{kpis.totalChecked})
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] p-3.5">
          <div className="flex items-center justify-between text-xs font-semibold text-[#4A5A51]">
            <span>Nepravilnosti</span>
            <AlertTriangle className="h-4 w-4 text-[#B45309]" />
          </div>
          <div className="mt-1.5 text-2xl font-extrabold text-[#B45309]">{kpis.totalIrreg}</div>
          <div className="mt-0.5 text-[11px] text-[#4A5A51]">evidentiranih slučajeva</div>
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

      {/* Add Patrol Form */}
      {showForm && (
        <form onSubmit={handleSubmit} className="rounded-xl border border-[#134E3A]/30 bg-[#F7F8F5] p-4 space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-extrabold text-[#141E19]">Evidentiraj terensku patrolu</h4>
            <button type="button" onClick={() => setShowForm(false)} className="text-[#4A5A51]">
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-[#141E19] mb-1">Datum patrole *</label>
              <input
                type="date"
                required
                value={patrolDate}
                onChange={(e) => setPatrolDate(e.target.value)}
                className="w-full rounded-lg border border-[#DDE3DA] bg-white px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-[#141E19] mb-1">Reka / Voda *</label>
              <input
                type="text"
                required
                maxLength={120}
                value={river}
                onChange={(e) => setRiver(e.target.value)}
                placeholder="npr. Dunav"
                className="w-full rounded-lg border border-[#DDE3DA] bg-white px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-[#141E19] mb-1">Sektor / Revir *</label>
              <input
                type="text"
                required
                maxLength={120}
                value={sector}
                onChange={(e) => setSector(e.target.value)}
                placeholder="npr. Apatin - Bogojevo"
                className="w-full rounded-lg border border-[#DDE3DA] bg-white px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-[#141E19] mb-1">Doba dana</label>
              <select
                value={timeOfDay}
                onChange={(e) => setTimeOfDay(e.target.value as WardenPatrolTimeOfDay)}
                className="w-full rounded-lg border border-[#DDE3DA] bg-white px-3 py-2 text-xs"
              >
                {Object.entries(TIME_OF_DAY_LABELS).map(([k, lbl]) => (
                  <option key={k} value={k}>
                    {lbl}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-[#141E19] mb-1">Prekontrolisanih ribolovaca</label>
              <input
                type="number"
                min={0}
                max={2000}
                value={checkedAnglers}
                onChange={(e) => {
                  const next = Math.max(0, Number(e.target.value) || 0);
                  setCheckedAnglers(next);
                  if (validPermits > next) setValidPermits(next);
                }}
                className="w-full rounded-lg border border-[#DDE3DA] bg-white px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-[#141E19] mb-1">Sa urednom dozvolom</label>
              <input
                type="number"
                min={0}
                max={checkedAnglers}
                value={validPermits}
                onChange={(e) => setValidPermits(Math.min(checkedAnglers, Math.max(0, Number(e.target.value) || 0)))}
                className="w-full rounded-lg border border-[#DDE3DA] bg-white px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-[#141E19] mb-1">Broj uočenih nepravilnosti</label>
              <input
                type="number"
                min={0}
                max={500}
                value={irregularitiesCount}
                onChange={(e) => setIrregularitiesCount(Math.max(0, Number(e.target.value) || 0))}
                className="w-full rounded-lg border border-[#DDE3DA] bg-white px-3 py-2 text-xs"
              />
            </div>
          </div>

          <div>
            <div className="text-[11px] font-bold text-[#141E19] mb-1.5">Vrste uočenih nepravilnosti (opciono)</div>
            <div className="flex flex-wrap gap-2">
              {(Object.keys(VIOLATION_LABELS) as WardenViolationType[]).map((v) => {
                const active = violationTypes.includes(v);
                return (
                  <button
                    key={v}
                    type="button"
                    onClick={() => toggleViolation(v)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-bold border transition ${
                      active
                        ? 'border-[#B45309] bg-amber-100 text-[#B45309]'
                        : 'border-[#DDE3DA] bg-white text-[#4A5A51] hover:bg-[#F7F8F5]'
                    }`}
                  >
                    {active ? '✓ ' : '+ '}
                    {VIOLATION_LABELS[v]}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-[#141E19] mb-1">
                Interna šifra zapisnika (opciono, BEZ imena i JMBG)
              </label>
              <input
                type="text"
                maxLength={60}
                value={protocolRef}
                onChange={(e) => setProtocolRef(e.target.value)}
                placeholder="npr. ZP-2026-041"
                className="w-full rounded-lg border border-[#DDE3DA] bg-white px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-[#141E19] mb-1">
                Terenska beleška (BEZ ličnih podataka ribolovaca)
              </label>
              <input
                type="text"
                maxLength={600}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="npr. Pojačana gužva kod ušća, voda u blagom porastu..."
                className="w-full rounded-lg border border-[#DDE3DA] bg-white px-3 py-2 text-xs"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-lg border border-[#DDE3DA] bg-white px-3.5 py-2 text-xs font-bold text-[#4A5A51]"
            >
              Otkaži
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-[#134E3A] px-4 py-2 text-xs font-bold text-white hover:bg-[#0E3B2B] disabled:opacity-50"
            >
              {saving ? 'Čuvanje...' : 'Sačuvaj patrolu'}
            </button>
          </div>
        </form>
      )}

      {/* Breakdown Analytics */}
      {filteredLogs.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] p-3.5 space-y-2.5">
            <div className="text-xs font-extrabold text-[#141E19]">Struktura nepravilnosti</div>
            <div className="space-y-2">
              {(Object.keys(VIOLATION_LABELS) as WardenViolationType[]).map((v) => {
                const count = kpis.byViolation[v];
                const pct = Math.round((count / maxViolationCount) * 100);
                return (
                  <div key={v} className="space-y-0.5">
                    <div className="flex justify-between text-[11px]">
                      <span className="font-semibold text-[#141E19]">{VIOLATION_LABELS[v]}</span>
                      <span className="font-bold text-[#B45309]">{count}</span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-white overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#B45309]"
                        style={{ width: `${count > 0 ? Math.max(8, pct) : 0}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] p-3.5 space-y-3">
            <div className="text-xs font-extrabold text-[#141E19]">Aktivnost po dobu dana i sektorima</div>
            <div className="grid grid-cols-2 gap-2">
              {(Object.keys(TIME_OF_DAY_LABELS) as WardenPatrolTimeOfDay[]).map((t) => (
                <div key={t} className="rounded-lg border border-[#DDE3DA] bg-white p-2 text-[11px]">
                  <div className="font-bold text-[#141E19] flex items-center gap-1">
                    <Clock className="h-3 w-3 text-[#134E3A]" /> {TIME_OF_DAY_LABELS[t]}
                  </div>
                  <div className="text-[#4A5A51] mt-0.5">
                    Patrola: <strong>{kpis.byTime[t].patrols}</strong> • Neprav.:{' '}
                    <strong className="text-[#B45309]">{kpis.byTime[t].irreg}</strong>
                  </div>
                </div>
              ))}
            </div>
            {kpis.topSectors.length > 0 && (
              <div className="space-y-1">
                <div className="text-[11px] font-bold text-[#4A5A51]">Najaktivniji sektori:</div>
                {kpis.topSectors.map(([name, d]) => (
                  <div key={name} className="flex items-center justify-between text-[11px] bg-white rounded-md px-2.5 py-1 border border-[#DDE3DA]">
                    <span className="font-semibold text-[#141E19] truncate">{name}</span>
                    <span className="shrink-0 text-[#4A5A51]">
                      {d.patrols} pat. / <strong className="text-[#B45309]">{d.irreg} nepr.</strong>
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* History List */}
      <div className="space-y-2">
        <div className="text-xs font-extrabold text-[#141E19]">Istorija upisanih patrola ({filteredLogs.length})</div>
        {filteredLogs.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#DDE3DA] bg-[#F7F8F5] p-6 text-center text-xs text-[#4A5A51]">
            Nema evidentiranih patrola za izabrani period. Klikni <strong>„Upiši patrolu“</strong> da započneš ličnu statistiku.
          </div>
        ) : (
          filteredLogs.map((log) => (
            <div
              key={log.id}
              className="rounded-xl border border-[#DDE3DA] bg-[#F7F8F5]/60 p-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 text-xs font-extrabold text-[#141E19]">
                    <Calendar className="h-3.5 w-3.5 text-[#134E3A]" /> {log.patrolDate}
                  </span>
                  <span className="text-xs font-bold text-[#134E3A]">
                    {log.river} — {log.sector}
                  </span>
                  <span className="rounded-md bg-white border border-[#DDE3DA] px-2 py-0.5 text-[10px] font-semibold text-[#4A5A51]">
                    {TIME_OF_DAY_LABELS[log.timeOfDay]}
                  </span>
                  {log.protocolRef && (
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[10px] font-bold text-slate-700">
                      Ref: {log.protocolRef}
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-3 text-[11px] text-[#4A5A51]">
                  <span>Kontrolisano: <strong>{log.checkedAnglers}</strong></span>
                  <span>Uredne dozvole: <strong className="text-emerald-700">{log.validPermits}</strong></span>
                  <span>Nepravilnosti: <strong className="text-[#B45309]">{log.irregularitiesCount}</strong></span>
                </div>
                {log.violationTypes && log.violationTypes.length > 0 && (
                  <div className="flex flex-wrap gap-1 pt-0.5">
                    {log.violationTypes.map((v) => (
                      <span
                        key={v}
                        className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-900"
                      >
                        {VIOLATION_LABELS[v]}
                      </span>
                    ))}
                  </div>
                )}
                {log.notes && <p className="text-[11px] italic text-[#4A5A51]">„{log.notes}“</p>}
              </div>

              <div className="shrink-0">
                {confirmDeleteId === log.id ? (
                  <div className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1">
                    <button
                      type="button"
                      onClick={async () => {
                        await onDeleteLog(log.id);
                        setConfirmDeleteId(null);
                      }}
                      className="text-[11px] font-extrabold text-rose-700 hover:underline"
                    >
                      Potvrdi brisanje
                    </button>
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
                    onClick={() => setConfirmDeleteId(log.id)}
                    className="rounded-lg border border-rose-200 bg-white p-1.5 text-rose-600 hover:bg-rose-50"
                    title="Obriši unos patrole"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </section>
  );
};
