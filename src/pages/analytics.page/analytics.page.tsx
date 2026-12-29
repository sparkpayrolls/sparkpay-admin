import { useCallback, useEffect, useMemo, useState } from "react";
import MenuItem from "@mui/material/MenuItem";
import Select from "@mui/material/Select";
import Typography from "@mui/material/Typography";
import moment from "moment";
import { useSearchParams } from "react-router-dom";
import { SparkIcon } from "../../components/nav-icon.component/nav-icon.component";
import { $api } from "../../helpers/api/api";
import { CountryAnalytics } from "../../helpers/api/modules/dashboard/types";
import { notifyError } from "../../helpers/errors/notify-error";
import { WithAuth } from "../../hoc/with-auth.hoc/with-auth.hoc";
import { DashboardLayout } from "../../layouts/dashboard.layout/dashboard.layout";
import { CardWait, Choices, money } from "../index/components";
import { Period } from "../index/overview.helpers";
import { VolumeChart } from "../index/volume-chart.component";
import {
  ANALYTICS_PERIODS,
  chartsOf,
  lastFullMonth,
  monthTotals,
  remittance,
  spreadsheet,
  stayed,
} from "./analytics.helpers";
import {
  Customers,
  Figure,
  FinancialPlan,
  LargestCustomers,
  RevenueTable,
} from "./components";

const plural = (count: number, one: string, many: string) =>
  `${count.toLocaleString("en")} ${count === 1 ? one : many}`;

const CountryFigures = ({ country }: { country: CountryAnalytics }) => {
  const { companies, currencySymbol: symbol } = country;
  const [period, setPeriod] = useState<Period>("thisYear");
  const [counting, setCounting] = useState<"companies" | "people">("companies");
  const [asTable, setAsTable] = useState(false);

  const today = moment().format("YYYY-MM-DD");
  const now = moment(today);
  const full = lastFullMonth(now);
  const fullKey = full.format("YYYY-MM");
  const [fullName, beforeName] = [
    full.format("MMMM"),
    full.clone().subtract(1, "month").format("MMMM"),
  ];
  const charts = useMemo(
    () =>
      chartsOf(companies, period, moment(today), (value) =>
        money(symbol, value)
      ),
    [companies, period, today, symbol]
  );
  const { label: periodLabel, words: periodWords } = ANALYTICS_PERIODS.find(
    ({ value }) => value === period
  )!;

  const signedUp = companies.filter(({ group }) => group !== "test").length;
  const active = companies.filter(({ group }) => group === "active").length;
  const thisMonth = monthTotals(companies, now.format("YYYY-MM"));
  const lastMonth = monthTotals(companies, fullKey);
  const moves = stayed(companies, fullKey);
  const tax = remittance(companies, fullKey);
  const costs = charts.fees - charts.kept;

  const growth = charts[counting];
  const seen = growth.filter(({ future }) => !future);
  const [from, to] = [seen[0], seen[seen.length - 1]];

  return (
    <>
      <div className="overview__numbers">
        <Figure
          icon="companies"
          value={active.toLocaleString("en")}
          label="Active companies"
          small={`${signedUp.toLocaleString("en")} signed up`}
        />
        <Figure
          icon="payrollEmployees"
          value={thisMonth.people.toLocaleString("en")}
          label={`Employees paid in ${now.format("MMMM")}`}
          small={`${lastMonth.people.toLocaleString("en")} in ${fullName}`}
        />
        <Figure
          icon="revenue"
          value={
            lastMonth.people
              ? money(symbol, lastMonth.kept / lastMonth.people)
              : "–"
          }
          label="Kept for each employee paid"
          small={`${fullName}, after bank costs`}
        />
        <Figure
          icon="refresh"
          value={
            moves.before
              ? `${Math.round((moves.again / moves.before) * 100)}%`
              : "–"
          }
          label="Customers who paid again"
          small={`${beforeName} to ${fullName}`}
        />
      </div>

      <Customers symbol={symbol} companies={companies} />

      <div className="overview__row">
        <div>
          <Typography variant="h5" component="h2">
            Growth and revenue
          </Typography>
          <p className="overview__small">
            Each month counts the companies that paid in that month. A payroll
            belongs to the month it was made, as on the Overview.
          </p>
        </div>
        <Select
          className="overview__period"
          size="small"
          value={period}
          onChange={(e) => setPeriod(e.target.value as Period)}
          inputProps={{ "aria-label": `Period: ${periodLabel}` }}
        >
          {ANALYTICS_PERIODS.map(({ value, label }) => (
            <MenuItem key={value} value={value}>
              {label}
            </MenuItem>
          ))}
        </Select>
      </div>

      <div className="overview__columns">
        <section className="overview__card" aria-label="Growth">
          <div className="overview__row">
            <h2>Growth</h2>
            <Choices<"companies" | "people">
              label="What to count"
              options={[
                { value: "companies", label: "Companies" },
                { value: "people", label: "Employees paid" },
              ]}
              value={counting}
              onChange={setCounting}
            />
          </div>
          <VolumeChart
            bars={growth}
            title={
              counting === "companies"
                ? "Companies that paid, by month"
                : "Employees paid, by month"
            }
            format={(value) =>
              counting === "companies"
                ? plural(value, "company", "companies")
                : plural(value, "employee", "employees")
            }
            wholeOnly
          />
          {from !== to && (
            <p className="overview__small" style={{ marginTop: 12 }}>
              From {from.value.toLocaleString("en")} in {from.name} to{" "}
              {to.value.toLocaleString("en")} in {to.name}
              {to.running ? " so far." : "."}
            </p>
          )}
        </section>

        <section
          className="overview__card"
          aria-label={`Who stayed in ${fullName}`}
        >
          <h2>Who stayed in {fullName}</h2>
          <p className="overview__small">
            The last full month, next to {beforeName}
          </p>
          <dl className="overview__list">
            {[
              [`Paid in ${beforeName}`, moves.before],
              [`Paid again in ${fullName}`, moves.again],
              ["Did not pay again", moves.left],
              ["New customers", moves.joined],
              ["Came back", moves.cameBack],
            ].map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>

      <div className="overview__columns">
        <section className="overview__card" aria-label="Revenue by type of fee">
          <h2>Revenue by type of fee</h2>
          <p className="overview__total">{money(symbol, charts.fees)}</p>
          <p className="overview__small">
            Fees charged {periodWords}.{" "}
            {costs > 0
              ? `After about ${money(
                  symbol,
                  costs
                )} in bank costs, SparkPay kept ${money(symbol, charts.kept)}.`
              : `SparkPay kept ${money(symbol, charts.kept)}.`}
          </p>
          <div className="analytics__legend">
            {charts.parts.map(({ label, color, total }) => (
              <span key={label}>
                <i style={{ background: `var(${color})` }} />
                {label}{" "}
                {charts.fees ? Math.round((total / charts.fees) * 100) : 0}%
              </span>
            ))}
          </div>
          {asTable ? (
            <RevenueTable symbol={symbol} bars={charts.revenue} />
          ) : (
            <VolumeChart
              bars={charts.revenue}
              title={`Fees charged ${periodWords}`}
              format={(value) => money(symbol, value)}
            />
          )}
          <div className="overview__row" style={{ marginTop: 12 }}>
            <span className="overview__small">
              {charts.revenue.some(({ running }) => running) &&
                `${now.format("MMMM")} is still running.`}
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

        <LargestCustomers
          customers={charts.customers}
          fees={charts.fees}
          periodWords={periodWords}
        />
      </div>

      <div className="analytics__columns">
        <section
          className="overview__card"
          aria-label="Tax and pension remittance"
        >
          <h2>Tax and pension remittance</h2>
          <p className="overview__small">Companies that paid in {fullName}</p>
          <p className="overview__total">
            {tax.remit} of {tax.payers}
          </p>
          <div className="overview__meter" style={{ margin: "14px 0" }}>
            <span
              style={{
                width: `${tax.payers ? (tax.remit / tax.payers) * 100 : 0}%`,
              }}
            />
          </div>
          <p>
            {tax.others
              ? `If the other ${
                  tax.others
                } also paid tax and pension through SparkPay, it would add about ${money(
                  symbol,
                  tax.couldAdd
                )} in fees a month.`
              : tax.payers > 0 &&
                "Every one of them pays tax and pension through SparkPay."}
          </p>
        </section>

        <FinancialPlan
          symbol={symbol}
          companies={companies}
          month={fullName}
          totals={lastMonth}
        />
      </div>
    </>
  );
};

export const AnalyticsView = () => {
  const [data, setData] = useState<CountryAnalytics[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [loading, setLoading] = useState(false);
  // the Overview's cards open the country they were on
  const [address, setAddress] = useSearchParams();

  const load = useCallback(() => {
    setLoading(true);
    setFailed(false);
    $api.dashboard
      .getAnalytics()
      .then(setData)
      .catch((error) => {
        setFailed(true);
        notifyError(error, "Analytics not loaded");
      })
      .finally(() => setLoading(false));
  }, []);
  useEffect(load, [load]);

  const country =
    data?.find(({ countryId }) => countryId === address.get("country")) ||
    data?.find(({ name }) => name === "Nigeria") ||
    data?.[0];

  const download = () => {
    if (!country) return;
    const link = document.createElement("a");
    const url = URL.createObjectURL(
      new Blob([spreadsheet(country, moment())], {
        type: "text/csv;charset=utf-8",
      })
    );
    link.href = url;
    link.download = `sparkpay-analytics-${country.name.toLowerCase()}-${moment().format(
      "YYYY-MM-DD"
    )}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <DashboardLayout loading={loading}>
      <div className="overview">
        <div className="overview__head">
          <div>
            <Typography variant="h3" component="h1">
              Analytics
            </Typography>
            <p className="overview__small">
              Who pays through SparkPay, and what it earns
            </p>
          </div>
          <div className="overview__row">
            {data && country && (
              <Choices
                label="Country"
                options={data.map(({ countryId, name }) => ({
                  value: countryId,
                  label: name,
                }))}
                value={country.countryId}
                onChange={(id) => setAddress({ country: id })}
              />
            )}
            <button
              type="button"
              className="overview__refresh"
              aria-label="Refresh"
              onClick={load}
            >
              <SparkIcon name="refresh" />
            </button>
            {!!country?.companies.length && (
              <button
                type="button"
                className="analytics__download"
                onClick={download}
              >
                <SparkIcon name="download" />
                Download
              </button>
            )}
          </div>
        </div>

        {country ? (
          country.companies.length ? (
            <CountryFigures key={country.countryId} country={country} />
          ) : (
            <div className="overview__card overview__empty">
              <SparkIcon name="companies" />
              <strong>No companies in {country.name} yet</strong>
              <p>Figures show here after the first company joins.</p>
            </div>
          )
        ) : data ? (
          <p>No countries yet.</p>
        ) : (
          <CardWait failed={failed} />
        )}
      </div>
    </DashboardLayout>
  );
};

const AnalyticsPage = WithAuth(AnalyticsView);

export default AnalyticsPage;
