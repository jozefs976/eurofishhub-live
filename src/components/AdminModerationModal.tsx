import React, { useState } from 'react';
import {
  Archive,
  Bot,
  Check,
  Clock,
  Crown,
  Download,
  ExternalLink,
  Film,
  Flag,
  FolderArchive,
  Globe,
  Globe2,
  Lock,
  MapPin,
  Megaphone,
  MessageCircle,
  MessageSquareOff,
  Phone,
  Plus,
  Search,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Store,
  Trash2,
  Trophy,
  Unlock,
  UserPlus,
  Users,
  Waves,
  X,
} from 'lucide-react';
import { EUROPEAN_COUNTRIES, getLocalizedCountryName } from '../data/europeanCountries';
import { SUPER_ADMIN_EMAIL } from '../firebase';
import { useI18n } from '../i18n/I18nContext';
import { getPhaseBText } from '../i18n/phaseBTranslations';
import { getPhaseDText } from '../i18n/phaseDTranslations';
import { searchEuropeanLocations } from '../services/europeanRiversService';
import { normalizeWebsiteUrl, parseVideoSource } from '../utils/mediaUtils';
import { isShopVipCurrentlyActive, MAX_VIP_SHOPS_PER_COUNTRY } from './ShopOffersBanner';
import {
  AdminRoleEntry,
  AiModerationCategory,
  AiModerationLog,
  AppSiteSettings,
  ApprovalStatus,
  ClassifiedAd,
  ClassifiedAdReport,
  ClassifiedAdReportReason,
  CommercialOrganizerProfile,
  CommercialWater,
  CompetitionLeague,
  CompetitionListingTier,
  CompetitionReport,
  CompetitionReportReason,
  BoatRampSurface,
  FishingAssociation,
  FishingCompetition,
  ForumAdminStatus,
  ForumPost,
  LanguageCode,
  MapBoatRamp,
  NationalFederation,
  PoachingReport,
  RestrictedZone,
  RestrictedZoneKind,
  ShopAdReport,
  ShopAdReportReason,
  SponsorBanner,
  SponsorBannerPlacement,
  TackleShop,
  WardenProfile,
} from '../types/fishing';

interface AdminModerationModalProps {
  isOpen: boolean;
  onClose: () => void;
  adminEmail?: string | null;
  isPrimaryAdmin?: boolean;
  delegatedAdmins?: AdminRoleEntry[];
  associations: FishingAssociation[];
  nationalFederations?: NationalFederation[];
  commercialOrganizers?: CommercialOrganizerProfile[];
  competitions: FishingCompetition[];
  wardenProfiles: WardenProfile[];
  shops: TackleShop[];
  sponsorBanners: SponsorBanner[];
  classifiedReports?: ClassifiedAdReport[];
  shopReports?: ShopAdReport[];
  competitionReports?: CompetitionReport[];
  archivedClassifieds?: ClassifiedAd[];
  onModerateAssociation: (assocId: string, status: ApprovalStatus) => Promise<void>;
  onDeleteAssociation?: (assocId: string) => Promise<void>;
  onModerateNationalFederation?: (fedId: string, status: ApprovalStatus) => Promise<void>;
  onDeleteNationalFederation?: (fedId: string) => Promise<void>;
  onModerateCommercialOrganizer?: (orgId: string, status: ApprovalStatus) => Promise<void>;
  onDeleteCommercialOrganizer?: (orgId: string) => Promise<void>;
  onModerateCompetition: (compId: string, status: ApprovalStatus) => Promise<void>;
  onSetCompetitionTier?: (compId: string, tier: CompetitionListingTier) => Promise<void>;
  onDeleteCompetition?: (compId: string) => Promise<void>;
  onModerateWardenProfile: (userId: string, status: ApprovalStatus) => Promise<void>;
  onModerateShopAd: (shopId: string, status: ApprovalStatus, durationDays?: number) => Promise<void>;
  onSetShopVipBanner?: (shopId: string, active: boolean, durationDays?: number) => Promise<void>;
  onDeleteShop?: (shopId: string) => Promise<void>;
  onAddDelegatedAdmin?: (email: string, note?: string) => Promise<void>;
  onRemoveDelegatedAdmin?: (email: string) => Promise<void>;
  onSaveSponsorBanner: (banner: Omit<SponsorBanner, 'id' | 'createdBy'>) => Promise<void>;
  onToggleSponsorBanner: (bannerId: string, isActive: boolean) => Promise<void>;
  onDeleteSponsorBanner: (bannerId: string) => Promise<void>;
  onUpdateClassifiedReportStatus?: (reportId: string, status: 'resolved' | 'dismissed') => Promise<void>;
  onDeleteClassifiedReport?: (reportId: string) => Promise<void>;
  onUpdateShopReportStatus?: (reportId: string, status: 'resolved' | 'dismissed') => Promise<void>;
  onDeleteShopReport?: (reportId: string) => Promise<void>;
  onUpdateCompetitionReportStatus?: (reportId: string, status: 'resolved' | 'dismissed') => Promise<void>;
  onDeleteCompetitionReport?: (reportId: string) => Promise<void>;
  onSoftDeleteClassifiedAd?: (adId: string) => Promise<void>;
  onPurgeExpiredClassified?: (adId: string) => Promise<void>;
  aiModerationLogs?: AiModerationLog[];
  onDeleteAiModerationLog?: (logId: string) => Promise<void>;
  // Unified Phase B Admin Hub props
  restrictedZones?: RestrictedZone[];
  onSaveRestrictedZone?: (
    zone: Omit<RestrictedZone, 'id' | 'authorId' | 'authorName' | 'isActive' | 'isBuiltin'>
  ) => Promise<void>;
  onDeleteRestrictedZone?: (zoneId: string) => Promise<void>;
  mapRamps?: MapBoatRamp[];
  onSaveMapRamp?: (
    ramp: Omit<MapBoatRamp, 'id' | 'authorId' | 'authorName' | 'createdAtIso' | 'isActive'>
  ) => Promise<void>;
  onDeleteMapRamp?: (rampId: string) => Promise<void>;
  poachingReports?: PoachingReport[];
  onMarkPoachingReviewed?: (reportId: string) => Promise<void>;
  onDeletePoachingReport?: (reportId: string) => Promise<void>;
  commercialWaters?: CommercialWater[];
  onToggleWaterActive?: (water: CommercialWater) => Promise<void>;
  onDeleteWater?: (waterId: string) => Promise<void>;
  leagues?: CompetitionLeague[];
  onDeleteLeague?: (leagueId: string) => Promise<void>;
  forumPosts?: ForumPost[];
  onAdminUpdateForumPost?: (
    postId: string,
    patch: { adminStatus?: ForumAdminStatus; adminReply?: string; isLocked?: boolean }
  ) => Promise<void>;
  onDeleteForumPost?: (postId: string) => Promise<void>;
  appSettings?: AppSiteSettings;
  onUpdateAppSettings?: (patch: Partial<AppSiteSettings>) => Promise<void>;
  onDownloadSite?: (mode: 'static' | 'full') => Promise<void>;
  downloadingSiteMode?: 'static' | 'full' | null;
}

const ADMIN_COPY: Record<
  LanguageCode,
  {
    pending: string;
    approved: string;
    rejected: string;
    compKind: string;
    cupKind: string;
    organizer: string;
    fee: string;
    free: string;
    maxTeams: string;
    teamsSuffix: string;
    prizes: string;
    rolePresident: string;
    roleWarden: string;
    serviceAssoc: string;
    badgeNo: string;
    telPrefix: string;
    bannerTypeLabel: string;
    bannerBrandOption: string;
    bannerAdsenseOption: string;
    savingBanner: string;
    activeBanner: string;
    pausedBanner: string;
    noteLabel: string;
    notePlaceholder: string;
    errInvalidEmail: string;
    errAddAdmin: string;
    addedSuccess: string;
    globalOption: string;
    euOption: string;
    adSenseClientLabel: string;
    adSenseSlotLabel: string;
    wardenPhotoLabel: string;
    badgePhotoLabel: string;
  }
> = {
  sr: {
    pending: 'Čeka saglasnost',
    approved: 'Odobreno',
    rejected: 'Odbijeno',
    compKind: 'Takmičenje',
    cupKind: 'Kup',
    organizer: 'Organizator',
    fee: 'Kotizacija',
    free: 'Besplatno',
    maxTeams: 'Max',
    teamsSuffix: 'ekipa',
    prizes: 'Nagrade',
    rolePresident: 'Predsednik ribarskog udruženja',
    roleWarden: 'Ribočuvar',
    serviceAssoc: 'Služba / Udruženje',
    badgeNo: 'Legitimacija',
    telPrefix: 'Tel',
    bannerTypeLabel: 'Tip prikaza',
    bannerBrandOption: 'Istaknuta reklama brenda / firme',
    bannerAdsenseOption: 'Google AdSense blok',
    savingBanner: 'Čuvam...',
    activeBanner: 'Aktivan',
    pausedBanner: 'Pauziran',
    noteLabel: 'Napomena / uloga (opciono)',
    notePlaceholder: 'npr. Moderator za Mađarsku / Srbiju',
    errInvalidEmail: 'Unesi ispravnu email adresu novog administratora.',
    errAddAdmin: 'Greška pri dodavanju administratora.',
    addedSuccess: 'Administrator je uspešno dodat.',
    globalOption: 'Sve države (Global)',
    euOption: 'Evropa (EU)',
    adSenseClientLabel: 'Google AdSense Client ID',
    adSenseSlotLabel: 'Google AdSense Slot ID',
    wardenPhotoLabel: 'Slika ribočuvara',
    badgePhotoLabel: 'Značka / legitimacija',
  },
  en: {
    pending: 'Pending approval',
    approved: 'Approved',
    rejected: 'Rejected',
    compKind: 'Competition',
    cupKind: 'Cup',
    organizer: 'Organizer',
    fee: 'Entry fee',
    free: 'Free',
    maxTeams: 'Max',
    teamsSuffix: 'teams',
    prizes: 'Prizes',
    rolePresident: 'Association President',
    roleWarden: 'Fisheries Warden',
    serviceAssoc: 'Service / Association',
    badgeNo: 'Badge ID',
    telPrefix: 'Tel',
    bannerTypeLabel: 'Slot type',
    bannerBrandOption: 'Featured company / brand ad',
    bannerAdsenseOption: 'Google AdSense block',
    savingBanner: 'Saving...',
    activeBanner: 'Active',
    pausedBanner: 'Paused',
    noteLabel: 'Note / region (optional)',
    notePlaceholder: 'e.g. Regional moderator',
    errInvalidEmail: 'Enter a valid email address for the new administrator.',
    errAddAdmin: 'Error adding administrator.',
    addedSuccess: 'Administrator added successfully.',
    globalOption: 'All Countries (Global)',
    euOption: 'Europe (EU)',
    adSenseClientLabel: 'Google AdSense Client ID',
    adSenseSlotLabel: 'Google AdSense Slot ID',
    wardenPhotoLabel: 'Warden photo',
    badgePhotoLabel: 'Official badge',
  },
  de: {
    pending: 'Ausstehend',
    approved: 'Genehmigt',
    rejected: 'Abgelehnt',
    compKind: 'Wettkampf',
    cupKind: 'Pokal',
    organizer: 'Veranstalter',
    fee: 'Startgeld',
    free: 'Kostenlos',
    maxTeams: 'Max.',
    teamsSuffix: 'Teams',
    prizes: 'Preise',
    rolePresident: 'Vereinspräsident',
    roleWarden: 'Fischereiaufseher',
    serviceAssoc: 'Dienst / Verein',
    badgeNo: 'Ausweis-Nr.',
    telPrefix: 'Tel.',
    bannerTypeLabel: 'Anzeigentyp',
    bannerBrandOption: 'Hervorgehobene Firmenwerbung',
    bannerAdsenseOption: 'Google AdSense-Block',
    savingBanner: 'Speichern...',
    activeBanner: 'Aktiv',
    pausedBanner: 'Pausiert',
    noteLabel: 'Notiz / Region (optional)',
    notePlaceholder: 'z. B. Regional-Moderator',
    errInvalidEmail: 'Bitte gültige E-Mail-Adresse eingeben.',
    errAddAdmin: 'Fehler beim Hinzufügen des Administrators.',
    addedSuccess: 'Administrator erfolgreich hinzugefügt.',
    globalOption: 'Alle Länder (Global)',
    euOption: 'Europa (EU)',
    adSenseClientLabel: 'Google AdSense Client ID',
    adSenseSlotLabel: 'Google AdSense Slot ID',
    wardenPhotoLabel: 'Foto des Aufsehers',
    badgePhotoLabel: 'Dienstmarke / Ausweis',
  },
  sk: {
    pending: 'Čaká na schválenie',
    approved: 'Schválené',
    rejected: 'Zamietnuté',
    compKind: 'Súťaž',
    cupKind: 'Pohár',
    organizer: 'Organizátor',
    fee: 'Štartovné',
    free: 'Zadarmo',
    maxTeams: 'Max.',
    teamsSuffix: 'tímov',
    prizes: 'Ceny',
    rolePresident: 'Predseda rybárskeho zväzu',
    roleWarden: 'Rybárska stráž',
    serviceAssoc: 'Služba / Zväz',
    badgeNo: 'Preukaz',
    telPrefix: 'Tel.',
    bannerTypeLabel: 'Typ reklamy',
    bannerBrandOption: 'Zvýraznená reklama firmy / značky',
    bannerAdsenseOption: 'Google AdSense blok',
    savingBanner: 'Ukladám...',
    activeBanner: 'Aktívny',
    pausedBanner: 'Pozastavený',
    noteLabel: 'Poznámka (voliteľné)',
    notePlaceholder: 'napr. Regionálny moderátor',
    errInvalidEmail: 'Zadajte platnú e-mailovú adresu.',
    errAddAdmin: 'Chyba pri pridávaní administrátora.',
    addedSuccess: 'Administrátor bol úspešne pridaný.',
    globalOption: 'Všetky krajiny (Global)',
    euOption: 'Európa (EU)',
    adSenseClientLabel: 'Google AdSense Client ID',
    adSenseSlotLabel: 'Google AdSense Slot ID',
    wardenPhotoLabel: 'Fotka strážcu',
    badgePhotoLabel: 'Odznak / preukaz',
  },
  hu: {
    pending: 'Jóváhagyásra vár',
    approved: 'Jóváhagyva',
    rejected: 'Elutasítva',
    compKind: 'Verseny',
    cupKind: 'Kupa',
    organizer: 'Szervező',
    fee: 'Nevezési díj',
    free: 'Ingyenes',
    maxTeams: 'Max.',
    teamsSuffix: 'csapat',
    prizes: 'Díjazás',
    rolePresident: 'Egyesületi elnök',
    roleWarden: 'Halőr',
    serviceAssoc: 'Szolgálat / Egyesület',
    badgeNo: 'Igazolvány',
    telPrefix: 'Tel.',
    bannerTypeLabel: 'Hirdetés típusa',
    bannerBrandOption: 'Kiemelt céges / márkareklám',
    bannerAdsenseOption: 'Google AdSense blokk',
    savingBanner: 'Mentés...',
    activeBanner: 'Aktív',
    pausedBanner: 'Szüneteltetve',
    noteLabel: 'Megjegyzés (opcionális)',
    notePlaceholder: 'pl. Regionális moderátor',
    errInvalidEmail: 'Adj meg érvényes e-mail címet.',
    errAddAdmin: 'Hiba az admin hozzáadásakor.',
    addedSuccess: 'Admin sikeresen hozzáadva.',
    globalOption: 'Minden ország (Global)',
    euOption: 'Európa (EU)',
    adSenseClientLabel: 'Google AdSense Client ID',
    adSenseSlotLabel: 'Google AdSense Slot ID',
    wardenPhotoLabel: 'Halőr fotója',
    badgePhotoLabel: 'Jelvény / igazolvány',
  },
  fr: {
    pending: 'En attente',
    approved: 'Approuvé',
    rejected: 'Refusé',
    compKind: 'Compétition',
    cupKind: 'Coupe',
    organizer: 'Organisateur',
    fee: 'Inscription',
    free: 'Gratuit',
    maxTeams: 'Max',
    teamsSuffix: 'équipes',
    prizes: 'Prix',
    rolePresident: "Président d'association",
    roleWarden: 'Garde-pêche',
    serviceAssoc: 'Service / Association',
    badgeNo: 'Carte prof.',
    telPrefix: 'Tél.',
    bannerTypeLabel: "Type d'annonce",
    bannerBrandOption: 'Publicité sponsor / marque',
    bannerAdsenseOption: 'Bloc Google AdSense',
    savingBanner: 'Enregistrement...',
    activeBanner: 'Actif',
    pausedBanner: 'En pause',
    noteLabel: 'Note (optionnel)',
    notePlaceholder: 'ex. Modérateur régional',
    errInvalidEmail: 'Entrez une adresse e-mail valide.',
    errAddAdmin: "Erreur lors de l'ajout de l'administrateur.",
    addedSuccess: 'Administrateur ajouté avec succès.',
    globalOption: 'Tous les pays (Global)',
    euOption: 'Europe (EU)',
    adSenseClientLabel: 'Google AdSense Client ID',
    adSenseSlotLabel: 'Google AdSense Slot ID',
    wardenPhotoLabel: 'Photo du garde',
    badgePhotoLabel: 'Insigne / carte',
  },
  es: {
    pending: 'Pendiente',
    approved: 'Aprobado',
    rejected: 'Rechazado',
    compKind: 'Competición',
    cupKind: 'Copa',
    organizer: 'Organizador',
    fee: 'Inscripción',
    free: 'Gratis',
    maxTeams: 'Máx.',
    teamsSuffix: 'equipos',
    prizes: 'Premios',
    rolePresident: 'Presidente de asociación',
    roleWarden: 'Guarda fluvial',
    serviceAssoc: 'Servicio / Asociación',
    badgeNo: 'Placa',
    telPrefix: 'Tel.',
    bannerTypeLabel: 'Tipo de anuncio',
    bannerBrandOption: 'Anuncio destacado de marca',
    bannerAdsenseOption: 'Bloque Google AdSense',
    savingBanner: 'Guardando...',
    activeBanner: 'Activo',
    pausedBanner: 'Pausado',
    noteLabel: 'Nota (opcional)',
    notePlaceholder: 'ej. Moderador regional',
    errInvalidEmail: 'Introduce un correo electrónico válido.',
    errAddAdmin: 'Error al añadir administrador.',
    addedSuccess: 'Administrador añadido correctamente.',
    globalOption: 'Todos los países (Global)',
    euOption: 'Europa (EU)',
    adSenseClientLabel: 'Google AdSense Client ID',
    adSenseSlotLabel: 'Google AdSense Slot ID',
    wardenPhotoLabel: 'Foto del guarda',
    badgePhotoLabel: 'Placa / credencial',
  },
  it: {
    pending: 'In attesa',
    approved: 'Approvato',
    rejected: 'Rifiutato',
    compKind: 'Gara',
    cupKind: 'Coppa',
    organizer: 'Organizzatore',
    fee: 'Quota',
    free: 'Gratuito',
    maxTeams: 'Max',
    teamsSuffix: 'squadre',
    prizes: 'Premi',
    rolePresident: 'Presidente associazione',
    roleWarden: 'Guardia ittica',
    serviceAssoc: 'Servizio / Associazione',
    badgeNo: 'Tessera',
    telPrefix: 'Tel.',
    bannerTypeLabel: 'Tipo di annuncio',
    bannerBrandOption: 'Pubblicità sponsor / azienda',
    bannerAdsenseOption: 'Blocco Google AdSense',
    savingBanner: 'Salvataggio...',
    activeBanner: 'Attivo',
    pausedBanner: 'In pausa',
    noteLabel: 'Nota (opzionale)',
    notePlaceholder: 'es. Moderatore regionale',
    errInvalidEmail: 'Inserisci un indirizzo email valido.',
    errAddAdmin: "Errore nell'aggiunta dell'amministratore.",
    addedSuccess: 'Amministratore aggiunto con successo.',
    globalOption: 'Tutti i paesi (Global)',
    euOption: 'Europa (EU)',
    adSenseClientLabel: 'Google AdSense Client ID',
    adSenseSlotLabel: 'Google AdSense Slot ID',
    wardenPhotoLabel: 'Foto della guardia',
    badgePhotoLabel: 'Distintivo / tessera',
  },
  other: {
    pending: 'Pending approval',
    approved: 'Approved',
    rejected: 'Rejected',
    compKind: 'Competition',
    cupKind: 'Cup',
    organizer: 'Organizer',
    fee: 'Entry fee',
    free: 'Free',
    maxTeams: 'Max',
    teamsSuffix: 'teams',
    prizes: 'Prizes',
    rolePresident: 'Association President',
    roleWarden: 'Fisheries Warden',
    serviceAssoc: 'Service / Association',
    badgeNo: 'Badge ID',
    telPrefix: 'Tel',
    bannerTypeLabel: 'Slot type',
    bannerBrandOption: 'Featured company / brand ad',
    bannerAdsenseOption: 'Google AdSense block',
    savingBanner: 'Saving...',
    activeBanner: 'Active',
    pausedBanner: 'Paused',
    noteLabel: 'Note / region (optional)',
    notePlaceholder: 'e.g. Regional moderator',
    errInvalidEmail: 'Enter a valid email address for the new administrator.',
    errAddAdmin: 'Error adding administrator.',
    addedSuccess: 'Administrator added successfully.',
    globalOption: 'All Countries (Global)',
    euOption: 'Europe (EU)',
    adSenseClientLabel: 'Google AdSense Client ID',
    adSenseSlotLabel: 'Google AdSense Slot ID',
    wardenPhotoLabel: 'Warden photo',
    badgePhotoLabel: 'Official badge',
  },
};

export const AdminModerationModal: React.FC<AdminModerationModalProps> = ({
  isOpen,
  onClose,
  adminEmail,
  isPrimaryAdmin = false,
  delegatedAdmins = [],
  associations,
  nationalFederations = [],
  commercialOrganizers = [],
  competitions,
  wardenProfiles,
  shops,
  sponsorBanners,
  classifiedReports = [],
  shopReports = [],
  competitionReports = [],
  archivedClassifieds = [],
  onModerateAssociation,
  onDeleteAssociation,
  onModerateNationalFederation,
  onDeleteNationalFederation,
  onModerateCommercialOrganizer,
  onDeleteCommercialOrganizer,
  onModerateCompetition,
  onSetCompetitionTier,
  onDeleteCompetition,
  onModerateWardenProfile,
  onModerateShopAd,
  onSetShopVipBanner,
  onDeleteShop,
  onAddDelegatedAdmin,
  onRemoveDelegatedAdmin,
  onSaveSponsorBanner,
  onToggleSponsorBanner,
  onDeleteSponsorBanner,
  onUpdateClassifiedReportStatus,
  onDeleteClassifiedReport,
  onUpdateShopReportStatus,
  onDeleteShopReport,
  onUpdateCompetitionReportStatus,
  onDeleteCompetitionReport,
  onSoftDeleteClassifiedAd,
  onPurgeExpiredClassified,
  aiModerationLogs = [],
  onDeleteAiModerationLog,
  restrictedZones = [],
  onSaveRestrictedZone,
  onDeleteRestrictedZone,
  mapRamps = [],
  onSaveMapRamp,
  onDeleteMapRamp,
  poachingReports = [],
  onMarkPoachingReviewed,
  onDeletePoachingReport,
  commercialWaters = [],
  onToggleWaterActive,
  onDeleteWater,
  leagues = [],
  onDeleteLeague,
  forumPosts = [],
  onAdminUpdateForumPost,
  onDeleteForumPost,
  appSettings = { registrationCenterVisibility: 'all' },
  onUpdateAppSettings,
  onDownloadSite,
  downloadingSiteMode = null,
}) => {
  const { lang, m, locale } = useI18n();
  const pb = getPhaseBText(lang);
  const pd = getPhaseDText(lang);
  const ui = ADMIN_COPY[lang] || ADMIN_COPY.en;

  const [tab, setTab] = useState<
    | 'competitions'
    | 'wardens'
    | 'ads'
    | 'reports'
    | 'clubs'
    | 'entities'
    | 'partners'
    | 'map_field'
    | 'leagues_waters'
    | 'forum_mod'
    | 'site_settings'
    | 'ai_mod'
    | 'admins'
  >('competitions');
  const [busyId, setBusyId] = useState<string | null>(null);

  // Per-shop duration selection map
  const [durationByShop, setDurationByShop] = useState<Record<string, number>>({});
  // Per-shop VIP banner duration selection map & error banner
  const [vipDaysByShop, setVipDaysByShop] = useState<Record<string, number>>({});
  const [vipError, setVipError] = useState<string | null>(null);

  // Banner form state + map pin fields
  const [brandName, setBrandName] = useState('');
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [countryTag, setCountryTag] = useState('RS');
  const [targetUrl, setTargetUrl] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [slotType, setSlotType] = useState<'brand_banner' | 'google_adsense'>('brand_banner');
  const [bannerPlacement, setBannerPlacement] = useState<SponsorBannerPlacement>('global');
  const [adClient, setAdClient] = useState('');
  const [adSlot, setAdSlot] = useState('');
  const [sponsorCity, setSponsorCity] = useState('');
  const [sponsorAddress, setSponsorAddress] = useState('');
  const [sponsorShortDesc, setSponsorShortDesc] = useState('');
  const [sponsorLat, setSponsorLat] = useState('');
  const [sponsorLng, setSponsorLng] = useState('');
  const [sponsorShowOnMap, setSponsorShowOnMap] = useState(false);
  const [geocodingSponsor, setGeocodingSponsor] = useState(false);
  const [savingBanner, setSavingBanner] = useState(false);

  // Admin quick-add Restricted Zone state
  const [newZoneTitle, setNewZoneTitle] = useState('');
  const [newZoneRiver, setNewZoneRiver] = useState('');
  const [newZoneCat, setNewZoneCat] = useState<RestrictedZoneKind>('trajna_zabrana');
  const [newZoneLat, setNewZoneLat] = useState('');
  const [newZoneLng, setNewZoneLng] = useState('');
  const [newZoneRadius, setNewZoneRadius] = useState('450');
  const [newZoneDesc, setNewZoneDesc] = useState('');

  // Admin quick-add Boat Ramp state
  const [newRampTitle, setNewRampTitle] = useState('');
  const [newRampRiver, setNewRampRiver] = useState('');
  const [newRampSurface, setNewRampSurface] = useState<BoatRampSurface>('beton');
  const [newRampLat, setNewRampLat] = useState('');
  const [newRampLng, setNewRampLng] = useState('');
  const [newRampNotes, setNewRampNotes] = useState('');

  // Forum admin quick reply drafts
  const [forumAnswerDrafts, setForumAnswerDrafts] = useState<Record<string, string>>({});
  const [forumFilter, setForumFilter] = useState<'all' | 'pitanja_adminu'>('all');

  // Admin delegation form state
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminNote, setNewAdminNote] = useState('');
  const [adminError, setAdminError] = useState<string | null>(null);
  const [adminNotice, setAdminNotice] = useState<string | null>(null);

  if (!isOpen) return null;

  const STATUS_LABELS: Record<ApprovalStatus, { label: string; cls: string }> = {
    pending: { label: ui.pending, cls: 'bg-[#FEF3C7] text-[#92400E]' },
    approved: { label: ui.approved, cls: 'bg-[#ECFDF5] text-[#065F46]' },
    rejected: { label: ui.rejected, cls: 'bg-[#FEE2E2] text-[#991B1B]' },
    suspended: { label: lang === 'sr' ? 'Suspendovano' : 'Suspended', cls: 'bg-[#374151] text-white' },
  };

  const suspendBtnLabel = lang === 'sr' ? 'Suspenduj' : 'Suspend';

  const orderStatus = (s?: ApprovalStatus) =>
    s === 'pending' ? 0 : s === 'approved' ? 1 : s === 'rejected' ? 2 : 3;

  const sortedAssociations = [...associations].sort(
    (a, b) => orderStatus(a.approvalStatus) - orderStatus(b.approvalStatus)
  );

  const sortedCompetitions = [...competitions].sort(
    (a, b) => orderStatus(a.approvalStatus || 'pending') - orderStatus(b.approvalStatus || 'pending')
  );

  const sortedWardenProfiles = [...wardenProfiles].sort(
    (a, b) => orderStatus(a.approvalStatus) - orderStatus(b.approvalStatus)
  );

  const nowMs = Date.now();
  const shopsWithAds = shops.filter((s) => !s.isBuiltin);
  const activeVipByCountry = new Map<string, number>();
  const countriesWithShops = new Set<string>();
  for (const s of shopsWithAds) {
    const code = (s.countryCode || 'RS').trim().toUpperCase();
    countriesWithShops.add(code);
    if (isShopVipCurrentlyActive(s, nowMs)) {
      activeVipByCountry.set(code, (activeVipByCountry.get(code) || 0) + 1);
    }
  }
  const vipCountrySummary = Array.from(countriesWithShops)
    .map((code) => ({
      code,
      used: activeVipByCountry.get(code) || 0,
    }))
    .sort((a, b) => b.used - a.used || a.code.localeCompare(b.code));
  const vipRequestsCount = shopsWithAds.filter(
    (s) => Boolean(s.vipBannerRequested) && !isShopVipCurrentlyActive(s, nowMs)
  ).length;

  const sortedShops = [...shopsWithAds].sort((a, b) => {
    const statusDiff =
      orderStatus(a.adApprovalStatus || 'pending') - orderStatus(b.adApprovalStatus || 'pending');
    if (statusDiff !== 0) return statusDiff;
    const aReq = a.vipBannerRequested && !isShopVipCurrentlyActive(a, nowMs) ? 0 : 1;
    const bReq = b.vipBannerRequested && !isShopVipCurrentlyActive(b, nowMs) ? 0 : 1;
    if (aReq !== bReq) return aReq - bReq;
    const aVip = isShopVipCurrentlyActive(a, nowMs) ? 0 : 1;
    const bVip = isShopVipCurrentlyActive(b, nowMs) ? 0 : 1;
    return aVip - bVip;
  });

  const sortedFederations = [...nationalFederations].sort(
    (a, b) => orderStatus(a.approvalStatus) - orderStatus(b.approvalStatus)
  );
  const sortedOrganizers = [...commercialOrganizers].sort(
    (a, b) => orderStatus(a.approvalStatus) - orderStatus(b.approvalStatus)
  );

  const pendingClubsCount = sortedAssociations.filter(
    (a) => (a.approvalStatus || 'pending') === 'pending'
  ).length;
  const pendingEntitiesCount =
    sortedFederations.filter((f) => (f.approvalStatus || 'pending') === 'pending').length +
    sortedOrganizers.filter((o) => (o.approvalStatus || 'pending') === 'pending').length;
  const pendingCompsCount = sortedCompetitions.filter(
    (comp) => (comp.approvalStatus || 'pending') === 'pending'
  ).length;
  const pendingWardensCount = sortedWardenProfiles.filter(
    (w) => (w.approvalStatus || 'pending') === 'pending'
  ).length;
  const pendingAdsCount = sortedShops.filter(
    (s) => (s.adApprovalStatus || 'pending') === 'pending'
  ).length;
  const openClassifiedReportsCount = classifiedReports.filter((r) => r.status === 'open').length;
  const openShopReportsCount = shopReports.filter((r) => r.status === 'open').length;
  const openCompetitionReportsCount = competitionReports.filter((r) => r.status === 'open').length;
  const totalOpenReportsCount =
    openClassifiedReportsCount + openShopReportsCount + openCompetitionReportsCount;
  const openReportsByShopId = new Map<string, number>();
  for (const sr of shopReports) {
    if (sr.status === 'open') {
      openReportsByShopId.set(sr.shopId, (openReportsByShopId.get(sr.shopId) || 0) + 1);
    }
  }
  const openReportsByCompId = new Map<string, number>();
  for (const cr of competitionReports) {
    if (cr.status === 'open') {
      openReportsByCompId.set(cr.compId, (openReportsByCompId.get(cr.compId) || 0) + 1);
    }
  }
  const archivedAdIdSet = new Set(archivedClassifieds.map((a) => a.id));
  const sortedClassifiedReports = [...classifiedReports].sort((a, b) => {
    const order = (st: ClassifiedAdReport['status']) => (st === 'open' ? 0 : st === 'resolved' ? 1 : 2);
    const diff = order(a.status) - order(b.status);
    if (diff !== 0) return diff;
    return (b.createdAtIso || '').localeCompare(a.createdAtIso || '');
  });
  const sortedShopReports = [...shopReports].sort((a, b) => {
    const order = (st: ShopAdReport['status']) => (st === 'open' ? 0 : st === 'resolved' ? 1 : 2);
    const diff = order(a.status) - order(b.status);
    if (diff !== 0) return diff;
    return (b.createdAtIso || '').localeCompare(a.createdAtIso || '');
  });
  const sortedCompetitionReports = [...competitionReports].sort((a, b) => {
    const order = (st: CompetitionReport['status']) => (st === 'open' ? 0 : st === 'resolved' ? 1 : 2);
    const diff = order(a.status) - order(b.status);
    if (diff !== 0) return diff;
    return (b.createdAtIso || '').localeCompare(a.createdAtIso || '');
  });
  const sortedArchivedClassifieds = [...archivedClassifieds].sort((a, b) =>
    (b.deletedAtIso || '').localeCompare(a.deletedAtIso || '')
  );

  const reportReasonLabel = (reason: ClassifiedAdReportReason): string => {
    if (lang === 'sr') {
      if (reason === 'prevara') return 'Prevara / lažna slika';
      if (reason === 'zabranjena_oprema') return 'Zabranjena oprema';
      if (reason === 'ukradena_roba') return 'Ukradena roba / falsifikat';
      return 'Drugo kršenje zakona';
    }
    if (reason === 'prevara') return 'Fraud / fake photo';
    if (reason === 'zabranjena_oprema') return 'Prohibited gear';
    if (reason === 'ukradena_roba') return 'Stolen goods';
    return 'Other violation';
  };

  const shopReportReasonLabel = (reason: ShopAdReportReason): string => {
    if (lang === 'sr') {
      if (reason === 'lazna_firma') return 'Lažna firma / netačan PIB';
      if (reason === 'obmanjujuca_ponuda') return 'Obmanjujuća ponuda / cena';
      if (reason === 'zabranjena_oprema') return 'Zabranjena oprema';
      return 'Drugo kršenje zakona';
    }
    if (reason === 'lazna_firma') return 'Fake company / invalid tax ID';
    if (reason === 'obmanjujuca_ponuda') return 'Misleading offer / price';
    if (reason === 'zabranjena_oprema') return 'Prohibited gear';
    return 'Other violation';
  };

  const competitionReportReasonLabel = (reason: CompetitionReportReason): string => {
    if (lang === 'sr') {
      if (reason === 'lazno_takmicenje') return 'Lažno / nepostojeće takmičenje';
      if (reason === 'sumnjiva_kotizacija') return 'Sumnjiva kotizacija / prevara';
      if (reason === 'nezakonit_ribolov') return 'Kršenje zakona o ribarstvu / lovostaja';
      return 'Drugo kršenje pravila';
    }
    if (reason === 'lazno_takmicenje') return 'Fake / non-existent event';
    if (reason === 'sumnjiva_kotizacija') return 'Suspicious entry fee / fraud';
    if (reason === 'nezakonit_ribolov') return 'Fishery law / closed season violation';
    return 'Other rule violation';
  };

  const handleGeocodeSponsor = async () => {
    const q = [sponsorCity.trim(), sponsorAddress.trim()].filter(Boolean).join(', ');
    if (q.length < 2) return;
    setGeocodingSponsor(true);
    try {
      const results = await searchEuropeanLocations(sponsorCity.trim() || q, lang);
      const preferred =
        results.find((r) => r.countryCode.toUpperCase() === countryTag.toUpperCase()) || results[0];
      if (preferred) {
        setSponsorLat(preferred.lat.toFixed(5));
        setSponsorLng(preferred.lng.toFixed(5));
        setSponsorShowOnMap(true);
      }
    } finally {
      setGeocodingSponsor(false);
    }
  };

  const handleCreateBanner = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!brandName.trim() || !title.trim()) return;
    setSavingBanner(true);
    try {
      let parsedLat = sponsorLat.trim() ? Number(sponsorLat.replace(',', '.')) : undefined;
      let parsedLng = sponsorLng.trim() ? Number(sponsorLng.replace(',', '.')) : undefined;
      if (
        sponsorShowOnMap &&
        (parsedLat === undefined || Number.isNaN(parsedLat) || parsedLng === undefined || Number.isNaN(parsedLng)) &&
        sponsorCity.trim().length >= 2
      ) {
        try {
          const geo = await searchEuropeanLocations(sponsorCity.trim(), lang);
          const hit = geo.find((r) => r.countryCode.toUpperCase() === countryTag.toUpperCase()) || geo[0];
          if (hit) {
            parsedLat = Number(hit.lat.toFixed(5));
            parsedLng = Number(hit.lng.toFixed(5));
          }
        } catch {
          // ignore
        }
      }

      await onSaveSponsorBanner({
        brandName: brandName.trim().slice(0, 80),
        title: title.trim().slice(0, 120),
        subtitle: subtitle.trim().slice(0, 240) || undefined,
        countryTag: countryTag.trim().slice(0, 40) || 'EU',
        targetUrl: targetUrl.trim().slice(0, 300) || undefined,
        imageUrl: imageUrl.trim().slice(0, 300) || undefined,
        slotType,
        placement: slotType === 'brand_banner' ? bannerPlacement : 'global',
        adClient: adClient.trim().slice(0, 64) || undefined,
        adSlot: adSlot.trim().slice(0, 64) || undefined,
        city: sponsorCity.trim().slice(0, 80) || undefined,
        address: sponsorAddress.trim().slice(0, 140) || undefined,
        shortDescription: sponsorShortDesc.trim().slice(0, 200) || undefined,
        lat: parsedLat !== undefined && !Number.isNaN(parsedLat) ? parsedLat : undefined,
        lng: parsedLng !== undefined && !Number.isNaN(parsedLng) ? parsedLng : undefined,
        showOnMap: slotType === 'brand_banner' ? sponsorShowOnMap : false,
        isActive: true,
      });
      setBrandName('');
      setTitle('');
      setSubtitle('');
      setTargetUrl('');
      setImageUrl('');
      setBannerPlacement('global');
      setAdClient('');
      setAdSlot('');
      setSponsorCity('');
      setSponsorAddress('');
      setSponsorShortDesc('');
      setSponsorLat('');
      setSponsorLng('');
      setSponsorShowOnMap(false);
    } finally {
      setSavingBanner(false);
    }
  };

  const handleAddAdminSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!onAddDelegatedAdmin) return;
    setAdminError(null);
    setAdminNotice(null);
    const cleanEmail = newAdminEmail.trim().toLowerCase();
    if (!/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/.test(cleanEmail)) {
      setAdminError(ui.errInvalidEmail);
      return;
    }
    setBusyId('add-admin');
    try {
      await onAddDelegatedAdmin(cleanEmail, newAdminNote.trim() || undefined);
      setNewAdminEmail('');
      setNewAdminNote('');
      setAdminNotice(ui.addedSuccess);
    } catch (err) {
      setAdminError(err instanceof Error ? err.message : ui.errAddAdmin);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm sm:items-center sm:p-4">
      <div className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-3xl sm:p-6 space-y-5">
        <div className="flex items-start justify-between gap-3 border-b border-[#EEF2EC] pb-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#134E3A] text-white">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-[#141E19]">
                {m.admin.modalTitle}
              </h2>
              <p className="text-xs text-[#5C6B63]">
                {isPrimaryAdmin ? m.admin.primaryAdminLabel : m.admin.delegatedAdminLabel}:{' '}
                <strong className="text-[#141E19]">{adminEmail || SUPER_ADMIN_EMAIL}</strong>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl text-[#47554E] hover:bg-[#F7F8F5]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Admin Section Tabs */}
        <div className="flex flex-wrap gap-1.5 rounded-xl bg-[#EEF2EC] p-1">
          <button
            type="button"
            onClick={() => setTab('competitions')}
            className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-colors tabular-nums ${
              tab === 'competitions' ? 'bg-[#134E3A] text-white' : 'text-[#47554E]'
            }`}
          >
            <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
            {m.admin.tabComps} ({pendingCompsCount})
          </button>
          <button
            type="button"
            onClick={() => setTab('wardens')}
            className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-colors tabular-nums ${
              tab === 'wardens' ? 'bg-[#134E3A] text-white' : 'text-[#47554E]'
            }`}
          >
            <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
            {m.admin.tabWardens} ({pendingWardensCount})
          </button>
          <button
            type="button"
            onClick={() => setTab('ads')}
            className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-colors tabular-nums ${
              tab === 'ads' ? 'bg-[#134E3A] text-white' : 'text-[#47554E]'
            }`}
          >
            <Store className="h-3.5 w-3.5" aria-hidden="true" />
            {m.admin.tabShops} ({pendingAdsCount})
            {vipRequestsCount > 0 && (
              <span className="ml-0.5 inline-flex items-center gap-0.5 rounded bg-[#FEF3C7] px-1.5 py-0.5 text-[10px] font-bold text-[#92400E]">
                <Crown className="h-2.5 w-2.5" aria-hidden="true" />
                {vipRequestsCount}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => setTab('reports')}
            className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-colors tabular-nums ${
              tab === 'reports'
                ? 'bg-[#991B1B] text-white'
                : totalOpenReportsCount > 0
                  ? 'bg-[#FEE2E2] text-[#991B1B]'
                  : 'text-[#47554E]'
            }`}
          >
            <Flag className="h-3.5 w-3.5" aria-hidden="true" />
            {lang === 'sr' ? 'Prijave & Arhiva 45d' : 'Ad Reports & 45d Archive'} (
            {totalOpenReportsCount}/{archivedClassifieds.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('clubs')}
            className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-colors tabular-nums ${
              tab === 'clubs' ? 'bg-[#134E3A] text-white' : 'text-[#47554E]'
            }`}
          >
            <Users className="h-3.5 w-3.5" aria-hidden="true" />
            {m.admin.tabAssocs} ({pendingClubsCount})
          </button>
          <button
            type="button"
            onClick={() => setTab('entities')}
            className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-colors tabular-nums ${
              tab === 'entities' ? 'bg-[#134E3A] text-white' : 'text-[#47554E]'
            }`}
          >
            <Globe className="h-3.5 w-3.5" aria-hidden="true" />
            {lang === 'sr' ? 'Savezi & Organizatori' : 'Federations & Organizers'} ({pendingEntitiesCount})
          </button>
          <button
            type="button"
            onClick={() => setTab('partners')}
            className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-colors tabular-nums ${
              tab === 'partners' ? 'bg-[#134E3A] text-white' : 'text-[#47554E]'
            }`}
          >
            <Globe2 className="h-3.5 w-3.5" aria-hidden="true" />
            {m.admin.tabBanners} ({sponsorBanners.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('map_field')}
            className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-colors tabular-nums ${
              tab === 'map_field' ? 'bg-[#134E3A] text-white' : 'text-[#47554E]'
            }`}
          >
            <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
            {pb.adminTabMapField} ({restrictedZones.length + mapRamps.length + poachingReports.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('leagues_waters')}
            className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-colors tabular-nums ${
              tab === 'leagues_waters' ? 'bg-[#134E3A] text-white' : 'text-[#47554E]'
            }`}
          >
            <Waves className="h-3.5 w-3.5" aria-hidden="true" />
            {pb.adminTabLeaguesWaters} ({commercialWaters.length + leagues.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('forum_mod')}
            className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-colors tabular-nums ${
              tab === 'forum_mod' ? 'bg-[#134E3A] text-white' : 'text-[#47554E]'
            }`}
          >
            <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
            {pb.adminTabForumMod} ({forumPosts.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('site_settings')}
            className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-colors tabular-nums ${
              tab === 'site_settings' ? 'bg-[#134E3A] text-white' : 'text-[#47554E]'
            }`}
          >
            <Settings className="h-3.5 w-3.5" aria-hidden="true" />
            {pb.adminTabSiteSettings}
          </button>
          <button
            type="button"
            onClick={() => setTab('ai_mod')}
            className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-colors tabular-nums ${
              tab === 'ai_mod'
                ? 'bg-[#991B1B] text-white'
                : aiModerationLogs.length > 0
                  ? 'bg-[#FEF3C7] text-[#92400E]'
                  : 'text-[#47554E]'
            }`}
          >
            <Bot className="h-3.5 w-3.5" aria-hidden="true" />
            AI Moderacija ({aiModerationLogs.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('admins')}
            className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-colors tabular-nums ${
              tab === 'admins' ? 'bg-[#134E3A] text-white' : 'text-[#47554E]'
            }`}
          >
            <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
            {m.admin.tabAdmins} ({delegatedAdmins.length + 1})
          </button>
        </div>

        {/* TAB: COMPETITIONS APPROVAL */}
        {tab === 'competitions' && (
          <div className="space-y-3">
            {sortedCompetitions.length === 0 ? (
              <p className="rounded-xl border border-dashed border-[#DDE3DA] bg-[#F7F8F5] p-5 text-xs text-[#5C6B63]">
                {m.admin.noItemsPending}
              </p>
            ) : (
              sortedCompetitions.map((comp) => {
                const st: ApprovalStatus = comp.approvalStatus || 'pending';
                const badge = STATUS_LABELS[st];
                const countryDisplay = getLocalizedCountryName(comp.countryCode, lang) || comp.countryName;
                const compOpenReports = openReportsByCompId.get(comp.id) || 0;
                const resolvedScope =
                  comp.competitionScope ||
                  (comp.eventKind === 'asocijacija_kup'
                    ? 'asocijacija'
                    : comp.assocId
                      ? 'udruzenje'
                      : 'komercijalno');
                const isCommercialComp = resolvedScope === 'komercijalno';
                const isFeaturedComp = comp.listingTier === 'paid_featured';
                const scopeBadgeLabel =
                  resolvedScope === 'asocijacija'
                    ? lang === 'sr'
                      ? 'Kup asocijacije'
                      : 'Association Cup'
                    : resolvedScope === 'udruzenje'
                      ? lang === 'sr'
                        ? 'Udruženje (Besplatno)'
                        : 'Club (Free)'
                      : lang === 'sr'
                        ? 'Komercijalno'
                        : 'Commercial';
                const scopeBadgeCls =
                  resolvedScope === 'asocijacija'
                    ? 'bg-[#CCFBF1] text-[#115E59]'
                    : resolvedScope === 'udruzenje'
                      ? 'bg-[#EEF2EC] text-[#134E3A]'
                      : 'bg-[#FEF3C7] text-[#92400E]';
                return (
                  <div
                    key={comp.id}
                    className="flex flex-col gap-3 rounded-2xl border border-[#DDE3DA] bg-[#F7F8F5] p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${badge.cls}`}>
                          {badge.label}
                        </span>
                        <span className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${scopeBadgeCls}`}>
                          {scopeBadgeLabel}
                        </span>
                        {isFeaturedComp && (
                          <span className="inline-flex items-center gap-1 rounded-md bg-[#B45309] px-2 py-0.5 text-[10px] font-bold text-white">
                            <Crown className="h-2.5 w-2.5" aria-hidden="true" />
                            {lang === 'sr' ? 'Istaknut kup' : 'Featured Cup'}
                          </span>
                        )}
                        {comp.legalDeclarationAccepted && (
                          <span className="rounded-md bg-[#ECFDF5] px-2 py-0.5 text-[10px] font-bold text-[#065F46]">
                            {lang === 'sr' ? 'Pravna izjava ✓' : 'Legal decl. ✓'}
                          </span>
                        )}
                        {compOpenReports > 0 && (
                          <span className="rounded-md bg-[#FEE2E2] px-2 py-0.5 text-[10px] font-bold text-[#991B1B]">
                            {lang === 'sr'
                              ? `${compOpenReports} otv. prijava`
                              : `${compOpenReports} open report(s)`}
                          </span>
                        )}
                        <span className="text-xs font-semibold text-[#134E3A]">
                          {comp.eventKind === 'asocijacija_kup'
                            ? lang === 'sr'
                              ? 'Kup asocijacije'
                              : 'Assoc. Cup'
                            : comp.eventKind === 'kup'
                              ? ui.cupKind
                              : ui.compKind}{' '}
                          · {comp.eventDate}
                          {comp.startTime ? ` (${comp.startTime})` : ''}
                        </span>
                        <span className="text-xs text-[#5C6B63]">
                          {comp.waterName} · {comp.city}
                          {countryDisplay ? ` (${countryDisplay})` : ''}
                        </span>
                      </div>
                      <h3 className="font-display text-sm font-bold text-[#141E19]">
                        {comp.title}
                      </h3>
                      <p className="text-xs text-[#47554E]">
                        {ui.organizer}: <strong>{comp.organizerName}</strong> · {ui.fee}:{' '}
                        {comp.entryFee > 0 ? `${comp.entryFee} ${comp.currency}` : ui.free} ·{' '}
                        {comp.registeredCount ?? 0}/{comp.maxTeams} {ui.teamsSuffix}
                      </p>
                      {comp.eventSponsorName && (
                        <p className="text-xs font-semibold text-[#B45309]">
                          {lang === 'sr' ? 'Sponzor kupa' : 'Cup Sponsor'}: {comp.eventSponsorName}
                        </p>
                      )}
                      <p className="text-xs text-[#5C6B63] line-clamp-2">
                        {ui.prizes}: {comp.prizes}
                      </p>
                      {comp.phone && (
                        <p className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-[#134E3A]">
                          <Phone className="h-3 w-3" aria-hidden="true" />
                          {comp.phone}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {isCommercialComp && onSetCompetitionTier && (
                        <button
                          type="button"
                          disabled={busyId === comp.id}
                          onClick={async () => {
                            setBusyId(comp.id);
                            try {
                              await onSetCompetitionTier(
                                comp.id,
                                isFeaturedComp ? 'demo_free' : 'paid_featured'
                              );
                            } finally {
                              setBusyId(null);
                            }
                          }}
                          className={`inline-flex min-h-[38px] items-center gap-1 rounded-xl border px-3 text-xs font-semibold disabled:opacity-45 ${
                            isFeaturedComp
                              ? 'border-[#B45309] bg-[#FEF3C7] text-[#92400E] hover:bg-[#FDE68A]'
                              : 'border-[#D97706]/40 bg-white text-[#B45309] hover:bg-[#FEF3C7]'
                          }`}
                        >
                          <Crown className="h-3.5 w-3.5" aria-hidden="true" />
                          {isFeaturedComp
                            ? lang === 'sr'
                              ? 'Ukloni isticanje'
                              : 'Unfeature'
                            : lang === 'sr'
                              ? 'Istakni kup'
                              : 'Feature Cup'}
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={busyId === comp.id || st === 'approved'}
                        onClick={async () => {
                          setBusyId(comp.id);
                          try {
                            await onModerateCompetition(comp.id, 'approved');
                          } finally {
                            setBusyId(null);
                          }
                        }}
                        className="inline-flex min-h-[38px] items-center gap-1 rounded-xl bg-[#134E3A] px-3 text-xs font-semibold text-white hover:bg-[#0F3F2F] disabled:opacity-45"
                      >
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        {m.admin.approveBtn}
                      </button>
                      <button
                        type="button"
                        disabled={busyId === comp.id || st === 'rejected'}
                        onClick={async () => {
                          setBusyId(comp.id);
                          try {
                            await onModerateCompetition(comp.id, 'rejected');
                          } finally {
                            setBusyId(null);
                          }
                        }}
                        className="inline-flex min-h-[38px] items-center gap-1 rounded-xl border border-[#FCA5A5] bg-white px-3 text-xs font-semibold text-[#991B1B] hover:bg-[#FEF2F2] disabled:opacity-45"
                      >
                        {m.admin.rejectBtn}
                      </button>
                      {onDeleteCompetition && (
                        <button
                          type="button"
                          disabled={busyId === comp.id}
                          onClick={async () => {
                            setBusyId(comp.id);
                            try {
                              await onDeleteCompetition(comp.id);
                            } finally {
                              setBusyId(null);
                            }
                          }}
                          className="inline-flex min-h-[38px] items-center gap-1 rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] px-2.5 text-xs font-semibold text-[#991B1B] hover:bg-[#FEE2E2] disabled:opacity-45"
                          title={m.admin.deleteBtn}
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* TAB: WARDENS & ASSOCIATION PRESIDENTS APPROVAL */}
        {tab === 'wardens' && (
          <div className="space-y-3">
            {sortedWardenProfiles.length === 0 ? (
              <p className="rounded-xl border border-dashed border-[#DDE3DA] bg-[#F7F8F5] p-5 text-xs text-[#5C6B63]">
                {m.admin.noItemsPending}
              </p>
            ) : (
              sortedWardenProfiles.map((wp) => {
                const st: ApprovalStatus = wp.approvalStatus || 'pending';
                const badge = STATUS_LABELS[st];
                const roleLabel =
                  wp.role === 'predsednik_udruzenja' ? ui.rolePresident : ui.roleWarden;
                return (
                  <div
                    key={wp.id}
                    className="flex flex-col gap-3 rounded-2xl border border-[#DDE3DA] bg-[#F7F8F5] p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${badge.cls}`}>
                          {badge.label}
                        </span>
                        <span className="text-xs font-bold text-[#134E3A]">{roleLabel}</span>
                        <span className="text-xs text-[#5C6B63]">
                          {wp.river} · {wp.sector}
                        </span>
                        {wp.legalDeclarationAccepted && (
                          <span className="rounded-md bg-[#ECFDF5] px-2 py-0.5 text-[10px] font-bold text-[#065F46]">
                            Pravna izjava ✓
                          </span>
                        )}
                      </div>
                      <h3 className="font-display text-sm font-bold text-[#141E19]">
                        {wp.fullName}
                      </h3>
                      <p className="text-xs text-[#47554E]">
                        {ui.serviceAssoc}: <strong>{wp.serviceOrAssocName}</strong>
                        {wp.badgeNumber ? ` · ${ui.badgeNo}: ${wp.badgeNumber}` : ''}
                      </p>
                      {wp.phone && (
                        <p className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-[#134E3A]">
                          <Phone className="h-3 w-3" aria-hidden="true" />
                          {wp.phone}
                        </p>
                      )}
                      {(wp.photoDataUrl || wp.badgePhotoDataUrl) && (
                        <div className="flex flex-wrap items-center gap-3 pt-2">
                          {wp.photoDataUrl && (
                            <div className="flex items-center gap-2">
                              <img
                                src={wp.photoDataUrl}
                                alt={`${ui.wardenPhotoLabel} — ${wp.fullName}`}
                                referrerPolicy="no-referrer"
                                className="h-14 w-14 rounded-xl border border-[#DDE3DA] object-cover bg-white"
                              />
                              <span className="text-[11px] font-medium text-[#5C6B63]">
                                {ui.wardenPhotoLabel}
                              </span>
                            </div>
                          )}
                          {wp.badgePhotoDataUrl && (
                            <div className="flex items-center gap-2">
                              <img
                                src={wp.badgePhotoDataUrl}
                                alt={`${ui.badgePhotoLabel} — ${wp.fullName}`}
                                referrerPolicy="no-referrer"
                                className="h-14 w-20 rounded-xl border border-[#DDE3DA] object-cover bg-white"
                              />
                              <span className="text-[11px] font-medium text-[#5C6B63]">
                                {ui.badgePhotoLabel}
                              </span>
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        disabled={busyId === wp.id || st === 'approved'}
                        onClick={async () => {
                          setBusyId(wp.id);
                          try {
                            await onModerateWardenProfile(wp.id, 'approved');
                          } finally {
                            setBusyId(null);
                          }
                        }}
                        className="inline-flex min-h-[38px] items-center gap-1 rounded-xl bg-[#134E3A] px-3 text-xs font-semibold text-white hover:bg-[#0F3F2F] disabled:opacity-45"
                      >
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        {m.admin.approveBtn}
                      </button>
                      <button
                        type="button"
                        disabled={busyId === wp.id || st === 'rejected'}
                        onClick={async () => {
                          setBusyId(wp.id);
                          try {
                            await onModerateWardenProfile(wp.id, 'rejected');
                          } finally {
                            setBusyId(null);
                          }
                        }}
                        className="inline-flex min-h-[38px] items-center gap-1 rounded-xl border border-[#FCA5A5] bg-white px-3 text-xs font-semibold text-[#991B1B] hover:bg-[#FEF2F2] disabled:opacity-45"
                      >
                        {m.admin.rejectBtn}
                      </button>
                      <button
                        type="button"
                        disabled={busyId === wp.id || st === 'suspended'}
                        onClick={async () => {
                          setBusyId(wp.id);
                          try {
                            await onModerateWardenProfile(wp.id, 'suspended');
                          } finally {
                            setBusyId(null);
                          }
                        }}
                        className="inline-flex min-h-[38px] items-center gap-1 rounded-xl bg-[#374151] px-3 text-xs font-semibold text-white hover:bg-[#1F2937] disabled:opacity-45"
                      >
                        {suspendBtnLabel}
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* TAB: COMPANY / SHOP ADS APPROVAL + DURATION + VIP TOP BANNER + DELETE */}
        {tab === 'ads' && (
          <div className="space-y-3">
            {/* VIP Banner Capacity by Country (Max 5 per country) */}
            <div className="rounded-2xl border border-[#F59E0B]/35 bg-[#FFFBEB] p-3.5 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#92400E]">
                  <Crown className="h-4 w-4 text-[#D97706]" aria-hidden="true" />
                  <span>
                    {lang === 'sr'
                      ? `VIP gornji baner po državama (max ${MAX_VIP_SHOPS_PER_COUNTRY} firmi / državi)`
                      : `VIP top banner by country (max ${MAX_VIP_SHOPS_PER_COUNTRY} companies / country)`}
                  </span>
                </div>
                {vipRequestsCount > 0 && (
                  <span className="inline-flex items-center gap-1 rounded-md bg-[#7C3AED] px-2 py-0.5 text-[10px] font-bold text-white">
                    {lang === 'sr'
                      ? `${vipRequestsCount} ${vipRequestsCount === 1 ? 'novi VIP zahtev' : 'nova VIP zahteva'}`
                      : `${vipRequestsCount} pending VIP request(s)`}
                  </span>
                )}
              </div>

              {vipCountrySummary.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {vipCountrySummary.map((entry) => {
                    const isFull = entry.used >= MAX_VIP_SHOPS_PER_COUNTRY;
                    return (
                      <span
                        key={entry.code}
                        className={`inline-flex items-center gap-1 rounded-lg border px-2 py-0.5 text-[11px] font-bold tabular-nums ${
                          isFull
                            ? 'border-[#FCA5A5] bg-[#FEE2E2] text-[#991B1B]'
                            : entry.used > 0
                              ? 'border-[#FCD34D] bg-white text-[#92400E]'
                              : 'border-[#DDE3DA] bg-white text-[#5C6B63]'
                        }`}
                      >
                        <span>
                          {getLocalizedCountryName(entry.code, lang) || entry.code} ({entry.code}):
                        </span>
                        <span>
                          {entry.used}/{MAX_VIP_SHOPS_PER_COUNTRY} VIP
                        </span>
                      </span>
                    );
                  })}
                </div>
              )}

              {vipError && (
                <div className="flex items-center justify-between gap-2 rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] px-3 py-2 text-xs font-semibold text-[#991B1B]">
                  <span>{vipError}</span>
                  <button
                    type="button"
                    onClick={() => setVipError(null)}
                    className="text-[#991B1B] hover:opacity-75"
                    aria-label="Close"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              )}
            </div>

            {sortedShops.length === 0 ? (
              <p className="rounded-xl border border-dashed border-[#DDE3DA] bg-[#F7F8F5] p-5 text-xs text-[#5C6B63]">
                {m.admin.noItemsPending}
              </p>
            ) : (
              sortedShops.map((shop) => {
                const st = shop.adApprovalStatus || 'pending';
                const badge = STATUS_LABELS[st];
                const selectedDuration =
                  durationByShop[shop.id] ?? (shop.adDurationDays !== undefined ? shop.adDurationDays : 30);
                const expiryDisplay = shop.adExpiresAtIso
                  ? `${m.admin.expiresOnLabel} ${new Date(shop.adExpiresAtIso).toLocaleDateString(locale)}`
                  : m.admin.unlimitedLabel;
                const isVipActive = isShopVipCurrentlyActive(shop, nowMs);
                const shopCountryCode = (shop.countryCode || 'RS').trim().toUpperCase();
                const countryVipUsed = activeVipByCountry.get(shopCountryCode) || 0;
                const countryVipFull = !isVipActive && countryVipUsed >= MAX_VIP_SHOPS_PER_COUNTRY;
                const selectedVipDays = vipDaysByShop[shop.id] ?? (shop.vipBannerDurationDays || 30);
                const vipClicks = typeof shop.vipBannerClicks === 'number' ? shop.vipBannerClicks : 0;

                return (
                  <div
                    key={shop.id}
                    className={`flex flex-col gap-3 rounded-2xl border p-4 ${
                      isVipActive
                        ? 'border-[#F59E0B]/60 bg-[#FFFDF7]'
                        : shop.vipBannerRequested
                          ? 'border-[#7C3AED]/45 bg-[#FAF8FF]'
                          : 'border-[#DDE3DA] bg-[#F7F8F5]'
                    }`}
                  >
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${badge.cls}`}>
                            {badge.label}
                          </span>
                          {isVipActive && (
                            <span className="inline-flex items-center gap-1 rounded-md bg-[#F59E0B] px-2 py-0.5 text-[11px] font-bold text-white tabular-nums">
                              <Crown className="h-3 w-3" aria-hidden="true" />
                              {lang === 'sr' ? 'VIP BANER AKTIVAN' : 'VIP BANNER ACTIVE'}
                              {shop.vipBannerExpiresAtIso
                                ? ` · ${lang === 'sr' ? 'do' : 'until'} ${new Date(
                                    shop.vipBannerExpiresAtIso
                                  ).toLocaleDateString(locale)}`
                                : ''}
                              {` · ${vipClicks} ${lang === 'sr' ? 'klikova' : 'clicks'}`}
                            </span>
                          )}
                          {!isVipActive && shop.vipBannerRequested && (
                            <span className="inline-flex items-center gap-1 rounded-md bg-[#7C3AED] px-2 py-0.5 text-[11px] font-bold text-white">
                              <Crown className="h-3 w-3" aria-hidden="true" />
                              {lang === 'sr' ? 'TRAŽI VIP BANER' : 'VIP REQUESTED'}
                            </span>
                          )}
                          <span className="inline-flex items-center gap-1 rounded-md bg-white px-2 py-0.5 text-[11px] font-semibold text-[#134E3A] border border-[#DDE3DA]">
                            <Clock className="h-3 w-3" aria-hidden="true" />
                            {expiryDisplay}
                          </span>
                          <span className="text-xs text-[#5C6B63]">
                            {[shop.city, getLocalizedCountryName(shop.countryCode, lang) || shop.countryName, shop.river]
                              .filter(Boolean)
                              .join(' · ')}
                          </span>
                          {shop.legalDeclarationAccepted && (
                            <span className="inline-flex items-center gap-1 rounded-md bg-[#ECFDF5] px-2 py-0.5 text-[10px] font-bold text-[#065F46]">
                              <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                              {lang === 'sr' ? 'Pravna izjava' : 'Legal OK'}
                            </span>
                          )}
                          {(openReportsByShopId.get(shop.id) || 0) > 0 && (
                            <span className="inline-flex items-center gap-1 rounded-md bg-[#FEE2E2] px-2 py-0.5 text-[10px] font-bold text-[#991B1B]">
                              <Flag className="h-3 w-3" aria-hidden="true" />
                              {openReportsByShopId.get(shop.id)} {lang === 'sr' ? 'prijava' : 'reports'}
                            </span>
                          )}
                        </div>
                        <h3 className="font-display text-sm font-bold text-[#141E19]">
                          {shop.name}
                        </h3>
                        {(shop.taxId || shop.contactEmail) && (
                          <p className="text-xs font-mono text-[#134E3A]">
                            {shop.taxId ? `PIB/MB: ${shop.taxId}` : ''}
                            {shop.taxId && shop.contactEmail ? ' · ' : ''}
                            {shop.contactEmail || ''}
                          </p>
                        )}
                        {(shop.address || shop.phone) && (
                          <p className="text-xs text-[#5C6B63]">
                            {shop.address ? `${shop.address}` : ''}
                            {shop.address && shop.phone ? ' · ' : ''}
                            {shop.phone ? `${ui.telPrefix}: ${shop.phone}` : ''}
                            {shop.hasViber ? ' (Viber)' : ''}
                            {shop.hasWhatsApp ? ' (WhatsApp)' : ''}
                          </p>
                        )}
                        {shop.dailyOffer && (
                          <p className="mt-1 rounded-lg border border-[#B45309]/25 bg-white px-2.5 py-1.5 text-xs text-[#141E19]">
                            {shop.dailyOffer}
                          </p>
                        )}
                        <div className="mt-2 flex flex-wrap items-center gap-2">
                          {shop.photoDataUrl && (
                            <img
                              src={shop.photoDataUrl}
                              alt={shop.name}
                              referrerPolicy="no-referrer"
                              className="h-16 w-24 rounded-lg border border-[#DDE3DA] object-cover"
                            />
                          )}
                          {(() => {
                            const safeSite = normalizeWebsiteUrl(shop.websiteUrl);
                            return safeSite ? (
                              <a
                                href={safeSite}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 rounded-lg border border-[#DDE3DA] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#134E3A] hover:underline"
                              >
                                <Globe className="h-3 w-3" aria-hidden="true" />
                                <span>{safeSite.replace(/^https?:\/\//, '').slice(0, 32)}</span>
                                <ExternalLink className="h-2.5 w-2.5" aria-hidden="true" />
                              </a>
                            ) : null;
                          })()}
                          {parseVideoSource(shop.videoUrl) && (
                            <span className="inline-flex items-center gap-1 rounded-lg border border-[#7C3AED]/30 bg-white px-2 py-1 text-[11px] font-semibold text-[#6D28D9]">
                              <Film className="h-3 w-3" aria-hidden="true" />
                              Video
                            </span>
                          )}
                          <span className="inline-flex items-center gap-1 rounded-lg border border-[#DDE3DA] bg-white px-2 py-1 text-[11px] font-medium text-[#5C6B63]">
                            {shop.allowMessages === false ? (
                              <>
                                <MessageSquareOff className="h-3 w-3" aria-hidden="true" />
                                OFF
                              </>
                            ) : (
                              <>
                                <MessageCircle className="h-3 w-3 text-[#134E3A]" aria-hidden="true" />
                                ON
                              </>
                            )}
                          </span>
                        </div>
                      </div>

                      {onDeleteShop && (
                        <button
                          type="button"
                          disabled={busyId === shop.id}
                          onClick={async () => {
                            setBusyId(shop.id);
                            try {
                              await onDeleteShop(shop.id);
                            } finally {
                              setBusyId(null);
                            }
                          }}
                          className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 self-start rounded-xl border border-[#FCA5A5] bg-white px-3 text-xs font-semibold text-[#991B1B] hover:bg-[#FEF2F2] disabled:opacity-45"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          {m.admin.deleteBtn}
                        </button>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#DDE3DA] pt-3">
                      <div className="flex items-center gap-2">
                        <label
                          htmlFor={`dur-${shop.id}`}
                          className="text-xs font-semibold text-[#47554E] whitespace-nowrap"
                        >
                          {m.admin.adDurationLabel}:
                        </label>
                        <select
                          id={`dur-${shop.id}`}
                          value={selectedDuration}
                          onChange={(e) =>
                            setDurationByShop((prev) => ({
                              ...prev,
                              [shop.id]: Number(e.target.value),
                            }))
                          }
                          className="min-h-[38px] rounded-xl border border-[#DDE3DA] bg-white px-2.5 text-xs font-semibold text-[#141E19]"
                        >
                          {m.admin.durationOptions.map((opt) => (
                            <option key={opt.days} value={opt.days}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={busyId === shop.id}
                          onClick={async () => {
                            setBusyId(shop.id);
                            try {
                              await onModerateShopAd(shop.id, 'approved', selectedDuration);
                            } finally {
                              setBusyId(null);
                            }
                          }}
                          className="inline-flex min-h-[38px] items-center gap-1 rounded-xl bg-[#134E3A] px-3 text-xs font-semibold text-white hover:bg-[#0F3F2F] disabled:opacity-45"
                        >
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          {m.admin.approveBtn}
                        </button>
                        <button
                          type="button"
                          disabled={busyId === shop.id || st === 'rejected'}
                          onClick={async () => {
                            setBusyId(shop.id);
                            try {
                              await onModerateShopAd(shop.id, 'rejected', 0);
                            } finally {
                              setBusyId(null);
                            }
                          }}
                          className="inline-flex min-h-[38px] items-center gap-1 rounded-xl border border-[#FCA5A5] bg-white px-3 text-xs font-semibold text-[#991B1B] hover:bg-[#FEF2F2] disabled:opacity-45"
                        >
                          {m.admin.rejectBtn}
                        </button>
                      </div>
                    </div>

                    {/* Admin-Only VIP Top Banner Control Strip (Per-Country, Max 5) */}
                    {onSetShopVipBanner && (
                      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#F59E0B]/35 bg-[#FFFBEB] px-3 py-2.5">
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span className="inline-flex items-center gap-1 font-bold text-[#92400E]">
                            <Crown className="h-3.5 w-3.5 text-[#D97706]" aria-hidden="true" />
                            {lang === 'sr' ? 'VIP baner' : 'VIP banner'}
                          </span>
                          <span
                            className={`rounded-md px-1.5 py-0.5 text-[11px] font-bold tabular-nums ${
                              countryVipFull
                                ? 'bg-[#FEE2E2] text-[#991B1B]'
                                : 'bg-white text-[#92400E] border border-[#FCD34D]'
                            }`}
                          >
                            {shopCountryCode}: {countryVipUsed}/{MAX_VIP_SHOPS_PER_COUNTRY}
                          </span>
                          {vipClicks > 0 && (
                            <span className="text-[11px] font-semibold text-[#78350F] tabular-nums">
                              · {vipClicks} {lang === 'sr' ? 'klikova' : 'clicks'}
                            </span>
                          )}
                          {st !== 'approved' && (
                            <span className="text-[11px] text-[#92400E]">
                              ({lang === 'sr' ? 'prvo odobri oglas' : 'approve ad first'})
                            </span>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <select
                            aria-label={lang === 'sr' ? 'Trajanje VIP banera' : 'VIP banner duration'}
                            value={selectedVipDays}
                            onChange={(e) =>
                              setVipDaysByShop((prev) => ({
                                ...prev,
                                [shop.id]: Number(e.target.value),
                              }))
                            }
                            className="min-h-[34px] rounded-lg border border-[#FCD34D] bg-white px-2 text-xs font-semibold text-[#141E19]"
                          >
                            <option value={7}>{lang === 'sr' ? '7 dana' : '7 days'}</option>
                            <option value={15}>{lang === 'sr' ? '15 dana' : '15 days'}</option>
                            <option value={30}>{lang === 'sr' ? '30 dana' : '30 days'}</option>
                            <option value={90}>{lang === 'sr' ? '90 dana' : '90 days'}</option>
                          </select>

                          <button
                            type="button"
                            disabled={busyId === shop.id || st !== 'approved' || countryVipFull}
                            title={
                              countryVipFull
                                ? lang === 'sr'
                                  ? `Popunjeno svih ${MAX_VIP_SHOPS_PER_COUNTRY}/${MAX_VIP_SHOPS_PER_COUNTRY} VIP mesta za ${shopCountryCode}.`
                                  : `All ${MAX_VIP_SHOPS_PER_COUNTRY}/${MAX_VIP_SHOPS_PER_COUNTRY} VIP slots filled for ${shopCountryCode}.`
                                : undefined
                            }
                            onClick={async () => {
                              setVipError(null);
                              setBusyId(shop.id);
                              try {
                                await onSetShopVipBanner(shop.id, true, selectedVipDays);
                              } catch (err) {
                                setVipError(
                                  err instanceof Error
                                    ? err.message
                                    : lang === 'sr'
                                      ? 'Nije moguće aktivirati VIP baner.'
                                      : 'Could not activate VIP banner.'
                                );
                              } finally {
                                setBusyId(null);
                              }
                            }}
                            className="inline-flex min-h-[34px] items-center gap-1 rounded-lg bg-[#D97706] px-3 text-xs font-bold text-white hover:bg-[#B45309] disabled:opacity-45"
                          >
                            <Crown className="h-3.5 w-3.5" aria-hidden="true" />
                            {isVipActive
                              ? lang === 'sr'
                                ? 'Produži VIP'
                                : 'Extend VIP'
                              : lang === 'sr'
                                ? 'Aktiviraj VIP'
                                : 'Activate VIP'}
                          </button>

                          {isVipActive && (
                            <button
                              type="button"
                              disabled={busyId === shop.id}
                              onClick={async () => {
                                setVipError(null);
                                setBusyId(shop.id);
                                try {
                                  await onSetShopVipBanner(shop.id, false, 0);
                                } catch (err) {
                                  setVipError(
                                    err instanceof Error
                                      ? err.message
                                      : lang === 'sr'
                                        ? 'Greška pri isključivanju VIP banera.'
                                        : 'Error disabling VIP banner.'
                                  );
                                } finally {
                                  setBusyId(null);
                                }
                              }}
                              className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-[#FCA5A5] bg-white px-2.5 text-xs font-semibold text-[#991B1B] hover:bg-[#FEF2F2] disabled:opacity-45"
                            >
                              {lang === 'sr' ? 'Isključi VIP' : 'Disable VIP'}
                            </button>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* TAB: CLASSIFIED AD REPORTS (PREVARA / ZABRANJENA OPREMA) + 45-DAY DELETED ADS ARCHIVE */}
        {tab === 'reports' && (
          <div className="space-y-6">
            {/* Section 1: Incoming Reports */}
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="flex items-center gap-1.5 font-display text-sm font-bold text-[#141E19]">
                  <Flag className="h-4 w-4 text-[#991B1B]" aria-hidden="true" />
                  {lang === 'sr'
                    ? `Prijave oglasa (${sortedClassifiedReports.length})`
                    : `Reported Classified Ads (${sortedClassifiedReports.length})`}
                </h3>
              </div>

              {sortedClassifiedReports.length === 0 ? (
                <p className="rounded-xl border border-dashed border-[#DDE3DA] bg-[#F7F8F5] p-4 text-xs text-[#5C6B63]">
                  {lang === 'sr'
                    ? 'Trenutno nema prijava za prevaru ili zabranjenu opremu.'
                    : 'No classified ad reports at this time.'}
                </p>
              ) : (
                sortedClassifiedReports.map((rep) => {
                  const isAlreadyArchived = archivedAdIdSet.has(rep.adId);
                  const statusCls =
                    rep.status === 'open'
                      ? 'bg-[#FEE2E2] text-[#991B1B]'
                      : rep.status === 'resolved'
                        ? 'bg-[#ECFDF5] text-[#065F46]'
                        : 'bg-[#EEF2EC] text-[#47554E]';
                  const statusText =
                    lang === 'sr'
                      ? rep.status === 'open'
                        ? 'Otvorena prijava'
                        : rep.status === 'resolved'
                          ? 'Rešeno'
                          : 'Odbačeno'
                      : rep.status;

                  return (
                    <div
                      key={rep.id}
                      className="rounded-2xl border border-[#DDE3DA] bg-[#F7F8F5] p-4 space-y-2.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${statusCls}`}>
                            {statusText}
                          </span>
                          <span className="rounded-md bg-[#FEF3C7] px-2 py-0.5 text-[11px] font-bold text-[#92400E]">
                            {reportReasonLabel(rep.reason)}
                          </span>
                          {rep.createdAtIso && (
                            <span className="text-[11px] text-[#5C6B63]">
                              {new Date(rep.createdAtIso).toLocaleString(locale)}
                            </span>
                          )}
                        </div>
                        <span className="font-mono text-[10px] text-[#5C6B63]">#{rep.adId}</span>
                      </div>

                      <div>
                        <p className="font-display text-sm font-bold text-[#141E19]">{rep.adTitle}</p>
                        <p className="text-xs text-[#47554E]">
                          {lang === 'sr' ? 'Oglašivač' : 'Seller'}: <strong>{rep.adAuthorName}</strong> ·{' '}
                          {lang === 'sr' ? 'Prijavio' : 'Reported by'}: <strong>{rep.reporterName}</strong>
                        </p>
                        {rep.details && (
                          <p className="mt-1.5 rounded-xl border border-[#DDE3DA] bg-white px-3 py-2 text-xs text-[#3F4D45]">
                            {rep.details}
                          </p>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        {onSoftDeleteClassifiedAd && !isAlreadyArchived && (
                          <button
                            type="button"
                            disabled={busyId === rep.id}
                            onClick={async () => {
                              setBusyId(rep.id);
                              try {
                                await onSoftDeleteClassifiedAd(rep.adId);
                                if (onUpdateClassifiedReportStatus && rep.status === 'open') {
                                  await onUpdateClassifiedReportStatus(rep.id, 'resolved');
                                }
                              } finally {
                                setBusyId(null);
                              }
                            }}
                            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-[#991B1B] px-3 text-xs font-semibold text-white hover:bg-[#7F1D1D] disabled:opacity-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            {lang === 'sr' ? 'Ukloni oglas (arhiva 45d)' : 'Remove ad (45d archive)'}
                          </button>
                        )}
                        {isAlreadyArchived && (
                          <span className="inline-flex items-center gap-1 rounded-lg bg-[#EEF2EC] px-2.5 py-1 text-[11px] font-semibold text-[#134E3A]">
                            <Archive className="h-3.5 w-3.5" aria-hidden="true" />
                            {lang === 'sr' ? 'Oglas uklonjen (u arhivi 45d)' : 'Ad removed (in 45d archive)'}
                          </span>
                        )}
                        {onUpdateClassifiedReportStatus && rep.status === 'open' && (
                          <>
                            <button
                              type="button"
                              disabled={busyId === rep.id}
                              onClick={async () => {
                                setBusyId(rep.id);
                                try {
                                  await onUpdateClassifiedReportStatus(rep.id, 'resolved');
                                } finally {
                                  setBusyId(null);
                                }
                              }}
                              className="inline-flex min-h-[36px] items-center gap-1 rounded-xl bg-[#134E3A] px-3 text-xs font-semibold text-white hover:bg-[#0F3F2F] disabled:opacity-50"
                            >
                              <Check className="h-3.5 w-3.5" aria-hidden="true" />
                              {lang === 'sr' ? 'Označi rešeno' : 'Mark resolved'}
                            </button>
                            <button
                              type="button"
                              disabled={busyId === rep.id}
                              onClick={async () => {
                                setBusyId(rep.id);
                                try {
                                  await onUpdateClassifiedReportStatus(rep.id, 'dismissed');
                                } finally {
                                  setBusyId(null);
                                }
                              }}
                              className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-[#DDE3DA] bg-white px-3 text-xs font-semibold text-[#47554E] hover:bg-[#EEF2EC] disabled:opacity-50"
                            >
                              {lang === 'sr' ? 'Odbaci prijavu' : 'Dismiss'}
                            </button>
                          </>
                        )}
                        {onDeleteClassifiedReport && (
                          <button
                            type="button"
                            disabled={busyId === rep.id}
                            onClick={async () => {
                              setBusyId(rep.id);
                              try {
                                await onDeleteClassifiedReport(rep.id);
                              } finally {
                                setBusyId(null);
                              }
                            }}
                            className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-[#FCA5A5] bg-white px-2.5 text-xs font-semibold text-[#991B1B] hover:bg-[#FEF2F2] disabled:opacity-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            {m.admin.deleteBtn}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Section 1B: Incoming Company Ad Reports */}
            <div className="space-y-3 border-t border-[#DDE3DA] pt-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="flex items-center gap-1.5 font-display text-sm font-bold text-[#141E19]">
                  <Store className="h-4 w-4 text-[#991B1B]" aria-hidden="true" />
                  {lang === 'sr'
                    ? `Prijave oglasa firmi (${sortedShopReports.length})`
                    : `Reported Company Ads (${sortedShopReports.length})`}
                </h3>
              </div>

              {sortedShopReports.length === 0 ? (
                <p className="rounded-xl border border-dashed border-[#DDE3DA] bg-[#F7F8F5] p-4 text-xs text-[#5C6B63]">
                  {lang === 'sr'
                    ? 'Trenutno nema prijava za oglase firmi.'
                    : 'No company ad reports at this time.'}
                </p>
              ) : (
                sortedShopReports.map((rep) => {
                  const shopStillExists = shops.some((s) => s.id === rep.shopId);
                  const statusCls =
                    rep.status === 'open'
                      ? 'bg-[#FEE2E2] text-[#991B1B]'
                      : rep.status === 'resolved'
                        ? 'bg-[#ECFDF5] text-[#065F46]'
                        : 'bg-[#EEF2EC] text-[#47554E]';
                  const statusText =
                    lang === 'sr'
                      ? rep.status === 'open'
                        ? 'Otvorena prijava'
                        : rep.status === 'resolved'
                          ? 'Rešeno'
                          : 'Odbačeno'
                      : rep.status;

                  return (
                    <div
                      key={rep.id}
                      className="rounded-2xl border border-[#DDE3DA] bg-[#F7F8F5] p-4 space-y-2.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${statusCls}`}>
                            {statusText}
                          </span>
                          <span className="rounded-md bg-[#FEF3C7] px-2 py-0.5 text-[11px] font-bold text-[#92400E]">
                            {shopReportReasonLabel(rep.reason)}
                          </span>
                          {rep.createdAtIso && (
                            <span className="text-[11px] text-[#5C6B63]">
                              {new Date(rep.createdAtIso).toLocaleString(locale)}
                            </span>
                          )}
                        </div>
                        <span className="font-mono text-[10px] text-[#5C6B63]">#{rep.shopId}</span>
                      </div>

                      <div>
                        <p className="font-display text-sm font-bold text-[#141E19]">
                          {rep.shopName}
                          {rep.shopTaxId ? (
                            <span className="ml-2 font-mono text-xs font-medium text-[#134E3A]">
                              PIB/MB: {rep.shopTaxId}
                            </span>
                          ) : null}
                        </p>
                        <p className="text-xs text-[#47554E]">
                          {lang === 'sr' ? 'Prijavio' : 'Reported by'}: <strong>{rep.reporterName}</strong>
                        </p>
                        {rep.details && (
                          <p className="mt-1.5 rounded-xl border border-[#DDE3DA] bg-white px-3 py-2 text-xs text-[#3F4D45]">
                            {rep.details}
                          </p>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        {shopStillExists && (
                          <button
                            type="button"
                            disabled={busyId === rep.id}
                            onClick={async () => {
                              setBusyId(rep.id);
                              try {
                                await onModerateShopAd(rep.shopId, 'rejected', 0);
                                if (onUpdateShopReportStatus && rep.status === 'open') {
                                  await onUpdateShopReportStatus(rep.id, 'resolved');
                                }
                              } finally {
                                setBusyId(null);
                              }
                            }}
                            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-[#B45309] px-3 text-xs font-semibold text-white hover:bg-[#92400E] disabled:opacity-50"
                          >
                            {lang === 'sr' ? 'Suspenduj firmu' : 'Suspend company'}
                          </button>
                        )}
                        {onDeleteShop && shopStillExists && (
                          <button
                            type="button"
                            disabled={busyId === rep.id}
                            onClick={async () => {
                              setBusyId(rep.id);
                              try {
                                await onDeleteShop(rep.shopId);
                                if (onUpdateShopReportStatus && rep.status === 'open') {
                                  await onUpdateShopReportStatus(rep.id, 'resolved');
                                }
                              } finally {
                                setBusyId(null);
                              }
                            }}
                            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-[#991B1B] px-3 text-xs font-semibold text-white hover:bg-[#7F1D1D] disabled:opacity-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            {lang === 'sr' ? 'Obriši firmu' : 'Delete company'}
                          </button>
                        )}
                        {onUpdateShopReportStatus && rep.status === 'open' && (
                          <>
                            <button
                              type="button"
                              disabled={busyId === rep.id}
                              onClick={async () => {
                                setBusyId(rep.id);
                                try {
                                  await onUpdateShopReportStatus(rep.id, 'resolved');
                                } finally {
                                  setBusyId(null);
                                }
                              }}
                              className="inline-flex min-h-[36px] items-center gap-1 rounded-xl bg-[#134E3A] px-3 text-xs font-semibold text-white hover:bg-[#0F3F2F] disabled:opacity-50"
                            >
                              <Check className="h-3.5 w-3.5" aria-hidden="true" />
                              {lang === 'sr' ? 'Označi rešeno' : 'Mark resolved'}
                            </button>
                            <button
                              type="button"
                              disabled={busyId === rep.id}
                              onClick={async () => {
                                setBusyId(rep.id);
                                try {
                                  await onUpdateShopReportStatus(rep.id, 'dismissed');
                                } finally {
                                  setBusyId(null);
                                }
                              }}
                              className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-[#DDE3DA] bg-white px-3 text-xs font-semibold text-[#47554E] hover:bg-[#EEF2EC] disabled:opacity-50"
                            >
                              {lang === 'sr' ? 'Odbaci prijavu' : 'Dismiss'}
                            </button>
                          </>
                        )}
                        {onDeleteShopReport && (
                          <button
                            type="button"
                            disabled={busyId === rep.id}
                            onClick={async () => {
                              setBusyId(rep.id);
                              try {
                                await onDeleteShopReport(rep.id);
                              } finally {
                                setBusyId(null);
                              }
                            }}
                            className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-[#FCA5A5] bg-white px-2.5 text-xs font-semibold text-[#991B1B] hover:bg-[#FEF2F2] disabled:opacity-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            {m.admin.deleteBtn}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Section 1C: Incoming Competition Reports */}
            <div className="space-y-3 border-t border-[#DDE3DA] pt-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="flex items-center gap-1.5 font-display text-sm font-bold text-[#141E19]">
                  <Trophy className="h-4 w-4 text-[#991B1B]" aria-hidden="true" />
                  {lang === 'sr'
                    ? `Prijave takmičenja (${sortedCompetitionReports.length})`
                    : `Reported Competitions (${sortedCompetitionReports.length})`}
                </h3>
              </div>

              {sortedCompetitionReports.length === 0 ? (
                <p className="rounded-xl border border-dashed border-[#DDE3DA] bg-[#F7F8F5] p-4 text-xs text-[#5C6B63]">
                  {lang === 'sr'
                    ? 'Trenutno nema prijava za takmičenja i kupove.'
                    : 'No competition reports at this time.'}
                </p>
              ) : (
                sortedCompetitionReports.map((rep) => {
                  const compStillExists = competitions.some((cItem) => cItem.id === rep.compId);
                  const statusCls =
                    rep.status === 'open'
                      ? 'bg-[#FEE2E2] text-[#991B1B]'
                      : rep.status === 'resolved'
                        ? 'bg-[#ECFDF5] text-[#065F46]'
                        : 'bg-[#EEF2EC] text-[#47554E]';
                  const statusText =
                    lang === 'sr'
                      ? rep.status === 'open'
                        ? 'Otvorena prijava'
                        : rep.status === 'resolved'
                          ? 'Rešeno'
                          : 'Odbačeno'
                      : rep.status;

                  return (
                    <div
                      key={rep.id}
                      className="rounded-2xl border border-[#DDE3DA] bg-[#F7F8F5] p-4 space-y-2.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${statusCls}`}>
                            {statusText}
                          </span>
                          <span className="rounded-md bg-[#FEF3C7] px-2 py-0.5 text-[11px] font-bold text-[#92400E]">
                            {competitionReportReasonLabel(rep.reason)}
                          </span>
                          {rep.createdAtIso && (
                            <span className="text-[11px] text-[#5C6B63]">
                              {new Date(rep.createdAtIso).toLocaleString(locale)}
                            </span>
                          )}
                        </div>
                        <span className="font-mono text-[10px] text-[#5C6B63]">#{rep.compId}</span>
                      </div>

                      <div>
                        <p className="font-display text-sm font-bold text-[#141E19]">
                          {rep.compTitle}
                        </p>
                        <p className="text-xs text-[#47554E]">
                          {ui.organizer}: <strong>{rep.organizerName}</strong> ·{' '}
                          {lang === 'sr' ? 'Prijavio' : 'Reported by'}:{' '}
                          <strong>{rep.reporterName}</strong>
                        </p>
                        {rep.details && (
                          <p className="mt-1.5 rounded-xl border border-[#DDE3DA] bg-white px-3 py-2 text-xs text-[#3F4D45]">
                            {rep.details}
                          </p>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        {compStillExists && (
                          <button
                            type="button"
                            disabled={busyId === rep.id}
                            onClick={async () => {
                              setBusyId(rep.id);
                              try {
                                await onModerateCompetition(rep.compId, 'rejected');
                                if (onUpdateCompetitionReportStatus && rep.status === 'open') {
                                  await onUpdateCompetitionReportStatus(rep.id, 'resolved');
                                }
                              } finally {
                                setBusyId(null);
                              }
                            }}
                            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-[#B45309] px-3 text-xs font-semibold text-white hover:bg-[#92400E] disabled:opacity-50"
                          >
                            {lang === 'sr' ? 'Suspenduj takmičenje' : 'Suspend event'}
                          </button>
                        )}
                        {onDeleteCompetition && compStillExists && (
                          <button
                            type="button"
                            disabled={busyId === rep.id}
                            onClick={async () => {
                              setBusyId(rep.id);
                              try {
                                await onDeleteCompetition(rep.compId);
                                if (onUpdateCompetitionReportStatus && rep.status === 'open') {
                                  await onUpdateCompetitionReportStatus(rep.id, 'resolved');
                                }
                              } finally {
                                setBusyId(null);
                              }
                            }}
                            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-[#991B1B] px-3 text-xs font-semibold text-white hover:bg-[#7F1D1D] disabled:opacity-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            {lang === 'sr' ? 'Obriši takmičenje' : 'Delete event'}
                          </button>
                        )}
                        {onUpdateCompetitionReportStatus && rep.status === 'open' && (
                          <>
                            <button
                              type="button"
                              disabled={busyId === rep.id}
                              onClick={async () => {
                                setBusyId(rep.id);
                                try {
                                  await onUpdateCompetitionReportStatus(rep.id, 'resolved');
                                } finally {
                                  setBusyId(null);
                                }
                              }}
                              className="inline-flex min-h-[36px] items-center gap-1 rounded-xl bg-[#134E3A] px-3 text-xs font-semibold text-white hover:bg-[#0F3F2F] disabled:opacity-50"
                            >
                              <Check className="h-3.5 w-3.5" aria-hidden="true" />
                              {lang === 'sr' ? 'Označi rešeno' : 'Mark resolved'}
                            </button>
                            <button
                              type="button"
                              disabled={busyId === rep.id}
                              onClick={async () => {
                                setBusyId(rep.id);
                                try {
                                  await onUpdateCompetitionReportStatus(rep.id, 'dismissed');
                                } finally {
                                  setBusyId(null);
                                }
                              }}
                              className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-[#DDE3DA] bg-white px-3 text-xs font-semibold text-[#47554E] hover:bg-[#EEF2EC] disabled:opacity-50"
                            >
                              {lang === 'sr' ? 'Odbaci prijavu' : 'Dismiss'}
                            </button>
                          </>
                        )}
                        {onDeleteCompetitionReport && (
                          <button
                            type="button"
                            disabled={busyId === rep.id}
                            onClick={async () => {
                              setBusyId(rep.id);
                              try {
                                await onDeleteCompetitionReport(rep.id);
                              } finally {
                                setBusyId(null);
                              }
                            }}
                            className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-[#FCA5A5] bg-white px-2.5 text-xs font-semibold text-[#991B1B] hover:bg-[#FEF2F2] disabled:opacity-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            {m.admin.deleteBtn}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Section 2: 45-Day Soft-Deleted Classified Ads Archive */}
            <div className="space-y-3 border-t border-[#DDE3DA] pt-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="flex items-center gap-1.5 font-display text-sm font-bold text-[#141E19]">
                  <Archive className="h-4 w-4 text-[#134E3A]" aria-hidden="true" />
                  {lang === 'sr'
                    ? `Arhiva obrisanih oglasa — čuvanje 45 dana u Firebase (${sortedArchivedClassifieds.length})`
                    : `Deleted Ads Archive — 45-Day Firebase Retention (${sortedArchivedClassifieds.length})`}
                </h3>
              </div>

              {sortedArchivedClassifieds.length === 0 ? (
                <p className="rounded-xl border border-dashed border-[#DDE3DA] bg-[#F7F8F5] p-4 text-xs text-[#5C6B63]">
                  {lang === 'sr'
                    ? 'Nema obrisanih oglasa u 45-dnevnoj arhivi.'
                    : 'No soft-deleted ads currently in the 45-day archive.'}
                </p>
              ) : (
                sortedArchivedClassifieds.map((ad) => {
                  const retainMs = ad.retainUntilIso ? Date.parse(ad.retainUntilIso) : NaN;
                  const daysLeft = Number.isNaN(retainMs)
                    ? 45
                    : Math.ceil((retainMs - Date.now()) / (24 * 60 * 60 * 1000));
                  const isExpired = !Number.isNaN(retainMs) && retainMs <= Date.now();

                  return (
                    <div
                      key={ad.id}
                      className="flex flex-col gap-2.5 rounded-2xl border border-[#DDE3DA] bg-white p-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-bold ${
                              isExpired
                                ? 'bg-[#FEE2E2] text-[#991B1B]'
                                : 'bg-[#EEF2EC] text-[#134E3A]'
                            }`}
                          >
                            <Clock className="h-3 w-3" aria-hidden="true" />
                            {isExpired
                              ? lang === 'sr'
                                ? 'Isteklo 45 dana — spremno za trajno brisanje'
                                : '45 days elapsed — ready to purge'
                              : lang === 'sr'
                                ? `Čuva se u Firebase još ${Math.max(1, daysLeft)} dana`
                                : `Retained in Firebase for ${Math.max(1, daysLeft)} more days`}
                          </span>
                          <span className="font-mono text-[10px] text-[#5C6B63]">#{ad.id}</span>
                        </div>
                        <p className="font-display text-sm font-bold text-[#141E19]">{ad.title}</p>
                        <p className="text-xs text-[#47554E]">
                          {ad.authorName} · {ad.phone} ·{' '}
                          {ad.priceRsd > 0 ? `${ad.priceRsd} ${ad.currency}` : 'Po dogovoru'}
                          {ad.city ? ` · ${ad.city}` : ''}
                        </p>
                        <p className="text-[11px] text-[#5C6B63]">
                          {lang === 'sr' ? 'Obrisan' : 'Deleted'}:{' '}
                          {ad.deletedAtIso ? new Date(ad.deletedAtIso).toLocaleDateString(locale) : '—'} ·{' '}
                          {lang === 'sr' ? 'Čuva se do' : 'Retained until'}:{' '}
                          {ad.retainUntilIso ? new Date(ad.retainUntilIso).toLocaleDateString(locale) : '—'}
                        </p>
                      </div>

                      {isExpired && onPurgeExpiredClassified && (
                        <button
                          type="button"
                          disabled={busyId === ad.id}
                          onClick={async () => {
                            setBusyId(ad.id);
                            try {
                              await onPurgeExpiredClassified(ad.id);
                            } finally {
                              setBusyId(null);
                            }
                          }}
                          className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-xl bg-[#991B1B] px-3 text-xs font-semibold text-white hover:bg-[#7F1D1D] disabled:opacity-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          {lang === 'sr' ? 'Trajno obriši' : 'Purge permanently'}
                        </button>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {/* TAB: ASSOCIATIONS APPROVAL */}
        {tab === 'clubs' && (
          <div className="space-y-3">
            {sortedAssociations.length === 0 ? (
              <p className="rounded-xl border border-dashed border-[#DDE3DA] bg-[#F7F8F5] p-5 text-xs text-[#5C6B63]">
                {m.admin.noItemsPending}
              </p>
            ) : (
              sortedAssociations.map((assoc) => {
                const st = assoc.approvalStatus || 'approved';
                const badge = STATUS_LABELS[st];
                return (
                  <div
                    key={assoc.id}
                    className="flex flex-col gap-3 rounded-2xl border border-[#DDE3DA] bg-[#F7F8F5] p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${badge.cls}`}>
                          {badge.label}
                        </span>
                        <span className="text-xs text-[#5C6B63]">
                          {assoc.countryCode ? `${assoc.countryCode} · ` : ''}
                          {assoc.river} · {assoc.city}
                        </span>
                        {assoc.legalDeclarationAccepted && (
                          <span className="rounded-md bg-[#ECFDF5] px-2 py-0.5 text-[10px] font-bold text-[#065F46]">
                            Pravna izjava ✓
                          </span>
                        )}
                      </div>
                      <h3 className="mt-1 font-display text-sm font-bold text-[#141E19]">
                        {assoc.name}
                      </h3>
                      {(assoc.managementZone || assoc.email || assoc.phone) && (
                        <p className="mt-0.5 text-xs text-[#36443D]">
                          {[
                            assoc.managementZone,
                            assoc.email,
                            assoc.phone ? `${ui.telPrefix}: ${assoc.phone}` : '',
                          ]
                            .filter(Boolean)
                            .join(' · ')}
                        </p>
                      )}
                      {assoc.description && (
                        <p className="mt-0.5 text-xs text-[#47554E]">{assoc.description}</p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        disabled={busyId === assoc.id || st === 'approved'}
                        onClick={async () => {
                          setBusyId(assoc.id);
                          try {
                            await onModerateAssociation(assoc.id, 'approved');
                          } finally {
                            setBusyId(null);
                          }
                        }}
                        className="inline-flex min-h-[38px] items-center gap-1 rounded-xl bg-[#134E3A] px-3 text-xs font-semibold text-white hover:bg-[#0F3F2F] disabled:opacity-45"
                      >
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        {m.admin.approveBtn}
                      </button>
                      <button
                        type="button"
                        disabled={busyId === assoc.id || st === 'rejected'}
                        onClick={async () => {
                          setBusyId(assoc.id);
                          try {
                            await onModerateAssociation(assoc.id, 'rejected');
                          } finally {
                            setBusyId(null);
                          }
                        }}
                        className="inline-flex min-h-[38px] items-center gap-1 rounded-xl border border-[#FCA5A5] bg-white px-3 text-xs font-semibold text-[#991B1B] hover:bg-[#FEF2F2] disabled:opacity-45"
                      >
                        {m.admin.rejectBtn}
                      </button>
                      <button
                        type="button"
                        disabled={busyId === assoc.id || st === 'suspended'}
                        onClick={async () => {
                          setBusyId(assoc.id);
                          try {
                            await onModerateAssociation(assoc.id, 'suspended');
                          } finally {
                            setBusyId(null);
                          }
                        }}
                        className="inline-flex min-h-[38px] items-center gap-1 rounded-xl bg-[#374151] px-3 text-xs font-semibold text-white hover:bg-[#1F2937] disabled:opacity-45"
                      >
                        {suspendBtnLabel}
                      </button>
                      {onDeleteAssociation && (
                        <button
                          type="button"
                          disabled={busyId === assoc.id}
                          onClick={async () => {
                            setBusyId(assoc.id);
                            try {
                              await onDeleteAssociation(assoc.id);
                            } finally {
                              setBusyId(null);
                            }
                          }}
                          className="inline-flex min-h-[38px] items-center gap-1 rounded-xl border border-[#DC2626] bg-[#FEF2F2] px-3 text-xs font-semibold text-[#991B1B] hover:bg-[#FEE2E2] disabled:opacity-45"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          {m.classifieds.deleteBtn}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* TAB: NATIONAL FEDERATIONS & COMMERCIAL ORGANIZERS */}
        {tab === 'entities' && (
          <div className="space-y-5">
            {/* National Federations */}
            <div className="space-y-2.5">
              <h3 className="font-display text-sm font-bold text-[#141E19]">
                {lang === 'sr'
                  ? `Nacionalni savezi (${sortedFederations.length})`
                  : `National Federations (${sortedFederations.length})`}
              </h3>
              {sortedFederations.length === 0 ? (
                <p className="rounded-xl border border-dashed border-[#DDE3DA] bg-[#F7F8F5] p-4 text-xs text-[#5C6B63]">
                  {lang === 'sr'
                    ? 'Nema registrovanih nacionalnih saveza.'
                    : 'No national federations submitted yet.'}
                </p>
              ) : (
                sortedFederations.map((fed) => {
                  const st = fed.approvalStatus || 'pending';
                  const badge = STATUS_LABELS[st];
                  return (
                    <div
                      key={fed.id}
                      className="flex flex-col gap-3 rounded-2xl border border-[#DDE3DA] bg-[#F7F8F5] p-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${badge.cls}`}>
                            {badge.label}
                          </span>
                          <span className="rounded-md bg-[#EEF2EC] px-2 py-0.5 text-[10px] font-bold text-[#134E3A]">
                            {fed.countryCode} · {fed.city}
                          </span>
                          {fed.legalDeclarationAccepted && (
                            <span className="rounded-md bg-[#ECFDF5] px-2 py-0.5 text-[10px] font-bold text-[#065F46]">
                              Pravna izjava ✓
                            </span>
                          )}
                        </div>
                        <p className="font-display text-sm font-bold text-[#141E19]">
                          {fed.name} {fed.acronym ? `(${fed.acronym})` : ''}
                        </p>
                        <p className="text-xs text-[#36443D]">
                          Zastupnik: <strong>{fed.representativeName}</strong> · Reg. br.:{' '}
                          <span className="font-mono font-semibold">{fed.registrationNumber}</span>
                        </p>
                        <p className="text-xs text-[#5C6B63]">
                          {fed.address} · {fed.phone} · {fed.email}
                        </p>
                        <p className="text-[11px] text-[#47554E]">Zone: {fed.managedZones}</p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        {onModerateNationalFederation && (
                          <>
                            <button
                              type="button"
                              disabled={busyId === fed.id || st === 'approved'}
                              onClick={async () => {
                                setBusyId(fed.id);
                                try {
                                  await onModerateNationalFederation(fed.id, 'approved');
                                } finally {
                                  setBusyId(null);
                                }
                              }}
                              className="inline-flex min-h-[38px] items-center gap-1 rounded-xl bg-[#134E3A] px-3 text-xs font-semibold text-white hover:bg-[#0F3F2F] disabled:opacity-45"
                            >
                              <Check className="h-3.5 w-3.5" aria-hidden="true" />
                              {m.admin.approveBtn}
                            </button>
                            <button
                              type="button"
                              disabled={busyId === fed.id || st === 'rejected'}
                              onClick={async () => {
                                setBusyId(fed.id);
                                try {
                                  await onModerateNationalFederation(fed.id, 'rejected');
                                } finally {
                                  setBusyId(null);
                                }
                              }}
                              className="inline-flex min-h-[38px] items-center gap-1 rounded-xl border border-[#FCA5A5] bg-white px-3 text-xs font-semibold text-[#991B1B] hover:bg-[#FEF2F2] disabled:opacity-45"
                            >
                              {m.admin.rejectBtn}
                            </button>
                            <button
                              type="button"
                              disabled={busyId === fed.id || st === 'suspended'}
                              onClick={async () => {
                                setBusyId(fed.id);
                                try {
                                  await onModerateNationalFederation(fed.id, 'suspended');
                                } finally {
                                  setBusyId(null);
                                }
                              }}
                              className="inline-flex min-h-[38px] items-center gap-1 rounded-xl bg-[#374151] px-3 text-xs font-semibold text-white hover:bg-[#1F2937] disabled:opacity-45"
                            >
                              {suspendBtnLabel}
                            </button>
                          </>
                        )}
                        {onDeleteNationalFederation && (
                          <button
                            type="button"
                            disabled={busyId === fed.id}
                            onClick={async () => {
                              setBusyId(fed.id);
                              try {
                                await onDeleteNationalFederation(fed.id);
                              } finally {
                                setBusyId(null);
                              }
                            }}
                            className="inline-flex min-h-[38px] items-center gap-1 rounded-xl border border-[#DC2626] bg-[#FEF2F2] px-2.5 text-xs font-semibold text-[#991B1B] hover:bg-[#FEE2E2] disabled:opacity-45"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Commercial Organizers */}
            <div className="space-y-2.5 border-t border-[#DDE3DA] pt-4">
              <h3 className="font-display text-sm font-bold text-[#141E19]">
                {lang === 'sr'
                  ? `Organizatori komercijalnih revira i kupova (${sortedOrganizers.length})`
                  : `Commercial Fishery & Cup Organizers (${sortedOrganizers.length})`}
              </h3>
              {sortedOrganizers.length === 0 ? (
                <p className="rounded-xl border border-dashed border-[#DDE3DA] bg-[#F7F8F5] p-4 text-xs text-[#5C6B63]">
                  {lang === 'sr'
                    ? 'Nema registrovanih komercijalnih organizatora.'
                    : 'No commercial organizers submitted yet.'}
                </p>
              ) : (
                sortedOrganizers.map((org) => {
                  const st = org.approvalStatus || 'pending';
                  const badge = STATUS_LABELS[st];
                  return (
                    <div
                      key={org.id}
                      className="flex flex-col gap-3 rounded-2xl border border-[#DDE3DA] bg-[#F7F8F5] p-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${badge.cls}`}>
                            {badge.label}
                          </span>
                          <span className="rounded-md bg-[#FEF3C7] px-2 py-0.5 text-[10px] font-bold text-[#92400E]">
                            {org.countryCode} · {org.city}
                          </span>
                          {org.legalDeclarationAccepted && (
                            <span className="rounded-md bg-[#ECFDF5] px-2 py-0.5 text-[10px] font-bold text-[#065F46]">
                              Pravna izjava ✓
                            </span>
                          )}
                        </div>
                        <p className="font-display text-sm font-bold text-[#141E19]">
                          {org.organizationName} — {org.waterName}
                        </p>
                        <p className="text-xs text-[#36443D]">
                          Kontakt: <strong>{org.contactPerson}</strong>
                          {org.registrationNumber ? ` · PIB/MB: ${org.registrationNumber}` : ''}
                        </p>
                        <p className="text-xs text-[#5C6B63]">
                          {org.address} · {org.phone} · {org.email}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        {onModerateCommercialOrganizer && (
                          <>
                            <button
                              type="button"
                              disabled={busyId === org.id || st === 'approved'}
                              onClick={async () => {
                                setBusyId(org.id);
                                try {
                                  await onModerateCommercialOrganizer(org.id, 'approved');
                                } finally {
                                  setBusyId(null);
                                }
                              }}
                              className="inline-flex min-h-[38px] items-center gap-1 rounded-xl bg-[#134E3A] px-3 text-xs font-semibold text-white hover:bg-[#0F3F2F] disabled:opacity-45"
                            >
                              <Check className="h-3.5 w-3.5" aria-hidden="true" />
                              {m.admin.approveBtn}
                            </button>
                            <button
                              type="button"
                              disabled={busyId === org.id || st === 'rejected'}
                              onClick={async () => {
                                setBusyId(org.id);
                                try {
                                  await onModerateCommercialOrganizer(org.id, 'rejected');
                                } finally {
                                  setBusyId(null);
                                }
                              }}
                              className="inline-flex min-h-[38px] items-center gap-1 rounded-xl border border-[#FCA5A5] bg-white px-3 text-xs font-semibold text-[#991B1B] hover:bg-[#FEF2F2] disabled:opacity-45"
                            >
                              {m.admin.rejectBtn}
                            </button>
                            <button
                              type="button"
                              disabled={busyId === org.id || st === 'suspended'}
                              onClick={async () => {
                                setBusyId(org.id);
                                try {
                                  await onModerateCommercialOrganizer(org.id, 'suspended');
                                } finally {
                                  setBusyId(null);
                                }
                              }}
                              className="inline-flex min-h-[38px] items-center gap-1 rounded-xl bg-[#374151] px-3 text-xs font-semibold text-white hover:bg-[#1F2937] disabled:opacity-45"
                            >
                              {suspendBtnLabel}
                            </button>
                          </>
                        )}
                        {onDeleteCommercialOrganizer && (
                          <button
                            type="button"
                            disabled={busyId === org.id}
                            onClick={async () => {
                              setBusyId(org.id);
                              try {
                                await onDeleteCommercialOrganizer(org.id);
                              } finally {
                                setBusyId(null);
                              }
                            }}
                            className="inline-flex min-h-[38px] items-center gap-1 rounded-xl border border-[#DC2626] bg-[#FEF2F2] px-2.5 text-xs font-semibold text-[#991B1B] hover:bg-[#FEE2E2] disabled:opacity-45"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {/* TAB: COUNTRY FEATURED ADS & GOOGLE ADSENSE */}
        {tab === 'partners' && (
          <div className="space-y-4">
            <form
              onSubmit={handleCreateBanner}
              className="rounded-2xl border border-[#DDE3DA] bg-[#F7F8F5] p-4 space-y-3"
            >
              <div className="flex items-center gap-2">
                <Megaphone className="h-4 w-4 text-[#134E3A]" aria-hidden="true" />
                <h3 className="text-sm font-bold text-[#141E19]">{m.admin.bannerFormTitle}</h3>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-[#47554E]">
                    {m.admin.bannerSlotLabel}
                  </label>
                  <select
                    value={slotType}
                    onChange={(e) =>
                      setSlotType(e.target.value as 'brand_banner' | 'google_adsense')
                    }
                    className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-sm text-[#141E19]"
                  >
                    <option value="brand_banner">{ui.bannerBrandOption}</option>
                    <option value="google_adsense">{ui.bannerAdsenseOption}</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#47554E]">
                    {m.admin.bannerBrandLabel}
                  </label>
                  <input
                    type="text"
                    required
                    value={brandName}
                    onChange={(e) => setBrandName(e.target.value)}
                    placeholder="Shimano Europe / Carp Pro"
                    className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-sm text-[#141E19]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-[#47554E]">
                    {m.admin.bannerTitleLabel}
                  </label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Feeder & Carp Collection"
                    className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-sm text-[#141E19]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#47554E]">
                    {m.admin.bannerCountryLabel}
                  </label>
                  <select
                    value={countryTag}
                    onChange={(e) => setCountryTag(e.target.value)}
                    className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-sm font-semibold text-[#141E19]"
                  >
                    <option value="GLOBAL">{ui.globalOption}</option>
                    <option value="EU">{ui.euOption}</option>
                    {EUROPEAN_COUNTRIES.map((cItem) => (
                      <option key={cItem.code} value={cItem.code}>
                        {cItem.names[lang] || cItem.names.en} ({cItem.code})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {slotType === 'brand_banner' ? (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-[#47554E]">
                      {lang === 'sr' ? 'Pozicija prikaza banera' : 'Banner Placement'}
                    </label>
                    <select
                      value={bannerPlacement}
                      onChange={(e) => setBannerPlacement(e.target.value as SponsorBannerPlacement)}
                      className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-sm font-semibold text-[#141E19]"
                    >
                      <option value="global">
                        {lang === 'sr'
                          ? 'Globalni baner (Prognoza & donja traka)'
                          : 'Global Banner (Forecast & bottom bar)'}
                      </option>
                      <option value="commercial_waters">
                        {lang === 'sr'
                          ? 'Generalni sponzor — Komercijalne vode & Kupovi (vrh sekcije)'
                          : 'General Sponsor — Commercial Waters & Cups (top hero)'}
                      </option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#47554E]">
                      {m.admin.bannerSubtitleLabel}
                    </label>
                    <input
                      type="text"
                      value={subtitle}
                      onChange={(e) => setSubtitle(e.target.value)}
                      className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-sm text-[#141E19]"
                    />
                  </div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-semibold text-[#47554E]">
                        {m.admin.bannerUrlLabel}
                      </label>
                      <input
                        type="url"
                        value={targetUrl}
                        onChange={(e) => setTargetUrl(e.target.value)}
                        placeholder="https://..."
                        className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-sm text-[#141E19]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#47554E]">
                        Image URL (optional)
                      </label>
                      <input
                        type="url"
                        value={imageUrl}
                        onChange={(e) => setImageUrl(e.target.value)}
                        placeholder="https://..."
                        className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-sm text-[#141E19]"
                      />
                    </div>
                  </div>

                  {/* Sponsor Map Pin Fields */}
                  <div className="rounded-xl border border-[#DDE3DA] bg-white p-3 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <label className="inline-flex items-center gap-2 text-xs font-bold text-[#134E3A] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={sponsorShowOnMap}
                          onChange={(e) => setSponsorShowOnMap(e.target.checked)}
                          className="h-4 w-4 accent-[#134E3A]"
                        />
                        <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                        {lang === 'sr'
                          ? 'Prikaži sponzora kao pin na Mapi (radnja / firma)'
                          : 'Show sponsor as a pin on Map'}
                      </label>
                      <button
                        type="button"
                        disabled={geocodingSponsor || !sponsorCity.trim()}
                        onClick={handleGeocodeSponsor}
                        className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-[#134E3A]/35 bg-[#EEF2EC] px-2.5 text-[11px] font-semibold text-[#134E3A] hover:bg-[#DDE7DF] disabled:opacity-50"
                      >
                        <Search className="h-3 w-3" aria-hidden="true" />
                        {geocodingSponsor
                          ? '...'
                          : lang === 'sr'
                            ? 'Pronađi GPS po gradu'
                            : 'Auto-Geocode city'}
                      </button>
                    </div>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      <input
                        type="text"
                        value={sponsorCity}
                        onChange={(e) => setSponsorCity(e.target.value)}
                        placeholder={lang === 'sr' ? 'Grad / Mesto (npr. Novi Sad)' : 'City'}
                        className="min-h-[38px] rounded-lg border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs text-[#141E19]"
                      />
                      <input
                        type="text"
                        value={sponsorAddress}
                        onChange={(e) => setSponsorAddress(e.target.value)}
                        placeholder={lang === 'sr' ? 'Adresa (opciono)' : 'Address (optional)'}
                        className="min-h-[38px] rounded-lg border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs text-[#141E19]"
                      />
                    </div>
                    <input
                      type="text"
                      value={sponsorShortDesc}
                      onChange={(e) => setSponsorShortDesc(e.target.value)}
                      placeholder={
                        lang === 'sr'
                          ? 'Kratak opis na mapi (npr. Radno vreme, asortiman...)'
                          : 'Short map popup description'
                      }
                      className="min-h-[38px] w-full rounded-lg border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs text-[#141E19]"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={sponsorLat}
                        onChange={(e) => setSponsorLat(e.target.value)}
                        placeholder="Lat (45.255)"
                        className="min-h-[36px] rounded-lg border border-[#DDE3DA] bg-[#F7F8F5] px-3 font-mono text-xs text-[#141E19]"
                      />
                      <input
                        type="text"
                        value={sponsorLng}
                        onChange={(e) => setSponsorLng(e.target.value)}
                        placeholder="Lng (19.845)"
                        className="min-h-[36px] rounded-lg border border-[#DDE3DA] bg-[#F7F8F5] px-3 font-mono text-xs text-[#141E19]"
                      />
                    </div>
                  </div>
                </>
              ) : (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-[#47554E]">
                      {ui.adSenseClientLabel}
                    </label>
                    <input
                      type="text"
                      value={adClient}
                      onChange={(e) => setAdClient(e.target.value)}
                      placeholder="ca-pub-xxxxxxxxxxxxxxxx"
                      className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 font-mono text-sm text-[#141E19]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#47554E]">
                      {ui.adSenseSlotLabel}
                    </label>
                    <input
                      type="text"
                      value={adSlot}
                      onChange={(e) => setAdSlot(e.target.value)}
                      placeholder="1234567890"
                      className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 font-mono text-sm text-[#141E19]"
                    />
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={savingBanner}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-xl bg-[#134E3A] px-4 text-xs font-semibold text-white hover:bg-[#0F3F2F] disabled:opacity-60"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                {savingBanner ? ui.savingBanner : m.admin.bannerSaveBtn}
              </button>
            </form>

            {sponsorBanners.length > 0 && (
              <div className="space-y-2">
                {sponsorBanners.map((b) => (
                  <div
                    key={b.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#DDE3DA] bg-white px-4 py-3 text-xs"
                  >
                    <div className="flex flex-wrap items-center gap-1.5">
                      {b.placement === 'commercial_waters' && (
                        <span className="inline-flex items-center gap-1 rounded bg-[#FEF3C7] px-1.5 py-0.5 text-[10px] font-bold text-[#92400E]">
                          <Crown className="h-2.5 w-2.5" aria-hidden="true" />
                          {lang === 'sr' ? 'Generalni sponzor · Vode & Kupovi' : 'General Sponsor · Waters & Cups'}
                        </span>
                      )}
                      <span className="font-bold text-[#141E19]">{b.brandName}</span> — {b.title}{' '}
                      <span className="font-mono text-[#5C6B63]">
                        (
                        {b.slotType === 'google_adsense'
                          ? 'AdSense'
                          : getLocalizedCountryName(b.countryTag, lang) || b.countryTag || 'EU'}
                        )
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onToggleSponsorBanner(b.id, !b.isActive)}
                        className={`min-h-[34px] rounded-lg px-2.5 font-semibold ${
                          b.isActive
                            ? 'bg-[#ECFDF5] text-[#065F46]'
                            : 'bg-[#F7F8F5] text-[#5C6B63]'
                        }`}
                      >
                        {b.isActive ? ui.activeBanner : ui.pausedBanner}
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteSponsorBanner(b.id)}
                        aria-label={b.brandName}
                        className="inline-flex min-h-[34px] min-w-[34px] items-center justify-center rounded-lg text-[#5C6B63] hover:bg-[#FEE2E2] hover:text-[#991B1B]"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB: DELEGATED ADMINISTRATORS */}
        {tab === 'admins' && (
          <div className="space-y-4">
            <div className="rounded-2xl border border-[#DDE3DA] bg-[#F7F8F5] p-4 space-y-2">
              <h3 className="text-sm font-bold text-[#141E19]">{m.admin.adminsTitle}</h3>
              <p className="text-xs text-[#5C6B63]">{m.admin.adminsSubtitle}</p>

              <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#134E3A]/30 bg-white px-4 py-3 text-xs">
                <div>
                  <span className="font-bold text-[#134E3A]">{m.admin.primaryAdminLabel}</span>
                  <p className="font-mono text-sm font-bold text-[#141E19]">{SUPER_ADMIN_EMAIL}</p>
                </div>
                <span className="rounded-lg bg-[#ECFDF5] px-2.5 py-1 text-[11px] font-bold text-[#065F46]">
                  Owner
                </span>
              </div>
            </div>

            {delegatedAdmins.length > 0 && (
              <div className="space-y-2">
                {delegatedAdmins.map((entry) => (
                  <div
                    key={entry.email}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#DDE3DA] bg-white px-4 py-3 text-xs"
                  >
                    <div>
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-[#134E3A]">
                        {m.admin.delegatedAdminLabel}
                      </span>
                      <p className="font-mono text-sm font-bold text-[#141E19]">{entry.email}</p>
                      {entry.note && <p className="text-[#5C6B63]">{entry.note}</p>}
                    </div>
                    {isPrimaryAdmin && onRemoveDelegatedAdmin && (
                      <button
                        type="button"
                        disabled={busyId === entry.email}
                        onClick={async () => {
                          setBusyId(entry.email);
                          try {
                            await onRemoveDelegatedAdmin(entry.email);
                          } finally {
                            setBusyId(null);
                          }
                        }}
                        className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-[#FCA5A5] bg-white px-3 text-xs font-semibold text-[#991B1B] hover:bg-[#FEF2F2] disabled:opacity-45"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        {m.admin.removeAdminBtn}
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}

            {isPrimaryAdmin && onAddDelegatedAdmin ? (
              <form
                onSubmit={handleAddAdminSubmit}
                className="rounded-2xl border border-[#134E3A]/25 bg-white p-4 space-y-3"
              >
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="new-admin-email"
                      className="block text-xs font-semibold text-[#47554E]"
                    >
                      {m.admin.addAdminEmailLabel}
                    </label>
                    <input
                      id="new-admin-email"
                      type="email"
                      required
                      value={newAdminEmail}
                      onChange={(e) => setNewAdminEmail(e.target.value)}
                      placeholder={m.admin.addAdminEmailPlaceholder}
                      className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-sm text-[#141E19]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="new-admin-note"
                      className="block text-xs font-semibold text-[#47554E]"
                    >
                      {ui.noteLabel}
                    </label>
                    <input
                      id="new-admin-note"
                      type="text"
                      maxLength={120}
                      value={newAdminNote}
                      onChange={(e) => setNewAdminNote(e.target.value)}
                      placeholder={ui.notePlaceholder}
                      className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-sm text-[#141E19]"
                    />
                  </div>
                </div>

                {adminError && (
                  <p className="text-xs font-semibold text-[#991B1B]">{adminError}</p>
                )}
                {adminNotice && (
                  <p className="text-xs font-semibold text-[#065F46]">{adminNotice}</p>
                )}

                <button
                  type="submit"
                  disabled={busyId === 'add-admin'}
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-xl bg-[#134E3A] px-4 text-xs font-semibold text-white hover:bg-[#0F3F2F] disabled:opacity-60"
                >
                  <UserPlus className="h-4 w-4" aria-hidden="true" />
                  {m.admin.addAdminBtn}
                </button>
              </form>
            ) : (
              <p className="rounded-xl border border-dashed border-[#DDE3DA] bg-[#F7F8F5] p-4 text-xs text-[#5C6B63]">
                {m.admin.onlyPrimaryNotice}
              </p>
            )}
          </div>
        )}

        {/* TAB: AI MODERATION LOGS */}
        {tab === 'ai_mod' && (
          <div className="space-y-3">
            <div className="rounded-xl border border-[#134E3A]/25 bg-[#EEF2EC]/70 px-4 py-3 text-xs text-[#141E19]">
              <strong>AI Moderator evidencija blokiranih poruka:</strong> Svaki blokirani pokušaj pisanja politike, psovki, pretnji, uvreda, krivolova ili spama na forumu beleži se ovde. Korisnici sa 3+ prekršaja u 24h automatski dobijaju 24h zabranu pisanja.
            </div>
            {aiModerationLogs.length === 0 ? (
              <p className="rounded-xl border border-dashed border-[#DDE3DA] bg-[#F7F8F5] p-6 text-center text-xs text-[#5C6B63]">
                Trenutno nema zabeleženih prekršaja — AI moderator nije blokirao nijednu poruku.
              </p>
            ) : (
              <div className="space-y-2">
                {aiModerationLogs.map((log) => {
                  const catMap: Record<
                    Exclude<AiModerationCategory, 'ok'>,
                    { label: string; cls: string }
                  > = {
                    politika: { label: 'Politika', cls: 'bg-[#DBEAFE] text-[#1E40AF]' },
                    psovanje: { label: 'Psovanje', cls: 'bg-[#FEE2E2] text-[#991B1B]' },
                    pretnje: { label: 'Pretnje', cls: 'bg-[#7F1D1D] text-white' },
                    uvrede: { label: 'Uvrede', cls: 'bg-[#FEF3C7] text-[#92400E]' },
                    krivolov: { label: 'Krivolov', cls: 'bg-[#991B1B] text-white' },
                    spam: { label: 'Spam', cls: 'bg-[#E5E7EB] text-[#374151]' },
                  };
                  const catMeta = catMap[log.category] || catMap.spam;
                  const logDateLabel = log.createdAtIso
                    ? new Date(log.createdAtIso).toLocaleString('sr-Latn-RS', {
                        day: 'numeric',
                        month: 'short',
                        hour: '2-digit',
                        minute: '2-digit',
                      })
                    : '';
                  return (
                    <div
                      key={log.id}
                      className="rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] p-3.5 text-xs space-y-1.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${catMeta.cls}`}>
                            {catMeta.label}
                          </span>
                          <span className="font-bold text-[#141E19]">{log.userName}</span>
                          <span className="font-mono text-[10px] text-[#5C6B63]">
                            ({log.userId.slice(0, 8)}…) · {log.room}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          {logDateLabel && (
                            <span className="font-mono text-[10px] text-[#5C6B63]">
                              {logDateLabel}
                            </span>
                          )}
                          {onDeleteAiModerationLog && (
                            <button
                              type="button"
                              disabled={busyId === log.id}
                              onClick={async () => {
                                setBusyId(log.id);
                                try {
                                  await onDeleteAiModerationLog(log.id);
                                } finally {
                                  setBusyId(null);
                                }
                              }}
                              className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-[#5C6B63] hover:bg-[#FEE2E2] hover:text-[#991B1B]"
                              title="Obriši zapis"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          )}
                        </div>
                      </div>
                      <p className="rounded-lg bg-white border border-[#DDE3DA] px-2.5 py-1.5 font-mono text-[11px] text-[#36443D]">
                        „{log.excerpt}“
                      </p>
                      <p className="text-[11px] text-[#5C6B63]">
                        <strong>Razlog AI blokade:</strong> {log.reason}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB: MAPA & TEREN (ZABRANE, RAMPE, KRIVOLOV) */}
        {tab === 'map_field' && (
          <div className="space-y-5">
            {/* 1. Restricted Zones */}
            <div className="rounded-2xl border border-[#DDE3DA] bg-[#F7F8F5] p-4 space-y-3">
              <h3 className="font-display text-sm font-bold text-[#141E19]">
                {lang === 'sr'
                  ? `Zone zabrane i zimovnici (${restrictedZones.length})`
                  : `Restricted Zones (${restrictedZones.length})`}
              </h3>
              {onSaveRestrictedZone && (
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const latNum = Number(newZoneLat.replace(',', '.'));
                    const lngNum = Number(newZoneLng.replace(',', '.'));
                    if (!newZoneTitle.trim() || Number.isNaN(latNum) || Number.isNaN(lngNum)) return;
                    setBusyId('add-zone');
                    try {
                      await onSaveRestrictedZone({
                        name: newZoneTitle.trim().slice(0, 100),
                        river: newZoneRiver.trim().slice(0, 80) || 'Reka',
                        zoneKind: newZoneCat,
                        lat: latNum,
                        lng: lngNum,
                        radiusM: Math.max(50, Math.min(20000, Number(newZoneRadius) || 450)),
                        notes: newZoneDesc.trim().slice(0, 300) || undefined,
                      });
                      setNewZoneTitle('');
                      setNewZoneRiver('');
                      setNewZoneLat('');
                      setNewZoneLng('');
                      setNewZoneDesc('');
                    } finally {
                      setBusyId(null);
                    }
                  }}
                  className="grid grid-cols-1 gap-2 rounded-xl border border-[#DDE3DA] bg-white p-3 sm:grid-cols-3"
                >
                  <input
                    type="text"
                    required
                    value={newZoneTitle}
                    onChange={(e) => setNewZoneTitle(e.target.value)}
                    placeholder={lang === 'sr' ? 'Naziv zone zabrane *' : 'Zone title *'}
                    className="min-h-[38px] rounded-lg border border-[#DDE3DA] bg-[#F7F8F5] px-2.5 text-xs"
                  />
                  <input
                    type="text"
                    value={newZoneRiver}
                    onChange={(e) => setNewZoneRiver(e.target.value)}
                    placeholder={lang === 'sr' ? 'Reka / Voda' : 'River / Water'}
                    className="min-h-[38px] rounded-lg border border-[#DDE3DA] bg-[#F7F8F5] px-2.5 text-xs"
                  />
                  <select
                    value={newZoneCat}
                    onChange={(e) => setNewZoneCat(e.target.value as RestrictedZoneKind)}
                    className="min-h-[38px] rounded-lg border border-[#DDE3DA] bg-[#F7F8F5] px-2.5 text-xs"
                  >
                    <option value="trajna_zabrana">Trajna zabrana</option>
                    <option value="zimovnik">Zimovnik</option>
                    <option value="mrestiliste">Mrestilište</option>
                    <option value="privremena_zabrana">Privremena zabrana</option>
                  </select>
                  <input
                    type="text"
                    required
                    value={newZoneLat}
                    onChange={(e) => setNewZoneLat(e.target.value)}
                    placeholder="Lat (45.25)"
                    className="min-h-[38px] rounded-lg border border-[#DDE3DA] bg-[#F7F8F5] px-2.5 font-mono text-xs"
                  />
                  <input
                    type="text"
                    required
                    value={newZoneLng}
                    onChange={(e) => setNewZoneLng(e.target.value)}
                    placeholder="Lng (19.85)"
                    className="min-h-[38px] rounded-lg border border-[#DDE3DA] bg-[#F7F8F5] px-2.5 font-mono text-xs"
                  />
                  <input
                    type="number"
                    min={50}
                    max={20000}
                    value={newZoneRadius}
                    onChange={(e) => setNewZoneRadius(e.target.value)}
                    placeholder="Radius (m)"
                    className="min-h-[38px] rounded-lg border border-[#DDE3DA] bg-[#F7F8F5] px-2.5 font-mono text-xs"
                  />
                  <input
                    type="text"
                    value={newZoneDesc}
                    onChange={(e) => setNewZoneDesc(e.target.value)}
                    placeholder={lang === 'sr' ? 'Kratak opis / period zabrane' : 'Short description'}
                    className="min-h-[38px] rounded-lg border border-[#DDE3DA] bg-[#F7F8F5] px-2.5 text-xs sm:col-span-2"
                  />
                  <button
                    type="submit"
                    disabled={busyId === 'add-zone'}
                    className="inline-flex min-h-[38px] items-center justify-center gap-1 rounded-lg bg-[#991B1B] px-3 text-xs font-bold text-white hover:bg-[#7F1D1D] disabled:opacity-50"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    {lang === 'sr' ? 'Dodaj zonu' : 'Add Zone'}
                  </button>
                </form>
              )}
              <div className="space-y-1.5">
                {restrictedZones.map((z) => (
                  <div
                    key={z.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#DDE3DA] bg-white px-3 py-2 text-xs"
                  >
                    <div>
                      <strong className="text-[#141E19]">{z.name}</strong> · {z.river}{' '}
                      <span className="font-mono text-[10px] text-[#5C6B63]">
                        ({z.radiusM}m · {z.lat.toFixed(4)}, {z.lng.toFixed(4)})
                      </span>
                    </div>
                    {onDeleteRestrictedZone && (
                      <button
                        type="button"
                        disabled={busyId === z.id}
                        onClick={async () => {
                          setBusyId(z.id);
                          try {
                            await onDeleteRestrictedZone(z.id);
                          } finally {
                            setBusyId(null);
                          }
                        }}
                        className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#FCA5A5] px-2.5 text-[11px] font-semibold text-[#991B1B] hover:bg-[#FEF2F2]"
                      >
                        <Trash2 className="h-3 w-3" aria-hidden="true" />
                        {m.classifieds.deleteBtn}
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* 2. Boat Ramps */}
            <div className="rounded-2xl border border-[#DDE3DA] bg-[#F7F8F5] p-4 space-y-3">
              <h3 className="font-display text-sm font-bold text-[#141E19]">
                {pb.mapBoatRamps} ({mapRamps.length})
              </h3>
              {onSaveMapRamp && (
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const latNum = Number(newRampLat.replace(',', '.'));
                    const lngNum = Number(newRampLng.replace(',', '.'));
                    if (!newRampTitle.trim() || Number.isNaN(latNum) || Number.isNaN(lngNum)) return;
                    setBusyId('add-ramp');
                    try {
                      await onSaveMapRamp({
                        name: newRampTitle.trim().slice(0, 100),
                        river: newRampRiver.trim().slice(0, 80) || 'Reka',
                        surfaceType: newRampSurface,
                        lat: latNum,
                        lng: lngNum,
                        notes: newRampNotes.trim().slice(0, 240) || undefined,
                      });
                      setNewRampTitle('');
                      setNewRampRiver('');
                      setNewRampLat('');
                      setNewRampLng('');
                      setNewRampNotes('');
                    } finally {
                      setBusyId(null);
                    }
                  }}
                  className="grid grid-cols-1 gap-2 rounded-xl border border-[#DDE3DA] bg-white p-3 sm:grid-cols-3"
                >
                  <input
                    type="text"
                    required
                    value={newRampTitle}
                    onChange={(e) => setNewRampTitle(e.target.value)}
                    placeholder={lang === 'sr' ? 'Naziv rampe *' : 'Ramp title *'}
                    className="min-h-[38px] rounded-lg border border-[#DDE3DA] bg-[#F7F8F5] px-2.5 text-xs"
                  />
                  <input
                    type="text"
                    value={newRampRiver}
                    onChange={(e) => setNewRampRiver(e.target.value)}
                    placeholder={lang === 'sr' ? 'Reka / Jezero' : 'River / Lake'}
                    className="min-h-[38px] rounded-lg border border-[#DDE3DA] bg-[#F7F8F5] px-2.5 text-xs"
                  />
                  <select
                    value={newRampSurface}
                    onChange={(e) => setNewRampSurface(e.target.value as BoatRampSurface)}
                    className="min-h-[38px] rounded-lg border border-[#DDE3DA] bg-[#F7F8F5] px-2.5 text-xs"
                  >
                    <option value="beton">{pb.mapRampConcrete}</option>
                    <option value="sljunak">{pb.mapRampGravel}</option>
                    <option value="zemlja">{pb.mapRampDirt}</option>
                    <option value="ponton">{pb.mapRampPontoon}</option>
                  </select>
                  <input
                    type="text"
                    required
                    value={newRampLat}
                    onChange={(e) => setNewRampLat(e.target.value)}
                    placeholder="Lat"
                    className="min-h-[38px] rounded-lg border border-[#DDE3DA] bg-[#F7F8F5] px-2.5 font-mono text-xs"
                  />
                  <input
                    type="text"
                    required
                    value={newRampLng}
                    onChange={(e) => setNewRampLng(e.target.value)}
                    placeholder="Lng"
                    className="min-h-[38px] rounded-lg border border-[#DDE3DA] bg-[#F7F8F5] px-2.5 font-mono text-xs"
                  />
                  <button
                    type="submit"
                    disabled={busyId === 'add-ramp'}
                    className="inline-flex min-h-[38px] items-center justify-center gap-1 rounded-lg bg-[#134E3A] px-3 text-xs font-bold text-white hover:bg-[#0F3F2F] disabled:opacity-50"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    {lang === 'sr' ? 'Dodaj rampu' : 'Add Ramp'}
                  </button>
                </form>
              )}
              <div className="space-y-1.5">
                {mapRamps.map((r) => (
                  <div
                    key={r.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#DDE3DA] bg-white px-3 py-2 text-xs"
                  >
                    <div>
                      <strong className="text-[#141E19]">{r.name}</strong> · {r.river} ({r.surfaceType})
                    </div>
                    {onDeleteMapRamp && (
                      <button
                        type="button"
                        disabled={busyId === r.id}
                        onClick={async () => {
                          setBusyId(r.id);
                          try {
                            await onDeleteMapRamp(r.id);
                          } finally {
                            setBusyId(null);
                          }
                        }}
                        className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#FCA5A5] px-2.5 text-[11px] font-semibold text-[#991B1B] hover:bg-[#FEF2F2]"
                      >
                        <Trash2 className="h-3 w-3" aria-hidden="true" />
                        {m.classifieds.deleteBtn}
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* 3. Poaching Reports */}
            <div className="rounded-2xl border border-[#FCA5A5] bg-[#FEF2F2]/60 p-4 space-y-2.5">
              <h3 className="font-display text-sm font-bold text-[#991B1B]">
                {lang === 'sr'
                  ? `Prijave krivolova i zagađenja (${poachingReports.length})`
                  : `Poaching & Pollution Reports (${poachingReports.length})`}
              </h3>
              {poachingReports.length === 0 ? (
                <p className="text-xs text-[#5C6B63]">
                  {lang === 'sr' ? 'Nema aktivnih prijava krivolova.' : 'No poaching reports.'}
                </p>
              ) : (
                poachingReports.map((pr) => (
                  <div
                    key={pr.id}
                    className="flex flex-col gap-2 rounded-xl border border-[#FCA5A5]/60 bg-white p-3 text-xs sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="space-y-0.5">
                      <p className="font-bold text-[#141E19]">
                        {pr.incidentType} · {pr.river}
                        {pr.sector ? ` — ${pr.sector}` : ''}
                      </p>
                      <p className="text-[#47554E]">{pr.description}</p>
                      <p className="text-[11px] text-[#5C6B63]">
                        {pr.reporterName} · Status: <strong>{pr.status}</strong>
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {onMarkPoachingReviewed && pr.status !== 'reviewed' && (
                        <button
                          type="button"
                          disabled={busyId === pr.id}
                          onClick={async () => {
                            setBusyId(pr.id);
                            try {
                              await onMarkPoachingReviewed(pr.id);
                            } finally {
                              setBusyId(null);
                            }
                          }}
                          className="inline-flex h-8 items-center gap-1 rounded-lg bg-[#134E3A] px-2.5 text-[11px] font-semibold text-white"
                        >
                          <Check className="h-3 w-3" aria-hidden="true" />
                          {lang === 'sr' ? 'Obrađeno' : 'Reviewed'}
                        </button>
                      )}
                      {onDeletePoachingReport && (
                        <button
                          type="button"
                          disabled={busyId === pr.id}
                          onClick={async () => {
                            setBusyId(pr.id);
                            try {
                              await onDeletePoachingReport(pr.id);
                            } finally {
                              setBusyId(null);
                            }
                          }}
                          className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#FCA5A5] px-2.5 text-[11px] font-semibold text-[#991B1B]"
                        >
                          <Trash2 className="h-3 w-3" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* TAB: LIGE & KOMERCIJALNE VODE */}
        {tab === 'leagues_waters' && (
          <div className="space-y-5">
            <div className="space-y-2.5">
              <h3 className="font-display text-sm font-bold text-[#141E19]">
                {pb.subTabCompCommercial} ({commercialWaters.length})
              </h3>
              {commercialWaters.length === 0 ? (
                <p className="rounded-xl border border-dashed border-[#DDE3DA] bg-[#F7F8F5] p-4 text-xs text-[#5C6B63]">
                  {lang === 'sr' ? 'Nema objavljenih komercijalnih voda.' : 'No commercial waters.'}
                </p>
              ) : (
                commercialWaters.map((w) => (
                  <div
                    key={w.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3.5 py-2.5 text-xs"
                  >
                    <div>
                      <strong className="text-[#141E19]">{w.name}</strong> · {w.city} ({w.countryCode || 'RS'}) ·{' '}
                      {w.dailyTicketPrice} {w.currency}
                    </div>
                    <div className="flex items-center gap-1.5">
                      {onToggleWaterActive && (
                        <button
                          type="button"
                          onClick={() => onToggleWaterActive(w)}
                          className={`min-h-[32px] rounded-lg px-2.5 text-[11px] font-semibold ${
                            w.isActive ? 'bg-[#ECFDF5] text-[#065F46]' : 'bg-[#E5E7EB] text-[#374151]'
                          }`}
                        >
                          {w.isActive ? ui.activeBanner : ui.pausedBanner}
                        </button>
                      )}
                      {onDeleteWater && (
                        <button
                          type="button"
                          onClick={() => onDeleteWater(w.id)}
                          className="inline-flex min-h-[32px] items-center gap-1 rounded-lg border border-[#FCA5A5] bg-white px-2.5 text-[11px] font-semibold text-[#991B1B]"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="space-y-2.5 border-t border-[#DDE3DA] pt-4">
              <h3 className="font-display text-sm font-bold text-[#141E19]">
                {pb.subTabCompLeagues} ({leagues.length})
              </h3>
              {leagues.length === 0 ? (
                <p className="rounded-xl border border-dashed border-[#DDE3DA] bg-[#F7F8F5] p-4 text-xs text-[#5C6B63]">
                  {lang === 'sr' ? 'Nema kreiranih liga.' : 'No leagues created.'}
                </p>
              ) : (
                leagues.map((lg) => (
                  <div
                    key={lg.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3.5 py-2.5 text-xs"
                  >
                    <div>
                      <strong className="text-[#141E19]">
                        {lg.title} ({lg.seasonYear})
                      </strong>{' '}
                      · {lg.organizerName} · {lg.entries?.length || 0} ekipa
                    </div>
                    {onDeleteLeague && (
                      <button
                        type="button"
                        onClick={() => onDeleteLeague(lg.id)}
                        className="inline-flex min-h-[32px] items-center gap-1 rounded-lg border border-[#FCA5A5] bg-white px-2.5 text-[11px] font-semibold text-[#991B1B]"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        {m.classifieds.deleteBtn}
                      </button>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* TAB: FORUM MODERATION & QUESTIONS TO ADMIN */}
        {tab === 'forum_mod' && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setForumFilter('all')}
                className={`min-h-[34px] rounded-lg px-3 text-xs font-semibold ${
                  forumFilter === 'all' ? 'bg-[#134E3A] text-white' : 'bg-[#EEF2EC] text-[#47554E]'
                }`}
              >
                {lang === 'sr' ? `Sve teme (${forumPosts.length})` : `All Topics (${forumPosts.length})`}
              </button>
              <button
                type="button"
                onClick={() => setForumFilter('pitanja_adminu')}
                className={`min-h-[34px] rounded-lg px-3 text-xs font-semibold ${
                  forumFilter === 'pitanja_adminu'
                    ? 'bg-[#B45309] text-white'
                    : 'bg-[#FEF3C7] text-[#92400E]'
                }`}
              >
                {lang === 'sr' ? 'Pitanja za admina' : 'Questions for Admin'} (
                {forumPosts.filter((p) => p.room === 'pitanja_adminu').length})
              </button>
            </div>

            {forumPosts
              .filter((p) => (forumFilter === 'all' ? true : p.room === 'pitanja_adminu'))
              .slice(0, 40)
              .map((post) => (
                <div
                  key={post.id}
                  className="rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] p-3.5 text-xs space-y-2"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <span className="rounded bg-[#EEF2EC] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#134E3A]">
                        {post.room}
                      </span>{' '}
                      <strong className="text-[#141E19]">{post.title}</strong>
                      <p className="mt-0.5 text-[#47554E]">
                        {post.authorName} · {post.body.slice(0, 160)}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {onAdminUpdateForumPost && (
                        <button
                          type="button"
                          onClick={() =>
                            onAdminUpdateForumPost(post.id, { isLocked: !post.isLocked })
                          }
                          className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#DDE3DA] bg-white px-2.5 text-[11px] font-semibold text-[#141E19]"
                        >
                          {post.isLocked ? (
                            <Unlock className="h-3 w-3" aria-hidden="true" />
                          ) : (
                            <Lock className="h-3 w-3" aria-hidden="true" />
                          )}
                          {post.isLocked
                            ? lang === 'sr'
                              ? 'Otključaj'
                              : 'Unlock'
                            : lang === 'sr'
                              ? 'Zaključaj'
                              : 'Lock'}
                        </button>
                      )}
                      {onDeleteForumPost && (
                        <button
                          type="button"
                          onClick={() => onDeleteForumPost(post.id)}
                          className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#FCA5A5] bg-white px-2.5 text-[11px] font-semibold text-[#991B1B]"
                        >
                          <Trash2 className="h-3 w-3" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </div>
                  {post.room === 'pitanja_adminu' && onAdminUpdateForumPost && (
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <input
                        type="text"
                        value={forumAnswerDrafts[post.id] ?? post.adminReply ?? ''}
                        onChange={(e) =>
                          setForumAnswerDrafts((prev) => ({ ...prev, [post.id]: e.target.value }))
                        }
                        placeholder={lang === 'sr' ? 'Upiši zvaničan odgovor admina...' : 'Write admin answer...'}
                        className="min-h-[34px] flex-1 min-w-[180px] rounded-lg border border-[#DDE3DA] bg-white px-2.5 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          onAdminUpdateForumPost(post.id, {
                            adminStatus: 'reseno',
                            adminReply: (forumAnswerDrafts[post.id] ?? post.adminReply ?? '').trim(),
                          })
                        }
                        className="min-h-[34px] rounded-lg bg-[#134E3A] px-3 text-[11px] font-bold text-white"
                      >
                        {lang === 'sr' ? 'Odgovori' : 'Answer'}
                      </button>
                    </div>
                  )}
                </div>
              ))}
          </div>
        )}

        {/* TAB: SITE SETTINGS */}
        {tab === 'site_settings' && (
          <div className="space-y-4">
            <div className="rounded-2xl border border-[#DDE3DA] bg-[#F7F8F5] p-4 space-y-4">
              <div>
                <h3 className="font-display text-sm font-bold text-[#141E19]">
                  {pb.adminTabSiteSettings}
                </h3>
                <p className="mt-0.5 text-xs text-[#5C6B63]">
                  {pb.regVisLabel}
                </p>
              </div>

              <div className="space-y-2">
                {(
                  [
                    { id: 'all', label: pb.regVisAll },
                    { id: 'unregistered_only', label: pb.regVisUnregistered },
                    { id: 'hidden', label: pb.regVisHidden },
                  ] as const
                ).map((opt) => {
                  const active = appSettings.registrationCenterVisibility === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={!onUpdateAppSettings || busyId === 'settings'}
                      onClick={async () => {
                        if (!onUpdateAppSettings) return;
                        setBusyId('settings');
                        try {
                          await onUpdateAppSettings({ registrationCenterVisibility: opt.id });
                        } finally {
                          setBusyId(null);
                        }
                      }}
                      className={`flex min-h-[44px] w-full items-center justify-between rounded-xl border px-4 text-left text-xs font-semibold transition-colors ${
                        active
                          ? 'border-[#134E3A] bg-[#134E3A] text-white'
                          : 'border-[#DDE3DA] bg-white text-[#141E19] hover:bg-[#EEF2EC]'
                      }`}
                    >
                      <span>{opt.label}</span>
                      {active && <Check className="h-4 w-4 shrink-0" aria-hidden="true" />}
                    </button>
                  );
                })}
              </div>
            </div>

            {onDownloadSite && (
              <div className="rounded-2xl border border-[#134E3A]/30 bg-[#EEF2EC]/60 p-4 space-y-3">
                <div>
                  <h3 className="flex items-center gap-2 font-display text-sm font-bold text-[#141E19]">
                    <Globe className="h-4 w-4 text-[#134E3A]" aria-hidden="true" />
                    {pd.adminExportTitle}
                  </h3>
                  <p className="mt-0.5 text-xs text-[#47554E]">{pd.adminExportSubtitle}</p>
                </div>

                <div className="flex flex-col gap-2 sm:flex-row">
                  <button
                    type="button"
                    disabled={downloadingSiteMode !== null}
                    onClick={() => onDownloadSite('static')}
                    className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#134E3A] px-4 text-xs font-bold text-white shadow-xs hover:bg-[#0F3F2F] disabled:opacity-60"
                  >
                    <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
                    {downloadingSiteMode === 'static' ? pd.adminPreparingBtn : pd.adminDownloadStaticBtn}
                  </button>
                  <button
                    type="button"
                    disabled={downloadingSiteMode !== null}
                    onClick={() => onDownloadSite('full')}
                    className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl border border-[#134E3A]/40 bg-white px-4 text-xs font-bold text-[#134E3A] hover:bg-[#F7F8F5] disabled:opacity-60"
                  >
                    <FolderArchive className="h-4 w-4 shrink-0" aria-hidden="true" />
                    {downloadingSiteMode === 'full' ? pd.adminPreparingBtn : pd.adminDownloadFullBtn}
                  </button>
                </div>

                <p className="text-[11px] text-[#5C6B63]">{pd.adminExportNote}</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
