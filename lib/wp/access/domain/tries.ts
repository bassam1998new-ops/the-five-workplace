const WINDOW_MS = 600_000;
const MOST_KEYS = 10_000;

interface Tries {
  /** Counts one try and answers 0. Once the tries of ten minutes are used up, the milliseconds to wait. */
  readonly take: (key: string, now: number) => number;
}

/** Counts in memory, so it holds for one running server and starts empty. When full it forgets the key used longest ago. */
export function createTries(most: number): Tries {
  const seen = new Map<string, readonly number[]>();
  return {
    take: (key, now) => {
      const recent = (seen.get(key) ?? []).filter((time) => now - time < WINDOW_MS);
      const [first = now] = recent;
      if (recent.length >= most) return first + WINDOW_MS - now;
      seen.delete(key);
      seen.set(key, [...recent, now]);
      const [oldest] = seen.keys();
      if (seen.size > MOST_KEYS && oldest !== undefined) seen.delete(oldest);
      return 0;
    },
  };
}

/** Somebody has to wait before the next try. */
export class TooManyTries {
  readonly waitMs: number;

  constructor(waitMs: number) {
    this.waitMs = waitMs;
  }
}

export interface Limit {
  /** Counts one try, or says how long to wait. */
  readonly take: (email: string, from: string, now: number) => TooManyTries | undefined;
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
    take: (email, from, now) => {
      const wait = places.take(from, now) || pairs.take(`${from} ${email}`, now) || emails.take(email, now);
      return wait === 0 ? undefined : new TooManyTries(wait);
    },
  };
}
