---
name: code-review
description: >-
  Review a change set for correctness, security, and fit with the ApexFun specs
  and conventions. Use when the user asks for a code review, a PR review, "review
  my changes", "look over this diff", or before merging any branch.
---

# Code review

Review the change set like a careful senior engineer. Find real problems, cite
them precisely, and do not invent issues to fill space.

## Scope

1. Determine the change set. Default to the working tree against the merge base:
   `git --no-pager diff --stat` then `git --no-pager diff` (or
   `git --no-pager diff main...HEAD` for a branch). If the user named a range,
   commit, or file, use that.
2. Read the changed files in full, not only the diff hunks, so you see callers
   and surrounding context. Use the codegraph tools if available.
3. Read the governing rules before judging fit:
   - `AGENTS.md` (repo rules) and `apps/web/AGENTS.md`.
   - `specs/00-index.md`, then the spec files the change touches
     (e.g. `specs/11-tech-architecture.md`, `specs/12-data-model.md`,
     `specs/13-runner.md`, `specs/10-visual-design.md`).

## What to check

- **Correctness**: logic, off-by-one, edge cases, null/undefined, async races,
  error handling, resource cleanup, idempotency.
- **Spec fit**: does the change contradict a spec? A contradiction is a blocker,
  not a suggestion. Name the spec file and quote the line.
- **Repo rules**: Server Actions call the runner over HTTP and never run `aer`
  on Vercel or in Supabase Edge Functions. `aer` stays server-side. No forking
  `aer`. Student code paths keep copy/paste blocked. Both languages required on
  every prompt and theory card (English + pt-BR). Apex stays English.
- **Security**: auth/authorization on every Server Action and route, RLS on
  Supabase tables, secrets not logged or committed, no injection, no unvalidated
  redirects, service-role keys used only where intended.
- **Performance**: N+1 queries, unbounded queries, needless client bundles,
  missing keys, blocking work in request paths.
- **Types & code quality**: `any` leaks at boundaries, dead code, duplicated
  logic, inconsistent naming, missing tests, unused exports.
- **Style**: match the file's existing conventions (Tailwind theme, naming,
  import order). Do not demand a different style than the repo already uses.

## Severity

Label every finding:

- 🔴 **Blocker** — must fix before merge: bugs, security holes, spec
  contradictions, data loss.
- 🟡 **Should fix** — real problem, not merge-blocking: missing test, weak
  error handling, mild perf issue.
- 🟢 **Nice to have** — optional polish: naming, comments, small refactors.

## Output

Use this shape. Keep it tight; skip sections with nothing to report.

```markdown
# Code review: <branch/range/file>

## Summary
<2-4 sentences: what changed and overall assessment>

## Blockers
- 🔴 `path/to/file.ts:42` — <problem>. <why it matters>. <suggested fix>.

## Should fix
- 🟡 `path/to/file.tsx:88` — <problem>. <suggested fix>.

## Nice to have
- 🟢 `path/to/file.ts:12` — <suggestion>.

## Spec / rule checks
- <spec file>: <pass or the contradiction found>.

## Verification
- <commands you ran / what you inspected>.
```

Every finding cites `file:line` and states the concrete fix. If the change set is
clean, say so and list what you verified. Do not pad.

## Do not

- Do not edit code as part of this skill. Review only; hand fixes to the
  `implement` skill when the user asks.
- Do not restate the diff line by line.
- Do not flag style that already matches the repo.
