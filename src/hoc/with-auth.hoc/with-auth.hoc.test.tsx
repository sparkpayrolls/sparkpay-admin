import { configureStore } from "@reduxjs/toolkit";
import { act, render, screen } from "@testing-library/react";
import { Provider } from "react-redux";
import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";
import { LoginForm } from "../../components/login-form.component/login-form.component";
import userReducer, {
  commitUser,
} from "../../state/reducers/user/user.reducer";
import { User } from "../../types";
import { WithAuth } from "./with-auth.hoc";

jest.mock("../../helpers/api/api", () => ({ $api: {} }));

const RequestPage = WithAuth(() => {
  const { pathname, search } = useLocation();

  return <p>Request page {pathname + search}</p>;
});

const openSignedOut = (address: string) => {
  window.history.pushState({}, "", address);
  const store = configureStore({ reducer: { user: userReducer } });
  render(
    <Provider store={store}>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginForm />} />
          <Route
            path="/companies/:companyId/hr-request"
            element={<RequestPage />}
          />
          <Route path="*" element={<p>Overview page</p>} />
        </Routes>
      </BrowserRouter>
    </Provider>
  );

  return () => {
    act(() => {
      store.dispatch(commitUser({ id: "staff-1" } as User));
    });
  };
};

afterEach(() => window.history.pushState({}, "", "/"));

it("asks to sign in, then opens the page the email linked to", () => {
  const signIn = openSignedOut("/companies/c1/hr-request?from=email&n=2");
  expect(screen.getByRole("button", { name: "Login" })).toBeInTheDocument();
  signIn();

  expect(
    screen.getByText("Request page /companies/c1/hr-request?from=email&n=2")
  ).toBeInTheDocument();
});

it.each(["//other.site", "/%5Cother.site", "https://other.site/a"])(
  "never leaves the site for %s",
  (redirect) => {
    const signIn = openSignedOut(`/login?redirect=${redirect}`);
    signIn();

    expect(screen.getByText("Overview page")).toBeInTheDocument();
    expect(window.location.host).toBe("localhost");
    expect(window.location.pathname).toBe("/");
  }
);
