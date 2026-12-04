import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Radio,
  Sparkles,
} from 'lucide-react';
import { FishingCompetition } from '../types/fishing';

function toSafeSponsorHref(raw?: string): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const withProto = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(withProto);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

interface CompetitionSponsorStripProps {
  /** Mode 1 (Rotator): list of active competitions to rotate General Sponsors from */
  competitions?: FishingCompetition[];
  /** Mode 2 (Focused / Locked): specific competition currently being followed (Live Center / Report) */
  focusedCompetition?: FishingCompetition | null;
  /** Optional action when clicking "Prati takmičenje" in rotator mode */
  onFollowCompetition?: (comp: FishingCompetition) => void;
  /** Compact styling for modals */
  compact?: boolean;
}

function resolveVisibleGeneralSponsor(comp: FishingCompetition): {
  name: string;
  logoUrl?: string;
  websiteUrl?: string;
} | null {
  const isoGeneral = comp.competitionSponsors?.generalSponsor;
  if (isoGeneral) {
    if (isoGeneral.hiddenByAdmin || !isoGeneral.name?.trim()) return null;
    return {
      name: isoGeneral.name.trim(),
      logoUrl: isoGeneral.logoUrl || comp.eventSponsorLogoUrl,
      websiteUrl: isoGeneral.link || comp.eventSponsorUrl,
    };
  }
  const legacyName = comp.eventSponsorName?.trim();
  if (!legacyName) return null;
  return {
    name: legacyName,
    logoUrl: comp.eventSponsorLogoUrl,
    websiteUrl: comp.eventSponsorUrl,
  };
}

export const CompetitionSponsorStrip: React.FC<CompetitionSponsorStripProps> = ({
  competitions = [],
  focusedCompetition = null,
  onFollowCompetition,
  compact = false,
}) => {
  // Focused mode: lock onto this exact competition's General Sponsor (isolated, respects admin hide)
  if (focusedCompetition) {
    const resolved = resolveVisibleGeneralSponsor(focusedCompetition);
    if (!resolved) return null;
    const sponsorName = resolved.name;
    const safeUrl = toSafeSponsorHref(resolved.websiteUrl);

    return (
      <div
        className={`flex flex-wrap items-center justify-between gap-3 border-b border-[#F59E0B]/30 bg-gradient-to-r from-[#FFFBEB] via-[#FEF3C7]/70 to-[#FFFBEB] ${
          compact ? 'px-4 py-2.5 sm:px-6' : 'rounded-2xl border px-4 py-3'
        }`}
      >
        <div className="flex min-w-0 items-center gap-3">
          {resolved.logoUrl ? (
            <img
              src={resolved.logoUrl}
              alt={sponsorName}
              referrerPolicy="no-referrer"
              className="h-10 w-16 shrink-0 rounded-lg border border-[#F59E0B]/35 bg-white object-contain p-1"
            />
          ) : (
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#B45309]/15 text-[#B45309]">
              <Award className="h-4 w-4" aria-hidden="true" />
            </div>
          )}
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#92400E]">
              Generalni sponzor ovog takmičenja
            </p>
            <p className="truncate font-display text-sm font-bold text-[#141E19]">
              {sponsorName}
            </p>
          </div>
        </div>

        {safeUrl && (
          <a
            href={safeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[34px] shrink-0 items-center gap-1.5 rounded-xl border border-[#B45309]/35 bg-white px-3 text-xs font-semibold text-[#92400E] hover:bg-[#FEF3C7]"
          >
            Poseti sponzora
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        )}
      </div>
    );
  }

  // Rotator mode: prioritize live competitions, then upcoming/active with visible General Sponsor
  const sponsoredComps = useMemo(() => {
    const withSponsor = competitions.filter(
      (c) =>
        c.isActive &&
        (!c.approvalStatus || c.approvalStatus === 'approved') &&
        Boolean(resolveVisibleGeneralSponsor(c))
    );
    const rank = (c: FishingCompetition) => {
      if (c.liveStatus === 'live') return 0;
      if (c.liveStatus === 'weighing') return 1;
      return 2;
    };
    return [...withSponsor].sort((a, b) => rank(a) - rank(b));
  }, [competitions]);

  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (activeIndex >= sponsoredComps.length) {
      setActiveIndex(0);
    }
  }, [sponsoredComps.length, activeIndex]);

  useEffect(() => {
    if (sponsoredComps.length <= 1 || paused) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % sponsoredComps.length);
    }, 6000);
    return () => window.clearInterval(timer);
  }, [sponsoredComps.length, paused]);

  if (sponsoredComps.length === 0) return null;

  const current = sponsoredComps[activeIndex % sponsoredComps.length];
  const resolvedCurrent = current ? resolveVisibleGeneralSponsor(current) : null;
  if (!current || !resolvedCurrent) return null;

  const sponsorName = resolvedCurrent.name;
  const safeUrl = toSafeSponsorHref(resolvedCurrent.websiteUrl);
  const isLive = current.liveStatus === 'live' || current.liveStatus === 'weighing';

  return (
    <section
      aria-label="Generalni sponzori aktivnih takmičenja"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="rounded-2xl border border-[#F59E0B]/40 bg-gradient-to-r from-[#FFFBEB] via-white to-[#FEF3C7]/60 p-3.5 sm:p-4 shadow-xs"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-3.5">
          {resolvedCurrent.logoUrl ? (
            <img
              src={resolvedCurrent.logoUrl}
              alt={sponsorName}
              referrerPolicy="no-referrer"
              className="h-14 w-24 shrink-0 rounded-xl border border-[#F59E0B]/30 bg-white object-contain p-1.5 shadow-2xs"
            />
          ) : (
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#B45309]/15 text-[#B45309]">
              <Sparkles className="h-5 w-5" aria-hidden="true" />
            </div>
          )}

          <div className="min-w-0 space-y-0.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-md bg-[#FEF3C7] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#92400E]">
                <Award className="h-3 w-3" aria-hidden="true" />
                Generalni sponzor takmičenja
              </span>
              {isLive && (
                <span className="inline-flex items-center gap-1 rounded-md bg-[#DCFCE7] px-2 py-0.5 text-[10px] font-bold text-[#166534]">
                  <Radio className="h-3 w-3 animate-pulse" aria-hidden="true" />
                  UŽIVO
                </span>
              )}
              {sponsoredComps.length > 1 && (
                <span className="font-mono text-[10px] font-semibold text-[#5C6B63]">
                  {activeIndex + 1}/{sponsoredComps.length}
                </span>
              )}
            </div>

            <p className="truncate font-display text-base font-bold text-[#141E19]">
              {sponsorName}
            </p>
            <p className="truncate text-xs text-[#47554E]">
              Takmičenje:{' '}
              <strong className="text-[#141E19]">{current.title}</strong> · {current.waterName} (
              {current.city})
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {safeUrl && (
            <a
              href={safeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#B45309]/35 bg-white px-3 text-xs font-semibold text-[#92400E] hover:bg-[#FEF3C7]"
            >
              Web sajt
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          )}

          {onFollowCompetition && (
            <button
              type="button"
              onClick={() => onFollowCompetition(current)}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#134E3A] px-3.5 text-xs font-semibold text-white hover:bg-[#0F3F2F]"
            >
              {isLive ? 'Prati uživo →' : 'Otvori kup →'}
            </button>
          )}

          {sponsoredComps.length > 1 && (
            <div className="inline-flex items-center gap-1 rounded-xl border border-[#DDE3DA] bg-white p-0.5">
              <button
                type="button"
                aria-label="Prethodni sponzor"
                onClick={() =>
                  setActiveIndex((prev) => (prev - 1 + sponsoredComps.length) % sponsoredComps.length)
                }
                className="flex h-8 w-8 items-center justify-center rounded-lg text-[#47554E] hover:bg-[#EEF2EC] hover:text-[#141E19]"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="Sledeći sponzor"
                onClick={() => setActiveIndex((prev) => (prev + 1) % sponsoredComps.length)}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-[#47554E] hover:bg-[#EEF2EC] hover:text-[#141E19]"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      </div>

      {sponsoredComps.length > 1 && (
        <div className="mt-2.5 flex items-center justify-center gap-1.5">
          {sponsoredComps.map((comp, idx) => (
            <button
              key={comp.id}
              type="button"
              aria-label={`Sponzor ${idx + 1}: ${comp.eventSponsorName}`}
              onClick={() => setActiveIndex(idx)}
              className={`h-1.5 rounded-full transition-all ${
                idx === activeIndex ? 'w-6 bg-[#B45309]' : 'w-1.5 bg-[#D6D3D1] hover:bg-[#B45309]/50'
              }`}
            />
          ))}
        </div>
      )}
    </section>
  );
};
