const WINDOW_MS = 600_000;
const MOST_KEYS = 10_000;

export interface Tries {
  /** Counts one try. False once this key has used all its tries in the last ten minutes. */
  readonly take: (key: string, now: number) => boolean;
}

/** Slows down guessing. It lives in memory, so it holds for one running server and starts empty. */
export function createTries(most: number): Tries {
  const seen = new Map<string, readonly number[]>();
  function dropOld(now: number): void {
    for (const [key, times] of seen) {
      if (times.every((time) => now - time >= WINDOW_MS)) seen.delete(key);
    }
  }
  return {
    take: (key, now) => {
      const recent = (seen.get(key) ?? []).filter((time) => now - time < WINDOW_MS);
      if (recent.length >= most) return false;
      if (!seen.has(key) && seen.size >= MOST_KEYS) dropOld(now);
      if (!seen.has(key) && seen.size >= MOST_KEYS) return false;
      seen.set(key, [...recent, now]);
      return true;
    },
  };
}
