import React, { useEffect, useState } from 'react';
import { RefreshCw, X } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import { LanguageCode } from '../types/fishing';

const UPDATE_LABELS: Record<LanguageCode, { title: string; btn: string }> = {
  sr: { title: 'Dostupna je nova verzija EuroFishHub-a', btn: 'Osveži sada' },
  en: { title: 'A new version of EuroFishHub is available', btn: 'Update now' },
  de: { title: 'Eine neue Version von EuroFishHub ist verfügbar', btn: 'Aktualisieren' },
  sk: { title: 'K dispozícii je nová verzia EuroFishHub', btn: 'Aktualizovať' },
  hu: { title: 'Elérhető az EuroFishHub új verziója', btn: 'Frissítés' },
  fr: { title: 'Une nouvelle version d’EuroFishHub est disponible', btn: 'Mettre à jour' },
  es: { title: 'Hay una nueva versión de EuroFishHub disponible', btn: 'Actualizar' },
  it: { title: 'È disponibile una nuova versione di EuroFishHub', btn: 'Aggiorna' },
  pl: { title: 'Dostępna jest nowa wersja EuroFishHub', btn: 'Odśwież teraz' },
  nl: { title: 'Er is een nieuwe versie van EuroFishHub beschikbaar', btn: 'Nu bijwerken' },
  ro: { title: 'Este disponibilă o nouă versiune EuroFishHub', btn: 'Actualizează acum' },
  other: { title: 'A new version of EuroFishHub is available', btn: 'Update now' },
};

export const PwaUpdateBanner: React.FC = () => {
  const { lang } = useI18n();
  const [waitingWorker, setWaitingWorker] = useState<ServiceWorker | null>(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return;

    let isMounted = true;
    const onControllerChange = () => {
      window.location.reload();
    };
    navigator.serviceWorker.addEventListener('controllerchange', onControllerChange);

    navigator.serviceWorker
      .getRegistration()
      .then((reg) => {
        if (!reg || !isMounted) return;
        if (reg.waiting) {
          setWaitingWorker(reg.waiting);
        }
        reg.addEventListener('updatefound', () => {
          const installing = reg.installing;
          if (!installing) return;
          installing.addEventListener('statechange', () => {
            if (
              installing.state === 'installed' &&
              navigator.serviceWorker.controller &&
              isMounted
            ) {
              setWaitingWorker(installing);
              setDismissed(false);
            }
          });
        });
      })
      .catch(() => {
        // Ignore SW errors in restricted environments
      });

    return () => {
      isMounted = false;
      navigator.serviceWorker.removeEventListener('controllerchange', onControllerChange);
    };
  }, []);

  if (!waitingWorker || dismissed) return null;

  const lbl = UPDATE_LABELS[lang] || UPDATE_LABELS.sr;

  return (
    <div
      role="status"
      className="fixed bottom-20 left-1/2 z-50 flex w-[calc(100%-2rem)] max-w-md -translate-x-1/2 items-center justify-between gap-3 rounded-2xl border border-[#134E3A]/30 bg-[#141E19] px-4 py-3 text-xs text-white shadow-lg sm:bottom-5"
    >
      <div className="flex items-center gap-2 min-w-0">
        <RefreshCw className="h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
        <span className="font-semibold truncate">{lbl.title}</span>
      </div>
      <div className="flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={() => {
            waitingWorker.postMessage({ type: 'SKIP_WAITING' });
            setTimeout(() => window.location.reload(), 300);
          }}
          className="min-h-[34px] rounded-lg bg-[#134E3A] px-3 font-bold text-white hover:bg-[#19634A] whitespace-nowrap"
        >
          {lbl.btn}
        </button>
        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label="Close"
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-white/70 hover:bg-white/10 hover:text-white"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
};
