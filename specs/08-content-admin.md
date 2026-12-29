# 08 — Content admin

## Who

Only the site owner is admin in v1. No other teachers. That flag is `profiles.is_admin` in [12-data-model.md](12-data-model.md). There is no screen that grants it.

## Admin can

- Add and edit theory cards
- Add and edit exercise cards
- Add and edit the shared compile-fail tests
- Reorder cards inside a module
- Add topic folders inside a module
- Create new modules
- View a student’s progress
- Paste freely while writing content
- Format a theory body or an exercise prompt with bold, italic, underline, and bullets, and paste a screenshot into that text. A body or prompt that is only a picture still counts as filled. There is no separate image URL list
- Use the clipboard in the exercise editor and on the exercise prompt on a study card. Student view blocks both. Theory samples stay blocked
- Preview an exercise against sample student code
- Open every module, topic, and card on the study map, including modules marked coming later. This does not mark them finished
- Switch the signed-in header to student view. Only the owner sees that switch, and only outside the builder. Student view uses learner locks and blocks the clipboard in the exercise editor and on the exercise prompt. The account stays the owner. The Admin link opens the builder. Student view is off while the builder is open, and the switch is hidden there. Leaving the builder for the study map puts the switch back to whatever it was before that Admin link. The Student link does not force student view on

## Save rules

Blocked until filled:

- English and Portuguese for every theory card body
- English and Portuguese for every exercise prompt
- English and Portuguese student messages on every run-clean test, and on every compile-fail test
- Match text on every compile-fail test that exists
- At least one run-clean hidden test per exercise
- A value replacement that the owner started: one Apex variable name, one new value, and that name only once on the test. A row with both sides blank is dropped

The shared compile-fail list may be empty. Apex samples and run-clean hidden-check Apex stay English. Compile-fail tests have no check Apex.

## Builder fields on an exercise (v1)

- Prompt EN / Prompt pt-BR, as rich text (bold, italic, underline, bullets, pasted screenshots)
- Run-clean hidden tests (one or more), each with:
  - Value replacements (optional): variable name, new Apex value
  - Check Apex, error message EN, error message pt-BR
  - Preview box (sample student code + last run result)

No debug-match switch. No compile-fail mode on the card.

## Shared compile-fail tests (v1)

Their own place in the content admin, separate from modules, topics, and cards. The owner can add, edit, reorder, and remove tests there. Every exercise uses the saved list.

Each test has:

- Exactly one compile-fail match: match text, error message EN, and error message pt-BR. The owner cannot add another match on the same test.
- Preview box (sample student code + last run result)

## Current slice (2026-09-18)

Owner admin lives at `/admin` after mock sign-in. The builder creates and edits modules, topic folders, theory cards, and exercise cards. Cards can be reordered inside a topic. The shared compile-fail list has its own screen in that builder. Save still follows the bilingual / hidden-test rules above.

### Save writes to Supabase (2026-12-29)

Save now writes the builder to Supabase. A save that passes the rules above is sent to one owner-only server action, which upserts every edited module, topic, card, theory body, exercise prompt, hidden test, value replacement, and compile-fail test, deletes the rows the owner removed, and then revalidates the study pages. The action runs only for the owner (`profiles.is_admin`), so a student session cannot write content. The browser never receives the service-role key. Content tables stay shared: the whole site reads one curriculum.

A save is not instant, so the Save button shows a spinner and is disabled until the write returns, the same rule as [06-exercise-checks.md](06-exercise-checks.md) and [07-student-ui.md](07-student-ui.md). A failed write keeps the edits in the tab and tells the owner the save did not stick, so nothing is silently lost.

The action does not trust the tab. It re-runs the save rules above on the payload it receives and refuses a save that breaks one. It also refuses a save with no modules, because the write replaces the shared curriculum and an empty payload would remove every row. Both refusals leave the saved curriculum untouched and tell the owner the save was blocked.

Refresh loads the curriculum saved in Supabase, including the compile-fail list and each exercise’s checks. After a save, the study map and the student check read the saved rows.

Run preview of a shared compile-fail test sends that draft and scores that test only. Run preview of a run-clean test sends that draft, including its value replacements, and the compile-fail list saved in this tab, then follows the check order in [06-exercise-checks.md](06-exercise-checks.md) for that sample and that one test.

Not in this slice: student progress view. Study pages show the Supabase curriculum after a save. A student check loads the exercise and the shared compile-fail list from Supabase with the service-role key and does not use unsaved admin edits.

## Related

Back: [07-student-ui.md](07-student-ui.md)
Next: [09-languages.md](09-languages.md)
