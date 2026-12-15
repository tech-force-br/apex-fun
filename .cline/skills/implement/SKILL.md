---
name: implement
description: >-
  Implement a described change end-to-end in the ApexFun monorepo: plan, edit,
  validate, and report. Use when the user asks to build, add, implement, or fix a
  feature, or to "make this change" / "implement the spec".
---

# Implement

Turn a request into working, verified code that fits the ApexFun specs and the
existing repo conventions. Plan first, then act.

## Before writing code

1. Read the request and restate the goal in one or two sentences. If a key
   decision is genuinely ambiguous, ask one focused question; otherwise pick the
   reasonable default, state it, and proceed.
2. Read the rules: `AGENTS.md`, `apps/web/AGENTS.md`, and the relevant specs
   from `specs/00-index.md` (product, data model, tech architecture, runner,
   visual design). Do not contradict a spec. If the request would contradict
   one, stop, name the spec, and get a yes or no before changing anything.
3. Read the files you will touch and their neighbors so you match local patterns
   (component structure, Server Action style, Supabase client usage, Tailwind
   theme tokens, error-message shape). Use the codegraph tools when available.
4. Lay out a short plan (files to create/edit, validation commands). Then
   execute it.

## Repo rules you must keep

- Server Actions call the runner over HTTP; never run `aer` on Vercel or in
  Supabase Edge Functions. `aer` stays server-side and is used privately only.
- Do not fork `aer`.
- Supabase Auth + Postgres; keep RLS correct and secrets out of the client.
- Every theory card and exercise prompt needs English and pt-BR text; Apex and
  student code stay English.
- Copy/paste stays blocked in the student editor and theory samples.
- Match the light-page theme in `specs/10-visual-design.md` with Tailwind.

## Implementing

- Make the smallest coherent change that fully solves the goal. Edit existing
  files rather than adding parallel ones.
- Keep types honest. No `any` at module boundaries.
- Handle errors and edge cases: empty states, failures, loading, unauthorized.
- For Next.js, read the guide in `node_modules/next/dist/docs/` before writing —
  this version differs from training data. Heed deprecation notices.
- Do not add libraries or frameworks that the repo does not already use. If one
  is truly needed, say why and confirm first.

## Validate before reporting

Run the checks that exist in this repo and actually pass:

```bash
npm run build      # type-check + build both apps
```

For the web app, also run `npm run dev` and exercise the affected route when it
is reachable. For runner changes, start `npm run dev:runner` and hit
`http://127.0.0.1:8787/health`. Fix what the checks reveal and re-run until
clean. Report the exact commands and their result.

## Output

```markdown
# Implemented: <short title>

## What changed
- `path/to/file` — <change>.

## Decisions
- <any assumption or default you chose, and why>.

## Verification
- `<command>` — <result>.

## Follow-ups
- <anything left out of scope, or "none">.
```

Report only what you actually did and verified. Do not claim a check passed
unless you ran it and it passed.
