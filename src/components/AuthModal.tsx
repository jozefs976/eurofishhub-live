import React, { useState } from 'react';
import {
  CheckCircle2,
  KeyRound,
  Mail,
  Send,
  ShieldCheck,
  UserPlus,
  X,
} from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import { getPhaseBText } from '../i18n/phaseBTranslations';
import { LanguageCode } from '../types/fishing';

export const MAGIC_LINK_EMAIL_STORAGE_KEY = 'rib_duh_magic_email_v1';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onGoogleLogin: () => Promise<void>;
  onFacebookLogin: () => Promise<void>;
  onEmailLogin: (email: string, password: string) => Promise<void>;
  onEmailRegister: (displayName: string, email: string, password: string) => Promise<void>;
  onPasswordReset: (email: string) => Promise<void>;
  onSendMagicLink: (email: string) => Promise<void>;
}

const AUTH_COPY: Record<
  LanguageCode,
  {
    title: string;
    subtitle: string;
    googleBtn: string;
    facebookBtn: string;
    orDivider: string;
    tabLogin: string;
    tabRegister: string;
    tabMagic: string;
    nameLabel: string;
    namePlaceholder: string;
    emailLabel: string;
    passwordLabel: string;
    loginBtn: string;
    registerBtn: string;
    forgotPassword: string;
    magicHint: string;
    magicBtn: string;
    guestContinue: string;
    magicSent: string;
    resetSent: string;
    adminNote: string;
  }
> = {
  sr: {
    title: 'Prijava u EvroFishHub',
    subtitle: 'Sinhronizuj dnevnik, dozvole, udruženja i terene na svim uređajima.',
    googleBtn: 'Nastavi preko Google (Gmail)',
    facebookBtn: 'Nastavi preko Facebook naloga',
    orDivider: 'ili samostalna prijava / link',
    tabLogin: 'Prijava',
    tabRegister: 'Registracija',
    tabMagic: 'Link bez lozinke',
    nameLabel: 'Ime / Nadimak ribolovca',
    namePlaceholder: 'npr. Petar Marković',
    emailLabel: 'Email adresa',
    passwordLabel: 'Lozinka (min. 6 znakova)',
    loginBtn: 'Prijavi se',
    registerBtn: 'Kreiraj nalog',
    forgotPassword: 'Zaboravljena lozinka?',
    magicHint: 'Unesi email i poslaćemo jednokratni link za brzu prijavu bez pamćenja lozinke.',
    magicBtn: 'Pošalji link na email',
    guestContinue: 'Nastavi kao gost (Demo lokalno)',
    magicSent: 'Link za prijavu je poslat! Proveri svoj email sandučić.',
    resetSent: 'Link za resetovanje lozinke je poslat na email.',
    adminNote: 'Administrator aplikacije (jozefs76@gmail.com) koristi verifikovanu Gmail prijavu.',
  },
  en: {
    title: 'Sign in to EvroFishHub',
    subtitle: 'Sync your catch diary, licenses, club posts, and spots across devices.',
    googleBtn: 'Continue with Google (Gmail)',
    facebookBtn: 'Continue with Facebook',
    orDivider: 'or email sign in / magic link',
    tabLogin: 'Sign in',
    tabRegister: 'Register',
    tabMagic: 'Magic Link',
    nameLabel: 'Angler Name / Nickname',
    namePlaceholder: 'e.g. Mark Miller',
    emailLabel: 'Email address',
    passwordLabel: 'Password (min 6 chars)',
    loginBtn: 'Sign in',
    registerBtn: 'Create account',
    forgotPassword: 'Forgot password?',
    magicHint: 'Enter your email to receive a one-tap passwordless sign-in link.',
    magicBtn: 'Send sign-in link',
    guestContinue: 'Continue as guest (Local Demo)',
    magicSent: 'Sign-in link sent! Check your email inbox.',
    resetSent: 'Password reset link sent to your email.',
    adminNote: 'App administrator (jozefs76@gmail.com) uses verified Gmail sign-in.',
  },
  de: {
    title: 'Bei EvroFishHub anmelden',
    subtitle: 'Synchronisiere Fangbuch, Scheine, Verein und Spots geräteübergreifend.',
    googleBtn: 'Mit Google (Gmail) fortfahren',
    facebookBtn: 'Mit Facebook fortfahren',
    orDivider: 'oder E-Mail / Magic-Link',
    tabLogin: 'Anmelden',
    tabRegister: 'Registrieren',
    tabMagic: 'Ohne Passwort',
    nameLabel: 'Name / Angler-Spitzname',
    namePlaceholder: 'z. B. Lukas Weber',
    emailLabel: 'E-Mail-Adresse',
    passwordLabel: 'Passwort (mind. 6 Zeichen)',
    loginBtn: 'Anmelden',
    registerBtn: 'Konto erstellen',
    forgotPassword: 'Passwort vergessen?',
    magicHint: 'E-Mail eingeben und Einmal-Anmeldelink ohne Passwort erhalten.',
    magicBtn: 'Anmeldelink senden',
    guestContinue: 'Als Gast fortfahren (Demo)',
    magicSent: 'Anmeldelink gesendet! Bitte Postfach prüfen.',
    resetSent: 'Link zum Zurücksetzen gesendet.',
    adminNote: 'App-Admin (jozefs76@gmail.com) nutzt verifiziertes Gmail-Login.',
  },
  sk: {
    title: 'Prihlásenie do EvroFishHub',
    subtitle: 'Synchronizujte denník úlovkov, povolenia a revíry medzi zariadeniami.',
    googleBtn: 'Pokračovať cez Google (Gmail)',
    facebookBtn: 'Pokračovať cez Facebook',
    orDivider: 'alebo e-mailom / odkazom',
    tabLogin: 'Prihlásiť',
    tabRegister: 'Registrácia',
    tabMagic: 'Odkaz bez hesla',
    nameLabel: 'Meno / Prezývka rybára',
    namePlaceholder: 'napr. Jozef Kováč',
    emailLabel: 'E-mailová adresa',
    passwordLabel: 'Heslo (min. 6 znakov)',
    loginBtn: 'Prihlásiť sa',
    registerBtn: 'Vytvoriť účet',
    forgotPassword: 'Zabudnuté heslo?',
    magicHint: 'Zadajte e-mail a pošleme vám jednorazový odkaz na prihlásenie.',
    magicBtn: 'Poslať odkaz na e-mail',
    guestContinue: 'Pokračovať ako hosť (Demo)',
    magicSent: 'Prihlasovací odkaz bol odoslaný na e-mail.',
    resetSent: 'Odkaz na obnovenie hesla bol odoslaný.',
    adminNote: 'Správca aplikácie (jozefs76@gmail.com) používa overený Gmail.',
  },
  hu: {
    title: 'Belépés a EvroFishHub fiókba',
    subtitle: 'Szinkronizáld a fogási naplót, engedélyt és horgászhelyeket minden eszközön.',
    googleBtn: 'Folytatás Google-lal (Gmail)',
    facebookBtn: 'Folytatás Facebookkal',
    orDivider: 'vagy e-mail / gyors link',
    tabLogin: 'Belépés',
    tabRegister: 'Regisztráció',
    tabMagic: 'Jelszó nélküli link',
    nameLabel: 'Horgász neve / beceneve',
    namePlaceholder: 'pl. Kovács János',
    emailLabel: 'E-mail cím',
    passwordLabel: 'Jelszó (min. 6 karakter)',
    loginBtn: 'Bejelentkezés',
    registerBtn: 'Fiók létrehozása',
    forgotPassword: 'Elfelejtett jelszó?',
    magicHint: 'Add meg az e-mail címedet és egyszer használatos belépő linket küldünk.',
    magicBtn: 'Belépő link küldése',
    guestContinue: 'Folytatás vendégként (Demo)',
    magicSent: 'Belépő link elküldve! Ellenőrizd a postaládádat.',
    resetSent: 'Jelszó-visszaállító link elküldve.',
    adminNote: 'Az alkalmazás adminisztrátora (jozefs76@gmail.com) hitelesített Gmaillel lép be.',
  },
  fr: {
    title: 'Connexion à EvroFishHub',
    subtitle: 'Synchronisez carnet, permis, associations et postes sur tous vos appareils.',
    googleBtn: 'Continuer avec Google (Gmail)',
    facebookBtn: 'Continuer avec Facebook',
    orDivider: 'ou e-mail / lien magique',
    tabLogin: 'Connexion',
    tabRegister: 'Inscription',
    tabMagic: 'Lien sans mot de passe',
    nameLabel: 'Nom / Pseudo du pêcheur',
    namePlaceholder: 'ex : Jean Dupont',
    emailLabel: 'Adresse e-mail',
    passwordLabel: 'Mot de passe (min. 6 caractères)',
    loginBtn: 'Se connecter',
    registerBtn: 'Créer un compte',
    forgotPassword: 'Mot de passe oublié ?',
    magicHint: 'Entrez votre e-mail pour recevoir un lien de connexion instantané à usage unique.',
    magicBtn: 'Envoyer le lien par e-mail',
    guestContinue: 'Continuer en invité (Démo locale)',
    magicSent: 'Lien envoyé ! Vérifiez votre boîte e-mail.',
    resetSent: 'Lien de réinitialisation envoyé par e-mail.',
    adminNote: 'L’administrateur principal (jozefs76@gmail.com) utilise Gmail vérifié.',
  },
  es: {
    title: 'Iniciar sesión en EvroFishHub',
    subtitle: 'Sincroniza diario, licencias, clubes y puestos en todos tus dispositivos.',
    googleBtn: 'Continuar con Google (Gmail)',
    facebookBtn: 'Continuar con Facebook',
    orDivider: 'o correo / enlace mágico',
    tabLogin: 'Entrar',
    tabRegister: 'Registro',
    tabMagic: 'Sin contraseña',
    nameLabel: 'Nombre / Apodo de pescador',
    namePlaceholder: 'ej. Carlos García',
    emailLabel: 'Correo electrónico',
    passwordLabel: 'Contraseña (mín. 6 caracteres)',
    loginBtn: 'Iniciar sesión',
    registerBtn: 'Crear cuenta',
    forgotPassword: '¿Olvidaste la contraseña?',
    magicHint: 'Introduce tu correo y te enviaremos un enlace de acceso rápido de un solo uso.',
    magicBtn: 'Enviar enlace al correo',
    guestContinue: 'Continuar como invitado (Demo local)',
    magicSent: '¡Enlace enviado! Revisa tu bandeja de entrada.',
    resetSent: 'Enlace de restablecimiento enviado al correo.',
    adminNote: 'El administrador principal (jozefs76@gmail.com) accede con Gmail verificado.',
  },
  it: {
    title: 'Accedi a EvroFishHub',
    subtitle: 'Sincronizza diario, licenze, associazioni e spot su tutti i dispositivi.',
    googleBtn: 'Continua con Google (Gmail)',
    facebookBtn: 'Continua con Facebook',
    orDivider: 'o email / link magico',
    tabLogin: 'Accedi',
    tabRegister: 'Registrati',
    tabMagic: 'Senza password',
    nameLabel: 'Nome / Nickname pescatore',
    namePlaceholder: 'es. Marco Rossi',
    emailLabel: 'Indirizzo email',
    passwordLabel: 'Password (min. 6 caratteri)',
    loginBtn: 'Accedi',
    registerBtn: 'Crea account',
    forgotPassword: 'Password dimenticata?',
    magicHint: 'Inserisci l’email per ricevere un link di accesso rapido monouso.',
    magicBtn: 'Invia link via email',
    guestContinue: 'Continua come ospite (Demo locale)',
    magicSent: 'Link inviato! Controlla la tua casella email.',
    resetSent: 'Link di reimpostazione inviato via email.',
    adminNote: 'L’amministratore principale (jozefs76@gmail.com) usa Gmail verificato.',
  },
  other: {
    title: 'Sign in to EvroFishHub',
    subtitle: 'Sync your catch diary, licenses, club posts, and spots across devices.',
    googleBtn: 'Continue with Google (Gmail)',
    facebookBtn: 'Continue with Facebook',
    orDivider: 'or email sign in / magic link',
    tabLogin: 'Sign in',
    tabRegister: 'Register',
    tabMagic: 'Magic Link',
    nameLabel: 'Angler Name / Nickname',
    namePlaceholder: 'e.g. Mark Miller',
    emailLabel: 'Email address',
    passwordLabel: 'Password (min 6 chars)',
    loginBtn: 'Sign in',
    registerBtn: 'Create account',
    forgotPassword: 'Forgot password?',
    magicHint: 'Enter your email to receive a one-tap passwordless sign-in link.',
    magicBtn: 'Send sign-in link',
    guestContinue: 'Continue as guest (Local Demo)',
    magicSent: 'Sign-in link sent! Check your email inbox.',
    resetSent: 'Password reset link sent to your email.',
    adminNote: 'App administrator (jozefs76@gmail.com) uses verified Gmail sign-in.',
  },
};

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  onGoogleLogin,
  onFacebookLogin,
  onEmailLogin,
  onEmailRegister,
  onPasswordReset,
  onSendMagicLink,
}) => {
  const { lang, t } = useI18n();
  const pb = getPhaseBText(lang);
  const ui = AUTH_COPY[lang] || AUTH_COPY.en;

  const [mode, setMode] = useState<'login' | 'register' | 'magic'>('login');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const AUTH_ERR_COPY: Record<
    LanguageCode,
    { notAllowed: string; wrongCreds: string; emailInUse: string }
  > = {
    sr: {
      notAllowed: 'Ovaj metod prijave potrebno je uključiti u Firebase Authentication konzoli.',
      wrongCreds: 'Pogrešan email ili lozinka.',
      emailInUse: 'Nalog sa ovom email adresom već postoji.',
    },
    en: {
      notAllowed: 'This sign-in provider needs to be enabled in Firebase Authentication Console.',
      wrongCreds: 'Invalid email or password.',
      emailInUse: 'Email is already registered.',
    },
    de: {
      notAllowed: 'Dieser Anmeldeanbieter muss in der Firebase-Konsole aktiviert werden.',
      wrongCreds: 'Ungültige E-Mail oder Passwort.',
      emailInUse: 'Diese E-Mail ist bereits registriert.',
    },
    sk: {
      notAllowed: 'Tento spôsob prihlásenia je potrebné povoliť vo Firebase konzole.',
      wrongCreds: 'Nesprávny e-mail alebo heslo.',
      emailInUse: 'Účet s týmto e-mailom už existuje.',
    },
    hu: {
      notAllowed: 'Ezt a bejelentkezési módot engedélyezni kell a Firebase konzolban.',
      wrongCreds: 'Hibás e-mail cím vagy jelszó.',
      emailInUse: 'Ez az e-mail cím már regisztrálva van.',
    },
    fr: {
      notAllowed: 'Ce fournisseur de connexion doit être activé dans la console Firebase.',
      wrongCreds: 'E-mail ou mot de passe incorrect.',
      emailInUse: 'Cet e-mail est déjà utilisé.',
    },
    es: {
      notAllowed: 'Este proveedor debe habilitarse en la consola de Firebase.',
      wrongCreds: 'Correo o contraseña incorrectos.',
      emailInUse: 'Este correo ya está registrado.',
    },
    it: {
      notAllowed: 'Questo metodo di accesso va abilitato nella console Firebase.',
      wrongCreds: 'Email o password non validi.',
      emailInUse: 'Indirizzo email già registrato.',
    },
    other: {
      notAllowed: 'This sign-in provider needs to be enabled in Firebase Authentication Console.',
      wrongCreds: 'Invalid email or password.',
      emailInUse: 'Email is already registered.',
    },
  };

  const mapAuthError = (err: unknown, provider?: 'facebook' | 'google'): string => {
    const code = (err as { code?: string })?.code || '';
    const msg = err instanceof Error ? err.message : String(err);
    const errs = AUTH_ERR_COPY[lang] || AUTH_ERR_COPY.en;
    if (code === 'auth/popup-closed-by-user') return '';
    if (
      provider === 'facebook' &&
      (code === 'auth/operation-not-allowed' ||
        code === 'auth/unauthorized-domain' ||
        code === 'auth/account-exists-with-different-credential' ||
        msg.toLowerCase().includes('facebook'))
    ) {
      return pb.authFacebookHint;
    }
    if (code === 'auth/operation-not-allowed') return errs.notAllowed;
    if (code === 'auth/wrong-password' || code === 'auth/invalid-credential') return errs.wrongCreds;
    if (code === 'auth/email-already-in-use') return errs.emailInUse;
    if (code === 'auth/weak-password') {
      return ui.passwordLabel;
    }
    return msg;
  };

  const handleSocial = async (fn: () => Promise<void>, provider: 'google' | 'facebook') => {
    setErrorMsg(null);
    setInfoMsg(null);
    setBusy(true);
    try {
      await fn();
      onClose();
    } catch (err) {
      const mapped = mapAuthError(err, provider);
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

    setBusy(true);
    try {
      if (mode === 'login') {
        await onEmailLogin(email.trim(), password);
        onClose();
      } else if (mode === 'register') {
        await onEmailRegister(displayName.trim() || t.appName, email.trim(), password);
        onClose();
      } else {
        await onSendMagicLink(email.trim());
        setInfoMsg(ui.magicSent);
      }
    } catch (err) {
      const mapped = mapAuthError(err);
      if (mapped) setErrorMsg(mapped);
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

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 backdrop-blur-sm sm:items-center sm:p-4">
      <div className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-3xl sm:p-6 space-y-4">
        <div className="flex items-start justify-between gap-3 border-b border-[#EEF2EC] pb-3">
          <div>
            <h2 className="font-display text-lg font-bold text-[#141E19]">{ui.title}</h2>
            <p className="text-xs text-[#5C6B63]">{ui.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Zatvori"
            className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl text-[#47554E] hover:bg-[#F7F8F5]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Social Providers: Gmail & Facebook */}
        <div className="space-y-2.5">
          <button
            type="button"
            disabled={busy}
            onClick={() => handleSocial(onGoogleLogin, 'google')}
            className="flex min-h-[46px] w-full items-center justify-center gap-2.5 rounded-xl border border-[#DDE3DA] bg-white px-4 text-sm font-semibold text-[#141E19] transition-colors hover:bg-[#F7F8F5] disabled:opacity-60"
          >
            <span className="inline-flex h-5 w-5 items-center justify-center rounded bg-[#EEF2EC] font-bold text-xs text-[#134E3A]">
              G
            </span>
            {pb.authGoogleBtn}
          </button>

          <button
            type="button"
            disabled={busy}
            onClick={() => handleSocial(onFacebookLogin, 'facebook')}
            className="flex min-h-[46px] w-full items-center justify-center gap-2.5 rounded-xl bg-[#1877F2] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#166FE5] disabled:opacity-60"
          >
            <span className="inline-flex h-5 w-5 items-center justify-center rounded bg-white/20 font-bold text-xs text-white">
              f
            </span>
            {pb.authFacebookBtn}
          </button>
        </div>

        <div className="flex items-center gap-3 text-[11px] font-medium text-[#5C6B63]">
          <div className="h-px flex-1 bg-[#EEF2EC]" />
          <span>{ui.orDivider}</span>
          <div className="h-px flex-1 bg-[#EEF2EC]" />
        </div>

        {/* Email Auth Mode Tabs */}
        <div className="grid grid-cols-3 gap-1 rounded-xl bg-[#EEF2EC] p-1">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setErrorMsg(null);
              setInfoMsg(null);
            }}
            className={`min-h-[36px] rounded-lg px-2 text-xs font-semibold transition-colors ${
              mode === 'login' ? 'bg-[#134E3A] text-white' : 'text-[#47554E]'
            }`}
          >
            {pb.authEmailSignInTab}
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setErrorMsg(null);
              setInfoMsg(null);
            }}
            className={`min-h-[36px] rounded-lg px-2 text-xs font-semibold transition-colors ${
              mode === 'register' ? 'bg-[#134E3A] text-white' : 'text-[#47554E]'
            }`}
          >
            {pb.authCreateAccountTab}
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('magic');
              setErrorMsg(null);
              setInfoMsg(null);
            }}
            className={`min-h-[36px] rounded-lg px-2 text-xs font-semibold transition-colors ${
              mode === 'magic' ? 'bg-[#134E3A] text-white' : 'text-[#47554E]'
            }`}
          >
            {ui.tabMagic}
          </button>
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

        <form onSubmit={handleFormSubmit} className="space-y-3">
          {mode === 'register' && (
            <div>
              <label htmlFor="auth-name" className="block text-xs font-semibold text-[#47554E]">
                {ui.nameLabel}
              </label>
              <input
                id="auth-name"
                type="text"
                required
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder={ui.namePlaceholder}
                className="mt-1 min-h-[44px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3.5 text-sm text-[#141E19]"
              />
            </div>
          )}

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

          {mode !== 'magic' ? (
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
          ) : (
            <p className="rounded-xl bg-[#F7F8F5] p-3 text-xs text-[#47554E]">
              {ui.magicHint}
            </p>
          )}

          <button
            type="submit"
            disabled={busy}
            className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-[#134E3A] px-4 text-sm font-semibold text-white hover:bg-[#0F3F2F] disabled:opacity-60"
          >
            {mode === 'register' ? (
              <UserPlus className="h-4 w-4" aria-hidden="true" />
            ) : mode === 'magic' ? (
              <Send className="h-4 w-4" aria-hidden="true" />
            ) : (
              <KeyRound className="h-4 w-4" aria-hidden="true" />
            )}
            {mode === 'register'
              ? ui.registerBtn
              : mode === 'magic'
                ? ui.magicBtn
                : ui.loginBtn}
          </button>
        </form>

        <div className="flex flex-col gap-2 border-t border-[#EEF2EC] pt-3">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs font-semibold text-[#47554E] hover:bg-[#EEF2EC]"
          >
            {ui.guestContinue}
          </button>
          <p className="flex items-center justify-center gap-1.5 text-[11px] text-[#5C6B63]">
            <ShieldCheck className="h-3.5 w-3.5 text-[#134E3A] shrink-0" aria-hidden="true" />
            <span>{ui.adminNote}</span>
          </p>
        </div>
      </div>
    </div>
  );
};
