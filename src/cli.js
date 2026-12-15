import { parseArgs } from "node:util";
import { addDays, isValidKey, toKey } from "./dates.js";
import { buildGrid, renderGrid } from "./grid.js";
import { addHabit, cleanName, dailyCounts, defaultPath, load, markDone, removeHabit, save, unmark } from "./store.js";
import { completionRate, currentStreak, longestStreak } from "./streaks.js";

const HELP = `habit-grid: track daily habits and see them as a grid

Usage:
  habit add <name>            start tracking a habit
  habit done <name>           tick it off for today
  habit undo <name>           untick it for today
  habit list                  streaks and the last 30 days for each habit
  habit show [name]           the grid for all habits, or just one
  habit remove <name>         stop tracking a habit and delete its history

Options:
  --yesterday                 use yesterday with done and undo
  --date YYYY-MM-DD           use any past day with done and undo
  --weeks N                   how many weeks show draws (default 26)
  --file PATH                 where habits are saved (default ~/.habit-grid.json)
  --today YYYY-MM-DD          pretend today is another day, for demos
`;

const OPTIONS = {
  yesterday: { type: "boolean" },
  date: { type: "string" },
  weeks: { type: "string" },
  file: { type: "string" },
  today: { type: "string" },
  help: { type: "boolean", short: "h" },
};

export function run(argv, { out = (line) => console.log(line), colour = false, now = new Date() } = {}) {
  const { values, positionals } = parseArgs({ args: argv, options: OPTIONS, allowPositionals: true });
  const [command, ...rest] = positionals;
  if (values.help || !command || command === "help") {
    out(HELP.trimEnd());
    return 0;
  }

  const today = values.today ?? toKey(now);
  if (!isValidKey(today)) throw new Error(`--today needs a date like 2026-12-15, not ${today}`);
  const file = values.file ?? defaultPath();
  const data = load(file);
  const name = rest.join(" ");
  const green = (text) => (colour ? `\x1b[32m${text}\x1b[0m` : text);
  const bold = (text) => (colour ? `\x1b[1m${text}\x1b[0m` : text);

  const pickDay = () => {
    const day = values.yesterday ? addDays(today, -1) : values.date ?? today;
    if (!isValidKey(day)) throw new Error(`--date needs a date like 2026-12-15, not ${day}`);
    if (day > today) throw new Error("You can't tick off a day that hasn't happened yet");
    return day;
  };

  switch (command) {
    case "add": {
      const key = addHabit(data, name, today);
      save(file, data);
      out(`Now tracking ${bold(key)}. Tick it off with: habit done ${key}`);
      return 0;
    }
    case "done": {
      const day = pickDay();
      const key = cleanName(name);
      const changed = markDone(data, key, day);
      save(file, data);
      const streak = currentStreak(data.habits[key].done, today);
      out(changed
        ? `${green("✓")} ${key} done for ${day === today ? "today" : day}. Streak: ${streak} day${streak === 1 ? "" : "s"}`
        : `${key} was already done for ${day === today ? "today" : day}`);
      return 0;
    }
    case "undo": {
      const day = pickDay();
      const key = cleanName(name);
      const changed = unmark(data, key, day);
      save(file, data);
      out(changed ? `Unticked ${key} for ${day === today ? "today" : day}` : `${key} wasn't done on ${day}`);
      return 0;
    }
    case "remove": {
      removeHabit(data, name);
      save(file, data);
      out(`Stopped tracking ${cleanName(name)}`);
      return 0;
    }
    case "list": {
      const names = Object.keys(data.habits).sort();
      if (!names.length) {
        out("No habits yet. Start one with: habit add <name>");
        return 0;
      }
      const width = Math.max(5, ...names.map((n) => n.length));
      out(bold(`${"habit".padEnd(width)}  today  streak  best  last 30 days`));
      for (const n of names) {
        const done = data.habits[n].done;
        const rate = Math.round(completionRate(done, addDays(today, -29), today) * 100);
        const tick = done.includes(today) ? green("✓") : "·";
        out(`${n.padEnd(width)}    ${tick}  ${String(currentStreak(done, today)).padStart(6)}  ${String(longestStreak(done)).padStart(4)}  ${String(rate).padStart(11)}%`);
      }
      return 0;
    }
    case "show": {
      const weeks = Number(values.weeks ?? 26);
      if (!Number.isInteger(weeks) || weeks < 1 || weeks > 53) throw new Error("--weeks must be a whole number from 1 to 53");
      const names = name ? [cleanName(name)] : Object.keys(data.habits).sort();
      if (name && !data.habits[names[0]]) throw new Error(`No habit called "${names[0]}"`);
      if (!names.length) {
        out("No habits yet. Start one with: habit add <name>");
        return 0;
      }
      const counts = dailyCounts(data, names);
      const grid = buildGrid(counts, today, weeks, names.length);
      const from = grid[0][0].key;
      const total = [...counts].filter(([day]) => day >= from && day <= today).reduce((sum, [, n]) => sum + n, 0);
      out(`${bold(name ? names[0] : `${names.length} habit${names.length === 1 ? "" : "s"}`)}  ${total} check-ins in the last ${weeks} weeks`);
      out("");
      out(renderGrid(grid, { colour }));
      out("");
      for (const n of names) {
        const done = data.habits[n].done;
        out(`  ${n.padEnd(14)} streak ${bold(String(currentStreak(done, today)).padStart(3))}   best ${String(longestStreak(done)).padStart(3)}`);
      }
      return 0;
    }
    default:
      throw new Error(`Unknown command "${command}". Try: habit help`);
  }
}
