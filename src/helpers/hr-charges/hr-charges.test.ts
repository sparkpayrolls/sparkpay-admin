import {
  billMonths,
  draftOf,
  lineSum,
  listWords,
  monthLabel,
  monthlyCost,
  priceText,
  readPrice,
} from "./hr-charges";

describe("HR charge helpers", () => {
  it("never suggests a price where none is set", () => {
    expect(draftOf(null).amount).toBe("");
    expect(readPrice(draftOf(null))).toHaveProperty("error");
    expect(priceText(null)).toBe("No price set");
    expect(priceText({ priceModel: "flat", amountKobo: 0 })).toBe("Free");
  });

  it.each([0, 20000, 150050, 123456789])(
    "puts %d kobo in the box, and reads the same back",
    (amountKobo) => {
      const price = { priceModel: "flat" as const, amountKobo };
      expect(readPrice(draftOf(price))).toEqual({ price });
    }
  );

  it("works out a month, per employee or flat", () => {
    expect(monthlyCost({ priceModel: "per_employee", amountKobo: 20000 }, 50)).toBe(1000000);
    expect(monthlyCost({ priceModel: "flat", amountKobo: 20000 }, 50)).toBe(20000);
  });

  it("says how a line was worked out, and the days of part of a month", () => {
    const line = {
      kind: "addon" as const,
      name: "Claims",
      feature: "claims",
      priceModel: "per_employee" as const,
      amountKobo: 20000,
      days: 15,
      daysInMonth: 30,
      totalKobo: 500000,
    };
    expect(lineSum(line, 50)).toBe("₦200.00 x 50 employees, 15 of 30 days");
    expect(lineSum({ ...line, days: 30, priceModel: "flat" }, 50)).toBe("₦200.00 a month");
  });

  it("offers finished months, by the day in Nigeria", () => {
    expect(billMonths(3, new Date("2027-01-31T22:59:00Z"))).toEqual(["2026-12", "2026-11", "2026-10"]);
    expect(billMonths(1, new Date("2027-01-31T23:00:00Z"))).toEqual(["2027-01"]);
    expect(monthLabel("2027-04")).toBe("April 2027");
  });

  it("joins words", () => {
    expect(listWords(["Leave"])).toBe("Leave");
    expect(listWords(["Leave", "Claims", "Documents"])).toBe("Leave, Claims and Documents");
  });
});
