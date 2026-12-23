const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");
const { loadThemes } = require("../scripts/build-tokens.js");

const root = path.resolve(__dirname, "..");
const source = fs.readFileSync(path.join(root, "src/theme.js"), "utf8");
const demo = fs.readFileSync(path.join(root, "demo/index.html"), "utf8");

function setup({ saved = {}, palette } = {}) {
  const storage = new Map(Object.entries(saved));
  const dataset = palette ? { palette } : {};
  const events = [];
  const window = { dispatchEvent: (event) => events.push(event.detail), addEventListener() {}, removeEventListener() {} };
  vm.runInNewContext(source, {
    window,
    console: { warn() {} },
    document: { documentElement: { dataset } },
    CustomEvent: class { constructor(type, { detail }) { this.detail = detail; } },
    localStorage: {
      getItem: (key) => storage.get(key) ?? null,
      setItem: (key, value) => storage.set(key, value),
      removeItem: (key) => storage.delete(key)
    }
  });
  return { api: window.nicolabzTheme, dataset, storage, events };
}

test("a palette is stored, restored and reset to the application's default", () => {
  const { api, dataset, storage, events } = setup({ palette: "plum" });
  api.setPalette("ocean");
  assert.equal(dataset.palette, "ocean");
  assert.equal(storage.get("nicolabz-palette"), "ocean");
  assert.equal(events.at(-1).palette, "ocean");
  api.setPalette(null);
  assert.equal(dataset.palette, "plum");
  assert.equal(storage.has("nicolabz-palette"), false);
  assert.equal(setup({ saved: { "nicolabz-palette": "honey" } }).api.getPalette(), "honey");
});

test("invalid palettes are rejected or ignored", () => {
  const { api } = setup({ saved: { "nicolabz-palette": "<script>" } });
  assert.equal(api.getPalette(), null);
  assert.throws(() => api.setPalette("Not valid"));
});

test("the gallery offers every theme in both controls", () => {
  const names = [...loadThemes().keys()].sort();
  const picker = demo.match(/<fieldset class="nz-theme-picker"[\s\S]*?<\/fieldset>/)[0];
  const select = demo.match(/<select id="palette-select"[\s\S]*?<\/select>/)[0];
  const values = (markup, pattern) => Array.from(markup.matchAll(pattern), (match) => match[1]).sort();
  assert.deepEqual(values(picker, /type="radio" name="palette" value="([^"]+)"/g), names);
  assert.deepEqual(values(picker, /data-palette="([^"]+)"/g), names);
  assert.deepEqual(values(select, /<option value="([^"]+)"/g), names);
});
