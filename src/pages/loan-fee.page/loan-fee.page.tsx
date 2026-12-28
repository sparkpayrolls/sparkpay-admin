import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Link from "@mui/material/Link";
import Paper from "@mui/material/Paper";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import moment from "moment";
import { FormEvent, useCallback, useEffect, useState } from "react";
import { Link as RouterLink } from "react-router-dom";
import { $api } from "../../helpers/api/api";
import { LoanPayoutFee } from "../../helpers/api/modules/hr-charges/types";
import { describeError, Failure } from "../../helpers/errors/notify-error";
import {
  describePlanFailure,
  formatKobo,
  nairaToKobo,
} from "../../helpers/hr-plans/hr-plans";
import { WithAuth } from "../../hoc/with-auth.hoc/with-auth.hoc";
import { DashboardLayout } from "../../layouts/dashboard.layout/dashboard.layout";
import { snackbar } from "../../state/reducers/snackbar/snackbar.reducer";

const feeText = (kobo: number) => (kobo ? formatKobo(kobo) : "Free");

export function LoanFeeView() {
  const [fee, setFee] = useState<LoanPayoutFee | null>(null);
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [amountError, setAmountError] = useState("");
  const [failure, setFailure] = useState<Failure | null>(null);

  const show = (data: LoanPayoutFee) => {
    setFee(data);
    setAmount(formatKobo(data.feeKobo).slice(1).replace(/\.00$/, ""));
  };

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      show((await $api.hrCharges.getLoanFee()).data);
    } catch (e) {
      setLoadError(describeError(e, "Loan transfer fee not loaded").message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const save = async (event: FormEvent) => {
    event.preventDefault();
    if (!fee) return;
    const read = nairaToKobo(amount);
    const problem =
      "error" in read
        ? read.error
        : read.kobo > fee.maxKobo
        ? `The most is ${formatKobo(fee.maxKobo)}.`
        : "";
    setAmountError(problem);
    setFailure(null);
    if ("error" in read || problem) return;

    setSaving(true);
    try {
      show((await $api.hrCharges.setLoanFee(read.kobo)).data);
      snackbar({ open: true, message: "Loan transfer fee saved" });
    } catch (e) {
      setFailure(describePlanFailure(e, "Loan transfer fee not saved"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout loading={loading}>
      <Box sx={{ p: { xs: 2, sm: 3 } }}>
        <Typography variant="h5" component="h1" gutterBottom>
          Loan transfer fee
        </Typography>
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{ mb: 2.5, maxWidth: "70ch" }}
        >
          What a company pays each time a staff loan is paid from its SparkPay
          wallet. It is taken once for each loan, on top of the loan, and the
          employee does not repay it. A change applies to loans paid after it.{" "}
          <Link component={RouterLink} to="/hr-prices">
            Back to HR prices
          </Link>
        </Typography>

        {loadError && (
          <Alert
            severity="error"
            sx={{ mb: 2 }}
            action={<Button onClick={load}>Try again</Button>}
          >
            {loadError}
          </Alert>
        )}

        {fee && (
          <>
            {failure && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {failure.title}. {failure.message}
              </Alert>
            )}
            <Box
              component="form"
              onSubmit={save}
              noValidate
              sx={{ display: "flex", gap: 2, alignItems: "start", mb: 3 }}
            >
              <TextField
                size="small"
                label="Fee in naira"
                id="loan-fee"
                value={amount}
                disabled={saving}
                onChange={(event) => setAmount(event.target.value)}
                error={!!amountError}
                helperText={amountError || "0 means free."}
                autoComplete="off"
                inputProps={{ inputMode: "decimal" }}
              />
              <Button type="submit" variant="contained" disabled={saving}>
                Save fee
              </Button>
            </Box>

            <Typography variant="h6" component="h2" gutterBottom>
              Change history
            </Typography>
            <TableContainer component={Paper}>
              <Table size="small" aria-label="Change history">
                <TableHead>
                  <TableRow>
                    <TableCell>When</TableCell>
                    <TableCell>Before</TableCell>
                    <TableCell>After</TableCell>
                    <TableCell>Changed by</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {!fee.changes.length && (
                    <TableRow>
                      <TableCell colSpan={4}>No changes yet.</TableCell>
                    </TableRow>
                  )}
                  {fee.changes.map((change) => (
                    <TableRow key={change.id}>
                      <TableCell>
                        {change.createdAt
                          ? moment(change.createdAt).format(
                              "MMMM D, YYYY HH:mm"
                            )
                          : ""}
                      </TableCell>
                      <TableCell>{feeText(change.beforeKobo)}</TableCell>
                      <TableCell>{feeText(change.afterKobo)}</TableCell>
                      <TableCell sx={{ overflowWrap: "anywhere" }}>
                        {change.changedBy ?? "Not known"}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </>
        )}
      </Box>
    </DashboardLayout>
  );
}

const LoanFeePage = WithAuth(LoanFeeView);

export default LoanFeePage;
