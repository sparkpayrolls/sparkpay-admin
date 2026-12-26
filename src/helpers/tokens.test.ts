import { colors, cssVariables, statusColors } from "./tokens";

const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5]
    .map((start) => parseInt(hex.slice(start, start + 2), 16) / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

const contrast = (a: string, b: string) => {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
};

describe("design values", () => {
  it.each(Object.entries(statusColors))(
    "%s status text is readable on its background",
    (_name, { text, background }) => {
      expect(contrast(text, background)).toBeGreaterThanOrEqual(4.5);
    }
  );

  it.each([
    ["body text on a card", colors.text, colors.surface],
    ["body text on the page", colors.text, colors.canvas],
    ["titles on the page", colors.heading, colors.canvas],
    ["button text", colors.surface, colors.brand],
    ["brand text on its tint", colors.brand, colors.brandTint],
  ])("%s is readable", (_name, front, back) => {
    expect(contrast(front, back)).toBeGreaterThanOrEqual(4.5);
  });

  it("names the CSS variables the stylesheet uses", () => {
    expect(cssVariables["--brand-dark"]).toBe(colors.brandDark);
  });
});
