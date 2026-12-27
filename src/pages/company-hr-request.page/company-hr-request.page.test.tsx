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
  CompanyHrRequest,
  HrAddon,
  HrFeatureState,
} from "../../helpers/api/modules/hr-charges/types";
import { startDay, startMonths } from "../../helpers/hr-charges/hr-charges";
import hrRequestCount from "../../state/reducers/hr-request-count/hr-request-count.reducer";
import userReducer from "../../state/reducers/user/user.reducer";
import { CompanyHrRequestView } from "./company-hr-request.page";

jest.mock("../../helpers/api/api", () => ({
  $api: {
    hrCharges: {
      getCompanyRequest: jest.fn(),
      addAddon: jest.fn(),
      endAddon: jest.fn(),
      changeAddonPrice: jest.fn(),
      takeBackAddonPrice: jest.fn(),
      getBills: jest.fn(),
    },
    hrSuiteRequests: { count: jest.fn(), decide: jest.fn() },
  },
}));

const api = $api.hrCharges as unknown as Record<string, jest.Mock>;
const requests = $api.hrSuiteRequests as unknown as Record<string, jest.Mock>;

const feature = (
  name: string,
  extra: Partial<HrFeatureState> = {}
): HrFeatureState => ({
  feature: name,
  isOn: false,
  inPlan: false,
  asked: false,
  needs: [],
  price: null,
  ...extra,
});
const waiting = {
  id: "r1",
  version: 3,
  status: "waiting" as const,
  features: ["claims", "documents"],
  note: "We start in May",
  requestedBy: { name: "Ada Obi", email: "ada@example.com" },
  requestedAt: "2027-04-10T09:00:00.000Z",
};
const claims = feature("claims", {
  asked: true,
  needs: ["approvals"],
  price: { priceModel: "per_employee", amountKobo: 20000 },
});
const view = (extra: Partial<CompanyHrRequest> = {}): CompanyHrRequest => ({
  company: { id: "c1", name: "Acme Foods" },
  activeEmployees: 50,
  request: waiting,
  current: null,
  addons: [],
  features: [
    claims,
    feature("documents", { asked: true }),
    feature("askHr", { price: { priceModel: "flat", amountKobo: 500000 } }),
    feature("loans"),
    feature("approvals"),
  ],
  ...extra,
});
const addon = (name: string): HrAddon => ({
  id: "a1",
  feature: name,
  priceModel: "flat",
  amountKobo: 100000,
  priceLabel: "₦1,000.00 per month",
  startDate: "2027-04-01T00:00:00.000Z",
  endDate: null,
  status: "active",
});

const show = async (data = view()) => {
  api.getCompanyRequest.mockResolvedValueOnce({ data });
  render(
    <Provider
      store={configureStore({
        reducer: { user: userReducer, hrRequestCount },
      })}
    >
      <MemoryRouter initialEntries={["/companies/c1/hr-request"]}>
        <Routes>
          <Route
            path="/companies/:companyId/hr-request"
            element={<CompanyHrRequestView />}
          />
        </Routes>
      </MemoryRouter>
    </Provider>
  );
  await screen.findByRole("heading", { name: "HR request: Acme Foods" });
  await screen.findByRole("table", { name: "HR bills" });
};
const group = (name: string) => screen.getByRole("group", { name });
const choose = (name: string, answer: "Switch on" | "Not now") =>
  fireEvent.click(within(group(name)).getByLabelText(answer));
const save = () =>
  fireEvent.click(screen.getByRole("button", { name: "Save answer" }));
const answered = () => screen.findByText(/This request has been answered/);

beforeEach(() => {
  jest.resetAllMocks();
  api.getCompanyRequest.mockResolvedValue({
    data: view({ request: { ...waiting, status: "switched_on" } }),
  });
  api.getBills.mockResolvedValue({ data: { bills: [], totals: {} } });
  requests.count.mockResolvedValue({ data: { waiting: 1 } });
});

describe("the request", () => {
  it("says who asked, what for, and what the company has", async () => {
    await show();

    expect(
      screen.getByText(
        "Ada Obi (ada@example.com) asked for Claims and Documents on April 10, 2027."
      )
    ).toBeInTheDocument();
    expect(screen.getByText("Note: We start in May")).toBeInTheDocument();
    expect(screen.getByText("50 employees active today.")).toBeInTheDocument();
    expect(screen.getByText("No HR plan.")).toBeInTheDocument();
    expect(api.getBills).toHaveBeenCalledWith({ companyId: "c1" });
  });

  it("fills in the default price, and works out the month and the total", async () => {
    await show();
    choose("Claims", "Switch on");

    const price = screen.getByLabelText("Price in naira for Claims");
    expect(price).toHaveValue("200");
    expect(
      screen.getByText("₦10,000.00 a month at today's 50 employees.")
    ).toBeInTheDocument();

    // this company pays less
    fireEvent.change(price, { target: { value: "150" } });
    choose("Documents", "Switch on");
    fireEvent.change(screen.getByLabelText("Charged for Documents"), {
      target: { value: "flat" },
    });
    fireEvent.change(screen.getByLabelText("Price in naira for Documents"), {
      target: { value: "2,500.50" },
    });
    expect(
      screen.getByText(/^Total to switch on: ₦10,000.50 a month/)
    ).toBeInTheDocument();
  });

  it("switches on only what was chosen, at the price on the screen", async () => {
    requests.decide.mockResolvedValue({});
    await show();
    choose("Claims", "Switch on");
    choose("Documents", "Not now");
    save();

    await waitFor(() =>
      expect(requests.decide).toHaveBeenCalledWith("r1", {
        version: 3,
        features: [
          {
            feature: "claims",
            on: true,
            priceModel: "per_employee",
            amountKobo: 20000,
          },
          { feature: "documents", on: false },
        ],
      })
    );
    expect(await answered()).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Save answer" })).toBeNull();
    // the menu's count follows
    expect(requests.count).toHaveBeenCalledTimes(2);
  });

  it("needs a choice for each feature, and a price where none is set", async () => {
    await show();
    choose("Documents", "Switch on");
    expect(
      screen.getByText(/No price is set for this feature/)
    ).toBeInTheDocument();
    save();

    expect(
      await screen.findByText("Some features still need a choice or a price.")
    ).toBeInTheDocument();
    expect(screen.getByText("Choose Switch on or Not now.")).toBeInTheDocument();
    expect(
      screen.getByText("Enter a price. Use 0 if it is free.")
    ).toBeInTheDocument();
    expect(requests.decide).not.toHaveBeenCalled();
  });

  it("warns when a feature needs one the company does not have", async () => {
    await show(
      view({ request: { ...waiting, features: ["claims", "approvals"] } })
    );
    choose("Claims", "Switch on");
    expect(
      screen.getByText(/Claims needs Approvals, which Acme Foods does not have/)
    ).toBeInTheDocument();

    // this same answer switches it on
    choose("Approvals", "Switch on");
    expect(screen.queryByText(/Claims needs Approvals/)).toBeNull();
  });

  it.each<[string, Partial<CompanyHrRequest>, RegExp]>([
    [
      "the plan covers",
      {
        current: {
          planName: "People",
          priceLabel: "₦1,000.00 per month",
          features: ["claims"],
        } as unknown as CompanyHrRequest["current"],
        features: [{ ...claims, needs: [], inPlan: true }],
      },
      /Covered by the People plan/,
    ],
    [
      "was added before",
      { addons: [addon("claims")] },
      /Already added at ₦1,000.00 per month/,
    ],
  ])("asks no price for a feature that %s", async (_what, extra, words) => {
    requests.decide.mockResolvedValue({});
    await show(view({ request: { ...waiting, features: ["claims"] }, ...extra }));
    choose("Claims", "Switch on");
    expect(screen.getByText(words)).toBeInTheDocument();
    expect(screen.queryByLabelText("Price in naira for Claims")).toBeNull();
    save();

    await waitFor(() =>
      expect(requests.decide).toHaveBeenCalledWith("r1", {
        version: 3,
        features: [{ feature: "claims", on: true }],
      })
    );
    await answered();
  });
});

it("keeps what a half-saved answer already switched on", async () => {
  requests.decide.mockResolvedValue({});
  // the save stopped after Claims
  await show(
    view({
      addons: [addon("claims")],
      features: [
        { ...claims, isOn: true, needs: [] },
        feature("documents", { asked: true }),
      ],
    })
  );
  expect(
    within(group("Claims")).getByText(/^On already.*It stays on\.$/)
  ).toBeInTheDocument();
  expect(within(group("Claims")).queryByRole("radio")).toBeNull();
  expect(screen.queryByText(/but switched off/)).toBeNull();
  choose("Documents", "Not now");
  save();

  await waitFor(() =>
    expect(requests.decide).toHaveBeenCalledWith("r1", {
      version: 3,
      features: [
        { feature: "claims", on: true },
        { feature: "documents", on: false },
      ],
    })
  );
  await answered();
});

describe("when someone else was faster", () => {
  const conflict = new HttpError("We could not complete this.", 409, {});

  it("loads features added in between, and keeps what was typed", async () => {
    await show();
    choose("Claims", "Switch on");
    const price = () => screen.getByLabelText("Price in naira for Claims");
    fireEvent.change(price(), { target: { value: "175" } });
    choose("Documents", "Not now");
    requests.decide.mockRejectedValueOnce(conflict).mockResolvedValue({});
    api.getCompanyRequest.mockResolvedValueOnce({
      data: view({
        request: {
          ...waiting,
          version: 4,
          features: ["claims", "documents", "askHr"],
        },
      }),
    });
    save();

    expect(
      await screen.findByText(/The company also asked for Ask HR/)
    ).toBeInTheDocument();
    expect(price()).toHaveValue("175");
    expect(within(group("Documents")).getByLabelText("Not now")).toBeChecked();
    expect(
      within(group("Ask HR")).getByLabelText("Switch on")
    ).not.toBeChecked();

    // the new one cannot be missed
    save();
    expect(
      await screen.findByText("Choose Switch on or Not now.")
    ).toBeInTheDocument();
    expect(requests.decide).toHaveBeenCalledTimes(1);
    choose("Ask HR", "Switch on");
    save();
    await waitFor(() =>
      expect(requests.decide).toHaveBeenLastCalledWith("r1", {
        version: 4,
        features: [
          {
            feature: "claims",
            on: true,
            priceModel: "per_employee",
            amountKobo: 17500,
          },
          { feature: "documents", on: false },
          { feature: "askHr", on: true, priceModel: "flat", amountKobo: 500000 },
        ],
      })
    );
    await answered();
  });

  it("says when a colleague already answered", async () => {
    await show();
    choose("Claims", "Not now");
    choose("Documents", "Not now");
    requests.decide.mockRejectedValue(conflict);
    save();

    expect(
      await screen.findByText("Someone has already answered this request.")
    ).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Save answer" })).toBeNull();
  });

  it("keeps the form when it was refused for another reason", async () => {
    await show();
    choose("Claims", "Switch on");
    choose("Documents", "Not now");
    requests.decide.mockRejectedValue(conflict);
    api.getCompanyRequest.mockResolvedValueOnce({ data: view() });
    save();

    expect(await screen.findByText("Answer not saved")).toBeInTheDocument();
    expect(within(group("Claims")).getByLabelText("Switch on")).toBeChecked();
  });
});

describe("without a request", () => {
  it("adds a feature at its usual price", async () => {
    api.addAddon.mockResolvedValue({});
    await show(view({ request: null }));
    expect(
      screen.getByText("Acme Foods has not asked for any HR feature.")
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Add a feature" }));
    const dialog = await screen.findByRole("dialog");
    const add = () =>
      fireEvent.click(
        within(dialog).getByRole("button", { name: "Add feature" })
      );
    add();
    expect(within(dialog).getByText("Choose a feature.")).toBeInTheDocument();
    fireEvent.change(within(dialog).getByLabelText("Feature"), {
      target: { value: "askHr" },
    });
    expect(
      within(dialog).getByText("₦5,000.00 a month at today's 50 employees.")
    ).toBeInTheDocument();
    add();

    await waitFor(() =>
      expect(api.addAddon).toHaveBeenCalledWith("c1", {
        feature: "askHr",
        priceModel: "flat",
        amountKobo: 500000,
      })
    );
    await waitFor(() => expect(api.getCompanyRequest).toHaveBeenCalledTimes(2));
  });

  it("does not offer what the plan or an added feature already gives", async () => {
    await show(
      view({
        request: null,
        addons: [addon("loans")],
        features: [
          feature("loans", { isOn: true }),
          feature("leave", { inPlan: true }),
          feature("askHr", { isOn: true }),
        ],
      })
    );
    fireEvent.click(screen.getByRole("button", { name: "Add a feature" }));
    const options = within(await screen.findByLabelText("Feature"))
      .getAllByRole("option")
      .map(({ textContent }) => textContent);

    expect(options).toEqual([
      "Choose a feature",
      "Ask HR (on already, not charged for)",
    ]);
  });

  it.each([
    [2, /has 2 staff loans still running/],
    // a server that does not say
    [undefined, /may have staff loans still running/],
  ])("ends loans only once %p running loans are decided", async (runningLoans, words) => {
    api.endAddon.mockResolvedValue({});
    await show(view({ request: null, addons: [addon("loans")], runningLoans }));
    fireEvent.click(screen.getByRole("button", { name: "End Staff Loans" }));
    const dialog = await screen.findByRole("dialog");
    const end = () =>
      fireEvent.click(
        within(dialog).getByRole("button", { name: "End feature" })
      );
    expect(within(dialog).getByText(words)).toBeInTheDocument();
    end();
    expect(within(dialog).getByText("Give a short reason.")).toBeInTheDocument();
    fireEvent.change(within(dialog).getByLabelText("Reason"), {
      target: { value: "They asked" },
    });
    end();
    expect(
      within(dialog).getByText(/Confirm you have decided/)
    ).toBeInTheDocument();
    expect(api.endAddon).not.toHaveBeenCalled();

    fireEvent.click(within(dialog).getByRole("checkbox"));
    end();
    await waitFor(() =>
      expect(api.endAddon).toHaveBeenCalledWith("c1", "a1", {
        reason: "They asked",
        confirmRunningLoans: true,
      })
    );
    await waitFor(() => expect(api.getCompanyRequest).toHaveBeenCalledTimes(2));
  });
});

describe("changing a price", () => {
  const perEmployee = {
    ...addon("claims"),
    priceModel: "per_employee" as const,
    amountKobo: 20000,
    priceLabel: "₦200.00 per employee per month",
    nextPrice: null,
  };
  const flat = { ...addon("claims"), nextPrice: null };
  const next = {
    priceModel: "per_employee" as const,
    amountKobo: 40000,
    priceLabel: "₦400.00 per employee per month",
    from: "2027-01-31T23:00:00.000Z",
  };
  /** What is sent back of it: `from` untouched, and no label. */
  const seen = {
    priceModel: "per_employee",
    amountKobo: 40000,
    from: "2027-01-31T23:00:00.000Z",
  };
  const later = {
    ...next,
    amountKobo: 50000,
    priceLabel: "₦500.00 per employee per month",
    from: "2027-02-28T23:00:00.000Z",
  };
  const moved = new HttpError(
    "The price changed since you opened this page. Refresh and look again.",
    409,
    {}
  );
  const having = (one: HrAddon) => view({ request: null, addons: [one] });
  const openDialog = async (one: HrAddon) => {
    await show(having(one));
    fireEvent.click(screen.getByRole("button", { name: "Change price: Claims" }));

    return screen.findByRole("dialog");
  };
  const type = (dialog: HTMLElement, amount: string) =>
    fireEvent.change(within(dialog).getByLabelText("Price in naira for Claims"), {
      target: { value: amount },
    });
  const send = (dialog: HTMLElement) =>
    fireEvent.click(within(dialog).getByRole("button", { name: "Change price" }));
  const reloaded = () =>
    waitFor(() => expect(api.getCompanyRequest).toHaveBeenCalledTimes(2));

  it("shows a month before and after per employee, and starts today", async () => {
    api.changeAddonPrice.mockResolvedValue({});
    const dialog = await openDialog(perEmployee);
    expect(
      within(dialog).getByText("Price now: ₦200.00 per employee per month")
    ).toBeInTheDocument();
    expect(within(dialog).getByText(/can open Payroll are emailed/)).toBeInTheDocument();
    type(dialog, "400");
    expect(within(dialog).getByText("Before: ₦10,000.00 a month.")).toBeInTheDocument();
    expect(within(dialog).getByText("After: ₦20,000.00 a month.")).toBeInTheDocument();
    send(dialog);

    await waitFor(() =>
      expect(api.changeAddonPrice).toHaveBeenCalledWith("c1", "a1", {
        priceModel: "per_employee",
        amountKobo: 40000,
        startMonth: null,
        current: { priceModel: "per_employee", amountKobo: 20000 },
        next: null,
      })
    );
    await reloaded();
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("does the same for a flat price, from the 1st of a coming month", async () => {
    api.changeAddonPrice.mockResolvedValue({});
    const dialog = await openDialog(flat);
    const month = startMonths(null)[1];
    type(dialog, "2,500");
    fireEvent.change(within(dialog).getByLabelText("Starts"), {
      target: { value: month },
    });
    expect(
      within(dialog).getByRole("option", { name: startDay(`${month}-01`) })
    ).toBeInTheDocument();
    expect(within(dialog).getByText("Before: ₦1,000.00 a month.")).toBeInTheDocument();
    expect(within(dialog).getByText("After: ₦2,500.00 a month.")).toBeInTheDocument();
    send(dialog);

    await waitFor(() =>
      expect(api.changeAddonPrice).toHaveBeenCalledWith("c1", "a1", {
        priceModel: "flat",
        amountKobo: 250000,
        startMonth: month,
        current: { priceModel: "flat", amountKobo: 100000 },
        next: null,
      })
    );
    await reloaded();
  });

  it("needs a price, and one that is new", async () => {
    const dialog = await openDialog(flat);
    send(dialog);
    expect(within(dialog).getByText("This is already the price.")).toBeInTheDocument();
    type(dialog, "");
    send(dialog);
    expect(
      within(dialog).getByText("Enter a price. Use 0 if it is free.")
    ).toBeInTheDocument();
    expect(api.changeAddonPrice).not.toHaveBeenCalled();
  });

  it("loads the price again when it moved, and keeps what was typed", async () => {
    const dialog = await openDialog(perEmployee);
    const month = startMonths(null)[0];
    type(dialog, "400");
    fireEvent.change(within(dialog).getByLabelText("Starts"), {
      target: { value: month },
    });
    api.changeAddonPrice
      .mockRejectedValueOnce(
        new HttpError(
          "The price changed since you opened this page. Refresh and look again.",
          409,
          {}
        )
      )
      .mockResolvedValue({});
    api.getCompanyRequest.mockResolvedValueOnce({
      data: having({
        ...perEmployee,
        amountKobo: 30000,
        priceLabel: "₦300.00 per employee per month",
      }),
    });
    send(dialog);

    expect(
      await within(dialog).findByText(/The price changed since you opened this page/)
    ).toBeInTheDocument();
    expect(
      within(dialog).getByText("Price now: ₦300.00 per employee per month")
    ).toBeInTheDocument();
    expect(within(dialog).getByText("Before: ₦15,000.00 a month.")).toBeInTheDocument();
    expect(within(dialog).getByLabelText("Price in naira for Claims")).toHaveValue(
      "400"
    );
    expect(within(dialog).getByLabelText("Starts")).toHaveValue(month);

    send(dialog);
    await waitFor(() =>
      expect(api.changeAddonPrice).toHaveBeenLastCalledWith("c1", "a1", {
        priceModel: "per_employee",
        amountKobo: 40000,
        startMonth: month,
        current: { priceModel: "per_employee", amountKobo: 30000 },
        next: null,
      })
    );
    await waitFor(() => expect(api.getCompanyRequest).toHaveBeenCalledTimes(3));
  });

  it("shows a coming price, says a new change replaces it, and takes it back", async () => {
    api.takeBackAddonPrice.mockResolvedValue({});
    let dialog = await openDialog({ ...perEmployee, nextPrice: next });
    expect(
      screen.getByText("₦400.00 per employee per month from 1 February 2027")
    ).toBeInTheDocument();
    expect(within(dialog).getByText(/Saving replaces that change/)).toBeInTheDocument();
    fireEvent.click(within(dialog).getByRole("button", { name: "Go back" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());

    fireEvent.click(screen.getByRole("button", { name: /^Take back/ }));
    dialog = await screen.findByRole("dialog");
    expect(
      within(dialog).getByText(/The price stays ₦200.00 per employee per month/)
    ).toBeInTheDocument();
    expect(api.takeBackAddonPrice).not.toHaveBeenCalled();
    fireEvent.click(within(dialog).getByRole("button", { name: "Take back" }));

    await waitFor(() =>
      expect(api.takeBackAddonPrice).toHaveBeenCalledWith("c1", "a1", seen)
    );
    await reloaded();
  });

  it("says why a price could not be taken back, once it has started", async () => {
    await show(having({ ...perEmployee, nextPrice: next }));
    api.takeBackAddonPrice.mockRejectedValue(
      new HttpError(
        "There is no coming price to take back. Refresh to see the price now.",
        409,
        {}
      )
    );
    api.getCompanyRequest.mockResolvedValueOnce({ data: having(perEmployee) });
    fireEvent.click(screen.getByRole("button", { name: /^Take back/ }));
    const dialog = await screen.findByRole("dialog");
    fireEvent.click(within(dialog).getByRole("button", { name: "Take back" }));

    expect(
      await within(dialog).findByText(/There is no coming price to take back/)
    ).toBeInTheDocument();
    expect(screen.queryByText(/from 1 February 2027$/)).toBeNull();
    // nothing is left to take back
    expect(
      within(dialog).getByText(
        "No new price is coming. The price is ₦200.00 per employee per month."
      )
    ).toBeInTheDocument();
    expect(
      within(dialog).queryByRole("button", { name: "Take back" })
    ).toBeNull();
  });

  it("asks again before it takes back a colleague's coming price", async () => {
    await show(having({ ...perEmployee, nextPrice: next }));
    api.takeBackAddonPrice.mockRejectedValueOnce(moved).mockResolvedValue({});
    api.getCompanyRequest.mockResolvedValueOnce({
      data: having({ ...perEmployee, nextPrice: later }),
    });
    fireEvent.click(screen.getByRole("button", { name: /^Take back/ }));
    const dialog = await screen.findByRole("dialog");
    fireEvent.click(within(dialog).getByRole("button", { name: "Take back" }));

    expect(
      await within(dialog).findByText(/The price changed since you opened/)
    ).toBeInTheDocument();
    expect(
      within(dialog).getByText(
        /^₦500.00 per employee per month will not start on 1 March 2027/
      )
    ).toBeInTheDocument();
    expect(api.takeBackAddonPrice).toHaveBeenCalledTimes(1);
    expect(api.takeBackAddonPrice).toHaveBeenCalledWith("c1", "a1", seen);

    fireEvent.click(within(dialog).getByRole("button", { name: "Take back" }));
    await waitFor(() =>
      expect(api.takeBackAddonPrice).toHaveBeenLastCalledWith("c1", "a1", {
        priceModel: "per_employee",
        amountKobo: 50000,
        from: later.from,
      })
    );
    await waitFor(() => expect(api.getCompanyRequest).toHaveBeenCalledTimes(3));
  });

  it("does not replace a coming price that staff have not seen", async () => {
    const dialog = await openDialog({ ...perEmployee, nextPrice: next });
    type(dialog, "350");
    api.changeAddonPrice.mockRejectedValueOnce(moved).mockResolvedValue({});
    api.getCompanyRequest.mockResolvedValueOnce({
      data: having({ ...perEmployee, nextPrice: later }),
    });
    send(dialog);

    expect(
      await within(dialog).findByText(
        /₦500.00 per employee per month is set to start on 1 March 2027/
      )
    ).toBeInTheDocument();
    expect(api.changeAddonPrice).toHaveBeenCalledWith(
      "c1",
      "a1",
      expect.objectContaining({ next: seen })
    );
    expect(
      within(dialog).getByLabelText("Price in naira for Claims")
    ).toHaveValue("350");
    await waitFor(() =>
      expect(
        within(dialog).getByRole("button", { name: "Change price" })
      ).toBeEnabled()
    );

    send(dialog);
    await waitFor(() =>
      expect(api.changeAddonPrice).toHaveBeenLastCalledWith(
        "c1",
        "a1",
        expect.objectContaining({
          amountKobo: 35000,
          next: {
            priceModel: "per_employee",
            amountKobo: 50000,
            from: later.from,
          },
        })
      )
    );
    await waitFor(() => expect(api.getCompanyRequest).toHaveBeenCalledTimes(3));
  });

  it.each<[string, HrAddon]>([
    ["with an older server", addon("claims")],
    ["for one that ended", { ...perEmployee, status: "ended" }],
  ])("offers no change %s", async (_when, one) => {
    await show(having(one));
    expect(screen.getByRole("table", { name: "Added features" })).toHaveTextContent(
      one.priceLabel
    );
    expect(screen.queryByRole("button", { name: /^Change price/ })).toBeNull();
    expect(screen.queryByRole("button", { name: /^Take back/ })).toBeNull();
  });
});
