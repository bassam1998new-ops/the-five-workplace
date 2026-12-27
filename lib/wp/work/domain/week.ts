export type LocalDate = string;

/** ISO weekday numbering: Monday is 1 and Sunday is 7, matching `extract(isodow)` in Postgres. */
export type IsoWeekday = 1 | 2 | 3 | 4 | 5 | 6 | 7;

export const MONDAY: IsoWeekday = 1;
export const SATURDAY: IsoWeekday = 6;
export const SUNDAY: IsoWeekday = 7;

export type Instant = Date | string;

export interface WeekOptions {
  readonly timeZone: string;
  readonly weekStartDow: IsoWeekday;
}

export interface WeekBounds {
  /** Local date of the first day of the week. */
  readonly weekStart: LocalDate;
  /** Local date of the last day of the week (inclusive), six days after `weekStart`. */
  readonly weekEnd: LocalDate;
  /** First instant of `weekStart` in the person's time zone. */
  readonly startsAt: Date;
  /** First instant of the day after `weekEnd` in the person's time zone (exclusive). */
  readonly endsAt: Date;
  readonly dates: readonly LocalDate[];
}

const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/u;
const ZONED_SUFFIX_PATTERN = /(?:Z|[+-]\d{2}:?\d{2})$/iu;
const WEEK_LENGTH = 7;
const MS_PER_SECOND = 1_000;
const MS_PER_HOUR = 3_600_000;
const MS_PER_DAY = 86_400_000;
const PROBE_OFFSET_MS = 16 * MS_PER_HOUR;
const SEARCH_SPAN_MS = 36 * MS_PER_HOUR;
const ISO_WEEKDAYS = [7, 1, 2, 3, 4, 5, 6] as const;

const PART_FORMATTERS = new Map<string, Intl.DateTimeFormat>();

interface ZonedParts {
  readonly year: number;
  readonly month: number;
  readonly day: number;
  readonly hour: number;
  readonly minute: number;
  readonly second: number;
}

function assertWeekStartDow(value: number): asserts value is IsoWeekday {
  if (!Number.isInteger(value) || value < 1 || value > 7) {
    throw new RangeError(`Week start day must be an ISO weekday from 1 to 7, got ${String(value)}`);
  }
}

function dateParts(date: LocalDate): { readonly year: number; readonly month: number; readonly day: number } {
  const match = DATE_PATTERN.exec(date);
  if (match === null) throw new RangeError(`Invalid local date "${date}"`);
  const [, yearText = "", monthText = "", dayText = ""] = match;
  const year = Number(yearText);
  const month = Number(monthText);
  const day = Number(dayText);
  const check = new Date(Date.UTC(year, month - 1, day));
  if (
    !Number.isInteger(year) ||
    !Number.isInteger(month) ||
    !Number.isInteger(day) ||
    check.getUTCFullYear() !== year ||
    check.getUTCMonth() !== month - 1 ||
    check.getUTCDate() !== day
  ) {
    throw new RangeError(`Invalid local date "${date}"`);
  }
  return { year, month, day };
}

function dateAsUtcMs(date: LocalDate): number {
  const { year, month, day } = dateParts(date);
  return Date.UTC(year, month - 1, day);
}

function formatUtcDate(ms: number): LocalDate {
  const date = new Date(ms);
  const year = String(date.getUTCFullYear()).padStart(4, "0");
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatterFor(timeZone: string): Intl.DateTimeFormat {
  const cached = PART_FORMATTERS.get(timeZone);
  if (cached !== undefined) return cached;
  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  });
  PART_FORMATTERS.set(timeZone, formatter);
  return formatter;
}

function numericPart(parts: readonly Intl.DateTimeFormatPart[], type: Intl.DateTimeFormatPartTypes): number {
  const text = parts.find((part) => part.type === type)?.value;
  const value = text === undefined ? Number.NaN : Number(text);
  if (!Number.isFinite(value)) throw new RangeError(`Formatter did not return a numeric ${type}`);
  return value;
}

function zonedParts(instantMs: number, timeZone: string): ZonedParts {
  const parts = formatterFor(timeZone).formatToParts(new Date(instantMs));
  return {
    year: numericPart(parts, "year"),
    month: numericPart(parts, "month"),
    day: numericPart(parts, "day"),
    hour: numericPart(parts, "hour"),
    minute: numericPart(parts, "minute"),
    second: numericPart(parts, "second"),
  };
}

function formatZonedDate(parts: ZonedParts): LocalDate {
  const year = String(parts.year).padStart(4, "0");
  const month = String(parts.month).padStart(2, "0");
  const day = String(parts.day).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function instantMs(instant: Instant): number {
  if (instant instanceof Date) {
    const ms = instant.getTime();
    if (Number.isNaN(ms)) throw new RangeError(`Invalid instant "${instant.toString()}"`);
    return ms;
  }
  const text = instant.trim();
  const ms = new Date(text).getTime();
  if (Number.isNaN(ms)) throw new RangeError(`Invalid instant "${instant}"`);
  if (!ZONED_SUFFIX_PATTERN.test(text)) {
    throw new RangeError(
      `Instant "${instant}" must include its time zone: end with Z or an offset like +02:00`,
    );
  }
  return ms;
}

function localDateMs(instantMsValue: number, timeZone: string): number {
  const parts = zonedParts(instantMsValue, timeZone);
  return Date.UTC(parts.year, parts.month - 1, parts.day);
}

function zoneOffsetMs(instantMsValue: number, timeZone: string): number {
  const parts = zonedParts(instantMsValue, timeZone);
  const localAsUtc = Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute, parts.second);
  const wholeSecond = Math.floor(instantMsValue / MS_PER_SECOND) * MS_PER_SECOND;
  return localAsUtc - wholeSecond;
}

function isLocalMidnight(
  instantMsValue: number,
  timeZone: string,
  target: { readonly year: number; readonly month: number; readonly day: number },
): boolean {
  const parts = zonedParts(instantMsValue, timeZone);
  return (
    parts.year === target.year &&
    parts.month === target.month &&
    parts.day === target.day &&
    parts.hour === 0 &&
    parts.minute === 0 &&
    parts.second === 0
  );
}

/** Finds the first instant whose local date is `dayMs` when local midnight itself does not exist. */
function firstInstantOfDate(dayMs: number, date: LocalDate, timeZone: string): number {
  let low = dayMs - SEARCH_SPAN_MS;
  let high = dayMs + SEARCH_SPAN_MS;
  while (low + 1 < high) {
    const middle = Math.floor((low + high) / 2);
    if (localDateMs(middle, timeZone) >= dayMs) high = middle;
    else low = middle;
  }
  if (localDateMs(high, timeZone) !== dayMs) {
    throw new RangeError(`Local date "${date}" does not exist in ${timeZone}`);
  }
  return high;
}

function startOfLocalDay(date: LocalDate, timeZone: string): number {
  const target = dateParts(date);
  const dayMs = Date.UTC(target.year, target.month - 1, target.day);
  const candidates = new Set<number>();
  for (const probe of [dayMs - PROBE_OFFSET_MS, dayMs, dayMs + PROBE_OFFSET_MS]) {
    const candidate = dayMs - zoneOffsetMs(probe, timeZone);
    if (isLocalMidnight(candidate, timeZone, target)) candidates.add(candidate);
  }
  if (candidates.size > 0) return Math.min(...candidates);
  return firstInstantOfDate(dayMs, date, timeZone);
}

function isoWeekdayOf(date: LocalDate): IsoWeekday {
  const dayOfWeek = new Date(dateAsUtcMs(date)).getUTCDay();
  const weekday = ISO_WEEKDAYS[dayOfWeek];
  if (weekday === undefined) throw new RangeError(`Invalid day of week ${String(dayOfWeek)}`);
  return weekday;
}

export function addDays(date: LocalDate, amount: number): LocalDate {
  return formatUtcDate(dateAsUtcMs(date) + amount * MS_PER_DAY);
}

/** The local calendar date of an instant in the given IANA time zone. */
export function localDateInZone(instant: Instant, timeZone: string): LocalDate {
  return formatZonedDate(zonedParts(instantMs(instant), timeZone));
}

/** The start date of the week that contains `date`, for a week starting on `weekStartDow`. */
export function weekStartOf(date: LocalDate, weekStartDow: IsoWeekday): LocalDate {
  assertWeekStartDow(weekStartDow);
  const offset = (isoWeekdayOf(date) - weekStartDow + WEEK_LENGTH) % WEEK_LENGTH;
  return addDays(date, -offset);
}

export function weekStartForInstant(instant: Instant, options: WeekOptions): LocalDate {
  assertWeekStartDow(options.weekStartDow);
  return weekStartOf(localDateInZone(instant, options.timeZone), options.weekStartDow);
}

export function isWeekStart(date: LocalDate, weekStartDow: IsoWeekday): boolean {
  assertWeekStartDow(weekStartDow);
  return isoWeekdayOf(date) === weekStartDow;
}

export function weekDates(weekStart: LocalDate): readonly LocalDate[] {
  dateParts(weekStart);
  return Array.from({ length: WEEK_LENGTH }, (_, index) => addDays(weekStart, index));
}

/**
 * The seven local dates of the week and the instants where it starts and ends in the person's
 * time zone. Days can be 23 or 25 hours long when the clock changes, and local midnight can be
 * skipped; the bounds still cover exactly the seven local dates and nothing else.
 */
export function weekBounds(weekStart: LocalDate, options: WeekOptions): WeekBounds {
  const { timeZone, weekStartDow } = options;
  assertWeekStartDow(weekStartDow);
  if (!isWeekStart(weekStart, weekStartDow)) {
    throw new RangeError(
      `Local date "${weekStart}" is not the start of a week beginning on ${String(weekStartDow)}`,
    );
  }
  const weekEnd = addDays(weekStart, WEEK_LENGTH - 1);
  const nextWeekStart = addDays(weekStart, WEEK_LENGTH);
  return {
    weekStart,
    weekEnd,
    startsAt: new Date(startOfLocalDay(weekStart, timeZone)),
    endsAt: new Date(startOfLocalDay(nextWeekStart, timeZone)),
    dates: weekDates(weekStart),
  };
}
