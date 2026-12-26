import { DataTable } from "../../components/datatable.component/datatable.component";
import { AppTable } from "../../components/table.component/table.component";
import { WithAuth } from "../../hoc/with-auth.hoc/with-auth.hoc";
import { DashboardLayout } from "../../layouts/dashboard.layout/dashboard.layout";
import { useTrannsferPageContext } from "./hooks";
import { TransfersTableFilterContent } from "./transfer-table-filter-content.component";

function _TransfersPage() {
  const {
    count,
    data,
    filterFormContext,
    headerRow,
    loading,
    onPageChange,
    onRowsPerPageChange,
    page,
    rowsPerPage,
    refresh,
    search,
    onSearchChange,
    retryFailedTransfer,
    shouldRefresh,
    title,
  } = useTrannsferPageContext();

  return (
    <DashboardLayout loading={loading}>
      <DataTable
        loading={loading}
        count={count}
        data={data}
        headRow={headerRow}
        onPageChange={onPageChange}
        page={page}
        rowsPerPage={rowsPerPage}
        onRowsPerPageChange={onRowsPerPageChange}
        refresh={refresh}
        search={search}
        searchPlaceholder="Search by account name or reference"
        onSearchChange={onSearchChange}
        shouldRefresh={shouldRefresh}
        title={title}
        filterContent={
          <TransfersTableFilterContent formContext={filterFormContext} />
        }
        toolBarContent={
          <AppTable.Button onClick={() => retryFailedTransfer()}>
            Retry failed
          </AppTable.Button>
        }
      />
    </DashboardLayout>
  );
}

const TransfersPage = WithAuth(_TransfersPage);

export default TransfersPage;
