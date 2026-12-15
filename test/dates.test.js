import { test } from "node:test";
import assert from "node:assert/strict";
import { addDays, daysBetween, isValidKey, monthName, toKey, weekday } from "../src/dates.js";

test("adds days across months, years and leap days", () => {
  assert.equal(addDays("2026-12-31", 1), "2027-01-01");
  assert.equal(addDays("2028-02-28", 1), "2028-02-29");
  assert.equal(addDays("2026-03-01", -1), "2026-02-28");
});

test("counts days between dates", () => {
  assert.equal(daysBetween("2026-12-01", "2026-12-15"), 14);
  assert.equal(daysBetween("2026-12-15", "2026-12-01"), -14);
});

test("rejects impossible dates", () => {
  assert.equal(isValidKey("2026-02-30"), false);
  assert.equal(isValidKey("15/12/2026"), false);
  assert.equal(isValidKey("2026-12-15"), true);
  assert.throws(() => addDays("2026-13-01", 1));
});

test("weekday starts on Monday", () => {
  assert.equal(weekday("2026-12-14"), 0); // Monday
  assert.equal(weekday("2026-12-20"), 6); // Sunday
});

test("formats local dates and month names", () => {
  assert.equal(toKey(new Date(2026, 0, 5)), "2026-01-05");
  assert.equal(monthName("2026-12-15"), "Dec");
});
