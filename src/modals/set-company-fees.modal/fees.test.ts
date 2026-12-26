import { CompanyFees } from "../../helpers/api/modules/company/types";
import {
  changeSummary,
  changedFees,
  effectiveAmounts,
  exampleTotal,
  initialInputs,
  validateInput,
} from "./fees";

const defaults: CompanyFees = {
  companyId: "c1",
  companyName: "Acme",
  version: 0,
  activeEmployeeCount: 20,
  fees: {
    base: { amount: 5000, defaultAmount: 5000, isCustom: false },
    transfer: { amount: 150, defaultAmount: 150, isCustom: false },
    remittance: { amount: 400, defaultAmount: 400, isCustom: false },
  },
  exampleTotal: { current: 16000, default: 16000 },
};

describe("set fees helpers", () => {
  it("gives the worked example: 16,000 default and 25,000 custom", () => {
    const inputs = { base: "15000", transfer: "100", remittance: null };

    expect(exampleTotal(effectiveAmounts(defaults, initialInputs(defaults)), 20)).toBe(16000);
    expect(exampleTotal(effectiveAmounts(defaults, inputs), 20)).toBe(25000);
  });

  it("summarises the changes as the spec shows", () => {
    const changes = changedFees(defaults, {
      base: "15000",
      transfer: "100",
      remittance: null,
    });

    expect(changeSummary(changes)).toBe(
      "Payroll fee: ₦5,000 to ₦15,000. Transfer fee: ₦150 to ₦100."
    );
  });

  it("treats a fee of 0 as a change, and reset as a change back to default", () => {
    expect(changedFees(defaults, { base: "0", transfer: null, remittance: null })).toEqual([
      { key: "base", from: 5000, to: 0, stored: 0, isLarge: false },
    ]);

    const custom: CompanyFees = {
      ...defaults,
      fees: {
        ...defaults.fees,
        base: { amount: 5000, defaultAmount: 5000, isCustom: true },
      },
    };
    expect(changedFees(custom, { base: null, transfer: null, remittance: null })).toEqual([
      { key: "base", from: 5000, to: 5000, stored: null, isLarge: false },
    ]);
  });

  it("flags amounts over 10 times the default", () => {
    const [change] = changedFees(defaults, {
      base: "50001",
      transfer: null,
      remittance: null,
    });

    expect(change.isLarge).toBe(true);
    expect(
      changedFees(defaults, { base: "50000", transfer: null, remittance: null })[0]
        .isLarge
    ).toBe(false);
  });

  it("checks amounts", () => {
    expect(validateInput(null)).toBeNull();
    expect(validateInput("0")).toBeNull();
    expect(validateInput("12.50")).toBeNull();
    expect(validateInput("1.234")).not.toBeNull();
    expect(validateInput("-1")).not.toBeNull();
    expect(validateInput("")).not.toBeNull();
  });
});
