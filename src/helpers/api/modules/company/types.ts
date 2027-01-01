import { Company, Country, User } from "../../../../types";
import { QueryParams } from "../../types";

export type GetCompaniesQueryParams = QueryParams & {
  search?: string;
};

export type GetCompaniesResponse = Pick<
  Company,
  | "name"
  | "email"
  | "phonenumber"
  | "salaryBreakdown"
  | "createdAt"
  | "updatedAt"
  | "id"
  | "wallet"
> & {
  employeeCount: number;
  processedPayrollCount: number;
  payrollBurden: number;
  /** true when any fee is set for this company instead of the default */
  customFees?: boolean;
  /** SparkPay's own testing: left out of Overview and Analytics */
  isTestAccount?: boolean;
  owner: {
    id: string;
    company: string;
    user: Pick<User, "avatar" | "id" | "firstname" | "lastname" | "email">;
  };
  country: Pick<Country, "name" | "id">;
};

export type FeeKey = "base" | "transfer" | "remittance";

export type StoredFeeAmounts = Record<FeeKey, number | null>;

export type CompanyFees = {
  companyId: string;
  companyName: string;
  version: number;
  activeEmployeeCount: number;
  fees: Record<
    FeeKey,
    { amount: number; defaultAmount: number; isCustom: boolean }
  >;
  exampleTotal: { current: number; default: number };
};

export type UpdateCompanyFeesPayload = Partial<StoredFeeAmounts> & {
  reason: string;
  version: number;
  confirmLargeAmounts?: boolean;
};

export type CompanyFeeChange = {
  id: string;
  version: number;
  changedBy: Pick<User, "id" | "firstname" | "lastname" | "email"> | null;
  createdAt: string;
  before: StoredFeeAmounts;
  after: StoredFeeAmounts;
  reason: string;
};
