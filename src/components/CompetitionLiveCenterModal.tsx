import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  Camera,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Copy,
  FileText,
  Flag,
  KeyRound,
  Lock,
  MapPin,
  MessageSquare,
  PauseCircle,
  PlayCircle,
  Radio,
  Scale,
  Send,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  Trophy,
  Upload,
  UserCheck,
  UserPlus,
  X,
} from 'lucide-react';
import {
  CompetitionLiveStatus,
  CompetitionLiveUpdate,
  CompetitionLiveUpdateKind,
  CompetitionReferee,
  FishingCompetition,
  PresentationDemoPersona,
} from '../types/fishing';
import { compressImageFile } from '../utils/imageUtils';
import { CompetitionSponsorStrip } from './CompetitionSponsorStrip';

export const MAX_COMPETITION_REFEREES = 6;

function generateUniqueRefereeCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const part = () =>
    Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
  return `SUD-${part()}-${part()}`;
}

export interface CompetitionMemberCandidate {
  uid: string;
  displayName: string;
  subtitle?: string;
}

interface CompetitionLiveCenterModalProps {
  comp: FishingCompetition;
  updates: CompetitionLiveUpdate[];
  canManage: boolean;
  isActiveReferee: boolean;
  authorRoleForCurrentUser: 'organizer' | 'delegate' | 'referee' | 'admin';
  initialTab?: 'feed' | 'control';
  onClose: () => void;
  onLoadUpdates: (compId: string, includeInternal: boolean) => void;
  onSetLiveStatus: (compId: string, status: CompetitionLiveStatus) => Promise<void>;
  onUpdateReferees: (compId: string, referees: CompetitionReferee[]) => Promise<void>;
  onCreateLiveUpdate: (
    compId: string,
    payload: {
      kind: CompetitionLiveUpdateKind;
      title?: string;
      message: string;
      sectorOrPeg?: string;
      photoDataUrl?: string;
      authorRole: 'organizer' | 'delegate' | 'referee' | 'admin';
      authorNameOverride?: string;
    }
  ) => Promise<void>;
  onDeleteLiveUpdate: (compId: string, updateId: string) => Promise<void>;
  onOpenReportModal: (mode: 'view' | 'edit') => void;
  onShareLiveUpdateToForum?: (
    comp: FishingCompetition,
    update: CompetitionLiveUpdate
  ) => Promise<void>;
  onClaimRefereeCode?: (compId: string, code: string) => Promise<string>;
  isSignedIn?: boolean;
  demoReferees?: PresentationDemoPersona[];
  memberCandidates?: CompetitionMemberCandidate[];
}

const STATUS_META: Record<
  CompetitionLiveStatus,
  { label: string; badgeCls: string; desc: string }
> = {
  scheduled: {
    label: 'Najavljeno',
    badgeCls: 'bg-[#EEF2EC] text-[#36443D] border-[#DDE3DA]',
    desc: 'Takmičenje još nije startovalo. Organizator može unapred dodati sudiju, a javljanja kreću kada status bude „U toku“.',
  },
  live: {
    label: 'U TOKU · UŽIVO SA VODE',
    badgeCls: 'bg-[#ECFDF5] text-[#065F46] border-[#10B981]/50',
    desc: 'Takmičenje je aktivno — organizator i dodeljeni sudija na obali šalju prolazna merenja, fotografije i sudijska obaveštenja.',
  },
  weighing: {
    label: 'Završno merenje / Pauza',
    badgeCls: 'bg-[#FEF3C7] text-[#92400E] border-[#F59E0B]/50',
    desc: 'Pecanje je pauzirano ili u toku završno vaganje po boksovima. Sudija još može da dopuni merenja i nacrt izveštaja pre konačnog zatvaranja.',
  },
  finished: {
    label: 'Zvanično završeno',
    badgeCls: 'bg-[#F1F5F9] text-[#334155] border-[#CBD5E1]',
    desc: 'Takmičenje je zvanično zatvoreno. Privremene sudije su automatski uklonjene — izmene zvaničnog izveštaja vrši isključivo organizator.',
  },
};

const KIND_META: Record<
  CompetitionLiveUpdateKind,
  { label: string; shortLabel: string; badgeCls: string; isInternal?: boolean }
> = {
  start: {
    label: '🟢 Start / Info',
    shortLabel: 'Start / Info',
    badgeCls: 'bg-[#ECFDF5] text-[#065F46] border-[#10B981]/40',
  },
  weighing: {
    label: '⚖️ Merenje / Prolazni',
    shortLabel: 'Merenje / Prolazni',
    badgeCls: 'bg-[#EFF6FF] text-[#1E40AF] border-[#3B82F6]/35',
  },
  photo: {
    label: '📸 Foto sa vode',
    shortLabel: 'Foto sa vode',
    badgeCls: 'bg-[#EEF2EC] text-[#134E3A] border-[#134E3A]/30',
  },
  ruling: {
    label: '⚠️ Sudijsko obaveštenje',
    shortLabel: 'Sudijsko obaveštenje',
    badgeCls: 'bg-[#FEF3C7] text-[#92400E] border-[#F59E0B]/45',
  },
  pause: {
    label: '⏸️ Pauza / Nevreme',
    shortLabel: 'Pauza / Nevreme',
    badgeCls: 'bg-[#FFF7ED] text-[#9A3412] border-[#FB923C]/45',
  },
  finish: {
    label: '🏁 Kraj pecanja',
    shortLabel: 'Kraj pecanja',
    badgeCls: 'bg-[#F1F5F9] text-[#1E293B] border-[#94A3B8]/45',
  },
  internal_incident: {
    label: '🔒 Interni zapisnik (Privatno)',
    shortLabel: 'Interni zapisnik',
    badgeCls: 'bg-[#FEF2F2] text-[#991B1B] border-[#FCA5A5]',
    isInternal: true,
  },
};

const ROLE_LABELS: Record<'organizer' | 'delegate' | 'referee' | 'admin', string> = {
  organizer: 'Organizator',
  delegate: 'Ovlašćeni zamenik',
  referee: 'Sudija na vodi',
  admin: 'Admin',
};

function formatTimeShort(iso?: string): string {
  if (!iso) return 'Upravo';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleString('sr-RS', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export const CompetitionLiveCenterModal: React.FC<CompetitionLiveCenterModalProps> = ({
  comp,
  updates,
  canManage,
  isActiveReferee,
  authorRoleForCurrentUser,
  initialTab = 'feed',
  onClose,
  onLoadUpdates,
  onSetLiveStatus,
  onUpdateReferees,
  onCreateLiveUpdate,
  onDeleteLiveUpdate,
  onOpenReportModal,
  onShareLiveUpdateToForum,
  onClaimRefereeCode,
  isSignedIn = false,
  demoReferees,
  memberCandidates = [],
}) => {
  const hasControlAccess = canManage || isActiveReferee;
  const liveStatus: CompetitionLiveStatus = comp.liveStatus || 'scheduled';
  const [activeTab, setActiveTab] = useState<'feed' | 'control'>(
    hasControlAccess && initialTab === 'control' ? 'control' : 'feed'
  );
  const [claimCodeInput, setClaimCodeInput] = useState('');
  const [claimingCode, setClaimingCode] = useState(false);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  // Status change & finish confirmation
  const [statusBusy, setStatusBusy] = useState(false);
  const [confirmFinishOpen, setConfirmFinishOpen] = useState(false);

  // Referee assignment form (Organizer / Delegate / Admin only — NO code/UID required)
  const [refSelectedUid, setRefSelectedUid] = useState('');
  const [refNameInput, setRefNameInput] = useState('');
  const [refRoleInput, setRefRoleInput] = useState<string>(
    (comp.activeReferees?.length || 0) === 0 ? 'Sudija 1' : 'Sudija 2'
  );
  const [refBusy, setRefBusy] = useState(false);
  // Active checked referee slot (ticking Sudija 1 / Sudija 2 lets them fill updates & reports)
  const [checkedRefereeUid, setCheckedRefereeUid] = useState<string | null>(null);

  // Quick live update composer
  const [kind, setKind] = useState<CompetitionLiveUpdateKind>('weighing');
  const [title, setTitle] = useState('');
  const [sectorOrPeg, setSectorOrPeg] = useState('');
  const [message, setMessage] = useState('');
  const [photoDataUrl, setPhotoDataUrl] = useState<string | undefined>(undefined);
  const [photoBusy, setPhotoBusy] = useState(false);
  const [posting, setPosting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [sharingId, setSharingId] = useState<string | null>(null);
  const [lightboxSrc, setLightboxSrc] = useState<{ src: string; caption: string } | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const photoInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    onLoadUpdates(comp.id, hasControlAccess);
  }, [comp.id, hasControlAccess, onLoadUpdates]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (lightboxSrc) setLightboxSrc(null);
        else onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxSrc, onClose]);

  const publicUpdates = useMemo(
    () =>
      updates
        .filter((u) => u.visibility === 'public')
        .sort((a, b) => (b.createdAtIso || '').localeCompare(a.createdAtIso || '')),
    [updates]
  );

  const internalUpdates = useMemo(
    () =>
      updates
        .filter((u) => u.visibility === 'internal')
        .sort((a, b) => (b.createdAtIso || '').localeCompare(a.createdAtIso || '')),
    [updates]
  );

  const activeReferees = comp.activeReferees || [];
  const checkedReferee = useMemo(
    () => activeReferees.find((r) => r.uid === checkedRefereeUid) || null,
    [activeReferees, checkedRefereeUid]
  );

  const combinedCandidates = useMemo(() => {
    const map = new Map<string, CompetitionMemberCandidate>();
    for (const c of memberCandidates) {
      if (c.uid && c.displayName && !map.has(c.uid)) {
        map.set(c.uid, c);
      }
    }
    if (demoReferees) {
      for (const dr of demoReferees) {
        if (dr.uid && dr.displayName && !map.has(dr.uid)) {
          map.set(dr.uid, {
            uid: dr.uid,
            displayName: dr.displayName,
            subtitle: dr.badgeLabel,
          });
        }
      }
    }
    return Array.from(map.values());
  }, [memberCandidates, demoReferees]);

  const canPostUpdatesNow =
    canManage || (isActiveReferee && (liveStatus === 'live' || liveStatus === 'weighing'));

  const handleStatusChange = async (next: CompetitionLiveStatus) => {
    setErrorMsg(null);
    setSuccessMsg(null);
    if (next === 'finished' && !confirmFinishOpen) {
      setConfirmFinishOpen(true);
      return;
    }
    setStatusBusy(true);
    try {
      await onSetLiveStatus(comp.id, next);
      setConfirmFinishOpen(false);
      if (next === 'finished') setCheckedRefereeUid(null);
      setSuccessMsg(
        next === 'live'
          ? 'Takmičenje je pokrenuto — sada je UŽIVO na listi takmičenja!'
          : next === 'weighing'
            ? 'Status je promenjen na „Završno merenje / Pauza“.'
            : next === 'finished'
              ? 'Takmičenje je zvanično završeno. Sve privremene sudije su automatski uklonjene.'
              : 'Status je vraćen na „Najavljeno“.'
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Greška pri promeni statusa.');
    } finally {
      setStatusBusy(false);
    }
  };

  const handleAddReferee = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    const displayName = refNameInput.trim();
    if (!displayName) {
      setErrorMsg('Izaberi sudiju sa spiska članova ili upiši njegovo ime i prezime.');
      return;
    }
    if (activeReferees.length >= MAX_COMPETITION_REFEREES) {
      setErrorMsg(`Možeš dodeliti najviše ${MAX_COMPETITION_REFEREES} sudije po takmičenju.`);
      return;
    }

    const matchedByName = combinedCandidates.find(
      (c) => c.displayName.trim().toLowerCase() === displayName.toLowerCase()
    );
    const slug = displayName
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '')
      .slice(0, 24);
    const resolvedUid =
      refSelectedUid.trim() ||
      matchedByName?.uid ||
      `ref_${slug || 'sudija'}_${Date.now().toString(36)}`;

    if (
      activeReferees.some(
        (r) =>
          r.uid === resolvedUid ||
          r.displayName.trim().toLowerCase() === displayName.toLowerCase()
      )
    ) {
      setErrorMsg('Ovaj sudija je već upisan u registar ovog takmičenja.');
      return;
    }

    const fallbackSlotLabel = `Sudija ${activeReferees.length + 1}`;
    const assignedCode = generateUniqueRefereeCode();
    const nextList: CompetitionReferee[] = [
      ...activeReferees,
      {
        uid: resolvedUid,
        displayName: displayName.slice(0, 80),
        roleLabel: refRoleInput.trim().slice(0, 40) || fallbackSlotLabel,
        assignedAtIso: new Date().toISOString(),
        refereeCode: assignedCode,
      },
    ];

    setRefBusy(true);
    try {
      await onUpdateReferees(comp.id, nextList);
      setRefSelectedUid('');
      setRefNameInput('');
      setRefRoleInput(`Sudija ${nextList.length + 1}`);
      setCheckedRefereeUid(resolvedUid);
      setSuccessMsg(
        `Sudija ${displayName} (${refRoleInput.trim() || fallbackSlotLabel}) je dodat sa jedinstvenim kodom ${assignedCode}. Pošalji mu kod da odmah otključa sudijske opcije.`
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Greška pri dodavanju sudije.');
    } finally {
      setRefBusy(false);
    }
  };

  const handleRemoveReferee = async (uidToRemove: string) => {
    setErrorMsg(null);
    setSuccessMsg(null);
    setRefBusy(true);
    try {
      const nextList = activeReferees.filter((r) => r.uid !== uidToRemove);
      await onUpdateReferees(comp.id, nextList);
      if (checkedRefereeUid === uidToRemove) {
        setCheckedRefereeUid(nextList[0]?.uid || null);
      }
      setSuccessMsg('Sudija je uklonjen sa ovog takmičenja.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Greška pri uklanjanju sudije.');
    } finally {
      setRefBusy(false);
    }
  };

  const handlePickPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (photoInputRef.current) photoInputRef.current.value = '';
    if (!file) return;
    setErrorMsg(null);
    setPhotoBusy(true);
    try {
      let compressed = await compressImageFile(file, 1050, 0.75, 230000);
      if (compressed.length > 250000) {
        compressed = await compressImageFile(file, 780, 0.6, 220000);
      }
      if (compressed.length > 255000) {
        throw new Error('Fotografija je prevelika i nakon kompresije.');
      }
      setPhotoDataUrl(compressed);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Greška pri obradi fotografije.');
    } finally {
      setPhotoBusy(false);
    }
  };

  const handleSubmitUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    if (!message.trim()) {
      setErrorMsg('Upiši tekst javljanja ili zapisnika.');
      return;
    }
    setPosting(true);
    try {
      await onCreateLiveUpdate(comp.id, {
        kind,
        title: title.trim() || undefined,
        message: message.trim(),
        sectorOrPeg: sectorOrPeg.trim() || undefined,
        photoDataUrl,
        authorRole: checkedReferee ? 'referee' : authorRoleForCurrentUser,
        authorNameOverride: checkedReferee
          ? `${checkedReferee.displayName} (${checkedReferee.roleLabel || 'Sudija'})`
          : undefined,
      });
      setTitle('');
      setSectorOrPeg('');
      setMessage('');
      setPhotoDataUrl(undefined);
      setSuccessMsg(
        kind === 'internal_incident'
          ? 'Interni zapisnik neregularnosti je sačuvan (vidljiv samo organizatoru, zameniku, aktivnom sudiji i adminu).'
          : 'Live javljanje je objavljeno i odmah vidljivo svima u toku takmičenja!'
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Greška pri slanju javljanja.');
    } finally {
      setPosting(false);
    }
  };

  const handleDelete = async (updateId: string) => {
    setDeletingId(updateId);
    setErrorMsg(null);
    try {
      await onDeleteLiveUpdate(comp.id, updateId);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Greška pri brisanju javljanja.');
    } finally {
      setDeletingId(null);
    }
  };

  const handleShareUpdate = async (u: CompetitionLiveUpdate) => {
    if (!onShareLiveUpdateToForum) return;
    setSharingId(u.id);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      await onShareLiveUpdateToForum(comp, u);
      setSuccessMsg('Live javljanje je podeljeno na Forum (Takmičenja – diskusije).');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Greška pri deljenju na Forum.');
    } finally {
      setSharingId(null);
    }
  };

  const statusInfo = STATUS_META[liveStatus];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-3 sm:p-5"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`Live centar: ${comp.title}`}
    >
      <div
        className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-[#DDE3DA] bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="border-b border-[#DDE3DA] bg-[#F7F8F5] px-5 py-4 space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider ${statusInfo.badgeCls}`}
                >
                  {liveStatus === 'live' && (
                    <span className="inline-block h-2 w-2 rounded-full bg-[#10B981] animate-pulse" />
                  )}
                  <Radio className="h-3 w-3" aria-hidden="true" />
                  {statusInfo.label}
                </span>
                {isActiveReferee && !canManage && (
                  <span className="inline-flex items-center gap-1 rounded-md bg-[#DBEAFE] px-2 py-0.5 text-[10px] font-bold text-[#1E40AF]">
                    <UserCheck className="h-3 w-3" aria-hidden="true" />
                    Dodeljen si kao sudija na obali
                  </span>
                )}
              </div>
              <h2 className="mt-1.5 font-display text-lg font-bold leading-snug text-[#141E19] sm:text-xl">
                {comp.title}
              </h2>
              <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#5C6B63]">
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5 text-[#134E3A]" aria-hidden="true" />
                  {comp.eventDate}
                </span>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-[#134E3A]" aria-hidden="true" />
                  {comp.waterName} · {comp.city}
                </span>
                <span>
                  Organizator: <strong className="text-[#141E19]">{comp.organizerName}</strong>
                </span>
                {comp.customDiscipline?.trim() && (
                  <span className="rounded-md bg-[#EEF2EC] px-2 py-0.5 text-[11px] font-semibold text-[#134E3A]">
                    Tehnika: {comp.customDiscipline.trim()}
                  </span>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Zatvori"
              className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl border border-[#DDE3DA] bg-white text-[#141E19] hover:bg-[#EEF2EC]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {/* Sub-tabs (Control Room is strictly hidden from regular anglers!) */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('feed')}
              className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3.5 text-xs font-semibold transition-colors ${
                activeTab === 'feed'
                  ? 'border-[#134E3A] bg-[#134E3A] text-white'
                  : 'border-[#DDE3DA] bg-white text-[#141E19] hover:bg-[#EEF2EC]'
              }`}
            >
              <Radio className="h-3.5 w-3.5" aria-hidden="true" />
              Uživo sa vode ({publicUpdates.length})
            </button>

            {hasControlAccess && (
              <button
                type="button"
                onClick={() => setActiveTab('control')}
                className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3.5 text-xs font-semibold transition-colors ${
                  activeTab === 'control'
                    ? 'border-[#B45309] bg-[#B45309] text-white'
                    : 'border-[#D97706]/45 bg-[#FEF3C7]/60 text-[#92400E] hover:bg-[#FEF3C7]'
                }`}
              >
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                Kontrolna soba ({canManage ? 'Organizator' : 'Sudija'})
                {internalUpdates.length > 0 && (
                  <span className="rounded bg-white/90 px-1.5 py-0.5 text-[10px] font-bold text-[#991B1B]">
                    🔒 {internalUpdates.length}
                  </span>
                )}
              </button>
            )}

            {/* Quick social sharing bar (Facebook / TikTok / YouTube / Copy link) */}
            <div className="ml-auto flex flex-wrap items-center gap-1.5">
              <a
                href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
                  typeof window !== 'undefined' ? window.location.href : 'https://eurofishhub.com'
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[34px] items-center rounded-lg bg-[#1877F2] px-2.5 text-[11px] font-bold text-white hover:opacity-90"
              >
                Facebook
              </a>
              <button
                type="button"
                onClick={async () => {
                  const u = typeof window !== 'undefined' ? window.location.href : '';
                  try {
                    await navigator.clipboard.writeText(`${comp.title} (UŽIVO) — ${u}`);
                    setSuccessMsg('Link takmičenja kopiran za TikTok / YouTube opis!');
                  } catch {
                    // ignore
                  }
                }}
                className="inline-flex min-h-[34px] items-center rounded-lg bg-[#111827] px-2.5 text-[11px] font-bold text-white hover:opacity-90"
              >
                TikTok / YouTube link
              </button>
            </div>
          </div>

          {/* Practical on-water Live streaming tips */}
          <div className="rounded-xl border border-[#DDE3DA] bg-white px-3 py-2 text-[11px] text-[#47554E]">
            <strong className="text-[#134E3A]">Praktične smernice na vodi:</strong>{' '}
            Stabilniji mobilni internet ili 4G ruter na obali · Power bank (min. 10.000 mAh) · Zaštita telefona od direktnog sunca i kiše tokom vaganja i prenosa.
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          <CompetitionSponsorStrip focusedCompetition={comp} compact />
          {errorMsg && (
            <div className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-xs font-semibold text-[#991B1B]">
              {errorMsg}
            </div>
          )}
          {successMsg && (
            <div className="flex items-center gap-2 rounded-xl border border-[#134E3A]/30 bg-[#ECFDF5] px-4 py-3 text-xs font-semibold text-[#065F46]">
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* TAB 1: PUBLIC LIVE FEED */}
          {activeTab === 'feed' && (
            <div className="space-y-4">
              <div className={`rounded-xl border p-3.5 text-xs leading-relaxed ${statusInfo.badgeCls}`}>
                <p className="font-semibold">{statusInfo.desc}</p>
                {activeReferees.length > 0 && liveStatus !== 'finished' && (
                  <p className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[11px]">
                    <UserCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>Aktivne sudije na vodi:</span>
                    {activeReferees.map((r) => (
                      <span
                        key={r.uid}
                        className="rounded bg-white/80 px-2 py-0.5 font-bold text-[#141E19]"
                      >
                        {r.displayName} ({r.roleLabel || 'Sudija'})
                      </span>
                    ))}
                  </p>
                )}
              </div>

              {/* Referee Unique Code Claim Bar (for appointed referees to unlock full referee panel) */}
              {!canManage && !isActiveReferee && liveStatus !== 'finished' && onClaimRefereeCode && isSignedIn && (
                <div className="rounded-xl border border-[#134E3A]/30 bg-[#ECFDF5]/60 p-3.5 space-y-2">
                  <div className="flex items-center gap-2">
                    <KeyRound className="h-4 w-4 text-[#134E3A] shrink-0" aria-hidden="true" />
                    <div>
                      <p className="text-xs font-bold text-[#141E19]">
                        Imenovan si za sudiju na ovom takmičenju?
                      </p>
                      <p className="text-[11px] text-[#36443D]">
                        Unesi jedinstveni sudijski kod (SUD-...) od organizatora da otključaš unos merenja, fotografija i izveštaja uživo.
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                    <input
                      type="text"
                      value={claimCodeInput}
                      onChange={(e) => setClaimCodeInput(e.target.value.toUpperCase())}
                      placeholder="SUD-XXXX-XXXX"
                      className="min-h-[38px] flex-1 rounded-xl border border-[#DDE3DA] bg-white px-3 font-mono text-xs uppercase text-[#141E19] focus:border-[#134E3A] focus:outline-none"
                    />
                    <button
                      type="button"
                      disabled={claimingCode || !claimCodeInput.trim()}
                      onClick={async () => {
                        setErrorMsg(null);
                        setSuccessMsg(null);
                        setClaimingCode(true);
                        try {
                          const msg = await onClaimRefereeCode(comp.id, claimCodeInput.trim());
                          setClaimCodeInput('');
                          setSuccessMsg(msg);
                          setActiveTab('control');
                        } catch (err) {
                          setErrorMsg(
                            err instanceof Error
                              ? err.message
                              : 'Sudijski kod nije važeći ili je već iskorišćen.'
                          );
                        } finally {
                          setClaimingCode(false);
                        }
                      }}
                      className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl bg-[#134E3A] px-4 text-xs font-bold text-white hover:bg-[#0F3F2F] disabled:opacity-50 whitespace-nowrap"
                    >
                      <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
                      {claimingCode ? 'Provera...' : 'Aktiviraj sudijski kod'}
                    </button>
                  </div>
                </div>
              )}

              {comp.officialReport && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#D97706]/40 bg-[#FEF3C7]/45 px-4 py-3 text-xs">
                  <span className="inline-flex items-center gap-1.5 font-bold text-[#92400E]">
                    <Trophy className="h-4 w-4" aria-hidden="true" />
                    Zvanični izveštaj sa pobednicima i foto galerijom je objavljen!
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenReportModal('view');
                    }}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[#B45309] px-3 text-xs font-semibold text-white hover:bg-[#92400E]"
                  >
                    Otvori zvanični izveštaj
                  </button>
                </div>
              )}

              {publicUpdates.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-[#DDE3DA] bg-[#F7F8F5] p-8 text-center space-y-2">
                  <Radio className="mx-auto h-9 w-9 text-[#5C6B63]/60" aria-hidden="true" />
                  <h3 className="font-display text-base font-bold text-[#141E19]">
                    Još nema javljanja uživo sa vode
                  </h3>
                  <p className="mx-auto max-w-md text-xs text-[#5C6B63]">
                    Kada takmičenje krene, ovde će se hronološki prikazivati start, prolazna merenja, fotografije ulova i zvanična sudijska obaveštenja.
                  </p>
                  {hasControlAccess && (
                    <button
                      type="button"
                      onClick={() => setActiveTab('control')}
                      className="mt-2 inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#134E3A] px-4 text-xs font-semibold text-white hover:bg-[#0F3F2F]"
                    >
                      <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                      Otvori Kontrolnu sobu
                    </button>
                  )}
                </div>
              ) : (
                <div className="space-y-3">
                  {publicUpdates.map((u) => {
                    const km = KIND_META[u.kind] || KIND_META.start;
                    return (
                      <article
                        key={u.id}
                        className="rounded-xl border border-[#DDE3DA] bg-white p-4 space-y-2.5 shadow-2xs"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span
                              className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-bold ${km.badgeCls}`}
                            >
                              {km.label}
                            </span>
                            {u.sectorOrPeg && (
                              <span className="rounded-md bg-[#F7F8F5] border border-[#DDE3DA] px-2 py-0.5 text-[11px] font-semibold text-[#141E19]">
                                {u.sectorOrPeg}
                              </span>
                            )}
                          </div>
                          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#5C6B63] tabular-nums">
                            <Clock className="h-3 w-3" aria-hidden="true" />
                            {formatTimeShort(u.createdAtIso)}
                          </span>
                        </div>

                        {u.title && (
                          <h4 className="font-display text-sm font-bold text-[#141E19]">
                            {u.title}
                          </h4>
                        )}

                        <p className="whitespace-pre-line text-sm leading-relaxed text-[#141E19]">
                          {u.message}
                        </p>

                        {u.photoDataUrl && (
                          <button
                            type="button"
                            onClick={() =>
                              setLightboxSrc({
                                src: u.photoDataUrl!,
                                caption: u.title || u.message.slice(0, 80),
                              })
                            }
                            className="block overflow-hidden rounded-xl border border-[#DDE3DA] bg-[#EEF2EC]"
                          >
                            <img
                              src={u.photoDataUrl}
                              alt={u.title || 'Live fotografija sa takmičenja'}
                              referrerPolicy="no-referrer"
                              className="max-h-72 w-full object-cover transition-transform duration-300 hover:scale-[1.01]"
                            />
                          </button>
                        )}

                        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#EEF2EC] pt-2 text-[11px] text-[#5C6B63]">
                          <span>
                            Objavio: <strong className="text-[#141E19]">{u.authorName}</strong> ·{' '}
                            <span className="font-semibold text-[#134E3A]">
                              {ROLE_LABELS[u.authorRole]}
                            </span>
                          </span>
                          {canManage && (
                            <div className="flex items-center gap-2">
                              {onShareLiveUpdateToForum && (
                                <button
                                  type="button"
                                  disabled={sharingId === u.id}
                                  onClick={() => handleShareUpdate(u)}
                                  className="inline-flex items-center gap-1 rounded-lg border border-[#134E3A]/30 bg-[#EEF2EC] px-2 py-1 text-[11px] font-semibold text-[#134E3A] hover:bg-[#DCE7E0] disabled:opacity-50"
                                >
                                  <MessageSquare className="h-3 w-3" aria-hidden="true" />
                                  {sharingId === u.id ? 'Deljenje...' : 'Podeli na Forum'}
                                </button>
                              )}
                              <button
                                type="button"
                                disabled={deletingId === u.id}
                                onClick={() => handleDelete(u.id)}
                                className="inline-flex items-center gap-1 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-2 py-1 text-[11px] font-semibold text-[#991B1B] hover:bg-[#FEE2E2] disabled:opacity-50"
                              >
                                <Trash2 className="h-3 w-3" aria-hidden="true" />
                                Obriši
                              </button>
                            </div>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* TAB 2: PRIVATE CONTROL ROOM (Organizer / Delegate / Active Referee / Admin ONLY) */}
          {activeTab === 'control' && hasControlAccess && (
            <div className="space-y-6">
              {/* 1. Status Controls — Organizer / Delegate / Admin ONLY */}
              {canManage && (
                <section className="rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="flex items-center gap-1.5 font-display text-sm font-bold text-[#141E19]">
                        <Radio className="h-4 w-4 text-[#134E3A]" aria-hidden="true" />
                        1. Status toka takmičenja (Pravo organizatora)
                      </h3>
                      <p className="text-[11px] text-[#5C6B63]">
                        Pokreni takmičenje kada krene pecanje, prebaci na završno merenje posle sirene, a kada sve proveriš klikni „Zvanično završi“.
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {(
                      [
                        { id: 'scheduled', label: 'Najavljeno', icon: Clock },
                        { id: 'live', label: '🟢 U TOKU (Uživo)', icon: PlayCircle },
                        { id: 'weighing', label: '⚖️ Završno merenje', icon: Scale },
                        { id: 'finished', label: '🏁 Zvanično završi', icon: Flag },
                      ] as const
                    ).map((st) => {
                      const Icon = st.icon;
                      const active = liveStatus === st.id;
                      return (
                        <button
                          key={st.id}
                          type="button"
                          disabled={statusBusy || active}
                          onClick={() => handleStatusChange(st.id)}
                          className={`inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border px-3 text-xs font-bold transition-colors disabled:cursor-default ${
                            active
                              ? st.id === 'live'
                                ? 'border-[#10B981] bg-[#134E3A] text-white'
                                : st.id === 'weighing'
                                  ? 'border-[#D97706] bg-[#B45309] text-white'
                                  : 'border-[#141E19] bg-[#141E19] text-white'
                              : 'border-[#DDE3DA] bg-white text-[#141E19] hover:bg-[#EEF2EC]'
                          }`}
                        >
                          <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>{st.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  {confirmFinishOpen && (
                    <div className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] p-3.5 space-y-2.5 text-xs">
                      <p className="font-bold text-[#991B1B]">
                        Potvrdi zvaničan završetak takmičenja
                      </p>
                      <p className="text-[#7F1D1D] leading-relaxed">
                        Kada potvrdiš završetak, <strong>sve aktivne sudije ({activeReferees.length}) se automatski brišu</strong> sa ovog takmičenja i na nivou baze odmah gube pravo dodavanja objava, slika ili izmena izveštaja. Izmene nakon završetka može unositi samo organizator (uz saglasnost sudije).
                      </p>
                      <div className="flex flex-wrap justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setConfirmFinishOpen(false)}
                          className="min-h-[36px] rounded-lg border border-[#DDE3DA] bg-white px-3 text-xs font-semibold text-[#47554E]"
                        >
                          Odustani
                        </button>
                        <button
                          type="button"
                          disabled={statusBusy}
                          onClick={() => handleStatusChange('finished')}
                          className="min-h-[36px] rounded-lg bg-[#991B1B] px-4 text-xs font-semibold text-white hover:bg-[#7F1D1D] disabled:opacity-50"
                        >
                          {statusBusy
                            ? 'Zatvaranje...'
                            : 'Da, zvanično završi i ukloni sudije'}
                        </button>
                      </div>
                    </div>
                  )}
                </section>
              )}

              {/* 2. Referee Assignment with Unique Per-Referee Code (SUD-XXXX-XXXX) */}
              {canManage && (
                <section className="rounded-xl border border-[#134E3A]/25 bg-[#EEF2EC]/45 p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="flex items-center gap-1.5 font-display text-sm font-bold text-[#134E3A]">
                        <UserPlus className="h-4 w-4" aria-hidden="true" />
                        2. Registar sudija i jedinstveni sudijski kodovi (do {MAX_COMPETITION_REFEREES} sudija)
                      </h3>
                      <p className="text-[11px] text-[#36443D]">
                        Kada imenuješ sudiju, sistem mu automatski generiše <strong>jedinstveni sudijski kod (SUD-...)</strong>. Pošalji mu kod — čim ga unese u ovo takmičenje, otključava mu se kompletan sudijski panel (merenja, fotografije, beleške i izveštaj).
                      </p>
                    </div>
                    <span className="rounded-lg bg-white px-2.5 py-1 text-xs font-bold text-[#134E3A] border border-[#DDE3DA] tabular-nums">
                      {activeReferees.length} / {MAX_COMPETITION_REFEREES}
                    </span>
                  </div>

                  {activeReferees.length > 0 && (
                    <div className="space-y-2">
                      {activeReferees.map((r, idx) => {
                        const isChecked = checkedRefereeUid === r.uid;
                        const slotLabel = r.roleLabel || `Sudija ${idx + 1}`;
                        const isClaimed = Boolean(r.claimedByUid) || !r.uid.startsWith('ref_');
                        return (
                          <div
                            key={r.uid}
                            className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-xs transition-colors ${
                              isChecked
                                ? 'border-[#134E3A] bg-[#ECFDF5] shadow-2xs'
                                : 'border-[#DDE3DA] bg-white'
                            }`}
                          >
                            <label className="flex flex-1 items-center gap-2.5 cursor-pointer min-w-[200px]">
                              <input
                                type="checkbox"
                                checked={isChecked}
                                onChange={(e) =>
                                  setCheckedRefereeUid(e.target.checked ? r.uid : null)
                                }
                                className="h-4 w-4 rounded accent-[#134E3A]"
                              />
                              <div>
                                <p className="font-bold text-[#141E19] flex flex-wrap items-center gap-1.5">
                                  <span className="rounded bg-[#134E3A] px-1.5 py-0.5 text-[10px] font-bold text-white">
                                    {slotLabel}
                                  </span>
                                  <span>{r.displayName}</span>
                                  <span
                                    className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                                      isClaimed
                                        ? 'bg-emerald-100 text-emerald-800'
                                        : 'bg-amber-100 text-amber-900'
                                    }`}
                                  >
                                    {isClaimed ? 'Aktivan sudija' : 'Čeka aktivaciju kodom'}
                                  </span>
                                </p>
                                {r.refereeCode && (
                                  <div className="mt-1 flex flex-wrap items-center gap-1.5">
                                    <span className="inline-flex items-center gap-1 rounded-md border border-[#134E3A]/30 bg-[#F7F8F5] px-2 py-0.5 font-mono text-[11px] font-bold text-[#134E3A]">
                                      <KeyRound className="h-3 w-3" aria-hidden="true" />
                                      {r.refereeCode}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={(ev) => {
                                        ev.preventDefault();
                                        ev.stopPropagation();
                                        if (navigator.clipboard && r.refereeCode) {
                                          navigator.clipboard.writeText(r.refereeCode).catch(() => {});
                                          setCopiedCode(r.refereeCode);
                                          window.setTimeout(() => setCopiedCode(null), 2000);
                                        }
                                      }}
                                      className="inline-flex items-center gap-1 rounded-md border border-[#DDE3DA] bg-white px-2 py-0.5 text-[10px] font-semibold text-[#36443D] hover:bg-[#EEF2EC]"
                                    >
                                      <Copy className="h-3 w-3" aria-hidden="true" />
                                      {copiedCode === r.refereeCode ? 'Kopirano!' : 'Kopiraj kod'}
                                    </button>
                                  </div>
                                )}
                              </div>
                            </label>
                            <div className="flex items-center gap-1.5">
                              {isChecked && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    onClose();
                                    onOpenReportModal('edit');
                                  }}
                                  className="inline-flex min-h-[34px] items-center gap-1 rounded-lg bg-[#134E3A] px-2.5 text-[11px] font-semibold text-white hover:bg-[#0F3F2F]"
                                >
                                  <ClipboardCheck className="h-3.5 w-3.5" aria-hidden="true" />
                                  Popuni izveštaj
                                </button>
                              )}
                              <button
                                type="button"
                                disabled={refBusy}
                                onClick={() => handleRemoveReferee(r.uid)}
                                className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-2.5 text-[11px] font-semibold text-[#991B1B] hover:bg-[#FEE2E2] disabled:opacity-50"
                              >
                                <Trash2 className="h-3 w-3" aria-hidden="true" />
                                Ukloni
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {liveStatus === 'finished' ? (
                    <p className="rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-xs font-medium text-[#475549]">
                      Takmičenje je zvanično završeno — dodavanje sudija je zaključano. Ako je potrebna izmena izveštaja po dogovoru sa sudijom, izmenu unosiš direktno ti u Zvaničnom izveštaju.
                    </p>
                  ) : (
                    activeReferees.length < MAX_COMPETITION_REFEREES && (
                      <form
                        onSubmit={handleAddReferee}
                        className="grid grid-cols-1 gap-2.5 rounded-xl border border-[#DDE3DA] bg-white p-3 sm:grid-cols-12"
                      >
                        {combinedCandidates.length > 0 && (
                          <div className="sm:col-span-12 rounded-lg border border-[#134E3A]/20 bg-[#EEF4F0] p-2.5 space-y-1.5">
                            <span className="block text-[11px] font-bold text-[#134E3A]">
                              Izaberi sa spiska registrovanih članova (automatski dobija jedinstveni kod):
                            </span>
                            <div className="flex flex-wrap gap-1.5">
                              {combinedCandidates.map((cand) => {
                                const alreadyAdded = activeReferees.some(
                                  (a) =>
                                    a.uid === cand.uid ||
                                    a.displayName.toLowerCase() === cand.displayName.toLowerCase()
                                );
                                const isPicked = refSelectedUid === cand.uid;
                                return (
                                  <button
                                    key={cand.uid}
                                    type="button"
                                    disabled={alreadyAdded}
                                    onClick={() => {
                                      setRefSelectedUid(cand.uid);
                                      setRefNameInput(cand.displayName);
                                    }}
                                    className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition-colors cursor-pointer ${
                                      alreadyAdded
                                        ? 'bg-[#DDE3DA] text-[#5C6B63] cursor-not-allowed'
                                        : isPicked
                                          ? 'bg-[#134E3A] text-white'
                                          : 'bg-white border border-[#134E3A]/30 text-[#134E3A] hover:bg-[#134E3A] hover:text-white'
                                    }`}
                                  >
                                    {cand.displayName}
                                    {alreadyAdded ? ' ✓' : ''}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        )}
                        <div className="sm:col-span-8">
                          <label className="mb-1 block text-[11px] font-bold text-[#141E19]">
                            Ime i prezime sudije (sistem generiše jedinstveni SUD kod)
                          </label>
                          <input
                            type="text"
                            maxLength={80}
                            value={refNameInput}
                            onChange={(e) => {
                              setRefNameInput(e.target.value);
                              setRefSelectedUid('');
                            }}
                            placeholder="npr. Milan Jovanović"
                            className="w-full min-h-[38px] rounded-lg border border-[#DDE3DA] bg-[#F7F8F5] px-2.5 text-xs text-[#141E19] focus:border-[#134E3A] focus:bg-white focus:outline-none"
                          />
                        </div>
                        <div className="sm:col-span-4">
                          <label className="mb-1 block text-[11px] font-bold text-[#141E19]">
                            Oznaka sudije
                          </label>
                          <select
                            value={refRoleInput}
                            onChange={(e) => setRefRoleInput(e.target.value)}
                            className="w-full min-h-[38px] rounded-lg border border-[#DDE3DA] bg-[#F7F8F5] px-2 text-xs font-semibold text-[#141E19] focus:border-[#134E3A] focus:bg-white focus:outline-none"
                          >
                            <option value="Glavni sudija">Glavni sudija</option>
                            <option value="Sudija 1">Sudija 1</option>
                            <option value="Sudija 2">Sudija 2</option>
                            <option value="Pomoćni sudija">Pomoćni sudija</option>
                            <option value="Sudija sektora">Sudija sektora</option>
                          </select>
                        </div>
                        <div className="sm:col-span-12 flex justify-end">
                          <button
                            type="submit"
                            disabled={refBusy}
                            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#134E3A] px-4 text-xs font-semibold text-white hover:bg-[#0F3F2F] disabled:opacity-50"
                          >
                            <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
                            {refBusy ? 'Generisanje koda...' : 'Imenuj sudiju i generiši kod'}
                          </button>
                        </div>
                      </form>
                    )
                  )}
                </section>
              )}

              {/* 3. Official Report Collaboration Banner (Draft by Referee -> Publish by Organizer) */}
              <section
                className={`rounded-xl border p-4 space-y-2.5 ${
                  comp.refereeDraftReport && canManage
                    ? 'border-[#D97706]/55 bg-[#FEF3C7]/55'
                    : 'border-[#134E3A]/30 bg-white'
                }`}
              >
                {canManage ? (
                  <>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h3 className="flex items-center gap-1.5 font-display text-sm font-bold text-[#141E19]">
                          <ClipboardCheck className="h-4 w-4 text-[#B45309]" aria-hidden="true" />
                          {comp.refereeDraftReport
                            ? 'Sudija je pripremio nacrt zvaničnog izveštaja!'
                            : 'Zvanični izveštaj sa takmičenja (objava organizatora)'}
                        </h3>
                        <p className="mt-0.5 text-xs text-[#47554E]">
                          {comp.refereeDraftReport
                            ? `Nacrt je popunio ${comp.refereeDraftReport.publishedByName || 'sudija'}. Pregledaj rezultate zajedno sa sudijom ili po dogovoru, pa zvanično objavi izveštaj.`
                            : 'Kada se završi merenje, pregledaj rezultate i objavi zvanični izveštaj sa pobednicima i galerijom do 10 slika.'}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onOpenReportModal('edit');
                        }}
                        className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#B45309] px-4 text-xs font-semibold text-white hover:bg-[#92400E]"
                      >
                        <Trophy className="h-4 w-4" aria-hidden="true" />
                        {comp.refereeDraftReport
                          ? 'Pregledaj nacrt i objavi izveštaj'
                          : comp.officialReport
                            ? 'Uredi zvanični izveštaj'
                            : 'Objavi zvanični izveštaj'}
                      </button>
                    </div>

                    {comp.refereeDraftReport && comp.refereeDraftReport.podium.length > 0 && (
                      <div className="flex flex-wrap gap-2 pt-1 text-[11px]">
                        {[...comp.refereeDraftReport.podium]
                          .sort((a, b) => a.place - b.place)
                          .map((p) => (
                            <span
                              key={p.place}
                              className="rounded-lg bg-white px-2.5 py-1 font-semibold text-[#141E19] border border-[#D97706]/30"
                            >
                              {p.place === 1 ? '🥇' : p.place === 2 ? '🥈' : '🥉'}{' '}
                              {p.teamOrAngler}
                              {p.weightKg !== undefined ? ` (${p.weightKg} kg)` : ''}
                            </span>
                          ))}
                      </div>
                    )}
                  </>
                ) : (
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="flex items-center gap-1.5 font-display text-sm font-bold text-[#134E3A]">
                        <FileText className="h-4 w-4" aria-hidden="true" />
                        Nacrt zvaničnog izveštaja (Sudija na obali)
                      </h3>
                      <p className="mt-0.5 text-xs text-[#47554E]">
                        Možeš popuniti pobedničko postolje, najveću ribu, ukupnu kilažu i dodati do 10 slika u galeriju. Zvaničnu objavu vrši isključivo organizator uz tvoje prisustvo ili po dogovoru.
                      </p>
                      {comp.refereeDraftReport && (
                        <p className="mt-1 inline-flex items-center gap-1 text-[11px] font-bold text-[#065F46]">
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                          Nacrt je sačuvan i prosleđen organizatoru na pregled.
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenReportModal('edit');
                      }}
                      className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#134E3A] px-4 text-xs font-semibold text-white hover:bg-[#0F3F2F]"
                    >
                      <ClipboardCheck className="h-4 w-4" aria-hidden="true" />
                      {comp.refereeDraftReport
                        ? 'Dopuni nacrt izveštaja i slike'
                        : 'Popuni nacrt izveštaja i slike'}
                    </button>
                  </div>
                )}
              </section>

              {/* 4. Quick Live Update & Internal Incident Composer */}
              <section className="rounded-xl border border-[#DDE3DA] bg-white p-4 space-y-3">
                <div>
                  <h3 className="flex items-center gap-1.5 font-display text-sm font-bold text-[#141E19]">
                    <Send className="h-4 w-4 text-[#134E3A]" aria-hidden="true" />
                    Pošalji brzo javljanje sa obale ili interni zapisnik
                  </h3>
                  <p className="text-[11px] text-[#5C6B63]">
                    Izaberi vrstu javljanja — javne objave odmah vide svi ribolovci, dok je „Interni zapisnik“ vidljiv samo upravi takmičenja.
                  </p>
                </div>

                {!canPostUpdatesNow ? (
                  <p className="rounded-lg border border-[#FDE68A] bg-[#FEF3C7]/50 px-3 py-2 text-xs font-semibold text-[#92400E]">
                    Slanje javljanja za sudiju je moguće samo dok je status takmičenja „U toku“ ili „Završno merenje“.
                  </p>
                ) : (
                  <form onSubmit={handleSubmitUpdate} className="space-y-3">
                    <div className="flex flex-wrap gap-1.5">
                      {(Object.keys(KIND_META) as CompetitionLiveUpdateKind[]).map((k) => {
                        const meta = KIND_META[k];
                        const selected = kind === k;
                        return (
                          <button
                            key={k}
                            type="button"
                            onClick={() => setKind(k)}
                            className={`min-h-[34px] rounded-lg border px-2.5 text-[11px] font-bold transition-colors ${
                              selected
                                ? k === 'internal_incident'
                                  ? 'border-[#991B1B] bg-[#991B1B] text-white'
                                  : 'border-[#134E3A] bg-[#134E3A] text-white'
                                : 'border-[#DDE3DA] bg-[#F7F8F5] text-[#36443D] hover:bg-[#EEF2EC]'
                            }`}
                          >
                            {meta.label}
                          </button>
                        );
                      })}
                    </div>

                    {kind === 'ruling' && (
                      <div className="flex items-start gap-2 rounded-xl border border-[#F59E0B]/45 bg-[#FEF3C7]/45 px-3 py-2 text-[11px] text-[#92400E]">
                        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>
                          <strong>Javno sudijsko obaveštenje:</strong> piši kratko, neutralno i po pravilniku (npr. „Sektor B, boks 7 — zvanična opomena po tački 4“). Osetljive detalje i dokaze upiši u <strong>Interni zapisnik</strong>.
                        </span>
                      </div>
                    )}

                    {kind === 'internal_incident' && (
                      <div className="flex items-start gap-2 rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-[11px] text-[#991B1B]">
                        <Lock className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>
                          <strong>Privatni interni zapisnik neregularnosti:</strong> NE vidi se javno ribolovcima! Vide ga samo organizator, ovlašćeni zamenik, aktivni sudija (dok traje meč) i admin — služi kao zvanični trag u slučaju žalbe.
                        </span>
                      </div>
                    )}

                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      <input
                        type="text"
                        maxLength={120}
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder={
                          kind === 'weighing'
                            ? 'Naslov (npr. Presek posle 24h)'
                            : kind === 'internal_incident'
                              ? 'Naslov incidenta (npr. Opomena boks 7)'
                              : 'Kratak naslov (opciono)'
                        }
                        className="w-full min-h-[40px] rounded-lg border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs text-[#141E19] focus:border-[#134E3A] focus:bg-white focus:outline-none"
                      />
                      <input
                        type="text"
                        maxLength={60}
                        value={sectorOrPeg}
                        onChange={(e) => setSectorOrPeg(e.target.value)}
                        placeholder="Sektor / Boks (opciono, npr. Sektor A · Boks 4)"
                        className="w-full min-h-[40px] rounded-lg border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs text-[#141E19] focus:border-[#134E3A] focus:bg-white focus:outline-none"
                      />
                    </div>

                    <textarea
                      rows={3}
                      maxLength={1000}
                      required
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder={
                        kind === 'start'
                          ? 'Takmičenje je zvanično počelo! Sve ekipe su na boksovima, vreme je mirno...'
                          : kind === 'weighing'
                            ? 'Prolazni rezultati posle merenja: 1. CT Dunav 34.5 kg, 2. Tisa 28.2 kg, trenutno najveća riba 11.8 kg...'
                            : kind === 'internal_incident'
                              ? 'Detaljan opis neregularnosti, vreme, učesnici, svedoci i preduzeta sudijska mera...'
                              : 'Upiši kratak izveštaj sa vode...'
                      }
                      className="w-full rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 py-2 text-xs text-[#141E19] focus:border-[#134E3A] focus:bg-white focus:outline-none"
                    />

                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <input
                          ref={photoInputRef}
                          type="file"
                          accept="image/*"
                          disabled={photoBusy}
                          onChange={handlePickPhoto}
                          className="hidden"
                        />
                        <button
                          type="button"
                          disabled={photoBusy}
                          onClick={() => photoInputRef.current?.click()}
                          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-3 text-xs font-semibold text-[#141E19] hover:bg-[#EEF2EC]"
                        >
                          <Camera className="h-3.5 w-3.5 text-[#134E3A]" aria-hidden="true" />
                          {photoBusy
                            ? 'Obrada slike...'
                            : photoDataUrl
                              ? 'Zameni sliku'
                              : 'Dodaj fotografiju'}
                        </button>
                        {photoDataUrl && (
                          <div className="flex items-center gap-1.5">
                            <img
                              src={photoDataUrl}
                              alt="Pregled slike"
                              className="h-9 w-9 rounded-lg object-cover border border-[#DDE3DA]"
                            />
                            <button
                              type="button"
                              onClick={() => setPhotoDataUrl(undefined)}
                              className="text-[11px] font-semibold text-[#991B1B] underline"
                            >
                              Ukloni
                            </button>
                          </div>
                        )}
                      </div>

                      <button
                        type="submit"
                        disabled={posting || photoBusy}
                        className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-xl px-4 text-xs font-semibold text-white disabled:opacity-50 ${
                          kind === 'internal_incident'
                            ? 'bg-[#991B1B] hover:bg-[#7F1D1D]'
                            : 'bg-[#134E3A] hover:bg-[#0F3F2F]'
                        }`}
                      >
                        <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                        {posting
                          ? 'Slanje...'
                          : kind === 'internal_incident'
                            ? 'Sačuvaj privatni zapisnik'
                            : 'Objavi uživo'}
                      </button>
                    </div>
                  </form>
                )}
              </section>

              {/* 5. Private Internal Incident Log List */}
              <section className="rounded-xl border border-[#FECACA] bg-[#FEF2F2]/45 p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="flex items-center gap-1.5 font-display text-sm font-bold text-[#991B1B]">
                    <ShieldAlert className="h-4 w-4" aria-hidden="true" />
                    Privatni interni zapisnik neregularnosti ({internalUpdates.length})
                  </h3>
                  <span className="inline-flex items-center gap-1 rounded-md bg-white px-2 py-0.5 text-[10px] font-bold text-[#991B1B] border border-[#FECACA]">
                    <Lock className="h-3 w-3" aria-hidden="true" />
                    Nevidljivo javnosti
                  </span>
                </div>

                {internalUpdates.length === 0 ? (
                  <p className="text-xs text-[#7F1D1D]/80">
                    Nema zabeleženih internih neregularnosti na ovom takmičenju.
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {internalUpdates.map((u) => (
                      <div
                        key={u.id}
                        className="rounded-xl border border-[#FECACA] bg-white p-3.5 space-y-2 text-xs"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="font-bold text-[#991B1B]">
                              {u.title || 'Zapisnik neregularnosti'}
                            </span>
                            {u.sectorOrPeg && (
                              <span className="rounded bg-[#FEF2F2] px-2 py-0.5 text-[10px] font-bold text-[#991B1B]">
                                {u.sectorOrPeg}
                              </span>
                            )}
                          </div>
                          <span className="text-[11px] text-[#5C6B63] tabular-nums">
                            {formatTimeShort(u.createdAtIso)}
                          </span>
                        </div>
                        <p className="whitespace-pre-line text-[#141E19] leading-relaxed">
                          {u.message}
                        </p>
                        {u.photoDataUrl && (
                          <button
                            type="button"
                            onClick={() =>
                              setLightboxSrc({
                                src: u.photoDataUrl!,
                                caption: u.title || 'Dokazna fotografija zapisnika',
                              })
                            }
                            className="block overflow-hidden rounded-lg border border-[#FECACA]"
                          >
                            <img
                              src={u.photoDataUrl}
                              alt="Dokazna fotografija"
                              referrerPolicy="no-referrer"
                              className="max-h-52 w-auto object-cover"
                            />
                          </button>
                        )}
                        <div className="flex items-center justify-between border-t border-[#FEF2F2] pt-2 text-[11px] text-[#5C6B63]">
                          <span>
                            Zabeležio: <strong>{u.authorName}</strong> ({ROLE_LABELS[u.authorRole]})
                          </span>
                          {canManage && (
                            <button
                              type="button"
                              disabled={deletingId === u.id}
                              onClick={() => handleDelete(u.id)}
                              className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#991B1B] underline"
                            >
                              Ukloni
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>
          )}
        </div>
      </div>

      {/* Inline Lightbox for Live Update Photo */}
      {lightboxSrc && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/90 p-4"
          onClick={(e) => {
            e.stopPropagation();
            setLightboxSrc(null);
          }}
        >
          <div
            className="relative max-h-[90vh] max-w-4xl overflow-hidden rounded-2xl bg-[#141E19]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-3 text-white">
              <span className="truncate text-xs font-semibold">{lightboxSrc.caption}</span>
              <button
                type="button"
                onClick={() => setLightboxSrc(null)}
                aria-label="Zatvori"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 text-white hover:bg-white/20"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <img
              src={lightboxSrc.src}
              alt={lightboxSrc.caption}
              referrerPolicy="no-referrer"
              className="max-h-[78vh] w-full object-contain bg-black"
            />
          </div>
        </div>
      )}
    </div>
  );
};
