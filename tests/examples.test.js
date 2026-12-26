const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");

const demo = path.join(__dirname, "../demo");
const folder = path.join(demo, "examples");
const read = (file) => fs.readFileSync(path.join(folder, file), "utf8");
const files = fs.readdirSync(folder);
const pages = files.filter((file) => file.endsWith(".html"));

test("every example is listed in both menus", () => {
  const menu = read("examples.js");
  const gallery = fs.readFileSync(path.join(demo, "index.html"), "utf8");
  assert.ok(pages.length > 0);
  for (const page of pages) {
    assert.ok(menu.includes(`"${page}"`), `${page} is missing from examples.js`);
    assert.ok(gallery.includes(`href="examples/${page}"`), `${page} is missing from index.html`);
  }
});

test("examples only link to existing files and icons", () => {
  const sprite = fs.readFileSync(path.join(demo, "../src/icons/icons.svg"), "utf8");
  for (const page of pages) {
    for (const [, target] of read(page).matchAll(/(?:href|src)="([^"]+)"/g)) {
      const [file, id] = target.split("#");
      if (file) assert.ok(fs.existsSync(path.join(folder, file)), `${page}: ${target}`);
      if (file.endsWith("icons.svg")) assert.ok(sprite.includes(`id="${id}"`), `${page}: icon ${id}`);
    }
  }
});

test("examples take their colors and shared classes from the design system", () => {
  const styles = path.join(demo, "../src/styles");
  const css = fs.readdirSync(styles).filter((file) => file.endsWith(".css")).map((file) => fs.readFileSync(path.join(styles, file), "utf8")).join("\n");
  for (const file of files) {
    const source = read(file);
    assert.doesNotMatch(source, /#[\da-f]{6}\b|\b(?:rgb|hsl|oklch)a?\(/i, `${file} has a hard-coded color`);
    if (file.endsWith(".html")) {
      for (const [, name] of source.matchAll(/(?<![\w-])(nz-[a-z\d-]+)\b(?=[^<>"]*")/g)) assert.ok(css.includes(`.${name}`), `${file}: ${name}`);
    }
  }
});
