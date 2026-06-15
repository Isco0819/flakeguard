#!/usr/bin/env node
import { program } from 'commander';
import chalk from 'chalk';
import { detectRunner } from './detect-runner.js';
import { runTests } from './run-tests.js';
import { renderTable } from './render.js';
import { startMcpServer } from './mcp-server.js';

// Hardcoded demo dataset — three tests with realistic flakiness patterns
const DEMO_RESULTS = new Map([
  ['auth > login should succeed with valid credentials', { runs: 10, fails: 7 }],
  ['api > fetchUser returns user object on 200', { runs: 10, fails: 3 }],
  ['ui > Button renders without crashing', { runs: 10, fails: 1 }],
  ['db > insert record succeeds', { runs: 10, fails: 0 }],
]);

program
  .name('flakeguard')
  .description('Detect flaky tests by running your suite multiple times')
  .version('0.1.0')
  .option('-n, --runs <number>', 'number of times to run the suite', '10')
  .option('--cwd <path>', 'working directory containing the test project', process.cwd())
  .option('--demo', 'use hardcoded demo results (no real tests needed)')
  .option('--mcp', 'start as an MCP server (stdio transport)')
  .parse();

const opts = program.opts();

async function main() {
  // MCP server mode
  if (opts.mcp) {
    let cachedResults = opts.demo ? DEMO_RESULTS : null;

    const getResults = async () => {
      if (cachedResults) return cachedResults;

      const runner = detectRunner(opts.cwd);
      if (!runner) throw new Error('No test runner detected in ' + opts.cwd);

      cachedResults = await runTests({
        ...runner,
        cwd: opts.cwd,
        runs: parseInt(opts.runs, 10),
        onProgress: () => {},
      });
      return cachedResults;
    };

    await startMcpServer(getResults);
    return;
  }

  // Demo mode — skip real test execution
  if (opts.demo) {
    renderTable(DEMO_RESULTS);
    return;
  }

  // Normal mode — detect runner and execute
  const runner = detectRunner(opts.cwd);
  if (!runner) {
    console.error(
      chalk.red('Error:') +
      ' Could not detect a test runner.\n' +
      chalk.dim('  Hint: ensure package.json has jest/vitest in scripts or deps, or pyproject.toml has pytest.')
    );
    process.exit(1);
  }

  const runs = parseInt(opts.runs, 10);
  console.log(chalk.dim(`Runner: ${runner.runner}  |  Runs: ${runs}  |  Dir: ${opts.cwd}`));

  const results = await runTests({
    ...runner,
    cwd: opts.cwd,
    runs,
    onProgress: (i, total) => {
      process.stderr.write(`\r${chalk.dim(`  Running suite ${i}/${total}...`)}`);
    },
  });

  process.stderr.write('\r' + ' '.repeat(40) + '\r');
  renderTable(results);
}

main().catch(err => {
  console.error(chalk.red('Fatal:'), err.message);
  process.exit(1);
});
