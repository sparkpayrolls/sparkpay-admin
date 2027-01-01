import { Box, Button } from "@mui/material";
import { Link } from "react-router-dom";
import { DataTable } from "../../components/datatable.component/datatable.component";
import { HrSuiteRequestStatus } from "../../helpers/api/modules/hr-suite-requests/types";
import { formatDay, listWords } from "../../helpers/hr-charges/hr-charges";
import { moduleLabel } from "../../helpers/hr-plans/hr-plans";
import { WithAuth } from "../../hoc/with-auth.hoc/with-auth.hoc";
import { DashboardLayout } from "../../layouts/dashboard.layout/dashboard.layout";
import { useHrRequestsPageContext } from "./hooks";

const STATUSES: Record<HrSuiteRequestStatus, string> = {
  waiting: "Waiting",
  switched_on: "Switched on",
  closed: "Closed",
};
const FILTERS = [
  ...(Object.keys(STATUSES) as HrSuiteRequestStatus[]).map((value) => ({
    value,
    label: STATUSES[value],
  })),
  { value: "" as const, label: "All" },
];

function _HrRequestsPage() {
  const ctx = useHrRequestsPageContext();

  const rows = ctx.requests.map((request) => ({
    cells: [
      {
        label: (
          <Link
            to={`/companies/${request.company.id}/hr-request`}
            state={{ companyName: request.company.name }}
          >
            {request.company.name}
          </Link>
        ),
      },
      {
        label: request.features?.length
          ? listWords(request.features.map(moduleLabel))
          : "The HR Suite",
      },
      {
        label: request.requestedBy ? (
          <Box>
            <div>{request.requestedBy.name}</div>
            <div style={{ fontSize: 12, color: "var(--text)" }}>
              {request.requestedBy.email}
            </div>
          </Box>
        ) : (
          "No longer has an account"
        ),
      },
      { label: formatDay(request.requestedAt) },
      { label: STATUSES[request.status], isStatus: true },
      { label: request.answeredAt ? formatDay(request.answeredAt) : "" },
    ],
    moreOptions: [
      { label: "Open request", onClick: () => ctx.open(request) },
      ...(request.status === "waiting"
        ? [{ label: "Close", onClick: () => ctx.close(request) }]
        : []),
    ],
  }));

  return (
    <DashboardLayout loading={ctx.loading}>
      <DataTable
        title={`${ctx.count} HR request${ctx.count === 1 ? "" : "s"}`}
        count={ctx.count}
        data={rows}
        headRow={[
          { label: "Company" },
          { label: "Asked for" },
          { label: "Asked by" },
          { label: "Asked on" },
          { label: "Status" },
          { label: "Answered on" },
        ]}
        page={ctx.page}
        rowsPerPage={ctx.rowsPerPage}
        onPageChange={ctx.onPageChange}
        onRowsPerPageChange={ctx.onRowsPerPageChange}
        refresh={ctx.refresh}
        toolBarContent={
          <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
            {FILTERS.map(({ label, value }) => (
              <Button
                key={label}
                size="small"
                variant={ctx.status === value ? "contained" : "text"}
                onClick={() => ctx.onFilterStatus(value)}
              >
                {label}
              </Button>
            ))}
          </Box>
        }
      />
    </DashboardLayout>
  );
}

const HrRequestsPage = WithAuth(_HrRequestsPage);

export default HrRequestsPage;
