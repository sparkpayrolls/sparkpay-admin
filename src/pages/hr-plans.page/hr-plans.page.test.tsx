import { configureStore } from "@reduxjs/toolkit";
import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router-dom";
import { $api } from "../../helpers/api/api";
import userReducer from "../../state/reducers/user/user.reducer";
import { HrPlansView } from "./hr-plans.page";

jest.mock("../../helpers/api/api", () => ({
  $api: {
    registerInterceptors: jest.fn(),
    hrPlans: {
      listPlans: jest.fn(),
      getPlan: jest.fn(),
      createPlan: jest.fn(),
      updatePlan: jest.fn(),
    },
  },
}));

const api = $api.hrPlans as unknown as Record<string, jest.Mock>;

const people = {
  id: "p1",
  name: "People",
  description: null,
  features: ["leave", "askHr"],
  archived: false,
  createdAt: null,
  updatedAt: null,
};

const renderPage = () =>
  render(
    <Provider store={configureStore({ reducer: { user: userReducer } })}>
      <MemoryRouter initialEntries={["/hr-plans"]}>
        <HrPlansView />
      </MemoryRouter>
    </Provider>
  );

/** Waits until no dialog is open and nothing is loading. */
const settle = async () => {
  await waitFor(() =>
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
  );
  await waitFor(() =>
    expect(screen.queryByRole("progressbar")).not.toBeInTheDocument()
  );
};

beforeEach(() => {
  jest.resetAllMocks();
  api.listPlans.mockResolvedValue({ data: [people] });
});

it("lists plans with their modules", async () => {
  renderPage();

  expect(await screen.findByText("People")).toBeInTheDocument();
  expect(screen.getByText("Time off, Ask HR")).toBeInTheDocument();
  await settle();
});

it("creates a plan from the chosen modules, and needs a name and a module", async () => {
  api.createPlan.mockResolvedValue({ data: { ...people, id: "p2", name: "Talent" } });
  renderPage();

  fireEvent.click(await screen.findByRole("button", { name: "New plan" }));
  const dialog = await screen.findByRole("dialog");
  fireEvent.click(within(dialog).getByRole("button", { name: "Create plan" }));
  expect(within(dialog).getByText("Give the plan a name.")).toBeInTheDocument();
  expect(within(dialog).getByText("Choose at least one module.")).toBeInTheDocument();
  expect(api.createPlan).not.toHaveBeenCalled();

  fireEvent.change(within(dialog).getByLabelText("Plan name"), {
    target: { value: " Talent " },
  });
  fireEvent.click(within(dialog).getByLabelText("People"));
  fireEvent.click(within(dialog).getByLabelText("Approvals"));
  fireEvent.click(within(dialog).getByRole("button", { name: "Create plan" }));

  await waitFor(() =>
    expect(api.createPlan).toHaveBeenCalledWith({
      name: "Talent",
      description: null,
      features: ["people", "approvals"],
    })
  );
  // the dialog closes and the list reloads
  await settle();
  expect(api.listPlans).toHaveBeenCalledTimes(2);
});

it("archives a plan and shows its change history", async () => {
  api.getPlan.mockResolvedValue({
    data: {
      ...people,
      changes: [
        {
          id: "c1",
          action: "create",
          changedBy: "u1",
          before: null,
          after: { name: "People", description: null, features: ["leave"], archived: false },
          createdAt: "2027-01-01T10:00:00.000Z",
        },
      ],
    },
  });
  api.updatePlan.mockResolvedValue({ data: { ...people, archived: true } });
  renderPage();

  fireEvent.click(await screen.findByRole("button", { name: "Edit People" }));
  const dialog = await screen.findByRole("dialog");
  expect(await within(dialog).findByText(/created as People: Time off/)).toBeInTheDocument();
  fireEvent.click(within(dialog).getByLabelText(/Archived/));
  fireEvent.click(within(dialog).getByRole("button", { name: "Save plan" }));

  await waitFor(() =>
    expect(api.updatePlan).toHaveBeenCalledWith("p1", {
      name: "People",
      description: null,
      features: ["leave", "askHr"],
      archived: true,
    })
  );
  await settle();
  expect(api.listPlans).toHaveBeenCalledTimes(2);
});
