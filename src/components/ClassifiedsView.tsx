import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpDown,
  Camera,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Clock,
  Copy,
  Edit3,
  Flag,
  Globe2,
  Image as ImageIcon,
  Layers,
  Loader2,
  LocateFixed,
  Mail,
  MapPin,
  MessageCircle,
  PauseCircle,
  Phone,
  PlayCircle,
  Plus,
  Scale,
  Search,
  Send,
  ShieldAlert,
  ShieldCheck,
  Tag,
  Trash2,
  UserCheck,
  X,
} from 'lucide-react';
import { EUROPEAN_COUNTRIES, getLocalizedCountryName } from '../data/europeanCountries';
import { SUPER_ADMIN_EMAIL } from '../firebase';
import { useI18n } from '../i18n/I18nContext';
import {
  ClassifiedAd,
  ClassifiedAdCategory,
  ClassifiedAdReportReason,
  ClassifiedAdType,
  ClassifiedCurrency,
  ClassifiedMessage,
  LanguageCode,
} from '../types/fishing';
import { compressImageFile } from '../utils/imageUtils';

interface ClassifiedsViewProps {
  ads: ClassifiedAd[];
  currentUserId?: string;
  isSignedIn: boolean;
  isAdmin: boolean;
  activeCountryCode?: string;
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
      title: string;
      description: string;
      priceRsd: number;
      currency: ClassifiedCurrency;
      phone: string;
      hasViber?: boolean;
      hasWhatsApp?: boolean;
      countryCode?: string;
      countryName?: string;
      city?: string;
      photoDataUrl?: string;
      photos?: string[];
      isActive: boolean;
      rulesAccepted: boolean;
      legalDeclarationAccepted: boolean;
    }
  ) => Promise<void>;
  onToggleAdActive: (ad: ClassifiedAd) => Promise<void>;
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

const LEGAL_COPY: Record<LanguageCode, LegalCopy> = {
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

const EXTRA_COPY: Record<
  LanguageCode,
  {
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

const CONTACT_AND_LOC_COPY: Record<
  LanguageCode,
  {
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

const RULES_ACK_COPY: Record<
  LanguageCode,
  {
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
  'camci_pente',
  'sonari',
  'mamci_prihrana',
  'garderoba_kamp',
  'ostalo',
];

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

const UPGRADE_COPY: Record<LanguageCode, UpgradeCopy> = {
  sr: {
    categoryLabel: 'Kategorija opreme',
    allCategoriesOption: 'Sve kategorije',
    categories: {
      stapovi: 'Štapovi',
      masinice: 'Mašinice',
      camci_pente: 'Čamci i pente',
      sonari: 'Sonari',
      mamci_prihrana: 'Mamci i prihrana',
      garderoba_kamp: 'Garderoba i kamp',
      ostalo: 'Ostalo',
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
      'Dostigao si limit od 10 aktivnih oglasa po osobi. Pauziraj ili obriši neki stariji oglas, ili koristi „Oglasi firmi“ za radnje.',
    prevPhotoLabel: 'Prethodna slika',
    nextPhotoLabel: 'Sledeća slika',
  },
  en: {
    categoryLabel: 'Gear category',
    allCategoriesOption: 'All categories',
    categories: {
      stapovi: 'Rods',
      masinice: 'Reels',
      camci_pente: 'Boats & motors',
      sonari: 'Fishfinders & sonar',
      mamci_prihrana: 'Lures & bait',
      garderoba_kamp: 'Apparel & camp',
      ostalo: 'Other',
    },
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
      'You reached the limit of 10 active ads per person. Pause or delete an older listing, or use Business Ads for shops.',
    prevPhotoLabel: 'Previous photo',
    nextPhotoLabel: 'Next photo',
  },
  de: {
    categoryLabel: 'Kategorie',
    allCategoriesOption: 'Alle Kategorien',
    categories: {
      stapovi: 'Ruten',
      masinice: 'Rollen',
      camci_pente: 'Boote & Motoren',
      sonari: 'Echolote',
      mamci_prihrana: 'Köder & Futter',
      garderoba_kamp: 'Kleidung & Camp',
      ostalo: 'Sonstiges',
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
      'Limit von 10 aktiven Anzeigen erreicht. Pausiere oder lösche eine ältere Anzeige oder nutze Firmenanzeigen.',
    prevPhotoLabel: 'Vorheriges Foto',
    nextPhotoLabel: 'Nächstes Foto',
  },
  fr: {
    categoryLabel: 'Catégorie',
    allCategoriesOption: 'Toutes catégories',
    categories: {
      stapovi: 'Cannes',
      masinice: 'Moulinets',
      camci_pente: 'Bateaux & moteurs',
      sonari: 'Sondeurs',
      mamci_prihrana: 'Leurres & appâts',
      garderoba_kamp: 'Vêtements & camp',
      ostalo: 'Autre',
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
    allCategoriesOption: 'Todas las categorías',
    categories: {
      stapovi: 'Cañas',
      masinice: 'Carretes',
      camci_pente: 'Barcos y motores',
      sonari: 'Sondas',
      mamci_prihrana: 'Señuelos y cebo',
      garderoba_kamp: 'Ropa y camping',
      ostalo: 'Otros',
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
    allCategoriesOption: 'Všetky kategórie',
    categories: {
      stapovi: 'Prúty',
      masinice: 'Navijaky',
      camci_pente: 'Člny a motory',
      sonari: 'Sonary',
      mamci_prihrana: 'Nástrahy a krmivo',
      garderoba_kamp: 'Oblečenie a kemp',
      ostalo: 'Ostatné',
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
    allCategoriesOption: 'Összes kategória',
    categories: {
      stapovi: 'Botok',
      masinice: 'Orsók',
      camci_pente: 'Csónakok és motorok',
      sonari: 'Halradarok',
      mamci_prihrana: 'Csalik és etetőanyag',
      garderoba_kamp: 'Ruházat és kemping',
      ostalo: 'Egyéb',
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
    allCategoriesOption: 'Tutte le categorie',
    categories: {
      stapovi: 'Canne',
      masinice: 'Mulinelli',
      camci_pente: 'Barche e motori',
      sonari: 'Ecoscandagli',
      mamci_prihrana: 'Esche e pasture',
      garderoba_kamp: 'Abbigliamento e camp',
      ostalo: 'Altro',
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
  other: {
    categoryLabel: 'Gear category',
    allCategoriesOption: 'All categories',
    categories: {
      stapovi: 'Rods',
      masinice: 'Reels',
      camci_pente: 'Boats & motors',
      sonari: 'Fishfinders & sonar',
      mamci_prihrana: 'Lures & bait',
      garderoba_kamp: 'Apparel & camp',
      ostalo: 'Other',
    },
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
      'You reached the limit of 10 active ads per person. Pause or delete an older listing, or use Business Ads for shops.',
    prevPhotoLabel: 'Previous photo',
    nextPhotoLabel: 'Next photo',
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
  currentUserId,
  isSignedIn,
  isAdmin,
  activeCountryCode,
  messagesByAd = {},
  onSignIn,
  onCreateAd,
  onUpdateAd,
  onToggleAdActive,
  onDeleteAd,
  onReportAd,
  onSubscribeMessages,
  onSendMessage,
}) => {
  const { lang, m, locale } = useI18n();
  const extra = EXTRA_COPY[lang] || EXTRA_COPY.en;
  const legal = LEGAL_COPY[lang] || LEGAL_COPY.en;
  const contactLoc = CONTACT_AND_LOC_COPY[lang] || CONTACT_AND_LOC_COPY.en;
  const rulesAck = RULES_ACK_COPY[lang] || RULES_ACK_COPY.en;
  const upg = UPGRADE_COPY[lang] || UPGRADE_COPY.en;

  const [filterType, setFilterType] = useState<'sve' | ClassifiedAdType>('sve');
  const [categoryFilter, setCategoryFilter] = useState<'ALL' | ClassifiedAdCategory>('ALL');
  const [onlyMyAds, setOnlyMyAds] = useState(false);
  const [sortBy, setSortBy] = useState<ClassifiedSortOption>('newest');
  const [countryFilter, setCountryFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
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

  // Notice & Action (DSA) Report Ad Modal state -> sends directly to Admin Panel
  const [reportModalAd, setReportModalAd] = useState<ClassifiedAd | null>(null);
  const [reportReason, setReportReason] = useState<ClassifiedAdReportReason>('prevara');
  const [reportDetails, setReportDetails] = useState('');
  const [reportSubmitting, setReportSubmitting] = useState(false);
  const [reportSent, setReportSent] = useState(false);
  const [reportError, setReportError] = useState<string | null>(null);
  const [reportCopied, setReportCopied] = useState(false);

  // Direct messages modal state
  const [msgModalAd, setMsgModalAd] = useState<ClassifiedAd | null>(null);
  const [msgText, setMsgText] = useState('');
  const [msgContact, setMsgContact] = useState('');
  const [selectedParticipantId, setSelectedParticipantId] = useState('');
  const [msgSending, setMsgSending] = useState(false);
  const [msgError, setMsgError] = useState<string | null>(null);

  // Form state
  const [adType, setAdType] = useState<ClassifiedAdType>('prodajem');
  const [category, setCategory] = useState<ClassifiedAdCategory>('stapovi');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priceInput, setPriceInput] = useState('');
  const [currency, setCurrency] = useState<ClassifiedCurrency>(lang === 'sr' ? 'RSD' : 'EUR');
  const [phone, setPhone] = useState('');
  const [hasViber, setHasViber] = useState(false);
  const [hasWhatsApp, setHasWhatsApp] = useState(false);
  const [countryCode, setCountryCode] = useState<string>(() => resolveDefaultCountry(activeCountryCode));
  const [city, setCity] = useState('');
  const [photos, setPhotos] = useState<string[]>([]);
  const [legalAccepted, setLegalAccepted] = useState(false);

  const [locatingForm, setLocatingForm] = useState(false);
  const [locatingFilter, setLocatingFilter] = useState(false);
  const [locationHint, setLocationHint] = useState<string | null>(null);
  const [locationErr, setLocationErr] = useState<string | null>(null);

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
    setTitle('');
    setDescription('');
    setPriceInput('');
    setCurrency(lang === 'sr' ? 'RSD' : 'EUR');
    setPhone('');
    setHasViber(false);
    setHasWhatsApp(false);
    setCountryCode(resolveDefaultCountry(activeCountryCode));
    setCity('');
    setPhotos([]);
    setLegalAccepted(false);
    setLocationHint(null);
    setLocationErr(null);
    setFormError(null);
  };

  const openCreateForm = () => {
    setActionError(null);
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
    setAdType(ad.adType);
    setCategory(ad.category || 'ostalo');
    setTitle(ad.title);
    setDescription(ad.description);
    setPriceInput(ad.priceRsd > 0 ? String(ad.priceRsd) : '');
    setCurrency(ad.currency);
    setPhone(ad.phone);
    setHasViber(Boolean(ad.hasViber));
    setHasWhatsApp(Boolean(ad.hasWhatsApp));
    setCountryCode(ad.countryCode || resolveDefaultCountry(activeCountryCode));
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
              setCountryFilter(matchedCountry.code);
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

  const handlePhotoSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = Array.from(e.target.files || []);
    e.target.value = '';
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
          compressed = await compressImageFile(file, 560, 0.5, 95000);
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

    const cleanPhotos = photos.slice(0, MAX_AD_PHOTOS);
    setSubmitting(true);
    try {
      if (editingAd) {
        await onUpdateAd(editingAd.id, {
          adType,
          category,
          title: cleanTitle.slice(0, 120),
          description: cleanDesc.slice(0, 600),
          priceRsd: Math.round(parsedPrice),
          currency,
          phone: cleanPhone.slice(0, 40),
          hasViber,
          hasWhatsApp,
          countryCode,
          countryName: chosenCountryName,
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
          title: cleanTitle.slice(0, 120),
          description: cleanDesc.slice(0, 600),
          priceRsd: Math.round(parsedPrice),
          currency,
          phone: cleanPhone.slice(0, 40),
          hasViber,
          hasWhatsApp,
          countryCode,
          countryName: chosenCountryName,
          city: cleanCity ? cleanCity.slice(0, 80) : undefined,
          photos: cleanPhotos.length > 0 ? cleanPhotos : undefined,
          photoDataUrl: cleanPhotos[0],
          rulesAccepted: true,
          legalDeclarationAccepted: true,
        });
        setFormNotice(isSignedIn ? extra.savedCloud : extra.savedLocal);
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

  const filteredAds = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = ads.filter((ad) => {
      if (onlyMyAds && !isOwnedByMe(ad)) return false;
      if (filterType !== 'sve' && ad.adType !== filterType) return false;
      if (categoryFilter !== 'ALL') {
        const adCat: ClassifiedAdCategory = ad.category || 'ostalo';
        if (adCat !== categoryFilter) return false;
      }
      if (countryFilter !== 'ALL') {
        const adCode = (ad.countryCode || 'RS').toUpperCase();
        if (adCode !== countryFilter) return false;
      }
      if (!q) return true;
      const localizedCountry = getLocalizedCountryName(ad.countryCode, lang).toLowerCase();
      const catLabel = (upg.categories[ad.category || 'ostalo'] || '').toLowerCase();
      return (
        ad.title.toLowerCase().includes(q) ||
        ad.description.toLowerCase().includes(q) ||
        catLabel.includes(q) ||
        (ad.city || '').toLowerCase().includes(q) ||
        (ad.countryName || '').toLowerCase().includes(q) ||
        localizedCountry.includes(q) ||
        ad.phone.toLowerCase().includes(q) ||
        ad.authorName.toLowerCase().includes(q)
      );
    });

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
  }, [ads, onlyMyAds, filterType, categoryFilter, countryFilter, searchQuery, sortBy, lang, currentUserId, upg]);

  const sellCount = useMemo(() => ads.filter((a) => a.adType === 'prodajem').length, [ads]);
  const buyCount = useMemo(() => ads.filter((a) => a.adType === 'kupujem').length, [ads]);

  return (
    <div className="space-y-6">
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
            {!isSignedIn && (
              <button
                type="button"
                onClick={onSignIn}
                className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-4 py-2 text-xs font-semibold text-[#134E3A] hover:bg-[#EEF2EC]"
              >
                {m.classifieds.signInPrompt}
              </button>
            )}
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
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  {m.classifieds.newAdBtn}
                </>
              )}
            </button>
          </div>
        </div>

        {/* Filters: Type + My Ads + Category + Country + Location + Sort + Search */}
        <div className="mt-5 flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <div
              role="group"
              aria-label={m.classifieds.adTypeLabel}
              className="inline-flex flex-wrap gap-1.5 rounded-xl bg-[#F7F8F5] p-1 border border-[#DDE3DA]"
            >
              <button
                type="button"
                onClick={() => setFilterType('sve')}
                className={`min-h-[40px] rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors tabular-nums ${
                  filterType === 'sve'
                    ? 'bg-[#134E3A] text-white shadow-xs'
                    : 'text-[#47554E] hover:text-[#141E19]'
                }`}
              >
                {extra.allAdsCountPrefix} ({ads.length})
              </button>
              <button
                type="button"
                onClick={() => setFilterType('prodajem')}
                className={`min-h-[40px] rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors tabular-nums ${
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
                className={`min-h-[40px] rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors tabular-nums ${
                  filterType === 'kupujem'
                    ? 'bg-[#B45309] text-white shadow-xs'
                    : 'text-[#47554E] hover:text-[#141E19]'
                }`}
              >
                {m.classifieds.buyType} ({buyCount})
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

            <div className="inline-flex items-center gap-1.5 rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-2.5">
              <Layers className="h-4 w-4 text-[#134E3A] shrink-0" aria-hidden="true" />
              <select
                aria-label={upg.categoryLabel}
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value as 'ALL' | ClassifiedAdCategory)}
                className="min-h-[40px] bg-transparent py-1.5 pr-2 text-xs font-semibold text-[#141E19] focus:outline-none"
              >
                <option value="ALL">{upg.allCategoriesOption}</option>
                {CATEGORY_ORDER.map((catKey) => (
                  <option key={catKey} value={catKey}>
                    {upg.categories[catKey]}
                  </option>
                ))}
              </select>
            </div>

            <div className="inline-flex items-center gap-1.5 rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-2.5">
              <Globe2 className="h-4 w-4 text-[#134E3A] shrink-0" aria-hidden="true" />
              <select
                aria-label={m.classifieds.countryFilterLabel}
                value={countryFilter}
                onChange={(e) => setCountryFilter(e.target.value)}
                className="min-h-[40px] bg-transparent py-1.5 pr-2 text-xs font-semibold text-[#141E19] focus:outline-none"
              >
                <option value="ALL">{m.classifieds.allCountriesOption}</option>
                {EUROPEAN_COUNTRIES.map((cItem) => (
                  <option key={cItem.code} value={cItem.code}>
                    {cItem.names[lang] || cItem.names.en} ({cItem.code})
                  </option>
                ))}
              </select>
            </div>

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
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1 sm:max-w-md">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5C6B63]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={m.classifieds.searchPlaceholder}
                className="min-h-[44px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] pl-9 pr-3 py-2 text-sm text-[#141E19] placeholder:text-[#5C6B63] focus:border-[#134E3A] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="inline-flex items-center gap-1.5 self-start sm:self-auto rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-2.5">
              <ArrowUpDown className="h-4 w-4 text-[#134E3A] shrink-0" aria-hidden="true" />
              <select
                aria-label={upg.sortLabel}
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as ClassifiedSortOption)}
                className="min-h-[42px] bg-transparent py-1.5 pr-2 text-xs font-semibold text-[#141E19] focus:outline-none"
              >
                <option value="newest">{upg.sortNewest}</option>
                <option value="price_asc">{upg.sortPriceAsc}</option>
                <option value="price_desc">{upg.sortPriceDesc}</option>
              </select>
            </div>
          </div>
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
      {showForm && (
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
                <div className="mt-1.5 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setAdType('prodajem')}
                    className={`min-h-[44px] rounded-xl border px-4 py-2 text-sm font-bold transition-colors ${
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
                    className={`min-h-[44px] rounded-xl border px-4 py-2 text-sm font-bold transition-colors ${
                      adType === 'kupujem'
                        ? 'border-[#B45309] bg-[#B45309] text-white'
                        : 'border-[#DDE3DA] bg-[#F7F8F5] text-[#47554E] hover:bg-[#FEF3C7]/40'
                    }`}
                  >
                    {m.classifieds.buyType}
                  </button>
                </div>
              </div>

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
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3.5 py-2 text-sm font-semibold text-[#141E19] focus:border-[#134E3A] focus:bg-white focus:outline-none"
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
                <div className="sm:col-span-2">
                  <label
                    htmlFor="ad-price"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#5C6B63]"
                  >
                    {m.classifieds.priceLabel} ({extra.negotiable})
                  </label>
                  <input
                    id="ad-price"
                    type="number"
                    min={0}
                    max={10000000}
                    step="1"
                    value={priceInput}
                    onChange={(e) => setPriceInput(e.target.value)}
                    placeholder="120"
                    className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3.5 py-2 text-sm tabular-nums text-[#141E19] focus:border-[#134E3A] focus:bg-white focus:outline-none"
                  />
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
              </div>

              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#5C6B63]">
                    {m.classifieds.countryLabel} & {m.classifieds.cityLabel}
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

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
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
                      onChange={(e) => setCountryCode(e.target.value)}
                      className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 py-2 text-sm font-semibold text-[#141E19] focus:border-[#134E3A] focus:bg-white focus:outline-none"
                    >
                      {EUROPEAN_COUNTRIES.map((cItem) => (
                        <option key={cItem.code} value={cItem.code}>
                          {cItem.names[lang] || cItem.names.en}
                        </option>
                      ))}
                    </select>
                  </div>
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

                {/* Optional Viber & WhatsApp Contact Toggles */}
                <div className="rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] p-3">
                  <span className="block text-xs font-semibold text-[#141E19]">
                    {contactLoc.messengersLabel}
                  </span>
                  <p className="mt-0.5 text-[11px] text-[#5C6B63]">
                    {contactLoc.messengersHint}
                  </p>
                  <div className="mt-2.5 flex flex-wrap items-center gap-2.5">
                    <label
                      className={`inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-xl border px-3.5 py-1.5 text-xs font-bold transition-colors select-none ${
                        hasViber
                          ? 'border-[#7360F2] bg-[#7360F2] text-white'
                          : 'border-[#DDE3DA] bg-white text-[#47554E] hover:border-[#7360F2]/60'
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
                      className={`inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-xl border px-3.5 py-1.5 text-xs font-bold transition-colors select-none ${
                        hasWhatsApp
                          ? 'border-[#16A34A] bg-[#16A34A] text-white'
                          : 'border-[#DDE3DA] bg-white text-[#47554E] hover:border-[#16A34A]/60'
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
                    <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-4 py-2 text-xs font-semibold text-[#134E3A] hover:bg-[#EEF2EC]">
                      <Camera className="h-4 w-4" aria-hidden="true" />
                      <span>
                        {photoBusy ? extra.processingPhoto : upg.addPhotosBtn}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={handlePhotoSelect}
                        className="sr-only"
                      />
                    </label>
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

      {/* Ads Grid */}
      {filteredAds.length === 0 ? (
        <section className="rounded-2xl border border-dashed border-[#DDE3DA] bg-white p-10 text-center">
          <Tag className="mx-auto h-10 w-10 text-[#8B9B92]" aria-hidden="true" />
          <h2 className="mt-3 font-display text-lg font-bold text-[#141E19]">
            {m.classifieds.emptyState}
          </h2>
          <p className="mt-1 text-sm text-[#5C6B63]">{extra.emptyFilterHint}</p>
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
            const adCategoryLabel = upg.categories[ad.category || 'ostalo'];

            return (
              <article
                key={ad.id}
                className={`flex flex-col overflow-hidden rounded-2xl border bg-white shadow-xs transition-shadow hover:shadow-sm ${
                  ad.isActive ? 'border-[#DDE3DA]' : 'border-[#D97706]/50 opacity-85'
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
                    className={`absolute left-3 top-3 rounded-lg px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider shadow-xs ${
                      ad.adType === 'prodajem'
                        ? 'bg-[#134E3A] text-white'
                        : 'bg-[#B45309] text-white'
                    }`}
                  >
                    {ad.adType === 'prodajem' ? m.classifieds.sellType : m.classifieds.buyType}
                  </span>

                  <span className="absolute right-3 top-3 rounded-lg bg-[#141E19]/80 px-2.5 py-1 text-[11px] font-semibold text-white">
                    {countryDisplay}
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

                  {!ad.isActive && (
                    <span className="absolute bottom-3 right-3 rounded-lg bg-[#141E19]/85 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-white">
                      {m.classifieds.inactiveBadge}
                    </span>
                  )}
                </div>

                {/* Card Body */}
                <div className="flex flex-1 flex-col p-4">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-lg font-bold tracking-tight text-[#134E3A] tabular-nums">
                      {formatAdPrice(ad.priceRsd, ad.currency)}
                    </span>
                    <div className="flex items-center gap-2 text-[11px] font-medium text-[#5C6B63]">
                      {ad.createdAtLabel && <span>{ad.createdAtLabel}</span>}
                      {(() => {
                        const expMs = ad.expiresAtIso
                          ? Date.parse(ad.expiresAtIso)
                          : ad.createdAtIso
                            ? Date.parse(ad.createdAtIso) + 30 * 24 * 60 * 60 * 1000
                            : NaN;
                        if (Number.isNaN(expMs)) return null;
                        const daysLeft = Math.ceil((expMs - Date.now()) / (24 * 60 * 60 * 1000));
                        if (daysLeft <= 0) return null;
                        return (
                          <span className="inline-flex items-center gap-1 rounded-md bg-[#F7F8F5] border border-[#DDE3DA] px-1.5 py-0.5 text-[10px] font-semibold text-[#47554E] tabular-nums">
                            <Clock className="h-3 w-3 text-[#134E3A]" aria-hidden="true" />
                            <span>
                              {daysLeft <= 1
                                ? rulesAck.expiresToday
                                : rulesAck.expiresInDays(Math.min(30, daysLeft))}
                            </span>
                          </span>
                        );
                      })()}
                    </div>
                  </div>

                  <div className="mt-1.5 flex items-center gap-1.5">
                    <span className="inline-flex items-center gap-1 rounded-md border border-[#DDE3DA] bg-[#F7F8F5] px-2 py-0.5 text-[11px] font-semibold text-[#134E3A]">
                      <Layers className="h-3 w-3 shrink-0" aria-hidden="true" />
                      <span>{adCategoryLabel}</span>
                    </span>
                  </div>

                  <h3 className="mt-1.5 font-display text-base font-bold leading-snug text-[#141E19]">
                    {ad.title}
                  </h3>

                  <p className="mt-2 flex-1 whitespace-pre-line break-words text-sm leading-relaxed text-[#3F4D45]">
                    {ad.description}
                  </p>

                  <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#5C6B63]">
                    <span className="inline-flex items-center gap-1 font-medium text-[#141E19]">
                      <MapPin className="h-3.5 w-3.5 text-[#134E3A]" aria-hidden="true" />
                      {[ad.city, countryDisplay].filter(Boolean).join(', ')}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{ad.authorName}</span>
                    {ad.ownerId === 'local' && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-[#B45309]">{extra.localAdBadge}</span>
                      </>
                    )}
                  </div>

                  {/* Contact + Direct Messages + Manage Footer */}
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#DDE3DA] pt-3">
                    <a
                      href={telHref}
                      className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#134E3A] px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#0F3F2F] tabular-nums"
                    >
                      <Phone className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span className="truncate">{ad.phone}</span>
                    </a>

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

                    {(ad.hasViber || ad.hasWhatsApp) && intlDigits && (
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
                        <button
                          type="button"
                          onClick={() => onDeleteAd(ad.id)}
                          title={m.classifieds.deleteBtn}
                          aria-label={m.classifieds.deleteBtn}
                          className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[#FECACA] bg-[#FEF2F2] text-[#991B1B] hover:bg-[#FEE2E2]"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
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
    </div>
  );
};
