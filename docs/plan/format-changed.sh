#!/usr/bin/env bash
# Formats files touched by Claude Code (best effort, never blocks).
set -u
cd "${CLAUDE_PROJECT_DIR:-.}" || exit 0
if command -v uv >/dev/null 2>&1 && ls apps/api/pyproject.toml >/dev/null 2>&1; then
  (cd apps/api && uv run ruff format -q . && uv run ruff check -q --fix .) >/dev/null 2>&1 || true
fi
if command -v pnpm >/dev/null 2>&1 && [ -f package.json ]; then
  pnpm -s prettier --write --log-level=silent "apps/web/src/**/*.{ts,tsx,css,json}" "apps/admin/src/**/*.{ts,tsx,css,json}" "packages/*/src/**/*.{ts,tsx,css}" >/dev/null 2>&1 || true
fi
exit 0
