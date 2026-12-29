# ApexFun

Product and tech rules live in `specs/`. Start at `specs/00-index.md`. Do not invent answers to `specs/15-open-questions.md`.

Do not make any change that contradicts the specs. If a change would contradict them, stop, tell the owner what you want to do and which spec it conflicts with, and wait for a yes or no. On yes, edit the spec first so it matches the new decision, then make the change. On no, leave both the spec and the code as they are.

Next.js-specific agent notes: `apps/web/AGENTS.md`.

## Stack (locked)

| Piece | Choice |
|---|---|
| Web | `apps/web` — Next.js + TypeScript |
| Styles | Tailwind + custom theme. The whole site uses the light page in `specs/10-visual-design.md`. |
| Auth / DB | Supabase Auth + Postgres |
| Editor | CodeMirror 6 |
| Runner | `apps/runner` — TypeScript service that will shell to `aer` |
| Repo | one npm workspaces monorepo |

Server Actions on the Next.js site must call the runner over HTTP. They must not run `aer` on Vercel or in Supabase Edge Functions.

## aer license

Use aer only to build and test privately. Before any public launch, get a license from October Swimmer that covers the site. Do not fork aer to dodge the license.

## Commands

```bash
npm install
npm run dev          # Next.js at http://localhost:3000
npm run dev:runner   # runner at http://127.0.0.1:8787
npm run build
```

## Test accounts (local)

Two accounts exist to sign in to the running app. The real values live in
`apps/web/.env.local` (the same names are blank in `.env.example`). Do not paste
the values into this file or any committed file.

| Role | Env vars | Profile |
|---|---|---|
| Student | `TEST_STUDENT_EMAIL`, `TEST_STUDENT_PASSWORD` | `profiles.is_admin = false` |
| Owner (admin) | `TEST_ADMIN_EMAIL`, `TEST_ADMIN_PASSWORD` | `profiles.is_admin = true` |

Sign in at `/` with email and password (see [12-data-model.md](specs/12-data-model.md)).
The study map is `/study`; admin is `/admin`. Both accounts carry
`environment = local`, so local dashboards show only `local` accounts. A
confirmed account signs in with no 6-digit code step. The owner is not held to
the study locks; a student account follows them (see
[04-progress-and-scoring.md](specs/04-progress-and-scoring.md)).

When a check needs seeded progress (for example a `module_progress` attempt),
write it in SQL, verify, then delete it so the accounts are left clean.

Send an alert notifying me when you are done if vscode is in the background.