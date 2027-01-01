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
import moment from "moment";
import { useCallback, useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import {
  ChangePriceDialog,
  canChangePrice,
} from "../../components/change-price.component/change-price.dialog";
import { ComingPrice } from "../../components/change-price.component/coming-price.component";
import { $api } from "../../helpers/api/api";
import { HttpError } from "../../helpers/api/modules/base/http.error";
import {
  CompanyHrPlan,
  HrSubscription,
} from "../../helpers/api/modules/hr-plans/types";
import { describeError } from "../../helpers/errors/notify-error";
import {
  STATUS_LOOKS,
  lastDayOf,
  moduleLabel,
  moduleReason,
} from "../../helpers/hr-plans/hr-plans";
import { WithAuth } from "../../hoc/with-auth.hoc/with-auth.hoc";
import { DashboardLayout } from "../../layouts/dashboard.layout/dashboard.layout";
import { snackbar } from "../../state/reducers/snackbar/snackbar.reducer";
import { EndPlanDialog } from "./end-plan.dialog";
import { GivePlanDialog } from "./give-plan.dialog";

const when = (date: string | null) =>
  date ? moment(date).format("MMM D, YYYY HH:mm") : "";

const lastDayText = (subscription: HrSubscription) =>
  subscription.endDate
    ? moment(lastDayOf(subscription.endDate)).format("MMM D, YYYY")
    : "Until ended";

const StatusChip = ({ subscription }: { subscription: HrSubscription }) => {
  const look = STATUS_LOOKS[subscription.status];

  return <Chip size="small" label={look.label} color={look.color} />;
};

export function CompanyHrPlanView() {
  const { companyId = "" } = useParams();
  const location = useLocation();
  const passedName = (location.state as { companyName?: string } | null)
    ?.companyName;
  const [view, setView] = useState<CompanyHrPlan | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [giving, setGiving] = useState(false);
  const [ending, setEnding] = useState<HrSubscription | null>(null);
  /** Kept as it was opened, in case the plan is gone after a reload. */
  const [pricing, setPricing] = useState<HrSubscription | null>(null);
  /** undefined while we count, null when we could not. */
  const [employees, setEmployees] = useState<number | null>();
  const companyName = view?.companyName || passedName || companyId;

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await $api.hrPlans.getCompanyPlan(companyId);
      setView(data);
    } catch (e) {
      setError(
        (e as HttpError)?.status === 404
          ? "We could not find this organization."
          : describeError(e, "HR plan not loaded").message
      );
    } finally {
      setLoading(false);
    }
  }, [companyId]);

  useEffect(() => {
    load();
  }, [load]);

  const openPricing = async (subscription: HrSubscription) => {
    setPricing(subscription);
    setEmployees(undefined);
    try {
      // the plan's own answer does not count employees
      const { data } = await $api.hrCharges.getCompanyRequest(companyId);
      setEmployees(data.activeEmployees);
    } catch {
      setEmployees(null);
    }
  };
  // after a reload it shows the price of now
  const priced =
    pricing &&
    (view?.history.find(({ id }) => id === pricing.id) ?? pricing);

  const saved = (message: string) => (data: CompanyHrPlan) => {
    setView(data);
    setGiving(false);
    setEnding(null);
    setPricing(null);
    snackbar({ open: true, message, autoHideDuration: 3000 });
  };

  return (
    <DashboardLayout loading={loading}>
      <Box sx={{ p: { xs: 2, sm: 3 } }}>
        <Button component={Link} to="/companies" sx={{ mb: 2 }}>
          Back to companies
        </Button>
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
            HR plan: {companyName}
          </Typography>
          {view && (
            <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
              <Button
                component={Link}
                to={`/companies/${companyId}/hr-request`}
                state={{ companyName }}
              >
                HR request and bills
              </Button>
              <Button
                component={Link}
                to={`/companies/${companyId}/features`}
                state={{ companyName }}
              >
                Feature switches
              </Button>
              <Button variant="contained" onClick={() => setGiving(true)}>
                Give a plan
              </Button>
            </Box>
          )}
        </Box>

        {error && (
          <Alert
            severity="error"
            action={<Button onClick={load}>Try again</Button>}
          >
            {error}
          </Alert>
        )}

        {view && (
          <>
            <Alert
              severity={view.gatingEnabled ? "info" : "warning"}
              sx={{ mb: 2, maxWidth: "80ch" }}
            >
              {view.gatingEnabled
                ? "Plans decide what is open. Only modules in the active plan are open; a feature switch can close a module but cannot open one outside the plan."
                : "Plans are recorded but do not decide anything yet: the feature switches alone decide what is open, as before. Enter each client's plan before SparkPay turns plans on."}
            </Alert>

            <Typography variant="h6" component="h3" gutterBottom>
              Current plan
            </Typography>
            {view.current ? (
              <Paper sx={{ p: 2, mb: 3 }}>
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    gap: 1,
                    flexWrap: "wrap",
                  }}
                >
                  <Box>
                    <Typography fontWeight={600} component="div">
                      {view.current.planName}{" "}
                      <StatusChip subscription={view.current} />
                    </Typography>
                    <Typography variant="body2">
                      {view.current.priceLabel}
                    </Typography>
                    <ComingPrice
                      next={view.current.nextPrice}
                      name={view.current.planName}
                      priceNow={view.current.priceLabel}
                      takeBack={async (next) => {
                        if (!view.current) return;
                        const { data } = await $api.hrPlans.takeBackPrice(
                          companyId,
                          view.current.id,
                          next
                        );
                        saved(`The plan keeps its price for ${companyName}`)(
                          data
                        );
                      }}
                      reload={load}
                    />
                    <Typography variant="body2" color="text.secondary">
                      Since {when(view.current.startDate)}. Last day:{" "}
                      {lastDayText(view.current)}.
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {view.current.features.map(moduleLabel).join(", ")}
                    </Typography>
                    {view.current.note && (
                      <Typography variant="body2" color="text.secondary">
                        Note: {view.current.note}
                      </Typography>
                    )}
                  </Box>
                  <Box>
                    {canChangePrice(view.current) && (
                      <Button
                        onClick={() =>
                          view.current && openPricing(view.current)
                        }
                      >
                        Change price
                      </Button>
                    )}
                    <Button
                      color="error"
                      onClick={() => setEnding(view.current)}
                    >
                      End plan
                    </Button>
                  </Box>
                </Box>
              </Paper>
            ) : (
              <Typography sx={{ mb: 3 }} color="text.secondary">
                No plan now.
                {view.gatingEnabled ? " Every HR module is closed." : ""}
              </Typography>
            )}

            {view.upcoming.length > 0 && (
              <>
                <Typography variant="h6" component="h3" gutterBottom>
                  Starting later
                </Typography>
                {view.upcoming.map((subscription) => (
                  <Paper key={subscription.id} sx={{ p: 2, mb: 1 }}>
                    <Typography fontWeight={600}>
                      {subscription.planName}: {subscription.priceLabel}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Starts {when(subscription.startDate)}. Last day:{" "}
                      {lastDayText(subscription)}.
                    </Typography>
                    <Button
                      color="error"
                      size="small"
                      onClick={() => setEnding(subscription)}
                    >
                      Cancel plan
                    </Button>
                  </Paper>
                ))}
                <Box sx={{ mb: 3 }} />
              </>
            )}

            <Typography variant="h6" component="h3" gutterBottom>
              HR modules now
            </Typography>
            <TableContainer component={Paper} sx={{ mb: 3 }}>
              <Table size="small" aria-label="HR modules now">
                <TableHead>
                  <TableRow>
                    <TableCell>Module</TableCell>
                    <TableCell>In plan</TableCell>
                    <TableCell>Feature switch</TableCell>
                    <TableCell>Now</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {view.modules.map((state) => (
                    <TableRow key={state.feature}>
                      <TableCell>{moduleLabel(state.feature)}</TableCell>
                      <TableCell>{state.inPlan ? "Yes" : "No"}</TableCell>
                      <TableCell>
                        {state.switchedOn === null
                          ? "Not set"
                          : state.switchedOn
                          ? "On"
                          : "Off"}
                      </TableCell>
                      <TableCell>
                        {moduleReason(state, view.gatingEnabled)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>

            <Typography variant="h6" component="h3" gutterBottom>
              History
            </Typography>
            <TableContainer component={Paper}>
              <Table size="small" aria-label="HR plan history">
                <TableHead>
                  <TableRow>
                    <TableCell>Plan</TableCell>
                    <TableCell>Price</TableCell>
                    <TableCell>Start</TableCell>
                    <TableCell>Last day</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Ended because</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {!view.history.length && (
                    <TableRow>
                      <TableCell colSpan={6}>No plans yet.</TableCell>
                    </TableRow>
                  )}
                  {view.history.map((subscription) => (
                    <TableRow key={subscription.id}>
                      <TableCell>{subscription.planName}</TableCell>
                      <TableCell>{subscription.priceLabel}</TableCell>
                      <TableCell>{when(subscription.startDate)}</TableCell>
                      <TableCell>{lastDayText(subscription)}</TableCell>
                      <TableCell>
                        <StatusChip subscription={subscription} />
                      </TableCell>
                      <TableCell>{subscription.endReason || ""}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </>
        )}
      </Box>
      <GivePlanDialog
        open={giving}
        companyId={companyId}
        companyName={companyName}
        onClose={() => setGiving(false)}
        onSaved={saved(`Plan given to ${companyName}`)}
      />
      {priced && (
        <ChangePriceDialog
          name={priced.planName}
          companyName={companyName}
          agreed={priced}
          employees={employees}
          change={async (body) => {
            const { data } = await $api.hrPlans.changePrice(
              companyId,
              priced.id,
              body
            );
            saved(`New plan price saved for ${companyName}`)(data);
          }}
          reload={load}
          onClose={() => setPricing(null)}
        />
      )}
      <EndPlanDialog
        companyId={companyId}
        subscription={ending}
        runningLoans={view?.runningLoans || 0}
        onClose={() => setEnding(null)}
        onSaved={saved(`Plan ended for ${companyName}`)}
      />
    </DashboardLayout>
  );
}

const CompanyHrPlanPage = WithAuth(CompanyHrPlanView);

export default CompanyHrPlanPage;
