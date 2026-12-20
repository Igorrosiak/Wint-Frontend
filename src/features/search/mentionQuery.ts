/** An @mention being typed: where its "@" is, and the name typed so far. */
export type MentionQuery = { start: number; query: string };

// Same username characters and the same "not glued to a word" rule as shared/lib/tokens.ts.
const TYPING_MENTION = /(?<![A-Za-z0-9_.@-])@([A-Za-z0-9_.-]{0,30})$/;

/** The mention the caret is at the end of, if any. */
export function activeMention(text: string, caret: number): MentionQuery | null {
  const match = TYPING_MENTION.exec(text.slice(0, caret));
  return match ? { start: match.index, query: match[1] ?? "" } : null;
}

/** Replaces the mention being typed with the chosen username, and puts the caret after it. */
export function completeMention(text: string, caret: number, mention: MentionQuery, username: string) {
  const inserted = `@${username} `;
  const after = text.slice(caret).replace(/^\s/, "");
  return { text: text.slice(0, mention.start) + inserted + after, caret: mention.start + inserted.length };
}
