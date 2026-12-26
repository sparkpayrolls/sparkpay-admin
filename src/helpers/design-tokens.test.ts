import { readdirSync, readFileSync } from "fs";
import { join, relative } from "path";
import tokens from "./design-tokens.json";

const SRC = join(__dirname, "..");
const read = (file: string) => readFileSync(join(SRC, file), "utf8");
const [light, dark] = read("tokens.css").split('[data-theme="dark"]');

it("tokens.css has the design system's colors in both themes", () => {
  const all = [...tokens.color.tokens, ...tokens.shadow.tokens];
  const different = all.filter(
    ({ name, value }) =>
      !light.includes(`--${name}: ${value.light};`) ||
      !dark.includes(`--${name}: ${value.dark};`)
  );

  expect(all.length).toBeGreaterThan(30);
  expect(different).toEqual([]);
});

const files = (folder: string): string[] =>
  readdirSync(folder, { withFileTypes: true }).flatMap((entry) => {
    const path = join(folder, entry.name);

    return entry.isDirectory() ? files(path) : [relative(SRC, path)];
  });

it("screens use the names, never a typed-in color", () => {
  const typed = files(SRC)
    .filter((file) => /\.(tsx?|css)$/.test(file))
    .filter(
      (file) =>
        !/\.test\.|^(look\/modern-)?tokens\.css$|theme-options\.ts$/.test(file)
    )
    .flatMap((file) =>
      (
        read(file).match(/#([0-9a-f]{6}|[0-9a-f]{3})\b|\b(rgb|hsl)a?\(/gi) || []
      ).map((color) => `${file}: ${color}`)
    );

  expect(typed).toEqual([]);
});
