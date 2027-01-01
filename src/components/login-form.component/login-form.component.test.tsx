import { configureStore } from "@reduxjs/toolkit";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import Cookies from "js-cookie";
import { Provider } from "react-redux";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { $api } from "../../helpers/api/api";
import { HttpError } from "../../helpers/api/modules/base/http.error";
import { AUTH_TOKEN } from "../../helpers/constants";
import userReducer from "../../state/reducers/user/user.reducer";
import { LoginForm } from "./login-form.component";

jest.mock("../../helpers/api/api", () => ({
  $api: { auth: { login: jest.fn() }, registerInterceptors: jest.fn() },
}));

const login = $api.auth.login as jest.Mock;

const renderLogin = (address: string) =>
  render(
    <Provider store={configureStore({ reducer: { user: userReducer } })}>
      <MemoryRouter initialEntries={[address]}>
        <Routes>
          <Route path="/login" element={<LoginForm />} />
          <Route path="/companies" element={<p>Companies page</p>} />
        </Routes>
      </MemoryRouter>
    </Provider>
  );

const signIn = () => {
  fireEvent.change(screen.getByPlaceholderText("Email"), {
    target: { value: "staff@example.com" },
  });
  fireEvent.change(screen.getByPlaceholderText("Password"), {
    target: { value: "a-password" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Login" }));
};

describe("LoginForm", () => {
  beforeEach(() => {
    login.mockReset();
    Cookies.remove(AUTH_TOKEN);
  });

  it("signs in and opens the page the person first asked for", async () => {
    login.mockResolvedValue({
      user: { id: "user-1" },
      accessToken: "test-token",
    });
    renderLogin("/login?redirect=/companies");

    signIn();

    expect(await screen.findByText("Companies page")).toBeInTheDocument();
    expect(login).toHaveBeenCalledWith({
      username: "staff@example.com",
      password: "a-password",
    });
    expect(Cookies.get(AUTH_TOKEN)).toBe("test-token");
  });

  it("shows the reason and stays signed out when login is refused", async () => {
    login.mockRejectedValue(
      new HttpError("The email or password is not correct.", 401, {})
    );
    renderLogin("/login");

    signIn();

    expect(await screen.findByText("Not logged in")).toBeInTheDocument();
    expect(
      screen.getByText("The email or password is not correct.")
    ).toBeInTheDocument();
    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Login" })).toBeEnabled()
    );
    expect(Cookies.get(AUTH_TOKEN)).toBeUndefined();
  });
});
