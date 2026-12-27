import { PriceModel } from "../hr-plans/types";

export type HrSuiteRequestStatus = "waiting" | "switched_on" | "closed";

export type HrSuiteRequest = {
  id: string;
  company: { id: string; name: string };
  /** null when that person's account is gone */
  requestedBy: { name: string; email: string } | null;
  status: HrSuiteRequestStatus;
  /** What they asked for. Older servers do not send it. */
  features?: string[];
  requestedAt: string;
  answeredAt: string | null;
};

/** The answer to one feature. A price only when it goes on. */
export type HrFeatureDecision = {
  feature: string;
  on: boolean;
  priceModel?: PriceModel;
  amountKobo?: number;
};

export type DecideHrRequestBody = {
  /** The request as staff saw it: refused when the employer added to it. */
  version: number;
  features: HrFeatureDecision[];
};
