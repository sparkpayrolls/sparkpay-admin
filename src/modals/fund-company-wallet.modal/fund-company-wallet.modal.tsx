import NiceModal from "@ebay/nice-modal-react";
import { ModalLayout } from "../../layouts/modal.layout/modal.layout";
import { PanelDetails } from "../../layouts/modal.layout/panel-details";
import { FundCompanyWalletModalProps } from "./types";
import { AppButton } from "../../components/button.component/button.component";
import { FormError } from "../../components/form-error.component/form-error.component";
import { AppTextField } from "../../components/text-field.component/text-field.component";
import { Typography, Box } from "@mui/material";
import { useState } from "react";
import { snackbar } from "../../state/reducers/snackbar/snackbar.reducer";
import { $api } from "../../helpers/api/api";
import { describeError, Failure } from "../../helpers/errors/notify-error";

export const FundCompanyWalletModal = NiceModal.create(
  (props: FundCompanyWalletModalProps) => {
    const [amount, setAmount] = useState<string>("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [failure, setFailure] = useState<Failure | null>(null);

    const handleSubmit = async (modal: any) => {
      if (!amount || parseFloat(amount) <= 0) {
        setError("Enter an amount greater than 0.");
        return;
      }

      setIsSubmitting(true);
      setError(null);
      setFailure(null);

      try {
        await $api.companyWallet.fundCompanyWallet({
          companyId: props.companyId,
          amount: parseFloat(amount),
        });

        snackbar({
          open: true,
          message: `Successfully funded ${
            props.companyName
          } wallet with ₦${parseFloat(amount).toLocaleString()}`,
          anchorOrigin: {
            vertical: "bottom",
            horizontal: "center",
          },
        });

        modal.resolve();
        setTimeout(modal.hide.bind(modal), 5);
        setTimeout(modal.remove.bind(modal), 200);
      } catch (error) {
        setFailure(describeError(error, "Wallet not funded"));
      } finally {
        setIsSubmitting(false);
      }
    };

    const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = e.target.value;
      // Only allow numbers and decimal points
      if (/^\d*\.?\d*$/.test(value) || value === "") {
        setAmount(value);
        setError(null);
        setFailure(null);
      }
    };

    return (
      <ModalLayout title="Fund Company Wallet">
        {(modal) => (
          <>
            <PanelDetails
              items={[
                ["Company", props.companyName],
                [
                  "Current Balance",
                  `₦${props.companyWalletBalance.toLocaleString()}`,
                ],
              ]}
            />

            <AppTextField
              fullWidth
              label="Amount (₦)"
              type="text"
              value={amount}
              onChange={handleAmountChange}
              placeholder="Enter amount to fund"
              error={!!error}
              helperText={
                error ||
                "Enter the amount you want to add to the company wallet"
              }
              sx={{ mb: 3 }}
              disabled={isSubmitting}
            />

            <Box sx={{ mb: failure ? 3 : 0 }}>
              <FormError error={failure} onClick={() => setFailure(null)} />
            </Box>

            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              New balance after funding: ₦
              {(
                props.companyWalletBalance + (parseFloat(amount) || 0)
              ).toLocaleString()}
            </Typography>
            <AppButton
              fullWidth
              variant="contained"
              onClick={() => handleSubmit(modal)}
              disabled={!amount || parseFloat(amount) <= 0 || isSubmitting}
              loading={isSubmitting}
            >
              Fund Wallet
            </AppButton>
          </>
        )}
      </ModalLayout>
    );
  }
);
