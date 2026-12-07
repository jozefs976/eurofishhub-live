import React, { useMemo, useState } from 'react';
import {
  Award,
  Check,
  Copy,
  Download,
  FileText,
  ListOrdered,
  Plus,
  Printer,
  Share2,
  Shuffle,
  Trash2,
  Trophy,
  X,
} from 'lucide-react';
import { useEnabledCountries } from '../context/EnabledCountriesContext';
import { getLocalizedCountryName } from '../data/europeanCountries';
import { useI18n } from '../i18n/I18nContext';
import { getPhaseBText } from '../i18n/phaseBTranslations';
import {
  CompetitionDiscipline,
  CompetitionLeague,
  CompetitionPegAssignment,
  CompetitionRegistration,
  FishingCompetition,
  LeagueStandingEntry,
  UserMembership,
} from '../types/fishing';

const SECTOR_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'];

function downloadTextBlob(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// ============================================================================
// 1. AUTOMATSKI ŽREB BOKSOVA (STARTNIH MESTA)
// ============================================================================
interface CompetitionPegDrawDrawerProps {
  comp: FishingCompetition;
  registrations: CompetitionRegistration[];
  canManage: boolean;
  onLoadRegistrations: (comp: FishingCompetition) => Promise<CompetitionRegistration[] | void>;
  onSavePegDraw: (
    compId: string,
    pegDraw: CompetitionPegAssignment[],
    sectors: number
  ) => Promise<void>;
}

export const CompetitionPegDrawDrawer: React.FC<CompetitionPegDrawDrawerProps> = ({
  comp,
  registrations,
  canManage,
  onLoadRegistrations,
  onSavePegDraw,
}) => {
  const { lang } = useI18n();
  const isSr = lang === 'sr';
  const [sectorsCount, setSectorsCount] = useState<number>(comp.pegDrawSectors || 2);
  const [drawing, setDrawing] = useState(false);
  const [copied, setCopied] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const existingDraw = comp.pegDraw || [];

  const handleRunDraw = async () => {
    setStatusMsg(null);
    setDrawing(true);
    try {
      let activeRegs = registrations;
      if (activeRegs.length === 0) {
        const loaded = await onLoadRegistrations(comp);
        if (Array.isArray(loaded)) {
          activeRegs = loaded;
        }
      }
      if (activeRegs.length === 0) {
        setStatusMsg(
          isSr
            ? 'Nema prijavljenih ekipa za žreb. Prvo otvori „Prijave“ ili sačekaj prijave ekipa.'
            : 'No registered teams yet to draw pegs for.'
        );
        return;
      }
      // Fisher-Yates shuffle
      const pool = [...activeRegs];
      for (let i = pool.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [pool[i], pool[j]] = [pool[j], pool[i]];
      }
      const clampedSectors = Math.max(1, Math.min(6, Math.round(sectorsCount)));
      const perSector = Math.ceil(pool.length / clampedSectors);
      const assignments: CompetitionPegAssignment[] = pool.map((reg, idx) => {
        const sectorIdx = clampedSectors === 1 ? 0 : Math.floor(idx / perSector);
        const sector = clampedSectors === 1 ? '1' : SECTOR_LETTERS[sectorIdx] || `S${sectorIdx + 1}`;
        const pegNumber = clampedSectors === 1 ? idx + 1 : (idx % perSector) + 1;
        const pegLabel = clampedSectors === 1 ? `Boks ${pegNumber}` : `${sector}${pegNumber}`;
        return {
          teamId: reg.id,
          teamName: reg.teamName.slice(0, 80),
          ...(reg.clubName ? { clubName: reg.clubName.slice(0, 80) } : {}),
          ...(reg.captainName ? { captainName: reg.captainName.slice(0, 80) } : {}),
          sector,
          pegNumber,
          pegLabel,
        };
      });
      await onSavePegDraw(comp.id, assignments, clampedSectors);
      setStatusMsg(
        isSr
          ? `Žreb uspešno izvučen i sačuvan za ${assignments.length} ekipa!`
          : `Peg draw completed for ${assignments.length} teams!`
      );
    } finally {
      setDrawing(false);
    }
  };

  const formatDrawPlainText = (): string => {
    const lines = [
      `ŽREB BOKSOVA — ${comp.title}`,
      `Voda: ${comp.waterName} (${comp.city}) · Datum: ${comp.eventDate}`,
      `Organizator: ${comp.organizerName}`,
      '----------------------------------------',
      ...existingDraw.map(
        (p) =>
          `${p.pegLabel.padEnd(7, ' ')} | ${p.teamName}${p.clubName ? ` (${p.clubName})` : ''}${
            p.captainName ? ` — kap. ${p.captainName}` : ''
          }`
      ),
    ];
    return lines.join('\n');
  };

  const handleCopyDraw = async () => {
    if (existingDraw.length === 0) return;
    try {
      await navigator.clipboard.writeText(formatDrawPlainText());
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Fallback ignored
    }
  };

  const handleDownloadDrawHtml = () => {
    if (existingDraw.length === 0) return;
    const rows = existingDraw
      .map(
        (p) => `<tr>
          <td style="padding:8px 12px;border:1px solid #ccc;font-weight:700;font-family:monospace;">${escapeHtml(p.pegLabel)}</td>
          <td style="padding:8px 12px;border:1px solid #ccc;font-weight:600;">${escapeHtml(p.teamName)}</td>
          <td style="padding:8px 12px;border:1px solid #ccc;">${escapeHtml(p.clubName || '—')}</td>
          <td style="padding:8px 12px;border:1px solid #ccc;">${escapeHtml(p.captainName || '—')}</td>
          <td style="padding:8px 12px;border:1px solid #ccc;width:110px;"></td>
        </tr>`
      )
      .join('');
    const html = `<!doctype html>
<html lang="sr">
<head><meta charset="utf-8"><title>Žreb boksova — ${escapeHtml(comp.title)}</title></head>
<body style="font-family:system-ui,sans-serif;max-width:860px;margin:24px auto;color:#141E19;">
  <h1 style="margin:0 0 6px;">ŽREB BOKSOVA (STARTNA LISTA ZA SUDIJE)</h1>
  <p style="margin:0 0 16px;color:#47554E;"><strong>${escapeHtml(comp.title)}</strong> · ${escapeHtml(comp.waterName)} (${escapeHtml(comp.city)}) · ${escapeHtml(comp.eventDate)} · Organizator: ${escapeHtml(comp.organizerName)}</p>
  <table style="width:100%;border-collapse:collapse;font-size:13px;">
    <thead>
      <tr style="background:#EEF2EC;text-align:left;">
        <th style="padding:8px 12px;border:1px solid #ccc;">Boks</th>
        <th style="padding:8px 12px;border:1px solid #ccc;">Ekipa</th>
        <th style="padding:8px 12px;border:1px solid #ccc;">Udruženje / Klub</th>
        <th style="padding:8px 12px;border:1px solid #ccc;">Kapiten</th>
        <th style="padding:8px 12px;border:1px solid #ccc;">Ulov (kg) / Potpis</th>
      </tr>
    </thead>
    <tbody>${rows}</tbody>
  </table>
  <script>window.print();</script>
</body>
</html>`;
    downloadTextBlob(`zreb-boksova-${comp.id}.html`, html, 'text/html;charset=utf-8');
  };

  return (
    <div className="rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] p-3.5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Shuffle className="h-4 w-4 text-[#134E3A]" aria-hidden="true" />
          <h4 className="text-xs font-bold text-[#141E19]">
            {isSr ? 'Automatski žreb boksova (startnih mesta)' : 'Automatic Peg / Box Draw'}
          </h4>
        </div>

        {canManage && (
          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#47554E]">
              <span>{isSr ? 'Sektora:' : 'Sectors:'}</span>
              <select
                value={sectorsCount}
                onChange={(e) => setSectorsCount(Number(e.target.value))}
                className="min-h-[34px] rounded-lg border border-[#DDE3DA] bg-white px-2 text-xs font-semibold text-[#141E19]"
              >
                <option value={1}>{isSr ? '1 (Redni brojevi)' : '1 (Sequential)'}</option>
                <option value={2}>2 (A, B)</option>
                <option value={3}>3 (A, B, C)</option>
                <option value={4}>4 (A, B, C, D)</option>
                <option value={5}>5 (A–E)</option>
                <option value={6}>6 (A–F)</option>
              </select>
            </label>
            <button
              type="button"
              disabled={drawing}
              onClick={handleRunDraw}
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg bg-[#134E3A] px-3 text-xs font-bold text-white hover:bg-[#0F3F2F] disabled:opacity-60 whitespace-nowrap"
            >
              <Shuffle className="h-3.5 w-3.5" aria-hidden="true" />
              {drawing
                ? isSr
                  ? 'Izvlačenje...'
                  : 'Drawing...'
                : existingDraw.length > 0
                  ? isSr
                    ? 'Ponovi žreb'
                    : 'Redraw pegs'
                  : isSr
                    ? `Izvuci žreb (${registrations.length})`
                    : `Draw pegs (${registrations.length})`}
            </button>
          </div>
        )}
      </div>

      {statusMsg && (
        <p className="rounded-lg bg-[#EEF2EC] px-3 py-1.5 text-[11px] font-semibold text-[#134E3A]">
          {statusMsg}
        </p>
      )}

      {existingDraw.length === 0 ? (
        <p className="text-xs text-[#5C6B63]">
          {isSr
            ? 'Žreb boksova još nije izvučen. Kada se ekipe prijave, organizator može jednim klikom da rasporedi sve startne pozicije po sektorima.'
            : 'No peg draw published yet. Once teams register, the organizer can shuffle starting pegs in one click.'}
        </p>
      ) : (
        <div className="space-y-2.5">
          <div className="overflow-x-auto rounded-lg border border-[#DDE3DA] bg-white">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#EEF2EC] text-[11px] font-bold text-[#134E3A]">
                <tr>
                  <th className="px-3 py-2">{isSr ? 'Boks' : 'Peg'}</th>
                  <th className="px-3 py-2">{isSr ? 'Ekipa' : 'Team'}</th>
                  <th className="px-3 py-2">{isSr ? 'Klub / Udruženje' : 'Club'}</th>
                  <th className="px-3 py-2">{isSr ? 'Kapiten' : 'Captain'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF2EC]">
                {existingDraw.map((item) => (
                  <tr key={`${item.teamId}-${item.pegLabel}`} className="hover:bg-[#F7F8F5]">
                    <td className="px-3 py-2 font-mono font-bold text-[#134E3A] tabular-nums">
                      {item.pegLabel}
                    </td>
                    <td className="px-3 py-2 font-semibold text-[#141E19]">{item.teamName}</td>
                    <td className="px-3 py-2 text-[#47554E]">{item.clubName || '—'}</td>
                    <td className="px-3 py-2 text-[#5C6B63]">{item.captainName || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopyDraw}
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-[#DDE3DA] bg-white px-3 text-xs font-semibold text-[#141E19] hover:bg-[#EEF2EC]"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-[#16A34A]" /> : <Copy className="h-3.5 w-3.5" />}
              {copied
                ? isSr
                  ? 'Kopirano!'
                  : 'Copied!'
                : isSr
                  ? 'Kopiraj spisak za sudije'
                  : 'Copy judge list'}
            </button>
            <button
              type="button"
              onClick={handleDownloadDrawHtml}
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-[#134E3A]/35 bg-white px-3 text-xs font-semibold text-[#134E3A] hover:bg-[#EEF2EC]"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              {isSr ? 'Preuzmi spisak za štampu' : 'Download printable sheet'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

// ============================================================================
// 2. TABELA LIGE / KUPA KROZ VIŠE KOLA
// ============================================================================
interface CompetitionLeagueBoardProps {
  scope?: 'club' | 'commercial' | 'all';
  leagues: CompetitionLeague[];
  memberships: UserMembership[];
  activeCountryCode?: string;
  currentUserId?: string;
  isSignedIn: boolean;
  isAdmin: boolean;
  canCreateLeague?: boolean;
  onSignIn: () => void;
  onCreateLeague: (payload: {
    scope: 'club' | 'commercial';
    title: string;
    seasonYear: number;
    discipline: CompetitionDiscipline;
    countryCode?: string;
    organizerName: string;
    assocId?: string;
    roundsCount: number;
    scoringMode?: 'points_desc' | 'sector_asc';
    sponsorName?: string;
    bigFishNote?: string;
  }) => Promise<void>;
  onUpdateLeagueEntries: (leagueId: string, entries: LeagueStandingEntry[]) => Promise<void>;
  onDeleteLeague: (leagueId: string) => Promise<void>;
}

export const CompetitionLeagueBoard: React.FC<CompetitionLeagueBoardProps> = ({
  scope = 'all',
  leagues,
  memberships,
  activeCountryCode = 'RS',
  currentUserId,
  isSignedIn,
  isAdmin,
  canCreateLeague = true,
  onSignIn,
  onCreateLeague,
  onUpdateLeagueEntries,
  onDeleteLeague,
}) => {
  const { lang } = useI18n();
  const { enabledCountries, isMultiCountry } = useEnabledCountries();
  const pb = getPhaseBText(lang);
  const isSr = lang === 'sr';

  const scopedLeagues = useMemo(
    () =>
      leagues.filter((l) => l.isActive && (scope === 'all' ? true : l.scope === scope)),
    [leagues, scope]
  );

  const [showCreate, setShowCreate] = useState(false);
  const [createScope, setCreateScope] = useState<'club' | 'commercial'>(
    scope === 'club' ? 'club' : 'commercial'
  );
  const [title, setTitle] = useState('');
  const [seasonYear, setSeasonYear] = useState(new Date().getFullYear());
  const [discipline, setDiscipline] = useState<CompetitionDiscipline>('plovak');
  const [countryCode, setCountryCode] = useState(activeCountryCode);
  const [organizerName, setOrganizerName] = useState(memberships[0]?.assocName || '');
  const [assocId, setAssocId] = useState(memberships[0]?.assocId || '');
  const [roundsCount, setRoundsCount] = useState(4);
  const [scoringMode, setScoringMode] = useState<'points_desc' | 'sector_asc'>('points_desc');
  const [sponsorName, setSponsorName] = useState('');
  const [bigFishNote, setBigFishNote] = useState('');
  const [creating, setCreating] = useState(false);

  const [activeLeagueId, setActiveLeagueId] = useState<string>('');
  const [newTeamName, setNewTeamName] = useState('');
  const [newClubName, setNewClubName] = useState('');
  const [savingEntries, setSavingEntries] = useState(false);
  const [copiedLeagueId, setCopiedLeagueId] = useState<string | null>(null);

  const selectedLeague =
    scopedLeagues.find((l) => l.id === activeLeagueId) || scopedLeagues[0] || null;

  const canEditSelected = Boolean(
    selectedLeague && (isAdmin || (currentUserId && selectedLeague.ownerId === currentUserId))
  );

  const sortedEntries = useMemo(() => {
    if (!selectedLeague) return [];
    const isSectorAsc = selectedLeague.scoringMode === 'sector_asc';
    return [...(selectedLeague.entries || [])].sort((a, b) => {
      if (a.totalPoints !== b.totalPoints) {
        return isSectorAsc ? a.totalPoints - b.totalPoints : b.totalPoints - a.totalPoints;
      }
      return b.totalWeightKg - a.totalWeightKg;
    });
  }, [selectedLeague]);

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSignedIn) {
      onSignIn();
      return;
    }
    if (!title.trim() || !organizerName.trim()) return;
    const effectiveScope: 'club' | 'commercial' = scope === 'all' ? createScope : scope;
    setCreating(true);
    try {
      await onCreateLeague({
        scope: effectiveScope,
        title: title.trim().slice(0, 120),
        seasonYear: Math.max(2020, Math.min(2100, Number(seasonYear) || new Date().getFullYear())),
        discipline,
        countryCode: countryCode || 'RS',
        organizerName: organizerName.trim().slice(0, 100),
        assocId: effectiveScope === 'club' && assocId ? assocId : undefined,
        roundsCount: Math.max(2, Math.min(12, Number(roundsCount) || 4)),
        scoringMode,
        sponsorName: sponsorName.trim() ? sponsorName.trim().slice(0, 100) : undefined,
        bigFishNote: bigFishNote.trim() ? bigFishNote.trim().slice(0, 120) : undefined,
      });
      setTitle('');
      setSponsorName('');
      setBigFishNote('');
      setShowCreate(false);
    } finally {
      setCreating(false);
    }
  };

  const handleAddTeamRow = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedLeague || !newTeamName.trim()) return;
    if ((selectedLeague.entries || []).length >= 100) return;
    setSavingEntries(true);
    try {
      const nextRow: LeagueStandingEntry = {
        id: `row_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        teamName: newTeamName.trim().slice(0, 80),
        ...(newClubName.trim() ? { clubName: newClubName.trim().slice(0, 80) } : {}),
        roundPoints: Array.from({ length: selectedLeague.roundsCount }, () => 0),
        totalPoints: 0,
        totalWeightKg: 0,
      };
      await onUpdateLeagueEntries(
        selectedLeague.id,
        [...(selectedLeague.entries || []), nextRow].slice(0, 100)
      );
      setNewTeamName('');
      setNewClubName('');
    } finally {
      setSavingEntries(false);
    }
  };

  const handleUpdateCell = async (
    rowId: string,
    roundIdx: number | 'weight',
    rawVal: string
  ) => {
    if (!selectedLeague || !canEditSelected) return;
    const num = Math.max(0, Number(rawVal) || 0);
    const currentRow = (selectedLeague.entries || []).find((r) => r.id === rowId);
    if (!currentRow) return;
    if (roundIdx === 'weight') {
      const nextWeight = Number(num.toFixed(2));
      if (Number((currentRow.totalWeightKg ?? 0).toFixed(2)) === nextWeight) return;
    } else {
      const prevRoundVal = Number(currentRow.roundPoints[roundIdx] || 0);
      if (prevRoundVal === num) return;
    }
    const updated = (selectedLeague.entries || []).map((row) => {
      if (row.id !== rowId) return row;
      if (roundIdx === 'weight') {
        return { ...row, totalWeightKg: Number(num.toFixed(2)) };
      }
      const nextRounds = Array.from({ length: selectedLeague.roundsCount }, (_, i) =>
        i === roundIdx ? num : Number(row.roundPoints[i] || 0)
      );
      const totalPoints = Number(nextRounds.reduce((s, v) => s + v, 0).toFixed(2));
      return { ...row, roundPoints: nextRounds, totalPoints };
    });
    await onUpdateLeagueEntries(selectedLeague.id, updated);
  };

  const handleRemoveRow = async (rowId: string) => {
    if (!selectedLeague || !canEditSelected) return;
    const updated = (selectedLeague.entries || []).filter((r) => r.id !== rowId);
    await onUpdateLeagueEntries(selectedLeague.id, updated);
  };

  const buildLeagueText = () => {
    if (!selectedLeague) return '';
    return [
      `🏆 ${selectedLeague.title} (${selectedLeague.seasonYear})`,
      `${selectedLeague.organizerName} · ${selectedLeague.roundsCount} ${isSr ? 'kola' : 'rounds'}${
        selectedLeague.sponsorName ? ` · ${pb.leagueSponsorLabel}: ${selectedLeague.sponsorName}` : ''
      }`,
      selectedLeague.bigFishNote ? `🐟 ${pb.leagueBigFishLabel}: ${selectedLeague.bigFishNote}` : null,
      '----------------------------------------',
      ...sortedEntries.map(
        (r, i) =>
          `${i + 1}. ${r.teamName}${r.clubName ? ` (${r.clubName})` : ''} — ${r.totalPoints} · ${r.totalWeightKg.toFixed(2)} kg`
      ),
    ]
      .filter(Boolean)
      .join('\n');
  };

  const handleCopyTable = async () => {
    if (!selectedLeague) return;
    const text = buildLeagueText();
    try {
      if (navigator.share) {
        await navigator.share({ title: selectedLeague.title, text });
      } else {
        await navigator.clipboard.writeText(text);
      }
      setCopiedLeagueId(selectedLeague.id);
      setTimeout(() => setCopiedLeagueId(null), 2000);
    } catch {
      try {
        await navigator.clipboard.writeText(text);
        setCopiedLeagueId(selectedLeague.id);
        setTimeout(() => setCopiedLeagueId(null), 2000);
      } catch {
        // ignore
      }
    }
  };

  const handlePrintLeagueTable = () => {
    if (!selectedLeague) return;
    const roundHeaders = Array.from(
      { length: selectedLeague.roundsCount },
      (_, idx) => `<th style="padding:7px 8px;border:1px solid #ccc;text-align:center;">K${idx + 1}</th>`
    ).join('');
    const rowsHtml = sortedEntries
      .map(
        (r, idx) => `<tr>
          <td style="padding:7px 10px;border:1px solid #ccc;font-weight:700;">${idx + 1}.</td>
          <td style="padding:7px 10px;border:1px solid #ccc;font-weight:600;">${escapeHtml(r.teamName)}</td>
          <td style="padding:7px 10px;border:1px solid #ccc;">${escapeHtml(r.clubName || '—')}</td>
          ${Array.from(
            { length: selectedLeague.roundsCount },
            (_, i) => `<td style="padding:7px 8px;border:1px solid #ccc;text-align:center;font-family:monospace;">${r.roundPoints[i] ?? 0}</td>`
          ).join('')}
          <td style="padding:7px 10px;border:1px solid #ccc;text-align:right;font-weight:700;font-family:monospace;">${r.totalPoints}</td>
          <td style="padding:7px 10px;border:1px solid #ccc;text-align:right;font-family:monospace;">${(r.totalWeightKg || 0).toFixed(2)} kg</td>
        </tr>`
      )
      .join('');

    const html = `<!doctype html>
<html>
<head><meta charset="utf-8"><title>${escapeHtml(selectedLeague.title)}</title></head>
<body style="font-family:system-ui,sans-serif;max-width:900px;margin:24px auto;color:#141E19;">
  <h1 style="margin:0 0 6px;color:#134E3A;">${escapeHtml(selectedLeague.title)} (${selectedLeague.seasonYear})</h1>
  <p style="margin:0 0 12px;color:#47554E;font-size:13px;">
    <strong>${escapeHtml(selectedLeague.organizerName)}</strong> · ${selectedLeague.roundsCount} · ${escapeHtml(selectedLeague.discipline)}
    ${selectedLeague.sponsorName ? ` · ${escapeHtml(pb.leagueSponsorLabel)}: <strong>${escapeHtml(selectedLeague.sponsorName)}</strong>` : ''}
    ${selectedLeague.bigFishNote ? ` · ${escapeHtml(pb.leagueBigFishLabel)}: <strong>${escapeHtml(selectedLeague.bigFishNote)}</strong>` : ''}
  </p>
  <table style="width:100%;border-collapse:collapse;font-size:12px;">
    <thead>
      <tr style="background:#EEF2EC;text-align:left;">
        <th style="padding:7px 10px;border:1px solid #ccc;">#</th>
        <th style="padding:7px 10px;border:1px solid #ccc;">Ekipa / Team</th>
        <th style="padding:7px 10px;border:1px solid #ccc;">Klub / Club</th>
        ${roundHeaders}
        <th style="padding:7px 10px;border:1px solid #ccc;text-align:right;">Pts</th>
        <th style="padding:7px 10px;border:1px solid #ccc;text-align:right;">kg</th>
      </tr>
    </thead>
    <tbody>${rowsHtml}</tbody>
  </table>
</body>
</html>`;

    const iframe = document.createElement('iframe');
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    document.body.appendChild(iframe);
    const doc = iframe.contentWindow?.document;
    if (doc) {
      doc.open();
      doc.write(html);
      doc.close();
      window.setTimeout(() => {
        iframe.contentWindow?.focus();
        iframe.contentWindow?.print();
        window.setTimeout(() => {
          document.body.removeChild(iframe);
        }, 1200);
      }, 250);
    } else {
      document.body.removeChild(iframe);
    }
  };

  return (
    <section className="rounded-2xl border border-[#DDE3DA] bg-white p-5 space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-2.5">
          <ListOrdered className="mt-0.5 h-5 w-5 shrink-0 text-[#134E3A]" aria-hidden="true" />
          <div>
            <h2 className="font-display text-lg font-bold text-[#141E19]">
              {pb.subTabCompLeagues}
            </h2>
            <p className="text-xs text-[#5C6B63]">
              {isSr
                ? 'Pregled bodova kroz kola i ukupne kilaže ulova kroz celu sezonu.'
                : 'Round-by-round standings and total catch weight across the season.'}
            </p>
          </div>
        </div>

        {(canCreateLeague || isAdmin) && (
          <button
            type="button"
            onClick={() => {
              if (!isSignedIn) {
                onSignIn();
                return;
              }
              setShowCreate((v) => !v);
            }}
            className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-xl bg-[#134E3A] px-3.5 text-xs font-bold text-white hover:bg-[#0F3F2F] whitespace-nowrap"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            {isSr ? 'Nova liga / serija kupova' : 'New league series'}
          </button>
        )}
      </div>

      {showCreate && (canCreateLeague || isAdmin) && (
        <form
          onSubmit={handleCreateSubmit}
          className="grid grid-cols-1 gap-3 rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] p-4 sm:grid-cols-2 lg:grid-cols-3"
        >
          <div className="sm:col-span-2">
            <label htmlFor="lg-title" className="block text-xs font-semibold text-[#47554E]">
              {isSr ? 'Naziv lige / serije kupova *' : 'League / Series title *'}
            </label>
            <input
              id="lg-title"
              type="text"
              required
              maxLength={120}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={
                scope === 'club'
                  ? isSr
                    ? 'npr. Kup asocijacije Dunav 2026 (4 kola)'
                    : 'e.g. Danube Association Cup 2026'
                  : isSr
                    ? 'npr. Šaranska liga Revir 2026 (5 kola)'
                    : 'e.g. Commercial Carp League 2026'
              }
              className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-sm text-[#141E19]"
            />
          </div>
          <div>
            <label htmlFor="lg-rounds" className="block text-xs font-semibold text-[#47554E]">
              {isSr ? 'Broj kola (2–12)' : 'Rounds (2–12)'}
            </label>
            <input
              id="lg-rounds"
              type="number"
              min={2}
              max={12}
              value={roundsCount}
              onChange={(e) => setRoundsCount(Number(e.target.value))}
              className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 font-mono text-sm text-[#141E19]"
            />
          </div>
          <div>
            <label htmlFor="lg-org" className="block text-xs font-semibold text-[#47554E]">
              {isSr ? 'Organizator / Savez *' : 'Organizer / Federation *'}
            </label>
            <input
              id="lg-org"
              type="text"
              required
              maxLength={100}
              value={organizerName}
              onChange={(e) => setOrganizerName(e.target.value)}
              className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-sm text-[#141E19]"
            />
          </div>
          <div>
            <label htmlFor="lg-disc" className="block text-xs font-semibold text-[#47554E]">
              {isSr ? 'Disciplina' : 'Discipline'}
            </label>
            <select
              id="lg-disc"
              value={discipline}
              onChange={(e) => setDiscipline(e.target.value as CompetitionDiscipline)}
              className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-sm text-[#141E19]"
            >
              <option value="plovak">Plovak</option>
              <option value="feeder">Feeder</option>
              <option value="saranski_kup">Šaranski kup</option>
              <option value="varalicarenje">Varaličarenje</option>
              <option value="dubinka">Dubinka</option>
              <option value="musicarenje">Mušičarenje</option>
              <option value="mesovito">Mešovito</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label htmlFor="lg-year" className="block text-xs font-semibold text-[#47554E]">
                {isSr ? 'Sezona' : 'Season'}
              </label>
              <input
                id="lg-year"
                type="number"
                min={2020}
                max={2100}
                value={seasonYear}
                onChange={(e) => setSeasonYear(Number(e.target.value))}
                className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 font-mono text-sm text-[#141E19]"
              />
            </div>
            {isMultiCountry && (
            <div>
              <label htmlFor="lg-country" className="block text-xs font-semibold text-[#47554E]">
                {isSr ? 'Država' : 'Country'}
              </label>
              <select
                id="lg-country"
                value={countryCode}
                onChange={(e) => setCountryCode(e.target.value)}
                className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-white px-2 text-xs text-[#141E19]"
              >
                {enabledCountries.map((co) => (
                  <option key={co.code} value={co.code}>
                    {co.code} · {getLocalizedCountryName(co.code, lang) || co.names.sr}
                  </option>
                ))}
              </select>
            </div>
            )}
          </div>

          <div>
            <label htmlFor="lg-scoring" className="block text-xs font-semibold text-[#47554E]">
              {isSr ? 'Način bodovanja' : 'Scoring mode'}
            </label>
            <select
              id="lg-scoring"
              value={scoringMode}
              onChange={(e) => setScoringMode(e.target.value as 'points_desc' | 'sector_asc')}
              className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-xs text-[#141E19]"
            >
              <option value="points_desc">{pb.leagueScoringPointsDesc}</option>
              <option value="sector_asc">{pb.leagueScoringSectorAsc}</option>
            </select>
          </div>
          <div>
            <label htmlFor="lg-sponsor" className="block text-xs font-semibold text-[#47554E]">
              {pb.leagueSponsorLabel}
            </label>
            <input
              id="lg-sponsor"
              type="text"
              maxLength={100}
              value={sponsorName}
              onChange={(e) => setSponsorName(e.target.value)}
              placeholder={isSr ? 'npr. Carp Pro / Lokalna prodavnica' : 'e.g. Brand / Sponsor'}
              className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-sm text-[#141E19]"
            />
          </div>
          <div>
            <label htmlFor="lg-bigfish" className="block text-xs font-semibold text-[#47554E]">
              {pb.leagueBigFishLabel}
            </label>
            <input
              id="lg-bigfish"
              type="text"
              maxLength={120}
              value={bigFishNote}
              onChange={(e) => setBigFishNote(e.target.value)}
              placeholder={isSr ? 'npr. Šaran 16.4 kg — Ekipa Dunav' : 'e.g. Carp 16.4 kg — Team Danube'}
              className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-sm text-[#141E19]"
            />
          </div>

          {scope === 'all' && (
            <div>
              <label htmlFor="lg-scope" className="block text-xs font-semibold text-[#47554E]">
                {isSr ? 'Tip lige' : 'League type'}
              </label>
              <select
                id="lg-scope"
                value={createScope}
                onChange={(e) => setCreateScope(e.target.value as 'club' | 'commercial')}
                className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-xs text-[#141E19]"
              >
                <option value="club">{isSr ? 'Udruženje / Savez' : 'Club / Federation'}</option>
                <option value="commercial">{isSr ? 'Komercijalna serija' : 'Commercial series'}</option>
              </select>
            </div>
          )}

          {(scope === 'club' || (scope === 'all' && createScope === 'club')) && memberships.length > 0 && (
            <div className="sm:col-span-2 lg:col-span-3">
              <label htmlFor="lg-assoc" className="block text-xs font-semibold text-[#47554E]">
                {isSr ? 'Poveži sa mojim udruženjem (opciono)' : 'Link to my club (optional)'}
              </label>
              <select
                id="lg-assoc"
                value={assocId}
                onChange={(e) => {
                  setAssocId(e.target.value);
                  const found = memberships.find((m) => m.assocId === e.target.value);
                  if (found) setOrganizerName(found.assocName);
                }}
                className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-sm text-[#141E19]"
              >
                <option value="">{isSr ? '— Bez povezivanja —' : '— None —'}</option>
                {memberships.map((m) => (
                  <option key={m.assocId} value={m.assocId}>
                    {m.assocName} ({m.river})
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="flex justify-end gap-2 sm:col-span-2 lg:col-span-3">
            <button
              type="button"
              onClick={() => setShowCreate(false)}
              className="min-h-[40px] rounded-xl border border-[#DDE3DA] bg-white px-4 text-xs font-semibold text-[#47554E]"
            >
              {isSr ? 'Otkaži' : 'Cancel'}
            </button>
            <button
              type="submit"
              disabled={creating}
              className="min-h-[40px] rounded-xl bg-[#134E3A] px-4 text-xs font-bold text-white hover:bg-[#0F3F2F] disabled:opacity-60"
            >
              {creating ? (isSr ? 'Čuvanje...' : 'Saving...') : isSr ? 'Kreiraj tabelu lige' : 'Create league table'}
            </button>
          </div>
        </form>
      )}

      {scopedLeagues.length === 0 ? (
        <p className="rounded-xl border border-dashed border-[#DDE3DA] bg-[#F7F8F5] p-4 text-xs text-[#5C6B63]">
          {isSr
            ? 'Trenutno nema aktivnih liga kroz više kola.'
            : 'No multi-round leagues published yet.'}
        </p>
      ) : (
        <div className="space-y-3">
          {/* League Selector */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {scopedLeagues.map((l) => (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => setActiveLeagueId(l.id)}
                  className={`min-h-[38px] rounded-xl border px-3 text-xs font-semibold transition-colors ${
                    selectedLeague?.id === l.id
                      ? 'border-[#134E3A] bg-[#134E3A] text-white'
                      : 'border-[#DDE3DA] bg-[#F7F8F5] text-[#141E19] hover:bg-[#EEF2EC]'
                  }`}
                >
                  {l.title} ({l.seasonYear})
                </button>
              ))}
            </div>

            {selectedLeague && (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handlePrintLeagueTable}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#134E3A]/35 bg-[#EEF2EC] px-3 text-xs font-semibold text-[#134E3A] hover:bg-[#DDE7DF]"
                >
                  <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                  {pb.leagueSharePrint}
                </button>
                <button
                  type="button"
                  onClick={handleCopyTable}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#DDE3DA] bg-white px-3 text-xs font-semibold text-[#141E19] hover:bg-[#EEF2EC]"
                >
                  {copiedLeagueId === selectedLeague.id ? (
                    <Check className="h-3.5 w-3.5 text-[#16A34A]" />
                  ) : (
                    <Share2 className="h-3.5 w-3.5" />
                  )}
                  {copiedLeagueId === selectedLeague.id
                    ? isSr
                      ? 'Kopirano'
                      : 'Copied'
                    : isSr
                      ? 'Podeli / Kopiraj'
                      : 'Share / Copy'}
                </button>
                {canEditSelected && (
                  <button
                    type="button"
                    onClick={() => onDeleteLeague(selectedLeague.id)}
                    className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-[#FCA5A5] bg-white px-2.5 text-xs font-semibold text-[#991B1B] hover:bg-[#FEF2F2]"
                    title={isSr ? 'Obriši ligu' : 'Delete league'}
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>
            )}
          </div>

          {selectedLeague && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#5C6B63]">
                <span className="font-semibold text-[#141E19]">{selectedLeague.organizerName}</span>
                <span aria-hidden="true">·</span>
                <span>{selectedLeague.roundsCount} {isSr ? 'kola' : 'rounds'}</span>
                <span aria-hidden="true">·</span>
                <span>{selectedLeague.discipline}</span>
                <span aria-hidden="true">·</span>
                <span>
                  {selectedLeague.scoringMode === 'sector_asc'
                    ? pb.leagueScoringSectorAsc
                    : pb.leagueScoringPointsDesc}
                </span>
                {selectedLeague.countryCode && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono">{selectedLeague.countryCode}</span>
                  </>
                )}
              </div>
              {(selectedLeague.sponsorName || selectedLeague.bigFishNote) && (
                <div className="flex flex-wrap items-center gap-3 rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 py-2 text-xs">
                  {selectedLeague.sponsorName && (
                    <span className="font-semibold text-[#B45309]">
                      {pb.leagueSponsorLabel}: <strong className="text-[#141E19]">{selectedLeague.sponsorName}</strong>
                    </span>
                  )}
                  {selectedLeague.bigFishNote && (
                    <span className="font-semibold text-[#134E3A]">
                      {pb.leagueBigFishLabel}: <strong className="text-[#141E19]">{selectedLeague.bigFishNote}</strong>
                    </span>
                  )}
                </div>
              )}

              <div className="overflow-x-auto rounded-xl border border-[#DDE3DA]">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#EEF2EC] text-[11px] font-bold text-[#134E3A]">
                    <tr>
                      <th className="px-3 py-2">#</th>
                      <th className="px-3 py-2">{isSr ? 'Ekipa / Takmičar' : 'Team'}</th>
                      <th className="px-3 py-2">{isSr ? 'Klub' : 'Club'}</th>
                      {Array.from({ length: selectedLeague.roundsCount }, (_, idx) => (
                        <th key={idx} className="px-2 py-2 text-center font-mono">
                          K{idx + 1}
                        </th>
                      ))}
                      <th className="px-3 py-2 text-right font-mono">{isSr ? 'Bodovi' : 'Pts'}</th>
                      <th className="px-3 py-2 text-right font-mono">{isSr ? 'Ulov (kg)' : 'Weight (kg)'}</th>
                      {canEditSelected && <th className="px-2 py-2" />}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EEF2EC] bg-white">
                    {sortedEntries.length === 0 ? (
                      <tr>
                        <td
                          colSpan={selectedLeague.roundsCount + (canEditSelected ? 6 : 5)}
                          className="px-4 py-4 text-center text-xs text-[#5C6B63]"
                        >
                          {isSr
                            ? 'Još nema unetih ekipa u tabelu.'
                            : 'No teams added to this league table yet.'}
                        </td>
                      </tr>
                    ) : (
                      sortedEntries.map((row, rankIdx) => (
                        <tr key={row.id} className={rankIdx < 3 ? 'bg-[#F7FBF8]' : ''}>
                          <td className="px-3 py-2 font-mono font-bold text-[#134E3A] tabular-nums">
                            {rankIdx + 1}.
                          </td>
                          <td className="px-3 py-2 font-semibold text-[#141E19]">{row.teamName}</td>
                          <td className="px-3 py-2 text-[#5C6B63]">{row.clubName || '—'}</td>
                          {Array.from({ length: selectedLeague.roundsCount }, (_, rIdx) => (
                            <td key={rIdx} className="px-1.5 py-1.5 text-center font-mono tabular-nums">
                              {canEditSelected ? (
                                <input
                                  key={`${selectedLeague.id}_${row.id}_r${rIdx}_${row.roundPoints[rIdx] ?? 0}`}
                                  type="number"
                                  step="0.5"
                                  min={0}
                                  defaultValue={row.roundPoints[rIdx] ?? 0}
                                  onBlur={(e) => handleUpdateCell(row.id, rIdx, e.target.value)}
                                  aria-label={`${row.teamName} K${rIdx + 1}`}
                                  className="w-14 rounded-lg border border-[#DDE3DA] bg-[#F7F8F5] px-1.5 py-1 text-center font-mono text-xs text-[#141E19]"
                                />
                              ) : (
                                <span>{row.roundPoints[rIdx] ?? 0}</span>
                              )}
                            </td>
                          ))}
                          <td className="px-3 py-2 text-right font-mono font-bold text-[#134E3A] tabular-nums">
                            {row.totalPoints}
                          </td>
                          <td className="px-3 py-2 text-right font-mono tabular-nums">
                            {canEditSelected ? (
                              <input
                                key={`${selectedLeague.id}_${row.id}_w_${row.totalWeightKg ?? 0}`}
                                type="number"
                                step="0.1"
                                min={0}
                                defaultValue={row.totalWeightKg ?? 0}
                                onBlur={(e) => handleUpdateCell(row.id, 'weight', e.target.value)}
                                aria-label={`${row.teamName} kg`}
                                className="w-20 rounded-lg border border-[#DDE3DA] bg-[#F7F8F5] px-1.5 py-1 text-right font-mono text-xs text-[#141E19]"
                              />
                            ) : (
                              <span>{(row.totalWeightKg || 0).toFixed(2)}</span>
                            )}
                          </td>
                          {canEditSelected && (
                            <td className="px-2 py-1.5 text-right">
                              <button
                                type="button"
                                onClick={() => handleRemoveRow(row.id)}
                                className="rounded-lg p-1.5 text-[#991B1B] hover:bg-[#FEF2F2]"
                                title={isSr ? 'Ukloni ekipu' : 'Remove team'}
                              >
                                <X className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                            </td>
                          )}
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {canEditSelected && (
                <form
                  onSubmit={handleAddTeamRow}
                  className="flex flex-wrap items-center gap-2 rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] p-2.5"
                >
                  <input
                    type="text"
                    required
                    maxLength={80}
                    value={newTeamName}
                    onChange={(e) => setNewTeamName(e.target.value)}
                    placeholder={isSr ? 'Dodaj ekipu u ligu...' : 'Add team to league...'}
                    className="min-h-[38px] flex-1 min-w-[160px] rounded-lg border border-[#DDE3DA] bg-white px-3 text-xs text-[#141E19]"
                  />
                  <input
                    type="text"
                    maxLength={80}
                    value={newClubName}
                    onChange={(e) => setNewClubName(e.target.value)}
                    placeholder={isSr ? 'Udruženje / Klub (opciono)' : 'Club (optional)'}
                    className="min-h-[38px] flex-1 min-w-[150px] rounded-lg border border-[#DDE3DA] bg-white px-3 text-xs text-[#141E19]"
                  />
                  <button
                    type="submit"
                    disabled={savingEntries}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#134E3A] px-3.5 text-xs font-bold text-white hover:bg-[#0F3F2F] disabled:opacity-60"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    {isSr ? 'Dodaj ekipu' : 'Add team'}
                  </button>
                </form>
              )}
            </div>
          )}
        </div>
      )}
    </section>
  );
};

// ============================================================================
// 3. ŠTAMPA / DELJENJE ZVANIČNE POZIVNICE, ZAPISNIKA I DIPLOME (PNG)
// ============================================================================
interface CompetitionDocsModalProps {
  comp: FishingCompetition;
  onClose: () => void;
}

export const CompetitionDocsModal: React.FC<CompetitionDocsModalProps> = ({ comp, onClose }) => {
  const { lang } = useI18n();
  const isSr = lang === 'sr';

  const [docTab, setDocTab] = useState<'invite' | 'diploma'>('invite');
  const [copiedInvite, setCopiedInvite] = useState(false);

  // Diploma generator state
  const [winnerName, setWinnerName] = useState('');
  const [awardTitle, setAwardTitle] = useState('1. MESTO');
  const [extraLine, setExtraLine] = useState('');

  const invitePlainText = useMemo(() => {
    const feeText =
      comp.entryFee > 0 ? `${comp.entryFee} ${comp.currency}` : isSr ? 'Besplatno' : 'Free';
    return [
      `🏆 ZVANIČNA POZIVNICA — ${comp.title}`,
      `Organizator: ${comp.organizerName}`,
      comp.eventSponsorName ? `Sponzor kupa: ${comp.eventSponsorName}` : null,
      `📍 Voda / Mesto: ${comp.waterName}, ${comp.city}`,
      `📅 Datum: ${comp.eventDate}${comp.gatheringTime ? ` · Skup u ${comp.gatheringTime}h` : ''}${comp.startTime ? ` · Start u ${comp.startTime}h` : ''}`,
      `🎣 Disciplina: ${comp.discipline} · Kotizacija: ${feeText}`,
      `🏅 Nagrade: ${comp.prizes}`,
      `📋 Pravila: ${comp.rulesAndConditions}`,
      `📞 Prijave i info: ${comp.phone}`,
      comp.resultsSummary ? `\n📊 REZULTATI:\n${comp.resultsSummary}` : null,
    ]
      .filter(Boolean)
      .join('\n');
  }, [comp, isSr]);

  const handleCopyInvite = async () => {
    try {
      await navigator.clipboard.writeText(invitePlainText);
      setCopiedInvite(true);
      setTimeout(() => setCopiedInvite(false), 2200);
    } catch {
      // ignore
    }
  };

  const handleDownloadInviteHtml = () => {
    const feeText =
      comp.entryFee > 0 ? `${comp.entryFee} ${comp.currency}` : isSr ? 'Besplatno' : 'Free';
    const html = `<!doctype html>
<html lang="sr">
<head><meta charset="utf-8"><title>Pozivnica — ${escapeHtml(comp.title)}</title></head>
<body style="font-family:Georgia,serif;max-width:780px;margin:32px auto;padding:32px;border:4px double #134E3A;color:#141E19;">
  <p style="text-align:center;letter-spacing:2px;font-family:system-ui,sans-serif;font-size:12px;color:#134E3A;font-weight:700;margin:0;">ZVANIČNA POZIVNICA ZA TAKMIČENJE</p>
  <h1 style="text-align:center;margin:10px 0 6px;color:#134E3A;">${escapeHtml(comp.title)}</h1>
  <p style="text-align:center;margin:0 0 22px;color:#47554E;font-family:system-ui,sans-serif;font-size:14px;">Organizator: <strong>${escapeHtml(comp.organizerName)}</strong>${comp.eventSponsorName ? ` · Sponzor: <strong>${escapeHtml(comp.eventSponsorName)}</strong>` : ''}</p>
  <table style="width:100%;border-collapse:collapse;font-family:system-ui,sans-serif;font-size:14px;margin-bottom:20px;">
    <tr><td style="padding:8px;border-bottom:1px solid #DDE3DA;width:180px;color:#5C6B63;">Voda i mesto:</td><td style="padding:8px;border-bottom:1px solid #DDE3DA;font-weight:700;">${escapeHtml(comp.waterName)}, ${escapeHtml(comp.city)}</td></tr>
    <tr><td style="padding:8px;border-bottom:1px solid #DDE3DA;color:#5C6B63;">Datum i vreme:</td><td style="padding:8px;border-bottom:1px solid #DDE3DA;font-weight:700;">${escapeHtml(comp.eventDate)}${comp.gatheringTime ? ` · Skup u ${escapeHtml(comp.gatheringTime)}h` : ''}${comp.startTime ? ` · Start u ${escapeHtml(comp.startTime)}h` : ''}</td></tr>
    <tr><td style="padding:8px;border-bottom:1px solid #DDE3DA;color:#5C6B63;">Disciplina i kotizacija:</td><td style="padding:8px;border-bottom:1px solid #DDE3DA;">${escapeHtml(comp.discipline)} · ${escapeHtml(feeText)}</td></tr>
    <tr><td style="padding:8px;border-bottom:1px solid #DDE3DA;color:#5C6B63;">Nagrade:</td><td style="padding:8px;border-bottom:1px solid #DDE3DA;">${escapeHtml(comp.prizes)}</td></tr>
    <tr><td style="padding:8px;border-bottom:1px solid #DDE3DA;color:#5C6B63;">Pravila i uslovi:</td><td style="padding:8px;border-bottom:1px solid #DDE3DA;">${escapeHtml(comp.rulesAndConditions)}</td></tr>
    <tr><td style="padding:8px;color:#5C6B63;">Kontakt za prijave:</td><td style="padding:8px;font-weight:700;">${escapeHtml(comp.phone)}</td></tr>
  </table>
  ${comp.resultsSummary ? `<div style="background:#F7F8F5;padding:14px;border:1px solid #DDE3DA;font-family:system-ui,sans-serif;font-size:13px;"><strong>Zvanični rezultati:</strong><br/>${escapeHtml(comp.resultsSummary).replace(/\n/g, '<br/>')}</div>` : ''}
  <p style="margin-top:28px;text-align:right;font-family:system-ui,sans-serif;font-size:12px;color:#5C6B63;">Bistro! — ${escapeHtml(comp.organizerName)}</p>
  <script>window.print();</script>
</body>
</html>`;
    downloadTextBlob(`pozivnica-${comp.id}.html`, html, 'text/html;charset=utf-8');
  };

  const handleDownloadDiplomaPng = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 1400;
    canvas.height = 990;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Background paper
    ctx.fillStyle = '#FCFDFB';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Outer & inner frames
    ctx.strokeStyle = '#134E3A';
    ctx.lineWidth = 14;
    ctx.strokeRect(36, 36, canvas.width - 72, canvas.height - 72);
    ctx.strokeStyle = '#D97706';
    ctx.lineWidth = 4;
    ctx.strokeRect(58, 58, canvas.width - 116, canvas.height - 116);

    // Header banner
    ctx.fillStyle = '#134E3A';
    ctx.font = 'bold 28px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(comp.organizerName.toUpperCase(), canvas.width / 2, 145);

    ctx.fillStyle = '#D97706';
    ctx.font = 'bold 74px Georgia, serif';
    ctx.fillText('DIPLOMA', canvas.width / 2, 260);

    ctx.fillStyle = '#36443D';
    ctx.font = '26px system-ui, sans-serif';
    ctx.fillText('DODELJUJE SE', canvas.width / 2, 330);

    // Winner Name
    ctx.fillStyle = '#141E19';
    ctx.font = 'bold 58px Georgia, serif';
    ctx.fillText(winnerName.trim() || 'Ime ekipe / takmičara', canvas.width / 2, 420);

    // Divider line
    ctx.strokeStyle = '#D97706';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(350, 452);
    ctx.lineTo(1050, 452);
    ctx.stroke();

    // Award title
    ctx.fillStyle = '#134E3A';
    ctx.font = 'bold 42px system-ui, sans-serif';
    ctx.fillText(`ZA OSVOJENO: ${awardTitle.trim() || '1. MESTO'}`, canvas.width / 2, 535);

    // Competition details
    ctx.fillStyle = '#141E19';
    ctx.font = 'bold 30px Georgia, serif';
    ctx.fillText(comp.title, canvas.width / 2, 625);

    ctx.fillStyle = '#47554E';
    ctx.font = '24px system-ui, sans-serif';
    ctx.fillText(`${comp.waterName}, ${comp.city} · ${comp.eventDate}`, canvas.width / 2, 675);

    if (extraLine.trim()) {
      ctx.fillStyle = '#134E3A';
      ctx.font = 'italic 24px Georgia, serif';
      ctx.fillText(extraLine.trim(), canvas.width / 2, 730);
    }

    if (comp.eventSponsorName) {
      ctx.fillStyle = '#92400E';
      ctx.font = 'bold 20px system-ui, sans-serif';
      ctx.fillText(`Sponzor kupa: ${comp.eventSponsorName}`, canvas.width / 2, 785);
    }

    // Signatures
    ctx.strokeStyle = '#5C6B63';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(180, 885);
    ctx.lineTo(480, 885);
    ctx.moveTo(920, 885);
    ctx.lineTo(1220, 885);
    ctx.stroke();

    ctx.fillStyle = '#5C6B63';
    ctx.font = '18px system-ui, sans-serif';
    ctx.fillText('Glavni sudija', 330, 915);
    ctx.fillText('Organizator / Predsednik', 1070, 915);

    const pngUrl = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = pngUrl;
    a.download = `diploma-${comp.id}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
    >
      <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-[#DDE3DA] bg-white p-5 shadow-xl space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="font-display text-lg font-bold text-[#141E19]">
              {isSr ? 'Zvanična pozivnica, zapisnik i diploma' : 'Official Invitation & Certificate'}
            </h3>
            <p className="text-xs text-[#5C6B63]">{comp.title}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#DDE3DA] text-[#47554E] hover:bg-[#F7F8F5]"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="inline-flex rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] p-1">
          <button
            type="button"
            onClick={() => setDocTab('invite')}
            className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-3 text-xs font-bold ${
              docTab === 'invite' ? 'bg-[#134E3A] text-white' : 'text-[#47554E]'
            }`}
          >
            <FileText className="h-3.5 w-3.5" aria-hidden="true" />
            {isSr ? 'Pozivnica i zapisnik' : 'Invitation & Sheet'}
          </button>
          <button
            type="button"
            onClick={() => setDocTab('diploma')}
            className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-3 text-xs font-bold ${
              docTab === 'diploma' ? 'bg-[#134E3A] text-white' : 'text-[#47554E]'
            }`}
          >
            <Award className="h-3.5 w-3.5" aria-hidden="true" />
            {isSr ? 'Diploma (PNG)' : 'Certificate (PNG)'}
          </button>
        </div>

        {docTab === 'invite' ? (
          <div className="space-y-3">
            <pre className="whitespace-pre-wrap rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] p-3.5 font-sans text-xs leading-relaxed text-[#141E19]">
              {invitePlainText}
            </pre>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleCopyInvite}
                className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#134E3A] px-4 text-xs font-bold text-white hover:bg-[#0F3F2F]"
              >
                {copiedInvite ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                {copiedInvite
                  ? isSr
                    ? 'Kopirano za Viber / WhatsApp!'
                    : 'Copied!'
                  : isSr
                    ? 'Kopiraj za Viber / WhatsApp'
                    : 'Copy for Viber / WhatsApp'}
              </button>
              <button
                type="button"
                onClick={handleDownloadInviteHtml}
                className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#134E3A] bg-white px-4 text-xs font-bold text-[#134E3A] hover:bg-[#EEF2EC]"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                {isSr ? 'Preuzmi pozivnicu za štampu' : 'Download printable sheet'}
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="rounded-xl border-2 border-dashed border-[#134E3A]/35 bg-[#FCFDFB] p-4 text-center space-y-1">
              <p className="text-[11px] font-bold tracking-wider text-[#134E3A]">
                {comp.organizerName.toUpperCase()}
              </p>
              <p className="font-display text-2xl font-bold text-[#D97706]">DIPLOMA</p>
              <p className="text-sm font-bold text-[#141E19]">
                {winnerName.trim() || (isSr ? 'Ime pobedničke ekipe / takmičara' : 'Winner Name')}
              </p>
              <p className="text-xs font-bold text-[#134E3A]">
                {awardTitle} · {comp.title}
              </p>
              <p className="text-[11px] text-[#5C6B63]">
                {comp.waterName}, {comp.city} · {comp.eventDate}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <div>
                <label htmlFor="dip-winner" className="block text-xs font-semibold text-[#47554E]">
                  {isSr ? 'Ime ekipe ili takmičara *' : 'Winner / Team name *'}
                </label>
                <input
                  id="dip-winner"
                  type="text"
                  value={winnerName}
                  onChange={(e) => setWinnerName(e.target.value)}
                  placeholder={isSr ? 'npr. Ekipa Dunavski Vukovi' : 'e.g. Team Carp Masters'}
                  className="mt-1 min-h-[40px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-xs text-[#141E19]"
                />
              </div>
              <div>
                <label htmlFor="dip-place" className="block text-xs font-semibold text-[#47554E]">
                  {isSr ? 'Plasman / Priznanje' : 'Placement / Award'}
                </label>
                <select
                  id="dip-place"
                  value={awardTitle}
                  onChange={(e) => setAwardTitle(e.target.value)}
                  className="mt-1 min-h-[40px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-xs font-semibold text-[#141E19]"
                >
                  <option value="1. MESTO">1. MESTO</option>
                  <option value="2. MESTO">2. MESTO</option>
                  <option value="3. MESTO">3. MESTO</option>
                  <option value="NAJVEĆA ULOVLJENA RIBA">NAJVEĆA ULOVLJENA RIBA</option>
                  <option value="ZAHVALNICA ZA UČEŠĆE">ZAHVALNICA ZA UČEŠĆE</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="dip-extra" className="block text-xs font-semibold text-[#47554E]">
                {isSr ? 'Dodatni red (npr. ukupna kilaža ulova — opciono)' : 'Extra line (optional)'}
              </label>
              <input
                id="dip-extra"
                type="text"
                value={extraLine}
                onChange={(e) => setExtraLine(e.target.value)}
                placeholder={isSr ? 'npr. Ukupan ulov: 48,60 kg · Sektor A' : 'e.g. Total weight: 48.6 kg'}
                className="mt-1 min-h-[40px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-xs text-[#141E19]"
              />
            </div>

            <button
              type="button"
              onClick={handleDownloadDiplomaPng}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#D97706] px-4 text-xs font-bold text-white hover:bg-[#B45309]"
            >
              <Trophy className="h-4 w-4" aria-hidden="true" />
              {isSr ? 'Preuzmi diplomu kao sliku (PNG za štampu)' : 'Download certificate PNG'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
