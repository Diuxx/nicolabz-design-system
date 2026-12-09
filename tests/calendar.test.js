const assert = require("node:assert/strict");
const test = require("node:test");
const { parseDate, toISO, addDays, weekStart, addMonths, periodDays, moveToMonth } = require("../src/calendar.js");

test("ISO civil dates reject invalid days and rollovers", () => {
  for (const value of ["2026-02-29", "2024-02-30", "2026-13-01", "2026-00-01", "2026-1-01", "0000-01-01", "2026-01-01T00:00:00Z", null]) {
    assert.throws(() => parseDate(value), RangeError);
  }
  assert.equal(toISO(parseDate("2024-02-29")), "2024-02-29");
});

test("period navigation handles leap years and December to January", () => {
  assert.equal(toISO(addMonths(parseDate("2024-01-31"), 1)), "2024-02-29");
  assert.equal(toISO(addMonths(parseDate("2024-02-29"), 12)), "2025-02-28");
  assert.equal(toISO(addMonths(parseDate("2026-12-31"), 1)), "2027-01-31");
  assert.equal(toISO(addMonths(parseDate("2026-01-31"), -1)), "2025-12-31");
  assert.equal(toISO(moveToMonth(parseDate("2026-05-31"), 2024, 2)), "2024-02-29");
});

test("weeks are Monday-first across the year and DST boundaries", () => {
  const dates = periodDays(parseDate("2026-01-01"), "week").map(toISO);
  assert.deepEqual(dates, ["2025-12-29", "2025-12-30", "2025-12-31", "2026-01-01", "2026-01-02", "2026-01-03", "2026-01-04"]);
  assert.equal(toISO(weekStart(parseDate("2026-03-29"))), "2026-03-23");
  assert.equal(toISO(addDays(parseDate("2026-03-29"), 1)), "2026-03-30");
});

test("month grids contain 42 continuous days with adjacent months", () => {
  const days = periodDays(parseDate("2026-02-01"), "month");
  assert.equal(days.length, 42);
  assert.equal(toISO(days[0]), "2026-01-26");
  assert.equal(toISO(days.at(-1)), "2026-03-08");
  assert.equal(days.filter(d => d.getUTCMonth() === 1).length, 28);
  assert.equal(periodDays(parseDate("2024-02-01"), "month").filter(d => d.getUTCMonth() === 1).length, 29);
  assert.throws(() => periodDays(parseDate("2026-02-01"), "day"), RangeError);
});
