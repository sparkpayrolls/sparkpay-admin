import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Paper from "@mui/material/Paper";
import Switch from "@mui/material/Switch";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Typography from "@mui/material/Typography";
import moment from "moment";
import { Link } from "react-router-dom";
import { Icon } from "../../components/icon.component/icon.component";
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
      <Box className="company-features">
        <Button
          component={Link}
          to="/companies"
          startIcon={<Icon name="chevron-left" />}
          sx={{ mb: 1, pl: 1 }}
        >
          Back to companies
        </Button>
        <Typography variant="h5" component="h2" gutterBottom>
          Feature switches: {companyName}
        </Typography>
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{ mb: 2.5, maxWidth: "70ch" }}
        >
          Every feature is off until you switch it on. A feature that is off is
          hidden from this company's employees and its pages return not found.
          Changes apply within a minute. Once SparkPay turns HR plans on, a
          switch can close a module but only the organization's{" "}
          <Link
            to={`/companies/${companyId}/hr-plan`}
            state={{ companyName }}
          >
            HR plan
          </Link>{" "}
          opens one.
        </Typography>

        {error ? (
          <Alert
            severity="error"
            action={<Button onClick={refresh}>Try again</Button>}
          >
            {error}
          </Alert>
        ) : (
          <TableContainer component={Paper}>
            <Table>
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
                      <code>{feature.feature}</code>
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
                          "aria-label": `Switch ${feature.feature} ${
                            feature.enabled ? "off" : "on"
                          }`,
                        }}
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Box>
    </DashboardLayout>
  );
}

const CompanyFeaturesPage = WithAuth(_CompanyFeaturesPage);

export default CompanyFeaturesPage;
