import { useState } from "react";
import moment from "moment";
import { Link } from "react-router-dom";
import {
  SparkIcon,
  SparkIconName,
} from "../../components/nav-icon.component/nav-icon.component";
import {
  CompanyAnalytics,
  CustomerGroup,
} from "../../helpers/api/modules/dashboard/types";
import { Choices, money } from "../index/components";
import { Bar } from "../index/overview.helpers";
import {
  FEES,
  GROUP_WORDS,
  inGroup,
  lastPeople,
  monthlyValue,
  monthTotals,
  sum,
} from "./analytics.helpers";

/** How many rows a list shows before "Show all". */
const LISTED = 5;

export const Figure = (props: {
  icon: SparkIconName;
  value: string;
  label: string;
  small: string;
}) => (
  <div className="overview__number">
    <div>
      <strong>{props.value}</strong>
      {props.label}
      <small>{props.small}</small>
    </div>
    <span className="overview__badge">
      <SparkIcon name={props.icon} />
    </span>
  </div>
);

const GROUPS: { value: CustomerGroup; icon: SparkIconName; tone: string }[] = [
  { value: "active", icon: "active", tone: " overview__tone--success" },
  { value: "dormant", icon: "paused", tone: " overview__tone--warning" },
  { value: "never", icon: "signupInvites", tone: "" },
  { value: "test", icon: "test", tone: " overview__tone--neutral" },
];

export const Customers = (props: {
  symbol: string;
  companies: CompanyAnalytics[];
}) => {
  const { symbol, companies } = props;
  const [group, setGroup] = useState<CustomerGroup>("active");
  const [all, setAll] = useState(false);
  const rows = inGroup(companies, group);
  const hasPaid = group === "active" || group === "dormant";

  return (
    <section className="overview__card" aria-label="Customers">
      <h2>Customers</h2>
      <p className="overview__small">
        Every company is in one group. Test accounts are left out of all the
        other figures.
      </p>

      <div
        className="analytics__groups"
        role="group"
        aria-label="Customer group"
      >
        {GROUPS.map(({ value, icon, tone }) => (
          <button
            key={value}
            type="button"
            aria-pressed={value === group}
            onClick={() => {
              setGroup(value);
              setAll(false);
            }}
          >
            <span className={`overview__tone${tone}`}>
              <SparkIcon name={icon} />
            </span>
            <span>
              <strong>
                {companies
                  .filter((company) => company.group === value)
                  .length.toLocaleString("en")}
              </strong>
              {GROUP_WORDS[value].label}
            </span>
          </button>
        ))}
      </div>
      <p className="overview__small">{GROUP_WORDS[group].rule}</p>

      {rows.length ? (
        <div className="overview__table">
          <table>
            <thead>
              <tr>
                <th>Company</th>
                <th className="overview__right">
                  {hasPaid ? "Employees paid last time" : "Employees added"}
                </th>
                <th>{hasPaid ? "Last payroll" : "Signed up"}</th>
                {hasPaid && (
                  <th className="overview__right">
                    {group === "active" ? "Brings in" : "Used to bring in"}, a
                    month
                  </th>
                )}
                <th aria-label="Open" />
              </tr>
            </thead>
            <tbody>
              {(all ? rows : rows.slice(0, LISTED)).map((company) => (
                <tr key={company.id}>
                  <td>{company.name}</td>
                  <td className="overview__right">
                    {(hasPaid
                      ? lastPeople(company)
                      : company.employees
                    ).toLocaleString("en")}
                  </td>
                  <td>
                    {moment(
                      hasPaid ? company.lastPaid : company.signedUp
                    ).format("D MMM YYYY")}
                  </td>
                  {hasPaid && (
                    <td className="overview__right">
                      {money(symbol, monthlyValue(company))}
                    </td>
                  )}
                  <td className="overview__right">
                    <Link
                      to={`/companies?search=${encodeURIComponent(
                        company.name
                      )}`}
                      aria-label={`Open ${company.name}`}
                    >
                      Open company
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p style={{ marginTop: 16 }}>No companies in this group.</p>
      )}

      <div className="overview__row" style={{ marginTop: 12 }}>
        <span className="overview__small">
          {group === "dormant" &&
            rows.length > 0 &&
            `Together they used to bring in ${money(
              symbol,
              sum(rows.map(monthlyValue))
            )} a month.`}
        </span>
        {rows.length > LISTED && (
          <button
            type="button"
            className="overview__text-button"
            onClick={() => setAll(!all)}
          >
            {all ? "Show fewer" : `Show all ${rows.length}`}
          </button>
        )}
      </div>
    </section>
  );
};

export const RevenueTable = (props: { symbol: string; bars: Bar[] }) => (
  <div className="overview__table">
    <table>
      <thead>
        <tr>
          <th>Period</th>
          {FEES.map(({ label }) => (
            <th key={label} className="overview__right">
              {label}
            </th>
          ))}
          <th className="overview__right">Total</th>
          <th className="overview__right">Kept</th>
        </tr>
      </thead>
      <tbody>
        {props.bars
          .filter(({ future }) => !future)
          .map(({ name, value, parts = [], notes = [] }) => (
            <tr key={name}>
              <td>{name}</td>
              {parts.map((part) => (
                <td key={part.label} className="overview__right">
                  {money(props.symbol, part.value)}
                </td>
              ))}
              <td className="overview__right">{money(props.symbol, value)}</td>
              <td className="overview__right">
                {notes[0]?.value || money(props.symbol, 0)}
              </td>
            </tr>
          ))}
      </tbody>
    </table>
  </div>
);

export const LargestCustomers = (props: {
  customers: { id: string; name: string; fees: number }[];
  fees: number;
  periodWords: string;
}) => {
  const { customers, fees, periodWords } = props;
  const share = (value: number) => (value / fees) * 100;
  const top = customers.slice(0, 3);

  return (
    <section className="overview__card" aria-label="Largest customers">
      <h2>Largest customers</h2>
      <p className="overview__small">By fees charged, {periodWords}</p>
      {customers.length ? (
        <>
          <p className="overview__total">
            {Math.round(share(sum(top.map((row) => row.fees))))}%
          </p>
          <p className="overview__small">
            {customers.length > 3
              ? "of all fees come from the top 3. If one leaves, you will feel it."
              : "of all fees come from these companies."}
          </p>
          <ul className="analytics__shares">
            {customers.slice(0, LISTED).map((row) => (
              <li key={row.id}>
                <span>{row.name}</span>
                <strong>{share(row.fees).toFixed(1)}%</strong>
                <div className="overview__meter">
                  <span
                    style={{
                      width: `${(row.fees / customers[0].fees) * 100}%`,
                    }}
                  />
                </div>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <p className="overview__small" style={{ marginTop: 16 }}>
          No fees in this period.
        </p>
      )}
    </section>
  );
};

export const FinancialPlan = (props: {
  symbol: string;
  companies: CompanyAnalytics[];
  /** The last full month's name. */
  month: string;
  totals: ReturnType<typeof monthTotals>;
}) => {
  const { symbol, companies, month, totals } = props;
  const [who, setWho] = useState<"active" | "everyone">("active");
  const everyone = who === "everyone";
  const signedUp = companies.filter(({ group }) => group !== "test");
  const count = everyone ? signedUp.length : totals.companies;
  const people = everyone
    ? sum(signedUp.map(({ employees }) => employees))
    : totals.people;
  const kept = everyone ? totals.keptFromAll : totals.kept;
  const each = (value: number, of: number, show: (n: number) => string) =>
    of ? show(value / of) : "–";
  const rows = [
    [
      everyone ? "Companies signed up" : "Companies that paid",
      count.toLocaleString("en"),
    ],
    [
      everyone ? "Employees on the books" : "Employees paid",
      people.toLocaleString("en"),
    ],
    ["Employees in each company", each(people, count, (n) => n.toFixed(1))],
    ["Kept from each company", each(kept, count, (n) => money(symbol, n))],
    ["Kept for each employee", each(kept, people, (n) => money(symbol, n))],
    [
      "Share of volume kept",
      each(totals.kept, totals.amount, (n) => `${(n * 100).toFixed(3)}%`),
    ],
  ];

  return (
    <section
      className="overview__card"
      aria-label="Numbers for your financial plan"
    >
      <div className="overview__row">
        <div>
          <h2>Numbers for your financial plan</h2>
          <p className="overview__small">{month}, the last full month</p>
        </div>
        <Choices<"active" | "everyone">
          label="Which companies"
          options={[
            { value: "active", label: "Active only" },
            { value: "everyone", label: "Everyone signed up" },
          ]}
          value={who}
          onChange={setWho}
        />
      </div>
      <dl className="overview__list analytics__plan">
        {rows.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <p className="overview__small" style={{ marginTop: 12 }}>
        {everyone
          ? "This includes dormant companies and ones that never started, so the averages look lower than they really are."
          : "Dormant companies, ones that never started and test accounts are left out."}
      </p>
    </section>
  );
};
