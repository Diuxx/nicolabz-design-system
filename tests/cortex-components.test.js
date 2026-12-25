const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const root = path.resolve(__dirname, "..");
const read = (name) => fs.readFileSync(path.join(root, name), "utf8");
const palette = require("../tokens/palette.json");
const packageJson = require("../package.json");

test("Cortex est le thème par défaut et ses arrondis sont les seules tailles d'angle", () => {
  assert.equal(palette.theme, "cortex");
  assert.deepEqual(palette.radii, { xs: "6px", sm: "10px", md: "14px", lg: "20px", xl: "28px", full: "999px" });
  for (const name of ["components", "tables", "layout", "workspace"]) {
    for (const [declaration] of read(`src/styles/${name}.css`).matchAll(/border-radius:[^;}]*/g)) {
      assert.doesNotMatch(declaration, /\dpx/, `${name}.css: ${declaration}`);
    }
  }
});

test("aucun texte partagé ne descend sous 12px", () => {
  for (const name of ["components", "tables", "layout", "workspace"]) {
    for (const [, size] of read(`src/styles/${name}.css`).matchAll(/font-size:\s*([\d.]+)px/g)) assert.ok(Number(size) >= 12, `${name}.css: ${size}px`);
  }
});

test("chaque export du paquet existe", () => {
  for (const target of Object.values(packageJson.exports)) {
    const file = typeof target === "string" ? target : target.default;
    assert.ok(fs.existsSync(path.join(root, file.split("*")[0])), file);
  }
});

test("le clavier tactile masque la navigation, pas le zoom", () => {
  const attributes = new Set();
  const listeners = {};
  const viewport = {
    scale: 1, width: 390, height: 844,
    addEventListener: (type, listener) => { listeners[type] = listener; },
    removeEventListener: (type) => { delete listeners[type]; }
  };
  const documentElement = {
    toggleAttribute: (name, force) => force ? attributes.add(name) : attributes.delete(name),
    removeAttribute: (name) => attributes.delete(name)
  };
  const window = { visualViewport: viewport };
  vm.runInNewContext(read("src/components.js"), { window, document: { documentElement, querySelectorAll: () => [], addEventListener() {} }, WeakMap, Set, Map });

  const dispose = window.nicolabzComponents.trackKeyboard();
  viewport.height = 500;
  listeners.resize();
  assert.ok(attributes.has("data-keyboard"));
  viewport.height = 800;
  listeners.resize();
  assert.ok(!attributes.has("data-keyboard"));
  Object.assign(viewport, { scale: 2, height: 400 });
  listeners.resize();
  assert.ok(!attributes.has("data-keyboard"));
  dispose();
  assert.equal(listeners.resize, undefined);
});
