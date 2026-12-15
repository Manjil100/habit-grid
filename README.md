# habit-grid

Track daily habits from the terminal and see them as a grid, the same way GitHub shows your commits. One command to tick a habit off, one to see how your weeks are going.

![habit list and habit show running on the sample habits](docs/demo.png)

I wanted something quicker than a phone app for the small things I try to do every day, and I like how the GitHub contribution graph makes a streak feel real. So this puts that grid on any habit.

## Install

Needs Node.js 20 or newer. No packages to install.

```bash
git clone https://github.com/Manjil100/habit-grid.git
cd habit-grid
npm link        # makes the habit command available everywhere
```

You can also skip `npm link` and run `node bin/habit.js` instead of `habit`.

## Use

```bash
habit add gym                 # start tracking a habit
habit done gym                # tick it off for today
habit done read --yesterday   # forgot to log it last night
habit done read --date 2026-12-01
habit undo gym                # ticked the wrong one
habit list                    # today, current streak, best streak, last 30 days
habit show                    # the grid for every habit together
habit show gym --weeks 12     # one habit, last 12 weeks
habit remove gym              # stop tracking it
```

In `habit show`, a square gets darker green the more of your habits you finished that day. A streak counts back from today, and it stays alive until today is over, so not having ticked something off by lunchtime doesn't reset it.

## Try it with sample data

`examples/demo-habits.json` holds six months of made-up habits:

```bash
node bin/habit.js show --file examples/demo-habits.json --today 2026-12-15
```

`--today` pretends today is another day, so the sample always looks the same. `node examples/make-demo.js` builds the file again.

## Where your habits are saved

In `~/.habit-grid.json`, a plain JSON file you can back up or edit. Set `HABIT_GRID_FILE` or pass `--file` to keep it somewhere else. Each save is written to a temporary file first and then moved into place, so a crash can't leave half a file.

## How it works

| File | Job |
| --- | --- |
| `src/dates.js` | Dates as `YYYY-MM-DD` in your local time, with day maths done in UTC so daylight saving never skips a day |
| `src/streaks.js` | Current streak, longest streak and completion rate |
| `src/grid.js` | Builds the week-by-week grid and draws it with colours |
| `src/store.js` | Loads and saves the JSON file |
| `src/cli.js` | The `habit` command |

## Tests

```bash
npm test
```

GitHub Actions runs the tests on Node 20 and 22 on every push, once in UTC and once in New Zealand time to catch time zone bugs.

## License

MIT
