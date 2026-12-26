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
  // in tests an svg file is drawn as its file name
  const icons = screen
    .getAllByRole("link")
    .map((link) => link.textContent?.match(/[\w-]+\.svg/)?.[0]);

  expect(icons).toHaveLength(9);
  expect(new Set(icons).size).toBe(9);
  expect(icons).not.toContain(undefined);
});
