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
