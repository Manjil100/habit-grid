import { test } from "node:test";
import assert from "node:assert/strict";
import { buildGrid, level, renderGrid } from "../src/grid.js";

test("the last column holds today and later days are blank", () => {
  const grid = buildGrid(new Map(), "2026-12-16", 4, 1); // a Wednesday
  assert.equal(grid.length, 4);
  const last = grid[3];
  assert.equal(last[0].key, "2026-12-14");
  assert.equal(last[2].key, "2026-12-16");
  assert.equal(last[3], null);
  assert.equal(grid[0][0].key, "2026-11-23");
});

test("shades go from none to all habits done", () => {
  assert.equal(level(0, 3), 0);
  assert.equal(level(1, 3), 2);
  assert.equal(level(3, 3), 4);
  assert.equal(level(1, 1), 4);
});

test("renders days, months and a legend", () => {
  const counts = new Map([["2026-12-14", 1]]);
  const text = renderGrid(buildGrid(counts, "2026-12-16", 4, 1), { colour: false });
  const lines = text.split("\n");
  assert.equal(lines.length, 9);
  assert.match(lines[0], /Nov.*Dec/);
  assert.match(lines[1], /^Mon \. \. \. @$/);
  assert.match(lines[8], /Less .* More$/);
});
