import React, { useEffect, useRef, useState } from 'react';
import {
  Building2,
  CheckCircle2,
  ExternalLink,
  Fish,
  Globe2,
  KeyRound,
  Mail,
  Phone,
  RefreshCw,
  ShieldCheck,
  Store,
  Trophy,
  UserPlus,
  X,
  Youtube,
} from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import { getPhaseBText } from '../i18n/phaseBTranslations';
import { LangRecord, UserAccountRole } from '../types/fishing';
import { isValidYoutubeChannelUrl, normalizeYoutubeChannelUrl } from '../utils/billingUtils';

export const PENDING_STAFF_CODE_STORAGE_KEY = 'rib_duh_pending_staff_code_v1';

export interface RegistrationRolePayload {
  accountRole: UserAccountRole;
  organizationName?: string;
  contactPhone?: string;
  youtubeChannelUrl?: string;
  youtubeShortDesc?: string;
  youtubeRulesAccepted?: boolean;
  countryCode?: string;
}

export interface PendingProfileSetupUser {
  uid: string;
  email: string;
  displayName: string;
  provider: 'google' | 'email';
}

function getWebmailTarget(email: string): { href: string; label: string } {
  const domain = (email.split('@')[1] || '').trim().toLowerCase();
  if (domain === 'gmail.com' || domain === 'googlemail.com') {
    return { href: 'https://mail.google.com/', label: 'Otvori Gmail' };
  }
  if (domain.startsWith('yahoo.')) {
    return { href: 'https://mail.yahoo.com/', label: 'Otvori Yahoo Mail' };
  }
  if (
    domain.startsWith('outlook.') ||
    domain.startsWith('hotmail.') ||
    domain.startsWith('live.') ||
    domain === 'msn.com'
  ) {
    return { href: 'https://outlook.live.com/mail/', label: 'Otvori Outlook' };
  }
  if (domain === 'icloud.com' || domain === 'me.com' || domain === 'mac.com') {
    return { href: 'https://www.icloud.com/mail', label: 'Otvori iCloud Mail' };
  }
  if (domain === 'proton.me' || domain === 'protonmail.com' || domain === 'pm.me') {
    return { href: 'https://mail.proton.me/', label: 'Otvori Proton Mail' };
  }
  return { href: 'mailto:', label: 'Otvori mejl' };
}

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUserEmail?: string | null;
  currentUserEmailVerified?: boolean;
  defaultCountryCode?: string;
  pendingProfileSetup?: PendingProfileSetupUser | null;
  onGoogleLogin: () => Promise<'signed_in' | 'not_registered' | 'needs_profile'>;
  onCompletePendingProfileSetup?: (
    displayName: string,
    roleMeta: RegistrationRolePayload
  ) => Promise<void>;
  onCancelPendingProfileSetup?: () => Promise<void>;
  onEmailLogin: (email: string, password: string) => Promise<'signed_in' | 'needs_profile'>;
  onEmailRegister: (
    displayName: string,
    email: string,
    password: string,
    roleMeta?: RegistrationRolePayload
  ) => Promise<void>;
  onPasswordReset: (email: string) => Promise<void>;
  onResendVerificationEmail?: () => Promise<void>;
  onCheckEmailVerified?: () => Promise<boolean>;
  appTierMode?: 'demo' | 'premium';
  isFirstVisitPrompt?: boolean;
}

interface AuthCopyItem {
  title: string;
  subtitle: string;
  orDivider: string;
  nameLabel: string;
  namePlaceholder: string;
  emailLabel: string;
  passwordLabel: string;
  loginBtn: string;
  registerBtn: string;
  forgotPassword: string;
  resetSent: string;
  trialBanner: string;
  roleTitle: string;
  roles: Record<UserAccountRole, { label: string; desc: string }>;
  orgNameLabel: string;
  channelNameLabel: string;
  phoneLabel: string;
  phoneHint: string;
  ytUrlLabel: string;
  ytUrlError: string;
  ytRulesLabel: string;
  ytDescLabel: string;
  pendingApprovalNotice: string;
}

const AUTH_COPY: LangRecord<AuthCopyItem> = {
  sr: {
    title: 'EuroFishHub nalog',
    subtitle: 'Prvo napravi nalog i izaberi tip (ribolovac, udruženje, jezero...), a ako već imaš nalog prijavi se emailom.',
    orDivider: 'ili prijava preko Google (samo postojeći nalozi i Admin)',
    nameLabel: 'Ime / Nadimak',
    namePlaceholder: 'npr. Petar Marković',
    emailLabel: 'Email adresa',
    passwordLabel: 'Lozinka (min. 6 znakova)',
    loginBtn: 'Prijavi se emailom',
    registerBtn: 'Kreiraj nalog',
    forgotPassword: 'Zaboravljena lozinka?',
    resetSent: 'Link za resetovanje lozinke je poslat na email.',
    trialBanner: 'Svaki novi nalog automatski dobija 30 dana besplatnog punog pristupa svim opcijama.',
    roleTitle: 'Izaberi tip naloga',
    roles: {
      angler: { label: 'Ribolovac', desc: 'Ulazi odmah · 30 dana sve otključano' },
      association: { label: 'Udruženje ribolovaca', desc: 'Odobrava Admin nakon kontakta' },
      federation: { label: 'Nacionalni savez / Asocijacija', desc: 'Odobrava Admin nakon kontakta' },
      commercial: { label: 'Komercijalno jezero / Revir', desc: 'Odobrava Admin nakon kontakta' },
      sponsor: { label: 'Sponzor / Pokrovitelj', desc: 'Radnje i partneri · odobrava Admin' },
      youtuber: { label: 'YouTuber', desc: 'Ribolovački YouTube kanal · odobrava Admin' },
    },
    orgNameLabel: 'Naziv udruženja / saveza / jezera / firme',
    channelNameLabel: 'Naziv YouTube kanala',
    phoneLabel: 'Kontakt telefon (Viber / WhatsApp)',
    phoneHint: 'Poverljivo — vidljivo isključivo tebi i Adminu radi brze potvrde naloga. Nikada se ne objavljuje javno.',
    ytUrlLabel: 'Link YouTube kanala (isključivo youtube.com ili youtu.be)',
    ytUrlError: 'Dozvoljeni su isključivo zvanični YouTube linkovi (youtube.com ili youtu.be).',
    ytRulesLabel:
      'Potvrđujem da je kanal moj, da je sadržaj isključivo ribolovački i da se slažem da Admin ili Agent mogu ugasiti status u slučaju kršenja pravila.',
    ytDescLabel: 'Kratak opis kanala u jednoj liniji (opciono)',
    pendingApprovalNotice:
      'Za ovaj tip naloga prijava ide na kratko odobrenje Admina (Admin te može pozvati na Viber/WhatsApp radi potvrde).',
  },
  en: {
    title: 'EuroFishHub Account',
    subtitle: 'Create your account and choose your role first, or sign in with email if you already have one.',
    orDivider: 'or Google sign-in (for existing accounts & Admin)',
    nameLabel: 'Name / Nickname',
    namePlaceholder: 'e.g. Mark Miller',
    emailLabel: 'Email address',
    passwordLabel: 'Password (min 6 chars)',
    loginBtn: 'Sign in with email',
    registerBtn: 'Create account',
    forgotPassword: 'Forgot password?',
    resetSent: 'Password reset link sent to your email.',
    trialBanner: 'Every new account automatically receives 30 days of full access to all features.',
    roleTitle: 'Select account type',
    roles: {
      angler: { label: 'Angler', desc: 'Instant access · 30 days full trial' },
      association: { label: 'Fishing Association', desc: 'Approved by Admin after verification' },
      federation: { label: 'National Federation', desc: 'Approved by Admin after verification' },
      commercial: { label: 'Commercial Lake / Fishery', desc: 'Approved by Admin' },
      sponsor: { label: 'Sponsor / Patron', desc: 'Shops & partners · approved by Admin' },
      youtuber: { label: 'YouTuber', desc: 'Fishing YouTube channel · approved by Admin' },
    },
    orgNameLabel: 'Association / Federation / Lake / Company name',
    channelNameLabel: 'YouTube channel name',
    phoneLabel: 'Contact phone (Viber / WhatsApp)',
    phoneHint: 'Private — visible ONLY to you and Admin for quick verification. Never shown publicly.',
    ytUrlLabel: 'YouTube channel link (official youtube.com or youtu.be only)',
    ytUrlError: 'Only official YouTube links (youtube.com or youtu.be) are allowed.',
    ytRulesLabel:
      'I confirm this channel is mine, content is strictly fishing-related, and I agree Admin or Agent may disable status if rules are violated.',
    ytDescLabel: 'One-line channel description (optional)',
    pendingApprovalNotice:
      'This account type requires quick Admin approval (Admin may contact you on Viber/WhatsApp to verify).',
  },
  de: {
    title: 'EuroFishHub Konto',
    subtitle: 'Erstelle zuerst dein Konto und wähle deine Rolle, oder melde dich mit E-Mail an.',
    orDivider: 'oder mit Google anmelden (für bestehende Konten & Admin)',
    nameLabel: 'Name / Spitzname',
    namePlaceholder: 'z. B. Lukas Weber',
    emailLabel: 'E-Mail-Adresse',
    passwordLabel: 'Passwort (mind. 6 Zeichen)',
    loginBtn: 'Mit E-Mail anmelden',
    registerBtn: 'Konto erstellen',
    forgotPassword: 'Passwort vergessen?',
    resetSent: 'Link zum Zurücksetzen gesendet.',
    trialBanner: 'Jedes neue Konto erhält automatisch 30 Tage kostenlosen Vollzugang.',
    roleTitle: 'Kontotyp wählen',
    roles: {
      angler: { label: 'Angler', desc: 'Sofort aktiv · 30 Tage Testphase' },
      association: { label: 'Angelverein', desc: 'Freigabe durch Admin nach Prüfung' },
      federation: { label: 'Nationaler Verband', desc: 'Freigabe durch Admin' },
      commercial: { label: 'Angelsee / Revier', desc: 'Freigabe durch Admin' },
      sponsor: { label: 'Sponsor / Förderer', desc: 'Partner & Shops · Admin-Freigabe' },
      youtuber: { label: 'YouTuber', desc: 'Angel-YouTube-Kanal · Admin-Freigabe' },
    },
    orgNameLabel: 'Name des Vereins / Verbands / Sees / Unternehmens',
    channelNameLabel: 'Name des YouTube-Kanals',
    phoneLabel: 'Telefonnummer (Viber / WhatsApp)',
    phoneHint: 'Vertraulich — nur für dich und den Admin sichtbar. Wird niemals veröffentlicht.',
    ytUrlLabel: 'YouTube-Kanal-Link (nur youtube.com oder youtu.be)',
    ytUrlError: 'Nur offizielle YouTube-Domains (youtube.com oder youtu.be) sind erlaubt.',
    ytRulesLabel:
      'Ich bestätige, dass der Kanal mir gehört, der Inhalt ausschließlich Angeln betrifft und Admin/Agent den Status bei Verstößen sperren dürfen.',
    ytDescLabel: 'Kurze Kanalbeschreibung (optional)',
    pendingApprovalNotice: 'Dieser Kontotyp wird kurz vom Admin geprüft und freigeschaltet.',
  },
  sk: {
    title: 'EuroFishHub účet',
    subtitle: 'Najprv si vytvorte účet a vyberte rolu, alebo sa prihláste e-mailom.',
    orDivider: 'alebo prihlásenie cez Google (existujúce účty a Admin)',
    nameLabel: 'Meno / Prezývka',
    namePlaceholder: 'napr. Jozef Kováč',
    emailLabel: 'E-mailová adresa',
    passwordLabel: 'Heslo (min. 6 znakov)',
    loginBtn: 'Prihlásiť sa e-mailom',
    registerBtn: 'Vytvoriť účet',
    forgotPassword: 'Zabudnuté heslo?',
    resetSent: 'Odkaz na obnovenie hesla bol odoslaný.',
    trialBanner: 'Každý nový účet automaticky získa 30 dní plného prístupu zdarma.',
    roleTitle: 'Vyberte typ účtu',
    roles: {
      angler: { label: 'Rybár', desc: 'Okamžitý vstup · 30 dní plný prístup' },
      association: { label: 'Rybárske združenie', desc: 'Schvaľuje Admin po overení' },
      federation: { label: 'Národný zväz / Asociácia', desc: 'Schvaľuje Admin' },
      commercial: { label: 'Komerčný revír / Jazero', desc: 'Schvaľuje Admin' },
      sponsor: { label: 'Sponzor / Partner', desc: 'Predajne a partneri · schvaľuje Admin' },
      youtuber: { label: 'YouTuber', desc: 'Rybársky YouTube kanál · schvaľuje Admin' },
    },
    orgNameLabel: 'Názov združenia / zväzu / revíru / firmy',
    channelNameLabel: 'Názov YouTube kanála',
    phoneLabel: 'Kontaktný telefón (Viber / WhatsApp)',
    phoneHint: 'Dôverné — viditeľné len pre vás a Admina. Nikdy sa nezobrazuje verejne.',
    ytUrlLabel: 'Odkaz na YouTube kanál (len youtube.com alebo youtu.be)',
    ytUrlError: 'Povolené sú výhradne oficiálne odkazy youtube.com a youtu.be.',
    ytRulesLabel:
      'Potvrdzujem, že kanál je môj, obsah je výhradne rybársky a súhlasím s tým, že Admin alebo Agent môže zrušiť status pri porušení pravidiel.',
    ytDescLabel: 'Krátky popis kanála v jednom riadku (voliteľné)',
    pendingApprovalNotice: 'Tento typ účtu čaká na krátke schválenie Administrátorom.',
  },
  hu: {
    title: 'EuroFishHub fiók',
    subtitle: 'Először hozz létre fiókot és válassz típust, vagy lépj be e-mail címmel.',
    orDivider: 'vagy belépés Google fiókkal (meglévő fiókok és Admin)',
    nameLabel: 'Név / Becenév',
    namePlaceholder: 'pl. Kovács János',
    emailLabel: 'E-mail cím',
    passwordLabel: 'Jelszó (min. 6 karakter)',
    loginBtn: 'Belépés e-mail címmel',
    registerBtn: 'Fiók létrehozása',
    forgotPassword: 'Elfelejtett jelszó?',
    resetSent: 'Jelszó-visszaállító link elküldve.',
    trialBanner: 'Minden új fiók automatikusan 30 napos ingyenes teljes hozzáférést kap.',
    roleTitle: 'Válassz fióktípust',
    roles: {
      angler: { label: 'Horgász', desc: 'Azonnali belépés · 30 nap próbaidő' },
      association: { label: 'Horgászegyesület', desc: 'Admin jóváhagyás szükséges' },
      federation: { label: 'Országos Szövetség', desc: 'Admin jóváhagyás szükséges' },
      commercial: { label: 'Magántó / Horgászvíz', desc: 'Admin jóváhagyás szükséges' },
      sponsor: { label: 'Szponzor / Támogató', desc: 'Üzletek és partnerek · Admin jóváhagyás' },
      youtuber: { label: 'YouTuber', desc: 'Horgász YouTube csatorna · Admin jóváhagyás' },
    },
    orgNameLabel: 'Egyesület / Szövetség / Tó / Cég neve',
    channelNameLabel: 'YouTube csatorna neve',
    phoneLabel: 'Telefonszám (Viber / WhatsApp)',
    phoneHint: 'Bizalmas — kizárólag neked és az Adminnak látható. Soha nem jelenik meg nyilvánosan.',
    ytUrlLabel: 'YouTube csatorna linkje (csak youtube.com vagy youtu.be)',
    ytUrlError: 'Kizárólag hivatalos youtube.com vagy youtu.be linkek engedélyezettek.',
    ytRulesLabel:
      'Igazolom, hogy a csatorna az enyém, a tartalom kizárólag horgász témájú, és elfogadom, hogy szabálysértés esetén az Admin vagy Ügynök megszüntetheti a státuszt.',
    ytDescLabel: 'Egysoros csatornaleírás (opcionális)',
    pendingApprovalNotice: 'Ez a fióktípus rövid Admin jóváhagyást igényel.',
  },
};

function getAuthCopy(lang: string): AuthCopyItem {
  return AUTH_COPY[lang as keyof typeof AUTH_COPY] || AUTH_COPY.en;
}

const ROLE_ORDER: UserAccountRole[] = [
  'angler',
  'association',
  'federation',
  'commercial',
  'sponsor',
  'youtuber',
];

const ROLE_ICONS: Record<UserAccountRole, React.ReactNode> = {
  angler: <Fish className="h-4 w-4 shrink-0" aria-hidden="true" />,
  association: <Building2 className="h-4 w-4 shrink-0" aria-hidden="true" />,
  federation: <Globe2 className="h-4 w-4 shrink-0" aria-hidden="true" />,
  commercial: <Trophy className="h-4 w-4 shrink-0" aria-hidden="true" />,
  sponsor: <Store className="h-4 w-4 shrink-0" aria-hidden="true" />,
  youtuber: <Youtube className="h-4 w-4 shrink-0" aria-hidden="true" />,
};

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  currentUserEmail,
  currentUserEmailVerified = true,
  defaultCountryCode = 'RS',
  pendingProfileSetup = null,
  onGoogleLogin,
  onCompletePendingProfileSetup,
  onCancelPendingProfileSetup,
  onEmailLogin,
  onEmailRegister,
  onPasswordReset,
  onResendVerificationEmail,
  onCheckEmailVerified,
  appTierMode = 'demo',
  isFirstVisitPrompt = false,
}) => {
  const { lang, t } = useI18n();
  const pb = getPhaseBText(lang);
  const ui = getAuthCopy(lang);

  // Default to Step 1: Create Account ("1. Napravi nalog") so new users always pick their role first
  const [mode, setMode] = useState<'login' | 'register'>('register');
  const [accountRole, setAccountRole] = useState<UserAccountRole>('angler');
  const [displayName, setDisplayName] = useState('');
  const [organizationName, setOrganizationName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [youtubeChannelUrl, setYoutubeChannelUrl] = useState('');
  const [youtubeShortDesc, setYoutubeShortDesc] = useState('');
  const [youtubeRulesAccepted, setYoutubeRulesAccepted] = useState(false);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [verifyEmailTarget, setVerifyEmailTarget] = useState<string | null>(null);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);
  const prevIsOpenRef = useRef(false);

  // Only reset modal UI when transitioning from closed -> open (never wipe success banner on signOut!)
  useEffect(() => {
    const justOpened = isOpen && !prevIsOpenRef.current;
    prevIsOpenRef.current = isOpen;
    if (!justOpened) return;

    setErrorMsg(null);
    setInfoMsg(null);
    setMode('register');

    if (currentUserEmail && !currentUserEmailVerified && !pendingProfileSetup) {
      setVerifyEmailTarget(currentUserEmail);
    } else {
      setVerifyEmailTarget(null);
    }
  }, [isOpen, currentUserEmail, currentUserEmailVerified, pendingProfileSetup]);

  // Prefill name/email when a brand-new Google/Auth account needs role setup
  useEffect(() => {
    if (pendingProfileSetup) {
      if (pendingProfileSetup.displayName && !displayName.trim()) {
        setDisplayName(pendingProfileSetup.displayName);
      }
      if (pendingProfileSetup.email) {
        setEmail(pendingProfileSetup.email);
      }
      setVerifyEmailTarget(null);
    }
  }, [pendingProfileSetup]);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = window.setInterval(() => {
      setResendCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [resendCooldown]);

  if (!isOpen) return null;

  const isPartnerRole = accountRole !== 'angler';

  const handleCloseModal = async () => {
    if (pendingProfileSetup && onCancelPendingProfileSetup) {
      try {
        await onCancelPendingProfileSetup();
      } catch {
        // ignore
      }
    }
    onClose();
  };

  const mapAuthError = (err: unknown): string => {
    const code = (err as { code?: string })?.code || '';
    const msg = err instanceof Error ? err.message : String(err);
    if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') return '';
    if (code === 'auth/popup-blocked') {
      return lang === 'sr'
        ? 'Pregledač je blokirao iskačući prozor za Google prijavu. Dozvoli pop-up prozore za ovaj sajt ili se prijavi emailom i lozinkom.'
        : 'Browser blocked the Google sign-in popup. Allow popups for this site or sign in with email and password.';
    }
    if (code === 'auth/unauthorized-domain') {
      return lang === 'sr'
        ? 'Ovaj domen još nije dodat u Firebase Authentication -> Settings -> Authorized domains. Dodaj domen ili koristi prijavu sa glavnog linka.'
        : 'This domain is not authorized in Firebase Authentication -> Settings -> Authorized domains.';
    }
    if (code === 'auth/network-request-failed') {
      return lang === 'sr'
        ? 'Greška sa internet vezom prilikom prijave. Proveri mrežu i pokušaj ponovo.'
        : 'Network error during sign-in. Please check your connection and try again.';
    }
    if (code === 'auth/too-many-requests') {
      return lang === 'sr'
        ? 'Previše neuspešnih pokušaja. Sačekaj par minuta pa pokušaj ponovo ili resetuj lozinku.'
        : 'Too many attempts. Please wait a few minutes and try again or reset your password.';
    }
    if (code === 'auth/invalid-email') {
      return lang === 'sr'
        ? 'Unesi ispravnu email adresu (npr. ime@gmail.com).'
        : 'Please enter a valid email address.';
    }
    if (code === 'auth/wrong-password' || code === 'auth/invalid-credential' || code === 'auth/user-not-found') {
      return lang === 'sr'
        ? 'Nalog nije pronađen ili je lozinka pogrešna. Ako još nemaš nalog, prvo izaberi „1. Napravi nalog“.'
        : 'Account not found or wrong password. If you are new, please create an account first.';
    }
    if (code === 'auth/email-already-in-use') {
      return lang === 'sr'
        ? 'Nalog sa ovom email adresom već postoji. Izaberi „2. Prijava emailom“.'
        : 'Email is already registered. Please sign in with email.';
    }
    if (code === 'auth/weak-password') {
      return ui.passwordLabel;
    }
    return msg;
  };

  const validatePartnerFields = async (): Promise<boolean> => {
    if (!isPartnerRole) return true;
    if (organizationName.trim().length < 2) {
      setErrorMsg(
        accountRole === 'youtuber'
          ? lang === 'sr'
            ? 'Unesite naziv vašeg YouTube kanala.'
            : 'Please enter your YouTube channel name.'
          : lang === 'sr'
            ? 'Unesite naziv udruženja, jezera ili firme.'
            : 'Please enter your organization / business name.'
      );
      return false;
    }
    if (contactPhone.replace(/\D/g, '').length < 6) {
      setErrorMsg(
        lang === 'sr'
          ? 'Unesite ispravan kontakt telefon (Viber / WhatsApp) za potvrdu naloga.'
          : 'Please enter a valid contact phone (Viber / WhatsApp) for verification.'
      );
      return false;
    }
    if (accountRole === 'youtuber') {
      if (!isValidYoutubeChannelUrl(youtubeChannelUrl)) {
        setErrorMsg(ui.ytUrlError);
        return false;
      }
      if (!youtubeRulesAccepted) {
        setErrorMsg(
          lang === 'sr'
            ? 'Morate štiklirati potvrdu pravila za YouTuber kanal.'
            : 'You must accept the YouTuber rules checkbox.'
        );
        return false;
      }
      try {
        const checkResp = await fetch('/api/youtubers/validate-url', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ url: normalizeYoutubeChannelUrl(youtubeChannelUrl) }),
        });
        if (!checkResp.ok) {
          setErrorMsg(ui.ytUrlError);
          return false;
        }
      } catch {
        // Frontend validation already passed
      }
    }
    return true;
  };

  const handleGoogleSignIn = async () => {
    setErrorMsg(null);
    setInfoMsg(null);
    setBusy(true);
    try {
      const outcome = await onGoogleLogin();
      if (outcome === 'signed_in') {
        onClose();
      } else if (outcome === 'not_registered') {
        setMode('register');
        setErrorMsg(
          lang === 'sr'
            ? 'Nalog sa ovom Google adresom ne postoji (ili je obrisan). Prvo kreirajte nalog ovde u koraku „1. Napravi nalog“, izaberite tip naloga, pa se zatim prijavite.'
            : 'No account exists for this Google email (or it was deleted). Please create an account in Step 1 first.'
        );
      } else {
        setInfoMsg(
          lang === 'sr'
            ? 'Novi nalog! Izaberite tip naloga (Ribolovac, Udruženje, Savez, Jezero, Sponzor ili YouTuber) i kliknite „Kreiraj nalog“.'
            : 'New account! Please select your account type below and click Create Account.'
        );
      }
    } catch (err) {
      const mapped = mapAuthError(err);
      if (mapped) setErrorMsg(mapped);
    } finally {
      setBusy(false);
    }
  };

  const handleCompletePendingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pendingProfileSetup || !onCompletePendingProfileSetup) return;
    setErrorMsg(null);
    setInfoMsg(null);

    const ok = await validatePartnerFields();
    if (!ok) return;

    setBusy(true);
    try {
      const roleMeta: RegistrationRolePayload = {
        accountRole,
        organizationName: isPartnerRole ? organizationName.trim() : undefined,
        contactPhone: isPartnerRole ? contactPhone.trim() : undefined,
        youtubeChannelUrl: accountRole === 'youtuber' ? youtubeChannelUrl.trim() : undefined,
        youtubeShortDesc: accountRole === 'youtuber' ? youtubeShortDesc.trim() : undefined,
        youtubeRulesAccepted: accountRole === 'youtuber' ? youtubeRulesAccepted : undefined,
        countryCode: defaultCountryCode,
      };
      const savedEmail = pendingProfileSetup.email;
      await onCompletePendingProfileSetup(
        displayName.trim() || pendingProfileSetup.displayName || t.appName,
        roleMeta
      );
      setEmail(savedEmail);
      setPassword('');
      setMode('login');
      setInfoMsg(
        lang === 'sr'
          ? accountRole === 'angler'
            ? 'Uspešno ste kreirali nalog! Prijavite se emailom ili Google nalogom.'
            : 'Uspešno ste kreirali nalog! Prijava je poslata Adminu — prijavite se emailom ili Google nalogom.'
          : accountRole === 'angler'
            ? 'Account created successfully! Please sign in with your email or Google account.'
            : 'Account created and sent for Admin approval! Please sign in with your email or Google account.'
      );
    } catch (err) {
      const mapped = mapAuthError(err);
      if (mapped) setErrorMsg(mapped);
    } finally {
      setBusy(false);
    }
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);
    if (!email.trim()) return;

    if (mode === 'register') {
      const ok = await validatePartnerFields();
      if (!ok) return;
    }

    setBusy(true);
    try {
      if (mode === 'login') {
        const outcome = await onEmailLogin(email.trim(), password);
        if (outcome === 'signed_in') {
          onClose();
        } else {
          setInfoMsg(
            lang === 'sr'
              ? 'Izaberite tip naloga i kliknite „Kreiraj nalog“ da završite podešavanje profila.'
              : 'Please select your account type and click Create Account to finish setup.'
          );
        }
      } else {
        const roleMeta: RegistrationRolePayload = {
          accountRole,
          organizationName: isPartnerRole ? organizationName.trim() : undefined,
          contactPhone: isPartnerRole ? contactPhone.trim() : undefined,
          youtubeChannelUrl: accountRole === 'youtuber' ? youtubeChannelUrl.trim() : undefined,
          youtubeShortDesc: accountRole === 'youtuber' ? youtubeShortDesc.trim() : undefined,
          youtubeRulesAccepted: accountRole === 'youtuber' ? youtubeRulesAccepted : undefined,
          countryCode: defaultCountryCode,
        };
        const registeredEmail = email.trim();
        await onEmailRegister(displayName.trim() || t.appName, registeredEmail, password, roleMeta);
        // Switch cleanly to Sign-In tab with clear confirmation message
        setEmail(registeredEmail);
        setPassword('');
        setMode('login');
        setVerifyEmailTarget(null);
        setInfoMsg(
          lang === 'sr'
            ? accountRole === 'angler'
              ? 'Uspešno ste kreirali nalog! Poslali smo link za potvrdu na vaš email (proverite i Spam), potvrdite ga i prijavite se.'
              : 'Uspešno ste kreirali nalog! Potvrdite email link iz inboxa (proverite i Spam) i prijavite se (prijava je prosleđena Adminu na odobrenje).'
            : accountRole === 'angler'
              ? 'Account created! Please confirm the verification link sent to your email (check Spam too) and sign in.'
              : 'Account created! Confirm the verification email and sign in (sent for Admin approval).'
        );
      }
    } catch (err) {
      const mapped = mapAuthError(err);
      if (mapped) setErrorMsg(mapped);
    } finally {
      setBusy(false);
    }
  };

  const handleCheckVerified = async () => {
    if (!onCheckEmailVerified) {
      onClose();
      return;
    }
    setBusy(true);
    setErrorMsg(null);
    try {
      const ok = await onCheckEmailVerified();
      if (!ok) {
        setErrorMsg(
          lang === 'sr'
            ? 'Email još uvek nije potvrđen. Otvorite mejl (proverite i Spam), kliknite na link, pa pokušajte ponovo.'
            : 'Email not verified yet. Open your inbox (check Spam too), click the link, then try again.'
        );
        return;
      }
      setVerifyEmailTarget(null);
      onClose();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Greška pri proveri potvrde naloga.');
    } finally {
      setBusy(false);
    }
  };

  const handleResendVerification = async () => {
    if (!onResendVerificationEmail || resendCooldown > 0) return;
    setBusy(true);
    setErrorMsg(null);
    try {
      await onResendVerificationEmail();
      setResendCooldown(60);
      setInfoMsg(
        lang === 'sr'
          ? 'Link za potvrdu naloga je ponovo poslat na vaš mejl.'
          : 'Verification email resent.'
      );
    } catch (err) {
      setErrorMsg(mapAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleResetPassword = async () => {
    setErrorMsg(null);
    setInfoMsg(null);
    if (!email.trim()) {
      setErrorMsg(ui.emailLabel);
      return;
    }
    setBusy(true);
    try {
      await onPasswordReset(email.trim());
      setInfoMsg(ui.resetSent);
    } catch (err) {
      setErrorMsg(mapAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const webmail = verifyEmailTarget ? getWebmailTarget(verifyEmailTarget) : null;

  const renderRoleSelectorAndPartnerFields = () => (
    <>
      {/* 30-day automatic trial info */}
      <div className="flex items-start gap-2 rounded-xl border border-[#134E3A]/20 bg-[#ECFDF5] px-3 py-2 text-[11px] font-medium text-[#065F46]">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#134E3A]" aria-hidden="true" />
        <span>{ui.trialBanner}</span>
      </div>

      {/* Role selector */}
      <div className="space-y-1.5">
        <span className="block text-xs font-semibold text-[#47554E]">{ui.roleTitle}</span>
        <div className="grid grid-cols-1 gap-1.5">
          {ROLE_ORDER.map((rKey) => {
            const selected = accountRole === rKey;
            const roleInfo = ui.roles[rKey];
            return (
              <button
                key={rKey}
                type="button"
                onClick={() => {
                  setAccountRole(rKey);
                  setErrorMsg(null);
                }}
                className={`flex items-center gap-2.5 rounded-xl border px-3 py-2 text-left transition-colors ${
                  selected
                    ? 'border-[#134E3A] bg-[#ECFDF5] text-[#141E19]'
                    : 'border-[#DDE3DA] bg-[#F7F8F5] text-[#47554E] hover:bg-[#EEF2EC]'
                }`}
              >
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                    selected
                      ? 'bg-[#134E3A] text-white'
                      : 'bg-white text-[#5C6B63] border border-[#DDE3DA]'
                  }`}
                >
                  {ROLE_ICONS[rKey]}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-bold leading-tight">{roleInfo.label}</div>
                  <div className="text-[11px] text-[#5C6B63] leading-snug">{roleInfo.desc}</div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <label htmlFor="auth-name" className="block text-xs font-semibold text-[#47554E]">
          {ui.nameLabel}
        </label>
        <input
          id="auth-name"
          type="text"
          required
          maxLength={80}
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
          placeholder={ui.namePlaceholder}
          className="mt-1 min-h-[44px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3.5 text-sm text-[#141E19]"
        />
      </div>

      {/* Extra verification fields for Partner & YouTuber roles */}
      {isPartnerRole && (
        <div className="space-y-2.5 rounded-2xl border border-[#DDE3DA] bg-[#F7F8F5] p-3">
          <p className="text-[11px] font-medium text-[#47554E]">{ui.pendingApprovalNotice}</p>

          <div>
            <label htmlFor="auth-org-name" className="block text-xs font-semibold text-[#47554E]">
              {accountRole === 'youtuber' ? ui.channelNameLabel : ui.orgNameLabel} *
            </label>
            <input
              id="auth-org-name"
              type="text"
              required
              maxLength={100}
              value={organizationName}
              onChange={(e) => setOrganizationName(e.target.value)}
              placeholder={
                accountRole === 'youtuber' ? 'npr. Dunav Ribolov TV' : 'npr. USR Dunavac'
              }
              className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-sm text-[#141E19]"
            />
          </div>

          {accountRole === 'youtuber' && (
            <>
              <div>
                <label htmlFor="auth-yt-url" className="block text-xs font-semibold text-[#47554E]">
                  {ui.ytUrlLabel} *
                </label>
                <input
                  id="auth-yt-url"
                  type="url"
                  required
                  maxLength={300}
                  value={youtubeChannelUrl}
                  onChange={(e) => setYoutubeChannelUrl(e.target.value)}
                  placeholder="https://www.youtube.com/@mojkanal"
                  className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-sm text-[#141E19]"
                />
              </div>
              <div>
                <label htmlFor="auth-yt-desc" className="block text-xs font-semibold text-[#47554E]">
                  {ui.ytDescLabel}
                </label>
                <input
                  id="auth-yt-desc"
                  type="text"
                  maxLength={120}
                  value={youtubeShortDesc}
                  onChange={(e) => setYoutubeShortDesc(e.target.value)}
                  placeholder="npr. Varaličarenje i feeder ribolov na Dunavu"
                  className="mt-1 min-h-[40px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-xs text-[#141E19]"
                />
              </div>
            </>
          )}

          <div>
            <label
              htmlFor="auth-phone"
              className="flex items-center gap-1.5 text-xs font-semibold text-[#47554E]"
            >
              <Phone className="h-3.5 w-3.5 text-[#134E3A]" aria-hidden="true" />
              {ui.phoneLabel} *
            </label>
            <input
              id="auth-phone"
              type="tel"
              required
              maxLength={35}
              value={contactPhone}
              onChange={(e) => setContactPhone(e.target.value)}
              placeholder="+381 64 123 4567"
              className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-sm text-[#141E19]"
            />
            <p className="mt-1 text-[10px] leading-snug text-[#5C6B63]">{ui.phoneHint}</p>
          </div>

          {accountRole === 'youtuber' && (
            <label className="flex items-start gap-2 rounded-xl border border-[#DDE3DA] bg-white p-2.5 text-[11px] leading-snug text-[#141E19] cursor-pointer">
              <input
                type="checkbox"
                required
                checked={youtubeRulesAccepted}
                onChange={(e) => setYoutubeRulesAccepted(e.target.checked)}
                className="mt-0.5 h-4 w-4 shrink-0 accent-[#134E3A]"
              />
              <span>{ui.ytRulesLabel}</span>
            </label>
          )}
        </div>
      )}
    </>
  );

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 backdrop-blur-sm sm:items-center sm:p-4">
      <div className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-3xl sm:p-6 space-y-4">
        <div className="flex items-start justify-between gap-3 border-b border-[#EEF2EC] pb-3">
          <div>
            <h2 className="font-display text-lg font-bold text-[#141E19]">
              {pendingProfileSetup
                ? lang === 'sr'
                  ? 'Završi pravljenje naloga'
                  : 'Complete Account Setup'
                : verifyEmailTarget
                  ? lang === 'sr'
                    ? 'Potvrdi nalog'
                    : 'Verify your account'
                  : ui.title}
            </h2>
            <p className="text-xs text-[#5C6B63]">
              {pendingProfileSetup
                ? lang === 'sr'
                  ? 'Izaberite tip naloga pre ulaska na EuroFishHub.'
                  : 'Choose your account type before entering EuroFishHub.'
                : verifyEmailTarget
                  ? lang === 'sr'
                    ? 'Otvorite svoj mejl i kliknite na link za potvrdu.'
                    : 'Open your inbox and click the confirmation link.'
                  : ui.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={handleCloseModal}
            aria-label="Zatvori"
            className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl text-[#47554E] hover:bg-[#F7F8F5]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {pendingProfileSetup ? (
          <form onSubmit={handleCompletePendingSubmit} className="space-y-3">
            <div className="rounded-xl border border-[#134E3A]/25 bg-[#F7F8F5] px-3 py-2 text-xs text-[#141E19]">
              <span className="font-semibold text-[#5C6B63]">
                {lang === 'sr' ? 'Email naloga:' : 'Account email:'}{' '}
              </span>
              <span className="font-mono font-bold text-[#134E3A]">
                {pendingProfileSetup.email}
              </span>
            </div>

            {errorMsg && (
              <div className="rounded-xl bg-[#FEE2E2] px-3.5 py-2.5 text-xs font-medium text-[#991B1B]">
                {errorMsg}
              </div>
            )}
            {infoMsg && (
              <div className="flex items-start gap-2 rounded-xl bg-[#ECFDF5] px-3.5 py-2.5 text-xs font-medium text-[#065F46]">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{infoMsg}</span>
              </div>
            )}

            {renderRoleSelectorAndPartnerFields()}

            <div className="flex flex-col gap-2 pt-1">
              <button
                type="submit"
                disabled={busy}
                className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-[#134E3A] px-4 text-sm font-semibold text-white hover:bg-[#0F3F2F] disabled:opacity-60"
              >
                <UserPlus className="h-4 w-4" aria-hidden="true" />
                {ui.registerBtn}
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={handleCloseModal}
                className="inline-flex min-h-[40px] w-full items-center justify-center rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-4 text-xs font-semibold text-[#47554E] hover:bg-[#EEF2EC]"
              >
                {lang === 'sr' ? 'Odustani' : 'Cancel'}
              </button>
            </div>
          </form>
        ) : verifyEmailTarget ? (
          <div className="space-y-4">
            <div className="rounded-2xl border border-[#134E3A]/25 bg-[#ECFDF5] p-4 space-y-2 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#134E3A] text-white">
                <Mail className="h-6 w-6" aria-hidden="true" />
              </div>
              <p className="text-sm font-bold text-[#141E19]">
                {lang === 'sr' ? 'Link za potvrdu je poslat na:' : 'Verification link sent to:'}
              </p>
              <p className="font-mono text-xs font-bold text-[#134E3A] break-all">
                {verifyEmailTarget}
              </p>
              <p className="text-xs text-[#47554E]">
                {lang === 'sr'
                  ? 'Otvorite mejl i kliknite na link. Ako ne vidite poruku, proverite folder Spam.'
                  : 'Open your email and click the link. Check Spam if you do not see it.'}
              </p>
            </div>

            {errorMsg && (
              <div className="rounded-xl bg-[#FEE2E2] px-3.5 py-2.5 text-xs font-medium text-[#991B1B]">
                {errorMsg}
              </div>
            )}
            {infoMsg && (
              <div className="flex items-start gap-2 rounded-xl bg-[#ECFDF5] px-3.5 py-2.5 text-xs font-medium text-[#065F46]">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{infoMsg}</span>
              </div>
            )}

            <div className="space-y-2.5">
              {webmail && (
                <a
                  href={webmail.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-[#0284C7] px-4 text-sm font-bold text-white hover:bg-[#0369A1]"
                >
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  {webmail.label}
                </a>
              )}

              <button
                type="button"
                disabled={busy}
                onClick={handleCheckVerified}
                className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-[#134E3A] px-4 text-sm font-bold text-white hover:bg-[#0F3F2F] disabled:opacity-60"
              >
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                {lang === 'sr' ? 'Potvrdio sam mejl — Nastavi' : 'I verified my email — Continue'}
              </button>

              {onResendVerificationEmail && (
                <button
                  type="button"
                  disabled={busy || resendCooldown > 0}
                  onClick={handleResendVerification}
                  className="inline-flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs font-semibold text-[#47554E] hover:bg-[#EEF2EC] disabled:opacity-50"
                >
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  {resendCooldown > 0
                    ? lang === 'sr'
                      ? `Pošalji link ponovo (${resendCooldown}s)`
                      : `Resend link (${resendCooldown}s)`
                    : lang === 'sr'
                      ? 'Pošalji link ponovo'
                      : 'Resend verification link'}
                </button>
              )}
            </div>
          </div>
        ) : (
          <>
            {/* Welcome banner for Demo vs Premium */}
            <div className="rounded-xl border border-[#134E3A]/25 bg-[#ECFDF5] px-3.5 py-2.5 text-xs font-semibold text-[#065F46]">
              {appTierMode === 'demo'
                ? lang === 'sr'
                  ? 'DEMO verzija — besplatna registracija, sve funkcije su otključane bez ograničenja!'
                  : 'DEMO version — free registration, all features unlocked with no limits!'
                : lang === 'sr'
                  ? 'Napravi nalog i dobijaš 30 dana besplatnog Premium pristupa svim funkcijama!'
                  : 'Create an account and get 30 days of free full Premium access!'}
            </div>

            {/* Step 1: Create Account first -> Step 2: Sign in with email */}
            <div className="grid grid-cols-2 gap-1 rounded-xl bg-[#EEF2EC] p-1">
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setErrorMsg(null);
                  setInfoMsg(null);
                }}
                className={`min-h-[40px] rounded-lg px-2 text-xs font-bold transition-colors ${
                  mode === 'register' ? 'bg-[#134E3A] text-white' : 'text-[#47554E]'
                }`}
              >
                {lang === 'sr' ? '1. Napravi nalog' : `1. ${pb.authCreateAccountTab}`}
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setErrorMsg(null);
                  setInfoMsg(null);
                }}
                className={`min-h-[40px] rounded-lg px-2 text-xs font-bold transition-colors ${
                  mode === 'login' ? 'bg-[#134E3A] text-white' : 'text-[#47554E]'
                }`}
              >
                {lang === 'sr' ? '2. Prijava emailom' : `2. ${pb.authEmailSignInTab}`}
              </button>
            </div>

            {mode === 'login' && (
              <p className="rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 py-2 text-[11px] text-[#47554E]">
                {lang === 'sr'
                  ? 'Prijava emailom ili Google nalogom je za već kreirane naloge i Admina. Novi korisnici prvo biraju „1. Napravi nalog“.'
                  : 'Sign-in is for existing accounts and Admin. New users should pick Create Account first.'}
              </p>
            )}

            {errorMsg && (
              <div className="rounded-xl bg-[#FEE2E2] px-3.5 py-2.5 text-xs font-medium text-[#991B1B] space-y-2">
                <p>{errorMsg}</p>
                {mode === 'login' && (
                  <button
                    type="button"
                    onClick={() => {
                      setMode('register');
                      setErrorMsg(null);
                    }}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#991B1B] px-2.5 py-1 text-[11px] font-bold text-white hover:bg-[#7F1D1D]"
                  >
                    <UserPlus className="h-3 w-3" aria-hidden="true" />
                    {lang === 'sr' ? 'Pređi na pravljenje naloga' : 'Switch to Create Account'}
                  </button>
                )}
              </div>
            )}

            {infoMsg && (
              <div className="flex items-start gap-2 rounded-xl border border-[#16A34A]/30 bg-[#ECFDF5] px-3.5 py-3 text-xs font-bold text-[#065F46]">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#16A34A]" aria-hidden="true" />
                <span>{infoMsg}</span>
              </div>
            )}

            <form onSubmit={handleFormSubmit} className="space-y-3">
              {mode === 'register' && renderRoleSelectorAndPartnerFields()}

              <div>
                <label htmlFor="auth-email" className="block text-xs font-semibold text-[#47554E]">
                  {ui.emailLabel}
                </label>
                <input
                  id="auth-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="ribolovac@primer.rs"
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3.5 text-sm text-[#141E19]"
                />
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label htmlFor="auth-pass" className="block text-xs font-semibold text-[#47554E]">
                    {ui.passwordLabel}
                  </label>
                  {mode === 'login' && (
                    <button
                      type="button"
                      onClick={handleResetPassword}
                      className="text-[11px] font-semibold text-[#134E3A] hover:underline"
                    >
                      {ui.forgotPassword}
                    </button>
                  )}
                </div>
                <input
                  id="auth-pass"
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3.5 text-sm text-[#141E19]"
                />
              </div>

              <button
                type="submit"
                disabled={busy}
                className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-[#134E3A] px-4 text-sm font-semibold text-white hover:bg-[#0F3F2F] disabled:opacity-60"
              >
                {mode === 'register' ? (
                  <UserPlus className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <KeyRound className="h-4 w-4" aria-hidden="true" />
                )}
                {mode === 'register' ? ui.registerBtn : ui.loginBtn}
              </button>
            </form>

            <div className="flex items-center gap-3 text-[11px] font-medium text-[#5C6B63]">
              <div className="h-px flex-1 bg-[#EEF2EC]" />
              <span>{ui.orDivider}</span>
              <div className="h-px flex-1 bg-[#EEF2EC]" />
            </div>

            {/* Google Sign-In (instant for Admin & existing registered accounts; new users go to role selection first) */}
            <button
              type="button"
              disabled={busy}
              onClick={handleGoogleSignIn}
              className="flex min-h-[46px] w-full items-center justify-center gap-2.5 rounded-xl border border-[#DDE3DA] bg-white px-4 text-sm font-semibold text-[#141E19] transition-colors hover:bg-[#F7F8F5] disabled:opacity-60"
            >
              <span className="inline-flex h-5 w-5 items-center justify-center rounded bg-[#EEF2EC] font-bold text-xs text-[#134E3A]">
                G
              </span>
              {pb.authGoogleBtn}
            </button>

            <button
              type="button"
              onClick={handleCloseModal}
              className="mt-1 inline-flex min-h-[42px] w-full items-center justify-center rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-4 text-xs font-bold text-[#47554E] transition-colors hover:bg-[#EEF2EC] hover:text-[#141E19]"
            >
              {isFirstVisitPrompt
                ? lang === 'sr'
                  ? 'Prvo pogledaj sajt (zatvori)'
                  : 'Browse site first (close)'
                : lang === 'sr'
                  ? 'Zatvori i nastavi pregled sajta'
                  : 'Close and continue browsing'}
            </button>
          </>
        )}
      </div>
    </div>
  );
};
