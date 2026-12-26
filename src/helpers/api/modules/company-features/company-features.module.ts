import { AxiosInstance } from "axios";
import { ApiResponse } from "../../types";
import { BaseModule } from "../base/base.module";
import { CompanyFeature, SetCompanyFeatureBody } from "./types";

/** SparkPay's per-company feature switches (backend task F-02). */
export class CompanyFeaturesModule extends BaseModule {
  constructor($axios: AxiosInstance) {
    super($axios, "/app-admin/companies");
  }

  list(companyId: string) {
    return this.$get<ApiResponse<CompanyFeature[]>>(
      `/${encodeURIComponent(companyId)}/features`
    );
  }

  set(companyId: string, feature: string, body: SetCompanyFeatureBody) {
    return this.$put<ApiResponse<CompanyFeature>>(
      `/${encodeURIComponent(companyId)}/features/${encodeURIComponent(
        feature
      )}`,
      body
    );
  }
}
