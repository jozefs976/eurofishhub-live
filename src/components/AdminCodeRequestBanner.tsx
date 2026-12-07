import React, { useState } from 'react';
import { CheckCircle2, KeyRound, Loader2, Mail, Send } from 'lucide-react';
import { SUPER_ADMIN_EMAIL } from '../firebase';
import { CodeContactRequestKind } from '../types/fishing';

interface AdminCodeRequestBannerProps {
  requestKind: CodeContactRequestKind;
  title: string;
  description: string;
  codeValue?: string;
  onCodeChange?: (val: string) => void;
  showCodeInput?: boolean;
  defaultName?: string;
  defaultEmail?: string;
  defaultOrgName?: string;
  onSubmitCodeContactRequest?: (payload: {
    requesterName: string;
    requesterEmail: string;
    requesterPhone?: string;
    organizationName?: string;
    requestKind: CodeContactRequestKind;
    message?: string;
  }) => Promise<void>;
  compact?: boolean;
}

export const AdminCodeRequestBanner: React.FC<AdminCodeRequestBannerProps> = ({
  requestKind,
  title,
  description,
  codeValue = '',
  onCodeChange,
  showCodeInput = true,
  defaultName = '',
  defaultEmail = '',
  defaultOrgName = '',
  onSubmitCodeContactRequest,
  compact = false,
}) => {
  const [showRequestForm, setShowRequestForm] = useState(false);
  const [reqName, setReqName] = useState(defaultName);
  const [reqEmail, setReqEmail] = useState(defaultEmail);
  const [reqPhone, setReqPhone] = useState('');
  const [reqOrgName, setReqOrgName] = useState(defaultOrgName);
  const [reqMessage, setReqMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sentMsg, setSentMsg] = useState<string | null>(null);
  const [errMsg, setErrMsg] = useState<string | null>(null);

  const handleSendRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrMsg(null);
    setSentMsg(null);
    if (!reqName.trim() || !reqEmail.trim()) {
      setErrMsg('Unesi svoje ime i email adresu da administrator može da ti pošalje kod.');
      return;
    }
    if (!onSubmitCodeContactRequest) {
      window.location.href = `mailto:${SUPER_ADMIN_EMAIL}?subject=${encodeURIComponent(
        `Zahtev za pristupni kod (${title})`
      )}&body=${encodeURIComponent(
        `Ime: ${reqName}\nEmail: ${reqEmail}\nTelefon: ${reqPhone}\nOrganizacija/Firma: ${reqOrgName}\nPoruka: ${reqMessage}`
      )}`;
      return;
    }
    setSubmitting(true);
    try {
      await onSubmitCodeContactRequest({
        requesterName: reqName.trim().slice(0, 80),
        requesterEmail: reqEmail.trim().slice(0, 120),
        requesterPhone: reqPhone.trim().slice(0, 40) || undefined,
        organizationName: reqOrgName.trim().slice(0, 120) || undefined,
        requestKind,
        message: reqMessage.trim().slice(0, 300) || undefined,
      });
      setSentMsg(
        'Zahtev za pristupni kod je poslat administratoru! Čim dobiješ kod, upiši ga iznad za trenutnu registraciju.'
      );
      setReqMessage('');
      setShowRequestForm(false);
    } catch (err) {
      setErrMsg(err instanceof Error ? err.message : 'Greška pri slanju zahteva.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className={`rounded-xl border border-[#134E3A]/30 bg-[#EEF4F0] ${
        compact ? 'p-3 space-y-2' : 'p-3.5 space-y-2.5'
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 text-xs font-bold text-[#134E3A]">
            <KeyRound className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{title}</span>
          </div>
          <p className="mt-0.5 text-[11px] leading-relaxed text-[#36443D]">{description}</p>
        </div>
        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setShowRequestForm((v) => !v)}
            className="inline-flex min-h-[32px] items-center gap-1 rounded-lg bg-[#134E3A] px-2.5 text-[11px] font-bold text-white hover:bg-[#0F3F2F] cursor-pointer"
          >
            <Send className="h-3 w-3" aria-hidden="true" />
            {showRequestForm ? 'Zatvori formu' : 'Zatraži kod od admina'}
          </button>
          <a
            href={`mailto:${SUPER_ADMIN_EMAIL}?subject=${encodeURIComponent(
              `Zahtev za pristupni kod — ${title}`
            )}`}
            className="inline-flex min-h-[32px] items-center gap-1 rounded-lg border border-[#134E3A]/30 bg-white px-2.5 text-[11px] font-semibold text-[#134E3A] hover:bg-[#F7F8F5]"
          >
            <Mail className="h-3 w-3" aria-hidden="true" />
            {SUPER_ADMIN_EMAIL}
          </a>
        </div>
      </div>

      {showCodeInput && onCodeChange && (
        <div>
          <label className="block text-[11px] font-bold text-[#141E19]">
            Pristupni kod od administratora (ako već imaš kod — upiši za trenutnu aktivaciju):
          </label>
          <input
            type="text"
            value={codeValue}
            onChange={(e) => onCodeChange(e.target.value.toUpperCase())}
            placeholder="npr. EFH-UDR-XXXX-XXXX"
            className="mt-1 min-h-[38px] w-full rounded-lg border border-[#DDE3DA] bg-white px-3 font-mono text-xs font-bold uppercase text-[#141E19] placeholder:font-sans placeholder:normal-case placeholder:text-[#84948B]"
          />
        </div>
      )}

      {sentMsg && (
        <div className="flex items-center gap-1.5 rounded-lg border border-[#BBF7D0] bg-[#ECFDF5] px-2.5 py-2 text-[11px] font-semibold text-[#166534]">
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
          <span>{sentMsg}</span>
        </div>
      )}

      {errMsg && (
        <div className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-2.5 py-2 text-[11px] font-semibold text-[#991B1B]">
          {errMsg}
        </div>
      )}

      {showRequestForm && (
        <form
          onSubmit={handleSendRequest}
          className="grid grid-cols-1 gap-2 rounded-xl border border-[#DDE3DA] bg-white p-3 sm:grid-cols-2"
        >
          <input
            type="text"
            required
            maxLength={80}
            value={reqName}
            onChange={(e) => setReqName(e.target.value)}
            placeholder="Tvoje ime i prezime *"
            className="min-h-[36px] rounded-lg border border-[#DDE3DA] bg-[#F7F8F5] px-2.5 text-xs text-[#141E19]"
          />
          <input
            type="email"
            required
            maxLength={120}
            value={reqEmail}
            onChange={(e) => setReqEmail(e.target.value)}
            placeholder="Tvoj email za slanje koda *"
            className="min-h-[36px] rounded-lg border border-[#DDE3DA] bg-[#F7F8F5] px-2.5 text-xs text-[#141E19]"
          />
          <input
            type="text"
            maxLength={40}
            value={reqPhone}
            onChange={(e) => setReqPhone(e.target.value)}
            placeholder="Telefon / Viber (opciono)"
            className="min-h-[36px] rounded-lg border border-[#DDE3DA] bg-[#F7F8F5] px-2.5 text-xs text-[#141E19]"
          />
          {requestKind !== 'member_account' && (
            <input
              type="text"
              maxLength={120}
              value={reqOrgName}
              onChange={(e) => setReqOrgName(e.target.value)}
              placeholder="Naziv organizacije / radnje / sponzora"
              className="min-h-[36px] rounded-lg border border-[#DDE3DA] bg-[#F7F8F5] px-2.5 text-xs text-[#141E19]"
            />
          )}
          <input
            type="text"
            maxLength={300}
            value={reqMessage}
            onChange={(e) => setReqMessage(e.target.value)}
            placeholder="Kratka poruka za admina (grad, šta želiš da registruješ...)"
            className={`min-h-[36px] rounded-lg border border-[#DDE3DA] bg-[#F7F8F5] px-2.5 text-xs text-[#141E19] ${
              requestKind === 'member_account' ? '' : 'sm:col-span-2'
            }`}
          />
          <div className="sm:col-span-2 flex justify-end">
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[#134E3A] px-3.5 text-xs font-bold text-white hover:bg-[#0F3F2F] disabled:opacity-50 cursor-pointer"
            >
              {submitting ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Send className="h-3.5 w-3.5" />
              )}
              Pošalji zahtev administratoru
            </button>
          </div>
        </form>
      )}
    </div>
  );
};
