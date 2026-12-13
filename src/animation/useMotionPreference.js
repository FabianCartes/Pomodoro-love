import { useSyncExternalStore } from 'react';

let query;
function getQuery() {
  if (typeof window === 'undefined' || !window.matchMedia) return null;
  query ??= window.matchMedia('(prefers-reduced-motion: reduce)');
  return query;
}

function subscribe(listener) {
  const media = getQuery();
  media?.addEventListener('change', listener);
  return () => media?.removeEventListener('change', listener);
}

const getSnapshot = () => getQuery()?.matches ?? false;
const getServerSnapshot = () => false;

/** Follow changes made while the page is open, including each Rive surface. */
export function useMotionPreference() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
