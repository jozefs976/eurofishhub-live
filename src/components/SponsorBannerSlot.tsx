import React, { useEffect, useMemo, useState } from 'react';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Crown,
  ExternalLink,
  Globe2,
  Megaphone,
  Sparkles,
} from 'lucide-react';
import { getLocalizedCountryName } from '../data/europeanCountries';
import { useI18n } from '../i18n/I18nContext';
import { SponsorBanner, SponsorBannerPlacement } from '../types/fishing';
import {
  getSafeBannerExternalUrl,
  isBannerExpired,
  isCountryBannerMatch,
  trackBannerClick,
  trackBannerImpression,
} from '../utils/bannerAnalytics';
import { isAndroidAabApp } from '../utils/platform';

interface SponsorBannerSlotProps {
  banners: SponsorBanner[];
  activeCountryCode?: string;
  featuredCountryMode?: boolean;
  compactFixed?: boolean;
  googleAdsOnly?: boolean;
  placementFilter?: SponsorBannerPlacement;
  generalSponsorMode?: boolean;
  isAdmin?: boolean;
  onOpenAdmin?: () => void;
}

const AdSenseUnit: React.FC<{ adClient: string; adSlot: string; compact?: boolean }> = ({
  adClient,
  adSlot,
  compact = false,
}) => {
  useEffect(() => {
    try {
      const w = window as unknown as { adsbygoogle?: unknown[] };
      w.adsbygoogle = w.adsbygoogle || [];
      w.adsbygoogle.push({});
    } catch {
      // Ignore if adsbygoogle script is not loaded yet
    }
  }, [adClient, adSlot]);

  return (
    <ins
      className={`adsbygoogle block w-full overflow-hidden rounded-lg bg-[#F7F8F5] ${
        compact ? 'min-h-[50px] max-h-[60px]' : 'min-h-[90px]'
      }`}
      data-ad-client={adClient}
      data-ad-slot={adSlot}
      data-ad-format={compact ? 'horizontal' : 'auto'}
      data-full-width-responsive="true"
    />
  );
};

export const SponsorBannerSlot: React.FC<SponsorBannerSlotProps> = ({
  banners,
  activeCountryCode = 'RS',
  featuredCountryMode = true,
  compactFixed = false,
  googleAdsOnly = false,
  placementFilter,
  generalSponsorMode = false,
  isAdmin = false,
  onOpenAdmin,
}) => {
  const { lang, m } = useI18n();
  const [minimized, setMinimized] = useState(false);
  const [slideIdx, setSlideIdx] = useState(0);
  // Live 60s expiry re-evaluation so expired banners disappear automatically without reload
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => setNowMs(Date.now()), 60_000);
    return () => window.clearInterval(timer);
  }, []);

  const normalizedCountry = activeCountryCode.trim().toUpperCase() || 'RS';
  const localizedCountry =
    normalizedCountry === 'EU'
      ? 'Europe'
      : getLocalizedCountryName(normalizedCountry, lang) || normalizedCountry;

  const allowGoogleAds = isAndroidAabApp();

  const displayedBanners = useMemo(() => {
    const active = banners.filter((b) => {
      if (!b.isActive) return false;
      if (isBannerExpired(b.expiresAtIso, b.expiresAtMs, nowMs)) return false;
      if (b.slotType === 'google_adsense' && !allowGoogleAds) return false;
      if (googleAdsOnly) {
        return allowGoogleAds && b.slotType === 'google_adsense' && Boolean(b.adClient && b.adSlot);
      }
      if (placementFilter === 'commercial_waters') {
        return b.placement === 'commercial_waters' && b.slotType === 'brand_banner';
      }
      // Global / default slots exclude commercial_waters dedicated general sponsor banners
      if (b.placement === 'commercial_waters') return false;
      return true;
    });
    if (!featuredCountryMode) return generalSponsorMode ? active.slice(0, 3) : active;

    const exactMatches: SponsorBanner[] = [];
    const fallbackMatches: SponsorBanner[] = [];

    for (const b of active) {
      const match = isCountryBannerMatch(b.countryTag, normalizedCountry, true);
      if (match === 'exact') exactMatches.push(b);
      else if (match === 'fallback') fallbackMatches.push(b);
    }

    const picked = exactMatches.length > 0 ? exactMatches : fallbackMatches;
    return generalSponsorMode ? picked.slice(0, 3) : picked;
  }, [
    banners,
    nowMs,
    allowGoogleAds,
    featuredCountryMode,
    googleAdsOnly,
    placementFilter,
    generalSponsorMode,
    normalizedCountry,
  ]);

  useEffect(() => {
    setSlideIdx(0);
  }, [normalizedCountry, displayedBanners.length]);

  useEffect(() => {
    if ((!compactFixed && !generalSponsorMode) || displayedBanners.length <= 1 || minimized) return;
    const timer = window.setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % displayedBanners.length);
    }, 8000);
    return () => window.clearInterval(timer);
  }, [compactFixed, generalSponsorMode, displayedBanners.length, minimized]);

  // Record Firestore impression (+1 per session) for currently visible brand banners
  const activeSlideBanner =
    (compactFixed || generalSponsorMode) && displayedBanners.length > 0
      ? displayedBanners[slideIdx % displayedBanners.length]
      : null;

  useEffect(() => {
    if (minimized || googleAdsOnly) return;
    if (compactFixed || generalSponsorMode) {
      if (activeSlideBanner && activeSlideBanner.slotType === 'brand_banner') {
        trackBannerImpression(
          activeSlideBanner.sourceCollection || 'sponsor_banners',
          activeSlideBanner.id
        );
      }
      return;
    }
    for (const b of displayedBanners) {
      if (b.slotType === 'brand_banner') {
        trackBannerImpression(b.sourceCollection || 'sponsor_banners', b.id);
      }
    }
  }, [minimized, googleAdsOnly, compactFixed, generalSponsorMode, activeSlideBanner?.id, displayedBanners]);

  const handleBannerLinkClick = (banner: SponsorBanner) => {
    trackBannerClick(banner.sourceCollection || 'sponsor_banners', banner.id);
  };

  if (generalSponsorMode) {
    const activeGeneral =
      displayedBanners.length > 0
        ? displayedBanners[slideIdx % displayedBanners.length]
        : null;

    if (!activeGeneral) {
      return (
        <section
          aria-label={
            lang === 'sr'
              ? 'Generalni sponzor — Komercijalne vode i kupovi'
              : 'General Sponsor — Commercial Waters & Cups'
          }
          className="rounded-2xl border border-[#D97706]/35 bg-gradient-to-r from-[#141E19] via-[#134E3A] to-[#1D3B2E] p-4 sm:p-5 text-white shadow-sm"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F59E0B] text-[#141E19] shadow-xs">
                <Crown className="h-5 w-5" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-md bg-[#F59E0B] px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#141E19]">
                    {lang === 'sr' ? 'Generalni sponzor' : 'General Sponsor'} · {localizedCountry}
                  </span>
                  <span className="rounded-md bg-white/15 px-2 py-0.5 text-[10px] font-bold text-[#FDE68A]">
                    {lang === 'sr' ? 'Slobodno mesto' : 'Open slot'}
                  </span>
                </div>
                <h2 className="mt-1.5 font-display text-sm sm:text-base font-bold text-white">
                  {lang === 'sr'
                    ? `Ekskluzivni baner Generalnog sponzora za Komercijalne vode i Kupove (${localizedCountry})`
                    : `Exclusive General Sponsor Banner for Commercial Waters & Cups (${localizedCountry})`}
                </h2>
                <p className="mt-0.5 text-xs text-white/80">
                  {lang === 'sr'
                    ? 'Prikazuje se na vrhu sekcije komercijalnih kupova i privrednih jezera za izabranu državu.'
                    : 'Displayed at the top of Commercial Cups and Commercial Waters for the selected country.'}
                </p>
              </div>
            </div>

            {isAdmin && onOpenAdmin && (
              <button
                type="button"
                onClick={onOpenAdmin}
                className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#F59E0B] px-4 text-xs font-extrabold text-[#141E19] hover:bg-[#D97706] hover:text-white whitespace-nowrap"
              >
                <Megaphone className="h-3.5 w-3.5" aria-hidden="true" />
                {lang === 'sr' ? 'Postavi Generalnog sponzora' : 'Set General Sponsor'}
              </button>
            )}
          </div>
        </section>
      );
    }

    const safeGeneralUrl = getSafeBannerExternalUrl(activeGeneral.targetUrl);

    return (
      <section
        aria-label={
          lang === 'sr'
            ? 'Generalni sponzor — Komercijalne vode i kupovi'
            : 'General Sponsor — Commercial Waters & Cups'
        }
        className="rounded-2xl border border-[#D97706]/45 bg-gradient-to-r from-[#141E19] via-[#134E3A] to-[#1B3A2C] p-4 sm:p-5 text-white shadow-sm space-y-3"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-md bg-[#F59E0B] px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#141E19]">
              <Crown className="h-3 w-3" aria-hidden="true" />
              {lang === 'sr' ? 'Generalni sponzor' : 'General Sponsor'}
            </span>
            <span className="font-semibold text-[#FDE68A]">
              {activeGeneral.countryTag
                ? getLocalizedCountryName(activeGeneral.countryTag, lang) ||
                  activeGeneral.countryTag
                : localizedCountry}
            </span>
            {displayedBanners.length > 1 && (
              <span className="font-mono text-[10px] text-white/70">
                {(slideIdx % displayedBanners.length) + 1}/{displayedBanners.length}
              </span>
            )}
          </div>
          <div className="flex items-center gap-1.5">
            {displayedBanners.length > 1 && (
              <>
                <button
                  type="button"
                  aria-label="Previous sponsor"
                  onClick={() =>
                    setSlideIdx(
                      (prev) => (prev - 1 + displayedBanners.length) % displayedBanners.length
                    )
                  }
                  className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-white/20 bg-white/10 text-white hover:bg-white/20"
                >
                  <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-label="Next sponsor"
                  onClick={() => setSlideIdx((prev) => (prev + 1) % displayedBanners.length)}
                  className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-white/20 bg-white/10 text-white hover:bg-white/20"
                >
                  <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </>
            )}
            {isAdmin && onOpenAdmin && (
              <button
                type="button"
                onClick={onOpenAdmin}
                className="inline-flex h-7 items-center gap-1 rounded-lg border border-white/25 bg-white/10 px-2.5 text-[11px] font-semibold text-white hover:bg-white/20"
              >
                <Megaphone className="h-3 w-3" aria-hidden="true" />
                {lang === 'sr' ? 'Upravljaj' : 'Manage'}
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3.5 min-w-0">
            {activeGeneral.imageUrl ? (
              <div className="flex h-20 w-full sm:h-16 sm:w-32 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-white/20 bg-white/95 p-1">
                <img
                  src={activeGeneral.imageUrl}
                  alt={activeGeneral.brandName}
                  referrerPolicy="no-referrer"
                  className="max-h-full max-w-full object-contain"
                />
              </div>
            ) : (
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-[#F59E0B] font-display text-lg font-extrabold text-[#141E19]">
                {activeGeneral.brandName.slice(0, 2).toUpperCase()}
              </div>
            )}
            <div className="min-w-0">
              <h2 className="font-display text-base sm:text-lg font-bold text-white truncate">
                {activeGeneral.brandName} — {activeGeneral.title}
              </h2>
              {activeGeneral.subtitle && (
                <p className="mt-0.5 text-xs sm:text-sm text-white/85 line-clamp-2">
                  {activeGeneral.subtitle}
                </p>
              )}
            </div>
          </div>

          {safeGeneralUrl && (
            <a
              href={safeGeneralUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => handleBannerLinkClick(activeGeneral)}
              className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#F59E0B] px-4 text-xs font-extrabold text-[#141E19] hover:bg-[#D97706] hover:text-white whitespace-nowrap"
            >
              <span>{m.featuredAd.visitSiteBtn}</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          )}
        </div>
      </section>
    );
  }

  if (compactFixed) {
    const activeBanner =
      displayedBanners.length > 0
        ? displayedBanners[slideIdx % displayedBanners.length]
        : null;

    if (minimized) {
      return (
        <div className="mx-auto flex max-w-7xl items-center justify-between px-3 py-1.5 text-[11px] sm:px-6">
          <div className="flex items-center gap-2 text-[#5C6B63]">
            <Megaphone className="h-3.5 w-3.5 text-[#134E3A]" aria-hidden="true" />
            <span className="font-semibold text-[#134E3A]">
              {m.featuredAd.sponsorLabel} · {localizedCountry}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setMinimized(false)}
            aria-label="Expand banner"
            className="inline-flex h-7 items-center gap-1 rounded-lg border border-[#DDE3DA] bg-[#F7F8F5] px-2 text-[11px] font-semibold text-[#134E3A]"
          >
            <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      );
    }

    if (!activeBanner) {
      return (
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-2 text-xs sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#134E3A] text-white">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-xs font-bold text-[#141E19]">
                {m.featuredAd.badgeCountry} · {localizedCountry} — {m.featuredAd.emptyCountryTitle}
              </p>
              <p className="hidden truncate text-[11px] text-[#5C6B63] sm:block">
                {m.featuredAd.emptyCountryDesc}
              </p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            {isAdmin && onOpenAdmin && (
              <button
                type="button"
                onClick={onOpenAdmin}
                className="inline-flex h-8 items-center gap-1 rounded-lg bg-[#134E3A] px-2.5 text-[11px] font-semibold text-white hover:bg-[#0F3F2F] whitespace-nowrap"
              >
                <Megaphone className="h-3 w-3" aria-hidden="true" />
                <span className="hidden sm:inline">{m.featuredAd.manageInAdminBtn}</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setMinimized(true)}
              aria-label="Minimize banner"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#DDE3DA] bg-[#F7F8F5] text-[#47554E] hover:bg-[#EEF2EC]"
            >
              <ChevronDown className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      );
    }

    const safeCompactUrl = getSafeBannerExternalUrl(activeBanner.targetUrl);

    return (
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-1.5 sm:px-6">
        {allowGoogleAds &&
        activeBanner.slotType === 'google_adsense' &&
        activeBanner.adClient &&
        activeBanner.adSlot ? (
          <div className="flex-1 min-w-0">
            <AdSenseUnit adClient={activeBanner.adClient} adSlot={activeBanner.adSlot} compact />
          </div>
        ) : (
          <div className="flex min-w-0 flex-1 items-center gap-2.5">
            {activeBanner.imageUrl ? (
              <div className="flex h-10 w-16 sm:w-20 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[#DDE3DA] bg-white p-0.5">
                <img
                  src={activeBanner.imageUrl}
                  alt={activeBanner.brandName}
                  referrerPolicy="no-referrer"
                  className="max-h-full max-w-full object-contain"
                />
              </div>
            ) : (
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#134E3A] font-display text-xs font-bold text-white">
                {activeBanner.brandName.slice(0, 2).toUpperCase()}
              </div>
            )}
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 text-[10px] font-semibold text-[#134E3A]">
                <span className="rounded bg-[#EEF2EC] px-1.5 py-0.5 uppercase tracking-wider">
                  {m.featuredAd.sponsorLabel}
                </span>
                <span className="truncate">
                  {activeBanner.countryTag
                    ? getLocalizedCountryName(activeBanner.countryTag, lang) ||
                      activeBanner.countryTag
                    : localizedCountry}
                </span>
              </div>
              <p className="truncate text-xs font-bold text-[#141E19]">
                {activeBanner.brandName} — {activeBanner.title}
                {activeBanner.subtitle ? (
                  <span className="hidden font-normal text-[#47554E] md:inline">
                    {' '}
                    · {activeBanner.subtitle}
                  </span>
                ) : null}
              </p>
            </div>
          </div>
        )}

        <div className="flex shrink-0 items-center gap-1.5">
          {displayedBanners.length > 1 && (
            <div className="hidden sm:flex items-center gap-0.5">
              <button
                type="button"
                aria-label="Previous ad"
                onClick={() =>
                  setSlideIdx(
                    (prev) => (prev - 1 + displayedBanners.length) % displayedBanners.length
                  )
                }
                className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-[#DDE3DA] bg-[#F7F8F5] text-[#47554E] hover:bg-[#EEF2EC]"
              >
                <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="Next ad"
                onClick={() => setSlideIdx((prev) => (prev + 1) % displayedBanners.length)}
                className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-[#DDE3DA] bg-[#F7F8F5] text-[#47554E] hover:bg-[#EEF2EC]"
              >
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          )}

          {safeCompactUrl && (
            <a
              href={safeCompactUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => handleBannerLinkClick(activeBanner)}
              className="inline-flex h-8 items-center gap-1 rounded-lg bg-[#134E3A] px-2.5 text-[11px] font-semibold text-white hover:bg-[#0F3F2F] whitespace-nowrap"
            >
              <span>{m.featuredAd.visitSiteBtn}</span>
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>
          )}

          {isAdmin && onOpenAdmin && (
            <button
              type="button"
              onClick={onOpenAdmin}
              aria-label={m.featuredAd.manageInAdminBtn}
              title={m.featuredAd.manageInAdminBtn}
              className="hidden md:inline-flex h-8 items-center gap-1 rounded-lg border border-[#DDE3DA] bg-[#F7F8F5] px-2 text-[11px] font-semibold text-[#134E3A] hover:bg-[#EEF2EC]"
            >
              <Megaphone className="h-3 w-3" aria-hidden="true" />
            </button>
          )}

          <button
            type="button"
            onClick={() => setMinimized(true)}
            aria-label="Minimize banner"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#DDE3DA] bg-[#F7F8F5] text-[#47554E] hover:bg-[#EEF2EC]"
          >
            <ChevronDown className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    );
  }

  if (googleAdsOnly) {
    if (!allowGoogleAds) {
      return null;
    }
    const activeAdSense = displayedBanners[0];
    return (
      <section
        aria-label={lang === 'sr' ? 'Google oglasi' : 'Google Ads'}
        className="rounded-2xl border border-dashed border-[#CBD5CE] bg-[#F7F8F5] p-3.5 space-y-2"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#5C6B63]">
          <span className="inline-flex items-center gap-1.5 font-semibold">
            <span className="rounded bg-white border border-[#DDE3DA] px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#47554E]">
              Google Ads
            </span>
            <span>
              {lang === 'sr' ? 'Reklamni prostor (Android AAB)' : 'Ad space (Android AAB)'}
            </span>
          </span>
          {isAdmin && onOpenAdmin && (
            <button
              type="button"
              onClick={onOpenAdmin}
              className="inline-flex items-center gap-1 rounded-lg border border-[#DDE3DA] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#134E3A] hover:bg-[#EEF2EC]"
            >
              <Megaphone className="h-3 w-3" aria-hidden="true" />
              {lang === 'sr' ? 'Podesi Google Ads (AAB)' : 'Configure Google Ads (AAB)'}
            </button>
          )}
        </div>

        {activeAdSense && activeAdSense.adClient && activeAdSense.adSlot ? (
          <AdSenseUnit adClient={activeAdSense.adClient} adSlot={activeAdSense.adSlot} />
        ) : (
          <div className="flex min-h-[72px] items-center justify-center rounded-xl border border-[#DDE3DA] bg-white px-4 py-3 text-center">
            <p className="text-xs text-[#6B7A72]">
              {lang === 'sr'
                ? 'Prostor rezervisan za Google oglase (samo Android AAB aplikacija)'
                : 'Reserved space for Google Ads (Android AAB app only)'}
            </p>
          </div>
        )}
      </section>
    );
  }

  if (displayedBanners.length === 0) {
    return (
      <section className="rounded-2xl border border-[#134E3A]/25 bg-gradient-to-r from-[#EEF2EC] via-white to-[#FEF3C7]/45 p-4 shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#134E3A] text-white">
              <Sparkles className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-md bg-[#134E3A] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                  {m.featuredAd.badgeCountry} · {localizedCountry}
                </span>
                <span className="text-[11px] font-medium text-[#5C6B63]">
                  {m.featuredAd.autoMatchedHint}
                </span>
              </div>
              <p className="mt-1 text-sm font-bold text-[#141E19]">
                {m.featuredAd.emptyCountryTitle} ({localizedCountry})
              </p>
              <p className="text-xs text-[#47554E]">{m.featuredAd.emptyCountryDesc}</p>
            </div>
          </div>

          {isAdmin && onOpenAdmin && (
            <button
              type="button"
              onClick={onOpenAdmin}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#134E3A] px-3.5 text-xs font-semibold text-white hover:bg-[#0F3F2F] whitespace-nowrap shrink-0"
            >
              <Megaphone className="h-3.5 w-3.5" aria-hidden="true" />
              {m.featuredAd.manageInAdminBtn}
            </button>
          )}
        </div>
      </section>
    );
  }

  return (
    <section className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-semibold text-[#5C6B63]">
        <div className="flex items-center gap-2">
          <Globe2 className="h-3.5 w-3.5 text-[#134E3A]" aria-hidden="true" />
          <span className="font-bold text-[#134E3A]">
            {m.featuredAd.badgeCountry}: {localizedCountry}
          </span>
          <span className="hidden sm:inline">· {m.featuredAd.autoMatchedHint}</span>
        </div>
        {isAdmin && onOpenAdmin && (
          <button
            type="button"
            onClick={onOpenAdmin}
            className="text-[#134E3A] hover:underline"
          >
            {m.featuredAd.manageInAdminBtn}
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {displayedBanners.map((banner) => {
          if (
            allowGoogleAds &&
            banner.slotType === 'google_adsense' &&
            banner.adClient &&
            banner.adSlot
          ) {
            return (
              <div
                key={banner.id}
                className="rounded-2xl border border-[#134E3A]/25 bg-white p-3.5 space-y-2 shadow-sm"
              >
                <div className="flex items-center justify-between text-[11px] text-[#5C6B63]">
                  <span className="font-semibold text-[#141E19]">{banner.brandName}</span>
                  <span>
                    {m.featuredAd.sponsorLabel}
                    {banner.countryTag ? ` · ${banner.countryTag}` : ''}
                  </span>
                </div>
                <AdSenseUnit adClient={banner.adClient} adSlot={banner.adSlot} />
              </div>
            );
          }

          const safeCardUrl = getSafeBannerExternalUrl(banner.targetUrl);

          return (
            <article
              key={banner.id}
              className="flex flex-col justify-between gap-3 rounded-2xl border border-[#134E3A]/25 bg-gradient-to-r from-white to-[#EEF2EC]/60 p-4 shadow-sm sm:flex-row sm:items-center"
            >
              <div className="flex flex-col sm:flex-row sm:items-center gap-3 min-w-0">
                {banner.imageUrl ? (
                  <div className="flex h-20 w-full sm:h-16 sm:w-28 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#DDE3DA] bg-white p-1">
                    <img
                      src={banner.imageUrl}
                      alt={banner.brandName}
                      referrerPolicy="no-referrer"
                      className="max-h-full max-w-full object-contain"
                    />
                  </div>
                ) : (
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-[#134E3A] font-display text-lg font-bold text-white">
                    {banner.brandName.slice(0, 2).toUpperCase()}
                  </div>
                )}
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold text-[#134E3A]">
                    {m.featuredAd.sponsorLabel}
                    {banner.countryTag
                      ? ` · ${getLocalizedCountryName(banner.countryTag, lang) || banner.countryTag}`
                      : ''}
                  </p>
                  <h3 className="font-display text-sm font-bold text-[#141E19] truncate">
                    {banner.brandName} — {banner.title}
                  </h3>
                  {banner.subtitle && (
                    <p className="text-xs text-[#47554E] line-clamp-2">{banner.subtitle}</p>
                  )}
                </div>
              </div>

              {safeCardUrl && (
                <a
                  href={safeCardUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => handleBannerLinkClick(banner)}
                  className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl bg-[#134E3A] px-3.5 text-xs font-semibold text-white hover:bg-[#0F3F2F] whitespace-nowrap shrink-0"
                >
                  <span>{m.featuredAd.visitSiteBtn}</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
};
