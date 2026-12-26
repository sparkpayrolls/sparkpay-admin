import AccountBalanceIcon from "@mui/icons-material/AccountBalance";
import BadgeIcon from "@mui/icons-material/Badge";
import PersonAddIcon from "@mui/icons-material/PersonAdd";
import BusinessIcon from "@mui/icons-material/Business";
import DashboardIcon from "@mui/icons-material/Dashboard";
import GroupIcon from "@mui/icons-material/Group";
import PaidIcon from "@mui/icons-material/Paid";
import PowerSettingsNewIcon from "@mui/icons-material/PowerSettingsNew";
import ReceiptLongIcon from "@mui/icons-material/ReceiptLong";
import EventAvailableIcon from "@mui/icons-material/EventAvailable";
import WorkspacesIcon from "@mui/icons-material/Workspaces";
import { Box, Typography } from "@mui/material";
import { NavLink } from "react-router-dom";
import logo_blue from "../../assets/svgs/logo-blue.svg";
import { Util } from "../../helpers/util/util";
import { useAppDispatch } from "../../state/hooks";
import { logOut } from "../../state/reducers/user/user.reducer";
import { AppButton } from "../button.component/button.component";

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
            <DashboardIcon />
            <Typography component="span">Overview</Typography>
          </NavLink>

          <NavLink
            to="/payrolls"
            className={({ isActive: current }) => Util.classNames({ current })}
          >
            <ReceiptLongIcon />
            <Typography component="span">Payrolls</Typography>
          </NavLink>

          <NavLink
            to="/payroll-employees"
            className={({ isActive: current }) => Util.classNames({ current })}
          >
            <BadgeIcon />{" "}
            <Typography component="span">Payroll employees</Typography>
          </NavLink>

          <NavLink
            to="/transfers"
            className={({ isActive: current }) => Util.classNames({ current })}
          >
            <PaidIcon />
            <Typography component="span">Transfers</Typography>
          </NavLink>

          <NavLink
            to="/users"
            className={({ isActive: current }) => Util.classNames({ current })}
          >
            <GroupIcon />
            <Typography component="span">Users</Typography>
          </NavLink>

          <NavLink
            to="/invites"
            className={({ isActive: current }) => Util.classNames({ current })}
          >
            <PersonAddIcon />{" "}
            <Typography component="span">Signup Invites</Typography>
          </NavLink>

          <NavLink
            to="/companies"
            className={({ isActive: current }) => Util.classNames({ current })}
          >
            <BusinessIcon />
            <Typography component="span">Companies</Typography>
          </NavLink>

          <NavLink
            to="/hr-plans"
            className={({ isActive: current }) => Util.classNames({ current })}
          >
            <WorkspacesIcon />
            <Typography component="span">HR plans</Typography>
          </NavLink>

          <NavLink
            to="/statutory-payments"
            className={({ isActive: current }) => Util.classNames({ current })}
          >
            <AccountBalanceIcon />{" "}
            <Typography component="span">Statutory Payments</Typography>
          </NavLink>

          <NavLink
            to="/demo-bookings"
            className={({ isActive: current }) => Util.classNames({ current })}
          >
            <EventAvailableIcon />
            <Typography component="span">Demo Bookings</Typography>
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
