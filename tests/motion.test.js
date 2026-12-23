const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const root = path.resolve(__dirname, "..");
const read = (name) => fs.readFileSync(path.join(root, name), "utf8");
const styles = read("src/styles/motion.css");
const page = read("demo/animations.html");

function setup(reduced) {
  const window = { matchMedia: () => ({ matches: reduced }) };
  const document = { documentElement: { lang: "en" } };
  vm.runInNewContext(read("src/motion.js"), { window, document, Intl, Number });
  return { motion: window.nicolabzMotion, document };
}

test("reduced motion shows final content without animating", async () => {
  const { motion, document } = setup(true);
  const number = { dataset: { value: "1340" }, textContent: "" };
  motion.countUp(number);
  assert.equal(number.textContent, "1,340");
  let updated = false;
  document.startViewTransition = () => assert.fail("no view transition expected");
  await motion.transition(() => { updated = true; });
  assert.equal(updated, true);
  assert.equal(typeof motion.reveal({}), "function");
});

test("invalid motion options are rejected", () => {
  const { motion } = setup(false);
  assert.throws(() => motion.countUp({ dataset: {}, textContent: "" }), /finite numbers/);
  assert.throws(() => motion.revealTitle({}, { by: "letter" }), /word or line/);
});

test("entrances and loops only run without a reduced motion preference", () => {
  const before = styles.slice(0, styles.indexOf("@media (prefers-reduced-motion: no-preference)"));
  assert.doesNotMatch(before, /\banimation:/);
  assert.doesNotMatch(before, /\.nz-reveal-ready/);
  assert.match(styles, /@media \(prefers-reduced-motion: reduce\)/);
});

test("the animation page is linked and its navigation matches its content", () => {
  assert.match(read("demo/index.html"), /href="animations\.html"/);
  const articles = Array.from(page.matchAll(/<article id="([^"]+)"/g), (match) => match[1]);
  const navigation = page.match(/<nav aria-label="Animations">([\s\S]*?)<\/nav>/)[1];
  assert.deepEqual(Array.from(navigation.matchAll(/href="#([^"]+)"/g), (match) => match[1]), articles);
  assert.equal(articles.length, 12);
});
