import moment from "moment";
import {
  axisSteps,
  lastMonth,
  periodFigures,
  shortNumber,
  thisMonth,
} from "./overview.helpers";

const NOW = moment("2026-03-15");
/** `count` months from `first`, each worth `value`. */
const months = (first: string, count: number, value: number) =>
  Object.fromEntries(
    Array.from({ length: count }, (_, i) => [
      moment(first, "YYYY-MM").add(i, "months").format("YYYY-MM"),
      value,
    ])
  );

describe("periodFigures", () => {
  it("This year has twelve months, and says which are still to come", () => {
    const trend = {
      ...months("2025-01", 12, 100),
      ...months("2026-01", 3, 150),
    };
    const { bars, total, change } = periodFigures(trend, "thisYear", NOW);

    expect(bars).toHaveLength(12);
    expect(bars[0]).toMatchObject({ label: "Jan", name: "January 2026" });
    expect(bars.filter((bar) => bar.running).map((bar) => bar.label)).toEqual([
      "Mar",
    ]);
    expect(bars.filter((bar) => bar.future)).toHaveLength(9);
    expect(total).toBe(450);
    // January and February against the same two: March is still running
    expect(change).toEqual({
      percent: 50,
      words: "on 2025, up to the end of last month",
    });
  });

  it("Last 12 months crosses the new year", () => {
    const trend = {
      ...months("2024-04", 12, 50),
      ...months("2025-04", 12, 100),
    };
    const { bars, total, change } = periodFigures(trend, "last12Months", NOW);

    expect(bars[0].label).toBe("Apr 2025");
    expect(bars[11].label).toBe("Mar 2026");
    expect(total).toBe(1200);
    expect(change?.percent).toBe(100);
  });

  it("Last year is the whole of the year before", () => {
    const { bars, total, change } = periodFigures(
      months("2025-01", 15, 10),
      "lastYear",
      NOW
    );

    expect(bars[11].name).toBe("December 2025");
    expect(bars.some((bar) => bar.running)).toBe(false);
    expect(total).toBe(120);
    expect(change).toBeNull();
  });

  it("All time starts at the first month with a figure, by month", () => {
    const trend = { "2025-01": 0, "2025-11": 5, "2026-03": 7 };
    const { bars, total, change } = periodFigures(trend, "allTime", NOW);

    expect(bars.map((bar) => bar.value)).toEqual([5, 0, 0, 0, 7]);
    expect(total).toBe(12);
    expect(change).toBeNull();
  });

  it("All time turns to quarters when there are many months, and loses nothing", () => {
    const { bars, total } = periodFigures(
      months("2023-02", 38, 10),
      "allTime",
      NOW
    );

    expect(bars).toHaveLength(13);
    expect(bars[0]).toMatchObject({
      label: "Q1 2023",
      name: "February to March 2023",
      value: 20,
    });
    expect(bars[12]).toMatchObject({ label: "Q1 2026", running: true });
    expect(total).toBe(380);
    expect(bars.reduce((sum, bar) => sum + bar.value, 0)).toBe(total);
  });

  it("All time starts together for every measure", () => {
    const { bars } = periodFigures({ "2026-02": 9 }, "allTime", NOW, {
      "2026-01": 1,
    });

    expect(bars.map((bar) => bar.value)).toEqual([0, 9, 0]);
  });

  it("copes with nothing at all", () => {
    const { bars, total, change } = periodFigures({}, "allTime", NOW);

    expect(bars).toHaveLength(1);
    expect(total).toBe(0);
    expect(change).toBeNull();
  });
});

it("does not call a new year a fall before its first month has ended", () => {
  const trend = months("2025-01", 12, 100);
  const january = moment("2026-01-01");

  expect(periodFigures(trend, "thisYear", january).change).toBeNull();
});

it("this month is not also last month when it is the only one", () => {
  expect(thisMonth({ "2026-03": 4 }, NOW)).toBe(4);
  expect(lastMonth({ "2026-03": 4 }, NOW)).toEqual({
    name: "February",
    value: 0,
  });
});

it("reads last month on the 31st", () => {
  const trend = { "2026-02": 1, "2026-03": 2 };
  expect(lastMonth(trend, moment("2026-03-31")).value).toBe(1);
});

it.each([
  [0, "0"],
  [950, "950"],
  [58_800_000, "58.8M"],
  [2_000_000_000, "2B"],
])("shortens %p to %p", (value, words) => {
  expect(shortNumber(value)).toBe(words);
});

it.each([
  [0, false],
  [7, true],
  [1, true],
  [58_800_000, false],
  [100, false],
])("the lines reach above %p", (highest, wholeOnly) => {
  const steps = axisSteps(highest, wholeOnly);

  expect(steps[0]).toBe(0);
  expect(steps[steps.length - 1]).toBeGreaterThanOrEqual(highest);
  expect(steps.length).toBeLessThanOrEqual(7);
  expect(!wholeOnly || steps.every(Number.isInteger)).toBe(true);
});
