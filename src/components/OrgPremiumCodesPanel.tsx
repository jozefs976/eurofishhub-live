import React, { useMemo, useState } from 'react';
import { Check, Copy, Crown, KeyRound, Loader2, Plus, RefreshCw, Users } from 'lucide-react';
import {
  AccessCodeDurationDays,
  AccessCodeRecord,
  OrgChatEntityKind,
  OrgCodeRequestRecord,
  OrgJoinCodeRecord,
} from '../types/fishing';

interface OrgPremiumCodesPanelProps {
  orgKind: OrgChatEntityKind;
  orgId: string;
  orgName: string;
  orgCodeRequests: OrgCodeRequestRecord[];
  orgAccessCodes: AccessCodeRecord[];
  orgJoinCode?: OrgJoinCodeRecord | null;
  onGenerateOrResetOrgJoinCode?: (payload: {
    orgKind: OrgChatEntityKind;
    orgId: string;
    orgName: string;
    previousCode?: string;
  }) => Promise<string>;
  onSelfGenerateOrgCodes?: (payload: {
    orgKind: OrgChatEntityKind;
    orgId: string;
    orgName: string;
    quantity: number;
    durationDays: AccessCodeDurationDays;
    note?: string;
  }) => Promise<string[]>;
  onSubmitOrgCodeRequest?: (payload: {
    orgKind: OrgChatEntityKind;
    orgId: string;
    orgName: string;
    quantity: number;
    durationDays: AccessCodeDurationDays;
    note?: string;
  }) => Promise<void>;
}

const DURATION_OPTIONS: { days: AccessCodeDurationDays; label: string }[] = [
  { days: 30, label: '30 dana' },
  { days: 60, label: '60 dana' },
  { days: 180, label: '6 meseci' },
  { days: 365, label: '1 godina' },
];

export const OrgPremiumCodesPanel: React.FC<OrgPremiumCodesPanelProps> = ({
  orgKind,
  orgId,
  orgName,
  orgAccessCodes,
  orgJoinCode,
  onGenerateOrResetOrgJoinCode,
  onSelfGenerateOrgCodes,
  onSubmitOrgCodeRequest,
}) => {
  const [quantity, setQuantity] = useState<number>(5);
  const [durationDays, setDurationDays] = useState<AccessCodeDurationDays>(30);
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [resettingJoinCode, setResettingJoinCode] = useState(false);
  const [justGenerated, setJustGenerated] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleResetJoinCode = async () => {
    if (!onGenerateOrResetOrgJoinCode) return;
    setResettingJoinCode(true);
    setError(null);
    try {
      const nextCode = await onGenerateOrResetOrgJoinCode({
        orgKind,
        orgId,
        orgName,
        previousCode: orgJoinCode?.code,
      });
      setFeedback(`Jedinstveni kod organizacije je ažuriran: ${nextCode}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Greška pri generisanju koda organizacije.');
    } finally {
      setResettingJoinCode(false);
    }
  };

  const myCodes = useMemo(
    () => orgAccessCodes.filter((c) => c.orgId === orgId && c.orgKind === orgKind),
    [orgAccessCodes, orgId, orgKind]
  );

  const usedCount = useMemo(() => myCodes.filter((c) => c.status === 'used').length, [myCodes]);
  const activeCount = useMemo(() => myCodes.filter((c) => c.status === 'active').length, [myCodes]);

  const handleCopy = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(key);
      window.setTimeout(() => setCopiedId((cur) => (cur === key ? null : cur)), 1800);
    } catch {
      // ignore
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setFeedback(null);
    setSubmitting(true);
    try {
      const qty = Math.max(1, Math.min(50, Math.floor(quantity || 1)));
      if (onSelfGenerateOrgCodes) {
        const codes = await onSelfGenerateOrgCodes({
          orgKind,
          orgId,
          orgName,
          quantity: qty,
          durationDays,
          note: note.trim() || undefined,
        });
        setJustGenerated(codes);
        setNote('');
        setFeedback(
          `Odmah je generisano ${codes.length} pojedinačnih kodova za članove (bez čekanja odobrenja). Svaki kod otključava 1 nalog i automatski se prati u evidenciji.`
        );
      } else if (onSubmitOrgCodeRequest) {
        await onSubmitOrgCodeRequest({
          orgKind,
          orgId,
          orgName,
          quantity: qty,
          durationDays,
          note: note.trim() || undefined,
        });
        setNote('');
        setFeedback(`Zahtev za ${qty} kodova je poslat.`);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Greška pri generisanju kodova.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="rounded-2xl border border-amber-500/30 bg-slate-900/80 p-4 space-y-4">
      {/* Self-service unique Member Join Code */}
      {onGenerateOrResetOrgJoinCode && (
        <div className="rounded-xl border border-emerald-500/35 bg-emerald-950/30 p-3.5 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h4 className="text-xs font-extrabold text-emerald-200 flex items-center gap-1.5">
                <Users className="w-4 h-4 text-emerald-400" />
                Jedinstveni pristupni kod organizacije (za članove)
              </h4>
              <p className="text-[11px] text-slate-300 mt-0.5">
                Podeli ovaj kod svojim članovima — kada ga unesu na svom profilu („Unesi kod organizacije“), automatski se povezuju sa {orgName}. Po potrebi možeš resetovati kod.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {orgJoinCode?.code ? (
              <>
                <div className="flex-1 min-w-[180px] rounded-xl border border-emerald-400/40 bg-slate-950 px-3.5 py-2.5 font-mono text-sm font-black tracking-widest text-emerald-300">
                  {orgJoinCode.code}
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy(orgJoinCode.code, 'org_join_code')}
                  className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs cursor-pointer"
                >
                  {copiedId === 'org_join_code' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedId === 'org_join_code' ? 'Kopirano!' : 'Kopiraj kod'}
                </button>
                <button
                  type="button"
                  disabled={resettingJoinCode}
                  onClick={handleResetJoinCode}
                  className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl border border-amber-400/40 bg-amber-500/15 hover:bg-amber-500/25 text-amber-200 font-bold text-xs disabled:opacity-50 cursor-pointer"
                >
                  {resettingJoinCode ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5" />}
                  Resetuj kod
                </button>
              </>
            ) : (
              <button
                type="button"
                disabled={resettingJoinCode}
                onClick={handleResetJoinCode}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs disabled:opacity-50 cursor-pointer"
              >
                {resettingJoinCode ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <KeyRound className="w-3.5 h-3.5" />}
                Generiši pristupni kod organizacije
              </button>
            )}
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h4 className="text-sm font-extrabold text-white flex items-center gap-2">
            <Crown className="w-4 h-4 text-amber-400" />
            Generiši pristupne kodove za svoje članove
          </h4>
          <p className="text-[11px] text-slate-400 mt-0.5">
            Kao registrovana organizacija možeš samostalno i odmah da generišeš kodove za članove (1 kod = 1 nalog). Administrator ima uvid u broj izdatih i iskorišćenih kodova.
          </p>
        </div>
        <div className="flex items-center gap-2 text-[11px] font-bold">
          <span className="px-2.5 py-1 rounded-lg bg-slate-800 border border-slate-700 text-slate-200">
            Ukupno: {myCodes.length}
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-300">
            Slobodni: {activeCount}
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-sky-500/15 border border-sky-500/30 text-sky-300">
            Iskorišćeno: {usedCount}
          </span>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end">
        <div className="sm:col-span-3">
          <label className="block text-[11px] font-bold text-slate-300 mb-1">Broj kodova (1–50)</label>
          <input
            type="number"
            min={1}
            max={50}
            value={quantity}
            onChange={(e) => setQuantity(Number(e.target.value))}
            className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-xs text-white"
          />
        </div>
        <div className="sm:col-span-3">
          <label className="block text-[11px] font-bold text-slate-300 mb-1">Trajanje</label>
          <select
            value={durationDays}
            onChange={(e) => setDurationDays(Number(e.target.value) as AccessCodeDurationDays)}
            className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-xs text-white"
          >
            {DURATION_OPTIONS.map((d) => (
              <option key={d.days} value={d.days}>
                {d.label}
              </option>
            ))}
          </select>
        </div>
        <div className="sm:col-span-3">
          <label className="block text-[11px] font-bold text-slate-300 mb-1">Oznaka / grupa (opc.)</label>
          <input
            type="text"
            maxLength={120}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="npr. Članovi sezona 2026"
            className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-xs text-white placeholder:text-slate-500"
          />
        </div>
        <div className="sm:col-span-3">
          <button
            type="submit"
            disabled={submitting}
            className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs disabled:opacity-50 cursor-pointer"
          >
            {submitting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
            Generiši kod
          </button>
        </div>
      </form>

      {feedback && (
        <div className="rounded-xl bg-emerald-500/15 border border-emerald-500/40 px-3 py-2 text-xs text-emerald-200">
          {feedback}
        </div>
      )}
      {error && (
        <div className="rounded-xl bg-rose-500/15 border border-rose-500/40 px-3 py-2 text-xs text-rose-200">
          {error}
        </div>
      )}

      {justGenerated.length > 0 && (
        <div className="rounded-xl border border-emerald-400/40 bg-emerald-950/40 p-3 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-extrabold text-emerald-200">
              Upravo generisani kodovi ({justGenerated.length}):
            </span>
            <button
              type="button"
              onClick={() => handleCopy(justGenerated.join('\n'), 'just_all')}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-[11px] font-bold text-emerald-100 cursor-pointer"
            >
              {copiedId === 'just_all' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
              {copiedId === 'just_all' ? 'Kopirano!' : 'Kopiraj sve'}
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-36 overflow-y-auto">
            {justGenerated.map((code) => (
              <div
                key={code}
                className="flex items-center justify-between gap-2 rounded-lg bg-slate-950/80 border border-emerald-500/30 px-2.5 py-1.5 font-mono text-xs text-emerald-200"
              >
                <span>{code}</span>
                <button
                  type="button"
                  onClick={() => handleCopy(code, `just_${code}`)}
                  className="text-slate-300 hover:text-white cursor-pointer"
                >
                  {copiedId === `just_${code}` ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {myCodes.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <KeyRound className="w-3.5 h-3.5 text-amber-400" />
              Svi vaši generisani kodovi ({activeCount} slobodno · {usedCount} iskorišćeno)
            </span>
            {activeCount > 0 && (
              <button
                type="button"
                onClick={() =>
                  handleCopy(
                    myCodes
                      .filter((c) => c.status === 'active')
                      .map((c) => c.code)
                      .join('\n'),
                    'copy_all_active'
                  )
                }
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-[11px] font-bold text-slate-200 cursor-pointer"
              >
                {copiedId === 'copy_all_active' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                {copiedId === 'copy_all_active' ? 'Kopirano!' : 'Kopiraj slobodne'}
              </button>
            )}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-56 overflow-y-auto pr-1">
            {myCodes.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-2 rounded-lg bg-slate-950/80 border border-slate-800 px-3 py-2"
              >
                <div className="min-w-0">
                  <div className="font-mono text-xs font-extrabold text-white">{item.code}</div>
                  <div className="text-[10px] text-slate-400 truncate">
                    {item.durationDays} dana ·{' '}
                    {item.status === 'active'
                      ? 'Slobodan'
                      : item.status === 'used'
                      ? `Iskorišćen (${item.usedByEmail || 'član'})`
                      : 'Poništen'}
                  </div>
                </div>
                {item.status === 'active' ? (
                  <button
                    type="button"
                    onClick={() => handleCopy(item.code, item.id)}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 text-[10px] font-bold shrink-0 cursor-pointer"
                  >
                    {copiedId === item.id ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                    {copiedId === item.id ? 'OK' : 'Kopiraj'}
                  </button>
                ) : (
                  <span
                    className={`px-2 py-0.5 rounded-md text-[10px] font-bold shrink-0 ${
                      item.status === 'used' ? 'bg-sky-500/15 text-sky-300' : 'bg-rose-500/15 text-rose-300'
                    }`}
                  >
                    {item.status === 'used' ? 'Iskorišćen' : 'Poništen'}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
