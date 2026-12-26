import NiceModal from "@ebay/nice-modal-react";
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { FundCompanyWalletModal } from "../../modals/fund-company-wallet.modal/fund-company-wallet.modal";

jest.mock("../../helpers/api/api", () => ({ $api: {} }));

const open = (companyName: string) =>
  act(() => {
    NiceModal.show(FundCompanyWalletModal, {
      companyId: companyName,
      companyName,
      companyWalletBalance: 1000,
    });
  });

it("forgets an amount typed for one company when the panel is closed", async () => {
  render(<NiceModal.Provider>page</NiceModal.Provider>);

  open("Acme");
  fireEvent.change(screen.getByLabelText(/^Amount/), {
    target: { value: "7777" },
  });
  expect(screen.getByText(/New balance after funding: ₦8,777/)).toBeVisible();
  fireEvent.click(screen.getByRole("button", { name: "Close" }));
  await waitFor(() =>
    expect(screen.queryByText("Acme")).not.toBeInTheDocument()
  );

  open("Bravo");
  expect(screen.getByText("Bravo")).toBeInTheDocument();
  expect(screen.getByLabelText(/^Amount/)).toHaveValue("");
});
