import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Paper from "@mui/material/Paper";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Typography from "@mui/material/Typography";
import { useCallback, useEffect, useState } from "react";
import { $api } from "../../helpers/api/api";
import { HrPlan } from "../../helpers/api/modules/hr-plans/types";
import { describeError } from "../../helpers/errors/notify-error";
import { moduleLabel } from "../../helpers/hr-plans/hr-plans";
import { WithAuth } from "../../hoc/with-auth.hoc/with-auth.hoc";
import { DashboardLayout } from "../../layouts/dashboard.layout/dashboard.layout";
import { snackbar } from "../../state/reducers/snackbar/snackbar.reducer";
import { PlanFormDialog } from "./plan-form.dialog";

export function HrPlansView() {
  const [plans, setPlans] = useState<HrPlan[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<HrPlan | null>(null);
  const [formOpen, setFormOpen] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await $api.hrPlans.listPlans();
      setPlans(data);
    } catch (e) {
      setError(describeError(e, "Plans not loaded").message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const openForm = (plan: HrPlan | null) => {
    setEditing(plan);
    setFormOpen(true);
  };

  return (
    <DashboardLayout loading={loading}>
      <Box sx={{ p: { xs: 2, sm: 3 } }}>
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 1,
            mb: 1,
          }}
        >
          <Typography variant="h5" component="h2">
            HR plans
          </Typography>
          <Button variant="contained" onClick={() => openForm(null)}>
            New plan
          </Button>
        </Box>
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{ mb: 2.5, maxWidth: "70ch" }}
        >
          Which HR modules each plan includes. Give an organization a plan, with
          its own price and dates, from the HR plan option in Companies.
        </Typography>

        {error ? (
          <Alert
            severity="error"
            action={<Button onClick={load}>Try again</Button>}
          >
            {error}
          </Alert>
        ) : (
          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Plan</TableCell>
                  <TableCell>Modules</TableCell>
                  <TableCell>Offered</TableCell>
                  <TableCell align="right">Change</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {!plans.length && !loading && (
                  <TableRow>
                    <TableCell colSpan={4}>
                      No plans yet. Create the first one.
                    </TableCell>
                  </TableRow>
                )}
                {plans.map((plan) => (
                  <TableRow key={plan.id}>
                    <TableCell>
                      <Typography fontWeight={600}>{plan.name}</Typography>
                      {plan.description && (
                        <Typography variant="body2" color="text.secondary">
                          {plan.description}
                        </Typography>
                      )}
                    </TableCell>
                    <TableCell>
                      {plan.features.map(moduleLabel).join(", ")}
                    </TableCell>
                    <TableCell>
                      <Chip
                        size="small"
                        label={plan.archived ? "Archived" : "Yes"}
                        color={plan.archived ? "default" : "success"}
                      />
                    </TableCell>
                    <TableCell align="right">
                      <Button
                        onClick={() => openForm(plan)}
                        aria-label={`Edit ${plan.name}`}
                      >
                        Edit
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Box>
      <PlanFormDialog
        open={formOpen}
        plan={editing}
        onClose={() => setFormOpen(false)}
        onSaved={(saved) => {
          setFormOpen(false);
          snackbar({
            open: true,
            message: `${saved.name} saved`,
            autoHideDuration: 3000,
          });
          load();
        }}
      />
    </DashboardLayout>
  );
}

const HrPlansPage = WithAuth(HrPlansView);

export default HrPlansPage;
