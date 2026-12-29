import moment from "moment";
import {
  CompanyAnalytics,
  CompanyMonth,
  CountryAnalytics,
  CustomerGroup,
} from "../../helpers/api/modules/dashboard/types";
import { Bar, Period, periodFigures, Trend } from "../index/overview.helpers";

const KEY = "YYYY-MM";

export const ANALYTICS_PERIODS: {
  value: Period;
  label: string;
  words: string;
}[] = [
  { value: "thisYear", label: "This year", words: "this year" },
  {
    value: "last6Months",
    label: "Last 6 months",
    words: "in the last 6 months",
  },
  { value: "lastYear", label: "Last year", words: "last year" },
  { value: "allTime", label: "All time", words: "since the start" },
];

export const FEES = [
  { key: "payrollFee", label: "Payroll fee", color: "--fee-1" },
  { key: "transferFee", label: "Transfer fee", color: "--fee-2" },
  { key: "remittanceFee", label: "Remittance fee", color: "--fee-3" },
  { key: "hrFee", label: "HR Suite", color: "--fee-4" },
] as const;

export const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);

export const feesOf = (row: CompanyMonth) =>
  sum(FEES.map(({ key }) => row[key]));

const paidIn = (company: CompanyAnalytics, month: string) =>
  company.months.find((row) => row.month === month && row.people > 0);

/** One figure for each month, over every company. */
const trendOf = (
  companies: CompanyAnalytics[],
  pick: (row: CompanyMonth) => number
) => {
  const trend: Trend = {};
  companies.forEach(({ months }) =>
    months.forEach((row) => {
      trend[row.month] = (trend[row.month] || 0) + pick(row);
    })
  );

  return trend;
};

/** Who paid in a month, next to the month before it. */
export const stayed = (companies: CompanyAnalytics[], month: string) => {
  const before = moment(month, KEY).subtract(1, "month").format(KEY);
  const now = companies.filter((company) => paidIn(company, month));
  const was = companies.filter((company) => paidIn(company, before));
  const joined = now.filter((company) => !paidIn(company, before));
  const isBack = ({ months }: CompanyAnalytics) =>
    months.some((row) => row.people > 0 && row.month < month);

  return {
    before: was.length,
    again: now.length - joined.length,
    left: was.filter((company) => !paidIn(company, month)).length,
    cameBack: joined.filter(isBack).length,
    joined: joined.filter((company) => !isBack(company)).length,
  };
};

/** What a company brings in, over the months it paid anyone or paid a fee. */
export const monthlyValue = ({ months }: CompanyAnalytics) => {
  const paying = months.filter(
    (row) => row.people > 0 || feesOf(row) > 0
  ).length;

  return paying ? sum(months.map(({ kept }) => kept)) / paying : 0;
};

export const lastPeople = ({ months }: CompanyAnalytics) =>
  months.reduce((last, { people }) => people || last, 0);

export const inGroup = (
  companies: CompanyAnalytics[],
  group: CustomerGroup
) => {
  const newest = group === "never" || group === "test";

  return companies
    .filter((company) => company.group === group)
    .sort((a, b) =>
      newest
        ? b.signedUp.localeCompare(a.signedUp)
        : monthlyValue(b) - monthlyValue(a)
    );
};

/** The last month that has ended: a running one would read too low. */
export const lastFullMonth = (now: moment.Moment) =>
  now.clone().startOf("month").subtract(1, "month");

/** Only companies that paid someone: an HR bill alone would lift the averages. */
export const monthTotals = (companies: CompanyAnalytics[], month: string) => {
  const rows = companies.flatMap((company) => paidIn(company, month) || []);

  return {
    companies: rows.length,
    people: sum(rows.map(({ people }) => people)),
    amount: sum(rows.map(({ amount }) => amount)),
    kept: sum(rows.map(({ kept }) => kept)),
    /** With companies that only had a fee. */
    keptFromAll: trendOf(companies, ({ kept }) => kept)[month] || 0,
  };
};

/** Who also pays tax and pension here, and what the others would add. */
export const remittance = (companies: CompanyAnalytics[], month: string) => {
  const payers = companies.flatMap((company) => {
    const row = paidIn(company, month);

    return row ? [{ row, rate: company.remittanceRate }] : [];
  });
  const others = payers.filter(({ row }) => !row.remitted);

  return {
    payers: payers.length,
    remit: payers.length - others.length,
    others: others.length,
    couldAdd: sum(others.map(({ row, rate }) => row.people * rate)),
  };
};

/** The two charts, and what their period adds up to. */
export const chartsOf = (
  companies: CompanyAnalytics[],
  period: Period,
  now: moment.Moment,
  money: (value: number) => string
) => {
  const paying = trendOf(companies, ({ people }) => (people > 0 ? 1 : 0));
  const people = trendOf(companies, (row) => row.people);
  // every chart starts at the first month with anything in it
  const first = trendOf(companies, (row) => row.people + feesOf(row));
  const of = (trend: Trend) => periodFigures(trend, period, now, first);
  const growth = (trend: Trend) =>
    // a company that pays three months running is still one company, so
    // months are never added up into quarters here
    periodFigures(trend, period, now, first, true).bars;

  const total = of(trendOf(companies, feesOf));
  const kept = of(trendOf(companies, (row) => row.kept));
  const parts = FEES.map(({ key, label, color }) => {
    const figures = of(trendOf(companies, (row) => row[key]));

    return { label, color, total: figures.total, bars: figures.bars };
  });
  const revenue: Bar[] = total.bars.map((bar, i) => ({
    ...bar,
    parts: parts.map(({ label, color, bars }) => ({
      label,
      color,
      value: bars[i].value,
    })),
    notes: bar.value
      ? [
          {
            label: "Kept after bank costs",
            value: money(kept.bars[i].value),
          },
        ]
      : [],
  }));

  const wanted = new Set(total.months);
  const customers = companies
    .map(({ id, name, months }) => ({
      id,
      name,
      fees: sum(months.filter((row) => wanted.has(row.month)).map(feesOf)),
    }))
    .filter(({ fees }) => fees > 0)
    .sort((a, b) => b.fees - a.fees);

  return {
    companies: growth(paying),
    people: growth(people),
    revenue,
    parts,
    fees: total.total,
    kept: kept.total,
    customers,
  };
};

export const GROUP_WORDS: Record<
  CustomerGroup,
  { label: string; rule: string }
> = {
  active: {
    label: "Active",
    rule: "At least one successful payroll in the last 2 months. Only these count in your financial plan.",
  },
  dormant: {
    label: "Dormant",
    rule: "Paid before, but no successful payroll in the last 2 months. The ones that were worth the most come first.",
  },
  never: {
    label: "Never started",
    rule: "Signed up, but never paid anyone. The newest come first.",
  },
  test: {
    label: "Test accounts",
    rule: "Marked by SparkPay staff on the Companies page.",
  },
};

const cell = (value: string | number) => {
  const text = `${value}`;
  // a spreadsheet runs a name that starts like this as a formula
  const safe =
    typeof value === "string" && /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;

  return `"${safe.replace(/"/g, '""')}"`;
};

/** Every month, then every company, for a spreadsheet. */
export const spreadsheet = (
  { name, companies }: CountryAnalytics,
  now: moment.Moment
) => {
  const months = Array.from(
    new Set(
      companies.flatMap((company) => company.months.map(({ month }) => month))
    )
  ).sort();
  const round = (value: number) => Math.round(value * 100) / 100;
  const over = (month: string, pick: (row: CompanyMonth) => number) =>
    round(
      sum(
        companies.flatMap((company) =>
          company.months.filter((row) => row.month === month).map(pick)
        )
      )
    );
  const rows: (string | number)[][] = [
    [`SparkPay analytics, ${name}, ${now.format("D MMMM YYYY")}`],
    [],
    [
      "Month",
      "Companies that paid",
      "Employees paid",
      "Amount processed",
      ...FEES.map(({ label }) => label),
      "Bank costs",
      "Kept",
    ],
    ...months.map((month) => [
      moment(month, KEY).format("MMMM YYYY"),
      over(month, ({ people }) => (people > 0 ? 1 : 0)),
      over(month, ({ people }) => people),
      over(month, ({ amount }) => amount),
      ...FEES.map(({ key }) => over(month, (row) => row[key])),
      over(month, (row) => feesOf(row) - row.kept),
      over(month, ({ kept }) => kept),
    ]),
    [],
    [
      "Company",
      "Group",
      "Signed up",
      "Last payroll",
      "Employees paid last time",
      "Employees on the books",
      "Kept a month",
    ],
    ...companies.map((company) => [
      company.name,
      GROUP_WORDS[company.group].label,
      moment(company.signedUp).format("D MMM YYYY"),
      company.lastPaid ? moment(company.lastPaid).format("D MMM YYYY") : "",
      lastPeople(company),
      company.employees,
      round(monthlyValue(company)),
    ]),
  ];

  // the mark at the start keeps the naira sign and accents right in Excel
  return `\ufeff${rows.map((row) => row.map(cell).join(",")).join("\r\n")}`;
};
