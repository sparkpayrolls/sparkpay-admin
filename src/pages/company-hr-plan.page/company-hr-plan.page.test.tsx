import { configureStore } from "@reduxjs/toolkit";
import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { Provider } from "react-redux";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { $api } from "../../helpers/api/api";
import { HttpError } from "../../helpers/api/modules/base/http.error";
import {
  CompanyHrPlan,
  HrSubscription,
} from "../../helpers/api/modules/hr-plans/types";
import userReducer from "../../state/reducers/user/user.reducer";
import { CompanyHrPlanView } from "./company-hr-plan.page";

jest.mock("../../helpers/api/api", () => ({
  $api: {
    registerInterceptors: jest.fn(),
    hrPlans: {
      getCompanyPlan: jest.fn(),
      listPlans: jest.fn(),
      assignPlan: jest.fn(),
      endPlan: jest.fn(),
      changePrice: jest.fn(),
      takeBackPrice: jest.fn(),
    },
    hrCharges: { getCompanyRequest: jest.fn() },
  },
}));

const api = $api.hrPlans as unknown as Record<string, jest.Mock>;
const charges = $api.hrCharges as unknown as Record<string, jest.Mock>;

const subscription: HrSubscription = {
  id: "s1",
  planId: "p1",
  planName: "People",
  features: ["leave", "loans"],
  priceModel: "per_employee",
  amountKobo: 150000,
  currency: "NGN",
  priceLabel: "₦1,500.00 per employee per month",
  startDate: "2027-01-01T00:00:00.000Z",
  endDate: null,
  status: "active",
  note: null,
  assignedBy: "u1",
  createdAt: "2027-01-01T00:00:00.000Z",
  endedAt: null,
  endedBy: null,
  endReason: null,
};

const modules = [
  { feature: "leave", inPlan: true, switchedOn: null, open: true },
  { feature: "loans", inPlan: true, switchedOn: false, open: false },
  { feature: "askHr", inPlan: false, switchedOn: true, open: false },
];

const view = (extra: Partial<CompanyHrPlan> = {}): CompanyHrPlan => ({
  companyId: "c1",
  companyName: "Test Foods",
  gatingEnabled: true,
  now: "2027-01-15T10:00:00.000Z",
  current: subscription,
  upcoming: [],
  history: [subscription],
  modules,
  runningLoans: 0,
  ...extra,
});

const renderPage = async () => {
  render(
    <Provider store={configureStore({ reducer: { user: userReducer } })}>
      <MemoryRouter initialEntries={["/companies/c1/hr-plan"]}>
        <Routes>
          <Route
            path="/companies/:companyId/hr-plan"
            element={<CompanyHrPlanView />}
          />
        </Routes>
      </MemoryRouter>
    </Provider>
  );
  await waitFor(() => expect(api.getCompanyPlan).toHaveBeenCalled());
  await waitFor(() =>
    expect(screen.queryByRole("progressbar")).not.toBeInTheDocument()
  );
};

/** Waits until no dialog is open and nothing is loading. */
const settle = async () => {
  await waitFor(() =>
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
  );
  await waitFor(() =>
    expect(screen.queryByRole("progressbar")).not.toBeInTheDocument()
  );
};

beforeEach(() => {
  jest.resetAllMocks();
  api.listPlans.mockResolvedValue({
    data: [
      { id: "p1", name: "People", features: ["leave"], archived: false },
      { id: "p2", name: "Old", features: ["claims"], archived: true },
    ],
  });
});

it("shows the plan, why each module is open or closed, and the history", async () => {
  api.getCompanyPlan.mockResolvedValue({ data: view() });
  await renderPage();

  expect(
    await screen.findByRole("heading", { name: "HR plan: Test Foods" })
  ).toBeInTheDocument();
  expect(screen.getByText(/Plans decide what is open/)).toBeInTheDocument();
  const table = screen.getByRole("table", { name: "HR modules now" });
  const row = (label: string) =>
    within(table).getByRole("row", { name: new RegExp(`^${label} `) });
  expect(within(row("Leave")).getByText("Open")).toBeInTheDocument();
  expect(
    within(row("Staff Loans")).getByText("Closed: switched off by SparkPay")
  ).toBeInTheDocument();
  expect(
    within(row("Ask HR")).getByText("Closed: not in the plan")
  ).toBeInTheDocument();
  expect(api.getCompanyPlan).toHaveBeenCalledWith("c1");
});

it("says plans decide nothing while plan gating is off", async () => {
  api.getCompanyPlan.mockResolvedValue({
    data: view({ gatingEnabled: false, current: null, history: [] }),
  });
  await renderPage();

  expect(
    await screen.findByText(/feature switches alone decide/)
  ).toBeInTheDocument();
  expect(screen.getByText("No plan now.")).toBeInTheDocument();
});

it("gives a plan with the price in kobo, offering only plans not archived", async () => {
  api.getCompanyPlan.mockResolvedValue({
    data: view({ current: null, history: [] }),
  });
  api.assignPlan.mockResolvedValue({ data: view() });
  await renderPage();

  fireEvent.click(await screen.findByRole("button", { name: "Give a plan" }));
  const dialog = await screen.findByRole("dialog");
  fireEvent.mouseDown(within(dialog).getByRole("button", { name: /Plan/ }));
  const options = await screen.findAllByRole("option");
  expect(options.map((option) => option.textContent)).toEqual(["People"]);
  fireEvent.click(options[0]);
  fireEvent.change(within(dialog).getByLabelText("Price (₦)"), {
    target: { value: "1,500" },
  });
  fireEvent.click(within(dialog).getByRole("button", { name: "Give plan" }));

  await waitFor(() =>
    expect(api.assignPlan).toHaveBeenCalledWith("c1", {
      planId: "p1",
      priceModel: "per_employee",
      amountKobo: 150000,
      currency: "NGN",
    })
  );
  await settle();
});

it("asks for a decision on running Company Loans before ending the plan", async () => {
  api.getCompanyPlan.mockResolvedValue({ data: view({ runningLoans: 2 }) });
  api.endPlan.mockResolvedValue({ data: view({ current: null }) });
  await renderPage();

  fireEvent.click(await screen.findByRole("button", { name: "End plan" }));
  const dialog = await screen.findByRole("dialog");
  expect(
    within(dialog).getByText(/2 staff loans still running/)
  ).toBeInTheDocument();
  fireEvent.change(within(dialog).getByLabelText("Reason"), {
    target: { value: "Client left" },
  });
  fireEvent.click(within(dialog).getByRole("button", { name: "End plan" }));
  expect(
    await within(dialog).findByText(/Confirm you have decided/)
  ).toBeInTheDocument();
  expect(api.endPlan).not.toHaveBeenCalled();

  fireEvent.click(
    within(dialog).getByLabelText("I have decided what happens to these loans")
  );
  fireEvent.click(within(dialog).getByRole("button", { name: "End plan" }));

  await waitFor(() =>
    expect(api.endPlan).toHaveBeenCalledWith("c1", "s1", {
      reason: "Client left",
      confirmRunningLoans: true,
    })
  );
  await settle();
});

it("shows the API's own words when a plan cannot be given", async () => {
  api.getCompanyPlan.mockResolvedValue({
    data: view({ current: null, history: [] }),
  });
  api.assignPlan.mockRejectedValue(
    new HttpError(
      "This organization already has People for some of these dates. End it first, or start the new plan after it ends.",
      409,
      {}
    )
  );
  await renderPage();

  fireEvent.click(await screen.findByRole("button", { name: "Give a plan" }));
  const dialog = await screen.findByRole("dialog");
  fireEvent.mouseDown(within(dialog).getByRole("button", { name: /Plan/ }));
  fireEvent.click((await screen.findAllByRole("option"))[0]);
  fireEvent.change(within(dialog).getByLabelText("Price (₦)"), {
    target: { value: "0" },
  });
  fireEvent.click(within(dialog).getByRole("button", { name: "Give plan" }));

  expect(
    await within(dialog).findByText(/already has People for some of these dates/)
  ).toBeInTheDocument();
  await waitFor(() =>
    expect(
      within(dialog).getByRole("button", { name: "Give plan" })
    ).toBeEnabled()
  );
});

it("says so when the organization does not exist", async () => {
  api.getCompanyPlan.mockRejectedValue(new HttpError("x", 404, {}));
  await renderPage();

  expect(
    await screen.findByText("We could not find this organization.")
  ).toBeInTheDocument();
});

describe("changing the plan's price", () => {
  const current = { ...subscription, nextPrice: null };
  const next = {
    priceModel: "flat" as const,
    amountKobo: 5000000,
    priceLabel: "₦50,000.00 per month",
    from: "2027-01-31T23:00:00.000Z",
  };
  const open = async () => {
    fireEvent.click(await screen.findByRole("button", { name: "Change price" }));

    return screen.findByRole("dialog");
  };

  it("counts today's employees, and sends the new price", async () => {
    api.getCompanyPlan.mockResolvedValue({
      data: view({ current, history: [current] }),
    });
    charges.getCompanyRequest.mockResolvedValue({
      data: { activeEmployees: 50 },
    });
    const changed = { ...current, nextPrice: next };
    api.changePrice.mockResolvedValue({
      data: view({ current: changed, history: [changed] }),
    });
    await renderPage();
    const dialog = await open();
    expect(
      await within(dialog).findByText("Before: ₦75,000.00 a month.")
    ).toBeInTheDocument();
    fireEvent.change(within(dialog).getByLabelText("Charged for People"), {
      target: { value: "flat" },
    });
    fireEvent.change(within(dialog).getByLabelText("Price in naira for People"), {
      target: { value: "50,000" },
    });
    expect(within(dialog).getByText("After: ₦50,000.00 a month.")).toBeInTheDocument();
    fireEvent.click(within(dialog).getByRole("button", { name: "Change price" }));

    await waitFor(() =>
      expect(api.changePrice).toHaveBeenCalledWith("c1", "s1", {
        priceModel: "flat",
        amountKobo: 5000000,
        startMonth: null,
        current: { priceModel: "per_employee", amountKobo: 150000 },
        next: null,
      })
    );
    await settle();
    expect(
      screen.getByText("₦50,000.00 per month from 1 February 2027")
    ).toBeInTheDocument();
  });

  it("can still change it when employees could not be counted", async () => {
    api.getCompanyPlan.mockResolvedValue({
      data: view({ current, history: [current] }),
    });
    charges.getCompanyRequest.mockRejectedValue(new Error("Network Error"));
    await renderPage();
    const dialog = await open();

    expect(
      await within(dialog).findByText(/^Before: Not known, as we could not count/)
    ).toBeInTheDocument();
    expect(within(dialog).getByRole("button", { name: "Change price" })).toBeEnabled();
  });

  it("takes back a coming price", async () => {
    const changed = { ...current, nextPrice: next };
    api.getCompanyPlan.mockResolvedValue({
      data: view({ current: changed, history: [changed] }),
    });
    api.takeBackPrice.mockResolvedValue({
      data: view({ current, history: [current] }),
    });
    await renderPage();
    fireEvent.click(await screen.findByRole("button", { name: /^Take back/ }));
    fireEvent.click(
      within(await screen.findByRole("dialog")).getByRole("button", {
        name: "Take back",
      })
    );

    await waitFor(() =>
      expect(api.takeBackPrice).toHaveBeenCalledWith("c1", "s1", {
        priceModel: "flat",
        amountKobo: 5000000,
        from: next.from,
      })
    );
    await settle();
    expect(screen.queryByText(/from 1 February 2027/)).toBeNull();
  });

  it("offers no change with an older server", async () => {
    api.getCompanyPlan.mockResolvedValue({ data: view() });
    await renderPage();
    await screen.findByRole("button", { name: "End plan" });
    expect(screen.queryByRole("button", { name: "Change price" })).toBeNull();
  });
});
