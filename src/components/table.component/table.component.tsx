import {
  Box,
  TableContainer,
  Table as T,
  Toolbar,
  Typography,
  TableCell,
  IconButton,
  Menu,
  MenuItem,
  Paper,
} from "@mui/material";
import { PropsWithChildren, useState } from "react";
import { Util } from "../../helpers/util/util";
import { AppButton } from "../button.component/button.component";
import { TableMoreCellProps } from "./types";
import { Icon } from "../icon.component/icon.component";

export const AppTable = (props: PropsWithChildren<{}>) => {
  return <Paper className="table__card">{props.children}</Paper>;
};

AppTable.Toolbar = (props: PropsWithChildren<{}>) => {
  return (
    <Toolbar className="table__toolbar" disableGutters>
      {props.children}
    </Toolbar>
  );
};

AppTable.Title = (props: PropsWithChildren<{}>) => {
  return (
    <Typography variant="h6" component="h2">
      {props.children}
    </Typography>
  );
};

AppTable.Tools = (props: PropsWithChildren<{}>) => {
  return <Box className="table__toolbar-tools">{props.children}</Box>;
};

const TableButton: typeof AppButton = (props) => {
  const className = Util.classNames(props.className, "table__tool-bar-button");

  return <AppButton {...props} variant="outlined" className={className} />;
};

AppTable.Button = TableButton;

AppTable.Container = (props: PropsWithChildren<{ label?: string }>) => {
  return (
    <TableContainer
      className="table__container"
      // so the keyboard can scroll it
      tabIndex={0}
      role="region"
      aria-label={props.label}
    >
      {props.children}
    </TableContainer>
  );
};

AppTable.Table = (props: PropsWithChildren<{}>) => {
  return <T stickyHeader>{props.children}</T>;
};

const TableMoreCell = (props: TableMoreCellProps) => {
  const [anchorEl, setAnchorEl] = useState<HTMLButtonElement | null>(null);
  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget);
  };
  const handleClose = () => {
    setAnchorEl(null);
  };

  return (
    <TableCell padding="none" align="right" sx={{ pr: 1 }}>
      <IconButton
        onClick={handleClick}
        aria-label="Row actions"
        aria-haspopup="menu"
      >
        <Icon name="dots-vertical" className="table__icon" />
      </IconButton>
      <Menu
        open={!!anchorEl}
        anchorEl={anchorEl}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
        onClose={handleClose}
        PaperProps={{ sx: { minWidth: 180 } }}
      >
        {props.options.map((option) => (
          <MenuItem
            key={option.label}
            onClick={() => {
              handleClose();
              option.onClick?.();
            }}
          >
            {option.label}
          </MenuItem>
        ))}
      </Menu>
    </TableCell>
  );
};

AppTable.MoreCell = TableMoreCell;
