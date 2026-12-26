import Chip from "@mui/material/Chip";
import { Icon } from "../icon.component/icon.component";
import { getStatusLabel, getStatusLook } from "./status";

/** A status as a word, an icon and a color. Shows nothing without a status. */
export const StatusPill = ({ status }: { status?: string | null }) => {
  if (!status) {
    return null;
  }

  const { color, icon } = getStatusLook(status);

  return (
    <Chip
      size="small"
      color={color}
      label={getStatusLabel(status)}
      icon={<Icon name={icon} strokeWidth={2.2} />}
      sx={{ "& .MuiChip-icon": { color: "inherit", fontSize: 14, ml: 1 } }}
    />
  );
};
