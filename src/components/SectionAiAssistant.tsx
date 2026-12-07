import React, { useEffect, useState } from 'react';
import {
  Bot,
  Check,
  Copy,
  Lock,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import { AiAssistantSection } from '../types/fishing';

interface SectionAiAssistantProps {
  activeSection: AiAssistantSection;
  sectionTitle: string;
  contextSummary: string;
  isSignedIn: boolean;
  onSignIn: () => void;
  onAskAssistant: (
    section: AiAssistantSection,
    question: string,
    contextSummary: string
  ) => Promise<{ answer: string; remaining: number; limit: number }>;
  hasPremiumAccess?: boolean;
  onRequirePremium?: (reason: string) => void;
}

const SECTION_QUICK_PROMPTS: Record<AiAssistantSection, string[]> = {
  pocetna: [
    'Kako da tumačim današnji vodostaj i pritisak za ribolov?',
    'Kako da uključim zeleni status „Na vodi“?',
    'Šta znače solunarni periodi hranjenja ribe?',
  ],
  mape: [
    'Kako da sačuvam svoju tačku na mapi?',
    'Gde vidim zimovnike i zabranjene zone?',
    'Kako da pronađem najbližu prodavnicu opreme na mapi?',
  ],
  udruzenja: [
    'Kako da registrujem lokalno udruženje ili nacionalni savez?',
    'Kako predsednik ovlašćuje zamenika (opunomoćeno lice)?',
    'Kako funkcionišu jednokratni pozivni kodovi za članove?',
  ],
  ribocuvari: [
    'Kako se registruje ribočuvar i dobija pristup statistici?',
    'Kako da anonimno prijavim krivolov sa GPS lokacijom?',
    'Kako glavni ribočuvar dodaje zamenika?',
  ],
  takmicenja: [
    'Ko sme da objavljuje lokalna, a ko komercijalna takmičenja?',
    'Napiši predlog propozicija za 48h šaranski kup',
    'Kako funkcioniše žreb boksova i automatski poziv udruženjima?',
  ],
  firme: [
    'Šta je potrebno za registraciju prodavnice ribolovačke opreme?',
    'Kako da osvežim dnevnu ponudu ili tražim VIP baner?',
    'Kako da prijavim lažnu firmu ili sumnjiv oglas?',
  ],
  oglasi: [
    'Napiši jasan opis za oglas polovnog feeder štapa',
    'Koja oprema je strogo zabranjena u oglasima?',
    'Kako da bezbedno kontaktiram prodavca i izbegnem prevaru?',
  ],
  dnevnik: [
    'Kako da vodim dnevnik ulova i izlazaka na vodu?',
    'Kako funkcioniše tajmer prihranjivanja?',
    'Koju evidenciju opreme i troškova mogu da pratim?',
  ],
  dozvola: [
    'Kako da sačuvam skeniranu ribolovačku dozvolu u aplikaciji?',
    'Ko može da vidi moju sačuvanu dozvolu?',
    'Koje podatke sa dozvole je najbolje upisati?',
  ],
  forum: [
    'Koja su pravila ponašanja na forumu i šta AI moderator blokira?',
    'Gde da napišem izveštaj sa reke, a gde prijavu baga sajta?',
    'Šta se dešava nakon 3 blokirane poruke?',
  ],
};

interface ChatEntry {
  id: string;
  section: AiAssistantSection;
  question: string;
  answer: string;
}

export const SectionAiAssistant: React.FC<SectionAiAssistantProps> = ({
  activeSection,
  sectionTitle,
  contextSummary,
  isSignedIn,
  onSignIn,
  onAskAssistant,
  hasPremiumAccess = true,
  onRequirePremium,
}) => {
  const [open, setOpen] = useState(false);
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [remaining, setRemaining] = useState<number | null>(null);
  const [limit, setLimit] = useState<number>(20);
  const [history, setHistory] = useState<ChatEntry[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    setError(null);
  }, [activeSection]);

  const sectionHistory = history.filter((h) => h.section === activeSection);
  const quickPrompts = SECTION_QUICK_PROMPTS[activeSection] || SECTION_QUICK_PROMPTS.pocetna;

  const ask = async (text: string) => {
    const clean = text.trim();
    if (!clean || loading) return;
    if (!isSignedIn) {
      onSignIn();
      return;
    }
    if (!hasPremiumAccess) {
      if (onRequirePremium) {
        onRequirePremium('AI Pomoćnik i pametni ribolovački saveti dostupni su uz godišnji Premium nalog.');
      }
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const res = await onAskAssistant(activeSection, clean, contextSummary);
      setRemaining(res.remaining);
      setLimit(res.limit);
      setHistory((prev) => [
        ...prev.slice(-14),
        {
          id: `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          section: activeSection,
          question: clean,
          answer: res.answer,
        },
      ]);
      setQuestion('');
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'AI pomoćnik trenutno nije dostupan. Pokušaj ponovo.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    ask(question);
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      setCopiedId(null);
    }
  };

  return (
    <>
      {/* Floating launcher button */}
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Otvori AI pomoćnika za trenutnu sekciju"
          className="fixed bottom-20 right-4 z-40 inline-flex min-h-[46px] items-center gap-2 rounded-2xl border border-[#134E3A] bg-[#134E3A] px-4 text-xs font-bold text-white shadow-lg hover:bg-[#0F3F2F] transition-colors sm:bottom-6 sm:right-6"
        >
          <Sparkles className="h-4 w-4 text-[#FDE68A]" aria-hidden="true" />
          <span>AI Pomoćnik</span>
        </button>
      )}

      {/* Slide-up Section-Locked Assistant Panel */}
      {open && (
        <aside
          aria-label="AI Pomoćnik za aktivnu sekciju"
          className="fixed bottom-20 right-3 left-3 z-50 flex max-h-[75vh] flex-col overflow-hidden rounded-2xl border border-[#134E3A]/35 bg-white shadow-2xl sm:bottom-6 sm:right-6 sm:left-auto sm:w-[400px]"
        >
          {/* Header */}
          <div className="flex items-center justify-between gap-2 bg-[#134E3A] px-4 py-3 text-white">
            <div className="flex items-center gap-2 min-w-0">
              <Bot className="h-5 w-5 shrink-0 text-[#FDE68A]" aria-hidden="true" />
              <div className="min-w-0">
                <p className="text-xs font-bold truncate">AI Pomoćnik · {sectionTitle}</p>
                <p className="flex items-center gap-1 text-[10px] text-[#D1FAE5]">
                  <Lock className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />
                  Ograničen isključivo na ovu sekciju
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Zatvori AI pomoćnika"
              className="rounded-lg p-1.5 text-white/80 hover:bg-white/15 hover:text-white"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto p-3.5 space-y-3 bg-[#F7F8F5]">
            {!isSignedIn ? (
              <div className="rounded-xl border border-[#DDE3DA] bg-white p-4 text-center space-y-2.5">
                <p className="text-xs text-[#36443D]">
                  Prijavi se da koristiš AI pomoćnika zaključanog na sekciju <strong>{sectionTitle}</strong> (do 20 upita dnevno).
                </p>
                <button
                  type="button"
                  onClick={onSignIn}
                  className="min-h-[38px] rounded-xl bg-[#134E3A] px-4 text-xs font-semibold text-white hover:bg-[#0F3F2F]"
                >
                  Prijavi se
                </button>
              </div>
            ) : !hasPremiumAccess ? (
              <div className="rounded-xl border border-[#D97706]/40 bg-[#FFFBEB] p-4 text-center space-y-2.5">
                <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[#92400E]">
                  <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                  AI Pomoćnik — Premium opcija
                </p>
                <p className="text-xs text-[#47554E]">
                  Probni period je istekao. Aktiviraj godišnji Premium nalog da otključaš AI savete za sekciju <strong>{sectionTitle}</strong>.
                </p>
                {onRequirePremium && (
                  <button
                    type="button"
                    onClick={() =>
                      onRequirePremium('AI Pomoćnik i pametni ribolovački saveti dostupni su uz godišnji Premium nalog.')
                    }
                    className="min-h-[38px] rounded-xl bg-[#134E3A] px-4 text-xs font-semibold text-white hover:bg-[#0F3F2F]"
                  >
                    Pređi na godišnji Premium
                  </button>
                )}
              </div>
            ) : (
              <>
                {/* Quick Prompts */}
                <div className="space-y-1.5">
                  <p className="text-[10px] font-bold uppercase tracking-wide text-[#5C6B63]">
                    Brza pitanja za sekciju „{sectionTitle}“
                  </p>
                  <div className="flex flex-col gap-1.5">
                    {quickPrompts.map((qp) => (
                      <button
                        key={qp}
                        type="button"
                        disabled={loading}
                        onClick={() => ask(qp)}
                        className="rounded-xl border border-[#DDE3DA] bg-white px-3 py-2 text-left text-xs font-medium text-[#141E19] hover:border-[#134E3A] hover:bg-[#EEF2EC] disabled:opacity-50"
                      >
                        {qp}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Conversation for this section */}
                {sectionHistory.map((item) => (
                  <div key={item.id} className="space-y-2">
                    <div className="ml-6 rounded-xl bg-[#134E3A] px-3 py-2 text-xs text-white">
                      {item.question}
                    </div>
                    <div className="mr-3 rounded-xl border border-[#DDE3DA] bg-white p-3 text-xs text-[#141E19] space-y-2">
                      <p className="whitespace-pre-line leading-relaxed">{item.answer}</p>
                      <div className="flex justify-end">
                        <button
                          type="button"
                          onClick={() => handleCopy(item.id, item.answer)}
                          className="inline-flex items-center gap-1 rounded-lg border border-[#DDE3DA] bg-[#F7F8F5] px-2 py-1 text-[10px] font-semibold text-[#134E3A] hover:bg-[#EEF2EC]"
                        >
                          {copiedId === item.id ? (
                            <Check className="h-3 w-3" aria-hidden="true" />
                          ) : (
                            <Copy className="h-3 w-3" aria-hidden="true" />
                          )}
                          {copiedId === item.id ? 'Kopirano' : 'Kopiraj odgovor'}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}

                {loading && (
                  <div className="rounded-xl border border-[#DDE3DA] bg-white px-3 py-2.5 text-xs text-[#5C6B63]">
                    AI pomoćnik priprema odgovor za sekciju {sectionTitle}...
                  </div>
                )}

                {error && (
                  <div className="rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] px-3 py-2 text-xs font-semibold text-[#991B1B]">
                    {error}
                  </div>
                )}
              </>
            )}
          </div>

          {/* Input Footer */}
          {isSignedIn && (
            <form
              onSubmit={handleSubmit}
              className="border-t border-[#DDE3DA] bg-white p-3 space-y-1.5"
            >
              <div className="flex gap-2">
                <input
                  type="text"
                  maxLength={500}
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder={`Pitaj za sekciju ${sectionTitle}...`}
                  className="min-h-[40px] flex-1 rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs text-[#141E19] focus:border-[#134E3A] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={loading || !question.trim()}
                  className="inline-flex min-h-[40px] items-center justify-center rounded-xl bg-[#134E3A] px-3.5 text-xs font-semibold text-white hover:bg-[#0F3F2F] disabled:opacity-50"
                >
                  <Send className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
              <div className="flex items-center justify-between text-[10px] text-[#5C6B63]">
                <span>Bez politike i tema van ove sekcije.</span>
                {remaining !== null && (
                  <span className="font-mono font-semibold text-[#134E3A]">
                    Preostalo danas: {remaining}/{limit}
                  </span>
                )}
              </div>
            </form>
          )}
        </aside>
      )}
    </>
  );
};
