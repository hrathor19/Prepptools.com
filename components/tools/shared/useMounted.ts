import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/**
 * false during server render and hydration, true in the browser afterwards.
 * Use it to hold back output that depends on the current time or the
 * visitor's timezone/locale, which would otherwise cause a hydration mismatch.
 */
export function useMounted() {
  return useSyncExternalStore(subscribe, () => true, () => false);
}
