// Dates are handled as plain "YYYY-MM-DD" keys in the user's local time.
// Arithmetic is done in UTC so daylight saving changes never skip or repeat a day.

const KEY = /^(\d{4})-(\d{2})-(\d{2})$/;

export function toKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function isValidKey(key) {
  const match = KEY.exec(key);
  if (!match) return false;
  const [, y, m, d] = match.map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  return date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 && date.getUTCDate() === d;
}

function toUTC(key) {
  if (!isValidKey(key)) throw new Error(`Not a valid date: ${key} (use YYYY-MM-DD)`);
  const [y, m, d] = key.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

export function addDays(key, days) {
  const date = toUTC(key);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export function daysBetween(fromKey, toKeyValue) {
  return Math.round((toUTC(toKeyValue) - toUTC(fromKey)) / 86_400_000);
}

// 0 = Monday ... 6 = Sunday
export function weekday(key) {
  return (toUTC(key).getUTCDay() + 6) % 7;
}

export function monthName(key) {
  return ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][Number(key.slice(5, 7)) - 1];
}
