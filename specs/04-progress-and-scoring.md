# 04 — Progress and scoring

## Moving forward

- An exercise can be retried until it passes.
- The next card unlocks when the student clicks Continue after this exercise **passes**. A pass is required. A high score is not. Until that click, the exercise stays the current card, so Continue can stay on it.
- The next topic unlocks when the student finishes the last card in the current topic.
- That last card is whichever theory or exercise card is last. The owner can add or remove cards, and the new last card is the one that opens the next topic.
- A topic with no cards is not finished.
- The last topic in the module has no next topic.
- Finished topics stay fully open. Students can re-read theory and Retry old exercises.

The site owner is not held to these locks. On the study map, every module, topic, and card is open for the owner, including modules marked coming later. A student account still follows the locks above. Opening a card this way does not mark it finished.

## What “passed” means during the module

Students only see **passed** or **not passed**.

They do not see first-try percent until the results modal.

## Clean first try

An exercise is a **clean pass** only if the **first Run** on that exercise is correct.

Not a clean pass if they needed extra Runs.

(There are no hints in v1. If hints return later, a hint would also make it not clean.)

## 90% check

Checked once: the student clicks Continue on the last card of the last topic.

Every exercise card in the module counts. The total is however many exercise cards exist. An exercise that was never run counts as not clean.

The pass line is 90% of that total. When that is not a whole number, round up. That many clean first tries completes the module. Fewer resets it. A module with no exercise cards is complete.

The first Run is the first Validate that returns passed or not passed. A check that returns neither does not count, and a later Run does not change it.

Superseded: a fixed Variables total of 110 exercises and a complete line of 99 / 110.

On restart:

- Treat the module as if for the first time, except that the module attempt number and the module's theory cards are kept
- Wipe finished exercise cards, first-try records, the exercise progress bars, saved passing code, and this device's exercise drafts for that module
- The module's theory cards stay finished. The restart writes each theory `progress` row back finished, so the student does not re-read theory
- That wipe deletes the account's `progress` rows for the module's **exercise** cards only, and it raises the `topic_progress` rows to the last finished card from the start of each topic. It does not delete the account's `module_progress` row
- The same write that decided the miss raises that row's `attempt` by 1. A module with no row is attempt 1, so the next attempt is attempt + 1
- The wipe is the same Continue write that decided the miss. It runs before the bar eases, and it does not leave the last card finished
- The open card stays on screen until the student leaves it. That hold is not saved. A reload follows the wiped rows
- Mixed review order stays the same

## Results modal

Continue on the last card of the last topic is one write. The write marks that card finished when the 90% line is met. When it is not, the same write deletes the module's rows and does not leave the card finished. After that write succeeds, the topic bar eases to 100%. On a pass, confetti plays from the Continue button. On a miss there is no confetti, neither from the button nor in the modal. The results modal opens after that fill has started, about 500ms later, the same time as the bar ease. The page stays on the card until the student leaves it.

Until the student leaves, the topic bar stays at 100% on that card. A reload follows the rows from that write.

The modal shows:

- Percent, as a whole number at or below the exact rate, so a miss never shows 90% or higher
- Count (clean first tries out of total exercises)
- Each topic that has exercise cards, with that topic’s clean-first-try percent, in curriculum order, on a pass and on a miss. Same whole-number rule as the module percent. Next to it, that topic’s clean count out of its exercise cards. A topic with no exercise cards is left off the list.

It does **not** list which exercises were not clean.

- **Pass** → the modal congratulates the student. The title uses the completed green `#1f7a4d`. The bar is already at 100% and confetti from the Continue button has already played. When this modal opens, confetti falls from the top of the screen to the bottom. It does not play on a miss, and it skips prefers-reduced-motion. The buttons match a miss, with Share in place of Restart:
  - Home, with a house icon, in the darker blue `#032d60`. It opens the module list.
  - Share, with a share icon, in the normal blue `#0176d3`, at the far right. It does nothing yet. Sharing is not wired.
  - An X at the top right. It closes the modal and stays on the card.
- **Miss** → the modal says this module starts again. The title uses `#ba0517`. The restart above already ran in the Continue write. No confetti plays on a miss, and the bar still eases to 100%. The modal has:
  - Home, with a house icon, in the darker blue `#032d60`. It opens the module list.
  - Restart, with a restart icon, in the normal blue `#0176d3`, at the far right. It opens this module’s topic list.
  - An X at the top right. It closes the modal and stays on the card. Continue does not come back. The bar stays at 100% until the student leaves.

## After a complete module

1. The congratulations modal
2. Then the module list
3. The completed module stays open for theory and Retry. It shows a green circle with a white check in the completed color from [10-visual-design.md](10-visual-design.md)
4. Other modules stay locked and show a lock icon

## Retry on a passed card

- Button: Retry
- Clears the editor only in the browser
- Server keeps the last passing code until a new pass replaces it
- Card stays completed if the retry fails
- Refresh without a new pass restores the saved passing code
- Retry does not change first-try / 90% scoring

## What we save

- The account saves finished cards, exercise scores, passing code, the furthest card reached in each topic, and the module attempt number. See [12-data-model.md](12-data-model.md).
- A draft is local storage on this device, one entry per exercise card. The key is the card id. It is written after typing has stopped for 5 seconds. A pass removes that card's entry. A reload restores the last saved draft. The account does not keep it. This draft is the only student work kept in the browser.
- Continue on a theory card writes that card's progress row. A scored Run writes the exercise row. Continue after a pass marks that exercise finished. Continue on the last card of the last topic is the one write above: it finishes that card, or it deletes the module's exercise rows, keeps the module's theory cards finished, and raises the module attempt number. The browser cannot write these rows.
- The open page shows the rows it loaded. After a write succeeds, it shows the saved row. A reload reads the account again.
- Progress on the account is tied to the student.

## Related

Back: [03-curriculum-variables.md](03-curriculum-variables.md)
Next: [05-cards-and-navigation.md](05-cards-and-navigation.md)
