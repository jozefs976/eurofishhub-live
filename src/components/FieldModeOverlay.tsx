import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Camera,
  Check,
  Clock,
  Fish,
  Gauge,
  MapPin,
  Moon,
  Navigation,
  Thermometer,
  Utensils,
  Waves,
  Wind,
  X,
} from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import { getPhaseCText } from '../i18n/phaseCTranslations';
import {
  FeedingLog,
  LanguageCode,
  RiverStation,
  SosReason,
  WeatherSnapshot,
} from '../types/fishing';
import { compressImageFile } from '../utils/imageUtils';

interface FieldModeOverlayProps {
  open: boolean;
  onClose: () => void;
  station: RiverStation;
  weather: WeatherSnapshot | null;
  feedings: FeedingLog[];
  nightRedMode: boolean;
  onToggleNightRed: () => void;
  onQuickAddCatch: () => void;
  onQuickPhotoCatch?: (photoDataUrl: string) => void;
  onQuickLogFeeding: () => Promise<void>;
  onOpenMap: () => void;
  isSignedIn: boolean;
  onBroadcastSos?: (payload: {
    reason: SosReason;
    details: string;
    lat: number;
    lng: number;
  }) => Promise<void>;
}

interface FieldModeCopy {
  title: string;
  subtitle: string;
  closeBtn: string;
  quickCatch: string;
  quickCatchDesc: string;
  quickFeed: string;
  quickFeedDesc: string;
  feedLogged: string;
  openMap: string;
  openMapDesc: string;
  nightRedOn: string;
  nightRedOff: string;
  nightRedDesc: string;
  sosTitle: string;
  sosDesc: string;
  sosConfirmSend: string;
  sosSending: string;
  sosSent: string;
  sosSignInNeeded: string;
  activeTimer: string;
  timerDue: string;
  pressure: string;
  wind: string;
  waterLevel: string;
  waterTemp: string;
  reasons: Record<SosReason, string>;
}

const COPY: Record<LanguageCode, FieldModeCopy> = {
  sr: {
    title: 'Režim na vodi',
    subtitle: 'Velika dugmad za mokre ruke, jako sunce i noćni ribolov',
    closeBtn: 'Zatvori',
    quickCatch: 'Brzi ulov',
    quickCatchDesc: 'Upiši vrstu, težinu i sliku',
    quickFeed: 'Prihrana sada (+45m)',
    quickFeedDesc: 'Pokreni tajmer hranjenja',
    feedLogged: 'Prihrana zabeležena!',
    openMap: 'Mapa i GPS tačke',
    openMapDesc: 'Sonar, mesta i zabrane',
    nightRedOn: 'Noćni crveni: UKLJ.',
    nightRedOff: 'Noćni crveni mod',
    nightRedDesc: 'Štiti noćni vid na obali',
    sosTitle: 'SOS HITNA POMOĆ',
    sosDesc: 'Pošalji GPS lokaciju ribolovcima u krugu od 10 km',
    sosConfirmSend: 'Pošalji SOS signal odmah',
    sosSending: 'Šaljem GPS SOS...',
    sosSent: 'SOS signal je poslat!',
    sosSignInNeeded: 'Prijavi se za slanje SOS signala uživo.',
    activeTimer: 'Sledeća prihrana za',
    timerDue: 'Vreme je za novu prihranu!',
    pressure: 'Pritisak',
    wind: 'Vetar',
    waterLevel: 'Vodostaj',
    waterTemp: 'Temp. vode',
    reasons: {
      fuel: 'Ostao bez goriva',
      sinking: 'Voda u čamcu / kvar',
      medical: 'Hitna medicinska pomoć',
      stranded: 'Nasukan / zaglavljen',
      other: 'Druga hitna situacija',
    },
  },
  en: {
    title: 'On-Water Field Mode',
    subtitle: 'Oversized controls built for wet hands, bright sun & night fishing',
    closeBtn: 'Close',
    quickCatch: 'Quick Catch',
    quickCatchDesc: 'Log species, weight & photo',
    quickFeed: 'Log Feeding (+45m)',
    quickFeedDesc: 'Start next baiting timer',
    feedLogged: 'Feeding logged!',
    openMap: 'Map & GPS Spots',
    openMapDesc: 'Sonar, spots & restricted zones',
    nightRedOn: 'Night Red: ON',
    nightRedOff: 'Night Red Mode',
    nightRedDesc: 'Preserves bankside night vision',
    sosTitle: 'SOS EMERGENCY',
    sosDesc: 'Broadcast GPS coordinates to anglers within 10 km',
    sosConfirmSend: 'Send SOS Alert Now',
    sosSending: 'Sending GPS SOS...',
    sosSent: 'SOS alert broadcasted!',
    sosSignInNeeded: 'Sign in to broadcast a live SOS alert.',
    activeTimer: 'Next feeding in',
    timerDue: 'Time to re-bait now!',
    pressure: 'Pressure',
    wind: 'Wind',
    waterLevel: 'Water level',
    waterTemp: 'Water temp',
    reasons: {
      fuel: 'Out of fuel',
      sinking: 'Taking on water / breakdown',
      medical: 'Medical emergency',
      stranded: 'Stranded / stuck',
      other: 'Other emergency',
    },
  },
  de: {
    title: 'Am-Wasser-Modus',
    subtitle: 'Große Tasten für nasse Hände, Sonne und Nachtangeln',
    closeBtn: 'Schließen',
    quickCatch: 'Schnellfang',
    quickCatchDesc: 'Art, Gewicht & Foto erfassen',
    quickFeed: 'Anfüttern (+45 Min)',
    quickFeedDesc: 'Futter-Timer starten',
    feedLogged: 'Fütterung gespeichert!',
    openMap: 'Karte & GPS-Spots',
    openMapDesc: 'Sonar, Spots & Sperrzonen',
    nightRedOn: 'Nachtrot: AN',
    nightRedOff: 'Nachtrot-Modus',
    nightRedDesc: 'Schont die Nachtsicht am Ufer',
    sosTitle: 'SOS NOTRUF',
    sosDesc: 'GPS-Position im 10-km-Umkreis senden',
    sosConfirmSend: 'SOS jetzt senden',
    sosSending: 'Sende GPS-SOS...',
    sosSent: 'SOS-Signal gesendet!',
    sosSignInNeeded: 'Anmelden für Live-SOS-Notruf.',
    activeTimer: 'Nächste Fütterung in',
    timerDue: 'Zeit zum Nachfüttern!',
    pressure: 'Luftdruck',
    wind: 'Wind',
    waterLevel: 'Pegel',
    waterTemp: 'Wassertemp.',
    reasons: {
      fuel: 'Kein Treibstoff',
      sinking: 'Wassereinbruch / Panne',
      medical: 'Medizinischer Notfall',
      stranded: 'Gestrandet / festgesetzt',
      other: 'Anderer Notfall',
    },
  },
  sk: {
    title: 'Režim na vode',
    subtitle: 'Veľké tlačidlá pre mokré ruky, slnko a nočný lov',
    closeBtn: 'Zavrieť',
    quickCatch: 'Rýchly úlovok',
    quickCatchDesc: 'Zapíš druh, váhu a fotku',
    quickFeed: 'Kŕmenie teraz (+45m)',
    quickFeedDesc: 'Spustiť časovač kŕmenia',
    feedLogged: 'Kŕmenie uložené!',
    openMap: 'Mapa a GPS miesta',
    openMapDesc: 'Sonar, miesta a zákazy',
    nightRedOn: 'Nočná červená: ZAP',
    nightRedOff: 'Nočný červený režim',
    nightRedDesc: 'Šetrí nočný zrak pri brehu',
    sosTitle: 'SOS NÚDZOVÁ POMOC',
    sosDesc: 'Odošli GPS polohu rybárom v okruhu 10 km',
    sosConfirmSend: 'Odoslať SOS signál teraz',
    sosSending: 'Odosielam GPS SOS...',
    sosSent: 'SOS signál bol odoslaný!',
    sosSignInNeeded: 'Prihlás sa pre odoslanie živého SOS.',
    activeTimer: 'Ďalšie kŕmenie o',
    timerDue: 'Čas na nové zakŕmenie!',
    pressure: 'Tlak',
    wind: 'Vietor',
    waterLevel: 'Vodný stav',
    waterTemp: 'Tepl. vody',
    reasons: {
      fuel: 'Došlo palivo',
      sinking: 'Voda v člne / porucha',
      medical: 'Zdravotná pomoc',
      stranded: 'Uviaznutý',
      other: 'Iná núdzová situácia',
    },
  },
  hu: {
    title: 'Vízparti mód',
    subtitle: 'Nagy gombok vizes kézhez, napsütéshez és éjszakai horgászathoz',
    closeBtn: 'Bezárás',
    quickCatch: 'Gyors fogás',
    quickCatchDesc: 'Faj, súly és fotó rögzítése',
    quickFeed: 'Etetés most (+45p)',
    quickFeedDesc: 'Etetési időzítő indítása',
    feedLogged: 'Etetés rögzítve!',
    openMap: 'Térkép és GPS helyek',
    openMapDesc: 'Szonár, helyek és tilalmi zónák',
    nightRedOn: 'Éjszakai piros: BE',
    nightRedOff: 'Éjszakai piros mód',
    nightRedDesc: 'Kíméli az éjszakai látást',
    sosTitle: 'SOS VÉSZJELZÉS',
    sosDesc: 'GPS koordináták küldése 10 km-es körzetben',
    sosConfirmSend: 'SOS küldése most',
    sosSending: 'GPS SOS küldése...',
    sosSent: 'SOS jelzés elküldve!',
    sosSignInNeeded: 'Jelentkezz be az élő SOS küldéséhez.',
    activeTimer: 'Következő etetés',
    timerDue: 'Ideje újra etetni!',
    pressure: 'Légnyomás',
    wind: 'Szél',
    waterLevel: 'Vízállás',
    waterTemp: 'Vízhőfok',
    reasons: {
      fuel: 'Kifogyott az üzemanyag',
      sinking: 'Csónak meghibásodás',
      medical: 'Orvosi vészhelyzet',
      stranded: 'Elakadtam',
      other: 'Egyéb vészhelyzet',
    },
  },
  fr: {
    title: 'Mode au bord de l’eau',
    subtitle: 'Grands boutons pour mains mouillées, plein soleil et pêche de nuit',
    closeBtn: 'Fermer',
    quickCatch: 'Prise rapide',
    quickCatchDesc: 'Espèce, poids et photo',
    quickFeed: 'Amorçage (+45 min)',
    quickFeedDesc: 'Lancer le minuteur',
    feedLogged: 'Amorçage enregistré !',
    openMap: 'Carte & Spots GPS',
    openMapDesc: 'Sondeur, spots et zones interdites',
    nightRedOn: 'Rouge nuit : ACTIF',
    nightRedOff: 'Mode rouge nuit',
    nightRedDesc: 'Préserve la vision nocturne',
    sosTitle: 'URGENCE SOS',
    sosDesc: 'Envoyer la position GPS aux pêcheurs à 10 km',
    sosConfirmSend: 'Envoyer l’alerte SOS',
    sosSending: 'Envoi GPS SOS...',
    sosSent: 'Alerte SOS envoyée !',
    sosSignInNeeded: 'Connectez-vous pour envoyer un SOS.',
    activeTimer: 'Prochain amorçage dans',
    timerDue: 'C’est l’heure de réamorcer !',
    pressure: 'Pression',
    wind: 'Vent',
    waterLevel: 'Niveau d’eau',
    waterTemp: 'Temp. eau',
    reasons: {
      fuel: 'Panne de carburant',
      sinking: 'Avarie / voie d’eau',
      medical: 'Urgence médicale',
      stranded: 'Échoué / bloqué',
      other: 'Autre urgence',
    },
  },
  es: {
    title: 'Modo en el agua',
    subtitle: 'Botones grandes para manos mojadas, sol intenso y pesca nocturna',
    closeBtn: 'Cerrar',
    quickCatch: 'Captura rápida',
    quickCatchDesc: 'Especie, peso y foto',
    quickFeed: 'Cebado ahora (+45m)',
    quickFeedDesc: 'Iniciar temporizador',
    feedLogged: '¡Cebado guardado!',
    openMap: 'Mapa y puntos GPS',
    openMapDesc: 'Sonda, puestos y vedas',
    nightRedOn: 'Rojo noche: ACTIVO',
    nightRedOff: 'Modo rojo noche',
    nightRedDesc: 'Protege la visión nocturna',
    sosTitle: 'EMERGENCIA SOS',
    sosDesc: 'Enviar ubicación GPS a pescadores a 10 km',
    sosConfirmSend: 'Enviar alerta SOS ahora',
    sosSending: 'Enviando GPS SOS...',
    sosSent: '¡Alerta SOS enviada!',
    sosSignInNeeded: 'Inicia sesión para enviar un SOS.',
    activeTimer: 'Próximo cebado en',
    timerDue: '¡Hora de cebar de nuevo!',
    pressure: 'Presión',
    wind: 'Viento',
    waterLevel: 'Nivel agua',
    waterTemp: 'Temp. agua',
    reasons: {
      fuel: 'Sin combustible',
      sinking: 'Avería / entrada de agua',
      medical: 'Emergencia médica',
      stranded: 'Varado / atrapado',
      other: 'Otra emergencia',
    },
  },
  it: {
    title: 'Modalità in pesca',
    subtitle: 'Pulsanti grandi per mani bagnate, sole forte e pesca notturna',
    closeBtn: 'Chiudi',
    quickCatch: 'Cattura rapida',
    quickCatchDesc: 'Specie, peso e foto',
    quickFeed: 'Pastura ora (+45m)',
    quickFeedDesc: 'Avvia timer pasturazione',
    feedLogged: 'Pasturazione salvata!',
    openMap: 'Mappa e Spot GPS',
    openMapDesc: 'Ecoscandaglio, spot e divieti',
    nightRedOn: 'Rosso notte: ON',
    nightRedOff: 'Modalità rosso notte',
    nightRedDesc: 'Preserva la visione notturna',
    sosTitle: 'EMERGENZA SOS',
    sosDesc: 'Invia GPS ai pescatori nel raggio di 10 km',
    sosConfirmSend: 'Invia allerta SOS ora',
    sosSending: 'Invio GPS SOS...',
    sosSent: 'Allerta SOS inviata!',
    sosSignInNeeded: 'Accedi per inviare un SOS dal vivo.',
    activeTimer: 'Prossima pastura tra',
    timerDue: 'È ora di pasturare!',
    pressure: 'Pressione',
    wind: 'Vento',
    waterLevel: 'Livello',
    waterTemp: 'Temp. acqua',
    reasons: {
      fuel: 'Senza carburante',
      sinking: 'Avaria / acqua a bordo',
      medical: 'Emergenza medica',
      stranded: 'Arenato / bloccato',
      other: 'Altra emergenza',
    },
  },
  other: {
    title: 'On-Water Field Mode',
    subtitle: 'Oversized controls built for wet hands, bright sun & night fishing',
    closeBtn: 'Close',
    quickCatch: 'Quick Catch',
    quickCatchDesc: 'Log species, weight & photo',
    quickFeed: 'Log Feeding (+45m)',
    quickFeedDesc: 'Start next baiting timer',
    feedLogged: 'Feeding logged!',
    openMap: 'Map & GPS Spots',
    openMapDesc: 'Sonar, spots & restricted zones',
    nightRedOn: 'Night Red: ON',
    nightRedOff: 'Night Red Mode',
    nightRedDesc: 'Preserves bankside night vision',
    sosTitle: 'SOS EMERGENCY',
    sosDesc: 'Broadcast GPS coordinates to anglers within 10 km',
    sosConfirmSend: 'Send SOS Alert Now',
    sosSending: 'Sending GPS SOS...',
    sosSent: 'SOS alert broadcasted!',
    sosSignInNeeded: 'Sign in to broadcast a live SOS alert.',
    activeTimer: 'Next feeding in',
    timerDue: 'Time to re-bait now!',
    pressure: 'Pressure',
    wind: 'Wind',
    waterLevel: 'Water level',
    waterTemp: 'Water temp',
    reasons: {
      fuel: 'Out of fuel',
      sinking: 'Taking on water / breakdown',
      medical: 'Medical emergency',
      stranded: 'Stranded / stuck',
      other: 'Other emergency',
    },
  },
};

export const FieldModeOverlay: React.FC<FieldModeOverlayProps> = ({
  open,
  onClose,
  station,
  weather,
  feedings,
  nightRedMode,
  onToggleNightRed,
  onQuickAddCatch,
  onQuickPhotoCatch,
  onQuickLogFeeding,
  onOpenMap,
  isSignedIn,
  onBroadcastSos,
}) => {
  const { lang } = useI18n();
  const cp = COPY[lang] || COPY.en;
  const pc = getPhaseCText(lang);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [feedingSaving, setFeedingSaving] = useState(false);
  const [feedingDone, setFeedingDone] = useState(false);
  const [cameraBusy, setCameraBusy] = useState(false);
  const [sosExpanded, setSosExpanded] = useState(false);
  const [sosReason, setSosReason] = useState<SosReason>('stranded');
  const [sosSending, setSosSending] = useState(false);
  const [sosSent, setSosSent] = useState(false);

  const handleFieldPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !onQuickPhotoCatch) return;
    setCameraBusy(true);
    try {
      const compressed = await compressImageFile(file, 960, 0.78, 320000);
      onClose();
      onQuickPhotoCatch(compressed);
    } finally {
      setCameraBusy(false);
      e.target.value = '';
    }
  };

  useEffect(() => {
    if (!open) return;
    const id = window.setInterval(() => setNowMs(Date.now()), 15000);
    return () => window.clearInterval(id);
  }, [open]);

  const latestFeeding = useMemo(() => {
    if (feedings.length === 0) return null;
    const sorted = [...feedings].sort(
      (a, b) => new Date(b.fedAt).getTime() - new Date(a.fedAt).getTime()
    );
    const f = sorted[0];
    const dueMs = new Date(f.fedAt).getTime() + (f.intervalMinutes || 45) * 60_000;
    const remainingMin = Math.ceil((dueMs - nowMs) / 60_000);
    return { feeding: f, remainingMin };
  }, [feedings, nowMs]);

  if (!open) return null;

  const handleQuickFeed = async () => {
    setFeedingSaving(true);
    try {
      await onQuickLogFeeding();
      setFeedingDone(true);
      window.setTimeout(() => setFeedingDone(false), 3000);
    } finally {
      setFeedingSaving(false);
    }
  };

  const handleSendSos = async () => {
    if (!onBroadcastSos || !isSignedIn) return;
    setSosSending(true);
    try {
      let lat = station.lat;
      let lng = station.lng;
      if (navigator.geolocation) {
        await new Promise<void>((resolve) => {
          navigator.geolocation.getCurrentPosition(
            (pos) => {
              lat = Number(pos.coords.latitude.toFixed(5));
              lng = Number(pos.coords.longitude.toFixed(5));
              resolve();
            },
            () => resolve(),
            { enableHighAccuracy: true, timeout: 4500 }
          );
        });
      }
      await onBroadcastSos({
        reason: sosReason,
        details: `${station.river} — ${station.station}`,
        lat,
        lng,
      });
      setSosSent(true);
      setSosExpanded(false);
      window.setTimeout(() => setSosSent(false), 5000);
    } finally {
      setSosSending(false);
    }
  };

  return (
    <div
      className={`fixed inset-0 z-[70] flex flex-col overflow-y-auto p-4 sm:p-6 ${
        nightRedMode ? 'bg-[#160505] text-[#FCA5A5]' : 'bg-[#0C2119] text-white'
      }`}
      role="dialog"
      aria-modal="true"
      aria-label={cp.title}
    >
      <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-5">
        {/* Top bar */}
        <header className="flex items-start justify-between gap-3 border-b border-white/15 pb-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#F59E0B]">
              EvroFishHub · {station.river} — {station.station}
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold tracking-tight">{cp.title}</h2>
            <p className="text-xs text-white/75">{cp.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-[48px] min-w-[48px] items-center justify-center gap-1.5 rounded-xl border border-white/25 bg-white/10 px-3.5 text-sm font-bold text-white hover:bg-white/20 shrink-0"
          >
            <X className="h-5 w-5" aria-hidden="true" />
            <span className="hidden sm:inline">{cp.closeBtn}</span>
          </button>
        </header>

        {/* Live telemetry strip */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-2xl border border-white/15 bg-white/10 p-3.5">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-white/70">
              <Gauge className="h-3.5 w-3.5 text-[#F59E0B]" aria-hidden="true" />
              {cp.pressure}
            </div>
            <p className="mt-1 font-mono text-xl font-bold tabular-nums">
              {weather ? `${Math.round(weather.pressureHpa)} hPa` : '—'}
            </p>
          </div>
          <div className="rounded-2xl border border-white/15 bg-white/10 p-3.5">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-white/70">
              <Wind className="h-3.5 w-3.5 text-[#38BDF8]" aria-hidden="true" />
              {cp.wind}
            </div>
            <p className="mt-1 font-mono text-xl font-bold tabular-nums">
              {weather ? `${Math.round(weather.windKmh)} km/h` : '—'}
            </p>
          </div>
          <div className="rounded-2xl border border-white/15 bg-white/10 p-3.5">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-white/70">
              <Waves className="h-3.5 w-3.5 text-[#34D399]" aria-hidden="true" />
              {cp.waterLevel}
            </div>
            <p className="mt-1 font-mono text-xl font-bold tabular-nums">
              {station.waterLevelCm} cm{' '}
              <span className="text-xs font-semibold text-white/80">
                ({station.delta24hCm >= 0 ? `+${station.delta24hCm}` : station.delta24hCm})
              </span>
            </p>
          </div>
          <div className="rounded-2xl border border-white/15 bg-white/10 p-3.5">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-white/70">
              <Thermometer className="h-3.5 w-3.5 text-[#F59E0B]" aria-hidden="true" />
              {cp.waterTemp}
            </div>
            <p className="mt-1 font-mono text-xl font-bold tabular-nums">
              {station.waterTempC.toFixed(1)} °C
            </p>
          </div>
        </div>

        {/* Active Feeding Timer Banner */}
        {latestFeeding && (
          <div
            className={`flex items-center justify-between gap-3 rounded-2xl border px-4 py-3.5 ${
              latestFeeding.remainingMin <= 0
                ? 'border-[#F59E0B] bg-[#F59E0B]/20 text-white'
                : 'border-white/20 bg-white/10 text-white'
            }`}
          >
            <div className="flex items-center gap-3">
              <Clock className="h-6 w-6 text-[#F59E0B] shrink-0" aria-hidden="true" />
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-white/75">
                  {latestFeeding.feeding.spotName} · {latestFeeding.feeding.baitMix}
                </p>
                <p className="font-mono text-base font-bold tabular-nums">
                  {latestFeeding.remainingMin <= 0
                    ? cp.timerDue
                    : `${cp.activeTimer} ${latestFeeding.remainingMin} min`}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Giant One-Tap Action Grid */}
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          {onQuickPhotoCatch && (
            <label className="sm:col-span-2 flex min-h-[84px] cursor-pointer items-center gap-4 rounded-2xl bg-[#10B981] p-5 text-left text-[#06291D] shadow-lg transition-transform active:scale-[0.98] hover:bg-[#34D399]">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#06291D]/15 shrink-0">
                <Camera className="h-7 w-7" aria-hidden="true" />
              </div>
              <div>
                <p className="font-display text-lg font-bold leading-tight">
                  {cameraBusy ? '...' : pc.quickAiFishBtn}
                </p>
                <p className="mt-0.5 text-xs font-medium text-[#06291D]/80">{pc.quickAiFishHint}</p>
              </div>
              <input
                type="file"
                accept="image/*"
                capture="environment"
                onChange={handleFieldPhoto}
                className="hidden"
              />
            </label>
          )}

          <button
            type="button"
            onClick={() => {
              onClose();
              onQuickAddCatch();
            }}
            className="flex min-h-[88px] items-center gap-4 rounded-2xl bg-[#F59E0B] p-5 text-left text-[#141E19] shadow-lg transition-transform active:scale-[0.98] hover:bg-[#FBBF24]"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#141E19]/15 shrink-0">
              <Fish className="h-7 w-7" aria-hidden="true" />
            </div>
            <div>
              <p className="font-display text-lg font-bold leading-tight">{cp.quickCatch}</p>
              <p className="mt-0.5 text-xs font-medium text-[#141E19]/80">{cp.quickCatchDesc}</p>
            </div>
          </button>

          <button
            type="button"
            onClick={handleQuickFeed}
            disabled={feedingSaving}
            className="flex min-h-[88px] items-center gap-4 rounded-2xl border border-white/20 bg-[#1B664C] p-5 text-left text-white shadow-lg transition-transform active:scale-[0.98] hover:bg-[#227C5D] disabled:opacity-60"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/15 shrink-0">
              {feedingDone ? (
                <Check className="h-7 w-7 text-[#6EE7B7]" aria-hidden="true" />
              ) : (
                <Utensils className="h-7 w-7" aria-hidden="true" />
              )}
            </div>
            <div>
              <p className="font-display text-lg font-bold leading-tight">
                {feedingDone ? cp.feedLogged : cp.quickFeed}
              </p>
              <p className="mt-0.5 text-xs text-white/80">{cp.quickFeedDesc}</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenMap();
            }}
            className="flex min-h-[88px] items-center gap-4 rounded-2xl border border-white/20 bg-white/10 p-5 text-left text-white transition-transform active:scale-[0.98] hover:bg-white/15"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/10 shrink-0">
              <MapPin className="h-7 w-7 text-[#38BDF8]" aria-hidden="true" />
            </div>
            <div>
              <p className="font-display text-lg font-bold leading-tight">{cp.openMap}</p>
              <p className="mt-0.5 text-xs text-white/75">{cp.openMapDesc}</p>
            </div>
          </button>

          <button
            type="button"
            onClick={onToggleNightRed}
            className={`flex min-h-[88px] items-center gap-4 rounded-2xl border p-5 text-left transition-transform active:scale-[0.98] ${
              nightRedMode
                ? 'border-[#EF4444] bg-[#7F1D1D] text-white'
                : 'border-white/20 bg-white/10 text-white hover:bg-white/15'
            }`}
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/10 shrink-0">
              <Moon className="h-7 w-7 text-[#FCA5A5]" aria-hidden="true" />
            </div>
            <div>
              <p className="font-display text-lg font-bold leading-tight">
                {nightRedMode ? cp.nightRedOn : cp.nightRedOff}
              </p>
              <p className="mt-0.5 text-xs text-white/75">{cp.nightRedDesc}</p>
            </div>
          </button>
        </div>

        {/* Dedicated Giant SOS Block */}
        <div className="mt-auto rounded-2xl border-2 border-[#EF4444] bg-[#991B1B]/90 p-4 text-white">
          <button
            type="button"
            onClick={() => setSosExpanded((v) => !v)}
            className="flex min-h-[60px] w-full items-center justify-between gap-3 text-left"
          >
            <div className="flex items-center gap-3">
              <AlertTriangle className="h-8 w-8 text-[#FEF08A] shrink-0" aria-hidden="true" />
              <div>
                <p className="font-display text-lg font-black tracking-wide">{cp.sosTitle}</p>
                <p className="text-xs text-white/85">{sosSent ? cp.sosSent : cp.sosDesc}</p>
              </div>
            </div>
            <Navigation className="h-5 w-5 shrink-0" aria-hidden="true" />
          </button>

          {sosExpanded && (
            <div className="mt-4 space-y-3 border-t border-white/20 pt-3">
              {!isSignedIn ? (
                <p className="text-xs font-semibold text-[#FEF08A]">{cp.sosSignInNeeded}</p>
              ) : (
                <>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {(Object.keys(cp.reasons) as SosReason[]).map((key) => (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setSosReason(key)}
                        className={`min-h-[44px] rounded-xl border px-3 text-left text-xs font-bold ${
                          sosReason === key
                            ? 'border-white bg-white text-[#991B1B]'
                            : 'border-white/30 bg-black/20 text-white hover:bg-black/30'
                        }`}
                      >
                        {cp.reasons[key]}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={handleSendSos}
                    disabled={sosSending}
                    className="min-h-[52px] w-full rounded-xl bg-white px-4 text-sm font-black uppercase tracking-wide text-[#991B1B] hover:bg-[#FEF2F2] disabled:opacity-60"
                  >
                    {sosSending ? cp.sosSending : cp.sosConfirmSend}
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
