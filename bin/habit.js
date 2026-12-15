#!/usr/bin/env node
import { run } from "../src/cli.js";

const colour = Boolean(process.stdout.isTTY) && !process.env.NO_COLOR;
try {
  process.exitCode = run(process.argv.slice(2), { colour });
} catch (err) {
  console.error(`habit: ${err.message}`);
  process.exitCode = 1;
}
