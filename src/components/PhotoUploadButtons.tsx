import React, { useRef } from 'react';
import { Camera, Image as ImageIcon, Loader2 } from 'lucide-react';
import { LangRecord, LanguageCode } from '../types/fishing';

interface PhotoUploadButtonsProps {
  onFilesSelected: (files: File[]) => void | Promise<void>;
  lang?: LanguageCode;
  multiple?: boolean;
  busy?: boolean;
  disabled?: boolean;
  cameraLabel?: string;
  galleryLabel?: string;
  busyLabel?: string;
  compact?: boolean;
  className?: string;
}

const LABELS: LangRecord<{ camera: string; gallery: string; busy: string }> = {
  sr: { camera: 'Slikaj', gallery: 'Iz arhive', busy: 'Obrada...' },
  en: { camera: 'Take photo', gallery: 'From gallery', busy: 'Processing...' },
  de: { camera: 'Fotografieren', gallery: 'Aus Galerie', busy: 'Wird verarbeitet...' },
  sk: { camera: 'Odfotiť', gallery: 'Z galérie', busy: 'Spracovanie...' },
  hu: { camera: 'Fotózás', gallery: 'Galériából', busy: 'Feldolgozás...' },
  fr: { camera: 'Prendre photo', gallery: 'Galerie', busy: 'Traitement...' },
  es: { camera: 'Hacer foto', gallery: 'De la galería', busy: 'Procesando...' },
  it: { camera: 'Scatta foto', gallery: 'Dalla galleria', busy: 'Elaborazione...' },
  other: { camera: 'Take photo', gallery: 'From gallery', busy: 'Processing...' },
};

/**
 * Reliable dual photo picker ("Slikaj" camera + "Iz arhive" gallery) for mobile & desktop.
 * Uses button + hidden input ref and ALWAYS resets input.value in `finally` AFTER async processing
 * so mobile browsers (Android Chrome / iOS Safari / WebView) never lose the File handle prematurely.
 */
export const PhotoUploadButtons: React.FC<PhotoUploadButtonsProps> = ({
  onFilesSelected,
  lang = 'sr',
  multiple = false,
  busy = false,
  disabled = false,
  cameraLabel,
  galleryLabel,
  busyLabel,
  compact = false,
  className = '',
}) => {
  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const galleryInputRef = useRef<HTMLInputElement | null>(null);
  const loc = LABELS[lang] || LABELS.sr;

  const handleChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const inputEl = e.currentTarget;
    const files = Array.from(inputEl.files || []);
    if (files.length === 0) return;
    try {
      await onFilesSelected(files);
    } finally {
      // Safe reset strictly AFTER async read/compression finishes
      try {
        inputEl.value = '';
      } catch {
        // ignore
      }
    }
  };

  const isDisabled = disabled || busy;
  const sizeClasses = compact
    ? 'min-h-[36px] px-2.5 py-1.5 text-[11px]'
    : 'min-h-[42px] px-3.5 py-2 text-xs';

  return (
    <div className={`inline-flex flex-wrap items-center gap-2 ${className}`}>
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleChange}
        className="sr-only"
        tabIndex={-1}
      />
      <input
        ref={galleryInputRef}
        type="file"
        accept="image/*"
        multiple={multiple}
        onChange={handleChange}
        className="sr-only"
        tabIndex={-1}
      />

      <button
        type="button"
        disabled={isDisabled}
        onClick={() => cameraInputRef.current?.click()}
        className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#134E3A]/35 bg-[#ECFDF5] font-bold text-[#134E3A] transition-colors hover:bg-[#D1FAE5] disabled:cursor-not-allowed disabled:opacity-55 ${sizeClasses}`}
      >
        {busy ? (
          <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin" aria-hidden="true" />
        ) : (
          <Camera className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        )}
        <span>{busy ? busyLabel || loc.busy : cameraLabel || loc.camera}</span>
      </button>

      <button
        type="button"
        disabled={isDisabled}
        onClick={() => galleryInputRef.current?.click()}
        className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] font-semibold text-[#141E19] transition-colors hover:bg-[#EEF2EC] disabled:cursor-not-allowed disabled:opacity-55 ${sizeClasses}`}
      >
        <ImageIcon className="h-3.5 w-3.5 shrink-0 text-[#134E3A]" aria-hidden="true" />
        <span>{galleryLabel || loc.gallery}</span>
      </button>
    </div>
  );
};
