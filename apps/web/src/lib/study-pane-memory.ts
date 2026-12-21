/**
 * Scroll position of the topic card list for this browser tab.
 * Moving between cards keeps the study layout, but the card route remounts the
 * list, which would otherwise snap it back to the top. The open tab remembers
 * where the learner left the list so a card click does not move it.
 */
const offsets = new Map<string, number>();

export function paneScrollOffset(topicId: string) {
  return offsets.get(topicId) ?? 0;
}

export function rememberPaneScrollOffset(topicId: string, offset: number) {
  offsets.set(topicId, offset);
}
