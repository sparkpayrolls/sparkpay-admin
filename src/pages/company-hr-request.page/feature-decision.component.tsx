import FormControl from "@mui/material/FormControl";
import FormControlLabel from "@mui/material/FormControlLabel";
import FormHelperText from "@mui/material/FormHelperText";
import FormLabel from "@mui/material/FormLabel";
import Paper from "@mui/material/Paper";
import Radio from "@mui/material/Radio";
import RadioGroup from "@mui/material/RadioGroup";
import Typography from "@mui/material/Typography";
import { PriceFields } from "../../components/price-fields.component/price-fields.component";
import { CompanyHrRequest } from "../../helpers/api/modules/hr-charges/types";
import {
  employeeCount,
  monthlyCost,
  PriceDraft,
} from "../../helpers/hr-charges/hr-charges";
import { formatKobo, moduleLabel } from "../../helpers/hr-plans/hr-plans";
import { DecisionRow } from "./use-decision.hook";
import { NeedsWarning } from "./needs-warning.component";

type Props = {
  row: DecisionRow;
  view: CompanyHrRequest;
  switchingOn: string[];
  disabled: boolean;
  onChoose(on: boolean): void;
  onPrice(draft: PriceDraft): void;
};

/** One feature the employer asked for: on or not now, and at what price. */
export const FeatureDecision = (props: Props) => {
  const { row, view, switchingOn, disabled, onChoose, onPrice } = props;
  const { state, on, draft, price, addon, error } = row;
  const label = moduleLabel(state.feature);
  const isPriced = on && !state.inPlan && !addon;

  return (
    <Paper sx={{ p: 2, mb: 2 }}>
      <FormControl
        component="fieldset"
        error={!!error.choice}
        disabled={disabled}
        fullWidth
      >
        <FormLabel
          component="legend"
          sx={{ color: "text.primary", fontWeight: 600, fontSize: "1rem" }}
        >
          {label}
        </FormLabel>
        {row.isSettled ? (
          <Typography variant="body2" color="text.secondary">
            On already, so there is nothing to decide. It stays on.
          </Typography>
        ) : (
          <RadioGroup
            row
            value={on === undefined ? "" : on ? "on" : "later"}
            onChange={(_event, value) => onChoose(value === "on")}
          >
            <FormControlLabel value="on" control={<Radio />} label="Switch on" />
            <FormControlLabel value="later" control={<Radio />} label="Not now" />
          </RadioGroup>
        )}
        {error.choice && <FormHelperText>{error.choice}</FormHelperText>}
      </FormControl>

      {!row.isSettled && state.isOn && (
        <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
          It is on already, but the company is not charged for it.
        </Typography>
      )}
      {on && state.inPlan && (
        <Typography variant="body2" color="text.secondary">
          Covered by the {view.current?.planName || "HR"} plan, so there is
          nothing more to pay.
        </Typography>
      )}
      {on && !row.isSettled && !state.inPlan && addon && (
        <Typography variant="body2" color="text.secondary">
          Already added at {addon.priceLabel}, but switched off. It goes on at
          that price.
        </Typography>
      )}
      {isPriced && (
        <>
          <PriceFields
            name={label}
            value={draft}
            error={error.price}
            disabled={disabled}
            onChange={onPrice}
          />
          <Typography variant="body2" sx={{ mt: 1 }}>
            {price
              ? `${formatKobo(
                  monthlyCost(price, view.activeEmployees)
                )} a month at today's ${employeeCount(view.activeEmployees)}.`
              : state.price
              ? ""
              : "No price is set for this feature, so type one for this company."}
          </Typography>
        </>
      )}
      {on && (
        <NeedsWarning state={state} view={view} switchingOn={switchingOn} />
      )}
    </Paper>
  );
};
