import DarkModeIcon from "@mui/icons-material/DarkMode";
import LightModeIcon from "@mui/icons-material/LightMode";
import { ThemeMode } from "../../helpers/theme-options";
import { useThemeChoice } from "../../theme/theme";

const MODES: { mode: ThemeMode; label: string; Icon: typeof LightModeIcon }[] =
  [
    { mode: "light", label: "Light", Icon: LightModeIcon },
    { mode: "dark", label: "Dark", Icon: DarkModeIcon },
  ];

/**
 * Light or dark in one tap, at the top of every page and on the login page.
 * It saves the same choice as the profile menu, so the two always agree.
 */
export const ThemeSwitch = () => {
  const { mode, setChoice } = useThemeChoice();

  return (
    <div className="theme-switch" role="group" aria-label="Theme">
      {MODES.map(({ mode: value, label, Icon }) => (
        <button
          key={value}
          type="button"
          className="theme-switch__option"
          aria-pressed={mode === value}
          onClick={() => setChoice(value)}
        >
          <Icon aria-hidden />
          <span>{label}</span>
        </button>
      ))}
    </div>
  );
};
