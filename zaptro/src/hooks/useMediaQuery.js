import { useCallback, useSyncExternalStore } from "react";

// Subscribes to a CSS media query. Reads synchronously on first render, so a
// component can render only the variant that matches instead of mounting both
// and hiding one with CSS.
export function useMediaQuery(query) {
  const subscribe = useCallback(
    (onChange) => {
      const mql = window.matchMedia(query);
      mql.addEventListener("change", onChange);
      return () => mql.removeEventListener("change", onChange);
    },
    [query]
  );

  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false
  );
}
