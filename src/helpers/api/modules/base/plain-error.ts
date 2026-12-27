/**
 * Turns any failed request into words a person can act on. Only wording listed
 * here is ever shown: text we do not know is replaced, never passed through.
 */
export const ERROR_TEXT = {
  offline: "We could not reach SparkPay. Check your connection and try again.",
  unclear:
    "We did not get a clear answer, so this may have gone through. Refresh the page and check before you try again.",
  unclearTitle: "Check before you try again",
  session: "Your session has ended.",
  sessionTitle: "Please log in again",
  login: "The email or password is not correct.",
  access: "You do not have access to do this.",
  notFound: "We could not find this. It may have been removed.",
  throttled: "Please wait a minute and try again.",
  timeout: "This is taking longer than usual. Please try again.",
  validation: "Some details need fixing. Check the form and try again.",
  server: "Something went wrong on our side. Try again in a few minutes.",
  request: "We could not complete this. Check the details and try again.",
  field: "Check this and try again.",
};

export type PlainError = {
  message: string;
  /** replaces the caller's title when "not done" would be wrong */
  title?: string;
};

/**
 * Requests that move money, or start something that does. One of them is a
 * GET, and a crash half way may still have paid someone.
 */
const MONEY_ACTIONS = [
  /\/retry-failed-transfers$/,
  /\/update-details-and-retry-transfer$/,
  /\/company-wallets\/(fund|debit)$/,
  /\/payrolls\/(run|resume)$/,
  /\/statutory\/payments\/[^/]+\/(pay|initiate-transfer)$/,
];

/** Sent as a change, but only look something up, so a second try is safe. */
const LOOKUPS = /\/(payouts\/validate|check-paypen-status)$/;

type Known = [RegExp, string | ((match: RegExpExecArray) => string)];

/** Messages our API sends, matched whole and without regard to case. */
const KNOWN_MESSAGES: Known[] = [
  [
    /^insufficient wallet balance$/i,
    "The wallet balance is too low for this amount.",
  ],
  [
    /^insufficient provider balance on .+$/i,
    "Our payment account balance is too low. Top it up, then try again.",
  ],
  [/^company wallet not found$/i, "This company has no wallet yet."],
  [
    /^cannot (delete|pause|resume) an? [a-z-]+ payroll$/i,
    "This payroll has changed since you opened it. Refresh the page and try again.",
  ],
  [
    /^select at ?least one .*payroll/i,
    "This payroll has changed since you opened it. Refresh the page and try again.",
  ],
  [
    /^(payroll|statutory payment) not found$/i,
    "We could not find this. It may have been removed.",
  ],
  [
    /^only pending (statutory|pension) payments without a transfer can be (initiated|paid)$/i,
    "This payment has already started. Refresh the page to see where it is.",
  ],
  [
    /^company is missing pension id/i,
    "This company has no pension ID. Add it to the company's pension settings, then try again.",
  ],
  [
    /^employee (.+) is missing rsa pin/i,
    ([, name]) =>
      `${name} has no pension PIN. Add it to their profile, then try again.`,
  ],
  [
    /^pfa "(.+)" is missing paypen code/i,
    ([, name]) =>
      `${name} is not set up for pension payments yet. Contact the product team.`,
  ],
  [
    /^no pension beneficiaries to remit$/i,
    "There is no one in this pension payment to pay.",
  ],
  [
    /^statutory payment has no paypen ppid$/i,
    "This payment has not been sent yet, so it has no status.",
  ],
  [/^invalid bank selected$/i, "Choose a bank from the list."],
  [
    /^(invalid (bank|account) details( provided)?|error resolving bank.*)$/i,
    "We could not confirm these details. Check the bank and the account number.",
  ],
  [/^email already taken$/i, "This email already has an account."],
  [
    /^that time slot (was just taken|is not available)$/i,
    "That time is no longer available. Choose another one.",
  ],
  [/^booking is cancelled$/i, "This booking was cancelled."],
  [/^booking not found$/i, "We could not find this booking."],
  // HR plans (B-02): the API's own sentences, already written for people
  [/^We could not find this (plan|organization|plan for this organization)\.$/i, ([text]) => text],
  [/^A plan with this name already exists\. Choose another name\.$/i, ([text]) => text],
  [/^This plan is archived\. Choose a plan that is still offered\.$/i, ([text]) => text],
  [
    /^This organization already has .{1,80} for some of these dates\. End it first, or start the new plan after it ends\.$/i,
    ([text]) => text,
  ],
  [
    /^This organization has \d+ (Company|Staff) Loans? still running\. Decide what happens to (it|them) before ending the plan, then confirm\.$/i,
    ([text]) => text,
  ],
  [/^This plan has already ended\.$/i, ([text]) => text],
  [
    /^Someone else changed this plan after you opened it\. Check it and try again\.$/i,
    ([text]) => text,
  ],
  [/^A plan cannot (start|end) in the past\. Choose (today|now) or later\.$/i, ([text]) => text],
  [/^The end must be after the start\.$/i, ([text]) => text],
  [
    /^A plan can only end earlier than planned\. To extend it, give a new plan that starts when this one ends\.$/i,
    ([text]) => text,
  ],
  // charging for HR (B-03): the API's own sentences too
  [/^We could not find this (HR feature|company|bill|request|feature for this company)\.$/i, ([text]) => text],
  [/^Someone (has already answered this request|is answering this request right now\. Try again in a minute)\.$/i, ([text]) => text],
  [/^The company added more features after you opened this request\. Check them and save again\.$/i, ([text]) => text],
  [/^Someone else changed this price at the same moment\. Check it and try again\.$/i, ([text]) => text],
  [/^Someone else added [A-Za-z ]{1,40} at the same moment\. Refresh to see its price\.$/i, ([text]) => text],
  [/^[A-Za-z ]{1,40} is part of this company's .{1,60} plan, which already pays for it\.$/i, ([text]) => text],
  [/^[A-Za-z ]{1,40} is already added at ₦[\d,.]+ per (employee per )?month\. (End it first to change its price|To charge another price, use Change price)\.$/i, ([text]) => text],
  [/^[A-Za-z ]{1,40} has already ended\.$/i, ([text]) => text],
  [
    /^This company has \d+ (Company|Staff) Loans? still running\. Decide what happens to (it|them) before ending [A-Za-z ]{1,40}, then confirm\.$/i,
    ([text]) => text,
  ],
  [/^The price changed since you opened this page\. Refresh and look again\.$/i, ([text]) => text],
  [/^There is no coming price to take back\. Refresh to see the price now\.$/i, ([text]) => text],
  [/^It ends before the new price would start\. Choose an earlier month\.$/i, ([text]) => text],
  [/^Choose today, or the 1st of one of the next \d{1,2} months\.$/i, ([text]) => text],
  [/^This is already the price\.?$/i, "This is already the price."],
  [/^This bill is already marked paid or cancelled\.$/i, ([text]) => text],
  [/^The day it was paid cannot be in the future\.$/i, ([text]) => text],
  [/^Type a price for [A-Za-z ]{1,40}\. Use 0 if it is free\.$/i, ([text]) => text],
];

const knownMessage = (raw: unknown) => {
  if (typeof raw !== "string") return undefined;
  const text = raw.trim();

  for (const [pattern, words] of KNOWN_MESSAGES) {
    const match = pattern.exec(text);
    if (match) return typeof words === "string" ? words : words(match);
  }

  return undefined;
};

export const plainError = (details: {
  /** 0 when no answer came back */
  status: number;
  message?: unknown;
  method?: string;
  url?: string;
  /** we gave up waiting, rather than losing the connection */
  timedOut?: boolean;
}): PlainError => {
  const { status, message, method = "get", timedOut } = details;
  const path = (details.url || "").split(/[?#]/)[0];
  const isLogin = /login$/.test(path);
  const isMoney = MONEY_ACTIONS.some((action) => action.test(path));
  const isChange = isMoney ||
    (method.toLowerCase() !== "get" && !isLogin && !LOOKUPS.test(path));
  const noAnswer = status === 0 || [408, 502, 503, 504].includes(status);

  // a change may have been saved before the answer was lost
  if ((isChange && noAnswer) || (isMoney && status >= 500)) {
    return { title: ERROR_TEXT.unclearTitle, message: ERROR_TEXT.unclear };
  }
  if (timedOut || [408, 504].includes(status)) {
    return { message: ERROR_TEXT.timeout };
  }
  if (status === 0) return { message: ERROR_TEXT.offline };
  if (status >= 500) return { message: ERROR_TEXT.server };
  if (status === 429) return { message: ERROR_TEXT.throttled };
  // a right password without admin access is a 403, so it falls through
  if (isLogin && status !== 403) return { message: ERROR_TEXT.login };
  if (status === 401) {
    return { title: ERROR_TEXT.sessionTitle, message: ERROR_TEXT.session };
  }
  if (status === 403) return { message: ERROR_TEXT.access };

  const known = knownMessage(message);
  if (known) return { message: known };
  if (status === 404) return { message: ERROR_TEXT.notFound };
  if (status === 422) return { message: ERROR_TEXT.validation };

  return { message: ERROR_TEXT.request };
};

/** Checks written by the API's validator, matched anywhere in the text. */
const FIELD_RULES: [RegExp, string][] = [
  [/must be an email/i, "Enter a valid email address."],
  [/must be a url|url address/i, "Enter a full link, starting with https://"],
  [/should not be (empty|null or undefined)/i, "This is required."],
  [/must be a (valid )?date|iso 8601/i, "Enter a valid date."],
  [/must be a number|must be an integer/i, "Enter a number."],
  [
    /must not be (less|greater) than|must be a positive/i,
    "Enter an amount in the allowed range.",
  ],
  [/must be longer than/i, "This is too short."],
  [/must be shorter than/i, "This is too long."],
];

/** The API's message for each field, in words made for people. */
export const plainFieldErrors = (errors: unknown): Record<string, string> => {
  if (!errors || typeof errors !== "object") return {};

  return Object.fromEntries(
    Object.entries(errors as Record<string, unknown>).map(([field, raw]) => {
      const rule = FIELD_RULES.find(([pattern]) => pattern.test(String(raw)));

      return [field, knownMessage(raw) || rule?.[1] || ERROR_TEXT.field];
    })
  );
};
