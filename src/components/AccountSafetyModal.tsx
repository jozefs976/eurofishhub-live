import React, { useState } from 'react';
import {
  AlertTriangle,
  Award,
  Building2,
  CheckCircle2,
  Crown,
  Download,
  Heart,
  KeyRound,
  Loader2,
  Lock,
  Phone,
  RefreshCw,
  ShieldCheck,
  Trash2,
  UserX,
  X,
  Youtube,
} from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import {
  HonoraryBadgeTier,
  LangRecord,
  UserAccountRole,
  UserApprovalStatus,
  YoutuberProfile,
} from '../types/fishing';
import { isValidYoutubeChannelUrl } from '../utils/billingUtils';
import {
  clearAppCachePreservingDiary,
  getOrCreateDeviceId,
} from '../utils/securityUtils';

interface AccountSafetyModalProps {
  open: boolean;
  onClose: () => void;
  isSignedIn: boolean;
  userEmail?: string | null;
  accountRole?: UserAccountRole;
  approvalStatus?: UserApprovalStatus;
  trialDaysLeft?: number | null;
  hasActivePremium?: boolean;
  premiumPermanent?: boolean;
  premiumUntilMs?: number | null;
  honoraryBadge?: HonoraryBadgeTier;
  honoraryBadgeNote?: string;
  joinedOrgName?: string | null;
  joinedOrgCode?: string | null;
  privatePhone?: string | null;
  myYoutuberProfile?: YoutuberProfile | null;
  defaultCountryCode?: string;
  onOpenPremiumModal?: (tab?: 'premium' | 'donation') => void;
  onJoinOrgByCode?: (code: string) => Promise<string>;
  onApplyAsYoutuber?: (payload: {
    channelName: string;
    channelUrl: string;
    shortDescription: string;
    phone: string;
    countryCode: string;
    rulesAccepted: boolean;
  }) => Promise<string>;
  onRedeemAccessCode?: (code: string) => Promise<string>;
  onExportDiaryBackup: () => void;
  onDeleteAccountGdpr: () => Promise<{ ok: boolean; error?: string }>;
}

const MODAL_TEXT: LangRecord<
  {
    title: string;
    subtitle: string;
    exifBadge: string;
    deviceLabel: string;
    cacheTitle: string;
    cacheDesc: string;
    cacheBtn: string;
    cacheDone: string;
    backupTitle: string;
    backupDesc: string;
    backupBtn: string;
    updateBtn: string;
    updateChecked: string;
    gdprTitle: string;
    gdprDesc: string;
    gdprConfirmPrompt: string;
    gdprConfirmWord: string;
    gdprDeleteBtn: string;
    gdprBusy: string;
    guestNote: string;
  }
> = {
  sr: {
    title: 'Bezbednost, Privatnost i Keš',
    subtitle: 'Zaštita podataka, čišćenje keša bez gubitka dnevnika i ZZPL / GDPR prava.',
    exifBadge: 'EXIF GPS podaci se automatski brišu sa svake fotografije pre objave.',
    deviceLabel: 'ID uređaja (zaštita od zloupotrebe)',
    cacheTitle: 'Očisti keš aplikacije (čuva dnevnik)',
    cacheDesc:
      'Briše zastarele fajlove, mape i keš prognoze — tvoj dnevnik ulova, troškovi, mesta i pribor ostaju netaknuti.',
    cacheBtn: 'Očisti keš bez brisanja dnevnika',
    cacheDone: 'Keš je očišćen, dnevnik je sačuvan! Osvežavam...',
    backupTitle: 'Izvoz ličnih podataka (Bekap .JSON)',
    backupDesc: 'Preuzmi kopiju svog dnevnika ulova, izlazaka, opreme, mesta i troškova.',
    backupBtn: 'Preuzmi moj bekap (.JSON)',
    updateBtn: 'Proveri novu verziju aplikacije',
    updateChecked: 'Provereno — koristiš najnoviju dostupnu verziju.',
    gdprTitle: 'Obriši moj nalog (ZZPL / GDPR)',
    gdprDesc:
      'Trajno briše tvoj korisnički nalog i sav lični dnevnik (ulovi, izlasci, oprema, troškovi, mesta) iz baze i sa ovog uređaja.',
    gdprConfirmPrompt: 'Za potvrdu trajnog brisanja upiši reč OBRISI:',
    gdprConfirmWord: 'OBRISI',
    gdprDeleteBtn: 'Trajno obriši moj nalog',
    gdprBusy: 'Brišem nalog i podatke...',
    guestNote:
      'Trenutno si u režimu Gosta — podaci se čuvaju lokalno na ovom uređaju. Možeš preuzeti bekap u bilo kom trenutku.',
  },
  en: {
    title: 'Security, Privacy & Cache',
    subtitle: 'Data protection, diary-safe cache clearing, and GDPR account rights.',
    exifBadge: 'EXIF GPS metadata is automatically stripped from every uploaded photo.',
    deviceLabel: 'Device ID (anti-abuse protection)',
    cacheTitle: 'Clear app cache (keeps diary)',
    cacheDesc:
      'Clears stale app files and weather caches while preserving your catches, trips, spots, gear, and expenses.',
    cacheBtn: 'Clear cache safely',
    cacheDone: 'Cache cleared and diary preserved! Reloading...',
    backupTitle: 'Export personal data (.JSON backup)',
    backupDesc: 'Download a portable copy of your catches, sessions, spots, gear, and expenses.',
    backupBtn: 'Download my backup (.JSON)',
    updateBtn: 'Check for app update',
    updateChecked: 'Checked — you are running the latest version.',
    gdprTitle: 'Delete my account (GDPR)',
    gdprDesc:
      'Permanently deletes your account and all private diary data (catches, sessions, gear, spots, expenses).',
    gdprConfirmPrompt: 'Type DELETE to confirm permanent account deletion:',
    gdprConfirmWord: 'DELETE',
    gdprDeleteBtn: 'Permanently delete my account',
    gdprBusy: 'Deleting account and data...',
    guestNote:
      'You are currently using Guest mode — data is stored locally on this device. Export a backup anytime.',
  },
  de: {
    title: 'Sicherheit, Datenschutz & Cache',
    subtitle: 'Datenschutz, sicheres Cache-Leeren ohne Tagebuchverlust und DSGVO-Rechte.',
    exifBadge: 'EXIF-GPS-Daten werden vor dem Hochladen automatisch aus Fotos entfernt.',
    deviceLabel: 'Geräte-ID (Missbrauchsschutz)',
    cacheTitle: 'App-Cache leeren (Tagebuch bleibt)',
    cacheDesc:
      'Löscht veraltete Dateien und Wetter-Cache — Fänge, Touren, Plätze und Ausrüstung bleiben erhalten.',
    cacheBtn: 'Cache sicher leeren',
    cacheDone: 'Cache geleert, Tagebuch gesichert! Lade neu...',
    backupTitle: 'Persönliche Daten exportieren (.JSON)',
    backupDesc: 'Lade eine Sicherungskopie deines Fangtagebuchs herunter.',
    backupBtn: 'Backup herunterladen (.JSON)',
    updateBtn: 'Auf App-Update prüfen',
    updateChecked: 'Geprüft — du nutzt die neueste Version.',
    gdprTitle: 'Mein Konto löschen (DSGVO)',
    gdprDesc: 'Löscht dein Konto und alle persönlichen Tagebuchdaten dauerhaft.',
    gdprConfirmPrompt: 'Tippe LOESCHEN zur Bestätigung:',
    gdprConfirmWord: 'LOESCHEN',
    gdprDeleteBtn: 'Konto dauerhaft löschen',
    gdprBusy: 'Konto wird gelöscht...',
    guestNote: 'Du nutzt derzeit den Gastmodus — deine Daten liegen lokal auf diesem Gerät.',
  },
  sk: {
    title: 'Bezpečnosť, Súkromie a Cache',
    subtitle: 'Ochrana údajov, vyčistenie cache bez straty denníka a práva GDPR.',
    exifBadge: 'EXIF GPS údaje sa automaticky odstraňujú z každej nahranej fotky.',
    deviceLabel: 'ID zariadenia',
    cacheTitle: 'Vyčistiť cache (zachová denník)',
    cacheDesc: 'Odstráni staré súbory a cache počasia bez zmazania úlovkov a výbavy.',
    cacheBtn: 'Bezpečne vyčistiť cache',
    cacheDone: 'Cache vyčistená, denník zachovaný! Obnovujem...',
    backupTitle: 'Export osobných údajov (.JSON)',
    backupDesc: 'Stiahni si zálohu denníka úlovkov, výbavy a výdavkov.',
    backupBtn: 'Stiahnuť zálohu (.JSON)',
    updateBtn: 'Skontrolovať aktualizáciu',
    updateChecked: 'Skontrolované — používaš najnovšiu verziu.',
    gdprTitle: 'Zmazať môj účet (GDPR)',
    gdprDesc: 'Natrvalo zmaže tvoj účet a všetky osobné záznamy z databázy.',
    gdprConfirmPrompt: 'Pre potvrdenie napíš ZMAZAT:',
    gdprConfirmWord: 'ZMAZAT',
    gdprDeleteBtn: 'Natrvalo zmazať účet',
    gdprBusy: 'Mažem účet...',
    guestNote: 'Používaš režim hosťa — údaje sú uložené lokálne v tomto zariadení.',
  },
  hu: {
    title: 'Biztonság, Adatvédelem és Gyorsítótár',
    subtitle: 'Adatvédelem, naplót megőrző gyorsítótár-törlés és GDPR jogok.',
    exifBadge: 'Az EXIF GPS adatok automatikusan törlődnek minden feltöltött fotóról.',
    deviceLabel: 'Eszközazonosító',
    cacheTitle: 'Gyorsítótár törlése (napló megmarad)',
    cacheDesc: 'Törli a régi fájlokat, de megőrzi a fogási naplót, helyeket és kiadásokat.',
    cacheBtn: 'Gyorsítótár biztonságos törlése',
    cacheDone: 'Gyorsítótár törölve, napló megőrizve! Újratöltés...',
    backupTitle: 'Személyes adatok exportálása (.JSON)',
    backupDesc: 'Töltsd le a fogási naplód biztonsági másolatát.',
    backupBtn: 'Biztonsági mentés (.JSON)',
    updateBtn: 'Frissítés ellenőrzése',
    updateChecked: 'Ellenőrizve — a legújabb verziót használod.',
    gdprTitle: 'Fiókom törlése (GDPR)',
    gdprDesc: 'Véglegesen törli a fiókodat és minden személyes naplóadatodat.',
    gdprConfirmPrompt: 'A megerősítéshez írd be: TORLES',
    gdprConfirmWord: 'TORLES',
    gdprDeleteBtn: 'Fiók végleges törlése',
    gdprBusy: 'Fiók törlése...',
    guestNote: 'Vendég módban vagy — az adatok ezen az eszközön tárolódnak.',
  },
  fr: {
    title: 'Sécurité, Confidentialité et Cache',
    subtitle: 'Protection des données, nettoyage du cache sans perte du journal et droits RGPD.',
    exifBadge: 'Les données GPS EXIF sont supprimées automatiquement de chaque photo.',
    deviceLabel: 'ID appareil',
    cacheTitle: 'Vider le cache (conserve le journal)',
    cacheDesc: 'Efface les anciens fichiers sans toucher à vos prises, sorties ou matériel.',
    cacheBtn: 'Vider le cache en sécurité',
    cacheDone: 'Cache vidé, journal conservé ! Rechargement...',
    backupTitle: 'Exporter mes données (.JSON)',
    backupDesc: 'Téléchargez une copie complète de votre journal de pêche.',
    backupBtn: 'Télécharger la sauvegarde (.JSON)',
    updateBtn: 'Vérifier les mises à jour',
    updateChecked: 'Vérifié — vous utilisez la dernière version.',
    gdprTitle: 'Supprimer mon compte (RGPD)',
    gdprDesc: 'Supprime définitivement votre compte et toutes vos données personnelles.',
    gdprConfirmPrompt: 'Tapez SUPPRIMER pour confirmer :',
    gdprConfirmWord: 'SUPPRIMER',
    gdprDeleteBtn: 'Supprimer définitivement mon compte',
    gdprBusy: 'Suppression en cours...',
    guestNote: 'Mode invité actif — vos données sont enregistrées localement.',
  },
  es: {
    title: 'Seguridad, Privacidad y Caché',
    subtitle: 'Protección de datos, limpieza de caché sin borrar tu diario y derechos RGPD.',
    exifBadge: 'Los metadatos GPS EXIF se eliminan automáticamente de cada foto.',
    deviceLabel: 'ID de dispositivo',
    cacheTitle: 'Limpiar caché (conserva el diario)',
    cacheDesc: 'Limpia archivos antiguos manteniendo tus capturas, salidas y equipo.',
    cacheBtn: 'Limpiar caché con seguridad',
    cacheDone: 'Caché limpiada y diario conservado. Recargando...',
    backupTitle: 'Exportar datos personales (.JSON)',
    backupDesc: 'Descarga una copia de seguridad de tu diario de pesca.',
    backupBtn: 'Descargar copia (.JSON)',
    updateBtn: 'Buscar actualizaciones',
    updateChecked: 'Comprobado — ya tienes la última versión.',
    gdprTitle: 'Eliminar mi cuenta (RGPD)',
    gdprDesc: 'Elimina permanentemente tu cuenta y todos tus datos privados.',
    gdprConfirmPrompt: 'Escribe ELIMINAR para confirmar:',
    gdprConfirmWord: 'ELIMINAR',
    gdprDeleteBtn: 'Eliminar mi cuenta permanentemente',
    gdprBusy: 'Eliminando cuenta...',
    guestNote: 'Modo invitado — tus datos se guardan localmente en este dispositivo.',
  },
  it: {
    title: 'Sicurezza, Privacy e Cache',
    subtitle: 'Protezione dati, pulizia cache senza perdere il diario e diritti GDPR.',
    exifBadge: 'I dati GPS EXIF vengono rimossi automaticamente da ogni foto caricata.',
    deviceLabel: 'ID dispositivo',
    cacheTitle: 'Pulisci cache (mantiene il diario)',
    cacheDesc: 'Rimuove file obsoleti lasciando intatti catture, uscite e attrezzatura.',
    cacheBtn: 'Pulisci cache in sicurezza',
    cacheDone: 'Cache pulita, diario al sicuro! Ricaricamento...',
    backupTitle: 'Esporta dati personali (.JSON)',
    backupDesc: 'Scarica una copia di backup del tuo diario di pesca.',
    backupBtn: 'Scarica backup (.JSON)',
    updateBtn: 'Verifica aggiornamenti',
    updateChecked: 'Verificato — stai usando la versione più recente.',
    gdprTitle: 'Elimina il mio account (GDPR)',
    gdprDesc: 'Elimina definitivamente il tuo account e tutti i tuoi dati privati.',
    gdprConfirmPrompt: 'Scrivi ELIMINA per confermare:',
    gdprConfirmWord: 'ELIMINA',
    gdprDeleteBtn: 'Elimina definitivamente account',
    gdprBusy: 'Eliminazione in corso...',
    guestNote: 'Modalità ospite — i dati sono salvati localmente su questo dispositivo.',
  },
  other: {
    title: 'Security, Privacy & Cache',
    subtitle: 'Data protection, diary-safe cache clearing, and GDPR account rights.',
    exifBadge: 'EXIF GPS metadata is automatically stripped from every uploaded photo.',
    deviceLabel: 'Device ID',
    cacheTitle: 'Clear app cache (keeps diary)',
    cacheDesc: 'Clears stale app files while preserving catches, trips, spots, and gear.',
    cacheBtn: 'Clear cache safely',
    cacheDone: 'Cache cleared and diary preserved! Reloading...',
    backupTitle: 'Export personal data (.JSON backup)',
    backupDesc: 'Download a copy of your fishing diary.',
    backupBtn: 'Download backup (.JSON)',
    updateBtn: 'Check for update',
    updateChecked: 'Checked — latest version active.',
    gdprTitle: 'Delete my account (GDPR)',
    gdprDesc: 'Permanently deletes your account and all private diary data.',
    gdprConfirmPrompt: 'Type DELETE to confirm:',
    gdprConfirmWord: 'DELETE',
    gdprDeleteBtn: 'Permanently delete account',
    gdprBusy: 'Deleting account...',
    guestNote: 'Guest mode — data is stored locally on this device.',
  },
};

export const AccountSafetyModal: React.FC<AccountSafetyModalProps> = ({
  open,
  onClose,
  isSignedIn,
  userEmail,
  accountRole = 'angler',
  approvalStatus = 'active',
  trialDaysLeft,
  hasActivePremium = false,
  premiumPermanent = false,
  premiumUntilMs,
  honoraryBadge = 'none',
  honoraryBadgeNote,
  joinedOrgName,
  joinedOrgCode,
  privatePhone,
  myYoutuberProfile,
  defaultCountryCode = 'RS',
  onOpenPremiumModal,
  onJoinOrgByCode,
  onApplyAsYoutuber,
  onRedeemAccessCode,
  onExportDiaryBackup,
  onDeleteAccountGdpr,
}) => {
  const { lang } = useI18n();
  const isSr = lang === 'sr';
  const txt = MODAL_TEXT[lang] || MODAL_TEXT.en;
  const [cacheStatus, setCacheStatus] = useState<string | null>(null);
  const [updateStatus, setUpdateStatus] = useState<string | null>(null);
  const [confirmInput, setConfirmInput] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  // Join Organization by Code
  const [orgCodeInput, setOrgCodeInput] = useState('');
  const [orgBusy, setOrgBusy] = useState(false);
  const [orgFeedback, setOrgFeedback] = useState<string | null>(null);
  const [orgError, setOrgError] = useState<string | null>(null);

  // Apply as YouTuber from Profile
  const [showYtForm, setShowYtForm] = useState(false);
  const [ytChannelName, setYtChannelName] = useState('');
  const [ytChannelUrl, setYtChannelUrl] = useState('');
  const [ytShortDesc, setYtShortDesc] = useState('');
  const [ytPhone, setYtPhone] = useState(privatePhone || '');
  const [ytRulesAccepted, setYtRulesAccepted] = useState(false);
  const [ytBusy, setYtBusy] = useState(false);
  const [ytFeedback, setYtFeedback] = useState<string | null>(null);
  const [ytError, setYtError] = useState<string | null>(null);

  // Discreet access/staff code activation
  const [showCodeBox, setShowCodeBox] = useState(false);
  const [codeInput, setCodeInput] = useState('');
  const [codeBusy, setCodeBusy] = useState(false);
  const [codeFeedback, setCodeFeedback] = useState<string | null>(null);
  const [codeError, setCodeError] = useState<string | null>(null);

  if (!open) return null;

  const handleJoinOrgSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!onJoinOrgByCode) return;
    setOrgError(null);
    setOrgFeedback(null);
    const clean = orgCodeInput.trim().toUpperCase();
    if (clean.length < 6) {
      setOrgError(isSr ? 'Unesite ispravan kod organizacije.' : 'Enter a valid organization code.');
      return;
    }
    setOrgBusy(true);
    try {
      const msg = await onJoinOrgByCode(clean);
      setOrgFeedback(msg);
      setOrgCodeInput('');
    } catch (err) {
      setOrgError(err instanceof Error ? err.message : 'Kod organizacije nije pronađen.');
    } finally {
      setOrgBusy(false);
    }
  };

  const handleApplyYoutuberSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!onApplyAsYoutuber) return;
    setYtError(null);
    setYtFeedback(null);
    if (ytChannelName.trim().length < 2) {
      setYtError(isSr ? 'Unesite naziv YouTube kanala.' : 'Enter YouTube channel name.');
      return;
    }
    if (!isValidYoutubeChannelUrl(ytChannelUrl)) {
      setYtError(
        isSr
          ? 'Dozvoljeni su isključivo zvanični YouTube linkovi (youtube.com ili youtu.be).'
          : 'Only official youtube.com and youtu.be links are allowed.'
      );
      return;
    }
    if (ytPhone.replace(/\D/g, '').length < 6) {
      setYtError(
        isSr
          ? 'Unesite kontakt telefon (Viber/WhatsApp) radi bezbednosne potvrde.'
          : 'Enter a valid Viber/WhatsApp contact phone.'
      );
      return;
    }
    if (!ytRulesAccepted) {
      setYtError(
        isSr
          ? 'Morate štiklirati saglasnost sa pravilima za YouTubere.'
          : 'You must accept the YouTuber rules.'
      );
      return;
    }
    setYtBusy(true);
    try {
      const msg = await onApplyAsYoutuber({
        channelName: ytChannelName.trim(),
        channelUrl: ytChannelUrl.trim(),
        shortDescription: ytShortDesc.trim(),
        phone: ytPhone.trim(),
        countryCode: defaultCountryCode,
        rulesAccepted: ytRulesAccepted,
      });
      setYtFeedback(msg);
      setShowYtForm(false);
    } catch (err) {
      setYtError(err instanceof Error ? err.message : 'Greška pri slanju YouTuber prijave.');
    } finally {
      setYtBusy(false);
    }
  };

  const handleCodeRedeemSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!onRedeemAccessCode) return;
    setCodeError(null);
    setCodeFeedback(null);
    const clean = codeInput.trim().toUpperCase();
    if (clean.length < 6) return;
    setCodeBusy(true);
    try {
      const msg = await onRedeemAccessCode(clean);
      setCodeFeedback(msg);
      setCodeInput('');
    } catch (err) {
      setCodeError(err instanceof Error ? err.message : 'Greška pri aktivaciji koda.');
    } finally {
      setCodeBusy(false);
    }
  };

  const deviceId = getOrCreateDeviceId();

  const handleClearCache = async () => {
    setCacheStatus(txt.cacheDone);
    await clearAppCachePreservingDiary();
    setTimeout(() => window.location.reload(), 600);
  };

  const handleCheckUpdate = async () => {
    try {
      if ('serviceWorker' in navigator) {
        const reg = await navigator.serviceWorker.getRegistration();
        await reg?.update();
      }
    } catch {
      // Ignore
    }
    setUpdateStatus(txt.updateChecked);
  };

  const handleConfirmDelete = async () => {
    if (confirmInput.trim().toUpperCase() !== txt.gdprConfirmWord) return;
    setDeleting(true);
    setDeleteError(null);
    try {
      const res = await onDeleteAccountGdpr();
      if (!res.ok) {
        setDeleteError(res.error || 'Greška pri brisanju naloga.');
      } else {
        onClose();
      }
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#141E19]/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={txt.title}
    >
      <div className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#DDE3DA] bg-white p-5 sm:p-6 shadow-xl space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-[#141E19]">
              <ShieldCheck className="h-5 w-5 text-[#134E3A]" aria-hidden="true" />
              {txt.title}
            </h2>
            <p className="mt-0.5 text-xs text-[#5C6B63]">{txt.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-[#5C6B63] hover:bg-[#EEF2EC]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Account Role, Trial / Premium Status & Actions */}
        {isSignedIn && (
          <div className="rounded-2xl border border-[#134E3A]/25 bg-[#ECFDF5]/80 p-4 space-y-3">
            {honoraryBadge && honoraryBadge !== 'none' && (
              <div
                className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-extrabold ${
                  honoraryBadge === 'vip_patron'
                    ? 'border-amber-300 bg-amber-50 text-amber-900'
                    : honoraryBadge === 'sponsor'
                      ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                      : 'border-sky-300 bg-sky-50 text-sky-900'
                }`}
              >
                <Award className="h-4 w-4 shrink-0" aria-hidden="true" />
                <div>
                  <div>
                    {honoraryBadge === 'vip_patron'
                      ? isSr
                        ? 'VIP Pokrovitelj platforme EuroFishHub'
                        : 'EuroFishHub VIP Patron'
                      : honoraryBadge === 'sponsor'
                        ? isSr
                          ? 'Zvanični Sponzor zajednice EuroFishHub'
                          : 'Official EuroFishHub Sponsor'
                        : isSr
                          ? 'Prijatelj sajta EuroFishHub'
                          : 'EuroFishHub Site Friend'}
                  </div>
                  {honoraryBadgeNote && (
                    <div className="text-[11px] font-semibold opacity-80">{honoraryBadgeNote}</div>
                  )}
                </div>
              </div>
            )}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="space-y-0.5">
                <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#141E19]">
                  <Crown className="h-4 w-4 text-[#D97706]" aria-hidden="true" />
                  <span>
                    {premiumPermanent
                      ? isSr
                        ? 'Trajni VIP Premium'
                        : 'Lifetime VIP Premium'
                      : hasActivePremium && premiumUntilMs && premiumUntilMs > Date.now()
                        ? isSr
                          ? `Godišnji Premium (do ${new Date(premiumUntilMs).toLocaleDateString('sr-RS')})`
                          : `Annual Premium (until ${new Date(premiumUntilMs).toLocaleDateString('en-GB')})`
                        : trialDaysLeft != null && trialDaysLeft > 0
                          ? isSr
                            ? `Besplatni probni period: još ${trialDaysLeft} dana`
                            : `Free 30-day trial: ${trialDaysLeft} days left`
                          : hasActivePremium
                            ? isSr
                              ? 'DEMO režim (pun pristup svim funkcijama)'
                              : 'DEMO mode (full access to all features)'
                            : isSr
                              ? 'Besplatni režim (osnovni pregled)'
                              : 'Free tier (basic viewing)'}
                  </span>
                </div>
                <p className="text-[11px] text-[#47554E]">
                  {isSr ? 'Tip naloga:' : 'Role:'}{' '}
                  <strong className="uppercase">
                    {accountRole === 'angler'
                      ? isSr
                        ? 'Ribolovac'
                        : 'Angler'
                      : accountRole === 'association'
                        ? isSr
                          ? 'Udruženje'
                          : 'Association'
                        : accountRole === 'federation'
                          ? isSr
                            ? 'Nacionalni savez / Asocijacija'
                            : 'National Federation'
                          : accountRole === 'commercial'
                            ? isSr
                              ? 'Komercijalni revir'
                              : 'Commercial Fishery'
                            : accountRole === 'sponsor'
                              ? isSr
                                ? 'Sponzor / Pokrovitelj'
                                : 'Sponsor / Patron'
                              : accountRole === 'youtuber'
                                ? 'YouTuber'
                                : accountRole}
                  </strong>
                  {approvalStatus === 'pending_approval' && (
                    <span className="ml-1.5 rounded bg-amber-200 px-1.5 py-0.5 text-[10px] font-bold text-amber-950">
                      {isSr ? 'Čeka odobrenje Admina' : 'Pending Admin approval'}
                    </span>
                  )}
                </p>
                {privatePhone && (
                  <p className="flex items-center gap-1 text-[11px] text-[#47554E]">
                    <Phone className="h-3 w-3 text-[#134E3A]" aria-hidden="true" />
                    <span>
                      {isSr ? 'Tvoj privatni kontakt (vidljiv samo tebi i Adminu):' : 'Your private phone (owner & Admin only):'}{' '}
                      <strong className="font-mono text-[#141E19]">{privatePhone}</strong>
                    </span>
                  </p>
                )}
              </div>

              {onOpenPremiumModal && (
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenPremiumModal('premium');
                    }}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-[#134E3A] px-3 text-xs font-bold text-white hover:bg-[#0F3F2F]"
                  >
                    <Crown className="h-3.5 w-3.5 text-[#FCD34D]" aria-hidden="true" />
                    {isSr ? 'Pređi na godišnji Premium' : 'Upgrade to Annual Premium'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenPremiumModal('donation');
                    }}
                    className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-[#DDE3DA] bg-white px-2.5 text-xs font-semibold text-[#141E19] hover:bg-[#F7F8F5]"
                  >
                    <Heart className="h-3.5 w-3.5 text-rose-500" aria-hidden="true" />
                    {isSr ? 'Donacija' : 'Donate'}
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Join Organization by Self-Service Code */}
        {isSignedIn && onJoinOrgByCode && (
          <div className="rounded-xl border border-[#DDE3DA] bg-white p-4 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="flex items-center gap-1.5 text-xs font-bold text-[#141E19]">
                <Building2 className="h-4 w-4 text-[#134E3A]" aria-hidden="true" />
                {isSr ? 'Unesi kod organizacije' : 'Enter organization code'}
              </h3>
              {joinedOrgName && (
                <span className="rounded-lg bg-[#ECFDF5] px-2 py-0.5 text-[10px] font-bold text-[#134E3A]">
                  {joinedOrgName} {joinedOrgCode ? `(${joinedOrgCode})` : ''}
                </span>
              )}
            </div>
            <p className="text-[11px] text-[#5C6B63]">
              {isSr
                ? 'Ako si član ribolovačkog udruženja ili saveza, unesi njihov pristupni kod da se automatski povežeš.'
                : 'Enter your fishing association or federation code to link your profile automatically.'}
            </p>
            <form onSubmit={handleJoinOrgSubmit} className="flex gap-2">
              <input
                type="text"
                maxLength={40}
                value={orgCodeInput}
                onChange={(e) => setOrgCodeInput(e.target.value.toUpperCase())}
                placeholder="EFH-ORG-XXXX"
                className="min-h-[40px] flex-1 rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 font-mono text-xs font-bold uppercase text-[#141E19]"
              />
              <button
                type="submit"
                disabled={orgBusy || orgCodeInput.trim().length < 6}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#134E3A] px-3.5 text-xs font-bold text-white hover:bg-[#0F3F2F] disabled:opacity-50"
              >
                {orgBusy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <CheckCircle2 className="h-3.5 w-3.5" />}
                {isSr ? 'Poveži' : 'Connect'}
              </button>
            </form>
            {orgFeedback && <p className="text-xs font-semibold text-[#065F46]">{orgFeedback}</p>}
            {orgError && <p className="text-xs font-semibold text-red-700">{orgError}</p>}
          </div>
        )}

        {/* Apply as YouTuber from Profile */}
        {isSignedIn && onApplyAsYoutuber && (
          <div className="rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] p-4 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="flex items-center gap-1.5 text-xs font-bold text-[#141E19]">
                <Youtube className="h-4 w-4 text-red-600" aria-hidden="true" />
                {isSr ? 'YouTuber status (Ribolovački kanal)' : 'YouTuber status (Fishing channel)'}
              </h3>
              {myYoutuberProfile ? (
                <span
                  className={`rounded-lg px-2 py-0.5 text-[10px] font-bold uppercase ${
                    myYoutuberProfile.status === 'active'
                      ? 'bg-[#ECFDF5] text-[#065F46]'
                      : myYoutuberProfile.status === 'pending'
                        ? 'bg-amber-100 text-amber-900'
                        : 'bg-red-100 text-red-800'
                  }`}
                >
                  {myYoutuberProfile.status === 'active'
                    ? isSr
                      ? 'Aktivan'
                      : 'Active'
                    : myYoutuberProfile.status === 'pending'
                      ? isSr
                        ? 'Na odobrenju'
                        : 'Pending'
                      : isSr
                        ? 'Arhiviran / Neaktivan'
                        : 'Inactive'}
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowYtForm((v) => !v)}
                  className="inline-flex min-h-[34px] items-center gap-1 rounded-xl bg-red-600 px-3 text-[11px] font-bold text-white hover:bg-red-700"
                >
                  <Youtube className="h-3.5 w-3.5" aria-hidden="true" />
                  {isSr ? 'Prijavi se kao YouTuber' : 'Apply as YouTuber'}
                </button>
              )}
            </div>

            {myYoutuberProfile && (
              <div className="space-y-1 text-xs text-[#47554E]">
                <p>
                  <strong>{myYoutuberProfile.channelName}</strong> ·{' '}
                  <span className="break-all text-[11px]">{myYoutuberProfile.channelUrl}</span>
                </p>
                {myYoutuberProfile.expiresAtMs && myYoutuberProfile.status === 'active' && (
                  <p className="text-[11px] text-[#065F46]">
                    {isSr ? 'Važi do:' : 'Valid until:'}{' '}
                    {new Date(myYoutuberProfile.expiresAtMs).toLocaleDateString(isSr ? 'sr-RS' : 'en-GB')}
                  </p>
                )}
                {(myYoutuberProfile.warningsCount || 0) > 0 && (
                  <p className="flex items-start gap-1.5 rounded-lg bg-amber-100/80 px-2.5 py-1.5 text-[11px] text-amber-950">
                    <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-700" />
                    <span>
                      {isSr ? 'Opomene:' : 'Warnings:'} {myYoutuberProfile.warningsCount}
                      {myYoutuberProfile.lastWarningReason
                        ? ` — ${myYoutuberProfile.lastWarningReason}`
                        : ''}
                    </span>
                  </p>
                )}
              </div>
            )}

            {showYtForm && !myYoutuberProfile && (
              <form onSubmit={handleApplyYoutuberSubmit} className="space-y-2.5 pt-2 border-t border-[#DDE3DA]">
                <input
                  type="text"
                  required
                  maxLength={100}
                  value={ytChannelName}
                  onChange={(e) => setYtChannelName(e.target.value)}
                  placeholder={isSr ? 'Naziv YouTube kanala *' : 'YouTube channel name *'}
                  className="min-h-[40px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-xs text-[#141E19]"
                />
                <input
                  type="url"
                  required
                  maxLength={300}
                  value={ytChannelUrl}
                  onChange={(e) => setYtChannelUrl(e.target.value)}
                  placeholder="https://www.youtube.com/@mojkanal *"
                  className="min-h-[40px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-xs text-[#141E19]"
                />
                <input
                  type="text"
                  maxLength={120}
                  value={ytShortDesc}
                  onChange={(e) => setYtShortDesc(e.target.value)}
                  placeholder={isSr ? 'Kratak opis u jednoj liniji (opciono)' : 'One-line description (optional)'}
                  className="min-h-[40px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-xs text-[#141E19]"
                />
                <div>
                  <input
                    type="tel"
                    required
                    maxLength={35}
                    value={ytPhone}
                    onChange={(e) => setYtPhone(e.target.value)}
                    placeholder={isSr ? 'Kontakt telefon (Viber/WhatsApp) *' : 'Contact phone (Viber/WhatsApp) *'}
                    className="min-h-[40px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-xs text-[#141E19]"
                  />
                  <p className="mt-1 text-[10px] text-[#5C6B63]">
                    {isSr
                      ? 'Broj telefona je strogo poverljiv — vidljiv samo tebi i Adminu radi zaštite kanala.'
                      : 'Phone number is strictly confidential — visible only to you and Admin.'}
                  </p>
                </div>
                <label className="flex items-start gap-2 rounded-xl border border-[#DDE3DA] bg-white p-2.5 text-[11px] leading-snug text-[#141E19] cursor-pointer">
                  <input
                    type="checkbox"
                    required
                    checked={ytRulesAccepted}
                    onChange={(e) => setYtRulesAccepted(e.target.checked)}
                    className="mt-0.5 h-4 w-4 shrink-0 accent-[#134E3A]"
                  />
                  <span>
                    {isSr
                      ? 'Potvrđujem da je kanal moj, da je sadržaj isključivo ribolovački i da se slažem da Admin ili Agent mogu ugasiti status u slučaju kršenja pravila.'
                      : 'I confirm this channel is mine, content is strictly fishing-related, and I agree Admin or Agent may disable status if rules are violated.'}
                  </span>
                </label>
                {ytError && <p className="text-xs font-semibold text-red-700">{ytError}</p>}
                <button
                  type="submit"
                  disabled={ytBusy}
                  className="inline-flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-xl bg-[#134E3A] px-4 text-xs font-bold text-white hover:bg-[#0F3F2F] disabled:opacity-60"
                >
                  {ytBusy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Youtube className="h-3.5 w-3.5" />}
                  {isSr ? 'Pošalji prijavu Adminu' : 'Submit YouTuber application'}
                </button>
              </form>
            )}
            {ytFeedback && <p className="text-xs font-semibold text-[#065F46]">{ytFeedback}</p>}
          </div>
        )}

        {/* Discreet Staff / Access Code Redemption */}
        {isSignedIn && onRedeemAccessCode && (
          <div className="rounded-xl border border-[#DDE3DA] bg-white px-4 py-3 space-y-2">
            <button
              type="button"
              onClick={() => setShowCodeBox((v) => !v)}
              className="flex w-full items-center justify-between text-xs font-semibold text-[#47554E] hover:text-[#141E19]"
            >
              <span className="flex items-center gap-1.5">
                <KeyRound className="h-3.5 w-3.5 text-[#D97706]" aria-hidden="true" />
                {isSr ? 'Aktiviraj VIP / Sponzorski / Agent kod' : 'Redeem VIP / Sponsor / Staff code'}
              </span>
              <span className="text-[11px] text-[#134E3A] font-bold">
                {showCodeBox ? '−' : '+'}
              </span>
            </button>
            {showCodeBox && (
              <form onSubmit={handleCodeRedeemSubmit} className="space-y-2 pt-1">
                <div className="flex gap-2">
                  <input
                    type="text"
                    maxLength={40}
                    value={codeInput}
                    onChange={(e) => setCodeInput(e.target.value.toUpperCase())}
                    placeholder="EFH-XXXX-XXXX"
                    className="min-h-[38px] flex-1 rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 font-mono text-xs font-bold uppercase text-[#141E19]"
                  />
                  <button
                    type="submit"
                    disabled={codeBusy || codeInput.trim().length < 6}
                    className="inline-flex min-h-[38px] items-center rounded-xl bg-[#D97706] px-3.5 text-xs font-bold text-white hover:bg-[#B45309] disabled:opacity-50"
                  >
                    {codeBusy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : isSr ? 'Aktiviraj' : 'Apply'}
                  </button>
                </div>
                {codeFeedback && <p className="text-xs font-semibold text-[#065F46]">{codeFeedback}</p>}
                {codeError && <p className="text-xs font-semibold text-red-700">{codeError}</p>}
              </form>
            )}
          </div>
        )}

        {/* Privacy & EXIF status */}
        <div className="rounded-xl border border-[#134E3A]/20 bg-[#EEF2EC]/70 p-3 space-y-1.5 text-xs">
          <p className="flex items-center gap-2 font-semibold text-[#134E3A]">
            <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            {txt.exifBadge}
          </p>
          <p className="font-mono text-[11px] text-[#47554E]">
            {txt.deviceLabel}: <strong className="text-[#141E19]">{deviceId}</strong>
          </p>
          {userEmail && (
            <p className="text-[11px] text-[#47554E]">
              Nalog: <strong className="text-[#141E19]">{userEmail}</strong>
            </p>
          )}
        </div>

        {/* Safe Cache Cleaner + SW Update */}
        <div className="rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] p-4 space-y-2.5">
          <h3 className="text-xs font-bold text-[#141E19]">{txt.cacheTitle}</h3>
          <p className="text-xs text-[#47554E] leading-relaxed">{txt.cacheDesc}</p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleClearCache}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#134E3A] px-3.5 text-xs font-bold text-white hover:bg-[#0F3F2F]"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              {txt.cacheBtn}
            </button>
            <button
              type="button"
              onClick={handleCheckUpdate}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#DDE3DA] bg-white px-3.5 text-xs font-semibold text-[#141E19] hover:bg-[#EEF2EC]"
            >
              <RefreshCw className="h-3.5 w-3.5 text-[#134E3A]" aria-hidden="true" />
              {txt.updateBtn}
            </button>
          </div>
          {cacheStatus && (
            <p className="flex items-center gap-1.5 text-xs font-semibold text-[#134E3A]">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              {cacheStatus}
            </p>
          )}
          {updateStatus && (
            <p className="text-xs font-medium text-[#47554E]">{updateStatus}</p>
          )}
        </div>

        {/* Backup Export */}
        <div className="rounded-xl border border-[#DDE3DA] bg-white p-4 space-y-2">
          <h3 className="text-xs font-bold text-[#141E19]">{txt.backupTitle}</h3>
          <p className="text-xs text-[#47554E]">{txt.backupDesc}</p>
          <button
            type="button"
            onClick={onExportDiaryBackup}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#134E3A]/35 bg-[#EEF2EC] px-3.5 text-xs font-bold text-[#134E3A] hover:bg-[#E1E9DF]"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            {txt.backupBtn}
          </button>
        </div>

        {/* GDPR / ZZPL Account Deletion */}
        {isSignedIn ? (
          <div className="rounded-xl border border-red-200 bg-red-50/60 p-4 space-y-2.5">
            <h3 className="flex items-center gap-1.5 text-xs font-bold text-red-900">
              <UserX className="h-4 w-4 shrink-0" aria-hidden="true" />
              {txt.gdprTitle}
            </h3>
            <p className="text-xs text-red-900/80 leading-relaxed">{txt.gdprDesc}</p>
            <div>
              <label
                htmlFor="gdpr-confirm-input"
                className="block text-[11px] font-semibold text-red-900"
              >
                {txt.gdprConfirmPrompt}
              </label>
              <input
                id="gdpr-confirm-input"
                type="text"
                value={confirmInput}
                onChange={(e) => setConfirmInput(e.target.value)}
                placeholder={txt.gdprConfirmWord}
                className="mt-1 min-h-[40px] w-full rounded-xl border border-red-300 bg-white px-3 font-mono text-xs text-[#141E19]"
              />
            </div>
            {deleteError && (
              <p className="text-xs font-semibold text-red-800">{deleteError}</p>
            )}
            <button
              type="button"
              disabled={
                deleting || confirmInput.trim().toUpperCase() !== txt.gdprConfirmWord
              }
              onClick={handleConfirmDelete}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-red-700 px-4 text-xs font-bold text-white hover:bg-red-800 disabled:opacity-45"
            >
              <UserX className="h-3.5 w-3.5" aria-hidden="true" />
              {deleting ? txt.gdprBusy : txt.gdprDeleteBtn}
            </button>
          </div>
        ) : (
          <p className="rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3.5 py-2.5 text-xs text-[#47554E]">
            {txt.guestNote}
          </p>
        )}
      </div>
    </div>
  );
};
