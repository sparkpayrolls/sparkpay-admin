import { AxiosInstance } from "axios";
import { ApiResponse } from "../../types";
import { BaseModule } from "../base/base.module";
import { CountryActivity, CountryAnalytics, GetDataResponse } from "./types";

export class DashboardModule extends BaseModule {
  constructor($axios: AxiosInstance) {
    super($axios, "/app-admin/dashboards");
  }

  async getData() {
    const { data } = await this.$get<ApiResponse<GetDataResponse>>("/data");

    return data;
  }

  /** Today, what needs attention, top companies and recent payrolls. */
  async getActivity() {
    const { data } = await this.$get<ApiResponse<CountryActivity[]>>(
      "/activity"
    );

    return data;
  }

  /** Who pays through SparkPay and what each company brings in, by month. */
  async getAnalytics() {
    const { data } = await this.$get<ApiResponse<CountryAnalytics[]>>(
      "/analytics"
    );

    return data;
  }
}
