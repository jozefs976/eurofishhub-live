import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import QRCode from 'qrcode';
import {
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  PlusSquare,
  QrCode,
  Share,
  Smartphone,
  X,
} from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { useI18n } from '../i18n/I18nContext';
import { getPhaseCText } from '../i18n/phaseCTranslations';
import { resolveEffectivePublicQrUrl } from './PhoneShowcaseModal';

interface PWAInstallButtonProps {
  publicAppUrl?: string;
  isPresentationMode?: boolean;
  onOpenPhonePreview?: (mode?: 'qr' | 'phone') => void;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  publicAppUrl,
  isPresentationMode = false,
  onOpenPhonePreview,
}) => {
  const { isInstallable, isInstalled, isIOS, isAndroid, isInAppBrowser, install, markAsInstalled } =
    usePWAInstall();
  const [showGuideModal, setShowGuideModal] = useState(false);
  const [copied, setCopied] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [customQrBase, setCustomQrBase] = useState('');
  const { t, lang } = useI18n();
  const pc = getPhaseCText(lang);
  const isSr = lang === 'sr';

  useEffect(() => {
    if (showGuideModal) {
      setCustomQrBase(resolveEffectivePublicQrUrl(publicAppUrl));
    }
  }, [showGuideModal, publicAppUrl]);

  const effectiveBase = (() => {
    const candidate = (customQrBase || '').trim().replace(/\/+$/, '');
    if (/^https?:\/\/[^\s]+$/i.test(candidate)) return candidate;
    return resolveEffectivePublicQrUrl(publicAppUrl);
  })();

  const installUrl = effectiveBase
    ? `${effectiveBase}${effectiveBase.includes('?') ? '&' : '?'}install=1`
    : '';

  useEffect(() => {
    if (!showGuideModal || !installUrl) return;
    QRCode.toDataURL(installUrl, {
      width: 220,
      margin: 1,
      color: { dark: '#134E3A', light: '#FFFFFF' },
    })
      .then(setQrDataUrl)
      .catch(() => setQrDataUrl(''));
  }, [showGuideModal, installUrl]);

  useEffect(() => {
    if (!showGuideModal) return;
    const onBackClose = (ev: Event) => {
      ev.preventDefault();
      setShowGuideModal(false);
    };
    window.addEventListener('efh:close-top-modal', onBackClose);
    return () => window.removeEventListener('efh:close-top-modal', onBackClose);
  }, [showGuideModal]);

  if (isInstalled) {
    return null;
  }

  const isInIframe = typeof window !== 'undefined' && window.self !== window.top;
  const isMobileViewport = typeof window !== 'undefined' && window.innerWidth < 768;

  const handleTriggerInstall = async () => {
    if (isInstallable && !isPresentationMode && isMobileViewport) {
      const accepted = await install();
      if (accepted) {
        setShowGuideModal(false);
        return;
      }
    }
    setShowGuideModal(true);
  };

  const handleCopy = async () => {
    if (!installUrl) return;
    try {
      await navigator.clipboard.writeText(installUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard errors
    }
  };

  const modalNode =
    showGuideModal && typeof document !== 'undefined'
      ? createPortal(
          <div
            className="fixed inset-0 z-[120] flex items-end justify-center bg-black/60 backdrop-blur-sm sm:items-center sm:p-4"
            onClick={() => setShowGuideModal(false)}
          >
            <div
              className="flex max-h-[90dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Sticky Header */}
              <div className="flex shrink-0 items-start justify-between gap-3 border-b border-[#EEF2EC] bg-white px-5 py-4 sm:px-6">
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src="/pwa-192x192.png"
                    alt="EuroFishHub"
                    className="h-11 w-11 shrink-0 rounded-xl border border-[#DDE3DA] object-cover"
                  />
                  <div className="min-w-0">
                    <h3 className="font-display text-base font-bold text-[#141E19] leading-tight">
                      {pc.pwaModalTitle}
                    </h3>
                    <p className="text-[11px] font-medium text-[#5C6B63]">
                      {isSr
                        ? 'Instaliraj jednim klikom ili skeniraj QR kod telefonom'
                        : 'Install with 1 tap or scan the QR code on your phone'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowGuideModal(false)}
                  aria-label={t.pwa.close}
                  className="inline-flex min-h-[38px] min-w-[38px] shrink-0 items-center justify-center rounded-xl text-[#47554E] hover:bg-[#F7F8F5]"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>

              {/* Scrollable Body */}
              <div className="flex-1 overflow-y-auto px-5 py-4 sm:px-6 space-y-4">
                {/* 1. Primary Direct Install Action */}
                {isInstalled ? (
                  <div className="flex items-center gap-2.5 rounded-2xl border border-[#134E3A]/30 bg-[#ECFDF5] p-3.5 text-xs font-bold text-[#065F46]">
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-[#134E3A]" aria-hidden="true" />
                    <span>{pc.pwaAlreadyInstalled}</span>
                  </div>
                ) : isInstallable ? (
                  <button
                    type="button"
                    onClick={async () => {
                      const ok = await install();
                      if (ok) setShowGuideModal(false);
                    }}
                    className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#134E3A] px-4 text-sm font-bold text-white shadow-sm hover:bg-[#0F3F2F]"
                  >
                    <Smartphone className="h-5 w-5" aria-hidden="true" />
                    {pc.pwaDirectInstallBtn}
                  </button>
                ) : isInAppBrowser ? (
                  <div className="rounded-2xl border border-[#F59E0B]/40 bg-[#FFFBEB] p-3.5 text-xs leading-relaxed text-[#78350F] space-y-1.5">
                    <p className="font-bold">
                      {isSr
                        ? 'Otvori link u Chrome (Android) ili Safari (iPhone) pregledaču:'
                        : 'Open this link in Chrome (Android) or Safari (iPhone):'}
                    </p>
                    <p>
                      {isSr
                        ? 'Ugrađeni pregledač kamere ili aplikacije (Viber/WhatsApp) ne dozvoljava instalaciju — klikni ⋮ gore desno → „Otvori u Chrome-u“ (ili Safari-ju).'
                        : 'In-app camera/chat browsers block app installation — tap ⋮ at the top right → "Open in Chrome" (or Safari).'}
                    </p>
                  </div>
                ) : isInIframe && installUrl ? (
                  <div className="rounded-2xl border border-[#FDE68A] bg-[#FFFBEB] p-3.5 text-xs leading-relaxed text-[#78350F] space-y-2">
                    <p className="font-semibold">
                      {isSr
                        ? 'Za direktnu instalaciju na ovom uređaju otvori sajt van okvira u pregledaču:'
                        : 'To install directly on this device, open the site directly in your browser:'}
                    </p>
                    <a
                      href={installUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#134E3A] px-3.5 text-xs font-bold text-white hover:bg-[#0F3F2F]"
                    >
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      {isSr ? 'Otvori za instalaciju' : 'Open to install'}
                    </a>
                  </div>
                ) : null}

                {/* 2. Platform-specific guide right at the top on mobile phones */}
                {isIOS && (
                  <div className="rounded-2xl border-2 border-[#134E3A] bg-[#EEF2EC]/75 p-4 space-y-1.5">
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

                {isAndroid && !isInstallable && (
                  <div className="rounded-2xl border-2 border-[#134E3A] bg-[#EEF2EC]/75 p-4 space-y-1.5">
                    <p className="flex items-center gap-2 text-xs font-bold text-[#141E19]">
                      <PlusSquare className="h-4 w-4 text-[#134E3A]" aria-hidden="true" />
                      {pc.pwaAndroidGuideTitle}
                    </p>
                    <ol className="space-y-1 text-xs text-[#36443D] list-decimal pl-4">
                      <li>
                        {isSr
                          ? 'U gornjem desnom uglu Chrome-a dodirni meni sa tri tačkice (⋮).'
                          : 'Tap the three-dot menu (⋮) in the top right corner of Chrome.'}
                      </li>
                      <li className="font-semibold text-[#134E3A]">
                        {isSr
                          ? 'Izaberi „Instaliraj aplikaciju“ ili „Dodaj na početni ekran“ i potvrdi.'
                          : 'Select "Install app" or "Add to Home screen" and confirm.'}
                      </li>
                    </ol>
                  </div>
                )}

                {/* 3. Scannable QR Code — Functional on live site and presentation mode */}
                {qrDataUrl && (
                  <div className="flex flex-col items-center rounded-2xl border border-[#134E3A]/20 bg-[#F7F8F5] p-4 text-center space-y-2.5">
                    <img
                      src={qrDataUrl}
                      alt={
                        isSr
                          ? 'QR kod za instalaciju EuroFishHub aplikacije'
                          : 'QR code to install EuroFishHub'
                      }
                      className="h-40 w-40 rounded-xl bg-white p-2 shadow-sm"
                    />
                    <p className="text-xs font-bold text-[#141E19]">
                      {isSr
                        ? 'Skeniraj kamerom telefona — odmah se otvara aplikacija za instalaciju'
                        : 'Scan with your phone camera to open & install immediately'}
                    </p>
                    <p className="break-all font-mono text-[10px] text-[#5C6B63]">{installUrl}</p>

                    {isPresentationMode && (
                      <div className="w-full pt-1 text-left">
                        <label
                          htmlFor="pwa-qr-custom-url"
                          className="block text-[10px] font-bold text-[#47554E]"
                        >
                          {isSr ? 'Link u QR kodu (za prezentaciju):' : 'QR target URL (presentation):'}
                        </label>
                        <input
                          id="pwa-qr-custom-url"
                          type="url"
                          value={customQrBase}
                          onChange={(e) => setCustomQrBase(e.target.value)}
                          placeholder="https://eurofishhub.com"
                          className="mt-1 min-h-[34px] w-full rounded-lg border border-[#DDE3DA] bg-white px-2.5 font-mono text-[11px] text-[#141E19]"
                        />
                      </div>
                    )}

                    <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={handleCopy}
                        className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-[#DDE3DA] bg-white px-3 text-xs font-semibold text-[#141E19] hover:bg-[#EEF2EC]"
                      >
                        {copied ? (
                          <Check className="h-3.5 w-3.5 text-[#134E3A]" aria-hidden="true" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                        {copied
                          ? isSr
                            ? 'Link kopiran!'
                            : 'Link copied!'
                          : isSr
                            ? 'Kopiraj link'
                            : 'Copy link'}
                      </button>
                      {onOpenPhonePreview && (
                        <button
                          type="button"
                          onClick={() => {
                            setShowGuideModal(false);
                            onOpenPhonePreview('phone');
                          }}
                          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-[#134E3A] px-3.5 text-xs font-bold text-white hover:bg-[#0F3F2F]"
                        >
                          <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
                          {isSr ? 'Prikaži na telefonu uživo' : 'Live phone preview'}
                        </button>
                      )}
                    </div>
                  </div>
                )}

                {/* 4. Secondary guides (when not already highlighted above) */}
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
                    <p className="text-xs leading-relaxed text-[#47554E]">
                      {pc.pwaAndroidGuideSteps}
                    </p>
                  </div>
                )}

                <div className="pt-1 border-t border-[#EEF2EC] flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      markAsInstalled();
                      setShowGuideModal(false);
                    }}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs font-semibold text-[#47554E] hover:bg-[#EEF2EC] hover:text-[#141E19]"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#134E3A]" aria-hidden="true" />
                    {isSr ? 'Već je instalirano — sakrij dugme' : 'Already installed — hide button'}
                  </button>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )
      : null;

  const installLabel = isSr ? 'Instalacija' : 'Install';

  return (
    <>
      <button
        type="button"
        onClick={handleTriggerInstall}
        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#134E3A]/30 bg-[#EEF2EC] px-2.5 py-1.5 text-xs font-semibold text-[#134E3A] transition-colors hover:bg-[#E1E9DF] whitespace-nowrap shrink-0"
      >
        {isPresentationMode ? (
          <QrCode className="h-3.5 w-3.5" aria-hidden="true" />
        ) : (
          <Download className="h-3.5 w-3.5" aria-hidden="true" />
        )}
        <span>{installLabel}</span>
      </button>
      {modalNode}
    </>
  );
};
