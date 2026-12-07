import React, { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import {
  AlertTriangle,
  Anchor,
  Check,
  Compass,
  Edit3,
  ExternalLink,
  Fish,
  Layers,
  MapPin,
  Maximize2,
  Minimize2,
  Navigation,
  Phone,
  Plus,
  Radio,
  Ruler,
  Search,
  Share2,
  ShieldAlert,
  Star,
  Store,
  Trash2,
  Trophy,
  Upload,
  Utensils,
  Video,
  X,
} from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import { getPhaseBText } from '../i18n/phaseBTranslations';
import { translateSpotCategory } from '../i18n/translations';
import {
  EuropeanLocationResult,
  searchEuropeanLocations,
} from '../services/europeanRiversService';
import {
  ApprovedUserOrgOption,
  CatchEntry,
  CommercialWater,
  FeedingLog,
  FishingCompetition,
  FishingSpot,
  LangRecord,
  MapBoatRamp,
  PoachingIncidentType,
  PoachingReport,
  PrivateCamera,
  PublicPoachingPin,
  RestrictedZone,
  RestrictedZoneKind,
  RiverStation,
  SonarTerrain,
  SponsorBanner,
  SpotCategory,
  TackleShop,
  WaterCamera,
} from '../types/fishing';
import { isBannerExpired } from '../utils/bannerAnalytics';
import {
  buildSampleSonarCsv,
  buildShopNavigationUrl,
  getSpotLinkedHistory,
  haversineDistanceKm,
  parseSonarData,
} from '../utils/geoAndSonar';
import { CamerasPanel } from './CamerasPanel';
import { LiveCameraViewerModal, ViewableCamera } from './LiveCameraViewerModal';
import { PoachingReportPanel } from './PoachingReportPanel';
import { PremiumGateCard } from './PremiumGateCard';

export type MapsLowerTab = 'spots' | 'cameras' | 'ramps' | 'zones' | 'poaching' | 'sonar';
type BaseMapLayer = 'standard' | 'satellite' | 'topo';
type RampSurface = MapBoatRamp['surfaceType'];

interface MapsViewProps {
  spots: FishingSpot[];
  activeStation: RiverStation;
  sharedIncomingSpot: Omit<FishingSpot, 'id'> | null;
  onClearSharedIncoming: () => void;
  onSaveSpot: (spot: Omit<FishingSpot, 'id'>) => Promise<void>;
  onUpdateSpot?: (id: string, patch: Partial<Omit<FishingSpot, 'id'>>) => Promise<void>;
  onDeleteSpot: (id: string) => void;
  catches: CatchEntry[];
  feedings: FeedingLog[];
  onLogFeeding: (entry: Omit<FeedingLog, 'id'>) => Promise<void>;
  customShops: TackleShop[];
  nearestShopResult: { shop: TackleShop; distanceKm: number } | null;
  nearestShopsResult?: Array<{ shop: TackleShop; distanceKm: number }> | null;
  onComputeNearestAt: (lat: number, lng: number) => void;
  focusedShopId?: string | null;
  competitions?: FishingCompetition[];
  focusedCompetitionId?: string | null;
  commercialWaters?: CommercialWater[];
  sponsorBanners?: SponsorBanner[];
  mapRamps?: MapBoatRamp[];
  canManageRamps?: boolean;
  onAddBoatRamp?: (
    ramp: Omit<MapBoatRamp, 'id' | 'authorId' | 'authorName' | 'createdAtIso' | 'isActive'>
  ) => Promise<void>;
  onDeleteBoatRamp?: (id: string) => Promise<void>;
  sonarTerrain: SonarTerrain | null;
  onSetSonarTerrain: (terrain: SonarTerrain | null) => void;
  restrictedZones?: RestrictedZone[];
  canManageRestrictedZones?: boolean;
  onSaveRestrictedZone?: (
    zone: Omit<RestrictedZone, 'id' | 'authorId' | 'authorName' | 'isActive' | 'isBuiltin'>
  ) => Promise<void>;
  onDeleteRestrictedZone?: (id: string) => Promise<void>;
  poachingMapPins?: PublicPoachingPin[];
  poachingReports?: PoachingReport[];
  canReviewPoaching?: boolean;
  isSignedIn?: boolean;
  currentUserId?: string;
  onSignIn?: () => void;
  onSubmitPoachingReport?: (payload: {
    incidentType: PoachingIncidentType;
    river: string;
    sector?: string;
    lat?: number;
    lng?: number;
    description: string;
    photoDataUrl?: string;
    isAnonymous: boolean;
  }) => Promise<void>;
  onMarkPoachingReviewed?: (id: string) => Promise<void>;
  onDeletePoachingReport?: (id: string) => Promise<void>;
  privateCameras?: PrivateCamera[];
  waterCameras?: WaterCamera[];
  isAdmin?: boolean;
  onSavePrivateCamera?: (
    cam: Omit<PrivateCamera, 'id' | 'ownerId' | 'createdAtIso'>
  ) => Promise<void>;
  onDeletePrivateCamera?: (id: string) => Promise<void>;
  onSubmitWaterCamera?: (
    cam: Omit<
      WaterCamera,
      'id' | 'ownerId' | 'authorName' | 'approvalStatus' | 'isPublic' | 'createdAtIso'
    >
  ) => Promise<void>;
  onDeleteWaterCamera?: (id: string) => Promise<void>;
  approvedUserOrgs?: ApprovedUserOrgOption[];
  lockedModules?: {
    privateCameras?: boolean;
    sonar?: boolean;
    privateSpots?: boolean;
  };
  onOpenCodeModal?: () => void;
  initialLowerTab?: MapsLowerTab;
  hasPremiumAccess?: boolean;
  onRequirePremium?: (reason: string) => void;
}

const ZONE_COPY: LangRecord<
  {
    toggle: string;
    addTitle: string;
    nameLabel: string;
    kindLabel: string;
    radiusLabel: string;
    periodLabel: string;
    notesLabel: string;
    saveBtn: string;
    emptyZones: string;
    kinds: Record<RestrictedZoneKind, string>;
  }
> = {
  sr: {
    toggle: 'Zabrane / Zimovnici',
    addTitle: 'Označi zonu zabrane / zimovnik (Ribočuvari)',
    nameLabel: 'Naziv zone *',
    kindLabel: 'Tip zone',
    radiusLabel: 'Poluprečnik (m)',
    periodLabel: 'Period važenja',
    notesLabel: 'Napomena',
    saveBtn: 'Objavi zonu na mapi',
    emptyZones: 'Trenutno nema aktivnih zona zabrane ili zimovnika u bazi.',
    kinds: {
      zimovnik: 'Zimovnik',
      mrestiliste: 'Mrestilište / plodište',
      trajna_zabrana: 'Trajna zabrana',
      privremena_zabrana: 'Privremena zabrana',
    },
  },
  en: {
    toggle: 'No-Fishing / Sanctuaries',
    addTitle: 'Mark Restricted Zone / Sanctuary (Wardens)',
    nameLabel: 'Zone Name *',
    kindLabel: 'Zone Type',
    radiusLabel: 'Radius (m)',
    periodLabel: 'Active Period',
    notesLabel: 'Notes',
    saveBtn: 'Publish Zone on Map',
    emptyZones: 'No active restricted zones or winter sanctuaries currently listed.',
    kinds: {
      zimovnik: 'Winter Sanctuary',
      mrestiliste: 'Spawning Ground',
      trajna_zabrana: 'Permanent Ban',
      privremena_zabrana: 'Temporary Ban',
    },
  },
  de: {
    toggle: 'Sperrzonen / Schongebiete',
    addTitle: 'Sperrzone markieren (Fischereiaufsicht)',
    nameLabel: 'Zonenname *',
    kindLabel: 'Zonentyp',
    radiusLabel: 'Radius (m)',
    periodLabel: 'Gültigkeitszeitraum',
    notesLabel: 'Hinweis',
    saveBtn: 'Zone auf Karte speichern',
    emptyZones: 'Derzeit sind keine aktiven Sperrzonen hinterlegt.',
    kinds: {
      zimovnik: 'Winterlager',
      mrestiliste: 'Laichgebiet',
      trajna_zabrana: 'Dauerverbot',
      privremena_zabrana: 'Temporäres Verbot',
    },
  },
  sk: {
    toggle: 'Zákazy / Zimovištia',
    addTitle: 'Označiť zakázanú zónu (Rybárska stráž)',
    nameLabel: 'Názov zóny *',
    kindLabel: 'Typ zóny',
    radiusLabel: 'Polomer (m)',
    periodLabel: 'Obdobie platnosti',
    notesLabel: 'Poznámka',
    saveBtn: 'Pridať zónu na mapu',
    emptyZones: 'Momentálne nie sú evidované žiadne aktívne zakázané zóny.',
    kinds: {
      zimovnik: 'Zimovište',
      mrestiliste: 'Neresisko',
      trajna_zabrana: 'Trvalý zákaz',
      privremena_zabrana: 'Dočasný zákaz',
    },
  },
  hu: {
    toggle: 'Tilalmi / Kíméleti zónák',
    addTitle: 'Tilalmi zóna jelölése (Halőrök)',
    nameLabel: 'Zóna neve *',
    kindLabel: 'Zóna típusa',
    radiusLabel: 'Sugár (m)',
    periodLabel: 'Érvényesség',
    notesLabel: 'Megjegyzés',
    saveBtn: 'Zóna közzététele',
    emptyZones: 'Jelenleg nincs aktív tilalmi zóna rögzítve.',
    kinds: {
      zimovnik: 'Telelőhely',
      mrestiliste: 'Ívóhely',
      trajna_zabrana: 'Állandó tilalom',
      privremena_zabrana: 'Ideiglenes tilalom',
    },
  },
  fr: {
    toggle: 'Zones interdites / Réserves',
    addTitle: 'Marquer une réserve (Gardes-pêche)',
    nameLabel: 'Nom de la zone *',
    kindLabel: 'Type',
    radiusLabel: 'Rayon (m)',
    periodLabel: 'Période active',
    notesLabel: 'Notes',
    saveBtn: 'Publier la zone',
    emptyZones: 'Aucune zone interdite active enregistrée.',
    kinds: {
      zimovnik: 'Réserve hivernale',
      mrestiliste: 'Frayère',
      trajna_zabrana: 'Interdiction permanente',
      privremena_zabrana: 'Interdiction temporaire',
    },
  },
  es: {
    toggle: 'Zonas prohibidas / Vedados',
    addTitle: 'Marcar zona vedada (Guardas)',
    nameLabel: 'Nombre de zona *',
    kindLabel: 'Tipo',
    radiusLabel: 'Radio (m)',
    periodLabel: 'Periodo activo',
    notesLabel: 'Notas',
    saveBtn: 'Publicar zona',
    emptyZones: 'No hay zonas vedadas activas registradas.',
    kinds: {
      zimovnik: 'Refugio invernal',
      mrestiliste: 'Freza',
      trajna_zabrana: 'Veda permanente',
      privremena_zabrana: 'Veda temporal',
    },
  },
  it: {
    toggle: 'Zone vietate / Riserve',
    addTitle: 'Segna zona di divieto (Guardapesca)',
    nameLabel: 'Nome zona *',
    kindLabel: 'Tipo',
    radiusLabel: 'Raggio (m)',
    periodLabel: 'Periodo attivo',
    notesLabel: 'Note',
    saveBtn: 'Pubblica zona',
    emptyZones: 'Nessuna zona vietata attiva registrata.',
    kinds: {
      zimovnik: 'Rifugio invernale',
      mrestiliste: 'Area di frega',
      trajna_zabrana: 'Divieto permanente',
      privremena_zabrana: 'Divieto temporaneo',
    },
  },
  other: {
    toggle: 'No-Fishing / Sanctuaries',
    addTitle: 'Mark Restricted Zone / Sanctuary (Wardens)',
    nameLabel: 'Zone Name *',
    kindLabel: 'Zone Type',
    radiusLabel: 'Radius (m)',
    periodLabel: 'Active Period',
    notesLabel: 'Notes',
    saveBtn: 'Publish Zone on Map',
    emptyZones: 'No active restricted zones currently listed.',
    kinds: {
      zimovnik: 'Winter Sanctuary',
      mrestiliste: 'Spawning Ground',
      trajna_zabrana: 'Permanent Ban',
      privremena_zabrana: 'Temporary Ban',
    },
  },
};

const POACHING_PIN_LABELS: LangRecord<Record<PoachingIncidentType, string>> = {
  sr: {
    krivolov: 'Prijavljen krivolov',
    nezakonite_mreze: 'Nezakonite mreže / struja',
    zagadjenje: 'Zagađenje vode / pomor',
    drugo: 'Incident na vodi',
  },
  en: {
    krivolov: 'Reported poaching',
    nezakonite_mreze: 'Illegal nets / electrofishing',
    zagadjenje: 'Water pollution / fish kill',
    drugo: 'Water incident',
  },
  de: {
    krivolov: 'Gemeldete Wilderei',
    nezakonite_mreze: 'Illegale Netze / Strom',
    zagadjenje: 'Gewässerverschmutzung',
    drugo: 'Vorfall am Wasser',
  },
  sk: {
    krivolov: 'Nahlásené pytliactvo',
    nezakonite_mreze: 'Nelegálne siete / elektrina',
    zagadjenje: 'Znečistenie vody',
    drugo: 'Incident pri vode',
  },
  hu: {
    krivolov: 'Jelentett orvhorgászat',
    nezakonite_mreze: 'Illegális hálók',
    zagadjenje: 'Vízszennyezés',
    drugo: 'Vízi esemény',
  },
  fr: {
    krivolov: 'Braconnage signalé',
    nezakonite_mreze: 'Filets illégaux',
    zagadjenje: 'Pollution de l’eau',
    drugo: 'Incident sur l’eau',
  },
  es: {
    krivolov: 'Furtivismo reportado',
    nezakonite_mreze: 'Redes ilegales',
    zagadjenje: 'Contaminación del agua',
    drugo: 'Incidente en el agua',
  },
  it: {
    krivolov: 'Bracconaggio segnalato',
    nezakonite_mreze: 'Reti illegali',
    zagadjenje: 'Inquinamento idrico',
    drugo: 'Incidente in acqua',
  },
  other: {
    krivolov: 'Reported poaching',
    nezakonite_mreze: 'Illegal nets / electrofishing',
    zagadjenje: 'Water pollution / fish kill',
    drugo: 'Water incident',
  },
};

const SPOT_CATEGORIES: SpotCategory[] = [
  'Šaransko mesto',
  'Smuđ / Som',
  'Štuka / Trska',
  'Brzak / Klen',
  'Pristup čamcem',
  'Opasnost / Panj',
];

const TILE_CONFIG: Record<BaseMapLayer, { url: string; attribution: string; maxZoom: number }> = {
  standard: {
    url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; OpenStreetMap contributors',
    maxZoom: 19,
  },
  satellite: {
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    attribution: '&copy; Esri World Imagery',
    maxZoom: 18,
  },
  topo: {
    url: 'https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png',
    attribution: '&copy; OpenTopoMap (CC-BY-SA)',
    maxZoom: 17,
  },
};

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function buildGoogleMapsNavUrl(lat: number, lng: number): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
    `${lat.toFixed(6)},${lng.toFixed(6)}`
  )}&travelmode=driving`;
}

function makeCirclePinIcon(bg: string, labelText = ''): L.DivIcon {
  return L.divIcon({
    className: 'custom-fishing-pin',
    html: `<div style="width:20px;height:20px;border-radius:9999px;background:${bg};border:2.5px solid #ffffff;box-shadow:0 2px 6px rgba(0,0,0,0.38);display:flex;align-items:center;justify-content:center;color:#fff;font-size:10px;font-weight:800;line-height:1;">${labelText}</div>`,
    iconSize: [20, 20],
    iconAnchor: [10, 10],
    popupAnchor: [0, -10],
  });
}

function depthToColor(depthM: number): string {
  if (depthM < 2) return '#F59E0B';
  if (depthM <= 5) return '#0284C7';
  return '#1E3A8A';
}

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

export const MapsView: React.FC<MapsViewProps> = ({
  spots,
  activeStation,
  sharedIncomingSpot,
  onClearSharedIncoming,
  onSaveSpot,
  onUpdateSpot,
  onDeleteSpot,
  catches,
  feedings,
  onLogFeeding,
  customShops,
  nearestShopResult,
  nearestShopsResult,
  onComputeNearestAt,
  focusedShopId,
  competitions = [],
  focusedCompetitionId,
  commercialWaters = [],
  sponsorBanners = [],
  mapRamps = [],
  canManageRamps = false,
  onAddBoatRamp,
  onDeleteBoatRamp,
  sonarTerrain,
  onSetSonarTerrain,
  restrictedZones = [],
  canManageRestrictedZones = false,
  onSaveRestrictedZone,
  onDeleteRestrictedZone,
  poachingMapPins = [],
  poachingReports = [],
  canReviewPoaching = false,
  isSignedIn = false,
  currentUserId,
  onSignIn = () => {},
  onSubmitPoachingReport,
  onMarkPoachingReviewed,
  onDeletePoachingReport,
  privateCameras = [],
  waterCameras = [],
  isAdmin = false,
  onSavePrivateCamera,
  onDeletePrivateCamera,
  onSubmitWaterCamera,
  onDeleteWaterCamera,
  approvedUserOrgs = [],
  lockedModules,
  onOpenCodeModal,
  initialLowerTab,
  hasPremiumAccess = true,
  onRequirePremium,
}) => {
  const { t, c, lang, locale } = useI18n();
  const pb = getPhaseBText(lang);
  const zCopy = ZONE_COPY[lang] || ZONE_COPY.en;
  const poachingLabels = POACHING_PIN_LABELS[lang] || POACHING_PIN_LABELS.en;

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const sonarLayerRef = useRef<L.LayerGroup | null>(null);
  const rulerLayerRef = useRef<L.LayerGroup | null>(null);
  const selectedMarkerRef = useRef<L.CircleMarker | null>(null);
  const sonarFileInputRef = useRef<HTMLInputElement | null>(null);

  const [selectedLat, setSelectedLat] = useState<number>(activeStation.lat);
  const [selectedLng, setSelectedLng] = useState<number>(activeStation.lng);

  // Map view & tools
  const [baseLayer, setBaseLayer] = useState<BaseMapLayer>('standard');
  const [mapExpanded, setMapExpanded] = useState(false);
  const [rulerActive, setRulerActive] = useState(false);
  const [rulerPoints, setRulerPoints] = useState<Array<[number, number]>>([]);
  const rulerActiveRef = useRef(false);
  useEffect(() => {
    rulerActiveRef.current = rulerActive;
  }, [rulerActive]);

  // European place search
  const [searchQuery, setSearchQuery] = useState('');
  const [searchingPlace, setSearchingPlace] = useState(false);
  const [searchResults, setSearchResults] = useState<EuropeanLocationResult[]>([]);

  // Layer visibility toggles
  const [showSpots, setShowSpots] = useState(true);
  const [showRamps, setShowRamps] = useState(true);
  const [showShops, setShowShops] = useState(true);
  const [showCompetitions, setShowCompetitions] = useState(true);
  const [showCommercial, setShowCommercial] = useState(true);
  const [showSponsors, setShowSponsors] = useState(true);
  const [showRestrictedZones, setShowRestrictedZones] = useState(true);
  const [showPoachingPins, setShowPoachingPins] = useState(true);
  const [showCameras, setShowCameras] = useState(true);
  const [activeCameraViewer, setActiveCameraViewer] = useState<ViewableCamera | null>(null);

  // Lower panel active tab
  const [lowerTab, setLowerTab] = useState<MapsLowerTab>(initialLowerTab || 'spots');
  useEffect(() => {
    if (initialLowerTab) {
      setLowerTab(initialLowerTab);
    }
  }, [initialLowerTab]);

  // Spot create / edit state
  const [editingSpotId, setEditingSpotId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [river, setRiver] = useState(activeStation.river);
  const [depthM, setDepthM] = useState('');
  const [category, setCategory] = useState<SpotCategory>('Šaransko mesto');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  // Boat ramp form state (authorized users only)
  const [rampName, setRampName] = useState('');
  const [rampRiver, setRampRiver] = useState(activeStation.river);
  const [rampSurface, setRampSurface] = useState<RampSurface>('beton');
  const [rampNotes, setRampNotes] = useState('');
  const [savingRamp, setSavingRamp] = useState(false);

  // Restricted zone form state (wardens/admins only)
  const [zoneName, setZoneName] = useState('');
  const [zoneRiver, setZoneRiver] = useState(activeStation.river);
  const [zoneKind, setZoneKind] = useState<RestrictedZoneKind>('zimovnik');
  const [zoneRadiusM, setZoneRadiusM] = useState('500');
  const [zonePeriod, setZonePeriod] = useState('');
  const [zoneNotes, setZoneNotes] = useState('');
  const [savingZone, setSavingZone] = useState(false);

  // Quick feeding per spot
  const [feedingSpotId, setFeedingSpotId] = useState<string | null>(null);
  const [quickBaitMix, setQuickBaitMix] = useState('');
  const [quickAmount, setQuickAmount] = useState('');
  const [savingQuickFeed, setSavingQuickFeed] = useState(false);

  // Sonar paste & Web Serial
  const [sonarPasteText, setSonarPasteText] = useState('');
  const [serialListening, setSerialListening] = useState(false);

  const activeRestrictedZones = useMemo(
    () => restrictedZones.filter((z) => z.isActive !== false && !z.isBuiltin),
    [restrictedZones]
  );

  const activeBoatRamps = useMemo(
    () =>
      mapRamps.filter(
        (r) =>
          r.isActive !== false &&
          Number.isFinite(r.lat) &&
          Number.isFinite(r.lng) &&
          (r.lat !== 0 || r.lng !== 0)
      ),
    [mapRamps]
  );

  const activePoachingPins = useMemo(() => {
    const now = Date.now();
    return poachingMapPins.filter((p) => {
      if (!Number.isFinite(p.lat) || !Number.isFinite(p.lng)) return false;
      if (p.lat === 0 && p.lng === 0) return false;
      const ts = p.createdAtIso ? Date.parse(p.createdAtIso) : NaN;
      if (Number.isFinite(ts) && now - ts > SEVEN_DAYS_MS) return false;
      return true;
    });
  }, [poachingMapPins]);

  const mapEligibleCustomShops = useMemo(
    () =>
      customShops.filter(
        (s) =>
          s.showOnMap !== false &&
          Number.isFinite(s.lat) &&
          Number.isFinite(s.lng) &&
          (s.lat !== 0 || s.lng !== 0)
      ),
    [customShops]
  );

  const mapEligibleCompetitions = useMemo(
    () =>
      competitions.filter(
        (comp) =>
          comp.approvalStatus === 'approved' &&
          typeof comp.lat === 'number' &&
          typeof comp.lng === 'number' &&
          Number.isFinite(comp.lat) &&
          Number.isFinite(comp.lng) &&
          (comp.lat !== 0 || comp.lng !== 0)
      ),
    [competitions]
  );

  const mapEligibleCommercialWaters = useMemo(
    () =>
      commercialWaters.filter(
        (w) =>
          w.isActive !== false &&
          w.showOnMap !== false &&
          typeof w.lat === 'number' &&
          typeof w.lng === 'number' &&
          Number.isFinite(w.lat) &&
          Number.isFinite(w.lng) &&
          (w.lat !== 0 || w.lng !== 0)
      ),
    [commercialWaters]
  );

  const mapEligibleSponsors = useMemo(
    () =>
      sponsorBanners.filter(
        (sp) =>
          sp.isActive !== false &&
          !isBannerExpired(sp.expiresAtIso, sp.expiresAtMs) &&
          sp.showOnMap === true &&
          typeof sp.lat === 'number' &&
          typeof sp.lng === 'number' &&
          Number.isFinite(sp.lat) &&
          Number.isFinite(sp.lng) &&
          (sp.lat !== 0 || sp.lng !== 0)
      ),
    [sponsorBanners]
  );

  const mapEligiblePublicCameras = useMemo(
    () =>
      waterCameras.filter(
        (cam) =>
          cam.approvalStatus === 'approved' &&
          cam.isPublic !== false &&
          cam.showOnMap !== false &&
          typeof cam.lat === 'number' &&
          typeof cam.lng === 'number' &&
          Number.isFinite(cam.lat) &&
          Number.isFinite(cam.lng) &&
          (cam.lat !== 0 || cam.lng !== 0)
      ),
    [waterCameras]
  );

  const mapEligiblePrivateCameras = useMemo(
    () =>
      privateCameras.filter(
        (cam) =>
          cam.showOnPrivateMap === true &&
          typeof cam.lat === 'number' &&
          typeof cam.lng === 'number' &&
          Number.isFinite(cam.lat) &&
          Number.isFinite(cam.lng) &&
          (cam.lat !== 0 || cam.lng !== 0)
      ),
    [privateCameras]
  );

  const totalMapCamerasCount = mapEligiblePublicCameras.length + mapEligiblePrivateCameras.length;
  const totalCamerasTabCount = useMemo(
    () =>
      privateCameras.length +
      waterCameras.filter(
        (cam) =>
          cam.approvalStatus === 'approved' ||
          isAdmin ||
          (currentUserId && cam.ownerId === currentUserId)
      ).length,
    [privateCameras, waterCameras, isAdmin, currentUserId]
  );

  // Automatic Red/Yellow proximity alarm against active restricted zones
  const zoneProximityAlert = useMemo(() => {
    if (activeRestrictedZones.length === 0) return null;
    let closestInside: { zone: RestrictedZone; distM: number } | null = null;
    let closestNear: { zone: RestrictedZone; distM: number; marginM: number } | null = null;

    for (const zone of activeRestrictedZones) {
      const distM = Math.round(
        haversineDistanceKm(selectedLat, selectedLng, zone.lat, zone.lng) * 1000
      );
      if (distM <= zone.radiusM) {
        if (!closestInside || distM < closestInside.distM) {
          closestInside = { zone, distM };
        }
      } else if (distM <= zone.radiusM + 150) {
        const marginM = distM - zone.radiusM;
        if (!closestNear || marginM < closestNear.marginM) {
          closestNear = { zone, distM, marginM };
        }
      }
    }

    if (closestInside) {
      return { severity: 'inside' as const, zone: closestInside.zone, distM: closestInside.distM };
    }
    if (closestNear) {
      return {
        severity: 'near' as const,
        zone: closestNear.zone,
        distM: closestNear.distM,
        marginM: closestNear.marginM,
      };
    }
    return null;
  }, [activeRestrictedZones, selectedLat, selectedLng]);

  // Distance ruler total in meters
  const rulerTotalMeters = useMemo(() => {
    if (rulerPoints.length < 2) return 0;
    let sumKm = 0;
    for (let i = 1; i < rulerPoints.length; i++) {
      sumKm += haversineDistanceKm(
        rulerPoints[i - 1][0],
        rulerPoints[i - 1][1],
        rulerPoints[i][0],
        rulerPoints[i][1]
      );
    }
    return Math.round(sumKm * 1000);
  }, [rulerPoints]);

  // Initialize Leaflet map once
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [activeStation.lat, activeStation.lng],
      zoom: 12,
      zoomControl: true,
    });

    const initialTile = TILE_CONFIG.standard;
    tileLayerRef.current = L.tileLayer(initialTile.url, {
      attribution: initialTile.attribution,
      maxZoom: initialTile.maxZoom,
    }).addTo(map);

    markersLayerRef.current = L.layerGroup().addTo(map);
    sonarLayerRef.current = L.layerGroup().addTo(map);
    rulerLayerRef.current = L.layerGroup().addTo(map);

    selectedMarkerRef.current = L.circleMarker([activeStation.lat, activeStation.lng], {
      radius: 9,
      color: '#134E3A',
      weight: 3,
      fillColor: '#F59E0B',
      fillOpacity: 0.9,
    }).addTo(map);

    map.on('click', (e: L.LeafletMouseEvent) => {
      const lat = Number(e.latlng.lat.toFixed(5));
      const lng = Number(e.latlng.lng.toFixed(5));
      if (rulerActiveRef.current) {
        setRulerPoints((prev) => [...prev, [lat, lng]]);
        return;
      }
      setSelectedLat(lat);
      setSelectedLng(lng);
      onComputeNearestAt(lat, lng);
    });

    mapInstanceRef.current = map;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
      tileLayerRef.current = null;
      markersLayerRef.current = null;
      sonarLayerRef.current = null;
      rulerLayerRef.current = null;
      selectedMarkerRef.current = null;
    };
  }, []);

  // Switch tile layer when user clicks Standard / Satellite / Topo
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;
    if (tileLayerRef.current) {
      map.removeLayer(tileLayerRef.current);
    }
    const cfg = TILE_CONFIG[baseLayer];
    tileLayerRef.current = L.tileLayer(cfg.url, {
      attribution: cfg.attribution,
      maxZoom: cfg.maxZoom,
    }).addTo(map);
  }, [baseLayer]);

  // Recompute Leaflet size when expand/collapse changes
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;
    const timer = window.setTimeout(() => {
      map.invalidateSize();
    }, 120);
    return () => window.clearTimeout(timer);
  }, [mapExpanded]);

  // Sync map view when active river station changes
  useEffect(() => {
    setRiver(activeStation.river);
    setRampRiver(activeStation.river);
    setZoneRiver(activeStation.river);
    setSelectedLat(activeStation.lat);
    setSelectedLng(activeStation.lng);
    mapInstanceRef.current?.setView([activeStation.lat, activeStation.lng], 12);
    onComputeNearestAt(activeStation.lat, activeStation.lng);
  }, [activeStation.id]);

  // Focus specific shop if navigated from Shop directory
  useEffect(() => {
    if (!focusedShopId) return;
    const found = mapEligibleCustomShops.find((s) => s.id === focusedShopId);
    if (!found) return;
    setShowShops(true);
    setSelectedLat(found.lat);
    setSelectedLng(found.lng);
    mapInstanceRef.current?.setView([found.lat, found.lng], 15);
    onComputeNearestAt(found.lat, found.lng);
  }, [focusedShopId, mapEligibleCustomShops]);

  // Focus specific competition if navigated from Competitions view
  useEffect(() => {
    if (!focusedCompetitionId) return;
    const found = mapEligibleCompetitions.find((comp) => comp.id === focusedCompetitionId);
    if (!found || found.lat === undefined || found.lng === undefined) return;
    setShowCompetitions(true);
    setSelectedLat(found.lat);
    setSelectedLng(found.lng);
    mapInstanceRef.current?.setView([found.lat, found.lng], 14);
  }, [focusedCompetitionId, mapEligibleCompetitions]);

  // Handle shared incoming spot URL
  useEffect(() => {
    if (!sharedIncomingSpot) return;
    setEditingSpotId(null);
    setName(sharedIncomingSpot.name);
    setRiver(sharedIncomingSpot.river || activeStation.river);
    setDepthM(sharedIncomingSpot.depthM ? String(sharedIncomingSpot.depthM) : '');
    setCategory(sharedIncomingSpot.category);
    setNotes(sharedIncomingSpot.notes || '');
    setSelectedLat(sharedIncomingSpot.lat);
    setSelectedLng(sharedIncomingSpot.lng);
    mapInstanceRef.current?.setView([sharedIncomingSpot.lat, sharedIncomingSpot.lng], 14);
  }, [sharedIncomingSpot]);

  // Update selected marker position
  useEffect(() => {
    selectedMarkerRef.current?.setLatLng([selectedLat, selectedLng]);
  }, [selectedLat, selectedLng]);

  // Draw distance ruler polyline
  useEffect(() => {
    const layer = rulerLayerRef.current;
    if (!layer) return;
    layer.clearLayers();
    if (rulerPoints.length === 0) return;

    for (let i = 0; i < rulerPoints.length; i++) {
      L.circleMarker(rulerPoints[i], {
        radius: 6,
        color: '#0F172A',
        weight: 2,
        fillColor: '#F59E0B',
        fillOpacity: 1,
      }).addTo(layer);
    }

    if (rulerPoints.length >= 2) {
      L.polyline(rulerPoints, {
        color: '#F59E0B',
        weight: 3.5,
        dashArray: '8 6',
      }).addTo(layer);
    }
  }, [rulerPoints]);

  // Render all real Firestore markers & private spots
  useEffect(() => {
    const layer = markersLayerRef.current;
    if (!layer) return;
    layer.clearLayers();

    const navLabel = escapeHtml(pb.mapNavigateGmaps);

    // 1. User's private saved fishing spots
    if (showSpots) {
      for (const spot of spots) {
        const linked = getSpotLinkedHistory(spot, feedings, catches);
        const feedSummary = linked.lastFeeding
          ? `<br/><span style="color:#134E3A;font-weight:600;">${escapeHtml(c.feeding.spotLastFed)}:</span> ${escapeHtml(linked.lastFeeding.baitMix)}`
          : '';
        const catchSummary =
          linked.catches.length > 0
            ? `<br/><span style="color:#B45309;font-weight:600;">${escapeHtml(c.feeding.spotCatchCount)}:</span> ${linked.catches.length} (max ${linked.biggestCatchKg.toFixed(1)} kg)`
            : '';

        L.marker([spot.lat, spot.lng], { icon: makeCirclePinIcon('#134E3A') })
          .bindPopup(
            `<div style="min-width:175px;font-family:inherit;">
              <strong>${escapeHtml(spot.name)}</strong><br/>
              <span style="color:#134E3A;font-size:12px;">${escapeHtml(translateSpotCategory(spot.category, lang))}</span>
              ${spot.depthM ? `<br/><span style="font-size:12px;">${escapeHtml(t.maps.depthLabel)}: ${spot.depthM} m</span>` : ''}
              ${spot.notes ? `<br/><span style="font-size:12px;color:#47554E;">${escapeHtml(spot.notes)}</span>` : ''}
              <span style="font-size:11px;">${feedSummary}${catchSummary}</span>
              <br/><a href="${buildGoogleMapsNavUrl(spot.lat, spot.lng)}" target="_blank" rel="noopener noreferrer" style="display:inline-block;margin-top:6px;font-size:12px;font-weight:700;color:#134E3A;text-decoration:underline;">${navLabel} ↗</a>
            </div>`
          )
          .addTo(layer);
      }
    }

    // 2. Real Firestore boat ramps
    if (showRamps) {
      const surfaceMap: Record<RampSurface, string> = {
        beton: pb.mapRampConcrete,
        sljunak: pb.mapRampGravel,
        zemlja: pb.mapRampDirt,
        ponton: pb.mapRampPontoon,
      };
      for (const ramp of activeBoatRamps) {
        const surfaceText = ramp.surfaceType ? surfaceMap[ramp.surfaceType] || ramp.surfaceType : '';
        L.marker([ramp.lat, ramp.lng], { icon: makeCirclePinIcon('#0284C7', '⚓') })
          .bindPopup(
            `<div style="min-width:175px;font-family:inherit;">
              <strong style="color:#0284C7;">${escapeHtml(pb.mapBoatRamps)}</strong><br/>
              <strong>${escapeHtml(ramp.name)}</strong><br/>
              <span style="font-size:12px;color:#47554E;">${escapeHtml(ramp.river)}${surfaceText ? ` · ${escapeHtml(surfaceText)}` : ''}</span>
              ${ramp.notes ? `<br/><span style="font-size:12px;color:#36443D;">${escapeHtml(ramp.notes)}</span>` : ''}
              <br/><a href="${buildGoogleMapsNavUrl(ramp.lat, ramp.lng)}" target="_blank" rel="noopener noreferrer" style="display:inline-block;margin-top:6px;font-size:12px;font-weight:700;color:#0284C7;text-decoration:underline;">${navLabel} ↗</a>
            </div>`
          )
          .addTo(layer);
      }
    }

    // 3. Approved Firestore tackle shops
    if (showShops) {
      for (const shop of mapEligibleCustomShops) {
        const navUrl = buildShopNavigationUrl(shop);
        L.marker([shop.lat, shop.lng], { icon: makeCirclePinIcon('#7C3AED', 'S') })
          .bindPopup(
            `<div style="min-width:185px;font-family:inherit;">
              <strong>${escapeHtml(shop.name)}</strong><br/>
              <span style="color:#7C3AED;font-size:12px;">${escapeHtml(t.maps.poiKindLabels.prodavnica)} · ${escapeHtml(shop.city || shop.river)}</span>
              ${shop.address ? `<br/><span style="font-size:12px;color:#47554E;">${escapeHtml(shop.address)}</span>` : ''}
              ${shop.dailyOffer ? `<br/><span style="font-size:12px;color:#B45309;font-weight:600;">${escapeHtml(shop.dailyOffer)}</span>` : ''}
              ${shop.phone ? `<br/><a href="tel:${escapeHtml(shop.phone)}" style="font-size:12px;color:#134E3A;font-weight:600;">Tel: ${escapeHtml(shop.phone)}</a>` : ''}
              <br/><a href="${escapeHtml(navUrl)}" target="_blank" rel="noopener noreferrer" style="display:inline-block;margin-top:6px;font-size:12px;font-weight:700;color:#7C3AED;text-decoration:underline;">${navLabel} ↗</a>
            </div>`
          )
          .addTo(layer);
      }
    }

    // 4. Approved fishing competitions
    if (showCompetitions) {
      for (const comp of mapEligibleCompetitions) {
        if (comp.lat === undefined || comp.lng === undefined) continue;
        L.marker([comp.lat, comp.lng], { icon: makeCirclePinIcon('#B45309', '🏆') })
          .bindPopup(
            `<div style="min-width:190px;font-family:inherit;">
              <strong style="color:#B45309;">${escapeHtml(pb.mapCompetitionPin)}</strong><br/>
              <strong>${escapeHtml(comp.title)}</strong><br/>
              <span style="font-size:12px;color:#47554E;">${escapeHtml(comp.waterName)}${comp.city ? ` · ${escapeHtml(comp.city)}` : ''}</span><br/>
              <span style="font-size:12px;font-weight:600;color:#141E19;">${escapeHtml(comp.eventDate)}${comp.gatheringTime ? ` · Skup ${escapeHtml(comp.gatheringTime)}` : ''}${comp.startTime ? ` · Start ${escapeHtml(comp.startTime)}` : ''}</span>
              ${comp.entryFee ? `<br/><span style="font-size:12px;color:#134E3A;">${escapeHtml(String(comp.entryFee))} ${escapeHtml(comp.currency || '')}</span>` : ''}
              <br/><a href="${buildGoogleMapsNavUrl(comp.lat, comp.lng)}" target="_blank" rel="noopener noreferrer" style="display:inline-block;margin-top:6px;font-size:12px;font-weight:700;color:#B45309;text-decoration:underline;">${navLabel} ↗</a>
            </div>`
          )
          .addTo(layer);
      }
    }

    // 5. Active commercial waters with GPS
    if (showCommercial) {
      for (const cw of mapEligibleCommercialWaters) {
        if (cw.lat === undefined || cw.lng === undefined) continue;
        L.marker([cw.lat, cw.lng], { icon: makeCirclePinIcon('#0D9488', '🐟') })
          .bindPopup(
            `<div style="min-width:185px;font-family:inherit;">
              <strong style="color:#0D9488;">${escapeHtml(pb.mapCommercialPin)}</strong><br/>
              <strong>${escapeHtml(cw.name)}</strong><br/>
              <span style="font-size:12px;color:#47554E;">${escapeHtml(cw.city || cw.countryName || '')}</span>
              ${cw.dailyTicketPrice ? `<br/><span style="font-size:12px;color:#134E3A;font-weight:600;">${escapeHtml(`${cw.dailyTicketPrice} ${cw.currency}`)}</span>` : ''}
              ${cw.phone ? `<br/><a href="tel:${escapeHtml(cw.phone)}" style="font-size:12px;color:#134E3A;">Tel: ${escapeHtml(cw.phone)}</a>` : ''}
              <br/><a href="${buildGoogleMapsNavUrl(cw.lat, cw.lng)}" target="_blank" rel="noopener noreferrer" style="display:inline-block;margin-top:6px;font-size:12px;font-weight:700;color:#0D9488;text-decoration:underline;">${navLabel} ↗</a>
            </div>`
          )
          .addTo(layer);
      }
    }

    // 6. General Sponsors with map coordinates enabled
    if (showSponsors) {
      for (const sp of mapEligibleSponsors) {
        if (sp.lat === undefined || sp.lng === undefined) continue;
        L.marker([sp.lat, sp.lng], { icon: makeCirclePinIcon('#D97706', '★') })
          .bindPopup(
            `<div style="min-width:190px;font-family:inherit;">
              <strong style="color:#B45309;">★ ${escapeHtml(pb.mapSponsorPin)}</strong><br/>
              <strong>${escapeHtml(sp.brandName)}</strong>
              ${sp.city || sp.address ? `<br/><span style="font-size:12px;color:#47554E;">${escapeHtml([sp.city, sp.address].filter(Boolean).join(' · '))}</span>` : ''}
              ${sp.shortDescription ? `<br/><span style="font-size:12px;color:#36443D;">${escapeHtml(sp.shortDescription)}</span>` : ''}
              ${sp.targetUrl ? `<br/><a href="${escapeHtml(sp.targetUrl)}" target="_blank" rel="noopener noreferrer" style="font-size:12px;font-weight:700;color:#134E3A;text-decoration:underline;">Web ↗</a>` : ''}
              <br/><a href="${buildGoogleMapsNavUrl(sp.lat, sp.lng)}" target="_blank" rel="noopener noreferrer" style="display:inline-block;margin-top:4px;font-size:12px;font-weight:700;color:#B45309;text-decoration:underline;">${navLabel} ↗</a>
            </div>`
          )
          .addTo(layer);
      }
    }

    // 7. Restricted zones / Zimovnici (red dashed circles)
    if (showRestrictedZones) {
      for (const rz of activeRestrictedZones) {
        const kindLabel = zCopy.kinds[rz.zoneKind] || rz.zoneKind;
        L.circle([rz.lat, rz.lng], {
          radius: Math.max(50, rz.radiusM || 500),
          color: '#DC2626',
          weight: 2.5,
          dashArray: '6 4',
          fillColor: '#EF4444',
          fillOpacity: 0.2,
        })
          .bindPopup(
            `<div style="min-width:185px;font-family:inherit;">
              <strong style="color:#991B1B;">${escapeHtml(rz.name)}</strong><br/>
              <span style="color:#DC2626;font-size:12px;font-weight:700;">${escapeHtml(kindLabel)} · ${escapeHtml(rz.river)}</span>
              ${rz.activePeriod ? `<br/><span style="font-size:12px;">${escapeHtml(rz.activePeriod)}</span>` : ''}
              ${rz.notes ? `<br/><span style="font-size:12px;color:#47554E;">${escapeHtml(rz.notes)}</span>` : ''}
            </div>`
          )
          .addTo(layer);
      }
    }

    // 8. Public strictly-anonymous poaching alert pins (≤7 days, ZERO reporter PII)
    if (showPoachingPins) {
      for (const pin of activePoachingPins) {
        const label = poachingLabels[pin.incidentType] || pin.incidentType;
        const dateStr = pin.createdAtIso
          ? new Date(pin.createdAtIso).toLocaleDateString(locale, {
              day: 'numeric',
              month: 'short',
            })
          : '';
        L.marker([pin.lat, pin.lng], { icon: makeCirclePinIcon('#DC2626', '!') })
          .bindPopup(
            `<div style="min-width:175px;font-family:inherit;">
              <strong style="color:#DC2626;">! ${escapeHtml(label)}</strong><br/>
              <span style="font-size:12px;font-weight:600;color:#141E19;">${escapeHtml(pin.river)}</span>
              ${pin.summary ? `<br/><span style="font-size:11px;color:#36443D;">${escapeHtml(pin.summary)}</span>` : ''}
              ${dateStr ? `<br/><span style="font-size:11px;color:#5C6B63;">${escapeHtml(dateStr)}</span>` : ''}
            </div>`
          )
          .addTo(layer);
      }
    }

    // 9. Approved public revir/water live cameras + user's private surveillance cameras
    if (showCameras) {
      const openCamBtnLabel = lang === 'sr' ? 'Otvori kameru uživo' : 'Open Live Camera';
      for (const cam of mapEligiblePublicCameras) {
        if (cam.lat === undefined || cam.lng === undefined) continue;
        const marker = L.marker([cam.lat, cam.lng], {
          icon: makeCirclePinIcon('#0284C7', '📹'),
        });
        marker
          .bindPopup(
            `<div style="min-width:190px;font-family:inherit;">
              <strong style="color:#0284C7;">📹 ${lang === 'sr' ? 'Kamera uživo' : 'Live Camera'}</strong><br/>
              <strong>${escapeHtml(cam.waterName)}</strong><br/>
              <span style="font-size:12px;color:#47554E;">${escapeHtml(cam.cameraLabel)}${cam.city ? ` · ${escapeHtml(cam.city)}` : ''}</span>
              ${cam.notes ? `<br/><span style="font-size:11px;color:#36443D;">${escapeHtml(cam.notes)}</span>` : ''}
              <div style="margin-top:8px;display:flex;gap:8px;align-items:center;">
                <button type="button" class="efh-open-cam-btn" style="background:#0284C7;color:#fff;border:none;border-radius:8px;padding:5px 10px;font-size:11px;font-weight:700;cursor:pointer;">${escapeHtml(openCamBtnLabel)}</button>
                <a href="${buildGoogleMapsNavUrl(cam.lat, cam.lng)}" target="_blank" rel="noopener noreferrer" style="font-size:11px;font-weight:700;color:#0284C7;text-decoration:underline;">${navLabel} ↗</a>
              </div>
            </div>`
          )
          .on('popupopen', (ev) => {
            const el = ev.popup.getElement()?.querySelector('.efh-open-cam-btn');
            if (el) {
              el.addEventListener(
                'click',
                () => setActiveCameraViewer({ kind: 'public', camera: cam }),
                { once: true }
              );
            }
          })
          .addTo(layer);
      }

      for (const cam of mapEligiblePrivateCameras) {
        if (cam.lat === undefined || cam.lng === undefined) continue;
        const marker = L.marker([cam.lat, cam.lng], {
          icon: makeCirclePinIcon('#0F172A', '🔒'),
        });
        marker
          .bindPopup(
            `<div style="min-width:190px;font-family:inherit;">
              <strong style="color:#0F172A;">🔒 ${lang === 'sr' ? 'Moja privatna kamera' : 'My Private Camera'}</strong><br/>
              <strong>${escapeHtml(cam.name)}</strong>
              ${cam.locationLabel ? `<br/><span style="font-size:12px;color:#47554E;">${escapeHtml(cam.locationLabel)}</span>` : ''}
              ${cam.notes ? `<br/><span style="font-size:11px;color:#36443D;">${escapeHtml(cam.notes)}</span>` : ''}
              <div style="margin-top:8px;display:flex;gap:8px;align-items:center;">
                <button type="button" class="efh-open-cam-btn" style="background:#0F172A;color:#fff;border:none;border-radius:8px;padding:5px 10px;font-size:11px;font-weight:700;cursor:pointer;">${escapeHtml(openCamBtnLabel)}</button>
                <a href="${buildGoogleMapsNavUrl(cam.lat, cam.lng)}" target="_blank" rel="noopener noreferrer" style="font-size:11px;font-weight:700;color:#134E3A;text-decoration:underline;">${navLabel} ↗</a>
              </div>
            </div>`
          )
          .on('popupopen', (ev) => {
            const el = ev.popup.getElement()?.querySelector('.efh-open-cam-btn');
            if (el) {
              el.addEventListener(
                'click',
                () => setActiveCameraViewer({ kind: 'private', camera: cam }),
                { once: true }
              );
            }
          })
          .addTo(layer);
      }
    }
  }, [
    spots,
    activeBoatRamps,
    mapEligibleCustomShops,
    mapEligibleCompetitions,
    mapEligibleCommercialWaters,
    mapEligibleSponsors,
    activeRestrictedZones,
    activePoachingPins,
    mapEligiblePublicCameras,
    mapEligiblePrivateCameras,
    showSpots,
    showRamps,
    showShops,
    showCompetitions,
    showCommercial,
    showSponsors,
    showRestrictedZones,
    showPoachingPins,
    showCameras,
    feedings,
    catches,
    lang,
    locale,
    pb,
    t,
    c,
    zCopy,
    poachingLabels,
  ]);

  // Render Sonar bathymetry points
  useEffect(() => {
    const sLayer = sonarLayerRef.current;
    if (!sLayer) return;
    sLayer.clearLayers();
    if (!sonarTerrain || sonarTerrain.points.length === 0) return;

    const bounds: L.LatLngExpression[] = [];
    for (const pt of sonarTerrain.points) {
      bounds.push([pt.lat, pt.lng]);
      L.circleMarker([pt.lat, pt.lng], {
        radius: 5,
        color: '#ffffff',
        weight: 1,
        fillColor: depthToColor(pt.depthM),
        fillOpacity: 0.85,
      })
        .bindPopup(
          `<div style="font-family:inherit;font-size:12px;">
            <strong>${escapeHtml(t.maps.depthLabel)}: ${pt.depthM.toFixed(2)} m</strong>
            ${pt.waterTempC !== undefined ? `<br/>Water: ${pt.waterTempC.toFixed(1)}°C` : ''}
            ${pt.bottomHardness ? `<br/>Bottom: ${escapeHtml(pt.bottomHardness)}` : ''}
          </div>`
        )
        .addTo(sLayer);
    }

    if (bounds.length > 0 && mapInstanceRef.current) {
      mapInstanceRef.current.fitBounds(L.latLngBounds(bounds), { padding: [36, 36], maxZoom: 16 });
    }
  }, [sonarTerrain, t]);

  const handleLocateMe = () => {
    if (!navigator.geolocation) {
      setStatusMsg(t.fieldTools.gpsUnavailable);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(5));
        const lng = Number(pos.coords.longitude.toFixed(5));
        setSelectedLat(lat);
        setSelectedLng(lng);
        mapInstanceRef.current?.setView([lat, lng], 15);
        onComputeNearestAt(lat, lng);
        setStatusMsg(t.maps.myGps);
      },
      () => {
        setStatusMsg(t.conditions.gpsDenied);
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const handlePlaceSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim().length < 2) return;
    setSearchingPlace(true);
    try {
      const res = await searchEuropeanLocations(searchQuery, lang);
      setSearchResults(res);
      if (res.length > 0) {
        const first = res[0];
        setSelectedLat(first.lat);
        setSelectedLng(first.lng);
        mapInstanceRef.current?.setView([first.lat, first.lng], 12);
        onComputeNearestAt(first.lat, first.lng);
      }
    } catch {
      setSearchResults([]);
    } finally {
      setSearchingPlace(false);
    }
  };

  const handleSelectSearchResult = (item: EuropeanLocationResult) => {
    setSelectedLat(item.lat);
    setSelectedLng(item.lng);
    mapInstanceRef.current?.setView([item.lat, item.lng], 13);
    onComputeNearestAt(item.lat, item.lng);
    setSearchResults([]);
    setSearchQuery(item.name);
  };

  const resetSpotForm = () => {
    setEditingSpotId(null);
    setName('');
    setDepthM('');
    setNotes('');
    setCategory('Šaransko mesto');
    setRiver(activeStation.river);
  };

  const startEditSpot = (spot: FishingSpot) => {
    setEditingSpotId(spot.id);
    setName(spot.name);
    setRiver(spot.river || activeStation.river);
    setDepthM(spot.depthM ? String(spot.depthM) : '');
    setCategory(spot.category);
    setNotes(spot.notes || '');
    setSelectedLat(spot.lat);
    setSelectedLng(spot.lng);
    mapInstanceRef.current?.setView([spot.lat, spot.lng], 15);
  };

  const handleSubmitSpot = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    try {
      const payload: Omit<FishingSpot, 'id'> = {
        name: name.trim(),
        river: river.trim() || activeStation.river,
        lat: selectedLat,
        lng: selectedLng,
        depthM: depthM ? Number(depthM) : undefined,
        category,
        notes: notes.trim(),
      };
      if (editingSpotId && onUpdateSpot) {
        await onUpdateSpot(editingSpotId, payload);
        setStatusMsg(`${pb.mapEditSpot}: ${payload.name}`);
      } else {
        await onSaveSpot(payload);
        setStatusMsg(`${t.maps.saveSpot}: ${payload.name}`);
      }
      resetSpotForm();
      onClearSharedIncoming();
    } finally {
      setSaving(false);
    }
  };

  const handleShareSpot = async (spot: FishingSpot) => {
    const spotRiver = spot.river || activeStation.river;
    const shareUrl = `${window.location.origin}${window.location.pathname}?spotLat=${spot.lat.toFixed(
      5
    )}&spotLng=${spot.lng.toFixed(5)}&spotName=${encodeURIComponent(spot.name)}&spotRiver=${encodeURIComponent(
      spotRiver
    )}`;
    const shareText = `${spot.name} (${spotRiver}) — ${spot.lat.toFixed(5)}, ${spot.lng.toFixed(5)}`;

    if (navigator.share) {
      try {
        await navigator.share({ title: spot.name, text: shareText, url: shareUrl });
        return;
      } catch {
        // fallback to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      setStatusMsg(`${t.maps.mySpots}: "${spot.name}"`);
    } catch {
      setStatusMsg(shareUrl);
    }
  };

  const handleQuickFeedSpotSubmit = async (spot: FishingSpot) => {
    if (!quickBaitMix.trim()) return;
    setSavingQuickFeed(true);
    try {
      await onLogFeeding({
        spotId: spot.id,
        spotName: spot.name,
        river: spot.river || activeStation.river,
        baitMix: quickBaitMix.trim(),
        amountNote: quickAmount.trim() || undefined,
        intervalMinutes: 45,
        fedAt: new Date().toISOString(),
      });
      setQuickBaitMix('');
      setQuickAmount('');
      setFeedingSpotId(null);
      setStatusMsg(`${c.feeding.sectionTitle}: ${spot.name}`);
    } finally {
      setSavingQuickFeed(false);
    }
  };

  const handleParseSonarRaw = (raw: string, fileName: string) => {
    const parsed = parseSonarData(raw, fileName, activeStation.river);
    if (!parsed) {
      setStatusMsg(c.sonar.parseError);
      return;
    }
    onSetSonarTerrain(parsed);
    setStatusMsg(`${c.sonar.title}: ${parsed.points.length} pts`);
  };

  const handleSonarFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    handleParseSonarRaw(text, file.name);
    e.target.value = '';
  };

  const handleLoadSampleSonar = () => {
    const csv = buildSampleSonarCsv(selectedLat, selectedLng);
    handleParseSonarRaw(csv, `${activeStation.river}_sonar.csv`);
  };

  const handleConnectSerialSonar = async () => {
    const nav = navigator as Navigator & {
      serial?: {
        requestPort: () => Promise<{
          open: (opts: { baudRate: number }) => Promise<void>;
          readable?: ReadableStream<Uint8Array>;
          close: () => Promise<void>;
        }>;
      };
    };
    if (!nav.serial) {
      setStatusMsg(c.sonar.serialUnsupported);
      return;
    }
    setSerialListening(true);
    try {
      const port = await nav.serial.requestPort();
      await port.open({ baudRate: 4800 });
      const reader = port.readable?.getReader();
      if (!reader) return;
      const decoder = new TextDecoder();
      let buffer = '';
      const start = Date.now();
      while (Date.now() - start < 4000) {
        const { value, done } = await reader.read();
        if (done) break;
        if (value) buffer += decoder.decode(value, { stream: true });
      }
      reader.releaseLock();
      await port.close();
      handleParseSonarRaw(buffer, 'NMEA_Live_Sonar.nmea');
    } catch {
      setStatusMsg(c.sonar.parseError);
    } finally {
      setSerialListening(false);
    }
  };

  const handleSaveHotspotAsSpot = async (hs: { lat: number; lng: number; depthM: number; label: string }) => {
    await onSaveSpot({
      name: `${activeStation.river} ${hs.label}`,
      river: activeStation.river,
      lat: hs.lat,
      lng: hs.lng,
      depthM: hs.depthM,
      category: 'Smuđ / Som',
      notes: `Sonar hotspot (${hs.depthM.toFixed(1)} m)`,
    });
    setStatusMsg(`${c.sonar.title}: ${hs.label}`);
  };

  const handleSaveBoatRampSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!onAddBoatRamp || !rampName.trim()) return;
    setSavingRamp(true);
    try {
      await onAddBoatRamp({
        name: rampName.trim().slice(0, 100),
        river: (rampRiver.trim() || activeStation.river).slice(0, 80),
        lat: selectedLat,
        lng: selectedLng,
        surfaceType: rampSurface,
        notes: rampNotes.trim().slice(0, 240) || undefined,
      });
      setRampName('');
      setRampNotes('');
      setStatusMsg(`${pb.mapBoatRamps}: ${rampName.trim()}`);
    } finally {
      setSavingRamp(false);
    }
  };

  const surfaceLabels: Record<RampSurface, string> = {
    beton: pb.mapRampConcrete,
    sljunak: pb.mapRampGravel,
    zemlja: pb.mapRampDirt,
    ponton: pb.mapRampPontoon,
  };

  const displayedNearestShops = nearestShopsResult?.length
    ? nearestShopsResult
    : nearestShopResult
      ? [nearestShopResult]
      : [];

  return (
    <div className="space-y-5">
      {/* Header & Top Action Bar */}
      <section className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#141E19]">{t.maps.title}</h1>
          <p className="text-sm text-[#47554E]">{t.maps.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleLocateMe}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#134E3A] px-3.5 text-xs font-semibold text-white transition-colors hover:bg-[#0F3F2F]"
          >
            <Navigation className="h-4 w-4" aria-hidden="true" />
            {t.maps.myGps}
          </button>

          <button
            type="button"
            onClick={() => {
              setRulerActive((prev) => !prev);
            }}
            className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border px-3.5 text-xs font-semibold transition-colors ${
              rulerActive
                ? 'border-[#D97706] bg-[#FEF3C7] text-[#92400E]'
                : 'border-[#DDE3DA] bg-white text-[#141E19] hover:bg-[#EEF2EC]'
            }`}
          >
            <Ruler className="h-4 w-4" aria-hidden="true" />
            {rulerActive ? pb.mapRulerStop : pb.mapRulerStart}
          </button>

          <button
            type="button"
            onClick={() => setMapExpanded((v) => !v)}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#DDE3DA] bg-white px-3.5 text-xs font-semibold text-[#141E19] hover:bg-[#EEF2EC]"
          >
            {mapExpanded ? (
              <>
                <Minimize2 className="h-4 w-4" aria-hidden="true" />
                {pb.mapCollapse}
              </>
            ) : (
              <>
                <Maximize2 className="h-4 w-4" aria-hidden="true" />
                {pb.mapExpand}
              </>
            )}
          </button>
        </div>
      </section>

      {/* Automatic Red / Yellow Proximity Alarm for Restricted Zones & Zimovnici */}
      {zoneProximityAlert && (
        <div
          role="alert"
          className={`flex flex-col gap-2 rounded-2xl border-2 p-4 sm:flex-row sm:items-center sm:justify-between ${
            zoneProximityAlert.severity === 'inside'
              ? 'border-[#DC2626] bg-[#FEF2F2] text-[#7F1D1D]'
              : 'border-[#D97706] bg-[#FFFBEB] text-[#78350F]'
          }`}
        >
          <div className="flex items-start gap-3">
            <ShieldAlert
              className={`mt-0.5 h-6 w-6 shrink-0 ${
                zoneProximityAlert.severity === 'inside' ? 'text-[#DC2626]' : 'text-[#D97706]'
              }`}
              aria-hidden="true"
            />
            <div>
              <p className="text-sm font-bold">
                {zoneProximityAlert.severity === 'inside'
                  ? pb.mapZoneInsideAlarm
                  : pb.mapZoneNearWarn}
              </p>
              <p className="mt-0.5 text-xs font-medium">
                {zoneProximityAlert.zone.name} ({zCopy.kinds[zoneProximityAlert.zone.zoneKind]} ·{' '}
                {zoneProximityAlert.zone.river})
                {zoneProximityAlert.zone.activePeriod
                  ? ` · ${zoneProximityAlert.zone.activePeriod}`
                  : ''}{' '}
                — {zoneProximityAlert.distM} m
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setLowerTab('zones')}
            className="min-h-[36px] shrink-0 rounded-xl bg-white/90 px-3 text-xs font-bold text-[#991B1B] border border-[#FCA5A5] hover:bg-white"
          >
            {zCopy.toggle}
          </button>
        </div>
      )}

      {/* Search + Base Layer Switcher Bar */}
      <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
        <form onSubmit={handlePlaceSearch} className="relative flex flex-1 gap-2">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5C6B63]"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={pb.mapSearchPlaceholder}
              className="min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-white pl-9 pr-3 text-sm text-[#141E19] focus:border-[#134E3A] focus:outline-none"
            />
            {searchResults.length > 0 && (
              <div className="absolute left-0 right-0 top-full z-[600] mt-1 max-h-56 overflow-y-auto rounded-xl border border-[#DDE3DA] bg-white shadow-lg">
                {searchResults.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectSearchResult(item)}
                    className="flex w-full items-center justify-between px-3.5 py-2.5 text-left text-xs hover:bg-[#EEF2EC]"
                  >
                    <span className="font-semibold text-[#141E19]">
                      {item.name}
                      {item.admin1 ? `, ${item.admin1}` : ''}
                    </span>
                    <span className="font-mono text-[11px] text-[#5C6B63]">{item.countryName}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
          <button
            type="submit"
            disabled={searchingPlace}
            className="min-h-[42px] shrink-0 rounded-xl bg-[#134E3A] px-4 text-xs font-semibold text-white hover:bg-[#0F3F2F] disabled:opacity-60"
          >
            {pb.mapSearchBtn}
          </button>
        </form>

        {/* Base Map Layer Selector */}
        <div className="inline-flex items-center gap-1 rounded-xl border border-[#DDE3DA] bg-white p-1 self-start">
          <Layers className="ml-2 mr-1 h-3.5 w-3.5 text-[#5C6B63]" aria-hidden="true" />
          {(
            [
              { id: 'standard', label: pb.mapLayerStandard },
              { id: 'satellite', label: pb.mapLayerSatellite },
              { id: 'topo', label: pb.mapLayerTopo },
            ] as Array<{ id: BaseMapLayer; label: string }>
          ).map((layer) => (
            <button
              key={layer.id}
              type="button"
              onClick={() => setBaseLayer(layer.id)}
              className={`min-h-[34px] rounded-lg px-3 text-xs font-semibold transition-colors ${
                baseLayer === layer.id
                  ? 'bg-[#134E3A] text-white'
                  : 'text-[#47554E] hover:bg-[#EEF2EC]'
              }`}
            >
              {layer.label}
            </button>
          ))}
        </div>
      </div>

      {/* Distance Ruler Live Readout Bar */}
      {(rulerActive || rulerPoints.length > 0) && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#F59E0B]/50 bg-[#FFFBEB] px-4 py-2.5 text-xs">
          <div className="flex items-center gap-2 font-semibold text-[#92400E]">
            <Ruler className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              {pb.mapRulerDistance}:{' '}
              <strong className="font-mono tabular-nums text-[#78350F]">
                {rulerTotalMeters >= 1000
                  ? `${(rulerTotalMeters / 1000).toFixed(2)} km`
                  : `${rulerTotalMeters} m`}
              </strong>{' '}
              ({rulerPoints.length} pts)
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setRulerPoints([])}
              className="rounded-lg border border-[#F59E0B]/50 bg-white px-2.5 py-1 text-xs font-semibold text-[#92400E] hover:bg-[#FEF3C7]"
            >
              {pb.mapRulerClear}
            </button>
            {rulerActive && (
              <button
                type="button"
                onClick={() => setRulerActive(false)}
                className="rounded-lg bg-[#D97706] px-2.5 py-1 text-xs font-semibold text-white"
              >
                {pb.mapRulerStop}
              </button>
            )}
          </div>
        </div>
      )}

      {/* Map Pin Filter Toggles — Real Firestore Data Only */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setShowSpots((v) => !v)}
          className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors ${
            showSpots
              ? 'border-[#134E3A] bg-[#134E3A] text-white'
              : 'border-[#DDE3DA] bg-white text-[#47554E]'
          }`}
        >
          <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
          {t.maps.mySpots} ({spots.length})
        </button>

        <button
          type="button"
          onClick={() => setShowRamps((v) => !v)}
          className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors ${
            showRamps
              ? 'border-[#0284C7] bg-[#0284C7] text-white'
              : 'border-[#DDE3DA] bg-white text-[#47554E]'
          }`}
        >
          <Anchor className="h-3.5 w-3.5" aria-hidden="true" />
          {pb.mapBoatRamps} ({activeBoatRamps.length})
        </button>

        <button
          type="button"
          onClick={() => setShowShops((v) => !v)}
          className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors ${
            showShops
              ? 'border-[#7C3AED] bg-[#7C3AED] text-white'
              : 'border-[#DDE3DA] bg-white text-[#47554E]'
          }`}
        >
          <Store className="h-3.5 w-3.5" aria-hidden="true" />
          {t.maps.baitShops} ({mapEligibleCustomShops.length})
        </button>

        <button
          type="button"
          onClick={() => setShowCompetitions((v) => !v)}
          className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors ${
            showCompetitions
              ? 'border-[#B45309] bg-[#B45309] text-white'
              : 'border-[#DDE3DA] bg-white text-[#47554E]'
          }`}
        >
          <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
          {pb.mapCompetitionPin} ({mapEligibleCompetitions.length})
        </button>

        <button
          type="button"
          onClick={() => setShowCommercial((v) => !v)}
          className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors ${
            showCommercial
              ? 'border-[#0D9488] bg-[#0D9488] text-white'
              : 'border-[#DDE3DA] bg-white text-[#47554E]'
          }`}
        >
          <Fish className="h-3.5 w-3.5" aria-hidden="true" />
          {pb.mapCommercialPin} ({mapEligibleCommercialWaters.length})
        </button>

        {mapEligibleSponsors.length > 0 && (
          <button
            type="button"
            onClick={() => setShowSponsors((v) => !v)}
            className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors ${
              showSponsors
                ? 'border-[#D97706] bg-[#FEF3C7] text-[#92400E]'
                : 'border-[#DDE3DA] bg-white text-[#47554E]'
            }`}
          >
            <Star className="h-3.5 w-3.5" aria-hidden="true" />
            {pb.mapSponsorPin} ({mapEligibleSponsors.length})
          </button>
        )}

        <button
          type="button"
          onClick={() => setShowRestrictedZones((v) => !v)}
          className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors ${
            showRestrictedZones
              ? 'border-[#B91C1C] bg-[#FEF2F2] text-[#991B1B]'
              : 'border-[#DDE3DA] bg-white text-[#47554E]'
          }`}
        >
          <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
          {zCopy.toggle} ({activeRestrictedZones.length})
        </button>

        <button
          type="button"
          onClick={() => setShowPoachingPins((v) => !v)}
          className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors ${
            showPoachingPins
              ? 'border-[#DC2626] bg-[#DC2626] text-white'
              : 'border-[#DDE3DA] bg-white text-[#47554E]'
          }`}
        >
          <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
          {pb.mapPoachingTab} ({activePoachingPins.length})
        </button>

        <button
          type="button"
          onClick={() => setShowCameras((v) => !v)}
          className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors ${
            showCameras
              ? 'border-[#0284C7] bg-[#0284C7] text-white'
              : 'border-[#DDE3DA] bg-white text-[#47554E]'
          }`}
        >
          <Video className="h-3.5 w-3.5" aria-hidden="true" />
          {lang === 'sr' ? 'Kamere' : 'Cameras'} ({totalMapCamerasCount})
        </button>
      </div>

      {sharedIncomingSpot && (
        <div className="flex flex-col gap-2 rounded-2xl border border-[#134E3A]/30 bg-[#EEF2EC] p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm font-medium text-[#141E19]">
            {t.maps.incomingSpotPrefix} <strong>{sharedIncomingSpot.name}</strong> (
            {sharedIncomingSpot.lat}, {sharedIncomingSpot.lng}). {t.maps.incomingSpotSuffix}
          </p>
          <button
            type="button"
            onClick={onClearSharedIncoming}
            className="text-xs font-semibold text-[#5C6B63] underline self-start sm:self-auto"
          >
            {t.maps.dismiss}
          </button>
        </div>
      )}

      {statusMsg && (
        <div className="flex items-center justify-between gap-2 rounded-xl border border-[#DDE3DA] bg-white px-4 py-2.5 text-xs font-medium text-[#141E19]">
          <div className="flex items-center gap-2">
            <Check className="h-4 w-4 text-[#134E3A] shrink-0" aria-hidden="true" />
            <span>{statusMsg}</span>
          </div>
          <button
            type="button"
            onClick={() => setStatusMsg(null)}
            className="text-[#5C6B63] hover:text-[#141E19]"
            aria-label="Close"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Main Map + Spot Form Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className={mapExpanded ? 'lg:col-span-12 space-y-5' : 'lg:col-span-7 space-y-5'}>
          <div className="overflow-hidden rounded-2xl border border-[#DDE3DA] bg-[#EEF2EC]">
            <div
              ref={mapContainerRef}
              className={
                mapExpanded
                  ? 'h-[520px] w-full sm:h-[620px]'
                  : 'h-[380px] w-full sm:h-[460px]'
              }
            />
          </div>

          {/* Nearest Approved Tackle Shops Strip (Real Firestore Data Only) */}
          {displayedNearestShops.length > 0 && (
            <div className="rounded-2xl border border-[#DDE3DA] bg-white p-4 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-bold text-[#7C3AED]">
                <Store className="h-4 w-4" aria-hidden="true" />
                <span>{c.shops.directoryTitle}</span>
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {displayedNearestShops.slice(0, 4).map(({ shop, distanceKm }) => (
                  <div
                    key={shop.id}
                    className="flex items-center justify-between gap-2 rounded-xl border border-[#EEF2EC] bg-[#F7F8F5] px-3 py-2 text-xs"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedLat(shop.lat);
                        setSelectedLng(shop.lng);
                        mapInstanceRef.current?.setView([shop.lat, shop.lng], 15);
                      }}
                      className="text-left min-w-0"
                    >
                      <p className="truncate font-bold text-[#141E19]">{shop.name}</p>
                      <p className="truncate text-[11px] text-[#5C6B63]">
                        {shop.city || shop.river} · {distanceKm.toFixed(1)} km
                      </p>
                    </button>
                    <a
                      href={buildShopNavigationUrl(shop)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[32px] shrink-0 items-center gap-1 rounded-lg bg-[#7C3AED] px-2.5 text-[11px] font-semibold text-white hover:bg-[#6D28D9]"
                    >
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      GPS
                    </a>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Mark / Edit Private Fishing Spot Form */}
        <section
          className={`rounded-2xl border border-[#DDE3DA] bg-white p-5 self-start ${
            mapExpanded ? 'lg:col-span-12' : 'lg:col-span-5'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <MapPin className="h-5 w-5 text-[#134E3A]" aria-hidden="true" />
              <h2 className="font-display text-lg font-bold text-[#141E19]">
                {editingSpotId ? pb.mapEditSpot : t.maps.markSpotTitle}
              </h2>
            </div>
            {editingSpotId && (
              <button
                type="button"
                onClick={resetSpotForm}
                className="text-xs font-semibold text-[#5C6B63] underline"
              >
                {t.maps.dismiss}
              </button>
            )}
          </div>

          <p className="mt-1.5 font-mono text-xs tabular-nums text-[#5C6B63]">
            {t.maps.selectedCoords}: {selectedLat.toFixed(5)}, {selectedLng.toFixed(5)}
          </p>

          {lockedModules?.privateSpots ? (
            <div className="mt-4">
              <PremiumGateCard
                compact
                title="Privatna mesta i tajni markeri su Premijum funkcija"
                description="Čuvanje privatnih GPS lokacija i tajnih tačaka na mapi otključava se pojedinačnim pristupnim kodom. Javne mape, rampe, zone i unos ulova ostaju uvek besplatni."
                isSignedIn={isSignedIn}
                onOpenCodeModal={onOpenCodeModal || onSignIn}
              />
            </div>
          ) : (
          <form onSubmit={handleSubmitSpot} className="mt-4 space-y-3">
            <div>
              <label htmlFor="spot-name" className="block text-xs font-semibold text-[#47554E]">
                {t.maps.spotNameLabel}
              </label>
              <input
                id="spot-name"
                type="text"
                required
                maxLength={100}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t.maps.spotNamePlaceholder}
                className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3.5 text-sm text-[#141E19] focus:border-[#134E3A] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="spot-river" className="block text-xs font-semibold text-[#47554E]">
                  {t.maps.riverLabel}
                </label>
                <input
                  id="spot-river"
                  type="text"
                  maxLength={80}
                  value={river}
                  onChange={(e) => setRiver(e.target.value)}
                  placeholder={t.maps.riverPlaceholder}
                  className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3.5 text-sm text-[#141E19] focus:border-[#134E3A] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="spot-depth" className="block text-xs font-semibold text-[#47554E]">
                  {t.maps.depthInputLabel}
                </label>
                <input
                  id="spot-depth"
                  type="number"
                  step="0.5"
                  min="0"
                  max="100"
                  value={depthM}
                  onChange={(e) => setDepthM(e.target.value)}
                  placeholder="3.5"
                  className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3.5 font-mono text-sm text-[#141E19] focus:border-[#134E3A] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="spot-cat" className="block text-xs font-semibold text-[#47554E]">
                {t.maps.categoryLabel}
              </label>
              <select
                id="spot-cat"
                value={category}
                onChange={(e) => setCategory(e.target.value as SpotCategory)}
                className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3.5 text-sm text-[#141E19] focus:border-[#134E3A] focus:outline-none"
              >
                {SPOT_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {translateSpotCategory(cat, lang)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="spot-notes" className="block text-xs font-semibold text-[#47554E]">
                {t.maps.notesLabel}
              </label>
              <textarea
                id="spot-notes"
                rows={2}
                maxLength={400}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={t.maps.notesPlaceholder}
                className="mt-1 w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] p-3 text-sm text-[#141E19] focus:border-[#134E3A] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-[#134E3A] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#0F3F2F] disabled:opacity-60"
            >
              {editingSpotId ? (
                <Edit3 className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Plus className="h-4 w-4" aria-hidden="true" />
              )}
              {saving ? t.maps.savingSpot : editingSpotId ? pb.mapEditSpot : t.maps.saveSpot}
            </button>
          </form>
          )}
        </section>
      </div>

      {/* Cleaner Tabbed Lower Panel */}
      <section className="space-y-4">
        <div
          role="tablist"
          className="flex items-center gap-2 overflow-x-auto pb-1 border-b border-[#DDE3DA]"
        >
          {(
            [
              { id: 'spots', label: `${t.maps.mySpots} (${spots.length})`, icon: MapPin },
              {
                id: 'cameras',
                label: `${lang === 'sr' ? 'Kamere' : 'Cameras'} (${totalCamerasTabCount})`,
                icon: Video,
              },
              { id: 'ramps', label: `${pb.mapBoatRamps} (${activeBoatRamps.length})`, icon: Anchor },
              {
                id: 'zones',
                label: `${zCopy.toggle} (${activeRestrictedZones.length})`,
                icon: ShieldAlert,
              },
              {
                id: 'poaching',
                label: `${pb.mapPoachingTab} (${activePoachingPins.length})`,
                icon: AlertTriangle,
              },
              { id: 'sonar', label: 'Sonar', icon: Compass },
            ] as Array<{ id: MapsLowerTab; label: string; icon: React.ComponentType<{ className?: string }> }>
          ).map((tab) => {
            const Icon = tab.icon;
            const active = lowerTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setLowerTab(tab.id)}
                className={`inline-flex min-h-[42px] items-center gap-1.5 whitespace-nowrap rounded-t-xl border-b-2 px-3.5 text-xs font-bold transition-colors ${
                  active
                    ? tab.id === 'poaching' || tab.id === 'zones'
                      ? 'border-[#DC2626] bg-[#FEF2F2] text-[#991B1B]'
                      : tab.id === 'cameras'
                        ? 'border-[#0284C7] bg-[#F0F9FF] text-[#0369A1]'
                        : 'border-[#134E3A] bg-[#EEF2EC] text-[#134E3A]'
                    : 'border-transparent text-[#5C6B63] hover:text-[#141E19]'
                }`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* TAB 2: Private & Public Surveillance Cameras */}
        {lowerTab === 'cameras' && onSavePrivateCamera && onDeletePrivateCamera && (
          <CamerasPanel
            privateCameras={privateCameras}
            waterCameras={waterCameras}
            commercialWaters={commercialWaters}
            selectedLat={selectedLat}
            selectedLng={selectedLng}
            isSignedIn={isSignedIn}
            isAdmin={isAdmin}
            currentUserId={currentUserId}
            approvedUserOrgs={approvedUserOrgs}
            isPrivateCamerasLocked={Boolean(lockedModules?.privateCameras)}
            onOpenCodeModal={onOpenCodeModal || onSignIn}
            onSignIn={onSignIn}
            onSavePrivateCamera={onSavePrivateCamera}
            onDeletePrivateCamera={onDeletePrivateCamera}
            onSubmitWaterCamera={onSubmitWaterCamera}
            onDeleteWaterCamera={onDeleteWaterCamera}
            onFocusMapPoint={(lat, lng) => {
              setSelectedLat(lat);
              setSelectedLng(lng);
              mapInstanceRef.current?.setView([lat, lng], 15);
            }}
            onOpenViewer={(item) => setActiveCameraViewer(item)}
          />
        )}

        {/* TAB 1: My Private Saved Spots */}
        {lowerTab === 'spots' && (
          <div className="space-y-3">
            {lockedModules?.privateSpots && (
              <PremiumGateCard
                compact
                title="Privatna mesta su deo Premijum paketa"
                description="Otključaj dodavanje i upravljanje tajnim GPS tačkama unosom pristupnog koda."
                isSignedIn={isSignedIn}
                onOpenCodeModal={onOpenCodeModal || onSignIn}
              />
            )}
            {spots.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-[#DDE3DA] bg-white p-5 text-sm text-[#5C6B63]">
                {t.maps.noSpotsEmpty}
              </p>
            ) : (
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {spots.map((spot) => {
                  const linked = getSpotLinkedHistory(spot, feedings, catches);
                  const isFeedingHere = feedingSpotId === spot.id;

                  return (
                    <article
                      key={spot.id}
                      className="flex flex-col justify-between rounded-2xl border border-[#DDE3DA] bg-white p-4"
                    >
                      <div>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedLat(spot.lat);
                            setSelectedLng(spot.lng);
                            mapInstanceRef.current?.setView([spot.lat, spot.lng], 15);
                          }}
                          className="text-left"
                        >
                          <p className="text-xs font-semibold text-[#134E3A]">
                            {translateSpotCategory(spot.category, lang)}
                          </p>
                          <h3 className="mt-0.5 font-display text-base font-bold text-[#141E19]">
                            {spot.name}
                          </h3>
                        </button>
                        <p className="mt-1 font-mono text-xs tabular-nums text-[#5C6B63]">
                          {spot.river ? `${spot.river} · ` : ''}
                          {spot.lat.toFixed(4)}, {spot.lng.toFixed(4)}
                          {spot.depthM ? ` · ${t.maps.depthLabel} ${spot.depthM} m` : ''}
                        </p>
                        {spot.notes && (
                          <p className="mt-2 text-xs leading-relaxed text-[#47554E]">{spot.notes}</p>
                        )}

                        {(linked.feedings.length > 0 || linked.catches.length > 0) && (
                          <div className="mt-3 space-y-1 border-t border-[#EEF2EC] pt-2.5 text-xs text-[#47554E]">
                            {linked.lastFeeding && (
                              <p>
                                <span className="font-semibold text-[#134E3A]">
                                  {c.feeding.spotLastFed}:
                                </span>{' '}
                                {linked.lastFeeding.baitMix} ·{' '}
                                <span className="font-mono text-[11px] tabular-nums text-[#5C6B63]">
                                  {new Date(linked.lastFeeding.fedAt).toLocaleString(locale, {
                                    day: 'numeric',
                                    month: 'short',
                                    hour: '2-digit',
                                    minute: '2-digit',
                                  })}
                                </span>
                              </p>
                            )}
                            {linked.catches.length > 0 && (
                              <p>
                                <span className="font-semibold text-[#B45309]">
                                  {c.feeding.spotCatchCount}:
                                </span>{' '}
                                <span className="font-mono font-semibold tabular-nums">
                                  {linked.catches.length}
                                </span>{' '}
                                · {c.feeding.spotBestCatch}:{' '}
                                <span className="font-mono font-semibold tabular-nums">
                                  {linked.biggestCatchKg.toFixed(2)} kg
                                </span>
                              </p>
                            )}
                          </div>
                        )}

                        {isFeedingHere && (
                          <div className="mt-3 space-y-2 rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] p-3">
                            <input
                              type="text"
                              value={quickBaitMix}
                              onChange={(e) => setQuickBaitMix(e.target.value)}
                              placeholder={c.feeding.baitMixPlaceholder}
                              className="min-h-[38px] w-full rounded-lg border border-[#DDE3DA] bg-white px-2.5 text-xs text-[#141E19]"
                            />
                            <div className="flex gap-2">
                              <input
                                type="text"
                                value={quickAmount}
                                onChange={(e) => setQuickAmount(e.target.value)}
                                placeholder={c.feeding.amountPlaceholder}
                                className="min-h-[38px] w-full rounded-lg border border-[#DDE3DA] bg-white px-2.5 text-xs text-[#141E19]"
                              />
                              <button
                                type="button"
                                disabled={savingQuickFeed || !quickBaitMix.trim()}
                                onClick={() => handleQuickFeedSpotSubmit(spot)}
                                className="min-h-[38px] shrink-0 rounded-lg bg-[#134E3A] px-3 text-xs font-semibold text-white disabled:opacity-50"
                              >
                                {c.feeding.logFeedingBtn}
                              </button>
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#EEF2EC] pt-3">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <a
                            href={buildGoogleMapsNavUrl(spot.lat, spot.lng)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-[34px] items-center gap-1 rounded-lg bg-[#134E3A] px-2.5 text-xs font-semibold text-white hover:bg-[#0F3F2F]"
                          >
                            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                            GPS
                          </a>

                          {onUpdateSpot && (
                            <button
                              type="button"
                              onClick={() => startEditSpot(spot)}
                              className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-[#DDE3DA] bg-white px-2.5 text-xs font-semibold text-[#141E19] hover:bg-[#EEF2EC]"
                            >
                              <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                              {pb.mapEditSpot}
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => handleShareSpot(spot)}
                            className="inline-flex min-h-[34px] items-center gap-1 rounded-lg bg-[#EEF2EC] px-2.5 text-xs font-semibold text-[#134E3A] hover:bg-[#E1E9DF]"
                          >
                            <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                            {t.maps.shareFriend}
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              setFeedingSpotId((prev) => (prev === spot.id ? null : spot.id))
                            }
                            className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-[#DDE3DA] bg-[#F7F8F5] px-2.5 text-xs font-semibold text-[#141E19] hover:bg-[#EEF2EC]"
                          >
                            <Utensils className="h-3.5 w-3.5 text-[#134E3A]" aria-hidden="true" />
                            {c.feeding.logFeedingHereBtn}
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => onDeleteSpot(spot.id)}
                          aria-label={spot.name}
                          className="inline-flex min-h-[34px] min-w-[34px] items-center justify-center rounded-lg text-[#5C6B63] hover:bg-[#FEE2E2] hover:text-[#991B1B]"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: Boat Ramps (Real Firestore Collection — Add Form for Wardens / Clubs / Admins Only) */}
        {lowerTab === 'ramps' && (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <div className={canManageRamps ? 'lg:col-span-7 space-y-3' : 'lg:col-span-12 space-y-3'}>
              {activeBoatRamps.length === 0 ? (
                <p className="rounded-2xl border border-dashed border-[#DDE3DA] bg-white p-5 text-sm text-[#5C6B63]">
                  {pb.mapBoatRamps}: 0
                </p>
              ) : (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {activeBoatRamps.map((ramp) => (
                    <article
                      key={ramp.id}
                      className="flex flex-col justify-between rounded-2xl border border-[#DDE3DA] bg-white p-4"
                    >
                      <div>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedLat(ramp.lat);
                            setSelectedLng(ramp.lng);
                            mapInstanceRef.current?.setView([ramp.lat, ramp.lng], 15);
                          }}
                          className="text-left"
                        >
                          <p className="text-xs font-semibold text-[#0284C7]">
                            {ramp.river}
                            {ramp.surfaceType ? ` · ${surfaceLabels[ramp.surfaceType] || ramp.surfaceType}` : ''}
                          </p>
                          <h3 className="mt-0.5 font-display text-base font-bold text-[#141E19]">
                            {ramp.name}
                          </h3>
                        </button>
                        {ramp.notes && (
                          <p className="mt-1.5 text-xs text-[#47554E] leading-relaxed">{ramp.notes}</p>
                        )}
                      </div>
                      <div className="mt-3 flex items-center justify-between border-t border-[#EEF2EC] pt-3">
                        <a
                          href={buildGoogleMapsNavUrl(ramp.lat, ramp.lng)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg bg-[#0284C7] px-3 text-xs font-semibold text-white hover:bg-[#0369A1]"
                        >
                          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                          {pb.mapNavigateGmaps}
                        </a>
                        {onDeleteBoatRamp &&
                          (isAdmin || (Boolean(currentUserId) && ramp.authorId === currentUserId)) && (
                          <button
                            type="button"
                            onClick={() => onDeleteBoatRamp(ramp.id)}
                            className="inline-flex min-h-[34px] min-w-[34px] items-center justify-center rounded-lg text-[#991B1B] hover:bg-[#FEE2E2]"
                            aria-label="Delete ramp"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>

            {canManageRamps && onAddBoatRamp && (
              <form
                onSubmit={handleSaveBoatRampSubmit}
                className="lg:col-span-5 self-start rounded-2xl border border-[#0284C7]/35 bg-white p-5 space-y-3"
              >
                <div className="flex items-center gap-2 text-[#0284C7]">
                  <Anchor className="h-4 w-4" aria-hidden="true" />
                  <h3 className="font-display text-sm font-bold">{pb.mapAddBoatRamp}</h3>
                </div>
                <p className="font-mono text-[11px] text-[#5C6B63]">
                  GPS: {selectedLat.toFixed(5)}, {selectedLng.toFixed(5)}
                </p>
                <input
                  type="text"
                  required
                  maxLength={100}
                  value={rampName}
                  onChange={(e) => setRampName(e.target.value)}
                  placeholder={t.maps.spotNameLabel}
                  className="min-h-[40px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    required
                    maxLength={80}
                    value={rampRiver}
                    onChange={(e) => setRampRiver(e.target.value)}
                    placeholder={t.maps.riverLabel}
                    className="min-h-[40px] rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs"
                  />
                  <select
                    value={rampSurface}
                    onChange={(e) => setRampSurface(e.target.value as RampSurface)}
                    className="min-h-[40px] rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-2.5 text-xs"
                  >
                    <option value="beton">{pb.mapRampConcrete}</option>
                    <option value="sljunak">{pb.mapRampGravel}</option>
                    <option value="zemlja">{pb.mapRampDirt}</option>
                    <option value="ponton">{pb.mapRampPontoon}</option>
                  </select>
                </div>
                <input
                  type="text"
                  maxLength={240}
                  value={rampNotes}
                  onChange={(e) => setRampNotes(e.target.value)}
                  placeholder={t.maps.notesLabel}
                  className="min-h-[40px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs"
                />
                <button
                  type="submit"
                  disabled={savingRamp}
                  className="min-h-[42px] w-full rounded-xl bg-[#0284C7] px-3 text-xs font-bold text-white hover:bg-[#0369A1] disabled:opacity-60"
                >
                  {pb.mapAddBoatRamp}
                </button>
              </form>
            )}
          </div>
        )}

        {/* TAB 3: Restricted Zones & Zimovnici */}
        {lowerTab === 'zones' && (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <div
              className={
                canManageRestrictedZones ? 'lg:col-span-7 space-y-3' : 'lg:col-span-12 space-y-3'
              }
            >
              {activeRestrictedZones.length === 0 ? (
                <p className="rounded-2xl border border-dashed border-[#DDE3DA] bg-white p-5 text-sm text-[#5C6B63]">
                  {zCopy.emptyZones}
                </p>
              ) : (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {activeRestrictedZones.map((rz) => (
                    <article
                      key={rz.id}
                      className="flex flex-col justify-between rounded-2xl border border-[#FCA5A5] bg-[#FEF2F2]/60 p-4"
                    >
                      <div>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedLat(rz.lat);
                            setSelectedLng(rz.lng);
                            mapInstanceRef.current?.setView([rz.lat, rz.lng], 14);
                          }}
                          className="text-left"
                        >
                          <p className="text-xs font-bold text-[#DC2626]">
                            {zCopy.kinds[rz.zoneKind]} · {rz.river} ({rz.radiusM} m)
                          </p>
                          <h3 className="mt-0.5 font-display text-sm font-bold text-[#7F1D1D]">
                            {rz.name}
                          </h3>
                        </button>
                        {rz.activePeriod && (
                          <p className="mt-1 text-xs font-semibold text-[#991B1B]">
                            {rz.activePeriod}
                          </p>
                        )}
                        {rz.notes && <p className="mt-1 text-xs text-[#47554E]">{rz.notes}</p>}
                      </div>
                      {onDeleteRestrictedZone &&
                        (isAdmin || (Boolean(currentUserId) && rz.authorId === currentUserId)) && (
                        <div className="mt-3 flex justify-end border-t border-[#FCA5A5]/50 pt-2">
                          <button
                            type="button"
                            onClick={() => onDeleteRestrictedZone(rz.id)}
                            className="inline-flex min-h-[32px] items-center gap-1 rounded-lg border border-[#FCA5A5] bg-white px-2.5 text-xs font-semibold text-[#991B1B] hover:bg-[#FEE2E2]"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            {t.maps.dismiss}
                          </button>
                        </div>
                      )}
                    </article>
                  ))}
                </div>
              )}
            </div>

            {canManageRestrictedZones && onSaveRestrictedZone && (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!zoneName.trim()) return;
                  setSavingZone(true);
                  try {
                    await onSaveRestrictedZone({
                      name: zoneName.trim().slice(0, 100),
                      river: (zoneRiver.trim() || activeStation.river).slice(0, 80),
                      zoneKind,
                      lat: selectedLat,
                      lng: selectedLng,
                      radiusM: Math.min(15000, Math.max(50, Number(zoneRadiusM) || 500)),
                      activePeriod: zonePeriod.trim().slice(0, 80) || undefined,
                      notes: zoneNotes.trim().slice(0, 300) || undefined,
                    });
                    setZoneName('');
                    setZonePeriod('');
                    setZoneNotes('');
                  } finally {
                    setSavingZone(false);
                  }
                }}
                className="lg:col-span-5 self-start rounded-2xl border border-[#DC2626]/35 bg-white p-5 space-y-2.5"
              >
                <div className="flex items-center gap-2 text-[#991B1B]">
                  <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <h3 className="font-display text-sm font-bold">{zCopy.addTitle}</h3>
                </div>
                <p className="font-mono text-[11px] text-[#5C6B63]">
                  GPS: {selectedLat.toFixed(5)}, {selectedLng.toFixed(5)}
                </p>
                <input
                  type="text"
                  required
                  maxLength={100}
                  value={zoneName}
                  onChange={(e) => setZoneName(e.target.value)}
                  placeholder={zCopy.nameLabel}
                  className="min-h-[40px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs"
                />
                <input
                  type="text"
                  required
                  maxLength={80}
                  value={zoneRiver}
                  onChange={(e) => setZoneRiver(e.target.value)}
                  placeholder={t.maps.riverLabel}
                  className="min-h-[40px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs"
                />
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={zoneKind}
                    onChange={(e) => setZoneKind(e.target.value as RestrictedZoneKind)}
                    className="min-h-[40px] rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-2.5 text-xs"
                  >
                    {(Object.keys(zCopy.kinds) as RestrictedZoneKind[]).map((k) => (
                      <option key={k} value={k}>
                        {zCopy.kinds[k]}
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    min={50}
                    max={15000}
                    step={50}
                    value={zoneRadiusM}
                    onChange={(e) => setZoneRadiusM(e.target.value)}
                    placeholder={zCopy.radiusLabel}
                    className="min-h-[40px] rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-2.5 font-mono text-xs"
                  />
                </div>
                <input
                  type="text"
                  maxLength={80}
                  value={zonePeriod}
                  onChange={(e) => setZonePeriod(e.target.value)}
                  placeholder={zCopy.periodLabel}
                  className="min-h-[40px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs"
                />
                <input
                  type="text"
                  maxLength={300}
                  value={zoneNotes}
                  onChange={(e) => setZoneNotes(e.target.value)}
                  placeholder={zCopy.notesLabel}
                  className="min-h-[40px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs"
                />
                <button
                  type="submit"
                  disabled={savingZone}
                  className="min-h-[42px] w-full rounded-xl bg-[#DC2626] px-3 text-xs font-bold text-white hover:bg-[#B91C1C] disabled:opacity-60"
                >
                  {zCopy.saveBtn}
                </button>
              </form>
            )}
          </div>
        )}

        {/* TAB 4: Poaching Report on Map (Private Report + Strictly Anonymous Public Map Pin) */}
        {lowerTab === 'poaching' && (
          <div className="space-y-4">
            {onSubmitPoachingReport && onMarkPoachingReviewed && onDeletePoachingReport && (
              <PoachingReportPanel
                activeRiver={activeStation.river}
                currentUserId={currentUserId}
                isSignedIn={isSignedIn}
                canReviewReports={canReviewPoaching}
                onSignIn={onSignIn}
                reports={poachingReports}
                onSubmitReport={onSubmitPoachingReport}
                onMarkReviewed={onMarkPoachingReviewed}
                onDeleteReport={onDeletePoachingReport}
                allowSubmit={true}
                defaultExpanded={true}
                prefillCoords={{ lat: selectedLat, lng: selectedLng }}
                hasPremiumAccess={hasPremiumAccess}
                onRequirePremium={onRequirePremium}
              />
            )}

            {activePoachingPins.length > 0 && (
              <div className="rounded-2xl border border-[#DDE3DA] bg-white p-4 space-y-2.5">
                <h3 className="text-xs font-bold uppercase tracking-wide text-[#991B1B]">
                  {pb.mapPoachingActivePins} ({activePoachingPins.length})
                </h3>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {activePoachingPins.map((pin) => (
                    <button
                      key={pin.id}
                      type="button"
                      onClick={() => {
                        setSelectedLat(pin.lat);
                        setSelectedLng(pin.lng);
                        mapInstanceRef.current?.setView([pin.lat, pin.lng], 15);
                      }}
                      className="flex items-start gap-2.5 rounded-xl border border-[#FCA5A5]/60 bg-[#FEF2F2]/60 p-3 text-left hover:bg-[#FEF2F2]"
                    >
                      <AlertTriangle
                        className="mt-0.5 h-4 w-4 text-[#DC2626] shrink-0"
                        aria-hidden="true"
                      />
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-[#991B1B]">
                          {poachingLabels[pin.incidentType]}
                        </p>
                        <p className="truncate text-xs text-[#141E19]">
                          {pin.river}
                          {pin.summary ? ` · ${pin.summary}` : ''}
                        </p>
                        {pin.createdAtIso && (
                          <p className="mt-0.5 font-mono text-[11px] text-[#5C6B63]">
                            {new Date(pin.createdAtIso).toLocaleDateString(locale)}
                          </p>
                        )}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 5: GPS Sonar Bathymetry Sync */}
        {lowerTab === 'sonar' && (
          lockedModules?.sonar ? (
            <PremiumGateCard
              title="Sonar i dubinomer su Premijum modul"
              description="Učitavanje GPX/CSV/NMEA sonarnih snimaka, analiza dubine i označavanje podvodnih tačaka dostupni su uz aktivni pristupni kod."
              isSignedIn={isSignedIn}
              onOpenCodeModal={onOpenCodeModal || onSignIn}
            />
          ) : (
          <section className="rounded-2xl border border-[#DDE3DA] bg-white p-5">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <h2 className="font-display text-lg font-bold text-[#141E19]">{c.sonar.title}</h2>
                <p className="text-xs text-[#5C6B63]">{c.sonar.subtitle}</p>
              </div>
              {sonarTerrain && (
                <button
                  type="button"
                  onClick={() => onSetSonarTerrain(null)}
                  className="text-xs font-semibold text-[#991B1B] hover:underline self-start"
                >
                  {c.sonar.clearTerrain}
                </button>
              )}
            </div>

            <input
              ref={sonarFileInputRef}
              type="file"
              accept=".gpx,.csv,.nmea,.txt,.json,.geojson"
              onChange={handleSonarFileChange}
              className="hidden"
            />

            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => sonarFileInputRef.current?.click()}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#0284C7] px-3.5 text-xs font-semibold text-white hover:bg-[#0369A1]"
              >
                <Upload className="h-4 w-4" aria-hidden="true" />
                {c.sonar.uploadFileBtn}
              </button>

              <button
                type="button"
                onClick={handleConnectSerialSonar}
                disabled={serialListening}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3.5 text-xs font-semibold text-[#141E19] hover:bg-[#EEF2EC] disabled:opacity-60"
              >
                <Radio className="h-4 w-4 text-[#0284C7]" aria-hidden="true" />
                {c.sonar.connectSerialBtn}
              </button>

              <button
                type="button"
                onClick={handleLoadSampleSonar}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#DDE3DA] bg-white px-3.5 text-xs font-semibold text-[#47554E] hover:bg-[#EEF2EC]"
              >
                {c.sonar.loadSampleBtn}
              </button>
            </div>

            <div className="mt-3 flex flex-col gap-2 sm:flex-row">
              <textarea
                rows={2}
                value={sonarPasteText}
                onChange={(e) => setSonarPasteText(e.target.value)}
                placeholder={c.sonar.pastePlaceholder}
                className="w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] p-2.5 font-mono text-xs text-[#141E19] focus:border-[#0284C7] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => handleParseSonarRaw(sonarPasteText, `${activeStation.river} Sonar`)}
                className="inline-flex min-h-[42px] shrink-0 items-center justify-center rounded-xl border border-[#0284C7]/40 bg-[#0284C7]/10 px-4 text-xs font-semibold text-[#0369A1] hover:bg-[#0284C7]/15"
              >
                {c.sonar.parsePasteBtn}
              </button>
            </div>

            {sonarTerrain && (
              <div className="mt-4 space-y-3 border-t border-[#EEF2EC] pt-4">
                <div className="flex flex-wrap items-center gap-4 text-[11px] font-semibold text-[#47554E]">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#F59E0B]" />
                    {c.sonar.depthLegendShallow}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#0284C7]" />
                    {c.sonar.depthLegendMid}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#1E3A8A]" />
                    {c.sonar.depthLegendDeep}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  <div className="rounded-xl bg-[#F7F8F5] p-2.5">
                    <p className="text-[11px] text-[#5C6B63]">{c.sonar.statsPoints}</p>
                    <p className="font-mono text-base font-bold tabular-nums text-[#141E19]">
                      {sonarTerrain.points.length}
                    </p>
                  </div>
                  <div className="rounded-xl bg-[#F7F8F5] p-2.5">
                    <p className="text-[11px] text-[#5C6B63]">{c.sonar.statsMinDepth}</p>
                    <p className="font-mono text-base font-bold tabular-nums text-[#141E19]">
                      {sonarTerrain.minDepthM} m
                    </p>
                  </div>
                  <div className="rounded-xl bg-[#F7F8F5] p-2.5">
                    <p className="text-[11px] text-[#5C6B63]">{c.sonar.statsMaxDepth}</p>
                    <p className="font-mono text-base font-bold tabular-nums text-[#0284C7]">
                      {sonarTerrain.maxDepthM} m
                    </p>
                  </div>
                  <div className="rounded-xl bg-[#F7F8F5] p-2.5">
                    <p className="text-[11px] text-[#5C6B63]">{c.sonar.statsAvgDepth}</p>
                    <p className="font-mono text-base font-bold tabular-nums text-[#141E19]">
                      {sonarTerrain.avgDepthM} m
                    </p>
                  </div>
                </div>

                {sonarTerrain.hotspots.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-[#141E19]">{c.sonar.hotspotsTitle}</p>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                      {sonarTerrain.hotspots.map((hs, idx) => (
                        <div
                          key={`${hs.lat}-${hs.lng}-${idx}`}
                          className="flex flex-col justify-between rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] p-3"
                        >
                          <div>
                            <p className="font-mono text-sm font-bold tabular-nums text-[#0369A1]">
                              {hs.depthM.toFixed(1)} m
                            </p>
                            <p className="mt-0.5 font-mono text-[11px] text-[#5C6B63]">
                              {hs.lat.toFixed(4)}, {hs.lng.toFixed(4)}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleSaveHotspotAsSpot(hs)}
                            className="mt-2 inline-flex min-h-[36px] items-center justify-center rounded-lg bg-[#134E3A] px-2.5 text-xs font-semibold text-white hover:bg-[#0F3F2F]"
                          >
                            {c.sonar.saveHotspotAsSpot}
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </section>
          )
        )}
      </section>

      <LiveCameraViewerModal
        item={activeCameraViewer}
        onClose={() => setActiveCameraViewer(null)}
      />
    </div>
  );
};
