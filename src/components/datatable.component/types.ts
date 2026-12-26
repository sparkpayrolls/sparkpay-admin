import React, { ReactNode } from "react";
import { TableMoreCellOption } from "../table.component/types";

export type DataTableTableCell =
  | ReactNode
  | {
      label: string | ReactNode;
    };

export type DataTableHeadCell = {
  label: string;
  /** For amounts and counts. */
  align?: "right";
  /** The name people look for in the row. */
  strong?: boolean;
  /** For sentences, such as a failure reason. */
  wrap?: boolean;
};

export type DataTableProps = {
  title?: string;
  refresh?(): unknown;
  filterContent?: React.ReactNode;
  headRow: DataTableHeadCell[];
  loading?: boolean;
  data?: { cells: DataTableTableCell[]; moreOptions?: TableMoreCellOption[] }[];
  rowsPerPageOptions?: (
    | number
    | {
        value: number;
        label: string;
      }
  )[];
  count: number;
  rowsPerPage: number;
  page: number;
  onPageChange: (
    event: React.MouseEvent<HTMLButtonElement, MouseEvent> | null,
    page: number
  ) => void;
  onRowsPerPageChange?:
    | React.ChangeEventHandler<HTMLInputElement | HTMLTextAreaElement>
    | undefined;
  shouldRefresh?: boolean;
  toolBarContent?: React.ReactNode;
  search?: string;
  searchPlaceholder?: string;
  onSearchChange?(value: string): void;
};
