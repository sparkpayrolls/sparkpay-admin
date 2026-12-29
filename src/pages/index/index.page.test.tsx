import { configureStore } from "@reduxjs/toolkit";
import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import moment from "moment";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router-dom";
import { $api } from "../../helpers/api/api";
import dashboard from "../../state/reducers/dashboard/dashboard.reducer";
import hrRequestCount from "../../state/reducers/hr-request-count/hr-request-count.reducer";
import { OverviewView } from "./index.page";

jest.mock("../../helpers/api/api", () => ({
  $api: { dashboard: { getData: jest.fn(), getActivity: jest.fn() } },
}));
jest.mock("../../layouts/dashboard.layout/dashboard.layout", () => ({
  DashboardLayout: ({ children }: any) => <main>{children}</main>,
}));

const api = $api.dashboard as unknown as {
  getData: jest.Mock;
  getActivity: jest.Mock;
};
const month = moment().format("YYYY-MM");
const twoYearsAgo = moment().subtract(2, "years").format("YYYY-MM");

const country = (id: string, name: string, currencySymbol: string) => ({
  id,
  name,
  currencySymbol,
});
const nigeria = {
  country: country("ng", "Nigeria", "₦"),
  companies: { count: 12, trend: { [month]: 2 } },
  users: { count: 30, trend: {} },
  employees: { count: 1400, trend: { [month]: 21 } },
  payrolls: {
    count: 9,
    trend: { [twoYearsAgo]: 4, [month]: 5 },
    amount: 5000,
    amountTrend: { [twoYearsAgo]: 2000, [month]: 3000 },
  },
  revenue: { amount: 70, amountTrend: { [month]: 70 } },
};
const ghana = {
  ...nigeria,
  country: country("gh", "Ghana", "GH₵"),
  companies: { count: 0, trend: {} },
  users: { count: 0, trend: {} },
};
const activity = {
  countryId: "ng",
  customers: { active: 4, paidThisMonth: 52 },
  today: { amount: 640, completed: 3, processing: 1, failedTransfers: 2 },
  attention: {
    failedTransfers: { count: 2, amount: 350 },
    pausedPayrolls: { count: 1, company: "Acme" },
    statutoryPayments: { count: 3, failed: 1 },
  },
  topCompanies: {
    thisYear: [{ id: "a", name: "Acme", employees: 8, amount: 1500 }],
    last12Months: [],
    lastYear: [],
    allTime: [{ id: "b", name: "Bolt", employees: 3, amount: 2500 }],
  },
  recentPayrolls: [
    {
      id: "p",
      company: "Cedar",
      month: "December",
      employees: 4,
      amount: 900,
      status: "completed",
      payDate: "2026-12-24T09:00:00Z",
    },
  ],
};

const show = (requests: number | null = null) =>
  render(
    <Provider
      store={configureStore({
        reducer: { dashboard, hrRequestCount },
        preloadedState: { hrRequestCount: requests },
      })}
    >
      <MemoryRouter>
        <OverviewView />
      </MemoryRouter>
    </Provider>
  );
const choosePeriod = async (name: string) => {
  fireEvent.mouseDown(screen.getByRole("button", { name: /This year/ }));
  fireEvent.click(await screen.findByRole("option", { name }));
};
const card = (name: string) => within(screen.getByRole("region", { name }));

beforeEach(() => {
  api.getData.mockResolvedValue([ghana, nigeria]);
  api.getActivity.mockResolvedValue([activity]);
});

it("opens on Nigeria with this year's volume", async () => {
  show();

  expect(await screen.findByText("Processed this year")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Nigeria" })).toHaveAttribute(
    "aria-pressed",
    "true"
  );
  expect(
    screen.getByRole("group", { name: "Processed this year" })
  ).toBeInTheDocument();
  expect(
    screen.getByRole("img", {
      name: `${moment().format("MMMM YYYY")}: ₦ 3,000`,
    })
  ).toBeInTheDocument();
});

it("All time counts everything, for the chart and for top companies", async () => {
  show();
  await screen.findByText("Acme", { selector: "td" });
  await choosePeriod("All time");

  expect(screen.getByText("Processed since the start")).toBeInTheDocument();
  expect(screen.getByText("₦ 5,000")).toBeInTheDocument();

  expect(card("Top companies").getByText("Bolt")).toBeInTheDocument();
  expect(card("Top companies").getByText("50.0%")).toBeInTheDocument();
});

it("switches the measure, and shows the same figures as a table", async () => {
  show();
  await screen.findByText("Processed this year");
  fireEvent.click(screen.getByRole("button", { name: "Payrolls" }));
  fireEvent.click(screen.getByRole("button", { name: "Show as table" }));

  expect(
    screen.getByRole("row", { name: `${moment().format("MMMM YYYY")} 5` })
  ).toBeInTheDocument();
});

it("shows today, and what needs an answer with the way there", async () => {
  show(4);

  expect(await screen.findByText("₦ 640")).toBeInTheDocument();
  expect(
    screen.getByRole("link", { name: /2 salary transfers failed.*₦ 350/ })
  ).toHaveAttribute("href", "/payroll-employees?status=failed");
  expect(
    screen.getByRole("link", { name: /1 payroll paused.*Acme/ })
  ).toHaveAttribute("href", "/payrolls?status=paused");
  expect(
    screen.getByRole("link", { name: /4 HR Suite requests/ })
  ).toHaveAttribute("href", "/hr-requests");
  expect(
    screen.getByRole("link", { name: /3 statutory payments.*1 failed/ })
  ).toHaveAttribute(
    "href",
    "/statutory-payments?status=pending&status=processing"
  );
  expect(card("Recent payrolls").getByText("Cedar")).toBeInTheDocument();
});

it("shows who is really paid, with everyone signed up beside it", async () => {
  show();

  expect(
    await screen.findByRole("link", {
      name: /^4\s*Active companies.*\+2 added this month.*12 signed up/,
    })
  ).toHaveAttribute("href", "/analytics?country=ng");
  expect(
    screen.getByRole("link", {
      name: /^52\s*Employees paid in.*\+21 added this month.*1,400 on the books/,
    })
  ).toHaveAttribute("href", "/analytics?country=ng");
});

it("says so when a country has no company", async () => {
  show();
  fireEvent.click(await screen.findByRole("button", { name: "Ghana" }));

  expect(screen.getByText("No companies in Ghana yet")).toBeInTheDocument();
});

it("keeps the monthly figures when today's do not load", async () => {
  api.getActivity.mockRejectedValue(new Error("404"));
  show();

  await waitFor(() =>
    expect(screen.getAllByText(/This did not load/)).toHaveLength(4)
  );
  expect(screen.getByText("Processed this year")).toBeInTheDocument();
});

it("reads a finished month against the one before, but not a running one", async () => {
  const at = (back: number) =>
    moment().startOf("month").subtract(back, "months");
  const amountTrend = {
    [at(2).format("YYYY-MM")]: 100,
    [at(1).format("YYYY-MM")]: 150,
    [month]: 30,
  };
  api.getData.mockResolvedValue([
    { ...nigeria, payrolls: { ...nigeria.payrolls, amountTrend } },
  ]);
  show();
  await screen.findByText("Processed this year");
  await choosePeriod("Last 12 months");
  const bar = (back: number) =>
    screen.getByRole("img", { name: new RegExp(at(back).format("MMMM YYYY")) });

  fireEvent.focus(bar(1));
  expect(screen.getByText(/Up 50.0% on/)).toBeInTheDocument();
  fireEvent.focus(bar(0));
  expect(screen.getByText(/so far/)).toBeInTheDocument();
  expect(screen.queryByText(/% on [A-Z][a-z]{2} /)).not.toBeInTheDocument();
});
