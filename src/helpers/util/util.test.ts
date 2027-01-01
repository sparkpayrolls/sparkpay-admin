import { Util } from "./util";

describe("Util.formatMoneyNumber", () => {
  it("adds thousands separators and two decimals", () => {
    expect(Util.formatMoneyNumber(1234567.5)).toBe("1,234,567.50");
    expect(Util.formatMoneyNumber(0)).toBe("0.00");
  });

  it("uses the number of decimals asked for", () => {
    expect(Util.formatMoneyNumber(16000, 0)).toBe("16,000");
  });
});

describe("Util.shortenNumber", () => {
  it.each([
    [999, "999"],
    [1000, "1K"],
    [2000000, "2M"],
    [3000000000, "3B"],
    [4000000000000, "4T"],
  ])("shortens %d to %s", (number, expected) => {
    expect(Util.shortenNumber(number)).toBe(expected);
  });
});
