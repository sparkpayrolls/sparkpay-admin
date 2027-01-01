import Alert from "@mui/material/Alert";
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
import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import {
  ChangePriceDialog,
  canChangePrice,
} from "../../components/change-price.component/change-price.dialog";
import { ComingPrice } from "../../components/change-price.component/coming-price.component";
import { StatusWord } from "../../components/status-word.component/status-word.component";
import { $api } from "../../helpers/api/api";
import { HttpError } from "../../helpers/api/modules/base/http.error";
import {
  CompanyHrRequest,
  HrAddon,
} from "../../helpers/api/modules/hr-charges/types";
import { describeError } from "../../helpers/errors/notify-error";
import {
  employeeCount,
  formatDay,
  listWords,
} from "../../helpers/hr-charges/hr-charges";
import {
  lastDayOf,
  moduleLabel,
  STATUS_LOOKS,
} from "../../helpers/hr-plans/hr-plans";
import { WithAuth } from "../../hoc/with-auth.hoc/with-auth.hoc";
import { DashboardLayout } from "../../layouts/dashboard.layout/dashboard.layout";
import { useAppDispatch } from "../../state/hooks";
import { loadHrRequestCount } from "../../state/reducers/hr-request-count/hr-request-count.reducer";
import { snackbar } from "../../state/reducers/snackbar/snackbar.reducer";
import { AddAddonDialog, EndAddonDialog } from "./addon.dialogs";
import { CompanyBills } from "./company-bills.component";
import { DecideRequest } from "./decide-request.component";

const isRunning = ({ status }: HrAddon) =>
  status === "active" || status === "scheduled";

const RequestSummary = ({ view }: { view: CompanyHrRequest }) => {
  const { request, company } = view;
  if (!request) {
    return (
      <Typography color="text.secondary" sx={{ mb: 3 }}>
        {company.name} has not asked for any HR feature.
      </Typography>
    );
  }
  const who = request.requestedBy
    ? `${request.requestedBy.name} (${request.requestedBy.email})`
    : "Someone who no longer has an account";
  const names = listWords(request.features.map(moduleLabel));

  return (
    <Paper sx={{ p: 2, mb: 3 }}>
      <Typography sx={{ overflowWrap: "anywhere" }}>
        {who} asked{names ? ` for ${names}` : ""} on{" "}
        {formatDay(request.requestedAt)}.
      </Typography>
      {request.note && (
        <Typography
          color="text.secondary"
          sx={{ mt: 1, whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}
        >
          Note: {request.note}
        </Typography>
      )}
      {request.status !== "waiting" && (
        <Typography color="text.secondary" sx={{ mt: 1 }}>
          This request has been answered. Nothing is waiting.
        </Typography>
      )}
    </Paper>
  );
};

export function CompanyHrRequestView() {
  const { companyId = "" } = useParams();
  const location = useLocation();
  const dispatch = useAppDispatch();
  const passedName = (location.state as { companyName?: string } | null)
    ?.companyName;
  const [view, setView] = useState<CompanyHrRequest | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [ending, setEnding] = useState<HrAddon | null>(null);
  /** Kept as it was opened, in case the feature is gone after a reload. */
  const [pricing, setPricing] = useState<HrAddon | null>(null);
  const latest = useRef(0);
  const companyName = view?.company.name || passedName || "";

  const load = useCallback(async () => {
    latest.current += 1;
    const turn = latest.current;
    setLoading(true);
    setError(null);
    try {
      const { data } = await $api.hrCharges.getCompanyRequest(companyId);
      if (turn !== latest.current) return null;
      setView(data);

      return data;
    } catch (e) {
      if (turn === latest.current) {
        setError(
          (e as HttpError)?.status === 404
            ? "We could not find this company."
            : describeError(e, "HR request not loaded").message
        );
      }

      return null;
    } finally {
      if (turn === latest.current) setLoading(false);
    }
  }, [companyId]);

  useEffect(() => {
    // another company's request must not stay on the screen
    setView(null);
    load();
  }, [load]);

  const saved = (message: string) => {
    setAdding(false);
    setEnding(null);
    setPricing(null);
    snackbar({ open: true, message });
    load();
    loadHrRequestCount(dispatch);
  };

  // after a reload it shows the price of now
  const priced =
    pricing &&
    (view?.addons.find((addon) => addon.id === pricing.id) ?? pricing);
  const running = view?.addons.filter(isRunning) ?? [];
  const choices =
    view?.features.filter(
      ({ feature, inPlan }) =>
        !inPlan && !running.some((addon) => addon.feature === feature)
    ) ?? [];

  return (
    <DashboardLayout loading={loading}>
      <Box sx={{ p: { xs: 2, sm: 3 } }}>
        <Button component={Link} to="/hr-requests" sx={{ mb: 2 }}>
          Back to HR requests
        </Button>
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 1,
            mb: 2,
          }}
        >
          <Typography variant="h5" component="h1">
            HR request{companyName ? `: ${companyName}` : ""}
          </Typography>
          {view && (
            <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
              <Button
                component={Link}
                to={`/companies/${companyId}/hr-plan`}
                state={{ companyName }}
              >
                HR plan
              </Button>
              <Button
                component={Link}
                to={`/companies/${companyId}/features`}
                state={{ companyName }}
              >
                Feature switches
              </Button>
            </Box>
          )}
        </Box>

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
            <RequestSummary view={view} />
            <DecideRequest view={view} reload={load} onAnswered={saved} />

            <Box
              component="section"
              aria-label="What this company has now"
              sx={{ mb: 4 }}
            >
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
                <Typography variant="h6" component="h2">
                  What this company has now
                </Typography>
                {choices.length > 0 && (
                  <Button variant="outlined" onClick={() => setAdding(true)}>
                    Add a feature
                  </Button>
                )}
              </Box>
              <Typography>
                {employeeCount(view.activeEmployees)} active today.
              </Typography>
              <Typography sx={{ mb: 2 }}>
                {view.current
                  ? `${view.current.planName} plan, ${
                      view.current.priceLabel
                    }: ${view.current.features.map(moduleLabel).join(", ")}.`
                  : "No HR plan."}
                <ComingPrice next={view.current?.nextPrice} />
              </Typography>
              <TableContainer component={Paper}>
                <Table size="small" aria-label="Added features">
                  <TableHead>
                    <TableRow>
                      <TableCell>Added feature</TableCell>
                      <TableCell>Price</TableCell>
                      <TableCell>Start</TableCell>
                      <TableCell>Last day</TableCell>
                      <TableCell>Status</TableCell>
                      <TableCell align="right">Change</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {!view.addons.length && (
                      <TableRow>
                        <TableCell colSpan={6}>No added features.</TableCell>
                      </TableRow>
                    )}
                    {view.addons.map((addon) => (
                      <TableRow key={addon.id}>
                        <TableCell>{moduleLabel(addon.feature)}</TableCell>
                        <TableCell>
                          {addon.priceLabel}
                          <ComingPrice
                            next={addon.nextPrice}
                            name={moduleLabel(addon.feature)}
                            priceNow={addon.priceLabel}
                            takeBack={async (next) => {
                              await $api.hrCharges.takeBackAddonPrice(
                                companyId,
                                addon.id,
                                next
                              );
                              saved(
                                `${moduleLabel(
                                  addon.feature
                                )} keeps its price for ${view.company.name}`
                              );
                            }}
                            reload={load}
                          />
                        </TableCell>
                        <TableCell>{formatDay(addon.startDate)}</TableCell>
                        <TableCell>
                          {addon.endDate
                            ? formatDay(lastDayOf(addon.endDate))
                            : "Until ended"}
                        </TableCell>
                        <TableCell>
                          <StatusWord status={STATUS_LOOKS[addon.status].label} />
                        </TableCell>
                        <TableCell align="right" sx={{ whiteSpace: "nowrap" }}>
                          {canChangePrice(addon) && (
                            <Button
                              size="small"
                              aria-label={`Change price: ${moduleLabel(
                                addon.feature
                              )}`}
                              onClick={() => setPricing(addon)}
                            >
                              Change price
                            </Button>
                          )}
                          {isRunning(addon) && (
                            <Button
                              size="small"
                              color="error"
                              aria-label={`End ${moduleLabel(addon.feature)}`}
                              onClick={() => setEnding(addon)}
                            >
                              End
                            </Button>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Box>

            <CompanyBills companyId={companyId} />
          </>
        )}
      </Box>
      {view && adding && (
        <AddAddonDialog
          view={view}
          choices={choices}
          onClose={() => setAdding(false)}
          onSaved={(feature) =>
            saved(`${moduleLabel(feature)} added for ${view.company.name}`)
          }
        />
      )}
      {view && priced && (
        <ChangePriceDialog
          name={moduleLabel(priced.feature)}
          companyName={view.company.name}
          agreed={priced}
          employees={view.activeEmployees}
          change={async (body) => {
            await $api.hrCharges.changeAddonPrice(companyId, priced.id, body);
            saved(
              `New price for ${moduleLabel(priced.feature)} saved for ${
                view.company.name
              }`
            );
          }}
          reload={load}
          onClose={() => setPricing(null)}
        />
      )}
      {view && ending && (
        <EndAddonDialog
          view={view}
          addon={ending}
          onClose={() => setEnding(null)}
          onSaved={(addon) =>
            saved(`${moduleLabel(addon.feature)} ended for ${view.company.name}`)
          }
        />
      )}
    </DashboardLayout>
  );
}

const CompanyHrRequestPage = WithAuth(CompanyHrRequestView);

export default CompanyHrRequestPage;
