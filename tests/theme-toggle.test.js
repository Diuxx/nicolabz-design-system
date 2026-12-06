const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const source = fs.readFileSync(path.join(__dirname, "../src/theme.js"), "utf8");

class FakeElement extends EventTarget {
  constructor() {
    super();
    this.dataset = {};
    this.attributes = new Map();
    this.children = new Map();
  }
  querySelector(selector) { return this.children.get(selector); }
  setAttribute(name, value) { this.attributes.set(name, value); }
  toggleAttribute(name, force) {
    if (force) this.attributes.set(name, "");
    else this.attributes.delete(name);
  }
}

test("standard theme action follows user and programmatic changes and can be remounted", () => {
  const window = new EventTarget();
  const root = new FakeElement();
  const storage = new Map();
  vm.runInNewContext(source, {
    window,
    document: { documentElement: root },
    localStorage: { getItem: (key) => storage.get(key) ?? null, setItem: (key, value) => storage.set(key, value) },
    CustomEvent: class extends Event {
      constructor(name, options) { super(name); this.detail = options.detail; }
    },
    console
  });

  const button = new FakeElement();
  const label = new FakeElement();
  const moon = new FakeElement();
  const sun = new FakeElement();
  button.children.set("[data-theme-label]", label);
  button.children.set("[data-theme-moon]", moon);
  button.children.set("[data-theme-sun]", sun);
  button.dataset.themeDarkLabel = "Mode sombre";
  button.dataset.themeLightLabel = "Mode clair";

  const theme = window.nicolabzTheme;
  const dispose = theme.initializeToggle(button);
  assert.equal(theme.initializeToggle(button), dispose);
  assert.equal(label.textContent, "Mode sombre");
  assert.equal(sun.attributes.has("hidden"), true);

  button.dispatchEvent(new Event("click"));
  assert.equal(root.dataset.theme, "dark");
  assert.equal(storage.get("nicolabz-theme"), "dark");
  assert.equal(button.attributes.get("aria-label"), "Mode clair");
  assert.equal(moon.attributes.has("hidden"), true);
  assert.equal(sun.attributes.has("hidden"), false);

  theme.setTheme("light");
  assert.equal(label.textContent, "Mode sombre");
  dispose();
  button.dispatchEvent(new Event("click"));
  assert.equal(root.dataset.theme, "light");

  theme.initializeToggle(button);
  button.dispatchEvent(new Event("click"));
  assert.equal(root.dataset.theme, "dark");
});
