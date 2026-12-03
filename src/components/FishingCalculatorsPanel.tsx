import React, { useMemo, useState } from 'react';
import { Calculator, Fish, Scale, Waves } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import { translateSpecies } from '../i18n/translations';
import { LanguageCode } from '../types/fishing';

interface CalcCopy {
  title: string;
  subtitle: string;
  offlineNote: string;
  fishTitle: string;
  fishDesc: string;
  speciesLabel: string;
  lengthLabel: string;
  girthLabel: string;
  girthOptional: string;
  estimatedWeight: string;
  lineTitle: string;
  lineDesc: string;
  diameterLabel: string;
  monoEstimate: string;
  braidEstimate: string;
  peClass: string;
  gramsLabel: string;
  ouncesLabel: string;
  metersLabel: string;
  feetLabel: string;
  feederTitle: string;
  feederDesc: string;
  currentLabel: string;
  depthLabel: string;
  distanceLabel: string;
  recommendedLead: string;
  recommendedLine: string;
  currents: {
    still: string;
    slow: string;
    moderate: string;
    strong: string;
    flood: string;
  };
}

const COPY: Record<LanguageCode, CalcCopy> = {
  sr: {
    title: 'Offline ribolovački kalkulatori',
    subtitle: 'Radi 100% bez interneta na vodi — procena težine za Uhvati i pusti, strune i olova',
    offlineNote: 'Dostupno offline',
    fishTitle: 'Procena težine ribe (Catch & Release)',
    fishDesc: 'Izračunaj približnu težinu bez vage pomoću dužine i opcionog obima trbuha',
    speciesLabel: 'Vrsta ribe',
    lengthLabel: 'Dužina (cm)',
    girthLabel: 'Obim trbuha (cm)',
    girthOptional: 'opciono — za veću preciznost',
    estimatedWeight: 'Procenjena težina',
    lineTitle: 'Konvertor najlona, upredenice i mera',
    lineDesc: 'Preračunaj prečnik u nosivost (kg / lb / PE) i gramaturu (g ↔ oz)',
    diameterLabel: 'Prečnik strune (mm)',
    monoEstimate: 'Monofil (najlon)',
    braidEstimate: 'Upredenica (braid)',
    peClass: 'Japanska PE klasa',
    gramsLabel: 'Grami (g)',
    ouncesLabel: 'Unce (oz)',
    metersLabel: 'Metri (m)',
    feetLabel: 'Stope (ft)',
    feederTitle: 'Preporuka težine hranilice / olova',
    feederDesc: 'Odredi optimalnu gramažu prema brzini rečnog toka, dubini i daljini zabačaja',
    currentLabel: 'Brzina toka',
    depthLabel: 'Dubina (m)',
    distanceLabel: 'Daljina zabačaja (m)',
    recommendedLead: 'Preporučena težina olova / hranilice',
    recommendedLine: 'Preporučeni osnovni najlon / predvez',
    currents: {
      still: 'Mirna voda / jezero',
      slow: 'Slab tok (kanal / spora reka)',
      moderate: 'Umeren rečni tok',
      strong: 'Jak tok (Dunav / Sava / Drina)',
      flood: 'Brzak / povišen vodostaj',
    },
  },
  en: {
    title: 'Offline Angler Calculators',
    subtitle: 'Works 100% offline bankside — Catch & Release weight, line & feeder calculators',
    offlineNote: 'Offline ready',
    fishTitle: 'Fish Weight Estimator (Catch & Release)',
    fishDesc: 'Estimate fish weight without a scale from length and optional girth',
    speciesLabel: 'Fish Species',
    lengthLabel: 'Length (cm)',
    girthLabel: 'Girth (cm)',
    girthOptional: 'optional — improves accuracy',
    estimatedWeight: 'Estimated Weight',
    lineTitle: 'Line Strength & Unit Converter',
    lineDesc: 'Convert line diameter to breaking strain (kg / lb / PE) and g ↔ oz',
    diameterLabel: 'Line Diameter (mm)',
    monoEstimate: 'Monofilament',
    braidEstimate: 'Braided line',
    peClass: 'Japanese PE class',
    gramsLabel: 'Grams (g)',
    ouncesLabel: 'Ounces (oz)',
    metersLabel: 'Meters (m)',
    feetLabel: 'Feet (ft)',
    feederTitle: 'Feeder / Lead Weight Recommender',
    feederDesc: 'Optimal sinker or feeder weight based on river current, depth & cast distance',
    currentLabel: 'Current Speed',
    depthLabel: 'Depth (m)',
    distanceLabel: 'Cast Distance (m)',
    recommendedLead: 'Recommended Feeder / Lead',
    recommendedLine: 'Suggested Mainline / Hooklink',
    currents: {
      still: 'Stillwater / lake',
      slow: 'Slow flow / canal',
      moderate: 'Moderate river flow',
      strong: 'Strong river current',
      flood: 'Fast rapids / high water',
    },
  },
  de: {
    title: 'Offline-Angelrechner',
    subtitle: '100 % offline am Wasser — Fanggewicht, Schnur- & Futterkorbrechner',
    offlineNote: 'Offline verfügbar',
    fishTitle: 'Fischgewicht-Rechner (Catch & Release)',
    fishDesc: 'Gewicht ohne Waage aus Länge und optionalem Umfang schätzen',
    speciesLabel: 'Fischart',
    lengthLabel: 'Länge (cm)',
    girthLabel: 'Umfang (cm)',
    girthOptional: 'optional — genauer',
    estimatedWeight: 'Geschätztes Gewicht',
    lineTitle: 'Schnur- & Einheitenrechner',
    lineDesc: 'Durchmesser in Tragkraft (kg / lb / PE) sowie g ↔ oz umrechnen',
    diameterLabel: 'Schnurdurchmesser (mm)',
    monoEstimate: 'Monofil',
    braidEstimate: 'Geflochtene',
    peClass: 'PE-Klasse',
    gramsLabel: 'Gramm (g)',
    ouncesLabel: 'Unzen (oz)',
    metersLabel: 'Meter (m)',
    feetLabel: 'Fuß (ft)',
    feederTitle: 'Futterkorb- / Bleigewicht-Rechner',
    feederDesc: 'Optimales Gewicht nach Strömung, Tiefe und Wurfweite',
    currentLabel: 'Strömung',
    depthLabel: 'Tiefe (m)',
    distanceLabel: 'Wurfweite (m)',
    recommendedLead: 'Empfohlenes Blei / Korb',
    recommendedLine: 'Empfohlene Hauptschnur / Vorfach',
    currents: {
      still: 'Stillwasser / See',
      slow: 'Leichte Strömung / Kanal',
      moderate: 'Mittlere Strömung',
      strong: 'Starke Flussströmung',
      flood: 'Sehr stark / Hochwasser',
    },
  },
  sk: {
    title: 'Offline rybárske kalkulačky',
    subtitle: 'Funguje 100 % offline pri vode — odhad hmotnosti, vlasce a kŕmidlá',
    offlineNote: 'Offline pripravené',
    fishTitle: 'Odhad hmotnosti ryby (Chyť a pusť)',
    fishDesc: 'Odhadni hmotnosť bez váhy z dĺžky a voliteľného obvodu',
    speciesLabel: 'Druh ryby',
    lengthLabel: 'Dĺžka (cm)',
    girthLabel: 'Obvod (cm)',
    girthOptional: 'voliteľné — vyššia presnosť',
    estimatedWeight: 'Odhadovaná hmotnosť',
    lineTitle: 'Prevodník vlasca, šnúry a jednotiek',
    lineDesc: 'Prepočet priemeru na nosnosť (kg / lb / PE) a g ↔ oz',
    diameterLabel: 'Priemer (mm)',
    monoEstimate: 'Monofil',
    braidEstimate: 'Splietaná šnúra',
    peClass: 'PE trieda',
    gramsLabel: 'Gramy (g)',
    ouncesLabel: 'Unce (oz)',
    metersLabel: 'Metre (m)',
    feetLabel: 'Stopy (ft)',
    feederTitle: 'Odporúčaná záťaž kŕmidla / olova',
    feederDesc: 'Optimálna gramáž podľa prúdu rieky, hĺbky a vzdialenosti',
    currentLabel: 'Sila prúdu',
    depthLabel: 'Hĺbka (m)',
    distanceLabel: 'Vzdialenosť (m)',
    recommendedLead: 'Odporúčaná záťaž',
    recommendedLine: 'Odporúčaný kmeň / náväzec',
    currents: {
      still: 'Stojatá voda / jazero',
      slow: 'Slabý prúd / kanál',
      moderate: 'Stredný prúd',
      strong: 'Silný riečny prúd',
      flood: 'Rýchly prúd / zvýšená voda',
    },
  },
  hu: {
    title: 'Offline horgász kalkulátorok',
    subtitle: '100%-ban internet nélkül a parton — halsúly, zsinór és kosár kalkulátor',
    offlineNote: 'Offline használható',
    fishTitle: 'Halsúly becslő (Catch & Release)',
    fishDesc: 'Becsüld meg a hal súlyát mérleg nélkül hossz és körméret alapján',
    speciesLabel: 'Halfaj',
    lengthLabel: 'Hossz (cm)',
    girthLabel: 'Körméret (cm)',
    girthOptional: 'opcionális — pontosabb',
    estimatedWeight: 'Becsült súly',
    lineTitle: 'Zsinór és mértékegység váltó',
    lineDesc: 'Átmérő átváltása szakítószilárdságra (kg / lb / PE) és g ↔ oz',
    diameterLabel: 'Zsinór átmérő (mm)',
    monoEstimate: 'Monofil',
    braidEstimate: 'Fonott',
    peClass: 'PE osztály',
    gramsLabel: 'Gramm (g)',
    ouncesLabel: 'Uncia (oz)',
    metersLabel: 'Méter (m)',
    feetLabel: 'Láb (ft)',
    feederTitle: 'Etetőkosár / ólom súly ajánló',
    feederDesc: 'Optimális súly sodrás, mélység és dobástáv alapján',
    currentLabel: 'Sodrás erőssége',
    depthLabel: 'Mélység (m)',
    distanceLabel: 'Dobástáv (m)',
    recommendedLead: 'Ajánlott kosár / ólom',
    recommendedLine: 'Ajánlott főzsinór / előke',
    currents: {
      still: 'Állóvíz / tó',
      slow: 'Lassú csatorna',
      moderate: 'Közepes folyóvíz',
      strong: 'Erős sodrás',
      flood: 'Áradás / sebes víz',
    },
  },
  fr: {
    title: 'Calculateurs de pêche hors ligne',
    subtitle: '100 % hors ligne — poids no-kill, résistance ligne et plombée',
    offlineNote: 'Prêt hors ligne',
    fishTitle: 'Estimateur de poids (No-Kill)',
    fishDesc: 'Estimez le poids sans balance via la longueur et le tour de ventre',
    speciesLabel: 'Espèce',
    lengthLabel: 'Longueur (cm)',
    girthLabel: 'Tour de ventre (cm)',
    girthOptional: 'optionnel — plus précis',
    estimatedWeight: 'Poids estimé',
    lineTitle: 'Convertisseur fil, tresse & unités',
    lineDesc: 'Diamètre en résistance (kg / lb / PE) et g ↔ oz',
    diameterLabel: 'Diamètre (mm)',
    monoEstimate: 'Nylon (mono)',
    braidEstimate: 'Tresse',
    peClass: 'Classe PE',
    gramsLabel: 'Grammes (g)',
    ouncesLabel: 'Onces (oz)',
    metersLabel: 'Mètres (m)',
    feetLabel: 'Pieds (ft)',
    feederTitle: 'Poids de feeder / plomb recommandé',
    feederDesc: 'Grammage optimal selon courant, profondeur et distance',
    currentLabel: 'Courant',
    depthLabel: 'Profondeur (m)',
    distanceLabel: 'Distance (m)',
    recommendedLead: 'Plombée / feeder conseillé',
    recommendedLine: 'Corps de ligne / bas de ligne',
    currents: {
      still: 'Eau calme / lac',
      slow: 'Courant faible / canal',
      moderate: 'Courant modéré',
      strong: 'Courant fort',
      flood: 'Crue / rapide',
    },
  },
  es: {
    title: 'Calculadoras offline de pesca',
    subtitle: '100 % sin conexión — peso Captura y Suelta, líneas y plomos',
    offlineNote: 'Disponible offline',
    fishTitle: 'Estimador de peso (Captura y Suelta)',
    fishDesc: 'Calcula el peso aproximado sin báscula por longitud y perímetro',
    speciesLabel: 'Especie',
    lengthLabel: 'Longitud (cm)',
    girthLabel: 'Perímetro (cm)',
    girthOptional: 'opcional — más preciso',
    estimatedWeight: 'Peso estimado',
    lineTitle: 'Conversor de líneas y unidades',
    lineDesc: 'Diámetro a resistencia (kg / lb / PE) y g ↔ oz',
    diameterLabel: 'Diámetro (mm)',
    monoEstimate: 'Monofilamento',
    braidEstimate: 'Trenzado',
    peClass: 'Clase PE',
    gramsLabel: 'Gramos (g)',
    ouncesLabel: 'Onzas (oz)',
    metersLabel: 'Metros (m)',
    feetLabel: 'Pies (ft)',
    feederTitle: 'Peso de cebador / plomo recomendado',
    feederDesc: 'Gramaje óptimo según corriente, profundidad y distancia',
    currentLabel: 'Corriente',
    depthLabel: 'Profundidad (m)',
    distanceLabel: 'Distancia (m)',
    recommendedLead: 'Plomo / cebador recomendado',
    recommendedLine: 'Línea madre / bajo',
    currents: {
      still: 'Agua parada / embalse',
      slow: 'Corriente suave / canal',
      moderate: 'Corriente moderada',
      strong: 'Corriente fuerte',
      flood: 'Rápidos / crecida',
    },
  },
  it: {
    title: 'Calcolatori offline da pesca',
    subtitle: '100% offline in riva — peso Catch & Release, fili e pasturatori',
    offlineNote: 'Pronto offline',
    fishTitle: 'Stima peso pesce (Catch & Release)',
    fishDesc: 'Stima il peso senza bilancia da lunghezza e circonferenza',
    speciesLabel: 'Specie',
    lengthLabel: 'Lunghezza (cm)',
    girthLabel: 'Circonferenza (cm)',
    girthOptional: 'opzionale — più preciso',
    estimatedWeight: 'Peso stimato',
    lineTitle: 'Convertitore fili e unità',
    lineDesc: 'Diametro in carico di rottura (kg / lb / PE) e g ↔ oz',
    diameterLabel: 'Diametro (mm)',
    monoEstimate: 'Monofilo',
    braidEstimate: 'Trecciato',
    peClass: 'Classe PE',
    gramsLabel: 'Grammi (g)',
    ouncesLabel: 'Once (oz)',
    metersLabel: 'Metri (m)',
    feetLabel: 'Piedi (ft)',
    feederTitle: 'Peso pasturatore / piombo consigliato',
    feederDesc: 'Grammatura ideale per corrente, profondità e distanza',
    currentLabel: 'Corrente',
    depthLabel: 'Profondità (m)',
    distanceLabel: 'Distanza (m)',
    recommendedLead: 'Piombo / pasturatore consigliato',
    recommendedLine: 'Lenza madre / terminale',
    currents: {
      still: 'Acqua ferma / lago',
      slow: 'Corrente lenta / canale',
      moderate: 'Corrente moderata',
      strong: 'Corrente forte',
      flood: 'Rapide / piena',
    },
  },
  other: {
    title: 'Offline Angler Calculators',
    subtitle: 'Works 100% offline bankside — Catch & Release weight, line & feeder calculators',
    offlineNote: 'Offline ready',
    fishTitle: 'Fish Weight Estimator (Catch & Release)',
    fishDesc: 'Estimate fish weight without a scale from length and optional girth',
    speciesLabel: 'Fish Species',
    lengthLabel: 'Length (cm)',
    girthLabel: 'Girth (cm)',
    girthOptional: 'optional — improves accuracy',
    estimatedWeight: 'Estimated Weight',
    lineTitle: 'Line Strength & Unit Converter',
    lineDesc: 'Convert line diameter to breaking strain (kg / lb / PE) and g ↔ oz',
    diameterLabel: 'Line Diameter (mm)',
    monoEstimate: 'Monofilament',
    braidEstimate: 'Braided line',
    peClass: 'Japanese PE class',
    gramsLabel: 'Grams (g)',
    ouncesLabel: 'Ounces (oz)',
    metersLabel: 'Meters (m)',
    feetLabel: 'Feet (ft)',
    feederTitle: 'Feeder / Lead Weight Recommender',
    feederDesc: 'Optimal sinker or feeder weight based on river current, depth & cast distance',
    currentLabel: 'Current Speed',
    depthLabel: 'Depth (m)',
    distanceLabel: 'Cast Distance (m)',
    recommendedLead: 'Recommended Feeder / Lead',
    recommendedLine: 'Suggested Mainline / Hooklink',
    currents: {
      still: 'Stillwater / lake',
      slow: 'Slow flow / canal',
      moderate: 'Moderate river flow',
      strong: 'Strong river current',
      flood: 'Fast rapids / high water',
    },
  },
};

// Length-weight species coefficients: W_kg = (L_cm^3 * factor) / 100000
const SPECIES_FACTORS: Record<string, { lengthFactor: number; girthDivisor: number }> = {
  Šaran: { lengthFactor: 1.65, girthDivisor: 10800 },
  Smuđ: { lengthFactor: 0.92, girthDivisor: 11800 },
  Štuka: { lengthFactor: 0.72, girthDivisor: 12200 },
  Som: { lengthFactor: 0.85, girthDivisor: 11500 },
  Pastrmka: { lengthFactor: 1.08, girthDivisor: 11400 },
  Klen: { lengthFactor: 1.15, girthDivisor: 11200 },
  Bucov: { lengthFactor: 0.96, girthDivisor: 11600 },
};

const CURRENT_BASE_G: Record<'still' | 'slow' | 'moderate' | 'strong' | 'flood', [number, number]> = {
  still: [15, 35],
  slow: [30, 50],
  moderate: [50, 80],
  strong: [90, 140],
  flood: [130, 200],
};

export const FishingCalculatorsPanel: React.FC = () => {
  const { lang } = useI18n();
  const cp = COPY[lang] || COPY.en;

  // 1. Fish weight state
  const [species, setSpecies] = useState<string>('Šaran');
  const [lengthCm, setLengthCm] = useState<string>('65');
  const [girthCm, setGirthCm] = useState<string>('');

  // 2. Line & units state
  const [diameterMm, setDiameterMm] = useState<string>('0.25');
  const [gramsVal, setGramsVal] = useState<string>('60');
  const [metersVal, setMetersVal] = useState<string>('3.6');

  // 3. Feeder / lead state
  const [currentSpeed, setCurrentSpeed] = useState<'still' | 'slow' | 'moderate' | 'strong' | 'flood'>('moderate');
  const [depthM, setDepthM] = useState<string>('3.5');
  const [distanceM, setDistanceM] = useState<string>('35');

  const estimatedFishKg = useMemo(() => {
    const l = parseFloat(lengthCm);
    if (!Number.isFinite(l) || l <= 0) return null;
    const g = parseFloat(girthCm);
    const coeff = SPECIES_FACTORS[species] || SPECIES_FACTORS['Šaran'];
    if (Number.isFinite(g) && g > 0) {
      return (l * g * g) / coeff.girthDivisor;
    }
    return (Math.pow(l, 3) * coeff.lengthFactor) / 100000;
  }, [species, lengthCm, girthCm]);

  const lineStats = useMemo(() => {
    const d = parseFloat(diameterMm);
    if (!Number.isFinite(d) || d <= 0) return null;
    const monoKg = Math.max(0.4, Math.pow(d, 1.85) * 86);
    const braidKg = Math.max(1.5, Math.pow(d, 1.55) * 145);
    const pe = Math.max(0.2, Math.pow(d / 0.165, 2));
    return {
      monoKg,
      monoLb: monoKg * 2.20462,
      braidKg,
      braidLb: braidKg * 2.20462,
      pe,
    };
  }, [diameterMm]);

  const feederResult = useMemo(() => {
    const [baseMin, baseMax] = CURRENT_BASE_G[currentSpeed];
    const d = Math.max(0.5, parseFloat(depthM) || 2);
    const dist = Math.max(5, parseFloat(distanceM) || 25);
    const depthAdj = d > 4 ? Math.round((d - 4) * 8) : 0;
    const distAdj = dist > 40 ? Math.round((dist - 40) * 0.6) : 0;
    const minG = Math.round((baseMin + depthAdj + distAdj) / 5) * 5;
    const maxG = Math.round((baseMax + depthAdj + distAdj) / 5) * 5;
    const lineSuggestion =
      currentSpeed === 'flood' || currentSpeed === 'strong'
        ? '0.26–0.30 mm / 0.18–0.22 mm'
        : currentSpeed === 'moderate'
          ? '0.22–0.25 mm / 0.14–0.18 mm'
          : '0.18–0.22 mm / 0.12–0.16 mm';
    return {
      minG,
      maxG,
      minOz: (minG / 28.3495).toFixed(1),
      maxOz: (maxG / 28.3495).toFixed(1),
      lineSuggestion,
    };
  }, [currentSpeed, depthM, distanceM]);

  const gramsNum = parseFloat(gramsVal);
  const metersNum = parseFloat(metersVal);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-lg font-bold text-[#141E19]">{cp.title}</h2>
          <p className="text-xs text-[#5C6B63]">{cp.subtitle}</p>
        </div>
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#134E3A]">
          <Calculator className="h-3.5 w-3.5" aria-hidden="true" />
          {cp.offlineNote}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {/* 1. Catch & Release Weight Estimator */}
        <section className="rounded-2xl border border-[#DDE3DA] bg-white p-5 space-y-4">
          <div className="flex items-start gap-2.5">
            <Fish className="mt-0.5 h-5 w-5 text-[#134E3A] shrink-0" aria-hidden="true" />
            <div>
              <h3 className="font-display text-sm font-bold text-[#141E19]">{cp.fishTitle}</h3>
              <p className="text-[11px] text-[#5C6B63]">{cp.fishDesc}</p>
            </div>
          </div>

          <div className="space-y-3">
            <div>
              <label htmlFor="calc-species" className="block text-xs font-semibold text-[#47554E]">
                {cp.speciesLabel}
              </label>
              <select
                id="calc-species"
                value={species}
                onChange={(e) => setSpecies(e.target.value)}
                className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-sm text-[#141E19]"
              >
                {Object.keys(SPECIES_FACTORS).map((sp) => (
                  <option key={sp} value={sp}>
                    {translateSpecies(sp, lang)}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label htmlFor="calc-len" className="block text-xs font-semibold text-[#47554E]">
                  {cp.lengthLabel}
                </label>
                <input
                  id="calc-len"
                  type="number"
                  min={10}
                  max={280}
                  step="1"
                  value={lengthCm}
                  onChange={(e) => setLengthCm(e.target.value)}
                  className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 font-mono text-sm tabular-nums text-[#141E19]"
                />
              </div>
              <div>
                <label htmlFor="calc-girth" className="block text-xs font-semibold text-[#47554E]">
                  {cp.girthLabel}
                </label>
                <input
                  id="calc-girth"
                  type="number"
                  min={5}
                  max={180}
                  step="1"
                  value={girthCm}
                  onChange={(e) => setGirthCm(e.target.value)}
                  placeholder="—"
                  className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 font-mono text-sm tabular-nums text-[#141E19]"
                />
              </div>
            </div>
            <p className="text-[11px] text-[#5C6B63]">{cp.girthOptional}</p>
          </div>

          <div className="rounded-xl border border-[#134E3A]/20 bg-[#EEF2EC]/70 p-4">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-[#47554E]">
              {cp.estimatedWeight}
            </p>
            <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-[#134E3A]">
              {estimatedFishKg !== null ? `${estimatedFishKg.toFixed(2)} kg` : '—'}
              {estimatedFishKg !== null && (
                <span className="ml-2 text-xs font-semibold text-[#47554E]">
                  ({(estimatedFishKg * 2.20462).toFixed(1)} lb)
                </span>
              )}
            </p>
          </div>
        </section>

        {/* 2. Line Strength & Unit Converter */}
        <section className="rounded-2xl border border-[#DDE3DA] bg-white p-5 space-y-4">
          <div className="flex items-start gap-2.5">
            <Scale className="mt-0.5 h-5 w-5 text-[#134E3A] shrink-0" aria-hidden="true" />
            <div>
              <h3 className="font-display text-sm font-bold text-[#141E19]">{cp.lineTitle}</h3>
              <p className="text-[11px] text-[#5C6B63]">{cp.lineDesc}</p>
            </div>
          </div>

          <div className="space-y-3">
            <div>
              <label htmlFor="calc-dia" className="block text-xs font-semibold text-[#47554E]">
                {cp.diameterLabel}
              </label>
              <input
                id="calc-dia"
                type="number"
                min={0.06}
                max={1.0}
                step="0.02"
                value={diameterMm}
                onChange={(e) => setDiameterMm(e.target.value)}
                className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 font-mono text-sm tabular-nums text-[#141E19]"
              />
            </div>

            {lineStats && (
              <div className="grid grid-cols-3 gap-2 rounded-xl border border-[#EEF2EC] bg-[#F7F8F5] p-3 text-center">
                <div>
                  <p className="text-[10px] font-semibold uppercase text-[#5C6B63]">
                    {cp.monoEstimate}
                  </p>
                  <p className="mt-0.5 font-mono text-xs font-bold tabular-nums text-[#141E19]">
                    {lineStats.monoKg.toFixed(1)} kg
                  </p>
                  <p className="font-mono text-[10px] tabular-nums text-[#5C6B63]">
                    {lineStats.monoLb.toFixed(1)} lb
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-semibold uppercase text-[#5C6B63]">
                    {cp.braidEstimate}
                  </p>
                  <p className="mt-0.5 font-mono text-xs font-bold tabular-nums text-[#134E3A]">
                    {lineStats.braidKg.toFixed(1)} kg
                  </p>
                  <p className="font-mono text-[10px] tabular-nums text-[#5C6B63]">
                    {lineStats.braidLb.toFixed(1)} lb
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-semibold uppercase text-[#5C6B63]">
                    {cp.peClass}
                  </p>
                  <p className="mt-0.5 font-mono text-xs font-bold tabular-nums text-[#B45309]">
                    PE #{lineStats.pe.toFixed(1)}
                  </p>
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-2.5 border-t border-[#EEF2EC] pt-3">
              <div>
                <label htmlFor="calc-grams" className="block text-[11px] font-semibold text-[#47554E]">
                  {cp.gramsLabel}
                </label>
                <input
                  id="calc-grams"
                  type="number"
                  min={0}
                  step="5"
                  value={gramsVal}
                  onChange={(e) => setGramsVal(e.target.value)}
                  className="mt-1 min-h-[38px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-2.5 font-mono text-xs tabular-nums"
                />
                <p className="mt-1 font-mono text-[11px] font-semibold tabular-nums text-[#134E3A]">
                  {cp.ouncesLabel}: {Number.isFinite(gramsNum) ? (gramsNum / 28.3495).toFixed(2) : '—'} oz
                </p>
              </div>
              <div>
                <label htmlFor="calc-meters" className="block text-[11px] font-semibold text-[#47554E]">
                  {cp.metersLabel}
                </label>
                <input
                  id="calc-meters"
                  type="number"
                  min={0}
                  step="0.3"
                  value={metersVal}
                  onChange={(e) => setMetersVal(e.target.value)}
                  className="mt-1 min-h-[38px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-2.5 font-mono text-xs tabular-nums"
                />
                <p className="mt-1 font-mono text-[11px] font-semibold tabular-nums text-[#134E3A]">
                  {cp.feetLabel}: {Number.isFinite(metersNum) ? (metersNum * 3.28084).toFixed(1) : '—'} ft
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 3. Feeder / Lead Weight Recommender */}
        <section className="rounded-2xl border border-[#DDE3DA] bg-white p-5 space-y-4">
          <div className="flex items-start gap-2.5">
            <Waves className="mt-0.5 h-5 w-5 text-[#134E3A] shrink-0" aria-hidden="true" />
            <div>
              <h3 className="font-display text-sm font-bold text-[#141E19]">{cp.feederTitle}</h3>
              <p className="text-[11px] text-[#5C6B63]">{cp.feederDesc}</p>
            </div>
          </div>

          <div className="space-y-3">
            <div>
              <label htmlFor="calc-current" className="block text-xs font-semibold text-[#47554E]">
                {cp.currentLabel}
              </label>
              <select
                id="calc-current"
                value={currentSpeed}
                onChange={(e) =>
                  setCurrentSpeed(e.target.value as 'still' | 'slow' | 'moderate' | 'strong' | 'flood')
                }
                className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-sm text-[#141E19]"
              >
                <option value="still">{cp.currents.still}</option>
                <option value="slow">{cp.currents.slow}</option>
                <option value="moderate">{cp.currents.moderate}</option>
                <option value="strong">{cp.currents.strong}</option>
                <option value="flood">{cp.currents.flood}</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label htmlFor="calc-depth" className="block text-xs font-semibold text-[#47554E]">
                  {cp.depthLabel}
                </label>
                <input
                  id="calc-depth"
                  type="number"
                  min={0.5}
                  max={25}
                  step="0.5"
                  value={depthM}
                  onChange={(e) => setDepthM(e.target.value)}
                  className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 font-mono text-sm tabular-nums"
                />
              </div>
              <div>
                <label htmlFor="calc-dist" className="block text-xs font-semibold text-[#47554E]">
                  {cp.distanceLabel}
                </label>
                <input
                  id="calc-dist"
                  type="number"
                  min={5}
                  max={140}
                  step="5"
                  value={distanceM}
                  onChange={(e) => setDistanceM(e.target.value)}
                  className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 font-mono text-sm tabular-nums"
                />
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-[#134E3A]/20 bg-[#EEF2EC]/70 p-4 space-y-1.5">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-[#47554E]">
              {cp.recommendedLead}
            </p>
            <p className="font-mono text-xl font-bold tabular-nums text-[#134E3A]">
              {feederResult.minG}–{feederResult.maxG} g{' '}
              <span className="text-xs font-semibold text-[#47554E]">
                ({feederResult.minOz}–{feederResult.maxOz} oz)
              </span>
            </p>
            <p className="text-[11px] text-[#36443D]">
              {cp.recommendedLine}:{' '}
              <span className="font-mono font-semibold">{feederResult.lineSuggestion}</span>
            </p>
          </div>
        </section>
      </div>
    </div>
  );
};
