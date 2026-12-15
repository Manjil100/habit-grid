import { addDays, daysBetween } from "./dates.js";

// A streak is still alive if the habit was done today, or done yesterday and
// today isn't over yet.
export function currentStreak(doneKeys, today) {
  const done = new Set(doneKeys);
  let day = done.has(today) ? today : addDays(today, -1);
  let count = 0;
  while (done.has(day)) {
    count += 1;
    day = addDays(day, -1);
  }
  return count;
}

export function longestStreak(doneKeys) {
  const days = [...new Set(doneKeys)].sort();
  let best = 0;
  let run = 0;
  for (let i = 0; i < days.length; i += 1) {
    run = i > 0 && daysBetween(days[i - 1], days[i]) === 1 ? run + 1 : 1;
    best = Math.max(best, run);
  }
  return best;
}

// Share of days done between two dates, both included.
export function completionRate(doneKeys, from, to) {
  const total = daysBetween(from, to) + 1;
  if (total <= 0) return 0;
  const hits = new Set(doneKeys.filter((k) => k >= from && k <= to)).size;
  return hits / total;
}
