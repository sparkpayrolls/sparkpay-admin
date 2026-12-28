import {
  ComingHrPrice,
  HrSubscription,
  PriceModel,
  SubscriptionStatus,
} from "../hr-plans/types";
import { HrSuiteRequestStatus } from "../hr-suite-requests/types";

/** What HR features cost (backend task B-03). Money is whole kobo. */
export type HrPrice = { priceModel: PriceModel; amountKobo: number };

/** null clears the price. */
export type SetHrPriceBody = HrPrice | { amountKobo: null };

export type HrFeaturePrice = { feature: string; price: HrPrice | null };

export type HrPriceChange = {
  id: string;
  feature: string;
  /** their name, or null when the account is gone */
  changedBy: string | null;
  before: HrPrice | null;
  after: HrPrice | null;
  createdAt: string | null;
};

export type HrPrices = { prices: HrFeaturePrice[]; changes: HrPriceChange[] };

/** What a company pays for each staff loan paid from its wallet. */
export type LoanPayoutFee = {
  feeKobo: number;
  maxKobo: number;
  changes: {
    id: string;
    /** their name, or null when the account is gone */
    changedBy: string | null;
    beforeKobo: number;
    afterKobo: number;
    createdAt: string | null;
  }[];
};

/** One feature a company has besides its plan, at its own price. */
export type HrAddon = HrPrice & {
  id: string;
  feature: string;
  priceLabel: string;
  /** Left out by a server that cannot change a price. */
  nextPrice?: ComingHrPrice | null;
  startDate: string;
  endDate: string | null;
  status: SubscriptionStatus;
};

export type HrFeatureState = {
  feature: string;
  isOn: boolean;
  inPlan: boolean;
  asked: boolean;
  /** Features it does not work without. */
  needs: string[];
  /** The default price, or null when staff have not set one. */
  price: HrPrice | null;
};

export type CompanyHrRequest = {
  company: { id: string; name: string };
  activeEmployees: number;
  request: {
    id: string;
    version: number;
    status: HrSuiteRequestStatus;
    features: string[];
    note: string | null;
    requestedBy: { name: string; email: string } | null;
    requestedAt: string;
  } | null;
  current: HrSubscription | null;
  addons: HrAddon[];
  features: HrFeatureState[];
  /** Company Loans that must be decided before loans can end. */
  runningLoans?: number;
};

export type AddHrAddonBody = HrPrice & { feature: string };

export type EndHrAddonBody = { reason: string; confirmRunningLoans?: boolean };

/** `charging`: the wallet is being charged right now. */
export type HrBillStatus = "due" | "charging" | "paid" | "cancelled";

/** Why a bill was not taken from the wallet. */
export type HrBillProblem = "wallet_short" | "payroll_first" | "check_wallet";

export type HrBillLine = HrPrice & {
  kind: "plan" | "addon";
  name: string;
  feature: string | null;
  days: number;
  daysInMonth: number;
  totalKobo: number;
};

export type HrBill = {
  id: string;
  company: { id: string; name: string };
  /** YYYY-MM */
  month: string;
  activeEmployees: number;
  lines: HrBillLine[];
  totalKobo: number;
  status: HrBillStatus;
  paidOn: string | null;
  reference: string | null;
  cancelReason: string | null;
  // The next three are missing from a server that cannot charge a wallet.
  paidFrom?: "wallet" | "manual" | null;
  /** The day it is taken from the wallet. null: it is not taken by itself. */
  chargeOn?: string | null;
  problem?: HrBillProblem | null;
  createdAt: string;
};

export type HrBillTotals = Partial<
  Record<HrBillStatus, { count: number; totalKobo: number }>
>;

export type HrBills = { bills: HrBill[]; totals: HrBillTotals };

export type HrBillsQuery = {
  month?: string;
  status?: HrBillStatus;
  companyId?: string;
};

export type PayHrBillBody = { paidOn: string; reference: string };
