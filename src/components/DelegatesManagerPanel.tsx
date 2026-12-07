import React, { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  ShieldCheck,
  Trash2,
  UserCheck,
  UserPlus,
  Users,
} from 'lucide-react';
import { DelegatePermission, EntityDelegate } from '../types/fishing';

export interface DelegateCandidate {
  uid: string;
  displayName: string;
  subtitle?: string;
}

export interface DelegatePermissionOption {
  id: DelegatePermission;
  label: string;
}

interface DelegatesManagerPanelProps {
  entityLabel: string;
  ownerUid: string;
  delegates: EntityDelegate[];
  availablePermissions: DelegatePermissionOption[];
  candidates?: DelegateCandidate[];
  allowManualUid?: boolean;
  accent?: 'green' | 'amber';
  onSaveDelegates: (delegates: EntityDelegate[]) => Promise<void>;
}

const MAX_DELEGATES = 2;

export const DelegatesManagerPanel: React.FC<DelegatesManagerPanelProps> = ({
  entityLabel,
  ownerUid,
  delegates,
  availablePermissions,
  candidates = [],
  allowManualUid = false,
  accent = 'green',
  onSaveDelegates,
}) => {
  const [draft, setDraft] = useState<EntityDelegate[]>(delegates);
  const [manualUid, setManualUid] = useState('');
  const [manualName, setManualName] = useState('');
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState(false);

  useEffect(() => {
    setDraft(delegates);
  }, [delegates]);

  const defaultPerms: DelegatePermission[] = availablePermissions.map((p) => p.id);
  const filteredCandidates = candidates.filter((c) => c.uid && c.uid !== ownerUid);

  const persist = async (next: EntityDelegate[], successMsg: string) => {
    setSaving(true);
    setError(null);
    setFeedback(null);
    try {
      await onSaveDelegates(next);
      setDraft(next);
      setFeedback(successMsg);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Greška pri čuvanju opunomoćenih lica.'
      );
    } finally {
      setSaving(false);
    }
  };

  const toggleCandidate = async (cand: DelegateCandidate) => {
    const exists = draft.some((d) => d.uid === cand.uid);
    if (exists) {
      const next = draft.filter((d) => d.uid !== cand.uid);
      await persist(next, `Ovlašćenje za ${cand.displayName} je opozvano.`);
      return;
    }
    if (draft.length >= MAX_DELEGATES) {
      setError(`Maksimalno je dozvoljeno ${MAX_DELEGATES} opunomoćena lica. Prvo opozovi jedno postojeće.`);
      return;
    }
    const next: EntityDelegate[] = [
      ...draft,
      {
        uid: cand.uid,
        displayName: cand.displayName.slice(0, 80),
        permissions: defaultPerms,
        addedAtIso: new Date().toISOString(),
      },
    ];
    await persist(next, `${cand.displayName} je dodat kao opunomoćeno lice.`);
  };

  const togglePermission = async (uid: string, perm: DelegatePermission) => {
    const target = draft.find((d) => d.uid === uid);
    if (!target) return;
    const hasPerm = target.permissions.includes(perm);
    const nextPerms = hasPerm
      ? target.permissions.filter((p) => p !== perm)
      : [...target.permissions, perm];
    if (nextPerms.length === 0) {
      setError('Opunomoćeno lice mora imati bar jedno ovlašćenje ili ga opozovi dugmetom Ukloni.');
      return;
    }
    const next = draft.map((d) => (d.uid === uid ? { ...d, permissions: nextPerms } : d));
    await persist(next, 'Ovlašćenja su ažurirana.');
  };

  const removeDelegate = async (uid: string) => {
    const target = draft.find((d) => d.uid === uid);
    const next = draft.filter((d) => d.uid !== uid);
    await persist(next, `Ovlašćenje za ${target?.displayName || 'zamenika'} je opozvano.`);
  };

  const handleAddManual = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const cleanName = manualName.trim();
    if (cleanName.length < 2) {
      setError('Unesi ime i prezime pomoćnika.');
      return;
    }
    const rawUid = manualUid.trim();
    let cleanUid = rawUid;
    if (!cleanUid) {
      // Match existing registered candidate by name if available, else create a clean helper ID without requiring any code
      const matched = filteredCandidates.find(
        (c) => c.displayName.trim().toLowerCase() === cleanName.toLowerCase()
      );
      if (matched) {
        cleanUid = matched.uid;
      } else {
        const slug = cleanName
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '_')
          .replace(/^_+|_+$/g, '')
          .slice(0, 24);
        cleanUid = `helper_${slug || 'pomocnik'}_${Date.now().toString(36)}`;
      }
    } else if (!/^[a-zA-Z0-9_-]{4,128}$/.test(cleanUid)) {
      setError('Opcioni ID naloga može sadržati samo slova, brojeve, _ ili - (ili ostavi prazno).');
      return;
    }
    if (cleanUid === ownerUid) {
      setError('Ne možeš dodati sebe kao pomoćnika jer si već glavni nosilac naloga.');
      return;
    }
    if (draft.some((d) => d.uid === cleanUid)) {
      setError('Ova osoba je već dodata kao pomoćnik.');
      return;
    }
    if (draft.length >= MAX_DELEGATES) {
      setError(`Maksimalno je dozvoljeno ${MAX_DELEGATES} pomoćnika.`);
      return;
    }
    const next: EntityDelegate[] = [
      ...draft,
      {
        uid: cleanUid,
        displayName: cleanName.slice(0, 80),
        permissions: defaultPerms,
        addedAtIso: new Date().toISOString(),
      },
    ];
    await persist(next, `${cleanName} je dodat kao pomoćnik (bez koda i bez čekanja admina).`);
    setManualUid('');
    setManualName('');
  };

  const handleCopyOwnUid = async () => {
    try {
      await navigator.clipboard.writeText(ownerUid);
      setCopiedId(true);
      setTimeout(() => setCopiedId(false), 2000);
    } catch {
      setCopiedId(false);
    }
  };

  const borderAccent = accent === 'amber' ? 'border-[#F59E0B]/40' : 'border-[#134E3A]/30';
  const badgeBg = accent === 'amber' ? 'bg-[#FEF3C7] text-[#92400E]' : 'bg-[#EEF2EC] text-[#134E3A]';
  const btnBg =
    accent === 'amber'
      ? 'bg-[#B45309] hover:bg-[#92400E]'
      : 'bg-[#134E3A] hover:bg-[#0F3F2F]';

  return (
    <div className={`rounded-2xl border ${borderAccent} bg-[#F7F8F5] p-4 space-y-3.5`}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex items-start gap-2">
          <UserCheck
            className={`mt-0.5 h-4 w-4 shrink-0 ${accent === 'amber' ? 'text-[#B45309]' : 'text-[#134E3A]'}`}
            aria-hidden="true"
          />
          <div>
            <h3 className="text-sm font-bold text-[#141E19]">
              Dodaj zamenike / pomoćnike — {entityLabel} ({draft.length}/{MAX_DELEGATES})
            </h3>
            <p className="text-[11px] text-[#5C6B63]">
              Štikliraj sa spiska ili upiši do {MAX_DELEGATES} pomoćnika bez koda i bez saglasnosti admina. Zamenik ne može obrisati profil niti dodavati druge zamenike.
            </p>
          </div>
        </div>
        <span className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold ${badgeBg}`}>
          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
          Opoziv jednim klikom
        </span>
      </div>

      {error && (
        <p className="rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] px-3 py-2 text-xs font-semibold text-[#991B1B]">
          {error}
        </p>
      )}
      {feedback && (
        <p className="rounded-xl border border-[#86EFAC] bg-[#DCFCE7] px-3 py-2 text-xs font-semibold text-[#166534]">
          {feedback}
        </p>
      )}

      {/* Active Delegates & Granular Permissions */}
      {draft.length > 0 && (
        <div className="space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-wide text-[#5C6B63]">
            Aktivna opunomoćena lica
          </p>
          {draft.map((del) => (
            <div
              key={del.uid}
              className="rounded-xl border border-[#DDE3DA] bg-white p-3 space-y-2"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#141E19] truncate">{del.displayName}</p>
                  <p className="font-mono text-[10px] text-[#5C6B63]">
                    ID: {del.uid.slice(0, 10)}…
                  </p>
                </div>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => removeDelegate(del.uid)}
                  className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-[#FCA5A5] bg-[#FEF2F2] px-2.5 text-[11px] font-semibold text-[#991B1B] hover:bg-[#FEE2E2] disabled:opacity-50"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Opozovi
                </button>
              </div>

              <div className="flex flex-wrap gap-2 pt-1 border-t border-[#EEF2EC]">
                {availablePermissions.map((opt) => {
                  const checked = del.permissions.includes(opt.id);
                  return (
                    <label
                      key={opt.id}
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-semibold cursor-pointer transition-colors ${
                        checked
                          ? 'border-[#134E3A]/40 bg-[#EEF2EC] text-[#134E3A]'
                          : 'border-[#DDE3DA] bg-[#F7F8F5] text-[#5C6B63]'
                      }`}
                    >
                      <input
                        type="checkbox"
                        disabled={saving}
                        checked={checked}
                        onChange={() => togglePermission(del.uid, opt.id)}
                        className="h-3.5 w-3.5 rounded accent-[#134E3A]"
                      />
                      {opt.label}
                    </label>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Checkbox Candidate List (Club Members or Approved Wardens) */}
      {filteredCandidates.length > 0 && (
        <div className="space-y-2">
          <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-[#5C6B63]">
            <Users className="h-3.5 w-3.5" aria-hidden="true" />
            Štikliraj sa liste registrovanih ({filteredCandidates.length})
          </p>
          <div className="grid max-h-52 grid-cols-1 gap-1.5 overflow-y-auto pr-1 sm:grid-cols-2">
            {filteredCandidates.map((cand) => {
              const isSelected = draft.some((d) => d.uid === cand.uid);
              const disabledAdd = !isSelected && draft.length >= MAX_DELEGATES;
              return (
                <label
                  key={cand.uid}
                  className={`flex items-center gap-2.5 rounded-xl border px-3 py-2 text-xs transition-colors ${
                    isSelected
                      ? 'border-[#134E3A] bg-[#EEF2EC] text-[#141E19]'
                      : disabledAdd
                        ? 'border-[#E6ECE3] bg-white/60 text-[#8B9A92] cursor-not-allowed'
                        : 'border-[#DDE3DA] bg-white text-[#141E19] hover:border-[#134E3A]/50 cursor-pointer'
                  }`}
                >
                  <input
                    type="checkbox"
                    disabled={saving || disabledAdd}
                    checked={isSelected}
                    onChange={() => toggleCandidate(cand)}
                    className="h-4 w-4 shrink-0 rounded accent-[#134E3A]"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold truncate">{cand.displayName}</span>
                    {cand.subtitle && (
                      <span className="block text-[10px] text-[#5C6B63] truncate">
                        {cand.subtitle}
                      </span>
                    )}
                  </span>
                </label>
              );
            })}
          </div>
        </div>
      )}

      {/* Manual Addition — by name alone (no code or admin approval needed), optional account ID */}
      {allowManualUid && draft.length < MAX_DELEGATES && (
        <form onSubmit={handleAddManual} className="space-y-2 border-t border-[#DDE3DA] pt-3">
          <p className="flex items-center gap-1.5 text-[11px] font-bold text-[#141E19]">
            <UserPlus className="h-3.5 w-3.5 text-[#134E3A]" aria-hidden="true" />
            Dodaj pomoćnika direktno (bez koda i bez saglasnosti admina)
          </p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            <input
              type="text"
              required
              maxLength={80}
              value={manualName}
              onChange={(e) => setManualName(e.target.value)}
              placeholder="Ime i prezime pomoćnika *"
              className="min-h-[40px] rounded-xl border border-[#DDE3DA] bg-white px-3 text-xs text-[#141E19]"
            />
            <input
              type="text"
              maxLength={128}
              value={manualUid}
              onChange={(e) => setManualUid(e.target.value)}
              placeholder="ID naloga (opciono — ostavi prazno)"
              className="min-h-[40px] rounded-xl border border-[#DDE3DA] bg-white px-3 font-mono text-xs text-[#141E19]"
            />
            <button
              type="submit"
              disabled={saving}
              className={`min-h-[40px] rounded-xl px-3.5 text-xs font-semibold text-white transition-colors disabled:opacity-50 ${btnBg}`}
            >
              {saving ? 'Čuvam...' : 'Dodaj pomoćnika'}
            </button>
          </div>
        </form>
      )}

      {/* Own UID copy helper */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#DDE3DA] bg-white px-3 py-2 text-[11px] text-[#5C6B63]">
        <span>
          Tvoj ID za ovlašćenje:{' '}
          <strong className="font-mono text-[#141E19]">{ownerUid.slice(0, 12)}…</strong>
        </span>
        <button
          type="button"
          onClick={handleCopyOwnUid}
          className="inline-flex min-h-[30px] items-center gap-1 rounded-lg border border-[#DDE3DA] bg-[#F7F8F5] px-2.5 text-[11px] font-semibold text-[#134E3A] hover:bg-[#EEF2EC]"
        >
          {copiedId ? <Check className="h-3 w-3" aria-hidden="true" /> : <Copy className="h-3 w-3" aria-hidden="true" />}
          {copiedId ? 'Kopirano!' : 'Kopiraj moj ID'}
        </button>
      </div>
    </div>
  );
};
