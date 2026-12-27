import axios from "axios";
import Cookies from "js-cookie";
import moment from "moment";
import { useAppDispatch } from "../../state/hooks";
import { logOut } from "../../state/reducers/user/user.reducer";
import { config } from "../config";
import { AUTH_DETAILS, AUTH_TOKEN } from "../constants";
import { AdminAuthModule, AuthModule } from "./modules/auth/auth.module";
import { AuthDetails } from "./modules/auth/types";
import { BanksModule } from "./modules/banks/banks.module";
import { CompanyModule } from "./modules/company/company.module";
import { DashboardModule } from "./modules/dashboard/dashboard.module";
import { PayoutModule } from "./modules/payout/payout.module";
import { PayrollModule } from "./modules/payroll/payroll.module";
import { AppUserModule, UserModule } from "./modules/user/user.module";
import { PaymentModule } from "./modules/payment/payment.module";
import { StatutoryPaymentsModule } from "./modules/statutory-payments/statutory-payments.module";
import { FilesModule } from "./modules/files";
import { CompanyWalletModule } from "./modules/company-wallet/company-wallet.module";
import { DemoBookingModule } from "./modules/demo-booking/demo-booking.module";
import { HrSuiteRequestsModule } from "./modules/hr-suite-requests/hr-suite-requests.module";
import { CompanyFeaturesModule } from "./modules/company-features/company-features.module";
import { HrChargesModule } from "./modules/hr-charges/hr-charges.module";
import { HrPlansModule } from "./modules/hr-plans/hr-plans.module";

let authToken: string;
let authDetails: AuthDetails;
let tokenInterceptor: number;
let authInterceptor: number;
export class $api {
  static registerInterceptors(dispatch: ReturnType<typeof useAppDispatch>) {
    authToken = Cookies.get(AUTH_TOKEN) as string;
    authDetails = JSON.parse(Cookies.get(AUTH_DETAILS) || '""');

    $api.$axios.interceptors.request.eject(tokenInterceptor);
    $api.$axios.interceptors.response.eject(authInterceptor);

    tokenInterceptor = $api.$axios.interceptors.request.use(async (_config) => {
      if (
        moment(authDetails.accessTokenExpires).isBefore(moment()) &&
        moment(authDetails.refreshTokenExpires).isAfter(moment())
      ) {
        const res = await axios({
          baseURL: config().apiUrl,
          url: "/auth/tokens",
          params: { refreshToken: authDetails.refreshToken },
        }).catch(() => {
          /** invalid token */
        });
        if (res && res.data && res.data.data) {
          authDetails = res.data.data;
          authToken = authDetails.accessToken;
          Cookies.set(AUTH_TOKEN, authToken);
          Cookies.set(AUTH_DETAILS, JSON.stringify(authDetails));
        }
      }

      return {
        ..._config,
        headers: {
          ...(_config?.headers || {}),
          Authorization: `Bearer ${authToken}`,
        },
      };
    });

    authInterceptor = $api.$axios.interceptors.response.use(
      (res) => res,
      (error) => {
        switch (error.response?.status) {
          case 401: {
            logOut(dispatch);
            break;
          }
        }

        return Promise.reject(error);
      }
    );
  }

  static $axios = axios.create({
    baseURL: config().apiUrl,
    paramsSerializer: (params) => {
      const searchParams = new URLSearchParams();
      Object.entries(params || {}).forEach(([key, value]) => {
        if (value == null) return;
        if (Array.isArray(value)) {
          value.forEach((item) => {
            if (item != null) searchParams.append(key, String(item));
          });
          return;
        }
        searchParams.append(key, String(value));
      });
      return searchParams.toString();
    },
  });
  static payroll = new PayrollModule($api.$axios);
  static auth = new AuthModule($api.$axios);
  static banks = new BanksModule($api.$axios);
  static user = new UserModule($api.$axios);
  static payment = new PaymentModule($api.$axios);
  static payout = new PayoutModule($api.$axios);
  static appUser = new AppUserModule($api.$axios);
  static company = new CompanyModule($api.$axios);
  static dashboard = new DashboardModule($api.$axios);
  static adminAuth = new AdminAuthModule($api.$axios);
  static statutoryPayments = new StatutoryPaymentsModule($api.$axios);
  static files = new FilesModule($api.$axios);
  static companyWallet = new CompanyWalletModule($api.$axios);
  static demoBooking = new DemoBookingModule($api.$axios);
  static hrSuiteRequests = new HrSuiteRequestsModule($api.$axios);
  static companyFeatures = new CompanyFeaturesModule($api.$axios);
  static hrPlans = new HrPlansModule($api.$axios);
  static hrCharges = new HrChargesModule($api.$axios);
}
