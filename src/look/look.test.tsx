import { fireEvent, render, screen } from "@testing-library/react";
import { applyLook, currentLook, saveLook } from "./look";
import { LookTabs } from "./look-tabs.component";
import { SparkIcon, SparkIconName, sparkIcons } from "./nav-icon.component";

const FLAG = "REACT_APP_FEATURE_LOOK_TABS";
const names = Object.keys(sparkIcons) as SparkIconName[];

beforeEach(() => {
  window.localStorage.clear();
  process.env[FLAG] = "true";
});
afterAll(() => {
  delete process.env[FLAG];
});

it("stays Legacy, with no tabs, while the switch is off", () => {
  saveLook("modern");
  process.env[FLAG] = "false";
  applyLook();
  render(<LookTabs />);

  expect(document.documentElement.getAttribute("data-look")).toBe("legacy");
  expect(screen.queryByRole("group")).toBeNull();
});

it("starts as Legacy, and remembers Modern once picked", () => {
  const reload = jest.fn();
  render(<LookTabs reload={reload} />);
  fireEvent.click(screen.getByRole("button", { name: "Legacy" }));
  expect(reload).not.toHaveBeenCalled();

  fireEvent.click(screen.getByRole("button", { name: "Modern" }));
  expect(reload).toHaveBeenCalledTimes(1);
  expect(currentLook()).toBe("modern");
});

it("gives every menu item its own drawing", () => {
  const drawings = names.map(
    (name) => render(<SparkIcon name={name} />).container.innerHTML
  );

  expect(new Set(drawings).size).toBe(names.length);
});
