import { Box, Typography } from "@mui/material";
import { NavLink } from "react-router-dom";
import logo_blue from "../../assets/svgs/logo-blue.svg";
import { Util } from "../../helpers/util/util";
import { useAppDispatch } from "../../state/hooks";
import { logOut } from "../../state/reducers/user/user.reducer";
import { AppButton } from "../button.component/button.component";
import { Icon } from "../icon.component/icon.component";

export const SideBar = () => {
  const dispatch = useAppDispatch();
  const handleLogoutClick = () => {
    logOut(dispatch);
  };

  return (
    <div className="sidebar">
      <div className="sidebar__logo">
        <img src={logo_blue} alt="SparkPay logo" />
      </div>

      <nav className="sidebar__nav">
        <section className="sidebar__nav-section">
          {/* <h6 className="sidebar__nav-title h100">Section Title</h6> */}
          <NavLink
            to="/"
            className={({ isActive: current }) => Util.classNames({ current })}
          >
            <Icon name="layout-dashboard" />
            <Typography component="span">Overview</Typography>
          </NavLink>

          <NavLink
            to="/payrolls"
            className={({ isActive: current }) => Util.classNames({ current })}
          >
            <Icon name="receipt-2" />
            <Typography component="span">Payrolls</Typography>
          </NavLink>

          <NavLink
            to="/payroll-employees"
            className={({ isActive: current }) => Util.classNames({ current })}
          >
            <Icon name="id-badge-2" />
            <Typography component="span">Payroll employees</Typography>
          </NavLink>

          <NavLink
            to="/transfers"
            className={({ isActive: current }) => Util.classNames({ current })}
          >
            <Icon name="arrows-exchange" />
            <Typography component="span">Transfers</Typography>
          </NavLink>

          <NavLink
            to="/users"
            className={({ isActive: current }) => Util.classNames({ current })}
          >
            <Icon name="users" />
            <Typography component="span">Users</Typography>
          </NavLink>

          <NavLink
            to="/invites"
            className={({ isActive: current }) => Util.classNames({ current })}
          >
            <Icon name="user-plus" />
            <Typography component="span">Signup Invites</Typography>
          </NavLink>

          <NavLink
            to="/companies"
            className={({ isActive: current }) => Util.classNames({ current })}
          >
            <Icon name="building" />
            <Typography component="span">Companies</Typography>
          </NavLink>

          <NavLink
            to="/statutory-payments"
            className={({ isActive: current }) => Util.classNames({ current })}
          >
            <Icon name="building-bank" />
            <Typography component="span">Statutory Payments</Typography>
          </NavLink>

          <NavLink
            to="/demo-bookings"
            className={({ isActive: current }) => Util.classNames({ current })}
          >
            <Icon name="calendar-event" />
            <Typography component="span">Demo Bookings</Typography>
          </NavLink>
        </section>
      </nav>

      <Box className="sidebar__footer">
        <AppButton
          className="sidebar__logout-button"
          startIcon={<Icon name="logout" />}
          onClick={handleLogoutClick}
        >
          Logout
        </AppButton>
      </Box>
    </div>
  );
};
