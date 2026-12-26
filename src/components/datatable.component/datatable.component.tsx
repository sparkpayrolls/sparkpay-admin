import {
  Box,
  Button,
  Popover,
  Snackbar,
  TableBody,
  TableCell,
  TableHead,
  TablePagination,
  TableRow,
} from "@mui/material";
import { IF } from "../if.component/if.component";
import { SearchField } from "../search-field.component";
import { AppTable } from "../table.component/table.component";
import { Util } from "../../helpers/util/util";
import { useDataTableContext } from "./hooks";
import { DataTableProps } from "./types";
import { Icon } from "../icon.component/icon.component";

export const DataTable = (props: DataTableProps) => {
  const {
    count,
    data = [],
    filterContent,
    headRow,
    loading,
    rowsPerPage,
    rowsPerPageOptions = [10, 100, 1000, { value: -1, label: "All" }],
    shouldRefresh,
    title,
    toolBarContent,
    search,
    searchPlaceholder,
    onSearchChange,
    onRowsPerPageChange,
    refresh,
  } = props;
  const {
    anchorEl,
    page,
    closeFilterPopover,
    onPageChange,
    showFilterPopover,
  } = useDataTableContext(props);

  return (
    <Box>
      <IF condition={!!data.length || !shouldRefresh}>
        <AppTable>
          <AppTable.Toolbar>
            <IF condition={!!title}>
              <AppTable.Title>{title}</AppTable.Title>
            </IF>

            <AppTable.Tools>
              <IF condition={!!onSearchChange}>
                <SearchField
                  value={search}
                  placeholder={searchPlaceholder}
                  onChange={onSearchChange as (value: string) => void}
                />
              </IF>

              <IF condition={!!refresh}>
                <AppTable.Button
                  onClick={refresh}
                  endIcon={<Icon name="refresh" className="table__icon" />}
                >
                  Refresh
                </AppTable.Button>
              </IF>

              <IF condition={!!filterContent}>
                <AppTable.Button
                  onClick={showFilterPopover}
                  endIcon={
                    <Icon
                      name="adjustments-horizontal"
                      className="table__icon"
                    />
                  }
                >
                  Filter
                </AppTable.Button>
                <Popover
                  open={!!anchorEl}
                  anchorEl={anchorEl}
                  anchorOrigin={{
                    vertical: "bottom",
                    horizontal: "left",
                  }}
                  onClose={closeFilterPopover}
                  PaperProps={{ className: "table__filter-popover" }}
                >
                  {filterContent}
                </Popover>
              </IF>

              {toolBarContent}
            </AppTable.Tools>
          </AppTable.Toolbar>

          <AppTable.Container label={title}>
            <AppTable.Table>
              <TableHead>
                <TableRow>
                  {headRow.map(({ label, align }) => (
                    <TableCell key={label} align={align}>
                      {label}
                    </TableCell>
                  ))}
                  <TableCell padding="none"></TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {data.map(({ cells, moreOptions }, i) => (
                  <TableRow key={`items_${i}`} hover>
                    {cells.map((cell, j) => {
                      const { align, strong, wrap } = headRow[j] || {};
                      const label = cell?.hasOwnProperty("label")
                        ? (cell as any)["label"]
                        : cell;

                      return (
                        <TableCell
                          key={`cell_${j}`}
                          align={align}
                          className={Util.classNames("table__cell", {
                            "table__cell--strong": !!strong,
                            "table__cell--wrap": !!wrap,
                          })}
                          {...(j === 0 && { component: "th", scope: "row" })}
                        >
                          {label}
                        </TableCell>
                      );
                    })}
                    {moreOptions?.length ? (
                      <AppTable.MoreCell options={moreOptions} />
                    ) : (
                      <TableCell padding="none"></TableCell>
                    )}
                  </TableRow>
                ))}
                <IF condition={!data.length && !loading}>
                  <TableRow>
                    <TableCell
                      colSpan={headRow.length + 1}
                      align="center"
                      sx={{ py: 6 }}
                    >
                      Nothing to show
                    </TableCell>
                  </TableRow>
                </IF>
              </TableBody>
            </AppTable.Table>
          </AppTable.Container>
          <TablePagination
            rowsPerPageOptions={rowsPerPageOptions}
            component="div"
            count={count}
            rowsPerPage={rowsPerPage}
            page={page}
            onPageChange={onPageChange}
            onRowsPerPageChange={onRowsPerPageChange}
          />
        </AppTable>
      </IF>
      <Snackbar
        open={shouldRefresh}
        message="This list did not load. Check your connection and try again."
        anchorOrigin={{
          vertical: "bottom",
          horizontal: "right",
        }}
        action={
          <Button color="secondary" size="small" onClick={refresh}>
            Try again
          </Button>
        }
      />
    </Box>
  );
};
