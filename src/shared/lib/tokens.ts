import { linkify } from "./linkify";

export type Token =
  | { kind: "text"; value: string }
  | { kind: "link"; value: string; href: string }
  | { kind: "mention"; value: string; username: string }
  | { kind: "hashtag"; value: string; tag: string };

/** At most this many distinct tags are stored per post (the API's PostText.MAX_HASHTAGS). */
export const MAX_HASHTAGS = 10;

// The same rules as the API's com.wint.post.domain.PostText: change both together.
const MENTION = /(?<![A-Za-z0-9_.@-])@([A-Za-z0-9_.-]{3,30})/g;
const HASHTAG = /(?<![\p{L}\p{N}_#&/])#(\p{L}[\p{L}\p{N}_]{0,49})/gu;
const SOCIAL = new RegExp(`${MENTION.source}|${HASHTAG.source}`, "gu");
const TRAILING_PUNCTUATION = /[.-]+$/;

/** The stored form of a tag: composed Unicode, lowercase. */
export const normalizeTag = (tag: string) => tag.replace(/^#/, "").normalize("NFC").toLowerCase();

/**
 * Splits user text into plain text, http(s) links, @mentions and #hashtags. Links are found first,
 * so a "#" inside a URL never becomes a tag. Only the first {@link MAX_HASHTAGS} distinct tags are
 * links, like the API, which indexes no more.
 */
export function tokenize(text: string): Token[] {
  const tags = new Set<string>();
  return linkify(text.normalize("NFC")).flatMap((part) => (part.kind === "link" ? [part] : social(part.value, tags)));
}

function social(text: string, tags: Set<string>): Token[] {
  const tokens: Token[] = [];
  let last = 0;
  const push = (token: Token) => {
    const previous = tokens.at(-1);
    if (token.kind === "text" && previous?.kind === "text") {
      previous.value += token.value;
    } else {
      tokens.push(token);
    }
  };
  for (const match of text.matchAll(SOCIAL)) {
    push({ kind: "text", value: text.slice(last, match.index) });
    for (const token of classify(match, tags)) {
      push(token);
    }
    last = match.index + match[0].length;
  }
  push({ kind: "text", value: text.slice(last) });
  return tokens.filter((token) => token.kind !== "text" || token.value !== "");
}

function classify(match: RegExpMatchArray, tags: Set<string>): Token[] {
  const [whole, username, tag] = match;
  if (username !== undefined) {
    // "Thanks @ada." mentions ada: the full stop goes back to the text.
    const name = username.replace(TRAILING_PUNCTUATION, "");
    const rest = username.slice(name.length);
    return name.length >= 3
      ? [{ kind: "mention", value: `@${name}`, username: name }, { kind: "text", value: rest }]
      : [{ kind: "text", value: whole }];
  }
  const normalized = normalizeTag(tag ?? "");
  if (!tags.has(normalized) && tags.size >= MAX_HASHTAGS) {
    return [{ kind: "text", value: whole }];
  }
  tags.add(normalized);
  return [{ kind: "hashtag", value: whole, tag: normalized }];
}
