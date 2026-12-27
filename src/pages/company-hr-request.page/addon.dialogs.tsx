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
import { useState } from "react";
import { PriceFields } from "../../components/price-fields.component/price-fields.component";
import { $api } from "../../helpers/api/api";
import {
  CompanyHrRequest,
  HrAddon,
  HrFeatureState,
} from "../../helpers/api/modules/hr-charges/types";
import { Failure } from "../../helpers/errors/notify-error";
import {
  draftOf,
  employeeCount,
  monthlyCost,
  readPrice,
} from "../../helpers/hr-charges/hr-charges";
import {
  describePlanFailure,
  formatKobo,
  moduleLabel,
} from "../../helpers/hr-plans/hr-plans";
import { NeedsWarning } from "./needs-warning.component";

type AddProps = {
  view: CompanyHrRequest;
  /** What can be added: not in the plan, and not added already. */
  choices: HrFeatureState[];
  onClose(): void;
  onSaved(feature: string): void;
};

/** Adds one feature for a company, without a request. */
export const AddAddonDialog = (props: AddProps) => {
  const { view, choices, onClose, onSaved } = props;
  const [feature, setFeature] = useState("");
  const [draft, setDraft] = useState(draftOf(null));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [failure, setFailure] = useState<Failure | null>(null);
  const [saving, setSaving] = useState(false);
  const chosen = choices.find((choice) => choice.feature === feature);
  const read = readPrice(draft);

  const save = async () => {
    const found: Record<string, string> = {};
    if (!chosen) found.feature = "Choose a feature.";
    if ("error" in read) found.price = read.error;
    setErrors(found);
    if (!chosen || "error" in read) return;

    setSaving(true);
    setFailure(null);
    try {
      await $api.hrCharges.addAddon(view.company.id, {
        feature,
        ...read.price,
      });
      onSaved(feature);
    } catch (error) {
      setFailure(describePlanFailure(error, "Feature not added"));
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
      aria-labelledby="add-addon-title"
    >
      <DialogTitle id="add-addon-title">Add a feature</DialogTitle>
      <DialogContent>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          It goes on now for {view.company.name}, and for its employees, at this
          price. The people there who can open Payroll are emailed the price.
        </Typography>
        {failure && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {failure.title}. {failure.message}
          </Alert>
        )}
        <TextField
          select
          size="small"
          label="Feature"
          value={feature}
          onChange={(event) => {
            const next = event.target.value;
            setFeature(next);
            setErrors({});
            // that feature's usual price, not the last one's
            setDraft(
              draftOf(choices.find((one) => one.feature === next)?.price)
            );
          }}
          error={!!errors.feature}
          helperText={errors.feature || " "}
          SelectProps={{ native: true }}
          InputLabelProps={{ shrink: true }}
          fullWidth
          margin="dense"
        >
          <option value="">Choose a feature</option>
          {choices.map((choice) => (
            <option key={choice.feature} value={choice.feature}>
              {moduleLabel(choice.feature)}
              {choice.isOn ? " (on already, not charged for)" : ""}
            </option>
          ))}
        </TextField>
        {chosen && (
          <>
            <PriceFields
              name={moduleLabel(feature)}
              value={draft}
              error={errors.price}
              disabled={saving}
              onChange={setDraft}
            />
            {"price" in read && (
              <Typography variant="body2" sx={{ mt: 1 }}>
                {formatKobo(monthlyCost(read.price, view.activeEmployees))} a
                month at today's {employeeCount(view.activeEmployees)}.
              </Typography>
            )}
            <NeedsWarning state={chosen} view={view} switchingOn={[]} />
          </>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Go back</Button>
        <Button variant="contained" onClick={save} disabled={saving}>
          Add feature
        </Button>
      </DialogActions>
    </Dialog>
  );
};

type EndProps = {
  view: CompanyHrRequest;
  addon: HrAddon;
  onClose(): void;
  onSaved(addon: HrAddon): void;
};

/** Ends an added feature, which also closes it. */
export const EndAddonDialog = (props: EndProps) => {
  const { view, addon, onClose, onSaved } = props;
  const [reason, setReason] = useState("");
  const [loansDecided, setLoansDecided] = useState(false);
  // null: we do not know, so staff confirm to be safe
  const [runningLoans, setRunningLoans] = useState(view.runningLoans ?? null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [failure, setFailure] = useState<Failure | null>(null);
  const [saving, setSaving] = useState(false);
  const label = moduleLabel(addon.feature);
  const isLoans = addon.feature === "loans";
  const asksAboutLoans = isLoans && runningLoans !== 0;

  const save = async () => {
    const found: Record<string, string> = {};
    if (reason.trim().length < 3) found.reason = "Give a short reason.";
    if (asksAboutLoans && !loansDecided) {
      found.loans = "Confirm you have decided what happens to these loans.";
    }
    setErrors(found);
    if (Object.keys(found).length) return;

    setSaving(true);
    setFailure(null);
    try {
      await $api.hrCharges.endAddon(view.company.id, addon.id, {
        reason: reason.trim(),
        ...(asksAboutLoans ? { confirmRunningLoans: true } : {}),
      });
      onSaved(addon);
    } catch (error) {
      setFailure(describePlanFailure(error, "Feature not ended"));
      // a loan may have started while this was open
      if (isLoans) setRunningLoans((count) => count || null);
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
      aria-labelledby="end-addon-title"
    >
      <DialogTitle id="end-addon-title">End {label}</DialogTitle>
      <DialogContent>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
          It goes off now for {view.company.name} and its employees. Nothing is
          deleted. The days it ran this month are still on the next bill.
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
        {asksAboutLoans && (
          <>
            <Alert severity="warning" sx={{ mt: 1 }}>
              {runningLoans
                ? `This company has ${runningLoans} Company Loan${
                    runningLoans === 1 ? "" : "s"
                  } still running.`
                : "This company may have Company Loans still running."}{" "}
              Ending this closes Company Loan for them.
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
        <Button onClick={onClose}>Keep feature</Button>
        <Button
          variant="contained"
          color="error"
          onClick={save}
          disabled={saving}
        >
          End feature
        </Button>
      </DialogActions>
    </Dialog>
  );
};
