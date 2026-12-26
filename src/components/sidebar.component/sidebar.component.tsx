import { NavLink } from "react-router-dom";
import logo_blue from "../../assets/svgs/logo-blue.svg";
import { Util } from "../../helpers/util/util";
import { useAppDispatch } from "../../state/hooks";
import { logOut } from "../../state/reducers/user/user.reducer";
import { AppButton } from "../button.component/button.component";
import { Icon } from "../icon.component/icon.component";
import { menuItems } from "./menu-items";

export const SideBar = ({ onNavigate }: { onNavigate?: () => void }) => {
  const dispatch = useAppDispatch();
  const handleLogoutClick = () => {
    logOut(dispatch);
  };

  return (
    <div className="sidebar">
      <div className="sidebar__logo">
        <img src={logo_blue} alt="SparkPay logo" />
      </div>

      <nav className="sidebar__nav" aria-label="Main">
        {menuItems.map(({ to, label, icon }) => (
          <NavLink
            key={to}
            to={to}
            onClick={onNavigate}
            className={({ isActive: current }) => Util.classNames({ current })}
          >
            <Icon name={icon} />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="sidebar__footer">
        <AppButton
          fullWidth
          startIcon={<Icon name="logout" />}
          onClick={handleLogoutClick}
          sx={{
            justifyContent: "flex-start",
            color: "text.primary",
            fontWeight: 500,
            px: 1.5,
            "& .MuiButton-startIcon": { ml: 0, mr: 1.75 },
            "&:hover": { color: "primary.main" },
          }}
        >
          Logout
        </AppButton>
      </div>
    </div>
  );
};
