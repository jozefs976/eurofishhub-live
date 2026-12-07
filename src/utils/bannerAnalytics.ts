import { doc, increment, serverTimestamp, updateDoc } from 'firebase/firestore';
import { auth, db } from '../firebase';

export type BannerCollectionName = 'eu_billing_requests' | 'sponsor_banners';

/**
 * Validates that a sponsor/patron URL uses strictly http(s):// before opening in a new tab.
 */
export function getSafeBannerExternalUrl(raw?: string): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (/^https?:\/\/[^\s]+$/i.test(trimmed)) return trimmed;
  return null;
}

/**
 * Checks whether a banner / EU paid request has expired based on expiresAtMs or expiresAtIso.
 */
export function isBannerExpired(
  expiresAtIso?: string,
  expiresAtMs?: number,
  nowMs: number = Date.now()
): boolean {
  if (typeof expiresAtMs === 'number' && Number.isFinite(expiresAtMs) && expiresAtMs <= nowMs) {
    return true;
  }
  if (expiresAtIso) {
    const parsed = Date.parse(expiresAtIso);
    if (Number.isFinite(parsed) && parsed <= nowMs) return true;
  }
  return false;
}

/**
 * Returns true if an EU billing request status represents a live paid/published ad.
 */
export function isEuRequestPublished(status?: string): boolean {
  return status === 'published' || status === 'active';
}

/**
 * Strictly matches country isolation:
 * - Serbia ('RS'): matches 'RS' (and optional 'GLOBAL' for global banners, never pan-'EU').
 * - Any EU country ('DE', 'HU', 'AT', 'SK', etc.): exact country first; optional 'EU'/'GLOBAL' fallback.
 */
export function isCountryBannerMatch(
  bannerCountryRaw: string | undefined,
  activeCountryRaw: string | undefined,
  allowPanFallback: boolean
): 'exact' | 'fallback' | 'none' {
  const active = (activeCountryRaw || 'RS').trim().toUpperCase();
  const tag = (bannerCountryRaw || '').trim().toUpperCase();

  if (active === 'ALL') return 'exact';
  if (tag && tag === active) return 'exact';
  if (!allowPanFallback) return 'none';

  // Serbia stays strictly isolated from pan-EU banners, while GLOBAL / ALL banners serve as fallback
  if (active === 'RS') {
    return tag === 'GLOBAL' || tag === 'ALL' ? 'fallback' : 'none';
  }
  if (!tag || tag === 'EU' || tag === 'GLOBAL' || tag === 'ALL') return 'fallback';
  return 'none';
}

/**
 * Atomically increments impressionsCount (+1) in Firestore once per browser session.
 */
export function trackBannerImpression(
  collectionName: BannerCollectionName,
  docId: string
): void {
  if (!docId || !auth.currentUser) return;
  const sessionKey = `efh_bnr_imp_${collectionName}_${docId}`;
  try {
    if (sessionStorage.getItem(sessionKey) === '1') return;
    sessionStorage.setItem(sessionKey, '1');
  } catch {
    // Ignore private-mode storage restrictions
  }

  void updateDoc(doc(db, collectionName, docId), {
    impressionsCount: increment(1),
    updatedAt: serverTimestamp(),
  }).catch(() => {
    // Non-critical analytics write; never disrupt user navigation
  });
}

/**
 * Atomically increments clicksCount (+1) in Firestore once per browser session.
 */
export function trackBannerClick(
  collectionName: BannerCollectionName,
  docId: string
): void {
  if (!docId || !auth.currentUser) return;
  const sessionKey = `efh_bnr_clk_${collectionName}_${docId}`;
  try {
    if (sessionStorage.getItem(sessionKey) === '1') return;
    sessionStorage.setItem(sessionKey, '1');
  } catch {
    // Ignore private-mode storage restrictions
  }

  void updateDoc(doc(db, collectionName, docId), {
    clicksCount: increment(1),
    updatedAt: serverTimestamp(),
  }).catch(() => {
    // Non-critical analytics write; never disrupt user navigation
  });
}
