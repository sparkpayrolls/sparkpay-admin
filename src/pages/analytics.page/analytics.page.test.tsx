import { fireEvent, render, screen, within } from "@testing-library/react";
import moment from "moment";
import { MemoryRouter } from "react-router-dom";
import { $api } from "../../helpers/api/api";
import {
  CompanyAnalytics,
  CompanyMonth,
} from "../../helpers/api/modules/dashboard/types";
import {
  chartsOf,
  monthlyValue,
  monthTotals,
  spreadsheet,
  stayed,
} from "./analytics.helpers";
import { AnalyticsView } from "./analytics.page";

jest.mock("../../helpers/api/api", () => ({
  $api: { dashboard: { getAnalytics: jest.fn() } },
}));
jest.mock("../../layouts/dashboard.layout/dashboard.layout", () => ({
  DashboardLayout: ({ children }: any) => <main>{children}</main>,
}));

const getAnalytics = $api.dashboard.getAnalytics as jest.Mock;
const back = (count: number) =>
  moment().startOf("month").subtract(count, "months");
const row = (
  monthsBack: number,
  people: number,
  more: Partial<CompanyMonth> = {}
): CompanyMonth => ({
  month: back(monthsBack).format("YYYY-MM"),
  people,
  amount: people * 100_000,
  payrollFee: 5000,
  transferFee: people * 150,
  remittanceFee: 0,
  hrFee: 0,
  kept: 3500 + people * 100,
  remitted: false,
  ...more,
});
const company = (
  name: string,
  group: CompanyAnalytics["group"],
  months: CompanyMonth[] = [],
  employees = 10
): CompanyAnalytics => ({
  id: name,
  name,
  group,
  signedUp: "2025-01-05T09:00:00Z",
  lastPaid: months.length ? "2026-01-28T09:00:00Z" : null,
  employees,
  remittanceRate: 400,
  months,
});
const nigeria = {
  countryId: "ng",
  name: "Nigeria",
  currencySymbol: "₦",
  companies: [
    company("Acme", "active", [
      row(2, 10),
      row(1, 10, { remittanceFee: 4000, remitted: true }),
      row(0, 12),
    ]),
    company("Bolt", "active", [row(1, 5)]),
    company("Cedar", "dormant", [row(5, 20), row(2, 20)]),
    company("Dune", "never", [], 7),
    company("SparkPay demo", "test", [], 99),
  ],
};
const ghana = { ...nigeria, countryId: "gh", name: "Ghana", companies: [] };

const show = (address = "/analytics") =>
  render(
    <MemoryRouter initialEntries={[address]}>
      <AnalyticsView />
    </MemoryRouter>
  );
const card = (name: string | RegExp) =>
  within(screen.getByRole("region", { name }));

beforeEach(() => getAnalytics.mockResolvedValue([ghana, nigeria]));

it("counts who really paid, and never a test account", async () => {
  show();

  expect(await screen.findByText("4 signed up")).toBeInTheDocument();
  expect(
    screen.getByText(`Employees paid in ${moment().format("MMMM")}`)
  ).toHaveTextContent(/^12/);
  expect(
    screen.getByText(`15 in ${back(1).format("MMMM")}`)
  ).toBeInTheDocument();
  // 4,500 and 4,000 kept from 15 people
  expect(screen.getByText("Kept for each employee paid")).toHaveTextContent(
    /^₦ 567/
  );
  // Acme paid again, Cedar did not
  expect(screen.getByText("Customers who paid again")).toHaveTextContent(
    /^50%/
  );
});

it("lists each group, with the way to the company", async () => {
  show();
  await screen.findByText("Acme", { selector: "td" });
  expect(card("Customers").queryByText("Cedar")).not.toBeInTheDocument();

  fireEvent.click(card("Customers").getByRole("button", { name: /Dormant/ }));
  expect(card("Customers").getByText("Cedar")).toBeInTheDocument();
  expect(
    screen.getByText("Together they used to bring in ₦ 5,500 a month.")
  ).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Open Cedar" })).toHaveAttribute(
    "href",
    "/companies?search=Cedar"
  );

  fireEvent.click(screen.getByRole("button", { name: /Test accounts/ }));
  expect(screen.getByText("SparkPay demo")).toBeInTheDocument();
});

it("leaves dormant customers out of the plan until asked for everyone", async () => {
  show();
  const plan = "Numbers for your financial plan";
  await screen.findByText(plan);
  // 15 people in 2 companies
  expect(card(plan).getByText("7.5")).toBeInTheDocument();

  fireEvent.click(screen.getByRole("button", { name: "Everyone signed up" }));
  expect(card(plan).getByText("Companies signed up")).toBeInTheDocument();
  expect(card(plan).getByText("4")).toBeInTheDocument();
  expect(card(plan).getByText("37")).toBeInTheDocument();
});

it("says what remittance would add", async () => {
  show();

  expect(await screen.findByText("1 of 2")).toBeInTheDocument();
  expect(screen.getByText(/other 1 also.*₦ 2,000/)).toBeInTheDocument();
});

it("opens on the country in the address", async () => {
  show("/analytics?country=gh");

  expect(await screen.findByText("No companies in Ghana yet")).toBeVisible();
});

it("says so when it does not load", async () => {
  getAnalytics.mockRejectedValue(new Error("500"));
  show();

  expect(await screen.findByText(/This did not load/)).toBeInTheDocument();
});

it("tells a new customer from one that came back", () => {
  const companies = [
    company("New", "active", [row(1, 1)]),
    company("Back", "active", [row(4, 1), row(1, 1)]),
    company("Gone", "dormant", [row(2, 1)]),
    company("Nobody paid", "never", [row(1, 0)]),
  ];

  expect(stayed(companies, back(1).format("YYYY-MM"))).toEqual({
    before: 1,
    again: 0,
    left: 1,
    cameBack: 1,
    joined: 1,
  });
});

it("does not let an HR bill alone lift the averages", () => {
  const bill = (monthsBack: number) =>
    row(monthsBack, 0, {
      amount: 0,
      payrollFee: 0,
      transferFee: 0,
      hrFee: 20_000,
      kept: 20_000,
    });
  const billed = company("Billed", "dormant", [
    row(3, 0, { kept: 0 }),
    bill(2),
    bill(1),
  ]);
  const paying = company("Paying", "active", [row(1, 10)]);

  // the first month has a fee, so it counts too
  expect(Math.round(monthlyValue(billed))).toBe(13_333);
  expect(monthTotals([billed, paying], back(1).format("YYYY-MM"))).toEqual({
    companies: 1,
    people: 10,
    amount: 1_000_000,
    kept: 4500,
    keptFromAll: 24_500,
  });
});

it("never adds companies up into quarters, but does add fees", () => {
  const months = Array.from({ length: 30 }, (_, i) => row(29 - i, 2));
  const charts = chartsOf(
    [company("Acme", "active", months)],
    "allTime",
    moment(),
    String
  );

  expect(charts.companies).toHaveLength(30);
  expect(charts.companies.every(({ value }) => value === 1)).toBe(true);
  expect(charts.revenue.length).toBeLessThan(12);
  charts.revenue.forEach(({ value, parts = [] }) =>
    expect(parts.reduce((total, part) => total + part.value, 0)).toBe(value)
  );
  expect(charts.fees).toBe(30 * 5300);
});

it("writes a safe spreadsheet", () => {
  const text = spreadsheet(
    {
      ...nigeria,
      companies: [company('=HYPERLINK("x")', "active", [row(1, 5)])],
    },
    moment()
  );

  expect(text).toContain(`"'=HYPERLINK(""x"")"`);
  expect(text).toContain(
    `"${back(1).format(
      "MMMM YYYY"
    )}","1","5","500000","5000","750","0","0","1750","4000"`
  );
});
