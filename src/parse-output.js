/**
 * Parse test runner stdout/stderr into a Map of testName -> 'pass'|'fail'.
 * Each runner uses its own regex patterns for verbose output.
 */
export function parseOutput(stdout, stderr, runner) {
  const output = (stdout + '\n' + stderr).replace(/\r/g, '');
  const results = new Map();

  if (runner === 'jest') {
    // Verbose jest:  "    ✓ test name (5 ms)"  or  "    ✕ test name (3 ms)"
    for (const line of output.split('\n')) {
      const pass = line.match(/^\s+[✓✔√]\s+(.+?)(?:\s+\(\d+\s*m?s\))?$/);
      const fail = line.match(/^\s+[✕✗×]\s+(.+?)(?:\s+\(\d+\s*m?s\))?$/);
      if (pass) results.set(pass[1].trim(), 'pass');
      if (fail) results.set(fail[1].trim(), 'fail');
    }
  } else if (runner === 'vitest') {
    // Verbose vitest: "✓ src/foo.test.ts > suite > test name 5ms"
    for (const line of output.split('\n')) {
      const pass = line.match(/^\s*✓\s+(.+?)(?:\s+\d+ms)?$/);
      const fail = line.match(/^\s*✗\s+(.+?)(?:\s+\d+ms)?$/);
      if (pass) results.set(pass[1].trim(), 'pass');
      if (fail) results.set(fail[1].trim(), 'fail');
    }
  } else if (runner === 'pytest') {
    // Verbose pytest: "tests/test_foo.py::test_bar PASSED"  /  "... FAILED"
    for (const line of output.split('\n')) {
      const pass = line.match(/^(\S+::\S+)\s+PASSED/);
      const fail = line.match(/^(\S+::\S+)\s+FAILED/);
      if (pass) results.set(pass[1].trim(), 'pass');
      if (fail) results.set(fail[1].trim(), 'fail');
    }
  }

  return results;
}
