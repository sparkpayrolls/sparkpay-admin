/**
 * SparkPay's design values, from prd/v-design-refresh.md in sparkpay-planning.
 * The MUI theme reads them here; App.css reads them as `--brand` and so on.
 * Do not type a color anywhere else.
 */
export const colors = {
  brand: "#1D4ED8",
  brandDark: "#1E40AF",
  brandTint: "#EDF2FF",
  heading: "#0B2253",
  text: "#526079",
  canvas: "#F5F7FB",
  surface: "#FFFFFF",
  line: "#E3E9F1",
  field: "#C5CFDD",
  hover: "#F7F9FD",
  /** Hints, disabled text and the track of a switch. */
  muted: "#64718A",
  /** Behind an icon that sits on the brand color. */
  onBrandTint: "rgba(255, 255, 255, 0.16)",
};

/** Text and background for each kind of status. */
export const statusColors = {
  success: { text: "#0A7050", background: "#E3F8F0" },
  info: { text: colors.brand, background: colors.brandTint },
  warning: { text: "#8A5200", background: "#FEF3DF" },
  error: { text: "#B42A22", background: "#FDECEA" },
  neutral: { text: "#475571", background: "#EDF1F6" },
};

export const shadows = {
  card: "0 0 2px rgba(145, 158, 171, 0.24), 0 12px 24px -4px rgba(145, 158, 171, 0.14)",
  popup:
    "0 0 2px rgba(145, 158, 171, 0.3), 0 16px 32px -4px rgba(80, 96, 120, 0.24)",
};

export const radius = { control: 8, card: 12 };

export const fontFamily =
  'Karla, "Plus Jakarta Sans", "Segoe UI", system-ui, sans-serif';

const kebab = (name: string) =>
  name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);

/** The colors as CSS variables: `--brand-dark`, `--success-text` and so on. */
export const cssVariables = Object.fromEntries([
  ...Object.entries(colors).map(([name, value]) => [`--${kebab(name)}`, value]),
  ...Object.entries(statusColors).flatMap(([name, { text, background }]) => [
    [`--${name}-text`, text],
    [`--${name}-background`, background],
  ]),
]);
