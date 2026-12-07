import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Camera,
  Check,
  CheckCircle2,
  Film,
  Loader2,
  MapPin,
  ScanSearch,
  Waves,
  X,
} from 'lucide-react';
import { checkCatchCompliance } from '../data/fishingRegulations';
import { POPULAR_SPECIES } from '../data/riverStations';
import { useI18n } from '../i18n/I18nContext';
import { getPhaseBText } from '../i18n/phaseBTranslations';
import { getPhaseDText } from '../i18n/phaseDTranslations';
import { translateSpecies } from '../i18n/translations';
import { CatchEntry, GearItem, LanguageCode, WaterTrend } from '../types/fishing';
import { compressImageFile, getDataUrlMimeType } from '../utils/imageUtils';
import { calculateMoonPhase } from '../utils/moonAndFishing';
import { PhotoUploadButtons } from './PhotoUploadButtons';

const ERR_LENGTH_MAP: Record<LanguageCode, string> = {
  sr: 'Unesi dužinu ribe u centimetrima (npr. 45 cm).',
  en: 'Please enter fish length in cm (1–500).',
  de: 'Bitte Fischlänge in cm eingeben (1–500).',
  sk: 'Zadajte dĺžku ryby v cm (1–500).',
  hu: 'Add meg a hal hosszát cm-ben (1–500).',
  fr: 'Entrez la longueur du poisson en cm (1–500).',
  es: 'Introduce la longitud del pez en cm (1–500).',
  it: 'Inserisci la lunghezza del pesce in cm (1–500).',
  pl: 'Wpisz długość ryby w cm (1–500).',
  nl: 'Vul de lengte van de vis in cm in (1–500).',
  ro: 'Introduceți lungimea peștelui în cm (1–500).',
  other: 'Please enter fish length in cm (1–500).',
};

const CAUGHT_AT_LABEL_MAP: Record<LanguageCode, { label: string; autoHint: string }> = {
  sr: { label: 'Datum i vreme ulova', autoHint: 'Automatski popunjeno' },
  en: { label: 'Catch date & time', autoHint: 'Auto-filled' },
  de: { label: 'Fangdatum & Uhrzeit', autoHint: 'Automatisch ausgefüllt' },
  sk: { label: 'Dátum a čas úlovku', autoHint: 'Automaticky vyplnené' },
  hu: { label: 'Fogás dátuma és ideje', autoHint: 'Automatikusan kitöltve' },
  fr: { label: 'Date et heure de capture', autoHint: 'Rempli automatiquement' },
  es: { label: 'Fecha y hora de captura', autoHint: 'Rellenado automáticamente' },
  it: { label: 'Data e ora della cattura', autoHint: 'Compilato automaticamente' },
  pl: { label: 'Data i godzina połowu', autoHint: 'Uzupełniono automatycznie' },
  nl: { label: 'Datum & tijd van vangst', autoHint: 'Automatisch ingevuld' },
  ro: { label: 'Data și ora capturii', autoHint: 'Completat automat' },
  other: { label: 'Catch date & time', autoHint: 'Auto-filled' },
};

const QUICK_HOOK_SIZES = ['#18', '#16', '#14', '#12', '#10', '#8', '#6', '#4', '#2', '#1/0', '#2/0', '#4/0'];

function toLocalDateTimeInput(date = new Date()): string {
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}

const LEGAL_OK_MAP: Record<LanguageCode, string> = {
  sr: 'Dozvoljen ulov (u meri i van lovostaja)',
  en: 'Legal catch (within size limit & open season)',
  de: 'Zulässiger Fang (Mindestmaß & Schonzeit ok)',
  sk: 'Povolený úlovok (v miere a mimo hájenia)',
  hu: 'Szabályos fogás (méretben, tilalmon kívül)',
  fr: 'Prise conforme (taille légale et période ouverte)',
  es: 'Captura legal (talla y periodo permitidos)',
  it: 'Cattura regolare (misura e periodo consentiti)',
  pl: 'Połów zgodny z przepisami (wymiar i okres OK)',
  nl: 'Legale vangst (binnen maat & open seizoen)',
  ro: 'Captură legală (dimensiune și perioadă permise)',
  other: 'Legal catch (within size limit & open season)',
};

export interface CatchWeatherContext {
  pressureHpa?: number;
  tempC?: number;
  windKmh?: number;
  weatherLabel?: string;
  waterLevelCm?: number;
  waterTempC?: number;
  waterTrend?: WaterTrend;
  moonPhaseName?: string;
  moonIlluminationPct?: number;
}

interface AddCatchSheetProps {
  isOpen: boolean;
  defaultLocationName: string;
  defaultWeatherSummary: string;
  countryCode?: string;
  gearItems: GearItem[];
  editingCatch?: CatchEntry | null;
  initialQuickPhoto?: string | null;
  onConsumeInitialQuickPhoto?: () => void;
  weatherContext?: CatchWeatherContext;
  onClose: () => void;
  onSave: (
    entry: Omit<CatchEntry, 'id'>,
    media: { extraPhotos: string[]; videoDataUrl?: string }
  ) => Promise<void>;
  onUpdate?: (id: string, patch: Partial<Omit<CatchEntry, 'id'>>) => Promise<void>;
  hasPremiumAccess?: boolean;
  onRequirePremium?: (reason: string) => void;
}

export const AddCatchSheet: React.FC<AddCatchSheetProps> = ({
  isOpen,
  defaultLocationName,
  defaultWeatherSummary,
  countryCode = 'RS',
  gearItems,
  editingCatch = null,
  initialQuickPhoto = null,
  onConsumeInitialQuickPhoto,
  weatherContext,
  onClose,
  onSave,
  onUpdate,
  hasPremiumAccess = true,
  onRequirePremium,
}) => {
  const { t, lang } = useI18n();
  const pb = getPhaseBText(lang);
  const pd = getPhaseDText(lang);

  const [species, setSpecies] = useState('Šaran');
  const [customSpecies, setCustomSpecies] = useState('');
  const [weightKg, setWeightKg] = useState('2.5');
  const [lengthCm, setLengthCm] = useState('');
  const [released, setReleased] = useState(true);
  const [hideExactGps, setHideExactGps] = useState(false);
  const [locationName, setLocationName] = useState(defaultLocationName);
  const [lat, setLat] = useState<number | undefined>(undefined);
  const [lng, setLng] = useState<number | undefined>(undefined);
  const [photos, setPhotos] = useState<string[]>([]);
  const [videoDataUrl, setVideoDataUrl] = useState<string | undefined>(undefined);
  const [baitUsed, setBaitUsed] = useState('');
  const [feedingUsed, setFeedingUsed] = useState('');
  const [hookSize, setHookSize] = useState('');
  const [rigSystem, setRigSystem] = useState('');
  const [gearUsed, setGearUsed] = useState('');
  const [caughtAtInput, setCaughtAtInput] = useState(() => toLocalDateTimeInput(new Date()));
  const [includeCurrentEnv, setIncludeCurrentEnv] = useState(true);
  const [notes, setNotes] = useState('');
  const [gpsStatus, setGpsStatus] = useState<string | null>(null);
  const [identifying, setIdentifying] = useState(false);
  const [identifyHint, setIdentifyHint] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const savedBaits = gearItems.filter((g) => g.kind === 'mamac');
  const savedFeedings = gearItems.filter((g) => g.kind === 'prihrana');
  const savedRods = gearItems.filter(
    (g) => g.kind === 'stap' || g.kind === 'masinica' || g.kind === 'komplet'
  );

  useEffect(() => {
    if (!isOpen) return;
    setError(null);
    setGpsStatus(null);
    setIdentifyHint(null);

    if (editingCatch) {
      const matched = POPULAR_SPECIES.find(
        (sp) => sp.toLowerCase() === editingCatch.species.toLowerCase()
      );
      if (matched) {
        setSpecies(matched);
        setCustomSpecies('');
      } else {
        setSpecies('Ostalo');
        setCustomSpecies(editingCatch.species);
      }
      setWeightKg(String(editingCatch.weightKg));
      setLengthCm(editingCatch.lengthCm ? String(editingCatch.lengthCm) : '');
      setReleased(Boolean(editingCatch.released));
      setHideExactGps(Boolean(editingCatch.hideExactGps));
      setLocationName(editingCatch.locationName || defaultLocationName);
      setLat(editingCatch.lat);
      setLng(editingCatch.lng);
      setPhotos(editingCatch.photoDataUrl ? [editingCatch.photoDataUrl] : []);
      setVideoDataUrl(undefined);
      setBaitUsed(editingCatch.baitUsed || '');
      setFeedingUsed(editingCatch.feedingUsed || '');
      setHookSize(editingCatch.hookSize || '');
      setRigSystem(editingCatch.rigSystem || '');
      setGearUsed(editingCatch.gearUsed || '');
      setCaughtAtInput(toLocalDateTimeInput(new Date(editingCatch.caughtAt)));
      setNotes(editingCatch.notes || '');
    } else {
      setSpecies('Šaran');
      setCustomSpecies('');
      setWeightKg('2.5');
      setLengthCm('');
      setReleased(true);
      setHideExactGps(false);
      setLocationName(defaultLocationName);
      setLat(undefined);
      setLng(undefined);
      setPhotos(initialQuickPhoto ? [initialQuickPhoto] : []);
      setVideoDataUrl(undefined);
      setBaitUsed('');
      setFeedingUsed('');
      setHookSize('');
      setRigSystem('');
      setGearUsed('');
      setCaughtAtInput(toLocalDateTimeInput(new Date()));
      setIncludeCurrentEnv(true);
      setNotes('');

      if (initialQuickPhoto) {
        void runIdentifyForPhoto(initialQuickPhoto);
        if (navigator.geolocation) {
          navigator.geolocation.getCurrentPosition(
            (pos) => {
              setLat(Number(pos.coords.latitude.toFixed(5)));
              setLng(Number(pos.coords.longitude.toFixed(5)));
              setGpsStatus(`${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)}`);
            },
            () => {
              // Silent fallback if user declined GPS
            },
            { enableHighAccuracy: false, timeout: 6000 }
          );
        }
        onConsumeInitialQuickPhoto?.();
      }
    }
  }, [isOpen, defaultLocationName, editingCatch, initialQuickPhoto]);

  const activeSpeciesName = (species === 'Ostalo' ? customSpecies : species).trim();
  const parsedLengthForCheck = lengthCm ? Number(lengthCm.replace(',', '.')) : undefined;

  const selectedCatchDate = useMemo(() => {
    const parsed = caughtAtInput ? new Date(caughtAtInput) : new Date();
    return Number.isNaN(parsed.getTime()) ? new Date() : parsed;
  }, [caughtAtInput]);

  const isSelectedDateToday = useMemo(() => {
    const now = new Date();
    return (
      selectedCatchDate.getFullYear() === now.getFullYear() &&
      selectedCatchDate.getMonth() === now.getMonth() &&
      selectedCatchDate.getDate() === now.getDate()
    );
  }, [selectedCatchDate]);

  useEffect(() => {
    if (!editingCatch) {
      setIncludeCurrentEnv(isSelectedDateToday);
    }
  }, [isSelectedDateToday, editingCatch]);

  const selectedDateMoon = useMemo(
    () => calculateMoonPhase(selectedCatchDate, lang),
    [selectedCatchDate, lang]
  );

  const compliance = useMemo(
    () =>
      activeSpeciesName
        ? checkCatchCompliance(
            activeSpeciesName,
            parsedLengthForCheck && !Number.isNaN(parsedLengthForCheck)
              ? parsedLengthForCheck
              : undefined,
            selectedCatchDate,
            lang,
            countryCode
          )
        : { warnings: [] },
    [activeSpeciesName, parsedLengthForCheck, selectedCatchDate, lang, countryCode]
  );

  if (!isOpen) return null;

  const runIdentifyForPhoto = async (photoDataUrl: string) => {
    setIdentifying(true);
    setError(null);
    setIdentifyHint(null);
    try {
      const resp = await fetch('/api/identify-fish', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: photoDataUrl,
          mimeType: getDataUrlMimeType(photoDataUrl),
          lang,
        }),
      });
      const data = (await resp.json().catch(() => ({}))) as {
        species?: string;
        confidence?: string;
        estimatedLengthCm?: number;
        note?: string;
        error?: string;
      };

      if (!resp.ok || !data.species) {
        setIdentifyHint(data.error || t.addCatch.identifyUncertain);
        return;
      }

      const matched = POPULAR_SPECIES.find(
        (sp) => sp.toLowerCase() === data.species!.trim().toLowerCase()
      );
      if (matched) {
        setSpecies(matched);
      } else {
        setSpecies('Ostalo');
        setCustomSpecies(data.species.trim());
      }

      if (data.estimatedLengthCm && data.estimatedLengthCm > 0) {
        setLengthCm((prev) => prev || String(Math.round(data.estimatedLengthCm!)));
      }

      const displaySp = matched ? translateSpecies(matched, lang) : data.species;
      setIdentifyHint(
        `${t.addCatch.identifiedPrefix}: ${displaySp} (${data.confidence || t.addCatch.identifyEstimate})${
          data.note ? ` — ${data.note}` : ''
        }`
      );
    } catch {
      setIdentifyHint(t.addCatch.identifyNeedsNet);
    } finally {
      setIdentifying(false);
    }
  };

  const handlePhotoFiles = async (files: File[]) => {
    if (files.length === 0) return;
    setError(null);
    setIdentifyHint(null);
    try {
      const compressedList = await Promise.all(
        files.map((file) => compressImageFile(file, 760, 0.64, 110000))
      );
      const hadNoPhotos = photos.length === 0;
      setPhotos((prev) => [...prev, ...compressedList]);
      // Automatically identify species when first fish photo is snapped/uploaded for a new catch
      if (!editingCatch && hadNoPhotos && compressedList[0]) {
        void runIdentifyForPhoto(compressedList[0]);
      }
    } catch {
      setError(t.addCatch.errPhotoProcess);
    }
  };

  const handleIdentifyFish = async () => {
    if (photos.length === 0) return;
    await runIdentifyForPhoto(photos[0]);
  };

  const handleVideoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    if (file.size > 25 * 1024 * 1024) {
      setError(t.addCatch.errVideoTooBig);
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setVideoDataUrl(String(reader.result));
    };
    reader.onerror = () => {
      setError(t.addCatch.errVideoLoad);
    };
    reader.readAsDataURL(file);
  };

  const handleCaptureGps = () => {
    if (!navigator.geolocation) {
      setGpsStatus(t.addCatch.gpsUnsupported);
      return;
    }
    setGpsStatus(t.addCatch.gpsSearching);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLat(Number(pos.coords.latitude.toFixed(5)));
        setLng(Number(pos.coords.longitude.toFixed(5)));
        setGpsStatus(t.addCatch.gpsSaved);
      },
      () => {
        setGpsStatus(t.addCatch.gpsDenied);
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const finalSpecies = (species === 'Ostalo' ? customSpecies : species).trim();
    const parsedWeight = Number(weightKg.replace(',', '.'));
    const parsedLength = lengthCm ? Number(lengthCm.replace(',', '.')) : undefined;

    if (!finalSpecies) {
      setError(t.addCatch.errSpecies);
      return;
    }
    if (!parsedWeight || parsedWeight <= 0 || parsedWeight > 500) {
      setError(t.addCatch.errWeight);
      return;
    }
    if (!parsedLength || Number.isNaN(parsedLength) || parsedLength <= 0 || parsedLength > 500) {
      setError(ERR_LENGTH_MAP[lang] || ERR_LENGTH_MAP.en);
      return;
    }

    if (!hasPremiumAccess) {
      const msg =
        lang === 'sr'
          ? 'Unos je popunjen! Za čuvanje novih ulova u Dnevnik potreban je godišnji Premium nalog.'
          : 'Entry filled! An annual Premium membership is required to save new catches to your Diary.';
      setError(msg);
      if (onRequirePremium) onRequirePremium(msg);
      return;
    }

    setSaving(true);
    try {
      const resolvedDate = caughtAtInput ? new Date(caughtAtInput) : new Date();
      const caughtAtIso = Number.isNaN(resolvedDate.getTime())
        ? new Date().toISOString()
        : resolvedDate.toISOString();

      const attachLiveEnv = editingCatch ? false : includeCurrentEnv;
      const resolvedMoonName = editingCatch
        ? editingCatch.moonPhaseName
        : isSelectedDateToday && weatherContext?.moonPhaseName
          ? weatherContext.moonPhaseName
          : selectedDateMoon.phaseName;
      const resolvedMoonIllum = editingCatch
        ? editingCatch.moonIlluminationPct
        : isSelectedDateToday && weatherContext?.moonIlluminationPct !== undefined
          ? weatherContext.moonIlluminationPct
          : Math.round(selectedDateMoon.illuminationPct);

      const payload: Omit<CatchEntry, 'id'> = {
        species: finalSpecies.slice(0, 80),
        weightKg: Number(parsedWeight.toFixed(2)),
        lengthCm: Math.round(parsedLength),
        released,
        locationName: locationName.trim().slice(0, 120) || undefined,
        lat,
        lng,
        photoDataUrl: photos[0],
        extraPhotosCount: Math.max(0, photos.length - 1),
        hasVideo: !!videoDataUrl,
        baitUsed: baitUsed.trim().slice(0, 100) || undefined,
        feedingUsed: feedingUsed.trim().slice(0, 140) || undefined,
        hookSize: hookSize.trim().slice(0, 30) || undefined,
        rigSystem: rigSystem.trim().slice(0, 60) || undefined,
        gearUsed: gearUsed.trim().slice(0, 100) || undefined,
        notes: notes.trim().slice(0, 500) || undefined,
        weatherSummary: editingCatch
          ? editingCatch.weatherSummary
          : attachLiveEnv
            ? defaultWeatherSummary.slice(0, 160)
            : undefined,
        pressureHpa: editingCatch
          ? editingCatch.pressureHpa
          : attachLiveEnv
            ? weatherContext?.pressureHpa
            : undefined,
        tempC: editingCatch
          ? editingCatch.tempC
          : attachLiveEnv
            ? weatherContext?.tempC
            : undefined,
        windKmh: editingCatch
          ? editingCatch.windKmh
          : attachLiveEnv
            ? weatherContext?.windKmh
            : undefined,
        weatherLabel: editingCatch
          ? editingCatch.weatherLabel
          : attachLiveEnv
            ? weatherContext?.weatherLabel
            : undefined,
        waterLevelCm: editingCatch
          ? editingCatch.waterLevelCm
          : attachLiveEnv
            ? weatherContext?.waterLevelCm
            : undefined,
        waterTempC: editingCatch
          ? editingCatch.waterTempC
          : attachLiveEnv
            ? weatherContext?.waterTempC
            : undefined,
        waterTrend: editingCatch
          ? editingCatch.waterTrend
          : attachLiveEnv
            ? weatherContext?.waterTrend
            : undefined,
        moonPhaseName: resolvedMoonName,
        moonIlluminationPct: resolvedMoonIllum,
        caughtAt: caughtAtIso,
        hideExactGps,
      };

      if (editingCatch && onUpdate) {
        await onUpdate(editingCatch.id, payload);
      } else {
        await onSave(payload, {
          extraPhotos: photos,
          videoDataUrl,
        });
      }
      setPhotos([]);
      setVideoDataUrl(undefined);
      setNotes('');
      setBaitUsed('');
      setFeedingUsed('');
      setHookSize('');
      setRigSystem('');
      setGearUsed('');
      setReleased(true);
      setIdentifyHint(null);
      onClose();
    } catch {
      setError(t.addCatch.errSave);
    } finally {
      setSaving(false);
    }
  };

  const envPreviewParts = [
    weatherContext?.tempC !== undefined ? `${weatherContext.tempC}°C` : null,
    weatherContext?.pressureHpa !== undefined ? `${weatherContext.pressureHpa} hPa` : null,
    weatherContext?.windKmh !== undefined ? `${pd.windShort} ${Math.round(weatherContext.windKmh)} km/h` : null,
    weatherContext?.waterLevelCm !== undefined
      ? `${pd.waterLevelShort} ${weatherContext.waterLevelCm} cm${
          weatherContext.waterTrend ? ` (${pd.waterTrendLabels[weatherContext.waterTrend]})` : ''
        }`
      : null,
    weatherContext?.waterTempC !== undefined ? `${pd.waterTempShort} ${weatherContext.waterTempC}°C` : null,
    weatherContext?.moonPhaseName ? `${pd.moonShort}: ${weatherContext.moonPhaseName}` : null,
  ].filter(Boolean);

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-sm sm:items-center sm:p-4">
      <div className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-t-3xl bg-white p-5 shadow-xl sm:rounded-3xl sm:p-6">
        <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-[#DDE3DA] sm:hidden" />

        <div className="flex items-center justify-between border-b border-[#EEF2EC] pb-3">
          <h2 className="font-display text-xl font-bold text-[#141E19]">
            {editingCatch
              ? `${pb.catchEditBtn} · ${translateSpecies(editingCatch.species, lang)}`
              : t.addCatch.title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.addCatch.closeAria}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-[#47554E] hover:bg-[#F7F8F5]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {error && (
            <div className="rounded-xl bg-[#FEE2E2] px-3.5 py-2.5 text-sm font-medium text-[#991B1B]">
              {error}
            </div>
          )}

          {/* Auto-captured weather, water level & moon snapshot */}
          {!editingCatch && (envPreviewParts.length > 0 || selectedDateMoon.phaseName) && (
            <div className="rounded-xl border border-[#134E3A]/20 bg-[#EEF2EC]/60 px-3.5 py-2.5 text-[11px] text-[#141E19] space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="flex items-center gap-1.5 font-bold text-[#134E3A]">
                  <Waves className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  {pd.autoEnvPreviewTitle}
                </p>
                <label className="inline-flex cursor-pointer items-center gap-1.5 text-[11px] font-semibold text-[#141E19]">
                  <input
                    type="checkbox"
                    checked={includeCurrentEnv}
                    onChange={(e) => setIncludeCurrentEnv(e.target.checked)}
                    className="h-3.5 w-3.5 rounded accent-[#134E3A]"
                  />
                  <span>
                    {lang === 'sr' ? 'Upiši današnje vreme i vodostaj' : 'Attach live weather & water'}
                  </span>
                </label>
              </div>
              {includeCurrentEnv ? (
                <p className="font-mono text-[11px] text-[#36443D]">
                  {envPreviewParts.join(' · ')}
                </p>
              ) : (
                <p className="font-mono text-[11px] text-[#5C6B63]">
                  {lang === 'sr'
                    ? `Stariji datum ulova — upisuje se tačna mesečeva mena za taj dan (${selectedDateMoon.phaseName}, ${Math.round(selectedDateMoon.illuminationPct)}%).`
                    : `Backdated catch — recording exact moon phase for that day (${selectedDateMoon.phaseName}, ${Math.round(selectedDateMoon.illuminationPct)}%).`}
                </p>
              )}
            </div>
          )}

          {/* Photo / Camera AI Fish Recognition FIRST for fastest bankside flow */}
          <div className="space-y-2">
            <span className="block text-xs font-semibold text-[#47554E]">
              {t.addCatch.mediaLabel}
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <PhotoUploadButtons
                onFilesSelected={handlePhotoFiles}
                lang={lang}
                multiple
                cameraLabel={lang === 'sr' ? `Slikaj (${photos.length})` : undefined}
                galleryLabel={lang === 'sr' ? 'Iz arhive' : undefined}
              />

              <label className="flex min-h-[50px] cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-[#134E3A]/40 bg-[#F7F8F5] px-3 py-2 text-xs font-semibold text-[#134E3A] hover:bg-[#EEF2EC]">
                <Film className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{videoDataUrl ? t.addCatch.videoAdded : t.addCatch.addVideo}</span>
                <input
                  type="file"
                  accept="video/*"
                  onChange={handleVideoChange}
                  className="sr-only"
                />
              </label>
            </div>

            {photos.length > 0 && (
              <div className="space-y-2 pt-1">
                <div className="grid grid-cols-3 gap-2">
                  {photos.map((src, i) => (
                    <div key={i} className="relative overflow-hidden rounded-xl border border-[#DDE3DA]">
                      <img
                        src={src}
                        alt={`Catch ${i + 1}`}
                        referrerPolicy="no-referrer"
                        className="h-24 w-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => setPhotos((prev) => prev.filter((_, idx) => idx !== i))}
                        className="absolute top-1 right-1 rounded-md bg-black/70 px-1.5 py-0.5 text-[10px] font-semibold text-white"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={handleIdentifyFish}
                  disabled={identifying}
                  className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl border border-[#134E3A]/30 bg-[#EEF2EC] px-3.5 text-xs font-semibold text-[#134E3A] transition-colors hover:bg-[#E1E9DF] disabled:opacity-60"
                >
                  {identifying ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      <span>{t.addCatch.identifyingFish}</span>
                    </>
                  ) : (
                    <>
                      <ScanSearch className="h-4 w-4" aria-hidden="true" />
                      <span>{t.addCatch.identifyFishBtn}</span>
                    </>
                  )}
                </button>

                {identifyHint && (
                  <p className="rounded-xl bg-[#EEF2EC] px-3 py-2 text-xs font-medium text-[#141E19]">
                    {identifyHint}
                  </p>
                )}
              </div>
            )}

            {videoDataUrl && (
              <div className="relative overflow-hidden rounded-xl border border-[#DDE3DA] bg-black">
                <video src={videoDataUrl} controls className="max-h-40 w-full" />
                <button
                  type="button"
                  onClick={() => setVideoDataUrl(undefined)}
                  className="mt-1 w-full bg-[#F7F8F5] py-1.5 text-xs font-semibold text-[#991B1B]"
                >
                  {t.addCatch.removeVideo}
                </button>
              </div>
            )}
          </div>

          {/* Species quick picker */}
          <div>
            <label className="block text-xs font-semibold text-[#47554E]">
              {t.addCatch.speciesLabel}
            </label>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {[...POPULAR_SPECIES, 'Ostalo'].map((sp) => (
                <button
                  key={sp}
                  type="button"
                  onClick={() => setSpecies(sp)}
                  className={`min-h-[38px] rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    species === sp
                      ? 'border-[#134E3A] bg-[#134E3A] text-white'
                      : 'border-[#DDE3DA] bg-[#F7F8F5] text-[#141E19] hover:bg-[#EEF2EC]'
                  }`}
                >
                  {translateSpecies(sp, lang)}
                </button>
              ))}
            </div>
            {species === 'Ostalo' && (
              <input
                type="text"
                placeholder={t.addCatch.customSpeciesPlaceholder}
                value={customSpecies}
                onChange={(e) => setCustomSpecies(e.target.value)}
                className="mt-2 min-h-[44px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3.5 text-sm focus:border-[#134E3A] focus:outline-none"
              />
            )}
          </div>

          {/* Live Closed Season / Minimum Length Compliance Alert */}
          {compliance.warnings.length > 0 ? (
            <div className="space-y-1 rounded-xl border border-[#B45309]/40 bg-[#FEF3C7] px-3.5 py-2.5 text-xs font-medium text-[#92400E]">
              {compliance.warnings.map((w, idx) => (
                <p key={idx} className="flex items-start gap-2">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{w}</span>
                </p>
              ))}
            </div>
          ) : (
            compliance.regulation &&
            parsedLengthForCheck !== undefined &&
            parsedLengthForCheck > 0 && (
              <div className="flex items-center gap-2 rounded-xl border border-[#134E3A]/30 bg-[#EEF2EC] px-3.5 py-2 text-xs font-semibold text-[#134E3A]">
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  {LEGAL_OK_MAP[lang] || LEGAL_OK_MAP.en} ({countryCode})
                </span>
              </div>
            )
          )}

          {/* Weight & Length */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="catch-weight" className="block text-xs font-semibold text-[#47554E]">
                {t.addCatch.weightLabel}
              </label>
              <input
                id="catch-weight"
                type="number"
                step="0.05"
                min="0.05"
                max="500"
                required
                value={weightKg}
                onChange={(e) => setWeightKg(e.target.value)}
                className="mt-1 min-h-[44px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3.5 font-mono text-base font-semibold text-[#141E19] focus:border-[#134E3A] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="catch-length" className="block text-xs font-semibold text-[#47554E]">
                {t.addCatch.lengthLabel} *
                {compliance.regulation?.minLengthCm
                  ? ` · ${t.conditions.minLabel} ${compliance.regulation.minLengthCm} cm`
                  : ''}
              </label>
              <input
                id="catch-length"
                type="number"
                required
                min="1"
                max="500"
                placeholder="45"
                value={lengthCm}
                onChange={(e) => setLengthCm(e.target.value)}
                className="mt-1 min-h-[44px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3.5 font-mono text-base font-semibold text-[#141E19] focus:border-[#134E3A] focus:outline-none"
              />
            </div>
          </div>

          {/* Explicit Puštena (C&R) vs Zadržana toggle */}
          <div className="space-y-1.5">
            <span className="block text-xs font-semibold text-[#47554E]">{pd.catchStatusLabel}</span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setReleased(true)}
                className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border px-3 text-xs font-bold transition-colors ${
                  released
                    ? 'border-[#0F766E] bg-[#0F766E] text-white shadow-xs'
                    : 'border-[#DDE3DA] bg-[#F7F8F5] text-[#47554E] hover:bg-[#EEF2EC]'
                }`}
              >
                {released && <Check className="h-4 w-4 shrink-0" aria-hidden="true" />}
                {pd.releasedOption}
              </button>
              <button
                type="button"
                onClick={() => setReleased(false)}
                className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border px-3 text-xs font-bold transition-colors ${
                  !released
                    ? 'border-[#B45309] bg-[#B45309] text-white shadow-xs'
                    : 'border-[#DDE3DA] bg-[#F7F8F5] text-[#47554E] hover:bg-[#EEF2EC]'
                }`}
              >
                {!released && <Check className="h-4 w-4 shrink-0" aria-hidden="true" />}
                {pd.keptOption}
              </button>
            </div>
            <label className="mt-2 flex cursor-pointer items-center gap-2 rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 py-2 text-xs font-semibold text-[#141E19]">
              <input
                type="checkbox"
                checked={hideExactGps}
                onChange={(e) => setHideExactGps(e.target.checked)}
                className="h-4 w-4 rounded border-[#DDE3DA] accent-[#134E3A]"
              />
              <span>
                {lang === 'sr'
                  ? 'Sakrij tačne GPS koordinate (čuva privatnost mesta na Kartici ulova i pri deljenju)'
                  : 'Hide exact GPS coordinates (protects your secret spot when sharing)'}
              </span>
            </label>
          </div>

          {/* Tactical Setup: Bait on Hook + Feeding / Groundbait */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="catch-bait" className="block text-xs font-semibold text-[#47554E]">
                {pd.baitOnHookLabel}
              </label>
              <input
                id="catch-bait"
                type="text"
                list="bait-suggestions"
                value={baitUsed}
                onChange={(e) => setBaitUsed(e.target.value)}
                placeholder={pd.baitOnHookPlaceholder}
                className="mt-1 min-h-[44px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3.5 text-sm text-[#141E19] focus:border-[#134E3A] focus:outline-none"
              />
              <datalist id="bait-suggestions">
                {savedBaits.map((b) => (
                  <option key={b.id} value={b.name} />
                ))}
              </datalist>
            </div>

            <div>
              <label htmlFor="catch-feeding" className="block text-xs font-semibold text-[#47554E]">
                {pd.feedingUsedLabel}
              </label>
              <input
                id="catch-feeding"
                type="text"
                list="feeding-suggestions"
                value={feedingUsed}
                onChange={(e) => setFeedingUsed(e.target.value)}
                placeholder={pd.feedingUsedPlaceholder}
                className="mt-1 min-h-[44px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3.5 text-sm text-[#141E19] focus:border-[#134E3A] focus:outline-none"
              />
              <datalist id="feeding-suggestions">
                {savedFeedings.map((f) => (
                  <option key={f.id} value={f.name} />
                ))}
              </datalist>
            </div>
          </div>

          {/* Rig / Presentation System selectable checklist */}
          <div>
            <span className="block text-xs font-semibold text-[#47554E]">{pd.rigSystemLabel}</span>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {pd.rigOptions.map((opt) => {
                const active = rigSystem === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setRigSystem(active ? '' : opt.id)}
                    className={`inline-flex min-h-[36px] items-center gap-1 rounded-xl border px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'border-[#134E3A] bg-[#134E3A] text-white'
                        : 'border-[#DDE3DA] bg-[#F7F8F5] text-[#141E19] hover:bg-[#EEF2EC]'
                    }`}
                  >
                    {active && <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Hook Size + Gear Used */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="catch-hook-size" className="block text-xs font-semibold text-[#47554E]">
                {pd.hookSizeLabel}
              </label>
              <input
                id="catch-hook-size"
                type="text"
                value={hookSize}
                onChange={(e) => setHookSize(e.target.value)}
                placeholder={pd.hookSizePlaceholder}
                className="mt-1 min-h-[44px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3.5 font-mono text-sm text-[#141E19] focus:border-[#134E3A] focus:outline-none"
              />
              <div className="mt-1.5 flex flex-wrap gap-1">
                {QUICK_HOOK_SIZES.map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setHookSize(hookSize === sz ? '' : sz)}
                    className={`min-h-[28px] rounded-lg border px-2 font-mono text-[11px] font-semibold transition-colors ${
                      hookSize === sz
                        ? 'border-[#134E3A] bg-[#134E3A] text-white'
                        : 'border-[#DDE3DA] bg-white text-[#47554E] hover:bg-[#EEF2EC]'
                    }`}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="catch-gear" className="block text-xs font-semibold text-[#47554E]">
                {t.addCatch.gearLabel}
              </label>
              <input
                id="catch-gear"
                type="text"
                list="gear-suggestions"
                value={gearUsed}
                onChange={(e) => setGearUsed(e.target.value)}
                placeholder={t.addCatch.gearPlaceholder}
                className="mt-1 min-h-[44px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3.5 text-sm text-[#141E19] focus:border-[#134E3A] focus:outline-none"
              />
              <datalist id="gear-suggestions">
                {savedRods.map((r) => (
                  <option key={r.id} value={r.name} />
                ))}
              </datalist>
            </div>
          </div>

          {/* Location + GPS */}
          <div>
            <label htmlFor="catch-location" className="block text-xs font-semibold text-[#47554E]">
              {t.addCatch.locationLabel} ({t.addCatch.optionalPlaceholder})
            </label>
            <div className="mt-1 flex gap-2">
              <input
                id="catch-location"
                type="text"
                value={locationName}
                onChange={(e) => setLocationName(e.target.value)}
                placeholder={t.addCatch.locationPlaceholder}
                className="min-h-[44px] flex-1 rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3.5 text-sm text-[#141E19] focus:border-[#134E3A] focus:outline-none"
              />
              <button
                type="button"
                onClick={handleCaptureGps}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#DDE3DA] bg-[#EEF2EC] px-3.5 text-xs font-semibold text-[#134E3A] hover:bg-[#E1E9DF] whitespace-nowrap shrink-0"
              >
                <MapPin className="h-4 w-4" aria-hidden="true" />
                GPS
              </button>
            </div>
            {(gpsStatus || (lat !== undefined && lng !== undefined)) && (
              <p className="mt-1 font-mono text-xs text-[#5C6B63]">
                {lat !== undefined && lng !== undefined ? `${lat}, ${lng}` : gpsStatus}
              </p>
            )}
          </div>

          {/* Catch Date & Time (auto-filled) */}
          <div>
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="catch-datetime" className="block text-xs font-semibold text-[#47554E]">
                {(CAUGHT_AT_LABEL_MAP[lang] || CAUGHT_AT_LABEL_MAP.en).label}
              </label>
              <span className="text-[11px] text-[#5C6B63]">
                {(CAUGHT_AT_LABEL_MAP[lang] || CAUGHT_AT_LABEL_MAP.en).autoHint}
              </span>
            </div>
            <input
              id="catch-datetime"
              type="datetime-local"
              value={caughtAtInput}
              onChange={(e) => setCaughtAtInput(e.target.value)}
              className="mt-1 min-h-[44px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3.5 font-mono text-sm text-[#141E19] focus:border-[#134E3A] focus:outline-none"
            />
          </div>

          {/* Notes */}
          <div>
            <label htmlFor="catch-notes" className="block text-xs font-semibold text-[#47554E]">
              {t.addCatch.notesLabel}
            </label>
            <textarea
              id="catch-notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={t.addCatch.notesPlaceholder}
              className="mt-1 w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] p-3 text-sm text-[#141E19] focus:border-[#134E3A] focus:outline-none"
            />
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[48px] flex-1 rounded-xl border border-[#DDE3DA] bg-white px-4 text-sm font-semibold text-[#47554E] hover:bg-[#F7F8F5]"
            >
              {t.addCatch.cancel}
            </button>
            <button
              type="submit"
              disabled={saving}
              className="min-h-[48px] flex-1 rounded-xl bg-[#134E3A] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#0F3F2F] disabled:opacity-60"
            >
              {saving ? t.addCatch.savingCatch : t.addCatch.saveCatch}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
