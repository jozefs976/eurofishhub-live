import React, { useState } from 'react';
import {
  Archive,
  Bot,
  Check,
  Clock,
  Copy,
  Crown,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  Film,
  Flag,
  FolderArchive,
  Globe,
  Globe2,
  HardDrive,
  KeyRound,
  Link2,
  Lock,
  MapPin,
  Megaphone,
  MessageCircle,
  MessageSquareOff,
  Phone,
  Plus,
  QrCode,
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
  Video,
  Waves,
  X,
} from 'lucide-react';
import {
  DEFAULT_ENABLED_COUNTRIES,
  EUROPEAN_COUNTRY_MODULES,
  normalizeEnabledCountries,
} from '../config/countries';
import { useEnabledCountries } from '../context/EnabledCountriesContext';
import { EUROPEAN_COUNTRIES, getLocalizedCountryName } from '../data/europeanCountries';
import { SUPER_ADMIN_EMAIL } from '../firebase';
import { useI18n } from '../i18n/I18nContext';
import { getPhaseBText } from '../i18n/phaseBTranslations';
import { getPhaseDText } from '../i18n/phaseDTranslations';
import { getPhaseGText } from '../i18n/phaseGTranslations';
import { searchEuropeanLocations } from '../services/europeanRiversService';
import { compressImageFile } from '../utils/imageUtils';
import { normalizeWebsiteUrl, parseVideoSource } from '../utils/mediaUtils';
import { AdminAccessCodesPanel } from './AdminAccessCodesPanel';
import { AdminAiAgentPanel, AdminAiProposedAction } from './AdminAiAgentPanel';
import { AdminEuPolarTab } from './AdminEuPolarTab';
import { AdminOperationsHub } from './AdminOperationsHub';
import { AdminSecurityPanel } from './AdminSecurityPanel';
import { LiveCameraViewerModal, ViewableCamera } from './LiveCameraViewerModal';
import { PhotoUploadButtons } from './PhotoUploadButtons';
import { formatPromoExpiry, isWaterPromoActive } from './CommercialWaterPromoStrip';
import { isShopVipCurrentlyActive, MAX_VIP_SHOPS_PER_COUNTRY } from './ShopOffersBanner';
import {
  AccessCodeDurationDays,
  AccessCodeKind,
  AccessCodeRecord,
  AdminRoleEntry,
  AiAgentAuditLogEntry,
  AiModerationCategory,
  AiModerationLog,
  AppSiteSettings,
  AppTierMode,
  ApprovalStatus,
  SecurityAuditLogEntry,
  SecurityBanDuration,
  SecurityBanRecord,
  SecurityBanTargetType,
  ClassifiedAd,
  ClassifiedAdReport,
  ClassifiedAdReportReason,
  CommercialOrganizerProfile,
  CommercialWater,
  CommercialWaterReport,
  CommercialWaterReportReason,
  CompetitionLeague,
  CompetitionListingTier,
  CompetitionReport,
  CompetitionReportReason,
  CompetitionSponsorsBlock,
  CountryModeratorEntry,
  BoatRampSurface,
  FishingAssociation,
  FishingCompetition,
  ForumAdminStatus,
  ForumPost,
  LangRecord,
  MapBoatRamp,
  NationalFederation,
  OrgCodeRequestRecord,
  PoachingReport,
  PremiumModuleKey,
  RestrictedZone,
  RestrictedZoneKind,
  ShopAdReport,
  ShopAdReportReason,
  SponsorBanner,
  SponsorBannerPlacement,
  SponsorCodeTier,
  StaffInviteEntry,
  StaffInviteRole,
  TackleShop,
  UserPrivateContact,
  UserProfileRecord,
  PaymentSubmissionRecord,
  EuBillingRequest,
  EuDonationRecord,
  YoutuberAuditLogEntry,
  YoutuberProfile,
  YoutuberReport,
  WardenProfile,
  WaterCamera,
} from '../types/fishing';

interface AdminModerationModalProps {
  isOpen: boolean;
  onClose: () => void;
  adminEmail?: string | null;
  isPrimaryAdmin?: boolean;
  isFullAdmin?: boolean;
  moderatorCountries?: string[];
  delegatedAdmins?: AdminRoleEntry[];
  countryModerators?: CountryModeratorEntry[];
  staffInvites?: StaffInviteEntry[];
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
  waterReports?: CommercialWaterReport[];
  archivedClassifieds?: ClassifiedAd[];
  pendingClassifieds?: ClassifiedAd[];
  onModerateClassified?: (adId: string, status: ApprovalStatus) => Promise<void>;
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
  onGenerateStaffInvite?: (input: {
    email: string;
    role: StaffInviteRole;
    countries: string[];
    note?: string;
  }) => Promise<StaffInviteEntry>;
  onRevokeStaffInvite?: (code: string) => Promise<void>;
  onRemoveCountryModerator?: (email: string) => Promise<void>;
  onOpenPhoneQrModal?: () => void;
  onSaveSponsorBanner: (banner: Omit<SponsorBanner, 'id' | 'createdBy'>) => Promise<void>;
  onToggleSponsorBanner: (bannerId: string, isActive: boolean) => Promise<void>;
  onDeleteSponsorBanner: (bannerId: string) => Promise<void>;
  defaultSiteLogoUrl?: string;
  onUpdateClassifiedReportStatus?: (reportId: string, status: 'resolved' | 'dismissed') => Promise<void>;
  onDeleteClassifiedReport?: (reportId: string) => Promise<void>;
  onUpdateShopReportStatus?: (reportId: string, status: 'resolved' | 'dismissed') => Promise<void>;
  onDeleteShopReport?: (reportId: string) => Promise<void>;
  onUpdateCompetitionReportStatus?: (reportId: string, status: 'resolved' | 'dismissed') => Promise<void>;
  onDeleteCompetitionReport?: (reportId: string) => Promise<void>;
  onUpdateWaterReportStatus?: (reportId: string, status: 'resolved' | 'dismissed') => Promise<void>;
  onDeleteWaterReport?: (reportId: string) => Promise<void>;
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
  waterCameras?: WaterCamera[];
  onModerateWaterCamera?: (cameraId: string, status: ApprovalStatus) => Promise<void>;
  onDeleteWaterCamera?: (cameraId: string) => Promise<void>;
  commercialWaters?: CommercialWater[];
  onToggleWaterActive?: (water: CommercialWater) => Promise<void>;
  onDeleteWater?: (waterId: string) => Promise<void>;
  onSetWaterPromo?: (
    waterId: string,
    opts: { active: boolean; durationDays?: number; tagline?: string }
  ) => Promise<void>;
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
  onUpdateCompetitionSponsors?: (
    compId: string,
    sponsors: CompetitionSponsorsBlock | undefined,
    clearLegacyGeneral?: boolean
  ) => Promise<void>;
  securityBans?: SecurityBanRecord[];
  securityAuditLogs?: SecurityAuditLogEntry[];
  onCreateSecurityBan?: (input: {
    targetType: SecurityBanTargetType;
    targetValue: string;
    durationMode: SecurityBanDuration;
    reason: string;
  }) => Promise<void>;
  onRevokeSecurityBan?: (ban: SecurityBanRecord) => Promise<void>;
  onGetAuthToken?: () => Promise<string | null>;
  onResetTestDataForPresentation?: (options: {
    personalLogs: boolean;
    organizations: boolean;
    marketplaceAndEvents: boolean;
  }) => Promise<{ deletedCount: number; failedGroups: string[] }>;
  accessCodes?: AccessCodeRecord[];
  orgCodeRequests?: OrgCodeRequestRecord[];
  codeContactRequests?: import('../types/fishing').CodeContactRequestRecord[];
  registeredMembersCount?: number;
  onGenerateAccessCodes?: (payload: {
    kind: AccessCodeKind;
    durationDays: AccessCodeDurationDays;
    sponsorTier?: SponsorCodeTier;
    quantity: number;
    label?: string;
    permanent?: boolean;
    maxUses?: number;
  }) => Promise<string[]>;
  onApproveOrgCodeRequest?: (req: OrgCodeRequestRecord) => Promise<string[]>;
  onRejectOrgCodeRequest?: (reqId: string, reason?: string) => Promise<void>;
  onApproveCodeContactRequest?: (
    req: import('../types/fishing').CodeContactRequestRecord,
    durationDays?: AccessCodeDurationDays
  ) => Promise<string | null>;
  onRejectCodeContactRequest?: (reqId: string) => Promise<void>;
  onRevokeAccessCode?: (codeId: string) => Promise<void>;
  // New unified Operations Hub props (Pending Accounts, Payments/Donations, YouTubers)
  userProfiles?: UserProfileRecord[];
  privateContacts?: Record<string, UserPrivateContact>;
  paymentSubmissions?: PaymentSubmissionRecord[];
  youtuberProfiles?: YoutuberProfile[];
  youtuberReports?: YoutuberReport[];
  youtuberAuditLogs?: YoutuberAuditLogEntry[];
  onApproveUserAccount?: (userId: string) => Promise<void>;
  onRejectUserAccount?: (userId: string) => Promise<void>;
  onSetMemberTierStatus?: (
    userId: string,
    tier: 'vip' | 'premium_1y' | 'standard'
  ) => Promise<void>;
  onDeleteMemberAccount?: (userId: string) => Promise<void>;
  onAssignHonoraryBadge?: (
    userId: string,
    badge: import('../types/fishing').HonoraryBadgeTier,
    note?: string
  ) => Promise<void>;
  aiAgentAuditLogs?: AiAgentAuditLogEntry[];
  onExecuteAdminAiAction?: (
    action: AdminAiProposedAction,
    mode: 'confirm' | 'auto'
  ) => Promise<{ ok: boolean; message: string }>;
  onRejectAdminAiAction?: (action: AdminAiProposedAction) => Promise<void>;
  onApprovePayment?: (sub: PaymentSubmissionRecord) => Promise<void>;
  onRejectPayment?: (subId: string, reason?: string) => Promise<void>;
  onApproveYoutuber?: (profile: YoutuberProfile, durationDays: number) => Promise<void>;
  onRejectYoutuber?: (profile: YoutuberProfile, reason?: string) => Promise<void>;
  onApproveYoutuberUrlChange?: (profile: YoutuberProfile) => Promise<void>;
  onRejectYoutuberUrlChange?: (profile: YoutuberProfile) => Promise<void>;
  onWarnYoutuber?: (profile: YoutuberProfile, reason: string) => Promise<void>;
  onDisableYoutuber?: (profile: YoutuberProfile, reason: string) => Promise<void>;
  onRestoreYoutuber?: (profile: YoutuberProfile, durationDays: number) => Promise<void>;
  onDeleteYoutuberPermanently?: (profile: YoutuberProfile) => Promise<void>;
  onResolveYoutuberReport?: (reportId: string, status: 'reviewed' | 'dismissed') => Promise<void>;
  euBillingRequests?: EuBillingRequest[];
  euDonations?: EuDonationRecord[];
  onModerateEuRequest?: (
    requestId: string,
    decision: 'approved_for_payment' | 'rejected' | 'canceled',
    adminNote?: string
  ) => Promise<void>;
}

const ADMIN_COPY: LangRecord<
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
    bannerBrandOption: 'Istaknuti baner pokrovitelja / sponzora',
    bannerAdsenseOption: 'Google Ads blok (samo Android AAB)',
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
    bannerBrandOption: 'Featured patron / sponsor banner',
    bannerAdsenseOption: 'Google Ads block (Android AAB only)',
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
    bannerBrandOption: 'Hervorgehobenes Förderer-/Sponsoren-Banner',
    bannerAdsenseOption: 'Google Ads-Block (nur Android AAB)',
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
    bannerBrandOption: 'Zvýraznený banner podporovateľa / sponzora',
    bannerAdsenseOption: 'Google Ads blok (len Android AAB)',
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
    bannerBrandOption: 'Kiemelt támogatói / szponzor banner',
    bannerAdsenseOption: 'Google Ads blokk (csak Android AAB)',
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
    bannerAdsenseOption: 'Bloc Google Ads (Android AAB uniquement)',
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
    bannerAdsenseOption: 'Bloque Google Ads (solo Android AAB)',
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
    bannerBrandOption: 'Banner sponsor / sostenitore in evidenza',
    bannerAdsenseOption: 'Blocco Google Ads (solo Android AAB)',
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
    bannerAdsenseOption: 'Google Ads block (Android AAB only)',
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
  isFullAdmin = true,
  moderatorCountries = [],
  delegatedAdmins = [],
  countryModerators = [],
  staffInvites = [],
  associations: rawAssociations,
  nationalFederations: rawNationalFederations = [],
  commercialOrganizers: rawCommercialOrganizers = [],
  competitions: rawCompetitions,
  wardenProfiles: rawWardenProfiles,
  shops: rawShops,
  sponsorBanners,
  classifiedReports: rawClassifiedReports = [],
  shopReports: rawShopReports = [],
  competitionReports: rawCompetitionReports = [],
  waterReports: rawWaterReports = [],
  archivedClassifieds: rawArchivedClassifieds = [],
  pendingClassifieds: rawPendingClassifieds = [],
  onModerateClassified,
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
  onGenerateStaffInvite,
  onRevokeStaffInvite,
  onRemoveCountryModerator,
  onOpenPhoneQrModal,
  onSaveSponsorBanner,
  onToggleSponsorBanner,
  onDeleteSponsorBanner,
  defaultSiteLogoUrl,
  onUpdateClassifiedReportStatus,
  onDeleteClassifiedReport,
  onUpdateShopReportStatus,
  onDeleteShopReport,
  onUpdateCompetitionReportStatus,
  onDeleteCompetitionReport,
  onUpdateWaterReportStatus,
  onDeleteWaterReport,
  onSoftDeleteClassifiedAd,
  onPurgeExpiredClassified,
  aiModerationLogs = [],
  onDeleteAiModerationLog,
  restrictedZones: rawRestrictedZones = [],
  onSaveRestrictedZone,
  onDeleteRestrictedZone,
  mapRamps: rawMapRamps = [],
  onSaveMapRamp,
  onDeleteMapRamp,
  poachingReports: rawPoachingReports = [],
  onMarkPoachingReviewed,
  onDeletePoachingReport,
  waterCameras: rawWaterCameras = [],
  onModerateWaterCamera,
  onDeleteWaterCamera,
  commercialWaters = [],
  onToggleWaterActive,
  onDeleteWater,
  onSetWaterPromo,
  leagues = [],
  onDeleteLeague,
  forumPosts: rawForumPosts = [],
  onAdminUpdateForumPost,
  onDeleteForumPost,
  appSettings = { registrationCenterVisibility: 'all' },
  onUpdateAppSettings,
  onDownloadSite,
  downloadingSiteMode = null,
  onUpdateCompetitionSponsors,
  securityBans = [],
  securityAuditLogs = [],
  onCreateSecurityBan,
  onRevokeSecurityBan,
  onGetAuthToken,
  onResetTestDataForPresentation,
  accessCodes = [],
  orgCodeRequests = [],
  codeContactRequests = [],
  registeredMembersCount = 0,
  onGenerateAccessCodes,
  onApproveOrgCodeRequest,
  onRejectOrgCodeRequest,
  onApproveCodeContactRequest,
  onRejectCodeContactRequest,
  onRevokeAccessCode,
  userProfiles = [],
  privateContacts = {},
  paymentSubmissions = [],
  youtuberProfiles = [],
  youtuberReports = [],
  youtuberAuditLogs = [],
  onApproveUserAccount,
  onRejectUserAccount,
  onSetMemberTierStatus,
  onDeleteMemberAccount,
  onAssignHonoraryBadge,
  aiAgentAuditLogs = [],
  onExecuteAdminAiAction,
  onRejectAdminAiAction,
  onApprovePayment,
  onRejectPayment,
  onApproveYoutuber,
  onRejectYoutuber,
  onApproveYoutuberUrlChange,
  onRejectYoutuberUrlChange,
  onWarnYoutuber,
  onDisableYoutuber,
  onRestoreYoutuber,
  onDeleteYoutuberPermanently,
  onResolveYoutuberReport,
  euBillingRequests = [],
  euDonations = [],
  onModerateEuRequest,
}) => {
  const { lang, m, locale } = useI18n();
  const { enabledCountries } = useEnabledCountries();
  const pb = getPhaseBText(lang);
  const pd = getPhaseDText(lang);
  const pg = getPhaseGText(lang);
  const ui = ADMIN_COPY[lang] || ADMIN_COPY.en;
  const [usersBackupMsg, setUsersBackupMsg] = useState<string | null>(null);

  const handleExportUsersBackup = (format: 'json' | 'csv') => {
    if (!isFullAdmin || !isPrimaryAdmin) return;
    const nowMs = Date.now();
    const dateSlug = new Date(nowMs).toISOString().slice(0, 10);

    const rows = userProfiles.map((u) => {
      const hasActivePremium =
        Boolean(u.premiumPermanent) ||
        u.subscriptionStatus === 'active' ||
        (typeof u.premiumUntilMs === 'number' && u.premiumUntilMs > nowMs);
      const hasActiveTrial =
        !hasActivePremium && typeof u.trialEndsAtMs === 'number' && u.trialEndsAtMs > nowMs;

      const statusClanarine = u.premiumPermanent
        ? 'trajna'
        : u.subscriptionStatus === 'canceled'
          ? 'otkazana'
          : hasActivePremium
            ? 'aktivna'
            : hasActiveTrial
              ? 'probni_period'
              : 'besplatna / istekla';

      const datumIsteka = u.premiumPermanent
        ? 'Trajno'
        : typeof u.premiumUntilMs === 'number' && u.premiumUntilMs > 0
          ? new Date(u.premiumUntilMs).toISOString().slice(0, 10)
          : typeof u.trialEndsAtMs === 'number' && u.trialEndsAtMs > 0
            ? new Date(u.trialEndsAtMs).toISOString().slice(0, 10)
            : '';

      return {
        id: u.id,
        ime: u.displayName || 'Ribolovac',
        email: u.email || '',
        uloga: u.accountRole || 'angler',
        statusClanarine,
        datumIsteka,
        drzava: u.preferredCountryCode || 'RS',
      };
    });

    let blob: Blob;
    let filename: string;

    if (format === 'json') {
      const payload = {
        app: 'EuroFishHub',
        sourceCollection: 'users',
        exportedAtIso: new Date(nowMs).toISOString(),
        totalUsers: rows.length,
        users: rows,
      };
      blob = new Blob([JSON.stringify(payload, null, 2)], {
        type: 'application/json;charset=utf-8;',
      });
      filename = `eurofishhub-bekap-korisnika-${dateSlug}.json`;
    } else {
      const csvSafe = (raw: string): string => {
        const str = String(raw ?? '');
        const neutralized = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
        return `"${neutralized.replace(/"/g, '""')}"`;
      };
      const header = ['ID', 'Ime', 'Email', 'Uloga', 'Status clanarine', 'Datum isteka', 'Drzava']
        .map(csvSafe)
        .join(',');
      const lines = rows.map((r) =>
        [r.id, r.ime, r.email, r.uloga, r.statusClanarine, r.datumIsteka, r.drzava]
          .map(csvSafe)
          .join(',')
      );
      blob = new Blob(['\uFEFF' + [header, ...lines].join('\r\n')], {
        type: 'text/csv;charset=utf-8;',
      });
      filename = `eurofishhub-bekap-korisnika-${dateSlug}.csv`;
    }

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);

    setUsersBackupMsg(
      lang === 'sr'
        ? `Preuzet bekap ${rows.length} korisnika (${format.toUpperCase()}): ${filename}`
        : `Downloaded backup of ${rows.length} users (${format.toUpperCase()}): ${filename}`
    );
  };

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
    | 'accounts'
    | 'payments'
    | 'eu_polar'
    | 'youtubers'
    | 'codes'
    | 'site_settings'
    | 'security'
    | 'ai_mod'
    | 'ai_agent'
    | 'admins'
  >('competitions');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [previewCamera, setPreviewCamera] = useState<ViewableCamera | null>(null);

  // Per-shop duration selection map
  const [durationByShop, setDurationByShop] = useState<Record<string, number>>({});
  // Per-shop VIP banner duration selection map & error banner
  const [vipDaysByShop, setVipDaysByShop] = useState<Record<string, number>>({});
  const [vipError, setVipError] = useState<string | null>(null);
  // Per-water "Odmor za dušu" promo duration, tagline & busy state
  const [waterPromoDaysById, setWaterPromoDaysById] = useState<Record<string, number>>({});
  const [waterPromoTaglineById, setWaterPromoTaglineById] = useState<Record<string, string>>({});
  const [waterPromoBusyId, setWaterPromoBusyId] = useState<string | null>(null);
  const [waterPromoError, setWaterPromoError] = useState<string | null>(null);
  const [classifiedDeleteError, setClassifiedDeleteError] = useState<string | null>(null);

  // Primary-Admin presentation test data reset state
  const [resetPersonalLogs, setResetPersonalLogs] = useState(true);
  const [resetOrganizations, setResetOrganizations] = useState(true);
  const [resetMarketAndEvents, setResetMarketAndEvents] = useState(true);
  const [resetConfirmChecked, setResetConfirmChecked] = useState(false);
  const [resetRunning, setResetRunning] = useState(false);
  const [resetResultMsg, setResetResultMsg] = useState<string | null>(null);
  const [resetErrorMsg, setResetErrorMsg] = useState<string | null>(null);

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
  const [bannerPhotoBusy, setBannerPhotoBusy] = useState(false);
  const [bannerFormError, setBannerFormError] = useState<string | null>(null);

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

  // Admin delegation & staff invite form state
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminNote, setNewAdminNote] = useState('');
  const [inviteRole, setInviteRole] = useState<StaffInviteRole>('moderator');
  const [inviteCountries, setInviteCountries] = useState<string[]>(['RS']);
  const [generatedInvite, setGeneratedInvite] = useState<StaffInviteEntry | null>(null);
  const [copiedCodeId, setCopiedCodeId] = useState<string | null>(null);
  const [adminError, setAdminError] = useState<string | null>(null);
  const [adminNotice, setAdminNotice] = useState<string | null>(null);

  // Modular Countries & Public App URL state
  const [countryToEnable, setCountryToEnable] = useState('');
  const [publicUrlDraft, setPublicUrlDraft] = useState(appSettings.publicAppUrl || '');
  const [publicUrlSavedFlag, setPublicUrlSavedFlag] = useState(false);

  if (!isOpen) return null;

  // Scope moderation data to assigned countries for Country Moderators
  const normalizedModCountries = moderatorCountries.map((c) => c.trim().toUpperCase()).filter(Boolean);
  const isCountryModOnly = !isFullAdmin && normalizedModCountries.length > 0;
  const allowCountry = (cc?: string): boolean => {
    if (!isCountryModOnly) return true;
    const code = (cc || 'RS').trim().toUpperCase();
    return normalizedModCountries.includes(code);
  };

  const associations = isCountryModOnly
    ? rawAssociations.filter((a) => allowCountry(a.countryCode))
    : rawAssociations;
  const nationalFederations = isCountryModOnly
    ? rawNationalFederations.filter((f) => allowCountry(f.countryCode))
    : rawNationalFederations;
  const commercialOrganizers = isCountryModOnly
    ? rawCommercialOrganizers.filter((o) => allowCountry(o.countryCode))
    : rawCommercialOrganizers;
  const competitions = isCountryModOnly
    ? rawCompetitions.filter((c) => allowCountry(c.countryCode))
    : rawCompetitions;
  const wardenProfiles = isCountryModOnly
    ? rawWardenProfiles.filter((w) => allowCountry(w.countryCode))
    : rawWardenProfiles;
  const shops = isCountryModOnly
    ? rawShops.filter((s) => allowCountry(s.countryCode))
    : rawShops;
  const shopCountryById = new Map<string, string>(
    rawShops.map((s) => [s.id, (s.countryCode || 'RS').trim().toUpperCase()])
  );
  const compCountryById = new Map<string, string>(
    rawCompetitions.map((c) => [c.id, (c.countryCode || 'RS').trim().toUpperCase()])
  );
  const adCountryById = new Map<string, string>(
    [...rawPendingClassifieds, ...rawArchivedClassifieds].map((a) => [
      a.id,
      (a.countryCode || 'RS').trim().toUpperCase(),
    ])
  );
  const classifiedReports = isCountryModOnly
    ? rawClassifiedReports.filter((r) => allowCountry(adCountryById.get(r.adId)))
    : rawClassifiedReports;
  const shopReports = isCountryModOnly
    ? rawShopReports.filter((r) => allowCountry(shopCountryById.get(r.shopId)))
    : rawShopReports;
  const competitionReports = isCountryModOnly
    ? rawCompetitionReports.filter((r) => allowCountry(compCountryById.get(r.compId)))
    : rawCompetitionReports;
  const waterCountryById = new Map<string, string>(
    commercialWaters.map((w) => [w.id, (w.countryCode || 'RS').trim().toUpperCase()])
  );
  const waterReports = isCountryModOnly
    ? rawWaterReports.filter((r) => allowCountry(waterCountryById.get(r.waterId)))
    : rawWaterReports;
  const archivedClassifieds = isCountryModOnly
    ? rawArchivedClassifieds.filter((a) => allowCountry(a.countryCode))
    : rawArchivedClassifieds;
  const pendingClassifieds = isCountryModOnly
    ? rawPendingClassifieds.filter((a) => allowCountry(a.countryCode))
    : rawPendingClassifieds;
  const forumPosts = isCountryModOnly
    ? rawForumPosts.filter((p) => allowCountry(p.countryCode))
    : rawForumPosts;
  const restrictedZones = isCountryModOnly && !normalizedModCountries.includes('RS')
    ? []
    : rawRestrictedZones;
  const mapRamps = isCountryModOnly && !normalizedModCountries.includes('RS')
    ? []
    : rawMapRamps;
  const poachingReports = isCountryModOnly && !normalizedModCountries.includes('RS')
    ? []
    : rawPoachingReports;
  const waterCameras = isCountryModOnly
    ? rawWaterCameras.filter((cam) => allowCountry(cam.countryCode))
    : rawWaterCameras;

  const activeEnabledCountries = normalizeEnabledCountries(
    appSettings.enabledCountries || DEFAULT_ENABLED_COUNTRIES
  );
  const inactiveCountryModules = EUROPEAN_COUNTRY_MODULES.filter(
    (cm) => !activeEnabledCountries.includes(cm.code)
  );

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

  const pendingWaterPromoCount = commercialWaters.filter(
    (w) => Boolean(w.promoBannerRequested) && !isWaterPromoActive(w, nowMs)
  ).length;
  const activeWaterPromoCount = commercialWaters.filter((w) => isWaterPromoActive(w, nowMs)).length;
  const sortedWatersForPromo = [...commercialWaters].sort((a, b) => {
    const aReq = a.promoBannerRequested && !isWaterPromoActive(a, nowMs) ? 0 : 1;
    const bReq = b.promoBannerRequested && !isWaterPromoActive(b, nowMs) ? 0 : 1;
    if (aReq !== bReq) return aReq - bReq;
    const aAct = isWaterPromoActive(a, nowMs) ? 0 : 1;
    const bAct = isWaterPromoActive(b, nowMs) ? 0 : 1;
    if (aAct !== bAct) return aAct - bAct;
    return (b.promoBannerClicks || 0) - (a.promoBannerClicks || 0);
  });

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
  const openWaterReportsCount = waterReports.filter((r) => r.status === 'open').length;
  const totalOpenReportsCount =
    openClassifiedReportsCount +
    openShopReportsCount +
    openCompetitionReportsCount +
    openWaterReportsCount;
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
  const sortedWaterReports = [...waterReports].sort((a, b) => {
    const order = (st: CommercialWaterReport['status']) => (st === 'open' ? 0 : st === 'resolved' ? 1 : 2);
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
      if (reason === 'lazna_firma') return 'Lažni profil / netačni podaci';
      if (reason === 'obmanjujuca_ponuda') return 'Obmanjujuća ponuda / cena';
      if (reason === 'zabranjena_oprema') return 'Zabranjena oprema';
      return 'Drugo kršenje zakona';
    }
    if (reason === 'lazna_firma') return 'Fake profile / inaccurate details';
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

  const waterReportReasonLabel = (reason: CommercialWaterReportReason): string => {
    if (lang === 'sr') {
      if (reason === 'netacni_podaci') return 'Netačni podaci / cena';
      if (reason === 'prevara_naplata') return 'Sumnja na prevaru / lažan oglas';
      if (reason === 'nebezbedna_voda') return 'Nebezbedna voda / kršenje propisa';
      return 'Drugi razlog';
    }
    if (reason === 'netacni_podaci') return 'Inaccurate data / pricing';
    if (reason === 'prevara_naplata') return 'Suspected scam / fake listing';
    if (reason === 'nebezbedna_voda') return 'Unsafe venue / law violation';
    return 'Other';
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

  const handleBannerImageFiles = async (files: File[]) => {
    const file = files[0];
    if (!file) return;
    setBannerFormError(null);
    setBannerPhotoBusy(true);
    try {
      let dataUrl = await compressImageFile(file, 1200, 0.78, 240000);
      if (dataUrl.length > 350000) {
        dataUrl = await compressImageFile(file, 900, 0.65, 220000);
      }
      setImageUrl(dataUrl);
    } catch (err) {
      setBannerFormError(
        err instanceof Error
          ? err.message
          : lang === 'sr'
            ? 'Nije uspelo učitavanje slike banera.'
            : 'Failed to load banner image.'
      );
    } finally {
      setBannerPhotoBusy(false);
    }
  };

  const handleCreateBanner = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!brandName.trim() || !title.trim()) return;
    setBannerFormError(null);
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

      const trimmedImg = imageUrl.trim();
      const safeImageUrl = trimmedImg
        ? trimmedImg.startsWith('data:image/')
          ? trimmedImg.slice(0, 380000)
          : trimmedImg.slice(0, 500)
        : undefined;

      await onSaveSponsorBanner({
        brandName: brandName.trim().slice(0, 80),
        title: title.trim().slice(0, 120),
        subtitle: subtitle.trim().slice(0, 240) || undefined,
        countryTag: countryTag.trim().slice(0, 40) || 'EU',
        targetUrl: targetUrl.trim().slice(0, 300) || undefined,
        imageUrl: safeImageUrl,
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
    } catch (err) {
      setBannerFormError(
        err instanceof Error
          ? err.message
          : lang === 'sr'
            ? 'Greška pri čuvanju banera.'
            : 'Failed to save banner.'
      );
    } finally {
      setSavingBanner(false);
    }
  };

  const handleGenerateInviteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!onGenerateStaffInvite) return;
    setAdminError(null);
    setAdminNotice(null);
    setGeneratedInvite(null);
    const cleanEmail = newAdminEmail.trim().toLowerCase();
    if (!/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/.test(cleanEmail)) {
      setAdminError(ui.errInvalidEmail);
      return;
    }
    if (inviteRole === 'moderator' && inviteCountries.length === 0) {
      setAdminError(
        lang === 'sr'
          ? 'Izaberite bar jednu državu za moderatora.'
          : 'Select at least one country for the moderator.'
      );
      return;
    }
    setBusyId('generate-invite');
    try {
      const created = await onGenerateStaffInvite({
        email: cleanEmail,
        role: inviteRole,
        countries: inviteRole === 'moderator' ? inviteCountries : [],
        note: newAdminNote.trim() || undefined,
      });
      setGeneratedInvite(created);
      setNewAdminEmail('');
      setNewAdminNote('');
      setAdminNotice(
        lang === 'sr'
          ? `Pristupni kod je generisan za ${created.email}. Pošaljite mu kod — nakon prijave automatski dobija pristup.`
          : `Access code generated for ${created.email}. Share it — signing in with this email & code activates access automatically.`
      );
    } catch (err) {
      setAdminError(err instanceof Error ? err.message : ui.errAddAdmin);
    } finally {
      setBusyId(null);
    }
  };

  const handleCopyInvite = async (entry: StaffInviteEntry) => {
    const roleText =
      entry.role === 'admin'
        ? lang === 'sr'
          ? 'Administrator'
          : 'Administrator'
        : lang === 'sr'
          ? `Moderator države (${(entry.countries || []).join(', ')})`
          : `Country Moderator (${(entry.countries || []).join(', ')})`;
    const shareText =
      lang === 'sr'
        ? `Ribolovački Duh — Pristupni kod (${roleText})\nEmail: ${entry.email}\nKod: ${entry.code}\nOtvori Prijava -> "Imam pristupni kod", upiši kod i prijavi se sa ovim emailom.`
        : `Fishing Spirit — Access Code (${roleText})\nEmail: ${entry.email}\nCode: ${entry.code}\nOpen Sign In -> "I have an access code", enter the code and sign in with this email.`;
    try {
      await navigator.clipboard.writeText(shareText);
      setCopiedCodeId(entry.code);
      window.setTimeout(() => setCopiedCodeId((prev) => (prev === entry.code ? null : prev)), 2500);
    } catch {
      // ignore clipboard fallback
    }
  };

  const toggleInviteCountry = (code: string) => {
    setInviteCountries((prev) =>
      prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code]
    );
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
                {isCountryModOnly
                  ? lang === 'sr'
                    ? `Moderatorski panel (${normalizedModCountries.join(', ')})`
                    : `Country Moderator Panel (${normalizedModCountries.join(', ')})`
                  : m.admin.modalTitle}
              </h2>
              <p className="text-xs text-[#5C6B63]">
                {isPrimaryAdmin
                  ? m.admin.primaryAdminLabel
                  : isFullAdmin
                    ? m.admin.delegatedAdminLabel
                    : lang === 'sr'
                      ? `Moderator države (${normalizedModCountries.join(', ')})`
                      : `Country Moderator (${normalizedModCountries.join(', ')})`}
                :{' '}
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

        {isCountryModOnly && (
          <div className="rounded-xl border border-[#134E3A]/20 bg-[#EEF2EC]/70 px-3.5 py-2.5 text-xs text-[#141E19]">
            {lang === 'sr'
              ? `Prikazan je isključivo sadržaj i moderacija za dodeljene države: ${normalizedModCountries.join(', ')}. Globalna podešavanja, baneri, preuzimanje sajta, QR kod i upravljanje pristupnim kodovima dostupni su samo administratorima.`
              : `Showing moderation exclusively for assigned countries: ${normalizedModCountries.join(', ')}. Global settings, banners, site exports, QR install, and access codes are restricted to administrators.`}
          </div>
        )}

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
          {isFullAdmin && (
            <button
              type="button"
              onClick={() => setTab('partners')}
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-colors tabular-nums ${
                tab === 'partners' ? 'bg-[#134E3A] text-white' : 'text-[#47554E]'
              }`}
            >
              <Globe2 className="h-3.5 w-3.5" aria-hidden="true" />
              {m.admin.tabBanners} ({sponsorBanners.length})
              {pendingWaterPromoCount > 0 && (
                <span className="ml-0.5 rounded-full bg-[#D97706] px-1.5 py-0.5 text-[10px] font-bold text-white tabular-nums">
                  +{pendingWaterPromoCount}
                </span>
              )}
            </button>
          )}
          <button
            type="button"
            onClick={() => setTab('map_field')}
            className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-colors tabular-nums ${
              tab === 'map_field' ? 'bg-[#134E3A] text-white' : 'text-[#47554E]'
            }`}
          >
            <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
            {pb.adminTabMapField} ({restrictedZones.length + mapRamps.length + poachingReports.length + waterCameras.length})
          </button>
          {isFullAdmin && (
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
          )}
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
            onClick={() => setTab('accounts')}
            className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-colors tabular-nums ${
              tab === 'accounts'
                ? 'bg-[#134E3A] text-white'
                : userProfiles.some((u) => u.approvalStatus === 'pending_approval')
                  ? 'bg-emerald-100 text-emerald-950'
                  : 'text-[#47554E]'
            }`}
          >
            <Users className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {lang === 'sr' ? 'Članovi' : 'Members'} ({userProfiles.length})
            </span>
            {userProfiles.some((u) => u.approvalStatus === 'pending_approval') && (
              <span className="rounded bg-amber-500 px-1.5 py-0.5 text-[10px] font-bold text-white">
                +{userProfiles.filter((u) => u.approvalStatus === 'pending_approval').length}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => setTab('payments')}
            className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-colors tabular-nums ${
              tab === 'payments'
                ? 'bg-amber-600 text-white'
                : paymentSubmissions.some((p) => p.status === 'pending')
                  ? 'bg-amber-100 text-amber-950'
                  : 'text-[#47554E]'
            }`}
          >
            <Crown className="h-3.5 w-3.5" aria-hidden="true" />
            Uplate & Donacije ({paymentSubmissions.filter((p) => p.status === 'pending').length})
          </button>
          {isFullAdmin && (
            <button
              type="button"
              onClick={() => setTab('eu_polar')}
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-colors tabular-nums ${
                tab === 'eu_polar'
                  ? 'bg-[#134E3A] text-white'
                  : euBillingRequests.some((r) => r.status === 'pending_review')
                    ? 'bg-emerald-100 text-emerald-950'
                    : 'text-[#47554E]'
              }`}
            >
              <Globe className="h-3.5 w-3.5" aria-hidden="true" />
              Evropa (EU) – Polar (
              {euBillingRequests.filter((r) => r.status === 'pending_review').length})
            </button>
          )}
          <button
            type="button"
            onClick={() => setTab('youtubers')}
            className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-colors tabular-nums ${
              tab === 'youtubers'
                ? 'bg-red-600 text-white'
                : youtuberProfiles.some((y) => y.status === 'pending' || Boolean(y.pendingChannelUrl)) ||
                    youtuberReports.some((r) => r.status === 'open')
                  ? 'bg-red-100 text-red-950'
                  : 'text-[#47554E]'
            }`}
          >
            <Video className="h-3.5 w-3.5" aria-hidden="true" />
            YouTuberi (
            {youtuberProfiles.filter((y) => y.status === 'pending').length +
              youtuberReports.filter((r) => r.status === 'open').length}
            )
          </button>
          {isFullAdmin && (
            <button
              type="button"
              onClick={() => setTab('codes')}
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-colors tabular-nums ${
                tab === 'codes'
                  ? 'bg-amber-600 text-white'
                  : orgCodeRequests.some((r) => r.status === 'pending')
                    ? 'bg-amber-100 text-amber-950'
                    : 'text-[#47554E]'
              }`}
            >
              <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
              Kodovi & Premijum
              <span className="rounded bg-black/15 px-1.5 py-0.5 text-[10px] font-bold uppercase">
                {appSettings.appTierMode === 'premium' ? 'v1.0' : 'DEMO'}
              </span>
              {orgCodeRequests.filter((r) => r.status === 'pending').length > 0 && (
                <span className="rounded-full bg-amber-600 px-1.5 py-0.5 text-[10px] font-extrabold text-white">
                  {orgCodeRequests.filter((r) => r.status === 'pending').length}
                </span>
              )}
            </button>
          )}
          {isFullAdmin && (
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
          )}
          {isFullAdmin && (
            <button
              type="button"
              onClick={() => setTab('security')}
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-colors tabular-nums ${
                tab === 'security'
                  ? 'bg-[#991B1B] text-white'
                  : appSettings.killSwitchAi ||
                      appSettings.killSwitchClassifieds ||
                      appSettings.killSwitchRegistrations
                    ? 'bg-red-100 text-red-900'
                    : 'text-[#47554E]'
              }`}
            >
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Bezbednost ({securityBans.filter((b) => b.active).length})
            </button>
          )}
          {isFullAdmin && (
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
          )}
          {isFullAdmin && onGetAuthToken && (
            <button
              type="button"
              onClick={() => setTab('ai_agent')}
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-colors ${
                tab === 'ai_agent'
                  ? 'bg-[#134E3A] text-white'
                  : 'bg-[#EEF4F0] text-[#134E3A] hover:bg-[#DCE7E0]'
              }`}
            >
              <Bot className="h-3.5 w-3.5" aria-hidden="true" />
              {lang === 'sr' ? 'AI Agent (Admin)' : 'AI Agent (Admin)'}
            </button>
          )}
          {isFullAdmin && (
            <button
              type="button"
              onClick={() => setTab('admins')}
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-colors tabular-nums ${
                tab === 'admins' ? 'bg-[#134E3A] text-white' : 'text-[#47554E]'
              }`}
            >
              <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
              {m.admin.tabAdmins} ({delegatedAdmins.length + countryModerators.length + 1})
            </button>
          )}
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
                          {comp.gatheringTime ? ` · ${lang === 'sr' ? 'Skup' : 'Gathering'} ${comp.gatheringTime}` : ''}
                          {comp.startTime ? ` · Start ${comp.startTime}` : ''}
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
                      {comp.eventSponsorName && !comp.competitionSponsors?.generalSponsor && (
                        <p className="text-xs font-semibold text-[#B45309]">
                          {lang === 'sr' ? 'Sponzor kupa' : 'Cup Sponsor'}: {comp.eventSponsorName}
                        </p>
                      )}
                      {(comp.competitionSponsors?.generalSponsor ||
                        (comp.competitionSponsors?.otherSponsors &&
                          comp.competitionSponsors.otherSponsors.length > 0) ||
                        comp.eventSponsorName) && (
                        <div className="mt-2 rounded-xl border border-[#F59E0B]/35 bg-[#FFFBEB] p-2.5 space-y-1.5">
                          <p className="text-[10px] font-bold uppercase tracking-wider text-[#92400E]">
                            {pg.adminCompSponsorsTitle}
                          </p>
                          {(comp.competitionSponsors?.generalSponsor || comp.eventSponsorName) && (() => {
                            const gen = comp.competitionSponsors?.generalSponsor || {
                              name: comp.eventSponsorName || '',
                              logoUrl: comp.eventSponsorLogoUrl,
                              link: comp.eventSponsorUrl,
                              hiddenByAdmin: false,
                            };
                            const isHidden = Boolean(gen.hiddenByAdmin);
                            return (
                              <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#FDE68A] bg-white px-2.5 py-1.5 text-[11px]">
                                <div className="min-w-0">
                                  <span className="font-bold text-[#92400E]">★ {gen.name}</span>
                                  {isHidden && (
                                    <span className="ml-2 text-[10px] font-semibold text-[#991B1B]">
                                      ({pg.adminCompSponsorsHiddenTag})
                                    </span>
                                  )}
                                </div>
                                {onUpdateCompetitionSponsors && (
                                  <div className="flex items-center gap-1">
                                    <button
                                      type="button"
                                      disabled={busyId === `sp-${comp.id}`}
                                      onClick={async () => {
                                        setBusyId(`sp-${comp.id}`);
                                        try {
                                          const nextBlock: CompetitionSponsorsBlock = {
                                            generalSponsor: { ...gen, hiddenByAdmin: !isHidden },
                                            otherSponsors: comp.competitionSponsors?.otherSponsors || [],
                                          };
                                          await onUpdateCompetitionSponsors(comp.id, nextBlock, false);
                                        } finally {
                                          setBusyId(null);
                                        }
                                      }}
                                      className="inline-flex h-7 items-center gap-1 rounded-md border border-[#DDE3DA] bg-[#F7F8F5] px-2 text-[10px] font-semibold text-[#141E19] hover:bg-[#EEF2EC]"
                                    >
                                      {isHidden ? (
                                        <>
                                          <Eye className="h-3 w-3" aria-hidden="true" />
                                          {pg.adminCompSponsorsShow}
                                        </>
                                      ) : (
                                        <>
                                          <EyeOff className="h-3 w-3" aria-hidden="true" />
                                          {pg.adminCompSponsorsHide}
                                        </>
                                      )}
                                    </button>
                                    <button
                                      type="button"
                                      disabled={busyId === `sp-${comp.id}`}
                                      onClick={async () => {
                                        setBusyId(`sp-${comp.id}`);
                                        try {
                                          const remainingOthers = comp.competitionSponsors?.otherSponsors || [];
                                          const nextBlock: CompetitionSponsorsBlock | undefined =
                                            remainingOthers.length > 0
                                              ? { otherSponsors: remainingOthers }
                                              : undefined;
                                          await onUpdateCompetitionSponsors(comp.id, nextBlock, true);
                                        } finally {
                                          setBusyId(null);
                                        }
                                      }}
                                      className="inline-flex h-7 items-center gap-1 rounded-md border border-[#FCA5A5] bg-[#FEF2F2] px-2 text-[10px] font-semibold text-[#991B1B] hover:bg-[#FEE2E2]"
                                    >
                                      <Trash2 className="h-3 w-3" aria-hidden="true" />
                                      {pg.adminCompSponsorsDelete}
                                    </button>
                                  </div>
                                )}
                              </div>
                            );
                          })()}
                          {(comp.competitionSponsors?.otherSponsors || []).map((other) => {
                            const isHidden = Boolean(other.hiddenByAdmin);
                            return (
                              <div
                                key={other.id}
                                className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#EEF2EC] bg-white px-2.5 py-1.5 text-[11px]"
                              >
                                <div className="min-w-0">
                                  <span className="font-semibold text-[#141E19]">{other.name}</span>
                                  {isHidden && (
                                    <span className="ml-2 text-[10px] font-semibold text-[#991B1B]">
                                      ({pg.adminCompSponsorsHiddenTag})
                                    </span>
                                  )}
                                </div>
                                {onUpdateCompetitionSponsors && (
                                  <div className="flex items-center gap-1">
                                    <button
                                      type="button"
                                      disabled={busyId === `sp-${comp.id}`}
                                      onClick={async () => {
                                        setBusyId(`sp-${comp.id}`);
                                        try {
                                          const nextOthers = (comp.competitionSponsors?.otherSponsors || []).map((o) =>
                                            o.id === other.id ? { ...o, hiddenByAdmin: !isHidden } : o
                                          );
                                          await onUpdateCompetitionSponsors(
                                            comp.id,
                                            {
                                              ...(comp.competitionSponsors?.generalSponsor
                                                ? { generalSponsor: comp.competitionSponsors.generalSponsor }
                                                : {}),
                                              otherSponsors: nextOthers,
                                            },
                                            false
                                          );
                                        } finally {
                                          setBusyId(null);
                                        }
                                      }}
                                      className="inline-flex h-7 items-center gap-1 rounded-md border border-[#DDE3DA] bg-[#F7F8F5] px-2 text-[10px] font-semibold text-[#141E19] hover:bg-[#EEF2EC]"
                                    >
                                      {isHidden ? (
                                        <>
                                          <Eye className="h-3 w-3" aria-hidden="true" />
                                          {pg.adminCompSponsorsShow}
                                        </>
                                      ) : (
                                        <>
                                          <EyeOff className="h-3 w-3" aria-hidden="true" />
                                          {pg.adminCompSponsorsHide}
                                        </>
                                      )}
                                    </button>
                                    <button
                                      type="button"
                                      disabled={busyId === `sp-${comp.id}`}
                                      onClick={async () => {
                                        setBusyId(`sp-${comp.id}`);
                                        try {
                                          const nextOthers = (comp.competitionSponsors?.otherSponsors || []).filter(
                                            (o) => o.id !== other.id
                                          );
                                          const hasGen = Boolean(comp.competitionSponsors?.generalSponsor);
                                          const nextBlock: CompetitionSponsorsBlock | undefined =
                                            hasGen || nextOthers.length > 0
                                              ? {
                                                  ...(comp.competitionSponsors?.generalSponsor
                                                    ? { generalSponsor: comp.competitionSponsors.generalSponsor }
                                                    : {}),
                                                  otherSponsors: nextOthers,
                                                }
                                              : undefined;
                                          await onUpdateCompetitionSponsors(comp.id, nextBlock, false);
                                        } finally {
                                          setBusyId(null);
                                        }
                                      }}
                                      className="inline-flex h-7 items-center gap-1 rounded-md border border-[#FCA5A5] bg-[#FEF2F2] px-2 text-[10px] font-semibold text-[#991B1B] hover:bg-[#FEE2E2]"
                                    >
                                      <Trash2 className="h-3 w-3" aria-hidden="true" />
                                      {pg.adminCompSponsorsDelete}
                                    </button>
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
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

        {/* TAB: CLASSIFIED AD REPORTS (PREVARA / ZABRANJENA OPREMA) + PENDING APPROVAL + 45-DAY DELETED ADS ARCHIVE */}
        {tab === 'reports' && (
          <div className="space-y-6">
            {/* Section 0: Pending Classified Ads (Manual Admin Approval) */}
            {onModerateClassified && pendingClassifieds.length > 0 && (
              <div className="space-y-3">
                <h3 className="flex items-center gap-1.5 font-display text-sm font-bold text-[#92400E]">
                  <Clock className="h-4 w-4 text-[#D97706]" aria-hidden="true" />
                  {lang === 'sr'
                    ? `Mali oglasi na čekanju za ručno odobrenje (${pendingClassifieds.length})`
                    : `Pending Classifieds Awaiting Approval (${pendingClassifieds.length})`}
                </h3>
                <div className="space-y-2.5">
                  {pendingClassifieds.map((ad) => (
                    <div
                      key={ad.id}
                      className="flex flex-col gap-2.5 rounded-2xl border border-[#FDE68A] bg-[#FFFBEB] p-3.5 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="min-w-0 space-y-0.5">
                        <p className="text-sm font-bold text-[#141E19] truncate">{ad.title}</p>
                        <p className="text-xs text-[#47554E] line-clamp-2">{ad.description}</p>
                        <p className="text-[11px] text-[#5C6B63]">
                          {ad.authorName} · {ad.city || ad.countryCode || 'RS'} · {ad.phone}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <button
                          type="button"
                          disabled={busyId === ad.id}
                          onClick={async () => {
                            setBusyId(ad.id);
                            try {
                              await onModerateClassified(ad.id, 'approved');
                            } finally {
                              setBusyId(null);
                            }
                          }}
                          className="inline-flex min-h-[36px] items-center gap-1 rounded-xl bg-[#134E3A] px-3 text-xs font-bold text-white hover:bg-[#0F3F2F] disabled:opacity-50"
                        >
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          {m.admin.approveBtn}
                        </button>
                        <button
                          type="button"
                          disabled={busyId === ad.id}
                          onClick={async () => {
                            setBusyId(ad.id);
                            try {
                              await onModerateClassified(ad.id, 'rejected');
                            } finally {
                              setBusyId(null);
                            }
                          }}
                          className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-[#FCA5A5] bg-white px-3 text-xs font-bold text-[#991B1B] hover:bg-[#FEF2F2] disabled:opacity-50"
                        >
                          {m.admin.rejectBtn}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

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

              {classifiedDeleteError && (
                <div className="rounded-xl border border-[#DC2626]/35 bg-[#FEF2F2] px-3.5 py-2.5 text-xs font-semibold text-[#991B1B]">
                  {classifiedDeleteError}
                </div>
              )}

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
                              setClassifiedDeleteError(null);
                              setBusyId(rep.id);
                              try {
                                await onSoftDeleteClassifiedAd(rep.adId);
                                if (onUpdateClassifiedReportStatus && rep.status === 'open') {
                                  await onUpdateClassifiedReportStatus(rep.id, 'resolved');
                                }
                              } catch (err) {
                                setClassifiedDeleteError(
                                  err instanceof Error
                                    ? err.message
                                    : lang === 'sr'
                                      ? 'Greška pri uklanjanju oglasa iz baze.'
                                      : 'Failed to remove ad from database.'
                                );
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

            {/* Section 1D: Incoming Commercial Water Reports */}
            <div className="space-y-3 border-t border-[#DDE3DA] pt-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="flex items-center gap-1.5 font-display text-sm font-bold text-[#141E19]">
                  <Waves className="h-4 w-4 text-[#991B1B]" aria-hidden="true" />
                  {lang === 'sr'
                    ? `Prijave privrednih jezera i voda (${sortedWaterReports.length})`
                    : `Reported Commercial Waters (${sortedWaterReports.length})`}
                </h3>
              </div>

              {sortedWaterReports.length === 0 ? (
                <p className="rounded-xl border border-dashed border-[#DDE3DA] bg-[#F7F8F5] p-4 text-xs text-[#5C6B63]">
                  {lang === 'sr'
                    ? 'Trenutno nema prijava za privredna jezera i revire.'
                    : 'No commercial water reports at this time.'}
                </p>
              ) : (
                sortedWaterReports.map((rep) => {
                  const targetWater = commercialWaters.find((w) => w.id === rep.waterId);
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
                            {waterReportReasonLabel(rep.reason)}
                          </span>
                          {rep.createdAtIso && (
                            <span className="text-[11px] text-[#5C6B63]">
                              {new Date(rep.createdAtIso).toLocaleString(locale)}
                            </span>
                          )}
                        </div>
                        <span className="font-mono text-[10px] text-[#5C6B63]">#{rep.waterId}</span>
                      </div>

                      <div>
                        <p className="font-display text-sm font-bold text-[#141E19]">
                          {rep.waterName}
                        </p>
                        <p className="text-xs text-[#47554E]">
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
                        {targetWater && targetWater.isActive && onToggleWaterActive && (
                          <button
                            type="button"
                            disabled={busyId === rep.id}
                            onClick={async () => {
                              setBusyId(rep.id);
                              try {
                                await onToggleWaterActive(targetWater);
                                if (onUpdateWaterReportStatus && rep.status === 'open') {
                                  await onUpdateWaterReportStatus(rep.id, 'resolved');
                                }
                              } finally {
                                setBusyId(null);
                              }
                            }}
                            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-[#B45309] px-3 text-xs font-semibold text-white hover:bg-[#92400E] disabled:opacity-50"
                          >
                            {lang === 'sr' ? 'Pauziraj oglas vode' : 'Pause listing'}
                          </button>
                        )}
                        {targetWater && onDeleteWater && (
                          <button
                            type="button"
                            disabled={busyId === rep.id}
                            onClick={async () => {
                              setBusyId(rep.id);
                              try {
                                await onDeleteWater(targetWater.id);
                                if (onUpdateWaterReportStatus && rep.status === 'open') {
                                  await onUpdateWaterReportStatus(rep.id, 'resolved');
                                }
                              } finally {
                                setBusyId(null);
                              }
                            }}
                            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-[#991B1B] px-3 text-xs font-semibold text-white hover:bg-[#7F1D1D] disabled:opacity-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            {lang === 'sr' ? 'Obriši oglas vode' : 'Delete listing'}
                          </button>
                        )}
                        {onUpdateWaterReportStatus && rep.status === 'open' && (
                          <>
                            <button
                              type="button"
                              disabled={busyId === rep.id}
                              onClick={async () => {
                                setBusyId(rep.id);
                                try {
                                  await onUpdateWaterReportStatus(rep.id, 'resolved');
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
                                  await onUpdateWaterReportStatus(rep.id, 'dismissed');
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
                        {onDeleteWaterReport && (
                          <button
                            type="button"
                            disabled={busyId === rep.id}
                            onClick={async () => {
                              setBusyId(rep.id);
                              try {
                                await onDeleteWaterReport(rep.id);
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

        {/* TAB: COUNTRY FEATURED ADS, COMMERCIAL WATER PROMO (WEB + AAB) & GOOGLE ADSENSE */}
        {isFullAdmin && tab === 'partners' && (
          <div className="space-y-4">
            {/* Odmor za dušu · Promocija privrednih jezera u Malim oglasima (Web + Android AAB) */}
            {onSetWaterPromo && (
              <section className="rounded-2xl border border-[#134E3A]/25 bg-[#F7F8F5] p-4 space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <Waves className="h-4 w-4 text-[#134E3A]" aria-hidden="true" />
                      <h3 className="text-sm font-bold text-[#141E19]">
                        {lang === 'sr'
                          ? 'Odmor za dušu · Promocija privrednih jezera (Mali oglasi · Web + Android AAB)'
                          : 'Soul Retreat · Commercial Waters Promo (Classifieds · Web + Android AAB)'}
                      </h3>
                    </div>
                    <p className="mt-1 text-xs text-[#47554E]">
                      {lang === 'sr'
                        ? 'Aktivirana jezera se diskretno smenjuju u donjoj traci Malih oglasa (1 klik vodi direktno na to jezero) i automatski izlaze na vrh liste Privrednih jezera — i na sajtu i u Android .aab aplikaciji.'
                        : 'Activated lakes rotate discreetly in the Classifieds bottom bar (1 click jumps straight to that lake) and appear at the top of Commercial Waters on both Web and Android .aab.'}
                    </p>
                  </div>
                  <div className="text-right text-xs font-semibold text-[#134E3A] tabular-nums">
                    <span>
                      {lang === 'sr' ? 'Aktivnih' : 'Active'}: {activeWaterPromoCount}
                    </span>
                    {pendingWaterPromoCount > 0 && (
                      <span className="ml-2 text-[#B45309]">
                        · {lang === 'sr' ? 'Zahteva' : 'Requests'}: {pendingWaterPromoCount}
                      </span>
                    )}
                  </div>
                </div>

                {waterPromoError && (
                  <p className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-xs font-medium text-[#991B1B]">
                    {waterPromoError}
                  </p>
                )}

                {sortedWatersForPromo.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-[#DDE3DA] bg-white p-3.5 text-xs text-[#5C6B63]">
                    {lang === 'sr'
                      ? 'Trenutno nema registrovanih privrednih jezera.'
                      : 'No commercial waters registered yet.'}
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {sortedWatersForPromo.map((w) => {
                      const isActivePromo = isWaterPromoActive(w, nowMs);
                      const isPendingReq = Boolean(w.promoBannerRequested) && !isActivePromo;
                      const chosenDays =
                        waterPromoDaysById[w.id] ?? w.promoBannerDurationDays ?? 30;
                      const chosenTagline =
                        waterPromoTaglineById[w.id] !== undefined
                          ? waterPromoTaglineById[w.id]
                          : w.promoBannerTagline || '';
                      const expiryLabel = formatPromoExpiry(w.promoBannerExpiresAtIso, lang);
                      const isBusy = waterPromoBusyId === w.id;

                      return (
                        <div
                          key={w.id}
                          className={`rounded-xl border bg-white p-3 space-y-2.5 ${
                            isPendingReq
                              ? 'border-[#F59E0B]'
                              : isActivePromo
                                ? 'border-[#134E3A]/40'
                                : 'border-[#DDE3DA]'
                          }`}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                            <div className="min-w-0">
                              <p className="font-bold text-[#141E19] truncate">
                                {w.name}{' '}
                                <span className="font-normal text-[#5C6B63]">
                                  · {w.city} ({w.countryCode || 'RS'})
                                </span>
                              </p>
                              <p className="text-[11px] text-[#5C6B63] tabular-nums">
                                {isActivePromo ? (
                                  <span className="font-semibold text-[#134E3A]">
                                    {lang === 'sr'
                                      ? `Aktivno${expiryLabel ? ` do ${expiryLabel}` : ''}`
                                      : `Active${expiryLabel ? ` until ${expiryLabel}` : ''}`}
                                  </span>
                                ) : isPendingReq ? (
                                  <span className="font-semibold text-[#B45309]">
                                    {lang === 'sr'
                                      ? `Zahtev domaćina (${w.promoBannerDurationDays || 30} dana)`
                                      : `Host request (${w.promoBannerDurationDays || 30}d)`}
                                  </span>
                                ) : (
                                  <span>{lang === 'sr' ? 'Nije promovisano' : 'Not promoted'}</span>
                                )}
                                {' · '}
                                {lang === 'sr' ? 'Klikovi' : 'Clicks'}:{' '}
                                <strong className="font-mono text-[#141E19]">
                                  {w.promoBannerClicks || 0}
                                </strong>
                                {!w.isActive && (
                                  <span className="ml-1.5 text-[#991B1B]">
                                    ({lang === 'sr' ? 'jezero pauzirano' : 'lake paused'})
                                  </span>
                                )}
                              </p>
                            </div>
                          </div>

                          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                            <input
                              type="text"
                              maxLength={90}
                              value={chosenTagline}
                              onChange={(e) =>
                                setWaterPromoTaglineById((prev) => ({
                                  ...prev,
                                  [w.id]: e.target.value,
                                }))
                              }
                              placeholder={
                                lang === 'sr'
                                  ? 'Kratak promo slogan u traci (opciono)...'
                                  : 'Short strip tagline (optional)...'
                              }
                              className="min-h-[36px] flex-1 rounded-lg border border-[#DDE3DA] bg-[#F7F8F5] px-2.5 text-xs text-[#141E19] focus:bg-white"
                            />
                            <select
                              value={chosenDays}
                              onChange={(e) =>
                                setWaterPromoDaysById((prev) => ({
                                  ...prev,
                                  [w.id]: Number(e.target.value),
                                }))
                              }
                              aria-label={lang === 'sr' ? 'Trajanje promocije' : 'Promo duration'}
                              className="min-h-[36px] rounded-lg border border-[#DDE3DA] bg-white px-2 text-xs font-semibold text-[#141E19] tabular-nums"
                            >
                              <option value={7}>7 {lang === 'sr' ? 'dana' : 'd'}</option>
                              <option value={30}>30 {lang === 'sr' ? 'dana' : 'd'}</option>
                              <option value={60}>60 {lang === 'sr' ? 'dana' : 'd'}</option>
                              <option value={90}>90 {lang === 'sr' ? 'dana' : 'd'}</option>
                            </select>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={async () => {
                                  setWaterPromoError(null);
                                  setWaterPromoBusyId(w.id);
                                  try {
                                    await onSetWaterPromo(w.id, {
                                      active: true,
                                      durationDays: chosenDays,
                                      tagline: chosenTagline,
                                    });
                                  } catch (err) {
                                    setWaterPromoError(
                                      err instanceof Error ? err.message : 'Greška pri aktivaciji.'
                                    );
                                  } finally {
                                    setWaterPromoBusyId(null);
                                  }
                                }}
                                className="inline-flex min-h-[36px] items-center gap-1 rounded-lg bg-[#134E3A] px-3 text-xs font-semibold text-white hover:bg-[#0F3F2F] disabled:opacity-60"
                              >
                                <Crown className="h-3.5 w-3.5" aria-hidden="true" />
                                {isBusy
                                  ? '...'
                                  : isActivePromo
                                    ? lang === 'sr'
                                      ? 'Produži'
                                      : 'Extend'
                                    : lang === 'sr'
                                      ? 'Aktiviraj'
                                      : 'Activate'}
                              </button>
                              {(isActivePromo || isPendingReq) && (
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={async () => {
                                    setWaterPromoError(null);
                                    setWaterPromoBusyId(w.id);
                                    try {
                                      await onSetWaterPromo(w.id, { active: false });
                                    } catch (err) {
                                      setWaterPromoError(
                                        err instanceof Error ? err.message : 'Greška pri gašenju.'
                                      );
                                    } finally {
                                      setWaterPromoBusyId(null);
                                    }
                                  }}
                                  className="inline-flex min-h-[36px] items-center rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-2.5 text-xs font-semibold text-[#991B1B] hover:bg-[#FEE2E2] disabled:opacity-60"
                                >
                                  {isActivePromo
                                    ? lang === 'sr'
                                      ? 'Ugasi'
                                      : 'Turn off'
                                    : lang === 'sr'
                                      ? 'Odbij'
                                      : 'Dismiss'}
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            )}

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
                    {enabledCountries.map((cItem) => (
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
                          ? 'Generalni pokrovitelj — Takmičenja i kupovi (vrh sekcije)'
                          : 'General Patron — Competitions & Cups (top hero)'}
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
                    <div className="space-y-1.5">
                      <label className="block text-xs font-semibold text-[#47554E]">
                        {lang === 'sr' ? 'Slika / baner (otpremi ili URL)' : 'Banner image (upload or URL)'}
                      </label>
                      <PhotoUploadButtons
                        onFilesSelected={handleBannerImageFiles}
                        lang={lang}
                        busy={bannerPhotoBusy}
                        compact
                      />
                      {imageUrl.startsWith('data:image/') ? (
                        <div className="flex items-center gap-2 rounded-xl border border-[#DDE3DA] bg-white p-1.5">
                          <img
                            src={imageUrl}
                            alt="Pregled banera"
                            className="h-10 w-24 rounded-lg border border-[#DDE3DA] object-cover"
                          />
                          <button
                            type="button"
                            onClick={() => setImageUrl('')}
                            className="rounded-lg border border-[#FCA5A5] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#991B1B] hover:bg-[#FEF2F2]"
                          >
                            {lang === 'sr' ? 'Ukloni sliku' : 'Remove'}
                          </button>
                        </div>
                      ) : (
                        <input
                          type="url"
                          value={imageUrl}
                          onChange={(e) => setImageUrl(e.target.value)}
                          placeholder="ili nalepi https://... (opciono)"
                          className="min-h-[38px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-xs text-[#141E19]"
                        />
                      )}
                    </div>
                  </div>
                  {bannerFormError && (
                    <p className="rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] px-3 py-2 text-xs font-semibold text-[#991B1B]">
                      {bannerFormError}
                    </p>
                  )}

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
                          ? 'Prikaži sponzora kao pin na Mapi (pokrovitelj / sponzor)'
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
                <div className="space-y-2.5">
                  <p className="rounded-xl border border-[#DDE3DA] bg-white px-3 py-2 text-[11px] font-medium text-[#47554E]">
                    {lang === 'sr'
                      ? 'Google oglasi su potpuno isključeni u web/PWA verziji — ovaj blok se prikazuje isključivo u Android (.aab) aplikaciji.'
                      : 'Google Ads are disabled in the web/PWA version — this block is displayed exclusively inside the Android (.aab) app.'}
                  </p>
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
                          {lang === 'sr' ? 'Generalni pokrovitelj · Takmičenja i kupovi' : 'General Patron · Competitions & Cups'}
                        </span>
                      )}
                      <span className="font-bold text-[#141E19]">{b.brandName}</span> — {b.title}{' '}
                      <span className="font-mono text-[#5C6B63]">
                        (
                        {b.slotType === 'google_adsense'
                          ? 'Google Ads (AAB)'
                          : getLocalizedCountryName(b.countryTag, lang) || b.countryTag || 'EU'}
                        )
                      </span>
                      {b.slotType === 'brand_banner' && (
                        <span className="rounded-md border border-[#DDE3DA] bg-[#F7F8F5] px-1.5 py-0.5 text-[10px] font-semibold text-[#134E3A] tabular-nums">
                          {lang === 'sr'
                            ? `Prikazi: ${b.impressionsCount || 0} · Klikovi: ${b.clicksCount || 0}`
                            : `Views: ${b.impressionsCount || 0} · Clicks: ${b.clicksCount || 0}`}
                        </span>
                      )}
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

        {/* TAB: DELEGATED ADMINISTRATORS, COUNTRY MODERATORS & ACCESS CODES */}
        {isFullAdmin && tab === 'admins' && (
          <div className="space-y-4">
            <div className="rounded-2xl border border-[#DDE3DA] bg-[#F7F8F5] p-4 space-y-2">
              <h3 className="text-sm font-bold text-[#141E19]">
                {lang === 'sr'
                  ? 'Administratori, moderatori po državama i pristupni kodovi'
                  : 'Administrators, Country Moderators & Access Codes'}
              </h3>
              <p className="text-xs text-[#5C6B63]">
                {lang === 'sr'
                  ? 'Isključivo glavni administrator može da generiše jednokratne pristupne kodove. Kada pozvana osoba unese svoj email i kod u prijavi, automatski dobija ulogu administratora ili moderatora za dodeljene države.'
                  : 'Only the Primary Administrator can generate one-time access codes. When the invited user signs in with their email and code, their Admin or Country Moderator role activates automatically.'}
              </p>

              <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#134E3A]/30 bg-white px-4 py-3 text-xs">
                <div>
                  <span className="font-bold text-[#134E3A]">{m.admin.primaryAdminLabel}</span>
                  <p className="font-mono text-sm font-bold text-[#141E19]">{SUPER_ADMIN_EMAIL}</p>
                </div>
                <span className="rounded-lg bg-[#ECFDF5] px-2.5 py-1 text-[11px] font-bold text-[#065F46]">
                  Owner · Generator kodova
                </span>
              </div>
            </div>

            {/* PRIMARY ADMIN ONLY: GENERATE ACCESS CODE */}
            {isPrimaryAdmin && onGenerateStaffInvite ? (
              <form
                onSubmit={handleGenerateInviteSubmit}
                className="rounded-2xl border border-[#134E3A]/30 bg-white p-4 space-y-3.5"
              >
                <div className="flex items-center gap-2">
                  <KeyRound className="h-4 w-4 text-[#134E3A]" aria-hidden="true" />
                  <h4 className="text-sm font-bold text-[#141E19]">
                    {lang === 'sr'
                      ? 'Generiši pristupni kod (Admin ili Moderator države)'
                      : 'Generate Access Code (Admin or Country Moderator)'}
                  </h4>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="new-staff-email"
                      className="block text-xs font-semibold text-[#47554E]"
                    >
                      {lang === 'sr' ? 'Email osobe *' : 'Invitee Email *'}
                    </label>
                    <input
                      id="new-staff-email"
                      type="email"
                      required
                      value={newAdminEmail}
                      onChange={(e) => setNewAdminEmail(e.target.value)}
                      placeholder="ime.prezime@gmail.com"
                      className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-sm text-[#141E19]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="new-staff-role"
                      className="block text-xs font-semibold text-[#47554E]"
                    >
                      {lang === 'sr' ? 'Uloga *' : 'Role *'}
                    </label>
                    <select
                      id="new-staff-role"
                      value={inviteRole}
                      onChange={(e) => setInviteRole(e.target.value as StaffInviteRole)}
                      className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-sm font-semibold text-[#141E19]"
                    >
                      <option value="moderator">
                        {lang === 'sr'
                          ? 'Moderator države (oglasi, takmičenja, sponzori, prijave, forum)'
                          : 'Country Moderator (ads, competitions, sponsors, reports, forum)'}
                      </option>
                      <option value="admin">
                        {lang === 'sr'
                          ? 'Delegirani Administrator (ceo sajt, bez generisanja kodova)'
                          : 'Delegated Administrator (full panel, cannot generate codes)'}
                      </option>
                    </select>
                  </div>
                </div>

                {inviteRole === 'moderator' && (
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#47554E]">
                        {lang === 'sr'
                          ? `Dodeljene države (${inviteCountries.length} izabrano) *`
                          : `Assigned Countries (${inviteCountries.length} selected) *`}
                      </span>
                      <span className="text-[11px] text-[#5C6B63]">
                        {lang === 'sr'
                          ? 'Moderator kontroliše samo izabrane države'
                          : 'Moderator controls only selected countries'}
                      </span>
                    </div>
                    <div className="flex max-h-36 flex-wrap gap-1.5 overflow-y-auto rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] p-2.5">
                      {EUROPEAN_COUNTRY_MODULES.map((cm) => {
                        const selected = inviteCountries.includes(cm.code);
                        return (
                          <button
                            key={cm.code}
                            type="button"
                            onClick={() => toggleInviteCountry(cm.code)}
                            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition-colors ${
                              selected
                                ? 'bg-[#134E3A] text-white shadow-xs'
                                : 'border border-[#DDE3DA] bg-white text-[#47554E] hover:border-[#134E3A]/40'
                            }`}
                          >
                            <span className="font-mono font-bold">{cm.code}</span>
                            <span>{getLocalizedCountryName(cm.code, lang) || cm.name}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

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
                    placeholder={
                      lang === 'sr'
                        ? 'npr. Moderator za Hrvatsku i Sloveniju'
                        : ui.notePlaceholder
                    }
                    className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-sm text-[#141E19]"
                  />
                </div>

                {adminError && (
                  <p className="text-xs font-semibold text-[#991B1B]">{adminError}</p>
                )}
                {adminNotice && (
                  <p className="text-xs font-semibold text-[#065F46]">{adminNotice}</p>
                )}

                {generatedInvite && (
                  <div className="rounded-xl border-2 border-[#134E3A]/40 bg-[#ECFDF5] p-3.5 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-wider text-[#065F46]">
                          {lang === 'sr' ? 'Generisani pristupni kod' : 'Generated Access Code'}
                        </p>
                        <p className="mt-0.5 font-mono text-lg font-extrabold tracking-widest text-[#141E19]">
                          {generatedInvite.code}
                        </p>
                        <p className="text-[11px] text-[#47554E]">
                          {generatedInvite.email} ·{' '}
                          {generatedInvite.role === 'admin'
                            ? 'Admin'
                            : `Moderator (${(generatedInvite.countries || []).join(', ')})`}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCopyInvite(generatedInvite)}
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#134E3A] px-3.5 text-xs font-bold text-white hover:bg-[#0F3F2F]"
                      >
                        {copiedCodeId === generatedInvite.code ? (
                          <Check className="h-4 w-4" aria-hidden="true" />
                        ) : (
                          <Copy className="h-4 w-4" aria-hidden="true" />
                        )}
                        {copiedCodeId === generatedInvite.code
                          ? lang === 'sr'
                            ? 'Kopirano!'
                            : 'Copied!'
                          : lang === 'sr'
                            ? 'Kopiraj poziv i kod'
                            : 'Copy invite & code'}
                      </button>
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={busyId === 'generate-invite'}
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-xl bg-[#134E3A] px-4 text-xs font-bold text-white hover:bg-[#0F3F2F] disabled:opacity-60"
                >
                  <KeyRound className="h-4 w-4" aria-hidden="true" />
                  {busyId === 'generate-invite'
                    ? lang === 'sr'
                      ? 'Generisanje...'
                      : 'Generating...'
                    : lang === 'sr'
                      ? 'Generiši pristupni kod'
                      : 'Generate Access Code'}
                </button>
              </form>
            ) : (
              <p className="rounded-xl border border-dashed border-[#DDE3DA] bg-[#F7F8F5] p-4 text-xs text-[#5C6B63]">
                {lang === 'sr'
                  ? `Generisanje pristupnih kodova za administratore i moderatore dozvoljeno je isključivo sa glavnog naloga (${SUPER_ADMIN_EMAIL}).`
                  : m.admin.onlyPrimaryNotice}
              </p>
            )}

            {/* PENDING & RECENT ACCESS CODES (PRIMARY ADMIN ONLY) */}
            {isPrimaryAdmin && staffInvites.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#47554E]">
                  {lang === 'sr'
                    ? `Pristupni kodovi (${staffInvites.length})`
                    : `Access Codes (${staffInvites.length})`}
                </h4>
                {staffInvites.map((inv) => (
                  <div
                    key={inv.code}
                    className="flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-[#DDE3DA] bg-white px-4 py-3 text-xs"
                  >
                    <div className="min-w-0 space-y-0.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-mono text-sm font-extrabold tracking-wider text-[#141E19]">
                          {inv.code}
                        </span>
                        <span
                          className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${
                            inv.status === 'pending'
                              ? 'bg-[#FEF3C7] text-[#92400E]'
                              : inv.status === 'used'
                                ? 'bg-[#ECFDF5] text-[#065F46]'
                                : 'bg-[#FEE2E2] text-[#991B1B]'
                          }`}
                        >
                          {inv.status === 'pending'
                            ? lang === 'sr'
                              ? 'Čeka prijavu'
                              : 'Pending'
                            : inv.status === 'used'
                              ? lang === 'sr'
                                ? 'Aktiviran'
                                : 'Used'
                              : lang === 'sr'
                                ? 'Poništen'
                                : 'Revoked'}
                        </span>
                        <span className="rounded-md bg-[#EEF2EC] px-2 py-0.5 text-[10px] font-bold text-[#134E3A]">
                          {inv.role === 'admin'
                            ? 'ADMIN'
                            : `MOD: ${(inv.countries || []).join(', ')}`}
                        </span>
                      </div>
                      <p className="font-mono text-xs text-[#47554E]">{inv.email}</p>
                      {inv.note && <p className="text-[11px] text-[#5C6B63]">{inv.note}</p>}
                    </div>

                    <div className="flex items-center gap-1.5">
                      {inv.status === 'pending' && (
                        <button
                          type="button"
                          onClick={() => handleCopyInvite(inv)}
                          className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-[#134E3A]/30 bg-[#EEF2EC] px-2.5 text-[11px] font-semibold text-[#134E3A] hover:bg-[#DDE7DF]"
                        >
                          {copiedCodeId === inv.code ? (
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                          {copiedCodeId === inv.code
                            ? lang === 'sr'
                              ? 'Kopirano'
                              : 'Copied'
                            : lang === 'sr'
                              ? 'Kopiraj'
                              : 'Copy'}
                        </button>
                      )}
                      {onRevokeStaffInvite && (
                        <button
                          type="button"
                          disabled={busyId === inv.code}
                          onClick={async () => {
                            setBusyId(inv.code);
                            try {
                              await onRevokeStaffInvite(inv.code);
                            } finally {
                              setBusyId(null);
                            }
                          }}
                          className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-[#FCA5A5] bg-white px-2.5 text-[11px] font-semibold text-[#991B1B] hover:bg-[#FEF2F2] disabled:opacity-45"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          {lang === 'sr' ? 'Ukloni' : 'Delete'}
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* ACTIVE COUNTRY MODERATORS */}
            {countryModerators.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#47554E]">
                  {lang === 'sr'
                    ? `Aktivni moderatori po državama (${countryModerators.length})`
                    : `Active Country Moderators (${countryModerators.length})`}
                </h4>
                {countryModerators.map((mod) => (
                  <div
                    key={mod.email}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#DDE3DA] bg-white px-4 py-3 text-xs"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-[#0E4D64]">
                          {lang === 'sr' ? 'Moderator države' : 'Country Moderator'}
                        </span>
                        {mod.countries.map((cc) => (
                          <span
                            key={cc}
                            className="rounded-md bg-[#E0F2FE] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#0369A1]"
                          >
                            {cc}
                          </span>
                        ))}
                      </div>
                      <p className="font-mono text-sm font-bold text-[#141E19]">{mod.email}</p>
                      {mod.note && <p className="text-[#5C6B63]">{mod.note}</p>}
                    </div>
                    {isPrimaryAdmin && onRemoveCountryModerator && (
                      <button
                        type="button"
                        disabled={busyId === `mod-${mod.email}`}
                        onClick={async () => {
                          setBusyId(`mod-${mod.email}`);
                          try {
                            await onRemoveCountryModerator(mod.email);
                          } finally {
                            setBusyId(null);
                          }
                        }}
                        className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-[#FCA5A5] bg-white px-3 text-xs font-semibold text-[#991B1B] hover:bg-[#FEF2F2] disabled:opacity-45"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        {lang === 'sr' ? 'Ukloni moderatora' : 'Remove Moderator'}
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* ACTIVE DELEGATED ADMINISTRATORS */}
            {delegatedAdmins.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#47554E]">
                  {lang === 'sr'
                    ? `Aktivni delegirani administratori (${delegatedAdmins.length})`
                    : `Active Delegated Administrators (${delegatedAdmins.length})`}
                </h4>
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
          </div>
        )}

        {/* TAB: AI MODERATION LOGS */}
        {isFullAdmin && tab === 'ai_mod' && (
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

            {/* 4. Public Revir & Water Live Cameras Moderation */}
            <div className="rounded-2xl border border-[#BAE6FD] bg-[#F0F9FF]/60 p-4 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="flex items-center gap-1.5 font-display text-sm font-bold text-[#0369A1]">
                  <Video className="h-4 w-4" aria-hidden="true" />
                  {lang === 'sr'
                    ? `Javne kamere revira i voda (${waterCameras.length})`
                    : `Public Water & Revir Cameras (${waterCameras.length})`}
                </h3>
              </div>
              {waterCameras.length === 0 ? (
                <p className="text-xs text-[#5C6B63]">
                  {lang === 'sr'
                    ? 'Nema prijavljenih javnih kamera revira.'
                    : 'No submitted public water cameras.'}
                </p>
              ) : (
                [...waterCameras]
                  .sort((a, b) => orderStatus(a.approvalStatus) - orderStatus(b.approvalStatus))
                  .map((cam) => {
                    const badge = STATUS_LABELS[cam.approvalStatus || 'pending'];
                    return (
                      <div
                        key={cam.id}
                        className="flex flex-col gap-2 rounded-xl border border-[#BAE6FD] bg-white p-3 text-xs sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="min-w-0 space-y-0.5">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <strong className="text-[#141E19]">{cam.waterName}</strong>
                            <span className="text-[#47554E]">— {cam.cameraLabel}</span>
                            <span className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${badge.cls}`}>
                              {badge.label}
                            </span>
                            {cam.countryCode && (
                              <span className="rounded-md bg-[#EEF2EC] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#141E19]">
                                {cam.countryCode}
                              </span>
                            )}
                          </div>
                          <p className="truncate font-mono text-[11px] text-[#0369A1]">
                            {cam.streamMode} · {cam.streamUrl}
                          </p>
                          <p className="text-[11px] text-[#5C6B63]">
                            {cam.authorName}
                            {cam.city ? ` · ${cam.city}` : ''}
                            {cam.notes ? ` · ${cam.notes}` : ''}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => setPreviewCamera({ kind: 'public', camera: cam })}
                            className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#BAE6FD] bg-[#F0F9FF] px-2.5 text-[11px] font-semibold text-[#0369A1] hover:bg-[#E0F2FE]"
                          >
                            <Eye className="h-3 w-3" aria-hidden="true" />
                            {lang === 'sr' ? 'Pregled' : 'Preview'}
                          </button>

                          {onModerateWaterCamera && cam.approvalStatus !== 'approved' && (
                            <button
                              type="button"
                              disabled={busyId === cam.id}
                              onClick={async () => {
                                setBusyId(cam.id);
                                try {
                                  await onModerateWaterCamera(cam.id, 'approved');
                                } finally {
                                  setBusyId(null);
                                }
                              }}
                              className="inline-flex h-8 items-center gap-1 rounded-lg bg-[#134E3A] px-2.5 text-[11px] font-semibold text-white hover:bg-[#0F3F2F]"
                            >
                              <Check className="h-3 w-3" aria-hidden="true" />
                              {m.admin.approveBtn}
                            </button>
                          )}

                          {onModerateWaterCamera && cam.approvalStatus !== 'rejected' && (
                            <button
                              type="button"
                              disabled={busyId === cam.id}
                              onClick={async () => {
                                setBusyId(cam.id);
                                try {
                                  await onModerateWaterCamera(cam.id, 'rejected');
                                } finally {
                                  setBusyId(null);
                                }
                              }}
                              className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#FCD34D] bg-[#FFFBEB] px-2.5 text-[11px] font-semibold text-[#92400E]"
                            >
                              {m.admin.rejectBtn}
                            </button>
                          )}

                          {onDeleteWaterCamera && (
                            <button
                              type="button"
                              disabled={busyId === cam.id}
                              onClick={async () => {
                                setBusyId(cam.id);
                                try {
                                  await onDeleteWaterCamera(cam.id);
                                } finally {
                                  setBusyId(null);
                                }
                              }}
                              className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#FCA5A5] px-2.5 text-[11px] font-semibold text-[#991B1B] hover:bg-[#FEF2F2]"
                            >
                              <Trash2 className="h-3 w-3" aria-hidden="true" />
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

        {/* TAB: LIGE & KOMERCIJALNE VODE */}
        {isFullAdmin && tab === 'leagues_waters' && (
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
                      {isWaterPromoActive(w, nowMs) && (
                        <span className="ml-2 font-semibold text-[#92400E] tabular-nums">
                          · Odmor za dušu ({w.promoBannerClicks || 0})
                        </span>
                      )}
                      {!isWaterPromoActive(w, nowMs) && w.promoBannerRequested && (
                        <span className="ml-2 font-semibold text-[#B45309]">
                          · {lang === 'sr' ? 'Traži promociju' : 'Promo requested'}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5">
                      {onSetWaterPromo && (
                        <button
                          type="button"
                          onClick={() => setTab('partners')}
                          className="min-h-[32px] rounded-lg border border-[#134E3A]/30 bg-white px-2.5 text-[11px] font-semibold text-[#134E3A] hover:bg-[#EEF2EC]"
                        >
                          {lang === 'sr' ? 'Promocija' : 'Promo'}
                        </button>
                      )}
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

        {/* TABS: PENDING ACCOUNTS, PAYMENTS & DONATIONS, YOUTUBERS (Admin + Agent) */}
        {(tab === 'accounts' || tab === 'payments' || tab === 'youtubers') && (
          <div className="space-y-4">
            {tab === 'accounts' && isFullAdmin && isPrimaryAdmin && (
              <div className="rounded-2xl border border-[#134E3A]/30 bg-[#EEF2EC]/70 p-4 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="flex items-center gap-2 font-display text-sm font-bold text-[#141E19]">
                      <Users className="h-4 w-4 text-[#134E3A]" aria-hidden="true" />
                      {lang === 'sr'
                        ? `Izvezi bekap korisnika (.JSON / .CSV) · ${userProfiles.length} naloga`
                        : `Export Users Backup (.JSON / .CSV) · ${userProfiles.length} accounts`}
                    </h3>
                    <p className="mt-0.5 text-xs text-[#47554E]">
                      {lang === 'sr'
                        ? 'Preuzima kompletnu listu iz users kolekcije (ID, ime, email, uloga, status članarine, datum isteka, država) direktno na računar — bez dodatnih kolekcija u bazi.'
                        : 'Downloads the full users collection (ID, name, email, role, membership status, expiry date, country) directly to your computer — no extra Firestore collections.'}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleExportUsersBackup('json')}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#134E3A] px-3.5 text-xs font-bold text-white hover:bg-[#0F3F2F]"
                    >
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      {lang === 'sr' ? 'Izvezi bekap korisnika (.JSON)' : 'Export Users (.JSON)'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleExportUsersBackup('csv')}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#134E3A]/40 bg-white px-3.5 text-xs font-bold text-[#134E3A] hover:bg-[#F7F8F5]"
                    >
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      {lang === 'sr' ? 'Izvezi bekap korisnika (.CSV)' : 'Export Users (.CSV)'}
                    </button>
                  </div>
                </div>
                {usersBackupMsg && (
                  <p className="text-[11px] font-semibold text-[#065F46]">{usersBackupMsg}</p>
                )}
                <p className="text-[11px] text-[#5C6B63]">
                  {lang === 'sr'
                    ? 'Savet: Za potpunu automatsku dnevnu zaštitu baze uključite Point-in-Time Recovery (PITR) ili zakazani Cloud Storage export u Firebase / Google Cloud konzoli.'
                    : 'Tip: For automated daily database protection, enable Point-in-Time Recovery (PITR) or scheduled Cloud Storage export in the Firebase / Google Cloud Console.'}
                </p>
              </div>
            )}

            <AdminOperationsHub
            mode={tab}
            isAdmin={isFullAdmin}
            siteSettings={appSettings}
            userProfiles={userProfiles}
            privateContacts={privateContacts}
            paymentSubmissions={paymentSubmissions}
            youtuberProfiles={youtuberProfiles}
            youtuberReports={youtuberReports}
            youtuberAuditLogs={youtuberAuditLogs}
            onApproveUserAccount={async (uid) => {
              if (onApproveUserAccount) await onApproveUserAccount(uid);
            }}
            onRejectUserAccount={async (uid) => {
              if (onRejectUserAccount) await onRejectUserAccount(uid);
            }}
            onSetMemberTierStatus={onSetMemberTierStatus}
            onDeleteMemberAccount={onDeleteMemberAccount}
            onAssignHonoraryBadge={onAssignHonoraryBadge}
            onSaveBankSettings={async (patch) => {
              if (onUpdateAppSettings) await onUpdateAppSettings(patch);
            }}
            onApprovePayment={async (sub) => {
              if (onApprovePayment) await onApprovePayment(sub);
            }}
            onRejectPayment={async (subId, reason) => {
              if (onRejectPayment) await onRejectPayment(subId, reason);
            }}
            onApproveYoutuber={async (profile, days) => {
              if (onApproveYoutuber) await onApproveYoutuber(profile, days);
            }}
            onRejectYoutuber={async (profile, reason) => {
              if (onRejectYoutuber) await onRejectYoutuber(profile, reason);
            }}
            onApproveYoutuberUrlChange={async (profile) => {
              if (onApproveYoutuberUrlChange) await onApproveYoutuberUrlChange(profile);
            }}
            onRejectYoutuberUrlChange={async (profile) => {
              if (onRejectYoutuberUrlChange) await onRejectYoutuberUrlChange(profile);
            }}
            onWarnYoutuber={async (profile, reason) => {
              if (onWarnYoutuber) await onWarnYoutuber(profile, reason);
            }}
            onDisableYoutuber={async (profile, reason) => {
              if (onDisableYoutuber) await onDisableYoutuber(profile, reason);
            }}
            onRestoreYoutuber={async (profile, days) => {
              if (onRestoreYoutuber) await onRestoreYoutuber(profile, days);
            }}
            onDeleteYoutuberPermanently={async (profile) => {
              if (onDeleteYoutuberPermanently) await onDeleteYoutuberPermanently(profile);
            }}
            onResolveYoutuberReport={async (repId, st) => {
              if (onResolveYoutuberReport) await onResolveYoutuberReport(repId, st);
            }}
          />
          </div>
        )}

        {/* TAB: EVROPA (EU) - POLAR NAPLATA I ODOBRENJA */}
        {isFullAdmin && tab === 'eu_polar' && (
          <AdminEuPolarTab
            euRequests={euBillingRequests}
            euDonations={euDonations}
            onModerateEuRequest={async (reqId, decision, note) => {
              if (onModerateEuRequest) await onModerateEuRequest(reqId, decision, note);
            }}
          />
        )}

        {/* TAB: ACCESS CODES & DEMO/PREMIUM v1.0 */}
        {isFullAdmin && tab === 'codes' && (
          <AdminAccessCodesPanel
            appTierMode={appSettings.appTierMode === 'premium' ? 'premium' : 'demo'}
            premiumLockedModules={
              appSettings.premiumLockedModules && appSettings.premiumLockedModules.length > 0
                ? appSettings.premiumLockedModules
                : ['private_cameras', 'sonar', 'private_spots', 'advanced_diary']
            }
            onSaveTierSettings={async (mode: AppTierMode, lockedModules: PremiumModuleKey[]) => {
              if (!onUpdateAppSettings) return;
              await onUpdateAppSettings({
                appTierMode: mode,
                premiumLockedModules: lockedModules,
              });
            }}
            accessCodes={accessCodes}
            orgCodeRequests={orgCodeRequests}
            codeContactRequests={codeContactRequests}
            registeredMembersCount={registeredMembersCount}
            registeredOrgsCount={
              associations.filter((a) => a.approvalStatus === 'approved').length +
              nationalFederations.filter((f) => f.approvalStatus === 'approved').length +
              commercialOrganizers.filter((o) => o.approvalStatus === 'approved').length +
              wardenProfiles.filter((w) => w.approvalStatus === 'approved').length
            }
            onGenerateCodes={async (payload) => {
              if (!onGenerateAccessCodes) return [];
              return onGenerateAccessCodes(payload);
            }}
            onApproveOrgRequest={async (req) => {
              if (!onApproveOrgCodeRequest) return [];
              return onApproveOrgCodeRequest(req);
            }}
            onRejectOrgRequest={async (reqId, reason) => {
              if (!onRejectOrgCodeRequest) return;
              await onRejectOrgCodeRequest(reqId, reason);
            }}
            onApproveCodeContactRequest={onApproveCodeContactRequest}
            onRejectCodeContactRequest={onRejectCodeContactRequest}
            onRevokeCode={async (codeId) => {
              if (!onRevokeAccessCode) return;
              await onRevokeAccessCode(codeId);
            }}
          />
        )}

        {/* TAB: SITE SETTINGS */}
        {isFullAdmin && tab === 'site_settings' && (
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

            {/* First-visit Auto Signup Prompt Toggle */}
            <div className="rounded-2xl border border-[#DDE3DA] bg-white p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h4 className="font-display text-sm font-bold text-[#141E19] flex items-center gap-1.5">
                  <UserPlus className="h-4 w-4 text-[#134E3A]" aria-hidden="true" />
                  Automatsko otvaranje „Napravi nalog“ pri prvoj poseti
                </h4>
                <p className="mt-0.5 text-xs text-[#5C6B63]">
                  Kad neprijavljeni posetilac prvi put otvori sajt (i u DEMO i u Premium verziji), automatski mu iskoči prozor za registraciju sa dugmetom „Prvo pogledaj sajt“.
                </p>
              </div>
              <button
                type="button"
                disabled={!onUpdateAppSettings || busyId === 'settings_signup'}
                onClick={async () => {
                  if (!onUpdateAppSettings) return;
                  setBusyId('settings_signup');
                  try {
                    const current = appSettings.autoPromptSignupOnFirstVisit !== false;
                    await onUpdateAppSettings({ autoPromptSignupOnFirstVisit: !current });
                  } finally {
                    setBusyId(null);
                  }
                }}
                className={`inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-xl px-4 text-xs font-extrabold transition-colors disabled:opacity-60 ${
                  appSettings.autoPromptSignupOnFirstVisit !== false
                    ? 'bg-[#134E3A] text-white hover:bg-[#0F3F2F]'
                    : 'border border-[#DDE3DA] bg-[#F7F8F5] text-[#47554E] hover:bg-[#EEF2EC]'
                }`}
              >
                {appSettings.autoPromptSignupOnFirstVisit !== false ? (
                  <>
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    UKLJUČENO
                  </>
                ) : (
                  'ISKLJUČENO'
                )}
              </button>
            </div>

            {/* Modular European Countries Management */}
            <div className="rounded-2xl border border-[#134E3A]/30 bg-white p-4 space-y-3.5">
              <div>
                <h3 className="flex items-center gap-2 font-display text-sm font-bold text-[#141E19]">
                  <Globe2 className="h-4 w-4 text-[#134E3A]" aria-hidden="true" />
                  {pg.adminCountriesTitle}
                </h3>
                <p className="mt-0.5 text-xs text-[#5C6B63]">{pg.adminCountriesDesc}</p>
              </div>

              <div className="space-y-1.5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#47554E]">
                  {pg.adminCountriesActiveLabel} ({activeEnabledCountries.length})
                </p>
                <div className="flex flex-wrap gap-2">
                  {activeEnabledCountries.map((code) => {
                    const mod = EUROPEAN_COUNTRY_MODULES.find((c) => c.code === code);
                    const localized = getLocalizedCountryName(code, lang) || mod?.name || code;
                    const canDisable = activeEnabledCountries.length > 1;
                    return (
                      <div
                        key={code}
                        className="inline-flex items-center gap-2 rounded-xl border border-[#134E3A]/30 bg-[#EEF2EC] px-3 py-1.5 text-xs font-semibold text-[#141E19]"
                      >
                        <span className="font-mono text-[11px] font-bold text-[#134E3A]">{code}</span>
                        <span>{localized}</span>
                        {onUpdateAppSettings && (
                          <button
                            type="button"
                            disabled={!canDisable || busyId === 'countries'}
                            title={canDisable ? pg.adminCountriesDisableBtn : pg.adminCountriesOnlyOneHint}
                            onClick={async () => {
                              if (!canDisable) return;
                              setBusyId('countries');
                              try {
                                const next = activeEnabledCountries.filter((c) => c !== code);
                                await onUpdateAppSettings({ enabledCountries: next });
                              } finally {
                                setBusyId(null);
                              }
                            }}
                            className="ml-1 inline-flex h-5 items-center rounded-md border border-[#FCA5A5] bg-white px-1.5 text-[10px] font-bold text-[#991B1B] hover:bg-[#FEE2E2] disabled:opacity-40"
                          >
                            {pg.adminCountriesDisableBtn}
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {onUpdateAppSettings && inactiveCountryModules.length > 0 && (
                <div className="flex flex-col gap-2 sm:flex-row">
                  <select
                    value={countryToEnable}
                    onChange={(e) => setCountryToEnable(e.target.value)}
                    className="min-h-[42px] flex-1 rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs font-medium text-[#141E19]"
                  >
                    <option value="">{pg.adminCountriesSelectPh}</option>
                    {inactiveCountryModules.map((cm) => (
                      <option key={cm.code} value={cm.code}>
                        {cm.code} — {getLocalizedCountryName(cm.code, lang) || cm.name}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    disabled={!countryToEnable || busyId === 'countries'}
                    onClick={async () => {
                      if (!countryToEnable) return;
                      setBusyId('countries');
                      try {
                        const next = Array.from(new Set([...activeEnabledCountries, countryToEnable]));
                        await onUpdateAppSettings({ enabledCountries: next });
                        setCountryToEnable('');
                      } finally {
                        setBusyId(null);
                      }
                    }}
                    className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl bg-[#134E3A] px-4 text-xs font-bold text-white hover:bg-[#0F3F2F] disabled:opacity-50"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    {pg.adminCountriesEnableBtn}
                  </button>
                </div>
              )}

              <p className="text-[11px] text-[#5C6B63]">
                {activeEnabledCountries.length <= 1
                  ? pg.adminCountriesSingleActiveNote
                  : pg.adminCountriesMultiActiveNote}
              </p>
            </div>

            {/* Public App URL & Admin-Only Phone QR Install */}
            {onUpdateAppSettings && (
              <div className="rounded-2xl border border-[#DDE3DA] bg-[#F7F8F5] p-4 space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h3 className="flex items-center gap-2 font-display text-sm font-bold text-[#141E19]">
                      <Link2 className="h-4 w-4 text-[#134E3A]" aria-hidden="true" />
                      {pg.adminPublicUrlTitle}
                    </h3>
                    <p className="mt-0.5 text-xs text-[#5C6B63]">{pg.adminPublicUrlDesc}</p>
                  </div>
                  {onOpenPhoneQrModal && (
                    <button
                      type="button"
                      onClick={onOpenPhoneQrModal}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#134E3A] px-3.5 text-xs font-bold text-white shadow-xs hover:bg-[#0F3F2F]"
                    >
                      <QrCode className="h-4 w-4 shrink-0" aria-hidden="true" />
                      {lang === 'sr' ? 'Ubaci u telefon (QR · Admin)' : 'Phone Install QR (Admin)'}
                    </button>
                  )}
                </div>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <input
                    type="url"
                    value={publicUrlDraft}
                    onChange={(e) => {
                      setPublicUrlDraft(e.target.value);
                      setPublicUrlSavedFlag(false);
                    }}
                    placeholder={pg.adminPublicUrlPlaceholder}
                    className="min-h-[42px] flex-1 rounded-xl border border-[#DDE3DA] bg-white px-3 text-xs text-[#141E19]"
                  />
                  <button
                    type="button"
                    disabled={busyId === 'public-url'}
                    onClick={async () => {
                      setBusyId('public-url');
                      try {
                        const clean = publicUrlDraft.trim();
                        await onUpdateAppSettings({
                          publicAppUrl: clean ? normalizeWebsiteUrl(clean) || clean : '',
                        });
                        setPublicUrlSavedFlag(true);
                      } finally {
                        setBusyId(null);
                      }
                    }}
                    className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl bg-[#134E3A] px-4 text-xs font-bold text-white hover:bg-[#0F3F2F] disabled:opacity-50"
                  >
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    {pg.adminPublicUrlSaveBtn}
                  </button>
                </div>
                {publicUrlSavedFlag && (
                  <p className="text-[11px] font-semibold text-[#065F46]">{pg.adminPublicUrlSaved}</p>
                )}
              </div>
            )}

            {onDownloadSite && (
              <div className="rounded-2xl border border-[#134E3A]/30 bg-[#EEF2EC]/60 p-4 space-y-3">
                <div>
                  <h3 className="flex items-center gap-2 font-display text-sm font-bold text-[#141E19]">
                    <Globe className="h-4 w-4 text-[#134E3A]" aria-hidden="true" />
                    {lang === 'sr'
                      ? 'Objava / Nadogradnja sajta i Arhiva za USB'
                      : 'Site Deploy / Upgrade & Full USB Archive'}
                  </h3>
                  <p className="mt-0.5 text-xs text-[#47554E]">
                    {lang === 'sr'
                      ? 'Preuzmi punu produkcionu verziju sajta (sa Admin panelom, bazom i svim funkcijama) za GitHub / hosting ili kompletnu arhivu izvornog koda za čuvanje originala na USB-u.'
                      : 'Download the full production build (with Admin panel, database & all live features) for GitHub/hosting, or a complete source code archive for USB disaster-recovery backup.'}
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <button
                    type="button"
                    disabled={downloadingSiteMode !== null}
                    onClick={() => onDownloadSite('static')}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#134E3A] px-3.5 text-xs font-bold text-white shadow-xs hover:bg-[#0F3F2F] disabled:opacity-60"
                  >
                    <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
                    {downloadingSiteMode === 'static'
                      ? pd.adminPreparingBtn
                      : lang === 'sr'
                        ? 'Objava / Nadogradnja sajta (.ZIP)'
                        : 'Deploy / Upgrade Site (.ZIP)'}
                  </button>
                  <button
                    type="button"
                    disabled={downloadingSiteMode !== null}
                    onClick={() => onDownloadSite('full')}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#134E3A]/40 bg-white px-3.5 text-xs font-bold text-[#134E3A] hover:bg-[#F7F8F5] disabled:opacity-60"
                  >
                    <HardDrive className="h-4 w-4 shrink-0" aria-hidden="true" />
                    {downloadingSiteMode === 'full'
                      ? pd.adminPreparingBtn
                      : lang === 'sr'
                        ? 'Preuzmi ceo sajt — Arhiva za USB (.ZIP)'
                        : 'Download Full Site — USB Archive (.ZIP)'}
                  </button>
                </div>

                <p className="text-[11px] text-[#47554E]">
                  {lang === 'sr'
                    ? '• Objava / Nadogradnja: čist pun sajt bez demo zaključavanja, spreman za GitHub ili hosting. • Arhiva za USB: ceo izvorni kod, server, Firebase pravila i gotova verzija za sigurnosnu kopiju.'
                    : '• Deploy / Upgrade: clean full production site ready for GitHub or hosting. • USB Archive: complete source code, server, Firebase rules & built site for safe backup.'}
                </p>
              </div>
            )}

            {/* Primary-Admin-only Users Database Manual Backup (.JSON / .CSV) */}
            {isFullAdmin && isPrimaryAdmin && (
              <div className="rounded-2xl border border-[#134E3A]/30 bg-white p-4 space-y-3">
                <div>
                  <h3 className="flex items-center gap-2 font-display text-sm font-bold text-[#141E19]">
                    <Users className="h-4 w-4 text-[#134E3A]" aria-hidden="true" />
                    {lang === 'sr'
                      ? `Izvezi bekap korisnika (.JSON / .CSV) — ${userProfiles.length} naloga`
                      : `Export Users Backup (.JSON / .CSV) — ${userProfiles.length} accounts`}
                  </h3>
                  <p className="mt-0.5 text-xs text-[#47554E]">
                    {lang === 'sr'
                      ? 'Jednim klikom preuzima kompletnu listu iz Firestore users kolekcije (ID, ime, email, uloga, status članarine, datum isteka, država) direktno na računar za čuvanje na USB-u.'
                      : 'Downloads the full Firestore users collection (ID, name, email, role, membership status, expiry date, country) directly to your computer for offline USB storage.'}
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => handleExportUsersBackup('json')}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#134E3A] px-3.5 text-xs font-bold text-white shadow-xs hover:bg-[#0F3F2F]"
                  >
                    <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
                    {lang === 'sr' ? 'Izvezi bekap korisnika (.JSON)' : 'Export Users Backup (.JSON)'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleExportUsersBackup('csv')}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#134E3A]/40 bg-[#F7F8F5] px-3.5 text-xs font-bold text-[#134E3A] hover:bg-[#EEF2EC]"
                  >
                    <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
                    {lang === 'sr' ? 'Izvezi bekap korisnika (.CSV)' : 'Export Users Backup (.CSV)'}
                  </button>
                </div>

                {usersBackupMsg && (
                  <p className="text-[11px] font-semibold text-[#065F46]">{usersBackupMsg}</p>
                )}

                <p className="text-[11px] text-[#5C6B63]">
                  {lang === 'sr'
                    ? 'Napomena: Ne kreira nove kolekcije u Firestore bazi. Za automatski dnevni bekap cele baze uključite Point-in-Time Recovery (PITR) ili zakazani Cloud Storage export u Firebase / Google Cloud konzoli.'
                    : 'Note: Does not add extra Firestore collections. For automated daily database backups, enable Point-in-Time Recovery (PITR) or scheduled Cloud Storage export in the Firebase / Google Cloud Console.'}
                </p>
              </div>
            )}

            {/* Primary-Admin-only Presentation Test Data Reset */}
            {isPrimaryAdmin && onResetTestDataForPresentation && (
              <div className="rounded-2xl border border-[#DC2626]/35 bg-[#FEF2F2]/75 p-4 space-y-3">
                <div>
                  <h3 className="flex items-center gap-2 font-display text-sm font-bold text-[#991B1B]">
                    <Trash2 className="h-4 w-4 text-[#DC2626]" aria-hidden="true" />
                    {lang === 'sr'
                      ? 'Očisti testne podatke (priprema za prezentaciju)'
                      : 'Reset test data (presentation prep)'}
                  </h3>
                  <p className="mt-1 text-xs text-[#7F1D1D]">
                    {lang === 'sr'
                      ? 'Briše probne unose iz Firebase baze i lokalnog keša kako bi sve stranice bile prazne i čiste za prezentaciju. Admin prava, moderatori, pristupni kodovi, podešavanja sajta, merne stanice i riblji kalendar ostaju netaknuti.'
                      : 'Deletes test entries from Firestore and local browser cache so all pages start clean for presentations. Admin roles, moderators, access codes, site settings, stations, and fish calendar stay intact.'}
                  </p>
                </div>

                <div className="space-y-2 rounded-xl border border-[#FECACA] bg-white p-3 text-xs text-[#141E19]">
                  <label className="flex items-start gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={resetPersonalLogs}
                      onChange={(e) => setResetPersonalLogs(e.target.checked)}
                      className="mt-0.5 h-4 w-4 rounded border-[#DDE3DA] accent-[#DC2626]"
                    />
                    <span>
                      <strong className="font-bold">
                        {lang === 'sr' ? 'Moj dnevnik ulova i lični unosi' : 'My catch log & personal entries'}
                      </strong>{' '}
                      <span className="text-[#5C6B63]">
                        {lang === 'sr'
                          ? '(ulovi, sesije, GPS tačke, oprema, prihrana, troškovi, dozvola, ček-lista)'
                          : '(catches, sessions, GPS spots, gear, feeding, expenses, license, checklist)'}
                      </span>
                    </span>
                  </label>
                  <label className="flex items-start gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={resetOrganizations}
                      onChange={(e) => setResetOrganizations(e.target.checked)}
                      className="mt-0.5 h-4 w-4 rounded border-[#DDE3DA] accent-[#DC2626]"
                    />
                    <span>
                      <strong className="font-bold">
                        {lang === 'sr' ? 'Organizacije i službe' : 'Organizations & services'}
                      </strong>{' '}
                      <span className="text-[#5C6B63]">
                        {lang === 'sr'
                          ? '(udruženja, članovi, savezi, komercijalni organizatori, ribočuvari, izveštaji, knjige, četovi, zone zabrane, rampe)'
                          : '(associations, members, federations, commercial organizers, wardens, reports, ledgers, chats, zones, ramps)'}
                      </span>
                    </span>
                  </label>
                  <label className="flex items-start gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={resetMarketAndEvents}
                      onChange={(e) => setResetMarketAndEvents(e.target.checked)}
                      className="mt-0.5 h-4 w-4 rounded border-[#DDE3DA] accent-[#DC2626]"
                    />
                    <span>
                      <strong className="font-bold">
                        {lang === 'sr'
                          ? 'Takmičenja, mali oglasi, sponzori i forum'
                          : 'Competitions, classifieds, sponsors & forum'}
                      </strong>{' '}
                      <span className="text-[#5C6B63]">
                        {lang === 'sr'
                          ? '(takmičenja i kupovi, lige, komercijalne vode, mali oglasi, sponzori, baneri, forum objave, prijave, SOS, Na vodi)'
                          : '(competitions & cups, leagues, commercial waters, classifieds, sponsors, banners, forum posts, reports, SOS, On Water)'}
                      </span>
                    </span>
                  </label>
                </div>

                <label className="flex items-start gap-2.5 rounded-xl border border-[#FCA5A5] bg-white px-3 py-2.5 text-xs font-semibold text-[#991B1B] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={resetConfirmChecked}
                    onChange={(e) => setResetConfirmChecked(e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded border-[#FCA5A5] accent-[#DC2626]"
                  />
                  <span>
                    {lang === 'sr'
                      ? 'Potvrđujem da trajno brišem sve izabrane testne podatke radi čiste prezentacije.'
                      : 'I confirm permanent deletion of all selected test data for a clean presentation.'}
                  </span>
                </label>

                <button
                  type="button"
                  disabled={
                    resetRunning ||
                    !resetConfirmChecked ||
                    (!resetPersonalLogs && !resetOrganizations && !resetMarketAndEvents)
                  }
                  onClick={async () => {
                    setResetRunning(true);
                    setResetErrorMsg(null);
                    setResetResultMsg(null);
                    try {
                      const res = await onResetTestDataForPresentation({
                        personalLogs: resetPersonalLogs,
                        organizations: resetOrganizations,
                        marketplaceAndEvents: resetMarketAndEvents,
                      });
                      setResetConfirmChecked(false);
                      setResetResultMsg(
                        lang === 'sr'
                          ? `Očišćeno ukupno ${res.deletedCount} zapisa.${
                              res.failedGroups.length > 0
                                ? ` Preskočeno: ${res.failedGroups.join(', ')}.`
                                : ' Aplikacija je prazna i spremna za prezentaciju.'
                            }`
                          : `Cleaned ${res.deletedCount} records.${
                              res.failedGroups.length > 0
                                ? ` Skipped: ${res.failedGroups.join(', ')}.`
                                : ' The app is clean and ready for presentation.'
                            }`
                      );
                    } catch (err) {
                      setResetErrorMsg(
                        err instanceof Error
                          ? err.message
                          : lang === 'sr'
                            ? 'Greška pri brisanju testnih podataka.'
                            : 'Failed to clear test data.'
                      );
                    } finally {
                      setResetRunning(false);
                    }
                  }}
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#DC2626] px-4 text-xs font-bold text-white shadow-xs hover:bg-[#B91C1C] disabled:opacity-50"
                >
                  <Trash2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  {resetRunning
                    ? lang === 'sr'
                      ? 'Brišem testne podatke...'
                      : 'Clearing test data...'
                    : lang === 'sr'
                      ? 'Očisti izabrane testne podatke'
                      : 'Clear selected test data'}
                </button>

                {resetResultMsg && (
                  <p className="rounded-xl border border-[#10B981]/30 bg-[#ECFDF5] px-3 py-2 text-xs font-semibold text-[#065F46]">
                    {resetResultMsg}
                  </p>
                )}
                {resetErrorMsg && (
                  <p className="rounded-xl border border-[#DC2626]/30 bg-white px-3 py-2 text-xs font-semibold text-[#B91C1C]">
                    {resetErrorMsg}
                  </p>
                )}
              </div>
            )}
          </div>
        )}

        {/* TAB: SECURITY, KILL SWITCHES, BANS & AUDIT LOG */}
        {isFullAdmin && tab === 'security' && (
          <AdminSecurityPanel
            appSettings={appSettings}
            onUpdateAppSettings={onUpdateAppSettings}
            securityBans={securityBans}
            securityAuditLogs={securityAuditLogs}
            onCreateSecurityBan={onCreateSecurityBan}
            onRevokeSecurityBan={onRevokeSecurityBan}
            onGetAuthToken={onGetAuthToken}
          />
        )}

        {/* TAB: UNRESTRICTED ADMIN AI AGENT WITH SITE-WIDE AUTHORITY */}
        {isFullAdmin && tab === 'ai_agent' && (
          <AdminAiAgentPanel
            userProfiles={userProfiles}
            appSiteSettings={appSettings}
            auditLogs={aiAgentAuditLogs}
            sponsorBanners={sponsorBanners}
            defaultSiteLogoUrl={defaultSiteLogoUrl}
            onUpdateAppSiteSettings={onUpdateAppSettings || (async () => {})}
            onExecuteAction={
              onExecuteAdminAiAction ||
              (async () => ({ ok: false, message: 'Izvršavanje nije povezano.' }))
            }
            onRejectAction={onRejectAdminAiAction || (async () => {})}
            onAssignHonoraryBadge={onAssignHonoraryBadge || (async () => {})}
            onToggleSponsorBanner={onToggleSponsorBanner}
            onDeleteSponsorBanner={onDeleteSponsorBanner}
            siteContext={[
              `Aktivne države (${enabledCountries.length}): ${enabledCountries.join(', ')}`,
              `Registrovani članovi: ${registeredMembersCount ?? userProfiles.length}`,
              `Udruženja: ${associations.length} (odobreno: ${associations.filter((a) => a.approvalStatus === 'approved').length}, na čekanju: ${pendingClubsCount})`,
              `Savezi i komercijalni organizatori: ${nationalFederations.length + commercialOrganizers.length} (odobreno: ${nationalFederations.filter((f) => f.approvalStatus === 'approved').length + commercialOrganizers.filter((o) => o.approvalStatus === 'approved').length}, na čekanju: ${pendingEntitiesCount})`,
              `Takmičenja i kupovi: ${competitions.length} (odobreno: ${competitions.filter((c) => c.approvalStatus === 'approved').length}, na čekanju: ${pendingCompsCount})`,
              `Privredne / komercijalne vode: ${commercialWaters.length} (aktivno: ${commercialWaters.filter((w) => w.isActive).length}, neaktivno: ${commercialWaters.filter((w) => !w.isActive).length}, aktivni promo „Odmor za dušu“: ${activeWaterPromoCount}, zahtevi za promo: ${pendingWaterPromoCount})`,
              `Ribočuvari: ${wardenProfiles.length} (na čekanju: ${pendingWardensCount})`,
              `Prodavnice i sponzori: ${shopsWithAds.length} (na čekanju: ${pendingAdsCount}, VIP zahtevi: ${vipRequestsCount})`,
              `YouTuberi na čekanju: ${youtuberProfiles.filter((y) => y.status === 'pending').length}`,
              `Javne kamere na čekanju: ${waterCameras.filter((c) => c.approvalStatus === 'pending').length}`,
              `Mali oglasi na čekanju: ${pendingClassifieds.length}`,
              `Otvorene prijave korisnika: ${totalOpenReportsCount}`,
              `Režim aplikacije: ${appSettings.appTierMode === 'premium' ? 'Premijum v1.0' : 'Besplatni / DEMO'}`,
              `Baner obaveštenja: ${appSettings.maintenanceBanner || 'Nema'}`,
              `Prvo otvaranje „Napravi nalog“: ${appSettings.autoPromptSignupOnFirstVisit !== false ? 'UKLJUČENO' : 'ISKLJUČENO'}`,
            ].join('\n')}
            memberDirectory={userProfiles
              .slice(0, 220)
              .map((u) => {
                const tier = u.premiumPermanent
                  ? 'VIP_TRAJNI'
                  : u.premiumUntilMs && u.premiumUntilMs > Date.now()
                    ? `PREMIUM_DO_${new Date(u.premiumUntilMs).toISOString().slice(0, 10)}`
                    : 'OSNOVNI';
                const badge = u.honoraryBadge && u.honoraryBadge !== 'none' ? u.honoraryBadge : 'none';
                return `${u.ownerId} | ${u.displayName || '—'} | ${u.email || '—'} | ${u.preferredCountryCode || 'RS'} | ${u.accountRole || 'angler'} | ${u.approvalStatus || 'active'} | ${tier} | ${badge}`;
              })
              .join('\n')}
            pendingQueue={[
              ...userProfiles
                .filter((u) => u.approvalStatus === 'pending_approval')
                .slice(0, 25)
                .map((u) => `member | ${u.ownerId} | ${u.displayName || u.email} (${u.accountRole}) | ${u.email || ''}`),
              ...wardenProfiles
                .filter((w) => w.approvalStatus === 'pending')
                .slice(0, 20)
                .map((w) => `warden | ${w.ownerId} | ${w.fullName} | ${w.river || ''} ${w.sector || ''}`),
              ...commercialWaters
                .filter((w) => !w.isActive)
                .slice(0, 20)
                .map((w) => `commercial_water | ${w.id} | ${w.name} | ${w.city || ''} (${w.countryCode || 'RS'})`),
              ...youtuberProfiles
                .filter((y) => y.status === 'pending')
                .slice(0, 20)
                .map((y) => `youtuber | ${y.ownerId} | ${y.channelName} | ${y.channelUrl || ''}`),
              ...pendingClassifieds
                .slice(0, 25)
                .map((c) => `classified | ${c.id} | ${c.title} | ${c.authorName || ''}`),
              ...competitions
                .filter((c) => c.approvalStatus === 'pending')
                .slice(0, 25)
                .map((c) => {
                  const linkedAssoc = c.assocId ? associations.find((a) => a.id === c.assocId) : undefined;
                  const linkedFed = c.organizerEntityId
                    ? nationalFederations.find((f) => f.id === c.organizerEntityId)
                    : undefined;
                  const linkedComm = c.organizerEntityId
                    ? commercialOrganizers.find((o) => o.id === c.organizerEntityId)
                    : undefined;
                  const orgMeta = linkedAssoc
                    ? `Udruženje: ${linkedAssoc.name} [${linkedAssoc.approvalStatus === 'approved' ? 'ODOBRENA ORG' : linkedAssoc.approvalStatus}]`
                    : linkedFed
                      ? `Savez: ${linkedFed.name} [${linkedFed.approvalStatus === 'approved' ? 'ODOBRENA ORG' : linkedFed.approvalStatus}]`
                      : linkedComm
                        ? `Komerc. org: ${linkedComm.organizationName} [${linkedComm.approvalStatus === 'approved' ? 'ODOBRENA ORG' : linkedComm.approvalStatus}]`
                        : `${c.organizerName || 'Nepoznato'} [BEZ POVEZANE ORG]`;
                  return `competition | ${c.id} | ${c.title} | ${orgMeta} · ${c.waterName || ''} · ${c.city || ''} · ${c.eventDate || ''}`;
                }),
              ...associations
                .filter((a) => a.approvalStatus === 'pending')
                .slice(0, 25)
                .map((a) => `association | ${a.id} | ${a.name} | ${a.city || ''} (${a.countryCode || 'RS'})`),
              ...nationalFederations
                .filter((f) => f.approvalStatus === 'pending')
                .slice(0, 20)
                .map((f) => `federation | ${f.id} | ${f.name} | ${f.countryCode || ''}`),
              ...commercialOrganizers
                .filter((o) => o.approvalStatus === 'pending')
                .slice(0, 20)
                .map((o) => `commercial_org | ${o.id} | ${o.organizationName} | ${o.waterName || ''} · ${o.city || ''}`),
              ...shopsWithAds
                .filter((s) => s.adApprovalStatus === 'pending')
                .slice(0, 20)
                .map((s) => `shop | ${s.id} | ${s.name} | ${s.city || ''}`),
              ...waterCameras
                .filter((c) => c.approvalStatus === 'pending')
                .slice(0, 20)
                .map((c) => `camera | ${c.id} | ${c.cameraLabel} (${c.waterName}) | ${c.city || ''}`),
            ].join('\n')}
          />
        )}
      </div>

      <LiveCameraViewerModal
        item={previewCamera}
        onClose={() => setPreviewCamera(null)}
      />
    </div>
  );
};
