import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { BadgeCheck, QrCode, X } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import { FishingAssociation, LanguageCode, UserMembership } from '../types/fishing';

interface AssociationMemberCardProps {
  membership: UserMembership;
  association?: FishingAssociation;
  memberName: string;
  userId: string;
}

interface CardCopy {
  cardTitle: string;
  memberLabel: string;
  roleAdmin: string;
  roleMember: string;
  memberIdLabel: string;
  zoneLabel: string;
  enlargeQr: string;
  closeQr: string;
  scanHint: string;
}

const COPY: Record<LanguageCode, CardCopy> = {
  sr: {
    cardTitle: 'Digitalna članska karta udruženja',
    memberLabel: 'Član',
    roleAdmin: 'Predsednik / Admin',
    roleMember: 'Aktivni član',
    memberIdLabel: 'ID člana',
    zoneLabel: 'Zona',
    enlargeQr: 'Uvećaj QR',
    closeQr: 'Zatvori',
    scanHint: 'Pokaži QR kod ribočuvaru na kontroli ili na klupskom okupljanju.',
  },
  en: {
    cardTitle: 'Digital Club Membership Card',
    memberLabel: 'Member',
    roleAdmin: 'Club Admin',
    roleMember: 'Active Member',
    memberIdLabel: 'Member ID',
    zoneLabel: 'Zone',
    enlargeQr: 'Enlarge QR',
    closeQr: 'Close',
    scanHint: 'Show this QR code to fish wardens during bankside checks or club events.',
  },
  de: {
    cardTitle: 'Digitaler Vereinsausweis',
    memberLabel: 'Mitglied',
    roleAdmin: 'Vereinsadmin',
    roleMember: 'Aktives Mitglied',
    memberIdLabel: 'Mitglieds-ID',
    zoneLabel: 'Revier',
    enlargeQr: 'QR vergrößern',
    closeQr: 'Schließen',
    scanHint: 'Zeige diesen QR-Code bei Kontrollen der Fischereiaufsicht.',
  },
  sk: {
    cardTitle: 'Digitálny členský preukaz združenia',
    memberLabel: 'Člen',
    roleAdmin: 'Správca klubu',
    roleMember: 'Aktívny člen',
    memberIdLabel: 'ID člena',
    zoneLabel: 'Revír',
    enlargeQr: 'Zväčšiť QR',
    closeQr: 'Zavrieť',
    scanHint: 'Ukáž tento QR kód rybárskej stráži pri kontrole pri vode.',
  },
  hu: {
    cardTitle: 'Digitális egyesületi tagsági kártya',
    memberLabel: 'Tag',
    roleAdmin: 'Adminisztrátor',
    roleMember: 'Aktív tag',
    memberIdLabel: 'Tag azonosító',
    zoneLabel: 'Vízterület',
    enlargeQr: 'QR nagyítása',
    closeQr: 'Bezárás',
    scanHint: 'Mutasd fel ezt a QR-kódot a halőrnek vízparti ellenőrzéskor.',
  },
  fr: {
    cardTitle: 'Carte numérique de membre',
    memberLabel: 'Membre',
    roleAdmin: 'Admin club',
    roleMember: 'Membre actif',
    memberIdLabel: 'ID membre',
    zoneLabel: 'Zone',
    enlargeQr: 'Agrandir QR',
    closeQr: 'Fermer',
    scanHint: 'Présentez ce QR code au garde-pêche lors d’un contrôle.',
  },
  es: {
    cardTitle: 'Carné digital de socio',
    memberLabel: 'Socio',
    roleAdmin: 'Admin club',
    roleMember: 'Socio activo',
    memberIdLabel: 'ID socio',
    zoneLabel: 'Zona',
    enlargeQr: 'Ampliar QR',
    closeQr: 'Cerrar',
    scanHint: 'Muestra este código QR al guarda de pesca o en eventos del club.',
  },
  it: {
    cardTitle: 'Tessera socio digitale',
    memberLabel: 'Socio',
    roleAdmin: 'Admin club',
    roleMember: 'Socio attivo',
    memberIdLabel: 'ID socio',
    zoneLabel: 'Zona',
    enlargeQr: 'Ingrandisci QR',
    closeQr: 'Chiudi',
    scanHint: 'Mostra questo codice QR al guardapesca durante i controlli.',
  },
  other: {
    cardTitle: 'Digital Club Membership Card',
    memberLabel: 'Member',
    roleAdmin: 'Club Admin',
    roleMember: 'Active Member',
    memberIdLabel: 'Member ID',
    zoneLabel: 'Zone',
    enlargeQr: 'Enlarge QR',
    closeQr: 'Close',
    scanHint: 'Show this QR code to fish wardens during bankside checks or club events.',
  },
};

export const AssociationMemberCard: React.FC<AssociationMemberCardProps> = ({
  membership,
  association,
  memberName,
  userId,
}) => {
  const { lang } = useI18n();
  const cp = COPY[lang] || COPY.en;
  const [qrUrl, setQrUrl] = useState<string>('');
  const [modalOpen, setModalOpen] = useState(false);

  const shortMemberCode = `${membership.assocId.slice(0, 6).toUpperCase()}-${userId
    .slice(0, 6)
    .toUpperCase()}`;

  useEffect(() => {
    const payload = [
      'EVROFISHHUB-MEMBER',
      `CLUB:${membership.assocName}`,
      `RIVER:${membership.river}`,
      `MEMBER:${memberName}`,
      `ROLE:${membership.role}`,
      `CODE:${shortMemberCode}`,
    ].join('|');

    let cancelled = false;
    QRCode.toDataURL(payload, {
      width: 240,
      margin: 1,
      color: { dark: '#0E2E22', light: '#FFFFFF' },
    })
      .then((url) => {
        if (!cancelled) setQrUrl(url);
      })
      .catch(() => {
        if (!cancelled) setQrUrl('');
      });

    return () => {
      cancelled = true;
    };
  }, [membership.assocName, membership.river, membership.role, memberName, shortMemberCode]);

  return (
    <>
      <div className="rounded-2xl border border-[#134E3A]/25 bg-gradient-to-br from-[#134E3A] via-[#0F3F2F] to-[#0B291F] p-4 text-white shadow-sm">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-2 min-w-0">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#F59E0B]">
              <BadgeCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{cp.cardTitle}</span>
            </div>
            <h3 className="font-display text-base font-bold leading-snug text-white">
              {membership.assocName}
            </h3>
            <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs">
              <div>
                <span className="block text-[10px] uppercase text-white/65">{cp.memberLabel}</span>
                <span className="font-semibold text-white">{memberName}</span>
              </div>
              <div>
                <span className="block text-[10px] uppercase text-white/65">{cp.memberIdLabel}</span>
                <span className="font-mono font-semibold text-[#FDE68A]">{shortMemberCode}</span>
              </div>
              <div className="col-span-2">
                <span className="text-[11px] text-white/80">
                  {membership.role === 'admin' ? cp.roleAdmin : cp.roleMember} · {membership.river}
                  {association?.managementZone ? ` · ${cp.zoneLabel}: ${association.managementZone}` : ''}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 self-start sm:flex-col sm:items-center sm:self-center shrink-0">
            {qrUrl ? (
              <button
                type="button"
                onClick={() => setModalOpen(true)}
                className="overflow-hidden rounded-xl bg-white p-1.5 shadow-md transition-transform hover:scale-105"
                aria-label={cp.enlargeQr}
              >
                <img
                  src={qrUrl}
                  alt={`QR ${shortMemberCode}`}
                  className="h-20 w-20 object-contain"
                />
              </button>
            ) : (
              <div className="flex h-20 w-20 items-center justify-center rounded-xl bg-white/10">
                <QrCode className="h-8 w-8 text-white/70" aria-hidden="true" />
              </div>
            )}
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="text-[11px] font-semibold text-[#FDE68A] underline-offset-2 hover:underline whitespace-nowrap"
            >
              {cp.enlargeQr}
            </button>
          </div>
        </div>
      </div>

      {modalOpen && qrUrl && (
        <div
          className="fixed inset-0 z-[65] flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label={cp.cardTitle}
        >
          <div className="w-full max-w-xs rounded-2xl border border-[#DDE3DA] bg-white p-5 text-center shadow-2xl space-y-3">
            <div className="flex items-center justify-between">
              <p className="font-display text-sm font-bold text-[#141E19] truncate">
                {membership.assocName}
              </p>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label={cp.closeQr}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#DDE3DA] text-[#47554E] hover:bg-[#EEF2EC]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <img
              src={qrUrl}
              alt={`QR ${shortMemberCode}`}
              className="mx-auto h-56 w-56 rounded-xl border border-[#EEF2EC] p-2"
            />
            <div className="space-y-0.5">
              <p className="text-sm font-bold text-[#141E19]">{memberName}</p>
              <p className="font-mono text-xs font-bold text-[#134E3A]">{shortMemberCode}</p>
              <p className="text-[11px] text-[#5C6B63]">{cp.scanHint}</p>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
