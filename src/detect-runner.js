import { readFileSync } from 'fs';
import { join } from 'path';

export function detectRunner(cwd = process.cwd()) {
  // Check package.json for jest/vitest
  try {
    const pkg = JSON.parse(readFileSync(join(cwd, 'package.json'), 'utf8'));
    const scripts = Object.values(pkg.scripts || {}).join(' ');
    const deps = { ...pkg.dependencies, ...pkg.devDependencies };

    if (scripts.includes('vitest') || deps.vitest) {
      return { runner: 'vitest', cmd: 'npx', args: ['vitest', 'run', '--reporter=verbose'] };
    }
    if (scripts.includes('jest') || deps.jest) {
      return { runner: 'jest', cmd: 'npx', args: ['jest', '--verbose'] };
    }
  } catch {}

  // Check pyproject.toml for pytest
  try {
    const toml = readFileSync(join(cwd, 'pyproject.toml'), 'utf8');
    if (toml.includes('pytest')) {
      return { runner: 'pytest', cmd: 'python', args: ['-m', 'pytest', '-v'] };
    }
  } catch {}

  return null;
}
