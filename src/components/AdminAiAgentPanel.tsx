import React, { useEffect, useRef, useState } from 'react';
import {
  Bot,
  Check,
  CheckCircle2,
  Copy,
  Crown,
  History,
  Loader2,
  PauseCircle,
  PlayCircle,
  Save,
  Send,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Trash2,
  Users,
  XCircle,
  Zap,
} from 'lucide-react';
import { AiAgentAuditLogEntry, AppSiteSettings, LanguageCode } from '../types/fishing';

export type AdminAiActionType =
  | 'set_member_tier'
  | 'approve_member'
  | 'ban_member'
  | 'unban_member'
  | 'delete_member'
  | 'approve_classified'
  | 'reject_classified'
  | 'approve_association'
  | 'reject_association'
  | 'approve_competition'
  | 'reject_competition'
  | 'set_maintenance_banner'
  | 'set_app_tier_mode'
  | 'set_auto_signup_prompt'
  | 'save_standing_orders';

export interface AdminAiProposedAction {
  type: AdminAiActionType;
  targetId: string;
  targetLabel: string;
  value: string;
  reason: string;
  status?: 'pending' | 'executed' | 'rejected' | 'failed';
  resultNote?: string;
}

interface AdminAgentMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  ts: string;
  actions?: AdminAiProposedAction[];
}

interface AdminAiAgentPanelProps {
  lang: LanguageCode;
  siteContext: string;
  memberDirectory?: string;
  pendingQueue?: string;
  appSettings: AppSiteSettings;
  auditLogs?: AiAgentAuditLogEntry[];
  onGetAuthToken: () => Promise<string | null>;
  onSaveAgentConfig?: (patch: Partial<AppSiteSettings>) => Promise<void>;
  onExecuteAgentAction?: (
    action: AdminAiProposedAction,
    mode: 'confirm' | 'auto'
  ) => Promise<{ ok: boolean; message: string }>;
  onRejectAgentAction?: (action: AdminAiProposedAction) => Promise<void>;
}

const QUICK_ADMIN_PROMPTS_SR = [
  'Sažmi trenutno stanje sajta i predloži 3 najvažnija sledeća koraka.',
  'Proveri sve što čeka odobrenje (oglasi, udruženja, takmičenja, nalozi) i predloži šta da odobrimo.',
  'Primer komande: Prebaci korisnika [unesi email ili ime] u trajni VIP.',
  'Napiši toplo obaveštenje za sve ribolovce za gornji baner na sajtu.',
];

const QUICK_ADMIN_PROMPTS_EN = [
  'Summarize current site status and suggest the top 3 operational priorities.',
  'Review pending queues (ads, associations, competitions, accounts) and propose actions.',
  'Command example: Upgrade user [enter email or name] to permanent VIP.',
  'Draft a warm announcement banner for anglers on the site.',
];

function formatActionLabelSr(a: AdminAiProposedAction): string {
  switch (a.type) {
    case 'set_member_tier':
      if (a.value === 'vip') return `Dodeli Trajni VIP → ${a.targetLabel}`;
      if (a.value === 'premium_1y') return `Dodeli Premium (+1 god) → ${a.targetLabel}`;
      return `Vrati na Osnovni status → ${a.targetLabel}`;
    case 'approve_member':
      return `Odobri nalog → ${a.targetLabel}`;
    case 'ban_member':
      return `Zabrani pristup → ${a.targetLabel}`;
    case 'unban_member':
      return `Ukloni zabranu → ${a.targetLabel}`;
    case 'delete_member':
      return `Trajno obriši člana → ${a.targetLabel}`;
    case 'approve_classified':
      return `Odobri mali oglas → ${a.targetLabel}`;
    case 'reject_classified':
      return `Odbij mali oglas → ${a.targetLabel}`;
    case 'approve_association':
      return `Odobri udruženje → ${a.targetLabel}`;
    case 'reject_association':
      return `Odbij udruženje → ${a.targetLabel}`;
    case 'approve_competition':
      return `Odobri takmičenje → ${a.targetLabel}`;
    case 'reject_competition':
      return `Odbij takmičenje → ${a.targetLabel}`;
    case 'set_maintenance_banner':
      return a.value ? `Postavi baner obaveštenja: „${a.value}“` : 'Ukloni baner obaveštenja';
    case 'set_app_tier_mode':
      return `Promeni režim sajta → ${a.value === 'premium' ? 'PREMIUM v1.0' : 'DEMO (Besplatno)'}`;
    case 'set_auto_signup_prompt':
      return `Iskakanje „Napravi nalog“ pri ulazu → ${a.value === 'true' ? 'UKLJUČENO' : 'ISKLJUČENO'}`;
    case 'save_standing_orders':
      return 'Sačuvaj nove trajne naredbe AI Agenta';
    default:
      return `${a.type}: ${a.targetLabel || a.value}`;
  }
}

export const AdminAiAgentPanel: React.FC<AdminAiAgentPanelProps> = ({
  lang,
  siteContext,
  memberDirectory = '',
  pendingQueue = '',
  appSettings,
  auditLogs = [],
  onGetAuthToken,
  onSaveAgentConfig,
  onExecuteAgentAction,
  onRejectAgentAction,
}) => {
  const isSr = lang === 'sr';
  const [messages, setMessages] = useState<AdminAgentMessage[]>([]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [savingConfig, setSavingConfig] = useState(false);
  const [configSavedNotice, setConfigSavedNotice] = useState<string | null>(null);
  const [executingKey, setExecutingKey] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [standingOrdersDraft, setStandingOrdersDraft] = useState(
    appSettings.aiAgentStandingOrders || ''
  );
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setStandingOrdersDraft(appSettings.aiAgentStandingOrders || '');
  }, [appSettings.aiAgentStandingOrders]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, busy]);

  const [lastFailedPrompt, setLastFailedPrompt] = useState<string | null>(null);

  const agentEnabled = Boolean(appSettings.aiAgentEnabled);
  const agentMode: 'confirm' | 'auto' = appSettings.aiAgentMode === 'auto' ? 'auto' : 'confirm';
  const permMembers = Boolean(appSettings.aiAgentPermMembers);
  const permModeration = Boolean(appSettings.aiAgentPermModeration);
  const permSettings = Boolean(appSettings.aiAgentPermSettings);

  const updateConfig = async (patch: Partial<AppSiteSettings>, notice?: string) => {
    if (!onSaveAgentConfig) return;
    setSavingConfig(true);
    setError(null);
    try {
      await onSaveAgentConfig(patch);
      if (notice) {
        setConfigSavedNotice(notice);
        window.setTimeout(() => setConfigSavedNotice(null), 2600);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Greška pri čuvanju ovlašćenja.');
    } finally {
      setSavingConfig(false);
    }
  };

  const runActionOnMessage = async (msgId: string, actionIdx: number, mode: 'confirm' | 'auto') => {
    if (!onExecuteAgentAction) return;
    const msg = messages.find((m) => m.id === msgId);
    const act = msg?.actions?.[actionIdx];
    if (!act || act.status === 'executed') return;

    const key = `${msgId}_${actionIdx}`;
    setExecutingKey(key);
    try {
      const res = await onExecuteAgentAction(act, mode);
      setMessages((prev) =>
        prev.map((m) => {
          if (m.id !== msgId || !m.actions) return m;
          return {
            ...m,
            actions: m.actions.map((item, idx) =>
              idx === actionIdx
                ? {
                    ...item,
                    status: res.ok ? 'executed' : 'failed',
                    resultNote: res.message,
                  }
                : item
            ),
          };
        })
      );
    } catch (err) {
      setMessages((prev) =>
        prev.map((m) => {
          if (m.id !== msgId || !m.actions) return m;
          return {
            ...m,
            actions: m.actions.map((item, idx) =>
              idx === actionIdx
                ? {
                    ...item,
                    status: 'failed',
                    resultNote: err instanceof Error ? err.message : 'Greška pri izvršavanju.',
                  }
                : item
            ),
          };
        })
      );
    } finally {
      setExecutingKey(null);
    }
  };

  const rejectActionOnMessage = async (msgId: string, actionIdx: number) => {
    const msg = messages.find((m) => m.id === msgId);
    const act = msg?.actions?.[actionIdx];
    if (!act) return;
    if (onRejectAgentAction) {
      await onRejectAgentAction(act).catch(() => {});
    }
    setMessages((prev) =>
      prev.map((m) => {
        if (m.id !== msgId || !m.actions) return m;
        return {
          ...m,
          actions: m.actions.map((item, idx) =>
            idx === actionIdx
              ? { ...item, status: 'rejected', resultNote: 'Otkazano od strane Admina.' }
              : item
          ),
        };
      })
    );
  };

  const sendPrompt = async (promptText: string, isRetry = false) => {
    const clean = promptText.trim();
    if (!clean || busy) return;
    setError(null);
    setLastFailedPrompt(null);

    const priorHistory = isRetry ? messages.slice(0, -1) : messages;
    if (!isRetry) {
      const userMsg: AdminAgentMessage = {
        id: `u_${Date.now()}`,
        role: 'user',
        text: clean,
        ts: new Date().toLocaleTimeString(isSr ? 'sr-Latn-RS' : 'en-GB', {
          hour: '2-digit',
          minute: '2-digit',
        }),
      };
      setMessages([...messages, userMsg]);
      setInput('');
    }
    setBusy(true);

    try {
      const token = await onGetAuthToken();
      if (!token) {
        throw new Error(
          isSr ? 'Nedostaje aktivna admin prijava.' : 'Missing active admin session.'
        );
      }
      const res = await fetch('/api/ai/admin-agent', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          lang,
          question: clean,
          siteContext,
          memberDirectory,
          pendingQueue,
          standingOrders: appSettings.aiAgentStandingOrders || '',
          permissions: {
            enabled: agentEnabled,
            mode: agentMode,
            members: permMembers,
            moderation: permModeration,
            settings: permSettings,
          },
          history: priorHistory.slice(-16).map((m) => ({ role: m.role, text: m.text })),
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        answer?: string;
        actions?: AdminAiProposedAction[];
        error?: string;
      };
      if (!res.ok || !data.answer) {
        throw new Error(
          data.error ||
            (isSr ? 'Admin AI Agent trenutno nije dostupan.' : 'Admin AI Agent unavailable.')
        );
      }

      const incomingActions: AdminAiProposedAction[] = Array.isArray(data.actions)
        ? data.actions.map((a) => ({ ...a, status: 'pending' as const }))
        : [];

      // In AUTO mode with enabled authority, execute immediately and stamp results
      const resolvedActions: AdminAiProposedAction[] = [];
      if (agentEnabled && agentMode === 'auto' && onExecuteAgentAction && incomingActions.length > 0) {
        for (const act of incomingActions) {
          try {
            const execRes = await onExecuteAgentAction(act, 'auto');
            resolvedActions.push({
              ...act,
              status: execRes.ok ? 'executed' : 'failed',
              resultNote: execRes.message,
            });
          } catch (err) {
            resolvedActions.push({
              ...act,
              status: 'failed',
              resultNote: err instanceof Error ? err.message : 'Greška pri izvršavanju.',
            });
          }
        }
      } else {
        resolvedActions.push(...incomingActions);
      }

      const agentMsg: AdminAgentMessage = {
        id: `a_${Date.now()}`,
        role: 'model',
        text: data.answer,
        ts: new Date().toLocaleTimeString(isSr ? 'sr-Latn-RS' : 'en-GB', {
          hour: '2-digit',
          minute: '2-digit',
        }),
        actions: resolvedActions.length > 0 ? resolvedActions : undefined,
      };
      setMessages((prev) => [...prev, agentMsg]);
    } catch (err) {
      setLastFailedPrompt(clean);
      setError(err instanceof Error ? err.message : 'Greška pri upitu.');
    } finally {
      setBusy(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendPrompt(input);
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      setCopiedId(null);
    }
  };

  const quickPrompts = isSr ? QUICK_ADMIN_PROMPTS_SR : QUICK_ADMIN_PROMPTS_EN;

  return (
    <div className="space-y-4">
      {/* Header + Master Pause / Activate Switch */}
      <div className="flex flex-wrap items-start justify-between gap-3 rounded-2xl border border-[#134E3A]/25 bg-[#F7F8F5] p-4">
        <div className="flex items-start gap-2.5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#134E3A] text-white">
            <Bot className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h3 className="font-display text-sm font-bold text-[#141E19] flex flex-wrap items-center gap-2">
              <span>{isSr ? 'Admin AI Agent · Ovlašćenja za ceo sajt' : 'Admin AI Agent · Site Authority'}</span>
              <span
                className={`rounded-md px-2 py-0.5 text-[10px] font-extrabold uppercase ${
                  agentEnabled
                    ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                    : 'bg-amber-100 text-amber-900 border border-amber-300'
                }`}
              >
                {agentEnabled
                  ? agentMode === 'auto'
                    ? 'AKTIVAN · AUTOMATSKI'
                    : 'AKTIVAN · SA POTVRDOM'
                  : 'PAUZIRAN (SAMO SAVETNIK)'}
              </span>
            </h3>
            <p className="mt-0.5 text-xs text-[#47554E] leading-relaxed">
              {isSr
                ? 'Uključi ovlašćenja koja želiš: dodela VIP/Premium statusa po imenu ili emailu (bez kodova), moderacija oglasa/udruženja/takmičenja i podešavanja sajta. Glavni Admin nalog je trajno zaštićen.'
                : 'Control site-wide permissions: VIP/Premium grants by name or email, moderation, and site settings. Primary Admin is permanently protected.'}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {onSaveAgentConfig && (
            <button
              type="button"
              disabled={savingConfig}
              onClick={() =>
                void updateConfig(
                  agentEnabled
                    ? { aiAgentEnabled: false }
                    : {
                        aiAgentEnabled: true,
                        aiAgentPermMembers:
                          appSettings.aiAgentPermMembers ?? true,
                        aiAgentPermModeration:
                          appSettings.aiAgentPermModeration ?? true,
                        aiAgentPermSettings:
                          appSettings.aiAgentPermSettings ?? true,
                      },
                  agentEnabled
                    ? 'Sva ovlašćenja AI Agenta su pauzirana.'
                    : 'Ovlašćenja AI Agenta su aktivirana!'
                )
              }
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3.5 text-xs font-extrabold transition-colors disabled:opacity-60 ${
                agentEnabled
                  ? 'bg-rose-600 text-white hover:bg-rose-700'
                  : 'bg-[#134E3A] text-white hover:bg-[#0F3F2F]'
              }`}
            >
              {agentEnabled ? (
                <>
                  <PauseCircle className="h-4 w-4" aria-hidden="true" />
                  Pauziraj sva ovlašćenja
                </>
              ) : (
                <>
                  <PlayCircle className="h-4 w-4" aria-hidden="true" />
                  Aktiviraj ovlašćenja
                </>
              )}
            </button>
          )}
          {messages.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setMessages([]);
                setError(null);
              }}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#DDE3DA] bg-white px-3 text-xs font-semibold text-[#47554E] hover:bg-[#EEF2EC]"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              {isSr ? 'Novi razgovor' : 'New chat'}
            </button>
          )}
        </div>
      </div>

      {/* Permission Switches + Execution Mode + Standing Orders */}
      {onSaveAgentConfig && (
        <div className="rounded-2xl border border-[#DDE3DA] bg-white p-4 space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-extrabold uppercase tracking-wider text-[#134E3A] flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              Prekidači ovlašćenja i režim rada
            </span>
            {configSavedNotice && (
              <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-[11px] font-bold text-emerald-800">
                <CheckCircle2 className="h-3.5 w-3.5" />
                {configSavedNotice}
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <button
              type="button"
              disabled={savingConfig}
              onClick={() =>
                void updateConfig(
                  { aiAgentPermMembers: !permMembers, aiAgentEnabled: !permMembers ? true : agentEnabled },
                  !permMembers ? 'Ovlašćenje za Članove & VIP uključeno.' : 'Ovlašćenje za Članove & VIP isključeno.'
                )
              }
              className={`flex items-start gap-2.5 rounded-xl border p-3 text-left transition-colors ${
                permMembers && agentEnabled
                  ? 'border-[#134E3A] bg-[#ECFDF5]'
                  : 'border-[#DDE3DA] bg-[#F7F8F5] opacity-80'
              }`}
            >
              <Crown className={`mt-0.5 h-4 w-4 shrink-0 ${permMembers && agentEnabled ? 'text-[#D97706]' : 'text-slate-400'}`} />
              <div className="min-w-0">
                <div className="flex items-center justify-between gap-1 text-xs font-bold text-[#141E19]">
                  <span>Članovi & VIP/Premium</span>
                  <span className={`text-[10px] font-extrabold ${permMembers && agentEnabled ? 'text-emerald-700' : 'text-slate-500'}`}>
                    {permMembers && agentEnabled ? 'UKLJ' : 'ISKLJ'}
                  </span>
                </div>
                <p className="mt-0.5 text-[11px] text-[#5C6B63]">
                  Prebacivanje u VIP / Premium po imenu ili emailu, zabrana, odobrenje, brisanje.
                </p>
              </div>
            </button>

            <button
              type="button"
              disabled={savingConfig}
              onClick={() =>
                void updateConfig(
                  { aiAgentPermModeration: !permModeration, aiAgentEnabled: !permModeration ? true : agentEnabled },
                  !permModeration ? 'Ovlašćenje za Moderaciju uključeno.' : 'Ovlašćenje za Moderaciju isključeno.'
                )
              }
              className={`flex items-start gap-2.5 rounded-xl border p-3 text-left transition-colors ${
                permModeration && agentEnabled
                  ? 'border-[#134E3A] bg-[#ECFDF5]'
                  : 'border-[#DDE3DA] bg-[#F7F8F5] opacity-80'
              }`}
            >
              <Users className={`mt-0.5 h-4 w-4 shrink-0 ${permModeration && agentEnabled ? 'text-[#134E3A]' : 'text-slate-400'}`} />
              <div className="min-w-0">
                <div className="flex items-center justify-between gap-1 text-xs font-bold text-[#141E19]">
                  <span>Moderacija sadržaja</span>
                  <span className={`text-[10px] font-extrabold ${permModeration && agentEnabled ? 'text-emerald-700' : 'text-slate-500'}`}>
                    {permModeration && agentEnabled ? 'UKLJ' : 'ISKLJ'}
                  </span>
                </div>
                <p className="mt-0.5 text-[11px] text-[#5C6B63]">
                  Odobravanje i odbijanje malih oglasa, udruženja i takmičenja.
                </p>
              </div>
            </button>

            <button
              type="button"
              disabled={savingConfig}
              onClick={() =>
                void updateConfig(
                  { aiAgentPermSettings: !permSettings, aiAgentEnabled: !permSettings ? true : agentEnabled },
                  !permSettings ? 'Ovlašćenje za Podešavanja sajta uključeno.' : 'Ovlašćenje za Podešavanja sajta isključeno.'
                )
              }
              className={`flex items-start gap-2.5 rounded-xl border p-3 text-left transition-colors ${
                permSettings && agentEnabled
                  ? 'border-[#134E3A] bg-[#ECFDF5]'
                  : 'border-[#DDE3DA] bg-[#F7F8F5] opacity-80'
              }`}
            >
              <Settings className={`mt-0.5 h-4 w-4 shrink-0 ${permSettings && agentEnabled ? 'text-[#134E3A]' : 'text-slate-400'}`} />
              <div className="min-w-0">
                <div className="flex items-center justify-between gap-1 text-xs font-bold text-[#141E19]">
                  <span>Podešavanja sajta</span>
                  <span className={`text-[10px] font-extrabold ${permSettings && agentEnabled ? 'text-emerald-700' : 'text-slate-500'}`}>
                    {permSettings && agentEnabled ? 'UKLJ' : 'ISKLJ'}
                  </span>
                </div>
                <p className="mt-0.5 text-[11px] text-[#5C6B63]">
                  Baner obaveštenja, DEMO ↔ Premium režim, prozor registracije i trajne naredbe.
                </p>
              </div>
            </button>
          </div>

          {/* Execution Mode Selector */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 py-2">
            <span className="text-xs font-bold text-[#141E19]">Način izvršavanja komandi:</span>
            <div className="inline-flex items-center gap-1.5">
              <button
                type="button"
                disabled={savingConfig}
                onClick={() =>
                  void updateConfig(
                    { aiAgentMode: 'confirm' },
                    'Režim: AI uvek traži tvoju potvrdu jednim klikom.'
                  )
                }
                className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                  agentMode === 'confirm'
                    ? 'bg-[#134E3A] text-white'
                    : 'bg-white border border-[#DDE3DA] text-[#47554E] hover:bg-[#EEF2EC]'
                }`}
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                Traži potvrdu
              </button>
              <button
                type="button"
                disabled={savingConfig}
                onClick={() =>
                  void updateConfig(
                    { aiAgentMode: 'auto' },
                    'Režim: AI izvršava dozvoljene komande automatski odmah!'
                  )
                }
                className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                  agentMode === 'auto'
                    ? 'bg-[#D97706] text-white'
                    : 'bg-white border border-[#DDE3DA] text-[#47554E] hover:bg-[#EEF2EC]'
                }`}
              >
                <Zap className="h-3.5 w-3.5" />
                Izvršavaj automatski
              </button>
            </div>
          </div>

          {/* Standing Orders */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-[#141E19]">
              Trajne naredbe (važe dok ih ne promeniš ili obrišeš):
            </label>
            <div className="flex flex-col sm:flex-row gap-2">
              <textarea
                rows={2}
                maxLength={2000}
                value={standingOrdersDraft}
                onChange={(e) => setStandingOrdersDraft(e.target.value)}
                placeholder="npr. Odobravaj uredne male oglase bez eksternih linkova i psovki. Prijateljima koje pomenem po imenu dodeli Trajni VIP."
                className="flex-1 resize-none rounded-xl border border-[#DDE3DA] bg-[#FAFBFA] px-3 py-2 text-xs text-[#141E19] focus:border-[#134E3A] focus:outline-none"
              />
              <button
                type="button"
                disabled={savingConfig}
                onClick={() =>
                  void updateConfig(
                    { aiAgentStandingOrders: standingOrdersDraft.trim().slice(0, 2000) },
                    'Trajne naredbe su sačuvane i aktivne!'
                  )
                }
                className="inline-flex min-h-[40px] shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#134E3A] px-3.5 text-xs font-bold text-white hover:bg-[#0F3F2F] disabled:opacity-60"
              >
                <Save className="h-3.5 w-3.5" />
                Sačuvaj naredbe
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Live Snapshot Preview & Audit Log */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
        <details className="rounded-xl border border-[#DDE3DA] bg-white px-3.5 py-2.5 text-xs text-[#47554E]">
          <summary className="cursor-pointer font-semibold text-[#134E3A]">
            {isSr ? 'Živi podaci sajta koje Agent vidi (klikni)' : 'Live site context passed to Agent'}
          </summary>
          <pre className="mt-2 max-h-40 overflow-y-auto whitespace-pre-wrap font-mono text-[11px] text-[#36443D] leading-relaxed">
            {siteContext}
          </pre>
        </details>

        <details className="rounded-xl border border-[#DDE3DA] bg-white px-3.5 py-2.5 text-xs text-[#47554E]">
          <summary className="cursor-pointer font-semibold text-[#134E3A] flex items-center gap-1.5">
            <History className="h-3.5 w-3.5 inline" />
            Dnevnik rada AI Agenta ({auditLogs.length})
          </summary>
          {auditLogs.length === 0 ? (
            <p className="mt-2 text-[11px] text-[#5C6B63]">Još nema zabeleženih akcija AI Agenta.</p>
          ) : (
            <div className="mt-2 max-h-40 overflow-y-auto space-y-1.5">
              {auditLogs.map((log) => (
                <div
                  key={log.id}
                  className="rounded-lg border border-[#EEF2EC] bg-[#F7F8F5] px-2.5 py-1.5 text-[11px]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`font-bold ${
                        log.status === 'executed'
                          ? 'text-emerald-700'
                          : log.status === 'failed'
                            ? 'text-rose-700'
                            : 'text-slate-600'
                      }`}
                    >
                      {log.status === 'executed'
                        ? 'IZVRŠENO'
                        : log.status === 'failed'
                          ? 'GREŠKA'
                          : 'OTKAZANO'}{' '}
                      ({log.mode === 'auto' ? 'AUTO' : 'POTVRDA'})
                    </span>
                    <span className="text-[10px] text-[#5C6B63]">
                      {log.createdAtIso
                        ? new Date(log.createdAtIso).toLocaleString('sr-RS')
                        : ''}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[#141E19]">{log.summary}</p>
                </div>
              ))}
            </div>
          )}
        </details>
      </div>

      {/* Quick Prompts when empty */}
      {messages.length === 0 && (
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {quickPrompts.map((qp, idx) => (
            <button
              key={idx}
              type="button"
              disabled={busy}
              onClick={() => {
                if (qp.includes('[')) {
                  setInput(qp.replace(/^Primer komande:\s*/i, '').replace(/^Command example:\s*/i, ''));
                } else {
                  void sendPrompt(qp);
                }
              }}
              className="flex items-start gap-2 rounded-xl border border-[#DDE3DA] bg-white p-3 text-left text-xs font-medium text-[#141E19] transition-colors hover:border-[#134E3A]/45 hover:bg-[#F7F8F5]"
            >
              <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#D97706]" aria-hidden="true" />
              <span>{qp}</span>
            </button>
          ))}
        </div>
      )}

      {/* Conversation Transcript */}
      <div
        ref={scrollRef}
        className="max-h-[420px] min-h-[220px] overflow-y-auto rounded-2xl border border-[#DDE3DA] bg-[#FAFBFA] p-4 space-y-3"
      >
        {messages.length === 0 ? (
          <p className="py-10 text-center text-xs text-[#5C6B63]">
            {isSr
              ? 'Napiši komandu (npr. „Prebaci marko@gmail.com u trajni VIP“ ili „Postavi baner: Večeras održavanje“) ili postavi bilo koje pitanje.'
              : 'Type a command (e.g. "Upgrade marko@gmail.com to permanent VIP") or ask any question.'}
          </p>
        ) : (
          messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[92%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-[#134E3A] text-white'
                    : 'border border-[#DDE3DA] bg-white text-[#141E19]'
                }`}
              >
                <div className="whitespace-pre-wrap">{msg.text}</div>

                {/* Proposed or Executed Site Actions */}
                {msg.actions && msg.actions.length > 0 && (
                  <div className="mt-3 space-y-2 border-t border-[#EEF2EC] pt-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#134E3A] flex items-center gap-1">
                        <ShieldAlert className="h-3.5 w-3.5 text-[#D97706]" />
                        Komande AI Agenta ({msg.actions.length})
                      </span>
                      {msg.actions.some((a) => a.status === 'pending') && onExecuteAgentAction && (
                        <button
                          type="button"
                          disabled={executingKey !== null}
                          onClick={async () => {
                            for (let i = 0; i < (msg.actions?.length || 0); i += 1) {
                              if (msg.actions?.[i]?.status === 'pending') {
                                await runActionOnMessage(msg.id, i, 'confirm');
                              }
                            }
                          }}
                          className="rounded-lg bg-[#134E3A] px-2.5 py-1 text-[11px] font-extrabold text-white hover:bg-[#0F3F2F] disabled:opacity-50"
                        >
                          Potvrdi sve
                        </button>
                      )}
                    </div>
                    {msg.actions.map((act, idx) => {
                      const key = `${msg.id}_${idx}`;
                      return (
                        <div
                          key={key}
                          className={`rounded-xl border p-2.5 space-y-1.5 ${
                            act.status === 'executed'
                              ? 'border-emerald-300 bg-emerald-50/70'
                              : act.status === 'failed'
                                ? 'border-rose-300 bg-rose-50/70'
                                : act.status === 'rejected'
                                  ? 'border-slate-200 bg-slate-50 opacity-70'
                                  : 'border-amber-300 bg-amber-50/70'
                          }`}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-bold text-[#141E19]">
                              {formatActionLabelSr(act)}
                            </span>
                            {act.status === 'executed' ? (
                              <span className="inline-flex items-center gap-1 rounded-md bg-emerald-600 px-2 py-0.5 text-[10px] font-extrabold text-white">
                                <CheckCircle2 className="h-3 w-3" />
                                Izvršeno
                              </span>
                            ) : act.status === 'failed' ? (
                              <span className="inline-flex items-center gap-1 rounded-md bg-rose-600 px-2 py-0.5 text-[10px] font-extrabold text-white">
                                <XCircle className="h-3 w-3" />
                                Greška
                              </span>
                            ) : act.status === 'rejected' ? (
                              <span className="rounded-md bg-slate-500 px-2 py-0.5 text-[10px] font-extrabold text-white">
                                Otkazano
                              </span>
                            ) : (
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  type="button"
                                  disabled={executingKey === key}
                                  onClick={() => void runActionOnMessage(msg.id, idx, 'confirm')}
                                  className="inline-flex items-center gap-1 rounded-lg bg-[#134E3A] px-2.5 py-1 text-[11px] font-extrabold text-white hover:bg-[#0F3F2F] disabled:opacity-50"
                                >
                                  {executingKey === key ? (
                                    <Loader2 className="h-3 w-3 animate-spin" />
                                  ) : (
                                    <Check className="h-3 w-3" />
                                  )}
                                  Potvrdi i izvrši
                                </button>
                                <button
                                  type="button"
                                  disabled={executingKey === key}
                                  onClick={() => void rejectActionOnMessage(msg.id, idx)}
                                  className="rounded-lg border border-[#DDE3DA] bg-white px-2 py-1 text-[11px] font-semibold text-[#47554E] hover:bg-slate-100"
                                >
                                  Otkaži
                                </button>
                              </div>
                            )}
                          </div>
                          {act.reason && (
                            <p className="text-[11px] text-[#47554E]">Razlog: {act.reason}</p>
                          )}
                          {act.resultNote && (
                            <p className="text-[11px] font-semibold text-[#134E3A]">
                              {act.resultNote}
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                <div
                  className={`mt-1.5 flex items-center justify-between gap-3 text-[10px] ${
                    msg.role === 'user' ? 'text-white/75' : 'text-[#5C6B63]'
                  }`}
                >
                  <span className="tabular-nums">{msg.ts}</span>
                  {msg.role === 'model' && (
                    <button
                      type="button"
                      onClick={() => void handleCopy(msg.id, msg.text)}
                      className="inline-flex items-center gap-1 font-semibold text-[#134E3A] hover:underline"
                    >
                      {copiedId === msg.id ? (
                        <>
                          <Check className="h-3 w-3" aria-hidden="true" />
                          {isSr ? 'Kopirano' : 'Copied'}
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" aria-hidden="true" />
                          {isSr ? 'Kopiraj' : 'Copy'}
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))
        )}

        {busy && (
          <div className="flex items-center gap-2 text-xs font-medium text-[#134E3A]">
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            <span>{isSr ? 'AI Agent analizira i priprema komandu...' : 'Admin AI Agent thinking...'}</span>
          </div>
        )}
      </div>

      {error && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-xs font-semibold text-[#991B1B]">
          <span className="flex-1 break-words">{error}</span>
          {lastFailedPrompt && (
            <button
              type="button"
              disabled={busy}
              onClick={() => void sendPrompt(lastFailedPrompt, true)}
              className="shrink-0 rounded-lg border border-[#FCA5A5] bg-white px-2.5 py-1 text-[11px] font-bold text-[#991B1B] hover:bg-[#FEE2E2] disabled:opacity-60"
            >
              {isSr ? 'Pokušaj ponovo' : 'Retry'}
            </button>
          )}
        </div>
      )}

      {/* Input Form */}
      <form onSubmit={handleSubmit} className="flex flex-col gap-2 sm:flex-row">
        <textarea
          rows={2}
          maxLength={12000}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              void sendPrompt(input);
            }
          }}
          placeholder={
            isSr
              ? 'Napiši naredbu AI Agentu (npr. „Prebaci pera@gmail.com u trajni VIP“, „Odobri sve oglase“, „Postavi baner...“) ili pitaj bilo šta...'
              : 'Command your Admin AI Agent (e.g. "Grant permanent VIP to pera@gmail.com") or ask anything...'
          }
          className="flex-1 resize-none rounded-xl border border-[#DDE3DA] bg-white px-3.5 py-2.5 text-xs text-[#141E19] focus:border-[#134E3A] focus:outline-none"
        />
        <button
          type="submit"
          disabled={busy || !input.trim()}
          className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#134E3A] px-5 text-xs font-semibold text-white hover:bg-[#0F3F2F] disabled:opacity-60"
        >
          <Send className="h-4 w-4" aria-hidden="true" />
          {isSr ? 'Pošalji' : 'Send'}
        </button>
      </form>
    </div>
  );
};
