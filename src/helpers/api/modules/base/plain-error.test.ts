import { ERROR_TEXT, plainError, plainFieldErrors } from "./plain-error";

const words = (details: Parameters<typeof plainError>[0]) =>
  plainError(details).message;

describe("plainError", () => {
  it.each([
    "Request failed with status code 401",
    "E11000 duplicate key error",
    "PayPen request failed",
    "a sentence nobody has approved",
    undefined,
    ["not", "text"],
  ])("replaces text it does not know: %s", (message) => {
    expect(words({ status: 400, message })).toBe(ERROR_TEXT.request);
  });

  it.each([
    ["insufficient wallet balance", /wallet balance is too low/],
    ["insufficient provider balance on paystack", /^Our payment account/],
    ["cannot resume a completed payroll", /has changed since/],
    [
      "Employee Ada Obi is missing RSA PIN (pensionId)",
      /^Ada Obi has no pension PIN/,
    ],
  ])("rewords what the API says: %s", (message, expected) => {
    const shown = words({ status: 400, message });

    expect(shown).toMatch(expected);
    expect(shown).not.toMatch(/paystack|paypen|pensionId/i);
  });

  it.each([
    [401, ERROR_TEXT.session],
    [403, ERROR_TEXT.access],
    [404, ERROR_TEXT.notFound],
    [422, ERROR_TEXT.validation],
    [429, ERROR_TEXT.throttled],
    [500, ERROR_TEXT.server],
    [504, ERROR_TEXT.timeout],
    [0, ERROR_TEXT.offline],
  ])("explains a %d", (status, expected) => {
    expect(words({ status, message: "anything" })).toBe(expected);
  });

  it("says the same for a wrong password and an unknown email", () => {
    const url = "/auth/app-admin-login";

    [400, 401, 404].forEach((status) =>
      expect(words({ status, url, method: "post" })).toBe(ERROR_TEXT.login)
    );
  });

  it.each([
    ["post", "/app-admin/company-wallets/fund", 0],
    ["post", "/app-admin/company-wallets/debit", 500],
    ["put", "/app-admin/payrolls/resume", 502],
    ["post", "/app-admin/statutory/payments/1/pay", 500],
    // this one moves money although it is a GET
    ["get", "/app-admin/payments/retry-failed-transfers", 0],
  ])(
    "never calls a payment with no clear answer a failure: %s %s %d",
    (method, url, status) => {
      expect(plainError({ status, method, url })).toEqual({
        title: ERROR_TEXT.unclearTitle,
        message: ERROR_TEXT.unclear,
      });
    }
  );
});

it("lets a lookup be tried again", () => {
  const url = "/app-admin/payouts/validate";

  expect(words({ status: 0, method: "post", url })).toBe(ERROR_TEXT.offline);
});

describe("plainFieldErrors", () => {
  it("rewords each field", () => {
    expect(
      plainFieldErrors({
        email: "email must be an email",
        firstName: "firstName should not be empty",
        other: "Cast to ObjectId failed",
      })
    ).toEqual({
      email: "Enter a valid email address.",
      firstName: "This is required.",
      other: ERROR_TEXT.field,
    });
  });
});

describe("HR plan messages (B-02)", () => {
  it.each([
    "We could not find this plan for this organization.",
    "A plan with this name already exists. Choose another name.",
    "This organization already has People for some of these dates. End it first, or start the new plan after it ends.",
    "This organization has 2 Company Loans still running. Decide what happens to them before ending the plan, then confirm.",
    "A plan can only end earlier than planned. To extend it, give a new plan that starts when this one ends.",
  ])("shows the API's own sentence: %s", (message) => {
    expect(words({ status: 409, message })).toBe(message);
  });

  it("shows a field's own sentence", () => {
    expect(
      plainFieldErrors({ startDate: "A plan cannot start in the past. Choose today or later." })
    ).toEqual({ startDate: "A plan cannot start in the past. Choose today or later." });
  });
});

describe("messages about charging for HR (B-03)", () => {
  it.each([
    "We could not find this HR feature.",
    "We could not find this feature for this company.",
    "Someone has already answered this request.",
    "Someone is answering this request right now. Try again in a minute.",
    "The company added more features after you opened this request. Check them and save again.",
    "Claims is part of this company's People & Co plan, which already pays for it.",
    "This company has 2 Staff Loans still running. Decide what happens to them before ending Staff Loans, then confirm.",
    "Company Loan is already added at ₦1,500.00 per employee per month. End it first to change its price.",
    "Claims has already ended.",
    "This company has 1 Company Loan still running. Decide what happens to it before ending Company Loan, then confirm.",
    "Someone else added Ask HR at the same moment. Refresh to see its price.",
    "Someone else changed this price at the same moment. Check it and try again.",
    "This bill is already marked paid or cancelled.",
    "The price changed since you opened this page. Refresh and look again.",
    "This is already the price.",
    "Claims is already added at ₦200.00 per month. To charge another price, use Change price.",
    "There is no coming price to take back. Refresh to see the price now.",
    "It ends before the new price would start. Choose an earlier month.",
    "Choose today, or the 1st of one of the next 12 months.",
  ])("shows the API's own sentence: %s", (message) => {
    expect(words({ status: 409, message })).toBe(message);
  });
});
