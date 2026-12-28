import { AxiosInstance } from "axios";
import { ApiResponse } from "../../types";
import { BaseModule } from "../base/base.module";
import { ChangeHrPriceBody, ComingHrPriceSeen } from "../hr-plans/types";
import {
  AddHrAddonBody,
  CompanyHrRequest,
  EndHrAddonBody,
  HrBills,
  HrBillsQuery,
  HrPrices,
  LoanPayoutFee,
  PayHrBillBody,
  SetHrPriceBody,
} from "./types";

const id = (value: string) => encodeURIComponent(value);

/** Prices of HR features, what each company has, and its bills (B-03). */
export class HrChargesModule extends BaseModule {
  constructor($axios: AxiosInstance) {
    super($axios, "/app-admin");
  }

  getPrices() {
    return this.$get<ApiResponse<HrPrices>>("/hr-prices");
  }

  setPrice(feature: string, body: SetHrPriceBody) {
    return this.$put<ApiResponse>(`/hr-prices/${id(feature)}`, body);
  }

  getLoanFee() {
    return this.$get<ApiResponse<LoanPayoutFee>>("/loan-payout-fee");
  }

  setLoanFee(feeKobo: number) {
    return this.$put<ApiResponse<LoanPayoutFee>>("/loan-payout-fee", {
      feeKobo,
    });
  }

  getCompanyRequest(companyId: string) {
    return this.$get<ApiResponse<CompanyHrRequest>>(
      `/companies/${id(companyId)}/hr-request`
    );
  }

  addAddon(companyId: string, body: AddHrAddonBody) {
    return this.$post<ApiResponse>(
      `/companies/${id(companyId)}/hr-addons`,
      body
    );
  }

  endAddon(companyId: string, addonId: string, body: EndHrAddonBody) {
    return this.$post<ApiResponse>(
      `/companies/${id(companyId)}/hr-addons/${id(addonId)}/end`,
      body
    );
  }

  changeAddonPrice(
    companyId: string,
    addonId: string,
    body: ChangeHrPriceBody
  ) {
    return this.$post<ApiResponse<CompanyHrRequest>>(
      `/companies/${id(companyId)}/hr-addons/${id(addonId)}/price`,
      body
    );
  }

  /** Takes back a price that has not started, if it is still this one. */
  takeBackAddonPrice(
    companyId: string,
    addonId: string,
    next: ComingHrPriceSeen
  ) {
    return this.$delete<ApiResponse<CompanyHrRequest>>(
      `/companies/${id(companyId)}/hr-addons/${id(addonId)}/price`,
      { next }
    );
  }

  /** Newest month first. The totals count every match, listed or not. */
  getBills(query: HrBillsQuery) {
    return this.$get<ApiResponse<HrBills>>("/hr-bills", { params: query });
  }

  markPaid(billId: string, body: PayHrBillBody) {
    return this.$post<ApiResponse>(`/hr-bills/${id(billId)}/paid`, body);
  }

  cancelBill(billId: string, body: { reason: string }) {
    return this.$post<ApiResponse>(`/hr-bills/${id(billId)}/cancel`, body);
  }

  /** Puts a bill whose wallet had to be checked back to Due. */
  retryBill(billId: string) {
    return this.$post<ApiResponse>(`/hr-bills/${id(billId)}/retry`);
  }
}
