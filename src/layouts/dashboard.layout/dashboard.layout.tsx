import { LinearProgress } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import MenuIcon from "@mui/icons-material/Menu";
import { IF } from "../../components/if.component/if.component";
import { ProfileMenu } from "../../components/profile-menu.component/profile-menu.component";
import { SideBar } from "../../components/sidebar.component/sidebar.component";
import { ThemeSwitch } from "../../components/theme-switch.component/theme-switch.component";
import { useDashboardLayoutContext } from "./hooks";
import { DashboardLayoutProps } from "./types";

export const DashboardLayout = (props: DashboardLayoutProps) => {
  const {
    classNames,
    divProps,
    loading,
    sideClassNames,
    handleCloseSideClick,
    handleOpenSideClick,
  } = useDashboardLayoutContext(props);

  return (
    <div {...divProps} className={classNames}>
      <IF condition={loading}>
        <LinearProgress className="dashboard-layout__progress" />
      </IF>
      <div className={sideClassNames}>
        <div
          onClick={handleCloseSideClick}
          className="dashboard-layout__side-content-overlay"
        ></div>
        <button
          onClick={handleCloseSideClick}
          className="dashboard-layout__close-button"
          aria-label="Close menu"
        >
          <CloseIcon />
        </button>
        <div className="dashboard-layout__side-content">
          <SideBar />
        </div>
      </div>
      <div className="dashboard-layout__main">
        <div className="dashboard-layout__header">
          <button
            onClick={handleOpenSideClick}
            className="dashboard-layout__open-button"
            aria-label="Open menu"
          >
            <MenuIcon />
          </button>
          <div className="dashboard-layout__header-tools">
            <ThemeSwitch />
            <ProfileMenu />
          </div>
        </div>
        <div>{props.children}</div>
      </div>
    </div>
  );
};
