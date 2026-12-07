import React, { useEffect, useMemo, useState } from 'react';
import {
  BellOff,
  BellRing,
  ChevronLeft,
  ChevronRight,
  Crown,
  ExternalLink,
  Globe,
  MapPin,
  Navigation,
  Phone,
  Sparkles,
  X,
} from 'lucide-react';
import { getLocalizedCountryName } from '../data/europeanCountries';
import { useI18n } from '../i18n/I18nContext';
import { LangRecord, TackleShop } from '../types/fishing';
import { buildShopNavigationUrl } from '../utils/geoAndSonar';
import { normalizeWebsiteUrl } from '../utils/mediaUtils';

export const MAX_VIP_SHOPS_PER_COUNTRY = 5;

interface BannerCopy {
  vipBadge: string;
  sponsoredTag: string;
  slotsLabel: string;
  callBtn: string;
  websiteBtn: string;
  mapBtn: string;
  hideBtn: string;
  showBtn: string;
  mutedLabel: string;
  emptyTitlePrefix: string;
  emptyDesc: string;
  requestVipBtn: string;
  manageAdminBtn: string;
  taxPrefix: string;
  expiresPrefix: string;
}

const SR_BANNER: BannerCopy = {
  vipBadge: 'VIP istaknuti oglas',
  sponsoredTag: 'Sponzorisano',
  slotsLabel: 'mesta',
  callBtn: 'Pozovi',
  websiteBtn: 'Sajt',
  mapBtn: 'Mapa',
  hideBtn: 'Sakrij',
  showBtn: 'Prikaži VIP baner',
  mutedLabel: 'VIP istaknuti baner je sakriven',
  emptyTitlePrefix: 'VIP istaknuti baner',
  emptyDesc:
    'Ograničeno na 5 pokrovitelja / sponzora po državi · rotacija na vrhu + brojač klikova · besplatno tokom demo faze',
  requestVipBtn: 'Zatraži VIP mesto',
  manageAdminBtn: 'Admin VIP',
  taxPrefix: 'PIB/MB',
  expiresPrefix: 'do',
};

const EN_BANNER: BannerCopy = {
  vipBadge: 'VIP Featured Ad',
  sponsoredTag: 'Sponsored',
  slotsLabel: 'slots',
  callBtn: 'Call',
  websiteBtn: 'Website',
  mapBtn: 'Map',
  hideBtn: 'Hide',
  showBtn: 'Show VIP banner',
  mutedLabel: 'VIP featured banner is hidden',
  emptyTitlePrefix: 'VIP Featured Banner',
  emptyDesc:
    'Limited to 5 patrons / sponsors per country · top rotation + click counter · free during demo phase',
  requestVipBtn: 'Request VIP slot',
  manageAdminBtn: 'Admin VIP',
  taxPrefix: 'Tax ID',
  expiresPrefix: 'until',
};

const BANNER_COPY: LangRecord<BannerCopy> = {
  sr: SR_BANNER,
  en: EN_BANNER,
  de: {
    ...EN_BANNER,
    vipBadge: 'VIP-Top-Anzeige',
    sponsoredTag: 'Gesponsert',
    slotsLabel: 'Plätze',
    callBtn: 'Anrufen',
    websiteBtn: 'Website',
    mapBtn: 'Karte',
    hideBtn: 'Ausblenden',
    showBtn: 'VIP-Banner zeigen',
    requestVipBtn: 'VIP-Platz anfragen',
  },
  sk: {
    ...EN_BANNER,
    vipBadge: 'VIP zvýraznený inzerát',
    sponsoredTag: 'Sponzorované',
    slotsLabel: 'miest',
    callBtn: 'Zavolať',
    websiteBtn: 'Web',
    mapBtn: 'Mapa',
    hideBtn: 'Skryť',
    showBtn: 'Zobraziť VIP banner',
    requestVipBtn: 'Požiadať o VIP miesto',
  },
  hu: {
    ...EN_BANNER,
    vipBadge: 'VIP kiemelt hirdetés',
    sponsoredTag: 'Szponzorált',
    slotsLabel: 'hely',
    callBtn: 'Hívás',
    websiteBtn: 'Weboldal',
    mapBtn: 'Térkép',
    hideBtn: 'Elrejtés',
    showBtn: 'VIP banner mutatása',
    requestVipBtn: 'VIP hely igénylése',
  },
  fr: {
    ...EN_BANNER,
    vipBadge: 'Annonce VIP à la une',
    sponsoredTag: 'Sponsorisé',
    slotsLabel: 'places',
    callBtn: 'Appeler',
    websiteBtn: 'Site web',
    mapBtn: 'Carte',
    hideBtn: 'Masquer',
    showBtn: 'Afficher bannière VIP',
    requestVipBtn: 'Demander une place VIP',
  },
  es: {
    ...EN_BANNER,
    vipBadge: 'Anuncio VIP destacado',
    sponsoredTag: 'Patrocinado',
    slotsLabel: 'plazas',
    callBtn: 'Llamar',
    websiteBtn: 'Web',
    mapBtn: 'Mapa',
    hideBtn: 'Ocultar',
    showBtn: 'Mostrar banner VIP',
    requestVipBtn: 'Solicitar plaza VIP',
  },
  it: {
    ...EN_BANNER,
    vipBadge: 'Annuncio VIP in evidenza',
    sponsoredTag: 'Sponsorizzato',
    slotsLabel: 'posti',
    callBtn: 'Chiama',
    websiteBtn: 'Sito web',
    mapBtn: 'Mappa',
    hideBtn: 'Nascondi',
    showBtn: 'Mostra banner VIP',
    requestVipBtn: 'Richiedi spazio VIP',
  },
  other: EN_BANNER,
};

export function isShopVipCurrentlyActive(shop: TackleShop, nowMs: number = Date.now()): boolean {
  if (!shop.vipBannerActive) return false;
  if (shop.adApprovalStatus !== 'approved' && !shop.isBuiltin) return false;
  if (shop.vipBannerExpiresAtIso) {
    const expMs = Date.parse(shop.vipBannerExpiresAtIso);
    if (!Number.isNaN(expMs) && expMs <= nowMs) return false;
  }
  return true;
}

interface ShopOffersBannerProps {
  shops: TackleShop[];
  activeCountryCode?: string;
  nearestShopResult: { shop: TackleShop; distanceKm: number } | null;
  nearestShopsResult?: Array<{ shop: TackleShop; distanceKm: number }> | null;
  muteShopOffers: boolean;
  onToggleMuteOffers: () => void;
  onFindNearest: () => void;
  onShowShopOnMap: (shop: TackleShop) => void;
  onDismissNearest?: () => void;
  onTrackVipClick?: (shopId: string) => void;
  onRequestVipSlot?: () => void;
  isAdmin?: boolean;
  onOpenAdmin?: () => void;
}

export const ShopOffersBanner: React.FC<ShopOffersBannerProps> = ({
  shops,
  activeCountryCode = 'RS',
  nearestShopResult,
  nearestShopsResult,
  muteShopOffers,
  onToggleMuteOffers,
  onShowShopOnMap,
  onDismissNearest,
  onTrackVipClick,
  onRequestVipSlot,
  isAdmin = false,
  onOpenAdmin,
}) => {
  const { c, lang } = useI18n();
  const ui = BANNER_COPY[lang] || BANNER_COPY.en;
  const nearestList = useMemo(() => {
    if (nearestShopsResult && nearestShopsResult.length > 0) return nearestShopsResult;
    if (nearestShopResult) return [nearestShopResult];
    return [];
  }, [nearestShopsResult, nearestShopResult]);

  const targetCountry = (activeCountryCode || 'RS').trim().toUpperCase();
  const countryLabel = getLocalizedCountryName(targetCountry, lang) || targetCountry;

  const vipShops = useMemo(() => {
    const nowMs = Date.now();
    return shops
      .filter((s) => {
        if (!isShopVipCurrentlyActive(s, nowMs)) return false;
        const shopCountry = (s.countryCode || 'RS').trim().toUpperCase();
        return shopCountry === targetCountry;
      })
      .slice(0, MAX_VIP_SHOPS_PER_COUNTRY);
  }, [shops, targetCountry]);

  // Fair random starting slide whenever country or active VIP list changes
  const [slideIdx, setSlideIdx] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (vipShops.length <= 1) {
      setSlideIdx(0);
      return;
    }
    setSlideIdx(Math.floor(Math.random() * vipShops.length));
  }, [targetCountry, vipShops.length]);

  useEffect(() => {
    if (muteShopOffers || vipShops.length <= 1 || isPaused) return;
    const timer = window.setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % vipShops.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [muteShopOffers, vipShops.length, isPaused]);

  const currentVip = vipShops.length > 0 ? vipShops[slideIdx % vipShops.length] : null;
  const safeWebsite = currentVip ? normalizeWebsiteUrl(currentVip.websiteUrl) : undefined;

  return (
    <div className="space-y-3">
      {/* Nearest Shops Auto-Finder List (shown when GPS Nearest triggered) */}
      {nearestList.length > 0 && (
        <section className="rounded-2xl border border-[#134E3A]/35 bg-[#EEF2EC] p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#134E3A] text-white">
                <Navigation className="h-4 w-4" aria-hidden="true" />
              </div>
              <div>
                <h3 className="font-display text-sm font-bold text-[#141E19]">
                  {lang === 'sr'
                    ? `Najbliže prodavnice (${nearestList.length})`
                    : `Nearest tackle shops (${nearestList.length})`}
                </h3>
                <p className="text-[11px] text-[#47554E]">
                  {lang === 'sr'
                    ? 'Klikni na prodavnicu ili pokreni navigaciju direktno do adrese'
                    : 'Tap a shop to start turn-by-turn navigation or view it on the map'}
                </p>
              </div>
            </div>

            {onDismissNearest && (
              <button
                type="button"
                onClick={onDismissNearest}
                aria-label={lang === 'sr' ? 'Zatvori' : 'Close'}
                className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-xl border border-[#DDE3DA] bg-white text-[#5C6B63] hover:text-[#141E19]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="space-y-2">
            {nearestList.map((item, idx) => {
              const distLabel =
                item.distanceKm < 1
                  ? `${Math.round(item.distanceKm * 1000)} m`
                  : `${item.distanceKm.toFixed(1)} ${c.shops.distanceKm}`;
              const navUrl = buildShopNavigationUrl(item.shop);

              return (
                <div
                  key={item.shop.id}
                  className="flex flex-col gap-2 rounded-xl border border-[#DDE3DA] bg-white p-3 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-md bg-[#134E3A] px-1.5 text-[10px] font-bold text-white tabular-nums">
                        #{idx + 1}
                      </span>
                      <span className="rounded-md bg-[#ECFDF5] px-1.5 py-0.5 font-mono text-[11px] font-bold text-[#065F46] tabular-nums">
                        {distLabel}
                      </span>
                      <p className="font-display text-sm font-bold text-[#141E19] truncate">
                        {item.shop.name}
                      </p>
                    </div>
                    <p className="text-xs text-[#47554E] truncate">
                      {[item.shop.city, item.shop.address, item.shop.river]
                        .filter(Boolean)
                        .join(' · ')}
                    </p>
                    {item.shop.dailyOffer && (
                      <p className="text-[11px] font-medium text-[#B45309] line-clamp-1">
                        {item.shop.dailyOffer}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                    <a
                      href={navUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#134E3A] px-3 text-xs font-bold text-white hover:bg-[#0F3F2F] whitespace-nowrap"
                    >
                      <Navigation className="h-3.5 w-3.5" aria-hidden="true" />
                      {lang === 'sr' ? 'Navigacija' : 'Navigate'}
                    </a>
                    <button
                      type="button"
                      onClick={() => onShowShopOnMap(item.shop)}
                      className="inline-flex min-h-[38px] items-center gap-1 rounded-xl border border-[#DDE3DA] bg-[#F7F8F5] px-2.5 text-xs font-semibold text-[#141E19] hover:bg-[#EEF2EC] whitespace-nowrap"
                    >
                      <MapPin className="h-3.5 w-3.5 text-[#134E3A]" aria-hidden="true" />
                      {ui.mapBtn}
                    </button>
                    {item.shop.phone && (
                      <a
                        href={`tel:${item.shop.phone.replace(/\s+/g, '')}`}
                        className="inline-flex min-h-[38px] items-center gap-1 rounded-xl border border-[#DDE3DA] bg-white px-2.5 text-xs font-semibold text-[#134E3A] hover:bg-[#F7F8F5] whitespace-nowrap"
                      >
                        <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                        {ui.callBtn}
                      </a>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Compact Rotating VIP Top Banner (Max 5 Companies Per Country) */}
      {muteShopOffers ? (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#DDE3DA] bg-white px-4 py-2 text-xs text-[#5C6B63]">
          <div className="flex items-center gap-2">
            <BellOff className="h-3.5 w-3.5 text-[#5C6B63] shrink-0" aria-hidden="true" />
            <span>
              {ui.mutedLabel} ({countryLabel})
            </span>
          </div>
          <button
            type="button"
            onClick={onToggleMuteOffers}
            className="inline-flex min-h-[32px] items-center gap-1.5 rounded-lg bg-[#EEF2EC] px-3 text-xs font-semibold text-[#134E3A] hover:bg-[#E1E9DF] whitespace-nowrap"
          >
            <BellRing className="h-3.5 w-3.5" aria-hidden="true" />
            {ui.showBtn}
          </button>
        </div>
      ) : !currentVip ? (
        <section className="flex flex-col gap-3 rounded-2xl border border-[#B45309]/30 bg-gradient-to-r from-[#FFFBEB] via-white to-[#F5F3FF] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#B45309] text-white">
              <Crown className="h-4 w-4" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="rounded-md bg-[#FEF3C7] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#92400E]">
                  {ui.emptyTitlePrefix} · {countryLabel}
                </span>
                <span className="font-mono text-[11px] font-semibold text-[#5C6B63]">
                  0/{MAX_VIP_SHOPS_PER_COUNTRY} {ui.slotsLabel}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-[#47554E] truncate">{ui.emptyDesc}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {onRequestVipSlot && (
              <button
                type="button"
                onClick={onRequestVipSlot}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-[#B45309] px-3.5 text-xs font-bold text-white hover:bg-[#92400E] whitespace-nowrap"
              >
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                {ui.requestVipBtn}
              </button>
            )}
            {isAdmin && onOpenAdmin && (
              <button
                type="button"
                onClick={onOpenAdmin}
                className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-[#DDE3DA] bg-white px-3 text-xs font-semibold text-[#134E3A] hover:bg-[#F7F8F5] whitespace-nowrap"
              >
                {ui.manageAdminBtn}
              </button>
            )}
            <button
              type="button"
              onClick={onToggleMuteOffers}
              title={ui.hideBtn}
              aria-label={ui.hideBtn}
              className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-xl border border-[#DDE3DA] bg-white text-[#5C6B63] hover:bg-[#F7F8F5]"
            >
              <BellOff className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </section>
      ) : (
        <section
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          className="rounded-2xl border-2 border-[#B45309]/40 bg-gradient-to-r from-[#FFFBEB] via-white to-[#FAF5FF] p-3.5 sm:p-4 shadow-xs space-y-2.5"
        >
          {/* Top VIP Meta Row */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center gap-1 rounded-md bg-[#B45309] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
                <Crown className="h-3 w-3" aria-hidden="true" />
                {ui.vipBadge} · {ui.sponsoredTag}
              </span>
              <span className="rounded-md bg-white border border-[#DDE3DA] px-2 py-0.5 text-[10px] font-bold text-[#134E3A]">
                {countryLabel} · {vipShops.length}/{MAX_VIP_SHOPS_PER_COUNTRY} {ui.slotsLabel}
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              {vipShops.length > 1 && (
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    aria-label="Previous VIP"
                    onClick={() =>
                      setSlideIdx((prev) => (prev - 1 + vipShops.length) % vipShops.length)
                    }
                    className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-[#DDE3DA] bg-white text-[#47554E] hover:bg-[#F7F8F5]"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <span className="px-1 font-mono text-[11px] font-bold text-[#47554E] tabular-nums">
                    {(slideIdx % vipShops.length) + 1}/{vipShops.length}
                  </span>
                  <button
                    type="button"
                    aria-label="Next VIP"
                    onClick={() => setSlideIdx((prev) => (prev + 1) % vipShops.length)}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-[#DDE3DA] bg-white text-[#47554E] hover:bg-[#F7F8F5]"
                  >
                    <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              )}

              {vipShops.length < MAX_VIP_SHOPS_PER_COUNTRY && onRequestVipSlot && (
                <button
                  type="button"
                  onClick={onRequestVipSlot}
                  className="hidden sm:inline-flex h-7 items-center gap-1 rounded-lg border border-[#B45309]/35 bg-[#FEF3C7]/70 px-2.5 text-[11px] font-bold text-[#92400E] hover:bg-[#FEF3C7]"
                >
                  <Sparkles className="h-3 w-3" aria-hidden="true" />
                  {ui.requestVipBtn}
                </button>
              )}

              <button
                type="button"
                onClick={onToggleMuteOffers}
                title={ui.hideBtn}
                aria-label={ui.hideBtn}
                className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-[#DDE3DA] bg-white text-[#5C6B63] hover:bg-[#F7F8F5]"
              >
                <BellOff className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Active VIP Slide Content */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3 min-w-0">
              {currentVip.photoDataUrl ? (
                <img
                  src={currentVip.photoDataUrl}
                  alt={currentVip.name}
                  referrerPolicy="no-referrer"
                  className="h-16 w-24 shrink-0 rounded-xl border border-[#B45309]/30 object-cover bg-white"
                />
              ) : (
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-[#B45309] font-display text-base font-bold text-white">
                  {currentVip.name.slice(0, 2).toUpperCase()}
                </div>
              )}

              <div className="min-w-0 space-y-0.5">
                <h3 className="font-display text-base font-bold text-[#141E19] truncate">
                  {currentVip.name}
                </h3>
                <p className="text-xs text-[#47554E] truncate">
                  {[currentVip.city, currentVip.address].filter(Boolean).join(' · ')}
                  {currentVip.taxId ? ` · ${ui.taxPrefix}: ${currentVip.taxId}` : ''}
                </p>
                {currentVip.dailyOffer && (
                  <p className="text-xs font-medium text-[#141E19] line-clamp-2 leading-snug">
                    {currentVip.dailyOffer}
                  </p>
                )}
              </div>
            </div>

            {/* Quick Tracked VIP CTAs */}
            <div className="flex flex-wrap items-center gap-1.5 shrink-0">
              {currentVip.phone && (
                <a
                  href={`tel:${currentVip.phone.replace(/\s+/g, '')}`}
                  onClick={() => onTrackVipClick?.(currentVip.id)}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#134E3A] px-3 text-xs font-semibold text-white hover:bg-[#0F3F2F] whitespace-nowrap"
                >
                  <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                  {ui.callBtn}
                </a>
              )}
              {safeWebsite && (
                <a
                  href={safeWebsite}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => onTrackVipClick?.(currentVip.id)}
                  className="inline-flex min-h-[38px] items-center gap-1 rounded-xl bg-[#B45309] px-3 text-xs font-semibold text-white hover:bg-[#92400E] whitespace-nowrap"
                >
                  <Globe className="h-3.5 w-3.5" aria-hidden="true" />
                  {ui.websiteBtn}
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              )}
              {currentVip.showOnMap !== false && (
                <>
                  <a
                    href={buildShopNavigationUrl(currentVip)}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => onTrackVipClick?.(currentVip.id)}
                    className="inline-flex min-h-[38px] items-center gap-1 rounded-xl border border-[#134E3A]/35 bg-[#ECFDF5] px-3 text-xs font-semibold text-[#134E3A] hover:bg-[#D1FAE5] whitespace-nowrap"
                  >
                    <Navigation className="h-3.5 w-3.5" aria-hidden="true" />
                    {lang === 'sr' ? 'Navigacija' : 'Navigate'}
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      onTrackVipClick?.(currentVip.id);
                      onShowShopOnMap(currentVip);
                    }}
                    className="inline-flex min-h-[38px] items-center gap-1 rounded-xl border border-[#DDE3DA] bg-white px-3 text-xs font-semibold text-[#141E19] hover:bg-[#F7F8F5] whitespace-nowrap"
                  >
                    <MapPin className="h-3.5 w-3.5 text-[#134E3A]" aria-hidden="true" />
                    {ui.mapBtn}
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Slide Dots */}
          {vipShops.length > 1 && (
            <div className="flex items-center justify-center gap-1.5 pt-0.5">
              {vipShops.map((vip, idx) => (
                <button
                  key={vip.id}
                  type="button"
                  aria-label={`${vip.name} (${idx + 1}/${vipShops.length})`}
                  onClick={() => setSlideIdx(idx)}
                  className={`h-1.5 rounded-full transition-all ${
                    idx === slideIdx % vipShops.length
                      ? 'w-5 bg-[#B45309]'
                      : 'w-1.5 bg-[#D1D5DB] hover:bg-[#B45309]/50'
                  }`}
                />
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
};
