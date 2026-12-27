import moment from "moment";
import {
  HrBill,
  HrBillLine,
  HrBillStatus,
  HrPrice,
} from "../api/modules/hr-charges/types";
import { ComingHrPriceSeen } from "../api/modules/hr-plans/types";
import { formatKobo, lagosToday, nairaToKobo } from "../hr-plans/hr-plans";

/** What someone is typing for a price: the model, and naira as text. */
export type PriceDraft = {
  priceModel: HrPrice["priceModel"];
  amount: string;
};

/** Nothing is suggested when there is no price: 0 would mean free. */
export const draftOf = (price: HrPrice | null | undefined): PriceDraft => ({
  priceModel: price?.priceModel ?? "per_employee",
  amount: price ? formatKobo(price.amountKobo).slice(1).replace(/\.00$/, "") : "",
});

/** The price typed, or what is wrong with it. */
export const readPrice = (
  draft: PriceDraft
): { price: HrPrice } | { error: string } => {
  const read = nairaToKobo(draft.amount);
  if ("error" in read) return read;

  return { price: { priceModel: draft.priceModel, amountKobo: read.kobo } };
};

export const priceText = (price: HrPrice | null) => {
  if (!price) return "No price set";
  if (!price.amountKobo) return "Free";

  return `${formatKobo(price.amountKobo)} ${
    price.priceModel === "per_employee" ? "per employee per month" : "per month"
  }`;
};

/** A whole month at this number of employees, in kobo. */
export const monthlyCost = (price: HrPrice, employees: number) =>
  price.priceModel === "per_employee"
    ? price.amountKobo * employees
    : price.amountKobo;

export const employeeCount = (count: number) =>
  `${count} employee${count === 1 ? "" : "s"}`;

/** "Leave", "Leave and Claims", "Leave, Claims and Documents". */
export const listWords = (words: string[]) =>
  words.length < 2
    ? words.join("")
    : `${words.slice(0, -1).join(", ")} and ${words[words.length - 1]}`;

/** "2027-04" as "April 2027". */
export const monthLabel = (month: string) =>
  moment(`${month}-01`).format("MMMM YYYY");

export const formatDay = (date: string) => moment(date).format("MMMM D, YYYY");

/** The day in Nigeria a price starts, for example "1 February 2027". */
export const startDay = (from: string) =>
  moment(lagosDay(from)).format("D MMMM YYYY");

/**
 * The months a new price can start in, soonest first: the next 12, and none
 * that starts when the feature or plan has ended.
 */
export const startMonths = (endDate: string | null, now: Date = new Date()) => {
  const thisMonth = moment(`${lagosToday(now).slice(0, 7)}-01`);

  return Array.from({ length: 12 }, (_, ahead) =>
    thisMonth
      .clone()
      .add(ahead + 1, "months")
      .format("YYYY-MM")
  ).filter(
    (month) =>
      !endDate || new Date(`${month}-01T00:00:00+01:00`) < new Date(endDate)
  );
};

/** What the server compares, so a colleague's coming price is not lost. */
export const seenPrice = ({
  priceModel,
  amountKobo,
  from,
}: ComingHrPriceSeen): ComingHrPriceSeen => ({ priceModel, amountKobo, from });

export const isSamePrice = (one: HrPrice, other: HrPrice) =>
  one.priceModel === other.priceModel && one.amountKobo === other.amountKobo;

/** The months that can have bills, newest first: never the one still running. */
export const billMonths = (count = 24, now: Date = new Date()) => {
  const thisMonth = moment(`${lagosToday(now).slice(0, 7)}-01`);

  return Array.from({ length: count }, (_, back) =>
    thisMonth
      .clone()
      .subtract(back + 1, "months")
      .format("YYYY-MM")
  );
};

export const BILL_STATUSES: Record<HrBillStatus, string> = {
  due: "Due",
  charging: "Being taken",
  paid: "Paid",
  cancelled: "Cancelled",
};

/** How a line was worked out, for example "₦200.00 x 50 employees, 15 of 30 days". */
export const lineSum = (line: HrBillLine, employees: number) => {
  const price =
    line.priceModel === "per_employee"
      ? `${formatKobo(line.amountKobo)} x ${employeeCount(employees)}`
      : `${formatKobo(line.amountKobo)} a month`;

  return line.days < line.daysInMonth
    ? `${price}, ${line.days} of ${line.daysInMonth} days`
    : price;
};

/** Nothing more happens to a bill that is paid or cancelled. */
export const isOpenBill = ({ status }: HrBill) =>
  status === "due" || status === "charging";

/** The money may have left without a record, so staff look first. */
export const needsWalletCheck = (bill: HrBill) =>
  isOpenBill(bill) && bill.problem === "check_wallet";

/** The day in Nigeria a moment falls on. A plain day stays that day. */
const lagosDay = (date: string) => lagosToday(new Date(date));

/** How long a bill has been due, for example "Due for 12 days". */
export const dueFor = (bill: HrBill, now: Date = new Date()) => {
  const days = moment(lagosToday(now)).diff(
    moment(lagosDay(bill.createdAt)),
    "days"
  );

  return days < 1
    ? "Due since today"
    : `Due for ${days} day${days === 1 ? "" : "s"}`;
};

/** What happens next to a bill that is not settled. */
export const nextStep = (bill: HrBill, now: Date = new Date()): string => {
  if (!isOpenBill(bill)) return "";
  if (needsWalletCheck(bill)) {
    return "Check the wallet: we could not tell whether the money left it.";
  }
  if (bill.status === "charging") {
    return "The money is being taken from the wallet now.";
  }
  if (!bill.chargeOn) return "Not taken automatically. Mark it paid by hand.";
  if (bill.problem === "wallet_short") {
    return "Not enough in the wallet. We try again every day.";
  }
  if (bill.problem === "payroll_first") {
    return "Waiting, so that payroll is not short. We try again every day.";
  }
  const day = lagosDay(bill.chargeOn);

  return day < lagosToday(now)
    ? "Will be taken from the wallet at the next try."
    : `Will be taken from the wallet on ${formatDay(day)}.`;
};

/** Said above a list of bills. How they are collected is read off the bills. */
export const billsNote = (bills: HrBill[]) => {
  const open = bills.filter(isOpenBill);
  const how = open.some(({ chargeOn }) => chargeOn)
    ? "Bills are taken from the company's SparkPay wallet. If you mark one paid by hand, the wallet is never charged for it. "
    : open.length
    ? "Bills are not taken automatically yet: mark one paid once the company has paid it. "
    : "";

  return `${how}VAT is not added.`;
};
