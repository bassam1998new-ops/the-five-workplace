import { describe, expect, it } from "vitest";
import {
  type DayTotal,
  type ProjectTotal,
  type TimeEntryForTotals,
  type WeekTotals,
  weekTotals,
} from "./totals";
import { MONDAY, SATURDAY, SUNDAY } from "./week";

const CAIRO_MONDAY = { timeZone: "Africa/Cairo", weekStartDow: MONDAY } as const;
const NEW_YORK_MONDAY = { timeZone: "America/New_York", weekStartDow: MONDAY } as const;

function entry(
  id: string,
  projectId: string | null,
  startedAt: string,
  minutes: number | null,
): TimeEntryForTotals {
  return { id, projectId, startedAt, minutes };
}

const WEEK_ENTRIES = [
  entry("e1", "p1", "2026-12-21T09:00:00+02:00", 90),
  entry("e2", "p2", "2026-12-21T23:30:00+02:00", 120),
  entry("e3", "p1", "2026-12-22T00:15:00+02:00", 45),
  entry("e4", "p1", "2026-12-22T10:00:00+02:00", null),
  entry("e5", "p1", "2026-12-20T23:50:00+02:00", 60),
  entry("e6", null, "2026-12-23T12:00:00+02:00", 30),
  entry("e7", "p2", "2026-12-27T23:45:00+02:00", 15),
];

describe("weekTotals per day", () => {
  it("splits the week into seven local days", () => {
    const totals: WeekTotals = weekTotals(WEEK_ENTRIES, "2026-12-21", CAIRO_MONDAY);
    const days: readonly DayTotal[] = totals.days;

    expect(totals.weekStart).toBe("2026-12-21");
    expect(totals.weekEnd).toBe("2026-12-27");
    expect(days.map((day) => day.date)).toEqual([
      "2026-12-21",
      "2026-12-22",
      "2026-12-23",
      "2026-12-24",
      "2026-12-25",
      "2026-12-26",
      "2026-12-27",
    ]);
    expect(days.map((day) => day.minutes)).toEqual([210, 45, 30, 0, 0, 0, 15]);
  });

  it("puts work that crosses midnight on the local date where it started", () => {
    const totals = weekTotals(
      [entry("overnight", "p1", "2026-12-27T23:45:00+02:00", 120)],
      "2026-12-21",
      CAIRO_MONDAY,
    );

    expect(totals.days[6]?.minutes).toBe(120);
    expect(totals.days[0]?.minutes).toBe(0);
    expect(totals.total).toBe(120);
  });
});

describe("weekTotals per project", () => {
  it("groups each day and the week by project", () => {
    const totals = weekTotals(WEEK_ENTRIES, "2026-12-21", CAIRO_MONDAY);
    const projects: readonly ProjectTotal[] = totals.byProject;

    expect(totals.days[0]?.byProject).toEqual([
      { projectId: "p2", minutes: 120 },
      { projectId: "p1", minutes: 90 },
    ]);
    expect(totals.days[1]?.byProject).toEqual([{ projectId: "p1", minutes: 45 }]);
    expect(totals.days[2]?.byProject).toEqual([{ projectId: null, minutes: 30 }]);
    expect(totals.days[3]?.byProject).toEqual([]);
    expect(projects).toEqual([
      { projectId: "p1", minutes: 135 },
      { projectId: "p2", minutes: 135 },
      { projectId: null, minutes: 30 },
    ]);
    expect(totals.total).toBe(300);
  });

  it("keeps the week total equal to the sum of day totals and entry minutes", () => {
    const totals = weekTotals(WEEK_ENTRIES, "2026-12-21", CAIRO_MONDAY);
    const daySum = totals.days.reduce((sum, day) => sum + day.minutes, 0);
    const entrySum = WEEK_ENTRIES.filter((item) => item.minutes !== null)
      .filter((item) => !["e4", "e5"].includes(item.id))
      .reduce((sum, item) => sum + (item.minutes ?? 0), 0);

    expect(totals.total).toBe(daySum);
    expect(totals.total).toBe(entrySum);
  });
});

describe("weekTotals empty and invalid input", () => {
  it("returns zero totals for an empty week", () => {
    const totals = weekTotals([], "2026-12-21", CAIRO_MONDAY);

    expect(totals.total).toBe(0);
    expect(totals.byProject).toEqual([]);
    expect(totals.days).toHaveLength(7);
    expect(totals.days.every((day) => day.minutes === 0 && day.byProject.length === 0)).toBe(true);
  });

  it("accepts a zero-minute entry and refuses bad minutes or instants", () => {
    expect(
      weekTotals([entry("zero", "p1", "2026-12-21T09:00:00+02:00", 0)], "2026-12-21", CAIRO_MONDAY).total,
    ).toBe(0);
    for (const bad of [-1, 1.5, Number.NaN]) {
      expect(() =>
        weekTotals([entry("bad", "p1", "2026-12-21T09:00:00+02:00", bad)], "2026-12-21", CAIRO_MONDAY),
      ).toThrow(RangeError);
    }
    expect(() => weekTotals([entry("bad", "p1", "not a date", 30)], "2026-12-21", CAIRO_MONDAY)).toThrow(
      RangeError,
    );
    expect(() =>
      weekTotals([entry("zone-less", "p1", "2026-03-10T23:30:00", 30)], "2026-03-09", CAIRO_MONDAY),
    ).toThrow(/must include its time zone/u);
    expect(() => weekTotals([], "2026-12-22", CAIRO_MONDAY)).toThrow(RangeError);
  });
});

describe("weekTotals uses the person's time zone", () => {
  const instant = "2026-12-27T22:30:00Z";

  it("assigns the same entry to Monday in Cairo and Sunday in New York", () => {
    const entries = [entry("e1", "p1", instant, 60)];
    const cairo = weekTotals(entries, "2026-12-28", CAIRO_MONDAY);
    const newYork = weekTotals(entries, "2026-12-21", NEW_YORK_MONDAY);

    expect(cairo.days[0]?.date).toBe("2026-12-28");
    expect(cairo.days[0]?.minutes).toBe(60);
    expect(newYork.days[6]?.date).toBe("2026-12-27");
    expect(newYork.days[6]?.minutes).toBe(60);
  });

  it("leaves the entry out of the New York week that has already ended", () => {
    const totals = weekTotals([entry("e1", "p1", instant, 60)], "2026-12-28", NEW_YORK_MONDAY);

    expect(totals.total).toBe(0);
  });

  it("follows Saturday and Sunday week starts", () => {
    const entries = [
      entry("friday-night", "p1", "2026-12-25T23:50:00+02:00", 20),
      entry("saturday-morning", "p1", "2026-12-26T00:10:00+02:00", 40),
    ];
    const saturday = weekTotals(entries, "2026-12-26", { timeZone: "Africa/Cairo", weekStartDow: SATURDAY });
    const sunday = weekTotals(entries, "2026-12-27", { timeZone: "Africa/Cairo", weekStartDow: SUNDAY });

    expect(saturday.total).toBe(40);
    expect(saturday.days[0]?.minutes).toBe(40);
    expect(sunday.total).toBe(0);
  });
});

describe("weekTotals across clock changes", () => {
  it("keeps New York entries on Sunday across spring forward and excludes Monday", () => {
    const entries = [
      entry("early", "p1", "2026-03-08T06:30:00Z", 30),
      entry("late", "p1", "2026-03-09T03:59:00Z", 15),
      entry("next-week", "p1", "2026-03-09T04:00:00Z", 99),
    ];
    const totals = weekTotals(entries, "2026-03-02", NEW_YORK_MONDAY);

    expect(totals.total).toBe(45);
    expect(totals.days[6]?.date).toBe("2026-03-08");
    expect(totals.days[6]?.minutes).toBe(45);
  });

  it("keeps Cairo entries on the right day when local midnight is skipped", () => {
    const entries = [
      entry("before-skip", "p1", "2026-04-23T21:30:00Z", 10),
      entry("after-skip", "p1", "2026-04-23T22:00:00Z", 60),
      entry("last", "p1", "2026-04-30T20:59:00Z", 10),
      entry("next-week", "p1", "2026-04-30T21:00:00Z", 99),
    ];
    const totals = weekTotals(entries, "2026-04-24", { timeZone: "Africa/Cairo", weekStartDow: 5 });

    expect(totals.total).toBe(70);
    expect(totals.days[0]?.date).toBe("2026-04-24");
    expect(totals.days[0]?.minutes).toBe(60);
    expect(totals.days[6]?.date).toBe("2026-04-30");
    expect(totals.days[6]?.minutes).toBe(10);
  });

  it("keeps both sides of Cairo's repeated hour on the same day", () => {
    const entries = [
      entry("before-fallback", "p1", "2026-10-29T20:30:00Z", 10),
      entry("repeated-hour", "p1", "2026-10-29T21:30:00Z", 20),
      entry("after-fallback", "p1", "2026-10-29T22:00:00Z", 30),
    ];
    const totals = weekTotals(entries, "2026-10-26", CAIRO_MONDAY);

    expect(totals.days[3]?.date).toBe("2026-10-29");
    expect(totals.days[3]?.minutes).toBe(30);
    expect(totals.days[4]?.date).toBe("2026-10-30");
    expect(totals.days[4]?.minutes).toBe(30);
    expect(totals.total).toBe(60);
  });
});
