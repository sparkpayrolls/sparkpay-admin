import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import Typography from "@mui/material/Typography";
import { useState } from "react";
import { HttpError } from "../../helpers/api/modules/base/http.error";
import { ComingHrPrice } from "../../helpers/api/modules/hr-plans/types";
import { Failure } from "../../helpers/errors/notify-error";
import { startDay } from "../../helpers/hr-charges/hr-charges";
import { describePlanFailure } from "../../helpers/hr-plans/hr-plans";

type Props = {
  next: ComingHrPrice | null | undefined;
  /** The rest is for taking it back. Without them it only shows the price. */
  name?: string;
  priceNow?: string;
  takeBack?(): Promise<void>;
  reload?(): Promise<unknown>;
};

/** A price that is agreed but has not started, under the price of now. */
export const ComingPrice = (props: Props) => {
  const { next, name, priceNow, takeBack, reload } = props;
  // kept as it was opened: a reload may find that it is gone
  const [asked, setAsked] = useState<ComingHrPrice | null>(null);
  const [failure, setFailure] = useState<Failure | null>(null);
  const [saving, setSaving] = useState(false);

  const save = async () => {
    if (!takeBack) return;
    setFailure(null);
    setSaving(true);
    try {
      await takeBack();
      setAsked(null);
    } catch (error) {
      if (error instanceof HttpError && error.status === 409) await reload?.();
      setFailure(describePlanFailure(error, "Change not taken back"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      {next && (
        <Box component="span" sx={{ display: "block" }}>
          <Typography variant="body2" component="span" color="text.secondary">
            {next.priceLabel} from {startDay(next.from)}
          </Typography>
          {takeBack && (
            <Button
              size="small"
              aria-label={`Take back the coming price: ${name}`}
              onClick={() => {
                setFailure(null);
                setAsked(next);
              }}
            >
              Take back
            </Button>
          )}
        </Box>
      )}
      {asked && (
        <Dialog
          open
          onClose={() => setAsked(null)}
          fullWidth
          maxWidth="sm"
          aria-labelledby="take-back-title"
        >
          <DialogTitle id="take-back-title">
            Take back the new price: {name}
          </DialogTitle>
          <DialogContent>
            {failure && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {failure.title}. {failure.message}
              </Alert>
            )}
            <Typography variant="body2" color="text.secondary">
              {asked.priceLabel} will not start on {startDay(asked.from)}. The
              price stays {priceNow}. The people there who can open Payroll are
              emailed.
            </Typography>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setAsked(null)}>Keep the new price</Button>
            <Button variant="contained" onClick={save} disabled={saving}>
              Take back
            </Button>
          </DialogActions>
        </Dialog>
      )}
    </>
  );
};
