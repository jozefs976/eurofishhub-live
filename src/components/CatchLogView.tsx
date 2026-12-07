import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  BarChart3,
  Calculator,
  Calendar,
  CalendarDays,
  Camera,
  Check,
  ClipboardCheck,
  Download,
  Edit3,
  Fish,
  Lock,
  MapPin,
  Plus,
  Printer,
  QrCode,
  Share2,
  Table2,
  Trash2,
  Trophy,
  Upload,
  Wallet,
  Wrench,
} from 'lucide-react';
import { checkCatchCompliance } from '../data/fishingRegulations';
import { useI18n } from '../i18n/I18nContext';
import { getPhaseBText } from '../i18n/phaseBTranslations';
import { getPhaseCText } from '../i18n/phaseCTranslations';
import { getPhaseDText, translateRigSystem } from '../i18n/phaseDTranslations';
import { translateSpecies } from '../i18n/translations';
import {
  CatchEntry,
  ChecklistItem,
  ExpenseItem,
  FeedingLog,
  FishingLicense,
  FishingSession,
  FishingSpot,
  GearItem,
  LangRecord,
  WeatherSnapshot,
} from '../types/fishing';
import { compressImageFile } from '../utils/imageUtils';
import { CatchShareCardModal } from './CatchShareCardModal';
import { CompetitionPrepNotebook } from './CompetitionPrepNotebook';
import { ExpensesPanel } from './ExpensesPanel';
import { FeedingPanel } from './FeedingPanel';
import { CastTimerCard } from './FieldToolsBar';
import { FishingCalculatorsPanel } from './FishingCalculatorsPanel';
import { GearAndChecklistWorkspace } from './GearAndChecklistWorkspace';
import { KnotsGuidePanel } from './KnotsGuidePanel';
import { PersonalSuccessInsights } from './PersonalSuccessInsights';
import { PremiumGateCard } from './PremiumGateCard';
import { PreTripChecklistWorkspace } from './PreTripChecklistWorkspace';
import { TripsAndFeedingWorkspace } from './TripsAndFeedingWorkspace';
import { LocalCatchMedia } from '../utils/mediaStore';

interface CatchLogViewProps {
  catches: CatchEntry[];
  localMediaMap: Record<string, LocalCatchMedia>;
  gearItems: GearItem[];
  sessions: FishingSession[];
  defaultRiverName: string;
  defaultWeatherSummary: string;
  isSignedIn: boolean;
  onSignIn: () => void;
  onAddCatch: () => void;
  onQuickPhotoCatch?: (photoDataUrl: string) => void;
  onEditCatch?: (entry: CatchEntry) => void;
  onShareCatchToForum?: (entry: CatchEntry) => Promise<void>;
  onDeleteCatch: (id: string) => void;
  onSaveGear: (item: Omit<GearItem, 'id'>) => Promise<void>;
  onUpdateGear?: (id: string, patch: Partial<Omit<GearItem, 'id'>>) => Promise<void>;
  onIncrementGearCatch?: (item: GearItem) => Promise<void>;
  onDeleteGear: (id: string) => void;
  onSaveSession: (session: Omit<FishingSession, 'id'>) => Promise<void>;
  onUpdateSession?: (id: string, patch: Partial<Omit<FishingSession, 'id'>>) => Promise<void>;
  onDeleteSession: (id: string) => void;
  expenses: ExpenseItem[];
  onAddExpense: (expense: Omit<ExpenseItem, 'id'>) => Promise<void>;
  onDeleteExpense: (id: string) => void;
  spots: FishingSpot[];
  feedings: FeedingLog[];
  onLogFeeding: (entry: Omit<FeedingLog, 'id'>) => Promise<void>;
  onDeleteFeeding: (id: string) => void;
  checklist: ChecklistItem[];
  onToggleChecklist: (item: ChecklistItem) => Promise<void>;
  onAddChecklistItem: (label: string) => Promise<void>;
  onDeleteChecklistItem: (id: string) => void;
  onResetChecklist: () => Promise<void>;
  activeCountryCode?: string;
  publicAppUrl?: string;
  onExportDiaryBackup?: () => void;
  onImportDiaryBackup?: (file: File) => Promise<string>;
  isAdvancedDiaryLocked?: boolean;
  onOpenCodeModal?: () => void;
  licenses?: FishingLicense[];
  weather?: WeatherSnapshot | null;
  initialSubTab?: LogSubTab;
  subTabTrigger?: number;
  hasPremiumAccess?: boolean;
  onRequirePremium?: (reason: string) => void;
}

type LogSubTab = 'ulovi' | 'izlazci' | 'pakovanje' | 'oprema' | 'alati' | 'troskovi' | 'takmicenja_beleske';
type DateScopeMode = 'all' | 'today' | 'week' | 'month' | 'date';
type CatchListViewMode = 'byDate' | 'cards';
type StatsDimension = 'months' | 'species' | 'baits';
type StatsDisplayMode = 'both' | 'chart' | 'table';

interface CatchAnalyticsCopy {
  dateFilterHeading: string;
  scopeAll: string;
  scopeToday: string;
  scopeWeek: string;
  scopeMonthLabel: string;
  scopeDateLabel: string;
  resetBtn: string;
  viewByDate: string;
  viewCards: string;
  noFilteredCatches: string;
  syncedSessionBadge: string;
  analyticsTitle: string;
  analyticsSubtitle: string;
  dimMonths: string;
  dimSpecies: string;
  dimBaits: string;
  modeBoth: string;
  modeChart: string;
  modeTable: string;
  colMonth: string;
  colSpecies: string;
  colBait: string;
  colCatches: string;
  colShare: string;
  colTotalKg: string;
  colAvgKg: string;
  colBestKg: string;
  colTopSpecies: string;
  colTopBait: string;
  noBaitLabel: string;
  clickMonthHint: string;
  sessionDatetimeLabel: string;
  sessionSpeciesLabel: string;
  sessionSyncHint: string;
  customSpeciesOpt: string;
  customSpeciesPh: string;
}

const CATCH_ANALYTICS_COPY: LangRecord<CatchAnalyticsCopy> = {
  sr: {
    dateFilterHeading: 'Pregled ulova po datumima',
    scopeAll: 'Sve',
    scopeToday: 'Danas',
    scopeWeek: '7 dana',
    scopeMonthLabel: 'Mesec',
    scopeDateLabel: 'Datum',
    resetBtn: 'Resetuj',
    viewByDate: 'Po datumima',
    viewCards: 'Kartice',
    noFilteredCatches: 'Nema ulova za izabrani datum ili period.',
    syncedSessionBadge: 'Iz sesije',
    analyticsTitle: 'Statistika ulova — Grafikon & Tabela',
    analyticsSubtitle: 'Pregled po mesecima, vrsti ribe i mamcu',
    dimMonths: 'Po mesecima',
    dimSpecies: 'Po vrsti ribe',
    dimBaits: 'Po mamcu',
    modeBoth: 'Sve',
    modeChart: 'Grafikon',
    modeTable: 'Tabela',
    colMonth: 'Mesec',
    colSpecies: 'Vrsta ribe',
    colBait: 'Mamac',
    colCatches: 'Ulova',
    colShare: 'Udeo',
    colTotalKg: 'Ukupno kg',
    colAvgKg: 'Prosek kg',
    colBestKg: 'Najveći kg',
    colTopSpecies: 'Top vrsta',
    colTopBait: 'Top mamac',
    noBaitLabel: 'Bez navedenog mamca',
    clickMonthHint: 'Klikni stubac meseca za filtriranje ulova',
    sessionDatetimeLabel: 'Datum i vreme sesije',
    sessionSpeciesLabel: 'Glavna vrsta ribe',
    sessionSyncHint: 'Ulovi iz sesije se automatski dodaju u Ulove i Dnevnik sa tačnim datumom i vremenom.',
    customSpeciesOpt: 'Ostalo',
    customSpeciesPh: 'Upiši vrstu ribe',
  },
  en: {
    dateFilterHeading: 'Catches by Date',
    scopeAll: 'All',
    scopeToday: 'Today',
    scopeWeek: '7 days',
    scopeMonthLabel: 'Month',
    scopeDateLabel: 'Date',
    resetBtn: 'Reset',
    viewByDate: 'By date',
    viewCards: 'Cards',
    noFilteredCatches: 'No catches match the selected date or range.',
    syncedSessionBadge: 'From session',
    analyticsTitle: 'Catch Statistics — Chart & Table',
    analyticsSubtitle: 'Breakdown by month, fish species and bait',
    dimMonths: 'By Month',
    dimSpecies: 'By Species',
    dimBaits: 'By Bait',
    modeBoth: 'All',
    modeChart: 'Chart',
    modeTable: 'Table',
    colMonth: 'Month',
    colSpecies: 'Species',
    colBait: 'Bait',
    colCatches: 'Catches',
    colShare: 'Share',
    colTotalKg: 'Total kg',
    colAvgKg: 'Avg kg',
    colBestKg: 'Best kg',
    colTopSpecies: 'Top species',
    colTopBait: 'Top bait',
    noBaitLabel: 'Unspecified bait',
    clickMonthHint: 'Click a month bar to filter catches',
    sessionDatetimeLabel: 'Session date & time',
    sessionSpeciesLabel: 'Main species',
    sessionSyncHint: 'Session catches automatically sync into Catches & Logbook with date and time.',
    customSpeciesOpt: 'Other',
    customSpeciesPh: 'Enter fish species',
  },
  de: {
    dateFilterHeading: 'Fänge nach Datum',
    scopeAll: 'Alle',
    scopeToday: 'Heute',
    scopeWeek: '7 Tage',
    scopeMonthLabel: 'Monat',
    scopeDateLabel: 'Datum',
    resetBtn: 'Zurücksetzen',
    viewByDate: 'Nach Datum',
    viewCards: 'Karten',
    noFilteredCatches: 'Keine Fänge für das gewählte Datum.',
    syncedSessionBadge: 'Aus Session',
    analyticsTitle: 'Fangstatistik — Diagramm & Tabelle',
    analyticsSubtitle: 'Auswertung nach Monat, Fischart und Köder',
    dimMonths: 'Nach Monaten',
    dimSpecies: 'Nach Fischart',
    dimBaits: 'Nach Köder',
    modeBoth: 'Alle',
    modeChart: 'Diagramm',
    modeTable: 'Tabelle',
    colMonth: 'Monat',
    colSpecies: 'Fischart',
    colBait: 'Köder',
    colCatches: 'Fänge',
    colShare: 'Anteil',
    colTotalKg: 'Gesamt kg',
    colAvgKg: 'Schnitt kg',
    colBestKg: 'Bester kg',
    colTopSpecies: 'Top-Art',
    colTopBait: 'Top-Köder',
    noBaitLabel: 'Ohne Köderangabe',
    clickMonthHint: 'Monatsbalken klicken zum Filtern',
    sessionDatetimeLabel: 'Datum & Uhrzeit der Session',
    sessionSpeciesLabel: 'Hauptfischart',
    sessionSyncHint: 'Session-Fänge werden automatisch mit Datum & Uhrzeit ins Fangbuch übertragen.',
    customSpeciesOpt: 'Sonstige',
    customSpeciesPh: 'Fischart eingeben',
  },
  sk: {
    dateFilterHeading: 'Prehľad úlovkov podľa dátumu',
    scopeAll: 'Všetko',
    scopeToday: 'Dnes',
    scopeWeek: '7 dní',
    scopeMonthLabel: 'Mesiac',
    scopeDateLabel: 'Dátum',
    resetBtn: 'Resetovať',
    viewByDate: 'Podľa dátumu',
    viewCards: 'Karty',
    noFilteredCatches: 'Žiadne úlovky pre zvolený dátum alebo obdobie.',
    syncedSessionBadge: 'Zo sedenia',
    analyticsTitle: 'Štatistika úlovkov — Graf & Tabuľka',
    analyticsSubtitle: 'Prehľad podľa mesiacov, druhu ryby a nástrahy',
    dimMonths: 'Podľa mesiacov',
    dimSpecies: 'Podľa druhu',
    dimBaits: 'Podľa nástrahy',
    modeBoth: 'Všetko',
    modeChart: 'Graf',
    modeTable: 'Tabuľka',
    colMonth: 'Mesiac',
    colSpecies: 'Druh ryby',
    colBait: 'Nástraha',
    colCatches: 'Úlovkov',
    colShare: 'Podiel',
    colTotalKg: 'Spolu kg',
    colAvgKg: 'Priemer kg',
    colBestKg: 'Najväčší kg',
    colTopSpecies: 'Top druh',
    colTopBait: 'Top nástraha',
    noBaitLabel: 'Neuvedená nástraha',
    clickMonthHint: 'Kliknutím na stĺpec mesiaca filtrujete úlovky',
    sessionDatetimeLabel: 'Dátum a čas sedenia',
    sessionSpeciesLabel: 'Hlavný druh ryby',
    sessionSyncHint: 'Úlovky zo sedenia sa automaticky pridajú do Úlovkov s dátumom a časom.',
    customSpeciesOpt: 'Iné',
    customSpeciesPh: 'Zadajte druh ryby',
  },
  hu: {
    dateFilterHeading: 'Fogások dátum szerint',
    scopeAll: 'Összes',
    scopeToday: 'Ma',
    scopeWeek: '7 nap',
    scopeMonthLabel: 'Hónap',
    scopeDateLabel: 'Dátum',
    resetBtn: 'Alaphelyzet',
    viewByDate: 'Dátum szerint',
    viewCards: 'Kártyák',
    noFilteredCatches: 'Nincs fogás a kiválasztott dátumra.',
    syncedSessionBadge: 'Horgászatból',
    analyticsTitle: 'Fogási statisztika — Grafikon & Táblázat',
    analyticsSubtitle: 'Bontás hónap, halfaj és csali szerint',
    dimMonths: 'Hónap szerint',
    dimSpecies: 'Halfaj szerint',
    dimBaits: 'Csali szerint',
    modeBoth: 'Összes',
    modeChart: 'Grafikon',
    modeTable: 'Táblázat',
    colMonth: 'Hónap',
    colSpecies: 'Halfaj',
    colBait: 'Csali',
    colCatches: 'Fogás',
    colShare: 'Arány',
    colTotalKg: 'Összes kg',
    colAvgKg: 'Átlag kg',
    colBestKg: 'Legnagyobb kg',
    colTopSpecies: 'Top faj',
    colTopBait: 'Top csali',
    noBaitLabel: 'Megadott csali nélkül',
    clickMonthHint: 'Kattints egy hónap oszlopára a szűréshez',
    sessionDatetimeLabel: 'Horgászat dátuma és ideje',
    sessionSpeciesLabel: 'Fő halfaj',
    sessionSyncHint: 'A horgászat fogásai automatikusan bekerülnek a Fogások közé dátummal és idővel.',
    customSpeciesOpt: 'Egyéb',
    customSpeciesPh: 'Írd be a halfajt',
  },
  fr: {
    dateFilterHeading: 'Prises par date',
    scopeAll: 'Tout',
    scopeToday: "Aujourd'hui",
    scopeWeek: '7 jours',
    scopeMonthLabel: 'Mois',
    scopeDateLabel: 'Date',
    resetBtn: 'Réinitialiser',
    viewByDate: 'Par date',
    viewCards: 'Cartes',
    noFilteredCatches: 'Aucune prise pour cette date ou période.',
    syncedSessionBadge: 'De session',
    analyticsTitle: 'Statistiques — Graphique & Tableau',
    analyticsSubtitle: 'Analyse par mois, espèce et appât',
    dimMonths: 'Par mois',
    dimSpecies: 'Par espèce',
    dimBaits: 'Par appât',
    modeBoth: 'Tout',
    modeChart: 'Graphique',
    modeTable: 'Tableau',
    colMonth: 'Mois',
    colSpecies: 'Espèce',
    colBait: 'Appât',
    colCatches: 'Prises',
    colShare: 'Part',
    colTotalKg: 'Total kg',
    colAvgKg: 'Moy. kg',
    colBestKg: 'Record kg',
    colTopSpecies: 'Top espèce',
    colTopBait: 'Top appât',
    noBaitLabel: 'Appât non précisé',
    clickMonthHint: 'Cliquez sur un mois pour filtrer les prises',
    sessionDatetimeLabel: 'Date et heure de session',
    sessionSpeciesLabel: 'Espèce principale',
    sessionSyncHint: 'Les prises de session sont synchronisées automatiquement dans Prises avec date et heure.',
    customSpeciesOpt: 'Autre',
    customSpeciesPh: "Nom de l'espèce",
  },
  es: {
    dateFilterHeading: 'Capturas por fecha',
    scopeAll: 'Todo',
    scopeToday: 'Hoy',
    scopeWeek: '7 días',
    scopeMonthLabel: 'Mes',
    scopeDateLabel: 'Fecha',
    resetBtn: 'Restablecer',
    viewByDate: 'Por fecha',
    viewCards: 'Tarjetas',
    noFilteredCatches: 'No hay capturas para la fecha seleccionada.',
    syncedSessionBadge: 'De sesión',
    analyticsTitle: 'Estadísticas — Gráfico y Tabla',
    analyticsSubtitle: 'Resumen por mes, especie y cebo',
    dimMonths: 'Por mes',
    dimSpecies: 'Por especie',
    dimBaits: 'Por cebo',
    modeBoth: 'Todo',
    modeChart: 'Gráfico',
    modeTable: 'Tabla',
    colMonth: 'Mes',
    colSpecies: 'Especie',
    colBait: 'Cebo',
    colCatches: 'Capturas',
    colShare: 'Cuota',
    colTotalKg: 'Total kg',
    colAvgKg: 'Media kg',
    colBestKg: 'Mayor kg',
    colTopSpecies: 'Top especie',
    colTopBait: 'Top cebo',
    noBaitLabel: 'Sin cebo indicado',
    clickMonthHint: 'Haz clic en un mes para filtrar capturas',
    sessionDatetimeLabel: 'Fecha y hora de la sesión',
    sessionSpeciesLabel: 'Especie principal',
    sessionSyncHint: 'Las capturas de sesión se sincronizan automáticamente en Capturas con fecha y hora.',
    customSpeciesOpt: 'Otra',
    customSpeciesPh: 'Escribe la especie',
  },
  it: {
    dateFilterHeading: 'Catture per data',
    scopeAll: 'Tutte',
    scopeToday: 'Oggi',
    scopeWeek: '7 giorni',
    scopeMonthLabel: 'Mese',
    scopeDateLabel: 'Data',
    resetBtn: 'Ripristina',
    viewByDate: 'Per data',
    viewCards: 'Schede',
    noFilteredCatches: 'Nessuna cattura per la data selezionata.',
    syncedSessionBadge: 'Da sessione',
    analyticsTitle: 'Statistiche — Grafico e Tabella',
    analyticsSubtitle: 'Dettaglio per mese, specie ed esca',
    dimMonths: 'Per mese',
    dimSpecies: 'Per specie',
    dimBaits: 'Per esca',
    modeBoth: 'Tutto',
    modeChart: 'Grafico',
    modeTable: 'Tabella',
    colMonth: 'Mese',
    colSpecies: 'Specie',
    colBait: 'Esca',
    colCatches: 'Catture',
    colShare: 'Quota',
    colTotalKg: 'Totale kg',
    colAvgKg: 'Media kg',
    colBestKg: 'Record kg',
    colTopSpecies: 'Top specie',
    colTopBait: 'Top esca',
    noBaitLabel: 'Esca non indicata',
    clickMonthHint: 'Clicca un mese per filtrare le catture',
    sessionDatetimeLabel: 'Data e ora sessione',
    sessionSpeciesLabel: 'Specie principale',
    sessionSyncHint: 'Le catture della sessione si sincronizzano automaticamente in Catture con data e ora.',
    customSpeciesOpt: 'Altra',
    customSpeciesPh: 'Inserisci specie',
  },
  other: {
    dateFilterHeading: 'Catches by Date',
    scopeAll: 'All',
    scopeToday: 'Today',
    scopeWeek: '7 days',
    scopeMonthLabel: 'Month',
    scopeDateLabel: 'Date',
    resetBtn: 'Reset',
    viewByDate: 'By date',
    viewCards: 'Cards',
    noFilteredCatches: 'No catches match the selected date or range.',
    syncedSessionBadge: 'From session',
    analyticsTitle: 'Catch Statistics — Chart & Table',
    analyticsSubtitle: 'Breakdown by month, fish species and bait',
    dimMonths: 'By Month',
    dimSpecies: 'By Species',
    dimBaits: 'By Bait',
    modeBoth: 'All',
    modeChart: 'Chart',
    modeTable: 'Table',
    colMonth: 'Month',
    colSpecies: 'Species',
    colBait: 'Bait',
    colCatches: 'Catches',
    colShare: 'Share',
    colTotalKg: 'Total kg',
    colAvgKg: 'Avg kg',
    colBestKg: 'Best kg',
    colTopSpecies: 'Top species',
    colTopBait: 'Top bait',
    noBaitLabel: 'Unspecified bait',
    clickMonthHint: 'Click a month bar to filter catches',
    sessionDatetimeLabel: 'Session date & time',
    sessionSpeciesLabel: 'Main species',
    sessionSyncHint: 'Session catches automatically sync into Catches & Logbook with date and time.',
    customSpeciesOpt: 'Other',
    customSpeciesPh: 'Enter fish species',
  },
};

function toLocalDateKey(isoOrDate: string | Date): string {
  const d = typeof isoOrDate === 'string' ? new Date(isoOrDate) : isoOrDate;
  if (Number.isNaN(d.getTime())) return new Date().toISOString().slice(0, 10);
  const local = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
}

function formatMonthDisplay(monthKey: string, locale: string, short = false): string {
  const [yStr, mStr] = monthKey.split('-');
  const y = Number(yStr);
  const m = Number(mStr);
  if (!y || !m) return monthKey;
  const dt = new Date(Date.UTC(y, m - 1, 15));
  return new Intl.DateTimeFormat(locale, {
    month: short ? 'short' : 'long',
    year: short ? '2-digit' : 'numeric',
    timeZone: 'UTC',
  }).format(dt);
}

export const CatchLogView: React.FC<CatchLogViewProps> = ({
  catches,
  localMediaMap,
  gearItems,
  sessions,
  defaultRiverName,
  defaultWeatherSummary,
  isSignedIn,
  onSignIn,
  onAddCatch,
  onQuickPhotoCatch,
  onEditCatch,
  onShareCatchToForum,
  onDeleteCatch,
  onSaveGear,
  onUpdateGear,
  onDeleteGear,
  onSaveSession,
  onUpdateSession,
  onDeleteSession,
  expenses,
  onAddExpense,
  onDeleteExpense,
  spots,
  feedings,
  onLogFeeding,
  onDeleteFeeding,
  checklist,
  onToggleChecklist,
  onAddChecklistItem,
  onDeleteChecklistItem,
  onResetChecklist,
  activeCountryCode = 'RS',
  publicAppUrl,
  onExportDiaryBackup,
  onImportDiaryBackup,
  isAdvancedDiaryLocked = false,
  onOpenCodeModal,
  licenses = [],
  weather = null,
  initialSubTab,
  subTabTrigger = 0,
  hasPremiumAccess = true,
  onRequirePremium,
}) => {
  const { t, lang, locale } = useI18n();
  const pb = getPhaseBText(lang);
  const pc = getPhaseCText(lang);
  const pd = getPhaseDText(lang);
  const analytics = CATCH_ANALYTICS_COPY[lang] || CATCH_ANALYTICS_COPY.en;
  const [subTab, setSubTab] = useState<LogSubTab>(initialSubTab || 'ulovi');

  useEffect(() => {
    if (initialSubTab && subTabTrigger > 0) {
      setSubTab(initialSubTab);
    }
  }, [initialSubTab, subTabTrigger]);
  const [quickCameraBusy, setQuickCameraBusy] = useState(false);
  const [shareCardCatch, setShareCardCatch] = useState<CatchEntry | null>(null);
  const [importBusy, setImportBusy] = useState(false);

  const handleQuickCameraCapture = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !onQuickPhotoCatch) return;
    setQuickCameraBusy(true);
    try {
      const compressed = await compressImageFile(file, 960, 0.78, 320000);
      onQuickPhotoCatch(compressed);
    } finally {
      setQuickCameraBusy(false);
      e.target.value = '';
    }
  };
  const [shareStatusMsg, setShareStatusMsg] = useState<string | null>(null);
  const [sharingCatchId, setSharingCatchId] = useState<string | null>(null);

  // Date review & analytics state
  const [dateScope, setDateScope] = useState<DateScopeMode>('all');
  const [selectedMonthFilter, setSelectedMonthFilter] = useState(() => toLocalDateKey(new Date()).slice(0, 7));
  const [selectedExactDate, setSelectedExactDate] = useState(() => toLocalDateKey(new Date()));
  const [catchListView, setCatchListView] = useState<CatchListViewMode>('byDate');
  const [statsDimension, setStatsDimension] = useState<StatsDimension>('months');
  const [statsDisplay, setStatsDisplay] = useState<StatsDisplayMode>('both');
  const [selectedAnalysisSpecies, setSelectedAnalysisSpecies] = useState<string | null>(null);

  const sortedCatches = useMemo(
    () =>
      [...catches].sort(
        (a, b) => new Date(b.caughtAt).getTime() - new Date(a.caughtAt).getTime()
      ),
    [catches]
  );

  const filteredCatches = useMemo(() => {
    const todayKey = toLocalDateKey(new Date());
    const weekThreshold = Date.now() - 7 * 86400000;
    return sortedCatches.filter((c) => {
      const localDay = toLocalDateKey(c.caughtAt);
      if (dateScope === 'today') return localDay === todayKey;
      if (dateScope === 'week') return new Date(c.caughtAt).getTime() >= weekThreshold;
      if (dateScope === 'month') return localDay.slice(0, 7) === selectedMonthFilter;
      if (dateScope === 'date') return localDay === selectedExactDate;
      return true;
    });
  }, [sortedCatches, dateScope, selectedMonthFilter, selectedExactDate]);

  const catchesByDateGroups = useMemo(() => {
    const groups = new Map<string, { dateKey: string; items: CatchEntry[]; totalKg: number }>();
    for (const c of filteredCatches) {
      const key = toLocalDateKey(c.caughtAt);
      const existing = groups.get(key) || { dateKey: key, items: [], totalKg: 0 };
      existing.items.push(c);
      existing.totalKg += c.weightKg;
      groups.set(key, existing);
    }
    return Array.from(groups.values());
  }, [filteredCatches]);

  const totalWeight = catches.reduce((sum, c) => sum + c.weightKg, 0);
  const releasedCount = useMemo(() => catches.filter((c) => c.released).length, [catches]);
  const releasedPct = catches.length > 0 ? Math.round((releasedCount / catches.length) * 100) : 0;
  const topCatches = useMemo(
    () => [...catches].sort((a, b) => b.weightKg - a.weightKg).slice(0, 3),
    [catches]
  );

  const handleExportCsv = () => {
    const escapeCsv = (val: unknown) => {
      const s = String(val ?? '').replace(/"/g, '""');
      return `"${s}"`;
    };
    const header = [
      'Date',
      'Species',
      'Weight_kg',
      'Length_cm',
      'Status',
      'Location',
      'BaitOnHook',
      'FeedingMix',
      'HookSize',
      'RigSystem',
      'Gear',
      'Pressure_hPa',
      'Temp_C',
      'WaterLevel_cm',
      'WaterTrend',
      'Moon',
      'Notes',
    ];
    const rows = sortedCatches.map((item) => [
      new Date(item.caughtAt).toLocaleString(locale),
      translateSpecies(item.species, lang),
      item.weightKg.toFixed(2),
      item.lengthCm ?? '',
      item.released ? pd.releasedShort : pd.keptShort,
      item.locationName || '',
      item.baitUsed || '',
      item.feedingUsed || '',
      item.hookSize || '',
      translateRigSystem(item.rigSystem, lang),
      item.gearUsed || '',
      item.pressureHpa ?? '',
      item.tempC ?? '',
      item.waterLevelCm ?? '',
      item.waterTrend ? pd.waterTrendLabels[item.waterTrend] : '',
      item.moonPhaseName || '',
      item.notes || '',
    ]);
    const csv = [header, ...rows].map((r) => r.map(escapeCsv).join(',')).join('\n');
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ribolovacki-dnevnik-${new Date().getFullYear()}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handlePrintAnnualDiary = () => {
    const esc = (s: string) =>
      s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const keptCount = catches.length - releasedCount;
    const rowsHtml = sortedCatches
      .map(
        (item) => `<tr>
          <td>${esc(new Date(item.caughtAt).toLocaleString(locale, { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }))}</td>
          <td><strong>${esc(translateSpecies(item.species, lang))}</strong></td>
          <td>${item.weightKg.toFixed(2)} kg</td>
          <td>${item.lengthCm ? `${item.lengthCm} cm` : '—'}</td>
          <td>${esc(item.released ? pd.releasedShort : pd.keptShort)}</td>
          <td>${esc(item.locationName || '—')}</td>
          <td>${esc([item.baitUsed, item.hookSize ? `(${item.hookSize})` : null].filter(Boolean).join(' ') || '—')}</td>
          <td>${esc(translateRigSystem(item.rigSystem, lang) || '—')}</td>
          <td>${esc(item.feedingUsed || '—')}</td>
          <td>${esc([item.waterLevelCm !== undefined ? `${item.waterLevelCm}cm` : null, item.pressureHpa ? `${item.pressureHpa}hPa` : null, item.moonPhaseName].filter(Boolean).join(' · ') || '—')}</td>
        </tr>`
      )
      .join('');

    const html = `<!doctype html><html><head><meta charset="utf-8" /><title>${esc(t.catchLog.title)}</title>
      <style>
        body { font-family: system-ui, sans-serif; color: #141E19; padding: 20px; }
        h1 { font-size: 20px; margin: 0 0 6px; color: #134E3A; }
        .meta { font-size: 12px; color: #47554E; margin-bottom: 14px; }
        table { width: 100%; border-collapse: collapse; font-size: 11px; }
        th, td { border: 1px solid #DDE3DA; padding: 5px 6px; text-align: left; }
        th { background: #EEF2EC; font-weight: 700; }
      </style></head><body>
      <h1>${esc(t.catchLog.title)} (${new Date().getFullYear()})</h1>
      <p class="meta">${esc(t.catchLog.totalCatches)}: ${catches.length} · ${esc(t.catchLog.totalWeight)}: ${totalWeight.toFixed(1)} kg · ${esc(pd.releasedShort)}: ${releasedCount} (${releasedPct}%) · ${esc(pd.keptShort)}: ${keptCount}</p>
      <table><thead><tr><th>Datum</th><th>Vrsta</th><th>kg</th><th>cm</th><th>Status</th><th>Reon</th><th>Mamac / Udica</th><th>Sistem</th><th>Prihrana</th><th>Uslovi</th></tr></thead><tbody>${rowsHtml}</tbody></table>
      </body></html>`;

    const iframe = document.createElement('iframe');
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    document.body.appendChild(iframe);
    const doc = iframe.contentDocument || iframe.contentWindow?.document;
    if (doc) {
      doc.open();
      doc.write(html);
      doc.close();
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
    }
    window.setTimeout(() => {
      if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
    }, 1500);
  };

  const handleShareCatchClick = async (entry: CatchEntry) => {
    if (!onShareCatchToForum) return;
    setSharingCatchId(entry.id);
    try {
      await onShareCatchToForum(entry);
      setShareStatusMsg(pb.catchShareSuccess);
    } finally {
      setSharingCatchId(null);
    }
  };

  const speciesStats = useMemo(() => {
    const map = new Map<
      string,
      { count: number; totalKg: number; bestKg: number; baitCounts: Map<string, number> }
    >();
    for (const c of catches) {
      const prev = map.get(c.species) || {
        count: 0,
        totalKg: 0,
        bestKg: 0,
        baitCounts: new Map<string, number>(),
      };
      if (c.baitUsed?.trim()) {
        const bKey = c.baitUsed.trim();
        prev.baitCounts.set(bKey, (prev.baitCounts.get(bKey) || 0) + 1);
      }
      map.set(c.species, {
        count: prev.count + 1,
        totalKg: prev.totalKg + c.weightKg,
        bestKg: Math.max(prev.bestKg, c.weightKg),
        baitCounts: prev.baitCounts,
      });
    }
    const totalCount = Math.max(1, catches.length);
    return Array.from(map.entries())
      .map(([species, st]) => {
        const topBait = Array.from(st.baitCounts.entries()).sort((a, b) => b[1] - a[1])[0]?.[0] || '—';
        return {
          species,
          count: st.count,
          sharePct: Math.round((st.count / totalCount) * 100),
          totalKg: st.totalKg,
          avgKg: st.count > 0 ? st.totalKg / st.count : 0,
          bestKg: st.bestKg,
          topBait,
        };
      })
      .sort((a, b) => b.count - a.count || b.totalKg - a.totalKg);
  }, [catches]);

  const monthlyAnalytics = useMemo(() => {
    const map = new Map<
      string,
      {
        count: number;
        totalKg: number;
        bestKg: number;
        speciesCounts: Map<string, number>;
        baitCounts: Map<string, number>;
      }
    >();
    for (const c of catches) {
      const mKey = toLocalDateKey(c.caughtAt).slice(0, 7);
      const prev = map.get(mKey) || {
        count: 0,
        totalKg: 0,
        bestKg: 0,
        speciesCounts: new Map<string, number>(),
        baitCounts: new Map<string, number>(),
      };
      prev.count += 1;
      prev.totalKg += c.weightKg;
      prev.bestKg = Math.max(prev.bestKg, c.weightKg);
      prev.speciesCounts.set(c.species, (prev.speciesCounts.get(c.species) || 0) + 1);
      if (c.baitUsed?.trim()) {
        const bKey = c.baitUsed.trim();
        prev.baitCounts.set(bKey, (prev.baitCounts.get(bKey) || 0) + 1);
      }
      map.set(mKey, prev);
    }

    // Build 6-month continuous chart series ending at current month (or latest catch month)
    const now = new Date();
    const chartMonthKeys: string[] = [];
    for (let i = 5; i >= 0; i -= 1) {
      const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i, 15));
      chartMonthKeys.push(d.toISOString().slice(0, 7));
    }
    const chartBars = chartMonthKeys.map((monthKey) => {
      const entry = map.get(monthKey);
      return {
        monthKey,
        shortLabel: formatMonthDisplay(monthKey, locale, true),
        count: entry?.count || 0,
        totalKg: entry?.totalKg || 0,
      };
    });
    const maxCount = Math.max(1, ...chartBars.map((b) => b.count));

    const tableRows = Array.from(map.entries())
      .map(([monthKey, entry]) => {
        const topSp = Array.from(entry.speciesCounts.entries()).sort((a, b) => b[1] - a[1])[0]?.[0];
        const topBait = Array.from(entry.baitCounts.entries()).sort((a, b) => b[1] - a[1])[0]?.[0] || '—';
        return {
          monthKey,
          label: formatMonthDisplay(monthKey, locale, false),
          count: entry.count,
          totalKg: entry.totalKg,
          bestKg: entry.bestKg,
          topSpecies: topSp ? translateSpecies(topSp, lang) : '—',
          topBait,
        };
      })
      .sort((a, b) => b.monthKey.localeCompare(a.monthKey));

    return { chartBars, maxCount, tableRows };
  }, [catches, locale, lang]);

  const baitAnalytics = useMemo(() => {
    const map = new Map<
      string,
      { count: number; totalKg: number; bestKg: number; speciesCounts: Map<string, number> }
    >();
    for (const c of catches) {
      const key = c.baitUsed?.trim() || analytics.noBaitLabel;
      const prev = map.get(key) || {
        count: 0,
        totalKg: 0,
        bestKg: 0,
        speciesCounts: new Map<string, number>(),
      };
      prev.count += 1;
      prev.totalKg += c.weightKg;
      prev.bestKg = Math.max(prev.bestKg, c.weightKg);
      prev.speciesCounts.set(c.species, (prev.speciesCounts.get(c.species) || 0) + 1);
      map.set(key, prev);
    }
    const totalCount = Math.max(1, catches.length);
    return Array.from(map.entries())
      .map(([bait, st]) => {
        const topSp = Array.from(st.speciesCounts.entries()).sort((a, b) => b[1] - a[1])[0]?.[0];
        return {
          bait,
          count: st.count,
          sharePct: Math.round((st.count / totalCount) * 100),
          totalKg: st.totalKg,
          avgKg: st.count > 0 ? st.totalKg / st.count : 0,
          bestKg: st.bestKg,
          topSpecies: topSp ? translateSpecies(topSp, lang) : '—',
        };
      })
      .sort((a, b) => b.count - a.count || b.totalKg - a.totalKg);
  }, [catches, analytics.noBaitLabel, lang]);


  return (
    <div className="space-y-6">
      {/* Header + 5 Consolidated Sub-tabs */}
      <section className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#141E19]">{t.catchLog.title}</h1>
          <p className="text-sm text-[#47554E]">{t.catchLog.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onAddCatch}
            className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl bg-[#D97706] px-4 text-xs font-bold text-white shadow-sm transition-colors hover:bg-[#B45309] whitespace-nowrap shrink-0"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            {t.nav.newCatch}
          </button>

          {onQuickPhotoCatch && (
            <label
              title={pc.quickAiFishHint}
              className="inline-flex min-h-[40px] cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#134E3A] px-3.5 text-xs font-bold text-white shadow-sm transition-colors hover:bg-[#0F3F2F] whitespace-nowrap shrink-0"
            >
              <Camera className="h-4 w-4" aria-hidden="true" />
              {quickCameraBusy ? '...' : pc.quickAiFishBtn}
              <input
                type="file"
                accept="image/*"
                capture="environment"
                onChange={handleQuickCameraCapture}
                className="sr-only"
              />
            </label>
          )}

          <div className="flex flex-wrap items-center gap-1 rounded-xl border border-[#DDE3DA] bg-white p-1 shadow-sm">
            <button
              type="button"
              onClick={() => setSubTab('ulovi')}
              className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-3 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                subTab === 'ulovi'
                  ? 'bg-[#134E3A] text-white shadow-sm'
                  : 'text-[#36443D] hover:bg-[#EEF2EC]'
              }`}
            >
              <Fish className="h-3.5 w-3.5" aria-hidden="true" />
              {pb.diaryTabCatches} ({catches.length})
            </button>
            <button
              type="button"
              onClick={() => setSubTab('izlazci')}
              className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-3 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                subTab === 'izlazci'
                  ? 'bg-[#134E3A] text-white shadow-sm'
                  : 'text-[#36443D] hover:bg-[#EEF2EC]'
              }`}
            >
              <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
              {pb.diaryTabTripsFeeding} ({sessions.length})
            </button>
            <button
              type="button"
              onClick={() => setSubTab('pakovanje')}
              className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-3 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                subTab === 'pakovanje'
                  ? 'bg-[#134E3A] text-white shadow-sm'
                  : 'text-[#134E3A] bg-[#EEF2EC]/70 hover:bg-[#EEF2EC]'
              }`}
            >
              <ClipboardCheck className="h-3.5 w-3.5" aria-hidden="true" />
              {lang === 'sr' ? 'Dan pre pecanja' : 'Pre-Trip List'}
            </button>
            <button
              type="button"
              onClick={() => setSubTab('oprema')}
              className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-3 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                subTab === 'oprema'
                  ? 'bg-[#134E3A] text-white shadow-sm'
                  : 'text-[#36443D] hover:bg-[#EEF2EC]'
              }`}
            >
              <Wrench className="h-3.5 w-3.5" aria-hidden="true" />
              {lang === 'sr' ? 'Kompleti i oprema' : 'Setups & Gear'} ({gearItems.length})
            </button>
            <button
              type="button"
              onClick={() => setSubTab('alati')}
              className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-3 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                subTab === 'alati'
                  ? 'bg-[#134E3A] text-white shadow-sm'
                  : 'text-[#36443D] hover:bg-[#EEF2EC]'
              }`}
            >
              <Calculator className="h-3.5 w-3.5" aria-hidden="true" />
              {pb.diaryTabWaterTools}
            </button>
            <button
              type="button"
              onClick={() => setSubTab('troskovi')}
              className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-3 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                subTab === 'troskovi'
                  ? 'bg-[#134E3A] text-white shadow-sm'
                  : 'text-[#36443D] hover:bg-[#EEF2EC]'
              }`}
            >
              <Wallet className="h-3.5 w-3.5" aria-hidden="true" />
              {pb.diaryTabExpenses} ({expenses.length})
            </button>
            <button
              type="button"
              onClick={() => setSubTab('takmicenja_beleske')}
              className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-3 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                subTab === 'takmicenja_beleske'
                  ? 'bg-[#B45309] text-white shadow-sm'
                  : 'text-[#36443D] hover:bg-[#EEF2EC]'
              }`}
            >
              <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
              {lang === 'sr' ? 'Beležnica takmičenja' : 'Comp Notebook'}
            </button>
          </div>
        </div>
      </section>

      {!isSignedIn && (
        <div className="flex flex-col gap-3 rounded-2xl border border-[#DDE3DA] bg-[#EEF2EC] p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-[#141E19]">{t.auth.signedOutLocalHint}</p>
          <button
            type="button"
            onClick={onSignIn}
            className="min-h-[40px] rounded-xl bg-[#134E3A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0F3F2F] whitespace-nowrap shrink-0"
          >
            {t.auth.signInWithGoogle}
          </button>
        </div>
      )}

      {shareStatusMsg && (
        <div className="flex items-center justify-between gap-2 rounded-xl border border-[#134E3A]/30 bg-[#EEF2EC] px-4 py-2.5 text-xs font-semibold text-[#134E3A]">
          <span className="inline-flex items-center gap-2">
            <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
            {shareStatusMsg}
          </span>
          <button
            type="button"
            onClick={() => setShareStatusMsg(null)}
            className="underline text-[#47554E]"
          >
            ×
          </button>
        </div>
      )}

      {/* SUB-TAB 1: CATCHES & STATS */}
      {subTab === 'ulovi' && (
        <div className="space-y-6">
          <section className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
            <div className="rounded-2xl border border-[#DDE3DA] bg-white p-4">
              <p className="text-xs text-[#5C6B63]">{t.catchLog.totalCatches}</p>
              <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-[#141E19]">
                {catches.length}
              </p>
            </div>
            <div className="rounded-2xl border border-[#DDE3DA] bg-white p-4">
              <p className="text-xs text-[#5C6B63]">{t.catchLog.totalWeight}</p>
              <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-[#141E19]">
                {totalWeight.toFixed(1)} kg
              </p>
            </div>
            <div className="rounded-2xl border border-[#DDE3DA] bg-white p-4">
              <p className="text-xs text-[#5C6B63]">{t.catchLog.biggestCatch}</p>
              <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-[#134E3A]">
                {topCatches[0] ? `${topCatches[0].weightKg.toFixed(2)} kg` : '—'}
              </p>
            </div>
            <div className="rounded-2xl border border-[#DDE3DA] bg-white p-4">
              <p className="text-xs text-[#5C6B63]">{pb.catchReleasedStats}</p>
              <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-[#0D9488]">
                {releasedPct}%{' '}
                <span className="text-xs font-semibold text-[#5C6B63]">({releasedCount})</span>
              </p>
            </div>
          </section>

          {/* Export & Backup Annual Diary Toolbar */}
          <div className="flex flex-wrap items-center justify-end gap-2">
            {catches.length > 0 && (
              <>
                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#DDE3DA] bg-white px-3.5 text-xs font-semibold text-[#141E19] hover:bg-[#EEF2EC]"
                >
                  <Download className="h-3.5 w-3.5 text-[#134E3A]" aria-hidden="true" />
                  {pb.catchExportCsv}
                </button>
                <button
                  type="button"
                  onClick={handlePrintAnnualDiary}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#DDE3DA] bg-white px-3.5 text-xs font-semibold text-[#141E19] hover:bg-[#EEF2EC]"
                >
                  <Printer className="h-3.5 w-3.5 text-[#134E3A]" aria-hidden="true" />
                  {pb.catchPrintDiary}
                </button>
              </>
            )}
            {onExportDiaryBackup && (
              <button
                type="button"
                onClick={onExportDiaryBackup}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#DDE3DA] bg-white px-3.5 text-xs font-semibold text-[#141E19] hover:bg-[#EEF2EC]"
              >
                <Download className="h-3.5 w-3.5 text-[#134E3A]" aria-hidden="true" />
                {lang === 'sr' ? 'Bekap (.JSON)' : 'Backup (.JSON)'}
              </button>
            )}
            {onImportDiaryBackup && (
              <label className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-xl border border-[#DDE3DA] bg-white px-3.5 text-xs font-semibold text-[#141E19] hover:bg-[#EEF2EC]">
                <Upload className="h-3.5 w-3.5 text-[#D97706]" aria-hidden="true" />
                <span>{importBusy ? '...' : lang === 'sr' ? 'Uvezi (.JSON)' : 'Import (.JSON)'}</span>
                <input
                  type="file"
                  accept=".json,application/json"
                  className="hidden"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    setImportBusy(true);
                    try {
                      const msg = await onImportDiaryBackup(file);
                      setShareStatusMsg(msg);
                    } catch (err) {
                      setShareStatusMsg(
                        err instanceof Error ? err.message : 'Neuspešan uvoz JSON bekapa.'
                      );
                    } finally {
                      setImportBusy(false);
                      e.target.value = '';
                    }
                  }}
                />
              </label>
            )}
          </div>

          {/* Regional / Location Catch Analysis (weather, water, moon, bait, hook, feed, rig) */}
          {isAdvancedDiaryLocked ? (
            <PremiumGateCard
              compact
              title="Napredna analiza uspešnosti je Premijum funkcija"
              description="Unos ulovljene ribe i lista tvojih ulova ostaju uvek besplatni! Napredna korelacija vremenskih uslova, vodostaja, mesečevih mena i mamaca otključava se pristupnim kodom."
              isSignedIn={isSignedIn}
              onOpenCodeModal={onOpenCodeModal || onSignIn}
            />
          ) : (
            <PersonalSuccessInsights
              catches={catches}
              selectedSpecies={selectedAnalysisSpecies}
              onClearSpecies={() => setSelectedAnalysisSpecies(null)}
            />
          )}

          {catches.length > 0 && (
            <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <article className="rounded-2xl border border-[#DDE3DA] bg-white p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedAnalysisSpecies(null)}
                    title={
                      lang === 'sr'
                        ? 'Klikni za kompletnu analizu svih ulova'
                        : 'Click for full analysis of all catches'
                    }
                    className={`group flex items-center gap-2 rounded-xl px-1.5 py-1 -mx-1.5 text-left transition-colors ${
                      selectedAnalysisSpecies === null
                        ? 'bg-[#EEF2EC]/80 text-[#134E3A]'
                        : 'hover:bg-[#F7F8F5] text-[#141E19]'
                    }`}
                  >
                    <Award className="h-4 w-4 text-[#D97706] shrink-0" aria-hidden="true" />
                    <h2 className="font-display text-base font-bold group-hover:text-[#134E3A]">
                      {t.catchLog.bestCatchesTitle}
                    </h2>
                  </button>
                  {selectedAnalysisSpecies && (
                    <button
                      type="button"
                      onClick={() => setSelectedAnalysisSpecies(null)}
                      className="text-[11px] font-bold text-[#134E3A] hover:underline whitespace-nowrap"
                    >
                      {lang === 'sr' ? 'Komplet analiza' : 'Full analysis'}
                    </button>
                  )}
                </div>
                <p className="text-[11px] text-[#5C6B63]">
                  {lang === 'sr'
                    ? 'Klikni na ribu za analizu te vrste, ili na naslov iznad za kompletnu analizu.'
                    : 'Click a fish to analyze that species, or click the title above for full analysis.'}
                </p>
                <div className="divide-y divide-[#EEF2EC]">
                  {topCatches.map((best, idx) => {
                    const isSelected =
                      selectedAnalysisSpecies !== null &&
                      selectedAnalysisSpecies.trim().toLowerCase() === best.species.trim().toLowerCase();
                    return (
                      <button
                        key={best.id}
                        type="button"
                        onClick={() => setSelectedAnalysisSpecies(best.species)}
                        className={`flex w-full items-center justify-between rounded-xl px-2 py-2.5 text-left text-sm transition-colors ${
                          isSelected
                            ? 'bg-[#ECFDF5] ring-1 ring-[#134E3A]/30'
                            : 'hover:bg-[#F7F8F5]'
                        }`}
                      >
                        <div>
                          <span className="font-mono text-xs font-semibold text-[#5C6B63]">
                            #{idx + 1}{' '}
                          </span>
                          <strong className={isSelected ? 'text-[#134E3A]' : 'text-[#141E19]'}>
                            {translateSpecies(best.species, lang)}
                          </strong>
                          <p className="text-xs text-[#5C6B63]">
                            {[
                              best.locationName || null,
                              best.lengthCm ? `${best.lengthCm} cm` : null,
                            ]
                              .filter(Boolean)
                              .join(' · ') || '—'}
                          </p>
                        </div>
                        <span className="font-mono text-base font-bold tabular-nums text-[#134E3A]">
                          {best.weightKg.toFixed(2)} kg
                        </span>
                      </button>
                    );
                  })}
                </div>
              </article>

              <article className="rounded-2xl border border-[#DDE3DA] bg-white p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedAnalysisSpecies(null)}
                    className="font-display text-base font-bold text-[#141E19] hover:text-[#134E3A] text-left"
                  >
                    {t.catchLog.speciesBreakdownTitle}
                  </button>
                </div>
                <div className="divide-y divide-[#EEF2EC]">
                  {speciesStats.slice(0, 6).map((st) => {
                    const isSelected =
                      selectedAnalysisSpecies !== null &&
                      selectedAnalysisSpecies.trim().toLowerCase() === st.species.trim().toLowerCase();
                    return (
                      <button
                        key={st.species}
                        type="button"
                        onClick={() =>
                          setSelectedAnalysisSpecies(isSelected ? null : st.species)
                        }
                        className={`flex w-full items-center justify-between rounded-xl px-2 py-2.5 text-left text-xs transition-colors ${
                          isSelected
                            ? 'bg-[#ECFDF5] ring-1 ring-[#134E3A]/30'
                            : 'hover:bg-[#F7F8F5]'
                        }`}
                      >
                        <span className={`font-semibold ${isSelected ? 'text-[#134E3A]' : 'text-[#141E19]'}`}>
                          {translateSpecies(st.species, lang)}
                        </span>
                        <span className="font-mono tabular-nums text-[#47554E]">
                          {st.count} {t.catchLog.pcs} · {t.catchLog.total} {st.totalKg.toFixed(1)} kg ·{' '}
                          {t.catchLog.max} {st.bestKg.toFixed(1)} kg
                        </span>
                      </button>
                    );
                  })}
                </div>
              </article>
            </section>
          )}

          {/* Statistics by Month, Species & Bait — Interactive SVG Chart & HTML Table */}
          {catches.length > 0 && (
            <section className="rounded-2xl border border-[#DDE3DA] bg-white p-5 space-y-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5 text-[#134E3A]" aria-hidden="true" />
                  <div>
                    <h2 className="font-display text-base font-bold text-[#141E19]">
                      {analytics.analyticsTitle}
                    </h2>
                    <p className="text-xs text-[#5C6B63]">{analytics.analyticsSubtitle}</p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {/* Dimension switcher */}
                  <div className="inline-flex rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] p-1">
                    {(['months', 'species', 'baits'] as StatsDimension[]).map((dim) => (
                      <button
                        key={dim}
                        type="button"
                        onClick={() => setStatsDimension(dim)}
                        className={`min-h-[34px] rounded-lg px-2.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                          statsDimension === dim
                            ? 'bg-[#134E3A] text-white'
                            : 'text-[#47554E] hover:text-[#141E19]'
                        }`}
                      >
                        {dim === 'months'
                          ? analytics.dimMonths
                          : dim === 'species'
                            ? analytics.dimSpecies
                            : analytics.dimBaits}
                      </button>
                    ))}
                  </div>

                  {/* Display toggle: All / Chart / Table */}
                  <div className="inline-flex rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] p-1">
                    <button
                      type="button"
                      onClick={() => setStatsDisplay('both')}
                      className={`min-h-[34px] rounded-lg px-2.5 text-xs font-semibold transition-colors ${
                        statsDisplay === 'both' ? 'bg-white text-[#134E3A] shadow-xs' : 'text-[#47554E]'
                      }`}
                    >
                      {analytics.modeBoth}
                    </button>
                    <button
                      type="button"
                      onClick={() => setStatsDisplay('chart')}
                      className={`inline-flex min-h-[34px] items-center gap-1 rounded-lg px-2.5 text-xs font-semibold transition-colors ${
                        statsDisplay === 'chart' ? 'bg-white text-[#134E3A] shadow-xs' : 'text-[#47554E]'
                      }`}
                    >
                      <BarChart3 className="h-3.5 w-3.5" aria-hidden="true" />
                      {analytics.modeChart}
                    </button>
                    <button
                      type="button"
                      onClick={() => setStatsDisplay('table')}
                      className={`inline-flex min-h-[34px] items-center gap-1 rounded-lg px-2.5 text-xs font-semibold transition-colors ${
                        statsDisplay === 'table' ? 'bg-white text-[#134E3A] shadow-xs' : 'text-[#47554E]'
                      }`}
                    >
                      <Table2 className="h-3.5 w-3.5" aria-hidden="true" />
                      {analytics.modeTable}
                    </button>
                  </div>
                </div>
              </div>

              {/* CHART PANEL */}
              {(statsDisplay === 'both' || statsDisplay === 'chart') && (
                <div className="rounded-xl border border-[#EEF2EC] bg-[#F7F8F5] p-4 space-y-2">
                  {statsDimension === 'months' && (
                    <>
                      <svg
                        viewBox="0 0 640 210"
                        className="w-full h-48 overflow-visible"
                        role="img"
                        aria-label={analytics.dimMonths}
                      >
                        <line x1="20" y1="168" x2="620" y2="168" stroke="#DDE3DA" strokeWidth="1" />
                        <line
                          x1="20"
                          y1="98"
                          x2="620"
                          y2="98"
                          stroke="#DDE3DA"
                          strokeDasharray="4 4"
                          strokeWidth="1"
                        />
                        {monthlyAnalytics.chartBars.map((bar, idx) => {
                          const slotW = 600 / monthlyAnalytics.chartBars.length;
                          const barW = Math.min(54, slotW * 0.56);
                          const x = 20 + idx * slotW + (slotW - barW) / 2;
                          const maxH = 122;
                          const h =
                            bar.count > 0
                              ? Math.max(10, Math.round((bar.count / monthlyAnalytics.maxCount) * maxH))
                              : 4;
                          const y = 168 - h;
                          const isSelectedMonth =
                            dateScope === 'month' && selectedMonthFilter === bar.monthKey;

                          return (
                            <g
                              key={bar.monthKey}
                              className="cursor-pointer"
                              onClick={() => {
                                setDateScope('month');
                                setSelectedMonthFilter(bar.monthKey);
                              }}
                            >
                              <rect
                                x={x}
                                y={y}
                                width={barW}
                                height={h}
                                rx="6"
                                fill={
                                  bar.count === 0
                                    ? '#DDE3DA'
                                    : isSelectedMonth
                                      ? '#D97706'
                                      : '#134E3A'
                                }
                              />
                              <text
                                x={x + barW / 2}
                                y={Math.max(16, y - 6)}
                                textAnchor="middle"
                                className="fill-[#141E19] text-[12px] font-bold"
                              >
                                {bar.count > 0 ? `${bar.count} (${bar.totalKg.toFixed(1)}kg)` : '0'}
                              </text>
                              <text
                                x={x + barW / 2}
                                y="188"
                                textAnchor="middle"
                                className="fill-[#47554E] text-[11px] font-semibold"
                              >
                                {bar.shortLabel}
                              </text>
                            </g>
                          );
                        })}
                      </svg>
                      <p className="text-[11px] text-[#5C6B63]">{analytics.clickMonthHint}</p>
                    </>
                  )}

                  {statsDimension === 'species' && (
                    <svg
                      viewBox={`0 0 640 ${Math.max(120, Math.min(8, speciesStats.length) * 34 + 16)}`}
                      className="w-full"
                      role="img"
                      aria-label={analytics.dimSpecies}
                    >
                      {speciesStats.slice(0, 8).map((st, idx) => {
                        const maxC = Math.max(1, speciesStats[0]?.count || 1);
                        const y = 10 + idx * 34;
                        const barWidth = Math.max(12, Math.round((st.count / maxC) * 320));
                        return (
                          <g key={st.species}>
                            <text
                              x="8"
                              y={y + 16}
                              className="fill-[#141E19] text-[12px] font-semibold"
                            >
                              {translateSpecies(st.species, lang).slice(0, 20)}
                            </text>
                            <rect
                              x="165"
                              y={y + 4}
                              width="320"
                              height="16"
                              rx="6"
                              fill="#E5ECE2"
                            />
                            <rect
                              x="165"
                              y={y + 4}
                              width={barWidth}
                              height="16"
                              rx="6"
                              fill="#134E3A"
                            />
                            <text
                              x="496"
                              y={y + 16}
                              className="fill-[#134E3A] text-[11px] font-bold"
                            >
                              {st.count} · {st.totalKg.toFixed(1)} kg ({st.sharePct}%)
                            </text>
                          </g>
                        );
                      })}
                    </svg>
                  )}

                  {statsDimension === 'baits' && (
                    <svg
                      viewBox={`0 0 640 ${Math.max(120, Math.min(8, baitAnalytics.length) * 34 + 16)}`}
                      className="w-full"
                      role="img"
                      aria-label={analytics.dimBaits}
                    >
                      {baitAnalytics.slice(0, 8).map((st, idx) => {
                        const maxC = Math.max(1, baitAnalytics[0]?.count || 1);
                        const y = 10 + idx * 34;
                        const barWidth = Math.max(12, Math.round((st.count / maxC) * 320));
                        return (
                          <g key={st.bait}>
                            <text
                              x="8"
                              y={y + 16}
                              className="fill-[#141E19] text-[12px] font-semibold"
                            >
                              {st.bait.slice(0, 20)}
                            </text>
                            <rect
                              x="165"
                              y={y + 4}
                              width="320"
                              height="16"
                              rx="6"
                              fill="#E5ECE2"
                            />
                            <rect
                              x="165"
                              y={y + 4}
                              width={barWidth}
                              height="16"
                              rx="6"
                              fill="#D97706"
                            />
                            <text
                              x="496"
                              y={y + 16}
                              className="fill-[#92400E] text-[11px] font-bold"
                            >
                              {st.count} · {st.totalKg.toFixed(1)} kg ({st.sharePct}%)
                            </text>
                          </g>
                        );
                      })}
                    </svg>
                  )}
                </div>
              )}

              {/* STRUCTURED HTML TABLE */}
              {(statsDisplay === 'both' || statsDisplay === 'table') && (
                <div className="overflow-x-auto rounded-xl border border-[#EEF2EC]">
                  {statsDimension === 'months' && (
                    <table className="min-w-full divide-y divide-[#EEF2EC] text-left text-xs">
                      <thead className="bg-[#F7F8F5] text-[#47554E]">
                        <tr>
                          <th className="px-3.5 py-2.5 font-semibold">{analytics.colMonth}</th>
                          <th className="px-3.5 py-2.5 font-semibold text-right">{analytics.colCatches}</th>
                          <th className="px-3.5 py-2.5 font-semibold text-right">{analytics.colTotalKg}</th>
                          <th className="px-3.5 py-2.5 font-semibold text-right">{analytics.colBestKg}</th>
                          <th className="px-3.5 py-2.5 font-semibold">{analytics.colTopSpecies}</th>
                          <th className="px-3.5 py-2.5 font-semibold">{analytics.colTopBait}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#EEF2EC] bg-white">
                        {monthlyAnalytics.tableRows.map((row) => (
                          <tr key={row.monthKey} className="hover:bg-[#F7F8F5]">
                            <td className="px-3.5 py-2.5 font-semibold text-[#141E19] capitalize">
                              <button
                                type="button"
                                onClick={() => {
                                  setDateScope('month');
                                  setSelectedMonthFilter(row.monthKey);
                                }}
                                className="hover:text-[#134E3A] hover:underline"
                              >
                                {row.label}
                              </button>
                            </td>
                            <td className="px-3.5 py-2.5 text-right font-mono font-bold tabular-nums text-[#134E3A]">
                              {row.count}
                            </td>
                            <td className="px-3.5 py-2.5 text-right font-mono tabular-nums text-[#141E19]">
                              {row.totalKg.toFixed(2)}
                            </td>
                            <td className="px-3.5 py-2.5 text-right font-mono tabular-nums text-[#141E19]">
                              {row.bestKg.toFixed(2)}
                            </td>
                            <td className="px-3.5 py-2.5 text-[#36443D]">{row.topSpecies}</td>
                            <td className="px-3.5 py-2.5 text-[#5C6B63]">{row.topBait}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}

                  {statsDimension === 'species' && (
                    <table className="min-w-full divide-y divide-[#EEF2EC] text-left text-xs">
                      <thead className="bg-[#F7F8F5] text-[#47554E]">
                        <tr>
                          <th className="px-3.5 py-2.5 font-semibold">{analytics.colSpecies}</th>
                          <th className="px-3.5 py-2.5 font-semibold text-right">{analytics.colCatches}</th>
                          <th className="px-3.5 py-2.5 font-semibold text-right">{analytics.colShare}</th>
                          <th className="px-3.5 py-2.5 font-semibold text-right">{analytics.colTotalKg}</th>
                          <th className="px-3.5 py-2.5 font-semibold text-right">{analytics.colAvgKg}</th>
                          <th className="px-3.5 py-2.5 font-semibold text-right">{analytics.colBestKg}</th>
                          <th className="px-3.5 py-2.5 font-semibold">{analytics.colTopBait}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#EEF2EC] bg-white">
                        {speciesStats.map((row) => (
                          <tr key={row.species} className="hover:bg-[#F7F8F5]">
                            <td className="px-3.5 py-2.5 font-semibold text-[#141E19]">
                              {translateSpecies(row.species, lang)}
                            </td>
                            <td className="px-3.5 py-2.5 text-right font-mono font-bold tabular-nums text-[#134E3A]">
                              {row.count}
                            </td>
                            <td className="px-3.5 py-2.5 text-right font-mono tabular-nums text-[#47554E]">
                              {row.sharePct}%
                            </td>
                            <td className="px-3.5 py-2.5 text-right font-mono tabular-nums text-[#141E19]">
                              {row.totalKg.toFixed(2)}
                            </td>
                            <td className="px-3.5 py-2.5 text-right font-mono tabular-nums text-[#47554E]">
                              {row.avgKg.toFixed(2)}
                            </td>
                            <td className="px-3.5 py-2.5 text-right font-mono tabular-nums text-[#141E19]">
                              {row.bestKg.toFixed(2)}
                            </td>
                            <td className="px-3.5 py-2.5 text-[#5C6B63]">{row.topBait}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}

                  {statsDimension === 'baits' && (
                    <table className="min-w-full divide-y divide-[#EEF2EC] text-left text-xs">
                      <thead className="bg-[#F7F8F5] text-[#47554E]">
                        <tr>
                          <th className="px-3.5 py-2.5 font-semibold">{analytics.colBait}</th>
                          <th className="px-3.5 py-2.5 font-semibold text-right">{analytics.colCatches}</th>
                          <th className="px-3.5 py-2.5 font-semibold text-right">{analytics.colShare}</th>
                          <th className="px-3.5 py-2.5 font-semibold text-right">{analytics.colTotalKg}</th>
                          <th className="px-3.5 py-2.5 font-semibold text-right">{analytics.colAvgKg}</th>
                          <th className="px-3.5 py-2.5 font-semibold text-right">{analytics.colBestKg}</th>
                          <th className="px-3.5 py-2.5 font-semibold">{analytics.colTopSpecies}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#EEF2EC] bg-white">
                        {baitAnalytics.map((row) => (
                          <tr key={row.bait} className="hover:bg-[#F7F8F5]">
                            <td className="px-3.5 py-2.5 font-semibold text-[#141E19]">{row.bait}</td>
                            <td className="px-3.5 py-2.5 text-right font-mono font-bold tabular-nums text-[#134E3A]">
                              {row.count}
                            </td>
                            <td className="px-3.5 py-2.5 text-right font-mono tabular-nums text-[#47554E]">
                              {row.sharePct}%
                            </td>
                            <td className="px-3.5 py-2.5 text-right font-mono tabular-nums text-[#141E19]">
                              {row.totalKg.toFixed(2)}
                            </td>
                            <td className="px-3.5 py-2.5 text-right font-mono tabular-nums text-[#47554E]">
                              {row.avgKg.toFixed(2)}
                            </td>
                            <td className="px-3.5 py-2.5 text-right font-mono tabular-nums text-[#141E19]">
                              {row.bestKg.toFixed(2)}
                            </td>
                            <td className="px-3.5 py-2.5 text-[#5C6B63]">{row.topSpecies}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              )}
            </section>
          )}

          {/* Date Filter & Timeline / Card View Controls */}
          {catches.length > 0 && (
            <section className="rounded-2xl border border-[#DDE3DA] bg-white p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-[#134E3A]" aria-hidden="true" />
                  <h2 className="font-display text-sm font-bold text-[#141E19]">
                    {analytics.dateFilterHeading} ({filteredCatches.length})
                  </h2>
                </div>

                <div className="inline-flex rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] p-1">
                  <button
                    type="button"
                    onClick={() => setCatchListView('byDate')}
                    className={`min-h-[32px] rounded-lg px-2.5 text-xs font-semibold transition-colors ${
                      catchListView === 'byDate'
                        ? 'bg-[#134E3A] text-white'
                        : 'text-[#47554E] hover:text-[#141E19]'
                    }`}
                  >
                    {analytics.viewByDate}
                  </button>
                  <button
                    type="button"
                    onClick={() => setCatchListView('cards')}
                    className={`min-h-[32px] rounded-lg px-2.5 text-xs font-semibold transition-colors ${
                      catchListView === 'cards'
                        ? 'bg-[#134E3A] text-white'
                        : 'text-[#47554E] hover:text-[#141E19]'
                    }`}
                  >
                    {analytics.viewCards}
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {(['all', 'today', 'week'] as DateScopeMode[]).map((scope) => (
                  <button
                    key={scope}
                    type="button"
                    onClick={() => setDateScope(scope)}
                    className={`min-h-[36px] rounded-xl border px-3 text-xs font-semibold transition-colors ${
                      dateScope === scope
                        ? 'border-[#134E3A] bg-[#134E3A] text-white'
                        : 'border-[#DDE3DA] bg-[#F7F8F5] text-[#47554E] hover:bg-[#EEF2EC]'
                    }`}
                  >
                    {scope === 'all'
                      ? analytics.scopeAll
                      : scope === 'today'
                        ? analytics.scopeToday
                        : analytics.scopeWeek}
                  </button>
                ))}

                <label className="inline-flex items-center gap-1.5 rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-2.5 py-1 text-xs font-semibold text-[#47554E]">
                  <span>{analytics.scopeMonthLabel}:</span>
                  <input
                    type="month"
                    value={selectedMonthFilter}
                    onChange={(e) => {
                      if (e.target.value) {
                        setSelectedMonthFilter(e.target.value);
                        setDateScope('month');
                      }
                    }}
                    className="bg-transparent font-mono text-xs text-[#141E19] focus:outline-none"
                  />
                </label>

                <label className="inline-flex items-center gap-1.5 rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-2.5 py-1 text-xs font-semibold text-[#47554E]">
                  <span>{analytics.scopeDateLabel}:</span>
                  <input
                    type="date"
                    value={selectedExactDate}
                    onChange={(e) => {
                      if (e.target.value) {
                        setSelectedExactDate(e.target.value);
                        setDateScope('date');
                      }
                    }}
                    className="bg-transparent font-mono text-xs text-[#141E19] focus:outline-none"
                  />
                </label>

                {dateScope !== 'all' && (
                  <button
                    type="button"
                    onClick={() => setDateScope('all')}
                    className="min-h-[36px] rounded-xl border border-[#DDE3DA] bg-white px-3 text-xs font-semibold text-[#991B1B] hover:bg-[#FEF2F2]"
                  >
                    {analytics.resetBtn}
                  </button>
                )}
              </div>
            </section>
          )}

          {catches.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#DDE3DA] bg-white px-6 py-12 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EEF2EC] text-[#134E3A]">
                <Fish className="h-6 w-6" aria-hidden="true" />
              </div>
              <h2 className="mt-3 font-display text-lg font-bold text-[#141E19]">
                {t.catchLog.noCatchesTitle}
              </h2>
              <p className="mt-1 max-w-sm text-sm text-[#5C6B63]">
                {t.catchLog.noCatchesSubtitle}
              </p>
              <button
                type="button"
                onClick={onAddCatch}
                className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#134E3A] px-5 py-2 text-sm font-semibold text-white hover:bg-[#0F3F2F]"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                {t.catchLog.addFirstCatch}
              </button>
            </div>
          ) : filteredCatches.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#DDE3DA] bg-white p-8 text-center text-sm text-[#5C6B63]">
              {analytics.noFilteredCatches}
            </div>
          ) : catchListView === 'byDate' ? (
            <div className="space-y-5">
              {catchesByDateGroups.map((group) => {
                const dayTitle = new Date(`${group.dateKey}T12:00:00`).toLocaleDateString(locale, {
                  weekday: 'short',
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                });
                return (
                  <div key={group.dateKey} className="space-y-3">
                    <div className="flex items-center justify-between border-b border-[#DDE3DA] pb-1.5">
                      <h3 className="font-display text-sm font-bold text-[#141E19] capitalize">
                        {dayTitle}
                      </h3>
                      <span className="font-mono text-xs font-semibold tabular-nums text-[#134E3A]">
                        {group.items.length} {t.catchLog.fishWord} · {group.totalKg.toFixed(2)} kg
                      </span>
                    </div>

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                      {group.items.map((item) => {
                        const media = localMediaMap[item.id];
                        const allPhotos = media?.photos?.length
                          ? media.photos
                          : item.photoDataUrl
                            ? [item.photoDataUrl]
                            : [];
                        const dateLabel = new Date(item.caughtAt).toLocaleDateString(locale, {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        });
                        const displaySpecies = translateSpecies(item.species, lang);

                        return (
                          <article
                            key={item.id}
                            className="flex flex-col overflow-hidden rounded-2xl border border-[#DDE3DA] bg-white"
                          >
                            {allPhotos.length > 0 ? (
                              <div className="space-y-1 bg-[#F7F8F5]">
                                <img
                                  src={allPhotos[0]}
                                  alt={`${displaySpecies} — ${item.weightKg} kg`}
                                  referrerPolicy="no-referrer"
                                  className="h-48 w-full object-cover"
                                />
                                {allPhotos.length > 1 && (
                                  <div className="grid grid-cols-4 gap-1 px-1 pb-1">
                                    {allPhotos.slice(1, 5).map((extraImg, idx) => (
                                      <img
                                        key={idx}
                                        src={extraImg}
                                        alt={`${displaySpecies} ${idx + 2}`}
                                        referrerPolicy="no-referrer"
                                        className="h-14 w-full rounded object-cover"
                                      />
                                    ))}
                                  </div>
                                )}
                              </div>
                            ) : (
                              <div className="flex h-32 items-center justify-center bg-[#EEF2EC] text-[#134E3A]">
                                <Fish className="h-10 w-10 opacity-45" aria-hidden="true" />
                              </div>
                            )}

                            {media?.videoDataUrl && (
                              <div className="border-t border-[#EEF2EC] bg-black">
                                <video src={media.videoDataUrl} controls className="max-h-44 w-full" />
                              </div>
                            )}

                            <div className="flex flex-1 flex-col justify-between p-4">
                              <div>
                                <div className="flex items-start justify-between gap-2">
                                  <div>
                                    <p className="font-mono text-xs text-[#5C6B63] tabular-nums">
                                      {dateLabel}
                                      {allPhotos.length > 1
                                        ? ` · ${allPhotos.length} ${t.catchLog.photosCount}`
                                        : ''}
                                      {item.sessionId ? ` · ${analytics.syncedSessionBadge}` : ''}
                                    </p>
                                    <h3 className="mt-0.5 font-display text-lg font-bold text-[#141E19]">
                                      {displaySpecies}
                                    </h3>
                                  </div>
                                  <span className="font-mono text-lg font-bold tabular-nums text-[#134E3A]">
                                    {item.weightKg.toFixed(2)} kg
                                  </span>
                                </div>

                                {(item.locationName || (item.lat !== undefined && item.lng !== undefined)) && (
                                  <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-[#36443D]">
                                    <MapPin className="h-3.5 w-3.5 text-[#134E3A] shrink-0" aria-hidden="true" />
                                    <span>
                                      {[
                                        item.locationName || null,
                                        item.lat !== undefined && item.lng !== undefined
                                          ? `${item.lat.toFixed(3)}, ${item.lng.toFixed(3)}`
                                          : null,
                                      ]
                                        .filter(Boolean)
                                        .join(' · ')}
                                    </span>
                                  </p>
                                )}

                                {(item.lengthCm ||
                                  item.baitUsed ||
                                  item.feedingUsed ||
                                  item.hookSize ||
                                  item.rigSystem ||
                                  item.gearUsed) && (
                                  <p className="mt-1.5 text-xs text-[#47554E] leading-relaxed">
                                    {[
                                      item.lengthCm ? `${item.lengthCm} cm` : null,
                                      item.baitUsed ? `${pd.baitOnHookLabel}: ${item.baitUsed}` : null,
                                      item.hookSize ? `${pd.hookLabel}: ${item.hookSize}` : null,
                                      item.rigSystem ? translateRigSystem(item.rigSystem, lang) : null,
                                      item.feedingUsed ? `${pd.feedingUsedLabel}: ${item.feedingUsed}` : null,
                                      item.gearUsed ? `${t.catchLog.gearPrefix}: ${item.gearUsed}` : null,
                                    ]
                                      .filter(Boolean)
                                      .join(' · ')}
                                  </p>
                                )}

                                {item.notes && (
                                  <p className="mt-2 text-xs leading-relaxed text-[#47554E]">{item.notes}</p>
                                )}

                                {(() => {
                                  const comp = checkCatchCompliance(
                                    item.species,
                                    item.lengthCm,
                                    new Date(item.caughtAt),
                                    lang,
                                    activeCountryCode
                                  );
                                  if (comp.warnings.length === 0) return null;
                                  return (
                                    <p className="mt-2 flex items-start gap-1.5 rounded-lg bg-[#FEF3C7] px-2.5 py-1.5 text-[11px] font-medium text-[#92400E]">
                                      <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                                      <span>{comp.warnings[0]}</span>
                                    </p>
                                  );
                                })()}
                              </div>

                                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#EEF2EC] pt-3">
                                  <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-[#5C6B63] min-w-0">
                                    {item.released ? (
                                      <span className="rounded bg-[#CCFBF1] px-1.5 py-0.5 font-bold text-[#0F766E]">
                                        {pd.releasedShort}
                                      </span>
                                    ) : (
                                      <span className="rounded bg-[#FEF3C7] px-1.5 py-0.5 font-bold text-[#92400E]">
                                        {pd.keptShort}
                                      </span>
                                    )}
                                    {item.hideExactGps && (
                                      <span className="inline-flex items-center gap-1 rounded bg-[#EEF2EC] px-1.5 py-0.5 font-semibold text-[#134E3A]">
                                        <Lock className="h-2.5 w-2.5" aria-hidden="true" />
                                        GPS sakriven
                                      </span>
                                    )}
                                    <span className="truncate">
                                      {[
                                        item.waterLevelCm !== undefined
                                          ? `${pd.waterLevelShort} ${item.waterLevelCm}cm${
                                              item.waterTrend ? ` (${pd.waterTrendLabels[item.waterTrend]})` : ''
                                            }`
                                          : null,
                                        item.pressureHpa ? `${item.pressureHpa} hPa` : null,
                                        item.tempC !== undefined ? `${item.tempC}°C` : null,
                                        item.moonPhaseName || null,
                                      ]
                                        .filter(Boolean)
                                        .join(' · ') ||
                                        item.weatherSummary ||
                                        t.catchLog.loggedInBook}
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-1 shrink-0">
                                    <button
                                      type="button"
                                      onClick={() => setShareCardCatch(item)}
                                      title={lang === 'sr' ? 'Kartica ulova (QR)' : 'Catch Card (QR)'}
                                      className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-[#D97706]/35 bg-[#FFFBEB] px-2 text-[11px] font-bold text-[#92400E] hover:bg-[#FEF3C7]"
                                    >
                                      <QrCode className="h-3 w-3" aria-hidden="true" />
                                      <span>{lang === 'sr' ? 'Kartica' : 'Card'}</span>
                                    </button>
                                    {onEditCatch && (
                                      <button
                                        type="button"
                                        onClick={() => onEditCatch(item)}
                                        title={pb.catchEditBtn}
                                        className="inline-flex min-h-[34px] min-w-[34px] items-center justify-center rounded-lg text-[#5C6B63] hover:bg-[#EEF2EC] hover:text-[#134E3A]"
                                      >
                                        <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                                      </button>
                                    )}
                                    {onShareCatchToForum && (
                                      <button
                                        type="button"
                                        disabled={sharingCatchId === item.id}
                                        onClick={() => handleShareCatchClick(item)}
                                        title={pb.catchShareToForum}
                                        className="inline-flex min-h-[34px] items-center gap-1 rounded-lg bg-[#EEF2EC] px-2 text-[11px] font-semibold text-[#134E3A] hover:bg-[#E1E9DF] disabled:opacity-50"
                                      >
                                        <Share2 className="h-3 w-3" aria-hidden="true" />
                                        Forum
                                      </button>
                                    )}
                                    <button
                                      type="button"
                                      onClick={() => onDeleteCatch(item.id)}
                                      aria-label={displaySpecies}
                                      className="inline-flex min-h-[34px] min-w-[34px] items-center justify-center rounded-lg text-[#5C6B63] transition-colors hover:bg-[#FEE2E2] hover:text-[#991B1B]"
                                    >
                                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                                    </button>
                                  </div>
                                </div>
                              </div>
                            </article>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {filteredCatches.map((item) => {
                const media = localMediaMap[item.id];
                const allPhotos = media?.photos?.length
                  ? media.photos
                  : item.photoDataUrl
                    ? [item.photoDataUrl]
                    : [];
                const dateLabel = new Date(item.caughtAt).toLocaleDateString(locale, {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                });
                const displaySpecies = translateSpecies(item.species, lang);

                return (
                  <article
                    key={item.id}
                    className="flex flex-col overflow-hidden rounded-2xl border border-[#DDE3DA] bg-white"
                  >
                    {allPhotos.length > 0 ? (
                      <div className="space-y-1 bg-[#F7F8F5]">
                        <img
                          src={allPhotos[0]}
                          alt={`${displaySpecies} — ${item.weightKg} kg`}
                          referrerPolicy="no-referrer"
                          className="h-48 w-full object-cover"
                        />
                        {allPhotos.length > 1 && (
                          <div className="grid grid-cols-4 gap-1 px-1 pb-1">
                            {allPhotos.slice(1, 5).map((extraImg, idx) => (
                              <img
                                key={idx}
                                src={extraImg}
                                alt={`${displaySpecies} ${idx + 2}`}
                                referrerPolicy="no-referrer"
                                className="h-14 w-full rounded object-cover"
                              />
                            ))}
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="flex h-32 items-center justify-center bg-[#EEF2EC] text-[#134E3A]">
                        <Fish className="h-10 w-10 opacity-45" aria-hidden="true" />
                      </div>
                    )}

                    {media?.videoDataUrl && (
                      <div className="border-t border-[#EEF2EC] bg-black">
                        <video src={media.videoDataUrl} controls className="max-h-44 w-full" />
                      </div>
                    )}

                    <div className="flex flex-1 flex-col justify-between p-4">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="font-mono text-xs text-[#5C6B63] tabular-nums">
                              {dateLabel}
                              {allPhotos.length > 1
                                ? ` · ${allPhotos.length} ${t.catchLog.photosCount}`
                                : ''}
                              {item.sessionId ? ` · ${analytics.syncedSessionBadge}` : ''}
                            </p>
                            <h3 className="mt-0.5 font-display text-lg font-bold text-[#141E19]">
                              {displaySpecies}
                            </h3>
                          </div>
                          <span className="font-mono text-lg font-bold tabular-nums text-[#134E3A]">
                            {item.weightKg.toFixed(2)} kg
                          </span>
                        </div>

                        {(item.locationName || (item.lat !== undefined && item.lng !== undefined)) && (
                          <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-[#36443D]">
                            <MapPin className="h-3.5 w-3.5 text-[#134E3A] shrink-0" aria-hidden="true" />
                            <span>
                              {[
                                item.locationName || null,
                                item.lat !== undefined && item.lng !== undefined
                                  ? `${item.lat.toFixed(3)}, ${item.lng.toFixed(3)}`
                                  : null,
                              ]
                                .filter(Boolean)
                                .join(' · ')}
                            </span>
                          </p>
                        )}

                        {(item.lengthCm ||
                          item.baitUsed ||
                          item.feedingUsed ||
                          item.hookSize ||
                          item.rigSystem ||
                          item.gearUsed) && (
                          <p className="mt-1.5 text-xs text-[#47554E] leading-relaxed">
                            {[
                              item.lengthCm ? `${item.lengthCm} cm` : null,
                              item.baitUsed ? `${pd.baitOnHookLabel}: ${item.baitUsed}` : null,
                              item.hookSize ? `${pd.hookLabel}: ${item.hookSize}` : null,
                              item.rigSystem ? translateRigSystem(item.rigSystem, lang) : null,
                              item.feedingUsed ? `${pd.feedingUsedLabel}: ${item.feedingUsed}` : null,
                              item.gearUsed ? `${t.catchLog.gearPrefix}: ${item.gearUsed}` : null,
                            ]
                              .filter(Boolean)
                              .join(' · ')}
                          </p>
                        )}

                        {item.notes && (
                          <p className="mt-2 text-xs leading-relaxed text-[#47554E]">{item.notes}</p>
                        )}

                        {(() => {
                          const comp = checkCatchCompliance(
                            item.species,
                            item.lengthCm,
                            new Date(item.caughtAt),
                            lang,
                            activeCountryCode
                          );
                          if (comp.warnings.length === 0) return null;
                          return (
                            <p className="mt-2 flex items-start gap-1.5 rounded-lg bg-[#FEF3C7] px-2.5 py-1.5 text-[11px] font-medium text-[#92400E]">
                              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                              <span>{comp.warnings[0]}</span>
                            </p>
                          );
                        })()}
                      </div>

                      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#EEF2EC] pt-3">
                        <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-[#5C6B63] min-w-0">
                          {item.released ? (
                            <span className="rounded bg-[#CCFBF1] px-1.5 py-0.5 font-bold text-[#0F766E]">
                              {pd.releasedShort}
                            </span>
                          ) : (
                            <span className="rounded bg-[#FEF3C7] px-1.5 py-0.5 font-bold text-[#92400E]">
                              {pd.keptShort}
                            </span>
                          )}
                          {item.hideExactGps && (
                            <span className="inline-flex items-center gap-1 rounded bg-[#EEF2EC] px-1.5 py-0.5 font-semibold text-[#134E3A]">
                              <Lock className="h-2.5 w-2.5" aria-hidden="true" />
                              GPS sakriven
                            </span>
                          )}
                          <span className="truncate">
                            {[
                              item.waterLevelCm !== undefined
                                ? `${pd.waterLevelShort} ${item.waterLevelCm}cm${
                                    item.waterTrend ? ` (${pd.waterTrendLabels[item.waterTrend]})` : ''
                                  }`
                                : null,
                              item.pressureHpa ? `${item.pressureHpa} hPa` : null,
                              item.tempC !== undefined ? `${item.tempC}°C` : null,
                              item.moonPhaseName || null,
                            ]
                              .filter(Boolean)
                              .join(' · ') ||
                              item.weatherSummary ||
                              t.catchLog.loggedInBook}
                          </span>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => setShareCardCatch(item)}
                            title={lang === 'sr' ? 'Kartica ulova (QR)' : 'Catch Card (QR)'}
                            className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-[#D97706]/35 bg-[#FFFBEB] px-2 text-[11px] font-bold text-[#92400E] hover:bg-[#FEF3C7]"
                          >
                            <QrCode className="h-3 w-3" aria-hidden="true" />
                            <span>{lang === 'sr' ? 'Kartica' : 'Card'}</span>
                          </button>
                          {onEditCatch && (
                            <button
                              type="button"
                              onClick={() => onEditCatch(item)}
                              title={pb.catchEditBtn}
                              className="inline-flex min-h-[34px] min-w-[34px] items-center justify-center rounded-lg text-[#5C6B63] hover:bg-[#EEF2EC] hover:text-[#134E3A]"
                            >
                              <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          )}
                          {onShareCatchToForum && (
                            <button
                              type="button"
                              disabled={sharingCatchId === item.id}
                              onClick={() => handleShareCatchClick(item)}
                              title={pb.catchShareToForum}
                              className="inline-flex min-h-[34px] items-center gap-1 rounded-lg bg-[#EEF2EC] px-2 text-[11px] font-semibold text-[#134E3A] hover:bg-[#E1E9DF] disabled:opacity-50"
                            >
                              <Share2 className="h-3 w-3" aria-hidden="true" />
                              Forum
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => onDeleteCatch(item.id)}
                            aria-label={displaySpecies}
                            className="inline-flex min-h-[34px] min-w-[34px] items-center justify-center rounded-lg text-[#5C6B63] transition-colors hover:bg-[#FEE2E2] hover:text-[#991B1B]"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* SUB-TAB 2A: DAY BEFORE FISHING — UNIFIED PRE-TRIP PACKING CHECKLIST */}
      {subTab === 'pakovanje' && (
        <PreTripChecklistWorkspace
          gearItems={gearItems}
          catches={catches}
          feedings={feedings}
          checklist={checklist}
          licenses={licenses}
          weather={weather}
          defaultRiverName={defaultRiverName}
        />
      )}

      {/* SUB-TAB 2: UNIFIED TACKLE SETUPS, INVENTORY & CHECKLIST WORKSPACE */}
      {subTab === 'oprema' && (
        <GearAndChecklistWorkspace
          gearItems={gearItems}
          defaultRiverName={defaultRiverName}
          checklist={checklist}
          onSaveGear={onSaveGear}
          onUpdateGear={onUpdateGear}
          onDeleteGear={onDeleteGear}
          onToggleChecklist={onToggleChecklist}
          onAddChecklistItem={onAddChecklistItem}
          onDeleteChecklistItem={onDeleteChecklistItem}
          onResetChecklist={onResetChecklist}
        />
      )}

      {/* SUB-TAB 3: UNIFIED TRIPS & PRO FEEDING WORKSPACE */}
      {subTab === 'izlazci' && (
        <TripsAndFeedingWorkspace
          sessions={sessions}
          catches={catches}
          feedings={feedings}
          spots={spots}
          gearItems={gearItems}
          defaultRiverName={defaultRiverName}
          defaultWeatherSummary={defaultWeatherSummary}
          onSaveSession={onSaveSession}
          onUpdateSession={onUpdateSession}
          onDeleteSession={onDeleteSession}
          onLogFeeding={onLogFeeding}
          onDeleteFeeding={onDeleteFeeding}
        />
      )}

      {/* SUB-TAB 4: ON-WATER TOOLS (Feeding Timer + Cast Timer + Calculators + Knots) */}
      {subTab === 'alati' && (
        <div className="space-y-6">
          <FeedingPanel
            mode="timer_only"
            activeRiver={defaultRiverName}
            spots={spots}
            feedings={feedings}
            onLogFeeding={onLogFeeding}
            onDeleteFeeding={onDeleteFeeding}
            hasPremiumAccess={hasPremiumAccess}
            onRequirePremium={onRequirePremium}
          />
          <CastTimerCard />
          <FishingCalculatorsPanel />
          <KnotsGuidePanel />
        </div>
      )}

      {/* SUB-TAB 5: EXPENSES & MONTHLY CHART */}
      {subTab === 'troskovi' && (
        isAdvancedDiaryLocked ? (
          <PremiumGateCard
            title="Evidencija troškova i mesečni grafikoni su Premijum modul"
            description="Prati troškove opreme, dozvola i izlazaka po mesecima uz aktivni pristupni kod."
            isSignedIn={isSignedIn}
            onOpenCodeModal={onOpenCodeModal || onSignIn}
          />
        ) : (
          <ExpensesPanel
            expenses={expenses}
            onAddExpense={onAddExpense}
            onDeleteExpense={onDeleteExpense}
          />
        )
      )}

      {/* SUB-TAB 6: COMPETITION PREP NOTEBOOK (Sector & Round) */}
      {subTab === 'takmicenja_beleske' && (
        <CompetitionPrepNotebook activeRiver={defaultRiverName} />
      )}

      {/* VIRAL CATCH SHARE CARD MODAL (EuroFishHub Logo + QR) */}
      <CatchShareCardModal
        catchEntry={shareCardCatch}
        onClose={() => setShareCardCatch(null)}
        publicAppUrl={publicAppUrl}
      />
    </div>
  );
};
