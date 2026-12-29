/**
 * iPhone app promotion: who sees it and how long a dismissal lasts.
 * Kept free of React so the rules can be tested on their own.
 */

export const APP_STORE_URL = 'https://apps.apple.com/us/app/sweeptracker/id6825615284';

export const APP_PROMO_COPY = {
  title: 'Now available on iPhone',
  body: 'Get street cleaning reminders for your block with SweepTracker Pro.',
  link: 'View on the App Store',
} as const;

/** The App Store listing requires iOS / iPadOS 15.0 or later. */
const MIN_IOS_MAJOR = 15;

export const DISMISS_KEY = 'sweeptracker_app_promo_dismissed_at';
export const DISMISS_DAYS = 30;
const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * iphone: dismissible banner under the header, plus the header link at all times.
 * ipad: header link (the app also runs on iPad).
 * android: no promotion at all.
 * ios_too_old: an iPhone or iPad below the app's minimum iOS, so no promotion.
 * desktop: everything else (dismissible banner plus the header link, like iPhone).
 */
export type AppPromoPlatform = 'iphone' | 'ipad' | 'android' | 'ios_too_old' | 'desktop';

/** iOS major version from the user agent, or null when it can't be read. */
function iosMajor(userAgent: string, ipadDesktopMode: boolean): number | null {
  // iPhone / iPod / older iPad UAs: "CPU iPhone OS 17_5 like Mac OS X", "CPU OS 15_0 like Mac OS X"
  const os = userAgent.match(/\bOS (\d+)[_.]\d+.*like Mac OS X/);
  if (os) return Number(os[1]);
  // iPadOS asks for desktop sites with a Mac UA; Safari's "Version/17.5" tracks the iPadOS version.
  if (ipadDesktopMode) {
    const version = userAgent.match(/Version\/(\d+)/);
    if (version) return Number(version[1]);
  }
  return null;
}

export function detectAppPromoPlatform(userAgent: string, maxTouchPoints: number): AppPromoPlatform {
  if (/Android/i.test(userAgent)) return 'android';

  const isIphone = /iPhone|iPod/.test(userAgent);
  // iPadOS 13+ reports a Mac UA by default; a touch screen is how it differs from a real Mac.
  const ipadDesktopMode = /Macintosh/.test(userAgent) && maxTouchPoints > 1;
  const isIpad = /iPad/.test(userAgent) || ipadDesktopMode;
  if (!isIphone && !isIpad) return 'desktop';

  const major = iosMajor(userAgent, ipadDesktopMode);
  // Unknown version: assume it is current enough rather than hide the promotion.
  if (major !== null && major < MIN_IOS_MAJOR) return 'ios_too_old';
  return isIphone ? 'iphone' : 'ipad';
}

export function currentAppPromoPlatform(): AppPromoPlatform {
  if (typeof navigator === 'undefined') return 'desktop';
  return detectAppPromoPlatform(navigator.userAgent ?? '', navigator.maxTouchPoints ?? 0);
}

/** The dismissible banner: iPhones that can install the app, and desktop browsers. */
export function showsPromoBanner(platform: AppPromoPlatform): boolean {
  return platform === 'iphone' || platform === 'desktop';
}

/** The header link: iPhone, iPad and desktop, at all times (on iPhone and desktop it sits above the banner until that is dismissed). */
export function showsPromoNavLink(platform: AppPromoPlatform): boolean {
  return platform === 'iphone' || platform === 'ipad' || platform === 'desktop';
}

/**
 * Whether App Store links open in a new tab. On iPhone and iPad, Safari hands apps.apple.com links
 * straight to the App Store app, on the listing with its Get button, so they open in place like any
 * link Safari passes to an app. Elsewhere there is no App Store app to hand off to: the web listing
 * opens in a new tab and the map stays open.
 */
export function appStoreLinkOpensNewTab(platform: AppPromoPlatform): boolean {
  return platform !== 'iphone' && platform !== 'ipad';
}

type ReadableStorage = Pick<Storage, 'getItem'>;
type WritableStorage = Pick<Storage, 'setItem'>;

/** True while a dismissal from the last 30 days is on record. Storage errors count as "not dismissed". */
export function isPromoDismissed(storage: ReadableStorage | null, now: number): boolean {
  try {
    const raw = storage?.getItem(DISMISS_KEY);
    if (!raw) return false;
    const dismissedAt = Number(raw);
    if (!Number.isFinite(dismissedAt)) return false;
    const age = now - dismissedAt;
    // Allow a day of clock skew; anything further in the future is treated as bad data.
    return age > -DAY_MS && age < DISMISS_DAYS * DAY_MS;
  } catch {
    return false;
  }
}

/** Record a dismissal. Returns false when storage is unavailable (the banner then hides for this visit only). */
export function recordPromoDismissal(storage: WritableStorage | null, now: number): boolean {
  try {
    if (!storage) return false;
    storage.setItem(DISMISS_KEY, String(now));
    return true;
  } catch {
    return false;
  }
}

/** localStorage, or null where reading it throws (some privacy modes). */
export function browserStorage(): Storage | null {
  try {
    return typeof window !== 'undefined' ? window.localStorage : null;
  } catch {
    return null;
  }
}
