import React, { useEffect, useMemo, useState } from 'react';
import { Crown, ExternalLink } from 'lucide-react';
import { EU_POLAR_COUNTRIES } from '../config/polarPlans';
import { EuBillingRequest } from '../types/fishing';
import {
  getSafeBannerExternalUrl,
  isBannerExpired,
  isCountryBannerMatch,
  isEuRequestPublished,
  trackBannerClick,
  trackBannerImpression,
} from '../utils/bannerAnalytics';

interface EuMainPatronBannerProps {
  requests: EuBillingRequest[];
  activeCountryCode: string;
}

export const EuMainPatronBanner: React.FC<EuMainPatronBannerProps> = ({
  requests,
  activeCountryCode,
}) => {
  // Periodic clock tick so an expired banner hides automatically even if the tab stays open
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  useEffect(() => {
    const timer = window.setInterval(() => setNowMs(Date.now()), 60_000);
    return () => window.clearInterval(timer);
  }, []);

  const patron = useMemo(() => {
    const exactMatches: EuBillingRequest[] = [];
    const fallbackMatches: EuBillingRequest[] = [];

    for (const req of requests) {
      if (req.planId !== 'eu_main_patron') continue;
      if (!isEuRequestPublished(req.status)) continue;
      if (isBannerExpired(req.expiresAtIso, req.expiresAtMs, nowMs)) continue;

      const matchKind = isCountryBannerMatch(req.countryCode, activeCountryCode, true);
      if (matchKind === 'exact') exactMatches.push(req);
      else if (matchKind === 'fallback') fallbackMatches.push(req);
    }

    return exactMatches[0] || fallbackMatches[0] || null;
  }, [requests, activeCountryCode, nowMs]);

  useEffect(() => {
    if (!patron) return;
    trackBannerImpression('eu_billing_requests', patron.id);
  }, [patron?.id]);

  if (!patron) return null;

  const safeHref = getSafeBannerExternalUrl(patron.websiteUrl);
  const flag =
    EU_POLAR_COUNTRIES.find((c) => c.code === patron.countryCode)?.flag || '🇪🇺';

  const content = (
    <div className="relative overflow-hidden rounded-2xl border border-[#D97706]/35 bg-gradient-to-r from-[#134E3A] via-[#175B44] to-[#0F3F2F] px-3.5 py-2.5 text-white shadow-sm">
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:gap-3.5">
        {patron.bannerImageDataUrl && (
          <div className="flex h-20 w-full sm:h-16 sm:w-36 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-white/20 bg-white/95 p-1">
            <img
              src={patron.bannerImageDataUrl}
              alt={patron.title}
              referrerPolicy="no-referrer"
              className="max-h-full max-w-full object-contain"
            />
          </div>
        )}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[#FCD34D]">
            <Crown className="h-3 w-3 shrink-0" aria-hidden="true" />
            <span>
              Glavni pokrovitelj · {flag} {patron.countryName}
            </span>
          </div>
          <p className="mt-0.5 truncate text-sm font-extrabold text-white">{patron.title}</p>
          <p className="line-clamp-2 sm:line-clamp-1 text-[11px] text-white/85">
            {patron.description}
          </p>
        </div>
        {safeHref && (
          <span className="inline-flex h-9 shrink-0 items-center justify-center gap-1 rounded-xl bg-[#F59E0B] px-3.5 text-xs font-extrabold text-[#141E19] hover:bg-[#D97706] hover:text-white transition-colors">
            Poseti
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
        )}
      </div>
    </div>
  );

  return (
    <div className="mx-auto max-w-6xl px-3 pt-2 sm:px-4">
      {safeHref ? (
        <a
          href={safeHref}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => trackBannerClick('eu_billing_requests', patron.id)}
          className="block focus:outline-none focus:ring-2 focus:ring-[#D97706] rounded-2xl"
        >
          {content}
        </a>
      ) : (
        content
      )}
    </div>
  );
};
