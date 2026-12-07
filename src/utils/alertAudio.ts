// Per-device alert preferences, synthesized Web Audio alert chimes, vibration, and system notifications

export interface AlertSettings {
  muteWaterLevelAlerts: boolean;
  muteWeatherAlerts: boolean;
  muteClassifiedAlerts: boolean;
  muteOnWaterChatAlerts: boolean;
  soundEnabled: boolean;
  vibrateEnabled: boolean;
  /** null = active, 'indefinite' = paused until user resumes, or ISO timestamp */
  pauseUntilIso: string | null;
}

export const ALERT_SETTINGS_STORAGE_KEY = 'efh_alert_settings_v1';

export const DEFAULT_ALERT_SETTINGS: AlertSettings = {
  muteWaterLevelAlerts: false,
  muteWeatherAlerts: false,
  muteClassifiedAlerts: false,
  muteOnWaterChatAlerts: false,
  soundEnabled: true,
  vibrateEnabled: true,
  pauseUntilIso: null,
};

export function loadAlertSettings(): AlertSettings {
  if (typeof window === 'undefined') return DEFAULT_ALERT_SETTINGS;
  try {
    const raw = window.localStorage.getItem(ALERT_SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_ALERT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<AlertSettings>;
    return {
      muteWaterLevelAlerts: Boolean(parsed.muteWaterLevelAlerts),
      muteWeatherAlerts: Boolean(parsed.muteWeatherAlerts),
      muteClassifiedAlerts: Boolean(parsed.muteClassifiedAlerts),
      muteOnWaterChatAlerts: Boolean(parsed.muteOnWaterChatAlerts),
      soundEnabled: parsed.soundEnabled !== false,
      vibrateEnabled: parsed.vibrateEnabled !== false,
      pauseUntilIso:
        typeof parsed.pauseUntilIso === 'string' && parsed.pauseUntilIso.trim().length > 0
          ? parsed.pauseUntilIso
          : null,
    };
  } catch {
    return DEFAULT_ALERT_SETTINGS;
  }
}

export function saveAlertSettings(settings: AlertSettings): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(ALERT_SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota errors
  }
}

export function isAlertsPaused(settings: AlertSettings, nowMs = Date.now()): boolean {
  if (!settings.pauseUntilIso) return false;
  if (settings.pauseUntilIso === 'indefinite') return true;
  const parsed = Date.parse(settings.pauseUntilIso);
  if (Number.isNaN(parsed)) return false;
  return parsed > nowMs;
}

export function getPauseStatusLabel(settings: AlertSettings, lang: string, locale: string): string | null {
  if (!isAlertsPaused(settings)) return null;
  if (settings.pauseUntilIso === 'indefinite') {
    return lang === 'sr' ? 'Pauzirano dok ne uključiš' : 'Paused until resumed';
  }
  const timeStr = new Date(settings.pauseUntilIso!).toLocaleTimeString(locale, {
    hour: '2-digit',
    minute: '2-digit',
  });
  return lang === 'sr' ? `Pauzirano do ${timeStr}` : `Paused until ${timeStr}`;
}

export type AlertSoundKind = 'warning' | 'classified' | 'chat' | 'test';

export function playAlertSound(
  kind: AlertSoundKind,
  settings: Pick<AlertSettings, 'soundEnabled' | 'vibrateEnabled'>,
  forceTest = false
): void {
  if (typeof window === 'undefined') return;

  if (forceTest || settings.vibrateEnabled) {
    try {
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        if (kind === 'warning') {
          navigator.vibrate([220, 100, 220, 100, 320]);
        } else if (kind === 'classified') {
          navigator.vibrate([120, 80, 120]);
        } else {
          navigator.vibrate([140, 70, 140]);
        }
      }
    } catch {
      // Ignore vibration errors on unsupported devices
    }
  }

  if (!forceTest && !settings.soundEnabled) return;

  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    const now = ctx.currentTime;

    const pattern: Array<{ freq: number; offset: number; dur: number; type: OscillatorType }> =
      kind === 'warning'
        ? [
            { freq: 880, offset: 0, dur: 0.16, type: 'triangle' },
            { freq: 660, offset: 0.2, dur: 0.16, type: 'triangle' },
            { freq: 988, offset: 0.4, dur: 0.22, type: 'triangle' },
          ]
        : kind === 'classified'
          ? [
              { freq: 587.33, offset: 0, dur: 0.13, type: 'sine' },
              { freq: 880, offset: 0.16, dur: 0.18, type: 'sine' },
            ]
          : kind === 'chat'
            ? [
                { freq: 740, offset: 0, dur: 0.11, type: 'sine' },
                { freq: 987.77, offset: 0.14, dur: 0.15, type: 'sine' },
              ]
            : [
                { freq: 659.25, offset: 0, dur: 0.14, type: 'sine' },
                { freq: 880, offset: 0.17, dur: 0.2, type: 'sine' },
              ];

    for (const note of pattern) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = note.type;
      osc.frequency.setValueAtTime(note.freq, now + note.offset);
      gain.gain.setValueAtTime(0.001, now + note.offset);
      gain.gain.exponentialRampToValueAtTime(0.24, now + note.offset + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.001, now + note.offset + note.dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + note.offset);
      osc.stop(now + note.offset + note.dur + 0.02);
    }

    window.setTimeout(() => {
      ctx.close().catch(() => {});
    }, 1200);
  } catch {
    // Ignore Web Audio autoplay restriction
  }
}

export function getBrowserNotificationPermission(): NotificationPermission | 'unsupported' {
  if (typeof window === 'undefined' || typeof Notification === 'undefined') {
    return 'unsupported';
  }
  return Notification.permission;
}

export async function requestBrowserNotificationPermission(): Promise<NotificationPermission | 'unsupported'> {
  if (typeof window === 'undefined' || typeof Notification === 'undefined') {
    return 'unsupported';
  }
  try {
    return await Notification.requestPermission();
  } catch {
    return Notification.permission;
  }
}

export function sendSystemNotification(
  title: string,
  body: string,
  tag?: string,
  onClick?: () => void
): void {
  if (typeof window === 'undefined' || typeof Notification === 'undefined') return;
  if (Notification.permission !== 'granted') return;
  try {
    const notif = new Notification(title, {
      body,
      tag: tag || 'eurofishhub-alert',
      icon: '/pwa-192x192.png',
      badge: '/pwa-192x192.png',
    });
    if (onClick) {
      notif.onclick = () => {
        try {
          window.focus();
        } catch {
          // ignore
        }
        onClick();
        notif.close();
      };
    }
  } catch {
    // Fallback for mobile browsers that require ServiceWorkerRegistration.showNotification
    try {
      if ('serviceWorker' in navigator) {
        navigator.serviceWorker.ready
          .then((reg) =>
            reg.showNotification(title, {
              body,
              tag: tag || 'eurofishhub-alert',
              icon: '/pwa-192x192.png',
              badge: '/pwa-192x192.png',
            })
          )
          .catch(() => {});
      }
    } catch {
      // Ignore if SW notification unavailable
    }
  }
}
