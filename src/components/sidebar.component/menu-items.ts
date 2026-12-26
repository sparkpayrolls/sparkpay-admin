import { IconName } from "../icon.component/icon-paths";

export const menuItems: { to: string; label: string; icon: IconName }[] = [
  { to: "/", label: "Overview", icon: "layout-dashboard" },
  { to: "/payrolls", label: "Payrolls", icon: "receipt-2" },
  { to: "/payroll-employees", label: "Payroll employees", icon: "id-badge-2" },
  { to: "/transfers", label: "Transfers", icon: "arrows-exchange" },
  { to: "/users", label: "Users", icon: "users" },
  { to: "/invites", label: "Signup Invites", icon: "user-plus" },
  { to: "/companies", label: "Companies", icon: "building" },
  { to: "/hr-plans", label: "HR plans", icon: "file-text" },
  {
    to: "/statutory-payments",
    label: "Statutory Payments",
    icon: "building-bank",
  },
  { to: "/demo-bookings", label: "Demo Bookings", icon: "calendar-event" },
];

/** The menu name of the page at this address. Unknown ones show Overview. */
export const getPageTitle = (pathname: string) => {
  const [, first] = pathname.split("/");
  const item = menuItems.find(({ to }) => to === `/${first}`);

  return (item || menuItems[0]).label;
};
