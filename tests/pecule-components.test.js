const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");

const root = path.resolve(__dirname, "..");
const read = (name) => fs.readFileSync(path.join(root, name), "utf8");
const styles = read("src/styles/components.css");
const demo = read("demo/index.html");
const packageJson = require("../package.json");

test("exported files exist", () => {
  for (const file of Object.values(packageJson.exports)) assert.ok(fs.existsSync(path.join(root, file)), file);
});

test("the scene illustration is decorative, standalone and independent of its background", () => {
  const scene = read("src/illustrations/landscape.svg");
  assert.match(scene, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" viewBox="0 0 400 210"/);
  assert.doesNotMatch(scene, /<script|https?:\/\/(?!www\.w3\.org)/);
  assert.doesNotMatch(scene, /#153d32/i);
  for (const [image] of demo.matchAll(/<img class="nz-scene-art"[^>]*>/g)) assert.match(image, /alt=""/);
});

test("tones and levels only use design tokens", () => {
  for (let tone = 1; tone <= 8; tone += 1) assert.ok(styles.includes(`.nz-tone-${tone} { --nz-tone: var(--color-data${tone}); }`));
  for (const level of ["negative", "warning", "neutral", "positive"]) {
    assert.ok(styles.includes(`[data-level="${level}"] { --nz-tone: var(--color-level-${level}); }`));
  }
});

test("toggles, bars and icon choices expose their name and state", () => {
  for (const [button] of demo.matchAll(/<button[^>]*class="(?:nz-check-toggle|nz-bar)"[^>]*>/g)) {
    assert.match(button, /aria-label="[^"]+"/);
    assert.match(button, /aria-pressed="(?:true|false)"/);
  }
  const picker = demo.match(/<fieldset class="nz-icon-picker">[\s\S]*?<\/fieldset>/)[0];
  for (const [input] of picker.matchAll(/<input[^>]*>/g)) assert.match(input, /type="radio"[^>]*aria-label="[^"]+"/);
});
