import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BellOff,
  BellRing,
  Building2,
  Check,
  ExternalLink,
  Globe2,
  KeyRound,
  Lock,
  Mail,
  MapPin,
  Phone,
  Plus,
  Search,
  ShieldCheck,
  Store,
  Trash2,
  Trophy,
  UserPlus,
  Users,
  X,
  Youtube,
} from 'lucide-react';
import { useEnabledCountries } from '../context/EnabledCountriesContext';
import { EUROPEAN_COUNTRIES, getLocalizedCountryName } from '../data/europeanCountries';
import {
  getRegionsForCountry,
  inferRegionFromCity,
  matchesRegionFilter,
  resolveItemRegion,
} from '../data/europeanRegions';
import { useI18n } from '../i18n/I18nContext';
import { getPhaseCText } from '../i18n/phaseCTranslations';
import { getPhaseEText } from '../i18n/phaseETranslations';
import {
  AccessCodeDurationDays,
  AccessCodeRecord,
  AppSiteSettings,
  AssociationInviteCode,
  AssociationMemberCategory,
  AssociationMemberInfo,
  AssociationPost,
  AssociationPostCategory,
  AssociationRosterEntry,
  CodeContactRequestKind,
  CommercialOrganizerKind,
  CommercialOrganizerProfile,
  CompetitionRegistration,
  EntityDelegate,
  FederationsDirectoryEntry,
  FishingAssociation,
  FishingCompetition,
  ForumRoom,
  LangRecord,
  LanguageCode,
  NationalFederation,
  NotificationPrefs,
  OrgAllianceMessage,
  OrgBookRecord,
  OrgChatEntityKind,
  OrgCodeRequestRecord,
  OrgFriendshipRecord,
  OrgJoinCodeRecord,
  TackleShop,
  UserMembership,
  WardenDirectoryEntry,
  WardenPatrolLog,
  WardenProfile,
  YoutuberProfile,
} from '../types/fishing';
import { isValidYoutubeChannelUrl } from '../utils/billingUtils';
import { AdminCodeRequestBanner } from './AdminCodeRequestBanner';
import { AssociationMemberCard } from './AssociationMemberCard';
import { DelegatesManagerPanel } from './DelegatesManagerPanel';
import { CommercialOrganizerForm, NationalFederationForm } from './EntityRegistrationForms';
import { AllianceOrgSummary, OrgAlliancePanel } from './OrgAlliancePanel';
import { ManageableOrgOption, OrgBooksPanel } from './OrgBooksPanel';
import { OrgChatPanel } from './OrgChatPanel';
import { OrgPremiumCodesPanel } from './OrgPremiumCodesPanel';
import { PresidentDashboardPanel } from './PresidentDashboardPanel';
import { RegionFilterBar } from './RegionFilterBar';
import { WardenRegistrationCard } from './WardenRegistrationCard';
import { YoutuberStudioPanel } from './YoutuberStudioPanel';

interface FederationDirCopy {
  title: string;
  subtitle: string;
  allCountries: string;
  allLevels: string;
  nationalLevel: string;
  localLevel: string;
  searchPh: string;
  zonesLabel: string;
  websiteBtn: string;
  noResults: string;
  noLocalRegistered: string;
  countryLabel: string;
  emailLabel: string;
  emailPh: string;
  phoneLabel: string;
  phonePh: string;
  zoneLabel: string;
  zonePh: string;
}

const FEDERATION_DIR_COPY: LangRecord<FederationDirCopy> = {
  sr: {
    title: 'Baza nacionalnih saveza i lokalnih udruženja',
    subtitle: 'Evropski nacionalni savezi i registrovana lokalna društva sa kontaktima i zonama upravljanja',
    allCountries: 'Sve države Evrope',
    allLevels: 'Svi nivoi',
    nationalLevel: 'Nacionalni savezi',
    localLevel: 'Lokalna udruženja',
    searchPh: 'Pretraži savez, udruženje, grad ili zonu...',
    zonesLabel: 'Zone upravljanja:',
    websiteBtn: 'Zvanični sajt',
    noResults: 'Nema rezultata za izabrani filter.',
    noLocalRegistered: 'Još nema registrovanih lokalnih udruženja — registruj prvo udruženje iznad.',
    countryLabel: 'Država',
    emailLabel: 'Email udruženja *',
    emailPh: 'kontakt@udruzenje.org',
    phoneLabel: 'Kontakt telefon *',
    phonePh: '+381 6x xxx xxxx',
    zoneLabel: 'Zona upravljanja *',
    zonePh: 'npr. Dunav km 1250–1268, Šodroš, Kanal DTD',
  },
  en: {
    title: 'National Federations & Local Associations Directory',
    subtitle: 'European national federations and registered local clubs with contacts and managed zones',
    allCountries: 'All European countries',
    allLevels: 'All levels',
    nationalLevel: 'National federations',
    localLevel: 'Local associations',
    searchPh: 'Search federation, club, city, or zone...',
    zonesLabel: 'Managed zones:',
    websiteBtn: 'Official website',
    noResults: 'No federations or clubs match your filter.',
    noLocalRegistered: 'No local associations registered yet — register your club above to appear here.',
    countryLabel: 'Country',
    emailLabel: 'Association Email *',
    emailPh: 'contact@club.org',
    phoneLabel: 'Contact Phone *',
    phonePh: '+44 20 xxxx xxxx',
    zoneLabel: 'Management Zone *',
    zonePh: 'e.g. Danube km 1250–1268, North Sector',
  },
  de: {
    title: 'Verzeichnis nationaler Verbände & lokaler Vereine',
    subtitle: 'Europäische Verbände und registrierte lokale Vereine mit Kontakten und Bewirtschaftungszonen',
    allCountries: 'Alle Länder Europas',
    allLevels: 'Alle Ebenen',
    nationalLevel: 'Nationale Verbände',
    localLevel: 'Lokale Vereine',
    searchPh: 'Verband, Verein, Stadt oder Zone suchen...',
    zonesLabel: 'Verwaltete Zonen:',
    websiteBtn: 'Offizielle Website',
    noResults: 'Keine Einträge für diesen Filter gefunden.',
    noLocalRegistered: 'Noch keine lokalen Vereine registriert — Verein oben registrieren.',
    countryLabel: 'Land',
    emailLabel: 'E-Mail des Vereins *',
    emailPh: 'kontakt@verein.de',
    phoneLabel: 'Telefonnummer *',
    phonePh: '+49 xxx xxxxxxx',
    zoneLabel: 'Bewirtschaftungszone *',
    zonePh: 'z. B. Donau km 2200–2215, Altarm',
  },
  sk: {
    title: 'Databáza národných zväzov a miestnych združení',
    subtitle: 'Európske zväzy a registrované miestne organizácie s kontaktmi a spravovanými revírmi',
    allCountries: 'Všetky krajiny Európy',
    allLevels: 'Všetky úrovne',
    nationalLevel: 'Národné zväzy',
    localLevel: 'Miestne organizácie',
    searchPh: 'Hľadať zväz, mesto alebo revír...',
    zonesLabel: 'Spravované zóny:',
    websiteBtn: 'Oficiálny web',
    noResults: 'Pre zvolený filter sa nenašli žiadne záznamy.',
    noLocalRegistered: 'Zatiaľ nie sú registrované žiadne miestne organizácie — registrujte prvé vyššie.',
    countryLabel: 'Krajina',
    emailLabel: 'Email združenia *',
    emailPh: 'info@zdruzenie.sk',
    phoneLabel: 'Kontaktný telefón *',
    phonePh: '+421 9xx xxx xxx',
    zoneLabel: 'Zóna správy *',
    zonePh: 'napr. Dunaj km 1860–1875, Malý Dunaj',
  },
  hu: {
    title: 'Nemzeti szövetségek és helyi egyesületek adatbázisa',
    subtitle: 'Európai szövetségek és regisztrált helyi egyesületek elérhetőségekkel és kezelt vizekkel',
    allCountries: 'Összes európai ország',
    allLevels: 'Minden szint',
    nationalLevel: 'Nemzeti szövetségek',
    localLevel: 'Helyi egyesületek',
    searchPh: 'Szövetség, egyesület, város vagy vízterület...',
    zonesLabel: 'Kezelt zónák:',
    websiteBtn: 'Hivatalos weboldal',
    noResults: 'Nincs találat a megadott szűrőkre.',
    noLocalRegistered: 'Még nincs regisztrált helyi egyesület — regisztrálj fent.',
    countryLabel: 'Ország',
    emailLabel: 'Egyesület e-mail címe *',
    emailPh: 'info@egyesulet.hu',
    phoneLabel: 'Telefonszám *',
    phonePh: '+36 30 xxx xxxx',
    zoneLabel: 'Kezelt vízterület / Zóna *',
    zonePh: 'pl. Tisza 120–140 fkm, Holtág',
  },
  fr: {
    title: 'Annuaire des fédérations nationales et associations locales',
    subtitle: 'Fédérations européennes et associations locales enregistrées avec contacts et zones gérées',
    allCountries: "Tous les pays d'Europe",
    allLevels: 'Tous niveaux',
    nationalLevel: 'Fédérations nationales',
    localLevel: 'Associations locales',
    searchPh: 'Rechercher fédération, club, ville ou rivière...',
    zonesLabel: 'Zones gérées :',
    websiteBtn: 'Site officiel',
    noResults: 'Aucun résultat pour ces critères.',
    noLocalRegistered: 'Aucune association locale enregistrée — inscrivez votre club ci-dessus.',
    countryLabel: 'Pays',
    emailLabel: "E-mail de l'association *",
    emailPh: 'contact@association.fr',
    phoneLabel: 'Téléphone *',
    phonePh: '+33 6 xx xx xx xx',
    zoneLabel: 'Zone de gestion *',
    zonePh: 'ex. Marne secteur Trilport–Lagny',
  },
  es: {
    title: 'Directorio de federaciones nacionales y sociedades locales',
    subtitle: 'Federaciones europeas y clubes registrados con contactos y cotos o zonas gestionadas',
    allCountries: 'Todos los países de Europa',
    allLevels: 'Todos los niveles',
    nationalLevel: 'Federaciones nacionales',
    localLevel: 'Sociedades locales',
    searchPh: 'Buscar federación, club, ciudad o río...',
    zonesLabel: 'Zonas gestionadas:',
    websiteBtn: 'Sitio oficial',
    noResults: 'No hay resultados para este filtro.',
    noLocalRegistered: 'Aún no hay clubes locales registrados — registra el tuyo arriba.',
    countryLabel: 'País',
    emailLabel: 'Email de la sociedad *',
    emailPh: 'contacto@sociedad.es',
    phoneLabel: 'Teléfono de contacto *',
    phonePh: '+34 6xx xxx xxx',
    zoneLabel: 'Zona de gestión *',
    zonePh: 'ej. Embalse de Mequinenza, Sector Norte',
  },
  it: {
    title: 'Registro federazioni nazionali e associazioni locali',
    subtitle: 'Federazioni europee e associazioni locali registrate con contatti e acque gestite',
    allCountries: "Tutti i paesi d'Europa",
    allLevels: 'Tutti i livelli',
    nationalLevel: 'Federazioni nazionali',
    localLevel: 'Associazioni locali',
    searchPh: 'Cerca federazione, club, città o zona...',
    zonesLabel: 'Zone gestite:',
    websiteBtn: 'Sito ufficiale',
    noResults: 'Nessun risultato per i filtri selezionati.',
    noLocalRegistered: 'Nessuna associazione locale ancora registrata — registrati sopra.',
    countryLabel: 'Paese',
    emailLabel: "Email dell'associazione *",
    emailPh: 'info@associazione.it',
    phoneLabel: 'Telefono di contatto *',
    phonePh: '+39 3xx xxx xxxx',
    zoneLabel: 'Zona di gestione *',
    zonePh: 'es. Fiume Po settore Pavia, Lago',
  },
  other: {
    title: 'National Federations & Local Associations Directory',
    subtitle: 'European national federations and registered local clubs with contacts and managed zones',
    allCountries: 'All European countries',
    allLevels: 'All levels',
    nationalLevel: 'National federations',
    localLevel: 'Local associations',
    searchPh: 'Search federation, club, city, or zone...',
    zonesLabel: 'Managed zones:',
    websiteBtn: 'Official website',
    noResults: 'No federations or clubs match your filter.',
    noLocalRegistered: 'No local associations registered yet — register your club above to appear here.',
    countryLabel: 'Country',
    emailLabel: 'Association Email *',
    emailPh: 'contact@club.org',
    phoneLabel: 'Contact Phone *',
    phonePh: '+44 20 xxxx xxxx',
    zoneLabel: 'Management Zone *',
    zonePh: 'e.g. Danube km 1250–1268, North Sector',
  },
};

interface AssociationsViewProps {
  activeRiver: string;
  activeCountryCode?: string;
  myRegion?: string;
  onChangeMyRegion?: (region: string) => void;
  currentUserId?: string;
  currentUserName?: string;
  isSignedIn: boolean;
  onSignIn: () => void;
  notificationPrefs: NotificationPrefs;
  onToggleNotificationPref: (key: keyof NotificationPrefs) => void;
  // Associations
  associations: FishingAssociation[];
  memberships: UserMembership[];
  selectedAssocId: string;
  onSelectAssoc: (assocId: string) => void;
  associationPosts: AssociationPost[];
  adminJoinCode?: string | null;
  onCreateAssociation: (payload: {
    name: string;
    river: string;
    city: string;
    region?: string;
    countryCode: string;
    email: string;
    phone: string;
    managementZone: string;
    description: string;
    joinCode: string;
    legalDeclarationAccepted: boolean;
    registrationCode?: string;
  }) => Promise<void>;
  nationalFederations?: NationalFederation[];
  commercialOrganizers?: CommercialOrganizerProfile[];
  onCreateNationalFederation?: (payload: {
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
    registrationCode?: string;
  }) => Promise<void>;
  onCreateCommercialOrganizer?: (payload: {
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
    registrationCode?: string;
  }) => Promise<void>;
  onJoinAssociation: (assocId: string, joinCode: string) => Promise<void>;
  onLeaveAssociation: (assocId: string) => Promise<void>;
  onPublishAssociationPost: (
    assocId: string,
    post: Omit<AssociationPost, 'id' | 'authorId' | 'authorName' | 'createdAtIso'>
  ) => Promise<void>;
  onRsvpAssociationPost?: (
    assocId: string,
    postId: string,
    choice: 'going' | 'not_going'
  ) => Promise<void>;
  onPublishClubCompetition?: (assoc: { assocId: string; assocName: string }) => void;
  pendingInvitationsCount?: number;
  onOpenClubCompetitions?: () => void;
  // President Private Dashboard & 1-time invite codes
  associationRoster?: AssociationRosterEntry[];
  associationInvites?: AssociationInviteCode[];
  clubCompetitions?: FishingCompetition[];
  registrationsByComp?: Record<string, CompetitionRegistration[]>;
  onSaveRosterEntry?: (
    payload: {
      id?: string;
      assocId: string;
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
      notes?: string;
    },
    autoGenerateInvite?: boolean,
  ) => Promise<{ entryId?: string; inviteCode?: string } | void>;
  onDeleteRosterEntry?: (assocId: string, entryId: string) => Promise<void>;
  onGenerateInviteForMember?: (
    assoc: FishingAssociation,
    memberName: string,
    rosterEntryId?: string,
  ) => Promise<string | null>;
  onRevokeInvite?: (code: string) => Promise<void>;
  onRedeemAssociationInvite?: (code: string) => Promise<void>;
  // Delegates (Zamenici / Opunomoćena lica) & Navigation Shortcuts
  assocMembers?: AssociationMemberInfo[];
  onUpdateAssociationDelegates?: (assocId: string, delegates: EntityDelegate[]) => Promise<void>;
  onUpdateFederationDelegates?: (fedId: string, delegates: EntityDelegate[]) => Promise<void>;
  onUpdateCommercialOrgDelegates?: (orgId: string, delegates: EntityDelegate[]) => Promise<void>;
  // Warden Service Registration inside Unified Registration Center (4th tab)
  isAdmin?: boolean;
  isPresentationMode?: boolean;
  wardenProfile?: WardenProfile | null;
  wardenDirectory?: WardenDirectoryEntry[];
  onRegisterWardenProfile?: (
    profile: Omit<WardenProfile, 'id' | 'ownerId' | 'approvalStatus' | 'createdAtIso'> & {
      registrationCode?: string;
    }
  ) => Promise<void>;
  onUpdateWardenDelegates?: (delegates: EntityDelegate[]) => Promise<void>;
  initialRegTab?: 'club' | 'federation' | 'commercial' | 'warden';
  scrollToRegTrigger?: number;
  registrationCenterVisibility?: AppSiteSettings['registrationCenterVisibility'];
  onOpenWardens?: () => void;
  onOpenForum?: () => void;
  onOpenForumRoom?: (room: ForumRoom) => void;
  onRegisterOrgWarden?: (payload: {
    orgId: string;
    orgType: 'association' | 'federation';
    orgName: string;
    fullName: string;
    badgeNumber?: string;
    river: string;
    sector: string;
    countryCode: string;
  }) => Promise<void>;
  onDeleteOrgWarden?: (wardenId: string) => Promise<void>;
  // Phase E: Private Password-Protected Organization Accounting Books (President + Deputies ONLY)
  manageableOrgs?: ManageableOrgOption[];
  orgBookRecords?: OrgBookRecord[];
  onSaveOrgBookRecord?: (
    record: Omit<OrgBookRecord, 'id' | 'ownerId' | 'createdAtIso' | 'updatedAtIso'>
  ) => Promise<void>;
  onUpdateOrgBookRecord?: (
    recordId: string,
    patch: Partial<
      Pick<
        OrgBookRecord,
        | 'direction'
        | 'category'
        | 'title'
        | 'amount'
        | 'currency'
        | 'entryDate'
        | 'counterparty'
        | 'contactInfo'
        | 'notes'
        | 'reportBody'
        | 'updatedByName'
        | 'updatedByRole'
        | 'auditTrail'
        | 'allowedUids'
      >
    >
  ) => Promise<void>;
  onDeleteOrgBookRecord?: (recordId: string) => Promise<void>;
  wardenPatrolLogs?: WardenPatrolLog[];
  orgCodeRequests?: OrgCodeRequestRecord[];
  orgAccessCodes?: AccessCodeRecord[];
  onSelfGenerateOrgCodes?: (payload: {
    orgKind: OrgChatEntityKind;
    orgId: string;
    orgName: string;
    quantity: number;
    durationDays: AccessCodeDurationDays;
    note?: string;
  }) => Promise<string[]>;
  onSubmitOrgCodeRequest?: (payload: {
    orgKind: OrgChatEntityKind;
    orgId: string;
    orgName: string;
    quantity: number;
    durationDays: AccessCodeDurationDays;
    note?: string;
  }) => Promise<void>;
  onSubmitCodeContactRequest?: (payload: {
    requesterName: string;
    requesterEmail: string;
    requesterPhone?: string;
    organizationName?: string;
    requestKind: CodeContactRequestKind;
    message?: string;
  }) => Promise<void>;
  orgFriendships?: OrgFriendshipRecord[];
  orgAllianceMessages?: Record<string, OrgAllianceMessage[]>;
  onSendOrgFriendshipRequest?: (payload: {
    fromOrg: AllianceOrgSummary;
    toOrg: AllianceOrgSummary;
  }) => Promise<void>;
  onRespondOrgFriendship?: (friendshipId: string, status: 'accepted' | 'rejected') => Promise<void>;
  onRemoveOrgFriendship?: (friendshipId: string) => Promise<void>;
  onSendOrgAllianceMessage?: (payload: {
    friendshipId: string;
    roomType: 'leadership' | 'public';
    senderOrgId: string;
    senderOrgName: string;
    senderRole: 'president' | 'deputy' | 'member' | 'admin';
    text: string;
  }) => Promise<void>;
  hasPremiumAccess?: boolean;
  onRequirePremium?: (reason: string) => void;
  orgJoinCodes?: OrgJoinCodeRecord[];
  onGenerateOrResetOrgJoinCode?: (payload: {
    orgKind: OrgChatEntityKind;
    orgId: string;
    orgName: string;
  }) => Promise<string>;
  myYoutuberProfile?: YoutuberProfile | null;
  onApplyAsYoutuber?: (payload: {
    channelName: string;
    channelUrl: string;
    shortDescription: string;
    phone: string;
    countryCode: string;
    rulesAccepted: boolean;
  }) => Promise<string>;
  onUpdateYoutuberCard?: (patch: {
    channelName: string;
    shortDescription: string;
    countryCode: string;
    logoDataUrl?: string;
  }) => Promise<void>;
  onRequestYoutuberUrlChange?: (newUrl: string) => Promise<void>;
  activeYoutubers?: YoutuberProfile[];
  approvedSponsors?: TackleShop[];
  sponsorManagePanel?: React.ReactNode;
  onJoinOrgByCode?: (code: string) => Promise<string>;
}

const RSVP_COPY: Record<LanguageCode, { going: string; notGoing: string }> = {
  sr: { going: 'Dolazim', notGoing: 'Ne dolazim' },
  en: { going: 'Going', notGoing: 'Not going' },
  de: { going: 'Komme', notGoing: 'Kann nicht' },
  sk: { going: 'Prídem', notGoing: 'Neprídem' },
  hu: { going: 'Jövök', notGoing: 'Nem jövök' },
  fr: { going: 'Je viens', notGoing: 'Absent' },
  es: { going: 'Asistiré', notGoing: 'No asistiré' },
  it: { going: 'Partecipo', notGoing: 'Non ci sarò' },
  pl: { going: 'Idę', notGoing: 'Nie idę' },
  nl: { going: 'Ik ga', notGoing: 'Ga niet' },
  ro: { going: 'Particip', notGoing: 'Nu particip' },
  other: { going: 'Going', notGoing: 'Not going' },
};

export const AssociationsView: React.FC<AssociationsViewProps> = ({
  activeRiver,
  activeCountryCode = 'RS',
  currentUserId,
  currentUserName = 'Ribolovac',
  isSignedIn,
  onSignIn,
  notificationPrefs,
  onToggleNotificationPref,
  associations,
  memberships,
  selectedAssocId,
  onSelectAssoc,
  associationPosts,
  adminJoinCode,
  onCreateAssociation,
  nationalFederations = [],
  commercialOrganizers = [],
  onCreateNationalFederation,
  onCreateCommercialOrganizer,
  onJoinAssociation,
  onLeaveAssociation,
  onPublishAssociationPost,
  onRsvpAssociationPost,
  onPublishClubCompetition,
  pendingInvitationsCount = 0,
  onOpenClubCompetitions,
  associationRoster = [],
  associationInvites = [],
  clubCompetitions = [],
  registrationsByComp = {},
  onSaveRosterEntry,
  onDeleteRosterEntry,
  onGenerateInviteForMember,
  onRevokeInvite,
  onRedeemAssociationInvite,
  assocMembers = [],
  onUpdateAssociationDelegates,
  onUpdateFederationDelegates,
  onUpdateCommercialOrgDelegates,
  isAdmin = false,
  isPresentationMode = false,
  wardenProfile = null,
  wardenDirectory = [],
  onRegisterWardenProfile,
  onUpdateWardenDelegates,
  initialRegTab,
  scrollToRegTrigger,
  registrationCenterVisibility = 'all',
  onOpenWardens,
  onOpenForum,
  onOpenForumRoom,
  onRegisterOrgWarden,
  onDeleteOrgWarden,
  manageableOrgs = [],
  orgBookRecords = [],
  onSaveOrgBookRecord,
  onUpdateOrgBookRecord,
  onDeleteOrgBookRecord,
  wardenPatrolLogs = [],
  orgCodeRequests = [],
  orgAccessCodes = [],
  onSelfGenerateOrgCodes,
  onSubmitOrgCodeRequest,
  onSubmitCodeContactRequest,
  orgFriendships = [],
  orgAllianceMessages = {},
  onSendOrgFriendshipRequest,
  onRespondOrgFriendship,
  onRemoveOrgFriendship,
  onSendOrgAllianceMessage,
  myRegion = '',
  onChangeMyRegion,
  hasPremiumAccess = true,
  onRequirePremium,
  orgJoinCodes = [],
  onGenerateOrResetOrgJoinCode,
  myYoutuberProfile = null,
  onApplyAsYoutuber,
  onUpdateYoutuberCard,
  onRequestYoutuberUrlChange,
  activeYoutubers = [],
  approvedSponsors = [],
  sponsorManagePanel,
  onJoinOrgByCode,
}) => {
  const { t, c, lang } = useI18n();
  const { enabledCountries, isMultiCountry } = useEnabledCountries();
  const pc = getPhaseCText(lang);
  const pe = getPhaseEText(lang);
  const [isNewRegOpen, setIsNewRegOpen] = useState(false);
  const [regCenterDismissed, setRegCenterDismissed] = useState(false);
  const [memberOrgCodeInput, setMemberOrgCodeInput] = useState('');
  const [memberOrgCodeBusy, setMemberOrgCodeBusy] = useState(false);
  const [memberOrgCodeError, setMemberOrgCodeError] = useState<string | null>(null);
  const [memberOrgCodeSuccess, setMemberOrgCodeSuccess] = useState<string | null>(null);

  const codeEligibleOrgs = useMemo(
    () =>
      manageableOrgs.filter(
        (o): o is ManageableOrgOption & { orgKind: OrgChatEntityKind } => o.orgKind !== 'warden'
      ),
    [manageableOrgs]
  );
  const [selectedCodeOrgKey, setSelectedCodeOrgKey] = useState('');
  const activeCodeOrg = useMemo(() => {
    if (codeEligibleOrgs.length === 0) return null;
    return (
      codeEligibleOrgs.find((o) => `${o.orgKind}:${o.orgId}` === selectedCodeOrgKey) ||
      codeEligibleOrgs[0]
    );
  }, [codeEligibleOrgs, selectedCodeOrgKey]);

  const hasRegisteredOrg = Boolean(
    currentUserId &&
      (associations.some(
        (a) => a.ownerId === currentUserId || (a.delegates || []).some((d) => d.uid === currentUserId)
      ) ||
        nationalFederations.some(
          (f) => f.ownerId === currentUserId || (f.delegates || []).some((d) => d.uid === currentUserId)
        ) ||
        commercialOrganizers.some(
          (o) => o.ownerId === currentUserId || (o.delegates || []).some((d) => d.uid === currentUserId)
        ) ||
        Boolean(wardenProfile))
  );
  const hasRegisteredOrgOrMembership = Boolean(memberships.length > 0 || hasRegisteredOrg);
  const canOpenRegistrationCenter =
    isAdmin ||
    isPresentationMode ||
    (registrationCenterVisibility === 'all'
      ? true
      : registrationCenterVisibility === 'unregistered_only'
        ? !hasRegisteredOrgOrMembership
        : false);
  // Once a user already has a registered organization, keep Registration Center collapsed by default
  // and let them open or close it cleanly on demand via the button.
  const showRegistrationCenter =
    canOpenRegistrationCenter && (isNewRegOpen || (!hasRegisteredOrg && !regCenterDismissed));
  const fedCopy = FEDERATION_DIR_COPY[lang] || FEDERATION_DIR_COPY.en;
  const [dirCountryFilter, setDirCountryFilter] = useState('ALL');
  const [dirRegionFilter, setDirRegionFilter] = useState('ALL');
  const [dirLevelFilter, setDirLevelFilter] = useState<
    'all' | 'national' | 'local' | 'commercial' | 'sponsor' | 'youtuber'
  >('all');
  const [dirSearch, setDirSearch] = useState('');
  const [regTab, setRegTab] = useState<
    'club' | 'federation' | 'commercial' | 'sponsor' | 'youtuber' | 'warden'
  >(initialRegTab === 'warden' ? 'club' : initialRegTab || 'club');
  const [regAccessCode, setRegAccessCode] = useState('');
  const [ytChannelName, setYtChannelName] = useState('');
  const [ytChannelUrl, setYtChannelUrl] = useState('');
  const [ytShortDesc, setYtShortDesc] = useState('');
  const [ytPhone, setYtPhone] = useState('');
  const [ytCountry, setYtCountry] = useState(activeCountryCode || 'RS');
  const [ytRulesAccepted, setYtRulesAccepted] = useState(false);
  const [ytSubmitting, setYtSubmitting] = useState(false);
  const [ytError, setYtError] = useState<string | null>(null);
  const [ytNotice, setYtNotice] = useState<string | null>(null);
  // Build unified list of approved organizations for Friendships & Dual Chat Rooms
  const allianceAllOrgs = useMemo<AllianceOrgSummary[]>(() => {
    const out: AllianceOrgSummary[] = [];
    associations
      .filter((a) => a.approvalStatus === 'approved')
      .forEach((a) =>
        out.push({
          id: a.id,
          kind: 'association',
          name: a.name,
          city: a.city,
          river: a.river,
          ownerId: a.ownerId,
          delegateUids: a.delegateUids || (a.delegates || []).map((d) => d.uid),
        })
      );
    nationalFederations
      .filter((f) => f.approvalStatus === 'approved')
      .forEach((f) =>
        out.push({
          id: f.id,
          kind: 'federation',
          name: f.acronym ? `${f.name} (${f.acronym})` : f.name,
          city: f.city,
          ownerId: f.ownerId,
          delegateUids: f.delegateUids || (f.delegates || []).map((d) => d.uid),
        })
      );
    commercialOrganizers
      .filter((o) => o.approvalStatus === 'approved')
      .forEach((o) =>
        out.push({
          id: o.id,
          kind: 'commercial',
          name: o.organizationName,
          city: o.city,
          river: o.waterName,
          ownerId: o.ownerId,
          delegateUids: o.delegateUids || (o.delegates || []).map((d) => d.uid),
        })
      );
    const seenWardenIds = new Set<string>();
    wardenDirectory
      .filter((w) => !w.registeredByOrgId && w.serviceOrAssocName)
      .forEach((w) => {
        if (seenWardenIds.has(w.id)) return;
        seenWardenIds.add(w.id);
        out.push({
          id: w.id,
          kind: 'warden',
          name: w.serviceOrAssocName || w.fullName,
          river: w.river,
          ownerId: w.ownerId || w.id,
          delegateUids: [],
        });
      });
    if (wardenProfile && wardenProfile.approvalStatus === 'approved' && !seenWardenIds.has(wardenProfile.id)) {
      out.push({
        id: wardenProfile.id,
        kind: 'warden',
        name: wardenProfile.serviceOrAssocName || wardenProfile.fullName,
        river: wardenProfile.river,
        ownerId: wardenProfile.ownerId,
        delegateUids: wardenProfile.delegateUids || (wardenProfile.delegates || []).map((d) => d.uid),
      });
    }
    return out;
  }, [associations, nationalFederations, commercialOrganizers, wardenDirectory, wardenProfile]);

  const allianceLeadershipOrgs = useMemo<AllianceOrgSummary[]>(() => {
    if (!currentUserId) return [];
    if (isAdmin) return allianceAllOrgs;
    return allianceAllOrgs.filter(
      (o) => o.ownerId === currentUserId || o.delegateUids.includes(currentUserId)
    );
  }, [allianceAllOrgs, currentUserId, isAdmin]);

  const allianceMemberOrgIds = useMemo<string[]>(() => {
    const ids = new Set<string>();
    memberships.forEach((m) => ids.add(m.assocId));
    allianceLeadershipOrgs.forEach((o) => ids.add(o.id));
    return Array.from(ids);
  }, [memberships, allianceLeadershipOrgs]);
  // Org-registered warden form state (for Association Presidents & National Federations)
  const [owOrgKey, setOwOrgKey] = useState('');
  const [owFullName, setOwFullName] = useState('');
  const [owBadge, setOwBadge] = useState('');
  const [owRiver, setOwRiver] = useState(activeRiver);
  const [owSector, setOwSector] = useState('');
  const [owSaving, setOwSaving] = useState(false);
  const [owMsg, setOwMsg] = useState<string | null>(null);

  const authorizedWardenOrgs = useMemo(() => {
    const out: Array<{ id: string; type: 'association' | 'federation'; name: string; countryCode: string }> = [];
    if (!currentUserId) return out;
    associations.forEach((a) => {
      if (a.approvalStatus !== 'approved') return;
      const isDel = (a.delegates || []).some((d) => d.uid === currentUserId);
      if (a.ownerId === currentUserId || isDel || isAdmin) {
        out.push({ id: a.id, type: 'association', name: a.name, countryCode: a.countryCode || activeCountryCode });
      }
    });
    nationalFederations.forEach((f) => {
      if (f.approvalStatus !== 'approved') return;
      const isDel = (f.delegates || []).some((d) => d.uid === currentUserId);
      if (f.ownerId === currentUserId || isDel || isAdmin) {
        out.push({
          id: f.id,
          type: 'federation',
          name: f.acronym ? `${f.name} (${f.acronym})` : f.name,
          countryCode: f.countryCode || activeCountryCode,
        });
      }
    });
    return out;
  }, [associations, nationalFederations, currentUserId, isAdmin, activeCountryCode]);

  const orgRegisteredWardens = useMemo(() => {
    const orgIds = new Set(authorizedWardenOrgs.map((o) => o.id));
    return wardenDirectory.filter(
      (w) => w.registeredByOrgId && (isAdmin || orgIds.has(w.registeredByOrgId))
    );
  }, [wardenDirectory, authorizedWardenOrgs, isAdmin]);

  const handleOrgWardenSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!onRegisterOrgWarden || authorizedWardenOrgs.length === 0) return;
    const picked =
      authorizedWardenOrgs.find((o) => `${o.type}::${o.id}` === owOrgKey) ||
      authorizedWardenOrgs[0];
    if (!picked || !owFullName.trim() || !owRiver.trim() || !owSector.trim()) return;
    setOwSaving(true);
    setOwMsg(null);
    try {
      await onRegisterOrgWarden({
        orgId: picked.id,
        orgType: picked.type,
        orgName: picked.name,
        fullName: owFullName.trim().slice(0, 80),
        badgeNumber: owBadge.trim().slice(0, 40) || undefined,
        river: owRiver.trim().slice(0, 80),
        sector: owSector.trim().slice(0, 100),
        countryCode: picked.countryCode || activeCountryCode,
      });
      setOwFullName('');
      setOwBadge('');
      setOwSector('');
      setOwMsg(pc.orgWardenSuccess);
    } finally {
      setOwSaving(false);
    }
  };
  const regCenterRef = useRef<HTMLElement | null>(null);

  const scrollToRegistrationCenter = (
    targetTab?: 'club' | 'federation' | 'commercial' | 'sponsor' | 'youtuber' | 'warden'
  ) => {
    if (targetTab) setRegTab(targetTab === 'warden' ? 'club' : targetTab);
    setRegCenterDismissed(false);
    setIsNewRegOpen(true);
    window.setTimeout(() => {
      regCenterRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
  };

  useEffect(() => {
    if (initialRegTab) {
      setRegTab(initialRegTab === 'warden' ? 'club' : initialRegTab);
    }
  }, [initialRegTab]);

  useEffect(() => {
    if (scrollToRegTrigger && scrollToRegTrigger > 0) {
      if (initialRegTab) setRegTab(initialRegTab === 'warden' ? 'club' : initialRegTab);
      setIsNewRegOpen(true);
      window.setTimeout(() => {
        regCenterRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 90);
    }
  }, [scrollToRegTrigger, initialRegTab]);

  const [joinAssocId, setJoinAssocId] = useState('');
  const [joinCodeInput, setJoinCodeInput] = useState('');
  const [joining, setJoining] = useState(false);
  const [personalInviteInput, setPersonalInviteInput] = useState('');
  const [redeemingInvite, setRedeemingInvite] = useState(false);
  const [personalInviteFeedback, setPersonalInviteFeedback] = useState<string | null>(null);
  const [assocError, setAssocError] = useState<string | null>(null);

  const [clubName, setClubName] = useState('');
  const [clubRiver, setClubRiver] = useState(activeRiver);
  const [clubCity, setClubCity] = useState('');
  const [clubRegion, setClubRegion] = useState('');
  const [clubCountry, setClubCountry] = useState(activeCountryCode || 'RS');
  const [clubEmail, setClubEmail] = useState('');
  const [clubPhone, setClubPhone] = useState('');
  const [clubZone, setClubZone] = useState('');
  const [clubDesc, setClubDesc] = useState('');
  const [clubCode, setClubCode] = useState('');
  const [clubLegalAccepted, setClubLegalAccepted] = useState(false);
  const [creatingClub, setCreatingClub] = useState(false);

  const [postCategory, setPostCategory] = useState<AssociationPostCategory>('akcija');
  const [postTitle, setPostTitle] = useState('');
  const [postDate, setPostDate] = useState('');
  const [postMessage, setPostMessage] = useState('');
  const [postingClub, setPostingClub] = useState(false);

  useEffect(() => {
    setClubRiver(activeRiver);
  }, [activeRiver]);

  useEffect(() => {
    if (activeCountryCode) setClubCountry(activeCountryCode);
  }, [activeCountryCode]);

  const approvedAssociations = useMemo(
    () => associations.filter((a) => !a.approvalStatus || a.approvalStatus === 'approved'),
    [associations]
  );

  const myPendingAssociations = useMemo(
    () =>
      associations.filter(
        (a) =>
          currentUserId &&
          a.ownerId === currentUserId &&
          (a.approvalStatus === 'pending' ||
            a.approvalStatus === 'rejected' ||
            a.approvalStatus === 'suspended')
      ),
    [associations, currentUserId]
  );

  const clubCreateBlockReason = useMemo(() => {
    if (!currentUserId || isAdmin || isPresentationMode) return null;
    const myOwned = associations.filter((a) => a.ownerId === currentUserId);
    if (myOwned.some((a) => a.approvalStatus === 'suspended')) {
      return lang === 'sr'
        ? 'Tvoja registracija udruženja je suspendovana od strane administratora. Novo registrovanje nije dozvoljeno.'
        : 'Your association registration is suspended by an administrator.';
    }
    if (myOwned.some((a) => a.approvalStatus === 'pending')) {
      return lang === 'sr'
        ? 'Već imaš zahtev za registraciju udruženja koji čeka odobrenje administratora.'
        : 'You already have a pending association registration awaiting admin review.';
    }
    const recentRejected = myOwned.find((a) => {
      if (a.approvalStatus !== 'rejected') return false;
      const rawIso = a.updatedAtIso || a.createdAtIso;
      const ts = rawIso ? Date.parse(rawIso) : 0;
      return ts > 0 && Date.now() - ts < 7 * 24 * 60 * 60 * 1000;
    });
    if (recentRejected) {
      return lang === 'sr'
        ? 'Prethodna prijava udruženja je odbijena. Zaštita od spama zahteva čekanje od 7 dana pre nove prijave.'
        : 'Previous association submission was rejected. Anti-spam cooldown requires waiting 7 days.';
    }
    return null;
  }, [associations, currentUserId, isAdmin, isPresentationMode, lang]);

  useEffect(() => {
    if (approvedAssociations.length === 0) {
      if (joinAssocId) setJoinAssocId('');
      return;
    }
    if (!joinAssocId || !approvedAssociations.some((a) => a.id === joinAssocId)) {
      setJoinAssocId(approvedAssociations[0].id);
    }
  }, [approvedAssociations, joinAssocId]);

  const activeMembership = memberships.find((m) => m.assocId === selectedAssocId);
  const activeAssociation = associations.find((a) => a.id === selectedAssocId);
  const isOwnerOrDelegateOfActiveAssoc = Boolean(
    activeAssociation &&
      currentUserId &&
      (activeAssociation.ownerId === currentUserId ||
        activeAssociation.delegateUids?.includes(currentUserId))
  );

  const approvedFederations = useMemo(
    () => nationalFederations.filter((f) => f.approvalStatus === 'approved'),
    [nationalFederations]
  );

  const myFederations = useMemo(
    () =>
      nationalFederations.filter((f) =>
        Boolean(
          currentUserId &&
            (f.ownerId === currentUserId || f.delegateUids?.includes(currentUserId))
        )
      ),
    [nationalFederations, currentUserId]
  );

  const approvedOrganizers = useMemo(
    () => commercialOrganizers.filter((o) => o.approvalStatus === 'approved'),
    [commercialOrganizers]
  );

  const myOrganizers = useMemo(
    () =>
      commercialOrganizers.filter((o) =>
        Boolean(
          currentUserId &&
            (o.ownerId === currentUserId || o.delegateUids?.includes(currentUserId))
        )
      ),
    [commercialOrganizers, currentUserId]
  );

  // Live Firestore-backed directory: Approved National Federations + Local Associations + Commercial Organizers
  const combinedDirectoryEntries = useMemo<Array<FederationsDirectoryEntry & { region?: string }>>(() => {
    const fedEntries: Array<FederationsDirectoryEntry & { region?: string }> = approvedFederations.map((f) => ({
      id: `fed_${f.id}`,
      countryCode: f.countryCode || 'RS',
      level: 'national',
      name: f.acronym ? `${f.name} (${f.acronym})` : f.name,
      city: f.city,
      phone: f.phone,
      email: f.email,
      website: f.website,
      managedZones: f.managedZones
        ? f.managedZones
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean)
        : [f.city],
      note: f.description,
    }));

    const localEntries: Array<FederationsDirectoryEntry & { region?: string }> = approvedAssociations.map((a) => ({
      id: `assoc_${a.id}`,
      countryCode: a.countryCode || 'RS',
      region: a.region,
      level: 'local',
      name: a.name,
      city: a.city,
      phone: a.phone,
      email: a.email,
      managedZones: a.managementZone
        ? a.managementZone
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean)
        : [a.river],
      note: a.description,
    }));

    const commercialEntries: Array<FederationsDirectoryEntry & { region?: string }> = approvedOrganizers.map((o) => ({
      id: `org_${o.id}`,
      countryCode: o.countryCode || 'RS',
      level: 'commercial',
      name: o.organizationName,
      city: o.city,
      phone: o.phone,
      email: o.email,
      website: o.website,
      managedZones: o.waterName
        ? o.waterName
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean)
        : [o.city],
      note: o.description,
    }));

    const sponsorEntries: Array<FederationsDirectoryEntry & { region?: string }> =
      approvedSponsors.map((s) => ({
        id: `sponsor_${s.id}`,
        countryCode: s.countryCode || 'RS',
        region: s.region,
        level: 'sponsor',
        name: s.name,
        city: s.city || '',
        phone: s.phone,
        website: s.websiteUrl,
        managedZones: [
          s.sponsorTier === 'generalni'
            ? lang === 'sr'
              ? 'Generalni sponzor'
              : 'General Sponsor'
            : s.sponsorTier === 'partner'
              ? lang === 'sr'
                ? 'Zlatni partner'
                : 'Gold Partner'
              : lang === 'sr'
                ? 'Sponzor / Pokrovitelj'
                : 'Sponsor / Patron',
          ...(s.memberBenefit || s.shortDescription || s.dailyOffer
            ? [String(s.memberBenefit || s.shortDescription || s.dailyOffer)]
            : []),
        ],
        note: s.address,
      }));

    const youtuberEntries: Array<FederationsDirectoryEntry & { region?: string }> =
      activeYoutubers.map((yt) => ({
        id: `yt_${yt.ownerId}`,
        countryCode: yt.countryCode || 'RS',
        level: 'youtuber',
        name: yt.channelName,
        city: yt.displayName || 'YouTube',
        website: yt.channelUrl,
        managedZones: [
          yt.shortDescription || (lang === 'sr' ? 'Ribolovački YouTube kanal' : 'Fishing YouTube Channel'),
        ],
      }));

    return [
      ...fedEntries,
      ...localEntries,
      ...commercialEntries,
      ...sponsorEntries,
      ...youtuberEntries,
    ];
  }, [approvedFederations, approvedAssociations, approvedOrganizers, approvedSponsors, activeYoutubers, lang]);

  const federationCountries = useMemo(() => {
    const codes = Array.from(new Set(combinedDirectoryEntries.map((item) => item.countryCode)));
    return codes.sort();
  }, [combinedDirectoryEntries]);

  const filteredFederations = useMemo(() => {
    const q = dirSearch.trim().toLowerCase();
    return combinedDirectoryEntries.filter((item) => {
      if (dirCountryFilter !== 'ALL' && item.countryCode !== dirCountryFilter) return false;
      if (!matchesRegionFilter(item, dirRegionFilter)) return false;
      if (dirLevelFilter !== 'all' && item.level !== dirLevelFilter) return false;
      if (q) {
        const resolvedReg = resolveItemRegion(item);
        const hay = `${item.name} ${item.city} ${resolvedReg} ${item.countryCode} ${item.email || ''} ${item.phone || ''} ${item.managedZones.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [combinedDirectoryEntries, dirCountryFilter, dirRegionFilter, dirLevelFilter, dirSearch]);

  const handleJoinSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAssocError(null);
    if (!isSignedIn) {
      setAssocError(c.association.errNeedSignIn);
      return;
    }
    if (!joinAssocId || joinCodeInput.trim().length < 3) return;
    if (memberships.some((m) => m.assocId === joinAssocId)) {
      setAssocError(c.association.errAlreadyMember);
      return;
    }
    setJoining(true);
    try {
      await onJoinAssociation(joinAssocId, joinCodeInput.trim());
      setJoinCodeInput('');
    } catch {
      setAssocError(c.association.errWrongCode);
    } finally {
      setJoining(false);
    }
  };

  const handleRedeemPersonalInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!onRedeemAssociationInvite) return;
    setAssocError(null);
    setPersonalInviteFeedback(null);
    if (!isSignedIn) {
      setAssocError(c.association.errNeedSignIn);
      return;
    }
    const clean = personalInviteInput.trim().toUpperCase();
    if (clean.length < 4) {
      setAssocError(lang === 'sr' ? 'Unesi ispravan jednokratni pozivni kod.' : 'Enter a valid personal invite code.');
      return;
    }
    setRedeemingInvite(true);
    try {
      await onRedeemAssociationInvite(clean);
      setPersonalInviteInput('');
      setPersonalInviteFeedback(
        lang === 'sr'
          ? 'Uspešno si se pridružio udruženju putem ličnog pozivnog koda!'
          : 'Successfully joined the association with your personal invite code!'
      );
    } catch (err) {
      setAssocError(
        err instanceof Error
          ? err.message
          : lang === 'sr'
            ? 'Kod nije ispravan, već je iskorišćen ili je istekao.'
            : 'Code is invalid, already used, or expired.'
      );
    } finally {
      setRedeemingInvite(false);
    }
  };

  const handleCreateClubSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAssocError(null);
    if (!isSignedIn) {
      setAssocError(c.association.errNeedSignIn);
      return;
    }
    if (clubCreateBlockReason) {
      setAssocError(clubCreateBlockReason);
      return;
    }
    if (!clubLegalAccepted) {
      setAssocError(
        lang === 'sr'
          ? 'Obavezno je prihvatiti pravnu izjavu pre registracije udruženja.'
          : 'You must accept the legal declaration before registering an association.'
      );
      return;
    }
    if (
      !clubName.trim() ||
      !clubRiver.trim() ||
      !clubCity.trim() ||
      !clubEmail.trim() ||
      !clubPhone.trim() ||
      !clubZone.trim() ||
      clubCode.trim().length < 3
    ) {
      return;
    }
    setCreatingClub(true);
    try {
      await onCreateAssociation({
        name: clubName.trim().slice(0, 100),
        river: clubRiver.trim().slice(0, 80),
        city: clubCity.trim().slice(0, 80),
        region:
          (clubRegion.trim() || inferRegionFromCity(clubCity.trim(), clubCountry || 'RS') || '').slice(0, 80) ||
          undefined,
        countryCode: (clubCountry || 'RS').slice(0, 8),
        email: clubEmail.trim().slice(0, 120),
        phone: clubPhone.trim().slice(0, 40),
        managementZone: clubZone.trim().slice(0, 240),
        description: clubDesc.trim().slice(0, 240),
        joinCode: clubCode.trim().slice(0, 32),
        legalDeclarationAccepted: true,
        registrationCode: regAccessCode.trim().toUpperCase() || undefined,
      });
      setClubName('');
      setClubRegion('');
      setClubCity('');
      setClubEmail('');
      setClubPhone('');
      setClubZone('');
      setClubDesc('');
      setClubCode('');
      setRegAccessCode('');
      setClubLegalAccepted(false);
      setIsNewRegOpen(false);
      setRegCenterDismissed(true);
    } catch (err: unknown) {
      setAssocError(err instanceof Error ? err.message : 'Greška pri registraciji udruženja.');
    } finally {
      setCreatingClub(false);
    }
  };

  const handlePublishClubPost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAssocId || !postTitle.trim() || !postMessage.trim()) return;
    setPostingClub(true);
    try {
      await onPublishAssociationPost(selectedAssocId, {
        category: postCategory,
        title: postTitle.trim().slice(0, 100),
        eventDate: postDate.trim() || undefined,
        message: postMessage.trim().slice(0, 400),
      });
      setPostTitle('');
      setPostDate('');
      setPostMessage('');
    } finally {
      setPostingClub(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header & Notification Controls */}
      <section className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#141E19]">{c.association.title}</h1>
          <p className="text-sm text-[#47554E]">{c.association.subtitle}</p>
        </div>

        <div className="flex flex-wrap gap-2">
          {canOpenRegistrationCenter && (
            <button
              type="button"
              onClick={() => {
                if (showRegistrationCenter) {
                  setIsNewRegOpen(false);
                  setRegCenterDismissed(true);
                } else {
                  scrollToRegistrationCenter();
                }
              }}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#134E3A] px-3.5 text-xs font-bold text-white hover:bg-[#0F3F2F] whitespace-nowrap shadow-xs"
            >
              {showRegistrationCenter ? (
                <>
                  <X className="h-4 w-4" aria-hidden="true" />
                  {pe.closeRegistrationBtn}
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  {hasRegisteredOrg
                    ? pe.newRegistrationBtn
                    : lang === 'sr'
                      ? 'Zvanična registracija (udruženje, savez, revir, sponzor, YouTuber)'
                      : 'Official Registration'}
                </>
              )}
            </button>
          )}

          <button
            type="button"
            onClick={() => onToggleNotificationPref('muteAssocAlerts')}
            className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border px-3.5 text-xs font-semibold transition-colors whitespace-nowrap ${
              notificationPrefs.muteAssocAlerts
                ? 'border-[#DDE3DA] bg-white text-[#5C6B63]'
                : 'border-[#134E3A]/35 bg-[#EEF2EC] text-[#134E3A]'
            }`}
          >
            {notificationPrefs.muteAssocAlerts ? (
              <BellOff className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <BellRing className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            {c.notifications.assocReports}
          </button>

          {onOpenForum && (
            <button
              type="button"
              onClick={onOpenForum}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#134E3A]/35 bg-[#EEF2EC] px-3.5 text-xs font-semibold text-[#134E3A] hover:bg-[#DDE7DF] whitespace-nowrap"
            >
              Izveštaji sa voda → Forum &amp; Chat
            </button>
          )}
        </div>
      </section>

      {/* ALWAYS-VISIBLE QUICK-ACCESS BAR FOR ALL 5 ORGANIZATION TYPES */}
      {canOpenRegistrationCenter && (
        <section className="rounded-2xl border border-[#DDE3DA] bg-white p-3.5 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#5C6B63]">
              {lang === 'sr'
                ? 'Registracija i upravljanje po tipu organizacije'
                : 'Register & manage by organization type'}
            </p>
            <span className="text-[11px] text-[#5C6B63]">
              {lang === 'sr' ? 'Izaberi kategoriju za otvaranje panela' : 'Select a category to open'}
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => scrollToRegistrationCenter('club')}
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border px-3 text-xs font-bold transition-colors whitespace-nowrap ${
                showRegistrationCenter && regTab === 'club'
                  ? 'border-[#134E3A] bg-[#134E3A] text-white'
                  : 'border-[#DDE3DA] bg-[#F7F8F5] text-[#141E19] hover:bg-[#EEF2EC]'
              }`}
            >
              <Users className="h-3.5 w-3.5" aria-hidden="true" />
              {lang === 'sr' ? 'Udruženje' : 'Local Club'}
            </button>
            {onCreateNationalFederation && (
              <button
                type="button"
                onClick={() => scrollToRegistrationCenter('federation')}
                className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border px-3 text-xs font-bold transition-colors whitespace-nowrap ${
                  showRegistrationCenter && regTab === 'federation'
                    ? 'border-[#1D4ED8] bg-[#1D4ED8] text-white'
                    : 'border-[#BFDBFE] bg-[#EFF6FF] text-[#1D4ED8] hover:bg-[#DBEAFE]'
                }`}
              >
                <Globe2 className="h-3.5 w-3.5" aria-hidden="true" />
                {lang === 'sr' ? 'Nacionalni savez / Asocijacija' : 'National Federation'}
              </button>
            )}
            {onCreateCommercialOrganizer && (
              <button
                type="button"
                onClick={() => scrollToRegistrationCenter('commercial')}
                className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border px-3 text-xs font-bold transition-colors whitespace-nowrap ${
                  showRegistrationCenter && regTab === 'commercial'
                    ? 'border-[#B45309] bg-[#B45309] text-white'
                    : 'border-[#FDE68A] bg-[#FFFBEB] text-[#92400E] hover:bg-[#FEF3C7]'
                }`}
              >
                <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
                {lang === 'sr' ? 'Komercijalni revir / Organizator' : 'Commercial Organizer'}
              </button>
            )}
            {sponsorManagePanel && (
              <button
                type="button"
                onClick={() => scrollToRegistrationCenter('sponsor')}
                className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border px-3 text-xs font-bold transition-colors whitespace-nowrap ${
                  showRegistrationCenter && regTab === 'sponsor'
                    ? 'border-[#7C3AED] bg-[#7C3AED] text-white'
                    : 'border-[#DDD6FE] bg-[#F5F3FF] text-[#5B21B6] hover:bg-[#EDE9FE]'
                }`}
              >
                <Store className="h-3.5 w-3.5" aria-hidden="true" />
                {lang === 'sr' ? 'Sponzor / Pokrovitelj' : 'Sponsor / Patron'}
                {approvedSponsors.length > 0 ? ` (${approvedSponsors.length})` : ''}
              </button>
            )}
            <button
              type="button"
              onClick={() => scrollToRegistrationCenter('youtuber')}
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border px-3 text-xs font-bold transition-colors whitespace-nowrap ${
                showRegistrationCenter && regTab === 'youtuber'
                  ? 'border-[#DC2626] bg-[#DC2626] text-white'
                  : 'border-[#FECACA] bg-[#FEF2F2] text-[#DC2626] hover:bg-[#FEE2E2]'
              }`}
            >
              <Youtube className="h-3.5 w-3.5" aria-hidden="true" />
              YouTuber
              {activeYoutubers.length > 0 ? ` (${activeYoutubers.length})` : ''}
            </button>
          </div>
        </section>
      )}

      {/* HIDDEN YOUTUBER STUDIO PANEL: STRICTLY VISIBLE ONLY TO APPROVED, ACTIVE, NON-EXPIRED YOUTUBERS */}
      {isSignedIn &&
        myYoutuberProfile &&
        myYoutuberProfile.status === 'active' &&
        (!myYoutuberProfile.expiresAtMs || myYoutuberProfile.expiresAtMs > Date.now()) &&
        onUpdateYoutuberCard &&
        onRequestYoutuberUrlChange && (
          <YoutuberStudioPanel
            profile={myYoutuberProfile}
            onUpdateCard={onUpdateYoutuberCard}
            onRequestUrlChange={onRequestYoutuberUrlChange}
          />
        )}

      {/* ALWAYS-VISIBLE TOP PANEL: ADD DELEGATES / HELPERS FOR ALL OWNED APPROVED ORGANIZATIONS */}
      {currentUserId && (
        <>
          {onUpdateAssociationDelegates &&
            associations
              .filter((a) => a.approvalStatus === 'approved' && a.ownerId === currentUserId)
              .map((assoc) => (
                <DelegatesManagerPanel
                  key={`top-assoc-del-${assoc.id}`}
                  entityLabel={assoc.name}
                  ownerUid={currentUserId}
                  delegates={assoc.delegates || []}
                  availablePermissions={[
                    { id: 'competitions', label: 'Objava takmičenja i pozivi' },
                    { id: 'roster', label: 'Spisak članova i kodovi' },
                    { id: 'board', label: 'Oglasna tabla kluba' },
                  ]}
                  candidates={assocMembers.map((m) => ({
                    uid: m.userId,
                    displayName: m.displayName,
                    subtitle: m.role === 'admin' ? 'Administrator kluba' : 'Član udruženja',
                  }))}
                  allowManualUid
                  onSaveDelegates={(next) => onUpdateAssociationDelegates(assoc.id, next)}
                />
              ))}
          {onUpdateFederationDelegates &&
            myFederations
              .filter((f) => f.approvalStatus === 'approved' && f.ownerId === currentUserId)
              .map((fed) => (
                <DelegatesManagerPanel
                  key={`top-fed-del-${fed.id}`}
                  entityLabel={fed.acronym ? `${fed.name} (${fed.acronym})` : fed.name}
                  ownerUid={currentUserId}
                  delegates={fed.delegates || []}
                  candidates={assocMembers.map((m) => ({
                    uid: m.userId,
                    displayName: m.displayName,
                    subtitle: m.role === 'admin' ? 'Uprava' : 'Registrovani član',
                  }))}
                  availablePermissions={[
                    { id: 'competitions', label: 'Objava kupova saveza / asocijacije' },
                    { id: 'manage', label: 'Upravljanje podacima saveza' },
                  ]}
                  allowManualUid
                  onSaveDelegates={(next) => onUpdateFederationDelegates(fed.id, next)}
                />
              ))}
          {onUpdateCommercialOrgDelegates &&
            myOrganizers
              .filter((o) => o.approvalStatus === 'approved' && o.ownerId === currentUserId)
              .map((org) => (
                <DelegatesManagerPanel
                  key={`top-comm-del-${org.id}`}
                  entityLabel={org.organizationName}
                  ownerUid={currentUserId}
                  delegates={org.delegates || []}
                  candidates={assocMembers.map((m) => ({
                    uid: m.userId,
                    displayName: m.displayName,
                    subtitle: m.role === 'admin' ? 'Uprava' : 'Registrovani član',
                  }))}
                  availablePermissions={[
                    { id: 'competitions', label: 'Objava kupova i komercijalnih voda' },
                    { id: 'manage', label: 'Evidencija ekipa i rezervacija' },
                  ]}
                  allowManualUid
                  accent="amber"
                  onSaveDelegates={(next) => onUpdateCommercialOrgDelegates(org.id, next)}
                />
              ))}
          {onUpdateWardenDelegates &&
            wardenProfile &&
            wardenProfile.approvalStatus === 'approved' &&
            wardenProfile.ownerId === currentUserId && (
              <DelegatesManagerPanel
                key={`top-warden-del-${wardenProfile.id}`}
                entityLabel={wardenProfile.serviceOrAssocName || wardenProfile.fullName}
                ownerUid={currentUserId}
                delegates={wardenProfile.delegates || []}
                candidates={assocMembers.map((m) => ({
                  uid: m.userId,
                  displayName: m.displayName,
                  subtitle: 'Registrovani član',
                }))}
                availablePermissions={[
                  { id: 'patrols', label: 'Terenske patrole, zapisnici i prijave krivolova' },
                  { id: 'manage', label: 'Upravljanje rampama i podacima službe' },
                ]}
                allowManualUid
                onSaveDelegates={(next) => onUpdateWardenDelegates(next)}
              />
            )}
        </>
      )}

      {/* Member-Only Club Board */}
      <section className="rounded-2xl border border-[#DDE3DA] bg-white p-5 space-y-5">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5">
            <Users className="h-5 w-5 text-[#134E3A]" aria-hidden="true" />
            <h2 className="font-display text-lg font-bold text-[#141E19]">
              {c.association.myClubsTitle} ({memberships.length})
            </h2>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#134E3A]">
            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            {c.association.memberOnlyBadge}
          </span>
        </div>

        {pendingInvitationsCount > 0 && onOpenClubCompetitions && (
          <div className="flex flex-col gap-2.5 rounded-xl border border-[#134E3A]/35 bg-[#EEF2EC] px-4 py-3 text-xs sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2 text-[#141E19]">
              <Trophy className="h-4 w-4 shrink-0 text-[#134E3A]" aria-hidden="true" />
              <span>
                <strong>
                  {lang === 'sr'
                    ? `Imaš ${pendingInvitationsCount} nov${pendingInvitationsCount === 1 ? 'u pozivnicu' : 'ih pozivnica'} za lokalno takmičenje / Kup asocijacije!`
                    : `You have ${pendingInvitationsCount} pending competition invitation(s)!`}
                </strong>{' '}
                {lang === 'sr'
                  ? 'Potvrdi dolazak udruženja ili prijavi klupsku ekipu potpuno besplatno.'
                  : 'Confirm attendance or register your club team for free.'}
              </span>
            </div>
            <button
              type="button"
              onClick={onOpenClubCompetitions}
              className="inline-flex min-h-[38px] shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#134E3A] px-3.5 text-xs font-semibold text-white hover:bg-[#0F3F2F] whitespace-nowrap"
            >
              <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
              {lang === 'sr' ? 'Otvori pozivnice i takmičenja' : 'Open invitations & events'}
            </button>
          </div>
        )}

        {notificationPrefs.muteAssocAlerts && (
          <p className="rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-4 py-3 text-xs text-[#5C6B63]">
            {c.association.mutedNotice}
          </p>
        )}

        {!isSignedIn ? (
          <div className="flex flex-col gap-3 rounded-xl border border-[#DDE3DA] bg-[#EEF2EC] p-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-[#141E19]">{c.association.signInRequired}</p>
            <button
              type="button"
              onClick={onSignIn}
              className="min-h-[44px] rounded-xl bg-[#134E3A] px-4 text-xs font-semibold text-white hover:bg-[#0F3F2F] whitespace-nowrap"
            >
              {t.auth.signInWithGoogle}
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {assocError && (
              <div className="rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] px-4 py-2.5 text-xs font-semibold text-[#991B1B]">
                {assocError}
              </div>
            )}

            <div className="space-y-4">
              {memberships.length === 0 ? (
                <p className="rounded-xl border border-dashed border-[#DDE3DA] bg-[#F7F8F5] p-4 text-xs text-[#5C6B63]">
                  {c.association.noClubsYet}
                </p>
              ) : (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      {memberships.map((m) => (
                        <button
                          key={m.assocId}
                          type="button"
                          onClick={() => onSelectAssoc(m.assocId)}
                          className={`min-h-[42px] rounded-xl border px-3.5 text-xs font-semibold transition-colors ${
                            selectedAssocId === m.assocId
                              ? 'border-[#134E3A] bg-[#134E3A] text-white'
                              : 'border-[#DDE3DA] bg-[#F7F8F5] text-[#141E19] hover:bg-[#EEF2EC]'
                          }`}
                        >
                          {m.assocName} ({m.river})
                        </button>
                      ))}
                      {activeMembership && activeMembership.role !== 'admin' && (
                        <button
                          type="button"
                          onClick={() => onLeaveAssociation(activeMembership.assocId)}
                          className="min-h-[42px] rounded-xl border border-[#FCA5A5] bg-white px-3 text-xs font-semibold text-[#991B1B] hover:bg-[#FEF2F2]"
                        >
                          {c.association.leaveBtn}
                        </button>
                      )}
                    </div>

                    {activeMembership && adminJoinCode && (
                      <p className="font-mono text-xs text-[#134E3A]">
                        {c.association.inviteCodeShow}: <strong>{adminJoinCode}</strong>
                      </p>
                    )}
                  </div>

                  {activeMembership && activeAssociation && (
                    <div className="flex flex-col gap-3 rounded-xl border border-[#134E3A]/20 bg-[#EEF2EC]/55 px-4 py-3 text-xs sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <p className="font-bold text-[#141E19]">
                          {activeAssociation.name} · {activeAssociation.city}
                          {activeAssociation.countryCode ? ` (${activeAssociation.countryCode})` : ''} ·{' '}
                          {activeAssociation.river}
                          {activeAssociation.approvalStatus === 'pending'
                            ? ` — ${c.association.waitingApprovalLabel}`
                            : ''}
                        </p>
                        {(activeAssociation.managementZone || activeAssociation.email || activeAssociation.phone) && (
                          <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#36443D]">
                            {activeAssociation.managementZone && (
                              <span className="inline-flex items-center gap-1">
                                <MapPin className="h-3 w-3 text-[#134E3A]" aria-hidden="true" />
                                {activeAssociation.managementZone}
                              </span>
                            )}
                            {activeAssociation.email && (
                              <span className="inline-flex items-center gap-1">
                                <Mail className="h-3 w-3 text-[#134E3A]" aria-hidden="true" />
                                {activeAssociation.email}
                              </span>
                            )}
                            {activeAssociation.phone && (
                              <span className="inline-flex items-center gap-1 font-mono font-semibold text-[#134E3A]">
                                <Phone className="h-3 w-3" aria-hidden="true" />
                                {activeAssociation.phone}
                              </span>
                            )}
                          </div>
                        )}
                        {activeAssociation.description && (
                          <p className="mt-1 text-[#36443D] leading-relaxed">
                            {activeAssociation.description}
                          </p>
                        )}
                      </div>
                      {onPublishClubCompetition &&
                        activeAssociation.approvalStatus === 'approved' &&
                        (isAdmin || isOwnerOrDelegateOfActiveAssoc) && (
                        <button
                          type="button"
                          onClick={() =>
                            onPublishClubCompetition({
                              assocId: activeAssociation.id,
                              assocName: activeAssociation.name,
                            })
                          }
                          className="inline-flex min-h-[40px] shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#134E3A] px-3.5 text-xs font-semibold text-white hover:bg-[#0F3F2F] whitespace-nowrap"
                        >
                          <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
                          {c.association.publishClubCompBtn}
                        </button>
                      )}
                    </div>
                  )}

                  {activeMembership && currentUserId && (
                    <AssociationMemberCard
                      membership={activeMembership}
                      association={activeAssociation}
                      memberName={currentUserName}
                      userId={currentUserId}
                    />
                  )}

                  {activeAssociation &&
                    currentUserId &&
                    activeAssociation.approvalStatus === 'approved' && (
                      <OrgChatPanel
                        orgKind="association"
                        orgId={activeAssociation.id}
                        orgName={activeAssociation.name}
                        currentUserId={currentUserId}
                        currentUserName={currentUserName}
                        canModerate={Boolean(isAdmin || isOwnerOrDelegateOfActiveAssoc)}
                        authorRole={
                          isAdmin
                            ? 'admin'
                            : activeAssociation.ownerId === currentUserId
                              ? 'owner'
                              : activeAssociation.delegateUids?.includes(currentUserId)
                                ? 'delegate'
                                : 'member'
                        }
                        defaultOpen={true}
                        isPresentationMode={isPresentationMode}
                        hasPremiumAccess={hasPremiumAccess}
                        onRequirePremium={onRequirePremium}
                      />
                    )}

                  {activeAssociation &&
                    currentUserId &&
                    isOwnerOrDelegateOfActiveAssoc &&
                    activeAssociation.approvalStatus === 'approved' &&
                    onSaveRosterEntry &&
                    onDeleteRosterEntry &&
                    onGenerateInviteForMember &&
                    onRevokeInvite && (
                      <PresidentDashboardPanel
                        association={activeAssociation}
                        roster={associationRoster}
                        invites={associationInvites}
                        clubCompetitions={clubCompetitions}
                        registrationsByComp={registrationsByComp}
                        onSaveRosterEntry={onSaveRosterEntry}
                        onDeleteRosterEntry={onDeleteRosterEntry}
                        onGenerateInviteForMember={onGenerateInviteForMember}
                        onRevokeInvite={onRevokeInvite}
                      />
                    )}

                  {selectedAssocId && activeMembership && (
                    <div className="rounded-xl border border-[#FDE68A] bg-[#FFFBEB] p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div className="space-y-1">
                        <h3 className="font-display text-sm font-bold text-[#78350F]">
                          {pc.orgInfoMovedTitle}
                        </h3>
                        <p className="text-xs text-[#92400E] leading-relaxed">
                          {pc.orgInfoMovedDesc}
                          {associationPosts.length > 0 ? ` (${associationPosts.length})` : ''}
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            onOpenForumRoom ? onOpenForumRoom('udruzenja_info') : onOpenForum?.()
                          }
                          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#134E3A] px-3.5 text-xs font-bold text-white hover:bg-[#0F3F2F] whitespace-nowrap"
                        >
                          <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
                          {pc.openOrgForumBtn}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onOpenForumRoom ? onOpenForumRoom('savezi_info') : onOpenForum?.()
                          }
                          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#DDE3DA] bg-white px-3 text-xs font-bold text-[#134E3A] hover:bg-[#EEF2EC] whitespace-nowrap"
                        >
                          <Globe2 className="h-3.5 w-3.5" aria-hidden="true" />
                          {pc.roomFedInfoShort}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onOpenForumRoom ? onOpenForumRoom('ribocuvari_forum') : onOpenForum?.()
                          }
                          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#DDE3DA] bg-white px-3 text-xs font-bold text-[#134E3A] hover:bg-[#EEF2EC] whitespace-nowrap"
                        >
                          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                          {pc.roomWardenForumShort}
                        </button>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        )}
      </section>

      {/* PHASE E: PRIVATE ORGANIZATION ACCOUNTING & EXPENSES (STRICTLY PRESIDENT + AUTHORIZED DEPUTIES ONLY) */}
      {manageableOrgs.length > 0 &&
        currentUserId &&
        onSaveOrgBookRecord &&
        onUpdateOrgBookRecord &&
        onDeleteOrgBookRecord && (
          <OrgBooksPanel
            manageableOrgs={manageableOrgs}
            records={orgBookRecords}
            currentUserId={currentUserId}
            currentUserName={currentUserName}
            isAdmin={isAdmin}
            associationRoster={associationRoster}
            competitions={clubCompetitions}
            competitionRegistrations={Object.values(registrationsByComp).flat()}
            wardenPatrolLogs={wardenPatrolLogs}
            onSaveRecord={onSaveOrgBookRecord}
            onUpdateRecord={onUpdateOrgBookRecord}
            onDeleteRecord={onDeleteOrgBookRecord}
          />
        )}

      {/* ORGANIZATION PREMIUM ACCESS CODES (BATCH REQUESTS & SINGLE-USE CODES FOR MEMBERS) */}
      {activeCodeOrg && onSubmitOrgCodeRequest && (
        <div className="space-y-2.5">
          {codeEligibleOrgs.length > 1 && (
            <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[#DDE3DA] bg-white px-3.5 py-2">
              <span className="text-xs font-semibold text-[#5C6B63]">
                Izaberi organizaciju za Premijum kodove:
              </span>
              <select
                value={`${activeCodeOrg.orgKind}:${activeCodeOrg.orgId}`}
                onChange={(e) => setSelectedCodeOrgKey(e.target.value)}
                className="min-h-[36px] rounded-lg border border-[#DDE3DA] bg-[#F7F8F5] px-2.5 text-xs font-semibold text-[#141E19] focus:border-[#134E3A] focus:outline-none"
              >
                {codeEligibleOrgs.map((o) => (
                  <option key={`${o.orgKind}:${o.orgId}`} value={`${o.orgKind}:${o.orgId}`}>
                    {o.orgName}
                  </option>
                ))}
              </select>
            </div>
          )}
          <OrgPremiumCodesPanel
            orgKind={activeCodeOrg.orgKind}
            orgId={activeCodeOrg.orgId}
            orgName={activeCodeOrg.orgName}
            orgCodeRequests={orgCodeRequests}
            orgAccessCodes={orgAccessCodes}
            onSelfGenerateOrgCodes={onSelfGenerateOrgCodes}
            onSubmitOrgCodeRequest={onSubmitOrgCodeRequest}
            orgJoinCode={orgJoinCodes.find((j) => j.orgId === activeCodeOrg.orgId && j.isActive) || null}
            onGenerateOrResetOrgJoinCode={onGenerateOrResetOrgJoinCode}
          />
        </div>
      )}

      {/* MEMBER ACCESS CODE BAR: Enter Organization Shared Code to Join */}
      {isSignedIn && onJoinOrgByCode && (
        <section className="rounded-2xl border border-[#134E3A]/25 bg-white p-4 space-y-2.5 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-[#141E19]">
                {lang === 'sr'
                  ? 'Pristup organizaciji pomoću koda za članove'
                  : 'Join an organization with a member code'}
              </h3>
              <p className="text-xs text-[#5C6B63]">
                {lang === 'sr'
                  ? 'Unesi kod koji je tvoja organizacija podelila članovima ili generiši kod iznad i podeli ga svojim članovima.'
                  : 'Enter the code shared by your organization, or generate and share your member code above.'}
              </p>
            </div>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <input
              type="text"
              value={memberOrgCodeInput}
              onChange={(e) => {
                setMemberOrgCodeInput(e.target.value.toUpperCase());
                setMemberOrgCodeError(null);
              }}
              placeholder="ORG-XXXX-XXXX"
              className="min-h-[40px] flex-1 rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 font-mono text-xs uppercase text-[#141E19] focus:border-[#134E3A] focus:bg-white focus:outline-none"
            />
            <button
              type="button"
              disabled={memberOrgCodeBusy || !memberOrgCodeInput.trim()}
              onClick={async () => {
                if (!memberOrgCodeInput.trim()) return;
                setMemberOrgCodeBusy(true);
                setMemberOrgCodeError(null);
                setMemberOrgCodeSuccess(null);
                try {
                  const res = await onJoinOrgByCode(memberOrgCodeInput.trim());
                  setMemberOrgCodeSuccess(res);
                  setMemberOrgCodeInput('');
                } catch (err) {
                  setMemberOrgCodeError(
                    err instanceof Error ? err.message : 'Pristup organizaciji nije uspeo.'
                  );
                } finally {
                  setMemberOrgCodeBusy(false);
                }
              }}
              className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl bg-[#134E3A] px-4 text-xs font-bold text-white hover:bg-[#0F3F2F] disabled:opacity-50 whitespace-nowrap"
            >
              {memberOrgCodeBusy
                ? '...'
                : lang === 'sr'
                  ? 'Pristupi organizaciji'
                  : 'Join organization'}
            </button>
          </div>
          {memberOrgCodeError && (
            <p className="rounded-lg bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700">
              {memberOrgCodeError}
            </p>
          )}
          {memberOrgCodeSuccess && (
            <p className="rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800">
              {memberOrgCodeSuccess}
            </p>
          )}
        </section>
      )}

      {/* ORGANIZATION FRIENDSHIPS & DUAL CHAT ROOMS (LEADERSHIP PRIVATE + PUBLIC MEMBERS) */}
      {onSendOrgFriendshipRequest &&
        onRespondOrgFriendship &&
        onRemoveOrgFriendship &&
        onSendOrgAllianceMessage &&
        allianceAllOrgs.length > 0 && (
          <OrgAlliancePanel
            allOrgs={allianceAllOrgs}
            myLeadershipOrgs={allianceLeadershipOrgs}
            myMemberOrgIds={allianceMemberOrgIds}
            currentUserId={currentUserId}
            currentUserName={currentUserName}
            isAdmin={isAdmin}
            isSignedIn={isSignedIn}
            onSignIn={onSignIn}
            friendships={orgFriendships}
            messagesByFriendship={orgAllianceMessages}
            onSendFriendshipRequest={onSendOrgFriendshipRequest}
            onRespondFriendship={onRespondOrgFriendship}
            onRemoveFriendship={onRemoveOrgFriendship}
            onSendAllianceMessage={onSendOrgAllianceMessage}
          />
        )}

      {/* UNIFIED REGISTRATION CENTER: Associations, National Federations, Commercial Organizers & Warden Services */}
      {showRegistrationCenter && (
      <section
        ref={regCenterRef}
        id="registracioni-centar"
        className="scroll-mt-20 rounded-2xl border border-[#134E3A]/30 bg-white p-5 space-y-4 shadow-xs"
      >
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#134E3A]">
              REGISTRACIONI CENTAR · PRAVNA ZAŠTITA · ADMIN VERIFIKACIJA
            </p>
            <h2 className="font-display text-lg font-bold text-[#141E19]">
              Sve zvanične registracije na jednom mestu
            </h2>
            <p className="text-xs text-[#5C6B63]">
              Udruženja, nacionalni savezi, komercijalni reviri, sponzori / pokrovitelji i YouTuberi registruju se i upravljaju profilima na jednom mestu.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setIsNewRegOpen(false);
                setRegCenterDismissed(true);
              }}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs font-semibold text-[#47554E] hover:bg-[#EEF2EC] whitespace-nowrap"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              {pe.closeRegistrationBtn}
            </button>
          <div className="inline-flex flex-wrap gap-1 rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] p-1">
            <button
              type="button"
              onClick={() => setRegTab('club')}
              className={`min-h-[38px] rounded-lg px-3 text-xs font-semibold transition-colors whitespace-nowrap ${
                regTab === 'club'
                  ? 'bg-[#134E3A] text-white'
                  : 'text-[#47554E] hover:text-[#141E19]'
              }`}
            >
              Lokalno udruženje
            </button>
            {onCreateNationalFederation && (
              <button
                type="button"
                onClick={() => setRegTab('federation')}
                className={`min-h-[38px] rounded-lg px-3 text-xs font-semibold transition-colors whitespace-nowrap ${
                  regTab === 'federation'
                    ? 'bg-[#1D4ED8] text-white'
                    : 'text-[#47554E] hover:text-[#141E19]'
                }`}
              >
                Nacionalni savez / Asocijacija
              </button>
            )}
            {onCreateCommercialOrganizer && (
              <button
                type="button"
                onClick={() => setRegTab('commercial')}
                className={`min-h-[38px] rounded-lg px-3 text-xs font-semibold transition-colors whitespace-nowrap ${
                  regTab === 'commercial'
                    ? 'bg-[#B45309] text-white'
                    : 'text-[#47554E] hover:text-[#141E19]'
                }`}
              >
                Komercijalni revir / Organizator
              </button>
            )}
            {sponsorManagePanel && (
              <button
                type="button"
                onClick={() => setRegTab('sponsor')}
                className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-colors whitespace-nowrap ${
                  regTab === 'sponsor'
                    ? 'bg-[#7C3AED] text-white'
                    : 'text-[#5B21B6] hover:bg-[#F5F3FF]'
                }`}
              >
                <Store className="h-3.5 w-3.5" aria-hidden="true" />
                Sponzor / Pokrovitelj
              </button>
            )}
            <button
              type="button"
              onClick={() => setRegTab('youtuber')}
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-colors whitespace-nowrap ${
                regTab === 'youtuber'
                  ? 'bg-[#DC2626] text-white'
                  : 'text-[#DC2626] hover:bg-[#FEF2F2]'
              }`}
            >
              <Youtube className="h-3.5 w-3.5" aria-hidden="true" />
              YouTuber
            </button>
          </div>
          </div>
        </div>

        {regTab === 'sponsor' && sponsorManagePanel ? (
          <div className="pt-1">{sponsorManagePanel}</div>
        ) : regTab === 'youtuber' ? (
          <div className="space-y-4 pt-1">
            {isSignedIn &&
            myYoutuberProfile &&
            myYoutuberProfile.status === 'active' &&
            (!myYoutuberProfile.expiresAtMs || myYoutuberProfile.expiresAtMs > Date.now()) &&
            onUpdateYoutuberCard &&
            onRequestYoutuberUrlChange ? (
              <YoutuberStudioPanel
                profile={myYoutuberProfile}
                onUpdateCard={onUpdateYoutuberCard}
                onRequestUrlChange={onRequestYoutuberUrlChange}
              />
            ) : myYoutuberProfile ? (
              <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 space-y-1.5 text-xs text-amber-950">
                <p className="font-bold flex items-center gap-1.5">
                  <Youtube className="h-4 w-4 text-[#DC2626]" aria-hidden="true" />
                  {myYoutuberProfile.channelName} — Status:{' '}
                  {myYoutuberProfile.status === 'pending'
                    ? lang === 'sr'
                      ? 'Čeka odobrenje administratora'
                      : 'Pending admin approval'
                    : myYoutuberProfile.status === 'archived'
                      ? lang === 'sr'
                        ? 'Arhiviran'
                        : 'Archived'
                      : lang === 'sr'
                        ? 'Odbijen'
                        : 'Rejected'}
                </p>
                <p className="font-mono text-[11px] break-all text-amber-900">
                  {myYoutuberProfile.channelUrl}
                </p>
                <p className="text-[11px] text-amber-800">
                  {lang === 'sr'
                    ? 'Nakon odobrenja administratora otvara ti se YouTuber Studio i tvoja kartica postaje vidljiva ribolovcima.'
                    : 'Once approved by Admin, your YouTuber Studio unlocks and your card goes live.'}
                </p>
              </div>
            ) : !isSignedIn ? (
              <div className="flex flex-col gap-3 rounded-xl border border-[#DDE3DA] bg-[#EEF2EC] p-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs text-[#141E19]">
                  {lang === 'sr'
                    ? 'Prijavi se na svoj nalog kako bi registrovao svoj ribolovački YouTube kanal.'
                    : 'Sign in to register your fishing YouTube channel.'}
                </p>
                <button
                  type="button"
                  onClick={onSignIn}
                  className="min-h-[42px] rounded-xl bg-[#DC2626] px-4 text-xs font-semibold text-white hover:bg-[#B91C1C]"
                >
                  {t.auth.signInWithGoogle}
                </button>
              </div>
            ) : (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!onApplyAsYoutuber) return;
                  setYtError(null);
                  setYtNotice(null);
                  if (!isValidYoutubeChannelUrl(ytChannelUrl.trim())) {
                    setYtError(
                      lang === 'sr'
                        ? 'Link mora biti isključivo sa zvaničnog domena youtube.com ili youtu.be.'
                        : 'Link must be on youtube.com or youtu.be.'
                    );
                    return;
                  }
                  if (!ytRulesAccepted) {
                    setYtError(
                      lang === 'sr'
                        ? 'Moraš potvrditi pravila za ribolovačke YouTube kanale.'
                        : 'Please accept the YouTuber guidelines.'
                    );
                    return;
                  }
                  setYtSubmitting(true);
                  try {
                    const msg = await onApplyAsYoutuber({
                      channelName: ytChannelName.trim(),
                      channelUrl: ytChannelUrl.trim(),
                      shortDescription: ytShortDesc.trim(),
                      phone: ytPhone.trim(),
                      countryCode: ytCountry || activeCountryCode || 'RS',
                      rulesAccepted: ytRulesAccepted,
                    });
                    setYtNotice(msg);
                    setYtChannelName('');
                    setYtChannelUrl('');
                    setYtShortDesc('');
                    setYtPhone('');
                    setYtRulesAccepted(false);
                  } catch (err) {
                    setYtError(err instanceof Error ? err.message : 'Greška pri slanju prijave.');
                  } finally {
                    setYtSubmitting(false);
                  }
                }}
                className="space-y-3 rounded-xl border border-[#FECACA] bg-[#FEF2F2]/40 p-4"
              >
                <div className="flex items-center gap-2">
                  <Youtube className="h-4 w-4 text-[#DC2626]" aria-hidden="true" />
                  <h3 className="text-sm font-bold text-[#141E19]">
                    {lang === 'sr'
                      ? 'Registracija ribolovačkog YouTube kanala'
                      : 'Register Fishing YouTube Channel'}
                  </h3>
                </div>
                <p className="text-xs text-[#5C6B63]">
                  {lang === 'sr'
                    ? 'Promoviši svoj ribolovački kanal u sekciji Pauza i u imeniku organizacija. Godišnja članarina: 1.000 RSD (Srbija) / 20 € + PDV (Evropa).'
                    : 'Feature your fishing channel in the Break section and organization directory.'}
                </p>
                {ytNotice && (
                  <div className="rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-900">
                    {ytNotice}
                  </div>
                )}
                {ytError && (
                  <div className="rounded-xl border border-red-300 bg-red-50 px-3 py-2 text-xs font-semibold text-red-900">
                    {ytError}
                  </div>
                )}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-[11px] font-bold text-[#47554E] mb-1">
                      {lang === 'sr' ? 'Naziv YouTube kanala *' : 'Channel Name *'}
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={100}
                      value={ytChannelName}
                      onChange={(e) => setYtChannelName(e.target.value)}
                      placeholder="npr. Dunavski Ribolov TV"
                      className="min-h-[40px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-xs text-[#141E19]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-[#47554E] mb-1">
                      {lang === 'sr' ? 'Zvanični YouTube link *' : 'Official YouTube URL *'}
                    </label>
                    <input
                      type="url"
                      required
                      maxLength={300}
                      value={ytChannelUrl}
                      onChange={(e) => setYtChannelUrl(e.target.value)}
                      placeholder="https://www.youtube.com/@kanal"
                      className="min-h-[40px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-xs text-[#141E19]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-[#47554E] mb-1">
                      {lang === 'sr' ? 'Viber / WhatsApp kontakt *' : 'Contact Phone *'}
                    </label>
                    <input
                      type="tel"
                      required
                      maxLength={40}
                      value={ytPhone}
                      onChange={(e) => setYtPhone(e.target.value)}
                      placeholder="+381 6..."
                      className="min-h-[40px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-xs text-[#141E19]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-[#47554E] mb-1">
                      {lang === 'sr' ? 'Država prikaza' : 'Country'}
                    </label>
                    <select
                      value={ytCountry}
                      onChange={(e) => setYtCountry(e.target.value)}
                      className="min-h-[40px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-xs font-semibold text-[#141E19]"
                    >
                      {EUROPEAN_COUNTRIES.map((co) => (
                        <option key={co.code} value={co.code}>
                          {co.names[lang] || co.names.en} ({co.code})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-[#47554E] mb-1">
                    {lang === 'sr' ? 'Kratak opis kanala' : 'Short Description'}
                  </label>
                  <input
                    type="text"
                    maxLength={140}
                    value={ytShortDesc}
                    onChange={(e) => setYtShortDesc(e.target.value)}
                    placeholder={
                      lang === 'sr'
                        ? 'npr. Feeder, šaranski i varaličarski ribolov — saveti i tereni'
                        : 'e.g. Carp, feeder & spinning tips'
                    }
                    className="min-h-[40px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-xs text-[#141E19]"
                  />
                </div>
                <label className="flex items-start gap-2 text-xs text-[#36443D] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={ytRulesAccepted}
                    onChange={(e) => setYtRulesAccepted(e.target.checked)}
                    className="mt-0.5 h-4 w-4 accent-[#DC2626]"
                  />
                  <span>
                    {lang === 'sr'
                      ? 'Potvrđujem da je ovo isključivo ribolovački YouTube kanal i prihvatam pravila platforme (telefon ostaje privatan samo za Admin verifikaciju).'
                      : 'I confirm this is a fishing YouTube channel and accept platform rules.'}
                  </span>
                </label>
                <button
                  type="submit"
                  disabled={ytSubmitting || !onApplyAsYoutuber}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#DC2626] px-4 text-xs font-bold text-white hover:bg-[#B91C1C] disabled:opacity-50"
                >
                  <Youtube className="h-4 w-4" aria-hidden="true" />
                  {ytSubmitting
                    ? lang === 'sr'
                      ? 'Šaljem prijavu...'
                      : 'Submitting...'
                    : lang === 'sr'
                      ? 'Pošalji prijavu za YouTuber kanal'
                      : 'Submit YouTuber Application'}
                </button>
              </form>
            )}

            {activeYoutubers.length > 0 && (
              <div className="rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] p-3.5 space-y-2">
                <p className="text-xs font-bold text-[#141E19]">
                  {lang === 'sr'
                    ? `Aktivni ribolovački YouTuberi (${activeYoutubers.length})`
                    : `Active Fishing YouTubers (${activeYoutubers.length})`}
                </p>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {activeYoutubers.map((yt) => (
                    <a
                      key={yt.ownerId}
                      href={yt.channelUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between gap-2 rounded-xl border border-[#DDE3DA] bg-white px-3 py-2 text-xs hover:border-[#DC2626]/50"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-bold text-[#141E19]">{yt.channelName}</p>
                        {yt.shortDescription && (
                          <p className="truncate text-[11px] text-[#5C6B63]">{yt.shortDescription}</p>
                        )}
                      </div>
                      <span className="shrink-0 inline-flex items-center gap-1 font-semibold text-[#DC2626]">
                        {yt.countryCode}
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </span>
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : regTab === 'club' ? (
          !isSignedIn ? (
            <div className="flex flex-col gap-3 rounded-xl border border-[#DDE3DA] bg-[#EEF2EC] p-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-[#141E19]">{c.association.signInRequired}</p>
              <button
                type="button"
                onClick={onSignIn}
                className="min-h-[42px] rounded-xl bg-[#134E3A] px-4 text-xs font-semibold text-white hover:bg-[#0F3F2F]"
              >
                {t.auth.signInWithGoogle}
              </button>
            </div>
          ) : (
            <form
              onSubmit={handleCreateClubSubmit}
              className="space-y-3 rounded-xl border border-[#EEF2EC] bg-[#F7F8F5] p-4"
            >
              <div className="flex items-center gap-2">
                <Plus className="h-4 w-4 text-[#134E3A]" aria-hidden="true" />
                <h3 className="text-sm font-bold text-[#141E19]">
                  {c.association.createClubTitle}
                </h3>
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <div>
                  <label htmlFor="av-club-name" className="block text-xs font-semibold text-[#47554E]">
                    {c.association.clubNameLabel}
                  </label>
                  <input
                    id="av-club-name"
                    type="text"
                    required
                    value={clubName}
                    onChange={(e) => setClubName(e.target.value)}
                    placeholder={c.association.clubNamePlaceholder}
                    className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-sm text-[#141E19]"
                  />
                </div>
                <div>
                  <label htmlFor="av-club-river" className="block text-xs font-semibold text-[#47554E]">
                    {c.association.riverLabel}
                  </label>
                  <input
                    id="av-club-river"
                    type="text"
                    required
                    value={clubRiver}
                    onChange={(e) => setClubRiver(e.target.value)}
                    className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-sm text-[#141E19]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <div>
                  <label htmlFor="av-club-city" className="block text-xs font-semibold text-[#47554E]">
                    {c.association.cityLabel}
                  </label>
                  <input
                    id="av-club-city"
                    type="text"
                    required
                    value={clubCity}
                    onChange={(e) => setClubCity(e.target.value)}
                    className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-sm text-[#141E19]"
                  />
                </div>
                {isMultiCountry && (
                <div>
                  <label htmlFor="av-club-country" className="block text-xs font-semibold text-[#47554E]">
                    {fedCopy.countryLabel}
                  </label>
                  <select
                    id="av-club-country"
                    value={clubCountry}
                    onChange={(e) => setClubCountry(e.target.value)}
                    className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-sm text-[#141E19]"
                  >
                    {enabledCountries.map((co) => (
                      <option key={co.code} value={co.code}>
                        {co.code} · {getLocalizedCountryName(co.code, lang) || co.names.sr}
                      </option>
                    ))}
                  </select>
                </div>
                )}
              </div>

              <div>
                <label htmlFor="av-club-region" className="block text-xs font-semibold text-[#47554E]">
                  {lang === 'sr' ? 'Region (opciono — lakša pretraga udruženja)' : 'Region (optional)'}
                </label>
                <select
                  id="av-club-region"
                  value={clubRegion}
                  onChange={(e) => setClubRegion(e.target.value)}
                  className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-sm text-[#141E19]"
                >
                  <option value="">
                    {lang === 'sr' ? 'Automatski po gradu' : 'Auto by city'}
                  </option>
                  {getRegionsForCountry(clubCountry).map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <div>
                  <label htmlFor="av-club-email" className="block text-xs font-semibold text-[#47554E]">
                    {fedCopy.emailLabel}
                  </label>
                  <input
                    id="av-club-email"
                    type="email"
                    required
                    maxLength={120}
                    value={clubEmail}
                    onChange={(e) => setClubEmail(e.target.value)}
                    placeholder={fedCopy.emailPh}
                    className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-sm text-[#141E19]"
                  />
                </div>
                <div>
                  <label htmlFor="av-club-phone" className="block text-xs font-semibold text-[#47554E]">
                    {fedCopy.phoneLabel}
                  </label>
                  <input
                    id="av-club-phone"
                    type="tel"
                    required
                    maxLength={40}
                    value={clubPhone}
                    onChange={(e) => setClubPhone(e.target.value)}
                    placeholder={fedCopy.phonePh}
                    className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 font-mono text-sm text-[#141E19]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <div>
                  <label htmlFor="av-club-zone" className="block text-xs font-semibold text-[#47554E]">
                    {fedCopy.zoneLabel}
                  </label>
                  <input
                    id="av-club-zone"
                    type="text"
                    required
                    maxLength={240}
                    value={clubZone}
                    onChange={(e) => setClubZone(e.target.value)}
                    placeholder={fedCopy.zonePh}
                    className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-sm text-[#141E19]"
                  />
                </div>
                <div>
                  <label htmlFor="av-club-code" className="block text-xs font-semibold text-[#47554E]">
                    {c.association.setCodeLabel}
                  </label>
                  <input
                    id="av-club-code"
                    type="text"
                    required
                    minLength={3}
                    maxLength={32}
                    value={clubCode}
                    onChange={(e) => setClubCode(e.target.value)}
                    placeholder={c.association.setCodePlaceholder}
                    className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 font-mono text-sm text-[#141E19]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="av-club-desc" className="block text-xs font-semibold text-[#47554E]">
                  {c.association.infoMembersLabel}
                </label>
                <textarea
                  id="av-club-desc"
                  rows={2}
                  maxLength={240}
                  value={clubDesc}
                  onChange={(e) => setClubDesc(e.target.value)}
                  placeholder={c.association.infoMembersPlaceholder}
                  className="mt-1 w-full rounded-xl border border-[#DDE3DA] bg-white p-2.5 text-xs text-[#141E19]"
                />
              </div>

              <label className="flex items-start gap-2.5 rounded-xl border border-[#134E3A]/30 bg-white p-3 text-[11px] leading-relaxed text-[#36443D] cursor-pointer">
                <input
                  type="checkbox"
                  required
                  checked={clubLegalAccepted}
                  onChange={(e) => setClubLegalAccepted(e.target.checked)}
                  className="mt-0.5 h-4 w-4 shrink-0 rounded border-[#134E3A] accent-[#134E3A]"
                />
                <span>
                  <strong className="inline-flex items-center gap-1 text-[#141E19]">
                    <ShieldCheck className="h-3.5 w-3.5 text-[#134E3A]" aria-hidden="true" />
                    {lang === 'sr' ? 'Pravna izjava i odgovornost *:' : 'Legal Declaration *:'}
                  </strong>{' '}
                  {lang === 'sr'
                    ? 'Pod punom materijalnom i krivičnom odgovornošću izjavljujem da zastupam stvarno i zakonito ribolovačko udruženje, da su svi uneti podaci tačni i da platforma ne snosi odgovornost za rad udruženja, članarine, dozvole ili organizovane događaje.'
                    : 'I declare under full legal responsibility that I represent a genuine registered angling association, all submitted details are accurate, and the platform bears no liability for club operations, memberships, permits, or events.'}
                </span>
              </label>

              {clubCreateBlockReason && (
                <p className="rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] px-3 py-2 text-[11px] font-semibold text-[#991B1B]">
                  {clubCreateBlockReason}
                </p>
              )}

              <p className="text-[11px] text-[#5C6B63]">{c.association.approvalNote}</p>

              <button
                type="submit"
                disabled={creatingClub || !clubLegalAccepted || Boolean(clubCreateBlockReason)}
                className="min-h-[44px] w-full rounded-xl bg-[#134E3A] px-4 text-xs font-semibold text-white hover:bg-[#0F3F2F] disabled:opacity-50"
              >
                {creatingClub ? c.association.creating : c.association.createBtn}
              </button>

              {myPendingAssociations.length > 0 && (
                <div className="space-y-1.5 border-t border-[#DDE3DA] pt-2">
                  {myPendingAssociations.map((pa) => (
                    <p
                      key={pa.id}
                      className={`rounded-lg px-2.5 py-1.5 text-[11px] font-semibold ${
                        pa.approvalStatus === 'suspended'
                          ? 'bg-[#374151] text-white'
                          : pa.approvalStatus === 'rejected'
                            ? 'bg-[#FEE2E2] text-[#991B1B]'
                            : 'bg-[#FEF3C7] text-[#92400E]'
                      }`}
                    >
                      {pa.name}:{' '}
                      {pa.approvalStatus === 'suspended'
                        ? lang === 'sr'
                          ? 'Suspendovano od strane administratora'
                          : 'Suspended by administrator'
                        : pa.approvalStatus === 'rejected'
                          ? c.association.rejectedLabel
                          : c.association.waitingApprovalLabel}
                    </p>
                  ))}
                </div>
              )}
            </form>
          )
        ) : regTab === 'commercial' && onCreateCommercialOrganizer ? (
          <div className="space-y-4">
            <CommercialOrganizerForm
              defaultCountryCode={activeCountryCode}
              isSignedIn={isSignedIn}
              isAdmin={isAdmin || isPresentationMode}
              onSignIn={onSignIn}
              myOrganizers={myOrganizers}
              onSubmit={async (payload) => {
                await onCreateCommercialOrganizer({
                  ...payload,
                  registrationCode: regAccessCode.trim().toUpperCase() || undefined,
                });
                setRegAccessCode('');
                setIsNewRegOpen(false);
                setRegCenterDismissed(true);
              }}
            />
            {currentUserId &&
              myOrganizers
                .filter((o) => o.approvalStatus === 'approved')
                .map((org) => (
                  <div key={org.id} className="space-y-3">
                    <OrgChatPanel
                      orgKind="commercial"
                      orgId={org.id}
                      orgName={org.organizationName}
                      currentUserId={currentUserId}
                      currentUserName={currentUserName}
                      canModerate={Boolean(
                        isAdmin ||
                          org.ownerId === currentUserId ||
                          org.delegateUids?.includes(currentUserId)
                      )}
                      authorRole={
                        isAdmin
                          ? 'admin'
                          : org.ownerId === currentUserId
                            ? 'owner'
                            : 'delegate'
                      }
                      defaultOpen={true}
                      isPresentationMode={isPresentationMode}
                      hasPremiumAccess={hasPremiumAccess}
                      onRequirePremium={onRequirePremium}
                    />
                  </div>
                ))}
          </div>
        ) : regTab === 'warden' && onRegisterWardenProfile ? (
          <div className="space-y-5">
            {/* Organization-Level Warden Registration (Association Presidents & National Federations) */}
            {onRegisterOrgWarden && (
              <div className="rounded-2xl border border-[#134E3A]/30 bg-[#EEF2EC]/55 p-4 sm:p-5 space-y-4">
                <div>
                  <h3 className="font-display text-base font-bold text-[#141E19] flex items-center gap-2">
                    <ShieldCheck className="h-4.5 w-4.5 text-[#134E3A]" aria-hidden="true" />
                    {pc.orgWardenTitle}
                  </h3>
                  <p className="mt-0.5 text-xs text-[#47554E]">{pc.orgWardenSubtitle}</p>
                </div>

                {authorizedWardenOrgs.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-[#DDE3DA] bg-white px-3.5 py-2.5 text-xs text-[#5C6B63]">
                    {pc.orgWardenOnlyApprovedHint}
                  </p>
                ) : (
                  <form onSubmit={handleOrgWardenSubmit} className="space-y-3">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                      <div>
                        <label className="block text-[11px] font-semibold text-[#47554E]">
                          {pc.orgWardenSelectOrg}
                        </label>
                        <select
                          value={owOrgKey || `${authorizedWardenOrgs[0].type}::${authorizedWardenOrgs[0].id}`}
                          onChange={(e) => setOwOrgKey(e.target.value)}
                          className="mt-1 min-h-[40px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-xs font-semibold text-[#141E19]"
                        >
                          {authorizedWardenOrgs.map((o) => (
                            <option key={`${o.type}::${o.id}`} value={`${o.type}::${o.id}`}>
                              {o.name}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-[#47554E]">
                          {pc.orgWardenFullName} *
                        </label>
                        <input
                          type="text"
                          required
                          maxLength={80}
                          value={owFullName}
                          onChange={(e) => setOwFullName(e.target.value)}
                          placeholder="Marko Marković"
                          className="mt-1 min-h-[40px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-xs text-[#141E19]"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-[#47554E]">
                          {pc.orgWardenBadge}
                        </label>
                        <input
                          type="text"
                          maxLength={40}
                          value={owBadge}
                          onChange={(e) => setOwBadge(e.target.value)}
                          placeholder="RS-RC-204"
                          className="mt-1 min-h-[40px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-xs text-[#141E19]"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-[#47554E]">
                          {pc.orgWardenRiver} *
                        </label>
                        <input
                          type="text"
                          required
                          maxLength={80}
                          value={owRiver}
                          onChange={(e) => setOwRiver(e.target.value)}
                          className="mt-1 min-h-[40px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-xs text-[#141E19]"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-[11px] font-semibold text-[#47554E]">
                          {pc.orgWardenSector} *
                        </label>
                        <input
                          type="text"
                          required
                          maxLength={100}
                          value={owSector}
                          onChange={(e) => setOwSector(e.target.value)}
                          placeholder="Sektor 1–3, obala i rukavci"
                          className="mt-1 min-h-[40px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-xs text-[#141E19]"
                        />
                      </div>
                    </div>

                    {owMsg && (
                      <p className="rounded-xl border border-[#86EFAC] bg-[#DCFCE7] px-3 py-2 text-xs font-semibold text-[#166534]">
                        {owMsg}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={owSaving}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#134E3A] px-4 text-xs font-bold text-white hover:bg-[#0F3F2F] disabled:opacity-50"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      {owSaving ? '...' : pc.orgWardenSubmit}
                    </button>
                  </form>
                )}

                {orgRegisteredWardens.length > 0 && (
                  <div className="divide-y divide-[#DDE3DA] rounded-xl border border-[#DDE3DA] bg-white">
                    {orgRegisteredWardens.map((w) => (
                      <div
                        key={w.id}
                        className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 text-xs"
                      >
                        <div>
                          <p className="font-bold text-[#141E19]">
                            {w.fullName}{' '}
                            {w.badgeNumber && (
                              <span className="font-mono text-[11px] text-[#5C6B63]">
                                · {w.badgeNumber}
                              </span>
                            )}
                          </p>
                          <p className="text-[11px] text-[#5C6B63]">
                            {w.river} · {w.sector} · {pc.orgWardenRegisteredBy}{' '}
                            <strong className="text-[#134E3A]">{w.registeredByOrgName || w.serviceOrAssocName}</strong>
                          </p>
                        </div>
                        {onDeleteOrgWarden && (
                          <button
                            type="button"
                            onClick={() => onDeleteOrgWarden(w.id)}
                            className="inline-flex min-h-[32px] items-center gap-1 rounded-lg border border-[#FCA5A5] bg-[#FEF2F2] px-2.5 text-[11px] font-semibold text-[#991B1B] hover:bg-[#FEE2E2]"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            {pc.orgWardenDeleteBtn}
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            <WardenRegistrationCard
              activeRiver={activeRiver}
              activeCountryCode={activeCountryCode}
              currentUserId={currentUserId}
              isSignedIn={isSignedIn}
              isAdmin={isAdmin || isPresentationMode}
              onSignIn={onSignIn}
              wardenProfile={wardenProfile}
              wardenDirectory={wardenDirectory}
              associations={associations}
              memberships={memberships}
              onRegisterWardenProfile={async (profile) => {
                await onRegisterWardenProfile({
                  ...profile,
                  registrationCode: regAccessCode.trim().toUpperCase() || undefined,
                });
                setRegAccessCode('');
                setIsNewRegOpen(false);
                setRegCenterDismissed(true);
              }}
              onUpdateWardenDelegates={onUpdateWardenDelegates}
              onOpenWardensFieldTab={onOpenWardens}
            />
          </div>
        ) : onCreateNationalFederation ? (
          <div className="space-y-4">
            <NationalFederationForm
              defaultCountryCode={activeCountryCode}
              isSignedIn={isSignedIn}
              isAdmin={isAdmin || isPresentationMode}
              onSignIn={onSignIn}
              myFederations={myFederations}
              onSubmit={async (payload) => {
                await onCreateNationalFederation({
                  ...payload,
                  registrationCode: regAccessCode.trim().toUpperCase() || undefined,
                });
                setRegAccessCode('');
                setIsNewRegOpen(false);
                setRegCenterDismissed(true);
              }}
            />
            {currentUserId &&
              myFederations
                .filter((f) => f.approvalStatus === 'approved')
                .map((fed) => (
                  <div key={fed.id} className="space-y-3">
                    <OrgChatPanel
                      orgKind="federation"
                      orgId={fed.id}
                      orgName={fed.acronym ? `${fed.name} (${fed.acronym})` : fed.name}
                      currentUserId={currentUserId}
                      currentUserName={currentUserName}
                      canModerate={Boolean(
                        isAdmin ||
                          fed.ownerId === currentUserId ||
                          fed.delegateUids?.includes(currentUserId)
                      )}
                      authorRole={
                        isAdmin
                          ? 'admin'
                          : fed.ownerId === currentUserId
                            ? 'owner'
                            : 'delegate'
                      }
                      defaultOpen={true}
                      isPresentationMode={isPresentationMode}
                      hasPremiumAccess={hasPremiumAccess}
                      onRequirePremium={onRequirePremium}
                    />
                  </div>
                ))}
          </div>
        ) : null}
      </section>
      )}

      {/* European National Federations & Local Associations Directory */}
      <section className="rounded-2xl border border-[#DDE3DA] bg-white p-5 space-y-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex items-start gap-2.5">
            <Globe2 className="mt-0.5 h-5 w-5 shrink-0 text-[#134E3A]" aria-hidden="true" />
            <div>
              <h2 className="font-display text-lg font-bold text-[#141E19]">
                {fedCopy.title} ({filteredFederations.length})
              </h2>
              <p className="text-xs text-[#5C6B63]">{fedCopy.subtitle}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex flex-wrap rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] p-1 gap-0.5">
              {(['all', 'national', 'local', 'commercial', 'sponsor', 'youtuber'] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setDirLevelFilter(lvl)}
                  className={`min-h-[34px] rounded-lg px-2.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                    dirLevelFilter === lvl
                      ? lvl === 'commercial'
                        ? 'bg-[#B45309] text-white'
                        : lvl === 'sponsor'
                          ? 'bg-[#7C3AED] text-white'
                          : lvl === 'youtuber'
                            ? 'bg-[#DC2626] text-white'
                            : 'bg-[#134E3A] text-white'
                      : 'text-[#47554E] hover:text-[#141E19]'
                  }`}
                >
                  {lvl === 'all'
                    ? fedCopy.allLevels
                    : lvl === 'national'
                      ? fedCopy.nationalLevel
                      : lvl === 'local'
                        ? fedCopy.localLevel
                        : lvl === 'commercial'
                          ? lang === 'sr'
                            ? 'Komercijalni reviri'
                            : 'Commercial'
                          : lvl === 'sponsor'
                            ? lang === 'sr'
                              ? 'Sponzori'
                              : 'Sponsors'
                            : 'YouTuberi'}
                </button>
              ))}
            </div>

            <select
              aria-label={fedCopy.allCountries}
              value={dirCountryFilter}
              onChange={(e) => {
                setDirCountryFilter(e.target.value);
                setDirRegionFilter('ALL');
              }}
              className="min-h-[38px] rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs font-semibold text-[#141E19]"
            >
              <option value="ALL">{fedCopy.allCountries}</option>
              {federationCountries.map((code) => (
                <option key={code} value={code}>
                  {code} · {getLocalizedCountryName(code, lang) || code}
                </option>
              ))}
            </select>

            <RegionFilterBar
              countryCode={dirCountryFilter !== 'ALL' ? dirCountryFilter : activeCountryCode}
              enabledCountryCodes={enabledCountries.map((c) => c.code)}
              regionFilter={dirRegionFilter}
              onChangeRegionFilter={setDirRegionFilter}
              myRegion={myRegion}
              onChangeMyRegion={onChangeMyRegion}
              isSr={lang === 'sr'}
            />
          </div>
        </div>

        <div className="relative">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#5C6B63]"
            aria-hidden="true"
          />
          <input
            type="text"
            value={dirSearch}
            onChange={(e) => setDirSearch(e.target.value)}
            placeholder={fedCopy.searchPh}
            className="min-h-[40px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] pl-9 pr-3 text-xs text-[#141E19] focus:border-[#134E3A] focus:outline-none"
          />
        </div>

        {filteredFederations.length === 0 ? (
          <p className="rounded-xl border border-dashed border-[#DDE3DA] bg-[#F7F8F5] p-5 text-center text-xs text-[#5C6B63]">
            {combinedDirectoryEntries.length === 0 && !dirSearch.trim()
              ? lang === 'sr'
                ? 'Registar se puni isključivo verifikovanim registracijama — registruj prvi nacionalni savez, udruženje ili komercijalni revir iznad.'
                : 'This live directory lists only verified registrations — submit a national federation, local club, or commercial organizer above.'
              : fedCopy.noResults}
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {filteredFederations.map((entry) => (
              <article
                key={entry.id}
                className="flex flex-col justify-between rounded-xl border border-[#DDE3DA] bg-[#F7F8F5]/65 p-4 space-y-2.5"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-bold ${
                        entry.level === 'commercial'
                          ? 'bg-[#FEF3C7] text-[#92400E]'
                          : entry.level === 'sponsor'
                            ? 'bg-[#F5F3FF] text-[#5B21B6]'
                            : entry.level === 'youtuber'
                              ? 'bg-[#FEF2F2] text-[#DC2626]'
                              : 'bg-[#EEF2EC] text-[#134E3A]'
                      }`}
                    >
                      {entry.level === 'youtuber' ? (
                        <Youtube className="h-3 w-3" aria-hidden="true" />
                      ) : entry.level === 'sponsor' ? (
                        <Store className="h-3 w-3" aria-hidden="true" />
                      ) : (
                        <Building2 className="h-3 w-3" aria-hidden="true" />
                      )}
                      {entry.level === 'national'
                        ? fedCopy.nationalLevel
                        : entry.level === 'commercial'
                          ? lang === 'sr'
                            ? 'Organizator komercijalnog revira'
                            : 'Commercial Organizer'
                          : entry.level === 'sponsor'
                            ? lang === 'sr'
                              ? 'Sponzor / Pokrovitelj'
                              : 'Sponsor / Patron'
                            : entry.level === 'youtuber'
                              ? 'YouTuber'
                              : fedCopy.localLevel}
                    </span>
                    <span className="font-mono text-[11px] font-semibold text-[#5C6B63]">
                      {entry.countryCode} · {entry.city}
                    </span>
                  </div>

                  <h3 className="font-display text-sm font-bold text-[#141E19]">{entry.name}</h3>

                  <div>
                    <p className="text-[11px] font-semibold text-[#5C6B63]">{fedCopy.zonesLabel}</p>
                    <div className="mt-1 flex flex-wrap gap-1">
                      {entry.managedZones.map((zone) => (
                        <span
                          key={zone}
                          className="inline-flex items-center gap-1 rounded-md border border-[#DDE3DA] bg-white px-2 py-0.5 text-[11px] font-medium text-[#36443D]"
                        >
                          <MapPin className="h-2.5 w-2.5 text-[#134E3A]" aria-hidden="true" />
                          {zone}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 border-t border-[#DDE3DA]/70 pt-2.5 text-xs">
                  {entry.phone && (
                    <a
                      href={`tel:${entry.phone.replace(/\s+/g, '')}`}
                      className="inline-flex items-center gap-1 font-mono font-semibold text-[#134E3A] hover:underline"
                    >
                      <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                      {entry.phone}
                    </a>
                  )}
                  {entry.email && (
                    <a
                      href={`mailto:${entry.email}`}
                      className="inline-flex items-center gap-1 font-medium text-[#141E19] hover:text-[#134E3A] hover:underline"
                    >
                      <Mail className="h-3.5 w-3.5 text-[#134E3A]" aria-hidden="true" />
                      {entry.email}
                    </a>
                  )}
                  {entry.website &&
                    (() => {
                      const trimmed = entry.website.trim();
                      const safeUrl = /^https?:\/\//i.test(trimmed)
                        ? trimmed
                        : /^[a-z0-9][a-z0-9.-]+\.[a-z]{2,}/i.test(trimmed)
                          ? `https://${trimmed}`
                          : null;
                      if (!safeUrl) return null;
                      return (
                        <a
                          href={safeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="ml-auto inline-flex items-center gap-1 font-semibold text-[#134E3A] hover:underline"
                        >
                          <span>{fedCopy.websiteBtn}</span>
                          <ExternalLink className="h-3 w-3" aria-hidden="true" />
                        </a>
                      );
                    })()}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
