import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { CountrySection } from "./components";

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
