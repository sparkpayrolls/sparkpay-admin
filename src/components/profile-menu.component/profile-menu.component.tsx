import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import Avatar from "@mui/material/Avatar";
import ButtonBase from "@mui/material/ButtonBase";
import Popover from "@mui/material/Popover";
import { useState } from "react";
import { useAppSelector } from "../../state/hooks";
import { ThemeChoice, useThemeChoice } from "../../theme/theme";

const CHOICES: { value: ThemeChoice; label: string }[] = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
  { value: "device", label: "Same as device" },
];

/** The signed-in person, and how the admin looks on this device. */
export const ProfileMenu = () => {
  const user = useAppSelector((state) => state.user);
  const { choice, setChoice } = useThemeChoice();
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const name =
    [user?.firstname, user?.lastname].filter(Boolean).join(" ") ||
    "SparkPay Admin";

  return (
    <>
      <ButtonBase
        className="profile-menu"
        aria-haspopup="dialog"
        aria-expanded={!!anchor}
        onClick={(event) => setAnchor(event.currentTarget)}
      >
        <span className="profile-menu__name">{name}</span>
        <Avatar className="profile-menu__avatar">
          {name.charAt(0).toUpperCase()}
        </Avatar>
        <KeyboardArrowDownIcon className="profile-menu__chevron" aria-hidden />
      </ButtonBase>

      <Popover
        open={!!anchor}
        anchorEl={anchor}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
        PaperProps={{ className: "profile-menu__paper" }}
      >
        <fieldset className="theme-choice">
          <legend>Theme</legend>
          {CHOICES.map(({ value, label }) => (
            <label key={value}>
              <input
                type="radio"
                name="theme"
                value={value}
                checked={choice === value}
                onChange={() => setChoice(value)}
              />
              <span>{label}</span>
            </label>
          ))}
        </fieldset>
      </Popover>
    </>
  );
};
