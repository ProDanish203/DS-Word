---
name: ds-word-task-tracker
description: Reads and updates DS-Word module task status in docs/task-tracker.md. Use when starting or finishing feature work, planning modules, reporting progress, or when the user asks about done/todo tasks.
---

# DS-Word task tracker

## Source of truth

**File:** `docs/task-tracker.md`

Phases (coarse): `docs/features-roadmap.md` — sync phase checkboxes when a whole phase completes.

## Workflow

1. Open `docs/task-tracker.md` → read **Active focus** and target module table.
2. Set tasks to `in_progress` when beginning work.
3. On completion, set `done` + brief Note; update **Module summary** counts if obvious.
4. Update **Active focus** when moving to the next module or phase.
5. Append **Changelog** row for non-trivial updates.
6. Same PR/commit as the code change (do not leave tracker stale).

## Adding tasks

- Use module prefix IDs (`A-*` auth, `D-*` documents, etc.) or next free ID in that module.
- Never track duplicate checklists in chat only — file must reflect repo truth.

## Reporting to user

When asked for status, summarize from **Module summary** + **Active focus**; cite task IDs for next steps.