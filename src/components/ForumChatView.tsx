import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Building2,
  Camera,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Globe2,
  Lock,
  Megaphone,
  MessageCircle,
  MessageSquare,
  Plus,
  Search,
  Send,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  Trophy,
  Unlock,
  Waves,
  Wrench,
  X,
} from 'lucide-react';
import { useEnabledCountries } from '../context/EnabledCountriesContext';
import { getLocalizedCountryName } from '../data/europeanCountries';
import { useI18n } from '../i18n/I18nContext';
import { getPhaseBText } from '../i18n/phaseBTranslations';
import { getPhaseCText } from '../i18n/phaseCTranslations';
import {
  ChatAnnouncement,
  ChatAnnouncementAudience,
  ChatAnnouncementSeverity,
  ForumAdminStatus,
  ForumPost,
  ForumReply,
  ForumRoom,
} from '../types/fishing';
import { compressImageFile } from '../utils/imageUtils';

export interface ForumPostingOrgOption {
  id: string;
  name: string;
  kind: 'association' | 'federation' | 'warden';
}

interface ForumChatViewProps {
  posts: ForumPost[];
  repliesByPost: Record<string, ForumReply[]>;
  myRecentStrikesCount: number;
  muteUntilIso?: string | null;
  activeRiver: string;
  activeCountryCode?: string;
  currentUserId?: string;
  currentUserName?: string;
  isSignedIn: boolean;
  isAdmin: boolean;
  initialRoom?: ForumRoom | null;
  onConsumeInitialRoom?: () => void;
  userAssocIds?: string[];
  postingOrgs?: ForumPostingOrgOption[];
  onSignIn: () => void;
  onCreatePost: (payload: {
    room: ForumRoom;
    title: string;
    body: string;
    countryCode?: string;
    riverName?: string;
    waterCondition?: string;
    baitUsed?: string;
    photoDataUrl?: string;
    assocId?: string;
    orgName?: string;
    orgKind?: 'association' | 'federation' | 'warden';
  }) => Promise<void>;
  onAddReply: (post: ForumPost, body: string) => Promise<void>;
  onDeletePost: (postId: string) => Promise<void>;
  onDeleteReply: (postId: string, replyId: string) => Promise<void>;
  onLoadReplies: (postId: string) => void;
  onAdminUpdatePost?: (
    postId: string,
    patch: { adminStatus?: ForumAdminStatus; adminReply?: string; isLocked?: boolean }
  ) => Promise<void>;
  announcements?: ChatAnnouncement[];
  userAudiences?: ChatAnnouncementAudience[];
  onCreateAnnouncement?: (payload: {
    title: string;
    body: string;
    countryCode: string;
    audiences: ChatAnnouncementAudience[];
    severity: ChatAnnouncementSeverity;
  }) => Promise<void>;
  onDeleteAnnouncement?: (announcementId: string) => Promise<void>;
}

const ANNOUNCEMENT_AUDIENCE_OPTIONS: {
  value: ChatAnnouncementAudience;
  label: string;
}[] = [
  { value: 'all', label: 'Svima' },
  { value: 'members', label: 'Članovima' },
  { value: 'associations', label: 'Udruženjima i savezima' },
  { value: 'organizers', label: 'Organizatorima' },
  { value: 'sponsors', label: 'Sponzorima sajta' },
  { value: 'wardens', label: 'Ribočuvarima' },
];

const ANNOUNCEMENT_AUDIENCE_LABEL: Record<ChatAnnouncementAudience, string> = {
  all: 'Svima',
  members: 'Članovima',
  associations: 'Udruženjima i savezima',
  organizers: 'Organizatorima',
  sponsors: 'Sponzorima sajta',
  wardens: 'Ribočuvarima',
};

const ANNOUNCEMENT_SEVERITY_STYLES: Record<
  ChatAnnouncementSeverity,
  { label: string; cardCls: string; badgeCls: string; iconCls: string }
> = {
  info: {
    label: 'Obaveštenje',
    cardCls: 'border-[#134E3A]/30 bg-[#ECFDF5]/80 text-[#141E19]',
    badgeCls: 'bg-[#134E3A] text-white',
    iconCls: 'text-[#134E3A]',
  },
  important: {
    label: 'Važno',
    cardCls: 'border-[#D97706]/40 bg-[#FFFBEB] text-[#78350F]',
    badgeCls: 'bg-[#D97706] text-white',
    iconCls: 'text-[#B45309]',
  },
  urgent: {
    label: 'Hitno',
    cardCls: 'border-[#DC2626]/40 bg-[#FEF2F2] text-[#7F1D1D]',
    badgeCls: 'bg-[#DC2626] text-white',
    iconCls: 'text-[#DC2626]',
  },
};

const ROOM_META: Record<
  ForumRoom,
  {
    label: string;
    shortLabel: string;
    description: string;
    titlePh: string;
    bodyPh: string;
    icon: React.FC<{ className?: string }>;
  }
> = {
  izvestaji_vode: {
    label: 'Izveštaji sa voda',
    shortLabel: 'Izveštaji sa voda',
    description:
      'Javni izveštaji ribolovaca sa reka i jezera — stanje vode, vodostaj, mamci i aktivnost ribe.',
    titlePh: 'npr. Dunav kod Apatina — voda bistra, radi deverika',
    bodyPh: 'Opiši stanje vode, dubinu, mamac, temperaturu ili aktivnost ribe na vodi...',
    icon: Waves,
  },
  takmicenja_diskusija: {
    label: 'Takmičenja – diskusije',
    shortLabel: 'Takmičenja',
    description:
      'Utisci sa kupova, pravila, mamci za takmičenja, sektori i sportsko druženje.',
    titlePh: 'npr. Utisci sa prolećnog feeder kupa na Tisi',
    bodyPh: 'Podeli utiske sa takmičenja, predlog za pravila ili pitanje oko tehnike...',
    icon: Trophy,
  },
  opsta_soba: {
    label: 'Opšta soba (Chat)',
    shortLabel: 'Opšta soba',
    description:
      'Ribolovačko ćaskanje o opremi, štapovima, čamcima, prihrani i iskustvima sa obale.',
    titlePh: 'npr. Preporuka za feeder štap 3.60m za bržu vodu',
    bodyPh: 'Napiši poruku ili pokreni temu za ribolovce...',
    icon: MessageCircle,
  },
  pitanja_adminu: {
    label: 'Pitanja administratoru & Predlozi',
    shortLabel: 'Pitanja adminu',
    description:
      'Prijavi grešku na sajtu (bag), predloži novu funkciju ili pitaj administratora za pomoć.',
    titlePh: 'npr. Predlog za dodatnu mernu stanicu / prijava greške na mapi',
    bodyPh: 'Opiši jasno šta baguje ili šta bi voleo da doradimo u aplikaciji...',
    icon: Wrench,
  },
  udruzenja_info: {
    label: 'Udruženja & Klubovi — Info',
    shortLabel: 'Udruženja',
    description:
      'Zvanične objave, radne akcije, skupštine i sobe za chat registrovanih ribolovačkih udruženja i klubova.',
    titlePh: 'npr. Redovna skupština udruženja i raspodela dozvola',
    bodyPh: 'Napiši obaveštenje za članove udruženja ili otvori sobu za dogovor...',
    icon: Building2,
  },
  savezi_info: {
    label: 'Savezi & Asocijacije — Info',
    shortLabel: 'Savezi',
    description:
      'Zvanična saopštenja, pravilnici, kalendari i vesti nacionalnih saveza i asocijacija.',
    titlePh: 'npr. Kalendar državnih liga i promene pravilnika za sezonu',
    bodyPh: 'Objavi zvaničnu informaciju saveza ili asocijacije za klubove i ribolovce...',
    icon: Globe2,
  },
  ribocuvari_forum: {
    label: 'Ribočuvarski forum',
    shortLabel: 'Ribočuvari',
    description:
      'Informacije sa terena, lovostaji, režimi ribolova i pitanja ribočuvarskim službama.',
    titlePh: 'npr. Pojačane kontrole i lovostaj na smuđa na sektoru Dunav II',
    bodyPh: 'Podeli zvaničnu informaciju sa terena, zabranu ili postavi pitanje službi...',
    icon: Shield,
  },
};

const WATER_CONDITION_OPTIONS = [
  'Bistra i stabilna',
  'Blago zamućena',
  'Mutna / u porastu',
  'Nizak vodostaj',
  'Visok vodostaj',
  'Mirna / bez vetra',
];

const ADMIN_STATUS_STYLES: Record<ForumAdminStatus, { label: string; cls: string }> = {
  novo: { label: 'Novo', cls: 'bg-[#FEF3C7] text-[#92400E]' },
  u_obradi: { label: 'U obradi', cls: 'bg-[#DBEAFE] text-[#1E40AF]' },
  reseno: { label: 'Rešeno', cls: 'bg-[#DCFCE7] text-[#166534]' },
};

export const ForumChatView: React.FC<ForumChatViewProps> = ({
  posts,
  repliesByPost,
  myRecentStrikesCount,
  muteUntilIso,
  activeRiver,
  activeCountryCode = 'RS',
  currentUserId,
  isSignedIn,
  isAdmin,
  initialRoom = null,
  onConsumeInitialRoom,
  userAssocIds = [],
  postingOrgs = [],
  onSignIn,
  onCreatePost,
  onAddReply,
  onDeletePost,
  onDeleteReply,
  onLoadReplies,
  onAdminUpdatePost,
  announcements = [],
  userAudiences = [],
  onCreateAnnouncement,
  onDeleteAnnouncement,
}) => {
  const { lang, locale } = useI18n();
  const { enabledCountries, isMultiCountry } = useEnabledCountries();
  const pb = getPhaseBText(lang);
  const pc = getPhaseCText(lang);
  const [activeRoom, setActiveRoom] = useState<ForumRoom>(initialRoom || 'izvestaji_vode');
  const [activeTopicId, setActiveTopicId] = useState<string | null>(null);
  const [countryFilter, setCountryFilter] = useState<string>('ALL');
  const [myAssocOnly, setMyAssocOnly] = useState<boolean>(false);
  const [topicSearch, setTopicSearch] = useState<string>('');
  const [showComposer, setShowComposer] = useState(false);

  // Admin targeted announcements state
  const [showAnnComposer, setShowAnnComposer] = useState(false);
  const [annCountry, setAnnCountry] = useState<string>('ALL');
  const [annAudiences, setAnnAudiences] = useState<ChatAnnouncementAudience[]>(['all']);
  const [annSeverity, setAnnSeverity] = useState<ChatAnnouncementSeverity>('info');
  const [annTitle, setAnnTitle] = useState('');
  const [annBody, setAnnBody] = useState('');
  const [annBusy, setAnnBusy] = useState(false);
  const [annError, setAnnError] = useState<string | null>(null);
  const [annSuccess, setAnnSuccess] = useState<string | null>(null);
  const [annIndex, setAnnIndex] = useState(0);
  const [annDeletingId, setAnnDeletingId] = useState<string | null>(null);

  const visibleAnnouncements = useMemo(() => {
    const sorted = [...announcements].sort((a, b) =>
      (b.createdAtIso || '').localeCompare(a.createdAtIso || '')
    );
    if (isAdmin) return sorted;
    return sorted.filter((a) => {
      if (!a.isActive) return false;
      const countryOk = a.countryCode === 'ALL' || a.countryCode === activeCountryCode;
      if (!countryOk) return false;
      if (a.audiences.includes('all')) return true;
      return a.audiences.some((aud) => userAudiences.includes(aud));
    });
  }, [announcements, isAdmin, activeCountryCode, userAudiences]);

  useEffect(() => {
    if (annIndex >= visibleAnnouncements.length && visibleAnnouncements.length > 0) {
      setAnnIndex(0);
    }
  }, [visibleAnnouncements.length, annIndex]);

  const toggleAnnAudience = (aud: ChatAnnouncementAudience) => {
    if (aud === 'all') {
      setAnnAudiences(['all']);
      return;
    }
    setAnnAudiences((prev) => {
      const withoutAll = prev.filter((item) => item !== 'all');
      if (withoutAll.includes(aud)) {
        const next = withoutAll.filter((item) => item !== aud);
        return next.length === 0 ? ['all'] : next;
      }
      return [...withoutAll, aud];
    });
  };

  const handleCreateAnnouncementSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!onCreateAnnouncement) return;
    setAnnError(null);
    setAnnSuccess(null);
    if (annTitle.trim().length < 2 || annBody.trim().length < 2) {
      setAnnError('Unesi naslov i tekst obaveštenja (najmanje 2 znaka).');
      return;
    }
    setAnnBusy(true);
    try {
      await onCreateAnnouncement({
        title: annTitle.trim().slice(0, 120),
        body: annBody.trim().slice(0, 600),
        countryCode: annCountry,
        audiences: annAudiences.length > 0 ? annAudiences : ['all'],
        severity: annSeverity,
      });
      setAnnTitle('');
      setAnnBody('');
      setAnnAudiences(['all']);
      setAnnCountry('ALL');
      setAnnSeverity('info');
      setShowAnnComposer(false);
      setAnnIndex(0);
      setAnnSuccess('Obaveštenje je objavljeno u chat traci.');
    } catch (err) {
      setAnnError(err instanceof Error ? err.message : 'Obaveštenje nije moglo biti sačuvano.');
    } finally {
      setAnnBusy(false);
    }
  };

  const handleDeleteAnnouncementClick = async (announcementId: string) => {
    if (!onDeleteAnnouncement) return;
    setAnnDeletingId(announcementId);
    try {
      await onDeleteAnnouncement(announcementId);
    } finally {
      setAnnDeletingId(null);
    }
  };

  // Sync external room jump (e.g. from Break Digest or Organizacije)
  useEffect(() => {
    if (initialRoom) {
      setActiveRoom(initialRoom);
      setActiveTopicId(null);
      onConsumeInitialRoom?.();
    }
  }, [initialRoom, onConsumeInitialRoom]);

  // New topic composer state
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [postCountry, setPostCountry] = useState(activeCountryCode || 'RS');
  const [postRiver, setPostRiver] = useState(activeRiver);
  const [waterCondition, setWaterCondition] = useState(WATER_CONDITION_OPTIONS[0]);
  const [baitUsed, setBaitUsed] = useState('');
  const [selectedPostingOrgKey, setSelectedPostingOrgKey] = useState<string>('');
  const [photoDataUrl, setPhotoDataUrl] = useState<string | undefined>(undefined);
  const [photoBusy, setPhotoBusy] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [postError, setPostError] = useState<string | null>(null);
  const [postSuccess, setPostSuccess] = useState<string | null>(null);

  // Active topic room reply state
  const [replyDraft, setReplyDraft] = useState('');
  const [replySubmitting, setReplySubmitting] = useState(false);
  const [replyError, setReplyError] = useState<string | null>(null);

  // Admin reply controls
  const [adminReplyDraft, setAdminReplyDraft] = useState('');
  const [adminStatusBusy, setAdminStatusBusy] = useState(false);

  const isMuted = Boolean(muteUntilIso && Date.parse(muteUntilIso) > Date.now());
  const muteUntilFormatted = useMemo(() => {
    if (!muteUntilIso) return '';
    const d = new Date(muteUntilIso);
    if (Number.isNaN(d.getTime())) return '';
    return d.toLocaleString(locale, {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  }, [muteUntilIso, locale]);

  const roomCounts = useMemo(() => {
    const counts: Record<ForumRoom, number> = {
      izvestaji_vode: 0,
      takmicenja_diskusija: 0,
      opsta_soba: 0,
      pitanja_adminu: 0,
      udruzenja_info: 0,
      savezi_info: 0,
      ribocuvari_forum: 0,
    };
    posts.forEach((p) => {
      if (counts[p.room] !== undefined) counts[p.room] += 1;
    });
    return counts;
  }, [posts]);

  const matchingPostingOrgs = useMemo(() => {
    if (activeRoom === 'udruzenja_info') {
      return postingOrgs.filter((o) => o.kind === 'association');
    }
    if (activeRoom === 'savezi_info') {
      return postingOrgs.filter((o) => o.kind === 'federation');
    }
    if (activeRoom === 'ribocuvari_forum') {
      return postingOrgs.filter((o) => o.kind === 'warden' || o.kind === 'association' || o.kind === 'federation');
    }
    return [];
  }, [activeRoom, postingOrgs]);

  useEffect(() => {
    if (matchingPostingOrgs.length > 0) {
      setSelectedPostingOrgKey(`${matchingPostingOrgs[0].kind}::${matchingPostingOrgs[0].id}`);
    } else {
      setSelectedPostingOrgKey('');
    }
  }, [activeRoom, matchingPostingOrgs]);

  const filteredTopics = useMemo(() => {
    const q = topicSearch.trim().toLowerCase();
    return posts.filter((p) => {
      if (p.room !== activeRoom) return false;
      if (activeRoom === 'izvestaji_vode' && countryFilter !== 'ALL' && p.countryCode) {
        if (p.countryCode !== countryFilter) return false;
      }
      if (activeRoom === 'udruzenja_info' && myAssocOnly && userAssocIds.length > 0) {
        if (!p.assocId || !userAssocIds.includes(p.assocId)) return false;
      }
      if (q) {
        const hay = `${p.title} ${p.body} ${p.authorName} ${p.river || ''} ${p.baitUsed || ''} ${p.orgName || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [posts, activeRoom, countryFilter, myAssocOnly, userAssocIds, topicSearch]);

  const activeTopic = useMemo(
    () => (activeTopicId ? posts.find((p) => p.id === activeTopicId) || null : null),
    [posts, activeTopicId]
  );

  // Load replies automatically when entering a topic room
  useEffect(() => {
    if (activeTopicId) {
      onLoadReplies(activeTopicId);
      setReplyError(null);
    }
  }, [activeTopicId]);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoBusy(true);
    setPostError(null);
    try {
      const compressed = await compressImageFile(file, 900, 0.72, 240000);
      setPhotoDataUrl(compressed);
    } catch {
      setPostError('Fotografija je prevelika ili nepodržanog formata.');
    } finally {
      setPhotoBusy(false);
      e.target.value = '';
    }
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPostError(null);
    setPostSuccess(null);
    if (!isSignedIn) {
      onSignIn();
      return;
    }
    if (isMuted && !isAdmin) {
      setPostError(
        `Pisanje je privremeno zaključano do ${muteUntilFormatted} zbog 3 prekršaja pravila.`
      );
      return;
    }
    if (title.trim().length < 2 || body.trim().length < 2) {
      setPostError('Unesi naslov teme i prvu poruku.');
      return;
    }
    setSubmitting(true);
    try {
      const chosenOrg = matchingPostingOrgs.find(
        (o) => `${o.kind}::${o.id}` === selectedPostingOrgKey
      );
      await onCreatePost({
        room: activeRoom,
        title: title.trim().slice(0, 140),
        body: body.trim().slice(0, 1500),
        countryCode: activeRoom === 'izvestaji_vode' ? postCountry : undefined,
        riverName:
          activeRoom === 'izvestaji_vode'
            ? postRiver.trim().slice(0, 80) || activeRiver
            : undefined,
        waterCondition: activeRoom === 'izvestaji_vode' ? waterCondition : undefined,
        baitUsed:
          activeRoom === 'izvestaji_vode' && baitUsed.trim()
            ? baitUsed.trim().slice(0, 80)
            : undefined,
        photoDataUrl: activeRoom === 'izvestaji_vode' ? photoDataUrl : undefined,
        assocId: chosenOrg?.kind === 'association' ? chosenOrg.id : undefined,
        orgName: chosenOrg?.name,
        orgKind: chosenOrg?.kind,
      });
      setTitle('');
      setBody('');
      setBaitUsed('');
      setPhotoDataUrl(undefined);
      setShowComposer(false);
      setPostSuccess('Nova tema je otvorena i prošla je automatsku proveru.');
    } catch (err) {
      setPostError(err instanceof Error ? err.message : 'Tema nije mogla biti sačuvana.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReplySubmit = async (e: React.FormEvent, post: ForumPost) => {
    e.preventDefault();
    const draft = replyDraft.trim();
    if (!draft) return;
    if (!isSignedIn) {
      onSignIn();
      return;
    }
    setReplyError(null);
    setReplySubmitting(true);
    try {
      await onAddReply(post, draft.slice(0, 800));
      setReplyDraft('');
    } catch (err) {
      setReplyError(err instanceof Error ? err.message : 'Poruka nije prošla proveru.');
    } finally {
      setReplySubmitting(false);
    }
  };

  const handleAdminAction = async (
    postId: string,
    patch: { adminStatus?: ForumAdminStatus; adminReply?: string; isLocked?: boolean }
  ) => {
    if (!onAdminUpdatePost) return;
    setAdminStatusBusy(true);
    try {
      await onAdminUpdatePost(postId, patch);
      if (patch.adminReply !== undefined) {
        setAdminReplyDraft('');
      }
    } finally {
      setAdminStatusBusy(false);
    }
  };

  const roomInfo = ROOM_META[activeRoom];

  return (
    <div className="space-y-5">
      {/* Header + 4 Category Rooms */}
      <section className="rounded-2xl border border-[#DDE3DA] bg-white p-5 space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="font-display text-2xl font-bold text-[#141E19]">
              Ribolovački Forum & Chat
            </h1>
            <p className="text-sm text-[#47554E]">{pb.forumTopicRoomHint}</p>
          </div>
          <button
            type="button"
            onClick={() => {
              if (!isSignedIn) {
                onSignIn();
                return;
              }
              setActiveTopicId(null);
              setShowComposer((v) => !v);
              setPostError(null);
              setPostSuccess(null);
            }}
            className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#134E3A] px-4 text-xs font-semibold text-white hover:bg-[#0F3F2F] whitespace-nowrap"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            {showComposer ? 'Zatvori formu' : pb.forumOpenNewTopic}
          </button>
        </div>

        {/* Targeted Official Announcement Bar (Traka za obaveštenja) */}
        {(isAdmin || visibleAnnouncements.length > 0) && (
          <div className="rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] p-3.5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#134E3A] text-white">
                  <Megaphone className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <h2 className="text-xs font-bold uppercase tracking-wider text-[#141E19]">
                    Traka za obaveštenja
                  </h2>
                  <p className="text-[11px] text-[#5C6B63]">
                    {isAdmin
                      ? `Aktivnih obaveštenja: ${visibleAnnouncements.length} · Ciljanje po državama i grupama`
                      : `Zvanična obaveštenja za tvoj nalog i državu (${visibleAnnouncements.length})`}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {visibleAnnouncements.length > 1 && (
                  <div className="inline-flex items-center gap-1 rounded-lg border border-[#DDE3DA] bg-white px-1.5 py-1 text-[11px] font-semibold text-[#141E19]">
                    <button
                      type="button"
                      onClick={() =>
                        setAnnIndex(
                          (prev) =>
                            (prev - 1 + visibleAnnouncements.length) % visibleAnnouncements.length
                        )
                      }
                      aria-label="Prethodno obaveštenje"
                      className="rounded p-0.5 hover:bg-[#EEF2EC]"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <span className="px-1 tabular-nums">
                      {annIndex + 1}/{visibleAnnouncements.length}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setAnnIndex((prev) => (prev + 1) % visibleAnnouncements.length)
                      }
                      aria-label="Sledeće obaveštenje"
                      className="rounded p-0.5 hover:bg-[#EEF2EC]"
                    >
                      <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                )}

                {isAdmin && onCreateAnnouncement && (
                  <button
                    type="button"
                    onClick={() => {
                      setShowAnnComposer((v) => !v);
                      setAnnError(null);
                      setAnnSuccess(null);
                    }}
                    className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg bg-[#134E3A] px-3 text-[11px] font-semibold text-white hover:bg-[#0F3F2F]"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    {showAnnComposer ? 'Zatvori' : 'Novo obaveštenje'}
                  </button>
                )}
              </div>
            </div>

            {annSuccess && (
              <div className="flex items-center justify-between gap-2 rounded-lg border border-[#134E3A]/25 bg-[#ECFDF5] px-3 py-2 text-[11px] font-semibold text-[#134E3A]">
                <span>{annSuccess}</span>
                <button
                  type="button"
                  onClick={() => setAnnSuccess(null)}
                  className="text-[#134E3A] hover:opacity-75"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            )}

            {/* Admin Composer Form */}
            {isAdmin && showAnnComposer && onCreateAnnouncement && (
              <form
                onSubmit={handleCreateAnnouncementSubmit}
                className="rounded-xl border border-[#134E3A]/25 bg-white p-3.5 space-y-3"
              >
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-[#36443D]">
                      Država
                    </label>
                    <select
                      value={annCountry}
                      onChange={(e) => setAnnCountry(e.target.value)}
                      className="w-full rounded-lg border border-[#CBD5CC] bg-[#F7F8F5] px-2.5 py-2 text-xs text-[#141E19] focus:border-[#134E3A] focus:outline-none"
                    >
                      <option value="ALL">Sve države (ALL)</option>
                      {enabledCountries.map((c) => (
                        <option key={c.code} value={c.code}>
                          {getLocalizedCountryName(c.code, lang)} ({c.code})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-[#36443D]">
                      Brzi izbor primaoca
                    </label>
                    <select
                      value={annAudiences.length === 1 ? annAudiences[0] : 'custom'}
                      onChange={(e) => {
                        const val = e.target.value;
                        if (val !== 'custom') {
                          setAnnAudiences([val as ChatAnnouncementAudience]);
                        }
                      }}
                      className="w-full rounded-lg border border-[#CBD5CC] bg-[#F7F8F5] px-2.5 py-2 text-xs text-[#141E19] focus:border-[#134E3A] focus:outline-none"
                    >
                      {ANNOUNCEMENT_AUDIENCE_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                      {annAudiences.length > 1 && (
                        <option value="custom">
                          Više grupa ({annAudiences.length})
                        </option>
                      )}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-[#36443D]">
                      Prioritet trake
                    </label>
                    <select
                      value={annSeverity}
                      onChange={(e) => setAnnSeverity(e.target.value as ChatAnnouncementSeverity)}
                      className="w-full rounded-lg border border-[#CBD5CC] bg-[#F7F8F5] px-2.5 py-2 text-xs text-[#141E19] focus:border-[#134E3A] focus:outline-none"
                    >
                      <option value="info">Obaveštenje (Zeleno)</option>
                      <option value="important">Važno (Narandžasto)</option>
                      <option value="urgent">Hitno (Crveno)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <span className="mb-1.5 block text-[11px] font-semibold text-[#36443D]">
                    Ciljne grupe (možeš izabrati jednu ili kombinovati više):
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {ANNOUNCEMENT_AUDIENCE_OPTIONS.map((opt) => {
                      const active = annAudiences.includes(opt.value);
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => toggleAnnAudience(opt.value)}
                          className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                            active
                              ? 'border-[#134E3A] bg-[#134E3A] text-white'
                              : 'border-[#CBD5CC] bg-[#F7F8F5] text-[#36443D] hover:bg-[#EEF2EC]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-2">
                  <input
                    type="text"
                    required
                    maxLength={120}
                    value={annTitle}
                    onChange={(e) => setAnnTitle(e.target.value)}
                    placeholder="Naslov obaveštenja (npr. Produžen rok za prijavu udruženja / Važna izmena za sponzore)"
                    className="w-full rounded-lg border border-[#CBD5CC] bg-white px-3 py-2 text-xs text-[#141E19] focus:border-[#134E3A] focus:outline-none"
                  />
                  <textarea
                    required
                    rows={2}
                    maxLength={600}
                    value={annBody}
                    onChange={(e) => setAnnBody(e.target.value)}
                    placeholder="Tekst obaveštenja koje će videti izabrane grupe i država..."
                    className="w-full rounded-lg border border-[#CBD5CC] bg-white px-3 py-2 text-xs text-[#141E19] focus:border-[#134E3A] focus:outline-none"
                  />
                </div>

                {annError && (
                  <p className="text-[11px] font-semibold text-[#B91C1C]">{annError}</p>
                )}

                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowAnnComposer(false)}
                    className="rounded-lg border border-[#CBD5CC] px-3 py-1.5 text-xs font-semibold text-[#47554E] hover:bg-[#F7F8F5]"
                  >
                    Otkaži
                  </button>
                  <button
                    type="submit"
                    disabled={annBusy}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#134E3A] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#0F3F2F] disabled:opacity-50"
                  >
                    <Send className="h-3.5 w-3.5" aria-hidden="true" />
                    {annBusy ? 'Objavljujem...' : 'Objavi obaveštenje'}
                  </button>
                </div>
              </form>
            )}

            {/* Active Announcement Display */}
            {visibleAnnouncements.length > 0 ? (
              (() => {
                const currentAnn =
                  visibleAnnouncements[Math.min(annIndex, visibleAnnouncements.length - 1)];
                const sevStyle =
                  ANNOUNCEMENT_SEVERITY_STYLES[currentAnn.severity] ||
                  ANNOUNCEMENT_SEVERITY_STYLES.info;
                const countryLabel =
                  currentAnn.countryCode === 'ALL'
                    ? 'Sve države'
                    : `${getLocalizedCountryName(currentAnn.countryCode, lang)} (${currentAnn.countryCode})`;
                const createdLabel = currentAnn.createdAtIso
                  ? new Date(currentAnn.createdAtIso).toLocaleDateString(locale, {
                      day: '2-digit',
                      month: '2-digit',
                      year: 'numeric',
                    })
                  : '';
                return (
                  <div className={`rounded-xl border px-3.5 py-3 space-y-1.5 ${sevStyle.cardCls}`}>
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`rounded px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${sevStyle.badgeCls}`}
                        >
                          {sevStyle.label}
                        </span>
                        <span className="rounded bg-white/80 px-2 py-0.5 text-[10px] font-semibold text-[#141E19] border border-black/10">
                          {countryLabel}
                        </span>
                        {currentAnn.audiences.map((aud) => (
                          <span
                            key={aud}
                            className="rounded bg-white/80 px-2 py-0.5 text-[10px] font-semibold text-[#36443D] border border-black/10"
                          >
                            {ANNOUNCEMENT_AUDIENCE_LABEL[aud] || aud}
                          </span>
                        ))}
                        {createdLabel && (
                          <span className="text-[10px] opacity-75">{createdLabel}</span>
                        )}
                      </div>

                      {isAdmin && onDeleteAnnouncement && (
                        <button
                          type="button"
                          disabled={annDeletingId === currentAnn.id}
                          onClick={() => handleDeleteAnnouncementClick(currentAnn.id)}
                          className="inline-flex items-center gap-1 rounded-md border border-[#DC2626]/30 bg-white/90 px-2 py-0.5 text-[10px] font-semibold text-[#B91C1C] hover:bg-[#FEE2E2] disabled:opacity-50"
                          title="Obriši obaveštenje"
                        >
                          <Trash2 className="h-3 w-3" aria-hidden="true" />
                          Obriši
                        </button>
                      )}
                    </div>
                    <p className="text-xs font-bold leading-snug">{currentAnn.title}</p>
                    <p className="text-[11px] leading-relaxed whitespace-pre-line opacity-90">
                      {currentAnn.body}
                    </p>
                  </div>
                );
              })()
            ) : (
              isAdmin &&
              !showAnnComposer && (
                <p className="text-[11px] text-[#5C6B63]">
                  Trenutno nema objavljenih obaveštenja. Klikni „Novo obaveštenje“ da pošalješ
                  poruku po državama i grupama.
                </p>
              )
            )}
          </div>
        )}

        {/* AI Moderator Rules Banner */}
        <div className="flex items-start gap-2.5 rounded-xl border border-[#134E3A]/25 bg-[#EEF2EC]/80 px-4 py-2.5 text-xs text-[#141E19]">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#134E3A]" aria-hidden="true" />
          <p className="text-[11px] leading-relaxed text-[#36443D]">
            <strong className="text-[#134E3A]">AI Moderator 24/7:</strong> Zabranjeni su politika,
            psovanje, pretnje, uvrede, krivolov i spam. Nakon 3 blokirana pokušaja sledi 24h zabrana.
          </p>
        </div>

        {isSignedIn && myRecentStrikesCount > 0 && !isAdmin && (
          <div
            className={`flex items-start gap-2.5 rounded-xl border px-4 py-3 text-xs font-semibold ${
              isMuted
                ? 'border-[#FCA5A5] bg-[#FEF2F2] text-[#991B1B]'
                : 'border-[#F59E0B]/40 bg-[#FEF3C7]/70 text-[#92400E]'
            }`}
          >
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <div>
              {isMuted ? (
                <p>
                  Tvoj nalog ima privremenu 24h zabranu pisanja (do {muteUntilFormatted}) zbog{' '}
                  {myRecentStrikesCount} blokirana pokušaja.
                </p>
              ) : (
                <p>
                  Opomena: {myRecentStrikesCount}/3 blokirana pokušaja u poslednja 24h.
                </p>
              )}
            </div>
          </div>
        )}

        {/* 7 Category Room Tabs (4 Community + 3 Official Org Channels) */}
        <div className="space-y-2">
          <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
            {(
              ['izvestaji_vode', 'takmicenja_diskusija', 'opsta_soba', 'pitanja_adminu'] as ForumRoom[]
            ).map((room) => {
              const meta = ROOM_META[room];
              const Icon = meta.icon;
              const active = activeRoom === room;
              return (
                <button
                  key={room}
                  type="button"
                  onClick={() => {
                    setActiveRoom(room);
                    setActiveTopicId(null);
                    setPostError(null);
                  }}
                  className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-left text-xs font-semibold transition-colors ${
                    active
                      ? 'border-[#134E3A] bg-[#134E3A] text-white'
                      : 'border-[#DDE3DA] bg-[#F7F8F5] text-[#141E19] hover:bg-[#EEF2EC]'
                  }`}
                >
                  <span className="inline-flex items-center gap-1.5 min-w-0">
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span className="truncate">{meta.shortLabel}</span>
                  </span>
                  <span
                    className={`rounded-md px-1.5 py-0.5 font-mono text-[10px] font-bold ${
                      active ? 'bg-white/20 text-white' : 'bg-white text-[#5C6B63]'
                    }`}
                  >
                    {roomCounts[room]}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Official Channels: Associations, Federations, Warden Forum */}
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {(
              [
                { room: 'udruzenja_info' as ForumRoom, label: pc.roomAssocInfoShort, icon: Building2 },
                { room: 'savezi_info' as ForumRoom, label: pc.roomFedInfoShort, icon: Globe2 },
                { room: 'ribocuvari_forum' as ForumRoom, label: pc.roomWardenForumShort, icon: Shield },
              ]
            ).map(({ room, label, icon: Icon }) => {
              const active = activeRoom === room;
              return (
                <button
                  key={room}
                  type="button"
                  onClick={() => {
                    setActiveRoom(room);
                    setActiveTopicId(null);
                    setPostError(null);
                  }}
                  className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-left text-xs font-bold transition-colors ${
                    active
                      ? 'border-[#B45309] bg-[#B45309] text-white shadow-sm'
                      : 'border-[#FDE68A] bg-[#FFFBEB] text-[#78350F] hover:bg-[#FEF3C7]'
                  }`}
                >
                  <span className="inline-flex items-center gap-1.5 min-w-0">
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span className="truncate">{label}</span>
                  </span>
                  <span
                    className={`rounded-md px-1.5 py-0.5 font-mono text-[10px] font-bold ${
                      active ? 'bg-white/20 text-white' : 'bg-white text-[#92400E]'
                    }`}
                  >
                    {roomCounts[room]}
                  </span>
                </button>
              );
            })}
          </div>

          <p className="text-[11px] text-[#5C6B63] px-1">
            {activeRoom === 'udruzenja_info'
              ? pc.roomAssocInfoDesc
              : activeRoom === 'savezi_info'
                ? pc.roomFedInfoDesc
                : activeRoom === 'ribocuvari_forum'
                  ? pc.roomWardenForumDesc
                  : roomInfo.description}
          </p>
        </div>
      </section>

      {postSuccess && (
        <div className="flex items-center justify-between rounded-xl border border-[#86EFAC] bg-[#DCFCE7] px-4 py-2.5 text-xs font-semibold text-[#166534]">
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            {postSuccess}
          </span>
          <button type="button" onClick={() => setPostSuccess(null)} className="p-1">
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* New Topic Composer */}
      {showComposer && (
        <form
          onSubmit={handleCreateSubmit}
          className="rounded-2xl border border-[#134E3A]/35 bg-white p-5 space-y-3.5"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-[#141E19]">
              {pb.forumOpenNewTopic} · {roomInfo.label}
            </h2>
            <button
              type="button"
              onClick={() => setShowComposer(false)}
              className="rounded-lg p-1.5 text-[#5C6B63] hover:bg-[#EEF2EC]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {postError && (
            <div className="rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] px-3.5 py-2.5 text-xs font-semibold text-[#991B1B]">
              {postError}
            </div>
          )}

          {activeRoom === 'izvestaji_vode' && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {isMultiCountry && (
              <div>
                <label className="block text-xs font-semibold text-[#47554E]">Država</label>
                <select
                  value={postCountry}
                  onChange={(e) => setPostCountry(e.target.value)}
                  className="mt-1 min-h-[40px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs text-[#141E19]"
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
                <label className="block text-xs font-semibold text-[#47554E]">Reka / Jezero *</label>
                <input
                  type="text"
                  required
                  maxLength={80}
                  value={postRiver}
                  onChange={(e) => setPostRiver(e.target.value)}
                  placeholder="npr. Dunav, Tisa, Drina..."
                  className="mt-1 min-h-[40px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs text-[#141E19]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#47554E]">Stanje vode</label>
                <select
                  value={waterCondition}
                  onChange={(e) => setWaterCondition(e.target.value)}
                  className="mt-1 min-h-[40px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs text-[#141E19]"
                >
                  {WATER_CONDITION_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#47554E]">Mamac / prihrana</label>
                <input
                  type="text"
                  maxLength={80}
                  value={baitUsed}
                  onChange={(e) => setBaitUsed(e.target.value)}
                  placeholder="npr. kukuruz, crvići, boila..."
                  className="mt-1 min-h-[40px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs text-[#141E19]"
                />
              </div>
            </div>
          )}

          {matchingPostingOrgs.length > 0 && (
            <div>
              <label className="block text-xs font-semibold text-[#47554E]">
                {pc.selectPostingOrg}
              </label>
              <select
                value={selectedPostingOrgKey}
                onChange={(e) => setSelectedPostingOrgKey(e.target.value)}
                className="mt-1 min-h-[40px] w-full rounded-xl border border-[#FDE68A] bg-[#FFFBEB] px-3 text-xs font-bold text-[#78350F]"
              >
                {matchingPostingOrgs.map((org) => (
                  <option key={`${org.kind}::${org.id}`} value={`${org.kind}::${org.id}`}>
                    {org.name}
                  </option>
                ))}
                <option value="">— Lična objava / član —</option>
              </select>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-[#47554E]">Naslov teme *</label>
            <input
              type="text"
              required
              maxLength={140}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={roomInfo.titlePh}
              className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-sm text-[#141E19]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#47554E]">Uvodna poruka *</label>
            <textarea
              rows={3}
              required
              maxLength={1500}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder={roomInfo.bodyPh}
              className="mt-1 w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] p-3 text-sm text-[#141E19]"
            />
          </div>

          {activeRoom === 'izvestaji_vode' && (
            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3.5 text-xs font-semibold text-[#134E3A] hover:bg-[#EEF2EC]">
                <Camera className="h-4 w-4" aria-hidden="true" />
                {photoBusy ? 'Obrada slike...' : 'Dodaj sliku (opciono)'}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  className="hidden"
                />
              </label>
              {photoDataUrl && (
                <div className="inline-flex items-center gap-2 rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] p-1.5">
                  <img
                    src={photoDataUrl}
                    alt="Preview"
                    className="h-10 w-14 rounded-lg object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => setPhotoDataUrl(undefined)}
                    className="text-xs font-semibold text-[#991B1B] hover:underline px-1.5"
                  >
                    Ukloni
                  </button>
                </div>
              )}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => setShowComposer(false)}
              className="min-h-[42px] rounded-xl border border-[#DDE3DA] bg-white px-4 text-xs font-semibold text-[#47554E]"
            >
              Otkaži
            </button>
            <button
              type="submit"
              disabled={submitting || photoBusy || (isMuted && !isAdmin)}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#134E3A] px-5 text-xs font-semibold text-white hover:bg-[#0F3F2F] disabled:opacity-50"
            >
              <Send className="h-3.5 w-3.5" aria-hidden="true" />
              {submitting ? '...' : 'Otvori temu'}
            </button>
          </div>
        </form>
      )}

      {/* VIEW A: DEDICATED TOPIC CHAT ROOM */}
      {activeTopic ? (
        (() => {
          const replies = repliesByPost[activeTopic.id] || [];
          const canDeletePost =
            isAdmin || (currentUserId && currentUserId === activeTopic.authorId);
          const statusMeta = activeTopic.adminStatus
            ? ADMIN_STATUS_STYLES[activeTopic.adminStatus]
            : null;

          return (
            <section className="rounded-2xl border border-[#DDE3DA] bg-white p-5 space-y-4">
              {/* Back bar + Actions */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EEF2EC] pb-3">
                <button
                  type="button"
                  onClick={() => setActiveTopicId(null)}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3.5 text-xs font-bold text-[#134E3A] hover:bg-[#EEF2EC]"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  {pb.forumBackToTopics}
                </button>

                <div className="flex items-center gap-1.5">
                  {isAdmin && onAdminUpdatePost && (
                    <button
                      type="button"
                      disabled={adminStatusBusy}
                      onClick={() =>
                        handleAdminAction(activeTopic.id, { isLocked: !activeTopic.isLocked })
                      }
                      className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-[#DDE3DA] bg-white px-3 text-xs font-semibold text-[#47554E] hover:bg-[#EEF2EC]"
                    >
                      {activeTopic.isLocked ? (
                        <Unlock className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      {activeTopic.isLocked ? 'Otključaj' : 'Zaključaj'}
                    </button>
                  )}
                  {canDeletePost && (
                    <button
                      type="button"
                      onClick={async () => {
                        await onDeletePost(activeTopic.id);
                        setActiveTopicId(null);
                      }}
                      className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] px-3 text-xs font-semibold text-[#991B1B] hover:bg-[#FEE2E2]"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Obriši
                    </button>
                  )}
                </div>
              </div>

              {/* Topic Opening Header & Message */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                  <span className="font-bold text-[#134E3A]">{activeTopic.authorName}</span>
                  {activeTopic.createdAtIso && (
                    <span className="inline-flex items-center gap-1 font-mono text-[#5C6B63]">
                      <Clock className="h-3 w-3" aria-hidden="true" />
                      {new Date(activeTopic.createdAtIso).toLocaleString(locale, {
                        day: 'numeric',
                        month: 'short',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  )}
                  {activeTopic.river && (
                    <span className="rounded-md bg-[#EEF2EC] px-2 py-0.5 font-semibold text-[#134E3A]">
                      {activeTopic.countryCode ? `${activeTopic.countryCode} · ` : ''}
                      {activeTopic.river}
                    </span>
                  )}
                  {activeTopic.waterCondition && (
                    <span className="rounded-md border border-[#DDE3DA] bg-[#F7F8F5] px-2 py-0.5 font-medium text-[#36443D]">
                      {activeTopic.waterCondition}
                    </span>
                  )}
                  {activeTopic.baitUsed && (
                    <span className="rounded-md bg-[#FEF3C7] px-2 py-0.5 font-semibold text-[#92400E]">
                      {activeTopic.baitUsed}
                    </span>
                  )}
                  {statusMeta && (
                    <span className={`rounded-md px-2 py-0.5 font-bold ${statusMeta.cls}`}>
                      {statusMeta.label}
                    </span>
                  )}
                  {activeTopic.isLocked && (
                    <span className="inline-flex items-center gap-1 rounded-md bg-[#FEE2E2] px-2 py-0.5 font-bold text-[#991B1B]">
                      <Lock className="h-3 w-3" aria-hidden="true" />
                      Zaključano
                    </span>
                  )}
                </div>

                <h2 className="font-display text-xl font-bold text-[#141E19]">
                  {activeTopic.title}
                </h2>

                <div className="rounded-2xl border border-[#EEF2EC] bg-[#F7F8F5] p-4 space-y-3">
                  <p className="whitespace-pre-line text-sm leading-relaxed text-[#26332D]">
                    {activeTopic.body}
                  </p>
                  {activeTopic.photoDataUrl && (
                    <div className="overflow-hidden rounded-xl border border-[#DDE3DA] bg-white max-w-lg">
                      <img
                        src={activeTopic.photoDataUrl}
                        alt={activeTopic.title}
                        className="max-h-80 w-full object-cover"
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* Official Admin Reply Box */}
              {activeTopic.adminReply && (
                <div className="rounded-xl border border-[#134E3A]/30 bg-[#EEF2EC] p-3.5 text-xs space-y-1">
                  <p className="font-bold text-[#134E3A]">Zvaničan odgovor administratora:</p>
                  <p className="text-[#141E19] whitespace-pre-line">{activeTopic.adminReply}</p>
                </div>
              )}

              {/* Admin controls inside pitanja_adminu */}
              {isAdmin && activeTopic.room === 'pitanja_adminu' && onAdminUpdatePost && (
                <div className="rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] p-3 space-y-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {(['novo', 'u_obradi', 'reseno'] as ForumAdminStatus[]).map((st) => (
                      <button
                        key={st}
                        type="button"
                        disabled={adminStatusBusy}
                        onClick={() => handleAdminAction(activeTopic.id, { adminStatus: st })}
                        className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition-colors ${
                          activeTopic.adminStatus === st
                            ? 'bg-[#134E3A] text-white'
                            : 'border border-[#DDE3DA] bg-white text-[#47554E] hover:bg-[#EEF2EC]'
                        }`}
                      >
                        {ADMIN_STATUS_STYLES[st].label}
                      </button>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      maxLength={800}
                      value={adminReplyDraft}
                      onChange={(e) => setAdminReplyDraft(e.target.value)}
                      placeholder="Upiši zvaničan odgovor administratora..."
                      className="min-h-[38px] flex-1 rounded-xl border border-[#DDE3DA] bg-white px-3 text-xs text-[#141E19]"
                    />
                    <button
                      type="button"
                      disabled={adminStatusBusy || !adminReplyDraft.trim()}
                      onClick={() =>
                        handleAdminAction(activeTopic.id, {
                          adminReply: adminReplyDraft.trim(),
                          adminStatus:
                            activeTopic.adminStatus === 'novo'
                              ? 'u_obradi'
                              : activeTopic.adminStatus,
                        })
                      }
                      className="min-h-[38px] rounded-xl bg-[#134E3A] px-3 text-xs font-semibold text-white disabled:opacity-50"
                    >
                      Sačuvaj
                    </button>
                  </div>
                </div>
              )}

              {/* Chat Thread Replies */}
              <div className="space-y-3 border-t border-[#EEF2EC] pt-4">
                <h3 className="text-xs font-bold uppercase tracking-wide text-[#5C6B63]">
                  {replies.length} {pb.forumMessagesCount}
                </h3>

                {replies.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-[#DDE3DA] bg-[#F7F8F5] p-4 text-center text-xs text-[#5C6B63]">
                    Još nema poruka u ovoj sobi — budi prvi koji će se uključiti!
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {replies.map((rep) => {
                      const canDelReply =
                        isAdmin || (currentUserId && currentUserId === rep.authorId);
                      const isMine = currentUserId && currentUserId === rep.authorId;
                      const repDateLabel = rep.createdAtIso
                        ? new Date(rep.createdAtIso).toLocaleString(locale, {
                            day: 'numeric',
                            month: 'short',
                            hour: '2-digit',
                            minute: '2-digit',
                          })
                        : '';
                      return (
                        <div
                          key={rep.id}
                          className={`rounded-2xl border p-3.5 text-xs space-y-1 ${
                            isMine
                              ? 'border-[#134E3A]/25 bg-[#EEF2EC]/70'
                              : 'border-[#EEF2EC] bg-[#F7F8F5]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-[#134E3A]">{rep.authorName}</span>
                              {repDateLabel && (
                                <span className="font-mono text-[10px] text-[#5C6B63]">
                                  {repDateLabel}
                                </span>
                              )}
                            </div>
                            {canDelReply && (
                              <button
                                type="button"
                                onClick={() => onDeleteReply(activeTopic.id, rep.id)}
                                className="text-[#5C6B63] hover:text-[#991B1B] p-1"
                                title="Obriši poruku"
                              >
                                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                            )}
                          </div>
                          <p className="whitespace-pre-line text-sm text-[#141E19] leading-relaxed">
                            {rep.body}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Chat Reply Input Bar */}
                {activeTopic.isLocked && !isAdmin ? (
                  <p className="rounded-xl bg-[#FEF2F2] px-3.5 py-2 text-xs font-semibold text-[#991B1B]">
                    Ova tema je zaključana za nove poruke.
                  </p>
                ) : (
                  <form
                    onSubmit={(e) => handleReplySubmit(e, activeTopic)}
                    className="space-y-2 pt-2"
                  >
                    {replyError && (
                      <p className="rounded-lg border border-[#FCA5A5] bg-[#FEF2F2] px-3 py-1.5 text-xs font-semibold text-[#991B1B]">
                        {replyError}
                      </p>
                    )}
                    <div className="flex gap-2">
                      <input
                        type="text"
                        maxLength={800}
                        disabled={isMuted && !isAdmin}
                        value={replyDraft}
                        onChange={(e) => setReplyDraft(e.target.value)}
                        placeholder={
                          isSignedIn
                            ? 'Napiši poruku u ovoj sobi...'
                            : 'Prijavi se da učestvuješ u razgovoru...'
                        }
                        className="min-h-[44px] flex-1 rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3.5 text-sm text-[#141E19] focus:border-[#134E3A] focus:outline-none"
                      />
                      <button
                        type="submit"
                        disabled={replySubmitting || (isMuted && !isAdmin) || !replyDraft.trim()}
                        className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#134E3A] px-4 text-xs font-semibold text-white hover:bg-[#0F3F2F] disabled:opacity-50"
                      >
                        <Send className="h-4 w-4" aria-hidden="true" />
                        {replySubmitting ? '...' : 'Pošalji'}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </section>
          );
        })()
      ) : (
        /* VIEW B: CLEAN SCANNABLE LIST OF TOPIC ROOMS */
        <div className="space-y-3">
          {/* Universal Search & Optional Country Filter */}
          <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-[#DDE3DA] bg-white p-3">
            <div className="relative flex-1 min-w-[200px]">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5C6B63]"
                aria-hidden="true"
              />
              <input
                type="text"
                value={topicSearch}
                onChange={(e) => setTopicSearch(e.target.value)}
                placeholder={pb.forumSearchTopics}
                className="min-h-[38px] w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] pl-9 pr-3 text-xs text-[#141E19] focus:border-[#134E3A] focus:outline-none"
              />
            </div>

            {activeRoom === 'udruzenja_info' && userAssocIds.length > 0 && (
              <div className="inline-flex rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] p-1 gap-1">
                <button
                  type="button"
                  onClick={() => setMyAssocOnly(false)}
                  className={`min-h-[32px] rounded-lg px-2.5 text-xs font-semibold whitespace-nowrap ${
                    !myAssocOnly
                      ? 'bg-[#134E3A] text-white'
                      : 'text-[#47554E] hover:text-[#141E19]'
                  }`}
                >
                  {pc.filterAllOrgs}
                </button>
                <button
                  type="button"
                  onClick={() => setMyAssocOnly(true)}
                  className={`min-h-[32px] rounded-lg px-2.5 text-xs font-semibold whitespace-nowrap ${
                    myAssocOnly
                      ? 'bg-[#B45309] text-white'
                      : 'text-[#47554E] hover:text-[#141E19]'
                  }`}
                >
                  {pc.filterMyAssocOnly}
                </button>
              </div>
            )}

            {activeRoom === 'izvestaji_vode' && (
              <>
                {isMultiCountry && (
                <select
                  aria-label="Country"
                  value={countryFilter}
                  onChange={(e) => setCountryFilter(e.target.value)}
                  className="min-h-[38px] rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs font-semibold text-[#141E19]"
                >
                  <option value="ALL">Sve države</option>
                  {enabledCountries.map((co) => (
                    <option key={co.code} value={co.code}>
                      {co.code} · {getLocalizedCountryName(co.code, lang) || co.names.sr}
                    </option>
                  ))}
                </select>
                )}
                <button
                  type="button"
                  onClick={() => setTopicSearch(topicSearch === activeRiver ? '' : activeRiver)}
                  className={`min-h-[38px] rounded-xl border px-3 text-xs font-semibold whitespace-nowrap ${
                    topicSearch === activeRiver
                      ? 'border-[#134E3A] bg-[#134E3A] text-white'
                      : 'border-[#DDE3DA] bg-[#F7F8F5] text-[#134E3A]'
                  }`}
                >
                  {activeRiver}
                </button>
              </>
            )}
          </div>

          {filteredTopics.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#DDE3DA] bg-white p-8 text-center space-y-2">
              <MessageSquare className="mx-auto h-8 w-8 text-[#5C6B63]/60" aria-hidden="true" />
              <p className="text-sm font-semibold text-[#141E19]">
                Još nema otvorenih tema u sobi „{roomInfo.label}“.
              </p>
              <button
                type="button"
                onClick={() => {
                  if (!isSignedIn) {
                    onSignIn();
                    return;
                  }
                  setShowComposer(true);
                }}
                className="mt-2 inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#134E3A] px-4 text-xs font-semibold text-white hover:bg-[#0F3F2F]"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                {pb.forumOpenNewTopic}
              </button>
            </div>
          ) : (
            <div className="overflow-hidden rounded-2xl border border-[#DDE3DA] bg-white divide-y divide-[#EEF2EC]">
              {filteredTopics.map((post) => {
                const repliesLoaded = repliesByPost[post.id]?.length;
                const msgCount =
                  repliesLoaded !== undefined ? repliesLoaded : post.replyCount || 0;
                const statusMeta = post.adminStatus
                  ? ADMIN_STATUS_STYLES[post.adminStatus]
                  : null;

                return (
                  <button
                    key={post.id}
                    type="button"
                    onClick={() => setActiveTopicId(post.id)}
                    className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left transition-colors hover:bg-[#F7F8F5]"
                  >
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <h3 className="font-display text-sm sm:text-base font-bold text-[#141E19] truncate">
                          {post.title}
                        </h3>
                        {post.isLocked && (
                          <Lock className="h-3.5 w-3.5 text-[#991B1B] shrink-0" aria-hidden="true" />
                        )}
                        {statusMeta && (
                          <span
                            className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold ${statusMeta.cls}`}
                          >
                            {statusMeta.label}
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#5C6B63]">
                        {post.orgName && (
                          <span className="rounded bg-[#FEF3C7] px-1.5 py-0.5 font-bold text-[#92400E]">
                            {post.orgName}
                          </span>
                        )}
                        <span className="font-semibold text-[#134E3A]">{post.authorName}</span>
                        {post.river && (
                          <span className="rounded bg-[#EEF2EC] px-1.5 py-0.5 font-semibold text-[#134E3A]">
                            {post.river}
                          </span>
                        )}
                        {post.createdAtIso && (
                          <span className="font-mono">
                            {new Date(post.createdAtIso).toLocaleDateString(locale, {
                              day: 'numeric',
                              month: 'short',
                            })}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 shrink-0">
                      <span className="inline-flex items-center gap-1 rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-2.5 py-1 font-mono text-xs font-bold text-[#134E3A]">
                        <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                        {msgCount}
                      </span>
                      <ChevronRight className="h-4 w-4 text-[#5C6B63]" aria-hidden="true" />
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
