import { Drawer, IconButton, LinearProgress, Typography } from "@mui/material";
import { Icon } from "../../components/icon.component/icon.component";
import { IF } from "../../components/if.component/if.component";
import { SideBar } from "../../components/sidebar.component/sidebar.component";
import { useDashboardLayoutContext } from "./hooks";
import { DashboardLayoutProps } from "./types";

export const DashboardLayout = (props: DashboardLayoutProps) => {
  const {
    children,
    classNames,
    divProps,
    isWide,
    loading,
    menuOpen,
    title,
    closeMenu,
    openMenu,
  } = useDashboardLayoutContext(props);

  return (
    <div {...divProps} className={classNames}>
      <IF condition={loading}>
        <LinearProgress className="dashboard-layout__progress" />
      </IF>

      {isWide ? (
        <div className="dashboard-layout__side">
          <SideBar />
        </div>
      ) : (
        <Drawer
          open={menuOpen}
          onClose={closeMenu}
          PaperProps={{
            role: "dialog",
            "aria-modal": true,
            "aria-label": "Menu",
            sx: { width: 248 },
          }}
        >
          <SideBar onNavigate={closeMenu} />
          <IconButton
            onClick={closeMenu}
            aria-label="Close menu"
            className="dashboard-layout__close-button"
          >
            <Icon name="x" />
          </IconButton>
        </Drawer>
      )}

      <div className="dashboard-layout__main">
        <header className="dashboard-layout__header">
          <IF condition={!isWide}>
            <IconButton
              onClick={openMenu}
              aria-label="Open menu"
              aria-expanded={menuOpen}
              className="dashboard-layout__open-button"
            >
              <Icon name="menu-2" />
            </IconButton>
          </IF>
          <Typography variant="h3" component="h1" sx={{ fontSize: "1.25rem" }}>
            {title}
          </Typography>
        </header>
        <main>{children}</main>
      </div>
    </div>
  );
};
