/**
 * Exercise editor text for this browser.
 * The open tab keeps the latest keystrokes. Local storage gets a draft after
 * typing has stopped for 5 seconds. The account does not keep it.
 */
const drafts = new Map<string, string>();
const pendingWrites = new Map<string, number>();

const DRAFT_DELAY_MS = 5000;

function storageKey(cardId: string) {
  return cardId;
}

function readStoredDraft(cardId: string) {
  if (typeof window === "undefined") return "";
  try {
    return window.localStorage.getItem(storageKey(cardId)) ?? "";
  } catch {
    return "";
  }
}

function writeStoredDraft(cardId: string, code: string) {
  if (typeof window === "undefined") return;
  try {
    if (code.length === 0) {
      window.localStorage.removeItem(storageKey(cardId));
      return;
    }
    window.localStorage.setItem(storageKey(cardId), code);
  } catch {
    // A full or blocked store leaves the text in this tab.
  }
}

function cancelPendingWrite(cardId: string) {
  const timer = pendingWrites.get(cardId);
  if (timer === undefined || typeof window === "undefined") {
    pendingWrites.delete(cardId);
    return;
  }
  window.clearTimeout(timer);
  pendingWrites.delete(cardId);
}

export function editorDraft(cardId: string) {
  const live = drafts.get(cardId);
  if (live !== undefined) return live;
  const stored = readStoredDraft(cardId);
  if (stored.length > 0) drafts.set(cardId, stored);
  return stored;
}

export function rememberEditorDraft(cardId: string, code: string) {
  drafts.set(cardId, code);
  if (typeof window === "undefined") return;
  cancelPendingWrite(cardId);
  const timer = window.setTimeout(() => {
    pendingWrites.delete(cardId);
    if (drafts.get(cardId) !== code) return;
    writeStoredDraft(cardId, code);
  }, DRAFT_DELAY_MS);
  pendingWrites.set(cardId, timer);
}

/** A pass drops the saved draft. This tab still shows the text it has. */
export function discardStoredEditorDraft(cardId: string) {
  cancelPendingWrite(cardId);
  writeStoredDraft(cardId, "");
}

export function clearModuleEditorDrafts(cardIds: readonly string[]) {
  for (const cardId of cardIds) {
    cancelPendingWrite(cardId);
    drafts.delete(cardId);
    writeStoredDraft(cardId, "");
  }
}

/**
 * Drop a card from this tab's live map, without touching local storage.
 * A reset clears the stored draft with `clearModuleEditorDrafts`; this also
 * forgets the live copy, so opening the card reads the saved passing code from
 * the account instead of the edit the reset threw away.
 */
export function forgetEditedDrafts(cardIds: readonly string[]) {
  for (const cardId of cardIds) {
    cancelPendingWrite(cardId);
    drafts.delete(cardId);
  }
}

/**
 * Clear this device's drafts for every card in `cardIds`, live and stored.
 * The account-wide reset uses this with the whole catalog's card ids: a draft
 * can sit on a card that has no account progress row (an exercise opened and
 * typed into, but never run), so a card-id list taken from the account rows
 * would miss it. Only `localStorage` keys for the given cards are removed; the
 * reset does not touch other storage.
 */
export function clearAllEditorDrafts(cardIds: readonly string[]) {
  for (const cardId of new Set([...drafts.keys(), ...cardIds])) {
    cancelPendingWrite(cardId);
    drafts.delete(cardId);
    writeStoredDraft(cardId, "");
  }
}
