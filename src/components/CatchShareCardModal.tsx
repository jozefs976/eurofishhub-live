import React, { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import {
  Check,
  Copy,
  Download,
  Lock,
  Share2,
  X,
} from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import { translateSpecies } from '../i18n/translations';
import { CatchEntry, LangRecord } from '../types/fishing';

interface CatchShareCardModalProps {
  catchEntry: CatchEntry | null;
  onClose: () => void;
  publicAppUrl?: string;
}

const SHARE_COPY: LangRecord<
  {
    title: string;
    subtitle: string;
    downloadPng: string;
    shareNative: string;
    copyLink: string;
    copied: string;
    gpsHiddenNote: string;
    shareSocialLabel: string;
    tiktokHint: string;
    ytHint: string;
  }
> = {
  sr: {
    title: 'Kartica ulova (EuroFishHub + QR)',
    subtitle: 'Spremna viralna kartica za deljenje na mrežama — sa logom, podacima ulova i QR kodom.',
    downloadPng: 'Preuzmi sliku (.PNG)',
    shareNative: 'Podeli direktno',
    copyLink: 'Kopiraj link',
    copied: 'Kopirano!',
    gpsHiddenNote: 'Tačne GPS koordinate su sakrivene radi privatnosti mesta.',
    shareSocialLabel: 'Brzo deljenje na mreže:',
    tiktokHint: 'Preuzmi .PNG karticu i ubaci u TikTok objavu ili Story (link je kopiran).',
    ytHint: 'Preuzmi .PNG karticu za YouTube Community / Shorts opis (link je kopiran).',
  },
  en: {
    title: 'Catch Card (EuroFishHub + QR)',
    subtitle: 'Ready-to-share catch card with branding, stats, and scannable QR code.',
    downloadPng: 'Download Image (.PNG)',
    shareNative: 'Share Directly',
    copyLink: 'Copy Link',
    copied: 'Copied!',
    gpsHiddenNote: 'Exact GPS coordinates are hidden to protect your secret spot.',
    shareSocialLabel: 'Quick social share:',
    tiktokHint: 'Download the .PNG card and post to TikTok (link copied to clipboard).',
    ytHint: 'Download the .PNG card for YouTube Community / Shorts (link copied).',
  },
  de: {
    title: 'Fangkarte (EuroFishHub + QR)',
    subtitle: 'Fertige Fangkarte zum Teilen mit Logo, Fangdaten und QR-Code.',
    downloadPng: 'Bild laden (.PNG)',
    shareNative: 'Direkt teilen',
    copyLink: 'Link kopieren',
    copied: 'Kopiert!',
    gpsHiddenNote: 'Genaue GPS-Koordinaten sind zum Schutz des Spots ausgeblendet.',
    shareSocialLabel: 'Schnell teilen:',
    tiktokHint: 'Lade die .PNG-Karte herunter und teile sie auf TikTok (Link kopiert).',
    ytHint: 'Lade die .PNG-Karte für YouTube Community / Shorts herunter (Link kopiert).',
  },
  sk: {
    title: 'Karta úlovku (EuroFishHub + QR)',
    subtitle: 'Pripravená karta na zdieľanie s logom, údajmi úlovku a QR kódom.',
    downloadPng: 'Stiahnuť obrázok (.PNG)',
    shareNative: 'Zdieľať priamo',
    copyLink: 'Kopírovať odkaz',
    copied: 'Skopírované!',
    gpsHiddenNote: 'Presné GPS súradnice sú skryté kvôli súkromiu miesta.',
    shareSocialLabel: 'Rýchle zdieľanie:',
    tiktokHint: 'Stiahnite .PNG kartu a nahrajte ju na TikTok (odkaz bol skopírovaný).',
    ytHint: 'Stiahnite .PNG kartu pre YouTube Community / Shorts (odkaz skopírovaný).',
  },
  hu: {
    title: 'Fogási kártya (EuroFishHub + QR)',
    subtitle: 'Megosztható fogási kártya logóval, adatokkal és QR-kóddal.',
    downloadPng: 'Kép letöltése (.PNG)',
    shareNative: 'Közvetlen megosztás',
    copyLink: 'Link másolása',
    copied: 'Másolva!',
    gpsHiddenNote: 'A pontos GPS-koordináták el vannak rejtve a hely védelme érdekében.',
    shareSocialLabel: 'Gyors megosztás:',
    tiktokHint: 'Töltsd le a .PNG kártyát és oszd meg TikTokon (link vágólapra másolva).',
    ytHint: 'Töltsd le a .PNG kártyát YouTube-ra (link vágólapra másolva).',
  },
  fr: {
    title: 'Carte de prise (EuroFishHub + QR)',
    subtitle: 'Carte prête à partager avec logo, détails de prise et code QR.',
    downloadPng: 'Télécharger (.PNG)',
    shareNative: 'Partager',
    copyLink: 'Copier le lien',
    copied: 'Copié !',
    gpsHiddenNote: 'Les coordonnées GPS exactes sont masquées pour préserver le spot.',
    shareSocialLabel: 'Partage rapide :',
    tiktokHint: 'Téléchargez la carte .PNG pour TikTok (lien copié).',
    ytHint: 'Téléchargez la carte .PNG pour YouTube (lien copié).',
  },
  es: {
    title: 'Tarjeta de captura (EuroFishHub + QR)',
    subtitle: 'Tarjeta lista para compartir con logotipo, datos y código QR.',
    downloadPng: 'Descargar (.PNG)',
    shareNative: 'Compartir',
    copyLink: 'Copiar enlace',
    copied: '¡Copiado!',
    gpsHiddenNote: 'Las coordenadas GPS exactas están ocultas por privacidad.',
    shareSocialLabel: 'Compartir rápido:',
    tiktokHint: 'Descarga la tarjeta .PNG para TikTok (enlace copiado).',
    ytHint: 'Descarga la tarjeta .PNG para YouTube (enlace copiado).',
  },
  it: {
    title: 'Scheda cattura (EuroFishHub + QR)',
    subtitle: 'Scheda pronta per la condivisione con logo, dettagli e codice QR.',
    downloadPng: 'Scarica (.PNG)',
    shareNative: 'Condividi',
    copyLink: 'Copia link',
    copied: 'Copiato!',
    gpsHiddenNote: 'Coordinate GPS esatte nascoste per proteggere lo spot.',
    shareSocialLabel: 'Condivisione rapida:',
    tiktokHint: 'Scarica la scheda .PNG per TikTok (link copiato).',
    ytHint: 'Scarica la scheda .PNG per YouTube (link copiato).',
  },
  other: {
    title: 'Catch Card (EuroFishHub + QR)',
    subtitle: 'Ready-to-share catch card with branding, stats, and scannable QR code.',
    downloadPng: 'Download Image (.PNG)',
    shareNative: 'Share Directly',
    copyLink: 'Copy Link',
    copied: 'Copied!',
    gpsHiddenNote: 'Exact GPS coordinates are hidden to protect your secret spot.',
    shareSocialLabel: 'Quick social share:',
    tiktokHint: 'Download the .PNG card and post to TikTok (link copied).',
    ytHint: 'Download the .PNG card for YouTube (link copied).',
  },
};

function loadImg(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

export const CatchShareCardModal: React.FC<CatchShareCardModalProps> = ({
  catchEntry,
  onClose,
  publicAppUrl,
}) => {
  const { lang, locale } = useI18n();
  const cp = SHARE_COPY[lang] || SHARE_COPY.en;
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [cardDataUrl, setCardDataUrl] = useState<string>('');
  const [copied, setCopied] = useState(false);
  const [socialToast, setSocialToast] = useState<string | null>(null);

  const shareUrl =
    (publicAppUrl && publicAppUrl.trim()) ||
    (typeof window !== 'undefined' ? window.location.origin : 'https://eurofishhub.com');

  useEffect(() => {
    if (!catchEntry) return;
    let cancelled = false;

    const renderCard = async () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const W = 900;
      const H = 1120;
      canvas.width = W;
      canvas.height = H;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Background
      ctx.fillStyle = '#0F3B2C';
      ctx.fillRect(0, 0, W, H);

      // Subtle accent header strip
      ctx.fillStyle = '#134E3A';
      ctx.fillRect(0, 0, W, 130);
      ctx.fillStyle = '#D97706';
      ctx.fillRect(0, 126, W, 4);

      // Brand header text
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 40px system-ui, -apple-system, sans-serif';
      ctx.fillText('EuroFishHub', 44, 68);
      ctx.fillStyle = '#BFE3D2';
      ctx.font = '600 20px system-ui, -apple-system, sans-serif';
      ctx.fillText('KARTICA ULOVA · CATCH CARD', 44, 102);

      // Date badge top-right
      const dateStr = new Date(catchEntry.caughtAt).toLocaleDateString(locale, {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      });
      ctx.fillStyle = '#FDE68A';
      ctx.font = 'bold 24px monospace';
      ctx.textAlign = 'right';
      ctx.fillText(dateStr, W - 44, 76);
      ctx.textAlign = 'left';

      // Photo area
      const photoX = 44;
      const photoY = 162;
      const photoW = W - 88;
      const photoH = 470;
      ctx.fillStyle = '#183D2F';
      ctx.fillRect(photoX, photoY, photoW, photoH);

      if (catchEntry.photoDataUrl) {
        const photoImg = await loadImg(catchEntry.photoDataUrl);
        if (photoImg && !cancelled) {
          const scale = Math.max(photoW / photoImg.width, photoH / photoImg.height);
          const drawW = photoImg.width * scale;
          const drawH = photoImg.height * scale;
          const dx = photoX + (photoW - drawW) / 2;
          const dy = photoY + (photoH - drawH) / 2;
          ctx.save();
          ctx.beginPath();
          ctx.rect(photoX, photoY, photoW, photoH);
          ctx.clip();
          ctx.drawImage(photoImg, dx, dy, drawW, drawH);
          ctx.restore();
        }
      } else {
        ctx.fillStyle = '#9BB8AA';
        ctx.font = 'bold 34px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(translateSpecies(catchEntry.species, lang), W / 2, photoY + photoH / 2);
        ctx.textAlign = 'left';
      }

      // Main card info box
      const boxY = 660;
      ctx.fillStyle = '#F7F8F5';
      ctx.fillRect(44, boxY, W - 88, 250);

      const speciesTitle = translateSpecies(catchEntry.species, lang);
      ctx.fillStyle = '#141E19';
      ctx.font = 'bold 42px system-ui, -apple-system, sans-serif';
      ctx.fillText(speciesTitle.slice(0, 28), 72, boxY + 62);

      // Stats pills
      ctx.fillStyle = '#134E3A';
      ctx.font = 'bold 34px monospace';
      const weightText = `${catchEntry.weightKg.toFixed(2)} kg`;
      const lengthText = catchEntry.lengthCm ? `  ·  ${catchEntry.lengthCm} cm` : '';
      ctx.fillText(`${weightText}${lengthText}`, 72, boxY + 114);

      ctx.fillStyle = '#47554E';
      ctx.font = '600 22px system-ui, sans-serif';
      const locLine = catchEntry.hideExactGps
        ? `${catchEntry.locationName || 'Tajna lokacija'} (GPS sakriven)`
        : catchEntry.locationName || 'EuroFishHub voda';
      ctx.fillText(`Lokacija: ${locLine.slice(0, 48)}`, 72, boxY + 162);

      const baitLine = [
        catchEntry.baitUsed ? `Mamac: ${catchEntry.baitUsed}` : null,
        catchEntry.rigSystem ? `Sistem: ${catchEntry.rigSystem}` : null,
      ]
        .filter(Boolean)
        .join('  ·  ');
      if (baitLine) {
        ctx.fillText(baitLine.slice(0, 56), 72, boxY + 198);
      }

      if (catchEntry.released) {
        ctx.fillStyle = '#0F766E';
        ctx.font = 'bold 20px system-ui, sans-serif';
        ctx.fillText('CATCH & RELEASE · VRAĆENA U VODU', 72, boxY + 232);
      }

      // Footer with QR Code
      const qrDataUrl = await QRCode.toDataURL(shareUrl, {
        width: 150,
        margin: 1,
        color: { dark: '#141E19', light: '#FFFFFF' },
      });
      const qrImg = await loadImg(qrDataUrl);
      if (qrImg && !cancelled) {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(W - 44 - 166, 932, 166, 152);
        ctx.drawImage(qrImg, W - 44 - 158, 938, 140, 140);
      }

      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 24px system-ui, sans-serif';
      ctx.fillText('Skeniraj QR kod za EuroFishHub', 44, 984);
      ctx.fillStyle = '#BFE3D2';
      ctx.font = '500 20px monospace';
      ctx.fillText(shareUrl.replace(/^https?:\/\//, '').slice(0, 44), 44, 1020);
      ctx.fillStyle = '#FDE68A';
      ctx.font = '600 18px system-ui, sans-serif';
      ctx.fillText('Vodostaji · Prognoza · Dnevnik · Takmičenja', 44, 1058);

      if (!cancelled) {
        setCardDataUrl(canvas.toDataURL('image/png'));
      }
    };

    void renderCard();
    return () => {
      cancelled = true;
    };
  }, [catchEntry, lang, locale, shareUrl]);

  if (!catchEntry) return null;

  const handleDownload = () => {
    if (!cardDataUrl) return;
    const link = document.createElement('a');
    link.href = cardDataUrl;
    link.download = `eurofishhub-ulov-${catchEntry.species.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.png`;
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const handleCopy = async () => {
    const text = `EuroFishHub ulov: ${translateSpecies(catchEntry.species, lang)} (${catchEntry.weightKg} kg) — ${shareUrl}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // ignore
    }
  };

  const handleNativeShare = async () => {
    const title = `EuroFishHub · ${translateSpecies(catchEntry.species, lang)} (${catchEntry.weightKg} kg)`;
    try {
      if (navigator.share) {
        await navigator.share({ title, text: title, url: shareUrl });
        return;
      }
    } catch {
      // fallback to copy
    }
    await handleCopy();
  };

  const fbShareHref = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3 sm:p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
    >
      <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#DDE3DA] bg-white p-4 sm:p-5 shadow-xl space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="font-display text-base sm:text-lg font-bold text-[#141E19]">
              {cp.title}
            </h2>
            <p className="text-xs text-[#5C6B63]">{cp.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-xl border border-[#DDE3DA] p-2 text-[#47554E] hover:bg-[#F7F8F5]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {catchEntry.hideExactGps && (
          <div className="flex items-center gap-2 rounded-xl border border-[#134E3A]/25 bg-[#EEF2EC] px-3 py-2 text-xs font-semibold text-[#134E3A]">
            <Lock className="h-3.5 w-3.5 shrink-0" />
            <span>{cp.gpsHiddenNote}</span>
          </div>
        )}

        <canvas ref={canvasRef} className="hidden" />

        {cardDataUrl && (
          <div className="overflow-hidden rounded-xl border border-[#DDE3DA] bg-[#0F3B2C]">
            <img
              src={cardDataUrl}
              alt={catchEntry.species}
              className="mx-auto max-h-[380px] w-auto object-contain"
            />
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex flex-1 min-h-[42px] items-center justify-center gap-2 rounded-xl bg-[#134E3A] px-4 py-2 text-xs font-bold text-white hover:bg-[#0F3B2C]"
          >
            <Download className="h-4 w-4" />
            {cp.downloadPng}
          </button>
          <button
            type="button"
            onClick={() => void handleNativeShare()}
            className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl bg-[#D97706] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#B45309]"
          >
            <Share2 className="h-4 w-4" />
            {cp.shareNative}
          </button>
          <button
            type="button"
            onClick={() => void handleCopy()}
            className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 py-2 text-xs font-semibold text-[#141E19] hover:bg-[#EEF2EC]"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-[#134E3A]" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? cp.copied : cp.copyLink}
          </button>
        </div>

        <div className="rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] p-3 space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#5C6B63]">
            {cp.shareSocialLabel}
          </p>
          <div className="flex flex-wrap gap-2">
            <a
              href={fbShareHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-[#1877F2] px-3 py-1.5 text-xs font-bold text-white hover:opacity-90"
            >
              Facebook
            </a>
            <button
              type="button"
              onClick={() => {
                void handleCopy();
                setSocialToast(cp.tiktokHint);
              }}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-[#111827] px-3 py-1.5 text-xs font-bold text-white hover:opacity-90"
            >
              TikTok
            </button>
            <button
              type="button"
              onClick={() => {
                void handleCopy();
                setSocialToast(cp.ytHint);
              }}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-[#DC2626] px-3 py-1.5 text-xs font-bold text-white hover:opacity-90"
            >
              YouTube
            </button>
          </div>
          {socialToast && (
            <p className="text-[11px] font-medium text-[#134E3A]">{socialToast}</p>
          )}
        </div>
      </div>
    </div>
  );
};
