import { readFileSync } from "fs";
import { join } from "path";

// ESLint does not read CSS, so this guards the stylesheets.
it.each(["App.css", "index.css"])("%s has no typed-in colors", (file) => {
  const css = readFileSync(join(__dirname, file), "utf8");

  expect(
    css.match(/#([0-9a-f]{3,4}){1,2}\b|\b(rgb|hsl)a?\([^)]*\)/gi) || []
  ).toEqual([]);
});
