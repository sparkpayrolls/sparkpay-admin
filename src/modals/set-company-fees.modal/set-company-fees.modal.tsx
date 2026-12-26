import NiceModal from "@ebay/nice-modal-react";
import {
  Alert,
  Box,
  Button,
  Checkbox,
  Chip,
  CircularProgress,
  Divider,
  FormControlLabel,
  Paper,
  Typography,
} from "@mui/material";
import moment from "moment";
import { useCallback, useEffect, useMemo, useState } from "react";
import { AppButton } from "../../components/button.component/button.component";
import { FlexBox } from "../../components/flexbox/flexbox.component";
import { AppTextField } from "../../components/text-field.component/text-field.component";
import { $api } from "../../helpers/api/api";
import { HttpError } from "../../helpers/api/modules/base/http.error";
import {
  CompanyFeeChange,
  CompanyFees,
  FeeKey,
} from "../../helpers/api/modules/company/types";
import { ModalLayout } from "../../layouts/modal.layout/modal.layout";
import { snackbar } from "../../state/reducers/snackbar/snackbar.reducer";
import {
  FEE_CHARGED,
  FEE_KEYS,
  FEE_LABELS,
  FeeInputs,
  LARGE_FEE_MULTIPLIER,
  changeSummary,
  changedFees,
  describeStored,
  effectiveAmounts,
  exampleTotal,
  initialInputs,
  naira,
  validateInput,
} from "./fees";
import { SetCompanyFeesModalProps } from "./types";

const LOAD_FAILED =
  "We could not load the fees. Check your connection and try again.";
const SAVE_FAILED =
  "Something went wrong on our side. Try again in a few minutes.";
const CONFLICT =
  "Someone else changed these fees after you opened this form. The new amounts are shown below. Check them and save again if you still need to.";
const NO_ACCESS = "You do not have access to do this.";

/** Safe wording for a failed save; never shows a raw server message. */
const saveErrorMessage = (error: unknown) => {
  if (error instanceof HttpError) {
    if (error.status === 0) {
      return "We could not reach SparkPay. Check your connection and try again.";
    }
    if (error.status === 401 || error.status === 403) {
      return NO_ACCESS;
    }
    if (error.status === 404) {
      return "We could not find this organization. It may have been deleted.";
    }
  }

  return SAVE_FAILED;
};

export const SetCompanyFeesModal = NiceModal.create(
  (props: SetCompanyFeesModalProps) => {
    const [fees, setFees] = useState<CompanyFees | null>(null);
    const [history, setHistory] = useState<CompanyFeeChange[]>([]);
    const [inputs, setInputs] = useState<FeeInputs | null>(null);
    const [reason, setReason] = useState("");
    const [loadError, setLoadError] = useState<string | null>(null);
    const [formError, setFormError] = useState<string | null>(null);
    const [fieldErrors, setFieldErrors] = useState<
      Partial<Record<FeeKey | "reason", string>>
    >({});
    const [reviewing, setReviewing] = useState(false);
    const [largeConfirmed, setLargeConfirmed] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const load = useCallback(async () => {
      setLoadError(null);
      try {
        const [{ data }, { data: changes }] = await Promise.all([
          $api.company.getCompanyFees(props.companyId),
          $api.company.getCompanyFeeHistory(props.companyId),
        ]);
        setFees(data);
        setInputs(initialInputs(data));
        setHistory(changes);
        setReviewing(false);
        setLargeConfirmed(false);
        setFieldErrors({});

        return data;
      } catch (error) {
        setLoadError(
          error instanceof HttpError && [401, 403].includes(error.status)
            ? NO_ACCESS
            : LOAD_FAILED
        );

        return null;
      }
    }, [props.companyId]);

    useEffect(() => {
      load();
    }, [load]);

    const changes = useMemo(
      () => (fees && inputs ? changedFees(fees, inputs) : []),
      [fees, inputs]
    );
    const largeChanges = changes.filter((change) => change.isLarge);
    const example =
      fees && inputs
        ? exampleTotal(effectiveAmounts(fees, inputs), fees.activeEmployeeCount)
        : 0;

    const setInput = (key: FeeKey, value: string | null) => {
      if (value !== null && !/^\d*\.?\d{0,2}$/.test(value)) {
        return;
      }
      setInputs((current) =>
        current ? { ...current, [key]: value } : current
      );
      setFieldErrors((current) => ({ ...current, [key]: undefined }));
      setFormError(null);
      setReviewing(false);
      setLargeConfirmed(false);
    };

    const review = () => {
      if (!inputs) {
        return;
      }
      const errors: Partial<Record<FeeKey | "reason", string>> = {};
      FEE_KEYS.forEach((key) => {
        const message = validateInput(inputs[key]);
        if (message) {
          errors[key] = message;
        }
      });
      if (!reason.trim()) {
        errors.reason = "Give a short reason for the change.";
      }
      setFieldErrors(errors);
      if (Object.keys(errors).length) {
        return;
      }
      if (!changes.length) {
        setFormError("Change at least one fee before saving.");
        return;
      }
      setReviewing(true);
    };

    const save = async (modal: any) => {
      if (!fees) {
        return;
      }
      setIsSubmitting(true);
      setFormError(null);
      try {
        await $api.company.updateCompanyFees(props.companyId, {
          ...Object.fromEntries(
            changes.map((change) => [change.key, change.stored])
          ),
          reason: reason.trim(),
          version: fees.version,
          ...(largeChanges.length ? { confirmLargeAmounts: true } : {}),
        });

        snackbar({
          open: true,
          message: `Fees saved for ${props.companyName}`,
          anchorOrigin: { vertical: "bottom", horizontal: "center" },
        });
        modal.resolve();
        setTimeout(modal.hide.bind(modal), 5);
        setTimeout(modal.remove.bind(modal), 200);
      } catch (error) {
        if (error instanceof HttpError && error.status === 409) {
          await load();
          setFormError(CONFLICT);
        } else if (error instanceof HttpError && error.status === 422) {
          const serverErrors = error.errors as Record<string, string>;
          const known = FEE_KEYS.filter((key) => serverErrors?.[key]);
          setReviewing(false);
          if (known.length) {
            setFieldErrors(
              Object.fromEntries(known.map((key) => [key, serverErrors[key]]))
            );
          } else {
            setFormError(
              "These fees were not saved. Check the amounts and the reason, then try again."
            );
          }
        } else {
          setFormError(saveErrorMessage(error));
        }
      } finally {
        setIsSubmitting(false);
      }
    };

    return (
      <ModalLayout title="Set fees">
        {(modal) => (
          <Box>
            <Typography variant="h6" gutterBottom>
              {props.companyName}
            </Typography>

            {loadError && (
              <Alert
                severity="error"
                role="alert"
                sx={{ mb: 3 }}
                action={
                  <Button color="inherit" size="small" onClick={load}>
                    Try again
                  </Button>
                }
              >
                {loadError}
              </Alert>
            )}

            {!fees && !loadError && (
              <FlexBox display="flex" justifyContent="center" sx={{ p: 4 }}>
                <CircularProgress aria-label="Loading fees" />
              </FlexBox>
            )}

            {fees && inputs && (
              <>
                <Alert severity="info" sx={{ mb: 3 }}>
                  New fees apply to payrolls created from now on. Payrolls
                  already created keep the fee they had.
                </Alert>

                <Paper variant="outlined" sx={{ p: 2.5, mb: 3 }}>
                  {FEE_KEYS.map((key) => {
                    const fee = fees.fees[key];
                    const isDefault = inputs[key] === null;

                    return (
                      <Box key={key} sx={{ mb: 3 }}>
                        <FlexBox
                          display="flex"
                          justifyContent="space-between"
                          alignItems="center"
                          sx={{ mb: 1 }}
                        >
                          <Typography variant="subtitle1">
                            {FEE_LABELS[key]}
                          </Typography>
                          <Chip
                            size="small"
                            label={isDefault ? "Default" : "Custom"}
                            color={isDefault ? "default" : "primary"}
                          />
                        </FlexBox>
                        <AppTextField
                          fullWidth
                          label={`${FEE_LABELS[key]} (₦)`}
                          type="text"
                          inputMode="decimal"
                          value={
                            isDefault ? `${fee.defaultAmount}` : inputs[key]
                          }
                          onChange={(e) => setInput(key, e.target.value)}
                          error={!!fieldErrors[key]}
                          helperText={
                            fieldErrors[key] ||
                            `${FEE_CHARGED[key]}. Default ${naira(
                              fee.defaultAmount
                            )}.`
                          }
                          disabled={isSubmitting}
                        />
                        {!isDefault && (
                          <Button
                            size="small"
                            sx={{ mt: 1 }}
                            onClick={() => setInput(key, null)}
                            disabled={isSubmitting}
                          >
                            Reset to default
                          </Button>
                        )}
                      </Box>
                    );
                  })}

                  <Typography variant="body2" color="text.secondary">
                    Example: one payroll for {fees.activeEmployeeCount} active
                    staff, all with remittances, costs{" "}
                    <strong>{naira(example)}</strong> in fees (
                    {naira(fees.exampleTotal.default)} at the default fees).
                  </Typography>
                </Paper>

                <AppTextField
                  fullWidth
                  multiline
                  minRows={2}
                  label="Reason for the change"
                  value={reason}
                  onChange={(e) => {
                    setReason(e.target.value.slice(0, 500));
                    setFieldErrors((c) => ({ ...c, reason: undefined }));
                    setReviewing(false);
                  }}
                  error={!!fieldErrors.reason}
                  helperText={
                    fieldErrors.reason || "Kept in the history below."
                  }
                  disabled={isSubmitting}
                  sx={{ mb: 3 }}
                />

                {formError && (
                  <Alert severity="error" role="alert" sx={{ mb: 3 }}>
                    {formError}
                  </Alert>
                )}

                {reviewing && (
                  <Paper
                    variant="outlined"
                    sx={{ p: 2.5, mb: 3, bgcolor: "grey.50" }}
                  >
                    <Typography variant="subtitle1" gutterBottom>
                      Check before saving
                    </Typography>
                    <Typography variant="body1" sx={{ mb: 2 }}>
                      {changeSummary(changes)}
                    </Typography>
                    {largeChanges.length > 0 && (
                      <>
                        <Alert severity="warning" sx={{ mb: 1 }}>
                          {largeChanges
                            .map((change) => FEE_LABELS[change.key])
                            .join(" and ")}{" "}
                          {largeChanges.length > 1 ? "are" : "is"} more than{" "}
                          {LARGE_FEE_MULTIPLIER} times the default. Check for an
                          extra zero.
                        </Alert>
                        <FormControlLabel
                          control={
                            <Checkbox
                              checked={largeConfirmed}
                              onChange={(e) =>
                                setLargeConfirmed(e.target.checked)
                              }
                            />
                          }
                          label="I have checked these amounts"
                        />
                      </>
                    )}
                  </Paper>
                )}

                <FlexBox
                  display="flex"
                  gap={1.5}
                  justifyContent="flex-end"
                  sx={{ mb: 3 }}
                >
                  {reviewing ? (
                    <>
                      <Button
                        onClick={() => setReviewing(false)}
                        disabled={isSubmitting}
                      >
                        Back
                      </Button>
                      <AppButton
                        variant="contained"
                        onClick={() => save(modal)}
                        disabled={
                          isSubmitting ||
                          (largeChanges.length > 0 && !largeConfirmed)
                        }
                        loading={isSubmitting}
                      >
                        Save fees
                      </AppButton>
                    </>
                  ) : (
                    <AppButton
                      variant="contained"
                      onClick={review}
                      disabled={isSubmitting}
                    >
                      Review changes
                    </AppButton>
                  )}
                </FlexBox>

                <Divider sx={{ my: 3 }} />
                <Typography variant="h6" gutterBottom>
                  History
                </Typography>
                {history.length === 0 && (
                  <Typography variant="body2" color="text.secondary">
                    No changes yet. This organization has always used the fees
                    shown above.
                  </Typography>
                )}
                {history.map((change) => {
                  const who = change.changedBy
                    ? `${change.changedBy.firstname} ${change.changedBy.lastname}`
                    : "A SparkPay admin";

                  return (
                    <Paper
                      key={change.id}
                      variant="outlined"
                      sx={{ p: 2, mb: 2 }}
                    >
                      <Typography variant="body2" color="text.secondary">
                        {who} on{" "}
                        {moment(change.createdAt).format(
                          "MMMM DD, YYYY, h:mm a"
                        )}
                      </Typography>
                      {FEE_KEYS.filter(
                        (key) => change.before[key] !== change.after[key]
                      ).map((key) => (
                        <Typography key={key} variant="body2">
                          {FEE_LABELS[key]}:{" "}
                          {describeStored(change.before, key)} to{" "}
                          {describeStored(change.after, key)}
                        </Typography>
                      ))}
                      <Typography variant="body2" sx={{ mt: 1 }}>
                        Reason: {change.reason}
                      </Typography>
                    </Paper>
                  );
                })}
              </>
            )}
          </Box>
        )}
      </ModalLayout>
    );
  }
);
