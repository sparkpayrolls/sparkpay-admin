import fs from "fs";
import path from "path";

const SRC = path.resolve(__dirname, "../..");
/** The API client is where raw text is read and replaced. */
const TRANSLATOR = "helpers/api/modules/base/";

const sourceFiles = (folder: string): string[] =>
  fs.readdirSync(folder, { withFileTypes: true }).flatMap((entry) => {
    const file = path.join(folder, entry.name);
    if (entry.isDirectory()) return sourceFiles(file);

    return /\.tsx?$/.test(entry.name) && !/\.test\./.test(entry.name)
      ? [file]
      : [];
  });

/** An error's own text used outside notifyError and describeError. */
const RAW_ERROR =
  /\b(e|err|error|\w+Error)\??\.message\b|\$\{(e|err|error|\w+Error)\}|"[^"\n]*\b(Failed to|Error (loading|updating))/;

it("shows errors through notifyError or describeError, never as they arrive", () => {
  const files = sourceFiles(SRC).map((file) => path.relative(SRC, file));
  expect(files.length).toBeGreaterThan(50);

  const raw = files.filter(
    (file) =>
      !file.startsWith(TRANSLATOR) &&
      !["helpers/errors/notify-error.ts", FORM_ERROR].includes(file) &&
      RAW_ERROR.test(fs.readFileSync(path.join(SRC, file), "utf8"))
  );
  expect(raw).toEqual([]);
});

/** Shows a title and message that describeError already prepared. */
const FORM_ERROR =
  "components/form-error.component/form-error.component.tsx";
