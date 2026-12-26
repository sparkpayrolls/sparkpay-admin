export type HrSuiteRequestStatus = "waiting" | "switched_on" | "closed";

export type HrSuiteRequest = {
  id: string;
  company: { id: string; name: string };
  /** null when that person's account is gone */
  requestedBy: { name: string; email: string } | null;
  status: HrSuiteRequestStatus;
  requestedAt: string;
  answeredAt: string | null;
};
