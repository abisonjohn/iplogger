import type { HitRecord } from "./types";

type Listener = (hit: HitRecord) => void;

const listeners = new Map<string, Set<Listener>>();

export function subscribeHits(code: string, listener: Listener): () => void {
  const set = listeners.get(code) ?? new Set<Listener>();
  set.add(listener);
  listeners.set(code, set);

  return () => {
    set.delete(listener);
    if (set.size === 0) listeners.delete(code);
  };
}

export function publishHit(code: string, hit: HitRecord): void {
  listeners.get(code)?.forEach((listener) => {
    try {
      listener(hit);
    } catch {
      // ignore listener errors
    }
  });
}
