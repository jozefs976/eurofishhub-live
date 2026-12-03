import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import {
  Check,
  CheckCircle2,
  Copy,
  PlusSquare,
  Share,
  Smartphone,
  X,
} from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { useI18n } from '../i18n/I18nContext';
import { getPhaseCText } from '../i18n/phaseCTranslations';
import { LanguageCode } from '../types/fishing';

interface MobileAndPlayModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const LABELS: Record<
  LanguageCode,
  {
    qrHint: string;
    copyUrl: string;
    copied: string;
    closeAria: string;
  }
> = {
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
    qrHint: 'Olvasd be telefon kamerával — közvetlen telepítés fájll letöltés nélkül',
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
}) => {
  const { lang } = useI18n();
  const pc = getPhaseCText(lang);
  const ui = LABELS[lang] || LABELS.en;
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [copied, setCopied] = useState(false);

  const installUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}${window.location.pathname}?install=1`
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

  if (!isOpen) return null;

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

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 backdrop-blur-sm sm:items-center sm:p-4">
      <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-3xl sm:p-6 space-y-4">
        <div className="flex items-start justify-between gap-3 border-b border-[#EEF2EC] pb-3">
          <div className="flex items-center gap-3">
            <img
              src="/pwa-192x192.png"
              alt="EvroFishHub"
              className="h-11 w-11 shrink-0 rounded-xl border border-[#DDE3DA] object-cover"
            />
            <div>
              <h2 className="font-display text-lg font-bold text-[#141E19]">{pc.pwaModalTitle}</h2>
              <p className="text-[11px] font-medium text-[#5C6B63]">{pc.pwaModalSubtitle}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={ui.closeAria}
            className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl text-[#47554E] hover:bg-[#F7F8F5]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* 1. Direct One-Tap Install Action */}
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
                await install();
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
        ) : null}

        {/* 2. iPhone / iPad (iOS Safari) Step-by-Step Guide */}
        <div
          className={`rounded-2xl border p-4 space-y-2 ${
            isIOS ? 'border-[#134E3A] bg-[#EEF2EC]/70' : 'border-[#DDE3DA] bg-[#F7F8F5]'
          }`}
        >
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

        {/* 3. Android Guide */}
        <div className="rounded-2xl border border-[#DDE3DA] bg-[#F7F8F5] p-3.5 space-y-1">
          <p className="flex items-center gap-2 text-xs font-bold text-[#141E19]">
            <PlusSquare className="h-4 w-4 text-[#134E3A]" aria-hidden="true" />
            {pc.pwaAndroidGuideTitle}
          </p>
          <p className="text-xs leading-relaxed text-[#47554E]">{pc.pwaAndroidGuideSteps}</p>
        </div>

        {/* 4. QR Code (opens ?install=1 directly on phone) */}
        {qrDataUrl && (
          <div className="flex flex-col items-center rounded-2xl border border-[#DDE3DA] bg-[#F7F8F5] p-4 text-center">
            <img
              src={qrDataUrl}
              alt="QR kod za direktnu instalaciju"
              className="h-40 w-40 rounded-xl bg-white p-2 shadow-sm"
            />
            <p className="mt-2 text-xs font-semibold text-[#141E19]">{ui.qrHint}</p>
            <div className="mt-2.5 flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#DDE3DA] bg-white px-3 text-xs font-semibold text-[#141E19] hover:bg-[#EEF2EC]"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-[#134E3A]" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? ui.copied : ui.copyUrl}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
