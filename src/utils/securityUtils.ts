import { SecurityBanLock, SecurityBanTargetType } from '../types/fishing';

const DEVICE_ID_STORAGE_KEY = 'efh_device_id_v1';

// Diary & identity keys that MUST NEVER be wiped by "Očisti keš (čuva dnevnik)"
const PRESERVED_LOCAL_KEYS = new Set([
  DEVICE_ID_STORAGE_KEY,
  'bistro_local_catches_v1',
  'bistro_local_sessions_v1',
  'bistro_local_gear_v1',
  'bistro_local_expenses_v1',
  'bistro_local_spots_v1',
  'bistro_local_feedings_v1',
  'bistro_local_checklist_v1',
  'bistro_local_licenses_v1',
  'bistro_local_license_v1',
  'bistro_local_media_v1',
  'evrofishhub_angler_prefs_v1',
  'bistro_custom_stations_v1',
  'bistro_lang_v1',
]);

/**
 * Generates or retrieves a stable pseudonymous browser Device ID for Guest anti-abuse checks.
 */
export function getOrCreateDeviceId(): string {
  try {
    const existing = localStorage.getItem(DEVICE_ID_STORAGE_KEY);
    if (existing && /^[a-zA-Z0-9_-]{12,80}$/.test(existing)) {
      return existing;
    }
    const raw =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID().replace(/-/g, '')
        : `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 14)}`;
    const next = `dev_${raw.slice(0, 32)}`;
    localStorage.setItem(DEVICE_ID_STORAGE_KEY, next);
    return next;
  } catch {
    return 'dev_ephemeral';
  }
}

export function normalizeBanTarget(targetType: SecurityBanTargetType, rawValue: string): string {
  const trimmed = rawValue.trim();
  if (targetType === 'email') return trimmed.toLowerCase();
  if (targetType === 'phone') return trimmed.replace(/[^0-9+]/g, '');
  return trimmed;
}

/**
 * Computes SHA-256 hex digest using Web Crypto API (zero-PII hash for ban lock lookup).
 */
export async function sha256Hex(input: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(input);
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const digest = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Deterministic fallback hash only if SubtleCrypto is unavailable in insecure context
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  return `${(h1 >>> 0).toString(16).padStart(8, '0')}${(h2 >>> 0).toString(16).padStart(8, '0')}`;
}

export async function buildBanLockDocId(
  targetType: SecurityBanTargetType,
  rawValue: string
): Promise<string> {
  const normalized = normalizeBanTarget(targetType, rawValue);
  const hash = await sha256Hex(`efh-ban-v1:${targetType}:${normalized}`);
  return `${targetType}_${hash.slice(0, 48)}`;
}

export function isBanCurrentlyActive(
  ban: Pick<SecurityBanLock, 'active' | 'durationMode' | 'expiresAtIso'> | null | undefined
): boolean {
  if (!ban || !ban.active) return false;
  if (ban.durationMode === 'permanent') return true;
  if (!ban.expiresAtIso) return true;
  const expMs = new Date(ban.expiresAtIso).getTime();
  if (Number.isNaN(expMs)) return true;
  return Date.now() < expMs;
}

/**
 * Validates external URLs to block javascript:, data:, vbscript:, and malformed links.
 */
export function sanitizeExternalUrl(raw: string | undefined | null): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const withScheme = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(withScheme);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return null;
    return parsed.toString();
  } catch {
    return null;
  }
}

/**
 * Autopilot safe cache cleaner: purges Service Worker & transient hydro/weather caches
 * while preserving the user's personal fishing diary, spots, expenses, and gear.
 */
export async function clearAppCachePreservingDiary(): Promise<{
  clearedCaches: number;
  clearedKeys: number;
}> {
  let clearedCaches = 0;
  let clearedKeys = 0;

  if (typeof window !== 'undefined' && 'caches' in window) {
    try {
      const names = await caches.keys();
      await Promise.all(names.map((name) => caches.delete(name)));
      clearedCaches = names.length;
    } catch {
      // Ignore cache API restrictions
    }
  }

  try {
    const keysToRemove: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && !PRESERVED_LOCAL_KEYS.has(k)) {
        keysToRemove.push(k);
      }
    }
    for (const k of keysToRemove) {
      localStorage.removeItem(k);
      clearedKeys += 1;
    }
  } catch {
    // Ignore storage errors
  }

  try {
    sessionStorage.clear();
  } catch {
    // Ignore storage errors
  }

  return { clearedCaches, clearedKeys };
}

/**
 * Autopilot helper: checks whether a classified ad is past its 30-day active window
 * plus an additional 30-day grace/archive period (60 days total inactivity).
 */
export function isClassifiedAutoHidden(createdAtIso?: string, renewedAtIso?: string): boolean {
  const ref = renewedAtIso || createdAtIso;
  if (!ref) return false;
  const ms = new Date(ref).getTime();
  if (Number.isNaN(ms)) return false;
  const ageDays = (Date.now() - ms) / 86_400_000;
  return ageDays > 60;
}
