import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import MenuItem from "@mui/material/MenuItem";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { useEffect, useState } from "react";
import { $api } from "../../helpers/api/api";
import {
  CompanyHrPlan,
  HrPlan,
  PriceModel,
} from "../../helpers/api/modules/hr-plans/types";
import { describeError, Failure } from "../../helpers/errors/notify-error";
import {
  PRICE_MODEL_LABELS,
  describePlanFailure,
  endDateForLastDay,
  formatKobo,
  lagosToday,
  moduleLabel,
  nairaToKobo,
  startDateFor,
} from "../../helpers/hr-plans/hr-plans";

type Props = {
  open: boolean;
  companyId: string;
  companyName: string;
  onClose(): void;
  onSaved(view: CompanyHrPlan): void;
};

export const GivePlanDialog = (props: Props) => {
  const { open, companyId, companyName, onClose, onSaved } = props;
  const [plans, setPlans] = useState<HrPlan[]>([]);
  const [planId, setPlanId] = useState("");
  const [priceModel, setPriceModel] = useState<PriceModel>("per_employee");
  const [price, setPrice] = useState("");
  const [startDay, setStartDay] = useState("");
  const [lastDay, setLastDay] = useState("");
  const [note, setNote] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [failure, setFailure] = useState<Failure | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setPlanId("");
    setPriceModel("per_employee");
    setPrice("");
    setStartDay(lagosToday());
    setLastDay("");
    setNote("");
    setErrors({});
    setFailure(null);
    $api.hrPlans
      .listPlans()
      .then(({ data }) => setPlans(data.filter((plan) => !plan.archived)))
      .catch((error) => setFailure(describeError(error, "Plans not loaded")));
  }, [open]);

  const plan = plans.find((item) => item.id === planId);
  const amount = nairaToKobo(price);

  const save = async () => {
    const found: Record<string, string> = {};
    if (!plan) found.planId = "Choose a plan.";
    if ("error" in amount) found.price = amount.error;
    if (startDay && startDay < lagosToday()) {
      found.startDay = "A plan cannot start in the past.";
    }
    if (lastDay && lastDay < (startDay || lagosToday())) {
      found.lastDay = "The last day must be on or after the start.";
    }
    setErrors(found);
    if (Object.keys(found).length || "error" in amount || !plan) return;

    setSaving(true);
    setFailure(null);
    try {
      const startDate = startDateFor(startDay);
      const endDate = endDateForLastDay(lastDay);
      const { data } = await $api.hrPlans.assignPlan(companyId, {
        planId: plan.id,
        priceModel,
        amountKobo: amount.kobo,
        currency: "NGN",
        ...(startDate ? { startDate } : {}),
        ...(endDate ? { endDate } : {}),
        ...(note.trim() ? { note: note.trim() } : {}),
      });
      onSaved(data);
    } catch (error) {
      setFailure(describePlanFailure(error, "Plan not given"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>Give {companyName} an HR plan</DialogTitle>
      <DialogContent>
        {failure && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {failure.title}. {failure.message}
          </Alert>
        )}
        <TextField
          select
          label="Plan"
          value={planId}
          onChange={(event) => setPlanId(event.target.value)}
          error={!!errors.planId}
          helperText={
            errors.planId ||
            (plan ? plan.features.map(moduleLabel).join(", ") : " ")
          }
          fullWidth
          margin="dense"
        >
          {plans.map((item) => (
            <MenuItem key={item.id} value={item.id}>
              {item.name}
            </MenuItem>
          ))}
        </TextField>
        <TextField
          select
          label="Price model"
          value={priceModel}
          onChange={(event) => setPriceModel(event.target.value as PriceModel)}
          fullWidth
          margin="dense"
        >
          {(Object.keys(PRICE_MODEL_LABELS) as PriceModel[]).map((key) => (
            <MenuItem key={key} value={key}>
              {PRICE_MODEL_LABELS[key]}
            </MenuItem>
          ))}
        </TextField>
        <TextField
          label="Price (₦)"
          value={price}
          onChange={(event) => setPrice(event.target.value)}
          error={!!errors.price}
          helperText={
            errors.price ||
            ("kobo" in amount
              ? `${formatKobo(amount.kobo)} ${PRICE_MODEL_LABELS[
                  priceModel
                ].toLowerCase()}`
              : "This plan's price for this organization. 0 for a free pilot.")
          }
          inputProps={{ inputMode: "decimal" }}
          fullWidth
          margin="dense"
        />
        <TextField
          type="date"
          label="Starts on"
          value={startDay}
          onChange={(event) => setStartDay(event.target.value)}
          error={!!errors.startDay}
          helperText={errors.startDay || "Today starts it at once."}
          InputLabelProps={{ shrink: true }}
          fullWidth
          margin="dense"
        />
        <TextField
          type="date"
          label="Last day (optional)"
          value={lastDay}
          onChange={(event) => setLastDay(event.target.value)}
          error={!!errors.lastDay}
          helperText={
            errors.lastDay ||
            "Leave empty to run until you end it. Modules close the day after."
          }
          InputLabelProps={{ shrink: true }}
          fullWidth
          margin="dense"
        />
        <TextField
          label="Note (optional)"
          value={note}
          onChange={(event) => setNote(event.target.value)}
          inputProps={{ maxLength: 500 }}
          fullWidth
          margin="dense"
        />
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
          Nothing is charged here. The price is recorded for billing.
        </Typography>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button variant="contained" onClick={save} disabled={saving}>
          Give plan
        </Button>
      </DialogActions>
    </Dialog>
  );
};
