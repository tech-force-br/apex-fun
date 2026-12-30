# 12 — Data model (v1 sketch)

Store in Supabase Postgres. Content and progress column names can change at implement time. Meaning must not. The login columns in this file are fixed.

## Build order

Login first. Create `public.profiles` and its access rules before the content tables and before `progress`.

## Identity

Supabase Auth owns login. The app does not add a `students` table or an `admins` table, and it does not change `auth.users`.

One account is one `auth.users` row and one `public.profiles` row. A student and the owner are the same kind of account. `is_admin` is true only for the owner. The student-view switch in [08-content-admin.md](08-content-admin.md) is UI state on that account. It is not a second row and not a second role.

Email and password are the sign-in method. The same verified email stays one user, so progress stays on one profile. The JWT `role` claim stays `authenticated`. That claim means the person is logged in. Admin is `profiles.is_admin`.

`public.profiles` is the only login table the app adds. Supabase does not create it.

| Column | Meaning |
|---|---|
| `id` | Same uuid as `auth.users.id`. Primary key. `on delete cascade`. |
| `language` | `en` or `pt-BR`. Chosen at signup. The learner can change it later. See [09-languages.md](09-languages.md). |
| `is_admin` | `false` on every signup. `true` only for the owner. |
| `email` | Copy of `auth.users.email`, kept in sync when the auth email is inserted or changed. The admin screen finds a student from this column. `auth.users` is not on the API. |
| `environment` | `local` or `production`. Set once at signup from the app that created the account. The laptop writes `local`. The live site writes `production`. The learner cannot change it. |
| `created_at` | When the profile was created. |

Local and production share one Supabase project. This column is how a dashboard tells those accounts apart. `progress` has no environment column. A progress row belongs to the user, so it follows `profiles.environment`. Content tables have no environment column. Curriculum is shared.

Signup collects `en` or `pt-BR`. A trigger on insert into `auth.users` inserts the profile with `is_admin = false`, that language, and `environment`. Supabase Auth writes custom app metadata in a later update in that same transaction, so the trigger is deferred until commit and reads the row then. The server action creates the user with the service-role key. It puts `language` in user metadata and `environment` in app metadata. The trigger reads `environment` from app metadata only. Later language changes are written on `profiles` and are not overwritten from metadata. Later metadata does not change `environment`. The learner does not reach the study map without a language on the profile. Signup fails when `environment` is missing or is anything other than `local` or `production`.

Signup does not open a session. Supabase Auth creates the account and sends the Confirm signup email. That email shows a 6-digit code (`{{ .Token }}`). The learner types the code on the sign-up card. Verifying it confirms the email and only then starts the session. A password sign-in before that code does not start a session. The app does not send its own mail. The Confirm signup template in the Supabase project must include `{{ .Token }}`.

A password reset link opens `/auth/callback` so the learner can save a new password. Supabase signs that browser in for the reset. Until the new password is saved, `/`, `/study`, and `/admin` return to `/auth/callback`. After it is saved, the study map opens. An expired or invalid link stays on `/auth/callback` and asks for the email again.

The browser cannot set `is_admin` or `environment`. A direct sign-up from the browser cannot write app metadata, so the trigger rejects it. Ignore any `is_admin` or `environment` value in user metadata. There is no screen that grants admin. After the owner account exists, set `is_admin` once in SQL. That update does not change `environment`.

Row level security is on.

- A learner can read their own profile and can update `language`. They cannot change `is_admin`, `email`, or `environment`.
- Inserts into `profiles` come from the signup trigger. The client does not insert or delete profiles.
- `is_admin()` is a `security definer` function that reads `profiles` for `auth.uid()`. Policies use it so the owner can read every profile and, once progress exists, every progress row.
- A student reads only their own progress. The owner can read every progress row for the progress view. The browser cannot insert, update, or delete progress.
- Student lists and the progress view include only profiles whose `environment` matches the running app, and the progress rows for those profiles. A local dashboard shows `local` accounts. The live site shows `production` accounts.
- The service-role key stays on the server. A logged-in session plus these policies is how the site checks who is signed in.

## Content (owner-edited)

Curriculum is shared. These tables have no `environment` column. Every content id is a uuid (a `text` column that holds a uuid string). Outsiders never type an id, so the builder has no id field: the app creates a new uuid (`crypto.randomUUID()`) for a module, a topic, a card, a hidden test, a value replacement, and a shared compile-fail test when the owner adds it. The built-in curriculum was migrated to uuids from its old slug ids on 2026-12-29, so no slug id remains. A row's id is not its title and does not change when its name changes. A module's or topic's picture is chosen by its English name, not its id (see [10-visual-design.md](10-visual-design.md)). `sort_order` starts at 0. Ties break by id. Deleting a module deletes its topics, cards, and checks. A card’s type does not change. A theory row can exist only on a theory card. An exercise row can exist only on an exercise card.

Rich text is the HTML the editor already stores, including an inline image.

| Table | Columns |
|---|---|
| `modules` | `id`, `name_en`, `name_pt_br`, `sort_order`, `status` (`open` or `coming_later`) |
| `topics` | `id`, `module_id`, `name_en`, `name_pt_br`, `sort_order` |
| `cards` | `id`, `topic_id`, `card_type` (`theory` or `exercise`), `sort_order` |
| `theory_cards` | `card_id`, `body_en`, `body_pt_br`, `sample_apex` (optional, English) |
| `exercises` | `card_id`, `prompt_en`, `prompt_pt_br` |
| `hidden_tests` | `id`, `exercise_id`, `sort_order`, `check_apex`, `message_en`, `message_pt_br`, `preview_code`. Run-clean only |
| `value_replacements` | `id`, `hidden_test_id`, `sort_order`, `variable_name`, `apex_value`. One name per test, ignoring case. An empty list leaves the student snippet unchanged |
| `compile_fail_tests` | `id`, `sort_order`, `preview_code`, `match_text`, `message_en`, `message_pt_br`. Site-wide, no exercise id, exactly one match, no check Apex. Every exercise uses this list |

Required text is non-blank in the database: names, theory bodies, exercise prompts, check Apex, student messages, and compile-fail match text. `sample_apex` and `preview_code` may be empty. “At least one hidden test” stays a builder rule. The builder still blocks an unfinished save.

### Id migration to uuid (2026-12-29)

Migration `20261229210000_content_ids_uuid` rewrites every content id from the old slug to a uuid, in one transaction, so no slug id remains. It remaps each table's id and every foreign key that points at it: `topics.module_id`, `cards.topic_id`, `theory_cards.card_id`, `exercises.card_id`, `hidden_tests.exercise_id`, `value_replacements.hidden_test_id`, and the account rows `progress.card_id`, `topic_progress.topic_id`, and `module_progress.module_id`. Every content foreign key is `on update cascade`, so updating a table's own id carries its dependents with it; the migration disables the identity guards on `progress`, `topic_progress`, and `module_progress` for the remap and re-enables them after, because a cascade key change would otherwise trip them. The `compile_fail_tests` rows already carried uuids and are left as they are. The mapping is a temp table built from the current ids with `gen_random_uuid()`, so each old id maps to exactly one new uuid. The result is that a student's saved progress follows its card and topic to the new id instead of being orphaned. After this migration the app never reads or writes a slug id.

### Content access

Row level security is on. `anon` has no grants. Writes use `private.is_admin()`. The owner’s student-view switch is still UI state, so that account can still read checks through the API.

- A student can read every module and every topic, including `coming_later`. Locks stay in the app.
- A student can read `cards`, the theory body, the exercise prompt, and `sample_apex`.
- A student cannot read `hidden_tests`, `value_replacements`, or `compile_fail_tests`.
- The owner can create, read, update, and delete every content row.
- The browser does not load checks. The study map and the card pages do not receive them. The scoring server action reads them with the service-role key when it scores a run.

The create migration starts these tables empty. Migration `20261201164049_seed_curriculum` loads the curriculum that was in the repo at the time. The app no longer keeps a TypeScript copy. Migration `20261229210000_content_ids_uuid` then rewrites every content id from its old slug to a uuid (see below). The study map, the module and card pages, and the student scoring action read these tables. The study map and the module page load modules, topics, and card structure (id, names, sort order, `card_type`) with the signed-in session; they do not load theory bodies, exercise prompts, or theory samples. The card page loads that one topic's theory bodies, exercise prompts, and theory samples, so its left pane shows card titles and its lesson shows the card. The scoring action reads `hidden_tests`, `value_replacements`, and `compile_fail_tests` with the service-role key.

Bodies are deferred per topic (2026-12-29). A large catalog (for example ten modules at about one hundred cards each) makes a single whole-tree read ship roughly three hundred kilobytes of card text to the map and module pages, which do not show it. Splitting the read keeps the tree structure on those pages and loads only the opened topic's bodies. The gate still resolves the current, finished, and locked cards from structure and account progress, so deferring bodies does not change locks or the doing-card rule.

A topic's bodies load once, when the topic is opened, and stay in memory while the student is in that topic (2026-12-29). Opening a topic means opening one of its cards. The first card of a topic reads that topic's bodies; the next card in the same topic reads nothing and reuses them. Leaving the topic, by opening another topic, going back to the module's topic list, or going to the map, drops that topic's bodies from memory, so only one topic's bodies are held at a time. This keeps the deferring rule's weight off the map and module pages while making a repeat card click in a topic instant. The read runs through a server action on the signed-in session. A failed read shows the same error as a failed catalog load, and the student can refresh to read it again. A card that is not in the topic is the crossed address the gate already redirects. The admin builder loads the same rows, including checks, for an owner. On 2026-12-29 the builder save writes those rows back to Supabase through one owner-only server action (owner is `private.is_admin()`), so content lives in Supabase as the single source. Account progress is the `progress` table below.

## Progress

`progress` is one row per student per card. It has no `environment` column. The row follows `profiles.environment`. The old name `exercise_progress` is retired. `card_id` points at `cards`, so a theory card and an exercise card share the table.

| Column | Meaning |
|---|---|
| `id` | uuid primary key |
| `user_id` | `profiles.id` |
| `card_id` | `cards.id` |
| `finished` | True when Continue finishes the card. It stays true. On a theory row it is true when the row is written |
| `passed` | Exercise only. True after the first pass, and it stays true. Null on a theory row |
| `first_run_clean` | Exercise only. Set when the row is created, from that first scored Run. Never updated. True only when that first Run passed. Null on a theory row |
| `attempt_count` | Exercise only. Scored Runs. Starts at 1. Never decreases. Null on a theory row |
| `passing_code` | Exercise only. Last snippet that passed. Null until the first pass, then it stays set. A later pass replaces it. Null on a theory row |
| `created_at`, `updated_at` | When the row was created and last written |

A theory row has no score columns. Continue on that card inserts it. The row means the card is finished.

An exercise row is written by the first scored Run. A scored Run that returns neither passed nor not passed does not write a row. Continue after a pass sets `finished`. A pass alone leaves `finished` false, so the exercise stays the current card. A finished exercise has `passed` true. A later failed Run does not clear `passed`, `finished`, or `first_run_clean`.

`topic_progress` is one row per student per topic. It stores the furthest card index reached in that topic. The index only increases. Opening an earlier card does not lower it. The card still on screen after a module restart does not write a new index. A topic with no row has not been opened past its first card.

| Column | Meaning |
|---|---|
| `user_id` | `profiles.id`. Part of the primary key |
| `topic_id` | `topics.id`. Part of the primary key |
| `reached_index` | Furthest card index opened in that topic. The first card is 0 |

`module_progress` is one row per student per module. It stores which attempt of the module the student is on. Added 2026-12-29. The attempt number and the module's finished theory cards are the progress the module restart keeps.

| Column | Meaning |
|---|---|
| `user_id` | `profiles.id`. Part of the primary key |
| `module_id` | `modules.id`. Part of the primary key |
| `attempt` | Runs from 1. Starts at 1. It increases by 1 only when a Continue on the last card of the last topic misses the 90% line and that same transaction wipes the module's exercise rows and keeps its theory cards. It never decreases. A pass leaves it as it is |

A module with no row is attempt 1. The row is not reused as a score. The score is counted from `progress`, not here.

Migration `20261229180415` adds the table. Migration `20261229180658` backfills one `module_progress` row with `attempt = 1` for every `(user_id, module_id)` that already had at least one `progress` row when the table was added. The existing `progress` rows cannot prove a past restart, because a restart deletes that module's `progress` rows, so `attempt = 1` is the honest default. Migration `20261229180425` makes `settle_module_continue` raise `attempt` on a miss. Migration `20261229181552` corrects it so every branch reports the stored attempt: a pass or a repeat Continue reads the row instead of defaulting to 1.

### Progress access

Row level security is on. `anon` has no grants. A signed-in student can read their own rows. The owner can read every row. The progress screen still shows only accounts whose `environment` matches the running app, because local and production share one database and a policy cannot tell which app is asking.

The browser cannot insert, update, or delete `progress`, `topic_progress`, or `module_progress`. The server action that scored the Run is the only writer of `passed`, `first_run_clean`, `attempt_count`, and `passing_code`. It uses the service-role key. Continue writes `finished` through a server action with the same key. Opening a further card writes `topic_progress` through a server action. Continue on the last card of the last topic is one transaction with that key. When the 90% line is met, it sets `finished` on the card and leaves `module_progress` as it is. When it is not, the same transaction deletes that user’s `progress` rows for the module’s **exercise** cards, writes the module’s **theory** cards back as finished, raises that user’s `topic_progress` rows for every topic in the module to the last finished card from the start of that topic, does not leave the card finished, and raises that user’s `module_progress.attempt` for the module by 1. The transaction returns the reached indexes it left, and the open page shows those rows, so the topic bars match the write instead of recomputing the boundary in the browser. The delete removes `passing_code` with the row. The module’s theory cards stay finished, so the next attempt does not re-read them. `module_progress` is not deleted, so the attempt number survives the restart and the next attempt is attempt + 1. The browser also removes this device's local-storage drafts for those exercises. The draft key is the card id.

The study pages read the signed-in student’s rows and show them. After a write succeeds, the open page shows the saved row. A reload reads the account again. Finished cards, scores, passing code, the topic bar, and the module attempt number are not kept in the browser. The exercise draft in local storage is the only student work kept there. The hold that leaves the restarted card on screen until the student leaves it is not saved.

### Reset (owner only)

The owner sees a Reset progress button in two places, and each has its own scope.

- On the study map (`/study`, the modules page) the button clears the account’s whole progress.
- On a module page (`/study/<module>`) the button clears that module only.

Either call clears the same rows a module restart clears — the `progress` rows for that scope’s cards and the `topic_progress` rows for that scope’s topics — and also clears the `module_progress` row for each module in scope, so its attempt returns to 1. It is one service-role call, `public.reset_student_progress(p_user_id, p_module_id)`. A null module id is the whole account; a module id is that module. The reset server action passes the signed-in owner’s own id, so only the logged-in account is reset. This device’s exercise drafts for the cards in scope are cleared with it. The button resets right away on click, with no confirmation step and no result message: the reset progress UI is the feedback. While the reset is in flight the button shows a spinner and does not accept a click. A student never sees the button and the server action refuses a caller that is not `private.is_admin()`. This is unlike a module restart, which keeps `module_progress`; a reset returns the rows in scope to the state they would have on a first visit. No confirmation phrase. Added 2026-12-29.

## Logs

`logs` holds backend errors returned to a caller. Only errors are written for now. `environment` is `local` or `production`, set from the running app like `profiles.environment`. Local and production share this table; a dashboard filters on the column.

| Column | Meaning |
|---|---|
| `id` | uuid primary key |
| `environment` | `local` or `production`. The app that wrote the row |
| `level` | `error` or `info`. Only `error` rows are written for now |
| `user_id` | `profiles.id` of the account that triggered the row. Null for an anonymous caller. `on delete set null` |
| `user_label` | The user's name when the row has a profile, and `anon` when it does not. Captured at insert time, so it survives account deletion |
| `source` | The backend path that returned the error, for example `registerAccount` or `loadScoredExercise` |
| `stack` | Stack trace when the error carries one. Null otherwise |
| `context` | Small jsonb bag of extra details. No secrets, keys, or student code |
| `message` | Human-readable error text |
| `created_at` | When the row was written |

Row level security is on. `anon` has no grants. A signed-in student cannot read or write `logs`. The owner can read every row through `private.is_admin()`. The service-role key is the only writer. The browser never reads this table.

A failed field validation on signup (a taken email, a weak password) is a learner-fixable answer, not a backend error, so it is not logged. Only an error the caller cannot fix is logged: a missing service client, a database write that fails, a scored run that cannot be saved, or a runner that does not answer. A `Next.js` control-flow throw (a route that turns dynamic because it read `cookies`, a redirect, a not-found) is not a backend error and is never logged.

The logger is server-side and never throws. On `local` it also writes the same error to `console.error`. On `production` it writes the row only.

The database deletes rows older than two weeks. A `pg_cron` job named `prune-logs` runs `public.prune_logs()` daily at 03:15 UTC.

## What we do not store

- Draft editor text on the account. This device keeps one local-storage draft per exercise card. The key is the card id. It is written after typing has stopped for 5 seconds. A pass removes that card's draft. A reload restores the last saved draft. Keystrokes from the last 5 seconds stay in the open tab until that write.
- Which exercises were not clean, as a student-facing list (we may still have `first_run_clean` in the database for the results count)

## Related

Back: [11-tech-architecture.md](11-tech-architecture.md)
Next: [13-runner.md](13-runner.md)
