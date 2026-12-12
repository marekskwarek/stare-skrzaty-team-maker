import { useSyncExternalStore } from 'react';

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  prompt: () => Promise<void>;
  readonly userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

interface PwaSnapshot {
  canPrompt: boolean;
  isInstalled: boolean;
  isIos: boolean;
}

let deferredPrompt: BeforeInstallPromptEvent | null = null;
let initialized = false;
const listeners = new Set<() => void>();

function detectStandalone(): boolean {
  if (typeof window === 'undefined') return false;
  const nav = window.navigator as Navigator & { standalone?: boolean };
  return (
    window.matchMedia?.('(display-mode: standalone)').matches === true ||
    nav.standalone === true
  );
}

function detectIos(): boolean {
  if (typeof window === 'undefined') return false;
  const ua = window.navigator.userAgent;
  return (
    /iPad|iPhone|iPod/.test(ua) ||
    (window.navigator.platform === 'MacIntel' && window.navigator.maxTouchPoints > 1)
  );
}

let snapshot: PwaSnapshot = {
  canPrompt: false,
  isInstalled: detectStandalone(),
  isIos: detectIos(),
};

function notify(): void {
  snapshot = {
    canPrompt: deferredPrompt !== null,
    isInstalled: snapshot.isInstalled || detectStandalone(),
    isIos: snapshot.isIos,
  };
  listeners.forEach((cb) => cb());
}

/**
 * Inicjalizuje globalny nasłuch zdarzeń instalacji PWA (`beforeinstallprompt`, `appinstalled`)
 * oraz rejestruje lekki Service Worker, aby przeglądarki mobilne zezwalały na instalację 1 kliknięciem.
 */
export function initPwaInstall(): void {
  if (initialized || typeof window === 'undefined') return;
  initialized = true;

  window.addEventListener('beforeinstallprompt', (event: Event) => {
    event.preventDefault();
    deferredPrompt = event as BeforeInstallPromptEvent;
    notify();
  });

  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    snapshot = { ...snapshot, canPrompt: false, isInstalled: true };
    listeners.forEach((cb) => cb());
  });

  const standaloneMedia = window.matchMedia?.('(display-mode: standalone)');
  standaloneMedia?.addEventListener?.('change', () => {
    notify();
  });

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js').catch(() => {
        // Ignoruj brak wsparcia SW w trybie prywatnym lub nieobsługiwanej przeglądarce
      });
    });
  }
}

function subscribe(callback: () => void): () => void {
  listeners.add(callback);
  return () => listeners.delete(callback);
}

function getSnapshot(): PwaSnapshot {
  return snapshot;
}

/**
 * Hook udostępniający status instalacji PWA oraz funkcję wywołującą natywny prompt "Dodaj do ekranu głównego".
 */
export function usePwaInstall() {
  const state = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);

  const promptInstall = async (): Promise<'accepted' | 'dismissed' | 'unavailable'> => {
    if (!deferredPrompt) return 'unavailable';
    const promptEvent = deferredPrompt;
    deferredPrompt = null;
    notify();

    await promptEvent.prompt();
    const { outcome } = await promptEvent.userChoice;
    if (outcome === 'accepted') {
      snapshot = { ...snapshot, canPrompt: false, isInstalled: true };
      listeners.forEach((cb) => cb());
    }
    return outcome;
  };

  return {
    ...state,
    promptInstall,
  };
}
