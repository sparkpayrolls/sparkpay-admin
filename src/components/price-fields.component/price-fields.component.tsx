import Box from "@mui/material/Box";
import TextField from "@mui/material/TextField";
import { PriceModel } from "../../helpers/api/modules/hr-plans/types";
import { PriceDraft } from "../../helpers/hr-charges/hr-charges";
import { PRICE_MODEL_LABELS } from "../../helpers/hr-plans/hr-plans";

type Props = {
  /** What the price is for, so two prices on one page do not sound the same. */
  name: string;
  value: PriceDraft;
  error?: string;
  disabled?: boolean;
  onChange(value: PriceDraft): void;
};

/** How a feature is charged, and the amount in naira. */
export const PriceFields = (props: Props) => {
  const { name, value, error, disabled, onChange } = props;

  return (
    <Box
      sx={{
        display: "grid",
        gap: 2,
        gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
        alignItems: "start",
      }}
    >
      <TextField
        select
        size="small"
        label="Charged"
        value={value.priceModel}
        disabled={disabled}
        onChange={(event) =>
          onChange({ ...value, priceModel: event.target.value as PriceModel })
        }
        SelectProps={{ native: true }}
        inputProps={{ "aria-label": `Charged for ${name}` }}
      >
        {(Object.keys(PRICE_MODEL_LABELS) as PriceModel[]).map((model) => (
          <option key={model} value={model}>
            {PRICE_MODEL_LABELS[model]}
          </option>
        ))}
      </TextField>
      <TextField
        size="small"
        label="Price in naira"
        value={value.amount}
        disabled={disabled}
        onChange={(event) => onChange({ ...value, amount: event.target.value })}
        error={!!error}
        helperText={error || "0 means free."}
        autoComplete="off"
        inputProps={{
          inputMode: "decimal",
          "aria-label": `Price in naira for ${name}`,
        }}
      />
    </Box>
  );
};
