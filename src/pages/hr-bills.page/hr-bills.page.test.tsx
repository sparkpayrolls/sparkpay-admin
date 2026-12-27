import { configureStore } from "@reduxjs/toolkit";
import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router-dom";
import { $api } from "../../helpers/api/api";
import { HrBill } from "../../helpers/api/modules/hr-charges/types";
import { billMonths } from "../../helpers/hr-charges/hr-charges";
import { lagosToday } from "../../helpers/hr-plans/hr-plans";
import userReducer from "../../state/reducers/user/user.reducer";
import { HrBillsView } from "./hr-bills.page";

jest.mock("../../helpers/api/api", () => ({
  $api: {
    hrCharges: {
      getBills: jest.fn(),
      markPaid: jest.fn(),
      cancelBill: jest.fn(),
      retryBill: jest.fn(),
    },
  },
}));

const api = $api.hrCharges as unknown as Record<string, jest.Mock>;
// the worked example in the spec
const due: HrBill = {
  id: "b1",
  company: { id: "c1", name: "Acme Foods" },
  month: "2027-04",
  activeEmployees: 50,
  lines: [
    {
      kind: "addon",
      name: "Claims",
      feature: "claims",
      priceModel: "per_employee",
      amountKobo: 20000,
      days: 15,
      daysInMonth: 30,
      totalKobo: 500000,
    },
    {
      kind: "addon",
      name: "Leave",
      feature: "leave",
      priceModel: "flat",
      amountKobo: 1000000,
      days: 30,
      daysInMonth: 30,
      totalKobo: 1000000,
    },
  ],
  totalKobo: 1500000,
  status: "due",
  paidOn: null,
  reference: null,
  cancelReason: null,
  createdAt: "2027-05-01T00:10:00.000Z",
};
const paid: HrBill = {
  ...due,
  id: "b2",
  company: { id: "c2", name: "Bright Ltd" },
  totalKobo: 700000,
  status: "paid",
  paidOn: "2027-05-03",
  reference: "TRF-9",
};
const cancelled: HrBill = {
  ...due,
  id: "b3",
  company: { id: "c3", name: "Cedar" },
  status: "cancelled",
  cancelReason: "Pilot",
};

const answer = (bills: HrBill[]) =>
  api.getBills.mockResolvedValue({
    data: {
      bills,
      // no `charging`: an older server does not know it
      totals: {
        due: { count: 1, totalKobo: 1500000 },
        paid: { count: 1, totalKobo: 700000 },
        cancelled: { count: 1, totalKobo: 1500000 },
      },
    },
  });

const show = async () => {
  render(
    <Provider store={configureStore({ reducer: { user: userReducer } })}>
      <MemoryRouter>
        <HrBillsView />
      </MemoryRouter>
    </Provider>
  );
  await screen.findByRole("table", { name: "HR bills" });
};

beforeEach(() => {
  jest.resetAllMocks();
  answer([due, paid, cancelled]);
});

it("lists the bills and totals, and says how they are paid while nothing is automatic", async () => {
  await show();

  expect(
    screen.getByText(/not taken automatically yet.*VAT is not added/)
  ).toBeInTheDocument();
  const totals = screen.getByRole("region", { name: "Totals" });
  expect(within(totals).getByText("Due: 1 bill")).toBeInTheDocument();
  expect(within(totals).getAllByText("₦15,000.00")).toHaveLength(2);
  expect(within(totals).getByText("₦7,000.00")).toBeInTheDocument();
  expect(within(totals).getByText("Being taken: 0 bills")).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Acme Foods" })).toHaveAttribute(
    "href",
    "/companies/c1/hr-request"
  );
  // only a bill that is due can still be answered
  expect(screen.getAllByRole("button", { name: /^Mark paid/ })).toHaveLength(1);
});

it("opens a bill onto its lines", async () => {
  await show();
  fireEvent.click(
    screen.getByRole("button", { name: "Show lines: Acme Foods, April 2027" })
  );

  expect(
    screen.getByText("₦200.00 x 50 employees, 15 of 30 days")
  ).toBeInTheDocument();
  expect(screen.getByText("₦5,000.00")).toBeInTheDocument();
  expect(screen.getByText("₦10,000.00 a month")).toBeInTheDocument();
});

it("filters by month and status", async () => {
  await show();
  const [month] = billMonths();
  fireEvent.change(screen.getByLabelText("Month"), {
    target: { value: month },
  });
  fireEvent.change(screen.getByLabelText("Status"), {
    target: { value: "paid" },
  });

  await waitFor(() =>
    expect(api.getBills).toHaveBeenLastCalledWith({ month, status: "paid" })
  );
  await waitFor(() =>
    expect(screen.queryByText(/^Due: /)).not.toBeInTheDocument()
  );
});

it("marks a bill paid with the day and the reference", async () => {
  api.markPaid.mockResolvedValue({});
  await show();
  fireEvent.click(screen.getByRole("button", { name: /^Mark paid/ }));
  const dialog = await screen.findByRole("dialog");
  fireEvent.click(within(dialog).getByRole("button", { name: "Mark paid" }));
  expect(
    within(dialog).getByText("Enter the payment reference.")
  ).toBeInTheDocument();
  expect(api.markPaid).not.toHaveBeenCalled();

  fireEvent.change(within(dialog).getByLabelText("Payment reference"), {
    target: { value: " TRF-1 " },
  });
  fireEvent.click(within(dialog).getByRole("button", { name: "Mark paid" }));
  await waitFor(() =>
    expect(api.markPaid).toHaveBeenCalledWith("b1", {
      paidOn: lagosToday(),
      reference: "TRF-1",
    })
  );
  await waitFor(() => expect(api.getBills).toHaveBeenCalledTimes(2));
});

it("cancels a bill only with a reason", async () => {
  api.cancelBill.mockResolvedValue({});
  await show();
  fireEvent.click(screen.getByRole("button", { name: /^Cancel: / }));
  const dialog = await screen.findByRole("dialog");
  fireEvent.click(within(dialog).getByRole("button", { name: "Cancel bill" }));
  expect(within(dialog).getByText("Give a short reason.")).toBeInTheDocument();

  fireEvent.change(within(dialog).getByLabelText("Reason"), {
    target: { value: "Free pilot" },
  });
  fireEvent.click(within(dialog).getByRole("button", { name: "Cancel bill" }));
  await waitFor(() =>
    expect(api.cancelBill).toHaveBeenCalledWith("b1", { reason: "Free pilot" })
  );
  await waitFor(() => expect(api.getBills).toHaveBeenCalledTimes(2));
});

describe("bills taken from the wallet", () => {
  const today = lagosToday();
  const wallet = (extra: Partial<HrBill>): HrBill => ({
    ...due,
    createdAt: new Date().toISOString(),
    chargeOn: today,
    problem: null,
    ...extra,
  });

  it.each<[string, Partial<HrBill>, RegExp]>([
    ["the day", {}, /Due since today\. Will be taken from the wallet on /],
    ["too little money", { problem: "wallet_short" }, /Not enough in the wallet/],
    ["payroll first", { problem: "payroll_first" }, /so that payroll is not short/],
  ])("says %s, and can still be settled by hand", async (_what, extra, words) => {
    answer([wallet(extra)]);
    await show();

    expect(screen.getByText(words)).toBeInTheDocument();
    expect(
      screen.getByText(/taken from the company's SparkPay wallet.*VAT is not added/)
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^Mark paid/ })).toBeEnabled();
    expect(screen.getByRole("button", { name: /^Cancel/ })).toBeEnabled();
  });

  it("says how long a bill has been due", async () => {
    const createdAt = new Date(Date.now() - 12 * 86400000).toISOString();
    answer([wallet({ createdAt, problem: "wallet_short" })]);
    await show();
    expect(screen.getByText(/^Due for 12 days\./)).toBeInTheDocument();
  });

  it("leaves a bill alone while it is being taken", async () => {
    answer([wallet({ status: "charging" })]);
    await show();

    expect(screen.getByText(/is being taken from the wallet now/)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /^Mark paid/ })).toBeNull();
    expect(screen.queryByRole("button", { name: /^Cancel/ })).toBeNull();
    expect(screen.queryByRole("button", { name: /^Try again/ })).toBeNull();
  });

  it("says how a bill was paid", async () => {
    answer([{ ...paid, paidFrom: "wallet" }]);
    await show();
    expect(screen.getByText("From the wallet")).toBeInTheDocument();
  });

  it("tries again only after the warning, once the wallet was checked", async () => {
    api.retryBill.mockResolvedValue({});
    answer([wallet({ status: "charging", problem: "check_wallet" })]);
    await show();
    expect(screen.getByText(/^Check the wallet/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^Mark paid/ })).toBeEnabled();
    expect(screen.queryByRole("button", { name: /^Cancel/ })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: /^Try again/ }));
    const dialog = await screen.findByRole("dialog");
    expect(
      within(dialog).getByText(/may already have left the wallet.*twice/)
    ).toBeInTheDocument();
    fireEvent.click(within(dialog).getByRole("button", { name: "Try again" }));
    expect(
      within(dialog).getByText("Check the wallet history first.")
    ).toBeInTheDocument();
    expect(api.retryBill).not.toHaveBeenCalled();

    fireEvent.click(within(dialog).getByRole("checkbox"));
    fireEvent.click(within(dialog).getByRole("button", { name: "Try again" }));
    await waitFor(() => expect(api.retryBill).toHaveBeenCalledWith("b1"));
    await waitFor(() => expect(api.getBills).toHaveBeenCalledTimes(2));
  });
});
