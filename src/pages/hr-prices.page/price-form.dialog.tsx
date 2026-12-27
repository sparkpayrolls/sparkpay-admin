import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import Typography from "@mui/material/Typography";
import { useEffect, useState } from "react";
import { PriceFields } from "../../components/price-fields.component/price-fields.component";
import { $api } from "../../helpers/api/api";
import {
  HrFeaturePrice,
  SetHrPriceBody,
} from "../../helpers/api/modules/hr-charges/types";
import { Failure } from "../../helpers/errors/notify-error";
import { draftOf, readPrice } from "../../helpers/hr-charges/hr-charges";
import {
  describePlanFailure,
  moduleLabel,
} from "../../helpers/hr-plans/hr-plans";

type Props = {
  /** The feature being changed, or null while closed. */
  editing: { price: HrFeaturePrice; clear: boolean } | null;
  onClose(): void;
  onSaved(message: string): void;
};

/** Sets or clears the default price of one feature. */
export const PriceFormDialog = ({ editing, onClose, onSaved }: Props) => {
  const [draft, setDraft] = useState(draftOf(null));
  const [error, setError] = useState("");
  const [failure, setFailure] = useState<Failure | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!editing) return;
    setDraft(draftOf(editing.price.price));
    setError("");
    setFailure(null);
  }, [editing]);

  if (!editing) return null;
  const { price, clear } = editing;
  const label = moduleLabel(price.feature);

  const save = async () => {
    let body: SetHrPriceBody = { amountKobo: null };
    if (!clear) {
      const read = readPrice(draft);
      setError("error" in read ? read.error : "");
      if ("error" in read) return;
      body = read.price;
    }

    setSaving(true);
    setFailure(null);
    try {
      await $api.hrCharges.setPrice(price.feature, body);
      onSaved(clear ? `Price cleared for ${label}` : `Price saved for ${label}`);
    } catch (e) {
      setFailure(
        describePlanFailure(e, clear ? "Price not cleared" : "Price not saved")
      );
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
      aria-labelledby="hr-price-title"
    >
      <DialogTitle id="hr-price-title">
        {clear ? "Clear the price of" : "Price of"} {label}
      </DialogTitle>
      <DialogContent>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          {clear
            ? "It will show as No price set, and staff must type a price each time they switch it on for a company. "
            : "Filled in for staff when they switch this on for a company. They can change it there. "}
          Companies that already have it keep the price they agreed.
        </Typography>
        {failure && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {failure.title}. {failure.message}
          </Alert>
        )}
        {!clear && (
          <PriceFields
            name={label}
            value={draft}
            error={error}
            disabled={saving}
            onChange={setDraft}
          />
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Go back</Button>
        <Button
          variant="contained"
          color={clear ? "error" : "primary"}
          onClick={save}
          disabled={saving}
        >
          {clear ? "Clear price" : "Save price"}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
