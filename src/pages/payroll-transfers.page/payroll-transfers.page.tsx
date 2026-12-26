import { DataTable } from "../../components/datatable.component/datatable.component";
import { AppTable } from "../../components/table.component/table.component";
import { WithAuth } from "../../hoc/with-auth.hoc/with-auth.hoc";
import { DashboardLayout } from "../../layouts/dashboard.layout/dashboard.layout";
import { usePayrollTransfersPageContext } from "./hooks";
import { PayrollEmployeeTableFilterContent } from "./payroll-employee-table-filter-content.component";

function _PayrollTransfersPage() {
  const {
    count,
    data,
    filterFormContext,
    headRow,
    loading,
    params,
    shouldRefresh,
    title,
    handlePageChange,
    handleRowsPerPageChange,
    refresh,
    search,
    onSearchChange,
    retryFailedTransfer,
    transformDateValue,
  } = usePayrollTransfersPageContext();

  return (
    <DashboardLayout loading={loading}>
      <DataTable
        loading={loading}
        count={count}
        rowsPerPage={params.limit || 10}
        page={params.page || 0}
        onPageChange={handlePageChange}
        onRowsPerPageChange={handleRowsPerPageChange}
        data={data}
        headRow={headRow}
        refresh={refresh}
        search={search}
        searchPlaceholder="Search by employee name"
        onSearchChange={onSearchChange}
        shouldRefresh={shouldRefresh}
        title={title}
        filterContent={
          <PayrollEmployeeTableFilterContent
            transformDateValue={transformDateValue}
            formContext={filterFormContext as any}
          />
        }
        toolBarContent={
          <AppTable.Button onClick={() => retryFailedTransfer([])}>
            Retry failed
          </AppTable.Button>
        }
      />
    </DashboardLayout>
  );
}

const PayrollTransfersPage = WithAuth(_PayrollTransfersPage);

export default PayrollTransfersPage;
