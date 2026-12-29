import { configureStore } from "@reduxjs/toolkit";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { Provider } from "react-redux";
import { BrowserRouter, Link, Route, Routes } from "react-router-dom";
import { FreshPerAddress } from "../../hoc/fresh-per-address.hoc/fresh-per-address.hoc";
import { getPayrolls } from "../../state/reducers/payrolls/payroll.reducer";
import { usePayrollsPageContext } from "./hooks";

jest.mock("../../helpers/api/api", () => ({ $api: {} }));
jest.mock("../../state/reducers/payrolls/payroll.reducer", () => ({
  getPayrolls: jest.fn(),
}));

const List = () => {
  const { filterFormContext } = usePayrollsPageContext();

  return (
    <form onSubmit={filterFormContext.handleSubmit}>
      <button type="button" onClick={filterFormContext.reset}>
        Reset
      </button>
      <button type="submit">Apply Filter</button>
    </form>
  );
};
const lastStatus = () =>
  (getPayrolls as jest.Mock).mock.calls.slice(-1)[0][1].status;

beforeEach(() => {
  (getPayrolls as jest.Mock).mockResolvedValue(undefined);
});
const openFromLink = async () => {
  window.history.pushState({}, "", "/payrolls?status=paused");
  render(
    <Provider store={configureStore({ reducer: { payrolls: () => ({}) } })}>
      <BrowserRouter>
        <Link to="/payrolls">Payrolls</Link>
        <Routes>
          <Route
            path="/payrolls"
            element={
              <FreshPerAddress>
                <List />
              </FreshPerAddress>
            }
          />
        </Routes>
      </BrowserRouter>
    </Provider>
  );
  await waitFor(() => expect(lastStatus()).toEqual(["paused"]));
};

it("Reset clears the filter that came with the link", async () => {
  await openFromLink();
  fireEvent.click(screen.getByRole("button", { name: "Reset" }));
  fireEvent.click(screen.getByRole("button", { name: "Apply Filter" }));

  await waitFor(() => expect(lastStatus()).toEqual([]));
});

it("so does the menu", async () => {
  await openFromLink();
  fireEvent.click(screen.getByRole("link", { name: "Payrolls" }));

  await waitFor(() => expect(lastStatus()).toEqual([]));
});
