import Box from "@mui/material/Box";
import CircularProgress from "@mui/material/CircularProgress";
import Snackbar from "@mui/material/Snackbar";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import "./App.css";
import "./tailwind.css";
import logo from "./assets/svgs/logo.svg";
import { useAppContext } from "./hooks";
import { FreshPerAddress } from "./hoc/fresh-per-address.hoc/fresh-per-address.hoc";
import AnalyticsPage from "./pages/analytics.page/analytics.page";
import CompaniesPage from "./pages/companies.page/companies.page";
import IndexPage from "./pages/index/index.page";
import LoginPage from "./pages/login.page/login.page";
import PayrollTransfersPage from "./pages/payroll-transfers.page/payroll-transfers.page";
import TransfersPage from "./pages/transfers.page/transfers.page";
import UsersPage from "./pages/users.page/users.page";
import { useAppSelector } from "./state/hooks";
import PayrollsPage from "./pages/payrolls.page/payrolls.page";
import SignupInvitePage from "./pages/signup-invites.page/signup-invites.page";
import NiceModal from "@ebay/nice-modal-react";
import StatutoryPaymentsPage from "./pages/statutory-payments.page/statutory-payments.page";
import DemoBookingsPage from "./pages/demo-bookings.page/demo-bookings.page";
import HrRequestsPage from "./pages/hr-requests.page/hr-requests.page";
import CompanyFeaturesPage from "./pages/company-features.page/company-features.page";
import CompanyHrPlanPage from "./pages/company-hr-plan.page/company-hr-plan.page";
import CompanyHrRequestPage from "./pages/company-hr-request.page/company-hr-request.page";
import HrBillsPage from "./pages/hr-bills.page/hr-bills.page";
import HrPricesPage from "./pages/hr-prices.page/hr-prices.page";
import LoanFeePage from "./pages/loan-fee.page/loan-fee.page";
import HrPlansPage from "./pages/hr-plans.page/hr-plans.page";

function App() {
  const { progress, SETUP_STEPS } = useAppContext();
  const snackbar = useAppSelector((state) => state.snackbar);

  if (SETUP_STEPS > progress) {
    return (
      <Box className="fullscreen-loader">
        <img src={logo} className="fullscreen-loader__logo" alt="app logo" />
        <CircularProgress
          className="fullscreen-loader__progress"
          variant="determinate"
          value={(progress / SETUP_STEPS) * 100}
        />
      </Box>
    );
  }

  return (
    <>
      <NiceModal.Provider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/transfers" element={<TransfersPage />} />
            <Route path="/users" element={<UsersPage />} />
            <Route path="/analytics" element={<AnalyticsPage />} />
            <Route
              path="/companies"
              element={
                <FreshPerAddress>
                  <CompaniesPage />
                </FreshPerAddress>
              }
            />
            <Route
              path="/companies/:companyId/features"
              element={<CompanyFeaturesPage />}
            />
            <Route
              path="/companies/:companyId/hr-plan"
              element={<CompanyHrPlanPage />}
            />
            <Route
              path="/companies/:companyId/hr-request"
              element={<CompanyHrRequestPage />}
            />
            <Route path="/hr-plans" element={<HrPlansPage />} />
            <Route path="/hr-prices" element={<HrPricesPage />} />
            <Route path="/loan-fee" element={<LoanFeePage />} />
            <Route path="/hr-bills" element={<HrBillsPage />} />
            <Route
              path="/payroll-employees"
              element={
                <FreshPerAddress>
                  <PayrollTransfersPage />
                </FreshPerAddress>
              }
            />
            <Route
              path="/payrolls"
              element={
                <FreshPerAddress>
                  <PayrollsPage />
                </FreshPerAddress>
              }
            />
            <Route path="/invites" element={<SignupInvitePage />} />
            <Route
              path="/statutory-payments"
              element={
                <FreshPerAddress>
                  <StatutoryPaymentsPage />
                </FreshPerAddress>
              }
            />
            <Route path="/demo-bookings" element={<DemoBookingsPage />} />
            <Route path="/hr-requests" element={<HrRequestsPage />} />
            <Route path="*" element={<IndexPage />} />
          </Routes>
        </BrowserRouter>
        <Snackbar {...snackbar} />
      </NiceModal.Provider>
    </>
  );
}

export default App;
