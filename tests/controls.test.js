const assert = require("node:assert/strict");
const test = require("node:test");
const { indexOptions, matches, initializeStepper, initializeDropzone } = require("../src/controls.js");

test("combobox ranks accents, prefixes and unordered words before limiting results", () => {
  const items = indexOptions([
    { id: "1", label: "Port de Sète" },
    { id: "2", label: "Sète Centre" },
    { id: "3", label: "Montpellier" }
  ]);
  assert.equal(matches(items, " SETE ", 1)[0].id, "2");
  assert.deepEqual(matches(items, "sete   port", 50).map((item) => item.id), ["1"]);
  assert.deepEqual(matches(items, "none", 50), []);
  assert.equal(matches(items, "", 2).length, 2);
});

test("duplicate labels are allowed but missing or ambiguous IDs are rejected", () => {
  const item = { id: "a", label: "Main" };
  assert.equal(indexOptions([item, { ...item, id: "b" }]).length, 2);
  assert.throws(() => indexOptions([item, item]), /unique/);
  assert.throws(() => indexOptions([{ label: "Missing ID" }]), /unique/);
});

test("stepper preserves fine input, caps increments and emits one event pair", () => {
  const input = Object.assign(new EventTarget(), {
    min: "0", max: "1", value: "0.15", step: "any", dataset: { step: "0.1" },
    matches: () => false
  });
  Object.defineProperty(input, "valueAsNumber", { get: () => Number(input.value) });
  const minus = new EventTarget();
  const plus = new EventTarget();
  const elements = { 'input[type="number"]': input, "[data-increment]": plus, "[data-decrement]": minus };
  const root = { querySelector: (selector) => elements[selector] };
  const events = [];
  for (const type of ["input", "change"]) input.addEventListener(type, () => events.push(type));
  const stepper = initializeStepper(root);
  initializeStepper(root);
  plus.dispatchEvent(new Event("click"));
  assert.equal(Number(input.value), 0.25);
  assert.deepEqual(events, ["input", "change"]);
  input.value = "0.95";
  plus.dispatchEvent(new Event("click"));
  assert.equal(Number(input.value), 1);
  assert.ok(plus.disabled);
  input.readOnly = true;
  stepper.refresh();
  assert.ok(minus.disabled);
  stepper.destroy();
  input.readOnly = false;
  minus.dispatchEvent(new Event("click"));
  assert.equal(Number(input.value), 1);
});

test("a drop destination requires an equivalent button action", () => {
  assert.throws(() => initializeDropzone({ type: "button" }, { onDrop() {} }), /onActivate/);
});
