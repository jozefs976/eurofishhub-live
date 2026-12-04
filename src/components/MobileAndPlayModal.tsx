import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import QRCode from 'qrcode';
import {
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  PlusSquare,
  Share,
  Smartphone,
  X,
} from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { useI18n } from '../i18n/I18nContext';
import { getPhaseCText } from '../i18n/phaseCTranslations';
import { LangRecord } from '../types/fishing';
import { resolveEffectivePublicQrUrl } from './PhoneShowcaseModal';

interface MobileAndPlayModalProps {
  isOpen: boolean;
  onClose: () => void;
  publicAppUrl?: string;
}

const LABELS: LangRecord<{
  qrHint: string;
  copyUrl: string;
  copied: string;
  closeAria: string;
}> = {
  sr: {
    qrHint: 'Skeniraj QR kod kamerom telefona — otvara se direktna instalacija bez skidanja fajlova',
    copyUrl: 'Kopiraj link za instalaciju',
    copied: 'Link kopiran!',
    closeAria: 'Zatvori',
  },
  en: {
    qrHint: 'Scan with phone camera — opens direct browser install without downloading files',
    copyUrl: 'Copy install link',
    copied: 'Link copied!',
    closeAria: 'Close',
  },
  de: {
    qrHint: 'Mit Handykamera scannen — direkte Installation im Browser ohne Dateidownload',
    copyUrl: 'Installationslink kopieren',
    copied: 'Link kopiert!',
    closeAria: 'Schließen',
  },
  sk: {
    qrHint: 'Naskenuj QR kód kamerou telefónu — otvorí sa priama inštalácia bez sťahovania',
    copyUrl: 'Kopírovať odkaz',
    copied: 'Odkaz skopírovaný!',
    closeAria: 'Zavrieť',
  },
  hu: {
    qrHint: 'Olvasd be telefon kamerával — közvetlen telepítés fájl letöltés nélkül',
    copyUrl: 'Link másolása',
    copied: 'Link másolva!',
    closeAria: 'Bezárás',
  },
  fr: {
    qrHint: 'Scannez avec l’appareil photo — installation directe sans télécharger de fichier',
    copyUrl: 'Copier le lien',
    copied: 'Lien copié !',
    closeAria: 'Fermer',
  },
  es: {
    qrHint: 'Escanea con la cámara del teléfono — instalación directa sin descargar archivos',
    copyUrl: 'Copiar enlace',
    copied: '¡Enlace copiado!',
    closeAria: 'Cerrar',
  },
  it: {
    qrHint: 'Inquadra il QR code — installazione diretta senza scaricare file',
    copyUrl: 'Copia link',
    copied: 'Link copiato!',
    closeAria: 'Chiudi',
  },
  pl: {
    qrHint: 'Zeskanuj kod QR aparatem telefonu — otworzy się bezpośrednia instalacja',
    copyUrl: 'Kopiuj link instalacyjny',
    copied: 'Link skopiowany!',
    closeAria: 'Zamknij',
  },
  nl: {
    qrHint: 'Scan de QR-code met je telefooncamera — directe installatie zonder download',
    copyUrl: 'Kopieer installatielink',
    copied: 'Link gekopieerd!',
    closeAria: 'Sluiten',
  },
  ro: {
    qrHint: 'Scanează codul QR cu camera telefonului — instalare directă fără descărcare de fișiere',
    copyUrl: 'Copiază linkul de instalare',
    copied: 'Link copiat!',
    closeAria: 'Închide',
  },
  other: {
    qrHint: 'Scan with phone camera — opens direct browser install',
    copyUrl: 'Copy install link',
    copied: 'Link copied!',
    closeAria: 'Close',
  },
};

export const MobileAndPlayModal: React.FC<MobileAndPlayModalProps> = ({
  isOpen,
  onClose,
  publicAppUrl,
}) => {
  const { lang } = useI18n();
  const pc = getPhaseCText(lang);
  const ui = LABELS[lang] || LABELS.en;
  const isSr = lang === 'sr';
  const { isInstallable, isInstalled, isIOS, isAndroid, isInAppBrowser, install } = usePWAInstall();
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [copied, setCopied] = useState(false);

  const effectiveBase = resolveEffectivePublicQrUrl(publicAppUrl);
  const installUrl = effectiveBase
    ? `${effectiveBase}${effectiveBase.includes('?') ? '&' : '?'}install=1`
    : '';

  useEffect(() => {
    if (!isOpen || !installUrl) return;
    QRCode.toDataURL(installUrl, {
      width: 220,
      margin: 1,
      color: { dark: '#134E3A', light: '#FFFFFF' },
    })
      .then(setQrDataUrl)
      .catch(() => setQrDataUrl(''));
  }, [isOpen, installUrl]);

  if (!isOpen || typeof document === 'undefined') return null;

  const isInIframe = typeof window !== 'undefined' && window.self !== window.top;
  const isMobilePhone = isIOS || isAndroid;

  const handleCopy = async () => {
    if (!installUrl) return;
    try {
      await navigator.clipboard.writeText(installUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard restrictions
    }
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[120] flex items-end justify-center bg-black/60 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="flex max-h-[90dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Sticky Modal Header */}
        <div className="flex shrink-0 items-start justify-between gap-3 border-b border-[#EEF2EC] bg-white px-5 py-4 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src="/pwa-192x192.png"
              alt="EuroFishHub"
              className="h-11 w-11 shrink-0 rounded-xl border border-[#DDE3DA] object-cover"
            />
            <div className="min-w-0">
              <h2 className="font-display text-base sm:text-lg font-bold text-[#141E19] leading-tight">
                {pc.pwaModalTitle}
              </h2>
              <p className="text-[11px] font-medium text-[#5C6B63]">{pc.pwaModalSubtitle}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={ui.closeAria}
            className="inline-flex min-h-[40px] min-w-[40px] shrink-0 items-center justify-center rounded-xl text-[#47554E] hover:bg-[#F7F8F5]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-5 py-4 sm:px-6 space-y-4">
          {/* 1. Primary Install Action tailored to current device */}
          {isInstalled ? (
            <div className="flex items-center gap-2.5 rounded-2xl border border-[#134E3A]/30 bg-[#ECFDF5] p-4 text-xs font-bold text-[#065F46]">
              <CheckCircle2 className="h-5 w-5 shrink-0 text-[#134E3A]" aria-hidden="true" />
              <span>{pc.pwaAlreadyInstalled}</span>
            </div>
          ) : isInstallable ? (
            <div className="rounded-2xl border border-[#134E3A]/30 bg-[#EEF2EC]/75 p-4 space-y-2.5">
              <button
                type="button"
                onClick={async () => {
                  const ok = await install();
                  if (ok) onClose();
                }}
                className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#134E3A] px-4 text-sm font-bold text-white shadow-sm hover:bg-[#0F3F2F]"
              >
                <Smartphone className="h-5 w-5" aria-hidden="true" />
                {pc.pwaDirectInstallBtn}
              </button>
              <p className="text-center text-[11px] font-medium text-[#47554E]">
                {pc.pwaModalSubtitle}
              </p>
            </div>
          ) : isInAppBrowser ? (
            <div className="rounded-2xl border border-[#F59E0B]/40 bg-[#FFFBEB] p-4 space-y-2">
              <p className="text-xs font-bold text-[#78350F]">
                {isSr
                  ? 'Otvori ovu stranicu u Chrome (Android) ili Safari (iPhone) pregledaču:'
                  : 'Open this page in Chrome (Android) or Safari (iPhone):'}
              </p>
              <p className="text-xs leading-relaxed text-[#78350F]">
                {isSr
                  ? 'Pregledač unutar kamere/aplikacije ne prikazuje dugme za instalaciju. Dodirni ⋮ gore desno i izaberi „Otvori u Chrome-u“ (ili ikonu kompasa za Safari).'
                  : 'In-app camera/chat browsers hide the install prompt. Tap ⋮ top-right and choose "Open in Chrome" (or Safari).'}
              </p>
            </div>
          ) : isIOS ? (
            <div className="rounded-2xl border-2 border-[#134E3A] bg-[#EEF2EC]/75 p-4 space-y-2">
              <p className="flex items-center gap-2 text-xs font-bold text-[#141E19]">
                <Share className="h-4 w-4 text-[#134E3A]" aria-hidden="true" />
                {pc.pwaIosGuideTitle}
              </p>
              <ol className="space-y-1.5 text-xs text-[#36443D] list-decimal pl-4">
                <li>{pc.pwaIosGuideStep1}</li>
                <li>{pc.pwaIosGuideStep2}</li>
                <li className="font-semibold text-[#134E3A]">{pc.pwaIosGuideStep3}</li>
              </ol>
            </div>
          ) : isAndroid ? (
            <div className="rounded-2xl border-2 border-[#134E3A] bg-[#EEF2EC]/75 p-4 space-y-2">
              <p className="flex items-center gap-2 text-xs font-bold text-[#141E19]">
                <PlusSquare className="h-4 w-4 text-[#134E3A]" aria-hidden="true" />
                {pc.pwaAndroidGuideTitle}
              </p>
              <ol className="space-y-1.5 text-xs text-[#36443D] list-decimal pl-4">
                <li>
                  {isSr
                    ? 'U gornjem desnom uglu Chrome pregledača dodirni tri tačkice (⋮).'
                    : 'Tap the three-dot menu (⋮) in the top right corner of Chrome.'}
                </li>
                <li className="font-semibold text-[#134E3A]">
                  {isSr
                    ? 'Izaberi „Instaliraj aplikaciju“ ili „Dodaj na početni ekran“ i potvrdi.'
                    : 'Tap "Install app" or "Add to Home screen" and confirm.'}
                </li>
              </ol>
            </div>
          ) : isInIframe && installUrl ? (
            <div className="rounded-2xl border border-[#FDE68A] bg-[#FFFBEB] p-4 space-y-2.5">
              <p className="text-xs font-semibold text-[#78350F]">
                {isSr
                  ? 'Direktno „Instaliraj“ dugme pregledač otključava čim otvoriš aplikaciju van preview okvira ili skeniranjem QR koda ispod:'
                  : 'Your browser enables direct 1-tap Install once opened outside the preview frame, or by scanning the QR code below:'}
              </p>
              <a
                href={installUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#134E3A] px-4 text-xs font-bold text-white hover:bg-[#0F3F2F]"
              >
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
                {isSr ? 'Otvori u pregledaču za instalaciju' : 'Open in browser to install'}
              </a>
            </div>
          ) : null}

          {/* 2. Secondary Platform Guides (only shown if not already highlighted above) */}
          {!isIOS && (
            <div className="rounded-2xl border border-[#DDE3DA] bg-[#F7F8F5] p-3.5 space-y-1.5">
              <p className="flex items-center gap-2 text-xs font-bold text-[#141E19]">
                <Share className="h-4 w-4 text-[#134E3A]" aria-hidden="true" />
                {pc.pwaIosGuideTitle}
              </p>
              <ol className="space-y-1 text-xs text-[#36443D] list-decimal pl-4">
                <li>{pc.pwaIosGuideStep1}</li>
                <li>{pc.pwaIosGuideStep2}</li>
                <li className="font-semibold text-[#134E3A]">{pc.pwaIosGuideStep3}</li>
              </ol>
            </div>
          )}

          {(!isAndroid || isInstallable) && (
            <div className="rounded-2xl border border-[#DDE3DA] bg-[#F7F8F5] p-3.5 space-y-1">
              <p className="flex items-center gap-2 text-xs font-bold text-[#141E19]">
                <PlusSquare className="h-4 w-4 text-[#134E3A]" aria-hidden="true" />
                {pc.pwaAndroidGuideTitle}
              </p>
              <p className="text-xs leading-relaxed text-[#47554E]">{pc.pwaAndroidGuideSteps}</p>
            </div>
          )}

          {/* 3. QR Code (shown prominently on desktop, compact share option on mobile) */}
          {qrDataUrl && (
            <div className="flex flex-col items-center rounded-2xl border border-[#DDE3DA] bg-[#F7F8F5] p-4 text-center">
              <img
                src={qrDataUrl}
                alt="QR kod za direktnu instalaciju"
                className={`${isMobilePhone ? 'h-32 w-32' : 'h-40 w-40'} rounded-xl bg-white p-2 shadow-sm`}
              />
              <p className="mt-2 text-xs font-semibold text-[#141E19]">{ui.qrHint}</p>
              <div className="mt-2.5 flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#DDE3DA] bg-white px-3 text-xs font-semibold text-[#141E19] hover:bg-[#EEF2EC]"
                >
                  {copied ? (
                    <Check className="h-3.5 w-3.5 text-[#134E3A]" aria-hidden="true" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  {copied ? ui.copied : ui.copyUrl}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
};
