import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Camera,
  Check,
  CheckCircle2,
  EyeOff,
  Loader2,
  MapPin,
  Navigation,
  ShieldAlert,
  Trash2,
} from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import { getPhaseBText } from '../i18n/phaseBTranslations';
import { LangRecord, PoachingIncidentType, PoachingReport } from '../types/fishing';
import { compressImageFile } from '../utils/imageUtils';

interface PoachingReportPanelProps {
  activeRiver: string;
  currentUserId?: string;
  isSignedIn: boolean;
  canReviewReports: boolean;
  onSignIn: () => void;
  reports: PoachingReport[];
  onSubmitReport: (payload: {
    incidentType: PoachingIncidentType;
    river: string;
    sector?: string;
    lat?: number;
    lng?: number;
    description: string;
    photoDataUrl?: string;
    isAnonymous: boolean;
  }) => Promise<void>;
  onMarkReviewed: (id: string) => Promise<void>;
  onDeleteReport: (id: string) => Promise<void>;
  allowSubmit?: boolean;
  defaultExpanded?: boolean;
  prefillCoords?: { lat: number; lng: number };
  onGoToMapPoaching?: () => void;
  hasPremiumAccess?: boolean;
  onRequirePremium?: (reason: string) => void;
}

interface PoachingCopy {
  toggleBtn: string;
  title: string;
  subtitle: string;
  signInPrompt: string;
  signInBtn: string;
  typeLabel: string;
  riverLabel: string;
  sectorLabel: string;
  sectorPh: string;
  gpsBtn: string;
  gpsLoading: string;
  gpsAttached: string;
  descLabel: string;
  descPh: string;
  photoBtn: string;
  removePhoto: string;
  anonLabel: string;
  submitBtn: string;
  submittingBtn: string;
  sentOk: string;
  listTitle: string;
  anonAuthor: string;
  statusOpen: string;
  statusReviewed: string;
  markReviewedBtn: string;
  deleteBtn: string;
  types: Record<PoachingIncidentType, string>;
}

const COPY: LangRecord<PoachingCopy> = {
  sr: {
    toggleBtn: 'Prijavi krivolov / zagađenje',
    title: 'Hitna prijava krivolova ili zagađenja vode',
    subtitle: 'Prijava sa GPS lokacijom i fotografijom stiže direktno odobrenim ribočuvarima i administratoru (nije javna).',
    signInPrompt: 'Prijavi se da pošalješ proverljivu prijavu ribočuvarskoj službi (možeš izabrati anoniman prikaz).',
    signInBtn: 'Prijavi se',
    typeLabel: 'Vrsta incidenta',
    riverLabel: 'Reka / voda *',
    sectorLabel: 'Revir / lokacija',
    sectorPh: 'npr. Brana, km 1254, rukavac...',
    gpsBtn: 'Dodaj moj GPS',
    gpsLoading: 'Lociram...',
    gpsAttached: 'GPS dodat',
    descLabel: 'Opis zapažanja *',
    descPh: 'Opiši lokaciju, mreže, registarske oznake čamca ili trag zagađenja...',
    photoBtn: 'Dodaj fotografiju (opciono)',
    removePhoto: 'Ukloni sliku',
    anonLabel: 'Pošalji anonimno (tvoje ime je skriveno u prijavi)',
    submitBtn: 'Pošalji prijavu ribočuvarima',
    submittingBtn: 'Šaljem...',
    sentOk: 'Prijava je uspešno prosleđena ribočuvarskoj službi.',
    listTitle: 'Primljene i poslate prijave',
    anonAuthor: 'Anonimni prijavilac',
    statusOpen: 'Aktivno',
    statusReviewed: 'Obrađeno',
    markReviewedBtn: 'Označi obrađeno',
    deleteBtn: 'Obriši',
    types: {
      krivolov: 'Krivolov / nedozvoljen alat',
      nezakonite_mreze: 'Nezakonite mreže / struja',
      zagadjenje: 'Zagađenje vode / pomor ribe',
      drugo: 'Druga prijava sa terena',
    },
  },
  en: {
    toggleBtn: 'Report Poaching / Pollution',
    title: 'Urgent Poaching or Water Pollution Report',
    subtitle: 'Confidential report with GPS & photo sent directly to approved fish wardens and admins (never public).',
    signInPrompt: 'Sign in to submit a verified report to fish wardens (you may still choose anonymous display).',
    signInBtn: 'Sign in',
    typeLabel: 'Incident Type',
    riverLabel: 'River / Water *',
    sectorLabel: 'Sector / Landmark',
    sectorPh: 'e.g. Dam, km 1254, backwater...',
    gpsBtn: 'Attach my GPS',
    gpsLoading: 'Locating...',
    gpsAttached: 'GPS attached',
    descLabel: 'Description *',
    descPh: 'Describe location, illegal nets, boat markings, or pollution signs...',
    photoBtn: 'Attach photo (optional)',
    removePhoto: 'Remove photo',
    anonLabel: 'Submit anonymously (hide my name from wardens)',
    submitBtn: 'Send Report to Wardens',
    submittingBtn: 'Sending...',
    sentOk: 'Report sent securely to the fish warden service.',
    listTitle: 'Active & Submitted Incident Reports',
    anonAuthor: 'Anonymous reporter',
    statusOpen: 'Open',
    statusReviewed: 'Reviewed',
    markReviewedBtn: 'Mark reviewed',
    deleteBtn: 'Delete',
    types: {
      krivolov: 'Poaching / illegal fishing',
      nezakonite_mreze: 'Illegal nets / electrofishing',
      zagadjenje: 'Water pollution / fish kill',
      drugo: 'Other field incident',
    },
  },
  de: {
    toggleBtn: 'Wilderei / Verschmutzung melden',
    title: 'Eilmeldung: Wilderei oder Gewässerverschmutzung',
    subtitle: 'Vertrauliche Meldung mit GPS & Foto direkt an zugelassene Fischereiaufseher (nicht öffentlich).',
    signInPrompt: 'Anmelden, um eine Meldung zu senden (anonyme Anzeige wählbar).',
    signInBtn: 'Anmelden',
    typeLabel: 'Vorfallart',
    riverLabel: 'Fluss / Gewässer *',
    sectorLabel: 'Revier / Ort',
    sectorPh: 'z. B. Staustufe, km 1254...',
    gpsBtn: 'Mein GPS anhängen',
    gpsLoading: 'Orte...',
    gpsAttached: 'GPS angehängt',
    descLabel: 'Beschreibung *',
    descPh: 'Ort, illegale Netze, Boot oder Gewässerverschmutzung beschreiben...',
    photoBtn: 'Foto anhängen (optional)',
    removePhoto: 'Foto entfernen',
    anonLabel: 'Anonym senden (Name wird ausgeblendet)',
    submitBtn: 'An Fischereiaufsicht senden',
    submittingBtn: 'Sende...',
    sentOk: 'Meldung wurde sicher an die Fischereiaufsicht übermittelt.',
    listTitle: 'Eingegangene & eigene Meldungen',
    anonAuthor: 'Anonymer Melder',
    statusOpen: 'Offen',
    statusReviewed: 'Bearbeitet',
    markReviewedBtn: 'Als bearbeitet markieren',
    deleteBtn: 'Löschen',
    types: {
      krivolov: 'Schwarzangeln / Wilderei',
      nezakonite_mreze: 'Illegale Netze / Elektrofischerei',
      zagadjenje: 'Gewässerverschmutzung / Fischsterben',
      drugo: 'Sonstiger Vorfall',
    },
  },
  sk: {
    toggleBtn: 'Nahlásiť pytliactvo / znečistenie',
    title: 'Rýchle hlásenie pytliactva alebo znečistenia vody',
    subtitle: 'Dôverné hlásenie s GPS a fotkou ide priamo schváleným strážcom a adminom (nie je verejné).',
    signInPrompt: 'Prihlás sa pre odoslanie hlásenia (môžeš zvoliť anonymné odoslanie).',
    signInBtn: 'Prihlásiť sa',
    typeLabel: 'Typ incidentu',
    riverLabel: 'Rieka / voda *',
    sectorLabel: 'Revír / miesto',
    sectorPh: 'napr. Priehrada, km 1254...',
    gpsBtn: 'Pridať môj GPS',
    gpsLoading: 'Hľadám GPS...',
    gpsAttached: 'GPS pridané',
    descLabel: 'Popis *',
    descPh: 'Popíš miesto, nelegálne siete, čln alebo znečistenie...',
    photoBtn: 'Pridať fotku (voliteľné)',
    removePhoto: 'Odstrániť fotku',
    anonLabel: 'Odoslať anonymne (skryť moje meno)',
    submitBtn: 'Odoslať rybárskej stráži',
    submittingBtn: 'Odosielam...',
    sentOk: 'Hlásenie bolo bezpečne odoslané rybárskej stráži.',
    listTitle: 'Prijaté a odoslané hlásenia',
    anonAuthor: 'Anonymný oznamovateľ',
    statusOpen: 'Otvorené',
    statusReviewed: 'Spracované',
    markReviewedBtn: 'Označiť spracované',
    deleteBtn: 'Vymazať',
    types: {
      krivolov: 'Pytliactvo / nepovolený lov',
      nezakonite_mreze: 'Nelegálne siete / elektrina',
      zagadjenje: 'Znečistenie vody / úhyn rýb',
      drugo: 'Iný incident',
    },
  },
  hu: {
    toggleBtn: 'Orvhorgászat / szennyezés jelentése',
    title: 'Azonnali orvhorgászat vagy vízszennyezés bejelentés',
    subtitle: 'Bizalmas GPS + fotó bejelentés közvetlenül a jóváhagyott halőröknek (nem nyilvános).',
    signInPrompt: 'Jelentkezz be a bejelentés küldéséhez (névtelen mód választható).',
    signInBtn: 'Bejelentkezés',
    typeLabel: 'Esemény típusa',
    riverLabel: 'Folyó / vízterület *',
    sectorLabel: 'Szakasz / hely',
    sectorPh: 'pl. Gát, 1254 fkm...',
    gpsBtn: 'GPS csatolása',
    gpsLoading: 'Helymeghatározás...',
    gpsAttached: 'GPS csatolva',
    descLabel: 'Leírás *',
    descPh: 'Írd le a helyszínt, illegális hálókat vagy vízszennyezést...',
    photoBtn: 'Fotó csatolása (opcionális)',
    removePhoto: 'Fotó eltávolítása',
    anonLabel: 'Névtelen bejelentés (nevem elrejtése)',
    submitBtn: 'Küldés halőröknek',
    submittingBtn: 'Küldés...',
    sentOk: 'A bejelentés sikeresen megérkezett a halőrséghez.',
    listTitle: 'Bejelentések listája',
    anonAuthor: 'Névtelen bejelentő',
    statusOpen: 'Nyitott',
    statusReviewed: 'Feldolgozva',
    markReviewedBtn: 'Feldolgozva',
    deleteBtn: 'Törlés',
    types: {
      krivolov: 'Orvhorgászat / tiltott eszköz',
      nezakonite_mreze: 'Illegális hálók / elektromos halászat',
      zagadjenje: 'Vízszennyezés / halpusztulás',
      drugo: 'Egyéb bejelentés',
    },
  },
  fr: {
    toggleBtn: 'Signaler braconnage / pollution',
    title: 'Signalement urgent : braconnage ou pollution',
    subtitle: 'Signalement confidentiel avec GPS et photo envoyé aux gardes-pêche agréés (jamais public).',
    signInPrompt: 'Connectez-vous pour envoyer un signalement (option anonyme disponible).',
    signInBtn: 'Se connecter',
    typeLabel: 'Type d’incident',
    riverLabel: 'Rivière / eau *',
    sectorLabel: 'Secteur / repère',
    sectorPh: 'ex. Barrage, km 1254...',
    gpsBtn: 'Joindre mon GPS',
    gpsLoading: 'Localisation...',
    gpsAttached: 'GPS joint',
    descLabel: 'Description *',
    descPh: 'Décrivez le lieu, filets illégaux, embarcation ou pollution...',
    photoBtn: 'Ajouter une photo (optionnel)',
    removePhoto: 'Supprimer la photo',
    anonLabel: 'Envoyer anonymement (masquer mon nom)',
    submitBtn: 'Envoyer aux gardes-pêche',
    submittingBtn: 'Envoi...',
    sentOk: 'Signalement transmis en toute confidentialité.',
    listTitle: 'Signalements actifs et envoyés',
    anonAuthor: 'Signalement anonyme',
    statusOpen: 'Ouvert',
    statusReviewed: 'Traité',
    markReviewedBtn: 'Marquer traité',
    deleteBtn: 'Supprimer',
    types: {
      krivolov: 'Braconnage / pêche illégale',
      nezakonite_mreze: 'Filets illégaux / pêche électrique',
      zagadjenje: 'Pollution / mortalité piscicole',
      drugo: 'Autre incident',
    },
  },
  es: {
    toggleBtn: 'Denunciar furtivismo / contaminación',
    title: 'Aviso urgente de furtivismo o contaminación',
    subtitle: 'Informe confidencial con GPS y foto enviado a guardas autorizados (nunca público).',
    signInPrompt: 'Inicia sesión para enviar un aviso (puedes elegir envío anónimo).',
    signInBtn: 'Iniciar sesión',
    typeLabel: 'Tipo de incidente',
    riverLabel: 'Río / agua *',
    sectorLabel: 'Sector / zona',
    sectorPh: 'ej. Presa, km 1254...',
    gpsBtn: 'Adjuntar mi GPS',
    gpsLoading: 'Localizando...',
    gpsAttached: 'GPS adjunto',
    descLabel: 'Descripción *',
    descPh: 'Describe el lugar, redes ilegales o vertidos contaminantes...',
    photoBtn: 'Adjuntar foto (opcional)',
    removePhoto: 'Quitar foto',
    anonLabel: 'Enviar de forma anónima (ocultar mi nombre)',
    submitBtn: 'Enviar a los guardas',
    submittingBtn: 'Enviando...',
    sentOk: 'Aviso enviado de forma confidencial.',
    listTitle: 'Avisos registrados',
    anonAuthor: 'Informante anónimo',
    statusOpen: 'Abierto',
    statusReviewed: 'Revisado',
    markReviewedBtn: 'Marcar revisado',
    deleteBtn: 'Eliminar',
    types: {
      krivolov: 'Furtivismo / pesca ilegal',
      nezakonite_mreze: 'Redes ilegales / electricidad',
      zagadjenje: 'Contaminación / mortandad',
      drugo: 'Otro incidente',
    },
  },
  it: {
    toggleBtn: 'Segnala bracconaggio / inquinamento',
    title: 'Segnalazione urgente bracconaggio o inquinamento',
    subtitle: 'Segnalazione riservata con GPS e foto inviata ai guardapesca approvati (mai pubblica).',
    signInPrompt: 'Accedi per inviare una segnalazione (opzione anonima disponibile).',
    signInBtn: 'Accedi',
    typeLabel: 'Tipo incidente',
    riverLabel: 'Fiume / acqua *',
    sectorLabel: 'Settore / luogo',
    sectorPh: 'es. Diga, km 1254...',
    gpsBtn: 'Allega mio GPS',
    gpsLoading: 'Localizzazione...',
    gpsAttached: 'GPS allegato',
    descLabel: 'Descrizione *',
    descPh: 'Descrivi il luogo, reti illegali o sversamenti...',
    photoBtn: 'Allega foto (opzionale)',
    removePhoto: 'Rimuovi foto',
    anonLabel: 'Invia in forma anonima (nascondi il mio nome)',
    submitBtn: 'Invia ai guardapesca',
    submittingBtn: 'Invio...',
    sentOk: 'Segnalazione inviata in modo riservato.',
    listTitle: 'Segnalazioni ricevute e inviate',
    anonAuthor: 'Segnalatore anonimo',
    statusOpen: 'Aperto',
    statusReviewed: 'Verificato',
    markReviewedBtn: 'Segna verificato',
    deleteBtn: 'Elimina',
    types: {
      krivolov: 'Bracconaggio / pesca illegale',
      nezakonite_mreze: 'Reti illegali / elettropesca',
      zagadjenje: 'Inquinamento / moria pesci',
      drugo: 'Altra segnalazione',
    },
  },
  other: {
    toggleBtn: 'Report Poaching / Pollution',
    title: 'Urgent Poaching or Water Pollution Report',
    subtitle: 'Confidential report with GPS & photo sent directly to approved fish wardens and admins (never public).',
    signInPrompt: 'Sign in to submit a verified report to fish wardens (you may still choose anonymous display).',
    signInBtn: 'Sign in',
    typeLabel: 'Incident Type',
    riverLabel: 'River / Water *',
    sectorLabel: 'Sector / Landmark',
    sectorPh: 'e.g. Dam, km 1254, backwater...',
    gpsBtn: 'Attach my GPS',
    gpsLoading: 'Locating...',
    gpsAttached: 'GPS attached',
    descLabel: 'Description *',
    descPh: 'Describe location, illegal nets, boat markings, or pollution signs...',
    photoBtn: 'Attach photo (optional)',
    removePhoto: 'Remove photo',
    anonLabel: 'Submit anonymously (hide my name from wardens)',
    submitBtn: 'Send Report to Wardens',
    submittingBtn: 'Sending...',
    sentOk: 'Report sent securely to the fish warden service.',
    listTitle: 'Active & Submitted Incident Reports',
    anonAuthor: 'Anonymous reporter',
    statusOpen: 'Open',
    statusReviewed: 'Reviewed',
    markReviewedBtn: 'Mark reviewed',
    deleteBtn: 'Delete',
    types: {
      krivolov: 'Poaching / illegal fishing',
      nezakonite_mreze: 'Illegal nets / electrofishing',
      zagadjenje: 'Water pollution / fish kill',
      drugo: 'Other field incident',
    },
  },
};

export const PoachingReportPanel: React.FC<PoachingReportPanelProps> = ({
  activeRiver,
  currentUserId,
  isSignedIn,
  canReviewReports,
  onSignIn,
  reports,
  onSubmitReport,
  onMarkReviewed,
  onDeleteReport,
  allowSubmit = true,
  defaultExpanded = false,
  prefillCoords,
  onGoToMapPoaching,
  hasPremiumAccess = true,
  onRequirePremium,
}) => {
  const { lang } = useI18n();
  const cp = COPY[lang] || COPY.en;
  const pb = getPhaseBText(lang);
  const [expanded, setExpanded] = useState(defaultExpanded);
  const [incidentType, setIncidentType] = useState<PoachingIncidentType>('krivolov');
  const [river, setRiver] = useState(activeRiver);
  const [sector, setSector] = useState('');
  const [lat, setLat] = useState<number | undefined>(prefillCoords?.lat);
  const [lng, setLng] = useState<number | undefined>(prefillCoords?.lng);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [description, setDescription] = useState('');
  const [photoDataUrl, setPhotoDataUrl] = useState<string | undefined>(undefined);
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [sentSuccess, setSentSuccess] = useState(false);

  useEffect(() => {
    if (prefillCoords) {
      setLat(Number(prefillCoords.lat.toFixed(5)));
      setLng(Number(prefillCoords.lng.toFixed(5)));
    }
  }, [prefillCoords?.lat, prefillCoords?.lng]);

  useEffect(() => {
    setRiver(activeRiver);
  }, [activeRiver]);

  const handleAttachGps = () => {
    if (!navigator.geolocation) return;
    setGpsLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLat(Number(pos.coords.latitude.toFixed(5)));
        setLng(Number(pos.coords.longitude.toFixed(5)));
        setGpsLoading(false);
      },
      () => setGpsLoading(false),
      { enableHighAccuracy: true, timeout: 7000 }
    );
  };

  const handlePhotoSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageFile(file, 720, 0.65);
      if (compressed.length <= 340000) {
        setPhotoDataUrl(compressed);
      }
    } catch {
      // ignore invalid image
    }
    e.target.value = '';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!river.trim() || description.trim().length < 3) return;
    setSubmitting(true);
    setSentSuccess(false);
    try {
      await onSubmitReport({
        incidentType,
        river: river.trim().slice(0, 80),
        sector: sector.trim().slice(0, 100) || undefined,
        lat,
        lng,
        description: description.trim().slice(0, 600),
        photoDataUrl,
        isAnonymous,
      });
      setDescription('');
      setSector('');
      setPhotoDataUrl(undefined);
      setSentSuccess(true);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="rounded-2xl border border-[#DC2626]/30 bg-white p-4 sm:p-5 space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-2.5">
          <ShieldAlert className="mt-0.5 h-5 w-5 text-[#DC2626] shrink-0" aria-hidden="true" />
          <div>
            <h2 className="font-display text-base font-bold text-[#141E19]">{cp.title}</h2>
            <p className="text-xs text-[#5C6B63]">
              {allowSubmit ? pb.mapPoachingPublicNote : cp.subtitle}
            </p>
          </div>
        </div>
        {allowSubmit ? (
          <button
            type="button"
            onClick={() => {
              if (!hasPremiumAccess && !canReviewReports) {
                if (onRequirePremium) {
                  onRequirePremium(
                    lang === 'sr'
                      ? 'Slanje direktnih prijava krivolova ribočuvarskoj službi dostupno je uz godišnji Premium nalog.'
                      : 'Sending direct poaching reports to fish wardens requires an annual Premium membership.'
                  );
                }
                return;
              }
              setExpanded((v) => !v);
            }}
            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-[#DC2626] px-4 text-xs font-bold text-white hover:bg-[#B91C1C] whitespace-nowrap shrink-0"
          >
            <AlertTriangle className="h-4 w-4" aria-hidden="true" />
            {cp.toggleBtn}
          </button>
        ) : onGoToMapPoaching ? (
          <button
            type="button"
            onClick={onGoToMapPoaching}
            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-[#DC2626] px-4 text-xs font-bold text-white hover:bg-[#B91C1C] whitespace-nowrap shrink-0"
          >
            <MapPin className="h-4 w-4" aria-hidden="true" />
            {pb.mapPoachingTab} →
          </button>
        ) : null}
      </div>

      {sentSuccess && (
        <div className="flex items-center gap-2 rounded-xl border border-[#134E3A]/30 bg-[#EEF2EC] px-3.5 py-2.5 text-xs font-semibold text-[#134E3A]">
          <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{cp.sentOk}</span>
        </div>
      )}

      {allowSubmit && expanded && (
        <div className="border-t border-[#EEF2EC] pt-4">
          {!isSignedIn ? (
            <div className="flex flex-col gap-3 rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] p-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-[#36443D]">{cp.signInPrompt}</p>
              <button
                type="button"
                onClick={onSignIn}
                className="min-h-[40px] rounded-xl bg-[#134E3A] px-4 text-xs font-semibold text-white hover:bg-[#0F3F2F] whitespace-nowrap shrink-0"
              >
                {cp.signInBtn}
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label htmlFor="pr-type" className="block text-xs font-semibold text-[#47554E]">
                    {cp.typeLabel}
                  </label>
                  <select
                    id="pr-type"
                    value={incidentType}
                    onChange={(e) => setIncidentType(e.target.value as PoachingIncidentType)}
                    className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-sm text-[#141E19]"
                  >
                    {(Object.keys(cp.types) as PoachingIncidentType[]).map((k) => (
                      <option key={k} value={k}>
                        {cp.types[k]}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="pr-river" className="block text-xs font-semibold text-[#47554E]">
                    {cp.riverLabel}
                  </label>
                  <input
                    id="pr-river"
                    type="text"
                    required
                    value={river}
                    onChange={(e) => setRiver(e.target.value)}
                    className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-sm text-[#141E19]"
                  />
                </div>

                <div>
                  <label htmlFor="pr-sector" className="block text-xs font-semibold text-[#47554E]">
                    {cp.sectorLabel}
                  </label>
                  <input
                    id="pr-sector"
                    type="text"
                    value={sector}
                    onChange={(e) => setSector(e.target.value)}
                    placeholder={cp.sectorPh}
                    className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-sm text-[#141E19]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="pr-desc" className="block text-xs font-semibold text-[#47554E]">
                  {cp.descLabel}
                </label>
                <textarea
                  id="pr-desc"
                  rows={2}
                  required
                  minLength={3}
                  maxLength={600}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder={cp.descPh}
                  className="mt-1 w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] p-3 text-sm text-[#141E19]"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleAttachGps}
                  disabled={gpsLoading}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs font-semibold text-[#134E3A] hover:bg-[#EEF2EC]"
                >
                  {gpsLoading ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                  ) : (
                    <Navigation className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  {gpsLoading
                    ? cp.gpsLoading
                    : lat !== undefined && lng !== undefined
                      ? `${cp.gpsAttached}: ${lat.toFixed(4)}, ${lng.toFixed(4)}`
                      : cp.gpsBtn}
                </button>

                <label className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs font-semibold text-[#141E19] hover:bg-[#EEF2EC]">
                  <Camera className="h-3.5 w-3.5 text-[#134E3A]" aria-hidden="true" />
                  <span>{cp.photoBtn}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoSelect}
                    className="hidden"
                  />
                </label>

                {photoDataUrl && (
                  <button
                    type="button"
                    onClick={() => setPhotoDataUrl(undefined)}
                    className="text-xs font-semibold text-[#991B1B] underline"
                  >
                    {cp.removePhoto}
                  </button>
                )}
              </div>

              {photoDataUrl && (
                <img
                  src={photoDataUrl}
                  alt="Incident"
                  className="h-28 w-44 rounded-xl border border-[#DDE3DA] object-cover"
                />
              )}

              <label className="flex items-center gap-2 text-xs font-medium text-[#36443D] cursor-pointer">
                <input
                  type="checkbox"
                  checked={isAnonymous}
                  onChange={(e) => setIsAnonymous(e.target.checked)}
                  className="h-4 w-4 rounded border-[#DDE3DA] accent-[#134E3A]"
                />
                <EyeOff className="h-3.5 w-3.5 text-[#5C6B63]" aria-hidden="true" />
                <span>{cp.anonLabel}</span>
              </label>

              <button
                type="submit"
                disabled={submitting}
                className="min-h-[44px] w-full rounded-xl bg-[#DC2626] px-4 text-xs font-bold text-white hover:bg-[#B91C1C] disabled:opacity-60"
              >
                {submitting ? cp.submittingBtn : cp.submitBtn}
              </button>
            </form>
          )}
        </div>
      )}

      {reports.length > 0 && (
        <div className="space-y-2.5 border-t border-[#EEF2EC] pt-4">
          <h3 className="text-xs font-bold uppercase tracking-wide text-[#47554E]">
            {cp.listTitle} ({reports.length})
          </h3>
          <div className="space-y-2.5">
            {reports.map((rep) => (
              <article
                key={rep.id}
                className="rounded-xl border border-[#EEF2EC] bg-[#F7F8F5] p-3.5 space-y-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex flex-wrap items-center gap-2 font-bold text-[#991B1B]">
                    <span>{cp.types[rep.incidentType]}</span>
                    <span className="text-[#5C6B63] font-medium">
                      · {rep.river}
                      {rep.sector ? ` (${rep.sector})` : ''}
                    </span>
                  </div>
                  <span
                    className={`font-mono text-[11px] font-bold ${
                      rep.status === 'reviewed' ? 'text-[#134E3A]' : 'text-[#DC2626]'
                    }`}
                  >
                    {rep.status === 'reviewed' ? cp.statusReviewed : cp.statusOpen}
                  </span>
                </div>

                <p className="text-xs text-[#141E19] leading-relaxed">{rep.description}</p>

                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#5C6B63]">
                  <div className="flex flex-wrap items-center gap-3">
                    <span>{rep.isAnonymous ? cp.anonAuthor : rep.reporterName}</span>
                    {rep.lat !== undefined && rep.lng !== undefined && (
                      <a
                        href={`https://www.google.com/maps/search/?api=1&query=${rep.lat},${rep.lng}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-mono font-semibold text-[#134E3A] hover:underline"
                      >
                        <MapPin className="h-3 w-3" aria-hidden="true" />
                        {rep.lat.toFixed(4)}, {rep.lng.toFixed(4)}
                      </a>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    {canReviewReports && rep.status === 'open' && (
                      <button
                        type="button"
                        onClick={() => onMarkReviewed(rep.id)}
                        className="inline-flex min-h-[32px] items-center gap-1 rounded-lg bg-[#134E3A] px-2.5 text-[11px] font-semibold text-white hover:bg-[#0F3F2F]"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        {cp.markReviewedBtn}
                      </button>
                    )}
                    {(rep.reporterId === currentUserId || canReviewReports) && (
                      <button
                        type="button"
                        onClick={() => onDeleteReport(rep.id)}
                        className="inline-flex min-h-[32px] items-center gap-1 rounded-lg border border-[#FCA5A5] bg-white px-2 text-[11px] font-semibold text-[#991B1B] hover:bg-[#FEF2F2]"
                      >
                        <Trash2 className="h-3 w-3" aria-hidden="true" />
                        {cp.deleteBtn}
                      </button>
                    )}
                  </div>
                </div>

                {rep.photoDataUrl && (
                  <img
                    src={rep.photoDataUrl}
                    alt={rep.river}
                    className="h-32 w-48 rounded-lg border border-[#DDE3DA] object-cover"
                  />
                )}
              </article>
            ))}
          </div>
        </div>
      )}
    </section>
  );
};
