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
import { LoanFeeView } from "./loan-fee.page";

jest.mock("../../helpers/api/api", () => ({
  $api: { hrCharges: { getLoanFee: jest.fn(), setLoanFee: jest.fn() } },
}));

const api = $api.hrCharges as unknown as Record<string, jest.Mock>;
const fee = { feeKobo: 25000, maxKobo: 1000000, changes: [] };
const changed = {
  ...fee,
  feeKobo: 0,
  changes: [
    {
      id: "c1",
      changedBy: "Bola Staff",
      beforeKobo: 25000,
      afterKobo: 0,
      createdAt: "2027-01-05T10:00:00.000Z",
    },
  ],
};

const show = () =>
  render(
    <Provider store={configureStore({ reducer: { user: userReducer } })}>
      <MemoryRouter>
        <LoanFeeView />
      </MemoryRouter>
    </Provider>
  );
const save = (amount: string) => {
  fireEvent.change(screen.getByLabelText("Fee in naira"), {
    target: { value: amount },
  });
  fireEvent.click(screen.getByRole("button", { name: "Save fee" }));
};

beforeEach(() => {
  jest.resetAllMocks();
  api.getLoanFee.mockResolvedValue({ data: fee });
});

it("shows the fee, saves a new one and keeps the history", async () => {
  api.setLoanFee.mockResolvedValue({ data: changed });
  show();
  expect(await screen.findByLabelText("Fee in naira")).toHaveValue("250");
  expect(screen.getByText("No changes yet.")).toBeInTheDocument();
  save("0");

  const history = screen.getByRole("table", { name: "Change history" });
  expect(await within(history).findByText("Free")).toBeInTheDocument();
  expect(within(history).getByText("₦250.00")).toBeInTheDocument();
  expect(within(history).getByText("Bola Staff")).toBeInTheDocument();
  expect(api.setLoanFee).toHaveBeenCalledWith(0);
});

it("does not send an empty fee or one above the most", async () => {
  show();
  await screen.findByLabelText("Fee in naira");
  save("");
  expect(screen.queryByText("0 means free.")).not.toBeInTheDocument();
  save("10,000.01");
  expect(screen.getByText("The most is ₦10,000.00.")).toBeInTheDocument();
  expect(api.setLoanFee).not.toHaveBeenCalled();
});

it("says when it did not load or save", async () => {
  api.getLoanFee.mockRejectedValueOnce(new HttpError("Try later.", 500, {}));
  show();
  fireEvent.click(await screen.findByRole("button", { name: "Try again" }));
  await screen.findByLabelText("Fee in naira");

  api.setLoanFee.mockRejectedValue(new HttpError("Try later.", 500, {}));
  save("300");
  expect(
    await screen.findByText("Loan transfer fee not saved. Try later.")
  ).toBeInTheDocument();
  await waitFor(() =>
    expect(screen.getByLabelText("Fee in naira")).toHaveValue("300")
  );
});
