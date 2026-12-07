import { CameraAppBrand, CameraStreamMode, PublicCameraStreamMode } from '../types/fishing';

export interface CameraAppMeta {
  id: CameraAppBrand;
  label: string;
  androidPackage?: string;
  playStoreUrl?: string;
  webPortalUrl?: string;
  hintSr: string;
  hintEn: string;
}

export const CAMERA_APP_CATALOG: Record<CameraAppBrand, CameraAppMeta> = {
  icsee: {
    id: 'icsee',
    label: 'iCSee / XMEye',
    androidPackage: 'com.xm.csee',
    playStoreUrl: 'https://play.google.com/store/apps/details?id=com.xm.csee',
    hintSr:
      '4G/Wi-Fi solarne iCSee kamere otvaraju se jednim klikom direktno u iCSee aplikaciji na telefonu (ili preko YouTube/HLS linka ako koristiš restream).',
    hintEn:
      '4G/Wi-Fi solar iCSee cameras open directly in the iCSee mobile app with one tap (or via YouTube/HLS if restreamed).',
  },
  hikconnect: {
    id: 'hikconnect',
    label: 'Hik-Connect (Hikvision)',
    androidPackage: 'com.connect.enduser',
    playStoreUrl: 'https://play.google.com/store/apps/details?id=com.connect.enduser',
    webPortalUrl: 'https://www.hik-connect.com/',
    hintSr: 'Brzo otvaranje u Hik-Connect aplikaciji na telefonu ili preko direktnog HLS/YouTube linka.',
    hintEn: 'Quick launch in Hik-Connect mobile app or direct HLS/YouTube live stream.',
  },
  ezviz: {
    id: 'ezviz',
    label: 'EZVIZ',
    androidPackage: 'com.ezviz',
    playStoreUrl: 'https://play.google.com/store/apps/details?id=com.ezviz',
    hintSr: 'Brzo otvaranje u EZVIZ aplikaciji na Android/iOS telefonu.',
    hintEn: 'Quick launch in the EZVIZ mobile app.',
  },
  dmss: {
    id: 'dmss',
    label: 'DMSS (Dahua)',
    androidPackage: 'com.mm.android.DMSS',
    playStoreUrl: 'https://play.google.com/store/apps/details?id=com.mm.android.DMSS',
    hintSr: 'Brzo otvaranje u Dahua DMSS aplikaciji ili preko HLS/YouTube streama.',
    hintEn: 'Quick launch in Dahua DMSS app or via HLS/YouTube stream.',
  },
  tuya: {
    id: 'tuya',
    label: 'Tuya / Smart Life',
    androidPackage: 'com.tuya.smartlife',
    playStoreUrl: 'https://play.google.com/store/apps/details?id=com.tuya.smartlife',
    hintSr: 'Podržava pametne Wi-Fi/4G kamere povezane preko Tuya ili Smart Life aplikacije.',
    hintEn: 'Supports Wi-Fi/4G smart cameras connected through Tuya or Smart Life.',
  },
  reolink: {
    id: 'reolink',
    label: 'Reolink',
    androidPackage: 'com.mcu.reolink',
    playStoreUrl: 'https://play.google.com/store/apps/details?id=com.mcu.reolink',
    hintSr: 'Podržava Reolink aplikaciju na telefonu i direktan HLS/YouTube/Snapshot prikaz.',
    hintEn: 'Supports Reolink mobile app and direct HLS/YouTube/Snapshot live view.',
  },
  custom_stream: {
    id: 'custom_stream',
    label: 'Direktan Live Stream (YouTube / HLS / Slika)',
    hintSr: 'Gledanje slike uživo direktno unutar EuroFishHub aplikacije bez napuštanja ekrana.',
    hintEn: 'Watch live video directly inside EuroFishHub without leaving the app.',
  },
};

export const CAMERA_APP_LIST: CameraAppMeta[] = Object.values(CAMERA_APP_CATALOG);

export function isAndroidBrowser(): boolean {
  if (typeof navigator === 'undefined') return false;
  return /Android/i.test(navigator.userAgent || '');
}

/**
 * Strictly validates camera URLs to block javascript:/data:/file: injection.
 * Public water cameras strictly require https://.
 */
export function sanitizeCameraUrl(raw?: string | null, allowHttpForPrivateLan = false): string {
  if (!raw || typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 500) return '';
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:') {
      return parsed.toString();
    }
    if (allowHttpForPrivateLan && parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return '';
  } catch {
    return '';
  }
}

/**
 * Safely extracts a YouTube video ID from standard watch, live, short, or embed URLs
 * and builds a privacy-enhanced youtube-nocookie.com embed URL.
 */
export function extractYouTubeEmbedUrl(raw?: string | null): string | null {
  const safe = sanitizeCameraUrl(raw, false);
  if (!safe) return null;
  try {
    const u = new URL(safe);
    const host = u.hostname.replace(/^www\./i, '').toLowerCase();
    let videoId = '';

    if (host === 'youtu.be') {
      videoId = u.pathname.replace(/^\//, '').split('/')[0] || '';
    } else if (
      host === 'youtube.com' ||
      host === 'm.youtube.com' ||
      host === 'youtube-nocookie.com'
    ) {
      if (u.pathname === '/watch') {
        videoId = u.searchParams.get('v') || '';
      } else if (u.pathname.startsWith('/live/')) {
        videoId = u.pathname.slice('/live/'.length).split('/')[0] || '';
      } else if (u.pathname.startsWith('/embed/')) {
        videoId = u.pathname.slice('/embed/'.length).split('/')[0] || '';
      } else if (u.pathname.startsWith('/shorts/')) {
        videoId = u.pathname.slice('/shorts/'.length).split('/')[0] || '';
      }
    }

    if (!/^[a-zA-Z0-9_-]{11}$/.test(videoId)) return null;
    return `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0&modestbranding=1`;
  } catch {
    return null;
  }
}

export function buildSnapshotUrl(raw: string, cacheBustTs: number, allowHttp = false): string {
  const safe = sanitizeCameraUrl(raw, allowHttp);
  if (!safe) return '';
  try {
    const u = new URL(safe);
    u.searchParams.set('_efh_ts', String(cacheBustTs));
    return u.toString();
  } catch {
    return safe;
  }
}

export function detectPublicStreamMode(rawUrl: string): PublicCameraStreamMode {
  const trimmed = rawUrl.trim().toLowerCase();
  if (extractYouTubeEmbedUrl(rawUrl)) return 'youtube_live';
  if (trimmed.includes('.m3u8')) return 'hls_stream';
  if (/\.(jpg|jpeg|png|webp)(\?|$)/i.test(trimmed) || trimmed.includes('snapshot')) {
    return 'snapshot_image';
  }
  return 'web_embed';
}

export function buildCameraAppLaunchHref(brand: CameraAppBrand): {
  href: string;
  isAndroidIntent: boolean;
  storeFallbackUrl: string;
} {
  const meta = CAMERA_APP_CATALOG[brand] || CAMERA_APP_CATALOG.icsee;
  const storeFallbackUrl =
    meta.playStoreUrl || meta.webPortalUrl || 'https://play.google.com/store/search?q=iCSee';

  if (meta.androidPackage && isAndroidBrowser()) {
    const encodedFallback = encodeURIComponent(storeFallbackUrl);
    return {
      href: `intent://#Intent;package=${meta.androidPackage};S.browser_fallback_url=${encodedFallback};end`,
      isAndroidIntent: true,
      storeFallbackUrl,
    };
  }

  return {
    href: meta.webPortalUrl || storeFallbackUrl,
    isAndroidIntent: false,
    storeFallbackUrl,
  };
}

export function getStreamModeLabel(mode: CameraStreamMode, isSr: boolean): string {
  switch (mode) {
    case 'app_launch':
      return isSr ? 'Aplikacija (iCSee / mobilna)' : 'Mobile Camera App';
    case 'youtube_live':
      return 'YouTube Live';
    case 'hls_stream':
      return 'HLS Uživo (.m3u8)';
    case 'snapshot_image':
      return isSr ? 'Slika uživo (auto-osvežavanje)' : 'Live Snapshot (auto-refresh)';
    case 'web_embed':
      return isSr ? 'Web kamera / portal' : 'Web Camera / Portal';
    default:
      return mode;
  }
}
