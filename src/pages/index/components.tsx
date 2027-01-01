import { PropsWithChildren } from "react";
import moment from "moment";
import { Link } from "react-router-dom";
import {
  CountryActivity,
  OverviewPeriod,
} from "../../helpers/api/modules/dashboard/types";
import {
  SparkIcon,
  SparkIconName,
} from "../../components/nav-icon.component/nav-icon.component";
import { StatusWord } from "../../components/status-word.component/status-word.component";
import { useAppSelector } from "../../state/hooks";
import { Change, shortNumber } from "./overview.helpers";

export const money = (symbol: string, value: number) =>
  `${symbol} ${Math.round(value).toLocaleString("en")}`;

const countOf = (count: number, one: string, many: string) =>
  `${count.toLocaleString("en")} ${count === 1 ? one : many}`;

/** Buttons side by side, one of them chosen. */
export const Choices = <T extends string>(props: {
  label: string;
  options: { value: T; label: string }[];
  value: T;
  onChange(value: T): void;
}) => (
  <div className="overview__choices" role="group" aria-label={props.label}>
    {props.options.map(({ value, label }) => (
      <button
        key={value}
        type="button"
        aria-pressed={value === props.value}
        onClick={() => props.onChange(value)}
      >
        {label}
      </button>
    ))}
  </div>
);

export const ChangeWords = ({ change }: { change: Change }) => {
  if (!change) return null;
  const { percent, words } = change;
  const down = percent < 0;
  const size = Math.abs(percent);

  return (
    <span
      className={`overview__change${down ? " overview__change--down" : ""}`}
    >
      <strong>
        <SparkIcon name={down ? "down" : "up"} />
        {down ? "Down" : "Up"} {size.toFixed(size < 10 ? 1 : 0)}%
      </strong>{" "}
      {words}
    </span>
  );
};

/** A small line without numbers, beside the figure it belongs to. */
export const SmallLine = ({ values }: { values: number[] }) => {
  const highest = Math.max(1, ...values) * 1.1;
  const line = values
    .map(
      (value, i) =>
        `${i ? "L" : "M"}${(i * 100) / (values.length - 1)} ${
          60 - (Math.max(0, value) / highest) * 54
        }`
    )
    .join("");

  return (
    <svg
      className="overview__line"
      viewBox="0 0 100 60"
      preserveAspectRatio="none"
      aria-hidden
    >
      <path d={`${line}L100 60L0 60z`} />
      <path d={line} />
    </svg>
  );
};

export const NumberCard = (props: {
  icon: SparkIconName;
  label: string;
  /** undefined while it loads, or when it did not. */
  count?: number;
  added: number;
  /** A second small line, such as the total. */
  also?: string;
  to?: string;
}) => {
  const { icon, label, count, added, also, to } = props;
  const content = (
    <>
      <div>
        <strong>
          {count === undefined ? "–" : count.toLocaleString("en")}
        </strong>
        {label}
        <small>
          <b>+{added.toLocaleString("en")}</b> {also && "added "}this month
        </small>
        {also && <small>{also}</small>}
      </div>
      <span className="overview__badge">
        <SparkIcon name={icon} />
      </span>
    </>
  );

  return to ? (
    <Link className="overview__number" to={to}>
      {content}
    </Link>
  ) : (
    <div className="overview__number">{content}</div>
  );
};

/** What a card says while its figures load, and when they did not. */
export const CardWait = ({ failed }: { failed: boolean }) => (
  <p className="overview__small" style={{ marginTop: 16 }}>
    {failed ? "This did not load. Press refresh to try again." : "Loading..."}
  </p>
);

export const TodayList = (props: {
  symbol: string;
  today: CountryActivity["today"];
}) => {
  const { symbol, today } = props;
  const rows = [
    ["Processed", money(symbol, today.amount)],
    ["Payrolls completed", today.completed],
    ["Payrolls processing", today.processing],
    ["Transfers failed", today.failedTransfers],
  ];

  return (
    <dl className="overview__list">
      {rows.map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
};

const AttentionItem = (
  props: PropsWithChildren<{
    icon: SparkIconName;
    to: string;
    title: string;
    tone?: "error" | "warning";
  }>
) => (
  <li>
    <Link className="overview__attention" to={props.to}>
      <span
        className={`overview__tone${
          props.tone ? ` overview__tone--${props.tone}` : ""
        }`}
      >
        <SparkIcon name={props.icon} />
      </span>
      <span>
        <strong>{props.title}</strong>
        <span className="overview__small">{props.children}</span>
      </span>
      <SparkIcon name="next" />
    </Link>
  </li>
);

/** Each line opens the page where staff can answer it. */
export const AttentionList = (props: {
  symbol: string;
  attention: CountryActivity["attention"];
}) => {
  const { symbol, attention } = props;
  const { failedTransfers, pausedPayrolls, statutoryPayments } = attention;
  // the menu asks for this count. It is for every country together
  const hrRequests = useAppSelector((state) => state.hrRequestCount) || 0;

  // a payment whose transfer failed still says processing
  const statutoryLink = `/statutory-payments?${[
    statutoryPayments.count > statutoryPayments.failed && "status=pending",
    statutoryPayments.failed > 0 && "status=processing",
  ]
    .filter(Boolean)
    .join("&")}`;

  if (
    !failedTransfers.count &&
    !pausedPayrolls.count &&
    !statutoryPayments.count &&
    !hrRequests
  ) {
    return (
      <p className="overview__small" style={{ marginTop: 16 }}>
        Nothing needs you right now.
      </p>
    );
  }

  return (
    <ul className="overview__list">
      {failedTransfers.count > 0 && (
        <AttentionItem
          icon="transfers"
          tone="error"
          to="/payroll-employees?status=failed"
          title={countOf(
            failedTransfers.count,
            "salary transfer failed",
            "salary transfers failed"
          )}
        >
          {money(symbol, failedTransfers.amount)} not delivered
        </AttentionItem>
      )}
      {pausedPayrolls.count > 0 && (
        <AttentionItem
          icon="paused"
          tone="warning"
          to="/payrolls?status=paused"
          title={countOf(
            pausedPayrolls.count,
            "payroll paused",
            "payrolls paused"
          )}
        >
          {pausedPayrolls.company || "From more than one company"}
        </AttentionItem>
      )}
      {hrRequests > 0 && (
        <AttentionItem
          icon="hrRequests"
          to="/hr-requests"
          title={countOf(hrRequests, "HR Suite request", "HR Suite requests")}
        >
          Waiting for an answer, all countries
        </AttentionItem>
      )}
      {statutoryPayments.count > 0 && (
        <AttentionItem
          icon="statutoryPayments"
          tone={statutoryPayments.failed ? "error" : undefined}
          to={statutoryLink}
          title={countOf(
            statutoryPayments.count,
            "statutory payment",
            "statutory payments"
          )}
        >
          {statutoryPayments.failed
            ? `Not paid yet, ${statutoryPayments.failed} failed`
            : "Not paid yet"}
        </AttentionItem>
      )}
    </ul>
  );
};

export const TopCompanies = (props: {
  symbol: string;
  period: OverviewPeriod;
  /** Processed by every company in the period. */
  total: number;
  companies: CountryActivity["topCompanies"];
}) => {
  const { symbol, period, total, companies } = props;
  const rows = companies[period] || [];

  if (!rows.length) {
    return (
      <p className="overview__small" style={{ marginTop: 16 }}>
        No payrolls in this period.
      </p>
    );
  }

  return (
    <div className="overview__table">
      <table>
        <thead>
          <tr>
            <th>Company</th>
            <th className="overview__right">Employees</th>
            <th className="overview__right">Processed</th>
            <th>Share</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ id, name, employees, amount }) => (
            <tr key={id}>
              <td>{name}</td>
              <td className="overview__right">
                {employees.toLocaleString("en")}
              </td>
              <td className="overview__right">
                {symbol} {shortNumber(amount)}
              </td>
              <td>
                <div className="overview__share">
                  <div className="overview__meter" aria-hidden>
                    <span
                      style={{ width: `${(amount / rows[0].amount) * 100}%` }}
                    />
                  </div>
                  {total > 0 &&
                    `${Math.min(100, (amount / total) * 100).toFixed(1)}%`}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export const RecentPayrolls = (props: {
  symbol: string;
  payrolls: CountryActivity["recentPayrolls"];
}) => {
  if (!props.payrolls.length) {
    return (
      <p className="overview__small" style={{ marginTop: 16 }}>
        No payrolls yet.
      </p>
    );
  }

  return (
    <div className="overview__table">
      <table>
        <thead>
          <tr>
            <th>Company</th>
            <th>Month</th>
            <th className="overview__right">Employees</th>
            <th className="overview__right">Amount</th>
            <th>Status</th>
            <th>Pay date</th>
          </tr>
        </thead>
        <tbody>
          {props.payrolls.map((payroll) => (
            <tr key={payroll.id}>
              <td>{payroll.company}</td>
              <td>{payroll.month}</td>
              <td className="overview__right">
                {payroll.employees.toLocaleString("en")}
              </td>
              <td className="overview__right">
                {money(props.symbol, payroll.amount)}
              </td>
              <td>
                <StatusWord status={payroll.status} />
              </td>
              <td>
                {payroll.payDate
                  ? moment(payroll.payDate).format("MMMM D, YYYY")
                  : "-"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
