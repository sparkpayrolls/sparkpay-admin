import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { DataTable } from "./datatable.component";
import { DataTableProps } from "./types";

const renderTable = (props: Partial<DataTableProps>) =>
  render(
    <DataTable
      title="1 Companies"
      headRow={[{ label: "Name" }, { label: "Balance", align: "right" }]}
      count={1}
      rowsPerPage={10}
      page={0}
      shouldRefresh={false}
      onPageChange={jest.fn()}
      {...props}
    />
  );

describe("DataTable", () => {
  it("runs the chosen row action and closes the menu", async () => {
    const onClick = jest.fn();
    renderTable({
      data: [
        {
          cells: ["Acme", { label: "5,000" }],
          moreOptions: [{ label: "Fund Wallet", onClick }],
        },
      ],
    });

    expect(screen.getByRole("rowheader", { name: "Acme" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Row actions" }));
    fireEvent.click(screen.getByRole("menuitem", { name: "Fund Wallet" }));

    expect(onClick).toHaveBeenCalledTimes(1);
    await waitFor(() =>
      expect(screen.queryByRole("menu")).not.toBeInTheDocument()
    );
  });

  it("says so when there is nothing to show, but not while loading", () => {
    const { unmount } = renderTable({ data: [], loading: true });
    expect(screen.queryByText("Nothing to show")).not.toBeInTheDocument();
    unmount();

    renderTable({ data: [], loading: false });
    expect(screen.getByText("Nothing to show")).toBeInTheDocument();
  });
});
