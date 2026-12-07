import React, { useEffect, useMemo, useState } from 'react';
import { Check, ChevronRight, Compass, Fish, Globe2, Plus, X } from 'lucide-react';
import { useEnabledCountries } from '../context/EnabledCountriesContext';
import { getLocalizedCountryName } from '../data/europeanCountries';
import { useI18n } from '../i18n/I18nContext';
import { translateSpecies } from '../i18n/translations';
import { LangRecord, RiverStation } from '../types/fishing';

interface OnboardingSetupModalProps {
  open: boolean;
  onClose: () => void;
  initialCountryCode: string;
  initialStationId: string;
  initialFavoriteSpecies: string[];
  stations: RiverStation[];
  onComplete: (payload: {
    countryCode: string;
    stationId: string;
    favoriteSpecies: string[];
  }) => void;
}

const DEFAULT_SPECIES_OPTIONS = [
  'Šaran',
  'Smuđ',
  'Som',
  'Štuka',
  'Pastrmka',
  'Klen',
  'Bucov',
  'Mrena',
  'Deverika',
  'Babuška',
  'Grgeč',
  'Amur',
];

const LOCAL_SPECIES_CATALOG_KEY = 'efh_onboarding_species_catalog_v1';
const MAX_FAVORITES = 5;

function loadSpeciesCatalog(initialFavorites: string[]): string[] {
  let base = [...DEFAULT_SPECIES_OPTIONS];
  try {
    const raw = localStorage.getItem(LOCAL_SPECIES_CATALOG_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        const cleaned = parsed
          .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
          .map((item) => item.trim().slice(0, 40));
        base = cleaned;
      }
    }
  } catch {
    // Ignore storage errors
  }
  const merged = [...base];
  for (const fav of initialFavorites) {
    const clean = fav.trim();
    if (clean && !merged.some((x) => x.toLowerCase() === clean.toLowerCase())) {
      merged.push(clean);
    }
  }
  return merged;
}

function saveSpeciesCatalog(list: string[]): void {
  try {
    localStorage.setItem(LOCAL_SPECIES_CATALOG_KEY, JSON.stringify(list));
  } catch {
    // Ignore storage quota errors
  }
}

interface OnboardingCopy {
  title: string;
  subtitle: string;
  step1: string;
  step2: string;
  step3: string;
  countryHint: string;
  waterHint: string;
  speciesHint: string;
  nextBtn: string;
  backBtn: string;
  finishBtn: string;
  skipBtn: string;
}

const COPY: LangRecord<OnboardingCopy> = {
  sr: {
    title: 'Brzo podešavanje EuroFishHub-a',
    subtitle: '3 koraka da prilagodiš vode, lovostaje i pametna upozorenja sebi',
    step1: '1. Država',
    step2: '2. Matična voda',
    step3: '3. Omiljene vrste',
    countryHint: 'Izaberi državu radi automatskog prikaza zakona o lovostaju i minimalnih mera:',
    waterHint: 'Izaberi reku, jezero ili stanicu koju najčešće posećuješ:',
    speciesHint: 'Izaberi do 5 ciljanih vrsta za obaveštenja o lovostaju i prognozu:',
    nextBtn: 'Dalje',
    backBtn: 'Nazad',
    finishBtn: 'Sačuvaj podešavanja',
    skipBtn: 'Preskoči',
  },
  en: {
    title: 'Quick EuroFishHub Setup',
    subtitle: '3 steps to tailor waters, closed-season alerts & forecasts to you',
    step1: '1. Country',
    step2: '2. Home Water',
    step3: '3. Target Species',
    countryHint: 'Select your country for local closed-season & size limit regulations:',
    waterHint: 'Pick the river, lake, or hydro station you fish most often:',
    speciesHint: 'Choose up to 5 favorite species for closed-season reminders & tips:',
    nextBtn: 'Next',
    backBtn: 'Back',
    finishBtn: 'Save Preferences',
    skipBtn: 'Skip',
  },
  de: {
    title: 'Schnelleinrichtung EuroFishHub',
    subtitle: '3 Schritte für passende Gewässer, Schonzeiten & Warnungen',
    step1: '1. Land',
    step2: '2. Hausgewässer',
    step3: '3. Zielfische',
    countryHint: 'Wähle dein Land für lokale Schonzeiten und Mindestmaße:',
    waterHint: 'Wähle den Fluss, See oder Pegel, an dem du am häufigsten angelst:',
    speciesHint: 'Wähle bis zu 5 Zielfische für Schonzeit-Hinweise:',
    nextBtn: 'Weiter',
    backBtn: 'Zurück',
    finishBtn: 'Einstellungen speichern',
    skipBtn: 'Überspringen',
  },
  sk: {
    title: 'Rýchle nastavenie EuroFishHub',
    subtitle: '3 kroky na prispôsobenie vôd, dôb hájenia a upozornení',
    step1: '1. Krajina',
    step2: '2. Domovská voda',
    step3: '3. Obľúbené druhy',
    countryHint: 'Vyber krajinu pre presné zákony o dobe hájenia a lovných mierach:',
    waterHint: 'Vyber rieku, jazero alebo stanicu, kde najčastejšie lovíš:',
    speciesHint: 'Vyber až 5 obľúbených druhov pre pripomienky hájenia:',
    nextBtn: 'Ďalej',
    backBtn: 'Späť',
    finishBtn: 'Uložiť nastavenia',
    skipBtn: 'Preskočiť',
  },
  hu: {
    title: 'Gyors EuroFishHub beállítás',
    subtitle: '3 lépés a saját vizeid, tilalmi idők és riasztások beállításához',
    step1: '1. Ország',
    step2: '2. Hazai víz',
    step3: '3. Célhalak',
    countryHint: 'Válassz országot a helyi tilalmi idők és méretkorlátozások betöltéséhez:',
    waterHint: 'Válaszd ki a leggyakrabban látogatott folyót vagy tavat:',
    speciesHint: 'Válassz legfeljebb 5 kedvenc halfajt a tilalmi értesítésekhez:',
    nextBtn: 'Tovább',
    backBtn: 'Vissza',
    finishBtn: 'Beállítások mentése',
    skipBtn: 'Kihagyás',
  },
  fr: {
    title: 'Configuration rapide EuroFishHub',
    subtitle: '3 étapes pour personnaliser eaux, fermetures et alertes',
    step1: '1. Pays',
    step2: '2. Eau principale',
    step3: '3. Espèces cibles',
    countryHint: 'Choisissez votre pays pour la réglementation et les tailles légales :',
    waterHint: 'Sélectionnez la rivière, le lac ou la station que vous pêchez le plus :',
    speciesHint: 'Sélectionnez jusqu’à 5 espèces favorites pour les rappels :',
    nextBtn: 'Suivant',
    backBtn: 'Retour',
    finishBtn: 'Enregistrer',
    skipBtn: 'Passer',
  },
  es: {
    title: 'Configuración rápida EuroFishHub',
    subtitle: '3 pasos para adaptar aguas, vedas y alertas a tu perfil',
    step1: '1. País',
    step2: '2. Agua habitual',
    step3: '3. Especies',
    countryHint: 'Elige tu país para cargar vedas y tallas mínimas locales:',
    waterHint: 'Selecciona el río, embalse o estación donde pescas más:',
    speciesHint: 'Elige hasta 5 especies favoritas para avisos de veda:',
    nextBtn: 'Siguiente',
    backBtn: 'Atrás',
    finishBtn: 'Guardar ajustes',
    skipBtn: 'Omitir',
  },
  it: {
    title: 'Configurazione rapida EuroFishHub',
    subtitle: '3 passaggi per personalizzare acque, divieti e avvisi',
    step1: '1. Paese',
    step2: '2. Acqua abituale',
    step3: '3. Specie target',
    countryHint: 'Seleziona il paese per misure minime e periodi di divieto locali:',
    waterHint: 'Scegli il fiume, lago o stazione che frequenti di più:',
    speciesHint: 'Scegli fino a 5 specie preferite per gli avvisi di divieto:',
    nextBtn: 'Avanti',
    backBtn: 'Indietro',
    finishBtn: 'Salva preferenze',
    skipBtn: 'Salta',
  },
  other: {
    title: 'Quick EuroFishHub Setup',
    subtitle: '3 steps to tailor waters, closed-season alerts & forecasts to you',
    step1: '1. Country',
    step2: '2. Home Water',
    step3: '3. Target Species',
    countryHint: 'Select your country for local closed-season & size limit regulations:',
    waterHint: 'Pick the river, lake, or hydro station you fish most often:',
    speciesHint: 'Choose up to 5 favorite species for closed-season reminders & tips:',
    nextBtn: 'Next',
    backBtn: 'Back',
    finishBtn: 'Save Preferences',
    skipBtn: 'Skip',
  },
};

export const OnboardingSetupModal: React.FC<OnboardingSetupModalProps> = ({
  open,
  onClose,
  initialCountryCode,
  initialStationId,
  initialFavoriteSpecies,
  stations,
  onComplete,
}) => {
  const { lang } = useI18n();
  const { enabledCountries } = useEnabledCountries();
  const cp = COPY[lang] || COPY.en;
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [countryCode, setCountryCode] = useState(initialCountryCode || 'RS');
  const [stationId, setStationId] = useState(initialStationId || stations[0]?.id || '');
  const [favoriteSpecies, setFavoriteSpecies] = useState<string[]>(
    initialFavoriteSpecies.slice(0, MAX_FAVORITES)
  );
  const [speciesCatalog, setSpeciesCatalog] = useState<string[]>(() =>
    loadSpeciesCatalog(initialFavoriteSpecies)
  );
  const [customSpeciesInput, setCustomSpeciesInput] = useState('');

  useEffect(() => {
    if (!open) return;
    const capped = initialFavoriteSpecies.slice(0, MAX_FAVORITES);
    setStep(1);
    setCountryCode(initialCountryCode || 'RS');
    setStationId(initialStationId || stations[0]?.id || '');
    setFavoriteSpecies(capped);
    setSpeciesCatalog(loadSpeciesCatalog(capped));
    setCustomSpeciesInput('');
  }, [open, initialCountryCode, initialStationId, initialFavoriteSpecies, stations]);

  const prioritizedStations = useMemo(() => {
    const inCountry = stations.filter((s) => s.countryCode === countryCode);
    const others = stations.filter((s) => s.countryCode !== countryCode);
    return [...inCountry, ...others];
  }, [stations, countryCode]);

  if (!open) return null;

  const toggleSpecies = (sp: string) => {
    setFavoriteSpecies((prev) => {
      if (prev.includes(sp)) return prev.filter((x) => x !== sp);
      if (prev.length >= MAX_FAVORITES) return prev;
      return [...prev, sp];
    });
  };

  const handleRemoveFromCatalog = (sp: string) => {
    setSpeciesCatalog((prev) => {
      const next = prev.filter((x) => x !== sp);
      saveSpeciesCatalog(next);
      return next;
    });
    setFavoriteSpecies((prev) => prev.filter((x) => x !== sp));
  };

  const handleRestoreDefaults = () => {
    const next = [...DEFAULT_SPECIES_OPTIONS];
    setSpeciesCatalog(next);
    saveSpeciesCatalog(next);
  };

  const handleAddCustomSpecies = () => {
    const cleaned = customSpeciesInput.trim().replace(/\s+/g, ' ').slice(0, 40);
    if (cleaned.length < 2) return;
    const existing = speciesCatalog.find((x) => x.toLowerCase() === cleaned.toLowerCase());
    const targetName = existing || cleaned;
    if (!existing) {
      setSpeciesCatalog((prev) => {
        const next = [...prev, cleaned];
        saveSpeciesCatalog(next);
        return next;
      });
    }
    setFavoriteSpecies((prev) => {
      if (prev.some((x) => x.toLowerCase() === targetName.toLowerCase())) return prev;
      if (prev.length >= MAX_FAVORITES) return prev;
      return [...prev, targetName];
    });
    setCustomSpeciesInput('');
  };

  const isCatalogModified =
    speciesCatalog.length !== DEFAULT_SPECIES_OPTIONS.length ||
    speciesCatalog.some((sp, idx) => sp !== DEFAULT_SPECIES_OPTIONS[idx]);

  const handleCountryPick = (code: string) => {
    setCountryCode(code);
    const match = stations.find((s) => s.countryCode === code);
    if (match) setStationId(match.id);
  };

  const handleFinish = () => {
    onComplete({
      countryCode,
      stationId: stationId || prioritizedStations[0]?.id || '',
      favoriteSpecies: favoriteSpecies.slice(0, MAX_FAVORITES),
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[65] flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={cp.title}
    >
      <div className="w-full max-w-lg rounded-2xl border border-[#DDE3DA] bg-white p-5 shadow-2xl space-y-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-bold text-[#141E19]">{cp.title}</h2>
            <p className="text-xs text-[#5C6B63]">{cp.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={cp.skipBtn}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#DDE3DA] text-[#47554E] hover:bg-[#EEF2EC]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Stepper */}
        <div className="grid grid-cols-3 gap-2 text-[11px] font-bold">
          {[
            { num: 1 as const, label: cp.step1, icon: Globe2 },
            { num: 2 as const, label: cp.step2, icon: Compass },
            { num: 3 as const, label: cp.step3, icon: Fish },
          ].map(({ num, label, icon: Icon }) => (
            <button
              key={num}
              type="button"
              onClick={() => setStep(num)}
              className={`flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl border px-2 transition-colors ${
                step === num
                  ? 'border-[#134E3A] bg-[#134E3A] text-white'
                  : step > num
                    ? 'border-[#134E3A]/35 bg-[#EEF2EC] text-[#134E3A]'
                    : 'border-[#DDE3DA] bg-[#F7F8F5] text-[#5C6B63]'
              }`}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">{label}</span>
            </button>
          ))}
        </div>

        {/* Step 1: Country */}
        {step === 1 && (
          <div className="space-y-3">
            <p className="text-xs font-medium text-[#36443D]">{cp.countryHint}</p>
            <div className="grid max-h-[260px] grid-cols-2 gap-2 overflow-y-auto pr-1 sm:grid-cols-3">
              {enabledCountries.map((co) => {
                const active = countryCode === co.code;
                return (
                  <button
                    key={co.code}
                    type="button"
                    onClick={() => handleCountryPick(co.code)}
                    className={`flex min-h-[42px] items-center justify-between gap-1.5 rounded-xl border px-3 text-left text-xs font-semibold transition-colors ${
                      active
                        ? 'border-[#134E3A] bg-[#134E3A] text-white'
                        : 'border-[#DDE3DA] bg-[#F7F8F5] text-[#141E19] hover:bg-[#EEF2EC]'
                    }`}
                  >
                    <span className="truncate">
                      {getLocalizedCountryName(co.code, lang) || co.names.sr}
                    </span>
                    <span className="font-mono text-[10px] opacity-75 shrink-0">{co.code}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Step 2: Home Water */}
        {step === 2 && (
          <div className="space-y-3">
            <p className="text-xs font-medium text-[#36443D]">{cp.waterHint}</p>
            <div className="max-h-[260px] space-y-1.5 overflow-y-auto pr-1">
              {prioritizedStations.slice(0, 80).map((st) => {
                const active = stationId === st.id;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => setStationId(st.id)}
                    className={`flex min-h-[44px] w-full items-center justify-between gap-2 rounded-xl border px-3.5 text-left text-xs font-semibold transition-colors ${
                      active
                        ? 'border-[#134E3A] bg-[#134E3A] text-white'
                        : 'border-[#DDE3DA] bg-[#F7F8F5] text-[#141E19] hover:bg-[#EEF2EC]'
                    }`}
                  >
                    <span className="truncate">
                      {st.river} — {st.station}
                    </span>
                    <span className="font-mono text-[11px] opacity-75 shrink-0">
                      {st.countryCode || ''}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Step 3: Favorite Species */}
        {step === 3 && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-medium text-[#36443D]">
                {cp.speciesHint}{' '}
                <span className="font-mono font-bold tabular-nums text-[#134E3A]">
                  ({favoriteSpecies.length}/{MAX_FAVORITES})
                </span>
              </p>
              <div className="flex items-center gap-3">
                {favoriteSpecies.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setFavoriteSpecies([])}
                    className="text-[11px] font-semibold text-[#5C6B63] underline hover:text-[#141E19]"
                  >
                    {lang === 'sr' ? 'Očisti izbor' : 'Clear selection'}
                  </button>
                )}
                {isCatalogModified && (
                  <button
                    type="button"
                    onClick={handleRestoreDefaults}
                    className="text-[11px] font-semibold text-[#134E3A] underline hover:text-[#0F3F2F]"
                  >
                    {lang === 'sr' ? 'Vrati osnovnu listu' : 'Restore defaults'}
                  </button>
                )}
              </div>
            </div>

            <p className="text-[11px] text-[#5C6B63]">
              {lang === 'sr'
                ? 'Štikliraj do 5 vrsta za „Predlog šta pecati“ ili ih ukloni na ×. Ako ništa nije štiklirano, predlozi su nasumični.'
                : 'Check up to 5 target species for "What to fish", or remove any with ×. Leave empty for random suggestions.'}
            </p>

            {/* Unified Main Species Window */}
            {speciesCatalog.length > 0 ? (
              <div className="grid max-h-[225px] grid-cols-2 gap-2 overflow-y-auto pr-1 sm:grid-cols-3">
                {speciesCatalog.map((sp) => {
                  const active = favoriteSpecies.includes(sp);
                  const limitReached = !active && favoriteSpecies.length >= MAX_FAVORITES;
                  return (
                    <div
                      key={sp}
                      className={`flex min-h-[42px] items-stretch overflow-hidden rounded-xl border transition-colors ${
                        active
                          ? 'border-[#134E3A] bg-[#134E3A] text-white'
                          : limitReached
                            ? 'border-[#DDE3DA] bg-[#F7F8F5] text-[#5C6B63] opacity-65'
                            : 'border-[#DDE3DA] bg-[#F7F8F5] text-[#141E19] hover:bg-[#EEF2EC]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => toggleSpecies(sp)}
                        disabled={limitReached}
                        className="flex min-w-0 flex-1 items-center gap-2 pl-2.5 pr-1.5 text-left text-xs font-semibold disabled:cursor-not-allowed"
                      >
                        <span
                          className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors ${
                            active
                              ? 'border-white/80 bg-white text-[#134E3A]'
                              : 'border-[#94A39B] bg-white'
                          }`}
                          aria-hidden="true"
                        >
                          {active && <Check className="h-3 w-3 stroke-[3]" />}
                        </span>
                        <span className="truncate">{translateSpecies(sp, lang)}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemoveFromCatalog(sp)}
                        aria-label={
                          lang === 'sr'
                            ? `Ukloni ${translateSpecies(sp, lang)} iz prozora`
                            : `Remove ${translateSpecies(sp, lang)}`
                        }
                        title={lang === 'sr' ? 'Ukloni iz liste' : 'Remove from list'}
                        className={`flex w-8 shrink-0 items-center justify-center border-l transition-colors ${
                          active
                            ? 'border-white/20 text-white/75 hover:bg-white/15 hover:text-white'
                            : 'border-[#DDE3DA] text-[#5C6B63] hover:bg-[#FEE2E2] hover:text-[#991B1B]'
                        }`}
                      >
                        <X className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-[#DDE3DA] bg-[#F7F8F5] px-4 py-5 text-center text-xs text-[#5C6B63]">
                {lang === 'sr'
                  ? 'Lista vrsta je prazna — upiši svoju vrstu ispod ili klikni „Vrati osnovnu listu“.'
                  : 'Species list is empty — add your own below or click "Restore defaults".'}
              </div>
            )}

            {/* Manual species entry — adds directly into the main window above */}
            <div className="space-y-1.5 pt-1">
              <label
                htmlFor="onboarding-custom-species"
                className="block text-[11px] font-bold text-[#47554E]"
              >
                {lang === 'sr' ? 'Dodaj vrstu u glavni prozor' : 'Add species to the list'}
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="onboarding-custom-species"
                  type="text"
                  value={customSpeciesInput}
                  onChange={(e) => setCustomSpeciesInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddCustomSpecies();
                    }
                  }}
                  maxLength={40}
                  placeholder={
                    lang === 'sr'
                      ? 'npr. Tolstolobik, Linjak, Kečiga, Manić...'
                      : 'e.g. Tench, Barbel, Perch...'
                  }
                  className="min-h-[40px] flex-1 rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs text-[#141E19] focus:border-[#134E3A] focus:bg-white focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleAddCustomSpecies}
                  disabled={customSpeciesInput.trim().length < 2}
                  className="inline-flex min-h-[40px] items-center gap-1 rounded-xl bg-[#134E3A] px-3.5 text-xs font-semibold text-white hover:bg-[#0F3F2F] disabled:opacity-50 whitespace-nowrap shrink-0"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  {lang === 'sr' ? 'Dodaj' : 'Add'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Footer buttons */}
        <div className="flex items-center justify-between gap-2 border-t border-[#EEF2EC] pt-3">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => setStep((s) => (s === 3 ? 2 : 1))}
              className="min-h-[44px] rounded-xl border border-[#DDE3DA] bg-white px-4 text-xs font-semibold text-[#36443D] hover:bg-[#EEF2EC]"
            >
              {cp.backBtn}
            </button>
          ) : (
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] rounded-xl px-3 text-xs font-semibold text-[#5C6B63] hover:text-[#141E19]"
            >
              {cp.skipBtn}
            </button>
          )}

          {step < 3 ? (
            <button
              type="button"
              onClick={() => setStep((s) => (s === 1 ? 2 : 3))}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#134E3A] px-5 text-xs font-bold text-white hover:bg-[#0F3F2F]"
            >
              {cp.nextBtn}
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleFinish}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#134E3A] px-5 text-xs font-bold text-white hover:bg-[#0F3F2F]"
            >
              <Check className="h-4 w-4" aria-hidden="true" />
              {cp.finishBtn}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
