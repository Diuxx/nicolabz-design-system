const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawnSync } = require("node:child_process");
const test = require("node:test");
const { generate, generateTheme, loadPalette, loadThemes } = require("../scripts/build-tokens.js");
const palette = loadPalette();
const componentCatalog = require("../tokens/components.json");
const componentStyles = fs.readFileSync(path.join(__dirname, "..", "src", "styles", "components.css"), "utf8");
const tableStyles = fs.readFileSync(path.join(__dirname, "..", "src", "styles", "tables.css"), "utf8");
const iconStyles = fs.readFileSync(path.join(__dirname, "..", "src", "styles", "icons.css"), "utf8");
const baseStyles = fs.readFileSync(path.join(__dirname, "..", "src", "styles", "typography.css"), "utf8");
const demoMarkup = ["index.html", "app-shell.html", "page-patterns.html", "animations.html", "workspace.html", "sign-in.html"].map((name) => fs.readFileSync(path.join(__dirname, "..", "demo", name), "utf8")).join("\n");
const motionStyles = fs.readFileSync(path.join(__dirname, "..", "src", "styles", "motion.css"), "utf8");
const layoutStyles = fs.readFileSync(path.join(__dirname, "..", "src", "styles", "layout.css"), "utf8");
const workspaceStyles = fs.readFileSync(path.join(__dirname, "..", "src", "styles", "workspace.css"), "utf8");
const decorationStyles = fs.readFileSync(path.join(__dirname, "..", "src", "styles", "decorations.css"), "utf8");

test("génère tous les tokens des deux thèmes de manière déterministe", () => {
  const css = generate(palette);
  assert.equal(css, generate(JSON.parse(JSON.stringify(palette))));
  for (const theme of ["light", "dark"]) {
    const section = css.split(theme === "light" ? ':root[data-theme="light"] {' : ':root[data-theme="dark"] {')[1].split("}")[0];
    for (const [name, value] of Object.entries(palette.themes[theme])) {
      if (name === "art") {
        for (const [artName, artValue] of Object.entries(value).filter(([key]) => key !== "opacity" && key !== "blur")) {
          assert.ok(section.includes(`--color-art-${artName}: ${artValue.toLowerCase()};`));
        }
        assert.ok(section.includes(`--art-opacity: ${value.opacity};`));
        assert.ok(section.includes(`--art-blur: ${value.blur};`));
      } else {
        const cssName = name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
        assert.ok(section.includes(`--color-${cssName}: ${value.toLowerCase()};`));
      }
    }
  }
  for (const [prefix, values] of [["radius", palette.radii], ["space", palette.spacing], ["control", palette.controls]]) {
    for (const [name, value] of Object.entries(values)) {
      const cssName = name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
      assert.ok(css.includes(`--${prefix}-${cssName}: ${value};`));
    }
  }
});

test("rejette les valeurs manquantes, mal formées et les tokens inconnus", () => {
  for (const mutate of [
    (p) => { delete p.themes.dark.accent; },
    (p) => { delete p.themes.light.warningSurface; },
    (p) => { p.themes.dark.info = "blue"; },
    (p) => { p.themes.light.art.blue = "red"; },
    (p) => { p.themes.dark.art.opacity = "1.5"; },
    (p) => { p.themes.light.art.blur = "-2px"; },
    (p) => { p.radii.md = "14"; },
    (p) => { p.spacing["4"] = "-16px"; },
    (p) => { p.controls.touchHeight = "30px"; },
    (p) => { p.controls.heightSm = "20px"; },
    (p) => { p.controls.heightSm = p.controls.height; },
    (p) => { p.controls.heightLg = p.controls.height; },
    (p) => { p.controls.height = "50px"; },
    (p) => { delete p.controls.height; },
    (p) => { p.motion.durationFast = p.motion.durationSlow; },
    (p) => { p.motion.easeEnter = "bouncy"; },
    (p) => { p.themes.light.extra = "#FFFFFF"; }
  ]) {
    const copy = structuredClone(palette);
    mutate(copy);
    assert.throws(() => generate(copy));
  }
});

test("le catalogue décrit les composants CSS effectivement présentés dans la démo", () => {
  const componentStylesheets = `${componentStyles}\n${tableStyles}\n${iconStyles}\n${layoutStyles}\n${motionStyles}\n${workspaceStyles}`;
  const selectors = Array.from(componentStylesheets.replace(/\/\*[\s\S]*?\*\//g, "").matchAll(/([^{}]+)\{/g))
    .flatMap((match) => match[1].split(",").map((selector) => selector.trim()));
  const allStyles = `${componentStylesheets}\n${baseStyles}`;
  const demoClasses = new Set(
    Array.from(demoMarkup.matchAll(/\bclass="([^"]+)"/g))
      .flatMap((match) => match[1].split(/\s+/))
  );

  for (const component of componentCatalog.components) {
    assert.ok(
      selectors.includes(component.selector) || selectors.some((selector) => selector.startsWith(`${component.selector} `)),
      `${component.selector} doit être défini en CSS`
    );
    assert.ok(demoClasses.has(component.selector.slice(1)), `${component.selector} doit être présenté dans la démo`);
    for (const variantSelector of Object.values(component.variants || {})) {
      assert.ok(selectors.includes(variantSelector) || selectors.some((selector) => selector.startsWith(`${variantSelector} `)), `${variantSelector} doit être défini en CSS`);
      assert.ok(demoClasses.has(variantSelector.slice(1)), `${variantSelector} doit être présenté dans la démo`);
    }
    for (const elementSelector of Object.values(component.elements || {})) {
      assert.ok(selectors.includes(elementSelector), `${elementSelector} doit être défini en CSS`);
      const element = elementSelector.slice(component.selector.length).trim();
      assert.match(demoMarkup, new RegExp(`<${element}\\b`), `${elementSelector} doit être présenté dans la démo`);
    }
    for (const state of component.states || []) {
      const stateIsImplemented = {
        hover: selectors.some((selector) => selector.includes(":hover") && selector.startsWith(component.selector)),
        "focus-visible": allStyles.includes(":focus-visible"),
        focus: allStyles.includes(":focus:enabled"),
        current: allStyles.includes('[aria-current="page"]'),
        disabled: selectors.some((selector) => selector.startsWith(component.selector) && selector.includes(":disabled")),
        loading: selectors.some((selector) => selector.startsWith(component.selector) && selector.includes('[aria-busy="true"]')),
        readonly: selectors.some((selector) => selector.startsWith(component.selector) && selector.includes(":read-only")),
        invalid: selectors.some((selector) => selector.startsWith(component.selector) && selector.includes('[aria-invalid="true"]'))
      }[state];
      assert.equal(stateIsImplemented, true, `${component.selector} doit implémenter l'état ${state}`);
    }
  }
});

test("la décoration de la démo utilise les tokens de palette et reste non sémantique", () => {
  assert.match(demoMarkup, /<div class="nz-spectrum spectrum-art" aria-hidden="true">/);
  assert.match(decorationStyles, /opacity:\s*var\(--art-opacity\)/);
  assert.match(decorationStyles, /filter:\s*blur\(var\(--art-blur\)\)/);
  for (const color of ["lavender", "blue", "peach", "mint"]) {
    assert.ok(decorationStyles.includes(`var(--color-art-${color})`));
  }
});

test("check détecte une désynchronisation sans modifier le fichier", (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "nicolabz-tokens-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  for (const folder of ["scripts", "tokens", path.join("src", "styles")]) fs.mkdirSync(path.join(dir, folder), { recursive: true });
  fs.copyFileSync(path.join(__dirname, "..", "scripts", "build-tokens.js"), path.join(dir, "scripts", "build-tokens.js"));
  fs.cpSync(path.join(__dirname, "..", "tokens"), path.join(dir, "tokens"), { recursive: true });
  const run = (...args) => spawnSync(process.execPath, [path.join(dir, "scripts", "build-tokens.js"), ...args], { encoding: "utf8" });
  assert.equal(run().status, 0);
  assert.equal(run("--check").status, 0);
  const cssPath = path.join(dir, "src", "styles", "theme.css");
  const stale = `${fs.readFileSync(cssPath, "utf8")}/* stale */\n`;
  fs.writeFileSync(cssPath, stale);
  const result = run("--check");
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /désynchronisé/);
  assert.equal(fs.readFileSync(cssPath, "utf8"), stale);
  fs.writeFileSync(path.join(dir, "tokens", "palette.json"), "{");
  assert.notEqual(run().status, 0);
  assert.equal(fs.readFileSync(cssPath, "utf8"), stale);
});

test("the header stays above sticky controls and below overlays", () => {
  const invalid = structuredClone(palette);
  invalid.layers.header = invalid.layers.sticky;
  assert.throws(() => generate(invalid), /stacking order/);
});

test("chaque thème est complet et génère une feuille optionnelle", () => {
  const names = [...loadThemes().keys()];
  assert.ok(names.includes(palette.theme));
  for (const name of names) {
    const css = generateTheme(name, loadPalette(name).themes);
    assert.ok(css.includes(`:root[data-palette="${name}"][data-theme="dark"],`));
    assert.doesNotMatch(css, /--space-|undefined/);
  }
  assert.throws(() => loadPalette("inconnu"), /introuvable/);
});

test("aucune couleur n'est écrite en dur hors des fichiers de thème", () => {
  // Masks only use black as an opacity value.
  const withoutMasks = (css) => css.replace(/(?:-webkit-)?mask-image:[^;]+;/g, "");
  const illustration = fs.readFileSync(path.join(__dirname, "..", "src", "illustrations", "landscape.svg"), "utf8").replaceAll("#landscape", "");
  for (const css of [componentStyles, tableStyles, layoutStyles, motionStyles, decorationStyles, baseStyles, iconStyles, illustration]) {
    assert.doesNotMatch(withoutMasks(css), /#[0-9a-f]{3,8}\b|\b(?:rgb|hsl)a?\(/i);
  }
});
