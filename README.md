# FlakeGuard

Detect flaky tests by running your test suite N times and ranking tests by failure rate.

## Install & Run

```bash
# One-off via npx (no install needed)
npx flakeguard

# Or install globally
npm install -g flakeguard
flakeguard
```

## Usage

```
flakeguard [options]

Options:
  -n, --runs <number>   How many times to run the suite (default: 10)
  --cwd <path>          Project directory to run tests in (default: cwd)
  --demo                Use hardcoded demo results — no real tests needed
  --mcp                 Start as an MCP server (stdio transport)
  -V, --version         Print version
  -h, --help            Show help
```

## Examples

```bash
# Run your suite 20 times, show flaky tests
flakeguard --runs 20

# Target a different project directory
flakeguard --cwd /path/to/my-project --runs 10

# Demo mode — works even without a test suite
flakeguard --demo
```

Expected output:

```
FlakeGuard Results
──────────────────────────────────────────────────────────────
Test Name                                    Runs   Fails  Score%
──────────────────────────────────────────────────────────────
auth > login should succeed with valid cre…    10       7     70%
api > fetchUser returns user object on 200     10       3     30%
ui > Button renders without crashing           10       1     10%
──────────────────────────────────────────────────────────────
3 flaky test(s) found across 10 run(s)
```

Score colour legend: **red** ≥ 50% · **yellow** ≥ 20% · **cyan** < 20%

## Auto-detected runners

| Runner  | Detection                                         |
|---------|---------------------------------------------------|
| vitest  | `vitest` in package.json scripts or dependencies  |
| jest    | `jest` in package.json scripts or dependencies    |
| pytest  | `pytest` found in pyproject.toml                  |

## MCP Server mode

Start FlakeGuard as an MCP server (stdio transport) and expose results to any MCP-compatible host (Claude Desktop, Cursor, etc.):

```bash
flakeguard --mcp --runs 5
```

The server exposes one tool: **`get_flaky_tests`**

Returns a JSON array of:
```json
[
  { "name": "auth > login ...", "runs": 10, "fails": 7, "score": 70 },
  ...
]
```

### Claude Desktop config example

```json
{
  "mcpServers": {
    "flakeguard": {
      "command": "npx",
      "args": ["flakeguard", "--mcp", "--runs", "10"],
      "cwd": "/path/to/your/project"
    }
  }
}
```

Combine with `--demo` for a quick sanity-check without a real test suite:

```bash
flakeguard --mcp --demo
```
