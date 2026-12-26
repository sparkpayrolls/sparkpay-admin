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
    .getAllByRole("link")
    .map((link) => link.querySelector("svg.MuiSvgIcon-root")?.innerHTML)
    .filter(Boolean);

  expect(icons).toHaveLength(9);
  expect(new Set(icons).size).toBe(9);
});
