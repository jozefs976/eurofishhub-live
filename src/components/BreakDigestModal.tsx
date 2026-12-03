import React from 'react';
import {
  ArrowRight,
  Building2,
  Coffee,
  ShieldAlert,
  ShieldCheck,
  Store,
  Users,
  Utensils,
  Waves,
  X,
} from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import { getPhaseCText } from '../i18n/phaseCTranslations';
import {
  AssociationPost,
  FeedingLog,
  ForumPost,
  ForumRoom,
  MoonPhaseInfo,
  NotificationPrefs,
  RiverReport,
  RiverStation,
  TackleShop,
  WardenReport,
} from '../types/fishing';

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
}) => {
  const { c, lang, locale } = useI18n();
  const pc = getPhaseCText(lang);
  if (!isOpen) return null;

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
