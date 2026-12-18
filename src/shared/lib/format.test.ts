import { describe, expect, it } from "vitest";
import { formatDate, formatPeriod, toList } from "./format";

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
});
