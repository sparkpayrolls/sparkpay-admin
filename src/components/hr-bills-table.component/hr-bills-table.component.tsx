import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Paper from "@mui/material/Paper";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Typography from "@mui/material/Typography";
import { Fragment, useState } from "react";
import { Link } from "react-router-dom";
import { HrBill } from "../../helpers/api/modules/hr-charges/types";
import {
  BILL_STATUSES,
  dueFor,
  formatDay,
  lineSum,
  monthLabel,
  needsWalletCheck,
  nextStep,
} from "../../helpers/hr-charges/hr-charges";
import { formatKobo } from "../../helpers/hr-plans/hr-plans";
import { snackbar } from "../../state/reducers/snackbar/snackbar.reducer";
import { StatusWord } from "../status-word.component/status-word.component";
import { BillAnswer, BillAnswerDialog, BILL_ANSWERS } from "./bill-answer.dialog";

const BillLines = ({ bill }: { bill: HrBill }) => (
  <Box sx={{ py: 1 }}>
    {bill.lines.map((line, index) => (
      <Box
        key={index}
        sx={{ display: "flex", justifyContent: "space-between", gap: 2, py: 0.5 }}
      >
        <span>
          {line.name}
          {line.kind === "plan" ? " plan" : ""}
          <Typography variant="body2" color="text.secondary">
            {lineSum(line, bill.activeEmployees)}
          </Typography>
        </span>
        <span>{formatKobo(line.totalKobo)}</span>
      </Box>
    ))}
    {bill.status === "paid" && (
      <Typography variant="body2" color="text.secondary">
        Paid{bill.paidOn ? ` on ${formatDay(bill.paidOn)}` : ""}
        {bill.paidFrom === "wallet" ? ", taken from the wallet" : ""}
        {bill.paidFrom === "manual" ? ", recorded by hand" : ""}.
        {bill.reference ? ` Reference: ${bill.reference}.` : ""}
      </Typography>
    )}
    {bill.status === "cancelled" && (
      <Typography variant="body2" color="text.secondary">
        Cancelled{bill.cancelReason ? `: ${bill.cancelReason}` : "."}
      </Typography>
    )}
  </Box>
);

type Props = {
  bills: HrBill[];
  emptyText: string;
  /** Left out on a page about one company. */
  showCompany?: boolean;
  onChanged(): void;
};

/** Monthly HR bills, each one opening onto its lines. */
export const HrBillsTable = (props: Props) => {
  const { bills, emptyText, showCompany, onChanged } = props;
  const [openId, setOpenId] = useState<string | null>(null);
  const [answer, setAnswer] = useState<BillAnswer | null>(null);
  const columns = showCompany ? 6 : 5;

  return (
    <>
      <TableContainer component={Paper}>
        <Table size="small" aria-label="HR bills">
          <TableHead>
            <TableRow>
              {showCompany && <TableCell>Company</TableCell>}
              <TableCell>Month</TableCell>
              <TableCell align="right">Employees</TableCell>
              <TableCell align="right">Total</TableCell>
              <TableCell>Status</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {!bills.length && (
              <TableRow>
                <TableCell colSpan={columns}>{emptyText}</TableCell>
              </TableRow>
            )}
            {bills.map((bill) => {
              const name = `${showCompany ? `${bill.company.name}, ` : ""}${monthLabel(
                bill.month
              )}`;
              const isOpen = openId === bill.id;

              return (
                <Fragment key={bill.id}>
                  <TableRow>
                    {showCompany && (
                      <TableCell>
                        <Link to={`/companies/${bill.company.id}/hr-request`}>
                          {bill.company.name}
                        </Link>
                      </TableCell>
                    )}
                    <TableCell>{monthLabel(bill.month)}</TableCell>
                    <TableCell align="right">{bill.activeEmployees}</TableCell>
                    <TableCell align="right">
                      {formatKobo(bill.totalKobo)}
                    </TableCell>
                    <TableCell>
                      <StatusWord status={BILL_STATUSES[bill.status]} />
                      <Typography
                        variant="body2"
                        color={
                          needsWalletCheck(bill)
                            ? "error.main"
                            : "text.secondary"
                        }
                        sx={{ minWidth: 160, maxWidth: 280 }}
                      >
                        {bill.status === "due" && `${dueFor(bill)}. `}
                        {nextStep(bill)}
                        {bill.status === "paid" &&
                          bill.paidFrom &&
                          (bill.paidFrom === "wallet"
                            ? "From the wallet"
                            : "By hand")}
                      </Typography>
                    </TableCell>
                    <TableCell align="right" sx={{ whiteSpace: "nowrap" }}>
                      <Button
                        size="small"
                        aria-expanded={isOpen}
                        aria-label={`${isOpen ? "Hide" : "Show"} lines: ${name}`}
                        onClick={() => setOpenId(isOpen ? null : bill.id)}
                      >
                        {isOpen ? "Hide" : "Show"} lines
                      </Button>
                      {(bill.status === "due" || needsWalletCheck(bill)) && (
                        <Button
                          size="small"
                          aria-label={`Mark paid: ${name}`}
                          onClick={() => setAnswer({ bill, action: "paid" })}
                        >
                          Mark paid
                        </Button>
                      )}
                      {needsWalletCheck(bill) ? (
                        <Button
                          size="small"
                          color="error"
                          aria-label={`Try again: ${name}`}
                          onClick={() => setAnswer({ bill, action: "retry" })}
                        >
                          Try again
                        </Button>
                      ) : (
                        bill.status === "due" && (
                          <Button
                            size="small"
                            color="error"
                            aria-label={`Cancel: ${name}`}
                            onClick={() => setAnswer({ bill, action: "cancel" })}
                          >
                            Cancel
                          </Button>
                        )
                      )}
                    </TableCell>
                  </TableRow>
                  {isOpen && (
                    <TableRow>
                      <TableCell colSpan={columns}>
                        <BillLines bill={bill} />
                      </TableCell>
                    </TableRow>
                  )}
                </Fragment>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>
      <BillAnswerDialog
        answer={answer}
        onClose={() => setAnswer(null)}
        onSaved={({ action }) => {
          setAnswer(null);
          snackbar({
            open: true,
            message: BILL_ANSWERS[action].done,
          });
          onChanged();
        }}
      />
    </>
  );
};
