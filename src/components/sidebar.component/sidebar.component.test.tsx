import { configureStore } from "@reduxjs/toolkit";
import { render, screen, waitFor } from "@testing-library/react";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router-dom";
import { $api } from "../../helpers/api/api";
import hrRequestCount from "../../state/reducers/hr-request-count/hr-request-count.reducer";
import { SideBar } from "./sidebar.component";

jest.mock("../../helpers/api/api", () => ({
  $api: { hrSuiteRequests: { count: jest.fn() } },
}));

const count = $api.hrSuiteRequests.count as jest.Mock;
const show = () =>
  render(
    <Provider
      store={configureStore({
        reducer: { hrRequestCount },
        preloadedState: { hrRequestCount: 9 },
      })}
    >
      <MemoryRouter>
        <SideBar />
      </MemoryRouter>
    </Provider>
  );

beforeEach(() => {
  count.mockResolvedValue({ data: { waiting: 2 } });
});

it("gives every menu item its own icon", async () => {
  show();
  // an svg file is drawn as its file name in tests, SparkPay's icons as paths
  const icons = screen
    .getAllByRole("link")
    .map((link) => link.innerHTML.match(/<svg.*<\/svg>/)?.[0]);

  expect(icons).toHaveLength(13);
  expect(new Set(icons).size).toBe(13);
  expect(icons).not.toContain(undefined);
  expect(await screen.findByLabelText("2 waiting")).toBeInTheDocument();
});

it("counts the companies that wait, beside HR Requests", async () => {
  show();

  expect(
    await screen.findByRole("link", { name: /HR Requests 2 waiting/ })
  ).toHaveAttribute("href", "/hr-requests");
});

it.each([
  ["nobody waits", () => count.mockResolvedValue({ data: { waiting: 0 } })],
  ["the count fails", () => count.mockRejectedValue(new Error("Network Error"))],
  ["the server is older", () => count.mockResolvedValue({ data: [] })],
])("shows no count when %s", async (_when, answer) => {
  answer();
  show();

  await waitFor(() =>
    expect(screen.queryByLabelText(/waiting/)).not.toBeInTheDocument()
  );
});
