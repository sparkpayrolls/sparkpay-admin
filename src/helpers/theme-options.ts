import { ThemeOptions } from "@mui/material";
import type {} from "@mui/x-date-pickers/themeAugmentation";
import tokens from "./design-tokens.json";

export type ThemeMode = "light" | "dark";
type Token = { name: string; value: { light: string; dark: string } };

/** A design system color, for the parts of Material UI that need a value. */
export const tokenValue = (name: string, mode: ThemeMode) => {
  const token = (tokens.color.tokens as Token[]).find((t) => t.name === name);
  if (!token) throw new Error(`No color called ${name}`);

  return token.value[mode];
};

export const radius = { small: 4, medium: 8, large: 12 };

const alertColors = (name: string, text = `var(--${name}-text)`) => ({
  backgroundColor: `var(--${name}-background)`,
  color: "var(--heading)",
  "& .MuiAlert-icon": { color: text },
});

export const themeOptions = (mode: ThemeMode): ThemeOptions => {
  const color = (name: string) => tokenValue(name, mode);
  const oneColor = (name: string) => ({
    main: color(name),
    light: color(name),
    dark: color(name),
  });

  return {
    palette: {
      mode,
      // Text and outlines. Solid buttons use brand: see MuiButton below.
      primary: { ...oneColor("link"), contrastText: color("surface") },
      secondary: {
        main: "#ffffff",
        contrastText: tokenValue("heading", "light"),
      },
      background: {
        default: color("surface"),
        paper: color("surface-raised"),
      },
      text: {
        primary: color("heading"),
        secondary: color("text"),
        disabled: color("muted"),
      },
      error: oneColor("error-text"),
      warning: oneColor("warning-text"),
      success: oneColor("success-text"),
      info: oneColor("link"),
      divider: color("line-strong"),
    },
    typography: {
      fontSize: 1,
      fontWeightLight: 300,
      htmlFontSize: 1,
      fontFamily: "var(--font-app)",
      h1: {
        fontSize: "3rem",
        fontWeight: 600,
        lineHeight: "3.5rem",
        letterSpacing: "0px",
      },
      h2: {
        fontSize: "2.25rem",
        fontWeight: 600,
        lineHeight: "2.5rem",
        letterSpacing: "0.25px",
      },
      // page titles
      h3: {
        fontSize: "1.75rem",
        fontWeight: 700,
        lineHeight: "2rem",
        letterSpacing: "-0.01em",
        color: "var(--title)",
      },
      // big numbers
      h4: {
        fontSize: "1.5rem",
        fontWeight: 700,
        lineHeight: "2rem",
        letterSpacing: "0px",
      },
      // section titles
      h5: {
        fontSize: "1.125rem",
        fontWeight: 700,
        lineHeight: "1.5rem",
        letterSpacing: "0px",
      },
      h6: {
        fontSize: "1rem",
        fontWeight: 700,
        lineHeight: "1.5rem",
        letterSpacing: "0px",
      },
      subtitle1: {
        fontSize: "1rem",
        fontWeight: 600,
        lineHeight: "1.5rem",
        letterSpacing: "0.2px",
      },
      subtitle2: {
        fontSize: "0.875rem",
        fontWeight: 600,
        lineHeight: "1rem",
        letterSpacing: "0px",
      },
      body1: {
        fontSize: "1rem",
        fontWeight: 400,
        lineHeight: "1.5rem",
        letterSpacing: "0px",
      },
      body2: {
        fontSize: "0.875rem",
        fontWeight: 400,
        lineHeight: "1.25rem",
        letterSpacing: "0px",
      },
      button: {
        fontSize: "1rem",
        fontWeight: 500,
        lineHeight: "1.5rem",
        letterSpacing: "0px",
        textTransform: "none",
      },
      caption: {
        fontSize: "0.75rem",
        fontWeight: 400,
        lineHeight: "1rem",
        letterSpacing: "0px",
      },
      overline: {
        fontSize: "0.625rem",
        fontWeight: 400,
        lineHeight: "1rem",
        letterSpacing: "0.2px",
      },
    },
    shape: { borderRadius: radius.medium },
    spacing: 8,
    components: {
      MuiPaper: {
        styleOverrides: {
          // no lighter tint in dark, and no shadow on cards
          root: { backgroundImage: "none" },
          elevation1: {
            backgroundColor: "transparent",
            boxShadow: "none",
            border: "1px solid var(--line-strong)",
          },
          elevation8: { boxShadow: "var(--shadow-raised)" },
          elevation16: { boxShadow: "var(--shadow-raised)" },
        },
      },
      MuiBackdrop: {
        styleOverrides: {
          root: {
            backgroundColor: "var(--overlay)",
            "&.MuiBackdrop-invisible": { backgroundColor: "transparent" },
          },
        },
      },
      MuiButton: {
        defaultProps: { disableElevation: true },
        styleOverrides: {
          containedPrimary: {
            backgroundColor: "var(--brand)",
            color: "var(--on-brand)",
            "&:hover": { backgroundColor: "var(--brand-dark)" },
          },
          containedError: {
            backgroundColor: "var(--error-solid)",
            color: "var(--on-brand)",
            "&:hover": { backgroundColor: "var(--error-solid)" },
          },
          // Modern second button: a quiet outline with heading words
          outlinedPrimary: {
            borderColor: "var(--field)",
            color: "var(--heading)",
            "&:hover": {
              borderColor: "var(--heading)",
              backgroundColor: "transparent",
            },
          },
          contained: {
            "&.Mui-disabled": {
              backgroundColor: "var(--neutral-background)",
              color: "var(--neutral-text)",
            },
          },
        },
      },
      MuiOutlinedInput: {
        styleOverrides: {
          // Modern form boxes: the page's own background, a clear outline
          root: {
            borderRadius: radius.medium,
            backgroundColor: "var(--surface)",
            "&:hover .MuiOutlinedInput-notchedOutline": {
              borderColor: "var(--heading)",
            },
            "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
              borderColor: "var(--focus)",
              borderWidth: 1,
            },
            "&.Mui-error .MuiOutlinedInput-notchedOutline": {
              borderColor: "var(--error-text)",
            },
          },
          notchedOutline: { borderColor: "var(--field)" },
          input: {
            "&::placeholder": { color: "var(--muted)", opacity: 1 },
          },
        },
      },
      MuiSwitch: {
        styleOverrides: {
          track: { backgroundColor: "var(--muted)", opacity: 1 },
          switchBase: {
            color: "#ffffff",
            "&.Mui-checked": { color: "#ffffff" },
            "&.Mui-checked + .MuiSwitch-track": {
              backgroundColor: "var(--brand)",
              opacity: 1,
            },
          },
          thumb: { border: "1px solid var(--field)" },
        },
      },
      MuiPickersDay: {
        styleOverrides: {
          root: {
            borderRadius: radius.small,
            backgroundColor: "transparent",
            color: "var(--heading)",
            fontSize: "0.875rem",
            fontVariantNumeric: "tabular-nums",
            "&:hover": { backgroundColor: "var(--hover)" },
            "&.Mui-selected, &.Mui-selected:hover, &.Mui-selected:focus": {
              backgroundColor: "var(--brand)",
              color: "var(--on-brand)",
              fontWeight: 600,
            },
            "&.Mui-disabled": {
              color: "var(--muted)",
              textDecoration: "line-through",
            },
          },
          today: {
            color: "var(--link)",
            fontWeight: 600,
            "&:not(.Mui-selected)": { borderColor: "var(--link)" },
          },
        },
      },
      MuiLinearProgress: {
        styleOverrides: {
          root: {
            height: 8,
            borderRadius: radius.small,
            backgroundColor: "var(--neutral-background)",
          },
          bar: { borderRadius: radius.small, backgroundColor: "var(--brand)" },
        },
      },
      MuiMenuItem: {
        styleOverrides: {
          root: {
            "&:hover": { backgroundColor: "var(--hover)" },
            "&.Mui-selected, &.Mui-selected:hover": {
              backgroundColor: "var(--brand-wash)",
            },
          },
        },
      },
      MuiTableCell: {
        styleOverrides: {
          root: {
            fontSize: "0.875rem",
            lineHeight: "1.25rem",
            letterSpacing: 0,
            fontVariantNumeric: "tabular-nums",
            borderBottom: "1px solid var(--line)",
          },
          // Legacy tables: a pale grey heading row and thin lines between rows
          head: {
            backgroundColor: "var(--table-head)",
            color: "var(--text)",
            fontWeight: 500,
            borderBottom: 0,
          },
          stickyHeader: { backgroundColor: "var(--table-head)" },
          // the same roomy rows in the smaller tables
          sizeSmall: { padding: "14px 16px" },
          body: { color: "var(--heading)" },
        },
      },
      MuiTableRow: {
        styleOverrides: {
          root: {
            "&.MuiTableRow-hover:hover": { backgroundColor: "var(--hover)" },
          },
        },
      },
      MuiChip: {
        styleOverrides: {
          root: {
            backgroundColor: "var(--neutral-background)",
            color: "var(--neutral-text)",
            "& .MuiChip-avatar": { color: "var(--on-brand)" },
          },
          colorPrimary: {
            backgroundColor: "var(--brand-wash)",
            color: "var(--link)",
          },
        },
      },
      MuiAlert: {
        styleOverrides: {
          standardError: alertColors("error"),
          standardWarning: alertColors("warning"),
          standardSuccess: alertColors("success"),
          standardInfo: {
            backgroundColor: "var(--brand-wash)",
            color: "var(--heading)",
            "& .MuiAlert-icon": { color: "var(--link)" },
          },
          filledError: {
            backgroundColor: "var(--error-solid)",
            color: "var(--on-brand)",
          },
        },
      },
      MuiAvatar: {
        styleOverrides: {
          colorDefault: {
            backgroundColor: "var(--brand)",
            color: "var(--on-brand)",
          },
        },
      },
      // dark in both themes, so the white Try again button shows
      MuiSnackbarContent: {
        styleOverrides: {
          root: {
            backgroundColor:
              mode === "light" ? "var(--heading)" : "var(--surface-raised)",
            color: "#ffffff",
          },
        },
      },
      MuiTooltip: {
        styleOverrides: {
          tooltip: {
            backgroundColor: "var(--surface-raised)",
            color: "var(--heading)",
            boxShadow: "var(--shadow-raised)",
            border: "1px solid var(--line-strong)",
          },
          arrow: { color: "var(--line-strong)" },
        },
      },
    },
  };
};
