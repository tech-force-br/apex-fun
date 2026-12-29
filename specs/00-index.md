# ApexFun specifications

Read these in order. Each file is more detailed than the one before it.

| # | File | Level | What it covers |
|---|---|---|---|
| 1 | [01-product-overview.md](01-product-overview.md) | High | What the site is, v1 scope, what it is not |
| 2 | [02-learners-and-pedagogy.md](02-learners-and-pedagogy.md) | High | Who it is for and how teaching works |
| 3 | [03-curriculum-variables.md](03-curriculum-variables.md) | Module | Variables topics, counts, what is in and out |
| 4 | [04-progress-and-scoring.md](04-progress-and-scoring.md) | Product | Locks, first-try 90%, restart, saved code |
| 5 | [05-cards-and-navigation.md](05-cards-and-navigation.md) | Product | Modules, topics, cards, map |
| 6 | [06-exercise-checks.md](06-exercise-checks.md) | Product | Compile, hidden tests, log, fail messages |
| 7 | [07-student-ui.md](07-student-ui.md) | Product | Editor, theory pane, copy/paste, results |
| 8 | [08-content-admin.md](08-content-admin.md) | Product | Owner admin, builder, bilingual save rules |
| 9 | [09-languages.md](09-languages.md) | Product | English and pt-BR |
| 10 | [10-visual-design.md](10-visual-design.md) | Product | Light theme, login card, favicon, pointer cursor on buttons, not-allowed cursor on locked study rows |
| 11 | [11-tech-architecture.md](11-tech-architecture.md) | Tech | Stack, hosts, monorepo, request path, no test suite |
| 12 | [12-data-model.md](12-data-model.md) | Tech | Login identity, tables, and progress fields |
| 13 | [13-runner.md](13-runner.md) | Tech | How student Apex is glued and run on aer |
| 14 | [14-launch-and-legal.md](14-launch-and-legal.md) | Launch | aer license, name, trademarks |
| 15 | [15-open-questions.md](15-open-questions.md) | Status | Not decided yet |

Superseded notes live in the file they belong to. Later decisions win.

Written 2026-09-17 from project decisions through Question 90.

Login identity in [12-data-model.md](12-data-model.md) was decided 2026-11-16. Build `public.profiles` before the content tables and `exercise_progress`. On 2026-11-17 `profiles.environment` was added: `local` or `production`, set once at signup. Local and production share one Supabase project. On 2026-11-18 signup waits for the Supabase Confirm signup code before a session. On 2026-11-30 sign-in is email and password only. The server writes `environment` in app metadata so the browser cannot choose it. On 2026-11-30 the repo has no automated tests. See [11-tech-architecture.md](11-tech-architecture.md). On 2026-12-01 the content tables exist with owner write access. Students can read modules, topics, card structure, theory bodies, exercise prompts, and theory Apex samples. Checks stay owner-only. Migration `20261201164049_seed_curriculum` loads the in-repo seed into those tables. On 2026-12-08 the study map, the module and card pages, and the student scoring action read modules, topics, and cards from those tables. The pages do not receive checks. The scoring action reads checks with the service-role key. On 2026-12-08 the repo no longer keeps a TypeScript copy of the curriculum. The admin builder loads the saved rows, including checks, for an owner. On 2026-12-29 the builder save writes those rows back to Supabase through one owner-only server action, and content lives in Supabase as the single source. On 2026-12-08 (superseded) builder edits stayed in the browser tab and were not written back yet. On 2026-12-01 an exercise draft is local storage on the device, written after typing has stopped for 5 seconds. The key is the card id. A pass removes it. A reload restores the last saved draft. The account does not keep drafts. `exercise_progress` has its own `id`. A student can read their own rows. The scoring server action, using the service-role key, is the only writer, and a restart delete uses that same path. On 2026-12-08 that table was renamed to `progress`. One row is one student and one card. A theory row is written when Continue finishes that card, and its score columns stay empty. An exercise row is written by the scored Run, and Continue after a pass marks it finished. The furthest card reached in a topic is saved in `topic_progress`. The study pages read these rows back. The only browser copy of student work is the exercise draft in local storage. On 2026-12-08 a miss on the last card of the last topic deletes that module's progress in the same transaction as the decision, before the bar eases. A curriculum row that does not parse fails the page load. On 2026-12-16 backend errors are written to a new `logs` table: `environment` (`local` or `production`), `level` (`error` or `info`), the user id plus a user label (`anon` for an anonymous caller), `source`, `stack`, `context`, `message`, and `created_at`. Only errors are logged for now. Learner-fixable field errors and Next.js control-flow throws are not logged. The logger is server-side, never throws, and on `local` also writes to `console.error`. A daily `pg_cron` job `prune-logs` deletes rows older than two weeks. See [12-data-model.md](12-data-model.md).
