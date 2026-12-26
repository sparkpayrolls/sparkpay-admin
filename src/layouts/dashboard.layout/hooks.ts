import { useMediaQuery } from "@mui/material";
import { useState } from "react";
import { useLocation } from "react-router-dom";
import { getPageTitle } from "../../components/sidebar.component/menu-items";
import { Util } from "../../helpers/util/util";
import { DashboardLayoutProps } from "./types";

export const useDashboardLayoutContext = (props: DashboardLayoutProps) => {
  const { className, loading, children, ...divProps } = props;
  const [menuOpen, setMenuOpen] = useState(false);
  const { pathname } = useLocation();
  // the same width as in App.css
  const isWide = useMediaQuery("(min-width: 1024px)", { noSsr: true });

  return {
    children,
    classNames: Util.classNames("dashboard-layout", className),
    divProps,
    isWide,
    loading,
    menuOpen,
    title: getPageTitle(pathname),
    closeMenu: () => setMenuOpen(false),
    openMenu: () => setMenuOpen(true),
  };
};
