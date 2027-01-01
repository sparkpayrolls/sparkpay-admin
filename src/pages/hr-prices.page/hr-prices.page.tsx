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
import Typography from "@mui/material/Typography";
import moment from "moment";
import { useCallback, useEffect, useState } from "react";
import { Link as RouterLink } from "react-router-dom";
import { $api } from "../../helpers/api/api";
import {
  HrFeaturePrice,
  HrPrices,
} from "../../helpers/api/modules/hr-charges/types";
import { describeError } from "../../helpers/errors/notify-error";
import { priceText } from "../../helpers/hr-charges/hr-charges";
import { moduleLabel } from "../../helpers/hr-plans/hr-plans";
import { WithAuth } from "../../hoc/with-auth.hoc/with-auth.hoc";
import { DashboardLayout } from "../../layouts/dashboard.layout/dashboard.layout";
import { snackbar } from "../../state/reducers/snackbar/snackbar.reducer";
import { PriceFormDialog } from "./price-form.dialog";

export function HrPricesView() {
  const [view, setView] = useState<HrPrices | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<{
    price: HrFeaturePrice;
    clear: boolean;
  } | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await $api.hrCharges.getPrices();
      setView(data);
    } catch (e) {
      setError(describeError(e, "HR prices not loaded").message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <DashboardLayout loading={loading}>
      <Box sx={{ p: { xs: 2, sm: 3 } }}>
        <Typography variant="h5" component="h1" gutterBottom>
          HR prices
        </Typography>
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{ mb: 2.5, maxWidth: "70ch" }}
        >
          The usual price of each HR feature. It is filled in when staff switch
          a feature on for a company, and can be changed for that company.
          Changing it here changes nothing for a company that already has the
          feature.{" "}
          <Link component={RouterLink} to="/loan-fee">
            Change the loan transfer fee
          </Link>
        </Typography>

        {error && (
          <Alert
            severity="error"
            sx={{ mb: 2 }}
            action={<Button onClick={load}>Try again</Button>}
          >
            {error}
          </Alert>
        )}

        {view && (
          <>
            <TableContainer component={Paper} sx={{ mb: 3 }}>
              <Table size="small" aria-label="HR prices">
                <TableHead>
                  <TableRow>
                    <TableCell>Feature</TableCell>
                    <TableCell>Price</TableCell>
                    <TableCell align="right">Change</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {view.prices.map((price) => {
                    const label = moduleLabel(price.feature);

                    return (
                      <TableRow key={price.feature}>
                        <TableCell>{label}</TableCell>
                        <TableCell
                          sx={
                            price.price ? undefined : { color: "text.secondary" }
                          }
                        >
                          {priceText(price.price)}
                        </TableCell>
                        <TableCell align="right" sx={{ whiteSpace: "nowrap" }}>
                          <Button
                            size="small"
                            aria-label={`${
                              price.price ? "Edit" : "Set"
                            } price: ${label}`}
                            onClick={() => setEditing({ price, clear: false })}
                          >
                            {price.price ? "Edit" : "Set"} price
                          </Button>
                          {price.price && (
                            <Button
                              size="small"
                              color="error"
                              aria-label={`Clear: ${label}`}
                              onClick={() => setEditing({ price, clear: true })}
                            >
                              Clear
                            </Button>
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </TableContainer>

            <Typography variant="h6" component="h2" gutterBottom>
              Change history
            </Typography>
            <TableContainer component={Paper}>
              <Table size="small" aria-label="Change history">
                <TableHead>
                  <TableRow>
                    <TableCell>When</TableCell>
                    <TableCell>Feature</TableCell>
                    <TableCell>Before</TableCell>
                    <TableCell>After</TableCell>
                    <TableCell>Changed by</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {!view.changes.length && (
                    <TableRow>
                      <TableCell colSpan={5}>No changes yet.</TableCell>
                    </TableRow>
                  )}
                  {view.changes.map((change) => (
                    <TableRow key={change.id}>
                      <TableCell>
                        {change.createdAt
                          ? moment(change.createdAt).format(
                              "MMMM D, YYYY HH:mm"
                            )
                          : ""}
                      </TableCell>
                      <TableCell>{moduleLabel(change.feature)}</TableCell>
                      <TableCell>{priceText(change.before)}</TableCell>
                      <TableCell>{priceText(change.after)}</TableCell>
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
      <PriceFormDialog
        editing={editing}
        onClose={() => setEditing(null)}
        onSaved={(message) => {
          setEditing(null);
          snackbar({ open: true, message });
          load();
        }}
      />
    </DashboardLayout>
  );
}

const HrPricesPage = WithAuth(HrPricesView);

export default HrPricesPage;
