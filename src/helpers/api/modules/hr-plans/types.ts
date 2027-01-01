/** HR plans (backend task B-02). Money is whole kobo. */
export type HrPlan = {
  id: string;
  name: string;
  description: string | null;
  /** F-02 switch keys, for example "leave". */
  features: string[];
  archived: boolean;
  createdAt: string | null;
  updatedAt: string | null;
};

export type HrPlanSnapshot = {
  name: string;
  description: string | null;
  features: string[];
  archived: boolean;
};

export type HrPlanChange = {
  id: string;
  action: "create" | "update";
  changedBy: string;
  before: HrPlanSnapshot | null;
  after: HrPlanSnapshot | null;
  createdAt: string | null;
};

export type HrPlanDetails = HrPlan & { changes: HrPlanChange[] };

export type HrPlanBody = {
  name?: string;
  description?: string | null;
  features?: string[];
  archived?: boolean;
};

export type PriceModel = "per_employee" | "flat";

/** A price that is agreed but has not started. */
export type ComingHrPrice = {
  priceModel: PriceModel;
  amountKobo: number;
  priceLabel: string;
  /** The day it starts. */
  from: string;
};

/** The coming price on the screen, with `from` just as the server sent it. */
export type ComingHrPriceSeen = Omit<ComingHrPrice, "priceLabel">;

/** B-03: what one company pays from today or from the 1st of a month. */
export type ChangeHrPriceBody = {
  priceModel: PriceModel;
  amountKobo: number;
  /** YYYY-MM, or null for today. */
  startMonth: string | null;
  /** The price on the screen, so a colleague's change is not lost. */
  current: { priceModel: PriceModel; amountKobo: number };
  next: ComingHrPriceSeen | null;
};

export type SubscriptionStatus = "scheduled" | "active" | "ended" | "cancelled";

export type HrSubscription = {
  id: string;
  planId: string;
  planName: string;
  features: string[];
  priceModel: PriceModel;
  amountKobo: number;
  currency: string;
  priceLabel: string;
  /** Left out by a server that cannot change a price. */
  nextPrice?: ComingHrPrice | null;
  startDate: string;
  endDate: string | null;
  status: SubscriptionStatus;
  note: string | null;
  assignedBy: string;
  createdAt: string | null;
  endedAt: string | null;
  endedBy: string | null;
  endReason: string | null;
};

export type HrModuleState = {
  feature: string;
  inPlan: boolean;
  /** The F-02 switch, or null when never set. */
  switchedOn: boolean | null;
  open: boolean;
};

export type CompanyHrPlan = {
  companyId: string;
  companyName: string;
  gatingEnabled: boolean;
  now: string;
  current: HrSubscription | null;
  upcoming: HrSubscription[];
  history: HrSubscription[];
  modules: HrModuleState[];
  runningLoans: number;
};

export type AssignHrPlanBody = {
  planId: string;
  priceModel: PriceModel;
  amountKobo: number;
  currency: "NGN";
  startDate?: string;
  endDate?: string | null;
  note?: string;
};

export type EndHrPlanBody = {
  reason: string;
  endDate?: string;
  confirmRunningLoans?: boolean;
};
