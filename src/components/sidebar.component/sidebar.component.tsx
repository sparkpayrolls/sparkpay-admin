import PowerSettingsNewIcon from "@mui/icons-material/PowerSettingsNew";
import { Box, Typography } from "@mui/material";
import { useEffect } from "react";
import { NavLink } from "react-router-dom";
import { ReactComponent as OverviewIcon } from "../../assets/icons/overview.svg";
import { ReactComponent as PayrollsIcon } from "../../assets/icons/payrolls.svg";
import { ReactComponent as PayrollEmployeesIcon } from "../../assets/icons/payroll-employees.svg";
import { ReactComponent as TransfersIcon } from "../../assets/icons/transfers.svg";
import { ReactComponent as UsersIcon } from "../../assets/icons/users.svg";
import { ReactComponent as SignupInvitesIcon } from "../../assets/icons/signup-invites.svg";
import { ReactComponent as CompaniesIcon } from "../../assets/icons/companies.svg";
import { ReactComponent as HrPlansIcon } from "../../assets/icons/hr-plans.svg";
import { ReactComponent as HrPricesIcon } from "../../assets/icons/hr-prices.svg";
import { ReactComponent as HrBillsIcon } from "../../assets/icons/hr-bills.svg";
import { ReactComponent as StatutoryPaymentsIcon } from "../../assets/icons/statutory-payments.svg";
import { ReactComponent as DemoBookingsIcon } from "../../assets/icons/demo-bookings.svg";
import { ReactComponent as HrRequestsIcon } from "../../assets/icons/hr-requests.svg";
import { ReactComponent as Logo } from "../../assets/svgs/logo-text.svg";
import { NavIcon } from "../../look/nav-icon.component";
import { Util } from "../../helpers/util/util";
import { useAppDispatch, useAppSelector } from "../../state/hooks";
import { loadHrRequestCount } from "../../state/reducers/hr-request-count/hr-request-count.reducer";
import { logOut } from "../../state/reducers/user/user.reducer";
import { AppButton } from "../button.component/button.component";

export const SideBar = () => {
  const dispatch = useAppDispatch();
  const waiting = useAppSelector((state) => state.hrRequestCount);

  useEffect(() => {
    loadHrRequestCount(dispatch);
  }, [dispatch]);

  const handleLogoutClick = () => {
    logOut(dispatch);
  };

  return (
    <div className="sidebar">
      <div className="sidebar__logo">
        <Logo role="img" aria-label="SparkPay logo" />
      </div>

      <nav className="sidebar__nav">
        <section className="sidebar__nav-section">
          {/* <h6 className="sidebar__nav-title h100">Section Title</h6> */}
          <NavLink
            to="/"
            className={({ isActive: current }) => Util.classNames({ current })}
          >
            <NavIcon name="overview" legacy={OverviewIcon} />
            <Typography component="span">Overview</Typography>
          </NavLink>

          <NavLink
            to="/payrolls"
            className={({ isActive: current }) => Util.classNames({ current })}
          >
            <NavIcon name="payrolls" legacy={PayrollsIcon} />
            <Typography component="span">Payrolls</Typography>
          </NavLink>

          <NavLink
            to="/payroll-employees"
            className={({ isActive: current }) => Util.classNames({ current })}
          >
            <NavIcon name="payrollEmployees" legacy={PayrollEmployeesIcon} />
            <Typography component="span">Payroll employees</Typography>
          </NavLink>

          <NavLink
            to="/transfers"
            className={({ isActive: current }) => Util.classNames({ current })}
          >
            <NavIcon name="transfers" legacy={TransfersIcon} />
            <Typography component="span">Transfers</Typography>
          </NavLink>

          <NavLink
            to="/users"
            className={({ isActive: current }) => Util.classNames({ current })}
          >
            <NavIcon name="users" legacy={UsersIcon} />
            <Typography component="span">Users</Typography>
          </NavLink>

          <NavLink
            to="/invites"
            className={({ isActive: current }) => Util.classNames({ current })}
          >
            <NavIcon name="signupInvites" legacy={SignupInvitesIcon} />
            <Typography component="span">Signup Invites</Typography>
          </NavLink>

          <NavLink
            to="/companies"
            className={({ isActive: current }) => Util.classNames({ current })}
          >
            <NavIcon name="companies" legacy={CompaniesIcon} />
            <Typography component="span">Companies</Typography>
          </NavLink>

          <NavLink
            to="/hr-plans"
            className={({ isActive: current }) => Util.classNames({ current })}
          >
            <HrPlansIcon />
            <Typography component="span">HR plans</Typography>
          </NavLink>

          <NavLink
            to="/hr-prices"
            className={({ isActive: current }) => Util.classNames({ current })}
          >
            <NavIcon name="hrPrices" legacy={HrPricesIcon} />
            <Typography component="span">HR prices</Typography>
          </NavLink>

          <NavLink
            to="/hr-bills"
            className={({ isActive: current }) => Util.classNames({ current })}
          >
            <NavIcon name="hrBills" legacy={HrBillsIcon} />
            <Typography component="span">HR bills</Typography>
          </NavLink>

          <NavLink
            to="/statutory-payments"
            className={({ isActive: current }) => Util.classNames({ current })}
          >
            <NavIcon name="statutoryPayments" legacy={StatutoryPaymentsIcon} />
            <Typography component="span">Statutory Payments</Typography>
          </NavLink>

          <NavLink
            to="/demo-bookings"
            className={({ isActive: current }) => Util.classNames({ current })}
          >
            <NavIcon name="demoBookings" legacy={DemoBookingsIcon} />
            <Typography component="span">Demo Bookings</Typography>
          </NavLink>

          <NavLink
            to="/hr-requests"
            className={({ isActive: current }) => Util.classNames({ current })}
          >
            <NavIcon name="hrRequests" legacy={HrRequestsIcon} />
            <Typography component="span">HR Requests</Typography>
            {!!waiting && (
              <span
                className="sidebar__count"
                role="img"
                aria-label={`${waiting} waiting`}
              >
                {waiting}
              </span>
            )}
          </NavLink>
        </section>
      </nav>

      <Box className="sidebar__footer">
        <AppButton
          className="sidebar__logout-button"
          startIcon={<PowerSettingsNewIcon />}
          onClick={handleLogoutClick}
        >
          Logout
        </AppButton>
      </Box>
    </div>
  );
};
