import React, { useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import {
  AlertTriangle,
  BellRing,
  CalendarClock,
  Camera,
  CheckCircle2,
  FileText,
  Globe2,
  KeyRound,
  Loader2,
  QrCode,
  Search,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  UserPlus,
  Users,
} from 'lucide-react';
import { useEnabledCountries } from '../context/EnabledCountriesContext';
import {
  getCountryRegulationDisclaimer,
  getLocalizedRegulation,
  getRegulationsForCountry,
  getRegulationTodayStatus,
  isRegulationActiveNow,
  isRegulationClosedInMonth,
  REGULATION_COUNTRY_OPTIONS,
} from '../data/fishingRegulations';
import { useI18n } from '../i18n/I18nContext';
import { getPhaseBText } from '../i18n/phaseBTranslations';
import { getPhaseGText } from '../i18n/phaseGTranslations';
import { translateSpecies } from '../i18n/translations';
import {
  ExpenseItem,
  FishingAssociation,
  FishingLicense,
  LangRecord,
  UserMembership,
} from '../types/fishing';
import { compressImageFile, getDataUrlMimeType } from '../utils/imageUtils';
import { AssociationMemberCard } from './AssociationMemberCard';
import { OrgChatPanel } from './OrgChatPanel';
import { ParsedQrLicense, QrScannerModal } from './QrScannerModal';

const LICENSE_QR_EXTRA: LangRecord<
  { scanCamera: string; lastQr: string; loadedForm: string }
> = {
  sr: {
    scanCamera: 'Skeniraj QR kamerom',
    lastQr: 'Poslednji očitani QR kod:',
    loadedForm: 'Podaci iz QR koda su učitani u formu. Proveri i klikni Sačuvaj.',
  },
  en: {
    scanCamera: 'Scan QR with Camera',
    lastQr: 'Last scanned QR code:',
    loadedForm: 'QR license data loaded into the form. Review and save.',
  },
  de: {
    scanCamera: 'QR mit Kamera scannen',
    lastQr: 'Zuletzt gescannter QR-Code:',
    loadedForm: 'QR-Lizenzdaten geladen. Bitte prüfen und speichern.',
  },
  sk: {
    scanCamera: 'Skenovať QR kamerou',
    lastQr: 'Posledný naskenovaný QR kód:',
    loadedForm: 'Údaje z QR kódu načítané do formulára.',
  },
  hu: {
    scanCamera: 'QR beolvasása kamerával',
    lastQr: 'Utoljára beolvasott QR-kód:',
    loadedForm: 'QR-engedély adatai betöltve az űrlapba.',
  },
  fr: {
    scanCamera: 'Scanner QR avec caméra',
    lastQr: 'Dernier QR code scanné :',
    loadedForm: 'Données QR chargées dans le formulaire.',
  },
  es: {
    scanCamera: 'Escanear QR con cámara',
    lastQr: 'Último código QR escaneado:',
    loadedForm: 'Datos del QR cargados en el formulario.',
  },
  it: {
    scanCamera: 'Scansiona QR con fotocamera',
    lastQr: 'Ultimo codice QR scansionato:',
    loadedForm: 'Dati QR caricati nel modulo.',
  },
  other: {
    scanCamera: 'Scan QR with Camera',
    lastQr: 'Last scanned QR code:',
    loadedForm: 'QR license data loaded into the form. Review and save.',
  },
};

const REG_EXTRA_COPY: LangRecord<
  {
    countryLabel: string;
    maxSizeLabel: string;
    noMaxSize: string;
    slotLabel: string;
    speciesCol: string;
    sizeCol: string;
    limitCol: string;
    statusCol: string;
  }
> = {
  sr: {
    countryLabel: 'Država propisa',
    maxSizeLabel: 'Maks. mera (C&R)',
    noMaxSize: '—',
    slotLabel: 'Zaštitni prozor / pravilo',
    speciesCol: 'Vrsta ribe',
    sizeCol: 'Mera (cm)',
    limitCol: 'Dnevni limit',
    statusCol: 'Danas',
  },
  en: {
    countryLabel: 'Country law',
    maxSizeLabel: 'Max size (C&R)',
    noMaxSize: '—',
    slotLabel: 'Slot limit / rule',
    speciesCol: 'Species',
    sizeCol: 'Size (cm)',
    limitCol: 'Daily limit',
    statusCol: 'Today',
  },
  de: {
    countryLabel: 'Landesrecht',
    maxSizeLabel: 'Max.-Maß (C&R)',
    noMaxSize: '—',
    slotLabel: 'Entnahmefenster',
    speciesCol: 'Fischart',
    sizeCol: 'Maß (cm)',
    limitCol: 'Tageslimit',
    statusCol: 'Heute',
  },
  sk: {
    countryLabel: 'Štát predpisov',
    maxSizeLabel: 'Max. miera (C&R)',
    noMaxSize: '—',
    slotLabel: 'Ochranné okno',
    speciesCol: 'Druh ryby',
    sizeCol: 'Miera (cm)',
    limitCol: 'Denný limit',
    statusCol: 'Dnes',
  },
  hu: {
    countryLabel: 'Ország szabályzata',
    maxSizeLabel: 'Max. méret (C&R)',
    noMaxSize: '—',
    slotLabel: 'Védelmi ablak',
    speciesCol: 'Halfaj',
    sizeCol: 'Méret (cm)',
    limitCol: 'Napi limit',
    statusCol: 'Ma',
  },
  fr: {
    countryLabel: 'Pays réglementaire',
    maxSizeLabel: 'Taille max (No-Kill)',
    noMaxSize: '—',
    slotLabel: 'Fenêtre de capture',
    speciesCol: 'Espèce',
    sizeCol: 'Taille (cm)',
    limitCol: 'Quota/jour',
    statusCol: 'Aujourd’hui',
  },
  es: {
    countryLabel: 'País normativa',
    maxSizeLabel: 'Talla máx (C&R)',
    noMaxSize: '—',
    slotLabel: 'Ventana de captura',
    speciesCol: 'Especie',
    sizeCol: 'Talla (cm)',
    limitCol: 'Límite diario',
    statusCol: 'Hoy',
  },
  it: {
    countryLabel: 'Paese normativa',
    maxSizeLabel: 'Misura max (C&R)',
    noMaxSize: '—',
    slotLabel: 'Finestra di prelievo',
    speciesCol: 'Specie',
    sizeCol: 'Misura (cm)',
    limitCol: 'Limite/giorno',
    statusCol: 'Oggi',
  },
  other: {
    countryLabel: 'Country law',
    maxSizeLabel: 'Max size (C&R)',
    noMaxSize: '—',
    slotLabel: 'Slot limit / rule',
    speciesCol: 'Species',
    sizeCol: 'Size (cm)',
    limitCol: 'Daily limit',
    statusCol: 'Today',
  },
};

const ROMAN_MONTHS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];

interface LicenseViewProps {
  licenses: FishingLicense[];
  expenses?: ExpenseItem[];
  defaultCountryCode?: string;
  onSaveLicense: (license: Omit<FishingLicense, 'id'>) => Promise<void>;
  onDeleteLicense: (id: string) => void;
  onAddExpense?: (expense: Omit<ExpenseItem, 'id'>) => Promise<void>;
  onDeleteExpense?: (id: string) => void;
  associations?: FishingAssociation[];
  memberships?: UserMembership[];
  currentUserId?: string;
  currentUserName?: string;
  isSignedIn?: boolean;
  isAdmin?: boolean;
  onSignIn?: () => void;
  onJoinAssociation?: (assocId: string, joinCode: string) => Promise<void>;
  onRedeemAssociationInvite?: (
    inviteCode: string
  ) => Promise<{ assocName: string; river: string } | void>;
  onLeaveAssociation?: (assocId: string) => Promise<void>;
}

type LicenseSubTab = 'dozvola' | 'lovostaj';
type RegFilterMode = 'all' | 'closed' | 'permanent' | 'open';

const LicenseQrCode: React.FC<{ license: FishingLicense; caption: string }> = ({
  license,
  caption,
}) => {
  const [qrUrl, setQrUrl] = useState<string>('');

  useEffect(() => {
    const payload = `FISHING LICENSE\nNo: ${license.licenseNumber}\nHolder: ${license.holderName}\nArea: ${license.fishingArea || '-'}\nValid: ${license.validUntil || '-'}`;
    QRCode.toDataURL(payload, {
      width: 180,
      margin: 1,
      color: { dark: '#134E3A', light: '#FFFFFF' },
    })
      .then((url) => setQrUrl(url))
      .catch(() => setQrUrl(''));
  }, [license]);

  if (!qrUrl) return null;

  return (
    <div className="flex flex-col items-center rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] p-3 text-center">
      <img
        src={qrUrl}
        alt={`QR ${license.licenseNumber}`}
        className="h-28 w-28 rounded-lg bg-white p-1"
      />
      <span className="mt-1.5 text-[11px] font-semibold text-[#47554E]">{caption}</span>
    </div>
  );
};

export const LicenseView: React.FC<LicenseViewProps> = ({
  licenses,
  defaultCountryCode = 'RS',
  onSaveLicense,
  onDeleteLicense,
  associations = [],
  memberships = [],
  currentUserId,
  currentUserName = '',
  isSignedIn = false,
  isAdmin = false,
  onSignIn,
  onJoinAssociation,
  onRedeemAssociationInvite,
  onLeaveAssociation,
}) => {
  const { t, lang, locale } = useI18n();
  const { enabledCountrySet, isMultiCountry } = useEnabledCountries();
  const visibleRegCountryOptions = useMemo(() => {
    const filtered = REGULATION_COUNTRY_OPTIONS.filter((opt) =>
      enabledCountrySet.has(opt.code.toUpperCase())
    );
    return filtered.length > 0 ? filtered : REGULATION_COUNTRY_OPTIONS.slice(0, 1);
  }, [enabledCountrySet]);
  const pb = getPhaseBText(lang);
  const pg = getPhaseGText(lang);
  const qrExtra = LICENSE_QR_EXTRA[lang] || LICENSE_QR_EXTRA.en;
  const regExtra = REG_EXTRA_COPY[lang] || REG_EXTRA_COPY.en;
  const [subTab, setSubTab] = useState<LicenseSubTab>('dozvola');

  // Club join & membership state (moved here from Organizacije)
  const approvedAssociations = useMemo(
    () => associations.filter((a) => (a.approvalStatus || 'approved') === 'approved'),
    [associations]
  );
  const [joinAssocId, setJoinAssocId] = useState('');
  const [joinCodeInput, setJoinCodeInput] = useState('');
  const [joiningClub, setJoiningClub] = useState(false);
  const [personalInviteCode, setPersonalInviteCode] = useState('');
  const [redeemingInvite, setRedeemingInvite] = useState(false);
  const [clubMsg, setClubMsg] = useState<string | null>(null);
  const [clubErr, setClubErr] = useState<string | null>(null);

  useEffect(() => {
    if (!joinAssocId && approvedAssociations.length > 0) {
      setJoinAssocId(approvedAssociations[0].id);
    }
  }, [approvedAssociations, joinAssocId]);

  const handleJoinClubSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!onJoinAssociation || !joinAssocId || joinCodeInput.trim().length < 3) return;
    setJoiningClub(true);
    setClubErr(null);
    setClubMsg(null);
    try {
      await onJoinAssociation(joinAssocId, joinCodeInput.trim());
      setJoinCodeInput('');
      setClubMsg(lang === 'sr' ? 'Uspešno si se pridružio udruženju!' : 'Joined association successfully!');
    } catch (err) {
      setClubErr(err instanceof Error ? err.message : 'Greška pri učlanjenju.');
    } finally {
      setJoiningClub(false);
    }
  };

  const handleRedeemInvite = async () => {
    if (!onRedeemAssociationInvite || personalInviteCode.trim().length < 4) return;
    setRedeemingInvite(true);
    setClubErr(null);
    setClubMsg(null);
    try {
      const res = await onRedeemAssociationInvite(personalInviteCode.trim().toUpperCase());
      setPersonalInviteCode('');
      setClubMsg(
        res
          ? lang === 'sr'
            ? `Uspešno učlanjenje u ${res.assocName} (${res.river})!`
            : `Joined ${res.assocName} (${res.river})!`
          : lang === 'sr'
            ? 'Uspešno si se pridružio udruženju putem pozivnog koda!'
            : 'Successfully joined the association with your invite code!'
      );
    } catch (err) {
      setClubErr(err instanceof Error ? err.message : 'Nevažeći pozivni kod.');
    } finally {
      setRedeemingInvite(false);
    }
  };

  const [licenseNumber, setLicenseNumber] = useState('');
  const [holderName, setHolderName] = useState('');
  const [issuer, setIssuer] = useState('');
  const [fishingArea, setFishingArea] = useState('');
  const [category, setCategory] = useState(t.license.defaultCategory);
  const [validUntil, setValidUntil] = useState('31.12.2026');
  const [photoDataUrl, setPhotoDataUrl] = useState<string | undefined>(undefined);
  const [scanning, setScanning] = useState(false);
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [lastScannedQr, setLastScannedQr] = useState<ParsedQrLicense | null>(null);
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [selectedRegCountry, setSelectedRegCountry] = useState<string>(defaultCountryCode || 'RS');
  const [regSearch, setRegSearch] = useState('');
  const [regFilter, setRegFilter] = useState<RegFilterMode>('all');

  useEffect(() => {
    if (visibleRegCountryOptions.length === 0) return;
    const isCurrentValid = visibleRegCountryOptions.some((o) => o.code === selectedRegCountry);
    if (!isCurrentValid) {
      const preferred =
        visibleRegCountryOptions.find((o) => o.code === (defaultCountryCode || 'RS'))?.code ||
        visibleRegCountryOptions[0].code;
      setSelectedRegCountry(preferred);
    }
  }, [visibleRegCountryOptions, selectedRegCountry, defaultCountryCode]);

  const regulationDisclaimer = useMemo(
    () => getCountryRegulationDisclaimer(selectedRegCountry, lang),
    [selectedRegCountry, lang]
  );

  const today = useMemo(() => new Date(), []);
  const currentMonth1to12 = today.getMonth() + 1;
  const todayFormatted = useMemo(
    () =>
      today.toLocaleDateString(locale, {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }),
    [today, locale]
  );

  const parseExpirationInfo = (validUntilVal?: string) => {
    if (!validUntilVal) {
      return {
        daysLeft: null,
        statusText: t.license.expNoDate,
        isExpiringSoon: false,
        isExpired: false,
      };
    }

    let parsedDate: Date | null = null;
    const ddmmyyyy = validUntilVal.trim().match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})\.?$/);
    if (ddmmyyyy) {
      parsedDate = new Date(
        Number(ddmmyyyy[3]),
        Number(ddmmyyyy[2]) - 1,
        Number(ddmmyyyy[1]),
        23,
        59,
        59
      );
    } else {
      const dt = new Date(validUntilVal);
      if (!Number.isNaN(dt.getTime())) {
        parsedDate = dt;
      }
    }

    if (!parsedDate) {
      return {
        daysLeft: null,
        statusText: `${t.license.expValidPrefix} ${validUntilVal}`,
        isExpiringSoon: false,
        isExpired: false,
      };
    }

    const diffDays = Math.ceil((parsedDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
    if (diffDays < 0) {
      return {
        daysLeft: diffDays,
        statusText: `${pb.licenseExpired} (${Math.abs(diffDays)} ${t.license.expDaysWord})`,
        isExpiringSoon: true,
        isExpired: true,
      };
    }
    if (diffDays <= 30) {
      return {
        daysLeft: diffDays,
        statusText: `${pb.licenseExpiresSoon} ${pb.licenseDaysLeft}: ${diffDays} ${t.license.expDaysWord}`,
        isExpiringSoon: true,
        isExpired: false,
      };
    }
    return {
      daysLeft: diffDays,
      statusText: `${pb.licenseDaysLeft}: ${diffDays} ${t.license.expDaysWord}`,
      isExpiringSoon: false,
      isExpired: false,
    };
  };

  // Primary license countdown summary for top banner
  const primaryLicenseStatus = useMemo(() => {
    if (licenses.length === 0) return null;
    const infos = licenses.map((l) => ({
      license: l,
      exp: parseExpirationInfo(l.validUntil),
    }));
    const expired = infos.find((i) => i.exp.isExpired);
    if (expired) return expired;
    const soon = infos.find((i) => i.exp.isExpiringSoon);
    if (soon) return soon;
    return infos[0];
  }, [licenses, lang]);

  const countryRegulations = useMemo(
    () => getRegulationsForCountry(selectedRegCountry),
    [selectedRegCountry]
  );

  const localizedRegulations = useMemo(
    () => countryRegulations.map((r) => getLocalizedRegulation(r, lang)),
    [countryRegulations, lang]
  );

  const regCounts = useMemo(() => {
    let closed = 0;
    let permanent = 0;
    let soon = 0;
    let open = 0;
    for (const r of localizedRegulations) {
      const st = getRegulationTodayStatus(r, today);
      if (st === 'permanent') permanent++;
      else if (st === 'closed') closed++;
      else if (st === 'soon') {
        soon++;
        open++;
      } else open++;
    }
    return { closed, permanent, soon, open, total: localizedRegulations.length };
  }, [localizedRegulations, today]);

  const filteredRegulations = useMemo(() => {
    const q = regSearch.trim().toLowerCase();
    const statusOrder = (st: ReturnType<typeof getRegulationTodayStatus>) => {
      if (st === 'open') return 0;
      if (st === 'soon') return 1;
      if (st === 'closed') return 2;
      return 3; // permanent
    };
    return localizedRegulations
      .filter((r) => {
        const st = getRegulationTodayStatus(r, today);
        if (regFilter === 'closed' && st !== 'closed' && st !== 'permanent') return false;
        if (regFilter === 'permanent' && st !== 'permanent') return false;
        if (regFilter === 'open' && (st === 'closed' || st === 'permanent')) return false;
        if (q) {
          const localizedSp = translateSpecies(r.species, lang).toLowerCase();
          if (!localizedSp.includes(q) && !r.species.toLowerCase().includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        const stA = statusOrder(getRegulationTodayStatus(a, today));
        const stB = statusOrder(getRegulationTodayStatus(b, today));
        if (stA !== stB) return stA - stB;
        return translateSpecies(a.species, lang).localeCompare(
          translateSpecies(b.species, lang),
          locale
        );
      });
  }, [localizedRegulations, regSearch, regFilter, lang, locale, today]);

  const activeClosedCount = useMemo(
    () => countryRegulations.filter((r) => isRegulationActiveNow(r, today)).length,
    [countryRegulations, today]
  );

  const handleScanPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setStatusMessage(null);
    setScanning(true);

    try {
      const compressed = await compressImageFile(file, 840, 0.66, 135000);
      setPhotoDataUrl(compressed);

      const response = await fetch('/api/scan-license', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: compressed,
          mimeType: getDataUrlMimeType(compressed),
          lang,
        }),
      });

      if (!response.ok) {
        const errBody = (await response.json().catch(() => ({}))) as { error?: string };
        setStatusMessage(errBody.error || t.license.scanManualFallback);
        return;
      }

      const extracted = (await response.json()) as {
        licenseNumber?: string;
        holderName?: string;
        issuer?: string;
        fishingArea?: string;
        category?: string;
        validUntil?: string;
      };

      if (extracted.licenseNumber) setLicenseNumber(extracted.licenseNumber);
      if (extracted.holderName) setHolderName(extracted.holderName);
      if (extracted.issuer) setIssuer(extracted.issuer);
      if (extracted.fishingArea) setFishingArea(extracted.fishingArea);
      if (extracted.category) setCategory(extracted.category);
      if (extracted.validUntil) setValidUntil(extracted.validUntil);

      setStatusMessage(t.license.scanSuccess);
    } catch {
      setStatusMessage(t.license.scanOfflineError);
    } finally {
      setScanning(false);
    }
  };

  const handleSubmitLicense = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!licenseNumber.trim() || !holderName.trim()) {
      setError(t.license.errRequiredFields);
      return;
    }

    setSaving(true);
    try {
      await onSaveLicense({
        licenseNumber: licenseNumber.trim().slice(0, 60),
        holderName: holderName.trim().slice(0, 100),
        issuer: issuer.trim().slice(0, 120) || undefined,
        fishingArea: fishingArea.trim().slice(0, 120) || undefined,
        category: category.trim().slice(0, 80) || undefined,
        validUntil: validUntil.trim().slice(0, 40) || undefined,
        photoDataUrl,
      });

      setLicenseNumber('');
      setHolderName('');
      setIssuer('');
      setFishingArea('');
      setPhotoDataUrl(undefined);
      setStatusMessage(t.license.saveSuccess);
    } catch {
      setError(t.license.errSaveLicense);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <section className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#141E19]">{t.license.title}</h1>
          <p className="text-sm text-[#47554E]">{t.license.subtitle}</p>
        </div>

        {/* Clean 2-tab bar (Duplicate Expenses removed — lives exclusively in Dnevnik) */}
        <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-[#DDE3DA] bg-white p-1.5 shadow-sm">
          <button
            type="button"
            onClick={() => setSubTab('dozvola')}
            className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3.5 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
              subTab === 'dozvola'
                ? 'bg-[#134E3A] text-white shadow-sm'
                : 'text-[#36443D] hover:bg-[#EEF2EC]'
            }`}
          >
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            {t.license.tabLicense} ({licenses.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('lovostaj')}
            className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3.5 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
              subTab === 'lovostaj'
                ? 'bg-[#134E3A] text-white shadow-sm'
                : 'text-[#36443D] hover:bg-[#EEF2EC]'
            }`}
          >
            <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />
            {t.license.tabRegulations} ({activeClosedCount} {t.license.activeCountWord})
          </button>
        </div>
      </section>

      {/* Top License Expiration Countdown Banner */}
      {primaryLicenseStatus && (
        <div
          className={`flex flex-col gap-2 rounded-2xl border-2 px-4 py-3 text-xs font-bold sm:flex-row sm:items-center sm:justify-between ${
            primaryLicenseStatus.exp.isExpired
              ? 'border-[#DC2626] bg-[#FEF2F2] text-[#991B1B]'
              : primaryLicenseStatus.exp.isExpiringSoon
                ? 'border-[#D97706] bg-[#FFFBEB] text-[#92400E]'
                : 'border-[#134E3A]/35 bg-[#EEF2EC] text-[#134E3A]'
          }`}
        >
          <div className="flex items-center gap-2.5">
            {primaryLicenseStatus.exp.isExpired ? (
              <ShieldAlert className="h-5 w-5 shrink-0 text-[#DC2626]" aria-hidden="true" />
            ) : (
              <BellRing className="h-5 w-5 shrink-0" aria-hidden="true" />
            )}
            <span>
              {t.license.numPrefix} {primaryLicenseStatus.license.licenseNumber} ·{' '}
              {primaryLicenseStatus.exp.statusText}
            </span>
          </div>
          {primaryLicenseStatus.license.validUntil && (
            <span className="font-mono text-[11px] opacity-90">
              {t.license.validUntilLabel}: {primaryLicenseStatus.license.validUntil}
            </span>
          )}
        </div>
      )}

      {/* SUB-TAB 1: LICENSE & QR */}
      {subTab === 'dozvola' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <section className="space-y-4 lg:col-span-6">
            <h2 className="font-display text-lg font-bold text-[#141E19]">
              {t.license.savedLicensesTitle} ({licenses.length})
            </h2>

            {licenses.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#DDE3DA] bg-white p-6 text-center">
                <FileText className="mx-auto h-9 w-9 text-[#5C6B63]" aria-hidden="true" />
                <p className="mt-2 text-sm font-semibold text-[#141E19]">
                  {t.license.noLicensesTitle}
                </p>
                <p className="mt-1 text-xs text-[#5C6B63]">{t.license.noLicensesSubtitle}</p>
              </div>
            ) : (
              licenses.map((lic) => {
                const exp = parseExpirationInfo(lic.validUntil);
                return (
                  <article
                    key={lic.id}
                    className="overflow-hidden rounded-2xl border border-[#134E3A]/30 bg-white shadow-sm"
                  >
                    <div className="flex items-center justify-between bg-[#134E3A] px-5 py-3.5 text-white">
                      <div className="flex items-center gap-2.5">
                        <ShieldCheck className="h-5 w-5 text-[#F59E0B]" aria-hidden="true" />
                        <div>
                          <p className="text-xs text-[#D7E8DF]">
                            {t.license.digitalLicenseLabel}
                          </p>
                          <p className="font-mono text-base font-bold tabular-nums">
                            {t.license.numPrefix} {lic.licenseNumber}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onDeleteLicense(lic.id)}
                        aria-label={lic.licenseNumber}
                        className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg text-white/80 hover:bg-white/15 hover:text-white"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>

                    <div
                      className={`flex items-center gap-2 px-5 py-2.5 text-xs font-semibold ${
                        exp.isExpired
                          ? 'bg-[#FEE2E2] text-[#991B1B]'
                          : exp.isExpiringSoon
                            ? 'bg-[#FEF3C7] text-[#92400E]'
                            : 'bg-[#EEF2EC] text-[#134E3A]'
                      }`}
                    >
                      <BellRing className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{exp.statusText}</span>
                    </div>

                    <div className="p-5 space-y-4">
                      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                        <dl className="grid flex-1 grid-cols-2 gap-3 text-xs">
                          <div>
                            <dt className="text-[#5C6B63]">{t.license.holderLabel}</dt>
                            <dd className="mt-0.5 text-sm font-bold text-[#141E19]">
                              {lic.holderName}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-[#5C6B63]">{t.license.validUntilLabel}</dt>
                            <dd className="mt-0.5 font-mono text-sm font-semibold text-[#134E3A]">
                              {lic.validUntil || '—'}
                            </dd>
                          </div>
                          {lic.issuer && (
                            <div className="col-span-2">
                              <dt className="text-[#5C6B63]">{t.license.issuerLabel}</dt>
                              <dd className="mt-0.5 font-semibold text-[#141E19]">{lic.issuer}</dd>
                            </div>
                          )}
                          {lic.fishingArea && (
                            <div>
                              <dt className="text-[#5C6B63]">{t.license.fishingAreaLabel}</dt>
                              <dd className="mt-0.5 font-semibold text-[#141E19]">
                                {lic.fishingArea}
                              </dd>
                            </div>
                          )}
                          {lic.category && (
                            <div>
                              <dt className="text-[#5C6B63]">{t.license.categoryLabel}</dt>
                              <dd className="mt-0.5 font-semibold text-[#141E19]">
                                {lic.category}
                              </dd>
                            </div>
                          )}
                        </dl>

                        <LicenseQrCode license={lic} caption={t.license.qrCaption} />
                      </div>

                      {lic.photoDataUrl && (
                        <div className="border-t border-[#EEF2EC] pt-3">
                          <img
                            src={lic.photoDataUrl}
                            alt={lic.licenseNumber}
                            referrerPolicy="no-referrer"
                            className="max-h-64 w-full rounded-xl border border-[#DDE3DA] object-contain bg-[#F7F8F5]"
                          />
                        </div>
                      )}
                    </div>
                  </article>
                );
              })
            )}
          </section>

          <section className="rounded-2xl border border-[#DDE3DA] bg-white p-5 lg:col-span-6 self-start">
            <h2 className="font-display text-lg font-bold text-[#141E19]">
              {t.license.scanOrAddTitle}
            </h2>

            <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setQrModalOpen(true)}
                className="flex min-h-[60px] items-center justify-center gap-2.5 rounded-2xl bg-[#134E3A] px-4 py-3 text-xs sm:text-sm font-semibold text-white transition-colors hover:bg-[#0F3F2F]"
              >
                <QrCode className="h-5 w-5 text-[#F59E0B] shrink-0" aria-hidden="true" />
                <span>{qrExtra.scanCamera}</span>
              </button>

              <label className="flex min-h-[60px] cursor-pointer items-center justify-center gap-2.5 rounded-2xl border-2 border-dashed border-[#134E3A]/40 bg-[#EEF2EC] px-4 py-3 text-xs sm:text-sm font-semibold text-[#134E3A] transition-colors hover:bg-[#E1E9DF]">
                {scanning ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin shrink-0" aria-hidden="true" />
                    <span>{t.license.scanningText}</span>
                  </>
                ) : (
                  <>
                    <Camera className="h-5 w-5 shrink-0" aria-hidden="true" />
                    <span>{t.license.scanBtnText}</span>
                  </>
                )}
                <input
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={handleScanPhoto}
                  disabled={scanning}
                  className="sr-only"
                />
              </label>
            </div>

            {lastScannedQr && (
              <div className="mt-3 rounded-xl border border-[#134E3A]/30 bg-[#EEF2EC]/60 p-3 text-xs space-y-1">
                <p className="font-bold text-[#134E3A]">{qrExtra.lastQr}</p>
                <p className="font-mono text-[#141E19]">
                  {lastScannedQr.licenseNumber || '—'} · {lastScannedQr.holderName || '—'}
                </p>
                <p className="text-[11px] text-[#5C6B63] break-all">{lastScannedQr.rawText}</p>
              </div>
            )}

            {statusMessage && (
              <div className="mt-3 flex items-start gap-2 rounded-xl bg-[#ECFDF5] px-3.5 py-2.5 text-xs font-medium text-[#065F46]">
                <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{statusMessage}</span>
              </div>
            )}

            {error && (
              <div className="mt-3 rounded-xl bg-[#FEE2E2] px-3.5 py-2.5 text-xs font-medium text-[#991B1B]">
                {error}
              </div>
            )}

            {photoDataUrl && (
              <div className="mt-3 overflow-hidden rounded-xl border border-[#DDE3DA]">
                <img
                  src={photoDataUrl}
                  alt="Scanned license"
                  referrerPolicy="no-referrer"
                  className="max-h-44 w-full object-contain bg-[#F7F8F5]"
                />
              </div>
            )}

            <form onSubmit={handleSubmitLicense} className="mt-4 space-y-3">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="lic-number" className="block text-xs font-semibold text-[#47554E]">
                    {t.license.licNumberLabel}
                  </label>
                  <input
                    id="lic-number"
                    type="text"
                    required
                    value={licenseNumber}
                    onChange={(e) => setLicenseNumber(e.target.value)}
                    placeholder={t.license.licNumberPlaceholder}
                    className="mt-1 min-h-[44px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3.5 font-mono text-sm text-[#141E19] focus:border-[#134E3A] focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="lic-valid" className="block text-xs font-semibold text-[#47554E]">
                    {t.license.validUntilInputLabel}
                  </label>
                  <input
                    id="lic-valid"
                    type="text"
                    value={validUntil}
                    onChange={(e) => setValidUntil(e.target.value)}
                    placeholder="31.12.2026"
                    className="mt-1 min-h-[44px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3.5 font-mono text-sm text-[#141E19] focus:border-[#134E3A] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="lic-holder" className="block text-xs font-semibold text-[#47554E]">
                  {t.license.holderInputLabel}
                </label>
                <input
                  id="lic-holder"
                  type="text"
                  required
                  value={holderName}
                  onChange={(e) => setHolderName(e.target.value)}
                  placeholder={t.license.holderPlaceholder}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3.5 text-sm text-[#141E19] focus:border-[#134E3A] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="lic-issuer" className="block text-xs font-semibold text-[#47554E]">
                  {t.license.issuerInputLabel}
                </label>
                <input
                  id="lic-issuer"
                  type="text"
                  value={issuer}
                  onChange={(e) => setIssuer(e.target.value)}
                  placeholder={t.license.issuerPlaceholder}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3.5 text-sm text-[#141E19] focus:border-[#134E3A] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="lic-area" className="block text-xs font-semibold text-[#47554E]">
                    {t.license.areaInputLabel}
                  </label>
                  <input
                    id="lic-area"
                    type="text"
                    value={fishingArea}
                    onChange={(e) => setFishingArea(e.target.value)}
                    placeholder={t.license.areaPlaceholder}
                    className="mt-1 min-h-[44px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3.5 text-sm text-[#141E19] focus:border-[#134E3A] focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="lic-category" className="block text-xs font-semibold text-[#47554E]">
                    {t.license.categoryInputLabel}
                  </label>
                  <input
                    id="lic-category"
                    type="text"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    placeholder={t.license.defaultCategory}
                    className="mt-1 min-h-[44px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3.5 text-sm text-[#141E19] focus:border-[#134E3A] focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={saving}
                className="mt-2 min-h-[48px] w-full rounded-xl bg-[#134E3A] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#0F3F2F] disabled:opacity-60"
              >
                {saving ? t.license.savingLicense : t.license.saveLicense}
              </button>
            </form>
          </section>

          {/* Club Membership, Join-by-Code & Direct Club Chat (Moved from Organizacije) */}
          {(onJoinAssociation || memberships.length > 0) && (
            <section className="lg:col-span-12 rounded-2xl border border-[#DDE3DA] bg-white p-5 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#EEF2EC] pb-3">
                <div>
                  <h2 className="font-display text-lg font-bold text-[#141E19] flex items-center gap-2">
                    <Users className="h-5 w-5 text-[#134E3A]" aria-hidden="true" />
                    {pg.licenseClubsTitle} ({memberships.length})
                  </h2>
                  <p className="mt-0.5 text-xs text-[#5C6B63]">{pg.licenseClubsSubtitle}</p>
                </div>
              </div>

              {!isSignedIn ? (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] p-4">
                  <p className="text-xs text-[#47554E]">{pg.licenseClubsEmpty}</p>
                  {onSignIn && (
                    <button
                      type="button"
                      onClick={onSignIn}
                      className="min-h-[40px] rounded-xl bg-[#134E3A] px-4 text-xs font-bold text-white hover:bg-[#0F3F2F]"
                    >
                      {t.nav.signIn}
                    </button>
                  )}
                </div>
              ) : (
                <div className="space-y-5">
                  {/* Joined Club Cards + Direct Club Chat */}
                  {memberships.length === 0 ? (
                    <p className="rounded-xl border border-dashed border-[#DDE3DA] bg-[#F7F8F5] p-4 text-xs text-[#5C6B63]">
                      {pg.licenseClubsEmpty}
                    </p>
                  ) : (
                    <div className="space-y-4">
                      {memberships.map((mem) => {
                        const assoc = associations.find((a) => a.id === mem.assocId);
                        const isOfficer = Boolean(
                          isAdmin ||
                            mem.role === 'admin' ||
                            (assoc &&
                              currentUserId &&
                              (assoc.ownerId === currentUserId ||
                                assoc.delegateUids?.includes(currentUserId)))
                        );
                        const chatRole = isAdmin
                          ? 'admin'
                          : assoc && currentUserId && assoc.ownerId === currentUserId
                            ? 'owner'
                            : assoc && currentUserId && assoc.delegateUids?.includes(currentUserId)
                              ? 'delegate'
                              : 'member';
                        return (
                          <div
                            key={mem.assocId}
                            className="rounded-2xl border border-[#DDE3DA] bg-[#F7F8F5]/60 p-4 space-y-3"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div>
                                <h3 className="font-display text-sm font-bold text-[#141E19]">
                                  {mem.assocName} · {mem.river}
                                </h3>
                                {assoc && (
                                  <p className="text-[11px] text-[#5C6B63]">
                                    {assoc.city}
                                    {assoc.countryCode ? ` (${assoc.countryCode})` : ''}
                                  </p>
                                )}
                              </div>
                              {onLeaveAssociation && mem.role !== 'admin' && (
                                <button
                                  type="button"
                                  onClick={() => void onLeaveAssociation(mem.assocId)}
                                  className="min-h-[36px] rounded-xl border border-[#FCA5A5] bg-white px-3 text-xs font-semibold text-[#991B1B] hover:bg-[#FEF2F2]"
                                >
                                  {pg.licenseClubsLeaveBtn}
                                </button>
                              )}
                            </div>

                            {currentUserId && (
                              <AssociationMemberCard
                                membership={mem}
                                association={assoc}
                                memberName={currentUserName}
                                userId={currentUserId}
                              />
                            )}

                            {currentUserId && (
                              <OrgChatPanel
                                orgKind="association"
                                orgId={mem.assocId}
                                orgName={mem.assocName}
                                currentUserId={currentUserId}
                                currentUserName={currentUserName}
                                canModerate={isOfficer}
                                authorRole={chatRole}
                                defaultOpen={false}
                              />
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Join by Club Code or Personal 1-Time Invite Code */}
                  {onJoinAssociation && (
                    <form
                      onSubmit={handleJoinClubSubmit}
                      className="space-y-3 rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] p-4"
                    >
                      <div className="flex items-center gap-2">
                        <UserPlus className="h-4 w-4 text-[#134E3A]" aria-hidden="true" />
                        <h3 className="text-sm font-bold text-[#141E19]">
                          {lang === 'sr'
                            ? 'Pridruži se ribolovačkom udruženju'
                            : 'Join a Fishing Association'}
                        </h3>
                      </div>

                      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                        <div>
                          <label htmlFor="lic-join-assoc" className="block text-xs font-semibold text-[#47554E]">
                            {lang === 'sr' ? 'Izaberi udruženje' : 'Select association'}
                          </label>
                          <select
                            id="lic-join-assoc"
                            value={joinAssocId}
                            onChange={(e) => setJoinAssocId(e.target.value)}
                            className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-sm text-[#141E19]"
                          >
                            {approvedAssociations.length === 0 ? (
                              <option value="">
                                {lang === 'sr' ? 'Nema odobrenih udruženja' : 'No approved associations'}
                              </option>
                            ) : (
                              approvedAssociations.map((a) => (
                                <option key={a.id} value={a.id}>
                                  {a.name} — {a.river} ({a.city})
                                </option>
                              ))
                            )}
                          </select>
                        </div>

                        <div>
                          <label htmlFor="lic-join-code" className="block text-xs font-semibold text-[#47554E]">
                            {lang === 'sr' ? 'Pristupni kod udruženja' : 'Club join code'}
                          </label>
                          <input
                            id="lic-join-code"
                            type="text"
                            required
                            value={joinCodeInput}
                            onChange={(e) => setJoinCodeInput(e.target.value)}
                            placeholder="npr. TAMIS2026"
                            className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-base sm:text-sm text-[#141E19]"
                          />
                        </div>

                        <div className="flex items-end">
                          <button
                            type="submit"
                            disabled={joiningClub || approvedAssociations.length === 0}
                            className="min-h-[42px] w-full rounded-xl bg-[#134E3A] px-4 text-xs font-bold text-white hover:bg-[#0F3F2F] disabled:opacity-50"
                          >
                            {joiningClub
                              ? '...'
                              : lang === 'sr'
                                ? 'Pridruži se'
                                : 'Join Club'}
                          </button>
                        </div>
                      </div>

                      {onRedeemAssociationInvite && (
                        <div className="space-y-2 border-t border-[#DDE3DA] pt-3">
                          <div className="flex items-center gap-1.5 text-xs font-bold text-[#134E3A]">
                            <KeyRound className="h-4 w-4" aria-hidden="true" />
                            {lang === 'sr'
                              ? 'Imaš lični jednokratni pozivni kod od predsednika?'
                              : 'Have a personal one-time invite code from your president?'}
                          </div>
                          <div className="flex max-w-md gap-2">
                            <input
                              type="text"
                              maxLength={32}
                              value={personalInviteCode}
                              onChange={(e) => setPersonalInviteCode(e.target.value.toUpperCase())}
                              placeholder="npr. UDR-7492"
                              className="min-h-[42px] flex-1 rounded-xl border border-[#DDE3DA] bg-white px-3 font-mono text-base sm:text-sm uppercase text-[#141E19]"
                            />
                            <button
                              type="button"
                              disabled={redeemingInvite || personalInviteCode.trim().length < 4}
                              onClick={() => void handleRedeemInvite()}
                              className="min-h-[42px] shrink-0 rounded-xl bg-[#B45309] px-3.5 text-xs font-bold text-white hover:bg-[#92400E] disabled:opacity-50"
                            >
                              {redeemingInvite
                                ? '...'
                                : lang === 'sr'
                                  ? 'Iskoristi kod'
                                  : 'Redeem'}
                            </button>
                          </div>
                        </div>
                      )}

                      {clubMsg && (
                        <p className="rounded-xl bg-[#DCFCE7] px-3 py-2 text-xs font-semibold text-[#166534]">
                          {clubMsg}
                        </p>
                      )}
                      {clubErr && (
                        <p className="rounded-xl bg-[#FEE2E2] px-3 py-2 text-xs font-semibold text-[#991B1B]">
                          {clubErr}
                        </p>
                      )}
                    </form>
                  )}
                </div>
              )}
            </section>
          )}
        </div>
      )}

      {/* SUB-TAB 2: CLASSIC 12-MONTH LIVE CLOSED-SEASON MATRIX (34 SPECIES) */}
      {subTab === 'lovostaj' && (
        <section className="space-y-4">
          {/* Header + Country + Search */}
          <div className="rounded-2xl border border-[#DDE3DA] bg-white p-4 space-y-3">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex items-start gap-2.5">
                <CalendarClock className="mt-0.5 h-5 w-5 text-[#134E3A] shrink-0" aria-hidden="true" />
                <div>
                  <h2 className="font-display text-lg font-bold text-[#141E19]">
                    {pb.closedSeasonMatrixTitle}
                  </h2>
                  <p className="text-xs text-[#5C6B63]">
                    {pb.closedSeasonMatrixSubtitle} ({pb.todayColumnLabel}: {todayFormatted})
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {isMultiCountry && visibleRegCountryOptions.length > 1 && (
                <div className="inline-flex items-center gap-1.5 rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-2.5">
                  <Globe2 className="h-3.5 w-3.5 text-[#134E3A]" aria-hidden="true" />
                  <select
                    aria-label={regExtra.countryLabel}
                    value={selectedRegCountry}
                    onChange={(e) => setSelectedRegCountry(e.target.value)}
                    className="min-h-[38px] bg-transparent text-xs font-semibold text-[#141E19] focus:outline-none"
                  >
                    {visibleRegCountryOptions.map((opt) => (
                      <option key={opt.code} value={opt.code}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
                )}

                <div className="relative flex-1 sm:w-52">
                  <Search
                    className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#5C6B63]"
                    aria-hidden="true"
                  />
                  <input
                    type="text"
                    value={regSearch}
                    onChange={(e) => setRegSearch(e.target.value)}
                    placeholder={t.license.regSearchPlaceholder}
                    className="min-h-[38px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] pl-9 pr-3 text-xs text-[#141E19] focus:border-[#134E3A] focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Daily Summary Strip + Status Filter Buttons */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#EEF2EC] pt-3">
              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  [
                    { id: 'all', label: `${pb.filterAllSpecies} (${regCounts.total})` },
                    {
                      id: 'closed',
                      label: `${pb.filterClosedToday} (${regCounts.closed + regCounts.permanent})`,
                    },
                    { id: 'permanent', label: `${pb.filterPermanentBan} (${regCounts.permanent})` },
                    { id: 'open', label: `${pb.filterAllowedToday} (${regCounts.open})` },
                  ] as Array<{ id: RegFilterMode; label: string }>
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setRegFilter(f.id)}
                    className={`min-h-[34px] rounded-xl border px-3 text-xs font-bold transition-colors ${
                      regFilter === f.id
                        ? f.id === 'closed' || f.id === 'permanent'
                          ? 'border-[#DC2626] bg-[#DC2626] text-white'
                          : 'border-[#134E3A] bg-[#134E3A] text-white'
                        : 'border-[#DDE3DA] bg-[#F7F8F5] text-[#36443D] hover:bg-[#EEF2EC]'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-3 text-[11px] font-semibold text-[#47554E]">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-3 w-3 rounded bg-[#7F1D1D]" />
                  {pb.statusPermanentBan}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-3 w-3 rounded bg-[#DC2626]" />
                  {pb.statusClosedNow}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-3 w-3 rounded bg-[#FDE68A] border border-[#D97706]" />
                  {pb.statusSoonClosed}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-3 w-3 rounded bg-[#DCFCE7] border border-[#16A34A]/40" />
                  {pb.statusAllowedNow}
                </span>
              </div>
            </div>

            <div
              className={`flex items-start gap-2 rounded-xl border px-3 py-2 text-[11px] leading-relaxed ${
                regulationDisclaimer.isRegional
                  ? 'border-[#F59E0B]/40 bg-[#FFFBEB] text-[#92400E]'
                  : 'border-[#DDE3DA] bg-[#F7F8F5] text-[#47554E]'
              }`}
            >
              <AlertTriangle
                className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                  regulationDisclaimer.isRegional ? 'text-[#D97706]' : 'text-[#134E3A]'
                }`}
                aria-hidden="true"
              />
              <span>{regulationDisclaimer.text}</span>
            </div>
          </div>

          {/* 12-Month Classic Matrix Table */}
          <div className="overflow-x-auto rounded-2xl border border-[#DDE3DA] bg-white shadow-sm">
            <table className="w-full min-w-[820px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#DDE3DA] bg-[#F7F8F5] text-[11px] font-bold uppercase tracking-wide text-[#47554E]">
                  <th className="sticky left-0 z-10 bg-[#F7F8F5] px-3.5 py-3">
                    {regExtra.speciesCol}
                  </th>
                  <th className="px-2.5 py-3">{regExtra.sizeCol}</th>
                  <th className="px-2.5 py-3">{regExtra.limitCol}</th>
                  <th className="px-2.5 py-3">{regExtra.statusCol}</th>
                  {ROMAN_MONTHS.map((rom, idx) => {
                    const isThisMonth = idx + 1 === currentMonth1to12;
                    return (
                      <th
                        key={rom}
                        className={`px-1 py-2 text-center font-mono ${
                          isThisMonth
                            ? 'bg-[#134E3A] text-white'
                            : 'text-[#47554E]'
                        }`}
                      >
                        <div>{rom}</div>
                        {isThisMonth && (
                          <div className="text-[9px] font-bold tracking-tight opacity-90">
                            {pb.todayColumnLabel}
                          </div>
                        )}
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF2EC]">
                {filteredRegulations.map((reg, rowIdx) => {
                  const status = getRegulationTodayStatus(reg, today);
                  const groupKey =
                    status === 'permanent'
                      ? 'permanent'
                      : status === 'closed'
                        ? 'closed'
                        : 'allowed';
                  const prevReg = rowIdx > 0 ? filteredRegulations[rowIdx - 1] : null;
                  const prevStatus = prevReg ? getRegulationTodayStatus(prevReg, today) : null;
                  const prevGroupKey = !prevStatus
                    ? null
                    : prevStatus === 'permanent'
                      ? 'permanent'
                      : prevStatus === 'closed'
                        ? 'closed'
                        : 'allowed';
                  const showGroupHeader = regFilter === 'all' && groupKey !== prevGroupKey;
                  const isClosedRow = status === 'closed' || status === 'permanent';
                  const rowBorderClass =
                    status === 'permanent'
                      ? 'bg-[#FEF2F2]/80 outline outline-2 -outline-offset-2 outline-[#7F1D1D]'
                      : status === 'closed'
                        ? 'bg-[#FEF2F2]/60 outline outline-2 -outline-offset-2 outline-[#DC2626]'
                        : status === 'soon'
                          ? 'bg-[#FFFBEB]/50'
                          : 'bg-white hover:bg-[#F7F8F5]';

                  const sizeText = reg.minLengthCm
                    ? reg.maxLengthCm
                      ? `${reg.minLengthCm}–${reg.maxLengthCm}`
                      : `${reg.minLengthCm}+`
                    : regExtra.noMaxSize;

                  return (
                    <React.Fragment key={reg.species}>
                      {showGroupHeader && (
                        <tr
                          className={
                            groupKey === 'allowed'
                              ? 'bg-[#DCFCE7]/70 text-[#166534]'
                              : groupKey === 'closed'
                                ? 'bg-[#FEE2E2]/80 text-[#991B1B]'
                                : 'bg-[#7F1D1D]/15 text-[#7F1D1D]'
                          }
                        >
                          <td
                            colSpan={16}
                            className="px-3.5 py-2 text-[11px] font-extrabold uppercase tracking-wide"
                          >
                            {groupKey === 'allowed'
                              ? `${pb.filterAllowedToday} (${regCounts.open})`
                              : groupKey === 'closed'
                                ? `${pb.statusClosedNow} (${regCounts.closed})`
                                : `${pb.statusPermanentBan} (${regCounts.permanent})`}
                          </td>
                        </tr>
                      )}
                      <tr className={rowBorderClass}>
                      <td className="sticky left-0 z-10 bg-inherit px-3.5 py-2.5">
                        <div className="font-bold text-[#141E19]">
                          {translateSpecies(reg.species, lang)}
                        </div>
                        <div className="font-mono text-[10px] text-[#5C6B63]">
                          {reg.closedSeasonText}
                        </div>
                      </td>

                      <td className="px-2.5 py-2.5 font-mono font-semibold tabular-nums text-[#141E19]">
                        {sizeText}
                      </td>

                      <td className="px-2.5 py-2.5 text-[11px] text-[#36443D] max-w-[140px]">
                        {reg.dailyLimitText}
                      </td>

                      <td className="px-2.5 py-2.5 whitespace-nowrap">
                        {status === 'permanent' ? (
                          <span className="inline-flex items-center gap-1 rounded-md bg-[#7F1D1D] px-2 py-0.5 text-[10px] font-bold text-white">
                            <ShieldAlert className="h-3 w-3" aria-hidden="true" />
                            {pb.statusPermanentBan}
                          </span>
                        ) : status === 'closed' ? (
                          <span className="inline-flex items-center gap-1 rounded-md bg-[#DC2626] px-2 py-0.5 text-[10px] font-bold text-white">
                            <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                            {pb.statusClosedNow}
                          </span>
                        ) : status === 'soon' ? (
                          <span className="inline-flex items-center gap-1 rounded-md bg-[#FEF3C7] border border-[#D97706] px-2 py-0.5 text-[10px] font-bold text-[#92400E]">
                            {pb.statusSoonClosed}
                          </span>
                        ) : (
                          <span className="inline-flex items-center rounded-md bg-[#DCFCE7] px-2 py-0.5 text-[10px] font-bold text-[#166534]">
                            {pb.statusAllowedNow}
                          </span>
                        )}
                      </td>

                      {ROMAN_MONTHS.map((rom, idx) => {
                        const m = idx + 1;
                        const isThisMonth = m === currentMonth1to12;
                        const cellState = isRegulationClosedInMonth(reg, m);

                        let cellBg = 'bg-[#DCFCE7]/60 text-[#166534]';
                        let cellMark = '✓';
                        if (cellState === 'permanent') {
                          cellBg = 'bg-[#7F1D1D] text-white';
                          cellMark = '✕';
                        } else if (cellState === 'full') {
                          cellBg = 'bg-[#DC2626] text-white';
                          cellMark = '✕';
                        } else if (cellState === 'partial') {
                          cellBg = 'bg-[#FCA5A5] text-[#7F1D1D]';
                          cellMark = '½';
                        }

                        return (
                          <td
                            key={rom}
                            title={`${translateSpecies(reg.species, lang)} — ${rom}: ${reg.closedSeasonText}`}
                            className={`p-1 text-center ${
                              isThisMonth ? 'ring-2 ring-inset ring-[#134E3A]/60 bg-[#134E3A]/5' : ''
                            }`}
                          >
                            <span
                              className={`inline-flex h-6 w-7 items-center justify-center rounded font-mono text-[10px] font-bold ${cellBg} ${
                                isClosedRow && isThisMonth ? 'ring-2 ring-[#141E19]' : ''
                              }`}
                            >
                              {cellMark}
                            </span>
                          </td>
                        );
                      })}
                      </tr>
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <QrScannerModal
        isOpen={qrModalOpen}
        onClose={() => setQrModalOpen(false)}
        onApplyToForm={(parsed) => {
          setLastScannedQr(parsed);
          if (parsed.licenseNumber) setLicenseNumber(parsed.licenseNumber);
          if (parsed.holderName) setHolderName(parsed.holderName);
          if (parsed.issuer) setIssuer(parsed.issuer);
          if (parsed.fishingArea) setFishingArea(parsed.fishingArea);
          if (parsed.category) setCategory(parsed.category);
          if (parsed.validUntil) setValidUntil(parsed.validUntil);
          setStatusMessage(qrExtra.loadedForm);
        }}
        onSaveDirectly={async (lic) => {
          await onSaveLicense(lic);
          setStatusMessage(t.license.saveSuccess);
        }}
      />
    </div>
  );
};
