import { ThemeOptions } from "@mui/material";
import { colors, fontFamily, radius, shadows, statusColors } from "./tokens";

const { success, info, warning, error, neutral } = statusColors;
const text = (size: number, line: number, fontWeight: number) => ({
  fontSize: `${size / 16}rem`,
  lineHeight: `${line / 16}rem`,
  fontWeight,
  letterSpacing: 0,
});
const softAlert = (tone: { text: string; background: string }) => ({
  color: tone.text,
  backgroundColor: tone.background,
  "& .MuiAlert-icon": { color: tone.text },
  "& .MuiAlert-action": { whiteSpace: "nowrap" },
});

export const themeOptions: ThemeOptions = {
  palette: {
    mode: "light",
    primary: { main: colors.brand, dark: colors.brandDark },
    secondary: { main: colors.surface },
    background: { default: colors.canvas, paper: colors.surface },
    text: {
      primary: colors.heading,
      secondary: colors.text,
      disabled: colors.muted,
    },
    error: { main: error.text },
    warning: { main: warning.text },
    success: { main: success.text },
    info: { main: info.text },
    grey: { 50: colors.canvas, 200: neutral.background },
    divider: colors.line,
  },
  typography: {
    fontFamily,
    fontWeightBold: 600,
    h1: text(28, 36, 600),
    h2: text(24, 32, 600),
    h3: text(18, 26, 600),
    h4: text(22, 30, 700),
    h5: text(18, 26, 600),
    h6: text(16, 24, 600),
    subtitle1: text(16, 24, 600),
    subtitle2: text(14, 21, 600),
    body1: text(14, 21, 400),
    body2: text(14, 21, 400),
    button: { ...text(14, 21, 600), textTransform: "none" },
    caption: text(13, 20, 400),
    overline: { ...text(13, 20, 400), textTransform: "none" },
  },
  shape: { borderRadius: radius.control },
  spacing: 8,
  components: {
    MuiButtonBase: {
      styleOverrides: {
        root: {
          "&.Mui-focusVisible": {
            outline: `2px solid ${colors.brand}`,
            outlineOffset: 2,
          },
        },
      },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: { minHeight: 44, padding: "0 16px" },
        outlinedPrimary: {
          color: colors.heading,
          borderColor: colors.field,
          backgroundColor: colors.surface,
          "&:hover": {
            color: colors.brand,
            borderColor: colors.brand,
            backgroundColor: colors.surface,
          },
        },
        textPrimary: { "&:hover": { backgroundColor: colors.brandTint } },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          minHeight: 44,
          backgroundColor: colors.surface,
          "&:hover .MuiOutlinedInput-notchedOutline": {
            borderColor: colors.text,
          },
          "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
            borderColor: colors.brand,
          },
          "&.Mui-error .MuiOutlinedInput-notchedOutline": {
            borderColor: error.text,
          },
        },
        input: {
          "&::placeholder": { color: colors.muted, opacity: 1 },
          // phones zoom in on a field with smaller text
          "@media (max-width: 600px)": { fontSize: "1rem" },
        },
        notchedOutline: { borderColor: colors.field },
      },
    },
    MuiInputLabel: {
      styleOverrides: {
        root: {
          // centers the label in a 44px field
          "&.MuiInputLabel-sizeSmall:not(.MuiInputLabel-shrink)": {
            transform: "translate(14px, 11px) scale(1)",
          },
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        rounded: { borderRadius: radius.card },
        elevation1: { boxShadow: shadows.card },
      },
    },
    MuiPopover: {
      styleOverrides: { paper: { boxShadow: shadows.popup } },
    },
    MuiMenuItem: {
      styleOverrides: {
        root: {
          minHeight: 44,
          "@media (min-width: 600px)": { minHeight: 44 },
          "&:hover, &.Mui-focusVisible": { backgroundColor: colors.brandTint },
          "&.Mui-focusVisible": { outlineOffset: -2 },
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: { borderColor: colors.line, color: colors.text },
        head: {
          fontWeight: 600,
          color: colors.heading,
          whiteSpace: "nowrap",
        },
        stickyHeader: { backgroundColor: colors.hover },
      },
    },
    MuiTableRow: {
      styleOverrides: {
        root: {
          "&.MuiTableRow-hover:hover": { backgroundColor: colors.hover },
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          fontSize: "0.8125rem",
          fontWeight: 600,
          color: neutral.text,
          backgroundColor: neutral.background,
        },
        sizeSmall: { height: 26 },
        colorPrimary: { color: info.text, backgroundColor: info.background },
        colorSecondary: {
          color: colors.heading,
          backgroundColor: colors.surface,
        },
      },
      variants: [
        {
          props: { color: "success" },
          style: {
            color: success.text,
            backgroundColor: success.background,
          },
        },
        {
          props: { color: "warning" },
          style: {
            color: warning.text,
            backgroundColor: warning.background,
          },
        },
        {
          props: { color: "error" },
          style: { color: error.text, backgroundColor: error.background },
        },
      ],
    },
    MuiAlert: {
      styleOverrides: {
        standardError: softAlert(error),
        standardWarning: softAlert(warning),
        standardSuccess: softAlert(success),
        standardInfo: softAlert(info),
      },
    },
    MuiSnackbarContent: {
      styleOverrides: { root: { backgroundColor: colors.heading } },
    },
    MuiTooltip: {
      styleOverrides: {
        tooltip: { backgroundColor: colors.heading, fontSize: "0.8125rem" },
        arrow: { color: colors.heading },
      },
    },
    MuiSwitch: {
      styleOverrides: { track: { backgroundColor: colors.muted } },
    },
  },
};
