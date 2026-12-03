import React, { useCallback, useEffect, useRef, useState } from 'react';
import jsQR from 'jsqr';
import {
  Camera,
  CheckCircle2,
  QrCode,
  RefreshCw,
  ShieldCheck,
  Upload,
  X,
} from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import { FishingLicense, LanguageCode } from '../types/fishing';

export interface ParsedQrLicense {
  rawText: string;
  licenseNumber: string;
  holderName: string;
  issuer: string;
  fishingArea: string;
  category: string;
  validUntil: string;
}

interface QrScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApplyToForm: (parsed: ParsedQrLicense) => void;
  onSaveDirectly: (license: Omit<FishingLicense, 'id'>) => Promise<void>;
}

const QR_UI: Record<
  LanguageCode,
  {
    title: string;
    subtitle: string;
    startingCam: string;
    camActiveHint: string;
    camError: string;
    uploadQrImage: string;
    previewTitle: string;
    rawLabel: string;
    licNo: string;
    holder: string;
    issuer: string;
    area: string;
    category: string;
    validUntil: string;
    fillForm: string;
    saveNow: string;
    saving: string;
    rescan: string;
    noQrInImage: string;
    close: string;
  }
> = {
  sr: {
    title: 'Skeniraj QR kod dozvole',
    subtitle: 'Usmjeri kameru ka QR kodu na ribolovačkoj dozvoli ili otpremi sliku QR koda.',
    startingCam: 'Pokretanje kamere...',
    camActiveHint: 'Drži QR kod mirno unutar okvira — očitavanje je automatsko.',
    camError: 'Kamera nije dostupna ili je dozvola odbijena. Možeš učitati sliku QR koda ispod.',
    uploadQrImage: 'Učitaj sliku sa QR kodom',
    previewTitle: 'Očitani podaci sa QR koda',
    rawLabel: 'Sirovi sadržaj koda',
    licNo: 'Broj dozvole',
    holder: 'Nosilac',
    issuer: 'Izdavalac',
    area: 'Ribolovno područje',
    category: 'Kategorija',
    validUntil: 'Važi do',
    fillForm: 'Popuni formu',
    saveNow: 'Sačuvaj odmah',
    saving: 'Čuvam...',
    rescan: 'Skeniraj ponovo',
    noQrInImage: 'Nije pronađen važeći QR kod na slici. Pokušaj sa jasnijom fotografijom.',
    close: 'Zatvori',
  },
  en: {
    title: 'Scan License QR Code',
    subtitle: 'Point your camera at the QR code on your fishing license or upload a QR image.',
    startingCam: 'Starting camera...',
    camActiveHint: 'Hold the QR code steady inside the frame — detection is automatic.',
    camError: 'Camera unavailable or permission denied. Upload a QR image below instead.',
    uploadQrImage: 'Upload QR code image',
    previewTitle: 'Scanned QR License Data',
    rawLabel: 'Raw QR payload',
    licNo: 'License No.',
    holder: 'Holder',
    issuer: 'Issuer',
    area: 'Fishing area',
    category: 'Category',
    validUntil: 'Valid until',
    fillForm: 'Fill Form',
    saveNow: 'Save Directly',
    saving: 'Saving...',
    rescan: 'Scan Again',
    noQrInImage: 'No valid QR code found in this image. Try a sharper photo.',
    close: 'Close',
  },
  de: {
    title: 'QR-Code des Fischereischeins scannen',
    subtitle: 'Kamera auf den QR-Code richten oder ein Bild des QR-Codes hochladen.',
    startingCam: 'Kamera wird gestartet...',
    camActiveHint: 'QR-Code ruhig in den Rahmen halten — automatische Erkennung.',
    camError: 'Kamera nicht verfügbar oder blockiert. Lade stattdessen ein Bild hoch.',
    uploadQrImage: 'QR-Code-Bild hochladen',
    previewTitle: 'Erkannte QR-Daten',
    rawLabel: 'QR-Rohdaten',
    licNo: 'Schein-Nr.',
    holder: 'Inhaber',
    issuer: 'Aussteller',
    area: 'Gewässer / Gebiet',
    category: 'Kategorie',
    validUntil: 'Gültig bis',
    fillForm: 'Formular ausfüllen',
    saveNow: 'Direkt speichern',
    saving: 'Speichere...',
    rescan: 'Erneut scannen',
    noQrInImage: 'Kein gültiger QR-Code im Bild gefunden.',
    close: 'Schließen',
  },
  sk: {
    title: 'Naskenovať QR kód povolenia',
    subtitle: 'Namierte kameru na QR kód rybárskeho povolenia alebo nahrajte obrázok.',
    startingCam: 'Spúšťam kameru...',
    camActiveHint: 'Držte QR kód pokojne v rámčeku — rozpoznanie prebieha automaticky.',
    camError: 'Kamera nie je dostupná alebo bola odmietnutá. Nahrajte obrázok QR kódu.',
    uploadQrImage: 'Nahrať obrázok QR kódu',
    previewTitle: 'Načítané údaje z QR kódu',
    rawLabel: 'Obsah QR kódu',
    licNo: 'Číslo povolenia',
    holder: 'Držiteľ',
    issuer: 'Vydavateľ',
    area: 'Revír / oblasť',
    category: 'Kategória',
    validUntil: 'Platné do',
    fillForm: 'Vyplniť formulár',
    saveNow: 'Uložiť ihneď',
    saving: 'Ukladám...',
    rescan: 'Skenovať znova',
    noQrInImage: 'V obrázku sa nenašiel platný QR kód.',
    close: 'Zavrieť',
  },
  hu: {
    title: 'Engedély QR-kód beolvasása',
    subtitle: 'Irányítsd a kamerát a horgászengedély QR-kódjára vagy tölts fel képet.',
    startingCam: 'Kamera indítása...',
    camActiveHint: 'Tartsd stabilan a QR-kódot a kereten belül — automatikus beolvasás.',
    camError: 'A kamera nem érhető el vagy tiltva van. Tölts fel egy QR-kód képet.',
    uploadQrImage: 'QR-kód kép feltöltése',
    previewTitle: 'Beolvasott QR-adatok',
    rawLabel: 'QR nyers tartalom',
    licNo: 'Engedély száma',
    holder: 'Tulajdonos',
    issuer: 'Kibocsátó',
    area: 'Víztér / terület',
    category: 'Kategória',
    validUntil: 'Érvényes eddig',
    fillForm: 'Űrlap kitöltése',
    saveNow: 'Azonnali mentés',
    saving: 'Mentés...',
    rescan: 'Újraolvasás',
    noQrInImage: 'Nem található érvényes QR-kód a képen.',
    close: 'Bezárás',
  },
  fr: {
    title: 'Scanner le QR code du permis',
    subtitle: 'Pointez la caméra sur le QR code de votre carte de pêche ou importez une image.',
    startingCam: 'Démarrage de la caméra...',
    camActiveHint: 'Gardez le QR code dans le cadre — détection automatique.',
    camError: 'Caméra indisponible ou refusée. Importez une image du QR code ci-dessous.',
    uploadQrImage: 'Importer image QR code',
    previewTitle: 'Données du permis détectées',
    rawLabel: 'Contenu brut',
    licNo: 'N° permis',
    holder: 'Titulaire',
    issuer: 'Fédération',
    area: 'Secteur de pêche',
    category: 'Catégorie',
    validUntil: 'Valide jusqu’au',
    fillForm: 'Remplir le formulaire',
    saveNow: 'Enregistrer',
    saving: 'Enregistrement...',
    rescan: 'Rescanner',
    noQrInImage: 'Aucun QR code valide trouvé sur cette image.',
    close: 'Fermer',
  },
  es: {
    title: 'Escanear QR de licencia',
    subtitle: 'Apunta la cámara al QR de tu licencia de pesca o sube una imagen.',
    startingCam: 'Iniciando cámara...',
    camActiveHint: 'Mantén el QR estable dentro del recuadro — detección automática.',
    camError: 'Cámara no disponible o denegada. Sube una imagen QR abajo.',
    uploadQrImage: 'Subir imagen con QR',
    previewTitle: 'Datos de licencia detectados',
    rawLabel: 'Contenido QR',
    licNo: 'N.º licencia',
    holder: 'Titular',
    issuer: 'Emisor / Club',
    area: 'Zona de pesca',
    category: 'Categoría',
    validUntil: 'Válida hasta',
    fillForm: 'Rellenar formulario',
    saveNow: 'Guardar directo',
    saving: 'Guardando...',
    rescan: 'Escanear de nuevo',
    noQrInImage: 'No se encontró un QR válido en esta imagen.',
    close: 'Cerrar',
  },
  it: {
    title: 'Scansiona QR della licenza',
    subtitle: 'Punta la fotocamera sul QR della licenza di pesca o carica un’immagine.',
    startingCam: 'Avvio fotocamera...',
    camActiveHint: 'Tieni il QR fermo nel riquadro — lettura automatica.',
    camError: 'Fotocamera non disponibile o negata. Carica un’immagine QR qui sotto.',
    uploadQrImage: 'Carica immagine QR',
    previewTitle: 'Dati licenza rilevati',
    rawLabel: 'Contenuto QR',
    licNo: 'N° licenza',
    holder: 'Titolare',
    issuer: 'Ente / Associazione',
    area: 'Zona di pesca',
    category: 'Categoria',
    validUntil: 'Valida fino al',
    fillForm: 'Compila modulo',
    saveNow: 'Salva subito',
    saving: 'Salvataggio...',
    rescan: 'Scansiona ancora',
    noQrInImage: 'Nessun QR valido trovato nell’immagine.',
    close: 'Chiudi',
  },
  other: {
    title: 'Scan License QR Code',
    subtitle: 'Point your camera at the QR code on your fishing license or upload a QR image.',
    startingCam: 'Starting camera...',
    camActiveHint: 'Hold the QR code steady inside the frame — detection is automatic.',
    camError: 'Camera unavailable or permission denied. Upload a QR image below instead.',
    uploadQrImage: 'Upload QR code image',
    previewTitle: 'Scanned QR License Data',
    rawLabel: 'Raw QR payload',
    licNo: 'License No.',
    holder: 'Holder',
    issuer: 'Issuer',
    area: 'Fishing area',
    category: 'Category',
    validUntil: 'Valid until',
    fillForm: 'Fill Form',
    saveNow: 'Save Directly',
    saving: 'Saving...',
    rescan: 'Scan Again',
    noQrInImage: 'No valid QR code found in this image. Try a sharper photo.',
    close: 'Close',
  },
};

export function parseLicenseQrPayload(rawText: string): ParsedQrLicense {
  const clean = rawText.trim();
  const base: ParsedQrLicense = {
    rawText: clean,
    licenseNumber: '',
    holderName: '',
    issuer: '',
    fishingArea: '',
    category: '',
    validUntil: '',
  };

  // 1. JSON payload
  if (clean.startsWith('{') && clean.endsWith('}')) {
    try {
      const obj = JSON.parse(clean) as Record<string, unknown>;
      base.licenseNumber = String(
        obj.licenseNumber || obj.no || obj.broj || obj.number || obj.id || ''
      ).slice(0, 60);
      base.holderName = String(
        obj.holderName || obj.holder || obj.name || obj.ime || obj.vlasnik || ''
      ).slice(0, 100);
      base.issuer = String(obj.issuer || obj.izdavac || obj.club || '').slice(0, 120);
      base.fishingArea = String(obj.fishingArea || obj.area || obj.podrucje || obj.river || '').slice(0, 120);
      base.category = String(obj.category || obj.kategorija || '').slice(0, 80);
      base.validUntil = String(obj.validUntil || obj.valid || obj.vaziDo || '').slice(0, 40);
      if (base.licenseNumber || base.holderName) return base;
    } catch {
      // Ignore malformed JSON
    }
  }

  // 2. URL query params
  if (/^https?:\/\//i.test(clean)) {
    try {
      const url = new URL(clean);
      const p = url.searchParams;
      base.licenseNumber = (
        p.get('licenseNumber') || p.get('no') || p.get('broj') || p.get('id') || ''
      ).slice(0, 60);
      base.holderName = (
        p.get('holder') || p.get('holderName') || p.get('name') || p.get('ime') || ''
      ).slice(0, 100);
      base.issuer = (p.get('issuer') || p.get('izdavac') || '').slice(0, 120);
      base.fishingArea = (p.get('area') || p.get('fishingArea') || p.get('podrucje') || '').slice(0, 120);
      base.category = (p.get('category') || p.get('kategorija') || '').slice(0, 80);
      base.validUntil = (p.get('valid') || p.get('validUntil') || p.get('vazi') || '').slice(0, 40);
      if (base.licenseNumber || base.holderName) return base;
    } catch {
      // Ignore invalid URL
    }
  }

  // 3. Key-value lines (e.g. Ribolovački Duh format: No:, Holder:, Area:, Valid:)
  const lines = clean.split(/[\r\n;|]+/).map((l) => l.trim()).filter(Boolean);
  for (const line of lines) {
    const match = line.match(/^([^:=]+)\s*[:=]\s*(.+)$/);
    if (!match) continue;
    const key = match[1].trim().toLowerCase();
    const val = match[2].trim();
    if (!val || val === '-') continue;

    if (/(no|num|broj|serial|licen|dozvol|evid)/.test(key) && !base.licenseNumber) {
      base.licenseNumber = val.slice(0, 60);
    } else if (/(holder|name|ime|prezime|vlasnik|korisnik|ribolov)/.test(key) && !base.holderName) {
      base.holderName = val.slice(0, 100);
    } else if (/(issuer|izdav|udruz|savez|club)/.test(key) && !base.issuer) {
      base.issuer = val.slice(0, 120);
    } else if (/(area|podruc|reka|voda|revir|region)/.test(key) && !base.fishingArea) {
      base.fishingArea = val.slice(0, 120);
    } else if (/(categ|kategor|tip|type)/.test(key) && !base.category) {
      base.category = val.slice(0, 80);
    } else if (/(valid|vazi|rok|exp|datum|date)/.test(key) && !base.validUntil) {
      base.validUntil = val.slice(0, 40);
    }
  }

  // 4. Fallback if raw payload is just a license code / ID
  if (!base.licenseNumber) {
    const codeMatch = clean.match(/[A-Z]{1,4}[-/ ]?\d{3,10}(?:[-/]\d{2,4})?/);
    base.licenseNumber = (codeMatch ? codeMatch[0] : clean.slice(0, 40)).slice(0, 60);
  }
  const dateMatch = clean.match(/\b(\d{1,2}\.\d{1,2}\.\d{4}|\d{4}-\d{2}-\d{2})\b/);
  if (!base.validUntil && dateMatch) {
    base.validUntil = dateMatch[1];
  }

  return base;
}

export const QrScannerModal: React.FC<QrScannerModalProps> = ({
  isOpen,
  onClose,
  onApplyToForm,
  onSaveDirectly,
}) => {
  const { lang } = useI18n();
  const ui = QR_UI[lang] || QR_UI.sr;

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);

  const [camState, setCamState] = useState<'starting' | 'active' | 'error'>('starting');
  const [parsed, setParsed] = useState<ParsedQrLicense | null>(null);
  const [imageError, setImageError] = useState<string | null>(null);
  const [savingDirect, setSavingDirect] = useState(false);

  const stopCamera = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((tr) => tr.stop());
      streamRef.current = null;
    }
  }, []);

  const startCamera = useCallback(async () => {
    stopCamera();
    setParsed(null);
    setImageError(null);
    setCamState('starting');

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCamState('error');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' } },
        audio: false,
      });
      streamRef.current = stream;

      const video = videoRef.current;
      if (!video) return;
      video.srcObject = stream;
      await video.play();
      setCamState('active');

      const tick = () => {
        const v = videoRef.current;
        const c = canvasRef.current;
        if (!v || !c || !streamRef.current) return;
        if (v.readyState >= 2 && v.videoWidth > 0 && v.videoHeight > 0) {
          c.width = v.videoWidth;
          c.height = v.videoHeight;
          const ctx = c.getContext('2d', { willReadFrequently: true });
          if (ctx) {
            ctx.drawImage(v, 0, 0, c.width, c.height);
            const imgData = ctx.getImageData(0, 0, c.width, c.height);
            const code = jsQR(imgData.data, imgData.width, imgData.height, {
              inversionAttempts: 'dontInvert',
            });
            if (code && code.data) {
              setParsed(parseLicenseQrPayload(code.data));
              stopCamera();
              return;
            }
          }
        }
        rafRef.current = requestAnimationFrame(tick);
      };
      rafRef.current = requestAnimationFrame(tick);
    } catch {
      setCamState('error');
    }
  }, [stopCamera]);

  useEffect(() => {
    if (isOpen) {
      startCamera();
    } else {
      stopCamera();
    }
    return () => stopCamera();
  }, [isOpen, startCamera, stopCamera]);

  if (!isOpen) return null;

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageError(null);

    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        const maxSide = 1200;
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          setImageError(ui.noQrInImage);
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const data = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const code = jsQR(data.data, data.width, data.height, {
          inversionAttempts: 'attemptBoth',
        });
        if (code && code.data) {
          stopCamera();
          setParsed(parseLicenseQrPayload(code.data));
        } else {
          setImageError(ui.noQrInImage);
        }
      } finally {
        URL.revokeObjectURL(url);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      setImageError(ui.noQrInImage);
    };
    img.src = url;
  };

  const handleDirectSave = async () => {
    if (!parsed) return;
    setSavingDirect(true);
    try {
      await onSaveDirectly({
        licenseNumber: (parsed.licenseNumber || parsed.rawText.slice(0, 30) || 'QR-DOZVOLA').slice(0, 60),
        holderName: (parsed.holderName || 'Nosilac dozvole').slice(0, 100),
        issuer: parsed.issuer || undefined,
        fishingArea: parsed.fishingArea || undefined,
        category: parsed.category || undefined,
        validUntil: parsed.validUntil || undefined,
      });
      onClose();
    } finally {
      setSavingDirect(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm sm:items-center sm:p-4">
      <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-3xl sm:p-6 space-y-4">
        <div className="flex items-start justify-between gap-3 border-b border-[#EEF2EC] pb-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#134E3A] text-white">
              <QrCode className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-[#141E19]">{ui.title}</h2>
              <p className="text-xs text-[#5C6B63]">{ui.subtitle}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={ui.close}
            className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl text-[#47554E] hover:bg-[#F7F8F5]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {!parsed ? (
          <div className="space-y-3">
            <div className="relative overflow-hidden rounded-2xl border border-[#DDE3DA] bg-[#0D2B20] aspect-video flex items-center justify-center">
              <video
                ref={videoRef}
                playsInline
                muted
                className={`h-full w-full object-cover ${camState === 'active' ? 'block' : 'hidden'}`}
              />
              <canvas ref={canvasRef} className="hidden" />

              {camState === 'active' && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 flex items-center justify-center"
                >
                  <div className="h-44 w-44 rounded-2xl border-2 border-[#F59E0B] shadow-[0_0_0_9999px_rgba(0,0,0,0.35)]" />
                </div>
              )}

              {camState === 'starting' && (
                <div className="p-4 text-center text-xs font-semibold text-white">
                  <Camera className="mx-auto mb-2 h-7 w-7 text-[#F59E0B]" aria-hidden="true" />
                  {ui.startingCam}
                </div>
              )}

              {camState === 'error' && (
                <div className="p-5 text-center text-xs font-medium text-[#FEF3C7]">
                  <Camera className="mx-auto mb-2 h-7 w-7 text-[#F59E0B]" aria-hidden="true" />
                  {ui.camError}
                </div>
              )}
            </div>

            {camState === 'active' && (
              <p className="text-center text-xs font-medium text-[#134E3A]">{ui.camActiveHint}</p>
            )}

            <label className="flex min-h-[48px] cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#134E3A]/35 bg-[#EEF2EC] px-4 text-xs font-semibold text-[#134E3A] hover:bg-[#E1E9DF]">
              <Upload className="h-4 w-4" aria-hidden="true" />
              <span>{ui.uploadQrImage}</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="sr-only"
              />
            </label>

            {imageError && (
              <p className="rounded-xl bg-[#FEE2E2] px-3.5 py-2.5 text-xs font-medium text-[#991B1B]">
                {imageError}
              </p>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            <div className="rounded-2xl border border-[#134E3A]/35 bg-[#EEF2EC]/70 p-4 space-y-3">
              <div className="flex items-center gap-2 text-[#134E3A]">
                <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
                <h3 className="font-display text-sm font-bold">{ui.previewTitle}</h3>
              </div>

              <dl className="grid grid-cols-1 gap-2.5 rounded-xl bg-white p-3.5 text-xs sm:grid-cols-2 border border-[#DDE3DA]">
                <div>
                  <dt className="text-[#5C6B63]">{ui.licNo}</dt>
                  <dd className="mt-0.5 font-mono font-bold text-[#141E19]">
                    {parsed.licenseNumber || '—'}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#5C6B63]">{ui.validUntil}</dt>
                  <dd className="mt-0.5 font-mono font-semibold text-[#134E3A]">
                    {parsed.validUntil || '—'}
                  </dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-[#5C6B63]">{ui.holder}</dt>
                  <dd className="mt-0.5 font-bold text-[#141E19]">
                    {parsed.holderName || '—'}
                  </dd>
                </div>
                {parsed.issuer && (
                  <div className="sm:col-span-2">
                    <dt className="text-[#5C6B63]">{ui.issuer}</dt>
                    <dd className="mt-0.5 font-semibold text-[#141E19]">{parsed.issuer}</dd>
                  </div>
                )}
                {parsed.fishingArea && (
                  <div>
                    <dt className="text-[#5C6B63]">{ui.area}</dt>
                    <dd className="mt-0.5 font-semibold text-[#141E19]">{parsed.fishingArea}</dd>
                  </div>
                )}
                {parsed.category && (
                  <div>
                    <dt className="text-[#5C6B63]">{ui.category}</dt>
                    <dd className="mt-0.5 font-semibold text-[#141E19]">{parsed.category}</dd>
                  </div>
                )}
              </dl>

              <div className="text-[11px] text-[#5C6B63]">
                <span className="font-semibold">{ui.rawLabel}:</span>{' '}
                <code className="break-all font-mono text-[#36443D]">{parsed.rawText}</code>
              </div>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row">
              <button
                type="button"
                onClick={startCamera}
                className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[#DDE3DA] bg-white px-3.5 text-xs font-semibold text-[#47554E] hover:bg-[#F7F8F5]"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                {ui.rescan}
              </button>
              <button
                type="button"
                onClick={() => {
                  onApplyToForm(parsed);
                  onClose();
                }}
                className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#134E3A] bg-[#EEF2EC] px-3.5 text-xs font-semibold text-[#134E3A] hover:bg-[#E1E9DF]"
              >
                {ui.fillForm}
              </button>
              <button
                type="button"
                onClick={handleDirectSave}
                disabled={savingDirect}
                className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#134E3A] px-4 text-xs font-semibold text-white hover:bg-[#0F3F2F] disabled:opacity-60"
              >
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                {savingDirect ? ui.saving : ui.saveNow}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
