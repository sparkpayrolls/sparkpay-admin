import { render, screen } from "@testing-library/react";
import { AnalyticsCard } from "./components";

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
