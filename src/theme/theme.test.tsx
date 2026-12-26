import { fireEvent, render, screen } from "@testing-library/react";
import { readFileSync } from "fs";
import { ProfileMenu } from "../components/profile-menu.component/profile-menu.component";
import { AppThemeProvider, THEME_KEY } from "./theme";

jest.mock("../state/hooks", () => ({
  useAppSelector: () => ({ firstname: "Ada", lastname: "Obi" }),
}));

const theme = () => document.documentElement.getAttribute("data-theme");
const device = (dark: boolean) => {
  window.matchMedia = (() => ({
    matches: dark,
    addEventListener: () => {},
    removeEventListener: () => {},
  })) as unknown as typeof window.matchMedia;
};
const show = () =>
  render(
    <AppThemeProvider>
      <ProfileMenu />
    </AppThemeProvider>
  );

beforeEach(() => window.localStorage.clear());

it("follows the device until someone chooses, then remembers", () => {
  device(true);
  const { unmount } = show();
  expect(theme()).toBe("dark");

  fireEvent.click(screen.getByRole("button", { name: /Ada Obi/ }));
  expect(
    screen.getByLabelText<HTMLInputElement>("Same as device").checked
  ).toBe(true);
  fireEvent.click(screen.getByLabelText("Light"));
  expect(theme()).toBe("light");

  unmount();
  show();
  expect(theme()).toBe("light");
});

it("ignores a saved value it does not know", () => {
  device(false);
  window.localStorage.setItem(THEME_KEY, "purple");
  show();

  expect(theme()).toBe("light");
});

it("uses the same key in the page that runs before the app", () => {
  expect(readFileSync("public/index.html", "utf8")).toContain(
    `getItem("${THEME_KEY}")`
  );
});
