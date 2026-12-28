import {
  createContext,
  PropsWithChildren,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useState,
} from "react";
import { createTheme, ThemeProvider } from "@mui/material/styles";
import { ThemeMode, themeOptions } from "../helpers/theme-options";

export type ThemeChoice = ThemeMode | "device";

// public/index.html reads the same key before the page is drawn
export const THEME_KEY = "sparkpay-admin-theme";
const DARK_DEVICE = "(prefers-color-scheme: dark)";

const deviceIsDark = () => !!window.matchMedia?.(DARK_DEVICE)?.matches;

const savedChoice = (): ThemeChoice => {
  try {
    const saved = window.localStorage.getItem(THEME_KEY);

    return saved === "light" || saved === "dark" ? saved : "device";
  } catch {
    return "device";
  }
};

const ThemeChoiceContext = createContext<{
  choice: ThemeChoice;
  /** What the page shows now: the choice, or the device's when none */
  mode: ThemeMode;
  setChoice: (choice: ThemeChoice) => void;
}>({ choice: "device", mode: "light", setChoice: () => {} });

export const useThemeChoice = () => useContext(ThemeChoiceContext);

/** Light, dark, or whatever the device uses, remembered on this device. */
export const AppThemeProvider = ({ children }: PropsWithChildren<{}>) => {
  const [choice, setChoiceState] = useState(savedChoice);
  const [darkDevice, setDarkDevice] = useState(deviceIsDark);

  useEffect(() => {
    const device = window.matchMedia?.(DARK_DEVICE);
    const follow = () => setDarkDevice(deviceIsDark());
    device?.addEventListener?.("change", follow);

    return () => device?.removeEventListener?.("change", follow);
  }, []);

  const deviceMode = darkDevice ? "dark" : "light";
  const mode: ThemeMode = choice === "device" ? deviceMode : choice;

  useLayoutEffect(() => {
    document.documentElement.setAttribute("data-theme", mode);
  }, [mode]);

  const theme = useMemo(() => createTheme(themeOptions(mode)), [mode]);
  const value = useMemo(
    () => ({
      choice,
      mode,
      setChoice: (next: ThemeChoice) => {
        setChoiceState(next);
        try {
          window.localStorage.setItem(THEME_KEY, next);
        } catch {
          // storage is blocked: the choice lasts until the page closes
        }
      },
    }),
    [choice, mode]
  );

  return (
    <ThemeChoiceContext.Provider value={value}>
      <ThemeProvider theme={theme}>{children}</ThemeProvider>
    </ThemeChoiceContext.Provider>
  );
};
