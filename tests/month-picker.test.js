const assert = require("node:assert/strict");
const test = require("node:test");
const { parseMonth, toMonth, addMonths } = require("../src/month-picker.js");

test("ISO months reject invalid values", () => {
  for (const value of ["2026-00", "2026-13", "2026-1", "0000-12", "2026-01-01", "", null]) {
    assert.throws(() => parseMonth(value), RangeError);
  }
  assert.equal(toMonth(parseMonth("2026-12")), "2026-12");
  assert.equal(toMonth(parseMonth("0001-01")), "0001-01");
});

test("month navigation crosses year boundaries", () => {
  assert.equal(addMonths("2026-12", 1), "2027-01");
  assert.equal(addMonths("2026-01", -1), "2025-12");
  assert.equal(addMonths("2026-05", 24), "2028-05");
});
