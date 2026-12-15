import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { isValidKey } from "./dates.js";

export function defaultPath() {
  return process.env.HABIT_GRID_FILE || path.join(os.homedir(), ".habit-grid.json");
}

export function load(file) {
  let raw;
  try {
    raw = fs.readFileSync(file, "utf8");
  } catch (err) {
    if (err.code === "ENOENT") return { habits: {} };
    throw err;
  }
  const data = JSON.parse(raw);
  if (!data || typeof data.habits !== "object") throw new Error(`${file} isn't a habit-grid file`);
  for (const habit of Object.values(data.habits)) {
    habit.done = (habit.done ?? []).filter(isValidKey);
  }
  return data;
}

// Write to a temporary file first, so a crash never leaves half a file behind.
export function save(file, data) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const tmp = `${file}.tmp`;
  fs.writeFileSync(tmp, `${JSON.stringify(data, null, 2)}\n`);
  fs.renameSync(tmp, file);
}

export function cleanName(name) {
  const clean = String(name ?? "").trim().toLowerCase().replace(/\s+/g, "-");
  if (!/^[a-z0-9][a-z0-9-]{0,29}$/.test(clean)) {
    throw new Error("Habit names use letters, numbers and dashes, up to 30 characters");
  }
  return clean;
}

function find(data, name) {
  const habit = data.habits[cleanName(name)];
  if (!habit) throw new Error(`No habit called "${cleanName(name)}". Add it with: habit add ${cleanName(name)}`);
  return habit;
}

export function addHabit(data, name, today) {
  const key = cleanName(name);
  if (data.habits[key]) throw new Error(`You already track "${key}"`);
  data.habits[key] = { created: today, done: [] };
  return key;
}

export function removeHabit(data, name) {
  find(data, name);
  delete data.habits[cleanName(name)];
}

// Returns false if that day was already ticked off.
export function markDone(data, name, day) {
  const habit = find(data, name);
  if (habit.done.includes(day)) return false;
  habit.done.push(day);
  habit.done.sort();
  return true;
}

export function unmark(data, name, day) {
  const habit = find(data, name);
  const before = habit.done.length;
  habit.done = habit.done.filter((d) => d !== day);
  return habit.done.length < before;
}

// How many habits were done on each day.
export function dailyCounts(data, names = Object.keys(data.habits)) {
  const counts = new Map();
  for (const name of names) {
    for (const day of data.habits[name].done) counts.set(day, (counts.get(day) ?? 0) + 1);
  }
  return counts;
}
