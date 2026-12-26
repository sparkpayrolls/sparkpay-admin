import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import { WithAuth } from "../../hoc/with-auth.hoc/with-auth.hoc";
import { DashboardLayout } from "../../layouts/dashboard.layout/dashboard.layout";
import { Util } from "../../helpers/util/util";
import { snackbar } from "../../state/reducers/snackbar/snackbar.reducer";
import { useIndexPageContext } from "./hooks";
import { AnalyticsCard } from "./components";

function _IndexPage() {
  const getDataRetrievalErrorHandler = (getData: () => unknown) => {
    return () => {
      snackbar({
        open: true,
        message: "Error loading data",
        autoHideDuration: null,
        action: (
          <Button
            color="secondary"
            size="small"
            onClick={() => {
              getData();
              snackbar({ open: false, autoHideDuration: 3000 });
            }}
          >
            Refresh
          </Button>
        ),
      });
    };
  };
  const { data, loading, getTrendDatesAndAmounts } = useIndexPageContext({
    getDataRetrievalErrorHandler,
  });

  return (
    <DashboardLayout loading={loading}>
      <Box className="analytics">
        {data.map((point) => {
          const { country, payrolls, companies, employees, users, revenue } =
            point;
          const money = (amount: number) =>
            `${country.currencySymbol} ${Util.shortenNumber(amount, 2)}`;
          const monthly = (trend: Record<string, number>) => {
            const { currentAmount = 0, previousAmount = 0 } =
              getTrendDatesAndAmounts(trend);

            return { value: currentAmount, previous: previousAmount };
          };

          return (
            <section key={country.id}>
              <Typography variant="h3" component="h2" mb={1.75}>
                {country.name}
              </Typography>

              <Box className="analytics__cards">
                <AnalyticsCard
                  icon="cash"
                  label="Total amount processed"
                  value={payrolls.amount}
                  format={money}
                  highlight
                />
                <AnalyticsCard
                  icon="building"
                  label="Total number of companies"
                  value={companies.count}
                />
                <AnalyticsCard
                  icon="id-badge-2"
                  label="Total number of employees"
                  value={employees.count}
                />
                <AnalyticsCard
                  icon="users"
                  label="Total number of users"
                  value={users.count}
                />
                <AnalyticsCard
                  icon="pig-money"
                  label="Total revenue"
                  value={revenue.amount}
                  format={money}
                  highlight
                />
              </Box>

              <Box className="analytics__cards">
                <AnalyticsCard
                  icon="cash"
                  label="Payroll"
                  format={money}
                  {...monthly(payrolls.amountTrend)}
                />
                <AnalyticsCard
                  icon="building"
                  label="Companies"
                  {...monthly(companies.trend)}
                />
                <AnalyticsCard
                  icon="id-badge-2"
                  label="Employees"
                  {...monthly(employees.trend)}
                />
                <AnalyticsCard
                  icon="users"
                  label="Users"
                  {...monthly(users.trend)}
                />
                <AnalyticsCard
                  icon="pig-money"
                  label="Revenue"
                  format={money}
                  {...monthly(revenue.amountTrend)}
                />
              </Box>
            </section>
          );
        })}
      </Box>
    </DashboardLayout>
  );
}

const IndexPage = WithAuth(_IndexPage);

export default IndexPage;
