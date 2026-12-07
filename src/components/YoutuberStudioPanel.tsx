import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  Clock,
  ExternalLink,
  Lock,
  Save,
  Send,
  Youtube,
} from 'lucide-react';
import { EUROPEAN_COUNTRIES, getCountryFlag } from '../data/europeanCountries';
import { useI18n } from '../i18n/I18nContext';
import { YoutuberProfile } from '../types/fishing';
import { isValidYoutubeChannelUrl, normalizeYoutubeChannelUrl } from '../utils/billingUtils';
import { compressImageFile } from '../utils/imageUtils';

interface YoutuberStudioPanelProps {
  profile: YoutuberProfile | null;
  onUpdateCard: (patch: {
    channelName: string;
    shortDescription: string;
    countryCode: string;
    logoDataUrl?: string;
  }) => Promise<void>;
  onRequestUrlChange: (newUrl: string) => Promise<void>;
}

const COPY: Record<
  string,
  {
    title: string;
    subtitle: string;
    activeUntil: string;
    permanentLabel: string;
    channelName: string;
    shortDesc: string;
    shortDescPh: string;
    country: string;
    logoLabel: string;
    uploadLogo: string;
    saveBtn: string;
    saving: string;
    savedMsg: string;
    lockedUrlTitle: string;
    lockedUrlHint: string;
    openChannel: string;
    changeUrlToggle: string;
    newUrlLabel: string;
    sendUrlReq: string;
    pendingUrlMsg: string;
    invalidUrl: string;
    warningHeader: string;
    phase2Note: string;
  }
> = {
  sr: {
    title: 'YouTuber Studio — Tvoja kartica za sekciju Pauza',
    subtitle:
      'Ovaj panel vidiš isključivo ti kao odobreni ribolovački YouTuber. Tvoja kartica se automatski prikazuje ribolovcima u izabranoj državi.',
    activeUntil: 'Status aktivan do',
    permanentLabel: 'Trajno aktivan',
    channelName: 'Naziv YouTube kanala',
    shortDesc: 'Kratak opis kanala (jedna linija)',
    shortDescPh: 'npr. Šaranski i feeder ribolov na Dunavu i Tisi — saveti i tereni',
    country: 'Država prikaza',
    logoLabel: 'Mala slika / logo kanala',
    uploadLogo: 'Dodaj / promeni logo',
    saveBtn: 'Sačuvaj izmene kartice',
    saving: 'Čuvam...',
    savedMsg: 'Kartica kanala je uspešno sačuvana i vidljiva u delu za pauzu.',
    lockedUrlTitle: 'Zaključan YouTube link kanala',
    lockedUrlHint:
      'Nakon odobrenja Admina link kanala je zaključan radi zaštite korisnika. Možeš slobodno da menjaš naziv, logo i opis, a za promenu linka pošalji zahtev Adminu.',
    openChannel: 'Otvori kanal',
    changeUrlToggle: 'Zatraži promenu URL linka kanala',
    newUrlLabel: 'Novi zvanični YouTube link (youtube.com ili youtu.be)',
    sendUrlReq: 'Pošalji zahtev Adminu',
    pendingUrlMsg: 'Zahtev za promenu linka čeka odobrenje Admina:',
    invalidUrl: 'Link mora biti isključivo sa zvaničnog domena youtube.com ili youtu.be.',
    warningHeader: 'Evidentirana opomena moderatora',
    phase2Note: 'Faza 1: aktivan prikaz kartice sa linkom. Podrška za embed najnovijeg videa stiže u Fazi 2.',
  },
  en: {
    title: 'YouTuber Studio — Your Break Section Card',
    subtitle:
      'Visible exclusively to approved fishing YouTubers. Your card is automatically shown to anglers in your selected country.',
    activeUntil: 'Status active until',
    permanentLabel: 'Active permanently',
    channelName: 'YouTube Channel Name',
    shortDesc: 'Short one-line description',
    shortDescPh: 'e.g. Carp & feeder fishing on the Danube — tips and spots',
    country: 'Display Country',
    logoLabel: 'Small channel image / logo',
    uploadLogo: 'Upload / change logo',
    saveBtn: 'Save Card Changes',
    saving: 'Saving...',
    savedMsg: 'Your channel card has been saved and is live in the Break section.',
    lockedUrlTitle: 'Locked YouTube Channel URL',
    lockedUrlHint:
      'After Admin approval, your channel URL is locked for user safety. You can edit your name, logo, and description freely; URL changes require Admin re-approval.',
    openChannel: 'Open channel',
    changeUrlToggle: 'Request channel URL change',
    newUrlLabel: 'New official YouTube URL (youtube.com or youtu.be)',
    sendUrlReq: 'Send Request to Admin',
    pendingUrlMsg: 'URL change request awaiting Admin approval:',
    invalidUrl: 'URL must use an official youtube.com or youtu.be domain.',
    warningHeader: 'Recorded Moderator Warning',
    phase2Note: 'Phase 1: active link card. Latest video embed support is prepared for Phase 2.',
  },
  de: {
    title: 'YouTuber Studio — Deine Karte für die Pausen-Sektion',
    subtitle:
      'Nur für freigegebene Angel-YouTuber sichtbar. Deine Karte wird automatisch im gewählten Land angezeigt.',
    activeUntil: 'Status aktiv bis',
    permanentLabel: 'Dauerhaft aktiv',
    channelName: 'Name des YouTube-Kanals',
    shortDesc: 'Kurze einzeilige Beschreibung',
    shortDescPh: 'z. B. Karpfen- und Feederangeln an der Donau',
    country: 'Anzeigeland',
    logoLabel: 'Kleines Kanalbild / Logo',
    uploadLogo: 'Logo hochladen / ändern',
    saveBtn: 'Änderungen speichern',
    saving: 'Speichern...',
    savedMsg: 'Deine Kanalkarte wurde gespeichert.',
    lockedUrlTitle: 'Gesperrte YouTube-Kanal-URL',
    lockedUrlHint:
      'Nach der Admin-Freigabe ist die Kanal-URL zur Sicherheit gesperrt. Für eine URL-Änderung sende eine Anfrage an den Admin.',
    openChannel: 'Kanal öffnen',
    changeUrlToggle: 'URL-Änderung anfragen',
    newUrlLabel: 'Neue offizielle YouTube-URL (youtube.com oder youtu.be)',
    sendUrlReq: 'Anfrage an Admin senden',
    pendingUrlMsg: 'URL-Änderungsanfrage wartet auf Admin-Freigabe:',
    invalidUrl: 'Nur offizielle youtube.com- oder youtu.be-Links sind erlaubt.',
    warningHeader: 'Verwarnung durch Moderator',
    phase2Note: 'Phase 1: Link-Karte aktiv. Video-Embed ist für Phase 2 vorbereitet.',
  },
  hu: {
    title: 'YouTuber Stúdió — Kártyád a Szünet szekcióban',
    subtitle:
      'Kizárólag jóváhagyott horgász YouTuberek számára látható. Kártyád automatikusan megjelenik a választott országban.',
    activeUntil: 'Státusz érvényes eddig',
    permanentLabel: 'Állandóan aktív',
    channelName: 'YouTube csatorna neve',
    shortDesc: 'Rövid egysoros leírás',
    shortDescPh: 'pl. Pontyozás és feeder horgászat a Dunán',
    country: 'Megjelenítési ország',
    logoLabel: 'Kis csatornakép / logó',
    uploadLogo: 'Logó feltöltése / cseréje',
    saveBtn: 'Kártya mentése',
    saving: 'Mentés...',
    savedMsg: 'A csatornakártya sikeresen elmentve.',
    lockedUrlTitle: 'Zárolt YouTube csatorna link',
    lockedUrlHint:
      'Admin jóváhagyás után a csatorna linkje biztonsági okból zárolt. Link módosításhoz küldj kérelmet az Adminnak.',
    openChannel: 'Csatorna megnyitása',
    changeUrlToggle: 'Link módosításának kérése',
    newUrlLabel: 'Új hivatalos YouTube link (youtube.com vagy youtu.be)',
    sendUrlReq: 'Kérelem küldése Adminnak',
    pendingUrlMsg: 'Linkmódosítási kérelem Admin jóváhagyásra vár:',
    invalidUrl: 'Csak hivatalos youtube.com vagy youtu.be link engedélyezett.',
    warningHeader: 'Moderátori figyelmeztetés',
    phase2Note: '1. fázis: aktív linkkártya. Videó beágyazás a 2. fázisban.',
  },
  sk: {
    title: 'YouTuber Štúdio — Tvoja karta pre sekciu Prestávka',
    subtitle:
      'Viditeľné výhradne pre schválených rybárskych YouTuberov. Tvoja karta sa automaticky zobrazuje vo vybranej krajine.',
    activeUntil: 'Status aktívny do',
    permanentLabel: 'Trvalo aktívny',
    channelName: 'Názov YouTube kanála',
    shortDesc: 'Krátky jednoriadkový popis',
    shortDescPh: 'napr. Kaprárina a feeder na Dunaji',
    country: 'Krajina zobrazenia',
    logoLabel: 'Malý obrázok / logo kanála',
    uploadLogo: 'Nahrať / zmeniť logo',
    saveBtn: 'Uložiť zmeny karty',
    saving: 'Ukladám...',
    savedMsg: 'Karta kanála bola úspešne uložená.',
    lockedUrlTitle: 'Uzamknutý odkaz YouTube kanála',
    lockedUrlHint:
      'Po schválení Adminom je odkaz kanála z bezpečnostných dôvodov uzamknutý. Na zmenu odkazu odošli žiadosť Adminovi.',
    openChannel: 'Otvoriť kanál',
    changeUrlToggle: 'Požiadať o zmenu URL odkazu',
    newUrlLabel: 'Nový oficiálny YouTube odkaz (youtube.com alebo youtu.be)',
    sendUrlReq: 'Odoslať žiadosť Adminovi',
    pendingUrlMsg: 'Žiadosť o zmenu odkazu čaká na schválenie Admina:',
    invalidUrl: 'Povolené sú len oficiálne domény youtube.com alebo youtu.be.',
    warningHeader: 'Zaznamenané upozornenie moderátora',
    phase2Note: 'Fáza 1: aktívna karta s odkazom. Embed videa je pripravený pre Fázu 2.',
  },
};

export const YoutuberStudioPanel: React.FC<YoutuberStudioPanelProps> = ({
  profile,
  onUpdateCard,
  onRequestUrlChange,
}) => {
  const { lang } = useI18n();
  const c = COPY[lang] || COPY.en;

  const isActiveValid = Boolean(
    profile &&
      profile.status === 'active' &&
      (!profile.expiresAtMs || profile.expiresAtMs > Date.now())
  );

  const [channelName, setChannelName] = useState(profile?.channelName || '');
  const [shortDescription, setShortDescription] = useState(profile?.shortDescription || '');
  const [countryCode, setCountryCode] = useState(profile?.countryCode || 'RS');
  const [logoDataUrl, setLogoDataUrl] = useState<string | undefined>(profile?.logoDataUrl);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [showUrlChange, setShowUrlChange] = useState(false);
  const [newUrlInput, setNewUrlInput] = useState('');
  const [sendingUrlReq, setSendingUrlReq] = useState(false);

  useEffect(() => {
    if (!profile) return;
    setChannelName(profile.channelName || '');
    setShortDescription(profile.shortDescription || '');
    setCountryCode(profile.countryCode || 'RS');
    setLogoDataUrl(profile.logoDataUrl);
  }, [profile]);

  // Strict visibility guard: completely hidden unless active & non-expired YouTuber
  if (!isActiveValid || !profile) {
    return null;
  }

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageFile(file, 360, 0.8);
      setLogoDataUrl(compressed);
    } catch {
      setError('Slika nije mogla da se obradi.');
    }
  };

  const handleSaveCard = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    if (channelName.trim().length < 2) {
      setError('Unesi naziv YouTube kanala.');
      return;
    }
    setSaving(true);
    try {
      await onUpdateCard({
        channelName: channelName.trim().slice(0, 100),
        shortDescription: shortDescription.trim().slice(0, 140),
        countryCode,
        logoDataUrl,
      });
      setNotice(c.savedMsg);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Greška pri čuvanju.');
    } finally {
      setSaving(false);
    }
  };

  const handleUrlChangeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    const cleaned = normalizeYoutubeChannelUrl(newUrlInput);
    if (!isValidYoutubeChannelUrl(cleaned)) {
      setError(c.invalidUrl);
      return;
    }
    setSendingUrlReq(true);
    try {
      await onRequestUrlChange(cleaned);
      setNewUrlInput('');
      setShowUrlChange(false);
      setNotice(`${c.pendingUrlMsg} ${cleaned}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Greška pri slanju zahteva.');
    } finally {
      setSendingUrlReq(false);
    }
  };

  return (
    <section className="rounded-2xl border border-[#DC2626]/30 bg-white p-5 shadow-xs space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#EEF2EC] pb-4">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FEF2F2] text-[#DC2626]">
            <Youtube className="h-6 w-6" aria-hidden="true" />
          </div>
          <div>
            <h2 className="font-display text-lg font-bold text-[#141E19]">{c.title}</h2>
            <p className="mt-0.5 text-xs text-[#5C6B63]">{c.subtitle}</p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-xl bg-[#ECFDF5] border border-[#134E3A]/20 px-3 py-1.5 text-xs font-bold text-[#134E3A]">
          <Clock className="h-3.5 w-3.5" aria-hidden="true" />
          {profile.expiresAtMs
            ? `${c.activeUntil}: ${new Date(profile.expiresAtMs).toLocaleDateString()}`
            : c.permanentLabel}
        </span>
      </div>

      {(profile.warningsCount || 0) > 0 && (
        <div className="flex items-start gap-2.5 rounded-xl border border-[#F59E0B]/50 bg-[#FFFBEB] p-3.5 text-xs text-[#92400E]">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#D97706]" aria-hidden="true" />
          <div>
            <p className="font-bold">
              {c.warningHeader} ({profile.warningsCount})
            </p>
            {profile.lastWarningReason && (
              <p className="mt-0.5">{profile.lastWarningReason}</p>
            )}
          </div>
        </div>
      )}

      {notice && (
        <div className="flex items-center gap-2 rounded-xl border border-[#134E3A]/30 bg-[#ECFDF5] px-3.5 py-2.5 text-xs font-semibold text-[#134E3A]">
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{notice}</span>
        </div>
      )}
      {error && (
        <div className="rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] px-3.5 py-2.5 text-xs font-semibold text-[#991B1B]">
          {error}
        </div>
      )}

      {/* Editable Card Details */}
      <form onSubmit={handleSaveCard} className="space-y-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-[#DDE3DA] bg-[#F7F8F5]">
            {logoDataUrl ? (
              <img
                src={logoDataUrl}
                alt={channelName || 'Logo'}
                className="h-full w-full object-cover"
              />
            ) : (
              <Youtube className="h-7 w-7 text-[#DC2626]" aria-hidden="true" />
            )}
          </div>
          <div>
            <p className="text-xs font-bold text-[#141E19]">{c.logoLabel}</p>
            <label className="mt-1.5 inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs font-semibold text-[#134E3A] hover:bg-[#EEF2EC]">
              <Camera className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{c.uploadLogo}</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleLogoUpload}
                className="sr-only"
              />
            </label>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-bold text-[#141E19] mb-1">
              {c.channelName} *
            </label>
            <input
              type="text"
              required
              maxLength={100}
              value={channelName}
              onChange={(e) => setChannelName(e.target.value)}
              className="min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-sm text-[#141E19] focus:border-[#134E3A] focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#141E19] mb-1">{c.country}</label>
            <select
              value={countryCode}
              onChange={(e) => setCountryCode(e.target.value)}
              className="min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-sm font-semibold text-[#141E19] focus:border-[#134E3A] focus:bg-white focus:outline-none"
            >
              {EUROPEAN_COUNTRIES.map((country) => (
                <option key={country.code} value={country.code}>
                  {getCountryFlag(country.code)} {country.names[lang] || country.names.en} ({country.code})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-[#141E19] mb-1">{c.shortDesc}</label>
          <input
            type="text"
            maxLength={140}
            value={shortDescription}
            onChange={(e) => setShortDescription(e.target.value)}
            placeholder={c.shortDescPh}
            className="min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-sm text-[#141E19] focus:border-[#134E3A] focus:bg-white focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#134E3A] px-5 text-sm font-bold text-white hover:bg-[#0F3F2F] disabled:opacity-50"
        >
          <Save className="h-4 w-4" aria-hidden="true" />
          {saving ? c.saving : c.saveBtn}
        </button>
      </form>

      {/* Locked YouTube URL Section */}
      <div className="rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] p-4 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[#141E19]">
            <Lock className="h-3.5 w-3.5 text-[#B45309]" aria-hidden="true" />
            {c.lockedUrlTitle}
          </p>
          <a
            href={profile.channelUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs font-bold text-[#134E3A] hover:underline"
          >
            <span>{c.openChannel}</span>
            <ExternalLink className="h-3 w-3" aria-hidden="true" />
          </a>
        </div>
        <div className="rounded-lg border border-[#DDE3DA] bg-white px-3 py-2 font-mono text-xs text-[#36443D] break-all">
          {profile.channelUrl}
        </div>
        <p className="text-[11px] text-[#5C6B63]">{c.lockedUrlHint}</p>

        {profile.pendingChannelUrl && (
          <div className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-900">
            <span className="font-bold">{c.pendingUrlMsg}</span>{' '}
            <span className="font-mono break-all">{profile.pendingChannelUrl}</span>
          </div>
        )}

        <div>
          <button
            type="button"
            onClick={() => setShowUrlChange((v) => !v)}
            className="text-xs font-bold text-[#134E3A] hover:underline"
          >
            {c.changeUrlToggle}
          </button>
          {showUrlChange && (
            <form onSubmit={handleUrlChangeSubmit} className="mt-2.5 flex flex-col gap-2 sm:flex-row">
              <input
                type="url"
                required
                value={newUrlInput}
                onChange={(e) => setNewUrlInput(e.target.value)}
                placeholder="https://www.youtube.com/@novikanal"
                className="min-h-[40px] flex-1 rounded-xl border border-[#DDE3DA] bg-white px-3 text-xs text-[#141E19] focus:border-[#134E3A] focus:outline-none"
              />
              <button
                type="submit"
                disabled={sendingUrlReq}
                className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl bg-[#134E3A] px-4 text-xs font-bold text-white hover:bg-[#0F3F2F] disabled:opacity-50"
              >
                <Send className="h-3.5 w-3.5" aria-hidden="true" />
                {c.sendUrlReq}
              </button>
            </form>
          )}
        </div>
      </div>

      <p className="text-[11px] text-[#5C6B63]">{c.phase2Note}</p>
    </section>
  );
};
