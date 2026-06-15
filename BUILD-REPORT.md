# FlakeGuard — Build Report

## 作ったもの

Flaky テスト検出 CLI + optional MCP server。
テストスイートを N 回実行し、各テストの失敗率（score%）を chalk テーブルで表示する。

| ファイル | 役割 |
|---|---|
| `src/index.js` | CLI エントリ（commander）|
| `src/detect-runner.js` | jest / vitest / pytest 自動検出 |
| `src/parse-output.js` | stdout/stderr → Map<name, pass\|fail> |
| `src/run-tests.js` | execa で N 回実行・集計 |
| `src/render.js` | chalk テーブル描画 + JSON 変換 |
| `src/mcp-server.js` | MCP stdio サーバー（get_flaky_tests ツール）|

## 動かし方

```bash
# 依存インストール（初回のみ）
npm install

# デモ（テストスイート不要）
node src/index.js --demo

# 実プロジェクトに向けて 20 回実行
node src/index.js --cwd /path/to/project --runs 20

# MCP サーバーとして起動（stdin にJSON-RPC を流す）
node src/index.js --mcp --demo

# npx 経由（npm publish 後）
npx flakeguard --demo
```

## 既知の制限

1. **パース精度**: jest/vitest の `--verbose` 出力の unicode チェックマーク（✓ ✕）を前提にしているため、カスタムレポーターや CI ログ圧縮が有効な環境では誤検出・未検出が起きる可能性がある。
2. **並列実行なし**: N 回を直列で実行するため、大きなスイートでは時間がかかる。`--runs` を小さく（5〜10）に保つことを推奨。
3. **MCP の再実行非対応**: `--mcp` モードで実行した結果は起動時に一度だけ収集してキャッシュする。ツール呼び出しのたびに再実行はしない。
4. **pytest のスコープ**: `::` 区切りのテスト ID（`file::test_name`）のみ認識。クラスベーステスト（`file::Class::method`）も対応しているが、`pytest-xdist` の並列ログは未対応。
