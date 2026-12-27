import { describe, expect, it } from "vitest";
import {
  addDays,
  isWeekStart,
  localDateInZone,
  MONDAY,
  SATURDAY,
  SUNDAY,
  weekBounds,
  weekDates,
  weekStartForInstant,
  weekStartOf,
} from "./week";

describe("localDateInZone", () => {
  it.each([
    ["Cairo after midnight", "2026-12-21T22:30:00Z", "Africa/Cairo", "2026-12-22"],
    ["Cairo just before midnight", "2026-12-21T21:59:59Z", "Africa/Cairo", "2026-12-21"],
    ["Riyadh after midnight", "2026-12-21T21:00:00Z", "Asia/Riyadh", "2026-12-22"],
    ["Riyadh just before midnight", "2026-12-21T20:59:59Z", "Asia/Riyadh", "2026-12-21"],
    ["New York winter evening", "2026-12-22T04:30:00Z", "America/New_York", "2026-12-21"],
    ["New York winter midnight", "2026-12-22T05:00:00Z", "America/New_York", "2026-12-22"],
    ["New York spring forward before the jump", "2026-03-08T06:59:59Z", "America/New_York", "2026-03-08"],
    ["New York spring forward after the jump", "2026-03-08T07:00:00Z", "America/New_York", "2026-03-08"],
    ["New York fall back repeated hour", "2026-11-01T06:30:00Z", "America/New_York", "2026-11-01"],
    ["Cairo skipped local midnight", "2026-04-23T22:00:00Z", "Africa/Cairo", "2026-04-24"],
    ["Cairo before skipped midnight", "2026-04-23T21:59:59Z", "Africa/Cairo", "2026-04-23"],
  ] as const)("%s", (_name, instant, timeZone, expected) => {
    expect(localDateInZone(instant, timeZone)).toBe(expected);
  });

  it("accepts a Date and refuses an invalid instant or zone", () => {
    expect(localDateInZone(new Date("2026-12-21T22:30:00Z"), "Africa/Cairo")).toBe("2026-12-22");
    expect(() => localDateInZone("not a date", "Africa/Cairo")).toThrow(RangeError);
    expect(() => localDateInZone("2026-12-21T22:30:00Z", "Not/A_Zone")).toThrow(RangeError);
  });

  it("refuses an instant that does not state its time zone", () => {
    for (const zoneLess of ["2026-03-10T23:30:00", "2026-03-10 23:30:00", "2026-03-10"]) {
      expect(() => localDateInZone(zoneLess, "Africa/Cairo")).toThrow(/must include its time zone/u);
    }
    expect(() =>
      weekStartForInstant("2026-03-10T23:30:00", {
        timeZone: "Africa/Cairo",
        weekStartDow: MONDAY,
      }),
    ).toThrow(/must include its time zone/u);
  });

  it("reads the same wall-clock time by its stated zone", () => {
    expect(localDateInZone("2026-03-10T23:30:00Z", "Africa/Cairo")).toBe("2026-03-11");
    expect(localDateInZone("2026-03-10T23:30:00+02:00", "Africa/Cairo")).toBe("2026-03-10");
    expect(localDateInZone("2026-03-10T23:30:00+0200", "Africa/Cairo")).toBe("2026-03-10");
  });
});

describe("weekStartOf", () => {
  it.each([
    ["Monday itself", "2026-12-21", MONDAY, "2026-12-21"],
    ["Sunday belongs to the Monday week", "2026-12-27", MONDAY, "2026-12-21"],
    ["New Year week", "2027-01-01", MONDAY, "2026-12-28"],
    ["Saturday itself", "2026-12-26", SATURDAY, "2026-12-26"],
    ["Sunday after Saturday", "2026-12-27", SATURDAY, "2026-12-26"],
    ["Friday before Saturday", "2026-12-25", SATURDAY, "2026-12-19"],
    ["Sunday itself", "2026-12-27", SUNDAY, "2026-12-27"],
    ["Saturday before Sunday", "2026-12-26", SUNDAY, "2026-12-20"],
    ["Monday after Sunday", "2026-12-28", SUNDAY, "2026-12-27"],
  ] as const)("%s", (_name, date, weekStartDow, expected) => {
    expect(weekStartOf(date, weekStartDow)).toBe(expected);
  });

  it("knows which dates are week starts", () => {
    expect(isWeekStart("2026-12-21", MONDAY)).toBe(true);
    expect(isWeekStart("2026-12-22", MONDAY)).toBe(false);
    expect(isWeekStart("2026-12-26", SATURDAY)).toBe(true);
    expect(isWeekStart("2026-12-27", SUNDAY)).toBe(true);
    expect(isWeekStart("2026-12-27", MONDAY)).toBe(false);
  });

  it("refuses invalid dates and week start days", () => {
    expect(() => weekStartOf("2026-02-30", MONDAY)).toThrow(RangeError);
    expect(() => weekStartOf("2026-12-21", 0 as never)).toThrow(RangeError);
    expect(() => weekStartOf("2026-12-21", 8 as never)).toThrow(RangeError);
  });
});

describe("weekStartForInstant", () => {
  it("puts the same instant in different weeks for people in different zones", () => {
    const instant = "2026-12-27T22:30:00Z";

    expect(weekStartForInstant(instant, { timeZone: "Africa/Cairo", weekStartDow: MONDAY })).toBe(
      "2026-12-28",
    );
    expect(weekStartForInstant(instant, { timeZone: "America/New_York", weekStartDow: MONDAY })).toBe(
      "2026-12-21",
    );
  });

  it("handles Saturday and Sunday week starts around midnight", () => {
    expect(
      weekStartForInstant("2026-12-25T22:30:00Z", { timeZone: "Africa/Cairo", weekStartDow: SATURDAY }),
    ).toBe("2026-12-26");
    expect(
      weekStartForInstant("2026-12-25T21:30:00Z", { timeZone: "Africa/Cairo", weekStartDow: SATURDAY }),
    ).toBe("2026-12-19");
    expect(
      weekStartForInstant("2026-12-26T22:30:00Z", { timeZone: "Africa/Cairo", weekStartDow: SUNDAY }),
    ).toBe("2026-12-27");
    expect(
      weekStartForInstant("2026-12-26T21:30:00Z", { timeZone: "Africa/Cairo", weekStartDow: SUNDAY }),
    ).toBe("2026-12-20");
  });
});

const WEEK_BOUNDS_CASES = [
  {
    name: "Cairo Monday week",
    weekStart: "2026-12-21",
    weekStartDow: MONDAY,
    timeZone: "Africa/Cairo",
    startsAt: "2026-12-20T22:00:00.000Z",
    endsAt: "2026-12-27T22:00:00.000Z",
    weekEnd: "2026-12-27",
    span: 168,
  },
  {
    name: "Riyadh Sunday week",
    weekStart: "2026-12-20",
    weekStartDow: SUNDAY,
    timeZone: "Asia/Riyadh",
    startsAt: "2026-12-19T21:00:00.000Z",
    endsAt: "2026-12-26T21:00:00.000Z",
    weekEnd: "2026-12-26",
    span: 168,
  },
  {
    name: "New York Saturday week across spring forward",
    weekStart: "2026-03-07",
    weekStartDow: SATURDAY,
    timeZone: "America/New_York",
    startsAt: "2026-03-07T05:00:00.000Z",
    endsAt: "2026-03-14T04:00:00.000Z",
    weekEnd: "2026-03-13",
    span: 167,
  },
  {
    name: "New York Monday week across fall back",
    weekStart: "2026-10-26",
    weekStartDow: MONDAY,
    timeZone: "America/New_York",
    startsAt: "2026-10-26T04:00:00.000Z",
    endsAt: "2026-11-02T05:00:00.000Z",
    weekEnd: "2026-11-01",
    span: 169,
  },
  {
    name: "Cairo Monday week across spring forward",
    weekStart: "2026-04-20",
    weekStartDow: MONDAY,
    timeZone: "Africa/Cairo",
    startsAt: "2026-04-19T22:00:00.000Z",
    endsAt: "2026-04-26T21:00:00.000Z",
    weekEnd: "2026-04-26",
    span: 167,
  },
  {
    name: "Cairo Monday week across fall back",
    weekStart: "2026-10-26",
    weekStartDow: MONDAY,
    timeZone: "Africa/Cairo",
    startsAt: "2026-10-25T21:00:00.000Z",
    endsAt: "2026-11-01T22:00:00.000Z",
    weekEnd: "2026-11-01",
    span: 169,
  },
  {
    name: "Cairo Friday week starting on a skipped midnight",
    weekStart: "2026-04-24",
    weekStartDow: 5,
    timeZone: "Africa/Cairo",
    startsAt: "2026-04-23T22:00:00.000Z",
    endsAt: "2026-04-30T21:00:00.000Z",
    weekEnd: "2026-04-30",
    span: 167,
  },
] as const;

describe("weekBounds", () => {
  it.each(WEEK_BOUNDS_CASES)(
    "$name",
    ({ weekStart, weekStartDow, timeZone, startsAt, endsAt, weekEnd, span }) => {
      const bounds = weekBounds(weekStart, { timeZone, weekStartDow });

      expect(bounds.weekStart).toBe(weekStart);
      expect(bounds.weekEnd).toBe(weekEnd);
      expect(bounds.startsAt.toISOString()).toBe(startsAt);
      expect(bounds.endsAt.toISOString()).toBe(endsAt);
      expect((bounds.endsAt.getTime() - bounds.startsAt.getTime()) / 3_600_000).toBe(span);
      expect(bounds.dates).toHaveLength(7);
      expect(bounds.dates[0]).toBe(weekStart);
      expect(bounds.dates[6]).toBe(weekEnd);
    },
  );

  it("starts at the first instant of its first date and ends before the next week", () => {
    const bounds = weekBounds("2026-04-24", { timeZone: "Africa/Cairo", weekStartDow: 5 });

    expect(localDateInZone(bounds.startsAt, "Africa/Cairo")).toBe("2026-04-24");
    expect(localDateInZone(new Date(bounds.startsAt.getTime() - 1), "Africa/Cairo")).toBe("2026-04-23");
    expect(localDateInZone(new Date(bounds.endsAt.getTime() - 1), "Africa/Cairo")).toBe("2026-04-30");
    expect(localDateInZone(bounds.endsAt, "Africa/Cairo")).toBe("2026-05-01");
  });

  it("still ends a repeated midnight week on the right date", () => {
    const bounds = weekBounds("2026-03-07", {
      timeZone: "America/New_York",
      weekStartDow: SATURDAY,
    });

    expect(localDateInZone(new Date(bounds.endsAt.getTime() - 1), "America/New_York")).toBe("2026-03-13");
    expect(localDateInZone(bounds.endsAt, "America/New_York")).toBe("2026-03-14");
  });

  it("refuses a date that is not a week start or an invalid week start day", () => {
    expect(() => weekBounds("2026-12-22", { timeZone: "Africa/Cairo", weekStartDow: MONDAY })).toThrow(
      RangeError,
    );
    expect(() => weekBounds("2026-12-21", { timeZone: "Africa/Cairo", weekStartDow: 0 as never })).toThrow(
      RangeError,
    );
  });
});

describe("weekDates and addDays", () => {
  it("lists the seven dates across a year boundary", () => {
    expect(weekDates("2026-12-28")).toEqual([
      "2026-12-28",
      "2026-12-29",
      "2026-12-30",
      "2026-12-31",
      "2027-01-01",
      "2027-01-02",
      "2027-01-03",
    ]);
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(addDays("2027-01-01", -1)).toBe("2026-12-31");
  });

  it("refuses an invalid date", () => {
    expect(() => weekDates("2026-13-01")).toThrow(RangeError);
    expect(() => addDays("2026-02-29", 1)).toThrow(RangeError);
  });
});
