import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { SideBar } from "./sidebar.component";

jest.mock("../../state/hooks", () => ({ useAppDispatch: () => jest.fn() }));

it("gives every menu item its own icon", () => {
  render(
    <MemoryRouter>
      <SideBar />
    </MemoryRouter>
  );
  const icons = screen
    .getAllByTestId(/Icon$/)
    .map((icon) => icon.getAttribute("data-testid"));

  // nine menu items and Logout
  expect(icons).toHaveLength(10);
  expect(new Set(icons).size).toBe(10);
});
