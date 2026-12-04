import React, { useEffect, useState } from 'react';
import { Building2, CheckCircle2, Globe2, ShieldCheck, Trophy } from 'lucide-react';
import { useEnabledCountries } from '../context/EnabledCountriesContext';
import { getLocalizedCountryName } from '../data/europeanCountries';
import { getRegionsForCountry, inferRegionFromCity } from '../data/europeanRegions';
import { useI18n } from '../i18n/I18nContext';
import {
  CommercialOrganizerKind,
  CommercialOrganizerProfile,
  NationalFederation,
} from '../types/fishing';

interface NationalFederationFormProps {
  defaultCountryCode?: string;
  isSignedIn: boolean;
  isAdmin?: boolean;
  onSignIn: () => void;
  myFederations?: NationalFederation[];
  onSubmit: (payload: {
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
  }) => Promise<void>;
}

export const NationalFederationForm: React.FC<NationalFederationFormProps> = ({
  defaultCountryCode = 'RS',
  isSignedIn,
  isAdmin = false,
  onSignIn,
  myFederations = [],
  onSubmit,
}) => {
  const { lang } = useI18n();
  const { enabledCountries, isMultiCountry } = useEnabledCountries();
  const isSr = lang === 'sr';

  const [name, setName] = useState('');
  const [acronym, setAcronym] = useState('');
  const [countryCode, setCountryCode] = useState(defaultCountryCode);
  const [region, setRegion] = useState('');
  const [city, setCity] = useState('');
  const [address, setAddress] = useState('');
  const [representativeName, setRepresentativeName] = useState('');
  const [registrationNumber, setRegistrationNumber] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [website, setWebsite] = useState('');
  const [managedZones, setManagedZones] = useState('');
  const [description, setDescription] = useState('');
  const [legalAccepted, setLegalAccepted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (defaultCountryCode) setCountryCode(defaultCountryCode);
  }, [defaultCountryCode]);

  const fedBlockReason = (() => {
    if (isAdmin) return null;
    if (myFederations.some((f) => f.approvalStatus === 'suspended')) {
      return isSr
        ? 'Tvoja registracija nacionalnog saveza je suspendovana od strane administratora. Ponovno slanje nije dozvoljeno.'
        : 'Your national federation registration is suspended by an administrator.';
    }
    if (myFederations.some((f) => f.approvalStatus === 'pending' || f.approvalStatus === 'approved')) {
      return isSr
        ? 'Već imaš podnetu ili odobrenu registraciju nacionalnog saveza (maksimalno 1 po nalogu).'
        : 'You already have a pending or approved national federation registration (max 1 per account).';
    }
    const recentRejected = myFederations.find((f) => {
      if (f.approvalStatus !== 'rejected') return false;
      const ts = f.createdAtIso ? Date.parse(f.createdAtIso) : 0;
      return ts > 0 && Date.now() - ts < 7 * 24 * 60 * 60 * 1000;
    });
    if (recentRejected) {
      return isSr
        ? 'Prethodna prijava je odbijena. Zaštita od spama omogućava novu prijavu nakon 7 dana.'
        : 'Previous submission was rejected. Anti-spam cooldown requires waiting 7 days.';
    }
    return null;
  })();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setStatusMsg(null);
    if (!isSignedIn) {
      onSignIn();
      return;
    }
    if (fedBlockReason) {
      setErrorMsg(fedBlockReason);
      return;
    }
    if (!legalAccepted) {
      setErrorMsg(
        isSr
          ? 'Obavezno je prihvatiti pravnu izjavu pre slanja registracije nacionalnog saveza.'
          : 'You must accept the legal declaration before registering a national federation.'
      );
      return;
    }
    if (
      !name.trim() ||
      !city.trim() ||
      !address.trim() ||
      !representativeName.trim() ||
      !registrationNumber.trim() ||
      !phone.trim() ||
      !email.trim() ||
      !managedZones.trim()
    ) {
      setErrorMsg(isSr ? 'Popuni sva obavezna polja označena zvezdicom (*).' : 'Fill all required fields.');
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit({
        name: name.trim().slice(0, 120),
        acronym: acronym.trim().slice(0, 24) || undefined,
        countryCode: (countryCode || 'RS').slice(0, 8),
        region: region.trim().slice(0, 80) || undefined,
        city: city.trim().slice(0, 80),
        address: address.trim().slice(0, 160),
        representativeName: representativeName.trim().slice(0, 100),
        registrationNumber: registrationNumber.trim().slice(0, 60),
        phone: phone.trim().slice(0, 40),
        email: email.trim().slice(0, 120),
        website: website.trim().slice(0, 200) || undefined,
        managedZones: managedZones.trim().slice(0, 300),
        description: description.trim().slice(0, 400) || undefined,
        legalDeclarationAccepted: true,
      });
      setName('');
      setAcronym('');
      setRegion('');
      setCity('');
      setAddress('');
      setRepresentativeName('');
      setRegistrationNumber('');
      setPhone('');
      setEmail('');
      setWebsite('');
      setManagedZones('');
      setDescription('');
      setLegalAccepted(false);
      setStatusMsg(
        isSr
          ? 'Zahtev za registraciju nacionalnog saveza je poslat na verifikaciju administratoru.'
          : 'National federation registration submitted for administrator verification.'
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : isSr ? 'Greška pri slanju zahteva.' : 'Submission failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3.5 rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] p-4">
      <div className="flex items-start gap-2.5">
        <Globe2 className="mt-0.5 h-5 w-5 shrink-0 text-[#0F766E]" aria-hidden="true" />
        <div>
          <h3 className="text-sm font-bold text-[#141E19]">
            {isSr ? 'Registracija nacionalnog ribolovačkog saveza' : 'Register National Fishing Federation'}
          </h3>
          <p className="text-xs text-[#5C6B63]">
            {isSr
              ? 'Samo zvanično verifikovani nacionalni savezi i asocijacije izlaze u javnom registru nakon provere administratora (100% besplatno).'
              : 'Only officially verified national federations appear in the public directory after admin review (100% free).'}
          </p>
        </div>
      </div>

      {!isSignedIn && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#DDE3DA] bg-white px-3.5 py-2.5 text-xs">
          <span className="text-[#36443D]">
            {isSr ? 'Prijavi se nalogom da bi registrovao nacionalni savez.' : 'Sign in to register a national federation.'}
          </span>
          <button
            type="button"
            onClick={onSignIn}
            className="min-h-[38px] rounded-xl bg-[#134E3A] px-3.5 font-semibold text-white hover:bg-[#0F3F2F]"
          >
            {isSr ? 'Prijava' : 'Sign in'}
          </button>
        </div>
      )}

      {errorMsg && (
        <p className="rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] px-3 py-2 text-xs font-semibold text-[#991B1B]">
          {errorMsg}
        </p>
      )}
      {statusMsg && (
        <p className="rounded-xl border border-[#86EFAC] bg-[#F0FDF4] px-3 py-2 text-xs font-semibold text-[#166534]">
          {statusMsg}
        </p>
      )}

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        <div className="sm:col-span-2">
          <label htmlFor="fed-name" className="block text-xs font-semibold text-[#47554E]">
            {isSr ? 'Zvanični naziv saveza *' : 'Official federation name *'}
          </label>
          <input
            id="fed-name"
            type="text"
            required
            maxLength={120}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={isSr ? 'npr. Savez sportskih ribolovaca Srbije' : 'e.g. National Sport Fishing Federation'}
            className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-sm text-[#141E19]"
          />
        </div>
        <div>
          <label htmlFor="fed-acronym" className="block text-xs font-semibold text-[#47554E]">
            {isSr ? 'Skraćenica (opciono)' : 'Acronym (optional)'}
          </label>
          <input
            id="fed-acronym"
            type="text"
            maxLength={24}
            value={acronym}
            onChange={(e) => setAcronym(e.target.value)}
            placeholder="SSRS / HŠRS"
            className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 font-mono text-sm text-[#141E19]"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        {isMultiCountry && (
        <div>
          <label htmlFor="fed-country" className="block text-xs font-semibold text-[#47554E]">
            {isSr ? 'Država *' : 'Country *'}
          </label>
          <select
            id="fed-country"
            value={countryCode}
            onChange={(e) => {
              setCountryCode(e.target.value);
              setRegion('');
            }}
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
        <div>
          <label htmlFor="fed-region" className="block text-xs font-semibold text-[#47554E]">
            {isSr ? 'Odaberi region' : 'Select region'}
          </label>
          <select
            id="fed-region"
            value={region}
            onChange={(e) => setRegion(e.target.value)}
            className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-sm text-[#141E19]"
          >
            <option value="">
              {isSr ? 'Cela država (nacionalni nivo)' : 'Whole country (national level)'}
            </option>
            {getRegionsForCountry(countryCode).map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="fed-city" className="block text-xs font-semibold text-[#47554E]">
            {isSr ? 'Grad / Sedište *' : 'City / HQ *'}
          </label>
          <input
            id="fed-city"
            type="text"
            required
            maxLength={80}
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-sm text-[#141E19]"
          />
        </div>
        <div>
          <label htmlFor="fed-regno" className="block text-xs font-semibold text-[#47554E]">
            {isSr ? 'Matični / Registarski broj *' : 'Official Registry / Reg. ID *'}
          </label>
          <input
            id="fed-regno"
            type="text"
            required
            maxLength={60}
            value={registrationNumber}
            onChange={(e) => setRegistrationNumber(e.target.value)}
            placeholder={isSr ? 'APR / Reg. br.' : 'Registry number'}
            className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 font-mono text-sm text-[#141E19]"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        <div>
          <label htmlFor="fed-address" className="block text-xs font-semibold text-[#47554E]">
            {isSr ? 'Zvanična adresa sedišta *' : 'Official street address *'}
          </label>
          <input
            id="fed-address"
            type="text"
            required
            maxLength={160}
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-sm text-[#141E19]"
          />
        </div>
        <div>
          <label htmlFor="fed-rep" className="block text-xs font-semibold text-[#47554E]">
            {isSr ? 'Ovlašćeno lice / Predsednik saveza *' : 'Authorized Representative / President *'}
          </label>
          <input
            id="fed-rep"
            type="text"
            required
            maxLength={100}
            value={representativeName}
            onChange={(e) => setRepresentativeName(e.target.value)}
            className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-sm text-[#141E19]"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        <div>
          <label htmlFor="fed-phone" className="block text-xs font-semibold text-[#47554E]">
            {isSr ? 'Zvanični telefon *' : 'Official phone *'}
          </label>
          <input
            id="fed-phone"
            type="tel"
            required
            maxLength={40}
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+381 ..."
            className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 font-mono text-sm text-[#141E19]"
          />
        </div>
        <div>
          <label htmlFor="fed-email" className="block text-xs font-semibold text-[#47554E]">
            {isSr ? 'Zvanični email *' : 'Official email *'}
          </label>
          <input
            id="fed-email"
            type="email"
            required
            maxLength={120}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="office@savez.org"
            className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-sm text-[#141E19]"
          />
        </div>
        <div>
          <label htmlFor="fed-web" className="block text-xs font-semibold text-[#47554E]">
            {isSr ? 'Zvanični sajt (opciono)' : 'Official website (optional)'}
          </label>
          <input
            id="fed-web"
            type="url"
            maxLength={200}
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
            placeholder="https://..."
            className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-sm text-[#141E19]"
          />
        </div>
      </div>

      <div>
        <label htmlFor="fed-zones" className="block text-xs font-semibold text-[#47554E]">
          {isSr ? 'Teritorijalna nadležnost / Ribolovna područja *' : 'Territorial jurisdiction / Managed waters *'}
        </label>
        <input
          id="fed-zones"
          type="text"
          required
          maxLength={300}
          value={managedZones}
          onChange={(e) => setManagedZones(e.target.value)}
          placeholder={isSr ? 'npr. Nacionalna liga, Dunav, Sava, Tisa, regionalni savezi...' : 'e.g. National waters, leagues...'}
          className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-sm text-[#141E19]"
        />
      </div>

      <div>
        <label htmlFor="fed-desc" className="block text-xs font-semibold text-[#47554E]">
          {isSr ? 'Napomena / Informacije za članove i udruženja (opciono)' : 'Notes for members & clubs (optional)'}
        </label>
        <textarea
          id="fed-desc"
          rows={2}
          maxLength={400}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="mt-1 w-full rounded-xl border border-[#DDE3DA] bg-white p-2.5 text-xs text-[#141E19]"
        />
      </div>

      {/* Mandatory Legal Declaration */}
      <label className="flex items-start gap-2.5 rounded-xl border border-[#0F766E]/35 bg-white p-3 text-xs text-[#141E19] cursor-pointer">
        <input
          type="checkbox"
          required
          checked={legalAccepted}
          onChange={(e) => setLegalAccepted(e.target.checked)}
          className="mt-0.5 h-4 w-4 shrink-0 accent-[#0F766E]"
        />
        <span className="leading-relaxed">
          <strong className="inline-flex items-center gap-1 text-[#0F766E]">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            {isSr ? 'Pravna izjava i verifikacija nacionalnog saveza (obavezno):' : 'Legal declaration & verification (required):'}
          </strong>{' '}
          {isSr
            ? 'Pod punom materijalnom, prekršajnom i krivičnom odgovornošću izjavljujem da sam ovlašćeni zastupnik navedenog nacionalnog ribolovačkog saveza, da su matični broj i svi uneti podaci istiniti, te dajem saglasnost za javno objavljivanje zvaničnih kontakt podataka saveza. Svu pravnu odgovornost za tačnost podataka, lažno predstavljanje i aktivnosti saveza snosi podnosilac prijave; aplikacija služi isključivo kao tehnička platforma i zadržava pravo uklanjanja neverifikovanih ili spornih unosa.'
            : 'Under full legal responsibility, I certify that I am an authorized representative of this national federation, all registration details are accurate, and I consent to public display of official contact information. The platform acts strictly as a technical intermediary and reserves the right to remove unverified entries.'}
        </span>
      </label>

      {fedBlockReason && (
        <p className="rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] px-3 py-2 text-xs font-semibold text-[#991B1B]">
          {fedBlockReason}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting || !isSignedIn || Boolean(fedBlockReason)}
        className="min-h-[44px] w-full rounded-xl bg-[#0F766E] px-4 text-xs font-bold text-white hover:bg-[#0D635C] disabled:opacity-55"
      >
        {submitting
          ? isSr
            ? 'Slanje prijave saveza...'
            : 'Submitting federation...'
          : isSr
            ? 'Pošalji registraciju nacionalnog saveza na odobrenje'
            : 'Submit national federation for verification'}
      </button>

      {myFederations.length > 0 && (
        <div className="space-y-1.5 border-t border-[#DDE3DA] pt-2.5">
          {myFederations.map((f) => (
            <p
              key={f.id}
              className={`rounded-lg px-3 py-1.5 text-[11px] font-semibold ${
                f.approvalStatus === 'approved'
                  ? 'bg-[#DCFCE7] text-[#166534]'
                  : f.approvalStatus === 'suspended'
                    ? 'bg-[#374151] text-white'
                    : f.approvalStatus === 'rejected'
                      ? 'bg-[#FEE2E2] text-[#991B1B]'
                      : 'bg-[#FEF3C7] text-[#92400E]'
              }`}
            >
              {f.name} ({f.countryCode}):{' '}
              {f.approvalStatus === 'approved'
                ? isSr
                  ? 'Odobren i javno vidljiv'
                  : 'Approved'
                : f.approvalStatus === 'suspended'
                  ? isSr
                    ? 'Suspendovano — nalog zaključan od strane administratora'
                    : 'Suspended by administrator'
                  : f.approvalStatus === 'rejected'
                    ? isSr
                      ? 'Odbijen'
                      : 'Rejected'
                    : isSr
                      ? 'Čeka odobrenje administratora'
                      : 'Pending admin verification'}
            </p>
          ))}
        </div>
      )}
    </form>
  );
};

interface CommercialOrganizerFormProps {
  defaultCountryCode?: string;
  isSignedIn: boolean;
  isAdmin?: boolean;
  onSignIn: () => void;
  myOrganizers?: CommercialOrganizerProfile[];
  onSubmit: (payload: {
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
  }) => Promise<void>;
}

export const CommercialOrganizerForm: React.FC<CommercialOrganizerFormProps> = ({
  defaultCountryCode = 'RS',
  isSignedIn,
  isAdmin = false,
  onSignIn,
  myOrganizers = [],
  onSubmit,
}) => {
  const { lang } = useI18n();
  const { enabledCountries, isMultiCountry } = useEnabledCountries();
  const isSr = lang === 'sr';

  const [organizationName, setOrganizationName] = useState('');
  const [organizerKind, setOrganizerKind] = useState<CommercialOrganizerKind>('oba');
  const [contactPerson, setContactPerson] = useState('');
  const [waterName, setWaterName] = useState('');
  const [countryCode, setCountryCode] = useState(defaultCountryCode);
  const [region, setRegion] = useState('');
  const [city, setCity] = useState('');
  const [address, setAddress] = useState('');
  const [registrationNumber, setRegistrationNumber] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [website, setWebsite] = useState('');
  const [description, setDescription] = useState('');
  const [legalAccepted, setLegalAccepted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (defaultCountryCode) setCountryCode(defaultCountryCode);
  }, [defaultCountryCode]);

  const orgBlockReason = (() => {
    if (isAdmin) return null;
    if (myOrganizers.some((o) => o.approvalStatus === 'suspended')) {
      return isSr
        ? 'Tvoj profil organizatora je suspendovan od strane administratora. Ponovno slanje nije dozvoljeno.'
        : 'Your organizer profile is suspended by an administrator.';
    }
    if (myOrganizers.some((o) => o.approvalStatus === 'pending' || o.approvalStatus === 'approved')) {
      return isSr
        ? 'Već imaš podnetu ili odobrenu registraciju komercijalnog organizatora (maksimalno 1 po nalogu).'
        : 'You already have a pending or approved commercial organizer registration (max 1 per account).';
    }
    const recentRejected = myOrganizers.find((o) => {
      if (o.approvalStatus !== 'rejected') return false;
      const rawIso = o.updatedAtIso || o.createdAtIso;
      const ts = rawIso ? Date.parse(rawIso) : 0;
      return ts > 0 && Date.now() - ts < 7 * 24 * 60 * 60 * 1000;
    });
    if (recentRejected) {
      return isSr
        ? 'Prethodna prijava organizatora je odbijena. Zaštita od spama zahteva čekanje od 7 dana pre ponovnog slanja.'
        : 'Previous organizer submission was rejected. Anti-spam cooldown requires waiting 7 days.';
    }
    return null;
  })();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setStatusMsg(null);
    if (!isSignedIn) {
      onSignIn();
      return;
    }
    if (orgBlockReason) {
      setErrorMsg(orgBlockReason);
      return;
    }
    if (!legalAccepted) {
      setErrorMsg(
        isSr
          ? 'Obavezno je prihvatiti pravnu izjavu pre registracije organizatora.'
          : 'You must accept the legal declaration before registering as an organizer.'
      );
      return;
    }
    if (
      !organizationName.trim() ||
      !contactPerson.trim() ||
      !waterName.trim() ||
      !city.trim() ||
      !address.trim() ||
      !phone.trim() ||
      !email.trim()
    ) {
      setErrorMsg(isSr ? 'Popuni sva obavezna polja označena zvezdicom (*).' : 'Fill all required fields.');
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit({
        organizationName: organizationName.trim().slice(0, 120),
        organizerKind,
        contactPerson: contactPerson.trim().slice(0, 100),
        waterName: waterName.trim().slice(0, 100),
        countryCode: (countryCode || 'RS').slice(0, 8),
        region:
          (region.trim() || inferRegionFromCity(city, countryCode) || '').slice(0, 80) || undefined,
        city: city.trim().slice(0, 80),
        address: address.trim().slice(0, 160),
        registrationNumber: registrationNumber.trim().slice(0, 60) || undefined,
        phone: phone.trim().slice(0, 40),
        email: email.trim().slice(0, 120),
        website: website.trim().slice(0, 200) || undefined,
        description: description.trim().slice(0, 400) || undefined,
        legalDeclarationAccepted: true,
      });
      setOrganizationName('');
      setContactPerson('');
      setWaterName('');
      setRegion('');
      setCity('');
      setAddress('');
      setRegistrationNumber('');
      setPhone('');
      setEmail('');
      setWebsite('');
      setDescription('');
      setLegalAccepted(false);
      setStatusMsg(
        isSr
          ? 'Prijava organizatora komercijalnog revira/kupova je poslata na odobrenje administratoru.'
          : 'Commercial organizer registration submitted for admin verification.'
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : isSr ? 'Greška pri slanju zahteva.' : 'Submission failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3.5 rounded-xl border border-[#F59E0B]/40 bg-[#FFFDF7] p-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-2.5">
          <Building2 className="mt-0.5 h-5 w-5 shrink-0 text-[#B45309]" aria-hidden="true" />
          <div>
            <h3 className="text-sm font-bold text-[#141E19]">
              {isSr
                ? 'Registracija organizatora — komercijalni reviri i kupovi'
                : 'Organizer Registration — Commercial Waters & Cups'}
            </h3>
            <p className="text-xs text-[#5C6B63]">
              {isSr
                ? 'Za vlasnike i upravitelje privrednih jezera, revira i organizatore komercijalnih kupova. Verifikovani organizatori dobijaju oznaku poverenja.'
                : 'For commercial lake/revir managers and cup organizers. Verified organizers receive a trust badge.'}
            </p>
          </div>
        </div>
        <span className="inline-flex shrink-0 items-center gap-1 rounded-md border border-[#F59E0B]/50 bg-[#FEF3C7] px-2.5 py-1 text-[11px] font-bold text-[#92400E] whitespace-nowrap">
          <Trophy className="h-3 w-3" aria-hidden="true" />
          {isSr ? 'DEMO VERZIJA · Besplatno tokom testiranja' : 'DEMO · Free during testing'}
        </span>
      </div>

      {!isSignedIn && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#DDE3DA] bg-white px-3.5 py-2.5 text-xs">
          <span className="text-[#36443D]">
            {isSr ? 'Prijavi se nalogom da bi registrovao organizatora / revir.' : 'Sign in to register an organizer.'}
          </span>
          <button
            type="button"
            onClick={onSignIn}
            className="min-h-[38px] rounded-xl bg-[#134E3A] px-3.5 font-semibold text-white hover:bg-[#0F3F2F]"
          >
            {isSr ? 'Prijava' : 'Sign in'}
          </button>
        </div>
      )}

      {errorMsg && (
        <p className="rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] px-3 py-2 text-xs font-semibold text-[#991B1B]">
          {errorMsg}
        </p>
      )}
      {statusMsg && (
        <p className="rounded-xl border border-[#86EFAC] bg-[#F0FDF4] px-3 py-2 text-xs font-semibold text-[#166534]">
          {statusMsg}
        </p>
      )}

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        <div>
          <label htmlFor="org-kind" className="block text-xs font-semibold text-[#47554E]">
            {isSr ? 'Vrsta registracije *' : 'Registration type *'}
          </label>
          <select
            id="org-kind"
            value={organizerKind}
            onChange={(e) => setOrganizerKind(e.target.value as CommercialOrganizerKind)}
            className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-sm text-[#141E19]"
          >
            <option value="oba">
              {isSr ? 'Komercijalni revir + Organizator kupova' : 'Commercial Water + Cup Organizer'}
            </option>
            <option value="komercijalni_revir">
              {isSr ? 'Komercijalni revir / Privredno jezero' : 'Commercial Water / Private Lake'}
            </option>
            <option value="organizator_kupova">
              {isSr ? 'Organizator komercijalnih kupova' : 'Commercial Cup Organizer'}
            </option>
          </select>
        </div>
        <div>
          <label htmlFor="org-name" className="block text-xs font-semibold text-[#47554E]">
            {isSr ? 'Naziv firme / organizatora *' : 'Company / Organizer name *'}
          </label>
          <input
            id="org-name"
            type="text"
            required
            maxLength={120}
            value={organizationName}
            onChange={(e) => setOrganizationName(e.target.value)}
            placeholder={isSr ? 'npr. Ribnjak Mika Alas DOO' : 'e.g. Carp Lake Resort'}
            className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-sm text-[#141E19]"
          />
        </div>
        <div>
          <label htmlFor="org-water" className="block text-xs font-semibold text-[#47554E]">
            {isSr ? 'Naziv jezera / revira *' : 'Lake / Water name *'}
          </label>
          <input
            id="org-water"
            type="text"
            required
            maxLength={100}
            value={waterName}
            onChange={(e) => setWaterName(e.target.value)}
            placeholder={isSr ? 'npr. Jezero Pelagićevo / Revir...' : 'e.g. Lake Emerald'}
            className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-sm text-[#141E19]"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label htmlFor="org-person" className="block text-xs font-semibold text-[#47554E]">
            {isSr ? 'Ovlašćeno lice / Kontakt osoba *' : 'Authorized contact person *'}
          </label>
          <input
            id="org-person"
            type="text"
            required
            maxLength={100}
            value={contactPerson}
            onChange={(e) => setContactPerson(e.target.value)}
            className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-sm text-[#141E19]"
          />
        </div>
        {isMultiCountry && (
        <div>
          <label htmlFor="org-country" className="block text-xs font-semibold text-[#47554E]">
            {isSr ? 'Država *' : 'Country *'}
          </label>
          <select
            id="org-country"
            value={countryCode}
            onChange={(e) => {
              setCountryCode(e.target.value);
              setRegion('');
            }}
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
        <div>
          <label htmlFor="org-region" className="block text-xs font-semibold text-[#47554E]">
            {isSr ? 'Odaberi region' : 'Select region'}
          </label>
          <select
            id="org-region"
            value={region}
            onChange={(e) => setRegion(e.target.value)}
            className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-sm text-[#141E19]"
          >
            <option value="">
              {isSr ? 'Automatski po gradu / bez regiona' : 'Auto by city / none'}
            </option>
            {getRegionsForCountry(countryCode).map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="org-city" className="block text-xs font-semibold text-[#47554E]">
            {isSr ? 'Mesto / Grad *' : 'City *'}
          </label>
          <input
            id="org-city"
            type="text"
            required
            maxLength={80}
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-sm text-[#141E19]"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        <div>
          <label htmlFor="org-address" className="block text-xs font-semibold text-[#47554E]">
            {isSr ? 'Adresa revira / sedišta *' : 'Water / HQ address *'}
          </label>
          <input
            id="org-address"
            type="text"
            required
            maxLength={160}
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-sm text-[#141E19]"
          />
        </div>
        <div>
          <label htmlFor="org-reg" className="block text-xs font-semibold text-[#47554E]">
            {isSr ? 'PIB / Matični broj (opciono)' : 'Tax / Reg. ID (optional)'}
          </label>
          <input
            id="org-reg"
            type="text"
            maxLength={60}
            value={registrationNumber}
            onChange={(e) => setRegistrationNumber(e.target.value)}
            className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 font-mono text-sm text-[#141E19]"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        <div>
          <label htmlFor="org-phone" className="block text-xs font-semibold text-[#47554E]">
            {isSr ? 'Kontakt telefon *' : 'Phone *'}
          </label>
          <input
            id="org-phone"
            type="tel"
            required
            maxLength={40}
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+381 ..."
            className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 font-mono text-sm text-[#141E19]"
          />
        </div>
        <div>
          <label htmlFor="org-email" className="block text-xs font-semibold text-[#47554E]">
            {isSr ? 'Email adresa *' : 'Email *'}
          </label>
          <input
            id="org-email"
            type="email"
            required
            maxLength={120}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="info@revir.rs"
            className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-sm text-[#141E19]"
          />
        </div>
        <div>
          <label htmlFor="org-web" className="block text-xs font-semibold text-[#47554E]">
            {isSr ? 'Sajt / FB stranica (opciono)' : 'Website / Social (optional)'}
          </label>
          <input
            id="org-web"
            type="url"
            maxLength={200}
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
            placeholder="https://..."
            className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-sm text-[#141E19]"
          />
        </div>
      </div>

      <div>
        <label htmlFor="org-desc" className="block text-xs font-semibold text-[#47554E]">
          {isSr ? 'Opis revira, kapacitet boksova i vrste ribe (opciono)' : 'Water details, pegs & fish species (optional)'}
        </label>
        <textarea
          id="org-desc"
          rows={2}
          maxLength={400}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="mt-1 w-full rounded-xl border border-[#DDE3DA] bg-white p-2.5 text-xs text-[#141E19]"
        />
      </div>

      {/* Mandatory Legal Declaration */}
      <label className="flex items-start gap-2.5 rounded-xl border border-[#F59E0B]/45 bg-white p-3 text-xs text-[#141E19] cursor-pointer">
        <input
          type="checkbox"
          required
          checked={legalAccepted}
          onChange={(e) => setLegalAccepted(e.target.checked)}
          className="mt-0.5 h-4 w-4 shrink-0 accent-[#B45309]"
        />
        <span className="leading-relaxed">
          <strong className="inline-flex items-center gap-1 text-[#92400E]">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            {isSr ? 'Pravna izjava i zaštita platforme (obavezno):' : 'Legal declaration & platform protection (required):'}
          </strong>{' '}
          {isSr
            ? 'Pod punom materijalnom i krivičnom odgovornošću potvrđujem da sam ovlašćeni upravitelj/organizator navedenog komercijalnog revira ili kupova, da poslujem u skladu sa važećim propisima o ribarstvu i poreskim zakonima, te da preuzimam isključivu odgovornost za bezbednost učesnika, prikupljanje kotizacija, isplatu nagrada i tačnost objavljenih podataka. Aplikacija je tehnički posrednik u DEMO fazi i ne snosi odgovornost za eventualne sporove između organizatora i takmičara.'
            : 'Under full legal responsibility, I certify that I am the authorized operator/organizer of this commercial water or cup series, operate in compliance with fisheries and tax laws, and take sole responsibility for participant safety, entry fees, and prizes. The platform acts strictly as a technical intermediary.'}
        </span>
      </label>

      {orgBlockReason && (
        <p className="rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] px-3 py-2 text-xs font-semibold text-[#991B1B]">
          {orgBlockReason}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting || !isSignedIn || Boolean(orgBlockReason)}
        className="min-h-[44px] w-full rounded-xl bg-[#B45309] px-4 text-xs font-bold text-white hover:bg-[#92400E] disabled:opacity-55"
      >
        {submitting
          ? isSr
            ? 'Slanje registracije...'
            : 'Submitting...'
          : isSr
            ? 'Pošalji registraciju organizatora na verifikaciju (DEMO)'
            : 'Submit organizer registration for verification (DEMO)'}
      </button>

      {myOrganizers.length > 0 && (
        <div className="space-y-1.5 border-t border-[#F59E0B]/30 pt-2.5">
          {myOrganizers.map((o) => (
            <p
              key={o.id}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[11px] font-semibold ${
                o.approvalStatus === 'approved'
                  ? 'bg-[#DCFCE7] text-[#166534]'
                  : o.approvalStatus === 'suspended'
                    ? 'bg-[#374151] text-white'
                    : o.approvalStatus === 'rejected'
                      ? 'bg-[#FEE2E2] text-[#991B1B]'
                      : 'bg-[#FEF3C7] text-[#92400E]'
              }`}
            >
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>
                {o.organizationName} ({o.waterName}):{' '}
                {o.approvalStatus === 'approved'
                  ? isSr
                    ? 'Verifikovan organizator'
                    : 'Verified organizer'
                  : o.approvalStatus === 'suspended'
                    ? isSr
                      ? 'Suspendovano — nalog zaključan od strane administratora'
                      : 'Suspended by administrator'
                    : o.approvalStatus === 'rejected'
                      ? isSr
                        ? 'Odbijen'
                        : 'Rejected'
                      : isSr
                        ? 'Čeka odobrenje administratora'
                        : 'Pending admin verification'}
              </span>
            </p>
          ))}
        </div>
      )}
    </form>
  );
};
