import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  Building2,
  Camera,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Crosshair,
  Crown,
  ExternalLink,
  Film,
  Flag,
  Gift,
  Globe,
  HeartHandshake,
  Instagram,
  KeyRound,
  Loader2,
  Mail,
  MapPin,
  Megaphone,
  MessageCircle,
  MessageSquareOff,
  Navigation,
  Pencil,
  Phone,
  Play,
  Plus,
  Search,
  Send,
  ShieldCheck,
  Store,
  Tag,
  Trash2,
  UserCheck,
  X,
} from 'lucide-react';
import { useEnabledCountries } from '../context/EnabledCountriesContext';
import { EUROPEAN_COUNTRIES, getLocalizedCountryName } from '../data/europeanCountries';
import {
  getRegionsForCountry,
  inferRegionFromCity,
  matchesRegionFilter,
  resolveItemRegion,
} from '../data/europeanRegions';
import { SUPER_ADMIN_EMAIL } from '../firebase';
import { RegionFilterBar } from './RegionFilterBar';
import { useI18n } from '../i18n/I18nContext';
import {
  ApprovalStatus,
  CodeContactRequestKind,
  LangRecord,
  LanguageCode,
  RiverStation,
  ShopAdReportReason,
  ShopMessage,
  SponsorBanner,
  SponsorCategory,
  SponsorTier,
  TackleShop,
} from '../types/fishing';
import { compressImageFile } from '../utils/imageUtils';
import { buildShopNavigationUrl } from '../utils/geoAndSonar';
import { normalizeVideoInput, normalizeWebsiteUrl, parseVideoSource } from '../utils/mediaUtils';
import { AdminCodeRequestBanner } from './AdminCodeRequestBanner';
import {
  isShopVipCurrentlyActive,
  MAX_VIP_SHOPS_PER_COUNTRY,
  ShopOffersBanner,
} from './ShopOffersBanner';
import { SponsorBannerSlot } from './SponsorBannerSlot';

const SHOP_RULES_ACK_KEY = 'eurofishhub_shop_rules_ack_v1';

const PROHIBITED_GEAR_PATTERNS: RegExp[] = [
  /\b(elektro[\s-]?ribolov|elektro[\s-]?šok|elektro[\s-]?sok|agregat\s+za\s+rib|struj[ao]m\s+za\s+rib)\b/i,
  /\b(dinamit|eksploziv|petard[ae]\s+za\s+rib|otrov\s+za\s+rib)\b/i,
  /\b(mrež[ae]\s+za\s+krivolov|mrez[ae]\s+za\s+krivolov|stajać[ae]\s+mrež|stajac[ae]\s+mrez|bubanj\s+mrež|vrš[ae]\s+za\s+rib)\b/i,
  /\b(parangal|samolov|ostve|harpun\s+za\s+slatkovod|trokrak[ae]\s+za\s+grabulj|grabuljanj[ea])\b/i,
  /\b(electrofishing|electric\s+fishing\s+shocker|gill\s*net|trammel\s*net|dynamite\s+fishing)\b/i,
];

function containsProhibitedGear(text: string): boolean {
  return PROHIBITED_GEAR_PATTERNS.some((rx) => rx.test(text));
}

function normalizePhoneForMessaging(phone: string): string {
  const digits = phone.replace(/[^\d+]/g, '');
  if (!digits) return '';
  if (digits.startsWith('+')) return digits.slice(1);
  if (digits.startsWith('00')) return digits.slice(2);
  if (digits.startsWith('0')) return `381${digits.slice(1)}`;
  return digits;
}

const SPONSOR_TIER_ORDER: SponsorTier[] = ['generalni', 'partner', 'prijatelj'];

const SPONSOR_CATEGORY_ORDER: SponsorCategory[] = [
  'radnje_sopovi',
  'prihrana_mamci',
  'domaci_majstori',
  'servisi_opreme',
  'nautika_kamp',
  'komercijalni_reviri',
  'udruzenja_klubovi',
  'pratece_delatnosti',
];

function getSponsorTierLabel(tier: SponsorTier, lang: LanguageCode): string {
  const sr: Record<SponsorTier, string> = {
    generalni: 'Generalni pokrovitelj',
    partner: 'Sponzor sajta (Partner)',
    prijatelj: 'Podržavalac EuroFishHub-a',
  };
  const en: Record<SponsorTier, string> = {
    generalni: 'General Patron',
    partner: 'Site Sponsor (Partner)',
    prijatelj: 'EuroFishHub Supporter',
  };
  const de: Record<SponsorTier, string> = {
    generalni: 'Hauptsponsor',
    partner: 'Website-Sponsor (Partner)',
    prijatelj: 'EuroFishHub-Unterstützer',
  };
  const hu: Record<SponsorTier, string> = {
    generalni: 'Főtámogató',
    partner: 'Oldal szponzora (Partner)',
    prijatelj: 'EuroFishHub támogató',
  };
  const sk: Record<SponsorTier, string> = {
    generalni: 'Generálny sponzor',
    partner: 'Sponzor stránky (Partner)',
    prijatelj: 'Podporovateľ EuroFishHub-u',
  };
  if (lang === 'sr') return sr[tier];
  if (lang === 'de') return de[tier];
  if (lang === 'hu') return hu[tier];
  if (lang === 'sk') return sk[tier];
  return en[tier];
}

function getSponsorCategoryLabel(cat: SponsorCategory, lang: LanguageCode): string {
  const sr: Record<SponsorCategory, string> = {
    radnje_sopovi: 'Ribolovačke radnje i online šopovi',
    prihrana_mamci: 'Proizvođači prihrane, boila i mamaca',
    domaci_majstori: 'Domaći majstori i ručni rad (varalice, olova, 3D)',
    servisi_opreme: 'Servisi opreme, čamaca i motora',
    nautika_kamp: 'Nautika, čamci i kamp oprema',
    komercijalni_reviri: 'Komercijalni reviri, jezera i smeštaj na vodi',
    udruzenja_klubovi: 'Ribolovačka udruženja i klubovi',
    pratece_delatnosti: 'Prateće delatnosti (čarde, restorani, auto-servis/šlep)',
  };
  const en: Record<SponsorCategory, string> = {
    radnje_sopovi: 'Tackle Shops & Online Stores',
    prihrana_mamci: 'Groundbait, Boilies & Bait Makers',
    domaci_majstori: 'Local Craft & Handmade (Lures, Leads, 3D)',
    servisi_opreme: 'Gear, Boat & Motor Services',
    nautika_kamp: 'Nautics, Boats & Camp Equipment',
    komercijalni_reviri: 'Commercial Waters, Lakes & Waterfront Stays',
    udruzenja_klubovi: 'Fishing Associations & Clubs',
    pratece_delatnosti: 'Related Services (Taverns, Auto Service / Tow)',
  };
  const de: Record<SponsorCategory, string> = {
    radnje_sopovi: 'Angelgeschäfte & Online-Shops',
    prihrana_mamci: 'Futter-, Boilie- & Köderhersteller',
    domaci_majstori: 'Handwerk & Eigenbau (Köder, Blei, 3D)',
    servisi_opreme: 'Ausrüstungs-, Boots- & Motorenservice',
    nautika_kamp: 'Nautik, Boote & Campingausrüstung',
    komercijalni_reviri: 'Angelteiche, Seen & Unterkünfte am Wasser',
    udruzenja_klubovi: 'Angelvereine & Clubs',
    pratece_delatnosti: 'Begleitservices (Restaurants, Kfz / Abschleppdienst)',
  };
  const hu: Record<SponsorCategory, string> = {
    radnje_sopovi: 'Horgászboltok és webáruházak',
    prihrana_mamci: 'Etetőanyag-, bojli- és csaligyártók',
    domaci_majstori: 'Hazai mesterek és kézműves (csalik, ólmok, 3D)',
    servisi_opreme: 'Felszerelés-, csónak- és motorszervizek',
    nautika_kamp: 'Hajózás, csónakok és kempingfelszerelés',
    komercijalni_reviri: 'Horgásztavak, vízparti szállások',
    udruzenja_klubovi: 'Horgászegyesületek és klubok',
    pratece_delatnosti: 'Kapcsolódó szolgáltatások (csárdák, autószerviz)',
  };
  const sk: Record<SponsorCategory, string> = {
    radnje_sopovi: 'Rybárske predajne a e-shopy',
    prihrana_mamci: 'Výrobcovia krmív, boilies a nástrah',
    domaci_majstori: 'Domáci majstri a ručná výroba (nástrahy, olová, 3D)',
    servisi_opreme: 'Servis výbavy, člnov a motorov',
    nautika_kamp: 'Nautika, člny a kempingová výbava',
    komercijalni_reviri: 'Komerčné revíry, jazerá a ubytovanie pri vode',
    udruzenja_klubovi: 'Rybárske združenia a kluby',
    pratece_delatnosti: 'Sprievodné služby (reštaurácie pri vode, autoservis)',
  };
  if (lang === 'sr') return sr[cat];
  if (lang === 'de') return de[cat];
  if (lang === 'hu') return hu[cat];
  if (lang === 'sk') return sk[cat];
  return en[cat];
}

interface ShopsViewProps {
  activeStation: RiverStation;
  allShops: TackleShop[];
  customShops: TackleShop[];
  nearestShopResult: { shop: TackleShop; distanceKm: number } | null;
  nearestShopsResult?: Array<{ shop: TackleShop; distanceKm: number }> | null;
  muteShopOffers: boolean;
  onToggleMuteOffers: () => void;
  onFindNearestShop: () => void;
  onShowShopOnMap: (shop: TackleShop) => void;
  onDismissNearestShop: () => void;
  onSaveShop: (shop: Omit<TackleShop, 'id' | 'ownerId' | 'isPublic'>) => Promise<void>;
  onUpdateShopOffer: (
    shopId: string,
    dailyOffer: string,
    isPromoted: boolean,
    extras?: {
      photoDataUrl?: string | null;
      videoUrl?: string | null;
      websiteUrl?: string | null;
      instagramUrl?: string | null;
      sponsorTier?: SponsorTier;
      sponsorCategory?: SponsorCategory;
      shortDescription?: string | null;
      memberBenefit?: string | null;
      allowMessages?: boolean;
      taxId?: string;
      contactEmail?: string | null;
      address?: string | null;
      phone?: string | null;
      hasViber?: boolean;
      hasWhatsApp?: boolean;
      river?: string;
      showOnMap?: boolean;
      lat?: number;
      lng?: number;
    }
  ) => Promise<void>;
  onToggleShopAllowMessages?: (shop: TackleShop) => Promise<void>;
  onRequestShopVipBanner?: (shop: TackleShop) => Promise<void>;
  onTrackVipClick?: (shopId: string) => void;
  onModerateShopAd?: (shopId: string, status: ApprovalStatus, durationDays?: number) => Promise<void>;
  onDeleteShop: (id: string) => void;
  onReportShop?: (
    shop: TackleShop,
    payload: { reason: ShopAdReportReason; details?: string }
  ) => Promise<void>;
  onViewSponsorAds?: (shop: TackleShop) => void;
  currentUserId?: string;
  isSignedIn?: boolean;
  onSignIn?: () => void;
  messagesByShop?: Record<string, ShopMessage[]>;
  onSubscribeMessages?: (shop: TackleShop) => () => void;
  onSendMessage?: (
    shop: TackleShop,
    payload: { message: string; senderContact?: string; participantId?: string }
  ) => Promise<void>;
  sponsorBanners?: SponsorBanner[];
  isAdmin?: boolean;
  onOpenAdmin?: () => void;
  activeCountryCode?: string;
  myRegion?: string;
  onChangeMyRegion?: (region: string) => void;
  onRedeemSponsorCode?: (code: string, shopId: string) => Promise<string>;
  onSubmitCodeContactRequest?: (payload: {
    requestKind: CodeContactRequestKind;
    requesterName: string;
    requesterEmail: string;
    requesterPhone?: string;
    organizationName?: string;
    message?: string;
  }) => Promise<void>;
  viewMode?: 'billboard' | 'manage';
}

interface ShopsCopy {
  postShopBtn: string;
  closeFormBtn: string;
  allCountries: string;
  myLocationBtn: string;
  locatingBtn: string;
  myShopsBtn: string;
  searchPlaceholder: string;
  commercialBadge: string;
  featuredBadge: string;
  taxIdLabel: string;
  taxIdPlaceholder: string;
  taxIdPrefix: string;
  emailLabel: string;
  emailPlaceholder: string;
  countryLabel: string;
  cityLabel: string;
  cityPlaceholder: string;
  addressLabel: string;
  addressPlaceholder: string;
  phoneLabel: string;
  phonePlaceholder: string;
  riverOptionalLabel: string;
  riverOptionalPlaceholder: string;
  locationCapturedHint: string;
  viberAvailable: string;
  whatsappAvailable: string;
  submittedApproved: string;
  submittedPending: string;
  submittedHint: string;
  contactAdmin: string;
  okBtn: string;
  errSave: string;
  errUpdate: string;
  errTaxIdRequired: string;
  errAddressRequired: string;
  errPhoneRequired: string;
  errProhibitedGear: string;
  errMustAcceptLegal: string;
  awaitingApprovalHint: string;
  photoLabel: string;
  addPhotoBtn: string;
  changePhotoBtn: string;
  removePhotoBtn: string;
  processingPhoto: string;
  errImgSize: string;
  videoLabel: string;
  videoLinkPlaceholder: string;
  removeVideoBtn: string;
  playVideoBtn: string;
  hideVideoBtn: string;
  openVideoBtn: string;
  websiteLabel: string;
  websitePlaceholder: string;
  visitWebsiteBtn: string;
  errWebsiteInvalid: string;
  allowMessagesCheck: string;
  writeSellerBtn: string;
  messagesDisabledBadge: string;
  disableMessagesBtn: string;
  enableMessagesBtn: string;
  messagesModalTitle: string;
  messagesEmpty: string;
  sellerInboxHint: string;
  replyToBuyerLabel: string;
  contactOptPlaceholder: string;
  messagePlaceholder: string;
  sendMsgBtn: string;
  sendingMsgBtn: string;
  signInToMessage: string;
  errMsgEmpty: string;
  errMsgSend: string;
  adminApproveBtn: string;
  adminRejectBtn: string;
  adminDeleteBtn: string;
  adminApprovedTag: string;
  zoomImageTitle: string;
  closeLabel: string;
  callBtn: string;
  mapBtn: string;
  editBtn: string;
  rulesBarTitle: string;
  rulesBarSubtitle: string;
  rulesReadBtn: string;
  rulesCheckboxAck: string;
  rulesConfirmedTag: string;
  rulesItems: string[];
  legalBoxTitle: string;
  legalCheckRules: string;
  legalCheckDecl: string;
  cardDisclaimer: string;
  reportBtn: string;
  reportModalTitle: string;
  reportReasonLabel: string;
  reportReasons: Record<ShopAdReportReason, string>;
  reportDetailsPlaceholder: string;
  reportSubmitBtn: string;
  reportSubmittingBtn: string;
  reportSuccessMsg: string;
  reportSignInPrompt: string;
  reportEmailFallback: string;
  locDenied: string;
  locUnsupported: string;
  locDetectedPrefix: string;
  noResultsHint: string;
  resetFiltersBtn: string;
  deleteConfirmHint: string;
  formTitle: string;
  dailyOfferLabel: string;
  pendingBadge: string;
  rejectedBadge: string;
}

const SR_COPY: ShopsCopy = {
  postShopBtn: 'Postani pokrovitelj / sponzor / simpatizer',
  closeFormBtn: 'Zatvori formu',
  allCountries: 'Sve države',
  myLocationBtn: 'Moja lokacija',
  locatingBtn: 'Lociram...',
  myShopsBtn: 'Moji sponzori',
  searchPlaceholder: 'Pretraži pokrovitelja, sponzora, simpatizera, grad, kategoriju...',
  commercialBadge: 'Sponzor sajta',
  featuredBadge: 'Istaknuti sponzor',
  taxIdLabel: 'PIB / Matični broj / EU VAT ID (opciono)',
  taxIdPlaceholder: 'opciono — npr. PIB 108234567 ili ostavi prazno',
  taxIdPrefix: 'PIB/MB',
  emailLabel: 'Kontakt email (opciono)',
  emailPlaceholder: 'kontakt@primer.rs',
  countryLabel: 'Država *',
  cityLabel: 'Grad / mesto *',
  cityPlaceholder: 'npr. Novi Sad',
  addressLabel: 'Ulica i broj (opciono — prazno za online radnje/simpatizere)',
  addressPlaceholder: 'opciono — npr. Bulevar oslobođenja 42',
  phoneLabel: 'Kontakt telefon *',
  phonePlaceholder: '+381 64 123 4567',
  riverOptionalLabel: 'Reka / oblast (opciono)',
  riverOptionalPlaceholder: 'npr. Dunav, Tisa ili prazno',
  locationCapturedHint: 'Lokacija za mapu je automatski zabeležena.',
  viberAvailable: 'Viber',
  whatsappAvailable: 'WhatsApp',
  submittedApproved: 'Profil pokrovitelja / sponzora / simpatizera je objavljen i odobren:',
  submittedPending: 'Prijava pokrovitelja / sponzora / simpatizera je poslata i čeka odobrenje:',
  submittedHint: 'Administrator ili moderator države proverava podatke i odobrava objavu pre javnog prikaza.',
  contactAdmin: 'Kontaktiraj admina',
  okBtn: 'U redu',
  errSave: 'Greška pri slanju prijave. Proveri da li si prijavljen.',
  errUpdate: 'Greška pri izmeni profila sponzora.',
  errTaxIdRequired: 'Ako unosiš PIB / VAT broj, mora imati najmanje 4 znaka (ili ostavi prazno).',
  errAddressRequired: 'Adresa je opciona (ako je uneseš, unesi ispravan naziv ulice).',
  errPhoneRequired: 'Unesi kontakt telefon.',
  errProhibitedGear:
    'Unos sadrži zabranjenu opremu za krivolov (mreže, struja, parangal, eksploziv i sl.) i ne može biti objavljen.',
  errMustAcceptLegal:
    'Moraš potvrditi da si pročitao pravila za pokrovitelje, sponzore i simpatizere i zakonsku izjavu.',
  awaitingApprovalHint:
    'Svaka prijava pokrovitelja, sponzora ili simpatizera prolazi proveru pre javnog prikaza.',
  photoLabel: 'Naslovna slika / logo (opciono, automatski se kompresuje)',
  addPhotoBtn: 'Dodaj sliku',
  changePhotoBtn: 'Promeni sliku',
  removePhotoBtn: 'Ukloni sliku',
  processingPhoto: 'Kompresujem sliku...',
  errImgSize: 'Slika je prevelika i nakon kompresije. Izaberi manju sliku.',
  videoLabel: 'YouTube / Vimeo / video link (opciono)',
  videoLinkPlaceholder: 'https://www.youtube.com/watch?v=...',
  removeVideoBtn: 'Ukloni video',
  playVideoBtn: 'Video',
  hideVideoBtn: 'Sakrij video',
  openVideoBtn: 'Otvori video',
  websiteLabel: 'Web sajt / online prodavnica (opciono)',
  websitePlaceholder: 'https://vas-sajt.rs',
  visitWebsiteBtn: 'Sajt',
  errWebsiteInvalid: 'Unesi ispravnu adresu sajta (npr. https://mojasajt.rs).',
  allowMessagesCheck: 'Dozvoli korisnicima direktne poruke kroz aplikaciju',
  writeSellerBtn: 'Poruka',
  messagesDisabledBadge: 'Poruke isključene',
  disableMessagesBtn: 'Poruke: ON',
  enableMessagesBtn: 'Poruke: OFF',
  messagesModalTitle: 'Poruke pokrovitelju / sponzoru',
  messagesEmpty: 'Još nema poruka. Postavi pitanje u vezi ponude, podrške ili opreme.',
  sellerInboxHint: 'Odgovori korisnicima koji su poslali upit za tvoj profil sponzora.',
  replyToBuyerLabel: 'Odgovori korisniku',
  contactOptPlaceholder: 'Tvoj telefon ili email (opciono)',
  messagePlaceholder: 'Napiši poruku...',
  sendMsgBtn: 'Pošalji',
  sendingMsgBtn: 'Šaljem...',
  signInToMessage: 'Prijavi se da pošalješ poruku',
  errMsgEmpty: 'Unesi tekst poruke pre slanja.',
  errMsgSend: 'Slanje poruke nije uspelo. Proveri prijavu.',
  adminApproveBtn: 'Odobri',
  adminRejectBtn: 'Odbij',
  adminDeleteBtn: 'Obriši',
  adminApprovedTag: 'Odobreno',
  zoomImageTitle: 'Uvećaj sliku',
  closeLabel: 'Zatvori',
  callBtn: 'Pozovi',
  mapBtn: 'Mapa',
  editBtn: 'Izmeni',
  rulesBarTitle: 'Pravila za pokrovitelje, sponzore i simpatizere i zakonska zaštita',
  rulesBarSubtitle: 'Zakon o oglašavanju, ZET, EU DSA — podaci pokrovitelja, sponzora i simpatizera',
  rulesReadBtn: 'Pročitaj pravila',
  rulesCheckboxAck: 'Pročitao/la sam i prihvatam Pravila za pokrovitelje, sponzore i simpatizere',
  rulesConfirmedTag: 'Pravila prihvaćena',
  rulesItems: [
    '1. Identitet pokrovitelja, sponzora ili simpatizera: Svaki unos mora sadržati tačan naziv, grad i kontakt telefon. PIB / VAT i fizička adresa su opcioni (npr. za online prodavnice, majstore i simpatizere).',
    '2. Označavanje podrške: Svi unosi u ovoj sekciji jasno su označeni kao „Generalni pokrovitelj“, „Sponzor sajta“ ili „Prijatelj / simpatizer sajta“.',
    '3. Zabrana nelegalne opreme i obmane: Strogo je zabranjeno promovisanje sredstava za krivolov (mreže, struja, parangali, ostve i sl.) i obmanjujućih ponuda.',
    '4. Odgovornost za ponudu i pogodnosti: Za tačnost ponude, popusta, garancija, reklamacija i eventualno izdavanje računa odgovara isključivo pokrovitelj, sponzor ili simpatizer.',
    '5. Uloga platforme i uklanjanje (DSA): EuroFishHub je isključivo informaciona platforma. Nepravilni unosi mogu biti prijavljeni i bez najave suspendovani ili uklonjeni od strane administratora ili moderatora.',
  ],
  legalBoxTitle: 'Obavezna pravna potvrda pokrovitelja / sponzora / simpatizera',
  legalCheckRules: 'Pročitao/la sam i prihvatam Pravila za pokrovitelje, sponzore i simpatizere.',
  legalCheckDecl:
    'Potvrđujem da su uneti podaci tačni, da ne nudim zabranjenu opremu i da kao pokrovitelj, sponzor ili simpatizer snosim punu odgovornost za objavljenu ponudu.',
  cardDisclaimer:
    'EuroFishHub ne učestvuje u prodaji, izdavanju računa niti reklamacijama. Za ponudu i pogodnosti odgovara isključivo pokrovitelj, sponzor ili simpatizer.',
  reportBtn: 'Prijavi profil',
  reportModalTitle: 'Prijavi pokrovitelja / sponzora / simpatizera',
  reportReasonLabel: 'Razlog prijave',
  reportReasons: {
    lazna_firma: 'Lažni profil / netačni podaci',
    obmanjujuca_ponuda: 'Obmanjujuća ponuda ili cena',
    zabranjena_oprema: 'Zabranjena oprema za krivolov',
    drugo: 'Drugo kršenje zakona / pravila',
  },
  reportDetailsPlaceholder: 'Kratko opiši problem (opciono, do 500 znakova)...',
  reportSubmitBtn: 'Pošalji prijavu adminu',
  reportSubmittingBtn: 'Šaljem...',
  reportSuccessMsg: 'Prijava je prosleđena u Admin / Moderator panel. Hvala na doprinosu bezbednosti!',
  reportSignInPrompt: 'Prijavi se na nalog da bi poslao prijavu direktno u Admin panel.',
  reportEmailFallback: 'Pošalji prijavu emailom adminu',
  locDenied: 'Pristup lokaciji nije odobren. Izaberi državu i grad ručno.',
  locUnsupported: 'Pregledač ne podržava automatsko lociranje.',
  locDetectedPrefix: 'Lokacija prepoznata:',
  noResultsHint: 'Nema pokrovitelja, sponzora ili simpatizera za izabrane filtere.',
  resetFiltersBtn: 'Poništi filtere',
  deleteConfirmHint: 'Sigurno obrisati?',
  formTitle: 'Prijavi pokrovitelja, sponzora ili simpatizera sajta',
  dailyOfferLabel: 'Aktuelna ponuda / pogodnost sponzora (opciono)',
  pendingBadge: 'Čeka odobrenje',
  rejectedBadge: 'Odbijeno',
};

const EN_COPY: ShopsCopy = {
  postShopBtn: 'Become a patron / sponsor / supporter',
  closeFormBtn: 'Close form',
  allCountries: 'All countries',
  myLocationBtn: 'My location',
  locatingBtn: 'Locating...',
  myShopsBtn: 'My sponsors',
  searchPlaceholder: 'Search patron, sponsor, supporter, city, category...',
  commercialBadge: 'Site sponsor',
  featuredBadge: 'Featured sponsor',
  taxIdLabel: 'Tax ID / VAT / Reg. No. (optional)',
  taxIdPlaceholder: 'optional — e.g. VAT DE123456789 or leave blank',
  taxIdPrefix: 'Tax ID',
  emailLabel: 'Contact email (optional)',
  emailPlaceholder: 'contact@example.com',
  countryLabel: 'Country *',
  cityLabel: 'City *',
  cityPlaceholder: 'e.g. Vienna',
  addressLabel: 'Street address (optional — leave blank for online shops)',
  addressPlaceholder: 'optional — e.g. Main Street 42',
  phoneLabel: 'Contact phone *',
  phonePlaceholder: '+43 660 123 4567',
  riverOptionalLabel: 'River / area (optional)',
  riverOptionalPlaceholder: 'e.g. Danube (optional)',
  locationCapturedHint: 'Map coordinates saved automatically.',
  viberAvailable: 'Viber',
  whatsappAvailable: 'WhatsApp',
  submittedApproved: 'Patron / sponsor / supporter profile published & approved:',
  submittedPending: 'Patron / sponsor / supporter profile sent for approval:',
  submittedHint: 'Administrator or country moderator reviews details before public listing.',
  contactAdmin: 'Contact Admin',
  okBtn: 'OK',
  errSave: 'Error saving sponsor profile. Make sure you are signed in.',
  errUpdate: 'Error updating sponsor profile.',
  errTaxIdRequired: 'If entered, Tax ID / VAT must be at least 4 characters (or leave blank).',
  errAddressRequired: 'Street address is optional.',
  errPhoneRequired: 'Please enter a contact phone number.',
  errProhibitedGear:
    'This entry contains prohibited poaching equipment (nets, electrofishing, explosives, etc.) and cannot be published.',
  errMustAcceptLegal:
    'You must accept the patron, sponsor & supporter rules and confirm the declaration.',
  awaitingApprovalHint: 'Every patron, sponsor or supporter profile is reviewed before public display.',
  photoLabel: 'Cover photo / logo (optional, auto-compressed)',
  addPhotoBtn: 'Add photo',
  changePhotoBtn: 'Change photo',
  removePhotoBtn: 'Remove photo',
  processingPhoto: 'Compressing photo...',
  errImgSize: 'Image is still too large after compression. Choose a smaller photo.',
  videoLabel: 'YouTube / Vimeo / video link (optional)',
  videoLinkPlaceholder: 'https://www.youtube.com/watch?v=...',
  removeVideoBtn: 'Remove video',
  playVideoBtn: 'Video',
  hideVideoBtn: 'Hide video',
  openVideoBtn: 'Open video',
  websiteLabel: 'Website / online shop (optional)',
  websitePlaceholder: 'https://your-website.com',
  visitWebsiteBtn: 'Website',
  errWebsiteInvalid: 'Please enter a valid website URL (e.g. https://example.com).',
  allowMessagesCheck: 'Allow users to send direct in-app messages',
  writeSellerBtn: 'Message',
  messagesDisabledBadge: 'Messages off',
  disableMessagesBtn: 'Messages: ON',
  enableMessagesBtn: 'Messages: OFF',
  messagesModalTitle: 'Message Patron / Sponsor',
  messagesEmpty: 'No messages yet. Ask about their offer, support or gear.',
  sellerInboxHint: 'Reply to users inquiring about your sponsor profile.',
  replyToBuyerLabel: 'Reply to user',
  contactOptPlaceholder: 'Your phone or email (optional)',
  messagePlaceholder: 'Write a message...',
  sendMsgBtn: 'Send',
  sendingMsgBtn: 'Sending...',
  signInToMessage: 'Sign in to send a message',
  errMsgEmpty: 'Please enter a message before sending.',
  errMsgSend: 'Failed to send message. Ensure your account is signed in.',
  adminApproveBtn: 'Approve',
  adminRejectBtn: 'Reject',
  adminDeleteBtn: 'Delete',
  adminApprovedTag: 'Approved',
  zoomImageTitle: 'Zoom image',
  closeLabel: 'Close',
  callBtn: 'Call',
  mapBtn: 'Map',
  editBtn: 'Edit',
  rulesBarTitle: 'Patron, Sponsor & Supporter Rules & Legal Protection',
  rulesBarSubtitle: 'Advertising transparency & EU DSA — patron, sponsor and supporter terms',
  rulesReadBtn: 'Read rules',
  rulesCheckboxAck: 'I have read and accept the Patron, Sponsor & Supporter Rules',
  rulesConfirmedTag: 'Rules accepted',
  rulesItems: [
    '1. Identity: Every entry must include an accurate name, city, and contact phone. Tax/VAT ID and physical street address are optional (e.g. for online shops, craftsmen, and supporters).',
    '2. Labeling: All entries in this section are clearly labeled as "General Patron", "Site Sponsor", or "Friend / Supporter".',
    '3. Prohibited Gear & Misleading Claims: Promoting illegal poaching equipment or deceptive offers is strictly prohibited.',
    '4. Responsibility: The patron, sponsor, or supporter is solely responsible for their offers, discounts, warranties, and any invoicing.',
    '5. Platform Role & Notice-and-Action (DSA): EuroFishHub acts solely as an informational platform. Reported violations may be suspended or removed without prior notice.',
  ],
  legalBoxTitle: 'Mandatory Patron / Sponsor / Supporter Confirmation',
  legalCheckRules: 'I have read and accept the Patron, Sponsor & Supporter Rules.',
  legalCheckDecl:
    'I confirm the submitted details are accurate, no prohibited gear is listed, and I bear full responsibility as a patron, sponsor, or supporter.',
  cardDisclaimer:
    'EuroFishHub does not participate in sales, invoicing, or warranty claims. The patron, sponsor, or supporter is solely responsible for this listing.',
  reportBtn: 'Report profile',
  reportModalTitle: 'Report Patron / Sponsor / Supporter',
  reportReasonLabel: 'Reason for report',
  reportReasons: {
    lazna_firma: 'Fake profile / inaccurate details',
    obmanjujuca_ponuda: 'Misleading offer or price',
    zabranjena_oprema: 'Prohibited poaching gear',
    drugo: 'Other legal / policy violation',
  },
  reportDetailsPlaceholder: 'Briefly describe the issue (optional, max 500 chars)...',
  reportSubmitBtn: 'Send report to Admin',
  reportSubmittingBtn: 'Sending...',
  reportSuccessMsg: 'Report sent to the Admin / Moderator panel. Thank you for helping keep the platform safe!',
  reportSignInPrompt: 'Sign in to submit a report directly to the Admin panel.',
  reportEmailFallback: 'Email report to Admin',
  locDenied: 'Location permission denied. Select country and city manually.',
  locUnsupported: 'Geolocation is not supported in this browser.',
  locDetectedPrefix: 'Location detected:',
  noResultsHint: 'No patrons, sponsors or supporters match the selected filters.',
  resetFiltersBtn: 'Reset filters',
  deleteConfirmHint: 'Confirm delete?',
  formTitle: 'Register site patron, sponsor or supporter',
  dailyOfferLabel: 'Current sponsor offer / benefit (optional)',
  pendingBadge: 'Pending approval',
  rejectedBadge: 'Rejected',
};

const SHOPS_COPY: LangRecord<ShopsCopy> = {
  sr: SR_COPY,
  en: EN_COPY,
  de: {
    ...EN_COPY,
    postShopBtn: 'Förderer / Sponsor / Unterstützer werden',
    closeFormBtn: 'Formular schließen',
    allCountries: 'Alle Länder',
    myLocationBtn: 'Mein Standort',
    locatingBtn: 'Suche...',
    myShopsBtn: 'Meine Sponsoren',
    searchPlaceholder: 'Förderer, Sponsor, Stadt, Kategorie suchen...',
    commercialBadge: 'Website-Sponsor',
    featuredBadge: 'Hervorgehoben',
    taxIdLabel: 'USt-IdNr. / Steuernummer (optional)',
    taxIdPrefix: 'USt-IdNr.',
    countryLabel: 'Land *',
    cityLabel: 'Stadt *',
    addressLabel: 'Straße & Hausnummer (optional)',
    phoneLabel: 'Kontakttelefon *',
    riverOptionalLabel: 'Fluss / Region (optional)',
    visitWebsiteBtn: 'Website',
    writeSellerBtn: 'Nachricht',
    callBtn: 'Anrufen',
    mapBtn: 'Karte',
    editBtn: 'Bearbeiten',
    reportBtn: 'Profil melden',
    rulesBarTitle: 'Regeln für Förderer, Sponsoren & Unterstützer',
    legalBoxTitle: 'Pflichtbestätigung (Förderer / Sponsor / Unterstützer)',
    adminApproveBtn: 'Freigeben',
    adminRejectBtn: 'Ablehnen',
    adminDeleteBtn: 'Löschen',
    closeLabel: 'Schließen',
  },
  sk: {
    ...EN_COPY,
    postShopBtn: 'Stať sa patrónom / sponzorom / podporovateľom',
    closeFormBtn: 'Zavrieť formulár',
    allCountries: 'Všetky krajiny',
    myLocationBtn: 'Moja poloha',
    locatingBtn: 'Zisťujem...',
    myShopsBtn: 'Moji sponzori',
    searchPlaceholder: 'Hľadať patróna, sponzora, mesto, kategóriu...',
    commercialBadge: 'Sponzor webu',
    featuredBadge: 'Zvýraznené',
    taxIdLabel: 'IČO / DIČ / IČ DPH (voliteľné)',
    taxIdPrefix: 'IČO/DIČ',
    countryLabel: 'Krajina *',
    cityLabel: 'Mesto *',
    addressLabel: 'Adresa (voliteľné)',
    phoneLabel: 'Kontaktný telefón *',
    riverOptionalLabel: 'Rieka / oblasť (voliteľné)',
    visitWebsiteBtn: 'Web',
    writeSellerBtn: 'Správa',
    callBtn: 'Zavolať',
    mapBtn: 'Mapa',
    editBtn: 'Upraviť',
    reportBtn: 'Nahlásiť profil',
    rulesBarTitle: 'Pravidlá pre patrónov, sponzorov a podporovateľov',
    legalBoxTitle: 'Povinné potvrdenie (patrón / sponzor / podporovateľ)',
    adminApproveBtn: 'Schváliť',
    adminRejectBtn: 'Zamietnuť',
    adminDeleteBtn: 'Odstrániť',
    closeLabel: 'Zavrieť',
  },
  hu: {
    ...EN_COPY,
    postShopBtn: 'Legyél főtámogató / szponzor / pártoló',
    closeFormBtn: 'Űrlap bezárása',
    allCountries: 'Minden ország',
    myLocationBtn: 'Saját helyzet',
    locatingBtn: 'Helymeghatározás...',
    myShopsBtn: 'Saját szponzoraim',
    searchPlaceholder: 'Támogató, szponzor, város, kategória keresése...',
    commercialBadge: 'Oldal szponzora',
    featuredBadge: 'Kiemelt',
    taxIdLabel: 'Adószám / EU VAT (opcionális)',
    taxIdPrefix: 'Adószám',
    countryLabel: 'Ország *',
    cityLabel: 'Város *',
    addressLabel: 'Cím (opcionális)',
    phoneLabel: 'Kapcsolattartó telefon *',
    riverOptionalLabel: 'Folyó / térség (opcionális)',
    visitWebsiteBtn: 'Weboldal',
    writeSellerBtn: 'Üzenet',
    callBtn: 'Hívás',
    mapBtn: 'Térkép',
    editBtn: 'Szerkesztés',
    reportBtn: 'Profil jelentése',
    rulesBarTitle: 'Szabályzat főtámogatók, szponzorok és pártolók számára',
    legalBoxTitle: 'Kötelező nyilatkozat (támogató / szponzor / pártoló)',
    adminApproveBtn: 'Jóváhagyás',
    adminRejectBtn: 'Elutasítás',
    adminDeleteBtn: 'Törlés',
    closeLabel: 'Bezárás',
  },
  fr: {
    ...EN_COPY,
    postShopBtn: 'Devenir mécène / sponsor / sympathisant',
    closeFormBtn: 'Fermer le formulaire',
    allCountries: 'Tous les pays',
    myLocationBtn: 'Ma position',
    locatingBtn: 'Localisation...',
    myShopsBtn: 'Mes sponsors',
    searchPlaceholder: 'Mécène, sponsor, ville, catégorie...',
    commercialBadge: 'Sponsor du site',
    featuredBadge: 'À la une',
    taxIdLabel: 'N° SIRET / TVA (optionnel)',
    taxIdPrefix: 'SIRET/TVA',
    countryLabel: 'Pays *',
    cityLabel: 'Ville *',
    addressLabel: 'Adresse (optionnel)',
    phoneLabel: 'Téléphone de contact *',
    riverOptionalLabel: 'Rivière / secteur (optionnel)',
    visitWebsiteBtn: 'Site web',
    writeSellerBtn: 'Message',
    callBtn: 'Appeler',
    mapBtn: 'Carte',
    editBtn: 'Modifier',
    reportBtn: 'Signaler',
    rulesBarTitle: 'Règles pour mécènes, sponsors et sympathisants',
    legalBoxTitle: 'Déclaration obligatoire',
    adminApproveBtn: 'Approuver',
    adminRejectBtn: 'Refuser',
    adminDeleteBtn: 'Supprimer',
    closeLabel: 'Fermer',
  },
  es: {
    ...EN_COPY,
    postShopBtn: 'Ser mecenas / patrocinador / simpatizante',
    closeFormBtn: 'Cerrar formulario',
    allCountries: 'Todos los países',
    myLocationBtn: 'Mi ubicación',
    locatingBtn: 'Localizando...',
    myShopsBtn: 'Mis patrocinadores',
    searchPlaceholder: 'Mecenas, patrocinador, ciudad, categoría...',
    commercialBadge: 'Patrocinador del sitio',
    featuredBadge: 'Destacado',
    taxIdLabel: 'CIF / NIF / IVA (opcional)',
    taxIdPrefix: 'CIF/IVA',
    countryLabel: 'País *',
    cityLabel: 'Ciudad *',
    addressLabel: 'Dirección (opcional)',
    phoneLabel: 'Teléfono de contacto *',
    riverOptionalLabel: 'Río / zona (opcional)',
    visitWebsiteBtn: 'Web',
    writeSellerBtn: 'Mensaje',
    callBtn: 'Llamar',
    mapBtn: 'Mapa',
    editBtn: 'Editar',
    reportBtn: 'Denunciar perfil',
    rulesBarTitle: 'Reglas para mecenas, patrocinadores y simpatizantes',
    legalBoxTitle: 'Declaración obligatoria',
    adminApproveBtn: 'Aprobar',
    adminRejectBtn: 'Rechazar',
    adminDeleteBtn: 'Eliminar',
    closeLabel: 'Cerrar',
  },
  it: {
    ...EN_COPY,
    postShopBtn: 'Diventa sostenitore / sponsor / simpatizzante',
    closeFormBtn: 'Chiudi modulo',
    allCountries: 'Tutti i paesi',
    myLocationBtn: 'La mia posizione',
    locatingBtn: 'Ricerca...',
    myShopsBtn: 'I miei sponsor',
    searchPlaceholder: 'Sostenitore, sponsor, città, categoria...',
    commercialBadge: 'Sponsor del sito',
    featuredBadge: 'In evidenza',
    taxIdLabel: 'Partita IVA / Codice Fiscale (opzionale)',
    taxIdPrefix: 'P.IVA',
    countryLabel: 'Paese *',
    cityLabel: 'Città *',
    addressLabel: 'Indirizzo (opzionale)',
    phoneLabel: 'Telefono di contatto *',
    riverOptionalLabel: 'Fiume / zona (opzionale)',
    visitWebsiteBtn: 'Sito web',
    writeSellerBtn: 'Messaggio',
    callBtn: 'Chiama',
    mapBtn: 'Mappa',
    editBtn: 'Modifica',
    reportBtn: 'Segnala profilo',
    rulesBarTitle: 'Regole per sostenitori, sponsor e simpatizzanti',
    legalBoxTitle: 'Conferma obbligatoria',
    adminApproveBtn: 'Approva',
    adminRejectBtn: 'Rifiuta',
    adminDeleteBtn: 'Elimina',
    closeLabel: 'Chiudi',
  },
  other: EN_COPY,
};

export const ShopsView: React.FC<ShopsViewProps> = ({
  activeStation,
  allShops,
  customShops,
  nearestShopResult,
  nearestShopsResult,
  muteShopOffers,
  onToggleMuteOffers,
  onFindNearestShop,
  onShowShopOnMap,
  onDismissNearestShop,
  onSaveShop,
  onUpdateShopOffer,
  onToggleShopAllowMessages,
  onRequestShopVipBanner,
  onTrackVipClick,
  onModerateShopAd,
  onDeleteShop,
  onReportShop,
  onViewSponsorAds,
  currentUserId,
  isSignedIn = false,
  onSignIn,
  messagesByShop = {},
  onSubscribeMessages,
  onSendMessage,
  sponsorBanners = [],
  isAdmin = false,
  onOpenAdmin,
  activeCountryCode,
  onRedeemSponsorCode,
  onSubmitCodeContactRequest,
  myRegion = '',
  onChangeMyRegion,
  viewMode = 'billboard',
}) => {
  const { c, locale, lang } = useI18n();
  const { enabledCountries, isMultiCountry, defaultCountryCode } = useEnabledCountries();
  const ui = SHOPS_COPY[lang] || SHOPS_COPY.en;
  const isManageMode = viewMode === 'manage';

  const defaultCountry = activeCountryCode || defaultCountryCode;

  // Top filter & layout controls
  const [showCreateForm, setShowCreateForm] = useState(isManageMode);
  const [searchQuery, setSearchQuery] = useState('');
  const [countryFilter, setCountryFilter] = useState<string>('ALL');
  const [regionFilter, setRegionFilter] = useState<string>('ALL');
  const [tierFilter, setTierFilter] = useState<'ALL' | SponsorTier>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<'ALL' | SponsorCategory>('ALL');
  const [onlyMyShops, setOnlyMyShops] = useState(false);
  const [filterLocBusy, setFilterLocBusy] = useState(false);
  const [filterLocNote, setFilterLocNote] = useState<string | null>(null);

  // Collapsible Legal Rules & Compliance state
  const [rulesExpanded, setRulesExpanded] = useState(false);
  const [rulesModalOpen, setRulesModalOpen] = useState(false);
  const [rulesAccepted, setRulesAccepted] = useState<boolean>(() => {
    try {
      return localStorage.getItem(SHOP_RULES_ACK_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [legalDeclAccepted, setLegalDeclAccepted] = useState(false);

  const toggleRulesAccepted = (checked: boolean) => {
    setRulesAccepted(checked);
    try {
      if (checked) localStorage.setItem(SHOP_RULES_ACK_KEY, '1');
      else localStorage.removeItem(SHOP_RULES_ACK_KEY);
    } catch {
      // ignore storage errors
    }
  };

  // Create form state
  const [shopName, setShopName] = useState('');
  const [shopSponsorTier, setShopSponsorTier] = useState<SponsorTier>('partner');
  const [shopSponsorCategory, setShopSponsorCategory] = useState<SponsorCategory>('radnje_sopovi');
  const [shopShortDescription, setShopShortDescription] = useState('');
  const [shopMemberBenefit, setShopMemberBenefit] = useState('');
  const [shopInstagramUrl, setShopInstagramUrl] = useState('');
  const [shopTaxId, setShopTaxId] = useState('');
  const [shopContactEmail, setShopContactEmail] = useState('');
  const [shopCountryCode, setShopCountryCode] = useState(defaultCountry);
  const [shopRegion, setShopRegion] = useState('');
  const [shopCity, setShopCity] = useState('');
  const [shopAddress, setShopAddress] = useState('');
  const [shopPhone, setShopPhone] = useState('');
  const [shopHasViber, setShopHasViber] = useState(false);
  const [shopHasWhatsApp, setShopHasWhatsApp] = useState(false);
  const [shopRiver, setShopRiver] = useState('');
  const [shopWebsiteUrl, setShopWebsiteUrl] = useState('');
  const [shopDailyOffer, setShopDailyOffer] = useState('');
  const [shopPhotoDataUrl, setShopPhotoDataUrl] = useState<string | undefined>(undefined);
  const [shopVideoUrl, setShopVideoUrl] = useState<string>('');
  const [shopAllowMessages, setShopAllowMessages] = useState(true);
  const [shopPromoted, setShopPromoted] = useState(true);
  const [shopShowOnMap, setShopShowOnMap] = useState(true);
  const [formCoordsPinned, setFormCoordsPinned] = useState(false);
  const [shopVipRequested, setShopVipRequested] = useState(false);
  const [requestingVipId, setRequestingVipId] = useState<string | null>(null);
  const [lat, setLat] = useState<number>(activeStation.lat);
  const [lng, setLng] = useState<number>(activeStation.lng);
  const [formLocBusy, setFormLocBusy] = useState(false);
  const [formLocStatus, setFormLocStatus] = useState<string | null>(null);
  const [photoBusy, setPhotoBusy] = useState(false);
  const [savingShop, setSavingShop] = useState(false);

  // Edit inline state
  const [editingShopId, setEditingShopId] = useState<string | null>(null);
  const [editOfferText, setEditOfferText] = useState('');
  const [editSponsorTier, setEditSponsorTier] = useState<SponsorTier>('partner');
  const [editSponsorCategory, setEditSponsorCategory] = useState<SponsorCategory>('radnje_sopovi');
  const [editShortDescription, setEditShortDescription] = useState('');
  const [editMemberBenefit, setEditMemberBenefit] = useState('');
  const [editInstagramUrl, setEditInstagramUrl] = useState('');
  const [editTaxId, setEditTaxId] = useState('');
  const [editContactEmail, setEditContactEmail] = useState('');
  const [editAddress, setEditAddress] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editHasViber, setEditHasViber] = useState(false);
  const [editHasWhatsApp, setEditHasWhatsApp] = useState(false);
  const [editRiver, setEditRiver] = useState('');
  const [editWebsiteUrl, setEditWebsiteUrl] = useState('');
  const [editPhotoDataUrl, setEditPhotoDataUrl] = useState<string | undefined>(undefined);
  const [editVideoUrl, setEditVideoUrl] = useState('');
  const [editAllowMessages, setEditAllowMessages] = useState(true);
  const [editPromoted, setEditPromoted] = useState(true);
  const [editShowOnMap, setEditShowOnMap] = useState(true);
  const [editPhotoBusy, setEditPhotoBusy] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const [submittedAdNotice, setSubmittedAdNotice] = useState<string | null>(null);
  const [shopFormError, setShopFormError] = useState<string | null>(null);
  const [moderatingShopId, setModeratingShopId] = useState<string | null>(null);
  const [expandedVideoIds, setExpandedVideoIds] = useState<Record<string, boolean>>({});
  const [lightboxPhoto, setLightboxPhoto] = useState<{ src: string; title: string } | null>(null);

  // Report modal state
  const [reportModalShop, setReportModalShop] = useState<TackleShop | null>(null);
  const [reportReason, setReportReason] = useState<ShopAdReportReason>('obmanjujuca_ponuda');
  const [reportDetails, setReportDetails] = useState('');
  const [reportBusy, setReportBusy] = useState(false);
  const [reportError, setReportError] = useState<string | null>(null);
  const [reportSuccess, setReportSuccess] = useState<string | null>(null);

  // Messaging modal state
  const [msgModalShop, setMsgModalShop] = useState<TackleShop | null>(null);
  const [msgText, setMsgText] = useState('');
  const [msgContact, setMsgContact] = useState('');
  const [selectedParticipantId, setSelectedParticipantId] = useState('');
  const [msgSending, setMsgSending] = useState(false);
  const [msgError, setMsgError] = useState<string | null>(null);

  useEffect(() => {
    if (!msgModalShop || !onSubscribeMessages) return;
    const unsub = onSubscribeMessages(msgModalShop);
    return () => {
      unsub?.();
    };
  }, [msgModalShop, onSubscribeMessages]);

  const activeThreadMessages = useMemo(() => {
    if (!msgModalShop) return [];
    const raw = messagesByShop[msgModalShop.id] || [];
    return [...raw].sort((a, b) => (a.createdAtIso || '').localeCompare(b.createdAtIso || ''));
  }, [msgModalShop, messagesByShop]);

  const participantOptions = useMemo(() => {
    if (!msgModalShop) return [];
    const map = new Map<string, string>();
    for (const msg of activeThreadMessages) {
      if (msg.participantId && msg.participantId !== msgModalShop.ownerId) {
        map.set(
          msg.participantId,
          msg.senderId === msg.participantId ? msg.senderName : msg.participantId
        );
      }
    }
    return Array.from(map.entries()).map(([id, name]) => ({ id, name }));
  }, [msgModalShop, activeThreadMessages]);

  useEffect(() => {
    if (
      participantOptions.length > 0 &&
      !participantOptions.some((p) => p.id === selectedParticipantId)
    ) {
      setSelectedParticipantId(participantOptions[participantOptions.length - 1].id);
    }
  }, [participantOptions, selectedParticipantId]);

  const visibleShops = useMemo(() => {
    return allShops.filter((s) => {
      if (s.isBuiltin) return true;
      if (s.adApprovalStatus === 'approved') return true;
      if (isAdmin) return true;
      if (!currentUserId && s.ownerId === 'local') return true;
      if (currentUserId && s.ownerId === currentUserId) return true;
      return false;
    });
  }, [allShops, isAdmin, currentUserId]);

  const myOwnShops = useMemo(() => {
    return allShops.filter(
      (s) => !s.isBuiltin && Boolean(currentUserId) && s.ownerId === currentUserId
    );
  }, [allShops, currentUserId]);

  const [sponsorCodeInput, setSponsorCodeInput] = useState('');
  const [sponsorTargetShopId, setSponsorTargetShopId] = useState('');
  const [sponsorCodeBusy, setSponsorCodeBusy] = useState(false);
  const [sponsorCodeError, setSponsorCodeError] = useState<string | null>(null);
  const [sponsorCodeSuccess, setSponsorCodeSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (myOwnShops.length > 0 && !myOwnShops.some((s) => s.id === sponsorTargetShopId)) {
      setSponsorTargetShopId(myOwnShops[0].id);
    }
  }, [myOwnShops, sponsorTargetShopId]);

  const myShopsCount = useMemo(() => {
    return visibleShops.filter(
      (s) => !s.isBuiltin && ((currentUserId && s.ownerId === currentUserId) || (!currentUserId && s.ownerId === 'local'))
    ).length;
  }, [visibleShops, currentUserId]);

  const approvedPublicShops = useMemo(
    () => allShops.filter((s) => s.isBuiltin || s.adApprovalStatus === 'approved'),
    [allShops]
  );

  const filteredShops = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const nowMs = Date.now();
    const tierWeight = (t?: SponsorTier) => (t === 'generalni' ? 0 : t === 'prijatelj' ? 2 : 1);
    return visibleShops
      .filter((s) => {
        if (isManageMode) {
          if (s.isBuiltin) return false;
          if (!isAdmin) {
            const isMine =
              (currentUserId && s.ownerId === currentUserId) || (!currentUserId && s.ownerId === 'local');
            if (!isMine) return false;
          }
        } else {
          // Public billboard shows only approved active sponsors so everyone sees the exact public view
          if (!s.isBuiltin && s.adApprovalStatus !== 'approved') return false;
        }
        if (onlyMyShops) {
          const isMine =
            !s.isBuiltin &&
            ((currentUserId && s.ownerId === currentUserId) || (!currentUserId && s.ownerId === 'local'));
          if (!isMine) return false;
        }
        if (tierFilter !== 'ALL') {
          const sTier: SponsorTier = s.sponsorTier || 'partner';
          if (sTier !== tierFilter) return false;
        }
        if (categoryFilter !== 'ALL') {
          const sCat: SponsorCategory = s.sponsorCategory || 'radnje_sopovi';
          if (sCat !== categoryFilter) return false;
        }
        if (isMultiCountry && countryFilter !== 'ALL') {
          const shopCode = (s.countryCode || 'RS').toUpperCase();
          if (shopCode !== countryFilter.toUpperCase()) return false;
        }
        if (!matchesRegionFilter(s, regionFilter)) return false;
        if (!q) return true;
        const catText = getSponsorCategoryLabel(s.sponsorCategory || 'radnje_sopovi', lang).toLowerCase();
        const resolvedReg = resolveItemRegion(s).toLowerCase();
        return (
          s.name.toLowerCase().includes(q) ||
          catText.includes(q) ||
          (s.shortDescription && s.shortDescription.toLowerCase().includes(q)) ||
          (s.memberBenefit && s.memberBenefit.toLowerCase().includes(q)) ||
          (s.taxId && s.taxId.toLowerCase().includes(q)) ||
          (s.river && s.river.toLowerCase().includes(q)) ||
          s.city.toLowerCase().includes(q) ||
          resolvedReg.includes(q) ||
          (s.address && s.address.toLowerCase().includes(q)) ||
          (s.dailyOffer && s.dailyOffer.toLowerCase().includes(q)) ||
          (s.websiteUrl && s.websiteUrl.toLowerCase().includes(q))
        );
      })
      .sort((a, b) => {
        const aVip = isShopVipCurrentlyActive(a, nowMs) ? 0 : 1;
        const bVip = isShopVipCurrentlyActive(b, nowMs) ? 0 : 1;
        if (aVip !== bVip) return aVip - bVip;
        const tw = tierWeight(a.sponsorTier) - tierWeight(b.sponsorTier);
        if (tw !== 0) return tw;
        const aProm = a.isPromoted ? 0 : 1;
        const bProm = b.isPromoted ? 0 : 1;
        return aProm - bProm;
      });
  }, [visibleShops, searchQuery, countryFilter, regionFilter, tierFilter, categoryFilter, isMultiCountry, onlyMyShops, isManageMode, isAdmin, currentUserId, lang]);

  // Reverse geocoding helper for "Moja lokacija"
  const detectMyLocation = (mode: 'form' | 'filter') => {
    if (!navigator.geolocation) {
      if (mode === 'form') setFormLocStatus(ui.locUnsupported);
      else setFilterLocNote(ui.locUnsupported);
      return;
    }
    if (mode === 'form') {
      setFormLocBusy(true);
      setFormLocStatus(null);
    } else {
      setFilterLocBusy(true);
      setFilterLocNote(null);
    }
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const nextLat = Number(pos.coords.latitude.toFixed(5));
        const nextLng = Number(pos.coords.longitude.toFixed(5));
        if (mode === 'form') {
          setLat(nextLat);
          setLng(nextLng);
          setFormCoordsPinned(true);
        }
        try {
          const resp = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${nextLat}&lon=${nextLng}&accept-language=${lang === 'sr' ? 'sr,en' : lang}`
          );
          if (resp.ok) {
            const geo = await resp.json();
            const addr = geo?.address || {};
            const isoCode = String(addr.country_code || '').toUpperCase();
            const matchedCountry = EUROPEAN_COUNTRIES.find((co) => co.code === isoCode);
            const detectedCity =
              addr.city || addr.town || addr.village || addr.municipality || addr.county || '';
            const detectedRoad = [addr.road, addr.house_number].filter(Boolean).join(' ');

            if (mode === 'form') {
              if (matchedCountry) setShopCountryCode(matchedCountry.code);
              if (detectedCity) setShopCity(String(detectedCity).slice(0, 80));
              if (detectedRoad && !shopAddress.trim()) {
                setShopAddress(detectedRoad.slice(0, 140));
              }
              setFormLocStatus(
                `${ui.locDetectedPrefix} ${detectedCity || (matchedCountry ? getLocalizedCountryName(matchedCountry.code, lang) : '')} · ${ui.locationCapturedHint}`
              );
            } else {
              if (matchedCountry) setCountryFilter(matchedCountry.code);
              if (detectedCity) setSearchQuery(String(detectedCity));
              setFilterLocNote(
                `${ui.locDetectedPrefix} ${[detectedCity, matchedCountry ? getLocalizedCountryName(matchedCountry.code, lang) : ''].filter(Boolean).join(', ')}`
              );
            }
          } else if (mode === 'form') {
            setFormLocStatus(ui.locationCapturedHint);
          }
        } catch {
          if (mode === 'form') setFormLocStatus(ui.locationCapturedHint);
        } finally {
          if (mode === 'form') setFormLocBusy(false);
          else setFilterLocBusy(false);
        }
      },
      () => {
        if (mode === 'form') {
          setFormLocStatus(ui.locDenied);
          setFormLocBusy(false);
        } else {
          setFilterLocNote(ui.locDenied);
          setFilterLocBusy(false);
        }
      },
      { enableHighAccuracy: true, timeout: 9000 }
    );
  };

  const handlePhotoSelect = async (
    e: React.ChangeEvent<HTMLInputElement>,
    target: 'create' | 'edit'
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setShopFormError(null);
    if (target === 'create') setPhotoBusy(true);
    else setEditPhotoBusy(true);
    try {
      const compressed = await compressImageFile(file, 960, 0.72, 115000);
      if (!compressed || compressed.length > 445000) {
        setShopFormError(ui.errImgSize);
        return;
      }
      if (target === 'create') setShopPhotoDataUrl(compressed);
      else setEditPhotoDataUrl(compressed);
    } catch {
      setShopFormError(ui.errImgSize);
    } finally {
      if (target === 'create') setPhotoBusy(false);
      else setEditPhotoBusy(false);
    }
  };

  const geocodeAddressCoords = async (
    address: string,
    city: string,
    countryCode?: string
  ): Promise<{ lat: number; lng: number } | null> => {
    const countryNameEn = countryCode ? getLocalizedCountryName(countryCode, 'en') : '';
    const queries = [
      [address.trim(), city.trim(), countryNameEn].filter(Boolean).join(', '),
      [city.trim(), countryNameEn].filter(Boolean).join(', '),
    ].filter((q, i, arr) => q.length >= 2 && arr.indexOf(q) === i);

    for (const q of queries) {
      try {
        const resp = await fetch(
          `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&q=${encodeURIComponent(q)}`
        );
        if (!resp.ok) continue;
        const rows = (await resp.json()) as Array<{ lat?: string; lon?: string }>;
        if (Array.isArray(rows) && rows.length > 0) {
          const parsedLat = Number(rows[0].lat);
          const parsedLng = Number(rows[0].lon);
          if (Number.isFinite(parsedLat) && Number.isFinite(parsedLng)) {
            return {
              lat: Number(parsedLat.toFixed(5)),
              lng: Number(parsedLng.toFixed(5)),
            };
          }
        }
      } catch {
        // Ignore network/geocode errors and fall back cleanly
      }
    }
    return null;
  };

  const handleSubmitShop = async (e: React.FormEvent) => {
    e.preventDefault();
    setShopFormError(null);

    if (!shopName.trim() || !shopCity.trim()) return;
    if (shopTaxId.trim() && shopTaxId.trim().length < 4) {
      setShopFormError(ui.errTaxIdRequired);
      return;
    }
    if (shopPhone.trim().length < 4) {
      setShopFormError(ui.errPhoneRequired);
      return;
    }
    if (!rulesAccepted || !legalDeclAccepted) {
      setShopFormError(ui.errMustAcceptLegal);
      return;
    }
    if (containsProhibitedGear(`${shopName} ${shopDailyOffer}`)) {
      setShopFormError(ui.errProhibitedGear);
      return;
    }

    let safeWebsite: string | undefined;
    if (shopWebsiteUrl.trim()) {
      safeWebsite = normalizeWebsiteUrl(shopWebsiteUrl);
      if (!safeWebsite) {
        setShopFormError(ui.errWebsiteInvalid);
        return;
      }
    }

    const safeVideo = shopVideoUrl.trim() ? normalizeVideoInput(shopVideoUrl) : undefined;
    const countryObj = EUROPEAN_COUNTRIES.find((co) => co.code === shopCountryCode);

    setSavingShop(true);
    try {
      let resolvedLat = lat;
      let resolvedLng = lng;
      if (shopShowOnMap && !formCoordsPinned) {
        const geocoded = await geocodeAddressCoords(shopAddress, shopCity, shopCountryCode);
        if (geocoded) {
          resolvedLat = geocoded.lat;
          resolvedLng = geocoded.lng;
        }
      }

      const submittedName = shopName.trim().slice(0, 100);
      const safeInstagram = shopInstagramUrl.trim() ? normalizeWebsiteUrl(shopInstagramUrl) : undefined;
      await onSaveShop({
        name: submittedName,
        sponsorTier: shopSponsorTier,
        sponsorCategory: shopSponsorCategory,
        shortDescription: shopShortDescription.trim().slice(0, 240) || undefined,
        memberBenefit: shopMemberBenefit.trim().slice(0, 140) || undefined,
        instagramUrl: safeInstagram,
        taxId: shopTaxId.trim() ? shopTaxId.trim().slice(0, 40) : undefined,
        contactEmail: shopContactEmail.trim().slice(0, 120) || undefined,
        river: shopRiver.trim().slice(0, 80),
        city: shopCity.trim().slice(0, 80),
        region:
          (shopRegion.trim() || inferRegionFromCity(shopCity.trim(), shopCountryCode) || '').slice(0, 80) ||
          undefined,
        countryCode: shopCountryCode,
        countryName: countryObj ? getLocalizedCountryName(countryObj.code, 'en') : shopCountryCode,
        address: shopAddress.trim() ? shopAddress.trim().slice(0, 140) : undefined,
        phone: shopPhone.trim().slice(0, 40),
        hasViber: shopHasViber,
        hasWhatsApp: shopHasWhatsApp,
        lat: resolvedLat,
        lng: resolvedLng,
        showOnMap: shopShowOnMap,
        dailyOffer: shopDailyOffer.trim().slice(0, 280) || undefined,
        offerUpdatedAt: shopDailyOffer.trim() ? new Date().toISOString() : undefined,
        photoDataUrl: shopPhotoDataUrl,
        videoUrl: safeVideo,
        websiteUrl: safeWebsite,
        allowMessages: shopAllowMessages,
        isPromoted: shopPromoted,
        vipBannerRequested: shopVipRequested,
        rulesAccepted: true,
        legalDeclarationAccepted: true,
      });
      setSubmittedAdNotice(submittedName);
      setShopName('');
      setShopSponsorTier('partner');
      setShopSponsorCategory('radnje_sopovi');
      setShopShortDescription('');
      setShopMemberBenefit('');
      setShopInstagramUrl('');
      setShopTaxId('');
      setShopContactEmail('');
      setShopRegion('');
      setShopCity('');
      setShopAddress('');
      setShopPhone('');
      setShopHasViber(false);
      setShopHasWhatsApp(false);
      setShopRiver('');
      setShopWebsiteUrl('');
      setShopDailyOffer('');
      setShopPhotoDataUrl(undefined);
      setShopVideoUrl('');
      setShopAllowMessages(true);
      setShopShowOnMap(true);
      setFormCoordsPinned(false);
      setShopVipRequested(false);
      setLegalDeclAccepted(false);
      setFormLocStatus(null);
      setShowCreateForm(false);
    } catch (err) {
      setShopFormError(err instanceof Error ? err.message : ui.errSave);
    } finally {
      setSavingShop(false);
    }
  };

  const openInlineEdit = (shop: TackleShop) => {
    setEditingShopId(shop.id);
    setEditOfferText(shop.dailyOffer || '');
    setEditSponsorTier(shop.sponsorTier || 'partner');
    setEditSponsorCategory(shop.sponsorCategory || 'radnje_sopovi');
    setEditShortDescription(shop.shortDescription || '');
    setEditMemberBenefit(shop.memberBenefit || '');
    setEditInstagramUrl(shop.instagramUrl || '');
    setEditTaxId(shop.taxId || '');
    setEditContactEmail(shop.contactEmail || '');
    setEditAddress(shop.address || '');
    setEditPhone(shop.phone || '');
    setEditHasViber(Boolean(shop.hasViber));
    setEditHasWhatsApp(Boolean(shop.hasWhatsApp));
    setEditRiver(shop.river || '');
    setEditWebsiteUrl(shop.websiteUrl || '');
    setEditPhotoDataUrl(shop.photoDataUrl);
    setEditVideoUrl(shop.videoUrl && !shop.videoUrl.startsWith('data:video/') ? shop.videoUrl : '');
    setEditAllowMessages(shop.allowMessages !== false);
    setEditPromoted(Boolean(shop.isPromoted));
    setEditShowOnMap(shop.showOnMap !== false);
    setShopFormError(null);
  };

  const handleSaveEditedOffer = async (shopId: string) => {
    setShopFormError(null);

    if (containsProhibitedGear(`${editOfferText} ${editShortDescription}`)) {
      setShopFormError(ui.errProhibitedGear);
      return;
    }

    if (editTaxId.trim() && editTaxId.trim().length < 4) {
      setShopFormError(ui.errTaxIdRequired);
      return;
    }

    let normalizedWebsite: string | null = null;
    if (editWebsiteUrl.trim()) {
      const valid = normalizeWebsiteUrl(editWebsiteUrl);
      if (!valid) {
        setShopFormError(ui.errWebsiteInvalid);
        return;
      }
      normalizedWebsite = valid;
    }

    const normalizedInstagram = editInstagramUrl.trim()
      ? normalizeWebsiteUrl(editInstagramUrl) || null
      : null;

    const normalizedVideo = editVideoUrl.trim()
      ? normalizeVideoInput(editVideoUrl) || null
      : null;

    try {
      const existingShop = allShops.find((s) => s.id === shopId);
      let updatedCoords: { lat: number; lng: number } | null = null;
      if (
        editShowOnMap &&
        existingShop &&
        editAddress.trim() &&
        editAddress.trim() !== (existingShop.address || '').trim()
      ) {
        updatedCoords = await geocodeAddressCoords(
          editAddress,
          existingShop.city,
          existingShop.countryCode
        );
      }

      await onUpdateShopOffer(shopId, editOfferText.trim().slice(0, 280), editPromoted, {
        photoDataUrl: editPhotoDataUrl ? editPhotoDataUrl : null,
        videoUrl: normalizedVideo,
        websiteUrl: normalizedWebsite,
        instagramUrl: normalizedInstagram,
        sponsorTier: editSponsorTier,
        sponsorCategory: editSponsorCategory,
        shortDescription: editShortDescription.trim() ? editShortDescription.trim().slice(0, 240) : null,
        memberBenefit: editMemberBenefit.trim() ? editMemberBenefit.trim().slice(0, 140) : null,
        allowMessages: editAllowMessages,
        taxId: editTaxId.trim().slice(0, 40),
        contactEmail: editContactEmail.trim() ? editContactEmail.trim().slice(0, 120) : null,
        address: editAddress.trim() ? editAddress.trim().slice(0, 140) : null,
        phone: editPhone.trim() ? editPhone.trim().slice(0, 40) : null,
        hasViber: editHasViber,
        hasWhatsApp: editHasWhatsApp,
        river: editRiver.trim().slice(0, 80),
        showOnMap: editShowOnMap,
        ...(updatedCoords ? { lat: updatedCoords.lat, lng: updatedCoords.lng } : {}),
      });
      if (!isAdmin && existingShop) {
        setSubmittedAdNotice(existingShop.name);
      }
      setEditingShopId(null);
    } catch (err) {
      setShopFormError(err instanceof Error ? err.message : ui.errUpdate);
    }
  };

  const handleQuickModerate = async (
    shopId: string,
    status: ApprovalStatus,
    durationDays: number = 30
  ) => {
    if (!onModerateShopAd) return;
    setModeratingShopId(shopId);
    setShopFormError(null);
    try {
      await onModerateShopAd(shopId, status, durationDays);
    } catch (err) {
      setShopFormError(err instanceof Error ? err.message : ui.errUpdate);
    } finally {
      setModeratingShopId(null);
    }
  };

  const handleToggleMessagesClick = async (shop: TackleShop) => {
    if (!onToggleShopAllowMessages) return;
    setShopFormError(null);
    try {
      await onToggleShopAllowMessages(shop);
    } catch (err) {
      setShopFormError(err instanceof Error ? err.message : ui.errUpdate);
    }
  };

  const handleRequestVipClick = async (shop: TackleShop) => {
    if (!onRequestShopVipBanner) return;
    setRequestingVipId(shop.id);
    setShopFormError(null);
    try {
      await onRequestShopVipBanner(shop);
    } catch (err) {
      setShopFormError(err instanceof Error ? err.message : ui.errUpdate);
    } finally {
      setRequestingVipId(null);
    }
  };

  const handleSendMessageSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!msgModalShop || !onSendMessage) return;
    setMsgError(null);
    const cleanMsg = msgText.trim();
    if (cleanMsg.length < 1) {
      setMsgError(ui.errMsgEmpty);
      return;
    }

    const isShopOwner = Boolean(currentUserId && msgModalShop.ownerId === currentUserId);
    const targetParticipant = isShopOwner ? selectedParticipantId || undefined : undefined;

    setMsgSending(true);
    try {
      await onSendMessage(msgModalShop, {
        message: cleanMsg.slice(0, 500),
        senderContact: msgContact.trim() ? msgContact.trim().slice(0, 80) : undefined,
        participantId: targetParticipant,
      });
      setMsgText('');
    } catch (err) {
      setMsgError(err instanceof Error ? err.message : ui.errMsgSend);
    } finally {
      setMsgSending(false);
    }
  };

  const handleOpenReportModal = (shop: TackleShop) => {
    setReportModalShop(shop);
    setReportReason('obmanjujuca_ponuda');
    setReportDetails('');
    setReportError(null);
    setReportSuccess(null);
  };

  const handleSubmitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportModalShop || !onReportShop) return;
    setReportError(null);
    setReportBusy(true);
    try {
      await onReportShop(reportModalShop, {
        reason: reportReason,
        details: reportDetails.trim() ? reportDetails.trim().slice(0, 500) : undefined,
      });
      setReportSuccess(ui.reportSuccessMsg);
      setReportDetails('');
    } catch (err) {
      setReportError(err instanceof Error ? err.message : ui.errSave);
    } finally {
      setReportBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Unified Header + Filter Bar + Collapsible Rules Bar */}
      <section className="rounded-3xl border border-[#DDE3DA] bg-white p-4 sm:p-5 shadow-xs space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-display text-2xl font-bold text-[#141E19]">
                {isManageMode
                  ? lang === 'sr'
                    ? 'Registracija sponzora i pokrovitelja'
                    : 'Sponsor & Patron Registration'
                  : lang === 'sr'
                    ? 'Sponzori, pokrovitelji i simpatizeri sajta'
                    : 'Site Sponsors, Patrons & Supporters'}
              </h1>
              <span className="inline-flex items-center rounded-md bg-[#ECFDF5] border border-[#A7F3D0] px-2 py-0.5 text-[11px] font-bold text-[#065F46]">
                {isManageMode
                  ? lang === 'sr'
                    ? 'Upravljanje sponzorskim profilom'
                    : 'Sponsor Profile Management'
                  : lang === 'sr'
                    ? 'Oglasna tabla sponzora'
                    : 'Sponsor Billboard'}
              </span>
            </div>
            <p className="text-sm text-[#47554E]">
              {isManageMode
                ? lang === 'sr'
                  ? 'Postavi i uredi svoju sponzorsku karticu, ponudu, radnju ili zahtev za VIP baner na vrhu stranice.'
                  : 'Create and manage your sponsor card, daily offer, tackle shop listing, or top VIP banner request.'
                : lang === 'sr'
                  ? 'Generalni pokrovitelji, sponzori sajta (radnje, majstori, servisi, reviri, čarde) i prijatelji EuroFishHub-a.'
                  : 'General patrons, site sponsors (tackle shops, craftsmen, services, lakes) and EuroFishHub supporters.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {!isManageMode && (
              <button
                type="button"
                onClick={onFindNearestShop}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3.5 text-xs font-semibold text-[#134E3A] hover:bg-[#EEF2EC] whitespace-nowrap"
              >
                <Navigation className="h-4 w-4" aria-hidden="true" />
                {c.shops.findNearestBtn}
              </button>
            )}

            {isManageMode && (
              <button
                type="button"
                onClick={() => {
                  setShowCreateForm((v) => !v);
                  setShopFormError(null);
                }}
                className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-xl px-4 text-xs font-bold text-white transition-colors whitespace-nowrap ${
                  showCreateForm
                    ? 'bg-[#47554E] hover:bg-[#33413B]'
                    : 'bg-[#7C3AED] hover:bg-[#6D28D9]'
                }`}
              >
                {showCreateForm ? (
                  <X className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Plus className="h-4 w-4" aria-hidden="true" />
                )}
                {showCreateForm ? ui.closeFormBtn : ui.postShopBtn}
              </button>
            )}
          </div>
        </div>

        {/* 3 Support Tiers Overview & Quick Filter (billboard mode only) */}
        {!isManageMode && (
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          <button
            type="button"
            onClick={() => setTierFilter((prev) => (prev === 'generalni' ? 'ALL' : 'generalni'))}
            className={`rounded-2xl border p-3 text-left transition-colors ${
              tierFilter === 'generalni'
                ? 'border-[#D97706] bg-[#FFFBEB] ring-1 ring-[#F59E0B]/40'
                : 'border-[#FDE68A] bg-[#FFFBEB]/55 hover:bg-[#FFFBEB]'
            }`}
          >
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#92400E]">
              <Crown className="h-4 w-4 text-[#D97706]" aria-hidden="true" />
              {getSponsorTierLabel('generalni', lang)}
            </div>
            <p className="mt-1 text-[11px] leading-snug text-[#78350F]">
              {lang === 'sr'
                ? 'Veliki brendovi i uvoznici opreme · glavni baner na vrhu početne strane i istaknut profil.'
                : 'Major brands & importers · main top homepage banner and featured profile.'}
            </p>
          </button>

          <button
            type="button"
            onClick={() => setTierFilter((prev) => (prev === 'partner' ? 'ALL' : 'partner'))}
            className={`rounded-2xl border p-3 text-left transition-colors ${
              tierFilter === 'partner'
                ? 'border-[#134E3A] bg-[#ECFDF5] ring-1 ring-[#134E3A]/30'
                : 'border-[#DDE3DA] bg-[#F7F8F5] hover:bg-[#EEF2EC]'
            }`}
          >
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#134E3A]">
              <Award className="h-4 w-4 text-[#134E3A]" aria-hidden="true" />
              {getSponsorTierLabel('partner', lang)}
            </div>
            <p className="mt-1 text-[11px] leading-snug text-[#47554E]">
              {lang === 'sr'
                ? 'Radnje, domaći majstori, servisi, reviri, čarde · vizit-karta i istaknuti oglasi u kategoriji.'
                : 'Shops, craftsmen, services, lakes · sponsor card and featured category listings.'}
            </p>
          </button>

          <button
            type="button"
            onClick={() => setTierFilter((prev) => (prev === 'prijatelj' ? 'ALL' : 'prijatelj'))}
            className={`rounded-2xl border p-3 text-left transition-colors ${
              tierFilter === 'prijatelj'
                ? 'border-[#7C3AED] bg-[#F5F3FF] ring-1 ring-[#7C3AED]/30'
                : 'border-[#DDD6FE] bg-[#F5F3FF]/55 hover:bg-[#F5F3FF]'
            }`}
          >
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#5B21B6]">
              <HeartHandshake className="h-4 w-4 text-[#7C3AED]" aria-hidden="true" />
              {lang === 'sr' ? 'Prijatelji i simpatizeri' : 'Friends & Supporters'}
            </div>
            <p className="mt-1 text-[11px] leading-snug text-[#4C1D95]">
              {lang === 'sr'
                ? 'Ribolovci i udruženja (članarina ili donacija) · značka „Podržavalac EuroFishHub-a“ i popusti kod sponzora.'
                : 'Anglers & clubs (membership/donation) · "EuroFishHub Supporter" badge & sponsor discounts.'}
            </p>
          </button>
        </div>
        )}

        {/* Search & Filter Row */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 min-w-[200px]">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5C6B63]"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={ui.searchPlaceholder}
              className="min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] pl-9 pr-3 text-sm text-[#141E19] focus:border-[#134E3A] focus:bg-white focus:outline-none"
            />
          </div>

          <select
            aria-label={lang === 'sr' ? 'Kategorija sponzora' : 'Sponsor category'}
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value as 'ALL' | SponsorCategory)}
            className="min-h-[42px] max-w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs font-semibold text-[#141E19] focus:border-[#134E3A] focus:bg-white focus:outline-none"
          >
            <option value="ALL">
              {lang === 'sr' ? 'Sve kategorije sponzora (8)' : 'All sponsor categories (8)'}
            </option>
            {SPONSOR_CATEGORY_ORDER.map((cat) => (
              <option key={cat} value={cat}>
                {getSponsorCategoryLabel(cat, lang)}
              </option>
            ))}
          </select>

          {isMultiCountry && (
            <select
              aria-label={ui.countryLabel}
              value={countryFilter}
              onChange={(e) => {
                setCountryFilter(e.target.value);
                setRegionFilter('ALL');
              }}
              className="min-h-[42px] rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs font-semibold text-[#141E19] focus:border-[#134E3A] focus:bg-white focus:outline-none"
            >
              <option value="ALL">{ui.allCountries}</option>
              {enabledCountries.map((co) => (
                <option key={co.code} value={co.code}>
                  {getLocalizedCountryName(co.code, lang)}
                </option>
              ))}
            </select>
          )}

          <RegionFilterBar
            countryCode={countryFilter !== 'ALL' ? countryFilter : defaultCountry}
            enabledCountryCodes={enabledCountries.map((c) => c.code)}
            regionFilter={regionFilter}
            onChangeRegionFilter={setRegionFilter}
            myRegion={myRegion}
            onChangeMyRegion={onChangeMyRegion}
            isSr={lang === 'sr'}
          />

          <button
            type="button"
            disabled={filterLocBusy}
            onClick={() => detectMyLocation('filter')}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs font-semibold text-[#134E3A] hover:bg-[#EEF2EC] disabled:opacity-60 whitespace-nowrap"
          >
            {filterLocBusy ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <Crosshair className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            {filterLocBusy ? ui.locatingBtn : ui.myLocationBtn}
          </button>

          {myShopsCount > 0 && (
            <button
              type="button"
              onClick={() => setOnlyMyShops((v) => !v)}
              className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors whitespace-nowrap ${
                onlyMyShops
                  ? 'border-[#134E3A] bg-[#134E3A] text-white'
                  : 'border-[#DDE3DA] bg-[#F7F8F5] text-[#47554E] hover:bg-[#EEF2EC]'
              }`}
            >
              <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
              {ui.myShopsBtn} ({myShopsCount})
            </button>
          )}
        </div>

        {filterLocNote && (
          <div className="flex items-center justify-between gap-2 rounded-xl bg-[#ECFDF5] px-3 py-2 text-xs font-medium text-[#065F46]">
            <span>{filterLocNote}</span>
            <button
              type="button"
              onClick={() => {
                setFilterLocNote(null);
                setCountryFilter('ALL');
                setSearchQuery('');
              }}
              className="text-[#134E3A] underline"
            >
              {ui.resetFiltersBtn}
            </button>
          </div>
        )}

        {/* Sponsor Single-Use Code Activation Bar (manage mode only) */}
        {isManageMode && isSignedIn && onRedeemSponsorCode && myOwnShops.length > 0 && (
          <div className="rounded-2xl border border-amber-300/80 bg-amber-50/75 p-3.5 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <KeyRound className="h-4 w-4 text-amber-700 shrink-0" aria-hidden="true" />
                <div>
                  <p className="text-xs font-bold text-[#141E19]">
                    Imate sponzorski kod? (30 / 60 / 180 / 365 dana)
                  </p>
                  <p className="text-[11px] text-[#5C6B63]">
                    Unesite pojedinačni kod od administratora da odmah aktivirate ili produžite svoju sponzorsku karticu ili VIP baner.
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              {myOwnShops.length > 1 && (
                <select
                  value={sponsorTargetShopId}
                  onChange={(e) => setSponsorTargetShopId(e.target.value)}
                  className="min-h-[40px] rounded-xl border border-[#DDE3DA] bg-white px-3 text-xs font-semibold text-[#141E19] focus:border-[#134E3A] focus:outline-none"
                >
                  {myOwnShops.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.city})
                    </option>
                  ))}
                </select>
              )}
              <input
                type="text"
                value={sponsorCodeInput}
                onChange={(e) => {
                  setSponsorCodeInput(e.target.value.toUpperCase());
                  setSponsorCodeError(null);
                }}
                placeholder="EFH-SPON-XXXX-XXXX"
                className="min-h-[40px] flex-1 rounded-xl border border-[#DDE3DA] bg-white px-3 font-mono text-xs uppercase text-[#141E19] focus:border-[#134E3A] focus:outline-none"
              />
              <button
                type="button"
                disabled={sponsorCodeBusy || !sponsorCodeInput.trim() || !sponsorTargetShopId}
                onClick={async () => {
                  if (!sponsorCodeInput.trim() || !sponsorTargetShopId) return;
                  setSponsorCodeBusy(true);
                  setSponsorCodeError(null);
                  setSponsorCodeSuccess(null);
                  try {
                    const msg = await onRedeemSponsorCode(sponsorCodeInput.trim(), sponsorTargetShopId);
                    setSponsorCodeSuccess(msg);
                    setSponsorCodeInput('');
                  } catch (err) {
                    setSponsorCodeError(
                      err instanceof Error ? err.message : 'Aktivacija sponzorskog koda nije uspela.'
                    );
                  } finally {
                    setSponsorCodeBusy(false);
                  }
                }}
                className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl bg-[#134E3A] px-4 text-xs font-bold text-white hover:bg-[#0F3F2F] disabled:opacity-50 whitespace-nowrap"
              >
                {sponsorCodeBusy ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                Aktiviraj / Produži sponzorstvo
              </button>
            </div>

            {sponsorCodeError && (
              <p className="rounded-lg bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700">
                {sponsorCodeError}
              </p>
            )}
            {sponsorCodeSuccess && (
              <p className="rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800">
                {sponsorCodeSuccess}
              </p>
            )}
          </div>
        )}

        {/* Collapsible Commercial Advertising Legal Rules Bar (manage mode only) */}
        {isManageMode && (
        <div className="rounded-2xl border border-[#DDE3DA] bg-[#F7F8F5]">
          <button
            type="button"
            onClick={() => setRulesExpanded((v) => !v)}
            className="flex w-full items-center justify-between gap-3 px-3.5 py-2.5 text-left"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <ShieldCheck className="h-4 w-4 shrink-0 text-[#134E3A]" aria-hidden="true" />
              <div className="min-w-0">
                <p className="text-xs font-bold text-[#141E19] truncate">{ui.rulesBarTitle}</p>
                <p className="text-[11px] text-[#5C6B63] truncate">{ui.rulesBarSubtitle}</p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {rulesAccepted && (
                <span className="hidden sm:inline-flex items-center gap-1 rounded-md bg-[#ECFDF5] px-2 py-0.5 text-[10px] font-bold text-[#065F46]">
                  <Check className="h-3 w-3" aria-hidden="true" />
                  {ui.rulesConfirmedTag}
                </span>
              )}
              {rulesExpanded ? (
                <ChevronUp className="h-4 w-4 text-[#5C6B63]" aria-hidden="true" />
              ) : (
                <ChevronDown className="h-4 w-4 text-[#5C6B63]" aria-hidden="true" />
              )}
            </div>
          </button>

          {rulesExpanded && (
            <div className="border-t border-[#DDE3DA] px-3.5 py-3 space-y-2.5 text-xs text-[#3F4D45]">
              <ul className="space-y-1.5 leading-relaxed">
                {ui.rulesItems.map((line, idx) => (
                  <li key={idx}>{line}</li>
                ))}
              </ul>
              <label className="flex items-start gap-2 rounded-xl border border-[#DDE3DA] bg-white px-3 py-2 text-xs font-semibold text-[#141E19] cursor-pointer">
                <input
                  type="checkbox"
                  checked={rulesAccepted}
                  onChange={(e) => toggleRulesAccepted(e.target.checked)}
                  className="mt-0.5 h-4 w-4 shrink-0 accent-[#134E3A]"
                />
                <span>{ui.rulesCheckboxAck}</span>
              </label>
            </div>
          )}
        </div>
        )}
      </section>

      {/* Submission Notice */}
      {submittedAdNotice && (
        <section className="flex flex-col gap-3 rounded-2xl border border-[#B45309]/40 bg-[#FEF3C7]/55 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-2.5 text-xs text-[#141E19]">
            {isAdmin ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#134E3A]" aria-hidden="true" />
            ) : (
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#B45309]" aria-hidden="true" />
            )}
            <div>
              <p className="font-bold">
                {isAdmin
                  ? `${ui.submittedApproved} "${submittedAdNotice}"`
                  : `${ui.submittedPending} "${submittedAdNotice}"`}
              </p>
              {!isAdmin && (
                <p className="mt-0.5 text-[#47554E]">
                  {ui.submittedHint} ({SUPER_ADMIN_EMAIL})
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {!isAdmin && (
              <a
                href={`mailto:${SUPER_ADMIN_EMAIL}?subject=${encodeURIComponent(
                  `Company ad approval: ${submittedAdNotice}`
                )}`}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#B45309] px-3.5 text-xs font-semibold text-white hover:bg-[#92400E] whitespace-nowrap"
              >
                <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                {ui.contactAdmin}
              </a>
            )}
            <button
              type="button"
              onClick={() => setSubmittedAdNotice(null)}
              className="min-h-[38px] rounded-xl border border-[#DDE3DA] bg-white px-3 text-xs font-semibold text-[#47554E]"
            >
              {ui.okBtn}
            </button>
          </div>
        </section>
      )}

      {shopFormError && (
        <div className="flex items-center gap-2 rounded-2xl border border-[#FCA5A5] bg-[#FEF2F2] px-4 py-3 text-xs font-semibold text-[#991B1B]">
          <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{shopFormError}</span>
        </div>
      )}

      {/* Collapsible Create Company Form (manage mode only) */}
      {isManageMode && showCreateForm && (
        <section className="rounded-3xl border border-[#7C3AED]/30 bg-white p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between gap-3 border-b border-[#EEF2EC] pb-3">
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#7C3AED] text-white">
                <Building2 className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="font-display text-base font-bold text-[#141E19]">
                  {ui.formTitle}
                </h2>
                <p className="text-[11px] text-[#5C6B63]">{ui.awaitingApprovalHint}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowCreateForm(false)}
              aria-label={ui.closeLabel}
              className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-xl text-[#5C6B63] hover:bg-[#F7F8F5]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <form onSubmit={handleSubmitShop} className="space-y-4">
            <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
              {/* Company Name */}
              <div>
                <label className="block text-xs font-semibold text-[#47554E]">
                  {c.shops.shopNameLabel} *
                </label>
                <input
                  type="text"
                  required
                  maxLength={100}
                  value={shopName}
                  onChange={(e) => setShopName(e.target.value)}
                  placeholder={c.shops.shopNamePlaceholder}
                  className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-sm text-[#141E19] focus:border-[#7C3AED] focus:bg-white focus:outline-none"
                />
              </div>

              {/* Optional PIB / Tax ID */}
              <div>
                <label className="block text-xs font-semibold text-[#47554E]">
                  {ui.taxIdLabel}
                </label>
                <input
                  type="text"
                  maxLength={40}
                  value={shopTaxId}
                  onChange={(e) => setShopTaxId(e.target.value)}
                  placeholder={ui.taxIdPlaceholder}
                  className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 font-mono text-sm text-[#141E19] focus:border-[#7C3AED] focus:bg-white focus:outline-none"
                />
              </div>

              {/* Sponsor Tier & Sponsor Category */}
              <div>
                <label className="block text-xs font-semibold text-[#47554E]">
                  {lang === 'sr' ? 'Nivo podrške sajtu *' : 'Support Tier *'}
                </label>
                <select
                  value={shopSponsorTier}
                  onChange={(e) => setShopSponsorTier(e.target.value as SponsorTier)}
                  className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-2.5 text-sm font-semibold text-[#141E19] focus:border-[#7C3AED] focus:bg-white focus:outline-none"
                >
                  {SPONSOR_TIER_ORDER.map((t) => (
                    <option key={t} value={t}>
                      {getSponsorTierLabel(t, lang)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#47554E]">
                  {lang === 'sr' ? 'Kategorija sponzora (8) *' : 'Sponsor Category (8) *'}
                </label>
                <select
                  value={shopSponsorCategory}
                  onChange={(e) => setShopSponsorCategory(e.target.value as SponsorCategory)}
                  className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-2.5 text-sm font-semibold text-[#141E19] focus:border-[#7C3AED] focus:bg-white focus:outline-none"
                >
                  {SPONSOR_CATEGORY_ORDER.map((cat) => (
                    <option key={cat} value={cat}>
                      {getSponsorCategoryLabel(cat, lang)}
                    </option>
                  ))}
                </select>
              </div>

              {/* Country + City + My Location */}
              <div className={`grid gap-2.5 ${isMultiCountry ? 'grid-cols-2' : 'grid-cols-1'}`}>
                {isMultiCountry && (
                  <div>
                    <label className="block text-xs font-semibold text-[#47554E]">
                      {ui.countryLabel}
                    </label>
                    <select
                      value={shopCountryCode}
                      onChange={(e) => setShopCountryCode(e.target.value)}
                      className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-2.5 text-sm text-[#141E19] focus:border-[#7C3AED] focus:bg-white focus:outline-none"
                    >
                      {enabledCountries.map((co) => (
                        <option key={co.code} value={co.code}>
                          {getLocalizedCountryName(co.code, lang)}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
                <div>
                  <label className="block text-xs font-semibold text-[#47554E]">
                    {ui.cityLabel}
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={80}
                    value={shopCity}
                    onChange={(e) => setShopCity(e.target.value)}
                    placeholder={ui.cityPlaceholder}
                    className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-sm text-[#141E19] focus:border-[#7C3AED] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#47554E]">
                  {lang === 'sr' ? 'Region (opciono — olakšava pretragu po blizini)' : 'Region (optional)'}
                </label>
                <select
                  value={shopRegion}
                  onChange={(e) => setShopRegion(e.target.value)}
                  className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-sm text-[#141E19] focus:border-[#7C3AED] focus:bg-white focus:outline-none"
                >
                  <option value="">
                    {lang === 'sr' ? 'Automatski po gradu' : 'Auto by city'}
                  </option>
                  {getRegionsForCountry(shopCountryCode).map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>

              {/* Street Address + Auto-Locate button */}
              <div>
                <div className="flex items-center justify-between gap-2">
                  <label className="block text-xs font-semibold text-[#47554E]">
                    {ui.addressLabel}
                  </label>
                  <button
                    type="button"
                    disabled={formLocBusy}
                    onClick={() => detectMyLocation('form')}
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-[#134E3A] hover:underline disabled:opacity-50"
                  >
                    {formLocBusy ? (
                      <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
                    ) : (
                      <Crosshair className="h-3 w-3" aria-hidden="true" />
                    )}
                    {formLocBusy ? ui.locatingBtn : ui.myLocationBtn}
                  </button>
                </div>
                <input
                  type="text"
                  maxLength={140}
                  value={shopAddress}
                  onChange={(e) => setShopAddress(e.target.value)}
                  placeholder={ui.addressPlaceholder}
                  className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-sm text-[#141E19] focus:border-[#7C3AED] focus:bg-white focus:outline-none"
                />
                {formLocStatus && (
                  <p className="mt-1 text-[11px] font-medium text-[#134E3A]">{formLocStatus}</p>
                )}
              </div>

              {/* Phone + Viber/WhatsApp toggles */}
              <div>
                <label className="block text-xs font-semibold text-[#47554E]">
                  {ui.phoneLabel}
                </label>
                <input
                  type="tel"
                  required
                  maxLength={40}
                  value={shopPhone}
                  onChange={(e) => setShopPhone(e.target.value)}
                  placeholder={ui.phonePlaceholder}
                  className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-sm text-[#141E19] focus:border-[#7C3AED] focus:bg-white focus:outline-none"
                />
                <div className="mt-1.5 flex flex-wrap items-center gap-3">
                  <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5B21B6] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={shopHasViber}
                      onChange={(e) => setShopHasViber(e.target.checked)}
                      className="h-3.5 w-3.5 accent-[#7360F2]"
                    />
                    {ui.viberAvailable}
                  </label>
                  <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#15803D] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={shopHasWhatsApp}
                      onChange={(e) => setShopHasWhatsApp(e.target.checked)}
                      className="h-3.5 w-3.5 accent-[#16A34A]"
                    />
                    {ui.whatsappAvailable}
                  </label>
                </div>
              </div>

              {/* Business Email (optional) & River (optional) */}
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-[#47554E]">
                    {ui.emailLabel}
                  </label>
                  <input
                    type="email"
                    maxLength={120}
                    value={shopContactEmail}
                    onChange={(e) => setShopContactEmail(e.target.value)}
                    placeholder={ui.emailPlaceholder}
                    className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-sm text-[#141E19] focus:border-[#7C3AED] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#47554E]">
                    {ui.riverOptionalLabel}
                  </label>
                  <input
                    type="text"
                    maxLength={80}
                    value={shopRiver}
                    onChange={(e) => setShopRiver(e.target.value)}
                    placeholder={ui.riverOptionalPlaceholder}
                    className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-sm text-[#141E19] focus:border-[#7C3AED] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              {/* Website URL & YouTube/Vimeo Link ONLY */}
              <div>
                <label className="block text-xs font-semibold text-[#47554E]">
                  {ui.websiteLabel}
                </label>
                <input
                  type="text"
                  maxLength={300}
                  value={shopWebsiteUrl}
                  onChange={(e) => setShopWebsiteUrl(e.target.value)}
                  placeholder={ui.websitePlaceholder}
                  className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-sm text-[#141E19] focus:border-[#7C3AED] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#47554E]">
                  {ui.videoLabel}
                </label>
                <div className="mt-1 flex gap-2">
                  <input
                    type="url"
                    maxLength={300}
                    value={shopVideoUrl}
                    onChange={(e) => setShopVideoUrl(e.target.value)}
                    placeholder={ui.videoLinkPlaceholder}
                    className="min-h-[42px] flex-1 rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-sm text-[#141E19] focus:border-[#7C3AED] focus:bg-white focus:outline-none"
                  />
                  {shopVideoUrl && (
                    <button
                      type="button"
                      onClick={() => setShopVideoUrl('')}
                      aria-label={ui.removeVideoBtn}
                      className="inline-flex min-h-[42px] min-w-[42px] items-center justify-center rounded-xl border border-[#FCA5A5] text-[#991B1B] hover:bg-[#FEF2F2]"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>
              {/* Instagram + Member Benefit */}
              <div>
                <label className="block text-xs font-semibold text-[#47554E]">
                  {lang === 'sr' ? 'Instagram link (opciono)' : 'Instagram URL (optional)'}
                </label>
                <input
                  type="text"
                  maxLength={300}
                  value={shopInstagramUrl}
                  onChange={(e) => setShopInstagramUrl(e.target.value)}
                  placeholder="https://instagram.com/vas_profil"
                  className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-sm text-[#141E19] focus:border-[#7C3AED] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#47554E]">
                  {lang === 'sr'
                    ? 'Pogodnost za članove EuroFishHub-a (opciono)'
                    : 'Benefit for EuroFishHub members (optional)'}
                </label>
                <input
                  type="text"
                  maxLength={140}
                  value={shopMemberBenefit}
                  onChange={(e) => setShopMemberBenefit(e.target.value)}
                  placeholder={lang === 'sr' ? 'npr. 5% popusta za članove EuroFishHub-a' : 'e.g. 5% off for EuroFishHub members'}
                  className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-sm text-[#141E19] focus:border-[#7C3AED] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            {/* Short Description (do 2 rečenice) */}
            <div>
              <label className="block text-xs font-semibold text-[#47554E]">
                {lang === 'sr' ? 'Kratak opis sponzora (do 2 rečenice)' : 'Short sponsor description (up to 2 sentences)'}
              </label>
              <textarea
                rows={2}
                maxLength={240}
                value={shopShortDescription}
                onChange={(e) => setShopShortDescription(e.target.value)}
                placeholder={
                  lang === 'sr'
                    ? 'Ukratko opišite delatnost, asortiman ili uslugu...'
                    : 'Briefly describe your business, catalog, or service...'
                }
                className="mt-1 w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 py-2 text-sm text-[#141E19] focus:border-[#7C3AED] focus:bg-white focus:outline-none"
              />
            </div>

            {/* Daily Offer / Commercial Pitch */}
            <div>
              <label className="block text-xs font-semibold text-[#47554E]">
                {ui.dailyOfferLabel}
              </label>
              <textarea
                rows={2}
                maxLength={280}
                value={shopDailyOffer}
                onChange={(e) => setShopDailyOffer(e.target.value)}
                placeholder={c.shops.editOfferPlaceholder}
                className="mt-1 w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 py-2 text-sm text-[#141E19] focus:border-[#7C3AED] focus:bg-white focus:outline-none"
              />
            </div>

            {/* Cover Photo + Options Row */}
            <div className="flex flex-col gap-3 rounded-2xl border border-[#DDE3DA] bg-[#F7F8F5] p-3.5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                {shopPhotoDataUrl && (
                  <img
                    src={shopPhotoDataUrl}
                    alt={shopName || 'Preview'}
                    className="h-14 w-20 rounded-xl border border-[#DDE3DA] object-cover bg-white"
                  />
                )}
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-[#47554E]">{ui.photoLabel}</p>
                  <div className="flex flex-wrap items-center gap-2">
                    <label className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-xl border border-[#DDE3DA] bg-white px-3 text-xs font-semibold text-[#134E3A] hover:bg-[#EEF2EC]">
                      <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                      {photoBusy
                        ? ui.processingPhoto
                        : shopPhotoDataUrl
                          ? ui.changePhotoBtn
                          : ui.addPhotoBtn}
                      <input
                        type="file"
                        accept="image/*"
                        disabled={photoBusy}
                        onChange={(e) => handlePhotoSelect(e, 'create')}
                        className="sr-only"
                      />
                    </label>
                    {shopPhotoDataUrl && (
                      <button
                        type="button"
                        onClick={() => setShopPhotoDataUrl(undefined)}
                        className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-[#FCA5A5] bg-white px-2.5 text-xs font-semibold text-[#991B1B]"
                      >
                        <X className="h-3.5 w-3.5" aria-hidden="true" />
                        {ui.removePhotoBtn}
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <label className="flex items-start gap-2 rounded-xl border border-[#134E3A]/30 bg-[#ECFDF5]/80 p-2.5 text-xs text-[#065F46] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={shopShowOnMap}
                    onChange={(e) => setShopShowOnMap(e.target.checked)}
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 accent-[#134E3A]"
                  />
                  <span className="space-y-0.5">
                    <span className="flex items-center gap-1 font-bold text-[#134E3A]">
                      <MapPin className="h-3.5 w-3.5 text-[#134E3A]" aria-hidden="true" />
                      {lang === 'sr'
                        ? 'Prikaži profil na mapi i u pretrazi najbližih lokacija'
                        : 'Show profile on the map & in nearest search'}
                    </span>
                    <span className="block text-[11px] font-normal text-[#065F46]/85">
                      {lang === 'sr'
                        ? 'Štikliraj ako pokrovitelj ili sponzor ima fizičku adresu i želi automatski prikaz na mapi i navigaciju.'
                        : 'Check if this patron or sponsor has a physical address and wants automatic map listing & turn-by-turn navigation.'}
                    </span>
                  </span>
                </label>

                <label className="flex items-start gap-2 rounded-xl border border-[#F59E0B]/40 bg-[#FFFBEB] p-2.5 text-xs text-[#78350F] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={shopVipRequested}
                    onChange={(e) => setShopVipRequested(e.target.checked)}
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 accent-[#D97706]"
                  />
                  <span className="space-y-0.5">
                    <span className="flex items-center gap-1 font-bold text-[#92400E]">
                      <Crown className="h-3.5 w-3.5 text-[#D97706]" aria-hidden="true" />
                      {lang === 'sr'
                        ? `Zatraži VIP baner na vrhu za državu (max ${MAX_VIP_SHOPS_PER_COUNTRY} mesta · besplatno u demo verziji)`
                        : `Request top VIP banner for country (max ${MAX_VIP_SHOPS_PER_COUNTRY} slots · free in demo)`}
                    </span>
                    <span className="block text-[11px] font-normal text-[#78350F]/85">
                      {lang === 'sr'
                        ? 'Tokom demo/test faze VIP baner je besplatan — admin ga aktivira nakon pregleda oglasa. Uključen je brojač klikova.'
                        : 'During the demo phase the VIP banner is free — admin activates it after ad review. Click counter included.'}
                    </span>
                  </span>
                </label>

                <label className="inline-flex items-center gap-2 text-xs font-medium text-[#47554E] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={shopPromoted}
                    onChange={(e) => setShopPromoted(e.target.checked)}
                    className="h-3.5 w-3.5 accent-[#7C3AED]"
                  />
                  {c.shops.promoteCheckLabel}
                </label>
                <label className="inline-flex items-center gap-2 text-xs font-medium text-[#47554E] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={shopAllowMessages}
                    onChange={(e) => setShopAllowMessages(e.target.checked)}
                    className="h-3.5 w-3.5 accent-[#134E3A]"
                  />
                  {ui.allowMessagesCheck}
                </label>
              </div>
            </div>

            {/* Compact Mandatory Legal Confirmation Box */}
            <div className="rounded-2xl border border-[#134E3A]/25 bg-[#F0F7F4] p-3 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#134E3A]">
                  <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                  {ui.legalBoxTitle}
                </span>
                <button
                  type="button"
                  onClick={() => setRulesModalOpen(true)}
                  className="text-[11px] font-bold text-[#134E3A] underline hover:text-[#0F3F2F]"
                >
                  {ui.rulesReadBtn}
                </button>
              </div>

              <label className="flex items-start gap-2 text-[11px] leading-snug text-[#141E19] cursor-pointer">
                <input
                  type="checkbox"
                  checked={rulesAccepted}
                  onChange={(e) => toggleRulesAccepted(e.target.checked)}
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 accent-[#134E3A]"
                />
                <span>{ui.legalCheckRules}</span>
              </label>

              <label className="flex items-start gap-2 text-[11px] leading-snug text-[#141E19] cursor-pointer">
                <input
                  type="checkbox"
                  checked={legalDeclAccepted}
                  onChange={(e) => setLegalDeclAccepted(e.target.checked)}
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 accent-[#134E3A]"
                />
                <span>{ui.legalCheckDecl}</span>
              </label>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowCreateForm(false)}
                className="min-h-[44px] rounded-xl border border-[#DDE3DA] bg-white px-4 text-xs font-semibold text-[#47554E] hover:bg-[#F7F8F5]"
              >
                {ui.closeLabel}
              </button>
              <button
                type="submit"
                disabled={savingShop || photoBusy || !rulesAccepted || !legalDeclAccepted}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#7C3AED] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#6D28D9] disabled:opacity-50"
              >
                <Megaphone className="h-4 w-4" aria-hidden="true" />
                {savingShop ? c.shops.savingShop : c.shops.saveShopBtn}
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Country-Targeted Rotating VIP Top Banner + Nearest Shops Bar (billboard mode only) */}
      {!isManageMode && (
      <ShopOffersBanner
        shops={approvedPublicShops}
        activeCountryCode={countryFilter !== 'ALL' ? countryFilter : defaultCountry}
        nearestShopResult={nearestShopResult}
        nearestShopsResult={nearestShopsResult}
        muteShopOffers={muteShopOffers}
        onToggleMuteOffers={onToggleMuteOffers}
        onFindNearest={onFindNearestShop}
        onShowShopOnMap={onShowShopOnMap}
        onDismissNearest={onDismissNearestShop}
        onTrackVipClick={onTrackVipClick}
        isAdmin={isAdmin}
        onOpenAdmin={onOpenAdmin}
      />
      )}

      {/* Full-Width Company Directory Grid */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-base font-bold text-[#141E19]">
            {isManageMode
              ? lang === 'sr'
                ? 'Moji sponzorski profili'
                : 'My Sponsor Profiles'
              : lang === 'sr'
                ? 'Sponzori sajta'
                : 'Site Sponsors'}{' '}
            ({filteredShops.length})
          </h2>
          {(searchQuery || countryFilter !== 'ALL' || regionFilter !== 'ALL' || tierFilter !== 'ALL' || categoryFilter !== 'ALL' || onlyMyShops) && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setCountryFilter('ALL');
                setRegionFilter('ALL');
                setTierFilter('ALL');
                setCategoryFilter('ALL');
                setOnlyMyShops(false);
                setFilterLocNote(null);
              }}
              className="text-xs font-semibold text-[#134E3A] hover:underline"
            >
              {ui.resetFiltersBtn}
            </button>
          )}
        </div>

        {filteredShops.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-[#DDE3DA] bg-white p-8 text-center space-y-2">
            <Store className="mx-auto h-8 w-8 text-[#5C6B63]" aria-hidden="true" />
            <p className="text-sm font-semibold text-[#141E19]">{ui.noResultsHint}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {filteredShops.map((shop) => {
              const isCustom = !shop.isBuiltin;
              const isOwner = Boolean(
                isCustom &&
                  ((currentUserId && shop.ownerId === currentUserId) ||
                    (!currentUserId && shop.ownerId === 'local'))
              );
              const canManage = isOwner || (isAdmin && isCustom);
              const isPending = isCustom && shop.adApprovalStatus === 'pending';
              const isRejected = isCustom && shop.adApprovalStatus === 'rejected';
              const isVipActive = isShopVipCurrentlyActive(shop);
              const safeWebsite = normalizeWebsiteUrl(shop.websiteUrl);
              const parsedVideo = parseVideoSource(shop.videoUrl);
              const showVideo = Boolean(expandedVideoIds[shop.id]);
              const isEditing = editingShopId === shop.id;
              const phoneDigits = shop.phone ? normalizePhoneForMessaging(shop.phone) : '';
              const countryLabel =
                getLocalizedCountryName(shop.countryCode, lang) || shop.countryName;
              const locationLine = [shop.city, countryLabel, shop.river].filter(Boolean).join(' · ');
              const msgCount = (messagesByShop[shop.id] || []).length;

              return (
                <article
                  key={shop.id}
                  className={`flex flex-col justify-between overflow-hidden rounded-3xl border bg-white shadow-xs transition-shadow hover:shadow-md ${
                    isVipActive && !isPending && !isRejected
                      ? 'border-[#D97706]/65 ring-1 ring-[#F59E0B]/20'
                      : shop.isPromoted && !isPending && !isRejected
                        ? 'border-[#B45309]/45'
                        : 'border-[#DDE3DA]'
                  }`}
                >
                  {/* Cover Photo */}
                  {shop.photoDataUrl && (
                    <button
                      type="button"
                      onClick={() =>
                        setLightboxPhoto({ src: shop.photoDataUrl!, title: shop.name })
                      }
                      title={ui.zoomImageTitle}
                      className="group relative block h-44 w-full overflow-hidden bg-[#EEF2EC]"
                    >
                      <img
                        src={shop.photoDataUrl}
                        alt={shop.name}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    </button>
                  )}

                  <div className="flex flex-1 flex-col p-4 space-y-3">
                    {/* Top Sponsor Tier & Category Badges */}
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {isVipActive || shop.sponsorTier === 'generalni' ? (
                          <span className="inline-flex items-center gap-1 rounded-md bg-[#D97706] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
                            <Crown className="h-3 w-3" aria-hidden="true" />
                            {getSponsorTierLabel('generalni', lang)}
                          </span>
                        ) : shop.sponsorTier === 'prijatelj' ? (
                          <span className="inline-flex items-center gap-1 rounded-md bg-[#7C3AED] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
                            <HeartHandshake className="h-3 w-3" aria-hidden="true" />
                            {getSponsorTierLabel('prijatelj', lang)}
                          </span>
                        ) : (
                          <span className="rounded-md bg-[#EEF2EC] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#134E3A]">
                            {ui.commercialBadge}
                          </span>
                        )}
                        <span className="rounded-md border border-[#DDE3DA] bg-[#F7F8F5] px-2 py-0.5 text-[10px] font-semibold text-[#47554E]">
                          {getSponsorCategoryLabel(shop.sponsorCategory || 'radnje_sopovi', lang)}
                        </span>
                        {isMultiCountry && shop.countryCode && (
                          <span className="rounded-md bg-[#F7F8F5] border border-[#DDE3DA] px-1.5 py-0.5 text-[10px] font-bold text-[#47554E]">
                            {shop.countryCode}
                          </span>
                        )}
                        {isManageMode && isPending && (
                          <span className="rounded-md bg-[#FEF3C7] px-2 py-0.5 text-[10px] font-bold text-[#92400E]">
                            {ui.pendingBadge}
                          </span>
                        )}
                        {isManageMode && isRejected && (
                          <span className="rounded-md bg-[#FEE2E2] px-2 py-0.5 text-[10px] font-bold text-[#991B1B]">
                            {ui.rejectedBadge}
                          </span>
                        )}
                      </div>

                      {isManageMode && shop.adExpiresAtIso && (
                        <span className="text-[10px] font-medium text-[#5C6B63]">
                          {lang === 'sr' ? 'Važi do: ' : 'Valid until: '}
                          {new Date(shop.adExpiresAtIso).toLocaleDateString(locale)}
                        </span>
                      )}
                    </div>

                    {/* Sponsor Identity */}
                    <div className="space-y-1">
                      <h3 className="font-display text-base font-bold text-[#141E19] leading-snug">
                        {shop.name}
                      </h3>
                      <p className="flex items-center gap-1 text-xs font-medium text-[#47554E]">
                        <MapPin className="h-3.5 w-3.5 shrink-0 text-[#134E3A]" aria-hidden="true" />
                        <span className="truncate">{locationLine}</span>
                      </p>
                      {shop.address && (
                        <p className="text-xs text-[#5C6B63] pl-4.5">{shop.address}</p>
                      )}
                      {shop.shortDescription && (
                        <p className="pt-0.5 text-xs leading-relaxed text-[#3F4D45]">
                          {shop.shortDescription}
                        </p>
                      )}
                      {isManageMode && (shop.taxId || shop.contactEmail) && (
                        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 pt-0.5 text-[11px] text-[#5C6B63]">
                          {shop.taxId && (
                            <span className="font-mono font-semibold text-[#134E3A]">
                              {ui.taxIdPrefix}: {shop.taxId}
                            </span>
                          )}
                          {shop.contactEmail && (
                            <a
                              href={`mailto:${shop.contactEmail}`}
                              className="truncate text-[#47554E] hover:text-[#134E3A] hover:underline"
                            >
                              {shop.contactEmail}
                            </a>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Member Benefit Highlight */}
                    {shop.memberBenefit && (
                      <div className="flex items-center gap-1.5 rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] px-3 py-1.5 text-xs font-bold text-[#065F46]">
                        <Gift className="h-3.5 w-3.5 shrink-0 text-[#059669]" aria-hidden="true" />
                        <span>{shop.memberBenefit}</span>
                      </div>
                    )}

                    {/* Daily Offer Highlight */}
                    {shop.dailyOffer && (
                      <div className="rounded-2xl border border-[#B45309]/25 bg-[#FFFBEB] px-3 py-2 text-xs text-[#141E19] leading-relaxed">
                        {shop.dailyOffer}
                      </div>
                    )}

                    {/* Optional Video Embed (Link only) */}
                    {parsedVideo && (
                      <div className="space-y-2">
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedVideoIds((prev) => ({
                              ...prev,
                              [shop.id]: !prev[shop.id],
                            }))
                          }
                          className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl border border-[#7C3AED]/30 bg-[#F5F3FF] px-3 text-xs font-semibold text-[#6D28D9] hover:bg-[#EDE9FE]"
                        >
                          {showVideo ? (
                            <Film className="h-3.5 w-3.5" aria-hidden="true" />
                          ) : (
                            <Play className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                          {showVideo ? ui.hideVideoBtn : ui.playVideoBtn}
                        </button>

                        {showVideo && (
                          <div className="overflow-hidden rounded-2xl border border-[#DDE3DA] bg-black">
                            {parsedVideo.kind === 'youtube' || parsedVideo.kind === 'vimeo' ? (
                              <iframe
                                src={parsedVideo.embedUrl}
                                title={shop.name}
                                className="aspect-video w-full"
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                allowFullScreen
                              />
                            ) : parsedVideo.kind === 'video' ? (
                              <video src={parsedVideo.src} controls className="max-h-56 w-full" />
                            ) : (
                              <a
                                href={parsedVideo.watchUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center justify-center gap-1.5 bg-[#141E19] py-3 text-xs font-semibold text-white hover:underline"
                              >
                                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                                {ui.openVideoBtn}
                              </a>
                            )}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Customer Primary Actions */}
                    <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-2">
                      {shop.phone && (
                        <a
                          href={`tel:${shop.phone.replace(/\s+/g, '')}`}
                          className="inline-flex min-h-[36px] items-center gap-1 rounded-xl bg-[#134E3A] px-3 text-xs font-semibold text-white hover:bg-[#0F3F2F]"
                        >
                          <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                          {ui.callBtn}
                        </a>
                      )}
                      {shop.phone && shop.hasViber && phoneDigits && (
                        <a
                          href={`viber://chat?number=%2B${phoneDigits}`}
                          className="inline-flex min-h-[36px] items-center gap-1 rounded-xl bg-[#7360F2] px-2.5 text-xs font-semibold text-white hover:opacity-90"
                        >
                          Viber
                        </a>
                      )}
                      {shop.phone && shop.hasWhatsApp && phoneDigits && (
                        <a
                          href={`https://wa.me/${phoneDigits}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[36px] items-center gap-1 rounded-xl bg-[#16A34A] px-2.5 text-xs font-semibold text-white hover:bg-[#15803D]"
                        >
                          WhatsApp
                        </a>
                      )}
                      {safeWebsite && (
                        <a
                          href={safeWebsite}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-2.5 text-xs font-semibold text-[#134E3A] hover:bg-[#EEF2EC]"
                        >
                          <Globe className="h-3.5 w-3.5" aria-hidden="true" />
                          {ui.visitWebsiteBtn}
                        </a>
                      )}
                      {normalizeWebsiteUrl(shop.instagramUrl) && (
                        <a
                          href={normalizeWebsiteUrl(shop.instagramUrl)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-[#FBCFE8] bg-[#FDF2F8] px-2.5 text-xs font-semibold text-[#9D174D] hover:bg-[#FCE7F3]"
                        >
                          <Instagram className="h-3.5 w-3.5" aria-hidden="true" />
                          Instagram
                        </a>
                      )}
                      {onViewSponsorAds && (
                        <button
                          type="button"
                          onClick={() => onViewSponsorAds(shop)}
                          className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-[#F59E0B]/45 bg-[#FFFBEB] px-2.5 text-xs font-semibold text-[#92400E] hover:bg-[#FEF3C7]"
                        >
                          <Tag className="h-3.5 w-3.5" aria-hidden="true" />
                          {lang === 'sr' ? 'Svi oglasi sponzora' : 'All sponsor ads'}
                        </button>
                      )}
                      {isCustom && (shop.allowMessages !== false || isOwner || isAdmin) && (
                        <button
                          type="button"
                          onClick={() => {
                            setMsgModalShop(shop);
                            setMsgError(null);
                          }}
                          className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-[#7C3AED]/35 bg-[#F5F3FF] px-2.5 text-xs font-semibold text-[#6D28D9] hover:bg-[#EDE9FE]"
                        >
                          <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                          {ui.writeSellerBtn}
                          {msgCount > 0 ? ` (${msgCount})` : ''}
                        </button>
                      )}
                      {shop.showOnMap !== false && (
                        <>
                          <a
                            href={buildShopNavigationUrl(shop)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-[#134E3A]/35 bg-[#ECFDF5] px-2.5 text-xs font-semibold text-[#134E3A] hover:bg-[#D1FAE5]"
                          >
                            <Navigation className="h-3.5 w-3.5" aria-hidden="true" />
                            {lang === 'sr' ? 'Navigacija' : 'Navigate'}
                          </a>
                          <button
                            type="button"
                            onClick={() => onShowShopOnMap(shop)}
                            className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-[#DDE3DA] bg-white px-2.5 text-xs font-semibold text-[#47554E] hover:bg-[#F7F8F5]"
                          >
                            <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                            {ui.mapBtn}
                          </button>
                        </>
                      )}
                    </div>

                    {/* Owner & Admin Management Bar (sponsor panel only, hidden on public billboard) */}
                    {isManageMode && canManage && (
                      <div className="flex flex-wrap items-center gap-1.5 border-t border-[#EEF2EC] pt-2.5">
                        <button
                          type="button"
                          onClick={() => (isEditing ? setEditingShopId(null) : openInlineEdit(shop))}
                          className="inline-flex min-h-[32px] items-center gap-1 rounded-lg border border-[#DDE3DA] bg-[#F7F8F5] px-2.5 text-[11px] font-semibold text-[#141E19] hover:bg-[#EEF2EC]"
                        >
                          <Pencil className="h-3 w-3" aria-hidden="true" />
                          {ui.editBtn}
                        </button>

                        {onToggleShopAllowMessages && (
                          <button
                            type="button"
                            onClick={() => handleToggleMessagesClick(shop)}
                            className="inline-flex min-h-[32px] items-center gap-1 rounded-lg border border-[#DDE3DA] bg-white px-2.5 text-[11px] font-semibold text-[#47554E] hover:bg-[#F7F8F5]"
                          >
                            {shop.allowMessages === false ? (
                              <>
                                <MessageSquareOff className="h-3 w-3" aria-hidden="true" />
                                {ui.enableMessagesBtn}
                              </>
                            ) : (
                              <>
                                <MessageCircle className="h-3 w-3 text-[#134E3A]" aria-hidden="true" />
                                {ui.disableMessagesBtn}
                              </>
                            )}
                          </button>
                        )}

                        {isVipActive ? (
                          <span className="inline-flex min-h-[32px] items-center gap-1 rounded-lg border border-[#FCD34D] bg-[#FFFBEB] px-2.5 text-[11px] font-bold text-[#92400E] tabular-nums">
                            <Crown className="h-3 w-3 text-[#D97706]" aria-hidden="true" />
                            {lang === 'sr'
                              ? `VIP baner aktivan · ${shop.vipBannerClicks || 0} klikova`
                              : `VIP active · ${shop.vipBannerClicks || 0} clicks`}
                            {shop.vipBannerExpiresAtIso
                              ? ` (${new Date(shop.vipBannerExpiresAtIso).toLocaleDateString(locale)})`
                              : ''}
                          </span>
                        ) : shop.vipBannerRequested ? (
                          <span className="inline-flex min-h-[32px] items-center gap-1 rounded-lg border border-[#DDD6FE] bg-[#F5F3FF] px-2.5 text-[11px] font-bold text-[#6D28D9]">
                            <Crown className="h-3 w-3" aria-hidden="true" />
                            {lang === 'sr' ? 'VIP zahtev poslat' : 'VIP requested'}
                          </span>
                        ) : (
                          isOwner &&
                          onRequestShopVipBanner &&
                          !isRejected && (
                            <button
                              type="button"
                              disabled={requestingVipId === shop.id}
                              onClick={() => handleRequestVipClick(shop)}
                              className="inline-flex min-h-[32px] items-center gap-1 rounded-lg border border-[#F59E0B]/50 bg-[#FFFBEB] px-2.5 text-[11px] font-bold text-[#92400E] hover:bg-[#FEF3C7] disabled:opacity-50"
                            >
                              <Crown className="h-3 w-3 text-[#D97706]" aria-hidden="true" />
                              {requestingVipId === shop.id
                                ? lang === 'sr'
                                  ? 'Šaljem...'
                                  : 'Sending...'
                                : lang === 'sr'
                                  ? 'Zatraži VIP baner'
                                  : 'Request VIP banner'}
                            </button>
                          )
                        )}

                        {isAdmin && onModerateShopAd && shop.adApprovalStatus !== 'approved' && (
                          <button
                            type="button"
                            disabled={moderatingShopId === shop.id}
                            onClick={() => handleQuickModerate(shop.id, 'approved', 30)}
                            className="inline-flex min-h-[32px] items-center gap-1 rounded-lg bg-[#134E3A] px-2.5 text-[11px] font-semibold text-white hover:bg-[#0F3F2F] disabled:opacity-50"
                          >
                            <Check className="h-3 w-3" aria-hidden="true" />
                            {ui.adminApproveBtn}
                          </button>
                        )}

                        {isAdmin && onModerateShopAd && shop.adApprovalStatus !== 'rejected' && (
                          <button
                            type="button"
                            disabled={moderatingShopId === shop.id}
                            onClick={() => handleQuickModerate(shop.id, 'rejected', 0)}
                            className="inline-flex min-h-[32px] items-center gap-1 rounded-lg border border-[#FCA5A5] bg-white px-2.5 text-[11px] font-semibold text-[#991B1B] hover:bg-[#FEF2F2] disabled:opacity-50"
                          >
                            {ui.adminRejectBtn}
                          </button>
                        )}

                        {confirmDeleteId === shop.id ? (
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => {
                                onDeleteShop(shop.id);
                                setConfirmDeleteId(null);
                              }}
                              className="inline-flex min-h-[32px] items-center gap-1 rounded-lg bg-[#991B1B] px-2.5 text-[11px] font-bold text-white"
                            >
                              {ui.deleteConfirmHint}
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="inline-flex min-h-[32px] items-center rounded-lg border border-[#DDE3DA] bg-white px-2 text-[11px] text-[#47554E]"
                            >
                              <X className="h-3 w-3" aria-hidden="true" />
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(shop.id)}
                            className="inline-flex min-h-[32px] items-center gap-1 rounded-lg border border-[#FCA5A5] bg-white px-2.5 text-[11px] font-semibold text-[#991B1B] hover:bg-[#FEF2F2]"
                          >
                            <Trash2 className="h-3 w-3" aria-hidden="true" />
                            {ui.adminDeleteBtn}
                          </button>
                        )}
                      </div>
                    )}

                    {/* Inline Edit Panel (sponsor panel only) */}
                    {isManageMode && isEditing && (
                      <div className="space-y-2.5 rounded-2xl border border-[#7C3AED]/30 bg-[#F7F8F5] p-3">
                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                          <select
                            value={editSponsorTier}
                            onChange={(e) => setEditSponsorTier(e.target.value as SponsorTier)}
                            className="min-h-[36px] rounded-xl border border-[#DDE3DA] bg-white px-2.5 text-xs font-semibold text-[#141E19]"
                          >
                            {SPONSOR_TIER_ORDER.map((t) => (
                              <option key={t} value={t}>
                                {getSponsorTierLabel(t, lang)}
                              </option>
                            ))}
                          </select>
                          <select
                            value={editSponsorCategory}
                            onChange={(e) => setEditSponsorCategory(e.target.value as SponsorCategory)}
                            className="min-h-[36px] rounded-xl border border-[#DDE3DA] bg-white px-2.5 text-xs font-semibold text-[#141E19]"
                          >
                            {SPONSOR_CATEGORY_ORDER.map((cat) => (
                              <option key={cat} value={cat}>
                                {getSponsorCategoryLabel(cat, lang)}
                              </option>
                            ))}
                          </select>
                        </div>
                        <textarea
                          rows={2}
                          maxLength={240}
                          value={editShortDescription}
                          onChange={(e) => setEditShortDescription(e.target.value)}
                          placeholder={lang === 'sr' ? 'Kratak opis (do 2 rečenice)' : 'Short description (up to 2 sentences)'}
                          className="w-full rounded-xl border border-[#DDE3DA] bg-white px-2.5 py-2 text-xs text-[#141E19] focus:border-[#7C3AED] focus:outline-none"
                        />
                        <input
                          type="text"
                          maxLength={140}
                          value={editMemberBenefit}
                          onChange={(e) => setEditMemberBenefit(e.target.value)}
                          placeholder={lang === 'sr' ? 'Pogodnost za članove (npr. 5% popusta)' : 'Member benefit (e.g. 5% off)'}
                          className="min-h-[36px] w-full rounded-xl border border-[#DDE3DA] bg-white px-2.5 text-xs text-[#141E19]"
                        />
                        <textarea
                          rows={2}
                          maxLength={280}
                          value={editOfferText}
                          onChange={(e) => setEditOfferText(e.target.value)}
                          placeholder={c.shops.editOfferPlaceholder}
                          className="w-full rounded-xl border border-[#DDE3DA] bg-white px-2.5 py-2 text-xs text-[#141E19] focus:border-[#7C3AED] focus:outline-none"
                        />
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="text"
                            maxLength={40}
                            value={editTaxId}
                            onChange={(e) => setEditTaxId(e.target.value)}
                            placeholder={ui.taxIdPrefix}
                            className="min-h-[36px] rounded-xl border border-[#DDE3DA] bg-white px-2.5 font-mono text-xs text-[#141E19]"
                          />
                          <input
                            type="tel"
                            maxLength={40}
                            value={editPhone}
                            onChange={(e) => setEditPhone(e.target.value)}
                            placeholder={ui.phoneLabel}
                            className="min-h-[36px] rounded-xl border border-[#DDE3DA] bg-white px-2.5 text-xs text-[#141E19]"
                          />
                          <input
                            type="text"
                            maxLength={140}
                            value={editAddress}
                            onChange={(e) => setEditAddress(e.target.value)}
                            placeholder={ui.addressLabel}
                            className="min-h-[36px] rounded-xl border border-[#DDE3DA] bg-white px-2.5 text-xs text-[#141E19]"
                          />
                          <input
                            type="email"
                            maxLength={120}
                            value={editContactEmail}
                            onChange={(e) => setEditContactEmail(e.target.value)}
                            placeholder={ui.emailPlaceholder}
                            className="min-h-[36px] rounded-xl border border-[#DDE3DA] bg-white px-2.5 text-xs text-[#141E19]"
                          />
                          <input
                            type="text"
                            maxLength={80}
                            value={editRiver}
                            onChange={(e) => setEditRiver(e.target.value)}
                            placeholder={ui.riverOptionalLabel}
                            className="min-h-[36px] rounded-xl border border-[#DDE3DA] bg-white px-2.5 text-xs text-[#141E19]"
                          />
                          <input
                            type="text"
                            maxLength={300}
                            value={editWebsiteUrl}
                            onChange={(e) => setEditWebsiteUrl(e.target.value)}
                            placeholder={ui.websitePlaceholder}
                            className="min-h-[36px] rounded-xl border border-[#DDE3DA] bg-white px-2.5 text-xs text-[#141E19]"
                          />
                        </div>
                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                          <input
                            type="text"
                            maxLength={300}
                            value={editInstagramUrl}
                            onChange={(e) => setEditInstagramUrl(e.target.value)}
                            placeholder="https://instagram.com/..."
                            className="min-h-[36px] w-full rounded-xl border border-[#DDE3DA] bg-white px-2.5 text-xs text-[#141E19]"
                          />
                          <input
                            type="url"
                            maxLength={300}
                            value={editVideoUrl}
                            onChange={(e) => setEditVideoUrl(e.target.value)}
                            placeholder={ui.videoLinkPlaceholder}
                            className="min-h-[36px] w-full rounded-xl border border-[#DDE3DA] bg-white px-2.5 text-xs text-[#141E19]"
                          />
                        </div>

                        <div className="flex flex-wrap items-center gap-3 text-xs">
                          <label className="inline-flex items-center gap-1.5 font-semibold text-[#5B21B6]">
                            <input
                              type="checkbox"
                              checked={editHasViber}
                              onChange={(e) => setEditHasViber(e.target.checked)}
                            />
                            Viber
                          </label>
                          <label className="inline-flex items-center gap-1.5 font-semibold text-[#15803D]">
                            <input
                              type="checkbox"
                              checked={editHasWhatsApp}
                              onChange={(e) => setEditHasWhatsApp(e.target.checked)}
                            />
                            WhatsApp
                          </label>
                          <label className="inline-flex items-center gap-1.5 text-[#47554E]">
                            <input
                              type="checkbox"
                              checked={editPromoted}
                              onChange={(e) => setEditPromoted(e.target.checked)}
                            />
                            {ui.featuredBadge}
                          </label>
                          <label className="inline-flex items-center gap-1.5 text-[#47554E]">
                            <input
                              type="checkbox"
                              checked={editAllowMessages}
                              onChange={(e) => setEditAllowMessages(e.target.checked)}
                            />
                            {ui.writeSellerBtn}
                          </label>
                          <label className="inline-flex items-center gap-1.5 font-semibold text-[#134E3A]">
                            <input
                              type="checkbox"
                              checked={editShowOnMap}
                              onChange={(e) => setEditShowOnMap(e.target.checked)}
                            />
                            {lang === 'sr' ? 'Prikaži na mapi' : 'Show on map'}
                          </label>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <label className="inline-flex min-h-[34px] cursor-pointer items-center gap-1 rounded-xl border border-[#DDE3DA] bg-white px-2.5 text-xs font-semibold text-[#134E3A]">
                            <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                            {editPhotoBusy
                              ? ui.processingPhoto
                              : editPhotoDataUrl
                                ? ui.changePhotoBtn
                                : ui.addPhotoBtn}
                            <input
                              type="file"
                              accept="image/*"
                              disabled={editPhotoBusy}
                              onChange={(e) => handlePhotoSelect(e, 'edit')}
                              className="sr-only"
                            />
                          </label>
                          {editPhotoDataUrl && (
                            <button
                              type="button"
                              onClick={() => setEditPhotoDataUrl(undefined)}
                              className="min-h-[34px] rounded-xl border border-[#FCA5A5] bg-white px-2.5 text-xs font-semibold text-[#991B1B]"
                            >
                              {ui.removePhotoBtn}
                            </button>
                          )}
                          <div className="ml-auto flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => setEditingShopId(null)}
                              className="min-h-[34px] rounded-xl border border-[#DDE3DA] bg-white px-3 text-xs font-semibold text-[#47554E]"
                            >
                              {ui.closeLabel}
                            </button>
                            <button
                              type="button"
                              disabled={editPhotoBusy}
                              onClick={() => handleSaveEditedOffer(shop.id)}
                              className="min-h-[34px] rounded-xl bg-[#134E3A] px-3 text-xs font-semibold text-white hover:bg-[#0F3F2F]"
                            >
                              {c.shops.saveOfferBtn}
                            </button>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Card Footer: Legal Disclaimer + DSA Report Button */}
                    <div className="flex items-end justify-between gap-2 border-t border-[#EEF2EC] pt-2.5">
                      <p className="text-[10px] leading-snug text-[#6B7A72]">
                        {ui.cardDisclaimer}
                      </p>
                      <button
                        type="button"
                        onClick={() => handleOpenReportModal(shop)}
                        className="inline-flex shrink-0 items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold text-[#991B1B] hover:bg-[#FEF2F2]"
                      >
                        <Flag className="h-3 w-3" aria-hidden="true" />
                        {ui.reportBtn}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Dedicated Google Ads (AdSense) Slot at the very bottom */}
      <SponsorBannerSlot
        banners={sponsorBanners}
        activeCountryCode={activeCountryCode}
        googleAdsOnly
        isAdmin={isAdmin}
        onOpenAdmin={onOpenAdmin}
      />

      {/* Rules Modal (Quick read from Legal Confirmation box) */}
      {rulesModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-xs sm:items-center sm:p-4"
          onClick={() => setRulesModalOpen(false)}
        >
          <div
            className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-3xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-[#EEF2EC] pb-3">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-[#134E3A]" aria-hidden="true" />
                <h2 className="font-display text-base font-bold text-[#141E19]">
                  {ui.rulesBarTitle}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setRulesModalOpen(false)}
                aria-label={ui.closeLabel}
                className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-xl text-[#5C6B63] hover:bg-[#F7F8F5]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <ul className="space-y-2 text-xs leading-relaxed text-[#3F4D45]">
              {ui.rulesItems.map((line, idx) => (
                <li key={idx}>{line}</li>
              ))}
            </ul>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  toggleRulesAccepted(true);
                  setRulesModalOpen(false);
                }}
                className="min-h-[40px] rounded-xl bg-[#134E3A] px-4 text-xs font-semibold text-white hover:bg-[#0F3F2F]"
              >
                {ui.okBtn}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Report Company Ad Modal (DSA Notice & Action) */}
      {reportModalShop && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-xs sm:items-center sm:p-4"
          onClick={() => setReportModalShop(null)}
        >
          <div
            className="w-full max-w-md rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-3xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-[#EEF2EC] pb-3">
              <div>
                <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#991B1B]">
                  <Flag className="h-3.5 w-3.5" aria-hidden="true" />
                  {ui.reportModalTitle}
                </p>
                <h2 className="mt-0.5 font-display text-base font-bold text-[#141E19]">
                  {reportModalShop.name}
                </h2>
                {reportModalShop.taxId && (
                  <p className="font-mono text-[11px] text-[#5C6B63]">
                    {ui.taxIdPrefix}: {reportModalShop.taxId}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setReportModalShop(null)}
                aria-label={ui.closeLabel}
                className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-xl text-[#5C6B63] hover:bg-[#F7F8F5]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {reportSuccess ? (
              <div className="space-y-3">
                <div className="flex items-start gap-2 rounded-2xl border border-[#A7F3D0] bg-[#ECFDF5] p-3 text-xs font-semibold text-[#065F46]">
                  <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{reportSuccess}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setReportModalShop(null)}
                  className="min-h-[42px] w-full rounded-xl bg-[#134E3A] text-xs font-semibold text-white"
                >
                  {ui.okBtn}
                </button>
              </div>
            ) : reportModalShop.isBuiltin || reportModalShop.ownerId === 'local' ? (
              <div className="space-y-3">
                <p className="text-xs text-[#47554E]">{ui.reportEmailFallback}:</p>
                <a
                  href={`mailto:${SUPER_ADMIN_EMAIL}?subject=${encodeURIComponent(
                    `Prijava oglasa firme: ${reportModalShop.name}`
                  )}`}
                  className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl bg-[#991B1B] px-4 text-xs font-semibold text-white"
                >
                  <Mail className="h-4 w-4" aria-hidden="true" />
                  {SUPER_ADMIN_EMAIL}
                </a>
              </div>
            ) : !isSignedIn ? (
              <div className="space-y-3">
                <p className="text-xs text-[#47554E]">{ui.reportSignInPrompt}</p>
                <button
                  type="button"
                  onClick={() => {
                    setReportModalShop(null);
                    onSignIn?.();
                  }}
                  className="min-h-[42px] w-full rounded-xl bg-[#134E3A] text-xs font-semibold text-white"
                >
                  {ui.signInToMessage}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmitReport} className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-[#47554E]">
                    {ui.reportReasonLabel}
                  </label>
                  <div className="mt-1.5 space-y-1.5">
                    {(
                      [
                        'lazna_firma',
                        'obmanjujuca_ponuda',
                        'zabranjena_oprema',
                        'drugo',
                      ] as ShopAdReportReason[]
                    ).map((reasonKey) => (
                      <label
                        key={reasonKey}
                        className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold cursor-pointer ${
                          reportReason === reasonKey
                            ? 'border-[#991B1B] bg-[#FEF2F2] text-[#991B1B]'
                            : 'border-[#DDE3DA] bg-[#F7F8F5] text-[#141E19]'
                        }`}
                      >
                        <input
                          type="radio"
                          name="shopReportReason"
                          checked={reportReason === reasonKey}
                          onChange={() => setReportReason(reasonKey)}
                          className="accent-[#991B1B]"
                        />
                        <span>{ui.reportReasons[reasonKey]}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <textarea
                  rows={3}
                  maxLength={500}
                  value={reportDetails}
                  onChange={(e) => setReportDetails(e.target.value)}
                  placeholder={ui.reportDetailsPlaceholder}
                  className="w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 py-2 text-xs text-[#141E19] focus:border-[#991B1B] focus:bg-white focus:outline-none"
                />

                {reportError && (
                  <p className="text-xs font-semibold text-[#991B1B]">{reportError}</p>
                )}

                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setReportModalShop(null)}
                    className="min-h-[40px] rounded-xl border border-[#DDE3DA] bg-white px-4 text-xs font-semibold text-[#47554E]"
                  >
                    {ui.closeLabel}
                  </button>
                  <button
                    type="submit"
                    disabled={reportBusy}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#991B1B] px-4 text-xs font-semibold text-white hover:bg-[#7F1D1D] disabled:opacity-60"
                  >
                    <Flag className="h-3.5 w-3.5" aria-hidden="true" />
                    {reportBusy ? ui.reportSubmittingBtn : ui.reportSubmitBtn}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Direct Messages to Company Modal */}
      {msgModalShop && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-xs sm:items-center sm:p-4"
          onClick={() => setMsgModalShop(null)}
        >
          <div
            className="flex max-h-[88vh] w-full max-w-lg flex-col rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-[#DDE3DA] px-5 py-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#7C3AED]">
                  {ui.messagesModalTitle}
                </p>
                <h2 className="mt-0.5 font-display text-base font-bold text-[#141E19]">
                  {msgModalShop.name}
                </h2>
                <p className="text-xs text-[#5C6B63]">
                  {[msgModalShop.city, msgModalShop.river, msgModalShop.phone]
                    .filter(Boolean)
                    .join(' · ')}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setMsgModalShop(null)}
                aria-label={ui.closeLabel}
                className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl text-[#5C6B63] hover:bg-[#F7F8F5]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {currentUserId && msgModalShop.ownerId === currentUserId && (
              <div className="border-b border-[#EEF2EC] bg-[#F7F8F5] px-5 py-2.5 text-xs text-[#6D28D9]">
                {ui.sellerInboxHint}
              </div>
            )}

            <div className="flex-1 space-y-2.5 overflow-y-auto px-5 py-4">
              {activeThreadMessages.length === 0 ? (
                <p className="rounded-xl border border-dashed border-[#DDE3DA] bg-[#F7F8F5] p-4 text-center text-xs text-[#5C6B63]">
                  {ui.messagesEmpty}
                </p>
              ) : (
                activeThreadMessages.map((msg) => {
                  const isMine = Boolean(
                    (currentUserId && msg.senderId === currentUserId) ||
                      (!currentUserId && msg.senderId === 'local')
                  );
                  return (
                    <div
                      key={msg.id}
                      className={`rounded-2xl px-3.5 py-2.5 text-xs ${
                        isMine
                          ? 'ml-8 bg-[#7C3AED] text-white'
                          : 'mr-8 border border-[#DDE3DA] bg-[#F7F8F5] text-[#141E19]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-[11px] opacity-80">
                        <span className="font-bold">{msg.senderName}</span>
                        <span>{msg.createdAtLabel || ''}</span>
                      </div>
                      <p className="mt-1 whitespace-pre-line break-words text-sm leading-relaxed">
                        {msg.message}
                      </p>
                      {msg.senderContact && (
                        <p className="mt-1 font-mono text-[11px] opacity-90">{msg.senderContact}</p>
                      )}
                    </div>
                  );
                })
              )}
            </div>

            <div className="border-t border-[#DDE3DA] p-4">
              {msgModalShop.allowMessages === false &&
              !isAdmin &&
              !(currentUserId && msgModalShop.ownerId === currentUserId) ? (
                <div className="flex items-center justify-center gap-2 rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-4 py-3 text-xs font-semibold text-[#5C6B63]">
                  <MessageSquareOff className="h-4 w-4" aria-hidden="true" />
                  <span>{ui.messagesDisabledBadge}</span>
                </div>
              ) : !isSignedIn && msgModalShop.ownerId !== 'local' ? (
                <button
                  type="button"
                  onClick={() => {
                    setMsgModalShop(null);
                    onSignIn?.();
                  }}
                  className="min-h-[44px] w-full rounded-xl bg-[#7C3AED] px-4 text-xs font-semibold text-white hover:bg-[#6D28D9]"
                >
                  {ui.signInToMessage}
                </button>
              ) : (
                <form onSubmit={handleSendMessageSubmit} className="space-y-2.5">
                  {currentUserId &&
                    msgModalShop.ownerId === currentUserId &&
                    participantOptions.length > 0 && (
                      <div>
                        <label className="block text-[11px] font-semibold text-[#5C6B63]">
                          {ui.replyToBuyerLabel}
                        </label>
                        <select
                          value={selectedParticipantId}
                          onChange={(e) => setSelectedParticipantId(e.target.value)}
                          className="mt-1 min-h-[38px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs font-semibold text-[#141E19]"
                        >
                          {participantOptions.map((opt) => (
                            <option key={opt.id} value={opt.id}>
                              {opt.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}

                  <input
                    type="text"
                    maxLength={80}
                    value={msgContact}
                    onChange={(e) => setMsgContact(e.target.value)}
                    placeholder={ui.contactOptPlaceholder}
                    className="min-h-[40px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs text-[#141E19] focus:border-[#7C3AED] focus:bg-white focus:outline-none"
                  />

                  <div className="flex gap-2">
                    <input
                      type="text"
                      required
                      maxLength={500}
                      value={msgText}
                      onChange={(e) => setMsgText(e.target.value)}
                      placeholder={ui.messagePlaceholder}
                      className="min-h-[44px] flex-1 rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3.5 text-sm text-[#141E19] focus:border-[#7C3AED] focus:bg-white focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={msgSending}
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#7C3AED] px-4 text-xs font-semibold text-white hover:bg-[#6D28D9] disabled:opacity-60 whitespace-nowrap shrink-0"
                    >
                      <Send className="h-3.5 w-3.5" aria-hidden="true" />
                      {msgSending ? ui.sendingMsgBtn : ui.sendMsgBtn}
                    </button>
                  </div>

                  {msgError && <p className="text-xs font-semibold text-[#991B1B]">{msgError}</p>}
                </form>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Photo Lightbox Modal */}
      {lightboxPhoto && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          onClick={() => setLightboxPhoto(null)}
        >
          <div
            className="relative max-h-[90vh] max-w-3xl overflow-hidden rounded-2xl bg-white shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#DDE3DA] px-4 py-3">
              <span className="truncate pr-4 text-sm font-bold text-[#141E19]">
                {lightboxPhoto.title}
              </span>
              <button
                type="button"
                onClick={() => setLightboxPhoto(null)}
                className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl border border-[#DDE3DA] text-[#141E19] hover:bg-[#F7F8F5]"
                aria-label={ui.closeLabel}
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <img
              src={lightboxPhoto.src}
              alt={lightboxPhoto.title}
              referrerPolicy="no-referrer"
              className="max-h-[78vh] w-full bg-[#141E19] object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
};
