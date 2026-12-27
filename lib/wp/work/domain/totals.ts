import { type LocalDate, localDateInZone, type WeekOptions, weekBounds } from "./week";

export interface TimeEntryForTotals {
  readonly id: string;
  readonly projectId: string | null;
  readonly startedAt: Date | string;
  /** Null while the timer is still running; those entries are not part of a week's totals. */
  readonly minutes: number | null;
}

export interface ProjectTotal {
  readonly projectId: string | null;
  readonly minutes: number;
}

export interface DayTotal {
  readonly date: LocalDate;
  readonly minutes: number;
  readonly byProject: readonly ProjectTotal[];
}

export interface WeekTotals {
  readonly weekStart: LocalDate;
  readonly weekEnd: LocalDate;
  readonly total: number;
  readonly days: readonly DayTotal[];
  readonly byProject: readonly ProjectTotal[];
}

type ProjectMap = Map<string | null, number>;

function checkedMinutes(entry: TimeEntryForTotals): number | null {
  const { minutes } = entry;
  if (minutes === null) return null;
  if (!Number.isSafeInteger(minutes) || minutes < 0) {
    throw new RangeError(`Time entry "${entry.id}" has invalid minutes ${String(minutes)}`);
  }
  return minutes;
}

function addMinutes(map: ProjectMap, projectId: string | null, minutes: number): void {
  map.set(projectId, (map.get(projectId) ?? 0) + minutes);
}

function compareProjectTotals(first: ProjectTotal, second: ProjectTotal): number {
  if (first.minutes !== second.minutes) return second.minutes - first.minutes;
  if (first.projectId === second.projectId) return 0;
  if (first.projectId === null) return 1;
  if (second.projectId === null) return -1;
  return first.projectId < second.projectId ? -1 : 1;
}

function sortedTotals(projects: ProjectMap): readonly ProjectTotal[] {
  return [...projects.entries()]
    .map(([projectId, minutes]) => ({ projectId, minutes }))
    .sort(compareProjectTotals);
}

function sumMinutes(totals: readonly ProjectTotal[]): number {
  return totals.reduce((sum, item) => sum + item.minutes, 0);
}

function dayTotal(date: LocalDate, projects: ProjectMap): DayTotal {
  const byProject = sortedTotals(projects);
  return { date, minutes: sumMinutes(byProject), byProject };
}

/**
 * Totals per day and per project for one person's week. An entry belongs to the local date of
 * its `startedAt` in the person's time zone, so work crossing midnight and the week boundary
 * stays on the day and week where it started.
 */
export function weekTotals(
  entries: readonly TimeEntryForTotals[],
  weekStart: LocalDate,
  options: WeekOptions,
): WeekTotals {
  const bounds = weekBounds(weekStart, options);
  const dayProjects = new Map<LocalDate, ProjectMap>(
    bounds.dates.map((date) => [date, new Map<string | null, number>()]),
  );
  const weekProjects: ProjectMap = new Map<string | null, number>();
  for (const entry of entries) {
    const minutes = checkedMinutes(entry);
    if (minutes === null) continue;
    const date = localDateInZone(entry.startedAt, options.timeZone);
    const projects = dayProjects.get(date);
    if (projects === undefined) continue;
    addMinutes(projects, entry.projectId, minutes);
    addMinutes(weekProjects, entry.projectId, minutes);
  }
  const days = bounds.dates.map((date) =>
    dayTotal(date, dayProjects.get(date) ?? new Map<string | null, number>()),
  );
  const byProject = sortedTotals(weekProjects);
  return {
    weekStart: bounds.weekStart,
    weekEnd: bounds.weekEnd,
    total: sumMinutes(byProject),
    days,
    byProject,
  };
}
