import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { configureStore } from "@reduxjs/toolkit";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router-dom";
import hrRequestCount from "../../state/reducers/hr-request-count/hr-request-count.reducer";
import { CountrySection, WaitingHrRequests } from "./components";

jest.mock("../../helpers/api/api", () => ({ $api: {} }));

describe("WaitingHrRequests", () => {
  const show = (count: number | null) =>
    render(
      <Provider
        store={configureStore({
          reducer: { hrRequestCount },
          preloadedState: { hrRequestCount: count },
        })}
      >
        <MemoryRouter>
          <WaitingHrRequests />
        </MemoryRouter>
      </Provider>
    );

  it.each([
    [1, "1 company is waiting for HR features"],
    [2, "2 companies are waiting for HR features"],
  ])("says when %d wait, with the way there", (count, words) => {
    show(count);
    expect(screen.getByText(words)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "See requests" })).toHaveAttribute(
      "href",
      "/hr-requests"
    );
  });

  it.each([0, null])("shows nothing for %p", (count) => {
    const { container } = show(count);
    expect(container).toBeEmptyDOMElement();
  });
});

describe("CountrySection", () => {
  it("starts closed, and opens and closes from its heading", async () => {
    render(<CountrySection name="Ghana">figures</CountrySection>);
    const heading = screen.getByRole("button", { name: "Ghana" });

    expect(heading).toHaveAttribute("aria-expanded", "false");
    expect(screen.getByText("figures")).not.toBeVisible();

    fireEvent.click(heading);
    expect(heading).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("figures")).toBeVisible();

    fireEvent.click(heading);
    await waitFor(() => expect(screen.getByText("figures")).not.toBeVisible());
  });

  it("can start open", () => {
    render(
      <CountrySection name="Nigeria" defaultOpen>
        figures
      </CountrySection>
    );

    expect(screen.getByText("figures")).toBeVisible();
  });
});
