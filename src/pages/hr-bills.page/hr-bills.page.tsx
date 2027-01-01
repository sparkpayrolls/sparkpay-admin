import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Paper from "@mui/material/Paper";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { useCallback, useEffect, useRef, useState } from "react";
import { HrBillsTable } from "../../components/hr-bills-table.component/hr-bills-table.component";
import { $api } from "../../helpers/api/api";
import { HrBills, HrBillStatus } from "../../helpers/api/modules/hr-charges/types";
import { describeError } from "../../helpers/errors/notify-error";
import {
  BILL_STATUSES,
  billMonths,
  billsNote,
  monthLabel,
} from "../../helpers/hr-charges/hr-charges";
import { formatKobo } from "../../helpers/hr-plans/hr-plans";
import { WithAuth } from "../../hoc/with-auth.hoc/with-auth.hoc";
import { DashboardLayout } from "../../layouts/dashboard.layout/dashboard.layout";

export function HrBillsView() {
  const [bills, setBills] = useState<HrBills | null>(null);
  const [month, setMonth] = useState("");
  const [status, setStatus] = useState<HrBillStatus | "">("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const latest = useRef(0);

  const load = useCallback(async () => {
    // an answer for a filter that has since changed is dropped
    latest.current += 1;
    const turn = latest.current;
    setLoading(true);
    setError(null);
    try {
      const { data } = await $api.hrCharges.getBills({
        month: month || undefined,
        status: status || undefined,
      });
      if (turn === latest.current) setBills(data);
    } catch (e) {
      if (turn !== latest.current) return;
      setBills(null);
      setError(describeError(e, "HR bills not loaded").message);
    } finally {
      if (turn === latest.current) setLoading(false);
    }
  }, [month, status]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <DashboardLayout loading={loading}>
      <Box sx={{ p: { xs: 2, sm: 3 } }}>
        <Typography variant="h5" component="h1" gutterBottom>
          HR bills
        </Typography>
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{ mb: 2.5, maxWidth: "70ch" }}
        >
          What each company owes for HR, one bill a month.{" "}
          {billsNote(bills?.bills ?? [])}
        </Typography>

        <Box sx={{ display: "flex", flexWrap: "wrap", gap: 2, mb: 2 }}>
          <TextField
            select
            size="small"
            label="Month"
            value={month}
            onChange={(event) => setMonth(event.target.value)}
            SelectProps={{ native: true }}
            InputLabelProps={{ shrink: true }}
            sx={{ minWidth: 180 }}
          >
            <option value="">All months</option>
            {billMonths().map((value) => (
              <option key={value} value={value}>
                {monthLabel(value)}
              </option>
            ))}
          </TextField>
          <TextField
            select
            size="small"
            label="Status"
            value={status}
            onChange={(event) =>
              setStatus(event.target.value as HrBillStatus | "")
            }
            SelectProps={{ native: true }}
            InputLabelProps={{ shrink: true }}
            sx={{ minWidth: 180 }}
          >
            <option value="">All statuses</option>
            {Object.entries(BILL_STATUSES).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </TextField>
        </Box>

        {error && (
          <Alert
            severity="error"
            action={<Button onClick={load}>Try again</Button>}
          >
            {error}
          </Alert>
        )}

        {bills && (
          <>
            <Box
              component="section"
              aria-label="Totals"
              sx={{
                display: "grid",
                gap: 2,
                mb: 2,
                gridTemplateColumns: { xs: "1fr", sm: "repeat(4, 1fr)" },
              }}
            >
              {(Object.keys(BILL_STATUSES) as HrBillStatus[])
                .filter((one) => !status || one === status)
                .map((one) => {
                  const { count = 0, totalKobo = 0 } = bills.totals[one] ?? {};

                  return (
                    <Paper key={one} sx={{ p: 2 }}>
                      <Typography variant="body2" color="text.secondary">
                        {BILL_STATUSES[one]}: {count} bill
                        {count === 1 ? "" : "s"}
                      </Typography>
                      <Typography variant="h4" component="p">
                        {formatKobo(totalKobo)}
                      </Typography>
                    </Paper>
                  );
                })}
            </Box>
            <HrBillsTable
              bills={bills.bills}
              showCompany
              emptyText={
                month || status ? "No bills match these filters." : "No bills yet."
              }
              onChanged={load}
            />
          </>
        )}
      </Box>
    </DashboardLayout>
  );
}

const HrBillsPage = WithAuth(HrBillsView);

export default HrBillsPage;
