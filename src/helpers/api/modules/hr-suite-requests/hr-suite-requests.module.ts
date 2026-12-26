import { AxiosInstance } from "axios";
import { ApiResponse } from "../../types";
import { BaseModule } from "../base/base.module";
import { HrSuiteRequest, HrSuiteRequestStatus } from "./types";

/** Companies that asked for the HR Suite. */
export class HrSuiteRequestsModule extends BaseModule {
  constructor($axios: AxiosInstance) {
    super($axios, "/app-admin/hr-suite-requests");
  }

  list(status?: HrSuiteRequestStatus) {
    return this.$get<ApiResponse<HrSuiteRequest[]>>("", { params: { status } });
  }

  switchOn(id: string) {
    return this.$post<ApiResponse>(`/${encodeURIComponent(id)}/switch-on`);
  }

  close(id: string) {
    return this.$post<ApiResponse>(`/${encodeURIComponent(id)}/close`);
  }
}
