import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import Checkbox from "@mui/material/Checkbox";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import FormControlLabel from "@mui/material/FormControlLabel";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { useEffect, useState } from "react";
import { $api } from "../../helpers/api/api";
import { HrBill } from "../../helpers/api/modules/hr-charges/types";
import { Failure } from "../../helpers/errors/notify-error";
import { monthLabel, needsWalletCheck } from "../../helpers/hr-charges/hr-charges";
import {
  describePlanFailure,
  formatKobo,
  lagosToday,
} from "../../helpers/hr-plans/hr-plans";

export type BillAnswer = { bill: HrBill; action: "paid" | "cancel" | "retry" };

export const BILL_ANSWERS = {
  paid: {
    title: "Mark this bill paid",
    button: "Mark paid",
    done: "Bill marked paid",
    failed: "Bill not marked paid",
  },
  cancel: {
    title: "Cancel this bill",
    button: "Cancel bill",
    done: "Bill cancelled",
    failed: "Bill not cancelled",
  },
  retry: {
    title: "Try to take this bill again",
    button: "Try again",
    done: "This bill will be tried again",
    failed: "Bill not tried again",
  },
};

type Props = {
  answer: BillAnswer | null;
  onClose(): void;
  onSaved(answer: BillAnswer): void;
};

/** Staff record that a bill was paid, cancel it, or have it taken again. */
export const BillAnswerDialog = ({ answer, onClose, onSaved }: Props) => {
  const [paidOn, setPaidOn] = useState("");
  // the payment's reference, or why the bill is cancelled
  const [text, setText] = useState("");
  const [checked, setChecked] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [failure, setFailure] = useState<Failure | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!answer) return;
    setPaidOn(lagosToday());
    setText("");
    setChecked(false);
    setErrors({});
    setFailure(null);
  }, [answer]);

  if (!answer) return null;
  const { bill, action } = answer;
  const isPaid = action === "paid";
  const isRetry = action === "retry";
  const words = BILL_ANSWERS[action];

  const save = async () => {
    const typed = text.trim();
    const found: Record<string, string> = {};
    if (isPaid && !paidOn) found.paidOn = "Choose the day it was paid.";
    if (isPaid && paidOn > lagosToday()) {
      found.paidOn = "The day cannot be in the future.";
    }
    if (isPaid && !typed) found.text = "Enter the payment reference.";
    if (action === "cancel" && typed.length < 3) {
      found.text = "Give a short reason.";
    }
    if (isRetry && !checked) found.checked = "Check the wallet history first.";
    setErrors(found);
    if (Object.keys(found).length) return;

    setSaving(true);
    setFailure(null);
    try {
      if (isPaid) {
        await $api.hrCharges.markPaid(bill.id, { paidOn, reference: typed });
      } else if (isRetry) {
        await $api.hrCharges.retryBill(bill.id);
      } else {
        await $api.hrCharges.cancelBill(bill.id, { reason: typed });
      }
      onSaved(answer);
    } catch (error) {
      setFailure(describePlanFailure(error, words.failed));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog
      open
      onClose={onClose}
      fullWidth
      maxWidth="sm"
      aria-labelledby="bill-answer-title"
    >
      <DialogTitle id="bill-answer-title">{words.title}</DialogTitle>
      <DialogContent>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
          {bill.company.name}, {monthLabel(bill.month)}:{" "}
          {formatKobo(bill.totalKobo)}.{" "}
          {isPaid &&
            "This only records the payment. It takes no money, and the wallet is never charged for this bill afterwards."}
          {action === "cancel" &&
            "The company then owes nothing for this month. A cancelled bill cannot be brought back."}
          {isRetry && "It goes back to Due, and is then taken from the wallet."}
        </Typography>
        {needsWalletCheck(bill) && (
          <Alert severity="warning" sx={{ mb: 2 }}>
            The money may already have left the wallet. Look in the company's
            wallet history for "HR Suite, {monthLabel(bill.month)}" first.
            {isRetry &&
              " If it has left, mark the bill paid instead: trying again would take the money twice."}
          </Alert>
        )}
        {failure && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {failure.title}. {failure.message}
          </Alert>
        )}
        {isPaid && (
          <TextField
            type="date"
            label="Paid on"
            value={paidOn}
            onChange={(event) => setPaidOn(event.target.value)}
            error={!!errors.paidOn}
            helperText={errors.paidOn || " "}
            InputLabelProps={{ shrink: true }}
            inputProps={{ max: lagosToday() }}
            fullWidth
            margin="dense"
          />
        )}
        {isRetry && (
          <>
            <FormControlLabel
              control={
                <Checkbox
                  checked={checked}
                  onChange={() => setChecked(!checked)}
                />
              }
              label="I have checked, and this money has not left the wallet"
            />
            {errors.checked && (
              <Typography variant="caption" color="error" component="p">
                {errors.checked}
              </Typography>
            )}
          </>
        )}
        {!isRetry && (
          <TextField
            label={isPaid ? "Payment reference" : "Reason"}
            value={text}
            onChange={(event) => setText(event.target.value)}
            error={!!errors.text}
            helperText={
              errors.text ||
              (isPaid ? " " : "Only SparkPay sees this. The company does not.")
            }
            inputProps={{ maxLength: isPaid ? 100 : 500 }}
            fullWidth
            margin="dense"
          />
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Go back</Button>
        <Button
          variant="contained"
          color={isPaid ? "primary" : "error"}
          onClick={save}
          disabled={saving}
        >
          {words.button}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
