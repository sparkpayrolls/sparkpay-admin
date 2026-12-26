import { render, screen } from "@testing-library/react";
import { getStatusLook } from "./status";
import { StatusPill } from "./status-pill.component";

describe("StatusPill", () => {
  it.each([
    ["successful", "Successful"],
    ["pending-approval", "Pending approval"],
    ["CANCELLED", "Cancelled"],
    ["something_new", "Something new"],
  ])("shows %s as %s", (status, label) => {
    render(<StatusPill status={status} />);

    expect(screen.getByText(label)).toBeInTheDocument();
  });

  it("shows nothing when there is no status", () => {
    const { container } = render(<StatusPill status={undefined} />);

    expect(container).toBeEmptyDOMElement();
  });

  it("never makes a failure or an unknown status look like a success", () => {
    ["failed", "rejected", "blocked", "something_new"].forEach((status) =>
      expect(getStatusLook(status).color).not.toBe("success")
    );
  });
});
