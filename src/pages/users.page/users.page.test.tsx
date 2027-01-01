import { configureStore } from "@reduxjs/toolkit";
import { render, screen } from "@testing-library/react";
import { PropsWithChildren } from "react";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router-dom";
import { $api } from "../../helpers/api/api";
import usersReducer from "../../state/reducers/users/users.reducer";
import UsersPage from "./users.page";

jest.mock("../../helpers/api/api", () => ({
  $api: { appUser: { getUsers: jest.fn() } },
}));
jest.mock("../../layouts/dashboard.layout/dashboard.layout", () => ({
  DashboardLayout: ({ children }: PropsWithChildren<{}>) => (
    <div>{children}</div>
  ),
}));

const user = {
  id: "user-1",
  firstname: "Ada",
  lastname: "Obi",
  email: "ada@example.test",
  createdAt: "2026-01-01",
  country: { id: "country-1", name: "Nigeria" },
  companies: [{ id: "admin-1", isRoot: true, company: { name: "Acme" } }],
};

const openPage = (record: Record<string, unknown>) => {
  ($api.appUser.getUsers as jest.Mock).mockResolvedValue({
    data: [record],
    meta: { total: 1 },
  });
  const store = configureStore({
    reducer: { users: usersReducer, user: () => ({ id: "staff-1" }) },
  });
  render(
    <Provider store={store}>
      <MemoryRouter>
        <UsersPage />
      </MemoryRouter>
    </Provider>
  );
};

it("lists a user with their country", async () => {
  openPage(user);

  expect(await screen.findByText("ada@example.test")).toBeInTheDocument();
  expect(screen.getByText("Nigeria")).toBeInTheDocument();
});

it.each([
  ["no country", { ...user, country: undefined }],
  ["a country that no longer exists", { ...user, country: null }],
  [
    "a company that no longer exists",
    { ...user, companies: [{ id: "admin-1", isRoot: true, company: null }] },
  ],
])("still lists a user with %s", async (_name, record) => {
  openPage(record);

  expect(await screen.findByText("ada@example.test")).toBeInTheDocument();
});
