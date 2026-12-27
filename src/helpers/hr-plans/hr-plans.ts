import { ChipProps } from "@mui/material/Chip";
import {
  HrModuleState,
  PriceModel,
  SubscriptionStatus,
} from "../api/modules/hr-plans/types";
import { HttpError } from "../api/modules/base/http.error";
import { ERROR_TEXT } from "../api/modules/base/plain-error";
import { describeError, Failure } from "../errors/notify-error";

/**
 * HR modules, as the backend's F-02 switch keys (src/hr/features/features.ts),
 * with the names employers see on their website, in emails and in Slack. A key
 * the backend adds later still shows, as itself.
 */
export const HR_MODULES: { key: string; label: string }[] = [
  { key: "leave", label: "Leave" },
  { key: "claims", label: "Claims" },
  { key: "loans", label: "Staff Loans" },
  { key: "ewa", label: "Earned Wage Access" },
  { key: "documents", label: "Documents" },
  { key: "timeTracker", label: "Time Tracking" },
  { key: "attendance", label: "Attendance" },
  { key: "people", label: "People" },
  { key: "onboarding", label: "Onboarding and Leaving" },
  { key: "askHr", label: "Ask HR" },
  { key: "speakUp", label: "Speak Up" },
  { key: "externalLoans", label: "External Loans" },
  { key: "approvals", label: "Approvals" },
];

export const moduleLabel = (key: string) =>
  HR_MODULES.find((module) => module.key === key)?.label || key;

export const PRICE_MODEL_LABELS: Record<PriceModel, string> = {
  per_employee: "Per employee per month",
  flat: "Flat, per month",
};

/**
 * Naira typed by a person ("1,500" or "1500.50") as whole kobo, or an
 * error to show. Works on the digits, so no rounding error creeps in.
 */
export const nairaToKobo = (
  input: string
): { kobo: number } | { error: string } => {
  const text = input.trim().replace(/,/g, "");
  if (!text) return { error: "Enter a price. Use 0 if it is free." };
  const match = /^(\d+)(?:\.(\d{1,2}))?$/.exec(text);
  if (!match) {
    return { error: "Enter an amount in naira, with at most 2 decimals." };
  }
  const [, whole, fraction = ""] = match;
  const kobo = Number(whole) * 100 + Number(fraction.padEnd(2, "0"));
  if (!Number.isSafeInteger(kobo)) {
    return { error: "This amount is too large." };
  }

  return { kobo };
};

/** Whole kobo as "₦1,500.00". */
export const formatKobo = (kobo: number) => {
  const whole = Math.floor(Math.abs(kobo) / 100);
  const fraction = String(Math.abs(kobo) % 100).padStart(2, "0");
  const grouped = String(whole).replace(/\B(?=(\d{3})+(?!\d))/g, ",");

  return `${kobo < 0 ? "-" : ""}₦${grouped}.${fraction}`;
};

/** Nigeria is UTC+1 all year. */
const LAGOS_OFFSET_MS = 60 * 60 * 1000;
const LAGOS_ZONE = "+01:00";

/** Today's date in Nigeria, as YYYY-MM-DD. */
export const lagosToday = (now: Date = new Date()) =>
  new Date(now.getTime() + LAGOS_OFFSET_MS).toISOString().slice(0, 10);

const nextDay = (day: string) => {
  const date = new Date(`${day}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + 1);

  return date.toISOString().slice(0, 10);
};

/**
 * The start to send for a chosen day: nothing for today (the server uses
 * the moment it saves), else midnight in Nigeria.
 */
export const startDateFor = (day: string, now: Date = new Date()) =>
  !day || day <= lagosToday(now) ? undefined : `${day}T00:00:00${LAGOS_ZONE}`;

/**
 * The end to send for the last day of a plan. The server's end is the
 * moment the plan stops, so it is midnight in Nigeria after the last day.
 */
export const endDateForLastDay = (day: string) =>
  day ? `${nextDay(day)}T00:00:00${LAGOS_ZONE}` : null;

/** The last day a plan runs, in Nigeria, from the server's end. */
export const lastDayOf = (endDate: string) =>
  new Date(new Date(endDate).getTime() + LAGOS_OFFSET_MS - 1)
    .toISOString()
    .slice(0, 10);

export const STATUS_LOOKS: Record<
  SubscriptionStatus,
  { label: string; color: ChipProps["color"] }
> = {
  scheduled: { label: "Starts later", color: "warning" },
  active: { label: "Active", color: "success" },
  ended: { label: "Ended", color: "default" },
  cancelled: { label: "Cancelled", color: "default" },
};

/** Why a module is open or closed for this organization. */
export const moduleReason = (state: HrModuleState, gatingEnabled: boolean) => {
  if (state.open) return "Open";
  if (!gatingEnabled) return "Closed: its feature switch is off";
  if (!state.inPlan) return "Closed: not in the plan";
  if (state.switchedOn === false) return "Closed: switched off by SparkPay";

  return "Closed";
};

/**
 * describeError, plus the API's own words for each field when it sent
 * them (already made plain by plain-error.ts).
 */
export const describePlanFailure = (
  failure: unknown,
  title: string
): Failure => {
  const described = describeError(failure, title);
  const fields =
    failure instanceof HttpError ? Object.values(failure.errors || {}) : [];
  const specific = fields.filter((text) => text !== ERROR_TEXT.field);

  return specific.length
    ? { ...described, message: specific.join(" ") }
    : described;
};
