import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Checkbox from "@mui/material/Checkbox";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import FormControlLabel from "@mui/material/FormControlLabel";
import FormGroup from "@mui/material/FormGroup";
import FormHelperText from "@mui/material/FormHelperText";
import Switch from "@mui/material/Switch";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import moment from "moment";
import { useEffect, useState } from "react";
import { $api } from "../../helpers/api/api";
import {
  HrPlan,
  HrPlanChange,
  HrPlanSnapshot,
} from "../../helpers/api/modules/hr-plans/types";
import { describeError, Failure } from "../../helpers/errors/notify-error";
import {
  HR_MODULES,
  describePlanFailure,
  moduleLabel,
} from "../../helpers/hr-plans/hr-plans";

type Props = {
  open: boolean;
  /** Left out to create a plan. */
  plan?: HrPlan | null;
  onClose(): void;
  onSaved(plan: HrPlan): void;
};

const describeSnapshot = (snapshot: HrPlanSnapshot | null) =>
  snapshot
    ? `${snapshot.name}: ${snapshot.features.map(moduleLabel).join(", ")}${
        snapshot.archived ? " (archived)" : ""
      }`
    : "Nothing";

export const PlanFormDialog = ({ open, plan, onClose, onSaved }: Props) => {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [features, setFeatures] = useState<string[]>([]);
  const [archived, setArchived] = useState(false);
  const [changes, setChanges] = useState<HrPlanChange[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [failure, setFailure] = useState<Failure | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setName(plan?.name || "");
    setDescription(plan?.description || "");
    setFeatures(plan?.features || []);
    setArchived(plan?.archived || false);
    setErrors({});
    setFailure(null);
    setChanges([]);
    if (plan) {
      $api.hrPlans
        .getPlan(plan.id)
        .then(({ data }) => setChanges(data.changes))
        .catch((error) =>
          setFailure(describeError(error, "Change history not loaded"))
        );
    }
  }, [open, plan]);

  const toggle = (key: string) =>
    setFeatures((current) =>
      current.includes(key)
        ? current.filter((item) => item !== key)
        : [...current, key]
    );

  const save = async () => {
    const found: Record<string, string> = {};
    if (!name.trim()) found.name = "Give the plan a name.";
    if (!features.length) found.features = "Choose at least one module.";
    setErrors(found);
    if (Object.keys(found).length) return;

    setSaving(true);
    setFailure(null);
    const body = {
      name: name.trim(),
      description: description.trim() || null,
      features,
      ...(plan ? { archived } : {}),
    };
    try {
      const { data } = plan
        ? await $api.hrPlans.updatePlan(plan.id, body)
        : await $api.hrPlans.createPlan(body);
      onSaved(data);
    } catch (error) {
      setFailure(describePlanFailure(error, "Plan not saved"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>{plan ? `Edit ${plan.name}` : "New HR plan"}</DialogTitle>
      <DialogContent>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          A plan is a set of HR modules. Each organization gets its own price
          when you give it the plan. Changing the modules here changes only
          organizations given the plan from now on.
        </Typography>
        {failure && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {failure.title}. {failure.message}
          </Alert>
        )}
        <TextField
          label="Plan name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          error={!!errors.name}
          helperText={errors.name}
          inputProps={{ maxLength: 60 }}
          fullWidth
          margin="dense"
        />
        <TextField
          label="Description (optional)"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          inputProps={{ maxLength: 500 }}
          fullWidth
          multiline
          minRows={2}
          margin="dense"
        />
        <Typography variant="subtitle2" sx={{ mt: 2 }}>
          Modules in this plan
        </Typography>
        <FormGroup row>
          {HR_MODULES.map(({ key, label }) => (
            <FormControlLabel
              key={key}
              sx={{ width: { xs: "100%", sm: "50%" }, mr: 0 }}
              control={
                <Checkbox
                  checked={features.includes(key)}
                  onChange={() => toggle(key)}
                />
              }
              label={label}
            />
          ))}
        </FormGroup>
        {errors.features && (
          <FormHelperText error>{errors.features}</FormHelperText>
        )}
        {plan && (
          <FormControlLabel
            sx={{ mt: 1 }}
            control={
              <Switch
                checked={archived}
                onChange={() => setArchived(!archived)}
              />
            }
            label="Archived: no longer given to new organizations"
          />
        )}
        {plan && changes.length > 0 && (
          <Box sx={{ mt: 2 }}>
            <Typography variant="subtitle2">Change history</Typography>
            {changes.map((change) => (
              <Typography
                key={change.id}
                variant="body2"
                color="text.secondary"
              >
                {change.createdAt
                  ? moment(change.createdAt).format("MMM D, YYYY HH:mm")
                  : ""}
                {": "}
                {change.action === "create"
                  ? `created as ${describeSnapshot(change.after)}`
                  : `changed from ${describeSnapshot(
                      change.before
                    )} to ${describeSnapshot(change.after)}`}
              </Typography>
            ))}
          </Box>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button variant="contained" onClick={save} disabled={saving}>
          {plan ? "Save plan" : "Create plan"}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
