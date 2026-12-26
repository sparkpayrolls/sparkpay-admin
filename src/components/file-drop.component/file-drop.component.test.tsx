import { fireEvent, render, screen } from "@testing-library/react";
import { FileDrop } from "./file-drop.component";

const show = (disabled = false) => {
  const onFiles = jest.fn();
  const onRefused = jest.fn();
  render(
    <FileDrop
      accept={[".pdf", ".png"]}
      hint="PDF or PNG"
      disabled={disabled}
      onFiles={onFiles}
      onRefused={onRefused}
    />
  );

  return { onFiles, onRefused, box: screen.getByText(/drag and drop/) };
};
const pdf = new File(["a"], "Receipt.PDF");
const sheet = new File(["a"], "sheet.xlsx");

it("keeps the allowed files and names the others", () => {
  const { onFiles, onRefused, box } = show();
  fireEvent.drop(box, { dataTransfer: { files: [pdf, sheet] } });

  expect(onFiles).toHaveBeenCalledWith([pdf]);
  expect(onRefused).toHaveBeenCalledWith(["sheet.xlsx"]);
});

it("takes a chosen file and clears an earlier message", () => {
  const { onFiles, onRefused } = show();
  fireEvent.change(screen.getByLabelText(/Upload a file/), {
    target: { files: [pdf] },
  });

  expect(onFiles).toHaveBeenCalledWith([pdf]);
  expect(onRefused).toHaveBeenCalledWith([]);
});

it("takes nothing while it is busy", () => {
  const { onFiles, box } = show(true);
  fireEvent.drop(box, { dataTransfer: { files: [pdf] } });

  expect(onFiles).not.toHaveBeenCalled();
});
