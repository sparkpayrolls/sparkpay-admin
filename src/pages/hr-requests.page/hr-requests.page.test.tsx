import NiceModal from "@ebay/nice-modal-react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { PropsWithChildren } from "react";
import { $api } from "../../helpers/api/api";
import HrRequestsPage from "./hr-requests.page";

jest.mock("../../helpers/api/api", () => ({
  $api: {
    hrSuiteRequests: { list: jest.fn(), switchOn: jest.fn(), close: jest.fn() },
  },
}));
jest.mock("../../state/reducers/snackbar/snackbar.reducer", () => ({
  snackbar: jest.fn(),
}));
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
  requestedAt: "2026-12-26T09:00:00.000Z",
  answeredAt: null,
};
const choose = async (option: string) => {
  render(
    <NiceModal.Provider>
      <HrRequestsPage />
    </NiceModal.Provider>,
  );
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
    render(
      <NiceModal.Provider>
        <HrRequestsPage />
      </NiceModal.Provider>,
    );
    expect(await screen.findByText("Acme Foods")).toBeInTheDocument();
    expect(screen.getByText("December 26, 2026")).toBeInTheDocument();
    expect(api.list).toHaveBeenLastCalledWith("waiting");

    fireEvent.click(screen.getByRole("button", { name: "All" }));
    await waitFor(() => expect(api.list).toHaveBeenLastCalledWith(undefined));
  });

  it("switches it on only after it is confirmed", async () => {
    api.switchOn.mockResolvedValue({});
    await choose("Switch on");
    expect(
      await screen.findByText(/for Acme Foods, for its employees too/),
    ).toBeInTheDocument();
    expect(api.switchOn).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: "Switch on" }));
    await waitFor(() => expect(api.switchOn).toHaveBeenCalledWith("r1"));
    await waitFor(() => expect(api.list).toHaveBeenCalledTimes(2));
  });

  it("closes one, and says when that failed", async () => {
    api.close.mockRejectedValue(new Error("Network Error"));
    await choose("Close");
    fireEvent.click(
      await screen.findByRole("button", { name: "Close request" }),
    );
    expect(await screen.findByText("Request not closed")).toBeInTheDocument();
    expect(api.list).toHaveBeenCalledTimes(1);
  });
});
