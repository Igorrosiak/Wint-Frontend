import { describe, expect, it } from "vitest";
import { formatCount, formatDate, formatPeriod, formatRelative, toLines, toList } from "./format";
import { linkify } from "./linkify";

describe("format", () => {
  it("formats work periods, open-ended ones as current", () => {
    expect(formatPeriod("2023-01-15", "2024-06-01")).toMatch(/jan.*2023.*jun.*2024/i);
    expect(formatPeriod("2023-01-15", null)).toMatch(/atual$/);
  });

  it("formats instants as long dates", () => {
    expect(formatDate("2024-02-03T12:00:00Z")).toMatch(/2024/);
  });

  it("splits text into trimmed list items", () => {
    expect(toList("Java, Spring\n React ,, ")).toEqual(["Java", "Spring", "React"]);
  });

  it("keeps commas inside items that take one line each", () => {
    expect(toLines("Built APIs, queues and jobs\n\n Led the team ")).toEqual(["Built APIs, queues and jobs", "Led the team"]);
  });
});

const now = new Date("2026-12-18T12:00:00Z");

describe("formatRelative", () => {
  it.each([
    ["2026-12-18T11:59:30Z", "agora"],
    ["2026-12-18T11:15:00Z", "há 45 min"],
    ["2026-12-18T07:00:00Z", "há 5 h"],
    ["2026-12-15T12:00:00Z", "há 3 d"],
  ])("%s → %s", (iso, expected) => expect(formatRelative(iso, now)).toBe(expected));

  it("falls back to a date for older moments", () => {
    expect(formatRelative("2026-10-01T12:00:00Z", now)).toMatch(/out/);
  });
});

describe("formatCount", () => {
  it("abbreviates large numbers", () => {
    expect(formatCount(999)).toBe("999");
    expect(formatCount(1500)).toMatch(/1,5\s?mil/);
  });
});

describe("linkify", () => {
  it("splits text and links", () => {
    expect(linkify("see https://wint.dev/x, ok")).toMatchObject([
      { kind: "text", value: "see " },
      { kind: "link", value: "https://wint.dev/x" },
      { kind: "text", value: ", ok" },
    ]);
  });
});
