export type TableMoreCellOption = {
  onClick?(): void;
  label: string;
};

export type TableMoreCellProps = {
  options: TableMoreCellOption[];
};
