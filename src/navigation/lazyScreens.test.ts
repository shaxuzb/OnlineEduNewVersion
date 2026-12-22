import fs from "fs";
import path from "path";

const SRC = path.join(__dirname, "..");
const MODULES = path.join(SRC, "modules");

// Screens are loaded by path on first navigation, so TypeScript cannot see a
// wrong path or a missing default export. This test can.
const loaders = fs.readdirSync(MODULES).flatMap((name) => {
  const index = fs.readFileSync(path.join(MODULES, name, "index.ts"), "utf8");
  return [
    ...index.matchAll(/(\w+): \(\): Screen =>\s*require\("(.+?)"\)/g),
  ].map(([, route, file]) => ({ route, file: path.join(MODULES, name, file) }));
});

const navigators = fs
  .readdirSync(__dirname)
  .filter((name) => /(Navigator|Stack)\.tsx$/.test(name))
  .map((name) => fs.readFileSync(path.join(__dirname, name), "utf8"))
  .join("\n");

describe("lazy screens", () => {
  it("covers every screen folder", () => {
    const folders = fs.readdirSync(MODULES).flatMap((name) => {
      const screens = path.join(MODULES, name, "screens");
      return fs.existsSync(screens)
        ? fs.readdirSync(screens).map((screen) => path.join(screens, screen))
        : [];
    });
    expect(loaders.map(({ file }) => file).sort()).toEqual(folders.sort());
  });

  it.each(loaders)("$route has a component and a route", ({ route, file }) => {
    const source = fs.readFileSync(path.join(file, "index.tsx"), "utf8");
    expect(source).toMatch(/export default /);
    expect(navigators).toMatch(new RegExp(`Screens\\.${route}\\b`));
  });
});
