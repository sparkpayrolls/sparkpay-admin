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
import {
  ComingHrPrice,
  ComingHrPriceSeen,
} from "../../helpers/api/modules/hr-plans/types";
import { Failure } from "../../helpers/errors/notify-error";
import { seenPrice, startDay } from "../../helpers/hr-charges/hr-charges";
import { describePlanFailure } from "../../helpers/hr-plans/hr-plans";

type Props = {
  next: ComingHrPrice | null | undefined;
  /** The rest is for taking it back. Without them it only shows the price. */
  name?: string;
  priceNow?: string;
  takeBack?(next: ComingHrPriceSeen): Promise<void>;
  reload?(): Promise<unknown>;
};

/** A price that is agreed but has not started, under the price of now. */
export const ComingPrice = (props: Props) => {
  const { next, name, priceNow, takeBack, reload } = props;
  /** The price they were asked about. null while nothing is asked. */
  const [asked, setAsked] = useState<ComingHrPrice | null>(null);
  /** It moved, so they are asked again about the one there is now. */
  const [isReloaded, setIsReloaded] = useState(false);
  const [failure, setFailure] = useState<Failure | null>(null);
  const [saving, setSaving] = useState(false);

  const shown = isReloaded ? next : asked;

  const save = async () => {
    if (!takeBack || !shown) return;
    setFailure(null);
    setSaving(true);
    try {
      await takeBack(seenPrice(shown));
      setAsked(null);
    } catch (error) {
      const described = describePlanFailure(error, "Change not taken back");
      if (error instanceof HttpError && error.status === 409) {
        await reload?.();
        setIsReloaded(true);
        described.message += " We loaded the page again.";
      }
      setFailure(described);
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
                setIsReloaded(false);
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
              {shown
                ? `${shown.priceLabel} will not start on ${startDay(
                    shown.from
                  )}. The price stays ${priceNow}. The people there who can open Payroll are emailed.`
                : `No new price is coming. The price is ${priceNow}.`}
            </Typography>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setAsked(null)}>
              {shown ? "Keep the new price" : "Close"}
            </Button>
            {shown && (
              <Button variant="contained" onClick={save} disabled={saving}>
                Take back
              </Button>
            )}
          </DialogActions>
        </Dialog>
      )}
    </>
  );
};
