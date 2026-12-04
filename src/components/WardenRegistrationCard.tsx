import React, { useEffect, useMemo, useState } from 'react';
import {
  BadgeCheck,
  Camera,
  CheckCircle2,
  Clock,
  Globe2,
  Mail,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { useEnabledCountries } from '../context/EnabledCountriesContext';
import {
  findCatalogEntry,
  WARDEN_RIVER_CATALOG,
} from '../data/wardenCatalog';
import { SUPER_ADMIN_EMAIL } from '../firebase';
import { useI18n } from '../i18n/I18nContext';
import {
  EntityDelegate,
  FishingAssociation,
  UserMembership,
  WardenDirectoryEntry,
  WardenProfile,
  WardenRole,
} from '../types/fishing';
import { compressImageFile } from '../utils/imageUtils';
import { DelegatesManagerPanel } from './DelegatesManagerPanel';

const CUSTOM_OPTION = '__custom__';

interface WardenRegistrationCardProps {
  activeRiver: string;
  activeCountryCode?: string;
  currentUserId?: string;
  isSignedIn: boolean;
  isAdmin?: boolean;
  onSignIn: () => void;
  wardenProfile: WardenProfile | null;
  wardenDirectory?: WardenDirectoryEntry[];
  associations: FishingAssociation[];
  memberships: UserMembership[];
  onRegisterWardenProfile: (
    profile: Omit<WardenProfile, 'id' | 'ownerId' | 'approvalStatus' | 'createdAtIso'>
  ) => Promise<void>;
  onUpdateWardenDelegates?: (delegates: EntityDelegate[]) => Promise<void>;
  onOpenWardensFieldTab?: () => void;
}

export const WardenRegistrationCard: React.FC<WardenRegistrationCardProps> = ({
  activeRiver,
  activeCountryCode = 'RS',
  currentUserId,
  isSignedIn,
  isAdmin = false,
  onSignIn,
  wardenProfile,
  wardenDirectory = [],
  associations,
  memberships,
  onRegisterWardenProfile,
  onUpdateWardenDelegates,
  onOpenWardensFieldTab,
}) => {
  const { t, c, lang } = useI18n();
  const { enabledCountries, isMultiCountry } = useEnabledCountries();

  const allRiverOptions = useMemo(() => {
    const set = new Set<string>(WARDEN_RIVER_CATALOG.map((r) => r.river));
    if (activeRiver) set.add(activeRiver);
    if (wardenProfile?.river) set.add(wardenProfile.river);
    return Array.from(set);
  }, [activeRiver, wardenProfile?.river]);

  const memberAssocs = useMemo(() => {
    const ids = new Set(memberships.map((m) => m.assocId));
    const mine = associations.filter((a) => ids.has(a.id));
    return mine.length > 0 ? mine : associations;
  }, [associations, memberships]);

  const [isEditing, setIsEditing] = useState(false);
  const [regRole, setRegRole] = useState<WardenRole>(wardenProfile?.role || 'ribocuvar');
  const [regCountryCode, setRegCountryCode] = useState<string>(
    wardenProfile?.countryCode || activeCountryCode || 'RS'
  );
  const [regFullName, setRegFullName] = useState(wardenProfile?.fullName || '');
  const [regServiceName, setRegServiceName] = useState(wardenProfile?.serviceOrAssocName || '');
  const [regAssocId, setRegAssocId] = useState(wardenProfile?.assocId || '');
  const [regSelectedRiver, setRegSelectedRiver] = useState<string>(() => {
    if (wardenProfile?.river) {
      return allRiverOptions.includes(wardenProfile.river) ? wardenProfile.river : CUSTOM_OPTION;
    }
    const cat = findCatalogEntry(activeRiver);
    return cat ? cat.river : allRiverOptions[0] || CUSTOM_OPTION;
  });
  const [regCustomRiver, setRegCustomRiver] = useState(
    wardenProfile?.river && !allRiverOptions.includes(wardenProfile.river)
      ? wardenProfile.river
      : ''
  );

  const regSectorOptions = useMemo<string[]>(() => {
    if (!regSelectedRiver || regSelectedRiver === CUSTOM_OPTION) return [];
    const cat = findCatalogEntry(regSelectedRiver);
    return cat ? cat.revirs : [];
  }, [regSelectedRiver]);

  const [regSelectedSector, setRegSelectedSector] = useState<string>(() => {
    if (wardenProfile?.sector) {
      const cat = findCatalogEntry(wardenProfile.river);
      if (cat && cat.revirs.includes(wardenProfile.sector)) return wardenProfile.sector;
      return CUSTOM_OPTION;
    }
    const cat = findCatalogEntry(activeRiver);
    return cat?.revirs[0] || CUSTOM_OPTION;
  });
  const [regCustomSector, setRegCustomSector] = useState(
    wardenProfile?.sector ? wardenProfile.sector : ''
  );
  const [regPhone, setRegPhone] = useState(wardenProfile?.phone || '');
  const [regBadgeNumber, setRegBadgeNumber] = useState(wardenProfile?.badgeNumber || '');
  const [regPhotoDataUrl, setRegPhotoDataUrl] = useState<string | undefined>(
    wardenProfile?.photoDataUrl
  );
  const [regBadgePhotoDataUrl, setRegBadgePhotoDataUrl] = useState<string | undefined>(
    wardenProfile?.badgePhotoDataUrl
  );
  const [regPhotoBusy, setRegPhotoBusy] = useState(false);
  const [regLegalAccepted, setRegLegalAccepted] = useState(
    Boolean(wardenProfile?.legalDeclarationAccepted)
  );
  const [regSaving, setRegSaving] = useState(false);
  const [regError, setRegError] = useState<string | null>(null);
  const [regSuccess, setRegSuccess] = useState(false);

  useEffect(() => {
    if (!wardenProfile) return;
    setRegRole(wardenProfile.role);
    if (wardenProfile.countryCode) setRegCountryCode(wardenProfile.countryCode);
    setRegFullName(wardenProfile.fullName);
    setRegServiceName(wardenProfile.serviceOrAssocName);
    setRegAssocId(wardenProfile.assocId || '');
    setRegPhone(wardenProfile.phone);
    setRegBadgeNumber(wardenProfile.badgeNumber || '');
    setRegPhotoDataUrl(wardenProfile.photoDataUrl);
    setRegBadgePhotoDataUrl(wardenProfile.badgePhotoDataUrl);
    setRegLegalAccepted(Boolean(wardenProfile.legalDeclarationAccepted));

    if (allRiverOptions.includes(wardenProfile.river)) {
      setRegSelectedRiver(wardenProfile.river);
      setRegCustomRiver('');
      const cat = findCatalogEntry(wardenProfile.river);
      if (cat && cat.revirs.includes(wardenProfile.sector)) {
        setRegSelectedSector(wardenProfile.sector);
        setRegCustomSector('');
      } else {
        setRegSelectedSector(CUSTOM_OPTION);
        setRegCustomSector(wardenProfile.sector);
      }
    } else {
      setRegSelectedRiver(CUSTOM_OPTION);
      setRegCustomRiver(wardenProfile.river);
      setRegSelectedSector(CUSTOM_OPTION);
      setRegCustomSector(wardenProfile.sector);
    }
  }, [wardenProfile, allRiverOptions]);

  useEffect(() => {
    if (!wardenProfile && activeCountryCode) {
      setRegCountryCode(activeCountryCode);
    }
  }, [activeCountryCode, wardenProfile]);

  useEffect(() => {
    if (regSelectedRiver === CUSTOM_OPTION) {
      setRegSelectedSector(CUSTOM_OPTION);
    } else if (
      regSectorOptions.length > 0 &&
      regSelectedSector !== CUSTOM_OPTION &&
      !regSectorOptions.includes(regSelectedSector)
    ) {
      setRegSelectedSector(regSectorOptions[0]);
    }
  }, [regSelectedRiver, regSectorOptions, regSelectedSector]);

  const wardenRejectedCooldownActive = useMemo(() => {
    if (!wardenProfile || wardenProfile.approvalStatus !== 'rejected') return false;
    const rawIso = wardenProfile.updatedAtIso || wardenProfile.createdAtIso;
    const ts = rawIso ? Date.parse(rawIso) : 0;
    return ts > 0 && Date.now() - ts < 7 * 24 * 60 * 60 * 1000;
  }, [wardenProfile]);

  const roleLabels: Record<WardenRole, string> = {
    ribocuvar: c.warden.roleWarden,
    predsednik_udruzenja: c.warden.rolePresident,
  };

  const handlePhotoUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    kind: 'portrait' | 'badge'
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setRegError(null);
    setRegPhotoBusy(true);
    try {
      let dataUrl = await compressImageFile(file, 640, 0.72);
      if (dataUrl.length > 245000) {
        dataUrl = await compressImageFile(file, 480, 0.55);
      }
      if (dataUrl.length > 250000) {
        setRegError('Fotografija je prevelika za obradu. Izaberi manju sliku.');
      } else if (kind === 'portrait') {
        setRegPhotoDataUrl(dataUrl);
      } else {
        setRegBadgePhotoDataUrl(dataUrl);
      }
    } catch {
      setRegError('Nije uspelo učitavanje slike. Pokušaj ponovo.');
    } finally {
      setRegPhotoBusy(false);
      e.target.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegError(null);
    setRegSuccess(false);

    if (!isAdmin && wardenProfile?.approvalStatus === 'suspended') {
      setRegError(
        'Tvoj profil ribočuvara je suspendovan od strane administratora. Izmene nisu dozvoljene.'
      );
      return;
    }
    if (!isAdmin && wardenRejectedCooldownActive) {
      setRegError(
        'Prethodna prijava je odbijena. Zaštita od spama zahteva čekanje od 7 dana pre ponovne izmene.'
      );
      return;
    }
    if (!regLegalAccepted) {
      setRegError('Obavezno je prihvatiti pravnu izjavu ribočuvara pre slanja registracije.');
      return;
    }

    const resolvedRiver =
      regSelectedRiver === CUSTOM_OPTION ? regCustomRiver.trim() : regSelectedRiver.trim();
    const resolvedSector =
      regSelectedSector === CUSTOM_OPTION ? regCustomSector.trim() : regSelectedSector.trim();

    if (regFullName.trim().length < 2) {
      setRegError('Unesi puno ime i prezime.');
      return;
    }
    if (regServiceName.trim().length < 2) {
      setRegError('Unesi naziv ribočuvarske službe ili ribarskog udruženja.');
      return;
    }
    if (!resolvedRiver || !resolvedSector) {
      setRegError('Izaberi ili ručno upiši reku i svoj revir / sektor.');
      return;
    }
    if (regPhone.trim().length < 3) {
      setRegError('Unesi kontakt telefon za proveru od strane administratora.');
      return;
    }

    setRegSaving(true);
    try {
      await onRegisterWardenProfile({
        role: regRole,
        fullName: regFullName.trim().slice(0, 80),
        serviceOrAssocName: regServiceName.trim().slice(0, 100),
        assocId: regRole === 'predsednik_udruzenja' && regAssocId ? regAssocId : undefined,
        countryCode: regCountryCode || 'RS',
        river: resolvedRiver.slice(0, 80),
        sector: resolvedSector.slice(0, 100),
        phone: regPhone.trim().slice(0, 40),
        badgeNumber: regBadgeNumber.trim() ? regBadgeNumber.trim().slice(0, 40) : undefined,
        photoDataUrl: regPhotoDataUrl || undefined,
        badgePhotoDataUrl: regBadgePhotoDataUrl || undefined,
        legalDeclarationAccepted: true,
      });
      setRegSuccess(true);
      setIsEditing(false);
    } catch (err) {
      setRegError(err instanceof Error ? err.message : 'Greška pri slanju registracije ribočuvara.');
    } finally {
      setRegSaving(false);
    }
  };

  if (!isSignedIn) {
    return (
      <div className="flex flex-col gap-3 rounded-xl border border-[#DDE3DA] bg-[#EEF2EC] p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <p className="text-xs font-bold text-[#141E19]">
            Registracija ribočuvarske službe / ribočuvara zahteva prijavu na nalog
          </p>
          <p className="text-xs text-[#47554E]">{c.warden.onlyRegisteredNotice}</p>
        </div>
        <button
          type="button"
          onClick={onSignIn}
          className="min-h-[42px] shrink-0 rounded-xl bg-[#991B1B] px-4 text-xs font-semibold text-white hover:bg-[#7F1D1D]"
        >
          {t.auth.signInWithGoogle}
        </button>
      </div>
    );
  }

  const showForm =
    !wardenProfile ||
    (isEditing && (isAdmin || wardenProfile.approvalStatus !== 'suspended'));

  return (
    <div className="space-y-4">
      {/* Status banner when profile already exists */}
      {wardenProfile && !isEditing && (
        <div
          className={`rounded-xl border p-4 space-y-3 ${
            wardenProfile.approvalStatus === 'approved'
              ? 'border-[#134E3A]/35 bg-[#ECFDF5]/60'
              : wardenProfile.approvalStatus === 'suspended'
                ? 'border-[#374151] bg-[#F3F4F6]'
                : wardenProfile.approvalStatus === 'rejected'
                  ? 'border-[#FCA5A5] bg-[#FEF2F2]'
                  : 'border-[#B45309]/40 bg-[#FEF3C7]/55'
          }`}
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-start gap-2.5">
              {wardenProfile.approvalStatus === 'approved' ? (
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#134E3A]" aria-hidden="true" />
              ) : (
                <Clock
                  className={`mt-0.5 h-5 w-5 shrink-0 ${
                    wardenProfile.approvalStatus === 'suspended'
                      ? 'text-[#374151]'
                      : wardenProfile.approvalStatus === 'rejected'
                        ? 'text-[#991B1B]'
                        : 'text-[#B45309]'
                  }`}
                  aria-hidden="true"
                />
              )}
              <div className="space-y-1 text-xs text-[#141E19]">
                <h3 className="font-display text-sm font-bold">
                  {wardenProfile.approvalStatus === 'approved'
                    ? 'Verifikovana ribočuvarska registracija (Odobreno)'
                    : wardenProfile.approvalStatus === 'suspended'
                      ? 'Nalog ribočuvara je suspendovan'
                      : wardenProfile.approvalStatus === 'rejected'
                        ? 'Registracija nije odobrena od strane administratora'
                        : regSuccess
                          ? 'Registracija je poslata i čeka potvrdu administratora'
                          : 'Tvoja registracija čeka odobrenje administratora'}
                </h3>
                <p className="text-[#47554E]">
                  <strong>{roleLabels[wardenProfile.role]}</strong> · {wardenProfile.fullName}
                  {wardenProfile.badgeNumber ? ` · Značka #${wardenProfile.badgeNumber}` : ''}
                </p>
                <p className="text-[#47554E]">
                  {wardenProfile.serviceOrAssocName} ·{' '}
                  {wardenProfile.countryCode ? `${wardenProfile.countryCode} · ` : ''}
                  {wardenProfile.river} ({wardenProfile.sector})
                </p>
                {wardenProfile.approvalStatus !== 'approved' && (
                  <p className="pt-1 leading-relaxed text-[#47554E]">
                    {wardenProfile.approvalStatus === 'suspended'
                      ? 'Administrator je zaključao ovaj profil zbog zaštite od zloupotreba.'
                      : wardenProfile.approvalStatus === 'rejected'
                        ? wardenRejectedCooldownActive
                          ? `${c.warden.regRejectedBanner} (Zaštita od spama: ponovna izmena je moguća nakon 7 dana.)`
                          : c.warden.regRejectedBanner
                        : c.warden.regPendingBanner}
                  </p>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {wardenProfile.approvalStatus === 'approved' && onOpenWardensFieldTab && (
                <button
                  type="button"
                  onClick={onOpenWardensFieldTab}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#134E3A] px-3.5 text-xs font-semibold text-white hover:bg-[#0F3F2F]"
                >
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  Otvori terenski rad (Ribočuvari) →
                </button>
              )}
              {(isAdmin ||
                (wardenProfile.approvalStatus !== 'suspended' && !wardenRejectedCooldownActive)) && (
                <button
                  type="button"
                  onClick={() => {
                    setRegSuccess(false);
                    setIsEditing(true);
                  }}
                  className="min-h-[38px] rounded-xl border border-[#DDE3DA] bg-white px-3.5 text-xs font-semibold text-[#141E19] hover:bg-[#F7F8F5]"
                >
                  Izmeni podatke registracije
                </button>
              )}
              {wardenProfile.approvalStatus !== 'approved' && (
                <a
                  href={`mailto:${SUPER_ADMIN_EMAIL}?subject=${encodeURIComponent(
                    `Odobrenje ribočuvarske službe (${roleLabels[wardenProfile.role]}): ${wardenProfile.fullName}`
                  )}`}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#B45309] px-3.5 text-xs font-semibold text-white hover:bg-[#92400E]"
                >
                  <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                  Kontaktiraj admina
                </a>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Admin quick note if admin hasn't registered a personal warden profile yet */}
      {isAdmin && !wardenProfile && (
        <div className="rounded-xl border border-[#134E3A]/25 bg-[#EEF2EC] px-3.5 py-2.5 text-xs text-[#141E19]">
          <strong className="text-[#134E3A]">Admin pregled:</strong> Formular za registraciju
          ribočuvarske službe je dostupan na ovom mestu (sve prijave koje pošalju ribočuvari stižu u
          Admin panel na verifikaciju, a prijave sa Admin naloga se odmah odobravaju).
        </div>
      )}

      {/* Registration Form */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="space-y-3.5 rounded-xl border border-[#991B1B]/25 bg-[#F7F8F5] p-4"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2">
              <UserCheck className="h-5 w-5 text-[#991B1B]" aria-hidden="true" />
              <div>
                <h3 className="font-display text-sm font-bold text-[#141E19]">
                  {lang === 'sr'
                    ? 'Registracija ribočuvarske službe / ribočuvara'
                    : c.warden.registerTitle}
                </h3>
                <p className="text-[11px] text-[#5C6B63]">
                  {lang === 'sr'
                    ? 'Za ribočuvare i ovlašćene predstavnike udruženja na revirima. Obavezna verifikacija administratora.'
                    : c.warden.registerSubtitle}
                </p>
              </div>
            </div>
            {wardenProfile && (
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="text-xs font-semibold text-[#5C6B63] hover:text-[#141E19]"
              >
                Otkaži
              </button>
            )}
          </div>

          {regError && (
            <p className="rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] px-3.5 py-2.5 text-xs font-semibold text-[#991B1B]">
              {regError}
            </p>
          )}
          {regSuccess && (
            <p className="rounded-xl border border-[#86EFAC] bg-[#DCFCE7] px-3.5 py-2.5 text-xs font-semibold text-[#166534]">
              Registracija ribočuvarske službe je uspešno sačuvana!
            </p>
          )}

          {/* Role + Country */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <span className="block text-xs font-semibold text-[#47554E]">
                {c.warden.roleLabel} *
              </span>
              <div className="mt-1 grid grid-cols-1 gap-2 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setRegRole('ribocuvar')}
                  className={`min-h-[42px] rounded-xl border px-3 text-xs font-bold transition-colors ${
                    regRole === 'ribocuvar'
                      ? 'border-[#991B1B] bg-[#991B1B] text-white'
                      : 'border-[#DDE3DA] bg-white text-[#47554E]'
                  }`}
                >
                  {c.warden.roleWarden}
                </button>
                <button
                  type="button"
                  onClick={() => setRegRole('predsednik_udruzenja')}
                  className={`min-h-[42px] rounded-xl border px-3 text-xs font-bold transition-colors ${
                    regRole === 'predsednik_udruzenja'
                      ? 'border-[#991B1B] bg-[#991B1B] text-white'
                      : 'border-[#DDE3DA] bg-white text-[#47554E]'
                  }`}
                >
                  {c.warden.rolePresident}
                </button>
              </div>
            </div>

            {isMultiCountry && (
            <div>
              <label
                htmlFor="reg-warden-country"
                className="flex items-center gap-1 text-xs font-semibold text-[#47554E]"
              >
                <Globe2 className="h-3.5 w-3.5 text-[#991B1B]" aria-hidden="true" />
                Država *
              </label>
              <select
                id="reg-warden-country"
                value={regCountryCode}
                onChange={(e) => setRegCountryCode(e.target.value)}
                className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-sm text-[#141E19]"
              >
                {enabledCountries.map((country) => (
                  <option key={country.code} value={country.code}>
                    {country.names[lang] || country.names.en} ({country.code})
                  </option>
                ))}
              </select>
            </div>
            )}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="reg-warden-fullname" className="block text-xs font-semibold text-[#47554E]">
                {c.warden.fullNameLabel}
              </label>
              <input
                id="reg-warden-fullname"
                type="text"
                required
                maxLength={80}
                value={regFullName}
                onChange={(e) => setRegFullName(e.target.value)}
                placeholder={c.warden.fullNamePlaceholder}
                className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-sm text-[#141E19]"
              />
            </div>

            <div>
              <label htmlFor="reg-warden-service" className="block text-xs font-semibold text-[#47554E]">
                {regRole === 'predsednik_udruzenja'
                  ? 'Naziv ribarskog udruženja *'
                  : `${c.warden.serviceNameLabel} *`}
              </label>
              <input
                id="reg-warden-service"
                type="text"
                required
                maxLength={100}
                value={regServiceName}
                onChange={(e) => setRegServiceName(e.target.value)}
                placeholder={
                  regRole === 'predsednik_udruzenja'
                    ? 'npr. USR Dunavac Apatin'
                    : c.warden.serviceNamePlaceholder
                }
                className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-sm text-[#141E19]"
              />
            </div>
          </div>

          {regRole === 'predsednik_udruzenja' && memberAssocs.length > 0 && (
            <div>
              <label htmlFor="reg-warden-assoc" className="block text-xs font-semibold text-[#47554E]">
                {c.warden.selectAssocLabel}
              </label>
              <select
                id="reg-warden-assoc"
                value={regAssocId}
                onChange={(e) => {
                  const id = e.target.value;
                  setRegAssocId(id);
                  const found = memberAssocs.find((a) => a.id === id);
                  if (found) setRegServiceName(found.name);
                }}
                className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-sm text-[#141E19]"
              >
                <option value="">Ručni upis udruženja...</option>
                {memberAssocs.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name} ({a.river} · {a.city})
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="reg-warden-river" className="block text-xs font-semibold text-[#47554E]">
                Reka / voda u nadležnosti *
              </label>
              <select
                id="reg-warden-river"
                value={regSelectedRiver}
                onChange={(e) => setRegSelectedRiver(e.target.value)}
                className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-sm text-[#141E19]"
              >
                {allRiverOptions.map((riv) => (
                  <option key={riv} value={riv}>
                    {riv}
                  </option>
                ))}
                <option value={CUSTOM_OPTION}>Druga reka / voda (unesi ručno)...</option>
              </select>
              {regSelectedRiver === CUSTOM_OPTION && (
                <input
                  type="text"
                  required
                  maxLength={80}
                  value={regCustomRiver}
                  onChange={(e) => setRegCustomRiver(e.target.value)}
                  placeholder="Upiši naziv reke ili jezera"
                  className="mt-2 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-sm text-[#141E19]"
                />
              )}
            </div>

            <div>
              <label htmlFor="reg-warden-sector" className="block text-xs font-semibold text-[#47554E]">
                {c.warden.sectorLabel} *
              </label>
              <select
                id="reg-warden-sector"
                value={regSelectedSector}
                onChange={(e) => setRegSelectedSector(e.target.value)}
                className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-sm text-[#141E19]"
              >
                {regSectorOptions.map((sec) => (
                  <option key={sec} value={sec}>
                    {sec}
                  </option>
                ))}
                <option value={CUSTOM_OPTION}>Drugi revir / sektor (unesi ručno)...</option>
              </select>
              {regSelectedSector === CUSTOM_OPTION && (
                <input
                  type="text"
                  required
                  maxLength={100}
                  value={regCustomSector}
                  onChange={(e) => setRegCustomSector(e.target.value)}
                  placeholder={c.warden.sectorPlaceholder}
                  className="mt-2 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-sm text-[#141E19]"
                />
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="reg-warden-phone" className="block text-xs font-semibold text-[#47554E]">
                {c.warden.phoneLabel}
              </label>
              <input
                id="reg-warden-phone"
                type="tel"
                required
                maxLength={40}
                value={regPhone}
                onChange={(e) => setRegPhone(e.target.value)}
                placeholder="+381 64 123 4567"
                className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-sm text-[#141E19]"
              />
            </div>

            <div>
              <label htmlFor="reg-warden-badge" className="block text-xs font-semibold text-[#47554E]">
                {c.warden.badgeNumberLabel}
              </label>
              <input
                id="reg-warden-badge"
                type="text"
                maxLength={40}
                value={regBadgeNumber}
                onChange={(e) => setRegBadgeNumber(e.target.value)}
                placeholder={c.warden.badgePlaceholder}
                className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-sm text-[#141E19]"
              />
            </div>
          </div>

          {/* Optional Portrait & Badge Photos */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1.5 rounded-xl border border-[#DDE3DA] bg-white p-3">
              <span className="block text-xs font-semibold text-[#47554E]">
                Slika ribočuvara (opciono)
              </span>
              {regPhotoDataUrl ? (
                <div className="flex items-center gap-2.5">
                  <img
                    src={regPhotoDataUrl}
                    alt="Slika ribočuvara"
                    referrerPolicy="no-referrer"
                    className="h-12 w-12 rounded-xl border border-[#DDE3DA] object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => setRegPhotoDataUrl(undefined)}
                    className="min-h-[34px] rounded-lg border border-[#FCA5A5] bg-white px-2.5 text-xs font-semibold text-[#991B1B] hover:bg-[#FEF2F2]"
                  >
                    Ukloni
                  </button>
                </div>
              ) : (
                <label className="inline-flex min-h-[38px] w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-dashed border-[#991B1B]/40 bg-[#F7F8F5] px-3 text-xs font-semibold text-[#991B1B] hover:bg-[#FEF2F2]">
                  <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                  {regPhotoBusy ? 'Obrada...' : 'Dodaj sliku'}
                  <input
                    type="file"
                    accept="image/*"
                    disabled={regPhotoBusy}
                    onChange={(e) => handlePhotoUpload(e, 'portrait')}
                    className="sr-only"
                  />
                </label>
              )}
            </div>

            <div className="space-y-1.5 rounded-xl border border-[#DDE3DA] bg-white p-3">
              <span className="block text-xs font-semibold text-[#47554E]">
                Slika značke / legitimacije (opciono)
              </span>
              {regBadgePhotoDataUrl ? (
                <div className="flex items-center gap-2.5">
                  <img
                    src={regBadgePhotoDataUrl}
                    alt="Slika značke"
                    referrerPolicy="no-referrer"
                    className="h-12 w-16 rounded-xl border border-[#DDE3DA] object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => setRegBadgePhotoDataUrl(undefined)}
                    className="min-h-[34px] rounded-lg border border-[#FCA5A5] bg-white px-2.5 text-xs font-semibold text-[#991B1B] hover:bg-[#FEF2F2]"
                  >
                    Ukloni
                  </button>
                </div>
              ) : (
                <label className="inline-flex min-h-[38px] w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-dashed border-[#991B1B]/40 bg-[#F7F8F5] px-3 text-xs font-semibold text-[#991B1B] hover:bg-[#FEF2F2]">
                  <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  {regPhotoBusy ? 'Obrada...' : 'Dodaj značku'}
                  <input
                    type="file"
                    accept="image/*"
                    disabled={regPhotoBusy}
                    onChange={(e) => handlePhotoUpload(e, 'badge')}
                    className="sr-only"
                  />
                </label>
              )}
            </div>
          </div>

          {/* Mandatory Legal Declaration */}
          <label className="flex items-start gap-2.5 rounded-xl border border-[#991B1B]/30 bg-white p-3 text-xs text-[#141E19] cursor-pointer">
            <input
              type="checkbox"
              checked={regLegalAccepted}
              onChange={(e) => setRegLegalAccepted(e.target.checked)}
              className="mt-0.5 h-4 w-4 accent-[#991B1B]"
            />
            <span className="leading-relaxed">
              <strong>Pravna izjava i krivična/materijalna odgovornost:</strong> Potvrđujem da sam
              ovlašćeni ribočuvar ili predstavnik ribočuvarske službe/udruženja za navedeni revir,
              da su svi podaci tačni i da lažno predstavljanje povlači trajnu zabranu i pravnu
              odgovornost.
            </span>
          </label>

          <button
            type="submit"
            disabled={regSaving || regPhotoBusy}
            className="min-h-[44px] w-full rounded-xl bg-[#991B1B] px-4 text-xs font-bold text-white hover:bg-[#7F1D1D] disabled:opacity-60"
          >
            {regSaving
              ? 'Slanje registracije...'
              : wardenProfile
                ? 'Sačuvaj izmenu registracije'
                : 'Pošalji registraciju ribočuvarske službe na odobrenje'}
          </button>
        </form>
      )}

      {/* Delegates manager right inside Registration Center for approved warden profiles */}
      {wardenProfile &&
        wardenProfile.approvalStatus === 'approved' &&
        currentUserId &&
        wardenProfile.ownerId === currentUserId &&
        onUpdateWardenDelegates && (
          <DelegatesManagerPanel
            entityLabel={`${wardenProfile.fullName} (${wardenProfile.serviceOrAssocName})`}
            ownerUid={currentUserId}
            delegates={wardenProfile.delegates || []}
            availablePermissions={[
              { id: 'patrols', label: 'Uvid i upis patrolne statistike' },
              { id: 'board', label: 'Objava terenskih izveštaja' },
            ]}
            candidates={wardenDirectory
              .filter((w) => w.ownerId && w.ownerId !== currentUserId)
              .map((w) => ({
                uid: w.ownerId,
                displayName: w.fullName,
                subtitle: `${w.serviceOrAssocName} · ${w.river} (${w.sector})`,
              }))}
            allowManualUid
            onSaveDelegates={onUpdateWardenDelegates}
          />
        )}
    </div>
  );
};
