import { AxiosInstance } from "axios";
import { ApiResponse } from "../../types";
import { BaseModule } from "../base/base.module";
import {
  AssignHrPlanBody,
  ChangeHrPriceBody,
  ComingHrPriceSeen,
  CompanyHrPlan,
  EndHrPlanBody,
  HrPlan,
  HrPlanBody,
  HrPlanDetails,
} from "./types";

const id = (value: string) => encodeURIComponent(value);

/** HR plans and each organization's plan (backend task B-02). */
export class HrPlansModule extends BaseModule {
  constructor($axios: AxiosInstance) {
    super($axios, "/app-admin");
  }

  listPlans() {
    return this.$get<ApiResponse<HrPlan[]>>("/hr-plans");
  }

  getPlan(planId: string) {
    return this.$get<ApiResponse<HrPlanDetails>>(`/hr-plans/${id(planId)}`);
  }

  createPlan(body: HrPlanBody) {
    return this.$post<ApiResponse<HrPlan>>("/hr-plans", body);
  }

  updatePlan(planId: string, body: HrPlanBody) {
    return this.$put<ApiResponse<HrPlan>>(`/hr-plans/${id(planId)}`, body);
  }

  getCompanyPlan(companyId: string) {
    return this.$get<ApiResponse<CompanyHrPlan>>(
      `/companies/${id(companyId)}/hr-plan`
    );
  }

  assignPlan(companyId: string, body: AssignHrPlanBody) {
    return this.$post<ApiResponse<CompanyHrPlan>>(
      `/companies/${id(companyId)}/hr-plan`,
      body
    );
  }

  changePrice(
    companyId: string,
    subscriptionId: string,
    body: ChangeHrPriceBody
  ) {
    return this.$post<ApiResponse<CompanyHrPlan>>(
      `/companies/${id(companyId)}/hr-plan/${id(subscriptionId)}/price`,
      body
    );
  }

  /** Takes back a price that has not started, if it is still this one. */
  takeBackPrice(
    companyId: string,
    subscriptionId: string,
    next: ComingHrPriceSeen
  ) {
    return this.$delete<ApiResponse<CompanyHrPlan>>(
      `/companies/${id(companyId)}/hr-plan/${id(subscriptionId)}/price`,
      { next }
    );
  }

  endPlan(companyId: string, subscriptionId: string, body: EndHrPlanBody) {
    return this.$post<ApiResponse<CompanyHrPlan>>(
      `/companies/${id(companyId)}/hr-plan/${id(subscriptionId)}/end`,
      body
    );
  }
}
