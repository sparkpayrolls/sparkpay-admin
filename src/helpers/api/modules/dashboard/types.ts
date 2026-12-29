import { Country } from "../../../../types";

export type DataPoint = {
  count: number;
  trend: Record<string, number>;
};

export type AmountDataPoint = {
  amount: number;
  amountTrend: Record<string, number>;
};

export type Data = {
  country: Pick<Country, "name" | "id" | "currency" | "currencySymbol">;
  companies: DataPoint;
  users: DataPoint;
  employees: DataPoint;
  payrolls: DataPoint & AmountDataPoint;
  revenue: AmountDataPoint;
};

export type GetDataResponse = Data[];

export type OverviewPeriod =
  | "thisYear"
  | "last12Months"
  | "lastYear"
  | "allTime";

export type CountryActivity = {
  countryId: string;
  /** Companies and employees really paid. */
  customers?: { active: number; paidThisMonth: number };
  today: {
    amount: number;
    completed: number;
    processing: number;
    failedTransfers: number;
  };
  attention: {
    failedTransfers: { count: number; amount: number };
    pausedPayrolls: { count: number; company: string | null };
    statutoryPayments: { count: number; failed: number };
  };
  topCompanies: Record<
    OverviewPeriod,
    { id: string; name: string; employees: number; amount: number }[]
  >;
  recentPayrolls: {
    id: string;
    company: string;
    month: string;
    employees: number;
    amount: number;
    status: string;
    payDate: string;
  }[];
};

export type CustomerGroup = "active" | "dormant" | "never" | "test";

export type CompanyMonth = {
  /** YYYY-MM */
  month: string;
  /** Employees whose salary went through. 0: nobody was paid. */
  people: number;
  amount: number;
  payrollFee: number;
  transferFee: number;
  remittanceFee: number;
  hrFee: number;
  kept: number;
  remitted: boolean;
};

export type CompanyAnalytics = {
  id: string;
  name: string;
  group: CustomerGroup;
  signedUp: string;
  lastPaid: string | null;
  employees: number;
  remittanceRate: number;
  /** Oldest first. Empty for a test account. */
  months: CompanyMonth[];
};

export type CountryAnalytics = {
  countryId: string;
  name: string;
  currencySymbol: string;
  companies: CompanyAnalytics[];
};
