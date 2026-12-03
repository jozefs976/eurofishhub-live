import React, { useEffect, useState } from 'react';
import { Lock, MessageSquarePlus, Trash2, Users } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import { LanguageCode, RiverReport, UserMembership } from '../types/fishing';

interface MemberReportsCopy {
  subtitle: string;
  memberBadge: string;
  targetAssocLabel: string;
  allMyAssocsOption: string;
  submitBtn: string;
  notSignedInNotice: string;
  noMembershipTitle: string;
  noMembershipNotice: string;
  emptyMemberState: string;
  submitErrorFallback: string;
}

const MEMBER_REPORTS_COPY: Record<LanguageCode, MemberReportsCopy> = {
  sr: {
    subtitle: 'Izveštaji sa vode se šalju i vide isključivo u udruženjima u kojima si član.',
    memberBadge: 'Samo za članove udruženja',
    targetAssocLabel: 'Pošalji udruženju',
    allMyAssocsOption: 'Sva moja udruženja',
    submitBtn: 'Pošalji izveštaj udruženju',
    notSignedInNotice:
      'Prijavi se i učlani u udruženje da bi slao i pratio izveštaje ribolovaca sa vode.',
    noMembershipTitle: 'Pristup samo za članove udruženja',
    noMembershipNotice:
      'Izveštaji sa vode se šalju isključivo udruženjima u kojima si član. Pridruži se postojećem udruženju ili registruj novo iznad da bi poslao i video izveštaje.',
    emptyMemberState:
      'Još nema izveštaja sa vode u tvojim udruženjima. Pošalji prvi izveštaj kolegama iz udruženja.',
    submitErrorFallback: 'Greška pri slanju izveštaja udruženju.',
  },
  en: {
    subtitle: 'Water reports are sent and visible exclusively within associations you belong to.',
    memberBadge: 'Association members only',
    targetAssocLabel: 'Send to association',
    allMyAssocsOption: 'All my associations',
    submitBtn: 'Send report to association',
    notSignedInNotice:
      'Sign in and join an association to submit and view angler water reports.',
    noMembershipTitle: 'Association members only',
    noMembershipNotice:
      'Water reports are shared exclusively with associations you are a member of. Join an existing association or register a new one above to view and submit reports.',
    emptyMemberState:
      'No water reports in your associations yet. Be the first to send a report to your fellow members.',
    submitErrorFallback: 'Failed to send water report to the association.',
  },
  de: {
    subtitle: 'Gewässerberichte werden ausschließlich an Vereine gesendet, in denen du Mitglied bist.',
    memberBadge: 'Nur für Vereinsmitglieder',
    targetAssocLabel: 'An Verein senden',
    allMyAssocsOption: 'Alle meine Vereine',
    submitBtn: 'Bericht an Verein senden',
    notSignedInNotice:
      'Melde dich an und tritt einem Verein bei, um Gewässerberichte zu senden und zu sehen.',
    noMembershipTitle: 'Nur für Vereinsmitglieder',
    noMembershipNotice:
      'Gewässerberichte sind ausschließlich für Vereine sichtbar, in denen du Mitglied bist. Tritt oben einem Verein bei oder registriere einen neuen.',
    emptyMemberState:
      'Noch keine Gewässerberichte in deinen Vereinen. Sende den ersten Bericht an deine Vereinskollegen.',
    submitErrorFallback: 'Fehler beim Senden des Berichts an den Verein.',
  },
  sk: {
    subtitle: 'Hlásenia od vody sa posielajú a zobrazujú výhradne v združeniach, ktorých si členom.',
    memberBadge: 'Len pre členov združenia',
    targetAssocLabel: 'Poslať združeniu',
    allMyAssocsOption: 'Všetky moje združenia',
    submitBtn: 'Odoslať hlásenie združeniu',
    notSignedInNotice:
      'Prihlás sa a pridaj sa k združeniu, aby si mohol posielať a sledovať hlásenia od vody.',
    noMembershipTitle: 'Prístup len pre členov združenia',
    noMembershipNotice:
      'Hlásenia od vody sa posielajú výhradne združeniam, ktorých si členom. Vyššie sa pridaj do združenia alebo registruj nové.',
    emptyMemberState:
      'V tvojich združeniach zatiaľ nie sú žiadne hlásenia od vody. Pošli prvé hlásenie kolegom.',
    submitErrorFallback: 'Chyba pri odosielaní hlásenia združeniu.',
  },
  hu: {
    subtitle: 'A vízparti jelentések kizárólag azoknak az egyesületeknek szólnak, amelyeknek tagja vagy.',
    memberBadge: 'Csak egyesületi tagoknak',
    targetAssocLabel: 'Küldés egyesületnek',
    allMyAssocsOption: 'Minden egyesületem',
    submitBtn: 'Jelentés küldése az egyesületnek',
    notSignedInNotice:
      'Jelentkezz be és csatlakozz egy egyesülethez a vízparti jelentések küldéséhez és megtekintéséhez.',
    noMembershipTitle: 'Csak egyesületi tagoknak',
    noMembershipNotice:
      'A vízparti jelentések csak a saját egyesületeid tagjainak jelennek meg. Csatlakozz egy egyesülethez vagy regisztrálj újat fent.',
    emptyMemberState:
      'Még nincs vízparti jelentés az egyesületeidben. Küldd el az elsőt a tagtársaknak.',
    submitErrorFallback: 'Hiba a jelentés elküldésekor.',
  },
  fr: {
    subtitle: 'Les rapports au bord de l’eau sont envoyés uniquement aux associations dont vous êtes membre.',
    memberBadge: 'Membres de l’association uniquement',
    targetAssocLabel: 'Envoyer à l’association',
    allMyAssocsOption: 'Toutes mes associations',
    submitBtn: 'Envoyer le rapport à l’association',
    notSignedInNotice:
      'Connectez-vous et rejoignez une association pour envoyer et consulter les rapports.',
    noMembershipTitle: 'Accès réservé aux membres',
    noMembershipNotice:
      'Les rapports sont partagés uniquement avec les associations dont vous êtes membre. Rejoignez ou créez une association ci-dessus.',
    emptyMemberState:
      'Aucun rapport dans vos associations pour le moment. Envoyez le premier à vos collègues.',
    submitErrorFallback: 'Erreur lors de l’envoi du rapport à l’association.',
  },
  es: {
    subtitle: 'Los informes del agua se envían y ven solo en las sociedades de las que eres miembro.',
    memberBadge: 'Solo miembros de la sociedad',
    targetAssocLabel: 'Enviar a la sociedad',
    allMyAssocsOption: 'Todas mis sociedades',
    submitBtn: 'Enviar informe a la sociedad',
    notSignedInNotice:
      'Inicia sesión y únete a una sociedad para enviar y ver informes de pesca.',
    noMembershipTitle: 'Solo para miembros',
    noMembershipNotice:
      'Los informes se comparten solo con las sociedades donde eres miembro. Únete a una sociedad o registra una nueva arriba.',
    emptyMemberState:
      'Aún no hay informes en tus sociedades. Envía el primero a tus compañeros.',
    submitErrorFallback: 'Error al enviar el informe a la sociedad.',
  },
  it: {
    subtitle: 'Le segnalazioni vengono inviate e mostrate solo alle associazioni di cui sei membro.',
    memberBadge: 'Solo membri dell’associazione',
    targetAssocLabel: 'Invia all’associazione',
    allMyAssocsOption: 'Tutte le mie associazioni',
    submitBtn: 'Invia segnalazione all’associazione',
    notSignedInNotice:
      'Accedi e iscriviti a un’associazione per inviare e leggere le segnalazioni dall’acqua.',
    noMembershipTitle: 'Solo per i membri',
    noMembershipNotice:
      'Le segnalazioni sono visibili solo nelle associazioni di cui fai parte. Unisciti a un’associazione o registrane una nuova sopra.',
    emptyMemberState:
      'Nessuna segnalazione nelle tue associazioni. Invia la prima ai soci del club.',
    submitErrorFallback: 'Errore durante l’invio della segnalazione.',
  },
  other: {
    subtitle: 'Water reports are sent and visible exclusively within associations you belong to.',
    memberBadge: 'Association members only',
    targetAssocLabel: 'Send to association',
    allMyAssocsOption: 'All my associations',
    submitBtn: 'Send report to association',
    notSignedInNotice:
      'Sign in and join an association to submit and view angler water reports.',
    noMembershipTitle: 'Association members only',
    noMembershipNotice:
      'Water reports are shared exclusively with associations you are a member of. Join an existing association or register a new one above to view and submit reports.',
    emptyMemberState:
      'No water reports in your associations yet. Be the first to send a report to your fellow members.',
    submitErrorFallback: 'Failed to send water report to the association.',
  },
};

export interface SubmitWaterReportPayload {
  targetAssocId: string; // specific assocId or 'ALL_MY_CLUBS'
  river: string;
  area: string;
  waterState: string;
  message: string;
}

interface RiverReportsPanelProps {
  reports: RiverReport[];
  defaultRiver: string;
  memberships: UserMembership[];
  selectedAssocId?: string;
  currentUserId?: string;
  isSignedIn: boolean;
  onSignIn: () => void;
  onAddReport: (report: SubmitWaterReportPayload) => Promise<void>;
  onDeleteReport: (id: string, assocId?: string) => void;
}

export const RiverReportsPanel: React.FC<RiverReportsPanelProps> = ({
  reports,
  defaultRiver,
  memberships,
  selectedAssocId,
  currentUserId,
  isSignedIn,
  onSignIn,
  onAddReport,
  onDeleteReport,
}) => {
  const { t, lang } = useI18n();
  const copy = MEMBER_REPORTS_COPY[lang] || MEMBER_REPORTS_COPY.en;

  const [targetAssocId, setTargetAssocId] = useState<string>(() => {
    if (selectedAssocId && memberships.some((m) => m.assocId === selectedAssocId)) {
      return selectedAssocId;
    }
    return memberships.length > 1 ? 'ALL_MY_CLUBS' : memberships[0]?.assocId || '';
  });
  const [river, setRiver] = useState(defaultRiver);
  const [area, setArea] = useState('');
  const [waterState, setWaterState] = useState(t.reports.waterStates[1]);
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    setRiver(defaultRiver);
  }, [defaultRiver]);

  useEffect(() => {
    setWaterState(t.reports.waterStates[1]);
  }, [t]);

  useEffect(() => {
    if (memberships.length === 0) {
      setTargetAssocId('');
      return;
    }
    if (
      targetAssocId === 'ALL_MY_CLUBS' &&
      memberships.length > 1
    ) {
      return;
    }
    if (targetAssocId && memberships.some((m) => m.assocId === targetAssocId)) {
      return;
    }
    if (selectedAssocId && memberships.some((m) => m.assocId === selectedAssocId)) {
      setTargetAssocId(selectedAssocId);
    } else if (memberships.length > 1) {
      setTargetAssocId('ALL_MY_CLUBS');
    } else {
      setTargetAssocId(memberships[0].assocId);
    }
  }, [memberships, selectedAssocId, targetAssocId]);

  const hasMembership = isSignedIn && memberships.length > 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    if (!hasMembership || !targetAssocId) return;
    if (!river.trim() || !area.trim() || !message.trim()) return;
    setSaving(true);
    try {
      await onAddReport({
        targetAssocId,
        river: river.trim().slice(0, 80),
        area: area.trim().slice(0, 100),
        waterState,
        message: message.trim().slice(0, 320),
      });
      setArea('');
      setMessage('');
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : copy.submitErrorFallback);
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="rounded-2xl border border-[#DDE3DA] bg-white p-5 space-y-5">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <Users className="h-5 w-5 text-[#134E3A]" aria-hidden="true" />
          <div>
            <h2 className="font-display text-lg font-bold text-[#141E19]">
              {t.reports.title}
            </h2>
            <p className="text-xs text-[#5C6B63]">{copy.subtitle}</p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 self-start sm:self-center text-xs font-semibold text-[#134E3A]">
          <Lock className="h-3.5 w-3.5" aria-hidden="true" />
          {copy.memberBadge}
        </span>
      </div>

      {!isSignedIn ? (
        <div className="flex flex-col gap-3 rounded-xl border border-dashed border-[#DDE3DA] bg-[#F7F8F5] p-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-[#47554E]">{copy.notSignedInNotice}</p>
          <button
            type="button"
            onClick={onSignIn}
            className="min-h-[44px] rounded-xl bg-[#134E3A] px-4 text-xs font-semibold text-white hover:bg-[#0F3F2F] whitespace-nowrap shrink-0"
          >
            {t.reports.signInToPost}
          </button>
        </div>
      ) : !hasMembership ? (
        <div className="rounded-xl border border-dashed border-[#DDE3DA] bg-[#F7F8F5] p-5 space-y-1.5">
          <div className="flex items-center gap-2 text-[#134E3A]">
            <Lock className="h-4 w-4 shrink-0" aria-hidden="true" />
            <h3 className="text-sm font-bold text-[#141E19]">{copy.noMembershipTitle}</h3>
          </div>
          <p className="text-xs leading-relaxed text-[#47554E]">{copy.noMembershipNotice}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Member-Only Feed */}
          <div className="space-y-3 lg:col-span-7">
            {reports.length === 0 ? (
              <p className="rounded-xl border border-dashed border-[#DDE3DA] bg-[#F7F8F5] p-5 text-sm text-[#5C6B63]">
                {copy.emptyMemberState}
              </p>
            ) : (
              reports.map((rep) => (
                <article
                  key={`${rep.assocId || 'club'}_${rep.id}`}
                  className="rounded-xl border border-[#EEF2EC] bg-[#F7F8F5] p-4 space-y-1.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                        <p className="text-xs font-semibold text-[#134E3A]">
                          {rep.river} · {rep.area}
                        </p>
                        {rep.assocName && (
                          <span className="inline-flex items-center gap-1 rounded-md bg-[#EEF2EC] px-2 py-0.5 text-[10px] font-bold text-[#134E3A]">
                            <Lock className="h-2.5 w-2.5" aria-hidden="true" />
                            {rep.assocName}
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-[#5C6B63]">
                        {rep.authorName} · {rep.waterState}
                        {rep.createdAtLabel ? ` · ${rep.createdAtLabel}` : ''}
                      </p>
                    </div>
                    {currentUserId === rep.authorId && (
                      <button
                        type="button"
                        onClick={() => onDeleteReport(rep.id, rep.assocId)}
                        aria-label={t.reports.deleteAria}
                        className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg text-[#5C6B63] hover:bg-[#FEE2E2] hover:text-[#991B1B]"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                  <p className="text-sm leading-relaxed text-[#141E19]">{rep.message}</p>
                </article>
              ))
            )}
          </div>

          {/* Form — sends report only to joined associations */}
          <form
            onSubmit={handleSubmit}
            className="space-y-3 rounded-xl border border-[#EEF2EC] bg-[#F7F8F5] p-4 lg:col-span-5 self-start"
          >
            <div className="flex items-center gap-2">
              <MessageSquarePlus className="h-4 w-4 text-[#134E3A]" aria-hidden="true" />
              <h3 className="text-sm font-bold text-[#141E19]">{t.reports.formTitle}</h3>
            </div>

            {submitError && (
              <div className="rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] px-3 py-2 text-xs font-semibold text-[#991B1B]">
                {submitError}
              </div>
            )}

            <div>
              <label htmlFor="rep-assoc" className="block text-xs font-semibold text-[#47554E]">
                {copy.targetAssocLabel}
              </label>
              <select
                id="rep-assoc"
                value={targetAssocId}
                onChange={(e) => setTargetAssocId(e.target.value)}
                className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-sm font-semibold text-[#141E19]"
              >
                {memberships.length > 1 && (
                  <option value="ALL_MY_CLUBS">
                    {copy.allMyAssocsOption} ({memberships.length})
                  </option>
                )}
                {memberships.map((m) => (
                  <option key={m.assocId} value={m.assocId}>
                    {m.assocName} ({m.river})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <div>
                <label htmlFor="rep-river" className="block text-xs font-semibold text-[#47554E]">
                  {t.reports.riverLabel}
                </label>
                <input
                  id="rep-river"
                  type="text"
                  required
                  value={river}
                  onChange={(e) => setRiver(e.target.value)}
                  placeholder={t.reports.riverPlaceholder}
                  className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-sm text-[#141E19]"
                />
              </div>
              <div>
                <label htmlFor="rep-area" className="block text-xs font-semibold text-[#47554E]">
                  {t.reports.areaLabel}
                </label>
                <input
                  id="rep-area"
                  type="text"
                  required
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  placeholder={t.reports.areaPlaceholder}
                  className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-sm text-[#141E19]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="rep-state" className="block text-xs font-semibold text-[#47554E]">
                {t.reports.waterStateLabel}
              </label>
              <select
                id="rep-state"
                value={waterState}
                onChange={(e) => setWaterState(e.target.value)}
                className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-sm text-[#141E19]"
              >
                {t.reports.waterStates.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="rep-msg" className="block text-xs font-semibold text-[#47554E]">
                {t.reports.messageLabel}
              </label>
              <textarea
                id="rep-msg"
                rows={2}
                required
                maxLength={320}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder={t.reports.messagePlaceholder}
                className="mt-1 w-full rounded-xl border border-[#DDE3DA] bg-white p-3 text-sm text-[#141E19]"
              />
            </div>

            <button
              type="submit"
              disabled={saving || !targetAssocId}
              className="min-h-[44px] w-full rounded-xl bg-[#134E3A] px-4 text-xs font-semibold text-white hover:bg-[#0F3F2F] disabled:opacity-60"
            >
              {saving ? t.reports.publishing : copy.submitBtn}
            </button>
          </form>
        </div>
      )}
    </section>
  );
};
