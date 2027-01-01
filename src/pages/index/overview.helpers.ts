import moment from "moment";
import { OverviewPeriod } from "../../helpers/api/modules/dashboard/types";

export type Trend = Record<string, number>;

export type Bar = {
  /** Under the bar: "Jan", "Jan 2025" or "Q1 2025". */
  label: string;
  /** In the note and the table: "January 2025" or "January to March 2025". */
  name: string;
  value: number;
  /** The month or quarter we are in, so the figure still grows. */
  running: boolean;
  /** Still to come this year: a name under the chart and nothing to read. */
  future?: boolean;
  /** Pieces that add up to `value`, from the bottom, for a stacked bar. */
  parts?: { label: string; value: number; color: string }[];
  /** More lines for the note. */
  notes?: { label: string; value: string }[];
};

/** The Overview's periods, and one more for Analytics. */
export type Period = OverviewPeriod | "last6Months";

export type Change = { percent: number; words: string } | null;

export const PERIODS: {
  value: OverviewPeriod;
  label: string;
  words: string;
}[] = [
  { value: "thisYear", label: "This year", words: "this year" },
  {
    value: "last12Months",
    label: "Last 12 months",
    words: "in the last 12 months",
  },
  { value: "lastYear", label: "Last year", words: "last year" },
  { value: "allTime", label: "All time", words: "since the start" },
];

/** More months than this and All time shows quarters, so bars stay readable. */
const MOST_MONTH_BARS = 24;
const KEY = "YYYY-MM";

const total = (trend: Trend, months: string[]) =>
  months.reduce((sum, month) => sum + (trend[month] || 0), 0);

/** `count` months in order, ending with `last`. */
const monthsUntil = (last: moment.Moment, count: number) =>
  Array.from({ length: Math.max(0, count) }, (_, i) =>
    last
      .clone()
      .startOf("month")
      .subtract(count - 1 - i, "months")
      .format(KEY)
  );

const percentChange = (now: number, before: number, words: string): Change =>
  before > 0 ? { percent: (now / before - 1) * 100, words } : null;

/** The month before this one, to read beside a month still running. */
export const lastMonth = (trend: Trend, now: moment.Moment) => {
  const month = now.clone().startOf("month").subtract(1, "month");

  return { name: month.format("MMMM"), value: trend[month.format(KEY)] || 0 };
};

export const thisMonth = (trend: Trend, now: moment.Moment) =>
  trend[now.format(KEY)] || 0;

/** The last 12 months, for the small line. */
export const lastYearLine = (trend: Trend, now: moment.Moment) =>
  monthsUntil(now, 12).map((month) => trend[month] || 0);

/**
 * The bars, their total and the change on the period before. `first` is a
 * trend that says when SparkPay started here: All time begins at its first
 * month with a figure, so it is the same for every measure.
 */
export const periodFigures = (
  trend: Trend,
  period: Period,
  now: moment.Moment,
  first: Trend = trend,
  /** For counts that cannot be added up, such as companies in a month. */
  monthsOnly = false
) => {
  const thisKey = now.format(KEY);
  const decemberOf = (year: number) => moment([year, 11, 1]);
  const year = now.year();

  const start =
    Object.keys(first)
      .filter((month) => first[month] > 0)
      .sort()[0] || thisKey;
  const months = {
    thisYear: () => monthsUntil(decemberOf(year), 12),
    last12Months: () => monthsUntil(now, 12),
    last6Months: () => monthsUntil(now, 6),
    lastYear: () => monthsUntil(decemberOf(year - 1), 12),
    allTime: () =>
      monthsUntil(
        now,
        now.clone().startOf("month").diff(moment(start, KEY), "months") + 1
      ),
  }[period]();
  const sum = total(trend, months);

  // Only months that have ended, and the same ones on both sides. A month
  // that is still running would look like a fall.
  const ended = months.filter((month) => month < thisKey);
  const yearsBack = (count: number) =>
    ended.map((month) =>
      moment(month, KEY).subtract(count, "years").format(KEY)
    );
  const words = {
    thisYear: `on ${year - 1}, up to the end of last month`,
    last12Months: "on a year before, up to the end of last month",
    last6Months: "on a year before, up to the end of last month",
    lastYear: `on ${year - 2}`,
    allTime: "",
  }[period];
  const change =
    period === "allTime"
      ? null
      : percentChange(total(trend, ended), total(trend, yearsBack(1)), words);

  const oneYear = new Set(months.map((month) => month.slice(0, 4))).size === 1;
  const bars: Bar[] =
    months.length > MOST_MONTH_BARS && !monthsOnly
      ? quarters(trend, months, thisKey)
      : months.map((month) => ({
          label: moment(month, KEY).format(oneYear ? "MMM" : "MMM YYYY"),
          name: moment(month, KEY).format("MMMM YYYY"),
          value: trend[month] || 0,
          running: month === thisKey,
          future: month > thisKey,
        }));

  return { bars, total: sum, change, months };
};

const quarters = (trend: Trend, months: string[], thisKey: string): Bar[] => {
  const byQuarter = new Map<string, string[]>();
  months.forEach((month) => {
    const key = moment(month, KEY).format("[Q]Q YYYY");
    byQuarter.set(key, [...(byQuarter.get(key) || []), month]);
  });

  return Array.from(byQuarter, ([label, own]) => {
    const [from, to] = [moment(own[0], KEY), moment(own[own.length - 1], KEY)];

    return {
      label,
      name:
        own.length === 1
          ? from.format("MMMM YYYY")
          : `${from.format("MMMM")} to ${to.format("MMMM YYYY")}`,
      value: total(trend, own),
      running: own.includes(thisKey),
    };
  });
};

/** 58,800,000 as 58.8M, without zeros that say nothing. */
export const shortNumber = (value: number) => {
  const [size, letter] = (
    [
      [1e12, "T"],
      [1e9, "B"],
      [1e6, "M"],
      [1e3, "K"],
    ] as const
  ).find(([least]) => value >= least) || [1, ""];

  return `${+(value / size).toFixed(1)}${letter}`;
};

/** Round steps for the lines behind the bars, always above the tallest one. */
export const axisSteps = (highest: number, wholeOnly = false) => {
  const rough = (highest || 1) / 5;
  const power = 10 ** Math.floor(Math.log10(rough));
  const nice = [1, 2, 2.5, 5, 10].find((n) => n * power >= rough) || 10;
  const step = Math.max(wholeOnly ? 1 : 0, nice * power);
  const count = Math.max(1, Math.ceil(highest / step - 1e-9));

  return Array.from({ length: count + 1 }, (_, i) => i * step);
};
