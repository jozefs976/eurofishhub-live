import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import QRCode from 'qrcode';
import {
  Check,
  Compass,
  Copy,
  Fish,
  Map as MapIcon,
  QrCode,
  Smartphone,
  Trophy,
  Users,
  X,
} from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import { ActiveTab } from '../types/fishing';

export const DEFAULT_PUBLIC_APP_URL =
  'https://ais-pre-pr7pog7yewmiingkde7qto-4400616771.europe-west1.run.app';

export function resolveEffectivePublicQrUrl(publicAppUrl?: string): string {
  const customBase = (publicAppUrl || '').trim().replace(/\/+$/, '');
  if (/^https?:\/\/[^\s]+$/i.test(customBase)) {
    return customBase;
  }
  if (typeof window !== 'undefined') {
    const host = window.location.hostname.toLowerCase();
    const isLocalHost =
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host === '0.0.0.0' ||
      host.endsWith('.local') ||
      window.location.protocol === 'file:';
    if (!isLocalHost && /^https?:$/i.test(window.location.protocol)) {
      return `${window.location.origin}${window.location.pathname}`.replace(/\/+$/, '');
    }
  }
  return DEFAULT_PUBLIC_APP_URL;
}

interface PhoneShowcaseModalProps {
  isOpen: boolean;
  initialMode?: 'qr' | 'phone';
  onClose: () => void;
  publicAppUrl?: string;
  isPresentationMode?: boolean;
  currentTab?: ActiveTab;
}

export const PhoneShowcaseModal: React.FC<PhoneShowcaseModalProps> = ({
  isOpen,
  initialMode = 'qr',
  onClose,
  publicAppUrl,
  isPresentationMode = false,
  currentTab = 'prognoza',
}) => {
  const { lang } = useI18n();
  const isSr = lang === 'sr';

  const [mode, setMode] = useState<'qr' | 'phone'>(initialMode);
  const [customQrUrl, setCustomQrUrl] = useState('');
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [copied, setCopied] = useState(false);
  const [phoneTab, setPhoneTab] = useState<ActiveTab>(currentTab);

  useEffect(() => {
    if (isOpen) {
      setMode(initialMode);
      setPhoneTab(currentTab);
      setCustomQrUrl(resolveEffectivePublicQrUrl(publicAppUrl));
    }
  }, [isOpen, initialMode, publicAppUrl, currentTab]);

  const effectiveQrUrl = useMemo(() => {
    const trimmed = customQrUrl.trim().replace(/\/+$/, '');
    const base = /^https?:\/\/[^\s]+$/i.test(trimmed)
      ? trimmed
      : resolveEffectivePublicQrUrl(publicAppUrl);
    return `${base}${base.includes('?') ? '&' : '?'}install=1`;
  }, [customQrUrl, publicAppUrl]);

  useEffect(() => {
    if (!isOpen || !effectiveQrUrl) return;
    QRCode.toDataURL(effectiveQrUrl, {
      width: 300,
      margin: 2,
      color: { dark: '#134E3A', light: '#FFFFFF' },
    })
      .then(setQrDataUrl)
      .catch(() => setQrDataUrl(''));
  }, [isOpen, effectiveQrUrl]);

  const phoneIframeSrc = useMemo(() => {
    if (typeof window === 'undefined') return '';
    const url = new URL(window.location.href);
    url.searchParams.set('phonePreview', '1');
    url.searchParams.set('tab', phoneTab);
    if (isPresentationMode) {
      url.searchParams.set('presentation', '1');
    }
    return url.toString();
  }, [phoneTab, isPresentationMode]);

  if (!isOpen || typeof document === 'undefined') return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(effectiveQrUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard restriction
    }
  };

  const quickTabs: { id: ActiveTab; label: string; icon: React.ReactNode }[] = [
    {
      id: 'prognoza',
      label: isSr ? 'Prognoza i vodostaj' : 'Forecast & Water',
      icon: <Compass className="h-4 w-4" aria-hidden="true" />,
    },
    {
      id: 'mape',
      label: isSr ? 'GPS Mapa i tačke' : 'GPS Map & Spots',
      icon: <MapIcon className="h-4 w-4" aria-hidden="true" />,
    },
    {
      id: 'dnevnik',
      label: isSr ? 'Dnevnik ulova' : 'Catch Diary',
      icon: <Fish className="h-4 w-4" aria-hidden="true" />,
    },
    {
      id: 'takmicenja',
      label: isSr ? 'Takmičenja i reviri' : 'Competitions & Waters',
      icon: <Trophy className="h-4 w-4" aria-hidden="true" />,
    },
    {
      id: 'udruzenje',
      label: isSr ? 'Udruženja i savezi' : 'Clubs & Federations',
      icon: <Users className="h-4 w-4" aria-hidden="true" />,
    },
  ];

  return createPortal(
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center bg-[#0B1712]/80 backdrop-blur-sm p-3 sm:p-5"
      onClick={onClose}
    >
      <div
        className="flex max-h-[92dvh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl border border-[#DDE3DA] bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Presentation Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EEF2EC] bg-[#F7F8F5] px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#134E3A] text-white">
              {mode === 'qr' ? (
                <QrCode className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Smartphone className="h-5 w-5" aria-hidden="true" />
              )}
            </div>
            <div>
              <h2 className="font-display text-sm sm:text-base font-bold text-[#141E19]">
                {isSr
                  ? 'Prezentacija aplikacije — QR kod i prikaz na telefonu'
                  : 'App Presentation — QR Code & Live Phone View'}
              </h2>
              <p className="text-[11px] text-[#5C6B63]">
                {isSr
                  ? 'Prvo predstavi sajt, zatim publika skenira QR kod i gleda kako radi na telefonu'
                  : 'Present the web platform, let the audience scan the QR code, then demo live on mobile'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="inline-flex rounded-xl border border-[#DDE3DA] bg-white p-1">
              <button
                type="button"
                onClick={() => setMode('qr')}
                className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-3 text-xs font-bold transition-colors ${
                  mode === 'qr'
                    ? 'bg-[#134E3A] text-white'
                    : 'text-[#47554E] hover:bg-[#F7F8F5]'
                }`}
              >
                <QrCode className="h-3.5 w-3.5" aria-hidden="true" />
                {isSr ? '1. Veliki QR kod' : '1. Big QR Code'}
              </button>
              <button
                type="button"
                onClick={() => setMode('phone')}
                className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-3 text-xs font-bold transition-colors ${
                  mode === 'phone'
                    ? 'bg-[#134E3A] text-white'
                    : 'text-[#47554E] hover:bg-[#F7F8F5]'
                }`}
              >
                <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
                {isSr ? '2. Prikaz na telefonu uživo' : '2. Live Phone Demo'}
              </button>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label={isSr ? 'Zatvori' : 'Close'}
              className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-xl text-[#47554E] hover:bg-[#EEF2EC]"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          {mode === 'qr' ? (
            <div className="mx-auto grid max-w-4xl grid-cols-1 items-center gap-6 md:grid-cols-2">
              <div className="flex flex-col items-center rounded-3xl border-2 border-[#134E3A]/20 bg-[#F7F8F5] p-6 text-center">
                {qrDataUrl ? (
                  <img
                    src={qrDataUrl}
                    alt={isSr ? 'QR kod za otvaranje i instalaciju EuroFishHub aplikacije' : 'QR code to open and install EuroFishHub'}
                    className="h-64 w-64 rounded-2xl bg-white p-3 shadow-md"
                  />
                ) : (
                  <div className="flex h-64 w-64 items-center justify-center rounded-2xl bg-white text-xs text-[#5C6B63]">
                    QR...
                  </div>
                )}
                <p className="mt-3 text-sm font-bold text-[#141E19]">
                  {isSr ? 'Skeniraj kamerom telefona' : 'Scan with your phone camera'}
                </p>
                <p className="mt-1 break-all font-mono text-[11px] text-[#5C6B63]">
                  {effectiveQrUrl}
                </p>
                <div className="mt-3 flex flex-wrap justify-center gap-2">
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#DDE3DA] bg-white px-3.5 text-xs font-semibold text-[#141E19] hover:bg-[#EEF2EC]"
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
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <span className="inline-block rounded-lg bg-[#EEF2EC] px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-[#134E3A]">
                    {isSr ? 'Instalacija bez prodavnice (15 sekundi)' : 'Direct install without app store (15s)'}
                  </span>
                  <h3 className="mt-2 font-display text-xl font-bold text-[#141E19]">
                    {isSr ? 'EuroFishHub na svakom telefonu' : 'EuroFishHub on every smartphone'}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#47554E]">
                    {isSr
                      ? 'Radi na Android i iPhone uređajima bez zauzimanja memorije i bez skidanja fajlova — otvara se direktno kao aplikacija na početnom ekranu i čuva dozvolu i mape i kad nema signala na vodi.'
                      : 'Works on Android and iPhone without store downloads — installs right to the home screen and keeps permits and maps accessible on the water.'}
                  </p>
                </div>

                <ol className="space-y-2.5 rounded-2xl border border-[#DDE3DA] bg-[#F7F8F5] p-4 text-xs text-[#2B3831]">
                  <li className="flex gap-2.5">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-[#134E3A] font-mono text-[11px] font-bold text-white">
                      1
                    </span>
                    <span>
                      {isSr
                        ? 'Uperi kameru telefona u QR kod na ekranu i dodirni link koji se pojavi.'
                        : 'Point your phone camera at the QR code and tap the link.'}
                    </span>
                  </li>
                  <li className="flex gap-2.5">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-[#134E3A] font-mono text-[11px] font-bold text-white">
                      2
                    </span>
                    <span>
                      {isSr
                        ? 'Na Androidu klikni „Instaliraj aplikaciju“ (Chrome), a na iPhone-u „Podeli → Dodaj na početni ekran“ (Safari).'
                        : 'On Android tap Install App (Chrome), on iPhone tap Share → Add to Home Screen (Safari).'}
                    </span>
                  </li>
                  <li className="flex gap-2.5">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-[#134E3A] font-mono text-[11px] font-bold text-white">
                      3
                    </span>
                    <span>
                      {isSr
                        ? 'Ikonica EuroFishHub ostaje na ekranu telefona — spremna za upotrebu na vodi.'
                        : 'The EuroFishHub icon stays on your home screen — ready on the water.'}
                    </span>
                  </li>
                </ol>

                {isPresentationMode && (
                  <div className="rounded-2xl border border-[#DDE3DA] bg-white p-3.5 space-y-1.5">
                    <label
                      htmlFor="presentation-qr-url"
                      className="block text-[11px] font-bold text-[#47554E]"
                    >
                      {isSr
                        ? 'Adresa sajta u QR kodu (možeš uneti svoj konačan domen):'
                        : 'Website URL encoded in QR (editable for custom domain):'}
                    </label>
                    <input
                      id="presentation-qr-url"
                      type="url"
                      value={customQrUrl}
                      onChange={(e) => setCustomQrUrl(e.target.value)}
                      placeholder="https://eurofishhub.com"
                      className="min-h-[38px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 font-mono text-xs text-[#141E19]"
                    />
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => setMode('phone')}
                  className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-[#134E3A] px-4 text-sm font-bold text-white shadow-sm hover:bg-[#0F3F2F]"
                >
                  <Smartphone className="h-4 w-4" aria-hidden="true" />
                  {isSr
                    ? 'Prikaži sada kako aplikacija izgleda na telefonu →'
                    : 'Show live mobile app preview now →'}
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,410px)_1fr]">
              {/* Realistic Interactive Smartphone Frame */}
              <div className="mx-auto flex flex-col items-center">
                <div className="relative rounded-[44px] border-[10px] border-[#141E19] bg-[#141E19] shadow-2xl">
                  {/* Top speaker notch */}
                  <div className="mx-auto mb-1.5 mt-1 h-4 w-28 rounded-full bg-[#24322B]" />
                  <div className="h-[640px] w-[340px] sm:h-[680px] sm:w-[375px] overflow-hidden rounded-[32px] bg-[#F7F8F5]">
                    {phoneIframeSrc && (
                      <iframe
                        key={phoneIframeSrc}
                        src={phoneIframeSrc}
                        title={isSr ? 'Prikaz EuroFishHub aplikacije na telefonu' : 'EuroFishHub Mobile Preview'}
                        className="h-full w-full border-0 bg-white"
                      />
                    )}
                  </div>
                  {/* Home indicator bar */}
                  <div className="mx-auto mt-2 mb-1 h-1 w-28 rounded-full bg-white/40" />
                </div>
              </div>

              {/* Presenter Guide & Quick Mobile Jump Controls */}
              <div className="space-y-4">
                <div className="rounded-2xl border border-[#DDE3DA] bg-[#F7F8F5] p-4 space-y-2">
                  <h3 className="font-display text-base font-bold text-[#141E19]">
                    {isSr
                      ? 'Živi prikaz na telefonu — interaktivno testiranje'
                      : 'Live Mobile View — Interactive Demo'}
                  </h3>
                  <p className="text-xs leading-relaxed text-[#47554E]">
                    {isSr
                      ? 'Ekran telefona sa leve strane je potpuno interaktivan: skroluj, dodiruj donju navigaciju, dodaj probni ulov, otvori GPS mapu ili digitalnu dozvolu baš onako kako ribolovac koristi aplikaciju na vodi.'
                      : 'The phone screen on the left is fully interactive: scroll, tap bottom navigation, log a catch, open GPS maps, or inspect a digital license just like an angler on the water.'}
                  </p>
                </div>

                <div className="space-y-2">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#5C6B63]">
                    {isSr ? 'Brzi skok na ekran u telefonu:' : 'Quick jump inside phone:'}
                  </p>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {quickTabs.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setPhoneTab(item.id)}
                        className={`inline-flex min-h-[42px] items-center gap-2 rounded-xl border px-3.5 text-xs font-semibold transition-colors ${
                          phoneTab === item.id
                            ? 'border-[#134E3A] bg-[#134E3A] text-white'
                            : 'border-[#DDE3DA] bg-white text-[#141E19] hover:bg-[#EEF2EC]'
                        }`}
                      >
                        {item.icon}
                        <span>{item.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl border border-[#DDE3DA] bg-white p-4 space-y-2">
                  <p className="text-xs font-bold text-[#141E19]">
                    {isSr ? 'Šta ribolovci najčešće koriste na telefonu:' : 'Key mobile features for anglers:'}
                  </p>
                  <ul className="space-y-1.5 text-xs text-[#47554E] list-disc pl-4">
                    <li>
                      {isSr
                        ? 'Donja navigacija jednom rukom — Prognoza, Mapa, Dnevnik i brzi + Ulov.'
                        : 'One-handed bottom navigation — Forecast, Map, Diary, and quick + Catch.'}
                    </li>
                    <li>
                      {isSr
                        ? 'Digitalna dozvola i članska karta sa QR kodom za brzu kontrolu ribočuvara.'
                        : 'Digital license and membership card with QR code for instant warden verification.'}
                    </li>
                    <li>
                      {isSr
                        ? 'SOS dugme, prijava krivolova sa GPS koordinatama i režim „Na vodi“.'
                        : 'SOS alert, GPS poaching report, and bankside Field Mode.'}
                    </li>
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => setMode('qr')}
                  className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl border border-[#134E3A]/35 bg-[#EEF2EC] px-4 text-xs font-bold text-[#134E3A] hover:bg-[#DDE7E0]"
                >
                  <QrCode className="h-4 w-4" aria-hidden="true" />
                  {isSr ? '← Nazad na veliki QR kod za skeniranje' : '← Back to big QR code'}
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
