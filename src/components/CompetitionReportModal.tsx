import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  Calendar,
  Camera,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Edit3,
  ExternalLink,
  Fish,
  HeartHandshake,
  Image as ImageIcon,
  MapPin,
  MessageSquare,
  Scale,
  Send,
  ShieldCheck,
  Trash2,
  Trophy,
  Upload,
  Users,
  X,
} from 'lucide-react';
import {
  CompetitionOfficialReport,
  CompetitionPodiumEntry,
  CompetitionReportPhoto,
  FishingCompetition,
} from '../types/fishing';
import { compressImageFile } from '../utils/imageUtils';
import { CompetitionSponsorStrip } from './CompetitionSponsorStrip';

export const MAX_COMPETITION_REPORT_PHOTOS = 10;

interface CompetitionReportModalProps {
  comp: FishingCompetition;
  photos: CompetitionReportPhoto[];
  canManage: boolean;
  isActiveReferee?: boolean;
  initialMode: 'view' | 'edit';
  onClose: () => void;
  onLoadPhotos: (compId: string) => void;
  onSaveReport: (
    compId: string,
    report: CompetitionOfficialReport,
    options?: { alsoFinish?: boolean; clearDraft?: boolean }
  ) => Promise<void>;
  onSaveRefereeDraft?: (compId: string, draft: CompetitionOfficialReport) => Promise<void>;
  onUploadPhoto: (
    compId: string,
    payload: { photoDataUrl: string; caption?: string; orderIndex: number }
  ) => Promise<void>;
  onUpdatePhotoCaption: (compId: string, photoId: string, caption: string) => Promise<void>;
  onDeletePhoto: (compId: string, photoId: string) => Promise<void>;
  onShareToForum?: (
    comp: FishingCompetition,
    report: CompetitionOfficialReport,
    photos: CompetitionReportPhoto[]
  ) => Promise<string>;
  onOpenForum?: () => void;
}

interface PodiumDraftRow {
  place: 1 | 2 | 3;
  teamOrAngler: string;
  weightKg: string;
  prizeAwarded: string;
}

const MEDAL_STYLE: Record<
  1 | 2 | 3,
  { emoji: string; label: string; border: string; bg: string; badge: string }
> = {
  1: {
    emoji: '🥇',
    label: '1. mesto',
    border: 'border-[#D97706]/50',
    bg: 'bg-[#FEF3C7]/45',
    badge: 'bg-[#B45309] text-white',
  },
  2: {
    emoji: '🥈',
    label: '2. mesto',
    border: 'border-[#94A3B8]/55',
    bg: 'bg-[#F8FAFC]',
    badge: 'bg-[#475569] text-white',
  },
  3: {
    emoji: '🥉',
    label: '3. mesto',
    border: 'border-[#C2410C]/40',
    bg: 'bg-[#FFF7ED]/70',
    badge: 'bg-[#9A3412] text-white',
  },
};

function buildInitialPodium(report?: CompetitionOfficialReport): PodiumDraftRow[] {
  return ([1, 2, 3] as const).map((place) => {
    const found = report?.podium?.find((p) => p.place === place);
    return {
      place,
      teamOrAngler: found?.teamOrAngler || '',
      weightKg:
        found?.weightKg !== undefined && Number.isFinite(found.weightKg)
          ? String(found.weightKg)
          : '',
      prizeAwarded: found?.prizeAwarded || '',
    };
  });
}

function parseOptionalNumber(raw: string): number | undefined {
  const cleaned = raw.replace(',', '.').trim();
  if (!cleaned) return undefined;
  const num = Number(cleaned);
  return Number.isFinite(num) && num >= 0 ? Math.round(num * 100) / 100 : undefined;
}

function parseOptionalInt(raw: string): number | undefined {
  const cleaned = raw.trim();
  if (!cleaned) return undefined;
  const num = Math.round(Number(cleaned));
  return Number.isFinite(num) && num >= 0 ? num : undefined;
}

export const CompetitionReportModal: React.FC<CompetitionReportModalProps> = ({
  comp,
  photos,
  canManage,
  isActiveReferee = false,
  initialMode,
  onClose,
  onLoadPhotos,
  onSaveReport,
  onSaveRefereeDraft,
  onUploadPhoto,
  onUpdatePhotoCaption,
  onDeletePhoto,
  onShareToForum,
  onOpenForum,
}) => {
  const existing = comp.officialReport;
  const refereeDraft = comp.refereeDraftReport;
  const isRefereeDraftOnly = !canManage && isActiveReferee;
  const canEditAnything = canManage || isActiveReferee;
  // Preload from refereeDraft if referee is editing draft OR organizer hasn't published yet and referee submitted a draft
  const initialSource = isRefereeDraftOnly
    ? refereeDraft || existing
    : existing || refereeDraft;
  const [mode, setMode] = useState<'view' | 'edit'>(canEditAnything ? initialMode : 'view');

  // Form fields
  const [podiumRows, setPodiumRows] = useState<PodiumDraftRow[]>(() =>
    buildInitialPodium(initialSource)
  );
  const [bigFishAngler, setBigFishAngler] = useState(initialSource?.bigFishAngler || '');
  const [bigFishSpecies, setBigFishSpecies] = useState(initialSource?.bigFishSpecies || '');
  const [bigFishWeightKg, setBigFishWeightKg] = useState(
    initialSource?.bigFishWeightKg !== undefined ? String(initialSource.bigFishWeightKg) : ''
  );
  const [bigFishPrize, setBigFishPrize] = useState(initialSource?.bigFishPrize || '');
  const [totalCatchKg, setTotalCatchKg] = useState(
    initialSource?.totalCatchKg !== undefined ? String(initialSource.totalCatchKg) : ''
  );
  const [participatingTeams, setParticipatingTeams] = useState(
    initialSource?.participatingTeams !== undefined
      ? String(initialSource.participatingTeams)
      : comp.registeredCount
        ? String(comp.registeredCount)
        : ''
  );
  const [chiefReferee, setChiefReferee] = useState(
    initialSource?.chiefReferee ||
      (comp.activeReferees && comp.activeReferees.length > 0
        ? comp.activeReferees.map((r) => r.displayName).join(', ')
        : '')
  );
  const [prizesAwardedSummary, setPrizesAwardedSummary] = useState(
    initialSource?.prizesAwardedSummary || ''
  );
  const [sponsorsThanks, setSponsorsThanks] = useState(
    initialSource?.sponsorsThanks ||
      (comp.eventSponsorName ? `Hvala sponzoru: ${comp.eventSponsorName}` : '')
  );
  const [summaryText, setSummaryText] = useState(
    initialSource?.summaryText || (!initialSource && comp.resultsSummary ? comp.resultsSummary : '')
  );
  const [amendedNote, setAmendedNote] = useState(existing?.lastAmendedNote || '');
  const [alsoFinishOnPublish, setAlsoFinishOnPublish] = useState(
    Boolean(
      canManage &&
        (comp.liveStatus === 'live' ||
          comp.liveStatus === 'weighing' ||
          (comp.activeReferees && comp.activeReferees.length > 0))
    )
  );

  const applyDraftToForm = (src: CompetitionOfficialReport) => {
    setPodiumRows(buildInitialPodium(src));
    setBigFishAngler(src.bigFishAngler || '');
    setBigFishSpecies(src.bigFishSpecies || '');
    setBigFishWeightKg(src.bigFishWeightKg !== undefined ? String(src.bigFishWeightKg) : '');
    setBigFishPrize(src.bigFishPrize || '');
    setTotalCatchKg(src.totalCatchKg !== undefined ? String(src.totalCatchKg) : '');
    setParticipatingTeams(
      src.participatingTeams !== undefined ? String(src.participatingTeams) : ''
    );
    if (src.chiefReferee) setChiefReferee(src.chiefReferee);
    setPrizesAwardedSummary(src.prizesAwardedSummary || '');
    setSponsorsThanks(src.sponsorsThanks || '');
    setSummaryText(src.summaryText || '');
  };

  // Action states
  const [saving, setSaving] = useState(false);
  const [uploadingPhotos, setUploadingPhotos] = useState(false);
  const [uploadProgressText, setUploadProgressText] = useState<string | null>(null);
  const [deletingPhotoId, setDeletingPhotoId] = useState<string | null>(null);
  const [captionDrafts, setCaptionDrafts] = useState<Record<string, string>>({});
  const [savingCaptionId, setSavingCaptionId] = useState<string | null>(null);
  const [sharingForum, setSharingForum] = useState(false);
  const [localForumPostId, setLocalForumPostId] = useState<string | undefined>(
    existing?.forumPostId
  );
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Lightbox state
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    onLoadPhotos(comp.id);
  }, [comp.id, onLoadPhotos]);

  useEffect(() => {
    if (existing?.forumPostId) {
      setLocalForumPostId(existing.forumPostId);
    }
  }, [existing?.forumPostId]);

  const sortedPhotos = useMemo(
    () => [...photos].sort((a, b) => a.orderIndex - b.orderIndex),
    [photos]
  );

  useEffect(() => {
    setCaptionDrafts((prev) => {
      const next: Record<string, string> = {};
      sortedPhotos.forEach((p) => {
        next[p.id] = prev[p.id] !== undefined ? prev[p.id] : p.caption || '';
      });
      return next;
    });
  }, [sortedPhotos]);

  // Keyboard navigation for Lightbox & Escape to close modal
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (lightboxIndex !== null) {
        if (e.key === 'Escape') {
          e.preventDefault();
          setLightboxIndex(null);
        } else if (e.key === 'ArrowRight' && sortedPhotos.length > 1) {
          e.preventDefault();
          setLightboxIndex((prev) =>
            prev === null ? null : (prev + 1) % sortedPhotos.length
          );
        } else if (e.key === 'ArrowLeft' && sortedPhotos.length > 1) {
          e.preventDefault();
          setLightboxIndex((prev) =>
            prev === null ? null : (prev - 1 + sortedPhotos.length) % sortedPhotos.length
          );
        }
      } else if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightboxIndex, sortedPhotos.length, onClose]);

  const remainingSlots = Math.max(0, MAX_COMPETITION_REPORT_PHOTOS - sortedPhotos.length);

  const updatePodiumField = (
    place: 1 | 2 | 3,
    field: 'teamOrAngler' | 'weightKg' | 'prizeAwarded',
    value: string
  ) => {
    setPodiumRows((prev) =>
      prev.map((row) => (row.place === place ? { ...row, [field]: value } : row))
    );
  };

  const buildReportPayload = (): CompetitionOfficialReport => {
    const podium: CompetitionPodiumEntry[] = [];
    podiumRows.forEach((row) => {
      const name = row.teamOrAngler.trim().slice(0, 100);
      if (!name) return;
      const entry: CompetitionPodiumEntry = {
        place: row.place,
        teamOrAngler: name,
      };
      const w = parseOptionalNumber(row.weightKg);
      if (w !== undefined) entry.weightKg = Math.min(10000, w);
      const prize = row.prizeAwarded.trim().slice(0, 140);
      if (prize) entry.prizeAwarded = prize;
      podium.push(entry);
    });

    const report: CompetitionOfficialReport = {
      podium,
      photoCount: Math.min(MAX_COMPETITION_REPORT_PHOTOS, sortedPhotos.length),
      publishedAtIso: existing?.publishedAtIso || new Date().toISOString(),
    };

    if (bigFishAngler.trim()) report.bigFishAngler = bigFishAngler.trim().slice(0, 100);
    if (bigFishSpecies.trim()) report.bigFishSpecies = bigFishSpecies.trim().slice(0, 60);
    const bfWeight = parseOptionalNumber(bigFishWeightKg);
    if (bfWeight !== undefined) report.bigFishWeightKg = Math.min(500, bfWeight);
    if (bigFishPrize.trim()) report.bigFishPrize = bigFishPrize.trim().slice(0, 140);

    const totalKg = parseOptionalNumber(totalCatchKg);
    if (totalKg !== undefined) report.totalCatchKg = Math.min(100000, totalKg);
    const teamsCount = parseOptionalInt(participatingTeams);
    if (teamsCount !== undefined) report.participatingTeams = Math.min(500, teamsCount);

    if (chiefReferee.trim()) report.chiefReferee = chiefReferee.trim().slice(0, 100);
    if (prizesAwardedSummary.trim()) {
      report.prizesAwardedSummary = prizesAwardedSummary.trim().slice(0, 600);
    }
    if (sponsorsThanks.trim()) report.sponsorsThanks = sponsorsThanks.trim().slice(0, 400);
    if (summaryText.trim()) report.summaryText = summaryText.trim().slice(0, 1500);

    if (localForumPostId || existing?.forumPostId) {
      report.forumPostId = localForumPostId || existing?.forumPostId;
    }
    if (!isRefereeDraftOnly && amendedNote.trim()) {
      report.lastAmendedNote = amendedNote.trim().slice(0, 240);
      report.lastAmendedAtIso = new Date().toISOString();
    }

    return report;
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    const payload = buildReportPayload();
    const hasContent =
      payload.podium.length > 0 ||
      Boolean(payload.bigFishAngler) ||
      Boolean(payload.summaryText) ||
      Boolean(payload.prizesAwardedSummary) ||
      sortedPhotos.length > 0;

    if (!hasContent) {
      setErrorMsg(
        'Unesi bar pobedničko postolje, najveću ribu, opis toka takmičenja ili dodaj fotografije u galeriju.'
      );
      return;
    }

    setSaving(true);
    try {
      if (isRefereeDraftOnly) {
        if (!onSaveRefereeDraft) {
          throw new Error('Čuvanje nacrta izveštaja nije dostupno.');
        }
        await onSaveRefereeDraft(comp.id, payload);
        setSuccessMsg(
          'Nacrt izveštaja je sačuvan i prosleđen organizatoru. Zvaničnu objavu vrši organizator uz tvoje prisustvo ili po dogovoru.'
        );
      } else {
        await onSaveReport(comp.id, payload, {
          alsoFinish: alsoFinishOnPublish,
          clearDraft: Boolean(refereeDraft),
        });
        setSuccessMsg(
          alsoFinishOnPublish
            ? 'Zvanični izveštaj je objavljen, takmičenje je zvanično završeno, a aktivne sudije su automatski uklonjene.'
            : 'Zvanični izveštaj sa takmičenja je uspešno objavljen.'
        );
        setMode('view');
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Greška pri čuvanju izveštaja.');
    } finally {
      setSaving(false);
    }
  };

  const handlePhotoFilesSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (files.length === 0) return;

    setErrorMsg(null);
    setSuccessMsg(null);

    if (remainingSlots <= 0) {
      setErrorMsg(`Galerija već ima maksimalnih ${MAX_COMPETITION_REPORT_PHOTOS} fotografija.`);
      return;
    }

    const toProcess = files.slice(0, remainingSlots);
    const skippedCount = files.length - toProcess.length;

    setUploadingPhotos(true);
    try {
      const usedIndices = new Set(sortedPhotos.map((p) => p.orderIndex));
      let uploadedCount = 0;

      for (let i = 0; i < toProcess.length; i += 1) {
        const file = toProcess[i];
        setUploadProgressText(`Obrada i slanje ${i + 1} / ${toProcess.length}...`);

        let compressed = await compressImageFile(file, 1100, 0.76, 230000);
        if (compressed.length > 250000) {
          compressed = await compressImageFile(file, 820, 0.62, 220000);
        }
        if (compressed.length > 255000) {
          compressed = await compressImageFile(file, 640, 0.52, 210000);
        }
        if (compressed.length > 258000) {
          throw new Error(`Slika "${file.name}" je prevelika i nakon kompresije.`);
        }

        let nextOrderIndex = 0;
        while (usedIndices.has(nextOrderIndex) && nextOrderIndex < MAX_COMPETITION_REPORT_PHOTOS - 1) {
          nextOrderIndex += 1;
        }
        usedIndices.add(nextOrderIndex);

        await onUploadPhoto(comp.id, {
          photoDataUrl: compressed,
          orderIndex: nextOrderIndex,
        });
        uploadedCount += 1;
      }

      setSuccessMsg(
        skippedCount > 0
          ? `Dodato ${uploadedCount} fotografija. Preskočeno ${skippedCount} jer je limit ${MAX_COMPETITION_REPORT_PHOTOS} slika po takmičenju.`
          : `Uspešno dodato ${uploadedCount} ${uploadedCount === 1 ? 'fotografija' : 'fotografija'} u galeriju.`
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Greška pri dodavanju fotografija.');
    } finally {
      setUploadingPhotos(false);
      setUploadProgressText(null);
    }
  };

  const handleSaveCaption = async (photo: CompetitionReportPhoto) => {
    const nextCaption = (captionDrafts[photo.id] ?? '').trim().slice(0, 140);
    setSavingCaptionId(photo.id);
    setErrorMsg(null);
    try {
      await onUpdatePhotoCaption(comp.id, photo.id, nextCaption);
      setSuccessMsg('Opis fotografije je sačuvan.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Greška pri čuvanju opisa slike.');
    } finally {
      setSavingCaptionId(null);
    }
  };

  const handleRemovePhoto = async (photo: CompetitionReportPhoto) => {
    setDeletingPhotoId(photo.id);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      await onDeletePhoto(comp.id, photo.id);
      setSuccessMsg('Fotografija je uklonjena iz galerije.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Greška pri brisanju fotografije.');
    } finally {
      setDeletingPhotoId(null);
    }
  };

  const handleShareClick = async () => {
    if (!onShareToForum) return;
    const activeReport = existing || buildReportPayload();
    setSharingForum(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const postId = await onShareToForum(comp, activeReport, sortedPhotos);
      setLocalForumPostId(postId);
      setSuccessMsg('Zvanični izveštaj je objavljen na Forumu (soba: Takmičenja – diskusije).');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Greška pri deljenju izveštaja na Forum.');
    } finally {
      setSharingForum(false);
    }
  };

  const activeReportView = existing || null;
  const forumPostId = localForumPostId || activeReportView?.forumPostId;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-3 sm:p-5"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`Zvanični izveštaj: ${comp.title}`}
    >
      <div
        className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-[#DDE3DA] bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#DDE3DA] bg-[#F7F8F5] px-5 py-4">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-[#134E3A]">
              <Trophy className="h-3.5 w-3.5 text-[#B45309]" aria-hidden="true" />
              <span>Zvanični izveštaj sa takmičenja</span>
              <span className="rounded-md bg-[#EEF2EC] px-2 py-0.5 text-[10px] font-bold text-[#134E3A]">
                📷 {sortedPhotos.length} / {MAX_COMPETITION_REPORT_PHOTOS} slika
              </span>
            </div>
            <h2 className="mt-1 font-display text-lg font-bold leading-snug text-[#141E19] sm:text-xl">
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

          <div className="flex items-center gap-2">
            {canEditAnything && (
              <button
                type="button"
                onClick={() => {
                  setErrorMsg(null);
                  setSuccessMsg(null);
                  setMode((m) => (m === 'view' ? 'edit' : 'view'));
                }}
                className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors ${
                  mode === 'edit'
                    ? 'border-[#134E3A] bg-[#134E3A] text-white'
                    : 'border-[#DDE3DA] bg-white text-[#141E19] hover:bg-[#EEF2EC]'
                }`}
              >
                <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                {mode === 'edit'
                  ? 'Pregled izveštaja'
                  : isRefereeDraftOnly
                    ? 'Popuni nacrt (Sudija)'
                    : 'Uredi izveštaj'}
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Zatvori"
              className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl border border-[#DDE3DA] bg-white text-[#141E19] hover:bg-[#EEF2EC]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Scrollable Body */}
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

          {/* VIEW MODE */}
          {mode === 'view' && (
            <div className="space-y-5">
              {!activeReportView && sortedPhotos.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-[#DDE3DA] bg-[#F7F8F5] p-8 text-center space-y-3">
                  <Trophy className="mx-auto h-10 w-10 text-[#B45309]/70" aria-hidden="true" />
                  <h3 className="font-display text-base font-bold text-[#141E19]">
                    Zvanični izveštaj još nije objavljen
                  </h3>
                  <p className="mx-auto max-w-md text-xs leading-relaxed text-[#5C6B63]">
                    Organizator ili ovlašćeni zamenik ovde može objaviti pobedničko postolje (1–3. mesto), najveću ribu, dodeljene nagrade, statistiku ulova i galeriju do {MAX_COMPETITION_REPORT_PHOTOS} fotografija.
                  </p>
                  {canManage && (
                    <button
                      type="button"
                      onClick={() => setMode('edit')}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#134E3A] px-5 text-xs font-semibold text-white hover:bg-[#0F3F2F]"
                    >
                      <Edit3 className="h-4 w-4" aria-hidden="true" />
                      Objavi zvanični izveštaj
                    </button>
                  )}
                </div>
              ) : (
                <>
                  {/* Key Stats Strip */}
                  {(activeReportView?.totalCatchKg !== undefined ||
                    activeReportView?.participatingTeams !== undefined ||
                    activeReportView?.chiefReferee) && (
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                      {activeReportView.totalCatchKg !== undefined && (
                        <div className="rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] p-3.5">
                          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#5C6B63]">
                            <Scale className="h-3.5 w-3.5 text-[#134E3A]" aria-hidden="true" />
                            Ukupno ulovljeno
                          </span>
                          <p className="mt-1 font-display text-xl font-bold text-[#134E3A] tabular-nums">
                            {activeReportView.totalCatchKg.toLocaleString('sr-RS', {
                              maximumFractionDigits: 2,
                            })}{' '}
                            kg
                          </p>
                        </div>
                      )}
                      {activeReportView.participatingTeams !== undefined && (
                        <div className="rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] p-3.5">
                          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#5C6B63]">
                            <Users className="h-3.5 w-3.5 text-[#134E3A]" aria-hidden="true" />
                            Učestvovalo ekipa
                          </span>
                          <p className="mt-1 font-display text-xl font-bold text-[#141E19] tabular-nums">
                            {activeReportView.participatingTeams}
                          </p>
                        </div>
                      )}
                      {activeReportView.chiefReferee && (
                        <div className="rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] p-3.5">
                          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#5C6B63]">
                            <ShieldCheck className="h-3.5 w-3.5 text-[#134E3A]" aria-hidden="true" />
                            Glavni sudija
                          </span>
                          <p className="mt-1 text-sm font-bold text-[#141E19]">
                            {activeReportView.chiefReferee}
                          </p>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Podium 1-2-3 */}
                  {activeReportView && activeReportView.podium.length > 0 && (
                    <section className="space-y-2.5">
                      <h3 className="flex items-center gap-2 font-display text-sm font-bold uppercase tracking-wider text-[#141E19]">
                        <Trophy className="h-4 w-4 text-[#B45309]" aria-hidden="true" />
                        Pobedničko postolje
                      </h3>
                      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                        {[...activeReportView.podium]
                          .sort((a, b) => a.place - b.place)
                          .map((entry) => {
                            const st = MEDAL_STYLE[entry.place];
                            return (
                              <div
                                key={entry.place}
                                className={`rounded-xl border p-4 space-y-2 ${st.border} ${st.bg}`}
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <span
                                    className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-extrabold ${st.badge}`}
                                  >
                                    <span>{st.emoji}</span>
                                    <span>{st.label}</span>
                                  </span>
                                  {entry.weightKg !== undefined && (
                                    <span className="font-mono text-sm font-bold text-[#134E3A] tabular-nums">
                                      {entry.weightKg.toLocaleString('sr-RS', {
                                        maximumFractionDigits: 2,
                                      })}{' '}
                                      kg
                                    </span>
                                  )}
                                </div>
                                <p className="font-display text-base font-bold text-[#141E19]">
                                  {entry.teamOrAngler}
                                </p>
                                {entry.prizeAwarded && (
                                  <p className="flex items-start gap-1.5 text-xs text-[#47554E]">
                                    <Award
                                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#B45309]"
                                      aria-hidden="true"
                                    />
                                    <span>{entry.prizeAwarded}</span>
                                  </p>
                                )}
                              </div>
                            );
                          })}
                      </div>
                    </section>
                  )}

                  {/* Big Fish Spotlight */}
                  {(activeReportView?.bigFishAngler ||
                    activeReportView?.bigFishWeightKg !== undefined ||
                    activeReportView?.bigFishSpecies) && (
                    <section className="rounded-xl border border-[#134E3A]/30 bg-[#EEF2EC]/65 p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#134E3A] text-white">
                            <Fish className="h-4 w-4" aria-hidden="true" />
                          </span>
                          <div>
                            <p className="text-[11px] font-bold uppercase tracking-wider text-[#134E3A]">
                              Najveća riba takmičenja (Big Fish)
                            </p>
                            <p className="text-sm font-bold text-[#141E19]">
                              {activeReportView.bigFishAngler || 'Ribolovac'}
                              {activeReportView.bigFishSpecies
                                ? ` · ${activeReportView.bigFishSpecies}`
                                : ''}
                            </p>
                          </div>
                        </div>
                        {activeReportView.bigFishWeightKg !== undefined && (
                          <span className="rounded-lg bg-white px-3 py-1.5 font-mono text-base font-extrabold text-[#134E3A] shadow-2xs tabular-nums">
                            {activeReportView.bigFishWeightKg.toLocaleString('sr-RS', {
                              maximumFractionDigits: 2,
                            })}{' '}
                            kg
                          </span>
                        )}
                      </div>
                      {activeReportView.bigFishPrize && (
                        <p className="mt-2.5 flex items-center gap-1.5 border-t border-[#134E3A]/15 pt-2 text-xs font-medium text-[#36443D]">
                          <Award className="h-3.5 w-3.5 text-[#B45309]" aria-hidden="true" />
                          <span>Nagrada za najveću ribu: {activeReportView.bigFishPrize}</span>
                        </p>
                      )}
                    </section>
                  )}

                  {/* Summary Narrative, Awarded Prizes & Sponsors */}
                  {activeReportView?.summaryText && (
                    <section className="rounded-xl border border-[#DDE3DA] bg-white p-4 space-y-1.5">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-[#5C6B63]">
                        Izveštaj organizatora i utisci sa vode
                      </h3>
                      <p className="whitespace-pre-line text-sm leading-relaxed text-[#141E19]">
                        {activeReportView.summaryText}
                      </p>
                    </section>
                  )}

                  {(activeReportView?.prizesAwardedSummary || activeReportView?.sponsorsThanks) && (
                    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                      {activeReportView.prizesAwardedSummary && (
                        <div className="rounded-xl border border-[#D97706]/35 bg-[#FEF3C7]/35 p-4 space-y-1.5">
                          <h4 className="flex items-center gap-1.5 text-xs font-bold text-[#92400E]">
                            <Award className="h-4 w-4" aria-hidden="true" />
                            Dodeljene nagrade i pehari
                          </h4>
                          <p className="whitespace-pre-line text-xs leading-relaxed text-[#141E19]">
                            {activeReportView.prizesAwardedSummary}
                          </p>
                        </div>
                      )}
                      {activeReportView.sponsorsThanks && (
                        <div className="rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] p-4 space-y-1.5">
                          <h4 className="flex items-center gap-1.5 text-xs font-bold text-[#134E3A]">
                            <HeartHandshake className="h-4 w-4" aria-hidden="true" />
                            Zahvalnica sponzorima i partnerima
                          </h4>
                          <p className="whitespace-pre-line text-xs leading-relaxed text-[#36443D]">
                            {activeReportView.sponsorsThanks}
                          </p>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Photo Gallery (up to 10 photos) */}
                  <section className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="flex items-center gap-2 font-display text-sm font-bold uppercase tracking-wider text-[#141E19]">
                        <Camera className="h-4 w-4 text-[#134E3A]" aria-hidden="true" />
                        Foto galerija ({sortedPhotos.length} / {MAX_COMPETITION_REPORT_PHOTOS})
                      </h3>
                      {canManage && remainingSlots > 0 && (
                        <button
                          type="button"
                          onClick={() => setMode('edit')}
                          className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-[#134E3A]/35 bg-[#EEF2EC] px-3 text-xs font-semibold text-[#134E3A] hover:bg-[#DCE7E0]"
                        >
                          <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                          Dodaj slike (još {remainingSlots})
                        </button>
                      )}
                    </div>

                    {sortedPhotos.length === 0 ? (
                      <div className="rounded-xl border border-dashed border-[#DDE3DA] bg-[#F7F8F5] p-5 text-center text-xs text-[#5C6B63]">
                        Još nema objavljenih fotografija sa ovog takmičenja.
                      </div>
                    ) : (
                      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
                        {sortedPhotos.map((photo, idx) => (
                          <button
                            key={photo.id}
                            type="button"
                            onClick={() => setLightboxIndex(idx)}
                            className="group relative flex flex-col overflow-hidden rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] text-left focus:outline-none focus:ring-2 focus:ring-[#134E3A]"
                          >
                            <div className="aspect-square w-full overflow-hidden bg-[#EEF2EC]">
                              <img
                                src={photo.photoDataUrl}
                                alt={photo.caption || `${comp.title} - slika ${idx + 1}`}
                                referrerPolicy="no-referrer"
                                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                              />
                            </div>
                            {photo.caption && (
                              <span className="line-clamp-2 px-2 py-1.5 text-[11px] font-medium text-[#36443D]">
                                {photo.caption}
                              </span>
                            )}
                          </button>
                        ))}
                      </div>
                    )}
                  </section>

                  {/* Publish metadata + Share to Forum bar */}
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-4 py-3">
                    <div className="text-[11px] text-[#5C6B63]">
                      {activeReportView?.publishedByName && (
                        <span>
                          Objavio: <strong className="text-[#141E19]">{activeReportView.publishedByName}</strong>
                        </span>
                      )}
                      {activeReportView?.publishedAtIso && (
                        <span>
                          {activeReportView.publishedByName ? ' · ' : ''}
                          {new Date(activeReportView.publishedAtIso).toLocaleDateString('sr-RS', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </span>
                      )}
                      {activeReportView?.lastAmendedNote && (
                        <p className="mt-1 font-medium text-[#92400E]">
                          Napomena o naknadnoj izmeni: {activeReportView.lastAmendedNote}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {forumPostId ? (
                        <div className="flex items-center gap-2">
                          <span className="inline-flex items-center gap-1 rounded-lg bg-[#ECFDF5] px-2.5 py-1.5 text-xs font-semibold text-[#065F46]">
                            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                            Podeljeno na Forumu
                          </span>
                          {onOpenForum && (
                            <button
                              type="button"
                              onClick={() => {
                                onClose();
                                onOpenForum();
                              }}
                              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#134E3A]/35 bg-white px-3 text-xs font-semibold text-[#134E3A] hover:bg-[#EEF2EC]"
                            >
                              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                              Otvori Forum
                            </button>
                          )}
                        </div>
                      ) : (
                        canManage &&
                        onShareToForum &&
                        activeReportView && (
                          <button
                            type="button"
                            disabled={sharingForum}
                            onClick={handleShareClick}
                            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#134E3A] px-4 text-xs font-semibold text-white hover:bg-[#0F3F2F] disabled:opacity-60"
                          >
                            <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
                            {sharingForum
                              ? 'Objavljivanje na Forum...'
                              : 'Podeli izveštaj na Forum (1 klik)'}
                          </button>
                        )
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {/* EDIT MODE (Owner / Authorized Delegate / Admin OR Active Referee Draft Mode) */}
          {mode === 'edit' && canEditAnything && (
            <form onSubmit={handleSave} className="space-y-6">
              {isRefereeDraftOnly && (
                <div className="rounded-xl border border-[#134E3A]/35 bg-[#ECFDF5] px-4 py-3 text-xs text-[#065F46] space-y-1">
                  <p className="font-bold">
                    Režim sudije na obali — Nacrt zvaničnog izveštaja
                  </p>
                  <p className="leading-relaxed">
                    Popuni pobedničko postolje, najveću ribu, statistiku i dodaj fotografije (do 10). Kada klikneš <strong>„Pošalji nacrt organizatoru“</strong>, podaci se prosleđuju organizatoru koji zadržava isključivo pravo zvanične objave (uz tvoje prisustvo ili po dogovoru).
                  </p>
                </div>
              )}

              {canManage && refereeDraft && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#D97706]/50 bg-[#FEF3C7]/60 px-4 py-3 text-xs text-[#92400E]">
                  <div>
                    <p className="font-bold">
                      📋 Dostupan je nacrt izveštaja koji je popunio sudija ({refereeDraft.publishedByName || 'Sudija'})
                    </p>
                    <p className="mt-0.5 text-[11px]">
                      Možeš ga jednim klikom učitati u formu, proveriti ili dopuniti po dogovoru sa sudijom i zatim zvanično objaviti.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      applyDraftToForm(refereeDraft);
                      setSuccessMsg('Podaci iz nacrta sudije su učitani u formu. Pregledaj i klikni „Sačuvaj i zvanično objavi“.');
                    }}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[#B45309] px-3 text-xs font-semibold text-white hover:bg-[#92400E]"
                  >
                    Učitaj nacrt sudije
                  </button>
                </div>
              )}
              {/* Podium Editor */}
              <section className="space-y-3">
                <div>
                  <h3 className="flex items-center gap-2 font-display text-sm font-bold text-[#141E19]">
                    <Trophy className="h-4 w-4 text-[#B45309]" aria-hidden="true" />
                    1. Pobedničko postolje (1–3. mesto)
                  </h3>
                  <p className="text-xs text-[#5C6B63]">
                    Unesi naziv ekipe ili ribolovca, ukupnu težinu ulova (kg) i osvojenu nagradu.
                  </p>
                </div>

                <div className="space-y-2.5">
                  {podiumRows.map((row) => {
                    const st = MEDAL_STYLE[row.place];
                    return (
                      <div
                        key={row.place}
                        className={`grid grid-cols-1 gap-2.5 rounded-xl border p-3 sm:grid-cols-12 ${st.border} ${st.bg}`}
                      >
                        <div className="sm:col-span-5">
                          <label className="mb-1 block text-[11px] font-bold text-[#141E19]">
                            {st.emoji} {st.label} — Ekipa / Ribolovac
                          </label>
                          <input
                            type="text"
                            maxLength={100}
                            value={row.teamOrAngler}
                            onChange={(e) =>
                              updatePodiumField(row.place, 'teamOrAngler', e.target.value)
                            }
                            placeholder={
                              row.place === 1
                                ? 'npr. CT Dunavski Vukovi'
                                : row.place === 2
                                  ? 'npr. USR Tisa Novi Bečej'
                                  : 'npr. Marko Petrović'
                            }
                            className="w-full min-h-[40px] rounded-lg border border-[#DDE3DA] bg-white px-3 text-xs text-[#141E19] focus:border-[#134E3A] focus:outline-none"
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className="mb-1 block text-[11px] font-bold text-[#141E19]">
                            Ulov (kg)
                          </label>
                          <input
                            type="number"
                            step="0.01"
                            min="0"
                            max="10000"
                            value={row.weightKg}
                            onChange={(e) =>
                              updatePodiumField(row.place, 'weightKg', e.target.value)
                            }
                            placeholder="42.5"
                            className="w-full min-h-[40px] rounded-lg border border-[#DDE3DA] bg-white px-3 text-xs text-[#141E19] tabular-nums focus:border-[#134E3A] focus:outline-none"
                          />
                        </div>
                        <div className="sm:col-span-5">
                          <label className="mb-1 block text-[11px] font-bold text-[#141E19]">
                            Dodeljena nagrada
                          </label>
                          <input
                            type="text"
                            maxLength={140}
                            value={row.prizeAwarded}
                            onChange={(e) =>
                              updatePodiumField(row.place, 'prizeAwarded', e.target.value)
                            }
                            placeholder="npr. Pehar + medalje + vaučer za opremu"
                            className="w-full min-h-[40px] rounded-lg border border-[#DDE3DA] bg-white px-3 text-xs text-[#141E19] focus:border-[#134E3A] focus:outline-none"
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>

              {/* Big Fish Editor */}
              <section className="rounded-xl border border-[#134E3A]/25 bg-[#EEF2EC]/45 p-4 space-y-3">
                <h3 className="flex items-center gap-2 font-display text-sm font-bold text-[#134E3A]">
                  <Fish className="h-4 w-4" aria-hidden="true" />
                  2. Najveća riba takmičenja (Big Fish)
                </h3>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <div>
                    <label className="mb-1 block text-[11px] font-bold text-[#141E19]">
                      Ribolovac / Ekipa
                    </label>
                    <input
                      type="text"
                      maxLength={100}
                      value={bigFishAngler}
                      onChange={(e) => setBigFishAngler(e.target.value)}
                      placeholder="Ime i prezime / ekipa"
                      className="w-full min-h-[40px] rounded-lg border border-[#DDE3DA] bg-white px-3 text-xs text-[#141E19] focus:border-[#134E3A] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-bold text-[#141E19]">
                      Vrsta ribe
                    </label>
                    <input
                      type="text"
                      maxLength={60}
                      value={bigFishSpecies}
                      onChange={(e) => setBigFishSpecies(e.target.value)}
                      placeholder="npr. Šaran, Amur, Smuđ"
                      className="w-full min-h-[40px] rounded-lg border border-[#DDE3DA] bg-white px-3 text-xs text-[#141E19] focus:border-[#134E3A] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-bold text-[#141E19]">
                      Težina (kg)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      max="500"
                      value={bigFishWeightKg}
                      onChange={(e) => setBigFishWeightKg(e.target.value)}
                      placeholder="14.8"
                      className="w-full min-h-[40px] rounded-lg border border-[#DDE3DA] bg-white px-3 text-xs text-[#141E19] tabular-nums focus:border-[#134E3A] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-bold text-[#141E19]">
                      Nagrada za Big Fish
                    </label>
                    <input
                      type="text"
                      maxLength={140}
                      value={bigFishPrize}
                      onChange={(e) => setBigFishPrize(e.target.value)}
                      placeholder="npr. Pehar + štap"
                      className="w-full min-h-[40px] rounded-lg border border-[#DDE3DA] bg-white px-3 text-xs text-[#141E19] focus:border-[#134E3A] focus:outline-none"
                    />
                  </div>
                </div>
              </section>

              {/* Stats & Details */}
              <section className="space-y-3">
                <h3 className="font-display text-sm font-bold text-[#141E19]">
                  3. Statistika, nagrade, sudija i opis
                </h3>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div>
                    <label className="mb-1 block text-[11px] font-bold text-[#141E19]">
                      Ukupno ulovljeno (kg)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      max="100000"
                      value={totalCatchKg}
                      onChange={(e) => setTotalCatchKg(e.target.value)}
                      placeholder="npr. 385.4"
                      className="w-full min-h-[40px] rounded-lg border border-[#DDE3DA] bg-white px-3 text-xs text-[#141E19] tabular-nums focus:border-[#134E3A] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-bold text-[#141E19]">
                      Broj ekipa / učesnika
                    </label>
                    <input
                      type="number"
                      step="1"
                      min="0"
                      max="500"
                      value={participatingTeams}
                      onChange={(e) => setParticipatingTeams(e.target.value)}
                      placeholder="npr. 24"
                      className="w-full min-h-[40px] rounded-lg border border-[#DDE3DA] bg-white px-3 text-xs text-[#141E19] tabular-nums focus:border-[#134E3A] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-bold text-[#141E19]">
                      Glavni sudija
                    </label>
                    <input
                      type="text"
                      maxLength={100}
                      value={chiefReferee}
                      onChange={(e) => setChiefReferee(e.target.value)}
                      placeholder="Ime i prezime glavnog sudije"
                      className="w-full min-h-[40px] rounded-lg border border-[#DDE3DA] bg-white px-3 text-xs text-[#141E19] focus:border-[#134E3A] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-[11px] font-bold text-[#141E19]">
                      Pregled dodeljenih nagrada i pehara
                    </label>
                    <textarea
                      rows={3}
                      maxLength={600}
                      value={prizesAwardedSummary}
                      onChange={(e) => setPrizesAwardedSummary(e.target.value)}
                      placeholder="Navedi pehare, medalje, robne nagrade, specijalne nagrade za juniore ili fer-plej..."
                      className="w-full rounded-xl border border-[#DDE3DA] bg-white px-3 py-2 text-xs text-[#141E19] focus:border-[#134E3A] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-bold text-[#141E19]">
                      Zahvalnica sponzorima i partnerima
                    </label>
                    <textarea
                      rows={3}
                      maxLength={400}
                      value={sponsorsThanks}
                      onChange={(e) => setSponsorsThanks(e.target.value)}
                      placeholder="Zahvaljujemo se sponzorima, domaćinima na vodi i volonterima..."
                      className="w-full rounded-xl border border-[#DDE3DA] bg-white px-3 py-2 text-xs text-[#141E19] focus:border-[#134E3A] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-bold text-[#141E19]">
                    Zvanični opis toka takmičenja i atmosfera na vodi
                  </label>
                  <textarea
                    rows={4}
                    maxLength={1500}
                    value={summaryText}
                    onChange={(e) => setSummaryText(e.target.value)}
                    placeholder="Kratak izveštaj o uslovima na vodi, vremenu, dinamici ulova, sportskom ponašanju i pozivu za naredno okupljanje..."
                    className="w-full rounded-xl border border-[#DDE3DA] bg-white px-3 py-2 text-xs text-[#141E19] focus:border-[#134E3A] focus:outline-none"
                  />
                </div>
              </section>

              {/* 10-Photo Gallery Uploader */}
              <section className="rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="flex items-center gap-2 font-display text-sm font-bold text-[#141E19]">
                      <ImageIcon className="h-4 w-4 text-[#134E3A]" aria-hidden="true" />
                      4. Foto galerija (do {MAX_COMPETITION_REPORT_PHOTOS} fotografija)
                    </h3>
                    <p className="text-[11px] text-[#5C6B63]">
                      Dodaj fotografije pobednika, ulova, dodela pehara i atmosfere na vodi. Slike se automatski optimizuju.
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="rounded-lg bg-white px-2.5 py-1 text-xs font-bold text-[#134E3A] border border-[#DDE3DA] tabular-nums">
                      {sortedPhotos.length} / {MAX_COMPETITION_REPORT_PHOTOS}
                    </span>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      multiple
                      disabled={uploadingPhotos || remainingSlots <= 0}
                      onChange={handlePhotoFilesSelected}
                      className="hidden"
                    />
                    <button
                      type="button"
                      disabled={uploadingPhotos || remainingSlots <= 0}
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#134E3A] px-3.5 text-xs font-semibold text-white hover:bg-[#0F3F2F] disabled:opacity-50"
                    >
                      <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                      {uploadingPhotos
                        ? uploadProgressText || 'Slanje...'
                        : remainingSlots > 0
                          ? `Dodaj slike (još ${remainingSlots})`
                          : 'Dostignut limit (10/10)'}
                    </button>
                  </div>
                </div>

                {sortedPhotos.length > 0 && (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {sortedPhotos.map((photo, idx) => (
                      <div
                        key={photo.id}
                        className="flex gap-3 rounded-xl border border-[#DDE3DA] bg-white p-2.5"
                      >
                        <button
                          type="button"
                          onClick={() => setLightboxIndex(idx)}
                          className="h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-[#EEF2EC]"
                        >
                          <img
                            src={photo.photoDataUrl}
                            alt={photo.caption || `Slika ${idx + 1}`}
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-cover"
                          />
                        </button>
                        <div className="flex min-w-0 flex-1 flex-col justify-between gap-2">
                          <input
                            type="text"
                            maxLength={140}
                            value={captionDrafts[photo.id] ?? ''}
                            onChange={(e) =>
                              setCaptionDrafts((prev) => ({
                                ...prev,
                                [photo.id]: e.target.value,
                              }))
                            }
                            placeholder={`Opis slike #${idx + 1} (npr. Dodela pehara)`}
                            className="w-full rounded-lg border border-[#DDE3DA] bg-[#F7F8F5] px-2.5 py-1.5 text-xs text-[#141E19] focus:border-[#134E3A] focus:bg-white focus:outline-none"
                          />
                          <div className="flex items-center justify-between gap-2">
                            <button
                              type="button"
                              disabled={savingCaptionId === photo.id}
                              onClick={() => handleSaveCaption(photo)}
                              className="inline-flex min-h-[30px] items-center gap-1 rounded-lg border border-[#134E3A]/35 bg-[#EEF2EC] px-2.5 text-[11px] font-semibold text-[#134E3A] hover:bg-[#DCE7E0] disabled:opacity-50"
                            >
                              {savingCaptionId === photo.id ? 'Čuvanje...' : 'Sačuvaj opis'}
                            </button>
                            <button
                              type="button"
                              disabled={deletingPhotoId === photo.id}
                              onClick={() => handleRemovePhoto(photo)}
                              className="inline-flex min-h-[30px] items-center gap-1 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-2.5 text-[11px] font-semibold text-[#991B1B] hover:bg-[#FEE2E2] disabled:opacity-50"
                            >
                              <Trash2 className="h-3 w-3" aria-hidden="true" />
                              {deletingPhotoId === photo.id ? 'Brisanje...' : 'Ukloni'}
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              {/* Post-finish amendment note + auto-finish option for Organizer */}
              {canManage && (
                <section className="rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] p-4 space-y-3">
                  {existing && (
                    <div>
                      <label className="mb-1 block text-[11px] font-bold text-[#141E19]">
                        Napomena o naknadnoj izmeni (opciono — npr. „Dopunjeno po dogovoru sa glavnim sudijom nakon provere zapisnika“)
                      </label>
                      <input
                        type="text"
                        maxLength={240}
                        value={amendedNote}
                        onChange={(e) => setAmendedNote(e.target.value)}
                        placeholder="Upisuje se samo ako naknadno ispravljaš već objavljen izveštaj..."
                        className="w-full min-h-[38px] rounded-lg border border-[#DDE3DA] bg-white px-3 text-xs text-[#141E19] focus:border-[#134E3A] focus:outline-none"
                      />
                    </div>
                  )}

                  {comp.liveStatus !== 'finished' && (
                    <label className="flex cursor-pointer items-start gap-2.5 text-xs text-[#141E19]">
                      <input
                        type="checkbox"
                        checked={alsoFinishOnPublish}
                        onChange={(e) => setAlsoFinishOnPublish(e.target.checked)}
                        className="mt-0.5 h-4 w-4 accent-[#134E3A]"
                      />
                      <span>
                        <strong>Istovremeno zvanično završi takmičenje i automatski ukloni aktivne sudije</strong>
                        <span className="block text-[11px] text-[#5C6B63]">
                          Preporučeno: kada objaviš konačni izveštaj, privremene sudije gube pravo pisanja i nadalje izmene vrši isključivo organizator.
                        </span>
                      </span>
                    </label>
                  )}
                </section>
              )}

              {/* Form Actions */}
              <div className="flex flex-wrap items-center justify-end gap-2 border-t border-[#DDE3DA] pt-4">
                <button
                  type="button"
                  onClick={() => setMode('view')}
                  className="min-h-[44px] rounded-xl border border-[#DDE3DA] bg-white px-4 text-xs font-semibold text-[#47554E] hover:bg-[#F7F8F5]"
                >
                  Otkaži
                </button>
                <button
                  type="submit"
                  disabled={saving || uploadingPhotos}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#134E3A] px-5 text-xs font-semibold text-white hover:bg-[#0F3F2F] disabled:opacity-60"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                  {saving
                    ? 'Čuvanje...'
                    : isRefereeDraftOnly
                      ? 'Pošalji nacrt izveštaja organizatoru'
                      : alsoFinishOnPublish
                        ? 'Zvanično objavi izveštaj i završi takmičenje'
                        : 'Sačuvaj i zvanično objavi izveštaj'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>

      {/* Fullscreen Lightbox for 10-Photo Gallery */}
      {lightboxIndex !== null && sortedPhotos[lightboxIndex] && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/90 p-4"
          onClick={(e) => {
            e.stopPropagation();
            setLightboxIndex(null);
          }}
        >
          <div
            className="relative flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-[#141E19] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-3 text-white">
              <div className="min-w-0">
                <span className="text-xs font-bold text-[#86EFAC] tabular-nums">
                  {lightboxIndex + 1} / {sortedPhotos.length}
                </span>
                <p className="truncate text-sm font-semibold">
                  {sortedPhotos[lightboxIndex].caption || comp.title}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setLightboxIndex(null)}
                aria-label="Zatvori pregled slike"
                className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl border border-white/20 bg-white/10 text-white hover:bg-white/20"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="relative flex flex-1 items-center justify-center overflow-hidden bg-black">
              <img
                src={sortedPhotos[lightboxIndex].photoDataUrl}
                alt={sortedPhotos[lightboxIndex].caption || `${comp.title} - slika ${lightboxIndex + 1}`}
                referrerPolicy="no-referrer"
                className="max-h-[78vh] w-full object-contain"
              />

              {sortedPhotos.length > 1 && (
                <>
                  <button
                    type="button"
                    aria-label="Prethodna slika"
                    onClick={() =>
                      setLightboxIndex((prev) =>
                        prev === null
                          ? 0
                          : (prev - 1 + sortedPhotos.length) % sortedPhotos.length
                      )
                    }
                    className="absolute left-3 top-1/2 -translate-y-1/2 inline-flex h-11 w-11 items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/85"
                  >
                    <ChevronLeft className="h-6 w-6" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label="Sledeća slika"
                    onClick={() =>
                      setLightboxIndex((prev) =>
                        prev === null ? 0 : (prev + 1) % sortedPhotos.length
                      )
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 inline-flex h-11 w-11 items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/85"
                  >
                    <ChevronRight className="h-6 w-6" aria-hidden="true" />
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
