import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { useState } from "react";
import { HrPrice } from "../../helpers/api/modules/hr-charges/types";
import {
  ChangeHrPriceBody,
  ComingHrPrice,
  SubscriptionStatus,
} from "../../helpers/api/modules/hr-plans/types";
import { HttpError } from "../../helpers/api/modules/base/http.error";
import { Failure } from "../../helpers/errors/notify-error";
import {
  draftOf,
  employeeCount,
  isSamePrice,
  monthlyCost,
  readPrice,
  seenPrice,
  startDay,
  startMonths,
} from "../../helpers/hr-charges/hr-charges";
import { describePlanFailure, formatKobo } from "../../helpers/hr-plans/hr-plans";
import { PriceFields } from "../price-fields.component/price-fields.component";

/** What a company pays now for an added feature or its plan. */
type Agreed = HrPrice & {
  priceLabel: string;
  nextPrice?: ComingHrPrice | null;
  endDate: string | null;
  status: SubscriptionStatus;
};

/** An older server sends no `nextPrice`, and cannot change a price. */
export const canChangePrice = ({ status, nextPrice }: Agreed) =>
  status === "active" && nextPrice !== undefined;

type Props = {
  /** The feature or the plan. */
  name: string;
  companyName: string;
  agreed: Agreed;
  /** undefined while they are counted, null when that failed. */
  employees: number | null | undefined;
  /** Sends the change, and closes this when it worked. */
  change(body: ChangeHrPriceBody): Promise<void>;
  /** Asks the server for the price again. */
  reload(): Promise<unknown>;
  onClose(): void;
};

/** A new price for one company, from today or from the 1st of a month. */
export const ChangePriceDialog = (props: Props) => {
  const { name, companyName, agreed, employees, change, reload, onClose } =
    props;
  const { nextPrice } = agreed;
  const [draft, setDraft] = useState(() => draftOf(agreed));
  const [startMonth, setStartMonth] = useState("");
  const [error, setError] = useState<string>();
  const [failure, setFailure] = useState<Failure | null>(null);
  const [saving, setSaving] = useState(false);
  const read = readPrice(draft);

  /** "₦10,000.00 a month", or why there is no amount. */
  const monthly = (price: HrPrice) => {
    if (price.priceModel === "flat") {
      return `${formatKobo(price.amountKobo)} a month`;
    }
    if (employees === undefined) return "Counting employees";

    return employees === null
      ? "Not known, as we could not count the employees"
      : `${formatKobo(monthlyCost(price, employees))} a month`;
  };

  const save = async () => {
    setFailure(null);
    if ("error" in read) {
      setError(read.error);
      return;
    }
    if (!nextPrice && isSamePrice(read.price, agreed)) {
      setError("This is already the price.");
      return;
    }

    setSaving(true);
    try {
      await change({
        ...read.price,
        startMonth: startMonth || null,
        current: {
          priceModel: agreed.priceModel,
          amountKobo: agreed.amountKobo,
        },
        next: nextPrice ? seenPrice(nextPrice) : null,
      });
    } catch (e) {
      const described = describePlanFailure(e, "Price not changed");
      if (e instanceof HttpError && e.status === 409) {
        await reload();
        described.message +=
          " We loaded the page again, and what you typed is still here.";
      }
      setFailure(described);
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
      aria-labelledby="change-price-title"
    >
      <DialogTitle id="change-price-title">Change price: {name}</DialogTitle>
      <DialogContent>
        <Typography>Price now: {agreed.priceLabel}</Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          Only {companyName} gets the new price, and nothing is switched off.
          The people there who can open Payroll are emailed the old price, the
          new price and the day it starts.
        </Typography>
        {failure && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {failure.title}. {failure.message}
          </Alert>
        )}
        {nextPrice && (
          <Alert severity="warning" sx={{ mb: 2 }}>
            {nextPrice.priceLabel} is set to start on {startDay(nextPrice.from)}
            . Saving replaces that change.
          </Alert>
        )}
        <PriceFields
          name={name}
          value={draft}
          error={error}
          disabled={saving}
          onChange={(value) => {
            setDraft(value);
            setError(undefined);
          }}
        />
        <TextField
          select
          size="small"
          label="Starts"
          value={startMonth}
          disabled={saving}
          onChange={(event) => setStartMonth(event.target.value)}
          helperText="The price now applies until then. A month with two prices is charged by the day."
          SelectProps={{ native: true }}
          InputLabelProps={{ shrink: true }}
          fullWidth
          sx={{ mt: 2, mb: 2 }}
        >
          <option value="">Today</option>
          {startMonths(agreed.endDate).map((month) => (
            <option key={month} value={month}>
              {startDay(`${month}-01`)}
            </option>
          ))}
        </TextField>
        <Typography variant="body2">Before: {monthly(agreed)}.</Typography>
        {"price" in read && (
          <Typography variant="body2">
            After: {monthly(read.price)}.
          </Typography>
        )}
        {typeof employees === "number" && (
          <Typography variant="body2" color="text.secondary">
            For a full month at today's {employeeCount(employees)}.
          </Typography>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Go back</Button>
        <Button variant="contained" onClick={save} disabled={saving}>
          Change price
        </Button>
      </DialogActions>
    </Dialog>
  );
};
