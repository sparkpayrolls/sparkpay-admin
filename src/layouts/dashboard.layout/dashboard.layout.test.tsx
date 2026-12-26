import { configureStore } from "@reduxjs/toolkit";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router-dom";
import userReducer from "../../state/reducers/user/user.reducer";
import { DashboardLayout } from "./dashboard.layout";

jest.mock("../../helpers/api/api", () => ({
  $api: { registerInterceptors: jest.fn() },
}));

// jsdom has no screen width, so the layout shows its phone menu
const renderAt = (address: string) =>
  render(
    <Provider store={configureStore({ reducer: { user: userReducer } })}>
      <MemoryRouter initialEntries={[address]}>
        <DashboardLayout>Page content</DashboardLayout>
      </MemoryRouter>
    </Provider>,
  );
const openMenu = () =>
  fireEvent.click(screen.getByRole("button", { name: "Open menu" }));
const expectMenuClosed = () =>
  waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());

describe("DashboardLayout", () => {
  it.each([
    ["/", "Overview"],
    ["/invites", "Signup Invites"],
    ["/companies/abc/features", "Companies"],
    ["/unknown", "Overview"],
  ])("titles %s as %s", (address, title) => {
    renderAt(address);

    expect(
      screen.getByRole("heading", { level: 1, name: title }),
    ).toBeInTheDocument();
  });

  it("opens the phone menu, and closes it with Escape or the X", async () => {
    renderAt("/");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    openMenu();
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
    await expectMenuClosed();

    openMenu();
    fireEvent.click(screen.getByRole("button", { name: "Close menu" }));
    await expectMenuClosed();
  });

  it("closes the phone menu when a page is chosen", async () => {
    renderAt("/");

    openMenu();
    fireEvent.click(screen.getByRole("link", { name: "Companies" }));

    await expectMenuClosed();
    expect(
      screen.getByRole("heading", { level: 1, name: "Companies" }),
    ).toBeInTheDocument();
  });
});
