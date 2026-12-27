import {
  endDateForLastDay,
  formatKobo,
  lagosToday,
  lastDayOf,
  moduleLabel,
  moduleReason,
  nairaToKobo,
  startDateFor,
} from "./hr-plans";

describe("HR plan helpers", () => {
  it.each([
    ["1500", 150000],
    ["1,500.5", 150050],
    ["0.01", 1],
    ["0", 0],
    [" 2,000,000.99 ", 200000099],
  ])("reads %s naira as %d kobo", (input, kobo) => {
    expect(nairaToKobo(input)).toEqual({ kobo });
  });

  it.each(["", "abc", "1.234", "-5", "1e3"])("refuses %p", (input) => {
    expect(nairaToKobo(input)).toHaveProperty("error");
  });

  it("formats kobo as naira", () => {
    expect(formatKobo(150000)).toBe("₦1,500.00");
    expect(formatKobo(1)).toBe("₦0.01");
    expect(formatKobo(123456789)).toBe("₦1,234,567.89");
  });

  it("works out today in Nigeria, which is an hour ahead of UTC", () => {
    expect(lagosToday(new Date("2027-01-31T22:59:00Z"))).toBe("2027-01-31");
    expect(lagosToday(new Date("2027-01-31T23:00:00Z"))).toBe("2027-02-01");
  });

  it("starts today at once, and a later day at midnight in Nigeria", () => {
    const now = new Date("2027-01-15T10:00:00Z");

    expect(startDateFor("2027-01-15", now)).toBeUndefined();
    expect(startDateFor("", now)).toBeUndefined();
    expect(startDateFor("2027-02-01", now)).toBe("2027-02-01T00:00:00+01:00");
  });

  it("ends after the whole of the last day, and reads it back", () => {
    expect(endDateForLastDay("2027-01-31")).toBe("2027-02-01T00:00:00+01:00");
    expect(endDateForLastDay("2027-12-31")).toBe("2028-01-01T00:00:00+01:00");
    expect(endDateForLastDay("")).toBeNull();
    expect(lastDayOf("2027-01-31T23:00:00.000Z")).toBe("2027-01-31");
  });

  it("names modules, and keeps an unknown key as it is", () => {
    expect(moduleLabel("askHr")).toBe("Ask HR");
    // the employer website's names
    expect(moduleLabel("leave")).toBe("Leave");
    expect(moduleLabel("loans")).toBe("Staff Loans");
    expect(moduleLabel("newThing")).toBe("newThing");
  });

  it("says why a module is closed", () => {
    const state = { feature: "leave", inPlan: true, switchedOn: null, open: true };

    expect(moduleReason(state, true)).toBe("Open");
    expect(moduleReason({ ...state, open: false, inPlan: false }, true)).toBe(
      "Closed: not in the plan"
    );
    expect(moduleReason({ ...state, open: false, switchedOn: false }, true)).toBe(
      "Closed: switched off by SparkPay"
    );
    expect(moduleReason({ ...state, open: false }, false)).toBe(
      "Closed: its feature switch is off"
    );
  });
});
