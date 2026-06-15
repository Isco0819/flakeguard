import chalk from 'chalk';

/**
 * Render a chalk table of flaky tests sorted by score descending.
 * Only shows tests with score > 0.
 */
export function renderTable(resultsMap) {
  const rows = Array.from(resultsMap.entries())
    .map(([name, { runs, fails }]) => ({
      name,
      runs,
      fails,
      score: runs > 0 ? Math.round((fails / runs) * 100) : 0,
    }))
    .filter(r => r.score > 0)
    .sort((a, b) => b.score - a.score);

  if (rows.length === 0) {
    console.log('\n' + chalk.green('✓ No flaky tests detected.'));
    return rows;
  }

  const nameWidth = Math.max(9, ...rows.map(r => r.name.length));
  const sep = chalk.dim('─'.repeat(nameWidth + 28));

  const scoreLabel = (score) => {
    const s = (score + '%').padStart(7);
    if (score >= 50) return chalk.red(s);
    if (score >= 20) return chalk.yellow(s);
    return chalk.cyan(s);
  };

  console.log('\n' + chalk.bold('FlakeGuard Results'));
  console.log(sep);
  console.log(
    chalk.bold('Test Name'.padEnd(nameWidth)) +
    '  ' + chalk.bold('Runs'.padStart(6)) +
    '  ' + chalk.bold('Fails'.padStart(6)) +
    '  ' + chalk.bold(' Score%')
  );
  console.log(sep);

  for (const row of rows) {
    console.log(
      row.name.padEnd(nameWidth) +
      '  ' + String(row.runs).padStart(6) +
      '  ' + String(row.fails).padStart(6) +
      '  ' + scoreLabel(row.score)
    );
  }

  console.log(sep);
  console.log(chalk.dim(`${rows.length} flaky test(s) found across ${rows[0]?.runs ?? 0} run(s)\n`));

  return rows;
}

export function toJsonArray(resultsMap) {
  return Array.from(resultsMap.entries())
    .map(([name, { runs, fails }]) => ({
      name,
      runs,
      fails,
      score: runs > 0 ? Math.round((fails / runs) * 100) : 0,
    }))
    .filter(r => r.score > 0)
    .sort((a, b) => b.score - a.score);
}
