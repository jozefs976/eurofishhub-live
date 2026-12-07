import { useEffect, useState } from 'react';

export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

declare global {
  interface Window {
    __deferredPwaPrompt?: BeforeInstallPromptEvent | null;
    Capacitor?: {
      isNativePlatform?: () => boolean;
    };
  }
}

const INSTALLED_STORAGE_KEY = 'efh_pwa_installed_v1';

let sharedPrompt: BeforeInstallPromptEvent | null = null;
let sharedInstalled = false;
let listenersBound = false;
const subscribers = new Set<() => void>();

function notifySubscribers() {
  subscribers.forEach((cb) => cb());
}

function readPersistedInstalled(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(INSTALLED_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

function persistInstalledFlag(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(INSTALLED_STORAGE_KEY, '1');
  } catch {
    // ignore storage errors
  }
}

function detectStandalone(): boolean {
  if (typeof window === 'undefined') return false;
  const standaloneDisplay =
    window.matchMedia('(display-mode: standalone)').matches ||
    window.matchMedia('(display-mode: fullscreen)').matches ||
    window.matchMedia('(display-mode: minimal-ui)').matches ||
    window.matchMedia('(display-mode: window-controls-overlay)').matches;
  const iosStandalone =
    (window.navigator as unknown as { standalone?: boolean }).standalone === true;
  const androidTwa =
    typeof document !== 'undefined' && document.referrer.startsWith('android-app://');
  const capacitorNative = Boolean(window.Capacitor?.isNativePlatform?.());
  return standaloneDisplay || iosStandalone || androidTwa || capacitorNative || readPersistedInstalled();
}

function ensureGlobalListeners() {
  if (listenersBound || typeof window === 'undefined') return;
  listenersBound = true;
  sharedInstalled = detectStandalone();
  if (sharedInstalled) {
    persistInstalledFlag();
  }

  if (window.__deferredPwaPrompt) {
    sharedPrompt = window.__deferredPwaPrompt;
  }

  window.addEventListener('beforeinstallprompt', (e: Event) => {
    e.preventDefault();
    sharedPrompt = e as BeforeInstallPromptEvent;
    window.__deferredPwaPrompt = sharedPrompt;
    notifySubscribers();
  });

  window.addEventListener('appinstalled', () => {
    sharedInstalled = true;
    sharedPrompt = null;
    window.__deferredPwaPrompt = null;
    persistInstalledFlag();
    notifySubscribers();
  });

  try {
    const mq = window.matchMedia('(display-mode: standalone)');
    const onMqChange = (ev: MediaQueryListEvent) => {
      if (ev.matches) {
        sharedInstalled = true;
        sharedPrompt = null;
        persistInstalledFlag();
        notifySubscribers();
      }
    };
    if (typeof mq.addEventListener === 'function') {
      mq.addEventListener('change', onMqChange);
    }
  } catch {
    // ignore matchMedia listener issues
  }
}

export function usePWAInstall() {
  ensureGlobalListeners();

  const [, setTick] = useState(0);
  const [platform, setPlatform] = useState({
    isIOS: false,
    isAndroid: false,
    isInAppBrowser: false,
  });

  useEffect(() => {
    const sync = () => setTick((n) => n + 1);
    subscribers.add(sync);

    if (typeof window !== 'undefined') {
      if (detectStandalone() && !sharedInstalled) {
        sharedInstalled = true;
        persistInstalledFlag();
        sync();
      }
      if (window.__deferredPwaPrompt && !sharedPrompt) {
        sharedPrompt = window.__deferredPwaPrompt;
        sync();
      }
      const ua = window.navigator.userAgent || '';
      const lower = ua.toLowerCase();
      const isIOS =
        /iphone|ipad|ipod/.test(lower) ||
        (lower.includes('macintosh') && 'ontouchend' in document);
      const isAndroid = /android/.test(lower);
      const isInAppBrowser =
        /fban|fbav|instagram|viber|whatsapp|line\/|micromessenger|wv\)/.test(lower) ||
        (isAndroid && lower.includes('; wv'));
      setPlatform({ isIOS, isAndroid, isInAppBrowser });
    }

    return () => {
      subscribers.delete(sync);
    };
  }, []);

  const install = async () => {
    const promptEvent =
      sharedPrompt || (typeof window !== 'undefined' ? window.__deferredPwaPrompt : null);
    if (!promptEvent) return false;
    await promptEvent.prompt();
    const { outcome } = await promptEvent.userChoice;
    if (outcome === 'accepted') {
      sharedInstalled = true;
      sharedPrompt = null;
      if (typeof window !== 'undefined') {
        window.__deferredPwaPrompt = null;
      }
      persistInstalledFlag();
      notifySubscribers();
      return true;
    }
    return false;
  };

  const markAsInstalled = () => {
    sharedInstalled = true;
    sharedPrompt = null;
    if (typeof window !== 'undefined') {
      window.__deferredPwaPrompt = null;
    }
    persistInstalledFlag();
    notifySubscribers();
  };

  return {
    isInstallable: Boolean(sharedPrompt),
    isInstalled: sharedInstalled,
    isIOS: platform.isIOS,
    isAndroid: platform.isAndroid,
    isInAppBrowser: platform.isInAppBrowser,
    install,
    markAsInstalled,
  };
}
