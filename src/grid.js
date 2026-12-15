import { addDays, monthName, weekday } from "./dates.js";

// Builds a 7 x weeks grid like GitHub's contribution graph. Each column is a
// week from Monday to Sunday and the last column holds today.
// counts maps a date key to how many habits were done that day.
export function buildGrid(counts, today, weeks, totalHabits) {
  const firstMonday = addDays(today, -weekday(today) - (weeks - 1) * 7);
  const columns = [];
  for (let w = 0; w < weeks; w += 1) {
    const column = [];
    for (let d = 0; d < 7; d += 1) {
      const key = addDays(firstMonday, w * 7 + d);
      column.push(key > today ? null : { key, level: level(counts.get(key) ?? 0, totalHabits) });
    }
    columns.push(column);
  }
  return columns;
}

// 0 = nothing done, 4 = everything done.
export function level(count, total) {
  if (count <= 0 || total <= 0) return 0;
  return Math.min(4, Math.ceil((count / total) * 4));
}

const SHADES = [237, 22, 28, 34, 41]; // xterm-256 greys and greens
const paint = (colour, text, on) => (on ? `\x1b[38;5;${colour}m${text}\x1b[0m` : text);

export function renderGrid(columns, { colour = true } = {}) {
  const lines = [];
  // Month names go above the first week of each month, if there's room.
  let header = "    ";
  let lastMonth = "";
  columns.forEach((column, i) => {
    const month = monthName(column[0].key);
    const at = 4 + i * 2;
    if (month !== lastMonth && header.length <= at) {
      header = header.padEnd(at) + month;
      lastMonth = month;
    }
  });
  lines.push(header.trimEnd());

  const labels = ["Mon", "   ", "Wed", "   ", "Fri", "   ", "   "];
  for (let d = 0; d < 7; d += 1) {
    let row = `${labels[d]} `;
    for (const column of columns) {
      const cell = column[d];
      row += cell ? `${paint(SHADES[cell.level], colour ? "■" : ".#+*@"[cell.level], colour)} ` : "  ";
    }
    lines.push(row.trimEnd());
  }
  const legend = SHADES.map((s, i) => paint(s, colour ? "■" : ".#+*@"[i], colour)).join(" ");
  lines.push(`${" ".repeat(Math.max(4, columns.length * 2 - 11))}Less ${legend} More`);
  return lines.join("\n");
}
