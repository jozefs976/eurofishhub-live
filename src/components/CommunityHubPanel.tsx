import React, { useEffect, useMemo, useState } from 'react';
import {
  BellOff,
  BellRing,
  Lock,
  Plus,
  ShieldAlert,
  Trash2,
  UserPlus,
  Users,
} from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import {
  AssociationPost,
  AssociationPostCategory,
  FishingAssociation,
  NotificationPrefs,
  RiverReport,
  UserMembership,
  WardenPatrolStatus,
  WardenReport,
} from '../types/fishing';
import { RiverReportsPanel, SubmitWaterReportPayload } from './RiverReportsPanel';

interface CommunityHubPanelProps {
  activeRiver: string;
  currentUserId?: string;
  isSignedIn: boolean;
  onSignIn: () => void;
  notificationPrefs: NotificationPrefs;
  onToggleNotificationPref: (key: keyof NotificationPrefs) => void;
  // Angler river reports
  reports: RiverReport[];
  onAddReport: (report: SubmitWaterReportPayload) => Promise<void>;
  onDeleteReport: (id: string, assocId?: string) => void;
  // Fish Warden daily reports
  wardenReports: WardenReport[];
  onAddWardenReport: (
    report: Omit<WardenReport, 'id' | 'authorId' | 'isPublic'>
  ) => Promise<void>;
  onDeleteWardenReport: (id: string) => void;
  // Fishing Association member-only portal
  associations: FishingAssociation[];
  memberships: UserMembership[];
  selectedAssocId: string;
  onSelectAssoc: (assocId: string) => void;
  associationPosts: AssociationPost[];
  adminJoinCode?: string | null;
  onCreateAssociation: (payload: {
    name: string;
    river: string;
    city: string;
    description: string;
    joinCode: string;
  }) => Promise<void>;
  onJoinAssociation: (assocId: string, joinCode: string) => Promise<void>;
  onLeaveAssociation: (assocId: string) => Promise<void>;
  onPublishAssociationPost: (
    assocId: string,
    post: Omit<AssociationPost, 'id' | 'authorId' | 'authorName' | 'createdAtIso'>
  ) => Promise<void>;
}

type CommunitySubTab = 'anglers' | 'wardens' | 'association';

export const CommunityHubPanel: React.FC<CommunityHubPanelProps> = ({
  activeRiver,
  currentUserId,
  isSignedIn,
  onSignIn,
  notificationPrefs,
  onToggleNotificationPref,
  reports,
  onAddReport,
  onDeleteReport,
  wardenReports,
  onAddWardenReport,
  onDeleteWardenReport,
  associations,
  memberships,
  selectedAssocId,
  onSelectAssoc,
  associationPosts,
  adminJoinCode,
  onCreateAssociation,
  onJoinAssociation,
  onLeaveAssociation,
  onPublishAssociationPost,
}) => {
  const { t, c } = useI18n();
  const [subTab, setSubTab] = useState<CommunitySubTab>('anglers');
  const [onlyActiveRiver, setOnlyActiveRiver] = useState<boolean>(true);

  // Warden form state
  const [wService, setWService] = useState('');
  const [wRiver, setWRiver] = useState(activeRiver);
  const [wSector, setWSector] = useState('');
  const [wWaterCond, setWWaterCond] = useState(t.reports.waterStates[1] || 'Normalan vodostaj');
  const [wStatus, setWStatus] = useState<WardenPatrolStatus>('redovna');
  const [wMessage, setWMessage] = useState('');
  const [wSaving, setWSaving] = useState(false);

  // Association join / create state
  const [joinAssocId, setJoinAssocId] = useState('');
  const [joinCodeInput, setJoinCodeInput] = useState('');
  const [joining, setJoining] = useState(false);
  const [assocError, setAssocError] = useState<string | null>(null);

  const [clubName, setClubName] = useState('');
  const [clubRiver, setClubRiver] = useState(activeRiver);
  const [clubCity, setClubCity] = useState('');
  const [clubDesc, setClubDesc] = useState('');
  const [clubCode, setClubCode] = useState('');
  const [creatingClub, setCreatingClub] = useState(false);

  // Association post form
  const [postCategory, setPostCategory] = useState<AssociationPostCategory>('akcija');
  const [postTitle, setPostTitle] = useState('');
  const [postDate, setPostDate] = useState('');
  const [postMessage, setPostMessage] = useState('');
  const [postingClub, setPostingClub] = useState(false);

  useEffect(() => {
    setWRiver(activeRiver);
    setClubRiver(activeRiver);
  }, [activeRiver]);

  useEffect(() => {
    if (!joinAssocId && associations.length > 0) {
      setJoinAssocId(associations[0].id);
    }
  }, [associations, joinAssocId]);

  const riverLower = activeRiver.trim().toLowerCase();

  const filteredReports = useMemo(() => {
    if (!onlyActiveRiver) return reports;
    return reports.filter((r) => r.river.toLowerCase().includes(riverLower));
  }, [reports, onlyActiveRiver, riverLower]);

  const filteredWardenReports = useMemo(() => {
    if (!onlyActiveRiver) return wardenReports;
    return wardenReports.filter((r) => r.river.toLowerCase().includes(riverLower));
  }, [wardenReports, onlyActiveRiver, riverLower]);

  const handleWardenSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!wService.trim() || !wRiver.trim() || !wSector.trim() || !wMessage.trim()) return;
    setWSaving(true);
    try {
      await onAddWardenReport({
        serviceName: wService.trim().slice(0, 100),
        river: wRiver.trim().slice(0, 80),
        sector: wSector.trim().slice(0, 100),
        waterCondition: wWaterCond.slice(0, 60),
        patrolStatus: wStatus,
        message: wMessage.trim().slice(0, 360),
        reportDate: new Date().toISOString().slice(0, 10),
      });
      setWSector('');
      setWMessage('');
    } finally {
      setWSaving(false);
    }
  };

  const handleJoinSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAssocError(null);
    if (!isSignedIn) {
      setAssocError(c.association.errNeedSignIn);
      return;
    }
    if (!joinAssocId || joinCodeInput.trim().length < 3) return;
    if (memberships.some((m) => m.assocId === joinAssocId)) {
      setAssocError(c.association.errAlreadyMember);
      return;
    }
    setJoining(true);
    try {
      await onJoinAssociation(joinAssocId, joinCodeInput.trim());
      setJoinCodeInput('');
    } catch {
      setAssocError(c.association.errWrongCode);
    } finally {
      setJoining(false);
    }
  };

  const handleCreateClubSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAssocError(null);
    if (!isSignedIn) {
      setAssocError(c.association.errNeedSignIn);
      return;
    }
    if (!clubName.trim() || !clubRiver.trim() || !clubCity.trim() || clubCode.trim().length < 3) {
      return;
    }
    setCreatingClub(true);
    try {
      await onCreateAssociation({
        name: clubName.trim().slice(0, 100),
        river: clubRiver.trim().slice(0, 80),
        city: clubCity.trim().slice(0, 80),
        description: clubDesc.trim().slice(0, 240),
        joinCode: clubCode.trim().slice(0, 32),
      });
      setClubName('');
      setClubCity('');
      setClubDesc('');
      setClubCode('');
    } finally {
      setCreatingClub(false);
    }
  };

  const handlePublishClubPost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAssocId || !postTitle.trim() || !postMessage.trim()) return;
    setPostingClub(true);
    try {
      await onPublishAssociationPost(selectedAssocId, {
        category: postCategory,
        title: postTitle.trim().slice(0, 100),
        eventDate: postDate.trim() || undefined,
        message: postMessage.trim().slice(0, 400),
      });
      setPostTitle('');
      setPostDate('');
      setPostMessage('');
    } finally {
      setPostingClub(false);
    }
  };

  const activeMembership = memberships.find((m) => m.assocId === selectedAssocId);

  return (
    <section className="space-y-4">
      {/* Notification Controls Strip */}
      <div className="flex flex-col gap-2.5 rounded-2xl border border-[#DDE3DA] bg-white px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <span className="text-xs font-bold text-[#47554E]">{c.notifications.barTitle}:</span>
        <div className="flex flex-wrap gap-2">
          {(
            [
              { key: 'muteShopOffers', label: c.notifications.shopOffers },
              { key: 'muteWardenAlerts', label: c.notifications.wardenReports },
              { key: 'muteAssocAlerts', label: c.notifications.assocReports },
              { key: 'muteCommunityAlerts', label: c.notifications.communityReports },
            ] as { key: keyof NotificationPrefs; label: string }[]
          ).map((item) => {
            const isMuted = notificationPrefs[item.key];
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => onToggleNotificationPref(item.key)}
                className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors whitespace-nowrap ${
                  isMuted
                    ? 'border-[#DDE3DA] bg-[#F7F8F5] text-[#5C6B63]'
                    : 'border-[#134E3A]/35 bg-[#EEF2EC] text-[#134E3A]'
                }`}
              >
                {isMuted ? (
                  <BellOff className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <BellRing className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Community Sub-Tabs + Auto River Filter */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-1 rounded-xl bg-[#EEF2EC] p-1">
          <button
            type="button"
            onClick={() => setSubTab('anglers')}
            className={`min-h-[38px] rounded-lg px-3.5 text-xs font-semibold transition-colors whitespace-nowrap ${
              subTab === 'anglers' ? 'bg-white text-[#141E19] shadow-sm' : 'text-[#47554E]'
            }`}
          >
            {c.community.tabAnglers} ({filteredReports.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('wardens')}
            className={`min-h-[38px] rounded-lg px-3.5 text-xs font-semibold transition-colors whitespace-nowrap ${
              subTab === 'wardens' ? 'bg-white text-[#141E19] shadow-sm' : 'text-[#47554E]'
            }`}
          >
            {c.community.tabWardens} ({filteredWardenReports.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('association')}
            className={`min-h-[38px] rounded-lg px-3.5 text-xs font-semibold transition-colors whitespace-nowrap ${
              subTab === 'association' ? 'bg-white text-[#141E19] shadow-sm' : 'text-[#47554E]'
            }`}
          >
            {c.community.tabAssociation} ({memberships.length})
          </button>
        </div>

        {subTab !== 'association' && (
          <div className="flex items-center gap-2 text-xs">
            <span className="text-[#5C6B63]">
              {c.community.autoUpdatedForRiver}: <strong className="text-[#141E19]">{activeRiver}</strong>
            </span>
            <button
              type="button"
              onClick={() => setOnlyActiveRiver((v) => !v)}
              className="min-h-[36px] rounded-xl border border-[#DDE3DA] bg-white px-3 font-semibold text-[#134E3A] hover:bg-[#EEF2EC] whitespace-nowrap"
            >
              {onlyActiveRiver ? c.community.filterAllRivers : c.community.filterActiveRiverOnly}
            </button>
          </div>
        )}
      </div>

      {/* TAB 1: ANGLER REPORTS */}
      {subTab === 'anglers' &&
        (notificationPrefs.muteCommunityAlerts ? (
          <div className="rounded-2xl border border-[#DDE3DA] bg-white p-5 text-xs text-[#5C6B63]">
            {c.notifications.communityReports}: {c.notifications.mutedLabel}
          </div>
        ) : (
          <RiverReportsPanel
            reports={filteredReports}
            defaultRiver={activeRiver}
            memberships={memberships}
            selectedAssocId={selectedAssocId}
            currentUserId={currentUserId}
            isSignedIn={isSignedIn}
            onSignIn={onSignIn}
            onAddReport={onAddReport}
            onDeleteReport={onDeleteReport}
          />
        ))}

      {/* TAB 2: FISH WARDEN DAILY REPORTS */}
      {subTab === 'wardens' && (
        <section className="rounded-2xl border border-[#DDE3DA] bg-white p-5 space-y-5">
          <div className="flex items-center gap-2.5">
            <ShieldAlert className="h-5 w-5 text-[#DC2626]" aria-hidden="true" />
            <div>
              <h2 className="font-display text-lg font-bold text-[#141E19]">{c.warden.title}</h2>
              <p className="text-xs text-[#5C6B63]">{c.warden.subtitle}</p>
            </div>
          </div>

          {notificationPrefs.muteWardenAlerts ? (
            <p className="rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] p-4 text-xs text-[#5C6B63]">
              {c.warden.mutedNotice}
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
              <div className="space-y-3 lg:col-span-7">
                {filteredWardenReports.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-[#DDE3DA] bg-[#F7F8F5] p-5 text-sm text-[#5C6B63]">
                    {c.warden.emptyState}
                  </p>
                ) : (
                  filteredWardenReports.map((rep) => (
                    <article
                      key={rep.id}
                      className={`rounded-xl border p-4 space-y-1.5 ${
                        rep.patrolStatus === 'upozorenje'
                          ? 'border-[#FCA5A5] bg-[#FEF2F2]/70'
                          : 'border-[#EEF2EC] bg-[#F7F8F5]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-xs font-bold text-[#991B1B]">
                            {c.warden.statusLabels[rep.patrolStatus]} · {rep.river} ({rep.sector})
                          </p>
                          <p className="text-[11px] text-[#5C6B63]">
                            {rep.serviceName} · {rep.waterCondition} · {rep.reportDate}
                          </p>
                        </div>
                        {(currentUserId === rep.authorId || rep.authorId === 'local') && (
                          <button
                            type="button"
                            onClick={() => onDeleteWardenReport(rep.id)}
                            aria-label={rep.serviceName}
                            className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg text-[#5C6B63] hover:bg-[#FEE2E2] hover:text-[#991B1B]"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                      <p className="text-sm leading-relaxed text-[#141E19]">{rep.message}</p>
                    </article>
                  ))
                )}
              </div>

              <form
                onSubmit={handleWardenSubmit}
                className="space-y-3 rounded-xl border border-[#EEF2EC] bg-[#F7F8F5] p-4 lg:col-span-5 self-start"
              >
                <h3 className="text-sm font-bold text-[#141E19]">{c.warden.formTitle}</h3>

                <div>
                  <label htmlFor="w-service" className="block text-xs font-semibold text-[#47554E]">
                    {c.warden.serviceNameLabel}
                  </label>
                  <input
                    id="w-service"
                    type="text"
                    required
                    value={wService}
                    onChange={(e) => setWService(e.target.value)}
                    placeholder={c.warden.serviceNamePlaceholder}
                    className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-sm text-[#141E19]"
                  />
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="w-river" className="block text-xs font-semibold text-[#47554E]">
                      {c.warden.riverLabel}
                    </label>
                    <input
                      id="w-river"
                      type="text"
                      required
                      value={wRiver}
                      onChange={(e) => setWRiver(e.target.value)}
                      className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-sm text-[#141E19]"
                    />
                  </div>
                  <div>
                    <label htmlFor="w-sector" className="block text-xs font-semibold text-[#47554E]">
                      {c.warden.sectorLabel}
                    </label>
                    <input
                      id="w-sector"
                      type="text"
                      required
                      value={wSector}
                      onChange={(e) => setWSector(e.target.value)}
                      placeholder={c.warden.sectorPlaceholder}
                      className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-sm text-[#141E19]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="w-water" className="block text-xs font-semibold text-[#47554E]">
                      {c.warden.waterStateLabel}
                    </label>
                    <select
                      id="w-water"
                      value={wWaterCond}
                      onChange={(e) => setWWaterCond(e.target.value)}
                      className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-sm text-[#141E19]"
                    >
                      {t.reports.waterStates.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="w-status" className="block text-xs font-semibold text-[#47554E]">
                      {c.warden.patrolStatusLabel}
                    </label>
                    <select
                      id="w-status"
                      value={wStatus}
                      onChange={(e) => setWStatus(e.target.value as WardenPatrolStatus)}
                      className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-sm text-[#141E19]"
                    >
                      <option value="redovna">{c.warden.statusLabels.redovna}</option>
                      <option value="pojacana">{c.warden.statusLabels.pojacana}</option>
                      <option value="upozorenje">{c.warden.statusLabels.upozorenje}</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="w-msg" className="block text-xs font-semibold text-[#47554E]">
                    {c.warden.messageLabel}
                  </label>
                  <textarea
                    id="w-msg"
                    rows={2}
                    required
                    maxLength={360}
                    value={wMessage}
                    onChange={(e) => setWMessage(e.target.value)}
                    placeholder={c.warden.messagePlaceholder}
                    className="mt-1 w-full rounded-xl border border-[#DDE3DA] bg-white p-3 text-sm text-[#141E19]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={wSaving}
                  className="min-h-[44px] w-full rounded-xl bg-[#991B1B] px-4 text-xs font-semibold text-white hover:bg-[#7F1D1D] disabled:opacity-60"
                >
                  {wSaving ? c.warden.publishing : c.warden.publishBtn}
                </button>
              </form>
            </div>
          )}
        </section>
      )}

      {/* TAB 3: FISHING ASSOCIATION MEMBER-ONLY PORTAL */}
      {subTab === 'association' && (
        <section className="rounded-2xl border border-[#DDE3DA] bg-white p-5 space-y-5">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2.5">
              <Users className="h-5 w-5 text-[#134E3A]" aria-hidden="true" />
              <div>
                <h2 className="font-display text-lg font-bold text-[#141E19]">
                  {c.association.title}
                </h2>
                <p className="text-xs text-[#5C6B63]">{c.association.subtitle}</p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#134E3A]">
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              {c.association.memberOnlyBadge}
            </span>
          </div>

          {notificationPrefs.muteAssocAlerts && (
            <p className="rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-4 py-3 text-xs text-[#5C6B63]">
              {c.association.mutedNotice}
            </p>
          )}

          {!isSignedIn ? (
            <div className="flex flex-col gap-3 rounded-xl border border-[#DDE3DA] bg-[#EEF2EC] p-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-[#141E19]">{c.association.signInRequired}</p>
              <button
                type="button"
                onClick={onSignIn}
                className="min-h-[42px] rounded-xl bg-[#134E3A] px-4 text-xs font-semibold text-white hover:bg-[#0F3F2F] whitespace-nowrap"
              >
                {t.auth.signInWithGoogle}
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {assocError && (
                <div className="rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] px-4 py-2.5 text-xs font-semibold text-[#991B1B]">
                  {assocError}
                </div>
              )}

              {/* Joined Associations Selector & Member Feed */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-[#141E19]">
                    {c.association.myClubsTitle} ({memberships.length})
                  </h3>
                  {activeMembership && adminJoinCode && (
                    <p className="font-mono text-xs text-[#134E3A]">
                      {c.association.inviteCodeShow}: <strong>{adminJoinCode}</strong>
                    </p>
                  )}
                </div>

                {memberships.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-[#DDE3DA] bg-[#F7F8F5] p-4 text-xs text-[#5C6B63]">
                    {c.association.noClubsYet}
                  </p>
                ) : (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center gap-2">
                      {memberships.map((m) => (
                        <button
                          key={m.assocId}
                          type="button"
                          onClick={() => onSelectAssoc(m.assocId)}
                          className={`min-h-[40px] rounded-xl border px-3.5 text-xs font-semibold transition-colors ${
                            selectedAssocId === m.assocId
                              ? 'border-[#134E3A] bg-[#134E3A] text-white'
                              : 'border-[#DDE3DA] bg-[#F7F8F5] text-[#141E19] hover:bg-[#EEF2EC]'
                          }`}
                        >
                          {m.assocName} ({m.river})
                        </button>
                      ))}
                      {activeMembership && activeMembership.role !== 'admin' && (
                        <button
                          type="button"
                          onClick={() => onLeaveAssociation(activeMembership.assocId)}
                          className="min-h-[40px] rounded-xl border border-[#FCA5A5] bg-white px-3 text-xs font-semibold text-[#991B1B] hover:bg-[#FEF2F2]"
                        >
                          {c.association.leaveBtn}
                        </button>
                      )}
                    </div>

                    {selectedAssocId && (
                      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                        <div className="space-y-3 lg:col-span-7">
                          {associationPosts.length === 0 ? (
                            <p className="rounded-xl border border-dashed border-[#DDE3DA] bg-[#F7F8F5] p-4 text-xs text-[#5C6B63]">
                              {c.association.noPostsYet}
                            </p>
                          ) : (
                            associationPosts.map((post) => (
                              <article
                                key={post.id}
                                className="rounded-xl border border-[#EEF2EC] bg-[#F7F8F5] p-4 space-y-1.5"
                              >
                                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-semibold text-[#134E3A]">
                                  <span>{c.association.categories[post.category]}</span>
                                  <span className="font-mono text-[#5C6B63]">
                                    {post.eventDate ? `${post.eventDate} · ` : ''}
                                    {post.authorName}
                                  </span>
                                </div>
                                <h4 className="font-display text-sm font-bold text-[#141E19]">
                                  {post.title}
                                </h4>
                                <p className="text-xs leading-relaxed text-[#36443D]">
                                  {post.message}
                                </p>
                              </article>
                            ))
                          )}
                        </div>

                        <form
                          onSubmit={handlePublishClubPost}
                          className="space-y-3 rounded-xl border border-[#EEF2EC] bg-[#F7F8F5] p-4 lg:col-span-5 self-start"
                        >
                          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                            <div>
                              <label htmlFor="assoc-cat" className="block text-xs font-semibold text-[#47554E]">
                                {c.association.postCategoryLabel}
                              </label>
                              <select
                                id="assoc-cat"
                                value={postCategory}
                                onChange={(e) => setPostCategory(e.target.value as AssociationPostCategory)}
                                className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-sm text-[#141E19]"
                              >
                                <option value="akcija">{c.association.categories.akcija}</option>
                                <option value="sastanak">{c.association.categories.sastanak}</option>
                                <option value="dogovor">{c.association.categories.dogovor}</option>
                                <option value="takmicenje">{c.association.categories.takmicenje}</option>
                                <option value="opste">{c.association.categories.opste}</option>
                              </select>
                            </div>
                            <div>
                              <label htmlFor="assoc-date" className="block text-xs font-semibold text-[#47554E]">
                                {c.association.eventDateLabel}
                              </label>
                              <input
                                id="assoc-date"
                                type="date"
                                value={postDate}
                                onChange={(e) => setPostDate(e.target.value)}
                                className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-sm text-[#141E19]"
                              />
                            </div>
                          </div>

                          <div>
                            <label htmlFor="assoc-title" className="block text-xs font-semibold text-[#47554E]">
                              {c.association.postTitleLabel}
                            </label>
                            <input
                              id="assoc-title"
                              type="text"
                              required
                              value={postTitle}
                              onChange={(e) => setPostTitle(e.target.value)}
                              placeholder={c.association.postTitlePlaceholder}
                              className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-sm text-[#141E19]"
                            />
                          </div>

                          <div>
                            <label htmlFor="assoc-msg" className="block text-xs font-semibold text-[#47554E]">
                              {c.association.postMessageLabel}
                            </label>
                            <textarea
                              id="assoc-msg"
                              rows={2}
                              required
                              maxLength={400}
                              value={postMessage}
                              onChange={(e) => setPostMessage(e.target.value)}
                              placeholder={c.association.postMessagePlaceholder}
                              className="mt-1 w-full rounded-xl border border-[#DDE3DA] bg-white p-3 text-sm text-[#141E19]"
                            />
                          </div>

                          <button
                            type="submit"
                            disabled={postingClub}
                            className="min-h-[44px] w-full rounded-xl bg-[#134E3A] px-4 text-xs font-semibold text-white hover:bg-[#0F3F2F] disabled:opacity-60"
                          >
                            {postingClub ? c.association.publishingPost : c.association.publishPostBtn}
                          </button>
                        </form>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Join Existing / Register New Association */}
              <div className="grid grid-cols-1 gap-4 border-t border-[#EEF2EC] pt-4 lg:grid-cols-2">
                <form
                  onSubmit={handleJoinSubmit}
                  className="space-y-3 rounded-xl border border-[#EEF2EC] bg-[#F7F8F5] p-4"
                >
                  <div className="flex items-center gap-2">
                    <UserPlus className="h-4 w-4 text-[#134E3A]" aria-hidden="true" />
                    <h3 className="text-sm font-bold text-[#141E19]">
                      {c.association.joinExistingTitle}
                    </h3>
                  </div>

                  <div>
                    <label htmlFor="join-assoc" className="block text-xs font-semibold text-[#47554E]">
                      {c.association.selectClubLabel}
                    </label>
                    <select
                      id="join-assoc"
                      value={joinAssocId}
                      onChange={(e) => setJoinAssocId(e.target.value)}
                      className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-sm text-[#141E19]"
                    >
                      {associations.map((a) => (
                        <option key={a.id} value={a.id}>
                          {a.name} — {a.river} ({a.city})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="join-code" className="block text-xs font-semibold text-[#47554E]">
                      {c.association.joinCodeLabel}
                    </label>
                    <input
                      id="join-code"
                      type="text"
                      required
                      value={joinCodeInput}
                      onChange={(e) => setJoinCodeInput(e.target.value)}
                      placeholder={c.association.joinCodePlaceholder}
                      className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-sm text-[#141E19]"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={joining || associations.length === 0}
                    className="min-h-[44px] w-full rounded-xl bg-[#134E3A] px-4 text-xs font-semibold text-white hover:bg-[#0F3F2F] disabled:opacity-50"
                  >
                    {joining ? c.association.joining : c.association.joinBtn}
                  </button>
                </form>

                <form
                  onSubmit={handleCreateClubSubmit}
                  className="space-y-3 rounded-xl border border-[#EEF2EC] bg-[#F7F8F5] p-4"
                >
                  <div className="flex items-center gap-2">
                    <Plus className="h-4 w-4 text-[#134E3A]" aria-hidden="true" />
                    <h3 className="text-sm font-bold text-[#141E19]">
                      {c.association.createClubTitle}
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="club-name" className="block text-xs font-semibold text-[#47554E]">
                        {c.association.clubNameLabel}
                      </label>
                      <input
                        id="club-name"
                        type="text"
                        required
                        value={clubName}
                        onChange={(e) => setClubName(e.target.value)}
                        placeholder={c.association.clubNamePlaceholder}
                        className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-sm text-[#141E19]"
                      />
                    </div>
                    <div>
                      <label htmlFor="club-river" className="block text-xs font-semibold text-[#47554E]">
                        {c.association.riverLabel}
                      </label>
                      <input
                        id="club-river"
                        type="text"
                        required
                        value={clubRiver}
                        onChange={(e) => setClubRiver(e.target.value)}
                        className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-sm text-[#141E19]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="club-city" className="block text-xs font-semibold text-[#47554E]">
                        {c.association.cityLabel}
                      </label>
                      <input
                        id="club-city"
                        type="text"
                        required
                        value={clubCity}
                        onChange={(e) => setClubCity(e.target.value)}
                        className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 text-sm text-[#141E19]"
                      />
                    </div>
                    <div>
                      <label htmlFor="club-code" className="block text-xs font-semibold text-[#47554E]">
                        {c.association.setCodeLabel}
                      </label>
                      <input
                        id="club-code"
                        type="text"
                        required
                        minLength={3}
                        maxLength={32}
                        value={clubCode}
                        onChange={(e) => setClubCode(e.target.value)}
                        placeholder={c.association.setCodePlaceholder}
                        className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-white px-3 font-mono text-sm text-[#141E19]"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={creatingClub}
                    className="min-h-[44px] w-full rounded-xl border border-[#134E3A] bg-white px-4 text-xs font-semibold text-[#134E3A] hover:bg-[#EEF2EC] disabled:opacity-60"
                  >
                    {creatingClub ? c.association.creating : c.association.createBtn}
                  </button>
                </form>
              </div>
            </div>
          )}
        </section>
      )}
    </section>
  );
};
