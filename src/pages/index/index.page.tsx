import { useMemo, useState } from "react";
import Button from "@mui/material/Button";
import MenuItem from "@mui/material/MenuItem";
import Select from "@mui/material/Select";
import Typography from "@mui/material/Typography";
import moment from "moment";
import { Link } from "react-router-dom";
import { SparkIcon } from "../../components/nav-icon.component/nav-icon.component";
import { OverviewPeriod } from "../../helpers/api/modules/dashboard/types";
import { WithAuth } from "../../hoc/with-auth.hoc/with-auth.hoc";
import { DashboardLayout } from "../../layouts/dashboard.layout/dashboard.layout";
import { snackbar } from "../../state/reducers/snackbar/snackbar.reducer";
import {
  AttentionList,
  CardWait,
  ChangeWords,
  Choices,
  money,
  NumberCard,
  RecentPayrolls,
  SmallLine,
  TodayList,
  TopCompanies,
} from "./components";
import { Activity, useIndexPageContext } from "./hooks";
import {
  lastMonth,
  lastYearLine,
  periodFigures,
  PERIODS,
  thisMonth,
} from "./overview.helpers";
import { CountryData, Measure } from "./types";
import { VolumeChart } from "./volume-chart.component";

const MEASURES: { value: Measure; label: string; words: string }[] = [
  { value: "volume", label: "Volume", words: "Processed" },
  { value: "revenue", label: "Revenue", words: "SparkPay revenue" },
  { value: "payrolls", label: "Payrolls", words: "Payrolls run" },
];

const CountryOverview = (props: { point: CountryData; activity: Activity }) => {
  const { point, activity } = props;
  const [measure, setMeasure] = useState<Measure>("volume");
  const [period, setPeriod] = useState<OverviewPeriod>("thisYear");
  const [asTable, setAsTable] = useState(false);
  const symbol = point.country.currencySymbol;

  const now = moment();
  const today = now.format("YYYY-MM-DD");
  const { figures, processed } = useMemo(() => {
    const trends = {
      volume: point.payrolls.amountTrend,
      revenue: point.revenue.amountTrend,
      payrolls: point.payrolls.trend,
    };
    const of = (which: Measure) =>
      periodFigures(trends[which], period, moment(today), trends.payrolls);

    return { figures: of(measure), processed: of("volume").total };
  }, [point, measure, period, today]);

  const format = (value: number) =>
    measure === "payrolls" ? value.toLocaleString("en") : money(symbol, value);
  const { words } = MEASURES.find(({ value }) => value === measure)!;
  const { label: periodLabel, words: periodWords } = PERIODS.find(
    ({ value }) => value === period
  )!;
  const running = figures.bars.some((bar) => bar.running);
  const mine =
    activity && activity !== "failed"
      ? activity.find(({ countryId }) => countryId === point.country.id)
      : undefined;
  const analytics = `/analytics?country=${point.country.id}`;
  const before = lastMonth(point.revenue.amountTrend, now);
  const wait = <CardWait failed={activity !== null} />;

  return (
    <>
      <div className="overview__columns">
        <section className="overview__card" aria-label="Month by month">
          <div className="overview__row">
            <Choices<Measure>
              label="What to show"
              options={MEASURES}
              value={measure}
              onChange={setMeasure}
            />
            <Select
              className="overview__period"
              size="small"
              value={period}
              onChange={(e) => setPeriod(e.target.value as OverviewPeriod)}
              inputProps={{ "aria-label": `Period: ${periodLabel}` }}
            >
              {PERIODS.map(({ value, label }) => (
                <MenuItem key={value} value={value}>
                  {label}
                </MenuItem>
              ))}
            </Select>
          </div>

          <p className="overview__total">{format(figures.total)}</p>
          <div className="overview__row">
            <span className="overview__small">
              {words} {periodWords}
            </span>
            <ChangeWords change={figures.change} />
          </div>

          {asTable ? (
            <div className="overview__table">
              <table>
                <thead>
                  <tr>
                    <th>{period === "allTime" ? "Period" : "Month"}</th>
                    <th className="overview__right">{words}</th>
                  </tr>
                </thead>
                <tbody>
                  {figures.bars
                    .filter((bar) => !bar.future)
                    .map((bar) => (
                      <tr key={bar.name}>
                        <td>{bar.name}</td>
                        <td className="overview__right">{format(bar.value)}</td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          ) : (
            <VolumeChart
              bars={figures.bars}
              title={`${words} ${periodWords}`}
              format={format}
              wholeOnly={measure === "payrolls"}
            />
          )}

          <div className="overview__row" style={{ marginTop: 12 }}>
            <span className="overview__small">
              {running && `${now.format("MMMM")} is still running.`}
            </span>
            <button
              type="button"
              className="overview__text-button"
              onClick={() => setAsTable(!asTable)}
            >
              {asTable ? "Show as chart" : "Show as table"}
            </button>
          </div>
        </section>

        <div className="overview__side">
          <section
            className="overview__card overview__card--line"
            aria-label="Revenue this month"
          >
            <div className="overview__row" style={{ flexWrap: "nowrap" }}>
              <div>
                <h2>Revenue this month</h2>
                <p className="overview__total overview__total--small">
                  {money(symbol, thisMonth(point.revenue.amountTrend, now))}
                </p>
                <span className="overview__small">
                  {money(symbol, before.value)} in {before.name}
                </span>
              </div>
              <span className="overview__badge">
                <SparkIcon name="revenue" />
              </span>
            </div>
            <SmallLine values={lastYearLine(point.revenue.amountTrend, now)} />
          </section>

          <section className="overview__card" aria-label="Today">
            <h2>Today</h2>
            <p className="overview__small">Payrolls with a pay date today</p>
            {mine ? <TodayList symbol={symbol} today={mine.today} /> : wait}
          </section>
        </div>
      </div>

      <div className="overview__numbers">
        <NumberCard
          icon="companies"
          label="Active companies"
          count={mine?.customers?.active}
          added={thisMonth(point.companies.trend, now)}
          also={`${point.companies.count.toLocaleString("en")} signed up`}
          to={analytics}
        />
        <NumberCard
          icon="payrollEmployees"
          label={`Employees paid in ${now.format("MMMM")}`}
          count={mine?.customers?.paidThisMonth}
          added={thisMonth(point.employees.trend, now)}
          also={`${point.employees.count.toLocaleString("en")} on the books`}
          to={analytics}
        />
        <NumberCard
          icon="users"
          label="Users"
          count={point.users.count}
          added={thisMonth(point.users.trend, now)}
          to="/users"
        />
        <NumberCard
          icon="payrolls"
          label="Payrolls run"
          count={point.payrolls.count}
          added={thisMonth(point.payrolls.trend, now)}
          to="/payrolls"
        />
      </div>

      <div className="overview__columns overview__columns--even">
        <section className="overview__card" aria-label="Needs attention">
          <h2>Needs attention</h2>
          {mine ? (
            <AttentionList symbol={symbol} attention={mine.attention} />
          ) : (
            wait
          )}
        </section>

        <section className="overview__card" aria-label="Top companies">
          <div className="overview__row">
            <div>
              <h2>Top companies</h2>
              <p className="overview__small">
                By amount processed, {periodWords}
              </p>
            </div>
            <Link to="/companies">See all</Link>
          </div>
          {mine ? (
            <TopCompanies
              symbol={symbol}
              period={period}
              total={processed}
              companies={mine.topCompanies}
            />
          ) : (
            wait
          )}
        </section>
      </div>

      <section className="overview__card" aria-label="Recent payrolls">
        <div className="overview__row">
          <h2>Recent payrolls</h2>
          <Link to="/payrolls">See all</Link>
        </div>
        {mine ? (
          <RecentPayrolls symbol={symbol} payrolls={mine.recentPayrolls} />
        ) : (
          wait
        )}
      </section>
    </>
  );
};

export function OverviewView() {
  const getDataRetrievalErrorHandler = (getData: () => unknown) => {
    return () => {
      snackbar({
        open: true,
        message: "Overview did not load. Check your connection and try again.",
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
            Try again
          </Button>
        ),
      });
    };
  };
  const { activity, data, loading, refresh } = useIndexPageContext({
    getDataRetrievalErrorHandler,
  });
  const [chosen, setChosen] = useState<string | null>(null);
  const point =
    data.find(({ country }) => country.id === chosen) ||
    data.find(({ country }) => country.name === "Nigeria") ||
    data[0];

  return (
    <DashboardLayout loading={loading}>
      <div className="overview">
        <div className="overview__head">
          <div>
            <Typography variant="h3" component="h1">
              Overview
            </Typography>
            <p className="overview__small">
              {moment().format("dddd, MMMM D, YYYY")}
            </p>
          </div>

          <div className="overview__row">
            {point && (
              <Choices
                label="Country"
                options={data.map(({ country }) => ({
                  value: country.id,
                  label: country.name,
                }))}
                value={point.country.id}
                onChange={setChosen}
              />
            )}
            <button
              type="button"
              className="overview__refresh"
              aria-label="Refresh"
              onClick={refresh}
            >
              <SparkIcon name="refresh" />
            </button>
          </div>
        </div>

        {point &&
          (point.companies.count || point.users.count ? (
            <CountryOverview point={point} activity={activity} />
          ) : (
            <div className="overview__card overview__empty">
              <SparkIcon name="companies" />
              <strong>No companies in {point.country.name} yet</strong>
              <p>Figures show here after the first company joins.</p>
            </div>
          ))}
      </div>
    </DashboardLayout>
  );
}

const IndexPage = WithAuth(OverviewView);

export default IndexPage;
