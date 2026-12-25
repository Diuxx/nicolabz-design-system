const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const palettePath = path.join(root, "tokens", "palette.json");
const themesPath = path.join(root, "tokens", "themes");
const themesCssPath = path.join(root, "src", "styles", "themes");
const allThemesPath = path.join(root, "src", "styles", "themes.css");
const cssPath = path.join(root, "src", "styles", "theme.css");
const colorNames = [
  "background", "surface", "surfaceMuted", "text", "textSecondary", "border", "controlBorder",
  "accent", "accentContrast", "button", "buttonText", "success", "successSurface",
  "warning", "warningSurface", "info", "infoSurface", "errorSurface", "focus", "error",
  "data1", "data2", "data3", "data4", "data5", "data6", "data7", "data8",
  "sceneBackground", "sceneText", "sceneTextSecondary", "sceneAccent", "sceneSun", "sceneBirds",
  "sceneHill1", "sceneHill2", "sceneHill3", "sceneHill4", "sceneTrees",
  "levelNegative", "levelWarning", "levelNeutral", "levelPositive", "shadow", "backdrop",
  "soft", "bubble", "dots", "frame", "nav", "navText", "navActive", "navActiveText"
];
const artNames = ["lavender", "blue", "peach", "mint"];
const artDimension = /^(?:0|[1-9]\d*)(?:\.\d+)?px$/;
const radiusNames = ["xs", "sm", "md", "lg", "xl", "full"];
const fontNames = ["sans", "mono"];
const spacingNames = ["1", "2", "3", "4", "6", "8", "12", "16"];
const layerNames = ["base", "sticky", "dropdown", "header", "overlay", "modal", "toast"];
const durationNames = ["durationFast", "durationBase", "durationSlow"];
const easeNames = ["easeStandard", "easeEnter", "easeEmphasized"];
const controlNames = ["height", "heightSm", "heightLg", "touchHeight", "fieldHeight"];
const banner = "/* Généré par scripts/build-tokens.js : ne pas modifier manuellement. */";

function requireKeys(value, keys, location) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new Error(`${location} doit être un objet.`);
  }
  for (const key of keys) {
    if (!Object.hasOwn(value, key)) throw new Error(`${location}.${key} est manquant.`);
  }
  for (const key of Object.keys(value)) {
    if (!keys.includes(key)) throw new Error(`${location}.${key} est inconnu.`);
  }
}

function validateValues(value, keys, location, pattern) {
  requireKeys(value, keys, location);
  for (const key of keys) {
    if (typeof value[key] !== "string" || !pattern.test(value[key])) {
      throw new Error(`${location}.${key} possède une valeur invalide.`);
    }
  }
}

function kebab(name) {
  return name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
}

function readJson(file) {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch (error) {
    throw new Error(`${path.relative(root, file)} est illisible : ${error.message}`);
  }
}

function loadThemes() {
  const themes = new Map();
  for (const file of fs.readdirSync(themesPath).filter((name) => name.endsWith(".json")).sort()) {
    const id = path.basename(file, ".json");
    const theme = readJson(path.join(themesPath, file));
    requireKeys(theme, ["name", "label", "light", "dark"], file);
    if (!/^[a-z][a-z0-9-]*$/.test(id) || theme.name !== id) throw new Error(`${file} doit porter le même nom que son champ name.`);
    if (typeof theme.label !== "string" || !theme.label.trim()) throw new Error(`${file} doit avoir un libellé.`);
    themes.set(id, { light: theme.light, dark: theme.dark });
  }
  return themes;
}

/** Fusionne les dimensions partagées et les couleurs du thème demandé, ou du thème par défaut. */
function loadPalette(name) {
  const palette = readJson(palettePath);
  const themes = loadThemes();
  const selected = name || palette.theme;
  if (!themes.has(selected)) throw new Error(`Le thème « ${selected} » est introuvable dans tokens/themes.`);
  return { ...palette, themes: themes.get(selected) };
}

function validateThemes(themes) {
  requireKeys(themes, ["light", "dark"], "themes");
  for (const theme of ["light", "dark"]) {
    const values = themes[theme];
    requireKeys(values, [...colorNames, "art"], `themes.${theme}`);
    for (const name of colorNames) {
      if (typeof values[name] !== "string" || !/^#[0-9a-f]{6}$/i.test(values[name])) {
        throw new Error(`themes.${theme}.${name} possède une couleur invalide.`);
      }
    }
    requireKeys(values.art, [...artNames, "opacity", "blur"], `themes.${theme}.art`);
    validateValues(
      Object.fromEntries(artNames.map((name) => [name, values.art[name]])),
      artNames,
      `themes.${theme}.art`,
      /^#[0-9a-f]{6}$/i
    );
    if (typeof values.art.opacity !== "string" || !/^(?:0|0?\.\d+|1(?:\.0+)?)$/.test(values.art.opacity)) {
      throw new Error(`themes.${theme}.art.opacity possède une valeur invalide.`);
    }
    if (typeof values.art.blur !== "string" || !artDimension.test(values.art.blur)) {
      throw new Error(`themes.${theme}.art.blur possède une valeur invalide.`);
    }
  }
}

function colorLines(values) {
  return [
    ...colorNames.map((name) => `  --color-${kebab(name)}: ${values[name].toLowerCase()};`),
    ...artNames.map((name) => `  --color-art-${name}: ${values.art[name].toLowerCase()};`),
    `  --art-opacity: ${values.art.opacity};`,
    `  --art-blur: ${values.art.blur};`
  ];
}

function generate(palette) {
  if (!palette || typeof palette !== "object" || Array.isArray(palette)) {
    throw new Error("La palette doit être un objet.");
  }
  const { themes } = palette;
  validateThemes(themes);
  requireKeys(palette.layers, layerNames, "layers");
  let previous = -1;
  for (const name of layerNames) {
    const value = palette.layers[name];
    if (!Number.isSafeInteger(value) || value <= previous) {
      throw new Error(`Invalid stacking order at layers.${name}`);
    }
    previous = value;
  }
  const dimension = /^(?:0|[1-9]\d*)(?:\.\d+)?px$/;
  validateValues(palette.radii, radiusNames, "radii", dimension);
  validateValues(palette.spacing, spacingNames, "spacing", dimension);
  validateValues(palette.controls, controlNames, "controls", dimension);
  validateValues(palette.fonts, fontNames, "fonts", /^[\w\s'",-]+$/);
  const { height, heightSm, heightLg, touchHeight, fieldHeight } = palette.controls;
  if (parseFloat(heightSm) < 24 || parseFloat(heightSm) >= parseFloat(height) ||
      parseFloat(heightLg) <= parseFloat(height) || parseFloat(touchHeight) < 44 ||
      parseFloat(touchHeight) < parseFloat(height) ||
      parseFloat(fieldHeight) < parseFloat(height)) {
    throw new Error("Les dimensions des contrôles sont insuffisantes.");
  }

  requireKeys(palette.motion, [...durationNames, ...easeNames], "motion");
  const pick = (names) => Object.fromEntries(names.map((name) => [name, palette.motion[name]]));
  validateValues(pick(durationNames), durationNames, "motion", /^[1-9]\d*ms$/);
  validateValues(pick(easeNames), easeNames, "motion", /^cubic-bezier\((?:0|1|0?\.\d+), -?\d*\.?\d+, (?:0|1|0?\.\d+), -?\d*\.?\d+\)$/);
  const [fast, base, slow] = durationNames.map((name) => parseInt(palette.motion[name], 10));
  if (fast >= base || base >= slow) throw new Error("Les durées d'animation doivent être croissantes.");

  const lines = [banner];
  for (const theme of ["light", "dark"]) {
    const values = themes[theme];
    lines.push(theme === "light" ? ':root,\n:root[data-theme="light"] {' : ':root[data-theme="dark"] {');
    lines.push(`  color-scheme: ${theme};`);
    lines.push(...colorLines(values));
    if (theme === "light") {
      for (const name of layerNames) lines.push(`  --z-${name}: ${palette.layers[name]};`);
      for (const name of radiusNames) lines.push(`  --radius-${name}: ${palette.radii[name]};`);
      for (const name of fontNames) lines.push(`  --font-${name}: ${palette.fonts[name]};`);
      for (const name of spacingNames) lines.push(`  --space-${name}: ${palette.spacing[name]};`);
      for (const name of controlNames) lines.push(`  --control-${kebab(name)}: ${palette.controls[name]};`);
      for (const name of [...durationNames, ...easeNames]) lines.push(`  --${kebab(name)}: ${palette.motion[name]};`);
    }
    lines.push("}");
  }
  return `${lines.join("\n")}\n`;
}

/** Feuille optionnelle : elle ne s'applique qu'avec data-palette sur l'élément racine. */
function generateTheme(name, themes) {
  validateThemes(themes);
  const root = `:root[data-palette="${name}"]`;
  // Swatches preview a theme without applying it to the page.
  const swatch = `.nz-theme-swatch[data-palette="${name}"]`;
  return `${[
    banner,
    `${root},\n${root}[data-theme="light"],\n${swatch} {`, ...colorLines(themes.light), "}",
    `${root}[data-theme="dark"],\n:root[data-theme="dark"] ${swatch} {`, ...colorLines(themes.dark), "}"
  ].join("\n")}\n`;
}

function buildFiles() {
  const files = new Map([[cssPath, generate(loadPalette())]]);
  for (const [name, themes] of loadThemes()) files.set(path.join(themesCssPath, `${name}.css`), generateTheme(name, themes));
  const imports = [...loadThemes().keys()].map((name) => `@import url("./themes/${name}.css");`);
  files.set(allThemesPath, `${[banner, ...imports].join("\n")}\n`);
  return files;
}

function staleThemeFiles(files) {
  if (!fs.existsSync(themesCssPath)) return [];
  return fs.readdirSync(themesCssPath).map((name) => path.join(themesCssPath, name))
    .filter((file) => file.endsWith(".css") && !files.has(file));
}

function main(args) {
  if (args.length > 1 || (args.length === 1 && args[0] !== "--check")) {
    throw new Error("Usage : node scripts/build-tokens.js [--check]");
  }
  const files = buildFiles();
  const stale = staleThemeFiles(files);
  if (args[0] === "--check") {
    const outdated = [...files].filter(([file, css]) => !fs.existsSync(file) || fs.readFileSync(file, "utf8") !== css).map(([file]) => file);
    if (outdated.length || stale.length) {
      const names = [...outdated, ...stale].map((file) => path.basename(file)).join(", ");
      throw new Error(`${names} : fichier désynchronisé ; exécutez npm run build.`);
    }
    console.log("Les tokens CSS sont à jour.");
    return;
  }
  fs.mkdirSync(themesCssPath, { recursive: true });
  for (const [file, css] of files) fs.writeFileSync(file, css, "utf8");
  for (const file of stale) fs.unlinkSync(file);
  console.log("Tokens CSS générés.");
}

if (require.main === module) {
  try {
    main(process.argv.slice(2));
  } catch (error) {
    console.error(`Erreur de génération des tokens : ${error.message}`);
    process.exitCode = 1;
  }
}

module.exports = { generate, generateTheme, loadPalette, loadThemes };
