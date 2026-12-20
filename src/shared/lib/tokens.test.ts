import { describe, expect, it } from "vitest";
import { normalizeTag, tokenize } from "./tokens";

describe("tokenize", () => {
  it("finds mentions, hashtags and links in order", () => {
    expect(tokenize("Oi @ada_l. Veja https://wint.dev/#about e #Java!")).toEqual([
      { kind: "text", value: "Oi " },
      { kind: "mention", value: "@ada_l", username: "ada_l" },
      { kind: "text", value: ". Veja " },
      { kind: "link", value: "https://wint.dev/#about", href: "https://wint.dev/#about" },
      { kind: "text", value: " e " },
      { kind: "hashtag", value: "#Java", tag: "java" },
      { kind: "text", value: "!" },
    ]);
  });

  it("leaves emails, short names, numbers and entities as text", () => {
    expect(tokenize("me@wint.dev @ab #2026 a&#39;b issue#12")).toEqual([
      { kind: "text", value: "me@wint.dev @ab #2026 a&#39;b issue#12" },
    ]);
  });

  it("keeps accents in tags and composes them", () => {
    const [token] = tokenize("#programac\u0327a\u0303o");
    expect(token).toEqual({ kind: "hashtag", value: "#programação", tag: "programação" });
  });

  it("links only the first ten distinct tags, like the API indexes", () => {
    const text = Array.from({ length: 11 }, (_, i) => `#t${String.fromCharCode(97 + i)}`).join(" ") + " #ta";
    const tokens = tokenize(text);
    expect(tokens.filter((token) => token.kind === "hashtag")).toHaveLength(11);
    expect(tokens.at(-2)).toEqual({ kind: "text", value: " #tk " });
  });

  it("normalizes a tag typed by hand", () => {
    expect(normalizeTag("#PostgreSQL")).toBe("postgresql");
  });
});
