import SvgIcon, { SvgIconProps } from "@mui/material/SvgIcon";
import { IconName, iconPaths } from "./icon-paths";

/**
 * An outline icon, sized and colored like any MUI icon. Screen readers skip
 * it, so a button with only an icon needs its own aria-label.
 */
export const Icon = ({
  name,
  sx,
  ...props
}: SvgIconProps & { name: IconName }) => (
  <SvgIcon
    fill="none"
    stroke="currentColor"
    strokeWidth={1.75}
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
    sx={[{ fill: "none" }, ...(Array.isArray(sx) ? sx : [sx])]}
  >
    {iconPaths[name].map((d) => (
      <path key={d} d={d} />
    ))}
  </SvgIcon>
);
