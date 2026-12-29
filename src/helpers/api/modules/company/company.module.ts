import { AxiosInstance } from "axios";
import { ApiResponse, ApiResponseWithMeta } from "../../types";
import { BaseModule } from "../base/base.module";
import {
  CompanyFeeChange,
  CompanyFees,
  GetCompaniesQueryParams,
  GetCompaniesResponse,
  UpdateCompanyFeesPayload,
} from "./types";

export class CompanyModule extends BaseModule {
  constructor($axios: AxiosInstance) {
    super($axios, "/app-admin/companies");
  }

  deleteCompanies(companyId: string | string[]) {
    return this.$delete("/", null, {
      params: {
        companyId,
      },
    });
  }

  getCompanies(params: GetCompaniesQueryParams) {
    return this.$get<ApiResponseWithMeta<GetCompaniesResponse[]>>("/", {
      params,
    });
  }

  setTestAccount(companyId: string, isTestAccount: boolean) {
    return this.$put<ApiResponse<unknown>>(
      `/${encodeURIComponent(companyId)}/test-account`,
      { isTestAccount }
    );
  }

  getCompanyFees(companyId: string) {
    return this.$get<ApiResponse<CompanyFees>>(`/${companyId}/fees`);
  }

  updateCompanyFees(companyId: string, payload: UpdateCompanyFeesPayload) {
    return this.$put<ApiResponse<CompanyFees>>(`/${companyId}/fees`, payload);
  }

  getCompanyFeeHistory(companyId: string) {
    return this.$get<ApiResponseWithMeta<CompanyFeeChange[]>>(
      `/${companyId}/fees/history`,
      { params: { page: 1, limit: 50 } }
    );
  }
}
