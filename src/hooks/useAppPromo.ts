import { useSyncExternalStore } from 'react';
import {
  APP_STORE_URL,
  appStoreLinkOpensNewTab,
  browserStorage,
  currentAppPromoPlatform,
  isPromoDismissed,
  recordPromoDismissal,
  showsPromoBanner,
  showsPromoNavLink,
} from '../utils/appPromo';

// Platform and dismissal are read once per page load; dismissing updates every component using the hook.
const platform = currentAppPromoPlatform();
let dismissed: boolean | null = null;
const listeners = new Set<() => void>();

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

function getSnapshot(): boolean {
  if (dismissed === null) dismissed = isPromoDismissed(browserStorage(), Date.now());
  return dismissed;
}

function dismissBanner() {
  recordPromoDismissal(browserStorage(), Date.now());
  dismissed = true;
  listeners.forEach((cb) => cb());
}

// Spread onto every App Store link (Chakra Link): the listing, opened the right way for this device.
const appStoreLink = { href: APP_STORE_URL, isExternal: appStoreLinkOpensNewTab(platform) };

export function useAppPromo() {
  const isDismissed = useSyncExternalStore(subscribe, getSnapshot);
  return {
    showBanner: showsPromoBanner(platform) && !isDismissed,
    showNavLink: showsPromoNavLink(platform),
    dismissBanner,
    appStoreLink,
  };
}
