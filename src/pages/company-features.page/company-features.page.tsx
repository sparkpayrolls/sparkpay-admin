import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Paper from "@mui/material/Paper";
import Switch from "@mui/material/Switch";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Typography from "@mui/material/Typography";
import moment from "moment";
import { Link } from "react-router-dom";
import { moduleLabel } from "../../helpers/hr-plans/hr-plans";
import { WithAuth } from "../../hoc/with-auth.hoc/with-auth.hoc";
import { DashboardLayout } from "../../layouts/dashboard.layout/dashboard.layout";
import { useCompanyFeaturesPageContext } from "./hooks";

function _CompanyFeaturesPage() {
  const {
    companyId,
    companyName,
    features,
    loading,
    saving,
    error,
    toggle,
    refresh,
  } = useCompanyFeaturesPageContext();

  return (
    <DashboardLayout loading={loading}>
      <Box sx={{ p: { xs: 2, sm: 3 } }}>
        <Button component={Link} to="/companies" sx={{ mb: 2 }}>
          Back to companies
        </Button>
        <Typography variant="h5" gutterBottom>
          Feature switches: {companyName}
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          Every feature is off until you switch it on. A feature that is off
          is hidden from this company's employees and its pages return not
          found. Changes apply within a minute. Once SparkPay turns HR plans
          on, a switch can close a module but only the organization's{" "}
          <Link to={`/companies/${companyId}/hr-plan`} state={{ companyName }}>
            HR plan
          </Link>{" "}
          or a feature added on its{" "}
          <Link
            to={`/companies/${companyId}/hr-request`}
            state={{ companyName }}
          >
            HR request
          </Link>{" "}
          page opens one. A switch does not set a price: to charge for a
          feature, add it there.
        </Typography>

        {error ? (
          <Alert
            severity="error"
            action={<Button onClick={refresh}>Try again</Button>}
          >
            {error}
          </Alert>
        ) : (
          <Paper sx={{ overflowX: "auto" }}>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Feature</TableCell>
                  <TableCell>Plan</TableCell>
                  <TableCell>Last changed</TableCell>
                  <TableCell align="right">On</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {features.map((feature) => (
                  <TableRow key={feature.feature}>
                    <TableCell>
                      {moduleLabel(feature.feature)}
                      <Typography variant="body2" color="text.secondary">
                        <code>{feature.feature}</code>
                      </Typography>
                    </TableCell>
                    <TableCell>{feature.plan || "None"}</TableCell>
                    <TableCell>
                      {feature.updatedAt
                        ? moment(feature.updatedAt).format("MMM DD, YYYY HH:mm")
                        : "Never"}
                    </TableCell>
                    <TableCell align="right">
                      <Switch
                        checked={feature.enabled}
                        disabled={saving !== null}
                        onChange={() => toggle(feature)}
                        inputProps={{
                          "aria-label": `Switch ${moduleLabel(feature.feature)} ${
                            feature.enabled ? "off" : "on"
                          }`,
                        }}
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Paper>
        )}
      </Box>
    </DashboardLayout>
  );
}

const CompanyFeaturesPage = WithAuth(_CompanyFeaturesPage);

export default CompanyFeaturesPage;
