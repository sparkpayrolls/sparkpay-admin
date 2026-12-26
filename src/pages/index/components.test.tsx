import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { AnalyticsCard, CountrySection } from "./components";

const naira = (value: number) => `₦ ${value}`;

describe("AnalyticsCard", () => {
  it("shows only the figure and label for an all-time total", () => {
    render(
      <AnalyticsCard icon="cash" label="Revenue" value={5} format={naira} />
    );

    expect(screen.getByText("₦ 5")).toBeInTheDocument();
    expect(screen.queryByText(/last month/)).not.toBeInTheDocument();
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
  });

  it.each([
    [5, 3, "Up on last month"],
    [3, 5, "Down on last month"],
    [5, 5, "Same as last month"],
    [5, 0, "Up on last month"],
  ])("compares %d with %d last month", (value, previous, label) => {
    render(
      <AnalyticsCard
        icon="cash"
        label="Revenue"
        value={value}
        previous={previous}
        format={naira}
      />
    );

    expect(screen.getByRole("img", { name: label })).toBeInTheDocument();
    expect(screen.getByText(`₦ ${previous} last month`)).toBeInTheDocument();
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
