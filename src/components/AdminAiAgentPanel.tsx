import React, { useEffect, useRef, useState } from 'react';
import { Bot, Check, Copy, Loader2, Send, Sparkles, Trash2 } from 'lucide-react';
import { LanguageCode } from '../types/fishing';

interface AdminAgentMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  ts: string;
}

interface AdminAiAgentPanelProps {
  lang: LanguageCode;
  siteContext: string;
  onGetAuthToken: () => Promise<string | null>;
}

const QUICK_ADMIN_PROMPTS_SR = [
  'Sažmi trenutno stanje sajta i predloži 3 najvažnija sledeća koraka.',
  'Napiši kratko, toplo obaveštenje za sve ribolovce o novoj funkciji „Odmor za dušu · Privredna jezera“.',
  'Predloži cenovnik i paket promocije za vlasnike privrednih jezera i prodavnice opreme.',
  'Napiši profesionalan odgovor vlasniku revira koji pita kako da promoviše svoje jezero na sajtu i u Android aplikaciji.',
];

const QUICK_ADMIN_PROMPTS_EN = [
  'Summarize current site status and suggest the top 3 operational priorities.',
  'Draft a warm announcement for anglers about the new Commercial Waters promo strip.',
  'Suggest pricing tiers for commercial lake owners and tackle shop sponsors.',
  'Draft a reply to a lake host asking how to promote their water on Web & Android.',
];

export const AdminAiAgentPanel: React.FC<AdminAiAgentPanelProps> = ({
  lang,
  siteContext,
  onGetAuthToken,
}) => {
  const isSr = lang === 'sr';
  const [messages, setMessages] = useState<AdminAgentMessage[]>([]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, busy]);

  const [lastFailedPrompt, setLastFailedPrompt] = useState<string | null>(null);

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
          history: priorHistory.slice(-16).map((m) => ({ role: m.role, text: m.text })),
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        answer?: string;
        error?: string;
      };
      if (!res.ok || !data.answer) {
        throw new Error(
          data.error ||
            (isSr ? 'Admin AI Agent trenutno nije dostupan.' : 'Admin AI Agent unavailable.')
        );
      }
      const agentMsg: AdminAgentMessage = {
        id: `a_${Date.now()}`,
        role: 'model',
        text: data.answer,
        ts: new Date().toLocaleTimeString(isSr ? 'sr-Latn-RS' : 'en-GB', {
          hour: '2-digit',
          minute: '2-digit',
        }),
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
      <div className="flex flex-wrap items-start justify-between gap-3 rounded-2xl border border-[#134E3A]/25 bg-[#F7F8F5] p-4">
        <div className="flex items-start gap-2.5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#134E3A] text-white">
            <Bot className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h3 className="font-display text-sm font-bold text-[#141E19]">
              {isSr ? 'Admin AI Agent · Bez ograničenja' : 'Admin AI Agent · Unrestricted'}
            </h3>
            <p className="mt-0.5 text-xs text-[#47554E] leading-relaxed">
              {isSr
                ? 'Tvoj privatni AI asistent u Admin panelu — bez dnevnog limita, bez zaključavanja na teme i sa automatskim uvidom u živo stanje sajta. Pitaj bilo šta.'
                : 'Your private Admin AI workspace — unlimited queries, no topic locks, and live visibility into site metrics.'}
            </p>
          </div>
        </div>
        {messages.length > 0 && (
          <button
            type="button"
            onClick={() => {
              setMessages([]);
              setError(null);
            }}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-[#DDE3DA] bg-white px-3 text-xs font-semibold text-[#47554E] hover:bg-[#EEF2EC]"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            {isSr ? 'Novi razgovor' : 'New chat'}
          </button>
        )}
      </div>

      {/* Live Snapshot Preview (collapsible details) */}
      <details className="rounded-xl border border-[#DDE3DA] bg-white px-3.5 py-2.5 text-xs text-[#47554E]">
        <summary className="cursor-pointer font-semibold text-[#134E3A]">
          {isSr ? 'Živi podaci sajta koje Agent vidi (klikni za pregled)' : 'Live site context passed to Agent'}
        </summary>
        <pre className="mt-2 whitespace-pre-wrap font-mono text-[11px] text-[#36443D] leading-relaxed">
          {siteContext}
        </pre>
      </details>

      {/* Quick Prompts when empty */}
      {messages.length === 0 && (
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {quickPrompts.map((qp, idx) => (
            <button
              key={idx}
              type="button"
              disabled={busy}
              onClick={() => void sendPrompt(qp)}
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
              ? 'Izaberi jedan od brzih zadataka iznad ili napiši bilo koje pitanje ispod.'
              : 'Pick a quick task above or type any prompt below.'}
          </p>
        ) : (
          messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[90%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-[#134E3A] text-white'
                    : 'border border-[#DDE3DA] bg-white text-[#141E19]'
                }`}
              >
                <div className="whitespace-pre-wrap">{msg.text}</div>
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
            <span>{isSr ? 'AI Agent razmišlja...' : 'Admin AI Agent thinking...'}</span>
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
              ? 'Pitaj AI Agenta bilo šta (strategija, marketing, tekstovi, analize, pravilnici, ideje)...'
              : 'Ask your Admin AI Agent anything...'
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
