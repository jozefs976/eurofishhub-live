import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Bell,
  BellOff,
  Building2,
  CheckCircle2,
  Coffee,
  ExternalLink,
  Flag,
  PauseCircle,
  PlayCircle,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Store,
  Tag,
  Users,
  Utensils,
  Volume2,
  VolumeX,
  Waves,
  X,
  Youtube,
} from 'lucide-react';
import { getCountryFlag } from '../data/europeanCountries';
import { useI18n } from '../i18n/I18nContext';
import { getPhaseCText } from '../i18n/phaseCTranslations';
import {
  AssociationPost,
  ClassifiedAd,
  FeedingLog,
  ForumPost,
  ForumRoom,
  MoonPhaseInfo,
  NotificationPrefs,
  RiverReport,
  RiverStation,
  TackleShop,
  WardenReport,
  YoutuberProfile,
} from '../types/fishing';
import {
  AlertSettings,
  DEFAULT_ALERT_SETTINGS,
  getBrowserNotificationPermission,
  getPauseStatusLabel,
  isAlertsPaused,
  playAlertSound,
  requestBrowserNotificationPermission,
} from '../utils/alertAudio';

interface BreakDigestModalProps {
  isOpen: boolean;
  onClose: () => void;
  station: RiverStation;
  moon: MoonPhaseInfo;
  wardenReports: WardenReport[];
  anglerReports: RiverReport[];
  shops: TackleShop[];
  associationPosts: AssociationPost[];
  forumPosts?: ForumPost[];
  userAssocIds?: string[];
  onJumpToForumRoom?: (room: ForumRoom) => void;
  feedings: FeedingLog[];
  notificationPrefs: NotificationPrefs;
  onToggleNotificationPref?: (key: keyof NotificationPrefs) => void;
  alertSettings?: AlertSettings;
  onUpdateAlertSettings?: (patch: Partial<AlertSettings>) => void;
  classifiedAds?: ClassifiedAd[];
  onJumpToClassifieds?: () => void;
  activeCountryCode?: string;
  youtubers?: YoutuberProfile[];
  isSignedIn?: boolean;
  onReportYoutuber?: (yt: YoutuberProfile, reason: string) => Promise<void>;
}

function isSameToday(isoOrDate?: string): boolean {
  if (!isoOrDate) return true;
  const today = new Date().toISOString().slice(0, 10);
  if (isoOrDate.startsWith(today)) return true;
  const parsed = new Date(isoOrDate);
  if (Number.isNaN(parsed.getTime())) return true;
  return parsed.toISOString().slice(0, 10) === today;
}

export const BreakDigestModal: React.FC<BreakDigestModalProps> = ({
  isOpen,
  onClose,
  station,
  moon,
  wardenReports,
  anglerReports,
  shops,
  associationPosts,
  forumPosts = [],
  userAssocIds = [],
  onJumpToForumRoom,
  feedings,
  notificationPrefs,
  onToggleNotificationPref,
  alertSettings = DEFAULT_ALERT_SETTINGS,
  onUpdateAlertSettings,
  classifiedAds = [],
  onJumpToClassifieds,
  activeCountryCode = 'RS',
  youtubers = [],
  isSignedIn = false,
  onReportYoutuber,
}) => {
  const { c, lang, locale } = useI18n();
  const pc = getPhaseCText(lang);
  const [reportingId, setReportingId] = useState<string | null>(null);
  const [reportReason, setReportReason] = useState('');
  const [reportBusy, setReportBusy] = useState(false);
  const [reportErr, setReportErr] = useState<string | null>(null);
  const [reportedIds, setReportedIds] = useState<Record<string, boolean>>({});
  const [notifPerm, setNotifPerm] = useState<NotificationPermission | 'unsupported'>(() =>
    getBrowserNotificationPermission()
  );

  // Close modal smoothly on mobile Back button event
  useEffect(() => {
    if (!isOpen) return;
    const onBackClose = (ev: Event) => {
      ev.preventDefault();
      onClose();
    };
    window.addEventListener('efh:close-top-modal', onBackClose);
    return () => window.removeEventListener('efh:close-top-modal', onBackClose);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const isSr = lang === 'sr';
  const alertsPaused = isAlertsPaused(alertSettings);
  const pauseLabel = getPauseStatusLabel(alertSettings, lang, locale);

  const handleSetPause = (mode: '2h' | '8h' | 'indefinite' | 'resume') => {
    if (!onUpdateAlertSettings) return;
    if (mode === 'resume') {
      onUpdateAlertSettings({ pauseUntilIso: null });
    } else if (mode === 'indefinite') {
      onUpdateAlertSettings({ pauseUntilIso: 'indefinite' });
    } else {
      const hrs = mode === '2h' ? 2 : 8;
      onUpdateAlertSettings({
        pauseUntilIso: new Date(Date.now() + hrs * 60 * 60 * 1000).toISOString(),
      });
    }
  };

  const handleRequestPhoneNotifications = async () => {
    const res = await requestBrowserNotificationPermission();
    setNotifPerm(res);
    if (res === 'granted') {
      playAlertSound('test', alertSettings, true);
    }
  };

  const recentClassifieds = classifiedAds
    .filter((ad) => ad.isActive !== false && !ad.isDeleted)
    .slice(0, 4);

  const nowMs = Date.now();
  const countryYoutubers = youtubers.filter(
    (y) =>
      y.status === 'active' &&
      (!y.expiresAtMs || y.expiresAtMs > nowMs) &&
      (y.countryCode || 'RS').toUpperCase() === (activeCountryCode || 'RS').toUpperCase()
  );

  const ytCopy =
    lang === 'sr'
      ? {
          title: 'Ribolovački YouTuberi',
          empty: 'Još nema aktivnih ribolovačkih YouTube kanala za ovu državu.',
          openBtn: 'Otvori kanal',
          reportBtn: 'Prijavi kanal',
          reasonPh: 'Kratak razlog prijave (neispravan link, nije ribolov...)',
          sendReport: 'Pošalji prijavu',
          reportedOk: 'Prijava poslata moderatoru.',
        }
      : lang === 'de'
        ? {
            title: 'Angel-YouTuber',
            empty: 'Noch keine aktiven Angel-YouTube-Kanäle für dieses Land.',
            openBtn: 'Kanal öffnen',
            reportBtn: 'Kanal melden',
            reasonPh: 'Kurzer Meldegrund...',
            sendReport: 'Meldung senden',
            reportedOk: 'Meldung an Moderator gesendet.',
          }
        : lang === 'hu'
          ? {
              title: 'Horgász YouTuberek',
              empty: 'Még nincs aktív horgász YouTube csatorna ebben az országban.',
              openBtn: 'Csatorna megnyitása',
              reportBtn: 'Csatorna jelentése',
              reasonPh: 'Jelentés rövid oka...',
              sendReport: 'Jelentés küldése',
              reportedOk: 'Jelentés elküldve a moderátornak.',
            }
          : lang === 'sk'
            ? {
                title: 'Rybárski YouTuberi',
                empty: 'Zatiaľ žiadne aktívne rybárske YouTube kanály pre túto krajinu.',
                openBtn: 'Otvoriť kanál',
                reportBtn: 'Nahlásiť kanál',
                reasonPh: 'Krátky dôvod nahlásenia...',
                sendReport: 'Odoslať hlásenie',
                reportedOk: 'Hlásenie odoslané moderátorovi.',
              }
            : {
                title: 'Fishing YouTubers',
                empty: 'No active fishing YouTube channels for this country yet.',
                openBtn: 'Open channel',
                reportBtn: 'Report channel',
                reasonPh: 'Short reason (broken link, off-topic content...)',
                sendReport: 'Send report',
                reportedOk: 'Report sent to moderator.',
              };

  const riverLower = station.river.toLowerCase();
  const todayWardens = wardenReports.filter(
    (w) =>
      w.river.toLowerCase().includes(riverLower) &&
      (isSameToday(w.reportDate) || wardenReports.length <= 3)
  );
  const todayAnglers = anglerReports.filter(
    (r) =>
      r.river.toLowerCase().includes(riverLower) &&
      (!r.createdAtIso || isSameToday(r.createdAtIso))
  );
  const activePromos = shops.filter(
    (s) => s.isPromoted && s.dailyOffer && s.dailyOffer.trim().length > 0
  );
  const todayFeedings = feedings.filter((f) => isSameToday(f.fedAt));

  // Prioritize the user's own joined associations in Club Updates
  const clubForumUpdates = forumPosts
    .filter((p) => p.room === 'udruzenja_info')
    .sort((a, b) => {
      const aMine = a.assocId && userAssocIds.includes(a.assocId) ? 1 : 0;
      const bMine = b.assocId && userAssocIds.includes(b.assocId) ? 1 : 0;
      return bMine - aMine;
    });
  const fedForumUpdates = forumPosts.filter((p) => p.room === 'savezi_info');
  const wardenForumUpdates = forumPosts.filter((p) => p.room === 'ribocuvari_forum');

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="break-digest-title"
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 backdrop-blur-sm sm:items-center sm:p-4"
    >
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-3xl sm:p-6 space-y-5">
        <div className="flex items-start justify-between gap-3 border-b border-[#EEF2EC] pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#EEF2EC] text-[#134E3A]">
              <Coffee className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 id="break-digest-title" className="font-display text-lg font-bold text-[#141E19]">
                {c.digest.modalTitle}
              </h2>
              <p className="text-xs text-[#5C6B63]">
                {c.digest.modalSubtitle} · {station.river} ({station.station})
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={c.digest.closeBtn}
            className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] text-[#47554E] hover:text-[#141E19]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* 0. Alert & Sound Controls + Pause / Snooze */}
        {onUpdateAlertSettings && (
          <section className="rounded-2xl border border-[#134E3A]/25 bg-[#F7F8F5] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                {alertsPaused ? (
                  <BellOff className="h-4 w-4 text-[#B45309]" aria-hidden="true" />
                ) : (
                  <Bell className="h-4 w-4 text-[#134E3A]" aria-hidden="true" />
                )}
                <h3 className="text-xs font-extrabold uppercase tracking-wide text-[#141E19]">
                  {isSr ? 'Upozorenja, zvuk i pauza obaveštenja' : 'Alerts, Sound & Notification Pause'}
                </h3>
              </div>
              {pauseLabel && (
                <span className="inline-flex items-center gap-1 rounded-lg bg-[#FEF3C7] px-2 py-0.5 text-[11px] font-bold text-[#92400E]">
                  <PauseCircle className="h-3 w-3" aria-hidden="true" />
                  {pauseLabel}
                </span>
              )}
            </div>

            {/* Pause / Snooze quick buttons */}
            <div className="flex flex-wrap items-center gap-1.5">
              {alertsPaused ? (
                <button
                  type="button"
                  onClick={() => handleSetPause('resume')}
                  className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl bg-[#134E3A] px-3 text-xs font-bold text-white hover:bg-[#0F3F2F]"
                >
                  <PlayCircle className="h-3.5 w-3.5" aria-hidden="true" />
                  {isSr ? 'Nastavi obaveštenja' : 'Resume alerts'}
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => handleSetPause('2h')}
                    className="inline-flex min-h-[32px] items-center gap-1 rounded-xl border border-[#DDE3DA] bg-white px-2.5 text-[11px] font-semibold text-[#141E19] hover:bg-[#EEF2EC]"
                  >
                    <PauseCircle className="h-3.5 w-3.5 text-[#B45309]" aria-hidden="true" />
                    {isSr ? 'Pauza 2h' : 'Pause 2h'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSetPause('8h')}
                    className="inline-flex min-h-[32px] items-center gap-1 rounded-xl border border-[#DDE3DA] bg-white px-2.5 text-[11px] font-semibold text-[#141E19] hover:bg-[#EEF2EC]"
                  >
                    <PauseCircle className="h-3.5 w-3.5 text-[#B45309]" aria-hidden="true" />
                    {isSr ? 'Pauza 8h' : 'Pause 8h'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSetPause('indefinite')}
                    className="inline-flex min-h-[32px] items-center gap-1 rounded-xl border border-[#F59E0B]/50 bg-[#FFFBEB] px-2.5 text-[11px] font-bold text-[#92400E] hover:bg-[#FEF3C7]"
                  >
                    <BellOff className="h-3.5 w-3.5" aria-hidden="true" />
                    {isSr ? 'Isključi dok ne uključim' : 'Mute until resumed'}
                  </button>
                </>
              )}
            </div>

            {/* Individual category toggles */}
            <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
              {[
                {
                  label: isSr ? 'Vodostaj (nagli rast / pad)' : 'Water level surges / drops',
                  enabled: !alertSettings.muteWaterLevelAlerts,
                  toggle: () =>
                    onUpdateAlertSettings({
                      muteWaterLevelAlerts: !alertSettings.muteWaterLevelAlerts,
                    }),
                },
                {
                  label: isSr ? 'Vreme (nevreme, jak vetar)' : 'Weather (storms, high wind)',
                  enabled: !alertSettings.muteWeatherAlerts,
                  toggle: () =>
                    onUpdateAlertSettings({
                      muteWeatherAlerts: !alertSettings.muteWeatherAlerts,
                    }),
                },
                {
                  label: isSr ? 'Mali oglasi (novi oglasi)' : 'Classifieds (new listings)',
                  enabled: !alertSettings.muteClassifiedAlerts,
                  toggle: () =>
                    onUpdateAlertSettings({
                      muteClassifiedAlerts: !alertSettings.muteClassifiedAlerts,
                    }),
                },
                {
                  label: isSr ? 'Poruke „Na vodi“' : 'On-Water direct chat',
                  enabled: !alertSettings.muteOnWaterChatAlerts,
                  toggle: () =>
                    onUpdateAlertSettings({
                      muteOnWaterChatAlerts: !alertSettings.muteOnWaterChatAlerts,
                    }),
                },
                ...(onToggleNotificationPref
                  ? [
                      {
                        label: isSr ? 'Ponude sponzora' : 'Sponsor offers',
                        enabled: !notificationPrefs.muteShopOffers,
                        toggle: () => onToggleNotificationPref('muteShopOffers'),
                      },
                      {
                        label: isSr ? 'Obaveštenja udruženja' : 'Association notices',
                        enabled: !notificationPrefs.muteAssocAlerts,
                        toggle: () => onToggleNotificationPref('muteAssocAlerts'),
                      },
                    ]
                  : []),
              ].map((item) => (
                <button
                  key={item.label}
                  type="button"
                  role="switch"
                  aria-checked={item.enabled}
                  onClick={item.toggle}
                  className={`flex min-h-[38px] items-center justify-between gap-2 rounded-xl border px-3 py-1.5 text-left text-xs font-semibold transition-colors ${
                    item.enabled
                      ? 'border-[#134E3A]/30 bg-white text-[#141E19]'
                      : 'border-[#DDE3DA] bg-[#EEF2EC]/70 text-[#5C6B63]'
                  }`}
                >
                  <span className="truncate">{item.label}</span>
                  <span
                    className={`shrink-0 rounded-md px-2 py-0.5 text-[10px] font-extrabold uppercase ${
                      item.enabled
                        ? 'bg-[#DCFCE7] text-[#166534]'
                        : 'bg-[#E5E7EB] text-[#4B5563]'
                    }`}
                  >
                    {item.enabled ? (isSr ? 'UKLJ' : 'ON') : isSr ? 'ISKLJ' : 'OFF'}
                  </span>
                </button>
              ))}
            </div>

            {/* Sound, vibration & phone notification permission */}
            <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-[#DDE3DA]">
              <button
                type="button"
                onClick={() => onUpdateAlertSettings({ soundEnabled: !alertSettings.soundEnabled })}
                className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold ${
                  alertSettings.soundEnabled
                    ? 'border-[#134E3A]/40 bg-white text-[#134E3A]'
                    : 'border-[#DDE3DA] bg-[#EEF2EC] text-[#5C6B63]'
                }`}
              >
                {alertSettings.soundEnabled ? (
                  <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                {isSr
                  ? alertSettings.soundEnabled
                    ? 'Zvuk: UKLJ'
                    : 'Zvuk: ISKLJ'
                  : alertSettings.soundEnabled
                    ? 'Sound: ON'
                    : 'Sound: OFF'}
              </button>

              <button
                type="button"
                onClick={() => onUpdateAlertSettings({ vibrateEnabled: !alertSettings.vibrateEnabled })}
                className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold ${
                  alertSettings.vibrateEnabled
                    ? 'border-[#134E3A]/40 bg-white text-[#134E3A]'
                    : 'border-[#DDE3DA] bg-[#EEF2EC] text-[#5C6B63]'
                }`}
              >
                <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
                {isSr
                  ? alertSettings.vibrateEnabled
                    ? 'Vibracija: UKLJ'
                    : 'Vibracija: ISKLJ'
                  : alertSettings.vibrateEnabled
                    ? 'Vibrate: ON'
                    : 'Vibrate: OFF'}
              </button>

              <button
                type="button"
                onClick={() => playAlertSound('test', alertSettings, true)}
                className="inline-flex min-h-[34px] items-center gap-1 rounded-xl border border-[#DDE3DA] bg-white px-2.5 text-xs font-semibold text-[#141E19] hover:bg-[#EEF2EC]"
              >
                <Volume2 className="h-3.5 w-3.5 text-[#D97706]" aria-hidden="true" />
                {isSr ? 'Testiraj zvuk' : 'Test sound'}
              </button>

              {notifPerm !== 'unsupported' && notifPerm !== 'granted' && (
                <button
                  type="button"
                  onClick={handleRequestPhoneNotifications}
                  className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl bg-[#134E3A] px-3 text-xs font-bold text-white hover:bg-[#0F3F2F]"
                >
                  <Bell className="h-3.5 w-3.5" aria-hidden="true" />
                  {isSr ? 'Dozvoli na telefonu' : 'Allow phone alerts'}
                </button>
              )}
              {notifPerm === 'granted' && (
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#065F46]">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  {isSr ? 'Obaveštenja telefona aktivna' : 'Phone alerts enabled'}
                </span>
              )}
            </div>
          </section>
        )}

        {/* 1. Conditions Snapshot */}
        <section className="rounded-2xl border border-[#DDE3DA] bg-[#F7F8F5] p-4 space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-bold text-[#134E3A]">
            <Waves className="h-4 w-4" aria-hidden="true" />
            <span>{c.digest.sectionConditions}</span>
          </div>
          <p className="font-mono text-sm font-semibold tabular-nums text-[#141E19]">
            {station.waterLevelCm} cm ({station.delta24hCm > 0 ? `+${station.delta24hCm}` : station.delta24hCm} cm/24h) ·{' '}
            {station.waterTempC.toFixed(1)} °C · {moon.phaseName} ({moon.majorWindows[0]} / {moon.majorWindows[1]})
          </p>
        </section>

        {/* 1.5 Latest Classified Ads */}
        <section className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <h3 className="flex items-center gap-2 text-sm font-bold text-[#141E19]">
              <Tag className="h-4 w-4 text-[#0F766E]" aria-hidden="true" />
              {isSr ? 'Najnoviji mali oglasi' : 'Latest Classified Ads'}
            </h3>
            {onJumpToClassifieds && (
              <button
                type="button"
                onClick={onJumpToClassifieds}
                className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0F766E] hover:underline"
              >
                {isSr ? 'Svi mali oglasi' : 'All classifieds'}
                <ArrowRight className="h-3 w-3" aria-hidden="true" />
              </button>
            )}
          </div>
          {alertSettings.muteClassifiedAlerts ? (
            <p className="text-xs text-[#5C6B63]">
              {isSr
                ? 'Obaveštenja za male oglase su isključena (možeš ih uključiti gore).'
                : 'Classified ad alerts are muted (re-enable above).'}
            </p>
          ) : recentClassifieds.length === 0 ? (
            <p className="text-xs text-[#5C6B63]">{c.digest.nothingToday}</p>
          ) : (
            <div className="space-y-2">
              {recentClassifieds.map((ad) => (
                <button
                  key={ad.id}
                  type="button"
                  onClick={() => onJumpToClassifieds?.()}
                  className="flex w-full items-center justify-between gap-2 rounded-xl border border-[#CCFBF1] bg-[#F0FDFA] p-3 text-left text-xs hover:bg-[#CCFBF1]/45"
                >
                  <div className="min-w-0">
                    <p className="font-bold text-[#115E59] truncate">{ad.title}</p>
                    <p className="mt-0.5 text-[11px] text-[#47554E] truncate">
                      {ad.city || ad.countryCode || ''} · {ad.authorName}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-lg bg-white px-2 py-1 font-mono text-[11px] font-bold text-[#115E59] border border-[#99F6E4]">
                    {ad.priceRsd > 0 ? `${ad.priceRsd.toLocaleString(locale)} ${ad.currency || 'RSD'}` : isSr ? 'Dogovor' : 'Negotiable'}
                  </span>
                </button>
              ))}
            </div>
          )}
        </section>

        {/* 2. 1-Click Club & Association Updates (from Forum + Legacy Club Posts) */}
        <section className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <h3 className="flex items-center gap-2 text-sm font-bold text-[#141E19]">
              <Users className="h-4 w-4 text-[#134E3A]" aria-hidden="true" />
              {pc.digestOrgUpdatesTitle}
            </h3>
            {onJumpToForumRoom && (
              <button
                type="button"
                onClick={() => onJumpToForumRoom('udruzenja_info')}
                className="inline-flex items-center gap-1 text-[11px] font-bold text-[#134E3A] hover:underline"
              >
                {pc.digestOpenInForum}
                <ArrowRight className="h-3 w-3" aria-hidden="true" />
              </button>
            )}
          </div>
          {clubForumUpdates.length === 0 && associationPosts.length === 0 ? (
            <p className="text-xs text-[#5C6B63]">{c.digest.nothingToday}</p>
          ) : (
            <div className="space-y-2">
              {clubForumUpdates.slice(0, 3).map((p) => (
                <div key={p.id} className="rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] p-3 text-xs">
                  <p className="font-bold text-[#134E3A]">
                    {p.orgName ? `${p.orgName} · ` : ''}
                    {p.title}
                  </p>
                  <p className="mt-1 text-[#141E19] line-clamp-2">{p.body}</p>
                </div>
              ))}
              {associationPosts.slice(0, 2).map((p) => (
                <div key={p.id} className="rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] p-3 text-xs">
                  <p className="font-bold text-[#134E3A]">
                    {c.association.categories[p.category]} · {p.title}
                    {p.eventDate ? ` (${p.eventDate})` : ''}
                  </p>
                  <p className="mt-1 text-[#141E19]">{p.message}</p>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* 3. 1-Click Federations & Associations Updates */}
        <section className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <h3 className="flex items-center gap-2 text-sm font-bold text-[#141E19]">
              <Building2 className="h-4 w-4 text-[#0369A1]" aria-hidden="true" />
              {pc.digestFedUpdatesTitle}
            </h3>
            {onJumpToForumRoom && (
              <button
                type="button"
                onClick={() => onJumpToForumRoom('savezi_info')}
                className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0369A1] hover:underline"
              >
                {pc.digestOpenInForum}
                <ArrowRight className="h-3 w-3" aria-hidden="true" />
              </button>
            )}
          </div>
          {fedForumUpdates.length === 0 ? (
            <p className="text-xs text-[#5C6B63]">{c.digest.nothingToday}</p>
          ) : (
            <div className="space-y-2">
              {fedForumUpdates.slice(0, 3).map((p) => (
                <div key={p.id} className="rounded-xl border border-[#BAE6FD] bg-[#F0F9FF] p-3 text-xs">
                  <p className="font-bold text-[#0369A1]">
                    {p.orgName ? `${p.orgName} · ` : ''}
                    {p.title}
                  </p>
                  <p className="mt-1 text-[#141E19] line-clamp-2">{p.body}</p>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* 4. Warden Forum & Patrol Reports */}
        <section className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <h3 className="flex items-center gap-2 text-sm font-bold text-[#141E19]">
              <ShieldCheck className="h-4 w-4 text-[#DC2626]" aria-hidden="true" />
              {pc.digestWardenForumTitle} & {c.digest.sectionWardens}
            </h3>
            {onJumpToForumRoom && (
              <button
                type="button"
                onClick={() => onJumpToForumRoom('ribocuvari_forum')}
                className="inline-flex items-center gap-1 text-[11px] font-bold text-[#DC2626] hover:underline"
              >
                {pc.digestOpenInForum}
                <ArrowRight className="h-3 w-3" aria-hidden="true" />
              </button>
            )}
          </div>
          {wardenForumUpdates.length === 0 && todayWardens.length === 0 ? (
            <p className="text-xs text-[#5C6B63]">{c.digest.nothingToday}</p>
          ) : (
            <div className="space-y-2">
              {wardenForumUpdates.slice(0, 2).map((p) => (
                <div key={p.id} className="rounded-xl border border-[#FECACA] bg-[#FEF2F2]/70 p-3 text-xs">
                  <p className="font-bold text-[#991B1B]">
                    {p.orgName ? `${p.orgName} · ` : ''}
                    {p.title}
                  </p>
                  <p className="mt-1 text-[#141E19] line-clamp-2">{p.body}</p>
                </div>
              ))}
              {todayWardens.slice(0, 3).map((w) => (
                <div
                  key={w.id}
                  className="rounded-xl border border-[#FEE2E2] bg-[#FEF2F2]/60 p-3 text-xs"
                >
                  <p className="flex items-center gap-1 font-bold text-[#991B1B]">
                    <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
                    {w.serviceName} · {w.river} ({w.sector})
                  </p>
                  <p className="mt-1 text-[#141E19]">{w.message}</p>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* 5. Tackle Shop Daily Deals */}
        <section className="space-y-2">
          <h3 className="flex items-center gap-2 text-sm font-bold text-[#141E19]">
            <Store className="h-4 w-4 text-[#7C3AED]" aria-hidden="true" />
            {c.digest.sectionShops}
          </h3>
          {notificationPrefs.muteShopOffers ? (
            <p className="text-xs text-[#5C6B63]">{c.digest.offersMutedNote}</p>
          ) : activePromos.length === 0 ? (
            <p className="text-xs text-[#5C6B63]">{c.digest.nothingToday}</p>
          ) : (
            <div className="space-y-2">
              {activePromos.slice(0, 3).map((s) => (
                <div
                  key={s.id}
                  className="rounded-xl border border-[#E9D5FF] bg-[#FAF5FF]/70 p-3 text-xs"
                >
                  <p className="font-bold text-[#6D28D9]">
                    {s.name} · {s.city}
                  </p>
                  <p className="mt-1 text-[#141E19]">{s.dailyOffer}</p>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* 5.5 Fishing YouTubers (filtered by active country, safe external link, no phone ever shown) */}
        <section className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="flex items-center gap-2 text-sm font-bold text-[#141E19]">
              <Youtube className="h-4 w-4 text-[#DC2626]" aria-hidden="true" />
              <span>
                {ytCopy.title} ({getCountryFlag(activeCountryCode)} {activeCountryCode})
              </span>
            </h3>
          </div>
          {countryYoutubers.length === 0 ? (
            <p className="text-xs text-[#5C6B63]">{ytCopy.empty}</p>
          ) : (
            <div className="space-y-2">
              {countryYoutubers.map((yt) => (
                <div
                  key={yt.id}
                  className="rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] p-3 space-y-2"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#DDE3DA] bg-white">
                      {yt.logoDataUrl ? (
                        <img
                          src={yt.logoDataUrl}
                          alt={yt.channelName}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <Youtube className="h-5 w-5 text-[#DC2626]" aria-hidden="true" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <p className="text-xs font-bold text-[#141E19] truncate">
                          {yt.channelName}
                        </p>
                        <span className="shrink-0 text-[11px]" aria-hidden="true">
                          {getCountryFlag(yt.countryCode)}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#47554E] truncate">
                        {yt.shortDescription || yt.channelName}
                      </p>
                    </div>
                    <a
                      href={yt.channelUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-xl bg-[#DC2626] px-3 text-xs font-bold text-white hover:bg-[#B91C1C]"
                    >
                      <span>{ytCopy.openBtn}</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  </div>

                  {isSignedIn && onReportYoutuber && (
                    <div className="flex flex-col gap-1.5">
                      {reportedIds[yt.id] ? (
                        <p className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#134E3A]">
                          <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                          {ytCopy.reportedOk}
                        </p>
                      ) : reportingId === yt.id ? (
                        <div className="space-y-1">
                          <form
                            onSubmit={async (e) => {
                              e.preventDefault();
                              const trimmed = reportReason.trim();
                              if (trimmed.length < 3) {
                                setReportErr(
                                  isSr
                                    ? 'Unesite bar 3 znaka za razlog prijave.'
                                    : 'Please enter at least 3 characters.'
                                );
                                return;
                              }
                              setReportErr(null);
                              setReportBusy(true);
                              try {
                                await onReportYoutuber(yt, trimmed);
                                setReportedIds((prev) => ({ ...prev, [yt.id]: true }));
                                setReportingId(null);
                                setReportReason('');
                                setReportErr(null);
                              } catch (err) {
                                setReportErr(
                                  err instanceof Error
                                    ? err.message
                                    : isSr
                                      ? 'Greška pri slanju prijave. Pokušajte ponovo.'
                                      : 'Failed to submit report. Please try again.'
                                );
                              } finally {
                                setReportBusy(false);
                              }
                            }}
                            className="flex items-center gap-1.5"
                          >
                            <input
                              type="text"
                              required
                              minLength={3}
                              maxLength={250}
                              value={reportReason}
                              onChange={(e) => {
                                setReportReason(e.target.value);
                                if (reportErr) setReportErr(null);
                              }}
                              placeholder={ytCopy.reasonPh}
                              className="min-h-[32px] flex-1 rounded-lg border border-[#DDE3DA] bg-white px-2.5 text-[11px] text-[#141E19]"
                            />
                            <button
                              type="submit"
                              disabled={reportBusy}
                              className="min-h-[32px] rounded-lg bg-[#991B1B] px-2.5 text-[11px] font-bold text-white hover:bg-[#7F1D1D] disabled:opacity-50"
                            >
                              {ytCopy.sendReport}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setReportingId(null);
                                setReportReason('');
                                setReportErr(null);
                              }}
                              className="min-h-[32px] rounded-lg border border-[#DDE3DA] bg-white px-2 text-[11px] text-[#5C6B63]"
                            >
                              <X className="h-3 w-3" aria-hidden="true" />
                            </button>
                          </form>
                          {reportErr && (
                            <p className="text-[11px] font-semibold text-[#991B1B]">{reportErr}</p>
                          )}
                        </div>
                      ) : (
                        <div className="flex justify-end">
                          <button
                            type="button"
                            onClick={() => {
                              setReportingId(yt.id);
                              setReportReason('');
                              setReportErr(null);
                            }}
                            className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#5C6B63] hover:text-[#991B1B]"
                          >
                            <Flag className="h-3 w-3" aria-hidden="true" />
                            <span>{ytCopy.reportBtn}</span>
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        {/* 6. Angler Reports & Today's Feedings */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <section className="space-y-2">
            <h3 className="text-xs font-bold text-[#47554E]">{c.digest.sectionAnglers}</h3>
            {todayAnglers.length === 0 ? (
              <p className="text-xs text-[#5C6B63]">{c.digest.nothingToday}</p>
            ) : (
              <div className="space-y-2">
                {todayAnglers.slice(0, 3).map((r) => (
                  <div key={r.id} className="rounded-xl border border-[#EEF2EC] bg-[#F7F8F5] p-2.5 text-xs">
                    <p className="font-semibold text-[#134E3A]">
                      {r.river} · {r.area}
                    </p>
                    <p className="mt-0.5 text-[#141E19]">{r.message}</p>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="space-y-2">
            <h3 className="flex items-center gap-1.5 text-xs font-bold text-[#47554E]">
              <Utensils className="h-3.5 w-3.5 text-[#134E3A]" aria-hidden="true" />
              {c.digest.sectionFeedings}
            </h3>
            {todayFeedings.length === 0 ? (
              <p className="text-xs text-[#5C6B63]">{c.digest.nothingToday}</p>
            ) : (
              <div className="space-y-2">
                {todayFeedings.slice(0, 3).map((f) => (
                  <div key={f.id} className="rounded-xl border border-[#EEF2EC] bg-[#F7F8F5] p-2.5 text-xs">
                    <p className="font-semibold text-[#141E19]">
                      {f.spotName} ·{' '}
                      <span className="font-mono text-[#5C6B63]">
                        {new Date(f.fedAt).toLocaleTimeString(locale, {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </p>
                    <p className="mt-0.5 text-[#36443D]">{f.baitMix}</p>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="min-h-[46px] w-full rounded-xl bg-[#134E3A] px-4 text-sm font-semibold text-white hover:bg-[#0F3F2F]"
        >
          {c.digest.closeBtn}
        </button>
      </div>
    </div>
  );
};
