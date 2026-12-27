import NiceModal from "@ebay/nice-modal-react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { PropsWithChildren } from "react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { $api } from "../../helpers/api/api";
import HrRequestsPage from "./hr-requests.page";

jest.mock("../../helpers/api/api", () => ({
  $api: {
    hrSuiteRequests: { list: jest.fn(), count: jest.fn(), close: jest.fn() },
  },
}));
jest.mock("../../state/reducers/snackbar/snackbar.reducer", () => ({
  snackbar: jest.fn(),
}));
jest.mock("../../state/hooks", () => {
  const dispatch = jest.fn();

  return { useAppDispatch: () => dispatch };
});
jest.mock("../../hoc/with-auth.hoc/with-auth.hoc", () => ({
  WithAuth: (Page: unknown) => Page,
}));
jest.mock("../../layouts/dashboard.layout/dashboard.layout", () => ({
  DashboardLayout: ({ children }: PropsWithChildren<unknown>) => (
    <div>{children}</div>
  ),
}));

const api = $api.hrSuiteRequests as unknown as Record<string, jest.Mock>;
const waiting = {
  id: "r1",
  company: { id: "c1", name: "Acme Foods" },
  requestedBy: { name: "Ada Obi", email: "ada@example.com" },
  status: "waiting",
  features: ["claims", "leave"],
  requestedAt: "2026-12-26T09:00:00.000Z",
  answeredAt: null,
};
const show = () =>
  render(
    <MemoryRouter initialEntries={["/hr-requests"]}>
      <NiceModal.Provider>
        <Routes>
          <Route path="/hr-requests" element={<HrRequestsPage />} />
          <Route
            path="/companies/c1/hr-request"
            element={<p>Company request page</p>}
          />
        </Routes>
      </NiceModal.Provider>
    </MemoryRouter>,
  );
const choose = async (option: string) => {
  show();
  await screen.findByText("Acme Foods");
  fireEvent.click(screen.getByRole("button", { name: "Row actions" }));
  fireEvent.click(await screen.findByText(option));
};

describe("HR requests", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    api.list.mockResolvedValue({ data: [waiting] });
  });

  it("starts with the ones that are waiting, and filters", async () => {
    show();
    expect(await screen.findByText("Acme Foods")).toBeInTheDocument();
    expect(screen.getByText("December 26, 2026")).toBeInTheDocument();
    expect(api.list).toHaveBeenLastCalledWith("waiting");

    fireEvent.click(screen.getByRole("button", { name: "All" }));
    await waitFor(() => expect(api.list).toHaveBeenLastCalledWith(undefined));
  });

  it("says what each company asked for, and opens its request", async () => {
    show();
    expect(await screen.findByText("Claims and Leave")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Acme Foods" })).toHaveAttribute(
      "href",
      "/companies/c1/hr-request"
    );
  });

  it("opens the request from the row menu, and has no all-at-once switch", async () => {
    show();
    await screen.findByText("Acme Foods");
    fireEvent.click(screen.getByRole("button", { name: "Row actions" }));
    expect(await screen.findByText("Close")).toBeInTheDocument();
    expect(screen.queryByText("Switch on")).not.toBeInTheDocument();
    fireEvent.click(screen.getByText("Open request"));

    expect(await screen.findByText("Company request page")).toBeInTheDocument();
  });

  it("still lists a request from an older server", async () => {
    api.list.mockResolvedValue({ data: [{ ...waiting, features: undefined }] });
    show();
    expect(await screen.findByText("The HR Suite")).toBeInTheDocument();
  });

  it("closes one, and says when that failed", async () => {
    api.close.mockRejectedValue(new Error("Network Error"));
    await choose("Close");
    expect(
      await screen.findByText(
        /Nothing is switched on or off for Acme Foods\. We email everyone who asked/
      )
    ).toBeInTheDocument();
    fireEvent.click(
      await screen.findByRole("button", { name: "Close request" }),
    );
    expect(await screen.findByText("Request not closed")).toBeInTheDocument();
    expect(api.list).toHaveBeenCalledTimes(1);
  });
});
