import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import type { DecidCloud } from "./cloud";

/** Re-render when the in-page decID changes. */
export function useCloud(cloud: DecidCloud | undefined): number {
  return useSyncExternalStore(
    useCallback((fn: () => void) => cloud?.subscribe(fn) ?? (() => undefined), [cloud]),
    () => cloud?.version ?? -1,
  );
}

/** A counter that ticks every `ms` (for countdowns and expiry). */
export function useTick(ms = 1000): number {
  const [t, setT] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setT((x) => x + 1), ms);
    return () => clearInterval(id);
  }, [ms]);
  return t;
}

/** Copies text, reporting whether it worked (clipboard access can be blocked in previews). */
export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}
