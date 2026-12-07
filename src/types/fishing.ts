export type LanguageCode =
  | 'sr'
  | 'en'
  | 'de'
  | 'sk'
  | 'hu'
  | 'fr'
  | 'es'
  | 'it'
  | 'pl'
  | 'nl'
  | 'ro'
  | 'other';

export type LangRecord<T> = Partial<Record<LanguageCode, T>> & {
  sr: T;
  en: T;
};

export type EuropeRegion =
  | 'balkan'
  | 'central'
  | 'western'
  | 'southern'
  | 'northern_eastern';

export type ActiveTab =
  | 'prognoza'
  | 'vodostaj'
  | 'mape'
  | 'takmicenja'
  | 'udruzenje'
  | 'firme'
  | 'oglasi'
  | 'ribocuvari'
  | 'dnevnik'
  | 'dozvola'
  | 'forum';

export type PrognozaSubTab = 'prognoza' | 'vreme' | 'vodostaj' | 'mesec' | 'sta_loviti';

export type WeatherAlertSeverity = 'none' | 'yellow' | 'orange' | 'red';

export interface WeatherAlertItem {
  id: string;
  kind: 'storm' | 'wind' | 'rain' | 'pressure' | 'fog' | 'frost' | 'heat_uv';
  severity: Exclude<WeatherAlertSeverity, 'none'>;
  title: string;
  detail: string;
  windowLabel?: string;
  anglerAdvice: string;
}

export type WaterAlertLevel = 'none' | 'yellow' | 'red';

export type RegistrationCenterVisibility = 'all' | 'unregistered_only' | 'hidden';

export type AppTierMode = 'demo' | 'premium';

export type PremiumModuleKey =
  | 'private_cameras'
  | 'sonar'
  | 'private_spots'
  | 'advanced_diary'
  | 'ai_advice'
  | 'classifieds_post'
  | 'org_chat'
  | 'warden_reports'
  | 'solunar_7d';

export type UserAccountRole =
  | 'angler'
  | 'association'
  | 'federation'
  | 'commercial'
  | 'sponsor'
  | 'youtuber';

export type UserApprovalStatus = 'active' | 'pending_approval' | 'rejected';

export type AiAgentPermissionKey =
  | 'approve_accounts'
  | 'approve_classifieds'
  | 'approve_competitions'
  | 'approve_associations'
  | 'site_care'
  | 'vip_orders'
  | 'sponsors_patrons'
  | 'creative_branding';

export type HonoraryBadgeTier = 'none' | 'sponsor' | 'site_friend' | 'vip_patron';

export interface AppSiteSettings {
  registrationCenterVisibility: RegistrationCenterVisibility;
  appTierMode?: AppTierMode;
  premiumModeStartedAtMs?: number | null;
  premiumLockedModules?: PremiumModuleKey[];
  enabledCountries?: string[];
  publicAppUrl?: string;
  killSwitchAi?: boolean;
  killSwitchClassifieds?: boolean;
  killSwitchRegistrations?: boolean;
  maintenanceBanner?: string;
  // First-visit signup prompt toggle (default true)
  autoPromptSignupOnFirstVisit?: boolean;
  // Admin AI Agent granular permissions & standing orders
  aiAgentEnabled?: boolean;
  aiAgentMode?: 'confirm' | 'auto';
  aiAgentPermissions?: AiAgentPermissionKey[];
  aiAgentStandingOrders?: string;
  aiAgentPatronOrders?: string;
  aiAgentFocusOrders?: string;
  // Live AI Creative & Branding controls (always admin-confirmed)
  patronWelcomeText?: string;
  patronWelcomeSlogan?: string;
  patronWelcomeUrl?: string;
  siteCustomSlogan?: string;
  siteCustomLogoDataUrl?: string;
  // Serbia direct bank transfer & donations settings
  serbiaBankRecipient?: string;
  serbiaBankAccount?: string;
  serbiaPaymentPurpose?: string;
  serbiaDonationPurpose?: string;
  donationsEnabled?: boolean;
  aiAutoApprovePayments?: boolean;
  updatedBy?: string;
  updatedAtIso?: string;
}

export interface AiAgentAuditLogEntry {
  id: string;
  action: string;
  summary: string;
  status: 'executed' | 'rejected' | 'failed';
  mode: 'confirm' | 'auto';
  actorEmail: string;
  createdAtIso?: string;
}

export type SecurityBanTargetType = 'uid' | 'email' | 'phone' | 'device';
export type SecurityBanDuration = '7d' | 'permanent';

export interface SecurityBanRecord {
  id: string;
  targetType: SecurityBanTargetType;
  targetValue: string;
  targetHash: string;
  durationMode: SecurityBanDuration;
  expiresAtIso?: string;
  reason: string;
  active: boolean;
  createdBy: string;
  createdAtIso?: string;
  updatedAtIso?: string;
}

export interface SecurityBanLock {
  id: string;
  targetType: SecurityBanTargetType;
  durationMode: SecurityBanDuration;
  active: boolean;
  expiresAtIso?: string;
}

export interface SecurityAuditLogEntry {
  id: string;
  action: string;
  target: string;
  details: string;
  actorEmail: string;
  actorUid: string;
  createdAtIso?: string;
}

export interface ServerIpBanItem {
  ip: string;
  reason: string;
  expiresAtIso: string;
  createdBy: string;
}

export interface ServerSecurityStatus {
  monthKey: string;
  aiMonthlyCalls: number;
  aiMonthlyHardCap: number;
  turnstileConfigured: boolean;
  uptimeSeconds: number;
  tempIpBans: ServerIpBanItem[];
}

export type OrgChatEntityKind = 'association' | 'federation' | 'commercial';
export type OrgChatMode = 'open' | 'info_only';
export type OrgChatAuthorRole = 'owner' | 'delegate' | 'warden' | 'member' | 'admin';

export interface OrgChatRoom {
  id?: string;
  orgKind: OrgChatEntityKind;
  orgId: string;
  orgName: string;
  chatMode: OrgChatMode;
  pinnedNotice?: string;
  updatedBy?: string;
  updatedByName?: string;
  updatedAtIso?: string;
}

export interface OrgChatMessage {
  id: string;
  orgKind: OrgChatEntityKind;
  orgId: string;
  authorId: string;
  authorName: string;
  authorRole: OrgChatAuthorRole;
  body: string;
  isPinned?: boolean;
  createdAtIso: string;
}

export type BoatRampSurface = 'beton' | 'sljunak' | 'zemlja' | 'ponton';

export interface MapBoatRamp {
  id: string;
  authorId: string;
  authorName: string;
  assocId?: string;
  fedId?: string;
  organizerId?: string;
  wardenOwnerId?: string;
  name: string;
  river: string;
  surfaceType: BoatRampSurface;
  lat: number;
  lng: number;
  notes?: string;
  isActive: boolean;
  createdAtIso?: string;
}

export interface PublicPoachingPin {
  id: string;
  incidentType: PoachingIncidentType;
  river: string;
  summary: string;
  lat: number;
  lng: number;
  status: 'open' | 'reviewed';
  isActive: boolean;
  createdAtIso?: string;
  expiresAtIso?: string;
}

export type DelegatePermission = 'competitions' | 'roster' | 'board' | 'patrols' | 'manage';

export interface EntityDelegate {
  uid: string;
  displayName: string;
  permissions: DelegatePermission[];
  addedAtIso?: string;
}

export interface AssociationMemberInfo {
  userId: string;
  assocId: string;
  displayName: string;
  role: 'admin' | 'member';
}

export type WaterTrend = 'porast' | 'stagnira' | 'opadanje';
export type WaterClarity = 'Bistra' | 'Blago zamućena' | 'Mutna';
export type PressureTrend = 'raste' | 'stabilan' | 'pada';

export interface NotificationPrefs {
  muteShopOffers: boolean;
  muteWardenAlerts: boolean;
  muteAssocAlerts: boolean;
  muteCommunityAlerts: boolean;
}

export type ApprovalStatus = 'pending' | 'approved' | 'rejected' | 'suspended';

export interface RiverHistoryPoint {
  dayLabel: string;
  levelCm: number;
  waterTempC: number;
}

export type WaterBodyType = 'river' | 'tributary' | 'lake' | 'canal';

export interface RiverStation {
  id: string;
  river: string;
  station: string;
  waterBodyType?: WaterBodyType;
  parentRiver?: string;
  typicalDepthM?: number;
  countryCode?: string;
  countryName?: string;
  region?: EuropeRegion;
  lat: number;
  lng: number;
  waterLevelCm: number;
  delta24hCm: number;
  trend: WaterTrend;
  waterTempC: number;
  clarity: WaterClarity;
  normalRangeCm: [number, number];
  floodWarningCm: number;
  rapidAlertThresholdCm: number;
  typicalSpecies: string[];
  history7d: RiverHistoryPoint[];
  dischargeM3s?: number;
  dataSource?: string;
  isCustom?: boolean;
  basin?: string;
  upstreamRhmzId?: string;
  downstreamRhmzId?: string;
  rhmzWeight?: number;
}

export interface HourlyForecastItem {
  time: string;
  tempC: number;
  precipitationProb: number;
  precipitationMm?: number;
  windKmh: number;
  windGustsKmh?: number;
  pressureHpa: number;
  weatherCode: number;
  cape?: number;
  uvIndex?: number;
  visibilityM?: number;
}

export interface DailyForecastItem {
  date: string;
  tempMaxC: number;
  tempMinC: number;
  precipitationSumMm: number;
  windMaxKmh: number;
  windGustsMaxKmh?: number;
  weatherCode: number;
  pressureHpa?: number;
  uvIndexMax?: number;
  sunrise?: string;
  sunset?: string;
  capeMax?: number;
}

export interface WeatherSnapshot {
  locationLabel: string;
  tempC: number;
  apparentTempC: number;
  humidityPct: number;
  pressureHpa: number;
  pressureTrend: PressureTrend;
  windKmh: number;
  windGustsKmh?: number;
  windDirectionDeg: number;
  cloudCoverPct: number;
  weatherCode: number;
  weatherLabel: string;
  precipitationMm?: number;
  cape?: number;
  uvIndex?: number;
  visibilityM?: number;
  sunrise?: string;
  sunset?: string;
  hourly: HourlyForecastItem[];
  hourly48?: HourlyForecastItem[];
  daily: DailyForecastItem[];
  fetchedAt: string;
}

export interface MoonPhaseInfo {
  phaseName: string;
  ageDays: number;
  illuminationPct: number;
  phaseRatio: number;
  fishingRating: 'Visoka' | 'Umerena' | 'Mirna';
  majorWindows: string[];
  minorWindows: string[];
  advice: string;
}

export interface HourlyActivityPoint {
  timeLabel: string;
  activityScore: number;
  tempC: number;
  pressureHpa: number;
  windKmh: number;
  isSolunarPeak: boolean;
}

export interface FishingRecommendation {
  species: string;
  activityLevel: 'Visoka' | 'Umerena' | 'Slaba';
  technique: string;
  recommendedBait: string;
  targetDepth: string;
  presentation: string;
  topBaits: string[];
  bestSpot: string;
  reason: string;
  score: number;
}

export interface CatchEntry {
  id: string;
  ownerId?: string;
  species: string;
  weightKg: number;
  lengthCm?: number;
  locationName?: string;
  lat?: number;
  lng?: number;
  photoDataUrl?: string;
  extraPhotosCount?: number;
  hasVideo?: boolean;
  baitUsed?: string;
  feedingUsed?: string;
  hookSize?: string;
  rigSystem?: string;
  gearUsed?: string;
  notes?: string;
  weatherSummary?: string;
  released?: boolean;
  pressureHpa?: number;
  tempC?: number;
  windKmh?: number;
  weatherLabel?: string;
  waterLevelCm?: number;
  waterTempC?: number;
  waterTrend?: WaterTrend;
  moonPhaseName?: string;
  moonIlluminationPct?: number;
  caughtAt: string;
  sessionId?: string;
  hideExactGps?: boolean;
}

export interface CompetitionPrepNote {
  id: string;
  ownerId?: string;
  competitionName: string;
  waterName: string;
  dateIso: string;
  sector: string;
  roundLabel: string;
  whatWorkedInPrep: string;
  feedingAndFishingRhythm: string;
  measurementsAndWeight: string;
  bringNextTime: string;
  createdAtIso?: string;
}

export interface FishingLicense {
  id: string;
  ownerId?: string;
  licenseNumber: string;
  holderName: string;
  issuer?: string;
  fishingArea?: string;
  category?: string;
  validUntil?: string;
  photoDataUrl?: string;
}

export type SpotCategory =
  | 'Šaransko mesto'
  | 'Smuđ / Som'
  | 'Štuka / Trska'
  | 'Brzak / Klen'
  | 'Pristup čamcem'
  | 'Opasnost / Panj';

export interface FishingSpot {
  id: string;
  ownerId?: string;
  name: string;
  river?: string;
  category: SpotCategory;
  lat: number;
  lng: number;
  depthM?: number;
  notes?: string;
}

export interface FeedingLog {
  id: string;
  ownerId?: string;
  river: string;
  spotId?: string;
  spotName: string;
  baitMix: string;
  amountNote?: string;
  fedAt: string;
  intervalMinutes: number;
  notes?: string;
}

export type GearKind =
  | 'stap'
  | 'masinica'
  | 'osnovni_najlon'
  | 'predvez'
  | 'udica'
  | 'sistem'
  | 'mamac'
  | 'prihrana'
  | 'komplet'
  | 'sator_kamp'
  | 'rodpod_indikatori'
  | 'meredov_dusek'
  | 'stolica_krevet'
  | 'rasveta_elektronika'
  | 'camac_prateca'
  | 'ostala_oprema';

export type DefaultGearWaterCategory =
  | 'sve_vode'
  | 'komercijalna'
  | 'takmicenje'
  | 'reka'
  | 'jezero'
  | 'nocno'
  | 'ostalo';

export type GearWaterCategory = DefaultGearWaterCategory | (string & {});

export interface GearItem {
  id: string;
  ownerId?: string;
  kind: GearKind;
  name: string;
  specs?: string;
  catchesCount: number;
  notes?: string;
  setupDate?: string;
  river?: string;
  waterCategory?: GearWaterCategory;
  rod?: string;
  reel?: string;
  mainLine?: string;
  leader?: string;
  hook?: string;
  rigSystem?: string;
  bait?: string;
  changeLog?: string;
}

export interface FishingSession {
  id: string;
  ownerId?: string;
  title: string;
  river: string;
  startedAt: string;
  endedAt?: string;
  durationHours: number;
  baitUsed?: string;
  gearUsed?: string;
  catchesCount: number;
  totalWeightKg: number;
  species?: string;
  weatherSummary?: string;
  notes?: string;
}

export interface ChecklistItem {
  id: string;
  ownerId?: string;
  label: string;
  checked: boolean;
}

export type DefaultExpenseCategory =
  | 'Oprema'
  | 'Mamci'
  | 'Dozvole'
  | 'Gorivo auto'
  | 'Penta'
  | 'Hrana'
  | 'Piće'
  | 'Gorivo / Ostalo';

export type ExpenseCategory = string;

export interface ExpenseItem {
  id: string;
  ownerId?: string;
  title: string;
  category: ExpenseCategory;
  amountRsd: number;
  spentAt: string;
}

export interface RiverReport {
  id: string;
  assocId?: string;
  assocName?: string;
  authorId: string;
  authorName: string;
  river: string;
  area: string;
  waterState: string;
  message: string;
  isPublic: boolean;
  createdAtIso?: string;
  createdAtLabel?: string;
}

export type SponsorTier = 'generalni' | 'partner' | 'prijatelj';

export type SponsorCategory =
  | 'radnje_sopovi'
  | 'prihrana_mamci'
  | 'domaci_majstori'
  | 'servisi_opreme'
  | 'nautika_kamp'
  | 'komercijalni_reviri'
  | 'udruzenja_klubovi'
  | 'pratece_delatnosti';

export interface TackleShop {
  id: string;
  ownerId: string;
  name: string;
  taxId?: string;
  contactEmail?: string;
  river: string;
  city: string;
  region?: string;
  countryCode?: string;
  countryName?: string;
  address?: string;
  phone?: string;
  hasViber?: boolean;
  hasWhatsApp?: boolean;
  lat: number;
  lng: number;
  showOnMap?: boolean;
  dailyOffer?: string;
  offerUpdatedAt?: string;
  photoDataUrl?: string;
  videoUrl?: string;
  websiteUrl?: string;
  instagramUrl?: string;
  sponsorTier?: SponsorTier;
  sponsorCategory?: SponsorCategory;
  shortDescription?: string;
  memberBenefit?: string;
  allowMessages?: boolean;
  isPromoted: boolean;
  adApprovalStatus?: ApprovalStatus;
  adDurationDays?: number;
  adExpiresAtIso?: string;
  vipBannerRequested?: boolean;
  vipBannerActive?: boolean;
  vipBannerDurationDays?: number;
  vipBannerExpiresAtIso?: string;
  vipBannerClicks?: number;
  rulesAccepted?: boolean;
  legalDeclarationAccepted?: boolean;
  legalDeclarationAtIso?: string;
  isPublic: boolean;
  isBuiltin?: boolean;
}

export type ShopAdReportReason =
  | 'lazna_firma'
  | 'obmanjujuca_ponuda'
  | 'zabranjena_oprema'
  | 'drugo';

export interface ShopAdReport {
  id: string;
  shopId: string;
  shopName: string;
  shopOwnerId: string;
  shopTaxId?: string;
  reporterId: string;
  reporterName: string;
  reason: ShopAdReportReason;
  details?: string;
  status: 'open' | 'resolved' | 'dismissed';
  createdAtIso?: string;
}

export interface ShopMessage {
  id: string;
  shopId: string;
  shopOwnerId: string;
  participantId: string;
  senderId: string;
  senderName: string;
  senderContact?: string;
  message: string;
  createdAtIso?: string;
  createdAtLabel?: string;
}

export type StaffInviteRole = 'admin' | 'moderator';

export interface AdminRoleEntry {
  email: string;
  grantedBy: string;
  note?: string;
  inviteCode?: string;
  createdAtIso?: string;
}

export interface CountryModeratorEntry {
  email: string;
  countries: string[];
  grantedBy: string;
  note?: string;
  inviteCode?: string;
  createdAtIso?: string;
}

export interface StaffInviteEntry {
  code: string;
  email: string;
  role: StaffInviteRole;
  countries: string[];
  status: 'pending' | 'used' | 'revoked';
  note?: string;
  grantedBy: string;
  usedByUid?: string;
  createdAtIso?: string;
  usedAtIso?: string;
}

export type SponsorBannerPlacement = 'global' | 'commercial_waters';

export interface SponsorBanner {
  id: string;
  brandName: string;
  title: string;
  subtitle?: string;
  targetUrl?: string;
  imageUrl?: string;
  slotType: 'brand_banner' | 'google_adsense';
  placement?: SponsorBannerPlacement;
  adClient?: string;
  adSlot?: string;
  countryTag?: string;
  city?: string;
  address?: string;
  shortDescription?: string;
  lat?: number;
  lng?: number;
  showOnMap?: boolean;
  isActive: boolean;
  expiresAtIso?: string;
  expiresAtMs?: number;
  impressionsCount?: number;
  clicksCount?: number;
  /** Identifies originating Firestore collection for live impression/click tracking */
  sourceCollection?: 'sponsor_banners' | 'eu_billing_requests';
  createdBy: string;
}

export type WardenPatrolStatus = 'redovna' | 'pojacana' | 'upozorenje';
export type WardenRole = 'ribocuvar' | 'predsednik_udruzenja';

export interface WardenProfile {
  id: string;
  ownerId: string;
  role: WardenRole;
  fullName: string;
  serviceOrAssocName: string;
  assocId?: string;
  countryCode?: string;
  river: string;
  sector: string;
  phone: string;
  badgeNumber?: string;
  photoDataUrl?: string;
  badgePhotoDataUrl?: string;
  legalDeclarationAccepted?: boolean;
  legalDeclarationAtIso?: string;
  approvalStatus: ApprovalStatus;
  delegateUids?: string[];
  delegates?: EntityDelegate[];
  createdAtIso?: string;
  updatedAtIso?: string;
}

export interface WardenDirectoryEntry {
  id: string;
  ownerId: string;
  role: WardenRole;
  fullName: string;
  serviceOrAssocName: string;
  assocId?: string;
  countryCode?: string;
  river: string;
  sector: string;
  badgeNumber?: string;
  photoDataUrl?: string;
  badgePhotoDataUrl?: string;
  registeredByOrgId?: string;
  registeredByOrgType?: 'association' | 'federation';
  registeredByOrgName?: string;
  isPublic: boolean;
  createdAtIso?: string;
}

export interface WardenReport {
  id: string;
  authorId: string;
  authorRole?: WardenRole | 'admin';
  wardenName?: string;
  serviceName: string;
  river: string;
  sector: string;
  waterCondition: string;
  patrolStatus: WardenPatrolStatus;
  message: string;
  photos?: string[];
  wardenPhotoUrl?: string;
  badgePhotoUrl?: string;
  badgeNumber?: string;
  reportDate: string;
  isPublic: boolean;
  createdAtLabel?: string;
}

export interface WardenMessage {
  id: string;
  wardenId: string;
  participantId: string;
  senderId: string;
  senderName: string;
  senderContact?: string;
  message: string;
  photoDataUrl?: string;
  createdAtIso?: string;
  createdAtLabel?: string;
}

export type AssociationPostCategory = 'akcija' | 'sastanak' | 'dogovor' | 'takmicenje' | 'opste';

export interface AssociationPost {
  id: string;
  category: AssociationPostCategory;
  title: string;
  message: string;
  eventDate?: string;
  authorId: string;
  authorName: string;
  createdAtIso: string;
  rsvpGoing?: string[];
  rsvpNotGoing?: string[];
}

export interface FishingAssociation {
  id: string;
  ownerId: string;
  name: string;
  river: string;
  city: string;
  region?: string;
  countryCode?: string;
  email?: string;
  phone?: string;
  managementZone?: string;
  description?: string;
  legalDeclarationAccepted?: boolean;
  legalDeclarationAtIso?: string;
  approvalStatus?: ApprovalStatus;
  isPublicDirectory: boolean;
  delegateUids?: string[];
  delegates?: EntityDelegate[];
  createdAtIso?: string;
  updatedAtIso?: string;
}

export interface UserMembership {
  assocId: string;
  assocName: string;
  river: string;
  role: 'admin' | 'member';
}

export interface SonarPoint {
  lat: number;
  lng: number;
  depthM: number;
  waterTempC?: number;
  bottomHardness?: string;
  recordedAt?: string;
}

export interface SonarTerrain {
  id: string;
  name: string;
  river: string;
  sourceFormat: 'gpx' | 'csv' | 'nmea' | 'json' | 'serial';
  importedAt: string;
  points: SonarPoint[];
  minDepthM: number;
  maxDepthM: number;
  avgDepthM: number;
  hotspots: { lat: number; lng: number; depthM: number; label: string }[];
}

export interface FishingRegulation {
  species: string;
  countryCode?: string;
  closedSeasonText: string;
  closedStartMonthDay?: [number, number]; // [month 1..12, day]
  closedEndMonthDay?: [number, number];
  permanentBan?: boolean;
  minLengthCm: number | null;
  maxLengthCm?: number | null;
  slotLimitNote?: string;
  dailyLimitText: string;
  note: string;
}

export interface FederationsDirectoryEntry {
  id: string;
  countryCode: string;
  level: 'national' | 'local' | 'commercial' | 'sponsor' | 'youtuber';
  name: string;
  city: string;
  phone?: string;
  email?: string;
  website?: string;
  managedZones: string[];
  note?: string;
  representativeName?: string;
  registrationNumber?: string;
}

export interface NationalFederation {
  id: string;
  ownerId: string;
  name: string;
  acronym?: string;
  countryCode: string;
  region?: string;
  city: string;
  address: string;
  representativeName: string;
  registrationNumber: string;
  phone: string;
  email: string;
  website?: string;
  managedZones: string;
  description?: string;
  legalDeclarationAccepted: boolean;
  legalDeclarationAtIso?: string;
  approvalStatus: ApprovalStatus;
  isPublicDirectory: boolean;
  delegateUids?: string[];
  delegates?: EntityDelegate[];
  createdAtIso?: string;
  updatedAtIso?: string;
}

export type CommercialOrganizerKind = 'komercijalni_revir' | 'organizator_kupova' | 'oba';

export interface CommercialOrganizerProfile {
  id: string;
  ownerId: string;
  organizationName: string;
  organizerKind: CommercialOrganizerKind;
  contactPerson: string;
  waterName: string;
  countryCode: string;
  region?: string;
  city: string;
  address: string;
  registrationNumber?: string;
  phone: string;
  email: string;
  website?: string;
  description?: string;
  legalDeclarationAccepted: boolean;
  legalDeclarationAtIso?: string;
  approvalStatus: ApprovalStatus;
  isPublicDirectory: boolean;
  delegateUids?: string[];
  delegates?: EntityDelegate[];
  createdAtIso?: string;
  updatedAtIso?: string;
}

export interface WaterPresenceEntry {
  id: string;
  ownerId: string;
  displayName: string;
  isOnWater: boolean;
  waterName: string;
  city?: string;
  countryCode?: string;
  assocName?: string;
  note?: string;
  lat?: number;
  lng?: number;
  updatedAtIso?: string;
  expiresAtIso?: string;
}

export interface OnWaterDirectMessage {
  id: string;
  chatId?: string;
  participants: string[];
  senderId: string;
  senderName: string;
  recipientId: string;
  recipientName: string;
  text: string;
  waterName?: string;
  createdAtIso: string;
}

export interface MapPoi {
  id: string;
  kind: 'rampa' | 'prodavnica' | 'ribocuvari';
  name: string;
  river: string;
  lat: number;
  lng: number;
  details: string;
  phone?: string;
}

export interface KnotGuide {
  id: string;
  name: string;
  useCase: string;
  strengthNote: string;
  steps: string[];
  svgType: 'palomar' | 'clinch' | 'hair' | 'feeder' | 'dropshot';
}

export type ClassifiedAdType = 'prodajem' | 'kupujem' | 'menjam' | 'sponzor';
export type ClassifiedCurrency = 'RSD' | 'EUR';
export type ClassifiedTechnique =
  | 'saran'
  | 'fider'
  | 'varalica'
  | 'plovak'
  | 'som'
  | 'musica'
  | 'ostalo';
export type ClassifiedCondition = 'novo' | 'polovno' | 'za_delove';
export type ClassifiedDeliveryMethod = 'licno' | 'kurir' | 'oboje';

export type ClassifiedAdCategory =
  | 'stapovi'
  | 'masinice'
  | 'varalice_mamci'
  | 'mamci_prihrana'
  | 'sitni_pribor'
  | 'kamp_oprema'
  | 'camci_pente'
  | 'odeca_obuca'
  | 'servis_3d_rucni'
  | 'ostalo'
  // Legacy aliases preserved for backward compatibility with existing Firestore records
  | 'sonari'
  | 'garderoba_kamp';

export interface ClassifiedAd {
  id: string;
  ownerId: string;
  authorName: string;
  adType: ClassifiedAdType;
  category?: ClassifiedAdCategory;
  technique?: ClassifiedTechnique;
  condition?: ClassifiedCondition;
  priceNegotiable?: boolean;
  tradePossible?: boolean;
  deliveryMethod?: ClassifiedDeliveryMethod;
  rodLength?: string;
  castingWeight?: string;
  reelSize?: string;
  sponsorShopId?: string;
  verifiedMember?: boolean;
  sellerRatingSum?: number;
  sellerRatingCount?: number;
  approvalStatus?: ApprovalStatus;
  renewedAtIso?: string;
  brand?: string;
  title: string;
  description: string;
  priceRsd: number;
  currency: ClassifiedCurrency;
  phone: string;
  hasViber?: boolean;
  hasWhatsApp?: boolean;
  countryCode?: string;
  countryName?: string;
  region?: string;
  city?: string;
  photoDataUrl?: string;
  photos?: string[];
  isActive: boolean;
  isDeleted?: boolean;
  deletedAtIso?: string;
  deletedBy?: string;
  retainUntilIso?: string;
  rulesAccepted?: boolean;
  legalDeclarationAccepted?: boolean;
  legalDeclarationAtIso?: string;
  expiresAtIso?: string;
  createdAtIso?: string;
  createdAtLabel?: string;
}

export type ClassifiedAdReportReason =
  | 'prevara'
  | 'zabranjena_oprema'
  | 'ukradena_roba'
  | 'drugo';

export interface ClassifiedAdReport {
  id: string;
  adId: string;
  adTitle: string;
  adOwnerId: string;
  adAuthorName: string;
  reporterId: string;
  reporterName: string;
  reason: ClassifiedAdReportReason;
  details?: string;
  status: 'open' | 'resolved' | 'dismissed';
  createdAtIso?: string;
}

export interface ClassifiedMessage {
  id: string;
  adId: string;
  adOwnerId: string;
  participantId: string;
  senderId: string;
  senderName: string;
  senderContact?: string;
  message: string;
  createdAtIso?: string;
  createdAtLabel?: string;
}

export type CommercialWaterKind = 'jezero' | 'reka' | 'ribnjak' | 'revir';

export type CommercialWaterAmenity =
  | 'smestaj'
  | 'restoran'
  | 'dostava_hrane'
  | 'camac'
  | 'brodic_prihrana'
  | 'iznajmljivanje_opreme'
  | 'prodaja_mamaca'
  | 'saveti_domacina'
  | 'nocno_pecanje'
  | 'parking_pozicija'
  | 'toalet_tus'
  | 'struja_pozicija'
  | 'kamp_rostilj'
  | 'za_porodice';

export type CommercialWaterRegime = 'uhvati_i_pusti' | 'otkup_nosenje' | 'kombinovano';

export interface CommercialWater {
  id: string;
  ownerId: string;
  organizerEntityId?: string;
  authorName: string;
  waterKind: CommercialWaterKind;
  name: string;
  countryCode?: string;
  countryName?: string;
  region?: string;
  city: string;
  fishSpecies: string;
  dailyTicketPrice: number;
  currency: ClassifiedCurrency;
  rulesAndConditions: string;
  facilities?: string;
  amenities?: CommercialWaterAmenity[];
  fishingRegime?: CommercialWaterRegime;
  hostTips?: string;
  pegCount?: number;
  maxRods?: number;
  lakeRecord?: string;
  mandatoryGear?: string;
  reservationRequired?: boolean;
  phone: string;
  lat?: number;
  lng?: number;
  showOnMap?: boolean;
  photoDataUrl?: string;
  rulesAccepted?: boolean;
  legalDeclarationAccepted?: boolean;
  legalDeclarationAtIso?: string;
  legalDisclaimerVersion?: string;
  promoBannerRequested?: boolean;
  promoBannerActive?: boolean;
  promoBannerTagline?: string;
  promoBannerDurationDays?: number;
  promoBannerExpiresAtIso?: string;
  promoBannerClicks?: number;
  isActive: boolean;
  createdAtIso?: string;
  createdAtLabel?: string;
}

export type CommercialWaterReservationDuration = 'dnevno' | '24h' | '48h' | '72h' | 'vise_dana';

export type CommercialWaterReservationExtra = 'smestaj' | 'camac' | 'oprema' | 'mamci' | 'hrana';

export type CommercialWaterReservationStatus = 'pending' | 'confirmed' | 'rejected' | 'cancelled';

export interface CommercialWaterReservation {
  id: string;
  waterId: string;
  waterName: string;
  waterOwnerId: string;
  organizerEntityId?: string;
  anglerId: string;
  anglerName: string;
  anglerPhone: string;
  arrivalDate: string;
  duration: CommercialWaterReservationDuration;
  anglersCount: number;
  preferredPeg?: string;
  requestedExtras?: CommercialWaterReservationExtra[];
  note?: string;
  legalAccepted: boolean;
  status: CommercialWaterReservationStatus;
  hostReply?: string;
  createdAtIso?: string;
  createdAtLabel?: string;
}

export interface CommercialWaterReview {
  id: string;
  waterId: string;
  authorId: string;
  authorName: string;
  rating: number;
  comment: string;
  legalAccepted: boolean;
  createdAtIso?: string;
  createdAtLabel?: string;
}

export interface CommercialWaterPrivateFeedback {
  id: string;
  waterId: string;
  waterName: string;
  waterOwnerId: string;
  senderId: string;
  senderName: string;
  senderPhone?: string;
  rating?: number;
  message: string;
  legalAccepted: boolean;
  isReadByOwner: boolean;
  createdAtIso?: string;
  createdAtLabel?: string;
}

export type CommercialWaterReportReason =
  | 'netacni_podaci'
  | 'prevara_naplata'
  | 'nebezbedna_voda'
  | 'drugo';

export interface CommercialWaterReport {
  id: string;
  waterId: string;
  waterName: string;
  waterOwnerId: string;
  reporterId: string;
  reporterName: string;
  reason: CommercialWaterReportReason;
  details?: string;
  status: 'open' | 'resolved' | 'dismissed';
  createdAtIso?: string;
}

export type CompetitionEventKind = 'takmicenje' | 'kup' | 'asocijacija_kup';

export type CompetitionScope = 'udruzenje' | 'asocijacija' | 'komercijalno';

export type CompetitionListingTier = 'demo_free' | 'paid_standard' | 'paid_featured';

export type CompetitionDurationPreset =
  | 'jednodnevno'
  | '24h'
  | '48h'
  | '72h'
  | '96h_plus'
  | 'custom';

export type CompetitionDiscipline =
  | 'plovak'
  | 'dubinka'
  | 'feeder'
  | 'saranski_kup'
  | 'varalicarenje'
  | 'musicarenje'
  | 'mesovito';

export interface CompetitionPegAssignment {
  teamId: string;
  teamName: string;
  clubName?: string;
  captainName?: string;
  sector: string;
  pegNumber: number;
  pegLabel: string;
}

export interface LeagueStandingEntry {
  id: string;
  teamName: string;
  clubName?: string;
  roundPoints: number[];
  totalPoints: number;
  totalWeightKg: number;
}

export interface CompetitionLeague {
  id: string;
  ownerId: string;
  scope: 'club' | 'commercial';
  title: string;
  seasonYear: number;
  discipline: CompetitionDiscipline;
  countryCode?: string;
  organizerName: string;
  assocId?: string;
  roundsCount: number;
  scoringMode?: 'points_desc' | 'sector_asc';
  sponsorName?: string;
  bigFishNote?: string;
  entries: LeagueStandingEntry[];
  isActive: boolean;
  createdAtIso?: string;
  updatedAtIso?: string;
}

export type CompetitionLiveStatus = 'scheduled' | 'live' | 'weighing' | 'finished';

export interface CompetitionReferee {
  uid: string;
  displayName: string;
  roleLabel?: string;
  refereeCode?: string;
  claimedByUid?: string;
  assignedAtIso?: string;
}

export type CompetitionLiveUpdateVisibility = 'public' | 'internal';

export type CompetitionLiveUpdateKind =
  | 'start'
  | 'weighing'
  | 'photo'
  | 'ruling'
  | 'pause'
  | 'finish'
  | 'internal_incident';

export interface CompetitionLiveUpdate {
  id: string;
  compId: string;
  kind: CompetitionLiveUpdateKind;
  visibility: CompetitionLiveUpdateVisibility;
  title?: string;
  message: string;
  sectorOrPeg?: string;
  photoDataUrl?: string;
  authorId: string;
  authorName: string;
  authorRole: 'organizer' | 'delegate' | 'referee' | 'admin';
  createdAtIso?: string;
}

export interface FishingCompetition {
  id: string;
  ownerId: string;
  organizerName: string;
  assocId?: string;
  organizerEntityId?: string;
  competitionScope?: CompetitionScope;
  eventKind: CompetitionEventKind;
  discipline: CompetitionDiscipline;
  customDiscipline?: string;
  title: string;
  waterName: string;
  countryCode?: string;
  countryName?: string;
  region?: string;
  city: string;
  lat?: number;
  lng?: number;
  showOnMap?: boolean;
  eventDate: string;
  gatheringTime?: string;
  startTime?: string;
  durationPreset?: CompetitionDurationPreset;
  durationHours?: number;
  endDate?: string;
  endTime?: string;
  registrationDeadline?: string;
  entryFee: number;
  currency: ClassifiedCurrency;
  prizes: string;
  rulesAndConditions: string;
  maxTeams: number;
  registeredCount?: number;
  invitedAssocCount?: number;
  eventSponsorName?: string;
  eventSponsorLogoUrl?: string;
  eventSponsorUrl?: string;
  competitionSponsors?: CompetitionSponsorsBlock;
  supporterBadge?: boolean;
  liveStreamLinks?: CompetitionLiveStreamLinks;
  listingTier?: CompetitionListingTier;
  phone: string;
  photoDataUrl?: string;
  resultsSummary?: string;
  resultsUpdatedAtIso?: string;
  officialReport?: CompetitionOfficialReport;
  refereeDraftReport?: CompetitionOfficialReport;
  liveStatus?: CompetitionLiveStatus;
  liveStartedAtIso?: string;
  liveFinishedAtIso?: string;
  liveUpdatesCount?: number;
  activeRefereeUids?: string[];
  activeReferees?: CompetitionReferee[];
  pegDraw?: CompetitionPegAssignment[];
  pegDrawSectors?: number;
  pegDrawAtIso?: string;
  legalDeclarationAccepted?: boolean;
  legalDeclarationAtIso?: string;
  approvalStatus?: ApprovalStatus;
  isActive: boolean;
  createdAtIso?: string;
  createdAtLabel?: string;
}

export interface CompetitionGeneralSponsor {
  name: string;
  logoUrl?: string;
  link?: string;
  note?: string;
  hiddenByAdmin?: boolean;
}

export interface CompetitionOtherSponsor {
  id: string;
  name: string;
  logoUrl?: string;
  link?: string;
  hiddenByAdmin?: boolean;
}

export interface CompetitionSponsorsBlock {
  generalSponsor?: CompetitionGeneralSponsor;
  otherSponsors?: CompetitionOtherSponsor[];
}

export interface CompetitionLiveStreamLinks {
  youtube?: string;
  facebook?: string;
  tiktok?: string;
}

export interface CompetitionPodiumEntry {
  place: 1 | 2 | 3;
  teamOrAngler: string;
  weightKg?: number;
  prizeAwarded?: string;
}

export interface CompetitionOfficialReport {
  podium: CompetitionPodiumEntry[];
  bigFishAngler?: string;
  bigFishSpecies?: string;
  bigFishWeightKg?: number;
  bigFishPrize?: string;
  totalCatchKg?: number;
  participatingTeams?: number;
  prizesAwardedSummary?: string;
  sponsorsThanks?: string;
  chiefReferee?: string;
  summaryText?: string;
  photoCount: number;
  publishedAtIso?: string;
  publishedByName?: string;
  forumPostId?: string;
  lastAmendedNote?: string;
  lastAmendedAtIso?: string;
}

export interface CompetitionReportPhoto {
  id: string;
  compId: string;
  photoDataUrl: string;
  caption?: string;
  orderIndex: number;
  uploadedBy: string;
  createdAtIso?: string;
}

export type CompetitionInvitationStatus = 'pending' | 'accepted' | 'declined';

export interface CompetitionInvitation {
  id: string;
  compId: string;
  compTitle: string;
  eventDate: string;
  waterName: string;
  city: string;
  hostAssocId: string;
  hostAssocName: string;
  hostOwnerId: string;
  targetAssocId: string;
  targetAssocName: string;
  targetAssocOwnerId: string;
  status: CompetitionInvitationStatus;
  responseNote?: string;
  createdAtIso?: string;
}

export type CompetitionReportReason =
  | 'lazno_takmicenje'
  | 'sumnjiva_kotizacija'
  | 'nezakonit_ribolov'
  | 'drugo';

export interface CompetitionReport {
  id: string;
  compId: string;
  compTitle: string;
  compOwnerId: string;
  organizerName: string;
  reporterId: string;
  reporterName: string;
  reason: CompetitionReportReason;
  details?: string;
  status: 'open' | 'resolved' | 'dismissed';
  createdAtIso?: string;
}

export interface CompetitionRegistration {
  id: string;
  compId: string;
  ownerId: string;
  organizerOwnerId: string;
  clubName?: string;
  teamName: string;
  captainName: string;
  membersCount: number;
  membersNote?: string;
  contactPhone?: string;
  createdAtIso?: string;
}

export type SosReason = 'fuel' | 'sinking' | 'medical' | 'stranded' | 'other';

export interface SosAlert {
  id: string;
  ownerId: string;
  senderName: string;
  reason: SosReason;
  details?: string;
  lat: number;
  lng: number;
  isActive: boolean;
  expiresAtIso?: string;
  createdAtIso?: string;
}

export type RestrictedZoneKind =
  | 'zimovnik'
  | 'mrestiliste'
  | 'trajna_zabrana'
  | 'privremena_zabrana';

export interface RestrictedZone {
  id: string;
  authorId: string;
  authorName: string;
  zoneKind: RestrictedZoneKind;
  name: string;
  river: string;
  lat: number;
  lng: number;
  radiusM: number;
  activePeriod?: string;
  notes?: string;
  isActive: boolean;
  isBuiltin?: boolean;
}

export type PoachingIncidentType =
  | 'krivolov'
  | 'zagadjenje'
  | 'nezakonite_mreze'
  | 'drugo';

export interface PoachingReport {
  id: string;
  reporterId: string;
  reporterName: string;
  isAnonymous: boolean;
  incidentType: PoachingIncidentType;
  river: string;
  sector?: string;
  lat?: number;
  lng?: number;
  description: string;
  photoDataUrl?: string;
  status: 'open' | 'reviewed';
  createdAtIso?: string;
}

export interface AnglerPreferences {
  preferredCountryCode: string;
  favoriteSpecies: string[];
  onboardingCompleted: boolean;
}

export type AssociationMemberCategory = 'senior' | 'junior' | 'penzioner' | 'povlasceni';

export interface AssociationRosterEntry {
  id: string;
  assocId: string;
  assocOwnerId: string;
  fullName: string;
  category: AssociationMemberCategory;
  seasonYear: number;
  permitNumber?: string;
  permitPurchased: boolean;
  membershipFeePaid: boolean;
  feePaidDate?: string;
  phone?: string;
  interestedInApp: boolean;
  inviteCode?: string;
  linkedUserId?: string;
  notes?: string;
  createdAtIso?: string;
  updatedAtIso?: string;
}

export type AssociationInviteStatus = 'active' | 'used' | 'revoked';

export interface AssociationInviteCode {
  code: string;
  assocId: string;
  assocName: string;
  assocRiver: string;
  assocOwnerId: string;
  memberName: string;
  rosterEntryId?: string;
  status: AssociationInviteStatus;
  usedBy?: string;
  usedByName?: string;
  usedAtIso?: string;
  expiresAtIso: string;
  createdAtIso?: string;
}

export type WardenViolationType =
  | 'bez_dozvole'
  | 'nedozvoljen_alat'
  | 'ispod_mere'
  | 'lovostaj'
  | 'zagadjenje'
  | 'krivolov';

export type WardenPatrolTimeOfDay = 'jutro' | 'podne' | 'vece' | 'noc';

export interface WardenPatrolLog {
  id: string;
  ownerId: string;
  patrolDate: string;
  river: string;
  sector: string;
  timeOfDay: WardenPatrolTimeOfDay;
  checkedAnglers: number;
  validPermits: number;
  irregularitiesCount: number;
  violationTypes: WardenViolationType[];
  protocolRef?: string;
  notes?: string;
  createdAtIso?: string;
}

export type CommercialFeeStatus = 'rezervisano' | 'uplaceno' | 'otkazano';

export interface CommercialTeamRecord {
  id: string;
  ownerId: string;
  organizerId?: string;
  compId?: string;
  compTitle: string;
  teamName: string;
  captainName: string;
  contactNote?: string;
  feeStatus: CommercialFeeStatus;
  feeAmount?: number;
  currency?: ClassifiedCurrency;
  catchWeightKg?: number;
  isRegularTeam: boolean;
  notes?: string;
  createdAtIso?: string;
  updatedAtIso?: string;
}

export type ForumRoom =
  | 'izvestaji_vode'
  | 'takmicenja_diskusija'
  | 'opsta_soba'
  | 'pitanja_adminu'
  | 'udruzenja_info'
  | 'savezi_info'
  | 'ribocuvari_forum';

export type ForumAdminStatus = 'novo' | 'u_obradi' | 'reseno';

export interface ForumPost {
  id: string;
  room: ForumRoom;
  authorId: string;
  authorName: string;
  title: string;
  body: string;
  countryCode?: string;
  river?: string;
  waterCondition?: string;
  baitUsed?: string;
  photoDataUrl?: string;
  assocId?: string;
  orgName?: string;
  orgKind?: 'association' | 'federation' | 'warden';
  adminStatus?: ForumAdminStatus;
  adminReply?: string;
  adminRepliedAtIso?: string;
  isLocked?: boolean;
  isActive: boolean;
  replyCount: number;
  createdAtIso?: string;
  updatedAtIso?: string;
}

export type OrgBookRecordType = 'ledger' | 'sponsor_donor' | 'report' | 'vault_key' | 'audit_log';
export type OrgBookEntityKind = 'association' | 'federation' | 'commercial' | 'warden';
export type OrgBookActorRole = 'predsednik' | 'zamenik' | 'admin';
export type OrgLedgerDirection = 'income' | 'expense';
export type OrgLedgerCategory =
  | 'izlazak_voda'
  | 'takmicenje'
  | 'prezentacija'
  | 'gorivo_patrola'
  | 'poribljavanje'
  | 'clanarina'
  | 'donacija'
  | 'sponzor'
  | 'oprema_kancelarija'
  | 'ostalo';

export interface OrgBookRecord {
  id: string;
  orgId: string;
  orgKind: OrgBookEntityKind;
  orgName: string;
  ownerId: string;
  recordType: OrgBookRecordType;
  direction?: OrgLedgerDirection;
  category?: OrgLedgerCategory;
  title: string;
  amount?: number;
  currency?: ClassifiedCurrency;
  entryDate: string;
  counterparty?: string;
  contactInfo?: string;
  notes?: string;
  reportBody?: string;
  sourceRef?: string;
  createdByName?: string;
  createdByRole?: OrgBookActorRole;
  updatedByName?: string;
  updatedByRole?: OrgBookActorRole;
  auditTrail?: string;
  allowedUids?: string[];
  createdAtIso?: string;
  updatedAtIso?: string;
}

export interface ForumReply {
  id: string;
  postId: string;
  authorId: string;
  authorName: string;
  body: string;
  createdAtIso?: string;
}

export type AiModerationCategory =
  | 'ok'
  | 'politika'
  | 'psovanje'
  | 'pretnje'
  | 'uvrede'
  | 'krivolov'
  | 'spam';

export interface AiModerationLog {
  id: string;
  userId: string;
  userName: string;
  room: ForumRoom | 'ai_asistent';
  category: Exclude<AiModerationCategory, 'ok'>;
  reason: string;
  excerpt: string;
  createdAtIso?: string;
}

export type AiAssistantSection =
  | 'pocetna'
  | 'mape'
  | 'udruzenja'
  | 'ribocuvari'
  | 'takmicenja'
  | 'firme'
  | 'oglasi'
  | 'dnevnik'
  | 'dozvola'
  | 'forum';

export type CameraAppBrand =
  | 'icsee'
  | 'hikconnect'
  | 'ezviz'
  | 'dmss'
  | 'tuya'
  | 'reolink'
  | 'custom_stream';

export type CameraStreamMode =
  | 'app_launch'
  | 'youtube_live'
  | 'hls_stream'
  | 'snapshot_image'
  | 'web_embed';

export type PublicCameraStreamMode = Exclude<CameraStreamMode, 'app_launch'>;

export interface PrivateCamera {
  id: string;
  ownerId?: string;
  name: string;
  locationLabel?: string;
  appBrand: CameraAppBrand;
  streamMode: CameraStreamMode;
  streamUrl?: string;
  refreshSec?: number;
  lat?: number;
  lng?: number;
  showOnPrivateMap?: boolean;
  notes?: string;
  createdAtIso?: string;
}

export interface WaterCamera {
  id: string;
  ownerId: string;
  authorName: string;
  orgKind?: OrgChatEntityKind;
  orgId?: string;
  orgName?: string;
  waterId?: string;
  waterName: string;
  cameraLabel: string;
  countryCode?: string;
  city?: string;
  streamMode: PublicCameraStreamMode;
  streamUrl: string;
  refreshSec?: number;
  lat?: number;
  lng?: number;
  showOnMap?: boolean;
  approvalStatus: 'pending' | 'approved' | 'rejected';
  isPublic: boolean;
  publicViewDeclarationAccepted?: boolean;
  legalDisclaimerVersion?: string;
  legalDeclarationAtIso?: string;
  notes?: string;
  createdAtIso?: string;
}

export type AccessCodeKind =
  | 'premium_user'
  | 'sponsor_ad'
  | 'org_association'
  | 'org_federation'
  | 'org_commercial'
  | 'org_warden';
export type AccessCodeDurationDays = 30 | 60 | 90 | 180 | 365 | 36500;
export type AccessCodeStatus = 'active' | 'used' | 'revoked';
export type SponsorCodeTier = 'shop' | 'standard' | 'vip';

export interface AccessCodeRecord {
  id: string;
  code: string;
  kind: AccessCodeKind;
  durationDays: AccessCodeDurationDays;
  permanent?: boolean;
  maxUses?: number;
  useCount?: number;
  usedByUids?: string[];
  sponsorTier?: SponsorCodeTier;
  status: AccessCodeStatus;
  issuedByEmail: string;
  label?: string;
  orgKind?: OrgChatEntityKind;
  orgId?: string;
  orgName?: string;
  orgOwnerId?: string;
  requestId?: string;
  usedByUid?: string;
  usedByEmail?: string;
  usedTargetId?: string;
  usedAtIso?: string;
  createdAtIso?: string;
  updatedAtIso?: string;
}

export interface OrgCodeRequestRecord {
  id: string;
  orgKind: OrgChatEntityKind;
  orgId: string;
  orgName: string;
  ownerId: string;
  ownerName: string;
  quantity: number;
  durationDays: AccessCodeDurationDays;
  note?: string;
  status: 'pending' | 'approved' | 'rejected';
  reviewedBy?: string;
  reviewNote?: string;
  createdAtIso?: string;
  updatedAtIso?: string;
}

export type CodeContactRequestKind =
  | 'member_account'
  | 'org_association'
  | 'org_federation'
  | 'org_commercial'
  | 'org_warden'
  | 'sponsor_shop'
  | 'sponsor_standard'
  | 'sponsor_vip';

export interface CodeContactRequestRecord {
  id: string;
  requesterUid?: string;
  requesterName: string;
  requesterEmail: string;
  requesterPhone?: string;
  organizationName?: string;
  requestKind: CodeContactRequestKind;
  message?: string;
  status: 'pending' | 'approved' | 'rejected';
  issuedCode?: string;
  reviewedBy?: string;
  createdAtIso?: string;
  updatedAtIso?: string;
}

export type OrgAllianceEntityKind = 'association' | 'federation' | 'commercial' | 'warden';

export interface OrgFriendshipRecord {
  id: string;
  fromOrgId: string;
  fromOrgKind: OrgAllianceEntityKind;
  fromOrgName: string;
  fromOwnerId: string;
  fromDelegateUids?: string[];
  toOrgId: string;
  toOrgKind: OrgAllianceEntityKind;
  toOrgName: string;
  toOwnerId: string;
  toDelegateUids?: string[];
  status: 'pending' | 'accepted' | 'rejected';
  createdAtIso?: string;
  updatedAtIso?: string;
}

export interface OrgAllianceMessage {
  id: string;
  friendshipId: string;
  roomType: 'leadership' | 'public';
  senderId: string;
  senderName: string;
  senderOrgId: string;
  senderOrgName: string;
  senderRole: 'president' | 'deputy' | 'member' | 'admin';
  text: string;
  createdAtIso?: string;
}

export interface PublicSiteStats {
  registeredMembersCount: number;
  updatedAtIso?: string;
}

export interface PresentationDemoPersona {
  id: string;
  uid: string;
  displayName: string;
  email: string;
  roleType: 'angler' | 'association' | 'federation' | 'commercial' | 'warden' | 'referee';
  badgeLabel: string;
  city: string;
  river: string;
  orgId?: string;
  orgKind?: OrgAllianceEntityKind;
  orgName?: string;
}

export interface ApprovedUserOrgOption {
  orgKind: OrgChatEntityKind;
  orgId: string;
  orgName: string;
  ownerId: string;
  countryCode?: string;
}

export type ChatAnnouncementAudience =
  | 'all'
  | 'members'
  | 'associations'
  | 'organizers'
  | 'sponsors'
  | 'wardens';

export type ChatAnnouncementSeverity = 'info' | 'important' | 'urgent';

export interface ChatAnnouncement {
  id: string;
  title: string;
  body: string;
  countryCode: string; // 'ALL' or ISO country code e.g. 'RS'
  audiences: ChatAnnouncementAudience[];
  severity: ChatAnnouncementSeverity;
  isActive: boolean;
  authorEmail: string;
  createdAtIso?: string;
  updatedAtIso?: string;
}

export interface UserProfileRecord {
  id: string;
  ownerId: string;
  email?: string;
  displayName?: string;
  preferredLanguage?: LanguageCode;
  preferredCountryCode?: string;
  accountRole?: UserAccountRole;
  approvalStatus?: UserApprovalStatus;
  pendingOrgName?: string;
  trialEndsAtMs?: number | null;
  premiumUntilMs?: number | null;
  premiumPermanent?: boolean;
  subscriptionStatus?: string;
  premiumSource?: string;
  premiumCodeUsed?: string;
  honoraryBadge?: HonoraryBadgeTier;
  honoraryBadgeNote?: string;
  joinedOrgCode?: string;
  joinedOrgId?: string;
  joinedOrgName?: string;
  joinedOrgKind?: OrgChatEntityKind;
  youtuberWarningsCount?: number;
  lastWarningReason?: string;
  lastWarningAtIso?: string;
  createdAtIso?: string;
  updatedAtIso?: string;
}

export interface UserPrivateContact {
  ownerId: string;
  phone: string;
  contactChannel?: 'viber_whatsapp' | 'phone';
  email?: string;
  accountRole?: UserAccountRole;
  organizationName?: string;
  createdAtIso?: string;
  updatedAtIso?: string;
}

export type PaymentSubmissionKind = 'premium' | 'donation';
export type PaymentSubmissionMethod = 'serbia_bank' | 'polar';
export type PaymentSubmissionStatus = 'pending' | 'approved' | 'rejected';

export interface PaymentSubmissionRecord {
  id: string;
  ownerId: string;
  userEmail: string;
  userName: string;
  kind: PaymentSubmissionKind;
  method: PaymentSubmissionMethod;
  accountRole: UserAccountRole;
  countryCode: string;
  amount: number;
  currency: 'RSD' | 'EUR';
  referenceCode: string;
  payerNote?: string;
  receiptImageDataUrl?: string;
  aiCheckStatus?: 'unverified' | 'matched' | 'mismatch' | 'unclear';
  aiCheckSummary?: string;
  status: PaymentSubmissionStatus;
  reviewedBy?: string;
  reviewNote?: string;
  reviewedAtIso?: string;
  createdAtIso?: string;
  updatedAtIso?: string;
}

export interface OrgJoinCodeRecord {
  id: string;
  code: string;
  orgKind: OrgChatEntityKind;
  orgId: string;
  orgName: string;
  ownerId: string;
  countryCode?: string;
  isActive: boolean;
  createdAtIso?: string;
  updatedAtIso?: string;
}

export type YoutuberStatus = 'pending' | 'active' | 'archived' | 'rejected';

export interface YoutuberProfile {
  id: string;
  ownerId: string;
  displayName: string;
  channelName: string;
  channelUrl: string;
  pendingChannelUrl?: string;
  logoDataUrl?: string;
  shortDescription: string;
  countryCode: string;
  status: YoutuberStatus;
  rulesAccepted: boolean;
  approvedBy?: string;
  approvedAtIso?: string;
  expiresAtMs?: number | null;
  archivedAtIso?: string;
  archiveExpiresAtMs?: number | null;
  archivedBy?: string;
  archivedByRole?: 'admin' | 'agent';
  archiveReason?: string;
  warningsCount?: number;
  lastWarningReason?: string;
  lastWarningBy?: string;
  lastWarningAtIso?: string;
  embedVideoUrl?: string;
  createdAtIso?: string;
  updatedAtIso?: string;
}

export interface YoutuberReport {
  id: string;
  youtuberUid: string;
  channelName: string;
  countryCode: string;
  reporterUid: string;
  reporterName: string;
  reason: string;
  status: 'open' | 'reviewed' | 'dismissed';
  reviewedBy?: string;
  createdAtIso?: string;
  updatedAtIso?: string;
}

export type YoutuberAuditAction =
  | 'approved'
  | 'rejected'
  | 'url_change_approved'
  | 'url_change_rejected'
  | 'warning'
  | 'disabled'
  | 'restored'
  | 'deleted';

export interface YoutuberAuditLogEntry {
  id: string;
  targetUid: string;
  channelName: string;
  countryCode: string;
  action: YoutuberAuditAction;
  actorUid: string;
  actorEmail: string;
  actorRole: 'admin' | 'agent';
  reason?: string;
  durationDays?: number;
  createdAtIso?: string;
}

// ============================================================================
// EU POLAR.SH BILLING, PRE-APPROVAL WORKFLOW & VOLUNTARY DONATIONS
// ============================================================================

export type EuBillingPlanId =
  | 'eu_member'
  | 'eu_organization'
  | 'eu_commercial_lake'
  | 'eu_tackle_shop'
  | 'eu_site_sponsor'
  | 'eu_main_patron'
  | 'eu_donation';

export type EuBillingRequestStatus =
  | 'pending_review'
  | 'approved_for_payment'
  | 'active'
  | 'published'
  | 'rejected'
  | 'expired'
  | 'canceled';

export type EuAiReviewVerdict = 'pending' | 'recommended' | 'needs_attention' | 'flagged';

export interface EuBillingRequest {
  id: string;
  ownerId: string;
  ownerEmail?: string;
  ownerName?: string;
  planId: EuBillingPlanId;
  countryCode: string;
  countryName: string;
  status: EuBillingRequestStatus;
  /** Entity / Business / Lake / Brand name */
  title: string;
  city?: string;
  address?: string;
  websiteUrl?: string;
  contactInfo?: string;
  description: string;
  /** Lake-specific optional fields */
  gpsLat?: number;
  gpsLng?: number;
  fishSpecies?: string;
  lakeRules?: string;
  permitPrices?: string;
  /** Banner or photo Data URL / HTTPS URL */
  bannerImageDataUrl?: string;
  extraPhotos?: string[];
  /** Selected duration in months (1-12) for monthly plans */
  monthsCount?: number;
  totalEurExclVat?: number;
  /** AI background pre-review */
  aiReviewNote?: string;
  aiReviewVerdict?: EuAiReviewVerdict;
  aiReviewScore?: number;
  /** Admin moderation */
  adminNote?: string;
  reviewedBy?: string;
  reviewedAtIso?: string;
  /** Polar webhook activation tracking */
  polarCheckoutId?: string;
  polarOrderId?: string;
  polarSubscriptionId?: string;
  activatedAtIso?: string;
  expiresAtIso?: string;
  expiresAtMs?: number;
  impressionsCount?: number;
  clicksCount?: number;
  createdAtIso?: string;
  updatedAtIso?: string;
}

export interface EuDonationRecord {
  id: string;
  ownerId?: string;
  donorName: string;
  donorEmail?: string;
  countryCode?: string;
  amountEur: number;
  currency: string;
  competitionId?: string;
  competitionTitle?: string;
  polarOrderId?: string;
  note?: string;
  status: 'pending' | 'paid';
  createdAtIso?: string;
}

export interface PolarWebhookStatusInfo {
  webhookSecretConfigured: boolean;
  accessTokenConfigured: boolean;
  firestoreAdminConfigured: boolean;
  configuredPlans: Record<string, boolean>;
  webhookEndpoint: string;
}


