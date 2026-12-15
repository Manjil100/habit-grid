import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { run } from "../src/cli.js";

function setup() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "habit-cli-"));
  const file = path.join(dir, "habits.json");
  const lines = [];
  const habit = (...args) => run([...args, "--file", file, "--today", "2026-12-15"], { out: (l) => lines.push(l) });
  return { habit, lines, file, cleanup: () => fs.rmSync(dir, { recursive: true }) };
}

test("add, tick off and list a habit", () => {
  const { habit, lines, cleanup } = setup();
  habit("add", "Morning", "Run");
  habit("done", "morning-run", "--yesterday");
  habit("done", "morning-run");
  lines.length = 0;
  habit("list");
  assert.match(lines[1], /^morning-run\s+✓\s+2\s+2\s+7%$/);
  cleanup();
});

test("show draws the grid and the streaks", () => {
  const { habit, lines, cleanup } = setup();
  habit("add", "gym");
  habit("add", "read");
  habit("done", "gym", "--date", "2026-12-14");
  habit("done", "read", "--date", "2026-12-14");
  habit("done", "read", "--date", "2026-01-05"); // outside the 4 weeks shown
  lines.length = 0;
  habit("show", "--weeks", "4");
  assert.match(lines[0], /2 habits {2}2 check-ins in the last 4 weeks/);
  assert.match(lines.join("\n"), /Mon \. \. \. @/);
  cleanup();
});

test("bad input gives a clear error", () => {
  const { habit, cleanup } = setup();
  assert.throws(() => habit("done", "gym"), /No habit called "gym"/);
  habit("add", "gym");
  assert.throws(() => habit("done", "gym", "--date", "2026-12-25"), /hasn't happened/);
  assert.throws(() => habit("show", "--weeks", "0"), /1 to 53/);
  assert.throws(() => habit("fly"), /Unknown command/);
  cleanup();
});
