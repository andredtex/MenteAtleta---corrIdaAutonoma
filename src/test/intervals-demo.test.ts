import { describe, expect, it } from "vitest";
import { importWeek, previewWeek } from "../lib/demo/intervals";

describe("Intervals.icu demo", () => {
  it("plans the three runs on the selected week", () => {
    const week = previewWeek("2026-12-14");
    expect(week.map(({ date, minutes }) => [date, minutes])).toEqual([
      ["2026-12-14", 35],
      ["2026-12-16", 36],
      ["2026-12-19", 50],
    ]);
    expect(week.map(({ steps }) => steps.length)).toEqual([8, 10, 12]);
    expect(previewWeek("2026-12-15")).toEqual([]);
    expect(previewWeek("2026-02-30")).toEqual([]);
  });

  it("does not duplicate a week on reimport", () => {
    const week = previewWeek("2026-12-14");
    const first = importWeek([], week);
    const second = importWeek(first.calendar, week);
    expect(second.calendar).toHaveLength(3);
    expect(second.outcomes.every(({ added }) => !added)).toBe(true);
  });
});
