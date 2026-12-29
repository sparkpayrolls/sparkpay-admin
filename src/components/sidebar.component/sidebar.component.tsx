import { Box, Typography } from "@mui/material";
import { useEffect } from "react";
import { NavLink } from "react-router-dom";
import { ReactComponent as Logo } from "../../assets/svgs/logo-text.svg";
import { SparkIcon } from "../nav-icon.component/nav-icon.component";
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
            <SparkIcon name="overview" />
            <Typography component="span">Overview</Typography>
          </NavLink>

          <NavLink
            to="/analytics"
            className={({ isActive: current }) => Util.classNames({ current })}
          >
            <SparkIcon name="analytics" />
            <Typography component="span">Analytics</Typography>
          </NavLink>

          <NavLink
            to="/payrolls"
            className={({ isActive: current }) => Util.classNames({ current })}
          >
            <SparkIcon name="payrolls" />
            <Typography component="span">Payrolls</Typography>
          </NavLink>

          <NavLink
            to="/payroll-employees"
            className={({ isActive: current }) => Util.classNames({ current })}
          >
            <SparkIcon name="payrollEmployees" />
            <Typography component="span">Payroll employees</Typography>
          </NavLink>

          <NavLink
            to="/transfers"
            className={({ isActive: current }) => Util.classNames({ current })}
          >
            <SparkIcon name="transfers" />
            <Typography component="span">Transfers</Typography>
          </NavLink>

          <NavLink
            to="/users"
            className={({ isActive: current }) => Util.classNames({ current })}
          >
            <SparkIcon name="users" />
            <Typography component="span">Users</Typography>
          </NavLink>

          <NavLink
            to="/invites"
            className={({ isActive: current }) => Util.classNames({ current })}
          >
            <SparkIcon name="signupInvites" />
            <Typography component="span">Signup Invites</Typography>
          </NavLink>

          <NavLink
            to="/companies"
            className={({ isActive: current }) => Util.classNames({ current })}
          >
            <SparkIcon name="companies" />
            <Typography component="span">Companies</Typography>
          </NavLink>

          <NavLink
            to="/hr-plans"
            className={({ isActive: current }) => Util.classNames({ current })}
          >
            <SparkIcon name="hrPlans" />
            <Typography component="span">HR plans</Typography>
          </NavLink>

          <NavLink
            to="/hr-prices"
            className={({ isActive: current }) => Util.classNames({ current })}
          >
            <SparkIcon name="hrPrices" />
            <Typography component="span">HR prices</Typography>
          </NavLink>

          <NavLink
            to="/hr-bills"
            className={({ isActive: current }) => Util.classNames({ current })}
          >
            <SparkIcon name="hrBills" />
            <Typography component="span">HR bills</Typography>
          </NavLink>

          <NavLink
            to="/statutory-payments"
            className={({ isActive: current }) => Util.classNames({ current })}
          >
            <SparkIcon name="statutoryPayments" />
            <Typography component="span">Statutory Payments</Typography>
          </NavLink>

          <NavLink
            to="/demo-bookings"
            className={({ isActive: current }) => Util.classNames({ current })}
          >
            <SparkIcon name="demoBookings" />
            <Typography component="span">Demo Bookings</Typography>
          </NavLink>

          <NavLink
            to="/hr-requests"
            className={({ isActive: current }) => Util.classNames({ current })}
          >
            <SparkIcon name="hrRequests" />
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
          startIcon={<SparkIcon name="logout" />}
          onClick={handleLogoutClick}
        >
          Logout
        </AppButton>
      </Box>
    </div>
  );
};
