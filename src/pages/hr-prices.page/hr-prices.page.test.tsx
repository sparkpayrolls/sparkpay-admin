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
import { HttpError } from "../../helpers/api/modules/base/http.error";
import userReducer from "../../state/reducers/user/user.reducer";
import { HrPricesView } from "./hr-prices.page";

jest.mock("../../helpers/api/api", () => ({
  $api: { hrCharges: { getPrices: jest.fn(), setPrice: jest.fn() } },
}));

const api = $api.hrCharges as unknown as Record<string, jest.Mock>;
const perEmployee = { priceModel: "per_employee", amountKobo: 20050 };

const show = async () => {
  render(
    <Provider store={configureStore({ reducer: { user: userReducer } })}>
      <MemoryRouter>
        <HrPricesView />
      </MemoryRouter>
    </Provider>
  );
  await screen.findByRole("table", { name: "HR prices" });
};
const row = (name: string) =>
  within(screen.getByRole("table", { name: "HR prices" })).getByRole("row", {
    name: new RegExp(`^${name} `),
  });

beforeEach(() => {
  jest.resetAllMocks();
  api.getPrices.mockResolvedValue({
    data: {
      prices: [
        { feature: "claims", price: perEmployee },
        { feature: "leave", price: null },
        { feature: "askHr", price: { priceModel: "flat", amountKobo: 0 } },
      ],
      changes: [
        {
          id: "h1",
          feature: "claims",
          changedBy: "Bola Staff",
          before: null,
          after: perEmployee,
          createdAt: "2027-01-05T10:00:00.000Z",
        },
      ],
    },
  });
});

it("shows each price, and never calls a missing one free", async () => {
  await show();

  expect(row("Claims")).toHaveTextContent("₦200.50 per employee per month");
  expect(
    screen.getByRole("link", { name: "Change the loan transfer fee" })
  ).toHaveAttribute("href", "/loan-fee");
  expect(row("Leave")).toHaveTextContent("No price set");
  expect(row("Leave")).not.toHaveTextContent("Clear");
  expect(row("Ask HR")).toHaveTextContent("Free");
  const history = screen.getByRole("table", { name: "Change history" });
  expect(within(history).getByText(/January 5, 2027/)).toBeInTheDocument();
  expect(within(history).getByText("No price set")).toBeInTheDocument();
  expect(within(history).getByText("Bola Staff")).toBeInTheDocument();
});

it("sets a price only once one is typed", async () => {
  api.setPrice.mockResolvedValue({});
  await show();
  fireEvent.click(screen.getByRole("button", { name: "Set price: Leave" }));
  const amount = await screen.findByLabelText("Price in naira for Leave");
  expect(amount).toHaveValue("");
  fireEvent.click(screen.getByRole("button", { name: "Save price" }));
  expect(
    screen.getByText("Enter a price. Use 0 if it is free.")
  ).toBeInTheDocument();
  expect(api.setPrice).not.toHaveBeenCalled();

  fireEvent.change(amount, { target: { value: "1,500.5" } });
  fireEvent.change(screen.getByLabelText("Charged for Leave"), {
    target: { value: "flat" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Save price" }));

  await waitFor(() =>
    expect(api.setPrice).toHaveBeenCalledWith("leave", {
      priceModel: "flat",
      amountKobo: 150050,
    })
  );
  await waitFor(() => expect(api.getPrices).toHaveBeenCalledTimes(2));
});

it("clears a price after it is confirmed, and keeps the form when it fails", async () => {
  api.setPrice.mockRejectedValueOnce(new HttpError("Try later.", 500, {}));
  await show();
  fireEvent.click(screen.getByRole("button", { name: "Clear: Claims" }));
  expect(api.setPrice).not.toHaveBeenCalled();
  fireEvent.click(await screen.findByRole("button", { name: "Clear price" }));
  expect(
    await screen.findByText("Price not cleared. Try later.")
  ).toBeInTheDocument();

  api.setPrice.mockResolvedValue({});
  fireEvent.click(screen.getByRole("button", { name: "Clear price" }));
  await waitFor(() =>
    expect(api.setPrice).toHaveBeenLastCalledWith("claims", {
      amountKobo: null,
    })
  );
  await waitFor(() => expect(api.getPrices).toHaveBeenCalledTimes(2));
});

it("says when the prices did not load, and tries again", async () => {
  api.getPrices.mockRejectedValueOnce(new HttpError("Try later.", 500, {}));
  render(
    <Provider store={configureStore({ reducer: { user: userReducer } })}>
      <MemoryRouter>
        <HrPricesView />
      </MemoryRouter>
    </Provider>
  );
  fireEvent.click(await screen.findByRole("button", { name: "Try again" }));

  expect(
    await screen.findByRole("table", { name: "HR prices" })
  ).toBeInTheDocument();
});
