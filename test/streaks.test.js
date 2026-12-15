import { test } from "node:test";
import assert from "node:assert/strict";
import { completionRate, currentStreak, longestStreak } from "../src/streaks.js";

const done = ["2026-12-10", "2026-12-11", "2026-12-12", "2026-12-14", "2026-12-15"];

test("current streak counts back from today", () => {
  assert.equal(currentStreak(done, "2026-12-15"), 2);
});

test("a streak stays alive until today is over", () => {
  assert.equal(currentStreak(done, "2026-12-16"), 2);
  assert.equal(currentStreak(done, "2026-12-17"), 0);
});

test("longest streak ignores order and duplicates", () => {
  assert.equal(longestStreak([...done].reverse().concat("2026-12-11")), 3);
  assert.equal(longestStreak([]), 0);
});

test("completion rate includes both ends", () => {
  assert.equal(completionRate(done, "2026-12-10", "2026-12-19"), 0.5);
  assert.equal(completionRate(done, "2026-12-20", "2026-12-19"), 0);
});
