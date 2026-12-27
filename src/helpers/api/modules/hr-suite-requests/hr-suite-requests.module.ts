import { AxiosInstance } from "axios";
import { ApiResponse } from "../../types";
import { BaseModule } from "../base/base.module";
import {
  DecideHrRequestBody,
  HrSuiteRequest,
  HrSuiteRequestStatus,
} from "./types";

/** Companies that asked for HR features. */
export class HrSuiteRequestsModule extends BaseModule {
  constructor($axios: AxiosInstance) {
    super($axios, "/app-admin/hr-suite-requests");
  }

  list(status?: HrSuiteRequestStatus) {
    return this.$get<ApiResponse<HrSuiteRequest[]>>("", { params: { status } });
  }

  count() {
    return this.$get<ApiResponse<{ waiting: number }>>("/count");
  }

  decide(id: string, body: DecideHrRequestBody) {
    return this.$post<ApiResponse>(`/${encodeURIComponent(id)}/decide`, body);
  }

  close(id: string) {
    return this.$post<ApiResponse>(`/${encodeURIComponent(id)}/close`);
  }
}
