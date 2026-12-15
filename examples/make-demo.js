// Makes examples/demo-habits.json: six months of made-up habits for trying the tool.
// Run: node examples/make-demo.js
import { writeFileSync } from "node:fs";
import { addDays, weekday } from "../src/dates.js";

let seed = 7;
const random = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

const today = "2026-12-15";
const start = addDays(today, -180);
const habits = {
  code: { created: start, done: [] },
  gym: { created: start, done: [] },
  read: { created: start, done: [] },
  "walk-10k": { created: start, done: [] },
};

for (let i = 0; i <= 180; i += 1) {
  const day = addDays(start, i);
  const weekend = weekday(day) >= 5;
  const recent = i > 150; // the last month went better
  if (random() < (recent ? 0.97 : 0.7)) habits.code.done.push(day);
  if (!weekend && random() < 0.75) habits.gym.done.push(day);
  if (random() < (weekend ? 0.8 : 0.45)) habits.read.done.push(day);
  if (random() < 0.5) habits["walk-10k"].done.push(day);
}
// Ten days in a row up to today, to show off a streak.
for (let i = 0; i < 10; i += 1) {
  const day = addDays(today, -i);
  if (!habits.code.done.includes(day)) habits.code.done.push(day);
}
for (const h of Object.values(habits)) h.done.sort();

writeFileSync(new URL("./demo-habits.json", import.meta.url), `${JSON.stringify({ habits }, null, 2)}\n`);
console.log("Wrote examples/demo-habits.json");
