const WINDOW_MS = 600_000;
const MOST_KEYS = 10_000;

interface Tries {
  /** Counts one try. False once this key has used all its tries in the last ten minutes. */
  readonly take: (key: string, now: number) => boolean;
}

/** Counts in memory, so it holds for one running server and starts empty. When full it forgets the key used longest ago. */
export function createTries(most: number): Tries {
  const seen = new Map<string, readonly number[]>();
  return {
    take: (key, now) => {
      const recent = (seen.get(key) ?? []).filter((time) => now - time < WINDOW_MS);
      if (recent.length >= most) return false;
      seen.delete(key);
      seen.set(key, [...recent, now]);
      const [oldest] = seen.keys();
      if (seen.size > MOST_KEYS && oldest !== undefined) seen.delete(oldest);
      return true;
    },
  };
}

export interface Limit {
  readonly take: (email: string, from: string, now: number) => boolean;
}

interface Most {
  /** From one place, over all emails. */
  readonly place: number;
  /** For one email from one place. */
  readonly pair: number;
  /** For one email from everywhere. Looser, so one stranger cannot use it up and lock the person out. */
  readonly email: number;
}

/** Slows down guessing. A place that used up its own tries takes none from the person it aims at. */
export function createLimit(most: Most): Limit {
  const places = createTries(most.place);
  const pairs = createTries(most.pair);
  const emails = createTries(most.email);
  return {
    take: (email, from, now) =>
      places.take(from, now) && pairs.take(`${from} ${email}`, now) && emails.take(email, now),
  };
}
