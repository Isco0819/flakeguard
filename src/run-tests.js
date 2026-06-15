import { execa } from 'execa';
import { parseOutput } from './parse-output.js';

/**
 * Run the test suite `runs` times, accumulate pass/fail counts per test.
 * Returns Map<testName, { runs: number, fails: number }>
 */
export async function runTests({ runner, cmd, args, cwd, runs, onProgress }) {
  const accumulator = new Map();

  for (let i = 0; i < runs; i++) {
    onProgress?.(i + 1, runs);

    let stdout = '';
    let stderr = '';

    try {
      const result = await execa(cmd, args, {
        cwd,
        reject: false,
        all: false,
      });
      stdout = result.stdout ?? '';
      stderr = result.stderr ?? '';
    } catch (err) {
      stdout = err.stdout ?? '';
      stderr = err.stderr ?? '';
    }

    const parsed = parseOutput(stdout, stderr, runner);

    for (const [name, status] of parsed) {
      if (!accumulator.has(name)) {
        accumulator.set(name, { runs: 0, fails: 0 });
      }
      const entry = accumulator.get(name);
      entry.runs++;
      if (status === 'fail') entry.fails++;
    }
  }

  return accumulator;
}
