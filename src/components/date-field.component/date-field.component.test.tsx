import { fireEvent, render, screen } from "@testing-library/react";
import { DateField } from "./date-field.component";

const show = (value: Date | null) => {
  const onChange = jest.fn();
  render(<DateField label="Pick Date" value={value} onChange={onChange} />);

  return { onChange, box: screen.getByRole<HTMLInputElement>("textbox") };
};

beforeEach(() => {
  // the calendar field can only be typed in on a device with a mouse
  window.matchMedia = ((query: string) => ({
    matches: true,
    media: query,
    addListener: () => {},
    removeListener: () => {},
  })) as unknown as typeof window.matchMedia;
});

it("writes the date in full", () => {
  expect(show(new Date(2026, 11, 28)).box.value).toBe("December 28, 2026");
});

it("starts empty, and gives back the typed date", () => {
  const { box, onChange } = show(null);
  expect(box.value).toBe("");

  fireEvent.change(box, { target: { value: "January 4, 2027" } });
  const [date] = onChange.mock.calls[onChange.mock.calls.length - 1];
  expect(date.format("YYYY-MM-DD")).toBe("2027-01-04");
});
