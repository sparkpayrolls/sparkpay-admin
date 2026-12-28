import {
  CompanyFees,
  FeeKey,
  StoredFeeAmounts,
} from "../../helpers/api/modules/company/types";

export const FEE_KEYS: FeeKey[] = ["base", "transfer", "remittance"];

export const FEE_LABELS: Record<FeeKey, string> = {
  base: "Payroll fee",
  transfer: "Transfer fee",
  remittance: "Remittance fee",
};

export const FEE_CHARGED: Record<FeeKey, string> = {
  base: "Once per payroll",
  transfer: "Per employee paid salary or bonus",
  remittance: "Per employee with tax, pension, housing fund, NSITF or health insurance remitted",
};

/** An amount above this many times the default needs a second confirmation. */
export const LARGE_FEE_MULTIPLIER = 10;

/** What the admin typed for one fee. null means "use the default". */
export type FeeInput = string | null;

export type FeeInputs = Record<FeeKey, FeeInput>;

export const naira = (amount: number) =>
  `₦${amount.toLocaleString("en-NG", { maximumFractionDigits: 2 })}`;

export const initialInputs = (fees: CompanyFees): FeeInputs =>
  FEE_KEYS.reduce((acc, key) => {
    const fee = fees.fees[key];
    acc[key] = fee.isCustom ? `${fee.amount}` : null;

    return acc;
  }, {} as FeeInputs);

/** Returns an error message, or null when the input is a valid amount. */
export const validateInput = (input: FeeInput): string | null => {
  if (input === null) {
    return null;
  }
  if (input.trim() === "") {
    return "Enter an amount, or reset to the default.";
  }
  if (!/^\d+(\.\d{1,2})?$/.test(input.trim())) {
    return "Enter an amount in naira, 0 or more, with at most 2 decimals.";
  }

  return null;
};

/** The amount each fee will be: the typed amount, or the default. */
export const effectiveAmounts = (
  fees: CompanyFees,
  inputs: FeeInputs
): Record<FeeKey, number> =>
  FEE_KEYS.reduce((acc, key) => {
    const input = inputs[key];
    acc[key] =
      input === null || validateInput(input)
        ? fees.fees[key].defaultAmount
        : +input;

    return acc;
  }, {} as Record<FeeKey, number>);

/** Same rule as the server: every active employee paid, each with a remittance. */
export const exampleTotal = (
  amounts: Record<FeeKey, number>,
  staff: number
) =>
  Math.round(
    (amounts.base + staff * amounts.transfer + staff * amounts.remittance) *
      100
  ) / 100;

export type FeeChange = {
  key: FeeKey;
  from: number;
  to: number;
  /** null when the change resets the fee to the default */
  stored: number | null;
  isLarge: boolean;
};

export const changedFees = (
  fees: CompanyFees,
  inputs: FeeInputs
): FeeChange[] => {
  const after = effectiveAmounts(fees, inputs);

  return FEE_KEYS.flatMap((key) => {
    const fee = fees.fees[key];
    const input = inputs[key];
    const stored = input === null ? null : +input;
    const wasCustom = fee.isCustom;
    const sameAmount = after[key] === fee.amount;
    // a reset of a custom fee equal to the default is still a change
    const unchanged =
      sameAmount && (wasCustom ? stored !== null : true);
    if (unchanged) {
      return [];
    }

    return [
      {
        key,
        from: fee.amount,
        to: after[key],
        stored,
        isLarge:
          stored !== null &&
          stored > fee.defaultAmount * LARGE_FEE_MULTIPLIER,
      },
    ];
  });
};

/** "Payroll fee: ₦5,000 to ₦15,000. Transfer fee: ₦150 to ₦100." */
export const changeSummary = (changes: FeeChange[]) =>
  changes
    .map(
      (change) =>
        `${FEE_LABELS[change.key]}: ${naira(change.from)} to ${naira(
          change.to
        )}${change.stored === null ? " (default)" : ""}.`
    )
    .join(" ");

/** Describes one fee in a history row, for example "₦15,000" or "Default". */
export const describeStored = (
  amounts: StoredFeeAmounts,
  key: FeeKey
) => (amounts[key] === null ? "Default" : naira(amounts[key] as number));
