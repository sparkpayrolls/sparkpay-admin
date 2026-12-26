import { ChipProps } from "@mui/material/Chip";
import { IconName } from "../icon.component/icon-paths";

type Look = { color: ChipProps["color"]; icon: IconName };

const good: Look = { color: "success", icon: "circle-check" };
const waiting: Look = { color: "warning", icon: "clock" };

/** Every status the backend can send for a payroll, transfer or booking. */
const looks: Record<string, Look> = {
  completed: good,
  successful: good,
  confirmed: good,
  processing: { color: "primary", icon: "refresh" },
  pending: waiting,
  "pending-approval": waiting,
  failed: { color: "error", icon: "alert-triangle" },
  rejected: { color: "error", icon: "x" },
  blocked: { color: "error", icon: "alert-triangle" },
  paused: { color: "default", icon: "player-pause" },
  cancelled: { color: "default", icon: "x" },
};
const unknown: Look = { color: "default", icon: "minus" };

/** "pending-approval" becomes "Pending approval". */
export const getStatusLabel = (status: string) => {
  const words = status.toLowerCase().replace(/[-_]+/g, " ");

  return words.charAt(0).toUpperCase() + words.slice(1);
};

export const getStatusLook = (status: string) =>
  looks[status.toLowerCase()] || unknown;
