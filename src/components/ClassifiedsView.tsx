import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpDown,
  Award,
  Camera,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Clock,
  Copy,
  Crown,
  Edit3,
  ExternalLink,
  Eye,
  Flag,
  Globe2,
  HeartHandshake,
  Image as ImageIcon,
  Layers,
  Loader2,
  LocateFixed,
  Lock,
  Mail,
  MapPin,
  MessageCircle,
  PauseCircle,
  Phone,
  PlayCircle,
  Plus,
  RefreshCw,
  RotateCcw,
  Scale,
  Search,
  Send,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Star,
  Store,
  Tag,
  Trash2,
  Truck,
  UserCheck,
  X,
} from 'lucide-react';
import { useEnabledCountries } from '../context/EnabledCountriesContext';
import {
  EUROPEAN_COUNTRIES,
  getCountryFlag,
  getLocalizedCountryName,
} from '../data/europeanCountries';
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
  ClassifiedAd,
  ClassifiedAdCategory,
  ClassifiedAdReportReason,
  ClassifiedAdType,
  ClassifiedCondition,
  ClassifiedCurrency,
  ClassifiedDeliveryMethod,
  ClassifiedMessage,
  ClassifiedTechnique,
  CommercialWater,
  LangRecord,
  LanguageCode,
  TackleShop,
} from '../types/fishing';
import { compressImageFile } from '../utils/imageUtils';
import { normalizeWebsiteUrl } from '../utils/mediaUtils';
import { containsPhoneNumber, maskPhoneNumber } from '../utils/billingUtils';
import { CommercialWaterClassifiedsFooterCard } from './CommercialWaterPromoStrip';
import { PhotoUploadButtons } from './PhotoUploadButtons';

interface ClassifiedsViewProps {
  ads: ClassifiedAd[];
  crossCountryAds?: ClassifiedAd[];
  shops?: TackleShop[];
  commercialWaters?: CommercialWater[];
  onOpenCommercialWaters?: (waterId?: string) => void;
  onOpenSponsorsTab?: () => void;
  currentUserId?: string;
  isSignedIn: boolean;
  isAdmin: boolean;
  activeCountryCode?: string;
  myRegion?: string;
  onChangeMyRegion?: (region: string) => void;
  sponsorFilter?: { id: string; name: string; ownerId?: string } | null;
  onClearSponsorFilter?: () => void;
  messagesByAd?: Record<string, ClassifiedMessage[]>;
  onSignIn: () => void;
  onCreateAd: (
    ad: Omit<
      ClassifiedAd,
      'id' | 'ownerId' | 'authorName' | 'isActive' | 'legalDeclarationAtIso' | 'createdAtIso' | 'createdAtLabel'
    >
  ) => Promise<void>;
  onUpdateAd: (
    adId: string,
    patch: {
      adType: ClassifiedAdType;
      category?: ClassifiedAdCategory;
      brand?: string;
      technique?: ClassifiedTechnique;
      condition?: ClassifiedCondition;
      priceNegotiable?: boolean;
      tradePossible?: boolean;
      deliveryMethod?: ClassifiedDeliveryMethod;
      rodLength?: string;
      castingWeight?: string;
      reelSize?: string;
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
      rulesAccepted: boolean;
      legalDeclarationAccepted: boolean;
    }
  ) => Promise<void>;
  onToggleAdActive: (ad: ClassifiedAd) => Promise<void>;
  onRenewAd?: (ad: ClassifiedAd) => Promise<void>;
  onRateSeller?: (ad: ClassifiedAd, stars: number) => Promise<void>;
  onModerateAd?: (adId: string, status: ApprovalStatus) => Promise<void>;
  onDeleteAd: (adId: string) => Promise<void>;
  onReportAd?: (
    ad: ClassifiedAd,
    payload: { reason: ClassifiedAdReportReason; details?: string }
  ) => Promise<void>;
  onSubscribeMessages?: (ad: ClassifiedAd) => () => void;
  onSendMessage?: (
    ad: ClassifiedAd,
    payload: { message: string; senderContact?: string; participantId?: string }
  ) => Promise<void>;
  hasPremiumAccess?: boolean;
  onRequirePremium?: (reason: string) => void;
}

interface LegalCopy {
  rulesToggle: string;
  rulesHeading: string;
  rulesPlatform: string;
  rulesProhibited: string;
  rulesResponsibility: string;
  rulesGdpr: string;
  rulesDsa: string;
  checkboxTitle: string;
  checkboxLabel: string;
  checkboxSubnote: string;
  errLegalRequired: string;
  errProhibitedGear: string;
  adDisclaimer: string;
  verifiedDeclarationBadge: string;
  buyerSafetyNotice: string;
  reportAdBtn: string;
  reportModalTitle: string;
  reportModalDesc: string;
  reportReasonLabel: string;
  reportReasons: [string, string, string, string];
  reportDetailsPlaceholder: string;
  reportSendEmailBtn: string;
  reportCopyBtn: string;
  reportCopiedNotice: string;
}

const LEGAL_COPY: LangRecord<LegalCopy> = {
  sr: {
    rulesToggle: 'Pravila oglašavanja i zakonska zaštita (ZET / DSA / GDPR)',
    rulesHeading: 'Pravni okvir i uslovi korišćenja oglasne table Euro Fish Hub',
    rulesPlatform:
      'Status posrednika (Zakon o elektronskoj trgovini / EU DSA): Euro Fish Hub je isključivo elektronska oglasna tabla i ne učestvuje u kupoprodaji, naplati, isporuci niti ugovaranju između korisnika.',
    rulesProhibited:
      'Zabranjeni oglasi (Zakon o zaštiti ribljeg fonda i Krivični zakonik): Strogo je zabranjeno oglašavanje nezakonitih sredstava za ribolov (mreže stajaćice, bubnjevi, samice, elektro-agregati, osti/harpuni za slatke vode, eksplozivna i hemijska sredstva), ukradene robe, falsifikata i zaštićenih vrsta ribe.',
    rulesResponsibility:
      'Odgovornost oglašivača (Zakon o oglašavanju): Oglašivač garantuje zakonito poreklo opreme i autentičnost fotografija te snosi punu materijalnu, prekršajnu i krivičnu odgovornost za tačnost i sadržaj oglasa.',
    rulesGdpr:
      'Zaštita podataka (ZZPL / GDPR): Objavom oglasa dajete saglasnost za javni prikaz unetog telefona i mesta dok je oglas aktivan. Oglas i kontakt podatke možete pauzirati ili trajno obrisati u svakom trenutku.',
    rulesDsa:
      'Prijava i uklanjanje spornog sadržaja (Notice & Action): Svaki korisnik može prijaviti nezakonit ili sumnjiv oglas klikom na dugme „Prijavi“ na dnu oglasa; administracija uklanja sporne oglase po prijavi.',
    checkboxTitle: 'Obavezna pravna potvrda pre objave oglasa',
    checkboxLabel:
      'Potvrđujem da je oprema legalna (nije ukradena niti zabranjena zakonom), garantujem verodostojnost slike i prihvatam punu odgovornost za tačnost oglasa.',
    checkboxSubnote:
      'Razumem da je Euro Fish Hub isključivo oglasna tabla koja ne učestvuje u kupoprodaji i dajem saglasnost za javni prikaz mog broja telefona dok je oglas aktivan (mogu ga obrisati u svakom trenutku).',
    errLegalRequired:
      'Moraš štiklirati obavezno polje potvrde o legalnosti opreme, verodostojnosti slike i punoj odgovornosti pre objave oglasa.',
    errProhibitedGear:
      'Oglas sadrži pojam povezan sa zakonom zabranjenim krivolovačkim alatom. Oglašavanje nelegalnih sredstava za ribolov je strogo zabranjeno.',
    adDisclaimer:
      'Euro Fish Hub je isključivo oglasna tabla i ne učestvuje u kupoprodaji. Za tačnost oglasa, poreklo i ispravnost opreme odgovara isključivo oglašivač.',
    verifiedDeclarationBadge: 'Oglašivač potvrdio legalnost i odgovornost',
    buyerSafetyNotice:
      'Euro Fish Hub je isključivo oglasna tabla i ne učestvuje u kupoprodaji. Savet: proverite opremu lično i ne uplaćujte novac unapred nepoznatim osobama.',
    reportAdBtn: 'Prijavi oglas',
    reportModalTitle: 'Prijava spornog ili nezakonitog oglasa (DSA)',
    reportModalDesc:
      'Ukoliko sumnjate na nezakonitu opremu, ukradenu robu, lažnu fotografiju ili prevaru, pošaljite prijavu administraciji radi provere i uklanjanja oglasa.',
    reportReasonLabel: 'Razlog prijave',
    reportReasons: [
      'Zabranjena / krivolovačka oprema',
      'Sumnja na ukradenu robu ili falsifikat',
      'Lažna fotografija ili obmanjujući oglas',
      'Drugo kršenje zakona ili pravila',
    ],
    reportDetailsPlaceholder: 'Ukratko opišite razlog prijave (opciono)...',
    reportSendEmailBtn: 'Pošalji prijavu emailom',
    reportCopyBtn: 'Kopiraj tekst prijave',
    reportCopiedNotice: 'Tekst prijave je kopiran. Možete ga poslati administraciji.',
  },
  en: {
    rulesToggle: 'Classifieds Rules & Legal Protection (DSA / e-Commerce / GDPR)',
    rulesHeading: 'Euro Fish Hub Classifieds Legal Notice & Compliance',
    rulesPlatform:
      'Intermediary Status (EU Digital Services Act / e-Commerce): Euro Fish Hub acts strictly as a classifieds noticeboard and does not participate in sales, payments, shipping, or negotiations.',
    rulesProhibited:
      'Prohibited Items: Illegal poaching gear (gillnets, electrofishing devices, explosives, illegal traps/spears), stolen property, counterfeits, and protected wildlife are strictly prohibited.',
    rulesResponsibility:
      'Advertiser Liability: The poster warrants lawful ownership and photo authenticity and assumes full civil and criminal liability for the accuracy and legality of the listing.',
    rulesGdpr:
      'Data Privacy (GDPR): By posting, you consent to publicly displaying your phone number and city while the ad is active. You may pause or delete your ad at any time.',
    rulesDsa:
      'Notice & Action (DSA): Any user can report unlawful or fraudulent listings via the Report button on every ad for prompt moderation review.',
    checkboxTitle: 'Mandatory Legal Declaration Before Publishing',
    checkboxLabel:
      'I confirm that the equipment is legal (not stolen or prohibited by law), guarantee the authenticity of the photos, and accept full responsibility for the accuracy of this ad.',
    checkboxSubnote:
      'I acknowledge that Euro Fish Hub is strictly a classifieds board and does not participate in transactions, and I consent to publicly displaying my phone number while the ad is active.',
    errLegalRequired:
      'You must check the mandatory legal declaration confirming legality, photo authenticity, and full responsibility before publishing.',
    errProhibitedGear:
      'Your ad mentions equipment associated with illegal fishing/poaching gear. Advertising unlawful fishing devices is strictly prohibited.',
    adDisclaimer:
      'Euro Fish Hub is strictly a classifieds board and does not participate in any purchase or sale. The advertiser bears sole responsibility for ad accuracy and item legality.',
    verifiedDeclarationBadge: 'Advertiser declared legality & liability',
    buyerSafetyNotice:
      'Euro Fish Hub is strictly a classifieds board and does not participate in transactions. Inspect gear in person and avoid sending advance payments to strangers.',
    reportAdBtn: 'Report ad',
    reportModalTitle: 'Report Illegal or Suspicious Listing (DSA)',
    reportModalDesc:
      'If you suspect unlawful fishing gear, stolen property, fake photos, or fraud, submit a Notice & Action report for moderation review.',
    reportReasonLabel: 'Reason for report',
    reportReasons: [
      'Illegal / poaching equipment',
      'Suspected stolen goods or counterfeit',
      'Fake photo or misleading listing',
      'Other legal or policy violation',
    ],
    reportDetailsPlaceholder: 'Briefly describe the issue (optional)...',
    reportSendEmailBtn: 'Send report by email',
    reportCopyBtn: 'Copy report text',
    reportCopiedNotice: 'Report details copied to clipboard.',
  },
  de: {
    rulesToggle: 'Anzeigenregeln & Rechtlicher Schutz (DSA / DSGVO)',
    rulesHeading: 'Rechtliche Hinweise der Euro Fish Hub Kleinanzeigen',
    rulesPlatform:
      'Vermittlerstatus (EU-DSA): Euro Fish Hub ist ausschließlich eine Kleinanzeigen-Pinnwand und beteiligt sich weder am Kaufvertrag noch an Zahlung oder Versand.',
    rulesProhibited:
      'Verbotene Artikel: Illegales Fanggerät (Stellnetze, Elektrofischereigeräte, Sprengstoffe), Diebesgut, Fälschungen und geschützte Arten sind streng verboten.',
    rulesResponsibility:
      'Haftung des Inserenten: Der Inserent garantiert die rechtmäßige Herkunft sowie die Echtheit der Fotos und übernimmt die volle Verantwortung für die Richtigkeit der Anzeige.',
    rulesGdpr:
      'Datenschutz (DSGVO): Mit der Veröffentlichung stimmen Sie der öffentlichen Anzeige Ihrer Telefonnummer und Stadt zu, solange die Anzeige aktiv ist.',
    rulesDsa:
      'Meldeverfahren (DSA): Verdächtige oder rechtswidrige Anzeigen können über die Schaltfläche „Melden“ gemeldet werden.',
    checkboxTitle: 'Pflichterklärung vor der Veröffentlichung',
    checkboxLabel:
      'Ich bestätige, dass die Ausrüstung legal ist, garantiere die Echtheit der Fotos und übernehme die volle Verantwortung für die Richtigkeit der Anzeige.',
    checkboxSubnote:
      'Ich erkenne an, dass Euro Fish Hub ausschließlich eine Kleinanzeigen-Plattform ist und nicht am Kauf/Verkauf beteiligt ist.',
    errLegalRequired:
      'Bitte bestätigen Sie vor der Veröffentlichung das Pflichtfeld zur Legalität, Bildauthentizität und vollen Verantwortung.',
    errProhibitedGear:
      'Die Anzeige enthält Begriffe zu gesetzlich verbotenem Fanggerät. Das Inserieren illegaler Fangmittel ist untersagt.',
    adDisclaimer:
      'Euro Fish Hub ist ausschließlich eine Kleinanzeigen-Plattform und beteiligt sich nicht am Kauf oder Verkauf. Die volle Verantwortung trägt der Inserent.',
    verifiedDeclarationBadge: 'Legalität & Haftung vom Inserenten bestätigt',
    buyerSafetyNotice:
      'Euro Fish Hub beteiligt sich nicht am Kauf/Verkauf. Prüfen Sie die Ware persönlich und vermeiden Sie Vorkasse an Unbekannte.',
    reportAdBtn: 'Melden',
    reportModalTitle: 'Rechtswidrige Anzeige melden (DSA)',
    reportModalDesc:
      'Melden Sie illegale Ausrüstung, Diebesgut, falsche Fotos oder Betrugsverdacht zur Prüfung.',
    reportReasonLabel: 'Grund der Meldung',
    reportReasons: [
      'Illegales Fanggerät / Wilderei',
      'Verdacht auf Diebesgut oder Fälschung',
      'Falsches Foto oder Irreführung',
      'Sonstiger Rechtsverstoß',
    ],
    reportDetailsPlaceholder: 'Kurze Beschreibung (optional)...',
    reportSendEmailBtn: 'Per E-Mail melden',
    reportCopyBtn: 'Meldung kopieren',
    reportCopiedNotice: 'Meldungstext wurde kopiert.',
  },
  sk: {
    rulesToggle: 'Pravidlá inzercie a právna ochrana (DSA / GDPR)',
    rulesHeading: 'Právne podmienky inzertnej tabule Euro Fish Hub',
    rulesPlatform:
      'Postavenie platformy (DSA): Euro Fish Hub je výhradne inzertná tabuľa a nezúčastňuje sa kúpy, predaja ani platieb.',
    rulesProhibited:
      'Zakázané predmety: Pytliacke náčinie (siete, elektroagregáty, výbušniny), kradnutý tovar a falzifikáty sú prísne zakázané.',
    rulesResponsibility:
      'Zodpovednosť inzerenta: Inzerent ručí za legálny pôvod výbavy, pravosť fotografií a nesie plnú zodpovednosť za správnosť inzerátu.',
    rulesGdpr:
      'Ochrana údajov (GDPR): Zverejnením súhlasíte so zobrazením telefónneho čísla a mesta počas aktivity inzerátu.',
    rulesDsa:
      'Nahlásenie obsahu (DSA): Sporné alebo nezákonné inzeráty môžete nahlásiť tlačidlom „Nahlásiť“.',
    checkboxTitle: 'Povinné právne potvrdenie pred zverejnením',
    checkboxLabel:
      'Potvrdzujem, že výbava je legálna, garantujem pravosť fotografií a preberám plnú zodpovednosť za správnosť inzerátu.',
    checkboxSubnote:
      'Beriem na vedomie, že Euro Fish Hub je výhradne inzertná tabuľa a nezúčastňuje sa kúpy ani predaja.',
    errLegalRequired:
      'Pred zverejnením musíte zaškrtnúť povinné potvrdenie o legálnosti, pravosti fotografií a zodpovednosti.',
    errProhibitedGear:
      'Inzerát obsahuje zakázané pytliacke vybavenie. Zverejňovanie nelegálneho náčinia je zakázané.',
    adDisclaimer:
      'Euro Fish Hub je výhradne inzertná tabuľa a nezúčastňuje sa kúpy ani predaja. Plnú zodpovednosť nesie výlučne inzerent.',
    verifiedDeclarationBadge: 'Inzerent potvrdil legálnosť a zodpovednosť',
    buyerSafetyNotice:
      'Euro Fish Hub nezastupuje kupujúceho ani predávajúceho. Výbavu si skontrolujte osobne a neposielajte zálohy neznámym osobám.',
    reportAdBtn: 'Nahlásiť',
    reportModalTitle: 'Nahlásiť nezákonný inzerát (DSA)',
    reportModalDesc: 'Nahláste nelegálnu výbavu, podozrenie z krádeže alebo falošnú fotografiu.',
    reportReasonLabel: 'Dôvod nahlásenia',
    reportReasons: [
      'Nelegálne / pytliacke vybavenie',
      'Podozrenie na kradnutý tovar',
      'Falošná fotografia alebo podvod',
      'Iné porušenie zákona',
    ],
    reportDetailsPlaceholder: 'Stručný popis (voliteľné)...',
    reportSendEmailBtn: 'Odoslať e-mailom',
    reportCopyBtn: 'Kopírovať hlásenie',
    reportCopiedNotice: 'Text hlásenia bol skopírovaný.',
  },
  hu: {
    rulesToggle: 'Hirdetési szabályzat és jogi védelem (DSA / GDPR)',
    rulesHeading: 'Euro Fish Hub apróhirdetési jogi nyilatkozat',
    rulesPlatform:
      'Közvetítői státusz (DSA): Az Euro Fish Hub kizárólag hirdetőtábla, nem vesz részt az adásvételben, fizetésben vagy szállításban.',
    rulesProhibited:
      'Tiltott eszközök: Orvhalász eszközök (hálók, elektromos halászgépek), lopott felszerelés és hamisítványok hirdetése szigorúan tilos.',
    rulesResponsibility:
      'Hirdető felelőssége: A hirdető garantálja a felszerelés legális eredetét és a fotók valódiságát, és teljes felelősséget vállal a hirdetés tartalmáért.',
    rulesGdpr:
      'Adatvédelem (GDPR): A feladással hozzájárulsz a telefonszám és város nyilvános megjelenítéséhez a hirdetés aktivitása alatt.',
    rulesDsa:
      'Bejelentés (DSA): Jogellenes vagy gyanús hirdetés bármikor jelenthető a „Jelentés“ gombbal.',
    checkboxTitle: 'Kötelező jogi nyilatkozat közzététel előtt',
    checkboxLabel:
      'Igazolom, hogy a felszerelés legális, garantálom a képek valódiságát, és teljes felelősséget vállalok a hirdetés pontosságáért.',
    checkboxSubnote:
      'Tudomásul veszem, hogy az Euro Fish Hub kizárólag hirdetőtábla és nem vesz részt az adásvételben.',
    errLegalRequired:
      'Közzététel előtt kötelező bepipálni a legalitásról, képek valódiságáról és felelősségről szóló nyilatkozatot.',
    errProhibitedGear:
      'A hirdetés tiltott orvhalász eszközhöz kapcsolódó kifejezést tartalmaz. Illegális eszközök hirdetése tilos.',
    adDisclaimer:
      'Az Euro Fish Hub kizárólag hirdetőtábla és nem vesz részt az adásvételben. A hirdetés pontosságáért kizárólag a hirdető felel.',
    verifiedDeclarationBadge: 'Hirdető igazolta a legalitást és felelősséget',
    buyerSafetyNotice:
      'Az Euro Fish Hub nem vesz részt az adásvételben. Személyesen ellenőrizd a felszerelést, és ne utalj előre ismeretleneknek.',
    reportAdBtn: 'Jelentés',
    reportModalTitle: 'Jogellenes hirdetés jelentése (DSA)',
    reportModalDesc: 'Jelentsd az illegális eszközt, lopott árut, hamis fotót vagy csalás gyanúját.',
    reportReasonLabel: 'Jelentés oka',
    reportReasons: [
      'Tiltott / orvhalász eszköz',
      'Lopott termék vagy hamisítvány gyanúja',
      'Hamis fotó vagy megtévesztés',
      'Egyéb jogsértés',
    ],
    reportDetailsPlaceholder: 'Rövid leírás (opcionális)...',
    reportSendEmailBtn: 'Küldés e-mailben',
    reportCopyBtn: 'Szöveg másolása',
    reportCopiedNotice: 'A bejelentés szövege vágólapra másolva.',
  },
  fr: {
    rulesToggle: 'Règles & Protection juridique (DSA / RGPD)',
    rulesHeading: 'Mentions légales des petites annonces Euro Fish Hub',
    rulesPlatform:
      'Statut d’hébergeur (DSA) : Euro Fish Hub est exclusivement un tableau d’annonces et ne participe ni à l’achat, ni à la vente, ni au paiement.',
    rulesProhibited:
      'Articles interdits : Engins de braconnage (filets illégaux, pêche électrique), biens volés et contrefaçons sont strictement interdits.',
    rulesResponsibility:
      'Responsabilité de l’annonceur : L’annonceur garantit l’origine légale du matériel et l’authenticité des photos et assume l’entière responsabilité de l’annonce.',
    rulesGdpr:
      'Confidentialité (RGPD) : En publiant, vous acceptez l’affichage public de votre téléphone et ville tant que l’annonce est active.',
    rulesDsa:
      'Signalement (DSA) : Toute annonce illicite peut être signalée via le bouton « Signaler ».',
    checkboxTitle: 'Déclaration légale obligatoire avant publication',
    checkboxLabel:
      'Je confirme que le matériel est légal, je garantis l’authenticité des photos et j’assume l’entière responsabilité de l’exactitude de l’annonce.',
    checkboxSubnote:
      'Je reconnais qu’Euro Fish Hub est exclusivement un tableau d’annonces et ne participe pas aux transactions.',
    errLegalRequired:
      'Vous devez cocher la déclaration obligatoire de légalité, d’authenticité des photos et de responsabilité avant de publier.',
    errProhibitedGear:
      'L’annonce mentionne un engin de pêche illégal. La publication de matériel prohibé est strictement interdite.',
    adDisclaimer:
      'Euro Fish Hub est exclusivement un tableau d’annonces et ne participe ni à l’achat ni à la vente. L’annonceur est seul responsable.',
    verifiedDeclarationBadge: 'Légalité & responsabilité confirmées',
    buyerSafetyNotice:
      'Euro Fish Hub ne participe pas aux transactions. Vérifiez le matériel en personne et évitez les paiements anticipés.',
    reportAdBtn: 'Signaler',
    reportModalTitle: 'Signaler une annonce illicite (DSA)',
    reportModalDesc: 'Signalez un matériel interdit, un bien volé, une fausse photo ou une fraude.',
    reportReasonLabel: 'Motif du signalement',
    reportReasons: [
      'Matériel illégal / braconnage',
      'Suspicion de vol ou contrefaçon',
      'Fausse photo ou annonce trompeuse',
      'Autre infraction légale',
    ],
    reportDetailsPlaceholder: 'Détails supplémentaires (optionnel)...',
    reportSendEmailBtn: 'Envoyer par e-mail',
    reportCopyBtn: 'Copier le signalement',
    reportCopiedNotice: 'Texte du signalement copié.',
  },
  es: {
    rulesToggle: 'Normas y protección legal (DSA / RGPD)',
    rulesHeading: 'Aviso legal del tablón de anuncios Euro Fish Hub',
    rulesPlatform:
      'Estado de intermediario (DSA): Euro Fish Hub es exclusivamente un tablón de anuncios y no participa en la compraventa, pago ni envío.',
    rulesProhibited:
      'Artículos prohibidos: Artes ilegales (redes prohibidas, pesca eléctrica), objetos robados y falsificaciones están estrictamente prohibidos.',
    rulesResponsibility:
      'Responsabilidad del anunciante: El anunciante garantiza la legalidad del equipo y la autenticidad de las fotos y asume toda la responsabilidad.',
    rulesGdpr:
      'Privacidad (RGPD): Al publicar aceptas mostrar públicamente tu teléfono y ciudad mientras el anuncio esté activo.',
    rulesDsa:
      'Denuncia (DSA): Cualquier anuncio ilícito puede reportarse con el botón «Reportar».',
    checkboxTitle: 'Declaración legal obligatoria antes de publicar',
    checkboxLabel:
      'Confirmo que el equipo es legal, garantizo la autenticidad de las fotos y acepto plena responsabilidad por la exactitud del anuncio.',
    checkboxSubnote:
      'Entiendo que Euro Fish Hub es exclusivamente un tablón de anuncios y no participa en la compraventa.',
    errLegalRequired:
      'Debes marcar la casilla obligatoria de legalidad, autenticidad de fotos y plena responsabilidad antes de publicar.',
    errProhibitedGear:
      'El anuncio menciona equipo de pesca ilegal. Está prohibido anunciar artes ilícitas.',
    adDisclaimer:
      'Euro Fish Hub es exclusivamente un tablón de anuncios y no participa en la compraventa. La responsabilidad recae únicamente en el anunciante.',
    verifiedDeclarationBadge: 'Anunciante confirmó legalidad y responsabilidad',
    buyerSafetyNotice:
      'Euro Fish Hub no participa en la compraventa. Revisa el equipo en persona y no envíes pagos por adelantado a desconocidos.',
    reportAdBtn: 'Reportar',
    reportModalTitle: 'Reportar anuncio ilegal o sospechoso (DSA)',
    reportModalDesc: 'Reporta equipo prohibido, artículos robados, fotos falsas o posible fraude.',
    reportReasonLabel: 'Motivo del reporte',
    reportReasons: [
      'Equipo ilegal / furtivismo',
      'Sospecha de robo o falsificación',
      'Foto falsa o anuncio engañoso',
      'Otra infracción legal',
    ],
    reportDetailsPlaceholder: 'Describe brevemente el motivo (opcional)...',
    reportSendEmailBtn: 'Enviar por correo',
    reportCopyBtn: 'Copiar reporte',
    reportCopiedNotice: 'Texto del reporte copiado.',
  },
  it: {
    rulesToggle: 'Regole e tutela legale (DSA / GDPR)',
    rulesHeading: 'Informativa legale bacheca annunci Euro Fish Hub',
    rulesPlatform:
      'Ruolo della piattaforma (DSA): Euro Fish Hub è esclusivamente una bacheca annunci e non partecipa a compravendite, pagamenti o spedizioni.',
    rulesProhibited:
      'Articoli vietati: Attrezzi da bracconaggio (reti illegali, pesca elettrica), beni rubati e contraffatti sono severamente vietati.',
    rulesResponsibility:
      'Responsabilità dell’inserzionista: L’inserzionista garantisce la provenienza legale e l’autenticità delle foto e si assume ogni responsabilità.',
    rulesGdpr:
      'Privacy (GDPR): Pubblicando acconsenti alla visualizzazione pubblica del numero di telefono e città finché l’annuncio è attivo.',
    rulesDsa:
      'Segnalazione (DSA): Gli annunci illeciti possono essere segnalati tramite il pulsante «Segnala».',
    checkboxTitle: 'Dichiarazione legale obbligatoria prima della pubblicazione',
    checkboxLabel:
      'Confermo che l’attrezzatura è legale, garantisco l’autenticità delle foto e mi assumo la piena responsabilità dell’accuratezza dell’annuncio.',
    checkboxSubnote:
      'Comprendo che Euro Fish Hub è esclusivamente una bacheca annunci e non partecipa alla compravendita.',
    errLegalRequired:
      'Devi spuntare la dichiarazione obbligatoria su legalità, autenticità delle foto e piena responsabilità prima di pubblicare.',
    errProhibitedGear:
      'L’annuncio contiene termini legati ad attrezzi da pesca illegali. La pubblicazione è vietata.',
    adDisclaimer:
      'Euro Fish Hub è esclusivamente una bacheca annunci e non partecipa alla compravendita. Ogni responsabilità è a carico dell’inserzionista.',
    verifiedDeclarationBadge: 'Legalità e responsabilità confermate',
    buyerSafetyNotice:
      'Euro Fish Hub non partecipa alla compravendita. Controlla l’attrezzatura di persona ed evita pagamenti anticipati a sconosciuti.',
    reportAdBtn: 'Segnala',
    reportModalTitle: 'Segnala annuncio illegale o sospetto (DSA)',
    reportModalDesc: 'Segnala attrezzatura illegale, beni rubati, foto false o sospetta truffa.',
    reportReasonLabel: 'Motivo della segnalazione',
    reportReasons: [
      'Attrezzatura illegale / bracconaggio',
      'Sospetto furto o contraffazione',
      'Foto falsa o annuncio ingannevole',
      'Altra violazione di legge',
    ],
    reportDetailsPlaceholder: 'Descrivi brevemente (opzionale)...',
    reportSendEmailBtn: 'Invia via email',
    reportCopyBtn: 'Copia segnalazione',
    reportCopiedNotice: 'Testo della segnalazione copiato.',
  },
  other: {
    rulesToggle: 'Classifieds Rules & Legal Protection (DSA / e-Commerce / GDPR)',
    rulesHeading: 'Euro Fish Hub Classifieds Legal Notice & Compliance',
    rulesPlatform:
      'Intermediary Status (EU Digital Services Act / e-Commerce): Euro Fish Hub acts strictly as a classifieds noticeboard and does not participate in sales, payments, shipping, or negotiations.',
    rulesProhibited:
      'Prohibited Items: Illegal poaching gear (gillnets, electrofishing devices, explosives, illegal traps/spears), stolen property, counterfeits, and protected wildlife are strictly prohibited.',
    rulesResponsibility:
      'Advertiser Liability: The poster warrants lawful ownership and photo authenticity and assumes full civil and criminal liability for the accuracy and legality of the listing.',
    rulesGdpr:
      'Data Privacy (GDPR): By posting, you consent to publicly displaying your phone number and city while the ad is active. You may pause or delete your ad at any time.',
    rulesDsa:
      'Notice & Action (DSA): Any user can report unlawful or fraudulent listings via the Report button on every ad for prompt moderation review.',
    checkboxTitle: 'Mandatory Legal Declaration Before Publishing',
    checkboxLabel:
      'I confirm that the equipment is legal (not stolen or prohibited by law), guarantee the authenticity of the photos, and accept full responsibility for the accuracy of this ad.',
    checkboxSubnote:
      'I acknowledge that Euro Fish Hub is strictly a classifieds board and does not participate in transactions, and I consent to publicly displaying my phone number while the ad is active.',
    errLegalRequired:
      'You must check the mandatory legal declaration confirming legality, photo authenticity, and full responsibility before publishing.',
    errProhibitedGear:
      'Your ad mentions equipment associated with illegal fishing/poaching gear. Advertising unlawful fishing devices is strictly prohibited.',
    adDisclaimer:
      'Euro Fish Hub is strictly a classifieds board and does not participate in any purchase or sale. The advertiser bears sole responsibility for ad accuracy and item legality.',
    verifiedDeclarationBadge: 'Advertiser declared legality & liability',
    buyerSafetyNotice:
      'Euro Fish Hub is strictly a classifieds board and does not participate in transactions. Inspect gear in person and avoid sending advance payments to strangers.',
    reportAdBtn: 'Report ad',
    reportModalTitle: 'Report Illegal or Suspicious Listing (DSA)',
    reportModalDesc:
      'If you suspect unlawful fishing gear, stolen property, fake photos, or fraud, submit a Notice & Action report for moderation review.',
    reportReasonLabel: 'Reason for report',
    reportReasons: [
      'Illegal / poaching equipment',
      'Suspected stolen goods or counterfeit',
      'Fake photo or misleading listing',
      'Other legal or policy violation',
    ],
    reportDetailsPlaceholder: 'Briefly describe the issue (optional)...',
    reportSendEmailBtn: 'Send report by email',
    reportCopyBtn: 'Copy report text',
    reportCopiedNotice: 'Report details copied to clipboard.',
  },
};

const PROHIBITED_GEAR_PATTERNS: RegExp[] = [
  /elektro[\s-]?agregat/i,
  /struja\s+za\s+rib/i,
  /electrofish/i,
  /elektrische\s+fisch/i,
  /elektrohal[aá]sz/i,
  /\bdinamit\b/i,
  /\beksploziv/i,
  /mre[zž]a\s+(staja[cć]ica|za\s+krivolov|za\s+ribolov)/i,
  /bubanj\s+mre[zž]/i,
  /\bsamice?\s+za\s+rib/i,
  /\bosti\s+za\s+rib/i,
  /trokrak[ae]?\s+za\s+grabulj/i,
  /\bgill\s?net\b/i,
  /\btrammel\s?net\b/i,
  /\bstellnetz\b/i,
];

function containsProhibitedGear(text: string): boolean {
  return PROHIBITED_GEAR_PATTERNS.some((rx) => rx.test(text));
}

const EXTRA_COPY: LangRecord<{
    badgeLabel: string;
    negotiable: string;
    noPhoto: string;
    localAdBadge: string;
    formClose: string;
    addFormBtn: string;
    emptyFirstBtn: string;
    emptyFilterHint: string;
    savedUpdated: string;
    savedCloud: string;
    savedLocal: string;
    errImgSize: string;
    errImgProc: string;
    errTitle: string;
    errDesc: string;
    errPhone: string;
    errPrice: string;
    errSave: string;
    errMsgEmpty: string;
    errMsgSend: string;
    processingPhoto: string;
    changePhoto: string;
    contactOptLabel: string;
    contactOptPlaceholder: string;
    replyToLabel: string;
    allAdsCountPrefix: string;
    lightboxClose: string;
    zoomImageTitle: string;
  }
> = {
  sr: {
    badgeLabel: 'Ribolovački mali oglasi',
    negotiable: 'Po dogovoru',
    noPhoto: 'Bez slike',
    localAdBadge: 'Lokalni oglas',
    formClose: 'Zatvori formu',
    addFormBtn: 'Postavi oglas',
    emptyFirstBtn: 'Postavi prvi oglas',
    emptyFilterHint: 'Pokušaj sa drugom državom, ključnom reči ili prebaci filter na sve oglase.',
    savedUpdated: 'Oglas je uspešno izmenjen.',
    savedCloud: 'Oglas je objavljen na međunarodnoj oglasnoj tabli.',
    savedLocal: 'Oglas je sačuvan lokalno na ovom uređaju (prijavi se za javni prikaz).',
    errImgSize: 'Slika je prevelika i nakon kompresije. Izaberi manju fotografiju.',
    errImgProc: 'Greška pri obradi slike.',
    errTitle: 'Unesi naslov oglasa (najmanje 2 karaktera).',
    errDesc: 'Unesi tekst oglasa sa opisom opreme.',
    errPhone: 'Unesi broj telefona za kontakt.',
    errPrice: 'Cena mora biti pozitivan broj (ili ostavi prazno za Po dogovoru).',
    errSave: 'Nije uspelo čuvanje oglasa. Proveri da li je email verifikovan.',
    errMsgEmpty: 'Unesi poruku pre slanja.',
    errMsgSend: 'Nije uspelo slanje poruke. Proveri prijavu i verifikaciju naloga.',
    processingPhoto: 'Obrada slike...',
    changePhoto: 'Promeni sliku',
    contactOptLabel: 'Tvoj kontakt (opciono)',
    contactOptPlaceholder: 'Telefon ili email za odgovor',
    replyToLabel: 'Odgovori kupcu',
    allAdsCountPrefix: 'Svi',
    lightboxClose: 'Zatvori pregled slike',
    zoomImageTitle: 'Uvećaj sliku',
  },
  en: {
    badgeLabel: 'Fishing Gear Classifieds',
    negotiable: 'Negotiable',
    noPhoto: 'No photo',
    localAdBadge: 'Local ad',
    formClose: 'Close form',
    addFormBtn: 'Post Ad',
    emptyFirstBtn: 'Post the first ad',
    emptyFilterHint: 'Try another country, keyword, or reset filters to view all ads.',
    savedUpdated: 'Ad updated successfully.',
    savedCloud: 'Ad published to the European classifieds board.',
    savedLocal: 'Ad saved locally on this device (sign in to publish publicly).',
    errImgSize: 'Image is too large even after compression. Choose a smaller photo.',
    errImgProc: 'Error processing photo.',
    errTitle: 'Enter an ad title (at least 2 characters).',
    errDesc: 'Enter an item description.',
    errPhone: 'Enter a contact phone number.',
    errPrice: 'Price must be a valid positive number (or blank for Negotiable).',
    errSave: 'Failed to save ad. Ensure your email is verified.',
    errMsgEmpty: 'Please enter a message before sending.',
    errMsgSend: 'Failed to send message. Ensure your account is signed in and verified.',
    processingPhoto: 'Processing photo...',
    changePhoto: 'Change photo',
    contactOptLabel: 'Your contact (optional)',
    contactOptPlaceholder: 'Phone or email for reply',
    replyToLabel: 'Reply to buyer',
    allAdsCountPrefix: 'All',
    lightboxClose: 'Close image preview',
    zoomImageTitle: 'Zoom image',
  },
  de: {
    badgeLabel: 'Angelgeräte-Kleinanzeigen',
    negotiable: 'VB / Auf Anfrage',
    noPhoto: 'Kein Foto',
    localAdBadge: 'Lokale Anzeige',
    formClose: 'Formular schließen',
    addFormBtn: 'Anzeige aufgeben',
    emptyFirstBtn: 'Erste Anzeige aufgeben',
    emptyFilterHint: 'Anderes Land oder Suchwort wählen oder Filter zurücksetzen.',
    savedUpdated: 'Anzeige erfolgreich aktualisiert.',
    savedCloud: 'Anzeige im europäischen Marktplatz veröffentlicht.',
    savedLocal: 'Anzeige lokal gespeichert (anmelden für öffentliche Sichtbarkeit).',
    errImgSize: 'Bild nach Komprimierung zu groß. Bitte kleineres Foto wählen.',
    errImgProc: 'Fehler bei der Bildverarbeitung.',
    errTitle: 'Bitte Anzeigentitel eingeben (mind. 2 Zeichen).',
    errDesc: 'Bitte Beschreibung eingeben.',
    errPhone: 'Bitte Telefonnummer eingeben.',
    errPrice: 'Preis muss eine positive Zahl sein (oder leer für VB).',
    errSave: 'Speichern fehlgeschlagen. Bitte E-Mail-Verifizierung prüfen.',
    errMsgEmpty: 'Bitte Nachricht eingeben.',
    errMsgSend: 'Nachricht konnte nicht gesendet werden.',
    processingPhoto: 'Bild wird verarbeitet...',
    changePhoto: 'Foto ändern',
    contactOptLabel: 'Ihr Kontakt (optional)',
    contactOptPlaceholder: 'Telefon oder E-Mail',
    replyToLabel: 'Antwort an Käufer',
    allAdsCountPrefix: 'Alle',
    lightboxClose: 'Bildvorschau schließen',
    zoomImageTitle: 'Bild vergrößern',
  },
  sk: {
    badgeLabel: 'Rybárska inzercia',
    negotiable: 'Dohodou',
    noPhoto: 'Bez fotky',
    localAdBadge: 'Lokálny inzerát',
    formClose: 'Zavrieť formulár',
    addFormBtn: 'Pridať inzerát',
    emptyFirstBtn: 'Pridať prvý inzerát',
    emptyFilterHint: 'Skúste inú krajinu, kľúčové slovo alebo prepnite na všetky inzeráty.',
    savedUpdated: 'Inzerát bol úspešne upravený.',
    savedCloud: 'Inzerát bol zverejnený v európskej inzercii.',
    savedLocal: 'Inzerát uložený lokálne (prihláste sa pre verejné zobrazenie).',
    errImgSize: 'Obrázok je príliš veľký aj po kompresii.',
    errImgProc: 'Chyba pri spracovaní obrázka.',
    errTitle: 'Zadajte názov inzerátu (min. 2 znaky).',
    errDesc: 'Zadajte popis výbavy.',
    errPhone: 'Zadajte kontaktné telefónne číslo.',
    errPrice: 'Cena musí byť kladné číslo (alebo prázdne pre Dohodou).',
    errSave: 'Nepodarilo sa uložiť inzerát.',
    errMsgEmpty: 'Pred odoslaním zadajte správu.',
    errMsgSend: 'Správu sa nepodarilo odoslať.',
    processingPhoto: 'Spracovanie obrázka...',
    changePhoto: 'Zmeniť fotku',
    contactOptLabel: 'Váš kontakt (voliteľné)',
    contactOptPlaceholder: 'Telefón alebo e-mail',
    replyToLabel: 'Odpovedať kupujúcemu',
    allAdsCountPrefix: 'Všetky',
    lightboxClose: 'Zavrieť náhľad obrázka',
    zoomImageTitle: 'Zväčšiť obrázok',
  },
  hu: {
    badgeLabel: 'Horgász apróhirdetések',
    negotiable: 'Megállapodás szerint',
    noPhoto: 'Nincs kép',
    localAdBadge: 'Helyi hirdetés',
    formClose: 'Űrlap bezárása',
    addFormBtn: 'Hirdetés feladása',
    emptyFirstBtn: 'Első hirdetés feladása',
    emptyFilterHint: 'Próbálj másik országot vagy kulcsszót, vagy válts az összes hirdetésre.',
    savedUpdated: 'Hirdetés sikeresen frissítve.',
    savedCloud: 'Hirdetés közzétéve az európai apróhirdetésekben.',
    savedLocal: 'Hirdetés helyben mentve (jelentkezz be a nyilvános közzétételhez).',
    errImgSize: 'A kép tömörítés után is túl nagy.',
    errImgProc: 'Hiba a kép feldolgozásakor.',
    errTitle: 'Add meg a hirdetés címét (min. 2 karakter).',
    errDesc: 'Add meg a felszerelés leírását.',
    errPhone: 'Add meg a telefonszámot.',
    errPrice: 'Az ár pozitív szám legyen (vagy üres = Megállapodás szerint).',
    errSave: 'A hirdetés mentése sikertelen.',
    errMsgEmpty: 'Írj üzenetet a küldés előtt.',
    errMsgSend: 'Az üzenet küldése sikertelen.',
    processingPhoto: 'Kép feldolgozása...',
    changePhoto: 'Kép cseréje',
    contactOptLabel: 'Elérhetőséged (opcionális)',
    contactOptPlaceholder: 'Telefon vagy e-mail',
    replyToLabel: 'Válasz a vevőnek',
    allAdsCountPrefix: 'Összes',
    lightboxClose: 'Kép előnézet bezárása',
    zoomImageTitle: 'Kép nagyítása',
  },
  fr: {
    badgeLabel: 'Petites annonces pêche',
    negotiable: 'À négocier',
    noPhoto: 'Sans photo',
    localAdBadge: 'Annonce locale',
    formClose: 'Fermer le formulaire',
    addFormBtn: 'Publier une annonce',
    emptyFirstBtn: 'Publier la première annonce',
    emptyFilterHint: 'Essayez un autre pays ou mot-clé, ou affichez toutes les annonces.',
    savedUpdated: 'Annonce mise à jour avec succès.',
    savedCloud: 'Annonce publiée sur le tableau européen.',
    savedLocal: 'Annonce enregistrée localement (connectez-vous pour publier).',
    errImgSize: 'Image trop volumineuse même après compression.',
    errImgProc: "Erreur lors du traitement de l'image.",
    errTitle: "Entrez un titre d'annonce (min. 2 caractères).",
    errDesc: "Entrez la description de l'équipement.",
    errPhone: 'Entrez un numéro de téléphone.',
    errPrice: 'Le prix doit être positif (ou vide pour À négocier).',
    errSave: "Échec de l'enregistrement de l'annonce.",
    errMsgEmpty: 'Écrivez un message avant envoi.',
    errMsgSend: "Impossible d'envoyer le message.",
    processingPhoto: 'Traitement photo...',
    changePhoto: 'Changer la photo',
    contactOptLabel: 'Votre contact (optionnel)',
    contactOptPlaceholder: 'Téléphone ou e-mail',
    replyToLabel: "Répondre à l'acheteur",
    allAdsCountPrefix: 'Toutes',
    lightboxClose: "Fermer l'aperçu",
    zoomImageTitle: "Agrandir l'image",
  },
  es: {
    badgeLabel: 'Anuncios de pesca',
    negotiable: 'A convenir',
    noPhoto: 'Sin foto',
    localAdBadge: 'Anuncio local',
    formClose: 'Cerrar formulario',
    addFormBtn: 'Publicar anuncio',
    emptyFirstBtn: 'Publicar el primer anuncio',
    emptyFilterHint: 'Prueba otro país o palabra clave, o muestra todos los anuncios.',
    savedUpdated: 'Anuncio actualizado correctamente.',
    savedCloud: 'Anuncio publicado en el tablón europeo.',
    savedLocal: 'Anuncio guardado localmente (inicia sesión para hacerlo público).',
    errImgSize: 'La imagen es demasiado grande tras la compresión.',
    errImgProc: 'Error al procesar la imagen.',
    errTitle: 'Introduce un título (mín. 2 caracteres).',
    errDesc: 'Introduce una descripción del equipo.',
    errPhone: 'Introduce un teléfono de contacto.',
    errPrice: 'El precio debe ser positivo (o vacío para A convenir).',
    errSave: 'No se pudo guardar el anuncio.',
    errMsgEmpty: 'Escribe un mensaje antes de enviar.',
    errMsgSend: 'No se pudo enviar el mensaje.',
    processingPhoto: 'Procesando imagen...',
    changePhoto: 'Cambiar foto',
    contactOptLabel: 'Tu contacto (opcional)',
    contactOptPlaceholder: 'Teléfono o correo',
    replyToLabel: 'Responder al comprador',
    allAdsCountPrefix: 'Todos',
    lightboxClose: 'Cerrar vista previa',
    zoomImageTitle: 'Ampliar imagen',
  },
  it: {
    badgeLabel: 'Annunci attrezzatura pesca',
    negotiable: 'Trattabile',
    noPhoto: 'Senza foto',
    localAdBadge: 'Annuncio locale',
    formClose: 'Chiudi modulo',
    addFormBtn: 'Pubblica annuncio',
    emptyFirstBtn: 'Pubblica il primo annuncio',
    emptyFilterHint: 'Prova un altro paese o parola chiave, o mostra tutti gli annunci.',
    savedUpdated: 'Annuncio aggiornato con successo.',
    savedCloud: 'Annuncio pubblicato nella bacheca europea.',
    savedLocal: 'Annuncio salvato localmente (accedi per pubblicare).',
    errImgSize: 'Immagine troppo grande anche dopo la compressione.',
    errImgProc: "Errore nell'elaborazione dell'immagine.",
    errTitle: "Inserisci il titolo dell'annuncio (min. 2 caratteri).",
    errDesc: "Inserisci la descrizione dell'attrezzatura.",
    errPhone: 'Inserisci un numero di telefono.',
    errPrice: 'Il prezzo deve essere positivo (o vuoto per Trattabile).',
    errSave: "Impossibile salvare l'annuncio.",
    errMsgEmpty: 'Scrivi un messaggio prima di inviare.',
    errMsgSend: 'Impossibile inviare il messaggio.',
    processingPhoto: 'Elaborazione foto...',
    changePhoto: 'Cambia foto',
    contactOptLabel: 'Il tuo contatto (opzionale)',
    contactOptPlaceholder: 'Telefono o email',
    replyToLabel: "Rispondi all'acquirente",
    allAdsCountPrefix: 'Tutti',
    lightboxClose: 'Chiudi anteprima',
    zoomImageTitle: 'Ingrandisci immagine',
  },
  other: {
    badgeLabel: 'Fishing Gear Classifieds',
    negotiable: 'Negotiable',
    noPhoto: 'No photo',
    localAdBadge: 'Local ad',
    formClose: 'Close form',
    addFormBtn: 'Post Ad',
    emptyFirstBtn: 'Post the first ad',
    emptyFilterHint: 'Try another country, keyword, or reset filters to view all ads.',
    savedUpdated: 'Ad updated successfully.',
    savedCloud: 'Ad published to the European classifieds board.',
    savedLocal: 'Ad saved locally on this device (sign in to publish publicly).',
    errImgSize: 'Image is too large even after compression. Choose a smaller photo.',
    errImgProc: 'Error processing photo.',
    errTitle: 'Enter an ad title (at least 2 characters).',
    errDesc: 'Enter an item description.',
    errPhone: 'Enter a contact phone number.',
    errPrice: 'Price must be a valid positive number (or blank for Negotiable).',
    errSave: 'Failed to save ad. Ensure your email is verified.',
    errMsgEmpty: 'Please enter a message before sending.',
    errMsgSend: 'Failed to send message. Ensure your account is signed in and verified.',
    processingPhoto: 'Processing photo...',
    changePhoto: 'Change photo',
    contactOptLabel: 'Your contact (optional)',
    contactOptPlaceholder: 'Phone or email for reply',
    replyToLabel: 'Reply to buyer',
    allAdsCountPrefix: 'All',
    lightboxClose: 'Close image preview',
    zoomImageTitle: 'Zoom image',
  },
};

const COUNTRY_DIAL_CODES: Record<string, string> = {
  RS: '381',
  HR: '385',
  BA: '387',
  ME: '382',
  SI: '386',
  MK: '389',
  HU: '36',
  SK: '421',
  CZ: '420',
  RO: '40',
  BG: '359',
  AT: '43',
  DE: '49',
  FR: '33',
  ES: '34',
  IT: '39',
  CH: '41',
  PL: '48',
  NL: '31',
  BE: '32',
  LU: '352',
  GB: '44',
  IE: '353',
  PT: '351',
  GR: '30',
  AL: '355',
  XK: '383',
  UA: '380',
  MD: '373',
  DK: '45',
  SE: '46',
  NO: '47',
  FI: '358',
  IS: '354',
  EE: '372',
  LV: '371',
  LT: '370',
  BY: '375',
  MT: '356',
  CY: '357',
  AD: '376',
  LI: '423',
  MC: '377',
  SM: '378',
};

function buildIntlPhoneDigits(rawPhone: string, countryCode?: string): string {
  const trimmed = rawPhone.trim();
  const hasPlus = trimmed.startsWith('+');
  let digits = trimmed.replace(/\D/g, '');
  if (!digits) return '';
  if (hasPlus) return digits;
  if (digits.startsWith('00')) return digits.slice(2);
  const dial = COUNTRY_DIAL_CODES[(countryCode || 'RS').toUpperCase()];
  if (dial && digits.startsWith('0') && !digits.startsWith(dial)) {
    digits = dial + digits.slice(1);
  }
  return digits;
}

const CONTACT_AND_LOC_COPY: LangRecord<{
    messengersLabel: string;
    messengersHint: string;
    myLocationBtn: string;
    locatingBtn: string;
    locationDetected: string;
    locationDenied: string;
    locationUnsupported: string;
    locationOutsideEurope: string;
    whatsappPrefill: string;
  }
> = {
  sr: {
    messengersLabel: 'Dodatni kontakt za isti broj (opciono)',
    messengersHint: 'Označi ako kupci mogu da te kontaktiraju preko Vibera ili WhatsApp-a.',
    myLocationBtn: 'Moja lokacija',
    locatingBtn: 'Tražim lokaciju...',
    locationDetected: 'Lokacija prepoznata',
    locationDenied: 'Dozvoli pristup lokaciji u pregledaču ili unesi državu i mesto ručno.',
    locationUnsupported: 'Tvoj uređaj ne podržava automatsko određivanje lokacije.',
    locationOutsideEurope: 'Mesto je popunjeno; proveri izabranu državu.',
    whatsappPrefill: 'Zdravo, javljam se povodom oglasa na Euro Fish Hub:',
  },
  en: {
    messengersLabel: 'Optional messaging apps on this number',
    messengersHint: 'Check if buyers can also reach you via Viber or WhatsApp.',
    myLocationBtn: 'My location',
    locatingBtn: 'Locating...',
    locationDetected: 'Location detected',
    locationDenied: 'Allow location access in your browser or enter country and city manually.',
    locationUnsupported: 'Geolocation is not supported by this browser.',
    locationOutsideEurope: 'City filled in; please verify the selected country.',
    whatsappPrefill: 'Hi, I am writing about your Euro Fish Hub listing:',
  },
  de: {
    messengersLabel: 'Optionale Messenger für diese Nummer',
    messengersHint: 'Markieren, falls Käufer dich per Viber oder WhatsApp erreichen können.',
    myLocationBtn: 'Mein Standort',
    locatingBtn: 'Standort wird ermittelt...',
    locationDetected: 'Standort erkannt',
    locationDenied: 'Bitte Standortzugriff erlauben oder Land und Ort manuell eingeben.',
    locationUnsupported: 'Standortermittlung wird von diesem Browser nicht unterstützt.',
    locationOutsideEurope: 'Ort ausgefüllt; bitte ausgewähltes Land prüfen.',
    whatsappPrefill: 'Hallo, ich schreibe wegen deiner Anzeige auf Euro Fish Hub:',
  },
  sk: {
    messengersLabel: 'Voliteľný kontakt na rovnaké číslo',
    messengersHint: 'Označte, ak vás kupujúci môžu kontaktovať cez Viber alebo WhatsApp.',
    myLocationBtn: 'Moja poloha',
    locatingBtn: 'Zisťujem polohu...',
    locationDetected: 'Poloha rozpoznaná',
    locationDenied: 'Povoľte prístup k polohe v prehliadači alebo zadajte štát a mesto ručne.',
    locationUnsupported: 'Váš prehliadač nepodporuje určovanie polohy.',
    locationOutsideEurope: 'Mesto bolo doplnené; skontrolujte vybranú krajinu.',
    whatsappPrefill: 'Dobrý deň, píšem ohľadom inzerátu na Euro Fish Hub:',
  },
  hu: {
    messengersLabel: 'Opcionális üzenetküldők ehhez a számhoz',
    messengersHint: 'Jelöld be, ha Viberen vagy WhatsAppon is elérhető vagy.',
    myLocationBtn: 'Saját helyzetem',
    locatingBtn: 'Helymeghatározás...',
    locationDetected: 'Hely felismerve',
    locationDenied: 'Engedélyezd a helymeghatározást a böngészőben, vagy add meg kézzel.',
    locationUnsupported: 'A böngésző nem támogatja a helymeghatározást.',
    locationOutsideEurope: 'Város kitöltve; ellenőrizd a kiválasztott országot.',
    whatsappPrefill: 'Szia, az Euro Fish Hub hirdetéseddel kapcsolatban írok:',
  },
  fr: {
    messengersLabel: 'Messageries optionnelles sur ce numéro',
    messengersHint: 'Cochez si les acheteurs peuvent vous contacter sur Viber ou WhatsApp.',
    myLocationBtn: 'Ma position',
    locatingBtn: 'Localisation...',
    locationDetected: 'Position détectée',
    locationDenied: 'Autorisez la géolocalisation ou saisissez le pays et la ville manuellement.',
    locationUnsupported: 'La géolocalisation n’est pas prise en charge par ce navigateur.',
    locationOutsideEurope: 'Ville renseignée ; vérifiez le pays sélectionné.',
    whatsappPrefill: 'Bonjour, je vous contacte au sujet de votre annonce Euro Fish Hub :',
  },
  es: {
    messengersLabel: 'Mensajería opcional en este número',
    messengersHint: 'Marca si los compradores pueden escribirte por Viber o WhatsApp.',
    myLocationBtn: 'Mi ubicación',
    locatingBtn: 'Ubicando...',
    locationDetected: 'Ubicación detectada',
    locationDenied: 'Permite el acceso a la ubicación o introduce país y ciudad manualmente.',
    locationUnsupported: 'Tu navegador no admite geolocalización.',
    locationOutsideEurope: 'Ciudad completada; verifica el país seleccionado.',
    whatsappPrefill: 'Hola, te escribo por tu anuncio en Euro Fish Hub:',
  },
  it: {
    messengersLabel: 'App di messaggistica opzionali su questo numero',
    messengersHint: 'Seleziona se gli acquirenti possono contattarti su Viber o WhatsApp.',
    myLocationBtn: 'La mia posizione',
    locatingBtn: 'Rilevamento...',
    locationDetected: 'Posizione rilevata',
    locationDenied: 'Consenti l’accesso alla posizione o inserisci paese e città manualmente.',
    locationUnsupported: 'La geolocalizzazione non è supportata da questo browser.',
    locationOutsideEurope: 'Città compilata; verifica il paese selezionato.',
    whatsappPrefill: 'Ciao, ti scrivo per il tuo annuncio su Euro Fish Hub:',
  },
  other: {
    messengersLabel: 'Optional messaging apps on this number',
    messengersHint: 'Check if buyers can also reach you via Viber or WhatsApp.',
    myLocationBtn: 'My location',
    locatingBtn: 'Locating...',
    locationDetected: 'Location detected',
    locationDenied: 'Allow location access in your browser or enter country and city manually.',
    locationUnsupported: 'Geolocation is not supported by this browser.',
    locationOutsideEurope: 'City filled in; please verify the selected country.',
    whatsappPrefill: 'Hi, I am writing about your Euro Fish Hub listing:',
  },
};

const RULES_ACK_STORAGE_KEY = 'evrofish_classifieds_rules_read_v1';

const RULES_ACK_COPY: LangRecord<{
    checkboxLabel: string;
    openRulesLink: string;
    rulesReadBadge: string;
    errRulesRequired: string;
    retentionRule: string;
    modalAcceptBtn: string;
    modalCloseBtn: string;
    simpleFooterNote: string;
    expiresInDays: (days: number) => string;
    expiresToday: string;
  }
> = {
  sr: {
    checkboxLabel: 'Pročitao/la sam i prihvatam Pravila oglašavanja i zakonsku zaštitu (ZET / DSA / GDPR).',
    openRulesLink: 'Pročitaj pravila',
    rulesReadBadge: 'Pročitano i prihvaćeno',
    errRulesRequired: 'Moraš štiklirati da si pročitao/la i prihvatio/la Pravila oglašavanja i zakonsku zaštitu.',
    retentionRule: 'Trajanje oglasa (30 dana) i arhiva (45 dana): Svaki oglas automatski se briše sa oglasne table nakon 30 dana da ne bi zagušivao server. Obrisani oglasi čuvaju se u zaštićenoj Firebase arhivi još 45 dana radi zakonske zaštite, nakon čega se trajno brišu.',
    modalAcceptBtn: 'Pročitao/la sam — Prihvatam',
    modalCloseBtn: 'Zatvori',
    simpleFooterNote: 'Euro Fish Hub je isključivo oglasna tabla i ne učestvuje u kupoprodaji. Oglas traje 30 dana (automatski se briše), a obrisani oglasi čuvaju se 45 dana radi zakonske zaštite.',
    expiresInDays: (d) => `Još ${d} d.`,
    expiresToday: 'Ističe danas',
  },
  en: {
    checkboxLabel: 'I have read and accept the Classifieds Rules & Legal Protection (DSA / e-Commerce / GDPR).',
    openRulesLink: 'Read rules',
    rulesReadBadge: 'Read & accepted',
    errRulesRequired: 'You must confirm that you have read and accepted the Classifieds Rules & Legal Protection.',
    retentionRule: '30-Day Ad Lifetime & 45-Day Archive: Every listing automatically expires after 30 days to keep the board fast and clutter-free. Deleted listings are retained in a restricted legal archive for 45 days before permanent removal.',
    modalAcceptBtn: 'I have read — Accept',
    modalCloseBtn: 'Close',
    simpleFooterNote: 'Euro Fish Hub is strictly a classifieds board. Ads automatically expire after 30 days, and deleted ads are archived for 45 days for legal protection.',
    expiresInDays: (d) => `${d}d left`,
    expiresToday: 'Expires today',
  },
  de: {
    checkboxLabel: 'Ich habe die Anzeigenregeln & den rechtlichen Schutz (DSA / DSGVO) gelesen und akzeptiert.',
    openRulesLink: 'Regeln lesen',
    rulesReadBadge: 'Gelesen & akzeptiert',
    errRulesRequired: 'Bitte bestätige, dass du die Anzeigenregeln und den rechtlichen Schutz gelesen und akzeptiert hast.',
    retentionRule: '30-Tage-Laufzeit & 45-Tage-Archiv: Jede Anzeige wird nach 30 Tagen automatisch entfernt. Gelöschte Anzeigen werden 45 Tage im geschützten Archiv aufbewahrt und danach dauerhaft gelöscht.',
    modalAcceptBtn: 'Gelesen — Akzeptieren',
    modalCloseBtn: 'Schließen',
    simpleFooterNote: 'Euro Fish Hub ist ausschließlich eine Kleinanzeigen-Plattform. Anzeigen laufen nach 30 Tagen automatisch ab und werden 45 Tage rechtssicher archiviert.',
    expiresInDays: (d) => `Noch ${d} T.`,
    expiresToday: 'Läuft heute ab',
  },
  sk: {
    checkboxLabel: 'Prečítal/a som si a prijímam Pravidlá inzercie a právnu ochranu (DSA / GDPR).',
    openRulesLink: 'Prečítať pravidlá',
    rulesReadBadge: 'Prečítané a prijaté',
    errRulesRequired: 'Musíte potvrdiť, že ste si prečítali a prijali Pravidlá inzercie a právnu ochranu.',
    retentionRule: 'Platnosť inzerátu (30 dní) a archív (45 dní): Každý inzerát sa po 30 dňoch automaticky odstráni. Zmazané inzeráty sa uchovávajú 45 dní v chránenom archíve a potom sa natrvalo vymažú.',
    modalAcceptBtn: 'Prečítal/a som — Prijímam',
    modalCloseBtn: 'Zavrieť',
    simpleFooterNote: 'Euro Fish Hub je výhradne inzertná tabuľa. Inzerát platí 30 dní (automaticky sa zmaže) a zmazané inzeráty sa archivujú 45 dní.',
    expiresInDays: (d) => `Ešte ${d} d.`,
    expiresToday: 'Končí dnes',
  },
  hu: {
    checkboxLabel: 'Elolvastam és elfogadom a Hirdetési szabályzatot és a jogi védelmet (DSA / GDPR).',
    openRulesLink: 'Szabályzat megnyitása',
    rulesReadBadge: 'Elolvasva és elfogadva',
    errRulesRequired: 'Kérjük, pipáld be, hogy elolvastad és elfogadtad a Hirdetési szabályzatot és a jogi védelmet.',
    retentionRule: '30 napos lejárat és 45 napos archívum: Minden hirdetés 30 nap után automatikusan törlődik a tábláról. A törölt hirdetések 45 napig védett archívumban maradnak, majd végleg törlődnek.',
    modalAcceptBtn: 'Elolvastam — Elfogadom',
    modalCloseBtn: 'Bezárás',
    simpleFooterNote: 'Az Euro Fish Hub kizárólag hirdetőtábla. A hirdetések 30 nap után automatikusan törlődnek, a törölt hirdetések 45 napig archiválva maradnak.',
    expiresInDays: (d) => `Még ${d} nap`,
    expiresToday: 'Ma lejár',
  },
  fr: {
    checkboxLabel: 'J’ai lu et j’accepte les Règles des annonces et la protection juridique (DSA / RGPD).',
    openRulesLink: 'Lire les règles',
    rulesReadBadge: 'Lu et accepté',
    errRulesRequired: 'Vous devez confirmer avoir lu et accepté les Règles des annonces et la protection juridique.',
    retentionRule: 'Durée 30 jours et archive 45 jours : Chaque annonce expire automatiquement après 30 jours. Les annonces supprimées sont archivées 45 jours avant suppression définitive.',
    modalAcceptBtn: 'J’ai lu — J’accepte',
    modalCloseBtn: 'Fermer',
    simpleFooterNote: 'Euro Fish Hub est exclusivement un tableau d’annonces. Les annonces expirent automatiquement après 30 jours et sont archivées 45 jours.',
    expiresInDays: (d) => `${d} j. rest.`,
    expiresToday: 'Expire aujourd’hui',
  },
  es: {
    checkboxLabel: 'He leído y acepto las Normas de publicación y protección legal (DSA / RGPD).',
    openRulesLink: 'Leer normas',
    rulesReadBadge: 'Leído y aceptado',
    errRulesRequired: 'Debes confirmar que has leído y aceptado las Normas de publicación y protección legal.',
    retentionRule: 'Duración de 30 días y archivo de 45 días: Cada anuncio caduca automáticamente a los 30 días. Los anuncios eliminados se archivan 45 días antes de su borrado definitivo.',
    modalAcceptBtn: 'He leído — Acepto',
    modalCloseBtn: 'Cerrar',
    simpleFooterNote: 'Euro Fish Hub es exclusivamente un tablón de anuncios. Los anuncios se borran automáticamente a los 30 días y se archivan 45 días.',
    expiresInDays: (d) => `${d} d. rest.`,
    expiresToday: 'Caduca hoy',
  },
  it: {
    checkboxLabel: 'Ho letto e accetto le Regole degli annunci e la tutela legale (DSA / GDPR).',
    openRulesLink: 'Leggi le regole',
    rulesReadBadge: 'Letto e accettato',
    errRulesRequired: 'Devi confermare di aver letto e accettato le Regole degli annunci e la tutela legale.',
    retentionRule: 'Durata 30 giorni e archivio 45 giorni: Ogni annuncio scade automaticamente dopo 30 giorni. Gli annunci eliminati restano in archivio protetto per 45 giorni prima della cancellazione definitiva.',
    modalAcceptBtn: 'Ho letto — Accetto',
    modalCloseBtn: 'Chiudi',
    simpleFooterNote: 'Euro Fish Hub è esclusivamente una bacheca annunci. Gli annunci scadono automaticamente dopo 30 giorni e vengono archiviati per 45 giorni.',
    expiresInDays: (d) => `${d} g. rim.`,
    expiresToday: 'Scade oggi',
  },
  other: {
    checkboxLabel: 'I have read and accept the Classifieds Rules & Legal Protection (DSA / e-Commerce / GDPR).',
    openRulesLink: 'Read rules',
    rulesReadBadge: 'Read & accepted',
    errRulesRequired: 'You must confirm that you have read and accepted the Classifieds Rules & Legal Protection.',
    retentionRule: '30-Day Ad Lifetime & 45-Day Archive: Every listing automatically expires after 30 days to keep the board fast and clutter-free. Deleted listings are retained in a restricted legal archive for 45 days before permanent removal.',
    modalAcceptBtn: 'I have read — Accept',
    modalCloseBtn: 'Close',
    simpleFooterNote: 'Euro Fish Hub is strictly a classifieds board. Ads automatically expire after 30 days, and deleted ads are archived for 45 days for legal protection.',
    expiresInDays: (d) => `${d}d left`,
    expiresToday: 'Expires today',
  },
};

const MAX_ACTIVE_CLASSIFIEDS = 10;
const MAX_AD_PHOTOS = 3;
const RSD_PER_EUR = 117;

const CATEGORY_ORDER: ClassifiedAdCategory[] = [
  'stapovi',
  'masinice',
  'varalice_mamci',
  'mamci_prihrana',
  'sitni_pribor',
  'kamp_oprema',
  'camci_pente',
  'odeca_obuca',
  'servis_3d_rucni',
  'ostalo',
];

function normalizeCategory(cat?: ClassifiedAdCategory): ClassifiedAdCategory {
  if (!cat) return 'ostalo';
  if (cat === 'sonari') return 'camci_pente';
  if (cat === 'garderoba_kamp') return 'kamp_oprema';
  return cat;
}

const TECHNIQUE_ORDER: ClassifiedTechnique[] = [
  'saran',
  'fider',
  'varalica',
  'plovak',
  'som',
  'musica',
  'ostalo',
];

const CONDITION_ORDER: ClassifiedCondition[] = ['novo', 'polovno', 'za_delove'];
const DELIVERY_ORDER: ClassifiedDeliveryMethod[] = ['oboje', 'licno', 'kurir'];

function getAdTypeLabel(type: ClassifiedAdType, lang: LanguageCode, sellLabel: string, buyLabel: string): string {
  if (type === 'prodajem') return sellLabel;
  if (type === 'kupujem') return buyLabel;
  if (type === 'menjam') {
    if (lang === 'sr') return 'Menjam';
    if (lang === 'de') return 'Tausche';
    if (lang === 'hu') return 'Csere';
    if (lang === 'sk') return 'Vymením';
    return 'Trade';
  }
  if (lang === 'sr') return 'Sponzor';
  if (lang === 'hu') return 'Szponzor';
  return 'Sponsor';
}

function getTechniqueLabel(tech: ClassifiedTechnique, lang: LanguageCode): string {
  const sr: Record<ClassifiedTechnique, string> = {
    saran: 'Šaran',
    fider: 'Fider',
    varalica: 'Varalica',
    plovak: 'Plovak',
    som: 'Som',
    musica: 'Mušica',
    ostalo: 'Ostalo',
  };
  const en: Record<ClassifiedTechnique, string> = {
    saran: 'Carp',
    fider: 'Feeder',
    varalica: 'Spinning',
    plovak: 'Float',
    som: 'Catfish',
    musica: 'Fly',
    ostalo: 'Other',
  };
  const de: Record<ClassifiedTechnique, string> = {
    saran: 'Karpfen',
    fider: 'Feeder',
    varalica: 'Spinnfischen',
    plovak: 'Pose',
    som: 'Wels',
    musica: 'Fliege',
    ostalo: 'Sonstiges',
  };
  const hu: Record<ClassifiedTechnique, string> = {
    saran: 'Ponty',
    fider: 'Feeder',
    varalica: 'Pergetés',
    plovak: 'Úszó',
    som: 'Harcsa',
    musica: 'Műlégy',
    ostalo: 'Egyéb',
  };
  const sk: Record<ClassifiedTechnique, string> = {
    saran: 'Kapor',
    fider: 'Feeder',
    varalica: 'Prívlač',
    plovak: 'Plávaná',
    som: 'Sumec',
    musica: 'Muškárenie',
    ostalo: 'Ostatné',
  };
  if (lang === 'sr') return sr[tech];
  if (lang === 'de') return de[tech];
  if (lang === 'hu') return hu[tech];
  if (lang === 'sk') return sk[tech];
  return en[tech];
}

function getConditionLabel(cond: ClassifiedCondition, lang: LanguageCode): string {
  const sr: Record<ClassifiedCondition, string> = { novo: 'Novo', polovno: 'Polovno', za_delove: 'Za delove' };
  const en: Record<ClassifiedCondition, string> = { novo: 'New', polovno: 'Used', za_delove: 'For parts' };
  const de: Record<ClassifiedCondition, string> = { novo: 'Neu', polovno: 'Gebraucht', za_delove: 'Für Teile' };
  const hu: Record<ClassifiedCondition, string> = { novo: 'Új', polovno: 'Használt', za_delove: 'Alkatrésznek' };
  const sk: Record<ClassifiedCondition, string> = { novo: 'Nové', polovno: 'Použité', za_delove: 'Na diely' };
  if (lang === 'sr') return sr[cond];
  if (lang === 'de') return de[cond];
  if (lang === 'hu') return hu[cond];
  if (lang === 'sk') return sk[cond];
  return en[cond];
}

function getDeliveryLabel(deliv: ClassifiedDeliveryMethod, lang: LanguageCode): string {
  const sr: Record<ClassifiedDeliveryMethod, string> = {
    licno: 'Lično preuzimanje',
    kurir: 'Brza pošta',
    oboje: 'Lično / brza pošta',
  };
  const en: Record<ClassifiedDeliveryMethod, string> = {
    licno: 'Local pickup',
    kurir: 'Courier shipping',
    oboje: 'Pickup / Courier',
  };
  const de: Record<ClassifiedDeliveryMethod, string> = {
    licno: 'Abholung',
    kurir: 'Versand',
    oboje: 'Abholung / Versand',
  };
  const hu: Record<ClassifiedDeliveryMethod, string> = {
    licno: 'Személyes átvétel',
    kurir: 'Futárszolgálat',
    oboje: 'Személyes / Futár',
  };
  const sk: Record<ClassifiedDeliveryMethod, string> = {
    licno: 'Osobný odber',
    kurir: 'Kuriér',
    oboje: 'Osobne / Kuriér',
  };
  if (lang === 'sr') return sr[deliv];
  if (lang === 'de') return de[deliv];
  if (lang === 'hu') return hu[deliv];
  if (lang === 'sk') return sk[deliv];
  return en[deliv];
}

function getDaysRemaining(ad: ClassifiedAd): number | null {
  const baseMs = ad.expiresAtIso
    ? Date.parse(ad.expiresAtIso)
    : ad.renewedAtIso
      ? Date.parse(ad.renewedAtIso) + 30 * 24 * 60 * 60 * 1000
      : ad.createdAtIso
        ? Date.parse(ad.createdAtIso) + 30 * 24 * 60 * 60 * 1000
        : NaN;
  if (Number.isNaN(baseMs)) return null;
  return Math.ceil((baseMs - Date.now()) / (24 * 60 * 60 * 1000));
}

type ClassifiedSortOption = 'newest' | 'price_asc' | 'price_desc';

interface UpgradeCopy {
  categoryLabel: string;
  allCategoriesOption: string;
  categories: Record<ClassifiedAdCategory, string>;
  myAdsBtn: string;
  sortLabel: string;
  sortNewest: string;
  sortPriceAsc: string;
  sortPriceDesc: string;
  photosLabel: string;
  addPhotosBtn: string;
  coverBadge: string;
  setCoverTitle: string;
  removePhotoTitle: string;
  maxPhotosHint: string;
  activeLimitBadge: (count: number, max: number) => string;
  activeLimitReached: string;
  prevPhotoLabel: string;
  nextPhotoLabel: string;
}

const EN_CATS: Record<ClassifiedAdCategory, string> = {
  stapovi: 'Rods',
  masinice: 'Reels',
  varalice_mamci: 'Lures & artificial baits',
  mamci_prihrana: 'Groundbait, boilies & baits',
  sitni_pribor: 'Terminal tackle & rigs',
  kamp_oprema: 'Camp, carp & feeder gear',
  camci_pente: 'Boats, motors & electronics',
  odeca_obuca: 'Apparel, footwear & night gear',
  servis_3d_rucni: 'Service, 3D print & handmade',
  ostalo: 'Sets, waters & other',
  sonari: 'Boats, motors & electronics',
  garderoba_kamp: 'Camp, carp & feeder gear',
};

const UPGRADE_COPY: LangRecord<UpgradeCopy> = {
  sr: {
    categoryLabel: 'Kategorija opreme',
    allCategoriesOption: 'Sve kategorije (10)',
    categories: {
      stapovi: 'Štapovi',
      masinice: 'Mašinice',
      varalice_mamci: 'Varalice i veštački mamci',
      mamci_prihrana: 'Prihrana, boile i mamci',
      sitni_pribor: 'Sitni pribor i sistemi',
      kamp_oprema: 'Kamp, šaranska i fider oprema',
      camci_pente: 'Čamci, motori i elektronika',
      odeca_obuca: 'Odeća, obuća i noćna oprema',
      servis_3d_rucni: 'Servis, 3D štampa i ručni rad',
      ostalo: 'Kompleti, reviri i ostalo',
      sonari: 'Čamci, motori i elektronika',
      garderoba_kamp: 'Kamp, šaranska i fider oprema',
    },
    myAdsBtn: 'Moji oglasi',
    sortLabel: 'Sortiraj oglase',
    sortNewest: 'Najnovije',
    sortPriceAsc: 'Najjeftinije',
    sortPriceDesc: 'Najskuplje',
    photosLabel: 'Slike opreme (maks. 3)',
    addPhotosBtn: 'Dodaj slike',
    coverBadge: 'Naslovna',
    setCoverTitle: 'Postavi kao naslovnu',
    removePhotoTitle: 'Ukloni sliku',
    maxPhotosHint: 'Možeš dodati do 3 slike (automatski se kompresuju).',
    activeLimitBadge: (c, max) => `Aktivni oglasi: ${c}/${max}`,
    activeLimitReached:
      'Dostigao si limit od 10 aktivnih oglasa po osobi. Pauziraj ili obriši neki stariji oglas, ili koristi „Sponzori sajta“ za radnje.',
    prevPhotoLabel: 'Prethodna slika',
    nextPhotoLabel: 'Sledeća slika',
  },
  en: {
    categoryLabel: 'Gear category',
    allCategoriesOption: 'All categories (10)',
    categories: EN_CATS,
    myAdsBtn: 'My ads',
    sortLabel: 'Sort listings',
    sortNewest: 'Newest',
    sortPriceAsc: 'Lowest price',
    sortPriceDesc: 'Highest price',
    photosLabel: 'Equipment photos (max 3)',
    addPhotosBtn: 'Add photos',
    coverBadge: 'Cover',
    setCoverTitle: 'Set as cover photo',
    removePhotoTitle: 'Remove photo',
    maxPhotosHint: 'Add up to 3 photos (automatically compressed).',
    activeLimitBadge: (c, max) => `Active ads: ${c}/${max}`,
    activeLimitReached:
      'You reached the limit of 10 active ads per person. Pause or delete an older listing, or use Site Sponsors for shops.',
    prevPhotoLabel: 'Previous photo',
    nextPhotoLabel: 'Next photo',
  },
  de: {
    categoryLabel: 'Kategorie',
    allCategoriesOption: 'Alle Kategorien (10)',
    categories: {
      stapovi: 'Ruten',
      masinice: 'Rollen',
      varalice_mamci: 'Kunstköder & Wobbler',
      mamci_prihrana: 'Futter, Boilies & Köder',
      sitni_pribor: 'Kleinteile & Montagen',
      kamp_oprema: 'Camp, Karpfen- & Feederzubehör',
      camci_pente: 'Boote, Motoren & Elektronik',
      odeca_obuca: 'Kleidung, Schuhe & Nachtzubehör',
      servis_3d_rucni: 'Service, 3D-Druck & Handarbeit',
      ostalo: 'Sets, Gewässer & Sonstiges',
      sonari: 'Boote, Motoren & Elektronik',
      garderoba_kamp: 'Camp, Karpfen- & Feederzubehör',
    },
    myAdsBtn: 'Meine Anzeigen',
    sortLabel: 'Sortieren',
    sortNewest: 'Neueste',
    sortPriceAsc: 'Günstigste',
    sortPriceDesc: 'Teuerste',
    photosLabel: 'Fotos (max. 3)',
    addPhotosBtn: 'Fotos hinzufügen',
    coverBadge: 'Titelbild',
    setCoverTitle: 'Als Titelbild setzen',
    removePhotoTitle: 'Foto entfernen',
    maxPhotosHint: 'Bis zu 3 Fotos (werden automatisch komprimiert).',
    activeLimitBadge: (c, max) => `Aktiv: ${c}/${max}`,
    activeLimitReached:
      'Limit von 10 aktiven Anzeigen erreicht. Pausiere oder lösche eine ältere Anzeige oder nutze Sponsoren.',
    prevPhotoLabel: 'Vorheriges Foto',
    nextPhotoLabel: 'Nächstes Foto',
  },
  fr: {
    categoryLabel: 'Catégorie',
    allCategoriesOption: 'Toutes catégories (10)',
    categories: {
      ...EN_CATS,
      stapovi: 'Cannes',
      masinice: 'Moulinets',
      varalice_mamci: 'Leurres & artificiels',
      mamci_prihrana: 'Amorces, bouillettes & appâts',
      sitni_pribor: 'Petit matériel & montages',
      kamp_oprema: 'Camp, carpe & feeder',
      camci_pente: 'Bateaux, moteurs & électronique',
      odeca_obuca: 'Vêtements, chaussures & nuit',
      servis_3d_rucni: 'Service, 3D & artisanal',
      ostalo: 'Ensembles, parcours & autres',
    },
    myAdsBtn: 'Mes annonces',
    sortLabel: 'Trier',
    sortNewest: 'Plus récentes',
    sortPriceAsc: 'Prix croissant',
    sortPriceDesc: 'Prix décroissant',
    photosLabel: 'Photos (max. 3)',
    addPhotosBtn: 'Ajouter photos',
    coverBadge: 'Principale',
    setCoverTitle: 'Définir comme principale',
    removePhotoTitle: 'Supprimer',
    maxPhotosHint: "Jusqu'à 3 photos (compressées automatiquement).",
    activeLimitBadge: (c, max) => `Actives : ${c}/${max}`,
    activeLimitReached:
      'Limite de 10 annonces actives atteinte. Mettez en pause ou supprimez une annonce plus ancienne.',
    prevPhotoLabel: 'Photo précédente',
    nextPhotoLabel: 'Photo suivante',
  },
  es: {
    categoryLabel: 'Categoría',
    allCategoriesOption: 'Todas las categorías (10)',
    categories: {
      ...EN_CATS,
      stapovi: 'Cañas',
      masinice: 'Carretes',
      varalice_mamci: 'Señuelos y artificiales',
      mamci_prihrana: 'Engodos, boilies y cebos',
      sitni_pribor: 'Accesorios y montajes',
      kamp_oprema: 'Camping, carpfishing y feeder',
      camci_pente: 'Barcos, motores y electrónica',
      odeca_obuca: 'Ropa, calzado y equipo nocturno',
      servis_3d_rucni: 'Servicio, impresión 3D y artesanal',
      ostalo: 'Equipos completos, cotos y otros',
    },
    myAdsBtn: 'Mis anuncios',
    sortLabel: 'Ordenar',
    sortNewest: 'Más recientes',
    sortPriceAsc: 'Más baratos',
    sortPriceDesc: 'Más caros',
    photosLabel: 'Fotos (máx. 3)',
    addPhotosBtn: 'Añadir fotos',
    coverBadge: 'Portada',
    setCoverTitle: 'Poner como portada',
    removePhotoTitle: 'Quitar foto',
    maxPhotosHint: 'Hasta 3 fotos (se comprimen automáticamente).',
    activeLimitBadge: (c, max) => `Activos: ${c}/${max}`,
    activeLimitReached:
      'Alcanzaste el límite de 10 anuncios activos. Pausa o elimina uno anterior.',
    prevPhotoLabel: 'Foto anterior',
    nextPhotoLabel: 'Foto siguiente',
  },
  sk: {
    categoryLabel: 'Kategória',
    allCategoriesOption: 'Všetky kategórie (10)',
    categories: {
      stapovi: 'Prúty',
      masinice: 'Navijaky',
      varalice_mamci: 'Nástrahy a umelé nástrahy',
      mamci_prihrana: 'Krmivá, boilies a návnady',
      sitni_pribor: 'Drobná bižutéria a montáže',
      kamp_oprema: 'Kemp, kaprárska a feeder výbava',
      camci_pente: 'Člny, motory a elektronika',
      odeca_obuca: 'Oblečenie, obuv a nočná výbava',
      servis_3d_rucni: 'Servis, 3D tlač a ručná práca',
      ostalo: 'Sety, revíry a ostatné',
      sonari: 'Člny, motory a elektronika',
      garderoba_kamp: 'Kemp, kaprárska a feeder výbava',
    },
    myAdsBtn: 'Moje inzeráty',
    sortLabel: 'Zoradiť inzeráty',
    sortNewest: 'Najnovšie',
    sortPriceAsc: 'Najlacnejšie',
    sortPriceDesc: 'Najdrahšie',
    photosLabel: 'Fotky výbavy (max. 3)',
    addPhotosBtn: 'Pridať fotky',
    coverBadge: 'Hlavná',
    setCoverTitle: 'Nastaviť ako hlavnú',
    removePhotoTitle: 'Odstrániť fotku',
    maxPhotosHint: 'Až 3 fotky (automaticky sa komprimujú).',
    activeLimitBadge: (c, max) => `Aktívne: ${c}/${max}`,
    activeLimitReached:
      'Dosiahol si limit 10 aktívnych inzerátov na osobu. Pozastav alebo vymaž starší inzerát.',
    prevPhotoLabel: 'Predchádzajúca fotka',
    nextPhotoLabel: 'Ďalšia fotka',
  },
  hu: {
    categoryLabel: 'Kategória',
    allCategoriesOption: 'Összes kategória (10)',
    categories: {
      stapovi: 'Botok',
      masinice: 'Orsók',
      varalice_mamci: 'Műcsalik és villantók',
      mamci_prihrana: 'Etetőanyag, bojli és csalik',
      sitni_pribor: 'Aprócikk és szerelékek',
      kamp_oprema: 'Kemping, pontyozó és feeder felszerelés',
      camci_pente: 'Csónakok, motorok és elektronika',
      odeca_obuca: 'Ruházat, lábbeli és éjszakai felszerelés',
      servis_3d_rucni: 'Szerviz, 3D nyomtatás és kézműves',
      ostalo: 'Szettek, vizek és egyéb',
      sonari: 'Csónakok, motorok és elektronika',
      garderoba_kamp: 'Kemping, pontyozó és feeder felszerelés',
    },
    myAdsBtn: 'Saját hirdetések',
    sortLabel: 'Rendezés',
    sortNewest: 'Legújabb',
    sortPriceAsc: 'Legolcsóbb',
    sortPriceDesc: 'Legdrágább',
    photosLabel: 'Fotók (max. 3)',
    addPhotosBtn: 'Fotók hozzáadása',
    coverBadge: 'Borító',
    setCoverTitle: 'Beállítás borítóképnek',
    removePhotoTitle: 'Kép törlése',
    maxPhotosHint: 'Legfeljebb 3 fotó (automatikusan tömörítve).',
    activeLimitBadge: (c, max) => `Aktív: ${c}/${max}`,
    activeLimitReached:
      'Elérted a 10 aktív hirdetés limitet. Szüneteltess vagy törölj egy régebbi hirdetést.',
    prevPhotoLabel: 'Előző kép',
    nextPhotoLabel: 'Következő kép',
  },
  it: {
    categoryLabel: 'Categoria',
    allCategoriesOption: 'Tutte le categorie (10)',
    categories: {
      ...EN_CATS,
      stapovi: 'Canne',
      masinice: 'Mulinelli',
      varalice_mamci: 'Artificiali ed esche',
      mamci_prihrana: 'Pasture, boilies ed esche',
      sitni_pribor: 'Minuteria e montature',
      kamp_oprema: 'Camping, carpfishing e feeder',
      camci_pente: 'Barche, motori ed elettronica',
      odeca_obuca: 'Abbigliamento, scarpe e notte',
      servis_3d_rucni: 'Assistenza, stampa 3D e artigianato',
      ostalo: 'Kit completi, riserve e altro',
    },
    myAdsBtn: 'I miei annunci',
    sortLabel: 'Ordina',
    sortNewest: 'Più recenti',
    sortPriceAsc: 'Prezzo crescente',
    sortPriceDesc: 'Prezzo decrescente',
    photosLabel: 'Foto (max. 3)',
    addPhotosBtn: 'Aggiungi foto',
    coverBadge: 'Copertina',
    setCoverTitle: 'Imposta come copertina',
    removePhotoTitle: 'Rimuovi foto',
    maxPhotosHint: 'Fino a 3 foto (compresse automaticamente).',
    activeLimitBadge: (c, max) => `Attivi: ${c}/${max}`,
    activeLimitReached:
      'Hai raggiunto il limite di 10 annunci attivi. Metti in pausa o elimina un annuncio precedente.',
    prevPhotoLabel: 'Foto precedente',
    nextPhotoLabel: 'Foto successiva',
  },
  pl: {
    categoryLabel: 'Kategoria sprzętu',
    allCategoriesOption: 'Wszystkie kategorie (10)',
    categories: {
      ...EN_CATS,
      stapovi: 'Wędki',
      masinice: 'Kołowrotki',
      varalice_mamci: 'Przynęty i woblery',
      mamci_prihrana: 'Zanęty, kulki i przynęty',
      sitni_pribor: 'Akcesoria i zestawy',
      kamp_oprema: 'Biwak, karpiowe i feeder',
      camci_pente: 'Łodzie, silniki i echosondy',
      odeca_obuca: 'Odzież, obuwie i sprzęt nocny',
      servis_3d_rucni: 'Serwis, druk 3D i rękodzieło',
      ostalo: 'Zestawy, łowiska i inne',
    },
    myAdsBtn: 'Moje ogłoszenia',
    sortLabel: 'Sortowanie',
    sortNewest: 'Najnowsze',
    sortPriceAsc: 'Najtańsze',
    sortPriceDesc: 'Najdroższe',
    photosLabel: 'Zdjęcia sprzętu (maks. 3)',
    addPhotosBtn: 'Dodaj zdjęcia',
    coverBadge: 'Główne',
    setCoverTitle: 'Ustaw jako główne',
    removePhotoTitle: 'Usuń zdjęcie',
    maxPhotosHint: 'Dodaj do 3 zdjęć (automatyczna kompresja).',
    activeLimitBadge: (c, max) => `Aktywne: ${c}/${max}`,
    activeLimitReached:
      'Osiągnięto limit 10 aktywnych ogłoszeń. Wstrzymaj lub usuń starsze ogłoszenie.',
    prevPhotoLabel: 'Poprzednie zdjęcie',
    nextPhotoLabel: 'Następne zdjęcie',
  },
  nl: {
    categoryLabel: 'Categorie uitrusting',
    allCategoriesOption: 'Alle categorieën (10)',
    categories: {
      ...EN_CATS,
      stapovi: 'Hengels',
      masinice: 'Molens & reels',
      varalice_mamci: 'Kunstaas & pluggen',
      mamci_prihrana: 'Lokvoer, boilies & aas',
      sitni_pribor: 'Kleinmateriaal & rigs',
      kamp_oprema: 'Karper, feeder & bivvy',
      camci_pente: 'Boten, motoren & elektronica',
      odeca_obuca: 'Kleding, laarzen & nachtvisserij',
      servis_3d_rucni: 'Service, 3D-print & handwerk',
      ostalo: 'Sets, wateren & overig',
    },
    myAdsBtn: 'Mijn advertenties',
    sortLabel: 'Sorteren',
    sortNewest: 'Nieuwste',
    sortPriceAsc: 'Laagste prijs',
    sortPriceDesc: 'Hoogste prijs',
    photosLabel: 'Foto’s uitrusting (max. 3)',
    addPhotosBtn: 'Foto’s toevoegen',
    coverBadge: 'Hoofdfoto',
    setCoverTitle: 'Instellen als hoofdfoto',
    removePhotoTitle: 'Foto verwijderen',
    maxPhotosHint: 'Voeg tot 3 foto’s toe (automatisch gecomprimeerd).',
    activeLimitBadge: (c, max) => `Actief: ${c}/${max}`,
    activeLimitReached:
      'Je hebt de limiet van 10 actieve advertenties bereikt. Pauzeer of verwijder een oudere advertentie.',
    prevPhotoLabel: 'Vorige foto',
    nextPhotoLabel: 'Volgende foto',
  },
  ro: {
    categoryLabel: 'Categorie echipament',
    allCategoriesOption: 'Toate categoriile (10)',
    categories: {
      ...EN_CATS,
      stapovi: 'Lansete',
      masinice: 'Mulinete',
      varalice_mamci: 'Năluci și voblere',
      mamci_prihrana: 'Nadă, boilies și momeli',
      sitni_pribor: 'Accesorii și monturi',
      kamp_oprema: 'Camping, crap și feeder',
      camci_pente: 'Bărci, motoare și sonare',
      odeca_obuca: 'Îmbrăcăminte, încălțăminte și noapte',
      servis_3d_rucni: 'Service, print 3D și artizanat',
      ostalo: 'Seturi, bălți și altele',
    },
    myAdsBtn: 'Anunțurile mele',
    sortLabel: 'Sortare',
    sortNewest: 'Cele mai noi',
    sortPriceAsc: 'Preț crescător',
    sortPriceDesc: 'Preț descrescător',
    photosLabel: 'Fotografii echipament (max. 3)',
    addPhotosBtn: 'Adaugă fotografii',
    coverBadge: 'Copertă',
    setCoverTitle: 'Setează ca imagine principală',
    removePhotoTitle: 'Șterge fotografia',
    maxPhotosHint: 'Adaugă până la 3 fotografii (compresie automată).',
    activeLimitBadge: (c, max) => `Active: ${c}/${max}`,
    activeLimitReached:
      'Ai atins limita de 10 anunțuri active. Pune pe pauză sau șterge un anunț mai vechi.',
    prevPhotoLabel: 'Fotografia anterioară',
    nextPhotoLabel: 'Fotografia următoare',
  },
  other: {
    categoryLabel: 'Gear category',
    allCategoriesOption: 'All categories (10)',
    categories: EN_CATS,
    myAdsBtn: 'My ads',
    sortLabel: 'Sort listings',
    sortNewest: 'Newest',
    sortPriceAsc: 'Lowest price',
    sortPriceDesc: 'Highest price',
    photosLabel: 'Equipment photos (max 3)',
    addPhotosBtn: 'Add photos',
    coverBadge: 'Cover',
    setCoverTitle: 'Set as cover photo',
    removePhotoTitle: 'Remove photo',
    maxPhotosHint: 'Add up to 3 photos (automatically compressed).',
    activeLimitBadge: (c, max) => `Active ads: ${c}/${max}`,
    activeLimitReached:
      'You reached the limit of 10 active ads per person. Pause or delete an older listing, or use Site Sponsors for shops.',
    prevPhotoLabel: 'Previous photo',
    nextPhotoLabel: 'Next photo',
  },
};

const POPULAR_FISHING_BRANDS = [
  'Shimano',
  'Daiwa',
  'Fox',
  'Nash',
  'Korda',
  'Preston',
  'Browning',
  'Trabucco',
  'Savage Gear',
  'Rapala',
  'Westin',
  'Abu Garcia',
  'Okuma',
  'Cormoran',
  'Spro',
  'Delphin',
  'Formax',
  'Garbolino',
  'Matrix',
  'Guru',
  'Maver',
  'Tubertini',
  'Gamakatsu',
  'Lowrance',
  'Garmin',
  'Humminbird',
  'Minn Kota',
];

interface MarketCopy {
  countrySelectLabel: string;
  searchPlaceholder: string;
  brandLabel: string;
  brandPlaceholder: string;
  brandFilterTip: string;
  optionalSpecsToggle: string;
  tradePossibleLabel: string;
  tradePossibleHint: string;
  tradeFilterOnlyLabel: string;
  crossCountryTitle: string;
  crossCountryLockedTitle: string;
  crossCountrySwitchHint: string;
  crossCountryLockedHint: string;
  backToHomeCountry: (flag: string, name: string) => string;
  emptyOtherCountriesHint: string;
  singleCountryScopeLabel: (flag: string, name: string) => string;
}

const MARKET_COPY: LangRecord<MarketCopy> = {
  sr: {
    countrySelectLabel: 'Država oglasa',
    searchPlaceholder: 'Pretraži artikal, brend (npr. Shimano, Daiwa), grad...',
    brandLabel: 'Brend / proizvođač',
    brandPlaceholder: 'npr. Shimano, Daiwa, Fox, Preston...',
    brandFilterTip: 'Klikni da filtriraš ovaj brend',
    optionalSpecsToggle: 'Dodatne specifikacije (moguća zamena, tehnika, stanje, dimenzije, dostava, Viber/WhatsApp)',
    tradePossibleLabel: 'Moguća zamena',
    tradePossibleHint: 'Označi ako prihvataš i zamenu za drugu ribolovačku opremu.',
    tradeFilterOnlyLabel: 'Samo gde je moguća zamena',
    crossCountryTitle: 'Dostupno i u drugim državama:',
    crossCountryLockedTitle: 'Dostupno i u drugim državama (Evropski paket):',
    crossCountrySwitchHint: 'Klikni na zastavicu za prelazak jednim klikom (zadržava tvoj filter).',
    crossCountryLockedHint: 'Pretraga oglasa u drugim evropskim državama otključava se u Evropskom paketu.',
    backToHomeCountry: (flag, name) => `Nazad na ${flag} ${name}`,
    emptyOtherCountriesHint: 'U izabranoj državi trenutno nema rezultata za ovaj filter — pogledaj dostupne oglase u drugim državama iznad.',
    singleCountryScopeLabel: (flag, name) => `Tržište: ${flag} ${name}`,
  },
  en: {
    countrySelectLabel: 'Listing country',
    searchPlaceholder: 'Search item, brand (e.g. Shimano, Daiwa), city...',
    brandLabel: 'Brand / manufacturer',
    brandPlaceholder: 'e.g. Shimano, Daiwa, Fox, Preston...',
    brandFilterTip: 'Click to filter by this brand',
    optionalSpecsToggle: 'Optional gear details (trade possible, technique, condition, specs, delivery, Viber/WhatsApp)',
    tradePossibleLabel: 'Trade possible',
    tradePossibleHint: 'Check if you are open to trading for other fishing gear.',
    tradeFilterOnlyLabel: 'Trade possible only',
    crossCountryTitle: 'Also available in other countries:',
    crossCountryLockedTitle: 'Also available in other countries (Europe plan):',
    crossCountrySwitchHint: 'Click any flag to switch country in one click (keeps your filter).',
    crossCountryLockedHint: 'Browsing listings across other European countries unlocks with the Europe plan.',
    backToHomeCountry: (flag, name) => `Back to ${flag} ${name}`,
    emptyOtherCountriesHint: 'No listings match this filter in the selected country yet — check the matches in other countries above.',
    singleCountryScopeLabel: (flag, name) => `Market: ${flag} ${name}`,
  },
  de: {
    countrySelectLabel: 'Land der Anzeigen',
    searchPlaceholder: 'Artikel, Marke (z. B. Shimano, Daiwa), Stadt suchen...',
    brandLabel: 'Marke / Hersteller',
    brandPlaceholder: 'z. B. Shimano, Daiwa, Fox, Preston...',
    brandFilterTip: 'Klicken, um nach dieser Marke zu filtern',
    optionalSpecsToggle: 'Optionale Gerätedetails (Tausch möglich, Technik, Zustand, Maße, Versand, Viber/WhatsApp)',
    tradePossibleLabel: 'Tausch möglich',
    tradePossibleHint: 'Aktivieren, wenn ein Tausch gegen andere Angelausrüstung möglich ist.',
    tradeFilterOnlyLabel: 'Nur mit Tauschoption',
    crossCountryTitle: 'Auch in anderen Ländern verfügbar:',
    crossCountryLockedTitle: 'Auch in anderen Ländern verfügbar (Europa-Paket):',
    crossCountrySwitchHint: 'Flagge anklicken, um mit einem Klick zu wechseln (Filter bleibt erhalten).',
    crossCountryLockedHint: 'Anzeigen aus anderen europäischen Ländern sind im Europa-Paket verfügbar.',
    backToHomeCountry: (flag, name) => `Zurück zu ${flag} ${name}`,
    emptyOtherCountriesHint: 'Keine Treffer im ausgewählten Land — sieh dir oben die verfügbaren Anzeigen in anderen Ländern an.',
    singleCountryScopeLabel: (flag, name) => `Markt: ${flag} ${name}`,
  },
  sk: {
    countrySelectLabel: 'Krajina inzerátov',
    searchPlaceholder: 'Hľadať produkt, značku (napr. Shimano, Daiwa), mesto...',
    brandLabel: 'Značka / výrobca',
    brandPlaceholder: 'napr. Shimano, Daiwa, Fox, Preston...',
    brandFilterTip: 'Kliknite pre filtrovanie tejto značky',
    optionalSpecsToggle: 'Voliteľné parametre (možná výmena, technika, stav, rozmery, doručenie, Viber/WhatsApp)',
    tradePossibleLabel: 'Možná výmena',
    tradePossibleHint: 'Označte, ak akceptujete aj výmenu za inú rybársku výbavu.',
    tradeFilterOnlyLabel: 'Len s možnosťou výmeny',
    crossCountryTitle: 'Dostupné aj v ďalších krajinách:',
    crossCountryLockedTitle: 'Dostupné aj v ďalších krajinách (Európsky balík):',
    crossCountrySwitchHint: 'Kliknutím na vlajku prepnete krajinu jedným klikom (filter zostane zachovaný).',
    crossCountryLockedHint: 'Prehliadanie inzerátov v ostatných európskych krajinách je dostupné v Európskom balíku.',
    backToHomeCountry: (flag, name) => `Späť na ${flag} ${name}`,
    emptyOtherCountriesHint: 'Vo vybranej krajine zatiaľ nie sú zhody — pozrite si dostupné inzeráty v iných krajinách vyššie.',
    singleCountryScopeLabel: (flag, name) => `Trh: ${flag} ${name}`,
  },
  hu: {
    countrySelectLabel: 'Hirdetések országa',
    searchPlaceholder: 'Termék, márka (pl. Shimano, Daiwa), város keresése...',
    brandLabel: 'Márka / gyártó',
    brandPlaceholder: 'pl. Shimano, Daiwa, Fox, Preston...',
    brandFilterTip: 'Kattints a márka szűréséhez',
    optionalSpecsToggle: 'Opcionális részletek (csere lehetséges, technika, állapot, méretek, átvétel, Viber/WhatsApp)',
    tradePossibleLabel: 'Csere lehetséges',
    tradePossibleHint: 'Jelöld be, ha más horgászfelszerelésre való csere is érdekel.',
    tradeFilterOnlyLabel: 'Csak csere lehetőséggel',
    crossCountryTitle: 'Más országokban is elérhető:',
    crossCountryLockedTitle: 'Más országokban is elérhető (Európa csomag):',
    crossCountrySwitchHint: 'Kattints bármelyik zászlóra az azonnali váltáshoz (a szűrő megmarad).',
    crossCountryLockedHint: 'Más európai országok hirdetéseinek böngészése az Európa csomagban érhető el.',
    backToHomeCountry: (flag, name) => `Vissza: ${flag} ${name}`,
    emptyOtherCountriesHint: 'A kiválasztott országban nincs találat — nézd meg fent a többi ország elérhető hirdetéseit.',
    singleCountryScopeLabel: (flag, name) => `Piac: ${flag} ${name}`,
  },
  fr: {
    countrySelectLabel: 'Pays des annonces',
    searchPlaceholder: 'Rechercher un article, marque (ex. Shimano, Daiwa), ville...',
    brandLabel: 'Marque / fabricant',
    brandPlaceholder: 'ex. Shimano, Daiwa, Fox, Preston...',
    brandFilterTip: 'Cliquer pour filtrer par cette marque',
    optionalSpecsToggle: 'Détails optionnels (échange possible, technique, état, dimensions, livraison, Viber/WhatsApp)',
    tradePossibleLabel: 'Échange possible',
    tradePossibleHint: 'Cochez si un échange contre d’autre matériel de pêche est envisageable.',
    tradeFilterOnlyLabel: 'Échange possible uniquement',
    crossCountryTitle: 'Également disponible dans d’autres pays :',
    crossCountryLockedTitle: 'Également disponible dans d’autres pays (Pack Europe) :',
    crossCountrySwitchHint: 'Cliquez sur un drapeau pour basculer en un clic (votre filtre est conservé).',
    crossCountryLockedHint: 'L’accès aux annonces d’autres pays européens est inclus dans le Pack Europe.',
    backToHomeCountry: (flag, name) => `Retour vers ${flag} ${name}`,
    emptyOtherCountriesHint: 'Aucune annonce dans ce pays pour ce filtre — consultez les résultats disponibles ci-dessus.',
    singleCountryScopeLabel: (flag, name) => `Marché : ${flag} ${name}`,
  },
  es: {
    countrySelectLabel: 'País de anuncios',
    searchPlaceholder: 'Buscar artículo, marca (ej. Shimano, Daiwa), ciudad...',
    brandLabel: 'Marca / fabricante',
    brandPlaceholder: 'ej. Shimano, Daiwa, Fox, Preston...',
    brandFilterTip: 'Haz clic para filtrar por esta marca',
    optionalSpecsToggle: 'Detalles opcionales (posible cambio, técnica, estado, medidas, envío, Viber/WhatsApp)',
    tradePossibleLabel: 'Posible cambio',
    tradePossibleHint: 'Marca si aceptas intercambio por otro equipo de pesca.',
    tradeFilterOnlyLabel: 'Solo con opción de cambio',
    crossCountryTitle: 'Disponible también en otros países:',
    crossCountryLockedTitle: 'Disponible también en otros países (Plan Europa):',
    crossCountrySwitchHint: 'Pulsa cualquier bandera para cambiar con un clic (mantiene tu filtro).',
    crossCountryLockedHint: 'Explorar anuncios en otros países europeos se desbloquea con el Plan Europa.',
    backToHomeCountry: (flag, name) => `Volver a ${flag} ${name}`,
    emptyOtherCountriesHint: 'No hay resultados en el país seleccionado — revisa las coincidencias de otros países arriba.',
    singleCountryScopeLabel: (flag, name) => `Mercado: ${flag} ${name}`,
  },
  it: {
    countrySelectLabel: 'Paese degli annunci',
    searchPlaceholder: 'Cerca articolo, marca (es. Shimano, Daiwa), città...',
    brandLabel: 'Marca / produttore',
    brandPlaceholder: 'es. Shimano, Daiwa, Fox, Preston...',
    brandFilterTip: 'Clicca per filtrare questa marca',
    optionalSpecsToggle: 'Dettagli opzionali (scambio possibile, tecnica, stato, misure, consegna, Viber/WhatsApp)',
    tradePossibleLabel: 'Scambio possibile',
    tradePossibleHint: 'Seleziona se valuti scambi con altra attrezzatura da pesca.',
    tradeFilterOnlyLabel: 'Solo con scambio possibile',
    crossCountryTitle: 'Disponibile anche in altri paesi:',
    crossCountryLockedTitle: 'Disponibile anche in altri paesi (Piano Europa):',
    crossCountrySwitchHint: 'Clicca una bandiera per cambiare paese con un clic (mantiene il filtro).',
    crossCountryLockedHint: 'La navigazione degli annunci negli altri paesi europei si sblocca con il Piano Europa.',
    backToHomeCountry: (flag, name) => `Torna a ${flag} ${name}`,
    emptyOtherCountriesHint: 'Nessun risultato nel paese selezionato — guarda gli annunci disponibili negli altri paesi sopra.',
    singleCountryScopeLabel: (flag, name) => `Mercato: ${flag} ${name}`,
  },
  pl: {
    countrySelectLabel: 'Kraj ogłoszeń',
    searchPlaceholder: 'Szukaj sprzętu, marki (np. Shimano, Daiwa), miasta...',
    brandLabel: 'Marka / producent',
    brandPlaceholder: 'np. Shimano, Daiwa, Fox, Preston...',
    brandFilterTip: 'Kliknij, aby filtrować tę markę',
    optionalSpecsToggle: 'Dodatkowe parametry (możliwa zamiana, technika, stan, wymiary, dostawa, Viber/WhatsApp)',
    tradePossibleLabel: 'Możliwa zamiana',
    tradePossibleHint: 'Zaznacz, jeśli rozważasz zamianę na inny sprzęt wędkarski.',
    tradeFilterOnlyLabel: 'Tylko z możliwością zamiany',
    crossCountryTitle: 'Dostępne również w innych krajach:',
    crossCountryLockedTitle: 'Dostępne również w innych krajach (Pakiet Europa):',
    crossCountrySwitchHint: 'Kliknij flagę, aby przełączyć kraj jednym kliknięciem (filtr zostaje zachowany).',
    crossCountryLockedHint: 'Przeglądanie ogłoszeń z innych krajów Europy odblokowuje Pakiet Europa.',
    backToHomeCountry: (flag, name) => `Wróć do ${flag} ${name}`,
    emptyOtherCountriesHint: 'Brak ogłoszeń dla tego filtra w wybranym kraju — sprawdź oferty w innych krajach powyżej.',
    singleCountryScopeLabel: (flag, name) => `Rynek: ${flag} ${name}`,
  },
  nl: {
    countrySelectLabel: 'Land van advertenties',
    searchPlaceholder: 'Zoek artikel, merk (bijv. Shimano, Daiwa), stad...',
    brandLabel: 'Merk / fabrikant',
    brandPlaceholder: 'bijv. Shimano, Daiwa, Fox, Preston...',
    brandFilterTip: 'Klik om op dit merk te filteren',
    optionalSpecsToggle: 'Optionele details (ruilen mogelijk, techniek, staat, maten, levering, Viber/WhatsApp)',
    tradePossibleLabel: 'Ruilen mogelijk',
    tradePossibleHint: 'Vink aan als ruilen tegen ander vismateriaal bespreekbaar is.',
    tradeFilterOnlyLabel: 'Alleen ruilen mogelijk',
    crossCountryTitle: 'Ook beschikbaar in andere landen:',
    crossCountryLockedTitle: 'Ook beschikbaar in andere landen (Europa-pakket):',
    crossCountrySwitchHint: 'Klik op een vlag om direct over te schakelen (je filter blijft behouden).',
    crossCountryLockedHint: 'Advertenties uit andere Europese landen zijn beschikbaar met het Europa-pakket.',
    backToHomeCountry: (flag, name) => `Terug naar ${flag} ${name}`,
    emptyOtherCountriesHint: 'Geen resultaten in het gekozen land — bekijk de treffers in andere landen hierboven.',
    singleCountryScopeLabel: (flag, name) => `Markt: ${flag} ${name}`,
  },
  ro: {
    countrySelectLabel: 'Țara anunțurilor',
    searchPlaceholder: 'Caută produs, marcă (ex. Shimano, Daiwa), oraș...',
    brandLabel: 'Marcă / producător',
    brandPlaceholder: 'ex. Shimano, Daiwa, Fox, Preston...',
    brandFilterTip: 'Apasă pentru a filtra această marcă',
    optionalSpecsToggle: 'Detalii opționale (posibil schimb, tehnică, stare, dimensiuni, livrare, Viber/WhatsApp)',
    tradePossibleLabel: 'Posibil schimb',
    tradePossibleHint: 'Bifează dacă accepți și schimb cu alt echipament de pescuit.',
    tradeFilterOnlyLabel: 'Doar cu opțiune de schimb',
    crossCountryTitle: 'Disponibil și în alte țări:',
    crossCountryLockedTitle: 'Disponibil și în alte țări (Pachet Europa):',
    crossCountrySwitchHint: 'Apasă pe orice steag pentru a schimba țara cu un clic (filtrul rămâne activ).',
    crossCountryLockedHint: 'Răsfoirea anunțurilor din alte țări europene se deblochează în Pachetul Europa.',
    backToHomeCountry: (flag, name) => `Înapoi la ${flag} ${name}`,
    emptyOtherCountriesHint: 'Nu există anunțuri pentru acest filtru în țara selectată — vezi rezultatele din alte țări de mai sus.',
    singleCountryScopeLabel: (flag, name) => `Piață: ${flag} ${name}`,
  },
};

function getAdPhotos(ad: ClassifiedAd): string[] {
  if (Array.isArray(ad.photos) && ad.photos.length > 0) {
    return ad.photos.filter(Boolean).slice(0, MAX_AD_PHOTOS);
  }
  return ad.photoDataUrl ? [ad.photoDataUrl] : [];
}

function normalizedPriceEur(ad: ClassifiedAd): number {
  if (!ad.priceRsd || ad.priceRsd <= 0) return -1;
  return ad.currency === 'RSD' ? ad.priceRsd / RSD_PER_EUR : ad.priceRsd;
}

function resolveDefaultCountry(activeCountryCode?: string): string {
  if (activeCountryCode && EUROPEAN_COUNTRIES.some((c) => c.code === activeCountryCode)) {
    return activeCountryCode;
  }
  return 'RS';
}

export const ClassifiedsView: React.FC<ClassifiedsViewProps> = ({
  ads,
  crossCountryAds,
  shops = [],
  commercialWaters = [],
  onOpenCommercialWaters,
  onOpenSponsorsTab,
  currentUserId,
  isSignedIn,
  isAdmin,
  activeCountryCode,
  myRegion = '',
  onChangeMyRegion,
  sponsorFilter = null,
  onClearSponsorFilter,
  messagesByAd = {},
  onSignIn,
  onCreateAd,
  onUpdateAd,
  onToggleAdActive,
  onRenewAd,
  onRateSeller,
  onModerateAd,
  onDeleteAd,
  onReportAd,
  onSubscribeMessages,
  onSendMessage,
  hasPremiumAccess = true,
  onRequirePremium,
}) => {
  const { lang, m, locale } = useI18n();
  const { enabledCountries, isMultiCountry, defaultCountryCode } = useEnabledCountries();
  const extra = EXTRA_COPY[lang] || EXTRA_COPY.en;
  const legal = LEGAL_COPY[lang] || LEGAL_COPY.en;
  const contactLoc = CONTACT_AND_LOC_COPY[lang] || CONTACT_AND_LOC_COPY.en;
  const rulesAck = RULES_ACK_COPY[lang] || RULES_ACK_COPY.en;
  const upg = UPGRADE_COPY[lang] || UPGRADE_COPY.en;
  const market = MARKET_COPY[lang] || MARKET_COPY.en;

  const homeCountryCode = useMemo(
    () => resolveDefaultCountry(isMultiCountry ? activeCountryCode || defaultCountryCode : defaultCountryCode),
    [activeCountryCode, defaultCountryCode, isMultiCountry]
  );

  const [filterType, setFilterType] = useState<'sve' | ClassifiedAdType>('sve');
  const [categoryFilter, setCategoryFilter] = useState<'ALL' | ClassifiedAdCategory>('ALL');
  const [techniqueFilter, setTechniqueFilter] = useState<'ALL' | ClassifiedTechnique>('ALL');
  const [conditionFilter, setConditionFilter] = useState<'ALL' | ClassifiedCondition>('ALL');
  const [priceModeFilter, setPriceModeFilter] = useState<'ALL' | 'RSD' | 'EUR' | 'NEGOTIABLE'>('ALL');
  const [deliveryFilter, setDeliveryFilter] = useState<'ALL' | ClassifiedDeliveryMethod>('ALL');
  const [tradePossibleFilter, setTradePossibleFilter] = useState(false);
  const [showSmartFilters, setShowSmartFilters] = useState(false);
  const [specFilterText, setSpecFilterText] = useState('');
  const [onlyMyAds, setOnlyMyAds] = useState(false);
  const [sortBy, setSortBy] = useState<ClassifiedSortOption>('newest');
  // Strict single-country isolation: always one ISO country code (never 'ALL')
  const [countryFilter, setCountryFilter] = useState<string>(() =>
    resolveDefaultCountry(activeCountryCode || defaultCountryCode)
  );
  const [userPickedCountry, setUserPickedCountry] = useState(false);
  const [lockedCrossNotice, setLockedCrossNotice] = useState(false);
  const [regionFilter, setRegionFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [ratingBusyId, setRatingBusyId] = useState<string | null>(null);
  const [renewBusyId, setRenewBusyId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [showLegalRules, setShowLegalRules] = useState(false);
  const [showRulesModal, setShowRulesModal] = useState(false);
  const [rulesReadAccepted, setRulesReadAccepted] = useState<boolean>(() => {
    try {
      return Boolean(localStorage.getItem(RULES_ACK_STORAGE_KEY));
    } catch {
      return false;
    }
  });
  const [editingAd, setEditingAd] = useState<ClassifiedAd | null>(null);
  const [cardPhotoIdx, setCardPhotoIdx] = useState<Record<string, number>>({});
  const [lightboxPhoto, setLightboxPhoto] = useState<{
    photos: string[];
    index: number;
    title: string;
  } | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [confirmDeleteAdId, setConfirmDeleteAdId] = useState<string | null>(null);
  const [deletingAdId, setDeletingAdId] = useState<string | null>(null);

  // Notice & Action (DSA) Report Ad Modal state -> sends directly to Admin Panel
  const [reportModalAd, setReportModalAd] = useState<ClassifiedAd | null>(null);
  const [reportReason, setReportReason] = useState<ClassifiedAdReportReason>('prevara');
  const [reportDetails, setReportDetails] = useState('');
  const [reportSubmitting, setReportSubmitting] = useState(false);
  const [reportSent, setReportSent] = useState(false);
  const [reportError, setReportError] = useState<string | null>(null);
  const [reportCopied, setReportCopied] = useState(false);

  // Direct messages modal state + Moje poruke Inbox + Phone Reveal per ad
  const [msgModalAd, setMsgModalAd] = useState<ClassifiedAd | null>(null);
  const [showInboxModal, setShowInboxModal] = useState(false);
  const [revealedPhoneIds, setRevealedPhoneIds] = useState<Record<string, boolean>>({});
  const [msgText, setMsgText] = useState('');
  const [msgContact, setMsgContact] = useState('');
  const [selectedParticipantId, setSelectedParticipantId] = useState('');
  const [msgSending, setMsgSending] = useState(false);
  const [msgError, setMsgError] = useState<string | null>(null);

  // Form state
  const [adType, setAdType] = useState<ClassifiedAdType>('prodajem');
  const [category, setCategory] = useState<ClassifiedAdCategory>('stapovi');
  const [brand, setBrand] = useState('');
  const [technique, setTechnique] = useState<ClassifiedTechnique>('saran');
  const [condition, setCondition] = useState<ClassifiedCondition>('polovno');
  const [priceNegotiable, setPriceNegotiable] = useState(false);
  const [tradePossible, setTradePossible] = useState(false);
  const [deliveryMethod, setDeliveryMethod] = useState<ClassifiedDeliveryMethod>('oboje');
  const [rodLength, setRodLength] = useState('');
  const [castingWeight, setCastingWeight] = useState('');
  const [reelSize, setReelSize] = useState('');
  const [showOptionalSpecs, setShowOptionalSpecs] = useState(false);
  const [title, setTitle] = useState('');
  const [adRegion, setAdRegion] = useState('');
  const [description, setDescription] = useState('');
  const [priceInput, setPriceInput] = useState('');
  const [currency, setCurrency] = useState<ClassifiedCurrency>(() =>
    resolveDefaultCountry(activeCountryCode || defaultCountryCode) === 'RS' && lang === 'sr' ? 'RSD' : 'EUR'
  );
  const [phone, setPhone] = useState('');
  const [hasViber, setHasViber] = useState(false);
  const [hasWhatsApp, setHasWhatsApp] = useState(false);
  const [countryCode, setCountryCode] = useState<string>(() => resolveDefaultCountry(activeCountryCode || defaultCountryCode));
  const [city, setCity] = useState('');
  const [photos, setPhotos] = useState<string[]>([]);
  const [legalAccepted, setLegalAccepted] = useState(false);

  const [locatingForm, setLocatingForm] = useState(false);
  const [locatingFilter, setLocatingFilter] = useState(false);
  const [locationHint, setLocationHint] = useState<string | null>(null);
  const [locationErr, setLocationErr] = useState<string | null>(null);

  // Keep strict country filter synced with header/locked mode
  useEffect(() => {
    if (!isMultiCountry) {
      const lockedCode = resolveDefaultCountry(defaultCountryCode);
      setCountryFilter(lockedCode);
      setUserPickedCountry(false);
      return;
    }
    if (!userPickedCountry) {
      setCountryFilter(homeCountryCode);
    }
  }, [isMultiCountry, defaultCountryCode, homeCountryCode, userPickedCountry]);

  const [photoBusy, setPhotoBusy] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [formNotice, setFormNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!msgModalAd || !onSubscribeMessages) return;
    const unsub = onSubscribeMessages(msgModalAd);
    return () => {
      unsub?.();
    };
  }, [msgModalAd, onSubscribeMessages]);

  const activeThreadMessages = useMemo(() => {
    if (!msgModalAd) return [];
    const raw = messagesByAd[msgModalAd.id] || [];
    return [...raw].sort((a, b) => (a.createdAtIso || '').localeCompare(b.createdAtIso || ''));
  }, [msgModalAd, messagesByAd]);

  const participantOptions = useMemo(() => {
    if (!msgModalAd) return [];
    const map = new Map<string, string>();
    for (const msg of activeThreadMessages) {
      if (msg.participantId && msg.participantId !== msgModalAd.ownerId) {
        map.set(msg.participantId, msg.senderId === msg.participantId ? msg.senderName : msg.participantId);
      }
    }
    return Array.from(map.entries()).map(([id, name]) => ({ id, name }));
  }, [msgModalAd, activeThreadMessages]);

  useEffect(() => {
    if (participantOptions.length > 0 && !participantOptions.some((p) => p.id === selectedParticipantId)) {
      setSelectedParticipantId(participantOptions[participantOptions.length - 1].id);
    }
  }, [participantOptions, selectedParticipantId]);

  const formatAdPrice = (price: number, curr: ClassifiedCurrency): string => {
    if (!price || price <= 0) return extra.negotiable;
    const formatted = new Intl.NumberFormat(locale, {
      maximumFractionDigits: 0,
    }).format(Math.round(price));
    return `${formatted} ${curr}`;
  };

  const handleToggleRulesAccepted = (checked: boolean) => {
    setRulesReadAccepted(checked);
    try {
      if (checked) {
        localStorage.setItem(RULES_ACK_STORAGE_KEY, new Date().toISOString());
      } else {
        localStorage.removeItem(RULES_ACK_STORAGE_KEY);
      }
    } catch {
      // ignore storage errors
    }
    if (checked && formError === rulesAck.errRulesRequired) {
      setFormError(null);
    }
  };

  const isOwnedByMe = (ad: ClassifiedAd) =>
    Boolean((currentUserId && ad.ownerId === currentUserId) || (!currentUserId && ad.ownerId === 'local'));

  const myAdsCount = useMemo(
    () => ads.filter((a) => isOwnedByMe(a)).length,
    [ads, currentUserId]
  );

  const myActiveAdsCount = useMemo(
    () => ads.filter((a) => isOwnedByMe(a) && a.isActive && !a.isDeleted).length,
    [ads, currentUserId]
  );

  const atActiveLimit = !isAdmin && myActiveAdsCount >= MAX_ACTIVE_CLASSIFIEDS;

  const resetForm = () => {
    setEditingAd(null);
    setAdType('prodajem');
    setCategory('stapovi');
    setBrand('');
    setTechnique('saran');
    setCondition('polovno');
    setPriceNegotiable(false);
    setTradePossible(false);
    setDeliveryMethod('oboje');
    setRodLength('');
    setCastingWeight('');
    setReelSize('');
    setShowOptionalSpecs(false);
    setTitle('');
    setDescription('');
    setPriceInput('');
    const nextCountry = resolveDefaultCountry(
      isMultiCountry ? countryFilter || activeCountryCode || defaultCountryCode : defaultCountryCode
    );
    setCurrency(nextCountry === 'RS' && lang === 'sr' ? 'RSD' : 'EUR');
    setPhone('');
    setHasViber(false);
    setHasWhatsApp(false);
    setCountryCode(nextCountry);
    setAdRegion('');
    setCity('');
    setPhotos([]);
    setLegalAccepted(false);
    setLocationHint(null);
    setLocationErr(null);
    setFormError(null);
  };

  const myInboxThreads = useMemo(() => {
    const allKnownAds = [...ads, ...(crossCountryAds || [])];
    const uniqueById = new Map<string, ClassifiedAd>();
    allKnownAds.forEach((a) => uniqueById.set(a.id, a));
    const list: { ad: ClassifiedAd; messages: ClassifiedMessage[]; lastMsg: ClassifiedMessage }[] = [];
    Object.entries(messagesByAd).forEach(([adId, msgs]) => {
      if (!msgs || msgs.length === 0) return;
      const ad = uniqueById.get(adId);
      if (!ad) return;
      const relevant =
        isAdmin ||
        (currentUserId &&
          (ad.ownerId === currentUserId ||
            msgs.some((mItem) => mItem.senderId === currentUserId || mItem.participantId === currentUserId)));
      if (!relevant) return;
      const sorted = [...msgs].sort((a, b) => (b.createdAtIso || '').localeCompare(a.createdAtIso || ''));
      list.push({ ad, messages: sorted, lastMsg: sorted[0] });
    });
    return list.sort((a, b) =>
      (b.lastMsg.createdAtIso || '').localeCompare(a.lastMsg.createdAtIso || '')
    );
  }, [ads, crossCountryAds, messagesByAd, currentUserId, isAdmin]);

  const openCreateForm = () => {
    setActionError(null);
    if (!hasPremiumAccess && !isAdmin) {
      if (onRequirePremium) {
        onRequirePremium(
          lang === 'sr'
            ? 'Postavljanje novih malih oglasa dostupno je uz godišnji Premium nalog (pregled oglasa je besplatan).'
            : 'Posting new classified ads requires an annual Premium membership (browsing ads is free).'
        );
      }
      return;
    }
    if (atActiveLimit) {
      setActionError(upg.activeLimitReached);
      return;
    }
    resetForm();
    setFormNotice(null);
    setShowForm(true);
  };

  const openEditForm = (ad: ClassifiedAd) => {
    setActionError(null);
    setEditingAd(ad);
    const hasTrade = Boolean(ad.tradePossible || ad.adType === 'menjam');
    setAdType(ad.adType === 'menjam' ? 'prodajem' : ad.adType);
    setCategory(normalizeCategory(ad.category));
    setBrand(ad.brand || '');
    setTechnique(ad.technique || 'saran');
    setCondition(ad.condition || 'polovno');
    setPriceNegotiable(Boolean(ad.priceNegotiable || ad.priceRsd <= 0));
    setTradePossible(hasTrade);
    setDeliveryMethod(ad.deliveryMethod || 'oboje');
    setRodLength(ad.rodLength || '');
    setCastingWeight(ad.castingWeight || '');
    setReelSize(ad.reelSize || '');
    setShowOptionalSpecs(
      Boolean(hasTrade || ad.rodLength || ad.castingWeight || ad.reelSize || ad.hasViber || ad.hasWhatsApp)
    );
    setTitle(ad.title);
    setDescription(ad.description);
    setPriceInput(ad.priceRsd > 0 ? String(ad.priceRsd) : '');
    setCurrency(ad.currency);
    setPhone(ad.phone);
    setHasViber(Boolean(ad.hasViber));
    setHasWhatsApp(Boolean(ad.hasWhatsApp));
    setCountryCode(ad.countryCode || resolveDefaultCountry(activeCountryCode || defaultCountryCode));
    setAdRegion(ad.region || '');
    setCity(ad.city || '');
    setPhotos(getAdPhotos(ad));
    setLegalAccepted(false);
    setLocationHint(null);
    setLocationErr(null);
    setFormError(null);
    setFormNotice(null);
    setShowForm(true);
  };

  const detectLocationFor = (target: 'form' | 'filter') => {
    if (!navigator.geolocation) {
      if (target === 'form') {
        setLocationErr(contactLoc.locationUnsupported);
      } else {
        setFormNotice(contactLoc.locationUnsupported);
      }
      return;
    }

    if (target === 'form') {
      setLocatingForm(true);
      setLocationHint(null);
      setLocationErr(null);
    } else {
      setLocatingFilter(true);
    }

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const lat = pos.coords.latitude;
          const lng = pos.coords.longitude;
          const acceptLang = lang === 'other' ? 'en' : lang;
          const geoRes = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&accept-language=${acceptLang}`
          )
            .then((r) => (r.ok ? r.json() : null))
            .catch(() => null);

          const addr = (geoRes as { address?: Record<string, string> } | null)?.address;
          const detectedCode = (addr?.country_code || '').toUpperCase();
          const detectedCity = (
            addr?.city ||
            addr?.town ||
            addr?.village ||
            addr?.municipality ||
            addr?.suburb ||
            addr?.county ||
            ''
          ).trim();

          const matchedCountry = EUROPEAN_COUNTRIES.find((c) => c.code === detectedCode);

          if (target === 'form') {
            if (matchedCountry) {
              setCountryCode(matchedCountry.code);
            }
            if (detectedCity) {
              setCity(detectedCity.slice(0, 80));
            }
            if (matchedCountry) {
              const cName = matchedCountry.names[lang] || matchedCountry.names.en;
              setLocationHint(
                `${contactLoc.locationDetected}: ${[detectedCity, cName].filter(Boolean).join(', ')}`
              );
            } else if (detectedCity) {
              setLocationHint(contactLoc.locationOutsideEurope);
            } else {
              setLocationErr(contactLoc.locationDenied);
            }
          } else {
            if (matchedCountry) {
              if (isMultiCountry) {
                setCountryFilter(matchedCountry.code);
                setUserPickedCountry(true);
                setRegionFilter('ALL');
              }
              if (detectedCity) {
                setSearchQuery(detectedCity);
              }
              const cName = matchedCountry.names[lang] || matchedCountry.names.en;
              setFormNotice(
                `${contactLoc.locationDetected}: ${[detectedCity, cName].filter(Boolean).join(', ')}`
              );
            } else {
              setFormNotice(contactLoc.locationOutsideEurope);
            }
          }
        } catch {
          if (target === 'form') {
            setLocationErr(contactLoc.locationDenied);
          }
        } finally {
          if (target === 'form') {
            setLocatingForm(false);
          } else {
            setLocatingFilter(false);
          }
        }
      },
      () => {
        if (target === 'form') {
          setLocationErr(contactLoc.locationDenied);
          setLocatingForm(false);
        } else {
          setFormNotice(contactLoc.locationDenied);
          setLocatingFilter(false);
        }
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 }
    );
  };

  const handlePhotoFiles = async (fileList: File[]) => {
    if (fileList.length === 0) return;

    const remainingSlots = Math.max(0, MAX_AD_PHOTOS - photos.length);
    if (remainingSlots === 0) return;

    const filesToProcess = fileList.slice(0, remainingSlots);
    setPhotoBusy(true);
    setFormError(null);
    try {
      const processed: string[] = [];
      for (const file of filesToProcess) {
        let compressed = await compressImageFile(file, 740, 0.62, 100000);
        if (compressed.length > 195000) {
          compressed = await compressImageFile(file, 540, 0.48, 92000);
        }
        if (compressed.length > 198000) {
          setFormError(extra.errImgSize);
          continue;
        }
        processed.push(compressed);
      }
      if (processed.length > 0) {
        setPhotos((prev) => [...prev, ...processed].slice(0, MAX_AD_PHOTOS));
      }
    } catch (err) {
      setFormError(err instanceof Error ? err.message : extra.errImgProc);
    } finally {
      setPhotoBusy(false);
    }
  };

  const handleRemovePhoto = (index: number) => {
    setPhotos((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSetCoverPhoto = (index: number) => {
    if (index <= 0) return;
    setPhotos((prev) => {
      if (index >= prev.length) return prev;
      const chosen = prev[index];
      return [chosen, ...prev.filter((_, i) => i !== index)];
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFormNotice(null);
    setActionError(null);

    if (!editingAd && atActiveLimit) {
      setFormError(upg.activeLimitReached);
      return;
    }

    const cleanTitle = title.trim();
    const cleanDesc = description.trim();
    const cleanPhone = phone.trim();
    const cleanCity = city.trim();
    const parsedPrice = priceInput.trim() === '' ? 0 : Number(priceInput.replace(',', '.'));
    const chosenCountryName = getLocalizedCountryName(countryCode, 'en') || countryCode;

    if (!hasPremiumAccess && !isAdmin) {
      if (onRequirePremium) {
        onRequirePremium(
          lang === 'sr'
            ? 'Objavljivanje i izmena oglasa dostupni su uz godišnji Premium nalog.'
            : 'Publishing and editing ads requires an annual Premium membership.'
        );
      }
      return;
    }

    if (cleanTitle.length < 2) {
      setFormError(extra.errTitle);
      return;
    }
    if (cleanDesc.length < 3) {
      setFormError(extra.errDesc);
      return;
    }
    if (containsProhibitedGear(`${cleanTitle} ${cleanDesc}`)) {
      setFormError(legal.errProhibitedGear);
      return;
    }
    if (containsPhoneNumber(`${cleanTitle} ${cleanDesc}`)) {
      setFormError(
        lang === 'sr'
          ? 'Broj telefona ne sme da stoji u naslovu ili opisu oglasa — unesi ga isključivo u namensko polje „Kontakt telefon“.'
          : 'Do not place phone numbers in the title or description — enter it strictly in the dedicated Contact Phone field.'
      );
      return;
    }
    if (cleanPhone.length < 3) {
      setFormError(extra.errPhone);
      return;
    }
    if (Number.isNaN(parsedPrice) || parsedPrice < 0 || parsedPrice > 10000000) {
      setFormError(extra.errPrice);
      return;
    }
    if (!rulesReadAccepted) {
      setFormError(rulesAck.errRulesRequired);
      return;
    }
    if (!legalAccepted) {
      setFormError(legal.errLegalRequired);
      return;
    }

    const cleanBrand = brand.trim().slice(0, 60) || undefined;
    const cleanPhotos = photos.slice(0, MAX_AD_PHOTOS);
    const effectivePrice = priceNegotiable ? 0 : Math.round(parsedPrice);
    setSubmitting(true);
    try {
      if (editingAd) {
        await onUpdateAd(editingAd.id, {
          adType,
          category,
          brand: cleanBrand,
          technique,
          condition,
          priceNegotiable: priceNegotiable || effectivePrice <= 0,
          tradePossible,
          deliveryMethod,
          rodLength: rodLength.trim().slice(0, 30) || undefined,
          castingWeight: castingWeight.trim().slice(0, 30) || undefined,
          reelSize: reelSize.trim().slice(0, 30) || undefined,
          title: cleanTitle.slice(0, 120),
          description: cleanDesc.slice(0, 600),
          priceRsd: effectivePrice,
          currency,
          phone: cleanPhone.slice(0, 40),
          hasViber,
          hasWhatsApp,
          countryCode,
          countryName: chosenCountryName,
          region:
            (adRegion.trim() || inferRegionFromCity(cleanCity, countryCode) || '').slice(0, 80) ||
            undefined,
          city: cleanCity ? cleanCity.slice(0, 80) : undefined,
          photos: cleanPhotos,
          photoDataUrl: cleanPhotos[0],
          isActive: editingAd.isActive,
          rulesAccepted: true,
          legalDeclarationAccepted: true,
        });
        setFormNotice(extra.savedUpdated);
      } else {
        await onCreateAd({
          adType,
          category,
          brand: cleanBrand,
          technique,
          condition,
          priceNegotiable: priceNegotiable || effectivePrice <= 0,
          tradePossible,
          deliveryMethod,
          rodLength: rodLength.trim().slice(0, 30) || undefined,
          castingWeight: castingWeight.trim().slice(0, 30) || undefined,
          reelSize: reelSize.trim().slice(0, 30) || undefined,
          title: cleanTitle.slice(0, 120),
          description: cleanDesc.slice(0, 600),
          priceRsd: effectivePrice,
          currency,
          phone: cleanPhone.slice(0, 40),
          hasViber,
          hasWhatsApp,
          countryCode,
          countryName: chosenCountryName,
          region:
            (adRegion.trim() || inferRegionFromCity(cleanCity, countryCode) || '').slice(0, 80) ||
            undefined,
          city: cleanCity ? cleanCity.slice(0, 80) : undefined,
          photos: cleanPhotos.length > 0 ? cleanPhotos : undefined,
          photoDataUrl: cleanPhotos[0],
          rulesAccepted: true,
          legalDeclarationAccepted: true,
        });
        setFormNotice(
          isSignedIn
            ? isAdmin
              ? extra.savedCloud
              : lang === 'sr'
                ? 'Oglas je poslat i čeka ručno odobrenje administratora pre javnog prikaza.'
                : 'Listing submitted and awaiting administrator approval before public display.'
            : extra.savedLocal
        );
      }
      resetForm();
      setShowForm(false);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : extra.errSave);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSendMessageSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!msgModalAd || !onSendMessage) return;
    setMsgError(null);
    const cleanMsg = msgText.trim();
    if (cleanMsg.length < 1) {
      setMsgError(extra.errMsgEmpty);
      return;
    }

    const isAdOwner = Boolean(currentUserId && msgModalAd.ownerId === currentUserId);
    const targetParticipant = isAdOwner ? selectedParticipantId || undefined : undefined;

    setMsgSending(true);
    try {
      await onSendMessage(msgModalAd, {
        message: cleanMsg.slice(0, 500),
        senderContact: msgContact.trim() ? msgContact.trim().slice(0, 80) : undefined,
        participantId: targetParticipant,
      });
      setMsgText('');
    } catch (err) {
      setMsgError(err instanceof Error ? err.message : extra.errMsgSend);
    } finally {
      setMsgSending(false);
    }
  };

  const visibleBaseAds = useMemo(() => {
    return ads.filter((ad) => {
      const mine = isOwnedByMe(ad);
      const daysLeft = getDaysRemaining(ad);
      const expired = daysLeft !== null && daysLeft <= 0;
      const pending = ad.approvalStatus === 'pending';
      const rejected = ad.approvalStatus === 'rejected';
      // Auto-hide expired, pending, or rejected ads for non-owners/non-admins
      if (!isAdmin && !mine) {
        if (!ad.isActive || expired || pending || rejected) return false;
      }
      return true;
    });
  }, [ads, isAdmin, currentUserId]);

  // Strict single-country base list (never mixes countries)
  const countryBaseAds = useMemo(() => {
    const activeCode = countryFilter.toUpperCase();
    return visibleBaseAds.filter((ad) => (ad.countryCode || 'RS').toUpperCase() === activeCode);
  }, [visibleBaseAds, countryFilter]);

  const matchesSearchAndGearFilters = (ad: ClassifiedAd, ignoreCountryAndRegion: boolean): boolean => {
    const q = searchQuery.trim().toLowerCase();
    const specQ = specFilterText.trim().toLowerCase();
    if (sponsorFilter) {
      const matchesShop =
        (ad.sponsorShopId && ad.sponsorShopId === sponsorFilter.id) ||
        (sponsorFilter.ownerId && ad.ownerId === sponsorFilter.ownerId) ||
        ad.authorName.toLowerCase().includes(sponsorFilter.name.toLowerCase());
      if (!matchesShop) return false;
    }
    if (onlyMyAds && !isOwnedByMe(ad)) return false;
    if (filterType !== 'sve' && ad.adType !== filterType) return false;
    if (categoryFilter !== 'ALL') {
      const adCat = normalizeCategory(ad.category);
      if (adCat !== categoryFilter) return false;
    }
    if (techniqueFilter !== 'ALL' && ad.technique !== techniqueFilter) return false;
    if (conditionFilter !== 'ALL' && ad.condition !== conditionFilter) return false;
    if (priceModeFilter === 'RSD' && (ad.currency !== 'RSD' || ad.priceRsd <= 0)) return false;
    if (priceModeFilter === 'EUR' && (ad.currency !== 'EUR' || ad.priceRsd <= 0)) return false;
    if (priceModeFilter === 'NEGOTIABLE' && !(ad.priceNegotiable || ad.priceRsd <= 0)) return false;
    if (deliveryFilter !== 'ALL') {
      const del = ad.deliveryMethod || 'oboje';
      if (deliveryFilter === 'licno' && del !== 'licno' && del !== 'oboje') return false;
      if (deliveryFilter === 'kurir' && del !== 'kurir' && del !== 'oboje') return false;
      if (deliveryFilter === 'oboje' && del !== 'oboje') return false;
    }
    if (tradePossibleFilter && !(ad.tradePossible || ad.adType === 'menjam')) return false;
    if (!ignoreCountryAndRegion) {
      const adCode = (ad.countryCode || 'RS').toUpperCase();
      if (adCode !== countryFilter.toUpperCase()) return false;
      if (!matchesRegionFilter(ad, regionFilter)) return false;
    }
    if (specQ) {
      const specBlob = `${ad.brand || ''} ${ad.rodLength || ''} ${ad.castingWeight || ''} ${ad.reelSize || ''} ${ad.title} ${ad.description}`.toLowerCase();
      if (!specBlob.includes(specQ)) return false;
    }
    if (!q) return true;
    const localizedCountry = getLocalizedCountryName(ad.countryCode, lang).toLowerCase();
    const catLabel = (upg.categories[normalizeCategory(ad.category)] || '').toLowerCase();
    const resolvedReg = resolveItemRegion(ad).toLowerCase();
    return (
      (ad.brand || '').toLowerCase().includes(q) ||
      ad.title.toLowerCase().includes(q) ||
      ad.description.toLowerCase().includes(q) ||
      catLabel.includes(q) ||
      (ad.city || '').toLowerCase().includes(q) ||
      resolvedReg.includes(q) ||
      (ad.countryName || '').toLowerCase().includes(q) ||
      localizedCountry.includes(q) ||
      (ad.rodLength || '').toLowerCase().includes(q) ||
      (ad.castingWeight || '').toLowerCase().includes(q) ||
      (ad.reelSize || '').toLowerCase().includes(q) ||
      ad.phone.toLowerCase().includes(q) ||
      ad.authorName.toLowerCase().includes(q)
    );
  };

  const filteredAds = useMemo(() => {
    const list = countryBaseAds.filter((ad) => matchesSearchAndGearFilters(ad, false));

    if (sortBy === 'price_asc' || sortBy === 'price_desc') {
      return [...list].sort((a, b) => {
        const pa = normalizedPriceEur(a);
        const pb = normalizedPriceEur(b);
        if (pa < 0 && pb < 0) return (b.createdAtIso || '').localeCompare(a.createdAtIso || '');
        if (pa < 0) return 1;
        if (pb < 0) return -1;
        return sortBy === 'price_asc' ? pa - pb : pb - pa;
      });
    }

    return [...list].sort((a, b) => (b.createdAtIso || '').localeCompare(a.createdAtIso || ''));
  }, [
    countryBaseAds,
    sponsorFilter,
    onlyMyAds,
    filterType,
    categoryFilter,
    techniqueFilter,
    conditionFilter,
    priceModeFilter,
    deliveryFilter,
    tradePossibleFilter,
    countryFilter,
    regionFilter,
    specFilterText,
    searchQuery,
    sortBy,
    lang,
    currentUserId,
    upg,
  ]);

  // Cross-country smart match detection: triggers when category is selected OR search/spec/trade filter is active
  const hasCrossCountryTrigger =
    categoryFilter !== 'ALL' ||
    searchQuery.trim().length > 0 ||
    specFilterText.trim().length > 0 ||
    tradePossibleFilter;

  const crossCountryMatches = useMemo(() => {
    if (!hasCrossCountryTrigger || onlyMyAds) return [];
    const pool = crossCountryAds && crossCountryAds.length > 0 ? crossCountryAds : ads;
    const activeCode = countryFilter.toUpperCase();
    const countsByCountry = new Map<string, number>();

    for (const ad of pool) {
      const daysLeft = getDaysRemaining(ad);
      const expired = daysLeft !== null && daysLeft <= 0;
      const pending = ad.approvalStatus === 'pending';
      const rejected = ad.approvalStatus === 'rejected';
      if (!ad.isActive || ad.isDeleted || expired || pending || rejected) continue;

      const adCode = (ad.countryCode || 'RS').toUpperCase();
      if (adCode === activeCode) continue;
      if (!EUROPEAN_COUNTRIES.some((c) => c.code === adCode)) continue;

      if (!matchesSearchAndGearFilters(ad, true)) continue;
      countsByCountry.set(adCode, (countsByCountry.get(adCode) || 0) + 1);
    }

    return Array.from(countsByCountry.entries())
      .map(([code, count]) => ({
        code,
        count,
        flag: getCountryFlag(code),
        name: getLocalizedCountryName(code, lang) || code,
      }))
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
  }, [
    hasCrossCountryTrigger,
    onlyMyAds,
    crossCountryAds,
    ads,
    countryFilter,
    sponsorFilter,
    filterType,
    categoryFilter,
    techniqueFilter,
    conditionFilter,
    priceModeFilter,
    deliveryFilter,
    tradePossibleFilter,
    specFilterText,
    searchQuery,
    lang,
    upg,
  ]);

  const sellCount = useMemo(() => countryBaseAds.filter((a) => a.adType === 'prodajem').length, [countryBaseAds]);
  const buyCount = useMemo(() => countryBaseAds.filter((a) => a.adType === 'kupujem').length, [countryBaseAds]);
  const sponsorCount = useMemo(() => countryBaseAds.filter((a) => a.adType === 'sponzor').length, [countryBaseAds]);

  const generalSponsors = useMemo(() => {
    return shops.filter(
      (s) =>
        (s.adApprovalStatus === 'approved' || s.isBuiltin) &&
        s.sponsorTier === 'generalni'
    );
  }, [shops]);

  const [generalSlideIdx, setGeneralSlideIdx] = useState(0);

  useEffect(() => {
    setGeneralSlideIdx(0);
  }, [generalSponsors.length]);

  useEffect(() => {
    if (generalSponsors.length <= 1) return;
    const timer = window.setInterval(() => {
      setGeneralSlideIdx((prev) => (prev + 1) % generalSponsors.length);
    }, 8000);
    return () => window.clearInterval(timer);
  }, [generalSponsors.length]);

  const activeGeneralSponsor =
    generalSponsors.length > 0
      ? generalSponsors[generalSlideIdx % generalSponsors.length]
      : null;

  return (
    <div className="space-y-6">
      {/* Generalni sponzor na vrhu Malih oglasa */}
      {activeGeneralSponsor ? (
        <section
          aria-label={lang === 'sr' ? 'Generalni sponzor — Mali oglasi' : 'General Sponsor — Classifieds'}
          className="rounded-2xl border border-[#D97706]/45 bg-gradient-to-r from-[#141E19] via-[#134E3A] to-[#1B3A2C] p-4 sm:p-5 text-white shadow-sm space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-md bg-[#F59E0B] px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#141E19]">
                <Crown className="h-3 w-3" aria-hidden="true" />
                {lang === 'sr' ? 'Generalni sponzor' : 'General Sponsor'}
              </span>
              <span className="font-semibold text-[#FDE68A]">
                {[
                  activeGeneralSponsor.city,
                  activeGeneralSponsor.countryCode
                    ? getLocalizedCountryName(activeGeneralSponsor.countryCode, lang)
                    : null,
                ]
                  .filter(Boolean)
                  .join(' · ')}
              </span>
              {generalSponsors.length > 1 && (
                <span className="font-mono text-[10px] text-white/70">
                  {(generalSlideIdx % generalSponsors.length) + 1}/{generalSponsors.length}
                </span>
              )}
            </div>
            <div className="flex items-center gap-1.5">
              {generalSponsors.length > 1 && (
                <>
                  <button
                    type="button"
                    aria-label={lang === 'sr' ? 'Prethodni sponzor' : 'Previous sponsor'}
                    onClick={() =>
                      setGeneralSlideIdx(
                        (prev) => (prev - 1 + generalSponsors.length) % generalSponsors.length
                      )
                    }
                    className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-white/20 bg-white/10 text-white hover:bg-white/20"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label={lang === 'sr' ? 'Sledeći sponzor' : 'Next sponsor'}
                    onClick={() =>
                      setGeneralSlideIdx((prev) => (prev + 1) % generalSponsors.length)
                    }
                    className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-white/20 bg-white/10 text-white hover:bg-white/20"
                  >
                    <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </>
              )}
              {onOpenSponsorsTab && (
                <button
                  type="button"
                  onClick={onOpenSponsorsTab}
                  className="inline-flex h-7 items-center gap-1 rounded-lg border border-white/25 bg-white/10 px-2.5 text-[11px] font-semibold text-white hover:bg-white/20"
                >
                  <Store className="h-3 w-3" aria-hidden="true" />
                  {lang === 'sr' ? 'Svi sponzori' : 'All sponsors'}
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3.5 min-w-0">
              {activeGeneralSponsor.photoDataUrl ? (
                <img
                  src={activeGeneralSponsor.photoDataUrl}
                  alt={activeGeneralSponsor.name}
                  referrerPolicy="no-referrer"
                  className="h-16 w-20 shrink-0 rounded-xl border border-white/20 object-cover bg-white/10"
                />
              ) : (
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-[#F59E0B] font-display text-lg font-extrabold text-[#141E19]">
                  {activeGeneralSponsor.name.slice(0, 2).toUpperCase()}
                </div>
              )}
              <div className="min-w-0">
                <h2 className="font-display text-base sm:text-lg font-bold text-white truncate">
                  {activeGeneralSponsor.name}
                </h2>
                {(activeGeneralSponsor.memberBenefit ||
                  activeGeneralSponsor.dailyOffer ||
                  activeGeneralSponsor.shortDescription) && (
                  <p className="mt-0.5 text-xs sm:text-sm text-white/85 line-clamp-2">
                    {activeGeneralSponsor.memberBenefit ||
                      activeGeneralSponsor.dailyOffer ||
                      activeGeneralSponsor.shortDescription}
                  </p>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {activeGeneralSponsor.phone && (
                <a
                  href={`tel:${activeGeneralSponsor.phone.replace(/\s+/g, '')}`}
                  className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl bg-white/15 border border-white/25 px-3.5 text-xs font-bold text-white hover:bg-white/25 whitespace-nowrap"
                >
                  <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                  {lang === 'sr' ? 'Pozovi' : 'Call'}
                </a>
              )}
              {(() => {
                const safeUrl = normalizeWebsiteUrl(activeGeneralSponsor.websiteUrl);
                if (!safeUrl) return null;
                return (
                  <a
                    href={safeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl bg-[#F59E0B] px-4 text-xs font-extrabold text-[#141E19] hover:bg-[#D97706] hover:text-white whitespace-nowrap"
                  >
                    <span>{lang === 'sr' ? 'Poseti sajt' : 'Visit site'}</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                );
              })()}
            </div>
          </div>
        </section>
      ) : (
        <section
          aria-label={lang === 'sr' ? 'Generalni sponzor — Mali oglasi' : 'General Sponsor — Classifieds'}
          className="rounded-2xl border border-[#D97706]/35 bg-gradient-to-r from-[#141E19] via-[#134E3A] to-[#1D3B2E] p-4 sm:p-5 text-white shadow-sm"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F59E0B] text-[#141E19] shadow-xs">
                <Crown className="h-5 w-5" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-md bg-[#F59E0B] px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#141E19]">
                    {lang === 'sr' ? 'Generalni sponzor' : 'General Sponsor'}
                  </span>
                  <span className="rounded-md bg-white/15 px-2 py-0.5 text-[10px] font-bold text-[#FDE68A]">
                    {lang === 'sr' ? 'Slobodno mesto' : 'Open slot'}
                  </span>
                </div>
                <h2 className="mt-1.5 font-display text-sm sm:text-base font-bold text-white">
                  {lang === 'sr'
                    ? 'Generalni sponzor — Mali oglasi (Kupujem / Prodajem)'
                    : 'General Sponsor — Classifieds (Buy / Sell)'}
                </h2>
                <p className="mt-0.5 text-xs text-white/80">
                  {lang === 'sr'
                    ? 'Ekskluzivno mesto na vrhu malih oglasa za glavnog pokrovitelja EuroFishHub zajednice.'
                    : 'Exclusive top placement in Classifieds for the main patron of the EuroFishHub community.'}
                </p>
              </div>
            </div>

            {onOpenSponsorsTab && (
              <button
                type="button"
                onClick={onOpenSponsorsTab}
                className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#F59E0B] px-4 text-xs font-extrabold text-[#141E19] hover:bg-[#D97706] hover:text-white whitespace-nowrap"
              >
                <Store className="h-3.5 w-3.5" aria-hidden="true" />
                {lang === 'sr' ? 'Postani generalni sponzor' : 'Become General Sponsor'}
              </button>
            )}
          </div>
        </section>
      )}

      {/* Header & Controls */}
      <section className="rounded-2xl border border-[#DDE3DA] bg-white p-5 sm:p-6 shadow-xs">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#134E3A]">
              <Tag className="h-4 w-4" aria-hidden="true" />
              <span>{extra.badgeLabel}</span>
              {!isAdmin && (isSignedIn || myActiveAdsCount > 0) && (
                <span
                  className={`rounded-md px-2 py-0.5 text-[11px] font-bold normal-case tracking-normal tabular-nums ${
                    atActiveLimit
                      ? 'bg-[#FEF3C7] text-[#92400E] border border-[#F59E0B]/50'
                      : 'bg-[#EEF2EC] text-[#134E3A]'
                  }`}
                >
                  {upg.activeLimitBadge(myActiveAdsCount, MAX_ACTIVE_CLASSIFIEDS)}
                </span>
              )}
            </div>
            <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-[#141E19]">
              {m.classifieds.title}
            </h1>
            <p className="mt-1 text-sm text-[#5C6B63]">{m.classifieds.subtitle}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {isSignedIn && (
              <button
                type="button"
                onClick={() => {
                  if (!hasPremiumAccess && !isAdmin && myInboxThreads.length === 0) {
                    if (onRequirePremium) {
                      onRequirePremium(
                        lang === 'sr'
                          ? 'Slanje poruka prodavcima i „Moje poruke“ dostupni su uz godišnji Premium nalog.'
                          : 'Seller messaging and My Messages inbox require an annual Premium membership.'
                      );
                    }
                    return;
                  }
                  setShowInboxModal(true);
                }}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#134E3A]/35 bg-[#EEF2EC] px-3.5 py-2 text-sm font-semibold text-[#134E3A] hover:bg-[#E1EAE0] cursor-pointer"
              >
                <Mail className="h-4 w-4" aria-hidden="true" />
                <span>{lang === 'sr' ? 'Moje poruke' : 'My Messages'}</span>
                {myInboxThreads.length > 0 && (
                  <span className="rounded-md bg-[#134E3A] px-1.5 py-0.5 text-[11px] font-bold text-white tabular-nums">
                    {myInboxThreads.length}
                  </span>
                )}
              </button>
            )}
            {!isSignedIn ? (
              <button
                type="button"
                onClick={onSignIn}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#134E3A] px-4 py-2 text-sm font-semibold text-white shadow-xs hover:bg-[#0F3F2F] cursor-pointer"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                {lang === 'sr'
                  ? 'Prijavi se da postaviš oglas'
                  : 'Sign in to post an ad'}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  if (showForm && !editingAd) {
                    setShowForm(false);
                  } else {
                    openCreateForm();
                  }
                }}
                className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold text-white shadow-xs transition-colors ${
                  atActiveLimit && !(showForm && !editingAd)
                    ? 'bg-[#5C6B63] hover:bg-[#47554E]'
                    : 'bg-[#134E3A] hover:bg-[#0F3F2F]'
                }`}
              >
                {showForm && !editingAd ? (
                  <>
                    <X className="h-4 w-4" aria-hidden="true" />
                    {extra.formClose}
                  </>
                ) : (
                  <>
                    {!hasPremiumAccess && !isAdmin ? (
                      <Lock className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Plus className="h-4 w-4" aria-hidden="true" />
                    )}
                    {m.classifieds.newAdBtn}
                  </>
                )}
              </button>
            )}
          </div>
        </div>

        {!isSignedIn && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#134E3A]/30 bg-[#EEF4F0] px-3.5 py-2.5 text-xs text-[#141E19]">
            <span>
              {lang === 'sr'
                ? 'Možeš slobodno da pregledaš oglase. Za kontakt telefon, poruke prodavcima i postavljanje oglasa potrebna je prijava (30 dana besplatno).'
                : 'You can freely browse listings. Sign in (30-day free trial) to view phone contacts, message sellers, or post ads.'}
            </span>
            <button
              type="button"
              onClick={onSignIn}
              className="rounded-lg bg-[#134E3A] px-3 py-1.5 text-[11px] font-bold text-white hover:bg-[#0F3F2F] shrink-0 cursor-pointer"
            >
              {lang === 'sr' ? 'Prijavi se' : 'Sign in'}
            </button>
          </div>
        )}

        {/* Safe Trading Warning & Active Sponsor Filter Banner */}
        <div className="mt-4 flex items-start gap-2 rounded-xl border border-[#FDE68A] bg-[#FFFBEB] px-3.5 py-2.5 text-xs text-[#92400E]">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#B45309]" aria-hidden="true" />
          <p className="leading-snug">{legal.buyerSafetyNotice}</p>
        </div>

        {sponsorFilter && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#7C3AED]/30 bg-[#F5F3FF] px-3.5 py-2.5 text-xs font-semibold text-[#5B21B6]">
            <span>
              {lang === 'sr'
                ? `Prikazani oglasi sponzora: ${sponsorFilter.name}`
                : `Showing listings by sponsor: ${sponsorFilter.name}`}
            </span>
            {onClearSponsorFilter && (
              <button
                type="button"
                onClick={onClearSponsorFilter}
                className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-[11px] font-bold text-[#5B21B6] border border-[#DDD6FE] hover:bg-[#EDE9FE]"
              >
                <X className="h-3 w-3" aria-hidden="true" />
                {lang === 'sr' ? 'Prikaži sve oglase' : 'Show all listings'}
              </button>
            )}
          </div>
        )}

        {/* Primary Market Bar: Country (with flag, strict 1-country isolation) + Category + Search */}
        <div className="mt-4 flex flex-col gap-3">
          <div className="grid grid-cols-1 gap-2.5 lg:grid-cols-12">
            {/* 1. Strict Single-Country Selector with Flag */}
            <div className="lg:col-span-4 flex items-center gap-2">
              {isMultiCountry ? (
                <div className="flex flex-1 items-center gap-2 rounded-xl border border-[#134E3A]/35 bg-[#ECFDF5]/60 px-3 transition-colors focus-within:border-[#134E3A] focus-within:bg-white">
                  <span className="text-base leading-none shrink-0" aria-hidden="true">
                    {getCountryFlag(countryFilter)}
                  </span>
                  <select
                    aria-label={market.countrySelectLabel}
                    value={countryFilter}
                    onChange={(e) => {
                      setCountryFilter(e.target.value);
                      setUserPickedCountry(true);
                      setRegionFilter('ALL');
                      setLockedCrossNotice(false);
                    }}
                    className="min-h-[44px] w-full bg-transparent py-2 pr-1 text-xs sm:text-sm font-bold text-[#134E3A] focus:outline-none"
                  >
                    {enabledCountries.map((cItem) => (
                      <option key={cItem.code} value={cItem.code}>
                        {getCountryFlag(cItem.code)} {cItem.names[lang] || cItem.names.en} ({cItem.code})
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <div
                  aria-label={market.countrySelectLabel}
                  className="inline-flex min-h-[44px] flex-1 items-center justify-between gap-2 rounded-xl border border-[#134E3A]/30 bg-[#ECFDF5]/60 px-3 text-xs sm:text-sm font-bold text-[#134E3A]"
                >
                  <span className="inline-flex items-center gap-2 truncate">
                    <span className="text-base leading-none" aria-hidden="true">
                      {getCountryFlag(countryFilter)}
                    </span>
                    <span className="truncate">
                      {getLocalizedCountryName(countryFilter, lang) || countryFilter}
                    </span>
                  </span>
                  <Lock className="h-3.5 w-3.5 shrink-0 opacity-70" aria-hidden="true" />
                </div>
              )}

              {isMultiCountry && countryFilter !== homeCountryCode && (
                <button
                  type="button"
                  onClick={() => {
                    setCountryFilter(homeCountryCode);
                    setUserPickedCountry(false);
                    setRegionFilter('ALL');
                  }}
                  title={market.backToHomeCountry(
                    getCountryFlag(homeCountryCode),
                    getLocalizedCountryName(homeCountryCode, lang) || homeCountryCode
                  )}
                  className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-2.5 text-xs font-semibold text-[#134E3A] transition-colors hover:bg-[#EEF2EC]"
                >
                  <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span className="hidden sm:inline">{getCountryFlag(homeCountryCode)}</span>
                </button>
              )}
            </div>

            {/* 2. Language-Independent Category Selector */}
            <div className="lg:col-span-3 flex items-center gap-2 rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 focus-within:border-[#134E3A] focus-within:bg-white">
              <Layers className="h-4 w-4 text-[#134E3A] shrink-0" aria-hidden="true" />
              <select
                aria-label={upg.categoryLabel}
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value as 'ALL' | ClassifiedAdCategory)}
                className="min-h-[44px] w-full bg-transparent py-2 pr-1 text-xs sm:text-sm font-semibold text-[#141E19] focus:outline-none"
              >
                <option value="ALL">{upg.allCategoriesOption}</option>
                {CATEGORY_ORDER.map((catKey) => (
                  <option key={catKey} value={catKey}>
                    {upg.categories[catKey]}
                  </option>
                ))}
              </select>
            </div>

            {/* 3. Item / Brand / City Search */}
            <div className="lg:col-span-5 relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5C6B63]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={market.searchPlaceholder}
                className="min-h-[44px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] pl-9 pr-9 py-2 text-sm text-[#141E19] placeholder:text-[#5C6B63] focus:border-[#134E3A] focus:bg-white focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-[#5C6B63] hover:bg-[#EEF2EC] hover:text-[#141E19]"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>

          {/* Secondary Row: Ad Type + My Ads + Region (for selected country) + Smart Filters + GPS + Sort */}
          <div className="flex flex-wrap items-center gap-2">
            <div
              role="group"
              aria-label={m.classifieds.adTypeLabel}
              className="inline-flex flex-wrap gap-1 rounded-xl bg-[#F7F8F5] p-1 border border-[#DDE3DA]"
            >
              <button
                type="button"
                onClick={() => setFilterType('sve')}
                className={`min-h-[38px] rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors tabular-nums ${
                  filterType === 'sve'
                    ? 'bg-[#134E3A] text-white shadow-xs'
                    : 'text-[#47554E] hover:text-[#141E19]'
                }`}
              >
                {extra.allAdsCountPrefix} ({countryBaseAds.length})
              </button>
              <button
                type="button"
                onClick={() => setFilterType('prodajem')}
                className={`min-h-[38px] rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors tabular-nums ${
                  filterType === 'prodajem'
                    ? 'bg-[#134E3A] text-white shadow-xs'
                    : 'text-[#47554E] hover:text-[#141E19]'
                }`}
              >
                {m.classifieds.sellType} ({sellCount})
              </button>
              <button
                type="button"
                onClick={() => setFilterType('kupujem')}
                className={`min-h-[38px] rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors tabular-nums ${
                  filterType === 'kupujem'
                    ? 'bg-[#B45309] text-white shadow-xs'
                    : 'text-[#47554E] hover:text-[#141E19]'
                }`}
              >
                {m.classifieds.buyType} ({buyCount})
              </button>
              <button
                type="button"
                onClick={() => setFilterType('sponzor')}
                className={`min-h-[38px] rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors tabular-nums ${
                  filterType === 'sponzor'
                    ? 'bg-[#7C3AED] text-white shadow-xs'
                    : 'text-[#47554E] hover:text-[#141E19]'
                }`}
              >
                {getAdTypeLabel('sponzor', lang, m.classifieds.sellType, m.classifieds.buyType)} ({sponsorCount})
              </button>
            </div>

            <button
              type="button"
              onClick={() => setOnlyMyAds((prev) => !prev)}
              aria-pressed={onlyMyAds}
              className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors tabular-nums ${
                onlyMyAds
                  ? 'border-[#134E3A] bg-[#134E3A] text-white shadow-xs'
                  : 'border-[#DDE3DA] bg-[#F7F8F5] text-[#134E3A] hover:bg-[#EEF2EC]'
              }`}
            >
              <UserCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>
                {upg.myAdsBtn} ({myAdsCount})
              </span>
            </button>

            <RegionFilterBar
              countryCode={countryFilter}
              enabledCountryCodes={enabledCountries.map((c) => c.code)}
              regionFilter={regionFilter}
              onChangeRegionFilter={setRegionFilter}
              myRegion={myRegion}
              onChangeMyRegion={onChangeMyRegion}
              isSr={lang === 'sr'}
            />

            <button
              type="button"
              onClick={() => setShowSmartFilters((v) => !v)}
              className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
                showSmartFilters ||
                techniqueFilter !== 'ALL' ||
                conditionFilter !== 'ALL' ||
                priceModeFilter !== 'ALL' ||
                deliveryFilter !== 'ALL' ||
                tradePossibleFilter ||
                specFilterText.trim()
                  ? 'border-[#134E3A] bg-[#ECFDF5] text-[#134E3A]'
                  : 'border-[#DDE3DA] bg-[#F7F8F5] text-[#47554E] hover:bg-[#EEF2EC]'
              }`}
            >
              <SlidersHorizontal className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{lang === 'sr' ? 'Pametni filteri' : 'Smart filters'}</span>
            </button>

            <button
              type="button"
              onClick={() => detectLocationFor('filter')}
              disabled={locatingFilter}
              title={contactLoc.myLocationBtn}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 py-1.5 text-xs font-semibold text-[#134E3A] transition-colors hover:bg-[#EEF2EC] disabled:opacity-60"
            >
              {locatingFilter ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin shrink-0" aria-hidden="true" />
              ) : (
                <LocateFixed className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              )}
              <span>{locatingFilter ? contactLoc.locatingBtn : contactLoc.myLocationBtn}</span>
            </button>

            <div className="inline-flex items-center gap-1.5 rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-2.5 ml-auto">
              <ArrowUpDown className="h-4 w-4 text-[#134E3A] shrink-0" aria-hidden="true" />
              <select
                aria-label={upg.sortLabel}
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as ClassifiedSortOption)}
                className="min-h-[40px] bg-transparent py-1.5 pr-2 text-xs font-semibold text-[#141E19] focus:outline-none"
              >
                <option value="newest">{upg.sortNewest}</option>
                <option value="price_asc">{upg.sortPriceAsc}</option>
                <option value="price_desc">{upg.sortPriceDesc}</option>
              </select>
            </div>
          </div>

          {/* 5 Smart Filters + Fishing Specs Panel */}
          {showSmartFilters && (
            <div className="grid grid-cols-1 gap-2.5 rounded-2xl border border-[#DDE3DA] bg-[#F7F8F5] p-3 sm:grid-cols-2 lg:grid-cols-5">
              <select
                aria-label={lang === 'sr' ? 'Tehnika ribolova' : 'Fishing technique'}
                value={techniqueFilter}
                onChange={(e) => setTechniqueFilter(e.target.value as 'ALL' | ClassifiedTechnique)}
                className="min-h-[38px] rounded-xl border border-[#DDE3DA] bg-white px-2.5 text-xs font-semibold text-[#141E19]"
              >
                <option value="ALL">{lang === 'sr' ? 'Sve tehnike' : 'All techniques'}</option>
                {TECHNIQUE_ORDER.map((t) => (
                  <option key={t} value={t}>
                    {getTechniqueLabel(t, lang)}
                  </option>
                ))}
              </select>

              <select
                aria-label={lang === 'sr' ? 'Stanje opreme' : 'Condition'}
                value={conditionFilter}
                onChange={(e) => setConditionFilter(e.target.value as 'ALL' | ClassifiedCondition)}
                className="min-h-[38px] rounded-xl border border-[#DDE3DA] bg-white px-2.5 text-xs font-semibold text-[#141E19]"
              >
                <option value="ALL">{lang === 'sr' ? 'Sva stanja' : 'All conditions'}</option>
                {CONDITION_ORDER.map((cond) => (
                  <option key={cond} value={cond}>
                    {getConditionLabel(cond, lang)}
                  </option>
                ))}
              </select>

              <select
                aria-label={lang === 'sr' ? 'Cena / valuta' : 'Price / currency'}
                value={priceModeFilter}
                onChange={(e) =>
                  setPriceModeFilter(e.target.value as 'ALL' | 'RSD' | 'EUR' | 'NEGOTIABLE')
                }
                className="min-h-[38px] rounded-xl border border-[#DDE3DA] bg-white px-2.5 text-xs font-semibold text-[#141E19]"
              >
                <option value="ALL">{lang === 'sr' ? 'Sve cene (RSD / EUR)' : 'All prices'}</option>
                <option value="RSD">RSD</option>
                <option value="EUR">EUR (€)</option>
                <option value="NEGOTIABLE">{extra.negotiable}</option>
              </select>

              <select
                aria-label={lang === 'sr' ? 'Preuzimanje / dostava' : 'Delivery'}
                value={deliveryFilter}
                onChange={(e) => setDeliveryFilter(e.target.value as 'ALL' | ClassifiedDeliveryMethod)}
                className="min-h-[38px] rounded-xl border border-[#DDE3DA] bg-white px-2.5 text-xs font-semibold text-[#141E19]"
              >
                <option value="ALL">{lang === 'sr' ? 'Sve dostave' : 'All delivery options'}</option>
                {DELIVERY_ORDER.map((d) => (
                  <option key={d} value={d}>
                    {getDeliveryLabel(d, lang)}
                  </option>
                ))}
              </select>

              <input
                type="text"
                value={specFilterText}
                onChange={(e) => setSpecFilterText(e.target.value)}
                placeholder={lang === 'sr' ? 'Dužina / gramaža / mašinica (npr. 3.6m, 4000)' : 'Rod length / weight / reel size'}
                className="min-h-[38px] rounded-xl border border-[#DDE3DA] bg-white px-2.5 text-xs text-[#141E19]"
              />

              <label
                className={`sm:col-span-2 lg:col-span-5 inline-flex min-h-[38px] cursor-pointer items-center gap-2 self-start rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors select-none ${
                  tradePossibleFilter
                    ? 'border-[#0369A1] bg-[#E0F2FE] text-[#0369A1]'
                    : 'border-[#DDE3DA] bg-white text-[#47554E] hover:border-[#0369A1]/50'
                }`}
              >
                <input
                  type="checkbox"
                  checked={tradePossibleFilter}
                  onChange={(e) => setTradePossibleFilter(e.target.checked)}
                  className="h-3.5 w-3.5 accent-[#0369A1] cursor-pointer"
                />
                <RefreshCw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{market.tradeFilterOnlyLabel}</span>
              </label>
            </div>
          )}
        </div>

        {/* Legal Rules & Safe-Harbor Compliance Toggle */}
        <div className="mt-4 rounded-xl border border-[#DDE3DA] bg-[#F7F8F5]">
          <button
            type="button"
            onClick={() => setShowLegalRules((prev) => !prev)}
            className="flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left text-xs font-semibold text-[#134E3A] hover:bg-[#EEF2EC]/70 rounded-xl transition-colors"
            aria-expanded={showLegalRules}
          >
            <span className="inline-flex items-center gap-2">
              <Scale className="h-4 w-4 shrink-0 text-[#134E3A]" aria-hidden="true" />
              <span>{legal.rulesToggle}</span>
            </span>
            <span className="inline-flex items-center gap-2 shrink-0">
              {rulesReadAccepted && (
                <span className="inline-flex items-center gap-1 rounded-lg bg-[#134E3A]/10 px-2 py-0.5 text-[11px] font-bold text-[#134E3A]">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline">{rulesAck.rulesReadBadge}</span>
                </span>
              )}
              {showLegalRules ? (
                <ChevronUp className="h-4 w-4 shrink-0" aria-hidden="true" />
              ) : (
                <ChevronDown className="h-4 w-4 shrink-0" aria-hidden="true" />
              )}
            </span>
          </button>

          {showLegalRules && (
            <div className="border-t border-[#DDE3DA] px-4 py-3.5 text-xs leading-relaxed text-[#3F4D45] space-y-3">
              <p className="font-bold text-[#141E19]">{legal.rulesHeading}</p>
              <ol className="list-decimal space-y-1.5 pl-4">
                <li>{legal.rulesPlatform}</li>
                <li>{legal.rulesProhibited}</li>
                <li>{legal.rulesResponsibility}</li>
                <li>{legal.rulesGdpr}</li>
                <li>{rulesAck.retentionRule}</li>
                <li>{legal.rulesDsa}</li>
              </ol>

              {/* Simple statutory read-and-accept confirmation right inside the Rules panel */}
              <div
                className={`rounded-xl border p-3 transition-colors ${
                  rulesReadAccepted
                    ? 'border-[#134E3A]/45 bg-[#EEF2EC]'
                    : 'border-[#D97706]/50 bg-white'
                }`}
              >
                <label
                  htmlFor="rules-panel-accept"
                  className="flex cursor-pointer items-start gap-2.5 select-none"
                >
                  <input
                    id="rules-panel-accept"
                    type="checkbox"
                    checked={rulesReadAccepted}
                    onChange={(e) => handleToggleRulesAccepted(e.target.checked)}
                    className="mt-0.5 h-5 w-5 shrink-0 rounded border-[#9CA3AF] accent-[#134E3A] cursor-pointer"
                  />
                  <span className="text-xs font-bold leading-snug text-[#141E19]">
                    {rulesAck.checkboxLabel}
                  </span>
                </label>
              </div>
            </div>
          )}
        </div>

        {formNotice && (
          <div className="mt-4 flex items-center gap-2 rounded-xl border border-[#134E3A]/30 bg-[#EEF2EC] px-4 py-3 text-xs font-medium text-[#141E19]">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#134E3A]" aria-hidden="true" />
            <span>{formNotice}</span>
          </div>
        )}

        {actionError && (
          <div className="mt-4 flex items-start justify-between gap-2 rounded-xl border border-[#F59E0B]/55 bg-[#FFFBEB] px-4 py-3 text-xs font-semibold text-[#92400E]">
            <div className="flex items-start gap-2">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#B45309]" aria-hidden="true" />
              <span>{actionError}</span>
            </div>
            <button
              type="button"
              onClick={() => setActionError(null)}
              className="shrink-0 rounded-md p-0.5 text-[#92400E] hover:bg-[#FEF3C7]"
              aria-label={extra.formClose}
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        )}
      </section>

      {/* Create / Edit Ad Form */}
      {isSignedIn && showForm && (
        <section className="rounded-2xl border border-[#134E3A]/30 bg-white p-5 sm:p-6 shadow-xs">
          <div className="flex items-center justify-between gap-3 border-b border-[#DDE3DA] pb-3">
            <h2 className="font-display text-lg font-bold text-[#141E19]">
              {editingAd ? m.classifieds.formTitleEdit : m.classifieds.formTitleCreate}
            </h2>
            <button
              type="button"
              onClick={() => {
                resetForm();
                setShowForm(false);
              }}
              className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl border border-[#DDE3DA] text-[#5C6B63] hover:bg-[#F7F8F5]"
              aria-label={m.classifieds.cancelBtn}
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="space-y-4">
              <div>
                <span className="block text-xs font-semibold uppercase tracking-wider text-[#5C6B63]">
                  {m.classifieds.adTypeLabel}
                </span>
                <div className="mt-1.5 grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setAdType('prodajem')}
                    className={`min-h-[42px] rounded-xl border px-3 py-2 text-xs font-bold transition-colors ${
                      adType === 'prodajem'
                        ? 'border-[#134E3A] bg-[#134E3A] text-white'
                        : 'border-[#DDE3DA] bg-[#F7F8F5] text-[#47554E] hover:bg-[#EEF2EC]'
                    }`}
                  >
                    {m.classifieds.sellType}
                  </button>
                  <button
                    type="button"
                    onClick={() => setAdType('kupujem')}
                    className={`min-h-[42px] rounded-xl border px-3 py-2 text-xs font-bold transition-colors ${
                      adType === 'kupujem'
                        ? 'border-[#B45309] bg-[#B45309] text-white'
                        : 'border-[#DDE3DA] bg-[#F7F8F5] text-[#47554E] hover:bg-[#FEF3C7]/40'
                    }`}
                  >
                    {m.classifieds.buyType}
                  </button>
                  <button
                    type="button"
                    onClick={() => setAdType('sponzor')}
                    className={`min-h-[42px] rounded-xl border px-3 py-2 text-xs font-bold transition-colors ${
                      adType === 'sponzor'
                        ? 'border-[#7C3AED] bg-[#7C3AED] text-white'
                        : 'border-[#DDE3DA] bg-[#F7F8F5] text-[#47554E] hover:bg-[#F5F3FF]'
                    }`}
                  >
                    {getAdTypeLabel('sponzor', lang, m.classifieds.sellType, m.classifieds.buyType)}
                  </button>
                </div>
              </div>

              {/* Fast Essential Row: Category + Brand */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="ad-category"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#5C6B63]"
                  >
                    {upg.categoryLabel}
                  </label>
                  <select
                    id="ad-category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value as ClassifiedAdCategory)}
                    className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-2.5 py-2 text-xs sm:text-sm font-semibold text-[#141E19] focus:border-[#134E3A] focus:bg-white focus:outline-none"
                  >
                    {CATEGORY_ORDER.map((catKey) => (
                      <option key={catKey} value={catKey}>
                        {upg.categories[catKey]}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="ad-brand"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#5C6B63]"
                  >
                    {market.brandLabel}
                  </label>
                  <input
                    id="ad-brand"
                    type="text"
                    list="fishing-brand-suggestions"
                    maxLength={60}
                    value={brand}
                    onChange={(e) => setBrand(e.target.value)}
                    placeholder={market.brandPlaceholder}
                    className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3.5 py-2 text-sm text-[#141E19] focus:border-[#134E3A] focus:bg-white focus:outline-none"
                  />
                  <datalist id="fishing-brand-suggestions">
                    {POPULAR_FISHING_BRANDS.map((b) => (
                      <option key={b} value={b} />
                    ))}
                  </datalist>
                </div>
              </div>

              <div>
                <label
                  htmlFor="ad-title"
                  className="block text-xs font-semibold uppercase tracking-wider text-[#5C6B63]"
                >
                  {m.classifieds.titleLabel}
                </label>
                <input
                  id="ad-title"
                  type="text"
                  required
                  maxLength={120}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={m.classifieds.titlePlaceholder}
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3.5 py-2 text-sm text-[#141E19] focus:border-[#134E3A] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label
                    htmlFor="ad-price"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#5C6B63]"
                  >
                    {m.classifieds.priceLabel}
                  </label>
                  <input
                    id="ad-price"
                    type="number"
                    min={0}
                    max={10000000}
                    step="1"
                    disabled={priceNegotiable}
                    value={priceNegotiable ? '' : priceInput}
                    onChange={(e) => setPriceInput(e.target.value)}
                    placeholder={priceNegotiable ? extra.negotiable : '120'}
                    className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3.5 py-2 text-sm tabular-nums text-[#141E19] disabled:opacity-60 focus:border-[#134E3A] focus:bg-white focus:outline-none"
                  />
                  <label className="mt-1 inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#47554E] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={priceNegotiable}
                      onChange={(e) => setPriceNegotiable(e.target.checked)}
                      className="h-3.5 w-3.5 accent-[#134E3A]"
                    />
                    {extra.negotiable}
                  </label>
                </div>
                <div>
                  <label
                    htmlFor="ad-currency"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#5C6B63]"
                  >
                    {m.classifieds.currencyLabel}
                  </label>
                  <select
                    id="ad-currency"
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value as ClassifiedCurrency)}
                    className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 py-2 text-sm font-semibold text-[#141E19] focus:border-[#134E3A] focus:bg-white focus:outline-none"
                  >
                    <option value="EUR">EUR (€)</option>
                    <option value="RSD">RSD</option>
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="ad-phone"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#5C6B63]"
                  >
                    {m.classifieds.phoneLabel}
                  </label>
                  <input
                    id="ad-phone"
                    type="tel"
                    required
                    maxLength={40}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder={m.classifieds.phonePlaceholder}
                    className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3.5 py-2 text-sm tabular-nums text-[#141E19] focus:border-[#134E3A] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#5C6B63]">
                    {isMultiCountry ? `${m.classifieds.countryLabel} & ${m.classifieds.cityLabel}` : m.classifieds.cityLabel}
                  </span>
                  <button
                    type="button"
                    onClick={() => detectLocationFor('form')}
                    disabled={locatingForm}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#134E3A]/35 bg-[#EEF2EC] px-3 py-1 text-xs font-semibold text-[#134E3A] transition-colors hover:bg-[#E1EAE0] disabled:opacity-60"
                  >
                    {locatingForm ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin shrink-0" aria-hidden="true" />
                    ) : (
                      <LocateFixed className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    )}
                    <span>{locatingForm ? contactLoc.locatingBtn : contactLoc.myLocationBtn}</span>
                  </button>
                </div>

                {locationHint && (
                  <p className="flex items-center gap-1.5 text-xs font-medium text-[#134E3A]">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{locationHint}</span>
                  </p>
                )}
                {locationErr && (
                  <p className="text-xs font-medium text-[#B45309]">{locationErr}</p>
                )}

                <div className={`grid grid-cols-1 gap-3 ${isMultiCountry ? 'sm:grid-cols-3' : 'sm:grid-cols-2'}`}>
                  {isMultiCountry && (
                    <div>
                      <label
                        htmlFor="ad-country"
                        className="block text-xs font-semibold uppercase tracking-wider text-[#5C6B63]"
                      >
                        {m.classifieds.countryLabel}
                      </label>
                      <select
                        id="ad-country"
                        value={countryCode}
                        onChange={(e) => {
                          const nextCode = e.target.value;
                          setCountryCode(nextCode);
                          setAdRegion('');
                          if (!editingAd) {
                            setCurrency(nextCode === 'RS' && lang === 'sr' ? 'RSD' : 'EUR');
                          }
                        }}
                        className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 py-2 text-sm font-semibold text-[#141E19] focus:border-[#134E3A] focus:bg-white focus:outline-none"
                      >
                        {enabledCountries.map((cItem) => (
                          <option key={cItem.code} value={cItem.code}>
                            {getCountryFlag(cItem.code)} {cItem.names[lang] || cItem.names.en}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                  <div>
                    <label
                      htmlFor="ad-city"
                      className="block text-xs font-semibold uppercase tracking-wider text-[#5C6B63]"
                    >
                      {m.classifieds.cityLabel}
                    </label>
                    <input
                      id="ad-city"
                      type="text"
                      maxLength={80}
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder={m.classifieds.cityPlaceholder}
                      className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3.5 py-2 text-sm text-[#141E19] focus:border-[#134E3A] focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="ad-region"
                      className="block text-xs font-semibold uppercase tracking-wider text-[#5C6B63]"
                    >
                      {lang === 'sr' ? 'Region (opciono)' : 'Region (optional)'}
                    </label>
                    <select
                      id="ad-region"
                      value={adRegion}
                      onChange={(e) => setAdRegion(e.target.value)}
                      className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3.5 py-2 text-sm text-[#141E19] focus:border-[#134E3A] focus:bg-white focus:outline-none"
                    >
                      <option value="">
                        {lang === 'sr' ? 'Automatski po gradu' : 'Auto by city'}
                      </option>
                      {getRegionsForCountry(countryCode).map((r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Collapsible Optional Gear Specifications + Messengers */}
              <div className="rounded-xl border border-[#DDE3DA] bg-[#F7F8F5]">
                <button
                  type="button"
                  onClick={() => setShowOptionalSpecs((prev) => !prev)}
                  aria-expanded={showOptionalSpecs}
                  className="flex w-full items-center justify-between gap-2 px-3.5 py-2.5 text-left text-xs font-semibold text-[#134E3A] hover:bg-[#EEF2EC]/70 rounded-xl transition-colors"
                >
                  <span className="inline-flex items-center gap-2">
                    <SlidersHorizontal className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{market.optionalSpecsToggle}</span>
                  </span>
                  {showOptionalSpecs ? (
                    <ChevronUp className="h-4 w-4 shrink-0" aria-hidden="true" />
                  ) : (
                    <ChevronDown className="h-4 w-4 shrink-0" aria-hidden="true" />
                  )}
                </button>

                {showOptionalSpecs && (
                  <div className="space-y-3 border-t border-[#DDE3DA] p-3.5">
                    {/* Trade Possible (Moguća zamena) toggle */}
                    <label
                      className={`flex cursor-pointer items-start gap-2.5 rounded-xl border p-3 transition-colors select-none ${
                        tradePossible
                          ? 'border-[#0369A1] bg-[#E0F2FE]/70'
                          : 'border-[#DDE3DA] bg-white hover:border-[#0369A1]/45'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={tradePossible}
                        onChange={(e) => setTradePossible(e.target.checked)}
                        className="mt-0.5 h-4 w-4 accent-[#0369A1] cursor-pointer"
                      />
                      <span className="space-y-0.5">
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#141E19]">
                          <RefreshCw className="h-3.5 w-3.5 text-[#0369A1] shrink-0" aria-hidden="true" />
                          <span>{market.tradePossibleLabel}</span>
                        </span>
                        <span className="block text-[11px] text-[#5C6B63]">
                          {market.tradePossibleHint}
                        </span>
                      </span>
                    </label>

                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                      <div>
                        <label
                          htmlFor="ad-technique"
                          className="block text-[11px] font-semibold text-[#5C6B63]"
                        >
                          {lang === 'sr' ? 'Tehnika' : 'Technique'}
                        </label>
                        <select
                          id="ad-technique"
                          value={technique}
                          onChange={(e) => setTechnique(e.target.value as ClassifiedTechnique)}
                          className="mt-1 min-h-[38px] w-full rounded-xl border border-[#DDE3DA] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#141E19]"
                        >
                          {TECHNIQUE_ORDER.map((t) => (
                            <option key={t} value={t}>
                              {getTechniqueLabel(t, lang)}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label
                          htmlFor="ad-condition"
                          className="block text-[11px] font-semibold text-[#5C6B63]"
                        >
                          {lang === 'sr' ? 'Stanje' : 'Condition'}
                        </label>
                        <select
                          id="ad-condition"
                          value={condition}
                          onChange={(e) => setCondition(e.target.value as ClassifiedCondition)}
                          className="mt-1 min-h-[38px] w-full rounded-xl border border-[#DDE3DA] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#141E19]"
                        >
                          {CONDITION_ORDER.map((cond) => (
                            <option key={cond} value={cond}>
                              {getConditionLabel(cond, lang)}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label
                          htmlFor="ad-delivery"
                          className="block text-[11px] font-semibold text-[#5C6B63]"
                        >
                          {lang === 'sr' ? 'Dostava' : 'Delivery'}
                        </label>
                        <select
                          id="ad-delivery"
                          value={deliveryMethod}
                          onChange={(e) => setDeliveryMethod(e.target.value as ClassifiedDeliveryMethod)}
                          className="mt-1 min-h-[38px] w-full rounded-xl border border-[#DDE3DA] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#141E19]"
                        >
                          {DELIVERY_ORDER.map((d) => (
                            <option key={d} value={d}>
                              {getDeliveryLabel(d, lang)}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                      <div>
                        <label className="block text-[11px] font-semibold text-[#5C6B63]">
                          {lang === 'sr' ? 'Dužina štapa (opc.)' : 'Rod length (opt.)'}
                        </label>
                        <input
                          type="text"
                          maxLength={30}
                          value={rodLength}
                          onChange={(e) => setRodLength(e.target.value)}
                          placeholder="npr. 3.60 m"
                          className="mt-1 min-h-[38px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-xs text-[#141E19]"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-[#5C6B63]">
                          {lang === 'sr' ? 'Gramaža / akcija (opc.)' : 'Casting weight (opt.)'}
                        </label>
                        <input
                          type="text"
                          maxLength={30}
                          value={castingWeight}
                          onChange={(e) => setCastingWeight(e.target.value)}
                          placeholder="npr. 30-80g / 3.5lb"
                          className="mt-1 min-h-[38px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-xs text-[#141E19]"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-[#5C6B63]">
                          {lang === 'sr' ? 'Veličina mašinice (opc.)' : 'Reel size (opt.)'}
                        </label>
                        <input
                          type="text"
                          maxLength={30}
                          value={reelSize}
                          onChange={(e) => setReelSize(e.target.value)}
                          placeholder="npr. 4000 / 10000"
                          className="mt-1 min-h-[38px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-xs text-[#141E19]"
                        />
                      </div>
                    </div>

                    <div className="rounded-xl border border-[#DDE3DA] bg-white p-3">
                      <span className="block text-xs font-semibold text-[#141E19]">
                        {contactLoc.messengersLabel}
                      </span>
                      <p className="mt-0.5 text-[11px] text-[#5C6B63]">
                        {contactLoc.messengersHint}
                      </p>
                      <div className="mt-2.5 flex flex-wrap items-center gap-2.5">
                        <label
                          className={`inline-flex min-h-[38px] cursor-pointer items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors select-none ${
                            hasViber
                              ? 'border-[#7360F2] bg-[#7360F2] text-white'
                              : 'border-[#DDE3DA] bg-[#F7F8F5] text-[#47554E] hover:border-[#7360F2]/60'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={hasViber}
                            onChange={(e) => setHasViber(e.target.checked)}
                            className="h-4 w-4 accent-[#7360F2] cursor-pointer"
                          />
                          <span>Viber</span>
                        </label>
                        <label
                          className={`inline-flex min-h-[38px] cursor-pointer items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors select-none ${
                            hasWhatsApp
                              ? 'border-[#16A34A] bg-[#16A34A] text-white'
                              : 'border-[#DDE3DA] bg-[#F7F8F5] text-[#47554E] hover:border-[#16A34A]/60'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={hasWhatsApp}
                            onChange={(e) => setHasWhatsApp(e.target.checked)}
                            className="h-4 w-4 accent-[#16A34A] cursor-pointer"
                          />
                          <span>WhatsApp</span>
                        </label>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label
                  htmlFor="ad-description"
                  className="block text-xs font-semibold uppercase tracking-wider text-[#5C6B63]"
                >
                  {m.classifieds.descLabel}
                </label>
                <textarea
                  id="ad-description"
                  required
                  rows={5}
                  maxLength={600}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder={m.classifieds.descPlaceholder}
                  className="mt-1.5 w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3.5 py-2.5 text-sm text-[#141E19] focus:border-[#134E3A] focus:bg-white focus:outline-none"
                />
                <div className="mt-1 text-right text-[11px] tabular-nums text-[#5C6B63]">
                  {description.length}/600
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="block text-xs font-semibold uppercase tracking-wider text-[#5C6B63]">
                    {upg.photosLabel}
                  </span>
                  <span className="text-[11px] font-bold tabular-nums text-[#134E3A]">
                    {photos.length}/{MAX_AD_PHOTOS}
                  </span>
                </div>
                <div className="mt-1.5 flex flex-wrap items-center gap-2.5">
                  {photos.length < MAX_AD_PHOTOS && (
                    <PhotoUploadButtons
                      onFilesSelected={handlePhotoFiles}
                      lang={lang}
                      multiple
                      busy={photoBusy}
                      busyLabel={extra.processingPhoto}
                    />
                  )}
                  <span className="text-[11px] text-[#5C6B63]">{upg.maxPhotosHint}</span>
                </div>

                {photos.length > 0 && (
                  <div className="mt-3 grid grid-cols-3 gap-2">
                    {photos.map((src, idx) => (
                      <div
                        key={`ad-photo-${idx}`}
                        className="relative overflow-hidden rounded-xl border border-[#DDE3DA] bg-[#F7F8F5]"
                      >
                        <img
                          src={src}
                          alt={`${title || upg.photosLabel} #${idx + 1}`}
                          referrerPolicy="no-referrer"
                          className="h-24 w-full object-cover"
                        />
                        {idx === 0 ? (
                          <span className="absolute left-1.5 top-1.5 rounded-md bg-[#134E3A]/90 px-1.5 py-0.5 text-[10px] font-bold text-white">
                            {upg.coverBadge}
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleSetCoverPhoto(idx)}
                            title={upg.setCoverTitle}
                            className="absolute left-1.5 top-1.5 rounded-md bg-[#141E19]/75 px-1.5 py-0.5 text-[10px] font-semibold text-white hover:bg-[#134E3A]"
                          >
                            #{idx + 1}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleRemovePhoto(idx)}
                          title={upg.removePhotoTitle}
                          aria-label={upg.removePhotoTitle}
                          className="absolute right-1.5 top-1.5 inline-flex h-6 w-6 items-center justify-center rounded-md bg-[#991B1B]/90 text-white hover:bg-[#7F1D1D]"
                        >
                          <X className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Mandatory Legal Checkboxes (Compact, Readable & Compliant with ZET / DSA / GDPR) */}
            <div className="lg:col-span-2">
              <div
                className={`rounded-xl border px-3 py-2.5 space-y-1.5 transition-colors ${
                  rulesReadAccepted && legalAccepted
                    ? 'border-[#134E3A]/45 bg-[#EEF2EC]/75'
                    : 'border-[#D97706]/55 bg-[#FFFBEB]/90'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-1.5">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-[#141E19]">
                    <ShieldCheck
                      className={`h-3.5 w-3.5 shrink-0 ${
                        rulesReadAccepted && legalAccepted ? 'text-[#134E3A]' : 'text-[#B45309]'
                      }`}
                      aria-hidden="true"
                    />
                    <span>{legal.checkboxTitle}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowRulesModal(true)}
                    className="inline-flex items-center gap-1 rounded-md border border-[#134E3A]/30 bg-white px-2 py-0.5 text-[11px] font-semibold text-[#134E3A] hover:bg-[#EEF2EC]"
                  >
                    <Scale className="h-3 w-3" aria-hidden="true" />
                    <span>{rulesAck.openRulesLink}</span>
                  </button>
                </div>

                <div className="divide-y divide-[#DDE3DA]/70 rounded-lg border border-[#DDE3DA]/80 bg-white/85 px-2.5">
                  {/* Checkbox 1: Read & Accept Advertising Rules and Legal Protection */}
                  <label
                    htmlFor="ad-rules-accepted"
                    className="flex cursor-pointer items-start gap-2 py-1.5 select-none"
                  >
                    <input
                      id="ad-rules-accepted"
                      type="checkbox"
                      checked={rulesReadAccepted}
                      onChange={(e) => handleToggleRulesAccepted(e.target.checked)}
                      className="mt-0.5 h-4 w-4 shrink-0 rounded border-[#9CA3AF] accent-[#134E3A] cursor-pointer"
                    />
                    <span className="text-xs font-semibold leading-snug text-[#141E19]">
                      {rulesAck.checkboxLabel}
                    </span>
                  </label>

                  {/* Checkbox 2: Legal Equipment, Authentic Photos & Full Liability */}
                  <label
                    htmlFor="ad-legal-declaration"
                    className="flex cursor-pointer items-start gap-2 py-1.5 select-none"
                  >
                    <input
                      id="ad-legal-declaration"
                      type="checkbox"
                      checked={legalAccepted}
                      onChange={(e) => {
                        setLegalAccepted(e.target.checked);
                        if (e.target.checked && formError === legal.errLegalRequired) {
                          setFormError(null);
                        }
                      }}
                      className="mt-0.5 h-4 w-4 shrink-0 rounded border-[#9CA3AF] accent-[#134E3A] cursor-pointer"
                    />
                    <span className="text-xs font-semibold leading-snug text-[#141E19]">
                      {legal.checkboxLabel}
                    </span>
                  </label>
                </div>

                <p className="text-[11px] leading-snug text-[#5C6B63]">
                  {rulesAck.simpleFooterNote}
                </p>
              </div>
            </div>

            {formError && (
              <div className="lg:col-span-2 flex items-start gap-2 rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] px-4 py-3 text-xs font-semibold text-[#991B1B]">
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{formError}</span>
              </div>
            )}

            <div className="lg:col-span-2 flex flex-wrap items-center justify-end gap-3 border-t border-[#DDE3DA] pt-4">
              <button
                type="button"
                onClick={() => {
                  resetForm();
                  setShowForm(false);
                }}
                className="min-h-[44px] rounded-xl border border-[#DDE3DA] bg-white px-4 py-2 text-sm font-semibold text-[#47554E] hover:bg-[#F7F8F5]"
              >
                {m.classifieds.cancelBtn}
              </button>
              <button
                type="submit"
                disabled={submitting || photoBusy}
                className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-5 py-2 text-sm font-semibold text-white transition-colors disabled:opacity-60 ${
                  rulesReadAccepted && legalAccepted
                    ? 'bg-[#134E3A] hover:bg-[#0F3F2F]'
                    : 'bg-[#134E3A]/65 hover:bg-[#134E3A]/80'
                }`}
              >
                {submitting ? m.classifieds.savingBtn : m.classifieds.saveBtn}
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Smart Glowing Cross-Country Match Strip */}
      {crossCountryMatches.length > 0 && (
        <section
          aria-live="polite"
          className="rounded-2xl border border-[#134E3A]/35 bg-gradient-to-r from-[#ECFDF5] via-[#F7FBF8] to-[#FEF9EC] px-4 py-3.5 shadow-[0_0_24px_rgba(19,78,58,0.14)] ring-1 ring-[#134E3A]/10"
        >
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-2.5">
              <span className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-[#134E3A] text-[#FDE68A] shadow-xs">
                {isMultiCountry ? (
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                )}
              </span>
              <div className="space-y-0.5">
                <p className="text-xs sm:text-sm font-bold text-[#141E19]">
                  {isMultiCountry ? market.crossCountryTitle : market.crossCountryLockedTitle}
                </p>
                <p className="text-[11px] text-[#47554E]">
                  {isMultiCountry ? market.crossCountrySwitchHint : market.crossCountryLockedHint}
                </p>
              </div>
            </div>

            {isMultiCountry && countryFilter !== homeCountryCode && (
              <button
                type="button"
                onClick={() => {
                  setCountryFilter(homeCountryCode);
                  setUserPickedCountry(false);
                  setRegionFilter('ALL');
                }}
                className="inline-flex min-h-[34px] shrink-0 items-center gap-1.5 self-start sm:self-auto rounded-lg border border-[#DDE3DA] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#134E3A] hover:bg-[#EEF2EC]"
              >
                <RotateCcw className="h-3 w-3 shrink-0" aria-hidden="true" />
                <span>
                  {market.backToHomeCountry(
                    getCountryFlag(homeCountryCode),
                    getLocalizedCountryName(homeCountryCode, lang) || homeCountryCode
                  )}
                </span>
              </button>
            )}
          </div>

          <div className="mt-2.5 flex flex-wrap items-center gap-2">
            {crossCountryMatches.map((match) =>
              isMultiCountry ? (
                <button
                  key={match.code}
                  type="button"
                  onClick={() => {
                    setCountryFilter(match.code);
                    setUserPickedCountry(true);
                    setRegionFilter('ALL');
                    setLockedCrossNotice(false);
                  }}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-[#134E3A]/30 bg-white px-3 py-1.5 text-xs font-bold text-[#141E19] shadow-xs transition-all hover:border-[#134E3A] hover:bg-[#134E3A] hover:text-white"
                >
                  <span className="text-sm leading-none" aria-hidden="true">
                    {match.flag}
                  </span>
                  <span>{match.name}</span>
                  <span className="rounded-md bg-[#ECFDF5] px-1.5 py-0.5 text-[11px] font-extrabold text-[#134E3A] tabular-nums">
                    {match.count}
                  </span>
                </button>
              ) : (
                <button
                  key={match.code}
                  type="button"
                  onClick={() => setLockedCrossNotice(true)}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-[#D97706]/35 bg-white/90 px-3 py-1.5 text-xs font-semibold text-[#47554E] transition-colors hover:border-[#D97706]"
                >
                  <Lock className="h-3 w-3 text-[#B45309] shrink-0" aria-hidden="true" />
                  <span className="text-sm leading-none" aria-hidden="true">
                    {match.flag}
                  </span>
                  <span>{match.name}</span>
                  <span className="rounded-md bg-[#FEF3C7] px-1.5 py-0.5 text-[11px] font-bold text-[#92400E] tabular-nums">
                    {match.count}
                  </span>
                </button>
              )
            )}
          </div>

          {!isMultiCountry && lockedCrossNotice && (
            <p className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-[#92400E]">
              <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{market.crossCountryLockedHint}</span>
            </p>
          )}
        </section>
      )}

      {/* Ads Grid */}
      {filteredAds.length === 0 ? (
        <section className="rounded-2xl border border-dashed border-[#DDE3DA] bg-white p-10 text-center">
          <Tag className="mx-auto h-10 w-10 text-[#8B9B92]" aria-hidden="true" />
          <h2 className="mt-3 font-display text-lg font-bold text-[#141E19]">
            {m.classifieds.emptyState}
          </h2>
          <p className="mt-1 text-sm text-[#5C6B63]">
            {crossCountryMatches.length > 0 ? market.emptyOtherCountriesHint : extra.emptyFilterHint}
          </p>
          {!showForm && (
            <button
              type="button"
              onClick={openCreateForm}
              className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#134E3A] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0F3F2F]"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              {extra.emptyFirstBtn}
            </button>
          )}
        </section>
      ) : (
        <section className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredAds.map((ad) => {
            const isOwner = Boolean(
              (currentUserId && ad.ownerId === currentUserId) || (!currentUserId && ad.ownerId === 'local')
            );
            const canManage = isOwner || isAdmin;
            const telHref = `tel:${ad.phone.replace(/[^+\d]/g, '')}`;
            const intlDigits = buildIntlPhoneDigits(ad.phone, ad.countryCode);
            const viberHref = intlDigits ? `viber://chat?number=%2B${intlDigits}` : '';
            const whatsappHref = intlDigits
              ? `https://wa.me/${intlDigits}?text=${encodeURIComponent(`${contactLoc.whatsappPrefill} ${ad.title}`)}`
              : '';
            const countryDisplay =
              getLocalizedCountryName(ad.countryCode, lang) ||
              ad.countryName ||
              getLocalizedCountryName('RS', lang);
            const msgCount = messagesByAd[ad.id]?.length || 0;
            const adPhotos = getAdPhotos(ad);
            const activePhotoIndex = Math.min(cardPhotoIdx[ad.id] || 0, Math.max(0, adPhotos.length - 1));
            const activePhotoSrc = adPhotos[activePhotoIndex];
            const adCategoryLabel = upg.categories[normalizeCategory(ad.category)];
            const daysLeft = getDaysRemaining(ad);
            const isExpired = daysLeft !== null && daysLeft <= 0;
            const isPendingApproval = ad.approvalStatus === 'pending';
            const isRejectedApproval = ad.approvalStatus === 'rejected';
            const ratingCount = ad.sellerRatingCount || 0;
            const avgRating =
              ratingCount > 0 && typeof ad.sellerRatingSum === 'number'
                ? Number((ad.sellerRatingSum / ratingCount).toFixed(1))
                : null;

            return (
              <article
                key={ad.id}
                className={`flex flex-col overflow-hidden rounded-2xl border bg-white shadow-xs transition-shadow hover:shadow-sm ${
                  ad.isActive && !isExpired && !isRejectedApproval
                    ? 'border-[#DDE3DA]'
                    : 'border-[#D97706]/50 opacity-90'
                }`}
              >
                {/* Media header with multi-photo gallery (up to 3 photos) */}
                <div className="relative h-48 w-full overflow-hidden bg-[#EEF2EC]">
                  {activePhotoSrc ? (
                    <button
                      type="button"
                      onClick={() =>
                        setLightboxPhoto({
                          photos: adPhotos,
                          index: activePhotoIndex,
                          title: ad.title,
                        })
                      }
                      className="block h-full w-full text-left focus:outline-none"
                      title={extra.zoomImageTitle}
                    >
                      <img
                        src={activePhotoSrc}
                        alt={ad.title}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover transition-transform duration-300 hover:scale-[1.03]"
                      />
                    </button>
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 text-[#5C6B63]">
                      <ImageIcon className="h-8 w-8 opacity-55" aria-hidden="true" />
                      <span className="text-xs font-medium">{extra.noPhoto}</span>
                    </div>
                  )}

                  <span
                    className={`absolute left-3 top-3 rounded-lg px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider shadow-xs text-white ${
                      ad.adType === 'prodajem'
                        ? 'bg-[#134E3A]'
                        : ad.adType === 'kupujem'
                          ? 'bg-[#B45309]'
                          : ad.adType === 'menjam'
                            ? 'bg-[#0369A1]'
                            : 'bg-[#7C3AED]'
                    }`}
                  >
                    {getAdTypeLabel(ad.adType, lang, m.classifieds.sellType, m.classifieds.buyType)}
                  </span>

                  <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-lg bg-[#141E19]/80 px-2.5 py-1 text-[11px] font-semibold text-white">
                    <span aria-hidden="true">{getCountryFlag(ad.countryCode || 'RS')}</span>
                    <span>{countryDisplay}</span>
                  </span>

                  {adPhotos.length > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setCardPhotoIdx((prev) => ({
                            ...prev,
                            [ad.id]: (activePhotoIndex - 1 + adPhotos.length) % adPhotos.length,
                          }));
                        }}
                        aria-label={upg.prevPhotoLabel}
                        className="absolute left-2 top-1/2 -translate-y-1/2 inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#141E19]/65 text-white hover:bg-[#141E19]/85"
                      >
                        <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setCardPhotoIdx((prev) => ({
                            ...prev,
                            [ad.id]: (activePhotoIndex + 1) % adPhotos.length,
                          }));
                        }}
                        aria-label={upg.nextPhotoLabel}
                        className="absolute right-2 top-1/2 -translate-y-1/2 inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#141E19]/65 text-white hover:bg-[#141E19]/85"
                      >
                        <ChevronRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 flex items-center gap-1.5 rounded-full bg-[#141E19]/65 px-2.5 py-1">
                        {adPhotos.map((_, dotIdx) => (
                          <button
                            key={`dot-${ad.id}-${dotIdx}`}
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setCardPhotoIdx((prev) => ({ ...prev, [ad.id]: dotIdx }));
                            }}
                            aria-label={`${dotIdx + 1}/${adPhotos.length}`}
                            className={`h-1.5 rounded-full transition-all ${
                              dotIdx === activePhotoIndex ? 'w-4 bg-white' : 'w-1.5 bg-white/55'
                            }`}
                          />
                        ))}
                      </div>
                      <span className="absolute bottom-2.5 left-3 rounded-md bg-[#141E19]/75 px-1.5 py-0.5 text-[10px] font-bold text-white tabular-nums">
                        {activePhotoIndex + 1}/{adPhotos.length}
                      </span>
                    </>
                  )}

                  {(!ad.isActive || isExpired) && (
                    <span className="absolute bottom-3 right-3 rounded-lg bg-[#991B1B]/90 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-white">
                      {isExpired ? (lang === 'sr' ? 'Istekao' : 'Expired') : m.classifieds.inactiveBadge}
                    </span>
                  )}
                </div>

                {/* Card Body */}
                <div className="flex flex-1 flex-col p-4">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-lg font-bold tracking-tight text-[#134E3A] tabular-nums">
                      {ad.priceNegotiable ? extra.negotiable : formatAdPrice(ad.priceRsd, ad.currency)}
                    </span>
                    <div className="flex flex-wrap items-center justify-end gap-1.5 text-[11px] font-medium text-[#5C6B63]">
                      {isPendingApproval ? (
                        <span className="inline-flex items-center gap-1 rounded-md bg-[#FEF3C7] border border-[#F59E0B]/40 px-1.5 py-0.5 text-[10px] font-bold text-[#92400E]">
                          <Clock className="h-3 w-3" aria-hidden="true" />
                          {lang === 'sr' ? 'Čeka odobrenje' : 'Pending approval'}
                        </span>
                      ) : isExpired ? (
                        <span className="inline-flex items-center gap-1 rounded-md bg-[#FEE2E2] px-1.5 py-0.5 text-[10px] font-bold text-[#991B1B]">
                          {lang === 'sr' ? 'Istekao' : 'Expired'}
                        </span>
                      ) : daysLeft !== null && daysLeft > 0 ? (
                        <span className="inline-flex items-center gap-1 rounded-md bg-[#ECFDF5] border border-[#A7F3D0] px-1.5 py-0.5 text-[10px] font-bold text-[#065F46] tabular-nums">
                          <Clock className="h-3 w-3 text-[#059669]" aria-hidden="true" />
                          <span>
                            {lang === 'sr'
                              ? `Aktivan · još ${Math.min(30, daysLeft)} d.`
                              : `Active · ${Math.min(30, daysLeft)}d left`}
                          </span>
                        </span>
                      ) : null}
                    </div>
                  </div>

                  {/* Category + Brand + Smart Metadata Badges */}
                  <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                    <span className="inline-flex items-center gap-1 rounded-md border border-[#DDE3DA] bg-[#F7F8F5] px-2 py-0.5 text-[11px] font-semibold text-[#134E3A]">
                      <Layers className="h-3 w-3 shrink-0" aria-hidden="true" />
                      <span>{adCategoryLabel}</span>
                    </span>
                    {ad.brand && (
                      <button
                        type="button"
                        onClick={() => setSearchQuery(ad.brand || '')}
                        title={market.brandFilterTip}
                        className="inline-flex items-center gap-1 rounded-md border border-[#134E3A]/30 bg-[#ECFDF5] px-2 py-0.5 text-[11px] font-bold text-[#134E3A] hover:bg-[#134E3A] hover:text-white transition-colors"
                      >
                        <Tag className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />
                        <span>{ad.brand}</span>
                      </button>
                    )}
                    {(ad.tradePossible || ad.adType === 'menjam') && (
                      <span className="inline-flex items-center gap-1 rounded-md border border-[#0369A1]/30 bg-[#E0F2FE] px-2 py-0.5 text-[11px] font-bold text-[#0369A1]">
                        <RefreshCw className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />
                        <span>{market.tradePossibleLabel}</span>
                      </span>
                    )}
                    {ad.technique && (
                      <span className="rounded-md bg-[#EEF2EC] px-2 py-0.5 text-[10px] font-semibold text-[#141E19]">
                        {getTechniqueLabel(ad.technique, lang)}
                      </span>
                    )}
                    {ad.condition && (
                      <span className="rounded-md bg-[#F7F8F5] border border-[#DDE3DA] px-2 py-0.5 text-[10px] font-semibold text-[#47554E]">
                        {getConditionLabel(ad.condition, lang)}
                      </span>
                    )}
                    {ad.deliveryMethod && (
                      <span className="inline-flex items-center gap-1 rounded-md bg-[#F7F8F5] px-2 py-0.5 text-[10px] font-medium text-[#5C6B63]">
                        <Truck className="h-3 w-3" aria-hidden="true" />
                        {getDeliveryLabel(ad.deliveryMethod, lang)}
                      </span>
                    )}
                  </div>

                  {(ad.rodLength || ad.castingWeight || ad.reelSize) && (
                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[11px] font-medium text-[#3F4D45]">
                      {ad.rodLength && (
                        <span className="rounded bg-[#F0F7F4] px-1.5 py-0.5">
                          {lang === 'sr' ? 'Dužina:' : 'Length:'} <strong>{ad.rodLength}</strong>
                        </span>
                      )}
                      {ad.castingWeight && (
                        <span className="rounded bg-[#F0F7F4] px-1.5 py-0.5">
                          {lang === 'sr' ? 'Gramaža:' : 'Weight:'} <strong>{ad.castingWeight}</strong>
                        </span>
                      )}
                      {ad.reelSize && (
                        <span className="rounded bg-[#F0F7F4] px-1.5 py-0.5">
                          {lang === 'sr' ? 'Mašinica:' : 'Reel:'} <strong>{ad.reelSize}</strong>
                        </span>
                      )}
                    </div>
                  )}

                  <h3 className="mt-1.5 font-display text-base font-bold leading-snug text-[#141E19]">
                    {ad.title}
                  </h3>

                  <p className="mt-2 flex-1 whitespace-pre-line break-words text-sm leading-relaxed text-[#3F4D45]">
                    {ad.description}
                  </p>

                  {/* Location + Author + Verified Member + Seller Rating */}
                  <div className="mt-3 space-y-1.5 text-xs text-[#5C6B63]">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <span className="inline-flex items-center gap-1 font-medium text-[#141E19]">
                        <MapPin className="h-3.5 w-3.5 text-[#134E3A]" aria-hidden="true" />
                        {[ad.city, isMultiCountry ? countryDisplay : undefined].filter(Boolean).join(', ') || countryDisplay}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-semibold text-[#141E19]">{ad.authorName}</span>
                      {(ad.verifiedMember || (ad.ownerId !== 'local' && ad.legalDeclarationAccepted)) && (
                        <span className="inline-flex items-center gap-1 rounded-md bg-[#ECFDF5] border border-[#A7F3D0] px-1.5 py-0.5 text-[10px] font-bold text-[#065F46]">
                          <Award className="h-3 w-3 text-[#059669]" aria-hidden="true" />
                          {lang === 'sr' ? 'Verifikovan član' : 'Verified member'}
                        </span>
                      )}
                      {ad.ownerId === 'local' && (
                        <span className="font-semibold text-[#B45309]">{extra.localAdBadge}</span>
                      )}
                    </div>

                    {/* Seller Rating Row */}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#47554E] tabular-nums">
                        <Star className="h-3.5 w-3.5 fill-[#F59E0B] text-[#F59E0B]" aria-hidden="true" />
                        {avgRating !== null
                          ? `${avgRating}/5 (${ratingCount})`
                          : lang === 'sr'
                            ? 'Bez ocena prodavca'
                            : 'No seller ratings yet'}
                      </span>
                      {onRateSeller && isSignedIn && !isOwner && ad.ownerId !== 'local' && (
                        <div className="inline-flex items-center gap-0.5">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <button
                              key={star}
                              type="button"
                              disabled={ratingBusyId === ad.id}
                              onClick={async () => {
                                setRatingBusyId(ad.id);
                                try {
                                  await onRateSeller(ad, star);
                                } finally {
                                  setRatingBusyId(null);
                                }
                              }}
                              title={`${lang === 'sr' ? 'Oceni prodavca' : 'Rate seller'}: ${star}/5`}
                              className="p-0.5 text-[#D1D5DB] hover:text-[#F59E0B] disabled:opacity-50"
                            >
                              <Star className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Renew Ad button for Expired / Expiring Ads (Owner / Admin) */}
                  {canManage && (isExpired || !ad.isActive) && onRenewAd && (
                    <button
                      type="button"
                      disabled={renewBusyId === ad.id}
                      onClick={async () => {
                        setRenewBusyId(ad.id);
                        try {
                          await onRenewAd(ad);
                        } finally {
                          setRenewBusyId(null);
                        }
                      }}
                      className="mt-3 inline-flex min-h-[38px] w-full items-center justify-center gap-1.5 rounded-xl bg-[#B45309] px-3 text-xs font-bold text-white hover:bg-[#92400E] disabled:opacity-60"
                    >
                      <RefreshCw className={`h-3.5 w-3.5 ${renewBusyId === ad.id ? 'animate-spin' : ''}`} aria-hidden="true" />
                      {lang === 'sr' ? 'Obnovi oglas (+30 dana)' : 'Renew listing (+30 days)'}
                    </button>
                  )}

                  {/* Admin Quick Approve / Reject for pending classifieds */}
                  {isAdmin && isPendingApproval && onModerateAd && (
                    <div className="mt-2.5 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onModerateAd(ad.id, 'approved')}
                        className="inline-flex flex-1 min-h-[36px] items-center justify-center gap-1 rounded-xl bg-[#134E3A] px-2.5 text-xs font-bold text-white hover:bg-[#0F3F2F]"
                      >
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        {lang === 'sr' ? 'Odobri oglas' : 'Approve ad'}
                      </button>
                      <button
                        type="button"
                        onClick={() => onModerateAd(ad.id, 'rejected')}
                        className="inline-flex min-h-[36px] items-center justify-center rounded-xl border border-[#FCA5A5] bg-white px-3 text-xs font-bold text-[#991B1B] hover:bg-[#FEF2F2]"
                      >
                        {lang === 'sr' ? 'Odbij' : 'Reject'}
                      </button>
                    </div>
                  )}

                  {/* Contact + Direct Messages + Manage Footer */}
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#DDE3DA] pt-3">
                    {(() => {
                      const canRevealContact = Boolean((isSignedIn && hasPremiumAccess) || isOwner || isAdmin);
                      const isPhoneRevealed = isOwner || Boolean(revealedPhoneIds[ad.id]);

                      if (!canRevealContact) {
                        return (
                          <>
                            <button
                              type="button"
                              onClick={() => {
                                if (!isSignedIn) {
                                  onSignIn();
                                } else if (onRequirePremium) {
                                  onRequirePremium(
                                    lang === 'sr'
                                      ? 'Aktiviraj godišnji Premium da vidiš pun broj telefona prodavca (zaštita od spama).'
                                      : 'Activate annual Premium to reveal the full seller phone number (anti-spam protection).'
                                  );
                                }
                              }}
                              className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl border border-[#D97706]/40 bg-[#FFFBEB] px-3 py-2 text-xs font-semibold text-[#92400E] hover:bg-[#FEF3C7] tabular-nums"
                            >
                              <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                              <span className="truncate">
                                {maskPhoneNumber(ad.phone)} ·{' '}
                                {lang === 'sr' ? 'Premium' : 'Premium'}
                              </span>
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                if (!isSignedIn) {
                                  onSignIn();
                                } else if (onRequirePremium) {
                                  onRequirePremium(
                                    lang === 'sr'
                                      ? 'Slanje direktnih poruka prodavcu dostupno je uz godišnji Premium nalog.'
                                      : 'Sending direct messages to sellers requires an annual Premium membership.'
                                  );
                                }
                              }}
                              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 py-2 text-xs font-semibold text-[#47554E] hover:bg-[#EEF2EC] whitespace-nowrap"
                            >
                              <Lock className="h-3.5 w-3.5 shrink-0 text-[#B45309]" aria-hidden="true" />
                              <span>{lang === 'sr' ? 'Pošalji poruku' : 'Message seller'}</span>
                            </button>
                          </>
                        );
                      }

                      return (
                        <>
                          {!isPhoneRevealed ? (
                            <button
                              type="button"
                              onClick={() =>
                                setRevealedPhoneIds((prev) => ({ ...prev, [ad.id]: true }))
                              }
                              className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#134E3A] px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#0F3F2F]"
                            >
                              <Eye className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                              <span>{lang === 'sr' ? 'Prikaži telefon' : 'Show phone'}</span>
                            </button>
                          ) : (
                            <a
                              href={telHref}
                              className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#134E3A] px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#0F3F2F] tabular-nums"
                            >
                              <Phone className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                              <span className="truncate">{ad.phone}</span>
                            </a>
                          )}

                          <button
                            type="button"
                            onClick={() => {
                              setMsgError(null);
                              setMsgModalAd(ad);
                            }}
                            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[#134E3A]/35 bg-[#EEF2EC] px-3 py-2 text-xs font-semibold text-[#134E3A] hover:bg-[#E1EAE0] whitespace-nowrap"
                          >
                            <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                            <span>
                              {m.classifieds.messagesBtn}
                              {msgCount > 0 ? ` (${msgCount})` : ''}
                            </span>
                          </button>

                          {isPhoneRevealed && (ad.hasViber || ad.hasWhatsApp) && intlDigits && (
                            <div className="flex w-full flex-wrap items-center gap-2">
                              {ad.hasViber && (
                                <a
                                  href={viberHref}
                                  className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#7360F2] px-3 py-1.5 text-xs font-bold text-white transition-colors hover:bg-[#5E4BD8]"
                                >
                                  <Phone className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                                  <span>Viber</span>
                                </a>
                              )}
                              {ad.hasWhatsApp && (
                                <a
                                  href={whatsappHref}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#16A34A] px-3 py-1.5 text-xs font-bold text-white transition-colors hover:bg-[#15803D]"
                                >
                                  <MessageCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                                  <span>WhatsApp</span>
                                </a>
                              )}
                            </div>
                          )}
                        </>
                      );
                    })()}

                    {canManage && (
                      <div className="flex items-center gap-1.5">
                        {isOwner && (
                          <>
                            <button
                              type="button"
                              onClick={() => openEditForm(ad)}
                              title={m.classifieds.editBtn}
                              aria-label={m.classifieds.editBtn}
                              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] text-[#141E19] hover:bg-[#EEF2EC]"
                            >
                              <Edit3 className="h-4 w-4" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={async () => {
                                setActionError(null);
                                try {
                                  await onToggleAdActive(ad);
                                } catch (err) {
                                  setActionError(err instanceof Error ? err.message : upg.activeLimitReached);
                                }
                              }}
                              title={ad.isActive ? m.classifieds.pauseBtn : m.classifieds.activateBtn}
                              aria-label={ad.isActive ? m.classifieds.pauseBtn : m.classifieds.activateBtn}
                              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] text-[#141E19] hover:bg-[#EEF2EC]"
                            >
                              {ad.isActive ? (
                                <PauseCircle className="h-4 w-4 text-[#B45309]" aria-hidden="true" />
                              ) : (
                                <PlayCircle className="h-4 w-4 text-[#134E3A]" aria-hidden="true" />
                              )}
                            </button>
                          </>
                        )}
                        {confirmDeleteAdId === ad.id ? (
                          <div className="inline-flex items-center gap-1 rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-2 py-1">
                            <button
                              type="button"
                              disabled={deletingAdId === ad.id}
                              onClick={async () => {
                                setActionError(null);
                                setDeletingAdId(ad.id);
                                try {
                                  await onDeleteAd(ad.id);
                                  setConfirmDeleteAdId(null);
                                  setFormNotice(
                                    lang === 'sr'
                                      ? `Oglas „${ad.title}“ je uspešno obrisan i uklonjen sa oglasne table.`
                                      : `Ad "${ad.title}" was deleted and removed from the board.`
                                  );
                                } catch (err) {
                                  setActionError(
                                    err instanceof Error
                                      ? err.message
                                      : lang === 'sr'
                                        ? 'Brisanje oglasa nije uspelo. Proveri prijavu i pokušaj ponovo.'
                                        : 'Failed to delete ad. Please check your sign-in and try again.'
                                  );
                                } finally {
                                  setDeletingAdId(null);
                                }
                              }}
                              className="rounded-lg bg-[#991B1B] px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-[#7F1D1D] disabled:opacity-60"
                            >
                              {deletingAdId === ad.id
                                ? lang === 'sr'
                                  ? 'Brišem...'
                                  : 'Deleting...'
                                : lang === 'sr'
                                  ? 'Potvrdi'
                                  : 'Confirm'}
                            </button>
                            <button
                              type="button"
                              disabled={deletingAdId === ad.id}
                              onClick={() => setConfirmDeleteAdId(null)}
                              className="rounded-lg border border-[#DDE3DA] bg-white px-2 py-1.5 text-[11px] font-semibold text-[#47554E] hover:bg-[#F7F8F5] disabled:opacity-60"
                            >
                              {lang === 'sr' ? 'Otkaži' : 'Cancel'}
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setActionError(null);
                              setConfirmDeleteAdId(ad.id);
                            }}
                            title={m.classifieds.deleteBtn}
                            aria-label={m.classifieds.deleteBtn}
                            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[#FECACA] bg-[#FEF2F2] text-[#991B1B] hover:bg-[#FEE2E2]"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Mandatory Legal Disclaimer & DSA Report Footer on EVERY Ad */}
                <div className="border-t border-[#DDE3DA] bg-[#F7F8F5] px-4 py-2.5 text-[11px] leading-snug text-[#5C6B63]">
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-1">
                      {ad.legalDeclarationAccepted && (
                        <div className="inline-flex items-center gap-1 font-semibold text-[#134E3A]">
                          <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>{legal.verifiedDeclarationBadge}</span>
                        </div>
                      )}
                      <p className="text-[11px] leading-relaxed text-[#47554E]">
                        {legal.adDisclaimer}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setReportReason('prevara');
                        setReportDetails('');
                        setReportSent(false);
                        setReportError(null);
                        setReportCopied(false);
                        setReportModalAd(ad);
                      }}
                      title={legal.reportAdBtn}
                      className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-[#FCA5A5]/80 bg-white px-2.5 py-1.5 text-[11px] font-bold text-[#991B1B] hover:bg-[#FEF2F2] transition-colors"
                    >
                      <Flag className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{legal.reportAdBtn}</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      )}

      {/* Sponzori sajta i Prijatelji / simpatizeri sajta (dno Kupujem / Prodajem) */}
      {(() => {
        const approvedSponsors = shops.filter(
          (s) => s.adApprovalStatus === 'approved' || s.isBuiltin
        );
        const siteSponsors = approvedSponsors.filter(
          (s) => (s.sponsorTier || 'partner') === 'partner'
        );
        const siteFriends = approvedSponsors.filter((s) => s.sponsorTier === 'prijatelj');

        return (
          <section className="rounded-3xl border border-[#DDE3DA] bg-white p-4 sm:p-5 space-y-5">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-b border-[#EEF2EC] pb-3">
              <div>
                <h2 className="font-display text-lg font-bold text-[#141E19] flex items-center gap-2">
                  <Award className="h-5 w-5 text-[#134E3A]" aria-hidden="true" />
                  {lang === 'sr'
                    ? 'Sponzori sajta i Prijatelji sajta'
                    : 'Site Sponsors & Friends of EuroFishHub'}
                </h2>
                <p className="text-xs text-[#5C6B63]">
                  {lang === 'sr'
                    ? 'Radnje, domaći majstori, servisi, reviri i simpatizeri koji podržavaju rad EuroFishHub zajednice.'
                    : 'Shops, craftsmen, services, waters, and supporters helping sustain EuroFishHub.'}
                </p>
              </div>
              {onOpenSponsorsTab && (
                <button
                  type="button"
                  onClick={onOpenSponsorsTab}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#134E3A] px-3.5 text-xs font-bold text-white hover:bg-[#0F3F2F] whitespace-nowrap self-start sm:self-auto"
                >
                  <Store className="h-3.5 w-3.5" aria-hidden="true" />
                  {lang === 'sr' ? 'Svi sponzori / Prijavi se' : 'All sponsors / Join'}
                </button>
              )}
            </div>

            {/* 1. Sponzori sajta */}
            <div className="space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#134E3A]">
                <Award className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  {lang === 'sr' ? 'Sponzori sajta' : 'Site Sponsors'} ({siteSponsors.length})
                </span>
              </div>
              {siteSponsors.length === 0 ? (
                <p className="rounded-2xl border border-dashed border-[#DDE3DA] bg-[#F7F8F5] px-4 py-3 text-xs text-[#5C6B63]">
                  {lang === 'sr'
                    ? 'Trenutno nema aktivnih sponzora za prikaz. Prijavi svoj profil u sekciji Sponzori sajta.'
                    : 'No active site sponsors yet. Register in the Site Sponsors section.'}
                </p>
              ) : (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {siteSponsors.slice(0, 6).map((sp) => {
                    const safeUrl = normalizeWebsiteUrl(sp.websiteUrl);
                    return (
                      <div
                        key={sp.id}
                        className="flex flex-col justify-between gap-2.5 rounded-2xl border border-[#DDE3DA] bg-[#F7F8F5] p-3.5"
                      >
                        <div className="flex items-start gap-3">
                          {sp.photoDataUrl ? (
                            <img
                              src={sp.photoDataUrl}
                              alt={sp.name}
                              referrerPolicy="no-referrer"
                              className="h-12 w-12 shrink-0 rounded-xl border border-[#DDE3DA] bg-white object-cover"
                            />
                          ) : (
                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#134E3A] font-display text-sm font-bold text-white">
                              {sp.name.slice(0, 2).toUpperCase()}
                            </div>
                          )}
                          <div className="min-w-0 flex-1">
                            <p className="truncate font-display text-sm font-bold text-[#141E19]">
                              {sp.name}
                            </p>
                            <p className="truncate text-[11px] text-[#5C6B63]">
                              {[sp.city, sp.countryCode ? getLocalizedCountryName(sp.countryCode, lang) : null]
                                .filter(Boolean)
                                .join(' · ')}
                            </p>
                            {(sp.memberBenefit || sp.dailyOffer || sp.shortDescription) && (
                              <p className="mt-1 line-clamp-2 text-xs text-[#36443D]">
                                {sp.memberBenefit || sp.dailyOffer || sp.shortDescription}
                              </p>
                            )}
                          </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5 pt-1">
                          {sp.phone && (
                            <a
                              href={`tel:${sp.phone.replace(/\s+/g, '')}`}
                              className="inline-flex min-h-[32px] items-center gap-1 rounded-lg bg-[#134E3A] px-2.5 text-[11px] font-semibold text-white hover:bg-[#0F3F2F]"
                            >
                              <Phone className="h-3 w-3" aria-hidden="true" />
                              {lang === 'sr' ? 'Pozovi' : 'Call'}
                            </a>
                          )}
                          {safeUrl && (
                            <a
                              href={safeUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex min-h-[32px] items-center gap-1 rounded-lg border border-[#DDE3DA] bg-white px-2.5 text-[11px] font-semibold text-[#134E3A] hover:bg-[#EEF2EC]"
                            >
                              <ExternalLink className="h-3 w-3" aria-hidden="true" />
                              {lang === 'sr' ? 'Sajt' : 'Website'}
                            </a>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* 2. Prijatelji i simpatizeri sajta */}
            <div className="space-y-2.5 border-t border-[#EEF2EC] pt-4">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#5B21B6]">
                <HeartHandshake className="h-4 w-4 text-[#7C3AED] shrink-0" aria-hidden="true" />
                <span>
                  {lang === 'sr' ? 'Prijatelji i simpatizeri sajta' : 'Friends & Supporters'} ({siteFriends.length})
                </span>
              </div>
              {siteFriends.length === 0 ? (
                <p className="rounded-2xl border border-dashed border-[#DDD6FE] bg-[#F5F3FF]/50 px-4 py-3 text-xs text-[#5B21B6]/80">
                  {lang === 'sr'
                    ? 'Pridruži se kao prijatelj ili simpatizer sajta u sekciji Sponzori sajta.'
                    : 'Join as a friend or supporter in the Site Sponsors section.'}
                </p>
              ) : (
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                  {siteFriends.slice(0, 6).map((fr) => {
                    const safeUrl = normalizeWebsiteUrl(fr.websiteUrl);
                    return (
                      <div
                        key={fr.id}
                        className="flex items-center justify-between gap-2.5 rounded-2xl border border-[#DDD6FE] bg-[#F5F3FF]/50 p-3"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          {fr.photoDataUrl ? (
                            <img
                              src={fr.photoDataUrl}
                              alt={fr.name}
                              referrerPolicy="no-referrer"
                              className="h-10 w-10 shrink-0 rounded-xl border border-[#DDD6FE] bg-white object-cover"
                            />
                          ) : (
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#7C3AED] font-display text-xs font-bold text-white">
                              {fr.name.slice(0, 2).toUpperCase()}
                            </div>
                          )}
                          <div className="min-w-0">
                            <p className="truncate text-xs font-bold text-[#141E19]">{fr.name}</p>
                            <p className="truncate text-[11px] text-[#5B21B6]">
                              {[fr.city, fr.countryCode ? getLocalizedCountryName(fr.countryCode, lang) : null]
                                .filter(Boolean)
                                .join(' · ')}
                            </p>
                          </div>
                        </div>
                        {safeUrl && (
                          <a
                            href={safeUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-[30px] shrink-0 items-center gap-1 rounded-lg border border-[#DDD6FE] bg-white px-2.5 text-[11px] font-semibold text-[#5B21B6] hover:bg-[#EDE9FE]"
                          >
                            <ExternalLink className="h-3 w-3" aria-hidden="true" />
                          </a>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </section>
        );
      })()}

      {/* Odmor za dušu · Privredna jezera (in-flow footer card) */}
      {onOpenCommercialWaters && (
        <CommercialWaterClassifiedsFooterCard
          waters={commercialWaters}
          lang={lang}
          activeCountryCode={activeCountryCode}
          onOpenWaters={onOpenCommercialWaters}
        />
      )}

      {/* Direct Messages Modal */}
      {msgModalAd && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-xs sm:items-center sm:p-4"
          onClick={() => setMsgModalAd(null)}
        >
          <div
            className="flex max-h-[88vh] w-full max-w-lg flex-col rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-[#DDE3DA] px-5 py-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#134E3A]">
                  {m.classifieds.messagesModalTitle}
                </p>
                <h2 className="mt-0.5 font-display text-base font-bold text-[#141E19]">
                  {msgModalAd.title}
                </h2>
                <p className="text-xs text-[#5C6B63]">
                  {msgModalAd.authorName} · {formatAdPrice(msgModalAd.priceRsd, msgModalAd.currency)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setMsgModalAd(null)}
                aria-label={m.classifieds.cancelBtn}
                className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl text-[#5C6B63] hover:bg-[#F7F8F5]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="flex items-start gap-2 border-b border-[#FDE68A] bg-[#FFFBEB] px-5 py-2.5 text-[11px] leading-relaxed text-[#92400E]">
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{legal.buyerSafetyNotice}</span>
            </div>

            {currentUserId && msgModalAd.ownerId === currentUserId && (
              <div className="border-b border-[#EEF2EC] bg-[#F7F8F5] px-5 py-2.5 text-xs text-[#134E3A]">
                {m.classifieds.ownerHint}
              </div>
            )}

            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-2.5">
              {activeThreadMessages.length === 0 ? (
                <p className="rounded-xl border border-dashed border-[#DDE3DA] bg-[#F7F8F5] p-4 text-center text-xs text-[#5C6B63]">
                  {m.classifieds.messagesEmpty}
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
                          ? 'ml-8 bg-[#134E3A] text-white'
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
              {!isSignedIn && msgModalAd.ownerId !== 'local' ? (
                <button
                  type="button"
                  onClick={() => {
                    setMsgModalAd(null);
                    onSignIn();
                  }}
                  className="min-h-[44px] w-full rounded-xl bg-[#134E3A] px-4 text-xs font-semibold text-white hover:bg-[#0F3F2F]"
                >
                  {m.classifieds.signInToMessage}
                </button>
              ) : (
                <form onSubmit={handleSendMessageSubmit} className="space-y-2.5">
                  {currentUserId && msgModalAd.ownerId === currentUserId && participantOptions.length > 0 && (
                    <div>
                      <label className="block text-[11px] font-semibold text-[#5C6B63]">
                        {extra.replyToLabel}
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
                    placeholder={`${extra.contactOptLabel} — ${extra.contactOptPlaceholder}`}
                    className="min-h-[40px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs text-[#141E19] focus:border-[#134E3A] focus:bg-white focus:outline-none"
                  />

                  <div className="flex gap-2">
                    <input
                      type="text"
                      required
                      maxLength={500}
                      value={msgText}
                      onChange={(e) => setMsgText(e.target.value)}
                      placeholder={m.classifieds.messagePlaceholder}
                      className="min-h-[44px] flex-1 rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3.5 text-sm text-[#141E19] focus:border-[#134E3A] focus:bg-white focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={msgSending}
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#134E3A] px-4 text-xs font-semibold text-white hover:bg-[#0F3F2F] disabled:opacity-60 whitespace-nowrap shrink-0"
                    >
                      <Send className="h-3.5 w-3.5" aria-hidden="true" />
                      {msgSending ? m.classifieds.sendingMessage : m.classifieds.sendMessageBtn}
                    </button>
                  </div>

                  {msgError && (
                    <p className="text-xs font-semibold text-[#991B1B]">{msgError}</p>
                  )}
                </form>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Notice & Action (DSA) Report Ad Modal -> Admin Panel */}
      {reportModalAd && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-xs sm:items-center sm:p-4"
          onClick={() => setReportModalAd(null)}
        >
          <div
            className="w-full max-w-md rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-3xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-[#DDE3DA] pb-3">
              <div className="flex items-start gap-2">
                <Flag className="mt-0.5 h-5 w-5 shrink-0 text-[#991B1B]" aria-hidden="true" />
                <div>
                  <h2 className="font-display text-base font-bold text-[#141E19]">
                    {legal.reportModalTitle}
                  </h2>
                  <p className="mt-0.5 text-xs text-[#5C6B63] truncate max-w-[260px]">
                    {reportModalAd.title} (#{reportModalAd.id})
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setReportModalAd(null)}
                aria-label={m.classifieds.cancelBtn}
                className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-xl text-[#5C6B63] hover:bg-[#F7F8F5]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <p className="mt-3 text-xs leading-relaxed text-[#47554E]">{legal.reportModalDesc}</p>

            <div className="mt-4 space-y-3">
              <div>
                <span className="block text-xs font-semibold uppercase tracking-wider text-[#5C6B63]">
                  {legal.reportReasonLabel}
                </span>
                <div className="mt-2 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                  {(
                    [
                      { key: 'prevara', label: lang === 'sr' ? 'Prevara / lažna slika' : legal.reportReasons[2] },
                      { key: 'zabranjena_oprema', label: lang === 'sr' ? 'Zabranjena oprema' : legal.reportReasons[0] },
                      { key: 'ukradena_roba', label: lang === 'sr' ? 'Ukradena roba / falsifikat' : legal.reportReasons[1] },
                      { key: 'drugo', label: lang === 'sr' ? 'Drugo kršenje zakona' : legal.reportReasons[3] },
                    ] as { key: ClassifiedAdReportReason; label: string }[]
                  ).map((opt) => (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => setReportReason(opt.key)}
                      className={`min-h-[40px] rounded-xl border px-3 py-1.5 text-left text-xs font-semibold transition-colors ${
                        reportReason === opt.key
                          ? 'border-[#991B1B] bg-[#FEF2F2] text-[#991B1B]'
                          : 'border-[#DDE3DA] bg-[#F7F8F5] text-[#3F4D45] hover:bg-[#EEF2EC]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <textarea
                rows={3}
                maxLength={500}
                value={reportDetails}
                onChange={(e) => setReportDetails(e.target.value)}
                placeholder={legal.reportDetailsPlaceholder}
                className="w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 py-2 text-xs text-[#141E19] focus:border-[#134E3A] focus:bg-white focus:outline-none"
              />

              {reportError && (
                <div className="flex items-start gap-2 rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] px-3 py-2 text-xs font-semibold text-[#991B1B]">
                  <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{reportError}</span>
                </div>
              )}

              {reportSent && (
                <div className="flex items-center gap-2 rounded-xl border border-[#134E3A]/30 bg-[#EEF2EC] px-3 py-2.5 text-xs font-semibold text-[#134E3A]">
                  <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>
                    {lang === 'sr'
                      ? 'Prijava je uspešno poslata u Admin panel na hitnu proveru.'
                      : 'Report submitted directly to the Admin moderation panel.'}
                  </span>
                </div>
              )}

              {reportCopied && (
                <div className="flex items-center gap-2 rounded-xl border border-[#134E3A]/30 bg-[#EEF2EC] px-3 py-2 text-xs font-semibold text-[#134E3A]">
                  <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{legal.reportCopiedNotice}</span>
                </div>
              )}

              {(() => {
                const bodyText = [
                  'Euro Fish Hub — DSA Report',
                  `Ad ID: ${reportModalAd.id}`,
                  `Title: ${reportModalAd.title}`,
                  `Author: ${reportModalAd.authorName}`,
                  `Reason: ${reportReason}`,
                  reportDetails.trim() ? `Details: ${reportDetails.trim()}` : '',
                ]
                  .filter(Boolean)
                  .join('\n');
                const mailtoHref = `mailto:${encodeURIComponent(SUPER_ADMIN_EMAIL)}?subject=${encodeURIComponent(
                  `[Euro Fish Hub Report] ${reportModalAd.title}`
                )}&body=${encodeURIComponent(bodyText)}`;

                return (
                  <div className="space-y-2 pt-1">
                    {onReportAd && isSignedIn && reportModalAd.ownerId !== 'local' ? (
                      <button
                        type="button"
                        disabled={reportSubmitting || reportSent}
                        onClick={async () => {
                          setReportError(null);
                          setReportSubmitting(true);
                          try {
                            await onReportAd(reportModalAd, {
                              reason: reportReason,
                              details: reportDetails.trim() || undefined,
                            });
                            setReportSent(true);
                          } catch (err) {
                            setReportError(
                              err instanceof Error
                                ? err.message
                                : lang === 'sr'
                                  ? 'Greška pri slanju prijave u Admin panel.'
                                  : 'Failed to submit report to Admin panel.'
                            );
                          } finally {
                            setReportSubmitting(false);
                          }
                        }}
                        className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#991B1B] px-4 text-xs font-bold text-white hover:bg-[#7F1D1D] disabled:opacity-55"
                      >
                        <Flag className="h-4 w-4" aria-hidden="true" />
                        <span>
                          {reportSubmitting
                            ? lang === 'sr'
                              ? 'Šaljem prijavu...'
                              : 'Submitting...'
                            : lang === 'sr'
                              ? 'Pošalji prijavu u Admin panel'
                              : 'Send report to Admin panel'}
                        </span>
                      </button>
                    ) : !isSignedIn ? (
                      <button
                        type="button"
                        onClick={() => {
                          setReportModalAd(null);
                          onSignIn();
                        }}
                        className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#134E3A] px-4 text-xs font-bold text-white hover:bg-[#0F3F2F]"
                      >
                        <Flag className="h-4 w-4" aria-hidden="true" />
                        <span>
                          {lang === 'sr'
                            ? 'Prijavi se da pošalješ prijavu u Admin panel'
                            : 'Sign in to submit report to Admin panel'}
                        </span>
                      </button>
                    ) : null}

                    <div className="flex flex-wrap items-center gap-2">
                      <a
                        href={mailtoHref}
                        className="inline-flex min-h-[38px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-[11px] font-semibold text-[#141E19] hover:bg-[#EEF2EC]"
                      >
                        <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{legal.reportSendEmailBtn}</span>
                      </a>
                      <button
                        type="button"
                        onClick={() => {
                          if (navigator.clipboard?.writeText) {
                            navigator.clipboard.writeText(bodyText).catch(() => undefined);
                          }
                          setReportCopied(true);
                        }}
                        className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-[11px] font-semibold text-[#141E19] hover:bg-[#EEF2EC]"
                      >
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{legal.reportCopyBtn}</span>
                      </button>
                    </div>
                  </div>
                );
              })()}
            </div>
          </div>
        </div>
      )}

      {/* Legal Rules & Protection Quick Modal */}
      {showRulesModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          onClick={() => setShowRulesModal(false)}
        >
          <div
            className="w-full max-w-lg overflow-hidden rounded-2xl border border-[#DDE3DA] bg-white shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 border-b border-[#DDE3DA] bg-[#F7F8F5] px-5 py-3.5">
              <div className="flex items-center gap-2">
                <Scale className="h-4 w-4 text-[#134E3A] shrink-0" aria-hidden="true" />
                <h3 className="font-display text-sm font-bold text-[#141E19]">
                  {legal.rulesHeading}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowRulesModal(false)}
                aria-label={rulesAck.modalCloseBtn}
                className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-xl border border-[#DDE3DA] bg-white text-[#5C6B63] hover:bg-[#EEF2EC]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="max-h-[65vh] overflow-y-auto px-5 py-4 text-xs leading-relaxed text-[#3F4D45] space-y-2.5">
              <ol className="list-decimal space-y-2 pl-4">
                <li>{legal.rulesPlatform}</li>
                <li>{legal.rulesProhibited}</li>
                <li>{legal.rulesResponsibility}</li>
                <li>{legal.rulesGdpr}</li>
                <li>{rulesAck.retentionRule}</li>
                <li>{legal.rulesDsa}</li>
              </ol>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2 border-t border-[#DDE3DA] bg-[#F7F8F5] px-5 py-3">
              <button
                type="button"
                onClick={() => setShowRulesModal(false)}
                className="min-h-[40px] rounded-xl border border-[#DDE3DA] bg-white px-4 py-2 text-xs font-semibold text-[#47554E] hover:bg-[#EEF2EC]"
              >
                {rulesAck.modalCloseBtn}
              </button>
              <button
                type="button"
                onClick={() => {
                  handleToggleRulesAccepted(true);
                  setShowRulesModal(false);
                }}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#134E3A] px-4 py-2 text-xs font-bold text-white hover:bg-[#0F3F2F]"
              >
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <span>{rulesAck.modalAcceptBtn}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Photo Lightbox Modal (supports up to 3 photos) */}
      {lightboxPhoto && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          onClick={() => setLightboxPhoto(null)}
        >
          <div
            className="relative max-h-[90vh] w-full max-w-3xl overflow-hidden rounded-2xl bg-white shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#DDE3DA] px-4 py-3">
              <div className="flex items-center gap-2 min-w-0 pr-4">
                <span className="text-sm font-bold text-[#141E19] truncate">
                  {lightboxPhoto.title}
                </span>
                {lightboxPhoto.photos.length > 1 && (
                  <span className="shrink-0 rounded-md bg-[#EEF2EC] px-2 py-0.5 text-xs font-bold text-[#134E3A] tabular-nums">
                    {lightboxPhoto.index + 1} / {lightboxPhoto.photos.length}
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={() => setLightboxPhoto(null)}
                className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl border border-[#DDE3DA] text-[#141E19] hover:bg-[#F7F8F5]"
                aria-label={extra.lightboxClose}
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <div className="relative bg-[#141E19]">
              <img
                src={lightboxPhoto.photos[lightboxPhoto.index]}
                alt={lightboxPhoto.title}
                referrerPolicy="no-referrer"
                className="max-h-[75vh] w-full object-contain bg-[#141E19]"
              />
              {lightboxPhoto.photos.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxPhoto((prev) =>
                        prev
                          ? {
                              ...prev,
                              index: (prev.index - 1 + prev.photos.length) % prev.photos.length,
                            }
                          : null
                      )
                    }
                    aria-label={upg.prevPhotoLabel}
                    className="absolute left-3 top-1/2 -translate-y-1/2 inline-flex h-11 w-11 items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/80"
                  >
                    <ChevronLeft className="h-6 w-6" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxPhoto((prev) =>
                        prev
                          ? {
                              ...prev,
                              index: (prev.index + 1) % prev.photos.length,
                            }
                          : null
                      )
                    }
                    aria-label={upg.nextPhotoLabel}
                    className="absolute right-3 top-1/2 -translate-y-1/2 inline-flex h-11 w-11 items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/80"
                  >
                    <ChevronRight className="h-6 w-6" aria-hidden="true" />
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
      {/* Moje poruke (Classifieds Inbox Modal) */}
      {showInboxModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
          onClick={() => setShowInboxModal(false)}
        >
          <div
            className="w-full max-w-lg max-h-[85vh] overflow-hidden rounded-2xl border border-[#DDE3DA] bg-white shadow-xl flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#DDE3DA] px-5 py-4">
              <div className="flex items-center gap-2">
                <Mail className="h-5 w-5 text-[#134E3A]" aria-hidden="true" />
                <div>
                  <h2 className="font-display text-base font-bold text-[#141E19]">
                    {lang === 'sr' ? 'Moje poruke — Mali oglasi' : 'My Messages — Classifieds'}
                  </h2>
                  <p className="text-xs text-[#5C6B63]">
                    {lang === 'sr'
                      ? 'Sva dopisivanja oko oglasa bez otkrivanja broja telefona'
                      : 'All your classified ad conversations in one place'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowInboxModal(false)}
                className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-xl border border-[#DDE3DA] text-[#47554E] hover:bg-[#F7F8F5]"
                aria-label="Close"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-2.5 bg-[#F7F8F5]">
              {myInboxThreads.length === 0 ? (
                <div className="rounded-xl border border-[#DDE3DA] bg-white p-6 text-center text-xs text-[#5C6B63]">
                  {lang === 'sr'
                    ? 'Trenutno nemaš aktivnih poruka za male oglase. Otvori bilo koji oglas i klikni „Pošalji poruku“ da započneš dopisivanje.'
                    : 'No active classified ad conversations yet. Open any listing and click Message to start a chat.'}
                </div>
              ) : (
                myInboxThreads.map(({ ad, messages: threadMsgs, lastMsg }) => (
                  <button
                    key={ad.id}
                    type="button"
                    onClick={() => {
                      setShowInboxModal(false);
                      setMsgError(null);
                      setMsgModalAd(ad);
                    }}
                    className="w-full rounded-xl border border-[#DDE3DA] bg-white p-3.5 text-left hover:border-[#134E3A] hover:bg-[#EEF2EC]/50 transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-bold text-[#141E19] truncate">{ad.title}</p>
                      <span className="shrink-0 rounded-md bg-[#EEF2EC] px-2 py-0.5 text-[11px] font-bold text-[#134E3A] tabular-nums">
                        {threadMsgs.length}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[#47554E] line-clamp-2">
                      <span className="font-semibold">{lastMsg.senderName}:</span> {lastMsg.message}
                    </p>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
