# Start here

This repository is prepared for implementation with **Claude Code**. Everything the agent needs is in the repo:
`CLAUDE.md` (rules) · `docs/` (plan, architecture, backlog, screen map) · `docs/design/` (all 164 design boards) · `.claude/` (commands, agents, permissions) · `infra/`, `Makefile`, CI.

## One-time setup (human)

1. Install: Node 22+ (24 LTS recommended), pnpm 10, Python 3.13, uv, Docker.
2. `cp .env.example .env` and fill secrets (SMS, payment sandbox keys can stay on `fake` adapters at first).
3. Export the design for reference: the boards are already in `docs/design/boards/`. Optional: `pnpm dlx playwright install chromium && node tools/render-design-boards.mjs` to produce PNG previews in `docs/design/renders/`.
4. `git init && git add -A && git commit -m "chore: initial scaffold"`.
5. Create a private GitHub repo, push, and enable the CI workflow.

## First prompts for Claude Code

Open Claude Code in the repo root and run, in order:

```
Read CLAUDE.md and docs/00-implementation-plan.md, then summarize the plan and list any questions
you have (decisions needed are listed in the plan, section 11). Do not write code yet.
```

```
/phase-start 0
```

After approval:

```
/task P0-01
```

…and continue task by task. At the end of each phase run `/verify`, tick the exit criteria in the phase file, and ask the `architecture-reviewer` and `security-reviewer` agents to review the phase diff.

## Working agreement

- One task per session/PR; keep context small (`/clear` between tasks; the docs hold the memory).
- Contract first: OpenAPI schema → regenerate client → implement.
- The design boards are the visual spec. Any deviation needs a note in the phase file.
- Decisions that change the architecture go to `docs/adr/` via `/adr`.
