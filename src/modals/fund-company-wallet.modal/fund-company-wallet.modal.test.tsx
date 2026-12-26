import NiceModal from "@ebay/nice-modal-react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { $api } from "../../helpers/api/api";
import { HttpError } from "../../helpers/api/modules/base/http.error";
import { ERROR_TEXT } from "../../helpers/api/modules/base/plain-error";
import { FundCompanyWalletModal } from "./fund-company-wallet.modal";

jest.mock("../../helpers/api/api", () => ({
  $api: { companyWallet: { fundCompanyWallet: jest.fn() } },
}));

it("does not invite a second try when funding got no clear answer", async () => {
  ($api.companyWallet.fundCompanyWallet as jest.Mock).mockRejectedValue(
    new HttpError(ERROR_TEXT.unclear, 0, {}, ERROR_TEXT.unclearTitle)
  );
  render(
    <NiceModal.Provider>
      <span />
    </NiceModal.Provider>
  );
  act(() => {
    NiceModal.show(FundCompanyWalletModal, {
      companyId: "c-1",
      companyName: "Test Foods",
      companyWalletBalance: 0,
    });
  });
  fireEvent.change(await screen.findByLabelText("Amount (₦)"), {
    target: { value: "5000" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Fund Wallet" }));

  expect(await screen.findByText(ERROR_TEXT.unclearTitle)).toBeInTheDocument();
  expect(screen.getByText(ERROR_TEXT.unclear)).toBeInTheDocument();
  expect(screen.queryByText(/not funded/i)).not.toBeInTheDocument();
});
