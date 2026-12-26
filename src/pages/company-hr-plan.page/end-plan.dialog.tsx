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
import {
  CompanyHrPlan,
  HrSubscription,
} from "../../helpers/api/modules/hr-plans/types";
import { Failure } from "../../helpers/errors/notify-error";
import {
  describePlanFailure,
  endDateForLastDay,
  lagosToday,
} from "../../helpers/hr-plans/hr-plans";

type Props = {
  companyId: string;
  subscription: HrSubscription | null;
  runningLoans: number;
  onClose(): void;
  onSaved(view: CompanyHrPlan): void;
};

export const EndPlanDialog = (props: Props) => {
  const { companyId, subscription, runningLoans, onClose, onSaved } = props;
  const [reason, setReason] = useState("");
  const [lastDay, setLastDay] = useState("");
  const [loansDecided, setLoansDecided] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [failure, setFailure] = useState<Failure | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setReason("");
    setLastDay("");
    setLoansDecided(false);
    setErrors({});
    setFailure(null);
  }, [subscription]);

  const scheduled = subscription?.status === "scheduled";
  const asksAboutLoans =
    !!subscription?.features.includes("loans") && runningLoans > 0;

  const save = async () => {
    if (!subscription) return;
    const found: Record<string, string> = {};
    if (reason.trim().length < 3) found.reason = "Give a short reason.";
    if (lastDay && lastDay < lagosToday()) {
      found.lastDay = "The last day cannot be in the past.";
    }
    if (asksAboutLoans && !loansDecided) {
      found.loans = "Confirm you have decided what happens to these loans.";
    }
    setErrors(found);
    if (Object.keys(found).length) return;

    setSaving(true);
    setFailure(null);
    const endDate = endDateForLastDay(lastDay);
    try {
      const { data } = await $api.hrPlans.endPlan(companyId, subscription.id, {
        reason: reason.trim(),
        ...(endDate ? { endDate } : {}),
        ...(asksAboutLoans ? { confirmRunningLoans: true } : {}),
      });
      onSaved(data);
    } catch (error) {
      setFailure(describePlanFailure(error, "Plan not ended"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={!!subscription} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>
        {scheduled ? "Cancel" : "End"} {subscription?.planName}
      </DialogTitle>
      <DialogContent>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
          {scheduled
            ? "This plan has not started, so it will never open anything."
            : "Its modules close when it ends. Staff keep their payslips and letters, and nothing is deleted."}
        </Typography>
        {failure && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {failure.title}. {failure.message}
          </Alert>
        )}
        <TextField
          label="Reason"
          value={reason}
          onChange={(event) => setReason(event.target.value)}
          error={!!errors.reason}
          helperText={errors.reason || " "}
          inputProps={{ maxLength: 500 }}
          fullWidth
          margin="dense"
        />
        {!scheduled && (
          <TextField
            type="date"
            label="Last day (optional)"
            value={lastDay}
            onChange={(event) => setLastDay(event.target.value)}
            error={!!errors.lastDay}
            helperText={errors.lastDay || "Leave empty to end it now."}
            InputLabelProps={{ shrink: true }}
            fullWidth
            margin="dense"
          />
        )}
        {asksAboutLoans && (
          <>
            <Alert severity="warning" sx={{ mt: 1 }}>
              This organization has {runningLoans} Company Loan
              {runningLoans === 1 ? "" : "s"} still running. Ending the plan
              closes Company Loan for them.
            </Alert>
            <FormControlLabel
              control={
                <Checkbox
                  checked={loansDecided}
                  onChange={() => setLoansDecided(!loansDecided)}
                />
              }
              label="I have decided what happens to these loans"
            />
            {errors.loans && (
              <Typography variant="caption" color="error" component="p">
                {errors.loans}
              </Typography>
            )}
          </>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Keep plan</Button>
        <Button
          variant="contained"
          color="error"
          onClick={save}
          disabled={saving}
        >
          {scheduled ? "Cancel plan" : "End plan"}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
