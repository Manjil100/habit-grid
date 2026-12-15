import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { addHabit, cleanName, dailyCounts, load, markDone, removeHabit, save, unmark } from "../src/store.js";

test("a missing file starts empty", () => {
  assert.deepEqual(load(path.join(os.tmpdir(), "no-such-habit-file.json")), { habits: {} });
});

test("saves and loads round trip", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "habit-grid-"));
  const file = path.join(dir, "habits.json");
  const data = { habits: {} };
  addHabit(data, "Read 20 pages", "2026-12-15");
  markDone(data, "read-20-pages", "2026-12-15");
  save(file, data);
  assert.deepEqual(load(file), data);
  assert.equal(fs.existsSync(`${file}.tmp`), false);
  fs.rmSync(dir, { recursive: true });
});

test("names are tidied and checked", () => {
  assert.equal(cleanName("  Morning Run "), "morning-run");
  assert.throws(() => cleanName(""));
  assert.throws(() => cleanName("../etc"));
});

test("ticking a day twice changes nothing", () => {
  const data = { habits: {} };
  addHabit(data, "gym", "2026-12-01");
  assert.equal(markDone(data, "gym", "2026-12-02"), true);
  assert.equal(markDone(data, "gym", "2026-12-02"), false);
  assert.equal(unmark(data, "gym", "2026-12-02"), true);
  assert.equal(unmark(data, "gym", "2026-12-02"), false);
  assert.throws(() => addHabit(data, "Gym", "2026-12-01"), /already/);
  assert.throws(() => markDone(data, "swim", "2026-12-02"), /No habit/);
});

test("counts habits per day", () => {
  const data = { habits: { a: { done: ["2026-12-01", "2026-12-02"] }, b: { done: ["2026-12-02"] } } };
  assert.equal(dailyCounts(data).get("2026-12-02"), 2);
  assert.equal(dailyCounts(data, ["b"]).get("2026-12-01"), undefined);
  removeHabit(data, "a");
  assert.deepEqual(Object.keys(data.habits), ["b"]);
});
