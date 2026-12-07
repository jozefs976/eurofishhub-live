/**
 * Detects whether the app is running inside the packaged Android App Bundle (.aab)
 * via Capacitor Android WebView or Google Play Trusted Web Activity (TWA),
 * rather than as a standard web browser / installed PWA.
 */
export function isAndroidAabApp(): boolean {
  if (import.meta.env.VITE_APP_TARGET === 'aab') {
    return true;
  }

  if (typeof window === 'undefined') {
    return false;
  }

  const w = window as unknown as {
    Capacitor?: {
      isNativePlatform?: () => boolean;
      getPlatform?: () => string;
    };
  };

  if (w.Capacitor?.isNativePlatform?.() === true) {
    return true;
  }

  if (w.Capacitor?.getPlatform?.() === 'android') {
    return true;
  }

  if (
    typeof document !== 'undefined' &&
    document.referrer.startsWith('android-app://com.eurofishhub.app')
  ) {
    return true;
  }

  return false;
}
